'use strict';

// Primitivas de desenho em pixel art (sem antialiasing) e projeção isométrica 2:1.

const HW = 16; // meia largura do bloco
const HH = 8;  // meia altura do bloco

function iso(x, y, z) {
  return [(x - y) * HW, (x + y) * HH - (z || 0)];
}

function lerpP(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

function subir(p, z) {
  return [p[0], p[1] - z];
}

function clamp(v, a, b) {
  return v < a ? a : v > b ? b : v;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const _tons = new Map();
// f < 0 escurece, f > 0 clareia
function tom(hex, f) {
  const k = hex + f;
  let v = _tons.get(k);
  if (v) return v;
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  if (f < 0) { r *= 1 + f; g *= 1 + f; b *= 1 + f; }
  else { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; }
  v = '#' + ((1 << 24) | (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b)).toString(16).slice(1);
  _tons.set(k, v);
  return v;
}

// Polígono convexo preenchido por linhas horizontais (bordas nítidas).
function poly(ctx, pts, cor) {
  ctx.fillStyle = cor;
  let minY = Infinity, maxY = -Infinity;
  for (const p of pts) {
    if (p[1] < minY) minY = p[1];
    if (p[1] > maxY) maxY = p[1];
  }
  minY = Math.floor(minY);
  maxY = Math.ceil(maxY);
  const n = pts.length;
  for (let y = minY; y < maxY; y++) {
    const sy = y + 0.5;
    let x0 = Infinity, x1 = -Infinity;
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      if ((a[1] <= sy && b[1] > sy) || (b[1] <= sy && a[1] > sy)) {
        const x = a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]);
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
      }
    }
    if (x0 < x1) {
      const l = Math.round(x0), r = Math.round(x1);
      if (r > l) ctx.fillRect(l, y, r - l, 1);
    }
  }
}

function linha(ctx, x0, y0, x1, y1, cor) {
  ctx.fillStyle = cor;
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
  const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (let i = 0; i < 2000; i++) {
    ctx.fillRect(x0, y0, 1, 1);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}

function ret(ctx, x, y, w, h, cor) {
  ctx.fillStyle = cor;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

function circulo(ctx, cx, cy, r, cor) {
  ctx.fillStyle = cor;
  cx = Math.round(cx); cy = Math.round(cy);
  for (let dy = -r; dy <= r; dy++) {
    const w = Math.round(Math.sqrt(r * r - dy * dy));
    ctx.fillRect(cx - w, cy + dy, w * 2 + 1, 1);
  }
}

function elipse(ctx, cx, cy, rx, ry, cor) {
  ctx.fillStyle = cor;
  cx = Math.round(cx); cy = Math.round(cy);
  for (let dy = -ry; dy <= ry; dy++) {
    const w = Math.round(rx * Math.sqrt(1 - (dy * dy) / (ry * ry)));
    ctx.fillRect(cx - w, cy + dy, w * 2 + 1, 1);
  }
}

function losango(ctx, x, y, cor) {
  poly(ctx, [[x, y], [x + HW, y + HH], [x, y + HH * 2], [x - HW, y + HH]], cor);
}

// Trecho retangular de uma face vertical. a,b = linha de base da face;
// t0..t1 = trecho ao longo da base; z0..z1 = altura.
function faceQuad(ctx, a, b, t0, t1, z0, z1, cor) {
  const p0 = lerpP(a, b, t0), p1 = lerpP(a, b, t1);
  poly(ctx, [subir(p0, z0), subir(p1, z0), subir(p1, z1), subir(p0, z1)], cor);
}

function faceLinha(ctx, a, b, t0, t1, z, cor) {
  const p0 = lerpP(a, b, t0), p1 = lerpP(a, b, t1);
  linha(ctx, p0[0], p0[1] - z, p1[0], p1[1] - z, cor);
}

function faceVertical(ctx, a, b, t, z0, z1, cor) {
  const p = lerpP(a, b, t);
  ret(ctx, p[0], p[1] - z1, 1, Math.max(1, Math.round(z1 - z0)), cor);
}

// Caixa isométrica em unidades de bloco.
function caixa(ctx, x, y, w, d, z0, h, corTopo, corFrente, corLado) {
  const N = iso(x, y), E = iso(x + w, y), S = iso(x + w, y + d), W = iso(x, y + d);
  faceQuad(ctx, W, S, 0, 1, z0, z0 + h, corFrente);
  faceQuad(ctx, S, E, 0, 1, z0, z0 + h, corLado);
  poly(ctx, [subir(N, z0 + h), subir(E, z0 + h), subir(S, z0 + h), subir(W, z0 + h)], corTopo);
}
