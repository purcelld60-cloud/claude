/* Fliperama da Roça: minigames 2D em pixel art, sozinho ou em dupla no mesmo aparelho.
   - Abre pelo menu inicial, pela pausa, pelo INVENTÁRIO e pelas máquinas de fliperama nos mapas.
   - Cada jogo tem regras e controles antes de começar, contagem regressiva, placar, ranking local
     (top 5 com iniciais), medalhas de bronze/prata/ouro e fichas.
   - Dupla: P1 no teclado WASD + J/K, P2 nas setas + Enter/Shift direito; dois controles (gamepad)
     também funcionam; no celular cada jogador ganha seu próprio direcional e botões.
   - Enquanto está aberto, a campanha fica parada (não conta tempo) e o jogo ignora as teclas.
   Progresso salvo só neste aparelho: 'daroca-fliperama-v1'. Não mexe no save da campanha.
   Para criar um minigame novo, veja docs/FLIPERAMA.md: é só acrescentar um objeto em GAMES. */
(() => {
  'use strict';
  if (window.Fliperama) return;
  const W = 960, H = 540, LW = 480, LH = 270, KEY = 'daroca-fliperama-v1';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), irnd = (a, b) => Math.floor(rnd(a, b + 1));
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const MEDALS = ['', 'BRONZE', 'PRATA', 'OURO'], MEDAL_COL = ['#7a7a7a', '#c98a4a', '#cfd6dc', '#ffd75a'];

  /* ---------------- dados salvos ---------------- */
  let data = { fichas: 0, games: {}, unlocked: ['daroca', 'reeis'], avatar: ['daroca', 'reeis'] };
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && typeof d === 'object') data = { fichas: Number(d.fichas) || 0, games: d.games && typeof d.games === 'object' ? d.games : {}, unlocked: Array.isArray(d.unlocked) ? d.unlocked : ['daroca', 'reeis'], avatar: Array.isArray(d.avatar) && d.avatar.length === 2 ? d.avatar : ['daroca', 'reeis'] }; } catch (e) {}
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} };
  const rec = (id) => (data.games[id] = data.games[id] || { solo: [], duo: [], medal: 0, plays: 0, wins: [0, 0] });

  /* ---------------- sons sintetizados ---------------- */
  let actx = null, muted = false;
  function sfx(name) {
    if (net && net.role === 'host' && net.sfx.length < 20) net.sfx.push(name);
    if (tv) tvBuzz(name);
    if (muted) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume();
      const now = actx.currentTime, out = actx.createGain(); out.gain.value = .045 * (window.DarocaAudio?.sfx?.() ?? 1); out.connect(actx.destination);
      const tone = (f, f2, d, type = 'square', at = 0, vol = 1) => { const o = actx.createOscillator(), g = actx.createGain(); o.type = type; o.frequency.setValueAtTime(f, now + at); if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(30, f2), now + at + d); g.gain.setValueAtTime(vol, now + at); g.gain.exponentialRampToValueAtTime(.001, now + at + d); o.connect(g); g.connect(out); o.start(now + at); o.stop(now + at + d + .02); };
      const noise = (d, vol = 1, at = 0) => { const len = Math.floor(actx.sampleRate * d), buf = actx.createBuffer(1, len, actx.sampleRate), ch = buf.getChannelData(0); for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len); const s = actx.createBufferSource(), g = actx.createGain(); s.buffer = buf; g.gain.value = vol; s.connect(g); g.connect(out); s.start(now + at); };
      ({
        pick: () => { tone(880, 1320, .08); tone(1320, 1760, .08, 'square', .06); },
        hit: () => { tone(220, 110, .12); noise(.06, .5); },
        bounce: () => tone(520, 480, .05),
        break: () => { noise(.12, .7); tone(330, 160, .1, 'triangle'); },
        lose: () => { tone(330, 220, .18); tone(220, 110, .3, 'square', .16); },
        win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, f, .16, 'square', i * .1)),
        tick: () => tone(660, 660, .05),
        go: () => tone(990, 990, .25),
        move: () => tone(330, 330, .03, 'triangle', 0, .6),
        pull: () => tone(180 + Math.random() * 40, 120, .06, 'triangle'),
        power: () => [660, 880, 1100].forEach((f, i) => tone(f, f * 1.1, .07, 'square', i * .05)),
        crow: () => { tone(520, 900, .18, 'sawtooth'); tone(900, 700, .25, 'sawtooth', .2); tone(760, 420, .5, 'sawtooth', .46); },
        fake: () => { tone(400, 380, .08, 'sawtooth'); tone(420, 360, .1, 'sawtooth', .12); },
        menu: () => tone(440, 660, .06),
        boom: () => { noise(.32, 1); tone(150, 40, .38, 'triangle'); },
        // vinheta da entrada no fliperama: arpejo subindo, baixo andando e um acorde aberto no fim
        abertura: () => { [523, 659, 784, 1047, 988, 784, 880, 1175].forEach((f, i) => tone(f, f, .1, 'square', i * .09, .55)); [131, 165, 196, 220].forEach((f, i) => tone(f, f, .17, 'triangle', i * .18, .9)); [1047, 1319, 1568].forEach((f) => tone(f, f * 1.003, .5, 'square', .78, .35)); tone(262, 262, .5, 'triangle', .78, .9); noise(.5, .12, .05); },
        zap: () => tone(1500, 320, .07, 'sawtooth', 0, .5)
      }[name] || (() => tone(500, 500, .05)))();
    } catch (e) {}
  }

  /* ---------------- entrada: P1 e P2 ---------------- */
  const keys = {}, touch = [0, 1, 2, 3].map(() => ({ x: 0, y: 0, a: false, b: false }));
  const P = [0, 1, 2, 3].map(() => ({ x: 0, y: 0, a: false, b: false, ap: false, bp: false, dirs: [], px: 0, py: 0, pa: false, pb: false }));
  let solo = true, anyPress = { a: false, b: false, back: false, up: false, down: false, left: false, right: false };
  const K1 = { up: ['KeyW'], down: ['KeyS'], left: ['KeyA'], right: ['KeyD'], a: ['KeyJ', 'Space'], b: ['KeyK'] };
  const K2 = { up: ['ArrowUp'], down: ['ArrowDown'], left: ['ArrowLeft'], right: ['ArrowRight'], a: ['Enter', 'NumpadEnter', 'Period', 'Numpad0'], b: ['ShiftRight', 'Comma', 'Numpad1'] };
  const latch = new Set(), held = (list) => list.some((k) => keys[k] || latch.has(k)); // latch: toque rápido entre dois quadros também conta
  function readPads() {
    const out = [null, null, null, null];
    try { const pads = [...(navigator.getGamepads?.() || [])].filter(Boolean); pads.slice(0, 4).forEach((g, i) => { const ax = g.axes[0] || 0, ay = g.axes[1] || 0, bt = (n) => !!g.buttons[n]?.pressed; out[i] = { x: (ax < -.4 || bt(14) ? -1 : ax > .4 || bt(15) ? 1 : 0), y: (ay < -.4 || bt(12) ? -1 : ay > .4 || bt(13) ? 1 : 0), a: bt(0), b: bt(1) || bt(2), start: bt(9) }; }); } catch (e) {}
    return out;
  }
  function pollInput() {
    const pads = readPads();
    for (let i = 0; i < 4; i++) {
      const p = P[i], k = i === 0 ? K1 : i === 1 ? K2 : {}, both = (solo || !!net || !!tv) && i === 0; // sozinho (ou na TV): P1 também usa as setas e Enter
      if (i > 1) for (const n of ['up', 'down', 'left', 'right', 'a', 'b']) k[n] = k[n] || [];
      const kk = (n) => held(k[n]) || (both && held(K2[n])), pad = pads[i], t = touch[i];
      let x = (kk('left') ? -1 : 0) + (kk('right') ? 1 : 0) || pad?.x || t.x || t.lx || 0, y = (kk('up') ? -1 : 0) + (kk('down') ? 1 : 0) || pad?.y || t.y || t.ly || 0;
      let a = kk('a') || !!pad?.a || t.a || !!t.la, b = kk('b') || !!pad?.b || t.b || !!t.lb; t.lx = t.ly = 0; t.la = t.lb = false; // toque rápido (mais curto que um quadro) também conta
      if (tv) { const r = tv.take(i); if (r) { x = r.x || x; y = r.y || y; a = a || r.a; b = b || r.b; } }
      if (net && i === 1) { const r = net.role === 'host' ? (net.queue.length ? net.queue.shift() : net.remote) : { x: 0, y: 0, a: false, b: false }; x = r.x; y = r.y; a = r.a; b = r.b; }
      p.ap = a && !p.pa; p.bp = b && !p.pb;
      if (x && x !== p.px) p.dirs.push(x < 0 ? 'l' : 'r'); if (y && y !== p.py) p.dirs.push(y < 0 ? 'u' : 'd');
      if (p.dirs.length > 3) p.dirs.splice(0, p.dirs.length - 3);
      p.x = x; p.y = y; p.a = a; p.b = b; p.px = x; p.py = y; p.pa = a; p.pb = b;
    }
    latch.clear();
    const pad0 = pads[0];
    menuNav.start = !!pad0?.start && !menuNav.pstart; menuNav.pstart = !!pad0?.start;
  }
  const menuNav = { start: false, pstart: false };

  /* ---------------- desenho base ---------------- */
  let root = null, cv = null, ctx = null, low = null, g = null, touchUI = null;
  const R = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  /* ---------------- visual neon: fliperama futurista em pixel ----------------
     Paleta escura com linhas de neon (ciano, magenta, amarelo), molduras chanfradas em degrau,
     cenário synthwave (sol listrado, morros, cidade e grade em perspectiva) e tela de tubo (CRT).
     Só desenho: regras, controles e saves dos jogos continuam iguais. */
  const NE = { noite: '#070418', painel: '#100a2c', painelOn: '#2a0f52', ciano: '#3df5ff', magenta: '#ff3df0', amarelo: '#ffe94d', laranja: '#ff9a3d', lima: '#7dff6a', vermelho: '#ff3d6a', roxo: '#9a5cff', tinta: '#05030f', branco: '#f4fbff' };
  const alfa = (col, a) => { if (typeof col !== 'string' || col[0] !== '#') return col; const h = col.length === 4 ? col.replace(/^#(.)(.)(.)$/, '#$1$1$2$2$3$3') : col, n = parseInt(h.slice(1, 7), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
  const hsl = (h, s, l) => { const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)), to = (x) => Math.round(x * 255).toString(16).padStart(2, '0'); return '#' + to(f(0)) + to(f(8)) + to(f(4)); };
  const NEON = new Map();
  // a mesma cor, saturada e acesa como tubo de neon (cinzas e brancos ficam como estão)
  function neon(col, l = .62) {
    if (typeof col !== 'string' || col[0] !== '#' || col.length < 7) return col;
    const key = col + l; let v = NEON.get(key); if (v) return v;
    const n = parseInt(col.slice(1, 7), 16), r = (n >> 16) / 255, gg = ((n >> 8) & 255) / 255, b = (n & 255) / 255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), d = mx - mn;
    if (d < .1) v = col; else { let h = mx === r ? ((gg - b) / d) % 6 : mx === gg ? (b - r) / d + 2 : (r - gg) / d + 4; h *= 60; if (h < 0) h += 360; v = hsl(h, 1, l); }
    NEON.set(key, v); return v;
  }
  // retângulo com os cantos cortados em degraus de 2 px
  function chanfro(c, x, y, w, h, k, col) { x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); k = Math.min(k, Math.floor(Math.min(w, h) / 2 / 2) * 2); for (let i = 0; i <= k; i += 2) R(c, x + k - i, y + i, w - 2 * (k - i), h - 2 * i, col); }
  // brilho: um halo translúcido em volta e o miolo aceso
  const luz = (c, x, y, w, h, col, a = .3, k = 1) => { R(c, x - k, y - k, w + 2 * k, h + 2 * k, alfa(col, a)); R(c, x, y, w, h, col); };
  // as cores quentes do fliperama antigo viram cores frias de tela
  const COR_TXT = { '#fff1ca': '#eaf6ff', '#e8d8b0': '#b9ccff', '#c8b890': '#8ea4e8', '#8a7a6a': '#6c74c0', '#a89878': '#7c88d0', '#d8c8a8': '#a9bdf5', '#f0e0c0': '#d4e4ff', '#fff3a0': '#ffe94d', '#ffd75a': '#ffe94d', '#fff3d0': '#eaf6ff', '#fffaf0': '#f4fbff', '#fff6c8': '#fff6a0', '#3a2a1a': '#eaf6ff', '#2a1a10': '#eaf6ff', '#c8c8e8': '#c8d4ff', '#ffd0f0': '#ffd0fa', '#a06a90': '#7a3a8a', '#ffb0d8': '#ff9af0', '#d8f0ff': '#d8f6ff', '#a8d0f0': '#8fdcff', '#fff': '#ffffff', '#ffffff': '#ffffff' };
  function txt(c, s, x, y, size = 16, col = '#fff1ca', align = 'center', shadow = '#1b1410') {
    col = COR_TXT[col] || neon(col, .7); x = Math.round(x); y = Math.round(y); s = String(s);
    c.font = `${size}px Pixel, monospace`; c.textAlign = align; c.textBaseline = 'middle';
    if (size >= 20) { const o = size >= 36 ? 3 : 2; c.fillStyle = alfa(NE.magenta, .5); c.fillText(s, x - o, y); c.fillStyle = alfa(NE.ciano, .5); c.fillText(s, x + o, y); } // aberração de cor do tubo
    if (shadow) { const o = size >= 12 ? 2 : 1; c.fillStyle = NE.tinta; c.fillText(s, x + o, y + o); if (size >= 12) { c.fillText(s, x - 1, y); c.fillText(s, x, y - 1); } }
    c.fillStyle = col; c.fillText(s, x, y);
  }
  // molduras: brilho, tubo de neon, painel escuro com linhas de varredura e cantos acesos
  const PAINEL_ON = new Set(['#3a2a40', '#4a7a3a', '#4a3a20']);
  function frame(c, x, y, w, h, fill = '#2a2018', edge = '#e8c27a', inner = '#5a4028') {
    const on = PAINEL_ON.has(fill), branco = fill === '#ffffff', lin = neon(edge);
    chanfro(c, x - 3, y - 3, w + 6, h + 6, 12, alfa(lin, on ? .32 : .2));
    chanfro(c, x, y, w, h, 10, lin); chanfro(c, x + 2, y + 2, w - 4, h - 4, 8, NE.tinta);
    chanfro(c, x + 4, y + 4, w - 8, h - 8, 8, branco ? '#ffffff' : on ? NE.painelOn : NE.painel);
    if (!branco) { for (let yy = y + 8; yy < y + h - 8; yy += 4) R(c, x + 6, yy, w - 12, 1, 'rgba(120,180,255,.045)'); R(c, x + 12, y + 6, w - 24, 2, alfa(lin, .28)); R(c, x + 12, y + h - 8, w - 24, 2, alfa(lin, .12)); }
    R(c, x + 12, y, Math.min(18, w / 4), 2, '#ffffff'); R(c, x + w - 12 - Math.min(18, w / 4), y + h - 2, Math.min(18, w / 4), 2, '#ffffff');
  }
  // letreiro: lâmpadas correndo em volta de uma moldura
  function lampadas(c, x, y, w, h, tt, cores = [NE.amarelo, NE.magenta, NE.ciano], baixo = true) {
    const passo = 16, fase = Math.floor(tt * 8); let i = 0;
    const lamp = (lx, ly) => { const on = (i + fase) % 3 === 0, col = cores[i % cores.length]; R(c, lx - 2, ly - 2, 4, 4, on ? col : alfa(col, .25)); if (on) R(c, lx - 3, ly - 3, 6, 6, alfa(col, .25)); i++; };
    for (let lx = x + 14; lx < x + w - 10; lx += passo) lamp(lx, y - 7); for (let ly = y + 6; ly < y + h - 4; ly += passo) lamp(x + w + 7, ly);
    if (baixo) for (let lx = x + w - 14; lx > x + 10; lx -= passo) lamp(lx, y + h + 7); for (let ly = y + h - 6; ly > y + 4; ly -= passo) lamp(x - 7, ly);
  }

  /* cenário synthwave em 480x270, guardado em cache por opção (céu e morros/chão) */
  const CENA = new Map();
  function camadaNova() { const cv2 = document.createElement('canvas'); cv2.width = LW; cv2.height = LH; const x = cv2.getContext('2d'); x.imageSmoothingEnabled = false; return [cv2, x]; }
  function cenaSynth(gc, tt, o = {}) {
    const hz = o.h || 150, sol = o.sol !== false, rs = o.manha ? 54 : 44, cys = hz - (o.manha ? 16 : 8), key = [hz, o.cidade ? 1 : 0, o.manha ? 1 : 0, o.grade === false ? 0 : 1, o.montes === false ? 0 : 1, sol ? 1 : 0].join('|');
    let k = CENA.get(key);
    if (!k) {
      const [ceu, a] = camadaNova(), [frente, b] = camadaNova();
      const bandas = o.manha ? ['#1a0a3a', '#2c0f52', '#4a1460', '#6e1c6a', '#94286e', '#bc3a6c', '#e05a62', '#f6845a', '#ffae5a', '#ffd06a'] : ['#05020f', '#080418', '#0c0522', '#12072e', '#1a093a', '#240b48', '#320d56', '#440f62', '#5c126c', '#7a1672'];
      const bh = Math.ceil(hz / bandas.length); bandas.forEach((col, i) => R(a, 0, i * bh, LW, bh + 1, col));
      for (let i = 1; i < bandas.length; i++) for (let x = (i % 2) * 2; x < LW; x += 4) R(a, x, i * bh - 1, 2, 1, bandas[i]); // pontilhado entre as faixas
      if (sol) for (const m of [22, 13, 6]) for (let y = -(rs + m); y < rs + m; y += 2) { if (cys + y >= hz) break; const w = Math.round(Math.sqrt((rs + m) ** 2 - y * y)); R(a, 240 - w, cys + y, w * 2, 2, alfa(o.manha ? '#ffb45a' : NE.magenta, .07)); }
      if (o.montes !== false) {
        const morro = (amp, per, base, seed) => (x) => Math.round(base - amp * (.55 + .45 * Math.sin(x * per + seed)) * (.6 + .4 * Math.abs(Math.sin(x * per * 2.7 + seed * 3))));
        const m1 = morro(46, .021, hz, 1.3), m2 = morro(30, .034, hz, 4.1);
        for (let x = 0; x < LW; x += 2) { const y1 = m1(x); R(b, x, y1, 2, hz - y1, o.manha ? '#3a1050' : '#1c0838'); R(b, x, y1, 2, 1, alfa(NE.magenta, .9)); }
        for (let x = 0; x < LW; x += 2) { const y2 = m2(x + 90); R(b, x, y2, 2, hz - y2, o.manha ? '#26093e' : '#10052a'); R(b, x, y2, 2, 1, NE.ciano); }
      }
      if (o.cidade) for (let i = 0, x = 0; x < LW; i++) { const w = 14 + Math.floor(hash(i * 3.1) * 22), hh = 18 + Math.floor(hash(i * 7.7) * 46) + (Math.abs(x - 240) > 120 ? 10 : 0), y = hz - hh, gap = Math.abs(x + w / 2 - 240) < 70 ? 1 : 0;
        if (!gap) { R(b, x, y, w, hh, '#0a0420'); R(b, x, y, w, 1, alfa(i % 2 ? NE.ciano : NE.magenta, .8)); for (let wy = y + 4; wy < hz - 3; wy += 5) for (let wx = x + 3; wx < x + w - 3; wx += 4) if (hash(wx * 1.7 + wy * 3.3) > .62) R(b, wx, wy, 2, 2, ['#3df5ff', '#ff3df0', '#ffe94d', '#9a5cff'][Math.floor(hash(wx + wy) * 4)] + 'b0'); if (hash(i) > .7) R(b, x + Math.floor(w / 2), y - 6, 1, 6, alfa(NE.vermelho, .9)); }
        x += w + 2 + Math.floor(hash(i * 5.3) * 6); }
      R(b, 0, hz, LW, LH - hz, o.manha ? '#1c0636' : '#0a0320');
      if (o.grade !== false) for (let i = -14; i <= 14; i++) for (let y = hz + 1; y < LH; y++) { const x = Math.round(240 + i * (6 + 54 * (y - hz) / (LH - hz))); R(b, x, y, 1, 1, alfa(NE.magenta, .25 + .55 * (y - hz) / (LH - hz))); }
      R(b, 0, hz - 1, LW, 1, alfa(NE.magenta, .9)); R(b, 0, hz, LW, 2, alfa(NE.ciano, .8));
      k = { ceu, frente }; CENA.set(key, k);
    }
    gc.drawImage(k.ceu, 0, 0);
    for (let i = 0; i < 46; i++) { const sx = (hash(i * 4.1) * LW) | 0, sy = (hash(i * 9.7) * (hz - 30)) | 0, tw = Math.sin(tt * (1 + hash(i) * 2) + i); if (tw > -.3) R(gc, sx, sy, 1 + (tw > .85 ? 1 : 0), 1 + (tw > .85 ? 1 : 0), o.manha ? 'rgba(255,240,220,.7)' : 'rgba(220,240,255,.85)'); }
    if (sol) { // sol listrado: faixas que vão abrindo perto do horizonte
      const r = rs, cy = cys, cx = 240, desce = (tt * 6) % 8;
      for (let y = -r; y <= r; y += 2) { const yy = cy + y; if (yy >= hz) break; const w = Math.round(Math.sqrt(r * r - y * y)), k2 = (y + r) / (2 * r), corte = y > -r * .1 && ((y + r + desce) % 8) < 1 + k2 * 5; if (corte) continue;
        R(gc, cx - w, yy, w * 2, 2, k2 < .3 ? '#fff6a0' : k2 < .55 ? '#ffd23d' : k2 < .75 ? '#ff8a3d' : '#ff3d9a'); }
    }
    gc.drawImage(k.frente, 0, 0);
    if (o.grade !== false) { const fz = (tt * (o.vel || 1) * .8) % 1; for (let z = 1; z < 18; z++) { const zz = z - fz; if (zz <= .35) continue; const y = Math.round(hz + (LH - hz) * .9 / zz); if (y >= LH || y <= hz + 1) continue; R(gc, 0, y, LW, 1, alfa(NE.magenta, Math.min(.9, .2 + .9 / zz))); } }
  }
  // lua cheia em pixel com halo em degraus
  function lua(g2, cx, cy, r) { for (const [m, a] of [[8, .06], [4, .1]]) for (let y = -(r + m); y <= r + m; y++) { const w = Math.round(Math.sqrt(Math.max(0, (r + m) ** 2 - y * y))); R(g2, cx - w, cy + y, w * 2, 1, `rgba(255,246,192,${a})`); }
    for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(Math.max(0, r * r - y * y))); R(g2, cx - w, cy + y, w * 2, 1, y < -r * .4 ? '#fffbe0' : '#fff2b8'); } R(g2, cx - Math.round(r * .3), cy - Math.round(r * .2), Math.max(2, Math.round(r * .4)), Math.max(2, Math.round(r * .3)), '#e8dca0'); R(g2, cx + Math.round(r * .2), cy + Math.round(r * .3), 2, 2, '#e8dca0'); }
  let fundoCv = null, fundoG = null, crtCv = null;
  function fundoMenu(c, o) {
    if (salao.ok !== false) { try { desenhaSalao(c, false); R(c, 0, 0, W, H, 'rgba(5,3,15,.66)'); return; } catch (e) { salao.ok = false; } }
    if (!fundoCv) { [fundoCv, fundoG] = camadaNova(); }
    cenaSynth(fundoG, t, { h: 226, cidade: true, ...o }); c.save(); c.imageSmoothingEnabled = false; c.drawImage(fundoCv, 0, 0, W, H); c.restore();
    R(c, 0, 0, W, H, 'rgba(5,3,15,.5)');
  }
  // tela de tubo: linhas de varredura e cantos escurecidos em degraus (pintado uma vez só)
  function crt(c) {
    if (!crtCv) { crtCv = document.createElement('canvas'); crtCv.width = W; crtCv.height = H; const x = crtCv.getContext('2d');
      for (let y = 1; y < H; y += 2) R(x, 0, y, W, 1, 'rgba(0,0,12,.13)');
      for (let i = 0; i < 6; i++) { const m = i * 6, a = .1 - i * .014; x.fillStyle = `rgba(4,2,14,${a})`; x.fillRect(0, 0, W, m + 6); x.fillRect(0, H - m - 6, W, m + 6); x.fillRect(0, 0, m + 6, H); x.fillRect(W - m - 6, 0, m + 6, H); } }
    c.drawImage(crtCv, 0, 0);
  }
  function hero(c, type, x, y, opt = {}) { try { window.Art?.drawCharacter?.(c, type, x, y, { facing: 1, frame: 0, scale: 1, grounded: true, ...opt }); } catch (e) {} }
  // Personagens do fliperama: Da Roça e Reeis de começo; os outros saem na LOJA com fichas (só no fliperama).
  const AV_NAMES = { daroca: 'DA ROÇA', reeis: 'REEIS', lucas: 'LUCAS', nikolas: 'NIKOLAS', aica: 'AICA', ravile: 'RAVILE', freddy: 'FREDDY', dede: 'DEDÉ', caleb: 'CALEB', mota: 'MOTA', menezes: 'MENEZES', nicolas: 'NICOLAS', rayssa: 'RAYSSA', allef: 'ALLEF' };
  const SHOP = [['daroca', 0], ['reeis', 0], ['lucas', 10], ['nikolas', 15], ['aica', 20], ['ravile', 20], ['freddy', 25], ['dede', 25], ['caleb', 30], ['mota', 30], ['menezes', 35], ['nicolas', 35], ['rayssa', 35], ['allef', 40]];
  const DEF_AV = ['daroca', 'reeis', 'lucas', 'aica'], avOf = (i) => tv?.av?.[i]?.type || (i < 2 ? net?.av?.[i] || data.avatar[i] : DEF_AV[i]);
  const PLAYER_TYPES = { get 0() { return avOf(0); }, get 1() { return avOf(1); }, get 2() { return avOf(2); }, get 3() { return avOf(3); } }, PLAYER_COL = ['#ffb347', '#7ad1ff', '#8ad070', '#ff8fb0'], PLAYER_NAME = { get 0() { return AV_NAMES[PLAYER_TYPES[0]] || 'P1'; }, get 1() { return AV_NAMES[PLAYER_TYPES[1]] || 'P2'; }, get 2() { return AV_NAMES[PLAYER_TYPES[2]] || 'P3'; }, get 3() { return AV_NAMES[PLAYER_TYPES[3]] || 'P4'; } };
  const NP = (st) => st.np || (st.mode === 'duo' ? 2 : 1);
  function scoreBar(c, vals, label) { const n = vals.length; vals.forEach((v, i) => { const x = n <= 2 ? (i ? W - 70 : 20) : 20 + i * ((W - 90) / n); txt(c, (label ? label(i) : PLAYER_NAME[i] + ' ') + v, x, 18, n > 2 ? 11 : 14, PLAYER_COL[i], n <= 2 && i ? 'right' : 'left'); }); }
  const cpuType = () => (data.avatar[0] === 'nikolas' ? 'lucas' : 'nikolas'), cpuName = () => AV_NAMES[cpuType()];


  /* ---------------- kit de impacto dos minijogos ----------------
     Brilhos em 480x270 (st.luzes): faíscas que voam e caem, anéis que abrem e estrelinhas.
     st.flash pisca a tela, st.para dá uma paradinha no impacto e st.pop aceita cor e tamanho.
     Tudo é dado simples, para o modo online mandar junto com o estado. */
  const FX = {
    faisca(st, x, y, cor, n = 8, f = 90) { const L = st.luzes || (st.luzes = []); for (let k = 0; k < n && L.length < 160; k++) { const a = rnd(0, Math.PI * 2), v = rnd(f * .35, f); L.push({ k: 0, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - f * .35, t: 0, v: rnd(.35, .75), c: cor }); } },
    anel(st, x, y, cor, r = 20, v = .38) { const L = st.luzes || (st.luzes = []); if (L.length < 160) L.push({ k: 1, x, y, r, t: 0, v, c: cor }); },
    estrela(st, x, y, cor) { const L = st.luzes || (st.luzes = []); if (L.length < 160) L.push({ k: 2, x, y, t: 0, v: .45, c: cor }); },
    texto(st, x, y, s, cor, grande) { st.pop.push({ x, y, s, t: 0, cor, g: grande ? 1 : 0 }); },
    batida(st, forca = 1) { st.shake = Math.max(st.shake, .08 + forca * .1); st.para = Math.max(st.para || 0, .025 + forca * .03); },
    clarao(st, cor = '#ffffff', a = .45) { st.flash = { c: cor, a, t: 0 }; },
    update(st, dt) { const L = st.luzes; if (L && L.length) { for (const f of L) { f.t += dt; if (f.k === 0) { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 240 * dt; f.vx *= .985; } } st.luzes = L.filter((f) => f.t < f.v); } if (st.flash) { st.flash.t += dt; if (st.flash.t > .25) st.flash = null; } },
    draw(g2, st) {
      for (const f of st.luzes || []) { const k = 1 - f.t / f.v;
        if (f.k === 0) { const s = k > .55 ? 2 : 1; R(g2, f.x - s / 2, f.y - s / 2, s, s, k > .3 ? f.c : alfa(f.c, .6)); }
        else if (f.k === 1) { const r = f.r * (1 - k * k) + 2, n = Math.max(10, Math.round(r * 1.4)); for (let a = 0; a < n; a++) { const an = a / n * Math.PI * 2; R(g2, Math.round(f.x + Math.cos(an) * r), Math.round(f.y + Math.sin(an) * r * .8), 1, 1, alfa(f.c, .25 + k * .75)); } }
        else { const r = Math.round(2 + (1 - k) * 4); R(g2, f.x - r, f.y, r * 2 + 1, 1, alfa(f.c, k)); R(g2, f.x, f.y - r, 1, r * 2 + 1, alfa(f.c, k)); R(g2, f.x - 1, f.y - 1, 3, 3, alfa('#ffffff', k)); } }
    }
  };
  /* ---------------- minigames ---------------- */
  // Cada jogo: init(st), update(st, dt), drawLow(g, st) em 480x270, drawMain(c, st) em 960x540 (texto e personagens).
  const GAMES = [];

  // 1. MINHOCA DO CAFEZAL (estilo "cobrinha")
  GAMES.push({
    id: 'minhoca', name: 'MINHOCA DO CAFEZAL', sub: 'Coma café, cresça e não se enrole.', color: '#e86a8a', duo: 'versus', max: 4,
    medals: [200, 600, 1200],
    rules: ['Coma café para crescer. Grãos seguidos (em 2,5 s) fazem COMBO até x5.', 'A cada 6 grãos vem uma COLHEITA nova: pedras no caminho e, depois, tocas de tatu que levam de um lado ao outro.', 'Pimenta: rápida e pontos x2. Café expresso: tudo devagar. Milho dourado +50.'],
    rulesDuo: ['Cada um tem sua minhoca e come o que achar.', 'Quem bater em corpo, pedra ou cerca primeiro perde.', 'Pimenta deixa a sua minhoca mais rápida; o expresso deixa todo mundo devagar.'],
    controls: ['Direcional: virar a minhoca'],
    init(st) {
      st.cols = 58; st.rows = 30; st.ox = 8; st.oy = 18; st.cell = 8; st.food = []; st.gold = null; st.goldT = 10; st.rocks = []; st.portais = []; st.itens = []; st.itemT = 7; st.lento = 0; st.nivel = 1; st.comidos = 0;
      const mk = (x, y, dx, col, head) => ({ body: [0, 1, 2, 3].map((i) => ({ x: x - dx * i, y })), dir: { x: dx, y: 0 }, q: [], alive: true, col, head, eat: 0, acc: 0, turbo: 0, combo: 0, comboT: 0 });
      const starts = [[8, 8, 1, '#ff8fb0', '#e8507a'], [49, 21, -1, '#8fe0ff', '#3a9ad0'], [8, 21, 1, '#b8f08a', '#5aa83a'], [49, 8, -1, '#fff09a', '#d0a830']]; st.worms = st.mode === 'duo' ? starts.slice(0, NP(st)).map((a) => mk(...a)) : [mk(10, 15, 1, '#ff8fb0', '#e8507a')];
      for (let i = 0; i < 3; i++) this.spawn(st);
    },
    free(st, x, y) { return !st.worms.some((w) => w.body.some((b) => b.x === x && b.y === y)) && !st.food.some((f) => f.x === x && f.y === y) && !st.rocks.some((r) => r.x === x && r.y === y) && !st.portais.some((r) => Math.abs(r.x - x) + Math.abs(r.y - y) < 2) && !st.itens.some((r) => r.x === x && r.y === y); },
    livre(st, longe = 0) { for (let k = 0; k < 300; k++) { const x = irnd(1, st.cols - 2), y = irnd(1, st.rows - 2); if (this.free(st, x, y) && st.worms.every((w) => Math.abs(w.body[0].x - x) + Math.abs(w.body[0].y - y) >= longe)) return { x, y }; } return null; },
    spawn(st) { const c = this.livre(st); if (c) st.food.push(c); },
    // colheita nova: pedras no caminho e, a partir da terceira, as tocas de tatu
    subir(st) {
      st.nivel++; st.banner = { s: 'COLHEITA ' + st.nivel, t: 1.4 }; sfx('win');
      for (let k = 0; k < Math.min(4, 1 + st.nivel) && st.rocks.length < 22; k++) { const c = this.livre(st, 7); if (c) { st.rocks.push(c); FX.anel(st, st.ox + c.x * 8 + 4, st.oy + c.y * 8 + 4, '#c8d0ff', 12); } }
      if (st.nivel >= 3 && !st.portais.length) { const a = { x: 2, y: 15 }, b = { x: st.cols - 3, y: 14 }; if (this.free(st, a.x, a.y) && this.free(st, b.x, b.y)) { st.portais = [a, b]; FX.texto(st, 240, 140, 'TOCAS DE TATU!', NE.ciano, true); } }
    },
    come(st, w, i, h) {
      const px = st.ox + h.x * 8 + 4, py = st.oy + h.y * 8 + 4;
      const pts = (base) => { w.combo = w.comboT > 0 ? Math.min(5, w.combo + 1) : 1; w.comboT = 2.5; const v = base * w.combo * (w.turbo > 0 ? 2 : 1); st.score[i] += v; return v; };
      const fi = st.food.findIndex((f) => f.x === h.x && f.y === h.y);
      if (fi >= 0) { st.food.splice(fi, 1); this.spawn(st); w.eat += 2; const v = pts(10); sfx('pick'); FX.texto(st, px, py - 4, '+' + v, w.combo > 1 ? NE.amarelo : '#ffd0e0'); FX.faisca(st, px, py, '#ff5a9a', 6, 70); if (w.combo > 1) FX.texto(st, px, py - 14, 'COMBO x' + w.combo, NE.amarelo);
        st.comidos++; if (st.comidos % 6 === 0) this.subir(st); }
      if (st.gold && st.gold.x === h.x && st.gold.y === h.y) { st.gold = null; w.eat += 4; const v = pts(50); sfx('power'); FX.texto(st, px, py - 4, '+' + v, NE.amarelo, true); FX.anel(st, px, py, NE.amarelo, 26); FX.faisca(st, px, py, NE.amarelo, 12, 110); FX.clarao(st, NE.amarelo, .2); }
      const ii = st.itens.findIndex((f) => f.x === h.x && f.y === h.y);
      if (ii >= 0) { const it = st.itens.splice(ii, 1)[0]; sfx('power'); FX.anel(st, px, py, it.k === 'pimenta' ? NE.vermelho : NE.ciano, 30);
        if (it.k === 'pimenta') { w.turbo = 5; FX.texto(st, px, py - 6, 'PIMENTA! PONTOS x2', NE.vermelho, true); FX.faisca(st, px, py, NE.vermelho, 14, 120); }
        else { st.lento = 5; st.score[i] += 30; FX.texto(st, px, py - 6, 'EXPRESSO! TUDO DEVAGAR', NE.ciano, true); FX.clarao(st, NE.ciano, .2); } }
    },
    morre(st, w) { w.alive = false; w.deadAt = st.t; sfx('lose'); FX.batida(st, 2); FX.clarao(st, '#ff3d6a', .3); w.body.forEach((b, j) => { if (j % 2 === 0) FX.faisca(st, st.ox + b.x * 8 + 4, st.oy + b.y * 8 + 4, j ? neon(w.col, .66) : '#ffffff', 3, 80); }); },
    update(st, dt) {
      st.worms.forEach((w, i) => { const p = P[i]; while (p.dirs.length) { const d = p.dirs.shift(), v = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] }[d], last = w.q.length ? w.q[w.q.length - 1] : w.dir; if (v[0] === -last.x && v[1] === -last.y || v[0] === last.x && v[1] === last.y) continue; if (w.q.length < 2) w.q.push({ x: v[0], y: v[1] }); } });
      st.goldT -= dt; if (!st.gold && st.goldT <= 0) { const c = this.livre(st); if (c) st.gold = { ...c, life: 6 }; st.goldT = 14; }
      if (st.gold) { st.gold.life -= dt; if (st.gold.life <= 0) st.gold = null; }
      st.itemT -= dt; if (st.itemT <= 0) { st.itemT = rnd(9, 14); const c = this.livre(st, 4); if (c) st.itens.push({ ...c, k: Math.random() < .55 ? 'pimenta' : 'expresso', life: 7 }); }
      for (const it of st.itens) it.life -= dt; st.itens = st.itens.filter((it) => it.life > 0);
      st.lento = Math.max(0, st.lento - dt);
      const len = Math.max(...st.worms.map((w) => w.body.length)), base = st.mode === 'duo' ? .1 : Math.max(.055, .12 - len * .0016 - (st.nivel - 1) * .003);
      st.worms.forEach((w, i) => {
        if (!w.alive) return; w.turbo = Math.max(0, w.turbo - dt); w.comboT -= dt; if (w.comboT <= 0) w.combo = 0;
        w.acc += dt; const per = base * (w.turbo > 0 ? .72 : 1) * (st.lento > 0 ? 1.5 : 1); if (w.acc < per) return; w.acc = 0;
        if (w.q.length) w.dir = w.q.shift();
        let h = { x: w.body[0].x + w.dir.x, y: w.body[0].y + w.dir.y };
        const pt = st.portais.findIndex((q) => q.x === h.x && q.y === h.y);
        if (pt >= 0) { const o = st.portais[1 - pt]; FX.anel(st, st.ox + h.x * 8 + 4, st.oy + h.y * 8 + 4, NE.ciano, 16); h = { x: o.x + w.dir.x, y: o.y + w.dir.y }; FX.anel(st, st.ox + o.x * 8 + 4, st.oy + o.y * 8 + 4, NE.ciano, 16); sfx('move'); }
        let dead = h.x < 0 || h.y < 0 || h.x >= st.cols || h.y >= st.rows || st.rocks.some((r) => r.x === h.x && r.y === h.y);
        for (const o of st.worms) for (let j = 0; j < o.body.length - (o === w && !w.eat ? 1 : 0); j++) if (o.body[j].x === h.x && o.body[j].y === h.y) dead = true;
        if (dead) { this.morre(st, w); return; }
        w.body.unshift(h); if (w.eat > 0) w.eat--; else w.body.pop();
        if (w.turbo > 0 && Math.random() < .5) FX.faisca(st, st.ox + w.body[w.body.length - 1].x * 8 + 4, st.oy + w.body[w.body.length - 1].y * 8 + 4, NE.vermelho, 1, 30);
        this.come(st, w, i, h); });
      const dead = st.worms.filter((w) => !w.alive).length;
      if (dead) { if (st.mode === 'solo') st.end({ score: st.score[0], text: 'A minhoca se enrolou na colheita ' + st.nivel + '!' });
        else { const alive = st.worms.map((w, k) => (w.alive ? k : -1)).filter((k) => k >= 0); if (alive.length === 0) st.end({ winner: null, text: 'Bateram juntos: empate!' }); else if (alive.length === 1) st.end({ winner: alive[0], text: PLAYER_NAME[alive[0]] + ' venceu a corrida da minhoca!' }); } }
    },
    drawLow(g, st) {
      // tabuleiro de grade neon: casas escuras, linhas acesas a cada 6 e uma faixa de varredura descendo
      const L = st.cols * 8, A = st.rows * 8;
      R(g, 0, 0, LW, LH, NE.noite); for (let x = 0; x < LW; x += 16) R(g, x, 0, 1, LH, '#0d0730');
      R(g, st.ox, st.oy, L, A, '#0a0524');
      for (let x = 0; x <= st.cols; x++) R(g, st.ox + x * 8, st.oy, 1, A, x % 6 ? '#140b3a' : '#21125a');
      for (let y = 0; y <= st.rows; y++) R(g, st.ox, st.oy + y * 8, L, 1, y % 6 ? '#140b3a' : '#21125a');
      const varre = Math.floor((st.t * 36) % (A + 60)) - 30; if (varre > 0 && varre < A - 6) { R(g, st.ox, st.oy + varre, L, 6, 'rgba(61,245,255,.035)'); R(g, st.ox, st.oy + varre + 5, L, 1, 'rgba(61,245,255,.08)'); }
      for (let x = 0; x < st.cols; x += 6) { const on = (x / 6 + Math.floor(st.t * 4)) % 2; R(g, st.ox + x * 8 + 3, st.oy - 7, 2, 2, on ? NE.magenta : alfa(NE.magenta, .3)); }
      luz(g, st.ox - 4, st.oy - 2, L + 8, 2, NE.ciano); luz(g, st.ox - 4, st.oy + A, L + 8, 2, NE.ciano); luz(g, st.ox - 4, st.oy, 2, A, NE.ciano); luz(g, st.ox + L + 2, st.oy, 2, A, NE.ciano);
      for (const [cx, cy] of [[st.ox - 4, st.oy - 2], [st.ox + L + 2, st.oy - 2], [st.ox - 4, st.oy + A], [st.ox + L + 2, st.oy + A]]) R(g, cx - 1, cy - 1, 4, 4, NE.magenta);
      for (const f of st.food) { const x = st.ox + f.x * 8, y = st.oy + f.y * 8, pulsa = Math.sin(st.t * 5 + f.x + f.y) > 0; R(g, x + 1, y + 1, 6, 7, alfa(NE.vermelho, pulsa ? .38 : .2)); R(g, x + 2, y + 2, 4, 5, NE.vermelho); R(g, x + 3, y + 3, 2, 3, '#ff9ab8'); R(g, x + 3, y + 2, 1, 1, '#ffffff'); R(g, x + 4, y + 1, 1, 2, NE.lima); }
      for (const r of st.rocks || []) { const x = st.ox + r.x * 8, y = st.oy + r.y * 8; R(g, x, y + 1, 8, 7, '#2a2850'); R(g, x + 1, y + 1, 6, 6, '#8a90c0'); R(g, x + 1, y + 1, 6, 2, '#c8d0ff'); R(g, x + 2, y + 4, 2, 1, '#4a4a78'); R(g, x, y + 7, 8, 1, alfa(NE.ciano, .4)); }
      for (const q of st.portais || []) { const x = st.ox + q.x * 8 + 4, y = st.oy + q.y * 8 + 4; for (let a = 0; a < 14; a++) { const an = a / 14 * Math.PI * 2 + st.t * 4, r = 5 + (a % 2); R(g, Math.round(x + Math.cos(an) * r), Math.round(y + Math.sin(an) * r), 1, 1, a % 2 ? NE.ciano : NE.magenta); } R(g, x - 3, y - 3, 6, 6, '#05030f'); R(g, x - 1, y - 1, 2, 2, alfa(NE.ciano, .6 + .4 * Math.sin(st.t * 8))); }
      for (const it of st.itens || []) { if (it.life < 2 && Math.floor(st.t * 8) % 2) continue; const x = st.ox + it.x * 8, y = st.oy + it.y * 8, b = Math.round(Math.sin(st.t * 6)); R(g, x - 2, y - 2 + b, 12, 12, alfa(it.k === 'pimenta' ? NE.vermelho : NE.ciano, .2));
        if (it.k === 'pimenta') { R(g, x + 2, y + 2 + b, 4, 6, '#ff2a3a'); R(g, x + 3, y + 7 + b, 2, 1, '#ff2a3a'); R(g, x + 3, y + 3 + b, 1, 3, '#ff9aa0'); R(g, x + 3, y + b, 2, 2, NE.lima); }
        else { R(g, x + 1, y + 3 + b, 5, 5, '#f4f0e8'); R(g, x + 2, y + 3 + b, 3, 2, '#6a3a1a'); R(g, x + 6, y + 4 + b, 1, 2, '#f4f0e8'); R(g, x + 2, y + b, 1, 2, 'rgba(255,255,255,.6)'); R(g, x + 4, y - 1 + b, 1, 2, 'rgba(255,255,255,.6)'); } }
      if (st.gold) { const x = st.ox + st.gold.x * 8, y = st.oy + st.gold.y * 8, bl = st.gold.life < 2 && Math.floor(st.t * 8) % 2; if (!bl) { const p = (Math.sin(st.t * 8) + 1) / 2; R(g, x - 2, y - 2, 12, 12, alfa(NE.amarelo, .12 + p * .18)); R(g, x + 2, y + 1, 4, 7, NE.amarelo); R(g, x + 3, y + 2, 1, 1, '#ffffff'); R(g, x + 5, y + 4, 1, 1, '#fff8c0'); R(g, x + 1, y + 5, 2, 3, NE.lima); } }
      if (st.lento > 0) { R(g, st.ox, st.oy, st.cols * 8, st.rows * 8, 'rgba(61,180,255,.07)'); for (let y = st.oy + (Math.floor(st.t * 20) % 4); y < st.oy + st.rows * 8; y += 4) R(g, st.ox, y, st.cols * 8, 1, 'rgba(61,245,255,.04)'); }
      st.worms.forEach((w) => { const cb = w.turbo > 0 ? (Math.floor(st.t * 12) % 2 ? '#ff5a3a' : neon(w.col, .66)) : neon(w.col, .66), ch = neon(w.head, .56), morto = !w.alive && Math.floor(st.t * 10) % 2;
        w.body.forEach((b, j) => { const x = st.ox + b.x * 8, y = st.oy + b.y * 8, col = morto ? '#ffffff' : j === 0 ? ch : cb; R(g, x, y, 8, 8, alfa(col, j === 0 ? .35 : .2)); R(g, x + 1, y + 1, 6, 6, col); if (j % 3 === 1) R(g, x + 1, y + 3, 6, 1, ch); R(g, x + 2, y + 2, 2, 1, 'rgba(255,255,255,.6)'); });
        const h = w.body[0], x = st.ox + h.x * 8, y = st.oy + h.y * 8; R(g, x + 2 + Math.max(0, w.dir.x) * 2, y + 2 + Math.max(0, w.dir.y) * 2, 2, 2, '#ffffff'); R(g, x + 3 + Math.max(0, w.dir.x) * 2, y + 3 + Math.max(0, w.dir.y) * 2, 1, 1, NE.tinta); });
    },
    drawMain(c, st) {
      if (st.mode === 'solo') { const w = st.worms[0]; txt(c, 'PONTOS ' + st.score[0] + '   TAMANHO ' + w.body.length + '   COLHEITA ' + st.nivel, W / 2, 16, 14); if (w.combo > 1 && w.comboT > 0) txt(c, 'COMBO x' + w.combo, 860, 16, 12, NE.amarelo, 'right'); }
      else scoreBar(c, st.worms.map((w, i) => (w.alive ? st.score[i] : '✕')));
      if (st.lento > 0) txt(c, 'DEVAGAR ' + Math.ceil(st.lento), W / 2, 528, 10, NE.ciano, 'center', null); else if (st.worms.some((w) => w.turbo > 0)) txt(c, 'PIMENTA!', W / 2, 528, 10, NE.vermelho, 'center', null);
    }
  });

  // 2. PINGUE-PONGUE DO PÁTIO (estilo "pong")
  GAMES.push({
    arrasta: { a: 1 },
    id: 'pong', name: 'PINGUE-PONGUE DO PÁTIO', sub: 'Chinelo na mão, bolinha de papel no ar.', color: '#6ac8a0', duo: 'versus', medals: [600, 1100, 1600],
    rules: ['Rebata a bolinha com o chinelo. Quem fizer 7 pontos ganha.', 'CORTADA: aperte A bem na hora em que a bola chega no seu chinelo. Ela volta em chamas.', 'Acerte os itens do meio com a bola: chinelo gigante, chinelo do outro lento ou bola em zigue-zague.', 'Rally longo (muitas rebatidas seguidas) dá bônus.'],
    rulesDuo: ['Um de cada lado da mesa. Quem fizer 7 pontos vence.', 'A na hora certa: cortada em chamas.', 'O item do meio fica com quem rebateu por último.'],
    controls: ['Cima e baixo: mover o chinelo', 'A: cortada (na hora em que a bola chega)'],
    init(st) { st.pads = [0, 1].map(() => ({ y: 135, vy: 0, h: 34, big: 0, slow: 0, arma: 0, cd: 0 })); st.pts = [0, 0]; st.hits = 0; st.rally = 0; st.maxRally = 0; st.cortadas = 0; st.bonus = 0; st.item = null; st.itemT = 7; st.last = 0; st.serve(st, Math.random() < .5 ? -1 : 1); st.trail = []; },
    update(st, dt) {
      const b = st.ball;
      st.pads.forEach((p, i) => { p.big = Math.max(0, p.big - dt); p.slow = Math.max(0, p.slow - dt); p.arma = Math.max(0, p.arma - dt); p.cd = Math.max(0, p.cd - dt); p.h = p.big > 0 ? 56 : 34;
        const vem = i === 0 ? b.vx < 0 : b.vx > 0, perto = Math.abs(b.x - (i ? LW - 22 : 22)) < 60;
        let want, corta = false;
        if (i === 1 && st.mode === 'solo') { const target = b.vx > 0 ? b.y + Math.sin(st.t * 1.3) * 10 : 135; want = clamp((target - p.y) / 18, -1, 1); const max = .62 + Math.min(.35, st.pts[0] * .05); want = clamp(want, -max, max); corta = vem && perto && st.rally >= 3 && hash(st.hits * 7.3 + st.pts[0]) < .3; }
        else { want = P[i].y; corta = P[i].ap; const dd = st.dedo && st.dedo[i]; if (dd && !P[i].y) want = Math.abs(dd.y - p.y) > 3 ? clamp((dd.y - p.y) / 14, -1, 1) : 0; }
        if (corta && p.cd <= 0) { p.arma = .22; p.cd = .45; }
        const nv = want * 210 * (p.slow > 0 ? .5 : 1); p.vy = nv; p.y = clamp(p.y + nv * dt, 22 + p.h / 2, LH - 6 - p.h / 2); });
      st.itemT -= dt; if (!st.item && st.itemT <= 0) { st.item = { x: LW / 2, y: rnd(60, 220), k: ['grande', 'lento', 'zigue'][irnd(0, 2)], t: 0 }; FX.anel(st, st.item.x, st.item.y, NE.amarelo, 18); }
      if (st.item) st.item.t += dt;
      if (b.wait > 0) { b.wait -= dt; return; }
      b.x += b.vx * dt; b.y += b.vy * dt; b.vy += b.spin * dt; b.spin *= .985; if (b.zig > 0) { b.zig -= dt; b.y += Math.sin(st.t * 18) * 90 * dt; }
      st.trail.push({ x: b.x, y: b.y }); if (st.trail.length > (b.fogo ? 10 : 6)) st.trail.shift();
      if (b.fogo && Math.random() < .6) FX.faisca(st, b.x, b.y, Math.random() < .5 ? NE.laranja : NE.amarelo, 1, 40);
      if (b.y < 24 || b.y > LH - 8) { b.vy = -b.vy; b.y = clamp(b.y, 24, LH - 8); sfx('bounce'); FX.anel(st, b.x, b.y, NE.ciano, 8, .25); }
      if (st.item && Math.hypot(b.x - st.item.x, b.y - (st.item.y + Math.sin(st.item.t * 3) * 6)) < 12) { const it = st.item, quem = st.last, outro = 1 - quem; st.item = null; st.itemT = rnd(8, 12); sfx('power'); FX.anel(st, it.x, it.y, NE.amarelo, 30); FX.faisca(st, it.x, it.y, NE.amarelo, 12, 110);
        const nome = quem === 1 && st.mode === 'solo' ? cpuName() : PLAYER_NAME[quem];
        if (it.k === 'grande') { st.pads[quem].big = 7; FX.texto(st, it.x, it.y - 12, 'CHINELO GIGANTE · ' + nome, NE.amarelo, true); }
        else if (it.k === 'lento') { st.pads[outro].slow = 6; FX.texto(st, it.x, it.y - 12, 'CHINELO LENTO NO OUTRO', NE.ciano, true); }
        else { b.zig = 3.5; FX.texto(st, it.x, it.y - 12, 'ZIGUE-ZAGUE!', NE.magenta, true); } }
      for (const [i, px] of [[0, 22], [1, LW - 22]]) { const p = st.pads[i], ph = p.h; if (Math.abs(b.x - px) < 6 && Math.abs(b.y - p.y) < ph / 2 + 3 && (i === 0 ? b.vx < 0 : b.vx > 0)) {
        const off = (b.y - p.y) / (ph / 2), corta = p.arma > 0, sp = corta ? Math.min(560, Math.hypot(b.vx, b.vy) * 1.45 + 40) : Math.min(430, Math.hypot(b.vx, b.vy) + 14);
        b.vx = (i === 0 ? 1 : -1) * sp * Math.cos(off * .8); b.vy = sp * Math.sin(off * .8); b.spin = p.vy * .9; b.x = px + (i === 0 ? 6 : -6); b.fogo = corta; p.arma = 0; st.hits++; st.rally++; st.maxRally = Math.max(st.maxRally, st.rally); st.last = i;
        if (corta) { st.cortadas += i === 0 ? 1 : 0; sfx('power'); FX.batida(st, 2); FX.clarao(st, NE.laranja, .25); FX.anel(st, b.x, b.y, NE.laranja, 26); FX.faisca(st, b.x, b.y, NE.amarelo, 12, 140); FX.texto(st, b.x + (i ? -40 : 40), b.y - 16, 'CORTADA!', NE.laranja, true); }
        else { sfx('hit'); st.shake = .1; FX.anel(st, b.x, b.y, i ? NE.ciano : NE.laranja, 14, .3); FX.faisca(st, b.x, b.y, '#ffffff', 4, 70); }
        if (st.rally >= 5 && st.rally % 5 === 0) FX.texto(st, LW / 2, 60, 'RALLY ' + st.rally + '!', NE.lima, true); } }
      if (b.x < -10 || b.x > LW + 10) { const who = b.x < 0 ? 1 : 0; st.pts[who]++; sfx(who === 0 || st.mode === 'duo' ? 'pick' : 'lose');
        if (who === 0) st.bonus += st.rally * 10; FX.faisca(st, who ? 6 : LW - 6, clamp(b.y, 30, LH - 10), who ? NE.ciano : NE.laranja, 20, 160); FX.anel(st, who ? 10 : LW - 10, clamp(b.y, 30, LH - 10), '#ffffff', 40, .5); FX.batida(st, 1.5); FX.clarao(st, who ? NE.ciano : NE.laranja, .22); st.rally = 0;
        if (st.pts[who] >= 7) { if (st.mode === 'solo') { const sc = Math.max(0, st.pts[0] * 100 - st.pts[1] * 30 + (who === 0 ? 500 : 0) + st.hits * 5 + st.bonus + st.cortadas * 20); st.end({ score: sc, win: who === 0, text: (who === 0 ? 'Você venceu o ' + cpuName() + '!' : cpuName() + ' venceu desta vez.') + ' Maior rally: ' + st.maxRally + '.' }); } else st.end({ winner: who, text: PLAYER_NAME[who] + ' venceu por ' + st.pts[who] + ' a ' + st.pts[1 - who] + '!' }); }
        else st.serve(st, who === 0 ? 1 : -1); }
    },
    drawLow(g, st) {
      // quadra escura com grade, linhas de neon magenta, rede ciano e círculo central
      R(g, 0, 0, LW, LH, NE.noite); R(g, 6, 22, LW - 12, LH - 26, '#0a0526');
      for (let x = 26; x < LW - 6; x += 20) R(g, x, 22, 1, LH - 26, '#130b38'); for (let y = 32; y < LH - 4; y += 20) R(g, 6, y, LW - 12, 1, '#130b38');
      luz(g, 6, 20, LW - 12, 2, NE.magenta, .35); luz(g, 6, LH - 4, LW - 12, 2, NE.magenta, .35);
      for (let y = 24; y < LH - 4; y += 10) luz(g, LW / 2 - 1, y, 2, 6, NE.ciano, .25);
      for (let a = 0; a < 48; a++) { const an = a / 48 * Math.PI * 2; R(g, Math.round(LW / 2 + Math.cos(an) * 28), Math.round(143 + Math.sin(an) * 28), 1, 1, alfa(NE.ciano, .45)); }
      const b = st.ball; st.trail.forEach((tr, i) => { const k = i / Math.max(1, st.trail.length); if (b.fogo) { R(g, tr.x - 3, tr.y - 3, 6, 6, alfa(NE.laranja, .1 + k * .3)); R(g, tr.x - 1, tr.y - 1, 2, 2, alfa(NE.amarelo, k)); } else R(g, tr.x - 2, tr.y - 2, 4, 4, alfa(NE.ciano, .08 + i * .06)); });
      if (st.item) { const it = st.item, y = Math.round(it.y + Math.sin(it.t * 3) * 6), col = { grande: NE.amarelo, lento: NE.ciano, zigue: NE.magenta }[it.k]; for (let a = 0; a < 20; a++) { const an = a / 20 * Math.PI * 2 + it.t * 2; R(g, Math.round(it.x + Math.cos(an) * 10), Math.round(y + Math.sin(an) * 10), 1, 1, alfa(col, a % 2 ? .9 : .4)); }
        if (it.k === 'grande') { R(g, it.x - 2, y - 7, 4, 14, NE.laranja); R(g, it.x - 1, y - 6, 2, 12, '#ffd0a0'); } else if (it.k === 'lento') { R(g, it.x - 4, y - 4, 8, 8, col); R(g, it.x - 3, y - 3, 6, 6, NE.tinta); R(g, it.x, y - 2, 1, 3, col); R(g, it.x, y, 2, 1, col); } else for (let k = 0; k < 4; k++) R(g, it.x - 5 + k * 3, y - 2 + (k % 2) * 3, 3, 2, col); } if (!(b.wait > 0 && Math.floor(st.t * 8) % 2)) { R(g, b.x - 5, b.y - 5, 11, 11, alfa(NE.ciano, .16)); R(g, b.x - 2, b.y - 3, 5, 6, NE.branco); R(g, b.x - 3, b.y - 2, 7, 4, NE.branco); R(g, b.x - 1, b.y - 1, 2, 1, '#8fdcff'); R(g, b.x + 1, b.y + 1, 1, 1, '#8fdcff'); }
      [[22, 0], [LW - 22, 1]].forEach(([x, i]) => { const p = st.pads[i], y = p.y, hh = p.h || 34, m = hh / 2, col = p.slow > 0 ? '#6a7aa0' : i ? (st.mode === 'solo' ? NE.roxo : NE.ciano) : NE.laranja; R(g, x - 5, y - m - 2, 10, hh + 4, alfa(col, p.arma > 0 ? .5 : .22)); R(g, x - 3, y - m, 6, hh, col); R(g, x - 2, y - m + 1, 4, hh - 2, 'rgba(255,255,255,.22)'); R(g, x - 1, y - m + 5, 2, 6, '#ffffff'); R(g, x - 3, y + m - 11, 6, 2, NE.tinta);
        if (p.arma > 0) for (let k = 0; k < 3; k++) R(g, x + (i ? -8 - k * 3 : 6 + k * 3), y - 6 + k * 5, 2, 2, NE.amarelo); if (p.slow > 0) R(g, x - 4, y - m - 6, 8, 2, NE.ciano); });
    },
    drawMain(c, st) { if (st.rally >= 3) txt(c, 'RALLY ' + st.rally, W / 2, 524, 12, st.rally >= 10 ? NE.amarelo : NE.lima, 'center', null); txt(c, String(st.pts[0]), W / 2 - 60, 22, 28, PLAYER_COL[0]); txt(c, String(st.pts[1]), W / 2 + 60, 22, 28, st.mode === 'solo' ? '#c9a8ff' : PLAYER_COL[1]); txt(c, PLAYER_NAME[0], 120, 22, 12, PLAYER_COL[0]); txt(c, st.mode === 'solo' ? cpuName() : PLAYER_NAME[1], W - 120, 22, 12, st.mode === 'solo' ? '#c9a8ff' : PLAYER_COL[1]); },
    extra: { serve(st, dir) { st.ball = { x: LW / 2, y: 135, vx: 175 * dir, vy: rnd(-60, 60), spin: 0, wait: .9, fogo: false, zig: 0 }; } }
  });

  // 3. QUEBRA-CADERNO (estilo "quebra-blocos")
  // A cada 4 cadernos vem a PROVA (chefe que joga tinta e trava a régua). Tinteiros explodem em cadeia.
  // Combo: páginas seguidas sem a bolinha tocar na régua multiplicam os pontos (até x5).
  const QCOR = ['#ff3d6a', '#ff9a3d', '#ffe94d', '#7dff6a', '#3df5ff', '#b46bff'];
  const QITEM = { regua: '#ffe94d', laser: '#b46bff', borracha: '#ff7ad0', cola: '#3df5ff', coracao: '#ff3d6a' };
  GAMES.push({
    arrasta: { a: 1 },
    id: 'quebra', name: 'QUEBRA-CADERNO', sub: 'Régua, bolinha de papel e uma PROVA no fim.', color: '#f0c050', duo: 'coop', medals: [1200, 3500, 7000],
    rules: ['Rebata a bolinha com a régua e rasgue as páginas. Tinteiro explode e leva as vizinhas.', 'Páginas seguidas sem a bolinha tocar na régua sobem o COMBO, até x5.', 'A cada 4 cadernos vem a PROVA: ela joga tinta que trava a régua. Itens: régua grande, lápis laser (A atira), borracha (3 bolas), cola e coração.'],
    rulesDuo: ['Duas réguas, vidas em comum.', 'P1 na régua de baixo, P2 na de cima. Cada um atira com o próprio lápis laser.', 'Itens servem para os dois.'],
    controls: ['Esquerda e direita: mover', 'A: soltar a bolinha e atirar com o lápis laser'],
    init(st) { st.lives = 3; st.level = 0; st.pads = [{ x: 240, w: 52, y: 252, trava: 0 }].concat(st.mode === 'duo' ? [{ x: 240, w: 40, y: 232, trava: 0 }] : []); st.drops = []; st.fx = []; st.tiros = []; st.tinta = []; st.combo = 0; st.melhor = 0; st.laser = 0; this.level(st); },
    level(st) {
      st.bricks = []; st.boss = null; st.tinta = []; st.tiros = []; st.drops = []; st.combo = 0;
      const sp = 190 + st.level * 16;
      if (st.level % 4 === 3) { // PROVA: folha gigante que anda e cospe tinta, com uma fileira de páginas de escudo
        st.boss = { x: 240, y: 30, w: 96, h: 46, hp: 14 + st.level, max: 14 + st.level, fase: 0, tintaT: 2, dor: 0 };
        for (let c = 0; c < 10; c++) st.bricks.push({ x: 42 + c * 40, y: 96, w: 36, h: 10, hp: 1, row: 4 });
      } else {
        const L = (Math.floor(st.level / 4) * 3 + st.level % 4) % 4;
        for (let r = 0; r < 6; r++) for (let c = 0; c < 12; c++) { const on = L === 0 || (L === 1 && (r + c) % 2 === 0) || (L === 2 && Math.abs(c - 5.5) < 6 - r) || (L === 3 && (c % 3 !== 1 || r % 2 === 0)); if (!on) continue;
          const hp = (r === 0 || (L === 3 && r === 2)) ? 2 : 1, bomba = r > 0 && hash(st.level * 97 + r * 13 + c * 7) > .9;
          st.bricks.push({ x: 24 + c * 36, y: 34 + r * 13, w: 34, h: 11, hp: bomba ? 1 : hp, row: r, bomba: bomba ? 1 : 0 }); }
      }
      st.balls = [{ x: 240, y: 240, vx: 0, vy: 0, stuck: 0, sp }]; st.wide = 0; st.glue = 0; st.laser = 0;
    },
    // dano numa página: quebra, conta combo, solta item e explode tinteiro em cadeia
    bate(st, k, dano) {
      if (k.hp <= 0) return; k.hp -= dano; k.ai = .12; const cx = k.x + k.w / 2, cy = k.y + k.h / 2;
      if (k.hp > 0) { sfx('hit'); FX.faisca(st, cx, cy, '#c8d0ff', 4, 60); return; }
      st.combo++; st.melhor = Math.max(st.melhor, st.combo); const m = Math.min(5, 1 + Math.floor(st.combo / 4)), col = k.bomba ? NE.laranja : QCOR[k.row] || NE.ciano;
      st.score[0] += (k.row === 0 ? 25 : 10) * m; sfx('break'); FX.faisca(st, cx, cy, col, 6, 80);
      for (let j = 0; j < 3 && st.fx.length < 60; j++) st.fx.push({ x: k.x + rnd(0, k.w), y: k.y + rnd(0, k.h), vx: rnd(-60, 60), vy: rnd(-90, 0), t: 0, c: col });
      if (st.combo >= 4 && st.combo % 4 === 0) { FX.texto(st, cx, cy - 4, 'COMBO x' + m, m >= 5 ? NE.magenta : NE.amarelo, m >= 4); FX.anel(st, cx, cy, NE.amarelo, 18); }
      if (Math.random() < .14) { const r = Math.random(); st.drops.push({ x: cx, y: k.y, kind: r < .08 ? 'coracao' : r < .32 ? 'laser' : r < .54 ? 'regua' : r < .78 ? 'borracha' : 'cola' }); }
      if (k.bomba) { sfx('boom'); FX.anel(st, cx, cy, NE.laranja, 46, .42); FX.anel(st, cx, cy, NE.amarelo, 26, .3); FX.faisca(st, cx, cy, NE.laranja, 16, 150); FX.batida(st, 1.3); FX.clarao(st, '#ff9a3d', .25); FX.texto(st, cx, cy + 8, 'TINTEIRO!', NE.laranja);
        for (const o of st.bricks) if (o !== k && o.hp > 0 && Math.abs(o.x + o.w / 2 - cx) < 44 && Math.abs(o.y + o.h / 2 - cy) < 20) this.bate(st, o, 9); }
    },
    acertaProva(st, dano) {
      const B = st.boss; if (!B || B.hp <= 0) return; B.hp -= dano; B.dor = .25; sfx('hit'); FX.faisca(st, B.x, B.y + B.h, NE.vermelho, 6, 90); FX.batida(st, .5);
      if (B.hp <= 0) { st.score[0] += 1000; sfx('boom'); FX.batida(st, 3); FX.clarao(st, '#ffffff', .6); for (let j = 0; j < 4; j++) FX.anel(st, B.x + rnd(-30, 30), B.y + B.h / 2 + rnd(-14, 14), [NE.magenta, NE.amarelo, NE.ciano, NE.vermelho][j], 30 + j * 10, .5);
        FX.faisca(st, B.x, B.y + B.h / 2, NE.amarelo, 30, 170); FX.texto(st, B.x, B.y + B.h / 2, 'PROVA RASGADA! +1000', NE.amarelo, true); for (const k of st.bricks) k.hp = 0; }
      else if (B.hp <= B.max / 2 && !B.fase) { B.fase = 1; st.banner = { s: 'A PROVA FICOU BRAVA', t: 1.2 }; FX.clarao(st, '#ff3d6a', .3); }
    },
    update(st, dt) {
      const B = st.boss;
      st.pads.forEach((p, i) => { p.w = (i ? 40 : 52) + (st.wide > 0 ? 26 : 0); p.trava = Math.max(0, (p.trava || 0) - dt); const dd = st.dedo && st.dedo[i]; if (p.trava <= 0) p.x = clamp(p.x + (dd && !P[i].x ? clamp(dd.x - p.x, -420 * dt, 420 * dt) : P[i].x * 250 * dt), p.w / 2 + 6, LW - 6 - p.w / 2); });
      st.wide = Math.max(0, st.wide - dt); st.glue = Math.max(0, st.glue - dt); st.laser = Math.max(0, st.laser - dt); st.laserCd = Math.max(0, (st.laserCd || 0) - dt);
      for (const k of st.bricks) if (k.ai) k.ai = Math.max(0, k.ai - dt);
      // lápis laser: A atira dois riscos de grafite das pontas da régua
      if (st.laser > 0 && st.laserCd <= 0) st.pads.forEach((p, i) => { const solta = st.balls.some((b) => b.stuck === i); if (!solta && p.trava <= 0 && (P[i].ap || P[i].a)) { st.tiros.push({ x: p.x - p.w / 2 + 3, y: p.y - 3 }, { x: p.x + p.w / 2 - 3, y: p.y - 3 }); st.laserCd = .28; sfx('zap'); } });
      for (const s of st.tiros) { s.y -= 380 * dt; if (B && B.hp > 0 && Math.abs(s.x - B.x) < B.w / 2 && s.y < B.y + B.h && s.y > B.y) { s.y = -99; this.acertaProva(st, 1); continue; }
        for (const k of st.bricks) if (k.hp > 0 && s.x > k.x && s.x < k.x + k.w && s.y > k.y && s.y < k.y + k.h) { s.y = -99; FX.faisca(st, s.x, s.y, NE.roxo, 3, 50); this.bate(st, k, 1); break; } }
      st.tiros = st.tiros.filter((s) => s.y > 20);
      for (const b of st.balls) {
        if (b.stuck != null) { const p = st.pads[b.stuck]; b.x = p.x + (b.off || 0); b.y = p.y - 5; if (P[b.stuck].ap || (st.mode === 'solo' && P[0].ap)) { const a = rnd(-.5, .5); b.vx = Math.sin(a) * b.sp; b.vy = -Math.cos(a) * b.sp; b.stuck = null; b.off = 0; sfx('bounce'); } continue; }
        b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.x < 6) { b.x = 6; b.vx = Math.abs(b.vx); sfx('bounce'); } if (b.x > LW - 6) { b.x = LW - 6; b.vx = -Math.abs(b.vx); sfx('bounce'); } if (b.y < 22) { b.y = 22; b.vy = Math.abs(b.vy); sfx('bounce'); }
        st.pads.forEach((p, i) => { if (b.vy > 0 && b.y > p.y - 5 && b.y < p.y + 2 && Math.abs(b.x - p.x) < p.w / 2 + 3) { const off = (b.x - p.x) / (p.w / 2), sp = Math.hypot(b.vx, b.vy) * 1.01; b.vx = Math.sin(off * 1.05) * sp; b.vy = -Math.abs(Math.cos(off * 1.05) * sp); b.y = p.y - 5; if (st.glue > 0) { b.stuck = i; b.off = b.x - p.x; } sfx('hit'); FX.faisca(st, b.x, p.y, i ? NE.ciano : NE.laranja, 4, 50); st.combo = 0; } });
        if (B && B.hp > 0 && b.x > B.x - B.w / 2 - 2 && b.x < B.x + B.w / 2 + 2 && b.y > B.y - 2 && b.y < B.y + B.h + 2) { const ox = Math.min(b.x - (B.x - B.w / 2), B.x + B.w / 2 - b.x), oy = Math.min(b.y - B.y, B.y + B.h - b.y); if (ox < oy) b.vx = b.x < B.x ? -Math.abs(b.vx) : Math.abs(b.vx); else b.vy = b.y < B.y + B.h / 2 ? -Math.abs(b.vy) : Math.abs(b.vy); this.acertaProva(st, 1); }
        for (const k of st.bricks) { if (k.hp <= 0) continue; if (b.x > k.x - 2 && b.x < k.x + k.w + 2 && b.y > k.y - 2 && b.y < k.y + k.h + 2) { const ox = Math.min(b.x - k.x + 2, k.x + k.w + 2 - b.x), oy = Math.min(b.y - k.y + 2, k.y + k.h + 2 - b.y); if (ox < oy) b.vx = -b.vx; else b.vy = -b.vy; this.bate(st, k, 1); break; } }
      }
      st.balls = st.balls.filter((b) => b.y < LH + 6);
      if (!st.balls.length) { st.lives--; sfx('lose'); FX.batida(st, 2); FX.clarao(st, '#ff3d6a', .3); st.combo = 0; if (st.lives <= 0) { st.end({ score: st.score[0], text: 'O caderno venceu desta vez. Melhor combo: ' + st.melhor + '.' }); return; } st.balls = [{ x: 240, y: 240, stuck: 0, sp: 190 + st.level * 16 }]; }
      // a PROVA anda de um lado para o outro e joga gotas de tinta; brava, anda mais rápido e joga duas
      if (B && B.hp > 0) { B.t = (B.t || 0) + dt * (B.fase ? 1.5 : 1); B.x = 240 + Math.sin(B.t * .8) * 150; B.dor = Math.max(0, B.dor - dt); B.tintaT -= dt;
        if (B.tintaT <= 0) { B.tintaT = B.fase ? 1.1 : 1.8; const alvo = st.pads[irnd(0, st.pads.length - 1)]; for (const d of B.fase ? [-14, 14] : [0]) st.tinta.push({ x: B.x + d, y: B.y + B.h, vx: clamp((alvo.x - B.x) * .35, -60, 60) }); } }
      for (const d of st.tinta) { d.y += 120 * dt; d.x += (d.vx || 0) * dt; st.pads.forEach((p) => { if (!d.got && Math.abs(d.y - p.y) < 6 && Math.abs(d.x - p.x) < p.w / 2 + 4) { d.got = true; p.trava = 1; sfx('lose'); FX.faisca(st, d.x, p.y, NE.roxo, 10, 70); FX.texto(st, p.x, p.y - 14, 'MANCHOU!', NE.roxo); } }); }
      st.tinta = st.tinta.filter((d) => !d.got && d.y < LH);
      for (const d of st.drops) { d.y += 70 * dt; st.pads.forEach((p) => { if (!d.got && Math.abs(d.y - p.y) < 6 && Math.abs(d.x - p.x) < p.w / 2 + 5) { d.got = true; sfx('power'); FX.anel(st, d.x, p.y, QITEM[d.kind], 16);
        FX.texto(st, d.x, p.y - 16, { regua: 'RÉGUA GRANDE', laser: 'LÁPIS LASER', borracha: '3 BOLINHAS', cola: 'COLA', coracao: '+1 VIDA' }[d.kind], QITEM[d.kind]);
        if (d.kind === 'regua') st.wide = 12; else if (d.kind === 'laser') st.laser = 9; else if (d.kind === 'cola') st.glue = 10; else if (d.kind === 'coracao') st.lives = Math.min(5, st.lives + 1); else { const src = st.balls.find((b) => b.stuck == null) || st.balls[0]; if (src) for (const a of [-.5, .5]) st.balls.push({ x: src.x, y: src.y, vx: Math.sin(a) * src.sp, vy: -Math.cos(a) * src.sp, sp: src.sp, stuck: null }); } } }); }
      st.drops = st.drops.filter((d) => !d.got && d.y < LH);
      for (const f of st.fx) { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 200 * dt; } st.fx = st.fx.filter((f) => f.t < .8);
      if (!st.bricks.some((k) => k.hp > 0) && (!B || B.hp <= 0)) { st.score[0] += 200; st.level++; sfx('win'); st.banner = { s: st.level % 4 === 3 ? 'PROVA!' : 'CADERNO ' + (st.level + 1), t: 1.6 }; this.level(st); }
    },
    drawLow(g, st) {
      // caderno holográfico: pauta ciano, margem magenta e páginas como blocos de neon
      R(g, 0, 0, LW, LH, '#080420'); for (let y = 26; y < LH; y += 10) R(g, 0, y, LW, 1, 'rgba(61,245,255,.09)'); for (let x = 30; x < LW; x += 40) R(g, x, 20, 1, LH, 'rgba(61,245,255,.03)');
      luz(g, 18, 20, 1, LH, NE.magenta, .22); R(g, 0, 20, LW, 1, alfa(NE.ciano, .5));
      const brilho = Math.floor(st.t * 30) % 90;
      for (const k of st.bricks) { if (k.hp <= 0) continue; const forte = k.hp > 1, col = k.bomba ? NE.laranja : forte ? '#c8d0ff' : QCOR[k.row];
        if (k.ai > 0) { R(g, k.x - 1, k.y - 1, k.w + 2, k.h + 2, '#ffffff'); continue; }
        R(g, k.x - 1, k.y - 1, k.w + 2, k.h + 2, alfa(col, .16)); R(g, k.x, k.y, k.w, k.h, col); R(g, k.x + 1, k.y + 1, k.w - 2, k.h - 2, forte ? '#262a58' : 'rgba(8,4,32,.62)'); R(g, k.x + 2, k.y + 2, k.w - 4, 1, 'rgba(255,255,255,.4)');
        if (k.bomba) { // tinteiro: vidrinho de tinta com pavio aceso
          const cx = k.x + k.w / 2, pisca = Math.floor(st.t * 6 + k.x) % 2; R(g, cx - 4, k.y + 3, 8, 6, '#1a0a3a'); R(g, cx - 3, k.y + 5, 6, 3, NE.roxo); R(g, cx - 2, k.y + 2, 4, 1, '#c8d0ff'); R(g, cx + 3, k.y + 1, 2, 1, pisca ? NE.amarelo : NE.laranja); R(g, cx + 5, k.y, 1, 1, pisca ? '#ffffff' : NE.amarelo); }
        else if (forte) { R(g, k.x + 6, k.y + 4, 5, 3, NE.roxo); R(g, k.x + 20, k.y + 3, 4, 4, NE.roxo); const gx = (brilho + k.x) % 60; if (gx < k.w - 4) R(g, k.x + 2 + gx, k.y + 2, 2, k.h - 4, 'rgba(255,255,255,.35)'); }
        else R(g, k.x + 4, k.y + 5, k.w - 8, 1, alfa(col, .55)); }
      const B = st.boss;
      if (B && B.hp > 0) { // a PROVA: folha pautada gigante, cabeçalho vermelho, olhos bravos e nota zero
        const x0 = Math.round(B.x - B.w / 2), y0 = B.y, dor = B.dor > 0 && Math.floor(st.t * 30) % 2, papel = dor ? '#ffd0d8' : '#f4f0ff', tremor = B.fase ? Math.round(Math.sin(st.t * 40)) : 0;
        R(g, x0 - 3, y0 - 3, B.w + 6, B.h + 6, alfa(B.fase ? NE.vermelho : NE.magenta, .25 + .1 * Math.sin(st.t * 6)));
        R(g, x0 + tremor, y0, B.w, B.h, papel); R(g, x0 + tremor, y0, B.w, 9, NE.vermelho); for (let y = y0 + 14; y < y0 + B.h - 2; y += 5) R(g, x0 + 4 + tremor, y, B.w - 8, 1, '#9ab0ff');
        R(g, x0 + 8 + tremor, y0 + 9, 1, B.h - 9, '#ff8ab0');
        const ox = x0 + B.w / 2 + tremor; for (const s of [-1, 1]) { R(g, ox + s * 16 - 4, y0 + 16, 9, 7, '#1a0a3a'); R(g, ox + s * 16 - 2 + Math.round(Math.sin(st.t * 2) * 1.5), y0 + 18, 3, 3, B.fase ? NE.vermelho : '#ffffff'); R(g, ox + s * 16 - 5, y0 + 13 + (s > 0 ? 0 : 2), 10, 2, '#1a0a3a'); R(g, ox + s * 16 - 3, y0 + 12 + (s > 0 ? 2 : 0), 6, 1, '#1a0a3a'); }
        R(g, ox - 8, y0 + 30, 16, 2, '#1a0a3a'); R(g, ox - 10, y0 + 32, 3, 2, '#1a0a3a'); R(g, ox + 7, y0 + 32, 3, 2, '#1a0a3a');
        for (let a = 0; a < 16; a++) { const an = a / 16 * Math.PI * 2; R(g, x0 + B.w - 14 + tremor + Math.round(Math.cos(an) * 7), y0 + B.h - 11 + Math.round(Math.sin(an) * 6), 1, 1, NE.vermelho); }
        R(g, x0 + B.w - 15 + tremor, y0 + B.h - 14, 2, 6, NE.vermelho); R(g, x0 + B.w - 13 + tremor, y0 + B.h - 15, 2, 1, NE.vermelho); R(g, x0 + B.w - 13 + tremor, y0 + B.h - 8, 2, 1, NE.vermelho); R(g, x0 + B.w - 11 + tremor, y0 + B.h - 14, 1, 6, NE.vermelho);
        for (let i = 0; i < 5; i++) { const px = x0 + 6 + i * 20, gota = (st.t * 2 + i * .37) % 1; R(g, px + tremor, y0 + B.h, 3, 2 + Math.round(gota * 4), NE.roxo); }
      }
      for (const d of st.tinta || []) { R(g, d.x - 4, d.y - 5, 9, 10, alfa(NE.roxo, .3)); R(g, d.x - 2, d.y - 4, 5, 7, NE.roxo); R(g, d.x - 1, d.y - 6, 3, 2, NE.roxo); R(g, d.x - 1, d.y - 2, 1, 2, '#e0c8ff'); }
      for (const s of st.tiros || []) { R(g, s.x - 2, s.y - 1, 5, 9, alfa(NE.roxo, .3)); R(g, s.x - 1, s.y, 2, 8, '#e0c8ff'); R(g, s.x - 1, s.y + 7, 2, 3, NE.roxo); }
      for (const d of st.drops) { const col = QITEM[d.kind], x = Math.round(d.x), y = Math.round(d.y); R(g, x - 7, y - 6, 14, 12, alfa(col, .26 + .12 * Math.sin(st.t * 8))); R(g, x - 6, y - 5, 12, 10, NE.tinta);
        if (d.kind === 'regua') { R(g, x - 5, y - 1, 10, 3, col); for (let k = -4; k < 5; k += 2) R(g, x + k, y - 1, 1, 1, NE.tinta); }
        else if (d.kind === 'laser') { R(g, x - 4, y - 1, 7, 3, col); R(g, x + 3, y - 1, 2, 3, '#f4d8b0'); R(g, x + 5, y, 1, 1, '#ffffff'); R(g, x - 5, y - 1, 1, 3, '#ff8ab0'); }
        else if (d.kind === 'borracha') { R(g, x - 4, y - 2, 8, 5, col); R(g, x - 4, y - 2, 3, 5, '#5ad0ff'); }
        else if (d.kind === 'cola') { R(g, x - 2, y - 2, 5, 6, '#f4f0ff'); R(g, x - 1, y - 4, 3, 2, NE.laranja); R(g, x - 1, y, 3, 2, col); }
        else { R(g, x - 4, y - 3, 3, 3, col); R(g, x + 1, y - 3, 3, 3, col); R(g, x - 4, y - 1, 8, 2, col); R(g, x - 2, y + 1, 4, 2, col); } }
      for (const f of st.fx) { const v = f.t < .4; R(g, f.x, f.y, v ? 3 : 2, v ? 2 : 1, f.c || (f.vx > 0 ? NE.ciano : NE.magenta)); }
      st.pads.forEach((p, i) => { const trava = p.trava > 0, col = trava ? '#5a2a8a' : i ? NE.ciano : st.glue > 0 ? NE.lima : NE.laranja, x0 = Math.round(p.x - p.w / 2);
        R(g, x0 - 2, p.y - 2, p.w + 4, 9, alfa(col, .2)); R(g, x0, p.y, p.w, 5, NE.tinta); R(g, x0 + 1, p.y + 1, p.w - 2, 3, col); for (let x = 4; x < p.w - 2; x += 4) R(g, x0 + x, p.y + 1, 1, x % 8 ? 1 : 2, NE.tinta);
        if (trava) for (let k = 0; k < 4; k++) R(g, x0 + 4 + k * Math.floor(p.w / 4), p.y + 5, 2, 2 + Math.round(((st.t * 3 + k * .3) % 1) * 4), NE.roxo);
        if (st.laser > 0) for (const s of [-1, 1]) { const lx = Math.round(p.x + s * (p.w / 2 - 3)); R(g, lx - 1, p.y - 5, 3, 5, NE.roxo); R(g, lx, p.y - 7, 1, 2, '#f4d8b0'); if (Math.floor(st.t * 10) % 2) R(g, lx, p.y - 8, 1, 1, '#ffffff'); } });
      const quente = Math.min(5, 1 + Math.floor((st.combo || 0) / 4)) >= 3;
      for (const b of st.balls) { const vx = b.vx || 0, vy = b.vy || 0; if (b.stuck == null) for (let k = 3; k > 0; k--) R(g, Math.round(b.x - vx * .012 * k) - 1, Math.round(b.y - vy * .012 * k) - 1, 3, 3, alfa(quente ? NE.laranja : NE.ciano, .45 - k * .12));
        R(g, b.x - 5, b.y - 5, 11, 11, alfa(quente ? NE.laranja : NE.ciano, .16)); R(g, b.x - 2, b.y - 3, 5, 6, NE.branco); R(g, b.x - 3, b.y - 2, 7, 4, NE.branco); R(g, b.x - 1, b.y - 1, 2, 1, quente ? NE.amarelo : '#8fdcff'); }
    },
    drawMain(c, st) {
      const B = st.boss, m = Math.min(5, 1 + Math.floor((st.combo || 0) / 4));
      txt(c, 'PONTOS ' + st.score[0], 20, 16, 14, '#fff1ca', 'left'); txt(c, B ? 'PROVA' : 'CADERNO ' + (st.level + 1), W / 2, 16, 14, B ? '#ff6a7a' : undefined); txt(c, '♥'.repeat(Math.max(0, st.lives)), W - 70, 16, 16, '#ff6a7a', 'right');
      if (m > 1) txt(c, 'COMBO x' + m, 20, 40, 13, m >= 5 ? '#ff3df0' : '#ffe94d', 'left');
      if (st.laser > 0) txt(c, 'LÁPIS LASER ' + Math.ceil(st.laser), W - 70, 40, 12, '#c8a8ff', 'right');
      if (B && B.hp > 0) { const bw = 260, x = W / 2 - bw / 2; R(c, x - 2, 34, bw + 4, 10, 'rgba(8,4,32,.85)'); R(c, x, 36, bw * B.hp / B.max, 6, B.fase ? '#ff3d6a' : '#ff3df0'); }
      if (st.balls.some((b) => b.stuck != null)) txt(c, 'APERTE A PARA SOLTAR', W / 2, 420, 14, '#3a2a1a', 'center', null);
    }
  });

  // 4. CABO DE GUERRA
  // Apertar A e B alternando puxa; a SETA-relâmpago dá o PUXÃO para quem acertar primeiro;
  // puxões bons enchem a FORÇA, e A+B juntos com ela cheia soltam o SUPERPUXÃO. Quem perde cai na gosma.
  function setaPx(g2, cx, cy, d, s, cor) {
    const px = (x, y) => { const [a, b] = d === 'r' ? [x, y] : d === 'l' ? [-x, y] : d === 'u' ? [y, -x] : [y, x]; R(g2, cx + a * s, cy + b * s, s, s, cor); };
    for (let x = -7; x < 0; x++) for (let y = -2; y <= 2; y++) px(x, y);
    for (let x = 0; x <= 7; x++) for (let y = x - 7; y <= 7 - x; y++) px(x, y);
  }
  GAMES.push({
    id: 'cabo', name: 'CABO DE GUERRA', sub: 'Puxa que é de puxar!', color: '#e8823a', duo: 'versus', medals: [700, 1300, 1800],
    rules: ['Aperte A e B alternando, bem rápido, para puxar. No círculo verde o puxão vale dobrado.', 'Apareceu uma SETA? Aperte a mesma seta antes do outro: PUXÃO! Seta errada, você escorrega.', 'Puxões bons enchem a FORÇA. Cheia, aperte A e B juntos: SUPERPUXÃO. Melhor de 3 contra o Nikolas.'],
    rulesDuo: ['Cada um puxa para o seu lado alternando A e B.', 'Na SETA, quem acertar primeiro dá o PUXÃO.', 'FORÇA cheia: A e B juntos. Quem cair na gosma perde a rodada. Melhor de 3.'],
    controls: ['A e B alternados: puxar', 'Setas: responder à SETA', 'A e B juntos: superpuxão'],
    init(st) { st.rope = 0; st.v = 0; st.round = 1; st.wins = [0, 0]; st.last = [null, null]; st.taps = [0, 0]; st.pulse = [0, .5]; st.cpuT = 0; st.pause = 1.2; st.mud = [];
      st.forca = [0, 0]; st.seta = null; st.setaT = 3; st.cpuSeta = 0; st.cpuSuper = 0; st.queda = null; st.anim = [0, 0]; st.acertos = 0; st.supers = 0; },
    pe: (st, i) => (i ? 365 : 115) + st.rope * 150,
    respondeSeta(st, i, certo) {
      const lado = i ? 1 : -1, x = i ? 380 : 100, cor = i ? NE.ciano : NE.laranja;
      if (certo) { st.seta = null; st.setaT = rnd(2.6, 4.4); st.v += lado * .8; st.anim[i] = .5; st.forca[i] = Math.min(1, st.forca[i] + .3); if (i === 0) st.acertos++;
        sfx('power'); FX.batida(st, 1.2); FX.texto(st, x, 110, 'PUXÃO!', cor, true); FX.faisca(st, 240 + st.rope * 150, 178, NE.amarelo, 12, 120); FX.anel(st, 240 + st.rope * 150, 178, cor, 26); FX.faisca(st, this.pe(st, i), 212, '#c89a6a', 6, 60); }
      else { st.seta.fora = st.seta.fora || [0, 0]; st.seta.fora[i] = 1; st.v -= lado * .45; st.anim[i] = 0; sfx('fake'); FX.texto(st, x, 110, 'ESCORREGOU!', NE.vermelho); FX.faisca(st, this.pe(st, i), 212, '#c89a6a', 8, 70);
        if (st.seta.fora[0] && st.seta.fora[1]) { st.seta = null; st.setaT = rnd(2.6, 4.4); } }
    },
    superPuxao(st, i) {
      const lado = i ? 1 : -1, cor = i ? NE.ciano : NE.laranja, cx = 240 + st.rope * 150; st.forca[i] = 0; st.v += lado * 1.6; st.anim[i] = .9; if (i === 0) st.supers++;
      sfx('boom'); FX.batida(st, 2.6); FX.clarao(st, cor, .35); FX.texto(st, i ? 360 : 120, 96, 'SUPERPUXÃO!', cor, true); FX.anel(st, cx, 178, cor, 40, .45); FX.anel(st, cx, 178, NE.amarelo, 22, .3); FX.faisca(st, cx, 178, NE.amarelo, 20, 160); FX.faisca(st, this.pe(st, i), 212, '#c89a6a', 12, 90);
    },
    update(st, dt) {
      st.pulse = st.pulse.map((p, i) => (p + dt * (1.1 + i * .13)) % 1); st.anim = st.anim.map((a) => Math.max(0, a - dt));
      for (const m of st.mud) { m.t += dt; m.x += m.vx * dt; m.y += m.vy * dt; m.vy += 300 * dt; } st.mud = st.mud.filter((m) => m.t < 1.2);
      if (st.queda) { // o perdedor é arrastado e afunda na gosma
        const q = st.queda; q.t += dt; st.rope = clamp(st.rope + (q.w ? 1 : -1) * dt * .35, -1.25, 1.25);
        if (q.t > .2 && !q.tchibum) { q.tchibum = 1; sfx('boom'); FX.batida(st, 2); for (let j = 0; j < 22; j++) st.mud.push({ x: 240 + rnd(-24, 24), y: 212, vx: rnd(-110, 110), vy: rnd(-180, -50), t: 0 }); FX.anel(st, 240, 214, NE.magenta, 36, .5); FX.texto(st, 240, 150, 'NA GOSMA!', NE.magenta, true); }
        if (q.t > 1.5) { st.queda = null; const w = q.w;
          if (st.wins[w] >= 2) { if (st.mode === 'solo') st.end({ score: st.wins[0] * 300 + (w === 0 ? 400 : 0) + st.taps[0] * 2 + st.acertos * 40 + st.supers * 80, win: w === 0, text: w === 0 ? cpuName() + ' caiu na gosma!' : 'Você foi parar na gosma!' }); else st.end({ winner: w, text: (w ? PLAYER_NAME[1] : PLAYER_NAME[0]) + ' venceu o cabo de guerra!' }); }
          else { st.round++; st.rope = 0; st.v = 0; st.pause = 1.4; st.seta = null; st.setaT = 3; st.banner = { s: 'RODADA ' + st.round, t: 1.3 }; } }
        return; }
      if (st.pause > 0) { st.pause -= dt; return; }
      const force = [0, 0], cpuOn = st.mode === 'solo';
      // SETA-relâmpago: a primeira seta certa ganha o puxão
      if (!st.seta) { st.setaT -= dt; if (st.setaT <= 0) { st.seta = { d: 'lrud'[irnd(0, 3)], t: 1.3, fora: [0, 0] }; st.cpuSeta = Math.max(.3, rnd(.4, .9) - st.round * .05); sfx('tick'); FX.anel(st, 240, 64, NE.amarelo, 30, .3); } }
      if (st.seta) { st.seta.t -= dt;
        for (let i = 0; i < 2 && st.seta; i++) { if (i === 1 && cpuOn) continue; if (st.seta.fora[i]) continue; const ds = P[i].dirs; if (ds.length) this.respondeSeta(st, i, ds[0] === st.seta.d); }
        if (st.seta && cpuOn && !st.seta.fora[1]) { st.cpuSeta -= dt; if (st.cpuSeta <= 0) this.respondeSeta(st, 1, Math.random() > .15); }
        if (st.seta && st.seta.t <= 0) { st.seta = null; st.setaT = rnd(2.6, 4.4); } }
      for (let i = 0; i < 2; i++) { const cpu = i === 1 && cpuOn; let press = null;
        if (st.forca[i] >= 1) { if (cpu) { st.cpuSuper += dt; if (st.cpuSuper > 1.2) { st.cpuSuper = 0; this.superPuxao(st, i); continue; } } else if ((P[i].ap && P[i].b) || (P[i].bp && P[i].a)) { this.superPuxao(st, i); continue; } }
        if (cpu) { st.cpuT -= dt; if (st.cpuT <= 0) { press = st.last[1] === 'a' ? 'b' : 'a'; st.cpuT = 1 / (5.6 + st.round * .9 + Math.sin(st.t * 2) * 1.2); } }
        else press = P[i].ap ? 'a' : P[i].bp ? 'b' : null;
        if (!press) continue; const sweet = Math.abs(st.pulse[i] - .5) < .12;
        if (press !== st.last[i]) { force[i] += (cpu ? .017 : .02) * (sweet ? 2 : 1); st.taps[i]++; st.forca[i] = Math.min(1, st.forca[i] + (cpu ? .011 : sweet ? .05 : .012)); sfx('pull');
          if (sweet && !cpu) { FX.texto(st, i ? 400 : 80, 82, 'FORTE!', NE.lima); FX.anel(st, i ? 400 : 80, 60, NE.lima, 16, .25); }
          if (Math.random() < .35) FX.faisca(st, this.pe(st, i), 213, '#c89a6a', 2, 40); }
        else force[i] += .003;
        st.last[i] = press; }
      st.v += (force[1] - force[0]) * 6; st.v *= Math.pow(.02, dt); st.rope = clamp(st.rope + st.v * dt, -1.05, 1.05);
      if (Math.abs(st.rope) >= 1) { const w = st.rope < 0 ? 0 : 1; st.wins[w]++; st.queda = { w, t: 0 }; st.seta = null; sfx(w === 0 || st.mode === 'duo' ? 'win' : 'lose'); FX.batida(st, 1.5); }
    },
    drawLow(g, st) {
      // pôr do sol synthwave, palco aceso e um poço de gosma magenta no meio
      cenaSynth(g, st.t, { h: 140 });
      R(g, 0, 210, LW, 60, '#0c0428'); luz(g, 0, 210, LW, 2, NE.ciano, .3); for (let x = 0; x < LW; x += 24) R(g, x, 213, 1, 57, 'rgba(61,245,255,.1)'); for (let y = 224; y < LH; y += 12) R(g, 0, y, LW, 1, 'rgba(61,245,255,.08)');
      const bolha = st.queda ? 3 : 0; R(g, 205, 207, 70, 13, alfa(NE.magenta, .3)); R(g, 208, 208, 64, 10, '#2a0838'); R(g, 212, 210, 56, 6, '#7a1490'); for (let i = 0; i < 7; i++) R(g, 214 + i * 8, 211 + (Math.sin(st.t * (4 + bolha) + i) > 0 ? 2 : 0) - (bolha && i % 2 ? 2 : 0), 4, 1, NE.magenta);
      const off = st.rope * 150, ry = 178, tenso = Math.min(1, Math.abs(st.v) * 2); for (let x = 60; x < 420; x += 4) { const y = ry + Math.round(Math.sin((x + st.t * 40) * .05) * (Math.abs(st.v) * 2) * (1 - tenso * .7)); R(g, x + off % 4, y - 1, 4, 5, alfa(NE.amarelo, .1 + tenso * .2)); R(g, x + off % 4, y, 4, 3, x % 8 ? NE.amarelo : NE.laranja); }
      luz(g, 238 + off, ry - 8, 4, 18, NE.vermelho, .35); luz(g, 236 + off, ry - 10, 8, 4, '#ff8ab0', .3);
      luz(g, 90, 198, 2, 18, NE.amarelo, .3); luz(g, 390, 198, 2, 18, NE.amarelo, .3);
      for (const m of st.mud) { R(g, m.x - 1, m.y - 1, 5, 5, alfa(NE.magenta, .25)); R(g, m.x, m.y, 3, 3, NE.magenta); }
      for (let i = 0; i < 2; i++) { const x = i ? 400 : 80, y = 60, p = st.pulse[i], r = 6 + Math.abs(p - .5) * 22, sweet = Math.abs(p - .5) < .12; if (i === 1 && st.mode === 'solo') continue; for (let a = 0; a < 24; a++) { const an = a / 24 * Math.PI * 2; R(g, x + Math.cos(an) * r, y + Math.sin(an) * r, 2, 2, sweet ? NE.lima : NE.ciano); } luz(g, x - 1, y - 1, 3, 3, NE.lima, .4); }
      const S = st.seta; if (S) { // SETA-relâmpago: seta grande piscando e um relógio de pontos que se apaga
        const k = clamp(S.t / 1.3, 0, 1), n = Math.round(32 * k), cor = Math.floor(st.t * 12) % 2 ? NE.amarelo : '#ffffff';
        for (let a = 0; a < n; a++) { const an = -Math.PI / 2 + a / 32 * Math.PI * 2; R(g, 240 + Math.round(Math.cos(an) * 26), 64 + Math.round(Math.sin(an) * 26), 2, 2, k < .35 ? NE.vermelho : NE.amarelo); }
        R(g, 220, 44, 40, 40, alfa(NE.amarelo, .1)); setaPx(g, 240 - 1, 64 - 1, S.d, 3, alfa(NE.laranja, .5)); setaPx(g, 240, 64, S.d, 2, cor); }
    },
    drawMain(c, st) {
      const off = st.rope * 300, lean = Math.min(1, Math.abs(st.v) * 3), q = st.queda;
      for (let i = 0; i < 2; i++) { const perdeu = q && q.w !== i, afunda = perdeu ? clamp((q.t - .15) / 1, 0, 1) : 0, puxa = st.anim[i] > 0 ? 18 : 0, x = (i ? 660 + off + 70 + puxa : 300 + off - 70 - puxa), type = i ? (st.mode === 'solo' ? cpuType() : PLAYER_TYPES[1]) : PLAYER_TYPES[0];
        hero(c, type, x, 430 + afunda * 60, { facing: i ? -1 : 1, moving: lean > .2 || puxa > 0, frame: st.t * (1 + lean * 3 + (puxa ? 3 : 0)), scale: 1.3, opacity: 1 - afunda * .75, emotion: perdeu ? 'sad' : undefined }); }
      txt(c, 'RODADA ' + st.round, W / 2, 20, 14); txt(c, '● '.repeat(st.wins[0]) + '○ '.repeat(Math.max(0, 2 - st.wins[0])), 30, 20, 14, PLAYER_COL[0], 'left'); txt(c, '○ '.repeat(Math.max(0, 2 - st.wins[1])) + '● '.repeat(st.wins[1]), W - 70, 20, 14, st.mode === 'solo' ? '#c9a8ff' : PLAYER_COL[1], 'right');
      (st.forca || [0, 0]).forEach((f, i) => { const x = i ? W - 230 : 30, cheia = f >= 1, cor = cheia ? (Math.floor(st.t * 8) % 2 ? '#ffffff' : '#ffe94d') : i ? '#3df5ff' : '#ff9a3d';
        R(c, x - 2, 42, 204, 14, 'rgba(8,4,32,.85)'); R(c, x, 44, 200 * f, 10, cor); for (let k = 1; k < 5; k++) R(c, x + k * 40, 44, 2, 10, 'rgba(8,4,32,.6)');
        txt(c, cheia ? (i && st.mode === 'solo' ? 'FORÇA CHEIA!' : 'A + B: SUPERPUXÃO!') : 'FORÇA', i ? x + 200 : x, 70, 11, cheia ? '#ffe94d' : '#c8d0ff', i ? 'right' : 'left'); });
      if (st.pause > 0 && st.t > .1 && !q) txt(c, 'PREPARA...', W / 2, 250, 24, '#fff3d0');
    }
  });

  // 5. CHUVA DE CHINELO (desviar)
  // Ondas com nome (chuva fina, fila, teleguiado, tempestade), arrancada no B que atravessa chinelo,
  // guarda-chuva, bônus por passar raspando e, de vez em quando, o CHINELÃO da mãe.
  const ONDAS = [['CHUVA FINA', 4], ['FILA DE CHINELO', 3.4], ['TELEGUIADO', 5], ['TEMPESTADE', 5]];
  function chinelo(g2, x, y, rot, s, cor, escuro) { // chinelo em pixel: de lado ou de frente, conforme gira
    const v = Math.floor(rot) % 2, w = v ? 8 * s : 18 * s, h = v ? 18 * s : 8 * s, x0 = Math.round(x - w / 2), y0 = Math.round(y - h / 2);
    R(g2, x0 - 1, y0 - 1, w + 2, h + 2, alfa(cor, .28)); R(g2, x0, y0, w, h, escuro); R(g2, x0 + 1, y0 + 1, w - 2, h - 2, cor);
    if (v) R(g2, x0 + Math.round(w / 2) - 1, y0 + 3 * s, 2, 5 * s, '#ffffff'); else R(g2, x0 + 4 * s, y0 + Math.round(h / 2) - 1, 5 * s, 2, '#ffffff');
  }
  GAMES.push({
    id: 'chinelo', name: 'CHUVA DE CHINELO', sub: 'A mãe ficou brava. Corre!', color: '#7a9ae8', duo: 'coop', max: 4, medals: [1000, 2500, 4500],
    rules: ['Desvie dos chinelos: a sombra mostra onde caem. Passou raspando? +15.', 'B dá uma arrancada que atravessa chinelo. O voador passa rasteiro: pule com A!', 'Vêm ondas (chuva fina, fila, teleguiado, tempestade) e o CHINELÃO da mãe. Pegue açaí (+50), coração e guarda-chuva.'],
    rulesDuo: ['Os dois correm juntos e somam pontos.', 'Cada um tem 3 vidas. Coração revive o parceiro.', 'Acaba quando todos caírem.'],
    controls: ['Esquerda e direita: correr', 'A: pular', 'B: arrancada'],
    init(st) { st.pl = (st.mode === 'duo' ? [[180, 300], [140, 240, 340], [120, 200, 280, 360]][NP(st) - 2] : [240]).map((x, i) => ({ x, y: 0, vy: 0, hp: 3, inv: 0, face: 1, i, dash: 0, dashCd: 0, dashDir: 1, guarda: 0 }));
      st.items = []; st.spawn = 0; st.flyT = 8; st.time = 0; st.acai = 0; st.rasp = 0; st.onda = null; st.ondaT = 9; st.mae = null; st.maeT = 24; },
    cai(st, x, o = {}) { st.items.push({ kind: 'chinelo', x, y: -30, vy: 0, warn: .7, rot: rnd(0, 6), ...o }); },
    machuca(st, p, forte) { if (p.inv > 0 || p.dash > 0) return false; p.hp -= forte ? 1 : 1; p.inv = 1.3; sfx('hit'); FX.batida(st, forte ? 2.5 : 1.2); FX.faisca(st, p.x, 236 - p.y, NE.vermelho, 10, 90); if (p.hp <= 0) { FX.clarao(st, '#ff3d6a', .3); FX.texto(st, p.x, 200, 'CAIU!', NE.vermelho, true); } return true; },
    update(st, dt) {
      st.time += dt; const diff = Math.min(1, st.time / 90), vivos = st.pl.filter((p) => p.hp > 0);
      st.pl.forEach((p) => { if (p.hp <= 0) return; const i = p.i; p.dashCd = Math.max(0, p.dashCd - dt);
        if (P[i].bp && p.dashCd <= 0) { p.dash = .2; p.dashCd = .9; p.dashDir = P[i].x || p.face; sfx('zap'); FX.faisca(st, p.x, 240 - p.y, i ? NE.ciano : NE.laranja, 6, 60); }
        if (p.dash > 0) { p.dash -= dt; p.x = clamp(p.x + p.dashDir * 430 * dt, 12, LW - 12); p.face = p.dashDir; }
        else { p.x = clamp(p.x + P[i].x * 170 * dt, 12, LW - 12); if (P[i].x) p.face = P[i].x; }
        if (p.y === 0 && P[i].ap) { p.vy = 230; sfx('bounce'); } p.vy -= 620 * dt; p.y = Math.max(0, p.y + p.vy * dt); if (p.y === 0) p.vy = 0; p.inv = Math.max(0, p.inv - dt); p.guarda = Math.max(0, p.guarda - dt); });
      // ondas com nome: durante a onda, a chuva normal para
      if (st.onda) { const O = st.onda; O.t -= dt; O.s -= dt;
        if (O.s <= 0) { const n = O.nome;
          if (n === 'CHUVA FINA') { O.s = .11; this.cai(st, rnd(10, LW - 10), { mini: 1, warn: .45 }); }
          else if (n === 'TEMPESTADE') { O.s = .16; this.cai(st, rnd(12, LW - 12), { warn: .55 }); }
          else if (n === 'TELEGUIADO') { O.s = .55; const alvo = vivos[irnd(0, Math.max(0, vivos.length - 1))]; this.cai(st, alvo ? alvo.x + rnd(-40, 40) : rnd(20, LW - 20), { segue: 1, warn: .8 }); }
          else { O.s = 1.6; const gap = irnd(1, 15); for (let k = 0; k < 18; k++) if (Math.abs(k - gap) > 1) this.cai(st, 14 + k * 26.5, { warn: 1 }); } }
        if (O.t <= 0) { st.onda = null; st.ondaT = rnd(9, 13) - diff * 3; } }
      else { st.ondaT -= dt; if (st.ondaT <= 0 && !st.mae) { const [nome, dur] = ONDAS[irnd(0, ONDAS.length - 1)]; st.onda = { nome, t: dur, s: .5 }; st.banner = { s: nome + '!', t: 1.2 }; FX.clarao(st, '#7a9ae8', .2); sfx('tick'); }
        st.spawn -= dt; if (st.spawn <= 0) { st.spawn = Math.max(.24, .85 - diff * .55); const x = rnd(14, LW - 14), r = Math.random(); if (r < .1) this.cai(st, x, { kind: 'acai' }); else if (r < .12) this.cai(st, x, { kind: 'coracao' }); else if (r < .145) this.cai(st, x, { kind: 'guarda' }); else this.cai(st, x, { warn: .7 - diff * .25 }); } }
      st.flyT -= dt; if (st.flyT <= 0) { st.flyT = rnd(6, 11) - diff * 3; const dir = Math.random() < .5 ? 1 : -1; st.items.push({ kind: 'voador', x: dir > 0 ? -20 : LW + 20, y: 232, vx: dir * (190 + diff * 90), warn: .8 }); }
      // o CHINELÃO da mãe: a sombra gigante persegue alguém e depois ele desce com tudo
      if (!st.mae && !st.onda) { st.maeT -= dt; if (st.maeT <= 0 && vivos.length) { const alvo = vivos[irnd(0, vivos.length - 1)]; st.mae = { x: alvo.x, alvo: alvo.i, t: 0 }; st.banner = { s: 'O CHINELÃO DA MÃE!', t: 1.3 }; sfx('lose'); } }
      if (st.mae) { const M = st.mae, alvo = st.pl[M.alvo]; M.t += dt;
        if (M.t < 1.6 && alvo) M.x += clamp(alvo.x - M.x, -95 * dt, 95 * dt);
        if (M.t >= 1.9 && !M.bateu) { M.bateu = 1; sfx('boom'); FX.batida(st, 3); FX.clarao(st, '#ffffff', .35); FX.anel(st, M.x, 248, NE.ciano, 60, .5); FX.anel(st, M.x, 248, '#3d7bff', 34, .35); FX.faisca(st, M.x, 246, NE.ciano, 22, 150); FX.texto(st, M.x, 190, 'CHINELÃO!', '#7ab0ff', true);
          for (const p of st.pl) { if (p.hp <= 0) continue; const d = Math.abs(p.x - M.x); if (d < 36 && p.y < 26) { if (p.guarda > 0 && p.dash <= 0 && p.inv <= 0) { p.guarda = 0; FX.texto(st, p.x, 200, 'GUARDA-CHUVA QUEBROU!', NE.magenta); FX.faisca(st, p.x, 210, NE.magenta, 12, 100); } else this.machuca(st, p, true); }
            else if (d < 70 && p.inv <= 0) { st.score[0] += 40; st.rasp++; FX.texto(st, p.x, 206 - p.y, 'RASPOU! +40', NE.amarelo, true); } } }
        if (M.t > 2.7) { st.mae = null; st.maeT = rnd(24, 32) - diff * 6; } }
      for (const it of st.items) {
        if (it.warn > 0) { it.warn -= dt; if (it.segue && vivos.length) { const alvo = vivos.reduce((a, b) => (Math.abs(b.x - it.x) < Math.abs(a.x - it.x) ? b : a)); it.x += clamp(alvo.x - it.x, -50 * dt, 50 * dt); } continue; }
        if (it.kind === 'voador') it.x += it.vx * dt;
        else { it.vy += (it.mini ? 700 : 520) * dt; it.y += it.vy * dt; it.x += (it.vx || 0) * dt; it.rot += dt * (it.mini ? 12 : 8);
          if (it.segue && !it.quica && vivos.length) { const alvo = vivos.reduce((a, b) => (Math.abs(b.x - it.x) < Math.abs(a.x - it.x) ? b : a)); it.x += clamp(alvo.x - it.x, -46 * dt, 46 * dt); } }
        if (!it.quica) for (const p of st.pl) { if (p.hp <= 0 || it.done) continue; const py = 248 - p.y, lar = it.mini ? 9 : 12, hit = it.kind === 'voador' ? Math.abs(it.x - p.x) < 10 && p.y < 14 : Math.abs(it.x - p.x) < lar && it.y > py - 30 && it.y < py;
          if (!hit) continue;
          if (it.kind === 'acai') { it.done = true; st.acai++; st.score[0] += 50; sfx('pick'); FX.texto(st, it.x, py - 30, '+50', NE.roxo); FX.faisca(st, it.x, py - 24, NE.roxo, 8, 70); }
          else if (it.kind === 'coracao') { it.done = true; const dead = st.pl.find((q) => q.hp <= 0); if (dead) { dead.hp = 1; dead.inv = 2; FX.texto(st, dead.x, 200, 'VOLTOU!', NE.lima, true); } else p.hp = Math.min(3, p.hp + 1); sfx('power'); FX.anel(st, p.x, py - 18, NE.vermelho, 20); }
          else if (it.kind === 'guarda') { it.done = true; p.guarda = 8; sfx('power'); FX.texto(st, p.x, py - 40, 'GUARDA-CHUVA!', NE.magenta); FX.anel(st, p.x, py - 30, NE.magenta, 24); }
          else if (it.kind === 'chinelo' && p.guarda > 0 && p.dash <= 0) { it.quica = 1; it.vy = -200; it.vx = rnd(-90, 90); sfx('bounce'); FX.faisca(st, it.x, py - 40, NE.magenta, 5, 70); st.score[0] += 5; }
          else if (this.machuca(st, p)) it.done = it.kind !== 'voador'; }
        if (it.kind !== 'voador' && it.y > 250) { it.done = true;
          if (it.kind === 'chinelo' && !it.quica) { FX.faisca(st, it.x, 249, '#7ab0ff', 3, 40);
            for (const p of st.pl) { const d = Math.abs(it.x - p.x); if (p.hp > 0 && p.inv <= 0 && p.y < 12 && d >= (it.mini ? 9 : 12) && d < 24) { st.score[0] += 15; st.rasp++; FX.texto(st, p.x, 206, 'RASPOU! +15', NE.amarelo); break; } } } }
        if (it.kind === 'voador' && (it.x < -40 || it.x > LW + 40)) it.done = true;
      }
      st.items = st.items.filter((it) => !it.done);
      st.score[0] += dt * 10;
      if (st.pl.every((p) => p.hp <= 0)) { sfx('lose'); st.end({ score: Math.round(st.score[0]), text: 'Sobreviveu ' + Math.floor(st.time) + ' s, pegou ' + st.acai + ' açaí e passou raspando ' + st.rasp + ' vezes.' }); }
    },
    drawLow(g, st) {
      // cidade neon de noite: lua, prédios com janelas acesas e letreiros, rua com faixa magenta
      cenaSynth(g, st.t * .5, { h: 236, cidade: true, sol: false, grade: false, montes: false });
      lua(g, 406, 36, 8);
      for (let i = 0; i < 6; i++) { const x = i * 90 + 10, h = 40 + (i % 3) * 18, y = 230 - h, lin = i % 2 ? NE.ciano : NE.magenta;
        R(g, x, y, 70, h + 20, '#120830'); R(g, x - 3, y - 2, 76, 2, lin); R(g, x - 3, y - 3, 76, 4, alfa(lin, .2));
        for (let k = 0; k < 3; k++) { const on = hash(i * 7 + k + Math.floor(st.t * .5)) > .3; R(g, x + 10 + k * 20, y + 12, 8, 10, on ? alfa([NE.amarelo, NE.ciano, NE.magenta][(i + k) % 3], .75) : '#1e1048'); }
        for (let wy = y + 40; wy < 238; wy += 12) for (let k = 0; k < 6; k++) R(g, x + 6 + k * 11, wy, 4, 5, hash(i * 31 + k * 7 + wy) > .55 ? alfa([NE.amarelo, NE.ciano, NE.magenta][(k + wy) % 3], .45) : '#180c3e');
        if (i % 3 === 1) { const on = Math.floor(st.t * 3 + i) % 4 !== 0; R(g, x + 20, y + 28, 30, 7, '#05030f'); R(g, x + 21, y + 29, 28, 5, on ? alfa(NE.lima, .85) : '#14301a'); } }
      R(g, 0, 250, LW, 20, '#0c0626'); luz(g, 0, 250, LW, 2, NE.ciano, .3); for (let x = 0; x < LW; x += 24) R(g, x, 258, 12, 1, alfa(NE.magenta, .7));
      const M = st.mae; if (M) { // sombra do chinelão e o chinelão descendo
        const sw = 34 + Math.min(1, M.t / 1.6) * 6, pisca = M.t > 1.2 && Math.floor(st.t * 14) % 2; for (let y = -4; y <= 4; y++) { const w = Math.round(sw * Math.sqrt(1 - (y / 5) ** 2)); for (let x = -w; x < w; x += 2) if ((x + y) % 4 === 0 || pisca) R(g, M.x + x, 250 + y, 2, 1, alfa(pisca ? NE.vermelho : '#3d7bff', .7)); }
        if (M.t > 1.6) { const k = Math.min(1, (M.t - 1.6) / .3), y = M.bateu ? 238 : -40 + k * 278, fade = M.t > 2.3 ? 1 - (M.t - 2.3) / .4 : 1; if (fade > 0) { const x0 = Math.round(M.x - 38), cor = alfa('#3d7bff', fade), esc = alfa('#1a3aa0', fade);
          R(g, x0 - 3, y - 13, 82, 28, alfa(NE.ciano, .25 * fade)); R(g, x0, y - 10, 76, 22, esc); R(g, x0 + 2, y - 8, 72, 18, cor); R(g, x0 + 24, y - 6, 26, 3, alfa('#ffffff', fade)); R(g, x0 + 34, y - 4, 4, 10, alfa('#ffffff', fade)); for (let k2 = 0; k2 < 8; k2++) R(g, x0 + 6 + k2 * 9, y + 8, 5, 2, alfa('#2a50c0', fade)); } } }
      for (const it of st.items) {
        if (it.kind === 'voador') { const dir = it.vx > 0 ? 1 : -1; if (it.warn > 0) { if (Math.floor(st.t * 10) % 2) txt(g, '!', dir > 0 ? 10 : LW - 10, 232, 10, '#e84a3a', 'center', null); continue; } R(g, it.x - dir * 22, it.y - 1, 10, 1, alfa(NE.ciano, .6)); R(g, it.x - dir * 18, it.y + 2, 6, 1, alfa(NE.ciano, .4)); R(g, it.x - 11, it.y - 4, 22, 8, alfa(NE.ciano, .3)); R(g, it.x - 10, it.y - 3, 20, 6, '#1a3aa0'); R(g, it.x - 8, it.y - 2, 16, 4, '#3d7bff'); R(g, it.x - 2, it.y - 5, 4, 3, '#ffffff'); continue; }
        const sw = Math.max(3, (it.mini ? 9 : 14) - Math.max(0, 250 - it.y) / 25), sc = it.segue ? NE.laranja : NE.magenta; if (!it.quica) { R(g, it.x - sw - 1, 248, sw * 2 + 2, 4, alfa(sc, .2)); R(g, it.x - sw, 249, sw * 2, 2, alfa(sc, .6)); }
        if (it.warn > 0) continue;
        if (it.kind === 'chinelo') { if (it.segue) for (let k = 1; k < 4; k++) R(g, it.x - 1, it.y - 6 - k * 6, 2, 3, alfa(NE.laranja, .5 - k * .12)); chinelo(g, it.x, it.y, it.rot, it.mini ? .6 : 1, it.segue ? '#ff8a3d' : it.quica ? '#9a8ac8' : '#3d7bff', it.segue ? '#a03a10' : '#1a3aa0'); }
        else if (it.kind === 'acai') { R(g, it.x - 6, it.y - 10, 12, 13, alfa(NE.roxo, .3)); R(g, it.x - 5, it.y - 8, 10, 10, NE.branco); R(g, it.x - 4, it.y - 7, 8, 4, '#b43dff'); R(g, it.x - 3, it.y - 9, 6, 2, NE.magenta); R(g, it.x + 1, it.y - 13, 1, 5, NE.vermelho); }
        else if (it.kind === 'guarda') { R(g, it.x - 8, it.y - 9, 16, 15, alfa(NE.magenta, .25)); R(g, it.x - 7, it.y - 6, 14, 2, NE.magenta); R(g, it.x - 5, it.y - 8, 10, 2, NE.magenta); R(g, it.x - 2, it.y - 9, 4, 1, '#ffb0f0'); R(g, it.x, it.y - 4, 1, 8, '#c8d0ff'); R(g, it.x - 2, it.y + 3, 2, 1, '#c8d0ff'); }
        else { R(g, it.x - 6, it.y - 5, 12, 10, alfa(NE.vermelho, .3)); R(g, it.x - 5, it.y - 4, 4, 4, NE.vermelho); R(g, it.x + 1, it.y - 4, 4, 4, NE.vermelho); R(g, it.x - 5, it.y - 1, 10, 3, NE.vermelho); R(g, it.x - 3, it.y + 2, 6, 2, NE.vermelho); R(g, it.x - 4, it.y - 3, 1, 1, '#ffffff'); }
      }
      for (const p of st.pl) { if (p.hp <= 0) continue; const top = 250 - p.y;
        if (p.guarda > 0 && (p.guarda > 2 || Math.floor(st.t * 8) % 2)) { const cx = Math.round(p.x), cy = top - 44; for (let y = 0; y < 7; y++) { const w = Math.round(16 * Math.sqrt(1 - ((6 - y) / 7) ** 2)); R(g, cx - w, cy + y, w * 2, 1, y < 2 ? '#ffb0f0' : NE.magenta); } for (let k = -14; k < 16; k += 7) R(g, cx + k, cy + 7, 3, 1, NE.magenta); R(g, cx, cy + 7, 1, 12, '#c8d0ff'); }
        if (p.dash > 0) for (let k = 1; k < 4; k++) R(g, p.x - p.dashDir * k * 9 - 6, top - 30, 12, 26, alfa(p.i ? NE.ciano : NE.laranja, .22 - k * .05)); }
    },
    drawMain(c, st) {
      st.pl.forEach((p) => { if (p.hp <= 0) { hero(c, PLAYER_TYPES[p.i], p.x * 2, 500, { facing: p.face, emotion: 'sad', opacity: .4 }); return; } if (p.inv > 0 && Math.floor(st.t * 14) % 2) return;
        if (p.dash > 0) for (let k = 3; k > 0; k--) hero(c, PLAYER_TYPES[p.i], (p.x - p.dashDir * k * 9) * 2, 500 - p.y * 2, { facing: p.face, moving: true, frame: st.t * 3, opacity: .12 * (4 - k) });
        hero(c, PLAYER_TYPES[p.i], p.x * 2, 500 - p.y * 2, { facing: p.face, moving: Math.abs(P[p.i].x) > 0 || p.dash > 0, frame: st.t * (p.dash > 0 ? 3 : 1.5), grounded: p.y === 0, vy: -p.vy }); });
      txt(c, 'PONTOS ' + Math.round(st.score[0]), W / 2, st.pl.length > 2 ? 44 : 16, 14);
      if (st.onda) txt(c, st.onda.nome, W / 2, st.pl.length > 2 ? 64 : 36, 12, '#7ab0ff');
      if (st.pl.length > 2) scoreBar(c, st.pl.map((p) => '♥'.repeat(Math.max(0, p.hp)) || '✕')); else st.pl.forEach((p, i) => txt(c, (st.mode === 'duo' ? PLAYER_NAME[i] + ' ' : '') + '♥'.repeat(Math.max(0, p.hp)) + '♡'.repeat(Math.max(0, 3 - Math.max(0, p.hp))), i ? W - 70 : 20, 16, 14, PLAYER_COL[i], i ? 'right' : 'left'));
    }
  });

  // 6. REFLEXO DO GALO
  // Sem som escrito: o sinal é o galo cantando de peito estufado, o sol nascendo e a palavra AGORA!.
  // Algumas rodadas pedem uma SETA em vez do A. Galinha, pato e o galo que estufa o peito e não canta tentam enganar.
  const GALO_DIR = { l: '←', r: '→', u: '↑', d: '↓' };
  GAMES.push({
    id: 'galo', name: 'REFLEXO DO GALO', sub: 'Espere o galo cantar e aperte primeiro.', color: '#e8c050', duo: 'versus', max: 4, medals: [1200, 1800, 2300],
    rules: ['Espere o galo cantar (o sol nasce e aparece AGORA!) e aperte A o mais rápido que puder.', 'Algumas rodadas mostram uma SETA: aperte essa seta. Abaixo de 250 ms é RAIO! (+100).', 'Galinha e pato passam para enganar, e o galo às vezes estufa o peito e não canta. 5 rodadas.'],
    rulesDuo: ['Os dois esperam o galo cantar.', 'Quem apertar primeiro o botão certo (A ou a SETA) ganha a rodada.', 'Apertou antes ou errou a seta? O ponto vai para o outro. Vence quem fizer 3.'],
    controls: ['A: apertar', 'Setas: rodada de SETA'],
    init(st) { st.round = 0; st.times = []; st.pts = [0, 0, 0, 0]; st.raios = 0; st.next(st); },
    falta(st, i, erro) { const r = st.r; r.state = 'early'; r.who = i; r.erro = erro ? 1 : 0; r.t = 0; sfx('lose'); FX.batida(st, 1); FX.clarao(st, '#ff3d6a', .2); if (st.mode === 'duo') { for (let k = 0; k < NP(st); k++) if (k !== i) st.pts[k]++; } else st.times.push(600); },
    update(st, dt) {
      const r = st.r, n = NP(st);
      if (r.state === 'wait') {
        r.wait -= dt; if (r.fakeAt !== null && r.wait <= r.fakeAt) { r.fake = { k: ['galinha', 'pato', 'peito'][irnd(0, 2)], t: 0, dir: Math.random() < .5 ? 1 : -1 }; r.fakeAt = null; sfx('fake'); }
        if (r.fake) { r.fake.t += dt; if (r.fake.t > 1.6) r.fake = null; }
        for (let i = 0; i < n && r.state === 'wait'; i++) if (P[i].ap || (r.seta && P[i].dirs.length)) this.falta(st, i);
        if (r.state === 'wait' && r.wait <= 0) { r.state = 'go'; r.t = 0; r.fake = null; sfx('crow'); FX.clarao(st, '#ffe94d', .3); FX.anel(st, 262, 140, NE.amarelo, 40, .4); }
      } else if (r.state === 'go') {
        r.t += dt;
        for (let i = 0; i < n && r.state === 'go'; i++) { const ds = P[i].dirs, certo = r.seta ? ds[0] === r.seta : P[i].ap, errado = r.seta ? (ds.length && ds[0] !== r.seta) || P[i].ap : false;
          if (errado) { this.falta(st, i, true); break; }
          if (!certo) continue;
          r.state = 'hit'; r.who = i; r.ms = Math.round(r.t * 1000); r.t2 = 0; sfx('pick'); const x = n === 1 ? 240 : n === 2 ? (i ? 360 : 120) : 80 + i * (320 / (n - 1));
          FX.faisca(st, x, 200, PLAYER_COL[i], 12, 110); FX.anel(st, x, 200, PLAYER_COL[i], 26);
          if (r.ms < 250) { r.raio = 1; FX.texto(st, x, 150, 'RAIO!', NE.amarelo, true); FX.clarao(st, '#ffffff', .4); FX.batida(st, 1.5); FX.estrela(st, x - 14, 170, NE.amarelo); FX.estrela(st, x + 16, 178, NE.amarelo); if (st.mode === 'solo') st.raios++; }
          if (st.mode === 'duo') st.pts[i]++; else st.times.push(r.ms); }
        if (r.state === 'go' && r.t > 2) { r.state = 'hit'; r.who = null; r.ms = 2000; r.t2 = 0; if (st.mode === 'solo') st.times.push(1000); }
      } else { r.t2 = (r.t2 || 0) + dt; r.t = (r.t || 0) + dt;
        if ((r.t2 > 1.6 && r.state === 'hit') || (r.state === 'early' && r.t > 1.6)) {
          const done = st.mode === 'solo' ? st.times.length >= 5 : Math.max(...st.pts) >= 3;
          if (done) { if (st.mode === 'solo') { const sc = st.times.reduce((s, ms) => s + Math.max(0, 800 - ms), 0) + st.raios * 100, avg = Math.round(st.times.reduce((a, b) => a + b, 0) / st.times.length); st.end({ score: sc, text: 'Tempo médio: ' + avg + ' ms' + (st.raios ? ' · ' + st.raios + ' RAIO' + (st.raios > 1 ? 'S' : '') : '') }); } else { const sc = st.pts.slice(0, n), best = Math.max(...sc), w = sc.filter((v) => v === best).length > 1 ? null : sc.indexOf(best); st.end({ winner: w, text: w === null ? 'Empate de reflexos!' : PLAYER_NAME[w] + ' tem o reflexo mais rápido da roça!' }); } }
          else st.next(st);
        } }
    },
    drawLow(g, st) {
      // noite estrelada esperando; quando o galo canta, o céu vira nascer do sol synthwave
      const r = st.r, go = r.state === 'go' || r.state === 'hit';
      cenaSynth(g, st.t, { h: 150, manha: go, sol: go });
      if (!go) lua(g, 71, 35, 7);
      for (let x = 0; x < LW; x += 40) { R(g, x, 160, 4, 40, '#1a0c3a'); R(g, x, 160, 4, 1, NE.ciano); R(g, x + 3, 161, 1, 39, alfa(NE.ciano, .45)); }
      luz(g, 0, 168, LW, 2, NE.magenta, .3); luz(g, 0, 184, LW, 2, NE.magenta, .3);
      // o galo: estufa o peito quando canta (e quando finge que vai cantar)
      const F = r.fake, finge = F && F.k === 'peito' ? Math.sin(Math.min(1, F.t / 1.2) * Math.PI) : 0, canta = r.state === 'go' ? Math.min(1, r.t * 8) : r.state === 'hit' ? .6 : 0, e = Math.round(Math.max(finge, canta) * 4);
      const bx = 240, by = 168 - (go ? 6 : 0) - Math.round(finge * 2), corpo = NE.branco, cauda = '#3dff9a', cauda2 = '#20c870', crista = NE.vermelho;
      if (go) R(g, bx - 26, by - 42, 52, 46, alfa(NE.amarelo, .12));
      R(g, bx - 11 - e, by - 19 - e, 22 + e * 2, 18 + e, alfa(go ? NE.amarelo : NE.ciano, .2));
      R(g, bx - 10 - e, by - 18 - e, 20 + e * 2, 16 + e, corpo); R(g, bx + 2, by - 15 - e, 6 + e, 8 + e, '#fff0d8'); R(g, bx - 14 - e, by - 16, 6, 10, cauda2); R(g, bx - 16 - e, by - 22 - e, 6, 10, cauda); R(g, bx - 18 - e, by - 20 - e, 2, 6, alfa(cauda, .6));
      const hy = by - 30 - e; R(g, bx + 6, hy, 10, 12, corpo); R(g, bx + 8, hy - 4, 6, 4, crista); R(g, bx + 7, hy - 6, 2, 2, crista); R(g, bx + 11, hy - 6, 2, 2, crista); R(g, bx + 12, hy + 3, 2, 2, NE.tinta); R(g, bx + 10, hy + 10, 4, 4, crista);
      if (canta) { R(g, bx + 16, hy + 3, 6, 2, NE.laranja); R(g, bx + 16, hy + 7, 5, 2, NE.laranja); R(g, bx + 16, hy + 5, 3, 2, '#5a0a1a');
        for (let k = 0; k < 3; k++) { const rr = 8 + k * 9 + ((st.t * 40) % 9); for (let a = -5; a <= 5; a++) { const an = a * .12; R(g, bx + 22 + Math.round(Math.cos(an) * rr), hy + 6 + Math.round(Math.sin(an) * rr), 2, 2, alfa(k % 2 ? NE.magenta : NE.amarelo, .9 - k * .25)); } } }
      else R(g, bx + 16, hy + 4, 4, 3, NE.laranja);
      R(g, bx - 4, by - 2, 2, 4, NE.laranja); R(g, bx + 3, by - 2, 2, 4, NE.laranja); R(g, bx - 6, by - 14, 10, 1, 'rgba(160,200,255,.5)');
      if (go) for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + st.t; R(g, bx + Math.cos(a) * (40 + (st.t * 60) % 30), by - 24 + Math.sin(a) * (24 + (st.t * 40) % 20), 3, 3, i % 2 ? NE.amarelo : NE.magenta); }
      if (r.seta && r.state === 'go') { R(g, 216, 46, 48, 48, alfa(NE.amarelo, .12)); setaPx(g, 239, 69, r.seta, 3, alfa(NE.laranja, .5)); setaPx(g, 240, 70, r.seta, 2, Math.floor(st.t * 12) % 2 ? NE.amarelo : '#ffffff'); }
      // enganações: galinha ou pato atravessando o palco
      if (F && F.k !== 'peito') { const x = Math.round(F.dir > 0 ? -20 + F.t * 330 : LW + 20 - F.t * 330), y = 178, pula = Math.floor(st.t * 10) % 2;
        if (F.k === 'galinha') { R(g, x - 8, y - 12 - pula, 16, 14, alfa(NE.magenta, .2)); R(g, x - 7, y - 10 - pula, 12, 9, '#ffe8d0'); R(g, x + (F.dir > 0 ? 3 : -7), y - 15 - pula, 5, 6, '#ffe8d0'); R(g, x + (F.dir > 0 ? 4 : -6), y - 17 - pula, 3, 2, NE.vermelho); R(g, x + (F.dir > 0 ? 8 : -9), y - 13 - pula, 2, 1, NE.laranja); R(g, x - 3, y - 1, 1, 3, NE.laranja); R(g, x + 1, y - 1, 1, 3, NE.laranja); }
        else { R(g, x - 9, y - 11 - pula, 18, 13, alfa(NE.ciano, .2)); R(g, x - 8, y - 8 - pula, 14, 7, '#f4f0ff'); R(g, x + (F.dir > 0 ? 3 : -8), y - 14 - pula, 5, 6, '#3dff9a'); R(g, x + (F.dir > 0 ? 8 : -11), y - 12 - pula, 3, 2, NE.amarelo); R(g, x - 3, y - 1, 3, 2, NE.laranja); R(g, x + 2, y - 1, 3, 2, NE.laranja); } }
    },
    drawMain(c, st) {
      const r = st.r;
      if (r.state === 'wait') { txt(c, 'ESPERA...', W / 2, 140, 22, '#c8c8e8'); if (r.seta) txt(c, 'RODADA DE SETA', W / 2, 172, 14, '#ffe94d'); }
      if (r.state === 'go') txt(c, r.seta ? 'AGORA! SETA ' + GALO_DIR[r.seta] : 'AGORA! APERTE A', W / 2, r.seta ? 210 : 140, r.seta ? 30 : 40, '#fff3a0', 'center', '#a04010');
      if (r.state === 'early') txt(c, (st.mode === 'duo' ? PLAYER_NAME[r.who] + ' ' : '') + (r.erro ? (r.seta ? 'ERROU A SETA!' : 'NÃO ERA SETA!') : 'APERTOU ANTES!'), W / 2, 140, 26, '#ff8a7a');
      if (r.state === 'hit') txt(c, r.who === null ? 'NINGUÉM APERTOU!' : (st.mode === 'duo' ? PLAYER_NAME[r.who] + ' · ' : '') + r.ms + ' ms', W / 2, 140, 32, r.who === null ? '#ff8a7a' : PLAYER_COL[r.who || 0]);
      const n = NP(st); for (let i = 0; i < n; i++) { const x = n === 1 ? W / 2 : n === 2 ? (i ? 720 : 240) : 160 + i * (640 / (n - 1)), react = r.state === 'hit' && r.who === i; hero(c, PLAYER_TYPES[i], x, 520, { facing: i ? -1 : 1, attack: react, attackProgress: .5, emotion: r.state === 'early' && r.who === i ? 'embarrassed' : undefined, frame: st.t, scale: 1.4 }); }
      if (st.mode === 'solo') txt(c, 'RODADA ' + Math.min(5, st.times.length + (r.state === 'wait' || r.state === 'go' ? 1 : 0)) + ' / 5' + (st.raios ? '   RAIOS ' + st.raios : ''), W / 2, 18, 14);
      else scoreBar(c, st.pts.slice(0, n));
    },
    extra: { next(st) { st.round++; const wait = rnd(1.6, 4.4); st.r = { state: 'wait', wait, seta: st.round > 1 && Math.random() < .4 ? 'lrud'[irnd(0, 3)] : null, fakeAt: Math.random() < .6 ? rnd(.6, wait - .5) : null, fake: null, t: 0 }; } }
  });

  // 7. MEMÓRIA DA FEIRA (jogo da memória)
  const FEIRA = ['milho', 'melancia', 'acai', 'bolo', 'chapeu', 'chinelo', 'cafe', 'caderno', 'galo', 'bola'];
  function feiraIcon(g, kind, x, y) {
    const p = (a, b, w, h, col) => R(g, x + a, y + b, w, h, col);
    switch (kind) {
      case 'milho': p(7, 2, 6, 14, '#f6c445'); for (let i = 0; i < 6; i++) p(8 + (i % 2) * 2, 3 + i * 2, 1, 1, '#fff2a0'); p(4, 8, 4, 10, '#7ab84a'); p(12, 9, 4, 9, '#5a9a3a'); break;
      case 'melancia': p(2, 8, 16, 8, '#2f7a3a'); p(3, 8, 14, 6, '#e84a5a'); p(3, 8, 14, 1, '#f0f0c0'); for (let i = 0; i < 4; i++) p(5 + i * 3, 10 + (i % 2), 1, 2, '#1a1a1a'); break;
      case 'acai': p(5, 6, 10, 12, '#f0f0f0'); p(6, 7, 8, 4, '#5a1a5a'); p(7, 4, 6, 3, '#9a3a8a'); p(11, 1, 1, 6, '#e84a3a'); break;
      case 'bolo': p(3, 9, 14, 8, '#7a4a2a'); p(3, 7, 14, 3, '#f0d0e0'); p(9, 3, 2, 4, '#f0f0f0'); p(9, 2, 2, 1, '#ffb347'); p(3, 12, 14, 1, '#f0d0e0'); break;
      case 'chapeu': p(2, 12, 16, 3, '#c8a050'); p(5, 6, 10, 7, '#e0c070'); p(5, 10, 10, 2, '#7a4a2a'); break;
      case 'chinelo': p(6, 2, 8, 16, '#2a5ad0'); p(7, 3, 6, 14, '#4a8af0'); p(9, 5, 2, 5, '#f0f0f0'); break;
      case 'cafe': p(4, 7, 10, 9, '#f0f0f0'); p(5, 8, 8, 3, '#5a3a22'); p(14, 9, 3, 4, '#f0f0f0'); p(6, 2, 1, 4, 'rgba(255,255,255,.6)'); p(9, 3, 1, 3, 'rgba(255,255,255,.6)'); break;
      case 'caderno': p(4, 3, 12, 15, '#3a6ad0'); p(5, 4, 10, 13, '#f0ead2'); for (let i = 0; i < 4; i++) p(6, 6 + i * 3, 8, 1, '#9ab8d8'); p(4, 3, 2, 15, '#d03a3a'); break;
      case 'galo': p(5, 8, 9, 7, '#f4f0e0'); p(11, 4, 5, 5, '#f4f0e0'); p(12, 2, 3, 2, '#e83a3a'); p(16, 6, 2, 1, '#e8a83a'); p(2, 6, 4, 6, '#2a5a3a'); p(7, 15, 1, 3, '#e8a83a'); p(10, 15, 1, 3, '#e8a83a'); break;
      case 'lupa': p(3, 3, 10, 10, '#ffe94d'); p(5, 5, 6, 6, '#3df5ff'); p(6, 6, 2, 2, '#ffffff'); p(12, 12, 3, 3, '#c8a050'); p(14, 14, 3, 3, '#c8a050'); break;
      case 'relogio': p(3, 3, 14, 14, '#ffe94d'); p(5, 5, 10, 10, '#fff6d0'); p(9, 6, 2, 5, '#1a0a3a'); p(10, 10, 4, 2, '#1a0a3a'); p(8, 1, 4, 2, '#ff3d6a'); break;
      case 'bola': p(4, 4, 12, 12, '#f4f4f4'); p(8, 7, 4, 4, '#1a1a1a'); p(4, 9, 3, 2, '#1a1a1a'); p(13, 9, 3, 2, '#1a1a1a'); p(8, 4, 4, 1, '#1a1a1a'); break;
    }
  }
  GAMES.push({
    id: 'memoria', name: 'MEMÓRIA DA FEIRA', sub: 'Ache os pares antes do relógio e da galinha.', color: '#c08ae8', duo: 'versus', max: 4, medals: [600, 1000, 1300],
    rules: ['Vire duas cartas: se forem iguais, o par é seu. Pares seguidos dão bônus de SEQUÊNCIA.', 'Sozinho, você tem 90 segundos. Par da LUPA mostra todas as cartas; par do RELÓGIO dá +10 s.', 'Errou 3 vezes seguidas? A galinha passa correndo e troca duas cartas de lugar.'],
    rulesDuo: ['Cada um joga na sua vez. Acertou o par? Joga de novo.', 'LUPA mostra todas as cartas; RELÓGIO dá uma VEZ DUPLA (o próximo erro não passa a vez).', 'Quem juntar mais pares vence.'],
    controls: ['Direcional: escolher carta', 'A: virar (ou toque na carta)'],
    init(st) { const tipos = FEIRA.slice(0, 8).concat(['lupa', 'relogio']), deck = tipos.concat(tipos).map((k) => ({ k, up: false, done: false, flip: 0 })); for (let i = deck.length - 1; i > 0; i--) { const j = irnd(0, i); [deck[i], deck[j]] = [deck[j], deck[i]]; }
      st.cards = deck; st.cur = 0; st.open = []; st.wait = 0; st.moves = 0; st.combo = 0; st.best = 0; st.turn = 0; st.pairs = [0, 0, 0, 0]; st.time = 0; st.limite = 90; st.erros = 0; st.lupa = 0; st.galinha = null; st.dupla = 0; },
    pos(i) { return { x: 98 + (i % 5) * 58, y: 34 + Math.floor(i / 5) * 56 }; },
    flip(st, i) { const c = st.cards[i]; if (st.wait > 0 || st.lupa > 0 || c.up || c.done || st.open.length >= 2) return; c.up = true; c.flip = 1; st.open.push(i); sfx('move');
      if (st.open.length === 2) { st.moves++; const [a, b] = st.open.map((k) => st.cards[k]), pa = this.pos(st.open[0]), pb = this.pos(st.open[1]);
        if (a.k === b.k) { a.done = b.done = true; st.open = []; st.combo++; st.erros = 0; st.best = Math.max(st.best, st.combo); st.pairs[st.turn]++; st.score[st.turn] += 100 + (st.combo - 1) * 50; sfx('pick');
          for (const q of [pa, pb]) { FX.faisca(st, q.x + 26, q.y + 25, NE.lima, 10, 90); FX.anel(st, q.x + 26, q.y + 25, NE.lima, 26); }
          FX.texto(st, pb.x + 26, pb.y + 10, st.combo > 1 ? 'SEQUÊNCIA x' + st.combo : 'PAR!', st.combo > 2 ? NE.amarelo : NE.lima, st.combo > 2);
          if (a.k === 'lupa') { st.lupa = 1.6; sfx('power'); FX.clarao(st, NE.ciano, .25); FX.texto(st, 240, 130, 'LUPA! OLHA TUDO', NE.ciano, true); }
          if (a.k === 'relogio') { sfx('power'); FX.clarao(st, NE.amarelo, .2); if (st.mode === 'solo') { st.limite += 10; FX.texto(st, 240, 130, '+10 SEGUNDOS', NE.amarelo, true); } else { st.dupla = 1; FX.texto(st, 240, 130, 'VEZ DUPLA!', NE.amarelo, true); } } }
        else { st.wait = .9; st.combo = 0; st.erros++; FX.faisca(st, pa.x + 26, pa.y + 25, NE.vermelho, 4, 50); FX.faisca(st, pb.x + 26, pb.y + 25, NE.vermelho, 4, 50); } } },
    tap(st, x, y) { for (let i = 0; i < st.cards.length; i++) { const p = this.pos(i); if (x >= p.x && x < p.x + 52 && y >= p.y && y < p.y + 50) { st.cur = i; this.flip(st, i); return; } } },
    embaralha(st) { // a galinha troca duas cartas fechadas de lugar
      const livres = st.cards.map((c, i) => (!c.done && !c.up ? i : -1)).filter((i) => i >= 0); if (livres.length < 3) return;
      const a = livres[irnd(0, livres.length - 1)]; let b = a; while (b === a) b = livres[irnd(0, livres.length - 1)];
      [st.cards[a].k, st.cards[b].k] = [st.cards[b].k, st.cards[a].k]; st.cards[a].flip = st.cards[b].flip = 1; st.erros = 0;
      const pa = this.pos(a), pb = this.pos(b); st.galinha = { t: 0, y: pa.y + 48 }; sfx('fake'); FX.texto(st, 240, 250, 'A GALINHA EMBARALHOU!', NE.magenta, true); FX.anel(st, pa.x + 26, pa.y + 25, NE.magenta, 24); FX.anel(st, pb.x + 26, pb.y + 25, NE.magenta, 24);
    },
    update(st, dt) {
      st.time += dt; for (const c of st.cards) c.flip = Math.max(0, c.flip - dt * 5); st.lupa = Math.max(0, st.lupa - dt);
      if (st.galinha) { st.galinha.t += dt; if (st.galinha.t > 1.3) st.galinha = null; }
      if (st.wait > 0) { st.wait -= dt; if (st.wait <= 0) { for (const i of st.open) { st.cards[i].up = false; st.cards[i].flip = 1; } st.open = []; if (st.mode === 'duo') { if (st.dupla) { st.dupla = 0; FX.texto(st, 240, 250, 'VEZ DUPLA: JOGA DE NOVO', NE.amarelo); } else st.turn = (st.turn + 1) % NP(st); } if (st.erros >= 3) this.embaralha(st); } }
      const p = P[st.mode === 'duo' ? st.turn : 0]; while (p.dirs.length) { const d = p.dirs.shift(); const c = st.cur % 5, r = Math.floor(st.cur / 5); if (d === 'l') st.cur = r * 5 + (c + 4) % 5; if (d === 'r') st.cur = r * 5 + (c + 1) % 5; if (d === 'u') st.cur = ((r + 3) % 4) * 5 + c; if (d === 'd') st.cur = ((r + 1) % 4) * 5 + c; }
      P.forEach((q) => (q.dirs = []));
      if (p.ap) this.flip(st, st.cur);
      const resta = st.limite - st.time;
      if (st.mode === 'solo' && resta <= 0 && !st.cards.every((c) => c.done)) { sfx('lose'); st.end({ score: st.pairs[0] * 80 + st.best * 30, text: 'Acabou o tempo! ' + st.pairs[0] + ' de 10 pares.' }); return; }
      if (st.cards.every((c) => c.done)) { if (st.mode === 'solo') { const sc = Math.max(100, 1500 - st.moves * 25 - Math.floor(st.time) * 3 + st.best * 50 + Math.floor(Math.max(0, resta)) * 5); st.end({ score: sc, text: st.moves + ' jogadas em ' + Math.floor(st.time) + ' segundos.' }); } else { const sc = st.pairs.slice(0, NP(st)), best = Math.max(...sc), w = sc.filter((v) => v === best).length > 1 ? null : sc.indexOf(best); st.end({ winner: w, text: sc.join(' · ') + ' pares.' }); } sfx('win'); }
    },
    drawLow(g, st) {
      // painel de circuito com letreiro de lâmpadas; cartas de vidro com chip DR no verso
      R(g, 0, 0, LW, LH, NE.noite); for (let y = 28; y < LH; y += 12) for (let x = 6; x < LW; x += 12) R(g, x, y, 1, 1, '#1c1250');
      for (let i = 0; i < 10; i++) { const y = 36 + i * 23, x0 = (hash(i) * 50) | 0, w = 50 + ((hash(i + 3) * 30) | 0); R(g, x0, y, w, 1, '#1a0e48'); R(g, x0 + w, y, 1, 8, '#1a0e48'); R(g, LW - 80 - x0, y + 10, 80, 1, '#1a0e48'); R(g, LW - 80 - x0, y + 10, 2, 2, '#2a1a6a'); }
      R(g, 0, 0, LW, 22, '#0c0628'); const fase = Math.floor(st.t * 6); for (let x = 0, i = 0; x < LW; x += 12, i++) { const on = (i + fase) % 3 === 0, col = [NE.magenta, NE.ciano, NE.amarelo][i % 3]; if (on) R(g, x + 1, 5, 10, 12, alfa(col, .22)); R(g, x + 2, 6, 8, 10, on ? col : alfa(col, .16)); }
      luz(g, 0, 22, LW, 2, NE.magenta, .3);
      st.cards.forEach((c, i) => { const p = this.pos(i), on = i === st.cur, squash = Math.round(Math.abs(Math.cos(c.flip * Math.PI / 2)) * 26) || 2, cx = p.x + 26;
        if (on) { const col = st.mode === 'duo' ? neon(PLAYER_COL[st.turn]) : NE.amarelo; R(g, p.x - 5, p.y - 5, 62, 60, alfa(col, .22)); R(g, p.x - 3, p.y - 3, 58, 56, col); R(g, p.x - 1, p.y - 1, 54, 52, NE.noite); }
        if (c.done) { R(g, cx - squash, p.y, squash * 2, 50, NE.lima); R(g, cx - squash + 1, p.y + 1, squash * 2 - 2, 48, '#0c2a20'); feiraIcon(g, c.k, cx - 10, p.y + 15); R(g, cx - squash, p.y, squash * 2, 50, 'rgba(125,255,106,.08)'); return; }
        const especial = c.k === 'lupa' || c.k === 'relogio';
        if (c.up || st.lupa > 0) { R(g, cx - squash, p.y, squash * 2, 50, especial ? NE.amarelo : st.lupa > 0 && !c.up ? '#7ab0ff' : NE.ciano); R(g, cx - squash + 1, p.y + 1, squash * 2 - 2, 48, '#141040'); R(g, cx - squash + 2, p.y + 2, Math.max(0, squash - 4), 1, 'rgba(255,255,255,.3)'); if (squash > 18) feiraIcon(g, c.k, cx - 10, p.y + 15); }
        else { R(g, cx - squash, p.y, squash * 2, 50, NE.magenta); R(g, cx - squash + 1, p.y + 1, squash * 2 - 2, 48, '#1a0838'); for (let y = 5; y < 46; y += 6) R(g, cx - squash + 3, p.y + y, Math.max(0, squash * 2 - 6), 1, 'rgba(255,61,240,.14)');
          if (squash > 18) { R(g, cx - 1, p.y + 3, 1, 14, alfa(NE.magenta, .4)); R(g, cx - 1, p.y + 33, 1, 14, alfa(NE.magenta, .4)); R(g, cx - 11, p.y + 18, 22, 14, alfa(NE.ciano, .25)); R(g, cx - 10, p.y + 19, 20, 12, NE.tinta); R(g, cx - 10, p.y + 19, 20, 1, NE.ciano); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) R(g, cx + s * 12 - (s < 0 ? 1 : 0), p.y + 21 + k * 3, 2, 1, NE.ciano); txt(g, 'DR', cx, p.y + 25, 8, '#3df5ff', 'center', null); } } });
          const G = st.galinha; if (G) { // a galinha atravessa a fileira e troca duas cartas de lugar
        const x = Math.round(-20 + G.t * 420), y = G.y, pula = Math.floor(st.t * 12) % 2; R(g, x - 9, y - 13 - pula, 18, 16, alfa(NE.magenta, .25)); R(g, x - 8, y - 10 - pula, 13, 10, '#ffe8d0'); R(g, x + 3, y - 16 - pula, 6, 7, '#ffe8d0'); R(g, x + 4, y - 18 - pula, 3, 2, NE.vermelho); R(g, x + 9, y - 13 - pula, 3, 1, NE.laranja); R(g, x + 6, y - 14 - pula, 1, 1, NE.tinta); R(g, x - 3, y, 1, 3, NE.laranja); R(g, x + 1, y, 1, 3, NE.laranja);
        for (let k = 1; k < 4; k++) R(g, x - 10 - k * 7, y - 2 + (k % 2) * 2, 3, 2, alfa('#ffe8d0', .4 - k * .1)); }
    },
    drawMain(c, st) {
      if (st.mode === 'solo') { const resta = Math.max(0, Math.ceil((st.limite || 90) - st.time)), pouco = resta <= 10; txt(c, 'JOGADAS ' + st.moves + '   PARES ' + st.pairs[0] + '/10', W / 2, 520, 12); txt(c, 'TEMPO ' + resta, W - 30, 520, pouco ? 16 : 13, pouco ? (Math.floor(st.t * 4) % 2 ? '#ff3d6a' : '#ffffff') : '#ffe94d', 'right'); }
      else { scoreBar(c, st.pairs.slice(0, NP(st))); txt(c, 'VEZ DE ' + PLAYER_NAME[st.turn] + (st.dupla ? ' · VEZ DUPLA' : ''), W / 2, 520, 13, PLAYER_COL[st.turn]); }
      if (st.erros >= 2 && !st.galinha) txt(c, 'CUIDADO: A GALINHA ESTÁ DE OLHO', 30, 520, 11, '#ff8ad0', 'left');
    }
  });

  // 8. TIRO AO ALVO NO AÇUDE
  // Acertos seguidos sobem a SÉRIE (até x5); errar ou acertar a vaca zera.
  // Aos 45, 30 e 15 s vem um evento: revoada de patos, festa dos balões ou ovos de ouro.
  const TIRO_EVT = ['REVOADA DE PATOS', 'FESTA DOS BALÕES', 'OVOS DE OURO'];
  GAMES.push({
    id: 'tiro', name: 'TIRO AO ALVO NO AÇUDE', sub: 'Estilingue de papel e muita mira.', color: '#e85a4a', duo: 'versus', max: 4, medals: [500, 1000, 1600],
    rules: ['Mire e atire bolinhas de papel em 60 segundos. Lata +10, balão +15, pato +20, galinha dourada +50.', 'Acertos seguidos sobem a SÉRIE, até x5. Errar o tiro ou acertar a vaca (-30) zera a série.', 'Aos 45, 30 e 15 s vem um evento: revoada de patos, festa dos balões ou ovos de ouro.'],
    rulesDuo: ['Cada um com sua mira, os alvos são os mesmos.', 'Cada um tem a sua SÉRIE. Quem fizer mais pontos em 60 segundos vence.', 'A vaca tira 30 pontos e zera a série de quem acertar.'],
    controls: ['Direcional: mover a mira', 'A: atirar (ou toque no alvo)'],
    init(st) { st.time = 60; st.aim = (st.mode === 'duo' ? [[160, 320], [120, 240, 360], [96, 192, 288, 384]][NP(st) - 2] : [240]).map((x) => ({ x, y: 130, cd: 0 })); st.shots = []; st.cans = Array.from({ length: 8 }, (_, i) => ({ x: 70 + i * 46, up: true, t: 0 })); st.ducks = []; st.balloons = []; st.chick = null; st.cow = null; st.spawnD = 0; st.spawnB = 1; st.fx = [];
      st.serie = [0, 0, 0, 0]; st.melhor = 0; st.ovos = []; st.evento = null; st.prox = 45; st.evOff = irnd(0, 2); },
    shoot(st, i, x, y) { const a = st.aim[i]; if (!a || a.cd > 0 || st.ended) return; a.cd = .28; st.shots.push({ i, sx: st.aim.length > 1 ? 60 + i * (360 / (st.aim.length - 1)) : 240, x, y, t: 0 }); sfx('bounce'); },
    tap(st, x, y) { const a = st.aim[0]; a.x = x; a.y = y; this.shoot(st, 0, x, y); },
    hit(st, s) { const i = s.i;
      const add = (base, x, y, cor) => { st.serie[i]++; st.melhor = Math.max(st.melhor, st.serie[i]); const m = Math.min(5, 1 + Math.floor((st.serie[i] - 1) / 3)), pts = base * m; st.score[i] += pts; sfx('pick');
        FX.texto(st, x, y, '+' + pts, cor, m >= 3); FX.faisca(st, x, y, cor, 6 + m * 2, 70 + m * 10); FX.anel(st, x, y, cor, 12 + m * 3, .3);
        if (m > 1 && (st.serie[i] - 1) % 3 === 0) { FX.texto(st, x, y - 16, 'SÉRIE x' + m, m >= 5 ? NE.magenta : NE.ciano, true); FX.estrela(st, x - 10, y - 10, NE.amarelo); } };
      if (st.chick && Math.abs(s.x - st.chick.x) < 10 && Math.abs(s.y - st.chick.y) < 9) { add(50, st.chick.x, st.chick.y, NE.amarelo); FX.clarao(st, '#ffe94d', .2); st.chick = null; return; }
      for (const o of st.ovos) if (!o.pop && Math.abs(s.x - o.x) < 6 && Math.abs(s.y - o.y) < 7) { o.pop = true; add(25, o.x, o.y, NE.amarelo); return; }
      for (const b of st.balloons) if (!b.pop && Math.abs(s.x - b.x) < 8 && Math.abs(s.y - b.y) < 10) { b.pop = true; add(b.ouro ? 40 : 15, b.x, b.y, b.ouro ? NE.amarelo : neon(b.col)); return; }
      for (const d of st.ducks) if (!d.down && Math.abs(s.x - d.x) < 10 && Math.abs(s.y - (d.y - 6)) < 9) { d.down = true; add(20, d.x, d.y - 8, NE.laranja); return; }
      for (const c of st.cans) if (c.up && Math.abs(s.x - c.x) < 6 && s.y > 100 && s.y < 120) { c.up = false; c.t = 3; add(10, c.x, 104, '#c8d0ff'); return; }
      if (st.cow && Math.abs(s.x - st.cow.x) < 20 && Math.abs(s.y - 150) < 14) { st.score[i] = Math.max(0, st.score[i] - 30); st.serie[i] = 0; st.cow.hit = .6; sfx('lose'); FX.batida(st, 1); FX.texto(st, st.cow.x, 132, 'VACA! -30', NE.vermelho, true); FX.faisca(st, st.cow.x, 146, NE.vermelho, 8, 70); return; }
      if (st.serie[i] >= 3) FX.texto(st, s.x, s.y - 8, 'SÉRIE PERDIDA', '#8a8ab0'); st.serie[i] = 0; sfx('hit'); FX.faisca(st, s.x, s.y, '#8a8ab0', 3, 30); },
    update(st, dt) {
      st.time -= dt;
      st.aim.forEach((a, i) => { a.x = clamp(a.x + P[i].x * 210 * dt, 8, LW - 8); a.y = clamp(a.y + P[i].y * 190 * dt, 30, 240); a.cd -= dt; if (P[i].ap) this.shoot(st, i, a.x, a.y); });
      for (const s of st.shots) { s.t += dt; if (s.t >= .14 && !s.done) { s.done = true; this.hit(st, s); } } st.shots = st.shots.filter((s) => s.t < .2);
      for (const c of st.cans) if (!c.up) { c.t -= dt; if (c.t <= 0) c.up = true; }
      // eventos aos 45, 30 e 15 segundos
      if (st.prox > 0 && st.time <= st.prox) { const nome = TIRO_EVT[((45 - st.prox) / 15 + st.evOff) % 3]; st.evento = { nome, t: 6, s: 0 }; st.prox -= 15; st.banner = { s: nome + '!', t: 1.4 }; sfx('power'); FX.clarao(st, '#ffe94d', .2);
        if (nome === 'OVOS DE OURO') { const dir = Math.random() < .5 ? 1 : -1; st.chick = { x: dir > 0 ? -10 : LW + 10, y: 44, vx: dir * 70, choca: 1 }; } }
      const E = st.evento; if (E) { E.t -= dt; E.s -= dt;
        if (E.s <= 0) { if (E.nome === 'REVOADA DE PATOS') { E.s = .24; const dir = Math.random() < .5 ? 1 : -1, by = rnd(50, 150); st.ducks.push({ x: dir > 0 ? -12 : LW + 12, y: by, by, vx: dir * rnd(90, 140), voa: 1, fase: rnd(0, 6) }); }
          else if (E.nome === 'FESTA DOS BALÕES') { E.s = .17; st.balloons.push({ x: rnd(24, LW - 24), y: 280, vy: -rnd(55, 85), col: ['#e84a5a', '#4a8af0', '#f6c445', '#7ab84a'][irnd(0, 3)], ouro: Math.random() < .2 }); }
          else { E.s = .45; if (st.chick) st.ovos.push({ x: st.chick.x, y: st.chick.y + 6, vy: 20 }); } }
        if (E.t <= 0) st.evento = null; }
      st.spawnD -= dt; if (st.spawnD <= 0) { st.spawnD = rnd(1.2, 2.4); const dir = Math.random() < .5 ? 1 : -1; st.ducks.push({ x: dir > 0 ? -12 : LW + 12, y: 206, vx: dir * rnd(40, 80) }); }
      st.spawnB -= dt; if (st.spawnB <= 0) { st.spawnB = rnd(1.5, 3); st.balloons.push({ x: rnd(30, LW - 30), y: 280, vy: -rnd(28, 46), col: ['#e84a5a', '#4a8af0', '#f6c445', '#7ab84a'][irnd(0, 3)] }); }
      if (!st.chick && Math.random() < dt * .08) { const dir = Math.random() < .5 ? 1 : -1; st.chick = { x: dir > 0 ? -10 : LW + 10, y: 44, vx: dir * 150 }; }
      if (st.chick) { st.chick.x += st.chick.vx * dt; if (st.chick.choca) st.chick.y = 44 + Math.round(Math.sin(st.t * 3) * 8); if (st.chick.x < -20 || st.chick.x > LW + 20) st.chick = null; }
      for (const o of st.ovos) { o.vy += 60 * dt; o.y += o.vy * dt; } st.ovos = st.ovos.filter((o) => !o.pop && o.y < 182);
      if (!st.cow && Math.random() < dt * .1) { const dir = Math.random() < .5 ? 1 : -1; st.cow = { x: dir > 0 ? -30 : LW + 30, vx: dir * 30, hit: 0 }; }
      if (st.cow) { st.cow.x += st.cow.vx * dt; st.cow.hit = Math.max(0, st.cow.hit - dt); if (st.cow.x < -40 || st.cow.x > LW + 40) st.cow = null; }
      for (const d of st.ducks) { if (d.down) d.y += (d.voa ? 140 : 40) * dt; else { d.x += d.vx * dt; if (d.voa) d.y = d.by + Math.sin(st.t * 4 + d.fase) * 8; } } st.ducks = st.ducks.filter((d) => d.x > -20 && d.x < LW + 20 && d.y < 226);
      for (const b of st.balloons) { b.y += b.vy * dt; } st.balloons = st.balloons.filter((b) => !b.pop && b.y > -20);
      if (st.time <= 0) { st.time = 0; if (st.mode === 'solo') st.end({ score: st.score[0], text: 'Mira de respeito! Maior série: ' + st.melhor + '.' }); else { const n = st.aim.length, sc = st.score.slice(0, n), best = Math.max(...sc), tops = sc.filter((v) => v === best).length, w = tops > 1 ? null : sc.indexOf(best); st.end({ winner: w, text: sc.join(' · ') + ' pontos.' }); } sfx('win'); }
    },
    drawLow(g, st) {
      // açude de noite: céu synthwave com cidade, campo de grade, cerca acesa e água com reflexo da lua
      cenaSynth(g, st.t * .6, { h: 100, cidade: true, grade: false, sol: false });
      lua(g, 390, 26, 8);
      R(g, 0, 102, LW, 78, '#0c0628'); for (let y = 106, k = 0; y < 180; y += 6 + k, k++) R(g, 0, y, LW, 1, alfa(NE.magenta, .1 + k * .03)); for (let i = -10; i <= 10; i++) R(g, 240 + i * 26, 102, 1, 78, 'rgba(255,61,240,.06)');
      luz(g, 40, 118, 400, 3, NE.magenta, .3); for (let x = 46; x < 440; x += 46) { R(g, x, 112, 4, 30, '#1a0c3a'); R(g, x, 112, 4, 1, NE.ciano); R(g, x + 3, 113, 1, 29, alfa(NE.ciano, .4)); }
      for (const c of st.cans) if (c.up) { R(g, c.x - 5, 103, 10, 16, alfa(NE.ciano, .2)); R(g, c.x - 4, 104, 8, 14, '#c8d0ff'); R(g, c.x - 4, 108, 8, 5, NE.magenta); R(g, c.x - 4, 104, 8, 1, '#ffffff'); R(g, c.x - 3, 105, 1, 12, 'rgba(255,255,255,.5)'); }
      if (st.cow) { const x = st.cow.x, f = st.cow.vx > 0 ? 1 : -1, sh = st.cow.hit > 0 ? Math.round(Math.sin(st.t * 60)) : 0; R(g, x - 18 + sh, 136, 36, 30, alfa(st.cow.hit > 0 ? NE.vermelho : NE.ciano, .1)); R(g, x - 16 + sh, 142, 32, 14, '#f0f0f0'); R(g, x - 8 + sh, 144, 8, 6, '#2a2a2a'); R(g, x + 4 + sh, 148, 6, 5, '#2a2a2a'); R(g, x + f * 16 - 4 + sh, 138, 9, 10, '#f0f0f0'); R(g, x + f * 19 - 2 + sh, 144, 5, 4, '#e8a0a0'); if (st.cow.hit > 0) for (let k = 0; k < 3; k++) R(g, x - 6 + k * 6 + sh, 128 - Math.round(st.cow.hit * 10), 2, 4, NE.vermelho); for (const lx of [-13, -6, 6, 12]) R(g, x + lx + sh, 156, 3, 8, '#e0e0e0'); }
      R(g, 0, 180, LW, 46, '#081040'); R(g, 0, 180, LW, 1, alfa(NE.ciano, .7)); for (let i = 0; i < 30; i++) R(g, ((i * 37 + st.t * 12) % 500) - 10, 186 + (i % 5) * 8, 10, 1, alfa(NE.ciano, .45)); for (let k = 0; k < 5; k++) R(g, 384 + Math.round(Math.sin(st.t * 2 + k) * 2), 184 + k * 8, 12 - k * 2, 1, 'rgba(255,246,192,.5)');
      R(g, 0, 226, LW, 44, '#0a0420'); for (let x = 0; x < LW; x += 9) R(g, x, 224, 3, 4, alfa(NE.lima, .65)); for (let y = 236; y < LH; y += 10) R(g, 0, y, LW, 1, 'rgba(125,255,106,.06)');
      for (const d of st.ducks) { const f = d.vx > 0 ? 1 : -1, col = d.down ? '#5a5a80' : NE.amarelo; if (!d.down) R(g, d.x - 9, d.y - 14, 18, 16, alfa(NE.amarelo, .14)); R(g, d.x - 7, d.y - 6, 14, 6, col); R(g, d.x + f * 4 - 2, d.y - 12, 6, 6, col); R(g, d.x + f * 8 - 1, d.y - 10, 3, 2, NE.laranja); R(g, d.x + f * 5 - 1, d.y - 11, 1, 1, NE.tinta);
        if (d.voa) { const asa = Math.floor(st.t * 10 + (d.fase || 0)) % 2; R(g, d.x - 4, d.y - (asa ? 11 : 1), 7, 4, d.down ? '#5a5a80' : '#ffd23d'); } else R(g, d.x - 1, d.y, 2, 8, '#2a1a5a'); }
      for (const b of st.balloons) { const col = b.ouro ? NE.amarelo : neon(b.col); R(g, b.x - 7, b.y - 9, 14, 16, alfa(col, b.ouro ? .4 : .22)); R(g, b.x - 5, b.y - 7, 10, 12, col); R(g, b.x - 3, b.y - 5, 2, 3, 'rgba(255,255,255,.7)'); R(g, b.x, b.y + 5, 1, 10, 'rgba(240,240,255,.6)'); if (b.ouro && Math.floor(st.t * 8 + b.x) % 3 === 0) { R(g, b.x + 4, b.y - 9, 1, 3, '#ffffff'); R(g, b.x + 3, b.y - 8, 3, 1, '#ffffff'); } }
      for (const o of st.ovos) { R(g, o.x - 4, o.y - 5, 8, 10, alfa(NE.amarelo, .3)); R(g, o.x - 2, o.y - 4, 4, 7, '#ffd23d'); R(g, o.x - 3, o.y - 2, 6, 4, '#ffd23d'); R(g, o.x - 1, o.y - 3, 1, 2, '#ffffff'); }
      if (st.chick) { const f = st.chick.vx > 0 ? 1 : -1; R(g, st.chick.x - 10, st.chick.y - 11, 20, 18, alfa(NE.amarelo, .2)); R(g, st.chick.x - 6, st.chick.y - 4, 12, 8, NE.amarelo); R(g, st.chick.x + f * 5, st.chick.y - 7, 5, 5, NE.amarelo); R(g, st.chick.x + f * 9, st.chick.y - 5, 2, 2, NE.laranja); R(g, st.chick.x - 4, st.chick.y - 6 + Math.round(Math.sin(st.t * 30)) * 2, 6, 3, '#fff8c0'); }
      for (const s of st.shots) { const k = Math.min(1, s.t / .14), x = s.sx + (s.x - s.sx) * k, y = 270 + (s.y - 270) * k - Math.sin(k * Math.PI) * 20, r = Math.max(1, 4 - k * 3); R(g, x - r - 1, y - r - 1, r * 2 + 2, r * 2 + 2, alfa(NE.ciano, .3)); R(g, x - r, y - r, r * 2, r * 2, NE.branco); }
      st.aim.forEach((a, i) => { const col = st.mode === 'duo' ? neon(PLAYER_COL[i]) : NE.vermelho, k = a.cd > 0 ? 9 : 7; R(g, a.x - 9, a.y - 1, 6, 3, 'rgba(5,3,15,.7)'); R(g, a.x + 3, a.y - 1, 7, 3, 'rgba(5,3,15,.7)'); R(g, a.x - 1, a.y - 9, 3, 6, 'rgba(5,3,15,.7)'); R(g, a.x - 1, a.y + 3, 3, 7, 'rgba(5,3,15,.7)'); R(g, a.x - 2, a.y - 2, 5, 5, 'rgba(5,3,15,.7)'); R(g, a.x - 11, a.y - 11, 23, 23, alfa(col, .07)); R(g, a.x - 8, a.y, 5, 1, col); R(g, a.x + 4, a.y, 5, 1, col); R(g, a.x, a.y - 8, 1, 5, col); R(g, a.x, a.y + 4, 1, 5, col); R(g, a.x - 1, a.y - 1, 3, 3, a.cd > 0 ? '#6a6a8a' : col);
        for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { R(g, a.x + sx * k - (sx > 0 ? 2 : 0), a.y + sy * k, 3, 1, alfa(col, .7)); R(g, a.x + sx * k, a.y + sy * k - (sy > 0 ? 2 : 0), 1, 3, alfa(col, .7)); } });
    },
    drawMain(c, st) {
      txt(c, Math.ceil(st.time) + 's', W / 2, st.aim.length > 2 ? 44 : 18, 16, st.time < 10 ? '#ff8a7a' : '#fff1ca');
      if (st.evento) txt(c, st.evento.nome, W / 2, st.aim.length > 2 ? 66 : 40, 12, '#ffe94d');
      const ser = st.serie || [0, 0, 0, 0], mult = (i) => Math.min(5, 1 + Math.floor(Math.max(0, ser[i] - 1) / 3));
      if (st.mode === 'solo') { txt(c, 'PONTOS ' + st.score[0], 20, 18, 14, '#fff1ca', 'left'); if (ser[0] >= 1) txt(c, 'SÉRIE ' + ser[0] + (mult(0) > 1 ? '  x' + mult(0) : ''), 20, 40, 12, mult(0) >= 5 ? '#ff3df0' : mult(0) > 1 ? '#3df5ff' : '#c8d0ff', 'left'); }
      else { scoreBar(c, st.score.slice(0, st.aim.length)); st.aim.forEach((a, i) => { if (mult(i) > 1) txt(c, 'x' + mult(i), a.x * 2 + 22, a.y * 2 - 22, 12, PLAYER_COL[i], 'left'); }); }
    }
  });

  // 9. CORRIDA DA ESTRADINHA (estrada vista de cima)
  // Rampas fazem o carro voar (passa por cima de tudo), lama deixa a direção escorregando e fichas dão pontos.
  GAMES.push({
    arrasta: {},
    id: 'corrida', name: 'CORRIDA DA ESTRADINHA', sub: 'Carro a gás, estrada de terra e galinha na pista.', color: '#ffbd66', duo: 'versus', medals: [1000, 2000, 3200],
    rules: ['Desvie de buracos, galinhas, cones e carroças. A lama deixa o carro escorregando.', 'Rampa faz o carro voar por cima de tudo. Fichas valem pontos. O turbo (A) gasta gás: pegue os galões.', 'Acabou o gás, acabou a corrida: vale a distância, mais as fichas e os voos.'],
    rulesDuo: ['Cada um na sua estrada, com os mesmos obstáculos.', 'Quem chegar primeiro aos 2500 m vence.', 'Batida faz perder velocidade. Rampa e fichas dão um empurrão.'],
    controls: ['Esquerda e direita: dirigir', 'A: turbo'],
    init(st) { const duo = st.mode === 'duo', seed = Math.random() * 1000; st.goal = 2500; st.roads = (duo ? [[16, 216], [248, 216]] : [[110, 260]]).map(([x0, w], i) => ({ i, x0, w, car: x0 + w / 2, dist: 0, speed: 110, gas: 100, crash: 0, objs: [], next: 120, n: 0, seed, done: false, vx: 0, ar: 0, lama: 0, fichas: 0, voos: 0 })); },
    rng(r) { r.n++; return hash(r.seed + r.n * 1.37); },
    update(st, dt) {
      for (const r of st.roads) { if (r.done) continue; const p = P[r.i], turbo = p.a && r.gas > 0 && r.crash <= 0;
        const target = r.crash > 0 ? 40 : r.lama > 0 && r.ar <= 0 ? 95 : turbo ? 230 : 140 + Math.min(40, r.dist / 400); r.speed += (target - r.speed) * Math.min(1, dt * 2.5); r.crash = Math.max(0, r.crash - dt); r.lama = Math.max(0, r.lama - dt);
        if (r.ar > 0) { r.ar -= dt; if (r.ar <= 0) { sfx('hit'); FX.batida(st, .8); FX.faisca(st, r.car, 228, '#c89a6a', 10, 70); FX.anel(st, r.car, 226, NE.ciano, 16, .3); } }
        r.gas = Math.max(0, r.gas - dt * (st.mode === 'solo' ? 2.4 : 1.2) - (turbo ? dt * 14 : 0));
        const dd = st.dedo && st.dedo[r.i], quer = dd && !p.x ? clamp((dd.x - r.car) * 6, -150, 150) : p.x * 150; r.vx += (quer - r.vx) * Math.min(1, dt * (r.lama > 0 && r.ar <= 0 ? 1.6 : 14)); r.car = clamp(r.car + r.vx * dt, r.x0 + 14, r.x0 + r.w - 14); if (r.car <= r.x0 + 14 || r.car >= r.x0 + r.w - 14) r.vx = 0; r.dist += r.speed * dt;
        while (r.next < r.dist + 300) { const k = this.rng(r), lane = r.x0 + 18 + this.rng(r) * (r.w - 36); const kind = k < .24 ? 'buraco' : k < .42 ? 'galinha' : k < .55 ? 'carroca' : k < .66 ? 'cone' : k < .74 ? 'lama' : k < .81 ? 'rampa' : k < .9 ? 'ficha' : 'gas', vx = this.rng(r) < .5 ? 40 : -40;
          if (kind === 'ficha') for (let j = 0; j < 4; j++) r.objs.push({ d: r.next + j * 18, x: lane, kind }); else r.objs.push({ d: r.next, x: lane, kind, vx });
          if (kind === 'rampa') for (let j = 0; j < 3; j++) r.objs.push({ d: r.next + 50 + j * 22, x: lane, kind: 'ficha' });
          r.next += (kind === 'ficha' ? 72 : 0) + 70 + this.rng(r) * 90 - Math.min(40, r.dist / 200); }
        for (const o of r.objs) { if (o.got) continue; if (o.kind === 'galinha') o.x = clamp(o.x + o.vx * dt, r.x0 + 8, r.x0 + r.w - 8), (o.x <= r.x0 + 8 || o.x >= r.x0 + r.w - 8) && (o.vx = -o.vx); if (o.kind === 'carroca') o.d += 45 * dt;
          const dy = o.d - r.dist, hw = o.kind === 'carroca' ? 14 : o.kind === 'buraco' || o.kind === 'rampa' ? 10 : o.kind === 'lama' ? 13 : o.kind === 'ficha' ? 6 : 8; if (Math.abs(dy) < 14 && Math.abs(o.x - r.car) < hw + 6) {
            const coleta = o.kind === 'gas' || o.kind === 'ficha'; if (r.ar > 0 && !coleta) continue; o.got = true;
            if (o.kind === 'gas') { r.gas = Math.min(100, r.gas + 30); sfx('power'); FX.texto(st, r.car, 196, '+GÁS', NE.lima); FX.anel(st, r.car, 214, NE.lima, 16); }
            else if (o.kind === 'ficha') { r.fichas++; sfx('pick'); FX.faisca(st, o.x, 216, NE.amarelo, 5, 50); if (st.mode === 'duo') r.speed += 12; if (r.fichas % 4 === 0) FX.texto(st, r.car, 196, r.fichas + ' FICHAS', NE.amarelo); }
            else if (o.kind === 'rampa') { r.ar = .85; r.voos++; r.speed = Math.max(r.speed, 190); sfx('power'); FX.texto(st, r.car, 190, 'VOOU!', NE.ciano, true); FX.faisca(st, r.car, 222, NE.amarelo, 10, 90); }
            else if (o.kind === 'lama') { r.lama = 1.3; sfx('bounce'); FX.texto(st, r.car, 196, 'LAMA!', '#c89a6a'); FX.faisca(st, r.car, 224, '#8a5a3a', 10, 70); }
            else { r.crash = o.kind === 'buraco' ? .5 : o.kind === 'cone' ? .4 : .9; sfx('hit'); FX.batida(st, o.kind === 'carroca' ? 1.8 : 1.1); FX.faisca(st, r.car, 210, o.kind === 'galinha' ? '#ffffff' : NE.laranja, 10, 90); FX.texto(st, r.car, 194, { galinha: 'GALINHA!', buraco: 'BURACO!', cone: 'CONE!', carroca: 'BATIDA!' }[o.kind], NE.vermelho, o.kind === 'carroca'); } } }
        r.objs = r.objs.filter((o) => o.d > r.dist - 40);
        if (st.mode === 'duo' && r.dist >= st.goal) { r.done = true; st.end({ winner: r.i, text: PLAYER_NAME[r.i] + ' cruzou a linha de chegada!' }); sfx('win'); }
        if (r.gas <= 0 && r.speed < 45) { if (st.mode === 'solo') { st.end({ score: Math.floor(r.dist / 10) + r.fichas * 15 + r.voos * 30, text: 'O gás acabou em ' + Math.floor(r.dist / 10) + ' m, com ' + r.fichas + ' fichas e ' + r.voos + ' voos.' }); sfx('lose'); } else { r.gas = 6; r.crash = .8; } } }
    },
    drawLow(g, st) {
      // pista de corrida neon: chão de grade correndo, asfalto escuro, bordas ciano e magenta, postes de luz
      R(g, 0, 0, LW, LH, NE.noite); const d0 = st.roads[0].dist; for (let y = (d0 % 20) - 20; y < LH; y += 20) R(g, 0, Math.round(y), LW, 1, '#1a0c44'); for (let x = 0; x < LW; x += 20) R(g, x, 0, 1, LH, '#140a3a');
      for (const r of st.roads) { g.save(); g.beginPath(); g.rect(r.x0 - 10, 0, r.w + 20, LH); g.clip();
        R(g, r.x0 - 10, 0, r.w + 20, LH, '#0a0528'); for (let i = 0; i < 16; i++) { const y = ((i * 37 + r.dist) % 300) - 20; luz(g, r.x0 - 7, y, 2, 4, NE.ciano, .3); luz(g, r.x0 + r.w + 5, (y + 140) % 300 - 20, 2, 4, NE.magenta, .3); }
        R(g, r.x0, 0, r.w, LH, '#14102e'); for (let i = 0; i < 24; i++) R(g, r.x0 + 4 + ((hash(i * 3.3) * (r.w - 8)) | 0), ((i * 23 + r.dist) % 290) - 10, 1, 1, '#221c48');
        luz(g, r.x0, 0, 2, LH, NE.ciano, .3); luz(g, r.x0 + r.w - 2, 0, 2, LH, NE.magenta, .3);
        for (let y = -20; y < LH + 20; y += 24) luz(g, r.x0 + r.w / 2 - 1, ((y + r.dist) % 288) - 10, 2, 10, NE.amarelo, .25);
        if (st.mode === 'duo') { const fy = 220 - (st.goal - r.dist); if (fy > -10 && fy < LH) { R(g, r.x0, fy - 2, r.w, 12, alfa(NE.amarelo, .2)); for (let x = 0; x < r.w; x += 8) { R(g, r.x0 + x, fy, 8, 4, (x / 8) % 2 ? '#ffffff' : NE.tinta); R(g, r.x0 + x, fy + 4, 8, 4, (x / 8) % 2 ? NE.tinta : '#ffffff'); } } }
        for (const o of r.objs) { if (o.got) continue; const y = 220 - (o.d - r.dist); if (y < -20 || y > LH + 20) continue;
          if (o.kind === 'buraco') { R(g, o.x - 10, y - 6, 20, 12, alfa(NE.magenta, .3)); R(g, o.x - 9, y - 5, 18, 10, '#3a0a4a'); R(g, o.x - 7, y - 3, 14, 6, NE.tinta); }
          else if (o.kind === 'galinha') { R(g, o.x - 6, y - 10, 13, 15, 'rgba(255,255,255,.1)'); R(g, o.x - 5, y - 4, 10, 8, NE.branco); R(g, o.x + (o.vx > 0 ? 3 : -6), y - 7, 4, 4, NE.branco); R(g, o.x + (o.vx > 0 ? 4 : -5), y - 9, 2, 2, NE.vermelho); }
          else if (o.kind === 'carroca') { R(g, o.x - 13, y - 15, 26, 28, alfa(NE.laranja, .2)); R(g, o.x - 12, y - 14, 24, 26, NE.laranja); R(g, o.x - 10, y - 12, 20, 22, '#3a1a20'); for (let k = 0; k < 3; k++) R(g, o.x - 10, y - 8 + k * 6, 20, 1, alfa(NE.laranja, .5)); R(g, o.x - 14, y - 10, 3, 8, NE.tinta); R(g, o.x + 11, y - 10, 3, 8, NE.tinta); R(g, o.x - 13, y - 7, 1, 2, NE.ciano); R(g, o.x + 12, y - 7, 1, 2, NE.ciano); R(g, o.x - 3, y - 26, 6, 12, '#c8743a'); }
          else if (o.kind === 'lama') { R(g, o.x - 14, y - 7, 28, 14, alfa('#8a5a3a', .25)); R(g, o.x - 12, y - 5, 24, 10, '#4a2a1a'); R(g, o.x - 9, y - 6, 14, 3, '#4a2a1a'); R(g, o.x - 6, y - 3, 10, 4, '#6a3a22'); R(g, o.x + 3, y - 2, 3, 1, alfa('#ffd0a0', .5)); }
          else if (o.kind === 'rampa') { R(g, o.x - 12, y - 9, 24, 18, alfa(NE.amarelo, .2)); R(g, o.x - 11, y - 7, 22, 14, NE.tinta); for (let k = 0; k < 4; k++) { R(g, o.x - 9 + k * 5, y - 5, 3, 10, k % 2 ? NE.amarelo : NE.laranja); } R(g, o.x - 11, y - 8, 22, 2, '#ffffff'); }
          else if (o.kind === 'ficha') { const lw = Math.max(1, Math.round(Math.abs(Math.cos(st.t * 6 + o.d)) * 4)); R(g, o.x - lw - 1, y - 5, lw * 2 + 2, 10, alfa(NE.amarelo, .3)); R(g, o.x - lw, y - 4, lw * 2, 8, '#ffd23d'); if (lw > 2) R(g, o.x - 1, y - 2, 2, 4, '#a06a10'); }
          else if (o.kind === 'cone') { R(g, o.x - 5, y - 9, 10, 14, alfa(NE.laranja, .25)); R(g, o.x - 4, y - 2, 8, 6, NE.laranja); R(g, o.x - 2, y - 8, 4, 6, NE.laranja); R(g, o.x - 3, y - 4, 6, 1, '#ffffff'); }
          else { const p = (Math.sin(st.t * 6) + 1) / 2; R(g, o.x - 8, y - 11, 16, 18, alfa(NE.amarelo, .12 + p * .15)); R(g, o.x - 5, y - 7, 10, 12, NE.vermelho); R(g, o.x - 2, y - 9, 4, 2, NE.tinta); R(g, o.x - 3, y - 3, 6, 3, NE.amarelo); R(g, o.x - 4, y - 6, 1, 9, 'rgba(255,255,255,.4)'); } }
        const voo = r.ar > 0 ? Math.sin((1 - r.ar / .85) * Math.PI) : 0, cy = 220 - Math.round(voo * 18), cx = r.car, sh = r.crash > 0 ? Math.round(Math.sin(st.t * 50) * 2) : 0, col = neon(PLAYER_COL[r.i]);
        if (P[r.i].a && r.gas > 0 || r.ar > 0) for (let i = 0; i < 9; i++) { const lx = r.x0 + 6 + ((hash(i * 5.1 + r.i) * (r.w - 12)) | 0), ly = ((i * 53 + r.dist * 2.6) % 300) - 20; R(g, lx, ly, 1, 14, 'rgba(255,255,255,.28)'); }
        if (voo > 0) { R(g, cx - 9, 222, 18, 22, 'rgba(5,3,15,.5)'); }
        if (r.lama > 0) for (let k = 0; k < 3; k++) R(g, cx - 8 + k * 7, 236 + ((st.t * 50 + k * 5) % 10), 3, 2, '#6a3a22');
        R(g, cx - 7 + sh, cy - 28, 4, 16, 'rgba(255,255,220,.07)'); R(g, cx + 3 + sh, cy - 28, 4, 16, 'rgba(255,255,220,.07)');
        R(g, cx - 12 + sh, cy - 14, 24, 32, alfa(col, .16)); R(g, cx - 10 + sh, cy - 12, 20, 28, alfa(col, .14));
        if (voo > .3) R(g, cx - 10 + sh, cy - 14, 20, 30, NE.tinta); R(g, cx - 8 + sh, cy - 12, 16, 26, NE.tinta); R(g, cx - 7 + sh, cy - 11, 14, 24, col); R(g, cx - 5 + sh, cy - 7, 10, 6, '#8ff6ff'); R(g, cx - 4 + sh, cy - 6, 3, 1, '#ffffff'); R(g, cx - 5 + sh, cy + 6, 10, 4, NE.tinta); R(g, cx - 9 + sh, cy - 9, 2, 6, NE.tinta); R(g, cx + 7 + sh, cy - 9, 2, 6, NE.tinta); R(g, cx - 9 + sh, cy + 5, 2, 6, NE.tinta); R(g, cx + 7 + sh, cy + 5, 2, 6, NE.tinta);
        R(g, cx - 6 + sh, cy - 12, 2, 1, '#ffffff'); R(g, cx + 4 + sh, cy - 12, 2, 1, '#ffffff'); R(g, cx - 6 + sh, cy + 13, 3, 1, NE.vermelho); R(g, cx + 3 + sh, cy + 13, 3, 1, NE.vermelho);
        if (P[r.i].a && r.gas > 0) for (let k = 0; k < 3; k++) R(g, cx - 3 + k * 2 + sh, cy + 14 + ((st.t * 40 + k * 4) % 8), 2, 3, k % 2 ? NE.ciano : NE.magenta);
        g.restore(); }
    },
    drawMain(c, st) {
      st.roads.forEach((r) => { const cx = (r.x0 + r.w / 2) * 2; txt(c, Math.floor(r.dist / 10) + ' m', cx, 18, 14, st.mode === 'duo' ? PLAYER_COL[r.i] : '#fff1ca'); if (r.fichas) txt(c, 'FICHAS ' + r.fichas, r.x0 * 2 + r.w * 2 - 16, 54, 9, '#ffe94d', 'right', null);
        const gx = r.x0 * 2 + 16, gw = r.w * 2 - 32; R(c, gx, 34, gw, 10, '#1a1a1a'); R(c, gx + 2, 36, Math.max(0, (gw - 4) * r.gas / 100), 6, r.gas < 25 ? '#e84a3a' : '#7af07a'); txt(c, 'GÁS', gx + 4, 54, 9, '#e8d8b0', 'left', null);
        if (st.mode === 'duo') { const k = Math.min(1, r.dist / st.goal); R(c, gx, 64, gw, 4, '#3a3a3a'); R(c, gx, 64, gw * k, 4, PLAYER_COL[r.i]); } });
    }
  });

  // 10. SUBIDA DO MORRO (pular de plataforma em plataforma, para cima)
  // Molas jogam lá em cima, o tênis dá pulo duplo, pombos atrapalham (pise neles!) e a cada 50 m a lama baixa.
  GAMES.push({
    id: 'subida', name: 'SUBIDA DO MORRO', sub: 'Pula de laje em laje antes da lama subir.', color: '#8ad070', duo: 'coop', max: 4, medals: [300, 700, 1300],
    rules: ['Pule de laje em laje subindo o morro. Telha rachada quebra, varal anda e a MOLA joga lá em cima.', 'Pombo empurra você para baixo; pise em cima dele (+30). O tênis dá pulo duplo por 10 s.', 'A lama sobe cada vez mais rápido. A cada 50 m ela baixa um pouco. Papéis valem +20.'],
    rulesDuo: ['Subam juntos. A câmera segue quem estiver mais alto.', 'Quem cair volta ao lado do parceiro (4 vidas em comum).', 'A altura e os papéis dos dois somam.'],
    controls: ['Esquerda e direita: andar', 'A: pular (com o tênis, de novo no ar)'],
    init(st) { st.items = []; st.plats = [{ x: 0, y: 250, w: LW, kind: 'chao' }]; st.top = 250; while (st.top > -400) this.addPlat(st); st.cam = 0; st.mud = 330; st.mudV = 6; st.lives = st.mode === 'duo' ? 4 : 3; st.best = 0; st.papers = 0; st.pombos = []; st.pomboT = 4; st.pisados = 0; st.cp = 50; st.cps = 0;
      st.lives = st.mode === 'duo' ? NP(st) + 2 : 3; st.pl = (st.mode === 'duo' ? [[200, 280], [180, 240, 300], [160, 220, 260, 320]][NP(st) - 2] : [240]).map((x, i) => ({ i, x, y: 250, vx: 0, vy: 0, ground: true, face: 1, out: 0, inv: 0, duplo: 0, pulou2: false, empurra: 0 })); },
    addPlat(st) { st.top -= rnd(34, 50); const r = Math.random(), kind = r < .12 ? 'varal' : r < .27 ? 'telha' : r < .37 ? 'mola' : 'laje', w = kind === 'mola' ? rnd(30, 40) : rnd(38, 70); st.plats.push({ x: rnd(10, LW - 10 - w), y: st.top, w, kind, vx: kind === 'varal' ? (Math.random() < .5 ? 40 : -40) : 0, crack: 0, boing: 0 }); const q = Math.random(); if (q < .3) st.items.push({ x: rnd(20, LW - 20), y: st.top - 18 }); else if (q < .322) st.items.push({ x: rnd(20, LW - 20), y: st.top - 18, k: 'tenis' }); },
    update(st, dt) {
      for (const pl of st.plats) { pl.boing = Math.max(0, (pl.boing || 0) - dt); if (pl.kind === 'varal') { pl.x += pl.vx * dt; if (pl.x < 6 || pl.x + pl.w > LW - 6) pl.vx = -pl.vx; } if (pl.crack > 0) { pl.crack += dt; if (pl.crack > .55) pl.gone = true; } }
      st.plats = st.plats.filter((p) => !p.gone && p.y < st.cam + 300);
      while (st.top > st.cam - 300) this.addPlat(st);
      st.pomboT -= dt; if (st.pomboT <= 0 && st.best > 8) { st.pomboT = rnd(2.6, 5.5) - Math.min(1.5, st.best / 200); const dir = Math.random() < .5 ? 1 : -1; st.pombos.push({ x: dir > 0 ? -12 : LW + 12, y: st.cam + rnd(30, 170), vx: dir * rnd(55, 90), f: rnd(0, 6) }); }
      for (const b of st.pombos) { b.x += b.vx * dt; b.y += Math.sin(st.t * 3 + b.f) * 10 * dt; if (b.morto) b.y += 140 * dt; } st.pombos = st.pombos.filter((b) => b.x > -20 && b.x < LW + 20 && b.y < st.cam + 300);
      st.pl.forEach((p) => { if (p.out > 0) { p.out -= dt; if (p.out <= 0) { const mate = st.pl.find((q) => q !== p && q.out <= 0); const best = st.plats.filter((q) => q.y > st.cam + 20 && q.y < st.cam + 200 && q.kind !== 'telha').sort((a, b) => a.y - b.y)[0]; p.x = mate ? mate.x : best ? best.x + best.w / 2 : 240; p.y = (mate ? mate.y : best ? best.y : st.cam + 100) - 2; p.vy = 0; p.inv = 1.5; } return; }
        const c = P[p.i]; p.empurra = Math.max(0, (p.empurra || 0) - dt); p.vx = c.x * 130 + (p.empurra > 0 ? p.face * -60 : 0); if (c.x) p.face = c.x; p.x = clamp(p.x + p.vx * dt, 8, LW - 8); p.inv = Math.max(0, p.inv - dt); p.duplo = Math.max(0, (p.duplo || 0) - dt);
        const sy = p.y - st.cam;
        if (c.ap) { if (p.ground) { p.vy = -285; p.ground = false; p.pulou2 = false; sfx('bounce'); } else if (p.duplo > 0 && !p.pulou2) { p.vy = -265; p.pulou2 = true; sfx('bounce'); FX.anel(st, p.x, sy, NE.ciano, 14, .3); FX.faisca(st, p.x, sy, '#ffffff', 5, 50); } }
        const oy = p.y, caindo = p.vy, estava = p.ground; p.vy += 760 * dt; p.y += p.vy * dt; p.ground = false;
        if (p.vy >= 0) for (const pl of st.plats) if (p.x > pl.x - 4 && p.x < pl.x + pl.w + 4 && oy <= pl.y + 2 && p.y >= pl.y) { p.y = pl.y; p.vy = 0; p.ground = true; p.pulou2 = false; if (pl.kind === 'telha' && !pl.crack) { pl.crack = .01; sfx('break'); } if (pl.kind === 'varal') p.x += pl.vx * dt;
          if (pl.kind === 'mola') { p.vy = -480; p.ground = false; pl.boing = .25; sfx('power'); FX.texto(st, p.x, pl.y - st.cam - 30, 'MOLA!', NE.lima); FX.anel(st, p.x, pl.y - st.cam, NE.lima, 20, .3); FX.faisca(st, p.x, pl.y - st.cam, NE.lima, 8, 90); }
          else if (!estava && caindo > 330) FX.faisca(st, p.x, pl.y - st.cam, '#c8d0ff', 6, 50); }
        for (const it of st.items) if (!it.got && Math.abs(it.x - p.x) < 10 && Math.abs(it.y - (p.y - 16)) < 16) { it.got = true; sfx('pick');
          if (it.k === 'tenis') { p.duplo = 10; sfx('power'); FX.texto(st, it.x, it.y - st.cam, 'TÊNIS! PULO DUPLO', NE.ciano, true); FX.anel(st, it.x, it.y - st.cam, NE.ciano, 22); }
          else { st.papers++; st.score[0] += 20; FX.texto(st, it.x, it.y - st.cam, '+20', '#ffffff'); FX.faisca(st, it.x, it.y - st.cam, NE.ciano, 5, 50); } }
        for (const bd of st.pombos) { if (bd.morto || Math.abs(bd.x - p.x) > 11 || bd.y < p.y - 28 || bd.y > p.y + 3) continue;
          if (p.vy > 0 && bd.y > p.y - 9) { bd.morto = true; p.vy = -300; st.pisados++; st.score[0] += 30; sfx('pick'); FX.texto(st, bd.x, bd.y - st.cam - 10, 'PISOU NO POMBO! +30', NE.amarelo); FX.faisca(st, bd.x, bd.y - st.cam, '#c8c8d8', 8, 70); }
          else if (p.inv <= 0) { p.vy = Math.max(p.vy, 170); p.inv = .9; p.empurra = .35; p.face = bd.vx > 0 ? -1 : 1; sfx('hit'); FX.batida(st, 1); FX.texto(st, p.x, sy - 34, 'POMBO!', '#c8c8d8'); FX.faisca(st, p.x, sy - 14, '#c8c8d8', 6, 60); } }
        if (p.y > st.mud - 2 || p.y > st.cam + 290) { if (p.inv > 0 && p.y < st.mud) return; st.lives--; sfx('lose'); st.shake = .3; p.out = 1.2; }
        st.best = Math.max(st.best, Math.round((250 - p.y) / 10)); });
      if (st.best >= st.cp) { st.cps++; st.cp += 50; st.mud = Math.max(st.mud, Math.min(st.mud + 70, st.cam + 330)); st.score[0] += 50; st.banner = { s: (st.cp - 50) + ' m! A LAMA BAIXOU', t: 1.4 }; sfx('win'); FX.clarao(st, NE.lima, .2); }
      const alive = st.pl.filter((p) => p.out <= 0), high = alive.length ? Math.min(...alive.map((p) => p.y)) : null;
      if (high !== null) { const want = Math.min(st.cam, high - 130); st.cam += (want - st.cam) * Math.min(1, dt * 3); }
      st.mudV += dt * .35; st.mud = Math.min(st.mud - st.mudV * dt, st.cam + 330);
      st.items = st.items.filter((it) => !it.got && it.y < st.cam + 300);
      if (st.lives <= 0) { st.end({ score: st.best * 2 + st.papers * 20 + st.pisados * 30 + st.cps * 50, text: 'Subiu ' + st.best + ' m, pegou ' + st.papers + ' papéis e pisou em ' + st.pisados + ' pombos.' }); }
    },
    drawLow(g, st) {
      // morro neon de noite: quanto mais alto, mais escuro e mais estrelas; torres acesas ao fundo e gosma roxa subindo
      const sky = clamp(-st.cam / 3000, 0, 1); for (let i = 0; i < 9; i++) { const k = i / 8, q = 1 - sky; R(g, 0, i * 30, LW, 30, `rgb(${Math.round(8 + q * (14 + k * 70))},${Math.round(4 + q * k * 14)},${Math.round(24 + q * (26 + k * 56))})`); }
      for (let i = 0; i < 60; i++) { if (hash(i * 1.3) > .35 + sky * .65) continue; const sx = (hash(i * 3.7) * LW) | 0, sy = ((((hash(i * 7.1) * LH) - st.cam * .05) % LH) + LH) % LH; R(g, sx, sy | 0, 1, 1, Math.sin(st.t * 2 + i) > .6 ? '#ffffff' : 'rgba(200,220,255,.6)'); }
      for (let i = 0; i < 8; i++) { const y = ((i * 70 - st.cam * .3) % 560) - 40, x = (hash(i) * 400) | 0, lin = [NE.ciano, NE.magenta, NE.roxo, NE.amarelo, NE.lima][i % 5]; R(g, x, y, 70, 60, '#120830'); R(g, x, y, 70, 1, alfa(lin, .8)); R(g, x, y, 1, 60, alfa(lin, .3)); R(g, x + 69, y, 1, 60, alfa(lin, .3)); for (const wx of [10, 40]) { R(g, x + wx - 1, y + 11, 12, 12, alfa(lin, .18)); R(g, x + wx, y + 12, 10, 10, alfa(lin, .7)); R(g, x + wx + 4, y + 12, 1, 10, '#120830'); } }
      g.save(); g.translate(0, -Math.round(st.cam));
      for (const pl of st.plats) { const sh = pl.crack ? Math.round(Math.sin(st.t * 60)) : 0;
        if (pl.kind === 'chao') { R(g, 0, pl.y, LW, 40, '#0c0628'); luz(g, 0, pl.y, LW, 2, NE.ciano, .3); for (let x = 0; x < LW; x += 20) R(g, x, pl.y + 2, 1, 38, 'rgba(61,245,255,.1)'); continue; }
        if (pl.kind === 'laje') { R(g, pl.x - 1, pl.y - 2, pl.w + 2, 5, alfa(NE.ciano, .2)); R(g, pl.x, pl.y, pl.w, 6, '#22204a'); R(g, pl.x, pl.y, pl.w, 2, NE.ciano); R(g, pl.x + 3, pl.y + 6, 3, 8, '#16143a'); R(g, pl.x + pl.w - 6, pl.y + 6, 3, 8, '#16143a'); R(g, pl.x + 4, pl.y + 3, 1, 1, NE.magenta); R(g, pl.x + pl.w - 5, pl.y + 3, 1, 1, NE.magenta); }
        else if (pl.kind === 'telha') { R(g, pl.x - 1 + sh, pl.y - 2, pl.w + 2, 8, alfa(NE.laranja, .18)); for (let x = 0; x < pl.w; x += 6) { R(g, pl.x + x + sh, pl.y + (x % 12 ? 1 : 0), 6, 5, x % 12 ? '#ff6a3d' : NE.laranja); R(g, pl.x + x + sh, pl.y + (x % 12 ? 1 : 0), 6, 1, '#ffd0a0'); } if (pl.crack) { R(g, pl.x + pl.w / 2 + sh, pl.y, 1, 5, '#ffffff'); R(g, pl.x + pl.w / 2 + sh + 1, pl.y + 2, 2, 1, '#ffffff'); } }
        else if (pl.kind === 'mola') { const k = pl.boing > 0 ? 3 : 0; R(g, pl.x - 1, pl.y - 3 + k, pl.w + 2, 6, alfa(NE.lima, .25)); R(g, pl.x, pl.y + k, pl.w, 4, NE.lima); R(g, pl.x, pl.y + k, pl.w, 1, '#e8ffd8'); for (let j = 0; j < 4 - (k ? 1 : 0); j++) R(g, pl.x + pl.w / 2 - 6 + (j % 2) * 2, pl.y + 4 + k + j * 3, 10, 2, j % 2 ? '#8a8ab0' : '#c8d0ff'); R(g, pl.x + 4, pl.y + 15, pl.w - 8, 3, '#16143a'); }
        else { R(g, pl.x, pl.y - 1, pl.w, 4, 'rgba(240,250,255,.15)'); R(g, pl.x, pl.y, pl.w, 2, NE.branco); for (let x = 4; x < pl.w - 4; x += 10) { const col = [NE.magenta, NE.ciano, NE.amarelo, NE.lima][(x / 10 | 0) % 4]; R(g, pl.x + x - 1, pl.y + 1, 9, 10, alfa(col, .2)); R(g, pl.x + x, pl.y + 2, 7, 8, col); } } }
      for (const it of st.items) { if (it.k === 'tenis') { const fl = Math.round(Math.sin(st.t * 4) * 2); R(g, it.x - 7, it.y - 6 + fl, 14, 11, alfa(NE.ciano, .25)); R(g, it.x - 5, it.y - 1 + fl, 10, 4, NE.branco); R(g, it.x - 5, it.y - 3 + fl, 5, 2, NE.branco); R(g, it.x - 5, it.y + 2 + fl, 10, 1, NE.vermelho); R(g, it.x - 9, it.y - 5 + fl - (Math.floor(st.t * 8) % 2), 4, 2, '#c8f6ff'); continue; }
        R(g, it.x - 5, it.y - 5, 10, 10, alfa(NE.ciano, .2)); R(g, it.x - 3, it.y - 3, 6, 6, NE.branco); R(g, it.x - 1, it.y - 1, 2, 1, '#8fdcff'); }
      const cpy = 250 - (st.cp || 50) * 10; for (let x = 0; x < LW; x += 8) R(g, x, cpy, 4, 1, alfa(NE.lima, .6)); R(g, LW - 26, cpy - 14, 1, 14, '#ffffff'); R(g, LW - 25, cpy - 14, 10, 6, NE.lima);
      for (const bd of st.pombos || []) { const f = bd.vx > 0 ? 1 : -1, asa = Math.floor(st.t * 10 + bd.f) % 2, x = Math.round(bd.x), y = Math.round(bd.y); R(g, x - 6, y - 3, 12, 6, bd.morto ? '#5a5a70' : '#9a9ab8'); R(g, x + f * 5 - 2, y - 6, 5, 5, bd.morto ? '#5a5a70' : '#b8b8d0'); R(g, x + f * 9 - 1, y - 4, 2, 1, NE.laranja); R(g, x + f * 6, y - 5, 1, 1, NE.tinta); R(g, x - 2, y - (asa ? 8 : -1), 6, 3, '#7a7a98'); R(g, x + f * 3, y - 3, 3, 1, '#7ad0a0'); }
      g.restore();
      for (const p of st.pl) if (p.out <= 0 && p.duplo > 0 && (p.duplo > 2 || Math.floor(st.t * 8) % 2)) { const y = Math.round(p.y - st.cam); R(g, p.x - 7, y - 3, 3, 2, '#c8f6ff'); R(g, p.x + 4, y - 3, 3, 2, '#c8f6ff'); R(g, p.x - 8, y - 2, 16, 3, alfa(NE.ciano, .25)); }
      const my = Math.round(st.mud - st.cam); if (my < LH) { R(g, 0, my, LW, LH - my, '#2a0848'); for (let y = my + 8; y < LH; y += 8) R(g, 0, y, LW, 1, 'rgba(255,61,240,.12)'); R(g, 0, my - 3, LW, 3, alfa(NE.magenta, .2)); for (let x = 0; x < LW; x += 6) R(g, x, my - Math.round(Math.abs(Math.sin(x * .2 + st.t * 3)) * 3), 6, 3, x % 12 ? '#8a1aaa' : NE.magenta); for (let k = 0; k < 6; k++) { const bx = (hash(k * 2.7) * LW) | 0, bt = (st.t * .8 + hash(k)) % 1; R(g, bx, my + 6 + Math.round((1 - bt) * 20), 3, 3, alfa(NE.magenta, .6 * (1 - bt))); } }
    },
    drawMain(c, st) {
      st.pl.forEach((p) => { if (p.out > 0 || (p.inv > 0 && Math.floor(st.t * 14) % 2)) return; hero(c, PLAYER_TYPES[p.i], p.x * 2, (p.y - st.cam) * 2, { facing: p.face, moving: Math.abs(p.vx) > 5, frame: st.t * 1.5, grounded: p.ground, vy: p.vy, scale: .8 }); });
      txt(c, st.best + ' m', W / 2, 18, 16); txt(c, '♥'.repeat(Math.max(0, st.lives)), 20, 18, 16, '#ff6a7a', 'left'); txt(c, '◆ ' + st.papers, W - 70, 18, 14, '#fffaf0', 'right'); const cpy = (250 - (st.cp || 50) * 10 - st.cam) * 2; if (cpy > 40 && cpy < H) txt(c, (st.cp || 50) + ' m', W - 60, cpy - 16, 11, '#7dff6a', 'right', null);
    }
  });

  // 11. IGOR COMILÃO (referência ao Igor da campanha, o da barriga): ache a comida na feira e enfie na boca dele antes do tempo acabar
  const COMIDAS = [['COXINHA', '#d88a3a', '#f2b860'], ['PASTEL', '#e8c060', '#fff0a8'], ['ACARAJÉ', '#c8602a', '#f2a050'], ['CACAU', '#c8742a', '#f2c060'], ['PÃO DE QUEIJO', '#e8c070', '#fff2c0'], ['BANANA', '#f2d040', '#fff6a0'], ['AÇAÍ', '#5a1a5a', '#9a3a8a']];
  // Balão de pensamento: a comida que ele quer agora vale dobrado. Aos 55, 35 e 15 s cai uma CHUVA DE PASTEL do toldo.
  const RUINS = [['MEIA FEDIDA', '#e8e8e0', '#9aa0a6'], ['PEDRA', '#7a7a7a', '#a8a8a8'], ['PIMENTA', '#d8242c', '#ff7a6a']];
  GAMES.push({
    id: 'igor', name: 'IGOR COMILÃO', sub: 'Ache o lanche na cantina e encha a barriga do Igor.', color: '#f0a050', duo: 'coop', max: 4, medals: [1500, 3200, 5200],
    rules: ['Corra e pule pelos balcões para pegar a comida (só cabe uma na mão) e leve até a boca do Igor.', 'O balão mostra o que ele quer: essa comida vale o DOBRO. Entregas seguidas fazem combo.', 'Meia, pedra e pimenta deixam o Igor bravo. De vez em quando cai uma CHUVA DE PASTEL do teto.', 'A barriga vai esvaziando: se a fome zerar ou o tempo acabar, fim.'],
    rulesDuo: ['Todo mundo alimenta o mesmo Igor e soma os pontos.', 'Cada um carrega uma comida por vez.', 'Combine quem busca em cima e quem busca embaixo!'],
    controls: ['Esquerda e direita: correr', 'A: pular', 'B: largar o que está na mão'],
    init(st) {
      st.pl = (st.mode === 'duo' ? [[120, 200], [90, 170, 250], [70, 140, 210, 280]][NP(st) - 2] : [160]).map((x, i) => ({ x, y: 0, vy: 0, face: 1, i, mao: null }));
      st.bancas = [{ x: 40, y: 196, w: 90 }, { x: 170, y: 164, w: 100 }, { x: 60, y: 120, w: 80 }, { x: 250, y: 108, w: 90 }, { x: 150, y: 70, w: 70 }];
      st.itens = []; st.vem = .4; st.tempo = 75; st.fome = 1; st.combo = 0; st.comboT = 0; st.come = 0; st.bravo = 0; st.comeu = 0; st.migalha = []; st.pedido = irnd(0, COMIDAS.length - 1); st.pedidoT = 12; st.pedidos = 0; st.chuva = 0; st.chuvaS = 0; st.chuvaProx = 55;
    },
    novo(st) { const lugares = [{ x: rnd(20, 320), y: 248 }, ...st.bancas.map((b) => ({ x: rnd(b.x + 8, b.x + b.w - 8), y: b.y }))], L = lugares[irnd(0, lugares.length - 1)], ruim = Math.random() < .22;
      const tipo = ruim ? RUINS[irnd(0, RUINS.length - 1)] : COMIDAS[irnd(0, COMIDAS.length - 1)]; st.itens.push({ x: L.x, y: L.y, tipo, ruim, vida: 9 + rnd(0, 4), pisca: 0 }); },
    chao(st, p) { const py = 248 - p.y; for (const b of st.bancas) if (p.vy <= 0 && p.x > b.x - 4 && p.x < b.x + b.w + 4 && Math.abs(py - b.y) <= 4) return 248 - b.y; return 0; },
    update(st, dt) {
      st.tempo -= dt; st.fome = Math.max(0, st.fome - dt * .018 * (1 + st.t / 90)); st.come = Math.max(0, st.come - dt); st.bravo = Math.max(0, st.bravo - dt); st.comboT -= dt; if (st.comboT <= 0) st.combo = 0;
      st.vem -= dt; if (st.vem <= 0 && st.itens.length < 6) { st.vem = rnd(.7, 1.4); this.novo(st); }
      st.pedidoT -= dt; if (st.pedidoT <= 0) { st.pedidoT = 12; st.pedido = (st.pedido + irnd(1, COMIDAS.length - 1)) % COMIDAS.length; }
      if (st.chuvaProx > 0 && st.tempo <= st.chuvaProx) { st.chuva = 5; st.chuvaProx -= 20; st.banner = { s: 'CHUVA DE PASTEL!', t: 1.4 }; sfx('power'); FX.clarao(st, '#ffe94d', .2); }
      if (st.chuva > 0) { st.chuva -= dt; st.chuvaS -= dt; if (st.chuvaS <= 0 && st.itens.length < 16) { st.chuvaS = .28; st.itens.push({ x: rnd(16, 340), y: 72, tipo: COMIDAS[1], ruim: false, vida: 9, cai: 1, vy: 0 }); } }
      for (const it of st.itens) { it.vida -= dt; if (it.cai) { it.vy += 380 * dt; const ny = it.y + it.vy * dt; let pousa = ny >= 248 ? 248 : 0; for (const bc of st.bancas) if (it.y <= bc.y && ny >= bc.y && it.x > bc.x && it.x < bc.x + bc.w) pousa = bc.y; if (pousa) { it.y = pousa; it.cai = 0; FX.faisca(st, it.x, pousa - 4, '#fff0a8', 3, 40); } else it.y = ny; } }
      st.itens = st.itens.filter((it) => it.vida > 0 || it.mao);
      st.pl.forEach((p) => { const i = p.i; p.x = clamp(p.x + P[i].x * 160 * dt, 10, 372); if (P[i].x) p.face = P[i].x;
        const base = this.chao(st, p); if (P[i].ap && (p.y === base || p.y === 0)) { p.vy = 260; sfx('bounce'); }
        p.vy -= 640 * dt; const ny = p.y + p.vy * dt; let pouso = 0; for (const b of st.bancas) { const top = 248 - b.y; if (p.vy <= 0 && p.y >= top && ny <= top && p.x > b.x - 4 && p.x < b.x + b.w + 4) pouso = Math.max(pouso, top); } p.y = Math.max(pouso, ny); if (p.y === pouso) p.vy = Math.max(0, p.vy);
        if (P[i].bp && p.mao) { st.itens.push({ ...p.mao, x: p.x, y: 248 - p.y, vida: 6 }); p.mao = null; }
        if (!p.mao) { const k = st.itens.findIndex((it) => Math.abs(it.x - p.x) < 12 && Math.abs(it.y - (248 - p.y)) < 16); if (k >= 0) { p.mao = st.itens[k]; st.itens.splice(k, 1); sfx('pick'); } }
        if (p.mao && p.x > 352 && p.y < 120) { const it = p.mao; p.mao = null; // entregou na boca do Igor
          if (it.ruim) { st.bravo = 1.2; st.fome = Math.max(0, st.fome - .15); st.combo = 0; sfx('hit'); FX.batida(st, 1.6); FX.clarao(st, '#ff3d6a', .25); FX.texto(st, 396, 104, 'IGOR FICOU BRAVO: ' + it.tipo[0] + '!', NE.vermelho, true); FX.faisca(st, 404, 156, NE.lima, 10, 90); }
          else { const quer = it.tipo[0] === COMIDAS[st.pedido][0], cb = Math.min(5, st.combo + 1); st.combo++; st.comboT = 4; st.come = .8; st.comeu++; st.fome = Math.min(1, st.fome + (quer ? .2 : .12)); const pts = 100 * cb * (quer ? 2 : 1); st.score[0] += pts; sfx('power');
            FX.texto(st, 396, 104, '+' + pts + (cb > 1 ? ' x' + cb : ''), quer ? NE.magenta : NE.amarelo, true); FX.anel(st, 404, 156, it.tipo[2], 34 + cb * 6, .4); FX.anel(st, 404, 156, NE.amarelo, 20, .28); FX.faisca(st, 404, 156, it.tipo[2], 10 + cb * 3, 110 + cb * 10); FX.batida(st, .6 + cb * .25);
            if (quer) { st.pedidos++; st.pedidoT = 12; st.pedido = (st.pedido + irnd(1, COMIDAS.length - 1)) % COMIDAS.length; FX.texto(st, 360, 40, 'ERA O QUE ELE QUERIA! x2', NE.magenta, true); FX.estrela(st, 380, 52, NE.magenta); FX.estrela(st, 396, 40, NE.amarelo); }
            if (cb >= 3) FX.clarao(st, '#ffe94d', .2);
            for (let k = 0; k < 8; k++) st.migalha.push({ x: 404 + rnd(-8, 8), y: 160, vx: rnd(-40, 40), vy: rnd(-60, -20), t: 0, cor: it.tipo[2] }); } } });
      for (const m of st.migalha) { m.t += dt; m.x += m.vx * dt; m.vy += 300 * dt; m.y += m.vy * dt; } st.migalha = st.migalha.filter((m) => m.t < 1);
      if (st.tempo <= 0 || st.fome <= 0) { sfx(st.fome <= 0 ? 'lose' : 'win'); st.end({ score: Math.round(st.score[0]), text: st.fome <= 0 ? `O Igor ficou com fome e foi embora. Comeu ${st.comeu} vezes.` : `Tempo! O Igor comeu ${st.comeu} vezes (${st.pedidos} pedidos certos) e pediu sobremesa.` }); }
    },
    drawLow(g, st) {
      // cantina da escola em neon (a mesma da luta com o Igor na campanha): azulejo, luminárias, placas e balcões de inox
      R(g, 0, 0, LW, 248, '#0d1430'); for (let y = 0, k = 0; y < 248; y += 12, k++) { R(g, 0, y, LW, 1, '#18224a'); for (let x = (k % 2) * 6; x < LW; x += 12) R(g, x, y, 1, 12, '#18224a'); }
      R(g, 0, 178, LW, 70, '#101c44'); for (let y = 178, k = 0; y < 248; y += 10, k++) { R(g, 0, y, LW, 1, '#1c2c5e'); for (let x = (k % 2) * 5; x < LW; x += 10) R(g, x, y, 1, 10, '#1c2c5e'); } luz(g, 0, 176, LW, 2, NE.ciano, .25);
      for (const lx of [70, 196, 300]) { R(g, lx, 0, 1, 12, '#3a4a7a'); R(g, lx - 8, 12, 17, 5, '#3a4a7a'); R(g, lx - 7, 12, 15, 1, '#8a9ac8'); R(g, lx - 6, 17, 13, 2, NE.amarelo); for (let k = 0; k < 7; k++) R(g, lx - 6 - k * 5, 19 + k * 12, 13 + k * 10, 12, 'rgba(140,180,255,.045)'); }
      // letreiro CANTINA, relógio e as placas da campanha
      R(g, 7, 27, 130, 32, alfa(NE.magenta, .25)); R(g, 8, 28, 128, 30, '#05030f'); R(g, 8, 28, 128, 1, NE.magenta); R(g, 8, 57, 128, 1, NE.magenta); R(g, 8, 28, 1, 30, NE.magenta); R(g, 135, 28, 1, 30, NE.magenta);
      const rx0 = 186, ry0 = 40; ell2(g, rx0, ry0, 10, 10, '#c8d0e0'); ell2(g, rx0, ry0, 8, 8, '#f4f0ff'); R(g, rx0, ry0 - 6, 1, 6, '#1a0a3a'); const an = st.t * .5; R(g, rx0 + Math.round(Math.cos(an) * 5), ry0 + Math.round(Math.sin(an) * 5), 2, 2, NE.vermelho); R(g, rx0 - 1, ry0 - 1, 2, 2, '#1a0a3a');
      R(g, 229, 45, 94, 13, '#c8d0e0'); R(g, 230, 46, 92, 11, '#254e71'); R(g, 382, 5, 92, 13, '#c8d0e0'); R(g, 383, 6, 90, 11, '#254e71');
      // geladeira de refrigerante no canto
      R(g, 2, 128, 34, 120, '#c8d0e0'); R(g, 4, 130, 30, 116, '#3a4a7a'); R(g, 6, 132, 26, 92, alfa(NE.ciano, .18)); for (let y = 140; y < 222; y += 20) { R(g, 6, y + 12, 26, 1, '#8a9ac8'); for (let x = 8; x < 30; x += 5) { const cor = ['#ff3d6a', '#3dff9a', '#ffe94d', '#ff9a3d'][(x + y) % 4]; R(g, x, y + 2, 3, 10, cor); R(g, x, y + 2, 3, 2, '#f4f0ff'); } } R(g, 29, 176, 2, 14, '#f4f0ff'); R(g, 6, 226, 26, 16, '#1a2450'); luz(g, 6, 228, 26, 3, NE.ciano, .3);
      // piso xadrez
      R(g, 0, 248, LW, 22, '#120a30'); for (let y = 248, k = 0; y < LH; y += 6, k++) for (let x = (k % 2) * 8; x < LW; x += 16) R(g, x, y, 8, 6, '#1e1450'); luz(g, 0, 248, LW, 2, NE.ciano, .3);
      // balcões de inox: tampo com borda acesa, avental listrado com etiqueta de preço e pernas de metal
      for (const b of st.bancas) { const pernaY = b.y + 12, alt = 248 - pernaY; R(g, b.x + 4, pernaY, 3, alt, '#4a5a7a'); R(g, b.x + 5, pernaY, 1, alt, '#8a9ac8'); R(g, b.x + b.w - 7, pernaY, 3, alt, '#4a5a7a'); R(g, b.x + b.w - 6, pernaY, 1, alt, '#8a9ac8');
        R(g, b.x - 2, b.y - 1, b.w + 4, 7, alfa(NE.ciano, .16)); R(g, b.x - 1, b.y, b.w + 2, 5, '#c8d0e0'); R(g, b.x - 1, b.y, b.w + 2, 1, '#ffffff'); R(g, b.x - 1, b.y + 4, b.w + 2, 1, '#6a7a9a'); R(g, b.x - 1, b.y + 5, b.w + 2, 1, alfa(NE.ciano, .8));
        for (let x = b.x + 1; x < b.x + b.w - 1; x += 6) R(g, x, b.y + 6, 3, 6, (x / 6 | 0) % 2 ? NE.magenta : '#5a1a6a'); R(g, b.x + 1, b.y + 6, b.w - 2, 6, 'rgba(5,3,15,.25)');
        for (let x = b.x + 10; x < b.x + b.w - 10; x += 28) { R(g, x, b.y + 7, 9, 5, NE.amarelo); R(g, x + 1, b.y + 9, 7, 1, '#7a5a10'); } }
      // comida: cada uma com o seu desenho
      for (const it of st.itens) { if (it.vida < 2 && Math.floor(st.t * 10) % 2) continue; const x = it.x, y = it.y - 6; if (it.cai) { R(g, x - 1, y - 14, 1, 6, 'rgba(255,240,168,.35)'); R(g, x + 2, y - 12, 1, 4, 'rgba(255,240,168,.25)'); } comidaPx(g, it.tipo[0], x, y, st.t, it.ruim); }
      for (const p of st.pl) if (p.mao) comidaPx(g, p.mao.tipo[0], p.x, 248 - p.y - 60, st.t, p.mao.ruim);
      igorCorpo(g, st);
      for (const m of st.migalha) R(g, m.x, m.y, 2, 2, m.cor);
      if (st.pedido != null) { const bx = 352, by = 50, pisca = st.pedidoT < 3 && Math.floor(st.t * 6) % 2; // balão de pensamento com a comida pedida
        R(g, bx - 22, by - 13, 44, 26, alfa(NE.magenta, .3)); R(g, bx - 20, by - 12, 40, 24, pisca ? '#ffd0f0' : '#fff6ff'); R(g, bx - 22, by - 9, 2, 18, '#fff6ff'); R(g, bx + 20, by - 9, 2, 18, '#fff6ff'); R(g, bx - 17, by - 14, 34, 2, '#fff6ff'); R(g, bx - 17, by + 12, 34, 2, '#fff6ff');
        R(g, bx + 23, by + 6, 5, 4, '#fff6ff'); R(g, bx + 31, by + 12, 4, 3, '#fff6ff'); comidaPx(g, COMIDAS[st.pedido][0], bx - 4, by, st.t, false, true); R(g, bx + 9, by - 3, 6, 1, NE.magenta); R(g, bx + 11, by - 5, 2, 5, NE.magenta); }
      R(g, 7, 5, 126, 12, alfa(NE.ciano, .3)); R(g, 8, 6, 124, 10, NE.tinta); R(g, 10, 8, 120 * st.fome, 6, st.fome > .35 ? NE.lima : NE.vermelho); R(g, 10, 8, 120 * st.fome, 2, 'rgba(255,255,255,.4)'); for (let x = 10; x < 130; x += 12) R(g, x + 11, 8, 1, 6, NE.tinta);
    },
    drawMain(c, st) {
      st.pl.forEach((p) => { hero(c, PLAYER_TYPES[p.i], p.x * 2, 500 - p.y * 2, { facing: p.face, moving: Math.abs(P[p.i].x) > 0, frame: st.t * 1.5, grounded: p.vy === 0 });
        if (p.mao) { const [nome] = p.mao.tipo; txt(c, nome, p.x * 2, 500 - p.y * 2 - 144, 10, p.mao.ruim ? '#ff8a7a' : '#fff6c8'); } });
      txt(c, 'CANTINA', 144, 80, 20, '#ff3df0'); txt(c, 'FISCALIZAÇÃO DO LANCHE', 144, 104, 7, '#3df5ff', 'center', null);
      txt(c, 'LANCHES ACABARAM', 552, 103, 8, '#f0e8bd', 'center', null); txt(c, 'BARRIGA EM SERVIÇO', 856, 25, 8, '#f0e8bd', 'center', null);
      txt(c, 'BARRIGA', 140, 46, 10, '#bfefff'); txt(c, 'PONTOS ' + Math.round(st.score[0]), W / 2, 18, 14); txt(c, '⏱ ' + Math.max(0, Math.ceil(st.tempo)), W - 300, 18, 14, st.tempo < 10 ? '#ff6a5a' : '#fffaf0', 'right');
      if (st.combo > 1) txt(c, 'COMBO x' + Math.min(5, st.combo), W / 2, 46, 12, '#ffd75a');
      if (st.pedido != null) txt(c, 'QUERO ' + COMIDAS[st.pedido][0] + '! x2', 704, 150, 10, '#ff8ad0');
      if (st.chuva > 0) txt(c, 'CHUVA DE PASTEL', W / 2, 66, 12, '#fff0a8');
    }
  });
  // comidas em pixel (12x12 em volta de x, y); as ruins soltam fumacinha verde
  function comidaPx(g, nome, x, y, t, ruim, semHalo) {
    x = Math.round(x); y = Math.round(y); if (!semHalo) R(g, x - 8, y - 8, 16, 16, alfa(ruim ? NE.lima : NE.amarelo, .14 + .06 * Math.sin(t * 6 + x)));
    switch (nome) {
      case 'COXINHA': R(g, x - 1, y - 7, 2, 2, '#a85a20'); R(g, x - 2, y - 5, 4, 2, '#c87030'); R(g, x - 3, y - 3, 6, 3, '#d88a3a'); R(g, x - 4, y, 8, 4, '#d88a3a'); R(g, x - 3, y + 4, 6, 1, '#a85a20'); R(g, x - 2, y - 2, 2, 3, '#f2b860'); R(g, x + 1, y + 1, 1, 1, '#a85a20'); R(g, x - 2, y + 2, 1, 1, '#a85a20'); break;
      case 'PASTEL': R(g, x - 6, y - 3, 12, 6, '#e8c060'); R(g, x - 5, y - 4, 10, 1, '#e8c060'); R(g, x - 6, y + 3, 12, 1, '#b08030'); for (let k = 0; k < 4; k++) R(g, x - 5 + k * 3, y + 2, 1, 1, '#b08030'); R(g, x - 4, y - 2, 6, 1, '#fff0a8'); R(g, x + 2, y - 1, 2, 1, '#fff0a8'); break;
      case 'ACARAJÉ': ell2(g, x, y, 6, 4, '#a84a1a'); ell2(g, x, y - 1, 5, 3, '#c8602a'); R(g, x - 4, y, 8, 2, '#f2d040'); R(g, x - 3, y - 1, 2, 1, '#3dff9a'); R(g, x + 1, y - 2, 3, 2, '#ff7a6a'); R(g, x - 3, y - 3, 3, 1, '#f2a050'); break;
      case 'CACAU': ell2(g, x, y, 4, 6, '#a0501a'); ell2(g, x, y, 3, 5, '#c8742a'); R(g, x - 1, y - 5, 1, 10, '#a0501a'); R(g, x + 1, y - 4, 1, 8, '#e0a050'); R(g, x - 1, y - 8, 2, 2, '#5a3a1a'); break;
      case 'PÃO DE QUEIJO': for (const [dx, dy] of [[-3, 1], [3, 1], [0, -3]]) { ell2(g, x + dx, y + dy, 3, 3, '#c89a40'); ell2(g, x + dx, y + dy, 2, 2, '#e8c070'); R(g, x + dx - 1, y + dy - 2, 2, 1, '#fff2c0'); } break;
      case 'BANANA': R(g, x - 6, y - 1, 2, 2, '#7a5a10'); R(g, x - 5, y + 1, 3, 2, '#f2d040'); R(g, x - 3, y + 2, 6, 2, '#f2d040'); R(g, x + 3, y, 2, 3, '#f2d040'); R(g, x + 4, y - 3, 2, 3, '#f2d040'); R(g, x + 5, y - 5, 1, 2, '#7a5a10'); R(g, x - 3, y + 2, 6, 1, '#fff6a0'); break;
      case 'AÇAÍ': R(g, x - 4, y - 2, 8, 8, '#f0f0f0'); R(g, x - 3, y + 5, 6, 1, '#c8c8d0'); R(g, x - 4, y - 4, 8, 3, '#5a1a5a'); R(g, x - 3, y - 5, 6, 1, '#9a3a8a'); R(g, x - 2, y - 5, 2, 1, '#e8c070'); R(g, x + 1, y - 6, 1, 1, '#e8c070'); R(g, x + 2, y - 9, 1, 6, '#ff3d6a'); R(g, x - 3, y, 6, 1, '#b43dff'); break;
      case 'MEIA FEDIDA': R(g, x - 3, y - 6, 5, 9, '#e8e8e0'); R(g, x - 3, y + 2, 8, 4, '#e8e8e0'); R(g, x - 3, y - 5, 5, 1, '#ff3d6a'); R(g, x - 3, y - 3, 5, 1, '#3d7bff'); R(g, x + 3, y + 4, 2, 2, '#9aa0a6'); R(g, x - 3, y - 6, 5, 1, '#c8c8c0'); break;
      case 'PEDRA': ell2(g, x, y + 1, 6, 4, '#5a5a5a'); ell2(g, x - 1, y, 5, 3, '#7a7a7a'); R(g, x - 3, y - 2, 3, 1, '#a8a8a8'); R(g, x + 1, y, 1, 2, '#3a3a3a'); R(g, x + 2, y + 1, 2, 1, '#3a3a3a'); break;
      case 'PIMENTA': R(g, x - 5, y - 1, 8, 4, '#d8242c'); R(g, x + 3, y, 2, 3, '#d8242c'); R(g, x + 5, y + 2, 1, 1, '#d8242c'); R(g, x - 4, y - 1, 5, 1, '#ff7a6a'); R(g, x - 7, y - 2, 2, 3, '#3dff9a'); R(g, x - 8, y - 4, 2, 2, '#20c870'); break;
      default: R(g, x - 4, y - 3, 8, 6, '#e8c060');
    }
    if (ruim) for (let k = 0; k < 2; k++) { const u = (t * 1.2 + k * .5) % 1, sx = x - 3 + k * 5 + Math.round(Math.sin(t * 6 + k) * 1.5); R(g, sx, y - 9 - Math.round(u * 8), 1, 3, alfa(NE.lima, .8 * (1 - u))); }
    else if (!semHalo && Math.floor(t * 4 + x) % 6 === 0) { R(g, x + 5, y - 7, 1, 3, '#ffffff'); R(g, x + 4, y - 6, 3, 1, '#ffffff'); }
  }
  // Igor em pixel art, desenhado pixel por pixel no visual da campanha (careca com brilho, barba castanha, colete cinza aberto,
  // crachá de fiscal do lanche e a barriga enorme de fora). Cada camada é uma grade de cores em RLE (letra + quantas vezes, '/' muda de linha),
  // pintada uma vez numa tela pequena e depois só copiada. Partes trocáveis: olhos, pupila, piscada, sobrancelhas, boca e braço esticado.
  const IGOR_X = 336, IGOR_Y = 94; // canto da grade do Igor na tela pequena; a boca fica perto de (404, 155)
  const IGOR_PAL = { o: '#2b333c', h: '#ffd9b4', l: '#f0b48d', s: '#e7a079', d: '#c98868', D: '#a8664e', E: '#83493a', n: '#c18462', r: '#ef8e78', b: '#654c3e', B: '#47322a', c: '#80614e', F: '#352520', e: '#72503e', f: '#4e3428', w: '#f4efe6', W: '#ffffff', p: '#30353b', R: '#c8323a', q: '#f3c4a4', m: '#7a2020', M: '#2a1210', t: '#f6f4ea', T: '#c8c4b8', g: '#e86a7a', G: '#b84858', v: '#7c8075', V: '#666a5f', U: '#4f534a', u: '#969b8d', y: '#b2b7a8', k: '#d3d9cb', K: '#e4c87c', Q: '#a8ae9e', i: '#254e71', z: '#3a6ad0', Z: '#26489a', j: '#233a58', J: '#162640', x: '#36547e', C: '#3df5ff', P: '#ff3df0', Y: '#ffd23d' };
  const IGOR_BRAVO = Object.assign({}, IGOR_PAL, { h: '#ffc4ac', l: '#f39c88', s: '#e8806a', d: '#c85e4c', D: '#a2443a', E: '#7c2e28', n: '#c86a58', r: '#e84a4a', q: '#f3a898' });
  const IGOR_PX = {
    corpo: [11, 50, '.33o52/.27o6u26v19UvUvU3o6/.22o5u32v24UvU6o5/.18o4u37v27UvU8o4/.15o3u13d54v4UvU9o3/.12o3u12Vu3d54v4UvU12o3/.10o2u9VuVuVu5d54v8UvU11o2/.8o2v5uvVuVu11d54V11U12o2/.7ov3VvVuVu15d54V12U13o/.6ov8u16d54V13U13o/.5ov8u17d54V14U13o/.4ov8u18d54V13U15o/.3ov8u19d54V14U15o/.3ov7u20D54V15U14o/.3ov8u19D10u12v24D8V14U15o/.3ov7u20D8u13v26VD6V15U14o/.3ov8u19D7u15v26VD5V14U15o/.3ov7u20D6u15v26V3D4V15U14o/.3ov8u24yu16v26V2UV13oCoVUoPoU11o/.3ov7u25yu15v26V3UV13oCoV2oPoU11o/.3ov8u24yu16v26V2UV10U22o/.2ov8u25yu15v26V3UV10UV11U11o/.2ov7u25yu17v26V3UV9UV8U14o/.2ov8u23yu17v26V5UV8UV7U15o/.2ov7u22yu20v26V6UV6UV8U14o/.2ov8u19yu21v26V9UV4U23o/.2ov7u18yu24v26V10UV11U14o/.2ov8u15yu25v26V13UV8U15o/.2ov7u14yu28v26V14UV7U14o/.2ov8u12yu28v26V16UV5U15o/.2ov7u12yu30v26V16UV5U14o/.2ov8u10yu30v26V18UV3U15o/.2ov7u10yu32v26V18UV3U14o/.2ov8u8yu32v26V20UVU15o/.2ov7u8yu34v26V20UVU14o/.2ov8u6yu34v26V22UVU13o/.2ov7u7yu35v26V21UVU13o/.2ov8u5yu35v26V22U2VU12o/.2ov7u6yu36v26V22UVU12o/.2ov8u4yu36v26V22U3VU11o/.2ov7u5yu37v26V22U2VU11o/.2ov8u3yu37v26V22U4VU10o/.2ov7u4yu38v26V22U3VU10o/.2ov8u3yu37v26V22U4VU10o/.2ov7u4yu38v26V22U3VU10o/.2ov8u2yu38v26V22U5VU9o/.ov8u3yu37v28V22U4VU10o/.ov7u4yu38v26V22U5VU10o/.ov8u3yuV2u34v28V20UVU4VU10o/.ov7u4yu3V2u33v26V24U3VU10o/.ov8u3yu5Vu31v28V22U4VU10o/.ov7u3yu39v26V24U4VU9o/.ov8u2yu38v28V22U5VU9o/.ov7u3yu39v26V24U4VU9o/.ov8u2yu38v28V22U5VU9o/.ov7u3yu39v26V24U4VU9o/.ov8u2yu38v28V22U5VU9o/.ov7u3yu39v26V24U4VU9o/.ov8u2yu38v28V22U5VU9o/.ov7u2yu40v26V24U5VU8o/.ov8uyu39v28V22U6VU8o/.ov7u2yu40v26V24U5VU8o/.ov8uyuV2u36v28V21U7VU8o/.ov7u2yu3V2u35v26V24U5VU8o/.ov8uyu5V2u32v28V22U6VU8o/.ov7u2yu40v26V24U5VU8o/.ov8uyu39v28V22U6VU8o/.ov7u2yu40v26V24U5VU8o/.ov8uyu39v28V22U6VU8o/.ov7u2yu40v26V24U5VU8o/.ov8uyu39v28V22U6VU8o/ov8u2yu40v28V22U5VU9o/ov7u3yu39v28V22U6VU9o/ov8u2yu40v28V22U5VU9o/ov7u3yu39v28V22U6VU9o/ov8u2yu40v28V22U5VU9o/ov7u3yu39v28V22U6VU9o/ov8u2yu40v28V22U5VU9o/ov7u3yu39v28V22U6VU9o/ov8u2yu40v28V19U2VU5VU9o/ov7u3yu4V2u33v28V19UV2U6VU9o/ov8u2yu6V2u32v28V22U5VU9o/ov7u3yu8Vu30v28V22U6VU9o/ov8u2yu40v28V22U5VU9o/ov7u3yu39v28V22U6VU9o/ov8u2yu40v28V22U5VU9o/ov7u3yu39v28V22U6VU9o/ov8u2yu40v28V22U5VU9o/ov7u3yu39v28V22U6VU9o/ov8u2yu40v28V22U5VU9o/ov7u3yu39v28V22U6VU9o/ov8u2yu40v28V22U5VU9o/ov7u4yu38v28V22U5VU10o/ov8u3yu39v28V22U4VU10o/ov7u5yu37v28V22U4VU11o/ov8u4yu38v28V22U3VU11o/ov7u6yu36v28V22U3VU12o/ov8u5yu37v28V22U2VU12o/ov7u7yu35v28V22U2VU13o/ov8u7yu35v28V21UVU14o/ov7u9yu33v28V21UVU15o/ov8u9yu33v28V19UV2U15o/ov7u11yu31v28V19UV2U16o/ov8u12yu30v28V16UV5U15o/ov7u15yu27v28V15UV6U16o/ov8u16yu26v28V12UV9U15o/ov7u19yu23v28V11UV10U16o/ov8u21yu21v28V7UV14U15o/ov7u26yu16v28V4UV17U16o/ov8u30yu12v26UV23U15o/ov7u38yu4v20UVv6V22U16o/ov8u43v28V22U15o/ov7u43v28V22U16o/ov8u43v28V22U15o/oVv2Vv2Vu2Vu2Vu2Vu2Vu2Vu2Vu2Vu2Vu2Vu2Vu2Vu2Vu2Vu2VuvVv2Vv2Vv2Vv2Vv2Vv2Vv2Vv2Vv2V22U2VU2VU2VU2VU2VUo/ov8u43v28V22U15o/o2U114o2/.2oJ112o/.2oJ112o/.2oj2xj8xj8xj8xj8xj8xj8xj8xj8xj8xj8xj8xj8xjo/.2oj2xj8xj8xj8xj8xj8xj8xj8xj8xj8xj8xj8xj8xjo/.2oj2xj8xj8xj8xj8xj8xj8xj8xj8xj8xj8xj8xj8xjo/.2oj112o/.2oj112o/.2oj3Jj3Jj3Jj3Jj3Jj3Jj3Jj3Jj3Jj3Jj3Jj3Jj3Jj3Jj3Jj3Jj3Jj3Jj3Jj3Jj3Jj3Jj3Jj3Jj3Jj3Jj3Jj3Jo/.2oj112o'],
    barriga: [23, 64, '.29E36/.27E40/.26E2DEDEDEDEDEDEDEDEDEDEDEDEDEDEDEDEDEDEDEDE/.25ED42E/.25EdDdDdDdDdDdDdDdDdDdDdDdDdDdDdDdDdDdDdDdDdDE/.25Ed42E/.25ol25s2dsdsdsdsdsd5o/.25ol10slslslsl9s12d4o/.24ol8sls9l2d2l3s14dsdso/.23osl7s13lds2ls20o/.21o2sl7s15d2ls22o2/.19o2l7sls12dsd3s21dsd2Do2/.17o2sl7s14d7s19d8o2/.15o2l9s14d9s17d10Do2/.13o2sl7sls12dsd9s15dsd12Ddo2/.12ol9s14d13s13d16D3o/.11ol9s14d13s13d18D3o/.10os2l9s10dsd15s9dsd20D3o/.9os2l9s10d17s9d24D3o/.8os2l11s6dsd18s6dsd26D3o/.7os2l13s4d18ld2ls4d28D5o/.6os2l14dDsd18l2d2s4d16DdED2d9D4Eo/.6os3l13D3dDd15ldDdD2Esd2Dd9DdDdEDE3d9D6o/.5os3l16D4dDd9DdDdD3dE3DEDd2DdDdDdD2EDE4s2d10D6o/.5os4l18D4dDdDdDdD5l3ds2E4DEDEDEDEDE4s4d12D4Eo/.4os4l22D9l6s8E9s7d12D6Eo/.4oslsl39slslslsl3s14dsdsdsdsdsd2DdDdDdo/.3osl51s26d8o/.3ol53s24d9o/.3osl51s24d10o/.3ol53s24d8Do/.2ol53s24d10Do/.2osl51s26d10o/.2ol18h3l32s24d10Do/.2osl15h2l34s24d10D2o/.2ol14h2l35s24d12Do/.2osl12hl38s24d10D2o/.osl12hlW2l35s24d12EDo/.os2l10hlWl36s24d12ED2o/.osl11hl39s24d10ED3o/.os2l9hl39s24d10EdD3o/.osl10hl38s24d12D4o/.os2l9hl37s24d12D5o/.os3l45s26d12D4o/.os2l45s26d12D4Eo/os2l27h2l16s26d14D4Eo/os3l25hl17s28d12D6o/os4l41s28d12D6Eo/os5l39s28d14D6o/os4l39s28d14D6Eo/os5l37s28d14D6E2o/os6l35s30d12D8Eo/os7l33s30d14D6E2o/os8l29sls30d14D6E3o/os9l27s32d14D6EDE2o/os10l23sls32d16D4EDE3o/os11l19sls34d16D4ED3E2o/os12lslsl11sls38d14D8E3o/os17lslslslsls40d14D8E4o/os65d16D8E3o/os64d16D8E4o/os44D3s16d16D8E5o/os43DE3Ds14d16D10E4o/os43DE3Ds13d18D8E5o/os44dEds13d18D8E6o/os45ls13d18D10E5o/ods55dsd18D10E6o/os55d20D10E7o/ods53d20D12E6o/od2s44ds6d20D12E7o/ods49dsd22D10E8o/od2s47d24D10E9o/od3s42d2sd24D12E8o/od4s39dsd26D12E9o/od5s35dsd28D12E10o/od6sds29dsd30D12E11o/od9sds21dsdsd32D14E10o/od12sdsdsds7dsdsdsd34DdD14E11o/.od18sdsdsd40D16E11o/.od60DdD14EDE12o/.2od58D16E14o/.2od16D4d35DdD16EDE13o/.3od15E4d34D15E18o/.3oDd18D5d26DdD18E16o/.4oDdDd15E5D8d15DdD14E5DE16o/.5oD3d19E8D23E8D3EDE16o/.6oD3dDd24E23D10E18o/.7oD5dDdDd19DdDdDdD24EDE18o/.8o2D8dDdDdDdDdDdDdDdDdD28EDE19o2/.10o2D48EDE20o2/.12o2D43EDE21o2/.14o2ED37EDE22o2/.16o3ED29EDEDE22o3/.19o4DEDEDED13EDEDEDE23o4/.23o5E2DEDEDEDEDEDE25o5/.28o7E24o7/.35o24'],
    cracha: [22, 64, '.26z2/.23z3Z2/.20z3Z3.5z3/.17z3Z3.4z4Z3/.13z4Z3.3z4Z4/.10z3Z3.3z4Z4/.5o4zZ3.2z4Z4/.5oQ2oZ.2z3Z4/o14Z/ok12o/okK10ko/okKo4Ki3Kko/okKolsoK5ko/okKosdoKi3Kko/okKo4K5ko/okK10ko/oki10ko/oki10ko/okK10ko/okKi6K3ko/okK10ko/ok12o/oQ12o/o14'],
    cabeca: [31, 12, '.28o18/.23o5h6l8s4o5/.19o4h9l11s8o4/.16o3lh13l12s10o3/.14o2l2h15l12s12do2/.12o2l2h18l12s13do2/.11ol3h2W3h14l12s13d3o/.10ol3h2W2h16l12s14d3o/.9ol3h5Wh15l12s14d4o/.8ol3h22l12s15d4o/.8ol3h21l13s14d5o/.7ol4h21l13s14d6o/.7ol4h20l13s15d6o/.6ol4h21l13s15d7o/.6ol5h18l7d8s15d6Do/.6ol5h16l16sd2s13d6Do/.6ol6h16l14s16d7Do/.6ol7h14l15s16d7Do/.6ol8h11l16s16d7D2o/.6ol10h7l17s17d7D2o/.6osl33s16d8D2o/.6osl32s17d7D3o/.6osl31s17d8D3o/.6osl30s18d8D3o/.6os2l28s18d8D4o/.3o3sDsl27s19d8D5o3/.2os4Ds2l24s20d9D5d3o/.os5Ds3l22s20d9D6d4o/ols5Ds4l19s22d9D6d2DdDo/olsds3Ds5l16s23d9D7d2DdDo/olsds3Ds7l11s25d10D7d2DdDo/olsdDs2Ds28d2s13d10D7d2EdDo/olsdDs2Ds29ds12d10D8d2EdDo/olsdDs2Ds29ds11d11D8d2EdDo/olsdDs2Ds27lsd2s9d11D9d2EdDo/olsdDs2Ds27ls2ds8d12D9d2EdDo/olsds3Ds26lhs2d2s6d13D10dDdDo/.osdsdsDs4l3s18lhs5ds4d13D11dDdo/.os3dsDs3r6s15lhs6d2sd14Dr6D5d3o/.2osds2Ds3r6s16D2s4D2d16Dr6D6do/.3od2sDs25dEd3Ed17D14o/.4od2Ds26d22D13o/.4od3s14bcbcbcbcbs4d8cbcBcbcbcd3D14o/.5od5s6c3Bcbcb2c8bcbcbcbcb9BbcBcBD11o/.5od8s3b4cBb26B2b2BFB2D11o/.6od6c3bBbcb4cb2B21b3B2FB2FcBcBD6o/.6od6b4cbBb2cb2B2cb5Bb6Bb4BbB3b3B2FB2FB2D6o/.7od2c2b2Bcb4cBb3cb2Bb6Bb6B2b3BbBbBbBFB2FB2FcBFD2o/.8odb3cb2Bbcb4cb4cbBb6Bb6B2b3BbBbFB2FB2FB2FBDo/.9obcb4cbBb2cb3Bcb5Bb6Bb3Bb2B2b3BbB2FB2FB2FB2o/.10F2bBcb4cBb3cb2Bb6Bb6Bb3Bb2B2b3BFB2FB2FBF2/.12F2bBbcb4cb4cbBb6Bb6Bb3Bb2B2bFB2FB2F3/.14F2bBb2cb3Bcb5Bb6Bb6Bb3Bb2B3FB2F2/.16F3Bb3cb2Bbcb4Bb6Bb2Bb3Bb3BbBF4/.19F3b4cbBb6Bb6Bb2Bb3Bb2F3/.22o4b4Bb6Bb5B2b2Bo4/.26o4b2Bb6Bb4o4/.30o2FBFBFBFBFBo2/.32o2BFBFBFo2/.34o6'],
    bracoE: [-4, 60, '.12o9/.9o3hl2s2d2D2o2/.7o2hlhs4d4D3o/.5o2lhl2s4d6D2o/.4ol2hl2s4d6D3o/.3ol2hl2s4d6D3o/.2ol2hl2s6d6D2o/.ol2hl2s6d6D2o/.ol4s6d6D3o/.ol5s6d6D2o/ol5s6d6D2o/ol4s6d6D3o/ol5s6d6D2o/ol2sls6d6D3o/ols10d6D2o/ol2s8d6D3o/ols10d6D2o/ol2s8d6D2o/ols8d6D3o/ol2s8d6D2o/ols8d6D3o/ol2s8d6D2o/ols8d6D3o/ol2s8d6D2o/ols8d6D3o/.ols8d4D3o/.ol2s6d6D2o/.ols8d4D3o/.ol2s6d6D2o/.olsds4dsd4D2o/.ol2sd4sd4D3o/.ols8d4D2o/.ol2s6d4D3o/.ols8d4D3o/.ol2s6d6D2o/.ols8d4D3o/.ol2s6d6D2o/.ols8d4D3o/.2ols8d4D3o/.2ol2s6d6D2o/.2ols8d4D3o/.2ol2s6d6D2o/.2ols8d4D3o/.3ols8d4D3o/.3ol2s6d6D2o/.3ols8d4D3o/.3od14D3o/.2ol2s8d6D3o/.ol2sh2s7d6D3o/.ol2hs8d7ED2o/.ol2s10d6ED2o/.ol3s2ds3dsd7ED2o/.ol2s3ds3ds2d6ED2o/.ol3s2ds3dsd7ED2o/.2ol3sDs3Ds2dDd4D3o/.2ol2s2Ds3Ds3Dd5D2o/.3o2lsDs3Ds2dDd2DdDo2/.5o3ls4d2DdDo3/.8o10'],
    bracoD: [120, 60, '.3o9/.o2E2D2d2s2lo3/oE3D4d4lslo2/oE2D6d4s2lso2/oE3D6d4s2ls2o/.oE3D6d4s2ls2o/.oE2D6d6s2ls2o/.2oE2D6d6s2ls2o/.2oE3D6d6s4o/.2oE2D6d6s5o/.3oE2D6d6s5o/.3oE3D6d6s4o/.3oE2D6d6s5o/.3oE3D6d6sds2o/.3oE2D6d10so/.3oE3D6d8s2o/.3oE2D6d10so/.4oE2D6d8s2o/.4oE3D6d8so/.4oE2D6d8s2o/.4oE3D6d8so/.4oE2D6d8s2o/.4oE3D6d8so/.4oE2D6d8s2o/.4oE3D6d8so/.5oE3D4d8so/.5oE2D6d6s2o/.5oE3D4d8so/.5oE2D6d6s2o/.6oE2D4dDd4Ddso/.6oE3D4dD4ds2o/.6oE2D4d8so/.6oE3D4d6s2o/.5oE3D4d8so/.5oE2D6d6s2o/.5oE3D4d8so/.5oE2D6d6s2o/.5oE3D4d8so/.4oE3D4d8so/.4oE2D6d6s2o/.4oE3D4d8so/.4oE2D6d6s2o/.4oE3D4d8so/.3oE3D4d8so/.3oE2D6d6s2o/.3oE3D4d8so/.2oE3D14o/.oE3D6d8s2o/oE3D6d7l2ds2o/oE3D7d8ls2o/oE3D6d10s2o/oE3D7dDd3Dd2s3o/oE3D6d2Dd3Dd3s2o/oE3D7dDd3Dd2s3o/oE3D4EDd2Ed3Eds3o/oE2D5Ed3Ed3Ed2s2o/.o2EDED2EDd2Ed3Edso2/.3o3EDED2d4so3/.6o10'],
    estica: [-50, 46, '.11o3/.10ol3o/.9ol4o/.2o7l3dl2o/.ol11dlo/.2o5l4slsdo/.7ol2s5lo/o7sls6o.4o/os15o4lo3/o7s9l6hlo2/.7os2dsdsds2l8ho2/.o6dsd7s2lsl6h2o2/oD2d12s6lsl4hlho2.27o/.o7d8s8lsl4h2o2.20o5ho4/.8odDdDdDd2s10l4h3o.15o4h10o2/.3o5D8d2s10l4hlho3.10o2h5lhlhlhlhlhlo/.4o4D9d2sds8l6h3o.6o3h2lhlhl13o/.8o7D3d4sds6lsl4hlho6h4l10sl7o/.15oDdDd6s8l6h5lhlhl6slsls3lslsl3o/.16oD3d6s8l6hlhl8sls13lso/.17oD3d6sds6lsl11sls18o/.18o2D2dDd6s8lsl5sls21o/.20oD4d6s10lsls24do/.21oD4d6s33dsdo/.22o2D3dDd4sds19dsdsdsdsdsd4o/.24o2D4d6s15dsd14Do/.26oD4d6sds5dsdsdsd16Ddo/.27o2D3d8sdsd22D2o/.29oD3dDd19DdDdDdDdDdD3o/.30o2D4d15DdD13o/.32oD4dDd5DdDdDdD14o2/.33o2D5dDdD17o4/.35o2D16o7/.37o3D4o9/.40o4'],
    olho: [1, 0, '.2o5/o2w5o2/ow7o/ow7d/.dw5d/.2d5'],
    pupila: [0, 0, 'Wp2/p3/p3'],
    pisca: [1, 2, 'o9/.d7'],
    sobE: [0, 0, '.3e8/.e12/ef.9f2'],
    sobD: [0, 0, '.2e8/e12/f2.9fe'],
    sobBE: [0, 0, 'e2/e6/.f3e6/.4f3e6/.7f4e2'],
    sobBD: [0, 0, '.11e2/.7e6/.3e6f3/e6f3/e2f4'],
    bocaF: [1, 1, 'M.12M/.M12/.2q10/.3q8'],
    bocaM: [1, 0, '.M12/Mt2Tt2Tt2Tt2TM/Mm12M/.M12/.2q10'],
    bocaA: [0, 0, '.3M10/.M2t2Tt2Tt2TtM2/.Mm12M/Mm14M/Mm14M/Mm3g8m3M/.Mmg3G4g3mM/.M2g10M2/.2M2tTt2Tt2TtM/.3M10/.4q8'],
    bocaB: [1, 0, '.M12/MtTtTtTtTtTtTM/MTtTtTtTtTtTtM/.M12/.2q10'],
    testa: [2, 0, 'd2.9d2/.2d9//.d2.7d2/.3d7']
  };
  const igorCache = {};
  function igorPx(g, nome, X, Y, bravo) {
    const k = nome + (bravo ? '!' : ''); let c = igorCache[k];
    if (!c) { const [x0, y0, d] = IGOR_PX[nome], linhas = d.split('/'), pal = bravo ? IGOR_BRAVO : IGOR_PAL, runs = []; let w = 1;
      linhas.forEach((row, j) => { let x = 0; for (const m of row.matchAll(/(\D)(\d*)/g)) { const n = m[2] ? +m[2] : 1; if (m[1] !== '.') runs.push([x, j, n, m[1]]); x += n; } w = Math.max(w, x); });
      const tela = document.createElement('canvas'); tela.width = w; tela.height = linhas.length; const tg = tela.getContext('2d');
      for (const [x, y, n, ch] of runs) { tg.fillStyle = pal[ch] || '#ff00ff'; tg.fillRect(x, y, n, 1); }
      c = igorCache[k] = { tela, x0, y0 }; }
    g.drawImage(c.tela, Math.round(X + c.x0), Math.round(Y + c.y0));
  }
  function igorCorpo(g, st) {
    const comida = st.pl.find((p) => p.mao && !p.mao.ruim && p.x > 280) || st.pl.find((p) => p.mao && p.x > 280), perto = !!comida, mastiga = st.come > 0, bravo = st.bravo > 0, fome = clamp(st.fome ?? 1, 0, 1);
    const X = IGOR_X, Y = IGOR_Y + (Math.sin(st.t * 2.2) > .3 ? 1 : 0), mexe = mastiga ? (Math.sin(st.t * 26) > 0 ? 1 : -1) : 0, cabY = Y + (mastiga && Math.sin(st.t * 28) > 0 ? 1 : 0), bate = mastiga ? (Math.sin(st.t * 14) > 0 ? -2 : 0) : 0;
    igorPx(g, 'corpo', X, Y, bravo); igorPx(g, 'barriga', X + mexe, Y + (fome < .35 ? 1 : 0), bravo); igorPx(g, 'cracha', X + mexe, Y, bravo); igorPx(g, 'bracoD', X, Y + bate, bravo);
    if (fome < .35 && !mastiga) for (let k = 0; k < 3; k++) { const u = (st.t * 1.5 + k / 3) % 1, a = .8 * (1 - u); R(g, X + 82 + k * 7, Y + 120 - Math.round(u * 7), 3, 1, alfa('#ffffff', a)); R(g, X + 85 + k * 7, Y + 121 - Math.round(u * 7), 1, 2, alfa('#ffffff', a)); }
    igorPx(g, 'cabeca', X, cabY, bravo);
    const ol = comida ? -2 : Math.round(Math.sin(st.t * .7) * 2), pisca = !bravo && (st.t % 3.7) < .12;
    for (const [ex, ey] of [[50, 39], [76, 39]]) {
      if (pisca) igorPx(g, 'pisca', X + ex, cabY + ey, false);
      else { igorPx(g, 'olho', X + ex, cabY + ey, false); igorPx(g, 'pupila', X + ex + 4 + ol, cabY + ey + 1, false); if (bravo) R(g, X + ex + 5 + ol, cabY + ey + 2, 2, 2, '#c8323a'); }
    }
    if (bravo) { igorPx(g, 'sobBE', X + 49, cabY + 32, true); igorPx(g, 'sobBD', X + 75, cabY + 32, true); }
    else { const up = perto ? 2 : 0; igorPx(g, 'sobE', X + 49, cabY + 33 - up, false); igorPx(g, 'sobD', X + 75, cabY + 33 - up, false); if (perto) igorPx(g, 'testa', X + 59, cabY + 21, false); }
    const boca = bravo ? 'bocaB' : mastiga ? (Math.sin(st.t * 28) > 0 ? 'bocaF' : 'bocaM') : perto ? 'bocaA' : (st.t % 2.6) < .5 ? 'bocaM' : 'bocaF';
    igorPx(g, boca, X + 60, cabY + 58, bravo);
    if (perto && !mastiga) { const u = (st.t * .8) % 1, gy = cabY + 66; R(g, X + 73, gy, 2, 3 + Math.round(u * 9), '#bfe8f0'); R(g, X + 73, gy + 3 + Math.round(u * 9), 3, 2, '#bfe8f0'); R(g, X + 73, gy, 1, 2 + Math.round(u * 8), '#ffffff'); }
    if (Math.floor(st.t * 1.3) % 4 === 0) { const gx = X + 48, gy = cabY + 18; R(g, gx - 4, gy, 9, 1, '#ffffff'); R(g, gx, gy - 4, 1, 9, '#ffffff'); R(g, gx - 1, gy - 1, 3, 3, '#ffffff'); }
    igorPx(g, perto && !mastiga ? 'estica' : 'bracoE', X, Y + (perto ? 0 : bate), bravo);
    if (bravo) for (let k = 0; k < 3; k++) { const u = (st.t * 1.5 + k / 3) % 1, a = .9 - u * .7, sx = X + 92 + k * 7, sy = cabY + 18 - Math.round(u * 20), r = 2 + Math.round(u * 2);
      R(g, sx - r, sy - r + 1, r * 2, r * 2 - 2, alfa('#f2f2f2', a)); R(g, sx - r + 1, sy - r, r * 2 - 2, r * 2, alfa('#f2f2f2', a)); }
  }
  function ell2(g, x, y, rx, ry, cor) { for (let yy = -ry; yy <= ry; yy++) { const w = Math.round(Math.sqrt(Math.max(0, 1 - (yy / ry) ** 2)) * rx); R(g, x - w, y + yy, w * 2, 1, cor); } }

  /* ---------------- telas: menu, regras, jogo, fim ---------------- */
  let shopSel = 0, shopMsg = null, open = false, screen = 'menu', sel = 0, modeSel = 0, st = null, game = null, cd = 0, from = null, t = 0, last = 0, raf = 0, clicks = [], initials = null, overSel = 0, paused = false, pauseSel = 0;
  // nome da ação em cima de cada botão de toque, para cada jogo; ab: mostra o botão A+B
  const TOQUE = { minhoca: {}, pong: { a: 'CORTADA' }, quebra: { a: 'SOLTA / LASER' }, cabo: { a: 'PUXA', b: 'PUXA', ab: 1 }, chinelo: { a: 'PULA', b: 'ARRANCA' }, galo: { a: 'APERTA' }, memoria: { a: 'VIRA' }, tiro: { a: 'ATIRA' }, corrida: { a: 'TURBO' }, subida: { a: 'PULA' }, igor: { a: 'PULA', b: 'LARGA' } };
  function rotulosToque(gm) { if (!touchUI) return; const r = TOQUE[gm.id] || gm.toque || {}; touchUI.querySelectorAll('.fp-a').forEach((b) => (b.dataset.rotulo = r.a || '')); touchUI.querySelectorAll('.fp-b').forEach((b) => (b.dataset.rotulo = r.b || '')); touchUI.dataset.ab = r.ab ? '1' : ''; }
  function startGame(gm, mode) {
    game = gm; solo = mode === 'solo'; rotulosToque(gm); dedos = [null, null];
    st = { mode, np: mode === 'duo' ? (tv ? clamp(tv.count(), 2, gm.max || 2) : 2) : 1, t: 0, score: [0, 0, 0, 0], pop: [], shake: 0, banner: null, ended: null };
    Object.assign(st, gm.extra || {});
    st.end = (r) => { if (!st.ended) { st.ended = r; st.endT = 0; } };
    gm.init(st); screen = 'count'; cd = 3.2; paused = false; P.forEach((p) => (p.dirs = [])); sfx('menu');
    const r = rec(gm.id); r.plays++; persist();
  }
  function finish() {
    const r = rec(game.id), res = st.ended; let fichas = 0, medal = 0, newMedal = false, qualifies = false;
    if (st.mode === 'solo' || game.duo === 'coop') {
      const score = Math.round(res.score || 0); fichas = 1 + Math.floor(score / 150);
      if (st.mode === 'solo') { medal = game.medals.filter((m) => score >= m).length; if (medal > r.medal) { r.medal = medal; newMedal = true; fichas += medal * 3; } }
      const list = r[st.mode]; qualifies = score > 0 && (list.length < 5 || score > list[list.length - 1].s);
      res.score = score;
    } else { fichas = 2; if (res.winner !== null && res.winner !== undefined) r.wins[res.winner]++; }
    data.fichas += fichas; persist();
    screen = 'over'; overSel = 0; initials = qualifies ? { s: (localStorage.getItem('daroca-fliperama-nome') || 'DRC').slice(0, 3).padEnd(3, 'A').split(''), i: 0 } : null;
    st.summary = { fichas, medal, newMedal };
    sfx(res.win === false || (st.mode === 'solo' && medal === 0 && !res.win) ? 'lose' : 'win');
  }
  function saveInitials() {
    const name = initials.s.join(''); try { localStorage.setItem('daroca-fliperama-nome', name); } catch (e) {}
    const list = rec(game.id)[st.mode]; list.push({ n: name, s: st.ended.score, d: Date.now() }); list.sort((a, b) => b.s - a.s); list.splice(5); persist(); initials = null; sfx('pick');
  }
  const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

  // LOJA: A compra (se ainda não tem) ou escolhe para P1; B escolhe para P2.
  function shopAct(slot) {
    const [type, price] = SHOP[shopSel];
    if (!data.unlocked.includes(type)) { if (slot === 1) { shopMsg = { s: 'Compre primeiro com A', t: 1.6 }; sfx('fake'); return; } if (data.fichas < price) { shopMsg = { s: 'Faltam ' + (price - data.fichas) + ' fichas', t: 1.6 }; sfx('lose'); return; } data.fichas -= price; data.unlocked.push(type); persist(); shopMsg = { s: AV_NAMES[type] + ' liberado!', t: 1.6 }; sfx('win'); return; }
    data.avatar[slot] = type; if (data.avatar[1 - slot] === type) data.avatar[1 - slot] = data.avatar[slot] === 'daroca' ? 'reeis' : 'daroca'; persist(); shopMsg = { s: AV_NAMES[type] + ' é o P' + (slot + 1), t: 1.4 }; sfx('pick');
  }
  /* ---------------- ONLINE: dupla pela internet (Fase 7) ----------------
     Quem cria a sala é o anfitrião: roda o jogo e manda o estado 30 vezes por segundo.
     O convidado só manda os comandos (direcional, A e B) e desenha o que recebe.
     Se o amigo cair, a partida pausa até ele voltar (a vaga fica guardada por 60 s). */
  let net = null, onlineSel = 0, codeBox = null;
  const ONLINE_OPTS = ['CRIAR SALA', 'ENTRAR COM CÓDIGO', 'SALA RÁPIDA', 'SERVIDOR', 'VOLTAR'];
  const peerLive = () => !!net && net.peerOnline && (performance.now() - (net.lastIn || 0) < 3000 || !(screen === 'play' || screen === 'count'));
  function openOnline() { screen = 'online'; onlineSel = 0; sfx('menu'); window.DarocaOnline?.ready?.then(() => {}); }
  function startNet(kind, code) {
    if (!window.DarocaOnline) return;
    if (net) leaveNet(''); onlineSel = 0;
    const conn = window.DarocaOnline.connect({ name: localStorage.getItem('daroca-fliperama-nome') || 'DRC', avatar: data.avatar[0] });
    net = { conn, kind, code: null, role: null, live: false, peerOnline: false, players: [], av: null, remote: { x: 0, y: 0, a: false, b: false }, queue: [], sfx: [], seq: 0, sent: 0, last: '', snap: null, msg: kind === 'join' ? 'Entrando na sala ' + code + '…' : 'Conectando ao servidor…', joined: false, gotOver: false };
    conn.on('welcome', () => { if (net?.conn !== conn || net.joined) return; net.joined = true; conn.send(kind === 'join' ? { t: 'join', code } : kind === 'quick' ? { t: 'quick', kind: 'fliperama' } : { t: 'create', kind: 'fliperama', cap: 2 }); });
    conn.on('room', (m) => { if (net?.conn !== conn) return; net.code = m.code; net.players = m.players; net.role = m.hostId === conn.id ? 'host' : 'guest'; net.live = true;
      const bySlot = [0, 1].map((sl) => m.players.find((p) => p.slot === sl)); net.av = [bySlot[0]?.avatar || 'daroca', bySlot[1]?.avatar || 'reeis']; if (net.av[0] === net.av[1]) net.av[1] = net.av[0] === 'reeis' ? 'daroca' : 'reeis';
      const was = net.peerOnline; net.peerOnline = m.players.length >= 2 && m.players.every((p) => p.online);
      net.msg = net.peerOnline ? (net.role === 'host' ? 'Amigo conectado! Escolha o jogo.' : 'Conectado! O anfitrião escolhe o jogo.') : m.players.length >= 2 ? 'O amigo caiu. Esperando ele voltar…' : 'Sala ' + m.code + ' aberta. Passe o código para o amigo.';
      if (!was && net.peerOnline) { sfx('win'); if (net.role === 'host' && screen === 'online') screen = 'menu'; } });
    conn.on('input', (m) => { if (net?.conn !== conn) return; net.lastIn = performance.now(); net.remote = m.i; if (net.queue.length < 8) net.queue.push(m.i); });
    conn.on('state', (m) => { if (net?.conn !== conn || net.role !== 'guest') return; net.lastIn = performance.now(); applySnap(m.d); });
    conn.on('error', (m) => { if (net?.conn !== conn) return; net.msg = m.m; if (m.fatal || m.end) { const msg = m.m; leaveNet(msg); } });
    conn.on('status', (m) => { if (net?.conn === conn && !m.online && net.live) net.msg = 'Reconectando…'; });
  }
  function leaveNet(msg) { if (!net) return; try { net.conn.close(); } catch (e) {} net = null; solo = true; if (screen !== 'online') screen = 'menu'; if (msg) { shopMsg = { s: msg, t: 3 }; onlineMsg = msg; } }
  let onlineMsg = '';
  function askCode() {
    if (!codeBox) { codeBox = document.createElement('form'); codeBox.className = 'fliperama-code'; codeBox.innerHTML = '<label>CÓDIGO DA SALA<input maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" inputmode="text"></label><button type="submit">ENTRAR</button><button type="button" class="fp-cancel">VOLTAR</button>'; root.append(codeBox);
      const inp = codeBox.querySelector('input'); inp.addEventListener('input', () => { inp.value = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); });
      inp.addEventListener('keydown', (e) => e.stopPropagation(), true);
      codeBox.addEventListener('submit', (e) => { e.preventDefault(); const v = inp.value; if (v.length === 6) { codeBox.hidden = true; startNet('join', v); cv.focus(); } });
      codeBox.querySelector('.fp-cancel').addEventListener('click', () => { codeBox.hidden = true; cv.focus(); }); }
    codeBox.hidden = false; const inp = codeBox.querySelector('input'); inp.value = ''; setTimeout(() => inp.focus(), 30);
  }
  function onlineAct(i) {
    sfx('menu'); onlineMsg = '';
    if (net && net.live) { if (i === 0 && net.role === 'host' && net.peerOnline) screen = 'menu'; else { leaveNet(''); } return; }
    if (i === 0) startNet('create'); else if (i === 1) askCode(); else if (i === 2) startNet('quick');
    else if (i === 3) { const cur = window.DarocaOnline?.configured?.() || ''; const v = prompt('Endereço do servidor online (ex.: https://meu-servidor.fly.dev). Deixe vazio para usar o padrão.', cur); if (v !== null) { window.DarocaOnline?.set?.(v); onlineMsg = v ? 'Servidor salvo neste aparelho.' : 'Usando o servidor padrão.'; } }
    else { if (net) leaveNet(''); screen = 'menu'; }
  }
  function updateOnline(dirs, ap) {
    if (codeBox && !codeBox.hidden) return;
    const n = net && net.live ? 2 : ONLINE_OPTS.length;
    for (const d of dirs) { if (d === 'u' || d === 'l') { onlineSel = (onlineSel + n - 1) % n; sfx('move'); } if (d === 'd' || d === 'r') { onlineSel = (onlineSel + 1) % n; sfx('move'); } }
    if (ap) onlineAct(onlineSel);
  }
  function drawOnline(c) {
    fundoMenu(c, { cidade: false, h: 190 });
    frame(c, 230, 18, 500, 64, '#102030', '#7ad1ff', '#2a4a6a'); txt(c, 'FLIPERAMA ONLINE', W / 2, 42, 22, '#d8f0ff'); txt(c, 'dupla pela internet · cada um no seu aparelho', W / 2, 66, 9, '#a8d0f0', 'center', null);
    const srv = window.DarocaOnline?.sameOrigin?.() ? 'este site' : (window.DarocaOnline?.configured?.() || 'nenhum');
    txt(c, 'SERVIDOR: ' + srv.replace(/^https?:\/\//, ''), W / 2, 102, 9, srv === 'nenhum' ? '#ff9a8a' : '#8ad070', 'center', null);
    if (net && net.live) {
      frame(c, 300, 128, 360, 120, '#1e1a10', '#ffd75a', '#4a3a20'); txt(c, 'CÓDIGO DA SALA', W / 2, 152, 10, '#e8d8b0'); txt(c, net.code || '······', W / 2, 200, 40, '#fff3a0', 'center', '#6a4a10');
      const ps = [0, 1].map((sl) => net.players.find((p) => p.slot === sl));
      ps.forEach((pl, i) => { const x = i ? 640 : 320; hero(c, net.av?.[i] || (i ? 'reeis' : 'daroca'), x, 370, { scale: 1.3, frame: t, emotion: pl?.online ? 'friend' : undefined, opacity: pl ? (pl.online ? 1 : .4) : .15 }); txt(c, pl ? (i === 0 ? 'ANFITRIÃO' : 'CONVIDADO') + (pl.online ? '' : ' (caiu)') : 'esperando…', x, 392, 10, PLAYER_COL[i]); });
      txt(c, net.msg, W / 2, 420, 12, '#fff');
      button(c, net.role === 'host' && net.peerOnline ? 'ESCOLHER JOGO' : 'AGUARDANDO…', 300, 452, 200, 52, onlineSel === 0, () => onlineAct(0)); button(c, 'SAIR DA SALA', 520, 452, 160, 52, onlineSel === 1, () => onlineAct(1));
    } else {
      ONLINE_OPTS.forEach((l, i) => button(c, l, 330, 128 + i * 64, 300, 54, onlineSel === i, () => { onlineSel = i; onlineAct(i); }));
      txt(c, net ? net.msg : onlineMsg || 'Crie uma sala e passe o código, ou entre na sala do amigo.', W / 2, 466, 11, '#e8d8b0', 'center', null);
      txt(c, 'Sem servidor ainda? Veja docs/SERVIDOR-ONLINE.md para colocar um no ar de graça.', W / 2, 500, 9, '#8a8aa8', 'center', null);
    }
  }
  // anfitrião: manda o estado (30 por segundo) e os sons
  function hostTick(now) {
    if (!net || !net.live || now - net.sent < 33) return; net.sent = now;
    const playing = (screen === 'play' || screen === 'count' || screen === 'over') && st && game;
    let d;
    if (playing) d = { scr: screen, g: game.id, m: st.mode, cd, av: net.av, st: JSON.parse(JSON.stringify(st, (k, v) => (typeof v === 'function' || (k === 'fx' || k === 'luzes') && Array.isArray(v) && v.length > 40 ? undefined : v))), sfx: net.sfx.splice(0), away: !peerLive() };
    else d = { scr: 'wait', g: GAMES[sel]?.id, what: screen, av: net.av, sfx: net.sfx.splice(0) };
    net.conn.send({ t: 'state', s: ++net.seq, d });
  }
  // convidado: manda os comandos e aplica o estado recebido
  function guestTick() {
    if (performance.now() - (net.lastIn || performance.now()) > 4000 && !net.kicked) { net.kicked = true; net.stale = true; net.conn.kick?.(); setTimeout(() => { if (net) net.kicked = false; }, 4000); }
    const p = P[0], i = { x: p.x, y: p.y, a: p.a, b: p.b }, key = JSON.stringify(i), now = performance.now();
    if (key !== net.last || now - net.sent > 100) { net.last = key; net.sent = now; net.conn.send({ t: 'input', s: ++net.seq, i }); }
    P.forEach((q) => (q.dirs = []));
  }
  function applySnap(d) {
    if (!d || typeof d !== 'object') return; net.snap = d; if (Array.isArray(d.av)) net.av = d.av;
    for (const n of (d.sfx || []).slice(0, 8)) { const keep = net.role; net.role = 'x'; sfx(String(n)); net.role = keep; }
    if (net.stale) { net.stale = false; }
    if (d.scr === 'wait') { if (screen !== 'online') screen = 'guestwait'; st = st && screen === 'over' ? st : st; game = GAMES.find((g2) => g2.id === d.g) || game; net.waitWhat = d.what; net.gotOver = false; return; }
    const gm = GAMES.find((g2) => g2.id === d.g); if (!gm || !d.st) return;
    game = gm; st = d.st; st.end = () => {}; st.pop = st.pop || []; cd = Number(d.cd) || 0; screen = d.scr; paused = false; solo = true;
    if (d.scr === 'over' && !net.gotOver) { net.gotOver = true; data.fichas += 2; persist(); }
  }
  function drawNetBar(c) {
    const on = net.conn.online, ping = net.conn.ping;
    c.save(); c.fillStyle = 'rgba(10,14,24,.75)'; c.fillRect(W / 2 - 150, H - 22, 300, 20);
    txt(c, (net.code ? 'SALA ' + net.code + ' · ' : '') + (on ? (ping !== null ? 'PING ' + ping + ' ms' : 'ONLINE') : 'RECONECTANDO…'), W / 2, H - 12, 9, on ? (ping > 180 ? '#ffb347' : '#8ad070') : '#ff9a8a', 'center', null);
    if (net.role === 'host' && net.live && !peerLive() && net.players.length >= 2 && (screen === 'play' || screen === 'count')) { c.fillStyle = 'rgba(10,8,12,.6)'; c.fillRect(0, 200, W, 90); txt(c, 'O AMIGO CAIU · ESPERANDO ELE VOLTAR', W / 2, 245, 18, '#fff3a0'); }
    if (net.role === 'guest' && (net.snap?.away || performance.now() - (net.lastIn || performance.now()) > 1500 && (screen === 'play' || screen === 'count'))) { c.fillStyle = 'rgba(10,8,12,.6)'; c.fillRect(0, 200, W, 90); txt(c, 'RECONECTANDO COM O ANFITRIÃO…', W / 2, 245, 18, '#fff3a0'); }
    c.restore();
  }
  /* ---------------- MODO TV (Fase 8): a TV é o anfitrião e os celulares são os controles ----------------
     A TV cria uma sala no servidor (o do próprio app da Android TV, na rede Wi-Fi, ou o servidor online)
     e mostra o código, o QR code e o endereço. Cada celular abre controle.html, entra na sala e vira
     P1, P2, P3 ou P4: escolhe o personagem e manda direcional, A e B. O controle remoto da TV também
     navega nos menus como P1. Os minigames com "max: 4" aceitam até 4 jogadores. */
  let tv = null, tvMsg = '', tvLastScreen = '';
  function tvTarget() {
    const T = window.DAROCA_TV;
    if (T && T.port) return { ws: 'ws://127.0.0.1:' + T.port + '/ws', join: (T.ip ? 'http://' + T.ip + ':' + T.port : '') + '/controle.html' };
    const O = window.DarocaOnline; if (!O) return null;
    const base = O.sameOrigin() ? location.origin : O.base(); if (!base) return null;
    return { ws: base.replace(/^http/, 'ws') + '/ws', join: base + '/controle.html' };
  }
  function openTV() {
    if (net) leaveNet(''); screen = 'tv'; sfx('menu');
    if (tv) return;
    (window.DarocaOnline?.ready || Promise.resolve()).then(() => {
      const target = tvTarget(); if (!target) { tvMsg = 'Sem servidor: abra o jogo pelo app da Android TV ou configure o servidor online (docs/MODO-TV.md).'; return; }
      const conn = window.DarocaOnline.connect({ name: 'TV', avatar: 'daroca', url: target.ws });
      tv = { conn, code: null, joinUrl: target.join, phones: [], av: [], q: [[], [], [], []], last: [null, null, null, null], qr: null, sent: false,
        count() { return Math.max(1, this.phones.filter((p) => p.online).length); },
        take(i) { const q = this.q[i]; if (q.length) { this.last[i] = q.shift(); } return this.last[i]; },
        send(e) { this.conn.send({ t: 'event', e }); } };
      conn.on('welcome', () => { if (tv?.conn !== conn || tv.sent) return; tv.sent = true; conn.send({ t: 'create', kind: 'tv', cap: 5 }); });
      conn.on('room', (m) => { if (tv?.conn !== conn) return; tv.code = m.code; const before = tv.phones.length;
        tv.phones = m.players.filter((p) => p.id !== m.hostId).sort((a, b) => a.slot - b.slot).slice(0, 4);
        tv.phones.forEach((p, i) => { p.index = i; if (!tv.av[i] || !tv.av[i].fixed) tv.av[i] = { type: AV_NAMES[p.avatar] ? p.avatar : DEF_AV[i] }; });
        tv.av = tv.av.slice(0, tv.phones.length); if (tv.phones.length > before) sfx('pick');
        tv.phones.forEach((p, i) => tv.send({ kind: 'you', to: p.id, n: i + 1, color: PLAYER_COL[i], avatar: tv.av[i].type }));
        tvMsg = tv.phones.length ? 'Aperte A no celular do P1 (ou OK no controle remoto) para escolher o jogo.' : 'Aponte a câmera do celular para o QR code.';
        if (!tv.qr && window.qrcode && tv.code) { try { const q = window.qrcode(0, 'M'); q.addData(tv.joinUrl + '?sala=' + tv.code); q.make(); tv.qr = q; } catch (e) {} } });
      conn.on('input', (m) => { if (tv?.conn !== conn) return; const i = tv.phones.findIndex((p) => p.id === m.from); if (i >= 0 && tv.q[i].length < 10) tv.q[i].push(m.i); });
      conn.on('event', (m) => { if (tv?.conn !== conn || !m.e) return; const i = tv.phones.findIndex((p) => p.id === m.from);
        if (i >= 0 && m.e.kind === 'pick' && AV_NAMES[m.e.avatar]) { tv.av[i] = { type: m.e.avatar, fixed: true }; sfx('move'); tv.send({ kind: 'you', to: m.from, n: i + 1, color: PLAYER_COL[i], avatar: m.e.avatar }); } });
      conn.on('error', (m) => { if (tv?.conn === conn) tvMsg = m.m; });
    });
  }
  function closeTV() { if (!tv) return; try { tv.conn.close(); } catch (e) {} tv = null; tvLastScreen = ''; }
  // vibração e avisos para os celulares
  function tvBuzz(name) { if (!tv || !tv.phones.length) return; const ms = { hit: 60, lose: [80, 40, 80], win: [30, 30, 30, 30, 60], power: 25 }[name]; if (ms) tv.send({ kind: 'buzz', ms }); }
  function tvSync() {
    if (!tv) return; const key = screen + '|' + (game?.id || '') + '|' + (st?.ended ? 1 : 0); if (key === tvLastScreen) return; tvLastScreen = key;
    const text = screen === 'play' || screen === 'count' ? 'Jogando: ' + game.name : screen === 'over' ? 'Fim de jogo! ' + (st?.ended?.text || '') : screen === 'mode' ? 'Escolhendo: ' + GAMES[sel].name : 'Escolhendo o jogo na TV…';
    tv.send({ kind: 'status', text, playing: screen === 'play' || screen === 'count' });
  }
  function updateTV(ap) { if (ap && tv && tv.phones.length) { screen = 'menu'; sfx('menu'); } }
  function drawTV(c) {
    fundoMenu(c, { cidade: false, h: 200 });
    frame(c, 210, 14, 540, 66, '#102030', '#ffd75a', '#4a3a20'); txt(c, '📺 MODO TV', W / 2, 38, 22, '#fff3a0'); txt(c, 'a TV mostra o jogo · o celular é o controle', W / 2, 64, 10, '#e8d8b0', 'center', null);
    if (!tv || !tv.code) { txt(c, tvMsg || 'Abrindo a sala…', W / 2, 260, 13, '#fff'); button(c, 'VOLTAR', 410, 440, 140, 52, false, () => { closeTV(); screen = 'menu'; }); return; }
    // QR code
    frame(c, 40, 100, 290, 290, '#ffffff', '#ffd75a', '#4a3a20');
    if (tv.qr) { const n = tv.qr.getModuleCount(), sz = Math.floor(250 / n), ox = 40 + 145 - (n * sz) / 2, oy = 100 + 145 - (n * sz) / 2; c.fillStyle = '#111'; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (tv.qr.isDark(y, x)) c.fillRect(ox + x * sz, oy + y * sz, sz, sz); }
    txt(c, 'CÓDIGO DA SALA', 540, 116, 11, '#e8d8b0'); txt(c, tv.code, 540, 160, 48, '#fff3a0', 'center', '#6a4a10');
    txt(c, 'No celular, abra:', 360, 206, 10, '#c8d8e8', 'left', null); txt(c, tv.joinUrl.replace(/^https?:\/\//, ''), 360, 228, 11, '#7ad1ff', 'left', null);
    txt(c, 'e digite o código, ou aponte a câmera para o QR.', 360, 250, 10, '#c8d8e8', 'left', null);
    for (let i = 0; i < 4; i++) { const x = 400 + i * 136, y = 280, p = tv.phones[i];
      frame(c, x - 60, y, 124, 150, p ? '#1e2a1e' : '#161616', p ? PLAYER_COL[i] : '#444', '#2a2a2a');
      if (p) { hero(c, tv.av[i]?.type || DEF_AV[i], x + 2, y + 112, { scale: 1, frame: t, emotion: 'friend', opacity: p.online ? 1 : .4 }); txt(c, 'P' + (i + 1) + ' · ' + (AV_NAMES[tv.av[i]?.type] || p.name), x + 2, y + 132, 8, PLAYER_COL[i]); }
      else txt(c, 'P' + (i + 1) + ' livre', x + 2, y + 75, 10, '#666'); }
    txt(c, tvMsg, W / 2, 456, 11, '#fff');
    button(c, tv.phones.length ? 'ESCOLHER JOGO' : 'ESPERANDO JOGADORES…', 340, 474, 280, 50, !!tv.phones.length, () => { if (tv.phones.length) screen = 'menu'; });
    button(c, 'SAIR', 24, 474, 120, 50, false, () => { closeTV(); screen = 'menu'; });
  }
  function back() {
    sfx('menu');
    if (net && net.live && (screen !== 'menu' || net.role === 'guest')) { if (net.role === 'guest' || screen === 'play' || screen === 'count' || screen === 'over') { leaveNet('Você saiu da sala online.'); return; } }
    if (screen === 'online') { if (net) leaveNet(''); screen = 'menu'; return; }
    if (screen === 'tv') { closeTV(); screen = 'menu'; return; }
    if (screen === 'play' || screen === 'count') { paused = !paused; pauseSel = 0; return; }
    if (screen === 'mode' || screen === 'loja') { screen = 'menu'; return; }
    if (screen === 'over') { screen = 'menu'; return; }
    close();
  }
  function updateScreens(dt) {
    const p = P[0], p2 = P[1], ap = p.ap || p2.ap || menuNav.start, nav = (v) => { sfx('move'); return v; };
    const dirs = [...new Set(P[0].dirs.concat(P[1].dirs))]; if (screen !== 'play' || paused) { P[0].dirs = []; P[1].dirs = []; } salao.flash = Math.max(0, salao.flash - dt);
    if (paused) { for (const d of dirs) if (d === 'u' || d === 'd') pauseSel = nav(1 - pauseSel); if (ap) { if (pauseSel === 0) paused = false; else { paused = false; screen = 'menu'; } sfx('menu'); } return; }
    if (screen === 'menu') { updateSalao(dt, dirs, ap, p.bp || p2.bp);
    } else if (screen === 'online') { updateOnline(dirs, ap, nav);
    } else if (screen === 'tv') { updateTV(ap);
    } else if (screen === 'loja') {
      for (const d of dirs) { if (d === 'l') shopSel = nav((shopSel + SHOP.length - 1) % SHOP.length); if (d === 'r') shopSel = nav((shopSel + 1) % SHOP.length); if (d === 'u' || d === 'd') shopSel = nav((shopSel + 7) % SHOP.length); }
      if (ap) shopAct(0); if (p.bp || p2.bp) shopAct(1);
    } else if (screen === 'mode') {
      for (const d of dirs) if (d === 'l' || d === 'r' || d === 'u' || d === 'd') modeSel = nav(1 - modeSel);
      if (net && net.live) { if (ap) { if (net.peerOnline) startGame(GAMES[sel], 'duo'); else sfx('fake'); } if (p.bp || p2.bp) { screen = 'menu'; } return; }
      if (tv) { if (ap) startGame(GAMES[sel], tv.count() >= 2 ? 'duo' : 'solo'); if (p.bp || p2.bp) { screen = 'menu'; } return; }
      if (ap) startGame(GAMES[sel], modeSel ? 'duo' : 'solo');
      if (p.bp || p2.bp) { screen = 'menu'; sfx('menu'); }
    } else if (screen === 'count') { const before = Math.ceil(cd); cd -= dt; if (Math.ceil(cd) !== before && cd > 0) sfx('tick'); if (cd <= 0) { screen = 'play'; sfx('go'); } st.t += dt; }
    else if (screen === 'play') { st.t += dt; st.shake = Math.max(0, st.shake - dt); for (const q of st.pop) q.t += dt; st.pop = st.pop.filter((q) => q.t < .9); if (st.banner) { st.banner.t -= dt; if (st.banner.t <= 0) st.banner = null; }
      if (!st.ended) { if (st.para > 0) st.para -= dt; else game.update(st, dt); } else { st.endT += dt; if (st.endT > 1.3) finish(); } FX.update(st, dt); if (!(st.para > 0)) P.forEach((q) => (q.dirs = [])); }
    else if (screen === 'over') {
      if (initials) { for (const d of dirs) { const k = LETTERS.indexOf(initials.s[initials.i]); if (d === 'u') initials.s[initials.i] = nav(LETTERS[(k + 1) % LETTERS.length]); if (d === 'd') initials.s[initials.i] = nav(LETTERS[(k + LETTERS.length - 1) % LETTERS.length]); if (d === 'l') initials.i = nav(Math.max(0, initials.i - 1)); if (d === 'r') initials.i = nav(Math.min(2, initials.i + 1)); } if (ap) { if (initials.i < 2) { initials.i++; sfx('move'); } else saveInitials(); } return; }
      for (const d of dirs) if (d === 'l' || d === 'r' || d === 'u' || d === 'd') overSel = nav(1 - overSel);
      if (ap) { if (overSel === 0) { if (!net || net.peerOnline) startGame(game, st.mode); } else { screen = 'menu'; sfx('menu'); } }
      if (p.bp || p2.bp) screen = 'menu';
    }
  }
  function medalIcon(c, x, y, m, s = 1) { if (!m) return; R(c, x - 6 * s, y - 14 * s, 4 * s, 8 * s, '#3a6ad0'); R(c, x + 2 * s, y - 14 * s, 4 * s, 8 * s, '#d03a3a'); R(c, x - 7 * s, y - 7 * s, 14 * s, 14 * s, '#2a1a10'); R(c, x - 6 * s, y - 6 * s, 12 * s, 12 * s, MEDAL_COL[m]); R(c, x - 3 * s, y - 4 * s, 3 * s, 3 * s, 'rgba(255,255,255,.6)'); }
  function gameIcon(c, gm, x, y) {
    const s = 4; const px = (a, b, w, h, col) => R(c, x + a * s, y + b * s, w * s, h * s, neon(col, .64));
    if (gm.id === 'minhoca') { px(0, 6, 3, 3, '#ff8fb0'); px(3, 6, 3, 3, '#ff8fb0'); px(6, 3, 3, 3, '#ff8fb0'); px(6, 6, 3, 3, '#ff8fb0'); px(9, 3, 3, 3, '#e8507a'); px(10, 4, 1, 1, '#fff'); px(13, 4, 2, 3, '#b8242c'); }
    if (gm.id === 'pong') { px(0, 1, 2, 8, '#ffb347'); px(13, 2, 2, 8, '#7ad1ff'); px(7, 4, 2, 2, '#fff'); px(5, 6, 1, 1, 'rgba(255,255,255,.4)'); }
    if (gm.id === 'quebra') { for (let i = 0; i < 4; i++) px(i * 4, 0, 3, 2, ['#d06a5a', '#e8a04a', '#7ab86a', '#5a9ad0'][i]); for (let i = 0; i < 3; i++) px(2 + i * 4, 3, 3, 2, ['#e8d04a', '#9a7ad0', '#d06a5a'][i]); px(7, 6, 1, 1, '#fff'); px(4, 9, 8, 1, '#e8c070'); }
    if (gm.id === 'cabo') { px(0, 5, 15, 1, '#c8a060'); px(7, 3, 1, 5, '#e84a3a'); px(0, 3, 2, 5, '#ffb347'); px(13, 3, 2, 5, '#c9a8ff'); px(6, 8, 3, 1, '#5a3a22'); }
    if (gm.id === 'chinelo') { px(2, 0, 2, 4, '#4a8af0'); px(9, 2, 4, 2, '#4a8af0'); px(6, 6, 2, 4, '#4a8af0'); px(12, 7, 2, 2, '#9a3a8a'); px(0, 9, 15, 1, '#9a8a6a'); }
    if (gm.id === 'memoria') { px(0, 1, 4, 5, '#c8a050'); px(5, 1, 4, 5, '#f4ecd0'); px(6, 2, 2, 3, '#e84a5a'); px(10, 1, 4, 5, '#f4ecd0'); px(11, 2, 2, 3, '#e84a5a'); px(0, 7, 4, 5, '#c8a050'); px(5, 7, 4, 5, '#c8a050'); px(10, 7, 4, 5, '#c8a050'); }
    if (gm.id === 'tiro') { px(5, 1, 5, 1, '#ff4a3a'); px(5, 9, 5, 1, '#ff4a3a'); px(3, 3, 1, 5, '#ff4a3a'); px(11, 3, 1, 5, '#ff4a3a'); px(7, 5, 1, 1, '#ff4a3a'); px(12, 8, 2, 3, '#c8c8c8'); px(12, 9, 2, 1, '#e84a3a'); }
    if (gm.id === 'corrida') { px(3, 0, 9, 11, '#b8946a'); px(7, 1, 1, 2, '#d8c09a'); px(7, 5, 1, 2, '#d8c09a'); px(5, 6, 3, 5, '#ffb347'); px(5, 7, 3, 1, '#bfe0f0'); px(9, 2, 2, 2, '#f4f0e0'); }
    if (gm.id === 'subida') { px(1, 9, 5, 1, '#9a9a8a'); px(7, 6, 5, 1, '#c8603a'); px(3, 3, 5, 1, '#e8e0d0'); px(5, 0, 2, 2, '#ffb347'); px(0, 11, 15, 1, '#5a3a22'); }
    if (gm.id === 'igor') { px(3, 0, 9, 2, '#3a2418'); px(2, 2, 11, 8, '#e7a079'); px(3, 10, 9, 1, '#c07a58'); px(2, 2, 11, 1, '#3a2418'); px(4, 3, 2, 2, '#ffffff'); px(9, 3, 2, 2, '#ffffff'); px(5, 4, 1, 1, '#1a1010'); px(10, 4, 1, 1, '#1a1010'); px(5, 6, 5, 3, '#6a1a1a'); px(5, 6, 5, 1, '#f6f4ea'); px(13, 6, 2, 3, '#f2b860'); px(13, 5, 1, 1, '#d88a3a'); }
    if (gm.id === 'galo') { px(4, 3, 5, 4, '#f4f0e0'); px(8, 1, 3, 3, '#f4f0e0'); px(9, 0, 2, 1, '#e83a3a'); px(11, 2, 2, 1, '#e8a83a'); px(2, 2, 2, 3, '#2a5a3a'); px(5, 7, 1, 2, '#e8a83a'); px(7, 7, 1, 2, '#e8a83a'); }
  }
  // telinha do cartão: vidro escuro com grade, borda acesa e reflexo
  function telinha(c, x, y, w, h, col, on) { const lin = neon(col); chanfro(c, x, y, w, h, 6, alfa(lin, on ? .9 : .55)); chanfro(c, x + 2, y + 2, w - 4, h - 4, 4, '#060316'); for (let gx = x + 6; gx < x + w - 4; gx += 8) R(c, gx, y + 3, 1, h - 6, alfa(lin, .08)); for (let gy = y + 6; gy < y + h - 4; gy += 8) R(c, x + 3, gy, w - 6, 1, alfa(lin, .08)); R(c, x + 6, y + 4, w * .35, 2, 'rgba(255,255,255,.18)'); }
  // botão chanfrado: apagado em ciano; escolhido acende em amarelo com faixas magenta e setas piscando
  function button(c, label, x, y, w, h, on, act) {
    const lin = on ? NE.amarelo : NE.ciano;
    chanfro(c, x - 3, y - 3, w + 6, h + 6, 12, alfa(lin, on ? .36 : .16));
    chanfro(c, x, y, w, h, 10, lin); chanfro(c, x + 2, y + 2, w - 4, h - 4, 8, NE.tinta);
    chanfro(c, x + 4, y + 4, w - 8, h - 8, 8, on ? '#3a0c5e' : NE.painel);
    if (on) { R(c, x + 10, y + 6, w - 20, 2, alfa(NE.magenta, .9)); for (let k = 0; k < 3; k++) R(c, x + 8, y + h - 10 - k * 4, w - 16, 2, alfa(NE.magenta, .4 - k * .12));
      const b = Math.floor(t * 5) % 2 * 2, my = Math.round(y + h / 2) - 4; R(c, x + 10 + b, my, 2, 8, NE.amarelo); R(c, x + 12 + b, my + 2, 2, 4, NE.amarelo); R(c, x + w - 12 - b, my, 2, 8, NE.amarelo); R(c, x + w - 14 - b, my + 2, 2, 4, NE.amarelo); }
    else R(c, x + 10, y + 6, w - 20, 2, alfa(NE.ciano, .3));
    txt(c, label, x + w / 2, y + h / 2 + 1, 14, on ? '#ffffff' : '#bfefff'); clicks.push({ x, y, w, h, act });
  }
  /* ---------------- salão do fliperama ----------------
     O menu é um salão em pixel: o seu personagem (P1) anda entre as máquinas, uma por jogo, cada uma com a
     tela rodando uma demonstração; o P2 vem atrás. Perto de uma máquina, A (ou cima) entra no jogo com um
     mergulho na tela. Também ficam no salão a SAÍDA, o MODO TV (sofá e televisão), a máquina ONLINE, a
     máquina de garra e o balcão da LOJA. Os personagens liberados na loja aparecem jogando nas máquinas,
     e uma galinha anda pelo carpete e foge de quem chega perto.
     Toque ou clique numa máquina: o personagem vai até ela; toque de novo para abrir.
     Camada fixa (parede, chão e máquinas) em cache, do tamanho do salão; o resto é desenhado a cada quadro. */
  const S_PISO = 206, S_TOPO = 114, S_PE = 229, S_AMIGO = 217, S_PASSO = 58, S_VEL = 150;
  const CURTO = { minhoca: 'MINHOCA', pong: 'PINGUE', quebra: 'QUEBRA', cabo: 'CABO', chinelo: 'CHINELO', galo: 'GALO', memoria: 'MEMÓRIA', tiro: 'TIRO', corrida: 'CORRIDA', subida: 'MORRO', igor: 'IGOR' };
  const salao = { x: 84, x2: 58, vx: 0, face: 1, cam: 0, alvo: null, solto: false, perto: null, zoom: null, flash: 0, msg: null, galinha: null, cv: null, n: -1, meio: 0, garra: 0, amigos: [], amigosKey: '', icones: [], painel: 0 };
  let EST = [], MUNDO = LW, quadroCv = null;
  const vaivem = (v, n) => { const k = ((v % (2 * n)) + 2 * n) % (2 * n); return k < n ? k : 2 * n - k; };
  function mapa() {
    if (salao.n === GAMES.length) return EST;
    EST = [{ k: 'saida', x: 38, topo: 92 }, { k: 'tv', x: 122, topo: 78 }];
    GAMES.forEach((gm, i) => EST.push({ k: 'jogo', i, x: 204 + i * S_PASSO, topo: S_TOPO - 4 }));
    const fim = 204 + (GAMES.length - 1) * S_PASSO, j = (i) => 204 + i * S_PASSO;
    EST.push({ k: 'online', x: fim + 76, topo: S_TOPO - 24 }, { k: 'loja', x: fim + 226, raio: 44, topo: 74 });
    salao.garra = fim + 150; MUNDO = fim + 300; salao.n = GAMES.length; salao.cv = null;
    salao.meio = j(Math.floor((GAMES.length - 1) / 2));
    salao.icones = [['raio', 38, 50, NE.amarelo], ['controle', 122, 46, NE.ciano], ['galo', j(1) + 29, 62, NE.laranja], ['milho', salao.meio - 120, 58, NE.amarelo], ['chapeu', salao.meio + 126, 66, NE.amarelo], ['cafe', j(Math.min(9, GAMES.length - 1)) + 2, 58, NE.magenta], ['wifi', fim + 76, 52, NE.ciano], ['raio', salao.garra, 54, NE.magenta]];
    return EST;
  }
  function maisPerto(lim) { let best = null, bd = Infinity; for (const e of EST) { const d = Math.abs(e.x - salao.x), r = lim ?? (e.raio || 22); if (d < r && d < bd) { bd = d; best = e; } } return best; }
  const limite = (x) => clamp(x, 16, (EST[EST.length - 1]?.x ?? MUNDO) + 26);
  function andarAte(x) { salao.alvo = limite(Math.round(x)); }
  function vizinha(d) { const L = d > 0 ? EST.filter((e) => e.x > salao.x + 4) : EST.filter((e) => e.x < salao.x - 4).reverse(); if (L[0]) { andarAte(L[0].x); sfx('move'); } }
  function avisoSalao(s) { salao.msg = { s, t: 3 }; sfx('fake'); }
  function usar(e) {
    if (!e || salao.zoom) return;
    if (e.k === 'jogo') { sel = e.i; salao.zoom = { t: 0, e }; sfx('power'); return; }
    if (e.k === 'saida') { sfx('menu'); close(); return; }
    if (e.k === 'loja') { screen = 'loja'; shopSel = 0; sfx('menu'); return; }
    if (e.k === 'tv') { if (net) { avisoSalao('Saia da sala online para usar o MODO TV.'); return; } sfx('menu'); if (tv) screen = 'tv'; else openTV(); return; }
    if (e.k === 'online') { if (tv) { avisoSalao('Feche o MODO TV para jogar online.'); return; } openOnline(); }
  }
  function posicionaSalao(i) {
    mapa(); const e = i >= 0 ? EST.find((x) => x.k === 'jogo' && x.i === i) : null; if (e) salao.x = e.x;
    salao.x = limite(salao.x); salao.x2 = salao.x - salao.face * 26; salao.alvo = null; salao.zoom = null; salao.vx = 0;
    salao.cam = clamp(salao.x - LW / 2, 0, Math.max(0, MUNDO - LW)); salao.perto = maisPerto();
  }
  function updateSalao(dt, dirs, ap, bp) {
    mapa();
    if (salao.zoom) { salao.zoom.t += dt; if (salao.zoom.t >= .5) { salao.zoom = null; screen = 'mode'; modeSel = 0; salao.flash = .35; } return; }
    const mv = P[0].x || (net ? 0 : P[1].x);
    if (mv) { salao.alvo = null; salao.vx = mv * S_VEL; salao.face = mv; salao.solto = true; }
    else if (salao.alvo !== null) { const d = salao.alvo - salao.x; if (Math.abs(d) <= 1.5) { salao.x = salao.alvo; salao.alvo = null; salao.vx = 0; } else { salao.vx = Math.sign(d) * Math.min(S_VEL * 1.35, Math.abs(d) * 8 + 30); salao.face = Math.sign(d); } }
    else { salao.vx = 0; if (salao.solto) { salao.solto = false; const e = maisPerto(26); if (e && !e.raio) salao.alvo = e.x; } } // soltou perto de uma máquina: para bem na frente dela
    salao.x = limite(salao.x + salao.vx * dt);
    const alvo2 = salao.x - salao.face * 26; salao.x2 += (alvo2 - salao.x2) * Math.min(1, dt * 3.5);
    const camAlvo = clamp(salao.x - LW / 2, 0, Math.max(0, MUNDO - LW)); salao.cam += (camAlvo - salao.cam) * Math.min(1, dt * 7);
    const antes = salao.perto; salao.perto = maisPerto(); if (salao.perto !== antes) { salao.painel = 0; if (salao.perto) sfx('move'); }
    salao.painel = Math.min(1, salao.painel + dt * 6);
    if (salao.perto?.k === 'jogo') sel = salao.perto.i;
    if (ap || dirs.includes('u')) usar(salao.perto);
    if (bp && !salao.zoom) { screen = 'loja'; shopSel = 0; sfx('menu'); }
    galinhaAnda(dt); for (const a of amigosDoSalao()) { a.pulo -= dt; if (a.pulo < -.6) a.pulo = rnd(4, 9); }
    if (salao.msg) { salao.msg.t -= dt; if (salao.msg.t <= 0) salao.msg = null; }
  }
  // turma liberada na loja jogando nas máquinas (sem repetir P1 e P2)
  function amigosDoSalao() {
    const key = data.unlocked.join() + '|' + avOf(0) + '|' + avOf(1) + '|' + GAMES.length;
    if (salao.amigosKey !== key) { salao.amigosKey = key; const vagas = [2, 6, 9, 4].filter((i) => i < GAMES.length);
      salao.amigos = data.unlocked.filter((tp) => tp !== avOf(0) && tp !== avOf(1) && AV_NAMES[tp]).slice(0, vagas.length).map((tp, k) => ({ tp, i: vagas[k], pulo: rnd(2, 8) })); }
    return salao.amigos;
  }
  function galinhaAnda(dt) {
    const gl = salao.galinha || (salao.galinha = { x: 330, y: 222, d: -1, modo: 'anda', tm: 2, vx: 0, pulo: 0 });
    const dx = gl.x - salao.x;
    if (Math.abs(dx) < 34 && gl.modo !== 'foge') { gl.modo = 'foge'; gl.tm = 1.1; gl.d = dx >= 0 ? 1 : -1; if (gl.x > MUNDO - 90) gl.d = -1; if (gl.x < 90) gl.d = 1; }
    gl.tm -= dt;
    if (gl.modo === 'foge') { gl.vx = gl.d * 95; gl.pulo += dt * 14; if (gl.tm <= 0) { gl.modo = 'anda'; gl.tm = rnd(1, 2.5); } }
    else if (gl.modo === 'anda') { gl.vx = gl.d * 16; gl.pulo = 0; if (gl.tm <= 0) { gl.modo = Math.random() < .6 ? 'bica' : 'anda'; gl.tm = rnd(.8, 2.2); if (Math.random() < .4) gl.d *= -1; } }
    else { gl.vx = 0; if (gl.tm <= 0) { gl.modo = 'anda'; gl.tm = rnd(1, 3); } }
    gl.x += gl.vx * dt; if (gl.x < 70) { gl.x = 70; gl.d = 1; } if (gl.x > MUNDO - 70) { gl.x = MUNDO - 70; gl.d = -1; }
  }

  /* ícones de neon da parede: a forma é pintada numa máscara e só o contorno acende, como tubo de vidro */
  const tri = (m, a, b, c2, d, e, f) => { m.beginPath(); m.moveTo(a, b); m.lineTo(c2, d); m.lineTo(e, f); m.closePath(); m.fill(); };
  const elip = (m, x, y, rx, ry) => { m.beginPath(); m.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); m.fill(); };
  const ICONES = {
    galo: [22, 21, (m) => { elip(m, 9, 12, 6, 4.5); elip(m, 15.5, 6, 2.6, 2.8); m.fillRect(13, 7, 4, 5); tri(m, 14, .5, 17, 1.5, 15.5, 4); tri(m, 17.5, 5, 21, 6.5, 17.5, 7.5); tri(m, 5, 13, 0, 2, 9, 9); m.fillRect(8, 16, 1, 4); m.fillRect(11, 16, 1, 4); m.fillRect(6, 20, 3, 1); m.fillRect(11, 20, 3, 1); }],
    milho: [15, 24, (m) => { elip(m, 7.5, 9, 3.6, 8.5); tri(m, 7.5, 23, 0, 8, 5.5, 15); tri(m, 7.5, 23, 15, 9, 9.5, 15); m.globalCompositeOperation = 'destination-out'; m.fillRect(6.6, 3, 1.4, 10); m.globalCompositeOperation = 'source-over'; }],
    chapeu: [26, 14, (m) => { elip(m, 13, 10.5, 12.5, 3); m.fillRect(7, 3, 12, 8); elip(m, 13, 3.2, 6, 2); m.globalCompositeOperation = 'destination-out'; m.fillRect(7, 7.4, 12, 1.4); m.globalCompositeOperation = 'source-over'; }],
    cafe: [21, 22, (m) => { m.fillRect(3, 9, 11, 10); elip(m, 8.5, 19, 5.5, 1.6); m.lineWidth = 2; m.beginPath(); m.arc(14.5, 13.5, 3, -1.4, 1.4); m.stroke(); m.lineWidth = 1.2; for (const sx of [6, 10.5]) { m.beginPath(); m.moveTo(sx, 7); m.quadraticCurveTo(sx - 2.5, 4.5, sx, 2.5); m.quadraticCurveTo(sx + 2, 1, sx, 0); m.stroke(); } }],
    controle: [26, 15, (m) => { elip(m, 6.5, 9, 6, 5.5); elip(m, 19.5, 9, 6, 5.5); m.fillRect(6, 3.5, 14, 9); m.globalCompositeOperation = 'destination-out'; m.fillRect(3.5, 8, 6, 1.6); m.fillRect(5.7, 5.8, 1.6, 6); elip(m, 19, 7, 1.3, 1.3); elip(m, 21.8, 9.8, 1.3, 1.3); m.globalCompositeOperation = 'source-over'; }],
    raio: [13, 22, (m) => { m.beginPath(); [[8, 0], [1, 12], [6, 12], [4, 22], [12, 8], [7, 8], [10, 0]].forEach(([x, y], i) => (i ? m.lineTo(x, y) : m.moveTo(x, y))); m.closePath(); m.fill(); }],
    wifi: [21, 15, (m) => { m.lineWidth = 1.6; for (const r of [4, 8, 12]) { m.beginPath(); m.arc(10.5, 14, r, -2.4, -.74); m.stroke(); } elip(m, 10.5, 13, 1.6, 1.6); }]
  };
  const ICO = new Map();
  function icone(nome, col) {
    const key = nome + col; let v = ICO.get(key); if (v) return v;
    const [w, h, fn] = ICONES[nome], mk = document.createElement('canvas'); mk.width = w; mk.height = h; const m = mk.getContext('2d'); m.fillStyle = '#fff'; m.strokeStyle = '#fff'; fn(m);
    const px = m.getImageData(0, 0, w, h).data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && px[(y * w + x) * 4 + 3] > 110, tubo = neon(col, .66);
    const pinta = (a) => { const cv2 = document.createElement('canvas'); cv2.width = w + 2; cv2.height = h + 2; const o = cv2.getContext('2d');
      for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) { const dentro = on(x, y);
        if (dentro) R(o, x + 1, y + 1, 1, 1, on(x - 1, y) && on(x + 1, y) && on(x, y - 1) && on(x, y + 1) ? alfa(tubo, .08 * a) : a < 1 ? alfa(tubo, .35) : tubo);
        else if (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1)) R(o, x + 1, y + 1, 1, 1, alfa(tubo, .24 * a)); }
      return cv2; };
    v = { w, h, aceso: pinta(1), fraco: pinta(.3) }; ICO.set(key, v); return v;
  }

  /* demonstrações nas telas das máquinas (26x20 px) */
  const DEMO = {
    minhoca(gc, x, y, tt) { const per = 68; for (let k = 8; k >= 0; k--) { const d = ((tt * 18 - k * 2.5) % per + per) % per; let px, py; if (d < 20) { px = d; py = 0; } else if (d < 34) { px = 20; py = d - 20; } else if (d < 54) { px = 54 - d; py = 14; } else { px = 0; py = 68 - d; } R(gc, x + 2 + px, y + 2 + py, 2, 2, k ? (k % 2 ? '#ff5a9a' : '#ff8fb8') : '#ffe0ee'); }
      R(gc, x + 12, y + 9, 2, 2, Math.floor(tt * 4) % 2 ? '#c0703a' : '#8a4a22'); R(gc, x + 7, y + 6, 1, 1, NE.amarelo); },
    pong(gc, x, y, tt) { const bx = vaivem(tt * 22, 20), by = vaivem(tt * 15, 16); for (let k = 1; k < 20; k += 3) R(gc, x + 12, y + k, 1, 2, 'rgba(255,255,255,.22)'); R(gc, x + 2 + bx, y + 1 + by, 2, 2, '#ffffff');
      R(gc, x + 1, y + 1 + clamp(by - 2, 0, 14), 1, 5, '#ffb347'); R(gc, x + 24, y + 1 + clamp(vaivem(tt * 15 - .6, 16) - 2, 0, 14), 1, 5, '#7ad1ff'); },
    quebra(gc, x, y, tt) { const ciclo = Math.floor(tt / 6), q = (tt % 6) / 6, cores = ['#ff5a5a', '#ffb347', '#7dff6a', '#3df5ff']; for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) { if (hash(ciclo * 31 + r * 7 + k) < q * 1.1) continue; R(gc, x + 1 + k * 4, y + 2 + r * 3, 3, 2, cores[(r + k) % 4]); }
      const bx = vaivem(tt * 26, 22), by = 9 + vaivem(tt * 19, 8); R(gc, x + 2 + bx, y + by, 1, 1, '#fff'); R(gc, x + clamp(bx - 3, 0, 18), y + 18, 7, 1, '#e8c070'); },
    cabo(gc, x, y, tt) { const o = Math.round(Math.sin(tt * 2.3) * 4 + Math.sin(tt * 7)); R(gc, x, y + 18, 26, 2, '#4a3220'); R(gc, x + 12, y + 17, 1, 3, '#fff'); R(gc, x + 1, y + 12, 24, 1, '#c8a060'); R(gc, x + 12 + o, y + 9, 1, 6, '#ff3d4a'); R(gc, x + 13 + o, y + 9, 2, 2, '#ff3d4a');
      const a = Math.max(0, o), b = Math.min(0, o); R(gc, x + 1 + a, y + 7, 2, 2, '#ffd0a0'); R(gc, x + 1 + a, y + 9, 2, 5, '#ffb347'); R(gc, x + 2 + a, y + 14, 1, 4, '#5a3a22'); R(gc, x + 23 + b, y + 7, 2, 2, '#ffd0a0'); R(gc, x + 23 + b, y + 9, 2, 5, '#c9a8ff'); R(gc, x + 23 + b, y + 14, 1, 4, '#5a3a22'); },
    chinelo(gc, x, y, tt) { R(gc, x, y + 18, 26, 2, '#2a5a2a'); for (let k = 0; k < 4; k++) { const v = tt * (14 + k * 4) + k * 9, f = v % 26, n = Math.floor(v / 26), cx = Math.floor(hash(k * 3 + n * 7) * 22), fy = f - 4; if (fy < -3 || fy > 17) continue; R(gc, x + 1 + cx, y + fy, 2, 4, '#4a8af0'); R(gc, x + 1 + cx, y + fy, 2, 1, '#9ac0ff'); }
      const px = vaivem(tt * 12, 20); R(gc, x + 2 + px, y + 13, 3, 2, '#7a4a2a'); R(gc, x + 2 + px, y + 15, 3, 3, '#ffb347'); if (Math.floor(tt * 3) % 4 === 0) R(gc, x + 18, y + 4, 2, 2, '#9a3a8a'); },
    galo(gc, x, y, tt) { const ph = tt % 2.4, grito = ph > 1.8, b = grito ? -1 : 0; R(gc, x, y + 18, 26, 2, '#4a3a22'); if (grito) R(gc, x, y, 26, 18, alfa(NE.amarelo, .22));
      R(gc, x + 5, y + 6 + b, 3, 5, '#2a8a4a'); R(gc, x + 8, y + 9 + b, 8, 6, '#f4f0e0'); R(gc, x + 14, y + 4 + b, 4, 6, '#f4f0e0'); R(gc, x + 15, y + 3 + b, 2, 1, '#ff3a3a'); R(gc, x + 18, y + 6 + b, 2, 1, '#ffb347'); R(gc, x + 16, y + 5 + b, 1, 1, '#111'); R(gc, x + 17, y + 8 + b, 1, 2, '#ff3a3a'); R(gc, x + 10, y + 15, 1, 3, '#ffb347'); R(gc, x + 13, y + 15, 1, 3, '#ffb347');
      if (grito) { R(gc, x + 22, y + 3, 1, 5, '#fff'); R(gc, x + 22, y + 9, 1, 1, '#fff'); } },
    memoria(gc, x, y, tt) { const k = Math.floor(tt / .8) % 8; for (let i = 0; i < 8; i++) { const cx = x + 1 + (i % 4) * 6, cy = y + 2 + Math.floor(i / 4) * 9, aberta = i === k || (i === (k + 3) % 8 && (tt % .8) > .4); R(gc, cx, cy, 5, 7, aberta ? '#f4ecd0' : '#c8a050'); if (aberta) R(gc, cx + 1, cy + 2, 3, 3, ['#e84a5a', '#3df5ff', '#7dff6a', '#ffe94d'][i % 4]); else R(gc, cx + 1, cy + 1, 3, 1, 'rgba(255,255,255,.35)'); } },
    tiro(gc, x, y, tt) { const k = Math.floor(tt / 1.1), q = (tt % 1.1) / 1.1, tx = 4 + Math.floor(hash(k) * 17), ty = 4 + Math.floor(hash(k + .5) * 11), px = 4 + Math.floor(hash(k - 1) * 17), py = 4 + Math.floor(hash(k - .5) * 11), m = Math.min(1, q * 1.6), mx = Math.round(px + (tx - px) * m), my = Math.round(py + (ty - py) * m);
      R(gc, x, y + 17, 26, 3, '#1a3a6a'); if (q < .7) { R(gc, x + tx - 2, y + ty - 2, 5, 5, '#ff3d4a'); R(gc, x + tx - 1, y + ty - 1, 3, 3, '#ffffff'); R(gc, x + tx, y + ty, 1, 1, '#ff3d4a'); } else for (const [a, b] of [[-3, 0], [3, 0], [0, -3], [0, 3], [-2, -2], [2, 2], [2, -2], [-2, 2]]) R(gc, x + tx + a, y + ty + b, 1, 1, NE.amarelo);
      R(gc, x + mx - 4, y + my, 2, 1, '#7dff6a'); R(gc, x + mx + 3, y + my, 2, 1, '#7dff6a'); R(gc, x + mx, y + my - 4, 1, 2, '#7dff6a'); R(gc, x + mx, y + my + 3, 1, 2, '#7dff6a'); },
    corrida(gc, x, y, tt) { R(gc, x, y, 26, 20, '#1e3a18'); R(gc, x + 6, y, 14, 20, '#7a5a3a'); R(gc, x + 5, y, 1, 20, '#a08050'); R(gc, x + 20, y, 1, 20, '#a08050'); for (let k = 0; k < 4; k++) { const yy = ((tt * 40 + k * 6) % 24) - 4; if (yy >= 0 && yy < 18) R(gc, x + 12, y + yy, 1, 2, '#d8c09a'); }
      const gy = ((tt * 40 + 8) % 34) - 8; if (gy >= -2 && gy < 18) R(gc, x + 15, y + gy, 2, 3, '#e84a3a');
      const cx = Math.round(9 + Math.sin(tt * 1.7) * 4); R(gc, x + cx, y + 12, 4, 6, '#ffb347'); R(gc, x + cx, y + 13, 4, 1, '#bfe0f0'); for (const [a, b] of [[-1, 13], [4, 13], [-1, 16], [4, 16]]) R(gc, x + cx + a, y + b, 1, 2, '#111'); },
    subida(gc, x, y, tt) { const sc = tt * 7; for (let j = Math.floor(sc / 6) - 1; j < Math.floor(sc / 6) + 5; j++) { const py = Math.round(16 - (j * 6 - sc)), px = 1 + Math.floor(hash(j * 1.7) * 16); if (py < 0 || py > 19) continue; R(gc, x + px, y + py, 8, 1, ['#9a9a8a', '#c8603a', '#e8e0d0'][((j % 3) + 3) % 3]); }
      const pulo = Math.abs(Math.sin(tt * 4.2)) * 6; R(gc, x + 11, y + Math.round(9 - pulo), 3, 4, '#ffb347'); R(gc, x + 11, y + Math.round(8 - pulo), 3, 1, '#7a4a2a');
      for (let k = 0; k < 26; k++) R(gc, x + k, y + 17 + Math.round(Math.sin(k * .7 + tt * 3)), 1, 3, '#5a3a22'); },
    igor(gc, x, y, tt) { const boca = Math.sin(tt * 6) > 0; R(gc, x + 7, y + 3, 12, 14, '#e7a079'); R(gc, x + 7, y + 2, 12, 3, '#3a2418'); R(gc, x + 9, y + 7, 2, 2, '#fff'); R(gc, x + 15, y + 7, 2, 2, '#fff'); R(gc, x + 10, y + 8, 1, 1, '#1a1010'); R(gc, x + 16, y + 8, 1, 1, '#1a1010');
      R(gc, x + 10, y + 11, 6, boca ? 4 : 1, '#6a1a1a'); if (boca) R(gc, x + 10, y + 11, 6, 1, '#f6f4ea'); const f = (tt * 1.5) % 1, fx = Math.round(23 - f * 11), fy = Math.round(4 + f * 8 - Math.sin(f * Math.PI) * 6); if (f < .9) R(gc, x + fx, y + fy, 2, 2, ['#f2b860', '#7dff6a', '#ff5a5a'][Math.floor(tt * 1.5) % 3]); },
    padrao(gc, x, y, tt, gm) { const col = neon(gm.color, .6); for (let k = 0; k < 5; k++) { const h = 3 + Math.round((Math.sin(tt * 3 + k) + 1) * 6); R(gc, x + 2 + k * 5, y + 19 - h, 3, h, col); } }
  };
  function telaDemo(gc, gm, x, y, tt, on) {
    R(gc, x, y, 26, 20, '#05031a'); gc.save(); gc.beginPath(); gc.rect(x, y, 26, 20); gc.clip(); (DEMO[gm.id] || DEMO.padrao)(gc, x, y, tt, gm); gc.restore();
    for (let yy = y + 1; yy < y + 20; yy += 2) R(gc, x, yy, 26, 1, 'rgba(0,0,0,.2)');
    R(gc, x + 1, y + 1, 9, 1, 'rgba(255,255,255,.22)'); if (!on) R(gc, x, y, 26, 20, 'rgba(5,3,20,.22)');
  }

  /* camada fixa do salão */
  function gabinete(s, cx, cor) {
    const col = neon(cor, .58), esc = neon(cor, .26), x = cx - 20, y0 = S_TOPO, alto = S_PISO - y0;
    for (let k = 0; k < 4; k++) R(s, cx - 24 + k * 2, S_PISO + k, 48 - k * 4, 1, `rgba(0,0,0,${.4 - k * .08})`);
    R(s, x, y0, 40, alto, '#0b0716'); R(s, x + 1, y0 + 1, 38, alto - 1, '#160d2e'); R(s, x + 1, y0 + 1, 4, alto - 1, '#1d1238');
    for (let k = 0; k < 3; k++) { R(s, x + 3 + k * 2, y0 + 60, 1, alto - 68, alfa(col, .5 - k * .14)); R(s, x + 36 - k * 2, y0 + 60, 1, alto - 68, alfa(col, .5 - k * .14)); }
    R(s, x - 1, y0, 1, alto, alfa(col, .3)); R(s, x + 40, y0, 1, alto, alfa(col, .3)); R(s, x, y0, 1, alto, col); R(s, x + 39, y0, 1, alto, col);
    // letreiro aceso (o nome é escrito por cima, em 960x540)
    R(s, x - 1, y0 - 1, 42, 2, '#0b0716'); R(s, x + 2, y0 + 2, 36, 13, esc); R(s, x + 3, y0 + 3, 34, 11, col); R(s, x + 3, y0 + 3, 34, 2, 'rgba(255,255,255,.4)'); R(s, x + 3, y0 + 12, 34, 2, 'rgba(0,0,0,.16)');
    // moldura da tela (a tela é animada)
    R(s, x + 4, y0 + 16, 32, 26, '#05030c'); R(s, x + 5, y0 + 17, 30, 24, '#100a24'); R(s, x + 4, y0 + 16, 32, 1, alfa(col, .35));
    // painel de controle: manche e botões
    R(s, x - 3, y0 + 48, 46, 3, '#2c2150'); R(s, x - 3, y0 + 48, 46, 1, alfa(col, .8)); R(s, x - 3, y0 + 51, 46, 8, '#1a1238'); R(s, x - 3, y0 + 59, 46, 1, '#07040f');
    R(s, x + 8, y0 + 45, 1, 4, '#9a9ab8'); R(s, x + 7, y0 + 43, 3, 3, NE.vermelho); R(s, x + 7, y0 + 43, 1, 1, '#ffc0d0'); R(s, x + 5, y0 + 49, 7, 1, '#3a3068');
    [[18, NE.amarelo], [23, NE.ciano], [28, NE.magenta], [33, NE.lima]].forEach(([bx, bc]) => { R(s, x + bx, y0 + 46, 3, 2, bc); R(s, x + bx, y0 + 46, 1, 1, 'rgba(255,255,255,.6)'); });
    // portinha das fichas e rodapé
    R(s, x + 12, y0 + 64, 16, 16, '#07040f'); R(s, x + 13, y0 + 65, 14, 14, '#1c1340'); R(s, x + 14, y0 + 67, 4, 7, alfa(NE.laranja, .25)); R(s, x + 22, y0 + 67, 4, 7, alfa(NE.laranja, .25)); R(s, x + 15, y0 + 68, 2, 5, NE.laranja); R(s, x + 23, y0 + 68, 2, 5, NE.laranja); R(s, x + 18, y0 + 76, 4, 2, '#3a3060');
    R(s, x, S_PISO - 5, 40, 5, '#07040f'); R(s, x + 2, S_PISO - 3, 36, 1, alfa(col, .55));
  }
  function portaSaida(s, x) {
    R(s, x - 25, 108, 50, 98, '#05030c'); R(s, x - 23, 110, 46, 96, '#221a44');
    for (const px of [x - 21, x + 1]) {
      const ceu = ['#060c28', '#081030', '#0a1438', '#0e1a44', '#132250', '#1a2a58'];
      for (let y = 0; y < 82; y++) R(s, px, 112 + y, 20, 1, y < 60 ? ceu[Math.floor(y / 10)] : '#081410');
      for (let k = 0; k < 7; k++) R(s, px + Math.floor(hash(px + k * 3.3) * 19), 114 + Math.floor(hash(px * 1.7 + k) * 40), 1, 1, k % 3 ? '#cfe0ff' : '#ffffff');
      for (let k = 0; k < 20; k += 5) { R(s, px + k + 1, 166, 1, 12, '#04080a'); } R(s, px, 169, 20, 1, '#04080a'); R(s, px, 173, 20, 1, '#04080a');
      R(s, px, 112, 20, 1, 'rgba(255,255,255,.2)'); for (let k = 0; k < 9; k++) R(s, px + 4 + k, 118 + k * 3, 1, 5, 'rgba(255,255,255,.06)');
      R(s, px + 2, 160, 16, 2, '#9aa4c0'); R(s, px + 2, 162, 16, 1, '#4a5070');
    }
    R(s, x - 17, 118, 5, 5, '#fff2b8'); R(s, x - 18, 119, 7, 3, '#fff2b8'); R(s, x - 16, 118, 2, 1, '#fffbe0'); // lua
    for (let k = 0; k < 34; k++) R(s, x + 14 - Math.round(k / 5), 160 + k * .6 - 4, 2, 1, '#03060a'); // coqueiro lá fora
    for (const [dx, dy] of [[-8, -1], [-6, -2], [-4, -2], [-2, -1], [0, 0], [2, 1], [4, 2], [6, 3], [-7, 1], [-9, 3]]) R(s, x + 14 + dx, 155 + dy, 2, 1, '#03060a');
    R(s, x - 1, 110, 2, 96, '#05030c');
    R(s, x - 14, 98, 28, 9, '#04140c'); R(s, x - 13, 99, 26, 7, '#0e5a32'); R(s, x - 14, 98, 28, 1, NE.lima); R(s, x - 15, 97, 30, 11, alfa(NE.lima, .12));
    R(s, x - 22, 207, 44, 5, '#3a0a1a'); for (let k = 0; k < 44; k += 4) R(s, x - 22 + k, 208, 2, 3, '#5a1428');
  }
  function cantoTV(s, x) {
    R(s, x - 4, 88, 8, 4, '#2a2048'); R(s, x - 34, 91, 68, 42, '#05030c'); R(s, x - 33, 92, 66, 40, '#1a1436'); R(s, x - 30, 95, 60, 34, '#020108'); R(s, x - 34, 133, 68, 1, alfa(NE.ciano, .4)); R(s, x + 27, 130, 2, 1, NE.lima);
    R(s, x - 38, 80, 76, 9, '#0c0820'); R(s, x - 37, 81, 74, 7, '#1a1040'); R(s, x - 38, 80, 76, 1, alfa(NE.amarelo, .7)); // plaquinha do MODO TV
    R(s, x - 34, 170, 68, 20, '#2a0f4a'); R(s, x - 33, 171, 66, 18, '#3a1660'); for (let k = 0; k < 3; k++) R(s, x - 31 + k * 21, 173, 20, 15, '#46207a'); R(s, x - 31, 173, 62, 1, 'rgba(255,255,255,.12)');
    R(s, x - 39, 181, 8, 20, '#2a0f4a'); R(s, x + 31, 181, 8, 20, '#2a0f4a'); R(s, x - 38, 181, 6, 2, '#5a2a90'); R(s, x + 32, 181, 6, 2, '#5a2a90');
    R(s, x - 32, 189, 64, 9, '#341458'); R(s, x - 32, 189, 64, 1, alfa(NE.ciano, .5)); R(s, x - 37, 198, 74, 3, '#1a0a30'); R(s, x - 33, 201, 2, 5, '#0a0614'); R(s, x + 31, 201, 2, 5, '#0a0614');
    R(s, x + 14, 179, 10, 9, '#e8c020'); R(s, x + 15, 180, 8, 7, NE.amarelo); R(s, x + 18, 181, 2, 3, '#3a1660'); R(s, x + 17, 183, 2, 3, '#3a1660'); // almofada com raio
    R(s, x - 26, 181, 9, 8, '#2a8aa0'); R(s, x - 25, 182, 7, 6, NE.ciano); R(s, x - 23, 184, 3, 2, '#1a1040');
    for (let k = 0; k < 5; k++) R(s, x - 40 + k * 2, 208 + k, 80 - k * 4, 1, alfa(NE.roxo, .22));
  }
  function maquinaGarra(s, x) {
    for (let k = 0; k < 4; k++) R(s, x - 26 + k * 2, S_PISO + k, 52 - k * 4, 1, `rgba(0,0,0,${.4 - k * .08})`);
    R(s, x - 23, 110, 46, 96, '#0b0716'); R(s, x - 22, 111, 44, 95, '#2a0f4a'); R(s, x - 23, 110, 1, 96, NE.magenta); R(s, x + 22, 110, 1, 96, NE.magenta);
    R(s, x - 20, 113, 40, 11, neon(NE.magenta, .3)); R(s, x - 19, 114, 38, 9, neon(NE.magenta, .58)); R(s, x - 19, 114, 38, 2, 'rgba(255,255,255,.4)');
    R(s, x - 20, 126, 40, 46, '#05030c'); R(s, x - 19, 127, 38, 44, '#0c1236');
    const cores = ['#ff8fb8', '#7ad1ff', '#ffe94d', '#9aff8a', '#c9a8ff', '#ffb347'];
    for (let k = 0; k < 16; k++) { const bx = x - 18 + Math.floor(hash(k * 2.3) * 32), by = 158 + Math.floor(hash(k * 5.1) * 9) - (Math.abs(bx - x) < 10 ? 3 : 0), col = cores[k % 6]; R(s, bx, by, 6, 5, col); R(s, bx + 1, by - 1, 4, 1, col); R(s, bx + 1, by + 1, 1, 1, '#1a1020'); R(s, bx + 4, by + 1, 1, 1, '#1a1020'); R(s, bx + 1, by, 4, 1, 'rgba(255,255,255,.35)'); }
    R(s, x - 19, 127, 38, 1, 'rgba(255,255,255,.3)'); for (let k = 0; k < 8; k++) R(s, x - 14 + k, 132 + k * 3, 1, 6, 'rgba(255,255,255,.05)');
    R(s, x - 22, 172, 44, 34, '#1e0a3a'); R(s, x - 22, 172, 44, 1, NE.magenta); R(s, x + 2, 176, 14, 8, '#2c1a50'); R(s, x + 6, 172, 1, 5, '#9a9ab8'); R(s, x + 5, 170, 3, 3, NE.amarelo); R(s, x + 11, 178, 3, 2, NE.vermelho);
    R(s, x - 17, 180, 14, 14, '#05030c'); R(s, x - 16, 181, 12, 2, '#2c1a50'); R(s, x - 20, 200, 40, 1, alfa(NE.magenta, .6));
  }
  function balcaoLoja(s, x) {
    R(s, x - 52, 74, 104, 22, '#0c0820'); R(s, x - 51, 75, 102, 20, '#1a0c30'); R(s, x - 52, 74, 104, 1, NE.amarelo); R(s, x - 52, 95, 104, 1, NE.amarelo); R(s, x - 54, 72, 108, 26, alfa(NE.amarelo, .08));
    for (const y of [120, 148]) { R(s, x - 58, y, 66, 3, '#3a2a5a'); R(s, x - 58, y, 66, 1, alfa(NE.ciano, .5)); R(s, x - 58, y + 3, 66, 2, 'rgba(0,0,0,.35)'); R(s, x - 56, y + 3, 2, 6, '#2a1f4a'); R(s, x + 4, y + 3, 2, 6, '#2a1f4a'); }
    R(s, x + 12, 104, 40, 30, '#120a26'); R(s, x + 13, 105, 38, 28, '#1a1040'); for (let k = 0; k < 4; k++) R(s, x + 16 + k * 9, 108, 6, 6, ['#ff8fb8', '#7ad1ff', '#ffe94d', '#9aff8a'][k]); R(s, x + 16, 118, 32, 1, alfa(NE.ciano, .5)); R(s, x + 18, 122, 8, 8, '#c98a4a'); R(s, x + 30, 121, 10, 9, '#a8b0cc'); R(s, x + 42, 123, 6, 7, '#ff5a5a'); // vitrine de prêmios
    for (let k = 0; k < 4; k++) R(s, x - 56 + k * 2, S_PISO + k, 112 - k * 4, 1, `rgba(0,0,0,${.4 - k * .08})`);
    R(s, x - 52, 166, 104, 40, '#0c0718'); R(s, x - 50, 168, 100, 15, '#0e1a3a'); R(s, x - 50, 168, 100, 1, 'rgba(255,255,255,.45)');
    const premios = ['#ffe94d', '#ff5a9a', '#3df5ff', '#7dff6a', '#ffb347', '#c9a8ff', '#ff5a5a', '#ffffff', '#ffe94d', '#3df5ff'];
    premios.forEach((col, k) => { const px = x - 47 + k * 10; if (k % 2) { R(s, px, 175, 5, 5, col); R(s, px + 1, 174, 3, 1, col); R(s, px + 1, 176, 1, 1, 'rgba(255,255,255,.6)'); } else { R(s, px, 177, 7, 3, col); R(s, px + 1, 176, 4, 1, col); R(s, px, 180, 2, 1, '#111'); R(s, px + 5, 180, 2, 1, '#111'); } });
    for (let k = 0; k < 10; k++) R(s, x - 46 + k * 10, 169, 1, 13, 'rgba(255,255,255,.05)');
    R(s, x - 52, 183, 104, 23, '#22104a'); R(s, x - 52, 183, 104, 1, NE.magenta); for (let k = 0; k < 8; k++) R(s, x - 48 + k * 13, 187, 7, 15, '#2c1460'); R(s, x - 52, 204, 104, 2, '#07040f');
    R(s, x - 44, 157, 18, 9, '#2a2a3a'); R(s, x - 43, 158, 16, 4, '#0a3a22'); R(s, x - 41, 159, 9, 1, NE.lima); R(s, x - 44, 163, 18, 3, '#3a3a4a'); for (let k = 0; k < 4; k++) R(s, x - 42 + k * 4, 164, 2, 1, '#8a8aa0'); // caixa registradora
  }
  function montaSalao() {
    mapa(); const cv2 = document.createElement('canvas'); cv2.width = MUNDO; cv2.height = LH; const s = cv2.getContext('2d');
    const faixas = ['#0a0520', '#0d0628', '#100730', '#130838', '#160a40', '#190b46', '#1c0c4a'], fh = Math.ceil(S_PISO / faixas.length);
    faixas.forEach((col, i) => R(s, 0, i * fh, MUNDO, fh + 1, col)); for (let i = 1; i < faixas.length; i++) for (let x = (i % 2) * 2; x < MUNDO; x += 4) R(s, x, i * fh - 1, 2, 1, faixas[i]);
    for (let x = 0; x < MUNDO; x += 64) { R(s, x, 20, 1, S_PISO - 54, 'rgba(0,0,0,.35)'); R(s, x + 1, 20, 1, S_PISO - 54, 'rgba(140,110,255,.07)'); }
    R(s, 0, S_PISO - 34, MUNDO, 34, '#0b0522'); for (let x = 0; x < MUNDO; x += 8) R(s, x, S_PISO - 31, 1, 29, 'rgba(140,110,255,.07)');
    R(s, 0, S_PISO - 36, MUNDO, 3, alfa(NE.ciano, .14)); R(s, 0, S_PISO - 35, MUNDO, 1, alfa(NE.ciano, .6));
    // teto com treliça e spots sobre cada máquina, com o cone de luz descendo
    R(s, 0, 0, MUNDO, 19, '#05030f'); R(s, 0, 2, MUNDO, 1, '#2a1f5a'); R(s, 0, 14, MUNDO, 1, '#2a1f5a'); R(s, 0, 19, MUNDO, 2, '#1a1040');
    for (let x = 0, i = 0; x < MUNDO; x += 10, i++) for (let k = 0; k < 11; k++) R(s, x + (i % 2 ? k : 10 - k), 3 + k, 1, 1, '#241a52');
    for (const e of EST) if (e.k === 'jogo') { const col = neon(GAMES[e.i].color, .72); for (let y = 21; y < S_TOPO; y += 2) { const w = 3 + (y - 21) * .2; R(s, e.x - w, y, w * 2, 1, alfa(col, .05)); } R(s, e.x - 4, 15, 8, 5, '#3a3360'); R(s, e.x - 3, 19, 6, 1, '#fff6d0'); }
    // carpete de fliperama: confete de neon espalhado
    R(s, 0, S_PISO, MUNDO, LH - S_PISO, '#0a0520'); const cores = [NE.ciano, NE.magenta, NE.amarelo, NE.lima, NE.roxo];
    for (let i = 0; i < MUNDO * .17; i++) { const x = Math.floor(hash(i * 1.37) * MUNDO), y = S_PISO + 5 + Math.floor(hash(i * 2.91) * (LH - S_PISO - 7)), col = alfa(cores[i % 5], .22 + hash(i * 5.1) * .22), f = Math.floor(hash(i * 7.3) * 5);
      if (f === 0) { R(s, x, y, 3, 1, col); R(s, x + 1, y - 1, 1, 1, col); } else if (f === 1) { R(s, x, y, 2, 1, col); R(s, x + 2, y - 1, 2, 1, col); R(s, x + 4, y, 2, 1, col); }
      else if (f === 2) { R(s, x + 1, y - 1, 1, 1, col); R(s, x, y, 1, 1, col); R(s, x + 2, y, 1, 1, col); R(s, x + 1, y + 1, 1, 1, col); } else if (f === 3) { R(s, x, y, 3, 1, col); R(s, x + 1, y - 1, 1, 3, col); } else R(s, x, y, 1, 1, col); }
    R(s, 0, S_PISO, MUNDO, 2, '#05030f'); R(s, 0, S_PISO + 2, MUNDO, 1, alfa(NE.magenta, .45));
    for (let i = 0; i < 6; i++) R(s, 0, LH - (i + 1) * 4, MUNDO, 4, `rgba(3,1,10,${.32 - i * .05})`);
    // letreiro grande pendurado (o texto aceso é pintado em 960x540)
    const m = salao.meio; R(s, m - 72, 19, 1, 13, '#3a3360'); R(s, m + 71, 19, 1, 13, '#3a3360');
    chanfro(s, m - 85, 29, 170, 36, 4, alfa(NE.magenta, .22)); chanfro(s, m - 83, 31, 166, 32, 4, NE.magenta); chanfro(s, m - 82, 32, 164, 30, 4, '#12062a');
    // estações
    for (const e of EST) { if (e.k === 'saida') portaSaida(s, e.x); else if (e.k === 'tv') cantoTV(s, e.x); else if (e.k === 'jogo') gabinete(s, e.x, GAMES[e.i].color); else if (e.k === 'loja') balcaoLoja(s, e.x);
      else if (e.k === 'online') { gabinete(s, e.x, NE.ciano); const x = e.x; R(s, x + 10, S_TOPO - 12, 1, 11, '#8a90b0'); for (const [dx, dy, w] of [[2, -19, 16], [3, -18, 14], [5, -17, 10], [8, -16, 4]]) R(s, x + dx, S_TOPO + dy, w, 1, '#c8d0e8'); R(s, x + 2, S_TOPO - 19, 16, 1, '#ffffff'); R(s, x + 10, S_TOPO - 22, 1, 3, '#8a90b0'); } }
    maquinaGarra(s, salao.garra);
    salao.cv = cv2;
  }

  /* partes animadas, em 480x270 já deslocadas pela câmera */
  // luz no carpete: miolo cheio e borda pontilhada, em pixel
  function poca(gc, cx, cy, rx, ry, col) { gc.fillStyle = col; cx = Math.round(cx); for (let y = -ry; y <= ry; y++) { const k = Math.sqrt(1 - (y / ry) ** 2), w = Math.round(rx * k), wi = Math.round(rx * .62 * k); gc.fillRect(cx - wi, cy + y, wi * 2, 1); for (let x = wi; x < w; x += 2) { const o = (y + x) & 1 ? 1 : 0; gc.fillRect(cx + x + o, cy + y, 1, 1); gc.fillRect(cx - x - 1 - o, cy + y, 1, 1); } } }
  function globo(gc, cx, cy, tt) {
    for (let y = -8; y <= 8; y++) { const w = Math.round(Math.sqrt(64 - y * y)); for (let xx = -w; xx < w; xx++) { const lon = Math.asin(clamp((xx + .5) / Math.max(1, w), -1, 1)) + tt * 1.2, terra = Math.sin(lon * 2 + y * .5) + Math.sin(lon * 3 - y * .3) > .6; R(gc, cx + xx, cy + y, 1, 1, terra ? '#3ad07a' : xx < -w * .4 ? '#1638a0' : '#1a4ad0'); } }
    const a = tt * 2; R(gc, cx + Math.round(Math.cos(a) * 11), cy + Math.round(Math.sin(a) * 4), 2, 1, '#ffffff');
  }
  function animSalao(gc, tt, vis) {
    const pe = salao.perto;
    // bolinhas de luz passeando pela parede
    for (let i = 0; i < 26; i++) { const sx = ((i * 97 + tt * (i % 2 ? 18 : -14) + 4000) % MUNDO), sy = 26 + Math.floor(hash(i * 3.7) * 60); if (vis(sx, 4)) R(gc, sx, sy, 2, 1, alfa([NE.ciano, NE.magenta, NE.amarelo][i % 3], .35)); }
    for (const e of EST) { if (!vis(e.x)) continue; const col = e.k === 'jogo' ? neon(GAMES[e.i].color, .6) : e.k === 'saida' ? NE.lima : e.k === 'loja' ? NE.amarelo : NE.ciano, on = e === pe;
      poca(gc, e.x, S_PISO + 13, on ? (e.raio ? 60 : 34) : (e.raio ? 50 : 24), on ? 9 : 6, alfa(col, on ? .17 + .05 * Math.sin(tt * 6) : .06)); }
    for (const [nome, x, y, col] of salao.icones) { if (!vis(x, 20)) continue; const ic = icone(nome, col), fraco = hash(Math.floor(tt * 9) + x * .13) > .97; gc.drawImage(fraco ? ic.fraco : ic.aceso, Math.round(x - ic.w / 2) - 1, y - 1); }
    for (const e of EST) {
      if (!vis(e.x)) continue;
      if (e.k === 'jogo') { const gm = GAMES[e.i], on = e === pe; telaDemo(gc, gm, e.x - 13, S_TOPO + 19, tt + e.i * 1.7, on);
        if (on) { const col = neon(gm.color, .8), pul = .5 + .5 * Math.sin(tt * 8); R(gc, e.x - 20, S_TOPO, 1, S_PISO - S_TOPO, alfa('#ffffff', .4 * pul)); R(gc, e.x + 19, S_TOPO, 1, S_PISO - S_TOPO, alfa('#ffffff', .4 * pul)); const bx = e.x - 17 + ((tt * 40) % 46); if (bx < e.x + 15) R(gc, bx, S_TOPO + 3, 3, 11, 'rgba(255,255,255,.45)'); R(gc, e.x - 21, S_TOPO - 2, 42, 1, alfa(col, .6)); } }
      else if (e.k === 'online') { R(gc, e.x - 13, S_TOPO + 19, 26, 20, '#030820'); globo(gc, e.x, S_TOPO + 29, tt); for (let yy = S_TOPO + 20; yy < S_TOPO + 39; yy += 2) R(gc, e.x - 13, yy, 26, 1, 'rgba(0,0,0,.2)');
        for (let k = 0; k < 3; k++) { const q = (tt * .9 + k / 3) % 1, r = 3 + q * 10; for (let a = -2.3; a < -.8; a += .18) R(gc, Math.round(e.x + 10 + Math.cos(a) * r), Math.round(S_TOPO - 22 + Math.sin(a) * r), 1, 1, alfa(NE.ciano, .8 * (1 - q))); }
        R(gc, e.x + 10, S_TOPO - 23, 1, 1, Math.floor(tt * 3) % 2 ? NE.vermelho : '#5a1020'); }
      else if (e.k === 'tv') { const sx = e.x - 30, sy = 95; R(gc, sx, sy, 60, 34, '#0a0626');
        for (const [px, d] of [[sx + 3, 1], [sx + 50, -1]]) { R(gc, px, sy + 10, 7, 13, '#d8e0f0'); R(gc, px + 1, sy + 11, 5, 10, '#1a1440'); R(gc, px + 2, sy + 15, 1, 3, NE.ciano); R(gc, px + 1, sy + 16, 3, 1, NE.ciano); R(gc, px + 4, sy + 14, 1, 1, NE.magenta); R(gc, px + 4, sy + 17, 1, 1, NE.amarelo);
          for (let k = 0; k < 3; k++) { const q = (tt * 1.6 + k / 3) % 1; R(gc, Math.round(px + 3 + d * (5 + q * 8)), sy + 16, 1, 1, alfa(NE.ciano, 1 - q)); } }
        const gm = GAMES[((Math.floor(tt / 4) % GAMES.length) + GAMES.length) % GAMES.length]; R(gc, sx + 16, sy + 5, 28, 22, '#000'); telaDemo(gc, gm, sx + 17, sy + 6, tt, true); R(gc, sx + 16, sy + 28, 28, 2, alfa(neon(gm.color, .6), .7));
        for (let y = sy; y < sy + 34; y += 2) R(gc, sx, y, 60, 1, 'rgba(0,0,0,.16)'); }
      else if (e.k === 'loja') { // robô atendente atrás do balcão
        const x = e.x + 30, y = 136, pisca = (tt % 3.2) < .12, acena = Math.sin(tt * 3) > .3 && e === pe;
        R(gc, x - 8, y + 10, 16, 20, '#a8b0cc'); R(gc, x - 7, y + 11, 14, 1, '#ffffff'); R(gc, x - 4, y + 14, 8, 6, '#2a3050'); R(gc, x - 3, y + 15, 2, 2, NE.lima); R(gc, x + 1, y + 17, 2, 2, NE.amarelo);
        R(gc, x - 7, y, 14, 10, '#c8d0e8'); R(gc, x - 6, y + 1, 12, 8, '#101830'); if (!pisca) { R(gc, x - 4, y + 3, 2, 3, NE.ciano); R(gc, x + 2, y + 3, 2, 3, NE.ciano); } else { R(gc, x - 4, y + 5, 2, 1, NE.ciano); R(gc, x + 2, y + 5, 2, 1, NE.ciano); } R(gc, x - 2, y + 7, 4, 1, NE.ciano);
        R(gc, x, y - 4, 1, 4, '#8a90b0'); R(gc, x - 1, y - 6, 3, 2, Math.floor(tt * 2) % 2 ? NE.vermelho : '#5a1020');
        R(gc, x - 10, y + 12, 2, 10, '#a8b0cc'); if (acena) { R(gc, x + 8, y + 2, 2, 10, '#a8b0cc'); R(gc, x + 7 + Math.round(Math.sin(tt * 12)), y, 4, 3, '#c8d0e8'); } else R(gc, x + 8, y + 12, 2, 10, '#a8b0cc'); }
    }
    // garra: anda, desce, pega e volta
    const gx = salao.garra; if (vis(gx)) { const ph = tt % 7, base = gx - 14, xx = ph < 3 ? base + vaivem(ph * 9, 28) : ph < 6 ? base + vaivem(27, 28) : base + vaivem(27, 28) * (7 - ph), desce = ph < 3 ? 0 : ph < 4 ? (ph - 3) : ph < 5 ? 1 : ph < 6 ? 6 - ph : 0, cy = 130 + Math.round(desce * 22);
      R(gc, gx - 19, 128, 38, 1, '#5a5a7a'); R(gc, xx - 2, 127, 5, 2, '#9a9ab8'); R(gc, xx, 129, 1, cy - 129, '#c8c8d8'); R(gc, xx - 2, cy, 5, 2, '#c8c8d8'); const fecha = ph > 4 && ph < 6.4 ? 1 : 0; R(gc, xx - 3 + fecha, cy + 2, 1, 3, '#c8c8d8'); R(gc, xx + 3 - fecha, cy + 2, 1, 3, '#c8c8d8'); R(gc, xx, cy + 2, 1, 3, '#c8c8d8');
      if (ph > 4.2 && ph < 6.6) { R(gc, xx - 2, cy + 4, 5, 4, '#ffe94d'); R(gc, xx - 1, cy + 5, 1, 1, '#1a1020'); R(gc, xx + 1, cy + 5, 1, 1, '#1a1020'); } }
  }
  function desenhaGalinha(c, cam) {
    const gl = salao.galinha; if (!gl) return; const bx = Math.round((gl.x - cam) * 2), chao = gl.y * 2, by = chao - (gl.modo === 'foge' ? Math.round(Math.abs(Math.sin(gl.pulo)) * 6) : 0), d = gl.d;
    if (bx < -30 || bx > W + 30) return;
    const Q = (a, b, w, h, col) => R(c, bx + (d > 0 ? a : -a - w) * 2, by + b * 2, w * 2, h * 2, col);
    R(c, bx - 10, chao - 1, 20, 3, 'rgba(0,0,0,.35)');
    const bica = gl.modo === 'bica' && Math.sin(t * 14) > 0, passo = gl.vx ? Math.floor(t * (gl.modo === 'foge' ? 16 : 7)) % 2 : 0, foge = gl.modo === 'foge';
    Q(-6, -10, 2, 4, '#d8d0c0'); Q(-5, -11, 1, 2, '#2a8a4a'); Q(-7, -9, 1, 2, '#2a8a4a');
    Q(-4, -8, 8, 6, '#f4f0e0'); Q(-4, -3, 8, 1, '#d8d0c0'); Q(-2, -7, 4, 2, foge ? '#ffffff' : '#e0d8c8'); if (foge) Q(-3, -11 + passo, 4, 3, '#ffffff');
    if (bica) { Q(3, -6, 3, 3, '#f4f0e0'); Q(6, -5, 2, 1, '#ffb347'); Q(4, -7, 2, 1, '#ff3a3a'); Q(5, -6, 1, 1, '#111111'); }
    else { Q(2, -12, 3, 5, '#f4f0e0'); Q(3, -13, 2, 1, '#ff3a3a'); Q(5, -11, 2, 1, '#ffb347'); Q(4, -9, 1, 2, '#ff3a3a'); Q(4, -11, 1, 1, '#111111'); }
    Q(-1 - passo, -2, 1, 2, '#ffb347'); Q(1 + passo, -2, 1, 2, '#ffb347');
  }
  function rotulo(c, s, x, y, size, col) { c.font = `${size}px Pixel, monospace`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, Math.round(x), Math.round(y)); }

  // salão inteiro em 960x540; com hud, também o painel de baixo, os botões e os toques
  function desenhaSalao(c, hud) {
    mapa(); if (!salao.cv) montaSalao();
    const cam = Math.round(salao.cam), X = (wx) => (wx - cam) * 2, vis = (wx, m = 60) => wx - cam > -m && wx - cam < LW + m;
    g.save(); g.imageSmoothingEnabled = false; g.clearRect(0, 0, LW, LH); g.drawImage(salao.cv, cam, 0, LW, LH, 0, 0, LW, LH); g.translate(-cam, 0); animSalao(g, t, vis); g.restore();
    c.save(); c.imageSmoothingEnabled = false; c.drawImage(low, 0, 0, W, H); c.restore();
    // letreiro grande
    const mx = X(salao.meio); if (mx > -220 && mx < W + 220) { lampadas(c, mx - 166, 62, 332, 64, t); const on = Math.sin(t * 6) > -.85 || hash(Math.floor(t * 10)) > .3; txt(c, 'FLIPERAMA DA ROÇA', mx, 86, 16, on ? '#ffd0f0' : '#a06a90', 'center', '#a02a6a'); txt(c, 'SOZINHO OU EM DUPLA', mx, 110, 8, '#ffb0d8', 'center', null); }
    // nomes nos letreiros das máquinas e placas
    for (const e of EST) { if (!vis(e.x)) continue; const sx = X(e.x);
      if (e.k === 'jogo') { const gm = GAMES[e.i], m = rec(gm.id).medal; rotulo(c, CURTO[gm.id] || gm.name.split(' ')[0], sx, (S_TOPO + 8) * 2 + 1, 8, '#12062a'); if (m) medalIcon(c, sx + 26, (S_TOPO + 80) * 2, m, 1); }
      else if (e.k === 'online') rotulo(c, 'ONLINE', sx, (S_TOPO + 8) * 2 + 1, 8, '#04202a');
      else if (e.k === 'saida') rotulo(c, 'SAÍDA', sx, 205, 7, '#d8ffe4');
      else if (e.k === 'tv') txt(c, 'MODO TV', sx, 169, 8, NE.amarelo, 'center', null);
      else if (e.k === 'loja') { txt(c, 'LOJA DE FICHAS', sx, 170, 11, Math.sin(t * 5) > -.9 ? '#ffe94d' : '#a08a30', 'center', '#5a3a10');
        SHOP.slice(2, 8).forEach(([tp], k) => { const has = data.unlocked.includes(tp); hero(c, tp, X(e.x - 48 + (k % 3) * 22), (k < 3 ? 120 : 148) * 2, { scale: .38, facing: 1, frame: has ? t * .6 + k : 0, opacity: has ? 1 : .3 }); }); } }
    const gx = X(salao.garra); if (gx > -60 && gx < W + 60) rotulo(c, 'GARRA', gx, 237, 8, '#2a0626');
    // personagens e a galinha, do fundo para a frente
    const fila = [];
    for (const a of amigosDoSalao()) { const e = EST.find((x) => x.k === 'jogo' && x.i === a.i); if (!e || !vis(e.x)) continue; const pula = a.pulo < 0, dy = pula ? Math.round(Math.sin((-a.pulo / .6) * Math.PI) * 12) : 0;
      fila.push([S_AMIGO, () => { hero(c, a.tp, X(e.x + 17), S_AMIGO * 2 - dy, { facing: -1, scale: 1.3, frame: t * .7 + a.i, emotion: pula ? 'friend' : undefined }); if (pula) { const sy = S_AMIGO * 2 - 132 - dy; R(c, X(e.x + 17) - 1, sy - 6, 2, 12, NE.amarelo); R(c, X(e.x + 17) - 6, sy - 1, 12, 2, NE.amarelo); } }]); }
    if (avOf(1)) { const mov = Math.abs(salao.x - salao.face * 26 - salao.x2) > 2; fila.push([S_PE - 6, () => hero(c, avOf(1), X(salao.x2), (S_PE - 6) * 2, { scale: 1.4, facing: salao.x2 < salao.x - 2 ? 1 : salao.x2 > salao.x + 2 ? -1 : salao.face, frame: t, moving: mov })]); }
    if (salao.galinha) fila.push([salao.galinha.y, () => desenhaGalinha(c, cam)]);
    fila.push([S_PE, () => hero(c, avOf(0), X(salao.x), S_PE * 2, { scale: 1.45, facing: salao.face, frame: t, moving: Math.abs(salao.vx) > 1 })]);
    fila.sort((a, b) => a[0] - b[0]).forEach((f) => f[1]());
    // setinha piscando em cima da estação escolhida
    const pe = salao.perto; if (pe && !salao.zoom) { const sx = X(pe.x), sy = pe.topo * 2 - 18 - Math.round(Math.abs(Math.sin(t * 5)) * 6); for (let k = 0; k < 5; k++) R(c, sx - 10 + k * 2, sy + k * 2, 20 - k * 4, 2, k ? NE.amarelo : '#fff6b0'); }
    if (hud) hudSalao(c, X);
  }
  function hudSalao(c, X) {
    clicks.push({ x: 0, y: 300, w: W, h: 160, act: (mx) => { andarAte(salao.cam + mx / 2); } });
    for (const e of EST) { const sx = X(e.x); if (sx < -80 || sx > W + 80) continue; const w = e.raio ? 210 : 88, y = Math.min(e.topo * 2, 200); clicks.push({ x: sx - w / 2, y, w, h: S_PISO * 2 + 10 - y, act: () => { if (salao.perto === e) usar(e); else { andarAte(e.x); sfx('move'); } } }); }
    txt(c, '◀ ▶ ANDAR · A ENTRAR · B LOJA · ESC SAIR', 18, 16, 8, '#8ea4e8', 'left', null);
    const med = GAMES.filter((gm) => rec(gm.id).medal).length; txt(c, '◎ ' + data.fichas + ' FICHAS · ' + med + '/' + GAMES.length + ' MEDALHAS', W - 64, 16, 9, '#ffd75a', 'right', null);
    button(c, '◀', 14, 470, 62, 56, false, () => vizinha(-1)); button(c, '▶', W - 76, 470, 62, 56, false, () => vizinha(1));
    const e = salao.perto, k = salao.painel, py = 466 + Math.round((1 - k) * 12);
    if (!e) { txt(c, salao.msg ? salao.msg.s : 'Chegue perto de uma máquina e aperte A para jogar', W / 2, 498, 10, salao.msg ? '#ffe94d' : '#b9ccff', 'center', null); return; }
    if (e.k === 'jogo') {
      const gm = GAMES[e.i], r = rec(gm.id), best = r.solo[0]?.s;
      frame(c, 90, py, 780, 64, '#3a2a40', gm.color, '#3a2a2a');
      txt(c, gm.name, 110, py + 20, 13, '#ffffff', 'left'); txt(c, salao.msg ? salao.msg.s : gm.sub, 110, py + 44, 9, salao.msg ? '#ffe94d' : gm.color, 'left', null);
      txt(c, (gm.duo === 'coop' ? 'JUNTOS' : 'CONTRA') + ' · ATÉ ' + (gm.max || 2), 618, py + 20, 8, gm.color, 'right', null); txt(c, best ? 'RECORDE ' + best : 'SEM RECORDE', 618, py + 42, 8, '#c8b890', 'right', null);
      if (r.medal) medalIcon(c, 642, py + 38, r.medal, 1.4);
      button(c, 'A · JOGAR', 668, py + 8, 188, 48, true, () => usar(e));
      return;
    }
    const info = { saida: ['SAÍDA', from === 'title' ? 'Volta para o menu inicial.' : 'Volta para a aventura do jeito que você deixou.', 'A · SAIR', NE.lima],
      tv: ['MODO TV', net ? 'Saia da sala online para usar o MODO TV.' : 'A TV mostra o jogo e cada celular vira um controle. Até 4.', 'A · ABRIR', NE.amarelo],
      online: ['FLIPERAMA ONLINE', tv ? 'Feche o MODO TV para jogar online.' : net ? 'Sala ' + (net.code || '') + ' aberta: veja quem está nela.' : 'Dupla pela internet, cada um no seu aparelho.', 'A · ABRIR', NE.ciano],
      loja: ['LOJA DE FICHAS', '◎ ' + data.fichas + ' fichas · libere a turma para jogar aqui no salão.', 'A · ABRIR', NE.amarelo] }[e.k];
    frame(c, 90, py, 780, 64, '#3a2a40', info[3], '#3a2a2a');
    txt(c, info[0], 110, py + 20, 13, '#ffffff', 'left'); txt(c, salao.msg ? salao.msg.s : info[1], 110, py + 44, 9, salao.msg ? '#ffe94d' : info[3], 'left', null);
    button(c, info[2], 668, py + 8, 188, 48, true, () => usar(e));
  }
  function quadroSalao() { if (!quadroCv) { quadroCv = document.createElement('canvas'); quadroCv.width = W; quadroCv.height = H; } const q = quadroCv.getContext('2d'); q.imageSmoothingEnabled = false; return { cv: quadroCv, c: q }; }
  // mergulho na tela da máquina ao abrir um jogo
  function desenhaZoom(c) {
    const q = quadroSalao(); q.c.clearRect(0, 0, W, H); desenhaSalao(q.c, false);
    const z = salao.zoom, k = Math.min(1, z.t / .5), ee = k * k * (3 - 2 * k), cam = Math.round(salao.cam), fx = (z.e.x - cam) * 2, fy = (S_TOPO + 29) * 2, zm = Math.exp(Math.log(16) * ee), sw = W / zm, sh = H / zm;
    const sx = clamp(W / 2 + (fx - W / 2) * ee - sw / 2, 0, W - sw), sy = clamp(H / 2 + (fy - H / 2) * ee - sh / 2, 0, H - sh);
    c.save(); c.imageSmoothingEnabled = false; c.drawImage(q.cv, sx, sy, sw, sh, 0, 0, W, H); c.restore();
    if (k > .65) R(c, 0, 0, W, H, alfa('#e8f6ff', Math.min(.9, (k - .65) / .35 * .9)));
  }
  function drawScreens(c) {
    clicks = [];
    if (screen === 'online') { drawOnline(c); return; }
    if (screen === 'tv') { drawTV(c); return; }
    if (screen === 'guestwait') { fundoMenu(c); frame(c, 230, 150, 500, 220, '#102030', '#7ad1ff', '#2a4a6a'); txt(c, 'SALA ' + (net?.code || ''), W / 2, 190, 16, '#d8f0ff'); const gm = GAMES.find((g2) => g2.id === net?.snap?.g); txt(c, 'O anfitrião está escolhendo o jogo…', W / 2, 240, 12, '#fff'); if (gm) { txt(c, gm.name, W / 2, 284, 14, gm.color); } txt(c, 'Esc: sair da sala', W / 2, 340, 9, '#8a8aa8', 'center', null); return; }
    if (screen === 'menu') {
      if (salao.zoom) desenhaZoom(c); else desenhaSalao(c, true);
    } else if (screen === 'loja') {
      fundoMenu(c); frame(c, 250, 14, 460, 60, '#2a1030', '#ffd75a', '#6a4a2a'); txt(c, 'LOJA DE FICHAS', W / 2, 38, 20, '#fff3a0'); txt(c, 'personagens para jogar no fliperama', W / 2, 60, 9, '#e8d8b0', 'center', null);
      txt(c, '◎ ' + data.fichas + ' FICHAS', W - 70, 30, 12, '#ffd75a', 'right');
      SHOP.forEach(([type, price], i) => { const col = i % 7, row = Math.floor(i / 7), x = 34 + col * 130, y = 92 + row * 186, on = i === shopSel, has = data.unlocked.includes(type), tag = data.avatar[0] === type ? 'P1' : data.avatar[1] === type ? 'P2' : '';
        frame(c, x, y, 118, 174, on ? '#3a2a40' : '#241a20', on ? '#fff3a0' : has ? '#8ad070' : '#6a6a7a', '#3a2a2a');
        c.save(); c.beginPath(); c.rect(x + 6, y + 6, 106, 162); c.clip(); if (!has) c.globalAlpha = .35; hero(c, type, x + 59, y + 118, { scale: 1, frame: on ? t : 0, moving: on }); c.restore();
        txt(c, AV_NAMES[type], x + 59, y + 140, 9, '#fff'); txt(c, has ? (tag || 'LIBERADO') : '◎ ' + price, x + 59, y + 158, 9, tag ? PLAYER_COL[tag === 'P1' ? 0 : 1] : has ? '#8ad070' : '#ffd75a', 'center', null);
        clicks.push({ x, y, w: 118, h: 174, act: () => { shopSel = i; sfx('move'); } }); });
      const [type] = SHOP[shopSel], has = data.unlocked.includes(type);
      button(c, has ? 'P1 (A)' : 'COMPRAR (A)', 300, 470, 170, 52, false, () => shopAct(0)); button(c, 'P2 (B)', 490, 470, 150, 52, false, () => shopAct(1)); button(c, 'VOLTAR', 24, 470, 130, 52, false, () => { screen = 'menu'; sfx('menu'); });
      if (shopMsg) { shopMsg.t -= 1 / 60; txt(c, shopMsg.s, W / 2, 452, 12, '#fff3a0'); if (shopMsg.t <= 0) shopMsg = null; }
    } else if (screen === 'mode') {
      const gm = GAMES[sel], r = rec(gm.id);
      fundoMenu(c); frame(c, 30, 20, 900, 500, '#2a2018', gm.color, '#3a2a2a');
      telinha(c, 58, 48, 96, 72, gm.color, true); gameIcon(c, gm, 76, 60);
      txt(c, gm.name, 172, 70, 22, '#fff', 'left'); txt(c, gm.sub, 172, 100, 11, gm.color, 'left', null);
      txt(c, 'COMO JOGAR', 60, 150, 13, '#ffd75a', 'left'); (modeSel ? gm.rulesDuo : gm.rules).forEach((l, i) => txt(c, '• ' + l, 60, 180 + i * 26, 10, '#f0e0c0', 'left', null));
      txt(c, 'CONTROLES', 60, 270, 13, '#ffd75a', 'left');
      const ctrl = modeSel ? ['P1: WASD + J (A) / K (B)', 'P2: setas + Enter (A) / Shift direito (B)', 'Controles e toque também funcionam'] : ['Setas ou WASD · A: J, Espaço ou Enter · B: K', 'Controle (gamepad) e toque também funcionam'];
      gm.controls.concat(ctrl).forEach((l, i) => txt(c, l, 60, 298 + i * 22, 10, '#d8c8a8', 'left', null));
      // ranking
      frame(c, 600, 140, 300, 230, '#1e1612', '#a08060', '#3a2a2a'); txt(c, 'RANKING ' + (modeSel ? (gm.duo === 'coop' ? 'DUPLA' : 'VITÓRIAS') : 'SOZINHO'), 750, 166, 11, '#ffd75a');
      if (modeSel && gm.duo === 'versus') { txt(c, PLAYER_NAME[0] + '  ' + r.wins[0], 750, 220, 14, PLAYER_COL[0]); txt(c, PLAYER_NAME[1] + '  ' + r.wins[1], 750, 256, 14, PLAYER_COL[1]); }
      else { const list = r[modeSel ? 'duo' : 'solo']; if (!list.length) txt(c, 'Ninguém ainda. Seja o primeiro!', 750, 250, 9, '#a89878', 'center', null); list.forEach((e, i) => { txt(c, (i + 1) + '. ' + e.n, 640, 200 + i * 30, 13, i ? '#e8d8b0' : '#ffd75a', 'left'); txt(c, String(e.s), 870, 200 + i * 30, 13, i ? '#e8d8b0' : '#ffd75a', 'right'); }); }
      if (!modeSel) { txt(c, 'MEDALHAS: ' + gm.medals.join(' / '), 750, 352, 9, '#c8b890', 'center', null); }
      if (tv) { const n = tv.count(), k = n >= 2 ? Math.min(n, gm.max || 2) : 1; button(c, 'JOGAR NA TV · ' + k + (k > 1 ? ' JOGADORES' : ' JOGADOR') + ' (A)', 260, 410, 440, 56, true, () => startGame(gm, n >= 2 ? 'duo' : 'solo')); button(c, 'VOLTAR', 60, 410, 140, 56, false, () => { screen = 'menu'; }); if (n > (gm.max || 2)) txt(c, 'Este jogo é para até ' + (gm.max || 2) + ' jogadores: jogam P1' + (gm.max > 2 ? ' a P' + gm.max : ' e P2') + '.', W / 2, 482, 9, '#ffb347', 'center', null); }
      else if (net && net.live) { button(c, net.peerOnline ? 'JOGAR ONLINE (A)' : 'ESPERANDO O AMIGO…', 300, 410, 390, 56, true, () => { if (net.peerOnline) startGame(gm, 'duo'); }); button(c, 'VOLTAR', 60, 410, 140, 56, false, () => { screen = 'menu'; }); }
      else { button(c, 'SOZINHO', 300, 410, 170, 56, modeSel === 0, () => { if (modeSel === 0) startGame(gm, 'solo'); else { modeSel = 0; sfx('move'); } });
      button(c, gm.duo === 'coop' ? 'DUPLA JUNTOS' : 'DUPLA CONTRA', 490, 410, 200, 56, modeSel === 1, () => { if (modeSel === 1) startGame(gm, 'duo'); else { modeSel = 1; sfx('move'); } });
      button(c, 'VOLTAR', 60, 410, 140, 56, false, () => { screen = 'menu'; sfx('menu'); }); }
      txt(c, 'Escolha com as setas e aperte A para começar', W / 2, 490, 9, '#8a7a6a', 'center', null);
      if (salao.flash > 0) R(c, 0, 0, W, H, alfa('#e8f6ff', salao.flash / .35 * .85));
    } else if (screen === 'over') {
      const res = st.ended, sm = st.summary;
      c.fillStyle = 'rgba(5,3,15,.8)'; c.fillRect(0, 0, W, H); frame(c, 180, 40, 600, 460, '#2a2018', game.color, '#3a2a2a');
      const versus = st.mode === 'duo' && game.duo === 'versus';
      txt(c, versus ? 'FIM DE JOGO' : res.win === false ? 'NÃO FOI DESSA VEZ' : 'FIM DE JOGO', W / 2, 84, 24, '#fff');
      txt(c, res.text || '', W / 2, 120, 11, '#e8d8b0', 'center', null);
      if (versus) { if (res.winner !== null && res.winner !== undefined) hero(c, PLAYER_TYPES[res.winner], W / 2, 260, { scale: 1.6, emotion: 'friend', frame: t }); txt(c, res.winner === null || res.winner === undefined ? 'EMPATE' : PLAYER_NAME[res.winner] + ' VENCEU!', W / 2, 296, 20, res.winner === null || res.winner === undefined ? '#fff' : PLAYER_COL[res.winner]); }
      else { txt(c, String(res.score), W / 2, 180, 40, '#ffd75a'); txt(c, 'PONTOS', W / 2, 214, 11, '#c8b890', 'center', null); if (sm.medal) { medalIcon(c, W / 2, 262, sm.medal, 3); txt(c, 'MEDALHA DE ' + MEDALS[sm.medal] + (sm.newMedal ? ' · NOVA!' : ''), W / 2, 306, 12, MEDAL_COL[sm.medal]); } }
      txt(c, '+' + sm.fichas + ' FICHAS  (TOTAL ' + data.fichas + ')', W / 2, 336, 12, '#ffd75a');
      if (initials) { txt(c, 'NOVO RECORDE! SUAS INICIAIS:', W / 2, 372, 11, '#fff'); initials.s.forEach((ch, i) => { const x = W / 2 - 60 + i * 60; frame(c, x - 22, 388, 44, 54, i === initials.i ? '#4a3a20' : '#1e1612', i === initials.i ? '#fff3a0' : '#a08060', '#3a2a2a'); txt(c, ch, x, 416, 22, '#fff'); clicks.push({ x: x - 22, y: 388, w: 44, h: 54, act: () => { if (initials.i === i) { initials.s[i] = LETTERS[(LETTERS.indexOf(ch) + 1) % LETTERS.length]; } else initials.i = i; sfx('move'); } }); });
        button(c, 'OK', W / 2 + 120, 392, 80, 46, false, saveInitials); txt(c, 'Cima/baixo troca a letra · A confirma', W / 2, 466, 9, '#8a7a6a', 'center', null); }
      else if (net && net.role === 'guest') txt(c, 'O anfitrião escolhe o próximo jogo…', W / 2, 420, 12, '#e8d8b0');
      else { button(c, 'DE NOVO', 300, 400, 170, 56, overSel === 0, () => startGame(game, st.mode)); button(c, 'MENU', 490, 400, 170, 56, overSel === 1, () => { screen = 'menu'; sfx('menu'); }); }
    }
  }
  function drawPlay(c) {
    const sh = st.shake > 0 ? Math.round((Math.random() - .5) * 8 / 2) * 2 : 0;
    g.save(); g.imageSmoothingEnabled = false; g.clearRect(0, 0, LW, LH); game.drawLow(g, st); FX.draw(g, st); g.restore();
    c.save(); c.imageSmoothingEnabled = false; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.drawImage(low, sh, sh, W, H);
    game.drawMain(c, st);
    for (const q of st.pop) { const sz = (q.g ? 20 : 14) + (q.t < .08 ? 6 : 0); txt(c, q.s, q.x * 2, q.y * 2 - q.t * 40, sz, q.cor || '#fff3a0'); }
    if (st.flash) R(c, 0, 0, W, H, alfa(st.flash.c, st.flash.a * (1 - st.flash.t / .25)));
    if (st.banner) txt(c, st.banner.s, W / 2, 200, 30, '#fff3a0');
    if (screen === 'count') { c.fillStyle = 'rgba(5,3,15,.58)'; c.fillRect(0, 0, W, H); const n = Math.ceil(cd); txt(c, n > 0 ? String(n) : 'VAI!', W / 2, 220, 64, '#ffd75a');
      frame(c, 250, 300, 460, 120, '#2a2018', game.color, '#3a2a2a'); txt(c, game.name, W / 2, 326, 13, '#fff'); game.controls.forEach((l, i) => txt(c, l, W / 2, 354 + i * 22, 11, '#e8d8b0', 'center', null)); if (st.mode === 'duo') txt(c, 'P1: WASD + J/K   ·   P2: setas + Enter/Shift', W / 2, 400, 9, '#c8b890', 'center', null); }
    if (st.ended && screen === 'play') { txt(c, st.mode === 'duo' && game.duo === 'versus' ? 'FIM!' : 'FIM DE JOGO', W / 2, 250, 40, '#fff3a0'); }
    c.restore();
    clicks = [];
    if (paused) { c.fillStyle = 'rgba(5,3,15,.74)'; c.fillRect(0, 0, W, H); frame(c, 330, 160, 300, 220, '#2a2018', '#e8c27a'); txt(c, 'PAUSA', W / 2, 200, 22, '#fff'); button(c, 'CONTINUAR', 380, 230, 200, 50, pauseSel === 0, () => { paused = false; }); button(c, 'SAIR DO JOGO', 380, 296, 200, 50, pauseSel === 1, () => { paused = false; screen = 'menu'; }); }
  }
  function loop(now) {
    if (!open) return;
    const dt = clamp((now - last) / 1000 || 0, 0, .05); last = now; t += dt; // o carimbo do quadro pode vir um pouco antes de performance.now()
    pollInput(); if (veu && !veu.mostrou) for (const q of P) { q.ap = q.bp = false; q.dirs = []; }
    if (net && net.role === 'guest' && net.live) guestTick(); else { const away = net && net.role === 'host' && net.live && !peerLive() && (screen === 'play' || screen === 'count'); updateScreens(paused || away ? 0 : dt); if (net && net.role === 'host') hostTick(now); }
    ctx.save(); ctx.imageSmoothingEnabled = false;
    if (screen === 'play' || screen === 'count') drawPlay(ctx); else { if (st && screen === 'over') drawPlay(ctx); drawScreens(ctx); }
    if (net) drawNetBar(ctx);
    crt(ctx);
    if (tv) { tvSync(); if (screen !== 'tv' && tv.code) { ctx.save(); ctx.fillStyle = 'rgba(10,14,24,.7)'; ctx.fillRect(W - 230, H - 22, 226, 20); txt(ctx, 'TV · SALA ' + tv.code + ' · ' + tv.phones.length + ' CELULAR' + (tv.phones.length === 1 ? '' : 'ES'), W - 117, H - 12, 9, '#ffd75a', 'center', null); ctx.restore(); } }
    ctx.restore();
    if (touchUI) touchUI.dataset.mode = tv ? 'menu' : (screen === 'play' || screen === 'count') && !paused ? (solo || net ? 'solo' : 'duo') : 'menu';
    raf = requestAnimationFrame(loop);
  }

  /* ---------------- janela, teclado e toque ---------------- */
  function build() {
    if (root) return;
    root = document.createElement('div'); root.id = 'fliperama'; root.className = 'fliperama'; root.hidden = true; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Fliperama da Roça');
    cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.className = 'fliperama-canvas'; cv.tabIndex = 0; cv.setAttribute('aria-label', 'Fliperama da Roça: use as setas e A para escolher');
    low = document.createElement('canvas'); low.width = LW; low.height = LH; g = low.getContext('2d'); ctx = cv.getContext('2d');
    const close = document.createElement('button'); close.className = 'fliperama-close'; close.type = 'button'; close.textContent = '✕'; close.setAttribute('aria-label', 'Voltar'); close.addEventListener('click', back);
    touchUI = document.createElement('div'); touchUI.className = 'fliperama-touch'; touchUI.dataset.mode = 'menu';
    const pad = (i, side) => { const box = document.createElement('div'); box.className = 'fp-pad fp-' + side + ' fp-p' + (i + 1);
      const dirs = [['u', 0, -1, '▲'], ['l', -1, 0, '◀'], ['r', 1, 0, '▶'], ['d', 0, 1, '▼']], dp = document.createElement('div'); dp.className = 'fp-dpad';
      for (const [n, x, y, s] of dirs) { const b = document.createElement('button'); b.type = 'button'; b.className = 'fp-dir fp-' + n; b.textContent = s; bindHold(b, (on) => { if (x) { touch[i].x = on ? x : (touch[i].x === x ? 0 : touch[i].x); if (on) touch[i].lx = x; } if (y) { touch[i].y = on ? y : (touch[i].y === y ? 0 : touch[i].y); if (on) touch[i].ly = y; } }); dp.append(b); }
      const ab = document.createElement('div'); ab.className = 'fp-ab'; for (const n of ['a', 'b']) { const b = document.createElement('button'); b.type = 'button'; b.className = 'fp-btn fp-' + n; b.textContent = n.toUpperCase(); b.setAttribute('aria-label', 'Botão ' + n.toUpperCase()); bindHold(b, (on) => { touch[i][n] = on; if (on) touch[i]['l' + n] = true; }); ab.append(b); }
      const dois = document.createElement('button'); dois.type = 'button'; dois.className = 'fp-btn fp-ab2'; dois.textContent = 'A+B'; dois.setAttribute('aria-label', 'A e B juntos'); bindHold(dois, (on) => { touch[i].a = touch[i].b = on; if (on) touch[i].la = touch[i].lb = true; }); ab.append(dois);
      if (side === 'left') box.append(dp, ab); else box.append(ab, dp); return box; };
    touchUI.append(pad(0, 'left'), pad(1, 'right'));
    root.append(cv, touchUI, close);
    (document.getElementById('gameShell') || document.body).append(root);
    const ponto = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * LW, y: (e.clientY - r.top) / r.height * LH }; };
    const arrastaOk = () => screen === 'play' && !paused && st && !st.ended && game?.arrasta && !(net && net.role === 'guest');
    cv.addEventListener('pointermove', (e) => { const k = dedos.findIndex((d) => d && d.id === e.pointerId); if (k >= 0 && arrastaOk()) { const q = ponto(e); dedos[k].x = q.x; dedos[k].y = q.y; st.dedo = dedos.map((d) => (d ? { x: d.x, y: d.y } : null)); } });
    const solta = (e) => { const k = dedos.findIndex((d) => d && d.id === e.pointerId); if (k >= 0) { dedos[k] = null; if (st) st.dedo = dedos.map((d) => (d ? { x: d.x, y: d.y } : null)); } };
    cv.addEventListener('pointerup', solta); cv.addEventListener('pointercancel', solta);
    cv.addEventListener('pointerdown', (e) => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
      if (arrastaOk()) { e.preventDefault(); const q = ponto(e), k = st.mode === 'duo' && !net && q.x > LW / 2 ? 1 : 0; dedos[k] = { id: e.pointerId, x: q.x, y: q.y }; try { cv.setPointerCapture(e.pointerId); } catch (x2) {} st.dedo = dedos.map((d) => (d ? { x: d.x, y: d.y } : null)); if (game.arrasta.a) touch[k].la = true; return; }
      if (screen === 'play' && !paused && !st?.ended && game?.tap) { e.preventDefault(); game.tap(st, x / 2, y / 2); return; } for (const k of clicks.slice().reverse()) if (x >= k.x && x <= k.x + k.w && y >= k.y && y <= k.y + k.h) { e.preventDefault(); k.act(x, y); return; } });
    window.addEventListener('keydown', (e) => { if (!open || e.target?.tagName === 'INPUT') return; if (e.code === 'Escape' || e.code === 'Backspace') { e.preventDefault(); back(); } else if (e.code === 'KeyP' && (screen === 'play' || screen === 'count')) back(); keys[e.code] = true; if (!e.repeat) latch.add(e.code); if (e.code === 'KeyO' && screen === 'menu' && !net && !tv && !e.repeat) openOnline(); if (e.code === 'KeyT' && screen === 'menu' && !net && !e.repeat) openTV(); if (e.code.startsWith('Arrow') || e.code === 'Space' || e.code === 'Enter') e.preventDefault(); e.stopImmediatePropagation(); }, true);
    window.addEventListener('keyup', (e) => { keys[e.code] = false; if (open) e.stopImmediatePropagation(); }, true);
    window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
  }
  function bindHold(b, fn) {
    const on = (e) => { e.preventDefault(); b.classList.add('on'); fn(true); try { b.setPointerCapture(e.pointerId); } catch (x) {} };
    const off = (e) => { b.classList.remove('on'); fn(false); };
    b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('lostpointercapture', off);
  }
  function openUp(id, opts = {}) {
    build(); if (open) return;
    from = opts.from || null; muted = window.Game?.soundOn ? !window.Game.soundOn() && from !== 'title' : false;
    open = true; root.hidden = false; screen = 'menu'; paused = false; modeSel = 0; const i = GAMES.findIndex((x) => x.id === id); if (i >= 0) { sel = i; screen = 'mode'; } posicionaSalao(i);
    for (const k in keys) keys[k] = false; touch.forEach((x) => Object.assign(x, { x: 0, y: 0, a: false, b: false }));
    window.dispatchEvent(new CustomEvent('controls-capture', { detail: { active: true } }));
    document.getElementById('gameShell')?.classList.add('is-fliperama');
    last = performance.now(); raf = requestAnimationFrame(loop); setTimeout(() => cv.focus(), 30);
    if (i < 0 && from !== 'tv' && !opts.semTransicao) abreVeu();
  }
  /* ---------------- entrada: a tela vira pixels de cima para baixo ----------------
     Um canvas de baixa resolução por cima de tudo. Na ida, cada pixel acende numa cor neon e escurece, linha
     por linha, até cobrir o jogo; na volta, eles acendem de novo e somem de cima para baixo, revelando o salão.
     Cada pixel tem uma cor só (sem piscar). Só roda ao abrir o salão (não no modo TV nem ao abrir um jogo direto). */
  let veu = null, dedos = [null, null];
  const VEU_PAL = ['#ff3df0', '#3df5ff', '#ffe94d', '#9a5cff', '#7dff6a', '#ff9a3d'];
  function abreVeu() {
    fechaVeu(); const pai = root.parentNode || document.body, bw = pai.clientWidth || innerWidth, bh = pai.clientHeight || innerHeight, lado = Math.max(10, Math.round(Math.min(bw, bh) / 24));
    const c2 = document.createElement('canvas'); c2.className = 'fliperama-veu'; c2.width = Math.ceil(bw / lado); c2.height = Math.ceil(bh / lado); c2.setAttribute('aria-hidden', 'true'); pai.append(c2);
    veu = { cv: c2, g: c2.getContext('2d'), t0: performance.now(), mostrou: false }; root.hidden = true; sfx('abertura');
    const passo = (agora) => { if (!veu || veu.cv !== c2) return; const tt = Math.max(0, (agora - veu.t0) / 1000); desenhaVeu(veu, tt);
      if (tt >= .8 && !veu.mostrou) { veu.mostrou = true; if (open) { root.hidden = false; setTimeout(() => cv.focus(), 0); } }
      if (tt > 1.62) { fechaVeu(); return; } veu.raf = requestAnimationFrame(passo); };
    veu.raf = requestAnimationFrame(passo);
  }
  function fechaVeu() { if (!veu) return; cancelAnimationFrame(veu.raf); veu.cv.remove(); const v = veu; veu = null; if (!v.mostrou && open) root.hidden = false; }
  function desenhaVeu(v, tt) {
    const g2 = v.g, cols = v.cv.width, rows = v.cv.height; g2.clearRect(0, 0, cols, rows);
    for (let y = 0; y < rows; y++) { const fy = y / Math.max(1, rows - 1); for (let x = 0; x < cols; x++) { const h = hash(x * 7.3 + y * 13.1), ida = fy * .52 + h * .14, volta = .82 + fy * .52 + h * .14; let cor;
      if (tt < ida || tt >= volta) continue;                                 // fora da onda: aparece o que está atrás
      if (tt < ida + .14) cor = VEU_PAL[Math.floor(h * 60) % 6];              // o pixel acende numa cor neon...
      else if (tt < volta - .12) cor = (x + y) % 2 ? '#07041a' : '#120a34';  // ...e vira o fundo escuro do fliperama
      else cor = VEU_PAL[Math.floor(h * 97) % 6];                             // acende de novo antes de sumir
      g2.fillStyle = cor; g2.fillRect(x, y, 1, 1); } }
  }
  function close() {
    if (!open) return; closeTV(); open = false; fechaVeu(); root.hidden = true; cancelAnimationFrame(raf);
    for (const k in keys) keys[k] = false;
    window.dispatchEvent(new CustomEvent('controls-capture', { detail: { active: false } }));
    document.getElementById('gameShell')?.classList.remove('is-fliperama');
    updateInventory();
    document.getElementById('gameCanvas')?.focus?.();
  }

  /* ---------------- máquinas de fliperama nos mapas ---------------- */
  // posições em pixels do mundo (perto de lugares de lazer de cada fase)
  const CABINETS = { 0: [2290], 1: [3020], 4: [2230], 5: [1180], 9: [1390], 3: [760], 7: [1060] };
  function near(scene, x) { return (CABINETS[scene] || []).some((cx) => Math.abs(cx - x) < 46); }
  function drawCabinet(c, x, y, tm) {
    const P2 = (a, b, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x + a), Math.round(y + b), w, h); };
    P2(-22, -2, 44, 4, 'rgba(18,30,52,.35)');
    P2(-18, -92, 36, 92, '#2a1a3a'); P2(-16, -90, 32, 88, '#5a2a6a'); P2(-18, -100, 36, 12, '#1a1020'); P2(-16, -98, 32, 8, Math.sin(tm * 5) > -.6 ? '#ff6ab0' : '#a03a70');
    c.fillStyle = '#fff'; c.font = '6px Pixel, monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('FLIPER', x, y - 94);
    P2(-14, -84, 28, 24, '#0a0a14'); P2(-12, -82, 24, 20, ['#1a3a5a', '#3a1a5a', '#1a5a3a'][Math.floor(tm * 1.5) % 3]);
    for (let i = 0; i < 4; i++) P2(-10 + ((tm * 18 + i * 7) % 20), -78 + (i * 5) % 14, 2, 2, ['#ffd75a', '#7ad1ff', '#ff8fb0', '#7af07a'][i]);
    P2(-18, -58, 36, 10, '#3a1a4a'); P2(-10, -56, 4, 4, '#e84a3a'); P2(4, -56, 4, 4, '#4ae84a'); P2(10, -55, 3, 3, '#e8e84a'); P2(-8, -60, 2, 4, '#c8c8c8');
    P2(-12, -44, 24, 30, '#4a2058'); P2(-6, -36, 12, 4, '#ffd75a'); P2(-4, -30, 8, 2, '#1a1020');
  }
  // estante de troféus na roça: um troféu por minigame, na cor da melhor medalha conquistada
  function drawTrophies(c, x, y) {
    const P2 = (a, b, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x + a), Math.round(y + b), w, h); };
    P2(-4, -2, 92, 4, 'rgba(18,30,52,.35)'); P2(0, -60, 84, 60, '#6a4a2a'); P2(2, -58, 80, 56, '#8a6a3a'); P2(0, -32, 84, 3, '#5a3a22'); P2(0, -62, 84, 4, '#5a3a22');
    GAMES.slice(0, 10).forEach((gm, i) => { const m = rec(gm.id).medal, tx = 6 + (i % 5) * 16, ty = i < 5 ? -34 : -6, col = m ? MEDAL_COL[m] : 'rgba(40,30,20,.45)';
      P2(tx + 2, ty - 18, 10, 8, col); P2(tx + 5, ty - 10, 4, 5, col); P2(tx + 3, ty - 5, 8, 3, col); if (m) P2(tx + 3, ty - 17, 2, 4, 'rgba(255,255,255,.6)'); });
  }
  function drawWorld(c, o) {
    if (o.arena || o.room) return; const list = CABINETS[o.scene]; if (!list) return;
    for (const x of list) { if (x - o.camera < -60 || x - o.camera > 1020) continue; drawCabinet(c, x, 440, o.time || 0); if (o.scene === 0) drawTrophies(c, x + 60, 440); }
  }

  /* ---------------- entradas: menu inicial, pausa e inventário ---------------- */
  function addEntries() {
    const entries = document.querySelector('#startScreen .ranch-mode-entries');
    if (entries && !entries.querySelector('[data-open-tv]')) { const b = document.createElement('button'); b.type = 'button'; b.dataset.openTv = '1'; b.innerHTML = '<b>📺 MODO TV</b><small>a TV mostra · o celular é o controle · até 4</small>'; b.addEventListener('click', () => { openUp(null, { from: 'title' }); openTV(); }); entries.append(b); if (window.DAROCA_TV) entries.prepend(b); }
    if (entries && !entries.querySelector('[data-open-fliperama]')) { const b = document.createElement('button'); b.type = 'button'; b.dataset.openFliperama = '1'; b.innerHTML = '<b>🕹 FLIPERAMA</b><small>10 minigames · sozinho ou em dupla</small>'; b.addEventListener('click', () => openUp(null, { from: 'title' })); entries.append(b); }
    const modal = document.querySelector('#pauseScreen .game-modal');
    if (modal && !modal.querySelector('[data-open-fliperama]')) { const b = document.createElement('button'); b.type = 'button'; b.className = 'text-button'; b.dataset.openFliperama = '1'; b.textContent = 'Fliperama da Roça'; b.addEventListener('click', () => openUp(null, { from: 'pause' })); modal.append(b); }
    updateInventory();
  }
  function updateInventory() {
    const panel = document.getElementById('hudInvPanel'); if (!panel) return;
    let row = panel.querySelector('.hud-fliperama');
    if (!row) { row = document.createElement('div'); row.className = 'hud-row hud-fliperama'; const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'hud-fliperama-btn'; btn.textContent = 'JOGAR'; btn.addEventListener('click', () => openUp(null, { from: 'inventory' })); row.innerHTML = '<span>🕹 FLIPERAMA</span><b class="hud-fp-count"></b>'; row.append(btn); panel.append(row); }
    const medals = GAMES.map((gm) => rec(gm.id).medal).filter(Boolean), gold = medals.filter((m) => m === 3).length;
    row.querySelector('.hud-fp-count').textContent = data.fichas + ' fichas · ' + medals.length + '/' + GAMES.length + ' medalhas' + (gold ? ' (' + gold + ' ouro)' : '');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addEntries); else addEntries();
  setTimeout(addEntries, 1500);

  window.Fliperama = Object.freeze({
    current: () => (open && game && (screen === 'play' || screen === 'count' || screen === 'over') ? game.id : null),
    open: openUp, openTV: () => { openUp(null, { from: 'tv' }); openTV(); }, close, isOpen: () => open, near, drawWorld, games: () => GAMES.map((gm) => ({ id: gm.id, name: gm.name, duo: gm.duo })),
    stats: () => JSON.parse(JSON.stringify(data)), register: (gm) => { if (gm && gm.id && !GAMES.some((x) => x.id === gm.id)) GAMES.push(gm); },
    debug: () => ({ screen, sel, st, game, P, net, tv, salao: { x: salao.x, cam: salao.cam, perto: salao.perto && salao.perto.k, est: EST.map((e) => ({ k: e.k, i: e.i, x: e.x })) } })
  });
})();
