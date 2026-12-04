'use strict';

// Mapa, chão pré-renderizado, objetos do cenário, colisão e caminhos.

let MAP_W = 40;
const MAP_H = 40;
const PRACA = { x0: 2, y0: 15, x1: 9, y1: 22 };
const SPAWN = { x: 5.5, y: 19.5 };
const ESPINHA = 10;          // rua vertical que liga a praça às trilhas
const RUA0 = 9, ENTRE_RUAS = 10;
const LAGO = { x: 24, y: 35.5, rx: 4.6, ry: 2.2 };

const Mundo = {
  tiles: [], bloq: [], predios: [], trilhas: [], objetos: [], agua: [],
  chao: null, GX: 0
};

function dentro(x, y) { return x >= 0 && y >= 0 && x < MAP_W && y < MAP_H; }

// Distribui os itens de cada trilha ao longo da sua rua, com a porta virada para ela.
function organizarTrilhas(DATA) {
  let fimMax = 0;
  Mundo.trilhas = DATA.trilhas.map((tr, i) => {
    const rua = RUA0 + i * ENTRE_RUAS;
    let x = ESPINHA + 3;
    for (const item of tr.itens) {
      const [w, d] = porteDe(item);
      const obra = item.status === 'em_obra';
      item.pos = [x, rua - d - (obra ? 1 : 0)];
      item.trilha = tr.id;
      x += w + (obra ? 1 : 0) + 2;
    }
    fimMax = Math.max(fimMax, x);
    return { id: tr.id, nome: tr.nome, rua, fim: x, itens: [] };
  });
  MAP_W = Math.max(40, fimMax + 5);
}

