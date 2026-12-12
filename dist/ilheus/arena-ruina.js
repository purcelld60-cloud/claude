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
    for (let i = 0; i < 6; i++) add(2, 'chamusco', { y: FLOOR + 10 + r() * 30, w: 80 + r() * 90, h: 12 + r() * 10 }); // queimado no CHÃO (no ar ficava mancha flutuando no céu)
    for (let i = 0; i < 3; i++) add(2, 'oleo', { w: 40 + r() * 50 });
    for (let i = 0; i < 2; i++) add(2, 'entulho', { w: 70 + r() * 60, h: 24 + r() * 20, mat: MATS[Math.floor(r() * MATS.length)], fumaca: i < 1 }); // pouco entulho: o fundo conta o desastre do lugar (ArenaEventos)
    for (let i = 0; i < 4; i++) add(2, 'sucata', { tipo2: r() < .45 ? 'engrenagem' : r() < .6 ? 'parafuso' : 'placa' });
    for (let i = 0; i < 1; i++) add(2, 'viga', { dir: r() < .5 ? -1 : 1, h: 120 + r() * 60 });
    for (let i = 0; i < 8; i++) add(3, 'racha', { len: 130 + r() * 180, acesa: true });
    for (let i = 0; i < 6; i++) add(3, 'chamusco', { y: FLOOR + 12 + r() * 34, w: 100 + r() * 110, h: 14 + r() * 12 });
    for (let i = 0; i < 2; i++) add(3, 'entulho', { w: 80 + r() * 70, h: 30 + r() * 26, mat: MATS[Math.floor(r() * MATS.length)], fogo: i < 2, fumaca: i >= 1 });
    for (let i = 0; i < 3; i++) add(3, 'sucata', { tipo2: r() < .5 ? 'engrenagem' : 'placa' });
    for (let i = 0; i < 1; i++) add(3, 'viga', { dir: r() < .5 ? -1 : 1, h: 140 + r() * 70 });
    for (let i = 0; i < 1; i++) add(3, 'poste', { dir: r() < .5 ? -1 : 1 });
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
  // fumaça em tufos de pixel: três bolotas em degraus (sombra embaixo, luz em cima), cresce, clareia e some em degraus de alfa
  function bolota(x, y, r, cs, cl, cd) { for (let yy = -r; yy <= r; yy += 2) { const w = Math.round(Math.sqrt(Math.max(0, r * r - yy * yy)) / 2) * 2; if (w < 2) continue; R(x - w, y + yy, w * 2, 2, yy > r * .35 ? cd : yy < -r * .45 ? cl : cs); } }
  function fumaca(x, y, t, n, alto) { for (let i = 0; i < n; i++) { const q = (t * .2 + i / n) % 1, r = Math.round((6 + q * 16) / 2) * 2, dx = Math.round((Math.sin(q * 5 + i + x) * 10 + q * 30) / 2) * 2;
    const a = Math.ceil((1 - q) * 4) / 4 * .55, X0 = x + dx, Y0 = y - q * alto, quente = q < .25, cs = quente ? '#4a3a32' : i % 2 ? '#5a544e' : '#6a645c', cl = quente ? '#6a5040' : '#8a847a', cd = '#3a3634';
    A(a, () => { bolota(X0, Y0, r, cs, cl, cd); bolota(X0 - r * .8, Y0 + r * .3, Math.round(r * .7 / 2) * 2, cs, cl, cd); bolota(X0 + r * .7, Y0 + r * .25, Math.round(r * .6 / 2) * 2, cs, cl, cd); }); } }

  /* ---------- estado da troca de fase (o novo desaba do alto) ---------- */
  const st = { slug: null, fz: 1, tc: -9, t: 0 };
  function sync(o) { const fz = clamp(o.fz | 0 || 1, 1, 3); if (st.slug !== o.slug || fz < st.fz) { st.slug = o.slug; st.fz = fz; st.tc = -9; } else if (fz > st.fz) { st.fz = fz; st.tc = o.t; } st.t = o.t; return fz; }
  const kQueda = (e, t) => (e.fz === st.fz && st.tc > -9 ? clamp((t - st.tc) / .7, 0, 1) : 1);

  /* SÓ NO FUNDO (pedido 2026-12-12: "o cenário destruído ... ocorre apenas no fundo da batalha sem atrapalhar a luta
     na primeira camada"): tudo é desenhado numa tela à parte, empurrado para trás (base 44 px acima do chão da luta,
     parallax 0,8, névoa fria por cima) e colado ANTES dos atores. Nada de rachadura/óleo/queimado no chão da luta
     (confundiria com o aviso de golpe) e nada cai ou passa na frente do herói e do chefe. */
  const RECUO = 44, PAR = .8;
  let tela = null, tc2 = null, tela2 = null;
  function fundo(ctx, o) { if (!ctx || !o) return; const fz = sync(o), EV = o.arena && window.ArenaEventos; if (!EV && fz < 2 && !(st.tc > -9 && o.t - st.tc < 1.6)) return; const t = o.t, cor = o.cor || '#ffd24a', L = estragos(o.slug || 'x', o.meia || 430);
    if (!tela) { tela = document.createElement('canvas'); tela.width = W; tela.height = FLOOR + 4; tc2 = tela.getContext('2d'); }
    c = tc2; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, FLOOR + 4); c.imageSmoothingEnabled = false;
    const sx = (wx) => Math.round((W / 2 + (wx - o.camera - W / 2) * PAR) / 2) * 2; let salvo = false;
    try {
      // o acontecimento do lugar (prédio caindo, tubarão, jacaré, mata pegando fogo...) fica mais ao fundo que o entulho
      for (const e of L) { if (e.fz > fz) continue; if (e.tipo === 'racha' || e.tipo === 'oleo' || e.tipo === 'chamusco') continue; const x = sx(o.home + e.x); if (x < -260 || x > W + 260) continue; const k = kQueda(e, t), cair = e.tipo === 'viga' ? (1 - ease(k)) * 460 : 0; // só a viga desaba; o resto já está lá (sem chuva de coisas caindo)
        if (e.tipo === 'viga') viga(x, e, k, t);
        else if (e.tipo === 'poste') poste(x, e, k, t);
        else if (e.tipo === 'entulho') { entulho(x, e, cair); if (k >= 1) { if (e.fogo) fogo(x, e.w * .7, FLOOR - e.h * .6, t, 1, o.lite); if (e.fumaca || e.fogo) fumaca(x, FLOOR - e.h, t + e.s * 9, o.lite ? 2 : 3, e.fogo ? 260 : 200); } }
        else if (e.tipo === 'sucata') sucata(x, e, cair); }
      // poeira e cinza (fase 2), brasa (fase 3): também só no fundo
      if (fz >= 2) { const n = (o.lite ? 2 : 4) * (fz - 1);
        for (let i = 0; i < n; i++) { const q = (t * (.05 + hsh(i, 1) * .06) + hsh(i, 2)) % 1, x = ((hsh(i, 3) * W + Math.sin(t * .7 + i) * 30 - o.camera * .15) % W + W) % W, y = FLOOR - q * 380;
          if (fz >= 3 && i % 2 === 0) SOMA(() => A(.8 * (1 - q), () => R(x, y, 2, 2, i % 4 ? '#ff9a2a' : cor))); else A(.4 * (1 - q), () => R(x, FLOOR - ((1 - q) * 380), 2, 2, '#b8ac98')); } }
      // na troca de fase os pedaços novos desabam lá atrás, com poeira no pé
      const dq = t - st.tc; if (st.tc > -9 && dq > .55 && dq < 1.6) { const q = clamp((dq - .55) / 1, 0, 1); for (let i = 0; i < (o.lite ? 3 : 5); i++) { const x = (i + .5) * (W / (o.lite ? 3 : 5)) + Math.sin(i * 3.1) * 20, r = Math.round((8 + q * 20 * (.6 + hsh(i, 3) * .6)) / 2) * 2;
        A(.45 * (1 - q), () => bolota(x, FLOOR - r - q * 24, r, '#a8987a', '#c8b89a', '#8a7a62')); } }
      // névoa fria por cima de tudo que foi desenhado: fica claramente ATRÁS da luta
      c.globalCompositeOperation = 'source-atop'; c.globalAlpha = .26; c.fillStyle = '#8a98aa'; c.fillRect(0, 0, W, FLOOR + 4);
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      // o acontecimento do lugar (prédio caindo, tubarão, jacaré, mata pegando fogo...) fica ATRÁS do entulho, com névoa mais leve para ser lido
      if (EV) { if (!tela2) { tela2 = document.createElement('canvas'); tela2.width = W; tela2.height = FLOOR + 4; } const c2 = tela2.getContext('2d'); c2.setTransform(1, 0, 0, 1, 0, 0); c2.globalAlpha = 1; c2.globalCompositeOperation = 'source-over'; c2.clearRect(0, 0, W, FLOOR + 4); c2.imageSmoothingEnabled = false;
        EV.desenhar(c2, { arena: o.arena, fz, t, dq: st.tc > -9 ? t - st.tc : 99, sx, home: o.home, camera: o.camera, lite: o.lite, cor });
        c2.globalCompositeOperation = 'source-atop'; c2.globalAlpha = .1; c2.fillStyle = '#8a98aa'; c2.fillRect(0, 0, W, FLOOR + 4); c2.globalAlpha = 1; c2.globalCompositeOperation = 'source-over';
        c.globalCompositeOperation = 'destination-over'; c.drawImage(tela2, 0, 0); c.globalCompositeOperation = 'source-over'; }
      ctx.save(); salvo = true; ctx.imageSmoothingEnabled = false; ctx.drawImage(tela, 0, -RECUO);
      // fase 3: luz de alarme na cor do vilão no céu do fundo (soma, não escurece; para antes do chão da luta)
      if (fz >= 3) { const a = .04 + .03 * Math.max(0, Math.sin(t * 4)); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = cor; for (let y = 0; y < FLOOR - RECUO; y += 4) { ctx.globalAlpha = a * (1 - y / FLOOR); ctx.fillRect(0, y, W, 4); } }
      ctx.restore(); salvo = false;
    } catch (x) { if (salvo) ctx.restore(); } }
  // a frente não desenha mais nada por cima da luta (fica só para compatibilidade com quem chama)
  function frente(ctx, o) { if (ctx && o) sync(o); }

  /* ---------- PALCO (skill arte-padrao-c1): torcida atrás da cerca, refletor em cada mourão com feixe em degraus
     na cor do vilão (luz só de fonte visível), poça de luz no chão onde o feixe bate, placa do lugar; piora por fase
     (refletor falha na 2, um quebra soltando faísca na 3, metade da torcida foge, vinheta leve nas bordas).
     o = { camera, home, fz, t, cor, slug, arena, b:[esq, dir] (relativos ao centro), lite, placa:[texto, cor] } */
  const PUBLICO = {
    rodoviaria: ['c3n_motorista', 'c3n_turista', 'c3n_baleira', 'c3n_bilheteiro', 'c3n_crianca', 'c3n_morador'], orla: ['c3n_sorveteiro', 'c3n_turista', 'c3n_voleibol', 'c3n_salva', 'c3n_crianca', 'c3n_morador'],
    ponte: ['c3n_guarda_ponte', 'c3n_taxista', 'c3n_morador', 'c3n_jornalista', 'c3n_trabalhador', 'c3n_fotografo'], centro: ['c3n_livreiro', 'c3n_guia', 'c3n_beata', 'c3n_fotografo', 'c3n_turista', 'c3n_morador'],
    jorgeamado: ['c3n_livreiro', 'c3n_guia', 'c3n_turista', 'c3n_garcom', 'c3n_jornalista', 'c3n_morador'], feira: ['c3n_peixeira', 'c3n_farinheiro', 'c3i_ambulante', 'c3n_catador', 'c3n_lavadeira', 'c3n_morador'],
    porto: ['c3n_estivador', 'c3n_marinheiro', 'c3n_trabalhador', 'c3n_vigia', 'c3n_mecanico', 'c3n_estivador'], farol: ['c3n_marinheiro', 'c3n_canoeiro', 'c3n_vigia', 'c3n_turista', 'c3n_morador', 'c3n_fotografo'],
    mansao: ['c3n_garcom', 'c3n_dj', 'c3n_turista', 'c3n_salva', 'c3n_fotografo', 'c3n_jornalista'], olivenca: ['c3n_tupinamba', 'c3n_voleibol', 'c3n_salva', 'c3n_sorveteiro', 'c3n_crianca', 'c3n_turista'],
    lagoa: ['c3n_mateiro', 'c3n_tupinamba', 'c3n_canoeiro', 'c3n_lavadeira', 'c3n_morador', 'c3n_crianca'], rio: ['c3n_canoeiro', 'c3n_lavadeira', 'c3n_mateiro', 'c3n_marinheiro', 'c3n_morador', 'c3n_catador'],
    mangue: ['c3n_catador', 'c3n_canoeiro', 'c3n_mateiro', 'c3n_lavadeira', 'c3n_morador', 'c3n_crianca'], fazenda: ['c3n_trabalhador', 'c3n_farinheiro', 'c3n_mateiro', 'c3n_zefa', 'c3n_trabalhador', 'c3n_morador'],
    cabruca: ['c3n_mateiro', 'c3n_trabalhador', 'c3n_tupinamba', 'c3n_coveiro', 'c3n_mateiro', 'c3n_morador'], vila: ['c3n_peixeira', 'c3n_canoeiro', 'c3n_marinheiro', 'c3n_crianca', 'c3n_lavadeira', 'c3n_morador'],
    bar: ['c3n_garcom', 'c3n_dj', 'c3n_jornalista', 'c3n_taxista', 'c3n_morador', 'c3n_mecanico'], palacio: ['c3n_jornalista', 'c3n_fotografo', 'c3n_beata', 'c3n_padre', 'c3n_morador', 'c3n_vigia'],
    aeroporto: ['c3n_turista', 'c3n_taxista', 'c3n_motorista', 'c3n_vigia', 'c3n_jornalista', 'c3n_mecanico'], cassino: ['c3n_crupie', 'c3i_mafioso', 'c3n_garcom', 'c3i_seguranca', 'c3n_turista', 'c3i_mafioso'],
    armazem: ['c3i_capanga', 'c3i_operario', 'c3i_capanga2', 'c3i_operario', 'c3i_seguranca', 'c3i_capanga'], fabrica: ['c3i_soldado', 'c3i_operario', 'c3i_soldado', 'c3i_capanga2', 'c3i_soldado', 'c3i_operario'],
    laboratorio: ['c3i_laboratorista', 'c3i_seguranca', 'c3i_laboratorista', 'c3i_soldado', 'c3i_laboratorista', 'c3i_seguranca'], iate: ['c3i_mafioso', 'c3i_seguranca', 'c3n_garcom', 'c3i_mafioso', 'c3n_dj', 'c3i_seguranca'],
    torre: ['c3i_soldado', 'c3i_seguranca', 'c3i_soldado', 'c3i_mafioso', 'c3i_soldado', 'c3i_seguranca']
  };
  const GRITO_POVO = ['BATE NELE!', 'VAI, DA ROÇA!', 'EITA!', 'UHUU!', 'CORRE!', 'PEGA ELE!'], GRITO_FIRMA = ['ACABA COM ELE!', 'É DA FIRMA!', 'PEGA!', 'SEGURA!', 'VAI, CHEFE!', 'HAHA!'];
  const txtPx = (s, x, y, col) => { const f = window.CampanhaCamadas?.kit?.pxText; if (f) return f(c, s, x, y, col, {}); c.save(); c.font = 'bold 8px monospace'; c.textAlign = 'center'; c.textBaseline = 'top'; c.fillStyle = col; c.fillText(s, Math.round(x), Math.round(y)); c.restore(); };
  function torcida(o, fz) { const L = PUBLICO[o.arena]; if (!L || !window.Art?.drawCharacter) return; const firma = L.filter((s) => s.startsWith('c3i_')).length >= 3, n = o.lite ? 4 : 6;
    for (let i = 0; i < n; i++) { const lado = i % 2 ? 1 : -1, ordem = Math.floor(i / 2), borda = lado > 0 ? o.b[1] : o.b[0], wx = o.home + borda + lado * (46 + ordem * 44), x = wx - o.camera;
      if (x < -60 || x > W + 60) continue; if (fz >= 3 && ordem >= 1 && !firma) continue; // na última fase o povo foge (os da Firma ficam)
      const pula = fz >= 2 ? Math.abs(Math.sin(o.t * 7 + i * 1.7)) * 6 : Math.abs(Math.sin(o.t * 2 + i)) * 2;
      c.save(); c.translate(Math.round(x), Math.round(FLOOR - 4 - pula)); c.scale(.8, .8);
      try { window.Art.drawCharacter(c, L[i % L.length], 0, 0, { facing: -lado, frame: o.t + i, attack: fz >= 2 && Q(o.t + i, 2) % 3 === 0, attackProgress: .5, grounded: true }); } catch (e) {} c.restore();
      if (Q(o.t * .45 + i * .37, 1) % 4 === 0) { const s = (firma ? GRITO_FIRMA : GRITO_POVO)[(i + Q(o.t * .45, 1)) % 6], w = s.length * 6 + 12, y = FLOOR - 96 - pula;
        R(x - w / 2 - 2, y - 2, w + 4, 16, '#1a1420'); R(x - w / 2, y, w, 12, '#f8f0d8'); R(x - 2, y + 12, 4, 4, '#f8f0d8'); txtPx(s, x, y + 2, '#3a2410'); } } }
  function refletor(x, lado, o, fz, i) { const top = FLOOR - 114, nt = clamp(window.DayTime?.state?.()?.night ?? 0, 0, 1), forte = .5 + nt * 1.1, hx = x - lado * 4, hy = top - 34, cor = o.cor;
    // braço e cabeça do refletor (a fonte da luz, visível)
    R(x - 2, top - 30, 4, 18, '#1a1612'); R(hx - 14, hy - 8, 28, 18, '#1a1612'); R(hx - 12, hy - 6, 24, 14, '#3a3a42'); R(hx - 12, hy - 6, 24, 2, '#7a7a82'); R(hx - 12, hy + 6, 24, 2, '#22222a'); R(hx - 4, hy + 10, 8, 4, '#1a1612');
    const quebrado = fz >= 3 && i === 0, pisca = fz >= 2 && hsh(Q(o.t, 7), i + 3) < (fz >= 3 ? .16 : .08), on = !quebrado && !pisca;
    R(hx + lado * 10 - 3, hy - 4, 6, 10, on ? '#fff6d0' : '#3a2a1a'); if (on) SOMA(() => A(.35, () => R(hx + lado * 10 - 10, hy - 10, 20, 22, cor)));
    if (quebrado) { if (hsh(Q(o.t, 10), 5) < .5) SOMA(() => { for (let k = 0; k < 4; k++) R(hx + lado * 8 + (hsh(k, Q(o.t, 10)) - .5) * 14, hy + 4 + hsh(Q(o.t, 10), k) * 20, 2, 2, k % 2 ? '#fff2a0' : '#ffb03a'); }); return; }
    if (!on) return;
    // feixe em fileiras de 2 px, varrendo devagar até o chão; poça de luz onde bate; poeira dentro
    const meia = Math.abs(o.b[1] - o.b[0]) / 2, alvo = x + lado * (meia * .55 + Math.sin(o.t * .5 + i * 2.1) * meia * .35), y0 = hy + 4, dy = FLOOR - y0;
    SOMA(() => { for (let y = 0; y <= dy; y += 2) { const k = y / dy, cx = hx + lado * 6 + (alvo - hx - lado * 6) * k, w = 4 + k * 70; A((.09 + .08 * (1 - k)) * forte, () => R(cx - w / 2, y0 + y, w, 2, cor)); }
      for (let r = 0; r < 4; r++) { const w = 120 - r * 26; A((.07 + r * .03) * forte, () => R(alvo - w / 2, FLOOR - 2 + r * 2 - 4, w, 4, cor)); }
      if (!o.lite) for (let k = 0; k < 6; k++) { const q = (o.t * .15 + hsh(k, i)) % 1, cx = hx + (alvo - hx) * q + (hsh(k, 9) - .5) * 30 * q, cy = y0 + dy * q; A(.5, () => R(cx, cy, 2, 2, '#fff6d0')); } }); }
  function palco(ctx, o) { if (!ctx || !o || !o.b) return; c = ctx; const fz = clamp(o.fz | 0 || 1, 1, 3); c.save(); c.imageSmoothingEnabled = false;
    try { torcida(o, fz);
      [o.b[0], o.b[1]].forEach((bb, i) => { const x = Math.round((o.home + bb - o.camera) / 2) * 2; if (x > -900 && x < W + 900) refletor(x, i ? -1 : 1, o, fz, i); });
      if (fz >= 2) { const a = fz >= 3 ? .2 : .1; for (let k = 0; k < 4; k++) A(a * (1 - k / 4), () => { R(0, 0, 12 + k * 12, FLOOR + 100, '#0a0810'); R(W - 12 - k * 12, 0, 12 + k * 12, FLOOR + 100, '#0a0810'); }); }
    } finally { c.restore(); } }
  // placa do lugar pendurada no mourão da esquerda (chamada depois da cerca)
  function placaLugar(ctx, o) { if (!ctx || !o?.placa || !o.b) return; c = ctx; const x = Math.round((o.home + o.b[0] - o.camera) / 2) * 2; if (x < -200 || x > W + 200) return; const s = o.placa[0], w = s.length * 6 + 20, y = FLOOR - 176, sx = x + w / 2 - 12, bal = Math.round(Math.sin(o.t * 1.3) * 1);
    c.save(); c.imageSmoothingEnabled = false; R(sx - w / 2 + 8, y - 26 + bal, 2, 26, '#5a5046'); R(sx + w / 2 - 10, y - 26 + bal, 2, 26, '#5a5046'); R(x - 3, y - 32, 6, FLOOR - 114 - (y - 32), '#1a1612'); R(x - 1, y - 30, 2, FLOOR - 116 - (y - 30), '#5a5046'); R(x - 2, y - 30, w - 4, 4, '#1a1612'); R(x - 2, y - 30, w - 4, 2, '#5a5046'); R(x - 6, y - 36, 12, 6, '#1a1612'); /* mastro preso no mourão: nada flutua */
    R(sx - w / 2 - 2, y - 2 + bal, w + 4, 20, '#1a1420'); R(sx - w / 2, y + bal, w, 16, o.placa[1] || '#2a4a6a'); R(sx - w / 2, y + bal, w, 2, 'rgba(255,255,255,.25)'); R(sx - w / 2, y + 14 + bal, w, 2, 'rgba(0,0,0,.3)');
    txtPx(s, sx, y + 4 + bal, '#fff4c0'); c.restore(); }

  window.ArenaRuina = Object.freeze({ fundo, frente, palco, placaLugar, _estado: () => ({ ...st }) });
})();
