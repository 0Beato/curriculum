'use strict';

// Prédios: prontos (concluído / atual) e em obra. O visual da obra segue o progresso:
//   0%   laje e marcação          15%  estrutura de madeira
//   15-60% paredes subindo         20%+ andaime
//   65%  caibros do telhado        78%  manta no telhado
//   80%  vidros nas janelas        85%  pintura
//   88%  telhas                    90%  porta
//   100% obra entregue (vira prédio pronto)

const LAJE = 3;

function progressoDe(p) {
  if (p.status !== 'em_obra') return 100;
  if (p.continuo) return clamp(Math.round(typeof p.progresso === 'number' ? p.progresso : 55), 0, 99);
  if (typeof p.progresso === 'number') return clamp(Math.round(p.progresso), 0, 99);
  const et = p.etapas || [];
  if (!et.length) return 0;
  return clamp(Math.round(et.filter(e => e.feito).length / et.length * 100), 0, 99);
}

// Porte do prédio: [largura, profundidade, altura em pixels]
const PORTES = {
  casinha: [2, 2, 20],
  casa: [3, 3, 26],
  sobrado: [4, 4, 32],
  predio: [5, 4, 42],
  campus: [6, 5, 46]
};

// Cores das linguagens, as mesmas que o GitHub usa (github-linguist)
const CORES_LINGUAGEM = {
  JavaScript: '#f1e05a', TypeScript: '#3178c6', Python: '#3572a5', HTML: '#e34c26', CSS: '#663399',
  'C++': '#f34b7d', C: '#555555', 'C#': '#178600', Java: '#b07219', Go: '#00add8', Rust: '#dea584',
  Shell: '#89e051', PowerShell: '#012456', QML: '#44a51c', QMake: '#9d9d9d', PLpgSQL: '#336790',
  SQL: '#e38c00', Lua: '#000080', Kotlin: '#a97bff', Dart: '#00b4ab', Vue: '#41b883', Svelte: '#ff3e00',
  Dockerfile: '#384d54', Makefile: '#427819', CMake: '#da3428', Markdown: '#083fa1', 'Jupyter Notebook': '#da5b0b'
};
const COR_SEM_LINGUAGEM = '#8b949e';
const corLinguagem = n => CORES_LINGUAGEM[n] || '#c0c0c0';

// [{ nome, pct, cor }] em ordem decrescente, a partir dos bytes por linguagem
function linguagensDe(repo) {
  const ls = Object.entries(repo.linguagens || {}).filter(([, v]) => v > 0);
  const total = ls.reduce((a, [, v]) => a + v, 0);
  return ls.sort((a, b) => b[1] - a[1]).map(([nome, v]) => ({ nome, pct: v / total * 100, cor: corLinguagem(nome) }));
}

const ALTURA_ANDAR_REPO = 16;

function porteDe(p) {
  if (p.repositorios) return [5, 4, Math.max(42, p.repositorios.length * ALTURA_ANDAR_REPO)];
  if (p.status === 'terreno') return p.tamanho ? [p.tamanho[0], p.tamanho[1], 0] : [4, 3, 0];
  if (p.porte && PORTES[p.porte]) return PORTES[p.porte];
  if (typeof p.horas === 'number') {
    const h = p.horas;
    return PORTES[h <= 20 ? 'casinha' : h <= 120 ? 'casa' : h <= 600 ? 'sobrado' : h <= 2000 ? 'predio' : 'campus'];
  }
  if (typeof p.meses === 'number') return PORTES[p.meses < 12 ? 'casa' : p.meses < 24 ? 'sobrado' : 'predio'];
  return PORTES.sobrado;
}

// Altura da tábua mais alta do andaime para um progresso
function topoDoAndaime(H, p) {
  if (p < 20) return 0;
  const wh = Math.round(H * clamp((p - 15) / 45, 0, 1));
  const alt = Math.min(H, wh + 10);
  let topo = 0;
  for (let z = 12; z <= alt; z += 13) topo = z;
  return topo;
}

function prepararPredio(p, i) {
  const [bx, by] = p.pos;
  const [w, d, H] = porteDe(p);
  const obra = p.status === 'em_obra';
  const terreno = p.status === 'terreno';
  const lote = { x0: bx, y0: by, x1: bx + w + (obra ? 1 : 0), y1: by + d + (obra ? 1 : 0) };
  const est = Object.assign({ parede: '#e8d9b5', telhado: '#b5483a', textura: 'madeira' }, p.estilo || {});
  const RH = Math.min(w, d) * 6 + 4;
  const N = iso(bx, by), E = iso(bx + w, by), S = iso(bx + w, by + d), W = iso(bx, by + d);
  const topo = N[1] - LAJE - H - RH - (p.guindaste ? 90 : 24);
  const prog = progressoDe(p);
  const alturaVisivel = terreno ? 14 : !obra || prog >= 65 ? H + RH : prog >= 15 ? H : 8;
  return {
    dados: p, x: bx, y: by, w, d, H, RH, obra, terreno, est, lote, prog,
    topoTabua: obra ? topoDoAndaime(H, prog) : 0,
    ent: { x: bx + Math.floor(w / 2) + 0.5, y: lote.y1 + 0.5 },
    x0: lote.x0, y0: lote.y0, x1: lote.x1, y1: lote.y1,
    bbox: { x0: W[0] - 6, x1: (obra ? iso(lote.x1, lote.y0)[0] : E[0]) + 6, y0: topo, y1: (obra ? iso(lote.x1, lote.y1)[1] : S[1]) + 4 },
    alturaClique: LAJE + (terreno ? 10 : obra ? Math.max(14, Math.round(H * clamp((prog - 15) / 45, 0, 1))) : H),
    topoRotulo: subir(iso(bx + w / 2, by + d / 2), LAJE + alturaVisivel + 12),
    fase: i * 3.7,
    ultimaBatida: 0,
    trab: { modo: 'trabalho', x: 0, y: 0, z: 0, vista: 'lado', flip: false, passo: 0, acao: null, fase: 0, anim: 0 }
  };
}

