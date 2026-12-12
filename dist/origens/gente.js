/* Campanhas secretas · as máquinas (Origens 1989 e Pai da Roça).
   Cada máquina é desenhada à mão em pixel de arte (1 pixel = 2 px do mundo, igual ao traço da Campanha 2),
   com contorno, placa com luz e sombra, textura de sujeira, rebite, cabo, LED com brilho em anel e animação
   própria (andar, respirar, atacar). Nada de círculo liso ou degradê: tudo em degrau.
   1989 = enlatado, esmalte creme e vermelho, válvula, tubo de TV, latão e ferrugem.
   Hoje (cidade-máquina do Augusto) = grafite, neon ciano e vermelho, ouro do Dourado.
   Também: 'o_rosa_gravida' (barriga de grávida de verdade) e 'o_b_outro' (o clone do Edilson). */
(() => {
  'use strict';
  if (window.OrigensGente || !window.Art?.drawCharacter || !window.CampanhaPersonagens) return;
  const TAU = Math.PI * 2;
  const hash = (a, b = 0, s = 0) => { const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
  let c = null, HIT = false;
  const r = (x, y, w, h, col) => { if (w <= 0 || h <= 0) return; c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const px = (x, y, col) => r(x, y, 1, 1, col);
  // materiais: [contorno, escuro, médio, claro, brilho]
  const MAT = {
    aco: ['#15171b', '#3a4048', '#5c646e', '#8a949e', '#c8d2da'], creme: ['#1c1814', '#a39272', '#d6c6a0', '#efe4c6', '#fffaf0'],
    verm: ['#1c0e0e', '#741c18', '#b4302a', '#de583c', '#ff9a6a'], latao: ['#1c140a', '#73501a', '#b0822c', '#dcb44a', '#fff0a0'],
    ouro: ['#1c1408', '#86600f', '#c8962a', '#f0cc3a', '#fff6c0'], ferr: ['#1a0e08', '#55301a', '#86482a', '#b26e3c', '#dc9e62'],
    verde: ['#0e140c', '#2c3822', '#485834', '#68784a', '#9eae78'], graf: ['#0a0c10', '#1c2026', '#2e343c', '#46505a', '#76828e'],
    branco: ['#1a1c20', '#98a2aa', '#cdd6dc', '#eaf0f2', '#ffffff'], amar: ['#1c1408', '#a2760f', '#dca418', '#f6cc3c', '#fff4a0'],
    roxo: ['#140c1c', '#3c285a', '#5c3c88', '#8858c6', '#c89aff'], madeira: ['#1a0e06', '#4a2a14', '#6c4220', '#925e2e', '#bc8848'],
    borr: ['#08080a', '#16161a', '#24242a', '#36363e', '#56565e'], azul: ['#0a1020', '#1e3264', '#2e4e9a', '#4a76c8', '#9ab8f0'],
    flash: ['#ffffff', '#ffe8e8', '#fff4f4', '#ffffff', '#ffffff']
  };
  const M = (k) => (HIT ? MAT.flash : MAT[k] || MAT.aco);

  /* ---------- kit de formas ---------- */
  function ell(cx, cy, rx, ry, col) { c.fillStyle = col; c.beginPath(); const X = Math.round(cx), Y = Math.round(cy); rx = Math.max(.5, rx); ry = Math.max(.5, ry); for (let j = -Math.ceil(ry); j < ry; j++) { const v = (j + .5) / ry; if (v * v > 1) continue; const hw = Math.round(rx * Math.sqrt(1 - v * v)); if (hw > 0) c.rect(X - hw, Y + j, hw * 2, 1); } c.fill(); }
  function bola(cx, cy, rx, ry, m, luz = true) { const k = M(m); ell(cx, cy, rx + 1, ry + 1, k[0]); ell(cx, cy, rx, ry, k[1]); ell(cx - .6, cy - .8, rx - .8, ry - .9, k[2]); if (luz) { ell(cx - rx * .35, cy - ry * .4, Math.max(1, rx * .38), Math.max(1, ry * .3), k[3]); px(cx - rx * .5, cy - ry * .55, k[4]); } }
  function textura(x, y, w, h, m, dens = .1, sem = 0) { const k = M(m); if (HIT) return; for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const q = hash(x + i, y + j, sem); if (q < dens * .6) px(x + i, y + j, k[1]); else if (q > 1 - dens * .35) px(x + i, y + j, k[3]); } }
  function placa(x, y, w, h, m, o = {}) { const k = M(m); x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    r(x - 1, y - 1, w + 2, h + 2, k[0]); r(x, y, w, h, k[2]); r(x, y, w, 1, k[3]); r(x, y, 1, h, k[3]); r(x, y + h - 1, w, 1, k[1]); r(x + w - 1, y, 1, h, k[1]); px(x + 1, y + 1, k[4]);
    if (o.tex !== false) textura(x, y, w, h, m, o.tex || .09, x * 3 + y);
    if (o.costura) r(x + 1, y + Math.round(h * o.costura), w - 2, 1, k[1]);
    if (o.riv) for (const [a, b] of [[2, 2], [w - 3, 2], [2, h - 3], [w - 3, h - 3]]) { px(x + a, y + b, k[4]); px(x + a, y + b + 1, k[1]); }
    if (o.sujo && !HIT) for (let i = 0; i < w; i++) if (hash(x + i, y, 9) < .5) r(x + i, y + h - 2 - Math.floor(hash(i, x) * 3), 1, 2 + Math.floor(hash(i, y) * 3), 'rgba(40,24,12,.45)'); }
  function cil(x, y, w, h, m, aneis = 0) { const k = M(m); x = Math.round(x); y = Math.round(y); r(x - 1, y - 1, w + 2, h + 2, k[0]);
    for (let i = 0; i < w; i++) { const q = i / Math.max(1, w - 1); r(x + i, y, 1, h, q < .12 || q > .86 ? k[1] : q < .3 ? k[3] : q < .42 && w > 5 ? k[4] : q > .68 ? k[1] : k[2]); }
    for (let a = 1; a <= aneis; a++) { const yy = y + Math.round(h * a / (aneis + 1)); r(x, yy, w, 1, k[0]); r(x + 1, yy + 1, w - 2, 1, k[3]); } }
  function junta(cx, cy, rr, m) { const k = M(m); ell(cx, cy, rr + 1, rr + 1, k[0]); ell(cx, cy, rr, rr, k[2]); px(cx - 1, cy - rr + 1, k[4]); r(cx - 1, cy - 1, 2, 2, k[1]); }
  function barra(x0, y0, x1, y1, w, m) { const k = M(m), n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)) + 1;
    for (const [cor, ww, oy] of [[k[0], w + 2, 0], [k[1], w, 0], [k[2], Math.max(1, w - 1), -.5], [k[3], 1, -w / 2 + 1]]) for (let i = 0; i <= n; i++) { const u = i / n; r(x0 + (x1 - x0) * u - ww / 2, y0 + (y1 - y0) * u - ww / 2 + oy, ww, ww, cor); } }
  function cabo(pts, col = '#16161a', luz = '#3a3a44') { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])) + 1; for (let s = 0; s <= n; s++) { const u = s / n; r(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, 1, 2, col); if (s % 3 === 0) px(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, luz); } } }
  function caida(x0, y0, x1, y1, sag, col, luz) { const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push([x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * sag]); } cabo(pts, col, luz); }
  function brilho(cx, cy, rr, rgb, a = .5) { if (HIT) return; c.save(); c.globalCompositeOperation = 'lighter'; for (let k = 3; k >= 1; k--) ell(cx, cy, rr * k / 3, rr * k / 3, `rgba(${rgb},${(a / 3).toFixed(3)})`); c.restore(); }
  function led(x, y, col, rgb, on = true, tam = 1) { r(x - 1, y - 1, tam + 2, tam + 2, '#0c0c0e'); r(x, y, tam, tam, on ? col : '#3a2a2a'); if (on) { px(x, y, '#ffffff'); brilho(x + tam / 2, y + tam / 2, 4 + tam, rgb, .45); } }
  function listras(x, y, w, h, a = '#f0c020', b = '#1a1a1a') { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, Math.floor((i + j) / 2) % 2 ? b : a); }
  function sombra(w) { c.fillStyle = 'rgba(0,0,0,.28)'; ell(0, 0, w, 1.6, 'rgba(0,0,0,.28)'); }
  function fumaca(x, y, t, n = 4, cor = '120,120,128') { if (HIT) return; for (let i = 0; i < n; i++) { const q = ((t * .7 + i / n) % 1), rr = 1.5 + q * 4; ell(x + Math.sin(i * 2 + t) * 2 - q * 3, y - q * 16, rr, rr * .85, `rgba(${cor},${(.55 * (1 - q)).toFixed(2)})`); px(x - q * 3 - rr * .4, y - q * 16 - rr * .5, `rgba(255,255,255,${(.18 * (1 - q)).toFixed(2)})`); } }
  function faisca(x, y, t, sem = 0, cor = '#fff6a0') { if (Math.floor(t * 14 + sem) % 3) return; let xx = x, yy = y; for (let i = 0; i < 4; i++) { const nx = xx + (hash(i, Math.floor(t * 14), sem) - .5) * 6, ny = yy + (hash(Math.floor(t * 14), i, sem) - .3) * 5; barraFina(xx, yy, nx, ny, cor); xx = nx; yy = ny; } brilho(x, y, 5, '255,240,160', .5); }
  function barraFina(x0, y0, x1, y1, col) { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) + 1; for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, col); }
  function roda(cx, cy, rr, t, m = 'borr', aro = 'aco') { const k = M(m), a = M(aro); ell(cx, cy, rr + 1, rr + 1, k[0]); ell(cx, cy, rr, rr, k[2]); for (let i = 0; i < 8; i++) { const an = i / 8 * TAU; px(cx + Math.cos(an) * (rr - .5), cy + Math.sin(an) * (rr - .5), k[3]); } ell(cx, cy, rr * .55, rr * .55, a[1]); ell(cx - .5, cy - .5, rr * .45, rr * .45, a[2]); const q = Math.floor(t * 12) % 2; for (let i = 0; i < 2; i++) { const an = (i * .5 + q * .25) * Math.PI; barraFina(cx - Math.cos(an) * rr * .5, cy - Math.sin(an) * rr * .5, cx + Math.cos(an) * rr * .5, cy + Math.sin(an) * rr * .5, a[3]); } r(cx - 1, cy - 1, 2, 2, a[4]); }
  function tela(x, y, w, h, t, modo, fundo = '#0c2418', luz = '#5ae88a') { r(x - 1, y - 1, w + 2, h + 2, '#060806'); r(x, y, w, h, fundo); for (let j = 1; j < h; j += 2) r(x, y + j, w, 1, 'rgba(0,0,0,.28)');
    if (modo === 'estatica') { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (hash(i, j, Math.floor(t * 20)) > .55) px(x + i, y + j, hash(j, i, Math.floor(t * 20)) > .5 ? '#d8e0d8' : '#6a786a'); }
    else if (modo === 'ecg') { const o = Math.floor(t * 18) % w; for (let i = 0; i < w; i++) { const q = (i + o) % 12, yy = q === 5 ? -3 : q === 6 ? 2 : q === 7 ? -1 : 0; px(x + i, y + Math.floor(h / 2) + yy, (i + 12) % w > w - 3 ? '#ffffff' : luz); } }
    else if (typeof modo === 'function') modo(x, y, w, h);
    px(x + 1, y + 1, 'rgba(255,255,255,.55)'); r(x + 1, y + 2, 1, 2, 'rgba(255,255,255,.25)'); }
  const andar = (o, t, vel = 9) => (o.moving ? Math.sin(t * vel) : 0);
  const resp = (t, a = .6) => Math.round(Math.sin(t * 2.4) * a);
  const atq = (o) => (o.attack ? (o.attackProgress == null ? .6 : o.attackProgress) : 0);
  function perna(x, yTopo, comp, ph, m, pe = 'borr', larg = 3) { const lift = Math.max(0, ph) * 2.5, kx = x + ph * 2; barra(x, yTopo, kx + 1, yTopo + comp * .5 - lift * .4, larg, m); barra(kx + 1, yTopo + comp * .5 - lift * .4, x + ph * 3, -lift - 1, larg, m); junta(kx + 1, yTopo + comp * .5 - lift * .4, Math.max(1, larg * .5), 'aco'); placa(x + ph * 3 - larg + .5, -lift - 2, larg * 2 + 2, 2, pe, { tex: false }); }

  /* =====================================================================
     1989
     ===================================================================== */
  // robô de lata da Dourado: esmalte creme, cabeça de válvula, braço sanfona
  function robo89(o) { const t = +o.frame || 0, w = andar(o, t), b = resp(t), a = atq(o); sombra(9);
    perna(-4, -13, 13, w, 'aco', 'verm'); perna(3, -13, 13, -w, 'aco', 'verm');
    r(-7, -14, 14, 2, M('aco')[0]); placa(-8, -27 + b, 16, 14, 'creme', { riv: true, costura: .62, sujo: true });
    r(-7, -22 + b, 14, 2, M('verm')[2]); r(-7, -22 + b, 14, 1, M('verm')[3]);
    ell(-3, -17 + b, 2.5, 2.5, '#1a1a1a'); ell(-3, -17 + b, 1.8, 1.8, '#efe8d0'); barraFina(-3, -17 + b, -3 + Math.cos(t * 3) * 1.6, -17 + b + Math.sin(t * 3) * 1.6, '#c8302a');
    led(2, -18 + b, '#5ae85a', '90,232,90', Math.sin(t * 5) > 0); led(5, -18 + b, '#ff4a3a', '255,74,58', Math.sin(t * 5) <= 0);
    // braço sanfona (avança no ataque)
    const ax = 8 + a * 9; for (let i = 0; i < 4; i++) placa(7 + i * (ax - 7) / 4, -23 + b + i * .5, 3, 4, i % 2 ? 'aco' : 'creme', { tex: false });
    placa(ax, -22 + b, 4, 4, 'aco', { tex: false }); r(ax + 4, -23 + b, 2, 2, M('aco')[0]); r(ax + 4, -19 + b, 2, 2, M('aco')[0]);
    for (let i = 0; i < 3; i++) placa(-11, -23 + b + i * 3, 3, 2, i % 2 ? 'aco' : 'creme', { tex: false }); placa(-12, -14 + b, 4, 3, 'aco', { tex: false });
    // cabeça-válvula
    r(-2, -30 + b, 4, 3, M('aco')[1]); placa(-6, -36 + b, 12, 7, 'aco', { riv: true }); r(-5, -34 + b, 10, 3, '#14161a');
    const ox = Math.round(Math.sin(t * 1.6) * 1.5); for (const ex of [-3, 2]) { r(ex + ox, -34 + b, 2, 2, a ? '#ff3a2a' : '#ffd24a'); brilho(ex + ox + 1, -33 + b, 3, a ? '255,60,40' : '255,210,80', .4); }
    r(-1, -40 + b, 1, 4, M('aco')[0]); led(-1, -42 + b, '#ff3a2a', '255,58,42', Math.sin(t * 4) > 0, 2); }
  // robô-TV: gabinete de madeira, tubo com estática, monociclo
  function robotv(o) { const t = +o.frame || 0, b = resp(t, .8), a = atq(o), bal = o.moving ? Math.sin(t * 7) * 1 : 0; sombra(7);
    roda(0, -5, 5, o.moving ? t : 0); barra(0, -10, 0, -14, 2, 'aco');
    c.save(); c.translate(0, -14); c.rotate(bal * .05); c.translate(0, 14);
    placa(-11, -32 + b, 22, 18, 'madeira', { riv: false, tex: .05 }); for (let j = 0; j < 16; j += 3) r(-10, -31 + b + j, 20, 1, 'rgba(40,20,8,.35)');
    r(-9, -30 + b, 15, 12, '#2a2a2a'); tela(-8, -29 + b, 13, 10, t, a ? ((x, y) => { r(x + 2, y + 3, 3, 2, '#ff3a2a'); r(x + 8, y + 3, 3, 2, '#ff3a2a'); r(x + 3, y + 7, 7, 1, '#ff3a2a'); barraFina(x + 2, y + 2, x + 5, y + 3, '#ff3a2a'); barraFina(x + 11, y + 2, x + 8, y + 3, '#ff3a2a'); }) : (Math.floor(t * 1.3) % 3 ? 'estatica' : (x, y) => { r(x + 3, y + 3, 2, 2, '#a8ffc0'); r(x + 8, y + 3, 2, 2, '#a8ffc0'); r(x + 4, y + 7, 5, 1, '#a8ffc0'); }), '#0c2418');
    brilho(-2, -24 + b, 9, a ? '255,60,40' : '120,255,160', .22);
    for (const [ky, rot] of [[-29, t], [-24, -t]]) { ell(8, ky + b, 1.6, 1.6, '#1a1a1a'); ell(8, ky + b, 1, 1, '#c8b890'); px(8 + Math.round(Math.cos(rot)), ky + b + Math.round(Math.sin(rot)), '#3a2a1a'); }
    for (let i = 0; i < 4; i++) r(6 + (i % 2) * 2, -19 + b + Math.floor(i / 2) * 2, 1, 1, '#1a1008');
    // antena de coelho
    barraFina(-3, -33 + b, -9, -42 + b, '#c8c8d0'); barraFina(3, -33 + b, 9, -42 + b, '#c8c8d0'); led(-10, -43 + b, '#ff4a3a', '255,74,58', true); led(9, -43 + b, '#5ae8ff', '90,232,255', Math.sin(t * 6) > 0);
    // braços de cabo
    cabo([[11, -22 + b], [14 + a * 4, -20 + b], [16 + a * 6, -24 + b - a * 3]]); placa(15 + a * 6, -26 + b - a * 3, 3, 3, 'aco', { tex: false });
    cabo([[-11, -22 + b], [-14, -18 + b], [-15, -15 + b]]); placa(-17, -15 + b, 3, 3, 'aco', { tex: false });
    c.restore(); }
  // aranha de sucata: corpo de latão, seis pernas, olho de lente
  function aranha(o) { const t = +o.frame || 0, run = o.moving ? t * 16 : t * 2, a = atq(o); sombra(9);
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const ph = Math.sin(run + i * 2.1 + (s > 0 ? Math.PI : 0)), bx = -3 + i * 3, kx = bx + s * 0 + (i - 1) * 5, ky = -13 - Math.max(0, ph) * 2, fx = bx + (i - 1) * 8 + ph * 2;
      const cor = s > 0 ? 'aco' : 'graf'; barra(bx, -8, kx, ky, 1, cor); barra(kx, ky, fx, -1 - Math.max(0, ph) * 2, 1, cor); px(kx, ky - 1, M('latao')[3]); }
    bola(-1, -8, 7, 4, 'latao'); for (let i = -5; i < 4; i += 3) r(i, -10, 1, 4, M('latao')[1]); r(-6, -7, 11, 1, M('latao')[1]);
    cil(-8, -12, 2, 3, 'aco'); if (o.moving) fumaca(-8, -13, t, 3);
    ell(6, -8, 2.5, 2.5, '#1a0a0a'); ell(6, -8, 1.8, 1.8, a ? '#ff2a1a' : '#c81a1a'); px(5, -9, '#ffb0a0'); brilho(6, -8, 5, '255,40,30', a ? .6 : .3);
    if (a) { barraFina(8, -6, 10, -4, '#e8e8e2'); barraFina(8, -10, 10, -12, '#e8e8e2'); } }
  // drone de 1989: cápsula creme, duas hélices, câmera
  function drone89(o) { const t = +o.frame || 0, b = Math.round(Math.sin(t * 4) * 1), a = atq(o);
    for (const dx of [-9, 9]) { barra(dx * .5, -3 + b, dx, -6 + b, 1, 'aco'); cil(dx - 1, -8 + b, 3, 3, 'aco'); const f = Math.floor(t * 30) % 3; r(dx - 6 + f, -9 + b, 12 - f * 2, 1, 'rgba(220,224,230,.75)'); r(dx - 3, -9 + b, 6, 1, 'rgba(255,255,255,.4)'); }
    bola(0, b, 8, 4, 'creme'); r(-8, b, 16, 1, M('verm')[2]); r(-7, b + 1, 14, 1, M('verm')[1]); r(-4, b - 3, 3, 2, '#2a4a6a'); px(-4, b - 3, '#9ad8ff');
    ell(0, 4 + b, 2.5, 2, '#14141a'); ell(0, 4 + b, 1.5, 1.2, a ? '#ff3a2a' : '#5ac8ff'); brilho(0, 4 + b, 5, a ? '255,58,42' : '90,200,255', .4);
    led(6, -2 + b, '#ff3a2a', '255,58,42', Math.sin(t * 8) > 0);
    if (a) { r(-2, 6 + b, 4, 3, '#2a2a2a'); r(-1, 9 + b, 2, 2, '#e8433a'); } }

  /* ---------- chefes de 1989 ---------- */
  function bombeiro(o) { const t = +o.frame || 0, w = andar(o, t, 7), b = resp(t), a = atq(o); sombra(13);
    // tanque nas costas
    cil(-14, -38 + b, 6, 18, 'aco', 2); r(-13, -40 + b, 4, 2, M('latao')[2]); ell(-11, -24 + b, 1.5, 1.5, '#1a1a1a'); barraFina(-11, -24 + b, -11 + Math.cos(t * 4), -25 + b, '#e83a2a');
    perna(-5, -17, 17, w, 'verm', 'borr', 4); perna(4, -17, 17, -w, 'verm', 'borr', 4); r(-8, -4 - Math.max(0, w) * 2.5, 6, 1, '#e8e84a'); r(1, -4 - Math.max(0, -w) * 2.5, 6, 1, '#e8e84a');
    placa(-9, -36 + b, 19, 20, 'verm', { riv: true, sujo: true }); for (const yy of [-31, -22]) { r(-8, yy + b, 17, 2, '#d8d44a'); r(-8, yy + b, 17, 1, '#f8f4a0'); }
    ell(0, -27 + b, 3, 3, M('aco')[0]); ell(0, -27 + b, 2.2, 2.2, '#efe8d0'); const ag = -2.4 + Math.sin(t * 2) * .6 + a * 2; barraFina(0, -27 + b, Math.cos(ag) * 2, -27 + b + Math.sin(ag) * 2, '#c8302a');
    r(-8, -18 + b, 17, 2, M('borr')[2]); placa(-1, -19 + b, 3, 3, 'latao', { tex: false });
    // capacete de bombeiro
    placa(-6, -44 + b, 13, 8, 'aco', { tex: false }); r(-5, -42 + b, 11, 4, '#10141a'); for (const ex of [-3, 2]) { r(ex, -41 + b, 2, 2, a ? '#ff4a3a' : '#5ae8ff'); brilho(ex + 1, -40 + b, 3, a ? '255,74,58' : '90,232,255', .4); }
    ell(0, -46 + b, 8, 4, M('verm')[0]); ell(0, -46 + b, 7, 3.2, M('verm')[2]); r(-6, -48 + b, 8, 1, M('verm')[3]); r(-11, -44 + b, 6, 2, M('verm')[1]); r(-11, -44 + b, 6, 1, M('verm')[2]);
    placa(-1, -50 + b, 3, 4, 'ouro', { tex: false }); const sir = Math.floor(t * 6) % 2; r(-1, -53 + b, 3, 2, sir ? '#ff3a2a' : '#3a6aff'); brilho(0, -52 + b, 6, sir ? '255,58,42' : '58,106,255', .55);
    // mangueira e esguicho
    const nx = 13 + a * 5, ny = -28 + b - a * 2; cabo([[-11, -34 + b], [-14, -26 + b], [-6, -14 + b], [6, -20 + b], [nx - 3, ny + 1]], '#1a1a1e', '#4a4a52');
    barra(8, -32 + b, nx - 2, ny + 1, 3, 'verm'); cil(nx - 2, ny - 1, 6, 3, 'latao'); r(nx + 4, ny - 2, 2, 5, M('latao')[0]);
    if (a > .2) for (let i = 0; i < 8; i++) { const q = (t * 3 + i / 8) % 1; ell(nx + 6 + q * 26, ny + Math.sin(i * 3 + t * 9) * 2 * q, 1 + q * 1.5, 1 + q * 1.5, `rgba(160,220,255,${(.8 - q * .6).toFixed(2)})`); } }
  function sucatao(o) { const t = +o.frame || 0, w = andar(o, t, 5), b = resp(t, 1), a = atq(o); sombra(17);
    for (const [lx, ph] of [[-10, w], [4, -w]]) { const lift = Math.max(0, ph) * 3; cil(lx, -20 - lift, 7, 14, 'ferr', 2); r(lx + 1, -15 - lift, 5, 1, '#e0a050'); ell(lx + 3.5, -3 - lift, 6, 3, '#101012'); ell(lx + 3.5, -3 - lift, 4.5, 2, '#26262c'); r(lx - 1, -4 - lift, 9, 1, '#3a3a42'); }
    // geladeira-tronco
    placa(-12, -48 + b, 24, 28, 'creme', { riv: true, sujo: true, tex: .1 }); r(-11, -36 + b, 22, 1, M('creme')[1]); r(8, -46 + b, 2, 8, M('aco')[2]); r(8, -34 + b, 2, 10, M('aco')[2]);
    for (let i = 0; i < 4; i++) { const sx = -9 + Math.floor(hash(i, 4) * 14), sy = -45 + Math.floor(hash(i, 9) * 20); r(sx - 1, sy + b - 1, 5, 4, '#1c1814'); r(sx, sy + b, 3, 2, ['#e8433a', '#3a8ae8', '#f2cf3b', '#5ac85a'][i % 4]); }
    for (let i = 0; i < 6; i++) r(-12 + Math.floor(hash(i, 2) * 23), -48 + b + Math.floor(hash(i, 3) * 27), 2, 1 + Math.floor(hash(i, 6) * 3), M('ferr')[2]);
    // porta de carro como ombreira
    placa(-19, -50 + b, 10, 16, 'azul', { riv: true, sujo: true }); r(-18, -49 + b, 8, 5, '#9ad0e8'); r(-18, -49 + b, 3, 5, '#d8f0ff'); r(-17, -40 + b, 4, 1, '#c8c8d0');
    // pneus de ombro
    for (const sx of [-14, 12]) { ell(sx, -48 + b, 5, 4, '#0e0e10'); ell(sx, -48 + b, 3.5, 2.8, '#24242a'); ell(sx, -48 + b, 1.8, 1.4, M('aco')[2]); }
    // braço-guindaste com garra
    const gx = 18 + a * 8, gy = -32 + b + a * 4; barra(13, -46 + b, gx, gy, 3, 'amar'); listras(13, -44 + b, 4, 3); junta(gx, gy, 2, 'aco');
    const ab = a > .3 ? 3 : 1; barra(gx, gy, gx + 4, gy + 4 + ab, 2, 'aco'); barra(gx, gy, gx - 1, gy + 6 + ab, 2, 'aco'); barra(gx + 4, gy + 4 + ab, gx + 2, gy + 8 + ab, 1, 'aco');
    // braço de corrente com sucata
    cabo([[-16, -34 + b], [-18, -26 + b], [-17, -18 + b]], '#3a3a42', '#8a8a94'); placa(-21, -18 + b, 7, 5, 'ferr', { tex: .2 });
    // cabeça: caixa de ferramenta com farol
    placa(-7, -60 + b, 14, 11, 'verm', { riv: true, sujo: true }); r(-5, -63 + b, 10, 2, M('aco')[1]); r(-3, -64 + b, 6, 1, M('aco')[2]);
    ell(2, -55 + b, 3.6, 3.6, '#14141a'); ell(2, -55 + b, 2.8, 2.8, a ? '#fff0a0' : '#ffd24a'); px(1, -56 + b, '#ffffff'); brilho(2, -55 + b, 12, '255,220,120', a ? .55 : .3);
    for (let i = 0; i < 4; i++) r(-6 + i * 2, -52 + b, 1, 2, '#1a1a1a'); barraFina(-6, -60 + b, -9, -68 + b, '#7a5a3a'); barraFina(5, -60 + b, 8, -66 + b, '#7a5a3a');
    faisca(-12, -36 + b, t, 3); }
  function torre(o) { const t = +o.frame || 0, w = andar(o, t, 4), b = resp(t), a = atq(o); sombra(14); const k = M('aco');
    const pe = (x0, ph) => { const lift = Math.max(0, ph) * 3; barra(x0 * .45, -40, x0, -lift, 2, 'aco'); ell(x0, -1 - lift, 3, 1.5, k[0]); r(x0 - 3, -2 - lift, 6, 2, M('borr')[2]); };
    pe(-13, w); pe(13, -w);
    for (let y = -40; y < -4; y += 6) { const f = (y + 40) / 40, xl = -6 - f * 6, xr = 6 + f * 6; barraFina(xl, y, xr + 1, y + 6, k[3]); barraFina(xr, y, xl - 1, y + 6, k[1]); r(xl, y, xr - xl, 1, k[1]); }
    // treliça do corpo
    for (const s of [-1, 1]) { barra(s * 6, -40 + b, s * 4, -70 + b, 2, 'aco'); } for (let y = -70; y < -40; y += 5) { barraFina(-5, y + b, 5, y + 5 + b, k[3]); barraFina(5, y + b, -5, y + 5 + b, k[1]); }
    // transformador na barriga
    placa(-8, -42 + b, 16, 12, 'verde', { riv: true }); for (let i = 0; i < 5; i++) r(-7 + i * 3, -41 + b, 1, 10, M('verde')[1]);
    r(-3, -40 + b, 7, 6, '#f6cc3c'); r(-2, -39 + b, 5, 4, '#1a1a1a'); barraFina(1, -39 + b, -1, -37 + b, '#f6cc3c'); barraFina(-1, -37 + b, 1, -36 + b, '#f6cc3c');
    brilho(0, -36 + b, 10, '90,200,255', .25 + Math.sin(t * 6) * .1);
    // braços de cruzeta com isoladores
    for (const [y, l] of [[-58, 17], [-70, 12]]) { barra(-l, y + b, l, y + b, 2, 'aco'); for (const s of [-1, 1]) { const ix = s * l, iy = y + b; for (let q = 0; q < 3; q++) { ell(ix, iy + 2 + q * 2, 2, 1, '#2a5a3a'); r(ix - 2, iy + 2 + q * 2, 4, 1, '#8ae8b0'); } caida(ix, iy + 8, ix + (s > 0 ? 6 : -6), iy + 14, 3, '#1a1a1e', '#3a3a44'); } }
    // cabeça com olhos e chifres para-raios
    placa(-5, -80 + b, 10, 8, 'graf', { riv: true }); for (const ex of [-3, 1]) { r(ex, -77 + b, 2, 2, '#9ae8ff'); brilho(ex + 1, -76 + b, 4, '120,220,255', .5); }
    barra(-4, -80 + b, -7, -88 + b, 1, 'latao'); barra(4, -80 + b, 7, -88 + b, 1, 'latao'); led(-8, -90 + b, '#e8f8ff', '200,240,255', true); led(7, -90 + b, '#e8f8ff', '200,240,255', true);
    if (a > .1 || Math.floor(t * 3) % 4 === 0) { let xx = -7, yy = -89 + b; for (let i = 1; i <= 5; i++) { const nx = -7 + 14 * i / 5, ny = -89 + b + (hash(i, Math.floor(t * 18)) - .5) * 5; barraFina(xx, yy, nx, ny, '#ffffff'); barraFina(xx, yy + 1, nx, ny + 1, '#7ad8ff'); xx = nx; yy = ny; } brilho(0, -89 + b, 12, '120,220,255', .5); }
    if (a > .4) faisca(0, -30 + b, t, 2, '#c8f0ff'); }
  function doutor(o) { const t = +o.frame || 0, b = resp(t), a = atq(o); sombra(11);
    // carrinho com rodízios
    placa(-9, -8, 18, 4, 'branco', { tex: false }); for (const rx of [-7, 0, 7]) { r(rx - 1, -4, 2, 2, M('aco')[1]); ell(rx, -1.5, 1.8, 1.8, '#1a1a1a'); px(rx, -2, '#6a6a72'); }
    cil(-2, -24 + b, 4, 16, 'aco', 3);
    placa(-9, -40 + b, 18, 17, 'branco', { riv: true, tex: .05 }); r(-2, -38 + b, 4, 10, '#e8433a'); r(-5, -35 + b, 10, 4, '#e8433a'); r(-2, -38 + b, 4, 1, '#ff8a7a');
    tela(-7, -28 + b, 14, 4, t, 'ecg', '#081a10');
    // cabeça com máscara e espelho frontal
    placa(-6, -51 + b, 12, 10, 'branco', { tex: false }); r(-5, -46 + b, 10, 5, '#8ad0e8'); for (let i = 0; i < 3; i++) r(-5, -45 + b + i * 2, 10, 1, '#6ab0c8'); r(-6, -46 + b, 1, 2, '#e8e8f0'); r(5, -46 + b, 1, 2, '#e8e8f0');
    for (const ex of [-3, 1]) { r(ex, -49 + b, 2, 2, '#1a1a1a'); px(ex + 1, -49 + b, a ? '#ff4a4a' : '#5ae8a8'); } ell(0, -53 + b, 3.4, 2.4, M('aco')[0]); ell(0, -53 + b, 2.6, 1.6, '#e8f0f8'); px(-1, -54 + b, '#ffffff'); brilho(0, -53 + b, 6, '220,255,240', .35);
    // quatro braços: bisturi, seringa, pinça, serra
    const arm = (sx, sy, ang, len, ferr) => { const ex = sx + Math.cos(ang) * len, ey = sy + Math.sin(ang) * len; barra(sx, sy, ex, ey, 1, 'branco'); junta(sx, sy, 1, 'aco'); ferr(ex, ey); };
    const j = a * 6, wig = (k) => Math.sin(t * 3 + k) * .25;
    arm(9, -36 + b, -.5 + wig(0) - a * .3, 7 + j, (x, y) => { r(x, y - 1, 4, 1, '#e8f0f8'); px(x + 4, y - 1, '#ffffff'); });
    arm(9, -30 + b, .2 + wig(1), 6 + j, (x, y) => { cil(x, y - 1, 5, 2, 'branco'); r(x + 1, y - 1, 3, 1, '#5ae85a'); px(x + 5, y, '#c8c8d0'); px(x + 6, y, '#c8c8d0'); });
    arm(-9, -36 + b, Math.PI + .6 + wig(2), 6, (x, y) => { barraFina(x, y, x - 3, y - 1, '#c8c8d0'); barraFina(x, y, x - 3, y + 1, '#c8c8d0'); });
    arm(-9, -30 + b, Math.PI - .2 + wig(3), 5, (x, y) => { ell(x - 2, y, 2.5, 2.5, '#8a929a'); for (let i = 0; i < 6; i++) { const an = i / 6 * TAU + t * 12; px(x - 2 + Math.cos(an) * 3, y + Math.sin(an) * 3, '#e8e8f0'); } }); }
  function braco(o) { const t = +o.frame || 0, b = resp(t), a = atq(o); sombra(18); const sway = Math.sin(t * 1.2) * .12;
    // esteira e base
    placa(-17, -9, 34, 8, 'borr', { tex: false }); for (let i = 0; i < 16; i++) r(-16 + i * 2 + (Math.floor(t * 8 * (o.moving ? 1 : 0)) % 2), -9, 1, 8, M('borr')[3]); for (const rx of [-12, -4, 4, 12]) { ell(rx, -5, 2.5, 2.5, M('aco')[1]); px(rx, -6, M('aco')[3]); }
    placa(-14, -20, 28, 11, 'amar', { riv: true, sujo: true }); listras(-13, -12, 26, 2); r(-6, -18, 12, 3, '#1a1a1a'); r(-5, -17, 1, 1, '#e8e8e2');
    const bc = Math.floor(t * 5) % 4; r(9, -23, 3, 3, M('aco')[0]); r(10, -22, 1, 1, bc < 2 ? '#ff9a2a' : '#5a3010'); brilho(10, -22, 7, '255,154,42', bc < 2 ? .5 : .1);
    // braço articulado
    const sx = 0, sy = -22, a1 = -1.9 + sway - a * .3, l1 = 34, ex = sx + Math.cos(a1) * l1, ey = sy + Math.sin(a1) * l1, a2 = -.15 + sway * 1.5 + a * 1.4, l2 = 28, wx = ex + Math.cos(a2) * l2, wy = ey + Math.sin(a2) * l2;
    barra(sx + 4, sy - 2, (sx + ex) / 2 + 4, (sy + ey) / 2, 1, 'branco'); cil(sx + 2, sy - 6, 2, 3, 'aco');
    barra(sx, sy, ex, ey, 6, 'amar'); for (let q = .25; q < 1; q += .25) listras(sx + (ex - sx) * q - 2, sy + (ey - sy) * q - 1, 4, 2);
    barra(ex, ey, wx, wy, 5, 'amar'); barra(ex + 2, ey + 4, (ex + wx) / 2, (ey + wy) / 2 + 3, 1, 'branco');
    junta(sx, sy, 4, 'aco'); junta(ex, ey, 4, 'aco'); junta(wx, wy, 3, 'aco');
    caida(sx - 3, sy, ex - 3, ey + 2, 4, '#1a1a1e', '#e8433a'); caida(ex, ey + 3, wx - 2, wy + 2, 3, '#1a1a1e', '#3a8ae8');
    // cabeça de solda com câmera
    const hx = wx, hy = wy; placa(hx - 3, hy + 2, 7, 6, 'graf', { tex: false }); r(hx - 1, hy + 8, 3, 4, M('aco')[2]); r(hx, hy + 12, 1, 2, '#e8e8e2');
    ell(hx + 4, hy + 5, 1.6, 1.6, '#1a0a0a'); px(hx + 4, hy + 5, a ? '#ff2a1a' : '#c81a1a'); brilho(hx + 4, hy + 5, 4, '255,40,30', .4);
    if (a > .4) { faisca(hx, hy + 14, t, 1, '#ffffff'); brilho(hx, hy + 14, 10, '160,220,255', .6); } }
  function vassourao(o) { const t = +o.frame || 0, b = resp(t, .8), a = atq(o); sombra(20);
    roda(-12, -9, 9, o.moving ? t : 0); roda(15, -6, 6, o.moving ? t * 1.4 : 0);
    placa(-18, -26 + b, 34, 12, 'roxo', { riv: true, sujo: true }); r(-17, -20 + b, 32, 1, M('roxo')[1]); listras(-17, -17 + b, 32, 2, '#c8ff5a', '#1a1a1a');
    // tanques de vidro com praga borbulhando
    for (const tx of [-15, -6]) { r(tx - 1, -42 + b, 8, 16, '#14141a'); r(tx, -41 + b, 6, 14, '#2a3a2a'); const nv = 5 + Math.sin(t * 2 + tx) * 1; r(tx, -41 + b + nv, 6, 14 - nv, '#7a3ac8'); r(tx, -41 + b + nv, 6, 1, '#c89aff'); for (let i = 0; i < 3; i++) { const q = (t * .8 + i / 3 + tx * .1) % 1; px(tx + 1 + i * 2, -29 + b - q * (11 - nv), '#e8c8ff'); } r(tx, -41 + b, 1, 14, 'rgba(255,255,255,.25)'); r(tx - 1, -43 + b, 8, 2, M('aco')[2]); }
    // cabine com sensor
    placa(3, -40 + b, 12, 14, 'verde', { riv: true }); r(5, -38 + b, 8, 6, '#14181a'); r(5, -38 + b, 8, 1, '#3a4a4a'); const ex = 8 + Math.round(Math.sin(t * 2) * 2); r(ex, -36 + b, 3, 2, a ? '#ff2a1a' : '#c8ff5a'); brilho(ex + 1, -35 + b, 5, a ? '255,42,26' : '200,255,90', .5);
    cil(-2, -50 + b, 3, 10, 'aco'); fumaca(-1, -51 + b, t, 4, '140,110,160');
    // escovão giratório na frente
    const gx = 21, gy = -16 + b; cil(gx - 4, gy - 10, 9, 20, 'amar'); for (let i = 0; i < 6; i++) { const yy = gy - 10 + ((i * 4 + Math.floor(t * 20)) % 20); r(gx - 5, yy, 11, 1, M('amar')[0]); } for (let j = 0; j < 20; j += 2) { r(gx + 5, gy - 10 + j, 3 + (j % 4 ? 1 : 0), 1, '#c8a050'); r(gx - 7, gy - 10 + j, 2, 1, '#a07a30'); }
    barra(14, -24 + b, gx - 2, gy - 8, 2, 'aco');
    // bicos de esporo
    for (const bx of [-12, -2]) { r(bx, -24 + b, 2, -3, M('aco')[2]); if (a > .2) for (let i = 0; i < 5; i++) { const q = (t * 1.4 + i / 5 + bx * .07) % 1; ell(bx + 1 + Math.sin(i * 7 + t * 5) * 6 * q, -27 + b - q * 18, 1 + q * 1.5, 1 + q * 1.5, `rgba(170,90,230,${(.7 - q * .6).toFixed(2)})`); } } }
  function p0(o) { const t = +o.frame || 0, w = andar(o, t, 8), b = resp(t), a = atq(o); sombra(8);
    // pernas de esqueleto
    for (const [lx, ph] of [[-3, w], [3, -w]]) { const lift = Math.max(0, ph) * 2.5; barra(lx, -22, lx + ph * 2, -11 - lift * .4, 1, 'aco'); barra(lx + ph * 2, -11 - lift * .4, lx + ph * 3, -1 - lift, 1, 'aco'); junta(lx + ph * 2, -11 - lift * .4, 1, 'ouro'); placa(lx + ph * 3 - 2, -2 - lift, 5, 1, 'ouro', { tex: false }); }
    placa(-5, -25 + b, 10, 4, 'graf', { tex: false });
    // tronco meio pronto: placa de ouro à frente, costelas e fios atrás
    for (let i = 0; i < 5; i++) { r(-6, -40 + b + i * 3, 6, 1, M('aco')[2]); } r(-1, -42 + b, 2, 18, M('aco')[1]); cabo([[-4, -40 + b], [-6, -32 + b], [-3, -26 + b]], '#c83a2a', '#ff8a6a'); cabo([[-2, -41 + b], [-5, -34 + b], [-1, -27 + b]], '#2a6ae8', '#8ab8ff');
    placa(0, -42 + b, 7, 16, 'ouro', { riv: true }); ell(3, -35 + b, 2.4, 2.4, '#3a2a0a'); ell(3, -35 + b, 1.6, 1.6, '#fff0a0'); brilho(3, -35 + b, 7, '255,230,120', .4 + Math.sin(t * 4) * .15);
    // braço de ouro e braço esqueleto
    const ha = 8 + a * 6; barra(6, -40 + b, ha, -30 + b - a * 6, 2, 'ouro'); placa(ha - 1, -31 + b - a * 6, 3, 3, 'ouro', { tex: false }); if (a > .3) { brilho(ha, -30 + b - a * 6, 9, '255,230,120', .7); px(ha, -30 + b - a * 6, '#ffffff'); }
    barra(-6, -40 + b, -8, -30 + b, 1, 'aco'); barra(-8, -30 + b, -7, -24 + b, 1, 'aco'); junta(-8, -30 + b, 1, 'aco');
    // cabeça de vidro com o cérebro de bobina
    r(-1, -45 + b, 2, 3, M('aco')[1]); ell(0, -51 + b, 6, 6, '#14181c'); ell(0, -51 + b, 5, 5, 'rgba(140,200,230,.35)');
    const pul = .5 + Math.sin(t * 5) * .5; for (let i = 0; i < 4; i++) { const yy = -54 + i * 2; r(-3 + (i % 2), yy + b, 6 - (i % 2), 1, i % 2 ? '#c89a2a' : '#f6cc3c'); } brilho(0, -52 + b, 8, '255,220,100', .25 + pul * .25);
    placa(1, -52 + b, 4, 5, 'ouro', { tex: false }); px(3, -51 + b, a ? '#ff3a2a' : '#ffffff'); px(-1, -56 + b, 'rgba(255,255,255,.7)'); r(-3, -55 + b, 1, 2, 'rgba(255,255,255,.4)');
    cabo([[-5, -46 + b], [-10, -44 + b], [-13, -38 + b]], '#1a1a1e', '#5a5a64'); faisca(-13, -37 + b, t, 5); }
  // Augusto no exoesqueleto dourado
  function augustoMini(x, y, bravo) { r(x - 3, y - 1, 6, 4, '#f2efe6'); r(x - 1, y - 1, 2, 3, '#2a2a30'); ell(x, y - 4, 2.6, 3, '#1c1408'); ell(x, y - 4, 2.1, 2.5, '#e0ae88'); r(x - 2, y - 7, 5, 2, '#3a2414'); px(x + 2, y - 6, '#3a2414'); px(x - 2, y - 5, '#3a2414');
    px(x + 1, y - 4, '#1a1a1a'); px(x - 1, y - 4, '#1a1a1a'); r(x - 1, y - 2, 3, 1, bravo ? '#7a2a1a' : '#a05a4a'); if (!bravo) px(x + 2, y - 3, '#a05a4a'); }
  function exo(o) { const t = +o.frame || 0, w = andar(o, t, 5), b = resp(t, 1), a = atq(o), nuc = o.nucleo || 0; sombra(18);
    for (const [lx, ph, m] of [[-8, -w, 'graf'], [7, w, 'ouro']]) { const lift = Math.max(0, ph) * 3; barra(lx, -30, lx - 5 + ph * 2, -16 - lift * .5, 5, m); barra(lx - 5 + ph * 2, -16 - lift * .5, lx + ph * 3, -3 - lift, 4, m); junta(lx - 5 + ph * 2, -16 - lift * .5, 3, 'aco'); cil(lx - 3 + ph, -26 - lift * .3, 2, 8, 'aco'); placa(lx + ph * 3 - 5, -4 - lift, 11, 4, 'graf', { tex: false }); r(lx + ph * 3 + 3, -3 - lift, 3, 2, M('ouro')[3]); }
    // tubos de escape
    for (const ex of [-14, -10]) { cil(ex, -66 + b, 3, 12, 'aco'); if (o.fumaca || nuc > 1) fumaca(ex + 1, -67 + b, t + ex, 4, '90,90,96'); }
    placa(-14, -58 + b, 28, 28, 'ouro', { riv: true, costura: .78 }); r(-13, -44 + b, 26, 1, M('ouro')[1]);
    // reator no peito
    const brl = .35 + nuc * .15 + Math.sin(t * 6) * .1; ell(0, -42 + b, 5, 5, '#2a1a04'); ell(0, -42 + b, 4, 4, '#ffd24a'); ell(0, -42 + b, 2.4, 2.4, '#fff6c0'); r(-1, -46 + b, 2, 8, 'rgba(120,80,0,.6)'); r(-4, -43 + b, 8, 2, 'rgba(120,80,0,.6)'); brilho(0, -42 + b, 14, '255,210,80', brl);
    // "D" de Dourado
    r(7, -55 + b, 1, 6, '#1c1408'); r(8, -55 + b, 2, 1, '#1c1408'); r(8, -50 + b, 2, 1, '#1c1408'); r(10, -54 + b, 1, 4, '#1c1408');
    // cockpit com o Augusto
    ell(0, -64 + b, 8, 7, '#1c1408'); ell(0, -64 + b, 7, 6, '#16222a'); augustoMini(0, -60 + b, !!o.attack); ell(0, -64 + b, 7, 6, 'rgba(160,220,255,.18)'); r(-4, -69 + b, 2, 4, 'rgba(255,255,255,.45)'); px(-2, -70 + b, 'rgba(255,255,255,.7)');
    // ombreiras
    for (const sx of [-17, 12]) { placa(sx, -60 + b, 7, 8, 'ouro', { riv: true, tex: false }); r(sx + 1, -59 + b, 5, 1, M('ouro')[4]); }
    // braço canhão (trás) e punho gigante (frente)
    barra(-14, -54 + b, -20, -40 + b, 4, 'graf'); cil(-24, -42 + b, 8, 5, 'aco', 1); r(-25, -41 + b, 1, 3, '#14141a'); if (nuc > 0) brilho(-25, -40 + b, 5, '255,210,80', .4);
    const fx = 17 + a * 12, fy = -44 + b - a * 3; barra(12, -54 + b, fx - 3, fy, 5, 'ouro'); junta(12, -54 + b, 3, 'aco'); placa(fx - 4, fy - 5, 10, 10, 'ouro', { riv: true }); for (let i = 0; i < 3; i++) r(fx + 5, fy - 4 + i * 3, 2, 2, M('ouro')[1]);
    if (a > .5) { brilho(fx + 3, fy, 12, '255,220,120', .5); } if (o.fumaca) { faisca(-6, -34 + b, t, 2); faisca(8, -56 + b, t, 7); } }

  /* =====================================================================
     HOJE · a cidade-máquina do Augusto
     ===================================================================== */
  function visor(x, y, w, t, cor, rgb) { r(x - 1, y - 1, w + 2, 3, '#05060a'); r(x, y, w, 1, '#2a0a0a'); const s = Math.floor((Math.sin(t * 2.6) * .5 + .5) * (w - 3)); r(x + s, y, 3, 1, cor); px(x + s + 1, y, '#ffffff'); brilho(x + s + 1, y, 5, rgb, .5); }
  function sentinela(o) { const t = +o.frame || 0, w = andar(o, t, 8), b = resp(t), a = atq(o); sombra(9);
    perna(-3, -18, 18, w, 'graf', 'graf'); perna(3, -18, 18, -w, 'graf', 'graf'); for (const lx of [-3, 3]) r(lx - 1, -12, 2, 1, '#2ae8ff');
    placa(-6, -21 + b, 12, 4, 'graf', { tex: false }); placa(-7, -33 + b, 14, 12, 'graf', { riv: true, costura: .5 }); r(-6, -30 + b, 1, 7, '#2ae8ff'); brilho(-5, -27 + b, 5, '42,232,255', .3); r(-2, -31 + b, 6, 3, M('graf')[3]);
    placa(-9, -35 + b, 5, 5, 'graf', { tex: false }); px(-8, -34 + b, '#2ae8ff'); placa(5, -35 + b, 5, 5, 'graf', { tex: false });
    barra(-8, -31 + b, -9, -22 + b, 2, 'graf');
    const ax = 8 + a * 4; barra(7, -31 + b, ax, -24 + b, 2, 'graf'); cil(ax - 1, -26 + b, 9, 3, 'aco'); r(ax + 8, -25 + b, 1, 1, a ? '#ff2a1a' : '#5a1010'); if (a > .3) brilho(ax + 8, -25 + b, 6, '255,42,26', .7);
    placa(-4, -41 + b, 9, 7, 'graf', { riv: false }); visor(-3, -38 + b, 7, t, '#ff2a1a', '255,42,26'); r(-1, -44 + b, 2, 3, M('aco')[1]); px(0, -45 + b, Math.sin(t * 5) > 0 ? '#2ae8ff' : '#0a3a44'); }
  function olho(o) { const t = +o.frame || 0, b = Math.round(Math.sin(t * 3) * 1), a = atq(o);
    for (const dx of [-4, 4]) { cil(dx - 1, 4 + b, 3, 3, 'graf'); const f = 2 + Math.floor(t * 20) % 2; r(dx, 7 + b, 1, f, '#5ae8ff'); r(dx - 1, 7 + b, 3, 1, '#2ab8ff'); brilho(dx, 8 + b, 4, '90,232,255', .35); }
    bola(0, b, 7, 7, 'graf'); const an = t * 2, rx = Math.round(Math.cos(an) * 9); r(-Math.abs(rx), b - 1, Math.max(1, Math.abs(rx) * 2), 2, M('aco')[2]); r(-Math.abs(rx), b - 1, Math.max(1, Math.abs(rx) * 2), 1, M('aco')[3]);
    ell(1, b, 4, 4, '#05060a'); ell(1, b, 3, 3, a ? '#ff2a1a' : '#2ae8ff'); ell(2, b, 1.4, 1.4, '#05060a'); px(0, b - 2, '#ffffff'); brilho(1, b, 8, a ? '255,42,26' : '42,232,255', .45); }
  function cao2(o) { const t = +o.frame || 0, run = o.moving ? t * 14 : 0, a = atq(o); sombra(9);
    for (const [lx, ph, m] of [[-6, Math.sin(run), 'graf'], [-3, Math.sin(run + Math.PI), 'aco'], [5, Math.sin(run + Math.PI), 'graf'], [8, Math.sin(run), 'aco']]) { const lift = Math.max(0, ph) * 2.5, kx = lx - 2 + ph; barra(lx, -11, kx, -6 - lift * .5, 1, m); barra(kx, -6 - lift * .5, lx + ph * 2, -1 - lift, 1, m); r(lx + ph * 2 - 1, -1 - lift, 3, 1, M('borr')[1]); }
    placa(-9, -15, 19, 6, 'graf', { riv: true }); r(-8, -12, 17, 1, '#2ae8ff'); brilho(0, -12, 7, '42,232,255', .2); cil(-5, -17, 7, 2, 'aco');
    barraFina(-9, -15, -12, -19 - Math.abs(Math.sin(t * 7)) * 2, '#8a949e'); px(-12, -20 - Math.abs(Math.sin(t * 7)) * 2, '#ff2a1a');
    placa(9, -19, 7, 6, 'graf', { tex: false }); r(13, -17, 3, 2, '#05060a'); r(14, -17, 1, 1, a ? '#ff2a1a' : '#ffaa2a'); brilho(14, -17, 4, '255,140,40', .5);
    if (a) { r(15, -14, 3, 1, '#e8e8e2'); r(16, -12, 2, 1, '#e8e8e2'); } }
  function escudeiro(o) { const t = +o.frame || 0, w = andar(o, t, 6), b = resp(t), a = atq(o); sombra(11);
    perna(-4, -18, 18, w, 'graf', 'graf', 4); perna(4, -18, 18, -w, 'graf', 'graf', 4);
    placa(-9, -36 + b, 18, 18, 'graf', { riv: true, costura: .45 }); placa(-11, -38 + b, 6, 6, 'aco', { riv: true }); r(-3, -32 + b, 6, 2, '#2ae8ff');
    placa(-5, -44 + b, 10, 8, 'aco', { riv: true }); r(-4, -41 + b, 8, 1, '#05060a'); r(-1 + Math.round(Math.sin(t * 2) * 2), -41 + b, 3, 1, '#ff2a1a');
    // escudo de energia
    const sx = 10 + a * 5; placa(sx, -40 + b, 4, 36, 'graf', { riv: true, tex: false }); for (let j = 0; j < 34; j += 4) for (let i = 0; i < 2; i++) px(sx + 1 + i * 2 - ((j / 4) % 2), -39 + b + j, '#2ae8ff');
    c.save(); c.globalCompositeOperation = 'lighter'; r(sx + 4, -40 + b, 2, 36, `rgba(42,232,255,${(.25 + Math.sin(t * 6) * .1 + a * .3).toFixed(2)})`); c.restore(); brilho(sx + 4, -22 + b, 12, '42,232,255', .2 + a * .3); }
  function atirador(o) { const t = +o.frame || 0, w = andar(o, t, 7), b = resp(t), a = atq(o); sombra(7);
    perna(-2, -20, 20, w, 'graf', 'graf', 2); perna(2, -20, 20, -w, 'graf', 'graf', 2);
    placa(-5, -33 + b, 10, 13, 'graf', { riv: true }); for (let i = 0; i < 3; i++) r(-7 + i, -28 + b + i * 4, 2, 6, M('graf')[1]);
    barra(4, -30 + b, 9, -27 + b, 2, 'graf'); cil(4, -28 + b, 18, 2, 'aco'); r(10, -30 + b, 5, 2, M('graf')[2]); r(12, -31 + b, 2, 1, '#ff2a1a'); r(22, -28 + b, 1, 2, '#1a1a1a');
    if (a > .1) { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 40; i += 2) px(23 + i, -27 + b, `rgba(255,42,26,${(.8 - i / 60).toFixed(2)})`); c.restore(); }
    placa(-3, -40 + b, 7, 6, 'graf', { tex: false }); cil(2, -39 + b, 4, 3, 'aco'); r(6, -38 + b, 1, 1, '#ff2a1a'); brilho(6, -38 + b, 4, '255,42,26', .5); barraFina(-2, -40 + b, -5, -44 + b, '#76828e'); }
  function carcereiro(o) { const t = +o.frame || 0, w = andar(o, t, 6), b = resp(t, 1), a = atq(o); sombra(13);
    perna(-5, -18, 18, w, 'azul', 'borr', 5); perna(5, -18, 18, -w, 'azul', 'borr', 5);
    bola(0, -32 + b, 12, 13, 'azul'); for (let i = -9; i <= 9; i += 3) r(i, -38 + b, 1, 12, M('graf')[0]); r(-9, -38 + b, 19, 1, M('graf')[0]); r(-9, -27 + b, 19, 1, M('graf')[0]);
    const luz = Math.sin(t * 3) > 0; ell(0, -32 + b, 4, 3, luz ? 'rgba(255,200,80,.35)' : 'rgba(255,200,80,.12)'); brilho(0, -32 + b, 8, '255,200,80', luz ? .25 : .08);
    r(-4, -44 + b, 2, 3, '#e8e8e2'); r(-1, -44 + b, 1, 3, '#e8e8e2'); r(1, -44 + b, 2, 1, '#e8e8e2'); r(1, -42 + b, 2, 1, '#e8e8e2'); r(2, -43 + b, 1, 1, '#e8e8e2'); // K-9
    r(-11, -21 + b, 22, 3, M('borr')[2]); placa(-2, -22 + b, 4, 4, 'latao', { tex: false }); for (let i = 0; i < 4; i++) { const kx = -9 + i * 2; r(kx, -18 + b, 1, 3 + (i % 2), '#d8b040'); }
    // cabeça-sirene
    placa(-5, -52 + b, 10, 7, 'azul', { riv: true }); r(-4, -49 + b, 8, 2, '#05060a'); r(-3, -49 + b, 2, 1, '#ff2a1a'); r(1, -49 + b, 2, 1, '#ff2a1a'); const sr = Math.floor(t * 6) % 2; r(-3, -55 + b, 3, 3, sr ? '#ff2a1a' : '#3a0a0a'); r(0, -55 + b, 3, 3, sr ? '#0a1a3a' : '#2a6aff'); brilho(sr ? -2 : 2, -54 + b, 8, sr ? '255,42,26' : '42,106,255', .55);
    // cassetete elétrico e lançador de algema
    const cx2 = 14 + a * 6; barra(10, -40 + b, cx2, -30 + b - a * 4, 3, 'azul'); barra(cx2, -30 + b - a * 4, cx2 + 9, -36 + b - a * 8, 2, 'borr'); if (a > .2 || Math.floor(t * 4) % 3 === 0) faisca(cx2 + 9, -36 + b - a * 8, t, 4, '#a8e8ff');
    barra(-10, -40 + b, -14, -28 + b, 3, 'azul'); ell(-14, -26 + b, 3, 3, M('aco')[0]); ell(-14, -26 + b, 2, 2, M('aco')[3]); ell(-14, -26 + b, 1, 1, M('aco')[0]); }
  function patrulheiro(o) { const t = +o.frame || 0, b = Math.round(Math.sin(t * 5) * 1.2), a = atq(o); c.fillStyle = 'rgba(0,0,0,.2)'; ell(0, 0, 14, 1.5, 'rgba(0,0,0,.25)');
    for (const tx of [-12, 10]) { cil(tx - 3, -13 + b, 7, 4, 'graf'); const f = 3 + Math.floor(t * 24) % 3; r(tx - 2, -9 + b, 5, f, '#5ab8ff'); r(tx - 1, -9 + b, 3, f + 2, '#d8f0ff'); brilho(tx, -6 + b, 8, '90,184,255', .45); }
    placa(-20, -24 + b, 40, 11, 'branco', { riv: true, tex: .04 }); r(-19, -19 + b, 38, 3, '#1e3264'); r(-19, -19 + b, 38, 1, '#4a76c8'); r(-6, -18 + b, 1, 1, '#ffffff'); r(-3, -18 + b, 1, 1, '#ffffff');
    poli([[-10, -24], [-6, -31], [8, -31], [14, -24]], b, '#14181e'); poli([[-9, -24], [-5, -30], [7, -30], [12, -24]], b, 'rgba(120,180,220,.55)'); r(-4, -29 + b, 3, 3, 'rgba(255,255,255,.4)');
    placa(1, -30 + b, 5, 5, 'graf', { tex: false }); r(4, -28 + b, 2, 1, '#ff2a1a');
    const sr = Math.floor(t * 7) % 2; r(-6, -33 + b, 6, 2, sr ? '#ff2a1a' : '#4a0a0a'); r(0, -33 + b, 6, 2, sr ? '#0a1a4a' : '#2a6aff'); brilho(sr ? -3 : 3, -32 + b, 10, sr ? '255,42,26' : '42,106,255', .5);
    r(19, -22 + b, 2, 3, '#fff6c0'); brilho(22, -21 + b, 7, '255,246,192', .4); if (a) { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) r(21 + i * 4, -21 + b, 3, 1, 'rgba(255,240,180,.5)'); c.restore(); }
    if (o.moving) for (let i = 0; i < 4; i++) r(-34 - i * 6, -22 + b + i * 3, 8, 1, 'rgba(255,255,255,.35)'); }
  function poli(pts, b, col) { c.fillStyle = col; c.beginPath(); let y0 = 1e9, y1 = -1e9; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } for (let y = Math.floor(y0); y < y1; y++) { const m = y + .5, xs = []; for (let i = 0; i < pts.length; i++) { const A = pts[i], B = pts[(i + 1) % pts.length]; if ((A[1] <= m && B[1] > m) || (B[1] <= m && A[1] > m)) xs.push(A[0] + (B[0] - A[0]) * (m - A[1]) / (B[1] - A[1])); } xs.sort((p, q) => p - q); for (let i = 0; i + 1 < xs.length; i += 2) c.rect(Math.round(xs[i]), y + b, Math.round(xs[i + 1]) - Math.round(xs[i]), 1); } c.fill(); }
  function maquinista(o) { const t = +o.frame || 0, b = resp(t, .8), a = atq(o), gira = o.moving ? t * 2 : t * .3; sombra(16);
    // rodas de locomotiva com biela
    for (const wx of [-8, 7]) roda(wx, -7, 7, gira, 'verm', 'aco'); const bx = Math.cos(gira * 6) * 3, by = Math.sin(gira * 6) * 3; barra(-8 + bx, -7 + by, 7 + bx, -7 + by, 1, 'aco'); junta(-8 + bx, -7 + by, 1, 'latao'); junta(7 + bx, -7 + by, 1, 'latao');
    poli([[13, -14], [20, -14], [17, -1], [13, -1]], 0, M('graf')[0]); for (let i = 0; i < 4; i++) barraFina(14 + i, -13, 15 + i * .6, -2, M('aco')[3]);
    // caldeira em pé
    cil(-11, -46 + b, 22, 30, 'graf', 3); for (const yy of [-39, -31, -23]) { r(-11, yy + b, 22, 1, M('latao')[2]); r(-11, yy + 1 + b, 22, 1, M('latao')[1]); }
    for (let i = 0; i < 6; i++) { px(-9 + i * 4, -42 + b, M('latao')[4]); px(-9 + i * 4, -19 + b, M('latao')[4]); }
    placa(-6, -30 + b, 12, 6, 'verm', { tex: false }); for (const [ex, ey] of [[0, -2], [-2, 0], [2, 0], [-1, 1], [1, 1], [0, 0], [-1, -1], [1, -1]]) px(ex, -27 + b + ey, '#f6cc3c'); px(0, -28 + b, '#fff6c0'); // estrela da ferrovia
    // farol-olho e chaminé
    ell(6, -40 + b, 4, 4, M('latao')[0]); ell(6, -40 + b, 3, 3, M('latao')[2]); ell(6, -40 + b, 2, 2, a ? '#fff6c0' : '#ffcc4a'); brilho(6, -40 + b, 12, '255,220,120', a ? .6 : .35);
    cil(-6, -60 + b, 7, 14, 'graf'); r(-8, -61 + b, 11, 3, M('graf')[0]); r(-7, -61 + b, 9, 2, M('graf')[3]); fumaca(-3, -62 + b, t, 6, a ? '60,60,64' : '110,110,118'); if (a) fumaca(-1, -64 + b, t + .3, 4, '40,40,44');
    // pá de carvão e chave inglesa
    const sx = 13 + a * 6; barra(10, -40 + b, sx, -30 + b - a * 6, 3, 'graf'); barra(sx, -30 + b - a * 6, sx + 8, -34 + b - a * 8, 1, 'madeira'); placa(sx + 7, -38 + b - a * 8, 5, 5, 'aco', { tex: false }); r(sx + 8, -37 + b - a * 8, 3, 1, '#ff7a2a');
    barra(-11, -40 + b, -15, -28 + b, 3, 'graf'); barra(-15, -28 + b, -15, -20 + b, 2, 'aco'); r(-17, -20 + b, 5, 2, M('aco')[2]); r(-17, -22 + b, 2, 2, M('aco')[2]); }
  function reator(o) { const t = +o.frame || 0, b = resp(t, .6), a = atq(o), nuc = o.nucleo || 0; sombra(20);
    for (const lx of [-15, -6, 5, 13]) { barra(lx * .6, -14, lx, -1, 3, 'graf'); r(lx - 2, -2, 5, 2, M('borr')[2]); }
    placa(-14, -18, 28, 6, 'graf', { riv: true }); listras(-13, -15, 26, 2, '#e8433a', '#1a1a1a');
    // núcleo de vidro com plasma
    r(-8, -54 + b, 16, 36, '#0a0a0e'); for (let j = 0; j < 34; j++) { const q = Math.sin(j * .5 - t * 8) * .5 + .5; r(-7, -53 + b + j, 14, 1, `rgb(${Math.round(150 + q * 105)},${Math.round(30 + q * 70)},${Math.round(20 + q * 30)})`); } r(-6, -53 + b, 2, 34, 'rgba(255,255,255,.25)'); r(4, -53 + b, 1, 34, 'rgba(0,0,0,.3)');
    for (let k = 0; k < 4; k++) { const yy = -54 + ((k * 9 + Math.floor(t * 20)) % 36); r(-8, yy + b, 16, 1, M('aco')[2]); r(-8, yy + 1 + b, 16, 1, M('aco')[1]); }
    brilho(0, -36 + b, 20, '255,80,40', .3 + a * .3 + nuc * .1);
    // tampa com símbolo e olhos
    placa(-11, -62 + b, 22, 8, 'graf', { riv: true }); ell(0, -58 + b, 3, 3, '#f6cc3c'); r(-1, -59 + b, 2, 2, '#1a1a1a'); for (const ex of [-8, 5, 8]) { r(ex, -60 + b, 2, 2, '#ff2a1a'); brilho(ex + 1, -59 + b, 3, '255,42,26', .4); }
    cabo([[-11, -48 + b], [-18, -44 + b], [-20, -30 + b], [-16, -18]], '#1a1a1e', '#e8433a'); cabo([[11, -48 + b], [18, -44 + b], [20, -30 + b], [16, -18]], '#1a1a1e', '#e8433a');
    // placas-escudo orbitando (as da frente por cima)
    for (let i = 0; i < 3; i++) { const an = t * 1.4 + i * TAU / 3, sx = Math.cos(an) * 18, frente = Math.sin(an) > 0, sy = -38 + b + Math.sin(an * 2) * 4; if (!frente) placa(sx - 3, sy - 6, 6, 12, 'graf', { riv: true, tex: false }); }
    for (let i = 0; i < 3; i++) { const an = t * 1.4 + i * TAU / 3, sx = Math.cos(an) * 18, frente = Math.sin(an) > 0, sy = -38 + b + Math.sin(an * 2) * 4; if (frente) { placa(sx - 3, sy - 6, 6, 12, 'aco', { riv: true, tex: false }); r(sx - 1, sy - 4, 2, 8, '#ff4a2a'); brilho(sx, sy, 6, '255,74,42', .25); } }
    if (a > .3 || o.fumaca) { faisca(-8, -50 + b, t, 1); faisca(8, -24 + b, t, 4); } }
  function cacador(o) { const t = +o.frame || 0, w = andar(o, t, 8), b = resp(t), a = atq(o); sombra(9);
    perna(-3, -18, 18, w, 'aco', 'graf'); perna(3, -18, 18, -w, 'aco', 'graf');
    // sobretudo de placas
    poli([[-7, -40], [7, -40], [10, -12], [-10, -12]], b, M('graf')[0]); poli([[-6, -39], [6, -39], [9, -13], [-9, -13]], b, M('graf')[2]); r(-1, -39 + b, 1, 26, M('graf')[1]); r(-6, -39 + b, 2, 26, M('graf')[3]); for (let j = -36; j < -13; j += 5) r(-8, j + b, 16, 1, M('graf')[1]);
    r(-3, -38 + b, 5, 6, M('aco')[3]); r(-2, -37 + b, 3, 4, M('aco')[4]);
    // braço-gancho com corrente
    const hx = 12 + a * 18, hy = -32 + b - a * 2; barra(6, -36 + b, 10, -30 + b, 2, 'graf'); cil(8, -32 + b, 7, 3, 'aco'); if (a > .1) for (let i = 15; i < hx; i += 2) px(i, -31 + b - (i - 15) / (hx - 15 + 1) * a * 2, i % 4 ? '#8a949e' : '#c8d2da');
    barra(hx, hy, hx + 3, hy - 3, 1, 'aco'); barra(hx, hy, hx + 3, hy + 3, 1, 'aco'); px(hx + 3, hy - 4, M('aco')[4]);
    barra(-6, -36 + b, -8, -24 + b, 2, 'graf');
    // cabeça de chapéu com visor
    placa(-4, -46 + b, 9, 7, 'aco', { riv: false }); visor(-3, -43 + b, 7, t * 1.6, '#ff2a1a', '255,42,26'); r(-7, -48 + b, 15, 2, M('graf')[0]); r(-6, -48 + b, 13, 1, M('graf')[3]); placa(-4, -52 + b, 9, 4, 'graf', { tex: false }); r(-4, -49 + b, 9, 1, '#c83a2a');
    barraFina(3, -52 + b, 6, -57 + b, '#c8d2da'); px(6, -58 + b, Math.sin(t * 6) > 0 ? '#ff2a1a' : '#4a0a0a'); }
  function mk2(o) { const t = +o.frame || 0, w = andar(o, t, 8), b = resp(t), a = atq(o); sombra(8);
    perna(-3, -19, 19, w, 'ouro', 'graf'); perna(3, -19, 19, -w, 'ouro', 'graf');
    // terno de ouro com lapela
    placa(-7, -36 + b, 14, 17, 'ouro', { riv: false, tex: .05 }); poli([[-3, -36], [0, -28], [3, -36]], b, '#2a2a30'); poli([[-6, -36], [-3, -36], [0, -28], [-3, -30]], b, M('ouro')[1]); poli([[6, -36], [3, -36], [0, -28], [3, -30]], b, M('ouro')[1]);
    ell(0, -25 + b, 2.4, 2.4, '#3a2a0a'); ell(0, -25 + b, 1.6, 1.6, '#fff6c0'); brilho(0, -25 + b, 7, '255,220,100', .4 + Math.sin(t * 5) * .15);
    for (let i = 0; i < 7; i++) px(-4 + i * 1.3, -31 + b + Math.abs(i - 3) * .7, '#fff0a0');
    barra(-7, -34 + b, -9, -22 + b, 2, 'ouro');
    // bengala com orbe
    const bx = 9 + a * 5; barra(7, -34 + b, bx, -25 + b - a * 3, 2, 'ouro'); barra(bx + 1, -38 + b - a * 6, bx + 1, -3 + (a ? -6 : 0), 1, 'graf'); ell(bx + 1, -40 + b - a * 6, 2.5, 2.5, '#1c1408'); ell(bx + 1, -40 + b - a * 6, 1.8, 1.8, '#ffe28a'); brilho(bx + 1, -40 + b - a * 6, 7 + a * 5, '255,226,138', .45 + a * .3);
    // rosto de ouro com o penteado do Augusto
    r(-1, -39 + b, 3, 3, M('aco')[1]); placa(-4, -48 + b, 9, 10, 'ouro', { tex: false }); r(-4, -49 + b, 9, 3, M('ouro')[1]); r(-5, -48 + b, 3, 3, M('ouro')[1]); r(2, -50 + b, 4, 2, M('ouro')[3]); r(-3, -50 + b, 5, 1, M('ouro')[2]);
    for (const ex of [-2, 2]) { r(ex, -45 + b, 2, 1, a ? '#ff4a2a' : '#fff6c0'); brilho(ex + 1, -45 + b, 4, a ? '255,74,42' : '255,240,160', .5); } r(-1, -41 + b, 4, 1, M('ouro')[0]); px(3, -42 + b, M('ouro')[0]); }
  function infinito(o) { const t = +o.frame || 0, w = andar(o, t, 3), b = resp(t, 1.2), a = atq(o), nuc = o.nucleo || 0; sombra(26);
    // quatro pernas pesadas
    for (const [lx, ph, m] of [[-20, w, 'graf'], [-8, -w, 'aco'], [8, w, 'aco'], [20, -w, 'graf']]) { const lift = Math.max(0, ph) * 3, kx = lx + Math.sign(lx) * 6; barra(lx * .5, -36, kx, -20 - lift * .5, 4, m); barra(kx, -20 - lift * .5, lx + ph * 2, -3 - lift, 4, m); junta(kx, -20 - lift * .5, 3, 'ouro'); placa(lx + ph * 2 - 4, -4 - lift, 9, 4, 'graf', { tex: false }); }
    placa(-24, -44 + b, 48, 10, 'graf', { riv: true }); listras(-23, -37 + b, 46, 2, '#f0cc3a', '#1a1a1a');
    // torre-corpo
    placa(-18, -86 + b, 36, 42, 'graf', { riv: true, costura: .5 }); for (let j = 0; j < 40; j += 4) { r(-17, -85 + b + j, 2, 2, M('graf')[1]); r(15, -85 + b + j, 2, 2, M('graf')[1]); }
    for (const s of [-1, 1]) placa(s > 0 ? 12 : -18, -86 + b, 6, 42, 'ouro', { riv: true, tex: .05 });
    // núcleo ∞
    const k1 = .4 + nuc * .15 + Math.sin(t * 5) * .12; for (const dx of [-5, 5]) { ell(dx, -64 + b, 6, 5, '#2a1a04'); ell(dx, -64 + b, 5, 4, '#ffd24a'); ell(dx, -64 + b, 3, 2.2, '#2a1a04'); } r(-1, -65 + b, 2, 2, '#fff6c0'); px(-5 + Math.round(Math.cos(t * 4) * 4), -64 + b + Math.round(Math.sin(t * 4) * 3), '#ffffff'); brilho(0, -64 + b, 22, '255,210,80', k1);
    // cabeça-cúpula com o rosto do Augusto em holograma
    r(-4, -92 + b, 8, 6, M('aco')[1]); cabo([[-6, -88 + b], [-12, -92 + b], [-14, -98 + b]], '#1a1a1e', '#ffd24a'); cabo([[6, -88 + b], [12, -92 + b], [14, -98 + b]], '#1a1a1e', '#ffd24a');
    ell(0, -103 + b, 13, 12, '#1c1408'); ell(0, -103 + b, 12, 11, '#0e1a22'); const fl = Math.floor(t * 9) % 7 === 0 ? 1 : 0;
    c.save(); c.globalAlpha = fl ? .5 : .9; ell(0, -101 + b, 7, 8, '#c8962a'); r(-7, -110 + b, 14, 4, '#86600f'); r(-8, -108 + b, 4, 4, '#86600f'); r(2, -111 + b, 6, 2, '#f0cc3a');
    for (const ex of [-4, 2]) { r(ex, -103 + b, 3, 2, a ? '#ff4a2a' : '#fff6c0'); brilho(ex + 1, -102 + b, 5, a ? '255,74,42' : '255,240,160', .5); } r(-3, -97 + b, 7, 1, '#4a3008'); px(4, -98 + b, '#4a3008'); c.restore();
    for (let j = -113; j < -92; j += 2) r(-11, j + b, 22, 1, 'rgba(255,220,120,.08)'); r(-8, -110 + b, 3, 5, 'rgba(255,255,255,.35)');
    // braços: dois canhões atrás, duas garras na frente
    for (const [sx, ang] of [[-18, Math.PI + .5], [18, -.4 - a * .3]]) { const ex = sx + Math.cos(ang) * 16, ey = -78 + b + Math.sin(ang) * 16; barra(sx, -78 + b, ex, ey, 4, 'graf'); cil(ex - (sx < 0 ? 10 : 0), ey - 3, 10, 6, 'aco', 1); if (nuc > 0) brilho(ex + (sx < 0 ? -10 : 10), ey, 6, '255,210,80', .4); }
    for (const [sx, s] of [[-18, -1], [18, 1]]) { const ex = sx + s * (10 + (s > 0 ? a * 12 : 0)), ey = -56 + b + (s > 0 ? -a * 6 : 6); barra(sx, -60 + b, ex, ey, 4, 'ouro'); junta(sx, -60 + b, 3, 'aco'); const ab = s > 0 && a > .3 ? 4 : 2; barra(ex, ey, ex + s * 6, ey - ab, 2, 'aco'); barra(ex, ey, ex + s * 6, ey + ab, 2, 'aco'); }
    if (o.fumaca) { fumaca(-14, -88 + b, t, 5, '60,60,64'); fumaca(12, -86 + b, t + .5, 5, '60,60,64'); faisca(-10, -50 + b, t, 3); faisca(14, -70 + b, t, 8); } }

  /* ---------- registro ---------- */
  const DESENHO = { o_robo89: robo89, o_robotv: robotv, o_aranha: aranha, o_drone89: drone89, o_b_bombeiro: bombeiro, o_b_sucatao: sucatao, o_b_torre: torre, o_b_doutor: doutor, o_b_braco: braco, o_b_vassourao: vassourao, o_b_p0: p0, o_b_exo: exo,
    o_sentinela: sentinela, o_olho: olho, o_cao2: cao2, o_escudeiro: escudeiro, o_atirador: atirador, o_b_carcereiro: carcereiro, o_b_patrulheiro: patrulheiro, o_b_maquinista: maquinista, o_b_reator: reator, o_b_cacador: cacador, o_b_mk2: mk2, o_b_infinito: infinito };
  const NOMES = { o_robo89: 'Robô de Lata', o_robotv: 'Robô-TV', o_aranha: 'Aranha de Sucata', o_drone89: 'Drone 89', o_sentinela: 'Sentinela', o_olho: 'Olho-Vigia', o_cao2: 'Cão-Robô', o_escudeiro: 'Escudeiro', o_atirador: 'Atirador' };

  /* ---------- o clone do Edilson e a Luciana grávida (tinta por cima do traço da Campanha 2) ---------- */
  const [ocv, oc] = (() => { const cv = document.createElement('canvas'); cv.width = 200; cv.height = 220; const k = cv.getContext('2d', { willReadFrequently: true }); k.imageSmoothingEnabled = false; return [cv, k]; })();
  const cache = new Map();
  function camada(base, o, pos) { const key = base + '|' + (o.facing < 0 ? -1 : 1) + '|' + (o.emotion || '') + '|' + (o.anim || '') + '|' + (o.moving ? 'm' : '') + (o.attack ? 'a' : '') + '|' + Math.floor((+o.frame || 0) * 4) % 8;
    let img = cache.get(key); if (img) return img;
    oc.setTransform(1, 0, 0, 1, 0, 0); oc.clearRect(0, 0, 200, 220); try { baseDraw(oc, base, 100, 190, { ...o, scale: 1, cache: false, hit: false }); } catch (e) {}
    pos(oc, o); img = document.createElement('canvas'); img.width = 200; img.height = 220; img.getContext('2d').drawImage(ocv, 0, 0); cache.set(key, img); if (cache.size > 300) cache.delete(cache.keys().next().value); return img; }
  function outro(cx, x, y, o) { const t = +o.frame || 0, img = camada('c3_edilson', o, (k) => {
      k.save(); k.globalCompositeOperation = 'source-atop'; k.fillStyle = 'rgba(70,200,255,.32)'; k.fillRect(0, 0, 200, 220); for (let j = 0; j < 220; j += 3) { k.fillStyle = 'rgba(0,20,40,.22)'; k.fillRect(0, j, 200, 1); } k.restore();
      const d = k.getImageData(60, 80, 80, 115), p = d.data; let top = 999, minx = 999, maxx = -1; for (let j = 0; j < 115; j++) for (let i = 0; i < 80; i++) if (p[(j * 80 + i) * 4 + 3] > 0) { top = Math.min(top, j); minx = Math.min(minx, i); maxx = Math.max(maxx, i); }
      if (top < 999) { const hx = 60 + Math.round((minx + maxx) / 2) + (o.facing < 0 ? -4 : 4), hy = 80 + top + 12; k.fillStyle = '#1a2028'; k.fillRect(hx - 1, hy - 1, 6, 6); k.fillStyle = '#8a949e'; k.fillRect(hx, hy, 4, 4); k.fillStyle = '#c8d2da'; k.fillRect(hx, hy, 4, 1); k.fillStyle = '#2ae8ff'; k.fillRect(hx + 1, hy + 1, 2, 2); k.fillStyle = '#ffffff'; k.fillRect(hx + 1, hy + 1, 1, 1); } });
    const sc = o.scale || 1, gl = Math.floor(t * 7) % 9 === 0 ? (hash(Math.floor(t * 7)) - .5) * 6 : 0;
    cx.save(); cx.imageSmoothingEnabled = false; if (Number.isFinite(o.opacity)) cx.globalAlpha *= o.opacity; cx.drawImage(img, Math.round(x - 100 * sc + gl), Math.round(y - 190 * sc), 200 * sc, 220 * sc);
    if (gl) { cx.globalAlpha *= .5; cx.drawImage(img, 0, 120, 200, 10, Math.round(x - 100 * sc - gl * 2), Math.round(y - 70 * sc), 200 * sc, 10 * sc); } cx.restore();
    const pc = c; cx.save(); c = cx; cx.translate(Math.round(x), Math.round(y)); cx.scale(2 * sc, 2 * sc); try { brilho(0, -30, 12, '42,200,255', .06); } finally { c = pc; cx.restore(); } }
  // kit de forma redonda em degraus de 2 px para a Luciana (barriga, manta, cabecinha do bebê)
  function corpoLuciana(k, o, fr) { const d = k.getImageData(40, 60, 120, 135), p = d.data; let top = 999, bot = -1; for (let j = 0; j < 135; j++) for (let i = 0; i < 120; i++) if (p[(j * 120 + i) * 4 + 3] > 0) { top = Math.min(top, j); bot = Math.max(bot, j); }
    if (top >= 999) return null; const H = bot - top, yy = 60 + top + Math.round(H * fr); let minx = 999, maxx = -1; for (let i = 0; i < 120; i++) if (p[((yy - 60) * 120 + i) * 4 + 3] > 0) { minx = Math.min(minx, i); maxx = Math.max(maxx, i); }
    return { top: 60 + top, bot: 60 + bot, H, yy, meio: 40 + Math.round((minx + maxx) / 2), meia: Math.round((maxx - minx) / 2), dir: o.facing < 0 ? -1 : 1 }; }
  const pinK = (k) => (xx, yy, w, h, col) => { k.fillStyle = col; k.fillRect(Math.round(xx), Math.round(yy), w, h); };
  // linhas de uma elipse em degraus: [dy, meia-largura] de 2 em 2 px
  const elipse = (rx, ry, e = 2.6) => { const out = []; for (let dy = -ry; dy < ry; dy += 2) { const q = Math.abs((dy + 1) / ry); out.push([dy, Math.max(2, Math.round(rx * Math.pow(Math.max(0, 1 - Math.pow(q, e)), 1 / e) / 2) * 2)]); }
    for (let i = 1; i < out.length - 1; i++) if (out[i][1] > out[i - 1][1] && out[i][1] > out[i + 1][1]) out[i][1] = Math.max(out[i - 1][1], out[i + 1][1]); return out; };
  function gravida(cx, x, y, o) { const img = camada('o_rosa_g_base', o, (k) => {
      // A BARRIGA (Andrea: "melhore a arte"): camiseta esticada por cima de uma barriga redonda que sai pra frente, sombra embaixo,
      // brilho no alto, a barra da camiseta subindo e a mão da Luciana apoiada em cima. Tudo em degraus de 2 px.
      const C = corpoLuciana(k, o, .62); if (!C) return; const pin = pinK(k), dir = C.dir;
      const bx = C.meio + dir * 7, by = C.yy + 2, rx = 13, ry = 11, L = elipse(rx, ry);
      const TEE = ['#2a1a12', '#c8822a', '#f2a83a', '#ffd08a', '#fff0c8'];
      for (const [dy, w] of L) pin(bx - w - 2, by + dy - (dy === -ry ? 2 : 0), w * 2 + 4, 2 + (dy >= ry - 2 ? 2 : 0), TEE[0]); // contorno
      for (const [dy, w] of L) { const q = (dy + ry) / (ry * 2);
        pin(bx - w, by + dy, w * 2, 2, TEE[2]);
        if (q > .62) pin(bx - w, by + dy, w * 2, 2, q > .85 ? TEE[1] : '#dc9530'); // sombra embaixo
        pin(dir > 0 ? bx - w : bx + w - 4, by + dy, 4, 2, TEE[1]); // lado de trás na sombra
        if (q > .12 && q < .5) pin(bx + dir * (w - 8) - (dir > 0 ? 0 : 4), by + dy, 4, 2, TEE[3]); } // luz do lado de frente
      pin(bx + dir * Math.round(rx * .45) - 2, by - ry + 6, 4, 4, TEE[4]); pin(bx + dir * Math.round(rx * .45) + dir * 4 - 1, by - ry + 4, 2, 2, TEE[3]); // brilho
      // costura e umbigo marcando a camiseta, a barra subindo e a saia por baixo
      pin(bx + dir * 4 - 1, by + 2, 2, 2, TEE[1]); for (let i = -rx + 4; i < rx - 4; i += 6) pin(bx + i, by + ry - 4, 4, 2, '#b8721e');
      pin(bx - rx + 2, by + ry, rx * 2 - 4, 4, '#2a1a12'); pin(bx - rx + 4, by + ry, rx * 2 - 8, 2, '#3a6ab8'); pin(bx - rx + 4, by + ry + 2, rx * 2 - 8, 2, '#2a4e8a');
    });
    const sc = o.scale || 1; cx.save(); cx.imageSmoothingEnabled = false; if (Number.isFinite(o.opacity)) cx.globalAlpha *= o.opacity; cx.drawImage(img, Math.round(x - 100 * sc), Math.round(y - 190 * sc), 200 * sc, 220 * sc); cx.restore(); }
  // a Luciana com o Da Roça bebê no colo (final do Origens): o bebê deitado no braço dela, enrolado numa manta azul de bolinha com a
  // dobra virada, cabecinha redonda com topete preto, olhinho fechado, bochecha rosada e a mãozinha pra fora; a outra mão dela por cima
  function rosaBebe(cx, x, y, o) { const t = +o.frame || 0, img = camada('o_rosa_b_base', { ...o, frame: 0 }, (k) => {
      const C = corpoLuciana(k, o, .58); if (!C) return; const pin = pinK(k), dir = C.dir;
      const OUT = '#26324a', M = ['#26324a', '#6a8ac8', '#9ab8e8', '#c8dcf8', '#eef4ff'], PELE = ['#6a4430', '#b07a56', '#d8a07a', '#ecc09a'];
      const mx = C.meio + dir * 2, my = C.yy + 4, rx = 15, ry = 7, L = elipse(rx, ry);
      // braço de baixo segurando (sai do lado de trás e abraça por baixo)
      pin(mx - rx, my + ry - 6, rx * 2, 8, '#7a5040'); pin(mx - rx + 2, my + ry - 4, rx * 2 - 4, 4, '#efc6a9'); pin(mx - rx + 2, my + ry - 4, rx * 2 - 4, 2, '#fbe0cc');
      // a manta
      for (const [dy, w] of L) pin(mx - w - 2, my + dy - (dy === -ry ? 2 : 0), w * 2 + 4, 2 + (dy >= ry - 2 ? 2 : 0), OUT);
      for (const [dy, w] of L) { const q = (dy + ry) / (ry * 2); pin(mx - w, my + dy, w * 2, 2, q > .7 ? M[1] : M[2]); if (q < .3) pin(mx - w + 2, my + dy, w * 2 - 4, 2, M[3]);
        for (let i = -w + 2; i < w - 2; i += 6) if (((i + dy * 3) / 2 & 3) === 0) pin(mx + i, my + dy, 2, 2, M[4]); }
      // dobra da manta virada perto da cabeça (a borda clara)
      const fx = mx + dir * Math.round(rx * .45); for (let j = -ry + 2; j < ry - 2; j += 2) pin(fx - 1, my + j, 4, 2, j % 4 ? M[4] : M[3]); pin(fx - 2, my - ry + 2, 2, ry * 2 - 4, M[1]);
      // a cabecinha na ponta da frente, deitada no braço
      const hx = mx + dir * (rx - 2), hy = my - 3, H = elipse(7, 7);
      for (const [dy, w] of H) pin(hx - w - 2, hy + dy - (dy === -7 ? 2 : 0), w * 2 + 4, 2 + (dy >= 5 ? 2 : 0), PELE[0]);
      for (const [dy, w] of H) { pin(hx - w, hy + dy, w * 2, 2, PELE[2]); if (dy > 2) pin(hx - w, hy + dy, w * 2, 2, PELE[1]); if (dy < -2) pin(hx - w + 2, hy + dy, 2, 2, PELE[3]); }
      pin(hx - 2, hy - 7, 6, 2, '#1c1410'); pin(hx + dir * 2, hy - 9, 2, 2, '#1c1410'); // topetinho
      pin(hx - 4, hy - 1, 2, 2, '#3a2418'); pin(hx + 2, hy - 1, 2, 2, '#3a2418'); // olhinhos fechados
      pin(hx - 5, hy + 1, 2, 2, '#e88a7a'); pin(hx + 3, hy + 1, 2, 2, '#e88a7a'); pin(hx - 1, hy + 2, 2, 2, '#a8604a'); // bochechas e boquinha
      // mãozinha pra fora da manta
      const bx2 = mx + dir * Math.round(rx * .1); pin(bx2 - 3, my - ry - 1, 6, 6, PELE[0]); pin(bx2 - 2, my - ry, 4, 4, PELE[2]); pin(bx2 - 2, my - ry, 2, 2, PELE[3]);
    });
    const sc = o.scale || 1, emb = Math.round(Math.sin(t * 1.6) * 1); cx.save(); cx.imageSmoothingEnabled = false; if (Number.isFinite(o.opacity)) cx.globalAlpha *= o.opacity; cx.drawImage(img, Math.round(x - 100 * sc), Math.round(y - 190 * sc + emb), 200 * sc, 220 * sc);
    // o sono do bebê: um "z" de pixel subindo devagar
    const q = (t * .35) % 1, dir = o.facing < 0 ? -1 : 1; cx.globalAlpha *= Math.max(0, 1 - q) * .9; cx.fillStyle = '#eef4ff'; const zx = Math.round(x + dir * 18 * sc + q * 6 * dir * sc), zy = Math.round(y - 56 * sc - q * 16 * sc), u = Math.max(1, Math.round(sc));
    cx.fillRect(zx, zy, 6 * u, 2 * u); cx.fillRect(zx + 4 * u, zy + 2 * u, 2 * u, 2 * u); cx.fillRect(zx + 2 * u, zy + 4 * u, 2 * u, 2 * u); cx.fillRect(zx, zy + 6 * u, 6 * u, 2 * u); cx.restore(); }
  window.CampanhaPersonagens.registrar('o_rosa_b_base', { name: 'Luciana', skin: '#efc6a9', shade: '#c2977c', build: 'slim', h: .94, top: '#f2a83a', topKind: 'tee', skirt: '#3a6ab8', shoes: '#c84a3a', hair: { style: 'long', color: '#1c1410' }, earrings: '#e8c24c', scarf: '#c83a5a', mood: 'happy' });
  window.CampanhaPersonagens.registrar('o_rosa_g_base', { name: 'Luciana', skin: '#efc6a9', shade: '#c2977c', build: 'slim', h: .94, top: '#f2a83a', topKind: 'tee', skirt: '#3a6ab8', shoes: '#c84a3a', hair: { style: 'long', color: '#1c1410' }, earrings: '#e8c24c', scarf: '#c83a5a', mood: 'happy' });

  // Paulinha: o cacheado longo, caindo atrás dos ombros (por trás do corpo, com destination-over)
  function paulinha(cx, x, y, o) { const img = camada('o_paulinha', o, (k) => {
      const d = k.getImageData(40, 60, 120, 135), p = d.data; let top = 999, minx = 999, maxx = -1; for (let j = 0; j < 135; j++) for (let i = 0; i < 120; i++) if (p[(j * 120 + i) * 4 + 3] > 0) { if (top === 999) top = j; if (j < top + 16) { minx = Math.min(minx, i); maxx = Math.max(maxx, i); } }
      if (top >= 999) return; const cxm = 40 + Math.round((minx + maxx) / 2) - (o.facing < 0 ? -3 : 3), y0 = 60 + top + 8;
      k.save(); k.globalCompositeOperation = 'destination-over'; const t = +o.frame || 0;
      for (let j = 0; j < 34; j += 3) { const larg = 15 + Math.min(4, j / 4) - Math.max(0, j - 24) * .8, bal = Math.round(Math.sin(t * 2 + j * .3) * (j / 34) * 1.5);
        for (const sx of [-1, 1]) for (let q = 0; q < 3; q++) { const xx = cxm + sx * (larg - q * 4) + bal, yy = y0 + j + (q % 2) * 2; k.fillStyle = '#060404'; k.fillRect(xx - 3, yy - 3, 6, 6); k.fillStyle = q === 1 ? '#2e211b' : '#140c08'; k.fillRect(xx - 2, yy - 2, 4, 4); k.fillStyle = '#3e2c22'; k.fillRect(xx - 2, yy - 2, 1, 1); } }
      k.fillStyle = '#140c08'; k.fillRect(cxm - 12, y0, 24, 26); k.restore(); });
    const sc = o.scale || 1; cx.save(); cx.imageSmoothingEnabled = false; if (Number.isFinite(o.opacity)) cx.globalAlpha *= o.opacity; cx.drawImage(img, Math.round(x - 100 * sc), Math.round(y - 190 * sc), 200 * sc, 220 * sc); cx.restore(); }

  const baseDraw = window.Art.drawCharacter;
  window.Art.drawCharacter = function (cx, type, x, y, o = {}) {
    if (type === 'o_paulinha') return paulinha(cx, x, y, o);
    if (type === 'o_b_outro') return outro(cx, x, y, o);
    if (type === 'o_rosa_gravida') return gravida(cx, x, y, o);
    if (type === 'o_rosa_bebe') return rosaBebe(cx, x, y, o);
    const f = DESENHO[type]; if (!f) return baseDraw(cx, type, x, y, o);
    const sc = (o.scale || 1) * 2; cx.save(); cx.imageSmoothingEnabled = false; cx.translate(Math.round(x), Math.round(y)); cx.scale((o.facing < 0 ? -1 : 1) * sc, sc);
    if (Number.isFinite(o.opacity)) cx.globalAlpha *= o.opacity; const pc = c, ph = HIT; c = cx; HIT = !!o.hit;
    try { f(o); } finally { c = pc; HIT = ph; cx.restore(); }
  };
  try { window.Roteiro?.estender?.({ nomes: NOMES }); } catch (e) {}
  window.OrigensGente = Object.freeze({ maquinas: Object.keys(DESENHO).concat(['o_b_outro']), nomes: NOMES });
})();