function criarMundo(DATA) {
  organizarTrilhas(DATA);
  const T = Mundo.tiles = Array.from({ length: MAP_H }, () => Array(MAP_W).fill('g'));
  const B = Mundo.bloq = Array.from({ length: MAP_H }, () => Array(MAP_W).fill(false));
  const rng = mulberry32(20261203);

  // praça
  for (let y = PRACA.y0; y < PRACA.y1; y++) {
    for (let x = PRACA.x0; x < PRACA.x1; x++) {
      const canto = (x === PRACA.x0 || x === PRACA.x1 - 1) && (y === PRACA.y0 || y === PRACA.y1 - 1);
      if (!canto) T[y][x] = 's';
    }
  }

  // prédios
  const itens = [];
  DATA.trilhas.forEach((tr, i) => tr.itens.forEach(item => itens.push([item, i])));
  Mundo.predios = itens.map(([item, i], k) => {
    const b = prepararPredio(item, k);
    Mundo.trilhas[i].itens.push(b);
    return b;
  });
  for (const b of Mundo.predios) {
    for (let y = b.lote.y0; y < b.lote.y1; y++) {
      for (let x = b.lote.x0; x < b.lote.x1; x++) {
        if (!dentro(x, y)) continue;
        B[y][x] = true;
        T[y][x] = b.obra ? 'd' : b.terreno ? 'l' : T[y][x];
      }
    }
  }

  // ruas: praça -> espinha -> uma rua por trilha
  const pisar = (x, y) => { if (dentro(x, y) && T[y][x] === 'g' && !B[y][x]) T[y][x] = 'p'; };
  const meioPraca = Math.floor((PRACA.y0 + PRACA.y1) / 2);
  for (let x = PRACA.x1 - 1; x <= ESPINHA + 1; x++) { pisar(x, meioPraca - 1); pisar(x, meioPraca); }
  const ultima = Mundo.trilhas[Mundo.trilhas.length - 1].rua;
  for (let y = Math.min(RUA0, meioPraca - 1); y <= Math.max(ultima + 1, meioPraca); y++) { pisar(ESPINHA, y); pisar(ESPINHA + 1, y); }
  for (const tr of Mundo.trilhas) {
    for (let x = ESPINHA; x < tr.fim; x++) { pisar(x, tr.rua); pisar(x, tr.rua + 1); }
  }

  // lago
  Mundo.agua = [];
  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      const dx = (x + 0.5 - LAGO.x) / LAGO.rx, dy = (y + 0.5 - LAGO.y) / LAGO.ry;
      if (dx * dx + dy * dy < 1 && T[y][x] === 'g') { T[y][x] = 'w'; B[y][x] = true; Mundo.agua.push([x, y, rng()]); }
    }
  }

  // objetos
  const O = Mundo.objetos = [];
  const livre = (x, y, m) => {
    for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) {
      const xx = x + i, yy = y + j;
      if (!dentro(xx, yy)) continue;
      if (T[yy][xx] !== 'g' || B[yy][xx]) return false;
    }
    return true;
  };
  const longeDoInicio = (x, y) => Math.hypot(x + 0.5 - SPAWN.x, y + 0.5 - SPAWN.y) > 3.5;

  const add = (x, y, tipo, extra) => {
    B[y][x] = true;
    O.push(Object.assign({ tipo, tx: x, ty: y, x0: x + 0.2, y0: y + 0.2, x1: x + 0.8, y1: y + 0.8, semente: rng() }, extra || {}));
  };

  // praça: postes, mural de visitas, correio e banco
  for (const [x, y] of [[PRACA.x0, PRACA.y0 + 1], [PRACA.x1 - 1, PRACA.y0 + 1], [PRACA.x0, PRACA.y1 - 2], [PRACA.x1 - 1, PRACA.y1 - 2]]) add(x, y, 'poste');
  add(4, 16, 'quadro', { clicavel: 'visitas', chave: 'mural' });
  add(7, 20, 'correio', { clicavel: 'contato', chave: 'contato' });
  add(3, 20, 'banco');
  add(6, 16, 'computador', { clicavel: 'computador', chave: 'computador' });
  if (Tema.nome) add(3, 18, 'enfeite'); // árvore de Natal, fogueira, bolo… conforme a data

  // placas no começo de cada trilha
  for (const tr of Mundo.trilhas) add(ESPINHA + 2, tr.rua + 2, 'placa', { clicavel: 'trilha', nome: tr.nome, trilha: tr });

  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      const borda = x < 2 || y < 2;
      const frente = x >= MAP_W - 2 || y >= MAP_H - 2;
      const r = rng();
      if (borda) {
        if (r < 0.8 && livre(x, y, 0)) add(x, y, 'arvore', { pinheiro: rng() < 0.4 });
      } else if (frente) {
        if (r < 0.22 && livre(x, y, 0)) add(x, y, 'arvore', { pinheiro: rng() < 0.3 });
      } else if (r < 0.06 && livre(x, y, 1) && longeDoInicio(x, y)) {
        add(x, y, 'arvore', { pinheiro: rng() < 0.3 });
      } else if (r < 0.09 && livre(x, y, 1) && longeDoInicio(x, y)) {
        // no Halloween e na Páscoa, parte dos arbustos vira abóboras e ovinhos
        add(x, y, (Tema.nome === 'halloween' || Tema.nome === 'pascoa') && rng() < 0.5 ? 'miudeza' : 'arbusto');
      }
    }
  }

  for (const b of Mundo.predios) O.push(Object.assign(b, { tipo: 'predio' }));

  Mundo.chao = renderizarChao(rng);
}