function desenharTerreno(ctx, b, t, R) {
  const { x: bx, y: by, w, d } = b;
  const estaca = '#8a5a2b', corda = '#e8dcc0';
  const cantos = [[bx + 0.15, by + 0.15], [bx + w - 0.15, by + 0.15], [bx + w - 0.15, by + d - 0.15], [bx + 0.15, by + d - 0.15]];
  const pts = cantos.map(([x, y]) => iso(x, y));
  for (let i = 0; i < 4; i++) {
    const a = pts[i], c = pts[(i + 1) % 4];
    linha(ctx, a[0], a[1] - 5, c[0], c[1] - 5, corda);
  }
  for (const q of pts) { ret(ctx, q[0] - 1, q[1] - 7, 2, 7, estaca); ret(ctx, q[0] - 1, q[1] - 7, 2, 1, '#b07a3f'); }
  // placa "reservado"
  const fa = iso(bx, by + d), fb = iso(bx + w, by + d);
  const len = w * HW, tp = 0.5, dt = 12 / len;
  faceVertical(ctx, fa, fb, tp - dt + 3 / len, 0, 14, '#6b4a2f');
  faceVertical(ctx, fa, fb, tp + dt - 3 / len, 0, 14, '#6b4a2f');
  faceQuad(ctx, fa, fb, tp - dt, tp + dt, 10, 22, '#6b3a1e');
  faceQuad(ctx, fa, fb, tp - dt + 1 / len, tp + dt - 1 / len, 11, 21, '#f4ead2');
  faceLinha(ctx, fa, fb, tp - dt + 4 / len, tp + dt - 5 / len, 18, '#8a5a2b');
  faceLinha(ctx, fa, fb, tp - dt + 4 / len, tp + dt - 9 / len, 14, '#8a5a2b');
  R.push({ x: b.topoRotulo[0], y: b.topoRotulo[1], texto: tx(b.dados.nome), sub: rotuloStatus(b), tipo: 'predio', predio: b });
}

// Estado do dono na obra: trabalhando, indo conversar, conversando, voltando.
function atualizarTrabalhador(b, t, dt) {
  const tr = b.trab;
  if (tr.modo === 'trabalho') {
    const r = rotinaTrabalho(b, t, b.topoTabua);
    tr.x = r.x; tr.y = r.y; tr.z = r.z; tr.vista = r.vista; tr.flip = !!r.flip;
    tr.passo = r.passo || 0; tr.acao = r.acao || null; tr.fase = r.fase || 0;
    return;
  }
  if (tr.modo === 'falando') {
    tr.vista = 'frente'; tr.flip = false; tr.passo = 0; tr.acao = null;
    return;
  }
  const alvo = tr.modo === 'indo'
    ? { x: clamp(b.ent.x, b.x + 0.4, b.x + b.w - 0.2), y: b.lote.y1 - 0.3 }
    : { x: b.x + b.w * 0.22, y: b.y + b.d + 0.5 };
  tr.acao = null;
  if (tr.z > 0) { tr.z = Math.max(0, tr.z - 45 * dt); tr.vista = 'costas'; tr.acao = 'subir'; tr.fase = Math.floor(t * 6) % 2; return; }
  const dx = alvo.x - tr.x, dy = alvo.y - tr.y, dist = Math.hypot(dx, dy);
  if (dist > 0.04) {
    const passo = Math.min(dist, 2.4 * dt);
    tr.x += dx / dist * passo;
    tr.y += dy / dist * passo;
    const u = dx - dy, v = dx + dy;
    if (Math.abs(u) > Math.abs(v) * 1.5) { tr.vista = 'lado'; tr.flip = u < 0; }
    else { tr.vista = v < 0 ? 'costas' : 'frente'; tr.flip = u < 0; }
    tr.anim += dt * 9;
    tr.passo = Math.floor(tr.anim) % 4;
  } else if (tr.modo === 'indo') {
    tr.modo = 'falando';
  } else {
    // retoma o ciclo do começo (martelando no ponto A)
    b.fase = ((CICLO - (t % CICLO)) % CICLO);
    tr.modo = 'trabalho';
  }
}

function texturaParede(ctx, a, b, z0, z1, tipo, cor, comp) {
  if (tipo === 'tijolo') {
    const arg = tom(cor, 0.25);
    let linhaN = 0;
    for (let z = z0 + 3; z < z1; z += 3, linhaN++) {
      faceLinha(ctx, a, b, 0, 1, z, arg);
      const desl = linhaN % 2 ? 4 : 0;
      for (let px = desl + 2; px < comp; px += 8) faceVertical(ctx, a, b, px / comp, z - 3, z - 1, arg);
    }
  } else if (tipo === 'madeira') {
    for (let z = z0 + 4; z < z1; z += 4) faceLinha(ctx, a, b, 0, 1, z, tom(cor, -0.1));
  } else {
    for (let px = 5; px < comp; px += 11) faceVertical(ctx, a, b, px / comp, z0 + 4 + (px % 7), z0 + 5 + (px % 7), tom(cor, -0.06));
  }
}

