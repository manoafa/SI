// @ts-nocheck
/* Hand-written particle engine: ~2600 dots morph between 5 drawings.
   No 3D library: canvas 2D, a perspective projection and spring easing. */
export class ParticleEngine {
  constructor(canvas, opts = {}) {
    this.canvas = canvas;
    this.reduced = !!opts.reduced;
    this.light = !!opts.light;
    this.prog = 0; this.target = 0; this.time = 0;
    this.mx = 0; this.my = 0; this.mpx = -9999; this.mpy = -9999;
    this.loop = this.loop.bind(this);
    this.buildShapes();
    this.sizeCanvas();
    if (this.reduced) this.draw(); else this.raf = requestAnimationFrame(this.loop);
  }
  destroy() { cancelAnimationFrame(this.raf); }
  setTarget(v) { this.target = v; if (this.reduced) this.draw(); }
  setLight(v) { this.light = v; if (this.reduced) this.draw(); }
  pointer(mx, my, px, py) { this.mx = mx; this.my = my; this.mpx = px; this.mpy = py; if (this.reduced) this.draw(); }

  // ---- particle shapes: logo, school (globe + cap + diploma), cause (hand offering light), brand (bottle), contact (chat) ----
  buildShapes() {
    const N = window.innerWidth < 700 ? 1300 : 2600; this.N = N;
    const rnd = Math.random;
    const base = () => (rnd() * 4) | 0; // amber shades 0-3
    // draw on an offscreen canvas and return the lit pixels
    const pix = (draw) => {
      const off = document.createElement('canvas'); off.width = 360; off.height = 360;
      const g = off.getContext('2d'); g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineJoin = 'round';
      draw(g);
      const d = g.getImageData(0, 0, 360, 360).data, pts = [];
      for (let y = 0; y < 360; y += 2) for (let x = 0; x < 360; x += 2) if (d[(y * 360 + x) * 4 + 3] > 128) pts.push([x, y]);
      return pts.length ? pts : [[180, 180]];
    };
    const from2D = (pts, depth) => () => { const p = pts[(rnd() * pts.length) | 0]; return [(p[0] - 180) / 160, -(p[1] - 180) / 160, (rnd() - 0.5) * depth]; };
    // icon paths are drawn on a 24-unit grid, scaled to the offscreen canvas
    const grid = (g) => { g.setTransform(14, 0, 0, 14, 180 - 12 * 14, 180 - 12 * 14); };
    const make = (parts) => {
      const p = new Float32Array(N * 3), c = new Uint8Array(N); const tot = parts.reduce((s, q) => s + q.w, 0);
      for (let i = 0; i < N; i++) {
        let r = rnd() * tot, q = parts[0]; for (const pp of parts) { if ((r -= pp.w) <= 0) { q = pp; break; } }
        const v = q.gen(); p[i * 3] = v[0] + (q.dx || 0); p[i * 3 + 1] = v[1] + (q.dy || 0); p[i * 3 + 2] = v[2];
        c[i] = q.col == null ? base() : q.col;
      }
      return { p, c };
    };

    // 0. the S.Innovation logo, pre-sampled from logo.png: 3 base64 chars per dot (x, y, tone)
    const L = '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', A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    const tone = [1, 0, 2, 6];
    const letter = { p: new Float32Array(N * 3), c: new Uint8Array(N) };
    for (let i = 0; i < N; i++) {
      const o = (i % 2600) * 3, v = (A64.indexOf(L[o]) << 12) | (A64.indexOf(L[o + 1]) << 6) | A64.indexOf(L[o + 2]);
      const x = (v >> 10) & 255, y = (v >> 2) & 255, t = v & 3;
      letter.p[i * 3] = (x + rnd() - 0.5 - 90) / 100; letter.p[i * 3 + 1] = -(y + rnd() - 0.5 - 100) / 100;
      letter.p[i * 3 + 2] = t === 3 ? -0.14 + (rnd() - 0.5) * 0.06 : (rnd() - 0.5) * 0.1;
      letter.c[i] = tone[t];
    }

    // 1. schools: a globe wearing a graduation cap, with a rolled diploma
    const sph = (cx, cy, R) => () => {
      if (rnd() < 0.55) { // meridians and parallels so it reads as a globe
        if (rnd() < 0.5) { const lon = ((rnd() * 6) | 0) * Math.PI / 6, t = rnd() * 6.283; return [cx + R * Math.cos(t) * Math.cos(lon), cy + R * Math.sin(t), R * Math.cos(t) * Math.sin(lon)]; }
        const lat = [-1, -0.5, 0, 0.5, 1][(rnd() * 5) | 0] * 0.55, t = rnd() * 6.283; return [cx + R * Math.cos(lat) * Math.cos(t), cy + R * Math.sin(lat), R * Math.cos(lat) * Math.sin(t)];
      }
      const y = rnd() * 2 - 1, rr = Math.sqrt(1 - y * y), t = rnd() * 6.283; return [cx + R * rr * Math.cos(t), cy + R * y, R * rr * Math.sin(t)];
    };
    const board = () => { let u = rnd() - 0.5, v = rnd() - 0.5; if (rnd() < 0.45) { const q = rnd() - 0.5, e = rnd() * 4; if (e < 1) { u = q; v = -0.5; } else if (e < 2) { u = 0.5; v = q; } else if (e < 3) { u = q; v = 0.5; } else { u = -0.5; v = q; } } return [(u - v) * 0.72, 0.42 + (rnd() - 0.5) * 0.02, (u + v) * 0.72]; };
    const skull = () => { const t = rnd() * 6.283; return [0.3 * Math.cos(t), 0.24 + rnd() * 0.18, 0.3 * Math.sin(t)]; };
    const tassel = () => { const s = rnd(); if (s < 0.45) { const k = s / 0.45; return [0.62 * k, 0.44, 0.0]; } const k = (s - 0.45) / 0.55; return [0.62, 0.44 - 0.42 * k, 0]; };
    const diploma = () => { const A = [0.3, -0.78, 0.2], B = [1.05, -0.5, 0.2], k = rnd(), t = rnd() * 6.283, r = 0.085; const ax = B[0] - A[0], ay = B[1] - A[1], L = Math.hypot(ax, ay), nx = -ay / L, ny = ax / L; return [A[0] + ax * k + nx * r * Math.cos(t), A[1] + ay * k + ny * r * Math.cos(t), A[2] + r * Math.sin(t)]; };
    const ribbon = () => { const k = 0.5 + (rnd() - 0.5) * 0.06, t = rnd() * 6.283, r = 0.1; const A = [0.3, -0.78], B = [1.05, -0.5]; const ax = B[0] - A[0], ay = B[1] - A[1], L = Math.hypot(ax, ay), nx = -ay / L, ny = ax / L; return [A[0] + ax * k + nx * r * Math.cos(t), A[1] + ay * k + ny * r * Math.cos(t), 0.2 + r * Math.sin(t)]; };
    const school = make([
      { w: 0.5, gen: sph(0, -0.22, 0.52), dx: -0.18 },
      { w: 0.2, gen: board, dx: -0.18, col: 2 },
      { w: 0.07, gen: skull, dx: -0.18, col: 1 },
      { w: 0.04, gen: tassel, dx: -0.18, col: 5 },
      { w: 0.15, gen: diploma, dx: -0.18, col: 2 },
      { w: 0.04, gen: ribbon, dx: -0.18, col: 4 }
    ]);

    // 2. causes: an open hand offering a light
    const handPts = pix((g) => { grid(g); g.lineWidth = 1.2;
      ['M11 15h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 17', 'm7 21 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9', 'm2 16 6 6'].forEach((d) => g.stroke(new Path2D(d))); });
    const lightPts = pix((g) => { grid(g); g.lineWidth = 1.3;
      g.beginPath(); g.arc(15, 5.8, 2.7, 0, 6.283); g.fill();
      [160, 125, 90, 55, 20].forEach((deg) => { const a = deg * Math.PI / 180; g.beginPath(); g.moveTo(15 + Math.cos(a) * 3.9, 5.8 - Math.sin(a) * 3.9); g.lineTo(15 + Math.cos(a) * 5.4, 5.8 - Math.sin(a) * 5.4); g.stroke(); }); });
    const cause = make([{ w: 0.62, gen: from2D(handPts, 0.16) }, { w: 0.38, gen: from2D(lightPts, 0.1), col: 5 }]);

    // 3. brands: a bottle with a label band
    const prof = (y) => y > 0.78 ? 0.14 : y > 0.5 ? 0.11 : y > 0.18 ? 0.11 + 0.21 * (1 - Math.cos(Math.PI * (0.5 - y) / 0.32)) / 2 : 0.32;
    const surf = () => { for (;;) { const y = -0.86 + rnd() * 1.82, r = prof(y); if (rnd() < r / 0.32) { const t = rnd() * 6.283; return [r * Math.sin(t), y, -r * Math.cos(t)]; } } };
    const rings = () => { const y = rnd() < 0.5 ? -0.42 : 0.06, t = rnd() * 6.283, r = 0.325; return [r * Math.sin(t), y, -r * Math.cos(t)]; };
    const bottle = make([{ w: 0.88, gen: surf }, { w: 0.12, gen: rings, col: 2 }]);

    // 4. contact: a chat bubble with a message coming in
    const bubPts = pix((g) => { grid(g); g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(6, 3.5); g.lineTo(19, 3.5); g.arcTo(22, 3.5, 22, 6.5, 3); g.lineTo(22, 13.5); g.arcTo(22, 16.5, 19, 16.5, 3); g.lineTo(11.5, 16.5); g.lineTo(6.2, 21); g.lineTo(7.2, 16.5); g.lineTo(5, 16.5); g.arcTo(2, 16.5, 2, 13.5, 3); g.lineTo(2, 6.5); g.arcTo(2, 3.5, 5, 3.5, 3); g.closePath(); g.stroke(); });
    const dotPts = pix((g) => { grid(g); [7.5, 12, 16.5].forEach((x) => { g.beginPath(); g.arc(x, 10, 1.35, 0, 6.283); g.fill(); }); });
    const chat = make([{ w: 0.7, gen: from2D(bubPts, 0.14) }, { w: 0.3, gen: from2D(dotPts, 0.1), col: 5 }]);

    this.shapes = [letter, school, cause, bottle, chat];
    this.pos = new Float32Array(letter.p);
    this.off = new Float32Array(N * 2);
    this.pal = ['#F2A93B', '#E8892A', '#FFD9A0', '#FFC56E', '#8E9BFF', '#FFF1D6', '#FFD23F'];
    this.palLight = ['#C77A12', '#A85A0C', '#D99A3A', '#B8741F', '#5B67D6', '#8A5208', '#C9A000'];
  }

