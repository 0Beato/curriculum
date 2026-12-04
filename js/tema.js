'use strict';

// Temas sazonais: cada visitante vê o tema da data de hoje no próprio navegador.
// A troca é automática, ano após ano, sem precisar publicar nada de novo.
//
//   carnaval   do sábado de Carnaval até a Quarta-feira de Cinzas
//   pascoa     da segunda-feira da Semana Santa até o Domingo de Páscoa
//   junina     junho inteiro
//   halloween  24 a 31 de outubro (menos o dia 30)
//   aniversario 30 de outubro: bolo na praça, balões e chapéu de festa
//   natal      1º de dezembro até o Dia de Reis (6 de janeiro)
//   reveillon  31 de dezembro e 1º de janeiro (fogos por cima do Natal)
//
// Para ver qualquer um fora de época: ?tema=carnaval (pascoa, junina, halloween, aniversario, natal, reveillon, normal).

// Domingo de Páscoa no calendário gregoriano (algoritmo de Meeus/Jones/Butcher)
function domingoDePascoa(ano) {
  const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(ano, mes - 1, dia);
}

function temaDoDia(hoje) {
  const ano = hoje.getFullYear(), m = hoje.getMonth() + 1, d = hoje.getDate();
  const dia = new Date(ano, m - 1, d);
  const pascoa = domingoDePascoa(ano);
  const desloca = n => new Date(pascoa.getFullYear(), pascoa.getMonth(), pascoa.getDate() + n);
  if (dia >= desloca(-50) && dia <= desloca(-46)) return 'carnaval';
  if (dia >= desloca(-6) && dia <= pascoa) return 'pascoa';
  if (m === 6) return 'junina';
  if (m === 10 && d === 30) return 'aniversario';
  if (m === 10 && d >= 24) return 'halloween';
  if ((m === 12 && d === 31) || (m === 1 && d === 1)) return 'reveillon';
  if (m === 12 || (m === 1 && d <= 6)) return 'natal';
  return '';
}

const Tema = (() => {
  let nome = temaDoDia(new Date());
  try {
    const forcado = new URLSearchParams(location.search).get('tema');
    if (forcado === 'normal') nome = '';
    else if (['carnaval', 'pascoa', 'junina', 'halloween', 'aniversario', 'natal', 'reveillon'].includes(forcado)) nome = forcado;
  } catch (e) { /* sem parâmetros */ }
  const reveillon = nome === 'reveillon';
  const base = reveillon ? 'natal' : nome; // Réveillon é o Natal com fogos
  return {
    nome: base,
    natal: base === 'natal',
    reveillon,
    noite: base === 'halloween' ? '#1a0f33' : reveillon ? '#0b1640' : '', // cidade à noite
    chapeu: { natal: 'gorro', junina: 'palha', halloween: 'bruxa', pascoa: 'orelhas', carnaval: 'festa', aniversario: 'festa' }[base] || '',
    cachecol: { natal: '#d8433a', junina: '#2f6fb0', halloween: '#ff8a1f', pascoa: '#f5a3c0', carnaval: '#9b4dff', aniversario: '#ff7ad9' }[base] || '',
    semBorboletas: base === 'natal' || base === 'halloween',
    fala: reveillon ? 'fala_reveillon' : base ? 'fala_' + base : ''
  };
})();

// ---------- enfeites ----------

const PALETAS = {
  natal: ['#ff4d4d', '#ffd23f', '#4dd2ff', '#7dff6b', '#ff7ad9'],
  halloween: ['#ff8a1f', '#b06bff', '#ff8a1f', '#7dff6b'],
  junina: ['#ff4d4d', '#ffd23f', '#2f6fb0', '#3fae5a', '#ff7ad9', '#f4f8fb'],
  carnaval: ['#ff4d4d', '#ffd23f', '#4dd2ff', '#7dff6b', '#ff7ad9', '#b06bff'],
  pascoa: ['#f5a3c0', '#a8d8ff', '#fff3a0', '#bff0c8', '#d9c2ff'],
  aniversario: ['#ff4d4d', '#ffd23f', '#4dd2ff', '#7dff6b', '#ff7ad9', '#b06bff']
};
const PISCA = PALETAS.natal;