function telhado(ctx, b, z, cor, modo) {
  const { x: bx, y: by, w, d, RH } = b;
  const o = 0.3;
  const Np = subir(iso(bx - o, by - o), z), Ep = subir(iso(bx + w + o, by - o), z);
  const Sp = subir(iso(bx + w + o, by + d + o), z), Wp = subir(iso(bx - o, by + d + o), z);
  let R1, R2, faces;
  if (w >= d) {
    R1 = subir(iso(bx + d / 2, by + d / 2), z + RH);
    R2 = subir(iso(bx + w - d / 2, by + d / 2), z + RH);
    faces = {
      tras: { base: [Np, Ep], topo: [R1, R2] }, esq: { base: [Wp, Np], topo: [R1, R1] },
      frente: { base: [Wp, Sp], topo: [R1, R2] }, dir: { base: [Sp, Ep], topo: [R2, R2] }
    };
  } else {
    R1 = subir(iso(bx + w / 2, by + w / 2), z + RH);
    R2 = subir(iso(bx + w / 2, by + d - w / 2), z + RH);
    faces = {
      tras: { base: [Np, Ep], topo: [R1, R1] }, esq: { base: [Wp, Np], topo: [R2, R1] },
      frente: { base: [Wp, Sp], topo: [R2, R2] }, dir: { base: [Sp, Ep], topo: [R2, R1] }
    };
  }
  const quad = f => [f.base[0], f.base[1], f.topo[1], f.topo[0]];

  if (modo === 'caibros') {
    const mad = '#a0703c';
    for (const k of ['tras', 'esq', 'frente', 'dir']) {
      const f = faces[k];
      for (let i = 0; i <= 4; i++) {
        const t = i / 4;
        const a = lerpP(f.base[0], f.base[1], t), c = lerpP(f.topo[0], f.topo[1], t);
        linha(ctx, a[0], a[1], c[0], c[1], k === 'frente' || k === 'dir' ? mad : tom(mad, -0.3));
      }
    }
    linha(ctx, R1[0], R1[1], R2[0], R2[1], tom(mad, 0.2));
    linha(ctx, Wp[0], Wp[1], Sp[0], Sp[1], mad);
    linha(ctx, Sp[0], Sp[1], Ep[0], Ep[1], tom(mad, -0.15));
    return { R1, R2 };
  }

  const base = modo === 'manta' ? '#7d6f60' : cor;
  poly(ctx, quad(faces.tras), tom(base, -0.15));
  poly(ctx, quad(faces.esq), tom(base, 0.08));
  poly(ctx, quad(faces.frente), base);
  poly(ctx, quad(faces.dir), tom(base, -0.22));

  if (modo === 'telha') {
    for (const [k, f] of [['frente', faces.frente], ['dir', faces.dir]]) {
      const lc = tom(base, k === 'frente' ? -0.2 : -0.38);
      for (let i = 1; i <= 5; i++) {
        const t = i / 6;
        const a = lerpP(f.base[0], f.topo[0], t), c = lerpP(f.base[1], f.topo[1], t);
        linha(ctx, a[0], a[1], c[0], c[1], lc);
      }
    }
  }
  if (Tema.natal && modo === 'telha') {
    // neve na metade de cima de cada água do telhado, com a borda irregular
    const neve = { tras: '#d5e0ea', esq: '#f4f8fb', frente: '#e9eff4', dir: '#cfdbe6' };
    for (const k of ['tras', 'esq', 'frente', 'dir']) {
      const f = faces[k];
      const a = lerpP(f.base[0], f.topo[0], 0.5), c = lerpP(f.base[1], f.topo[1], 0.5);
      poly(ctx, [a, c, f.topo[1], f.topo[0]], neve[k]);
      if (k === 'frente' || k === 'dir') {
        for (let i = 1; i < 8; i++) {
          const m = lerpP(a, c, i / 8);
          ret(ctx, Math.round(m[0]), Math.round(m[1]), 2, 1 + (i % 3 === 0 ? 2 : i % 2), neve[k]);
        }
      }
    }
  }
  const beiral = tom(base, -0.45);
  linha(ctx, Wp[0], Wp[1] + 1, Sp[0], Sp[1] + 1, beiral);
  linha(ctx, Sp[0], Sp[1] + 1, Ep[0], Ep[1] + 1, beiral);
  const natal = Tema.natal && modo === 'telha';
  linha(ctx, R1[0], R1[1], R2[0], R2[1], natal ? '#ffffff' : tom(base, 0.3));
  linha(ctx, Wp[0], Wp[1], R1[0], R1[1], tom(base, 0.15));
  linha(ctx, Sp[0], Sp[1], R2[0], R2[1], tom(base, 0.2));
  return { R1, R2, Wp, Sp, Ep };
}

