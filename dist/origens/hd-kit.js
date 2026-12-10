/* Da Roça Origens · CENÁRIOS NO PADRÃO DO AÇUDE DA C1 (pedido da Andrea, 2026-12-10).
   Kit comum dos cenários novos (origens/hd-a.js e origens/hd-b.js). Entra ANTES de origens/cenarios.js:
   cada cena registra em window.OrigensHD[id] = { draw, lights, plat, frente, vida } e o cena() de cenarios.js
   troca o desenho antigo por este (a posição das plataformas, dos NPCs e dos objetos continua a mesma).

   Como o açude (lugares-c1.js + lugares-fundos.js):
   - arte 482x270 ampliada 2x, chão em y=220; tudo em retângulo inteiro (pixel), nada de círculo liso;
   - várias camadas com parallax (longe .08-.15, meio .3-.45, perto .6-.8, cena 1.0), desenhadas UMA vez e guardadas;
   - cor natural: a hora do dia escurece tudo sozinha (HdMaps multiplica pelo ambiente), e o que acende
     (janela, lâmpada, neon, fogo) vai em lights(), que soma luz por cima;
   - árvores vivas do HdMaps (balançam no vento e soltam folha quando o herói passa), capim que balança,
     bicho, fumaça, água com reflexo, plataformas desenhadas no estilo de cada lugar e um primeiro plano. */
