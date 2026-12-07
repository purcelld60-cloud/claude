/* Desenho das lutas do Origens (window.OrigensLutaArte). Tudo em pixel: retângulos inteiros, sem círculo liso.
   - aviso: a mesma geometria que machuca (arco pontilhado, faixa enchendo no chão, sombra do que cai).
   - golpe: o objeto de cada chefe e as áreas (raio, prensa, fogo, solda, ácido, falha, ouro...).
   - demarcação: faixa zebrada pintada no chão nas duas pontas da luta, com cones e placa.
   Regras do jogo: dist/origens/luta.js. */
(() => {
  'use strict';
  if (window.OrigensLutaArte) return;
  const L = () => window.OrigensLuta;
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  const hsh = (n) => { const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
  const tinta = '#1a1420';
  let c = null;
  const P = (x, y, w, h, cor) => { c.fillStyle = cor; c.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
  const q = (a, n = 4) => Math.round(a / (Math.PI * 2 / n)) * (Math.PI * 2 / n); // giro em degraus de 90°
  function risco(pts, cor, g = 3) { for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2)); for (let k = 0; k <= n; k++) P(x0 + (x1 - x0) * k / n - g / 2, y0 + (y1 - y0) * k / n - g / 2, g, g, cor); } }
  function texto(s, x, y, cor, px = 13) { c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold ' + px + 'px monospace'; c.lineWidth = 4; c.strokeStyle = tinta; c.strokeText(s, Math.round(x), Math.round(y)); c.fillStyle = cor; c.fillText(s, Math.round(x), Math.round(y)); c.restore(); }
  // disco em fileiras de 2 px
  function disco(x, y, r, cor) { for (let yy = -r; yy < r; yy += 2) { const m = yy + 1, w = Math.sqrt(Math.max(0, r * r - m * m)); P(x - w, y + yy, w * 2, 2, cor); } }

  /* ---------- adereços em mapa de pixels: '#' contorno, 1 sombra, 2 cor, 3 luz, 4 detalhe ---------- */
  const MAPAS = {
    parafuso: ['#4a4a52 #a8a8b0 #f0f0f4 #c8962a', '...####... ..#3332#.. .#332222#. #33244222# #32244422# #22244421# #22224421# .#222221#. ..#2211#.. ...####...'],
    punhoMola: ['#8a6a20 #e0b040 #fff0a0 #6a6a72', '..########.. .#33322222#. #3332222222# #3322222222# #322##222##2# #222##222##2# #22222222222# #11111111111# .#111111111#. ..#########..'],
    trofeu: ['#8a6a10 #e8b830 #fff4a0 #6a4a2a', '.##########. #3#322222#2# #3#322222#2# .##322222##. ..#322221#.. ...#3221#... ....#32#.... ....#21#.... ...#3221#... ..########.. ..#444444#.. ..#444444#.. ..########..'],
    machado: ['#6a2a1a #c8402a #ffb090 #8a5a30', '..#####..... .#33222#.... #332222#.... #322222###.. #3222224444# #2222214444# .#2211#..... ..####......'],
    gotaOleo: ['#1a1a1a #3a3430 #8a7a60 #5a4a3a', '....#.... ...#2#... ...#3#... ..#322#.. .#33222#. #3222222# #2222221# .#222211#. ..######.'],
    extintor: ['#6a1010 #d8302a #ff9a8a #2a2a2a', '..##4##.. .#44444#. ..#333#.. .#32222#. .#32222#. .#3#4#2#. .#32222#. .#32222#. .#22222#. .#21111#. .#######.'],
    pneu: ['#1a1a1e #3a3a42 #6a6a72 #c8c8d0', '...######... ..#232323#.. .#22244222#. #2224##4222# #224#33#422# #224#33#422# #2224##4222# .#22244222#. ..#232323#.. ...######...'],
    sucata: ['#5a3a2a #a8642a #e8a060 #6a6a72', '.###...###.. #332#.#432#. #3222#4422#. .#2224442##. ..#24442#... .#244422#... #3442222#... #22###11#... .##...###...'],
    lata: ['#7a2a1a #c84a2a #ffa07a #e8e0c8', '.########. #33333332# #44444444# #32222222# #32244222# #32244222# #32222221# #44444444# #11111111# .########.'],
    gancho: ['#3a3a42 #8a8a92 #e0e0e8 #c84a2a', '...###.... ...#3#.... ..#323#... ..#323#... .#32#..... #32#...... #2#....... #2#....##. #22#..#2#. .#22##2#.. ..#2222#.. ...####...'],
    isolador: ['#5a6a7a #c8d8e8 #ffffff #3a7ab8', '...####... ..#3333#.. .##3333##. #44444444# .#322222#. #44444444# .#322222#. #44444444# ..#3222#.. ...####...'],
    transformador: ['#2a3a2a #5a7a5a #a8c8a0 #e8c24c', '.##.##.##.. .#3#33#3#.. ############ #3222222224# #3242424224# #3222222224# #3242424224# #3222222224# #2222222221# ############ .#1#....#1#.'],
    bisturi: ['#4a4a52 #c8c8d0 #ffffff #2a6a5a', '..........###. ......#####33# ##########33#. #4444#2223#... ##########....'],
    seringa: ['#3a5a6a #a8d8e8 #ffffff #5aff9a', '#.......................... ##.###################..... .#2#3333333333333333#2#.... .#2#4444444444444444######. .#2#3333333333333333#2#.... ##.###################..... #..........................'],
    frasco: ['#1a4a2a #5ae86a #c8ffc8 #8a8a92', '..####.. ..#44#.. ..#44#.. .#3222#. #332222# #322222# #222222# #222221# .######.'],
    soro: ['#3a5a3a #9ae8a0 #f0fff0 #c8c8d0', '...##... ..#44#.. .#3332#. #333222# #332222# #322222# #322222# #222221# .#2211#. ..####.. ...#4... ...#4...'],
    bala: ['#5a4a1a #c8a040 #fff0a0 #8a6a30', '.######... #3333332##. #2222222224# #1111111##. .######...'],
    granada: ['#2a3a1a #5a6a2a #9aa860 #c8c8d0', '...##4#. ..#44##. .######. #332222# #3#2#2## #322222# #2#2#2## #222221# .######.'],
    obus: ['#3a3a2a #6a6a4a #c8c890 #c84a2a', '...##... ..#33#.. ..#32#.. .#3222#. .#3222#. .#3222#. .#3221#. .#4444#. #4#44#4# ##....##'],
    medalha: ['#6a4a10 #e8b830 #fff4a0 #c42a2a', '..#4#4#... ..#4#4#... ..#4#4#... ..######.. .#333222#. #33222222# #32232222# #32222221# .#222211#. ..######..'],
    rebite: ['#4a4a52 #9a9aa2 #e8e8f0 #c8c8d0', '.####. #3332# #3222# #2221# .####.'],
    caixa: ['#5a3a1a #b07a3a #e8b878 #2a2a2a', '############ #3333333332# #3#22222#22# #32#222#222# #322#2#2222# #3222#22222# #322#2#2222# #32#222#222# #3#22222#21# #2111111111# ############'],
    serra: ['#4a4a52 #a8a8b0 #f0f0f4 #c84a2a', '..#.##.#.. .###33###. ##332222## .#32##22#. ##2#44#2## ##2#44#2## .#22##21#. ##222211## .###11###. ..#.##.#..'],
    esporo: ['#4a1a5a #8a3ab8 #e0a0ff #ffe0ff', '..####.. .#3332#. #334322# #344222# #322242# #222421# .#2211#. ..####..'],
    mosquito: ['#1a1a22 #5a5a6a #c8c8d8 #ff3a3a', '..#....#.... ..#3..3#.... ...#33#..... ##.####..... #3#2222#.... .##24##4#### ..#2222#.... ..#.#.#.....'],
    gotaRoxa: ['#3a1a4a #8a3ab8 #e0a0ff #c870ff', '...#... ..#3#.. ..#3#.. .#322#. #33222# #32222# #22221# .#211#. ..###..'],
    casulo: ['#3a1a2a #7a4a3a #c8a080 #a86aff', '...####... ..#3322#.. .#332222#. #3324422## #3244442#. #3224422#. #3224422#. .#224421#. .#222221#. ..#2211#.. ...####...'],
    cartao: ['#6a6a5a #e8e0c8 #ffffff #3a3a3a', '############ #3333333332# #34#4#3#4#2# #3#4#4#4#32# #34#3#4#4#2# #2222222221# ############'],
    missil: ['#4a4a52 #c8c8d0 #ffffff #c42a2a', '...##... ..#44#.. ..#33#.. .#3322#. .#3322#. .#3322#. .#3221#. #4#22#4# #44##44# ##....##'],
    punho: ['#6a4a10 #e8b830 #fff4a0 #ff6a2a', '...########.. ..#33322222#. .#3332222222# ##3322222222# 4#322##222##2# 44#222##222##2# 4#222222222222# ##111111111111# ..#11111111111# ...###########.'],
    barraOuro: ['#6a4a10 #e8b830 #fff4a0 #c8962a', '...##########... ..#3333333333#.. .#333222222223#. #32222222222222# #22224444442222# #22222222222221# ################']
  };
  const cache = new Map();
  function img(k) {
    if (cache.has(k)) return cache.get(k);
    const [pal, mapa] = MAPAS[k], linhas = mapa.split(' '), cores = [tinta, ...pal.split(' ')];
    const cv = document.createElement('canvas'); cv.width = Math.max(...linhas.map((l) => l.length)); cv.height = linhas.length;
    const g = cv.getContext('2d');
    linhas.forEach((l, y) => { for (let x = 0; x < l.length; x++) if (l[x] !== '.') { g.fillStyle = cores[l[x] === '#' ? 0 : +l[x]]; g.fillRect(x, y, 1, 1); } });
    cache.set(k, cv); return cv;
  }
  function selo(k, x, y, w, h, dir = 1, rot = 0) {
    const im = img(k); c.save(); c.translate(Math.round(x), Math.round(y)); if (rot) c.rotate(rot); c.scale(dir, 1); c.imageSmoothingEnabled = false;
    c.drawImage(im, -Math.round(w / 2), -Math.round(h / 2), Math.round(w), Math.round(h)); c.restore();
  }

  /* ---------- objetos em movimento ---------- */
  function movel(o, p, u, cor, t) {
    const { x, y } = p, dir = o.x1 >= o.x0 ? 1 : -1, w = o.rx * 2, h = o.ry * 2;
    if (o.corpo || o.oculto || o.semAviso) return; // o corpo é o próprio chefe
    if (o.cabo) risco([[o.art === 'garra' ? o.x0 : (o.x0 + o.x1) / 2, 40], [x, y - h / 2]], '#2a2a30', 3);
    switch (o.art) {
      case 'jato': { // jato de óleo grosso: gotas em fila atrás da cabeça
        for (let i = 0; i < 9; i++) { const xx = x - dir * i * 12, yy = y + Math.sin(t * 20 + i) * 3; P(xx - 8, yy - 9 + i * .4, 16, 18 - i, i % 2 ? '#2a2420' : '#3a3430'); P(xx - 6, yy - 7, 6, 3, '#8a7a60'); }
        P(x - 12, y - 12, 24, 24, tinta); P(x - 10, y - 10, 20, 20, '#3a3430'); P(x - 8, y - 9, 8, 4, '#a89a80'); return; }
      case 'escada': {
        const dx = o.deitada ? w : 10, dy = o.deitada ? 10 : h; c.save(); c.translate(Math.round(x), Math.round(y));
        if (o.deitada) { P(-dx / 2, -6, dx, 3, '#c8c8d0'); P(-dx / 2, 4, dx, 3, '#c8c8d0'); for (let k = -dx / 2 + 4; k < dx / 2; k += 9) P(k, -4, 3, 9, '#8a8a92'); P(-dx / 2, -7, dx, 1, tinta); }
        else { P(-8, -dy / 2, 3, dy, '#c8c8d0'); P(5, -dy / 2, 3, dy, '#c8c8d0'); for (let k = -dy / 2 + 4; k < dy / 2; k += 9) P(-6, k, 12, 3, '#8a8a92'); P(-9, -dy / 2, 1, dy, tinta); P(8, -dy / 2, 1, dy, tinta); P(-8, -dy / 2, 16, 3, '#d8302a'); }
        c.restore(); return; }
      case 'ondaChao': { const cr = o.cor || '#c8a070', pe = y + h / 2; // crista de terra e pedra correndo no chão
        for (let i = 0; i < 9; i++) { const hh = 30 - Math.abs(i - 4) * 6 + ((Math.floor(t * 20) + i) % 2) * 3; P(x - 18 + i * 4, pe - hh, 4, hh, i % 2 ? cr : '#8a6a4a'); P(x - 18 + i * 4, pe - hh, 4, 2, '#fff0c0'); }
        P(x - 20, pe - 3, 40, 3, '#5a3a2a');
        for (let i = 0; i < 6; i++) { const ph = (t * 3 + i * .17) % 1; P(x - dir * (6 + ph * 40) - 3, pe - 30 - Math.sin(ph * Math.PI) * 22 + ph * 20, 5 - (i % 2), 5 - (i % 2), i % 2 ? '#8a6a4a' : cr); }
        for (let i = 1; i <= 4; i++) { c.save(); c.globalAlpha *= .5 - i * .1; P(x - dir * (16 + i * 10) - 5, pe - 14 + i * 2, 10, 12 - i * 2, '#c8b090'); c.restore(); } return; }
      case 'bolaRaio': { const r = o.rx; c.save(); c.globalCompositeOperation = 'lighter'; disco(x, y, r + 6, 'rgba(90,200,255,.25)'); c.restore(); disco(x, y, r, '#5ac8ff'); disco(x, y, r - 4, '#d8f4ff');
        for (let k = 0; k < 4; k++) { const a = q(t * 9 + k * 1.57, 8); risco([[x, y], [x + Math.cos(a) * (r + 8), y + Math.sin(a) * (r + 8)]], '#ffffff', 2); } return; }
      case 'eco': { for (let i = 0; i < 3; i++) { const rr = o.ry - i * 4; P(x + dir * i * 6 - 2, y - rr, 4, rr * 2, i ? '#c8a840' : '#fff0a0'); P(x + dir * i * 6 + dir * 3 - 1, y - rr + 3, 2, rr * 2 - 6, '#806020'); }
        texto('AUGUSTO...', x - dir * 30, y - o.ry - 8, '#fff0a0', 9); return; }
      case 'faisca': { for (let k = 0; k < 6; k++) { const a = q(t * 12 + k, 8), rr = 4 + (k % 2) * 5; P(x + Math.cos(a) * rr - 2, y + Math.sin(a) * rr - 2, 4, 4, k % 2 ? '#fff0a0' : '#ffb040'); } P(x - 4, y - 4, 8, 8, '#ffffff'); return; }
      case 'holo': { c.save(); c.globalAlpha *= .55 + Math.sin(t * 30) * .2; safe(() => window.Art.drawCharacter(c, 'o_augusto_jovem', x, y + o.ry, { frame: t * 2, facing: dir, moving: true, grounded: true }));
        c.restore(); for (let k = 0; k < 6; k++) P(x - o.rx, y - o.ry * 3 + k * 12 + (t * 80 % 12), o.rx * 2, 2, 'rgba(255,240,160,.5)'); return; }
      case 'vassoura': { P(x - w / 2, y - 3, w * .6, 5, '#8a5a2a'); P(x - w / 2, y - 3, w * .6, 1, '#c8904a'); for (let k = 0; k < 9; k++) P(x + w * .1 + k * 2, y - 8 + (k % 3) * 2, 2, 16, k % 2 ? '#c8a050' : '#8a3ab8');
        P(x + w * .08, y - 9, 4, 18, '#4a1a5a'); return; }
      case 'maca': { P(x - w / 2, y - 6, w, 8, tinta); P(x - w / 2 + 2, y - 5, w - 4, 6, '#e8e8f0'); P(x - w / 2 + 2, y - 5, w - 4, 2, '#ffffff'); P(x - w / 2 + 4, y + 2, 3, 8, '#8a8a92'); P(x + w / 2 - 7, y + 2, 3, 8, '#8a8a92');
        for (const s of [-1, 1]) { P(x + s * (w / 2 - 6) - 4, y + 9, 8, 8, tinta); P(x + s * (w / 2 - 6) - 2, y + 11, 4, 4, '#6a6a72'); } P(x - w / 2 + 6, y - 10, 12, 5, '#5ac8a8'); return; }
      case 'garra': { P(x - 3, y - h / 2 - 6, 6, 10, '#5a5a62'); P(x - 14, y - h / 2 + 2, 28, 8, '#ffc040'); P(x - 14, y - h / 2 + 2, 28, 2, '#fff0a0');
        for (const s of [-1, 1]) { const ab = (Math.sin(t * 10) > 0 ? 3 : 0); P(x + s * (10 + ab) - 3, y - h / 2 + 10, 6, h - 14, '#8a8a92'); P(x + s * (6 + ab) - 3, y + h / 2 - 6, 6, 6, '#c8c8d0'); } return; }
      case 'jipe': { const yy = y + h / 2; P(x - w / 2, yy - 30, w, 18, tinta); P(x - w / 2 + 2, yy - 28, w - 4, 14, '#5a6a3a'); P(x - w / 2 + 2, yy - 28, w - 4, 3, '#8a9a5a');
        P(x - dir * 4 - 10, yy - 42, 20, 13, tinta); P(x - dir * 4 - 8, yy - 40, 16, 9, '#9ac8e8'); P(x + dir * (w / 2 - 6) - 3, yy - 24, 6, 5, '#fff0a0'); P(x - 6, yy - 26, 12, 6, '#ffffff'); P(x - 2, yy - 26, 4, 6, '#c42a2a');
        for (const s of [-1, 1]) { P(x + s * (w / 2 - 12) - 8, yy - 14, 16, 14, tinta); P(x + s * (w / 2 - 12) - 4, yy - 10, 8, 6, '#6a6a72'); }
        for (let i = 1; i < 4; i++) P(x - dir * (w / 2 + i * 10), yy - 8 - (i % 2) * 6, 8, 5, 'rgba(200,180,140,.6)'); return; }
    }
    if (!MAPAS[o.art]) return;
    const rot = o.gira ? q(dir * t * 14) : o.cai ? 0 : (o.art === 'missil' || o.art === 'obus') ? 0 : 0;
    if (o.mola) { const ini = o.volta ? o.x0 : o.x0, comp = Math.abs(x - (o.volta ? o.x1 : o.x0)); for (let k = 0; k < comp; k += 8) P(Math.min(x, (o.volta ? o.x1 : o.x0)) + k, y - 4 + ((k / 8) % 2 ? 4 : -2), 6, 3, '#c8c8d0'); void ini; }
    if (o.art === 'missil' || o.art === 'obus') { // nariz para onde vai
      const a = Math.atan2(p.y - (o._py ?? p.y - 1), p.x - (o._px ?? p.x)); o._px = p.x; o._py = p.y;
      c.save(); c.translate(Math.round(x), Math.round(y)); c.rotate(q(a + Math.PI / 2, 8)); c.translate(-Math.round(x), -Math.round(y)); selo(o.art, x, y, w, h); c.restore();
      for (let i = 1; i < 4; i++) P(x - Math.cos(a) * i * 8 - 3, y - Math.sin(a) * i * 8 - 3, 6, 6, i === 1 ? '#ffe070' : i === 2 ? '#ff8a3a' : 'rgba(120,110,100,.6)'); return; }
    if (o.esteira) for (let k = 0; k < 3; k++) P(x - w / 2 + k * w / 3, y + h / 2, w / 3 - 2, 3, '#3a3a42');
    selo(o.art, x, y, w, h, dir, rot);
  }
  function safe(fn) { try { return fn(); } catch (e) { return null; } }

  /* ---------- áreas ---------- */
  function zona(o, u, cor, t) {
    const x = o.x0, bot = o.y0 + o.ry, top = o.y0 - o.ry, w = o.rx * 2, h = o.ry * 2, l = x - o.rx;
    const pulsa = Math.sin(Math.PI * clamp(u, 0, 1)), Q = Math.floor(t * 14);
    if (!o.faixa) for (let yy = 0; yy < 6; yy += 2) { const ww = w * .5 * (1 - yy / 7); P(x - ww, bot - 2 - yy, ww * 2, 2, cor); }
    switch (o.art) {
      case 'vulcao': { const alt = h * (.35 + .65 * pulsa); P(x - 18, bot - 14, 36, 14, '#8a5a3a'); P(x - 12, bot - 18, 24, 6, '#6a3a2a');
        for (let i = 0; i < 16; i++) { const a = hsh(i + Q * .1), yy = bot - 14 - a * alt, xx = x + (hsh(i * 3 + Q) - .5) * w * (.3 + a * .7); P(xx - 5, yy - 5, 10, 10, i % 3 ? '#e8f4ff' : '#9ad8ff'); P(xx - 3, yy - 4, 4, 2, '#ffffff'); } break; }
      case 'fogo': for (let i = 0; i < 9; i++) { const xx = l + 6 + i * (w - 12) / 8, hh = h * (.4 + .6 * hsh(i + Q * .37)) * (.5 + .5 * pulsa + .2);
        P(xx - 7, bot - hh, 14, hh, '#c42a1a'); P(xx - 5, bot - hh * .75, 10, hh * .75, '#ff8a2a'); P(xx - 3, bot - hh * .45, 6, hh * .45, '#ffe070'); P(xx - 1, bot - hh - 6, 3, 5, '#ff8a2a'); } break;
      case 'espuma': for (let i = 0; i < 12; i++) { const xx = l + hsh(i) * w, yy = bot - hsh(i * 7) * h * (.4 + .6 * pulsa), r = 7 + hsh(i * 3) * 9; disco(xx, yy, r, i % 3 ? '#f4f8ff' : '#c8d8e8'); P(xx - r / 2, yy - r / 2, 4, 3, '#ffffff'); } break;
      case 'prensa': { const k = clamp(u * 4, 0, 1), yb = top + (h - 16) * k; P(x - 6, top - 200, 12, yb - top + 200, '#5a5a62'); P(x - 3, top - 200, 3, yb - top + 200, '#a8a8b0');
        P(l, yb - 4, w, 20, tinta); P(l + 2, yb - 2, w - 4, 16, '#8a8a92'); P(l + 2, yb - 2, w - 4, 4, '#d8d8e0'); for (let s = l + 6; s < l + w - 6; s += 14) P(s, yb + 6, 8, 4, '#e8c24c');
        if (k >= 1) for (let i = 0; i < 8; i++) P(l - 10 + hsh(i + Q) * (w + 20), bot - 6 - hsh(i * 5 + Q) * 18, 4, 4, i % 2 ? '#c8a070' : '#ffe070'); break; }
      case 'raio': { const seg = 9, pts = []; for (let i = 0; i <= seg; i++) pts.push([x + (i === 0 || i === seg ? 0 : (hsh(i + Q) - .5) * w * .7), top - 40 + (h + 40) * i / seg]);
        c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) P(x - w / 2 + i * 4, top, w - i * 8, h, 'rgba(90,200,255,.06)'); c.restore();
        risco(pts, '#5ac8ff', 9); risco(pts, '#d8f4ff', 5); risco(pts, '#ffffff', 2);
        for (let i = 0; i < 6; i++) { const a = q(i * 1.05 + Q, 8); risco([[x, bot - 2], [x + Math.cos(a) * 26, bot - 2 - Math.abs(Math.sin(a)) * 20]], '#9ae8ff', 2); } break; }
      case 'faisca': { // bobina de tesla no chão soltando raios até o teto da área
        c.save(); c.globalCompositeOperation = 'lighter'; P(l, top, w, h, 'rgba(255,220,90,.12)'); P(x - w / 4, top, w / 2, h, 'rgba(255,240,160,.12)'); c.restore();
        for (let i = 0; i < 4; i++) { const pts = []; for (let k = 0; k <= 8; k++) pts.push([x + (k === 0 ? 0 : (hsh(i * 9 + k + Q) - .5) * w * .9), bot - 22 - (h - 22) * k / 8]); risco(pts, i % 2 ? '#ffb040' : '#ffe070', 5); risco(pts, '#ffffff', 2); }
        P(x - 12, bot - 22, 24, 22, tinta); P(x - 10, bot - 20, 20, 20, '#8a6a30'); for (let k = 0; k < 4; k++) P(x - 11, bot - 19 + k * 5, 22, 2, '#e8b030'); P(x - 7, bot - 30, 14, 9, tinta); P(x - 5, bot - 28, 10, 6, '#c8c8d0'); P(x - 3, bot - 28, 4, 2, '#ffffff'); break; }
      case 'choque': for (let i = 0; i < 3; i++) { const pts = []; for (let k = 0; k <= 10; k++) pts.push([l + w * k / 10, bot - 4 - hsh(i * 17 + k + Q) * h]); risco(pts, i ? '#7ad8ff' : '#ffffff', i ? 3 : 2); } break;
      case 'laser': case 'feixe': case 'cabo': {
        const core = o.art === 'laser' ? '#ff3a3a' : o.art === 'feixe' ? '#ffc84a' : '#7ad8ff';
        if (o.art === 'cabo') { risco([[l, o.y0 - 2], [x, o.y0 + 4], [l + w, o.y0 - 2]], '#2a2a30', 4); }
        c.save(); c.globalCompositeOperation = 'lighter'; P(l, top - 6, w, h + 12, core + '33'); c.restore();
        P(l, top, w, h, core); P(l, o.y0 - 2, w, 4, '#ffffff'); for (let k = 0; k < w; k += 18) P(l + ((k + Q * 7) % w), top - 3 + (k % 3) * 2, 6, 2, '#ffffff'); break; }
      case 'laserCir': { P(x - 2, top, 4, h, '#5affa0'); c.save(); c.globalCompositeOperation = 'lighter'; P(l, top, w, h, 'rgba(90,255,160,.18)'); c.restore();
        const yv = top + (h - 4) * ((u * 2) % 1); P(l, yv, w, 3, '#c8ffe0'); for (let k = 0; k < 5; k++) P(l, top + k * h / 5, w, 1, 'rgba(160,255,200,.6)'); P(x - 14, top - 10, 28, 10, '#3a5a4a'); P(x - 6, top - 4, 12, 4, '#5affa0'); break; }
      case 'acido': { P(l + 4, bot - 8, w - 8, 8, '#2a8a3a'); P(l + 10, bot - 12, w - 20, 5, '#5ae86a'); for (let i = 0; i < 6; i++) { const ph = (t * 1.6 + i * .37) % 1; P(l + 10 + i * (w - 20) / 6, bot - 12 - ph * 30, 5, 5, ph > .8 ? '#c8ffc8' : '#7aff8a'); } break; }
      case 'explosao': { const r = Math.max(6, o.rx * (.3 + .7 * Math.min(1, u * 3)) * (u > .7 ? 1 - (u - .7) : 1)), cy = bot - r * .8;
        disco(x, cy, r, '#c42a1a'); disco(x, cy - 2, r * .78, '#ff8a2a'); disco(x, cy - 4, r * .5, '#ffe070'); disco(x, cy - 5, r * .22, '#ffffff');
        for (let i = 0; i < 8; i++) { const a = q(i * .785, 8), rr = r + 8 + u * 20; P(x + Math.cos(a) * rr - 3, cy + Math.sin(a) * rr - 3, 6, 6, i % 2 ? '#5a4a3a' : '#ffb040'); } break; }
      case 'solda': { c.save(); c.globalCompositeOperation = 'lighter'; P(l, top, w, h, 'rgba(120,200,255,.15)'); P(x - 8, top, 16, h, 'rgba(180,230,255,.35)'); c.restore(); P(x - 3, top, 6, h, '#ffffff');
        P(x - 12, top - 14, 24, 14, '#3a3a42'); P(x - 6, top - 4, 12, 6, '#ffc040'); for (let i = 0; i < 12; i++) { const ph = (t * 2 + i * .21) % 1, s = i % 2 ? 1 : -1; P(x + s * ph * (w / 2 + 20), bot - 4 - Math.sin(ph * Math.PI) * 40, 3, 3, i % 3 ? '#ffe070' : '#ffffff'); } break; }
      case 'raiz': { const alt = h * (.3 + .7 * pulsa); for (let i = 0; i < 5; i++) { const xx = l + 6 + i * (w - 12) / 4, hh = alt * (.6 + .4 * hsh(i)); for (let k = 0; k < hh; k += 4) { const ww = Math.max(2, 9 - k / hh * 8); P(xx - ww / 2 + Math.sin(k * .2 + i) * 2, bot - k - 4, ww, 4, k / hh > .7 ? '#c870ff' : '#5a2a3a'); } } break; }
      case 'nuvemRoxa': for (let i = 0; i < 10; i++) { const xx = l + hsh(i) * w, yy = bot - 10 - hsh(i * 5) * h * .8 + Math.sin(t * 2 + i) * 4, r = 10 + hsh(i * 2) * 12; c.save(); c.globalAlpha *= .75; disco(xx, yy, r, i % 2 ? '#8a3ab8' : '#b070e8'); c.restore(); P(xx - 3, yy - r / 2, 6, 3, '#e0a0ff'); } break;
      case 'falha': for (let k = 0; k < h; k += 8) { const dx = (hsh(k + Q * 13) - .5) * 18, cores = ['#ff3a6a', '#3affe8', '#fff0a0', '#1a1a2a']; P(l + dx, top + k, w, 6, cores[(k / 8 + Q) % 4]); if (hsh(k * 3 + Q) > .7) P(l + dx + w, top + k, 14, 3, '#ffffff'); } break;
      case 'ouro': { P(l + 2, bot - 10, w - 4, 10, '#8a5a10'); P(l + 6, bot - 14, w - 12, 8, '#e8a020'); P(l + 12, bot - 15, w - 24, 3, '#fff0a0');
        for (let i = 0; i < 5; i++) { const ph = (t * 1.3 + i * .3) % 1; disco(l + 14 + i * (w - 28) / 4, bot - 14 - ph * 10, 4 + ph * 3, ph > .85 ? '#fff4c0' : '#ffc84a'); } break; }
    }
  }

  /* ---------- avisos: a mesma geometria do golpe ---------- */
  function fiapos(x, bot, top, meia, cor, t, forca) { const alt = bot - top; c.save();
    for (let i = 0; i < 5; i++) { const ux = x - meia * .8 + i * meia * .4, ph = (t * (1 + i * .13) + i * .37) % 1, comp = alt * (.25 + .35 * forca), yb = bot - ph * alt;
      for (let s = 0; s < comp; s += 3) { const yy = yb + s; if (yy > bot || yy < top) continue; c.globalAlpha = (.2 + .5 * forca) * (1 - s / comp); P(ux + Math.sin((yy + t * 60) * .08 + i) * 2.5, yy, 2, 3, cor); } }
    c.restore(); }
  function dentes(x, y, lado, cor) { risco([[x - lado * 8, y - 4], [x, y], [x - lado * 8, y + 4]], tinta, 5); risco([[x - lado * 8, y - 4], [x, y], [x - lado * 8, y + 4]], cor, 2); }
  function selo1(n, x, y, cor, t) { // número da ordem do golpe
    const pulsa = Math.floor(t * 6) % 2; P(x - 10, y - 10, 20, 20, tinta); P(x - 8, y - 8, 16, 16, n === 1 ? (pulsa ? '#ffffff' : cor) : '#2a2a34'); P(x - 8, y - 8, 16, 3, n === 1 ? '#ffffff' : '#4a4a58');
    texto(String(n), x, y + 1, n === 1 ? tinta : cor, 13); }
  function aviso(o, cor, pct, t) {
    if (o.oculto || o.semAviso) return;
    if (o.ordens > 1) { const bx = o.area ? o.x0 : o.x1, by = o.area ? (o.faixa ? o.y0 - 22 : Math.max(70, o.y0 - o.ry - 16)) : o.cai ? o.y1 + o.ry - 34 : o.y1 - o.ry - 16; selo1(o.ordem, bx, by, cor, t); }
    if (o.area) {
      const w = o.rx * 2, bot = o.y0 + o.ry, top = o.y0 - o.ry;
      if (o.faixa) { // faixa no ar: linha tracejada na altura exata, enchendo da ponta
        for (let k = 0; k < w; k += 16) { P(o.x0 - o.rx + k, o.y0 - 2, 10, 4, tinta); P(o.x0 - o.rx + k + 1, o.y0 - 1, 8, 2, k / w < pct ? cor : '#ffffff55'); }
        for (const s of [-1, 1]) dentes(o.x0 + s * (o.rx - 3), o.y0, s, cor);
        const baixa = o.y1 > 440 - 50; texto(baixa ? 'PULA!' : 'FICA NO CHÃO!', o.x0, o.y0 + (baixa ? -22 : 24), Math.floor(t * 8) % 2 ? cor : '#ffffff', 12); return;
      }
      c.save(); c.globalAlpha *= .1 + .14 * pct * (.7 + .3 * Math.sin(t * 14)); P(o.x0 - o.rx, top, w, o.ry * 2, cor); c.restore();
      c.save(); c.globalAlpha *= .5 + .4 * pct; for (let k = 0; k < w; k += 12) P(o.x0 - o.rx + k, bot - 3, 6, 6, (k / 12) % 2 ? cor : tinta); c.restore();
      for (const s of [-1, 1]) { c.save(); c.globalAlpha *= .35 + .5 * pct; P(o.x0 + s * o.rx - (s > 0 ? 2 : 0), top, 2, o.ry * 2, cor); c.restore(); }
      fiapos(o.x0, bot, top, o.rx, cor, t, pct);
      P(o.x0 - o.rx, bot - 4, w, 4, tinta); P(o.x0 - o.rx, bot - 4, w * pct, 3, cor);
      for (const s of [-1, 1]) dentes(o.x0 + s * (o.rx - 3), bot - 11, s, cor);
      if (o.art === 'raio' || o.art === 'solda' || o.art === 'prensa' || o.art === 'falha' || o.art === 'laserCir') { c.save(); c.globalAlpha *= .25 + .25 * pct; P(o.x0 - o.rx, top, 2, o.ry * 2, cor); P(o.x0 + o.rx - 2, top, 2, o.ry * 2, cor); c.restore(); }
      if (o.art === 'prensa') { P(o.x0 - o.rx, top - 6, o.rx * 2, 6, '#8a8a92'); P(o.x0 - 6, top - 60, 12, 54, '#5a5a62'); }
      return;
    }
    if (o.cai) { // sombra que cresce onde vai cair e trilho pontilhado
      const yc = o.y1 + o.ry, r = o.rx * (.5 + .7 * pct);
      c.save(); c.globalAlpha *= .55; for (let yy = -3; yy <= 3; yy += 2) P(o.x1 - r * (1 - Math.abs(yy) / 5), yc + yy - 1, r * 2 * (1 - Math.abs(yy) / 5), 2, tinta); c.restore();
      P(o.x1 - o.rx, yc - 2, o.rx * 2, 2, cor); for (let y = 60; y < yc - 10; y += 14) P(o.x1 - 1, y, 2, 6, cor);
      c.save(); c.globalAlpha *= .6; movel(o, { x: o.x1, y: 70 }, 0, cor, t); c.restore(); return;
    }
    for (let i = 1; i <= 9; i++) { const pt = L().ponto(o, i / 10); P(pt.x - 2, pt.y - 2, 5, 5, tinta); P(pt.x - 1, pt.y - 1, 3, 3, cor); }
    if (o.corpo) { const pe = 440; for (const s of [-1, 1]) risco([[o.x1 + s * 10, pe - 3], [o.x1 + s * 26, pe - 3], [o.x1 + s * 31, pe - 9]], cor, 3); return; }
    const s = Math.sign(o.x1 - o.x0) || 1; if (Math.abs(o.x1 - o.x0) < 20) { P(o.x1 - o.rx, o.y1 + o.ry, o.rx * 2, 3, cor); } else dentes(o.x1, o.y1, s, cor);
    const pos = L().ponto(o, 0); c.save(); c.globalAlpha *= .6; movel(o, pos, 0, cor, t); c.restore();
  }

  /* ---------- impacto: faíscas na cor do chefe ---------- */
  function impacto(m, cor) {
    const u = m.idade / .35, d = 6 + 22 * u; c.save(); c.globalAlpha *= 1 - u;
    if (m.area) for (let i = 0; i < 10; i++) { const xx = m.x + (hsh(i) - .5) * m.w, yy = m.y - 4 - u * 30 * hsh(i * 3); P(xx - 2, yy - 2, 4, 4, i % 2 ? cor : '#ffffff'); }
    else for (let i = 0; i < 8; i++) { const a = q(i * .785 + .39, 8); P(m.x + Math.cos(a) * d - 2, m.y + Math.sin(a) * d - 2, 4 + (i % 2), 4, i % 2 ? cor : '#ffffff'); }
    c.restore();
  }

  /* ---------- a luta inteira ---------- */
  function desenhar(ctx, f, t, so) {
    if (!f) return; c = ctx; const cor = L().CHEFES[f.slug].cor;
    c.save(); c.imageSmoothingEnabled = false;
    for (const o of f.objetos) {
      const ativa = f.estado === 'firing', rel = ativa ? f.tempo - o.atraso : f.tempo - f.dur - o.atraso;
      if (o.fim) continue;
      if (!ativa || rel < 0) { const total = ativa ? Math.max(.6, o.atraso) : f.dur + o.atraso; aviso(o, cor, clamp(1 + rel / total, 0, 1), t); continue; }
      if (so === 'avisos') continue;
      const u = Math.min(1, rel / o.dur);
      if (o.area) zona(o, u, cor, t);
      else { const p = L().ponto(o, u);
        if (!o.corpo && u > .02) { const a = L().ponto(o, Math.max(0, u - .04 / o.dur)), dx = p.x - a.x, dy = p.y - a.y, cp = Math.hypot(dx, dy); if (cp > 6) { const s = Math.min(18, cp) / cp; risco([[p.x - dx * s, p.y - dy * s], [p.x, p.y]], cor, 2); } }
        movel(o, p, u, cor, t); }
    }
    if (so !== 'avisos') { for (const r of f.restos) { c.save(); c.globalAlpha *= Math.max(0, 1 - r.idade / .4); zona(r.o, 1, cor, t); c.restore(); } for (const m of f.marcas) impacto(m, cor); }
    // escondido (mergulho): o chão estufa e anda por baixo
    if (f.oculto) { const pe = f.piso; for (let i = 0; i < 9; i++) { const hh = 14 - Math.abs(i - 4) * 3 + ((Math.floor(t * 18) + i) % 2) * 2; P(f.x - 18 + i * 4, pe - hh, 4, hh, i % 2 ? '#7a5a3a' : '#5a3a2a'); P(f.x - 18 + i * 4, pe - hh, 4, 2, cor); }
      for (let i = 0; i < 4; i++) { const ph = (t * 4 + i * .25) % 1; P(f.x + (i - 1.5) * 8, pe - 14 - Math.sin(ph * Math.PI) * 16, 4, 4, '#8a6a4a'); } }
    // nome do golpe em cima do chefe durante o aviso (como no capítulo 1)
    if (f.estado === 'windup' && f.nome) { const a = Math.min(1, f.tempo * 6); c.save(); c.globalAlpha *= a; texto(f.nome, clamp(f.x, f.l + 210, f.r - 210), f.y - f.alto - 40 - (1 - a) * 8, Math.floor(t * 10) % 2 ? '#ffffff' : cor, 15); c.restore(); }
    if (f.estado === 'phaseChange') { const k = f.tempo / f.dur, a = Math.min(1, k * 5, (1 - k) * 4); c.save(); c.globalAlpha *= Math.max(0, a); texto('BARRA ' + f.fase + '!', clamp(f.x, f.l + 120, f.r - 120), f.y - f.alto - 50, cor, 22); c.restore(); }
    c.restore();
  }
  // pose do chefe: carrega encolhendo, solta esticando, desliza deitado
  function pose(f) {
    if (!f) return null; if (f.oculto) return { hide: 1, sx: 1, sy: 1, rot: 0 }; const u = Math.min(1, f.tempo / (f.dur || 1));
    const low = f.estado === 'firing' && f.objetos.find((o) => o.corpo && !o.fim && !o.salto && f.tempo >= o.atraso);
    if (low) return { sx: 1.25, sy: .42, rot: 0, rastro: 1 };
    const carga = f.estado === 'windup' ? u * u : 0, golpe = f.estado === 'firing' ? Math.sin(Math.min(1, u * 2.2) * Math.PI) : 0;
    return { sx: 1 + carga * .06 - golpe * .035, sy: 1 - carga * .09 + golpe * .06, rot: (golpe * .09 - carga * .06) * (f.dir || 1), rastro: 0 };
  }
  // faixas pintadas no chão nas duas pontas da luta
  function demarcar(ctx, A, piso, t, fora) {
    c = ctx; c.save(); c.imageSmoothingEnabled = false;
    for (const [x, s] of [[A[0], 1], [A[1], -1]]) {
      const alerta = fora && Math.floor(t * 6) % 2;
      for (let k = 0; k < 6; k++) { P(x - 6, piso + 2 + k * 3, 12, 3, (k % 2) ? (alerta ? '#ff3a2a' : '#e8c24c') : '#1a1a1e'); }
      for (let y = piso - 4; y < piso + 20; y += 6) P(x - 7 + (y % 12 ? 0 : 7), y, 7, 3, alerta ? '#ff3a2a' : '#e8c24c');
      // cone
      const cx = x + s * 22; P(cx - 9, piso - 3, 18, 3, tinta); P(cx - 8, piso - 4, 16, 3, '#2a2a2a'); P(cx - 6, piso - 18, 12, 14, tinta); P(cx - 5, piso - 17, 10, 13, '#ff6a1a'); P(cx - 4, piso - 13, 8, 3, '#ffffff'); P(cx - 3, piso - 22, 6, 5, '#ff6a1a');
      // luz no chão mostrando o lado de dentro
      c.save(); c.globalAlpha *= .22 + .1 * Math.sin(t * 3); P(Math.min(x, x + s * 70), piso - 2, 70, 4, alerta ? '#ff3a2a' : '#e8c24c'); c.restore();
    }
    c.restore();
  }
  window.OrigensLutaArte = Object.freeze({ desenhar, pose, demarcar, MAPAS });
})();
