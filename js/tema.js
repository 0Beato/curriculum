'use strict';

// Temas sazonais: ligam sozinhos pela data do visitante.
// Natal: de 1º de dezembro até o Dia de Reis (6 de janeiro).
// Para ver fora de época: ?tema=natal (ou ?tema=normal para desligar).

const Tema = (() => {
  const hoje = new Date();
  const m = hoje.getMonth() + 1, d = hoje.getDate();
  let natal = m === 12 || (m === 1 && d <= 6);
  try {
    const forcado = new URLSearchParams(location.search).get('tema');
    if (forcado === 'natal') natal = true;
    else if (forcado === 'normal') natal = false;
  } catch (e) { /* sem parâmetros */ }
  return { natal };
})();

// Cores do pisca-pisca, em sequência
const PISCA = ['#ff4d4d', '#ffd23f', '#4dd2ff', '#7dff6b', '#ff7ad9'];

// Lâmpadas ao longo de uma linha (de a até b), acendendo em ondas
function piscaPisca(ctx, a, b, t, passo, fase, tam) {
  const q = tam || 1;
  const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (passo || 4)));
  for (let i = 0; i <= n; i++) {
    const p = lerpP(a, b, i / n);
    const caida = i % 2 ? 1 : 0; // o fio faz uma barriguinha entre as lâmpadas
    const acesa = (Math.floor(t * 2.5) + i + (fase || 0)) % 3 !== 0;
    const cor = PISCA[(i + (fase || 0)) % PISCA.length];
    const x = Math.round(p[0]), y = Math.round(p[1]) + caida;
    if (q > 1) ret(ctx, x, y - 1, 1, 1, '#2a3a2a'); // soquete
    ret(ctx, x, y, q, q, acesa ? cor : tom(cor, -0.55));
  }
}

// Neve caindo, em coordenadas de tela (VW x VH da tela pequena)
const FLOCOS = Array.from({ length: 140 }, (_, i) => {
  const r = mulberry32(9000 + i);
  return { x: r(), y: r(), v: 8 + r() * 14, bal: r() * 6.28, tam: r() < 0.18 ? 2 : 1 };
});

function desenharNeve(ctx, VW, VH, t) {
  ctx.fillStyle = '#ffffff';
  for (const f of FLOCOS) {
    const y = ((f.y * VH + t * f.v) % (VH + 4)) - 2;
    const x = ((f.x * VW + Math.sin(t * 0.9 + f.bal) * 6 + t * 3) % VW + VW) % VW;
    ctx.globalAlpha = f.tam === 2 ? 0.95 : 0.75;
    ctx.fillRect(Math.round(x), Math.round(y), f.tam, f.tam);
  }
  ctx.globalAlpha = 1;
}

// Árvore de Natal grande da praça
function desenharArvoreNatal(ctx, sx, sy, t) {
  elipse(ctx, sx + 2, sy, 16, 6, 'rgba(30,40,60,0.25)');
  ret(ctx, sx - 2, sy - 9, 5, 9, '#6b4426');
  const verdes = ['#1f5a2c', '#26703a', '#2f8547', '#3a9a52'];
  const camadas = [[-8, 19, 18], [-20, 16, 17], [-31, 12, 15], [-41, 8, 13]];
  camadas.forEach(([base, lar, alt], k) => {
    const y = sy + base;
    poly(ctx, [[sx, y - alt], [sx + lar, y], [sx - lar, y]], verdes[k]);
    poly(ctx, [[sx, y - alt], [sx - lar, y], [sx - lar + 6, y]], tom(verdes[k], 0.18));
    // neve na ponta de cada camada
    ret(ctx, sx - lar + 1, y - 1, 4, 1, '#f4f8fb');
    ret(ctx, sx + lar - 4, y - 1, 4, 1, '#e3ebf2');
    // pisca-pisca em diagonal na camada
    piscaPisca(ctx, [sx - lar + 3, y - 2], [sx + lar * 0.55, y - alt * 0.7], t, 4, k * 2);
  });
  // bolas
  const bolas = [[-9, -12, '#d8433a'], [8, -15, '#f2c230'], [-4, -24, '#2f6fb0'], [6, -28, '#d8433a'], [-5, -36, '#f2c230'], [3, -43, '#9b7fe0'], [12, -10, '#2f6fb0']];
  for (const [dx, dy, cor] of bolas) { ret(ctx, sx + dx, sy + dy, 2, 2, cor); ret(ctx, sx + dx, sy + dy, 1, 1, tom(cor, 0.5)); }
  // estrela
  const brilho = Math.floor(t * 3) % 2;
  const ey = sy - 58;
  ret(ctx, sx - 1, ey - 3, 3, 7, '#ffd23f');
  ret(ctx, sx - 3, ey - 1, 7, 3, '#ffd23f');
  ret(ctx, sx, ey, 1, 1, '#fff8d0');
  if (brilho) { ret(ctx, sx, ey - 5, 1, 1, '#fff8d0'); ret(ctx, sx + 5, ey + 1, 1, 1, '#fff8d0'); ret(ctx, sx - 5, ey + 1, 1, 1, '#fff8d0'); }
  // presentes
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