(() => {
  'use strict';
  if (window.OrigensHDKit) return;
  const HK = window.HdMaps?.kit; if (!HK) return;
  const LW = 482, LH = 270, W = 2400, CHAO = 220, TAU = Math.PI * 2;
  const R = (c, x, y, w, h, cor) => { c.fillStyle = cor; c.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const mk = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; return [cv, c]; };
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const toHex = (a) => '#' + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, k) => { const A = hex(a), B = hex(b); return toHex(A.map((v, i) => v + (B[i] - v) * k)); };
  const sh = (a, k) => toHex(hex(a).map((v) => v * k)); // escurece (<1) ou clareia (>1)
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const pick = (arr, i) => arr[((i % arr.length) + arr.length) % arr.length];
  // disco em degraus (pixel), sem arco liso
  const disco = (c, x, y, r, cor) => { c.fillStyle = cor; for (let yy = -r; yy <= r; yy++) { const w = Math.round(Math.sqrt(Math.max(0, r * r - yy * yy))); c.fillRect(Math.round(x - w), Math.round(y + yy), w * 2 + 1, 1); } };
  const oval = (c, x, y, rx, ry, cor) => { c.fillStyle = cor; rx = Math.max(.5, rx); ry = Math.max(.5, ry); for (let j = -Math.ceil(ry); j < ry; j++) { const v = (j + .5) / ry; if (v * v > 1) continue; const w = Math.round(rx * Math.sqrt(1 - v * v)); c.fillRect(Math.round(x - w), Math.round(y + j), w * 2, 1); } };
  const linha = (c, x0, y0, x1, y1, cor, e = 1) => { const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); c.fillStyle = cor; for (let i = 0; i <= n; i++) c.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), e, e); };
  const fio = (c, x0, y0, x1, y1, sag, cor) => { let px = x0, py = y0; for (let i = 1; i <= 14; i++) { const u = i / 14, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * sag; linha(c, px, py, x, y, cor); px = x; py = y; } };
  const ruido = (c, x, y, w, h, cores, dens = .08, sd = 0) => { const n = Math.floor(w * h * dens); for (let i = 0; i < n; i++) R(c, x + Math.floor(hash(i * 1.7 + sd) * w), y + Math.floor(hash(i * 2.3 + sd + 9) * h), 1, 1, cores[i % cores.length]); };
  const degrade = (c, x, y, w, h, a, b, passos = 10) => { for (let i = 0; i < passos; i++) { const y0 = Math.round(y + h * i / passos), y1 = Math.round(y + h * (i + 1) / passos); R(c, x, y0, w, y1 - y0, mix(a, b, i / (passos - 1))); if (i) for (let xx = x + (i % 2); xx < x + w; xx += 3) R(c, xx, y0 - 1, 1, 1, mix(a, b, i / (passos - 1))); } };
  // brilho somado (para lights e fogo): anéis em degrau, alpha baixa
  // brilho de luz igual ao farmLights da C1: gradiente radial somado (suave) e, na camada de luz, ilumina o herói (lightAdd)
  const brilho = (c, x, y, r, rgb, a = .4) => { if (a <= .01 || r < 1) return; c.save(); c.globalCompositeOperation = 'lighter'; const gr = c.createRadialGradient(x, y, 1, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a.toFixed(3)})`); gr.addColorStop(.35, `rgba(${rgb},${(a * .45).toFixed(3)})`); gr.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = gr; c.fillRect(Math.round(x - r), Math.round(y - r), Math.round(r * 2), Math.round(r * 2)); c.restore(); if (c.canvas.width === LW && c.canvas.height === LH && r > 20) { try { HK.lightAdd(x, y, Math.min(1, a * 1.4), r); } catch (e) {} } };
  // fumaça subindo em blocos
  const fumaca = (c, x, y, t, n, alt, cor, a = .5) => { for (let i = 0; i < n; i++) { const u = (t * .25 + i / n) % 1, r = 2 + u * 6, ox = Math.sin(t * .8 + i * 1.7) * 3 + u * 10; c.globalAlpha = a * (1 - u); disco(c, x + ox, y - u * alt, Math.round(r), cor); } c.globalAlpha = 1; };

  // ---------- camadas guardadas ----------
  const CACHE = {};
  const camada = (chave, w, h, build) => CACHE[chave] || (CACHE[chave] = (() => { const [cv, c] = mk(w, h); try { build(c, w, h); } catch (e) { window.__origensHDErro = e; } return cv; })());
  // largura que a camada precisa para o parallax k (a câmera anda de 0 a W-LW)
  const larg = (k) => Math.ceil(LW + (W - LW) * k) + 4;
  const por = (c, cv, camL, k, y = 0) => { const sx = Math.max(0, Math.min(cv.width - LW, Math.round(camL * k))); c.drawImage(cv, sx, 0, LW, cv.height, 0, y, LW, cv.height); };
  const noite = (s) => cl(((s?.night) || 0 - .12) * 1.4);
  const visivel = (sx, m = 60) => sx > -m && sx < LW + m;
  // repete fn em x de mundo (arte) a cada passo, só o que aparece
  const cada = (camL, passo, ini, m, fn, k = 1) => { const c0 = camL * k, a = Math.floor((c0 - ini - m) / passo); for (let i = Math.max(0, a); i < 9999; i++) { const wx = ini + i * passo; if (wx > W + m) break; const sx = wx - c0; if (sx > LW + m) break; if (sx > -m) fn(sx, i, wx); } };

  // ---------- natureza ----------
  // morros de pixel com pontilhado e roças (camada longe), estilo serra do açude
  function serra(c, w, base, cor, alt, sd, o = {}) {
    let prev = base - alt * .5; const pts = [];
    for (let x = 0; x <= w; x += 2) { const h = alt * (.5 + .3 * Math.sin(x * .011 + sd) + .2 * Math.sin(x * .029 + sd * 2.3) + .08 * Math.sin(x * .07 + sd)); const y = Math.round(base - h); pts.push(y); prev = y; }
    pts.forEach((y, i) => { const x = i * 2; R(c, x, y, 2, LH - y, cor); R(c, x, y, 2, 1, sh(cor, 1.18)); });
    if (o.rocha) pts.forEach((y, i) => { if (hash(i + sd) > .9) R(c, i * 2, y + 2 + hash(i * 3) * 10, 3, 2, sh(cor, .82)); });
    if (o.pontos) for (let i = 0; i < w * 2; i++) { const x = hash(i * 1.3 + sd) * w, idx = Math.floor(x / 2), y = pts[idx] + 3 + hash(i * 2.1 + sd) * (base - pts[idx]); if (y < base) R(c, x, y, 1, 1, i % 2 ? sh(cor, .88) : sh(cor, 1.1)); }
    return pts;
  }
  // roças em faixas no morro (cacau, pasto, capim seco)
  function rocas(c, pts, base, cores, sd) {
    for (let k = 0; k < pts.length * 2 / 70; k++) { const x0 = Math.floor(hash(k + sd) * pts.length * 2), w = 30 + hash(k * 3 + sd) * 50, cor = pick(cores, k); for (let x = x0; x < x0 + w; x += 2) { const i = Math.floor(x / 2); if (i >= pts.length) break; const y = pts[i] + 4; for (let yy = y; yy < Math.min(base, y + 18 + hash(k) * 10); yy += 3) R(c, x, yy, 2, 2, (yy + x) % 6 ? cor : sh(cor, .85)); } }
  }
  // fileira de copas distantes (blocos), sem círculo liso
  function matinha(c, w, base, cores, sd, alt = 14) {
    for (let x = -10; x < w + 10; x += 5) { const h = alt * (.6 + hash(x * .7 + sd) * .6), cor = pick(cores, Math.floor(hash(x + sd) * 9)); oval(c, x, base - h * .6, 6 + hash(x + 3) * 4, h * .6, cor); R(c, x - 2, base - h * .9, 3, 2, sh(cor, 1.15)); }
    R(c, 0, base - 2, w, LH - base + 2, sh(cores[0], .9));
  }
  // tufo de capim que balança (vento) — desenhado ao vivo, barato
  function capim(c, x, y, h, cor, t, sd, vento = 1) { const lean = Math.round((Math.sin(t * 1.6 + sd * .7) * 1.3 + Math.sin(t * 3.1 + sd) * .5) * vento); R(c, x, y - Math.round(h * .5), 1, Math.round(h * .5), cor); R(c, x + Math.round(lean * .5), y - h, 1, Math.round(h * .5), sh(cor, 1.15)); R(c, x + 2, y - Math.round(h * .4), 1, Math.round(h * .4), sh(cor, .9)); R(c, x + 2 + lean, y - Math.round(h * .8), 1, Math.round(h * .4), cor); }
  // árvore do HdMaps (viva: balança e reage ao herói). kind 1 = coqueiro, 0 = árvore de copa
  const arvore = (c, x, base, s, kind, t, seed) => { try { HK.tree(c, x, base, s, kind, t, seed); } catch (e) {} };
  // galinha ciscando / passarinho / borboleta / vaga-lume
  function galinha(c, x, y, t, sd, cor = '#f2efe6') { const bica = Math.sin(t * 5 + sd) > .55 ? 2 : 0, pe = Math.floor(t * 6 + sd) % 2; R(c, x - 4, y - 6, 8, 5, cor); R(c, x - 5, y - 5, 2, 3, sh(cor, .85)); R(c, x + 3, y - 8 + bica, 3, 3, cor); R(c, x + 4, y - 9 + bica, 2, 1, '#d8322a'); R(c, x + 6, y - 7 + bica, 1, 1, '#e8a030'); R(c, x - 1, y - 1, 1, 1 + pe, '#e8a030'); R(c, x + 1, y - 1, 1, 2 - pe, '#e8a030'); }
  function passaros(c, t, camL, n, sd, y0 = 30, y1 = 90, cor = '#2a2a30') { for (let i = 0; i < n; i++) { const x = ((hash(i + sd) * 700 + t * (10 + hash(i * 3) * 8) - camL * .2) % 560 + 560) % 560 - 40, y = y0 + hash(i * 7 + sd) * (y1 - y0) + Math.sin(t * 1.3 + i) * 4, asa = Math.floor(t * 6 + i) % 2; R(c, x, y, 1, 1, cor); R(c, x - 2, y - asa, 2, 1, cor); R(c, x + 1, y - asa, 2, 1, cor); } }
  function vagalumes(c, t, n, sd, y0 = 120, y1 = 214, a = 1) { for (let i = 0; i < n; i++) { const x = (hash(i + sd) * LW + Math.sin(t * .5 + i) * 18 + LW) % LW, y = y0 + hash(i * 5 + sd) * (y1 - y0) + Math.sin(t * .9 + i * 2) * 6, liga = Math.sin(t * 2.3 + i * 1.7) > .1; if (liga) { c.globalAlpha = a; R(c, x, y, 1, 1, '#f8ffa0'); c.globalAlpha = a * .35; R(c, x - 1, y - 1, 3, 3, '#d8ff6a'); c.globalAlpha = 1; } } }
  function borboletas(c, t, n, sd) { for (let i = 0; i < n; i++) { const x = (hash(i + sd) * 600 + t * 9) % 520 - 20, y = 150 + Math.sin(t * 1.7 + i) * 18 + hash(i * 3) * 30, cor = pick(['#f2c94c', '#ffffff', '#f2a8c8', '#8ad8ff'], i); R(c, x, y, 2, 1, cor); R(c, x + (Math.sin(t * 18 + i) > 0 ? 1 : -1), y - 1, 1, 1, cor); } }
  function poeiraAr(c, t, n, sd, y0 = 40, y1 = 210, cor = 'rgba(255,240,200,.55)') { for (let i = 0; i < n; i++) { const x = (hash(i + sd) * LW + t * (3 + hash(i * 3 + sd) * 5)) % LW, y = y0 + ((hash(i * 7 + sd) * (y1 - y0) + Math.sin(t * .7 + i) * 6) % (y1 - y0)); R(c, x, y, 1, 1, cor); } }

  // ---------- chão (camada k=1, guardada) ----------
  // tipos: terra (trilha batida), seca (terra rachada), asfalto (rua + calçada), cimento, piso (azulejo), metal (chapa xadrez), cais (tábuas), grama
  function chao(c, tipo, sd = 0, o = {}) {
    const y0 = 212, w = c.canvas.width;
    if (tipo === 'terra' || tipo === 'seca') {
      const base = tipo === 'seca' ? '#b08a5a' : '#8a6a46', esc = sh(base, .82), cla = sh(base, 1.14);
      R(c, 0, y0, w, LH - y0, base); ruido(c, 0, y0, w, LH - y0, [esc, cla, sh(base, .92), sh(base, 1.05)], .22, sd);
      // trilha batida mais clara no meio
      for (let x = 0; x < w; x += 2) { const y = 230 + Math.round(Math.sin(x * .013 + sd) * 4 + Math.sin(x * .041) * 2); R(c, x, y, 2, 9 + Math.round(Math.sin(x * .02) * 2), mix(base, '#c8a878', .35)); }
      // pegadas, pedrinhas com luz e sombra, raízes, folhas secas
      for (let i = 0; i < w / 9; i++) { const x = hash(i + sd) * w, y = 216 + hash(i * 3 + sd) * 50, q = hash(i * 7); if (q < .45) { R(c, x, y, 3, 2, '#8a8478'); R(c, x, y, 2, 1, '#c8c2b4'); R(c, x + 1, y + 2, 3, 1, 'rgba(0,0,0,.25)'); } else if (q < .6) { R(c, x, y, 2, 1, sh(base, .7)); R(c, x + 3, y + 1, 2, 1, sh(base, .7)); } else if (q < .72) { R(c, x, y, 3, 1, pick(['#c9a24a', '#a86a2a', '#7a8a3a'], i)); } else if (q < .78) linha(c, x, y, x + 8 + hash(i) * 10, y + 2, '#5a3a20'); }
      if (tipo === 'seca') for (let i = 0; i < w / 26; i++) { let x = hash(i * 5 + sd) * w, y = 222 + hash(i * 9 + sd) * 40; for (let k = 0; k < 6; k++) { const nx = x + 3 + hash(i + k) * 5, ny = y + (hash(i * 2 + k) - .5) * 5; linha(c, x, y, nx, ny, '#6a4a2a'); x = nx; y = ny; } }
      // mais vida no chão (como o açude): tufos, plantinhas com flor, pegada de boi, formigueiro, sabugo, folha caída e, na seca, caveira de boi
      for (let i = 0; i < w / 14; i++) { const x = Math.round(hash(i * 2.9 + sd + 50) * w), y = 222 + Math.round(hash(i * 4.1 + sd) * 44), q = hash(i * 6.7 + sd);
        if (q < .3) { const cor = tipo === 'seca' ? pick(['#a8a04a', '#c8b060', '#8a8a3a'], i) : pick(['#4a8a3a', '#5aa048', '#3a7a30'], i); for (let k = 0; k < 4; k++) { R(c, x + k * 2 - 3, y - 2 - (k % 2) * 2 - (k === 1 ? 2 : 0), 1, 3 + (k % 2) * 2 + (k === 1 ? 2 : 0), k % 2 ? sh(cor, 1.15) : cor); } R(c, x - 4, y + 1, 9, 1, 'rgba(0,0,0,.18)'); }
        else if (q < .38) { R(c, x, y - 4, 1, 4, '#4a7a30'); R(c, x - 1, y - 6, 3, 2, pick(['#f2c94c', '#f2a8c8', '#ffffff', '#e86a5a'], i)); R(c, x, y - 6, 1, 1, '#fff6c8'); R(c, x + 1, y - 2, 2, 1, '#5a9a40'); }
        else if (q < .46) { oval(c, x, y, 2, 1, sh(base, .66)); oval(c, x + 4, y + 1, 2, 1, sh(base, .66)); oval(c, x + 9, y - 1, 2, 1, sh(base, .66)); oval(c, x + 13, y, 2, 1, sh(base, .66)); }
        else if (q < .5) { oval(c, x, y, 5, 2, sh(base, .76)); R(c, x - 1, y - 2, 3, 2, sh(base, .62)); R(c, x, y - 2, 1, 1, '#2a1a10'); for (let k = 0; k < 9; k++) R(c, x - 14 + k * 3 + Math.round(Math.sin(k) * 1), y + 2 + (k % 2), 1, 1, '#2a1a10'); }
        else if (q < .54) { R(c, x, y, 6, 2, '#d8b848'); R(c, x, y, 6, 1, '#f0d870'); R(c, x + 6, y, 1, 2, '#a88a3a'); }
        else if (q < .6) { R(c, x, y, 4, 2, pick(['#a8783a', '#c89a4a', '#8a5a2a'], i)); R(c, x + 1, y - 1, 2, 1, pick(['#c89a4a', '#d8b060'], i)); R(c, x + 3, y + 2, 1, 1, '#5a3a20'); }
        else if (q < .64 && tipo === 'seca' && i % 5 === 0) { R(c, x - 5, y - 4, 10, 5, '#e8e2d0'); R(c, x - 5, y - 4, 10, 1, '#fffaf0'); R(c, x - 3, y - 2, 2, 2, '#3a2a1a'); R(c, x + 1, y - 2, 2, 2, '#3a2a1a'); R(c, x - 2, y + 1, 4, 2, '#d8d0bc'); R(c, x - 9, y - 6, 4, 2, '#e8e2d0'); R(c, x + 5, y - 6, 4, 2, '#e8e2d0'); R(c, x - 10, y - 8, 2, 2, '#d8d0bc'); R(c, x + 8, y - 8, 2, 2, '#d8d0bc'); R(c, x - 5, y + 1, 10, 1, 'rgba(0,0,0,.25)'); } }
      // profundidade: a beira de baixo um pouco mais escura, em pontilhado
      for (let y = 254; y < LH; y++) for (let x = (y % 2); x < w; x += 2) if (hash(x * .37 + y * 3.1) < (y - 254) / 16 * .5) R(c, x, y, 1, 1, sh(base, .7));
      // beirada de capim no topo do chão
      for (let x = 0; x < w; x += 2) { const h = 1 + Math.round(hash(x * .5 + sd) * 3); R(c, x, y0 - h + 2, 2, h, tipo === 'seca' ? pick(['#a8a04a', '#8a8a3a', '#c8b060'], x) : pick(['#4a8a3a', '#5aa048', '#3a7a30'], x)); }
      R(c, 0, y0 + 2, w, 1, 'rgba(0,0,0,.18)');
      return;
    }
    if (tipo === 'grama') { R(c, 0, y0, w, LH - y0, '#5a8a3a'); ruido(c, 0, y0, w, LH - y0, ['#4a7a30', '#6a9a44', '#3a6a2a', '#7aaa4a'], .3, sd); for (let i = 0; i < w / 8; i++) { const x = hash(i + sd) * w, y = 216 + hash(i * 3) * 50; if (hash(i * 5) > .8) { R(c, x, y, 2, 2, pick(['#f2c94c', '#ffffff', '#f2a8c8'], i)); } } return; }
    if (tipo === 'asfalto') {
      const cal = o.calcada || '#b8b0a2'; R(c, 0, y0, w, 12, cal); for (let x = 0; x < w; x += 12) { R(c, x, y0, 1, 12, sh(cal, .8)); R(c, x + 1, y0, 11, 1, sh(cal, 1.12)); } ruido(c, 0, y0, w, 12, [sh(cal, .9), sh(cal, 1.06)], .12, sd);
      R(c, 0, y0 + 12, w, 3, '#8a8478'); R(c, 0, y0 + 12, w, 1, '#d8d2c6'); // meio-fio
      R(c, 0, y0 + 15, w, LH - y0 - 15, '#3a3a40'); ruido(c, 0, y0 + 15, w, LH - y0 - 15, ['#34343a', '#45454c', '#2e2e34', '#505058'], .2, sd);
      for (let x = 10; x < w; x += 40) R(c, x, 250, 20, 2, '#d8c870'); // faixa
      for (let i = 0; i < w / 60; i++) { const x = hash(i * 3 + sd) * w; linha(c, x, 232 + hash(i) * 20, x + 14, 236 + hash(i * 2) * 20, '#26262a'); if (hash(i * 7) > .7) oval(c, x + 20, 262, 10, 2, 'rgba(20,20,26,.5)'); }
      return;
    }
    if (tipo === 'cimento') { const b = o.cor || '#9a968c'; R(c, 0, y0, w, LH - y0, b); ruido(c, 0, y0, w, LH - y0, [sh(b, .9), sh(b, 1.07), sh(b, .84)], .16, sd); for (let x = 0; x < w; x += 64) { R(c, x, y0, 1, LH - y0, sh(b, .72)); } R(c, 0, 240, w, 1, sh(b, .78)); for (let i = 0; i < w / 50; i++) { const x = hash(i + sd) * w; if (hash(i * 3) > .5) oval(c, x, 232 + hash(i * 2) * 26, 8 + hash(i) * 12, 2 + hash(i * 5) * 2, o.mancha || 'rgba(40,36,30,.35)'); else { let xx = x, yy = 216 + hash(i * 9) * 40; for (let k = 0; k < 5; k++) { const nx = xx + 3 + hash(i + k) * 6, ny = yy + (hash(i * 2 + k) - .5) * 4; linha(c, xx, yy, nx, ny, sh(b, .7)); xx = nx; yy = ny; } } } R(c, 0, y0, w, 1, sh(b, 1.2)); return; }
    if (tipo === 'piso') { const a = o.a || '#d8d4c8', b = o.b || '#b8b4a8'; for (let y = y0; y < LH; y += 8) for (let x = 0; x < w; x += 16) { const k = ((x / 16) + (y - y0) / 8) % 2; R(c, x, y, 16, 8, k ? a : b); R(c, x, y, 16, 1, sh(k ? a : b, 1.1)); R(c, x, y, 1, 8, sh(k ? a : b, .86)); } for (let y = y0; y < y0 + 30; y += 3) R(c, 0, y, w, 1, `rgba(255,255,255,${(.12 - (y - y0) * .004).toFixed(3)})`); for (let x = 0; x < w; x += 2) R(c, x, y0, 2, 2, sh(b, .6)); return; }
    if (tipo === 'metal') { const b = o.cor || '#5a6068'; R(c, 0, y0, w, LH - y0, b); for (let y = y0 + 2; y < LH; y += 6) for (let x = (y / 6) % 2 ? 3 : 0; x < w; x += 6) { R(c, x, y, 2, 1, sh(b, 1.3)); R(c, x + 1, y + 1, 2, 1, sh(b, .7)); } for (let x = 0; x < w; x += 48) { R(c, x, y0, 1, LH - y0, sh(b, .55)); R(c, x + 3, y0 + 3, 1, 1, sh(b, 1.5)); R(c, x + 3, LH - 4, 1, 1, sh(b, 1.5)); } R(c, 0, y0, w, 2, sh(b, 1.35)); if (o.faixa) for (let x = 0; x < w; x += 8) R(c, x, y0 + 4, 4, 3, Math.floor(x / 8) % 2 ? '#1a1a1a' : '#e8b818'); ruido(c, 0, y0, w, LH - y0, ['rgba(120,70,30,.35)', 'rgba(0,0,0,.2)'], .05, sd); return; }
    if (tipo === 'cais') { for (let y = y0; y < LH; y += 5) { const b = pick(['#8a6440', '#7a5634', '#946c46'], y); R(c, 0, y, w, 5, b); R(c, 0, y, w, 1, sh(b, 1.2)); R(c, 0, y + 4, w, 1, sh(b, .62)); for (let x = (y * 7) % 40; x < w; x += 40 + (y % 3) * 7) { R(c, x, y, 1, 5, sh(b, .55)); R(c, x + 3, y + 2, 1, 1, '#2a2420'); } } ruido(c, 0, y0, w, LH - y0, ['rgba(0,0,0,.15)', 'rgba(255,240,200,.12)'], .08, sd); return; }
  }
  // frente: tufos e coisas na borda de baixo, por cima do herói (só na faixa de baixo, nunca tapa o personagem)
  function frenteCapim(c, t, camL, cores, sd, dens = 1) { cada(camL, 9, 0, 20, (sx, i) => { if (hash(i + sd) > .55 * dens) return; const h = 6 + Math.floor(hash(i * 3 + sd) * 9); for (let k = 0; k < 3; k++) capim(c, sx + k * 2, LH + 2, h - k * 2, pick(cores, i + k), t, i + k); }, 1.25); }

  // ---------- plataformas por lugar (coordenadas do MUNDO, 1:1; blocos de 2 px para ficar pixel) ----------
  const B = (c, x, y, w, h, cor) => R(c, Math.round(x / 2) * 2, Math.round(y / 2) * 2, Math.max(2, Math.round(w / 2) * 2), Math.max(2, Math.round(h / 2) * 2), cor);
  const PLAT = {
    // tábuas pregadas sobre mourões (roça, fazenda)
    mourao: (c, x, y, w, t, sd) => { const F = 440; for (const lx of [x + 6, x + w - 14]) { B(c, lx, y + 6, 8, F - y - 6, '#5a3a20'); B(c, lx, y + 6, 2, F - y - 6, '#7a5434'); B(c, lx + 2, F - 18, 6, 4, '#4a7a3a'); } for (let k = 0; k < w; k += 16) { const cor = pick(['#9a7046', '#8a6038', '#a87a4e'], k / 16 + sd); B(c, x + k, y, 15, 8, cor); B(c, x + k, y, 15, 2, sh(cor, 1.22)); B(c, x + k + 2, y + 4, 2, 2, '#2a1a10'); B(c, x + k + 11, y + 4, 2, 2, '#2a1a10'); } B(c, x, y + 8, w, 2, 'rgba(0,0,0,.35)'); linha(c, x + 10, y + 10, x + w - 12, F - 30, '#6a4628', 2); },
    // fardo de feno / sacos de cacau empilhados
    sacos: (c, x, y, w, t, sd) => { const F = 440; for (let yy = y; yy < F; yy += 16) for (let k = 0; k < w; k += 28) { const ox = ((yy - y) / 16) % 2 ? 14 : 0; if (k + ox + 26 > w + 6) continue; const cor = pick(['#c8a86a', '#b8985a', '#d0b070'], k / 28 + yy); B(c, x + k + ox, yy, 26, 15, sh(cor, .6)); B(c, x + k + ox + 1, yy + 1, 24, 13, cor); B(c, x + k + ox + 2, yy + 2, 20, 2, sh(cor, 1.16)); B(c, x + k + ox + 8, yy + 6, 10, 4, '#7a4a20'); } B(c, x, y, w, 2, '#e8d090'); },
    // bancada de madeira com coisas em cima (oficina, faculdade)
    bancada: (c, x, y, w, t, sd) => { const F = 440; B(c, x - 2, y, w + 4, 10, '#4a2e18'); B(c, x, y, w, 8, '#8a5a32'); B(c, x, y, w, 2, '#b8845a'); for (let k = 8; k < w - 10; k += 22) B(c, x + k, y + 3, 10, 2, '#6a4224'); for (const lx of [x + 4, x + w - 12]) { B(c, lx, y + 10, 8, F - y - 10, '#5a3a20'); B(c, lx, y + 10, 2, F - y - 10, '#7a5430'); } B(c, x + 8, y + 40, w - 16, 4, '#5a3a20'); for (let k = 0; k < w - 30; k += 34) { const q = hash(k + sd); if (q < .4) { B(c, x + 10 + k, y - 10, 14, 10, '#c43c3a'); B(c, x + 10 + k, y - 10, 14, 2, '#e85a4a'); B(c, x + 14 + k, y - 14, 6, 4, '#2a2a2a'); } else if (q < .7) { B(c, x + 10 + k, y - 6, 18, 6, '#5a6a7a'); B(c, x + 12 + k, y - 8, 4, 2, '#b8c0c8'); } else { B(c, x + 12 + k, y - 18, 4, 18, '#c8b070'); B(c, x + 10 + k, y - 20, 8, 4, '#e8e2c8'); } } },
    // contêiner (porto, ferro-velho)
    conteiner: (c, x, y, w, t, sd) => { const F = 440, cor = pick(['#c4502a', '#2a6ab8', '#3a8a4a', '#d8a020', '#8a3a8a'], Math.floor(hash(sd) * 5)); B(c, x, y, w, F - y, sh(cor, .55)); B(c, x + 2, y + 2, w - 4, F - y - 4, cor); for (let k = 6; k < w - 4; k += 8) { B(c, x + k, y + 4, 2, F - y - 8, sh(cor, .72)); B(c, x + k + 2, y + 4, 2, F - y - 8, sh(cor, 1.12)); } B(c, x, y, w, 4, sh(cor, 1.3)); B(c, x + 2, F - 6, w - 4, 4, sh(cor, .4)); for (const cx of [x, x + w - 6]) { B(c, cx, y, 6, 6, '#3a3a3a'); B(c, cx, F - 6, 6, 6, '#3a3a3a'); } ruido(c, x + 4, y + 4, w - 8, F - y - 8, ['rgba(120,60,20,.45)', 'rgba(0,0,0,.15)'], .03, sd); },
    // passarela de aço com corrimão amarelo (fábrica, subestação, lab)
    passarela: (c, x, y, w, t, sd, o = {}) => { const F = 440, cor = o.cor || '#4a5058', grade = o.grade || '#e8b818'; B(c, x, y, w, 8, sh(cor, .6)); B(c, x, y, w, 2, sh(cor, 1.4)); for (let k = 0; k < w; k += 6) B(c, x + k, y + 4, 2, 2, sh(cor, .4)); for (let k = 0; k < w; k += 12) { linha(c, x + k, y + 8, x + k + 12, y + 20, sh(cor, .8), 2); } B(c, x, y + 18, w, 2, sh(cor, .7)); for (const lx of [x + 6, x + w - 12]) { B(c, lx, y + 20, 6, F - y - 20, sh(cor, .8)); B(c, lx, y + 20, 2, F - y - 20, sh(cor, 1.2)); } B(c, x, y - 18, w, 2, grade); for (let k = 0; k <= w; k += 20) B(c, x + Math.min(k, w - 2), y - 18, 2, 18, sh(grade, .8)); B(c, x, y - 10, w, 2, sh(grade, .7)); },
    // carcaças de carro empilhadas (ferro-velho)
    sucata: (c, x, y, w, t, sd) => { const F = 440; for (let yy = y, j = 0; yy < F; yy += 22, j++) { const cor = pick(['#8a3a2a', '#3a5a8a', '#c8b040', '#5a6a5a', '#9a9a9a'], j + Math.floor(hash(sd) * 5)); const ox = j % 2 ? 6 : -4; B(c, x + ox, yy, w - 4, 20, sh(cor, .5)); B(c, x + ox + 2, yy + 2, w - 8, 14, cor); B(c, x + ox + 12, yy + 4, 22, 6, '#7a98a8'); B(c, x + ox + 12, yy + 4, 22, 2, '#a8c0d0'); B(c, x + ox + w - 40, yy + 4, 20, 6, '#5a7888'); ruido(c, x + ox + 2, yy + 2, w - 8, 14, ['#6a3a1a', '#4a2a14', 'rgba(0,0,0,.3)'], .08, sd + j); for (const rx of [x + ox + 14, x + ox + w - 22]) { B(c, rx, yy + 14, 10, 6, '#1a1a1a'); B(c, rx + 2, yy + 16, 6, 2, '#6a6a6a'); } } B(c, x, y, w, 2, '#d8d2c0'); },
    // maca / armário de hospital
    hospital: (c, x, y, w, t, sd) => { const F = 440; B(c, x, y, w, 8, '#c8ccd0'); B(c, x, y, w, 2, '#f2f4f6'); B(c, x + 4, y + 8, w - 8, 4, '#8a9098'); for (const lx of [x + 6, x + w - 12]) { B(c, lx, y + 12, 4, F - y - 22, '#9aa2aa'); B(c, lx - 4, F - 10, 12, 4, '#5a6068'); B(c, lx - 2, F - 6, 4, 6, '#2a2a2a'); B(c, lx + 4, F - 6, 4, 6, '#2a2a2a'); } B(c, x + 10, y - 6, w - 20, 6, '#e8eef2'); B(c, x + 10, y - 6, 18, 6, '#ffffff'); B(c, x + 30, y - 4, w - 40, 2, '#8ac8e8'); },
    // vigas queimadas (oficina em chamas)
    queimada: (c, x, y, w, t, sd) => { const F = 440; B(c, x, y, w, 10, '#2a1a12'); B(c, x, y, w, 2, '#6a3a1a'); for (let k = 0; k < w; k += 10) if (hash(k + sd) > .5) B(c, x + k, y + 2, 4, 2, Math.sin(t * 6 + k) > 0 ? '#ff8a2a' : '#c84a1a'); for (const lx of [x + 6, x + w - 14]) { B(c, lx, y + 10, 8, F - y - 10, '#1e140e'); B(c, lx + 2, y + 10, 2, F - y - 10, '#4a2a1a'); } },
    // vitrine de vidro do laboratório
    vidro: (c, x, y, w, t, sd) => { const F = 440; B(c, x, y, w, 6, '#2a3a4a'); B(c, x, y, w, 2, '#7ad8ff'); B(c, x + 2, y + 6, w - 4, F - y - 10, 'rgba(90,200,255,.12)'); for (let k = 10; k < w - 10; k += 24) { B(c, x + k, y + 6, 2, F - y - 10, 'rgba(160,230,255,.35)'); } B(c, x, F - 6, w, 6, '#1a2430'); for (let k = 0; k < w - 20; k += 30) { const yy = y + 20 + ((t * 20 + k) % (F - y - 40)); B(c, x + 12 + k, F - (yy - y), 2, 2, 'rgba(160,255,200,.6)'); } },
    // estande da feira de ciências
    estande: (c, x, y, w, t, sd) => { const F = 440; B(c, x, y, w, 8, '#e8e2d2'); B(c, x, y, w, 2, '#ffffff'); B(c, x, y + 8, w, F - y - 8, '#2a5a9a'); B(c, x, y + 8, w, 4, '#3a6ab8'); for (let k = 10; k < w - 10; k += 20) B(c, x + k, y + 16, 2, F - y - 20, '#24508a'); B(c, x + 6, y + 30, w - 12, 18, '#f2efe6'); B(c, x + 10, y + 34, (w - 20) * .6, 2, '#2a5a9a'); B(c, x + 10, y + 40, (w - 20) * .4, 2, '#c43c3a'); }
  };

  // a vida da C1 nas cenas novas: tapete de grama que o herói amassa, mato nas frestas, poeira dos passos,
  // folhas no vento (scene-life.js) e o clima da C1 nas cenas ao ar livre (weather.js). scene-life.js carrega depois,
  // então o registro roda no 'load' e de novo quando o motor abre uma cena (registrarVida é idempotente).
  const PRADOS = { seco: ['#6a5a24', '#7a6a2e', '#94843c', '#b0a050', '#c8b868'], noite: ['#16321a', '#1e4222', '#28522c', '#346236', '#427240'], verde: ['#2f6e31', '#3e863d', '#5f9f3f', '#86b84a', '#a9cf5d'] };
  let vidaOk = false;
  function registrarVida() { if (vidaOk || !window.SceneLife?.registrar) return; vidaOk = true;
    for (const [id, hd] of Object.entries(window.OrigensHD || {})) { const prado = hd.prado === true ? PRADOS.verde : typeof hd.prado === 'string' ? PRADOS[hd.prado] : hd.prado;
      try { window.SceneLife.registrar(id, { prado, ervas: hd.ervas !== false && !prado && hd.fora, poeira: hd.poeira, folhas: !!hd.fora }); } catch (e) {}
      if (hd.fora) try { window.Weather?.registrar?.(id, { poeira: !!hd.poeiraVento }); } catch (e) {} } }
  window.addEventListener('load', registrarVida);

  // registro dos cenários novos (lido pelo cena() de origens/cenarios.js)
  window.OrigensHD = window.OrigensHD || {};
  window.OrigensHDKit = Object.freeze({ registrarVida, PRADOS, LW, LH, W, CHAO, TAU, R, B, hash, mk, mix, sh, cl, pick, disco, oval, linha, fio, ruido, degrade, brilho, fumaca, camada, larg, por, noite, visivel, cada,
    serra, rocas, matinha, capim, arvore, galinha, passaros, vagalumes, borboletas, poeiraAr, chao, frenteCapim, PLAT, HK });
})();
