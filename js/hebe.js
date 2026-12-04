'use strict';

// Hebe: a cachorra. Corre pelo mapa, para, senta, deita e late quando recebe um clique.

const Hebe = {
  nome: 'Hebe',
  x: SPAWN.x + 1.5, y: SPAWN.y - 1.5,
  estado: 'parada', pose: 'sentada', timer: 2,
  rota: [], vel: 4, flip: false, anim: 0,
  latido: 0
};

const _eb = document.createElement('canvas');
const _es = document.createElement('canvas');
_eb.width = _es.width = 32;
_eb.height = _es.height = 24;
const ECX = 16, ECY = 21;

function latir() {
  Hebe.latido = 1.3;
  if (Hebe.estado === 'parada') Hebe.pose = 'sentada';
}

function atualizarHebe(dt, t, jog, particulas) {
  const e = Hebe;
  if (e.latido > 0) {
    e.latido -= dt;
    if (Math.random() < dt * 3) {
      const [sx, sy] = iso(e.x, e.y);
      particulas.push({ x: sx + (Math.random() * 8 - 4), y: sy - 18, vx: Math.random() * 6 - 3, vy: -14, vida: 0, max: 1, cor: '#e8577a', tam: 2, g: 0 });
    }
  }

  if (e.estado === 'parada') {
    e.timer -= dt;
    if (e.pose === 'deitada' && Math.random() < dt * 0.5) {
      const [sx, sy] = iso(e.x, e.y);
      particulas.push({ x: sx + 6, y: sy - 12, vx: 4, vy: -8, vida: 0, max: 1.4, cor: '#ffffff', tam: 1, g: 0 });
    }
    if (e.timer <= 0) escolherDestino(jog);
    return;
  }

  const p = e.rota[0];
  if (!p) { parar(); return; }
  const dx = p.x - e.x, dy = p.y - e.y, dist = Math.hypot(dx, dy);
  if (dist < 0.08) {
    e.rota.shift();
    if (!e.rota.length) parar();
    return;
  }
  const passo = Math.min(dist, e.vel * dt);
  e.x += dx / dist * passo;
  e.y += dy / dist * passo;
  const u = dx - dy;
  if (Math.abs(u) > 0.01) e.flip = u < 0;
  e.anim += dt * e.vel * 3;
}

function parar() {
  const e = Hebe;
  e.estado = 'parada';
  const r = Math.random();
  e.pose = r < 0.45 ? 'sentada' : r < 0.75 ? 'em_pe' : 'deitada';
  e.timer = e.pose === 'deitada' ? 5 + Math.random() * 5 : 1.5 + Math.random() * 3.5;
}

function escolherDestino(jog) {
  const e = Hebe;
  const longe = Math.hypot(jog.x - e.x, jog.y - e.y) > 6;
  for (let tent = 0; tent < 12; tent++) {
    const cx = longe ? jog.x : e.x, cy = longe ? jog.y : e.y;
    const raio = longe ? 2 : 6;
    const tx = Math.floor(cx + (Math.random() * 2 - 1) * raio);
    const ty = Math.floor(cy + (Math.random() * 2 - 1) * raio);
    if (bloqueado(tx, ty)) continue;
    const rota = buscarCaminho(e.x, e.y, tx + 0.5, ty + 0.5);
    if (rota && rota.length) {
      e.rota = rota;
      e.estado = 'correndo';
      e.vel = longe || Math.random() < 0.3 ? 5.6 : 3.2;
      return;
    }
  }
  e.timer = 1;
}

