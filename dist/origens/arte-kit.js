/* Da Roça Origens · KIT DE ARTE DAS LUTAS (padrão visual da campanha 1, skill arte-padrao-c1).
   Só arte: arenas, golpes, avisos, impactos, palco, drama e luz. O sistema de luta liga depois.
   - Tudo desenhado num canvas baixo de 480x270 (chão em y = 220) e ampliado 2x sem filtro: uma densidade de pixel só.
   - Nada de arc/ellipse/stroke/degradê na forma: retângulos, fileiras (ell), faixas e pontilhado.
   - Degradê liso só em luz somada (lighter), e mesmo assim em anéis de degrau.
   - Efeitos andam em quadros de degrau: Q(t, 12). Objeto que gira anda em 90°.
   Expõe window.OrigensArte (kit) com o registro de arenas (ARENAS) e golpes (GOLPES). */
(() => {
  'use strict';
  if (window.OrigensArte) return;
  const LW = 480, LH = 270, CH = 220, AW = 760, TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const hsh = (a, b = 0, s = 0) => { const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
  const Q = (t, fps = 12) => Math.floor(t * fps);
  const lite = () => !!window.Graphics?.isLite?.();
  const calmo = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  const hx = (h) => { if (h[0] === 'r') { const v = h.match(/[\d.]+/g).map(Number); return [v[0], v[1], v[2]]; } h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; };
  const css = (r, g, b, a) => (a == null ? `rgb(${r | 0},${g | 0},${b | 0})` : `rgba(${r | 0},${g | 0},${b | 0},${(+a).toFixed(3)})`);
  const mix = (a, b, k) => { const A = typeof a === 'string' ? hx(a) : a.map((v) => v * 255), B = typeof b === 'string' ? hx(b) : b.map((v) => v * 255); return css(A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k); };
  const f2c = (v, a) => css(v[0] * 255, v[1] * 255, v[2] * 255, a);
  const rgba = (h, a) => { const v = hx(h); return css(v[0], v[1], v[2], a); };

  /* ---------------------------------------------------------------- traço */
  let c = null;
  const usar = (ctx) => { const p = c; c = ctx; return p; };
  const R = (x, y, w, h, col) => { if (w <= 0 || h <= 0) return; c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const P = (x, y, col) => R(x, y, 1, 1, col);
  const A_ = (a, fn) => { if (a <= 0) return; const g = c.globalAlpha; c.globalAlpha = g * clamp(a, 0, 1); fn(); c.globalAlpha = g; };
  const SOMA = (fn) => { c.save(); c.globalCompositeOperation = 'lighter'; fn(); c.restore(); };
  // elipse em fileiras de 1 px (o ell() do hd-maps)
  function ell(cx, cy, rx, ry, col) { if (rx <= 0 || ry <= 0) return; c.fillStyle = col; c.beginPath(); const X = Math.round(cx), Y = Math.round(cy);
    for (let j = -Math.ceil(ry); j < ry; j++) { const v = (j + .5) / ry; if (v * v > 1) continue; const w = Math.round(rx * Math.sqrt(1 - v * v)); if (w > 0) c.rect(X - w, Y + j, w * 2, 1); } c.fill(); }
  // anel em degrau (contorno de elipse em fileiras)
  function anel(cx, cy, rx, ry, esp, col) { if (rx <= 1 || ry <= 1) return; c.fillStyle = col; c.beginPath(); const X = Math.round(cx), Y = Math.round(cy), ri = Math.max(0, rx - esp), rj = Math.max(0, ry - esp);
    for (let j = -Math.ceil(ry); j < ry; j++) { const v = (j + .5) / ry; if (v * v > 1) continue; const w = Math.round(rx * Math.sqrt(1 - v * v)); const vi = (j + .5) / Math.max(.1, rj); const wi = vi * vi < 1 ? Math.round(ri * Math.sqrt(1 - vi * vi)) : 0;
      if (wi <= 0) c.rect(X - w, Y + j, w * 2, 1); else { c.rect(X - w, Y + j, w - wi, 1); c.rect(X + wi, Y + j, w - wi, 1); } } c.fill(); }
  // linha de blocos
  function lin(x0, y0, x1, y1, col, s = 1) { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / s)); for (let i = 0; i <= n; i++) R(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, s, s, col); }
  // degradê em faixas (vertical)
  function faixas(x, y, w, h, a, b, n = 12) { for (let i = 0; i < n; i++) { const y0 = y + Math.floor(h * i / n), y1 = y + Math.floor(h * (i + 1) / n); R(x, y0, w, y1 - y0, mix(a, b, i / (n - 1))); } }
  // troca de cor em pontilhado Bayer 4x4
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y, w, h, col, k, passo = 1) { if (k <= 0) return; c.fillStyle = col; c.beginPath(); for (let j = 0; j < h; j += passo) for (let i = 0; i < w; i += passo) if (BAY[((j / passo) & 3) * 4 + ((i / passo) & 3)] < k * 16) c.rect(Math.round(x + i), Math.round(y + j), passo, passo); c.fill(); }
  function ruido(x, y, w, h, cores, dens = .08, sem = 0, passo = 1) { for (let j = 0; j < h; j += passo) for (let i = 0; i < w; i += passo) { const q = hsh(x + i, y + j, sem); if (q < dens) R(x + i, y + j, passo, passo, cores[Math.floor(q / dens * cores.length) % cores.length]); } }

  /* ---------------------------------------------------------------- materiais (sempre: luz em cima, sombra embaixo, textura) */
  // paleta de 4 tons: [sombra, corpo, luz, brilho]; contorno escuro colorido em pal[4] ou derivado
  function bloco(x, y, w, h, p, o = {}) { x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); if (w <= 0 || h <= 0) return;
    if (o.contorno !== false) R(x - 1, y - 1, w + 2, h + 2, o.ink || p[4] || mix(p[0], '#000000', .55));
    R(x, y, w, h, p[1]); R(x, y, w, 1, p[2]); if (h > 3) R(x, y + h - 1, w, 1, p[0]); if (o.lado !== false && w > 3) R(x + w - 1, y + 1, 1, h - 1, p[0]);
    if (o.tex !== false) ruido(x + 1, y + 1, w - 2, h - 2, [p[0], p[2]], o.tex || .06, x * 7 + y);
    if (o.brilho) P(x + 1, y + 1, p[3]);
    if (o.riv) for (const [a, b] of [[2, 2], [w - 3, 2], [2, h - 3], [w - 3, h - 3]]) { P(x + a, y + b, p[3]); P(x + a, y + b + 1, p[0]); } }
  function tijolos(x, y, w, h, p, tw = 12, th = 5, sem = 0) { R(x, y, w, h, p[0]); for (let r = 0, yy = y; yy < y + h; r++, yy += th) for (let xx = x - (r % 2) * (tw >> 1); xx < x + w; xx += tw) { const x0 = Math.max(x, xx), x1 = Math.min(x + w, xx + tw - 1), q = hsh(xx, yy, sem); if (x1 <= x0) continue;
    R(x0, yy, x1 - x0, th - 1, q < .2 ? mix(p[1], p[0], .35) : q > .85 ? mix(p[1], p[2], .4) : p[1]); R(x0, yy, x1 - x0, 1, p[2]); if (q > .93) P(x0 + 2, yy + 2, p[3]); } }
  function reboco(x, y, w, h, p, sem = 0) { R(x, y, w, h, p[1]); ruido(x, y, w, h, [p[0], p[2]], .05, sem); for (let i = 0; i < w * h / 2600; i++) { let rx = x + hsh(i, sem) * w, ry = y + hsh(sem, i) * h; for (let k = 0; k < 9; k++) { P(rx, ry, p[0]); rx += hsh(i, k, sem) > .5 ? 1 : 0; ry += 1; } }
    for (let i = 0; i < w * h / 5000; i++) { const mx = x + hsh(i * 3, sem) * w, my = y + hsh(sem, i * 3) * h; dither(mx, my, 10 + hsh(i) * 14, 6 + hsh(i, 2) * 8, p[0], .25); } }
  function azulejo(x, y, w, h, p, t = 10, sem = 0) { R(x, y, w, h, p[0]); for (let yy = y; yy < y + h; yy += t) for (let xx = x; xx < x + w; xx += t) { const q = hsh(xx, yy, sem); R(xx, yy, t - 1, t - 1, q < .06 ? p[0] : p[1]); R(xx, yy, t - 1, 1, p[2]); if (q > .93) P(xx + 2, yy + 2, p[3]); if (q < .025) R(xx + t - 4, yy + t - 4, 3, 3, mix(p[0], '#000', .3)); } }
  function tabuas(x, y, w, h, p, tw = 3, sem = 0) { for (let yy = y, r = 0; yy < y + h; yy += tw, r++) { R(x, yy, w, tw, r % 2 ? p[1] : mix(p[1], p[0], .2)); R(x, yy, w, 1, p[2]); for (let xx = x + hsh(r, sem) * 40; xx < x + w; xx += 30 + hsh(r, xx) * 30) R(xx, yy, 1, tw, p[0]); } ruido(x, y, w, h, [p[0]], .03, sem); }
  function chapa(x, y, w, h, p, o = {}) { bloco(x, y, w, h, p, { tex: .04, ...o }); if (o.ondas) for (let i = x + 2; i < x + w - 1; i += 4) { R(i, y + 1, 1, h - 2, p[2]); R(i + 2, y + 1, 1, h - 2, p[0]); } }
  // oclusão de contato: faixa escura na base do objeto
  function ao(x, y, w, a = .35, h = 6) { for (let i = 0; i < h; i++) A_(a * (1 - i / h), () => R(x - i, y - i - 1, w + i * 2, 1, '#0a0806')); }
  function chaoBase(y0, p, tipo = 'terra', sem = 0) { const h = LH - y0, LW = c.canvas.width; faixas(0, y0, LW, h, p[1], p[0], 6); R(0, y0, LW, 1, p[2]);
    if (tipo === 'lajota') for (let yy = y0 + 4, k = 0; yy < LH; yy += 6 + k * 2, k++) { R(0, yy, LW, 1, p[0]); for (let xx = (k % 2) * 12; xx < LW; xx += 24 + k * 6) R(xx, yy - 5 - k * 2, 1, 5 + k * 2, p[0]); }
    if (tipo === 'tabua') tabuas(0, y0 + 2, LW, h - 2, p, 4, sem);
    if (tipo === 'terra') { ruido(0, y0 + 1, LW, h - 1, [p[0], p[2], p[3]], .07, sem); for (let i = 0; i < 40; i++) { const x = hsh(i, sem) * LW, y = y0 + 3 + hsh(sem, i) * (h - 4); R(x, y, 3, 2, p[0]); P(x, y, p[2]); } }
    if (tipo === 'concreto') { ruido(0, y0 + 1, LW, h - 1, [p[0], p[2]], .05, sem); for (let xx = 0; xx < LW; xx += 64) R(xx, y0 + 1, 1, h, p[0]); }
  }

  /* ---------------------------------------------------------------- fonte 3x5 */
  const FONTE = { A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100', Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010', Z: '111001010100111', 0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110', 4: '101101111001001', 5: '111100110001110', 6: '011100110101010', 7: '111001010010010', 8: '010101010101010', 9: '010101011001110', '·': '000000010000000', '-': '000000111000000', '!': '010010010000010', '.': '000000000000010', ':': '000010000010000', '?': '110001010000010', '"': '101101000000000', '+': '000010111010000', '/': '001001010100100', ',': '000000000010100', "'": '010010000000000', 'ª': '010101011000111', '%': '101001010100101', '∞': '000111101111000', '#': '101111101111101', '(': '010100100100010', ')': '010001001001010', '=': '000111000111000' };
  const SEM = { 'Á': 'A', 'À': 'A', 'Â': 'A', 'Ã': 'A', 'É': 'E', 'Ê': 'E', 'Í': 'I', 'Ó': 'O', 'Ô': 'O', 'Õ': 'O', 'Ú': 'U', 'Ç': 'C', 'º': 'O' };
  const largTxt = (s, p = 1) => String(s).length * 4 * p - p;
  function txt(s, x, y, p, col, al = 'c', sombra) { s = String(s).toUpperCase(); const w = largTxt(s, p); let cx = Math.round(al === 'c' ? x - w / 2 : al === 'd' ? x - w : x);
    if (sombra) { const pc = cx; for (const ch of s) { const g = FONTE[SEM[ch] || ch]; if (g) for (let i = 0; i < 15; i++) if (g[i] === '1') R(cx + (i % 3) * p + p, y + Math.floor(i / 3) * p + p, p, p, sombra); cx += 4 * p; } cx = pc; }
    for (const ch of s) { const g = FONTE[SEM[ch] || ch]; if (g) for (let i = 0; i < 15; i++) if (g[i] === '1') R(cx + (i % 3) * p, y + Math.floor(i / 3) * p, p, p, col); cx += 4 * p; } return w; }
  // letreiro: placa com moldura, texto e parafusos
  function placaTxt(s, x, y, p, pal, cor, o = {}) { const w = largTxt(s, p) + 8, h = 5 * p + 6; bloco(x - w / 2, y, w, h, pal, { riv: o.riv !== false, tex: .03 }); txt(s, x, y + 3, p, cor, 'c', o.sombra || pal[0]); return [w, h]; }

  /* ---------------------------------------------------------------- cache de camadas */
  const CACHE = new Map();
  function camada(chave, w, h, fn) { let cv = CACHE.get(chave); if (cv) return cv; cv = document.createElement('canvas'); cv.width = w; cv.height = h; const k = cv.getContext('2d'); k.imageSmoothingEnabled = false; const p = usar(k); try { fn(w, h); } catch (e) { console.warn('[origens-arte] camada', chave, e); } finally { usar(p); }
    CACHE.set(chave, cv); if (CACHE.size > 48) CACHE.delete(CACHE.keys().next().value); return cv; }
  // desenha uma camada larga com parallax (cam em pixels baixos)
  const ox = (par, cam) => Math.round((LW - AW) / 2 - cam * par); // deslocamento de uma camada larga na tela
  function paralaxe(img, cam, par, y = 0) { const x = Math.round((LW - img.width) / 2 - cam * par); c.drawImage(img, x, y); }

  /* ---------------------------------------------------------------- céu, névoa, sol/lua, nuvens, estrelas */
  const dia = () => window.DayTime?.state?.() || { h: 14, top: [.25, .56, .88], bot: [.75, .88, .96], amb: [1, 1, 1], sun: [1, .97, .86], night: 0, sunT: .6, moonT: null };
  function ceu(s, t, o = {}) { const h = o.h || CH; faixas(0, 0, LW, h, f2c(s.top), f2c(s.bot), 16);
    if (s.night > .2) for (let i = 0; i < 70; i++) { const x = hsh(i, 1) * LW, y = hsh(i, 2) * h * .7, tw = Math.sin(t * (1 + hsh(i)) * 2 + i) > .6; A_(s.night * (tw ? 1 : .55), () => { P(x, y, i % 9 === 0 ? '#ffe8c0' : '#e8f0ff'); if (i % 13 === 0 && tw) { P(x - 1, y, '#8898d0'); P(x + 1, y, '#8898d0'); } }); }
    const sol = s.sunT != null && s.sunT > 0 && s.sunT < 1, lua = !sol && s.moonT != null;
    if (sol || lua) { const k = sol ? s.sunT : s.moonT, x = 40 + k * (LW - 80), y = 26 + Math.pow(Math.abs(k - .5) * 2, 2) * (h * .55); const cor = f2c(s.sun);
      if (sol) { for (let r = 30; r >= 12; r -= 6) A_(.08, () => ell(x, y, r, r, cor)); ell(x, y, 10, 10, cor); ell(x - 2, y - 2, 7, 7, '#fffbe8'); }
      else { for (let r = 24; r >= 12; r -= 6) A_(.06, () => ell(x, y, r, r, '#b8c8ff')); ell(x, y, 9, 9, '#e8ecf8'); ell(x + 3, y - 1, 7, 8, f2c(s.top)); for (const [a, b] of [[-4, 2], [-2, -3], [-5, -1]]) P(x + a, y + b, '#b8bfd8'); } }
    if (o.nuvens !== false) for (let i = 0; i < 5; i++) { const w = 40 + hsh(i, 7) * 50, x = ((hsh(i, 3) * 900 + t * (2 + i)) % (LW + w * 2)) - w, y = 18 + hsh(i, 4) * h * .35;
      const base = mix(f2c(s.bot), '#ffffff', .4 - s.night * .3), som = mix(f2c(s.top), f2c(s.bot), .6);
      A_(.85 - s.night * .45, () => { for (let k = 0; k < 4; k++) ell(x + k * w / 5, y - (k % 2) * 4, w / 4, 6 + (k % 2) * 3, base); R(x - 2, y + 4, w * .8, 3, som); }); } }
  function nevoa(y, h, col, a) { for (let i = 0; i < 6; i++) A_(a * (1 - i / 6), () => R(0, y - i * h / 6, LW, h / 6, col)); for (let i = 0; i < 6; i++) A_(a * (1 - i / 6) * .6, () => R(0, y + i * h / 6, LW, h / 6, col)); }

  /* ---------------------------------------------------------------- vida pronta */
  const FOGO = ['#5a0e04', '#c8300e', '#f0701a', '#ffc040', '#fff4c0'];
  function chama(x, base, w, h, t, sem = 0, pal = FOGO) { const f = Q(t, 12); for (let i = 0; i < w; i += 2) { const q = i / w, alt = h * Math.sin(q * Math.PI) * (.55 + .45 * hsh(i, f, sem)); if (alt < 2) continue;
      const x0 = x - w / 2 + i; R(x0, base - alt, 2, alt, pal[1]); R(x0, base - alt * .72, 2, alt * .72, pal[2]); R(x0, base - alt * .42, 2, alt * .42, pal[3]); if (alt > h * .55 && hsh(i, f + 1, sem) > .6) R(x0, base - alt - 4, 2, 2, pal[2]); }
    R(x - w * .18, base - h * .2, w * .36, h * .2, pal[4]); }
  function fumaca(x, y, t, n = 5, cor = '#5a5658', sobe = 40, sem = 0) { for (let i = 0; i < n; i++) { const q = (t * .25 + i / n + hsh(sem, i)) % 1, r = 3 + q * 9; A_(.55 * (1 - q), () => { ell(x + Math.sin(i * 2.3 + t) * 4 + q * 10, y - q * sobe, r, r * .8, cor); ell(x + q * 10 - r * .3, y - q * sobe - r * .3, r * .5, r * .4, mix(cor, '#ffffff', .25)); }); } }
  function faisca(x, y, t, sem = 0, cor = '#fff6a0', n = 4) { const f = Q(t, 14); if ((f + sem) % 3) return; let xx = x, yy = y; for (let i = 0; i < n; i++) { const nx = xx + (hsh(i, f, sem) - .5) * 8, ny = yy + (hsh(f, i, sem) - .3) * 6; lin(xx, yy, nx, ny, cor); xx = nx; yy = ny; } P(x, y, '#ffffff'); }
  function raio(x0, y0, x1, y1, sem, cor, larg = 1, desvio = 10) { const n = Math.max(3, Math.round(Math.hypot(x1 - x0, y1 - y0) / 8)); let px = x0, py = y0; for (let i = 1; i <= n; i++) { const k = i / n, ox = i < n ? (hsh(sem, i) - .5) * desvio : 0, oy = i < n ? (hsh(i, sem) - .5) * desvio * .5 : 0, nx = x0 + (x1 - x0) * k + ox, ny = y0 + (y1 - y0) * k + oy; lin(px, py, nx, ny, cor, larg); px = nx; py = ny; } }
  function chuva(t, dens, vento = -.3, cor = 'rgba(170,190,220,.55)') { const n = lite() ? dens >> 1 : dens; for (let i = 0; i < n; i++) { const x = (hsh(i, 1) * 560 + t * 60 * vento * 4) % 560 - 40, y = (hsh(i, 2) * 300 + t * 380) % 300 - 20; lin(x, y, x + vento * 6, y + 7, cor); if (y > CH - 6 && y < CH && i % 3 === 0) { P(x - 1, CH - 1, cor); P(x + 1, CH - 2, cor); } } }
  function passaro(x, y, t, cor = '#2a2a30', sem = 0) { const f = Q(t + sem, 8) % 4; R(x - 1, y, 3, 1, cor); if (f < 2) { P(x - 2, y - 1, cor); P(x + 2, y - 1, cor); P(x - 3, y - 2, cor); P(x + 3, y - 2, cor); } else { P(x - 2, y + 1, cor); P(x + 2, y + 1, cor); } }
  function vagalume(x, y, t, sem, cor = '#e8ff8a') { const on = Math.sin(t * 3 + sem * 5) > .2; if (!on) return; P(x, y, cor); A_(.35, () => { P(x - 1, y, cor); P(x + 1, y, cor); P(x, y - 1, cor); P(x, y + 1, cor); }); }
  function gente(x, y, t, sem, o = {}) { // pessoinha de fundo (3 a 5 px de largura), mexe a cabeça e os braços
    const pele = o.pele || ['#c68a5e', '#8a5a3a', '#e0b090', '#5a3a24'][Math.floor(hsh(sem, 3) * 4)], roupa = o.roupa || ['#c83a2a', '#3a6ab8', '#e8c020', '#5a9a4a', '#e8e0cc', '#8a4ab8'][Math.floor(hsh(sem, 5) * 6)], ag = o.agita || 0;
    const b = Math.round(Math.sin(t * (2 + ag * 8) + sem) * (ag ? 1.5 : .5)); R(x - 2, y - 8 + b, 5, 6, roupa); R(x - 2, y - 8 + b, 5, 1, mix(roupa, '#ffffff', .3)); R(x - 1, y - 12 + b, 3, 4, pele); R(x - 1, y - 12 + b, 3, 1, o.cabelo || '#1c140c');
    if (ag && Math.sin(t * 9 + sem * 3) > 0) { R(x - 3, y - 14 + b, 1, 5, pele); R(x + 3, y - 14 + b, 1, 5, pele); } else { R(x - 3, y - 7 + b, 1, 4, roupa); R(x + 3, y - 7 + b, 1, 4, roupa); }
    if (!o.sentado) { R(x - 2, y - 2 + b, 2, 2, '#2a2a30'); R(x + 1, y - 2 + b, 2, 2, '#2a2a30'); } }
  function arvore(x, base, alt, t, pal, sem = 0, toque = 0) { const sw = Math.sin(t * 1.4 + sem) * 1.5 + toque * Math.sin(t * 30) * 2; R(x - 2, base - alt * .5, 4, alt * .5, pal[0]); R(x - 1, base - alt * .5, 1, alt * .5, pal[3] || pal[2]);
    for (let k = 0; k < 5; k++) { const ox = (hsh(k, sem) - .5) * alt * .5 + sw * (k / 5), oy = -alt * .5 - hsh(sem, k) * alt * .4, r = alt * (.18 + hsh(k, 2, sem) * .1); ell(x + ox, base + oy, r + 1, r * .8 + 1, pal[0]); ell(x + ox, base + oy, r, r * .8, pal[1]); ell(x + ox - r * .25, base + oy - r * .3, r * .5, r * .35, pal[2]); } }

  /* ---------------------------------------------------------------- luz (canvas de luz somado com lighter) */
  // poça/halo em anéis de degrau
  function halo(x, y, r, col, a = .4, ach = 1) { for (let k = 4; k >= 1; k--) A_(a / 4, () => ell(x, y, r * k / 4, r * k / 4 * ach, col)); }
  // feixe em fileiras de 2 px com poeira dentro
  function feixe(x, y, wTopo, wBase, alt, col, a, t, incl = 0, poeira = true) { for (let j = 0; j < alt; j += 2) { const k = j / alt, w = wTopo + (wBase - wTopo) * k; A_(a * (1 - k * .55), () => R(x - w / 2 + incl * j, y + j, w, 2, col)); }
    if (poeira && !lite()) for (let i = 0; i < 10; i++) { const k = (hsh(i, 9) + t * .05 * (1 + hsh(i))) % 1, w = wTopo + (wBase - wTopo) * k; A_(a * 1.4 * (1 - k), () => P(x - w / 2 + hsh(i, 4) * w + incl * k * alt, y + k * alt, '#ffffff')); } }
  function neonFalha(t, sem, taxa = .07) { const f = Q(t, 10); return hsh(Math.floor(f / 3), sem) < taxa ? (f % 2 ? .1 : .6) : 1; }

  /* ---------------------------------------------------------------- golpes: aviso, carga, saída, rastro */
  // chão rachando na largura exata, piscando 45 a 80%, faíscas subindo
  function avisoChao(x0, x1, t, prog, cor) { const f = Q(t, 12), a = (f % 2 ? .45 : .8) * (.5 + prog * .5); A_(a, () => { for (let x = Math.round(x0); x < x1; x += 5) { R(x, CH - 1, 4, 2, cor); if (hsh(x, 1) > .6) R(x + 1, CH - 3, 2, 1, cor); } });
    A_(a * .8, () => { for (let x = Math.round(x0) + 3; x < x1; x += 11) { let yy = CH; for (let k = 0; k < 3; k++) { P(x + (hsh(x, k) > .5 ? 1 : -1) * k, yy + 1 + k, mix(cor, '#000', .4)); } } });
    const n = lite() ? 2 : 5; for (let i = 0; i < n; i++) { const q = (t * 1.6 + i / n) % 1, x = x0 + hsh(i, f >> 2) * (x1 - x0); A_((1 - q) * prog, () => R(x, CH - 2 - q * 18, 1, 2, '#ffffff')); } }
  // coluna: fiapos de energia subindo na largura, brilho em lente no chão, faísca em cruz na altura máxima
  function avisoFiapos(x, w, alt, t, prog, cor) { const n = lite() ? 3 : 7; for (let i = 0; i < n; i++) { const q = (t * 1.2 + i / n) % 1, xx = x - w / 2 + hsh(i, 3) * w, yy = CH - q * alt * (.4 + prog * .6); A_((1 - q) * (.3 + prog * .7), () => { R(xx, yy, 1, 4, cor); P(xx, yy - 1, '#ffffff'); }); }
    SOMA(() => { A_(.25 + prog * .35, () => { ell(x, CH, w / 2 + 2, 3, cor); ell(x, CH, w / 4, 2, '#ffffff'); }); });
    const ty = CH - alt, s = 2 + Math.round(prog * 3); if (Q(t, 12) % 2) A_(.5 + prog * .5, () => { R(x - s, ty, s * 2 + 1, 1, cor); R(x, ty - s, 1, s * 2 + 1, cor); P(x, ty, '#ffffff'); }); }
  // sombra do que vai cair (cresce)
  function avisoSombra(x, w, prog, col = '#000000') { A_(.18 + prog * .32, () => ell(x, CH + 1, w / 2 * (.35 + prog * .65), 2.5, col)); A_(.12, () => ell(x, CH + 1, w / 2 + 2, 3, col)); }
  // mira de chão em degrau
  function avisoMira(x, y, t, prog, cor) { const r = Math.round(14 - prog * 7), on = Q(t, 12) % 2 || prog > .7; if (!on) return; R(x - r, y, r - 2, 1, cor); R(x + 3, y, r - 2, 1, cor); R(x, y - r, 1, r - 2, cor); R(x, y + 3, 1, r - 2, cor); anel(x, y, r, r * .5, 1, cor); P(x, y, '#ffffff'); }
  // linha de mira pontilhada (laser): fina e falhando
  function avisoLinha(x0, y, x1, t, prog, cor) { const f = Q(t, 14); for (let x = Math.min(x0, x1); x < Math.max(x0, x1); x += 3) if ((x + f) % 6 < 3 || prog > .75) A_(.35 + prog * .5, () => P(x, y, cor)); }
  // carga na mão: anel que fecha, bolinha e estrela antes de soltar
  function carga(x, y, prog, cor, t) { const r = Math.round(12 * (1 - prog)) + 2; A_(.4 + prog * .5, () => anel(x, y, r, r, 1, cor)); ell(x, y, 1 + prog * 3, 1 + prog * 3, cor); P(x, y, '#ffffff');
    const n = lite() ? 3 : 6; for (let i = 0; i < n; i++) { const a = i / n * TAU + t * 3, d = 16 * (1 - ((t * 2 + i / n) % 1)); P(x + Math.cos(a) * d, y + Math.sin(a) * d, cor); }
    if (prog > .85 && Q(t, 12) % 2) { R(x - 5, y, 11, 1, '#ffffff'); R(x, y - 5, 1, 11, '#ffffff'); } }
  /* ---------------------------------------------------------------- impactos (Impactos.bate da C1 em pixel baixo) */
  const IMP = [], PEC = [];
  function bate(x, y, o = {}) { const forca = clamp(o.forca || 1, 1, 3), tema = o.tema || TEMA.metal, tipo = o.tipo || 'chao', larg = o.largura || 0;
    if (IMP.length >= (lite() ? 8 : 12)) IMP.shift(); IMP.push({ x, y, t: 0, forca, tema, tipo, larg, sem: Math.random() * 99 });
    const n = (lite() ? 3 : 6) + forca * (lite() ? 1 : 3); for (let i = 0; i < n; i++) { if (PEC.length >= (lite() ? 60 : 160)) PEC.shift(); const a = -Math.PI / 2 + (Math.random() - .5) * (tipo === 'ar' ? TAU : 2.6), v = 40 + Math.random() * 70 * forca;
      PEC.push({ x: x + (Math.random() - .5) * larg, y: y - 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, vida: .5 + Math.random() * .5, rot: 0, tipo: i % 3 === 2 ? 'faisca' : i % 4 === 3 ? 'poeira' : 'caco', tema, sem: i }); }
    return { tremor: tipo === 'jogador' ? 6 + 1.5 * forca : tipo === 'chao' ? 1.5 + 2 * forca + (larg > 60 ? 1.5 : 0) : forca, pausa: tipo === 'jogador' && forca >= 2 ? .035 + .015 * forca : tipo === 'chao' && forca >= 3 ? .045 : 0, flash: tipo === 'jogador' ? tema.cor : null }; }
  function impactosPasso(dt) { for (const e of IMP) e.t += dt; while (IMP.length && IMP[0].t > .5) IMP.shift();
    for (const p of PEC) { p.t += dt; p.vy += 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.y > CH + 2 && p.tipo !== 'poeira') { p.y = CH + 2; p.vy *= -.35; p.vx *= .6; } if (p.tipo === 'poeira') { p.vy -= 300 * dt; p.vx *= .92; } p.rot += dt * 12; }
    for (let i = PEC.length - 1; i >= 0; i--) if (PEC[i].t > PEC[i].vida) PEC.splice(i, 1); }
  function impactosDesenha() { for (const e of IMP) { const k = e.t / .5, f = Q(e.t, 14), T = e.tema, F = e.forca;
      if (f < 3) { const s = 6 + F * 3 - f; SOMA(() => { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, L = (i % 2 ? s * .55 : s); lin(e.x, e.y, e.x + Math.cos(a) * L, e.y + Math.sin(a) * L, i % 2 ? T.clara : '#ffffff', 1); } ell(e.x, e.y, 3, 3, '#ffffff'); }); }
      const r = 6 + k * (18 + F * 10 + e.larg * .3); A_(1 - k, () => anel(e.x, e.y, r, e.tipo === 'ar' ? r : r * .3, 1, T.clara));
      if (e.tipo === 'jogador' && f < 4) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3, d = 10 + f * 3; R(e.x + Math.cos(a) * d, e.y + Math.sin(a) * d * .8, 2, 1, '#ffffff'); }
      if (F >= 2 && e.tipo !== 'ar') A_(1 - k * .7, () => { for (let i = 0; i < 4 + F; i++) { let xx = e.x, yy = CH; const d = i % 2 ? 1 : -1; for (let s = 0; s < 6 + F * 2; s++) { xx += d * (1 + hsh(i, s, e.sem) * 2); yy += hsh(s, i, e.sem) > .6 ? 1 : 0; P(xx, Math.min(LH - 1, yy), s < 3 ? T.clara : T.escura); } } });
      if (F >= 3 && k < .5) SOMA(() => A_(.6 * (1 - k * 2), () => { R(e.x - 4, 0, 8, e.y, T.cor); R(e.x - 1, 0, 2, e.y, '#ffffff'); })); }
    for (const p of PEC) { const a = 1 - p.t / p.vida, T = p.tema;
      if (p.tipo === 'faisca') A_(a, () => { R(p.x, p.y, 1, 2, T.clara); P(p.x, p.y, '#ffffff'); });
      else if (p.tipo === 'poeira') A_(a * .6, () => ell(p.x, p.y, 2 + p.t * 6, 1.5 + p.t * 4, T.poeira || '#9a8a78'));
      else A_(Math.min(1, a * 2), () => { const k = Math.floor(p.rot / (Math.PI / 2)) % 4; c.save(); c.translate(Math.round(p.x), Math.round(p.y)); c.rotate(k * Math.PI / 2); (T.peca || pecaPadrao)(T, p.sem); c.restore(); }); } }
  function pecaPadrao(T, s) { R(-1, -1, 3, 2, T.escura); R(-1, -1, 2, 1, T.cor); if (s % 2) P(0, 0, T.clara); }
  // temas de cacos: cor, clara, escura, poeira, peça
  const TEMA = {
    metal: { cor: '#8a949e', clara: '#e8f0f8', escura: '#2a3038', poeira: '#8a8a86', peca: (T, s) => { R(-2, -1, 4, 2, T.escura); R(-2, -1, 3, 1, T.cor); if (s % 3 === 0) { R(-1, -2, 1, 4, T.escura); } } },
    ouro: { cor: '#f0c048', clara: '#fff6c0', escura: '#8a5a14', poeira: '#c8a060', peca: (T, s) => { R(-1, -1, 3, 3, T.escura); R(-1, -1, 2, 2, T.cor); P(-1, -1, T.clara); } },
    fogo: { cor: '#ff8a1a', clara: '#ffe08a', escura: '#a8300e', poeira: '#4a3a34', peca: (T, s) => { R(-1, -1, 2, 2, s % 2 ? T.cor : T.clara); P(0, -2, T.escura); } },
    oleo: { cor: '#3a2a1a', clara: '#8a7a5a', escura: '#120c06', poeira: '#3a3430', peca: (T) => { R(-1, -1, 3, 2, T.escura); P(-1, -1, T.clara); } },
    ferrugem: { cor: '#b0622a', clara: '#e09a50', escura: '#3a1a0a', poeira: '#8a6a4a', peca: (T, s) => { R(-2, -1, 4, 3, T.escura); R(-2, -1, 3, 2, T.cor); if (s % 2) P(1, 0, T.clara); } },
    raio: { cor: '#5ac8ff', clara: '#e8fcff', escura: '#1a4a7a', poeira: '#4a5a6a', peca: (T, s) => { P(0, 0, T.clara); P(s % 2 ? 1 : -1, 1, T.cor); P(0, 2, T.cor); } },
    vidro: { cor: '#9ae8d8', clara: '#ffffff', escura: '#3a7a6a', poeira: '#a8c8b8', peca: (T, s) => { R(-1, -1, 2, 3, T.cor); P(-1, -1, T.clara); } },
    remedio: { cor: '#5ae8a8', clara: '#e8fff4', escura: '#1a6a4a', poeira: '#8ac8a8', peca: (T, s) => { R(-1, -1, 3, 2, s % 2 ? '#ffffff' : T.cor); } },
    polvora: { cor: '#c8a020', clara: '#fff0a0', escura: '#3a3020', poeira: '#6a6a5a', peca: (T, s) => { R(-1, -1, 2, 3, T.cor); P(-1, -1, T.clara); P(0, 1, T.escura); } },
    praga: { cor: '#8a5ac8', clara: '#e0c8ff', escura: '#2a1440', poeira: '#6a4a8a', peca: (T, s) => { R(-1, -1, 2, 2, T.cor); P(0, -2, T.clara); } },
    cartao: { cor: '#e8dcb0', clara: '#ffffff', escura: '#8a7a50', poeira: '#a8a090', peca: (T, s) => { R(-2, -1, 4, 3, T.cor); P(-1, 0, T.escura); P(1, 0, T.escura); } },
    madeira: { cor: '#925e2e', clara: '#c89860', escura: '#3a2010', poeira: '#8a6a4a', peca: (T, s) => { R(-2, 0, 5, 1, T.cor); P(-2, 0, T.clara); } },
    terra: { cor: '#8a6a3a', clara: '#c8a878', escura: '#3a2a14', poeira: '#a08a6a' },
    tv: { cor: '#5ae88a', clara: '#e8ffe8', escura: '#0c2418', poeira: '#6a786a', peca: (T, s) => { R(-1, -1, 3, 2, s % 2 ? '#d8e0d8' : '#6a786a'); } },
    pano: { cor: '#c83a2a', clara: '#ffd8c8', escura: '#5a1410', poeira: '#6a5a54', peca: (T, s) => { R(-2, -1, 4, 2, ['#c83a2a', '#3a6ab8', '#e8c020', '#e8e0cc'][s % 4]); } }
  };

  /* ---------------------------------------------------------------- palco (BossArena da C1 em pixel baixo) */
  function palco(t, cor, fz, o = {}) { const n = lite() ? 1 : 2;
    SOMA(() => { for (let i = 0; i < n + 1; i++) { const lado = i === 0 ? -1 : i === 1 ? 1 : 0, ox = lado ? 240 + lado * 220 : 240, alvo = 240 + Math.sin(t * (.5 + i * .17) + i * 2) * 150, col = i === 2 ? '#ffffff' : cor;
      for (let j = 0; j < CH; j += 3) { const k = j / CH, x = ox + (alvo - ox) * k, w = 4 + k * 38; A_((.05 + .05 * (1 - k)) * (o.holofote ?? 1) * (fz >= 3 && hsh(Q(t, 8), i) < .15 ? .2 : 1), () => R(x - w / 2, j, w, 3, col)); } }
      A_(.13, () => { for (let j = 0; j < 6; j++) R(0, CH - 4 + j * 2, LW, 2, cor); }); A_(.09, () => ell(240 + Math.sin(t * .5) * 150, CH + 2, 30, 4, '#ffffff')); });
    // vinheta em faixas (desligada na luta no lugar do vilão: a Andrea não quer o fim da arena escurecido)
    if (o.vinheta === false) return;
    const v = .42 + (fz - 1) * .08; for (let i = 0; i < 8; i++) { const a = v * (1 - i / 8) * .5; A_(a, () => { R(0, i * 3, LW, 3, '#06040a'); R(0, LH - (i + 1) * 3, LW, 3, '#06040a'); R(i * 3, 0, 3, LH, '#06040a'); R(LW - (i + 1) * 3, 0, 3, LH, '#06040a'); }); } }

  /* ---------------------------------------------------------------- drama (placas da C1) */
  function placaDrama(t0, l1, l2, cor, t) { // CHEFE · NÍVEL N + nome, entra da esquerda e bate
    const k = clamp((t - .18) / .2, 0, 1), sai = clamp((t - 2.25) / .4, 0, 1), x = Math.round(-200 + k * 440 + sai * 520), y = 96;
    const pop = t < .5 ? 1 + Math.sin(clamp((t - .36) / .14, 0, 1) * Math.PI) * .1 : 1;
    const w = Math.max(largTxt(l2, 2), largTxt(l1, 1)) + 24; c.save(); c.translate(x, y); c.scale(pop, pop);
    R(-w / 2 - 2, -14, w + 4, 34, '#14211d'); R(-w / 2, -12, w, 30, '#1e2e28'); R(-w / 2, -12, w, 2, cor); R(-w / 2, 16, w, 2, mix(cor, '#000', .4)); txt(l1, 0, -8, 1, '#fff6d8'); txt(l2, 0, 1, 2, cor, 'c', '#14211d'); c.restore(); }
  function faixasCinema(k) { const h = Math.round(23 * clamp(k, 0, 1)); R(0, 0, LW, h, '#050505'); R(0, LH - h, LW, h, '#050505'); }
  function anelEpico(x, y, k, cor) { for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, d = (1 - Math.pow(1 - k, 2.2)) * 90; A_(1 - k, () => R(x + Math.cos(a) * d - 1, y + Math.sin(a) * d * .7 + k * 14 - 1, 3, 3, i % 2 ? cor : '#fff6d8')); } }

  /* ---------------------------------------------------------------- registro */
  const ARENAS = {}, GOLPES = {}, INIMIGOS = {};
  function arena(id, def) { ARENAS[id] = def; return def; }
  function golpes(id, lista) { GOLPES[id] = (GOLPES[id] || []).concat(lista); }
  function inimigo(id, def) { INIMIGOS[id] = def; }

  window.OrigensArte = {
    LW, LH, CH, AW, TAU, clamp, hsh, Q, lite, calmo, mix, rgba, f2c, hx, css,
    usar, get c() { return c; }, R, P, A_, SOMA, ell, anel, lin, faixas, dither, ruido,
    bloco, tijolos, reboco, azulejo, tabuas, chapa, ao, chaoBase, txt, largTxt, placaTxt,
    camada, paralaxe, ox, CACHE, dia, ceu, nevoa, FOGO, chama, fumaca, faisca, raio, chuva, passaro, vagalume, gente, arvore,
    halo, feixe, neonFalha, avisoChao, avisoFiapos, avisoSombra, avisoMira, avisoLinha, carga, bate, impactosPasso, impactosDesenha, IMP, PEC, TEMA,
    palco, placaDrama, faixasCinema, anelEpico, ARENAS, GOLPES, INIMIGOS, arena, golpes, inimigo
  };
})();