// Lâmpadas ao longo de uma linha (de a até b), acendendo em ondas
function piscaPisca(ctx, a, b, t, passo, fase, tam, paleta) {
  const q = tam || 1, cores = paleta || PISCA, f0 = fase || 0;
  const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (passo || 4)));
  for (let i = 0; i <= n; i++) {
    const p = lerpP(a, b, i / n);
    const caida = i % 2 ? 1 : 0; // o fio faz uma barriguinha entre as lâmpadas
    const acesa = (Math.floor(t * 2.5) + i + f0) % 3 !== 0;
    const cor = cores[(i + f0) % cores.length];
    const x = Math.round(p[0]), y = Math.round(p[1]) + caida;
    if (q > 1) ret(ctx, x, y - 1, 1, 1, '#2a3a2a'); // soquete
    ret(ctx, x, y, q, q, acesa ? cor : tom(cor, -0.55));
  }
}

// Varal de bandeirinhas (triângulos pendurados) de a até b
function bandeirinhas(ctx, a, b, t, fase, paleta) {
  const cores = paleta || PALETAS.junina;
  const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4));
  linha(ctx, Math.round(a[0]), Math.round(a[1]), Math.round(b[0]), Math.round(b[1]), '#5b4a3a');
  for (let i = 0; i < n; i++) {
    const p = lerpP(a, b, (i + 0.5) / n);
    const x = Math.round(p[0]) - 1, y = Math.round(p[1]) + 1;
    const vento = Math.round(Math.sin(t * 3 + i + (fase || 0)) * 0.6);
    const cor = cores[(i + (fase || 0)) % cores.length];
    ret(ctx, x, y, 3, 1, cor);
    ret(ctx, x + vento, y + 1, 3, 1, cor);
    ret(ctx, x + 1 + vento, y + 2, 1, 1, cor);
  }
}

// Enfeite no beiral dos prédios prontos
function enfeiteBeiral(ctx, a, b, t, fase) {
  const A = [a[0], a[1] + 2], B = [b[0], b[1] + 2];
  if (Tema.natal) piscaPisca(ctx, A, B, t, 5, fase, 2);
  else if (Tema.nome === 'halloween') piscaPisca(ctx, A, B, t, 5, fase, 2, PALETAS.halloween);
  else if (Tema.nome) bandeirinhas(ctx, A, B, t, fase * 3, PALETAS[Tema.nome]);
}

// Enfeite nos postes da praça
function enfeitePoste(ctx, sx, sy, t) {
  const n = Tema.nome;
  if (n === 'natal') {
    ret(ctx, sx - 3, sy - 35, 7, 1, '#f4f8fb');
    ret(ctx, sx - 2, sy - 25, 2, 2, '#d8433a'); ret(ctx, sx + 1, sy - 25, 2, 2, '#d8433a');
    ret(ctx, sx, sy - 24, 1, 1, '#a52a24'); ret(ctx, sx - 1, sy - 23, 1, 3, '#d8433a'); ret(ctx, sx + 1, sy - 23, 1, 3, '#d8433a');
    for (let i = 0; i < 6; i++) ret(ctx, sx - 1 + (i % 2) * 2, sy - 20 + i * 3, 1, 1, i % 2 ? '#2f8547' : '#26703a');
  } else if (n === 'carnaval') {
    // serpentina enrolada no poste
    const c = PALETAS.carnaval;
    for (let i = 0; i < 12; i++) ret(ctx, sx - 1 + (i % 2) * 2, sy - 27 + i * 2, 1, 1, c[i % c.length]);
    ret(ctx, sx + 2, sy - 28, 1, 3, c[1]); ret(ctx, sx + 3, sy - 26, 1, 3, c[1]);
  } else if (n === 'junina') {
    bandeirinhas(ctx, [sx - 9, sy - 30], [sx, sy - 33], t, 0);
    bandeirinhas(ctx, [sx, sy - 33], [sx + 9, sy - 30], t, 2);
  } else if (n === 'halloween') {
    abobora(ctx, sx + 4, sy, t, 3);
  } else if (n === 'aniversario') {
    baloes(ctx, sx, sy - 30, t, 2);
  } else if (n === 'pascoa') {
    ret(ctx, sx - 2, sy - 24, 2, 2, '#f5a3c0'); ret(ctx, sx + 1, sy - 24, 2, 2, '#f5a3c0');
    ret(ctx, sx, sy - 23, 1, 1, '#d97aa0'); ret(ctx, sx - 1, sy - 22, 1, 3, '#f5a3c0'); ret(ctx, sx + 1, sy - 22, 1, 3, '#f5a3c0');
  }
}

