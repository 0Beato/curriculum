'use strict';

// Personagens desenhados pixel a pixel, com contorno escuro.
// vista: 'frente' | 'costas' | 'lado'   passo: 0..3   acao: null | 'martelo' | 'furadeira' | 'subir'

const _pb = document.createElement('canvas');
const _ps = document.createElement('canvas');
_pb.width = _ps.width = 44;
_pb.height = _ps.height = 50;
const PCX = 22, PCY = 46;

function pintarPersonagem(c, ox, oy, L, s) {
  const fl = s.flip ? -1 : 1;
  const P = (rx, ry, w, h, cor) => {
    c.fillStyle = cor;
    c.fillRect(fl === 1 ? ox + rx : ox - rx - w, oy + ry, w, h);
  };
  const v = s.vista || 'frente';
  const st = s.passo || 0;
  const yb = (st === 1 || st === 3) ? -1 : 0;
  const acao = s.acao || null;
  const fase = s.fase || 0;

  const pele = L.pele, peleE = tom(pele, -0.18);
  const cam = L.camisa, camE = sombra(cam);
  const cal = L.calca, calE = sombra(cal);
  const tinta = '#24384a';
  // tatuagem no braço direito (manga curta para aparecer)
  const braco = (rx, ry, h, direito) => {
    if (!L.tatuagem) { P(rx, ry, 1, h, camE); return; }
    P(rx, ry, 1, 2, camE);
    P(rx, ry + 2, 1, h - 2, pele);
    if (direito) { P(rx, ry + 2, 1, 1, tinta); P(rx, ry + 4, 1, 1, tinta); }
  };
  const cab = L.cabeloCor, cabC = tom(cab, 0.22);
  const sap = '#3b2a20', olho = '#21160f';

  // pernas
  if (v === 'lado') {
    const a = st === 1 ? 2 : st === 3 ? -2 : 0;
    P(-2 - a, -7, 2, 6, calE); P(-2 - a, -1, 3, 1, sap);
    P(0 + a, -7, 2, 6, cal); P(0 + a, -1, 3, 1, sap);
  } else {
    const l = st === 1 ? 1 : 0, r = st === 3 ? 1 : 0;
    P(-3, -7, 3, 6 - l, cal); P(-3, -1 - l, 3, 1, sap);
    P(0, -7, 3, 6 - r, calE); P(0, -1 - r, 3, 1, sap);
  }

  // tronco
  if (v === 'lado') {
    P(-3, -14 + yb, 6, 7, cam); P(-3, -14 + yb, 1, 7, camE);
  } else {
    P(-4, -14 + yb, 8, 7, cam); P(3, -14 + yb, 1, 7, camE);
  }
  if (s.colete) {
    const lar = '#ef7b22', fai = '#ffe36b';
    if (v === 'lado') { P(-3, -14 + yb, 6, 6, lar); P(-3, -11 + yb, 6, 1, fai); }
    else { P(-4, -14 + yb, 3, 6, lar); P(1, -14 + yb, 3, 6, lar); P(-4, -11 + yb, 3, 1, fai); P(1, -11 + yb, 3, 1, fai); }
  }

  // braços
  const sw = st === 1 ? 1 : st === 3 ? -1 : 0;
  // lado sem flip mostra o braço direito; de frente ele fica à esquerda da tela; de costas, à direita
  const dirLado = !s.flip;
  if (v === 'lado') {
    if (!acao) {
      if (L.tatuagem) {
        P(-1 + sw, -13 + yb, 2, 2, camE); P(-1 + sw, -11 + yb, 2, 4, pele);
        if (dirLado) { P(-1 + sw, -11 + yb, 1, 1, tinta); P(0 + sw, -10 + yb, 1, 1, tinta); P(-1 + sw, -9 + yb, 1, 1, tinta); }
      } else { P(-1 + sw, -13 + yb, 2, 5, camE); P(-1 + sw, -8 + yb, 2, 1, pele); }
    }
  } else if (acao === 'subir') {
    const k = fase ? 2 : 0;
    P(-5, -19 + yb + k, 1, 6, L.tatuagem ? pele : camE); P(-5, -20 + yb + k, 1, 1, pele);
    P(4, -17 + yb - k, 1, 6, L.tatuagem ? pele : camE); P(4, -18 + yb - k, 1, 1, pele);
    if (L.tatuagem) { P(4, -15 + yb - k, 1, 1, tinta); P(4, -13 + yb - k, 1, 1, tinta); }
  } else {
    braco(-5, -13 + yb - sw, 5, v === 'frente');
    P(-5, -8 + yb - sw, 1, 1, pele);
    braco(4, -13 + yb + sw, 5, v === 'costas');
    P(4, -8 + yb + sw, 1, 1, pele);
  }

  // cabeça
  if (v === 'lado') {
    P(-3, -21 + yb, 7, 7, pele); P(4, -17 + yb, 1, 1, pele); P(-3, -15 + yb, 7, 1, peleE);
  } else {
    P(-4, -21 + yb, 8, 7, pele); P(-4, -15 + yb, 8, 1, peleE);
  }
  if (v === 'frente') { P(-2, -18 + yb, 1, 2, olho); P(1, -18 + yb, 1, 2, olho); }
  else if (v === 'lado') { P(2, -18 + yb, 1, 2, olho); }

  if (L.barba) {
    const bb = tom(cab, 0.05);
    if (v === 'frente') { P(-2, -16 + yb, 4, 1, bb); P(-1, -15 + yb, 2, 1, bb); }
    else if (v === 'lado') { P(2, -16 + yb, 3, 1, bb); P(2, -15 + yb, 2, 1, bb); }
  }
  // chapéus que cobrem a cabeça escondem o topo do cabelo; orelhas e chapéu de festa ficam por cima
  const cobre = s.capacete || ['gorro', 'palha', 'bruxa'].includes(s.chapeu);
  if (!cobre) cabelo(P, L.cabelo, v, yb, cab, cabC, pele);
  else cabeloSobCapacete(P, L.cabelo, v, yb, cab);

  if (L.oculos && v !== 'costas') {
    const ar = '#262626', br = '#cfe9f5';
    if (v === 'frente') { P(-3, -18 + yb, 3, 2, ar); P(0, -18 + yb, 3, 2, ar); P(-3, -18 + yb, 1, 1, br); P(0, -18 + yb, 1, 1, br); }
    else { P(1, -18 + yb, 3, 2, ar); P(1, -18 + yb, 1, 1, br); }
  }

  const lado = v === 'lado';
  if (s.chapeu === 'palha') {
    const pa = '#e2c07a', paE = '#b8913f';
    if (lado) { P(-6, -21 + yb, 13, 1, paE); P(-3, -25 + yb, 7, 4, pa); P(-3, -22 + yb, 7, 1, '#c8433a'); P(-2, -25 + yb, 2, 1, '#f2dca0'); }
    else { P(-7, -21 + yb, 14, 1, paE); P(-4, -25 + yb, 8, 4, pa); P(-4, -22 + yb, 8, 1, '#c8433a'); P(-3, -25 + yb, 2, 1, '#f2dca0'); }
  } else if (s.chapeu === 'bruxa') {
    const bx = '#3b2a5c', bxE = '#2a1f3d';
    P(-7, -21 + yb, 14, 1, bxE);
    P(-4, -24 + yb, 8, 3, bx); P(-3, -27 + yb, 6, 3, bx); P(-2, -30 + yb, 4, 3, bx);
    P(lado ? -3 : 0, -32 + yb, 3, 2, bx); P(lado ? -4 : 2, -33 + yb, 2, 1, bxE);
    P(-4, -22 + yb, 8, 1, '#ff8a1f');
  } else if (s.chapeu === 'orelhas') {
    const br = '#f4f8fb', rosa = '#f5a3c0';
    P(-5, -22 + yb, 10, 1, rosa);
    if (lado) { P(-3, -29 + yb, 2, 7, '#d9dde3'); P(0, -30 + yb, 2, 8, br); P(1, -29 + yb, 1, 6, rosa); }
    else { P(-4, -30 + yb, 2, 8, br); P(-3, -29 + yb, 1, 6, rosa); P(2, -30 + yb, 2, 8, br); P(2, -29 + yb, 1, 6, rosa); }
  } else if (s.chapeu === 'festa') {
    P(-3, -24 + yb, 6, 2, '#ff4d4d'); P(-2, -26 + yb, 4, 2, '#ffd23f'); P(-1, -28 + yb, 2, 2, '#4dd2ff');
    P(-1, -30 + yb, 2, 2, '#ff7ad9'); P(-4, -22 + yb, 1, 3, '#f4f8fb');
  } else if (s.chapeu === 'gorro') {
    // gorro de Papai Noel
    const vm = '#d8433a', vmE = '#a52a24', br = '#f4f8fb';
    if (v === 'lado') {
      P(-4, -24 + yb, 8, 3, vm); P(-3, -25 + yb, 5, 1, vm); P(-5, -26 + yb, 4, 1, vmE);
      P(-7, -27 + yb, 2, 2, br); P(-5, -21 + yb, 10, 2, br);
    } else {
      P(-5, -24 + yb, 10, 3, vm); P(-4, -25 + yb, 7, 1, vm); P(1, -26 + yb, 4, 1, vmE); P(5, -25 + yb, 1, 2, vmE);
      P(5, -24 + yb, 2, 2, br); P(-6, -21 + yb, 12, 2, br);
    }
  } else if (s.capacete) {
    const am = '#f2c230', amE = '#c9971c';
    if (v === 'lado') { P(-4, -23 + yb, 8, 3, am); P(-3, -24 + yb, 6, 1, am); P(-4, -20 + yb, 10, 1, amE); P(-2, -23 + yb, 2, 1, '#fff0a0'); }
    else { P(-5, -23 + yb, 10, 3, am); P(-4, -24 + yb, 8, 1, am); P(-6, -20 + yb, 12, 1, amE); P(-3, -23 + yb, 2, 1, '#fff0a0'); }
  }

  // ferramentas (vista de lado, virado para a direita)
  if (v === 'lado' && acao === 'martelo') {
    const cabo = '#8a5a2b', ferro = '#9aa3ab', brilho = '#d5dbe0';
    if (fase === 0) {
      P(0, -16 + yb, 2, 4, camE); P(1, -18 + yb, 2, 2, pele);
      P(2, -24 + yb, 1, 6, cabo); P(0, -26 + yb, 5, 2, ferro); P(0, -26 + yb, 5, 1, brilho);
    } else {
      P(0, -13 + yb, 2, 2, camE); P(2, -13 + yb, 2, 2, L.tatuagem ? pele : camE); P(4, -13 + yb, 2, 2, pele);
      P(6, -13 + yb, 5, 1, cabo); P(10, -15 + yb, 2, 5, ferro); P(10, -15 + yb, 1, 5, brilho);
    }
  }
  if (v === 'lado' && acao === 'furadeira') {
    const j = fase ? 1 : 0;
    P(0, -12 + yb, 2, 2, camE); P(2, -12 + yb, 2, 2, L.tatuagem ? pele : camE); P(4, -12 + yb, 2, 2, pele);
    if (L.tatuagem && !s.flip) P(3, -12 + yb, 1, 1, tinta);
    P(4 + j, -15 + yb, 6, 3, '#2f6fb0'); P(4 + j, -15 + yb, 6, 1, '#5b97d6');
    P(5 + j, -12 + yb, 2, 3, '#222'); P(10 + j, -14 + yb, 3, 1, '#d5dbe0');
  }
}

