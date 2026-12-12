/* Capítulo 3 · Ilhéus — cenários 60, 61 e 62, no mesmo estilo dos mapas HD (HdMaps.kit):
   pixels de arte de 482x270 escalados 2x, chão em y=220 (440 na tela), céu com hora do dia, luzes à noite e shader.
   Referências: a orla da Avenida Soares Lopes (calçadão de pedra portuguesa em ondas, coqueiros, barracas de praia,
   o mar aberto com os ilhéus que dão nome à cidade e o farol no Morro de Pernambuco), a Catedral de São Sebastião
   (fachada clara, duas torres e a grande cúpula verde-acinzentada de frente para o mar), o bar amarelo da praça
   (aqui "BAR VESÚBIO"), o Centro Histórico (sobrados coloridos, Teatro Municipal, a Igreja Matriz de São Jorge,
   ruas de paralelepípedo e o bondinho de turismo), a ponte estaiada do Pontal sobre a baía e as fazendas de cacau
   em cabruca (cacaueiros na sombra das árvores altas da mata atlântica, frutos amarelos e vermelhos no tronco,
   barcaças de secagem com telhado de correr e o mico-leão-de-cara-dourada nos galhos).
   60 Orla de Ilhéus · 61 Centro Histórico · 62 Fazenda de Cacau. As lojas são paródias (só o nome).
   Nada aqui muda os cenários das outras campanhas. */