// Cacho de balões amarrados num ponto (x, y), balançando
function baloes(ctx, x, y, t, qtd) {
  const c = PALETAS.aniversario;
  for (let i = 0; i < qtd; i++) {
    const dx = (i - (qtd - 1) / 2) * 6 + Math.round(Math.sin(t * 1.5 + i * 2 + x) * 1.5);
    const dy = -12 - (i % 2) * 4 + Math.round(Math.sin(t * 2 + i) * 1);
    const bx = x + dx, by = y + dy, cor = c[(i + Math.abs(x)) % c.length];
    linha(ctx, x, y, bx, by + 4, '#5b4a3a');
    ret(ctx, bx - 2, by - 4, 5, 7, cor);
    ret(ctx, bx - 1, by - 5, 3, 1, cor); ret(ctx, bx - 1, by + 3, 3, 1, cor);
    ret(ctx, bx - 1, by - 3, 1, 2, tom(cor, 0.5));
    ret(ctx, bx, by + 4, 1, 1, tom(cor, -0.3));
  }
}

// Abóbora com carinha iluminada; r = raio
function abobora(ctx, x, y, t, r) {
  elipse(ctx, x, y - r, r + 2, r, '#e8741c');
  elipse(ctx, x - 1, y - r - 1, r, r - 1, '#ff8a1f');
  ret(ctx, x, y - 2 * r - 1, 1, 2, '#3f7a24');
  const luz = Math.floor(t * 6 + x) % 5 ? '#ffe36b' : '#ffb33f';
  ret(ctx, x - 2, y - r - 1, 1, 1, luz); ret(ctx, x + 1, y - r - 1, 1, 1, luz);
  ret(ctx, x - 2, y - r + 1, 4, 1, luz);
}

// Ovinho de Páscoa
function ovinho(ctx, x, y, cor) {
  ret(ctx, x - 1, y - 4, 2, 1, cor);
  ret(ctx, x - 2, y - 3, 4, 3, cor);
  ret(ctx, x - 1, y, 2, 1, tom(cor, -0.2));
  ret(ctx, x - 2, y - 2, 4, 1, tom(cor, -0.25));
  ret(ctx, x - 1, y - 3, 1, 1, '#ffffff');
}

// Miudezas espalhadas pelo mapa no lugar de alguns arbustos
function desenharMiudeza(ctx, sx, sy, t, semente) {
  if (Tema.nome === 'halloween') {
    elipse(ctx, sx + 1, sy, 7, 3, 'rgba(0,0,0,0.25)');
    abobora(ctx, sx - 2, sy, t, 4);
    if (semente > 0.5) abobora(ctx, sx + 5, sy + 1, t, 2);
  } else if (Tema.nome === 'pascoa') {
    const c = PALETAS.pascoa;
    ovinho(ctx, sx - 3, sy, c[Math.floor(semente * 5) % 5]);
    ovinho(ctx, sx + 3, sy + 1, c[Math.floor(semente * 7 + 2) % 5]);
    // tufinho de grama escondendo os ovos
    ret(ctx, sx - 6, sy - 1, 1, 2, '#4e8f2c'); ret(ctx, sx, sy - 2, 1, 3, '#4e8f2c'); ret(ctx, sx + 6, sy - 1, 1, 2, '#4e8f2c');
  }
}