function desenharJanela(ctx, a, b, t, comp, z0, z1, wh, estado, acesa, comFloreira, vidro) {
  const dt = 4 / comp, dtm = 5 / comp;
  const topo = Math.min(z1, wh);
  if (topo <= z0) return;
  if (estado === 'buraco') {
    faceQuad(ctx, a, b, t - dt, t + dt, z0, topo, '#3a2a22');
    return;
  }
  faceQuad(ctx, a, b, t - dtm, t + dtm, z0 - 1, z1 + 1, '#f4ead2');
  faceQuad(ctx, a, b, t - dt, t + dt, z0, z1, vidro || (acesa ? '#ffe39a' : '#7fc4de'));
  faceVertical(ctx, a, b, t, z0, z1, '#f4ead2');
  faceLinha(ctx, a, b, t - dt, t + dt, (z0 + z1) / 2, '#f4ead2');
  faceVertical(ctx, a, b, t - dt + 1 / comp, z1 - 3, z1 - 1, vidro ? tom(vidro, 0.45) : acesa ? '#fff6cf' : '#d4f0fa');
  if (comFloreira) {
    faceQuad(ctx, a, b, t - dtm, t + dtm, z0 - 3, z0 - 1, '#8a5a2b');
    const p = lerpP(a, b, t);
    ret(ctx, p[0] - 3, p[1] - z0 + 1 - 3, 1, 1, '#e8577a');
    ret(ctx, p[0], p[1] - z0 + 1 - 3, 1, 1, '#f5d33f');
    ret(ctx, p[0] + 3, p[1] - z0 + 1 - 3, 1, 1, '#e8577a');
  }
}