// Em roupas muito escuras o sombreado clareia em vez de escurecer.
function sombra(cor) {
  const n = parseInt(cor.slice(1), 16);
  const lum = (0.3 * (n >> 16 & 255) + 0.59 * (n >> 8 & 255) + 0.11 * (n & 255)) / 255;
  return lum < 0.2 ? tom(cor, 0.12) : tom(cor, -0.25);
}

function cabelo(P, estilo, v, yb, cab, cabC, pele) {
  const y = yb;
  if (estilo === 'careca') {
    if (v !== 'costas') P(v === 'lado' ? 0 : -2, -21 + y, 2, 1, tom(pele, 0.3));
    return;
  }
  if (v === 'frente') {
    if (estilo === 'curto' || estilo === 'coque') {
      P(-4, -22 + y, 8, 3, cab); P(-4, -19 + y, 1, 2, cab); P(3, -19 + y, 1, 2, cab); P(-2, -22 + y, 3, 1, cabC);
    } else if (estilo === 'longo') {
      P(-5, -22 + y, 10, 3, cab); P(-5, -19 + y, 2, 9, cab); P(3, -19 + y, 2, 9, cab); P(-2, -22 + y, 3, 1, cabC);
    } else if (estilo === 'cacheado') {
      P(-5, -24 + y, 10, 5, cab); P(-6, -22 + y, 1, 5, cab); P(5, -22 + y, 1, 5, cab);
      P(-5, -19 + y, 1, 3, cab); P(4, -19 + y, 1, 3, cab);
      P(-4, -25 + y, 3, 1, cab); P(1, -25 + y, 3, 1, cab); P(-3, -24 + y, 2, 1, cabC); P(2, -23 + y, 1, 1, cabC);
    }
    if (estilo === 'coque') { P(-2, -25 + y, 4, 3, cab); P(-1, -25 + y, 2, 1, cabC); }
  } else if (v === 'costas') {
    if (estilo === 'curto' || estilo === 'coque') P(-4, -22 + y, 8, 6, cab);
    else if (estilo === 'longo') P(-5, -22 + y, 10, 12, cab);
    else if (estilo === 'cacheado') { P(-5, -24 + y, 10, 9, cab); P(-6, -22 + y, 12, 6, cab); }
    if (estilo === 'coque') P(-2, -25 + y, 4, 3, cab);
  } else {
    if (estilo === 'curto' || estilo === 'coque') {
      P(-3, -22 + y, 7, 3, cab); P(-3, -19 + y, 3, 3, cab); P(0, -22 + y, 2, 1, cabC);
    } else if (estilo === 'longo') {
      P(-4, -22 + y, 8, 3, cab); P(-4, -19 + y, 4, 9, cab); P(0, -22 + y, 2, 1, cabC);
    } else if (estilo === 'cacheado') {
      P(-5, -24 + y, 9, 5, cab); P(-5, -19 + y, 4, 4, cab); P(-1, -25 + y, 3, 1, cab); P(0, -24 + y, 2, 1, cabC);
    }
    if (estilo === 'coque') P(-6, -23 + y, 3, 3, cab);
  }
}