// Enfeite principal da praça; devolve a altura para posicionar a plaquinha
function desenharEnfeite(ctx, sx, sy, t) {
  const n = Tema.nome;
  if (n === 'natal') { desenharArvoreNatal(ctx, sx, sy, t); return 68; }
  if (n === 'junina') { desenharFogueira(ctx, sx, sy, t); return 40; }
  if (n === 'halloween') {
    elipse(ctx, sx + 1, sy, 14, 5, 'rgba(0,0,0,0.3)');
    abobora(ctx, sx - 6, sy + 1, t, 4);
    abobora(ctx, sx + 7, sy + 2, t, 3);
    abobora(ctx, sx, sy - 1, t, 7);
    return 30;
  }
  if (n === 'pascoa') { desenharOvoGigante(ctx, sx, sy, t); return 42; }
  if (n === 'carnaval') { desenharEstandarte(ctx, sx, sy, t); return 50; }
  if (n === 'aniversario') { desenharBolo(ctx, sx, sy, t); return 52; }
  return 0;
}

function desenharArvoreNatal(ctx, sx, sy, t) {
  elipse(ctx, sx + 2, sy, 16, 6, 'rgba(30,40,60,0.25)');
  ret(ctx, sx - 2, sy - 9, 5, 9, '#6b4426');
  const verdes = ['#1f5a2c', '#26703a', '#2f8547', '#3a9a52'];
  const camadas = [[-8, 19, 18], [-20, 16, 17], [-31, 12, 15], [-41, 8, 13]];
  camadas.forEach(([base, lar, alt], k) => {
    const y = sy + base;
    poly(ctx, [[sx, y - alt], [sx + lar, y], [sx - lar, y]], verdes[k]);
    poly(ctx, [[sx, y - alt], [sx - lar, y], [sx - lar + 6, y]], tom(verdes[k], 0.18));
    ret(ctx, sx - lar + 1, y - 1, 4, 1, '#f4f8fb');
    ret(ctx, sx + lar - 4, y - 1, 4, 1, '#e3ebf2');
    piscaPisca(ctx, [sx - lar + 3, y - 2], [sx + lar * 0.55, y - alt * 0.7], t, 4, k * 2);
  });
  const bolas = [[-9, -12, '#d8433a'], [8, -15, '#f2c230'], [-4, -24, '#2f6fb0'], [6, -28, '#d8433a'], [-5, -36, '#f2c230'], [3, -43, '#9b7fe0'], [12, -10, '#2f6fb0']];
  for (const [dx, dy, cor] of bolas) { ret(ctx, sx + dx, sy + dy, 2, 2, cor); ret(ctx, sx + dx, sy + dy, 1, 1, tom(cor, 0.5)); }
  const ey = sy - 58;
  ret(ctx, sx - 1, ey - 3, 3, 7, '#ffd23f');
  ret(ctx, sx - 3, ey - 1, 7, 3, '#ffd23f');
  ret(ctx, sx, ey, 1, 1, '#fff8d0');
  if (Math.floor(t * 3) % 2) { ret(ctx, sx, ey - 5, 1, 1, '#fff8d0'); ret(ctx, sx + 5, ey + 1, 1, 1, '#fff8d0'); ret(ctx, sx - 5, ey + 1, 1, 1, '#fff8d0'); }
  const presente = (x, y, w, h, cor, fita) => {
    ret(ctx, x, y - h, w, h, cor);
    ret(ctx, x, y - h, w, 1, tom(cor, 0.25));
    ret(ctx, x + Math.floor(w / 2), y - h, 1, h, fita);
    ret(ctx, x + Math.floor(w / 2) - 1, y - h - 1, 3, 1, fita);
  };
  presente(sx - 14, sy + 1, 7, 5, '#c8433a', '#ffd23f');
  presente(sx + 6, sy + 2, 6, 6, '#2f6fb0', '#f4f8fb');
  presente(sx - 5, sy + 4, 5, 4, '#f2c230', '#c8433a');
}

