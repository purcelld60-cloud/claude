/* Capítulo 3 · Ilhéus — o MAPA GRANDE (Mapa3D, o mesmo motor e a mesma interface dos mapas das campanhas 1 e 2:
   vista de cima inclinada, lajotas de 16 px, relevo, placas de madeira, prévia do lugar, viagem animada).

   Refeito em 2026-12-12 (pedido do Davi: "mapa de cenários muuuito foda, com várias animações, vegetação, sentido na
   cidade e na floresta, e a praia"). Agora a geografia faz sentido, como a região de verdade:
     · OESTE: a serra de Mata Atlântica (dois degraus), a cabruca (cacau na sombra da mata), a fazenda com as roças de
       cacau em fileira, a Casa da Roça no sítio, Itabuna nas duas margens do Rio Cachoeira, com a ponte.
     · MEIO: a BR-415 acompanhando o rio até Ilhéus, a Lagoa Encantada com a cachoeira caindo da serra, as palafitas,
       a fábrica abandonada e o laboratório escondido no mato, o manguezal na foz.
     · LESTE: a cidade de Ilhéus na península, em quadras de verdade (ruas de pedra, sobrados, morro com casinhas),
       o porto com píer, navio e guindaste, o farol na ponta de pedra, a orla com calçadão, coqueiros e guarda-sóis,
       a baía do Pontal com a ponte, e, ao sul, o aeroporto, a vila de pescadores, o cemitério no morro, a praia dos
       milionários e Olivença. Só o leste tem mar (não é mais uma ilha).
   Vida: carros e ônibus nas estradas, navio chegando no porto, guindaste girando, barcos e jangadas, iate balançando,
   avião decolando e pousando, ondas batendo na costa inteira, rio correndo, cachoeira, farol girando, fumaça da
   fábrica e das casas, gaivotas, urubus no cemitério, pipas e surfistas em Olivença, gente no calçadão, a torre da
   Firma piscando.
   Uso: IlheusMapaRPG.abrir({ atual, visitados:Set, pode:bool, aoIr(cena) }). */
