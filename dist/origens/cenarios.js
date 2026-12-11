/* Campanhas secretas · cenários 90 a 110 (arte 482x270 escalada 2x, chão em y=220, 2400 px de arte de largura).
   1989: oficina do Pontal, Itabuna à noite, ferro-velho, subestação, hospital, porto, fábrica Dourado Robótica,
   fazenda de cacau, laboratório Consciência e a oficina em chamas.
   Hoje: a cela da Firma, a cidade-máquina Nova Dourado, a fábrica de clones, o trem magnético, a usina dos mil motores,
   Ilhéus ocupada, a Torre Aurora e o Núcleo. E a volta a 1989 (108 a 110).
   Tudo em pixel: tijolo, chapa rebitada, cano com flange, viga treliçada, tubo de TV, neon, engrenagem que gira em
   passos, esteira, faísca, fogo e fumaça. Camadas com parallax e um primeiro plano escuro (frente) por cima do herói. */
(() => {
  'use strict';
  if (window.OrigensCenarios || !window.CampanhaCenarios?.arte || !window.IlheusLugaresA?.K) return;
  const CC = window.CampanhaCenarios, A = CC.arte, K = window.IlheusLugaresA.K;
  const { R, mk, hash, sky, vis, night, lightAdd, pick, shadeHex } = A;
  const LW = 482, LH = 270, W = 2400, TAU = Math.PI * 2;
  const pxt = (c, s, x, y, col, o) => window.CampanhaCamadas?.kit?.pxText?.(c, s, x, y, col, o);
  const ell = (c, x, y, rx, ry, col) => { c.fillStyle = col; c.beginPath(); const X = Math.round(x), Y = Math.round(y); rx = Math.max(.5, rx); ry = Math.max(.5, ry); for (let j = -Math.ceil(ry); j < ry; j++) { const v = (j + .5) / ry; if (v * v > 1) continue; const hw = Math.round(rx * Math.sqrt(1 - v * v)); if (hw > 0) c.rect(X - hw, Y + j, hw * 2, 1); } c.fill(); };
  const lin = (c, x0, y0, x1, y1, col, w = 1) => { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) + 1; c.fillStyle = col; for (let i = 0; i <= n; i++) c.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), w, w); };
  const caida = (c, x0, y0, x1, y1, sag, col) => { let px0 = x0, py0 = y0; for (let i = 1; i <= 12; i++) { const u = i / 12, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * sag; lin(c, px0, py0, x, y, col); px0 = x; py0 = y; } };
  const glow = (c, x, y, r, rgb, a = .4) => { c.save(); c.globalCompositeOperation = 'lighter'; for (let k = 3; k >= 1; k--) ell(c, x, y, r * k / 3, r * k / 3, `rgba(${rgb},${(a / 3).toFixed(3)})`); c.restore(); };
  const sh = (col, k) => shadeHex(col, k);

  /* ---------- texturas e peças ---------- */
  function ruido(c, x, y, w, h, cores, dens = .08, sd = 0) { const n = Math.floor(w * h * dens); for (let i = 0; i < n; i++) R(c, x + Math.floor(hash(i * 1.7 + sd) * w), y + Math.floor(hash(i * 2.3 + sd + 9) * h), 1, 1, cores[i % cores.length]); }
  function tijolos(c, x, y, w, h, base, sd = 0) { R(c, x, y, w, h, sh(base, .7)); for (let j = 0; j < h; j += 5) { const off = (j / 5) % 2 ? 6 : 0; for (let i = -off; i < w; i += 12) { const bx = Math.max(x, x + i), bw = Math.min(11, x + i + 11 - bx, x + w - bx); if (bw <= 0) continue; const k = .86 + hash(i * .3 + j + sd) * .26; R(c, bx, y + j, bw, 4, sh(base, k)); R(c, bx, y + j, bw, 1, sh(base, k * 1.12)); if (hash(i + j * 3 + sd) > .9) R(c, bx + 2, y + j + 1, 3, 2, sh(base, .62)); } } }
  function reboco(c, x, y, w, h, base, sd = 0) { R(c, x, y, w, h, base); ruido(c, x, y, w, h, [sh(base, .9), sh(base, 1.08), sh(base, .82)], .14, sd); for (let i = 0; i < w / 40; i++) { const mx = x + hash(i + sd) * w, mh = 6 + hash(i + sd + 3) * 30; R(c, mx, y + h - mh, 2 + hash(i) * 4, mh, 'rgba(40,30,20,.12)'); } }
  function chapa(c, x, y, w, h, cor, o = {}) { R(c, x - 1, y - 1, w + 2, h + 2, sh(cor, .35)); R(c, x, y, w, h, cor); R(c, x, y, w, 1, sh(cor, 1.3)); R(c, x, y, 1, h, sh(cor, 1.18)); R(c, x, y + h - 1, w, 1, sh(cor, .7)); R(c, x + w - 1, y, 1, h, sh(cor, .75));
    ruido(c, x + 1, y + 1, w - 2, h - 2, [sh(cor, .88), sh(cor, 1.1)], o.dens ?? .06, x + y);
    if (o.riv !== false) for (let i = 3; i < w - 2; i += o.passo || 10) { R(c, x + i, y + 2, 1, 1, sh(cor, 1.5)); R(c, x + i, y + h - 3, 1, 1, sh(cor, 1.5)); R(c, x + i, y + 3, 1, 1, sh(cor, .6)); }
    if (o.ferrugem) for (let i = 0; i < w; i += 3) if (hash(i + x) > .6) R(c, x + i, y + h - 2 - hash(i * 3) * 8, 1, 2 + hash(i * 5) * 8, 'rgba(140,70,30,.45)'); }
  function cano(c, x, y, len, e, cor, vert = false, flange = 40) { const L = sh(cor, 1.35), D = sh(cor, .65), O = sh(cor, .35);
    if (vert) { R(c, x - 1, y, e + 2, len, O); R(c, x, y, e, len, cor); R(c, x + 1, y, Math.max(1, Math.floor(e / 4)), len, L); R(c, x + e - 2, y, 1, len, D); for (let k = flange / 2; k < len; k += flange) { R(c, x - 2, y + k, e + 4, 3, O); R(c, x - 1, y + k, e + 2, 1, L); } }
    else { R(c, x, y - 1, len, e + 2, O); R(c, x, y, len, e, cor); R(c, x, y + 1, len, Math.max(1, Math.floor(e / 4)), L); R(c, x, y + e - 2, len, 1, D); for (let k = flange / 2; k < len; k += flange) { R(c, x + k, y - 2, 3, e + 4, O); R(c, x + k, y - 1, 1, e + 2, L); } } }
  function viga(c, x, y, w, h, cor) { const O = sh(cor, .4); R(c, x, y, w, 2, O); R(c, x, y + h - 2, w, 2, O); R(c, x, y, w, 1, sh(cor, 1.2)); R(c, x, y + h - 2, w, 1, cor); for (let i = 0; i < w; i += h) { lin(c, x + i, y + 2, x + i + h, y + h - 2, cor); lin(c, x + i + h, y + 2, x + i, y + h - 2, sh(cor, .7)); R(c, x + i, y, 1, h, O); } }
  function crt(c, x, y, w, h, t, modo = 'verde', sd = 0) { R(c, x - 2, y - 2, w + 4, h + 4, '#2a2620'); R(c, x - 1, y - 1, w + 2, h + 2, '#14120e'); const f = Math.floor(t * 6 + sd);
    const fundo = { verde: '#0a2a14', azul: '#0a1a3a', ambar: '#2a1a04', vermelho: '#2a0808' }[modo] || '#0a2a14', tinta = { verde: '#5ae88a', azul: '#7ac8ff', ambar: '#ffb84a', vermelho: '#ff5a4a' }[modo] || '#5ae88a';
    R(c, x, y, w, h, fundo); for (let j = 1; j < h - 1; j += 2) if (hash(j + f * .1 + sd) > .3) R(c, x + 1, y + j, Math.floor(hash(j * 3 + f + sd) * (w - 2)), 1, tinta);
    for (let j = 0; j < h; j += 2) R(c, x, y + j, w, 1, 'rgba(0,0,0,.22)'); R(c, x + 1, y + 1, 2, 1, 'rgba(255,255,255,.5)'); }
  function engrenagem(c, cx, cy, r, t, cor, sd = 0) { const O = sh(cor, .4), passo = Math.floor(t * 4 + sd) % 8; for (let i = 0; i < 10; i++) { const a = (i / 10 + passo / 80) * TAU; R(c, cx + Math.cos(a) * (r + 1) - 2, cy + Math.sin(a) * (r + 1) - 2, 4, 4, O); R(c, cx + Math.cos(a) * (r + 1) - 1, cy + Math.sin(a) * (r + 1) - 1, 2, 2, cor); }
    ell(c, cx, cy, r + 1, r + 1, O); ell(c, cx, cy, r, r, cor); ell(c, cx - 1, cy - 1, r * .7, r * .7, sh(cor, 1.15)); ell(c, cx, cy, r * .35, r * .35, O); R(c, cx - 1, cy - 1, 2, 2, sh(cor, 1.4)); }
  function esteira(c, x, y, w, t, vel = 20) { R(c, x - 1, y - 1, w + 2, 8, '#14141a'); R(c, x, y, w, 6, '#2a2a32'); const o = Math.floor(t * vel) % 6; for (let i = -o; i < w; i += 6) if (i >= 0) R(c, x + i, y, 3, 2, '#4a4a54'); R(c, x, y + 2, w, 1, '#1a1a1e'); for (let i = 4; i < w; i += 14) { ell(c, x + i, y + 5, 2, 2, '#5a5e66'); R(c, x + i, y + 4, 1, 1, '#9aa2aa'); } for (let i = 10; i < w; i += 60) R(c, x + i, y + 7, 3, 220 - y - 7, '#3a3e44'); }
  function lampada(c, x, y0, y, t, cor = '#ffe8a0', fio = '#1a1a1a', liga = true) { R(c, x, y0, 1, y - y0, fio); R(c, x - 4, y, 9, 3, '#2a2e34'); R(c, x - 5, y + 3, 11, 1, '#3a3e44'); R(c, x - 2, y + 4, 5, 2, liga ? cor : '#4a4a40'); if (liga) glow(c, x, y + 6, 14, '255,232,160', .25); }
  function janelaTech(c, x, y, w, h, luz, sd) { R(c, x - 1, y - 1, w + 2, h + 2, '#0a0c10'); R(c, x, y, w, h, luz ? '#ffd88a' : '#1a2230'); if (luz) { R(c, x, y + h - 2, w, 2, '#c8902a'); if (hash(sd) > .6) R(c, x + 2, y + 2, 2, h - 4, '#4a3a2a'); } else R(c, x + 1, y + 1, 1, h - 2, '#3a4a5a'); }
  function neon(c, s, x, y, cor, t, sd = 0, esc = 1) { const pisca = Math.floor(t * 3 + sd * 7) % 23 === 0; if (pisca) return pxt(c, s, x, y, sh(cor, .4), { s: esc }); pxt(c, s, x + esc, y + esc, sh(cor, .3), { s: esc }); pxt(c, s, x, y, cor, { s: esc }); glow(c, x, y + 3 * esc, (s.length * 2.5 + 4) * esc, hexRgb(cor), .22); }
  const hexRgb = (h) => { const n = parseInt(h.slice(1), 16); return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`; };
  function listras(c, x, y, w, h, a = '#e8b818', b = '#1a1a1a') { for (let i = 0; i < w; i += 4) R(c, x + i, y, Math.min(4, w - i), h, Math.floor(i / 4) % 2 ? b : a); }
  function faisca(c, x, y, t, sd = 0) { if (Math.floor(t * 12 + sd) % 4) return; for (let i = 0; i < 6; i++) { const a = hash(i + Math.floor(t * 12) + sd) * TAU, d = 2 + hash(i * 3 + sd) * 7; R(c, x + Math.cos(a) * d, y + Math.sin(a) * d * .6, 1, 1, i % 2 ? '#fff6a0' : '#ffb84a'); } glow(c, x, y, 7, '255,220,140', .5); }
  function estrelas(c, t, n = 60, alt = 100, sd = 0) { for (let i = 0; i < n; i++) { const tw = Math.sin(t * (1 + hash(i + sd) * 2) + i) > .2; R(c, hash(i * 3 + sd) * LW, hash(i * 7 + sd) * alt, 1, 1, tw ? '#f4f0ff' : '#8a8aa8'); } }
  // chão: concreto, ladrilho, chapa, asfalto, terra, madeira, grade
  function chao(c, tipo, sd = 0) { const y0 = 212;
    const base = { concreto: '#7a7670', ladrilho: '#b8b4a4', chapa: '#4a5058', asfalto: '#3a3a3e', terra: '#6a4a2e', madeira: '#7a5434', grade: '#2e343c', cais: '#6a6458' }[tipo] || '#6a6a6a';
    R(c, 0, y0, W, LH - y0, base); R(c, 0, y0, W, 1, sh(base, 1.3)); R(c, 0, y0 + 1, W, 1, sh(base, 1.12));
    for (let y = y0 + 2; y < LH; y += 2) R(c, 0, y, W, 1, `rgba(0,0,0,${((y - y0) / 58 * .28).toFixed(3)})`);
    if (tipo === 'ladrilho') for (let y = y0 + 4; y < LH; y += 10) for (let x = (y / 10 % 2) * 8; x < W; x += 16) { R(c, x, y, 15, 1, sh(base, .8)); R(c, x, y, 1, 10, sh(base, .85)); if (hash(x + y) > .85) R(c, x + 3, y + 3, 4, 3, sh(base, .92)); }
    else if (tipo === 'chapa' || tipo === 'grade') for (let x = 0; x < W; x += 24) { R(c, x, y0, 1, LH - y0, sh(base, .6)); for (let y = y0 + 4; y < LH; y += 6) for (let k = 3; k < 22; k += 6) R(c, x + k + ((y / 6) % 2) * 3, y, 2, 1, tipo === 'grade' ? '#0a0c10' : sh(base, 1.25)); }
    else if (tipo === 'madeira') for (let y = y0 + 3; y < LH; y += 6) { R(c, 0, y, W, 1, sh(base, .7)); for (let x = (y * 7) % 40; x < W; x += 40) R(c, x, y - 5, 1, 5, sh(base, .7)); }
    else if (tipo === 'asfalto') { ruido(c, 0, y0 + 2, W, LH - y0 - 2, ['#2a2a2e', '#4a4a50', '#525258'], .12, sd); for (let x = 0; x < W; x += 50) R(c, x, 244, 24, 2, '#c8c2a8'); R(c, 0, y0 + 2, W, 4, '#8a8478'); R(c, 0, y0 + 2, W, 1, '#aaa496'); }
    else if (tipo === 'terra') { ruido(c, 0, y0 + 2, W, LH - y0 - 2, ['#5a3e24', '#7a5a3a', '#4a321c', '#8a6a44'], .16, sd); for (let i = 0; i < W / 8; i++) R(c, hash(i + sd) * W, y0 - 1 - hash(i * 3) * 3, 1, 2 + hash(i * 5) * 3, pick(['#4a7a2a', '#5a8a34', '#3a6a22'], i)); }
    else if (tipo === 'cais') { for (let x = 0; x < W; x += 30) R(c, x, y0, 1, LH - y0, sh(base, .7)); ruido(c, 0, y0 + 2, W, LH - y0 - 2, [sh(base, .85), sh(base, 1.1)], .1, sd); for (let x = 60; x < W; x += 180) { R(c, x, y0 - 6, 6, 6, '#2a2a2e'); R(c, x + 1, y0 - 5, 4, 1, '#5a5a62'); } }
    else ruido(c, 0, y0 + 2, W, LH - y0 - 2, [sh(base, .88), sh(base, 1.1)], .1, sd);
    R(c, 0, LH - 10, W, 10, 'rgba(0,0,0,.18)'); }

  /* ---------- peças grandes reaproveitadas ---------- */
  function bancada(c, x, y, w, sd) { R(c, x, y, w, 4, '#5a3a20'); R(c, x, y, w, 1, '#8a6040'); for (const lx of [x + 2, x + w - 5]) R(c, lx, y + 4, 3, 212 - y - 4, '#3a2414'); R(c, x + 3, y + 18, w - 6, 2, '#4a2e18');
    for (let i = 0; i < w - 8; i += 9) { const k = hash(i + sd); if (k < .3) { R(c, x + 4 + i, y - 5, 5, 5, '#8a929a'); R(c, x + 5 + i, y - 4, 3, 1, '#c8d0d8'); } else if (k < .55) { R(c, x + 4 + i, y - 3, 6, 3, '#b8302a'); R(c, x + 5 + i, y - 4, 4, 1, '#d8d4c8'); } else if (k < .75) { ell(c, x + 7 + i, y - 3, 3, 3, '#c8962a'); R(c, x + 6 + i, y - 5, 1, 1, '#fff0a0'); } } }
  function prateleira(c, x, y, w, n, sd) { for (let k = 0; k < n; k++) { const yy = y + k * 22; R(c, x, yy, w, 2, '#6a4a2a'); R(c, x, yy, w, 1, '#8a6a44'); for (let i = 2; i < w - 4; i += 6) { const q = hash(i + k * 13 + sd); if (q < .7) R(c, x + i, yy - 4 - Math.floor(q * 8), 4, 4 + Math.floor(q * 8), pick(['#3a6a8a', '#c8a050', '#8a3a2a', '#5a7a4a', '#d8d4c4', '#e8b030'], i + k)); } } R(c, x, y - 4, 2, n * 22 + 4, '#4a2e18'); R(c, x + w - 2, y - 4, 2, n * 22 + 4, '#4a2e18'); }
  function ferramentas(c, x, y, w, h) { R(c, x, y, w, h, '#8a6a48'); for (let j = 3; j < h; j += 5) for (let i = 3; i < w; i += 5) R(c, x + i, y + j, 1, 1, '#5a4028'); const fs = [[4, 6, 2, 16, '#9aa2aa'], [10, 4, 6, 3, '#b8302a'], [18, 8, 2, 14, '#9aa2aa'], [24, 5, 7, 4, '#3a6ab8'], [34, 6, 2, 18, '#c8a050'], [40, 7, 5, 10, '#9aa2aa']]; for (const [a, b, cw, ch, col] of fs) if (a + cw < w) { R(c, x + a, y + b, cw, ch, col); R(c, x + a, y + b, 1, ch, sh(col, 1.3)); } }
  function fusca(c, x, y, cor, t = 0, inacabado = false) { // o Fuscão a gás do Edilson
    ell(c, x + 30, y - 14, 30, 13, sh(cor, .45)); ell(c, x + 30, y - 14, 29, 12, cor); R(c, x + 2, y - 14, 56, 9, cor); ell(c, x + 28, y - 22, 16, 9, cor); ell(c, x + 26, y - 24, 10, 4, sh(cor, 1.25));
    R(c, x + 16, y - 27, 10, 6, '#9ad0e8'); R(c, x + 28, y - 27, 10, 6, '#9ad0e8'); R(c, x + 17, y - 27, 3, 6, '#d8f0ff'); R(c, x + 2, y - 8, 56, 2, sh(cor, .6)); R(c, x + 4, y - 14, 52, 1, sh(cor, 1.2));
    for (const wx of [x + 14, x + 46]) { ell(c, wx, y - 4, 6, 6, '#141416'); ell(c, wx, y - 4, 3, 3, '#8a929a'); R(c, wx - 1, y - 5, 2, 2, '#d8dce0'); }
    R(c, x + 56, y - 16, 3, 3, '#fff0b0'); R(c, x + 1, y - 15, 2, 3, '#c83a2a'); R(c, x - 6, y - 26, 8, 14, '#5a6a7a'); R(c, x - 5, y - 25, 2, 12, '#8a9aaa'); R(c, x - 6, y - 28, 8, 2, '#c8a050'); // tanque de gás atrás
    if (inacabado) { R(c, x + 34, y - 18, 18, 8, '#2a2a2e'); engrenagem(c, x + 42, y - 14, 3, t, '#9aa2aa'); } }
  function motorE1(c, x, y, t, liga = true) { // o motor de casca de cacau: tanque de latão, válvula de vidro e bobina
    R(c, x - 1, y - 39, 30, 40, '#1c140a'); R(c, x, y - 38, 28, 38, '#a87a2a'); R(c, x, y - 38, 3, 38, '#dcb44a'); R(c, x + 24, y - 38, 4, 38, '#7a5418'); for (let j = 6; j < 38; j += 8) R(c, x, y - 38 + j, 28, 1, '#5a3e10');
    ell(c, x + 14, y - 46, 6, 8, '#1a1a1e'); ell(c, x + 14, y - 46, 5, 7, liga ? '#ffd27a' : '#5a5a50'); R(c, x + 12, y - 51, 2, 6, 'rgba(255,255,255,.5)'); if (liga) glow(c, x + 14, y - 46, 14 + Math.sin(t * 6) * 2, '255,210,120', .35);
    for (let k = 0; k < 6; k++) R(c, x + 30, y - 34 + k * 5, 6, 3, k % 2 ? '#b8642a' : '#d8843a'); cano(c, x - 10, y - 20, 10, 4, '#8a929a'); }
  function torreTransmissao(c, x, base, h, cor = '#5a6068') { for (let k = 0; k < h; k += 8) { const f = k / h, w = 18 - f * 12; lin(c, x - w, base - k, x + w - 2, base - k - 8, cor); lin(c, x + w, base - k, x - w + 2, base - k - 8, sh(cor, .7)); } lin(c, x - 18, base, x - 6, base - h, cor); lin(c, x + 18, base, x + 6, base - h, cor); for (const yy of [base - h + 6, base - h + 20]) { R(c, x - 22, yy, 44, 2, cor); for (const s of [-20, 0, 20]) for (let q = 0; q < 3; q++) R(c, x + s - 1, yy + 2 + q * 2, 3, 1, '#a8d8b8'); } }
  function vigaV(c, x, y, w, h, cor) { const O = sh(cor, .4); R(c, x, y, 2, h, O); R(c, x + w - 2, y, 2, h, O); R(c, x + 1, y, 1, h, sh(cor, 1.2)); for (let j = 0; j < h; j += w) { lin(c, x + 2, y + j, x + w - 2, y + j + w, cor); lin(c, x + w - 2, y + j, x + 2, y + j + w, sh(cor, .7)); R(c, x, y + j, w, 1, O); } }
  function cacaueiro(c, x, t, sd) { R(c, x - 2, 150, 4, 62, '#5a3a22'); R(c, x - 2, 150, 1, 62, '#7a5434'); for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * .45, L = 22 + hash(sd + k) * 10; lin(c, x, 160, x + Math.cos(a) * L, 160 + Math.sin(a) * L * .6, '#4a3020'); }
    for (let k = 0; k < 9; k++) { const cx = x + (hash(sd + k) - .5) * 52, cy = 132 + hash(sd + k + 9) * 30 + Math.sin(t * 1.2 + k) * .8; ell(c, cx, cy + 1, 11, 7, '#1e3a18'); ell(c, cx - 1, cy, 10, 6, '#2e5a24'); ell(c, cx - 3, cy - 2, 5, 3, '#4a7a30'); }
    for (let k = 0; k < 5; k++) { const fx = x - 3 + (k % 2 ? 4 : -2), fy = 168 + k * 7; ell(c, fx, fy, 2, 4, pick(['#e8a020', '#c8601a', '#a8302a', '#8ab030'], sd + k)); R(c, fx - 1, fy - 3, 1, 2, 'rgba(255,255,255,.35)'); } }
  function silhuetaRobo(c, x, y, h, cor, olho) { const w = h * .4; R(c, x - w / 2, y - h * .62, w, h * .4, cor); R(c, x - w * .3, y - h, w * .6, h * .34, cor); R(c, x - w * .4, y - h * .22, w * .25, h * .22, cor); R(c, x + w * .15, y - h * .22, w * .25, h * .22, cor); R(c, x - w * .8, y - h * .6, w * .25, h * .35, cor); R(c, x + w * .55, y - h * .6, w * .25, h * .35, cor); if (olho) { R(c, x - w * .2, y - h * .85, w * .4, Math.max(1, h * .05), olho); } }

  /* =====================================================================
     montagem: cada cena constrói a camada do meio uma vez e anima por cima
     ===================================================================== */
  const MID = {}, FAR = {};
  const meio = (id, build) => MID[id] || (MID[id] = build());
  const longe = (id, build) => FAR[id] || (FAR[id] = build());
  const desenhaMid = (c, cv, camL, k = 1) => c.drawImage(cv, Math.round(camL * k) % cv.width, 0, LW, LH, 0, 0, LW, LH);
  function paralaxe(c, cv, camL, k) { const cw = cv.width, off = ((Math.round(camL * k) % cw) + cw) % cw; c.drawImage(cv, off, 0, Math.min(LW, cw - off), LH, 0, 0, Math.min(LW, cw - off), LH); if (cw - off < LW) c.drawImage(cv, 0, 0, LW - (cw - off), LH, cw - off, 0, LW - (cw - off), LH); }
  const interno = (k) => (s) => [s.amb[0] + (1 - s.amb[0]) * k, s.amb[1] + (1 - s.amb[1]) * k, s.amb[2] + (1 - s.amb[2]) * k];
  const P_METAL = K.PLAT.metal, P_CAIXA = K.PLAT.caixote, P_MAD = K.PLAT.madeira, P_LUXO = K.PLAT.luxo;
  const P_NEON = (c, x, y, w, t) => { R(c, x - 1, y - 1, w + 2, 8, '#06080c'); R(c, x, y, w, 6, '#1e242c'); R(c, x, y, w, 1, '#2ae8ff'); R(c, x, y + 5, w, 1, '#0a3a44'); for (let k = 4; k < w; k += 10) R(c, x + k, y + 2, 4, 2, '#30363e'); for (const px2 of [x + 4, x + w - 8]) { R(c, px2, y + 6, 3, 220 - y - 6, '#14181e'); R(c, px2 + 1, y + 6, 1, 220 - y - 6, '#2ae8ff55'); } glow(c, x + w / 2, y, w * .4, '42,232,255', .12); };
  const scenes = [];
  // cenários refeitos no padrão do açude da C1 (origens/hd-*.js): troca o desenho, a luz e as plataformas, mantendo posições e objetos
  function cena(def, plats) { scenes.push(def.id); const hd = window.OrigensHD?.[def.id]; if (hd?.interact) def.interact = (def.interact || []).concat(hd.interact);
    if (hd?.draw) { def.draw = hd.draw; if (hd.lights) def.lights = hd.lights; if (hd.plat) def.plat = hd.plat; if (hd.amb) def.amb = hd.amb; }
    else if (hd?.extra) { const d = def.draw, l = def.lights; def.draw = (c, s2, t, camL) => { d(c, s2, t, camL); ani(def.id, c, s2, t, camL); hd.extra(c, s2, t, camL); }; if (hd.luzExtra) def.lights = (g, s2, t, camL) => { l?.(g, s2, t, camL); hd.luzExtra(g, s2, t, camL); }; if (hd.plat) def.plat = hd.plat; }
    else { const d = def.draw; def.draw = (c, s2, t, camL) => { d(c, s2, t, camL); ani(def.id, c, s2, t, camL); }; } CC.registrar({ grupo: 'origens', width: W * 2, ...def }, { platforms: plats || [], gaps: [] }); }

  /* =====================================================================
     DETALHE (Origens): cenários refeitos com mais camadas, textura e vida.
     POS[id](c, variante) roda no fim da camada do meio (uma vez);
     ANI[id](c, s, t, camL) roda por cima a cada quadro.
     ===================================================================== */
  const POS = {}, ANI = {}, FUNDO = {};
  const pos = (id, c, v) => { try { POS[id]?.(c, v); } catch (e) { window.__origensErro = e; } };
  const ani = (id, c, s, t, camL) => { try { ANI[id]?.(c, s, t, camL); } catch (e) { window.__origensErro = e; } };
  const fundo = (id, c, s, t, camL) => { try { FUNDO[id]?.(c, s, t, camL); } catch (e) { window.__origensErro = e; } };
  const cada = (camL, passo, ini, larg, fn) => { const a = Math.floor((camL - ini - larg) / passo); for (let i = Math.max(0, a); ; i++) { const wx = ini + i * passo; if (wx > W) break; const sx = wx - camL; if (sx > LW + larg) break; if (sx > -larg) fn(sx, i, wx); } };

  /* ---------- kit de detalhe ---------- */
  function ao(c, x, y, w, h = 14, a = .3) { for (let j = 0; j < h; j++) R(c, x, y - h + j, w, 1, `rgba(0,0,0,${(j / h * a).toFixed(3)})`); }
  function feixe(c, x0, y0, w0, x1, y1, w1, rgb, a) { c.save(); c.globalCompositeOperation = 'lighter'; const n = Math.max(1, Math.round(y1 - y0)); for (let j = 0; j < n; j += 2) { const u = j / n, x = x0 + (x1 - x0) * u, w = w0 + (w1 - w0) * u; c.fillStyle = `rgba(${rgb},${(a * (1 - u * .8)).toFixed(3)})`; c.fillRect(Math.round(x), Math.round(y0 + j), Math.round(w), 2); } c.restore(); }
  function poeira(c, t, n, sd, y0 = 40, y1 = 210, cor = 'rgba(255,240,200,.55)') { for (let i = 0; i < n; i++) { const x = ((hash(i + sd) * LW + t * (3 + hash(i * 3 + sd) * 5)) % LW), y = y0 + ((hash(i * 7 + sd) * (y1 - y0) + Math.sin(t * .8 + i) * 6) % (y1 - y0)); if (Math.sin(t * 1.3 + i * 2.1) > -.2) R(c, x, y, 1, 1, cor); } }
  function placaTxt(c, x, y, w, h, fundoCor, txt, tinta, borda = '#14120e') { R(c, x - 1, y - 1, w + 2, h + 2, borda); R(c, x, y, w, h, fundoCor); R(c, x, y, w, 1, sh(fundoCor, 1.25)); R(c, x, y + h - 1, w, 1, sh(fundoCor, .7)); ruido(c, x, y, w, h, [sh(fundoCor, .9), sh(fundoCor, 1.08)], .05, x + y); if (txt) pxt(c, txt, x + w / 2, y + Math.floor((h - 5) / 2), tinta, { s: 1 }); R(c, x + 2, y + 2, 1, 1, '#c8c0b0'); R(c, x + w - 3, y + 2, 1, 1, '#c8c0b0'); }
  function relogio(c, x, y, r, t, cor = '#f2efe6') { ell(c, x, y, r + 1, r + 1, '#1a1612'); ell(c, x, y, r, r, cor); for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; R(c, x + Math.cos(a) * (r - 2), y + Math.sin(a) * (r - 2), 1, 1, '#3a3630'); } const m = Math.floor(t / 2) % 12, h2 = Math.floor(t / 24) % 12; lin(c, x, y, x + Math.cos(m / 12 * TAU - Math.PI / 2) * (r - 2), y + Math.sin(m / 12 * TAU - Math.PI / 2) * (r - 2), '#1a1612'); lin(c, x, y, x + Math.cos(h2 / 12 * TAU - Math.PI / 2) * (r - 4), y + Math.sin(h2 / 12 * TAU - Math.PI / 2) * (r - 4), '#c8302a'); }
  function planta(c, x, base, sd = 0) { R(c, x - 6, base - 12, 12, 12, '#a85a2a'); R(c, x - 7, base - 13, 14, 2, '#c8703a'); R(c, x - 6, base - 11, 2, 10, '#c8703a'); R(c, x + 3, base - 11, 2, 10, '#7a3a1a'); for (let k = 0; k < 9; k++) { const a = -Math.PI / 2 + (k - 4) * .32, L = 10 + hash(k + sd) * 10; for (let q = 0; q < L; q += 2) R(c, x + Math.cos(a) * q, base - 13 + Math.sin(a) * q + q * q * .02, 2, 2, q > L * .6 ? '#5aa84a' : '#2e6a2a'); } }
  function sacos(c, x, base, n, cor = '#b89a6a', txt = 'CACAU') { for (let i = 0; i < n; i++) { const fila = Math.floor(i / 4), k = i % 4, sx = x + k * 22 + fila * 11, sy = base - 14 - fila * 13; if (fila * 4 + k >= n) break; R(c, sx - 1, sy - 1, 22, 15, sh(cor, .45)); R(c, sx, sy, 20, 13, cor); R(c, sx, sy, 20, 2, sh(cor, 1.18)); R(c, sx, sy + 11, 20, 2, sh(cor, .78)); for (let q = 0; q < 20; q += 2) for (let j = 2; j < 11; j += 2) R(c, sx + q + (j % 4 ? 1 : 0), sy + j, 1, 1, sh(cor, .88)); R(c, sx + 1, sy + 6, 3, 1, sh(cor, .6)); if (txt && fila === 0) pxt(c, txt.slice(0, 5), sx + 10, sy + 4, '#5a2a14', { s: 1 }); } }
  function pneus(c, x, base, n) { for (let i = 0; i < n; i++) { const y = base - 6 - i * 6, dx = (i % 2) * 2; ell(c, x + dx, y, 14, 4, '#0e0e10'); ell(c, x + dx, y - 1, 13, 3, '#1e1e22'); ell(c, x + dx, y - 1, 6, 1.5, '#08080a'); for (let q = -12; q < 12; q += 3) R(c, x + dx + q, y + 2, 1, 1, '#2e2e34'); } }
  function tambor(c, x, base, cor = '#2c6ab8', sd = 0) { R(c, x - 1, base - 25, 18, 25, sh(cor, .4)); R(c, x, base - 24, 16, 24, cor); R(c, x + 1, base - 24, 3, 24, sh(cor, 1.3)); R(c, x + 12, base - 24, 3, 24, sh(cor, .7)); for (const yy of [base - 18, base - 8]) { R(c, x, yy, 16, 2, sh(cor, .55)); R(c, x, yy, 16, 1, sh(cor, 1.2)); } R(c, x, base - 25, 16, 2, sh(cor, 1.4)); ell(c, x + 11, base - 25, 2, 1, '#1a1a1a'); for (let i = 0; i < 6; i++) if (hash(i + sd + x) > .5) R(c, x + hash(i * 3 + x) * 14, base - 20 + hash(i * 5) * 16, 2, 1 + hash(i) * 4, 'rgba(140,70,30,.6)'); }
  function palmeira(c, x, base, h, sd = 0, cor = '#2e6a2a') { for (let j = 0; j < h; j += 2) { const ox = Math.sin(j / h * 1.4) * 6; R(c, x + ox - 2, base - j, 4, 2, j % 6 ? '#7a6a4a' : '#5a4a34'); R(c, x + ox - 2, base - j, 1, 2, '#9a8a64'); } const tx = x + Math.sin(1.4) * 6, ty = base - h; for (let k = 0; k < 7; k++) { const a = Math.PI + k / 6 * Math.PI, L = 16 + hash(k + sd) * 6; for (let q = 0; q < L; q += 1.5) R(c, tx + Math.cos(a) * q, ty + Math.sin(a) * q * .5 + q * q * .035, 2, 2, q > L * .7 ? sh(cor, 1.3) : cor); } ell(c, tx, ty + 2, 3, 2, '#5a4a20'); }
  function arvore(c, x, base, h, sd = 0, cores = ['#1e4a1e', '#2e6a2a', '#4a8a3a']) { R(c, x - 2, base - h * .45, 4, h * .45, '#4a3020'); R(c, x - 2, base - h * .45, 1, h * .45, '#6a4a30'); for (let k = 0; k < 7; k++) { const cx = x + (hash(sd + k) - .5) * h * .7, cy = base - h * .55 - hash(sd + k + 3) * h * .4; ell(c, cx, cy + 1, h * .22, h * .16, cores[0]); ell(c, cx - 1, cy, h * .2, h * .14, cores[1]); ell(c, cx - 3, cy - 2, h * .1, h * .07, cores[2]); } }
  function orelhao(c, x, base) { R(c, x - 1, base - 70, 2, 70, '#5a5e64'); R(c, x, base - 70, 1, 70, '#9aa2aa'); ell(c, x, base - 58, 14, 16, '#7a2a08'); ell(c, x, base - 58, 13, 15, '#e86a1a'); ell(c, x - 3, base - 63, 6, 7, '#ff9a4a'); R(c, x - 13, base - 52, 26, 10, '#7a2a08'); R(c, x - 12, base - 52, 24, 9, '#c85a12'); R(c, x - 4, base - 50, 8, 10, '#3a3a3e'); R(c, x - 3, base - 49, 6, 3, '#8a929a'); for (let k = 0; k < 3; k++) R(c, x - 3 + k * 2, base - 45, 1, 1, '#d8d8d8'); R(c, x - 6, base - 48, 2, 7, '#1a1a1a'); }
  function banca(c, x, base) { R(c, x - 1, base - 46, 62, 46, '#1a3a1a'); R(c, x, base - 45, 60, 45, '#2e6a2a'); R(c, x - 4, base - 52, 68, 8, '#e8b030'); R(c, x - 4, base - 52, 68, 1, '#ffd84a'); pxt(c, 'BANCA', x + 30, base - 51, '#2a1a0a', { s: 1 }); for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) { const cor = pick(['#e8433a', '#f2efe6', '#2c6ab8', '#e8b030', '#8a3a8a', '#3c8a3a'], r * 6 + k); R(c, x + 3 + k * 9, base - 40 + r * 11, 8, 10, cor); R(c, x + 4 + k * 9, base - 38 + r * 11, 6, 1, '#1a1a1a'); R(c, x + 4 + k * 9, base - 35 + r * 11, 4, 3, sh(cor, .7)); } R(c, x, base - 6, 60, 6, '#1a3a1a'); }
  function onibus(c, x, base, cor = '#e8b030', txt = 'ITABUNA') { R(c, x - 1, base - 37, 112, 31, '#141210'); R(c, x, base - 36, 110, 30, cor); R(c, x, base - 36, 110, 2, sh(cor, 1.3)); R(c, x, base - 14, 110, 4, sh(cor, .6)); R(c, x, base - 18, 110, 2, '#f2efe6'); for (let k = 0; k < 7; k++) { R(c, x + 6 + k * 14, base - 32, 12, 11, '#2a3a4a'); R(c, x + 7 + k * 14, base - 31, 3, 9, '#5a7a9a'); } R(c, x + 102, base - 32, 6, 22, '#2a3a4a'); R(c, x + 2, base - 36, 30, 5, '#141210'); pxt(c, txt, x + 17, base - 35, '#ffe24a', { s: 1 }); for (const wx of [x + 20, x + 88]) { ell(c, wx, base - 5, 6, 6, '#0e0e10'); ell(c, wx, base - 5, 3, 3, '#8a929a'); } R(c, x + 108, base - 16, 3, 3, '#fff0b0'); R(c, x, base - 16, 2, 3, '#c83a2a'); }
  function postePublico(c, x, base, h = 96) { R(c, x - 1, base - h, 3, h, '#3a3e44'); R(c, x, base - h, 1, h, '#6a7078'); R(c, x - 2, base - 8, 7, 8, '#2a2e34'); R(c, x, base - h, 18, 2, '#3a3e44'); R(c, x + 12, base - h + 2, 10, 3, '#2a2e34'); R(c, x + 13, base - h + 5, 8, 2, '#fff0c0'); }
  function cadeiraRodas(c, x, base) { ell(c, x + 6, base - 8, 8, 8, '#2a2a2e'); ell(c, x + 6, base - 8, 7, 7, '#8a929a'); ell(c, x + 6, base - 8, 5, 5, '#2a2a2e'); for (let k = 0; k < 4; k++) lin(c, x + 6, base - 8, x + 6 + Math.cos(k * .8) * 6, base - 8 + Math.sin(k * .8) * 6, '#9aa2aa'); R(c, x + 2, base - 20, 16, 3, '#2a5a8a'); R(c, x + 2, base - 34, 3, 16, '#2a5a8a'); R(c, x + 1, base - 36, 5, 2, '#8a929a'); R(c, x + 14, base - 18, 2, 12, '#8a929a'); ell(c, x + 18, base - 3, 2, 2, '#2a2a2e'); }
  function extintor(c, x, y) { R(c, x - 1, y - 1, 8, 20, '#4a0a0a'); R(c, x, y, 6, 18, '#d8302a'); R(c, x + 1, y, 2, 18, '#f0604a'); R(c, x + 1, y - 4, 4, 4, '#1a1a1a'); R(c, x + 4, y - 3, 4, 1, '#1a1a1a'); R(c, x, y + 8, 6, 4, '#f2efe6'); }
  function varal(c, x0, x1, y, t, sd) { lin(c, x0, y, x1, y, '#e8e2d2'); R(c, x0 - 1, y - 2, 3, 214 - y, '#6a4a2a'); R(c, x1 - 1, y - 2, 3, 214 - y, '#6a4a2a'); const cores = ['#e8433a', '#f2efe6', '#2c6ab8', '#e8b030', '#c86aa8', '#3c8a3a']; for (let k = 0; k < 6; k++) { const px2 = x0 + 8 + k * ((x1 - x0 - 16) / 6), bal = Math.round(Math.sin(t * 2 + k + sd) * 2), cor = cores[(k + sd) % 6], w = 10 + (k % 3) * 2, h = 10 + (k % 2) * 6; R(c, px2, y, 1, 2, '#8a6a44'); for (let j = 0; j < h; j++) R(c, px2 - 1 + Math.round(bal * j / h), y + 1 + j, w, 1, j === 0 ? sh(cor, 1.2) : (j % 4 ? cor : sh(cor, .85))); R(c, px2 - 1 + bal, y + h, w, 1, sh(cor, .6)); } }
  function poco(c, x, base) { for (let j = 0; j < 18; j += 4) for (let k = 0; k < 30; k += 6) { const q = hash(j + k + x); R(c, x + k + (j % 8 ? 3 : 0), base - 18 + j, 5, 3, sh('#9a9488', .8 + q * .4)); } R(c, x, base - 19, 34, 2, '#bab4a6'); R(c, x + 2, base - 50, 3, 32, '#5a3a22'); R(c, x + 29, base - 50, 3, 32, '#5a3a22'); for (let k = 0; k < 40; k += 4) R(c, x - 3 + k, base - 56 + Math.abs(k - 20) * .3, 4, 4, k % 8 ? '#a84a2a' : '#c85a3a'); R(c, x + 4, base - 44, 26, 3, '#7a5434'); R(c, x + 16, base - 42, 1, 14, '#c8c0a8'); R(c, x + 13, base - 28, 7, 6, '#8a929a'); R(c, x + 13, base - 28, 7, 1, '#c8d0d8'); }
  function bananeira(c, x, base, sd = 0) { for (let j = 0; j < 46; j += 2) R(c, x - 2, base - j, 5, 2, j % 6 ? '#6a8a3a' : '#5a7a2a'); for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * .55, L = 22 + hash(k + sd) * 8; for (let q = 0; q < L; q += 1) { const px2 = x + Math.cos(a) * q, py = base - 46 + Math.sin(a) * q + q * q * .03; R(c, px2 - 2, py, 4, 2, q % 5 ? '#3a8a2a' : '#2a6a1e'); if (q % 3 === 0 && hash(q + k + sd) > .6) R(c, px2 + 2, py + 1, 1, 2, '#8aaa3a'); } } R(c, x + 3, base - 40, 5, 8, '#c8b030'); R(c, x + 4, base - 32, 3, 4, '#5a2a3a'); }
  function carroca(c, x, base) { R(c, x, base - 26, 60, 10, '#7a5434'); for (let k = 0; k < 60; k += 6) R(c, x + k, base - 26, 1, 10, '#5a3a22'); R(c, x, base - 26, 60, 1, '#9a7454'); for (const wx of [x + 14, x + 46]) { ell(c, wx, base - 10, 10, 10, '#3a2414'); ell(c, wx, base - 10, 8, 8, '#7a5434'); ell(c, wx, base - 10, 2, 2, '#3a2414'); for (let k = 0; k < 6; k++) lin(c, wx, base - 10, wx + Math.cos(k * 1.05) * 8, base - 10 + Math.sin(k * 1.05) * 8, '#3a2414'); } lin(c, x + 60, base - 20, x + 90, base - 12, '#5a3a22', 2); sacos(c, x + 4, base - 26, 3); }
  function lousa(c, x, y, w, h, sd) { R(c, x - 3, y - 3, w + 6, h + 6, '#6a4a2a'); R(c, x - 2, y - 2, w + 4, 1, '#9a7454'); R(c, x, y, w, h, '#24503a'); ruido(c, x, y, w, h, ['#2a5a42', '#1e4632', '#3a6a50'], .1, sd); const f = [['EMC2', 8, 6], ['VRI', 50, 10], ['PVI', 10, 28], ['FMA', 64, 36]]; for (const [s, fx, fy] of f) if (fx < w - 20 && fy < h - 8) pxt(c, s, x + fx + 14, y + fy, '#e8f0e8', { s: 1 }); lin(c, x + 10, y + h - 14, x + 40, y + h - 26, '#e8f0e8'); lin(c, x + 40, y + h - 26, x + 70, y + h - 12, '#e8f0e8'); for (let k = 0; k < 3; k++) ell(c, x + w - 24 + k * 6, y + h - 16, 3, 3, '#e8f0e8'); ell(c, x + w - 18, y + h - 16, 1, 1, '#24503a'); R(c, x - 4, y + h + 3, w + 8, 3, '#8a6a44'); R(c, x + 8, y + h + 1, 6, 2, '#f2efe6'); R(c, x + 20, y + h + 1, 8, 2, '#c8c0a8'); }
  function janelaCampus(c, x, y, w, h, sd) { R(c, x - 3, y - 3, w + 6, h + 6, '#5a3a22'); R(c, x, y, w, h, '#8ac8f0'); for (let j = 0; j < h * .6; j++) R(c, x, y + j, w, 1, `rgba(255,255,255,${(j / h * .4).toFixed(3)})`); R(c, x, y + h - 16, w, 16, '#5a8a4a'); R(c, x + 6, y + h - 34, 30, 20, '#e8e0cc'); R(c, x + 6, y + h - 36, 30, 3, '#a84a2a'); for (let k = 0; k < 3; k++) R(c, x + 10 + k * 9, y + h - 28, 5, 6, '#3a5a7a'); palmeira(c, x + w - 18, y + h - 2, h - 24, sd, '#3a7a32'); R(c, x + w / 2 - 1, y, 3, h, '#5a3a22'); R(c, x, y + h / 2 - 1, w, 3, '#5a3a22'); R(c, x + 2, y + 2, 2, h / 2 - 4, 'rgba(255,255,255,.5)'); R(c, x - 4, y + h + 2, w + 8, 4, '#c8bca4'); R(c, x - 4, y + h + 2, w + 8, 1, '#f2ead6'); }
  function triptico(c, x, y, cor, titulo, sd) { R(c, x - 1, y - 1, 92, 42, '#5a4a3a'); for (let k = 0; k < 3; k++) { const px2 = x + k * 30, sk = k === 1 ? 0 : 2; R(c, px2, y + sk, 30, 40 - sk * 2, '#f2efe6'); R(c, px2, y + sk, 30, 1, '#ffffff'); R(c, px2 + 29, y + sk, 1, 40 - sk * 2, '#c8c0b0'); for (let q = 0; q < 4; q++) R(c, px2 + 4, y + 14 + sk + q * 5, 12 + hash(q + k + sd) * 10, 1, '#8a8478'); R(c, px2 + 18, y + 14 + sk, 8, 8, pick(['#e8433a', '#3a6ab8', '#3c8a3a', '#e8b030'], k + sd)); } R(c, x + 6, y + 3, 78, 8, cor); pxt(c, titulo, x + 45, y + 4, '#ffffff', { s: 1 }); }

  /* ---------- 111 · roça: serra azul, poço, varal, bananeiras, carroça e a oficininha do moleque ---------- */
  FUNDO[111] = (c, s, t, camL) => { paralaxe(c, longe('111a', () => { const [cv, c2] = mk(1600, LH); for (let x = 0; x < 1600; x++) { const h = 96 + Math.sin(x / 140) * 26 + Math.sin(x / 51) * 9 + Math.sin(x / 17) * 2; R(c2, x, 212 - h, 1, h, '#7a98b0'); R(c2, x, 212 - h, 1, 1, '#9ab4c8'); if (hash(x) > .7) R(c2, x, 212 - h + 3, 1, 4, '#6a88a2'); } for (let i = 0; i < 40; i++) R(c2, hash(i + 4) * 1600, 130 + hash(i + 5) * 30, 2 + hash(i) * 3, 1, '#8aa8be'); return cv; }), camL, .12);
    for (let i = 0; i < 3; i++) { const a = t * .4 + i * 2.1, x = ((i * 170 + t * 6) % (LW + 60)) - 30 + Math.cos(a) * 14, y = 36 + i * 8 + Math.sin(a) * 5, f = Math.floor(t * 4 + i) % 2; R(c, x - 4, y + (f ? 0 : 1), 3, 1, '#1a1a1a'); R(c, x + 1, y + (f ? 0 : 1), 3, 1, '#1a1a1a'); R(c, x - 1, y + 1, 2, 1, '#1a1a1a'); } }; // urubus planando
  POS[111] = (c) => { for (let i = 0; i < 40; i++) { const x = hash(i + 801) * W; ell(c, x, 222 + hash(i + 802) * 30, 14 + hash(i) * 20, 2, 'rgba(150,110,70,.35)'); } // trilha batida
    for (const x of [560, 1760]) { R(c, x + 124, 98, 14, 22, '#7a3a1e'); for (let j = 0; j < 22; j += 4) for (let k = 0; k < 14; k += 7) R(c, x + 124 + k + (j % 8 ? 3 : 0), 98 + j, 6, 3, '#9a4a2a'); R(c, x + 122, 96, 18, 3, '#5a2a14'); R(c, x + 12, 196, 6, 16, '#7a5434'); R(c, x + 142, 186, 10, 26, '#5a3a22'); R(c, x + 142, 184, 10, 2, '#8a6a44'); } // chaminé do fogão de lenha e o banquinho
    poco(c, 1060, 212); bananeira(c, 230, 212, 1); bananeira(c, 1540, 212, 2); bananeira(c, 2180, 212, 3); carroca(c, 2260, 212);
    { const x = 1950; R(c, x, 182, 70, 4, '#7a5434'); R(c, x, 182, 70, 1, '#9a7454'); R(c, x + 3, 186, 3, 26, '#5a3a22'); R(c, x + 64, 186, 3, 26, '#5a3a22'); R(c, x + 6, 172, 22, 10, '#6a4a2a'); R(c, x + 8, 174, 8, 6, '#2a2a2a'); for (let k = 0; k < 3; k++) ell(c, x + 20 + k * 1, 177, 2, 2, '#c8a050'); engrenagem(c, x + 40, 178, 4, 0, '#9aa2aa'); engrenagem(c, x + 50, 176, 3, 0, '#c8962a'); R(c, x + 56, 170, 1, 12, '#8a929a'); placaTxt(c, x + 8, 150, 56, 12, '#e8d8b0', 'INVENCOES', '#7a2a14', '#5a3a22'); R(c, x + 14, 162, 1, 20, '#5a3a22'); R(c, x + 56, 162, 1, 20, '#5a3a22'); } // a oficininha do Edilsinho
    for (let x = 0; x < W; x += 3) if (hash(x + 77) > .55) R(c, x, 209 - hash(x) * 6, 1, 3 + hash(x * 2) * 4, pick(['#5a8a34', '#7aa848', '#4a7a2a', '#c8b04a'], x)); // capim na beira da cerca
  };
  const ANI111_velho = (c, s, t, camL) => { cada(camL, 1200, 560, 160, (sx) => K.fumaca(c, sx + 131, 92, t, 5, '200,196,190', .8)); // fumaça do fogão de lenha
    { const sx = 400 - camL; if (vis(sx, 140)) varal(c, sx, sx + 120, 172, t, 3); }
    for (let i = 0; i < 5; i++) { const x = ((hash(i + 111) * LW + t * 12 * (i % 2 ? 1 : -1)) % LW + LW) % LW, y = 150 + Math.sin(t * 2 + i) * 18 + hash(i) * 40, f = Math.floor(t * 10 + i) % 2, cor = pick(['#ffe24a', '#f2efe6', '#ff8a3a'], i); R(c, x - (f ? 2 : 1), y, f ? 2 : 1, 2, cor); R(c, x + 1, y, f ? 2 : 1, 2, cor); R(c, x, y, 1, 2, '#1a1a1a'); } // borboletas
    { const sx = 1960 - camL; if (vis(sx, 60)) faisca(c, sx + 40, 172, t * .6, 3); }
  };

  /* ---------- 112 · faculdade refeita: janelões pro campus, lambri, estandes com tríptico, troféus ---------- */
  function buildFacul2() { const [cv, c] = mk(W, LH);
    R(c, 0, 0, W, 30, '#3a2a1a'); for (let x = 0; x < W; x += 50) { R(c, x, 0, 46, 26, '#4a3420'); R(c, x + 2, 2, 42, 22, '#5a4028'); R(c, x + 2, 2, 42, 1, '#6a4c30'); } R(c, 0, 26, W, 6, '#2a1e12'); R(c, 0, 30, W, 1, '#8a6a44');
    reboco(c, 0, 32, W, 80, '#ece4d0', 112); ao(c, 0, 46, W, 14, .15);
    for (let x = 0; x < W; x += 200) { R(c, x, 32, 16, 180, '#d8ccb0'); R(c, x + 2, 32, 3, 180, '#f4ecd8'); R(c, x + 13, 32, 3, 180, '#b8aa8c'); R(c, x - 2, 32, 20, 6, '#c8bca0'); R(c, x - 2, 106, 20, 6, '#c8bca0'); }
    for (let x = 0; x < W; x += 400) { lousa(c, x + 40, 52, 120, 50, x); janelaCampus(c, x + 250, 40, 100, 66, x); }
    R(c, 0, 112, W, 4, '#8a6a44'); R(c, 0, 112, W, 1, '#b08a5a');
    for (let x = 0; x < W; x += 24) { R(c, x, 116, 24, 96, '#7a5434'); R(c, x + 1, 118, 22, 40, '#8a6040'); R(c, x + 1, 118, 22, 1, '#a07450'); R(c, x + 1, 162, 22, 46, '#8a6040'); R(c, x + 1, 162, 22, 1, '#a07450'); R(c, x + 23, 116, 1, 96, '#4a3020'); for (let j = 0; j < 4; j++) R(c, x + 3 + hash(x + j) * 18, 122 + j * 9, 4 + hash(j + x) * 6, 1, '#7a5434'); }
    R(c, 0, 204, W, 8, '#4a3020'); R(c, 0, 204, W, 1, '#7a5434');
    for (let x = 0; x < W; x += 400) { placaTxt(c, x + 176, 70, 50, 34, '#b8925a', '', '#000', '#6a4a2a'); for (let k = 0; k < 5; k++) R(c, x + 180 + hash(k + x) * 36, 73 + hash(k * 3 + x) * 22, 10, 8, pick(['#f2efe6', '#ffe24a', '#8ac8f0', '#f2a0a0'], k + x)); for (let k = 0; k < 5; k++) R(c, x + 184 + hash(k + x) * 36, 73 + hash(k * 3 + x) * 22, 1, 1, '#c8302a'); }
    { const x = 900; R(c, x - 2, 36, 604, 20, '#14223a'); R(c, x, 38, 600, 16, '#2a4a8a'); R(c, x, 38, 600, 1, '#4a6ab8'); pxt(c, 'FEIRA DE CIENCIAS 1985 · UNIVERSIDADE DO CACAU', x + 300, 43, '#ffe24a', { s: 1 }); for (let k = 0; k < 600; k += 12) caida(c, x + k, 58, x + k + 12, 58, 3, pick(['#e8433a', '#ffe24a', '#2c8a3a', '#2c6ab8'], k)); }
    const temas = [['FOGUETE', '#e8433a'], ['VULCAO', '#c8601a'], ['RADIO', '#2c6ab8'], ['PILHA', '#3c8a3a'], ['ROBO DOURADO', '#c8962a'], ['', ''], ['TELESCOPIO', '#7a3a8a'], ['', '']];
    for (let i = 0, x = 120; x < W - 120; i++, x += 300) { const [tit, cor] = temas[i % temas.length]; if (!tit) continue; R(c, x - 2, 166, 144, 4, '#2a1a10'); R(c, x, 168, 140, 4, '#f2efe6'); R(c, x, 172, 140, 40, cor === '#c8962a' ? '#1a1a1e' : '#2a5a8a'); R(c, x, 172, 140, 2, '#4a7ab8'); for (let k = 0; k < 140; k += 10) R(c, x + k, 174, 6, 36, 'rgba(0,0,0,.12)'); ao(c, x, 212, 140, 6, .25); triptico(c, x + 24, 124, cor, tit, i);
      if (tit === 'FOGUETE') { R(c, x + 10, 150, 6, 18, '#f2efe6'); R(c, x + 11, 146, 4, 4, '#e8433a'); R(c, x + 8, 162, 2, 6, '#e8433a'); R(c, x + 16, 162, 2, 6, '#e8433a'); R(c, x + 12, 154, 2, 2, '#2c6ab8'); }
      else if (tit === 'VULCAO') { for (let j = 0; j < 18; j++) R(c, x + 120 - j, 150 + j, j * 2 + 2, 1, j % 3 ? '#7a4a2a' : '#5a3418'); R(c, x + 118, 150, 6, 2, '#e8433a'); }
      else if (tit === 'RADIO') { R(c, x + 108, 152, 24, 16, '#6a4a2a'); R(c, x + 110, 154, 10, 12, '#2a2420'); for (let j = 0; j < 12; j += 2) R(c, x + 110, 154 + j, 10, 1, '#4a4038'); ell(c, x + 126, 158, 3, 3, '#c8a050'); R(c, x + 129, 136, 1, 16, '#9aa2aa'); }
      else if (tit === 'PILHA') { for (let k = 0; k < 4; k++) { ell(c, x + 100 + k * 8, 164, 4, 3, '#c8a050'); R(c, x + 99 + k * 8, 160, 1, 3, '#b8642a'); } R(c, x + 132, 152, 3, 12, '#5a5a5a'); ell(c, x + 133, 150, 3, 3, '#ffe88a'); }
      else if (tit === 'ROBO DOURADO') { chapa(c, x + 104, 140, 20, 22, '#c8962a', { passo: 6 }); R(c, x + 108, 130, 12, 10, '#a87a1a'); R(c, x + 110, 133, 8, 2, '#ff3a2a'); R(c, x + 100, 144, 4, 14, '#a87a1a'); R(c, x + 124, 144, 4, 14, '#a87a1a'); R(c, x + 106, 162, 5, 6, '#a87a1a'); R(c, x + 117, 162, 5, 6, '#a87a1a'); placaTxt(c, x + 2, 152, 22, 10, '#c8962a', '', '#000'); pxt(c, 'A.D.', x + 13, 154, '#1a1408', { s: 1 }); }
      else if (tit === 'TELESCOPIO') { lin(c, x + 106, 166, x + 114, 150, '#3a3a3e', 2); lin(c, x + 124, 166, x + 114, 150, '#3a3a3e', 2); lin(c, x + 104, 148, x + 130, 136, '#f2efe6', 4); R(c, x + 128, 134, 4, 4, '#2a2a2e'); }
      else { for (let k = 0; k < 3; k++) planta(c, x + 104 + k * 12, 168, k + i); }
    }
    { const x = 1620; R(c, x - 2, 166, 164, 4, '#2a1a10'); R(c, x, 168, 160, 44, '#5a3a22'); R(c, x, 168, 160, 3, '#8a6040'); for (let k = 0; k < 160; k += 16) R(c, x + k, 172, 1, 40, '#4a2e18'); ao(c, x, 212, 160, 6, .25); R(c, x + 70, 146, 70, 22, '#4a6a8a'); R(c, x + 72, 148, 66, 6, '#7ab8d8'); for (let k = 0; k < 66; k += 5) R(c, x + 72 + k, 149, 2, 1, '#c8f0ff'); placaTxt(c, x + 36, 104, 110, 12, '#f2efe6', 'BOMBA A CACAU · EDILSON', '#2a2a2a', '#5a3a22');
      R(c, x + 146, 120, 10, 16, '#2a5ab8'); R(c, x + 148, 136, 3, 10, '#2a5ab8'); R(c, x + 152, 136, 3, 10, '#1a4a98'); ell(c, x + 151, 124, 4, 4, '#ffe24a'); pxt(c, '1', x + 151, 122, '#2a1a0a', { s: 1 }); } // a fita azul de 1º lugar
    { const x = 2180; R(c, x - 2, 120, 104, 92, '#4a3020'); R(c, x, 122, 100, 88, '#2a3a40'); for (let k = 0; k < 3; k++) { R(c, x, 146 + k * 22, 100, 2, '#7a5434'); for (let q = 0; q < 4; q++) { const tx = x + 10 + q * 24, ty = 144 + k * 22, cor = pick(['#e8c24c', '#c8c8d0', '#c8803a'], q + k); R(c, tx, ty - 4, 8, 4, sh(cor, .7)); R(c, tx + 2, ty - 12, 4, 8, cor); ell(c, tx + 4, ty - 15, 5, 4, cor); R(c, tx + 1, ty - 17, 2, 4, sh(cor, 1.4)); } } R(c, x + 2, 124, 3, 84, 'rgba(255,255,255,.25)'); R(c, x + 49, 122, 2, 88, '#4a3020'); placaTxt(c, x + 10, 108, 80, 10, '#c8962a', 'TROFEUS', '#1a1408'); }
    for (let x = 200; x < W; x += 200) { R(c, x - 6, 204, 1, 8, '#2a1a10'); }
    chao(c, 'ladrilho', 112); for (let x = 0; x < W; x += 16) for (let y = 216; y < LH; y += 10) if (((x / 16) + (y - 216) / 10) % 2 === 0) R(c, x, y, 15, 9, 'rgba(40,40,60,.22)'); // tabuleiro
    for (let x = 100; x < W; x += 200) feixeFixo(c, x, 216, 30);
    pos(112, c, 0); return cv; }
  function feixeFixo(c, x, y, w) { for (let j = 0; j < 20; j++) R(c, x - w / 2 + j, y + j * 2, w - j * 2, 1, `rgba(255,255,240,${(.12 - j * .006).toFixed(3)})`); } // reflexo das lâmpadas no piso encerado
  ANI[112] = (c, s, t, camL) => { cada(camL, 300, 120 + 300, 150, (sx, i) => { if (i % 8 !== 0) return; for (let k = 0; k < 4; k++) { const q = (t * 1.6 + k / 4) % 1; ell(c, sx + 121 + Math.sin(t * 3 + k) * 3, 150 - q * 16, 1 + q * 2, 1 + q * 2, q < .4 ? '#ff8a2a' : `rgba(160,150,140,${(1 - q).toFixed(2)})`); } }); // vulcão soltando fumaça
    cada(camL, 2400, 120 + 900, 40, (sx) => { if (Math.sin(t * 5) > .3) { glow(c, sx + 133, 150, 8, '255,232,138', .6); } }); // a lâmpada da pilha de batata
    cada(camL, 400, 250, 120, (sx) => { feixe(c, sx, 106, 100, sx + 50, 212, 120, '255,240,200', .05); });
    { const sx = 1620 - camL; if (vis(sx, 160)) { const pul = Math.floor(t * 2) % 2; if (pul) glow(c, sx + 151, 124, 10, '255,226,74', .35); } }
    poeira(c, t, 30, 112, 40, 200);
  };

  /* ---------- 90 / 108 / 110 / 99 · oficina: talha com motor, plantas azuis, pneus, tambores, máscara de solda ---------- */
  POS[90] = (c, v) => { const fim = v === 110;
    { const x = 1240; R(c, x - 40, 42, 80, 4, '#3a3e44'); R(c, x - 40, 42, 80, 1, '#6a7078'); R(c, x - 4, 46, 8, 8, '#e8a020'); listras(c, x - 4, 52, 8, 2); for (let j = 54; j < 112; j += 3) { R(c, x - 1, j, 3, 2, '#5a5e64'); R(c, x, j, 1, 1, '#9aa2aa'); } R(c, x - 3, 112, 7, 4, '#3a3e44'); chapa(c, x - 16, 116, 32, 22, '#5a6a5a', { passo: 6 }); for (let k = 0; k < 4; k++) R(c, x - 14 + k * 8, 112, 4, 4, '#8a929a'); cano(c, x + 16, 124, 10, 3, '#c8962a'); } // a talha com o motor pendurado
    if (!fim) for (const [x, y] of [[1270, 64], [2240, 60], [470, 152]]) { R(c, x - 1, y - 1, 46, 34, '#14283a'); R(c, x, y, 44, 32, '#2a5a9a'); for (let k = 4; k < 44; k += 4) R(c, x + k, y, 1, 32, 'rgba(255,255,255,.08)'); for (let k = 4; k < 32; k += 4) R(c, x, y + k, 44, 1, 'rgba(255,255,255,.08)'); R(c, x + 6, y + 8, 18, 10, 'rgba(0,0,0,0)'); lin(c, x + 6, y + 8, x + 24, y + 8, '#e8f0ff'); lin(c, x + 24, y + 8, x + 24, y + 22, '#e8f0ff'); lin(c, x + 6, y + 22, x + 24, y + 22, '#e8f0ff'); lin(c, x + 6, y + 8, x + 6, y + 22, '#e8f0ff'); ell(c, x + 34, y + 14, 6, 6, '#e8f0ff'); ell(c, x + 34, y + 14, 5, 5, '#2a5a9a'); R(c, x + 30, y + 26, 10, 1, '#e8f0ff'); R(c, x + 20, y - 2, 3, 3, '#e8433a'); } // plantas azuis pregadas
    pneus(c, 330, 212, 4); pneus(c, 362, 212, 2); tambor(c, 1530, 212, '#2c6ab8', 1); tambor(c, 1550, 212, '#c8302a', 2); tambor(c, 2440 - 60, 212, '#3c8a3a', 3);
    { const x = 1170; R(c, x, 150, 1, 10, '#1a1a1a'); R(c, x - 6, 160, 13, 14, '#2a2e34'); R(c, x - 4, 163, 9, 3, '#3a7a4a'); R(c, x - 6, 160, 13, 1, '#4a5058'); } // máscara de solda no prego
    { const x = 1830; placaTxt(c, x, 118, 30, 38, '#f2efe6', '', '#000', '#3a2a1e'); R(c, x, 118, 30, 8, '#c8302a'); pxt(c, '1989', x + 15, 119, '#ffffff', { s: 1 }); for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) R(c, x + 2 + k * 5, 129 + r * 6, 3, 4, r === 2 && k === 3 ? '#c8302a' : '#c8c0b0'); } // calendário de 1989
    for (let i = 0; i < 24; i++) { const x = hash(i + 909) * W; R(c, x, 213, 2 + hash(i) * 3, 1, '#c8a050'); } // parafusos e limalha
    ao(c, 0, 212, W, 18, .3);
  };
  POS[108] = POS[110] = POS[99] = POS[90];
  ANI[90] = (c, s, t, camL) => { cada(camL, 480, 140, 160, (sx) => feixe(c, sx, 140, 120, sx + 70, 212, 150, '255,230,170', .06)); poeira(c, t, 36, 90, 60, 210); };
  ANI[108] = (c, s, t, camL) => { cada(camL, 480, 140, 160, (sx) => feixe(c, sx, 140, 120, sx + 40, 212, 140, '140,170,255', .04)); poeira(c, t, 18, 108, 60, 210, 'rgba(180,200,255,.4)'); };
  ANI[110] = (c, s, t, camL) => { cada(camL, 480, 140, 160, (sx) => feixe(c, sx, 140, 120, sx + 90, 212, 170, '255,170,100', .08)); poeira(c, t, 40, 110, 60, 210, 'rgba(255,210,160,.6)'); };

  /* ---------- 91 · Itabuna: calçada, orelhão, banca, árvores, ônibus passando, marquise do cinema piscando ---------- */
  POS[91] = (c) => { R(c, 0, 210, W, 3, '#8a8478'); R(c, 0, 210, W, 1, '#b8b2a4');
    for (let x = 140; x < W; x += 440) orelhao(c, x, 212); for (let x = 300; x < W; x += 880) banca(c, x, 212); for (let x = 40; x < W; x += 330) { R(c, x - 10, 206, 22, 6, '#6a6458'); R(c, x - 9, 206, 20, 1, '#8a8478'); arvore(c, x, 210, 70, x, ['#0e2214', '#1a3a20', '#2a5a2a']); }
    for (let x = 600; x < W; x += 700) { R(c, x, 196, 26, 16, '#2a2e34'); R(c, x + 1, 197, 24, 2, '#4a5058'); for (let k = 0; k < 4; k++) R(c, x + 3 + k * 6, 200, 3, 10, '#1a1c20'); } // lixeira de metal
    for (let x = 0; x < W; x += 260) { R(c, x + 20, 92, 18, 10, '#5a5e64'); R(c, x + 21, 93, 16, 8, '#8a929a'); for (let k = 0; k < 4; k++) R(c, x + 22 + k * 4, 94, 2, 6, '#3a3e44'); R(c, x + 28, 102, 1, 10, '#2a2e34'); } // ar-condicionado de parede
  };
  ANI[91] = (c, s, t, camL) => { { const ox = ((t * 70) % (W + 600)) - 300, sx = ox - camL; if (vis(sx, 130)) onibus(c, sx, 236, '#e8b030', 'CENTRO'); } { const ox = W - ((t * 50 + 900) % (W + 600)) + 200, sx = ox - camL; if (vis(sx, 130)) onibus(c, sx, 262, '#2c8a5a', 'PONTAL'); }
    { const sx = 0 - camL; if (vis(sx, 200)) for (let k = 0; k < 20; k++) R(c, sx + 10 + k * 7, 150, 2, 2, (Math.floor(t * 8) + k) % 3 ? '#ffe88a' : '#5a4a2a'); } // lâmpadas da marquise correndo
    cada(camL, 220, 80, 40, (sx) => feixe(c, sx - 10, 124, 10, sx - 30, 212, 50, '255,232,170', .06));
  };

  /* ---------- 92 · ferro-velho: pneus, geladeiras, pilha de TVs, tambor queimando, placa ---------- */
  POS[92] = (c) => { for (let x = 120; x < W; x += 520) { pneus(c, x, 212, 5); pneus(c, x + 30, 212, 3); }
    for (let x = 400; x < W; x += 700) { for (let k = 0; k < 3; k++) { chapa(c, x + k * 20, 172, 18, 40, pick(['#e8e2d2', '#c8d8c8', '#e8d0a0'], k + x), { riv: false, ferrugem: true }); R(c, x + k * 20 + 14, 180, 1, 10, '#8a8a8a'); } } // geladeiras velhas
    for (let x = 1100; x < W; x += 900) { for (let r = 0; r < 3; r++) for (let k = 0; k < 4 - r; k++) { const tx = x + k * 22 + r * 11, ty = 192 - r * 18; R(c, tx, ty, 20, 18, pick(['#6a4a2a', '#3a3a3e', '#8a7a5a'], k + r)); R(c, tx + 2, ty + 2, 13, 12, '#14181c'); R(c, tx + 16, ty + 4, 2, 2, '#c8a050'); R(c, tx + 16, ty + 9, 2, 2, '#c8a050'); R(c, tx + 3, ty + 3, 3, 2, 'rgba(255,255,255,.2)'); } } // pilha de TVs
    for (let x = 700; x < W; x += 1200) placaTxt(c, x, 130, 66, 14, '#f2efe6', 'CUIDADO CAO', '#c8302a', '#3a2a1a');
    for (let x = 0; x < W; x += 2) if (hash(x + 92) > .7) R(c, x, 210 - hash(x) * 4, 1, 2 + hash(x * 3) * 4, pick(['#5a6a34', '#7a7a3a', '#4a5a2a'], x));
    tambor(c, 2280, 212, '#5a3a2a', 5); ao(c, 0, 212, W, 16, .3);
  };
  ANI[92] = (c, s, t, camL) => { cada(camL, 900, 1100, 100, (sx) => { const qx = sx + 33 + 11, qy = 156; R(c, qx + 2, qy + 2, 13, 12, '#0a1a2a'); for (let j = 0; j < 12; j += 1) R(c, qx + 2, qy + 2 + j, 13, 1, hash(j + Math.floor(t * 14)) > .5 ? '#8a9aaa' : '#3a4a5a'); glow(c, qx + 8, qy + 8, 12, '160,190,220', .2); }); // a TV que ainda liga, com chuvisco
    { const sx = 2280 - camL; if (vis(sx, 40)) { K.fogo(c, sx + 8, 188, t, .7); K.fumaca(c, sx + 8, 170, t, 5, '80,70,66', 1.2); glow(c, sx + 8, 184, 26, '255,140,60', .25); } }
    poeira(c, t, 20, 92, 120, 210, 'rgba(230,200,150,.5)');
  };

  /* ---------- 93 / 109 · subestação: palco de verdade, caixas de som, plateia com bandeirinha, holofotes ---------- */
  POS[93] = (c, v) => { const x = 1500, festa = v !== 109;
    R(c, x - 6, 178, 312, 34, '#2a1a10'); for (let k = 0; k < 300; k += 10) { R(c, x + k, 180, 9, 6, '#8a6040'); R(c, x + k, 180, 9, 1, '#b08a5a'); } listras(c, x, 186, 300, 4, festa ? '#e8433a' : '#5a1a1a', '#f2efe6'); for (let k = 0; k < 300; k += 6) R(c, x + k, 190, 5, 22, k % 12 ? '#1a2a4a' : '#14203a'); // tablado com saia listrada
    for (const sx of [x - 30, x + 300]) { for (let k = 0; k < 2; k++) { const y = 150 + k * 30; R(c, sx, y, 26, 30, '#141414'); R(c, sx + 1, y + 1, 24, 28, '#2a2a2e'); ell(c, sx + 13, y + 18, 8, 8, '#0a0a0a'); ell(c, sx + 13, y + 18, 3, 3, '#3a3a3e'); ell(c, sx + 13, y + 6, 3, 3, '#0a0a0a'); } } // caixas de som
    R(c, x + 200, 150, 1, 30, '#8a929a'); R(c, x + 196, 180, 9, 1, '#5a5e64'); ell(c, x + 200, 149, 2, 3, '#2a2a2e'); // microfone
    for (let k = 0; k < 4; k++) R(c, x + 120 + k * 4, 180 + k * 8, 30, 8, '#6a4a2a'); // degrau
    if (!festa) placaTxt(c, x + 40, 160, 80, 14, '#f2efe6', 'CANCELADO', '#c8302a');
    for (const [hx, hy] of [[x + 30, 100], [x + 270, 100]]) { R(c, hx - 2, hy, 4, 80, '#3a3e44'); R(c, hx - 8, hy - 8, 16, 10, '#1a1a1e'); R(c, hx - 6, hy - 6, 12, 6, festa ? '#fff0c0' : '#3a3a3a'); } };
  const subExtra = (c, v) => { { const x = 640; R(c, x - 2, 118, 184, 94, '#2a2e34'); reboco(c, x, 120, 180, 92, '#b8b4a8', 930); R(c, x - 6, 112, 192, 8, '#5a5e64'); R(c, x - 6, 112, 192, 1, '#8a929a'); for (let k = 0; k < 5; k++) janelaTech(c, x + 10 + k * 34, 136, 20, 22, v !== 109 && k !== 2, k + 30); R(c, x + 76, 172, 26, 40, '#3a4048'); R(c, x + 78, 174, 22, 36, '#4a5058'); placaTxt(c, x + 30, 98, 120, 12, '#f2efe6', 'COELBA · SUBESTACAO', '#2a4a8a'); R(c, x + 150, 90, 2, 22, '#5a5e64'); for (let k = 0; k < 3; k++) R(c, x + 146 + k * 4, 90 - k * 6, 10 - k * 3, 1, '#8a929a'); } // a casa de comando
    for (let x = 0; x < W; x += 2) R(c, x, 214, 2, 3, '#3a3a3e'); R(c, 0, 214, W, 1, '#5a5a62'); for (let x = 40; x < W; x += 260) { R(c, x, 214, 140, 6, '#2a2a2e'); for (let k = 0; k < 140; k += 10) R(c, x + k, 215, 8, 1, '#4a4a50'); } // canaleta de cabos
    for (let x = 1100; x < W; x += 600) for (let k = 0; k < 3; k++) { const cx = x + k * 18; for (let j = 0; j < 16; j++) R(c, cx + 6 - j * .3, 196 + j, 2 + j * .6, 1, j % 6 < 3 ? '#e8602a' : '#f2efe6'); R(c, cx, 211, 14, 2, '#2a2a2e'); }
    for (let i = 0; i < 60; i++) ell(c, hash(i + 931) * W, 226 + hash(i + 932) * 36, 10 + hash(i) * 20, 2, 'rgba(20,20,26,.25)'); ao(c, 0, 212, W, 14, .3); };
  POS[93] = ((orig) => (c, v) => { subExtra(c, v); orig(c, v); })(POS[93]);
  POS[109] = POS[93];
  ANI[93] = (c, s, t, camL) => { const x = 1500 - camL; if (vis(x, 360)) { for (const [hx, ph] of [[x + 30, 0], [x + 270, 1.7]]) { const a = Math.sin(t * .8 + ph) * .5; feixe(c, hx - 6, 96, 12, hx - 6 + Math.sin(a) * 160 - 40, 212, 90, '255,240,190', .1); }
      for (let i = 0; i < 26; i++) { const px2 = x - 120 + i * 22 + (i % 2) * 6, pul = Math.abs(Math.sin(t * 4 + i * 1.3)) > .8 ? 2 : 0; K.gente(c, px2, 214 - pul + 20, 300 + i); if (i % 4 === 0) { R(c, px2 + 4, 196 - pul, 1, 16, '#5a3a20'); R(c, px2 + 5, 196 - pul + Math.round(Math.sin(t * 6 + i)), 8, 5, pick(['#2c8a3a', '#ffe24a', '#2c6ab8'], i)); } } } };
  ANI[109] = (c, s, t, camL) => { const x = 1500 - camL; if (vis(x, 360)) for (let i = 0; i < 6; i++) K.gente(c, x - 40 + i * 70, 234, 340 + i); poeira(c, t, 16, 109, 60, 210, 'rgba(160,180,255,.35)'); };

  /* ---------- 94 · hospital refeito: janela pra noite, portas vaivém, posto da enfermagem, corrimão, cadeiras de espera ---------- */
  function buildHosp2() { const [cv, c] = mk(W, LH);
    R(c, 0, 0, W, 30, '#d8e0d8'); for (let x = 0; x < W; x += 30) { R(c, x, 0, 29, 29, '#e8f0e8'); R(c, x, 0, 29, 1, '#f8fff8'); for (let k = 0; k < 6; k++) R(c, x + 2 + hash(k + x) * 24, 3 + hash(k * 3 + x) * 22, 1, 1, '#b8c0b8'); } R(c, 0, 28, W, 4, '#a8b8a8');
    reboco(c, 0, 32, W, 98, '#cfe0d0', 94); ao(c, 0, 46, W, 14, .12);
    R(c, 0, 128, W, 84, '#5a9a8a'); for (let y = 132; y < 212; y += 6) for (let x = (y / 6 % 2) * 6; x < W; x += 12) { R(c, x, y, 11, 5, '#6aaa98'); R(c, x, y, 11, 1, '#8ac8b8'); R(c, x + 10, y, 1, 5, '#4a8a7a'); } R(c, 0, 126, W, 4, '#3a6a5a'); R(c, 0, 126, W, 1, '#6a9a8a');
    R(c, 0, 148, W, 3, '#c8c0a8'); R(c, 0, 148, W, 1, '#f2ead6'); for (let x = 20; x < W; x += 60) R(c, x, 151, 2, 3, '#8a8478'); // corrimão
    for (let x = 220; x < W; x += 600) { if (x === 1420) continue; R(c, x - 3, 44, 76, 70, '#5a6a6a'); R(c, x, 47, 70, 64, '#0a1430'); for (let k = 0; k < 18; k++) R(c, x + hash(k + x) * 68, 48 + hash(k * 3) * 30, 1, 1, '#f4f0ff'); ell(c, x + 52, 60, 6, 6, '#f2ecd0'); ell(c, x + 50, 58, 2, 2, '#d8d2b8'); for (let k = 0; k < 70; k += 8) { const h = 10 + hash(k + x) * 18; R(c, x + k, 111 - h, 7, h, '#141c30'); for (let q = 0; q < h - 4; q += 4) if (hash(k + q + x) > .6) R(c, x + k + 2, 111 - h + 2 + q, 1, 1, '#ffd27a'); } R(c, x + 34, 47, 2, 64, '#5a6a6a'); R(c, x, 78, 70, 2, '#5a6a6a'); R(c, x - 5, 114, 80, 4, '#e8f0e8'); }
    for (let x = 520; x < W; x += 600) { R(c, x - 4, 112, 88, 100, '#3a5a5a'); for (const dx of [0, 41]) { R(c, x + dx, 116, 39, 96, '#e8ece0'); R(c, x + dx, 116, 39, 2, '#ffffff'); R(c, x + dx + 37, 116, 2, 96, '#b8bcb0'); ell(c, x + dx + 20, 140, 9, 9, '#5a6a6a'); ell(c, x + dx + 20, 140, 8, 8, '#2a4050'); ell(c, x + dx + 18, 138, 3, 3, '#5a8aa0'); R(c, x + dx + 4, 190, 31, 18, '#c8ccc0'); for (let k = 0; k < 6; k++) R(c, x + dx + 6, 192 + k * 3, 27, 1, '#a8aca0'); } placaTxt(c, x + 2, 96, 76, 12, '#2a6a5a', 'CENTRO CIRURGICO', '#ffffff'); R(c, x + 32, 86, 16, 8, '#3a0a0a'); }
    for (let x = 100; x < W; x += 300) { if (x === 1300) continue; R(c, x - 10, 60, 120, 2, '#8a9aa8'); for (let k = 0; k < 40; k += 4) { R(c, x - 10 + k, 62, 3, 70, k % 8 ? '#8ac8d8' : '#6aa8b8'); R(c, x - 10 + k, 62, 1, 70, '#a8e0f0'); }
      R(c, x + 40, 176, 64, 6, '#f2f2ee'); R(c, x + 40, 172, 20, 6, '#ffffff'); R(c, x + 41, 173, 18, 1, '#e0e0dc'); R(c, x + 40, 182, 64, 2, '#8a929a'); for (const lx of [x + 42, x + 100]) { R(c, lx, 184, 2, 24, '#8a929a'); ell(c, lx + 1, 209, 2, 2, '#2a2a2e'); } R(c, x + 38, 160, 3, 24, '#8a929a'); R(c, x + 62, 172, 40, 6, '#8ab8d8'); for (let k = 0; k < 40; k += 4) R(c, x + 62 + k, 172, 2, 6, '#7aa8c8'); R(c, x + 62, 178, 40, 4, '#7aa8c8');
      R(c, x + 112, 120, 1, 92, '#b8c0c8'); R(c, x + 108, 120, 9, 1, '#b8c0c8'); R(c, x + 109, 122, 7, 10, 'rgba(200,230,255,.8)'); R(c, x + 109, 128, 7, 4, '#e8d84a'); lin(c, x + 112, 132, x + 92, 174, 'rgba(200,230,255,.6)');
      R(c, x + 10, 160, 22, 52, '#2a5a3a'); R(c, x + 12, 162, 6, 48, '#4a8a5a'); R(c, x + 30, 162, 2, 48, '#1a3a2a'); R(c, x + 12, 152, 18, 8, '#c8a050'); R(c, x + 13, 152, 6, 2, '#f0d080'); pxt(c, 'E.R.', x + 21, 175, '#f2efe6', { s: 1 }); R(c, x + 64, 136, 30, 22, '#3a3e44'); R(c, x + 62, 158, 34, 4, '#5a5e64'); }
    { const x = 1360; R(c, x - 2, 150, 164, 62, '#e8e2d2'); R(c, x, 152, 160, 60, '#c8d8d0'); R(c, x, 152, 160, 3, '#ffffff'); for (let k = 0; k < 160; k += 20) R(c, x + k, 156, 1, 56, '#a8b8b0'); R(c, x + 10, 140, 18, 10, '#2a2a2e'); R(c, x + 12, 136, 14, 4, '#c8302a'); R(c, x + 40, 144, 24, 6, '#f2efe6'); R(c, x + 42, 142, 20, 2, '#f2efe6'); R(c, x + 80, 130, 2, 20, '#3a3a3e'); R(c, x + 76, 126, 14, 6, '#3a6a4a'); R(c, x + 110, 138, 26, 12, '#2a3a2a'); R(c, x + 112, 140, 22, 8, '#5ae88a'); placaTxt(c, x + 10, 50, 140, 16, '#2a6a5a', 'HOSPITAL SAO JOSE', '#ffffff'); R(c, x + 74, 70, 12, 4, '#e8433a'); R(c, x + 78, 66, 4, 12, '#e8433a'); placaTxt(c, x + 40, 112, 80, 10, '#f2efe6', 'ENFERMAGEM', '#2a6a5a'); }
    for (let x = 340; x < W; x += 900) { placaTxt(c, x, 70, 40, 50, '#f2efe6', '', '#000'); R(c, x + 2, 72, 36, 10, '#2c6ab8'); pxt(c, 'VACINE', x + 20, 74, '#ffffff', { s: 1 }); ell(c, x + 20, 98, 8, 8, '#f2c8a0'); R(c, x + 12, 90, 16, 4, '#3a2a1a'); R(c, x + 16, 96, 2, 2, '#2a2a2a'); R(c, x + 22, 96, 2, 2, '#2a2a2a'); R(c, x + 17, 102, 6, 1, '#c8302a'); pxt(c, '1989', x + 20, 110, '#2c6ab8', { s: 1 }); }
    for (let x = 760; x < W; x += 600) extintor(c, x, 160);
    for (let x = 2030; x < 2190; x += 22) { R(c, x, 186, 18, 4, '#3a6ab8'); R(c, x + 1, 186, 16, 1, '#5a8ad8'); R(c, x, 170, 18, 16, '#2a5aa8'); R(c, x + 1, 171, 16, 2, '#4a7ac8'); R(c, x + 2, 190, 2, 22, '#5a5e64'); R(c, x + 14, 190, 2, 22, '#5a5e64'); } R(c, 2026, 205, 164, 2, '#5a5e64'); // cadeiras de espera
    chao(c, 'ladrilho', 94); for (let x = 30; x < W; x += 90) feixeFixo(c, x + 20, 216, 26); ao(c, 0, 212, W, 12, .2); cadeiraRodas(c, 900, 212);
    pos(94, c, 0); return cv; }
  ANI[94] = (c, s, t, camL) => { { const sx = 1360 - camL; if (vis(sx, 170)) { relogio(c, sx + 80, 92, 9, t * 6); } }
    cada(camL, 600, 520, 90, (sx) => { const on = Math.floor(t * 1.5) % 2; R(c, sx + 34, 88, 12, 4, on ? '#ff3a2a' : '#5a1a1a'); if (on) glow(c, sx + 40, 90, 12, '255,58,42', .4); });
    cada(camL, 600, 220, 80, (sx, i, wx) => { if (wx !== 1420) feixe(c, sx, 112, 70, sx - 30, 212, 100, '170,190,255', .05); });
  };

  /* ---------- 95 · porto refeito: Ilhéus do outro lado da baía (catedral, farol), barcos, armazém, sacas, empilhadeira ---------- */
  FUNDO[95] = (c, s, t, camL) => { paralaxe(c, longe('95a', () => { const [cv, c2] = mk(1600, LH); for (let x = 0; x < 1600; x++) { const h = 34 + Math.sin(x / 120) * 14 + Math.sin(x / 33) * 4; R(c2, x, 150 - h, 1, h, '#4a6a64'); R(c2, x, 150 - h, 1, 1, '#6a8a80'); }
      for (let k = 0; k < 90; k++) { const x = 300 + hash(k) * 700, h = 6 + hash(k + 3) * 14, w = 6 + hash(k + 5) * 8; R(c2, x, 150 - h, w, h, pick(['#e8d8c8', '#d8c0a8', '#c8d0c8', '#e8c8b0'], k)); R(c2, x, 150 - h, w, 1, '#a85a3a'); for (let q = 2; q < w - 1; q += 3) R(c2, x + q, 150 - h + 3, 1, 2, '#5a6a7a'); }
      { const x = 640; R(c2, x, 112, 40, 38, '#f2ece0'); R(c2, x + 14, 100, 12, 12, '#f2ece0'); ell(c2, x + 20, 98, 7, 6, '#7aa8b8'); R(c2, x + 19, 88, 2, 6, '#5a5a5a'); for (const tx of [x - 8, x + 40]) { R(c2, tx, 96, 8, 54, '#f2ece0'); R(c2, tx + 1, 90, 6, 6, '#e8e0d0'); R(c2, tx + 2, 84, 4, 6, '#7aa8b8'); R(c2, tx + 2, 104, 4, 6, '#5a6a7a'); } for (let k = 0; k < 4; k++) R(c2, x + 6 + k * 8, 124, 4, 10, '#5a6a7a'); R(c2, x + 16, 136, 8, 14, '#5a4a3a'); } // a catedral de São Sebastião
      { const x = 1300; for (let j = 0; j < 40; j += 2) R(c2, x - 4 + j * .05, 150 - j, 8 - j * .1, 2, j % 8 < 4 ? '#f2efe6' : '#c8302a'); R(c2, x - 4, 104, 8, 6, '#2a2a2a'); R(c2, x - 3, 105, 6, 4, '#ffe88a'); } return cv; }), camL, .18);
    { const fx = ((1300 - camL * .18) % 1600 + 1600) % 1600; if (fx < LW + 40) { const a = Math.sin(t * 1.5); feixe(c, fx, 106, 2, fx + a * 120, 120, 8, '255,240,180', .12); } }
    for (let i = 0; i < 4; i++) { const bx = ((i * 260 + t * 4 * (i % 2 ? 1 : -1) - camL * .5) % 1100 + 1100) % 1100 - 100, by = 160 + i * 9 + Math.sin(t * 1.6 + i) * 1.2; if (bx < -60 || bx > LW + 20) continue; const cor = pick(['#e8433a', '#2c6ab8', '#f2efe6', '#3c8a3a'], i); R(c, bx, by, 34, 6, sh(cor, .6)); R(c, bx + 2, by, 30, 2, cor); R(c, bx + 4, by + 6, 26, 1, sh(cor, .4)); R(c, bx + 12, by - 8, 10, 8, '#f2efe6'); R(c, bx + 14, by - 6, 3, 3, '#5a7a9a'); R(c, bx + 26, by - 16, 1, 16, '#5a3a22'); lin(c, bx + 26, by - 16, bx + 4, by - 2, '#8a8478'); R(c, bx - 4, by + 7, 42, 1, 'rgba(255,255,255,.35)'); } };
  POS[95] = (c) => { R(c, 0, 200, W, 12, '#5a5448'); R(c, 0, 200, W, 1, '#8a8478'); for (let x = 0; x < W; x += 24) R(c, x, 200, 1, 12, '#3a3630'); for (let x = 30; x < W; x += 90) { ell(c, x, 206, 6, 5, '#141416'); ell(c, x, 206, 3, 2, '#2a2a2e'); } // muro do cais com pneus de defensa
    { const x = 560; R(c, x - 2, 96, 304, 116, '#3a3026'); for (let k = 0; k < 300; k += 6) { R(c, x + k, 98, 6, 114, k % 12 ? '#8a7a64' : '#7a6a54'); R(c, x + k, 98, 1, 114, '#a8987e'); } for (let k = 0; k < 304; k += 8) R(c, x - 2 + k, 86, 8, 12, k % 16 ? '#6a5a4a' : '#5a4a3a'); R(c, x - 6, 84, 312, 3, '#3a3026'); R(c, x + 100, 140, 100, 72, '#1a1410'); for (let k = 0; k < 100; k += 10) R(c, x + 100 + k, 140, 1, 72, '#2a2018'); sacos(c, x + 108, 212, 12); placaTxt(c, x + 60, 104, 180, 16, '#e8e2d2', 'ARMAZEM 3 · CACAU DA BAHIA', '#7a2a14'); for (const lx of [x + 30, x + 260]) { R(c, lx, 130, 20, 18, '#2a3a4a'); R(c, lx + 1, 131, 18, 16, '#9ab8c8'); R(c, lx + 9, 131, 1, 16, '#2a3a4a'); } } // o armazém de cacau
    sacos(c, 2140, 212, 16); sacos(c, 2240, 212, 8, '#c8aa7a');
    for (let x = 160; x < W; x += 400) { R(c, x, 196, 8, 8, '#2a2a2e'); R(c, x - 1, 194, 10, 3, '#3a3a3e'); R(c, x + 1, 195, 6, 1, '#5a5a62'); caida(c, x + 4, 196, x + 50, 212, 6, '#c8b88a'); } // cabeços com cabo
    for (let x = 420; x < W; x += 520) postePublico(c, x, 200, 100);
    { const x = 1900; R(c, x, 186, 34, 18, '#e8b030'); R(c, x, 186, 34, 2, '#ffd84a'); R(c, x + 4, 172, 14, 14, '#2a3a4a'); R(c, x + 6, 174, 10, 10, '#9ab8c8'); R(c, x + 34, 160, 3, 44, '#3a3e44'); R(c, x + 36, 196, 14, 3, '#5a5e64'); R(c, x + 36, 200, 14, 2, '#5a5e64'); for (const wx of [x + 8, x + 26]) { ell(c, wx, 206, 5, 5, '#141416'); ell(c, wx, 206, 2, 2, '#5a5e64'); } } // empilhadeira
    ao(c, 0, 212, W, 10, .25);
  };
  ANI[95] = (c, s, t, camL) => { { const sx = 1200 + 760 - camL; if (vis(sx, 60)) K.fumaca(c, sx + 10, 20, t, 7, '70,64,64', 1.6); } cada(camL, 520, 420, 30, (sx) => glow(c, sx + 17, 106, 10, '255,240,190', .15)); };

  /* ---------- 96 · fábrica refeita: passarela, prensas, engrenagens gigantes, painéis, o MK-1 no andaime ---------- */
  function buildFab2() { const [cv, c] = mk(W, LH);
    R(c, 0, 0, W, 212, '#33373f'); for (let x = 0; x < W; x += 200) { R(c, x + 40, 0, 120, 30, '#9ab8d0'); for (let j = 0; j < 30; j++) R(c, x + 40, j, 120, 1, `rgba(255,255,255,${(.25 - j * .008).toFixed(3)})`); for (let k = 0; k < 120; k += 20) R(c, x + 40 + k, 0, 2, 30, '#2a2e34'); R(c, x + 40, 14, 120, 2, '#2a2e34'); }
    for (let x = 0; x < W; x += 80) chapa(c, x, 40, 80, 172, '#454b54', { passo: 14, dens: .05, ferrugem: hash(x) > .7 }); viga(c, 0, 30, W, 12, '#e8a020');
    for (let x = 0; x < W; x += 160) { R(c, x + 76, 40, 8, 172, '#2a2e34'); R(c, x + 77, 40, 2, 172, '#5a606a'); for (let j = 48; j < 212; j += 16) { R(c, x + 74, j, 12, 2, '#1e2228'); R(c, x + 78, j, 1, 1, '#9aa2aa'); } } // pilares de aço
    for (const x of [700, 1500, 2250]) { engrenagem(c, x, 120, 34, 0, '#3e444c', x); engrenagem(c, x + 52, 90, 20, 0, '#4a5058', x + 1); } // engrenagens gigantes ao fundo (giram no draw)
    { const x = 900; R(c, x, 52, 520, 34, '#1a1c20'); R(c, x + 2, 54, 516, 30, '#c8962a'); R(c, x + 4, 56, 512, 2, '#f0cc3a'); R(c, x + 2, 82, 516, 2, '#8a6418'); pxt(c, 'DOURADO ROBOTICA', x + 260, 62, '#1c1408', { s: 2 }); for (let k = 12; k < 520; k += 40) R(c, x + k, 86, 2, 8, '#2a2e34'); }
    for (let x = 0; x < W; x += 2) { R(c, x, 100, 2, 4, '#2a2e34'); } R(c, 0, 100, W, 1, '#6a7078'); for (let x = 0; x < W; x += 12) { R(c, x, 104, 1, 12, '#5a606a'); } R(c, 0, 92, W, 2, '#e8a020'); for (let x = 0; x < W; x += 12) R(c, x, 94, 1, 6, '#5a606a'); // passarela com guarda-corpo
    for (let x = 60; x < W; x += 420) { cano(c, x, 122, 300, 6, '#8a929a', false); cano(c, x + 300, 122, 90, 6, '#8a929a', true); R(c, x + 120, 118, 12, 14, '#c8302a'); ell(c, x + 126, 116, 6, 2, '#e8433a'); }
    for (let x = 140; x < W; x += 360) { R(c, x, 42, 1, 46, '#1a1a1a'); R(c, x - 3, 86, 7, 3, '#3a3e44'); chapa(c, x - 10, 130, 20, 26, '#d6c6a0', { riv: true, passo: 6 }); R(c, x - 6, 122, 12, 8, '#5c646e'); R(c, x - 4, 125, 8, 2, '#14161a'); lin(c, x, 89, x, 122, '#1a1a1a'); }
    { const x = 1620; for (let k = 0; k < 4; k++) { R(c, x - 10, 60 + k * 36, 140, 3, '#e8a020'); listras(c, x - 10, 63 + k * 36, 140, 1); } for (const lx of [x - 10, x + 126]) R(c, lx, 56, 4, 156, '#c88a18'); for (let k = 0; k < 4; k++) lin(c, x - 6, 60 + k * 36, x + 126, 96 + k * 36, '#a87a18');
      chapa(c, x + 36, 96, 48, 60, '#c8b890', { passo: 8 }); R(c, x + 44, 64, 32, 30, '#9a8a6a'); R(c, x + 48, 72, 24, 6, '#14161a'); R(c, x + 50, 74, 6, 2, '#ff3a2a'); R(c, x + 64, 74, 6, 2, '#ff3a2a'); chapa(c, x + 14, 100, 20, 44, '#a89870', { riv: false }); chapa(c, x + 86, 100, 20, 44, '#a89870', { riv: false }); R(c, x + 42, 156, 14, 56, '#8a7a5a'); R(c, x + 64, 156, 14, 56, '#8a7a5a'); R(c, x + 50, 110, 20, 20, '#14161a'); for (let k = 0; k < 6; k++) R(c, x + 50 + k * 3, 112, 2, 16, '#3a3e44'); placaTxt(c, x + 30, 40, 60, 12, '#1a1a1e', 'MK-1', '#ffd24a'); } // o primeiro gigante no andaime
    for (const x of [1300, 1880]) { chapa(c, x, 150, 70, 62, '#3a4048', { passo: 10 }); R(c, x + 4, 154, 62, 4, '#c8962a'); for (let k = 0; k < 3; k++) crt(c, x + 6 + k * 20, 160, 16, 12, 0, k === 1 ? 'ambar' : 'verde', k + x); for (let k = 0; k < 10; k++) R(c, x + 6 + k * 6, 178, 4, 3, pick(['#e8433a', '#5ae85a', '#ffd24a', '#3a3a3e'], k + x)); for (let k = 0; k < 4; k++) ell(c, x + 10 + k * 16, 190, 3, 3, '#1a1a1e'); }
    for (const [x, s2] of [[540, 'PERIGO ALTA TENSAO'], [1460, 'AREA RESTRITA'], [2300, 'USE EPI']]) { placaTxt(c, x, 156, s2.length * 4 + 10, 12, '#e8c218', s2, '#1a1a1a'); }
    listras(c, 0, 206, W, 6); chao(c, 'chapa', 96); pos(96, c, 0); ao(c, 0, 212, W, 14, .3);
    for (let x = 0; x < W; x += 2) if (hash(x + 960) > .93) ell(c, x, 230 + hash(x) * 30, 4 + hash(x * 2) * 6, 1, 'rgba(10,10,14,.4)');
    return cv; }
  ANI[96] = (c, s, t, camL) => { for (const x of [700, 1500, 2250]) { const sx = x - camL; if (vis(sx, 80)) { engrenagem(c, sx, 120, 34, t, '#3e444c', x); engrenagem(c, sx + 52, 90, 20, -t * 1.7, '#4a5058', x + 1); } }
    cada(camL, 600, 470, 50, (sx, i, wx) => { if (wx === 1670) return; const q = Math.max(0, Math.sin(t * 2.4)), py = 100 + q * 50; R(c, sx - 22, 96, 44, 8, '#2a2e34'); listras(c, sx - 22, 100, 44, 3); for (const lx of [sx - 22, sx + 18]) R(c, lx, 104, 4, 104, '#3a3e44'); R(c, sx - 3, 104, 6, py - 104, '#c8d0d8'); R(c, sx - 2, 104, 2, py - 104, '#ffffff'); chapa(c, sx - 16, py, 32, 10, '#5a606a', { passo: 6 }); R(c, sx - 18, 200, 36, 8, '#2a2e34'); if (q > .97) { faisca(c, sx, 200, t, sx); K.fumaca(c, sx, 196, t, 3, '200,200,210', .7); } }); // prensa hidráulica
    cada(camL, 800, 300, 20, (sx) => { if (Math.sin(t * 1.3 + sx) > .2) K.fumaca(c, sx, 200, t, 4, '210,210,220', .9); }); // respiro de vapor
    poeira(c, t, 20, 96, 30, 200, 'rgba(255,220,160,.35)');
    cada(camL, 200, 40, 140, (sx) => feixe(c, sx, 30, 120, sx + 30, 212, 150, '200,220,255', .035));
  };

  /* ---------- 98 · laboratório refeito: cadeira da consciência, computadores de fita, cabos, bancada com frascos ---------- */
  function buildLab2() { const [cv, c] = mk(W, LH);
    R(c, 0, 0, W, 212, '#121619'); for (let x = 0; x < W; x += 60) chapa(c, x, 20, 60, 192, '#1e2429', { passo: 12, dens: .05 });
    R(c, 0, 0, W, 20, '#0a0c0e'); for (let x = 0; x < W; x += 40) { R(c, x, 14, 38, 4, '#1a1e22'); } for (let x = 0; x < W; x += 120) caida(c, x, 22, x + 120, 22, 14, '#0a0a0a'); for (let x = 60; x < W; x += 120) caida(c, x, 24, x + 120, 24, 20, '#1a2a1a');
    for (let x = 40; x < W; x += 200) { cano(c, x, 20, 192, 5, '#2e3e2e', true, 30); cano(c, x + 100, 20, 60, 4, '#4a2e22', true, 20); }
    for (const x of [560, 1240, 2020]) { for (let k = 0; k < 3; k++) { const cx = x + k * 34; R(c, cx, 70, 30, 120, '#c8c4b4'); R(c, cx, 70, 30, 2, '#e8e4d4'); R(c, cx + 28, 70, 2, 120, '#8a8678'); R(c, cx + 3, 76, 24, 34, '#2a2a2e'); for (const ry of [84, 102]) { ell(c, cx + 9, ry, 5, 5, '#1a1a1e'); ell(c, cx + 21, ry, 5, 5, '#1a1a1e'); } for (let q = 0; q < 8; q++) R(c, cx + 4 + q * 3, 116, 2, 2, pick(['#e8433a', '#5ae85a', '#ffd24a'], q + k)); R(c, cx + 4, 124, 22, 30, '#b8b4a4'); for (let q = 0; q < 5; q++) R(c, cx + 6, 128 + q * 5, 18, 1, '#8a8678'); } } // computadores de fita
    for (let x = 300; x < W; x += 700) { R(c, x - 4, 140, 128, 30, '#3a3026'); R(c, x - 4, 140, 128, 2, '#5a4a3a'); for (let k = 0; k < 20; k++) R(c, x + k * 6, 146, 4, 3, pick(['#e8433a', '#5ae85a', '#e8c24c', '#3a3a3e'], k)); }
    { const x = 1520; R(c, x - 20, 30, 240, 14, '#2a3a2a'); pxt(c, 'PROJETO CONSCIENCIA', x + 100, 34, '#5ae88a', { s: 1 }); R(c, x + 60, 196, 80, 16, '#2a2e34'); R(c, x + 62, 196, 76, 2, '#5a606a'); R(c, x + 80, 150, 40, 8, '#3a2a2a'); R(c, x + 82, 150, 36, 2, '#5a3a3a'); R(c, x + 80, 120, 8, 38, '#3a2a2a'); R(c, x + 84, 158, 32, 38, '#2a2e34'); for (const lx of [x + 76, x + 120]) R(c, lx, 146, 4, 18, '#3a2a2a'); R(c, x + 86, 108, 28, 6, '#9aa2aa'); ell(c, x + 100, 106, 16, 8, '#8a929a'); ell(c, x + 100, 104, 14, 6, '#b8c0c8'); for (let k = 0; k < 6; k++) { caida(c, x + 88 + k * 5, 102, x + 40 + k * 30, 22, 18, k % 2 ? '#c83a2a' : '#2a6ab8'); } for (let k = 0; k < 8; k++) R(c, x + 30 + k * 4, 100, 2, 2, '#ffd24a'); } // a cadeira
    { const x = 1860; R(c, x, 176, 110, 6, '#3a3e44'); R(c, x, 176, 110, 1, '#6a7078'); for (const lx of [x + 4, x + 102]) R(c, lx, 182, 4, 30, '#2a2e34'); chapa(c, x + 20, 154, 40, 22, '#8a929a', { riv: true, passo: 5 }); R(c, x + 64, 162, 20, 14, '#8a929a'); R(c, x + 66, 160, 16, 6, '#14161a'); R(c, x + 68, 162, 12, 2, '#3a0a0a'); for (let k = 0; k < 5; k++) lin(c, x + 40, 156, x + 40 + k * 8, 140, '#c83a2a'); } // o P-0 aberto na bancada
    for (let x = 900; x < W; x += 900) { R(c, x, 176, 90, 4, '#4a4a50'); for (const lx of [x + 4, x + 82]) R(c, lx, 180, 4, 32, '#2a2e34'); for (let k = 0; k < 5; k++) { const fx = x + 8 + k * 16, cor = pick(['#5ae88a', '#ff5ac8', '#5ac8ff', '#ffd24a'], k); R(c, fx + 2, 160, 4, 6, 'rgba(200,230,255,.5)'); ell(c, fx + 4, 170, 6, 6, 'rgba(200,230,255,.35)'); ell(c, fx + 4, 172, 5, 3, cor); } }
    chao(c, 'grade', 98); for (let x = 0; x < W; x += 24) for (let y = 216; y < LH; y += 6) if (hash(x + y) > .85) R(c, x + 4, y, 14, 1, 'rgba(90,232,138,.15)'); ao(c, 0, 212, W, 16, .35);
    for (let k = 0; k < 14; k++) { const x0 = hash(k + 98) * W; caida(c, x0, 214, x0 + 60 + hash(k) * 80, 216, 3, pick(['#1a1a1a', '#2a1a1a', '#1a2a1a'], k)); }
    pos(98, c, 0); return cv; }
  ANI[98] = (c, s, t, camL) => { for (const x of [560, 1240, 2020]) { const sx = x - camL; if (!vis(sx, 120)) continue; for (let k = 0; k < 3; k++) { const cx = sx + k * 34; for (const [ry, dir] of [[84, 1], [102, -1]]) for (const rx of [cx + 9, cx + 21]) { const a = t * 3 * dir + k; for (let q = 0; q < 3; q++) R(c, rx + Math.cos(a + q * 2.1) * 3, ry + Math.sin(a + q * 2.1) * 3, 1, 1, '#8a8a90'); } for (let q = 0; q < 8; q++) if (Math.sin(t * 5 + q + k * 3) > .4) R(c, cx + 4 + q * 3, 116, 2, 2, '#ffffff'); } }
    { const sx = 1520 - camL; if (vis(sx, 200)) { const p = (Math.sin(t * 2) + 1) / 2; glow(c, sx + 100, 104, 18 + p * 8, '90,232,138', .25 + p * .15); for (let k = 0; k < 8; k++) if ((Math.floor(t * 6) + k) % 4 === 0) R(c, sx + 30 + k * 4, 100, 2, 2, '#ffffff'); } }
    cada(camL, 900, 900, 100, (sx) => { for (let k = 0; k < 5; k++) { const q = (t * 1.2 + k * .3) % 1; R(c, sx + 11 + k * 16 + Math.sin(t * 4 + k) * 1, 168 - q * 14, 1, 1, '#ffffff'); } });
    poeira(c, t, 24, 98, 40, 210, 'rgba(120,255,170,.4)');
  };

  /* ---------- 97 · fazenda: varanda da casa-grande, curral, trator velho, lampião balançando ---------- */
  POS[97] = (c) => { const x = 1300; for (let k = 0; k < 7; k++) { R(c, x - 6 + k * 42, 112, 6, 88, '#f2ece0'); R(c, x - 5 + k * 42, 112, 2, 88, '#ffffff'); R(c, x - 6 + k * 42, 112, 6, 3, '#d8d0c0'); } R(c, x - 20, 184, 280, 3, '#8a6a48'); for (let k = 0; k < 280; k += 6) R(c, x - 20 + k, 187, 2, 13, '#7a5a38'); // varanda com colunas e balaústre
    for (let k = 0; k < 220; k += 30) { R(c, 2000 + k, 176, 4, 36, '#6a4a2a'); } for (const yy of [182, 194]) R(c, 2000, yy, 214, 3, '#8a6a44'); // curral
    { const x2 = 360; ell(c, x2 + 40, 196, 16, 16, '#141416'); ell(c, x2 + 40, 196, 8, 8, '#5a3a2a'); ell(c, x2 + 6, 204, 8, 8, '#141416'); ell(c, x2 + 6, 204, 4, 4, '#5a3a2a'); R(c, x2, 180, 34, 16, '#3a6a3a'); R(c, x2, 180, 34, 2, '#5a8a5a'); R(c, x2 + 20, 166, 16, 16, '#3a6a3a'); R(c, x2 + 22, 168, 12, 8, '#2a3a4a'); R(c, x2 + 6, 170, 3, 10, '#2a2a2e'); for (let i = 0; i < 8; i++) R(c, x2 + hash(i) * 34, 182 + hash(i * 3) * 12, 2, 2, 'rgba(140,70,30,.6)'); } // trator velho
    sacos(c, 880, 212, 6); for (let x = 0; x < W; x += 2) if (hash(x + 97) > .6) R(c, x, 209 - hash(x) * 6, 1, 3 + hash(x * 2) * 5, pick(['#1e3a1a', '#2a4a22', '#14281a'], x)); };
  ANI[97] = (c, s, t, camL) => { const sx = 1420 - camL; if (vis(sx, 200)) { for (const lx of [sx - 60, sx + 60]) { const a = Math.sin(t * 1.4 + lx) * 2; R(c, lx, 112, 1, 10, '#2a2a2a'); R(c, lx - 3 + a, 122, 7, 8, '#3a2a1a'); R(c, lx - 2 + a, 123, 5, 6, '#ffd27a'); glow(c, lx + a, 126, 14, '255,210,120', .35); } } };

  /* ---------- 99 · chamas: cinzas no ar e reflexo do fogo no piso ---------- */
  ANI[99] = (c, s, t, camL) => { for (let i = 0; i < 30; i++) { const q = (t * .15 + hash(i + 991)) % 1, x = (hash(i + 992) * LW + Math.sin(t * .6 + i) * 30) % LW, y = 20 + q * 200; R(c, x, y, 2, 1, '#5a504a'); } c.save(); c.globalCompositeOperation = 'lighter'; for (let y = 214; y < LH; y += 2) { c.fillStyle = `rgba(255,110,40,${(.07 + Math.sin(t * 8 + y * .3) * .02).toFixed(3)})`; c.fillRect(0, y, LW, 1); } c.restore(); };

  /* ---------- 90 / 108 / 110 · OFICINA DO PONTAL (1989) ---------- */
  function buildOficina(variante) { const [cv, c] = mk(W, LH), noite = variante === 108, fim = variante === 110;
    // paredes de tijolo com reboco descascado e janelões para a baía do Pontal
    tijolos(c, 0, 40, W, 172, '#9a5a3a', 90); for (let i = 0; i < 30; i++) { const rx = hash(i + 4) * W, rw = 16 + hash(i + 5) * 40, ry = 50 + hash(i + 6) * 100, rh = 10 + hash(i) * 22; reboco(c, rx, ry, rw, rh, '#c8b496', i); R(c, rx, ry, rw, 1, '#6a4a34'); R(c, rx - 1, ry, 1, rh, '#6a4a34'); R(c, rx, ry + rh, rw, 1, 'rgba(40,20,10,.35)'); for (let k = 0; k < rw; k += 3) if (hash(k + i) > .6) R(c, rx + k, ry + rh, 2, 1 + hash(k) * 3, '#c8b496'); }
    R(c, 0, 30, W, 12, '#3a2a1e'); viga(c, 0, 30, W, 10, '#6a4a30'); for (let x = 0; x < W; x += 120) { R(c, x, 40, 8, 172, '#4a3020'); R(c, x + 1, 40, 2, 172, '#6a4a30'); }
    for (let x = 140; x < W; x += 480) { R(c, x - 2, 64, 124, 78, '#3a2414'); R(c, x, 66, 120, 74, noite ? '#0e1830' : fim ? '#f4a868' : '#9ad0f0'); for (let i = 0; i < 4; i++) R(c, x + i * 30, 66, 2, 74, '#3a2414'); R(c, x, 102, 120, 2, '#3a2414');
      if (!noite) { R(c, x, 116, 120, 24, fim ? '#c86a3a' : '#3a8ab8'); for (let k = 0; k < 20; k++) R(c, x + hash(k + x) * 118, 118 + hash(k) * 20, 6, 1, fim ? '#ffd8a0' : '#9ad8f0'); ell(c, x + 80, 116, 30, 8, fim ? '#6a4a3a' : '#3a6a3a'); for (let k = 0; k < 6; k++) R(c, x + 60 + k * 6, 108 - hash(k) * 4, 4, 6, pick(['#f2efe6', '#e8c24c', '#c8604a'], k)); }
      else { for (let k = 0; k < 14; k++) R(c, x + hash(k + x) * 118, 68 + hash(k * 3) * 40, 1, 1, '#f4f0ff'); R(c, x, 120, 120, 20, '#0a1424'); for (let k = 0; k < 8; k++) R(c, x + 10 + k * 13, 118, 2, 2, hash(k) > .5 ? '#ffd27a' : '#2a2a3a'); }
      R(c, x - 4, 140, 128, 4, '#6a4a30'); for (let k = 0; k < 5; k++) R(c, x + 8 + k * 24, 132, 6, 8, pick(['#3a7a3a', '#b8302a', '#c8a050'], k + x)); }
    // pôsteres de 1989, quadro de ferramentas, prateleiras, bancadas e invenções
    for (let x = 60; x < W; x += 360) { ferramentas(c, x, 80, 48, 34); prateleira(c, x + 260, 70, 70, 3, x); }
    const cart = [['MOTOR E-1', '#e8433a'], ['COPA 90', '#2c8a3a'], ['FORRO NO PONTAL', '#e8b030'], ['ILHEUS 1989', '#2c6ab8']]; cart.forEach(([s, col], i) => { const x = 330 + i * 560; R(c, x - 1, 70, 52, 34, '#1a1410'); R(c, x, 71, 50, 32, '#efe4c6'); R(c, x, 71, 50, 8, col); pxt(c, s.slice(0, 9), x + 25, 73, '#ffffff', { s: 1 }); for (let k = 0; k < 4; k++) R(c, x + 4, 84 + k * 4, 30 + hash(k + i) * 12, 1, '#8a7a60'); });
    for (let x = 200; x < W; x += 300) bancada(c, x, 176, 110, x);
    motorE1(c, 1320, 176, 0, !fim); fusca(c, 600, 212, '#e8c24c', 0, true); fusca(c, 2060, 212, '#3a8ab8');
    // gerador de gás, cilindros, rádio, quadro de luz
    for (let k = 0; k < 4; k++) { const x = 950 + k * 14; R(c, x, 170, 10, 42, '#2a5a3a'); R(c, x + 1, 170, 3, 42, '#4a8a5a'); R(c, x + 2, 166, 6, 4, '#8a929a'); }
    chapa(c, 1700, 120, 40, 56, '#5a6a5a', { passo: 8 }); for (let k = 0; k < 4; k++) R(c, 1706 + k * 8, 130, 4, 10, k % 2 ? '#e8433a' : '#2a2a2e'); listras(c, 1700, 168, 40, 4);
    // fios no teto
    for (let x = 0; x < W; x += 160) caida(c, x, 44, x + 160, 44, 10, '#1a1a1a');
    chao(c, 'concreto', 90); for (let i = 0; i < 40; i++) ell(c, hash(i + 3) * W, 224 + hash(i + 4) * 30, 6 + hash(i + 5) * 10, 2, 'rgba(30,20,10,.3)'); // manchas de óleo
    if (fim) { for (let i = 0; i < 30; i++) R(c, hash(i + 77) * W, 214 + hash(i) * 6, 6, 4, '#efe4c6'); } // papéis rasgados no chão
    pos(variante, c, variante); return cv; }
  function oficina(id) { return (c, s, t, camL) => { const noite = id === 108, fim = id === 110;
    R(c, 0, 0, LW, LH, noite ? '#120c10' : '#2a1a12'); paralaxe(c, meio(id, () => buildOficina(id)), camL, 1);
    // ventilador de teto, lâmpadas balançando, solda soltando faísca e o rádio
    for (let x = 300; x < W; x += 600) { const sx = x - camL; if (!vis(sx, 40)) continue; R(c, sx, 40, 1, 14, '#1a1a1a'); const f = Math.floor(t * 10) % 2; R(c, sx - (f ? 14 : 4), 54, f ? 28 : 8, 2, '#5a4a3a'); R(c, sx - 2, 52, 5, 4, '#3a3a3e'); }
    for (let x = 120; x < W; x += 240) { const sx = x - camL + Math.sin(t * 1.3 + x) * 1.5; if (vis(sx, 30)) lampada(c, sx, 42, 64 + (x % 3) * 6, t, '#ffe8a0', '#1a1a1a', !fim || x % 480); }
    { const sx = 1320 - camL; if (vis(sx, 60)) motorE1(c, sx, 176, t, !fim); }
    for (const x of [420, 1140, 1980]) { const sx = x - camL; if (vis(sx, 20)) faisca(c, sx, 172, t, x); }
    { const sx = 880 - camL; if (vis(sx, 30)) { R(c, sx, 164, 22, 12, '#5a3a20'); R(c, sx + 1, 165, 20, 2, '#7a5434'); R(c, sx + 2, 168, 8, 6, '#2a2420'); for (let k = 0; k < 4; k++) R(c, sx + 12 + k * 2, 174 - Math.abs(Math.sin(t * 7 + k)) * 6, 1, Math.abs(Math.sin(t * 7 + k)) * 6, '#5ae85a'); R(c, sx + 20, 158, 1, 6, '#9aa2aa'); } }
    { const sx = 1500 - camL; if (vis(sx, 20)) { const pul = Math.sin(t * 2) > .95 ? 1 : 0; R(c, sx, 205 - pul, 10, 5, '#3a3a3e'); R(c, sx + 8, 203 - pul, 4, 4, '#3a3a3e'); R(c, sx + 9, 202 - pul, 1, 1, '#3a3a3e'); R(c, sx + 11, 202 - pul, 1, 1, '#3a3a3e'); R(c, sx + 10, 204 - pul, 1, 1, '#e8e84a'); R(c, sx - 3, 204 + Math.sin(t * 3), 4, 1, '#3a3a3e'); } } // gato
    if (fim) { const sx = 1600 - camL; if (vis(sx, 40)) { R(c, sx, 196, 16, 16, '#4a4a50'); R(c, sx + 1, 196, 14, 2, '#6a6a72'); K.fogo(c, sx + 8, 196, t, .7); K.fumaca(c, sx + 8, 180, t, 5, '90,90,96'); } }
    if (noite) { c.fillStyle = 'rgba(10,14,40,.35)'; c.fillRect(0, 0, LW, LH); }
    if (fim) { c.save(); c.globalCompositeOperation = 'lighter'; for (let x = 140; x < W; x += 480) { const sx = x - camL; if (vis(sx, 160)) { c.fillStyle = 'rgba(255,170,90,.06)'; for (let k = 0; k < 6; k++) c.fillRect(sx + k * 8, 66 + k * 22, 120, 22); } } c.restore(); }
  }; }
  const ofiLuz = (id) => (g, s, t, camL) => { for (let x = 120; x < W; x += 240) { const sx = x - camL; if (vis(sx, 80) && (id !== 110 || x % 480)) lightAdd(sx, 70, id === 108 ? .7 : .45, 60); } };
  const platOfi = [[700, 384, 140], [880, 330, 120], [1700, 384, 140], [2600, 384, 160], [2800, 330, 130], [3400, 384, 140]];
  cena({ id: 90, key: 'oficina-1989', nome: 'Oficina do Pontal · 1989', lugar: 'O Pontal de Ilhéus, a oficina do Edilson e do Augusto', draw: oficina(90), lights: ofiLuz(90), amb: interno(.55), plat: P_MAD, interact: [['crate', 520], ['crate', 548, 1], ['barrel', 1900], ['bucket', 2500]] }, platOfi);
  cena({ id: 108, key: 'oficina-1989-noite', nome: '1989 · Oficina do Pontal (madrugada)', lugar: 'A oficina às três da manhã', draw: oficina(108), lights: ofiLuz(108), noite: true, amb: interno(.3), plat: P_MAD, interact: [['crate', 520], ['crate', 548, 1], ['barrel', 1900]] }, platOfi);
  cena({ id: 110, key: 'oficina-1989-fim', nome: '1989 · O último dia do inventor', lugar: 'O sol nascendo na oficina, e um tambor queimando desenhos', draw: oficina(110), lights: ofiLuz(110), amb: interno(.5), plat: P_MAD, interact: [['crate', 520], ['barrel', 1900]] }, platOfi);

  /* ---------- 91 · ITABUNA, AV. DO CINQUENTENÁRIO (noite, 1989) ---------- */
  function buildItabuna() { const [cv, c] = mk(W, LH);
    const lojas = [['CINE ITABUNA', '#c8302a'], ['RADIO E TV ZEZE', '#2c6ab8'], ['FARMACIA POPULAR', '#2c8a3a'], ['CALCADOS CACAU', '#e8b030'], ['LANCHES 89', '#e8433a'], ['BANCO DO CACAU', '#2a4a8a'], ['DISCO LAR', '#8a3a8a'], ['TECELAGEM SANTA RITA', '#7a5a3a']];
    let x = 0, i = 0; while (x < W) { const w = 150 + hash(i) * 120, h = 110 + hash(i + 3) * 70, cor = pick(['#c8b89a', '#d8a878', '#a8b8c8', '#c89a8a', '#b8c8a8', '#e8d8b8'], i), top = 212 - h;
      R(c, x - 1, top - 1, w + 2, h + 1, '#2a2018'); reboco(c, x, top, w, h, cor, i); R(c, x, top, w, 4, sh(cor, .7)); R(c, x, top + 4, w, 1, sh(cor, 1.15));
      for (let r = 0; r < Math.floor((h - 60) / 28); r++) for (let k = 10; k < w - 20; k += 26) janelaTech(c, x + k, top + 12 + r * 28, 14, 18, hash(i * 9 + r * 3 + k) > .45, i + k);
      const [nome, lc] = lojas[i % lojas.length]; R(c, x + 6, 160, w - 12, 52, '#1a1612'); R(c, x + 8, 168, w - 16, 44, '#2a3038'); R(c, x + 8, 168, w - 16, 2, '#4a5868'); R(c, x + 4, 152, w - 8, 12, lc); R(c, x + 4, 152, w - 8, 1, sh(lc, 1.3)); pxt(c, nome, x + w / 2, 155, '#ffffff', { s: 1 });
      if (i % lojas.length === 1) for (let k = 0; k < 4; k++) { R(c, x + 14 + k * 26, 176, 20, 16, '#3a3026'); R(c, x + 16 + k * 26, 178, 16, 12, '#0a2a14'); }
      R(c, x + 6, 146, w - 12, 4, sh(lc, .6)); for (let k = 0; k < w - 12; k += 8) R(c, x + 6 + k, 146, 4, 6, k % 16 ? '#e8e2d2' : lc);
      if (hash(i + 7) > .5) { R(c, x + w - 30, top - 14, 2, 14, '#3a3a3a'); lin(c, x + w - 40, top - 16, x + w - 20, top - 12, '#5a5a5a'); }
      x += w + 4; i++; }
    for (let x2 = 80; x2 < W; x2 += 220) { R(c, x2, 120, 3, 92, '#3a3e44'); R(c, x2 - 10, 118, 23, 3, '#3a3e44'); R(c, x2 - 12, 121, 8, 3, '#e8e2c0'); } // postes
    for (let x2 = 0; x2 < W; x2 += 220) caida(c, x2 + 80, 120, x2 + 300, 120, 12, '#1a1a1a');
    chao(c, 'asfalto', 91); for (let k = 0; k < 6; k++) fusca(c, 200 + k * 380, 256, pick(['#e8c24c', '#3a8ab8', '#c8302a', '#f2efe6', '#5a8a3a'], k));
    pos(91, c, 0); return cv; }
  function itabuna(c, s, t, camL) { sky(c, s, t, camL); estrelas(c, t, 40, 80, 91);
    // morros com casinhas acesas ao fundo
    paralaxe(c, longe(91, () => { const [cv, c2] = mk(1200, LH); for (let x = 0; x < 1200; x++) { const h = 70 + Math.sin(x / 90) * 18 + Math.sin(x / 31) * 6; R(c2, x, 212 - h, 1, h, '#1a2030'); } for (let i = 0; i < 160; i++) R(c2, hash(i) * 1200, 140 + hash(i + 1) * 60, 2, 2, hash(i + 2) > .5 ? '#ffd27a' : '#5a5a6a'); return cv; }), camL, .3);
    paralaxe(c, meio(91, buildItabuna), camL, 1);
    // TVs da vitrine com estática, letreiros piscando, fogo na tecelagem no fim da avenida
    for (let x = 0; x < W; x += 170) { const sx = x - camL; if (vis(sx, 120)) neon(c, pick(['BAR', 'HOTEL', 'TV', 'LANCHE', 'DISCO'], x / 170), sx + 60, 100 + (x % 3) * 8, pick(['#ff4a8a', '#4ae8ff', '#ffe24a', '#8aff5a'], x / 170), t, x); }
    for (let k = 0; k < 4; k++) { const sx = 360 + k * 26 - camL; if (vis(sx, 20)) crt(c, sx + 2, 178, 16, 12, t, 'verde', k); }
    { const fx = 2150 - camL; if (vis(fx, 260)) { for (let k = 0; k < 7; k++) K.fogo(c, fx + k * 26, 130 + hash(k) * 40, t + k, 1.4); K.fumaca(c, fx + 80, 80, t, 9, '70,60,60', 2.2); c.save(); c.globalCompositeOperation = 'lighter'; for (let k = -260; k < 560; k += 4) { const d = Math.abs(k - 150) / 410; c.fillStyle = `rgba(255,120,40,${(.13 * Math.max(0, 1 - d * d)).toFixed(3)})`; c.fillRect(fx + k, 0, 4, LH); } c.restore(); } }
    for (let i = 0; i < 6; i++) { const wx = ((hash(i + 91) * W + t * (10 + i * 3) * (i % 2 ? 1 : -1)) % W + W) % W, sx = wx - camL; if (vis(sx, 10)) K.gente(c, sx, 212, i + 31); }
  }
  cena({ id: 91, key: 'itabuna-1989', nome: 'Itabuna · Av. do Cinquentenário', lugar: 'Itabuna, 1989: lojas, cinema, TVs na vitrine e a tecelagem pegando fogo', draw: itabuna, noite: true, lights: (g, s, t, camL) => { for (let x = 80; x < W; x += 220) { const sx = x - camL; if (vis(sx, 80)) lightAdd(sx - 8, 124, .75, 80); } const fx = 2200 - camL; if (vis(fx, 300)) lightAdd(fx, 120, .9, 200); }, plat: P_METAL,
    interact: [['trash', 500], ['trash', 1700], ['cone', 2600], ['crate', 3000]] }, [[1000, 384, 140], [1200, 330, 120], [2600, 384, 140], [2800, 330, 120]]);

  /* ---------- 92 · FERRO-VELHO DO ZÉ SUCATA ---------- */
  function buildFerro() { const [cv, c] = mk(W, LH);
    // montanhas de sucata: carcaça de carro, pneus, geladeiras, latas
    for (let i = 0; i < 18; i++) { const x = i * 140 + hash(i) * 40, h = 60 + hash(i + 1) * 70, w = 160 + hash(i + 2) * 60; for (let y = 0; y < h; y++) { const hw = w / 2 * (1 - y / h) + Math.sin(y * .7 + i) * 3; R(c, x + w / 2 - hw, 212 - y, hw * 2, 1, sh('#5a4a3a', .7 + hash(y + i) * .25)); }
      for (let k = 0; k < 30; k++) { const q = hash(k + i * 31), yy = 212 - q * h * .9, xx = x + w / 2 + (hash(k * 3 + i) - .5) * w * (1 - q) * .9; const tipo = Math.floor(hash(k * 7 + i) * 5);
        if (tipo === 0) { ell(c, xx, yy, 6, 6, '#141416'); ell(c, xx, yy, 3, 3, '#3a3a40'); } else if (tipo === 1) chapa(c, xx - 8, yy - 6, 16, 10, pick(['#b8302a', '#3a6ab8', '#e8c24c', '#5a8a5a', '#d8d4c4'], k + i), { riv: false, ferrugem: true }); else if (tipo === 2) { R(c, xx - 5, yy - 10, 10, 12, '#d8d4c4'); R(c, xx + 3, yy - 8, 1, 4, '#8a8a8a'); } else if (tipo === 3) cano(c, xx - 12, yy, 24, 3, '#8a929a'); else { R(c, xx - 3, yy - 4, 6, 6, '#8a4a24'); R(c, xx - 3, yy - 4, 6, 1, '#b2703c'); } } }
    // cerca de tela, barraco do Zé, guindaste de ímã
    for (let x = 0; x < W; x += 4) { R(c, x, 150, 1, 62, 'rgba(160,160,170,.35)'); } for (let y = 150; y < 212; y += 4) R(c, 0, y, W, 1, 'rgba(160,160,170,.25)'); for (let x = 0; x < W; x += 80) R(c, x, 146, 3, 66, '#5a5e64');
    { const x = 1820; R(c, x, 140, 120, 72, '#6a5a44'); for (let k = 0; k < 120; k += 10) chapa(c, x + k, 140, 10, 72, pick(['#7a6a50', '#8a4a2a', '#5a6a7a'], k), { riv: false, ferrugem: true }); R(c, x - 6, 132, 132, 10, '#5a3a22'); R(c, x + 20, 170, 20, 42, '#2a1a12'); R(c, x + 60, 158, 30, 18, '#ffd27a'); R(c, x + 74, 158, 2, 18, '#3a2a1a'); pxt(c, 'ZE SUCATA', x + 60, 145, '#f2e8c8', { s: 1 }); pxt(c, 'COMPRA-SE FERRO', x + 60, 124, '#e8433a', { s: 1 }); }
    { const x = 900; vigaV(c, x - 5, 40, 10, 172, '#c8a020'); viga(c, x - 60, 36, 260, 10, '#c8a020'); R(c, x - 30, 20, 30, 20, '#5a6a7a'); R(c, x - 28, 24, 10, 8, '#9ad0e8'); chapa(c, x - 70, 30, 24, 20, '#3a3e44'); }
    chao(c, 'terra', 92); for (let i = 0; i < 50; i++) ell(c, hash(i + 92) * W, 222 + hash(i + 93) * 36, 4 + hash(i + 94) * 8, 2, 'rgba(60,40,20,.35)');
    pos(92, c, 0); return cv; }
  function ferro(c, s, t, camL) { sky(c, s, t, camL); K.nuvens(c, s, t, camL, 5, 20);
    paralaxe(c, longe(92, () => { const [cv, c2] = mk(1200, LH); for (let i = 0; i < 12; i++) { const x = i * 100, h = 40 + hash(i) * 50; R(c2, x, 212 - h, 70, h, '#7a6a6a'); for (let k = 0; k < 6; k++) R(c2, x + 6 + k * 10, 212 - h + 8, 4, 6, '#5a4a4a'); } for (let x = 0; x < 1200; x += 300) { R(c2, x + 40, 60, 10, 152, '#6a5a5a'); K.fumaca(c2, x + 45, 56, 0, 4, '170,160,160'); } return cv; }), camL, .35);
    paralaxe(c, meio(92, buildFerro), camL, 1);
    // ímã do guindaste balançando com um carro grudado
    { const sx = 900 + 150 - camL, a = Math.sin(t * .8) * .18; if (vis(sx, 120)) { c.save(); c.translate(sx, 46); c.rotate(a); lin(c, 0, 0, 0, 70, '#2a2a2e'); ell(c, 0, 76, 16, 6, '#3a3e44'); R(c, -16, 76, 32, 6, '#2a2e34'); R(c, -14, 76, 28, 1, '#8a929a'); fusca(c, -30, 108, '#8a5a3a'); c.restore(); } }
    for (const x of [300, 1300, 2200]) { const sx = x - camL; if (vis(sx, 30)) faisca(c, sx, 190, t, x); }
    { const sx = 1700 - camL; if (vis(sx, 40)) { const ab = Math.sin(t * 9) > .5; R(c, sx, 204, 14, 8, '#8a6a44'); R(c, sx + 12, 200, 6, 6, '#8a6a44'); R(c, sx + 16, ab ? 204 : 203, 4, 2, '#5a4028'); R(c, sx + 2, 206 - Math.abs(Math.sin(t * 4)) * 3, 1, 4, '#8a6a44'); } } // vira-lata
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,150,60,.06)'; c.fillRect(0, 0, LW, LH); c.restore();
  }
  cena({ id: 92, key: 'ferro-velho', nome: 'Ferro-Velho do Zé Sucata', lugar: 'Montanhas de sucata, um guindaste de ímã e o barraco do Zé', draw: ferro, lights: () => {}, plat: P_CAIXA,
    interact: [['barrel', 600], ['barrel', 630], ['crate', 1400], ['crate', 1428, 1], ['barrel', 2600], ['crate', 3300]] }, [[500, 384, 130], [660, 330, 120], [820, 276, 110], [2300, 384, 130], [2480, 330, 120]]);

  /* ---------- 93 / 109 · SUBESTAÇÃO (a noite em que Ilhéus brilhou, e a noite que não) ---------- */
  function buildSub(id) { const [cv, c] = mk(W, LH);
    for (let x = 60; x < W; x += 260) torreTransmissao(c, x, 212, 150, '#4a5058');
    for (let x = 60; x < W - 260; x += 260) for (const yy of [68, 82]) caida(c, x, yy, x + 260, yy, 14, '#1a1a1e');
    // transformadores com aletas, isoladores, cerca e placas de perigo
    for (let x = 180; x < W; x += 340) { chapa(c, x, 150, 70, 62, '#4a5a4a', { passo: 12 }); for (let k = 4; k < 70; k += 6) R(c, x + k, 156, 3, 50, '#3a4a3a'); for (let k = 0; k < 3; k++) { const ix = x + 14 + k * 20; for (let q = 0; q < 5; q++) { ell(c, ix, 146 - q * 4, 4, 2, '#2a4a3a'); R(c, ix - 3, 146 - q * 4, 6, 1, '#a8e8c0'); } } R(c, x + 26, 176, 18, 14, '#e8c218'); R(c, x + 28, 178, 14, 10, '#1a1a1a'); lin(c, x + 36, 179, x + 33, 183, '#e8c218'); lin(c, x + 33, 183, x + 36, 187, '#e8c218'); }
    for (let x = 0; x < W; x += 6) R(c, x, 186, 1, 26, 'rgba(180,190,200,.35)'); for (let y = 186; y < 212; y += 5) R(c, 0, y, W, 1, 'rgba(180,190,200,.25)'); for (let x = 0; x < W; x += 60) R(c, x, 182, 2, 30, '#5a6068');
    // palco da demonstração com bandeirinhas e o letreiro
    { const x = 1500; R(c, x, 186, 300, 26, '#6a4a2a'); R(c, x, 186, 300, 2, '#8a6a44'); for (let k = 0; k < 300; k += 10) caida(c, x + k, 120, x + k + 10, 120, 3, pick(['#e8433a', '#e8c24c', '#2c8a3a', '#2c6ab8'], k)); R(c, x + 60, 120, 180, 20, '#1a2a4a'); pxt(c, id === 109 ? 'DEMONSTRACAO CANCELADA' : 'ILHEUS VAI BRILHAR', x + 150, 126, id === 109 ? '#e8433a' : '#ffe24a', { s: 1 }); motorE1(c, x + 130, 186, 0, id !== 109); }
    chao(c, 'concreto', 93); for (let i = 0; i < 300; i++) R(c, hash(i + 5) * W, 214 + hash(i + 6) * 50, 2, 1, '#9a968e'); // brita
    pos(id, c, id); return cv; }
  function sub(id) { return (c, s, t, camL) => { sky(c, s, t, camL); estrelas(c, t, 80, 120, id);
    const brilhou = id === 93; paralaxe(c, longe(id, () => { const [cv, c2] = mk(1200, LH); for (let i = 0; i < 40; i++) { const x = i * 30, h = 20 + hash(i + id) * 60; R(c2, x, 200 - h, 26, h, '#141a28'); R(c2, x, 200 - h, 26, 1, '#2a3448'); } R(c2, 0, 200, 1200, 12, '#0a1020'); return cv; }), camL, .25);
    // a cidade acende de verdade quando o motor liga (93) e fica preta no 109
    if (brilhou) { const on = 0.5 + Math.sin(t * .6) * .5; for (let i = 0; i < 220; i++) { const x = ((hash(i + 3) * 1200 - camL * .25) % 1200 + 1200) % 1200 - 40; if (hash(i + Math.floor(t)) > .1 * (1 - on)) R(c, x, 130 + hash(i + 4) * 66, 2, 2, pick(['#ffd27a', '#fff0b0', '#ffb84a'], i)); } c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,200,100,${(.05 + on * .05).toFixed(3)})`; c.fillRect(0, 120, LW, 92); c.restore(); }
    paralaxe(c, meio(id, () => buildSub(id)), camL, 1);
    // arcos elétricos nos isoladores
    for (let x = 180; x < W; x += 340) { const sx = x - camL; if (vis(sx, 80) && Math.floor(t * 3 + x) % 5 === 0) { let px0 = sx + 14, py0 = 130; for (let k = 1; k <= 4; k++) { const nx = sx + 14 + k * 10, ny = 130 + (hash(k + Math.floor(t * 20)) - .5) * 10; lin(c, px0, py0, nx, ny, '#c8f0ff'); px0 = nx; py0 = ny; } glow(c, sx + 34, 130, 16, '150,220,255', .5); } }
    { const sx = 1630 - camL; if (vis(sx, 60)) motorE1(c, sx, 186, t, brilhou); }
    if (!brilhou) { c.fillStyle = 'rgba(6,8,20,.35)'; c.fillRect(0, 0, LW, LH); }
  }; }
  const subLuz = (id) => (g, s, t, camL) => { const sx = 1650 - camL; if (vis(sx, 200)) lightAdd(sx, 140, id === 93 ? .9 : .3, 160); for (let x = 180; x < W; x += 340) { const q = x - camL; if (vis(q, 80)) lightAdd(q + 34, 140, .35, 50); } };
  cena({ id: 93, key: 'subestacao', nome: 'Subestação de Ilhéus · o apagão', lugar: 'As torres, os transformadores e o palco da demonstração do motor', draw: sub(93), lights: subLuz(93), noite: true, plat: P_METAL, interact: [['cone', 700], ['cone', 760], ['crate', 2400], ['barrel', 3100]] }, [[900, 384, 140], [1100, 330, 120], [2600, 384, 140], [2800, 330, 120], [3000, 276, 110]]);
  cena({ id: 109, key: 'subestacao-apagada', nome: '1989 · A noite que NÃO brilhou', lugar: 'A subestação sem a demonstração: Ilhéus fica no escuro', draw: sub(109), lights: subLuz(109), noite: true, plat: P_METAL, interact: [['cone', 700], ['crate', 2400]] }, [[900, 384, 140], [1100, 330, 120], [2600, 384, 140], [2800, 330, 120]]);

  /* ---------- 94 · HOSPITAL SÃO JOSÉ (madrugada) ---------- */
  function buildHosp() { const [cv, c] = mk(W, LH);
    R(c, 0, 30, W, 182, '#c8d8c8'); R(c, 0, 130, W, 82, '#5a9a8a'); for (let y = 132; y < 212; y += 6) for (let x = (y / 6 % 2) * 6; x < W; x += 12) { R(c, x, y, 11, 5, '#6aaa98'); R(c, x, y, 11, 1, '#8ac8b8'); } R(c, 0, 128, W, 3, '#3a6a5a');
    ruido(c, 0, 30, W, 98, ['#b8c8b8', '#d8e8d8'], .08, 94); R(c, 0, 30, W, 8, '#e8f0e8'); for (let x = 30; x < W; x += 90) { R(c, x, 30, 40, 4, '#f8fff8'); R(c, x, 34, 40, 1, '#a8b8a8'); } // lâmpadas fluorescentes
    for (let x = 100; x < W; x += 300) { // leitos com cortina, soro e o respirador a gás do Edilson
      R(c, x - 10, 60, 120, 2, '#8a9aa8'); for (let k = 0; k < 40; k += 4) R(c, x - 10 + k, 62, 3, 70, k % 8 ? '#8ac8d8' : '#6aa8b8');
      R(c, x + 40, 176, 64, 6, '#f2f2ee'); R(c, x + 40, 172, 20, 6, '#ffffff'); R(c, x + 40, 182, 64, 2, '#8a929a'); for (const lx of [x + 42, x + 100]) R(c, lx, 184, 2, 28, '#8a929a'); R(c, x + 38, 160, 3, 24, '#8a929a'); R(c, x + 62, 172, 40, 6, '#8ab8d8');
      R(c, x + 112, 120, 1, 92, '#b8c0c8'); R(c, x + 108, 120, 9, 1, '#b8c0c8'); R(c, x + 109, 122, 7, 10, 'rgba(200,230,255,.8)'); R(c, x + 109, 128, 7, 4, '#e8d84a');
      R(c, x + 10, 160, 22, 52, '#2a5a3a'); R(c, x + 12, 162, 6, 48, '#4a8a5a'); R(c, x + 12, 152, 18, 8, '#c8a050'); pxt(c, 'E.R.', x + 21, 175, '#f2efe6', { s: 1 }); }
    for (let x = 250; x < W; x += 600) { R(c, x, 60, 60, 52, '#2a3a4a'); R(c, x + 2, 62, 56, 48, '#0a1424'); for (let k = 0; k < 10; k++) R(c, x + 4 + hash(k + x) * 50, 64 + hash(k) * 40, 1, 1, '#f4f0ff'); R(c, x + 29, 62, 2, 48, '#2a3a4a'); }
    { const x = 1400; R(c, x, 50, 120, 22, '#2a6a5a'); pxt(c, 'HOSPITAL SAO JOSE', x + 60, 57, '#ffffff', { s: 1 }); R(c, x + 50, 42, 20, 6, '#e8433a'); R(c, x + 57, 38, 6, 14, '#e8433a'); }
    chao(c, 'ladrilho', 94); return cv; }
  function hosp(c, s, t, camL) { R(c, 0, 0, LW, LH, '#1a2420'); paralaxe(c, meio(94, buildHosp2), camL, 1);
    for (let x = 100; x < W; x += 300) { const sx = x - camL; if (vis(sx, 140)) { crt(c, sx + 66, 140, 26, 16, t, 'verde', x); const o = Math.floor(t * 20) % 26; for (let i = 0; i < 24; i++) { const q = (i + o) % 13; R(c, sx + 67 + i, 148 + (q === 6 ? -4 : q === 7 ? 2 : 0), 1, 1, '#a8ffc0'); } ell(c, sx + 21, 150 + Math.sin(t * 1.5) * 2, 6, 4, '#4a8a5a'); } } // monitores e o fole do respirador
    const pisca = Math.floor(t * 9) % 31 === 0; if (pisca) { c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, 0, LW, LH); }
    { const sx = 1460 - camL; if (vis(sx, 40) && Math.sin(t * 3) > 0) glow(c, sx, 44, 12, '255,60,40', .45); }
  }
  cena({ id: 94, key: 'hospital-1989', nome: 'Hospital São José', lugar: 'A enfermaria de madrugada: leitos, soro e os respiradores a gás', draw: hosp, lights: (g, s, t, camL) => { for (let x = 30; x < W; x += 90) { const sx = x - camL; if (vis(sx, 80)) lightAdd(sx + 20, 34, .55, 60); } }, amb: interno(.6), plat: P_METAL,
    interact: [['crate', 800], ['trash', 1500], ['crate', 2600], ['trash', 3400]] }, [[1100, 384, 140], [1280, 330, 120], [2300, 384, 140], [2900, 384, 140], [3080, 330, 120]]);

  /* ---------- 95 · PORTO DE ILHÉUS 1989 (amanhecer) ---------- */
  function buildPorto() { const [cv, c] = mk(W, LH);
    // o navio cargueiro e as caixas da DOURADO
    { const x = 1200; R(c, x, 120, 900, 70, '#2a3a5a'); R(c, x, 120, 900, 3, '#4a5a7a'); R(c, x, 170, 900, 20, '#8a2a2a'); for (let k = 20; k < 880; k += 30) ell(c, x + k, 140, 3, 3, '#14182a'); R(c, x + 700, 60, 120, 60, '#e8e2d2'); for (let k = 0; k < 5; k++) R(c, x + 710 + k * 22, 72, 14, 10, '#2a4a6a'); R(c, x + 760, 24, 20, 36, '#c8302a'); R(c, x + 760, 24, 20, 6, '#1a1a1a'); pxt(c, 'CACAU DOURADO', x + 200, 150, '#e8e2d2', { s: 2 });
      for (let k = 0; k < 6; k++) K.conteiner(c, x + 60 + k * 100, 84, 90, 36, pick(['#c8602a', '#2c6ab8', '#3c8a3a', '#c8a020'], k), k, k % 2 ? 'DOURADO' : 'ROBOTICA'); }
    for (const x of [300, 900, 2200]) { vigaV(c, x - 5, 30, 10, 182, '#e8a020'); viga(c, x - 80, 26, 200, 10, '#e8a020'); R(c, x - 20, 36, 30, 22, '#3a3e44'); R(c, x - 18, 40, 10, 8, '#9ad0e8'); lin(c, x + 100, 36, x + 100, 110, '#1a1a1a'); }
    for (let k = 0; k < 8; k++) { const x = 60 + k * 120 + (k > 3 ? 1300 : 0); K.conteiner(c, x, 160, 100, 52, pick(['#c8602a', '#2c6ab8', '#3c8a3a', '#7a3a8a', '#c8a020'], k + 3), k + 9, k % 3 ? '' : 'DOURADO'); if (k % 2) K.conteiner(c, x + 10, 112, 100, 48, pick(['#2c6ab8', '#c8602a', '#3c8a3a'], k), k + 20, ''); }
    chao(c, 'cais', 95); pos(95, c, 0); return cv; }
  function porto(c, s, t, camL) { sky(c, s, t, camL); K.nuvens(c, s, t, camL, 4, 30);
    K.agua?.(c, s, t, camL, 150, 212); paralaxe(c, longe(95, () => { const [cv, c2] = mk(1200, LH); for (let x = 0; x < 1200; x++) { const h = 30 + Math.sin(x / 70) * 10; R(c2, x, 150 - h, 1, h, '#3a5a4a'); } for (let k = 0; k < 30; k++) R(c2, hash(k) * 1200, 126 + hash(k + 1) * 20, 3, 3, '#e8e2d2'); return cv; }), camL, .3);
    fundo(95, c, s, t, camL); paralaxe(c, meio(95, buildPorto), camL, 1); K.gaivotas(c, t, 6, 40, 95);
    { const sx = 300 + 100 - camL, k = (Math.sin(t * .5) * .5 + .5); if (vis(sx, 60)) { R(c, sx - 20, 110 + k * 30, 40, 22, '#c8602a'); R(c, sx - 20, 110 + k * 30, 40, 2, '#e8904a'); lin(c, sx, 36, sx, 110 + k * 30, '#1a1a1a'); } }
    for (let i = 0; i < 4; i++) { const sx = ((i * 700 + t * 30) % W) - camL; if (vis(sx, 30)) K.gente(c, sx, 212, i + 51); }
  }
  cena({ id: 95, key: 'porto-1989', nome: 'Porto de Ilhéus · 1989', lugar: 'O cargueiro Cacau Dourado, guindastes e contêineres ao amanhecer', draw: porto, lights: (g, s, t, camL) => {}, plat: P_CAIXA,
    interact: [['crate', 700], ['crate', 728, 1], ['barrel', 1500], ['crate', 2500], ['barrel', 3200]] }, [[1000, 384, 140], [1180, 330, 130], [1360, 276, 120], [2400, 384, 140], [2600, 330, 120]]);

  /* ---------- 96 · FÁBRICA DOURADO ROBÓTICA ---------- */
  function buildFab() { const [cv, c] = mk(W, LH);
    R(c, 0, 0, W, 212, '#3a3e46'); for (let x = 0; x < W; x += 80) chapa(c, x, 40, 80, 172, '#4a5058', { passo: 14, dens: .04 }); for (let x = 0; x < W; x += 200) { R(c, x + 40, 0, 120, 30, '#9ab8d0'); for (let k = 0; k < 120; k += 20) R(c, x + 40 + k, 0, 2, 30, '#2a2e34'); R(c, x + 40, 14, 120, 2, '#2a2e34'); } viga(c, 0, 30, W, 12, '#e8a020');
    { const x = 900; R(c, x, 52, 520, 34, '#1a1c20'); R(c, x + 2, 54, 516, 30, '#c8962a'); R(c, x + 4, 56, 512, 2, '#f0cc3a'); pxt(c, 'DOURADO ROBOTICA', x + 260, 62, '#1c1408', { s: 2 }); pxt(c, 'O FUTURO TEM DONO', x + 260, 96, '#c8962a', { s: 1 }); }
    for (let x = 60; x < W; x += 420) { cano(c, x, 110, 300, 6, '#8a929a', false); cano(c, x + 300, 110, 102, 6, '#8a929a', true); }
    // carcaças de robô penduradas nos ganchos
    for (let x = 140; x < W; x += 180) { R(c, x, 42, 1, 50, '#1a1a1a'); chapa(c, x - 10, 92, 20, 26, '#d6c6a0', { riv: true, passo: 6 }); R(c, x - 6, 84, 12, 8, '#5c646e'); R(c, x - 4, 87, 8, 2, '#14161a'); }
    listras(c, 0, 206, W, 6); chao(c, 'chapa', 96); return cv; }
  /* ---------- fábrica: robô na esteira em etapas, braço articulado, ponte rolante, luminária com cone, frente escura ---------- */
  function roboEsteira(c, x, y, etapa, t, k) { // etapa 0: só a armação · 1: com chapa · 2: pintado de dourado e ligado
    const corpo = etapa === 2 ? '#c8962a' : '#d6c6a0';
    if (etapa === 0) { R(c, x + 2, y + 2, 12, 14, 'rgba(0,0,0,0)'); for (const [a, b, w, h] of [[2, 2, 2, 14], [12, 2, 2, 14], [2, 2, 12, 2], [2, 8, 12, 1], [2, 15, 12, 1]]) R(c, x + a, y + b, w, h, '#8a929a'); R(c, x + 6, y + 6, 4, 4, '#3a3e44'); for (let q = 0; q < 3; q++) R(c, x + 4 + q * 3, y + 10, 1, 4, pick(['#c83a2a', '#2a6ab8', '#ffd24a'], q)); }
    else { chapa(c, x, y, 16, 16, corpo, { riv: true, passo: 5 }); R(c, x + 5, y + 5, 6, 5, '#14161a'); R(c, x + 6, y + 6, 4, 3, etapa === 2 && Math.sin(t * 4 + k) > 0 ? '#ff3a2a' : '#3a0a0a'); }
    R(c, x + 3, y - 8, 10, 8, etapa === 2 ? '#a87a1a' : '#5c646e'); R(c, x + 3, y - 8, 10, 1, etapa === 2 ? '#f0cc3a' : '#8a929a'); R(c, x + 5, y - 5, 6, 2, '#14161a'); if (etapa) { R(c, x + 5, y - 5, 2, 2, '#ffd24a'); R(c, x + 9, y - 5, 2, 2, '#ffd24a'); } R(c, x + 7, y - 11, 2, 3, '#3a3e44'); if (etapa === 2) R(c, x + 7, y - 12, 2, 1, Math.sin(t * 6 + k) > 0 ? '#ff3a2a' : '#5a1a1a'); }
  function bracoRobo(c, bx, by, t, sd) { // base, dois segmentos de chapa com junta girando e garra
    const a1 = -1.2 + Math.sin(t * 1.6 + sd) * .35, a2 = 1.5 + Math.sin(t * 1.6 + sd + 1) * .4, L1 = 26, L2 = 22, jx = bx + Math.cos(a1) * L1, jy = by + Math.sin(a1) * L1, gx = jx + Math.cos(a1 + a2) * L2, gy = jy + Math.sin(a1 + a2) * L2;
    R(c, bx - 10, by, 20, 6, '#2a2e34'); R(c, bx - 8, by - 4, 16, 5, '#e8a020'); listras(c, bx - 8, by + 1, 16, 2); R(c, bx - 8, by - 4, 16, 1, '#ffc84a');
    for (const [x0, y0, x1, y1, e] of [[bx, by - 2, jx, jy, 5], [jx, jy, gx, gy, 4]]) { lin(c, x0, y0, x1, y1, '#8a5a10', e + 2); lin(c, x0, y0, x1, y1, '#e8a020', e); lin(c, x0, y0 - 1, x1, y1 - 1, '#ffc84a', 1); }
    for (const [x0, y0] of [[bx, by - 2], [jx, jy]]) { ell(c, x0, y0, 4, 4, '#3a3e44'); ell(c, x0, y0, 2, 2, '#9aa2aa'); }
    R(c, gx - 3, gy - 1, 6, 4, '#3a3e44'); R(c, gx - 4, gy + 3, 2, 4, '#5a606a'); R(c, gx + 2, gy + 3, 2, 4, '#5a606a'); lin(c, bx + 6, by - 2, jx + 4, jy, '#1a1a1a'); return [gx, gy + 6]; }
  POS[96] = (c) => { // duto de ventilação, emblemas, cartazes, relógio de ponto, ralo e faixas no piso
    for (let x = 0; x < W; x += 2) { if (x > 880 && x < 1440) continue; const a = (x % 24) < 2; R(c, x, 44, 2, 12, a ? '#5a606a' : '#7a828c'); R(c, x, 44, 2, 2, a ? '#7a828c' : '#a8b0b8'); R(c, x, 54, 2, 2, '#4a5058'); } for (let x = 0; x < W; x += 96) { if (x > 880 && x < 1440) continue; R(c, x, 40, 3, 16, '#2a2e34'); }
    for (const x of [300, 2140]) { ell(c, x, 74, 15, 15, '#5a3e08'); ell(c, x, 74, 14, 14, '#c8962a'); ell(c, x - 3, 71, 8, 8, '#f0cc3a'); ell(c, x, 74, 9, 9, '#a87a1a'); pxt(c, 'D', x, 71, '#1c1408', { s: 1 }); }
    for (const [x, txt, cor] of [[250, 'PRODUZIR E LUCRAR', '#c8302a'], [1520, 'SETOR 3', '#2a4a8a'], [2160, 'A.D. 1989', '#c8962a']]) placaTxt(c, x, 106, txt.length * 4 + 12, 12, '#f2efe6', txt, cor);
    for (let x = 30; x < W; x += 240) { R(c, x, 186, 20, 14, '#1e2228'); for (let k = 0; k < 4; k++) R(c, x + 2, 188 + k * 3, 16, 1, '#3a4048'); } // grades de ventilação
    for (let i = 0; i < 30; i++) { const x = hash(i + 961) * W; R(c, x, 56 + hash(i) * 20, 2, 20 + hash(i * 3) * 60, 'rgba(120,70,30,.22)'); } // escorrido de ferrugem
    R(c, 0, 228, W, 2, '#c8a020'); R(c, 0, 258, W, 2, '#c8a020'); for (let x = 0; x < W; x += 180) for (let k = 0; k < 24; k += 6) lin(c, x + k, 230, x + k + 8, 238, '#a88a18'); // faixa de pedestre amarela no piso
    for (let i = 0; i < 14; i++) { const x = hash(i + 963) * W, y = 238 + hash(i + 964) * 18; ell(c, x, y, 10 + hash(i) * 8, 2, 'rgba(6,6,10,.5)'); R(c, x - 4, y - 1, 4, 1, 'rgba(160,120,200,.35)'); R(c, x + 2, y, 3, 1, 'rgba(120,200,180,.3)'); } // poça de óleo com reflexo
  };
  function fab2(c, s, t, camL) { R(c, 0, 0, LW, LH, '#2a2e36'); paralaxe(c, meio(96, buildFab2), camL, 1);
    // ponte rolante correndo no trilho do teto com um tronco de robô pendurado
    { R(c, 0, 26, LW, 3, '#1a1c20'); const px2 = ((t * 30) % (W + 400)) - 200 - camL; if (vis(px2, 60)) { R(c, px2 - 22, 22, 44, 10, '#e8a020'); listras(c, px2 - 22, 28, 44, 3); R(c, px2 - 6, 32, 12, 6, '#3a3e44'); const bal = Math.sin(t * 2) * 3; lin(c, px2 - 2, 38, px2 - 2 + bal, 70, '#1a1a1a'); lin(c, px2 + 2, 38, px2 + 2 + bal, 70, '#1a1a1a'); R(c, px2 - 6 + bal, 70, 12, 3, '#5a606a'); roboEsteira(c, px2 - 8 + bal, 82, 1, t, 9); } }
    // luminárias industriais com cone de luz
    for (let x = 100; x < W; x += 200) { const sx = x - camL; if (!vis(sx, 80)) continue; R(c, sx, 30, 1, 30, '#1a1a1a'); R(c, sx - 8, 60, 17, 4, '#3a4048'); R(c, sx - 10, 64, 21, 2, '#5a606a'); R(c, sx - 6, 66, 13, 2, '#fff0c0'); feixe(c, sx - 6, 68, 13, sx - 40, 212, 80, '255,240,200', .05); }
    // esteira com robôs em três etapas e braços articulados soldando
    for (let x = 0; x < W; x += 600) { const sx = x + 200 - camL; if (!vis(sx, 300)) continue; esteira(c, sx, 180, 260, t); for (let k = 0; k < 5; k++) { const u = (k * 52 + t * 20) % 260, bx = sx + u; roboEsteira(c, bx, 164, u < 80 ? 0 : u < 190 ? 1 : 2, t, k); }
      for (const [ax, sd] of [[70, 0], [180, 2]]) { const [gx, gy] = bracoRobo(c, sx + ax, 140, t, sd + x); if (Math.sin(t * 1.6 + sd + x + 1) > .2) { faisca(c, gx, gy, t, ax + x); for (let q = 0; q < 5; q++) { const f = (t * 3 + q / 5) % 1; R(c, gx + (q - 2) * 3 * f, gy + f * 20, 1, 1, '#ffd24a'); } } } }
    for (let x = 300; x < W; x += 500) { const sx = x - camL; if (vis(sx, 40)) { const on = Math.floor(t * 2) % 2; R(c, sx, 44, 6, 6, '#1a1a1a'); R(c, sx + 1, 45, 4, 4, on ? '#ff9a2a' : '#5a3010'); if (on) glow(c, sx + 3, 47, 12, '255,154,42', .4); } }
  }
  function maquinaFrente(c, x, base, t, i) { const P = '#05070a', B = (xx, yy, w, h, col = P) => R(c, Math.round(xx / 2) * 2, Math.round(yy / 2) * 2, Math.max(2, Math.round(w / 2) * 2), Math.max(2, Math.round(h / 2) * 2), col), aro = (xx, yy, w) => B(xx, yy, w, 2, '#3a4450');
    const tipo = i % 4;
    if (tipo === 0) { B(x, base - 110, 150, 110); aro(x, base - 112, 150); for (let k = 0; k < 4; k++) { B(x + 10 + k * 34, base - 96, 24, 2, '#1a2028'); for (let j = 0; j < 5; j++) B(x + 10 + k * 34, base - 84 + j * 6, 24, 2, '#0e1218'); } for (let q = 6; q < 150; q += 16) B(x + q, base - 106, 2, 2, '#2a323c'); const r = 46, cx = x + 160, cy = base - 70, f = Math.floor(t * 3) % 8; for (let q = 0; q < 12; q++) { const a = (q / 12 + f / 96) * TAU; B(cx + Math.cos(a) * (r + 6) - 6, cy + Math.sin(a) * (r + 6) - 6, 12, 12); } ell(c, cx, cy, r, r, P); ell(c, cx, cy, 14, 14, '#1a2028'); for (let q = 0; q < 4; q++) B(x + 20 + q * 28, base - 130 - q * 6, 10, 20 + q * 6); B(x + 30, base - 80, 8, 8, Math.sin(t * 3 + i) > 0 ? '#ff2a1a' : '#3a0a0a'); }
    else if (tipo === 1) { const bal = Math.sin(t * 1.1 + i) * 14; for (let j = 0; j < 260; j += 8) { const u = j / 260; B(x + 60 + bal * u - 3, j, 6, 6); B(x + 60 + bal * u - 1, j + 2, 2, 2, '#1a2028'); } const hx = x + 60 + bal; B(hx - 4, 260, 8, 10); for (let q = 0; q < 14; q += 2) B(hx + Math.sin(q * .25) * 10, 270 + q, 4, 2); aro(hx - 4, 258, 8); B(x + 10, base - 50, 120, 50); aro(x + 10, base - 52, 120); B(x + 10, base - 8, 120, 8, '#0e1218'); for (let q = 0; q < 120; q += 20) B(x + 12 + q, base - 46, 2, 38, '#141a22'); } // corrente com gancho e caixote no palete
    else if (tipo === 2) { B(x, base - 30, 60, 30); aro(x, base - 32, 60); const a = -1.0 + Math.sin(t * .9 + i) * .2; let px2 = x + 30, py = base - 30; for (const [L, e, da] of [[90, 18, 0], [70, 14, 1.3]]) { const ang = a + da * Math.sin(t * .9 + i + 1) * .3 + (da ? .9 : 0); for (let s2 = 0; s2 < L; s2 += 4) B(px2 + Math.cos(ang) * s2 - e / 2, py + Math.sin(ang) * s2 - e / 2, e, e); px2 += Math.cos(ang) * L; py += Math.sin(ang) * L; ell(c, px2, py, e * .7, e * .7, P); } B(px2 - 12, py - 4, 6, 22); B(px2 + 6, py - 4, 6, 22); B(x + 4, base - 28, 52, 2, '#3a3010'); } // braço de robô gigante, escuro
    else { for (let k = 0; k < 3; k++) { B(x + k * 36, base - 70, 30, 70); aro(x + k * 36, base - 72, 30); for (const yy of [base - 54, base - 28]) { B(x + k * 36, yy, 30, 4, '#141a22'); B(x + k * 36 + 2, yy, 6, 2, '#2a323c'); } B(x + k * 36 + 2, base - 70, 2, 70, '#121820'); B(x + k * 36 + 20, base - 66, 6, 4, '#1a2028'); } for (let k = 0; k < 4; k++) { B(x + 120 + k * 16, base - 100, 12, 100); B(x + 122 + k * 16, base - 108, 8, 8); aro(x + 120 + k * 16, base - 102, 12); } B(x + 200, base - 90, 50, 90); B(x + 196, base - 96, 58, 8); aro(x + 196, base - 98, 58); B(x + 206, base - 70, 38, 22, '#0a1a14'); for (let q = 0; q < 5; q++) B(x + 208, base - 68 + q * 4, 10 + hash(q + Math.floor(t * 3)) * 24, 2, '#1e6a44'); for (let k = 0; k < 4; k++) B(x + 126 + k * 16, base - 70, 2, 60, '#121820'); for (let q = 0; q < 4; q++) B(x + 206 + q * 10, base - 80, 6, 4, ['#ff2a1a', '#2aff6a', '#ffd24a', '#2a8aff'][(q + Math.floor(t * 2)) % 4]); } } // tambores, cilindros e o púlpito de controle
  function fab(c, s, t, camL) { R(c, 0, 0, LW, LH, '#2a2e36'); paralaxe(c, meio(96, buildFab2), camL, 1);
    // esteira com torsos andando e braços soldando
    for (let x = 0; x < W; x += 600) { const sx = x + 200 - camL; if (!vis(sx, 300)) continue; esteira(c, sx, 180, 260, t); for (let k = 0; k < 5; k++) { const bx = sx + ((k * 52 + t * 20) % 260); chapa(c, bx, 164, 16, 16, '#d6c6a0', { riv: false }); R(c, bx + 4, 158, 8, 6, '#5c646e'); R(c, bx + 5, 160, 6, 1, k % 2 ? '#ffd24a' : '#14161a'); }
      for (const ax of [60, 180]) { const a = Math.sin(t * 2 + ax) * .4; R(c, sx + ax - 8, 140, 16, 6, '#e8a020'); listras(c, sx + ax - 8, 144, 16, 2); lin(c, sx + ax, 140, sx + ax + Math.sin(a) * 20, 120, '#e8a020', 3); lin(c, sx + ax + Math.sin(a) * 20, 120, sx + ax + Math.sin(a) * 10, 156, '#e8a020', 2); faisca(c, sx + ax + Math.sin(a) * 10, 160, t, ax + x); } }
    for (let x = 300; x < W; x += 500) { const sx = x - camL; if (vis(sx, 40)) { const on = Math.floor(t * 2) % 2; R(c, sx, 44, 6, 6, '#1a1a1a'); R(c, sx + 1, 45, 4, 4, on ? '#ff9a2a' : '#5a3010'); if (on) glow(c, sx + 3, 47, 12, '255,154,42', .4); } }
  }
  cena({ id: 96, key: 'fabrica-dourado', nome: 'Fábrica Dourado Robótica', lugar: 'A linha de montagem do Augusto: esteiras, braços de solda e o letreiro dourado', draw: fab2, lights: (g, s, t, camL) => { for (let x = 40; x < W; x += 200) { const sx = x + 60 - camL; if (vis(sx, 80)) lightAdd(sx, 10, .5, 70); } }, amb: interno(.6), plat: P_METAL,
    interact: [['barrel', 700], ['crate', 1500], ['crate', 1528, 1], ['barrel', 2900]] }, [[800, 384, 120], [1100, 330, 110], [1500, 384, 120], [1900, 330, 110], [2300, 384, 120], [2700, 330, 110], [3000, 276, 110]]);

  /* ---------- 97 · FAZENDA BOA ESPERANÇA (noite) ---------- */
  function buildFaz() { const [cv, c] = mk(W, LH);
    for (let x = 40; x < W; x += 90 + Math.floor(hash(x) * 40)) cacaueiro(c, x, 0, x);
    { const x = 1300; R(c, x, 110, 240, 102, '#f2ece0'); ruido(c, x, 110, 240, 102, ['#e2dccc', '#d8d0c0'], .1, 97); R(c, x - 10, 96, 260, 16, '#a84a2a'); for (let k = 0; k < 260; k += 6) R(c, x - 10 + k, 96, 3, 16, '#c85a3a'); for (let k = 0; k < 6; k++) janelaTech(c, x + 14 + k * 38, 134, 18, 30, k % 3 !== 1, k); R(c, x + 104, 170, 30, 42, '#5a3a22'); R(c, x - 20, 200, 280, 12, '#8a8478'); pxt(c, 'FAZENDA BOA ESPERANCA', x + 120, 86, '#f2efe6', { s: 1 }); }
    
    chao(c, 'terra', 97); pos(97, c, 0); return cv; }
  function faz(c, s, t, camL) { sky(c, s, t, camL); estrelas(c, t, 120, 130, 97); 
    paralaxe(c, longe(97, () => { const [cv, c2] = mk(1200, LH); for (let x = 0; x < 1200; x++) { const h = 60 + Math.sin(x / 80) * 16 + Math.sin(x / 23) * 4; R(c2, x, 212 - h, 1, h, '#0e1a14'); } for (let i = 0; i < 80; i++) ell(c2, hash(i) * 1200, 150 + hash(i + 1) * 20, 8 + hash(i + 2) * 10, 6, '#142a1a'); return cv; }), camL, .3);
    fundo(97, c, s, t, camL); paralaxe(c, meio(97, buildFaz), camL, 1);

    // drones da praga soltando pó roxo, vagalumes
    for (let i = 0; i < 5; i++) { const sx = ((i * 520 + t * 40) % W) - camL, y = 50 + Math.sin(t * 2 + i) * 10; if (!vis(sx, 60)) continue; R(c, sx - 6, y, 12, 4, '#3a3e44'); R(c, sx - 10, y - 2, 6, 1, '#c8c8d0'); R(c, sx + 4, y - 2, 6, 1, '#c8c8d0'); R(c, sx - 1, y + 4, 2, 2, Math.sin(t * 8 + i) > 0 ? '#ff2a1a' : '#4a0a0a'); for (let k = 0; k < 8; k++) { const q = (t * .5 + k / 8) % 1; ell(c, sx + Math.sin(k * 3 + t) * 10 * q, y + 8 + q * 120, 1 + q * 5, 1 + q * 4, `rgba(150,80,210,${(.4 * (1 - q)).toFixed(2)})`); } }
    for (let i = 0; i < 30; i++) { const x = ((hash(i + 97) * LW + Math.sin(t * .7 + i) * 20) % LW), y = 130 + hash(i + 98) * 80 + Math.sin(t + i) * 6; if (Math.sin(t * 3 + i * 2) > .3) { R(c, x, y, 1, 1, '#e8ff8a'); glow(c, x, y, 4, '220,255,140', .3); } }
  }
  cena({ id: 97, key: 'fazenda-boa-esperanca', nome: 'Fazenda Boa Esperança', lugar: 'O cacau à noite, a barcaça, a casa-grande e os drones da praga', draw: faz, noite: true, lights: (g, s, t, camL) => { const sx = 1420 - camL; if (vis(sx, 200)) lightAdd(sx, 150, .6, 120); }, plat: P_MAD,
    interact: [['crate', 600], ['bucket', 1100], ['crate', 2200], ['barrel', 3000]] }, [[700, 364, 210], [1900, 384, 140], [2100, 330, 120], [2900, 384, 140]]);

  /* ---------- 98 · LABORATÓRIO CONSCIÊNCIA ---------- */
  function buildLab() { const [cv, c] = mk(W, LH);
    R(c, 0, 0, W, 212, '#14181c'); for (let x = 0; x < W; x += 60) chapa(c, x, 20, 60, 192, '#22282e', { passo: 12, dens: .05 });
    for (let x = 40; x < W; x += 200) { cano(c, x, 20, 192, 5, '#3a4a3a', true, 30); cano(c, x + 100, 20, 60, 4, '#5a3a2a', true, 20); }
    for (let x = 300; x < W; x += 700) { for (let k = 0; k < 4; k++) for (let j = 0; j < 3; j++) crt(c, x + k * 30, 60 + j * 26, 24, 18, 0, k % 2 ? 'ambar' : 'verde', k + j); R(c, x - 4, 140, 128, 30, '#3a3026'); R(c, x - 4, 140, 128, 2, '#5a4a3a'); for (let k = 0; k < 20; k++) R(c, x + k * 6, 146, 4, 3, pick(['#e8433a', '#5ae85a', '#e8c24c', '#3a3a3e'], k)); }
    { const x = 1500; R(c, x, 40, 300, 20, '#2a3a2a'); pxt(c, 'PROJETO CONSCIENCIA', x + 150, 46, '#5ae88a', { s: 1 }); }
    chao(c, 'grade', 98); return cv; }
  function lab(c, s, t, camL) { R(c, 0, 0, LW, LH, '#0a0c0e'); paralaxe(c, meio(98, buildLab2), camL, 1);
    // tubos de vidro com corpos de robô e cérebros de bobina, bobinas de Tesla
    for (let x = 120; x < W; x += 260) { const sx = x - camL; if (!vis(sx, 40)) continue; if (x === 1680) continue; R(c, sx - 1, 90, 30, 116, '#0a0c0e'); R(c, sx, 92, 28, 112, '#0e3a2a'); for (let j = 0; j < 112; j += 3) R(c, sx, 92 + j, 28, 1, 'rgba(90,232,138,.08)'); const fl = Math.sin(t * 1.2 + x) * 2; silhuetaRobo(c, sx + 14, 196 + fl, 80, '#2a4a3a', Math.sin(t * 2 + x) > 0 ? '#5ae88a' : null);
      for (let k = 0; k < 5; k++) { const q = (t * .4 + k / 5 + x * .01) % 1; ell(c, sx + 6 + k * 4, 200 - q * 100, 1, 1, '#a8ffc8'); } R(c, sx + 2, 92, 3, 112, 'rgba(255,255,255,.18)'); chapa(c, sx - 4, 84, 36, 8, '#3a4048', { riv: true, passo: 6 }); chapa(c, sx - 4, 204, 36, 8, '#3a4048', { riv: true, passo: 6 }); glow(c, sx + 14, 150, 30, '90,232,138', .12); }
    for (let x = 300; x < W; x += 700) { const sx = x - camL; if (vis(sx, 140)) for (let k = 0; k < 4; k++) for (let j = 0; j < 3; j++) crt(c, sx + k * 30, 60 + j * 26, 24, 18, t, k % 2 ? 'ambar' : 'verde', k + j * 4 + x); }
    for (const x of [1000, 2200]) { const sx = x - camL; if (!vis(sx, 80)) continue; for (let k = 0; k < 10; k++) R(c, sx - 6 + (k % 2), 120 + k * 8, 12, 6, k % 2 ? '#b8642a' : '#d8843a'); ell(c, sx, 112, 12, 6, '#8a929a'); ell(c, sx, 110, 10, 4, '#c8d0d8'); if (Math.floor(t * 8) % 3 === 0) { for (let r2 = 0; r2 < 3; r2++) { let px0 = sx, py0 = 108; for (let k = 1; k <= 5; k++) { const nx = sx + (hash(k + r2 * 9 + Math.floor(t * 20)) - .5) * 60, ny = 108 - k * 8; lin(c, px0, py0, nx, ny, '#d8f0ff'); px0 = nx; py0 = ny; } } glow(c, sx, 100, 40, '160,220,255', .35); } }
  }
  cena({ id: 98, key: 'laboratorio-consciencia', nome: 'Laboratório Consciência', lugar: 'Debaixo da fábrica: tubos de vidro, bobinas de Tesla e um banco de monitores', draw: lab, noite: true, lights: (g, s, t, camL) => { for (let x = 120; x < W; x += 260) { const sx = x - camL; if (vis(sx, 80)) lightAdd(sx + 14, 150, .45, 50); } }, amb: interno(.2), plat: P_METAL,
    interact: [['barrel', 900], ['crate', 1700], ['barrel', 2700]] }, [[800, 384, 120], [1300, 330, 120], [1700, 384, 120], [2500, 330, 120], [2900, 384, 120]]);

  /* ---------- 99 · OFICINA EM CHAMAS (1990) ---------- */
  function chamas(c, s, t, camL) { R(c, 0, 0, LW, LH, '#1a0a06'); paralaxe(c, meio(99, () => buildOficina(99)), camL, 1);
    c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgba(255,120,70,.7)'; c.fillRect(0, 0, LW, LH); c.restore();
    for (let x = 0; x < W; x += 90) { const sx = x - camL; if (vis(sx, 60)) { K.fogo(c, sx, 212, t + x, 1.2 + hash(x) * .8); if (x % 270 === 0) K.fogo(c, sx + 30, 60 + hash(x) * 40, t + x * 2, 1); } }
    K.fumaca(c, LW * .3, 30, t, 10, '50,40,40', 2.5); K.fumaca(c, LW * .75, 20, t + 3, 10, '50,40,40', 2.5);
    for (let i = 0; i < 40; i++) { const q = (t * .3 + hash(i)) % 1, x = (hash(i + 5) * LW + Math.sin(t + i) * 20), y = 220 - q * 220; R(c, x, y, 1, 1, q < .5 ? '#ffd27a' : '#ff7a3a'); } // brasas
    for (let x = 400; x < W; x += 800) { const sx = x - camL, q = (t * .2 + x) % 1; if (vis(sx, 60)) { c.save(); c.translate(sx, 40); c.rotate(.2 + q * .3); R(c, -30, -3, 60, 6, '#3a1a0a'); K.fogo(c, 0, -2, t + x, .6); c.restore(); } } // viga caindo
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,90,30,${(.08 + Math.sin(t * 9) * .03).toFixed(3)})`; c.fillRect(0, 0, LW, LH); c.restore();
  }
  cena({ id: 99, key: 'oficina-chamas', nome: 'Oficina do Pontal · 1990', lugar: 'A oficina pegando fogo', draw: chamas2, noite: true, lights: (g, s, t, camL) => { for (let x = 0; x < W; x += 180) { const sx = x - camL; if (vis(sx, 80)) lightAdd(sx, 190, .8 + Math.sin(t * 7 + x) * .1, 80); } }, amb: interno(.45), plat: P_MAD, interact: [['crate', 520], ['barrel', 1900]] }, platOfi);

  /* ---------- 111 · A ROÇA DA FAMÍLIA (1974) ---------- */
  function casinha(c, x, cor, sd) { R(c, x - 1, 132, 162, 81, '#3a2414'); reboco(c, x, 133, 160, 79, cor, sd); R(c, x - 12, 118, 184, 16, '#8a3a1e'); for (let k = 0; k < 184; k += 8) { R(c, x - 12 + k, 118, 7, 16, k % 16 ? '#a84a2a' : '#c85a3a'); R(c, x - 12 + k, 118, 7, 1, '#e07a4a'); } R(c, x - 14, 132, 188, 3, '#5a2a14');
    R(c, x + 64, 160, 30, 52, '#5a3a22'); R(c, x + 66, 162, 12, 48, '#7a5434'); R(c, x + 80, 162, 12, 48, '#6a4a2a'); for (const wx of [x + 14, x + 116]) { R(c, wx, 150, 30, 26, '#3a2414'); R(c, wx + 2, 152, 26, 22, '#2a4a6a'); R(c, wx + 2, 152, 12, 22, '#4a7a3a'); R(c, wx + 15, 152, 13, 22, '#3a6a2a'); R(c, wx - 2, 176, 34, 3, '#e8e2d2'); } R(c, x + 12, 196, 136, 16, 'rgba(60,40,20,.15)'); }
  function buildRoca() { const [cv, c] = mk(W, LH);
    for (let x = 0; x < W; x += 70 + Math.floor(hash(x + 3) * 40)) cacaueiro(c, x, 0, x + 111);
    casinha(c, 560, '#f0dcb0', 111); casinha(c, 1760, '#d8e4c8', 112);
    { const x = 1250; vigaV(c, x - 4, 70, 8, 142, '#8a8478'); for (let k = 0; k < 3; k++) R(c, x - 20 + k * 20, 210 - k * 2, 4, 4, '#5a5a5a'); R(c, x + 10, 176, 40, 36, '#4a5a6a'); R(c, x + 12, 178, 36, 2, '#8a9aaa'); cano(c, x + 50, 196, 140, 4, '#8a929a'); R(c, x + 190, 186, 40, 26, '#5a7a8a'); R(c, x + 192, 188, 36, 6, '#7ab8d8'); } // cata-vento (as pás giram no draw), bomba e a caixa d'água
    for (let x = 0; x < W; x += 6) { R(c, x, 196, 1, 16, '#6a4a2a'); } for (const yy of [198, 204]) R(c, 0, yy, W, 1, '#8a6a44'); // cerca de arame
    chao(c, 'terra', 111); pos(111, c, 0); return cv; }
  function roca(c, s, t, camL) { sky(c, s, t, camL); K.nuvens(c, s, t, camL, 4, 24); fundo(111, c, s, t, camL);
    paralaxe(c, longe(111, () => { const [cv, c2] = mk(1200, LH); for (let x = 0; x < 1200; x++) { const h = 60 + Math.sin(x / 110) * 22 + Math.sin(x / 37) * 7; R(c2, x, 212 - h, 1, h, '#5a8a4a'); R(c2, x, 212 - h, 1, 2, '#7aa85a'); } for (let i = 0; i < 70; i++) ell(c2, hash(i) * 1200, 150 + hash(i + 1) * 40, 7 + hash(i + 2) * 8, 6, '#3a6a32'); return cv; }), camL, .3);
    paralaxe(c, meio(111, buildRoca), camL, 1);
    { const sx = 1250 - camL; if (vis(sx, 60)) { const a = t * 3; for (let k = 0; k < 6; k++) { const q = a + k * TAU / 6; lin(c, sx, 70, sx + Math.cos(q) * 22, 70 + Math.sin(q) * 22, '#d8d4c8', 2); R(c, sx + Math.cos(q) * 18 - 2, 70 + Math.sin(q) * 18 - 2, 4, 4, k % 2 ? '#c83a2a' : '#e8e2d2'); } ell(c, sx, 70, 3, 3, '#3a3a3a'); R(c, sx - 2, 66, 26, 3, '#8a8478'); R(c, sx + 20, 62, 8, 10, '#c83a2a'); } } // o cata-vento girando
    { const sx = 1490 - camL; if (vis(sx, 20)) for (let k = 0; k < 3; k++) { const q = (t * 2 + k / 3) % 1; R(c, sx + 2, 194 + q * 12, 2, 2, '#9ad8f0'); } } // pingo d'água
    for (let i = 0; i < 6; i++) { const wx = 300 + i * 260 + Math.sin(t * .7 + i) * 30, sx = wx - camL; if (!vis(sx, 10)) continue; const bico = Math.sin(t * 4 + i) > .6 ? 1 : 0; R(c, sx, 205, 7, 6, '#f2efe6'); R(c, sx + 5, 202 + bico, 4, 4, '#f2efe6'); R(c, sx + 8, 204 + bico, 2, 1, '#e8a020'); R(c, sx + 6, 201 + bico, 2, 1, '#c83a2a'); R(c, sx + 1, 211, 1, 1, '#e8a020'); R(c, sx + 4, 211, 1, 1, '#e8a020'); } // galinhas
    { const sx = 900 - camL; if (vis(sx, 30)) { R(c, sx, 196, 26, 14, '#f2efe6'); R(c, sx + 4, 198, 6, 4, '#3a2a1a'); R(c, sx + 16, 200, 5, 3, '#3a2a1a'); R(c, sx + 24, 192, 10, 10, '#f2efe6'); R(c, sx + 32, 196, 3, 2, '#e8b0a0'); R(c, sx + 26, 190, 2, 3, '#e8e2d2'); for (const lx of [2, 8, 16, 22]) R(c, sx + lx, 210, 2, 2, '#3a2a1a'); R(c, sx - 3, 198 + Math.sin(t * 3) * 2, 3, 1, '#3a2a1a'); } } // a vaca
  }
  /* ---------- fogo de verdade: língua de chama em colunas de pixel, com núcleo claro e pontas vermelhas ---------- */
  function chama(c, x, base, w, h, t, sd = 0, k = 1) { const half = w / 2;
    for (let i = 0; i < w; i += k) { const d = Math.abs(i - half) / half, ruid = .55 + .45 * Math.sin(t * 7 + i * .45 + sd) * Math.sin(t * 3.3 + i * .21 + sd * 2); const hh = Math.max(0, h * (1 - Math.pow(d, 1.5)) * ruid); if (hh < 1) continue;
      const xx = Math.round(x - half + i), core = d < .45; R(c, xx, base - hh, k, hh, '#c8281a'); R(c, xx, base - hh * .82, k, hh * .82, '#ff6a1a'); R(c, xx, base - hh * .6, k, hh * .6, '#ffa22a'); if (core) R(c, xx, base - hh * .36, k, hh * .36, '#ffe68a'); if (d < .2) R(c, xx, base - hh * .18, k, hh * .18, '#fffbe0'); }
    for (let q = 0; q < 4; q++) { const f = (t * 1.8 + q / 4 + sd * .13) % 1, lx = x + Math.sin(t * 5 + q * 2 + sd) * half * .5, ly = base - h * (.7 + f * .7), r = (1 - f) * w * .08 + 1; R(c, lx - r, ly - r * 1.4, r * 2, r * 2.8, f < .4 ? '#ffa22a' : '#d8401a'); }
    c.save(); c.globalCompositeOperation = 'lighter'; for (let r = 3; r >= 1; r--) ell(c, x, base - h * .4, w * .5 * r, h * .45 * r, `rgba(255,110,30,${(.045).toFixed(3)})`); c.restore(); }
  /* destroços pretos do primeiro plano: monte de entulho, viga atravessada, ferragem, com contorno aceso pelo fogo */
  function destrocos(c, x, base, t, tipo, sd) { const P = '#070302', B = (xx, yy, w, h, col = P) => R(c, Math.round(xx / 2) * 2, Math.round(yy / 2) * 2, Math.max(2, Math.round(w / 2) * 2), Math.max(2, Math.round(h / 2) * 2), col);
    const borda = (xx, yy, w) => { B(xx, yy, w, 2, '#4a1206'); for (let q = 0; q < w; q += 6) if (hash(q + xx + sd) > .55) B(xx + q, yy, 4, 2, Math.sin(t * 6 + q + sd) > .2 ? '#ff6a1a' : '#a8300c'); };
    const vigaDiag = (x0, y0, x1, y1, e) => { const n = Math.max(1, Math.round(Math.abs(x1 - x0) / 4)); for (let i = 0; i <= n; i++) { const u = i / n, xx = x0 + (x1 - x0) * u, yy = y0 + (y1 - y0) * u; B(xx, yy, 6, e); if (i % 2 === 0) B(xx, yy, 6, 2, '#5a1808'); } for (let k = 0; k < 3; k++) { const u = .2 + k * .3; B(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + e, 2, 2, '#ff8a2a'); } };
    const W2 = 300; let topo = []; for (let q = 0; q < W2; q += 4) { const u = q / W2, h = (Math.sin(u * Math.PI) * (60 + hash(sd) * 46) + Math.abs(Math.sin(q * .09 + sd)) * 22 + hash(q * .7 + sd) * 14) * (tipo === 3 ? .75 : 1); topo.push(h); B(x + q, base - h, 4, h); }
    for (let q = 0, i = 0; q < W2; q += 4, i++) { const h = topo[i]; B(x + q, base - h, 4, 2, '#3a0e04'); if (hash(i + sd * 3) > .7) B(x + q, base - h, 4, 2, Math.sin(t * 5 + i) > 0 ? '#ff7a2a' : '#b8380c'); }
    for (let i = 0; i < 6; i++) { const px2 = x + 20 + hash(i + sd) * (W2 - 40), py = base - 6 - hash(i * 3 + sd) * 24; if (Math.sin(t * 4 + i * 1.7 + sd) > -.3) B(px2, py, 2 + (i % 2) * 2, 2, i % 3 ? '#ff4a10' : '#ffb84a'); } // brasa nas frestas
    for (let k = 0; k < 7; k++) { const bx = x + 20 + hash(k + sd * 5) * (W2 - 60), by = base - 20 - hash(k * 3 + sd) * 50, bw = 18 + hash(k + 1) * 26, bh = 10 + hash(k + 2) * 16; B(bx, by - bh, bw, bh); B(bx, by - bh, bw, 2, '#4a1206'); } // tijolo e caibro solto por cima do monte
    if (tipo === 0) { vigaDiag(x - 30, base - 40, x + 170, base - 170, 16); vigaDiag(x + 80, base - 140, x + 320, base - 24, 12); for (let k = 0; k < 4; k++) { const fx = x + 120 + k * 12; for (let j = 0; j < 40; j += 2) B(fx + Math.sin(j * .2 + k) * 3, base - 60 - j, 2, 2); } // ferragem torta
      B(x + 170, base - 80, 30, 4); B(x + 172, base - 80, 4, 30); B(x + 194, base - 80, 4, 30); B(x + 170, base - 104, 4, 24); borda(x + 170, base - 82, 30); } // cadeira caída
    else if (tipo === 1) { const fx = x + 30, fy = base - 40; for (let q = 0; q < 140; q += 2) { const u = q / 140, h = 34 + Math.sin(u * Math.PI) * 26 + (u > .25 && u < .7 ? 16 : 0); B(fx + q, fy - h + 34, 2, h); } borda(fx + 30, fy - 42, 70); for (const wx of [fx + 30, fx + 110]) { B(wx - 14, base - 28, 28, 28); B(wx - 6, base - 20, 12, 12, '#1a0804'); } for (let q = 0; q < 2; q++) { const gx = fx + 40 + q * 34; B(gx, fy - 34, 26, 14, '#2a0a04'); B(gx + 4, fy - 30, 18, 8, Math.sin(t * 9 + q) > 0 ? '#ff6a1a' : '#c8401a'); } chama(c, fx + 70, fy - 44, 40, 40, t, sd, 2); } // o Fuscão queimado
    else if (tipo === 2) { B(x + 40, base - 150, 8, 150); B(x + 140, base - 120, 8, 120); for (let k = 0; k < 4; k++) { const yy = base - 140 + k * 34; vigaDiag(x + 40, yy, x + 148, yy + 22, 4); for (let q = 0; q < 6; q++) if (hash(q + k + sd) > .4) B(x + 52 + q * 14, yy + q * 3 - 10, 8, 10); } borda(x + 40, base - 152, 10); for (let k = 0; k < 3; k++) { B(x + 170, base - 20 - k * 12, 36, 10); B(x + 174 + (k % 2) * 4, base - 18 - k * 12, 28, 2, '#2a0a04'); } } // estante tombada e pilha de pneu
    else { B(x + 100, base - 200, 10, 200); vigaDiag(x + 60, base - 196, x + 160, base - 186, 6); for (let j = 0; j < 90; j += 2) B(x + 158 + Math.sin(j * .08 + t * 1.2) * (j * .2), base - 186 + j, 2, 2); B(x + 150 + Math.sin(t * 1.2 + 90 * .08) * 18, base - 98, 6, 4, '#ff9a3a'); borda(x + 100, base - 202, 10); } // poste quebrado com fio pendurado soltando faísca
    chama(c, x + 50 + hash(sd) * 120, base - topo[Math.floor((50 + hash(sd) * 120) / 4)] + 6, 34 + hash(sd + 1) * 20, 40 + hash(sd + 2) * 30, t, sd, 2); }
  /* teto do incêndio, pendurado na frente (vigas e fios queimados descendo do alto) */
  function tetoFrente(c, x, t, sd) { const P = '#070302'; for (let q = 0; q < 200; q += 2) { const h = 10 + Math.abs(Math.sin(q * .05 + sd)) * 14 + hash(q + sd) * 6; R(c, x + q, 0, 2, h, P); } for (let k = 0; k < 3; k++) { const fx = x + 30 + k * 60; let px2 = fx; for (let j = 0; j < 80 + k * 20; j += 2) { px2 = fx + Math.sin(j * .06 + t * (1 + k * .3) + sd) * j * .12; R(c, Math.round(px2), 20 + j, 2, 2, P); } R(c, Math.round(px2) - 2, 100 + k * 20, 6, 4, P); if (Math.sin(t * 8 + k + sd) > .6) { R(c, Math.round(px2), 104 + k * 20, 2, 2, '#ffe68a'); R(c, Math.round(px2) + 3, 108 + k * 20, 2, 2, '#ff8a2a'); } } R(c, x + 10, 24, 180, 6, '#2a0a04'); }
  function chamas2(c, s, t, camL) { R(c, 0, 0, LW, LH, '#1a0a06');
    // céu da noite pegando fogo pelos buracos do telhado (camada de trás, parallax .3)
    { const g = c.createLinearGradient(0, 0, 0, 60); g.addColorStop(0, '#2a0806'); g.addColorStop(1, '#a8300c'); c.fillStyle = g; c.fillRect(0, 0, LW, 60); for (let i = 0; i < 5; i++) K.fumaca(c, ((i * 140 - camL * .3) % 700 + 700) % 700 - 100, 50, t + i, 8, '40,20,18', 2.4); }
    paralaxe(c, meio(99, () => buildOficina(99)), camL, 1);
    c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgba(255,120,70,.72)'; c.fillRect(0, 0, LW, LH); c.restore();
    for (let y = 0; y < 150; y += 2) R(c, 0, y, LW, 2, `rgba(24,6,4,${((1 - y / 150) * .5).toFixed(3)})`); for (let i = 0; i < 40; i++) { const x = ((hash(i + 990) * W * 1 - camL) % W + W) % W; if (x < LW) R(c, x, 50 + hash(i) * 40, 3 + hash(i * 3) * 6, 30 + hash(i * 5) * 70, 'rgba(20,6,4,.35)'); } // fuligem
    // buracos no telhado: recorta a camada do meio mostrando o céu em brasa
    cada(camL, 300, 80, 140, (sx, i) => { const w = 70 + hash(i + 3) * 60; for (let q = 0; q < w; q += 2) { const h = 10 + Math.sin(q / w * Math.PI) * (22 + hash(i) * 14) + hash(q + i) * 4; R(c, sx + q, 0, 2, h, q % 6 ? '#c8401a' : '#e8601a'); R(c, sx + q, h - 2, 2, 2, '#2a0804'); } chama(c, sx + w * .3, 40, 26, 26, t, i, 1); });
    // fumaça grossa rolando no teto, em duas faixas
    for (let k = 0; k < 2; k++) for (let i = 0; i < 9; i++) { const x = ((i * 70 + t * (8 + k * 6) - camL * (.6 + k * .3)) % 640 + 640) % 640 - 80, y = 6 + k * 24 + Math.sin(t * .7 + i) * 4; for (let q = 0; q < 70; q++) { const a = hash(q + i * 13 + k * 7) * TAU, r = Math.sqrt(hash(q * 3 + i + k)), px2 = x + Math.cos(a) * r * 34, py = y + Math.sin(a) * r * 11, top = py < y - 3; R(c, Math.round(px2 / 3) * 3, Math.round(py / 3) * 3, 3, 3, top ? (k ? '#5a2a1c' : '#3a1810') : (k ? '#2a120c' : '#1a0a06')); } }
    // fogo subindo pelos pilares e pelas janelas, e lambendo a viga do teto
    cada(camL, 120, 0, 20, (sx, i) => { if (i % 2) return; chama(c, sx + 4, 212, 16, 70 + hash(i) * 40, t, i * 3, 1); chama(c, sx + 4, 140, 12, 40, t + 1, i * 5, 1); });
    cada(camL, 480, 140, 130, (sx, i) => { chama(c, sx + 60, 142, 110, 50, t, i + 40, 1); for (let q = 0; q < 6; q++) R(c, sx + q * 24 + 4, 66 + hash(q + i) * 40, 12, 3, '#1a0604'); }); // as janelas estouraram
    cada(camL, 34, 0, 20, (sx, i) => chama(c, sx, 42, 14 + hash(i) * 10, 8 + hash(i + 2) * 12, t, i + 70, 1)); // a viga do teto pegando fogo
    // fogo no chão em linha
    cada(camL, 46, 0, 40, (sx, i) => chama(c, sx, 214, 24 + hash(i) * 26, 22 + hash(i + 1) * 40, t, i, 1));
    // viga caindo
    for (let x = 400; x < W; x += 800) { const sx = x - camL, q = (t * .2 + x) % 1; if (vis(sx, 60)) { c.save(); c.translate(sx, 40 + q * 20); c.rotate(.2 + q * .3); R(c, -30, -3, 60, 6, '#3a1a0a'); R(c, -30, -3, 60, 1, '#ff6a1a'); c.restore(); chama(c, sx, 44 + q * 20, 20, 18, t, x, 1); } }
    // brasas e cinzas subindo
    for (let i = 0; i < 70; i++) { const q = (t * (.2 + hash(i) * .25) + hash(i + 7)) % 1, x = (hash(i + 5) * LW + Math.sin(t * 1.4 + i) * 24) % LW, y = 220 - q * 230; R(c, x, y, i % 5 ? 1 : 2, 1, q < .35 ? '#ffe68a' : q < .7 ? '#ff7a3a' : '#5a3a30'); }
    // calor tremendo e clarão pulsando
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,90,30,${(.09 + Math.sin(t * 9) * .03 + Math.sin(t * 2.3) * .02).toFixed(3)})`; c.fillRect(0, 0, LW, LH); for (let y = 200; y < LH; y += 2) { c.fillStyle = `rgba(255,110,40,${(.06 + Math.sin(t * 8 + y * .3) * .02).toFixed(3)})`; c.fillRect(0, y, LW, 1); } c.restore();
  }
  /* ---------- 111 · A ROÇA DE 1974: o mesmo lugar da roça do Capítulo 1 (mesmas serras, mesmo chão, mesmas
     árvores do kit do HdMaps), só que antes de tudo: sem as casas, sem o carro, sem a barraca e sem placa.
     Só mato, cerca de mourão, o cata-vento, o poço, o milharal novinho e a bancada do Edilsinho. ---------- */
  const HK = () => window.HdMaps?.kit;
  const ROCA_ARV = [[26, 0, 1.15, 0], [210, 0, .7, 1], [397, 0, 1.0, 0], [700, 0, 1.1, 1], [905, 0, 1.15, 0], [1380, 0, 1.2, 0], [1660, 0, .8, 1], [1820, 0, 1.25, 0], [2100, 0, .9, 1], [2330, 0, 1.1, 0]];
  const ROCA_CERCA = [[0, 120], [470, 180], [1120, 90], [1560, 140], [2160, 120]];
  function buildRoca2() { const H = HK(), F = H.FLOOR, [cv, c] = mk(W, LH), dither = H.dither;
    R(c, 0, F - 31, W, 3, '#57923f'); R(c, 0, F - 28, W, 9, '#68a34b'); R(c, 0, F - 19, W, 24, '#80b751'); dither(c, 0, F - 29, W, '#68a34b'); dither(c, 0, F - 20, W, '#80b751'); R(c, 0, F - 31, W, 1, '#9ccc68');
    for (let i = 0; i < W / 3; i++) { const x = hash(i + 50) * W, y = F - 27 + hash(i + 51) * 30; if (y > F + 3) continue; R(c, x, y, 2 + hash(i) * 5, 1, hash(i + 3) > .5 ? '#6fa848' : '#92c860'); }
    for (let i = 0; i < W / 14; i++) { const x = hash(i + 70) * W, y = F - 17 + hash(i + 71) * 18; R(c, x, y - 2, 1, 3, '#3e863d'); R(c, x + 1, y - 3, 1, 4, '#58a046'); R(c, x + 2, y - 1, 1, 2, '#3e863d'); if (i % 3 === 0) R(c, x + 4, y - 3, 2, 2, pick(['#efcf71', '#f2f2e6', '#e88a8a', '#c8a0e8'], i)); } // mato alto e flor do campo (ainda sem roçado)
    R(c, 0, F, W, 50, '#a17349'); R(c, 0, F + 17, W, 18, '#93673f'); R(c, 0, F + 35, W, 20, '#825a36'); dither(c, 0, F + 16, W, '#93673f'); dither(c, 0, F + 15, W, '#93673f'); dither(c, 0, F + 34, W, '#825a36'); dither(c, 0, F + 33, W, '#825a36');
    for (let i = 0; i < W / 2; i++) { const x = hash(i + 90) * W, y = F + 11 + hash(i + 91) * 43; R(c, x, y, 1 + hash(i) * 3, 1, hash(i + 2) > .5 ? '#b68b54' : '#7a5230'); }
    for (let i = 0; i < W / 12; i++) { const x = hash(i + 110) * W, y = F + 15 + hash(i + 111) * 36, r = 1.5 + hash(i + 112) * 2.5; ell(c, x, y, r + 1, r, '#6a5a48'); ell(c, x, y - .5, r, r - .5, '#b5a58c'); R(c, x - 1, y - 1, 1, 1, '#e0d4bc'); }
    for (let i = 0; i < W / 50; i++) { let x = hash(i + 130) * W, y = F + 11; for (let k = 0; k < 9 + hash(i) * 8; k++) { R(c, x, y, 1, 1, '#6a4a2c'); x += hash(i * 5 + k) > .5 ? 1 : -1; y += 1; } }
    R(c, 0, F, W, 2, '#a6d055'); R(c, 0, F + 2, W, 3, '#3f7f35'); R(c, 0, F + 5, W, 2, '#736a3a');
    for (let x = 0; x < W; x++) { const h = hash(x * 3 + 7); if (h > .45) R(c, x, F + 5, 1, 1 + Math.round(h * 4), '#3f7f35'); if (h < .25) R(c, x, F - 1 - Math.round(h * 8), 1, 1 + Math.round(h * 8), '#5a9a40'); }
    for (let i = 0; i < 30; i++) { const x = hash(i + 801) * W; ell(c, x, F + 12 + hash(i + 802) * 26, 16 + hash(i) * 20, 2, 'rgba(160,120,80,.35)'); } // trilha de carro de boi
    for (const [x, w] of ROCA_CERCA) { for (let xx = x; xx < x + w; xx += 22) { const h = 20 + hash(xx) * 6; R(c, xx, F - h, 4, h, '#6a5a3a'); R(c, xx, F - h, 1, h, '#8a7654'); R(c, xx + 3, F - h, 1, h, '#4a3e28'); R(c, xx, F - h - 1, 4, 1, '#9a8660'); } for (const yy of [F - 17, F - 9]) for (let xx = x; xx < x + w; xx += 2) R(c, xx, yy + Math.round(Math.sin(xx * .05) * 1), 1, 1, '#8a8a7a'); } // cerca de mourão e arame farpado
    for (let i = 0; i < 9; i++) H.bush(c, 140 + i * 260 + hash(i) * 60, 30 + hash(i + 3) * 20);
    for (let x = 40; x < W; x += 340) cacaueiro(c, x + 120, 0, x + 111);
    { const x = 1250; vigaV(c, x - 4, 70, 8, F - 70, '#8a8478'); for (let k = 0; k < 3; k++) R(c, x - 20 + k * 20, F - 2 - k * 2, 4, 4, '#5a5a5a'); R(c, x + 10, F - 36, 40, 36, '#4a5a6a'); R(c, x + 12, F - 34, 36, 2, '#8a9aaa'); cano(c, x + 50, F - 16, 140, 4, '#8a929a'); R(c, x + 190, F - 26, 40, 26, '#5a7a8a'); R(c, x + 192, F - 24, 36, 6, '#7ab8d8'); }
    poco(c, 1060, F); bananeira(c, 330, F, 1); bananeira(c, 1540, F, 2); bananeira(c, 2050, F, 3); carroca(c, 2260, F);
    { const x = 1950; R(c, x, F - 30, 70, 4, '#7a5434'); R(c, x, F - 30, 70, 1, '#9a7454'); R(c, x + 3, F - 26, 3, 26, '#5a3a22'); R(c, x + 64, F - 26, 3, 26, '#5a3a22'); R(c, x + 6, F - 40, 22, 10, '#6a4a2a'); R(c, x + 8, F - 38, 8, 6, '#2a2a2a'); engrenagem(c, x + 40, F - 34, 4, 0, '#9aa2aa'); engrenagem(c, x + 50, F - 36, 3, 0, '#c8962a'); R(c, x + 56, F - 42, 1, 12, '#8a929a'); placaTxt(c, x + 8, F - 62, 56, 12, '#e8d8b0', 'INVENCOES', '#7a2a14', '#5a3a22'); R(c, x + 14, F - 50, 1, 20, '#5a3a22'); R(c, x + 56, F - 50, 1, 20, '#5a3a22'); }
    { const x = 760; for (let k = 0; k < 8; k++) { R(c, x + k * 10, F - 8, 3, 8, '#5a3a22'); } R(c, x - 4, F - 10, 90, 2, '#7a5434'); } // canteiro com estaca
    return cv; }
  function roca2(c, s, t, camL) { const H = HK(); if (!H) return roca(c, s, t, camL); const far = H.buildFar(), F = H.FLOOR;
    H.sky(c, s, t, camL); const sun = H.sunInfo(s), lean = sun.lean, la = Math.min(1, Math.abs(lean) * 1.3) * sun.str, rel = far[lean >= 0 ? 3 : 4];
    [.04, .1, .22].forEach((p, i) => { H.tile(c, far[i], camL * p, p); if (la > .03) { c.globalAlpha = la; H.tile(c, rel[i], camL * p, p); c.globalAlpha = 1; } if (i === 1) H.haze(c, s, t, camL, 120, 200); });
    for (let i = 0; i < 3; i++) { const a = t * .4 + i * 2.1, x = ((i * 170 + t * 6) % (LW + 60)) - 30 + Math.cos(a) * 14, y = 36 + i * 8 + Math.sin(a) * 5, f = Math.floor(t * 4 + i) % 2; R(c, x - 4, y + (f ? 0 : 1), 3, 1, '#1a1a1a'); R(c, x + 1, y + (f ? 0 : 1), 3, 1, '#1a1a1a'); R(c, x - 1, y + 1, 2, 1, '#1a1a1a'); }
    paralaxe(c, meio('111b', buildRoca2), camL, 1);
    if (sun.str > .04) { const sh = `rgba(18,30,52,${.30 * sun.str})`, reach = lean * (14 + Math.abs(lean) * 26);
      for (const [fx, fw] of ROCA_CERCA) { if (fx - camL > LW + 40 || fx + fw - camL < -40) continue; for (let xx = fx; xx < fx + fw; xx += 22) H.slant(c, xx - camL, xx - camL + 4, F, reach * .7, 4, sh); }
      for (const [tx, , sc, kind] of ROCA_ARV) { const x = tx - camL; if (x < -120 || x > LW + 120) continue; H.slant(c, x - 2, x + 3, F, reach * .8, 5, sh); ell(c, x + reach * (kind ? 1.5 : 1.2) * sc, F + 4, (kind ? 16 : 24) * sc, 3.2, sh); } }
    for (const [tx, , sc, kind] of ROCA_ARV) { const x = tx - camL; if (x < -70 || x > LW + 70) continue; H.tree(c, x, F, sc, kind, t, tx, lean >= 0 ? Math.max(.35, lean) : Math.min(-.35, lean)); }
    for (let i = 0; i < 14; i++) { const x = Math.round(470 + i * 8.5) - camL; if (x < -10 || x > LW + 10) continue; const y = F - 3 + (i % 2) * 3, wv = Math.round(Math.sin(t * 2 + i * .2) * 1), h = 9; R(c, x, y - h, 2, h, '#5a9a40'); R(c, x, y - h, 1, h, '#7aba58'); for (let k = 0; k < 3; k++) { R(c, x - 1 - k + wv, y - 5 - k, 2, 1, '#4a9a3a'); R(c, x + 2 + k + wv, y - 7 - k, 2, 1, '#5aaa48'); } } // milharal recém-plantado
    { const sx = 1250 - camL; if (vis(sx, 60)) { const a = t * 3; for (let k = 0; k < 6; k++) { const q = a + k * TAU / 6; lin(c, sx, 70, sx + Math.cos(q) * 22, 70 + Math.sin(q) * 22, '#d8d4c8', 2); R(c, sx + Math.cos(q) * 18 - 2, 70 + Math.sin(q) * 18 - 2, 4, 4, k % 2 ? '#c83a2a' : '#e8e2d2'); } ell(c, sx, 70, 3, 3, '#3a3a3a'); R(c, sx - 2, 66, 26, 3, '#8a8478'); R(c, sx + 20, 62, 8, 10, '#c83a2a'); } }
    { const sx = 1490 - camL; if (vis(sx, 20)) for (let k = 0; k < 3; k++) { const q = (t * 2 + k / 3) % 1; R(c, sx + 2, F - 18 + q * 12, 2, 2, '#9ad8f0'); } }
    for (let i = 0; i < 6; i++) { const wx = 300 + i * 260 + Math.sin(t * .7 + i) * 30, sx = wx - camL; if (!vis(sx, 10)) continue; const bico = Math.sin(t * 4 + i) > .6 ? 1 : 0, y = F - 7; R(c, sx, y, 7, 6, '#f2efe6'); R(c, sx + 5, y - 3 + bico, 4, 4, '#f2efe6'); R(c, sx + 8, y - 1 + bico, 2, 1, '#e8a020'); R(c, sx + 6, y - 4 + bico, 2, 1, '#c83a2a'); R(c, sx + 1, y + 6, 1, 1, '#e8a020'); R(c, sx + 4, y + 6, 1, 1, '#e8a020'); }
    { const sx = 900 - camL, y = F - 16; if (vis(sx, 30)) { R(c, sx, y, 26, 14, '#f2efe6'); R(c, sx + 4, y + 2, 6, 4, '#3a2a1a'); R(c, sx + 16, y + 4, 5, 3, '#3a2a1a'); R(c, sx + 24, y - 4, 10, 10, '#f2efe6'); R(c, sx + 32, y, 3, 2, '#e8b0a0'); R(c, sx + 26, y - 6, 2, 3, '#e8e2d2'); for (const lx of [2, 8, 16, 22]) R(c, sx + lx, y + 14, 2, 2, '#3a2a1a'); R(c, sx - 3, y + 2 + Math.sin(t * 3) * 2, 3, 1, '#3a2a1a'); } }
    { const sx = 176 - camL; if (vis(sx, 140)) varal(c, sx, sx + 90, F - 34, t, 3); }
    for (let i = 0; i < 6; i++) { const x = ((hash(i + 111) * LW + t * 12 * (i % 2 ? 1 : -1)) % LW + LW) % LW, y = 150 + Math.sin(t * 2 + i) * 18 + hash(i) * 40, f = Math.floor(t * 10 + i) % 2, cor = pick(['#ffe24a', '#f2efe6', '#ff8a3a'], i); R(c, x - (f ? 2 : 1), y, f ? 2 : 1, 2, cor); R(c, x + 1, y, f ? 2 : 1, 2, cor); R(c, x, y, 1, 2, '#1a1a1a'); }
    { const sx = 1960 - camL; if (vis(sx, 60)) faisca(c, sx + 40, F - 36, t * .6, 3); }
  }
  cena({ id: 111, key: 'roca-1974', nome: 'A roça · 1974', lugar: 'A mesma roça do Da Roça, antes de tudo: só mato, cerca de mourão, o cata-vento e o poço', draw: roca2, lights: () => {}, plat: P_MAD,
    interact: [['bucket', 900], ['crate', 1500], ['crate', 1528, 1], ['bucket', 2600]] }, [[1000, 384, 140], [2200, 384, 140], [2400, 330, 120]]);

  /* ---------- 112 · UNIVERSIDADE DO CACAU (feira de ciências, 1985) ---------- */
  function buildFacul() { const [cv, c] = mk(W, LH);
    R(c, 0, 30, W, 182, '#e8e0cc'); ruido(c, 0, 30, W, 182, ['#d8d0bc', '#f2ead6'], .07, 112); for (let x = 0; x < W; x += 200) { R(c, x, 30, 14, 182, '#c8bca4'); R(c, x + 2, 30, 3, 182, '#f2ead6'); } R(c, 0, 26, W, 6, '#8a7a5a');
    for (let x = 60; x < W; x += 400) { R(c, x - 2, 60, 124, 64, '#5a4a3a'); R(c, x, 62, 120, 60, '#2a5a3a'); for (let k = 0; k < 6; k++) R(c, x + 8 + hash(k + x) * 90, 70 + k * 8, 20 + hash(k) * 20, 1, '#e8f0e8'); R(c, x + 4, 120, 112, 3, '#8a7a5a'); } // lousas com fórmula
    { const x = 900; R(c, x, 40, 600, 16, '#2a4a8a'); pxt(c, 'FEIRA DE CIENCIAS 1985 · UNIVERSIDADE DO CACAU', x + 300, 44, '#ffe24a', { s: 1 }); for (let k = 0; k < 600; k += 12) caida(c, x + k, 58, x + k + 12, 58, 3, pick(['#e8433a', '#ffe24a', '#2c8a3a', '#2c6ab8'], k)); }
    for (let x = 140; x < W; x += 320) { R(c, x, 168, 140, 6, '#f2efe6'); R(c, x, 174, 140, 38, '#2a5a8a'); R(c, x, 174, 140, 2, '#4a7ab8'); R(c, x + 10, 130, 120, 30, '#f2efe6'); R(c, x + 10, 130, 120, 6, pick(['#e8433a', '#2c8a3a', '#c8a020', '#7a3a8a'], x)); pxt(c, pick(['FOGUETE', 'VULCAO', 'RADIO', 'ROBO', 'MOTOR', 'PILHA'], x / 320), x + 70, 140, '#2a2a2a', { s: 1 });
      for (let k = 0; k < 4; k++) { const q = hash(k + x); R(c, x + 14 + k * 30, 160 - q * 10, 14, 8 + q * 10, pick(['#8a929a', '#c8962a', '#b8302a', '#3a6ab8'], k + x)); } }
    { const x = 1700; R(c, x, 168, 160, 44, '#5a3a22'); R(c, x, 168, 160, 3, '#8a6040'); motorE1(c, x + 20, 168, 0, true); R(c, x + 70, 146, 70, 22, '#4a6a8a'); R(c, x + 72, 148, 66, 6, '#7ab8d8'); pxt(c, 'BOMBA A CACAU · EDILSON', x + 80, 120, '#2a2a2a', { s: 1 }); }
    chao(c, 'ladrilho', 112); return cv; }
  function facul(c, s, t, camL) { R(c, 0, 0, LW, LH, '#2a2620'); paralaxe(c, meio(112, buildFacul2), camL, 1);
    for (let x = 100; x < W; x += 200) { const sx = x - camL; if (vis(sx, 30)) { R(c, sx - 14, 30, 28, 3, '#f8fff0'); R(c, sx - 14, 33, 28, 1, '#a8a090'); } }
    { const sx = 1720 - camL; if (vis(sx, 80)) { motorE1(c, sx, 168, t, true); for (let k = 0; k < 3; k++) { const q = (t * 1.5 + k / 3) % 1; R(c, sx + 138, 154 + q * 12, 2, 2, '#9ad8f0'); } } }
    for (let i = 0; i < 10; i++) { const wx = ((hash(i + 112) * W + t * 10 * (i % 2 ? 1 : -1)) % W + W) % W, sx = wx - camL; if (vis(sx, 10)) K.gente(c, sx, 212, i + 71); }
    for (let i = 0; i < 8; i++) { const sx = 900 + i * 70 - camL; if (vis(sx, 10) && Math.sin(t * 4 + i) > .7) R(c, sx, 64 - Math.abs(Math.sin(t * 5 + i)) * 6, 2, 2, '#ffe24a'); } // confete
  }
  cena({ id: 112, key: 'faculdade-1985', nome: 'Universidade do Cacau · 1985', lugar: 'A feira de ciências: estandes, lousas e a bomba d\'água a cacau', draw: facul, lights: (g, s, t, camL) => { for (let x = 100; x < W; x += 200) { const sx = x - camL; if (vis(sx, 80)) lightAdd(sx, 34, .45, 60); } }, amb: interno(.65), plat: P_MAD,
    interact: [['crate', 700], ['trash', 1300], ['crate', 2500], ['trash', 3300]] }, [[1100, 384, 140], [1300, 330, 120], [2700, 384, 140], [2900, 330, 120]]);

  /* =====================================================================
     HOJE · NOVA DOURADO (a cidade-máquina debaixo de Ilhéus)
     ===================================================================== */
  function hexChao(c, cor = '#1e242c') { R(c, 0, 212, W, LH - 212, cor); R(c, 0, 212, W, 1, '#2ae8ff'); R(c, 0, 213, W, 1, '#0a3a44'); for (let y = 216; y < LH; y += 8) for (let x = ((y / 8) % 2) * 10; x < W; x += 20) { R(c, x, y, 18, 1, sh(cor, .7)); R(c, x, y, 1, 7, sh(cor, .7)); if (hash(x + y) > .93) R(c, x + 4, y + 3, 8, 1, '#0e5a6a'); } for (let y = 214; y < LH; y += 2) R(c, 0, y, W, 1, `rgba(0,0,0,${((y - 212) / 58 * .35).toFixed(3)})`); }
  function paredeFirma(c, x0, w, cor = '#22282e') { for (let x = x0; x < x0 + w; x += 48) { chapa(c, x, 20, 48, 192, cor, { passo: 16, dens: .04 }); R(c, x + 22, 30, 4, 172, sh(cor, .75)); R(c, x + 23, 30, 1, 172, '#0e3a44'); } }
  function holo(c, x, y, w, h, t, txt2, cor = '#2ae8ff', rosto = false) { c.save(); c.globalCompositeOperation = 'lighter'; const a = .5 + Math.sin(t * 3) * .1; R(c, x, y, w, h, `rgba(${hexRgb(cor)},${(.08 * a).toFixed(3)})`); for (let j = 0; j < h; j += 2) R(c, x, y + j, w, 1, `rgba(${hexRgb(cor)},${(.06 * a).toFixed(3)})`);
    if (rosto) { const cx = x + w / 2, cy = y + h * .45; ell(c, cx, cy, w * .2, h * .3, `rgba(255,210,80,${(.35 * a).toFixed(2)})`); R(c, cx - w * .2, cy - h * .32, w * .4, h * .1, `rgba(255,200,60,${(.4 * a).toFixed(2)})`); R(c, cx - w * .1, cy - h * .05, 3, 2, 'rgba(255,255,220,.8)'); R(c, cx + w * .05, cy - h * .05, 3, 2, 'rgba(255,255,220,.8)'); R(c, cx - w * .08, cy + h * .12, w * .16, 1, 'rgba(255,240,180,.7)'); R(c, cx + w * .08, cy + h * .1, 1, 1, 'rgba(255,240,180,.7)'); }
    c.restore(); if (txt2) pxt(c, txt2, x + w / 2, y + h - 10, cor, { s: 1 }); }
  // 100 · CELA DE CONTENÇÃO
  function buildCela() { const [cv, c] = mk(W, LH); R(c, 0, 0, W, 212, '#0e1014'); paredeFirma(c, 0, W);
    for (let x = 120; x < W; x += 240) { R(c, x - 2, 70, 64, 142, '#0a0c10'); R(c, x, 72, 60, 140, '#14181e'); for (let k = 6; k < 60; k += 8) R(c, x + k, 72, 2, 140, '#3a4048'); R(c, x, 72, 60, 4, '#3a4048'); pxt(c, 'C-' + (x / 240 + 1).toFixed(0).padStart(2, '0'), x + 30, 60, '#e8433a', { s: 1 }); }
    for (let x = 60; x < W; x += 480) { chapa(c, x, 140, 36, 72, '#30363e', { passo: 8 }); ell(c, x + 18, 140, 18, 8, '#30363e'); R(c, x + 4, 150, 28, 40, '#1a3a4a'); R(c, x + 6, 152, 6, 36, 'rgba(160,230,255,.3)'); } // cápsulas de criogenia
    for (let x = 0; x < W; x += 300) cano(c, x, 26, 300, 6, '#3a4048', false, 50); hexChao(c); return cv; }
  function cela(c, s, t, camL) { R(c, 0, 0, LW, LH, '#08090c'); paralaxe(c, meio(100, buildCela), camL, 1);
    for (let x = 120; x < W; x += 240) { const sx = x - camL; if (vis(sx, 80)) { c.save(); c.globalCompositeOperation = 'lighter'; for (let k = 6; k < 60; k += 8) R(c, sx + k + 2, 76, 1, 136, `rgba(255,42,26,${(.3 + Math.sin(t * 8 + k) * .15).toFixed(2)})`); c.restore(); } }
    for (let x = 60; x < W; x += 480) { const sx = x - camL; if (vis(sx, 60)) { const q = (t * .3 + x) % 1; ell(c, sx + 18, 190 - q * 40, 1, 1, '#c8f0ff'); glow(c, sx + 18, 170, 18, '120,220,255', .15); } }
    const al = Math.sin(t * 4) > 0; for (let x = 200; x < W; x += 400) { const sx = x - camL; if (vis(sx, 60)) { R(c, sx - 4, 30, 8, 6, '#2a2a2e'); R(c, sx - 3, 31, 6, 4, al ? '#ff2a1a' : '#4a0a0a'); if (al) { glow(c, sx, 34, 20, '255,42,26', .35); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,30,20,.05)'; c.fillRect(sx - 60, 36, 120, 176); c.restore(); } } }
    for (let x = 300; x < W; x += 600) { const sx = x - camL; if (vis(sx, 60)) holo(c, sx, 100, 56, 40, t, 'NIVEL -3', '#ff4a3a'); }
  }
  cena({ id: 100, key: 'cela-contencao', nome: 'Cela de Contenção · Nível -3', lugar: 'Grades de laser, cápsulas de criogenia e alarme vermelho', draw: cela, noite: true, lights: (g, s, t, camL) => { for (let x = 200; x < W; x += 400) { const sx = x - camL; if (vis(sx, 80) && Math.sin(t * 4) > 0) lightAdd(sx, 36, .5, 80); } }, amb: interno(.15), plat: P_NEON,
    interact: [['crate', 900], ['crate', 928, 1], ['barrel', 2200], ['crate', 3100]] }, [[900, 384, 120], [1100, 330, 110], [2000, 384, 120], [2200, 330, 110], [2400, 276, 100]]);

  // 101 · NOVA DOURADO · AVENIDA DOS ROBÔS
  function buildArranha(sd, larg = 1400, cor = '#141a24') { const [cv, c] = mk(larg, LH); let x = 0, i = 0; while (x < larg) { const w = 40 + hash(i + sd) * 60, h = 90 + hash(i + sd + 1) * 130, top = 212 - h; R(c, x, top, w, h, cor); R(c, x, top, w, 1, sh(cor, 1.6)); R(c, x, top, 1, h, sh(cor, 1.3));
      for (let j = top + 6; j < 206; j += 6) for (let k = 4; k < w - 4; k += 6) if (hash(i * 31 + j + k + sd) > .55) R(c, x + k, j, 3, 2, pick(['#2ae8ff', '#ffd24a', '#ff4a8a', '#5a6a8a'], i + j + k));
      if (hash(i + sd + 9) > .5) { R(c, x + w / 2, top - 14, 1, 14, sh(cor, 1.5)); R(c, x + w / 2 - 1, top - 16, 3, 2, '#ff2a1a'); } x += w + 4 + hash(i + sd + 3) * 10; i++; } return cv; }
  function buildAvenida() { const [cv, c] = mk(W, LH);
    for (let x = 0; x < W; x += 300) { R(c, x, 100, 8, 112, '#22282e'); R(c, x + 1, 100, 2, 112, '#3a444e'); } R(c, 0, 92, W, 10, '#1a1e24'); R(c, 0, 92, W, 1, '#2ae8ff'); R(c, 0, 101, W, 1, '#0a3a44'); // trilho do maglev
    for (let x = 200; x < W; x += 500) { chapa(c, x, 150, 80, 62, '#1e242c', { passo: 12 }); R(c, x + 4, 156, 72, 26, '#0a1a24'); R(c, x + 4, 156, 72, 1, '#2ae8ff'); pxt(c, pick(['RACAO', 'OLEO', 'PECAS', 'SORRIA'], x / 500), x + 40, 186, '#ffd24a', { s: 1 }); }
    hexChao(c, '#1a1e26'); for (let x = 0; x < W; x += 40) R(c, x, 240, 20, 2, '#ffd24a'); return cv; }
  function avenida(c, s, t, camL) { R(c, 0, 0, LW, LH, '#06080e'); // teto de rocha da caverna, com luzes penduradas
    for (let x = 0; x < LW; x += 2) { const h = 14 + Math.sin((x + camL * .1) / 30) * 6 + Math.sin((x + camL * .1) / 7) * 2; R(c, x, 0, 2, h, '#1a1612'); R(c, x, h - 1, 2, 1, '#2a241e'); }
    paralaxe(c, longe(1011, () => buildArranha(3, 1400, '#0e121a')), camL, .15); c.fillStyle = 'rgba(10,20,40,.4)'; c.fillRect(0, 20, LW, 192);
    paralaxe(c, longe(1012, () => buildArranha(7, 1400, '#161c28')), camL, .35);
    { const sx = 700 - camL * .35; holo(c, ((sx % 1400) + 1400) % 1400 - 200, 30, 120, 90, t, 'SORRIA. O PATRAO CUIDA', '#ffd24a', true); }
    paralaxe(c, meio(101, buildAvenida), camL, 1);
    // maglev passando, carros voadores, drones, gente-robô
    { const q = (t * 160) % (W * 2) - W / 2, sx = q - camL; if (vis(sx, 300)) { for (let k = 0; k < 4; k++) { chapa(c, sx + k * 70, 78, 66, 14, '#d8dce0', { riv: false }); R(c, sx + k * 70 + 4, 81, 58, 5, '#14202a'); for (let j = 0; j < 6; j++) R(c, sx + k * 70 + 6 + j * 10, 82, 6, 3, '#ffd27a'); } glow(c, sx + 280, 85, 14, '255,240,200', .4); } }
    for (let i = 0; i < 6; i++) { const y = 40 + i * 9, sx = ((i * 330 + t * (60 + i * 25) * (i % 2 ? 1 : -1)) % (LW + 200) + LW + 200) % (LW + 200) - 100; R(c, sx, y, 14, 4, '#2a3038'); R(c, sx + 2, y - 2, 8, 2, '#3a4a5a'); R(c, sx + (i % 2 ? 13 : 0), y + 1, 1, 2, '#ff2a1a'); R(c, sx + (i % 2 ? 0 : 13), y + 1, 1, 2, '#fff0b0'); R(c, sx + 3, y + 4, 8, 1, '#2ae8ff'); }
    for (let i = 0; i < 6; i++) { const wx = ((hash(i + 101) * W + t * 16 * (i % 2 ? 1 : -1)) % W + W) % W, sx = wx - camL; if (vis(sx, 20)) { silhuetaRobo(c, sx, 212, 26, '#1a1e26', '#2ae8ff'); } }
    for (let x = 200; x < W; x += 500) { const sx = x - camL; if (vis(sx, 80)) neon(c, pick(['NOVA DOURADO', 'SETOR 7', 'ZONA SEGURA'], x / 500), sx + 40, 140, pick(['#2ae8ff', '#ff4a8a', '#ffd24a'], x / 500), t, x); }
  }
  cena({ id: 101, key: 'nova-dourado', nome: 'Nova Dourado · Avenida dos Robôs', lugar: 'A cidade-máquina debaixo de Ilhéus: arranha-céus, maglev e o holograma do Patrão', draw: avenida, noite: true, lights: (g, s, t, camL) => { for (let x = 0; x < W; x += 300) { const sx = x - camL; if (vis(sx, 80)) lightAdd(sx + 4, 104, .5, 70); } }, amb: interno(.2), plat: P_NEON,
    interact: [['crate', 800], ['barrel', 1600], ['crate', 2400], ['barrel', 3200]] }, [[1000, 384, 120], [1200, 330, 110], [2600, 384, 120], [2800, 330, 110]]);

  // 102 · FÁBRICA DE CLONES
  function buildClones() { const [cv, c] = mk(W, LH); R(c, 0, 0, W, 212, '#0e1218'); paralaxe0(c); paredeFirma(c, 0, W, '#1e2630');
    for (let x = 100; x < W; x += 220) { R(c, x - 2, 60, 54, 120, '#0a0c10'); R(c, x, 62, 50, 116, '#0e2a34'); chapa(c, x - 4, 52, 58, 10, '#3a444e', { riv: true }); chapa(c, x - 4, 178, 58, 10, '#3a444e', { riv: true }); }
    { const x = 1400; R(c, x, 30, 320, 18, '#1a2a34'); pxt(c, 'CIDADAOS DE REPOSICAO', x + 160, 35, '#2ae8ff', { s: 1 }); }
    hexChao(c); return cv; }
  function paralaxe0() {}
  function clones(c, s, t, camL) { R(c, 0, 0, LW, LH, '#06080c'); paralaxe(c, meio(102, buildClones), camL, 1);
    const tipos = ['c3_gabriela', 'c3_vo_benta', 'c3_mestre_arraia', 'c3_lauro', 'c3_edilson'];
    for (let x = 100; x < W; x += 220) { const sx = x - camL; if (!vis(sx, 60)) continue; c.save(); c.beginPath(); c.rect(sx, 62, 50, 116); c.clip(); c.globalAlpha = .7; c.translate(sx + 25, 176); c.scale(.5, .5); try { window.Art.drawCharacter(c, tipos[(x / 220 | 0) % tipos.length], 0, 0, { frame: 0, facing: 1, grounded: true, emotion: 'neutral' }); } catch (e) {} c.restore();
      c.save(); c.globalCompositeOperation = 'lighter'; R(c, sx, 62, 50, 116, 'rgba(42,200,255,.12)'); const scan = 62 + ((t * 40 + x) % 116); R(c, sx, scan, 50, 2, 'rgba(120,240,255,.5)'); c.restore(); R(c, sx + 2, 62, 3, 116, 'rgba(255,255,255,.15)'); }
    for (let x = 0; x < W; x += 700) { const sx = x + 300 - camL; if (vis(sx, 300)) { esteira(c, sx, 196, 240, t, 14); for (let k = 0; k < 4; k++) { const bx = sx + ((k * 60 + t * 14) % 240); silhuetaRobo(c, bx + 10, 196, 30, '#c8b8a8', '#2ae8ff'); } } }
  }
  cena({ id: 102, key: 'fabrica-clones', nome: 'Fábrica de Clones', lugar: 'Tubos com cópias de gente de Ilhéus e a esteira dos cidadãos de reposição', draw: clones, noite: true, lights: (g, s, t, camL) => { for (let x = 100; x < W; x += 220) { const sx = x - camL; if (vis(sx, 80)) lightAdd(sx + 25, 120, .4, 50); } }, amb: interno(.2), plat: P_NEON,
    interact: [['crate', 900], ['barrel', 1800], ['crate', 2700]] }, [[800, 384, 120], [1000, 330, 110], [2000, 384, 120], [2900, 384, 120], [3100, 330, 110]]);

  // 103 · TREM MAGNÉTICO (em cima dos vagões, no túnel)
  function buildTrem() { const [cv, c] = mk(W, LH); for (let x = 0; x < W; x += 300) { chapa(c, x + 4, 150, 292, 62, '#c8ccd2', { passo: 20, dens: .03 }); R(c, x + 4, 150, 292, 4, '#e8ecf0'); R(c, x + 10, 160, 280, 14, '#1a2028'); for (let k = 0; k < 280; k += 20) R(c, x + 12 + k, 162, 14, 10, '#ffd27a'); R(c, x + 4, 190, 292, 3, '#e8433a'); pxt(c, 'AURORA LOGISTICA', x + 150, 196, '#3a3e44', { s: 1 }); R(c, x, 176, 6, 20, '#3a3e44'); }
    R(c, 0, 212, W, LH - 212, '#0a0c10'); for (let x = 0; x < W; x += 30) { R(c, x, 214, 20, 3, '#2a2e34'); } return cv; }
  function trem(c, s, t, camL) { R(c, 0, 0, LW, LH, '#05060a'); const vel = t * 900;
    // paredes do túnel passando rápido, luzes em faixa
    for (let i = 0; i < 12; i++) { const x = ((i * 60 - vel - camL * .5) % 720 + 720) % 720 - 120; R(c, x, 0, 40, 150, '#14161c'); R(c, x, 0, 2, 150, '#2a2e34'); R(c, x + 10, 40, 20, 4, '#fff0b0'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,240,180,.08)'; c.fillRect(x - 40, 0, 120, 150); c.restore(); }
    for (let i = 0; i < 30; i++) { const x = ((hash(i) * LW - vel * 1.6) % LW + LW) % LW; R(c, x, 20 + hash(i + 1) * 120, 40, 1, 'rgba(160,220,255,.25)'); }
    cano(c, 0, 10, LW, 6, '#2a2e34', false, 60);
    paralaxe(c, meio(103, buildTrem), camL, 1);
    const tr = Math.round(Math.sin(t * 30) * .6); if (tr) { c.drawImage(c.canvas, 0, 0, c.canvas.width, c.canvas.height, 0, tr, c.canvas.width, c.canvas.height); }
    for (let x = 0; x < W; x += 300) { const sx = x - camL; if (vis(sx, 20)) { R(c, sx - 3, 150, 10, 2, '#0a0c10'); faisca(c, sx, 210, t, x); } }
  }
  cena({ id: 103, key: 'trem-magnetico', nome: 'Trem Magnético', lugar: 'Em cima dos vagões de carga, no túnel, a 300 por hora', draw: trem, noite: true, lights: (g, s, t, camL) => {}, amb: interno(.25), plat: P_METAL,
    interact: [['crate', 700], ['crate', 728, 1], ['barrel', 1600], ['crate', 2500], ['barrel', 3300]] }, [[600, 384, 120], [1200, 330, 120], [1800, 384, 120], [2400, 330, 120], [3000, 384, 120]]);

  // 104 · USINA DOS MIL MOTORES
  function buildUsina() { const [cv, c] = mk(W, LH); R(c, 0, 0, W, 212, '#14100c');
    for (let j = 0; j < 3; j++) for (let x = 20 + j * 13; x < W; x += 46) { const y = 70 + j * 46; R(c, x - 1, y - 17, 28, 18, '#0a0806'); R(c, x, y - 16, 26, 16, j === 2 ? '#a87a2a' : '#6a4a1a'); R(c, x, y - 16, 2, 16, '#c8962a'); ell(c, x + 13, y - 20, 4, 5, '#1a1a1e'); R(c, x + 2, y, 24, 2, '#3a2a14'); } // fileiras de motores E-1 sumindo no fundo
    for (let x = 0; x < W; x += 160) cano(c, x, 20, 160, 8, '#5a4a3a', false, 40); for (let x = 80; x < W; x += 320) cano(c, x, 20, 192, 8, '#5a4a3a', true, 40);
    viga(c, 0, 158, W, 10, '#5a5e64'); chao(c, 'grade', 104); return cv; }
  function usina(c, s, t, camL) { R(c, 0, 0, LW, LH, '#0a0806'); paralaxe(c, meio(104, buildUsina), camL, 1);
    for (let j = 0; j < 3; j++) for (let x = 20 + j * 13; x < W; x += 46) { const sx = x - camL, y = 70 + j * 46; if (!vis(sx, 20)) continue; const on = Math.sin(t * 3 + x * .1 + j) > -.3; ell(c, sx + 13, y - 20, 3, 4, on ? '#ffd27a' : '#5a4a2a'); if (on && (x + j) % 3 === 0) glow(c, sx + 13, y - 20, 8, '255,200,100', .18); }
    for (let x = 300; x < W; x += 600) { const sx = x - camL; if (vis(sx, 80)) { engrenagem(c, sx, 120, 24, t, '#5a5e64', x); engrenagem(c, sx + 40, 150, 14, -t * 1.7, '#8a6a2a', x + 3); } }
    for (let x = 80; x < W; x += 320) { const sx = x - camL; if (vis(sx, 30)) K.fumaca(c, sx + 4, 30, t + x, 4, '200,190,170', 1); }
    const pulso = .5 + Math.sin(t * 2) * .5; c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,180,60,${(.03 + pulso * .04).toFixed(3)})`; c.fillRect(0, 0, LW, LH); c.restore();
  }
  cena({ id: 104, key: 'usina-mil-motores', nome: 'Usina dos Mil Motores', lugar: 'Mil cópias do motor do Edilson, em fileiras, até onde a vista alcança', draw: usina, noite: true, lights: (g, s, t, camL) => { for (let x = 0; x < W; x += 200) { const sx = x - camL; if (vis(sx, 80)) lightAdd(sx, 100, .35, 70); } }, amb: interno(.25), plat: P_METAL,
    interact: [['barrel', 800], ['crate', 1700], ['barrel', 2600], ['crate', 3400]] }, [[900, 384, 110], [1200, 330, 110], [1700, 384, 110], [2200, 330, 110], [2700, 384, 110], [3000, 276, 110]]);

  // 105 · ILHÉUS OCUPADA (pôr do sol)
  function buildOcupada() { const [cv, c] = mk(W, LH); const IC = window.IlheusCenarios || {};
    let x = 0, i = 0; while (x < W) { const w = 110 + hash(i + 105) * 80, h = 70 + hash(i + 106) * 60; try { K.sobrado(c, x, w, h, pick(['#e8c8a0', '#c8a8d8', '#a8d0c8', '#f0b8a0', '#e8e0b0'], i), i); } catch (e) { R(c, x, 212 - h, w, h, '#c8b8a0'); }
      if (hash(i + 7) > .5) { R(c, x + 10, 212 - h + 10, w - 20, 24, '#8a1a1a'); pxt(c, 'DOURADO', x + w / 2, 212 - h + 18, '#ffd24a', { s: 1 }); } for (let k = 0; k < 6; k++) R(c, x + hash(k + i) * w, 212 - h + hash(k * 3 + i) * h, 2 + hash(k) * 6, 1, '#3a2a2a'); x += w + 6; i++; }
    for (let x2 = 300; x2 < W; x2 += 700) { R(c, x2, 40, 12, 172, '#2a2e34'); R(c, x2 + 2, 40, 3, 172, '#4a525c'); R(c, x2 - 20, 40, 52, 10, '#2a2e34'); ell(c, x2 + 6, 34, 10, 6, '#3a3e44'); R(c, x2 + 2, 32, 8, 2, '#ff2a1a'); } // torres de vigia
    chao(c, 'asfalto', 105); for (let i2 = 0; i2 < 30; i2++) lin(c, hash(i2) * W, 222 + hash(i2 + 1) * 30, hash(i2) * W + 10 + hash(i2 + 2) * 20, 230 + hash(i2 + 3) * 30, '#1a1a1e'); return cv; }
  function ocupada(c, s, t, camL) { sky(c, s, t, camL); K.nuvens(c, s, t, camL, 5, 26, '#ffb8a0');
    paralaxe(c, longe(105, () => { const [cv, c2] = mk(1200, LH); R(c2, 0, 140, 1200, 72, '#3a5a6a'); for (let k = 0; k < 60; k++) R(c2, hash(k) * 1200, 150 + hash(k + 1) * 50, 8, 1, '#ffc8a0'); for (let x = 0; x < 1200; x += 400) { R(c2, x + 180, 70, 6, 70, '#d8d4c8'); R(c2, x + 160, 84, 46, 5, '#d8d4c8'); ell(c2, x + 183, 66, 4, 5, '#d8d4c8'); } for (let x = 100; x < 1200; x += 300) { R(c2, x, 60, 14, 80, '#2a2e34'); R(c2, x - 30, 60, 74, 6, '#2a2e34'); R(c2, x + 4, 50, 6, 10, '#ff2a1a'); } return cv; }), camL, .3);
    paralaxe(c, meio(105, buildOcupada), camL, 1);
    for (let i = 0; i < 8; i++) { const wx = ((hash(i + 105) * W + t * 14 * (i % 2 ? 1 : -1)) % W + W) % W, sx = wx - camL; if (vis(sx, 20)) { try { window.Art.drawCharacter(c, 'o_cidadao_clone', sx, 212, { frame: t + i, facing: i % 2 ? 1 : -1, moving: true, grounded: true, scale: .5 }); } catch (e) {} } }
    for (let i = 0; i < 5; i++) { const sx = ((i * 300 + t * 50) % (LW + 200)) - 100, y = 50 + Math.sin(t * 2 + i) * 8; R(c, sx - 4, y, 8, 3, '#2a2e34'); R(c, sx - 1, y + 3, 2, 2, Math.sin(t * 9 + i) > 0 ? '#ff2a1a' : '#4a0a0a'); } // drones vigiando
    for (let x = 300; x < W; x += 700) { const sx = x - camL; if (vis(sx, 160)) { const a = Math.sin(t * .8 + x) * .6; c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,60,40,.08)'; c.beginPath(); c.moveTo(sx + 6, 34); c.lineTo(sx + 6 + Math.sin(a) * 120 - 20, 212); c.lineTo(sx + 6 + Math.sin(a) * 120 + 20, 212); c.fill(); c.restore(); } } // holofote de busca
  }
  cena({ id: 105, key: 'ilheus-ocupada', nome: 'Ilhéus Ocupada', lugar: 'A cidade tomada pelos robôs sorridentes do Patrão, ao pôr do sol', draw: ocupada, lights: (g, s, t, camL) => {}, plat: P_METAL,
    interact: [['trash', 600], ['cone', 1400], ['cone', 1460], ['trash', 2600], ['crate', 3300]] }, [[1000, 384, 140], [1200, 330, 120], [2700, 384, 140], [2900, 330, 120]]);

  // 106 · TORRE AURORA (o topo, no vento)
  function buildTorre() { const [cv, c] = mk(W, LH); for (let x = 0; x < W; x += 200) { viga(c, x, 196, 200, 16, '#3a3e46'); } R(c, 0, 212, W, LH - 212, '#1a1c22'); for (let x = 0; x < W; x += 24) { R(c, x, 212, 1, 58, '#2a2e34'); } for (let x = 100; x < W; x += 400) { R(c, x, 120, 6, 76, '#3a3e46'); R(c, x - 20, 120, 46, 4, '#3a3e46'); R(c, x + 1, 110, 4, 10, '#ff2a1a'); } listras(c, 0, 206, W, 4, '#ffd24a', '#14141a'); return cv; }
  function torre(c, s, t, camL) { sky(c, s, t, camL); K.nuvens(c, s, t, camL, 7, 120, '#e8c0d0');
    paralaxe(c, longe(1061, () => buildArranha(11, 1400, '#2a2438')), camL, .08); c.fillStyle = 'rgba(255,190,200,.12)'; c.fillRect(0, 120, LW, 92);
    // o feixe da antena para o céu, que pulsa mais forte com o progresso
    { const sx = 1800 - camL * .5; c.save(); c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 4; k++) { c.fillStyle = `rgba(255,220,100,${(.06 + Math.sin(t * 5 + k) * .02).toFixed(3)})`; c.fillRect(sx - 6 + k * 3, 0, 12 - k * 6 + 6, 200); } c.restore(); R(c, sx - 3, 120, 6, 90, '#3a3e46'); ell(c, sx, 118, 10, 4, '#c8962a'); }
    paralaxe(c, meio(106, buildTorre), camL, 1);
    for (let i = 0; i < 40; i++) { const x = ((hash(i) * LW - t * (200 + hash(i + 1) * 200)) % LW + LW) % LW; R(c, x, 20 + hash(i + 2) * 180, 12 + hash(i + 3) * 18, 1, 'rgba(255,255,255,.25)'); } // vento
    for (let x = 100; x < W; x += 400) { const sx = x - camL; if (vis(sx, 20) && Math.sin(t * 3 + x) > 0) glow(c, sx + 3, 112, 8, '255,42,26', .5); }
  }
  cena({ id: 106, key: 'torre-aurora', nome: 'Torre Aurora', lugar: 'O topo da torre de transmissão, acima das nuvens, com o feixe dourado subindo', draw: torre, lights: (g, s, t, camL) => {}, plat: P_LUXO,
    interact: [['crate', 800], ['barrel', 1700], ['crate', 2600]] }, [[800, 384, 110], [1000, 330, 110], [1200, 276, 110], [2200, 384, 110], [2400, 330, 110], [2600, 276, 110]]);

  // 107 · NÚCLEO AURORA
  function buildNucleo() { const [cv, c] = mk(W, LH); R(c, 0, 0, W, 212, '#0a0806');
    for (let x = 0; x < W; x += 60) { chapa(c, x, 30, 60, 182, '#1c1810', { passo: 20, dens: .03 }); for (let j = 40; j < 200; j += 8) for (let k = 6; k < 54; k += 8) R(c, x + k, j, 4, 2, hash(x + j + k) > .4 ? '#c8962a' : '#3a2a10'); } // paredes de servidor
    for (let x = 0; x < W; x += 120) { cano(c, x, 30, 182, 6, '#86600f', true, 30); } hexChao(c, '#1c1810'); return cv; }
  function nucleo(c, s, t, camL) { R(c, 0, 0, LW, LH, '#050402'); paralaxe(c, meio(107, buildNucleo), camL, 1);
    // os anéis girando em volta do núcleo ∞ (no meio da arena)
    const cx = 2000 * 1 - camL, cy = 110; if (vis(cx, 260)) { for (let r = 3; r >= 1; r--) { const rr = 40 + r * 26, a = t * (.4 + r * .2) * (r % 2 ? 1 : -1), ry = rr * Math.abs(Math.sin(a)); c.fillStyle = '#86600f'; for (let k = 0; k < 64; k++) { const q = k / 64 * TAU; R(c, cx + Math.cos(q) * rr - 1, cy + Math.sin(q) * ry - 1, 3, 3, Math.sin(q) > 0 ? '#f0cc3a' : '#86600f'); } }
      for (const dx of [-12, 12]) { ell(c, cx + dx, cy, 14, 12, '#2a1a04'); ell(c, cx + dx, cy, 12, 10, '#ffd24a'); ell(c, cx + dx, cy, 6, 5, '#2a1a04'); } glow(c, cx, cy, 80, '255,210,80', .25 + Math.sin(t * 4) * .05); }
    for (let i = 0; i < 20; i++) { const q = (t * .5 + hash(i)) % 1; R(c, ((hash(i + 3) * W - camL) % LW + LW) % LW, 212 - q * 200, 1, 3, '#ffd24a'); }
  }
  cena({ id: 107, key: 'nucleo-aurora', nome: 'Núcleo Aurora', lugar: 'O coração da máquina: paredes de servidor e os anéis em volta do infinito', draw: nucleo, noite: true, lights: (g, s, t, camL) => { const sx = 2000 - camL; if (vis(sx, 300)) lightAdd(sx, 110, .8, 220); }, amb: interno(.25), plat: P_LUXO,
    interact: [['crate', 900], ['barrel', 1800]] }, [[900, 384, 120], [1100, 330, 110], [1300, 276, 110], [2700, 384, 120], [2900, 330, 110]]);

  /* =====================================================================
     PRIMEIRO PLANO de todas as cenas: silhuetas pretas recortadas em blocos de pixel (2 px do mundo = 1 px de arte),
     com o contorno aceso pela luz da cena (desenha a forma deslocada na cor da luz e a forma preta por cima).
     ===================================================================== */
  const FR = {};
  const BW = (c, x, y, w, h, col) => { if (w <= 0 || h <= 0) return; R(c, Math.round(x / 2) * 2, Math.round(y / 2) * 2, Math.max(2, Math.round(w / 2) * 2), Math.max(2, Math.round(h / 2) * 2), col); };
  const ellB = (c, cx, cy, rx, ry, col) => { for (let j = -ry; j < ry; j += 2) { const v = (j + 1) / ry, hw = rx * Math.sqrt(Math.max(0, 1 - v * v)); BW(c, cx - hw, cy + j, hw * 2, 2, col); } };
  const PRETO = '#050506';
  function sil(c, desenho, rim, lado = 1, base = PRETO) { if (rim) { desenho(2 * lado, -2, rim); desenho(-2 * lado, 0, sh(rim, .45)); } desenho(0, 0, base); }
  // --- formas ---
  const fGente = (c, x, base, h, sd, o = {}) => (ox, oy, col) => { const X = x + ox, Y = base + oy, cab = h * .085, larg = h * .3, B = (a, top, w, hh) => BW(c, X + a, Y - top, w, hh, col);
    for (let j = 0; j < h * .72; j += 2) { const u = j / (h * .72), w = larg * (.86 + u * .14); B(-w / 2, j + 2, w, 2); } ellB(c, X - larg * .34, Y - h * .72, larg * .2, h * .05, col); ellB(c, X + larg * .34, Y - h * .72, larg * .2, h * .05, col); B(-larg * .34, h * .77, larg * .68, h * .06);
    B(-larg / 2 - h * .06, h * .72, h * .07, h * .38); B(larg / 2 - h * .01, h * .72, h * .07, h * .38); B(-cab * .45, h * .8, cab * .9, h * .05); ellB(c, X, Y - h * .87, cab, cab * 1.15, col);
    const tipo = Math.floor(hash(sd) * 4); if (tipo === 0) for (let k = 0; k < 7; k++) ellB(c, X + Math.cos(k * .9) * cab * .9, Y - h * .91 + Math.sin(k * .9) * cab * .7 - cab * .2, cab * .55, cab * .5, col); else if (tipo === 1) { B(-cab * 1.1, h * .93, cab * 2.2, cab * .5); B(-cab * 1.7, h * .91, cab * 1.2, 2); } else if (tipo === 2) ellB(c, X + cab * .6, Y - h * .99, cab * .55, cab * .5, col);
    if (o.braco) { const bx = (o.braco > 0 ? larg / 2 - 2 : -larg / 2 - 4), wv = Math.round(Math.sin(o.t * 6 + sd) * 4); for (let j = 0; j < h * .4; j += 2) B(bx + wv * j / (h * .4), h * .74 + j, 6, 4); B(bx + wv - 2, h * 1.16, 10, 8); if (o.bandeira) { B(bx + wv + 2, h * 1.4, 2, h * .26); for (let q = 0; q < 18; q += 2) B(bx + wv + 4 + q, h * 1.4 - Math.round(Math.sin(o.t * 7 + q * .3) * 2), 2, 10); } } };
  const fPoste = (c, x, base, h) => (ox, oy, col) => { BW(c, x + ox, base - h + oy, 8, h, col); BW(c, x + ox - 2, base - 14 + oy, 12, 14, col); BW(c, x + ox, base - h + oy, 40, 6, col); BW(c, x + ox + 28, base - h + 6 + oy, 16, 6, col); };
  const fArvore = (c, x, base, h, sd) => (ox, oy, col) => { BW(c, x + ox - 5, base - h * .5 + oy, 10, h * .5, col); for (let k = 0; k < 4; k++) BW(c, x + ox + (k - 1.5) * 12 - 3, base - h * .5 - k * 6 + oy, 6, 24, col); for (let k = 0; k < 9; k++) ellB(c, x + ox + (hash(sd + k) - .5) * h * .7, base - h * .62 - hash(sd + k + 4) * h * .36 + oy, h * .18, h * .12, col); };
  const fFusca = (c, x, base) => (ox, oy, col) => { const X = x + ox, Y = base + oy; for (let q = 0; q < 150; q += 2) { const u = q / 150, hh = 30 + Math.sin(u * Math.PI) * 22 + (u > .25 && u < .7 ? 18 : 0); BW(c, X + q, Y - 14 - hh, 2, hh, col); } for (const wx of [X + 34, X + 116]) ellB(c, wx, Y - 14, 16, 14, col); };
  const fCaixas = (c, x, base, sd) => (ox, oy, col) => { let yy = base; for (let k = 0; k < 3; k++) { const w = 70 - k * 12 + hash(sd + k) * 10, h = 44 - k * 6; BW(c, x + ox + k * 8, yy - h + oy, w, h, col); yy -= h; } };
  const fCabos = (c, x, t, sd, n = 3) => (ox, oy, col) => { for (let k = 0; k < n; k++) { const fx = x + k * 50; for (let j = 0; j < 120 + k * 30; j += 2) BW(c, fx + ox + Math.sin(j * .05 + t * (1 + k * .2) + sd) * j * .1, j + oy, 2, 2, col); } BW(c, x + ox - 20, 0 + oy, n * 50 + 40, 14, col); };
  const fGancho = (c, x, t, sd, comp = 200) => (ox, oy, col) => { const bal = Math.sin(t * 1.1 + sd) * 12; for (let j = 0; j < comp; j += 8) { const u = j / comp; BW(c, x + ox + bal * u - 3, j + oy, 6, 6, col); } const hx = x + ox + bal; BW(c, hx - 4, comp + oy, 8, 10, col); for (let q = 0; q < 16; q += 2) BW(c, hx + Math.sin(q * .25) * 10, comp + 10 + q + oy, 4, 2, col); };
  const fBancada = (c, x, base) => (ox, oy, col) => { const X = x + ox, Y = base + oy; BW(c, X, Y - 70, 200, 10, col); BW(c, X + 4, Y - 60, 90, 60, col); BW(c, X + 180, Y - 60, 12, 60, col); BW(c, X + 100, Y - 20, 92, 6, col); BW(c, X + 20, Y - 96, 30, 26, col); BW(c, X + 14, Y - 102, 42, 8, col); BW(c, X + 50, Y - 92, 24, 6, col); BW(c, X + 74, Y - 96, 4, 14, col); for (let k = 0; k < 4; k++) BW(c, X + 104 + k * 18, Y - 80 - k * 4, 6, 10 + k * 4, col); BW(c, X + 160, Y - 120, 4, 50, col); ellB(c, X + 162, Y - 122, 14, 8, col); BW(c, X + 20, Y - 14, 40, 14, col); ellB(c, X + 130, Y - 8, 10, 8, col); };
  const fPlanta = (c, x, base, sd) => (ox, oy, col) => { BW(c, x + ox - 14, base - 30 + oy, 28, 30, col); for (let k = 0; k < 9; k++) { const a = -Math.PI / 2 + (k - 4) * .3, L = 40 + hash(k + sd) * 30; for (let q = 0; q < L; q += 4) BW(c, x + ox + Math.cos(a) * q, base - 30 + Math.sin(a) * q + q * q * .012 + oy, 6, 4, col); } };
  const fSoro = (c, x, base) => (ox, oy, col) => { BW(c, x + ox, base - 200 + oy, 4, 200, col); BW(c, x + ox - 18, base - 200 + oy, 40, 4, col); BW(c, x + ox - 16, base - 196 + oy, 12, 24, col); for (let k = 0; k < 3; k++) BW(c, x + ox - 20 + k * 18, base - 6 + oy, 8, 6, col); };
  const fMaca = (c, x, base) => (ox, oy, col) => { BW(c, x + ox, base - 60 + oy, 180, 12, col); BW(c, x + ox + 10, base - 74 + oy, 50, 14, col); for (const lx of [16, 160]) { BW(c, x + ox + lx, base - 48 + oy, 6, 40, col); ellB(c, x + ox + lx + 3, base - 6 + oy, 6, 6, col); } BW(c, x + ox - 6, base - 90 + oy, 6, 42, col); };
  const fCabeco = (c, x, base) => (ox, oy, col) => { BW(c, x + ox, base - 40 + oy, 30, 40, col); BW(c, x + ox - 6, base - 46 + oy, 42, 8, col); for (let q = 0; q < 120; q += 2) BW(c, x + ox + 30 + q, base - 30 + Math.sin(q / 120 * Math.PI) * 26 + oy, 2, 4, col); };
  const fRede = (c, x, base, t) => (ox, oy, col) => { for (let q = 0; q < 150; q += 2) { const h = 14 + Math.sin(q / 150 * Math.PI) * 30 + Math.abs(Math.sin(q * .2)) * 6; BW(c, x + ox + q, base - h + oy, 2, h, col); } if (col === PRETO) for (let q = 10; q < 140; q += 8) for (let j = 6; j < 30; j += 8) if (j < 14 + Math.sin(q / 150 * Math.PI) * 26) BW(c, x + ox + q + (j % 16 ? 4 : 0), base - j - 4 + oy, 2, 2, '#2a2018'); for (let k = 0; k < 4; k++) ellB(c, x + ox + 20 + k * 36, base - 34 - Math.sin(k) * 8 + oy, 4, 4, col); BW(c, x + ox + 120, base - 90 + oy, 4, 60, col); };
  const fSacas = (c, x, base, sd) => (ox, oy, col) => { for (let r = 0; r < 3; r++) for (let k = 0; k < 3 - r; k++) { const sx = x + ox + k * 44 + r * 22, sy = base - 20 - r * 28 + oy; ellB(c, sx + 20, sy, 22, 14, col); BW(c, sx + 4, sy - 4, 32, 18, col); } if (col === PRETO) for (let k = 0; k < 3; k++) BW(c, x + 14 + k * 44, base - 26, 20, 2, '#2a2018'); };
  const fFolha = (c, x, base, t, sd) => (ox, oy, col) => { for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k - 4.5) * .2 + Math.sin(t * 1.2 + k + sd) * .04, L = 80 + hash(k + sd) * 60, X = x + ox, Y = base + oy; for (let q = 0; q < L; q += 4) { const w = Math.sin(q / L * Math.PI) * 26 + 4, px2 = X + Math.cos(a) * q, py = Y - 40 + Math.sin(a) * q + q * q * .008; BW(c, px2 - w / 2, py, w, 4, col); } } BW(c, x + ox - 4, base - 60 + oy, 8, 60, col); for (let k = 0; k < 3; k++) ellB(c, x + ox + (k - 1) * 22, base - 70 - k * 8 + oy, 10, 18, col); };
  const fBobina = (c, x, base) => (ox, oy, col) => { BW(c, x + ox, base - 30 + oy, 60, 30, col); for (let k = 0; k < 14; k++) BW(c, x + ox + 18 - (k % 2) * 2, base - 30 - (k + 1) * 10 + oy, 24 + (k % 2) * 4, 8, col); ellB(c, x + ox + 30, base - 186 + oy, 30, 14, col); };
  const fMonitores = (c, x, base) => (ox, oy, col) => { BW(c, x + ox, base - 50 + oy, 150, 50, col); for (let k = 0; k < 3; k++) BW(c, x + ox + 6 + k * 48, base - 100 + oy, 42, 48, col); for (let k = 0; k < 5; k++) BW(c, x + ox + 10 + k * 30, base - 60 + oy, 10, 10, col); if (col === PRETO) for (let k = 0; k < 3; k++) { BW(c, x + 12 + k * 48, base - 94, 30, 30, '#062014'); for (let j = 0; j < 30; j += 4) BW(c, x + 14 + k * 48, base - 92 + j, 6 + hash(j + k) * 20, 2, '#1e7a44'); } };
  const fSucata = (c, x, base, sd) => (ox, oy, col) => { for (let q = 0; q < 240; q += 4) { const u = q / 240, h = Math.sin(u * Math.PI) * (70 + hash(sd) * 40) + hash(q + sd) * 22; BW(c, x + ox + q, base - h + oy, 4, h, col); } for (let k = 0; k < 4; k++) ellB(c, x + ox + 30 + k * 50, base - 30 - hash(k + sd) * 40 + oy, 14, 14, col); for (let j = 0; j < 60; j += 4) BW(c, x + ox + 150 + j, base - 100 - j * .8 + oy, 6, 6, col); };
  const fCerca = (c, x, base) => (ox, oy, col) => { for (const q of [0, 70, 140]) { BW(c, x + ox + q, base - 62 + oy, 8, 62, col); BW(c, x + ox + q - 2, base - 64 + oy, 12, 4, col); } for (const yy of [52, 34, 16]) for (let q = 0; q < 150; q += 2) BW(c, x + ox + q, base - yy + Math.round(Math.sin(q * .06 + yy) * 2) + oy, 2, 2, col); for (let q = 6; q < 150; q += 14) BW(c, x + ox + q, base - 54 + oy, 4, 6, col); };
  const fIsolador = (c, x, base) => (ox, oy, col) => { BW(c, x + ox, base - 160 + oy, 10, 160, col); for (let k = 0; k < 6; k++) BW(c, x + ox - 10, base - 160 - k * 10 + oy, 30, 6, col); BW(c, x + ox - 40, base - 104 + oy, 90, 6, col); };
  // dispõe as peças ao longo do mapa com parallax 1,25
  function espalha(c, cam, t, passo, ini, fn) { const k = 1.25; for (let i = 0; i < 30; i++) { const wx = ini + i * passo + hash(i * 7.3 + ini) * passo * .3, x = wx - cam * (k - 1); if (x > cam + 1400) break; if (x < cam - 400) continue; fn(x, i); } }
  const BASE = 544;

  function grande(c, x, fn) { c.save(); c.translate(x, BASE); c.scale(2, 2); c.translate(-x, -BASE); try { fn(); } finally { c.restore(); } } // peça mais perto: blocos de 2 px de arte
  FR[112] = (c, cam, t) => { const rim = '#ffd8a0'; espalha(c, cam, t, 420, 140, (x, i) => { if (i % 3 === 2) { grande(c, x, () => sil(c, fPlanta(c, x, BASE, i), rim)); return; } for (let q = 0; q < 4; q++) grande(c, x, () => sil(c, fGente(c, x + q * 30 + (q % 2) * 6, BASE + 6 + (q % 2) * 4, 118 + hash(i + q) * 16, i * 4 + q, { braco: (i + q) % 3 === 0 ? 1 : 0, t }), rim)); if (i % 2 === 0) { const fx = x + 150, fy = BASE - 300; if (Math.floor(t * 1.7 + i) % 7 === 0) { glow(c, fx, fy, 60, '255,255,240', .6); BW(c, fx - 4, fy - 4, 8, 8, '#ffffff'); } } }); }; // a plateia da feira, com flash de câmera
  FR[90] = (c, cam, t) => { const rim = '#ffe8b0'; espalha(c, cam, t, 600, 200, (x, i) => { if (i % 3 === 0) grande(c, x, () => sil(c, fBancada(c, x, BASE), rim)); else if (i % 3 === 1) sil(c, fGancho(c, x + 60, t, i, 160 + hash(i) * 80), rim); else { grande(c, x, () => sil(c, fCaixas(c, x, BASE, i), rim)); grande(c, x, () => sil(c, fPlanta(c, x + 120, BASE, i), rim)); } }); };
  FR[108] = (c, cam, t) => { const rim = '#7a9ae8'; espalha(c, cam, t, 600, 200, (x, i) => { if (i % 2 === 0) grande(c, x, () => sil(c, fBancada(c, x, BASE), rim)); else sil(c, fGancho(c, x + 60, t, i, 200), rim); }); };
  FR[110] = (c, cam, t) => { const rim = '#ffb070'; espalha(c, cam, t, 600, 200, (x, i) => { if (i % 2 === 0) grande(c, x, () => sil(c, fBancada(c, x, BASE), rim)); else grande(c, x, () => sil(c, fCaixas(c, x, BASE, i), rim)); }); };
  FR[91] = (c, cam, t) => { espalha(c, cam, t, 520, 100, (x, i) => { const rim = pick(['#ff4a8a', '#4ae8ff', '#ffe24a'], i); if (i % 4 === 0) grande(c, x, () => sil(c, fPoste(c, x, BASE, 200), rim)); else if (i % 4 === 1) grande(c, x, () => sil(c, fFusca(c, x, BASE), rim)); else if (i % 4 === 2) { for (let q = 0; q < 3; q++) grande(c, x, () => sil(c, fGente(c, x + q * 30, BASE + 4, 118 + hash(i + q) * 14, i * 5 + q), rim)); } else { grande(c, x, () => sil(c, fGente(c, x, BASE + 4, 124, i * 3 + 1, { braco: 1, t }), rim)); grande(c, x + 70, () => sil(c, fGente(c, x + 70, BASE + 6, 112, i * 3 + 2), rim)); } }); };
  FR[92] = (c, cam, t) => { const rim = '#ffc070'; espalha(c, cam, t, 560, 80, (x, i) => { if (i % 3 === 0) grande(c, x, () => sil(c, fSucata(c, x, BASE, i), rim)); else if (i % 3 === 1) grande(c, x, () => sil(c, fFusca(c, x, BASE + 10), rim)); else grande(c, x, () => sil(c, fCerca(c, x, BASE), rim)); }); };
  FR[93] = (c, cam, t) => { const rim = '#fff0b0'; espalha(c, cam, t, 380, 60, (x, i) => { const perto = (x / 2 - cam / 2) ; if (i % 5 === 4) { grande(c, x, () => sil(c, fIsolador(c, x, BASE), '#a8e8ff')); return; } for (let q = 0; q < 4; q++) grande(c, x, () => sil(c, fGente(c, x + q * 28 + (q % 2) * 5, BASE + 8 + (q % 2) * 5, 116 + hash(i * 3 + q) * 16, i * 9 + q, { braco: (i + q) % 2 ? 1 : -1, bandeira: (i + q) % 4 === 0, t }), rim)); }); };
  FR[109] = (c, cam, t) => { espalha(c, cam, t, 520, 60, (x, i) => grande(c, x, () => sil(c, i % 2 ? fCerca(c, x, BASE) : fIsolador(c, x, BASE), '#5a6a9a'))); };
  FR[94] = (c, cam, t) => { const rim = '#c8f0e0'; espalha(c, cam, t, 520, 160, (x, i) => { if (i % 3 === 0) grande(c, x, () => sil(c, fSoro(c, x, BASE), rim)); else if (i % 3 === 1) grande(c, x, () => sil(c, fMaca(c, x, BASE), rim)); else grande(c, x, () => sil(c, fPlanta(c, x, BASE, i), rim)); }); };
  FR[95] = (c, cam, t) => { const rim = '#ffb070'; espalha(c, cam, t, 480, 40, (x, i) => { if (i % 3 === 0) grande(c, x, () => sil(c, fCabeco(c, x, BASE), rim)); else if (i % 3 === 1) grande(c, x, () => sil(c, fSacas(c, x, BASE, i), rim)); else grande(c, x, () => sil(c, fRede(c, x, BASE, t), rim)); }); };
  FR[97] = (c, cam, t) => { const rim = '#9ab8ff'; espalha(c, cam, t, 460, 40, (x, i) => { if (i % 3 === 2) grande(c, x, () => sil(c, fCerca(c, x, BASE), rim)); else grande(c, x, () => sil(c, fFolha(c, x, BASE + 40, t, i), rim)); }); };
  FR[98] = (c, cam, t) => { const rim = '#5ae88a'; espalha(c, cam, t, 520, 120, (x, i) => { if (i % 3 === 0) { grande(c, x, () => sil(c, fBobina(c, x, BASE), rim)); if (Math.floor(t * 8 + i) % 3 === 0) { let px2 = x + 30, py = BASE - 190; for (let k = 1; k <= 6; k++) { const nx = x + 30 + (hash(k + Math.floor(t * 20) + i) - .5) * 120, ny = BASE - 190 - k * 14; lin(c, px2, py, nx, ny, '#d8fff0', 2); px2 = nx; py = ny; } glow(c, x + 30, BASE - 210, 60, '120,255,180', .4); } } else if (i % 3 === 1) grande(c, x, () => sil(c, fMonitores(c, x, BASE), rim)); else sil(c, fCabos(c, x, t, i, 4), rim); }); };
  FR[111] = (c, cam, t) => { const rim = '#fff0c0'; espalha(c, cam, t, 640, 260, (x, i) => { if (i % 2 === 0) grande(c, x, () => sil(c, fArvore(c, x, BASE + 10, 200, i + 5), '#7ab84a', 1, '#14301a')); else grande(c, x, () => sil(c, fCerca(c, x, BASE + 20), '#c8a870', 1, '#2a1e12')); }); }; // de dia a frente é verde-escura, não preta

  /* ---------- vida e atmosfera a mais em cada cena ---------- */
  const maisAni = (id, fn) => { const velho = ANI[id]; ANI[id] = (c, s, t, camL) => { velho?.(c, s, t, camL); fn(c, s, t, camL); }; };
  function fogos(c, t, sd, n = 3) { for (let k = 0; k < n; k++) { const ciclo = 2.6 + k * .7, f = ((t + k * 1.3 + sd) % ciclo) / ciclo, cx = 60 + hash(Math.floor((t + k * 1.3 + sd) / ciclo) + k * 9) * (LW - 120), cy = 40 + hash(Math.floor((t + k * 1.3) / ciclo) + k * 3) * 50, cor = pick(['#ffe24a', '#ff4a8a', '#4ae8ff', '#8aff5a', '#ffffff'], Math.floor((t + k) / ciclo) + k);
    if (f < .3) { const u = f / .3; R(c, cx, 200 - (200 - cy) * u, 1, 3, '#ffe8b0'); } else { const u = (f - .3) / .7; for (let q = 0; q < 20; q++) { const a = q / 20 * TAU, r = u * 30, px2 = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r + u * u * 14; if (u < .85 || q % 2) R(c, px2, py, u < .5 ? 2 : 1, u < .5 ? 2 : 1, u > .7 ? sh(cor, .6) : cor); } if (u < .2) glow(c, cx, cy, 30, '255,240,200', .35); } } }
  maisAni(93, (c, s, t) => fogos(c, t, 0, 4));
  maisAni(94, (c, s, t, camL) => { const rel = (t % 7) < .12 || ((t % 7) > .22 && (t % 7) < .3); cada(camL, 600, 220, 80, (sx, i, wx) => { if (wx === 1420) return; for (let k = 0; k < 18; k++) { const x = sx + hash(k + i) * 68, y = 47 + ((t * 120 + hash(k * 3) * 64) % 64); R(c, x, y, 1, 3, 'rgba(170,190,230,.6)'); } if (rel) R(c, sx, 47, 70, 64, 'rgba(220,230,255,.85)'); });
    if (rel) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(160,180,255,.18)'; c.fillRect(0, 0, LW, LH); c.restore(); } if (Math.floor(t * 13) % 37 === 0) { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, 0, LW, 40); } }); // temporal lá fora e lâmpada falhando
  maisAni(91, (c, s, t, camL) => { c.save(); c.globalCompositeOperation = 'lighter'; for (let x = 0; x < W; x += 170) { const sx = x - camL; if (!vis(sx, 120)) continue; const cor = pick(['255,74,138', '74,232,255', '255,226,74', '138,255,90'], x / 170); for (let y = 222; y < LH; y += 2) { const w = 14 + Math.sin(t * 3 + y * .4 + x) * 3; c.fillStyle = `rgba(${cor},${(.16 * (1 - (y - 222) / 48)).toFixed(3)})`; c.fillRect(sx + 60 - w / 2 + Math.sin(t * 2 + y * .3) * 2, y, w, 1); } } c.restore(); // reflexo do neon no asfalto molhado
    for (let i = 0; i < 70; i++) { const x = (hash(i + 919) * LW + t * 30) % LW, y = (hash(i * 3 + 919) * LH + t * 220) % LH; R(c, x, y, 1, 3, 'rgba(180,200,230,.35)'); } });
  maisAni(95, (c, s, t, camL) => { for (let i = 0; i < 40; i++) { const x = (hash(i + 951) * LW - camL * .4 % LW + LW) % LW, y = 152 + hash(i * 3 + 951) * 46; if (Math.sin(t * 3 + i * 2.3) > .7) R(c, x, y, 2, 1, '#fff0d0'); } for (let y = 140; y < 200; y += 2) R(c, 0, y, LW, 1, `rgba(255,220,200,${(.05 * Math.sin((y - 140) / 60 * Math.PI)).toFixed(3)})`);
    for (let k = 0; k < 3; k++) { const x = ((t * (26 + k * 9) + k * 200) % (LW + 80)) - 40, y = 60 + k * 18 + Math.sin(t * 2 + k) * 6, f = Math.floor(t * 6 + k) % 2; R(c, x - 6, y + (f ? -2 : 1), 5, 1, '#f2efe6'); R(c, x + 2, y + (f ? -2 : 1), 5, 1, '#f2efe6'); R(c, x - 1, y, 3, 2, '#f2efe6'); R(c, x + 2, y, 1, 1, '#e8a020'); } });
  maisAni(97, (c, s, t, camL) => { for (let k = 0; k < 4; k++) for (let i = 0; i < 12; i++) { const x = ((i * 50 + t * (6 + k * 3) - camL * (.3 + k * .15)) % 600 + 600) % 600 - 60, y = 196 + k * 4 + Math.sin(t + i) * 2; R(c, x, y, 40, 3, `rgba(170,190,230,${(.06 + k * .015).toFixed(3)})`); } }); // neblina rasteira
  maisAni(98, (c, s, t, camL) => { for (let k = 0; k < 2; k++) for (let x = 0; x < W; x += 120) { const sx = x - camL + ((t * 60 + k * 60) % 120); if (sx < -4 || sx > LW + 4) continue; const u = (sx + camL - x) / 120, y = 22 + (k ? 24 : 22) - 2 + Math.sin(u * Math.PI) * (k ? 20 : 14); R(c, sx, y, 2, 2, '#aaffc8'); glow(c, sx, y, 6, '120,255,170', .4); } }); // pulsos verdes correndo nos cabos
  maisAni(92, (c, s, t, camL) => { const dx = ((t * 40) % (W + 200)) - 100 - camL; if (vis(dx, 40)) for (let j = 0; j < 40; j += 2) { const r = 2 + j * .3; R(c, dx + Math.sin(t * 9 + j * .4) * r, 212 - j, 2, 1, 'rgba(200,160,110,.45)'); } }); // redemoinho de poeira
  maisAni(112, (c, s, t, camL) => { for (let i = 0; i < 40; i++) { const x = (hash(i + 1121) * LW + Math.sin(t + i) * 10) % LW, y = (hash(i * 3 + 1121) * 200 + t * (14 + hash(i) * 10)) % 200; R(c, x, y, 2, 1 + (Math.floor(t * 6 + i) % 2), pick(['#e8433a', '#ffe24a', '#2c8a3a', '#2c6ab8', '#f2efe6'], i)); } for (let k = 0; k < 3; k++) { const x = ((hash(k + 1130) * LW - camL * .2) % LW + LW) % LW, y = 200 - ((t * 10 + k * 70) % 220); ell(c, x, y, 5, 6, pick(['#e8433a', '#2c6ab8', '#ffe24a'], k)); R(c, x - 2, y - 3, 2, 2, 'rgba(255,255,255,.6)'); lin(c, x, y + 6, x + Math.sin(t * 3 + k) * 3, y + 18, '#8a8478'); } }); // confete e balão
  maisAni(90, (c, s, t, camL) => { cada(camL, 480, 140, 160, (sx) => { for (let k = 0; k < 6; k++) R(c, sx + 60 + k * 18, 216 + k, 16, 2, 'rgba(255,230,170,.10)'); }); });
  /* =====================================================================
     DETALHE 2: mais coisa dentro dos cenários (pedido da Andrea: sem silhueta, só mais detalhe).
     ===================================================================== */
  const maisPos = (id, fn) => { const velho = POS[id]; POS[id] = (c, v) => { velho?.(c, v); fn(c, v); }; };
  // peças pequenas
  function sacada(c, x, y, w, sd) { R(c, x - 2, y, w + 4, 2, '#5a5048'); R(c, x - 2, y, w + 4, 1, '#9a8e80'); for (let q = 0; q < w + 4; q += 2) R(c, x - 2 + q, y - 6, 1, 6, '#3a3430'); R(c, x - 2, y - 7, w + 4, 1, '#5a5048'); if (hash(sd) > .55) { R(c, x + 1, y - 10, 4, 4, '#a85a2a'); R(c, x, y - 13, 6, 3, '#3a8a3a'); R(c, x + 1, y - 15, 2, 2, '#e8433a'); } if (hash(sd + 1) > .7) { R(c, x + w - 6, y - 12, 5, 6, pick(['#e8433a', '#2c6ab8', '#f2efe6'], sd)); } }
  function caixaDagua(c, x, y) { R(c, x - 1, y - 13, 20, 14, '#1a2a4a'); R(c, x, y - 12, 18, 12, '#2c6ab8'); R(c, x, y - 12, 18, 2, '#5a9ae8'); R(c, x + 2, y - 15, 14, 3, '#1a4a8a'); R(c, x + 14, y - 12, 2, 12, '#1a4a8a'); for (const lx of [x + 2, x + 14]) R(c, lx, y, 2, 4, '#3a3a3e'); }
  function antena(c, x, y) { R(c, x, y - 18, 1, 18, '#5a5a62'); for (let k = 0; k < 4; k++) R(c, x - 6 + k, y - 16 + k * 3, 13 - k * 2, 1, '#7a7a82'); }
  function pichacao(c, x, y, sd) { const cores = ['#e8433a', '#2c6ab8', '#3c8a3a', '#f2efe6', '#e8b030']; for (let k = 0; k < 14; k++) { const px2 = x + k * 3, h = 4 + hash(k + sd) * 6; R(c, px2, y - h, 2, h, cores[(sd + Math.floor(k / 4)) % 5]); if (k % 4 === 0) R(c, px2, y - h - 1, 3, 1, cores[(sd + 2) % 5]); } }
  function portaAco(c, x, y, w, h, sd) { R(c, x, y, w, h, '#6a7078'); for (let j = 0; j < h; j += 3) { R(c, x, y + j, w, 1, '#8a929a'); R(c, x, y + j + 2, w, 1, '#4a5058'); } R(c, x + w / 2 - 3, y + h - 6, 6, 2, '#2a2e34'); for (let k = 0; k < 6; k++) R(c, x + hash(k + sd) * w, y + hash(k * 3 + sd) * h, 1, 2 + hash(k) * 6, 'rgba(120,70,30,.5)'); pichacao(c, x + 4, y + h - 8, sd); }
  function pedraPortuguesa(c, y, h) { for (let x = 0; x < W; x += 2) for (let j = 0; j < h; j += 2) { const onda = Math.sin(x * .08) * 3 + Math.sin(x * .021) * 2; R(c, x, y + j, 2, 2, Math.abs(j - h / 2 - onda) < 1.5 ? '#2a2a2a' : ((x + j) % 4 ? '#d8d2c4' : '#c8c2b4')); } }
  function quadroFoto(c, x, y, w, h, sd) { R(c, x - 2, y - 2, w + 4, h + 4, '#6a4a2a'); R(c, x - 1, y - 1, w + 2, 1, '#9a7454'); R(c, x, y, w, h, '#e8e2d2'); for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) { const px2 = x + 3 + k * ((w - 6) / 4), py = y + 4 + r * (h / 2 - 2); ell(c, px2 + 2, py + 2, 2, 2, pick(['#5a3a22', '#3a2a1a', '#8a5a3a'], k + r + sd)); R(c, px2, py + 4, 5, 4, '#1a1a2a'); } R(c, x + 2, y + h - 3, w - 4, 1, '#c8a050'); }
  function tabelaPeriodica(c, x, y) { R(c, x - 1, y - 1, 38, 28, '#1a1410'); R(c, x, y, 36, 26, '#f2efe6'); const cores = ['#e8a0a0', '#f2d07a', '#a8d8a8', '#a8c8f0', '#d8b8e8']; for (let r = 0; r < 5; r++) for (let k = 0; k < 9; k++) { if (r === 0 && k > 0 && k < 8) continue; if (r < 2 && k > 1 && k < 6) continue; R(c, x + 2 + k * 3.7, y + 4 + r * 4, 3, 3, cores[(k + r) % 5]); } R(c, x + 6, y + 24, 24, 1, '#8a8478'); }
  function bandeiraBR(c, x, y, t = 0) { R(c, x, y, 1, 30, '#8a929a'); R(c, x + 1, y, 18, 12, '#2c8a3a'); for (let j = 0; j < 6; j++) R(c, x + 4 + j, y + 1 + j, 10 - j * 2 + (j > 2 ? 0 : 0), 1, '#ffd24a'); for (let j = 0; j < 5; j++) R(c, x + 6 + j, y + 6 + j, 6 - j * 2 + 1, 1, '#ffd24a'); ell(c, x + 10, y + 6, 3, 3, '#2a4a9a'); R(c, x + 8, y + 6, 5, 1, '#f2efe6'); }
  function saida(c, x, y) { R(c, x - 1, y - 1, 26, 10, '#0a3a1a'); R(c, x, y, 24, 8, '#2ae87a'); pxt(c, 'SAIDA', x + 12, y + 1, '#0a3a1a', { s: 1 }); }
  function tomada(c, x, y) { R(c, x, y, 5, 7, '#e8e2d2'); R(c, x + 1, y + 2, 1, 2, '#3a3a3a'); R(c, x + 3, y + 2, 1, 2, '#3a3a3a'); R(c, x, y + 6, 5, 1, '#a8a294'); }
  function eletroduto(c, x0, x1, y, cor = '#8a8478') { R(c, x0, y, x1 - x0, 2, cor); R(c, x0, y, x1 - x0, 1, sh(cor, 1.3)); for (let x = x0 + 10; x < x1; x += 40) R(c, x, y - 1, 2, 4, sh(cor, .6)); }
  function telefoneDisco(c, x, y) { R(c, x - 1, y - 1, 14, 16, '#1a1410'); R(c, x, y, 12, 14, '#c8302a'); R(c, x, y, 12, 1, '#e8604a'); ell(c, x + 6, y + 8, 4, 4, '#f2efe6'); for (let k = 0; k < 8; k++) R(c, x + 6 + Math.cos(k * .78) * 3, y + 8 + Math.sin(k * .78) * 3, 1, 1, '#3a3a3a'); R(c, x - 2, y - 4, 16, 4, '#a82a1a'); for (let j = 0; j < 18; j += 2) R(c, x + 12 + Math.sin(j * .5) * 2, y + 12 + j, 1, 2, '#2a2a2a'); }
  function teia(c, x, y, lado) { for (let k = 0; k < 5; k++) lin(c, x, y, x + lado * (4 + k * 4), y + 16 - k * 3, 'rgba(230,230,230,.35)'); for (let r = 4; r < 16; r += 4) for (let k = 0; k < 4; k++) R(c, x + lado * (r * .8 + k), y + r * .7 - k, 1, 1, 'rgba(230,230,230,.3)'); }
  function carrinhoFerramentas(c, x, base) { R(c, x - 1, base - 37, 34, 33, '#4a0a0a'); R(c, x, base - 36, 32, 32, '#c8302a'); for (let k = 0; k < 5; k++) { R(c, x + 2, base - 34 + k * 6, 28, 5, '#d8402a'); R(c, x + 2, base - 34 + k * 6, 28, 1, '#f06a4a'); R(c, x + 12, base - 32 + k * 6, 8, 1, '#c8c8d0'); } for (const wx of [x + 4, x + 26]) ell(c, wx, base - 2, 2, 2, '#1a1a1a'); }
  function cavalete(c, x, base) { R(c, x, base - 20, 40, 4, '#a87a4a'); R(c, x, base - 20, 40, 1, '#c8a070'); for (const lx of [x + 4, x + 32]) { lin(c, lx, base - 16, lx - 4, base, '#7a5434', 2); lin(c, lx + 2, base - 16, lx + 6, base, '#7a5434', 2); } for (let k = 0; k < 6; k++) R(c, x + 6 + hash(k) * 30, base - 1, 2, 1, '#e8d0a0'); }
  function bicicleta(c, x, base, cor = '#2c6ab8') { for (const wx of [x, x + 22]) { ell(c, wx, base - 7, 7, 7, '#1a1a1a'); ell(c, wx, base - 7, 6, 6, 'rgba(0,0,0,0)'); for (let k = 0; k < 16; k++) R(c, wx + Math.cos(k * .4) * 6, base - 7 + Math.sin(k * .4) * 6, 1, 1, '#2a2a2a'); } lin(c, x, base - 7, x + 10, base - 16, cor, 2); lin(c, x + 10, base - 16, x + 22, base - 7, cor, 2); lin(c, x + 10, base - 16, x + 18, base - 16, cor, 2); lin(c, x + 10, base - 16, x + 10, base - 7, cor); R(c, x + 6, base - 19, 6, 2, '#2a2a2a'); R(c, x + 18, base - 20, 6, 1, '#2a2a2a'); }
  function banheira(c, x, base) { R(c, x, base - 14, 44, 12, '#e8e2d2'); R(c, x, base - 14, 44, 2, '#ffffff'); R(c, x + 2, base - 12, 40, 3, '#8a8478'); for (const lx of [x + 4, x + 38]) R(c, lx, base - 2, 3, 2, '#c8a050'); for (let k = 0; k < 5; k++) R(c, x + hash(k + x) * 40, base - 12 + hash(k) * 8, 3, 2, 'rgba(120,70,30,.6)'); }
  function balanca(c, x, base) { R(c, x, base - 6, 40, 6, '#5a606a'); R(c, x, base - 6, 40, 1, '#8a929a'); R(c, x + 34, base - 40, 4, 34, '#5a606a'); R(c, x + 28, base - 48, 16, 10, '#e8e2d2'); R(c, x + 29, base - 47, 14, 8, '#f2efe6'); lin(c, x + 36, base - 40, x + 40, base - 46, '#c8302a'); }
  function cadeiraPraia(c, x, base, t) { R(c, x, base - 14, 18, 2, '#5a3a22'); lin(c, x, base - 12, x - 2, base, '#5a3a22'); lin(c, x + 16, base - 12, x + 18, base, '#5a3a22'); R(c, x + 14, base - 30, 2, 18, '#5a3a22'); for (let k = 0; k < 16; k++) R(c, x + k + 1, base - 14 - (k > 12 ? (k - 12) * 4 : 0), 1, 2, k % 4 < 2 ? '#e8433a' : '#f2efe6'); R(c, x + 6, base - 52, 1, 40, '#8a8478'); for (let k = 0; k < 30; k++) { const yy = base - 52 + Math.abs(k - 15) * .3; R(c, x - 9 + k, yy - 2, 1, 2, k % 6 < 3 ? '#e8b030' : '#2c6ab8'); } }
  function carretel(c, x, base) { ell(c, x, base - 14, 14, 14, '#7a5434'); ell(c, x, base - 14, 12, 12, '#9a7454'); ell(c, x, base - 14, 8, 8, '#2a2a2e'); for (let k = 0; k < 8; k += 2) ell(c, x, base - 14, 8 - k * .4, 8 - k * .4, k % 4 ? '#3a3a3e' : '#1a1a1e'); ell(c, x, base - 14, 3, 3, '#5a3a22'); }
  function armario(c, x, y, w, h, cor) { chapa(c, x, y, w, h, cor, { passo: 8 }); R(c, x + w / 2, y + 2, 1, h - 4, sh(cor, .5)); for (const dx of [w / 2 - 4, w / 2 + 3]) R(c, x + dx, y + h / 2 - 3, 1, 6, '#c8c8d0'); for (let k = 0; k < 4; k++) R(c, x + 3, y + 3 + k * 2, 8, 1, sh(cor, .6)); }
  function manometro(c, x, y, t = 0) { ell(c, x, y, 5, 5, '#1a1a1a'); ell(c, x, y, 4, 4, '#f2efe6'); const a = -2.2 + Math.sin(t) * .4; lin(c, x, y, x + Math.cos(a) * 3, y + Math.sin(a) * 3, '#c8302a'); R(c, x - 1, y + 5, 2, 4, '#8a929a'); }
  function valvula(c, x, y) { R(c, x - 1, y - 2, 3, 4, '#5a606a'); ell(c, x, y - 6, 5, 2, '#c8302a'); R(c, x - 4, y - 7, 9, 1, '#e8604a'); }
  function trilho(c, y) { R(c, 0, y, W, 2, '#8a929a'); R(c, 0, y, W, 1, '#c8d0d8'); R(c, 0, y + 6, W, 2, '#8a929a'); R(c, 0, y + 6, W, 1, '#c8d0d8'); for (let x = 0; x < W; x += 8) R(c, x, y - 1, 4, 10, 'rgba(60,40,24,.35)'); }
  function rolo(c, x, base) { for (let k = 0; k < 4; k++) ell(c, x, base - 3 - k * 2, 10 - k, 3, k % 2 ? '#b89a6a' : '#c8aa7a'); ell(c, x, base - 10, 3, 1, '#5a4a3a'); }
  function caixaPeixe(c, x, base, sd) { R(c, x, base - 10, 24, 10, '#4a8ab8'); R(c, x, base - 10, 24, 1, '#7ab8e8'); for (let k = 0; k < 4; k++) { R(c, x + 2 + k * 5, base - 12, 5, 2, pick(['#c8d0d8', '#e8a080', '#a8b8c8'], k + sd)); R(c, x + 6 + k * 5, base - 12, 1, 1, '#1a1a1a'); } }
  function palete(c, x, base) { for (let k = 0; k < 5; k++) R(c, x + k * 8, base - 5, 6, 1, '#a87a4a'); R(c, x, base - 4, 40, 4, '#7a5434'); for (const lx of [x, x + 17, x + 34]) R(c, lx, base - 4, 6, 4, '#5a3a22'); }
  function argola(c, x, base) { R(c, x, base - 2, 8, 2, '#3a3a3e'); ell(c, x + 4, base - 5, 3, 3, '#5a5a62'); ell(c, x + 4, base - 5, 2, 2, 'rgba(0,0,0,0)'); }
  function poca(c, x, y, w) { ell(c, x, y, w, 2, 'rgba(120,150,190,.35)'); R(c, x - w / 2, y - 1, w / 3, 1, 'rgba(255,255,255,.25)'); }
  function cocho(c, x, base) { R(c, x, base - 10, 50, 10, '#7a5434'); R(c, x + 2, base - 9, 46, 4, '#3a6a8a'); R(c, x + 2, base - 9, 46, 1, '#8ac8e8'); for (const lx of [x + 2, x + 44]) R(c, lx, base - 2, 4, 2, '#5a3a22'); }
  function cachorroDormindo(c, x, base) { ell(c, x + 8, base - 4, 9, 4, '#8a5a2a'); ell(c, x + 17, base - 5, 4, 3, '#8a5a2a'); R(c, x + 19, base - 9, 2, 3, '#5a3a1a'); R(c, x - 2, base - 3, 4, 2, '#8a5a2a'); R(c, x + 18, base - 6, 1, 1, '#1a1a1a'); }
  function pilhaCacau(c, x, base) { for (let k = 0; k < 14; k++) { const px2 = x + (k % 5) * 6 + Math.floor(k / 5) * 3, py = base - 4 - Math.floor(k / 5) * 5; ell(c, px2, py, 3, 4, pick(['#e8a020', '#c8601a', '#a8302a', '#8ab030'], k)); R(c, px2 - 1, py - 2, 1, 2, 'rgba(255,255,255,.3)'); } }

  /* ---------- 91 · Itabuna: prédios com sacada, cornija, caixa d'água, antena, porta de aço pichada, pedra portuguesa ---------- */
  maisPos(91, (c) => { let x = 0, i = 0; while (x < W) { const w = 150 + hash(i) * 120, h = 110 + hash(i + 3) * 70, top = 212 - h, cor = pick(['#c8b89a', '#d8a878', '#a8b8c8', '#c89a8a', '#b8c8a8', '#e8d8b8'], i);
      R(c, x - 3, top - 2, w + 6, 4, sh(cor, .6)); R(c, x - 3, top - 2, w + 6, 1, sh(cor, 1.2)); for (let q = 0; q < w; q += 4) R(c, x + q, top + 2, 2, 2, sh(cor, .72)); // cornija com dentículo
      for (let r = 0; r < Math.floor((h - 60) / 28); r++) { for (let k = 10; k < w - 20; k += 26) { const wy = top + 12 + r * 28; R(c, x + k - 2, wy + 18, 18, 2, sh(cor, 1.18)); R(c, x + k - 2, wy + 20, 18, 1, sh(cor, .7)); for (let q = 0; q < 6; q++) if (hash(q + k + r + i) > .7) R(c, x + k + q * 2, wy + 21, 1, 3 + hash(q) * 6, 'rgba(60,50,40,.25)'); if (r > 0 && hash(i * 5 + r * 7 + k) > .6) sacada(c, x + k, wy + 20, 14, i + r + k); else if (hash(i + r + k * 3) > .82) { R(c, x + k - 1, wy - 2, 16, 3, pick(['#c8302a', '#2c6ab8', '#3c8a3a'], k + r)); for (let q = 0; q < 16; q += 4) R(c, x + k - 1 + q, wy + 1, 2, 2, '#f2efe6'); } } }
      caixaDagua(c, x + w * .6, top - 2); if (hash(i + 9) > .4) antena(c, x + w * .25, top - 2); if (hash(i + 11) > .5) { R(c, x + w * .8, top - 10, 10, 8, sh(cor, .8)); R(c, x + w * .8 + 2, top - 8, 6, 4, '#2a3038'); } // casinha da escada
      if (i % 3 === 2) portaAco(c, x + 8, 168, w - 16, 44, i); for (let k = 0; k < 4; k++) R(c, x + 2, top + 10 + k * 30, 2, 20, sh(cor, .85)); // pilastra
      x += w + 4; i++; }
    pedraPortuguesa(c, 214, 4); for (let x2 = 0; x2 < W; x2 += 90) { R(c, x2, 210, 1, 4, '#8a8478'); } // calçadão e meio-fio
    for (let x2 = 20; x2 < W; x2 += 400) { R(c, x2, 200, 8, 12, '#c8302a'); R(c, x2 + 1, 196, 6, 4, '#e8433a'); R(c, x2 - 1, 204, 10, 2, '#a82a1a'); } // hidrante
    for (let x2 = 260; x2 < W; x2 += 520) { R(c, x2, 182, 2, 30, '#5a5e64'); placaTxt(c, x2 - 12, 176, 26, 8, '#2c6ab8', 'PONTO', '#ffffff'); } // ponto de ônibus
  });

  /* ---------- 112 · universidade: tabela periódica, bandeira, quadro de formandos, placa de saída, tomadas, ventilador de teto ---------- */
  maisPos(112, (c) => { for (let x = 0; x < W; x += 400) { tabelaPeriodica(c, x + 358, 56); quadroFoto(c, x + 210, 126, 40, 22, x); R(c, x + 196, 98, 1, 1, '#000'); tomada(c, x + 236, 190); tomada(c, x + 30, 190); }
    for (let x = 0; x < W; x += 800) { bandeiraBR(c, x + 16, 40); saida(c, x + 560, 18); relogio(c, x + 430, 120, 6, 0); }
    for (let x = 0; x < W; x += 50) { R(c, x + 20, 4, 6, 3, '#6a4c30'); } for (let x = 0; x < W; x += 300) { for (let k = 0; k < 3; k++) R(c, x + 260 + k * 6, 196, 4, 16, pick(['#e8433a', '#2c6ab8', '#3c8a3a'], k)); R(c, x + 258, 194, 22, 2, '#8a6040'); } // cadeiras empilhadas
    for (let x = 0; x < W; x += 600) { R(c, x + 288, 190, 16, 22, '#3a3e44'); R(c, x + 289, 191, 14, 2, '#5a606a'); R(c, x + 290, 200, 12, 1, '#2a2e34'); } // lixeira
    for (let i = 0; i < 40; i++) { const x = hash(i + 1201) * W; R(c, x, 214 + hash(i) * 50, 3, 1, 'rgba(255,255,255,.18)'); } });
  maisAni(112, (c, s, t, camL) => { cada(camL, 400, 300, 40, (sx) => { const f = Math.floor(t * 8) % 4; R(c, sx - 1, 0, 2, 12, '#3a2a1a'); R(c, sx - 4, 12, 8, 4, '#5a4028'); const pas = [[14, 2], [3, 1], [14, 2], [3, 1]][f]; R(c, sx - pas[0], 14, pas[0] * 2, 2, '#7a5a3a'); }); }); // ventilador de teto

  /* ---------- 94 · hospital: gases na parede, quadros, campainha, placas de direção, armário de remédio ---------- */
  maisPos(94, (c) => { for (let x = 100; x < W; x += 300) { if (x === 1300) continue; R(c, x - 6, 100, 120, 8, '#d8e0d8'); R(c, x - 6, 100, 120, 1, '#ffffff'); for (let k = 0; k < 4; k++) { R(c, x + 30 + k * 14, 102, 6, 4, ['#3c8a3a', '#f2efe6', '#e8c218', '#2c6ab8'][k]); } R(c, x + 92, 102, 4, 4, '#c8302a'); R(c, x + 102, 101, 8, 6, '#2a2a2e'); R(c, x + 103, 102, 6, 1, '#5ae88a'); } // régua de gases e campainha
    for (let x = 160; x < W; x += 600) { quadroFoto(c, x, 60, 36, 26, x); }
    for (let x = 440; x < W; x += 600) { placaTxt(c, x, 40, 50, 10, '#2c6ab8', 'UTI >', '#ffffff'); placaTxt(c, x, 52, 50, 10, '#3c8a3a', '< RAIO X', '#ffffff'); }
    for (let x = 1900; x < W; x += 3000) { armario(c, x - 70, 112, 40, 40, '#e8ece0'); for (let k = 0; k < 3; k++) for (let q = 0; q < 4; q++) R(c, x - 66 + q * 9, 118 + k * 12, 5, 7, pick(['#e8433a', '#f2efe6', '#e8b030', '#5a8ad8'], k + q)); }
    for (let x = 0; x < W; x += 30) { R(c, x + 12, 2, 6, 2, '#a8b8a8'); } for (let x = 50; x < W; x += 160) { R(c, x, 140, 6, 8, '#f2efe6'); R(c, x + 2, 142, 2, 3, '#a8a294'); } for (let i = 0; i < 20; i++) { const x = hash(i + 941) * W; R(c, x, 34 + hash(i) * 20, 10 + hash(i * 3) * 30, 2 + hash(i * 5) * 4, 'rgba(160,150,110,.12)'); } });

  /* ---------- 98 · laboratório: manômetros e válvulas, quadro do cérebro, potes com cabeça de robô, placas ---------- */
  maisPos(98, (c) => { for (let x = 40; x < W; x += 200) { manometro(c, x + 2, 90 + (x % 3) * 20); valvula(c, x + 102, 70); R(c, x - 4, 140, 14, 6, '#e8c218'); listras(c, x - 4, 140, 14, 2); }
    for (const x of [420, 1120, 2260]) { R(c, x - 2, 50, 104, 64, '#3a3026'); R(c, x, 52, 100, 60, '#14281e'); ell(c, x + 30, 82, 16, 12, '#5ae88a'); ell(c, x + 30, 82, 14, 10, '#14281e'); for (let k = 0; k < 6; k++) lin(c, x + 18 + k * 4, 74, x + 22 + k * 4, 90, '#5ae88a'); lin(c, x + 46, 82, x + 70, 70, '#5ae88a'); lin(c, x + 70, 70, x + 88, 76, '#5ae88a'); R(c, x + 74, 86, 18, 10, '#5ae88a'); R(c, x + 76, 88, 14, 6, '#14281e'); pxt(c, 'MENTE', x + 50, 100, '#5ae88a', { s: 1 }); }
    for (const x of [800, 1460, 2140]) { R(c, x, 116, 80, 3, '#5a606a'); for (let k = 0; k < 4; k++) { const px2 = x + 4 + k * 19; R(c, px2, 98, 14, 18, 'rgba(160,255,200,.25)'); R(c, px2, 98, 14, 1, 'rgba(255,255,255,.4)'); R(c, px2 + 3, 104, 8, 8, '#8a929a'); R(c, px2 + 4, 106, 6, 2, '#14161a'); R(c, px2 + 5, 106, 1, 1, k % 2 ? '#ff3a2a' : '#3a0a0a'); R(c, px2, 96, 14, 2, '#3a3e44'); } }
    for (const [x, txt] of [[180, 'RISCO BIOLOGICO'], [1000, 'ALTA VOLTAGEM'], [1880, 'NAO ENTRE']]) placaTxt(c, x, 150, txt.length * 4 + 10, 10, '#e8c218', txt, '#1a1a1a');
    for (let x = 0; x < W; x += 160) { R(c, x + 70, 24, 10, 4, '#3a0a0a'); R(c, x + 72, 25, 6, 2, '#c8302a'); } });
  maisAni(98, (c, s, t, camL) => { cada(camL, 160, 70, 20, (sx, i) => { if (Math.floor(t * 2 + i) % 3 === 0) { R(c, sx + 2, 25, 6, 2, '#ff4a3a'); glow(c, sx + 5, 26, 8, '255,60,40', .4); } }); });

  /* ---------- 90 · oficina: eletroduto, tomadas, telefone de disco, teias, carrinho de ferramenta, cavalete, rádio ---------- */
  maisPos(90, (c, v) => { eletroduto(c, 0, W, 48, '#7a7268'); for (let x = 90; x < W; x += 300) { R(c, x, 48, 2, 120, '#7a7268'); R(c, x - 3, 168, 8, 10, '#e8e2d2'); R(c, x - 1, 171, 4, 1, '#3a3a3a'); tomada(c, x + 8, 170); }
    for (let x = 0; x < W; x += 120) { teia(c, x + 9, 42, 1); } telefoneDisco(c, 1880 - 40, 150); carrinhoFerramentas(c, 1060, 212); cavalete(c, 2380 - 120, 212); cavalete(c, 520 - 40, 212);
    for (let x = 0; x < W; x += 240) { R(c, x + 40, 200, 6, 12, '#3a6a2a'); R(c, x + 41, 198, 4, 2, '#e8c218'); R(c, x + 50, 204, 8, 8, '#c8302a'); R(c, x + 51, 202, 3, 2, '#2a2a2a'); } // latas de óleo e de graxa
    for (let i = 0; i < 30; i++) { const x = hash(i + 905) * W; R(c, x, 215 + hash(i) * 10, 4 + hash(i * 3) * 8, 1, '#c8a870'); } // serragem
  });

  /* ---------- 92 · ferro-velho: bicicleta, banheira, balança, cadeira e guarda-sol do Zé, poças, mato ---------- */
  maisPos(92, (c) => { for (let x = 260; x < W; x += 780) bicicleta(c, x, 212, pick(['#2c6ab8', '#c8302a', '#3c8a3a'], x)); for (let x = 620; x < W; x += 900) banheira(c, x, 212); balanca(c, 1760, 212); cadeiraPraia(c, 1960, 212); for (let i = 0; i < 18; i++) poca(c, hash(i + 921) * W, 230 + hash(i) * 30, 10 + hash(i * 3) * 14);
    for (let x = 1000; x < W; x += 1100) { for (let k = 0; k < 5; k++) chapa(c, x + k * 4, 180 - k * 2, 20, 30, pick(['#b8302a', '#3a6ab8', '#e8c24c', '#f2efe6'], k), { riv: false, ferrugem: true }); } }); // portas de carro encostadas

  /* ---------- 93 · subestação: carretéis de cabo, armários de comando, placas de perigo na cerca, isoladores de reserva ---------- */
  maisPos(93, (c) => { for (let x = 120; x < W; x += 560) carretel(c, x, 212); for (let x = 420; x < W; x += 700) { armario(c, x, 164, 30, 48, '#8a929a'); R(c, x + 4, 168, 6, 4, '#e8c218'); } for (let x = 30; x < W; x += 180) { R(c, x, 192, 14, 10, '#f2efe6'); R(c, x + 1, 193, 12, 3, '#c8302a'); lin(c, x + 7, 196, x + 5, 200, '#1a1a1a'); }
    for (let x = 900; x < W; x += 1000) for (let k = 0; k < 6; k++) { ell(c, x + (k % 3) * 8, 210 - Math.floor(k / 3) * 5, 4, 2, '#2a4a3a'); R(c, x - 3 + (k % 3) * 8, 210 - Math.floor(k / 3) * 5, 6, 1, '#a8e8c0'); } });
  POS[109] = POS[93];

  /* ---------- 95 · porto: trilhos no cais, argolas, poças, rolos de corda, caixas de peixe, paletes, bicicletas dos estivadores ---------- */
  maisPos(95, (c) => { trilho(c, 236); for (let x = 50; x < W; x += 150) argola(c, x, 214); for (let i = 0; i < 16; i++) poca(c, hash(i + 951) * W, 226 + hash(i) * 36, 10 + hash(i * 3) * 14);
    for (let x = 100; x < W; x += 420) { rolo(c, x, 212); caixaPeixe(c, x + 20, 212, x); palete(c, x + 50, 212); } for (let x = 330; x < W; x += 1100) bicicleta(c, x, 212, '#e8433a'); for (let x = 1500; x < W; x += 3000) { for (let k = 0; k < 3; k++) tambor(c, x + k * 18, 212, pick(['#2c6ab8', '#c8302a', '#3c8a3a'], k), k); } });

  /* ---------- 97 · fazenda: barcaça com rodo e amêndoas, cocho, cachorro dormindo, pilha de cacau, lamparina ---------- */
  maisPos(97, (c) => { pilhaCacau(c, 980, 212); pilhaCacau(c, 1150, 212); cocho(c, 1880, 212); cachorroDormindo(c, 1250, 212); R(c, 700, 150, 2, 22, '#7a5434'); R(c, 692, 168, 18, 3, '#7a5434'); // rodo de virar cacau
    for (let x = 200; x < W; x += 600) { R(c, x, 170, 2, 42, '#5a3a22'); R(c, x - 3, 166, 8, 6, '#3a2a1a'); R(c, x - 2, 167, 6, 4, '#ffd27a'); } carroca(c, 2200 - 80, 212); });

  /* fazenda: fileiras de cacau ao fundo, barcaça grande de verdade */
  FUNDO[97] = (c, s, t, camL) => { paralaxe(c, longe('97b', () => { const [cv, c2] = mk(1800, LH); for (let x = 10; x < 1800; x += 22 + Math.floor(hash(x) * 14)) { const h = 40 + hash(x + 1) * 20, b = 206 - hash(x + 2) * 6; R(c2, x - 1, b - h * .5, 3, h * .5, '#1a140e'); for (let k = 0; k < 5; k++) ell(c2, x + (hash(x + k) - .5) * 22, b - h * .55 - hash(x + k + 5) * h * .4, 9, 6, k % 2 ? '#122418' : '#18301e'); for (let k = 0; k < 3; k++) R(c2, x - 2 + k * 2, b - h * .3 + k * 4, 2, 3, '#5a3a18'); } for (let x = 0; x < 1800; x++) if (hash(x * 3) > .5) R(c2, x, 204 + hash(x) * 8, 1, 3, '#0e1a12'); return cv; }), camL, .55); };
  maisPos(97, (c) => { const x = 560; for (let k = 0; k < 9; k++) { R(c, x + k * 34, 178, 4, 34, '#4a3020'); R(c, x + k * 34, 178, 1, 34, '#6a4a30'); } R(c, x - 6, 172, 290, 6, '#7a5434'); R(c, x - 6, 172, 290, 1, '#a07450'); for (let k = 0; k < 286; k += 2) for (let j = 0; j < 3; j++) R(c, x - 4 + k, 168 + j * 1.5, 2, 1, pick(['#7a3a1a', '#5a2a10', '#9a4a22', '#6a3418'], k + j)); // amêndoas secando
    for (const rx of [x - 10, x + 284]) { R(c, rx, 140, 4, 40, '#5a3a22'); } R(c, x - 14, 136, 302, 3, '#5a3a22'); const tx = x + 150; for (let k = 0; k < 150; k += 6) { R(c, tx + k, 124 + k * .04, 6, 12, k % 12 ? '#8a8a92' : '#9a9aa2'); R(c, tx + k, 124 + k * .04, 6, 1, '#c8c8d0'); } for (const wx of [tx + 10, tx + 130]) ell(c, wx, 137, 3, 3, '#3a3a3e'); pxt(c, 'BARCACA', x + 70, 148, '#e8d8b0', { s: 1 }); }); // a barcaça com o teto de correr aberto pela metade
  /* subestação: pórticos com barramento e cadeia de isoladores */
  maisPos(93, (c) => { for (let x = 190; x < W; x += 520) { for (const px2 of [x, x + 90]) { for (let j = 0; j < 100; j += 6) { lin(c, px2 - 4, 212 - j, px2 + 4, 206 - j, '#6a7078'); lin(c, px2 + 4, 212 - j, px2 - 4, 206 - j, '#4a5058'); } R(c, px2 - 5, 112, 2, 100, '#5a6068'); R(c, px2 + 3, 112, 2, 100, '#5a6068'); } viga(c, x - 6, 106, 104, 8, '#6a7078'); for (let k = 0; k < 3; k++) { const ix = x + 18 + k * 28; for (let q = 0; q < 5; q++) { ell(c, ix, 118 + q * 4, 4, 2, '#2a4a3a'); R(c, ix - 3, 118 + q * 4, 6, 1, '#a8e8c0'); } caida(c, ix, 136, ix + 520 - 90, 136, 10, '#2a2a30'); } } });
  POS[109] = POS[93];
  /* ---------- primeiro plano escuro (por cima do herói, parallax 1.25) ---------- */
  const FR_LIGADO = new Set(); // Andrea: silhueta preta na frente só no incêndio
  const FRENTE = { 99: 'fogo' };
  function frente(c, id, cam, t) { const hd = window.OrigensHD?.[id]; if (hd?.draw) { if (hd.frente) { c.save(); c.translate(Math.round(cam), 0); c.scale(2, 2); try { hd.frente(c, t, Math.floor(cam / 2)); } catch (e) { window.__origensErro = e; } c.restore(); } return; } if (FR[id] && FR_LIGADO.has(id)) { try { FR[id](c, cam, t); } catch (e) { window.__origensErro = e; } return; } const tipo = FRENTE[id]; if (!tipo || tipo === 'nada') return; const k = 1.25, base = 540;
    if (tipo === 'fogo') { for (let i = 0; i < 18; i++) { const wx = 120 + i * 540 + hash(i + id) * 160, x = wx - cam * (k - 1); if (x < cam - 300 || x > cam + 1200) continue; destrocos(c, x, base + 4, t, (i + id) % 4, i * 7 + 3); if (i % 2 === 0) tetoFrente(c, x + 200, t, i); } return; }
    if (tipo === 'fabrica') { for (let i = 0; i < 14; i++) { const wx = 200 + i * 700 + hash(i + id) * 200, x = wx - cam * (k - 1); if (x < cam - 300 || x > cam + 1200) continue; maquinaFrente(c, x, base, t, i); } return; }
    for (let i = 0; i < 12; i++) { const wx = 300 + i * 760 + hash(i + id) * 200, x = wx - cam * (k - 1) ; if (x < cam - 200 || x > cam + 1200) continue; c.save(); c.globalAlpha = .92;
      if (tipo === 'oficina') { R(c, x, base - 70, 90, 70, '#100a06'); R(c, x + 6, base - 90, 8, 20, '#100a06'); R(c, x + 30, base - 84, 30, 14, '#100a06'); R(c, x, base - 70, 90, 2, '#3a2414'); }
      else if (tipo === 'fogo') { /* desenhado à parte, abaixo */ }
      else if (tipo === 'rua') { R(c, x, base - 120, 8, 120, '#0a0c10'); R(c, x - 20, base - 124, 48, 6, '#0a0c10'); R(c, x + 60, base - 40, 70, 40, '#0a0c10'); }
      else if (tipo === 'sucata') { for (let q = 0; q < 6; q++) R(c, x + q * 16, base - 20 - hash(q + i) * 50, 18, 70, '#0e0a08'); ell(c, x + 120, base - 10, 16, 16, '#0a0a0c'); }
      else if (tipo === 'cerca') { for (const q of [0, 70, 140]) { R(c, x + q, base - 96, 5, 96, '#0a0e14'); R(c, x + q + 1, base - 96, 1, 96, '#2a3440'); } R(c, x, base - 92, 145, 3, '#0a0e14'); for (let q = 0; q < 140; q += 10) { lin(c, x + q, base - 88, x + q + 40, base - 8, 'rgba(10,14,20,.55)'); lin(c, x + q + 40, base - 88, x + q, base - 8, 'rgba(10,14,20,.55)'); } for (let q = 0; q < 145; q += 3) R(c, x + q, base - 100 + (q % 6 ? 0 : 2), 2, 2, '#0a0e14'); }
      else if (tipo === 'cortina') { for (let q = 0; q < 60; q += 6) R(c, x + q, base - 180, 4, 180, q % 12 ? '#0e1e22' : '#0a1418'); }
      else if (tipo === 'cordas') { R(c, x, base - 40, 14, 40, '#0a0c10'); lin(c, x + 7, base - 40, x + 200, base - 140, '#0a0c10', 3); }
      else if (tipo === 'canos') { R(c, x, base - 160, 18, 160, '#080a0e'); R(c, x + 2, base - 160, 3, 160, '#1a2028'); R(c, x - 6, base - 100, 30, 6, '#080a0e'); if (id >= 100) R(c, x + 8, base - 150, 2, 40, '#2ae8ff66'); }
      else if (tipo === 'neon') { R(c, x, base - 140, 10, 140, '#06080c'); R(c, x - 30, base - 140, 70, 24, '#06080c'); R(c, x - 28, base - 138, 66, 2, Math.sin(t * 3 + i) > 0 ? '#ff4a8a' : '#4a0a2a'); }
      else if (tipo === 'folhas') { for (let q = 0; q < 8; q++) { ell(c, x + q * 14, base - 30 - hash(q + i) * 40 + Math.sin(t + q) * 2, 16, 8, '#08140a'); } }
      c.restore(); } }


  /* ---------- shader por cenário (qualidade ALTA): o motor chama OrigensCenarios.shader(id, t) ---------- */
  const SHADER = {
    111: { outdoor: true, calor: .8, fx: { bloom: .1, split: .22, sombra: [.92, .96, 1.1], luz: [1.08, 1.02, .9], grao: .008 } },
    112: { outdoor: false, fx: { bloom: .2, split: .25, sombra: [.94, .94, 1.08], luz: [1.1, 1.02, .88], grao: .01 } },
    90: { outdoor: false, fx: { bloom: .22, split: .3, sombra: [.9, .92, 1.12], luz: [1.12, 1.0, .84], grao: .012 } },
    108: { outdoor: false, fx: { bloom: .3, split: .4, sombra: [.86, .9, 1.2], luz: [1.06, .98, .9], lampadas: .8, grao: .02 } },
    110: { outdoor: false, fx: { bloom: .3, split: .35, sombra: [.92, .86, 1.1], luz: [1.16, .96, .8], grao: .015 } },
    91: { outdoor: true, fx: { bloom: .42, split: .45, sombra: [.86, .86, 1.2], luz: [1.14, .94, 1.02], lampadas: 1, grao: .018, ca: .1 } },
    92: { outdoor: true, calor: 1.3, fx: { bloom: .14, split: .3, sombra: [.92, .9, 1.1], luz: [1.12, 1.0, .82], grao: .012 } },
    93: { outdoor: true, fx: { bloom: .48, split: .42, sombra: [.86, .9, 1.22], luz: [1.12, 1.0, .86], lampadas: 1, grao: .015, ca: .12 } },
    109: { outdoor: true, fx: { bloom: .25, split: .45, sombra: [.84, .88, 1.24], luz: [1.0, 1.0, 1.04], grao: .025 } },
    94: { outdoor: false, fx: { bloom: .28, split: .4, sombra: [.88, 1.02, 1.06], luz: [1.02, 1.06, 1.0], lampadas: .6, grao: .03, ca: .1 } },
    95: { outdoor: true, agua: [152 / 270, 198 / 270], fx: { bloom: .2, split: .32, sombra: [.9, .9, 1.14], luz: [1.14, .98, .86], grao: .01 } },
    96: { outdoor: false, fx: { bloom: .3, split: .32, sombra: [.9, .94, 1.12], luz: [1.12, 1.0, .82], lampadas: .5, grao: .018, ca: .08 } },
    97: { outdoor: true, fx: { bloom: .34, split: .42, sombra: [.86, .9, 1.22], luz: [1.04, 1.02, .96], lampadas: .8, grao: .015 } },
    98: { outdoor: false, fx: { bloom: .55, split: .45, sombra: [.86, 1.06, 1.02], luz: [.98, 1.1, 1.0], lampadas: 1, grao: .035, ca: .22 } },
    99: { outdoor: false, calorFixo: 1.6, fx: { bloom: .62, split: .38, sombra: [.9, .82, .92], luz: [1.18, .96, .78], lampadas: 1, grao: .03, ca: .18 } },
  };
  function shaderDe(id, t, fallback) { const p = SHADER[id]; if (!p) return fallback ? { outdoor: true, ...fallback() } : { outdoor: true }; const o = { outdoor: p.outdoor, agua: p.agua || null, calor: p.calor || 0, fx: { ...p.fx } }; if (p.calorFixo != null) o.calorFixo = p.calorFixo + Math.sin(t * 2.3) * .3; if (id === 94 && ((t % 7) < .12 || ((t % 7) > .22 && (t % 7) < .3))) o.fx.bloom = .9; if (id === 93) o.fx.bloom += Math.max(0, Math.sin(t * 2.6)) * .12;
    // o shader acompanha a hora, o clima e as alavancas: de noite as lâmpadas estouram mais (bloom) e a sombra fica azul;
    // na hora dourada a luz esquenta; com chuva tudo esfria e perde brilho; alavanca de luz ligada = bloom no talo
    try { const s = window.DayTime?.state?.() || {}, w = window.Weather?.state?.() || {}, n = s.night || 0, h = s.h ?? 12, ouro = h > 5.5 && h < 8 ? 1 - Math.abs(h - 6.7) / 1.3 : h > 16 && h < 19 ? 1 - Math.abs(h - 17.6) / 1.4 : 0, r = p.outdoor ? w.rain || 0 : 0, alav = window.Interact?.ligado?.(id, 'luzes') || window.Interact?.ligado?.(id, 'flood');
      const fx = o.fx, sb = fx.sombra || [1, 1, 1], lz = fx.luz || [1, 1, 1];
      fx.bloom = (fx.bloom || 0) + n * .22 + (alav ? .18 : 0) - r * .08; fx.lampadas = Math.min(1.2, (fx.lampadas || 0) + n * .5 + (alav ? .4 : 0));
      fx.sombra = [sb[0] - n * .06 - r * .04, sb[1] - n * .02, sb[2] + n * .1 + r * .06]; fx.luz = [lz[0] + Math.max(0, ouro) * .1 - r * .05, lz[1] + Math.max(0, ouro) * .02, lz[2] - Math.max(0, ouro) * .1 + r * .04];
      fx.split = (fx.split || 0) + Math.max(0, ouro) * .15 + r * .1; } catch (e) {}
    return o; }
  window.OrigensCenarios = Object.freeze({ ids: scenes.slice(), frente, largura: W * 2, shader: shaderDe });
})();