function desenharFogueira(ctx, sx, sy, t) {
  elipse(ctx, sx + 1, sy, 13, 5, 'rgba(40,20,0,0.3)');
  elipse(ctx, sx, sy - 1, 10, 4, '#7a7066');
  // lenha cruzada
  linha(ctx, sx - 9, sy - 1, sx + 7, sy - 7, '#6b4426'); linha(ctx, sx - 9, sy, sx + 7, sy - 6, '#553419');
  linha(ctx, sx + 9, sy - 1, sx - 7, sy - 7, '#7a4b2a'); linha(ctx, sx + 9, sy, sx - 7, sy - 6, '#553419');
  linha(ctx, sx - 1, sy, sx - 1, sy - 12, '#6b4426'); linha(ctx, sx + 1, sy, sx + 2, sy - 11, '#553419');
  // chamas
  const f = Math.floor(t * 8) % 3;
  const alturas = [[-6, 10 + f], [-3, 15 - f], [0, 19 + (f === 1 ? 2 : 0)], [3, 14 + f], [6, 9 - f + 1]];
  for (const [dx, h] of alturas) {
    ret(ctx, sx + dx - 1, sy - 4 - h, 3, h, '#ff5a1f');
    ret(ctx, sx + dx, sy - 4 - h + 3, 1, h - 3, '#ffb33f');
  }
  ret(ctx, sx - 2, sy - 10, 5, 5, '#ffe36b');
  // fagulhas subindo
  for (let i = 0; i < 6; i++) {
    const vida = (t * 0.8 + i / 6) % 1;
    ret(ctx, Math.round(sx + Math.sin(i * 2.3 + t * 2) * (4 + vida * 6)), Math.round(sy - 22 - vida * 26), 1, 1, vida < 0.6 ? '#ffd23f' : '#ff8a1f');
  }
}

function desenharOvoGigante(ctx, sx, sy, t) {
  elipse(ctx, sx + 1, sy, 13, 5, 'rgba(25,45,15,0.3)');
  // suporte de palha
  elipse(ctx, sx, sy - 2, 11, 4, '#d9b25a');
  for (let i = -9; i <= 9; i += 3) ret(ctx, sx + i, sy - 3 + (i % 2), 2, 1, '#b8913f');
  // ovo
  const cor = '#6b3a1e';
  elipse(ctx, sx, sy - 16, 9, 13, cor);
  elipse(ctx, sx - 2, sy - 19, 5, 7, tom(cor, 0.15));
  ret(ctx, sx - 4, sy - 25, 2, 3, tom(cor, 0.4));
  // laço
  ret(ctx, sx - 9, sy - 15, 18, 2, '#f5a3c0');
  ret(ctx, sx - 4, sy - 19, 3, 3, '#f5a3c0'); ret(ctx, sx + 2, sy - 19, 3, 3, '#f5a3c0'); ret(ctx, sx - 1, sy - 17, 3, 2, '#d97aa0');
  // ovinhos em volta
  ovinho(ctx, sx - 11, sy + 2, PALETAS.pascoa[1]);
  ovinho(ctx, sx + 11, sy + 3, PALETAS.pascoa[2]);
  ovinho(ctx, sx + 4, sy + 5, PALETAS.pascoa[3]);
  if (Math.floor(t * 2) % 4 === 0) ret(ctx, sx - 5, sy - 26, 1, 1, '#ffffff');
}