function pintarHebe(c, ox, oy, e, t) {
  const fl = e.flip ? -1 : 1;
  const P = (rx, ry, w, h, cor) => {
    c.fillStyle = cor;
    c.fillRect(fl === 1 ? ox + rx : ox - rx - w, oy + ry, w, h);
  };
  const B = '#ffffff', Bs = '#d9d9de', K = '#1d1d1f', lingua = '#e8577a';
  const abana = Math.floor(t * (e.latido > 0 ? 14 : 8)) % 2;
  const pose = e.estado === 'correndo' ? 'corre' : e.pose;

  if (pose === 'corre' || pose === 'em_pe') {
    const f = pose === 'corre' ? Math.floor(e.anim) % 2 : -1;
    const bob = f === 1 ? -1 : 0;
    // pernas
    if (f === 0) { P(-7, -5, 1, 3, Bs); P(-6, -5, 1, 4, B); P(4, -5, 1, 4, B); P(5, -5, 1, 3, Bs); }
    else if (f === 1) { P(-3, -5, 1, 4, Bs); P(-2, -5, 1, 4, B); P(0, -5, 1, 4, B); P(1, -5, 1, 4, Bs); }
    else { P(-5, -5, 1, 4, Bs); P(-4, -5, 1, 4, B); P(2, -5, 1, 4, Bs); P(3, -5, 1, 4, B); }
    // corpo
    P(-6, -9 + bob, 11, 4, B);
    P(-6, -6 + bob, 11, 1, Bs);
    P(-4, -9 + bob, 3, 2, K); P(0, -8 + bob, 2, 1, K); P(1, -9 + bob, 1, 1, K); P(-6, -8 + bob, 1, 2, K);
    // rabo
    if (abana) { P(-7, -10 + bob, 1, 2, B); P(-8, -11 + bob, 1, 1, B); }
    else { P(-7, -9 + bob, 1, 1, B); P(-8, -9 + bob, 1, 1, B); }
    // cabeça
    P(3, -13 + bob, 5, 5, B);
    P(8, -11 + bob, 3, 3, B);
    P(10, -11 + bob, 1, 1, K);
    P(6, -12 + bob, 1, 1, K);
    P(3, -13 + bob, 2, 4, K);
    P(5, -13 + bob, 1, 1, K);
    if (pose === 'corre' || e.latido > 0) P(9, -8 + bob, 1, 1, lingua);
    if (Tema.cachecol) { P(2, -10 + bob, 2, 3, Tema.cachecol); P(1, -8 + bob, 1, 2, tom(Tema.cachecol, -0.25)); }
  } else if (pose === 'sentada') {
    P(-4, -7, 5, 6, B); P(-4, -2, 6, 1, Bs);
    P(1, -6, 1, 5, B); P(2, -6, 1, 5, Bs);
    P(-2, -11, 5, 5, B);
    P(-3, -6, 2, 2, K); P(0, -10, 2, 1, K); P(-4, -5, 1, 2, K);
    if (abana) P(-6, -2, 2, 1, B); else { P(-6, -1, 2, 1, B); }
    P(1, -16, 5, 5, B);
    P(6, -14, 3, 3, B);
    P(8, -14, 1, 1, K);
    P(4, -15, 1, 1, K);
    P(1, -16, 2, 4, K);
    if (e.latido > 0 ? abana : Math.floor(t * 3) % 2) P(7, -11, 1, 1, lingua);
    if (Tema.cachecol) { P(1, -12, 3, 2, Tema.cachecol); P(0, -10, 1, 3, tom(Tema.cachecol, -0.25)); }
  } else {
    P(-6, -5, 11, 4, B); P(-6, -2, 11, 1, Bs);
    P(5, -2, 3, 1, B); P(5, -1, 3, 1, Bs);
    P(-4, -5, 3, 2, K); P(0, -4, 2, 1, K); P(-6, -4, 1, 2, K);
    P(-8, -3, 2, 1, B);
    P(4, -9, 5, 5, B);
    P(9, -7, 2, 2, B);
    P(10, -7, 1, 1, K);
    P(6, -7, 2, 1, K);
    P(4, -9, 2, 4, K);
    if (Tema.cachecol) { P(3, -6, 2, 2, Tema.cachecol); P(2, -4, 1, 2, tom(Tema.cachecol, -0.25)); }
  }
}

function desenharHebe(ctx, t, R) {
  const e = Hebe;
  const [gx, gy] = iso(e.x, e.y);
  const fx = Math.round(gx), fy = Math.round(gy);
  ctx.fillStyle = 'rgba(25,40,15,0.28)';
  ctx.fillRect(fx - 6, fy - 1, 12, 2);
  const c = _eb.getContext('2d');
  c.clearRect(0, 0, _eb.width, _eb.height);
  pintarHebe(c, ECX, ECY, e, t);
  const k = _es.getContext('2d');
  k.clearRect(0, 0, _es.width, _es.height);
  k.globalCompositeOperation = 'source-over';
  k.drawImage(_eb, 0, 0);
  k.globalCompositeOperation = 'source-in';
  k.fillStyle = '#2b1a10';
  k.fillRect(0, 0, _es.width, _es.height);
  k.globalCompositeOperation = 'source-over';
  const x = fx - ECX, y = fy - ECY;
  ctx.drawImage(_es, x - 1, y);
  ctx.drawImage(_es, x + 1, y);
  ctx.drawImage(_es, x, y - 1);
  ctx.drawImage(_es, x, y + 1);
  ctx.drawImage(_eb, x, y);

  if (e.latido > 0) {
    R.push({ x: fx + (e.flip ? -12 : 12), y: fy - 24, texto: 'Au! Au!', tipo: 'balao' });
  }
  R.push({ x: fx, y: fy - 22, texto: e.nome, tipo: 'pet' });
}