function renderizarChao(rng) {
  const T = Mundo.tiles;
  const largura = (MAP_W + MAP_H) * HW, altura = (MAP_W + MAP_H) * HH + 28;
  const cv = document.createElement('canvas');
  cv.width = largura; cv.height = altura;
  const c = cv.getContext('2d');
  Mundo.GX = MAP_H * HW;
  c.translate(Mundo.GX, 0);
  const tipo = (x, y) => dentro(x, y) ? T[y][x] : 'g';
  const pontoNoBloco = (sx, sy, u, v) => [Math.round(sx + (u - v) * HW), Math.round(sy + (u + v) * HH)];

  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      const [sx, sy] = iso(x, y);
      const t = T[y][x];
      if (t === 'g' && Tema.natal) {
        losango(c, sx, sy, tom('#e9eff4', (rng() - 0.5) * 0.04));
        for (let k = 0; k < 3; k++) {
          const [px, py] = pontoNoBloco(sx, sy, 0.15 + rng() * 0.7, 0.15 + rng() * 0.7);
          ret(c, px, py, 2, 1, '#cfdbe6');
        }
        if (rng() < 0.25) {
          const [px, py] = pontoNoBloco(sx, sy, 0.2 + rng() * 0.6, 0.2 + rng() * 0.6);
          ret(c, px, py, 1, 1, '#5f8f4a'); ret(c, px + 2, py, 1, 1, '#5f8f4a'); ret(c, px + 1, py - 1, 1, 1, '#76a85a');
        }
      } else if (t === 'g') {
        losango(c, sx, sy, tom('#69b03c', (rng() - 0.5) * 0.06));
        for (let k = 0; k < 3; k++) {
          const [px, py] = pontoNoBloco(sx, sy, 0.15 + rng() * 0.7, 0.15 + rng() * 0.7);
          ret(c, px, py, 1, 1, '#4e8f2c'); ret(c, px + 2, py, 1, 1, '#4e8f2c'); ret(c, px + 1, py - 1, 1, 1, '#8fd05a');
        }
        if (rng() < 0.09) {
          const [px, py] = pontoNoBloco(sx, sy, 0.2 + rng() * 0.6, 0.2 + rng() * 0.6);
          const cor = ['#f2f2f2', '#f5d33f', '#e8577a', '#9b7fe0'][Math.floor(rng() * 4)];
          ret(c, px - 1, py, 1, 1, cor); ret(c, px + 1, py, 1, 1, cor); ret(c, px, py - 1, 1, 1, cor); ret(c, px, py + 1, 1, 1, cor); ret(c, px, py, 1, 1, '#f5b53f');
        }
      } else if (t === 'p') {
        losango(c, sx, sy, tom('#d2ab72', (rng() - 0.5) * 0.05));
        for (let k = 0; k < 4; k++) {
          const [px, py] = pontoNoBloco(sx, sy, 0.1 + rng() * 0.8, 0.1 + rng() * 0.8);
          ret(c, px, py, rng() < 0.5 ? 2 : 1, 1, rng() < 0.5 ? '#b18a55' : '#e2c08a');
        }
        // grama invadindo a borda do caminho
        for (const [nx, ny, u0, v0] of [[x - 1, y, 0, 0.5], [x, y - 1, 0.5, 0], [x + 1, y, 1, 0.5], [x, y + 1, 0.5, 1]]) {
          if (tipo(nx, ny) !== 'g') continue;
          for (let k = 0; k < 3; k++) {
            const u = u0 === 0.5 ? 0.15 + rng() * 0.7 : u0 === 0 ? 0.05 : 0.95;
            const v = v0 === 0.5 ? 0.15 + rng() * 0.7 : v0 === 0 ? 0.05 : 0.95;
            const [px, py] = pontoNoBloco(sx, sy, u, v);
            ret(c, px, py, 2, 1, Tema.natal ? '#e9eff4' : '#69b03c');
          }
        }
        if (Tema.natal) for (let k = 0; k < 3; k++) {
          const [px, py] = pontoNoBloco(sx, sy, 0.1 + rng() * 0.8, 0.1 + rng() * 0.8);
          ret(c, px, py, 1, 1, '#f4f8fb');
        }
      } else if (t === 's') {
        const alt = (x + y) % 2 === 0;
        losango(c, sx, sy, alt ? '#c7bda7' : '#bdb29b');
        linha(c, sx - HW + 1, sy + HH, sx, sy + 1, '#a39882');
        linha(c, sx, sy + 1, sx + HW - 1, sy + HH, '#d9d0bd');
        if (rng() < 0.3) { const [px, py] = pontoNoBloco(sx, sy, 0.3 + rng() * 0.4, 0.3 + rng() * 0.4); ret(c, px, py, 2, 1, '#a99e88'); }
        if (Tema.natal && rng() < 0.6) { const [px, py] = pontoNoBloco(sx, sy, 0.1 + rng() * 0.8, 0.1 + rng() * 0.8); ret(c, px, py, 2, 1, '#f4f8fb'); }
      } else if (t === 'l') {
        losango(c, sx, sy, Tema.natal ? tom('#f2f6f9', (rng() - 0.5) * 0.03) : tom('#86bf4f', (rng() - 0.5) * 0.04));
        if (rng() < 0.5) { const [px, py] = pontoNoBloco(sx, sy, 0.2 + rng() * 0.6, 0.2 + rng() * 0.6); ret(c, px, py, 2, 1, Tema.natal ? '#d5e0ea' : '#74ab42'); }
      } else if (t === 'd') {
        losango(c, sx, sy, tom('#a8794a', (rng() - 0.5) * 0.06));
        for (let k = 0; k < 4; k++) {
          const [px, py] = pontoNoBloco(sx, sy, 0.1 + rng() * 0.8, 0.1 + rng() * 0.8);
          ret(c, px, py, 2, 1, rng() < 0.5 ? '#8e6339' : '#bb8c5a');
        }
      } else if (t === 'w') {
        losango(c, sx, sy, '#3f97c2');
        const areia = '#e3d49c', margem = '#2f7aa0';
        if (tipo(x - 1, y) !== 'w') { linha(c, sx - HW, sy + HH, sx, sy, areia); linha(c, sx - HW + 2, sy + HH, sx, sy + 1, margem); }
        if (tipo(x, y - 1) !== 'w') { linha(c, sx, sy, sx + HW, sy + HH, areia); linha(c, sx, sy + 1, sx + HW - 2, sy + HH, margem); }
        if (tipo(x + 1, y) !== 'w') linha(c, sx + HW - 1, sy + HH, sx, sy + 2 * HH - 1, areia);
        if (tipo(x, y + 1) !== 'w') linha(c, sx - HW + 1, sy + HH, sx, sy + 2 * HH - 1, areia);
        if (rng() < 0.18) {
          const [px, py] = pontoNoBloco(sx, sy, 0.3 + rng() * 0.4, 0.3 + rng() * 0.4);
          elipse(c, px, py, 3, 1, '#4f9a3a'); ret(c, px + 1, py - 1, 1, 1, '#f2a7c3');
        }
      }
    }
  }

  // bordas da ilha
  const fundo = 20;
  for (let x = 0; x < MAP_W; x++) {
    const a = iso(x, MAP_H), b = iso(x + 1, MAP_H);
    poly(c, [a, b, [b[0], b[1] + fundo], [a[0], a[1] + fundo]], '#8f6139');
    poly(c, [[a[0], a[1] + 9], [b[0], b[1] + 9], [b[0], b[1] + 11], [a[0], a[1] + 11]], '#7a5232');
    poly(c, [a, b, [b[0], b[1] + 2], [a[0], a[1] + 2]], Tema.natal ? '#e9eff4' : '#4e8f2c');
    if (rng() < 0.5) ret(c, a[0] + 6, a[1] + 14 + rng() * 2, 3, 2, '#6b4529');
  }
  for (let y = 0; y < MAP_H; y++) {
    const a = iso(MAP_W, y + 1), b = iso(MAP_W, y);
    poly(c, [a, b, [b[0], b[1] + fundo], [a[0], a[1] + fundo]], '#6f4a2c');
    poly(c, [[a[0], a[1] + 9], [b[0], b[1] + 9], [b[0], b[1] + 11], [a[0], a[1] + 11]], '#5e3e25');
    poly(c, [a, b, [b[0], b[1] + 2], [a[0], a[1] + 2]], Tema.natal ? '#d5e0ea' : '#3f7a24');
    if (rng() < 0.5) ret(c, a[0] + 6, a[1] + 12 + rng() * 2, 3, 2, '#553620');
  }
  return cv;
}