function desenharBolo(ctx, sx, sy, t) {
  elipse(ctx, sx + 1, sy, 15, 5, 'rgba(25,45,15,0.3)');
  // mesinha
  ret(ctx, sx - 13, sy - 9, 26, 3, '#f4f8fb');
  ret(ctx, sx - 13, sy - 6, 26, 1, '#d5dbe0');
  ret(ctx, sx - 11, sy - 6, 2, 6, '#8a5a2b'); ret(ctx, sx + 9, sy - 6, 2, 6, '#8a5a2b');
  // três andares
  const andares = [[10, 7, '#f5a3c0'], [7, 6, '#fff3e6'], [4, 5, '#f5a3c0']];
  let y = sy - 9;
  for (const [l, h, cor] of andares) {
    ret(ctx, sx - l, y - h, 2 * l, h, cor);
    ret(ctx, sx - l, y - h, 2 * l, 1, tom(cor, 0.25));
    ret(ctx, sx + l - 3, y - h, 3, h, tom(cor, -0.12));
    for (let i = -l + 1; i < l; i += 3) ret(ctx, sx + i, y - h + 1, 2, 2, '#ffffff'); // cobertura escorrendo
    y -= h;
  }
  // velinhas
  for (const dx of [-3, 0, 3]) {
    ret(ctx, sx + dx, y - 4, 1, 4, '#4dd2ff');
    const chama = Math.floor(t * 7 + dx) % 2;
    ret(ctx, sx + dx, y - 6 - chama, 1, 2, '#ffd23f');
    ret(ctx, sx + dx, y - 5 - chama, 1, 1, '#ff8a1f');
  }
  ret(ctx, sx + 2, sy - 18, 2, 2, '#d8433a'); ret(ctx, sx - 5, sy - 13, 2, 2, '#d8433a'); // morangos
  baloes(ctx, sx - 14, sy - 9, t, 3);
  baloes(ctx, sx + 14, sy - 9, t, 2);
}

function desenharEstandarte(ctx, sx, sy, t) {
  elipse(ctx, sx, sy, 6, 2, 'rgba(25,45,15,0.3)');
  ret(ctx, sx - 1, sy - 44, 2, 44, '#8a5a2b');
  ret(ctx, sx - 9, sy - 44, 18, 1, '#c79a5b');
  ret(ctx, sx - 1, sy - 47, 2, 3, '#ffd23f');
  const c = PALETAS.carnaval;
  for (let i = 0; i < 16; i++) {
    const ond = Math.round(Math.sin(t * 3 + i * 0.5) * 1);
    const cor = c[Math.floor(i / 3) % c.length];
    ret(ctx, sx - 8 + i, sy - 43 + ond, 1, 20, cor);
  }
  // franja dourada
  for (let i = 0; i < 16; i += 2) ret(ctx, sx - 8 + i, sy - 23 + Math.round(Math.sin(t * 3 + i * 0.5)), 1, 2, '#ffd23f');
  ret(ctx, sx - 4, sy - 37, 8, 8, '#f4f8fb');
  ret(ctx, sx - 2, sy - 35, 4, 4, '#ff7ad9');
}

// ---------- céu: neve, confete, morcegos, fogos ----------

const FLOCOS = Array.from({ length: 140 }, (_, i) => {
  const r = mulberry32(9000 + i);
  return { x: r(), y: r(), v: 8 + r() * 14, bal: r() * 6.28, tam: r() < 0.18 ? 2 : 1, cor: r() };
});