function desenharPredio(ctx, b, t, R, particulas, dono) {
  if (b.terreno) { desenharTerreno(ctx, b, t, R); return; }
  const { x: bx, y: by, w, d, H, prog: p, est } = b;
  const N = iso(bx, by), E = iso(bx + w, by), S = iso(bx + w, by + d), W = iso(bx, by + d);
  const pronto = !b.obra;
  const compF = w * HW, compD = d * HW;
  const wh = pronto ? H : Math.round(H * clamp((p - 15) / 45, 0, 1));
  const pintado = pronto || p >= 85;
  const parede = pintado ? est.parede : '#c0673f';
  const textura = pintado ? est.textura : 'tijolo';
  const temTelhado = pronto || p >= 78;
  const z0 = LAJE, z1 = LAJE + wh;
  const repos = b.dados.repositorios;
  const andares = repos ? repos.length : H >= 40 ? 2 : 1;
  const altAndar = H / andares;

  // sombra no chão
  ctx.globalAlpha = 0.22;
  poly(ctx, [iso(bx - 0.15, by - 0.15), iso(bx + w + 0.35, by - 0.15), iso(bx + w + 0.35, by + d + 0.2), iso(bx - 0.15, by + d + 0.2)], '#1d2a12');
  ctx.globalAlpha = 1;

  // laje
  const laje = pronto ? '#9c8f7d' : '#bdb6a8';
  poly(ctx, [subir(N, LAJE), subir(E, LAJE), subir(S, LAJE), subir(W, LAJE)], tom(laje, 0.12));
  faceQuad(ctx, W, S, 0, 1, 0, LAJE, laje);
  faceQuad(ctx, S, E, 0, 1, 0, LAJE, tom(laje, -0.18));

  if (!pronto && p < 15) {
    // marcação de giz e estacas
    const giz = '#efe9dc';
    const ins = [iso(bx + 0.3, by + 0.3), iso(bx + w - 0.3, by + 0.3), iso(bx + w - 0.3, by + d - 0.3), iso(bx + 0.3, by + d - 0.3)];
    for (let i = 0; i < 4; i++) {
      const a = subir(ins[i], LAJE), c = subir(ins[(i + 1) % 4], LAJE);
      linha(ctx, a[0], a[1], c[0], c[1], giz);
    }
  }

  // estrutura de madeira (postes) — parte de trás
  const temEstrutura = !pronto && p >= 15 && !temTelhado;
  const mad = '#b07a3f', madE = '#8a5a2b';
  if (temEstrutura) ret(ctx, N[0] - 1, N[1] - LAJE - H, 2, H, madE);

  if (wh > 0) {
    if (!temTelhado) {
      faceQuad(ctx, W, N, 0, 1, z0, z1, tom(parede, -0.4));
      faceQuad(ctx, N, E, 0, 1, z0, z1, tom(parede, -0.3));
      faceLinha(ctx, W, N, 0, 1, z1, tom(parede, 0.2));
      faceLinha(ctx, N, E, 0, 1, z1, tom(parede, 0.2));
    }
    faceQuad(ctx, W, S, 0, 1, z0, z1, parede);
    faceQuad(ctx, S, E, 0, 1, z0, z1, tom(parede, -0.2));
    texturaParede(ctx, W, S, z0, z1, textura, parede, compF);
    texturaParede(ctx, S, E, z0, z1, textura, tom(parede, -0.2), compD);
    if (pintado) {
      faceQuad(ctx, W, S, 0, 1, z0, z0 + 3, '#8a7f70');
      faceQuad(ctx, S, E, 0, 1, z0, z0 + 3, '#6f655a');
      const quina = tom(parede, -0.45);
      ret(ctx, W[0], W[1] - z1, 1, wh, quina);
      ret(ctx, S[0], S[1] - z1, 1, wh, tom(parede, 0.3));
      ret(ctx, E[0] - 1, E[1] - z1, 1, wh, quina);
      for (let f = 1; f < andares; f++) {
        faceQuad(ctx, W, S, 0, 1, z0 + f * altAndar - 1, z0 + f * altAndar + 1, tom(parede, -0.15));
        faceQuad(ctx, S, E, 0, 1, z0 + f * altAndar - 1, z0 + f * altAndar + 1, tom(parede, -0.3));
      }
    }
    if (!temTelhado) {
      faceLinha(ctx, W, S, 0, 1, z1, tom(parede, 0.25));
      faceLinha(ctx, S, E, 0, 1, z1, tom(parede, 0.15));
    }

    // janelas e porta
    const estado = pronto || p >= 80 ? 'vidro' : 'buraco';
    const acesa = b.dados.status === 'atual';
    const portaI = Math.floor(w / 2);
    for (let f = 0; f < andares; f++) {
      // no prédio do GitHub, cada andar acende na cor da linguagem principal do seu repositório
      const lingua = repos ? linguagensDe(repos[f])[0] : null;
      const vidro = repos ? (lingua ? lingua.cor : COR_SEM_LINGUAGEM) : null;
      const jz0 = z0 + f * altAndar + Math.round(altAndar * 0.35), jz1 = jz0 + 9;
      for (let i = 0; i < w; i++) {
        if (f === 0 && i === portaI) continue;
        if (f === 0 && est.mural && pronto && i < portaI) continue;
        desenharJanela(ctx, W, S, (i + 0.5) / w, compF, jz0, jz1, z1, estado, acesa, pintado && f === 0 && !repos, vidro);
      }
      for (let j = 0; j < d; j++) {
        desenharJanela(ctx, S, E, (j + 0.5) / d, compD, jz0, jz1, z1, estado, acesa, false, vidro);
      }
    }
    const tp = (portaI + 0.5) / w, dp = 5 / compF;
    const portaTopo = Math.min(z0 + 15, z1);
    if (portaTopo > z0) {
      if (pronto || p >= 90) {
        faceQuad(ctx, W, S, tp - dp - 1 / compF, tp + dp + 1 / compF, z0, z0 + 17, '#f4ead2');
        faceQuad(ctx, W, S, tp - dp, tp + dp, z0, z0 + 15, '#6b3f22');
        faceVertical(ctx, W, S, tp, z0, z0 + 15, '#55311a');
        const m = lerpP(W, S, tp + dp * 0.6);
        ret(ctx, m[0], m[1] - z0 - 8, 1, 1, '#f2c230');
        if (pronto && H >= 28 && !repos) {
          faceQuad(ctx, W, S, tp - 8 / compF, tp + 8 / compF, z0 + 19, z0 + 25, '#8a5a2b');
          faceQuad(ctx, W, S, tp - 7 / compF, tp + 7 / compF, z0 + 20, z0 + 24, '#c79a5b');
          faceLinha(ctx, W, S, tp - 5 / compF, tp + 4 / compF, z0 + 22, '#6b3f22');
        }
      } else {
        faceQuad(ctx, W, S, tp - dp, tp + dp, z0, portaTopo, '#3a2a22');
      }
    }
  }

  // postes da estrutura (frente)
  if (temEstrutura) {
    for (const q of [W, S, E]) ret(ctx, q[0] - 1, q[1] - LAJE - H, 2, H, mad);
    for (const [a, c] of [[W, S], [S, E], [N, W], [N, E]]) linha(ctx, a[0], a[1] - LAJE - H, c[0], c[1] - LAJE - H, mad);
  }

  // telhado
  let cume = null;
  if (pronto || p >= 65) {
    const modo = pronto || p >= 88 ? 'telha' : p >= 78 ? 'manta' : 'caibros';
    cume = telhado(ctx, b, LAJE + H, est.telhado, modo);
    if (Tema.nome && pronto && cume.Wp) {
      // pisca-pisca ou bandeirinhas no beiral, conforme a data
      enfeiteBeiral(ctx, cume.Wp, cume.Sp, t, 0);
      enfeiteBeiral(ctx, cume.Sp, cume.Ep, t, 1);
    }
  }

  if (pronto && est.mural && wh > 0) desenharMural(ctx, W, S, w, compF, LAJE);
  if (b.dados.novaFuncao) desenharSetaFuncao(ctx, b, t, R);

  if (pronto && cume) {
    if (est.antena) {
      const m = lerpP(cume.R1, cume.R2, 0.5);
      ret(ctx, m[0], m[1] - 12, 1, 12, '#9aa3ab');
      ret(ctx, m[0] - 2, m[1] - 9, 5, 1, '#9aa3ab');
      ret(ctx, m[0] - 1, m[1] - 14, 3, 2, Math.floor(t * 2) % 2 ? '#ff5a4f' : '#7a2a26');
    }
    if (est.bandeira) {
      const m = lerpP(cume.R1, cume.R2, 0.5);
      ret(ctx, m[0], m[1] - 16, 1, 16, '#5b4a3a');
      for (let i = 0; i < 9; i++) {
        const ond = Math.round(Math.sin(t * 4 + i * 0.7) * 1);
        ret(ctx, m[0] + 1 + i, m[1] - 16 + ond, 1, 5, i < 3 ? '#2f6fb0' : '#f4ead2');
      }
    }
    if (b.dados.status === 'atual') {
      const c = lerpP(cume.R2, iso(bx + w, by + d / 2, LAJE + H), 0.45);
      ret(ctx, c[0] - 2, c[1] - 10, 5, 10, '#8f4a33');
      ret(ctx, c[0] - 3, c[1] - 11, 7, 2, '#6b3526');
      if (Math.random() < 0.06) particulas.push({ x: c[0] + 0.5, y: c[1] - 12, vx: 3 + Math.random() * 3, vy: -9 - Math.random() * 4, vida: 0, max: 3, cor: '#e8e4dc', tam: 2, g: 0 });
    }
  }

  if (!pronto) desenharObra(ctx, b, t, R, particulas, dono, wh);

  if (pronto && cume && cume.Wp) {
    // prédio pronto: o nome vai numa faixa presa na frente do telhado; a placa completa só aparece em destaque
    const m = subir(lerpP(cume.Wp, cume.Sp, 0.5), Math.round(b.RH * 0.4));
    R.push({ x: m[0], y: m[1], texto: tx(b.dados.nome), tipo: 'faixa', predio: b, cor: est.telhado, largura: cume.Sp[0] - cume.Wp[0] });
    R.push({ x: b.topoRotulo[0], y: b.topoRotulo[1], texto: tx(b.dados.nome), sub: rotuloStatus(b), tipo: 'predio', predio: b, soDestaque: true });
  } else {
    R.push({ x: b.topoRotulo[0], y: b.topoRotulo[1], texto: tx(b.dados.nome), sub: rotuloStatus(b), tipo: 'predio', predio: b });
  }
}

