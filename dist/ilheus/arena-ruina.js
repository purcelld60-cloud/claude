/* ARENA EM RUÍNA (pedido da Andrea, 2026-12-12): "a arena mudando a cada fase do Boss, tipo um lugar mais destruído ou
   bagunçado pelo descontrole e fúria do robô". Vale para as lutas no LUGAR do vilão (Origens e Ilhéus, window.MotorArena).
   Fase 1: o lugar como estava. Fase 2: o chão racha, cai entulho, sucata do robô espalhada, poça de óleo, fumaça subindo,
   uma viga tomba. Fase 3: rachaduras acesas na cor do vilão, fogo em cima do entulho, poste partido soltando faísca, mais
   vigas, brasa subindo, pedaço caindo do alto. Na troca de fase o que é novo DESABA do alto (com poeira no chão).
   Tudo pixel art na grade de 2 px, em degraus, posições fixas por vilão (sorteio com semente do slug), sem escurecer a tela.
   API: ArenaRuina.fundo(ctx, o) depois do cenário e antes dos atores; ArenaRuina.frente(ctx, o) por cima de tudo.
   o = { camera, home, fz, t, cor, slug, meia, lite } (coordenadas da tela da C1: 960x540, chão em y = 440). */
(() => {
  'use strict';
  if (window.ArenaRuina) return;
  const W = 960, FLOOR = 440;
  let c = null;
  const R = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, Math.max(2, Math.round(w / 2) * 2), Math.max(2, Math.round(h / 2) * 2)); };
  const A = (a, fn) => { const o = c.globalAlpha; c.globalAlpha = o * a; try { fn(); } finally { c.globalAlpha = o; } };
  const SOMA = (fn) => { const o = c.globalCompositeOperation; c.globalCompositeOperation = 'lighter'; try { fn(); } finally { c.globalCompositeOperation = o; } };
  const Q = (t, n) => Math.floor(t * n);
  const hsh = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = (k) => 1 - Math.pow(1 - clamp(k, 0, 1), 3);
  function rng(seed) { let s = 0; for (const ch of String(seed)) s = (s * 31 + ch.charCodeAt(0)) | 0; return () => { s = (s + 0x6D2B79F5) | 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }

  // paletas de 4 tons (contorno, corpo, luz, brilho)
  const PAL = {
    concreto: ['#3a3632', '#7a746c', '#a49c90', '#cfc6b6'],
    tijolo: ['#3a1a12', '#8a3a24', '#b45a3a', '#d8875a'],
    metal: ['#1e2226', '#4a525a', '#7a848e', '#c8d2da'],
    madeira: ['#2a1a0e', '#6a4426', '#946238', '#c08a52'],
    ferrugem: ['#2a140a', '#6a3418', '#9a5426', '#c8823e']
  };
  const MATS = ['concreto', 'tijolo', 'metal', 'madeira', 'concreto', 'metal'];

  /* ---------- a lista de estragos de cada vilão (fixa: o mesmo lugar quebra sempre igual) ---------- */
  const cache = new Map();
  function estragos(slug, meia) { const k = slug + '|' + meia; if (cache.has(k)) return cache.get(k);
    const r = rng('ruina|' + slug), L = [], span = meia + 160, X = () => Math.round((r() * 2 - 1) * span);
    const add = (fz, tipo, extra) => L.push({ fz, tipo, x: X(), s: r(), ...extra });
    for (let i = 0; i < 8; i++) add(2, 'racha', { len: 90 + r() * 140 });
    for (let i = 0; i < 6; i++) add(2, 'chamusco', { y: FLOOR - 40 - r() * 110, w: 70 + r() * 90, h: 40 + r() * 60 });
    for (let i = 0; i < 3; i++) add(2, 'oleo', { w: 40 + r() * 50 });
    for (let i = 0; i < 7; i++) add(2, 'entulho', { w: 90 + r() * 80, h: 30 + r() * 30, mat: MATS[Math.floor(r() * MATS.length)], fumaca: i < 2 });
    for (let i = 0; i < 18; i++) add(2, 'sucata', { tipo2: r() < .45 ? 'engrenagem' : r() < .6 ? 'parafuso' : 'placa' });
    for (let i = 0; i < 2; i++) add(2, 'viga', { dir: r() < .5 ? -1 : 1, h: 120 + r() * 60 });
    for (let i = 0; i < 8; i++) add(3, 'racha', { len: 130 + r() * 180, acesa: true });
    for (let i = 0; i < 6; i++) add(3, 'chamusco', { y: FLOOR - 50 - r() * 130, w: 90 + r() * 110, h: 50 + r() * 70 });
    for (let i = 0; i < 7; i++) add(3, 'entulho', { w: 120 + r() * 100, h: 46 + r() * 40, mat: MATS[Math.floor(r() * MATS.length)], fogo: i < 5, fumaca: i >= 4 });
    for (let i = 0; i < 10; i++) add(3, 'sucata', { tipo2: r() < .5 ? 'engrenagem' : 'placa' });
    for (let i = 0; i < 2; i++) add(3, 'viga', { dir: r() < .5 ? -1 : 1, h: 140 + r() * 70 });
    for (let i = 0; i < 2; i++) add(3, 'poste', { dir: r() < .5 ? -1 : 1 });
    for (const e of L) if (e.tipo === 'entulho') e.blocos = monte(e, rng('m|' + slug + '|' + e.x));
    L.sort((a, b) => ordem(a) - ordem(b)); cache.set(k, L); return L; }
  const ordem = (e) => ({ chamusco: 0, racha: 1, oleo: 2, viga: 3, poste: 3, entulho: 4, sucata: 5 })[e.tipo] ?? 6;
  function monte(e, r) { const out = [], n = Math.round(e.w / 5);
    for (let i = 0; i < n; i++) { const dx = (r() * 2 - 1) * e.w / 2, alt = e.h * (1 - Math.pow(dx / (e.w / 2), 2)), bw = 10 + Math.round(r() * 7) * 2, bh = 8 + Math.round(r() * 5) * 2;
      out.push({ dx: Math.round(dx), y: Math.round(alt * (.3 + r() * .7)), bw, bh, tom: r(), rach: r() < .35 }); }
    out.sort((a, b) => b.y - a.y); return out; }

  /* ---------- peças ---------- */
  function entulho(x, e, cair) { const p = PAL[e.mat] || PAL.concreto, y0 = FLOOR - cair;
    A(.35, () => R(x - e.w / 2 - 4, FLOOR - 2, e.w + 8, 4, '#000'));
    for (const b of e.blocos) { const bx = x + b.dx - b.bw / 2, by = y0 - b.y - b.bh;
      R(bx - 2, by - 2, b.bw + 4, b.bh + 4, p[0]); R(bx, by, b.bw, b.bh, b.tom < .5 ? p[1] : p[2]); R(bx, by, b.bw, 2, b.tom < .5 ? p[2] : p[3]); R(bx, by + b.bh - 2, b.bw, 2, p[0]);
      if (b.rach) { R(bx + b.bw / 2, by + 2, 2, b.bh - 4, p[0]); R(bx + b.bw / 2 - 2, by + b.bh / 2, 2, 2, p[0]); }
      if (e.mat === 'tijolo') R(bx + 2, by + b.bh / 2, b.bw - 4, 2, '#5a2a18');
      if (e.mat === 'metal' && b.tom > .7) R(bx + 2, by + 2, 2, 2, p[3]); } }
  function racha(x, e, k, t, cor) { const len = e.len * k, passo = 6; let cx = x - e.len / 2, cy = FLOOR + 4, i = 0;
    for (let d = 0; d < len; d += passo, i++) { const ny = FLOOR + 4 + Math.round(hsh(e.x, i) * 26 / 2) * 2;
      R(cx, Math.min(cy, ny), passo, Math.abs(ny - cy) + 4, '#140e0a'); R(cx, Math.min(cy, ny) + 4, passo, 2, '#3a2e24'); R(cx, Math.min(cy, ny) - 2, passo, 2, '#8a7a66');
      if (hsh(e.x + 3, i) < .28) { const bl = 10 + hsh(i, e.x) * 22; R(cx, ny, 2, bl, '#140e0a'); R(cx + 2, ny + bl - 2, 4, 2, '#140e0a'); }
      if (e.acesa) { const pul = .55 + .45 * Math.sin(t * 5 + i * .7); SOMA(() => A(.9 * pul, () => R(cx, Math.min(cy, ny), passo, 4, cor))); if (i % 4 === 0) SOMA(() => A(.18 * pul, () => R(cx - 4, ny - 10, passo + 8, 12, cor))); }
      cx += passo; cy = ny; } }
  function chamusco(x, e, k) { const rw = e.w * k, rh = e.h * k; if (rw < 4) return;
    for (let yy = -rh / 2; yy < rh / 2; yy += 2) for (let xx = -rw / 2; xx < rw / 2; xx += 2) { const d = (xx * xx) / (rw * rw / 4) + (yy * yy) / (rh * rh / 4); if (d > 1) continue;
      const den = d < .35 ? 1 : d < .7 ? ((xx + yy) / 2) % 2 === 0 : (((xx / 2) % 2 === 0) && ((yy / 2) % 2 === 0)); if (den) A(.58, () => R(x + xx, e.y + yy, 2, 2, d < .35 ? '#0e0806' : '#22140c')); } }
  function oleo(x, e, k, t) { const w = e.w * k; if (w < 6) return; for (let r = 0; r < 4; r++) { const ww = w * (1 - Math.abs(r - 1.5) / 2.2); R(x - ww / 2, FLOOR + 2 + r * 2, ww, 2, r === 0 ? '#2a2234' : '#0e0c12'); }
    const s = Q(t, 3) % 6; R(x - w / 4 + s * 4, FLOOR + 4, 4, 2, '#7a5ac8'); R(x - w / 4 + s * 4 + 4, FLOOR + 4, 2, 2, '#3ac8a8'); }
  function sucata(x, e, cair) { const y = FLOOR - 2 - cair;
    if (e.tipo2 === 'engrenagem') { const r = 6 + Math.round(e.s * 3) * 2; R(x - r, y - r, r * 2, r * 2 - 2, '#1e2226'); R(x - r + 2, y - r + 2, r * 2 - 4, r * 2 - 6, '#7a848e'); R(x - r + 2, y - r + 2, r * 2 - 4, 2, '#c8d2da');
      for (const [dx, dy] of [[-r - 2, -r / 2], [r, -r / 2], [-2, -r - 2]]) R(x + dx, y + dy, 4, 4, '#4a525a'); R(x - 2, y - r / 2 - 2, 4, 4, '#1e2226'); }
    else if (e.tipo2 === 'parafuso') { R(x - 6, y - 4, 12, 4, '#1e2226'); R(x - 4, y - 4, 8, 2, '#a8b0b8'); R(x + 4, y - 6, 4, 6, '#4a525a'); }
    else { R(x - 10, y - 6, 20, 6, '#1e2226'); R(x - 8, y - 6, 16, 4, '#9a5426'); R(x - 8, y - 6, 16, 2, '#c8823e'); R(x - 2, y - 4, 2, 2, '#2a140a'); R(x + 4, y - 4, 2, 2, '#2a140a'); } }
  function viga(x, e, k, t) { const p = PAL.ferrugem, h = e.h, ang = (1 - ease(k)) * 1.2 + .5, d = e.dir; // viga I de aço tombada, apoiada no chão
    const tx = x + d * Math.cos(ang) * h, ty = FLOOR - Math.sin(ang) * h, n = Math.ceil(h / 2);
    A(.3, () => R(Math.min(x, tx) - 8, FLOOR - 2, Math.abs(tx - x) + 16, 4, '#000'));
    for (let i = 0; i <= n; i++) { const q = i / n, px = x + (tx - x) * q, py = FLOOR + (ty - FLOOR) * q; R(px - 8, py - 8, 16, 16, p[0]); }
    for (let i = 0; i <= n; i++) { const q = i / n, px = x + (tx - x) * q, py = FLOOR + (ty - FLOOR) * q; R(px - 6, py - 6, 12, 12, p[1]); R(px - 6, py - 6, 12, 2, p[2]); R(px - 2, py - 2, 4, 4, p[0]); if (i % 9 === 0) R(px - 4, py - 4, 2, 2, p[3]); }
    R(tx - 10, ty - 10, 20, 20, p[0]); R(tx - 8, ty - 8, 16, 16, p[1]); R(tx - 8, ty - 8, 16, 2, p[3]); for (let i = 0; i < 3; i++) R(tx - 8 + i * 6, ty + 6 + (i % 2) * 4, 2, 6, p[0]); // ponta retorcida
    if (Q(t, 8) % 13 === 0) SOMA(() => { R(tx - 2, ty - 12, 4, 4, '#fff6c0'); R(tx + 6, ty - 16, 2, 2, '#ffd24a'); R(tx - 8, ty - 8, 2, 2, '#ffd24a'); }); }
  function poste(x, e, k, t) { const d = e.dir, base = 90, top = FLOOR - base;
    R(x - 6, top, 12, base, '#2a2420'); R(x - 4, top, 8, base, '#5a524a'); R(x - 4, top, 2, base, '#7a7068'); for (let i = 0; i < 3; i++) R(x - 6 + (i % 2) * 6, top + 2 + i * 4, 4, 2, '#1a1410'); // a quebra em degrau
    const L = 120 * ease(k); for (let i = 0; i < L; i += 4) { const px = x + d * i * .86, py = top - i * .5 + (i / L) * (i / L) * 60 * (1 - ease(k)); R(px - 4, py - 4, 8, 6, '#2a2420'); R(px - 2, py - 4, 4, 4, '#5a524a'); }
    const ex = x + d * L * .86, ey = top - L * .5; // fio caído balançando, faísca na ponta
    const bal = Math.round(Math.sin(t * 2.2 + e.x) * 3); for (let i = 0; i < 14; i++) { const q = i / 13; R(ex + d * (q * 30 + bal * q), ey + q * q * 70, 2, 2, '#14100c'); }
    const fx = ex + d * (30 + bal), fy = ey + 70; if ((Q(t, 10) + Math.round(e.s * 9)) % 7 < 2) SOMA(() => { R(fx - 2, fy - 2, 4, 4, '#ffffff'); for (let i = 0; i < 5; i++) R(fx + (hsh(Q(t, 10), i) - .5) * 26, fy + (hsh(i, Q(t, 10)) - .3) * 20, 2, 2, i % 2 ? '#8ae8ff' : '#fff6a0'); A(.18, () => R(fx - 14, fy - 14, 28, 28, '#8ae8ff')); }); }
  function fogo(x, w, y, t, k, lite) { const n = Math.max(2, Math.round(w / 10)), f = Q(t, 12);
    SOMA(() => { A(.14 + .05 * Math.sin(t * 9), () => R(x - w / 2 - 24, y - 90, w + 48, 100, '#ff7a2a')); A(.08, () => R(x - w / 2 - 50, y - 130, w + 100, 150, '#ff5a1a')); });
    for (let i = 0; i < n; i++) { const cx = x - w / 2 + (i + .5) * (w / n), alt = (34 + hsh(i, f) * 40) * k * (lite ? .8 : 1);
      const lg = 12 + Math.round(hsh(i, 5) * 3) * 2, chama = (hh, ww, col) => { R(cx - ww / 2, y - hh * .62, ww, hh * .62, col); R(cx - ww / 2 + 2, y - hh * .86, ww - 4, hh * .26, col); R(cx - 2 + (hsh(i, f + 3) < .5 ? -2 : 2), y - hh, 4, hh * .16, col); };
      chama(alt, lg, '#c8321a'); chama(alt * .8, lg - 4, '#ff6a1a'); chama(alt * .56, lg - 8 > 4 ? lg - 8 : 6, '#ffa83a'); R(cx - 2, y - alt * .3, 4, alt * .3, '#ffe27a');
      if (hsh(f, i) < .3) R(cx - 1 + (hsh(i, f + 1) - .5) * 8, y - alt - 6 - hsh(f + 2, i) * 10, 2, 2, '#ffb84a'); } }
  function fumaca(x, y, t, n, alto) { for (let i = 0; i < n; i++) { const q = (t * .2 + i / n) % 1, s = Math.round((16 + q * 48) / 2) * 2, dx = Math.sin(q * 5 + i + x) * 12 + q * 34;
    A(.6 * (1 - q), () => { const X0 = x + dx, Y0 = y - q * alto, col = i % 2 ? '#3a3634' : '#56504a'; R(X0 - s / 2, Y0 - s / 4, s, s / 2, col); R(X0 - s / 4, Y0 - s / 2, s / 2, s, col); R(X0 - s / 4, Y0 - s / 2, s / 2, 2, '#6a645c'); }); } }

  /* ---------- estado da troca de fase (o novo desaba do alto) ---------- */
  const st = { slug: null, fz: 1, tc: -9, t: 0 };
  function sync(o) { const fz = clamp(o.fz | 0 || 1, 1, 3); if (st.slug !== o.slug || fz < st.fz) { st.slug = o.slug; st.fz = fz; st.tc = -9; } else if (fz > st.fz) { st.fz = fz; st.tc = o.t; } st.t = o.t; return fz; }
  const kQueda = (e, t) => (e.fz === st.fz && st.tc > -9 ? clamp((t - st.tc) / .7, 0, 1) : 1);

  function fundo(ctx, o) { if (!ctx || !o) return; const fz = sync(o); if (fz < 2) return; c = ctx; const t = o.t, cor = o.cor || '#ffd24a', L = estragos(o.slug || 'x', o.meia || 430);
    c.save(); c.imageSmoothingEnabled = false;
    try {
      for (const e of L) { if (e.fz > fz) continue; const x = Math.round(o.home + e.x - o.camera); if (x < -260 || x > W + 260) continue; const k = kQueda(e, t), cair = (1 - ease(k)) * 460;
        if (e.tipo === 'racha') racha(x, e, ease(k), t, cor);
        else if (e.tipo === 'chamusco') chamusco(x, e, ease(k));
        else if (e.tipo === 'oleo') oleo(x, e, ease(k), t);
        else if (e.tipo === 'viga') viga(x, e, k, t);
        else if (e.tipo === 'poste') poste(x, e, k, t);
        else if (e.tipo === 'entulho') { entulho(x, e, cair); if (k >= 1) { if (e.fogo) fogo(x, e.w * .7, FLOOR - e.h * .6, t, 1, o.lite); if (e.fumaca || e.fogo) fumaca(x, FLOOR - e.h, t + e.s * 9, o.lite ? 4 : 8, e.fogo ? 380 : 300); } }
        else if (e.tipo === 'sucata') sucata(x, e, cair); }
      // fase 3: luz de alarme na cor do vilão pulsando por cima (soma, não escurece)
      if (fz >= 3) { const a = .05 + .04 * Math.max(0, Math.sin(t * 4)); SOMA(() => A(a, () => { for (let y = 0; y < FLOOR; y += 4) A(1 - y / FLOOR, () => R(0, y, W, 4, cor)); })); }
    } finally { c.restore(); } }

  function frente(ctx, o) { if (!ctx || !o) return; const fz = sync(o); c = ctx; const t = o.t, cor = o.cor || '#ffd24a'; c.save(); c.imageSmoothingEnabled = false;
    try {
      // a troca de fase: pedaços caem do alto e a poeira sobe do chão
      const dq = t - st.tc; if (st.tc > -9 && dq >= 0 && dq < 1.6) { const n = o.lite ? 10 : 22;
        for (let i = 0; i < n; i++) { const t0 = hsh(i, st.fz) * .5, q = clamp((dq - t0) / .7, 0, 1); if (q <= 0 || q >= 1) continue; const x = hsh(st.fz, i) * W, y = -20 + q * q * (FLOOR + 20), s = 4 + Math.round(hsh(i, 7) * 4) * 2, p = PAL[MATS[i % MATS.length]];
          R(x - s / 2 - 2, y - s / 2 - 2, s + 4, s + 4, p[0]); R(x - s / 2, y - s / 2, s, s, p[1]); R(x - s / 2, y - s / 2, s, 2, p[3]); }
        if (dq > .55) { const q = clamp((dq - .55) / 1, 0, 1); for (let i = 0; i < (o.lite ? 8 : 18); i++) { const x = (i + .5) * (W / (o.lite ? 8 : 18)) + Math.sin(i * 3.1) * 20, s = Math.round((14 + q * 46 * (.6 + hsh(i, 3) * .6)) / 2) * 2;
          A(.5 * (1 - q), () => R(x - s / 2, FLOOR - s * .6 - q * 30, s, s * .7, i % 2 ? '#8a7a62' : '#a8987a')); } } }
      if (fz < 2) return;
      // poeira e cinza no ar (fase 2), brasa subindo (fase 3)
      const n = (o.lite ? 6 : 14) * (fz - 1);
      for (let i = 0; i < n; i++) { const q = (t * (.05 + hsh(i, 1) * .06) + hsh(i, 2)) % 1, x = ((hsh(i, 3) * W + Math.sin(t * .7 + i) * 30 - o.camera * .15) % W + W) % W, y = FLOOR - q * 420;
        if (fz >= 3 && i % 2 === 0) SOMA(() => A(.85 * (1 - q), () => R(x, y, 2, 2, i % 4 ? '#ff9a2a' : cor)));
        else A(.4 * (1 - q), () => R(x, FLOOR - ((1 - q) * 420), 2, 2, '#b8ac98')); }
      // fase 3: de vez em quando um pedaço se solta do alto e bate no chão
      if (fz >= 3 && !o.lite) { const ciclo = 2.6, j = Math.floor(t / ciclo), q = (t % ciclo) / .8; if (q < 1) { const x = 80 + hsh(j, 9) * (W - 160), y = -10 + q * q * (FLOOR + 10); R(x - 6, y - 6, 12, 12, '#3a3632'); R(x - 4, y - 4, 8, 8, '#7a746c'); R(x - 4, y - 4, 8, 2, '#cfc6b6'); }
        else if (q < 1.6) { const x = 80 + hsh(j, 9) * (W - 160), k = (q - 1) / .6; for (let i = 0; i < 5; i++) A(.5 * (1 - k), () => R(x - 20 + i * 10, FLOOR - 4 - k * 18 - (i % 2) * 6, 6, 6, '#a8987a')); } }
    } finally { c.restore(); } }

  window.ArenaRuina = Object.freeze({ fundo, frente, _estado: () => ({ ...st }) });
})();