function chuva(ctx, VW, VH, t, confete) {
  for (const f of FLOCOS) {
    const y = ((f.y * VH + t * f.v) % (VH + 4)) - 2;
    const x = ((f.x * VW + Math.sin(t * 0.9 + f.bal) * 6 + t * 3) % VW + VW) % VW;
    if (confete) {
      const c = PALETAS.carnaval;
      ctx.fillStyle = c[Math.floor(f.cor * c.length)];
      const gira = Math.floor(t * 4 + f.bal * 3) % 2;
      ctx.fillRect(Math.round(x), Math.round(y), gira ? 2 : 1, gira ? 1 : 2);
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = f.tam === 2 ? 0.95 : 0.75;
      ctx.fillRect(Math.round(x), Math.round(y), f.tam, f.tam);
    }
  }
  ctx.globalAlpha = 1;
}

function fogos(ctx, VW, VH, t) {
  const periodo = 0.9;
  for (let j = 0; j < 3; j++) {
    const id = Math.floor(t / periodo) - j;
    const idade = t - id * periodo;
    if (idade < 0 || idade > 1.8) continue;
    const r = mulberry32(id * 7919);
    const cx = 30 + r() * (VW - 60), cy = 25 + r() * VH * 0.3;
    const cor = PALETAS.natal[Math.floor(r() * 5)];
    ctx.fillStyle = cor;
    if (idade < 0.35) {
      // foguete subindo
      ctx.globalAlpha = 1;
      ctx.fillRect(Math.round(cx), Math.round(cy + (0.35 - idade) * 120), 1, 3);
      continue;
    }
    const k = idade - 0.35, raio = 6 + k * 34;
    ctx.globalAlpha = Math.max(0, Math.min(1, 1.4 - k / 1.05));
    for (let i = 0; i < 22; i++) {
      const a = i / 22 * Math.PI * 2, cai = k * k * 10;
      ctx.fillStyle = cor;
      ctx.fillRect(Math.round(cx + Math.cos(a) * raio), Math.round(cy + Math.sin(a) * raio * 0.85 + cai), 2, 2);
      ctx.fillStyle = '#fff8d0';
      ctx.fillRect(Math.round(cx + Math.cos(a) * raio * 0.55), Math.round(cy + Math.sin(a) * raio * 0.5 + cai), 1, 1);
    }
  }
  ctx.globalAlpha = 1;
}

function morcego(ctx, x, y, t, s) {
  const bate = Math.floor(t * 8 + s) % 2;
  const c = '#1d1426';
  ret(ctx, x - 1, y, 3, 2, c);
  if (bate) { ret(ctx, x - 4, y - 1, 3, 1, c); ret(ctx, x + 2, y - 1, 3, 1, c); ret(ctx, x - 5, y - 2, 1, 1, c); ret(ctx, x + 5, y - 2, 1, 1, c); }
  else { ret(ctx, x - 4, y + 1, 3, 1, c); ret(ctx, x + 2, y + 1, 3, 1, c); }
  ret(ctx, x - 1, y - 1, 1, 1, c); ret(ctx, x + 1, y - 1, 1, 1, c);
}

// Desenhado por cima do mundo, em coordenadas da tela pequena
function desenharCeu(ctx, VW, VH, t, semMovimento) {
  if (Tema.noite) {
    ctx.fillStyle = Tema.noite;
    ctx.globalAlpha = Tema.reveillon ? 0.4 : 0.28;
    ctx.fillRect(0, 0, VW, VH);
    ctx.globalAlpha = 1;
  }
  if (semMovimento) return;
  if (Tema.natal) chuva(ctx, VW, VH, t, false);
  if (Tema.nome === 'carnaval' || Tema.nome === 'aniversario') chuva(ctx, VW, VH, t, true);
  if (Tema.reveillon) fogos(ctx, VW, VH, t);
  if (Tema.nome === 'halloween') {
    for (let i = 0; i < 5; i++) {
      const x = ((i * 97 + t * (10 + i * 3)) % (VW + 40)) - 20;
      const y = 20 + i * 17 + Math.sin(t * 2 + i) * 6;
      morcego(ctx, Math.round(x), Math.round(y), t, i);
    }
  }
}