function rotuloStatus(b) {
  const p = b.dados;
  if (p.status === 'em_obra') return p.continuo ? tl('rot_lab') : tl('rot_obra', { p: b.prog });
  if (p.status === 'terreno') return tl('rot_terreno');
  if (p.repositorios) return tl('rot_repos', { n: p.repositorios.length });
  if (p.emissor) return (p.subtitulo ? tx(p.subtitulo) + ' · ' : '') + p.emissor;
  const per = tx(p.periodo);
  if (per && !/editar|\(edit\)/i.test(per)) return per;
  return p.status === 'atual' ? tl('rot_atual') : tl('rot_pronto');
}

const CICLO = 13;

// Rotina do dono na obra: martela, anda até a escada, sobe, fura, desce, volta.
function rotinaTrabalho(b, t, alturaAndaime) {
  const { x: bx, y: by, w, d } = b;
  const tt = (((t + b.fase) % CICLO) + CICLO) % CICLO;
  const xa = bx + w * 0.22, xb = bx + w * 0.8;
  const yChao = by + d + 0.5, yTabua = by + d + 0.3;
  const temAndaime = alturaAndaime > 0;
  const passo = Math.floor(t * 8) % 4;
  if (tt < 4) return { x: xa, y: yChao, z: 0, vista: 'lado', flip: false, acao: 'martelo', fase: Math.floor(tt * 2.6) % 2 };
  if (tt < 5.5) return { x: xa + (xb - xa) * (tt - 4) / 1.5, y: yChao, z: 0, vista: 'lado', flip: false, passo };
  if (tt < 11.5 && !temAndaime) return { x: xb, y: yChao, z: 0, vista: 'lado', flip: false, acao: tt < 8.5 ? 'furadeira' : 'martelo', fase: Math.floor(tt * 10) % 2 };
  if (tt < 7) { const k = (tt - 5.5) / 1.5; return { x: xb, y: yChao + (yTabua - yChao) * k, z: alturaAndaime * k, vista: 'costas', acao: 'subir', fase: Math.floor(tt * 6) % 2 }; }
  if (tt < 10) return { x: xb - 0.25, y: yTabua, z: alturaAndaime, vista: 'lado', flip: false, acao: 'furadeira', fase: Math.floor(tt * 14) % 2 };
  if (tt < 11.5) { const k = 1 - (tt - 10) / 1.5; return { x: xb, y: yChao + (yTabua - yChao) * k, z: alturaAndaime * k, vista: 'costas', acao: 'subir', fase: Math.floor(tt * 6) % 2 }; }
  return { x: xb - (xb - xa) * (tt - 11.5) / 1.5, y: yChao, z: 0, vista: 'lado', flip: true, passo };
}