(() => {
  'use strict';
  if (window.IlheusMapaRPG) return;
  const NOS0 = () => window.IlheusMapa?.NOS || {};
  const h = (a, b = 0) => { const x = Math.sin(a * 127.1 + b * 311.7 + 74.7) * 43758.5453; return x - Math.floor(x); };
  const shadeHex = (c, k) => (window.Mapa3D?.arte?.shade ? window.Mapa3D.arte.shade(c, k) : c);
  const MW = 2400, MH = 1376; // px do mapa (150 x 86 lajotas)
  const J = ([x, y]) => [x / 16, y / 16];
  const dentro = (x, y, pl) => { let d = false; for (let i = 0, j = pl.length - 1; i < pl.length; j = i++) { const [xi, yi] = pl[i], [xj, yj] = pl[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) d = !d; } return d; };
  const dSeg = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], k = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - a[0] - dx * k, y - a[1] - dy * k); };
  const dLinha = (x, y, pl) => { let m = 1e9; for (let i = 1; i < pl.length; i++) m = Math.min(m, dSeg(x, y, pl[i - 1], pl[i])); return m; };

  /* ------------------------------- a geografia (px do mapa) ------------------------------- */
  const SERRA = [[-40, -40], [1180, -40], [1150, 70], [1040, 120], [960, 150], [860, 140], [760, 170], [700, 300], [560, 360], [420, 330], [300, 300], [160, 320], [-40, 340]];
  const SERRA2 = [[-40, -40], [560, -40], [520, 80], [380, 130], [220, 120], [80, 170], [-40, 180]];
  const MATA_SUL = [[-40, 960], [260, 900], [560, 950], [760, 1000], [1000, 1060], [1080, 1180], [1100, 1420], [-40, 1420]];
  const MATA_SUL2 = [[-40, 1120], [300, 1080], [600, 1150], [760, 1260], [780, 1420], [-40, 1420]];
  const MORRO = [[1130, 370], [1210, 340], [1236, 400], [1232, 480], [1150, 486], [1112, 430]]; // morro com casinhas na entrada da cidade
  const MORRO_CEM = [[1150, 960], [1270, 920], [1360, 960], [1350, 1050], [1200, 1060]];
  const MORRO_MIL = [[1760, 1040], [1860, 1010], [1900, 1080], [1880, 1150], [1770, 1150]];
  const COSTA = [[1900, -40], [1905, 60], [1900, 120], [1935, 170], [1995, 215], [2000, 262], [1940, 290], [1925, 380], [1945, 470], [1930, 560], [1960, 640], [1965, 700], [1950, 780], [1930, 840], [1950, 950], [1980, 1060], [2000, 1160], [2020, 1260], [2040, 1420]];
  const MAR = [[2440, -40], ...COSTA, [2440, 1420]];
  const BAIA = [[1440, 700], [1520, 668], [1640, 655], [1780, 650], [1900, 648], [1990, 660], [1990, 790], [1880, 800], [1760, 812], [1620, 812], [1520, 800], [1440, 780]];
  const LAGOA = [930, 250, 92, 56];
  const RIO = [[-40, 664], [140, 640], [300, 690], [450, 655], [620, 702], [800, 680], [980, 732], [1150, 700], [1300, 742], [1450, 740]];
  const CIDADE = [[1240, 110], [1880, 90], [1900, 150], [1930, 300], [1910, 420], [1925, 560], [1910, 640], [1700, 640], [1560, 652], [1440, 690], [1300, 690], [1236, 600]];
  const ITABUNA = [[60, 560], [440, 550], [450, 800], [80, 800]];
  const MANGUE = [[1210, 770], [1330, 760], [1450, 780], [1470, 860], [1350, 890], [1220, 860]];
  const FAZ_ROCA = [[250, 380], [520, 380], [540, 500], [270, 510]];
  const SITIO = [[40, 400], [210, 390], [220, 500], [50, 510]];
  const PISTA = [1380, 950, 400, 26];
  // estradas (asfalto) e caminhos de terra
  const BR = [[420, 610], [600, 585], [780, 565], [1000, 585], [1120, 566], [1250, 548], [1330, 545]];
  const COSTEIRA = [[1630, 640], [1630, 820], [1660, 870], [1760, 900], [1800, 980], [1830, 1100], [1880, 1200], [1930, 1270], [1980, 1320]];
  const AV_AERO = [[1620, 870], [1560, 900]];
  const ESTR_CEM = [[1560, 900], [1420, 930], [1290, 990]];
  const TERRA = [[[330, 600], [240, 520], [130, 470]], [[390, 600], [400, 520], [390, 440]], [[780, 565], [840, 440], [900, 330], [930, 300]], [[1000, 585], [1010, 700], [1000, 820]], [[1000, 820], [900, 870], [820, 900]], [[600, 585], [620, 470], [640, 300]]];
  // ruas da cidade (pedra) e de Itabuna
  const RUAS = [[[1250, 230], [1920, 230]], [[1250, 360], [1915, 360]], [[1250, 490], [1920, 490]], [[1250, 620], [1910, 620]], [[1250, 120], [1250, 640]], [[1430, 110], [1430, 650]], [[1630, 105], [1630, 650]], [[1800, 100], [1800, 640]],
    [[80, 610], [440, 610]], [[90, 760], [440, 760]], [[180, 560], [180, 800]], [[320, 560], [320, 800]]];

  // altura de cada desenho (a placa do nome fica logo em cima dele, sem cair no lugar de trás)
  const ALTO = { 87: 118, 73: 84, 60: 84, 61: 84, 67: 86, 66: 64, 85: 68, 83: 56, 69: 50, 79: 46, 82: 48, 86: 48, 71: 54, 75: 44, 84: 40, 74: 40, 89: 34, 63: 40, 62: 40, 64: 42, 65: 56, 72: 38, 68: 40, 70: 36, 80: 36, 81: 34, 88: 32, 76: 22, 77: 32, 78: 30 };
  // onde cada lugar fica (centro da base do desenho, px do mapa)
  const LUGAR = {
    63: [130, 460], 64: [250, 600], 62: [400, 430], 79: [640, 250], 76: [930, 236], 89: [790, 560],
    77: [640, 728], 85: [1010, 836], 86: [830, 912], 78: [1330, 836], 65: [1160, 552],
    72: [1340, 214], 71: [1840, 168], 73: [1985, 252],
    69: [1340, 344], 61: [1530, 344], 60: [1880, 334],
    70: [1340, 474], 83: [1530, 474], 68: [1715, 474],
    87: [1340, 604], 82: [1530, 604], 66: [1860, 640],
    67: [1630, 736], 81: [1560, 930], 80: [1900, 900], 88: [1260, 1000], 74: [1830, 1110], 84: [2160, 1040], 75: [1975, 1300]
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

  // desenhos novos que combinam com a geografia de verdade (a lagoa e a ponte agora são terreno)
  function desenhoExtra(id, x, y) {
    if (id === 76) return (P) => { const R = P.R; // trapiche de madeira na beira da lagoa, canoa e placa
      for (let k = 0; k < 5; k++) R(x - 30 + k * 12, y - 2, 3, 10, '#5a3820'); R(x - 34, y - 6, 56, 5, '#a8784a'); for (let k = 0; k < 56; k += 5) R(x - 34 + k, y - 6, 1, 5, '#7a4a2a'); R(x - 34, y - 6, 56, 1, '#d8a878');
      R(x + 8, y + 10, 30, 4, '#7a4a2a'); R(x + 10, y + 9, 26, 2, '#a8643a'); R(x + 22, y + 4, 1, 6, '#5a3820'); R(x + 18, y + 3, 9, 1, '#5a3820'); P.placa(x - 40, y - 6, '#3c8a5a'); P.arvore(x + 40, y - 6, 1.1, 'verde', 76); P.coqueiro(x - 48, y - 4); };
    if (id === 67) return (P) => { const R = P.R; // mastro da ponte estaiada com os estais em leque até o tabuleiro
      P.sombra(x + 8, y + 4, 20, 4, .25); R(x - 3, y - 74, 6, 76, '#e8e8e2'); R(x - 3, y - 74, 2, 76, '#ffffff'); R(x + 2, y - 74, 1, 76, '#a8a8a2'); R(x - 4, y - 78, 8, 4, '#c8c8c0'); R(x - 1, y - 82, 2, 4, '#c43c3a');
      for (let k = 1; k <= 5; k++) for (const s of [-1, 1]) { const ex = x + s * k * 9, ey = y - 6; const n = 30; for (let i = 0; i <= n; i++) R(x + (ex - x) * i / n, y - 70 + k * 3 + (ey - (y - 70 + k * 3)) * i / n, 1, 1, '#d8d8d2'); } };
    if (id === 66) return (P) => { const R = P.R; // o Cristo de braços abertos na pedra da beira da baía
      P.sombra(x + 6, y + 2, 20, 5, .3); P.circ(x, y - 4, 20, '#5a6066', 7); P.circ(x - 2, y - 6, 17, '#8a9096', 5); R(x - 8, y - 10, 10, 1, '#c8ccd0');
      R(x - 7, y - 20, 14, 10, '#c8c4bc'); R(x - 7, y - 20, 14, 2, '#e8e4dc'); R(x - 9, y - 22, 18, 3, '#a8a49c');
      R(x - 3, y - 54, 6, 34, '#f2f2ee'); R(x + 1, y - 54, 2, 34, '#c8c8c0'); R(x - 20, y - 48, 40, 5, '#f2f2ee'); R(x - 20, y - 44, 40, 1, '#c8c8c0'); R(x - 3, y - 60, 6, 6, '#e8e2d8'); R(x - 4, y - 30, 8, 10, '#e8e8e2'); };
    return null;
  }

  function def(o) {
    const NOS = NOS0(), ids = Object.keys(NOS).map(Number).filter((id) => LUGAR[id]);
    const cenaNome = (id) => { try { return window.IlheusLore?.ROTA?.find((r) => r.cena === id)?.nome; } catch (e) { return null; } };
    const locais = ids.map((id) => { const [x, y] = LUGAR[id], vis = o.visitados.has(id) || id === o.atual;
      return { id: 'c' + id, cena: id, nome: cenaNome(id) || NOS[id][2], sub: vis ? 'Já passou por aqui' : 'Ainda não descoberto', caixa: [Math.round(x - 56), Math.round(y - (ALTO[id] || 60) - 8), 112, (ALTO[id] || 60) + 26],
        descricao: vis ? 'Um lugar de Ilhéus que você já conhece. Dá para voltar quando quiser.' : 'Você ainda não chegou aqui. A história leva até lá.',
        atual: id === o.atual, estado: id === o.atual ? { ok: true } : !vis ? { ok: false, motivo: 'Lugar ainda não descoberto.' } : !o.pode ? { ok: false, motivo: 'Agora não dá para viajar. Termine o que está fazendo.' } : { ok: true },
        previa: previa(id), desenho: desenhoExtra(id, x, y) || desenhoDe(id, Math.round(x), Math.round(y)) }; });
    const caixas = locais.map((L) => [L.caixa[0] + 10, L.caixa[1] + 6, L.caixa[2] - 20, L.caixa[3] - 10]), livreDeLugar = (x, y, m = 10) => !caixas.some(([bx, by, bw, bh]) => x > bx - m && x < bx + bw + m && y > by - m && y < by + bh + m);
    const naRua = (x, y, m) => RUAS.some((r) => dLinha(x, y, r) < m) || dLinha(x, y, BR) < m + 6 || dLinha(x, y, COSTEIRA) < m + 6 || TERRA.some((r) => dLinha(x, y, r) < m);
    const COSTA_PTS = []; // espuma das ondas (preenchida no chão)
    const ROTAS = [BR.slice(), BR.slice().reverse(), COSTEIRA.slice(), COSTEIRA.slice().reverse(), RUAS[1][0] && [RUAS[1][0], RUAS[1][1]], [RUAS[2][1], RUAS[2][0]], [RUAS[5][0], RUAS[5][1]], [RUAS[7][0], RUAS[7][1]]];
    const trilhos = ROTAS.map((pl) => { const ac = [0]; for (let k = 1; k < pl.length; k++) ac.push(ac[k - 1] + Math.hypot(pl[k][0] - pl[k - 1][0], pl[k][1] - pl[k - 1][1])); const tot = ac[ac.length - 1];
      return (u) => { const d = (((u % 1) + 1) % 1) * tot; let i = 1; while (i < ac.length - 1 && ac[i] < d) i++; const a = pl[i - 1], b = pl[i], k = (d - ac[i - 1]) / ((ac[i] - ac[i - 1]) || 1); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, b[0] - a[0], b[1] - a[1]]; }; });
    const VEIC = Array.from({ length: 16 }, (_, k) => ({ r: k % trilhos.length, u: h(k, 5), v: (k % trilhos.length < 4 ? .012 : .03) * (.7 + h(k, 6) * .6), tipo: k % 5 === 0 ? 'onibus' : k % 7 === 3 ? 'caminhao' : 'carro', cor: ['#c43c3a', '#2c5a9e', '#f2f2ee', '#e8b030', '#3c8a5a', '#5a5e64', '#8a3a8a'][k % 7] }));

    return {
      chave: 'ilheus2d-v2', titulo: 'MAPA DE ILHÉUS', subtitulo: 'A roça, Itabuna, a BR-415 e Ilhéus inteira até Olivença. Os lugares que você já visitou viram viagem rápida.', lajotas: [MW / 16, MH / 16], botao: 'IR PRA LÁ ▶',
      relevo: true,
      terreno: (T) => {
        const P = (pl, o2) => T.poli(pl.map(J), o2);
        // serra de Mata Atlântica a oeste/norte (dois degraus) e a mata do sul
        P(SERRA, { nivel: 2, tipo: 'mata' }); P(SERRA2, { nivel: 3, tipo: 'mata' }); P(MATA_SUL, { nivel: 2, tipo: 'mata' }); P(MATA_SUL2, { nivel: 3, tipo: 'mata' });
        P(MORRO, { nivel: 2, tipo: 'grama' }); P(MORRO_CEM, { nivel: 2, tipo: 'grama' }); P(MORRO_MIL, { nivel: 2, tipo: 'grama' });
        // roças de cacau em fileira na fazenda, o pasto do sítio
        P(FAZ_ROCA, { tipo: 'plantacao' }); P(SITIO, { tipo: 'campo' }); P([[460, 860], [700, 840], [720, 940], [470, 950]], { tipo: 'campo' });
        // cidade (quadras de calçada) e Itabuna
        P(CIDADE, { tipo: 'calcada' }); P(ITABUNA, { tipo: 'calcada' }); P([[1090, 520], [1236, 520], [1236, 580], [1090, 585]], { tipo: 'calcada' });
        // o mar a leste, a baía do Pontal, a lagoa e o rio
        P(MAR, { nivel: 0 }); P(BAIA, { nivel: 0 });
        T.oval(LAGOA[0] / 16, LAGOA[1] / 16, LAGOA[2] / 16, LAGOA[3] / 16, { nivel: 0 });
        T.curva(RIO.map(J), 2.3, { nivel: 0 }); T.curva([[930, 250], [980, 350], [1000, 450], [1020, 560], [1060, 650], [1100, 715]].map(J), 1.1, { nivel: 0 }); T.ret(1010 / 16, 560 / 16, 24 / 16, 30 / 16, { nivel: 1, tipo: 'asfalto' }); // o riacho da lagoa até o rio
        // areia: a costa inteira, a beira norte da baía e o sul
        T.curva(COSTA.map(([x, y]) => [(x - 22) / 16, y / 16]), 3.4, { tipo: 'areia' }); T.curva([[1520, 650], [1700, 642], [1900, 640]].map(J), 1.6, { tipo: 'areia' }); T.curva([[1560, 820], [1760, 822], [1940, 806]].map(J), 2, { tipo: 'areia' });
        P(MANGUE, { tipo: 'mata' }); for (const ca of [[[1220, 806], [1290, 822], [1370, 800], [1460, 818]], [[1290, 884], [1320, 846], [1350, 790]], [[1400, 880], [1420, 840], [1440, 790]]]) T.curva(ca.map(J), .7, { nivel: 0 }); // canais de maré
        T.ret(700 / 16, 770 / 16, 90 / 16, 46 / 16, { tipo: 'campo' }); // campinho de várzea
        // píer do porto entrando no mar e a ponta de pedra do farol
        T.ret(1880 / 16, 140 / 16, 180 / 16, 26 / 16, { nivel: 1, tipo: 'calcada' }); T.ret(2030 / 16, 120 / 16, 20 / 16, 70 / 16, { nivel: 1, tipo: 'calcada' });
        T.oval(1985 / 16, 250 / 16, 3.4, 2.8, { nivel: 1, tipo: 'pedra' });
        // ruas, BR-415, estrada da costa, caminhos de terra e a pista do aeroporto
        for (const r of RUAS) T.linha(r.map(J), 1.3, { tipo: 'pedra' });
        T.curva(BR.map(J), 2, { tipo: 'asfalto' }); T.curva(COSTEIRA.map(J), 1.8, { tipo: 'asfalto' }); T.curva(AV_AERO.map(J), 1.4, { tipo: 'asfalto' }); T.curva(ESTR_CEM.map(J), 1.2, { tipo: 'chao' });
        for (const r of TERRA) T.curva(r.map(J), 1.1, { tipo: 'chao' });
        T.ret(PISTA[0] / 16, PISTA[1] / 16, PISTA[2] / 16, PISTA[3] / 16, { tipo: 'pista' }); T.ret(1480 / 16, 900 / 16, 160 / 16, 40 / 16, { tipo: 'calcada' });
        // a ponte da baía (tabuleiro) e as pontes do rio em Itabuna e na estrada da fábrica
        T.ret(1618 / 16, 640 / 16, 24 / 16, 186 / 16, { nivel: 1, tipo: 'asfalto' }); T.ret(310 / 16, 620 / 16, 22 / 16, 100 / 16, { nivel: 1, tipo: 'asfalto' }); T.ret(996 / 16, 690 / 16, 20 / 16, 80 / 16, { nivel: 1, tipo: 'chao' });
      },
      chao: (P, c, Tr) => { const R = P.R, px = Tr.px, W = px.W, lv = px.lv;
        const ag = (x, y) => x >= 0 && y >= 0 && x < W && y < px.H && lv[y * W + x] === 0;
        // faixas da BR e da costeira, faixa de pedestre e a pintura da pista
        for (const r of Tr.ruas) if (r.tipo === 'asfalto') r.pl.forEach(([x, y], k) => { if (k % 9 < 4) R(x, y, 2, 1, '#f2e2a0'); });
        { const [x0, y0, w] = PISTA; for (let k = 10; k < w - 20; k += 22) R(x0 + k, y0 + 12, 12, 2, '#f2f2ee'); for (let k = 0; k < 6; k++) { R(x0 + 4, y0 + 3 + k * 4, 8, 2, '#f2f2ee'); R(x0 + w - 12, y0 + 3 + k * 4, 8, 2, '#f2f2ee'); } }
        // a ponte: guarda-corpo, postes e pilares na água
        for (let y = 640; y < 826; y += 2) { R(1616, y, 2, 2, '#e8e8e2'); R(1642, y, 2, 2, '#e8e8e2'); }
        for (let y = 640; y < 826; y += 4) R(1629, y, 2, 2, '#f2e2a0');
        for (const [x0, y0, hh] of [[310, 620, 100], [996, 690, 80]]) for (let y = y0; y < y0 + hh; y += 2) { R(x0 - 2, y, 2, 2, '#c8c4bc'); R(x0 + (x0 === 310 ? 22 : 20), y, 2, 2, '#c8c4bc'); }
        // lama e raízes do manguezal, rochas do farol
        for (let k = 0; k < 900; k++) { const x = 1210 + h(k, 71) * 270, y = 760 + h(k, 72) * 140; if (!dentro(x, y, MANGUE) || ag(Math.round(x), Math.round(y))) continue; R(x, y, 3 + h(k, 73) * 4, 1, h(k, 74) > .5 ? '#5a4a32' : '#6a5a3a'); }
        for (let k = 0; k < 60; k++) { const a = h(k, 75) * 6.28, rr = 20 + h(k, 76) * 40, x = 1985 + Math.cos(a) * rr * 1.2, y = 252 + Math.sin(a) * rr * .8; if (!ag(Math.round(x), Math.round(y))) continue; P.circ(x, y, 4 + h(k, 77) * 4, '#5a6066', 3); P.circ(x - 1, y - 1, 3, '#8a9096', 2); }
        // calçadão de ondas na orla (pedra portuguesa) na beira da cidade
        for (let y = 140; y < 640; y += 2) { const x0 = Math.round(1928 + (y > 290 && y < 560 ? -12 : 0)); for (let x = x0 - 40; x < x0 - 26; x++) { const i = y * W + x; if (lv[i] !== 1) continue; R(x, y, 1, 1, Math.floor((x + Math.sin(y * .25) * 3) / 3) % 2 ? '#2a2a2a' : '#f2efe6'); } }
        // a cachoeira da serra caindo na lagoa (fixa; a espuma anima)
        for (let k = 0; k < 10; k++) R(904 + k * 2, 156, 2, 40, k % 3 ? '#bfe8ff' : '#ffffff');
        // pontos de espuma ao longo de toda a costa (onde a areia encontra o mar ou a baía)
        for (let y = 2; y < px.H - 2; y += 3) for (let x = 1400; x < W - 2; x += 3) { if (ag(x, y)) continue; const n = ag(x + 3, y) ? [1, 0] : ag(x - 3, y) ? [-1, 0] : ag(x, y + 3) ? [0, 1] : ag(x, y - 3) ? [0, -1] : null; if (n && px.ty[y * W + x] === 5) COSTA_PTS.push([x, y, n[0], n[1], h(x, y) * 6]); }
      },
      objetos: (add, Tr) => {
        const tipo = (x, y) => { try { return Tr.tipoEm(x, y); } catch (e) { return null; } }, niv = (x, y) => { try { return Tr.nivelEm(x, y); } catch (e) { return 1; } };
        const ocup = []; const cabe = (x, y, r) => { if (!livreDeLugar(x, y, r)) return false; for (const [ox, oy, or] of ocup) if (Math.abs(ox - x) < or + r && Math.abs(oy - y) < (or + r) * .7) return false; ocup.push([x, y, r]); return true; };
        const terraFirme = (x, y) => niv(x, y) > 0 && niv(x, y - 14) === niv(x, y) && niv(x, y + 4) === niv(x, y) && niv(x - 8, y) === niv(x, y) && niv(x + 8, y) === niv(x, y);
        // 1) a cidade: sobrados coloniais coloridos e prédios nas quadras, sempre com a frente para a rua de baixo
        const CORES = ['#f2c4dc', '#bfe8c8', '#f2e2a8', '#bfd8f2', '#f6f0e0', '#ffb88a', '#c8b8f0', '#9ae0d0'], TELHA = ['#c8544a', '#b84a3a', '#d0683a', '#a8482a'];
        const QUADRAS = []; { const ys = [100, 230, 360, 490, 620], xs = [1250, 1430, 1630, 1800, 1930]; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) QUADRAS.push([xs[j] + 12, ys[i] + 14, xs[j + 1] - xs[j] - 24, ys[i + 1] - ys[i] - 28]); }
        QUADRAS.push([92, 572, 76, 26], [192, 572, 116, 26], [332, 572, 100, 26], [92, 624, 76, 120], [192, 624, 116, 120], [332, 624, 100, 120]);
        for (const [qx, qy, qw, qh] of QUADRAS) for (let ry = qy + qh; ry > qy + 22; ry -= 30) for (let x = qx; x < qx + qw - 18;) { const w = 20 + Math.floor(h(x, ry) * 14), hh = 26 + Math.floor(h(ry, x) * 6), cx = x + w / 2;
          if (x + w > qx + qw) break; if (tipo(cx, ry) === 'calcada' && niv(cx, ry) === 1 && niv(cx, ry - hh) === 1 && !naRua(cx, ry - 6, 8) && cabe(cx, ry - 10, w / 2)) { const k = Math.floor(h(x * 3, ry * 7) * 1000);
            if (h(x, ry * 3) < .78) add(ry, (Pp) => Pp.casa(x, ry - hh, w, hh, { telhado: TELHA[k % 4], parede: CORES[k % 8], madeira: false, janelas: w > 26 ? [4, w - 10] : [4], porta: Math.round(w / 2) - 4 }));
            else add(ry, (Pp) => Pp.predio(x, ry - hh - 14, w + 4, hh + 14, { parede: CORES[(k + 3) % 8], fachada: 16, porta: k % 2 === 0, caixa: w > 24 })); }
          x += w + 2; }
        // 2) morro com casinhas coloridas empilhadas (favela) na entrada da cidade
        for (let k = 0; k < 140; k++) { const x = 1340 + h(k, 81) * 150, y = 350 + h(k, 82) * 160; if (!dentro(x, y, MORRO) || niv(x, y) !== 2 || niv(x, y - 16) !== 2 || !cabe(x, y, 9)) continue; const cor = CORES[k % 8], tel = k % 3 ? '#9a9a96' : TELHA[k % 4];
          add(y, (Pp) => { const R = Pp.R; Pp.sombra(x + 4, y, 10, 2, .22); R(x - 8, y - 12, 16, 12, cor); R(x - 8, y - 12, 16, 1, shadeHex(cor, 1.15)); R(x + 6, y - 12, 2, 12, shadeHex(cor, .78)); R(x - 9, y - 16, 18, 5, tel); R(x - 9, y - 16, 18, 1, shadeHex(tel, 1.2)); R(x - 5, y - 9, 3, 3, '#3a5a8a'); R(x + 1, y - 8, 4, 8, '#5a3220'); if (k % 4 === 0) { R(x - 4, y - 20, 6, 4, '#3c6aa8'); } }); }
        // 3) o porto: contêineres empilhados, guindaste (a lança gira no animar), armazéns
        for (let k = 0; k < 18; k++) { const x = 1880 + (k % 6) * 22, y = 132 - Math.floor(k / 6) * 0 + (k >= 12 ? -14 : k >= 6 ? 0 : 14); const cor = ['#c84a2a', '#2a6ab8', '#3a8a4a', '#d8a020', '#8a3a8a', '#e86a2a'][k % 6]; if (!livreDeLugar(x, y, 0)) continue;
          add(y, (Pp) => { const R = Pp.R; R(x, y - 10, 20, 10, cor); R(x, y - 10, 20, 2, shadeHex(cor, 1.3)); for (let i = 2; i < 20; i += 3) R(x + i, y - 8, 1, 7, shadeHex(cor, .75)); R(x, y - 1, 20, 1, shadeHex(cor, .5)); }); }
        // 4) beira da praia: coqueiros na areia, guarda-sóis e barracas perto da orla e de Olivença; jangadas na areia da vila
        for (let k = 0; k < 900; k++) { const x = 1380 + h(k, 91) * 700, y = h(k, 92) * MH; if (tipo(x, y) !== 'areia' || niv(x, y) !== 1 || naRua(x, y, 6)) continue; const q = h(k, 93);
          if (q < .5 && terraFirme(x, y) && cabe(x, y, 7)) add(y, (Pp) => Pp.coqueiro(x, y));
          else if (q < .78 && cabe(x, y, 8) && (y < 640 || y > 1150 || (y > 860 && y < 940))) { const cor = ['#e8433a', '#3c6aa8', '#f2c94c', '#3aa86a', '#ff7ab0'][k % 5]; add(y, (Pp) => { const R = Pp.R; R(x, y - 12, 1, 12, '#7a7a7a'); for (let j = 0; j < 11; j++) R(x - 6 + j * 1.2, y - 13 + Math.abs(j - 5) * .5, 2, 2, j % 2 ? '#f2f2ee' : cor); R(x - 5, y + 1, 10, 3, '#f2efe6'); Pp.sombra(x + 2, y + 2, 7, 2, .15); }); }
          else if (q < .86 && y > 860 && y < 960 && cabe(x, y, 10)) add(y, (Pp) => { const R = Pp.R; R(x - 10, y - 3, 20, 4, '#a8784a'); for (let j = 0; j < 20; j += 3) R(x - 10 + j, y - 3, 1, 4, '#7a4a2a'); R(x - 1, y - 16, 1, 13, '#5a3820'); for (let j = 0; j < 10; j++) R(x, y - 16 + j, Math.round((10 - j) * .8), 1, '#f2efe6'); }); }
        // 5) o manguezal: árvores de raiz em arco saindo da lama
        for (let k = 0; k < 260; k++) { const x = 1210 + h(k, 101) * 270, y = 760 + h(k, 102) * 140; if (!dentro(x, y, MANGUE) || niv(x, y) !== 1 || !cabe(x, y, 8)) continue;
          add(y, (Pp) => { const R = Pp.R; Pp.sombra(x + 3, y + 1, 12, 3, .22); for (const s of [-8, -5, -2, 2, 5, 8]) { const n = 6; for (let q = 0; q <= n; q++) { const u = q / n; R(x + s * u, y - 7 + u * 7 - Math.sin(u * Math.PI) * 3, 1, 1, q % 2 ? '#6a4a2a' : '#5a3820'); } }
            R(x - 1, y - 12, 2, 6, '#6a4a2a'); R(x + 2, y - 15, 1, 4, '#6a4a2a'); Pp.circ(x, y - 15, 12, '#1a4020', 4); Pp.circ(x - 1, y - 16, 10, '#2a5e2a', 3); Pp.circ(x - 4, y - 17, 5, '#3f7a34', 2); R(x + 6, y - 12, 1, 4, '#4a6a2a'); R(x - 7, y - 12, 1, 3, '#4a6a2a'); }); }
        // sítios espalhados: casinha, cerca, mamoeiro, horta e galinhas (o interior não fica vazio)
        for (const [x, y] of [[560, 470], [720, 430], [520, 830], [880, 790], [1180, 880], [960, 990], [1450, 1070], [1620, 1090], [1300, 1160], [1150, 420], [1060, 330], [210, 860]]) { if (niv(x, y) !== 1 || !livreDeLugar(x, y, 20) || !cabe(x, y, 30)) continue; const k = Math.floor(h(x, y) * 100);
          add(y, (Pp) => { Pp.casa(x - 14, y - 24, 28, 24, { telhado: ['#c8544a', '#b84a3a', '#9a4a34'][k % 3], parede: ['#f2e2b8', '#f6f0e0', '#bfe8c8', '#f2c4dc'][k % 4], madeira: true, janelas: [4], porta: 16, chamine: k % 2 === 0 }); Pp.cercaH(x - 30, y + 14, 60); Pp.mamoeiro(x + 24, y + 4);
            const R = Pp.R; for (let r = 0; r < 3; r++) for (let q = 0; q < 6; q++) R(x - 34 + q * 4, y + 2 + r * 4, 3, 2, r % 2 ? '#3f8a30' : '#58a83c'); for (let g = 0; g < 3; g++) { R(x + 6 + g * 6, y + 8, 3, 2, '#f6f6f0'); R(x + 8 + g * 6, y + 7, 1, 1, '#e8433a'); } }); }
        // campinho de várzea com as traves
        add(816, (Pp) => { const R = Pp.R; R(744, 772, 1, 42, '#f2f2ee'); for (const gx of [702, 784]) { R(gx, 786, 1, 14, '#f2f2ee'); R(gx + (gx < 740 ? 0 : -4), 786, 5, 1, '#f2f2ee'); R(gx + (gx < 740 ? 0 : -4), 800, 5, 1, '#f2f2ee'); } });
        // 6) a mata: muitas árvores na serra e no sul (mais escuras em cima), cabruca com cacau na sombra, ipês floridos na beira
        for (let i = 0; i < 9000; i++) { const x = 6 + h(i, 1) * (MW - 12), y = 20 + h(i, 2) * (MH - 24); const tp = tipo(x, y), nv = niv(x, y), k = h(i, 3); if (nv <= 0) continue;
          if (tp === 'mata' && !dentro(x, y, MANGUE)) { if (!terraFirme(x, y) || naRua(x, y, 10) || !cabe(x, y, 9)) continue; const cab = Math.hypot(x - 640, (y - 250) * 1.3) < 190;
            add(y, (Pp) => (cab && k < .55 ? Pp.cacaueiro(x, y, .85 + k * .3, i) : k < .025 ? Pp.arvore(x, y, 1.1, ['amarela', 'rosa', 'roxa'][i % 3], i) : k < .2 ? Pp.coqueiro(x, y) : Pp.arvore(x, y, .9 + k * .5, nv >= 3 || k > .6 ? 'escura' : 'verde', i))); }
          else if (tp === 'plantacao') { if (k < .5 && terraFirme(x, y) && cabe(x, y, 7)) add(y, (Pp) => (k < .42 ? Pp.cacaueiro(x, y, .8 + k * .4, i) : Pp.arvore(x, y, 1.3, 'escura', i))); }
          else if (tp === 'campo') { if (k < .05 && terraFirme(x, y) && cabe(x, y, 8)) add(y, (Pp) => Pp.arvore(x, y, .9, 'verde', i)); else if (k < .09 && cabe(x, y, 6)) add(y, (Pp) => { const R = Pp.R, cor = k < .07 ? '#f2efe6' : '#7a4a2a'; Pp.sombra(x + 2, y + 1, 6, 2, .2); R(x - 5, y - 6, 10, 5, cor); R(x + 4, y - 7, 3, 3, cor); R(x - 4, y - 1, 1, 2, '#3a2a1a'); R(x + 2, y - 1, 1, 2, '#3a2a1a'); if (cor === '#f2efe6') { R(x - 2, y - 5, 3, 2, '#3a2a1a'); } }); }
          else if (tp === 'grama' || tp === null) { if (naRua(x, y, 8) || !terraFirme(x, y)) continue; if (k < .13 && cabe(x, y, 9)) add(y, (Pp) => (k < .07 ? Pp.arvore(x, y, .9 + k * 3, i % 9 === 0 ? 'amarela' : i % 13 === 0 ? 'laranja' : 'verde', i) : k < .075 ? Pp.coqueiro(x, y) : Pp.arbusto(x, y, i, k < .09 ? '#ff6ab8' : null))); else if (k < .14 && cabe(x, y, 5)) add(y, (Pp) => Pp.flores(x, y, ['#ff6ab8', '#ffe14a', '#ffffff'])); } }
        // 7) o sítio e a fazenda: cercas, curral; o cemitério: túmulos e cruzes no morro
        add(510, (Pp) => { Pp.cercaH(44, 512, 170); }); add(400, (Pp) => Pp.cercaH(44, 398, 160)); add(500, (Pp) => Pp.cercaH(256, 512, 270));
        for (let k = 0; k < 26; k++) { const x = 1175 + (k % 9) * 18 + (Math.floor(k / 9) % 2) * 9, y = 960 + Math.floor(k / 9) * 22; if (!livreDeLugar(x, y, 0) || niv(x, y) !== 2) continue; add(y, (Pp) => { const R = Pp.R; R(x - 3, y - 9, 6, 9, '#c8c4bc'); R(x - 3, y - 9, 6, 2, '#e8e4dc'); if (k % 3 === 0) { R(x - 1, y - 15, 2, 6, '#a8a49c'); R(x - 3, y - 13, 6, 2, '#a8a49c'); } R(x - 4, y, 8, 1, 'rgba(0,0,0,.25)'); }); }
        // 8) postes na BR e na costeira, placas
        for (const rota of [BR, COSTEIRA]) for (let i = 1; i < rota.length; i++) { const [x0, y0] = rota[i - 1], [x1, y1] = rota[i], n = Math.floor(Math.hypot(x1 - x0, y1 - y0) / 70); for (let k = 0; k < n; k++) { const x = x0 + (x1 - x0) * k / n + 22, y = y0 + (y1 - y0) * k / n - 14; if (niv(x, y) === 1 && livreDeLugar(x, y, 4)) add(y, (Pp) => Pp.poste(x, y)); } }
        // 9) aeroporto: terminal e aviões parados
        add(934, (Pp) => { Pp.predio(1490, 900, 60, 34, { parede: '#e8eef2', topo: '#9aa0a6', fachada: 14, faixa: '#2c5a9e' }); });
        for (const [ax, ay] of [[1440, 990], [1690, 992]]) add(ay, (Pp) => { const R = Pp.R; Pp.sombra(ax + 6, ay + 2, 22, 4, .25); R(ax - 20, ay - 6, 40, 6, '#f2f4f6'); R(ax - 20, ay - 6, 40, 1, '#ffffff'); R(ax - 4, ay - 16, 8, 26, '#e8eaee'); R(ax + 16, ay - 12, 3, 8, '#c43c3a'); for (let k = 0; k < 5; k++) R(ax - 14 + k * 6, ay - 4, 3, 2, '#3a5a8a'); });
        // 10) a Firma: muro, câmeras e o outdoor na entrada da BR (fica mais presente com a história)
        add(548, (Pp) => { const R = Pp.R, x = 880, y = 556; R(x, y - 26, 2, 26, '#3a3a3a'); R(x + 30, y - 26, 2, 26, '#3a3a3a'); R(x - 6, y - 46, 44, 22, '#2a2a2e'); R(x - 4, y - 44, 40, 18, '#f2c94c'); R(x - 2, y - 42, 12, 14, '#c8962a'); R(x + 1, y - 38, 2, 2, '#1c1c1c'); R(x + 5, y - 38, 2, 2, '#1c1c1c'); R(x + 13, y - 40, 22, 2, '#5a3a1a'); R(x + 13, y - 36, 18, 2, '#5a3a1a'); R(x + 13, y - 32, 20, 2, '#5a3a1a'); });
      },
      animarChao: (P, t) => { const R = P.R, c = P.c;
        // ondas batendo na costa inteira e na baía
        c.fillStyle = '#ffffff'; for (const [x, y, nx, ny, f] of COSTA_PTS) { const s = Math.sin(t * 2.2 + f + y * .02), o = 2 + s * 2.4; c.globalAlpha = .45 + s * .35; c.fillRect(Math.round(x + nx * o), Math.round(y + ny * o), 2, 2); } c.globalAlpha = 1;
        // linhas de onda chegando do mar aberto
        for (let k = 0; k < 26; k++) { const y = 20 + k * 52 + Math.sin(t * .4 + k) * 6, f = (t * .18 + h(k, 31)) % 1, x = 2380 - f * 380; if (x < 1960 + (y > 640 && y < 800 ? -40 : 0)) continue; c.globalAlpha = Math.sin(f * Math.PI) * .6; R(x, y, 14 + h(k, 32) * 12, 1, '#e2f4ff'); R(x + 3, y - 1, 6, 1, '#ffffff'); } c.globalAlpha = 1;
        // o rio correndo (brilhos descendo a correnteza) e o riacho
        for (let k = 0; k < 40; k++) { const u = (t * .03 + k / 40) % 1, n = RIO.length - 1, s = u * n, i = Math.floor(s), q = s - i, a = RIO[i], b = RIO[Math.min(n, i + 1)], x = a[0] + (b[0] - a[0]) * q, y = a[1] + (b[1] - a[1]) * q + (h(k, 33) - .5) * 14; c.globalAlpha = .7; R(x, y, 4, 1, '#e2f4ff'); } c.globalAlpha = 1;
        // espuma da cachoeira na lagoa
        for (let k = 0; k < 10; k++) { const f = (t * 1.4 + h(k, 34)) % 1; c.globalAlpha = 1 - f; R(902 + h(k, 35) * 24, 194 + f * 10, 3, 2, '#ffffff'); } c.globalAlpha = 1;
        for (let k = 0; k < 6; k++) { const f = (t * 3 + k / 6) % 1; R(904 + k * 3, 156 + f * 38, 2, 4, '#ffffff'); }
      },
      animar: (P, t, dt) => { const R = P.R, c = P.c;
        // carros, ônibus e caminhões nas estradas e nas ruas
        for (const v of VEIC) { v.u = (v.u + v.v * (dt || .016) * .5) % 1; const [x, y, dx, dy] = trilhos[v.r](v.u); const hor = Math.abs(dx) >= Math.abs(dy), dir = dx >= 0 ? 1 : -1, cx = Math.round(x), cy = Math.round(y);
          if (hor) { const L = v.tipo === 'onibus' ? 22 : v.tipo === 'caminhao' ? 18 : 12; R(cx - L / 2, cy - 1, L, 2, 'rgba(0,0,0,.3)'); R(cx - L / 2, cy - 8, L, 7, v.tipo === 'onibus' ? '#e8833a' : v.cor); R(cx - L / 2, cy - 8, L, 1, '#ffffff66');
            if (v.tipo === 'onibus') for (let k = 0; k < 4; k++) R(cx - 9 + k * 5, cy - 7, 3, 3, '#bfe0f0'); else if (v.tipo === 'caminhao') { R(cx + dir * 4 - 3, cy - 8, 6, 7, '#5a5e64'); R(cx - dir * 4 - 6, cy - 12, 12, 11, '#f2efe6'); } else { R(cx - 3, cy - 11, 7, 4, v.cor); R(cx - 2, cy - 10, 5, 2, '#bfe0f0'); }
            R(cx - L / 2 + 2, cy - 2, 3, 2, '#1c1c1c'); R(cx + L / 2 - 5, cy - 2, 3, 2, '#1c1c1c'); R(cx + dir * (L / 2) - (dir > 0 ? 1 : 0), cy - 6, 1, 2, '#fff2b0'); }
          else { R(cx - 4, cy - 10, 8, 12, v.tipo === 'onibus' ? '#e8833a' : v.cor); R(cx - 3, cy - 9 + (dy > 0 ? 6 : 0), 6, 3, '#bfe0f0'); R(cx - 4, cy + 2, 8, 1, 'rgba(0,0,0,.3)'); } }
        // o navio de carga chegando no porto e saindo de novo; barquinhos na baía; jangadas da vila; iate balançando
        { const f = (t * .012) % 1, ida = f < .5, k = ida ? f * 2 : 2 - f * 2, x = 2420 - k * 330, y = 150 + Math.sin(t * .8) * 1; if (k < .98 || true) { R(x - 40, y + 4, 80, 2, 'rgba(255,255,255,.4)'); R(x - 38, y - 6, 76, 10, '#2a3a5a'); R(x - 38, y - 6, 76, 2, '#c43c3a'); for (let j = 0; j < 6; j++) R(x - 30 + j * 10, y - 14, 9, 8, ['#c84a2a', '#2a6ab8', '#3a8a4a', '#d8a020', '#8a3a8a', '#e86a2a'][j]); R(x + 22, y - 22, 12, 16, '#f2efe6'); R(x + 24, y - 20, 8, 2, '#3a5a8a'); R(x + 28, y - 28, 3, 6, '#c43c3a'); if (Math.floor(t * 2) % 2) { c.globalAlpha = .5; R(x + 28, y - 34 - (t * 6 % 6), 4, 4, '#d8d8d8'); c.globalAlpha = 1; } } }
        for (let j = 0; j < 4; j++) { const a = t * (.06 + j * .01) + j * 1.7, x = 1700 + Math.cos(a) * (150 + j * 30), y = 728 + Math.sin(a) * 34; if (Math.abs(x - 1630) < 18) continue; const d = -Math.sin(a) >= 0 ? 1 : -1;
          c.globalAlpha = .5; for (let q = 1; q < 4; q++) R(x - d * (9 + q * 5), y + 3, 3, 1, '#ffffff'); c.globalAlpha = 1; R(x - 8, y, 16, 4, ['#f6f6f0', '#c43c3a', '#e8c24c', '#2c5a9e'][j]); R(x - 6, y + 4, 12, 1, '#5a3a2a'); R(x, y - 12, 1, 12, '#5a3820'); for (let q = 0; q < 11; q++) R(x + 1, y - 11 + q, Math.round((11 - q) * .6) + 1, 1, '#f6f6f0'); }
        for (let j = 0; j < 3; j++) { const x = 1990 + j * 40 + Math.sin(t * .3 + j) * 20, y = 880 + j * 26 + Math.sin(t * 1.3 + j) * 2; R(x - 7, y, 14, 3, '#a8784a'); R(x - 1, y - 12, 1, 12, '#5a3820'); for (let q = 0; q < 9; q++) R(x, y - 11 + q, Math.round((9 - q) * .7) + 1, 1, '#f2efe6'); }
        { const [x0, y0] = LUGAR[84], b = Math.round(Math.sin(t * 1.6) * 2); c.globalAlpha = .4; R(x0 - 46, y0 + 8, 92, 1, '#ffffff'); c.globalAlpha = 1; R(x0 + 50 + Math.sin(t) * 6, y0 + 4 + b, 10, 3, '#f6f6f0'); }
        // o avião: taxia, decola da pista, dá a volta sobre o mar e pousa
        { const ciclo = (t % 40) / 40, [x0, y0, w] = PISTA; let x, y, alt, dir = 1;
          if (ciclo < .15) { x = x0 + 20 + ciclo / .15 * (w * .6); y = y0 + 12; alt = 0; } else if (ciclo < .3) { const q = (ciclo - .15) / .15; x = x0 + 20 + w * .6 + q * 260; y = y0 + 12; alt = q * q * 90; } else if (ciclo < .7) { const q = (ciclo - .3) / .4, a = q * Math.PI * 2; x = x0 + w * .6 + 280 + Math.sin(a) * 220; y = y0 + 12 - Math.sin(a * .5) * 160; alt = 90; dir = Math.cos(a) >= 0 ? 1 : -1; } else if (ciclo < .85) { const q = (ciclo - .7) / .15; x = x0 + w * .6 + 280 - q * 300; y = y0 + 12; alt = 90 * (1 - q); dir = -1; } else { const q = (ciclo - .85) / .15; x = x0 + w * .6 - 20 - q * (w * .6 - 40); y = y0 + 12; alt = 0; dir = -1; }
          const s = alt > 40 ? 1.25 : 1; c.globalAlpha = .22; R(x - 10, y + 1, 20, 3, '#000'); c.globalAlpha = 1; const ay = y - alt; R(x - 12 * s, ay - 4, 24 * s, 5, '#f2f4f6'); R(x - 12 * s, ay - 4, 24 * s, 1, '#ffffff'); R(x - 3, ay - 10 * s, 6, 16 * s, '#e8eaee'); R(x - dir * 12 * s, ay - 9, 3, 6, '#c43c3a'); for (let k = 0; k < 4; k++) R(x - 8 + k * 5, ay - 3, 2, 2, '#3a5a8a'); }
        // o guindaste do porto girando a lança (degraus) e o contêiner pendurado
        { const gx = 1960, gy = 150, a = Math.floor(t * .5) % 4, ang = [0, .6, 1.2, .6][a]; R(gx - 2, gy - 50, 4, 50, '#e8b020'); R(gx - 6, gy - 4, 12, 4, '#5a5e64'); for (let k = 0; k < 40; k += 2) R(gx + Math.cos(ang) * k * 1.2 - 6, gy - 52 - Math.sin(ang) * k * .25, 2, 3, '#e8b020'); const cx = gx + Math.cos(ang) * 46 - 6, cy = gy - 52 - Math.sin(ang) * 10; R(cx, cy, 1, 22, '#2a2a2a'); R(cx - 8, cy + 22, 16, 8, '#c84a2a'); R(gx - 4, gy - 58, 8, 6, '#f2efe6'); }
        // o farol: luz girando em degraus
        { const [fx, fy] = LUGAR[73], q = Math.floor(t * 2) % 4, ang = q * Math.PI / 2 + .3; c.save(); c.globalAlpha = .28; c.fillStyle = '#fff6a0'; c.beginPath(); c.moveTo(fx, fy - 68); c.lineTo(fx + Math.cos(ang - .16) * 110, fy - 68 + Math.sin(ang - .16) * 50); c.lineTo(fx + Math.cos(ang + .16) * 110, fy - 68 + Math.sin(ang + .16) * 50); c.fill(); c.restore(); R(fx - 4, fy - 70, 8, 4, '#fff6a0'); }
        // fumaça: fábrica, casa da roça, Itabuna
        for (const [sx, sy, cor, n] of [[LUGAR[85][0] + 19, LUGAR[85][1] - 66, '#8a8a8a', 6], [LUGAR[63][0] + 14, LUGAR[63][1] - 40, '#d8d8d8', 4], [LUGAR[72][0] + 20, LUGAR[72][1] - 40, '#c8c8c8', 3]]) for (let k = 0; k < n; k++) { const f = (t * .35 + k / n) % 1; c.globalAlpha = (1 - f) * .55; P.circ(sx + f * 18 + Math.sin(t + k) * 3, sy - f * 44, 2 + f * 6, cor, 1.5 + f * 4); } c.globalAlpha = 1;
        // a torre da Firma pisca; o outdoor da BR acende e apaga
        { const to = LUGAR[87]; if (Math.floor(t * 1.5) % 2) R(to[0] - 1, to[1] - 116, 3, 3, '#ff3a3a'); if (Math.floor(t * .7) % 3) { c.globalAlpha = .25; R(874, 510, 44, 22, '#fff2a0'); c.globalAlpha = 1; } }
        // gente andando no calçadão da orla e na rua Jorge Amado
        for (let k = 0; k < 14; k++) { const a = (t * (.012 + h(k, 41) * .01) + h(k, 42)) % 1, ida = a < .5, q = ida ? a * 2 : 2 - a * 2, x = (k < 9 ? 1892 + (k % 3) * 4 : 1270 + q * 150), y = k < 9 ? 160 + q * 460 : 362 + (k % 2) * 4, p = Math.floor(t * 6 + k) % 2, cor = ['#c43c3a', '#2c5a9e', '#e8b030', '#3c8a5a', '#f2f2ee', '#ff7ab0'][k % 6];
          R(x - 1, y - 7, 3, 4, cor); R(x - 1, y - 9, 3, 2, '#c8906a'); R(x - 1 + p, y - 3, 1, 3, '#2a2a3a'); R(x + 1 - p, y - 3, 1, 3, '#2a2a3a'); }
        // Olivença: pipas no céu e surfistas nas ondas; gaivotas na praia; urubus rodando no cemitério
        for (let k = 0; k < 3; k++) { const [ox, oy] = LUGAR[75], px = ox + 20 + k * 26 + Math.sin(t * 1.3 + k) * 6, py = oy - 90 - k * 10 + Math.cos(t * 1.7 + k) * 5, cor = ['#ff4a6a', '#ffd23a', '#4ad0ff'][k]; R(px - 3, py, 6, 6, cor); R(px - 1, py - 2, 2, 10, cor); for (let j = 0; j < 8; j++) R(px + Math.sin(t * 3 + j) * 1.5, py + 8 + j * 3, 1, 2, '#f2f2ee'); c.globalAlpha = .3; for (let j = 0; j < 14; j++) R(px - j * 1.2, py + 6 + j * 5, 1, 1, '#2a2a2a'); c.globalAlpha = 1; }
        for (let k = 0; k < 3; k++) { const f = (t * .1 + k / 3) % 1, x = 2120 - f * 80, y = 1240 + k * 20 + f * 24; c.globalAlpha = Math.sin(f * Math.PI); R(x - 6, y, 12, 1, '#ffffff'); R(x - 2, y - 3, 4, 2, '#f2c94c'); R(x - 1, y - 7, 2, 4, '#3a2a1a'); c.globalAlpha = 1; }
        for (let k = 0; k < 8; k++) { const x = (1960 + ((t * 18 + k * 120) % 400)) - 120, y = 260 + k * 120 + Math.sin(t * 2 + k) * 8, f = Math.floor(t * 6 + k) % 2; R(x - 4, y - f, 3, 1, '#f6f6f0'); R(x + 1, y - f, 3, 1, '#f6f6f0'); R(x - 1, y, 2, 1, '#f6f6f0'); }
        for (let k = 0; k < 3; k++) { const a = t * .5 + k * 2.1, x = LUGAR[88][0] + Math.cos(a) * 40, y = LUGAR[88][1] - 90 + Math.sin(a) * 14, f = Math.floor(t * 4 + k) % 2; R(x - 5, y - f, 4, 1, '#1c1c1c'); R(x + 1, y - f, 4, 1, '#1c1c1c'); R(x - 1, y, 2, 1, '#1c1c1c'); }
        // vaga-lumes na cabruca e garças na lagoa
        for (let k = 0; k < 12; k++) { const x = 560 + h(k, 51) * 180 + Math.sin(t * .8 + k) * 6, y = 180 + h(k, 52) * 120 + Math.cos(t * .9 + k) * 4; if (Math.sin(t * 3 + k * 1.7) > .3) R(x, y, 1, 1, '#f2ff8a'); }
        for (let k = 0; k < 2; k++) { const x = 880 + k * 70 + Math.sin(t * .2 + k) * 10, y = 262 + k * 10; R(x, y - 8, 2, 6, '#f6f6f0'); R(x + 1, y - 10, 3, 2, '#f6f6f0'); R(x + 3, y - 10, 2, 1, '#e8a030'); R(x, y - 2, 1, 3, '#2a2a2a'); R(x + 1, y - 2, 1, 3, '#2a2a2a'); }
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