function cabeloSobCapacete(P, estilo, v, yb, cab) {
  if (estilo === 'careca') return;
  if (v === 'frente') { P(-4, -20 + yb, 1, 3, cab); P(3, -20 + yb, 1, 3, cab); if (estilo === 'longo') { P(-5, -19 + yb, 2, 8, cab); P(3, -19 + yb, 2, 8, cab); } }
  else if (v === 'costas') P(-4, -20 + yb, 8, estilo === 'longo' ? 10 : 4, cab);
  else { P(-3, -20 + yb, 3, 4, cab); if (estilo === 'longo') P(-4, -19 + yb, 4, 9, cab); }
}

// gx, gy: posição dos pés no chão (pixels do mundo). s.z: altura acima do chão.
function desenharPersonagem(ctx, gx, gy, L, s) {
  const z = Math.round(s.z || 0);
  const fx = Math.round(gx), fy = Math.round(gy) - z;
  if (!s.semSombra) {
    ctx.fillStyle = 'rgba(25,40,15,0.28)';
    ctx.fillRect(fx - 4, fy - 1, 9, 2);
    ctx.fillRect(fx - 3, fy + 1, 7, 1);
  }
  const c = _pb.getContext('2d');
  c.clearRect(0, 0, _pb.width, _pb.height);
  pintarPersonagem(c, PCX, PCY, L, s);
  const k = _ps.getContext('2d');
  k.clearRect(0, 0, _ps.width, _ps.height);
  k.globalCompositeOperation = 'source-over';
  k.drawImage(_pb, 0, 0);
  k.globalCompositeOperation = 'source-in';
  k.fillStyle = '#2b1a10';
  k.fillRect(0, 0, _ps.width, _ps.height);
  k.globalCompositeOperation = 'source-over';
  const x = fx - PCX, y = fy - PCY;
  ctx.drawImage(_ps, x - 1, y);
  ctx.drawImage(_ps, x + 1, y);
  ctx.drawImage(_ps, x, y - 1);
  ctx.drawImage(_ps, x, y + 1);
  ctx.drawImage(_pb, x, y);
}