function desenharObra(ctx, b, t, R, particulas, dono, wh) {
  const { x: bx, y: by, w, d, H, prog: p, lote } = b;
  const yf = by + d;

  // guindaste (atrás, no canto direito)
  if (b.dados.guindaste && p < 75) desenharGuindaste(ctx, bx + w + 0.5, by + 0.5, t, b.fase);

  // andaime
  let topoTabua = 0;
  if (p >= 20) {
    const alt = Math.min(H, wh + 10);
    const yA = yf + 0.15, yB = yf + 0.42;
    const tubo = '#8d9aa3';
    const xs = [];
    for (let i = 0; i <= w; i += Math.max(1, Math.floor(w / 2))) xs.push(i === 0 ? 0.05 : Math.min(i, w - 0.05));
    if (xs[xs.length - 1] < w - 0.1) xs.push(w - 0.05);
    for (const x of xs) { const q = iso(bx + x, yA); ret(ctx, q[0], q[1] - alt - 4, 1, alt + 4, tom(tubo, -0.25)); }
    for (let z = 12; z <= alt; z += 13) {
      topoTabua = z;
      poly(ctx, [subir(iso(bx, yA), z), subir(iso(bx + w, yA), z), subir(iso(bx + w, yB), z), subir(iso(bx, yB), z)], '#c58c4b');
      faceQuad(ctx, iso(bx, yB), iso(bx + w, yB), 0, 1, z - 2, z, '#8a5a2b');
    }
    for (let i = 0; i < xs.length; i++) {
      const q = iso(bx + xs[i], yB);
      ret(ctx, q[0], q[1] - alt - 4, 1, alt + 4, tubo);
      if (i > 0 && topoTabua > 0) {
        const q0 = iso(bx + xs[i - 1], yB);
        linha(ctx, q0[0], q0[1] - 2, q[0], q[1] - topoTabua + 2, tom(tubo, -0.1));
      }
    }
    // escada
    const xe = bx + w * 0.8;
    const base = iso(xe, yf + 0.62), topo = subir(iso(xe, yf + 0.28), topoTabua + 8);
    linha(ctx, base[0] - 3, base[1], topo[0] - 3, topo[1], '#a8743c');
    linha(ctx, base[0] + 3, base[1], topo[0] + 3, topo[1], '#a8743c');
    for (let k = 0.08; k < 1; k += 0.12) {
      const q = lerpP(base, topo, k);
      ret(ctx, q[0] - 2, q[1], 5, 1, '#c9965a');
    }
  }

  // o dono trabalhando (ou conversando)
  const r = b.trab;
  const g = iso(r.x, r.y);
  desenharPersonagem(ctx, g[0], g[1], dono.visual, { vista: r.vista, flip: r.flip, passo: r.passo || 0, acao: r.acao, fase: r.fase, z: r.z, capacete: !Tema.chapeu, chapeu: Tema.chapeu, colete: true, semSombra: r.z > 0 });
  if (r.modo === 'falando') {
    const bx0 = Math.round(g[0]) + 6, by0 = Math.round(g[1] - r.z) - 38;
    ret(ctx, bx0, by0, 15, 9, '#2b1a10');
    ret(ctx, bx0 + 1, by0 + 1, 13, 7, '#ffffff');
    ret(ctx, bx0 + 2, by0 + 9, 2, 2, '#2b1a10');
    ret(ctx, bx0 + 2, by0 + 8, 2, 1, '#ffffff');
    const n = Math.floor(t * 3) % 4;
    for (let i = 0; i < Math.min(n, 3); i++) ret(ctx, bx0 + 3 + i * 4, by0 + 4, 2, 1, '#2b1a10');
  }
  if (r.acao === 'martelo' && r.fase === 1 && b.ultimaBatida === 0) {
    for (let i = 0; i < 4; i++) particulas.push({ x: g[0] + 12, y: g[1] - r.z - 12, vx: 8 + Math.random() * 18, vy: -14 - Math.random() * 16, vida: 0, max: 0.45, cor: i % 2 ? '#e7d6b0' : '#c0673f', tam: 1, g: 70 });
  }
  if (r.acao === 'furadeira' && Math.random() < 0.5) {
    particulas.push({ x: g[0] + 13, y: g[1] - r.z - 14, vx: 5 + Math.random() * 25, vy: -10 - Math.random() * 25, vida: 0, max: 0.3, cor: Math.random() < 0.5 ? '#ffe36b' : '#ffffff', tam: 1, g: 90 });
  }
  b.ultimaBatida = r.acao === 'martelo' ? r.fase : 0;
  R.push({ x: g[0], y: g[1] - r.z - 30, texto: dono.nome, tipo: 'dono' });

  // materiais
  if (p < 95) {
    const mx = bx + w + 0.15;
    caixa(ctx, mx, by + d * 0.55, 0.6, 0.45, 0, 2, '#b08a5a', '#8a6a42', '#6f5434');
    caixa(ctx, mx + 0.05, by + d * 0.55 + 0.05, 0.5, 0.35, 2, 6, '#d0784c', '#b5603a', '#97492b');
    caixa(ctx, mx + 0.1, by + 1.2, 0.7, 0.22, 0, 2, '#e0b06a', '#c08c4a', '#a07038');
    caixa(ctx, mx + 0.1, by + 1.2, 0.7, 0.22, 2, 2, '#e8bb76', '#c08c4a', '#a07038');
    caixa(ctx, mx + 0.25, by + d - 0.25, 0.35, 0.3, 0, 4, '#efeae0', '#d6cfc0', '#b9b1a0');
  }

  // tapume
  const fa = iso(lote.x0, lote.y1), fb = iso(lote.x1, lote.y1), fc = iso(lote.x1, lote.y0);
  const lenF = (lote.x1 - lote.x0) * HW, lenD = (lote.y1 - lote.y0) * HW;
  for (const [a, c, len, esc] of [[fc, fb, lenD, -0.15], [fa, fb, lenF, 0]]) {
    faceQuad(ctx, a, c, 0, 1, 2, 8, tom('#f3efe6', esc));
    for (let px = 0; px < len; px += 12) faceQuad(ctx, a, c, px / len, Math.min(1, (px + 6) / len), 2, 8, tom('#e8742a', esc));
    for (let px = 0; px <= len; px += HW * 2) faceVertical(ctx, a, c, px / len, 0, 10, '#6b4a2f');
  }
  // placa com a barra de progresso
  const tp = 0.5, dtp = 11 / lenF;
  faceVertical(ctx, fa, fb, tp - dtp + 2 / lenF, 0, 12, '#6b4a2f');
  faceVertical(ctx, fa, fb, tp + dtp - 2 / lenF, 0, 12, '#6b4a2f');
  faceQuad(ctx, fa, fb, tp - dtp, tp + dtp, 9, 21, '#3a2a1c');
  faceQuad(ctx, fa, fb, tp - dtp + 1 / lenF, tp + dtp - 1 / lenF, 10, 20, '#f2c230');
  faceQuad(ctx, fa, fb, tp - dtp + 3 / lenF, tp + dtp - 3 / lenF, 12, 15, '#5b4a32');
  const fim = tp - dtp + 3 / lenF + (2 * dtp - 6 / lenF) * (p / 100);
  if (b.dados.continuo) {
    faceQuad(ctx, fa, fb, tp - dtp + 3 / lenF, tp + dtp - 3 / lenF, 12, 15, '#f2c230');
    faceLinha(ctx, fa, fb, tp - dtp + 4 / lenF, tp + dtp - 8 / lenF, 14, '#3a2a1c');
  } else if (p > 0) faceQuad(ctx, fa, fb, tp - dtp + 3 / lenF, fim, 12, 15, '#4caf50');
  faceLinha(ctx, fa, fb, tp - dtp + 3 / lenF, tp + dtp - 6 / lenF, 18, '#3a2a1c');
}