  sizeCanvas() {
    const c = this.canvas; if (!c) return;
    const w = c.clientWidth || 600, dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = w * dpr; c.height = w * dpr; this.cw = w; this.dpr = dpr;
    if (this.reduced) this.draw();
  }

  loop(ts) {
    this.raf = requestAnimationFrame(this.loop);
    this.time = ts / 1000;
    this.prog += (this.target - this.prog) * 0.06;
    this.draw();
  }

  draw() {
    const c = this.canvas; if (!c || !this.shapes) return;
    const ctx = c.getContext('2d'), N = this.N, w = this.cw || 600, dpr = this.dpr || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, w);
    ctx.globalCompositeOperation = this.light ? 'source-over' : 'lighter';
    const pr = Math.max(0, Math.min(4, this.reduced ? this.target : this.prog)), k = Math.min(3, Math.floor(pr)), f = pr - k, t = f * f * (3 - 2 * f);
    const A = this.shapes[k], B = this.shapes[k + 1], Ap = A.p, Bp = B.p, cols = t < 0.5 ? A.c : B.c;
    const tilts = [0.05, 0.42, 0.05, 0.12, 0.05];
    const ry = (this.reduced ? 0.25 : Math.sin(this.time * 0.6) * 0.5) + this.mx * 0.6, rx = tilts[k] + (tilts[k + 1] - tilts[k]) * t + this.my * 0.35;
    const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
    const S = w * 0.36, ox = w / 2, oy = w / 2, size = w < 260 ? 1.1 : w < 500 ? 1.4 : 1.7;
    const pos = this.pos, off = this.off, mpx = this.mpx, mpy = this.mpy, pal = this.pal, ease = this.reduced ? 1 : 0.14;
    for (let i = 0; i < N; i++) {
      const j = i * 3;
      pos[j] += (Ap[j] + (Bp[j] - Ap[j]) * t - pos[j]) * ease;
      pos[j + 1] += (Ap[j + 1] + (Bp[j + 1] - Ap[j + 1]) * t - pos[j + 1]) * ease;
      pos[j + 2] += (Ap[j + 2] + (Bp[j + 2] - Ap[j + 2]) * t - pos[j + 2]) * ease;
      const x = pos[j], y = pos[j + 1], z = pos[j + 2];
      const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
      const y2 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
      const persp = 2.8 / (2.8 + z2);
      let px = ox + x1 * persp * S, py = oy - y2 * persp * S;
      const dx = px - mpx, dy = py - mpy, d2 = dx * dx + dy * dy;
      if (d2 < 6400) { const fz = (6400 - d2) / 6400 * 2.2; off[i * 2] += dx * fz * 0.06; off[i * 2 + 1] += dy * fz * 0.06; }
      off[i * 2] *= 0.9; off[i * 2 + 1] *= 0.9;
      px += off[i * 2]; py += off[i * 2 + 1];
      ctx.globalAlpha = Math.max(0.15, Math.min(1, (persp - 0.62) * 1.7));
      ctx.fillStyle = (this.light ? this.palLight : pal)[cols[i]];
      const s = size * persp;
      ctx.fillRect(px, py, s, s);
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
}