// Retrato 40x40 para a caixa de diálogo. boca: 0 fechada, 1 aberta. piscar: olhos fechados.
function pintarRetrato(c, L, boca, piscar) {
  c.clearRect(0, 0, 40, 40);
  const R = (x, y, w, h, cor) => { c.fillStyle = cor; c.fillRect(x, y, w, h); };
  const pele = L.pele, peleE = tom(pele, -0.15), peleEE = tom(pele, -0.3);
  const cab = L.cabeloCor, cabC = tom(cab, 0.2), cabE = tom(cab, -0.3);
  const cam = L.camisa, camC = sombra(cam);
  const longo = L.cabelo === 'longo', cach = L.cabelo === 'cacheado';

  // cabelo de trás
  if (longo) R(8, 8, 24, 28, cab);
  if (cach) { R(6, 4, 28, 24, cab); R(8, 28, 24, 4, cab); }

  // ombros e camisa
  R(5, 33, 30, 7, cam); R(3, 35, 34, 5, cam);
  R(5, 33, 30, 1, camC);
  R(16, 31, 8, 3, peleE); R(17, 33, 6, 2, peleE); R(18, 35, 4, 1, peleE);
  if (L.tatuagem) { R(3, 36, 3, 4, pele); R(4, 37, 1, 1, '#24384a'); R(3, 38, 1, 1, '#24384a'); }
  // pescoço
  R(16, 27, 8, 5, peleE);

  // rosto
  R(11, 9, 18, 19, pele); R(12, 28, 16, 1, pele); R(14, 29, 12, 1, pele);
  R(27, 10, 2, 18, peleE); R(14, 29, 12, 1, peleE);
  R(10, 17, 1, 4, pele); R(29, 17, 1, 4, peleE);

  // cabelo da frente
  if (L.cabelo !== 'careca') {
    R(10, 5, 20, 5, cab); R(11, 4, 18, 1, cab);
    R(10, 9, 4, 4, cab); R(14, 9, 7, 2, cab); R(21, 9, 2, 1, cab);
    R(14, 5, 8, 1, cabC); R(12, 6, 3, 1, cabC);
    if (longo) { R(8, 10, 4, 26, cab); R(28, 10, 4, 26, cab); R(9, 14, 1, 18, cabE); R(30, 14, 1, 18, cabE); R(12, 34, 2, 2, cab); }
    else if (cach) { R(8, 8, 3, 14, cab); R(29, 8, 3, 14, cab); R(9, 3, 4, 2, cab); R(17, 2, 6, 2, cab); R(25, 3, 4, 2, cab); }
    else { R(10, 9, 2, 8, cab); R(28, 9, 2, 8, cab); }
    if (L.cabelo === 'coque') { R(15, 1, 10, 4, cab); R(17, 1, 4, 1, cabC); }
  }

  // sobrancelhas, olhos, nariz
  R(14, 14, 5, 1, cabE); R(22, 14, 5, 1, cabE);
  if (piscar) { R(15, 18, 3, 1, '#21160f'); R(23, 18, 3, 1, '#21160f'); }
  else {
    R(15, 17, 3, 2, '#21160f'); R(23, 17, 3, 2, '#21160f');
    R(15, 17, 1, 1, '#ffffff'); R(23, 17, 1, 1, '#ffffff');
  }
  R(20, 20, 1, 3, peleE); R(19, 23, 3, 1, peleEE);

  // óculos
  if (L.oculos) {
    const ar = '#1b1b1d';
    R(13, 15, 7, 1, ar); R(13, 20, 7, 1, ar); R(13, 15, 1, 6, ar); R(19, 15, 1, 6, ar);
    R(21, 15, 7, 1, ar); R(21, 20, 7, 1, ar); R(21, 15, 1, 6, ar); R(27, 15, 1, 6, ar);
    R(20, 16, 1, 1, ar); R(11, 16, 2, 1, ar); R(28, 16, 2, 1, ar);
    R(14, 16, 1, 1, '#e8f6fb'); R(22, 16, 1, 1, '#e8f6fb');
  }

  if (L.barba) { R(16, 24, 9, 1, cabE); R(16, 25, 2, 2, cabE); R(23, 25, 2, 2, cabE); R(19, 27, 3, 2, cabE); }

  // boca
  if (boca) { R(18, 25, 5, 2, '#6b2a22'); R(18, 25, 5, 1, '#f4ead2'); }
  else { R(18, 25, 5, 1, '#8f4a3c'); }
}
