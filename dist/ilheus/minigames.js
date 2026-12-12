/* Capítulo 3 · Ilhéus — minigames (e as lutas que viram minigame).
   Cada minigame é um objeto { nome, dica, update(dt, inp), draw(c, t), fim } desenhado por cima do jogo.
   inp = { segura: Set('left','right','up','down','a'), aperta: Set(...) } (aperta = só no quadro em que apertou).
   fim vira { ok: true|false } quando acaba. Lutas-minigame (repente) também mexem em vida: opts.ferir(n).
   Tudo pixel desenhado por código. */
(() => {
  'use strict';
  if (window.IlheusMini) return;
  const W = 960, H = 540, TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), ri = (a, b) => Math.floor(rnd(a, b + 1));
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const R = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h)); };
  const px = (c, s, x, y, col, o) => { const f = window.CampanhaCamadas?.kit?.pxText; if (f) f(c, s, x, y, col, o); else { c.fillStyle = col; c.font = `${8 * (o?.s || 1)}px monospace`; c.textAlign = o?.align || 'center'; c.textBaseline = 'top'; c.fillText(s, x, y); } };
  const ator = (c, id, x, y, o = {}) => { try { window.Art.drawCharacter(c, id, x, y, { frame: o.frame || 0, facing: o.facing || 1, grounded: true, ...o }); } catch (e) {} };
  const SETAS = ['left', 'up', 'right', 'down'], DX = { left: -1, right: 1, up: 0, down: 0 }, DY = { up: -1, down: 1, left: 0, right: 0 };
  function seta(c, dir, x, y, s, col, borda = '#1a1008') { // seta pixel de 9x9
    const M = ['....#....', '...###...', '..#####..', '.#######.', '#########', '...###...', '...###...', '...###...', '...###...'];
    for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) { if (M[j][i] !== '#') continue; let a = i - 4, b = j - 4, u, v; if (dir === 'up') { u = a; v = b; } else if (dir === 'down') { u = -a; v = -b; } else if (dir === 'left') { u = b; v = -a; } else { u = -b; v = a; } R(c, x + u * s - s / 2 - 1, y + v * s - s / 2 - 1, s + 2, s + 2, borda); }
    for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) { if (M[j][i] !== '#') continue; let a = i - 4, b = j - 4, u, v; if (dir === 'up') { u = a; v = b; } else if (dir === 'down') { u = -a; v = -b; } else if (dir === 'left') { u = b; v = -a; } else { u = -b; v = a; } R(c, x + u * s - s / 2, y + v * s - s / 2, s, s, col); } }
  const COR_SETA = { left: '#5ac8ff', up: '#8ae07a', right: '#ff6a5a', down: '#ffd24a' };
  // a moldura (com o pontilhado da tela inteira: ~30 mil retângulos) vai pra uma foto e é só colada a cada quadro: era o engasgo dos minigames no celular
  const FOTO_MOLD = new Map();
  function moldura(c, titulo, cor = '#e8c66a') { const k = titulo + '|' + cor; let img = FOTO_MOLD.get(k);
    if (!img) { img = document.createElement('canvas'); img.width = W; img.height = H; const g = img.getContext('2d'); g.imageSmoothingEnabled = false; molduraDesenho(g, titulo, cor); FOTO_MOLD.set(k, img); if (FOTO_MOLD.size > 12) FOTO_MOLD.delete(FOTO_MOLD.keys().next().value); }
    c.drawImage(img, 0, 0); }
  function molduraDesenho(c, titulo, cor) {
    R(c, 0, 0, W, H, 'rgba(6,8,12,.72)'); window.IlheusPx?.pontilhado(c, 0, 0, W, H, 'rgba(0,0,0,.3)', 4);
    // moldura de madeira com cantos em degrau, veios e rebites
    const x = 36, y = 20, w = W - 72, h = H - 40; R(c, x + 8, y, w - 16, h, '#120a04'); R(c, x + 4, y + 4, w - 8, h - 8, '#120a04'); R(c, x, y + 8, w, h - 16, '#120a04');
    R(c, x + 8, y + 4, w - 16, h - 8, '#5a3a20'); R(c, x + 4, y + 8, w - 8, h - 16, '#5a3a20'); for (let k = 0; k < 6; k++) { R(c, x + 12 + k * 150, y + 10, 90, 2, '#4a2e18'); R(c, x + 60 + k * 150, y + h - 14, 80, 2, '#4a2e18'); }
    R(c, x + 8, y + 4, w - 16, 4, '#7a5230'); R(c, x + 8, y + h - 8, w - 16, 4, '#3a2414');
    R(c, 52, 60, W - 104, H - 116, cor); R(c, 56, 64, W - 112, H - 124, '#1c1408');
    for (const [a, b] of [[44, 28], [W - 52, 28], [44, H - 36], [W - 52, H - 36]]) { R(c, a, b, 8, 8, '#1c1008'); R(c, a + 1, b + 1, 6, 6, '#c8a878'); R(c, a + 2, b + 2, 2, 2, '#fff2c8'); }
    const tw = Math.max(240, titulo.length * 20 + 40); R(c, W / 2 - tw / 2 - 4, 26, tw + 8, 36, '#120a04'); R(c, W / 2 - tw / 2, 30, tw, 28, '#2a1a0c'); R(c, W / 2 - tw / 2, 30, tw, 4, cor); R(c, W / 2 - tw / 2, 54, tw, 4, 'rgba(0,0,0,.4)');
    px(c, titulo, W / 2, 38, '#ffe9b0', { s: 3, sombra: '#000' }); }
  function rodape(c, txt) { if (window.__ilheusToque && txt) txt = String(txt).replace(/\bJ\b/g, 'A').replace(/\bPAPEL\b/g, 'A'); R(c, 64, H - 70, W - 128, 30, '#120a04'); R(c, 68, H - 66, W - 136, 22, '#2a1a0c'); R(c, 68, H - 66, W - 136, 2, 'rgba(255,255,255,.08)'); px(c, txt, W / 2, H - 60, '#e8d8b0', { s: 2 }); }

  /* ---------- kit de cenário dos minigames (tudo em degrau, nada liso) ---------- */
  const X = window.IlheusPx;
  const tri = (c, x0, y0, x1, y1, x2, y2, col, s = 4) => { const ys = [y0, y1, y2], top = Math.min(...ys), bot = Math.max(...ys); c.fillStyle = col; c.beginPath(); const P = [[x0, y0], [x1, y1], [x2, y2]];
    for (let y = top; y < bot; y += s) { const m = y + s / 2; let a = 1e9, b = -1e9; for (let i = 0; i < 3; i++) { const [ax, ay] = P[i], [bx, by] = P[(i + 1) % 3]; if ((m - ay) * (m - by) > 0 || ay === by) continue; const x = ax + (bx - ax) * (m - ay) / (by - ay); a = Math.min(a, x); b = Math.max(b, x); } if (b > a) c.rect(Math.round(a / s) * s, Math.round(y), Math.max(s, Math.round((b - a) / s) * s), s); } c.fill(); };
  function sol(c, x, y, r, t, cor = '#fff2a0', borda = '#ffd24a') { X.brilho(c, x, y, r * 3, '255,230,140', .35, 8, 4); X.disco(c, x, y, r + 4, borda, 4); X.disco(c, x, y, r, cor, 4); R(c, x - r * .5, y - r * .5, r * .4, 4, '#ffffff'); }
  function palmeira(c, x, y, h, t, lado = 1) { for (let k = 0; k < h; k += 8) { const dx = Math.sin(k / h * 1.4) * 14 * lado; R(c, x + dx - 5, y - k - 8, 10, 8, k % 16 ? '#7a5a34' : '#8a6a40'); R(c, x + dx - 5, y - k - 8, 2, 8, '#5a3a20'); }
    const tx = x + Math.sin(1.4) * 14 * lado, ty = y - h; for (let f = 0; f < 6; f++) { const a = -Math.PI / 2 + (f - 2.5) * .55 + Math.sin(t * 1.5 + f) * .05; for (let k = 0; k < 9; k++) { const q = k / 9, px2 = tx + Math.cos(a) * k * 8, py = ty + Math.sin(a) * k * 8 + q * q * 26; R(c, Math.round(px2 / 4) * 4 - 4, Math.round(py / 4) * 4, 8, 4, k % 2 ? '#2e7a2a' : '#3a9a34'); R(c, Math.round(px2 / 4) * 4 - 4, Math.round(py / 4) * 4 + 4, 4, 4, '#1e5a1e'); } }
    for (let k = 0; k < 3; k++) X.disco(c, tx - 6 + k * 6, ty + 6, 5, '#6a4a1a', 2); }
  function ondas(c, x, y, w, h, t, cores, vel = 20) { X.faixas(c, x, y, w, h, cores, 4); for (let j = 0; j < h; j += 12) for (let i = 0; i < w; i += 40) { const xx = x + ((i + t * vel * (1 + j / h) + j * 7) % w + w) % w; R(c, Math.min(xx, x + w - 12), y + j + 4, 12, 4, 'rgba(255,255,255,.22)'); R(c, Math.min(xx + 4, x + w - 4), y + j, 4, 4, 'rgba(255,255,255,.14)'); } }
  function areia(c, x, y, w, h, base = '#e8d29a', esc = '#c8b07a', claro = '#f4e2b0') { c.drawImage(foto(['ar', w, h, base, esc, claro].join('|'), w, h, (g) => areiaDesenho(g, 0, 0, w, h, base, esc, claro)), Math.round(x), Math.round(y)); }
  function areiaDesenho(c, x, y, w, h, base = '#e8d29a', esc = '#c8b07a', claro = '#f4e2b0') { R(c, x, y, w, h, base); for (let i = 0; i < w * h / 260; i++) { const xx = x + Math.floor(hash(i + 7) * w / 4) * 4, yy = y + Math.floor(hash(i + 8) * h / 4) * 4; R(c, xx, yy, 4, 4, hash(i + 9) > .5 ? esc : claro); } }
  function coracao(c, x, y, cheio, s = 3) { const M = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...']; for (let j = 0; j < 6; j++) for (let i = 0; i < 7; i++) if (M[j][i] === '#') R(c, x + i * s, y + j * s, s, s, cheio ? (j < 2 && i < 3 ? '#ff8a7a' : '#e8332a') : '#3a2a2a'); }
  function placa(c, x, y, w, h, cor = '#7a5230') { R(c, x - 4, y - 4, w + 8, h + 8, '#1c1008'); R(c, x, y, w, h, cor); for (let k = 8; k < h; k += 10) R(c, x, y + k, w, 2, 'rgba(0,0,0,.18)'); R(c, x, y, w, 4, 'rgba(255,255,255,.18)'); for (const [a, b] of [[4, 4], [w - 8, 4], [4, h - 8], [w - 8, h - 8]]) { R(c, x + a, y + b, 4, 4, '#c8a878'); R(c, x + a + 2, y + b + 2, 2, 2, '#5a3a20'); } }
  function gomos(c, x, y, w, h, k, cor, n = 20) { R(c, x - 4, y - 4, w + 8, h + 8, '#1c1008'); R(c, x, y, w, h, '#2a2018'); const gw = w / n; for (let i = 0; i < n; i++) if ((i + .5) / n <= k) { R(c, x + i * gw + 1, y + 1, gw - 2, h - 2, cor); R(c, x + i * gw + 1, y + 1, gw - 2, 2, 'rgba(255,255,255,.35)'); } }
  // texturas fixas (azulejo, areia) viram foto na primeira vez: o celular só cola a imagem depois
  const FOTO_TEX = new Map();
  function foto(chave, w, h, pinta) { let img = FOTO_TEX.get(chave); if (!img) { img = document.createElement('canvas'); img.width = Math.max(1, Math.ceil(w)); img.height = Math.max(1, Math.ceil(h)); const g = img.getContext('2d'); g.imageSmoothingEnabled = false; pinta(g); FOTO_TEX.set(chave, img); if (FOTO_TEX.size > 40) FOTO_TEX.delete(FOTO_TEX.keys().next().value); } return img; }
  function azulejo(c, x, y, w, h, a, b, linha, s = 32) { c.drawImage(foto(['az', w, h, a, b, linha, s].join('|'), w, h, (g) => azulejoDesenho(g, 0, 0, w, h, a, b, linha, s)), Math.round(x), Math.round(y)); }
  function azulejoDesenho(c, x, y, w, h, a, b, linha, s = 32) { for (let j = 0; j < h; j += s) for (let i = 0; i < w; i += s) { const k = hash(i * 3 + j * 7); R(c, x + i, y + j, s, s, linha); R(c, x + i + 2, y + j + 2, s - 4, s - 4, k > .5 ? a : b); R(c, x + i + 4, y + j + 4, 8, 2, 'rgba(255,255,255,.35)'); if (k > .88) { R(c, x + i + 10, y + j + 6, 2, 8, linha); R(c, x + i + 12, y + j + 14, 2, 6, linha); } } }
  const toque = () => !!window.__ilheusToque;

  /* =====================================================================
     1. A FIAÇÃO DO PAI — gire os fios até a corrente chegar na lâmpada
     ===================================================================== */
  function fiacao() {
    const N = 5, M = 4; // colunas x linhas
    // caminho solução (da bateria na linha 1, coluna -1, até a lâmpada na linha 2, coluna N)
    const cam = [[0, 1], [1, 1], [1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [4, 2]];
    const g = []; for (let y = 0; y < M; y++) { g.push([]); for (let x = 0; x < N; x++) g[y].push({ t: Math.random() < .5 ? 'reto' : 'curva', r: ri(0, 3) }); }
    const lado = (a, b) => (b[0] > a[0] ? 1 : b[0] < a[0] ? 3 : b[1] > a[1] ? 2 : 0); // 0 cima 1 dir 2 baixo 3 esq
    cam.forEach((p, i) => { const a = i === 0 ? [-1, 1] : cam[i - 1], b = i === cam.length - 1 ? [N, 2] : cam[i + 1], e1 = lado(p, a), e2 = lado(p, b); g[p[1]][p[0]].t = (e1 + 2) % 4 === e2 ? 'reto' : 'curva'; g[p[1]][p[0]].sol = [e1, e2]; });
    const ab = (cel) => { const r = cel.r; return cel.t === 'reto' ? [r % 2 === 0 ? 0 : 1, r % 2 === 0 ? 2 : 3] : [r % 4, (r + 1) % 4]; };
    for (const p of cam) g[p[1]][p[0]].r = ri(0, 3);
    let cx = 0, cy = 1, aceso = new Set(), venceu = 0, faisca = 0;
    function corrente() { aceso = new Set(); let x = 0, y = 1, de = 3, n = 0; while (n++ < 40) { if (x < 0 || y < 0 || x >= N || y >= M) return x === N && y === 2; const e = ab(g[y][x]); if (!e.includes(de)) return false; aceso.add(x + ',' + y); const sai = e[0] === de ? e[1] : e[0]; x += sai === 1 ? 1 : sai === 3 ? -1 : 0; y += sai === 2 ? 1 : sai === 0 ? -1 : 0; de = (sai + 2) % 4; } return false; }
    const o = { nome: 'A FIAÇÃO DO PAI', dica: toque() ? 'Toque no fio para girar (ou setas + A)' : 'Setas movem · J gira o fio (ou clique no fio)', fim: null,
      update(dt, inp) { if (venceu) { venceu += dt; if (venceu > 1.6) o.fim = { ok: true }; return; } faisca = Math.max(0, faisca - dt);
        for (const k of SETAS) if (inp.aperta.has(k)) { cx = clamp(cx + DX[k], 0, N - 1); cy = clamp(cy + DY[k], 0, M - 1); }
        if (inp.toque) { const S = 74, tx = Math.floor((inp.toque.x - (W / 2 - N * S / 2)) / S), ty = Math.floor((inp.toque.y - 104) / S); if (tx >= 0 && ty >= 0 && tx < N && ty < M) { cx = tx; cy = ty; inp.aperta.add('a'); } }
        if (inp.aperta.has('a')) { g[cy][cx].r = (g[cy][cx].r + 1) % 4; faisca = .15; if (corrente()) venceu = .001; } else corrente(); },
      draw(c, t) { moldura(c, 'A FIACAO DO PAI', '#5ac8ff'); const S = 74, x0 = W / 2 - N * S / 2, y0 = 104;
        azulejo(c, 56, 64, 848, 396, '#d8d0b8', '#ccc4aa', '#a8a088', 32); R(c, 56, 64, 848, 396, 'rgba(20,16,10,.35)');
        // o quadro de força
        R(c, x0 - 28, y0 - 28, N * S + 56, M * S + 56, '#14181c'); R(c, x0 - 24, y0 - 24, N * S + 48, M * S + 48, '#4a545c'); R(c, x0 - 24, y0 - 24, N * S + 48, 4, '#6a747c'); R(c, x0 - 24, y0 + M * S + 20, N * S + 48, 4, '#343c44');
        for (const [a, b] of [[-18, -18], [N * S + 10, -18], [-18, M * S + 10], [N * S + 10, M * S + 10]]) { R(c, x0 + a, y0 + b, 8, 8, '#8a949c'); R(c, x0 + a + 3, y0 + b + 1, 2, 6, '#343c44'); R(c, x0 + a + 1, y0 + b + 3, 6, 2, '#343c44'); }
        tri(c, x0 + N * S - 30, y0 - 22, x0 + N * S - 44, y0 - 2, x0 + N * S - 16, y0 - 2, '#ffd24a', 2); R(c, x0 + N * S - 31, y0 - 16, 2, 8, '#1a1a1a'); R(c, x0 + N * S - 31, y0 - 6, 2, 2, '#1a1a1a');
        // a foto do pai colada com fita
        { const fx = 96, fy = 300; R(c, fx - 4, fy - 4, 92, 108, 'rgba(0,0,0,.35)'); R(c, fx - 6, fy - 8, 92, 108, '#f2efe6'); R(c, fx, fy - 2, 80, 76, '#7ab0d0'); R(c, fx, fy + 50, 80, 24, '#c8a878'); c.save(); c.beginPath(); c.rect(fx, fy - 2, 80, 76); c.clip(); ator(c, 'c3_edilson_jovem', fx + 40, fy + 98, { frame: 0, facing: 1, scale: 1.3 }); c.restore(); R(c, fx + 26, fy - 14, 28, 10, 'rgba(240,230,180,.75)'); px(c, 'PAI 1989', fx + 40, fy + 80, '#3a2a1a'); }
        // bateria e lâmpada
        { const bx = x0 - 96, by = y0 + S + 12; R(c, bx - 4, by - 4, 64, 56, '#14181c'); R(c, bx, by, 56, 48, '#2a2a2a'); R(c, bx, by, 56, 16, '#e8c24c'); R(c, bx, by + 12, 56, 4, '#c8a030'); R(c, bx + 8, by - 8, 10, 8, '#a8a8b0'); R(c, bx + 38, by - 8, 10, 8, '#a8a8b0'); px(c, '+', bx + 13, by + 22, '#ff5a3a', { s: 2 }); px(c, '-', bx + 43, by + 22, '#8ac8ff', { s: 2 }); R(c, bx + 56, by + 20, x0 - bx - 56, 10, '#14181c'); R(c, bx + 56, by + 22, x0 - bx - 56, 6, venceu ? '#8ae8ff' : '#c8843a'); }
        const luz = venceu > 0, lx = x0 + N * S + 46, ly = y0 + S * 2 + 30; R(c, x0 + N * S, ly + 2, 30, 10, '#14181c'); R(c, x0 + N * S, ly + 4, 30, 6, luz ? '#8ae8ff' : '#c8843a');
        if (luz) X.brilho(c, lx, ly - 6, 220, '255,240,160', .55, 8, 7);
        X.disco(c, lx, ly - 8, 22, '#14181c', 2); X.disco(c, lx, ly - 8, 19, luz ? '#fff8c0' : '#5a6068', 2); X.disco(c, lx - 2, ly - 10, 12, luz ? '#ffffff' : '#6a7078', 2); R(c, lx - 10, ly - 16, 4, 6, 'rgba(255,255,255,.7)');
        R(c, lx - 6, ly - 10, 2, 10, luz ? '#ffb030' : '#3a3a3a'); R(c, lx + 4, ly - 10, 2, 10, luz ? '#ffb030' : '#3a3a3a'); R(c, lx - 6, ly - 12, 12, 2, luz ? '#ffe24a' : '#4a4a4a');
        for (let k = 0; k < 4; k++) R(c, lx - 10, ly + 10 + k * 5, 20, 3, k % 2 ? '#8a8a92' : '#b8b8c0'); R(c, lx - 6, ly + 30, 12, 4, '#3a3a3a');
        // os fios
        for (let y = 0; y < M; y++) for (let x = 0; x < N; x++) { const Xc = x0 + x * S, Yc = y0 + y * S, cel = g[y][x], on = aceso.has(x + ',' + y); R(c, Xc + 3, Yc + 3, S - 6, S - 6, '#0c1014'); R(c, Xc + 5, Yc + 5, S - 10, S - 10, '#1c262e'); R(c, Xc + 5, Yc + 5, S - 10, 2, '#2a363e'); R(c, Xc + 7, Yc + S - 9, 4, 4, '#2a363e'); R(c, Xc + S - 11, Yc + 7, 4, 4, '#2a363e');
          const cor = on ? (Math.sin(t * 20 + x + y) > 0 ? '#8ae8ff' : '#ffffff') : '#c8843a', sombra = on ? '#3a8ab0' : '#6a3a1a', claro = on ? '#ffffff' : '#f0b070', m = S / 2;
          for (const e of ab(cel)) { const ret = e === 0 ? [Xc + m - 6, Yc + 5, 12, m - 5] : e === 2 ? [Xc + m - 6, Yc + m, 12, m - 5] : e === 3 ? [Xc + 5, Yc + m - 6, m - 5, 12] : [Xc + m, Yc + m - 6, m - 5, 12];
            R(c, ret[0], ret[1], ret[2], ret[3], sombra); if (e === 0 || e === 2) { R(c, ret[0] + 2, ret[1], 8, ret[3], cor); R(c, ret[0] + 3, ret[1], 2, ret[3], claro); } else { R(c, ret[0], ret[1] + 2, ret[2], 8, cor); R(c, ret[0], ret[1] + 3, ret[2], 2, claro); }
            if (on) { const q = (t * 3 + x * .3 + y * .2) % 1; R(c, e === 1 || e === 3 ? ret[0] + ret[2] * q - 2 : ret[0] + 4, e === 0 || e === 2 ? ret[1] + ret[3] * q - 2 : ret[1] + 4, 4, 4, '#ffffff'); } }
          R(c, Xc + m - 10, Yc + m - 10, 20, 20, '#14181c'); R(c, Xc + m - 8, Yc + m - 8, 16, 16, on ? '#e8f8ff' : '#a8803a'); R(c, Xc + m - 8, Yc + m - 8, 16, 4, on ? '#ffffff' : '#d8a850'); R(c, Xc + m - 3, Yc + m - 3, 6, 6, on ? '#8ae8ff' : '#6a4a1a'); }
        { const Xc = x0 + cx * S, Yc = y0 + cy * S, pul = Math.sin(t * 8) > 0 ? '#ffe24a' : '#ffffff', L = 18; for (const [a, b, sx, sy] of [[0, 0, 1, 1], [S, 0, -1, 1], [0, S, 1, -1], [S, S, -1, -1]]) { R(c, Xc + a + (sx < 0 ? -L : 0), Yc + b + (sy < 0 ? -4 : 0), L, 4, pul); R(c, Xc + a + (sx < 0 ? -4 : 0), Yc + b + (sy < 0 ? -L : 0), 4, L, pul); }
          if (faisca) for (let i = 0; i < 8; i++) { const a = hash(i + Math.floor(t * 40)) * TAU, d = 14 + hash(i + 3) * 18; R(c, Math.round((Xc + S / 2 + Math.cos(a) * d) / 2) * 2, Math.round((Yc + S / 2 + Math.sin(a) * d) / 2) * 2, 4, 4, i % 2 ? '#ffe24a' : '#ffffff'); } }
        R(c, 230, 414, 500, 22, 'rgba(20,14,8,.7)'); px(c, 'O pai sempre dizia: "antes de mexer no fio, olha o fio."', W / 2, 420, '#f0e0b8', { s: 2 }); rodape(c, venceu ? 'A GAVETA DESTRAVOU!' : o.dica); } };
    corrente(); return o;
  }

  /* =====================================================================
     2. ACARAJÉ RELÂMPAGO — os pedidos chegam, aperte as setas na ordem
     ===================================================================== */
  function acaraje() {
    const ING = { left: 'MASSA', up: 'VATAPA', right: 'CAMARAO', down: 'PIMENTA' };
    let pedido = [], i = 0, tempo = 0, lim = 4, feitos = 0, erros = 0, msg = '', msgT = 0, fila = 0;
    const novo = () => { pedido = Array.from({ length: 3 + Math.min(3, Math.floor(feitos / 2)) }, () => SETAS[ri(0, 3)]); i = 0; lim = Math.max(2.4, 4.4 - feitos * .25); tempo = lim; fila = ri(0, 2); }; novo();
    const o = { nome: 'ACARAJÉ RELÂMPAGO', dica: 'Aperte as setas na ordem do pedido!', fim: null,
      update(dt, inp) { msgT = Math.max(0, msgT - dt); if (o.fim) return; tempo -= dt; if (tempo <= 0) { erros++; msg = 'O TURISTA DESISTIU!'; msgT = 1; novo(); }
        for (const k of SETAS) if (inp.aperta.has(k)) { if (k === pedido[i]) { i++; if (i >= pedido.length) { feitos++; msg = 'ACARAJE NO PRATO!'; msgT = .8; novo(); } } else { erros++; msg = 'ERROU O RECHEIO!'; msgT = .8; novo(); } }
        if (feitos >= 6) o.fim = { ok: true }; else if (erros >= 3) o.fim = { ok: false }; },
      draw(c, t) { moldura(c, 'ACARAJE RELAMPAGO', '#ff8a3a');
        c.save(); c.beginPath(); c.rect(56, 64, 848, 396); c.clip();
        X.faixas(c, 56, 64, 848, 150, ['#4aa0e0', '#5aacE6', '#6ab8ec', '#7ac4f0', '#8ad0f2', '#a8dcf4'], 4); sol(c, 820, 104, 22, t); X.nuvem(c, 120 + (t * 6) % 120, 82, 120, '#ffffff', '#d0e4f4', null, 4, 2); X.nuvem(c, 520 - (t * 4) % 80, 96, 90, '#ffffff', '#d0e4f4', null, 4, 5);
        ondas(c, 56, 214, 848, 40, t, ['#2a7ab0', '#3a8ac0', '#4a9ad0'], 16); R(c, 56, 250, 848, 6, '#f2f8ff'); areia(c, 56, 256, 848, 204);
        palmeira(c, 86, 300, 170, t, 1); palmeira(c, 880, 300, 150, t, -1);
        // a barraca da Dona Zezé: toldo listrado com babado em degrau
        R(c, 130, 154, 8, 150, '#6a4a2a'); R(c, 822, 154, 8, 150, '#6a4a2a'); R(c, 116, 136, 728, 24, '#1c1008');
        for (let k = 0; k < 18; k++) { const cor = k % 2 ? '#f2efe6' : '#e8433a', sx = 120 + k * 40; R(c, sx, 140, 40, 20, cor); R(c, sx, 140, 40, 4, k % 2 ? '#ffffff' : '#ff6a5a'); X.elipse(c, sx + 20, 160, 20, 10, cor, 4); R(c, sx + 4, 164, 32, 4, k % 2 ? '#d8d4c8' : '#b8332a'); }
        // o balcão de madeira com pano de chita
        R(c, 136, 296, 688, 128, '#1c1008'); R(c, 140, 300, 680, 120, '#7a4a2a'); for (let k = 0; k < 6; k++) R(c, 140, 312 + k * 18, 680, 2, '#5a3418'); R(c, 140, 300, 680, 8, '#a8744a'); R(c, 140, 304, 680, 2, '#c8946a');
        for (let k = 0; k < 17; k++) { const sx = 150 + k * 40; R(c, sx, 340, 36, 70, k % 2 ? '#2a6ab8' : '#e8a020'); for (let f = 0; f < 3; f++) { R(c, sx + 8 + f * 8, 356 + (f % 2) * 22, 8, 8, '#ff5a8a'); R(c, sx + 10 + f * 8, 358 + (f % 2) * 22, 4, 4, '#ffe24a'); } R(c, sx, 404, 36, 6, '#1c1008'); }
        // o tacho de dendê no fogareiro, fervendo
        R(c, 168, 266, 148, 34, '#1c1008'); R(c, 172, 270, 140, 26, '#3a3a3a'); R(c, 172, 270, 140, 4, '#5a5a5a'); R(c, 180, 262, 124, 10, '#d86a1a'); R(c, 180, 262, 124, 3, '#f8a040');
        for (let k = 0; k < 6; k++) { const bx = 188 + k * 20, by = 258 + Math.sin(t * 6 + k) * 2; X.elipse(c, bx + 6, by + 4, 8, 5, '#8a4a1a', 2); X.elipse(c, bx + 6, by + 3, 7, 4, '#d8902a', 2); R(c, bx + 2, by + 1, 6, 2, '#f8c060'); }
        for (let k = 0; k < 8; k++) if (Math.sin(t * 9 + k * 2) > .4) R(c, 184 + hash(k) * 116, 260, 4, 4, '#ffe08a');
        for (let k = 0; k < 4; k++) { const q = (t * .6 + k / 4) % 1; X.fumaca(c, 200 + k * 30 + Math.sin(t + k) * 6, 250 - q * 70, 6 + q * 10, '255,255,255', (1 - q) * .35, 4); }
        ator(c, 'c3_zeze', 250, 300, { frame: t, facing: 1, scale: 1.6 });
        for (let k = 0; k < 3; k++) ator(c, ['c3n_turista', 'c3n_taxista', 'c3n_salva'][(k + fila) % 3], 640 + k * 70, 300, { frame: t + k, facing: -1, scale: 1.4 });
        c.restore();
        // o pedido: papelzinho com picote em zigue-zague
        R(c, 366, 116, 300, 130, 'rgba(0,0,0,.35)'); R(c, 360, 110, 300, 128, '#fff8e8'); for (let k = 0; k < 300; k += 8) { R(c, 360 + k, 238, 4, 4, '#fff8e8'); } for (let k = 0; k < 6; k++) R(c, 370, 150 + k * 14, 280, 2, '#ece0c4');
        R(c, 360, 110, 300, 24, '#c42a1a'); R(c, 360, 110, 300, 4, '#e84a3a'); for (let k = 0; k < 10; k++) R(c, 372 + k * 28, 128, 4, 4, '#8a1a10'); px(c, 'PEDIDO ' + (feitos + 1), 510, 116, '#fff', { s: 2 });
        pedido.forEach((k, j) => { const x = 510 - (pedido.length - 1) * 24 + j * 48; seta(c, k, x, 180, 3, j < i ? '#8a8070' : COR_SETA[k]); if (j < i) { X.linha(c, x - 12, 192, x + 12, 168, '#2a8a2a', 4); } if (j === i) R(c, x - 14, 204 + (Math.sin(t * 10) > 0 ? 2 : 0), 28, 4, '#c42a1a'); });
        gomos(c, 376, 214, 268, 12, tempo / lim, tempo / lim < .3 ? '#ff3a2a' : '#5ac85a', 16);
        // as tigelas dos ingredientes (cada seta é um)
        const ICOR = { left: ['#e8c890', '#c8a060'], up: ['#e8a020', '#c87a10'], right: ['#ff8a6a', '#d85a3a'], down: ['#e8332a', '#3a8a2a'] };
        SETAS.forEach((k, j) => { const bx = 300 + j * 120, by = 436; R(c, bx - 26, by - 2, 52, 4, 'rgba(0,0,0,.4)'); X.elipse(c, bx, by - 6, 24, 8, '#1c1008', 2); X.elipse(c, bx, by - 8, 22, 6, ICOR[k][0], 2); for (let q = 0; q < 5; q++) R(c, bx - 14 + q * 6, by - 10 + (q % 2) * 2, 4, 2, ICOR[k][1]); R(c, bx - 20, by - 4, 40, 6, '#8a5a3a'); R(c, bx - 16, by + 2, 32, 4, '#6a4024'); seta(c, k, bx - 34, by - 8, 1, COR_SETA[k]); px(c, ING[k], bx + 2, by + 8, '#ffe9b0', { s: 1 }); });
        for (let k = 0; k < 6; k++) { const ax = 92 + k * 22; X.elipse(c, ax, 82, 9, 6, k < feitos ? '#a8501a' : '#3a2a1a', 2); if (k < feitos) R(c, ax - 4, 80, 8, 2, '#e8a020'); }
        for (let k = 0; k < 3; k++) { const ax = 820 + k * 22; R(c, ax - 3, 74, 6, 14, k < erros ? '#e8332a' : '#3a2a2a'); R(c, ax - 1, 70, 2, 4, k < erros ? '#3a8a2a' : '#2a2020'); }
        if (msgT) px(c, msg, W / 2, 256, '#ffe24a', { s: 3, sombra: '#000' }); rodape(c, o.dica); } };
    return o;
  }

  /* =====================================================================
     3. PESCARIA NO PONTAL — segure para subir a boia e mantenha o peixe dentro
     ===================================================================== */
  function pescaria() {
    let boia = 200, vb = 0, peixe = 220, alvo = 220, tt = 0, prog = .25, ok = 0;
    const o = { nome: 'PESCARIA NO PONTAL', dica: toque() ? 'Segure PAPEL para subir a boia' : 'Segure J para subir a boia', fim: null,
      update(dt, inp) { if (o.fim) return; tt += dt; vb += (inp.segura.has('a') || inp.segura.has('up') ? -900 : 700) * dt; vb *= Math.pow(.2, dt); boia = clamp(boia + vb * dt, 0, 300); if (boia === 0 || boia === 300) vb *= -.3;
        if (Math.random() < dt * (1.2 + prog)) alvo = rnd(10, 300); peixe += (alvo - peixe) * dt * (2 + prog * 2) + Math.sin(tt * 9) * 40 * dt;
        const dentro = peixe > boia - 6 && peixe < boia + 74; prog = clamp(prog + (dentro ? .22 : -.16) * dt, 0, 1); ok = dentro;
        if (prog >= 1) o.fim = { ok: true }; else if (prog <= 0) o.fim = { ok: false }; },
      draw(c, t) { moldura(c, 'PESCARIA NO PONTAL', '#5ac8e8');
        c.save(); c.beginPath(); c.rect(56, 64, 600, 396); c.clip();
        X.faixas(c, 56, 64, 600, 190, ['#2a1a4a', '#4a2456', '#7a2e5a', '#a83a4a', '#d8543a', '#f08040', '#f8a850', '#f8c868'], 4); sol(c, 470, 248, 34, t, '#fff0b0', '#f8c048');
        // a silhueta da cidade com a catedral
        for (let k = 0; k < 30; k++) { const bx = 56 + k * 20, bh = 10 + hash(k + 40) * 30; R(c, bx, 254 - bh, 18, bh, '#3a1a2a'); if (hash(k + 41) > .6) R(c, bx + 6, 254 - bh + 6, 4, 4, '#f8c868'); } R(c, 290, 196, 30, 58, '#3a1a2a'); R(c, 292, 180, 8, 18, '#3a1a2a'); R(c, 310, 180, 8, 18, '#3a1a2a'); R(c, 294, 174, 4, 6, '#3a1a2a'); R(c, 312, 174, 4, 6, '#3a1a2a');
        ondas(c, 56, 254, 600, 76, t, ['#5a3a5a', '#3a3a6a', '#2a3a6a', '#1e3060'], 10); for (let k = 0; k < 8; k++) R(c, 446 + Math.sin(t * 2 + k) * 10 - k * 2, 258 + k * 8, 48 + k * 4, 4, `rgba(255,220,140,${.5 - k * .05})`);
        // embaixo d'água: peixes, alga e bolhas
        X.faixas(c, 56, 330, 600, 130, ['#163058', '#122850', '#0e2046', '#0a183a'], 4); for (let k = 0; k < 6; k++) { const ax = 300 + k * 60; for (let j = 0; j < 6; j++) R(c, ax + Math.sin(t * 2 + j * .6 + k) * 4, 456 - j * 10, 6, 10, j % 2 ? '#2a6a3a' : '#3a8a4a'); }
        for (let k = 0; k < 5; k++) { const fx = 56 + ((t * (20 + k * 8) + k * 160) % 640), fy = 350 + k * 20; R(c, fx, fy, 18, 6, '#0a1430'); R(c, fx - 6, fy - 2, 6, 10, '#0a1430'); R(c, fx + 14, fy + 1, 2, 2, '#3a5a8a'); }
        for (let k = 0; k < 10; k++) { const q = (t * .3 + hash(k)) % 1; R(c, 320 + hash(k + 2) * 300, 456 - q * 120, 4, 4, 'rgba(180,220,255,.4)'); }
        // o píer
        R(c, 56, 226, 230, 6, '#1c1008'); for (let k = 0; k < 12; k++) { R(c, 56 + k * 20, 230, 18, 12, k % 2 ? '#8a6a44' : '#7a5a3a'); R(c, 56 + k * 20, 230, 18, 2, '#a8845a'); } for (let k = 0; k < 6; k++) { R(c, 66 + k * 40, 242, 10, 218, '#3a2410'); R(c, 66 + k * 40, 242, 2, 218, '#5a3a20'); R(c, 64 + k * 40, 300 + (k % 2) * 30, 14, 4, '#2a4a2a'); }
        ator(c, 'daroca', 200, 230, { frame: t, facing: 1, scale: 1.6, attack: true, attackProgress: .4 }); ator(c, 'c3_netinho', 120, 230, { frame: t + 1, facing: 1, scale: 1.5 });
        // linha e boia
        const by = 286 + Math.sin(t * 3) * 4; R(c, 238, 150, 4, 4, '#3a2410'); X.curva(c, 240, 152, 380, 150, 470, by - 6, '#e8e8e8', 2); R(c, 464, by - 8, 12, 6, '#e8332a'); R(c, 464, by - 2, 12, 6, '#f2efe6'); R(c, 468, by - 14, 4, 6, '#2a2a2a'); R(c, 456, by + 4, 28, 2, 'rgba(255,255,255,.4)');
        c.restore();
        // o medidor de pesca: coluna d'água num marco de madeira
        const Xm = 700, Ym = 86; placa(c, Xm - 14, Ym - 14, 88, 404, '#6a4428'); R(c, Xm, Ym, 60, 376, '#0e2a4a'); for (let k = 0; k < 376; k += 16) R(c, Xm, Ym + k, 60, 8, '#122e50');
        for (let k = 0; k < 6; k++) { const q = (t * .4 + hash(k)) % 1; R(c, Xm + 8 + hash(k + 1) * 44, Ym + 370 - q * 360, 4, 4, 'rgba(160,210,255,.35)'); }
        const zy = Ym + 4 + boia; R(c, Xm + 2, zy, 56, 72, ok ? 'rgba(120,255,140,.45)' : 'rgba(255,255,255,.25)'); R(c, Xm + 2, zy, 56, 4, ok ? '#8aff9a' : '#ffffff'); R(c, Xm + 2, zy + 68, 56, 4, ok ? '#8aff9a' : '#ffffff');
        const fy = Ym + 4 + peixe, fl = Math.sin(t * 12) > 0 ? 2 : 0; R(c, Xm + 12, fy - 2, 30, 16, '#1c1008'); R(c, Xm + 14, fy, 26, 12, '#e8a83a'); R(c, Xm + 14, fy, 26, 4, '#f8c860'); R(c, Xm + 14, fy + 9, 26, 3, '#c8842a'); R(c, Xm + 40, fy - fl, 8, 12 + fl * 2, '#e8a83a'); R(c, Xm + 18, fy + 3, 4, 4, '#1a1a1a'); R(c, Xm + 19, fy + 3, 2, 2, '#ffffff'); R(c, Xm + 26, fy - 4, 8, 4, '#c8842a');
        gomos(c, Xm + 86, Ym, 16, 376, 1, '#2a2018', 1); for (let k = 0; k < 24; k++) { const q = (k + .5) / 24; if (1 - q <= prog) R(c, Xm + 87, Ym + k * (376 / 24) + 1, 14, 376 / 24 - 2, prog > .7 ? '#5ae85a' : '#e8c24c'); }
        R(c, Xm + 82, Ym - 22, 24, 14, '#e8a83a'); R(c, Xm + 102, Ym - 20, 6, 10, '#e8a83a'); R(c, Xm + 86, Ym - 18, 4, 4, '#1a1a1a');
        rodape(c, o.dica); } };
    return o;
  }

  /* =====================================================================
     4. VÔLEI NA AREIA — dez toques sem deixar a bola cair
     ===================================================================== */
  function volei() {
    let x = 480, vx = 0, bx = 480, by = 120, bvx = 80, bvy = 0, toques = 0, vidas = 3, pausa = 1;
    const o = { nome: 'VÔLEI NA AREIA', dica: 'Setas andam. Fique embaixo da bola!', fim: null,
      update(dt, inp) { if (o.fim) return; const d = (inp.segura.has('right') ? 1 : 0) - (inp.segura.has('left') ? 1 : 0); vx += (d * 420 - vx) * Math.min(1, dt * 12); x = clamp(x + vx * dt, 110, 850);
        if (pausa > 0) { pausa -= dt; return; } bvy += 520 * dt; bx += bvx * dt; by += bvy * dt; if (bx < 90 || bx > 870) { bvx *= -1; bx = clamp(bx, 90, 870); }
        if (bvy > 0 && by > 330 && by < 356 && Math.abs(bx - x) < 46) { by = 330; bvy = -rnd(470, 560); bvx = (bx - x) * 5 + rnd(-140, 140); toques++; if (toques >= 10) o.fim = { ok: true }; }
        if (by > 470) { vidas--; toques = 0; bx = 480; by = 120; bvy = 0; bvx = rnd(-120, 120); pausa = 1; if (vidas <= 0) o.fim = { ok: false }; } },
      draw(c, t) { moldura(c, 'VOLEI NA AREIA', '#e8c24c');
        c.save(); c.beginPath(); c.rect(56, 64, 848, 396); c.clip();
        X.faixas(c, 56, 64, 848, 240, ['#3a90d8', '#4a9ce0', '#5aa8e6', '#6ab4ec', '#7ac0f0', '#8accf2', '#9ad6f4', '#b0e0f6'], 4); sol(c, 160, 120, 26, t);
        X.nuvem(c, 300 + (t * 5) % 200, 96, 140, '#ffffff', '#d0e4f4', null, 4, 1); X.nuvem(c, 640 - (t * 3) % 120, 130, 100, '#ffffff', '#d0e4f4', null, 4, 4);
        ondas(c, 56, 304, 848, 54, t, ['#2a7ab0', '#3a8ac0', '#4aa0d0', '#5ab0d8'], 14); R(c, 56, 356, 848, 8, '#f2f8ff'); for (let k = 0; k < 848; k += 16) R(c, 56 + ((k + t * 30) % 848), 352, 8, 4, '#ffffff');
        { const bx = 700 + Math.sin(t * .3) * 40; R(c, bx, 318, 40, 8, '#7a4a2a'); R(c, bx + 18, 290, 2, 28, '#3a2410'); tri(c, bx + 20, 290, bx + 20, 316, bx + 40, 316, '#f2efe6', 2); }
        areia(c, 56, 364, 848, 96); for (let k = 0; k < 12; k++) { const fx = 150 + k * 60, fy = 400 + (k % 3) * 14; R(c, fx, fy, 6, 4, '#c8b07a'); R(c, fx + 10, fy + 6, 6, 4, '#c8b07a'); }
        palmeira(c, 80, 380, 190, t, 1); palmeira(c, 890, 380, 210, t, -1);
        // a rede
        R(c, 476, 238, 8, 142, '#6a6a72'); R(c, 476, 238, 2, 142, '#9a9aa2'); R(c, 470, 376, 20, 6, '#3a3a3a'); R(c, 470, 244, 20, 6, '#f2efe6'); for (let y = 252; y < 318; y += 8) { R(c, 466, y, 28, 2, 'rgba(40,40,40,.7)'); } for (let x = 466; x < 494; x += 6) R(c, x, 250, 2, 68, 'rgba(40,40,40,.7)');
        ator(c, 'daroca', x, 400, { frame: t * (Math.abs(vx) > 20 ? 1 : 0), facing: vx >= 0 ? 1 : -1, scale: 1.5, moving: Math.abs(vx) > 20 }); ator(c, 'c3n_voleibol', 760, 400, { frame: t, facing: -1, scale: 1.4 });
        // a bola em pixel e a sombra
        const ks = clamp(by / 400, .3, 1); X.elipse(c, bx, 402, 16 * ks, 4, 'rgba(60,40,20,.35)', 4);
        X.disco(c, bx, by, 14, '#1c1a1e', 2); X.disco(c, bx, by, 12, '#f8f8f8', 2); const g2 = Math.floor(t * 8) % 4; R(c, bx - 12, by - 2, 24, 4, g2 % 2 ? '#e8c24c' : '#2c6ab8'); R(c, bx - 2, by - 12, 4, 24, g2 % 2 ? '#2c6ab8' : '#e8c24c'); R(c, bx - 6, by - 8, 4, 4, '#ffffff'); R(c, bx + 4, by + 4, 6, 4, '#c8c8d0');
        c.restore();
        placa(c, 92, 76, 150, 30); px(c, `TOQUES ${toques}/10`, 167, 86, '#ffe9b0', { s: 2 }); for (let k = 0; k < 3; k++) coracao(c, 800 + k * 28, 80, k < vidas, 3);
        rodape(c, o.dica); } };
    return o;
  }

  /* =====================================================================
     5. QUEBRA-CACAU — ritmo da colheita (aperte quando o fruto passar na linha)
     ===================================================================== */
  function quebracacau() {
    const bpm = 112, beat = 60 / bpm; const notas = []; for (let i = 0; i < 26; i++) notas.push({ t: 1.5 + i * beat * (i % 5 === 4 ? 1.5 : 1) + (i > 13 ? -.0 : 0), feito: 0 });
    let tt = 0, acertos = 0, erros = 0, msg = '', msgT = 0;
    const o = { nome: 'QUEBRA-CACAU', dica: toque() ? 'PAPEL quando o fruto passar na linha' : 'J quando o fruto passar na linha', fim: null,
      update(dt, inp) { if (o.fim) return; tt += dt; msgT = Math.max(0, msgT - dt);
        if (inp.aperta.has('a')) { const n = notas.find((q) => !q.feito && Math.abs(q.t - tt) < .16); if (n) { n.feito = 1; acertos++; msg = Math.abs(n.t - tt) < .07 ? 'PERFEITO!' : 'BOM!'; msgT = .5; try { window.Roteiro?.sfx?.('tambor'); } catch (e) {} } else { erros++; msg = 'FORA DO RITMO'; msgT = .5; } }
        for (const q of notas) if (!q.feito && tt - q.t > .18) { q.feito = -1; erros++; }
        if (notas.every((q) => q.feito)) o.fim = { ok: acertos >= 18 }; },
      draw(c, t) { moldura(c, 'QUEBRA-CACAU', '#e8b030');
        c.save(); c.beginPath(); c.rect(56, 64, 848, 396); c.clip();
        X.faixas(c, 56, 64, 848, 240, ['#1a3a1a', '#1e421e', '#224a22', '#285228', '#2e5a2a', '#346230'], 4);
        // raios de luz atravessando a mata
        c.save(); c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 4; k++) { const x0 = 160 + k * 200; for (let y = 64; y < 300; y += 8) { const q = (y - 64) / 236; R(c, Math.round((x0 + q * 70) / 4) * 4, y, Math.round((20 + q * 40) / 4) * 4, 8, `rgba(255,240,160,${.05 + Math.sin(t + k) * .02})`); } } c.restore();
        // cacaueiros: tronco, copa e frutos pendurados
        for (let k = 0; k < 8; k++) { const tx = 80 + k * 110; R(c, tx, 120, 18, 190, '#3a2414'); for (let j = 0; j < 190; j += 12) R(c, tx + (j % 24 ? 4 : 10), 124 + j, 4, 8, '#2a180c'); R(c, tx + 14, 120, 4, 190, '#4a3020');
          X.copa(c, tx + 8, 96, 64, 34, '#2e6a2a', '#1e4a1e', '#4a8a3a', 4, k * 11);
          for (let f = 0; f < 3; f++) { const fy = 170 + f * 40 + (k % 2) * 16, fx = tx + (f % 2 ? 18 : -10), cor = ['#e8b030', '#e87a20', '#c84a2a'][(k + f) % 3]; R(c, fx + 4, fy - 6, 2, 6, '#3a2414'); X.elipse(c, fx + 5, fy + 10, 7, 12, '#2a1808', 2); X.elipse(c, fx + 5, fy + 10, 6, 11, cor, 2); R(c, fx + 2, fy + 2, 2, 14, 'rgba(255,255,255,.25)'); R(c, fx + 6, fy + 2, 2, 16, 'rgba(0,0,0,.18)'); } }
        // chão de folhas
        R(c, 56, 296, 848, 164, '#3a2a14'); for (let k = 0; k < 160; k++) R(c, 56 + Math.floor(hash(k + 3) * 212) * 4, 296 + Math.floor(hash(k + 4) * 41) * 4, 8, 4, ['#5a3a18', '#7a4a1a', '#8a6a2a', '#4a3a14'][k % 4]);
        // a calha de madeira por onde os frutos passam
        const LX = 260; R(c, 56, 304, 848, 64, '#1c1008'); R(c, 56, 308, 848, 56, '#7a5230'); for (let k = 0; k < 848; k += 48) { R(c, 56 + k, 308, 2, 56, '#5a3a20'); } R(c, 56, 308, 848, 4, '#a8784a'); R(c, 56, 360, 848, 4, '#4a2e18');
        // a linha do facão
        R(c, LX - 6, 284, 12, 100, 'rgba(255,226,74,.25)'); R(c, LX - 2, 284, 4, 100, '#ffe24a'); R(c, LX - 14, 280, 28, 6, '#c8c8d0'); R(c, LX - 14, 280, 28, 2, '#ffffff'); R(c, LX - 4, 270, 8, 12, '#5a3a20');
        for (const q of notas) { if (q.feito === 1) continue; const x = LX + (q.t - tt) * 420; if (x < 40 || x > 920) continue; const cor = q.feito === -1 ? '#5a4a3a' : '#e8a020', esc = q.feito === -1 ? '#3a2a1a' : '#a86a10', claro = q.feito === -1 ? '#6a5a4a' : '#f8c848';
          X.elipse(c, x, 336, 18, 22, '#1c1008', 2); X.elipse(c, x, 336, 16, 20, cor, 2); for (let r = -10; r <= 10; r += 6) R(c, x + r - 1, 320, 2, 32, esc); R(c, x - 10, 322, 4, 10, claro); R(c, x - 2, 310, 4, 8, '#3a6a2a'); R(c, x + 2, 308, 6, 4, '#4a8a3a'); }
        if (msgT > .3) for (let k = 0; k < 10; k++) { const a = k / 10 * TAU, d = (.5 - msgT) * 120 + 10; R(c, Math.round((LX + Math.cos(a) * d) / 4) * 4, Math.round((336 + Math.sin(a) * d) / 4) * 4, 6, 6, k % 2 ? '#f8f0e0' : '#e8a020'); }
        ator(c, 'daroca', LX - 60, 420, { frame: t, facing: 1, scale: 1.5, attack: msgT > .3, attackProgress: .5 }); ator(c, 'c3_taina', 140, 420, { frame: t + 1, facing: 1, scale: 1.4 });
        // cestos de fruto quebrado
        for (let k = 0; k < 3; k++) { const bx = 700 + k * 64; R(c, bx, 400, 52, 40, '#1c1008'); R(c, bx + 2, 402, 48, 36, '#a8784a'); for (let j = 0; j < 4; j++) R(c, bx + 2, 408 + j * 8, 48, 2, '#7a5230'); for (let j = 0; j < 5; j++) R(c, bx + 6 + j * 9, 394 - (j % 2) * 4, 8, 8, j % 2 ? '#f2e8d0' : '#e8a020'); }
        c.restore();
        placa(c, 300, 418, 360, 26, '#5a3a20'); px(c, `ACERTOS ${acertos}  (PRECISA 18)   ERROS ${erros}`, W / 2, 424, '#ffe9b0', { s: 2 }); if (msgT) px(c, msg, LX, 236, '#ffe24a', { s: 3, sombra: '#000' }); rodape(c, o.dica); } };
    return o;
  }

  /* =====================================================================
     6. CORRIDA DE JANGADA — desvie das pedras por 30 segundos
     ===================================================================== */
  function jangada() {
    let faixa = 1, y = 1, tt = 0, batidas = 0, inv = 0; const pedras = [];
    const o = { nome: 'CORRIDA DE JANGADA', dica: 'Cima e baixo trocam de faixa. Aguente 30 segundos!', fim: null,
      update(dt, inp) { if (o.fim) return; tt += dt; inv = Math.max(0, inv - dt); if (inp.aperta.has('up')) faixa = Math.max(0, faixa - 1); if (inp.aperta.has('down')) faixa = Math.min(2, faixa + 1); y += (faixa - y) * Math.min(1, dt * 14);
        if (Math.random() < dt * (1.1 + tt / 18)) pedras.push({ x: 980, f: ri(0, 2), tipo: Math.random() < .2 ? 'tronco' : 'pedra' });
        const vel = 300 + tt * 9; for (const p of pedras) { p.x -= vel * dt; if (!p.bateu && Math.abs(p.x - 220) < 40 && Math.abs(p.f - y) < .5 && inv <= 0) { p.bateu = 1; batidas++; inv = 1; } }
        for (let i = pedras.length - 1; i >= 0; i--) if (pedras[i].x < -60) pedras.splice(i, 1);
        if (batidas >= 3) o.fim = { ok: false }; else if (tt >= 30) o.fim = { ok: true }; },
      draw(c, t) { moldura(c, 'CORRIDA DE JANGADA', '#5ac8e8');
        c.save(); c.beginPath(); c.rect(56, 64, 848, 396); c.clip();
        X.faixas(c, 56, 64, 848, 56, ['#6ab8ec', '#8accf2', '#b0e0f6'], 4); X.nuvem(c, 200 - (t * 20) % 300 + 300, 66, 90, '#ffffff', '#d0e4f4', null, 4, 3);
        for (let k = 0; k < 40; k++) { const bx = 56 + ((k * 24 - t * 30) % 900 + 900) % 900, bh = 8 + hash(k) * 16; R(c, bx, 120 - bh, 24, bh, '#4a7a4a'); if (hash(k + 3) > .7) R(c, bx + 8, 120 - bh - 8, 8, 8, '#3a6a3a'); }
        { const fx = 56 + ((600 - t * 30) % 900 + 900) % 900; R(c, fx, 84, 8, 36, '#f2efe6'); R(c, fx, 92, 8, 6, '#c42a1a'); R(c, fx - 2, 80, 12, 6, '#ffe24a'); }
        ondas(c, 56, 120, 848, 340, t * 12, ['#3a9ad0', '#3290c8', '#2a86c0', '#247cb8', '#1e72b0', '#1a68a6', '#165e9c', '#125492'], 20);
        const FY = (f) => 150 + f * 110; for (let f = 0; f < 3; f++) for (let x = 0; x < 848; x += 24) R(c, 56 + ((x - t * 300) % 848 + 848) % 848, FY(f) + 46, 12, 4, 'rgba(255,255,255,.12)');
        for (const p of pedras) { const yy = FY(p.f); if (p.tipo === 'pedra') { X.elipse(c, p.x, yy + 30, 36, 14, '#e8f4ff', 4); X.elipse(c, p.x, yy + 14, 30, 26, '#2a2a32', 4); X.elipse(c, p.x - 2, yy + 12, 26, 22, '#4a4a54', 4); X.elipse(c, p.x - 8, yy + 4, 12, 10, '#6a6a74', 4); R(c, p.x - 12, yy - 2, 8, 4, '#8a8a94'); for (let k = 0; k < 4; k++) R(c, p.x - 30 + k * 16 + Math.sin(t * 8 + k) * 3, yy + 34, 8, 4, '#ffffff'); }
          else { R(c, p.x - 46, yy + 8, 92, 24, '#2a1808'); R(c, p.x - 44, yy + 10, 88, 20, '#6a4424'); for (let k = 0; k < 5; k++) R(c, p.x - 40 + k * 18, yy + 14, 12, 2, '#4a2e18'); R(c, p.x - 44, yy + 10, 88, 4, '#8a6440'); X.disco(c, p.x + 44, yy + 20, 10, '#a8845a', 2); X.anel(c, p.x + 44, yy + 20, 6, 2, '#6a4424', 2); R(c, p.x - 48, yy + 30, 96, 4, 'rgba(255,255,255,.4)'); } }
        const yy = 150 + y * 110; if (!(inv > 0 && Math.sin(t * 30) > 0)) {
          for (let k = 0; k < 6; k++) R(c, 150 - k * 18 + Math.sin(t * 10 + k) * 3, yy + 36 + (k % 2) * 4, 14 - k, 4, `rgba(255,255,255,${.7 - k * .1})`);
          R(c, 156, yy + 18, 138, 24, '#2a1808'); for (let k = 0; k < 6; k++) { R(c, 160 + k * 22, yy + 20, 20, 18, k % 2 ? '#a8844a' : '#b8945a'); R(c, 160 + k * 22, yy + 20, 20, 4, '#d8b47a'); } R(c, 290, yy + 22, 8, 14, '#a8844a');
          R(c, 220, yy - 64, 6, 86, '#3a2410'); R(c, 222, yy - 64, 2, 86, '#6a4424'); tri(c, 226, yy - 62, 226, yy + 12, 296, yy + 8, '#f2efe6', 4); tri(c, 226, yy - 30, 226, yy - 14, 262, yy - 14, '#e8433a', 4); R(c, 226, yy + 10, 70, 2, '#c8c0b0');
          ator(c, 'daroca', 200, yy + 22, { frame: 0, facing: 1, scale: 1 }); ator(c, 'c3_mestre_arraia', 250, yy + 22, { frame: t, facing: 1, scale: .9 }); }
        c.restore();
        gomos(c, 80, 448, 800, 10, Math.min(1, tt / 30), '#ffe24a', 30); placa(c, 380, 72, 200, 28, '#2a4a6a'); px(c, `${Math.max(0, 30 - Math.floor(tt))}s`, 440, 80, '#ffffff', { s: 2 }); for (let k = 0; k < 3; k++) coracao(c, 492 + k * 26, 78, k >= batidas, 2); rodape(c, o.dica); } };
    return o;
  }

  /* =====================================================================
     7. HACKEAR O DRONE — repita a sequência de luzes (Simon)
     ===================================================================== */
  function hack() {
    let rodada = 0, seq = [], i = 0, fase = 'mostra', tt = 0, erros = 0, aceso = -1, ok = 0;
    const nova = () => { seq.push(SETAS[ri(0, 3)]); i = 0; fase = 'mostra'; tt = -.5; };
    nova(); nova(); nova();
    const o = { nome: 'HACKEAR O DRONE', dica: 'Repita a sequência de luzes com as setas.', fim: null,
      update(dt, inp) { if (o.fim) return; tt += dt; const passo = Math.max(.32, .6 - rodada * .05);
        if (fase === 'mostra') { const k = Math.floor(tt / passo); aceso = tt > 0 && k < seq.length && (tt % passo) < passo * .7 ? SETAS.indexOf(seq[k]) : -1; if (k >= seq.length) { fase = 'vez'; aceso = -1; } return; }
        if (fase === 'ok') { if (tt > .8) { rodada++; if (rodada >= 4) o.fim = { ok: true }; else nova(); } return; }
        for (const k of SETAS) if (inp.aperta.has(k)) { aceso = SETAS.indexOf(k); tt = 0; if (k === seq[i]) { i++; if (i >= seq.length) { fase = 'ok'; tt = 0; } } else { erros++; if (erros >= 3) o.fim = { ok: false }; else { i = 0; fase = 'mostra'; tt = -.6; } } }
        if (tt > .2 && fase === 'vez') aceso = -1; },
      draw(c, t) { moldura(c, 'HACKEAR O DRONE', '#5ae8f8');
        // o notebook velho do pai: carcaça, tela de tubo e teclado
        R(c, 70, 72, 820, 392, '#1c1e22'); R(c, 76, 78, 808, 380, '#3a3e44'); R(c, 76, 78, 808, 4, '#5a5e64'); R(c, 92, 92, 776, 300, '#0a1218'); R(c, 96, 96, 768, 292, '#06141a');
        c.save(); c.beginPath(); c.rect(96, 96, 768, 292); c.clip();
        for (let k = 0; k < 12; k++) { const y = 260 + k * k * 1.2; R(c, 96, y, 768, 2, 'rgba(90,232,248,.12)'); } for (let k = -10; k <= 10; k++) X.linha(c, 480 + k * 12, 260, 480 + k * 80, 400, 'rgba(90,232,248,.1)', 2);
        for (let k = 0; k < 30; k++) { const q = (t * .2 + hash(k)) % 1; px(c, hash(k + 1) > .5 ? '1' : '0', 110 + hash(k + 2) * 740, 100 + q * 280, 'rgba(90,232,248,.25)', { s: 1 }); }
        const dx = 480, dy = 168 + Math.sin(t * 2) * 6, cor = aceso >= 0 ? COR_SETA[SETAS[aceso]] : '#1a2a32';
        for (const s2 of [-1, 1]) { R(c, dx + s2 * 52 - 4, dy - 4, 8, 12, '#2a3a42'); const h2 = Math.abs(Math.sin(t * 40)) * 30 + 6; R(c, dx + s2 * 52 - h2, dy - 10, h2 * 2, 4, '#8a9aa2'); R(c, dx + s2 * 52 - 2, dy - 12, 4, 4, '#c8d8e0'); }
        R(c, dx - 60, dy - 2, 120, 8, '#2a3a42'); R(c, dx - 32, dy - 18, 64, 36, '#1a2228'); R(c, dx - 30, dy - 16, 60, 32, '#5a6a72'); R(c, dx - 30, dy - 16, 60, 6, '#7a8a92'); R(c, dx - 10, dy - 6, 20, 16, '#0a1218'); R(c, dx - 8, dy - 4, 16, 12, cor); R(c, dx - 6, dy - 2, 4, 4, '#ffffff'); R(c, dx - 20, dy + 18, 4, 8, '#2a3a42'); R(c, dx + 16, dy + 18, 4, 8, '#2a3a42');
        if (aceso >= 0) X.brilho(c, dx, dy + 2, 40, '120,230,255', .3, 4, 3); for (let k = 0; k < 4; k++) { const L = 14, a = dx - 76, b = dy - 40; R(c, a + (k % 2) * 140, b + (k > 1 ? 80 : 0), L, 2, '#ff5a5a'); R(c, a + (k % 2) * 152, b + (k > 1 ? 66 : 0), 2, L, '#ff5a5a'); }
        px(c, fase === 'mostra' ? 'OBSERVE...' : fase === 'ok' ? 'ACESSO PARCIAL OK' : 'SUA VEZ', W / 2, 236, fase === 'ok' ? '#5ae85a' : '#5ae8f8', { s: 2 });
        for (let k = 0; k < 4; k++) { const bx = 360 + k * 64; R(c, bx, 360, 56, 12, '#0a1218'); R(c, bx + 2, 362, 52, 8, k < rodada ? '#5ae85a' : k === rodada ? (Math.sin(t * 8) > 0 ? '#5ae8f8' : '#1a4a52') : '#12262c'); } px(c, 'CAMADAS', 300, 362, '#8ad8e8', { s: 1 });
        for (let y = 96; y < 388; y += 4) R(c, 96, y, 768, 1, 'rgba(0,0,0,.25)'); c.restore();
        // o teclado com as quatro teclas de seta
        R(c, 92, 400, 776, 52, '#2a2e34'); for (let k = 0; k < 22; k++) { R(c, 100 + k * 34, 406, 30, 18, '#14161a'); R(c, 100 + k * 34, 406, 30, 4, '#3a3e44'); }
        SETAS.forEach((k, j) => { const x = 330 + j * 100, on = aceso === j, y0 = 290; R(c, x - 36, y0, 72, 72, '#0a1218'); R(c, x - 34, y0 + (on ? 6 : 0), 68, 62, on ? COR_SETA[k] : '#2a3a42'); R(c, x - 30, y0 + 4 + (on ? 6 : 0), 60, 52, on ? '#ffffff' : '#1a2a32'); R(c, x - 30, y0 + 4 + (on ? 6 : 0), 60, 4, on ? '#ffffff' : '#3a4a52'); seta(c, k, x, y0 + 30 + (on ? 6 : 0), 4, on ? COR_SETA[k] : '#5a7a82'); });
        for (let k = 0; k < 3; k++) { const ex = 776 + k * 26, ey = 110; const cor2 = k < erros ? '#ff3a2a' : '#1a2a32'; for (let q = 0; q < 5; q++) { R(c, ex + q * 3, ey + q * 3, 4, 4, cor2); R(c, ex + 12 - q * 3, ey + q * 3, 4, 4, cor2); } }
        R(c, 848, 440, 8, 6, Math.sin(t * 4) > 0 ? '#5ae85a' : '#1a4a1a'); rodape(c, o.dica); } };
    return o;
  }

  /* =====================================================================
     8. DUELO DE REPENTE (luta-minigame contra o Poeta Pistoleiro)
     As setas sobem; acerte na linha para rimar. Rima certa fere o Poeta; erro e verso perdido ferem você.
     No meio, o Poeta atira: aperte BAIXO (abaixar) quando a bala acender.
     ===================================================================== */
  function repente(opts = {}) {
    const bpm = 120, beat = 60 / bpm, notas = []; let t0 = 1.4; for (let i = 0; i < 64; i++) { if (i % 8 === 7) { notas.push({ t: t0, k: 'down', bala: true }); } else notas.push({ t: t0, k: SETAS[ri(0, 3)] }); t0 += beat * (i % 4 === 3 ? 1.5 : 1); }
    let tt = 0, hpP = 1, msg = '', msgT = 0, combo = 0, shake = 0;
    const dano = opts.dano || 7;
    const o = { nome: 'DUELO DE REPENTE', dica: 'Setas na linha = rima. Bala acesa: BAIXO para abaixar!', fim: null, hpPoeta: () => hpP,
      update(dt, inp) { if (o.fim) return; tt += dt; msgT = Math.max(0, msgT - dt); shake = Math.max(0, shake - dt * 20);
        for (const k of SETAS) if (inp.aperta.has(k)) { const n = notas.find((q) => !q.feito && q.k === k && Math.abs(q.t - tt) < .17); if (n) { n.feito = 1; combo++; if (n.bala) { msg = 'DESVIOU!'; } else { hpP = Math.max(0, hpP - (.024 + Math.min(combo, 10) * .002)); msg = combo > 5 ? 'RIMA DE OURO!' : 'RIMOU!'; } msgT = .5; } else { combo = 0; opts.ferir?.(3); msg = 'VERSO TORTO'; msgT = .5; shake = 4; } }
        for (const q of notas) if (!q.feito && tt - q.t > .2) { q.feito = -1; combo = 0; opts.ferir?.(q.bala ? dano * 1.6 : dano * .6); shake = q.bala ? 10 : 4; msg = q.bala ? 'A BALA PEGOU!' : 'PERDEU A DEIXA'; msgT = .5; }
        if (hpP <= 0) o.fim = { ok: true }; else if (opts.vivo && !opts.vivo()) o.fim = { ok: false }; else if (notas.every((q) => q.feito)) { // recomeça os versos até alguém cair
          let tb = tt + 1; for (const q of notas) { q.t = tb; q.feito = 0; tb += beat * (Math.random() < .25 ? 1.5 : 1); } } },
      draw(c, t) { c.save(); c.translate(Math.round(rnd(-shake, shake) / 2) * 2, Math.round(rnd(-shake, shake) / 2) * 2); moldura(c, 'DUELO DE REPENTE', '#c8a878');
        c.save(); c.beginPath(); c.rect(56, 64, 848, 396); c.clip();
        // palco da Casa de Cultura: parede, cortinas com dobras, bambinela e o letreiro
        R(c, 56, 64, 848, 396, '#2a140e'); for (let y = 64; y < 400; y += 12) for (let x = 56 + ((y / 12) % 2) * 16; x < 904; x += 32) R(c, x, y, 30, 10, '#341a12');
        for (const lado of [0, 1]) for (let k = 0; k < 8; k++) { const x = lado ? 904 - 16 - k * 16 : 56 + k * 16, onda = Math.sin(t * .8 + k) * 2; R(c, x, 64, 16, 336, k % 2 ? '#8a1a1a' : '#a82a2a'); R(c, x + (k % 2 ? 12 : 2), 64, 2, 336, k % 2 ? '#6a1010' : '#c83a3a'); R(c, x, 392 + onda, 16, 8, '#6a1010'); }
        for (let k = 0; k < 848; k += 32) { R(c, 56 + k, 64, 32, 28, '#a82a2a'); X.elipse(c, 72 + k, 92, 16, 8, '#a82a2a', 4); R(c, 56 + k, 64, 32, 4, '#e8c24c'); R(c, 70 + k, 96, 4, 8, '#e8c24c'); }
        placa(c, 380, 104, 200, 24, '#3a2414'); px(c, 'CASA DE CULTURA', 480, 112, '#e8c24c', { s: 2 });
        // canhões de luz em degrau
        c.save(); c.globalCompositeOperation = 'lighter'; for (const [lx, a] of [[200, .1], [760, .1], [480, .06]]) for (let y = 104; y < 400; y += 8) { const q = (y - 104) / 296; R(c, Math.round((lx - 10 - q * 70) / 4) * 4, y, Math.round((20 + q * 140) / 4) * 4, 8, `rgba(255,230,160,${a})`); } c.restore();
        // tablado
        R(c, 56, 400, 848, 60, '#5a3a20'); for (let k = 0; k < 60; k += 10) R(c, 56, 400 + k, 848, 2, '#3a2410'); for (let k = 0; k < 848; k += 64) R(c, 56 + k + ((k / 64) % 2) * 32, 402, 2, 58, '#4a2e18'); R(c, 56, 400, 848, 4, '#8a5a30');
        ator(c, 'daroca', 200, 420, { frame: t, facing: 1, scale: 2, emotion: 'taunted' }); ator(c, 'c3b_poeta', 760, 420, { frame: t, facing: -1, scale: 2.2, hit: msgT > .3 && /RIM/.test(msg) });
        // a plateia em silhueta, balançando no ritmo
        for (let k = 0; k < 28; k++) { const hx = 64 + k * 31, b = Math.abs(Math.sin(t * 4 + k)) * 4, h2 = 20 + hash(k) * 8; R(c, hx, 456 - h2 - b, 22, h2 + 10, '#0e0806'); X.disco(c, hx + 11, 450 - h2 - b, 10, '#0e0806', 2); if (combo > 4 && k % 3 === 0) { R(c, hx + 2, 430 - h2 - b - 16, 4, 18, '#0e0806'); } }
        c.restore();
        // barra de vida do poeta
        placa(c, 616, 76, 268, 40, '#3a2414'); gomos(c, 626, 86, 248, 12, hpP, '#c8a878', 20); px(c, 'POETA', 628, 102, '#e8d8b0', { align: 'left' });
        // trilha de setas
        const LX = 380, LY = 130; R(c, LX - 54, 64, 228, 396, '#1c1008'); R(c, LX - 50, 64, 220, 396, '#2a1a10'); for (let j = 0; j < 4; j++) R(c, LX - 20 + j * 46 - 1, 64, 2, 396, '#3a2414');
        R(c, LX - 50, LY - 20, 220, 40, 'rgba(255,226,74,.12)'); SETAS.forEach((k, j) => seta(c, k, LX - 20 + j * 46, LY, 3, '#6a5a4a', '#1a0e08'));
        for (const q of notas) { if (q.feito === 1) continue; const y = LY + (q.t - tt) * 360; if (y < 60 || y > 470) continue; const j = SETAS.indexOf(q.k), x = LX - 20 + j * 46;
          if (q.bala) { X.disco(c, x, y, 20, '#1a0e08', 4); X.disco(c, x, y, 16, Math.sin(t * 20) > 0 ? '#ff3a2a' : '#ffe24a', 4); seta(c, 'down', x, y, 3, '#ffffff'); } else seta(c, q.k, x, y, 3, q.feito === -1 ? '#5a5a5a' : COR_SETA[q.k]); }
        if (msgT) px(c, msg, W / 2, 470 - 60, '#ffe24a', { s: 3, sombra: '#000' }); if (combo > 2) px(c, 'COMBO ' + combo, LX + 60, 92, '#ffd24a', { s: 2, sombra: '#000' }); rodape(c, o.dica); c.restore(); } };
    return o;
  }

  /* =====================================================================
     9. O COFRE DO CONTADOR — a senha tem 4 números (as pistas dizem o ano)
     ===================================================================== */
  function cofre(opts = {}) {
    const senha = String(opts.senha || '1989').split('').map(Number); let d = [0, 0, 0, 0], i = 0, tt = 0, erro = 0, ok = 0, tempo = opts.tempo || 25;
    const o = { nome: 'O COFRE', dica: 'Cima/baixo mudam o número · lados trocam · J confirma', fim: null,
      update(dt, inp) { if (o.fim) return; tt += dt; erro = Math.max(0, erro - dt); if (ok) { ok += dt; if (ok > 1.2) o.fim = { ok: true }; return; } tempo -= dt; if (tempo <= 0) { opts.ferir?.(12); o.fim = { ok: false }; return; }
        if (inp.aperta.has('left')) i = (i + 3) % 4; if (inp.aperta.has('right')) i = (i + 1) % 4; if (inp.aperta.has('up')) d[i] = (d[i] + 1) % 10; if (inp.aperta.has('down')) d[i] = (d[i] + 9) % 10;
        if (inp.aperta.has('a')) { if (d.join('') === senha.join('')) ok = .001; else { erro = .6; opts.ferir?.(8); } } },
      draw(c, t) { moldura(c, 'O COFRE DA FIRMA', '#a8e8a8');
        // a sala do cofre: chapas de aço rebitadas
        for (let y = 64; y < 460; y += 66) for (let x = 56; x < 904; x += 106) { R(c, x, y, 106, 66, '#1e2226'); R(c, x + 2, y + 2, 102, 62, '#2e3438'); R(c, x + 2, y + 2, 102, 4, '#3e4448'); for (const [a, b] of [[6, 8], [94, 8], [6, 54], [94, 54]]) { R(c, x + a, y + b, 4, 4, '#5a6066'); R(c, x + a + 2, y + b + 2, 2, 2, '#14181c'); } }
        // a porta do cofre
        R(c, 252, 82, 456, 362, '#0e1012'); R(c, 260, 90, 440, 346, '#4a525a'); R(c, 260, 90, 440, 6, '#6a727a'); R(c, 260, 430, 440, 6, '#343a40'); for (let k = 0; k < 8; k++) { R(c, 268, 110 + k * 40, 8, 8, '#8a9298'); R(c, 684, 110 + k * 40, 8, 8, '#8a9298'); }
        for (let k = 0; k < 3; k++) { R(c, 700, 140 + k * 100, 22, 30, '#2a2e34'); R(c, 702, 142 + k * 100, 18, 26, '#6a727a'); R(c, 702, 142 + k * 100, 18, 4, '#8a9298'); }
        // o disco: anéis, rebites e a roda de manopla girando
        const giro = d.reduce((a, b) => a + b, 0) * .3 + (ok ? ok * 6 : 0), cx = 480, cy = 196;
        X.disco(c, cx, cy, 82, '#14181c', 4); X.disco(c, cx, cy, 76, '#5a6268', 4); X.anel(c, cx, cy, 76, 8, '#3a4248', 4); X.disco(c, cx - 6, cy - 6, 54, '#6a7278', 4); X.disco(c, cx, cy, 50, '#4a5258', 4);
        for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; R(c, Math.round((cx + Math.cos(a) * 66) / 4) * 4 - 2, Math.round((cy + Math.sin(a) * 66) / 4) * 4 - 2, 6, 6, '#9aa2a8'); }
        for (let k = 0; k < 10; k++) { const a = k / 10 * TAU + giro; R(c, Math.round((cx + Math.cos(a) * 42) / 2) * 2 - 2, Math.round((cy + Math.sin(a) * 42) / 2) * 2 - 2, 4, 4, '#d8d8e0'); }
        for (let k = 0; k < 3; k++) { const a = k / 3 * TAU + giro; X.linha(c, cx, cy, cx + Math.cos(a) * 34, cy + Math.sin(a) * 34, '#c8a030', 6); X.disco(c, cx + Math.cos(a) * 36, cy + Math.sin(a) * 36, 6, '#e8c24c', 2); }
        X.disco(c, cx, cy, 12, '#14181c', 2); X.disco(c, cx, cy, 9, '#e8c24c', 2); R(c, cx - 4, cy - 6, 4, 4, '#fff2a0'); R(c, cx - 2, cy - 92, 4, 12, '#ff3a2a');
        // os quatro rolos de número
        R(c, 316, 286, 328, 100, '#14181c'); R(c, 320, 290, 320, 92, '#2a2e34');
        d.forEach((n, j) => { const x = 360 + j * 80, sel = j === i; R(c, x - 32, 298, 64, 76, sel ? '#ffe24a' : '#0a0c0e'); R(c, x - 28, 302, 56, 68, erro ? '#5a1a1a' : ok ? '#1a5a2a' : '#0e1216'); R(c, x - 28, 302, 56, 12, 'rgba(255,255,255,.06)'); R(c, x - 28, 358, 56, 12, 'rgba(0,0,0,.3)'); px(c, String((n + 9) % 10), x, 302, 'rgba(168,232,168,.25)', { s: 2 }); px(c, String(n), x, 318, ok ? '#8aff8a' : '#a8e8a8', { s: 5 }); px(c, String((n + 1) % 10), x, 358, 'rgba(168,232,168,.25)', { s: 2 }); if (sel) { seta(c, 'up', x, 288 - (Math.sin(t * 8) > 0 ? 2 : 0), 2, '#ffe24a'); seta(c, 'down', x, 384 + (Math.sin(t * 8) > 0 ? 2 : 0), 2, '#ffe24a'); } });
        if (erro) for (let k = 0; k < 6; k++) { const x = 280 + hash(k + Math.floor(t * 20)) * 400; X.raio(c, x, 96, x + (hash(k + 5) - .5) * 80, 430, '#8ae8ff', 4, k * 7 + Math.floor(t * 20), 24); }
        if (ok) X.brilho(c, cx, cy, 160, '160,255,160', .4, 8, 5);
        gomos(c, 280, 402, 400, 10, clamp(tempo / (opts.tempo || 25), 0, 1), tempo < 6 ? '#ff3a2a' : '#a8e8a8', 25); px(c, ok ? 'ABRIU!' : erro ? 'CHOQUE!' : 'QUE ANO A CIDADE NUNCA ESQUECEU?', W / 2, 420, ok ? '#8aff8a' : '#e8d8b0', { s: 2, sombra: '#000' }); rodape(c, o.dica); } };
    return o;
  }

  const LISTA = { fiacao, acaraje, pescaria, volei, quebracacau, jangada, hack, repente, cofre };
  window.IlheusMini = Object.freeze({ criar: (id, opts) => LISTA[id]?.(opts || {}) || null, lista: () => Object.keys(LISTA), seta, COR_SETA });
})();