// ---------- objetos do cenário ----------

function desenharObjeto(ctx, o, t, R) {
  const [sx, sy] = iso(o.tx + 0.5, o.ty + 0.5);
  if (o.tipo === 'arvore') {
    elipse(ctx, sx + 2, sy, 10, 4, 'rgba(25,45,15,0.3)');
    if (o.pinheiro) {
      ret(ctx, sx - 1, sy - 8, 3, 8, '#6b4426');
      const cores = ['#2c5e2e', '#3a7a38', '#4c9445'];
      for (let k = 0; k < 3; k++) {
        const base = sy - 6 - k * 8, lar = 11 - k * 3;
        poly(ctx, [[sx, base - 14], [sx + lar, base], [sx - lar, base]], cores[k]);
        poly(ctx, [[sx, base - 14], [sx - lar, base], [sx - lar + 4, base]], tom(cores[k], 0.15));
        if (Tema.natal) { ret(ctx, sx - lar + 1, base - 1, 3, 1, '#f4f8fb'); ret(ctx, sx + lar - 3, base - 1, 3, 1, '#e3ebf2'); }
      }
      if (Tema.natal) poly(ctx, [[sx, sy - 36], [sx + 3, sy - 31], [sx - 3, sy - 31]], '#f4f8fb');
    } else {
      ret(ctx, sx - 2, sy - 12, 4, 12, '#7a4b2a');
      ret(ctx, sx + 1, sy - 12, 1, 12, '#5e3a20');
      const sw = Math.round(Math.sin(t * 1.1 + o.semente * 9) * 0.7);
      circulo(ctx, sx + sw, sy - 22, 11, '#2f6b2a');
      circulo(ctx, sx - 1 + sw, sy - 24, 9, '#3f8a32');
      circulo(ctx, sx - 3 + sw, sy - 27, 5, '#5aa83e');
      ret(ctx, sx - 5 + sw, sy - 29, 2, 1, '#7cc456');
      if (Tema.natal) {
        elipse(ctx, sx - 2 + sw, sy - 31, 6, 2, '#f4f8fb');
        ret(ctx, sx - 9 + sw, sy - 26, 4, 1, '#e3ebf2');
        ret(ctx, sx + 5 + sw, sy - 27, 3, 1, '#e3ebf2');
      }
      if (o.semente > 0.6) {
        ret(ctx, sx + 4 + sw, sy - 20, 2, 2, '#d8433a');
        ret(ctx, sx - 6 + sw, sy - 17, 2, 2, '#d8433a');
      }
    }
  } else if (o.tipo === 'arbusto') {
    elipse(ctx, sx + 1, sy, 7, 3, 'rgba(25,45,15,0.25)');
    circulo(ctx, sx - 3, sy - 4, 4, '#3a7f30');
    circulo(ctx, sx + 3, sy - 4, 4, '#357529');
    circulo(ctx, sx, sy - 7, 4, '#4c9a3c');
    ret(ctx, sx - 1, sy - 9, 2, 1, '#6fbf4f');
    if (Tema.natal) { elipse(ctx, sx, sy - 10, 3, 1, '#f4f8fb'); ret(ctx, sx - 6, sy - 7, 3, 1, '#e3ebf2'); ret(ctx, sx + 4, sy - 7, 3, 1, '#e3ebf2'); }
    if (o.semente > 0.5) { ret(ctx, sx - 3, sy - 6, 1, 1, '#f2f2f2'); ret(ctx, sx + 3, sy - 5, 1, 1, '#f2f2f2'); }
  } else if (o.tipo === 'poste') {
    ret(ctx, sx - 2, sy - 2, 5, 2, '#3b3b44');
    ret(ctx, sx, sy - 28, 1, 26, '#3b3b44');
    ret(ctx, sx - 2, sy - 33, 5, 5, '#3b3b44');
    ret(ctx, sx - 1, sy - 32, 3, 3, '#ffe39a');
    ret(ctx, sx - 3, sy - 34, 7, 1, '#2a2a30');
    enfeitePoste(ctx, sx, sy, t);
  } else if (o.tipo === 'enfeite') {
    const alto = desenharEnfeite(ctx, sx, sy, t);
    const chave = 'enfeite_' + (Tema.reveillon ? 'reveillon' : Tema.nome);
    R.push({ x: sx, y: sy - alto, texto: tl(chave, { dono: CURRICULO.dono.nome }), sub: tl(chave + '_sub'), tipo: 'objeto', objeto: o });
  } else if (o.tipo === 'miudeza') {
    desenharMiudeza(ctx, sx, sy, t, o.semente);
  } else if (o.tipo === 'banco') {
    caixa(ctx, o.tx + 0.15, o.ty + 0.35, 0.7, 0.3, 0, 5, '#b98a50', '#8a5a2b', '#74481f');
    caixa(ctx, o.tx + 0.15, o.ty + 0.25, 0.7, 0.1, 5, 6, '#c79a5b', '#8a5a2b', '#74481f');
  } else if (o.tipo === 'quadro') {
    ret(ctx, sx - 11, sy - 22, 2, 22, '#6b4426');
    ret(ctx, sx + 9, sy - 22, 2, 22, '#6b4426');
    ret(ctx, sx - 13, sy - 30, 26, 16, '#6b4426');
    ret(ctx, sx - 12, sy - 29, 24, 14, '#c79a5b');
    ret(ctx, sx - 10, sy - 27, 6, 5, '#f4ead2');
    ret(ctx, sx - 2, sy - 28, 6, 6, '#f7e08a');
    ret(ctx, sx + 6, sy - 26, 5, 6, '#f4ead2');
    ret(ctx, sx - 8, sy - 20, 8, 3, '#f4ead2');
    ret(ctx, sx - 7, sy - 26, 1, 1, '#d8433a');
    ret(ctx, sx + 1, sy - 27, 1, 1, '#2f6fb0');
    R.push({ x: sx, y: sy - 36, texto: tl(o.chave), sub: Visitas.total === null ? tl('em_breve') : tl('mural_resumo', { v: Visitas.total, c: Curtidas.total || 0 }), tipo: 'objeto', objeto: o });
  } else if (o.tipo === 'placa') {
    // placa de madeira apontando ao longo da rua
    elipse(ctx, sx, sy, 5, 2, 'rgba(25,45,15,0.25)');
    ret(ctx, sx - 1, sy - 26, 3, 26, '#6b4426');
    ret(ctx, sx + 1, sy - 26, 1, 26, '#553419');
    const a = [sx - 13, sy - 7], b = [sx + 11, sy + 5];
    faceQuad(ctx, a, b, 0, 1, 15, 24, '#6b3a1e');
    faceQuad(ctx, a, b, 0.04, 0.96, 16, 23, '#c79a5b');
    poly(ctx, [subir(b, 25), [b[0] + 7, b[1] + 3.5 - 19.5], subir(b, 14)], '#6b3a1e');
    poly(ctx, [subir(b, 23), [b[0] + 5, b[1] + 2.5 - 19.5], subir(b, 16)], '#c79a5b');
    faceLinha(ctx, a, b, 0.15, 0.85, 20, '#8a5a2b');
    ret(ctx, sx - 1, sy - 28, 3, 2, '#7a4b2a');
    R.push({ x: sx, y: sy - 32, texto: tx(o.nome), sub: tl('rot_trilha'), tipo: 'objeto', objeto: o });
  } else if (o.tipo === 'computador') {
    desenharComputador(ctx, o, sx, sy, t);
    R.push({ x: sx, y: sy - 38, texto: tl(o.chave), sub: Curtidas.texto(), tipo: 'objeto', objeto: o });
  } else if (o.tipo === 'correio') {
    ret(ctx, sx - 1, sy - 14, 2, 14, '#6b4426');
    ret(ctx, sx - 5, sy - 21, 10, 7, '#c8433a');
    ret(ctx, sx - 5, sy - 21, 10, 1, '#e26a5f');
    ret(ctx, sx - 5, sy - 15, 10, 1, '#8f2b24');
    ret(ctx, sx + 5, sy - 24, 1, 6, '#3b3b44');
    ret(ctx, sx + 5, sy - 24, 4, 3, '#f2c230');
    R.push({ x: sx, y: sy - 30, texto: tl(o.chave), tipo: 'objeto', objeto: o });
  }
}

