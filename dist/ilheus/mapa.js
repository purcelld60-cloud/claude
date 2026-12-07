/* Capítulo 3 · Ilhéus — o MAPA GIGANTE da cidade (pixel art por código).
   Itabuna lá no oeste, a BR-415, o Rio Cachoeira, a baía do Pontal, o Centro na península, o Porto do Malhado
   ao norte, as praias do sul até Olivença. Cada cenário é um ponto; os visitados viram viagem rápida.
   O mapa também mostra a mancha da Firma (fica mais vermelha com a história) e as fotos do mascote. */
(() => {
  'use strict';
  if (window.IlheusMapa) return;
  const W = 960, H = 540, TAU = Math.PI * 2;
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const R = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h)); };
  const px = (c, s, x, y, col, o) => window.CampanhaCamadas?.kit?.pxText?.(c, s, x, y, col, o);
  // posições no mapa (tela 960x540)
  const NOS = {
    63: [70, 250, 'CASA DA ROCA'], 64: [120, 300, 'RODOVIARIA ITABUNA'], 89: [250, 300, 'BR-415'], 62: [210, 170, 'FAZENDA DE CACAU'], 79: [300, 130, 'CABRUCA'], 76: [410, 80, 'LAGOA ENCANTADA'],
    77: [380, 300, 'RIO CACHOEIRA'], 78: [470, 350, 'MANGUEZAL'], 65: [520, 250, 'RODOVIARIA ILHEUS'], 71: [690, 95, 'PORTO DO MALHADO'], 72: [640, 120, 'ARMAZEM'], 73: [740, 160, 'FAROL'],
    60: [720, 230, 'ORLA'], 61: [655, 255, 'CENTRO HISTORICO'], 69: [625, 225, 'RUA JORGE AMADO'], 70: [590, 270, 'MERCADO'], 68: [680, 275, 'BAR VESUBIO'], 83: [640, 290, 'PALACIO PARANAGUA'],
    82: [705, 300, 'CASSINO'], 66: [600, 320, 'PRAIA DO CRISTO'], 67: [620, 350, 'PONTE JORGE AMADO'], 80: [560, 395, 'VILA DE PESCADORES'], 81: [650, 410, 'AEROPORTO'], 85: [540, 330, 'FABRICA ABANDONADA'],
    86: [545, 345, 'LABORATORIO'], 74: [720, 440, 'PRAIA DOS MILIONARIOS'], 84: [820, 380, 'IATE DO PATRAO'], 75: [700, 505, 'OLIVENCA'], 87: [680, 320, 'TORRE CACAU DOURADO'], 88: [600, 440, 'CEMITERIO DA VITORIA']
  };
  // terreno em ladrilhos de pixel (6x6): mar, arrebentação, areia, mata, cabruca, morro, rio, lagoa, mangue, estrada, cidade
  const T = 6, costa = [[0, 700], [60, 700], [110, 720], [150, 760], [190, 770], [215, 745], [260, 735], [300, 715], [320, 690], [330, 640], [340, 610], [360, 660], [380, 700], [420, 740], [470, 760], [540, 740]];
  const costaX = (y) => { for (let i = 1; i < costa.length; i++) if (y <= costa[i][0]) { const [y0, x0] = costa[i - 1], [y1, x1] = costa[i], k = (y - y0) / (y1 - y0); return x0 + (x1 - x0) * k; } return 740; };
  const bez = (p, k) => { const u = 1 - k; return [u * u * u * p[0][0] + 3 * u * u * k * p[1][0] + 3 * u * k * k * p[2][0] + k * k * k * p[3][0], u * u * u * p[0][1] + 3 * u * u * k * p[1][1] + 3 * u * k * k * p[2][1] + k * k * k * p[3][1]]; };
  const RIO = []; for (const seg of [[[0, 330], [180, 280], [300, 360], [420, 320]], [[420, 320], [500, 300], [560, 340], [640, 335]]]) for (let i = 0; i <= 40; i++) RIO.push(bez(seg, i / 40));
  const ESTRADA = [[70, 250], [120, 300], [300, 290], [520, 250], [560, 260], [600, 255]];
  const dSeg = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], k = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - a[0] - dx * k, y - a[1] - dy * k); };
  const ruido = (x, y) => { const f = (a, b) => hash(a * 57 + b * 131); const s = (a, b, e) => { const i = Math.floor(a / e), j = Math.floor(b / e), u = a / e - i, v = b / e - j, uu = u * u * (3 - 2 * u), vv = v * v * (3 - 2 * v); return (f(i, j) * (1 - uu) + f(i + 1, j) * uu) * (1 - vv) + (f(i, j + 1) * (1 - uu) + f(i + 1, j + 1) * uu) * vv; }; return s(x, y, 60) * .6 + s(x + 300, y, 22) * .3 + s(x, y + 300, 9) * .1; };
  function tipo(x, y) {
    const cx = costaX(y) + (ruido(x, y) - .5) * 14, dm = x - cx;
    if (dm > 22) return 'mar'; if (dm > 8) return 'raso'; if (dm > 0) return 'espuma'; if (dm > -9 && y > 150) return 'areia';
    let dr = 1e9; for (let i = 0; i < RIO.length; i++) { const d = Math.hypot(x - RIO[i][0], y - RIO[i][1]); if (d < dr) dr = d; }
    if (dr < 6) return 'rio'; if (dr < 9) return 'margem';
    const lx = (x - 410) / 36, ly = (y - 80) / 20; if (lx * lx + ly * ly < 1) return 'lagoa'; if (lx * lx + ly * ly < 1.5) return 'margem';
    let de = 1e9; for (let i = 1; i < ESTRADA.length; i++) de = Math.min(de, dSeg(x, y, ESTRADA[i - 1], ESTRADA[i])); if (de < 4) return 'estrada';
    if (x > 440 && x < 520 && y > 330 && y < 390 && dr < 40) return 'mangue';
    if ((x > 575 && y > 80 && y < 440 && dm > -150) || (x > 30 && x < 160 && y > 215 && y < 325)) return ruido(x * 3, y * 3) > .42 ? 'cidade' : 'rua';
    const r = ruido(x, y); if (r > .62) return 'morro'; if (x < 360 && y < 230 && r > .45) return 'cabruca'; return r > .5 ? 'mata' : 'campo';
  }
  const COR = { mar: ['#164a78', '#1c5a8a', '#2a6a9a'], raso: ['#2a7ab0', '#3a8ac0', '#5aa8d8'], espuma: ['#8ac8e8', '#c8e8f8', '#f2f8ff'], areia: ['#d8c088', '#e8d29a', '#c8b07a'], rio: ['#2a7ab0', '#3a8ac0', '#5aa8d8'], lagoa: ['#2a6a9a', '#3a7aaa', '#6ab0d8'], margem: ['#5a7a3a', '#6a8a44', '#4a6a30'], estrada: ['#3a3a3e', '#46464a', '#e8c24c'], mangue: ['#3a5a3a', '#2a4a2a', '#5a7a4a'], cidade: ['#c8b8a0', '#e8d8c0', '#b8442a'], rua: ['#8a8070', '#9a9080', '#7a7060'], morro: ['#2e5a24', '#3a6a2a', '#5a8a44'], cabruca: ['#24481c', '#2e5a24', '#e8a020'], mata: ['#3a6a2a', '#4a7a3a', '#2e5a24'], campo: ['#5a8a44', '#6a9a4a', '#4a7a3a'] };
  let cache = null;
  function base() {
    if (cache) return cache; const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
    for (let ty = 0; ty < H; ty += T) for (let tx = 0; tx < W; tx += T) { const k = tipo(tx + T / 2, ty + T / 2), [a, b, d] = COR[k], h = hash(tx * 7 + ty * 13);
      R(c, tx, ty, T, T, a);
      if (k === 'mar') { if (h > .55) R(c, tx + 1, ty + 2, 4, 1, b); if (h > .93) R(c, tx, ty + 3, 3, 1, d); }
      else if (k === 'raso' || k === 'rio' || k === 'lagoa') { R(c, tx, ty + (h > .5 ? 1 : 3), T, 1, b); if (h > .7) R(c, tx + 2, ty + 4, 3, 1, d); }
      else if (k === 'espuma') { R(c, tx, ty, T, 3, b); if (h > .4) R(c, tx + 1, ty + 3, 3, 2, d); }
      else if (k === 'areia') { if (h > .5) R(c, tx + 1, ty + 1, 2, 1, b); if (h > .8) R(c, tx + 3, ty + 4, 2, 1, d); }
      else if (k === 'estrada') { R(c, tx, ty + 1, T, 4, b); if ((tx / T) % 3 === 0) R(c, tx + 1, ty + 3, 3, 1, d); }
      else if (k === 'cidade') { R(c, tx, ty, T - 1, T - 1, h > .5 ? b : a); R(c, tx, ty, T - 1, 2, h > .7 ? d : h > .4 ? '#d86a3a' : '#a8a098'); R(c, tx + T - 1, ty, 1, T, '#7a7060'); R(c, tx, ty + T - 1, T, 1, '#7a7060'); if (h > .85) R(c, tx + 2, ty + 3, 1, 1, '#2a3a5a'); }
      else if (k === 'rua') { if (h > .6) R(c, tx + 1, ty + 1, 3, 3, b); }
      else if (k === 'morro') { R(c, tx, ty, T, 2, b); if (h > .6) R(c, tx + 2, ty, 2, 1, d); }
      else if (k === 'cabruca') { R(c, tx + 1, ty + 1, 4, 3, b); if (h > .7) R(c, tx + 2, ty + 4, 2, 2, d); }
      else if (k === 'mata') { if (h > .4) { R(c, tx + 1, ty, 4, 3, b); R(c, tx + 2, ty + 3, 1, 2, '#4a3020'); } else if (h > .2) R(c, tx, ty + 2, 3, 3, d); }
      else if (k === 'mangue') { R(c, tx + 1, ty + 1, 4, 2, d); R(c, tx + 1, ty + 3, 1, 3, '#4a3020'); R(c, tx + 4, ty + 3, 1, 3, '#4a3020'); }
      else if (k === 'campo') { if (h > .7) R(c, tx + 2, ty + 2, 1, 2, b); if (h > .92) R(c, tx + 3, ty + 1, 1, 1, '#e8d24a'); }
      else if (k === 'margem') { if (h > .5) R(c, tx + 1, ty + 2, 1, 3, '#8aaa5a'); } }
    // a ponte, o farol, a catedral e o Cristo em pixel
    for (let k = 0; k < 6; k++) R(c, 615 + k * 3, 334 + k * 5, 4, 4, '#e8e8e8');
    R(c, 738, 148, 4, 12, '#f2efe6'); R(c, 738, 152, 4, 3, '#c42a1a'); R(c, 736, 146, 8, 3, '#ffe24a');
    R(c, 650, 246, 10, 10, '#f2efe6'); R(c, 650, 240, 3, 6, '#f2efe6'); R(c, 657, 240, 3, 6, '#f2efe6'); R(c, 598, 312, 4, 8, '#f2efe6'); R(c, 595, 314, 10, 2, '#f2efe6');
    // barquinhos no mar
    for (let i = 0; i < 9; i++) { const x = 790 + hash(i + 400) * 150, y = 40 + hash(i + 401) * 460; R(c, x, y, 8, 3, '#7a5a3a'); R(c, x + 3, y - 6, 1, 6, '#f2efe6'); R(c, x + 4, y - 6, 3, 4, '#f2efe6'); }
    // rosa dos ventos em pixel
    for (let k = -24; k <= 24; k += 2) { R(c, 860 + k, 54, 2, 2, Math.abs(k) < 6 ? '#ffe24a' : '#f2efe6'); R(c, 860, 54 + k, 2, 2, Math.abs(k) < 6 ? '#ffe24a' : '#f2efe6'); }
    for (let k = 0; k < 6; k++) R(c, 859 - k, 30 + k * 2, 4 + k * 2, 2, '#c42a1a');
    px(c, 'N', 861, 12, '#f2efe6', { s: 2 });
    // moldura de papel velho
    for (let k = 0; k < 4; k++) { const col = ['#3a2414', '#7a5a3a', '#c8a878', '#3a2414'][k]; R(c, k * 3, k * 3, W - k * 6, 3, col); R(c, k * 3, H - k * 3 - 3, W - k * 6, 3, col); R(c, k * 3, k * 3, 3, H - k * 6, col); R(c, W - k * 3 - 3, k * 3, 3, H - k * 6, col); }
    cache = cv; return cv;
  }
  function desenhar(c, t, o = {}) {
    c.drawImage(base(), 0, 0);
    // a mancha da Firma: tentáculos vermelhos saindo da torre (cresce com a história)
    const n = o.nivel || 0; if (n > 0) { c.save(); c.globalAlpha = .18 + n * .08; const [tx, ty] = NOS[87];
      for (const [id, [x, y]] of Object.entries(NOS)) if ((o.visitados || new Set()).has(Number(id)) && hash(Number(id)) < .35 + n * .2) window.IlheusPx.curva(c, tx, ty, (tx + x) / 2 + Math.sin(t + Number(id)) * 10, (ty + y) / 2 - 30, x, y, '#c42a1a', 3); c.restore(); }
    // a rota percorrida
    { const rota = o.rota || []; let ant = null; for (const id of rota) { const p = NOS[id]; if (!p || !(o.visitados || new Set()).has(id)) continue; if (ant) { const n2 = Math.ceil(Math.hypot(p[0] - ant[0], p[1] - ant[1]) / 6); for (let i = 0; i < n2; i += 2) R(c, Math.round((ant[0] + (p[0] - ant[0]) * i / n2) / 3) * 3 - 1, Math.round((ant[1] + (p[1] - ant[1]) * i / n2) / 3) * 3 - 1, 3, 3, (i / 2 + Math.floor(t * 6)) % 2 ? 'rgba(255,226,74,.8)' : 'rgba(120,80,20,.8)'); } ant = p; } }
    for (const [id, [x, y, nome]] of Object.entries(NOS)) { const k = Number(id), vis = (o.visitados || new Set()).has(k), at = o.atual === k, cur = o.cursor === k, chefe = o.vencidos?.has?.(k), foto = o.fotos?.has?.(k);
      R(c, x - 6, y - 6, 12, 12, '#1a1008'); R(c, x - 4, y - 4, 8, 8, at ? '#ffffff' : vis ? (chefe ? '#5ae85a' : '#ffd24a') : '#5a5a5a');
      if (foto) R(c, x + 5, y - 9, 5, 4, '#e8a83a');
      if (cur) { const p = Math.sin(t * 8) > 0 ? '#ffe24a' : '#ffffff'; R(c, x - 10, y - 10, 20, 2, p); R(c, x - 10, y + 8, 20, 2, p); R(c, x - 10, y - 10, 2, 20, p); R(c, x + 8, y - 10, 2, 20, p);
        const w = nome.length * 8 + 16, bx = Math.min(W - w - 6, Math.max(6, x - w / 2)); R(c, bx, y - 34, w, 20, '#1c1408ee'); px(c, vis ? nome : '???', bx + w / 2, y - 29, vis ? '#ffe9b0' : '#8a7a6a', { s: 2 }); }
      if (at) { const b = Math.sin(t * 4) * 3; R(c, x - 3, y - 22 + b, 6, 8, '#e8433a'); R(c, x - 1, y - 14 + b, 2, 4, '#e8433a'); } }
    // legenda
    R(c, 14, 470, 300, 56, '#1c1408dd'); R(c, 24, 480, 8, 8, '#ffd24a'); px(c, 'VISITADO', 38, 480, '#e8d8b0', { align: 'left' }); R(c, 24, 496, 8, 8, '#5ae85a'); px(c, 'CHEFE VENCIDO', 38, 496, '#e8d8b0', { align: 'left' }); R(c, 160, 480, 8, 8, '#5a5a5a'); px(c, 'NAO VISITADO', 174, 480, '#e8d8b0', { align: 'left' }); R(c, 160, 496, 6, 5, '#e8a83a'); px(c, 'MASCOTE FOTOGRAFADO', 174, 496, '#e8d8b0', { align: 'left' });
    px(c, 'ILHEUS', W - 100, H - 60, '#ffe9b0', { s: 4, sombra: '#000' });
  }
  // próximo ponto na direção apertada (para o cursor do mapa)
  function vizinho(de, dir, permitidos) { const [x0, y0] = NOS[de] || [480, 270]; let melhor = de, md = 1e9;
    for (const id of permitidos) { if (id === de || !NOS[id]) continue; const [x, y] = NOS[id], dx = x - x0, dy = y - y0; const ok = dir === 'left' ? dx < -2 : dir === 'right' ? dx > 2 : dir === 'up' ? dy < -2 : dy > 2; if (!ok) continue; const d = Math.hypot(dx, dy) * (dir === 'left' || dir === 'right' ? (1 + Math.abs(dy) / 40) : (1 + Math.abs(dx) / 40)); if (d < md) { md = d; melhor = id; } }
    return melhor; }
  window.IlheusMapa = Object.freeze({ NOS, desenhar, vizinho });
})();
