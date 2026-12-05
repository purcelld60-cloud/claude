/* Capítulo 3 · Ilhéus — o MAPA GRANDE no mesmo estilo dos mapas das campanhas 1 e 2 (Mapa3D: vista de cima inclinada,
   lajotas de 16 px, relevo, mar em volta, placas de madeira, prévia do lugar, viagem animada), só que em escala maior
   para caber os 30 lugares: Itabuna e a roça no oeste, a BR-415, a cabruca, o Rio Cachoeira, o Centro na península,
   o porto ao norte e as praias do sul até Olivença. Tudo desenhado aqui, em pixels.
   Uso: IlheusMapaRPG.abrir({ atual, visitados:Set, pode:bool, aoIr(cena) }). */
(() => {
  'use strict';
  if (window.IlheusMapaRPG) return;
  const NOS0 = () => window.IlheusMapa?.NOS || {};
  const h = (a, b = 0) => { const x = Math.sin(a * 127.1 + b * 311.7 + 74.7) * 43758.5453; return x - Math.floor(x); };
  const shadeHex = (c, k) => (window.Mapa3D?.arte?.shade ? window.Mapa3D.arte.shade(c, k) : c);
  const E = 2; // escala: o mapa antigo (960x540) vira 1920x1088 px
  const COSTA = [[0, 700], [60, 700], [110, 720], [150, 760], [190, 770], [215, 745], [260, 735], [300, 715], [320, 690], [330, 640], [340, 610], [360, 660], [380, 700], [420, 740], [470, 760], [544, 740]];
  const RIO = [[0, 330], [90, 300], [180, 290], [300, 350], [420, 320], [500, 302], [560, 336], [640, 335]];
  const ESTRADA = [[70, 250], [120, 300], [300, 290], [520, 250], [560, 260], [600, 255], [660, 250]];
  const TX = (x) => (x < 500 ? x * .72 : 360 + (x - 500) * 2); // estica o litoral (onde ficam quase todos os lugares) e encolhe o interior
  const L16 = (p) => [TX(p[0]) * E / 16, p[1] * E / 16];

  // onde cada lugar fica, por região (coordenadas do mapa antigo 960x540): roça e Itabuna no oeste, cacau no noroeste,
  // o rio no meio, o porto ao norte, o Centro na península, a baía e a ponte ao sul do Centro, praias e Olivença no sul
  const LUGAR = {
    63: [60, 240], 64: [130, 330], 89: [262, 300], 62: [180, 150], 79: [300, 108], 76: [410, 72],
    77: [360, 345], 78: [470, 395], 86: [478, 330], 85: [505, 290], 65: [530, 238],
    72: [588, 96], 71: [650, 92], 73: [706, 124],
    69: [600, 185], 61: [660, 185], 60: [738, 192], 70: [596, 236], 83: [656, 236], 68: [716, 236], 87: [632, 288], 82: [700, 288],
    66: [560, 332], 67: [632, 345], 88: [585, 378], 80: [556, 430], 81: [640, 418], 84: [770, 402], 74: [705, 462], 75: [735, 512]
  };
  // como cada lugar aparece no mapa
  const ESTILO = {
    63: ['roca'], 64: ['rodo', '#2c5a9e'], 89: ['placa'], 62: ['fazenda'], 79: ['cabruca'], 76: ['lagoa'], 77: ['rio'], 78: ['mangue'],
    65: ['rodo2', '#3c8a5a'], 71: ['porto'], 72: ['armazem'], 73: ['farol'], 60: ['catedral'], 61: ['igreja'], 69: ['sobrados'], 70: ['mercado'], 68: ['bar'],
    83: ['palacio'], 82: ['cassino'], 66: ['cristo'], 67: ['ponte'], 80: ['palafita'], 81: ['aviao'], 85: ['fabrica'], 86: ['lab'], 74: ['mansao'], 84: ['iate'], 75: ['olivenca'], 87: ['torre'], 88: ['cemiterio']
  };
  function desenhoDe(id, x, y) { // x,y = centro da base do lugar (px do mapa)
    const [tipo, c1, c2] = ESTILO[id] || ['casa'];
    return (P) => { const R = P.R;
      if (tipo === 'casa') P.casa(x - 22, y - 34, 44, 34, { telhado: c1, parede: c2, madeira: false, janelas: [5, 28], porta: 18 });
      else if (tipo === 'rodo') { P.predio(x - 34, y - 36, 68, 36, { parede: '#f2ead8', topo: c1, fachada: 16, faixa: c1 }); R(x - 38, y - 40, 76, 6, c1); for (let k = 0; k < 3; k++) { R(x - 30 + k * 22, y + 4, 18, 8, ['#3c8a5a', '#e8833a', '#2c5a9e'][k]); R(x - 29 + k * 22, y + 5, 16, 3, '#bfe0f0'); } }
      else if (tipo === 'roca') { P.casa(x - 22, y - 34, 44, 34, { telhado: '#b8644a', parede: '#f2e2b8', madeira: true, janelas: [5, 28], porta: 18 }); for (let k = -36; k <= 36; k += 6) { R(x + k, y + 4, 2, 8, '#8a5a36'); } R(x - 36, y + 6, 74, 1, '#a87a4a'); for (let k = 0; k < 3; k++) { R(x + 26 + k * 6, y - 4, 4, 3, '#f6f6f0'); R(x + 29 + k * 6, y - 5, 1, 1, '#e8433a'); } P.mamoeiro(x - 34, y); }
      else if (tipo === 'rodo2') { P.predio(x - 34, y - 36, 68, 36, { parede: '#f2ead8', topo: c1, fachada: 16, faixa: c1 }); R(x - 38, y - 40, 76, 6, c1); R(x - 4, y - 52, 8, 12, '#f2f2ee'); R(x - 3, y - 51, 6, 6, '#ffffff'); R(x, y - 50, 1, 3, '#1c1c1c'); P.coqueiro(x - 44, y + 6); P.coqueiro(x + 44, y + 6); for (let k = 0; k < 2; k++) { R(x - 26 + k * 30, y + 4, 22, 8, ['#e8833a', '#3c8a5a'][k]); R(x - 25 + k * 30, y + 5, 20, 3, '#bfe0f0'); } }
      else if (tipo === 'rio') { R(x - 40, y - 2, 80, 4, '#7a5a3a'); for (let k = -36; k <= 36; k += 9) R(x + k, y + 2, 2, 6, '#5a3820'); R(x - 18, y - 10, 26, 4, '#8a4a2a'); R(x - 16, y - 12, 22, 2, '#a85a3a'); R(x - 2, y - 18, 2, 8, '#5a3820'); R(x - 8, y - 20, 12, 2, '#5a3820'); P.casa(x + 14, y - 30, 26, 24, { telhado: '#9a4a34', parede: '#bfe8c8', madeira: true, janelas: [4], porta: 15 }); }
      else if (tipo === 'mangue') { for (let k = 0; k < 4; k++) { const mx = x - 30 + k * 20; for (let q = -3; q <= 3; q++) R(mx + q * 2, y - 8 + Math.abs(q), 1, 8 - Math.abs(q), '#5a3820'); P.circ(mx, y - 18, 9, '#2a5a2a', 6); P.circ(mx - 2, y - 20, 6, '#3a7a3a', 4); } for (let k = 0; k < 3; k++) { R(x - 20 + k * 18, y + 6, 5, 3, '#e8433a'); R(x - 21 + k * 18, y + 5, 2, 2, '#e8433a'); R(x - 16 + k * 18, y + 5, 2, 2, '#e8433a'); } }
      else if (tipo === 'catedral') { P.predio(x - 34, y - 40, 68, 40, { parede: '#f6f0e0', topo: '#9ab0c8', fachada: 16 }); for (const dx of [-24, 24]) { R(x + dx - 7, y - 66, 14, 28, '#f6f0e0'); P.circ(x + dx, y - 68, 7, '#5a8ab0', 5); R(x + dx - 1, y - 80, 2, 8, '#c8a46a'); } P.circ(x, y - 50, 12, '#5a8ab0', 9); R(x - 1, y - 66, 2, 8, '#c8a46a'); R(x - 6, y - 24, 12, 24, '#5a3820'); }
      else if (tipo === 'sobrados') { const cs = ['#ff8ab0', '#ffd86a', '#8ad8f0', '#a8e8a0']; for (let k = 0; k < 4; k++) { P.predio(x - 40 + k * 20, y - 40 + (k % 2) * 4, 20, 40 - (k % 2) * 4, { parede: cs[k], topo: shadeHex(cs[k], .7), fachada: 10, caixa: false }); R(x - 37 + k * 20, y - 30, 14, 2, '#2a2a2a'); } R(x - 40, y - 46, 80, 1, '#5a5a5a'); for (let k = 0; k < 13; k++) R(x - 39 + k * 6, y - 46 + (k % 2), 3, 3, ['#ff4a6a', '#ffd23a', '#3ac8e8', '#5ad86a'][k % 4]); }
      else if (tipo === 'bar') { P.predio(x - 26, y - 30, 52, 30, { parede: '#3a3a5a', topo: '#2a2a3a', fachada: 10, caixa: false }); R(x - 30, y - 22, 60, 6, '#e8433a'); for (let k = 0; k < 8; k++) R(x - 30 + k * 8, y - 22, 4, 6, '#f6f6f0'); R(x - 18, y - 36, 36, 8, '#1c1c1c'); R(x - 16, y - 34, 32, 4, '#ffd23a'); for (const dx of [-34, 34]) { R(x + dx - 5, y + 2, 10, 2, '#a8784a'); R(x + dx - 1, y + 4, 2, 6, '#5a3820'); R(x + dx - 4, y - 6, 8, 8, '#ffd23a'); R(x + dx, y - 9, 1, 3, '#5a3820'); } }
      else if (tipo === 'olivenca') { R(x - 22, y - 18, 44, 18, '#c8a46a'); R(x - 26, y - 26, 52, 9, '#3ac8e8'); for (let k = 0; k < 6; k++) R(x - 26 + k * 9, y - 26, 4, 9, '#f6f6f0'); for (let k = 0; k < 3; k++) { R(x + 28 + k * 6, y - 22, 4, 22, ['#ff4a6a', '#ffd23a', '#5ad86a'][k]); R(x + 29 + k * 6, y - 22, 2, 1, '#ffffff'); } P.coqueiro(x - 36, y + 6); R(x - 20, y - 40, 2, 22, '#5a3820'); R(x - 18, y - 40, 14, 8, '#5a8ab0'); }
      else if (tipo === 'placa') { R(x - 1, y - 22, 3, 22, '#5a3820'); R(x - 18, y - 32, 36, 12, '#2c7a3a'); R(x - 17, y - 31, 34, 10, '#3c9a4a'); R(x - 12, y - 28, 24, 2, '#f2f2ee'); for (let k = -20; k <= 20; k += 8) R(x + k, y + 6, 5, 2, '#f2e2a0'); }
      else if (tipo === 'fazenda') { P.casa(x - 30, y - 34, 60, 34, { telhado: '#9a4a34', parede: '#f2e2b8', madeira: true, janelas: [6, 40], porta: 24 }); R(x + 34, y - 8, 22, 8, '#7a4a2a'); for (let k = 0; k < 5; k++) R(x + 36 + k * 4, y - 6, 3, 3, '#5a2a14'); P.cacaueiro(x - 44, y, .9, id); }
      else if (tipo === 'cabruca') { for (let k = 0; k < 5; k++) P.cacaueiro(x - 30 + k * 15, y - (k % 2) * 8, .8 + (k % 3) * .1, id + k); P.arvore(x, y - 16, 1.4, 'escura', id); }
      else if (tipo === 'lagoa') { P.circ(x, y - 6, 26, '#2a6a9a', 10); P.circ(x - 4, y - 8, 18, '#4a9ad0', 6); R(x - 6, y - 12, 12, 2, '#bfe8ff'); R(x + 14, y - 14, 8, 3, '#a8643a'); R(x + 17, y - 20, 1, 6, '#f2f2ee'); R(x + 18, y - 20, 5, 4, '#e8433a'); }
      else if (tipo === 'ponte') { R(x - 36, y - 14, 72, 10, '#9aa0a6'); for (let k = 0; k < 72; k += 6) R(x - 36 + k, y - 13, 4, 8, '#c8ccd0'); R(x - 38, y - 18, 76, 4, '#b8bcc0'); for (const dx of [-28, 0, 28]) R(x + dx - 2, y - 4, 4, 10, '#7a8086'); }
      else if (tipo === 'palafita') { for (const dx of [-18, 14]) { for (const q of [-10, 0, 10]) R(x + dx + q, y - 6, 2, 10, '#5a3820'); P.casa(x + dx - 14, y - 34, 28, 26, { telhado: '#c8846a', parede: dx < 0 ? '#5ab07a' : '#e8c24c', madeira: true, janelas: [4], porta: 16 }); } R(x - 30, y + 2, 60, 3, '#7a4a2a'); }
      else if (tipo === 'porto') { R(x - 40, y - 4, 80, 10, '#7a5a3a'); for (let k = 0; k < 3; k++) { R(x - 34 + k * 24, y - 18, 20, 14, ['#c43c3a', '#2c5a9e', '#e8833a'][k]); R(x - 34 + k * 24, y - 18, 20, 2, '#ffffff55'); } R(x + 26, y - 50, 3, 46, '#e8c24c'); R(x + 6, y - 50, 30, 3, '#e8c24c'); R(x + 10, y - 47, 1, 18, '#2a2a2a'); }
      else if (tipo === 'armazem') { P.predio(x - 32, y - 34, 64, 34, { parede: '#a8643a', topo: '#7a4a2a', fachada: 12, caixa: false }); R(x - 10, y - 18, 20, 18, '#4a2a14'); for (let k = 0; k < 4; k++) R(x - 28 + k * 16, y + 2, 10, 6, '#c8a46a'); }
      else if (tipo === 'farol') { P.sombra(x + 6, y, 14, 4); for (let k = 0; k < 7; k++) R(x - 6 + k * .3, y - 8 - k * 9, 12 - k * .6, 9, k % 2 ? '#c43c3a' : '#f6f6f0'); R(x - 7, y - 72, 14, 8, '#2a2a2a'); R(x - 5, y - 70, 10, 5, '#ffe14a'); R(x - 8, y - 76, 16, 4, '#c43c3a'); }
      else if (tipo === 'quiosque') { R(x - 20, y - 18, 40, 18, '#c8a46a'); R(x - 24, y - 26, 48, 9, '#e8433a'); for (let k = 0; k < 6; k++) R(x - 24 + k * 8, y - 26, 4, 9, '#f6f6f0'); P.coqueiro(x + 32, y + 4); P.coqueiro(x - 30, y + 6); }
      else if (tipo === 'igreja') { P.predio(x - 26, y - 34, 52, 34, { parede: '#f6f0e0', topo: '#c8a46a', fachada: 14 }); R(x - 8, y - 64, 16, 32, '#f6f0e0'); R(x - 6, y - 70, 12, 6, '#5a8ab0'); R(x - 1, y - 80, 2, 10, '#c8a46a'); R(x - 4, y - 77, 8, 2, '#c8a46a'); R(x - 4, y - 50, 8, 10, '#5a3820'); }
      else if (tipo === 'mercado') { P.predio(x - 34, y - 32, 68, 32, { parede: '#f2d488', topo: '#c8962a', fachada: 10 }); for (let k = 0; k < 4; k++) { R(x - 30 + k * 16, y - 22, 12, 22, '#4a2a14'); R(x - 30 + k * 16, y - 24, 12, 3, '#e8c24c'); } }
      else if (tipo === 'palacio') { P.predio(x - 36, y - 40, 72, 40, { parede: '#f2c4a8', topo: '#c8846a', fachada: 18 }); for (let k = 0; k < 6; k++) R(x - 32 + k * 12, y - 30, 3, 30, '#f6f0e0'); R(x - 6, y - 52, 12, 12, '#3c8a5a'); }
      else if (tipo === 'cassino') { P.predio(x - 30, y - 34, 60, 34, { parede: '#6a2a4a', topo: '#3a1a2a', fachada: 14 }); R(x - 22, y - 44, 44, 10, '#1c1c1c'); for (let k = 0; k < 8; k++) R(x - 20 + k * 5, y - 42, 3, 6, ['#ff4a8a', '#ffe14a', '#4ae0ff'][k % 3]); }
      else if (tipo === 'cristo') { R(x - 14, y - 12, 28, 12, '#9aa0a6'); R(x - 3, y - 56, 6, 44, '#f2f2ee'); R(x - 18, y - 48, 36, 5, '#f2f2ee'); R(x - 3, y - 62, 6, 6, '#e8e2d8'); R(x + 1, y - 56, 2, 44, '#c8c8c0'); }
      else if (tipo === 'aviao') { R(x - 46, y - 6, 92, 14, '#4c5156'); for (let k = -40; k < 40; k += 12) R(x + k, y, 6, 2, '#f2f2ee'); R(x - 14, y - 22, 34, 7, '#f2f4f6'); R(x - 2, y - 32, 6, 26, '#f2f4f6'); R(x - 18, y - 28, 5, 8, '#3c6aa8'); R(x + 16, y - 20, 4, 3, '#2a2a2a'); }
      else if (tipo === 'fabrica') { P.predio(x - 34, y - 30, 68, 30, { parede: '#8a7a6a', topo: '#5a4a3a', fachada: 10, caixa: false }); R(x + 14, y - 62, 10, 32, '#7a4a3a'); R(x + 12, y - 64, 14, 4, '#5a3a2a'); for (let k = 0; k < 4; k++) R(x - 30 + k * 12, y - 22, 8, 6, k % 2 ? '#2a2a2a' : '#4a6a7a'); }
      else if (tipo === 'lab') { P.predio(x - 26, y - 30, 52, 30, { parede: '#d8dce0', topo: '#9aa0a6', fachada: 12 }); R(x - 10, y - 44, 20, 14, '#3a4a5a'); R(x - 8, y - 42, 16, 10, '#5ae0c8'); R(x + 18, y - 40, 2, 10, '#c43c3a'); }
      else if (tipo === 'mansao') { P.casa(x - 34, y - 36, 68, 36, { telhado: '#2a6a8a', parede: '#f6f6f0', madeira: false, janelas: [6, 26, 46], porta: 30 }); R(x - 40, y + 4, 26, 10, '#3ac8e8'); R(x - 38, y + 6, 22, 3, '#9af0ff'); P.coqueiro(x + 42, y + 6); }
      else if (tipo === 'iate') { R(x - 40, y - 10, 80, 12, '#f6f6f0'); R(x - 36, y + 2, 72, 4, '#2a3a5a'); R(x - 20, y - 22, 44, 12, '#f2f2ee'); R(x - 14, y - 20, 34, 4, '#2a4a6a'); R(x - 6, y - 30, 20, 8, '#e8e8e0'); R(x + 4, y - 38, 2, 8, '#c8c8c0'); R(x - 44, y + 6, 88, 2, '#bfe8ff'); }
      else if (tipo === 'torre') { P.predio(x - 18, y - 96, 36, 96, { parede: '#3a2a1a', topo: '#e8c24c', fachada: 20 }); for (let k = 0; k < 8; k++) R(x - 14, y - 90 + k * 10, 28, 4, k % 2 ? '#e8c24c' : '#ffd86a'); R(x - 8, y - 112, 16, 16, '#e8c24c'); R(x - 5, y - 108, 3, 3, '#1c1c1c'); R(x + 2, y - 108, 3, 3, '#1c1c1c'); R(x - 4, y - 102, 8, 2, '#c43c3a'); }
      else if (tipo === 'cemiterio') { R(x - 36, y - 26, 72, 2, '#7a7a7a'); for (let k = 0; k < 10; k++) { const gx = x - 32 + (k % 5) * 15, gy = y - 16 + Math.floor(k / 5) * 12; R(gx, gy - 8, 6, 9, '#b8b8b0'); R(gx, gy - 8, 6, 2, '#d8d8d0'); } P.casa(x + 24, y - 30, 22, 22, { telhado: '#7a7a7a', parede: '#c8c8c0', madeira: false, janelas: [], porta: 7 }); P.pinheiro(x - 42, y, 1, id); }
    };
  }

  function def(o) {
    const NOS = NOS0(), ids = Object.keys(NOS).map(Number);
    // posições em px, empurradas para não encostar uma na outra
    const pos = {}; for (const id of ids) { const q = LUGAR[id] || NOS[id]; pos[id] = [TX(q[0]) * E, q[1] * E]; }
    for (let it = 0; it < 30; it++) for (const a of ids) for (const b of ids) { if (a >= b) continue; const dx = pos[b][0] - pos[a][0], dy = pos[b][1] - pos[a][1], d = Math.hypot(dx / 1.7, dy) || 1; if (d < 74) { const k = (74 - d) / 2 / d * .5; pos[a][0] -= dx * k; pos[a][1] -= dy * k; pos[b][0] += dx * k; pos[b][1] += dy * k; } }
    for (const id of ids) { pos[id][0] = Math.max(70, Math.min(1850, pos[id][0])); pos[id][1] = Math.max(130, Math.min(1050, pos[id][1])); }
    const cenaNome = (id) => { try { return window.IlheusLore?.ROTA?.find((r) => r.cena === id)?.nome; } catch (e) { return null; } };
    const locais = ids.map((id) => { const [x, y] = pos[id], vis = o.visitados.has(id) || id === o.atual;
      return { id: 'c' + id, cena: id, nome: cenaNome(id) || NOS[id][2], sub: vis ? 'Já passou por aqui' : 'Ainda não descoberto', caixa: [Math.round(x - 52), Math.round(y - 118), 104, 136],
        descricao: vis ? 'Um lugar de Ilhéus que você já conhece. Dá para voltar quando quiser.' : 'Você ainda não chegou aqui. A história leva até lá.',
        atual: id === o.atual, estado: id === o.atual ? { ok: true } : !vis ? { ok: false, motivo: 'Lugar ainda não descoberto.' } : !o.pode ? { ok: false, motivo: 'Agora não dá para viajar. Termine o que está fazendo.' } : { ok: true },
        previa: previa(id), desenho: desenhoDe(id, Math.round(x), Math.round(y)) }; });
    return {
      chave: 'ilheus2d', titulo: 'MAPA DE ILHÉUS', subtitulo: 'Itabuna, a BR-415 e Ilhéus inteira. Os lugares que você já visitou viram viagem rápida.', lajotas: [120, 68], botao: 'IR PRA LÁ ▶',
      ilha: { margem: 300, parapentes: 2, balao: false }, relevo: true,
      terreno: (T) => {
        // morros e serras do interior (dois degraus), cabruca e mata
        T.poli([[-1.5, -1.5], [70, -1.5], [68, 6], [56, 8], [40, 10], [26, 9], [12, 11], [-1.5, 12]], { nivel: 2, tipo: 'mata' });
        T.poli([[4, -1.5], [30, -1.5], [28, 4], [16, 5.5], [6, 4.5]], { nivel: 3, tipo: 'mata' });
        T.poli([[2, 12], [44, 12], [46, 26], [30, 30], [12, 29], [2, 26]], { tipo: 'plantacao' }); // cabruca e fazendas de cacau
        T.poli([[-1.5, 44], [18, 46], [36, 52], [40, 69.5], [-1.5, 69.5]], { nivel: 2, tipo: 'mata' });
        // o mar a leste (a costa de verdade, com a península do Centro e a baía do Pontal)
        const mar = COSTA.map(([y, x]) => [TX(x) * E / 16 + 4, y * E / 16]); T.poli([[121.5, -1.5], [mar[0][0], -1.5], ...mar, [mar[mar.length - 1][0], 69.5], [121.5, 69.5]], { nivel: 0 });
        T.curva(COSTA.map(([y, x]) => [TX(x) * E / 16 + 2.6, y * E / 16]), 3.2, { tipo: 'areia' });
        // a lagoa encantada, o rio Cachoeira e o manguezal
        T.oval(TX(410) * E / 16, 80 * E / 16, 30 * E / 16, 20 * E / 16, { nivel: 0 });
        T.oval(TX(480) * E / 16, 370 * E / 16, 6, 5, { tipo: 'mata' });
        T.curva(RIO.map(L16), 2.2, { nivel: 0 });
        // a cidade: Centro na península e Itabuna no oeste; ruas de pedra e a BR-415 de asfalto
        T.poli([[575, 75], [690, 70], [760, 150], [740, 300], [700, 420], [600, 445], [560, 330], [565, 200]].map(L16), { tipo: 'calcada' });
        T.poli([[40, 215], [160, 215], [165, 320], [40, 325]].map(L16), { tipo: 'calcada' });
        T.curva(ESTRADA.map(L16), 1.9, { tipo: 'asfalto' });
        T.curva([[640, 80], [650, 200], [660, 320], [690, 430]].map(L16), 1.4, { tipo: 'pedra' }); T.curva([[575, 240], [740, 240]].map(L16), 1.4, { tipo: 'pedra' }); T.curva([[580, 330], [720, 320]].map(L16), 1.4, { tipo: 'pedra' });
        T.curva([[600, 330], [620, 400], [660, 450], [700, 510]].map(L16), 1.6, { tipo: 'asfalto' }); // a estrada para o sul (aeroporto, Olivença)
        { const [ax, ay] = L16([620, 412]); T.retR(ax - 6, ay - 1, 12, 3, .4, { tipo: 'pista' }); }
      },
      chao: (P, c, Tr) => { const R = P.R; for (const r of Tr.ruas) if (r.tipo === 'asfalto') r.pl.forEach(([x, y], k) => { if (k % 8 < 3) R(x, y, 2, 1, '#f2e2a0'); }); },
      objetos: (add, Tr) => {
        const caixas = locais.map((L) => L.caixa), livre = (x, y, m = 14) => !caixas.some(([bx, by, bw, bh]) => x > bx - m && x < bx + bw + m && y > by - m && y < by + bh + m);
        const tipo = (x, y) => { try { return Tr.tip(Math.floor(x / 16), Math.floor(y / 16)); } catch (e) { return null; } }, niv = (x, y) => { try { return Tr.niv(Math.floor(x / 16), Math.floor(y / 16)); } catch (e) { return 1; } };
        for (let i = 0; i < 2600; i++) { const x = 8 + h(i, 1) * 1904, y = 10 + h(i, 2) * 1070; if (!livre(x, y) || niv(x, y) <= 0) continue; const tp = tipo(x, y), k = h(i, 3);
          if (tp === 'plantacao') { if (k < .55) add(y, (P) => (k < .4 ? P.cacaueiro(x, y, .8 + k * .4, i) : P.arvore(x, y, 1.2, 'escura', i))); }
          else if (tp === 'mata') { if (k < .5) add(y, (P) => (k < .3 ? P.arvore(x, y, .9 + k, k < .15 ? 'escura' : 'verde', i) : k < .4 ? P.coqueiro(x, y) : P.arbusto(x, y, i, k < .45 ? '#ff6ab8' : null))); }
          else if (tp === 'areia') { if (k < .18) add(y, (P) => P.coqueiro(x, y)); }
          else if (tp === 'calcada') { if (k < .2) add(y + 26, (P) => (k < .1 ? P.casa(x, y, 28, 26, { telhado: ['#c8544a', '#e8833a', '#9a4a34'][i % 3], parede: ['#f2c4dc', '#bfe8c8', '#f2e2a8', '#bfd8f2', '#f6f0e0'][i % 5], madeira: false, janelas: [4, 18], porta: 11 }) : P.predio(x, y - 10, 26, 36, { parede: ['#ff9ab8', '#ffd86a', '#8ae0c8', '#9ac8ff'][i % 4], fachada: 14, porta: i % 2 === 0 }))); }
          else if (tp === 'grama' || !tp) { if (k < .12) add(y, (P) => (k < .07 ? P.arvore(x, y, .9, ['verde', 'amarela', 'rosa', 'laranja'][i % 4], i) : P.flores(x, y, ['#ff6ab8', '#ffe14a', '#ffffff']))); } }
        for (const [px, py] of ESTRADA.map(([a, b]) => [TX(a) * E, b * E])) if (livre(px, py - 20)) add(py - 18, (P) => P.poste(px, py - 18));
      },
      animarChao: (P, t) => { const R = P.R; // ondinhas no mar e no rio
        for (let k = 0; k < 40; k++) { const x = 1740 + h(k, 9) * 170, y = 40 + h(k, 8) * 1000, f = (t * .6 + h(k, 7)) % 1; P.c.globalAlpha = Math.sin(f * Math.PI) * .7; R(x, y, 6, 1, '#e2f4ff'); P.c.globalAlpha = 1; } },
      animar: (P, t) => { const R = P.R;
        // ônibus na BR-415 e barcos na baía
        const rota = ESTRADA.map(([a, b]) => [TX(a) * E, b * E]); for (let j = 0; j < 3; j++) { const u = (t * .03 + j / 3) % 1, n = rota.length - 1, s = u * n, i = Math.floor(s), q = s - i, [x0, y0] = rota[i], [x1, y1] = rota[Math.min(n, i + 1)], x = x0 + (x1 - x0) * q, y = y0 + (y1 - y0) * q;
          R(x - 9, y - 6, 18, 7, ['#3c8a5a', '#e8833a', '#2c5a9e'][j]); R(x - 8, y - 5, 16, 2, '#bfe0f0'); R(x - 7, y + 1, 3, 2, '#1c1c1c'); R(x + 4, y + 1, 3, 2, '#1c1c1c'); }
        for (let j = 0; j < 4; j++) { const a = t * .08 + j * 1.6, x = 1640 + Math.cos(a) * 120, y = 500 + j * 120 + Math.sin(a) * 30; R(x - 8, y, 16, 4, ['#f6f6f0', '#c43c3a', '#e8c24c', '#2c5a9e'][j]); R(x - 1, y - 10, 2, 10, '#5a3820'); R(x + 1, y - 9, 6, 6, '#f6f6f0'); P.c.globalAlpha = .4; R(x - 12, y + 5, 24, 1, '#ffffff'); P.c.globalAlpha = 1; }
        // o farol gira, a torre da Firma pisca, gaivotas
        const fa = pos[73]; if (fa && Math.floor(t * 2) % 2) { P.c.globalAlpha = .35; R(fa[0] + 6, fa[1] - 72, 60, 6, '#fff6a0'); P.c.globalAlpha = 1; }
        const to = pos[87]; if (to && Math.floor(t * 1.5) % 2) R(to[0] - 1, to[1] - 116, 3, 3, '#ff3a3a');
        for (let k = 0; k < 6; k++) { const x = (t * 30 + k * 330) % 1920, y = 80 + k * 140 + Math.sin(t * 2 + k) * 8, f = Math.floor(t * 6 + k) % 2; R(x - 4, y - f, 3, 1, '#f6f6f0'); R(x + 1, y - f, 3, 1, '#f6f6f0'); R(x - 1, y, 2, 1, '#f6f6f0'); }
      },
      veiculo: (P, t, v) => { const R = P.R, b = v.parado ? 0 : Math.floor(t * 12) % 2; // o ônibus da viagem (de lado, virado para +x, rodas em y = 0)
        R(-16, -1, 32, 2, 'rgba(0,0,0,.3)'); R(-15, -14 + b, 30, 12, '#e8833a'); R(-15, -14 + b, 30, 2, '#ffb06a'); for (let k = 0; k < 4; k++) R(-12 + k * 6, -11 + b, 5, 4, '#bfe0f0'); R(9, -11 + b, 5, 5, '#9fc4d0'); R(-15, -5 + b, 30, 2, '#3c8a5a');
        for (const wx of [-9, 8]) { R(wx - 3, -3, 6, 4, '#1c1c1c'); R(wx - 1, -2, 2, 2, '#9aa0a6'); } R(14, -7 + b, 2, 2, '#fff2b0'); },
      locais, aoIr: (id) => { const L = locais.find((q) => q.id === id); if (L) o.aoIr?.(L.cena); }
    };
  }
  function previa(id) { let off = null; return (c, w, hh, t) => { if (!off) { off = document.createElement('canvas'); off.width = 960; off.height = 540; } const g = off.getContext('2d'); g.imageSmoothingEnabled = false; try { window.Art?.drawScene?.(g, id, 600 + Math.sin(t * .3) * 200, t); } catch (e) {} c.imageSmoothingEnabled = false; c.drawImage(off, 0, 0, w, hh); }; }
  function abrir(o) { if (!window.Mapa3D?.abrir) return false; window.Mapa3D.abrir(def(o)); return true; }
  window.IlheusMapaRPG = Object.freeze({ abrir, aberto: () => !!window.Mapa3D?.aberto?.() });
})();