// ---------- colisão e caminhos ----------

function bloqueado(tx, ty) {
  return !dentro(tx, ty) || Mundo.bloq[ty][tx];
}

function posicaoLivre(x, y) {
  const r = 0.22;
  return !bloqueado(Math.floor(x - r), Math.floor(y - r)) &&
         !bloqueado(Math.floor(x + r), Math.floor(y - r)) &&
         !bloqueado(Math.floor(x - r), Math.floor(y + r)) &&
         !bloqueado(Math.floor(x + r), Math.floor(y + r));
}

function buscarCaminho(sx, sy, gx, gy) {
  sx = Math.floor(sx); sy = Math.floor(sy); gx = Math.floor(gx); gy = Math.floor(gy);
  if (bloqueado(gx, gy)) {
    let melhor = null, md = Infinity;
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) {
      if (bloqueado(gx + i, gy + j)) continue;
      const dd = Math.hypot(i, j);
      if (dd < md) { md = dd; melhor = [gx + i, gy + j]; }
    }
    if (!melhor) return null;
    [gx, gy] = melhor;
  }
  const id = (x, y) => y * MAP_W + x;
  const g = new Map([[id(sx, sy), 0]]), de = new Map();
  const aberto = [[sx, sy, Math.hypot(gx - sx, gy - sy)]];
  const fechado = new Set();
  const viz = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
  let passos = 0;
  while (aberto.length && passos++ < 4000) {
    let mi = 0;
    for (let i = 1; i < aberto.length; i++) if (aberto[i][2] < aberto[mi][2]) mi = i;
    const [x, y] = aberto.splice(mi, 1)[0];
    const k = id(x, y);
    if (fechado.has(k)) continue;
    fechado.add(k);
    if (x === gx && y === gy) {
      const rota = [];
      let c = k;
      while (c !== undefined && c !== id(sx, sy)) { rota.push({ x: (c % MAP_W) + 0.5, y: Math.floor(c / MAP_W) + 0.5 }); c = de.get(c); }
      return rota.reverse();
    }
    for (const [dx, dy, custo] of viz) {
      const nx = x + dx, ny = y + dy;
      if (bloqueado(nx, ny)) continue;
      if (dx && dy && (bloqueado(x + dx, y) || bloqueado(x, y + dy))) continue;
      const nk = id(nx, ny), ng = g.get(k) + custo;
      if (ng < (g.has(nk) ? g.get(nk) : Infinity)) {
        g.set(nk, ng); de.set(nk, k);
        aberto.push([nx, ny, ng + Math.hypot(gx - nx, gy - ny)]);
      }
    }
  }
  return null;
}

