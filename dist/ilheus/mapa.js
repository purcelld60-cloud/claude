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
  let cache = null;
  function base() {
    if (cache) return cache; const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
    // mar
    R(c, 0, 0, W, H, '#1c5a8a'); for (let i = 0; i < 400; i++) R(c, hash(i) * W, hash(i + 1) * H, 6 + hash(i + 2) * 10, 1, '#2a6a9a');
    // terra: uma costa irregular que corre de norte a sul, com a península do centro e a baía do Pontal
    c.fillStyle = '#4a7a3a'; c.beginPath(); c.moveTo(0, 0); c.lineTo(700, 0);
    const costa = [[700, 60], [720, 110], [760, 150], [770, 190], [745, 215], [735, 260], [715, 300], [690, 320], [640, 330], [610, 340], [660, 360], [700, 380], [740, 420], [760, 470], [740, 540]];
    for (const [x, y] of costa) c.lineTo(x + hash(x + y) * 6, y); c.lineTo(0, 540); c.closePath(); c.fill();
    // relevo e mata atlântica (pontinhos)
    for (let i = 0; i < 1600; i++) { const x = hash(i + 10) * 760, y = hash(i + 11) * 540; const d = c.getImageData(x, y, 1, 1).data; if (d[1] > 100 && d[2] < 80) R(c, x, y, 3, 3, hash(i + 12) > .5 ? '#3a6a2a' : '#5a8a44'); }
    // morros
    for (let i = 0; i < 14; i++) { const x = 60 + hash(i + 70) * 600, y = 40 + hash(i + 71) * 160; c.fillStyle = 'rgba(30,60,24,.5)'; c.beginPath(); c.ellipse(x, y, 40, 16, 0, 0, TAU); c.fill(); }
    // o Rio Cachoeira atravessando de Itabuna até a baía
    c.strokeStyle = '#2a7ab0'; c.lineWidth = 8; c.beginPath(); c.moveTo(0, 330); c.bezierCurveTo(180, 280, 300, 360, 420, 320); c.bezierCurveTo(500, 300, 560, 340, 640, 335); c.stroke(); c.strokeStyle = '#5aa8d8'; c.lineWidth = 2; c.stroke();
    // a lagoa
    c.fillStyle = '#2a7ab0'; c.beginPath(); c.ellipse(410, 80, 34, 18, .3, 0, TAU); c.fill();
    // a BR-415 (estrada)
    c.strokeStyle = '#3a3a3a'; c.lineWidth = 6; c.beginPath(); c.moveTo(70, 250); c.lineTo(120, 300); c.lineTo(300, 290); c.lineTo(520, 250); c.stroke(); c.strokeStyle = '#e8c24c'; c.lineWidth = 1; c.setLineDash([6, 6]); c.stroke(); c.setLineDash([]);
    // a cidade (quarteirões)
    for (let i = 0; i < 300; i++) { const x = 560 + hash(i + 300) * 200, y = 80 + hash(i + 301) * 360; const d = c.getImageData(x, y, 1, 1).data; if (d[1] > 90 && d[2] < 90) R(c, x, y, 5, 4, hash(i + 302) > .5 ? '#c8b8a0' : '#e8d8c0'); }
    // Itabuna
    for (let i = 0; i < 40; i++) R(c, 40 + hash(i + 900) * 110, 220 + hash(i + 901) * 100, 5, 4, '#c8b8a0');
    // a ponte
    c.strokeStyle = '#e8e8e8'; c.lineWidth = 3; c.beginPath(); c.moveTo(615, 334); c.lineTo(630, 362); c.stroke();
    // rosa dos ventos e moldura
    R(c, 860, 30, 2, 50, '#f2efe6'); R(c, 836, 54, 50, 2, '#f2efe6'); px(c, 'N', 861, 14, '#f2efe6', { s: 2 });
    cache = cv; return cv;
  }
  function desenhar(c, t, o = {}) {
    c.drawImage(base(), 0, 0);
    // a mancha da Firma: tentáculos vermelhos saindo da torre (cresce com a história)
    const n = o.nivel || 0; if (n > 0) { c.save(); c.globalAlpha = .12 + n * .07; c.strokeStyle = '#c42a1a'; c.lineWidth = 2; const [tx, ty] = NOS[87];
      for (const [id, [x, y]] of Object.entries(NOS)) if ((o.visitados || new Set()).has(Number(id)) && hash(Number(id)) < .35 + n * .2) { c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo((tx + x) / 2 + Math.sin(t + Number(id)) * 10, (ty + y) / 2 - 30, x, y); c.stroke(); } c.restore(); }
    // a rota percorrida
    const rota = o.rota || []; c.strokeStyle = 'rgba(255,226,74,.5)'; c.lineWidth = 2; c.setLineDash([4, 4]); c.beginPath(); let first = true; for (const id of rota) { const p = NOS[id]; if (!p || !(o.visitados || new Set()).has(id)) continue; if (first) c.moveTo(p[0], p[1]); else c.lineTo(p[0], p[1]); first = false; } c.stroke(); c.setLineDash([]);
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
