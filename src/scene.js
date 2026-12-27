/* Décor animé. Un seul canvas, dessiné à la main, 30 images par seconde. */
const Scene = (() => {
  let cv, c, W = 0, H = 0, dpr = 1, t = 0, hits = [];
  const TAU = Math.PI * 2, spr = {};
  const S = () => G.S;
  const P = { jump: [], pop: [], flash: 0, dive: 0, diveV: 0, view: 1, shake: 0, black: 0, dark: 0, twinkle: 0, night: 0 };

  function init(canvas) { cv = canvas; c = cv.getContext('2d'); resize(); }
  function resize() {
    const r = cv.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1);
    if (!r.width || !r.height) return;
    W = r.width; H = r.height;
    const w = Math.round(W * dpr), h = Math.round(H * dpr);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  }

  // ---- lutins ----
  function sprite(key, w, h, draw) {
    if (spr[key]) return spr[key];
    const o = document.createElement('canvas'), k = 5; o.width = w * k; o.height = h * k;
    const x = o.getContext('2d'); x.scale(k, k); draw(x);
    return (spr[key] = { o, w, h });
  }
  function fleece(x, cx, cy, rx, ry, n, r) { x.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * TAU; x.moveTo(cx + Math.cos(a) * rx + r, cy + Math.sin(a) * ry); x.arc(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, r, 0, TAU); } x.ellipse(cx, cy, rx, ry, 0, 0, TAU); x.fill(); }
  const COL = {
    w: { wool: '#f3ecdc', shade: '#cfc6b4', face: '#3a2f2c', ear: '#4b3d39', eye: '#f3ecdc' },
    b: { wool: '#26222a', shade: '#17141b', face: '#0e0c11', ear: '#0e0c11', eye: '#f3ecdc' },
    d: { wool: '#fbf6ea', shade: '#d8cfbb', face: '#4a3b34', ear: '#5c4a41', eye: '#fbf6ea' },
    i: { wool: '#f4f4f0', shade: '#bdbdb8', face: '#0b0b0b', ear: '#0b0b0b', eye: '#f4f4f0' },
  };
  function sheepBody(k, shut) {
    return sprite('s' + k + (shut ? 1 : 0), 48, 40, x => {
      const q = COL[k];
      x.fillStyle = q.shade; fleece(x, 21, 20, 11, 7.5, 9, 5.6);
      x.fillStyle = q.wool; fleece(x, 20.4, 18.4, 10.6, 6.6, 9, 5.4);
      // tête
      x.save(); x.translate(36, 15.5); x.rotate(0.32);
      x.fillStyle = q.ear; x.beginPath(); x.ellipse(-3.4, -3.4, 4.4, 2, -0.6, 0, TAU); x.fill();
      x.fillStyle = q.face; x.beginPath(); x.ellipse(0.8, 1.2, 4.6, 6, 0.1, 0, TAU); x.fill();
      x.restore();
      x.fillStyle = q.wool; fleece(x, 33.5, 11, 2.4, 1.6, 5, 2.4);
      if (shut) { x.strokeStyle = q.eye; x.lineWidth = 0.8; x.beginPath(); x.arc(37.6, 15.4, 1.5, 0.2, 2.7); x.stroke(); }
      else { x.fillStyle = q.eye; x.beginPath(); x.arc(37.8, 15.2, 1.15, 0, TAU); x.fill(); }
    });
  }
  // x,y : sol sous le mouton ; s : hauteur totale approximative
  function sheep(x, y, s, o = {}) {
    const k = o.k || 'w', b = sheepBody(k, o.shut), u = s / 34, q = COL[k];
    c.save(); c.translate(x, y); if (o.flip) c.scale(-1, 1); if (o.rot) c.rotate(o.rot);
    c.strokeStyle = q.face; c.lineCap = 'round'; c.lineWidth = 2.3 * u;
    const ph = o.ph || 0, air = o.air || 0, lie = o.lie;
    if (!lie) {
      const L = [[-9, 0], [-5, 2.2], [5, 1], [9, 3.2]];
      for (const [lx, d] of L) { const sw = air ? (lx < 0 ? -4 : 4) * air : Math.sin(ph + d * 1.7) * 2.6 * (o.walk ? 1 : 0); c.beginPath(); c.moveTo(lx * u, -11 * u); c.lineTo((lx + sw) * u, (air ? -2.6 : -0.6) * u); c.stroke(); }
    }
    c.drawImage(b.o, -21 * u, (lie ? -29 : -36) * u, 48 * u, 40 * u);
    c.restore();
  }
  function manBody(col) {
    return sprite('m' + col, 40, 60, x => {
      x.fillStyle = col; x.beginPath(); x.roundRect(11, 22, 18, 26, 8); x.fill();
      x.save(); x.clip(); x.strokeStyle = 'rgba(255,255,255,.38)'; x.lineWidth = 1.6; for (let i = 12; i < 32; i += 4.4) { x.beginPath(); x.moveTo(i, 20); x.lineTo(i, 50); x.stroke(); } x.restore();
      x.fillStyle = '#d9ab8f'; x.beginPath(); x.arc(20.5, 15, 7.4, 0, TAU); x.fill();
      x.fillStyle = col; x.beginPath(); x.moveTo(12.6, 12.4); x.quadraticCurveTo(17, 0, 27, 4.5); x.quadraticCurveTo(35, 8, 34, 15); x.quadraticCurveTo(30, 9.5, 28, 11.6); x.closePath(); x.fill();
      x.fillStyle = '#f6efe2'; x.beginPath(); x.arc(34, 16, 2.4, 0, TAU); x.fill(); x.beginPath(); x.roundRect(12, 10.6, 17, 3.2, 1.6); x.fill();
      x.strokeStyle = '#4a2f2a'; x.lineWidth = 1; x.beginPath(); x.arc(20.6, 16, 1.5, .2, 2.9); x.moveTo(27, 16.4); x.arc(25.6, 16, 1.4, .2, 2.9); x.stroke();
    });
  }
  const PJ = ['#5d7fa3', '#a65a5a', '#6f8f6a', '#8a6a9c', '#b98a4a'];
  function man(x, y, s, o = {}) {
    const u = s / 58, b = manBody(PJ[(o.i || 0) % PJ.length]);
    c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot);
    c.lineCap = 'round'; c.strokeStyle = PJ[(o.i || 0) % PJ.length]; c.lineWidth = 6 * u;
    const a = o.air || 0, sw = o.walk ? Math.sin(o.ph || 0) * 5 : 0;
    c.beginPath(); c.moveTo(-4 * u, -12 * u); c.lineTo((-4 - sw - 8 * a) * u, (-2 - 3 * a) * u); c.moveTo(4 * u, -12 * u); c.lineTo((4 + sw + 8 * a) * u, (-2 - 5 * a) * u); c.stroke();
    c.lineWidth = 5 * u; c.beginPath(); c.moveTo(-6 * u, -30 * u); c.lineTo((-13 - a * 2) * u, (-22 - a * 12) * u); c.moveTo(6 * u, -30 * u); c.lineTo((14 + a * 2) * u, (-24 - a * 12) * u); c.stroke();
    c.drawImage(b.o, -20 * u, -58 * u, 40 * u, 60 * u);
    c.restore();
  }
  function dog(x, y, s) {
    const u = s / 24; c.save(); c.translate(x, y); c.scale(u, u);
    c.fillStyle = '#1b1719'; c.beginPath(); c.ellipse(0, -8, 5, 8, 0.25, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(4.5, -17, 4.6, 3.6, 0, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(1.5, -19); c.lineTo(0.5, -24.5); c.lineTo(4.4, -20.4); c.fill();
    c.fillStyle = '#efe7d6'; c.beginPath(); c.ellipse(3, -9, 2, 5, 0.15, 0, TAU); c.fill(); c.beginPath(); c.ellipse(8, -16, 2.4, 1.6, 0, 0, TAU); c.fill();
    c.strokeStyle = '#1b1719'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(-4, -2); c.quadraticCurveTo(-11, -1 + Math.sin(t * 7) * 1.5, -11, -6 + Math.sin(t * 7) * 2); c.stroke();
    c.restore();
  }
  function fence(x, y, s, col, col2) {
    const u = s / 30; c.save(); c.translate(x, y); c.scale(u, u); c.fillStyle = col;
    for (const px of [-13, 10]) { c.beginPath(); c.roundRect(px, -27, 4, 28, 1.6); c.fill(); }
    c.fillStyle = col2 || col; for (const py of [-23, -14.5]) { c.beginPath(); c.roundRect(-17, py, 34, 4, 1.8); c.fill(); }
    c.restore();
  }

  // ---- sauteurs ----
  function jump(n = 1, kind) {
    for (let i = 0; i < n; i++) if (P.jump.length < 14) P.jump.push({ x: (S().act === 1 ? 0.19 : -0.06) - i * 0.07, v: 0.30 + Math.random() * 0.05, i: Math.floor(Math.random() * 99), k: kind });
  }
  let auto = 0;
  function autoJump(dt, rate) { // débit -> cadence visible, plafonnée
    if (!(rate > 0)) return;
    auto += dt * Math.min(3.2, rate < 1 ? rate : 1 + Math.log10(rate) * 0.45);
    while (auto >= 1) { auto--; jump(1); }
  }
  function runners(dt, y, fx, size, draw) {
    for (const j of P.jump) {
      j.x += j.v * dt;
      const X = j.x * W, d = (X - fx) / (size * 1.5);
      const h = Math.abs(d) < 1 ? (1 - d * d) : 0;
      draw(j, X, y(X) - h * size * 1.05, h, d);
    }
    P.jump = P.jump.filter(j => j.x < 1.12);
  }

  // ---- acte I / V : la chambre ----
  const blanket = (x, br) => {
    const u = x / W;
    const chest = Math.exp(-Math.pow((u - 0.36) / 0.13, 2)) * (0.085 + br * 0.018), knees = Math.exp(-Math.pow((u - 0.80) / 0.12, 2)) * 0.10;
    return H * (0.845 - chest - knees + 0.03 * u);
  };
  function win(x, y, w, h, o) {
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, o.sky0); g.addColorStop(1, o.sky1); c.fillStyle = g; c.fillRect(x, y, w, h);
    // lune
    if (o.moon != null) { const mx = x + w * (0.12 + 0.76 * o.moon), my = y + h * (0.42 - 0.24 * Math.sin(o.moon * Math.PI)); c.fillStyle = o.full ? '#f4eed8' : '#dfe6dc'; c.beginPath(); c.arc(mx, my, w * (o.full ? 0.085 : 0.06), 0, TAU); c.fill(); if (!o.full) { c.fillStyle = o.sky0; c.beginPath(); c.arc(mx + w * 0.03, my - w * 0.012, w * 0.055, 0, TAU); c.fill(); } }
    const tier = o.tier, lit = o.lit, R = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
    const on = '#e8c98a';
    if (tier <= 2) { // façade d'en face
      c.fillStyle = '#16262a'; c.fillRect(x + w * 0.16, y + h * 0.20, w * 0.68, h); c.fillStyle = '#0f1c20'; c.fillRect(x + w * 0.16, y + h * 0.20, w * 0.68, h * 0.03);
      let i = 0; for (let r = 0; r < 6; r++) for (let q = 0; q < 5; q++, i++) { c.fillStyle = R(i) < lit ? on : '#0c181b'; c.fillRect(x + w * (0.215 + q * 0.122), y + h * (0.28 + r * 0.125), w * 0.07, h * 0.075); }
    } else {
      const n = tier === 3 ? 7 : tier === 4 ? 13 : 24; let i = 0;
      for (let l = 0; l < 2; l++) for (let b = 0; b < n; b++) {
        const bw = w / n * 1.04, bh = h * (0.24 + R(b + l * 50) * (tier === 3 ? 0.38 : 0.30)) * (l ? 0.72 : 1.05), bx = x + b * w / n + (l ? bw * 0.4 : 0) - (l ? bw * 0.2 : 0);
        c.fillStyle = l ? '#0f1c20' : '#1a2c31'; c.fillRect(bx, y + h - bh, bw, bh);
        const s = tier === 3 ? 0.17 : tier === 4 ? 0.2 : 0.26, st = Math.max(3, bw * 0.34);
        for (let yy = y + h - bh + 4; yy < y + h - 2; yy += st) for (let xx = bx + bw * 0.14; xx < bx + bw * 0.8; xx += st * 0.9, i++) if (R(i + 200) < lit * 0.8) { c.fillStyle = on; c.fillRect(xx, yy, Math.max(1.2, bw * s * 0.8), Math.max(1.2, bw * s * 0.8)); }
      }
    }
    if (o.rain) { c.strokeStyle = 'rgba(190,215,215,.35)'; c.lineWidth = 1; c.beginPath(); for (let i = 0; i < 26; i++) { const rx = x + ((i * 37 + t * 60) % w), ry = y + ((i * 53 + t * 260) % h); c.moveTo(rx, ry); c.lineTo(rx - 2, ry + 9); } c.stroke(); }
    c.restore();
    c.strokeStyle = o.frame; c.lineWidth = 5; c.strokeRect(x, y, w, h); c.lineWidth = 3; c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); c.stroke();
    c.fillStyle = o.frame; c.fillRect(x - 7, y + h, w + 14, 5);
  }
  function eyelid(ex, ey, r, open, skin) {
    c.save(); c.translate(ex, ey);
    c.beginPath(); c.moveTo(-r, 0); c.quadraticCurveTo(0, -r * 1.05, r, 0); c.quadraticCurveTo(0, r * 0.72, -r, 0); c.closePath();
    c.fillStyle = '#e9e6da'; c.fill(); c.save(); c.clip();
    c.fillStyle = '#2b3a34'; c.beginPath(); c.arc(-r * 0.05, -r * 0.08, r * 0.52, 0, TAU); c.fill(); c.fillStyle = '#e9e6da'; c.beginPath(); c.arc(r * 0.1, -r * 0.24, r * 0.12, 0, TAU); c.fill();
    c.fillStyle = skin; const o = clamp(open, 0, 1), ly = -r * 1.1 + r * 1.95 * (1 - o); c.fillRect(-r * 1.2, -r * 1.4, r * 2.4, ly + r * 1.4);
    c.restore();
    const o2 = clamp(open, 0, 1), k = -r * 1.05 * o2 + r * 0.72 * (1 - o2);
    c.strokeStyle = '#241a1b'; c.lineWidth = Math.max(1.6, r * 0.17); c.lineCap = 'round'; c.beginPath(); c.moveTo(-r, 0); c.quadraticCurveTo(0, k, r, 0); c.stroke();
    c.lineWidth = Math.max(1, r * 0.1); c.beginPath(); for (let i = -1; i <= 1; i++) { const lx = i * r * 0.55, lyy = k * 0.5 * (1 - Math.abs(i) * 0.35); c.moveTo(lx, lyy); c.lineTo(lx + i * r * 0.18, lyy + (o2 > 0.5 ? -r * 0.4 : r * 0.42)); } c.stroke();
    c.restore();
  }
  function bedroom(dt, o) {
    const wall = c.createLinearGradient(0, 0, 0, H); wall.addColorStop(0, o.w0); wall.addColorStop(1, o.w1); c.fillStyle = wall; c.fillRect(0, 0, W, H);
    const ww = Math.min(150, W * 0.33, H * 0.50), wh = Math.min(H * 0.42, ww * 1.05), wx = W - ww - 16, wy = H * (H < 300 ? 0.30 : 0.36);
    win(wx, wy, ww, wh, o.win);
    // clair de lune sur le mur
    c.fillStyle = 'rgba(207,224,216,.05)'; c.beginPath(); c.moveTo(wx, wy + wh); c.lineTo(wx + ww, wy + wh); c.lineTo(wx + ww * 0.55, H); c.lineTo(wx - ww * 0.7, H); c.fill();
    const br = (Math.sin(t * o.breath) + 1) / 2;
    // oreiller, tête
    const hx = W * 0.135, hy = H * 0.735, R = Math.min(H * 0.15, W * 0.11);
    c.fillStyle = o.pil1; c.beginPath(); c.ellipse(hx - R * 0.2, hy + R * 0.85, R * 2.0, R * 0.78, -0.06, 0, TAU); c.fill();
    c.fillStyle = o.pil0; c.beginPath(); c.ellipse(hx - R * 0.35, hy + R * 0.62, R * 1.85, R * 0.62, -0.1, 0, TAU); c.fill();
    c.fillStyle = '#211719'; c.beginPath(); c.ellipse(hx - R * 0.25, hy + R * 0.12, R * 1.12, R * 0.98, 0.1, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(hx - R * 1.1, hy + R * 0.3); c.bezierCurveTo(hx - R * 1.7, hy + R * 1.1, hx - R * 0.9, hy + R * 1.5, hx - R * 0.2, hy + R * 1.2); c.lineTo(hx, hy + R * 0.4); c.fill();
    c.fillStyle = o.skin; c.beginPath(); // visage de trois quarts, tourné vers nous
    c.moveTo(hx - R * 0.52, hy - R * 0.42); c.bezierCurveTo(hx - R * 0.1, hy - R * 0.95, hx + R * 0.82, hy - R * 0.72, hx + R * 0.9, hy - R * 0.02); c.bezierCurveTo(hx + R * 0.98, hy + R * 0.55, hx + R * 0.5, hy + R * 0.98, hx + R * 0.08, hy + R * 0.9); c.bezierCurveTo(hx - R * 0.45, hy + R * 0.8, hx - R * 0.78, hy + R * 0.2, hx - R * 0.52, hy - R * 0.42); c.fill();
    c.fillStyle = '#211719'; c.beginPath(); c.moveTo(hx - R * 0.72, hy - R * 0.2); c.bezierCurveTo(hx - R * 0.4, hy - R * 1.15, hx + R * 0.7, hy - R * 1.02, hx + R * 0.86, hy - R * 0.2); c.bezierCurveTo(hx + R * 0.4, hy - R * 0.62, hx - R * 0.2, hy - R * 0.62, hx - R * 0.72, hy - R * 0.2); c.fill();
    const op = o.open; eyelid(hx - R * 0.14, hy + R * 0.02, R * 0.21, op, o.skin); eyelid(hx + R * 0.5, hy + R * 0.02, R * 0.21, op, o.skin);
    c.strokeStyle = o.skin2; c.lineWidth = Math.max(1.4, R * 0.05); c.lineCap = 'round'; c.beginPath(); c.moveTo(hx + R * 0.2, hy + R * 0.12); c.quadraticCurveTo(hx + R * 0.32, hy + R * 0.34, hx + R * 0.16, hy + R * 0.36); c.stroke();
    c.strokeStyle = '#7d4a44'; c.lineWidth = Math.max(1.6, R * 0.07); c.beginPath(); const mv = o.lips ? Math.sin(t * 5) * R * 0.03 : 0; c.moveTo(hx + R * 0.02, hy + R * 0.58); c.quadraticCurveTo(hx + R * 0.18, hy + R * 0.62 + mv, hx + R * 0.36, hy + R * 0.57); c.stroke();
    // couverture : un pré
    const yb = x => blanket(x, br);
    c.fillStyle = o.bl1; c.beginPath(); c.moveTo(W * 0.14, H); c.lineTo(W * 0.17, H * 0.9); for (let x = W * 0.19; x <= W + 8; x += 8) c.lineTo(x, yb(x) - 3); c.lineTo(W + 8, H); c.fill();
    c.fillStyle = o.bl0; c.beginPath(); c.moveTo(W * 0.15, H); c.lineTo(W * 0.185, H * 0.905); for (let x = W * 0.2; x <= W + 8; x += 8) c.lineTo(x, yb(x) + 4); c.lineTo(W + 8, H); c.fill();
    c.save(); c.clip(); c.strokeStyle = o.bl2; c.lineWidth = 1.2; c.setLineDash([5, 5]); c.beginPath();
    for (let k = 1; k < 5; k++) { for (let x = W * 0.15; x <= W + 8; x += 10) { const y = yb(x) + 4 + k * H * 0.055; x === W * 0.15 ? c.moveTo(x, y) : c.lineTo(x, y); } }
    for (let k = 0; k < 9; k++) { const x = W * (0.2 + k * 0.105); c.moveTo(x, yb(x)); c.quadraticCurveTo(x + 12, (yb(x) + H) / 2, x + 4, H); } c.stroke(); c.restore(); c.setLineDash([]);
    return { yb, wx, wy, ww, wh };
  }
  function act1(dt) {
    const a = S().a1, day = a.phase === 'dawn', lit = a.tier ? clamp(1 - a.N / Math.max(1, A1.cap()), 0, 1) : 0.75;
    P.night += ((day ? 1 : 0) - P.night) * Math.min(1, dt * 1.2); const nv = P.night;
    const mix = (x, y) => lerpCol(x, y, nv);
    const m = clamp(a.clock / 433, 0, 1), r = A1.rule();
    const o = {
      w0: mix('#14252a', '#5d6f70'), w1: mix('#1d3337', '#8b938a'), pil0: mix('#b9c6c0', '#e8e2d2'), pil1: mix('#8d9c98', '#c9c4b4'), skin: mix('#c0927b', '#dcae94'), skin2: mix('#94685a', '#b07f6c'),
      bl0: mix('#35595a', '#5f8a7e'), bl1: mix('#4a7472', '#7fa796'), bl2: mix('#4c7371', '#7ea494'),
      breath: 0.5 + a.breath / 60, open: day ? 1 : 1 - a.d * 1.25, lips: a.night >= 2,
      win: { sky0: mix('#0d1a22', '#b9a58f'), sky1: mix('#1f3a44', '#e6c9a4'), moon: day ? null : m, full: r === 9, tier: Math.max(1, a.tier), lit: r === 8 && !day ? 0 : day ? 0.1 : Math.min(lit, r === 4 && a.clock < 75 ? 1 : lit), frame: mix('#0b1518', '#4e5a58'), rain: r === 3 },
    };
    const g = bedroom(dt, o), fx = W * 0.56, sz = Math.max(24, H * 0.115);
    autoJump(dt, day ? 0 : a.F);
    if (a.dogs) for (let i = 0; i < Math.min(3, a.dogs); i++) { const dx = fx - sz * (1.5 + i * 0.8); dog(dx, g.yb(dx) + 3, sz * 0.78); }
    foule(a.phase === 'dawn' ? 0 : a.F, x => g.yb(x), fx, sz);
    runners(dt, x => g.yb(x) + 2, fx, sz, (j, x, y, h, d) => { c.globalAlpha = clamp((j.x - 0.19) / 0.06, 0, 1); sheep(x, y, sz, { ph: t * 14 + j.i, walk: !h, air: h > 0.15 ? 1 : 0, rot: h ? d * 0.35 : 0 }); c.globalAlpha = 1; });
    if (!G.has('cloture')) fence(fx, g.yb(fx) + 4, sz * 0.92, '#6b5a4a', '#8c7863');
    // mouton noir
    if (r !== 9 || day) { const bx = W - sz * 0.95, by = g.yb(bx) + 3; sheep(bx, by, sz * 1.02, { k: 'b', flip: true, shut: Math.sin(t * 0.7) > 0.985 }); hits.push({ x: bx, y: by - sz * 0.5, r: 30, id: 'black' }); }
    if (a.dream) bubble(W * (0.86 - a.dream.t / 11 * 0.6), H * 0.42 + Math.sin(t * 1.3) * 8, 'dream');
    if (P.flash > 0) { c.fillStyle = `rgba(225,238,235,${P.flash * 0.75})`; c.fillRect(0, 0, W, H); P.flash = Math.max(0, P.flash - dt * 2.2); }
  }
  // au-delà de quelques dizaines par seconde : la foule, en petit, derrière les coureurs
  let riv = 0;
  function foule(F, yb, fx, sz) {
    const lg = Math.log10(Math.max(1, F)); const n = F < 20 ? 0 : Math.min(120, Math.round((lg - 1) * 15)); if (!n) return; riv += 0.0045 + lg * 0.0011;
    for (let i = 0; i < n; i++) {
      const r = RND(i), s = sz * (0.17 + 0.13 * RND(i + 300)), u = (RND(i + 77) + riv * (0.75 + 0.5 * r)) % 1, x = W * (0.21 + u * 0.85), d = (x - fx) / (sz * 0.9), h = Math.abs(d) < 1 ? 1 - d * d : 0, y = yb(x) - s * 0.3 - r * sz * 0.42 - h * sz * 0.75 - Math.abs(Math.sin(t * 9 + i * 2)) * s * 0.18;
      c.fillStyle = '#3a2f2c'; c.fillRect(x - s * 0.32, y, s * 0.12, s * 0.42); c.fillRect(x + s * 0.22, y, s * 0.12, s * 0.42); c.beginPath(); c.arc(x + s * 0.6, y - s * 0.12, s * 0.2, 0, TAU); c.fill();
      c.fillStyle = r > 0.5 ? '#f3ecdc' : '#ddd3c0'; c.beginPath(); c.ellipse(x, y, s * 0.55, s * 0.38, 0, 0, TAU); c.fill();
    }
  }
  function bubble(x, y, id) {
    c.fillStyle = 'rgba(233,228,212,.16)'; for (const [dx, dy, r] of [[-24, 16, 5], [-15, 8, 8]]) { c.beginPath(); c.arc(x + dx, y + dy, r, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(240,234,216,.92)'; fleece(c, x + 8, y - 6, 15, 8, 9, 8);
    sheep(x + 8, y + 5, 20, { shut: true }); hits.push({ x: x + 6, y: y - 4, r: 36, id });
  }
  function lerpCol(a, b, k) { if (k <= 0) return a; if (k >= 1) return b; const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); }

  // ---- acte II : le pré ----
  const RND = i => { const v = Math.sin(i * 91.7 + 3.3) * 15731.743; return v - Math.floor(v); };
  function act2(dt) {
    const a = S().a2, lg = Math.log10(a.P / 40000), hz = clamp(Math.log10(a.K / 52000) / 6.2, 0, 1);
    const sk = c.createLinearGradient(0, 0, 0, H); sk.addColorStop(0, '#cfd3c4'); sk.addColorStop(0.62, '#e2d6ba'); sk.addColorStop(1, '#d6cba9'); c.fillStyle = sk; c.fillRect(0, 0, W, H);
    // rubans tissés
    if (a.prog.length) { const n = a.prog.length * 3; let i = 0; c.lineCap = 'round'; for (const k of a.prog) for (const ch of k) { const y0 = H * (0.17 + 0.29 * i / n); c.strokeStyle = THREADS[ch].col; c.globalAlpha = 0.55; c.lineWidth = Math.max(2, H * 0.011); c.beginPath(); for (let x = -10; x <= W + 10; x += 14) { const y = y0 + Math.sin(x * 0.014 + t * 0.35 + i * 0.6) * H * 0.028 + Math.sin(x * 0.031 - t * 0.2 + i) * H * 0.01; x < 0 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); i++; } c.globalAlpha = 1; }
    const horizon = clamp(142 / H, 0.60, 0.76) * H - H * 0.05 * hz, nl = 3 + Math.round(hz * 3), G0 = ['#a9b594', '#93a67c', '#7f9668', '#6d8757', '#5c7748', '#4d683d'];
    // la ville, au loin, et ses lumières
    const awake = clamp(1 - Math.log(a.H / 2.1e6) / Math.log(WORLD / 2.1e6), 0, 1);
    c.fillStyle = '#9aa48f'; for (let i = 0; i < 22; i++) { const x = W * (0.03 + i * 0.045), h = H * (0.03 + RND(i) * 0.055); c.fillRect(x, horizon - h, W * 0.03, h + 6); if (RND(i + 40) < awake) { c.fillStyle = '#f6e3a8'; c.fillRect(x + W * 0.008, horizon - h + 4, 3, 3); c.fillStyle = '#9aa48f'; } }
    if (a.gate >= 5 || a.last) { c.fillStyle = '#ffdf8c'; const lx = W * 0.62; c.fillRect(lx, horizon - H * 0.035, 4, 5); if (a.last) { c.globalAlpha = 0.25 + 0.1 * Math.sin(t * 2); c.beginPath(); c.arc(lx + 2, horizon - H * 0.03, 14, 0, TAU); c.fill(); c.globalAlpha = 1; } }
    const hill = (l, x) => { const f = l / nl; return horizon + (H * 0.99 - horizon) * (f * f * 0.8) + Math.sin(x / W * (3.2 - f) * 2 + l * 1.9) * H * 0.022 * (0.6 + f); };
    const cnt = Math.round(clamp(10 + lg * 7, 8, 54));
    for (let l = 0; l < nl; l++) {
      c.fillStyle = G0[Math.round(l * 5 / (nl - 1))]; c.beginPath(); c.moveTo(-5, H); for (let x = -5; x <= W + 10; x += 10) c.lineTo(x, hill(l, x)); c.lineTo(W + 10, H); c.fill();
      const f = l / (nl - 1), sz = H * (0.022 + 0.085 * f * f), per = Math.round(cnt * (1.25 - f) / nl) + (l === nl - 1 ? 0 : 1);
      for (let i = 0; i < per; i++) { const id = l * 31 + i, sp = (RND(id + 5) - 0.5) * 0.006; let u = (RND(id) + t * sp + 9) % 1; const x = u * (W + 40) - 20, y = hill(l, x) + sz * 0.6 + RND(id + 9) * sz * 1.4; if (sz < 7) { c.fillStyle = '#f7f1e2'; c.beginPath(); c.ellipse(x, y, sz * 0.62, sz * 0.42, 0, 0, TAU); c.fill(); } else sheep(x, y, sz, { k: 'd', flip: sp < 0, ph: t * 3 + id, walk: Math.sin(t * 0.3 + id) > 0.2, shut: Math.sin(t * 0.4 + id * 3) > 0.7 }); }
    }
    // le loup
    if (a.wolf === 1) { const x = W * 0.9, y = hill(1, W * 0.9) + 3; c.fillStyle = '#3a3b34'; c.beginPath(); c.moveTo(x - 13, y); c.lineTo(x - 11, y - 11); c.lineTo(x + 4, y - 12); c.lineTo(x + 8, y - 19); c.lineTo(x + 11, y - 14); c.lineTo(x + 17, y - 11); c.lineTo(x + 9, y - 7); c.lineTo(x + 7, y); c.closePath(); c.fill(); c.fillStyle = '#f0d36a'; c.fillRect(x + 10, y - 13, 2, 1.6); }
    if (a.wolf === 2) { const x = W * 0.82, y = H * 0.95; c.fillStyle = '#4a4b42'; c.beginPath(); c.ellipse(x, y - 6, 20, 8, 0, 0, TAU); c.fill(); sheep(x + 14, y, H * 0.085, { k: 'd', lie: true, shut: true }); }
    // le mouton noir, devant
    const sz = H * 0.15, bx = W * 0.13, by = H * 0.985; sheep(bx, by, sz, { k: 'b', shut: a.last >= 3 || Math.sin(t * 0.7) > 0.985 }); hits.push({ x: bx, y: by - sz * 0.5, r: 34, id: 'black' });
    // un sauteur, pour le dernier tap
    runners(dt, () => H * 0.96, W * 0.55, H * 0.13, (j, x, y, h, d) => sheep(x, y, H * 0.13, { k: 'd', ph: t * 14, walk: !h, air: h > 0.1 ? 1 : 0, rot: h ? d * 0.3 : 0 }));
    if (a.last) fence(W * 0.55, H * 0.965, H * 0.12, '#7d6a52', '#9c866a');
  }

  // ---- acte III : étages emboîtés ----
  const FCOL = [['#2a1a28', '#3b2436'], ['#4a2333', '#6b3142'], ['#6a2f2c', '#8c4437'], ['#7a5a2e', '#9b7840'], ['#4f5f34', '#6c7d48'], ['#2f5a4c', '#437665'], ['#23505e', '#336c7c'], ['#2b3f6b', '#3c558a'], ['#45346b', '#5d498a'], ['#5f2f5b', '#7d4378'], ['#6f6a62', '#8d877d'], ['#3a3a3e', '#55555a'], ['#14252a', '#1d3337']];
  function act3(dt) {
    const a = S().a3, d = a.dive;
    if (a.phase === 'fond' || a.phase === 'inf') return room12(dt, a);
    const goal = d ? d.k + (d.st === 'down' ? d.mv : d.st === 'up' ? -d.mv : 0) : 0;
    P.dive += (goal - P.dive) * Math.min(1, dt * 7);
    if (d || P.dive > 0.05) {
      const D = P.dive, base = Math.floor(D), fr = D - base, cx = W / 2, cy = H * 0.60, r = 0.56;
      if (d && d.stab < 35) { const s = (35 - d.stab) / 35 * 3; c.save(); c.translate((Math.random() - .5) * s, (Math.random() - .5) * s); }
      for (let i = 0; i < 7; i++) {
        const k = base + i, sc = Math.pow(r, i - fr), w = W * 1.5 * sc, h = H * 1.7 * sc; if (w < 4) break;
        const q = FCOL[clamp(k, 0, 12)]; c.fillStyle = q[0]; c.fillRect(cx - w / 2, cy - h / 2, w, h);
        c.fillStyle = q[1]; c.beginPath(); const fy = cy + h * 0.30; c.moveTo(cx - w / 2, cy + h / 2); c.lineTo(cx + w / 2, cy + h / 2); c.lineTo(cx + w * r / 2, fy); c.lineTo(cx - w * r / 2, fy); c.fill();
        c.strokeStyle = 'rgba(255,255,255,.13)'; c.lineWidth = 1; c.strokeRect(cx - w / 2, cy - h / 2, w, h);
        const s = 74 * sc; if (s > 5 && i < 5 && k > 0) { const spd = Math.min(5, 0.5 + 0.55 * k), u = (t * spd * 0.22 + k * 0.37) % 1, x = cx + (u - 0.5) * w * 0.9, e = (x - cx) / (s * 1.2), hh = Math.abs(e) < 1 ? 1 - e * e : 0, y = fy + h * 0.09 - hh * s * 0.7; if (k % 2) man(x, y, s, { i: k, air: hh > 0.15 ? 1 : 0, walk: !hh, ph: t * 9 * spd / 2, rot: hh ? e * 0.2 : 0 }); else sheep(x, y, s * 0.62, { air: hh > 0.15 ? 1 : 0, walk: !hh, ph: t * 12, rot: hh ? e * 0.3 : 0 }); }
      }
      if (d && d.stab < 35) c.restore();
      if (d && !d.cut && d.k > 0) { c.strokeStyle = 'rgba(240,230,210,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx + 12, 0); c.quadraticCurveTo(cx + 12 + Math.sin(t) * 6, cy * 0.5, cx, cy); c.stroke(); }
      if (d) { c.strokeStyle = '#fff'; c.globalAlpha = 0.18; for (let i = 0; i < d.k; i++) c.strokeRect(1.5 + i * 3, 1.5 + i * 3, W - 3 - i * 6, H - 3 - i * 6); c.globalAlpha = 1; }
      return;
    }
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#20121d'); g.addColorStop(1, '#4a2a3f'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = '#33203a'; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 10; x += 10) c.lineTo(x, H * 0.74 + Math.sin(x / W * 4) * H * 0.03); c.lineTo(W, H); c.fill();
    const gy = x => H * 0.90 + Math.sin(x / W * 3 + 1) * H * 0.014; c.fillStyle = '#5a3a50'; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 10; x += 10) c.lineTo(x, gy(x) - 4); c.lineTo(W, H); c.fill();
    if (a.phase === 'surface' && a.dives) autoJump(dt, 0.35);
    const fx = W * 0.52, sz = H * 0.24;
    runners(dt, gy, fx, sz * 0.8, (j, x, y, h, d2) => man(x, y, sz, { i: j.i, ph: t * 11 + j.i, walk: !h, air: h > 0.15 ? 1 : 0, rot: h ? d2 * 0.22 : 0 }));
    if (a.phase !== 'intro') fence(fx, gy(fx) + 1, H * 0.13, '#8d6a58', '#b08a72');
    const asleep = a.phase === 'surface', bx = W * 0.82, by = gy(W * 0.82) + 4, bs = H * 0.22;
    sheep(bx, by, bs, { k: 'b', flip: true, lie: asleep, shut: asleep || Math.sin(t * 0.7) > 0.985 }); hits.push({ x: bx, y: by - bs * 0.45, r: 40, id: 'black' });
    if (asleep) { c.fillStyle = 'rgba(240,230,210,.7)'; c.font = `italic ${H * 0.05}px Veille,serif`; for (let i = 0; i < 3; i++) { const u = (t * 0.25 + i / 3) % 1; c.globalAlpha = 1 - u; c.fillText('z', bx - bs * 0.7 - u * 14, by - bs * 0.9 - u * 34); } c.globalAlpha = 1; }
  }
  function room12(dt, a) {
    const g = bedroom(dt, { w0: '#0f1b1f', w1: '#16282c', pil0: '#a9b6b0', pil1: '#7d8c88', skin: '#b08570', skin2: '#855c4f', bl0: '#2c4b4c', bl1: '#3d6260', bl2: '#406361', breath: 0.8, open: 0.95, lips: true, win: { sky0: '#0a141a', sky1: '#182d35', moon: 0.5, tier: 1, lit: 0, frame: '#091114' } });
    const sz = H * 0.13, fx = W * 0.56; fence(fx, g.yb(fx) + 4, sz * 0.92, '#6b5a4a', '#8c7863');
    if (P.black > 0) P.black += dt * 0.32;
    blackJump(dt, g, fx, sz);
  }
  function blackJump(dt, g, fx, sz) {
    if (P.black === 0) { const bx = W - sz * 0.95; sheep(bx, g.yb(bx) + 3, sz, { k: 'b', flip: true }); hits.push({ x: bx, y: g.yb(bx) - sz * 0.5, r: 30, id: 'black' }); return; }
    P.black = Math.min(3, P.black + dt * 0.14); const u = clamp((P.black - 0.0) * 1.0, 0, 3), x = W - sz * 0.95 - u * W * 0.62, d = (fx - x) / (sz * 1.6), h = Math.abs(d) < 1 ? 1 - d * d : 0;
    if (x > W * 0.22) sheep(x, g.yb(x) + 3 - h * sz * 1.1, sz, { k: 'b', flip: true, walk: !h, ph: t * 10, air: h > 0.15 ? 1 : 0, rot: h ? -d * 0.3 : 0 });
  }

  // ---- acte IV : noir et blanc ----
  function act4(dt) {
    const a = S().a4; c.fillStyle = '#0b0b0b'; c.fillRect(0, 0, W, H); c.strokeStyle = '#f4f4f0'; c.fillStyle = '#f4f4f0';
    const y0 = H * 0.93;
    if (a.phase === 'inf' || (a.phase === 'hotel' && !a.can)) { // une file sans fin
      const s0 = Math.min(H * 0.24, W * 0.125), q = 0.87; for (let i = 34; i >= 0; i--) { const u = 1 - Math.pow(q, i), s = s0 * Math.pow(q, i); if (s < 1.5) continue; sheep(W * 0.075 + u * W * 0.93, y0 - u * H * 0.10, s, { k: i === 0 ? 'b' : 'i', flip: true, walk: true, ph: t * 5 + i }); }
      if (a.phase === 'hotel') hotelFront(); else runners(dt, () => y0, W * 0.05, H * 0.2, (j, x, y) => sheep(x, y, H * 0.2, { k: 'i', walk: true, ph: t * 14 }));
      return;
    }
    if (a.phase === 'diag') { const s = H * 0.3; for (let i = 0; i < 6; i++) sheep(W * (0.12 + i * 0.155), y0, s * 0.8, { k: i % 2 ? 'i' : 'b', walk: false }); c.lineWidth = 1; c.beginPath(); c.moveTo(0, y0 + 2); c.lineTo(W, y0 + 2); c.stroke(); return; }
    // les ordinaux, en bâtons : chaque infini s'écrase contre sa limite
    const y1 = Math.min(H * 0.80, Math.max(H * 0.55, 128)), h = y0 - y1, L = 14, R = W - 14;
    c.lineWidth = 1.6; c.beginPath();
    const stick = (x, k) => { const hh = h * k; c.moveTo(x, y0); c.lineTo(x, y0 - hh); };
    const omega = (x0, x1, k) => { const w = x1 - x0; for (let i = 0; i < 26; i++) { const x = x0 + w * (1 - Math.pow(0.80, i)); if (i > 2 && w * Math.pow(0.80, i) * 0.2 < 0.8) break; stick(x, k * (0.35 + 0.65 * Math.pow(0.80, i))); } };
    const square = (x0, x1, k) => { let x = x0; const w = x1 - x0; for (let i = 0; i < 14; i++) { const n = x0 + w * (1 - Math.pow(0.68, i + 1)); if (n - x < 2) break; omega(x, n - 1, k * Math.pow(0.88, i)); x = n; } };
    if (a.tower) { const n = Math.min(9, a.tower); for (let i = 0; i < 5; i++) { const x = L + (R - L) * (1 - Math.pow(0.6, i)), e = L + (R - L) * (1 - Math.pow(0.6, i + 1)); square(x, e - 2, Math.pow(0.9, i) * (0.6 + n * 0.05)); } c.stroke(); return; }
    const co = a.c, parts = []; for (let i = 0; i < Math.min(co[2], 4); i++) parts.push(2); for (let i = 0; i < Math.min(co[1], 7); i++) parts.push(1);
    const tail = Math.min(co[0], 12), tw = tail ? Math.min((R - L) * 0.3, 10 + tail * 7) : 0; const wt = parts.reduce((s, p) => s + (p === 2 ? 2.2 : 1), 0) || 1; let x = L;
    for (const p of parts) { const w = (R - L - tw) * (p === 2 ? 2.2 : 1) / wt; (p === 2 ? square : omega)(x, x + w - 5, 1); x += w; }
    for (let i = 0; i < tail; i++) stick(R - tw + 8 + i * (tw - 8) / Math.max(1, tail), 1);
    c.stroke(); if (a.phase === 'hotel') { c.globalAlpha = 0.9; } c.globalAlpha = 1;
  }
  function hotelFront() {
    const x = W * 0.60, y = H * 0.90, w = W * 0.36, h = H * 0.44; c.fillStyle = '#0b0b0b'; c.fillRect(x - 6, y - h - 20, w + 12, h + 22); c.strokeStyle = '#f4f4f0'; c.lineWidth = 1.5; c.strokeRect(x, y - h, w, h);
    for (let r = 0; r < 5; r++) for (let q = 0; q < 7; q++) { c.globalAlpha = 0.35 + 0.65 * ((RND(r * 9 + q) + t * 0.03) % 1 > 0.4 ? 1 : 0); c.strokeRect(x + 6 + q * (w - 10) / 7, y - h + 7 + r * (h - 24) / 5, 7, 8); } c.globalAlpha = 1;
    c.fillStyle = '#f4f4f0'; c.font = `700 ${Math.max(11, H * 0.052)}px Veille,serif`; c.textAlign = 'center'; c.fillText('HÔTEL', x + w / 2, y - h - 6); c.textAlign = 'left';
  }

  // ---- acte V ----
  function act5(dt) {
    const a = S().a5;
    if (a.phase === 'down') {
      const k = a.step / 11; c.fillStyle = lerpCol('#0b0b0b', '#14252a', k); c.fillRect(0, 0, W, H); c.strokeStyle = '#f4f4f0'; c.lineWidth = 2; c.beginPath(); let x = W * 0.02, y = H * 0.42; c.moveTo(x, y);
      for (let i = 0; i <= 12; i++) { const w = W * 0.155 * Math.pow(0.9, i), h = H * 0.13 * Math.pow(0.82, i); x += w; c.lineTo(x, y); y += h; c.lineTo(x, y); if (i === a.step) { c.stroke(); sheep(x - w * 0.5, y - h, Math.max(18, H * 0.16 * Math.pow(0.93, i)), { k: 'i', walk: true, ph: t * 4 }); c.beginPath(); c.moveTo(x, y); } }
      c.stroke(); return;
    }
    const min = a.phase === 'minute' || a.phase === 'end', el = min ? clamp((Date.now() - a.last) / A5.MIN, 0, 1) : 0, k = a.phase === 'end' ? 1 : el;
    P.dark += ((a.phase === 'end' ? 1 : min ? 0.25 + 0.7 * k : 0) - P.dark) * Math.min(1, dt * 1.5);
    const g = bedroom(dt, { w0: '#14252a', w1: '#1d3337', pil0: '#b9c6c0', pil1: '#8d9c98', skin: '#c0927b', skin2: '#94685a', bl0: '#35595a', bl1: '#4a7472', bl2: '#4c7371', breath: min ? TAU / 10 * (1 - 0.25 * k) * 1.0 : 0.9, open: a.phase === 'fall' || a.phase === 'zero' || a.phase === 'one' || a.phase === 'ready' ? 0.9 : Math.max(0, 0.75 - k * 1.2), lips: !min, win: { sky0: '#0d1a22', sky1: '#1f3a44', moon: 0.42, tier: 1, lit: 0.0, frame: '#0b1518' } });
    const sz = Math.max(24, H * 0.115), fx = W * 0.56; fence(fx, g.yb(fx) + 4, sz * 0.92, '#6b5a4a', '#8c7863');
    if (a.phase === 'fall') { autoJump(dt, a.n > 3 ? 50 : 0.6); }
    runners(dt, x => g.yb(x) + 2, fx, sz, (j, x, y, h, d) => sheep(W - x, blanket(W - x, 0) + (y - blanket(x, 0)), sz, { flip: true, ph: t * 14 + j.i, walk: !h, air: h > 0.15 ? 1 : 0, rot: h ? -d * 0.35 : 0 }));
    if (!a.gone || (P.black > 0 && P.black < 2)) blackJump(dt, g, fx, sz);
    if (P.dark > 0.01) { c.fillStyle = `rgba(0,0,0,${P.dark})`; c.fillRect(0, 0, W, H); }
  }

  function frame(dt) {
    if (!W) { resize(); if (!W) return; }
    t += dt; hits = [];
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1;
    [null, act1, act2, act3, act4, act5][S().act](dt);
  }
  function hit(x, y) { for (const h of hits) if (Math.hypot(h.x - x, h.y - y) < h.r) return h.id; return null; }
  function reset() { P.jump = []; P.black = 0; P.dive = 0; P.dark = 0; auto = 0; }
  return { init, resize, frame, hit, jump, reset, P, COL, FCOL };
})();