(() => {
  'use strict';
  if (window.IlheusCenarios || !window.CampanhaCenarios?.arte || !window.HdMaps?.kit) return;
  const CC = window.CampanhaCenarios, A = CC.arte, HK = window.HdMaps.kit;
  const { R, mk, hash, cl, mix, limb, sky, haze, tile, vis, night, shadeHex, pick, lightAdd, lampGlow, fog } = A;

  // pixel de verdade: elipse em degrau, degradê em faixas (com pontilhado na troca) no lugar do liso
  const ell = (c, x, y, rx, ry, col) => { c.fillStyle = col; c.beginPath(); const X0 = Math.round(x), Y0 = Math.round(y); rx = Math.max(.5, rx); ry = Math.max(.5, ry); for (let j = -Math.ceil(ry); j < ry; j++) { const v = (j + .5) / ry; if (v * v > 1) continue; const hw = Math.round(rx * Math.sqrt(1 - v * v)); if (hw > 0) c.rect(X0 - hw, Y0 + j, hw * 2, 1); } c.fill(); };
  const mixq = (a, b, k) => mix(a, b, Math.round(Math.max(0, Math.min(1, k)) * 7) / 7);
  const css = HK.css, TAU = Math.PI * 2, LW = 482, LH = 270;
  const px = (c, s, x, y, col, o) => window.CampanhaCamadas?.kit?.pxText?.(c, s, x, y, col, o);
  const sw = (t, i, k = 1) => Math.sin(t * 1.3 + i * 1.7) * k + Math.sin(t * 2.9 + i) * k * .35; // balanço do vento

  /* =====================================================================
     peças comuns
     ===================================================================== */
  // coqueiro: tronco curvado com anéis, cocos e folhas que balançam com o vento
  function coqueiro(c, x, base, h, lean, t, seed, escala = 1) {
    const top = [x + lean * h * .32, base - h];
    for (let i = 0; i <= h; i += 2) { const k = i / h, xx = x + lean * h * .32 * k * k, w = Math.max(2, Math.round((4 - k * 1.6) * escala));
      R(c, xx - w / 2, base - i, w, 2, (i / 2) % 3 ? '#8a6a48' : '#6e5236'); R(c, xx - w / 2, base - i, 1, 2, '#a88a62'); }
    const [tx, ty] = top, wind = sw(t, seed, 2.2);
    for (let f = 0; f < 8; f++) { const a = -Math.PI / 2 + (f - 3.5) * .42 + wind * .05, len = (20 + hash(seed + f) * 9) * escala, droop = 9 * escala;
      const pts = []; for (let k = 0; k <= 6; k++) { const u = k / 6; pts.push([tx + Math.cos(a) * len * u + wind * u * u, ty + Math.sin(a) * len * u * .55 + droop * u * u]); }
      limb(c, pts, 1, '#3f6a2a');
      for (let k = 1; k <= 6; k++) { const [lx, ly] = pts[k]; const fl = 5 - k * .5; R(c, lx, ly + 1, 1, fl * escala, k % 2 ? '#4f8a34' : '#5f9a3e'); R(c, lx + (a < -Math.PI / 2 ? 1 : -1), ly + 1, 1, fl * escala * .8, '#3a7228'); } }
    for (let k = 0; k < 3; k++) ell(c, tx - 2 + k * 2, ty + 2 + (k % 2), 2, 2, k === 1 ? '#6a8a2a' : '#5a4a22');
  }
  // guarda-sol de praia listrado
  function guardaSol(c, x, y, cores, t, seed) { const wob = Math.round(sw(t, seed, .6)); R(c, x, y, 1, 26, '#e8e2d2');
    for (let k = -12; k <= 12; k++) { const yy = y - 3 + Math.abs(k) * .35 + (Math.abs(k) > 10 ? 1 : 0); R(c, x + k + wob * (Math.abs(k) / 12), yy, 1, 4 - Math.abs(k) * .15, cores[Math.floor((k + 12) / 5) % cores.length]); }
    R(c, x - 1, y - 5, 3, 2, '#e8e2d2'); }
  function cadeira(c, x, y, cor) { limb(c, [[x, y], [x + 8, y - 7]], 1, '#b8b2a2'); R(c, x + 2, y - 3, 9, 2, cor); limb(c, [[x + 9, y - 2], [x + 12, y]], 1, '#b8b2a2'); }
  // banhistas pequenos (de longe)
  function banhista(c, x, y, t, i, nada) {
    const sk = pick(['#e0b08a', '#9a6440', '#c88a60', '#6a4430', '#f0c8a8'], i), roupa = pick(['#e8433a', '#3c8ad8', '#f2c94c', '#d84a7a', '#2a2a2a', '#4ab88a'], i * 3);
    if (nada) { const b = Math.sin(t * 2 + i) > 0 ? 0 : 1; R(c, x, y + b, 3, 3, sk); R(c, x - 2, y + 2 + b, 7, 1, 'rgba(255,255,255,.6)'); if (Math.sin(t * 3 + i) > .3) R(c, x + 3, y - 1, 1, 3, sk); return; }
    const p = Math.floor(t * 4 + i) % 2; R(c, x, y - 10, 3, 3, sk); R(c, x, y - 7, 3, 4, sk); R(c, x, y - 4, 3, 2, roupa); R(c, x + (p ? 0 : 1), y - 2, 1, 2, sk); R(c, x + (p ? 2 : 1), y - 2, 1, 2, sk);
  }
  function gaivota(c, x, y, t, i, s = 1) { const f = Math.sin(t * 7 + i) > 0; R(c, x - 1, y, 3, 1, '#f2f2ee'); R(c, x + 2, y, 1, 1, '#e8a030');
    if (f) { R(c, x - 4 * s, y - 2, 3 * s, 1, '#e8e8e2'); R(c, x + 2, y - 2, 3 * s, 1, '#e8e8e2'); R(c, x - 5 * s, y - 3, 1, 1, '#3a3a3a'); R(c, x + 4 * s, y - 3, 1, 1, '#3a3a3a'); }
    else { R(c, x - 4 * s, y + 1, 3 * s, 1, '#d8d8d2'); R(c, x + 2, y + 1, 3 * s, 1, '#d8d8d2'); } }
  // poste de ferro da orla com luminária dupla
  function posteOrla(c, x, top = 150) { R(c, x, top, 2, 206 - top, '#2a3a3a'); R(c, x, top, 1, 206 - top, '#4a5e5e'); R(c, x - 7, top - 1, 16, 1, '#2a3a3a');
    for (const dx of [-7, 7]) { R(c, x + dx - 2, top, 5, 5, '#2a3a3a'); R(c, x + dx - 1, top + 1, 3, 3, '#fff0b4'); } R(c, x - 2, 202, 6, 4, '#2a3a3a'); }
  // pedra portuguesa em ondas (o calçadão da orla)
  function calcadaOndas(c, x0, w, y0, y1) { // ondas finas, mais juntas no fundo e mais largas perto da câmera
    for (let y = y0; y < y1; y++) R(c, x0, y, w, 1, css(mixq([.93, .9, .84], [.84, .8, .72], (y - y0) / (y1 - y0))));
    let y = y0 + 2, k = 0; while (y < y1 - 1) { const amp = 1 + k * .25, per = 10 + k * 2.2, th = k > 5 ? 2 : 1;
      for (let x = x0; x < x0 + w; x++) R(c, x, y + Math.round(Math.sin(x / per * Math.PI) * amp), 1, th, k % 2 ? '#34343a' : '#4a4a52');
      y += 4 + k * 1.3; k++; }
    for (let i = 0; i < w * (y1 - y0) / 24; i++) R(c, x0 + hash(i * 1.7 + x0) * w, y0 + hash(i * 2.3 + y0) * (y1 - y0), 1, 1, hash(i) > .5 ? 'rgba(0,0,0,.1)' : 'rgba(255,255,255,.25)');
    R(c, x0, y0, w, 1, '#b8b0a0');
  }
  // sobrado colonial colorido (Centro Histórico)
  function sobrado(c, x, w, h, cor, sd, op = {}) {
    const y = 206 - h, esc = shadeHex(cor, .78), cl2 = shadeHex(cor, 1.12);
    R(c, x, y, w, h, cor); for (let k = 0; k < w * h / 18; k++) R(c, x + hash(sd + k) * w, y + hash(sd + k * 3) * h, 1 + (k % 2), 1, hash(k + sd) > .5 ? esc : cl2); // reboco manchado
    R(c, x, y, w, 2, '#f2ecd8'); R(c, x - 1, y - 6, w + 2, 6, '#f2ecd8'); R(c, x - 1, y - 6, w + 2, 1, '#ffffff'); R(c, x - 1, y - 1, w + 2, 1, '#bdb6a2'); // platibanda
    if (op.frontao) { for (let k = 0; k < 10; k++) R(c, x + w / 2 - 14 + k * 1.4, y - 7 - k, 28 - k * 2.8, 1, '#f2ecd8'); ell(c, x + w / 2, y - 11, 3, 3, cor); }
    for (let k = 4; k < w - 4; k += 6) { R(c, x + k, y - 9, 3, 3, '#f2ecd8'); } // balaústres
    R(c, x, y + h - 4, w, 4, shadeHex(cor, .62)); R(c, x, 202, w, 4, '#8a7e6a');
    const nj = Math.max(2, Math.floor(w / 22)), sp = w / nj, andares = h > 60 ? 2 : 1;
    for (let a = 0; a < andares; a++) for (let j = 0; j < nj; j++) { const jx = Math.round(x + sp * j + sp / 2 - 5), jy = a === 0 && andares === 2 ? y + 10 : 206 - 34;
      const porta = a === andares - 1 && j === Math.floor(nj / 2);
      R(c, jx - 2, jy - 2, 14, (porta ? 30 : 22) + 2, '#f2ecd8'); R(c, jx, jy, 10, porta ? 30 : 20, pick(['#2c5a7a', '#3c7a4a', '#7a3a2a', '#2a4a6a'], sd + j));
      R(c, jx + 4, jy, 2, porta ? 30 : 20, 'rgba(0,0,0,.25)'); ell(c, jx + 5, jy, 5, 2, '#f2ecd8');
      if (a === 0 && andares === 2) { R(c, jx - 3, jy + 20, 16, 1, '#2a2a2a'); for (let k = 0; k < 16; k += 2) R(c, jx - 3 + k, jy + 14, 1, 6, '#2a2a2a'); R(c, jx - 3, jy + 14, 16, 1, '#2a2a2a'); // sacada de ferro
        if (hash(sd + j * 5) > .6) { R(c, jx + 11, jy + 10, 3, 4, '#c43c3a'); ell(c, jx + 12, jy + 9, 3, 2, '#3c8a3a'); } } }
    return { x, y, w, h };
  }
  // cacaueiro: tronco baixo e torto, folhas grandes e os frutos nascendo do tronco e dos galhos
  function cacaueiro(c, x, t, sd, k = 1) {
    const h = 46 * k, wind = sw(t, sd, 1);
    limb(c, [[x, 214], [x + 2, 214 - h * .4], [x - 1, 214 - h * .7]], 3, '#5a4632'); limb(c, [[x + 1, 214 - h * .45], [x + 14 * k, 214 - h * .8]], 2, '#5a4632'); limb(c, [[x, 214 - h * .55], [x - 13 * k, 214 - h * .85]], 2, '#5a4632');
    for (let i = 0; i < 16; i++) { const lx = x + (hash(sd + i) - .5) * 44 * k + wind, ly = 214 - h * (.68 + hash(sd + i * 3) * .45);
      ell(c, lx, ly, 6 * k, 3 * k, pick(['#2f5a2a', '#3a6a2e', '#477a34', '#2a4e26'], sd + i)); R(c, lx - 4 * k, ly, 8 * k, 1, 'rgba(160,200,120,.35)'); }
    for (let i = 0; i < 9; i++) { const fx = x + (hash(sd + i * 7) - .5) * 20 * k, fy = 214 - h * (.25 + hash(sd + i * 11) * .5), cor = pick(['#e8b030', '#d87a2a', '#c43c2a', '#8a3a5a', '#9ab83a'], sd + i);
      ell(c, fx, fy, 2 * k, 4 * k, shadeHex(cor, .7)); ell(c, fx - .5, fy - .5, 1.6 * k, 3.4 * k, cor); R(c, fx - 1, fy - 2, 1, 4 * k, shadeHex(cor, 1.25)); }
  }
  function bananeira(c, x, t, sd) { R(c, x - 2, 160, 4, 54, '#7a8a4a'); R(c, x - 2, 160, 1, 54, '#9aa860'); const wind = sw(t, sd, 1.5);
    for (let f = 0; f < 6; f++) { const a = -Math.PI / 2 + (f - 2.5) * .55, len = 26; const pts = []; for (let k = 0; k <= 5; k++) { const u = k / 5; pts.push([x + Math.cos(a) * len * u + wind * u, 160 + Math.sin(a) * len * u * .6 + 10 * u * u]); }
      for (let k = 1; k < pts.length; k++) { const [lx, ly] = pts[k]; R(c, lx - 2, ly, 5, 3, f % 2 ? '#5a9a3a' : '#4a8a30'); if (k === 4 && f % 3 === 0) R(c, lx, ly + 2, 2, 3, '#c8b04a'); } limb(c, pts, 1, '#3a6a28'); }
    if (sd % 2) { for (let k = 0; k < 4; k++) R(c, x + 2, 168 + k * 3, 4, 2, '#d8c84a'); ell(c, x + 4, 182, 2, 3, '#7a2a4a'); } }

  /* =====================================================================
     60 · ORLA DE ILHÉUS (Avenida Soares Lopes)
     ===================================================================== */
  const ORLA = { W: 2600, PRAIA: 1500, CATED: 1800, BAR: 2110 };
  const F40 = {};
  // o mar: faixas que escurecem para o fundo, brilho do sol (ou da lua) e ondinhas andando
  function mar(c, s, t, camL, y0 = 118, y1 = 178) {
    const nt = night(s), deep = mix([.1, .38, .52], [.03, .07, .16], nt), raso = mix([.22, .62, .66], [.05, .12, .22], nt), ceu = s.bot || [.8, .9, 1];
    for (let y = y0; y < y1; y += 2) { const k = (y - y0) / (y1 - y0), col = mix(mix(deep, raso, k * k), ceu, (1 - k) * .28); R(c, 0, y, LW, 2, css(col)); }
    for (let i = 0; i < 140; i++) { const ry = y0 + 2 + Math.pow(hash(i + 5), 1.6) * (y1 - y0 - 6), k = (ry - y0) / (y1 - y0), sp = 2 + k * 10;
      const x = ((hash(i) * 900 + t * sp * (hash(i + 2) > .5 ? 1 : -.6) - camL * (.04 + k * .12)) % 520 + 520) % 520 - 20, w = 2 + k * 9;
      R(c, x, ry, w, 1, nt > .5 ? 'rgba(120,150,200,.35)' : `rgba(220,245,255,${.25 + k * .3})`); if (k > .5 && hash(i + 9) > .7) R(c, x + 1, ry + 1, w - 2, 1, 'rgba(10,50,70,.35)'); }
    // brilho do sol/lua: coluna de faíscas na direção do astro
    const sunX = s.sunT !== null ? 40 + s.sunT * 400 - camL * .012 : s.moonT !== null ? 50 + s.moonT * 380 - camL * .012 : -999;
    if (sunX > -60) for (let y = y0 + 1; y < y1; y += 2) { const k = (y - y0) / (y1 - y0), w = 3 + k * 26; for (let j = 0; j < 3; j++) { const off = Math.sin(t * 3 + y * .7 + j * 2) * w; if (hash(Math.floor(t * 6) + y + j) > .45) R(c, sunX + off, y, 2 + k * 3, 1, s.sunT !== null ? `rgba(255,250,210,${.55 - k * .25})` : 'rgba(220,230,255,.5)'); } }
  }
  function buildIlhas() { // os ilhéus (ilhotas), o Morro de Pernambuco com o farol, navio e o porto
    const T = 964, [cv, c] = mk(T, LH);
    const ilha = (x, w, h, sd) => { for (let k = -w; k <= w; k++) { const hh = Math.round(h * Math.sqrt(1 - (k / w) ** 2) * (.85 + hash(sd + k) * .15)); R(c, x + k, 118 - hh, 1, hh, k < 0 ? '#5a7a5a' : '#4a6a4e'); R(c, x + k, 118 - hh, 1, 1, '#7a9a6a'); if (hash(sd + k * 3) > .7) R(c, x + k, 118 - hh + 2, 1, 2, '#6a7a62'); }
      for (let k = -w; k <= w; k += 3) R(c, x + k, 116, 2, 2, '#7a7468'); };
    ilha(120, 26, 9, 1); ilha(170, 10, 5, 7); ilha(560, 18, 7, 3);
    // Morro de Pernambuco com o farol listrado
    for (let k = -70; k <= 70; k++) { const hh = Math.round(28 * Math.pow(Math.cos(k / 70 * Math.PI / 2), 1.3)); R(c, 790 + k, 118 - hh, 1, hh, k < 0 ? '#4e7050' : '#41604a'); if (hash(k + 40) > .6) R(c, 790 + k, 118 - hh + 1 + hash(k) * 8, 1, 2, '#5e8a5a'); }
    for (let i = 0; i < 6; i++) { R(c, 786, 76 + i * 3, 6, 3, i % 2 ? '#f2efe6' : '#c43c3a'); } R(c, 785, 73, 8, 3, '#2a2a2a'); R(c, 787, 71, 4, 2, '#fff0b4'); R(c, 784, 94, 10, 2, '#f2efe6');
    // porto: guindastes e navio
    for (const gx of [880, 912]) { R(c, gx, 86, 2, 32, '#c8603a'); R(c, gx - 10, 86, 26, 2, '#c8603a'); limb(c, [[gx + 1, 86], [gx + 14, 96]], 1, '#3a3a3a'); }
    R(c, 300, 108, 70, 8, '#2a3a4a'); R(c, 300, 112, 70, 4, '#c43c3a'); for (let k = 0; k < 8; k++) R(c, 308 + k * 7, 100, 6, 8, pick(['#e8833a', '#2c6ab8', '#3c8a5a', '#c43c3a', '#e8c24c'], k)); R(c, 356, 92, 10, 16, '#f2efe6'); R(c, 358, 94, 6, 2, '#2a3a4a');
    return cv;
  }
  function barraca(c, x, nome, cor, sd) { // barraca de praia: palha, balcão, geladeira e mesinhas
    for (let k = 0; k < 4; k++) R(c, x + k * 18, 166, 2, 32, '#6a4a2a');
    for (let k = 0; k < 16; k++) R(c, x - 6 + k * 0, 0, 0, 0, '#000');
    for (let r = 0; r < 12; r++) R(c, x - 8 + r * .3, 154 + r, 72 - r * .6, 1, r % 3 ? '#c8a050' : '#a8802e'); // telhado de palha
    for (let k = 0; k < 70; k += 2) R(c, x - 8 + k, 165 + (hash(sd + k) > .5 ? 1 : 0), 1, 3, '#a8802e');
    R(c, x + 2, 184, 54, 12, cor); R(c, x + 2, 184, 54, 2, shadeHex(cor, 1.3)); R(c, x + 4, 172, 12, 12, '#e8e8e2'); R(c, x + 5, 174, 10, 4, '#c8dce8');
    R(c, x + 20, 158, 30, 6, '#f2efe6'); px(c, nome, x + 35, 158.5, '#2a2a2a');
    for (let k = 0; k < 3; k++) R(c, x + 22 + k * 9, 176, 5, 8, pick(['#3c8a3a', '#c43c3a', '#f2c94c'], sd + k));
  }
  function catedral(c, x) { // Catedral de São Sebastião: fachada clara, duas torres e a cúpula grande atrás
    const cx = x, base = 206, pal = '#ece4d0', som = '#c8bea8', dom = '#7d9a94', domE = '#5a7470';
    // cúpula
    ell(c, cx, 58, 40, 30, domE); ell(c, cx - 4, 55, 34, 27, dom); for (let k = -36; k <= 36; k += 6) limb(c, [[cx + k * .2, 30], [cx + k, 72]], 1, domE); R(c, cx - 42, 72, 84, 10, pal); for (let k = -40; k < 40; k += 6) R(c, cx + k, 74, 3, 6, som);
    R(c, cx - 4, 22, 8, 10, pal); R(c, cx - 1, 12, 2, 10, '#c8b060'); R(c, cx - 3, 15, 6, 1, '#c8b060');
    // nave
    R(c, cx - 70, 82, 140, base - 82, pal); R(c, cx - 70, 82, 140, 3, '#fffaf0');
    for (let k = -60; k <= 50; k += 22) { R(c, cx + k, 96, 10, 26, '#5a6a7a'); ell(c, cx + k + 5, 96, 5, 4, '#5a6a7a'); R(c, cx + k + 4, 96, 2, 26, '#7a8a9a'); }
    // torres
    for (const tx of [cx - 92, cx + 66]) { R(c, tx, 40, 26, base - 40, pal); R(c, tx + 24, 40, 2, base - 40, som); for (let y = 52; y < 190; y += 34) { R(c, tx + 8, y, 10, 18, '#4a5a6a'); ell(c, tx + 13, y, 5, 4, '#4a5a6a'); } R(c, tx - 2, 38, 30, 4, pal);
      ell(c, tx + 13, 30, 12, 10, dom); ell(c, tx + 11, 28, 9, 8, '#93b0a8'); R(c, tx + 12, 14, 2, 8, '#c8b060'); R(c, tx + 10, 17, 6, 1, '#c8b060'); }
    // portal
    R(c, cx - 18, 150, 36, 56, som); ell(c, cx, 150, 18, 12, som); R(c, cx - 14, 152, 28, 54, '#5a3a24'); ell(c, cx, 152, 14, 9, '#5a3a24'); R(c, cx - 1, 152, 2, 54, '#3a2414');
    ell(c, cx, 118, 12, 12, som); ell(c, cx, 118, 10, 10, '#8a6ab8'); for (let a = 0; a < 8; a++) limb(c, [[cx, 118], [cx + Math.cos(a / 8 * TAU) * 9, 118 + Math.sin(a / 8 * TAU) * 9]], 1, '#e8c24c'); // rosácea
    for (let k = 0; k < 9; k++) R(c, cx - 28 + k * 7, base - k * 0, 0, 0, '#000');
    for (let k = 0; k < 4; k++) R(c, cx - 40 + k * 2, base - 2 - k * 2, 80 - k * 4, 2, k % 2 ? '#d8d0bc' : '#c8c0aa'); // escadaria
  }
  function barVesubio(c, x) { // o bar amarelo da praça, com mesinhas na calçada
    const w = 150, y = 120; R(c, x, y, w, 86, '#e8b84a'); for (let k = 0; k < 160; k++) R(c, x + hash(k + 70) * w, y + hash(k + 71) * 86, 2, 1, hash(k) > .5 ? '#d8a43a' : '#f2c860');
    R(c, x - 2, y - 8, w + 4, 8, '#f2ecd8'); R(c, x - 2, y - 8, w + 4, 1, '#ffffff'); R(c, x, y + 38, w, 3, '#f2ecd8');
    for (let j = 0; j < 6; j++) { const jx = x + 8 + j * 24; R(c, jx, y + 8, 12, 24, '#2c5a4a'); ell(c, jx + 6, y + 8, 6, 3, '#2c5a4a'); R(c, jx + 5, y + 8, 2, 24, '#1c3a2e'); R(c, jx - 2, y + 30, 16, 2, '#2a2a2a'); }
    for (let j = 0; j < 5; j++) { const jx = x + 10 + j * 28; R(c, jx, y + 50, 16, 36, '#2c5a4a'); ell(c, jx + 8, y + 50, 8, 4, '#2c5a4a'); R(c, jx + 2, y + 54, 12, 14, '#ffe9a0'); }
    R(c, x + 30, y + 41, 90, 9, '#7a2a1a'); px(c, 'BAR VESUBIO', x + 75, y + 43, '#f2e2a0');
    for (let m = 0; m < 4; m++) { const mx = x + 12 + m * 36; R(c, mx, 196, 14, 2, '#f2efe6'); R(c, mx + 6, 198, 2, 8, '#c8c8c8'); R(c, mx - 4, 200, 3, 6, '#e83a3a'); R(c, mx + 15, 200, 3, 6, '#e83a3a'); ell(c, mx + 7, 180, 13, 3, pick(['#e8433a', '#2c6ab8', '#f2c94c', '#3c8a3a'], m)); R(c, mx + 6, 182, 1, 14, '#e8e2d2'); }
  }
  function buildOrla() {
    const W = ORLA.W, [cv, c] = mk(W, LH), P = ORLA.PRAIA;
    // areia seca (a molhada e a espuma são animadas por baixo)
    for (let y = 180; y < 206; y++) { const k = (y - 180) / 26; R(c, 0, y, P + 40, 1, css(mixq([.93, .85, .66], [.86, .76, .56], k))); }
    for (let x = 0; x < P + 40; x += 2) if (hash(x * .9) > .45) R(c, x, 180 - (hash(x) > .7 ? 1 : 0), 2, 1, '#ecdcb0');
    for (let i = 0; i < P * 3; i++) R(c, hash(i * 1.1) * P, 181 + hash(i * 2.7) * 24, 1, 1, pick(['#c8b48a', '#f8ecc8', '#b8a47a', '#e2d2a6'], i));
    for (let i = 0; i < 60; i++) { const x = hash(i + 400) * P, y = 186 + hash(i + 401) * 16; ell(c, x, y, 1.5, 1, pick(['#f2e6d8', '#e8c8b0', '#d8a888'], i)); } // conchas
    for (let i = 0; i < 26; i++) { const x = 40 + i * 57 + hash(i) * 20; R(c, x, 192 + (i % 3), 2, 1, '#c8b086'); R(c, x + 4, 194 + (i % 3), 2, 1, '#c8b086'); } // pegadas
    // barracas, guarda-sóis, cadeiras, posto do salva-vidas, quadra de vôlei
    const nomes = [['CABANA ARRETADA', '#c43c3a'], ['BARRACA DO TIAO', '#2c6ab8'], ['COCO GELADO', '#3c8a3a'], ['CABANA DOS ILHEUS', '#e8833a']];
    nomes.forEach(([n, cor], i) => barraca(c, 90 + i * 360, n, cor, i * 11));
    R(c, 600, 150, 2, 50, '#f2efe6'); R(c, 626, 150, 2, 50, '#f2efe6'); R(c, 596, 146, 36, 14, '#e8433a'); R(c, 596, 146, 36, 2, '#ff6a5a'); px(c, 'SALVA-VIDAS', 614, 151, '#ffffff'); R(c, 600, 170, 28, 2, '#f2efe6'); for (let k = 0; k < 6; k++) R(c, 602, 174 + k * 5, 24, 1, '#c8c8c0');
    R(c, 1150, 168, 1, 30, '#e8e2d2'); R(c, 1230, 168, 1, 30, '#e8e2d2'); for (let k = 0; k < 80; k += 2) for (let j = 0; j < 10; j += 2) R(c, 1151 + k, 170 + j, 1, 1, 'rgba(240,240,230,.7)'); R(c, 1151, 169, 80, 1, '#f2efe6');
    // mureta e calçadão
    R(c, 0, 204, W, 4, '#d8d0bc'); R(c, 0, 204, W, 1, '#f2ecd8'); R(c, 0, 207, W, 1, '#a8a08c');
    calcadaOndas(c, 0, W, 208, 270); for (let x = 0; x < W; x += 3) if (hash(x * 1.3) > .55) R(c, x, 208 + hash(x) * 4, 2, 1, '#e8d8a8'); // areia que o vento traz
    R(c, 0, 219, W, 1, 'rgba(0,0,0,.18)');
    // praça: grama, jardim, palmeiras imperiais, catedral e o bar
    R(c, P + 40, 150, W - P - 40, 56, '#000'); c.clearRect(P + 40, 0, W - P - 40, 206);
    for (let y = 186; y < 206; y++) R(c, P + 40, y, W - P - 40, 1, y % 3 ? '#5a9a4a' : '#4e8a42');
    catedral(c, ORLA.CATED); barVesubio(c, ORLA.BAR);
    // prédios antigos da orla depois do bar
    const ed = [[2280, 70, 96, '#d8e2e8'], [2356, 60, 70, '#f2c8a0'], [2420, 96, 120, '#ece4d0'], [2520, 80, 84, '#a8d0c8']];
    for (const [x, w, h, cor] of ed) { const y = 206 - h; R(c, x, y, w, h, cor); R(c, x, y, w, 2, '#ffffff'); for (let yy = y + 8; yy < 196; yy += 14) for (let xx = x + 6; xx < x + w - 8; xx += 12) { R(c, xx, yy, 7, 9, '#4a6a8a'); R(c, xx, yy, 7, 2, '#6a8aa8'); } R(c, x, 196, w, 10, shadeHex(cor, .8)); }
    R(c, 2420, 80, 96, 10, '#2c5a7a'); px(c, 'HOTEL DA ORLA', 2468, 82, '#ffffff'); R(c, 2290, 172, 50, 9, '#d84a7a'); px(c, 'SORVETERIA', 2315, 174, '#ffffff');
    // canteiros com crótons e hibiscos
    for (let x = P + 60; x < W; x += 46) { if (Math.abs(x - ORLA.CATED) < 100) continue; for (let k = 0; k < 7; k++) ell(c, x + k * 3, 200 - hash(x + k) * 4, 3, 2, pick(['#3c8a3a', '#c43c3a', '#e8a030', '#2f6a2e'], x + k)); R(c, x - 2, 202, 26, 3, '#a8a08c'); }
    return cv;
  }
  function orla(c, s, t, camL) {
    if (!F40.mid) { F40.ilhas = buildIlhas(); F40.mid = buildOrla(); }
    const nt = night(s), P = ORLA.PRAIA;
    sky(c, s, t, camL); mar(c, s, t, camL); tile(c, F40.ilhas, camL * .04); haze(c, s, t, camL, 96, 130);
    { const x = ((790 - camL * .04) % 964 + 964) % 964; if (nt > .3 && vis(x, 400)) { c.save(); c.globalCompositeOperation = 'lighter'; const a = (t * 1.2) % TAU, d = Math.cos(a); c.fillStyle = `rgba(255,240,180,${.18 * nt * Math.abs(d)})`; window.IlheusPx.poli(c, [[x, 72], [x + d * 220, 62], [x + d * 220, 84]], null, 1); c.restore(); } } // facho do farol
    // jangadas, veleiro e kitesurfe no mar
    for (let i = 0; i < 3; i++) { const x = ((i * 300 + t * (4 + i)) % 1400) - camL * .1 - 100, y = 130 + i * 12 + Math.sin(t * 1.5 + i) * 1.2; if (!vis(x, 30)) continue; R(c, x - 8, y, 18, 2, '#8a6a48'); limb(c, [[x, y], [x, y - 16]], 1, '#6a4a2a'); for (let k = 0; k < 14; k++) R(c, x + 1, y - 15 + k, 1 + k * .55, 1, i === 1 ? '#f2c8a0' : '#f2efe6'); }
    { const x = ((t * 18) % 900) - camL * .12 - 100, y = 160 + Math.sin(t * 2) * 2; if (vis(x, 40)) { R(c, x, y, 6, 1, '#f2c94c'); R(c, x + 2, y - 5, 2, 5, '#2a2a2a'); limb(c, [[x + 3, y - 4], [x + 30, y - 34]], 1, 'rgba(255,255,255,.5)'); for (let k = 0; k < 18; k++) R(c, x + 22 + k, y - 40 + Math.abs(k - 9) * .6, 1, 4, k % 6 < 3 ? '#e8433a' : '#2c6ab8'); R(c, x - 8, y + 1, 8, 1, 'rgba(255,255,255,.7)'); } }
    // linha da água: areia molhada, espuma que vai e volta, banhistas e surfistas
    { const bx = -camL, wv = Math.sin(t * .9) * 3;
      for (let y = 172; y < 182; y++) R(c, bx, y, P + 40, 1, css(mixq([.62, .56, .42], [.8, .72, .52], (y - 172) / 10)));
      for (let k = 0; k < 3; k++) { const yy = 173 + k * 2 + wv * (1 - k * .3); for (let x = Math.max(0, -bx - 4); x < Math.min(P + 40, -bx + LW + 4); x += 2) if (hash(Math.floor(x / 2) + k * 77 + Math.floor(t * 2)) > .25) R(c, bx + x, yy + Math.round(Math.sin(x * .15 + t * 2 + k) * 1), 2, 1, `rgba(255,255,255,${.75 - k * .2})`); }
      for (let i = 0; i < 18; i++) { const wx = hash(i + 200) * P, sx = wx - camL; if (!vis(sx, 10)) continue; banhista(c, sx + Math.sin(t * .3 + i) * 6, 164 + hash(i + 201) * 8, t, i, true); }
      for (let i = 0; i < 2; i++) { const wx = 300 + i * 700 + Math.sin(t * .4 + i) * 40, sx = wx - camL, y = 150 + ((t * 6 + i * 9) % 20); if (!vis(sx, 20)) continue; R(c, sx - 6, y + 4, 14, 2, i ? '#e8833a' : '#f2f2ee'); R(c, sx, y - 4, 3, 8, '#9a6440'); R(c, sx, y, 3, 4, '#2c6ab8'); R(c, sx - 8, y + 6, 20, 1, 'rgba(255,255,255,.8)'); } }
    c.drawImage(F40.mid, camL, 0, LW, LH, 0, 0, LW, LH);
    // na areia: guarda-sóis, gente tomando sol, coqueiros e o vôlei
    for (let i = 0; i < 22; i++) { const wx = 60 + i * 66 + hash(i) * 30, sx = wx - camL; if (!vis(sx, 20) || wx > P - 20) continue; guardaSol(c, sx, 174 + (i % 3) * 4, [pick(['#e8433a', '#2c6ab8', '#f2c94c', '#3c8a5a', '#d84a7a'], i), '#f2efe6'], t, i); cadeira(c, sx + 4, 202 - (i % 2) * 2, pick(['#2c6ab8', '#e8833a', '#f2efe6'], i)); if (i % 2) banhista(c, sx - 10, 200, t, i, false); }
    for (let i = 0; i < 4; i++) { const sx = 1160 + i * 20 - camL + Math.sin(t * 2 + i) * 6; if (vis(sx, 10)) banhista(c, sx, 200, t, i + 40, false); } { const bx = 1190 - camL + Math.sin(t * 1.4) * 34, by = 176 - Math.abs(Math.sin(t * 2.8)) * 26; if (vis(bx, 10)) { ell(c, bx, by, 2, 2, '#f2efe6'); R(c, bx - 1, by - 1, 1, 1, '#e8c24c'); } }
    for (let i = 0; i < 40; i++) { const wx = 20 + i * 64 + hash(i + 30) * 20, sx = wx - camL; if (!vis(sx, 50)) continue; if (Math.abs(wx - ORLA.CATED) < 110 || (wx > ORLA.BAR - 10 && wx < ORLA.BAR + 160)) continue; coqueiro(c, sx, 206, 64 + hash(i) * 30, (hash(i + 3) - .5) * .8, t, i); }
    for (let i = 0; i < 26; i++) { const wx = 30 + i * 100, sx = wx - camL; if (vis(sx, 20)) posteOrla(c, sx, 152); }
    // gaivotas e pombos da praça
    for (let i = 0; i < 6; i++) { const x = ((hash(i) * 600 + t * (14 + i * 3)) % 640) - 80, y = 40 + i * 12 + Math.sin(t + i) * 8; gaivota(c, x, y, t, i); }
    { const sx = ORLA.CATED - 30 - camL; if (vis(sx, 60)) for (let i = 0; i < 9; i++) { const jump = Math.sin(t * 5 + i * 1.3) > .8 ? 1 : 0; R(c, sx + i * 7, 203 - jump, 4, 2, '#8a9096'); R(c, sx + i * 7 + 3, 202 - jump, 2, 2, '#6a7076'); } }
    // vendedor de acarajé e de picolé passando no calçadão de trás
    for (let i = 0; i < 6; i++) { const wx = ((hash(i + 90) * ORLA.W + t * (8 + i * 2) * (i % 2 ? 1 : -1)) % ORLA.W + ORLA.W) % ORLA.W, sx = wx - camL; if (vis(sx, 10)) banhista(c, sx, 205, t, i + 70, false); }
    if (nt > .1) { const a = nt; c.save(); c.globalCompositeOperation = 'lighter'; const x = ORLA.CATED - camL; if (vis(x, 120)) { c.fillStyle = `rgba(255,220,150,${.16 * a})`; c.fillRect(x - 92, 40, 186, 166); } c.restore(); }
  }
  function orlaLights(g, s, t, camL) { const a = night(s); if (a < .05) return; for (let i = 0; i < 26; i++) { const sx = 30 + i * 100 - camL; if (vis(sx, 80)) { lampGlow(g, sx - 7, 154, a * .9); lampGlow(g, sx + 7, 154, a * .9); } }
    const bx = ORLA.BAR - camL; if (vis(bx, 160)) for (let j = 0; j < 5; j++) lightAdd(bx + 18 + j * 28, 176, .6 * a, 40);
    const cx = ORLA.CATED - camL; if (vis(cx, 140)) { lightAdd(cx, 120, .7 * a, 120); lightAdd(cx - 80, 60, .4 * a, 60); lightAdd(cx + 80, 60, .4 * a, 60); } }

  /* =====================================================================
     61 · CENTRO HISTÓRICO
     ===================================================================== */
  const CENTRO = { W: 2400, TEATRO: 640, IGREJA: 1210, FAB: 1960 };
  const F41 = {};
  function buildPontal() { // a baía, o morro do Pontal com casinhas e a ponte estaiada
    const T = 964, [cv, c] = mk(T, LH);
    for (let y = 118; y < 150; y++) R(c, 0, y, T, 1, css(mixq([.24, .5, .6], [.34, .6, .62], (y - 118) / 32)));
    for (let x = 0; x < T; x++) { const y = Math.round(100 + Math.sin(x / T * TAU * 2 + 1) * 10 + Math.sin(x / T * TAU * 7) * 4); R(c, x, y, 1, 118 - y, '#5f8a62'); R(c, x, y, 1, 1, '#7aa678'); }
    for (let i = 0; i < 70; i++) { const x = hash(i + 10) * T, y = 104 + hash(i + 11) * 12; R(c, x, y, 4, 3, pick(['#f2efe6', '#f2c8a0', '#a8d0e8', '#e8a0a0', '#f2e2a0'], i)); R(c, x - 1, y - 1, 6, 1, '#b8583a'); }
    // ponte estaiada: tabuleiro, mastro e cabos em leque
    R(c, 0, 116, T, 2, '#d8d8d0'); R(c, 0, 118, T, 1, '#8a8a84'); for (let x = 20; x < T; x += 70) R(c, x, 118, 3, 14, '#a8a8a0');
    const mx = 480; R(c, mx - 2, 54, 5, 64, '#e8e8e2'); R(c, mx - 2, 54, 1, 64, '#ffffff');
    for (let k = 1; k <= 9; k++) { limb(c, [[mx, 58 + k * 2], [mx - k * 22, 116]], 1, 'rgba(240,240,236,.8)'); limb(c, [[mx, 58 + k * 2], [mx + k * 22, 116]], 1, 'rgba(240,240,236,.8)'); }
    return cv;
  }
  function teatro(c, x) { const w = 170, y = 96; R(c, x, y, w, 110, '#efe0c0'); for (let k = 0; k < 200; k++) R(c, x + hash(k + 50) * w, y + hash(k + 51) * 110, 1, 1, '#dccca8');
    R(c, x - 4, y - 10, w + 8, 10, '#f8f0dc'); R(c, x - 4, y - 10, w + 8, 1, '#ffffff'); for (let k = 0; k < 9; k++) R(c, x + 30 + k * 12, y - 22 + Math.abs(k - 4) * 2, 10, 12 - Math.abs(k - 4) * 2, '#f8f0dc');
    for (let j = 0; j < 5; j++) { const jx = x + 12 + j * 32; R(c, jx, y + 12, 16, 30, '#3a5a7a'); ell(c, jx + 8, y + 12, 8, 6, '#3a5a7a'); R(c, jx + 7, y + 8, 2, 34, '#efe0c0'); R(c, jx - 2, y + 42, 20, 2, '#f8f0dc');
      R(c, jx, y + 58, 16, 52, '#6a2a1a'); ell(c, jx + 8, y + 58, 8, 6, '#6a2a1a'); R(c, jx + 7, y + 56, 2, 54, '#4a1a10'); }
    for (let k = 0; k < 6; k++) R(c, x + 4 + k * 32, y + 4, 4, 106, '#f8f0dc');
    R(c, x + 40, y + 46, 90, 9, '#7a2a2a'); px(c, 'TEATRO MUNICIPAL', x + 85, y + 48, '#f2e2a0'); }
  function igreja(c, x) { const pal = '#f4f0e6', y = 90; R(c, x, y + 30, 90, 206 - y - 30, pal); R(c, x + 60, y - 30, 30, 236 - y - 30, pal); R(c, x + 58, y - 34, 34, 4, '#e8e2d2');
    for (let k = 0; k < 7; k++) R(c, x + 64 + k, y - 34 - k * 3, 22 - k * 2, 3, '#c8b8a0'); R(c, x + 74, y - 64, 2, 14, '#c8a050'); R(c, x + 71, y - 59, 8, 1, '#c8a050');
    for (let k = 0; k < 14; k++) R(c, x + k * 3.2, y + 30 - Math.min(k, 14 - k) * 2.2, 3, 2, '#e8e2d2'); R(c, x + 60, y - 10, 30, 2, '#c8b060');
    R(c, x + 68, y, 14, 18, '#3a4a5a'); ell(c, x + 75, y, 7, 5, '#3a4a5a'); R(c, x + 70, y + 4, 10, 6, '#c8a050');
    R(c, x + 24, 150, 30, 56, '#5a3a24'); ell(c, x + 39, 150, 15, 10, '#5a3a24'); R(c, x + 38, 150, 2, 56, '#3a2414'); R(c, x + 16, 112, 12, 18, '#5a6a8a'); R(c, x + 50, 112, 12, 18, '#5a6a8a');
    R(c, x + 60, 120, 30, 86, '#ece6d8'); px(c, 'SAO JORGE', x + 39, 136, '#5a4a3a'); }
  function fabrica(c, x) { const w = 440, y = 70; // a fábrica do Coronel: tijolo, chaminés, esteira e o letreiro de bombom
    R(c, x, y, w, 136, '#8a4a32'); for (let yy = y; yy < 206; yy += 4) for (let xx = x + ((yy / 4) % 2 ? 4 : 0); xx < x + w; xx += 8) R(c, xx, yy, 7, 3, hash(xx + yy) > .5 ? '#9a5a3e' : '#7e422c');
    for (let k = 0; k < 3; k++) { const cx = x + 60 + k * 140; R(c, cx, 16, 16, y - 16, '#6a3a26'); R(c, cx - 2, 14, 20, 4, '#4a2a1a'); for (let yy = 22; yy < y; yy += 10) R(c, cx, yy, 16, 1, '#5a2e1e'); }
    for (let j = 0; j < 8; j++) { const jx = x + 20 + j * 52; R(c, jx, y + 20, 30, 26, '#2a3a4a'); R(c, jx, y + 20, 30, 2, '#4a6a8a'); for (let k = 0; k < 3; k++) R(c, jx + k * 10, y + 20, 1, 26, '#6a4a3a'); }
    R(c, x + 90, y - 26, 260, 26, '#3a1a10'); R(c, x + 92, y - 24, 256, 22, '#5a2a18'); px(c, 'CHOCOLATES CORONEL', x + 220, y - 19, '#f2c94c', { s: 2 });
    ell(c, x + 76, y - 13, 14, 10, '#7a3a1a'); ell(c, x + 74, y - 15, 12, 8, '#9a4a22'); for (let k = -8; k <= 8; k += 4) R(c, x + 75 + k, y - 22, 1, 16, '#6a2a12');
    R(c, x + 160, 150, 120, 56, '#3a2a22'); R(c, x + 162, 152, 116, 54, '#2a1c16'); for (let k = 0; k < 10; k++) R(c, x + 166 + k * 11, 152, 2, 54, '#4a3a30'); px(c, 'ENTREGAS', x + 220, 142, '#f2e2a0');
    for (let k = 0; k < 6; k++) { R(c, x + 16 + k * 14, 186, 12, 20, '#c8a060'); R(c, x + 16 + k * 14, 186, 12, 2, '#e8c080'); px(c, 'C', x + 22 + k * 14, 192, '#5a2a18'); } }
  function buildCentro() {
    const W = CENTRO.W, [cv, c] = mk(W, LH);
    const cores = ['#e8b84a', '#5a9ad0', '#e88a8a', '#6ab88a', '#f2e2b0', '#c88ad0', '#e8833a', '#8ac8d8'];
    let x = 0, i = 0; const pula = [[CENTRO.TEATRO - 6, CENTRO.TEATRO + 176], [CENTRO.IGREJA - 6, CENTRO.IGREJA + 96], [CENTRO.FAB - 10, W]];
    while (x < W) { const p = pula.find(([a, b]) => x >= a - 10 && x < b); if (p) { x = p[1] + 4; continue; } const w = 56 + Math.round(hash(i + 3) * 40), h = 62 + Math.round(hash(i + 5) * 34);
      if (pula.some(([a]) => x + w > a && x < a)) { x = pula.find(([a]) => x + w > a && x < a)[0]; continue; }
      sobrado(c, x, w, h, cores[i % cores.length], i * 13, { frontao: i % 3 === 1 }); i++; x += w + 2; }
    teatro(c, CENTRO.TEATRO); igreja(c, CENTRO.IGREJA); fabrica(c, CENTRO.FAB);
    // letreiros das lojas do térreo
    const lojas = [['CACAU XO', 280, '#5a2a18'], ['CASA DO ESCRITOR', 470, '#2c5a7a'], ['ACARAJE DA ROSA', 960, '#e8833a'], ['SORVETE DE CACAU', 1450, '#c43c3a'], ['LIVRARIA GABRIELA', 1640, '#3c7a4a'], ['CRAVO E CANELA', 1820, '#7a3a8a']];
    for (const [n, lx, cor] of lojas) { const w = n.length * 4 + 8; R(c, lx - w / 2, 160, w, 9, cor); R(c, lx - w / 2, 160, w, 1, shadeHex(cor, 1.4)); px(c, n, lx, 162, '#ffffff'); }
    // calçada estreita e rua de paralelepípedo
    R(c, 0, 204, W, 6, '#cfc6b2'); R(c, 0, 204, W, 1, '#e8e0cc'); R(c, 0, 209, W, 1, '#8a826e');
    for (let y = 210; y < 270; y += 3) for (let xx = ((y / 3) % 2 ? 0 : 3); xx < W; xx += 6) { R(c, xx, y, 5, 2, pick(['#7a7468', '#8a8478', '#6e685c', '#948e80'], xx * 3 + y)); R(c, xx, y, 5, 1, 'rgba(255,255,255,.12)'); }
    for (let xx = 0; xx < W; xx += 2) { R(c, xx, 226, 2, 1, '#5a5a5e'); R(c, xx, 238, 2, 1, '#5a5a5e'); } // trilho do bondinho
    for (let k = 0; k < W; k += 90) { R(c, k + 20, 196, 4, 10, '#3a5a3a'); ell(c, k + 22, 192, 6, 5, '#3c8a3a'); } // vasinhos
    return cv;
  }
  function centro(c, s, t, camL) {
    if (!F41.mid) { F41.far = buildPontal(); F41.mid = buildCentro(); }
    const nt = night(s);
    sky(c, s, t, camL); tile(c, F41.far, camL * .08); haze(c, s, t, camL, 90, 130);
    for (let i = 0; i < 3; i++) { const x = ((i * 340 + t * 5) % 1100) - camL * .08 - 100; if (vis(x, 20)) { R(c, x, 128 + i * 6, 14, 2, '#f2efe6'); R(c, x + 4, 124 + i * 6, 5, 4, '#f2efe6'); } } // barquinhos na baía
    for (let i = 0; i < 2; i++) { const x = ((t * (10 + i * 4) + i * 500) % 1200) - camL * .08 - 200; if (vis(x, 20)) { R(c, x, 112, 6, 3, i ? '#2c6ab8' : '#f2efe6'); R(c, x + 1, 111, 4, 1, '#3a4a5a'); } } // carros na ponte
    c.drawImage(F41.mid, camL, 0, LW, LH, 0, 0, LW, LH);
    // bandeirinhas entre os sobrados
    for (let i = 0; i < 26; i++) { const x0 = i * 96 - camL; if (!vis(x0, 100)) continue; for (let k = 0; k < 12; k++) { const u = k / 11, x = x0 + u * 90, y = 120 + Math.sin(u * Math.PI) * 10 + sw(t, i + k, .8); R(c, x, y, 4, 4, pick(['#e8433a', '#f2c94c', '#2c8ad8', '#3cb85a', '#d84ab0'], i + k)); R(c, x + 1, y + 4, 2, 1, 'rgba(0,0,0,.2)'); } limb(c, [[x0, 120], [x0 + 45, 130], [x0 + 90, 120]], 1, 'rgba(60,60,60,.6)'); }
    // fumaça cor de chocolate da fábrica
    for (let k = 0; k < 3; k++) { const cx = CENTRO.FAB + 68 + k * 140 - camL; if (!vis(cx, 80)) continue; for (let i = 0; i < 8; i++) { const q = (t * .25 + i / 8 + k * .3) % 1; ell(c, cx + q * 40 + Math.sin(t + i) * 4, 14 - q * 40, 5 + q * 14, 4 + q * 9, `rgba(${110 - q * 30},${70 - q * 20},${50 - q * 10},${(1 - q) * .55})`); } }
    // bombom girando no letreiro
    { const x = CENTRO.FAB + 76 - camL; if (vis(x, 20)) { const b = Math.sin(t * 3); R(c, x - 14 + b, 57 - 13 + 4, 2, 2, '#f2c94c'); } }
    // bondinho de turismo passando na rua de trás
    { const per = 60, q = (t % per) / per, wx = q * (CENTRO.W + 300) - 150, sx = wx - camL; if (vis(sx, 60)) { R(c, sx, 186, 54, 18, '#c8302a'); R(c, sx, 186, 54, 2, '#e85a4a'); R(c, sx - 2, 182, 58, 4, '#f2c94c'); for (let k = 0; k < 5; k++) { R(c, sx + 3 + k * 10, 189, 8, 7, '#bfe0ee'); banhista(c, sx + 6 + k * 10, 196, t, k + 90, false); } px(c, 'BONDINHO', sx + 27, 199, '#ffffff'); for (const wx2 of [8, 44]) { ell(c, sx + wx2, 205, 4, 4, '#2a2a2a'); R(c, sx + wx2 - 1, 204, 2, 2, '#8a8a8a'); } } }
    // gente, pombos, gato na janela e roupa no varal
    for (let i = 0; i < 16; i++) { const wx = ((hash(i + 300) * CENTRO.W + t * (6 + i % 4 * 2) * (i % 2 ? 1 : -1)) % CENTRO.W + CENTRO.W) % CENTRO.W, sx = wx - camL; if (vis(sx, 10)) banhista(c, sx, 207, t, i + 120, false); }
    for (let i = 0; i < 4; i++) { const sx = 400 + i * 520 - camL; if (!vis(sx, 30)) continue; for (let k = 0; k < 4; k++) { const flap = Math.sin(t * 4 + k) > .3; R(c, sx + k * 8, 206 - (flap ? 2 : 0), 4, 2, '#8a9096'); R(c, sx + k * 8 + 3, 205 - (flap ? 2 : 0), 2, 2, '#6a7076'); } }
    if (nt > .1) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,214,140,${.1 * nt})`; const tx = CENTRO.TEATRO - camL; if (vis(tx, 200)) c.fillRect(tx, 96, 170, 110); c.restore(); }
    fog(c, s, t, camL, .06);
  }
  function centroLights(g, s, t, camL) { const a = night(s); if (a < .05) return; for (let i = 0; i < 30; i++) { const sx = 40 + i * 80 - camL; if (vis(sx, 60)) lampGlow(g, sx, 150, a * .8, '255,214,150', 50); }
    const tx = CENTRO.TEATRO - camL; if (vis(tx, 200)) for (let j = 0; j < 5; j++) lightAdd(tx + 20 + j * 32, 170, .6 * a, 50); }

  /* =====================================================================
     62 · FAZENDA DE CACAU (cabruca)
     ===================================================================== */
  const FAZ = { W: 2800, BARC: [760, 1500], CASA: 2160, MAQ: 2430 };
  const F42 = {};
  function buildMata() { const T = 964, [cv, c] = mk(T, LH), hy = (x) => 70 + Math.sin(x / T * TAU * 2) * 14 + Math.sin(x / T * TAU * 9 + 2) * 5;
    for (let x = 0; x < T; x++) { const y = Math.round(hy(x)); R(c, x, y, 1, LH - y, '#5f8a74'); R(c, x, y, 1, 1, '#7aa48a'); }
    for (let i = 0; i < 500; i++) { const x = hash(i + 30) * T, y = hy(x) + 2 + hash(i + 31) * 70; ell(c, x, y, 3 + hash(i) * 5, 2.5 + hash(i * 3) * 3, pick(['#5a846e', '#517a66', '#668f78', '#4a7060'], i)); }
    for (let i = 0; i < 12; i++) { const x = hash(i + 60) * T, y = hy(x) - 4; ell(c, x, y, 7, 5, pick(['#d8a8c8', '#e8d070', '#f2efe6'], i)); } // ipês e paus-d'arco floridos
    return cv; }
  function buildCopaCacau() { const T = 964, [cv, c] = mk(T, LH); // jequitibás altos fazendo sombra (a cabruca)
    for (let i = 0; i < 14; i++) { const x = Math.round(hash(i + 70) * T), w = 4 + Math.round(hash(i) * 4); R(c, x, 20, w, 190, '#6a5e4c'); R(c, x, 20, 1, 190, '#8a7e68');
      for (let k = 0; k < 4; k++) limb(c, [[x + w / 2, 40 + k * 10], [x + w / 2 + (k % 2 ? 1 : -1) * (20 + k * 6), 20 + k * 6]], 2, '#6a5e4c');
      for (let k = 0; k < 16; k++) ell(c, x + (hash(i * 9 + k) - .5) * 80, 10 + hash(i * 5 + k) * 34, 12 + hash(k) * 8, 8 + hash(k * 3) * 5, pick(['#3f6e44', '#4a7a4c', '#36603c', '#558a56'], i + k)); }
    return cv; }
  function barcaca(c, x) { // barcaça: estrado de tábuas sobre pilares, cacau secando e o telhado que corre nos trilhos
    R(c, x, 168, 180, 6, '#7a5a3a'); R(c, x, 168, 180, 1, '#9a7a52'); for (let k = 0; k < 180; k += 8) R(c, x + k, 168, 1, 6, '#5a3e26');
    for (let k = 0; k < 6; k++) R(c, x + 4 + k * 34, 174, 4, 32, '#5a4030');
    for (let k = 0; k < 360; k++) R(c, x + 2 + hash(k + x) * 176, 165 + hash(k * 3 + x) * 3, 2, 1, pick(['#6a3a22', '#7a4a2a', '#5a3018', '#8a5a32'], k));
    R(c, x - 4, 128, 2, 40, '#5a4030'); R(c, x + 360, 128, 2, 40, '#5a4030'); R(c, x - 4, 128, 368, 2, '#3a3a3a');
    for (let r = 0; r < 10; r++) R(c, x + 186 + r * .5, 128 + r, 180 - r, 1, r % 2 ? '#8a8478' : '#9a9488'); // telhado recolhido para o lado
    for (let k = 186; k < 366; k += 12) R(c, x + k, 128, 1, 10, '#6a645a');
    R(c, x + 190, 176, 40, 30, '#e8dcc0'); for (let k = 0; k < 3; k++) { R(c, x + 192 + k * 13, 180, 11, 24, '#c8b48a'); px(c, 'CACAU', x + 197 + k * 13, 186, '#5a3a20'); } }
  function casaGrande(c, x) { const y = 110; R(c, x, y, 230, 96, '#f4f0e6'); for (let k = 0; k < 150; k++) R(c, x + hash(k + 5) * 230, y + hash(k + 6) * 96, 1, 1, '#e2dccc');
    for (let r = 0; r < 18; r++) R(c, x - 10 + r * 1.2, y - 18 + r, 250 - r * 2.4, 1, r % 3 ? '#b8583a' : '#9a4a30');
    R(c, x - 6, y + 46, 242, 3, '#f8f4ea'); for (let k = 0; k < 12; k++) R(c, x + k * 20, y + 49, 3, 47, '#f8f4ea'); R(c, x - 6, y + 70, 242, 2, '#d8d0bc');
    for (let j = 0; j < 7; j++) { const jx = x + 10 + j * 32; R(c, jx, y + 10, 16, 26, '#2c5a8a'); R(c, jx + 7, y + 10, 2, 26, '#1c3a5a'); R(c, jx - 2, y + 36, 20, 2, '#f8f4ea'); }
    R(c, x + 90, y + 54, 50, 42, '#5a3a24'); R(c, x + 114, y + 54, 2, 42, '#3a2414'); R(c, x + 70, y - 34, 90, 10, '#5a2a18'); px(c, 'FAZENDA CORONEL', x + 115, y - 32, '#f2c94c'); }
  function maquina(c, x) { // a Cacauzilla: funil, tanque de chocolate, canos e engrenagens
    R(c, x, 60, 150, 146, '#5a5e66'); R(c, x, 60, 150, 3, '#8a8e96'); for (let k = 0; k < 150; k += 10) R(c, x + k, 60, 1, 146, '#4a4e56'); for (let yy = 70; yy < 206; yy += 16) for (let k = 4; k < 150; k += 12) R(c, x + k, yy, 2, 2, '#9a9ea6');
    for (let k = 0; k < 16; k++) R(c, x + 30 + k * 2.2, 20 + k * 2.5, 90 - k * 4.4, 3, k % 2 ? '#6a6e76' : '#7a7e86'); // funil
    R(c, x + 20, 100, 110, 50, '#3a2014'); R(c, x + 22, 102, 106, 46, '#5a3018'); R(c, x + 20, 100, 110, 3, '#8a8e96'); px(c, 'CACAUZILLA', x + 75, 94, '#f2c94c');
    for (let k = 0; k < 3; k++) { R(c, x - 40, 120 + k * 20, 40, 6, '#7a7e86'); R(c, x - 40, 120 + k * 20, 40, 1, '#aaaeb6'); }
    R(c, x + 150, 150, 50, 8, '#7a7e86'); R(c, x + 196, 150, 8, 56, '#7a7e86'); }
  function buildFazenda() {
    const W = FAZ.W, [cv, c] = mk(W, LH);
    // chão de terra com folhas secas e cascas de cacau
    for (let y = 196; y < 270; y++) R(c, 0, y, W, 1, css(mixq([.42, .3, .18], [.32, .22, .13], (y - 196) / 74)));
    for (let i = 0; i < W * 5; i++) R(c, hash(i * 1.3) * W, 196 + hash(i * 2.1) * 74, 2, 1, pick(['#8a5a2a', '#a86a2a', '#6a4a22', '#c8902e', '#5a7a2a', '#7a3a1a'], i));
    for (let i = 0; i < 90; i++) { const x = hash(i + 900) * W, y = 224 + hash(i + 901) * 40; ell(c, x, y, 3, 2, pick(['#c8902e', '#a8402a', '#7a5a2a'], i)); R(c, x - 1, y, 3, 1, 'rgba(0,0,0,.25)'); }
    for (let x = 0; x < W; x += 2) R(c, x, 196 + Math.round(Math.sin(x * .07) * 1.5), 2, 2, '#5a7a2a'); // capim na beira
    // casinhas dos trabalhadores, barcaças, cocho, casa-grande e a máquina
    for (const [hx, cor] of [[200, '#e8d8b0'], [420, '#c8e0d0']]) { R(c, hx, 150, 70, 56, cor); for (let r = 0; r < 12; r++) R(c, hx - 6 + r, 138 + r, 82 - r * 2, 1, '#b8583a'); R(c, hx + 28, 172, 14, 34, '#6a4a2a'); R(c, hx + 8, 162, 12, 12, '#3a5a7a'); R(c, hx + 50, 162, 12, 12, '#3a5a7a'); R(c, hx + 74, 160, 1, 46, '#6a4a2a'); }
    for (const bx of FAZ.BARC) barcaca(c, bx);
    R(c, 1180, 186, 90, 20, '#6a4a2a'); R(c, 1182, 188, 86, 6, '#c8b070'); px(c, 'COCHO', 1225, 178, '#f2e2a0');
    casaGrande(c, FAZ.CASA); maquina(c, FAZ.MAQ);
    R(c, FAZ.MAQ + 220, 20, 6, 186, '#3a3a3a'); R(c, FAZ.MAQ + 140, 20, 90, 5, '#3a3a3a'); // guindaste da jaula (a jaula é do jogo)
    for (let k = 0; k < 12; k++) R(c, FAZ.MAQ + 220 - k * 7, 22 + k, 1, 1, '#5a5a5a');
    // cerca e placas
    for (let x = 40; x < W - 400; x += 40) { R(c, x, 186, 2, 20, '#6a4a2a'); R(c, x, 190, 40, 1, '#8a6a42'); R(c, x, 198, 40, 1, '#8a6a42'); }
    R(c, 60, 150, 70, 18, '#7a5a3a'); px(c, 'PROPRIEDADE', 95, 153, '#f2e2a0'); px(c, 'DO CORONEL', 95, 160, '#f2e2a0'); R(c, 92, 168, 3, 38, '#5a3a20');
    return cv;
  }
  function fazenda(c, s, t, camL) {
    if (!F42.mid) { F42.mata = buildMata(); F42.copa = buildCopaCacau(); F42.mid = buildFazenda(); }
    const nt = night(s);
    sky(c, s, t, camL); tile(c, F42.mata, camL * .06); haze(c, s, t, camL, 80, 150); tile(c, F42.copa, camL * .3);
    if (nt < .5) { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) { const x = ((i * 137 - camL * .5) % 640 + 640) % 640 - 80, a = (.05 + Math.sin(t * .5 + i) * .02) * (1 - nt * 2); c.fillStyle = `rgba(255,240,190,${a})`; window.IlheusPx.poli(c, [[x, 0], [x + 16, 0], [x + 70, 220], [x + 40, 220]], null, 1); } c.restore(); }
    // cacaueiros e bananeiras atrás da trilha
    for (let i = 0; i < 46; i++) { const wx = 20 + i * 60 + hash(i + 5) * 20, sx = wx - camL; if (!vis(sx, 40)) continue; if (FAZ.BARC.some((b) => wx > b - 10 && wx < b + 370) || wx > FAZ.CASA - 20) continue; if (i % 5 === 2) bananeira(c, sx, t, i); else cacaueiro(c, sx, t, i, .9 + hash(i) * .25); }
    c.drawImage(F42.mid, camL, 0, LW, LH, 0, 0, LW, LH);
    // micos-leões-de-cara-dourada pulando nos galhos altos
    for (let i = 0; i < 4; i++) { const cyc = 5 + i, ph = ((t + i * 2.1) % cyc) / cyc, j = Math.floor((t + i * 2.1) / cyc), x0 = 80 + ((j * 131 + i * 197) % 2400), u = cl(ph * 3), wx = x0 + u * 46, y = 70 + i * 18 - Math.sin(u * Math.PI) * 16, sx = ((wx - camL * .3) % 640 + 640) % 640 - 80;
      if (!vis(sx, 10)) continue; R(c, sx, y, 6, 3, '#e8902a'); R(c, sx + 5, y - 3, 4, 4, '#f2a83a'); R(c, sx + 4, y - 4, 6, 2, '#e8702a'); R(c, sx + 7, y - 2, 1, 1, '#2a1a10'); for (let k = 0; k < 7; k++) R(c, sx - 1 - k, y + 2 + Math.round(Math.sin(k * .8 + t * 3)), 1, 1, '#d8802a'); }
    // borboletas azuis, tucano, vaga-lumes
    if (nt < .6) for (let i = 0; i < 5; i++) { const x = ((i * 233 + t * 12) % 900) - 40 + Math.sin(t * .8 + i) * 30, y = 140 + i * 12 + Math.sin(t * 1.6 + i * 2) * 14, f = Math.sin(t * 16 + i) > 0; R(c, x, y, 1, 3, '#2a2a2a'); R(c, x - 3, y + (f ? 0 : 1), 3, f ? 3 : 1, '#3a8ae8'); R(c, x + 1, y + (f ? 0 : 1), 3, f ? 3 : 1, '#3a8ae8'); }
    { const per = 34, ph = (t % per) / per; if (ph < .3 && nt < .6) { const k = ph / .3, x = -30 + k * 560, y = 60 + Math.sin(k * 9) * 5; R(c, x, y, 9, 4, '#1c1c1c'); R(c, x + 9, y, 7, 3, '#f08a24'); R(c, x + 6, y + 1, 3, 3, '#f2efe6'); } }
    if (nt > .2) for (let i = 0; i < 30; i++) { const x = ((hash(i) * 700 - camL * .7) % 600 + 600) % 600 - 60 + Math.sin(t * .7 + i) * 12, y = 120 + hash(i * 3) * 90 + Math.sin(t * .9 + i * 2) * 8; if (Math.sin(t * 2 + i * 1.7) > .1) { c.globalAlpha = nt; R(c, x, y, 1, 1, '#d8ff7a'); c.globalAlpha = 1; } }
    // a máquina trabalhando: pistões, vapor e chocolate pingando
    { const mx = FAZ.MAQ - camL; if (vis(mx, 220)) { const p = Math.sin(t * 4) * 6; R(c, mx + 10, 160 + p, 10, 46 - p, '#9a9ea6'); R(c, mx + 130, 160 - p, 10, 46 + p, '#9a9ea6');
      for (let i = 0; i < 6; i++) { const q = (t * .5 + i / 6) % 1; ell(c, mx + 75 + Math.sin(t + i) * 6, 18 - q * 30, 5 + q * 12, 4 + q * 7, `rgba(240,240,240,${(1 - q) * .45})`); }
      for (let k = 0; k < 3; k++) { const q = (t * 1.2 + k / 3) % 1; R(c, mx + 196 + 3, 158 + q * 44, 2, 4, '#5a3018'); }
      for (let x = 0; x < 106; x += 2) { const lv = 118 + Math.sin(x * .12 + t * 2.4) * 3 + Math.sin(x * .05 - t) * 2; R(c, mx + 22 + x, lv, 2, 148 - lv, x % 6 ? '#6a3a1c' : '#7a4624'); R(c, mx + 22 + x, lv, 2, 1, '#a8683a'); } // o chocolate rodando no tanque
      for (let i = 0; i < 5; i++) { const q = (t * .8 + i / 5) % 1; if (q < .8) { const bx = mx + 30 + ((i * 37) % 90); ell(c, bx, 140 - q * 22, 2 + q * 2, 2 + q * 2, '#8a5028'); R(c, bx - 1, 139 - q * 22, 1, 1, '#c88a5a'); } }
      const g = Math.floor(t * 4) % 4; ell(c, mx - 20, 70, 14, 14, '#6a6e76'); for (let a = 0; a < 8; a++) { const an = a / 8 * TAU + g * .2; R(c, mx - 20 + Math.cos(an) * 14 - 2, 70 + Math.sin(an) * 14 - 2, 4, 4, '#6a6e76'); } ell(c, mx - 20, 70, 5, 5, '#3a3e46'); } }
    fog(c, s, t, camL, .18);
  }
  function fazendaLights(g, s, t, camL) { const a = night(s); if (a < .05) return; const cx = FAZ.CASA - camL; if (vis(cx, 260)) for (let j = 0; j < 7; j++) lightAdd(cx + 18 + j * 32, 130, .5 * a, 40);
    const mx = FAZ.MAQ - camL; if (vis(mx, 200)) { lightAdd(mx + 75, 124, .7 * a, 70); lampGlow(g, mx + 180, 30, a, '255,200,120', 80); }
    for (let i = 0; i < 30; i++) { const x = ((hash(i) * 700 - camL * .7) % 600 + 600) % 600 - 60 + Math.sin(t * .7 + i) * 12, y = 120 + hash(i * 3) * 90; if (Math.sin(t * 2 + i * 1.7) > .1) lightAdd(x, y, .2 * a, 10); } }

  /* =====================================================================
     plataformas
     ===================================================================== */
  const Q = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h)); };
  const sombraP = (c, x, y, w) => { c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x + 4, 440, w - 8, 4); };
  const PLAT = {
    deck: (c, x, y, w, t, sd) => { sombraP(c, x, y, w); Q(c, x - 2, y - 2, w + 4, 16, '#3a2414'); for (let k = 0; k < w; k += 14) { Q(c, x + k, y, 12, 12, pick(['#a8784a', '#9a6a3e', '#b88a58'], sd + k)); Q(c, x + k, y, 12, 2, '#c8a070'); Q(c, x + k + 2, y + 5, 2, 2, '#5a3a20'); }
      for (const px2 of [x + 6, x + w - 12]) Q(c, px2, y + 12, 6, 14, '#5a3a20'); for (let k = 0; k < 3; k++) Q(c, x + 10 + hash(sd + k) * (w - 30), y - 4, 6, 4, pick(['#e8d8b0', '#f2c8a0'], k)); },
    sacada: (c, x, y, w, t, sd) => { sombraP(c, x, y, w); Q(c, x - 2, y - 2, w + 4, 10, '#f2ecd8'); Q(c, x - 2, y - 2, w + 4, 2, '#ffffff'); Q(c, x, y + 8, w, 4, '#c8c0a8');
      for (let k = 0; k < w; k += 8) Q(c, x + k, y - 22, 2, 20, '#2a2a2e'); Q(c, x - 2, y - 24, w + 4, 3, '#2a2a2e'); for (let k = 4; k < w - 8; k += 24) { Q(c, x + k, y - 14, 10, 6, '#2a2a2e'); Q(c, x + k + 2, y - 12, 6, 2, '#5a5a5e'); }
      for (const mx of [x + 6, x + w - 16]) { Q(c, mx, y + 12, 10, 8, '#e8e0c8'); Q(c, mx + 2, y + 20, 6, 4, '#d8d0b8'); } if ((sd % 3) === 0) { Q(c, x + w / 2 - 6, y - 10, 12, 8, '#c4583a'); Q(c, x + w / 2 - 8, y - 16, 16, 6, '#3c8a3a'); } },
    tabua: (c, x, y, w, t, sd) => { sombraP(c, x, y, w); Q(c, x - 2, y - 2, w + 4, 14, '#3a2414'); Q(c, x, y, w, 10, '#7a5a3a'); Q(c, x, y, w, 2, '#9a7a52'); for (let k = 0; k < w; k += 10) Q(c, x + k, y, 1, 10, '#5a3e26');
      for (let k = 0; k < w; k += 3) if (hash(sd + k) > .4) Q(c, x + k, y - 3, 3, 3, pick(['#6a3a22', '#7a4a2a', '#5a3018'], sd + k)); for (const px2 of [x + 8, x + w - 14]) Q(c, px2, y + 10, 6, 440 - y - 10, '#5a4030'); }
  };

  /* =====================================================================
     registro
     ===================================================================== */
  const REG = (d, l) => { (window.IlheusDefs = window.IlheusDefs || {})[d.id] = { d, l }; return CC.registrar(d, l); }, comFirma = (f, id) => (c, s, t, camL) => { f(c, s, t, camL); try { window.IlheusDecor?.(c, s, t, camL, id); } catch (e) {} try { window.IlheusFirma?.(c, s, t, camL, id); } catch (e) {} };
  REG({ id: 60, key: 'orla-ilheus', nome: 'Orla de Ilhéus', lugar: 'Avenida Soares Lopes: praia, calçadão de ondas, Catedral de São Sebastião', grupo: 'ilheus', width: ORLA.W * 2, draw: comFirma(orla, 60), lights: orlaLights, plat: PLAT.deck,
    interact: [['crate', 1300], ['crate', 1328, 1], ['ball', 2340], ['ball', 2420], ['bucket', 900], ['pot', 3500], ['pot', 3740], ['trash', 3200], ['trash', 4500], ['puddle', 1900, 70], ['lever', 3900, 'party'], ['cone', 4700], ['cone', 4760]] },
    { platforms: [[1600, 384, 150], [1790, 328, 140], [2700, 384, 150], [2900, 328, 140], [3100, 272, 140], [4300, 384, 150]], gaps: [] });
  REG({ id: 61, key: 'centro-ilheus', nome: 'Centro Histórico de Ilhéus', lugar: 'Sobrados coloridos, Teatro Municipal, Igreja de São Jorge e a fábrica do Coronel', grupo: 'ilheus', width: CENTRO.W * 2, draw: comFirma(centro, 61), lights: centroLights, plat: PLAT.sacada,
    interact: [['crate', 1100], ['crate', 1128, 1], ['pot', 700], ['pot', 1900], ['trash', 2300], ['trash', 3300], ['barrel', 2700], ['lever', 1500, 'party'], ['puddle', 2100, 80], ['crate', 3700], ['crate', 3728, 1]] },
    { platforms: [[900, 384, 150], [1100, 328, 140], [2000, 384, 150], [2200, 328, 140], [2400, 272, 140], [3100, 384, 150]], gaps: [] });
  REG({ id: 62, key: 'fazenda-cacau', nome: 'Fazenda de Cacau', lugar: 'Cabruca: cacaueiros na sombra da mata atlântica, barcaças e a Cacauzilla do Coronel', grupo: 'ilheus', width: FAZ.W * 2, draw: comFirma(fazenda, 62), lights: fazendaLights, plat: PLAT.tabua,
    interact: [['crate', 900], ['crate', 928, 1], ['hay', 1300], ['bucket', 1900], ['barrel', 2500], ['barrel', 3500], ['grass', 600, 200], ['grass', 3900, 180], ['crate', 4100], ['puddle', 2700, 80], ['melon', 3200]] },
    { platforms: [[1520, 334, 360], [3000, 334, 360], [2300, 384, 150], [3900, 384, 150], [4080, 328, 140]], gaps: [] });

  // sem gente genérica de casaco (aqui é praia e faz calor): só a camada da frente
  const CAMS = window.CampanhaCamadas; CAMS?.configurar?.(60, { fg: 'cidade' }); CAMS?.configurar?.(61, { fg: 'cidade' }); CAMS?.configurar?.(62, { fg: 'natureza' });
  const PL = window.CampanhaPlantas; if (PL?.adicionar) { PL.adicionar(60, [['flores', 3300, 120], ['floreira', 4100, 100], ['capim', 600, 120]]); PL.adicionar(61, [['floreira', 800, 100], ['floreira', 2600, 100]]); PL.adicionar(62, [['samambaia', 300, 160], ['capim', 1100, 160], ['samambaia', 2100, 140], ['capim', 3400, 160], ['flores', 4400, 120]]); }
  // nomes para os roteiros: "cenario": "orla", "centro_ilheus", "fazenda"
  try { window.Roteiro?.estender?.({ cenarios: { orla: 60, orla_ilheus: 60, centro_ilheus: 61, centro_historico: 61, fazenda: 62, fazenda_cacau: 62 } }); } catch (e) {}
  // calor tremendo no asfalto e na areia ao meio-dia
  try { window.Shader?.calor?.(60, .6); } catch (e) {} // o brilho do mar é desenhado no próprio cenário (o reflexo do shader espelharia os coqueiros)
  window.IlheusCenarios = Object.freeze({ ORLA, CENTRO, FAZ, coqueiro, cacaueiro });
})();