// Ordem de desenho isométrica entre caixas que não se sobrepõem no chão.
function compararProfundidade(a, b) {
  const aFrente = a.x0 >= b.x1 || a.y0 >= b.y1;
  const bFrente = b.x0 >= a.x1 || b.y0 >= a.y1;
  if (aFrente && !bFrente) return 1;
  if (bFrente && !aFrente) return -1;
  return (a.x0 + a.x1 + a.y0 + a.y1) - (b.x0 + b.x1 + b.y0 + b.y1);
}

// Mesinha com um computador antigo; a tela mostra um coração que pulsa
function desenharComputador(ctx, o, sx, sy, t) {
  elipse(ctx, sx, sy, 11, 4, 'rgba(25,45,15,0.25)');
  caixa(ctx, o.tx + 0.15, o.ty + 0.2, 0.7, 0.6, 0, 11, '#c79a5b', '#8a5a2b', '#74481f');
  caixa(ctx, o.tx + 0.18, o.ty + 0.23, 0.64, 0.54, 11, 12, '#d9b07a', '#9c6a38', '#7f532a');
  // gabinete do monitor
  caixa(ctx, o.tx + 0.4, o.ty + 0.3, 0.2, 0.2, 12, 14, '#cfc5ad', '#b3a98f', '#9c937b');
  caixa(ctx, o.tx + 0.22, o.ty + 0.3, 0.56, 0.32, 14, 25, '#e8e0cc', '#cfc5ad', '#b3a98f');
  // tela na face da frente (lado sul)
  const a = iso(o.tx + 0.22, o.ty + 0.62), b = iso(o.tx + 0.78, o.ty + 0.62);
  faceQuad(ctx, a, b, 0.1, 0.9, 16, 24, '#16302a');
  const ha = performance.now() / 1000 - Curtidas.efeito;
  const festa = ha >= 0 && ha < 2.5;
  const pulso = festa ? Math.floor(t * 8) % 2 : Math.floor(t * 1.6) % 2;
  const m = lerpP(a, b, 0.5);
  const cx = m[0], cy = m[1] - 21;
  const cor = Curtidas.amou() || festa ? '#ff4f7b' : '#ff9eb5';
  const tam = pulso ? 1 : 0;
  ret(ctx, cx - 3 - tam, cy - 2, 3 + tam, 2, cor);
  ret(ctx, cx + 1, cy - 2, 3 + tam, 2, cor);
  ret(ctx, cx - 3 - tam, cy, 7 + tam * 2, 1, cor);
  ret(ctx, cx - 2 - tam, cy + 1, 5 + tam * 2, 1, cor);
  ret(ctx, cx - 1, cy + 2, 3, 1, cor);
  ret(ctx, cx, cy + 3, 1, 1, cor);
  ret(ctx, cx - 3, cy - 2, 1, 1, '#ffd6e4');
  // teclado e luzinha
  ret(ctx, sx - 5, sy - 13, 9, 2, '#cfc5ad');
  ret(ctx, sx - 4, sy - 13, 7, 1, '#b3a98f');
  ret(ctx, b[0] - 3, b[1] - 15, 1, 1, Math.floor(t * 2) % 2 ? '#7cff7c' : '#2f8f2f');
}