function desenharGuindaste(ctx, gx, gy, t, fase) {
  const [x, y] = iso(gx, gy);
  const h = 84, topo = y - h;
  const am = '#f2c230', amE = '#c9971c';
  ret(ctx, x - 5, y - 3, 11, 4, '#6d6d6d');
  ret(ctx, x - 3, y - h, 1, h, am);
  ret(ctx, x + 3, y - h, 1, h, am);
  for (let z = 0; z < h - 4; z += 6) {
    linha(ctx, x - 3, y - z, x + 3, y - z - 6, amE);
    ret(ctx, x - 2, y - z - 6, 5, 1, amE);
  }
  // lança e contralança
  ret(ctx, x - 62, topo - 3, 84, 2, am);
  ret(ctx, x - 62, topo + 1, 62, 1, amE);
  for (let k = x - 62; k < x; k += 6) linha(ctx, k, topo - 1, k + 3, topo + 1, amE);
  ret(ctx, x + 12, topo - 2, 8, 7, '#7a7a7a');
  ret(ctx, x + 12, topo - 2, 8, 1, '#9a9a9a');
  linha(ctx, x, topo - 14, x - 60, topo - 3, '#555');
  linha(ctx, x, topo - 14, x + 19, topo - 3, '#555');
  ret(ctx, x - 1, topo - 14, 3, 11, am);
  // cabine
  ret(ctx, x - 5, topo, 7, 7, '#e8d9b5');
  ret(ctx, x - 4, topo + 1, 4, 3, '#7fc4de');
  // carrinho e carga
  const tx = Math.round(x - 22 - 26 * (0.5 + 0.5 * Math.sin(t * 0.35 + fase)));
  const bal = Math.sin(t * 1.4 + fase) * 1.6;
  const cabo = 30 + Math.round(Math.sin(t * 0.5 + fase) * 6);
  ret(ctx, tx - 2, topo - 1, 5, 2, '#444');
  linha(ctx, tx, topo + 1, tx + bal, topo + cabo, '#333');
  ret(ctx, tx + bal - 5, topo + cabo, 10, 4, '#d0784c');
  ret(ctx, tx + bal - 5, topo + cabo, 10, 1, '#e8956a');
}

// Mural de certificados na fachada (à esquerda da porta)
function desenharMural(ctx, W, S, w, comp, z0) {
  const portaI = Math.floor(w / 2);
  const t1 = portaI / w - 2 / comp, t0 = 3 / comp;
  faceQuad(ctx, W, S, t0, t1, z0 + 6, z0 + 22, '#6b3a1e');
  faceQuad(ctx, W, S, t0 + 1 / comp, t1 - 1 / comp, z0 + 7, z0 + 21, '#c79a5b');
  const papeis = Math.max(2, Math.floor((t1 - t0) * comp / 7));
  for (let i = 0; i < papeis; i++) {
    const a = t0 + (i + 0.2) / papeis * (t1 - t0), c = a + 0.6 / papeis * (t1 - t0);
    const alto = i % 2 === 0;
    faceQuad(ctx, W, S, a, c, z0 + (alto ? 12 : 9), z0 + (alto ? 19 : 16), '#fbf3df');
    faceLinha(ctx, W, S, a + 1 / comp, c - 1 / comp, z0 + (alto ? 17 : 14), '#8a5a2b');
    const m = lerpP(W, S, c - 1.5 / comp);
    ret(ctx, m[0], m[1] - z0 - (alto ? 13 : 10), 2, 2, '#f2c230');
  }
}

// Placa em seta ao lado do prédio, apontando para ele, com uma flecha que balança: função nova no mesmo emprego
function desenharSetaFuncao(ctx, b, t, R) {
  const { x: bx, y: by, d } = b;
  const [sx, sy] = iso(bx - 0.5, by + d - 0.15);
  ret(ctx, sx - 1, sy - 20, 2, 20, '#6b4426');
  const a = [sx - 10, sy - 5], c = [sx + 8, sy + 4];
  faceQuad(ctx, a, c, 0, 1, 12, 20, '#6b3a1e');
  faceQuad(ctx, a, c, 0.05, 0.95, 13, 19, '#f2c230');
  poly(ctx, [subir(c, 22), [c[0] + 6, c[1] + 3 - 16], subir(c, 10)], '#6b3a1e');
  poly(ctx, [subir(c, 20), [c[0] + 4, c[1] + 2 - 16], subir(c, 12)], '#f2c230');
  faceLinha(ctx, a, c, 0.15, 0.8, 16, '#6b3a1e');
  // flecha dourada que vai e volta
  const k = Math.round(Math.sin(t * 5) * 2);
  const fx = sx - 2 + k * 2, fy = sy - 31 + k;
  const contorno = '#2b1a10', ouro = '#ffd23f';
  poly(ctx, [[fx - 7, fy - 2], [fx + 1, fy + 2], [fx + 1, fy + 5], [fx - 7, fy + 1]], contorno);
  poly(ctx, [[fx, fy - 4], [fx + 9, fy + 4.5], [fx, fy + 9]], contorno);
  poly(ctx, [[fx - 6, fy - 1], [fx + 1, fy + 2.5], [fx + 1, fy + 3.5], [fx - 6, fy]], ouro);
  poly(ctx, [[fx + 1, fy - 2], [fx + 7, fy + 4], [fx + 1, fy + 7]], ouro);
  R.push({ x: sx, y: sy - 44, texto: tl('nova_funcao_balao'), tipo: 'balao' });
}
