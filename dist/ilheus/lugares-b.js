/* Capítulo 3 · Ilhéus — cenários novos (parte B): 76 a 89, e a camada da FIRMA em todos os cenários de Ilhéus.
   76 Lagoa Encantada · 77 Rio Cachoeira e a ponte velha · 78 Manguezal · 79 Cabruca à noite · 80 Vila de Pescadores
   81 Aeroporto · 82 Cassino clandestino · 83 Palácio Paranaguá (prefeitura) · 84 Iate do Patrão · 85 Fábrica abandonada
   86 Laboratório secreto · 87 Torre Cacau Dourado (topo, tempestade) · 88 Cemitério da Vitória · 89 Rodovia Itabuna–Ilhéus.
   A FIRMA: Ilhéus é alegre de fachada. Por cima de tudo há câmeras com luz vermelha, telões e outdoors da
   CACAU DOURADO S.A. com o mascote Cacauzinho sorrindo, drones vigiando e SUVs pretas paradas. Quanto mais a
   história avança, mais a cidade mostra o que esconde (o nível da camada sobe com o capítulo). */
(() => {
  'use strict';
  if (window.IlheusLugaresB || !window.IlheusLugaresA) return;
  const CC = window.CampanhaCenarios, A = CC.arte, HK = window.HdMaps.kit, K = window.IlheusLugaresA.K;
  const { R, mk, hash, mix, limb, sky, haze, tile, vis, night, shadeHex, pick, lightAdd, lampGlow } = A;

  // pixel de verdade: elipse em degrau, degradê em faixas (com pontilhado na troca) no lugar do liso
  const ell = (c, x, y, rx, ry, col) => { c.fillStyle = col; c.beginPath(); const X0 = Math.round(x), Y0 = Math.round(y); rx = Math.max(.5, rx); ry = Math.max(.5, ry); for (let j = -Math.ceil(ry); j < ry; j++) { const v = (j + .5) / ry; if (v * v > 1) continue; const hw = Math.round(rx * Math.sqrt(1 - v * v)); if (hw > 0) c.rect(X0 - hw, Y0 + j, hw * 2, 1); } c.fill(); };
  const mixq = (a, b, k) => mix(a, b, Math.round(Math.max(0, Math.min(1, k)) * 7) / 7);
  const css = HK.css, TAU = Math.PI * 2, LW = 482, LH = 270;
  const px = (c, s, x, y, col, o) => window.CampanhaCamadas?.kit?.pxText?.(c, s, x, y, col, o);
  const indoor = (k) => (s) => mix(s.amb, [1, 1, 1], k);
  const txt = (c, s, x, y, col, size = 7, al = 'center') => { c.font = `${size}px Pixel, monospace`; c.textAlign = al; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, Math.round(x), Math.round(y)); };
  const REG = CC.registrar, CAMS = window.CampanhaCamadas, PL = window.CampanhaPlantas;
  function registrar(def, plats) { const d0 = def.draw; (window.IlheusDefs = window.IlheusDefs || {})[def.id] = { d: { grupo: 'ilheus', ...def }, l: { platforms: plats || [], gaps: [] } }; REG({ grupo: 'ilheus', ...def, draw: (c, s, t, camL) => { d0(c, s, t, camL); try { window.IlheusDecor?.(c, s, t, camL, def.id); } catch (e) {} try { window.IlheusFirma?.(c, s, t, camL, def.id); } catch (e) {} } }, { platforms: plats || [], gaps: [] }); }

  /* =====================================================================
     O MASCOTE CACAUZINHO (fruto de cacau sorridente) e a camada da FIRMA
     ===================================================================== */
  // rosto do mascote: amêndoa de cacau amarela com sorriso largo demais
  function cacauzinho(c, x, y, s = 1, t = 0, sinistro = 0) {
    const Q = (a, b, w, h, col) => R(c, x + a * s, y + b * s, w * s, h * s, col);
    Q(-7, -12, 14, 24, '#3a2410'); Q(-6, -11, 12, 22, '#f2b830'); Q(-6, -11, 3, 22, '#ffd860'); Q(3, -11, 3, 22, '#d89a20'); for (let k = -8; k < 10; k += 4) Q(-6, k, 12, 1, '#d89a20');
    Q(-4, -5, 3, 3, '#1a1a1a'); Q(2, -5, 3, 3, '#1a1a1a'); Q(-3, -5, 1, 1, '#ffffff'); Q(3, -5, 1, 1, '#ffffff');
    const pis = sinistro > 0 && Math.sin(t * 7) > .6; if (pis) { Q(-4, -5, 3, 3, '#ff2a2a'); Q(2, -5, 3, 3, '#ff2a2a'); }
    Q(-5, 1, 11, 2, '#1a1a1a'); Q(-5, 0, 1, 1, '#1a1a1a'); Q(5, 0, 1, 1, '#1a1a1a'); Q(-4, 3, 9, 2, '#c42a2a'); for (let k = -4; k < 5; k += 2) Q(k, 1, 1, 1, '#ffffff'); // sorriso com dentes
    Q(-1, -15, 2, 4, '#3c8a3a'); Q(1, -16, 4, 2, '#5aa84a');
  }
  // outdoor/telão com o mascote; o slogan muda; à noite o telão pisca e às vezes mostra "ESTAMOS VENDO VOCÊ"
  function outdoor(c, x, y, s, t, nivel, i = 0) {
    const nt = night(s); R(c, x + 30, y + 40, 3, 220 - y - 40, '#3a3a3e'); R(c, x + 64, y + 40, 3, 220 - y - 40, '#3a3a3e');
    R(c, x - 2, y - 2, 100, 44, '#1a1a1e'); const falha = nivel >= 2 && hash(Math.floor(t * 4) + i) > .93;
    R(c, x, y, 96, 40, falha ? '#1a0a0a' : '#f2e2b0'); if (!falha) { R(c, x, y, 96, 6, '#c8901a'); cacauzinho(c, x + 16, y + 24, 1.2, t, nivel >= 3 ? 1 : 0);
      const sl = ['CACAU DOURADO', 'A ALEGRIA DE ILHEUS', 'SORRIA! :)', 'ENERGIA DO FUTURO', 'FESTIVAL DO CHOCOLATE'][Math.floor(t / 4 + i) % 5]; txt(c, 'CACAU DOURADO S.A.', x + 58, y + 12, '#7a3a1a', 6); txt(c, sl, x + 58, y + 25, '#2a1a10', 6); }
    else { txt(c, 'ESTAMOS VENDO VOCE', x + 48, y + 20, '#ff2a2a', 7); }
    if (nt > .2) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,220,140,${.12 * nt})`; c.fillRect(x - 4, y - 4, 104, 48); c.restore(); }
  }
  // câmera de vigilância num poste: gira e a luz vermelha pisca
  function camera(c, x, y, t, i) { R(c, x, y, 2, 220 - y, '#4a4e54'); const a = Math.sin(t * .6 + i) * .5; R(c, x - 4, y - 2, 10, 3, '#2a2e34'); R(c, x - 3 + a * 4, y - 7, 9, 6, '#d8dce0'); R(c, x - 3 + a * 4 + (a > 0 ? 8 : -2), y - 6, 3, 4, '#1a1a1e'); if (Math.sin(t * 4 + i) > .3) R(c, x + a * 4, y - 6, 2, 2, '#ff2a2a'); }
  // drone da Firma patrulhando (4 hélices, luz vermelha e um facho que varre o chão quando o nível é alto)
  function drone(c, x, y, t, nivel, i = 0) { const b = Math.sin(t * 3 + i) * 2; R(c, x - 8, y + b, 16, 4, '#2a2e34'); R(c, x - 6, y + 4 + b, 12, 3, '#3a3e44'); for (const dx of [-10, 6]) { R(c, dx + x, y - 2 + b, 4, 2, '#5a5e64'); R(c, dx + x - 3 + (Math.floor(t * 30) % 2) * 2, y - 3 + b, 8, 1, 'rgba(200,200,210,.6)'); } if (Math.sin(t * 6 + i) > 0) R(c, x - 1, y + 7 + b, 2, 2, '#ff2a2a');
    if (nivel >= 2) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,60,60,.07)'; window.IlheusPx.poli(c, [[x - 2, y + 8 + b], [x + 2, y + 8 + b], [x + 30 + Math.sin(t + i) * 40, 220], [x - 30 + Math.sin(t + i) * 40, 220]], null, 1); c.restore(); } }
  // SUV preta da Firma (vidro escuro) — parada, às vezes com o motor ligado
  function suv(c, x, t, i) { R(c, x, 196, 44, 14, '#111216'); R(c, x + 6, 186, 30, 11, '#111216'); R(c, x + 8, 188, 26, 7, '#24282e'); R(c, x + 9, 188, 6, 3, 'rgba(255,255,255,.12)'); ell(c, x + 9, 210, 5, 5, '#050505'); ell(c, x + 35, 210, 5, 5, '#050505'); ell(c, x + 9, 210, 2, 2, '#7a7a7e'); ell(c, x + 35, 210, 2, 2, '#7a7a7e'); R(c, x + 42, 199, 2, 2, '#fff2b0'); R(c, x, 199, 2, 2, '#c42a1a'); if (i % 2) K.fumaca(c, x - 2, 206, t, 3, '120,120,120', .4); }
  // o mascote em pessoa (uma fantasia) — aparece no fundo dos cenários, acenando... sempre olhando para o herói
  function mascote(c, x, t, nivel, olha = 1) { const y = 212, aceno = Math.sin(t * 4) * 6; R(c, x - 5, y - 14, 4, 14, '#3a2410'); R(c, x + 2, y - 14, 4, 14, '#3a2410'); R(c, x - 7, y - 30, 14, 18, '#f2b830'); R(c, x - 7, y - 30, 14, 3, '#ffd860'); limb(c, [[x - 6, y - 26], [x - 12, y - 34 - aceno * .5]], 2, '#f2b830'); limb(c, [[x + 6, y - 26], [x + 11, y - 18]], 2, '#f2b830'); R(c, x - 6, y - 2, 5, 2, '#1a1a1a'); R(c, x + 1, y - 2, 5, 2, '#1a1a1a');
    c.save(); c.translate(x, y - 40); c.scale(olha, 1); cacauzinho(c, 0, 0, .8, t, nivel >= 3 ? 1 : 0); c.restore(); }
  // a camada inteira: nivel 0 (alegre) .. 3 (a máscara caiu)
  const NIVEL = () => Math.max(0, Math.min(3, Number(window.Ilheus?.nivelFirma?.() ?? 1)));
  const FIRMA_CENAS = { 60: [5200, 1], 61: [4800, 1], 62: [5600, 0], 65: [3800, 1], 66: [4400, 1], 67: [5200, 1], 69: [4800, 1], 70: [4800, 1], 71: [6000, 1], 73: [4400, 0], 74: [4800, 1], 75: [4800, 1], 76: [4800, 0], 77: [4800, 1], 78: [4800, 0], 79: [4800, 0], 80: [4800, 1], 81: [5200, 1], 83: [4400, 1], 85: [4800, 1], 87: [3600, 0] };
  function firma(c, s, t, camL, id) {
    const def = FIRMA_CENAS[id]; if (!def) return; const W = def[0] / 2, cidade = def[1], n = NIVEL(), hx = (window.Ilheus?.heroiX?.() ?? 0) / 2;
    // outdoors e câmeras (só na cidade); drones em todo canto a partir do nível 1
    if (cidade) { for (let i = 0; i < 4; i++) { const wx = 260 + i * (W / 4) + hash(i + id) * 60, sx = wx - camL; if (vis(sx, 110)) outdoor(c, sx, 96 + (i % 2) * 8, s, t, n, i + id); }
      for (let i = 0; i < 6; i++) { const wx = 140 + i * (W / 6) + hash(i * 3 + id) * 40, sx = wx - camL; if (vis(sx, 20)) camera(c, sx, 150 + (i % 2) * 8, t, i); }
      for (let i = 0; i < 2; i++) { const wx = 500 + i * (W / 2) + hash(i + id * 7) * 200, sx = wx - camL; if (vis(sx, 60) && n >= 1) suv(c, sx, t, i); } }
    if (n >= 1) for (let i = 0; i < 1 + n; i++) { const wx = ((t * (14 + i * 6) + i * 400 + hash(id) * 300) % (W + 200)) - 100, sx = wx - camL; if (vis(sx, 40)) drone(c, sx, 40 + i * 18 + Math.sin(t * .7 + i) * 8, t, n, i); }
    // o mascote aparece num ponto do cenário, olhando para o herói (pista para quem presta atenção)
    { const wx = 120 + hash(id * 13) * (W - 240), sx = wx - camL; if (vis(sx, 30) && (cidade || n >= 2)) mascote(c, sx, t, n, hx > wx ? 1 : -1); }
    if (n >= 3) { c.fillStyle = 'rgba(40,0,10,.10)'; c.fillRect(0, 0, LW, LH); }
  }
  // onde o mascote fica em cada cenário (em coordenadas do jogo), para a missão de fotografar
  firma.mascoteX = (id) => { const def = FIRMA_CENAS[id]; if (!def) return null; const W = def[0] / 2; if (!def[1] && NIVEL() < 2) return null; return (120 + hash(id * 13) * (W - 240)) * 2; };
  window.IlheusFirma = firma;

  /* =====================================================================
     76 · LAGOA ENCANTADA (neblina, vitórias-régias e a cachoeira)
     ===================================================================== */
  const LAG = { W: 2400, CACHU: 1700 };
  let lagMid = null, lagFar = null;
  function buildLagFar() { const T = 964, [cv, c] = mk(T, LH); for (let x = 0; x < T; x++) { const y = Math.round(70 + Math.sin(x / T * TAU * 2 + .5) * 16 + Math.sin(x / T * TAU * 7) * 5); R(c, x, y, 1, 140 - y, '#2f5a34'); R(c, x, y, 1, 2, '#4f7a44'); }
    for (let i = 0; i < 80; i++) { const x = hash(i + 3) * T, y = 74 + hash(i + 4) * 50; ell(c, x, y, 6 + hash(i) * 8, 5 + hash(i + 1) * 4, pick(['#2a5030', '#3a6a3a', '#24462a'], i)); } return cv; }
  function buildLag() { const W = LAG.W, [cv, c] = mk(W, LH);
    for (let y = 198; y < 220; y++) R(c, 0, y, W, 1, css(mixq([.36, .3, .2], [.3, .24, .16], (y - 198) / 22))); R(c, 0, 198, W, 2, '#4a6a2a');
    for (let x = 0; x < W; x += 3) R(c, x, 194 + Math.round(hash(x) * 3), 2, 5, pick(['#3f7a2a', '#5a9a3a', '#2f5a24'], x));
    for (let y = 220; y < LH; y++) R(c, 0, y, W, 1, css(mixq([.32, .26, .18], [.18, .14, .1], (y - 220) / 50))); for (let i = 0; i < W / 2; i++) R(c, hash(i) * W, 222 + hash(i + 1) * 46, 2, 1, pick(['#4a3a28', '#5a4a34', '#3a5a24'], i));
    for (let i = 0; i < 26; i++) { const x = 40 + i * 92; A.tree?.(c, x, 196, 1, 'round', 0, i); }
    return cv; }
  function lagoa(c, s, t, camL) {
    if (!lagMid) { lagMid = buildLag(); lagFar = buildLagFar(); }
    sky(c, s, t, camL); tile(c, lagFar, camL * .1);
    // a cachoeira descendo do morro com espuma
    { const sx = LAG.CACHU - camL * .4; if (vis(sx, 80)) { R(c, sx - 30, 70, 60, 70, '#4a4a40'); for (let k = 0; k < 40; k++) { const q = (t * 1.6 + hash(k)) % 1; R(c, sx - 20 + hash(k + 3) * 40, 74 + q * 66, 2, 6, `rgba(220,240,255,${.5 + hash(k) * .4})`); } for (let k = 0; k < 10; k++) ell(c, sx - 24 + k * 5, 140 + Math.sin(t * 5 + k) * 1.5, 4, 3, 'rgba(255,255,255,.7)'); } }
    K.agua(c, s, t, camL, 140, 196, { calmo: true, top: [.18, .34, .3], bot: [.1, .22, .2], sol: 250 });
    // vitórias-régias com flor e garças pousadas; canoa passando
    for (let i = 0; i < 14; i++) { const wx = 60 + i * 170, sx = wx - camL * .7, y = 160 + (i % 4) * 8; if (!vis(sx, 20)) continue; ell(c, sx, y, 9, 3, '#3c8a3a'); ell(c, sx, y - 1, 7, 2, '#5aa84a'); R(c, sx + 3, y - 1, 1, 2, '#2a5a24'); if (i % 3 === 0) { ell(c, sx - 2, y - 3, 2, 2, '#f2a8c8'); R(c, sx - 2, y - 5, 1, 2, '#f8d0e0'); } }
    for (let i = 0; i < 3; i++) { const sx = 300 + i * 700 - camL * .7; if (vis(sx)) { R(c, sx, 172, 3, 8, '#f2f2ee'); R(c, sx + 2, 168, 2, 5, '#f2f2ee'); R(c, sx + 3, 168, 3, 1, '#e8b030'); R(c, sx, 180, 1, 8, '#2a2a2a'); R(c, sx + 2, 180, 1, 8, '#2a2a2a'); } }
    { const sx = ((t * 12) % 1400) - 200 - camL * .5; R(c, sx, 182, 30, 3, '#6a4a2a'); R(c, sx + 2, 185, 26, 1, '#4a3018'); K.gente(c, sx + 14, 182, 33); limb(c, [[sx + 18, 172], [sx + 30, 188]], 1, '#8a6a48'); }
    c.drawImage(lagMid, camL, 0, LW, LH, 0, 0, LW, LH);
    // neblina passando rente à água e vagalumes no fim da tarde
    for (let i = 0; i < 6; i++) { const x = ((t * 6 + i * 160 - camL * .3) % 900 + 900) % 900 - 200; window.IlheusPx.elipse(c, x, 176 + (i % 2) * 10, 120, 10, 'rgba(230,240,235,.12)', 2); window.IlheusPx.elipse(c, x + 20, 174 + (i % 2) * 10, 70, 6, 'rgba(240,248,245,.1)', 2); }
    const nt = night(s); if (nt > .15) for (let k = 0; k < 30; k++) { const x = (hash(k + 30) * LW + Math.sin(t * .7 + k) * 14), y = 150 + hash(k + 31) * 60 + Math.cos(t + k) * 6; if (Math.sin(t * 3 + k * 2) > .3) R(c, x, y, 1, 1, '#d8ff8a'); }
    A.passaros?.(c, t, camL, 6, 76);
  }
  registrar({ id: 76, key: 'lagoa-encantada', nome: 'Lagoa Encantada', lugar: 'A lagoa na mata, com cachoeira e neblina', width: LAG.W * 2, draw: lagoa, lights: (g, s, t, camL) => {}, plat: K.PLAT.pedra,
    interact: [['grass', 500, 200], ['grass', 2000, 200], ['bucket', 1400], ['crate', 3200], ['crate', 3228, 1]] }, [[900, 384, 110], [1060, 330, 100], [2600, 384, 110], [2760, 330, 100], [2920, 276, 100]]);
  PL?.adicionar?.(76, [['samambaia', 300, 160], ['capim', 1100, 160], ['flores', 1900, 120], ['samambaia', 3000, 160], ['capim', 4100, 160]]);

  /* =====================================================================
     77 · RIO CACHOEIRA (ponte velha, palafitas, canoas e lavadeiras)
     ===================================================================== */
  const RIO = { W: 2400, PONTE: 1200 };
  let rioMid = null;
  function buildRio() { const W = RIO.W, [cv, c] = mk(W, LH);
    // a ponte velha de concreto, em arcos, atravessando o fundo
    { R(c, 0, 96, W, 8, '#b8b4a8'); R(c, 0, 96, W, 2, '#d8d4c8'); for (let x = 0; x < W; x += 3) R(c, x, 88, 1, 8, '#9a968a'); R(c, 0, 87, W, 2, '#c8c4b8'); for (let x = 60; x < W; x += 180) { R(c, x, 104, 14, 60, '#a8a498'); R(c, x, 104, 3, 60, '#c8c4b8'); ell(c, x + 97, 104, 80, 14, 'rgba(0,0,0,0)'); } }
    // palafitas na margem: casinhas de madeira em estacas
    for (let k = 0; k < 9; k++) { const x = 40 + k * 270, w = 50 + hash(k) * 20; for (let e = 0; e < 4; e++) R(c, x + 4 + e * (w / 4), 176, 2, 30, '#4a3420'); R(c, x, 140, w, 36, pick(['#c86a4a', '#5a8ac8', '#e8c24c', '#7ab86a', '#e8e2d2'], k)); for (let p = 0; p < w; p += 4) R(c, x + p, 140, 1, 36, 'rgba(0,0,0,.15)'); R(c, x - 4, 134, w + 8, 7, '#8a5a3a'); R(c, x + 8, 150, 10, 10, '#2a3a4a'); R(c, x + w - 18, 156, 8, 20, '#5a3a24'); R(c, x - 2, 174, w + 4, 3, '#6a4a2a'); }
    for (let y = 204; y < 220; y++) R(c, 0, y, W, 1, css(mixq([.46, .4, .3], [.38, .32, .22], (y - 204) / 16)));
    for (let y = 220; y < LH; y++) R(c, 0, y, W, 1, css(mixq([.38, .3, .2], [.2, .16, .1], (y - 220) / 50))); for (let i = 0; i < W / 2; i++) ell(c, hash(i) * W, 224 + hash(i + 1) * 42, 2, 1, pick(['#5a4a34', '#6a5a40', '#3a5a24'], i));
    return cv; }
  function rio(c, s, t, camL) {
    if (!rioMid) rioMid = buildRio(); const nt = night(s);
    sky(c, s, t, camL); K.nuvens(c, s, t, camL, 5, 14); haze(c, s, t, camL, 70, 120);
    K.agua(c, s, t, camL, 104, 206, { top: [.36, .4, .3], bot: [.22, .26, .18], sol: 300, lua: 260 });
    // a correnteza: galhos e folhas descendo o rio
    for (let i = 0; i < 12; i++) { const sx = ((hash(i + 77) * 700 + t * 22) % 700) - 100 - camL * .2 % 700, y = 120 + (i % 6) * 13; R(c, sx, y, 8, 1, '#5a3a20'); R(c, sx + 3, y - 1, 2, 1, '#3c8a3a'); }
    c.drawImage(rioMid, camL, 0, LW, LH, 0, 0, LW, LH);
    // canoas com pescador remando e roupa estendida nas palafitas
    for (let i = 0; i < 3; i++) { const sx = ((t * (9 + i * 3) + i * 500) % 1400) - 200 - camL * .5, y = 186 + i * 5 + Math.sin(t * 2 + i) * 1; R(c, sx, y, 34, 3, '#6a4a2a'); R(c, sx + 2, y + 3, 30, 1, '#4a3018'); K.gente(c, sx + 16, y, 40 + i); const r = Math.sin(t * 3 + i); limb(c, [[sx + 18, y - 8], [sx + 10 + r * 6, y + 4]], 1, '#8a6a48'); }
    for (let k = 0; k < 9; k++) { const x0 = 40 + k * 270 - camL; if (vis(x0, 80)) A.varal?.(c, x0 + 6, x0 + 60, 128, k); }
    for (let i = 0; i < 4; i++) { const sx = 200 + i * 600 - camL; if (vis(sx, 20)) { K.gente(c, sx, 206, 60 + i); R(c, sx + 6, 200, 12, 6, pick(['#c86a8a', '#5ac8e8', '#f2efe6'], i)); const b = Math.sin(t * 4 + i) > 0 ? 1 : 0; R(c, sx + 8, 199 - b * 2, 6, 2, '#ffffff'); } }
    // garças no rio e o cheiro de cacau saindo da torrefação lá do outro lado
    for (let i = 0; i < 3; i++) { const sx = 500 + i * 640 - camL * .7; if (vis(sx)) { R(c, sx, 112, 3, 7, '#f2f2ee'); R(c, sx + 2, 109, 2, 4, '#f2f2ee'); R(c, sx + 3, 109, 3, 1, '#e8b030'); } }
    A.passaros?.(c, t, camL, 6, 77);
    if (nt > .2) for (let k = 0; k < 9; k++) { const sx = 40 + k * 270 + 14 - camL; if (vis(sx)) R(c, sx - 1, 151, 8, 8, 'rgba(255,214,120,.8)'); }
  }
  function rioLights(g, s, t, camL) { const a = night(s); if (a < .05) return; for (let k = 0; k < 9; k++) { const sx = 40 + k * 270 + 18 - camL; if (vis(sx, 100)) lightAdd(sx, 150, .55 * a, 40); } }
  registrar({ id: 77, key: 'rio-cachoeira', nome: 'Rio Cachoeira', lugar: 'A ponte velha, as palafitas, as canoas e as lavadeiras', width: RIO.W * 2, draw: rio, lights: rioLights, plat: K.PLAT.madeira,
    interact: [['bucket', 700], ['bucket', 2400], ['crate', 1500], ['crate', 1528, 1], ['barrel', 3200], ['grass', 4000, 180]] }, [[1000, 384, 130], [1180, 330, 120], [2900, 384, 130], [3080, 330, 120], [3260, 276, 110]]);

  /* =====================================================================
     78 · MANGUEZAL (raízes, lama, guaiamuns e a passarela)
     ===================================================================== */
  const MAN = { W: 2400 };
  let manMid = null;
  function buildMan() { const W = MAN.W, [cv, c] = mk(W, LH);
    // árvores do mangue: copa baixa e raízes em arco entrando na lama
    for (let i = 0; i < 30; i++) { const x = 30 + i * 80 + hash(i) * 30, h = 70 + hash(i + 1) * 40; R(c, x - 2, 200 - h, 4, h - 30, '#5a4a34'); for (let r = 0; r < 6; r++) { const dx = (r - 2.5) * 9; limb(c, [[x, 200 - 34], [x + dx * .6, 186], [x + dx, 204]], 1, '#6a5a40'); }
      for (let k = 0; k < 7; k++) ell(c, x + (hash(i * 9 + k) - .5) * 40, 200 - h + hash(i * 7 + k) * 20, 12 + hash(k) * 8, 7, pick(['#2f5a2a', '#3f6a34', '#24482a'], i + k)); }
    for (let y = 204; y < LH; y++) R(c, 0, y, W, 1, css(mixq([.3, .26, .2], [.16, .14, .1], (y - 204) / 66))); for (let i = 0; i < W; i++) ell(c, hash(i) * W, 210 + hash(i + 1) * 56, 2 + hash(i + 2) * 2, 1, pick(['#3a3024', '#2a2418', '#4a4030'], i));
    for (let i = 0; i < 40; i++) ell(c, hash(i + 5) * W, 214 + hash(i + 6) * 40, 14 + hash(i + 7) * 20, 2, 'rgba(90,110,120,.35)'); // poças de lama com reflexo
    return cv; }
  function mangue(c, s, t, camL) {
    if (!manMid) manMid = buildMan(); const nt = night(s);
    sky(c, s, t, camL); haze(c, s, t, camL, 100, 170); K.agua(c, s, t, camL, 170, 204, { calmo: true, top: [.26, .3, .26], bot: [.16, .2, .16] });
    c.drawImage(manMid, camL, 0, LW, LH, 0, 0, LW, LH);
    // guaiamuns e caranguejos entrando e saindo da toca
    for (let i = 0; i < 26; i++) { const wx = hash(i + 78) * MAN.W, sx = wx - camL; if (!vis(sx, 10)) continue; const q = (t * .4 + hash(i)) % 1, fora = q < .6, x = sx + (fora ? Math.sin(t * 2 + i) * 6 : 0); ell(c, sx, 218, 3, 1, '#0a0a08'); if (fora) { R(c, x - 3, 214, 6, 3, i % 3 ? '#3a5aa8' : '#c84a2a'); R(c, x - 5, 213, 2, 2, i % 3 ? '#3a5aa8' : '#c84a2a'); R(c, x + 3, 213, 2, 2, i % 3 ? '#3a5aa8' : '#c84a2a'); R(c, x - 1, 212, 1, 1, '#f2f2ee'); R(c, x + 1, 212, 1, 1, '#f2f2ee'); } }
    // garça-branca, maçarico e bolhas subindo da lama; mosquitos ao entardecer
    for (let i = 0; i < 3; i++) { const sx = 300 + i * 700 - camL; if (vis(sx)) { R(c, sx, 194, 3, 8, '#f2f2ee'); R(c, sx + 2, 190, 2, 5, '#f2f2ee'); R(c, sx + 3, 190, 3, 1, '#e8b030'); R(c, sx, 202, 1, 10, '#2a2a2a'); } }
    for (let i = 0; i < 12; i++) { const sx = hash(i + 7) * LW, q = (t * .6 + hash(i)) % 1; if (q < .3) ell(c, sx, 230 + hash(i + 8) * 30 - q * 6, 1 + q * 3, 1 + q * 2, 'rgba(200,210,200,.5)'); }
    for (let i = 0; i < 30; i++) R(c, (hash(i) * LW + Math.sin(t * 8 + i) * 8), 150 + hash(i + 3) * 60 + Math.cos(t * 9 + i) * 6, 1, 1, '#1a1a1a');
    if (nt > .2) for (let k = 0; k < 20; k++) if (Math.sin(t * 3 + k * 2) > .4) R(c, hash(k + 30) * LW, 140 + hash(k + 31) * 60, 1, 1, '#d8ff8a');
  }
  registrar({ id: 78, key: 'manguezal', nome: 'Manguezal', lugar: 'Raízes, lama, guaiamuns e a passarela de madeira', width: MAN.W * 2, draw: mangue, lights: (g, s, t, camL) => {}, plat: K.PLAT.madeira,
    interact: [['puddle', 900, 80], ['puddle', 2600, 90], ['grass', 1500, 200], ['crate', 3500], ['crate', 3528, 1]] }, [[600, 384, 200], [1000, 330, 160], [2100, 384, 220], [2500, 330, 160], [3500, 384, 200], [3800, 330, 140]]);

  /* =====================================================================
     79 · CABRUCA À NOITE (mata escura, cacaueiros, lua e armadilhas de câmera)
     ===================================================================== */
  const CAB = { W: 2400 };
  let cabMid = null;
  function buildCab() { const W = CAB.W, [cv, c] = mk(W, LH);
    for (let y = 0; y < 204; y++) R(c, 0, y, W, 1, css(mixq([.03, .05, .1], [.06, .1, .12], y / 204)));
    for (let i = 0; i < 18; i++) { const x = 30 + i * 140 + hash(i) * 40; R(c, x - 5, 0, 10, 204, '#1a1810'); R(c, x - 5, 0, 3, 204, '#2a2618'); for (let k = 0; k < 4; k++) limb(c, [[x, 40 + k * 30], [x + (k % 2 ? 40 : -40), 20 + k * 30]], 2, '#1a1810'); }
    for (let i = 0; i < 60; i++) ell(c, hash(i + 4) * W, hash(i + 5) * 70, 30 + hash(i) * 30, 16, pick(['#0e1a12', '#12241a', '#0a140e'], i));
    for (let y = 204; y < LH; y++) R(c, 0, y, W, 1, css(mixq([.12, .1, .07], [.05, .04, .03], (y - 204) / 66))); for (let i = 0; i < W * 2; i++) R(c, hash(i) * W, 206 + hash(i + 1) * 62, 2, 1, pick(['#3a2a14', '#4a3a1a', '#2a2010', '#5a3a1a'], i));
    // copas com borda prateada da lua, samambaias, raízes e cogumelos que brilham
    for (let i = 0; i < 40; i++) { const x = hash(i + 4) * W, y = hash(i + 5) * 70, r = 30 + hash(i) * 30; for (let k = -r; k < r; k += 3) if (hash(i * 7 + k) > .45) R(c, x + k, y - 15 + Math.abs(k) / r * 8, 2, 1, 'rgba(150,180,220,.35)'); }
    for (let i = 0; i < 18; i++) { const x = 30 + i * 140 + hash(i) * 40; R(c, x - 12, 198, 8, 6, '#1a1810'); R(c, x + 6, 199, 10, 5, '#1a1810'); R(c, x - 16, 202, 6, 2, '#1a1810'); }
    for (let i = 0; i < 60; i++) { const x = hash(i + 90) * W, h = 6 + hash(i + 91) * 10; for (let k = 0; k < 5; k++) limb(c, [[x, 206], [x + (k - 2) * 4, 206 - h + Math.abs(k - 2) * 2]], 1, k % 2 ? '#1a3a1e' : '#24482a'); }
    for (let i = 0; i < 26; i++) { const x = hash(i + 120) * W, y = 204 + hash(i + 121) * 10; R(c, x, y - 3, 1, 3, '#c8d8b0'); R(c, x - 2, y - 5, 5, 2, '#5ae8b8'); R(c, x - 1, y - 6, 3, 1, '#8affd8'); }
    return cv; }
  function cabruca(c, s, t, camL) {
    if (!cabMid) cabMid = buildCab(); c.drawImage(cabMid, camL, 0, LW, LH, 0, 0, LW, LH);
    // lua por entre as copas e fachos de luz da lua
    ell(c, 380, 30, 12, 12, '#f2eed8'); ell(c, 386, 26, 10, 10, '#0a1412');
    c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const x = ((i * 170 - camL * .6) % 700 + 700) % 700 - 100; c.fillStyle = `rgba(160,190,255,${.05 + .02 * Math.sin(t * .5 + i)})`; window.IlheusPx.poli(c, [[x, 0], [x + 20, 0], [x + 70, 210], [x + 20, 210]], null, 1); } c.restore();
    for (let i = 0; i < 22; i++) { const wx = 50 + i * 110, sx = wx - camL; if (vis(sx, 40)) K.cacaueiro(c, sx, 208, t, i + 79); }
    c.fillStyle = 'rgba(0,10,30,.35)'; c.fillRect(0, 0, LW, LH);
    // vagalumes, olhos de bicho no escuro, coruja e a câmera-armadilha da Firma piscando
    for (let k = 0; k < 50; k++) { const x = (hash(k + 30) * LW + Math.sin(t * .7 + k) * 14), y = 100 + hash(k + 31) * 110 + Math.cos(t + k) * 6; if (Math.sin(t * 3 + k * 2) > .2) { R(c, x, y, 1, 1, '#e8ff8a'); c.fillStyle = 'rgba(220,255,140,.15)'; c.fillRect(x - 1, y - 1, 3, 3); } }
    for (let i = 0; i < 4; i++) { const sx = 200 + i * 600 - camL; if (vis(sx) && Math.sin(t * .8 + i * 3) > .2) { R(c, sx, 160, 2, 1, '#e8e84a'); R(c, sx + 5, 160, 2, 1, '#e8e84a'); } }
    { const sx = 900 - camL; if (vis(sx)) { R(c, sx - 3, 70, 7, 9, '#5a4a34'); R(c, sx - 2, 71, 2, 2, '#f2c94c'); R(c, sx + 2, 71, 2, 2, '#f2c94c'); if (Math.sin(t * .5) > .95) R(c, sx - 2, 71, 6, 2, '#5a4a34'); } }
    for (let i = 0; i < 5; i++) { const sx = 300 + i * 480 - camL; if (vis(sx)) { R(c, sx, 176, 8, 6, '#3a4a2a'); R(c, sx + 2, 178, 3, 2, '#1a1a1a'); if (Math.sin(t * 5 + i) > .5) R(c, sx + 6, 177, 1, 1, '#ff2a2a'); } }
    for (let i = 0; i < 5; i++) { const x = ((t * 4 + i * 200 - camL * .4) % 900 + 900) % 900 - 200; window.IlheusPx.elipse(c, x, 200 + (i % 2) * 8, 140, 12, 'rgba(160,180,200,.08)', 2); }
  }
  registrar({ id: 79, key: 'cabruca-noite', nome: 'Cabruca à noite', lugar: 'A mata do cacau no escuro: vagalumes, lua e olhos no mato', width: CAB.W * 2, draw: cabruca, lights: (g, s, t, camL) => {}, amb: indoor(.25), noite: true, plat: (c, x, y, w, t, sd) => IC().PLAT?.tabua?.(c, x, y, w, t, sd) || K.PLAT.madeira(c, x, y, w, t, sd),
    interact: [['grass', 700, 200], ['grass', 2300, 200], ['crate', 1600], ['barrel', 3300], ['hay', 4000]] }, [[1000, 384, 140], [1200, 330, 120], [2800, 384, 140], [3000, 330, 120], [3200, 276, 110]]);
  const IC = () => window.IlheusCenarios || {};
  PL?.adicionar?.(79, [['samambaia', 300, 160], ['samambaia', 1300, 160], ['capim', 2500, 160], ['samambaia', 3700, 160]]);

  /* =====================================================================
     80 · VILA DE PESCADORES (redes, jangadas na areia, fogueira)
     ===================================================================== */
  const VIL = { W: 2400 };
  let vilMid = null;
  function buildVil() { const W = VIL.W, [cv, c] = mk(W, LH);
    for (let k = 0; k < 14; k++) { const x = 30 + k * 170, w = 60 + hash(k) * 30; A.casa?.(c, x, w, pick(['#e8a0a0', '#a8d0e8', '#f2e2a0', '#b8e0b0', '#e8e2d2', '#f2b878'], k), k + 80, { h: 34 + hash(k + 1) * 10 }); }
    for (let y = 210; y < LH; y++) R(c, 0, y, W, 1, css(mixq([.86, .78, .58], [.62, .54, .4], (y - 210) / 60))); for (let i = 0; i < W; i++) R(c, hash(i) * W, 212 + hash(i + 1) * 56, 1, 1, pick(['#c8b48a', '#f2e8c8', '#8a7a5a'], i));
    for (let k = 0; k < 8; k++) { const x = 80 + k * 300; R(c, x, 226, 60, 4, '#8a6a48'); for (let p = 0; p < 60; p += 6) R(c, x + p, 226, 4, 4, '#a88a62'); R(c, x + 28, 196, 2, 30, '#6a4a2a'); for (let q = 0; q < 16; q++) R(c, x + 30, 198 + q, q * .9, 1, pick(['#f2efe6', '#e8c24c', '#c84a2a'], k)); } // jangadas na areia
    for (let k = 0; k < 7; k++) { const x = 200 + k * 330; R(c, x, 186, 2, 26, '#5a4a34'); R(c, x + 60, 186, 2, 26, '#5a4a34'); for (let p = 0; p < 60; p += 3) for (let q = 0; q < 18; q += 3) if (hash(p + q * 7 + k) > .3) R(c, x + p, 188 + q + Math.round(Math.sin(p / 60 * Math.PI) * 3), 2, 1, '#c8b8a0'); } // redes estendidas
    return cv; }
  function vila(c, s, t, camL) {
    if (!vilMid) vilMid = buildVil(); const nt = night(s);
    sky(c, s, t, camL); K.nuvens(c, s, t, camL, 5, 16); K.agua(c, s, t, camL, 120, 166, { sol: 220, lua: 300 }); haze(c, s, t, camL, 110, 170);
    for (let i = 0; i < 4; i++) { const sx = ((t * (5 + i)) % 1200) - 200 - camL * .1, y = 136 + i * 7 + Math.sin(t * 1.4 + i); R(c, sx, y, 18, 2, '#8a6a48'); R(c, sx + 8, y - 14, 1, 14, '#6a4a2a'); for (let k = 0; k < 12; k++) R(c, sx + 9, y - 13 + k, k * .7, 1, '#f2efe6'); }
    c.drawImage(vilMid, camL, 0, LW, LH, 0, 0, LW, LH);
    // peixe secando no varal, fogueira com panela de moqueca, crianças correndo e o cachorro
    for (let k = 0; k < 6; k++) { const x0 = 120 + k * 400 - camL; if (!vis(x0, 60)) continue; limb(c, [[x0, 176], [x0 + 50, 176]], 1, '#4a4a46'); for (let f = 0; f < 6; f++) { const fy = 178 + Math.sin(t * 2 + f) * .6; R(c, x0 + 4 + f * 8, fy, 3, 7, '#9aa8b8'); R(c, x0 + 4 + f * 8, fy + 7, 3, 2, '#7a8898'); } }
    for (let k = 0; k < 3; k++) { const sx = 500 + k * 800 - camL; if (!vis(sx, 30)) continue; R(c, sx - 10, 216, 20, 3, '#3a2a1a'); K.fogo(c, sx, 214, t + k, 1); R(c, sx - 8, 200, 16, 8, '#2a2a2a'); R(c, sx - 9, 200, 18, 2, '#5a5a5a'); K.fumaca(c, sx, 196, t + k, 5, '180,180,180', .6); }
    for (let i = 0; i < 4; i++) { const wx = ((t * (30 + i * 6) + i * 300) % (VIL.W + 100)) - 50, sx = wx - camL; if (vis(sx, 10)) K.gente(c, sx, 222, i + 200); }
    for (let i = 0; i < 10; i++) { const wx = ((hash(i + 80) * VIL.W + t * (4 + i % 3) * (i % 2 ? 1 : -1)) % VIL.W + VIL.W) % VIL.W, sx = wx - camL; if (vis(sx, 10)) K.gente(c, sx, 214, i + 210); }
    { const wx = 900 + Math.sin(t * .5) * 300, sx = wx - camL; if (vis(sx, 20)) A.cachorro?.(c, sx, 226, '#c98a43'); }
    K.gaivotas(c, t, 6, 30, 80);
  }
  function vilaLights(g, s, t, camL) { const a = night(s); for (let k = 0; k < 3; k++) { const sx = 500 + k * 800 - camL; if (vis(sx, 120)) lightAdd(sx, 196, .4 + a * .6, 80); } }
  registrar({ id: 80, key: 'vila-pescadores', nome: 'Vila de Pescadores', lugar: 'Casinhas coloridas, redes, jangadas e moqueca no fogo', width: VIL.W * 2, draw: vila, lights: vilaLights, plat: K.PLAT.madeira,
    interact: [['bucket', 600], ['crate', 1300], ['crate', 1328, 1], ['barrel', 2400], ['bucket', 3100], ['grass', 3900, 160]] }, [[1000, 384, 130], [1180, 330, 120], [2800, 384, 130], [2980, 330, 120]]);

  /* =====================================================================
     81 · AEROPORTO (terminal, pista, torre de controle e drones da Firma)
     ===================================================================== */
  const AER = { W: 2600, TORRE: 1900 };
  let aerMid = null;
  function buildAer() { const W = AER.W, [cv, c] = mk(W, LH);
    R(c, 0, 150, W, 60, '#9aa08a'); for (let x = 0; x < W; x += 2) R(c, x, 150 + Math.round(hash(x) * 2), 2, 1, '#8a9a7a'); R(c, 0, 168, W, 18, '#4a4e54'); for (let x = 0; x < W; x += 30) R(c, x, 176, 16, 2, '#f2efe6'); // pista ao fundo
    // terminal com vidro e letreiro, e a torre de controle
    R(c, 100, 110, 700, 100, '#d8dce0'); R(c, 100, 110, 700, 4, '#f2f4f6'); for (let k = 0; k < 34; k++) { R(c, 110 + k * 20, 126, 16, 60, '#5a8ab0'); R(c, 112 + k * 20, 128, 4, 56, 'rgba(255,255,255,.2)'); } R(c, 300, 96, 300, 14, '#2c5a9e'); txt(c, 'AEROPORTO JORGE AMADO', 450, 103, '#ffffff', 8);
    { const x = AER.TORRE; R(c, x, 50, 24, 160, '#e8e8e4'); R(c, x, 50, 6, 160, '#ffffff'); R(c, x - 14, 30, 52, 22, '#2a3a4a'); for (let k = 0; k < 5; k++) R(c, x - 12 + k * 10, 34, 8, 14, '#8ec4e8'); R(c, x - 16, 26, 56, 4, '#e8e8e4'); R(c, x + 10, 14, 2, 12, '#3a3a3a'); }
    R(c, 1100, 130, 300, 80, '#8a8e94'); for (let x = 1100; x < 1400; x += 6) R(c, x, 130, 3, 80, 'rgba(255,255,255,.08)'); R(c, 1150, 150, 200, 60, '#2a2e34'); px(c, 'HANGAR 3 · CACAU DOURADO S.A.', 1250, 136, '#e8c24c', { s: 1 }); // hangar da Firma
    for (let x = 0; x < W; x += 5) R(c, x, 192, 1, 14, '#7a7e84'); R(c, 0, 192, W, 1, '#9a9ea4'); R(c, 0, 199, W, 1, '#9a9ea4'); // cerca
    for (let y = 206; y < 220; y++) R(c, 0, y, W, 1, '#8a8e94'); for (let y = 220; y < LH; y++) R(c, 0, y, W, 1, css(mixq([.4, .4, .42], [.26, .26, .28], (y - 220) / 50))); for (let x = 0; x < W; x += 50) R(c, x, 240, 26, 3, '#e8c24c');
    return cv; }
  function aeroporto(c, s, t, camL) {
    if (!aerMid) aerMid = buildAer(); const nt = night(s);
    sky(c, s, t, camL); K.nuvens(c, s, t, camL, 6, 14); haze(c, s, t, camL, 120, 160);
    c.drawImage(aerMid, camL, 0, LW, LH, 0, 0, LW, LH);
    // o avião taxiando na pista do fundo e outro decolando
    { const q = (t * .03) % 1, wx = -200 + q * (AER.W + 400), sx = wx - camL * .9; R(c, sx, 160, 80, 10, '#f2f4f6'); R(c, sx + 70, 156, 14, 6, '#f2f4f6'); R(c, sx + 2, 146, 10, 16, '#2c5a9e'); R(c, sx + 30, 168, 34, 3, '#c8ccd0'); for (let k = 0; k < 10; k++) R(c, sx + 16 + k * 6, 162, 3, 2, '#2a3a4a'); }
    { const q = ((t * .05) + .5) % 1, sx = 100 + q * 700, y = 150 - q * q * 140; if (q < .9) { c.save(); c.translate(sx, y); c.rotate(-.18); R(c, -24, -3, 48, 6, '#f2f4f6'); R(c, -24, -9, 6, 8, '#c43c3a'); R(c, -6, 2, 20, 2, '#c8ccd0'); c.restore(); } }
    // biruta balançando, carrinho de bagagem e o pisca da torre
    { const sx = 700 - camL; if (vis(sx)) { R(c, sx, 160, 2, 30, '#9a9a96'); const a = Math.sin(t * 2) * .3; for (let k = 0; k < 5; k++) R(c, sx + 2 + k * 4, 160 + k * a * 3, 4, 4, k % 2 ? '#f2f2ee' : '#e8833a'); } }
    { const wx = 300 + ((t * 26) % 2000), sx = wx - camL; if (vis(sx, 40)) { R(c, sx, 208, 18, 8, '#e8b030'); for (let k = 0; k < 3; k++) R(c, sx + 22 + k * 20, 206, 16, 10, '#5a6a7a'); for (let k = 0; k < 4; k++) ell(c, sx + 4 + k * 20, 217, 2, 2, '#1a1a1a'); } }
    if (Math.sin(t * 3) > 0) { const sx = AER.TORRE + 11 - camL; if (vis(sx)) R(c, sx - 1, 12, 3, 3, '#ff2a2a'); }
    for (let i = 0; i < 12; i++) { const wx = ((hash(i + 81) * 800 + t * (6 + i % 3) * (i % 2 ? 1 : -1)) % 800 + 800) % 800 + 100, sx = wx - camL; if (vis(sx, 10)) K.gente(c, sx, 206, i + 230); }
  }
  function aeroLights(g, s, t, camL) { const a = night(s); if (a < .05) return; for (let k = 0; k < 8; k++) { const sx = 150 + k * 90 - camL; if (vis(sx, 100)) lightAdd(sx, 120, .5 * a, 80); } const tx = AER.TORRE - camL; if (vis(tx, 100)) lightAdd(tx + 12, 36, .7 * a, 90); }
  registrar({ id: 81, key: 'aeroporto', nome: 'Aeroporto de Ilhéus', lugar: 'Terminal, pista, torre de controle e o hangar da Firma', width: AER.W * 2, draw: aeroporto, lights: aeroLights, plat: K.PLAT.metal,
    interact: [['cone', 900], ['cone', 960], ['crate', 1700], ['crate', 1728, 1], ['barrel', 2700], ['barrel', 2730], ['trash', 3600], ['cone', 4500]] }, [[1100, 384, 130], [1280, 330, 120], [2900, 384, 130], [3080, 330, 120], [3260, 276, 110]]);

  /* =====================================================================
     82 · CASSINO CLANDESTINO (debaixo de uma loja de chocolate)
     ===================================================================== */
  const CAS = { W: 1600, ROLETA: 800 };
  let casMid = null;
  function buildCas() { const W = CAS.W, [cv, c] = mk(W, LH);
    for (let y = 0; y < 204; y++) R(c, 0, y, W, 1, css(mixq([.22, .04, .06], [.38, .08, .1], y / 204)));
    for (let x = 0; x < W; x += 20) for (let y = 30; y < 200; y += 20) { R(c, x + 9, y, 2, 10, 'rgba(232,194,76,.12)'); R(c, x + 5, y + 4, 10, 2, 'rgba(232,194,76,.12)'); } // papel de parede
    R(c, 0, 0, W, 20, '#1a0608'); for (let x = 0; x < W; x += 3) R(c, x, 20, 1, 3, '#e8c24c');
    for (let y = 204; y < LH; y++) R(c, 0, y, W, 1, css(mixq([.46, .08, .1], [.22, .02, .04], (y - 204) / 66))); for (let x = 0; x < W; x += 24) for (let y = 210; y < LH; y += 24) { R(c, x + 10, y, 4, 4, 'rgba(232,194,76,.18)'); }
    // caça-níqueis em fila, mesas de carta com feltro verde, bar e a porta de aço
    for (let k = 0; k < 8; k++) { const x = 30 + k * 34; R(c, x, 150, 28, 54, '#2a2a30'); R(c, x + 2, 152, 24, 8, '#e8c24c'); R(c, x + 4, 164, 20, 16, '#14161c'); R(c, x + 2, 186, 24, 4, '#c43c3a'); R(c, x + 26, 170, 4, 2, '#9a9a96'); ell(c, x + 30, 168, 2, 2, '#c43c3a'); }
    for (let k = 0; k < 3; k++) { const x = 400 + k * 140 + (k === 1 ? 300 : 0); if (Math.abs(x - CAS.ROLETA) < 120) continue; ell(c, x + 30, 192, 34, 8, '#3a2414'); ell(c, x + 30, 190, 30, 6, '#2a6a3a'); R(c, x + 28, 196, 4, 16, '#3a2414'); for (let q = 0; q < 5; q++) R(c, x + 10 + q * 9, 188, 5, 3, '#f2efe6'); }
    { const x = CAS.ROLETA; ell(c, x, 194, 60, 12, '#3a2414'); ell(c, x, 192, 56, 10, '#2a6a3a'); R(c, x - 4, 198, 8, 14, '#3a2414'); }
    { const x = W - 200; R(c, x, 140, 160, 64, '#3a2414'); R(c, x, 136, 160, 6, '#5a3a20'); R(c, x, 136, 160, 1, '#e8c24c'); for (let k = 0; k < 20; k++) R(c, x + 6 + k * 8, 110 + (k % 3) * 2, 4, 12, pick(['#e8c24c', '#3c8a3a', '#7a2a1a', '#e8e2d2'], k)); R(c, x, 124, 160, 2, '#5a3a20'); }
    { const x = W - 30; R(c, x, 90, 30, 114, '#4a4e54'); for (let y = 96; y < 200; y += 12) R(c, x + 2, y, 26, 1, '#6a6e74'); ell(c, x + 8, 150, 4, 4, '#7a7e84'); }
    // mais luxo: lambri de madeira, colunas douradas, quadros de cavalo e cortinas de veludo
    for (let x = 0; x < W; x += 2) R(c, x, 150, 1, 54, x % 8 < 4 ? '#3a1408' : '#4a1c0c'); R(c, 0, 148, W, 3, '#e8c24c'); R(c, 0, 151, W, 1, '#8a6a1a'); for (let x = 0; x < W; x += 40) { R(c, x + 4, 158, 32, 38, '#2a0e06'); R(c, x + 6, 160, 28, 34, '#541e0e'); R(c, x + 6, 160, 28, 1, '#7a3a1a'); }
    for (let x = 60; x < W; x += 220) { R(c, x, 20, 14, 184, '#c8a030'); for (let k = 0; k < 14; k += 2) R(c, x + k, 20, 1, 184, k < 6 ? '#f8d860' : '#a8801a'); R(c, x - 4, 20, 22, 8, '#e8c24c'); R(c, x - 4, 196, 22, 8, '#e8c24c'); R(c, x - 2, 28, 18, 2, '#8a6a1a'); }
    for (let x = 140; x < W; x += 220) { if (Math.abs(x - 600) < 80) continue; R(c, x, 60, 52, 40, '#e8c24c'); R(c, x + 2, 62, 48, 36, '#8a6a1a'); R(c, x + 4, 64, 44, 32, pick(['#3a5a3a', '#4a3a5a', '#5a3a2a'], x)); R(c, x + 4, 84, 44, 12, '#5a4a2a'); R(c, x + 14, 74, 20, 8, '#3a2414'); R(c, x + 30, 70, 6, 6, '#3a2414'); R(c, x + 16, 82, 2, 8, '#3a2414'); R(c, x + 30, 82, 2, 8, '#3a2414'); }
    for (let x = 0; x < W; x += 440) for (let k = 0; k < 10; k++) R(c, x + 200 + k * 4, 20, 4, 60 + (k % 3) * 4 + Math.abs(k - 5) * 4, k % 2 ? '#6a0a14' : '#8a1420');
    // tapete com losangos dourados no chão
    for (let x = 0; x < W; x += 32) { R(c, x + 14, 214, 4, 4, '#e8c24c'); R(c, x + 10, 218, 12, 4, '#a8801a'); R(c, x + 14, 222, 4, 4, '#e8c24c'); R(c, x, 240, 32, 1, 'rgba(232,194,76,.25)'); }
    return cv; }
  function cassino(c, s, t, camL) {
    if (!casMid) casMid = buildCas(); c.drawImage(casMid, camL, 0, LW, LH, 0, 0, LW, LH);
    // lustres de cristal balançando, letreiro de néon "SORTE" piscando
    for (let k = 0; k < 5; k++) { const sx = 160 + k * 320 - camL; if (!vis(sx, 40)) continue; const a = Math.sin(t * .8 + k) * 2; R(c, sx - 1, 20, 2, 16, '#e8c24c'); for (let q = 0; q < 7; q++) { R(c, sx - 14 + q * 4 + a, 38 + (q % 2) * 3, 2, 6, '#f2f8ff'); } R(c, sx - 16 + a, 36, 32, 2, '#e8c24c'); }
    { const sx = 600 - camL, on = Math.sin(t * 3) > -.6 && !(Math.sin(t * 17) > .9); if (vis(sx, 80)) { txt(c, 'SORTE', sx, 60, on ? '#ff4ac8' : '#5a1a40', 16); if (on) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,80,200,.12)'; c.fillRect(sx - 50, 46, 100, 28); c.restore(); } } }
    // caça-níqueis girando
    for (let k = 0; k < 8; k++) { const sx = 34 + k * 34 - camL; if (!vis(sx, 30)) continue; for (let r = 0; r < 3; r++) { const sym = Math.floor(t * (8 + r * 3) + k * 5 + r) % 4; R(c, sx + r * 7, 167, 5, 10, '#f2efe6'); R(c, sx + 1 + r * 7, 170, 3, 3, ['#c43c3a', '#e8c24c', '#3c8a3a', '#2c6ab8'][sym]); } if (Math.sin(t * 5 + k) > .7) R(c, sx - 2, 150, 28, 2, '#ffe24a'); }
    // a roleta girando com a bolinha
    { const sx = CAS.ROLETA - camL; if (vis(sx, 80)) { ell(c, sx, 186, 20, 5, '#3a2414'); for (let q = 0; q < 16; q++) { const a = t * 3 + q / 16 * TAU, x = sx + Math.cos(a) * 18, y = 186 + Math.sin(a) * 4; R(c, x - 1, y - 1, 3, 2, q % 2 ? '#c43c3a' : '#1a1a1a'); } const b = -t * 5; R(c, sx + Math.cos(b) * 14, 186 + Math.sin(b) * 3, 2, 2, '#ffffff'); ell(c, sx, 186, 4, 1, '#e8c24c'); } }
    // fumaça, apostadores e fichas na mesa
    for (let i = 0; i < 10; i++) { const wx = 300 + i * 120, sx = wx - camL; if (vis(sx, 20)) { K.gente(c, sx, 210, i + 260); if (i % 3 === 0) K.fumaca(c, sx + 4, 180, t + i, 3, '220,200,200', .4); } }
    c.fillStyle = 'rgba(80,0,20,.12)'; c.fillRect(0, 0, LW, LH);
  }
  function casLights(g, s, t, camL) { for (let k = 0; k < 5; k++) { const sx = 160 + k * 320 - camL; if (vis(sx, 120)) lightAdd(sx, 40, .7, 100); } }
  registrar({ id: 82, key: 'cassino', nome: 'Cassino clandestino', lugar: 'Debaixo da loja de chocolate: roleta, caça-níqueis e a porta de aço', width: CAS.W * 2, draw: cassino, lights: casLights, amb: indoor(.3), noite: true, plat: K.PLAT.luxo,
    interact: [['barrel', 2400], ['crate', 1200], ['crate', 1228, 1], ['pot', 400], ['pot', 2800]] }, [[600, 384, 130], [780, 330, 110], [1900, 384, 140], [2080, 330, 120], [2260, 276, 110]]);

  /* =====================================================================
     83 · PALÁCIO PARANAGUÁ (prefeitura, praça e a chuva da noite)
     ===================================================================== */
  const PAL = { W: 2200, PALACIO: 900 };
  let palMid = null;
  function buildPal() { const W = PAL.W, [cv, c] = mk(W, LH);
    // o palácio neoclássico: fachada clara com colunas, frontão e escadaria
    { const x = PAL.PALACIO; R(c, x - 2, 70, 404, 142, '#3a3a36'); R(c, x, 72, 400, 140, '#f2ecd8'); R(c, x, 72, 400, 6, '#ffffff'); for (let k = 0; k < 10; k++) A.coluna?.(c, x + 20 + k * 40, 96, 186, 10); R(c, x - 6, 88, 412, 8, '#e8e0c8');
      c.fillStyle = '#e8e0c8'; window.IlheusPx.poli(c, [[x + 100, 70], [x + 200, 40], [x + 300, 70]], null, 1); R(c, x + 180, 52, 40, 14, '#d8d0b8'); ell(c, x + 200, 59, 5, 5, '#c8a020');
      for (let k = 0; k < 9; k++) { R(c, x + 34 + k * 40, 120, 16, 28, '#2a3a4a'); R(c, x + 34 + k * 40, 160, 16, 26, k === 4 ? '#5a3a24' : '#2a3a4a'); }
      for (let k = 0; k < 4; k++) R(c, x + 140 - k * 6, 186 + k * 6, 120 + k * 12, 6, shadeHex('#d8d0b8', 1 - k * .04));
      txt(c, 'PALACIO PARANAGUA', x + 200, 82, '#3a3a36', 8); for (const fx of [x + 150, x + 250]) { R(c, fx, 26, 1, 22, '#3a3a3a'); R(c, fx + 1, 26, 10, 6, '#3c8a3a'); R(c, fx + 1, 29, 10, 1, '#e8c24c'); } }
    // palmeiras imperiais e a fonte da praça
    for (let k = 0; k < 8; k++) { const x = 60 + k * 280; if (Math.abs(x - PAL.PALACIO - 200) < 240) continue; R(c, x - 2, 60, 5, 150, '#9a948a'); for (let f = 0; f < 8; f++) { const a = f / 8 * TAU; limb(c, [[x, 60], [x + Math.cos(a) * 22, 60 + Math.abs(Math.sin(a)) * 12 - 4]], 1, '#3f6a2a'); } }
    for (let y = 206; y < LH; y++) R(c, 0, y, W, 1, css(mixq([.5, .48, .44], [.26, .24, .22], (y - 206) / 64))); for (let y = 208; y < LH; y += 4) for (let x = ((y - 208) / 4) % 2 * 3; x < W; x += 6) R(c, x, y, 5, 3, 'rgba(0,0,0,.08)');
    return cv; }
  function palacio(c, s, t, camL) {
    if (!palMid) palMid = buildPal(); const nt = night(s);
    sky(c, s, t, camL); K.nuvens(c, s, t, camL, 7, 10, '#8a90a0'); haze(c, s, t, camL, 90, 150);
    c.drawImage(palMid, camL, 0, LW, LH, 0, 0, LW, LH);
    // a fonte jorrando, carros pretos chegando, a chuva fina e as poças refletindo as luzes
    { const sx = 400 - camL; if (vis(sx, 60)) { ell(c, sx, 210, 30, 6, '#8a8a80'); ell(c, sx, 208, 26, 4, '#4a7a9a'); R(c, sx - 3, 180, 6, 28, '#a8a49a'); for (let k = 0; k < 20; k++) { const q = (t * 1.5 + k / 20) % 1, a = k / 20 * TAU; R(c, sx + Math.cos(a) * q * 20, 178 - Math.sin(q * Math.PI) * 14 + q * 26, 1, 2, 'rgba(200,230,255,.7)'); } } }
    for (let i = 0; i < 2; i++) { const sx = PAL.PALACIO + 60 + i * 230 - camL; if (vis(sx, 60)) { R(c, sx, 210, 50, 12, '#111216'); R(c, sx + 8, 202, 32, 9, '#111216'); R(c, sx + 10, 204, 28, 5, '#24282e'); ell(c, sx + 10, 222, 5, 5, '#050505'); ell(c, sx + 40, 222, 5, 5, '#050505'); } }
    for (let i = 0; i < 14; i++) { const wx = ((hash(i + 83) * PAL.W + t * (5 + i % 3) * (i % 2 ? 1 : -1)) % PAL.W + PAL.W) % PAL.W, sx = wx - camL; if (vis(sx, 10)) { K.gente(c, sx, 212, i + 290); if (nt > .3) { R(c, sx - 6, 192, 14, 2, '#1a1a1a'); R(c, sx, 192, 1, 6, '#3a3a3a'); } } }
    if (nt > .3) { K.chuva(c, t, .6); for (let i = 0; i < 10; i++) { const sx = hash(i + 4) * LW; R(c, sx, 236 + hash(i) * 20, 20, 1, 'rgba(255,220,150,.25)'); } }
  }
  function palLights(g, s, t, camL) { const a = night(s); if (a < .05) return; const x = PAL.PALACIO - camL; if (vis(x, 300)) for (let k = 0; k < 5; k++) lightAdd(x + 40 + k * 80, 120, .6 * a, 90); }
  registrar({ id: 83, key: 'palacio-paranagua', nome: 'Palácio Paranaguá', lugar: 'A prefeitura e a praça, numa noite de chuva', width: PAL.W * 2, draw: palacio, lights: palLights, plat: K.PLAT.pedra,
    interact: [['pot', 600], ['pot', 3800], ['trash', 1400], ['puddle', 2300, 90], ['puddle', 3400, 70], ['crate', 4000], ['crate', 4028, 1]] }, [[900, 384, 120], [1060, 330, 110], [3300, 384, 120], [3460, 330, 110]]);

  /* =====================================================================
     84 · IATE DO PATRÃO (convés à noite, no mar aberto)
     ===================================================================== */
  const IAT = { W: 2400, CABINE: 1300 };
  let iatMid = null;
  function buildIat() { const W = IAT.W, [cv, c] = mk(W, LH);
    // a cabine de vidro, a piscina do convés e o heliponto na popa
    { const x = IAT.CABINE; R(c, x, 100, 500, 104, '#f2f2ee'); R(c, x, 100, 500, 3, '#ffffff'); for (let k = 0; k < 20; k++) { R(c, x + 10 + k * 24, 116, 20, 40, '#1c2a3a'); R(c, x + 12 + k * 24, 118, 4, 36, 'rgba(120,180,220,.25)'); } R(c, x + 60, 70, 380, 30, '#f2f2ee'); for (let k = 0; k < 15; k++) R(c, x + 70 + k * 24, 76, 18, 16, '#1c2a3a'); R(c, x + 200, 50, 100, 20, '#f2f2ee'); R(c, x + 248, 26, 4, 24, '#c8c8c4'); R(c, x + 230, 30, 40, 2, '#c8c8c4'); txt(c, 'CACAU DOURADO I', x + 250, 166, '#c8a020', 9); }
    R(c, 300, 186, 300, 18, '#2a8ac8'); R(c, 300, 186, 300, 2, '#8ae0f8'); R(c, 296, 184, 308, 2, '#e8e2d2');
    { const x = 60; ell(c, x + 80, 200, 70, 6, '#3a3a3e'); txt(c, 'H', x + 80, 200, '#e8c24c', 8); }
    // convés de madeira nobre e a amurada
    for (let y = 204; y < LH; y++) R(c, 0, y, W, 1, css(mixq([.62, .42, .26], [.36, .22, .12], (y - 204) / 66))); for (let y = 206; y < LH; y += 5) R(c, 0, y, W, 1, 'rgba(0,0,0,.18)'); for (let x = 0; x < W; x += 40) R(c, x + (x % 80 ? 20 : 0), 204, 1, 66, 'rgba(0,0,0,.12)');
    for (let x = 0; x < W; x += 30) R(c, x, 172, 2, 32, '#c8c8c4'); R(c, 0, 170, W, 3, '#e8e8e4'); R(c, 0, 186, W, 1, '#a8a8a4');
    return cv; }
  function iate(c, s, t, camL) {
    if (!iatMid) iatMid = buildIat(); const nt = night(s);
    sky(c, s, t, camL); K.nuvens(c, s, t, camL, 5, 12, '#5a6070');
    // a cidade iluminada ao longe (Ilhéus inteira, alegre) e o mar balançando
    for (let i = 0; i < 60; i++) { const x = ((i * 17 - camL * .03) % 980 + 980) % 980 - 20, h = 4 + hash(i) * 18; R(c, x, 118 - h, 6, h, '#1a1e2a'); if (nt > .2 && hash(i * 3 + Math.floor(t)) > .3) R(c, x + 2, 118 - h + 2, 2, 2, '#ffd27a'); }
    K.agua(c, s, t, camL, 118, 200, { lua: 300, top: [.1, .2, .3], bot: [.04, .1, .18] });
    const bal = Math.sin(t * .8) * 2; c.save(); c.translate(0, bal); c.drawImage(iatMid, camL, 0, LW, LH, 0, 0, LW, LH);
    // luzinhas penduradas da festa, champanhe na mesa, seguranças de terno e o helicóptero no heliponto
    for (let x = -camL % 40; x < LW; x += 40) { for (let k = 0; k < 40; k += 4) { const y = 66 + Math.sin(k / 40 * Math.PI) * 8; R(c, x + k, y, 2, 2, Math.sin(t * 4 + k + x) > 0 ? '#ffd27a' : '#e8833a'); } }
    { const sx = 140 - camL; if (vis(sx, 80)) { R(c, sx - 30, 170, 60, 18, '#1c1e24'); R(c, sx - 20, 162, 34, 10, '#2a3a4a'); R(c, sx + 30, 176, 40, 4, '#1c1e24'); R(c, sx + 66, 172, 3, 10, '#1c1e24'); const r = t * 20; R(c, sx - 50 + Math.cos(r) * 4, 158, 100, 2, 'rgba(160,160,170,.5)'); R(c, sx - 2, 156, 4, 6, '#3a3a3a'); } }
    c.restore();
    if (Math.sin(t * .27) > .97) { c.fillStyle = 'rgba(230,235,255,.25)'; c.fillRect(0, 0, LW, LH); }
  }
  function iateLights(g, s, t, camL) { const x = IAT.CABINE - camL; if (vis(x, 500)) for (let k = 0; k < 6; k++) lightAdd(x + 30 + k * 80, 120, .5, 80); }
  registrar({ id: 84, key: 'iate-patrao', nome: 'Iate do Patrão', lugar: 'O convés do Cacau Dourado I, no mar, à noite', width: IAT.W * 2, draw: iate, lights: iateLights, noite: true, plat: K.PLAT.luxo,
    interact: [['barrel', 1000], ['crate', 1800], ['crate', 1828, 1], ['pot', 3700], ['pot', 3900]] }, [[700, 384, 130], [880, 330, 120], [3600, 384, 130], [3780, 330, 120], [3960, 276, 110]]);

  /* =====================================================================
     85 · FÁBRICA ABANDONADA (ruínas na tempestade)
     ===================================================================== */
  const FAB = { W: 2400 };
  let fabMid = null;
  function buildFab() { const W = FAB.W, [cv, c] = mk(W, LH);
    for (let k = 0; k < 6; k++) { const x = 40 + k * 400, w = 340; R(c, x, 70, w, 140, '#5a3a2a'); A.brick?.(c, x, 70, w, 140, '#6a3a2a', k); for (let j = 0; j < 8; j++) { const wx = x + 14 + j * 40; R(c, wx, 92, 26, 36, '#14161c'); if (hash(j + k) > .4) { limb(c, [[wx + 4, 92], [wx + 12, 110], [wx + 6, 128]], 1, '#5a6a7a'); } R(c, wx, 148, 26, 36, '#14161c'); }
      for (let q = 0; q < 6; q++) R(c, x + hash(q + k * 9) * w, 70 + hash(q + k) * 20, 10 + hash(q) * 20, 6, '#2a1a12'); // buracos no telhado
      for (let v = 0; v < 8; v++) { const vx = x + hash(v + k * 3) * w; limb(c, [[vx, 70], [vx + 4, 100 + hash(v) * 40]], 1, '#3a5a24'); } } // trepadeira
    R(c, 900, 0, 30, 70, '#4a2a20'); R(c, 900, 0, 30, 4, '#6a3a2a'); txt(c, 'CHOCOLATES ESPERANCA · 1931', 1200, 62, '#c8a878', 8);
    for (let y = 210; y < LH; y++) R(c, 0, y, W, 1, css(mixq([.26, .24, .22], [.12, .11, .1], (y - 210) / 60))); for (let i = 0; i < 80; i++) R(c, hash(i) * W, 212 + hash(i + 1) * 50, 4 + hash(i + 2) * 10, 2, pick(['#4a3a2a', '#6a3a2a', '#3a3a3a'], i));
    for (let i = 0; i < 30; i++) ell(c, hash(i + 3) * W, 226 + hash(i + 4) * 30, 16 + hash(i + 5) * 20, 2, 'rgba(90,110,140,.35)');
    return cv; }
  function fabrica(c, s, t, camL) {
    if (!fabMid) fabMid = buildFab(); sky(c, s, t, camL); K.nuvens(c, s, t, camL, 8, 6, '#3a3e4a');
    c.fillStyle = 'rgba(10,14,24,.45)'; c.fillRect(0, 0, LW, LH);
    const fl = K.relampago(c, t, .3);
    c.drawImage(fabMid, camL, 0, LW, LH, 0, 0, LW, LH);
    if (fl > 0) { c.fillStyle = `rgba(220,230,255,${fl * .35})`; c.fillRect(0, 0, LW, LH); }
    // portão batendo com o vento, placa pendurada por um parafuso, goteiras e ratos
    { const sx = 640 - camL; if (vis(sx, 40)) { const a = Math.sin(t * 2.2) * .3; c.save(); c.translate(sx, 150); c.rotate(a); R(c, 0, 0, 40, 60, '#4a4e54'); for (let k = 0; k < 40; k += 6) R(c, k, 0, 2, 60, '#5a5e64'); c.restore(); } }
    { const sx = 1500 - camL; if (vis(sx, 40)) { c.save(); c.translate(sx, 60); c.rotate(.5 + Math.sin(t * 1.7) * .15); R(c, 0, 0, 60, 14, '#c8a878'); px(c, 'PERIGO', 30, 4, '#7a1a1a', { s: 1 }); c.restore(); } }
    K.chuva(c, t, 1.2);
  }
  registrar({ id: 85, key: 'fabrica-abandonada', nome: 'Fábrica abandonada', lugar: 'A velha fábrica de chocolate, na tempestade', width: FAB.W * 2, draw: fabrica, lights: (g, s, t, camL) => {}, noite: true, amb: indoor(.3), plat: K.PLAT.metal,
    interact: [['barrel', 800], ['barrel', 830], ['crate', 1600], ['crate', 1628, 1], ['puddle', 2400, 90], ['barrel', 3500], ['crate', 4200]] }, [[1000, 384, 130], [1180, 330, 120], [1360, 276, 110], [3000, 384, 130], [3180, 330, 120]]);

  /* =====================================================================
     86 · LABORATÓRIO SECRETO (tubos, robôs na esteira e o projeto do motor)
     ===================================================================== */
  const LAB = { W: 2000, MOTOR: 1500 };
  let labMid = null;
  function buildLab() { const W = LAB.W, [cv, c] = mk(W, LH);
    for (let y = 0; y < 204; y++) R(c, 0, y, W, 1, css(mixq([.08, .1, .14], [.14, .16, .2], y / 204)));
    for (let x = 0; x < W; x += 32) for (let y = 20; y < 200; y += 32) { R(c, x, y, 31, 31, '#1a1e26'); R(c, x + 1, y + 1, 29, 29, '#222833'); R(c, x + 2, y + 2, 2, 2, '#3a4050'); R(c, x + 27, y + 27, 2, 2, '#3a4050'); }
    R(c, 0, 0, W, 20, '#0c0e14'); for (let x = 0; x < W; x += 60) { R(c, x + 10, 20, 40, 3, '#5ae8f8'); }
    for (let k = 0; k < 12; k++) { const y = 30 + k * 6; R(c, 0, y, W, 2, pick(['#2a3a2a', '#3a2a2a', '#2a2a3a'], k)); } // cabos no teto
    // projeto do motor Edilson-1 no painel gigante (desenho técnico azul)
    { const x = LAB.MOTOR - 120; R(c, x, 40, 240, 130, '#0c1830'); R(c, x + 2, 42, 236, 126, '#102a50'); for (let k = 0; k < 236; k += 12) R(c, x + 2 + k, 42, 1, 126, 'rgba(120,180,255,.12)'); for (let k = 0; k < 126; k += 12) R(c, x + 2, 42 + k, 236, 1, 'rgba(120,180,255,.12)');
      ell(c, x + 120, 106, 40, 40, '#5ac8ff'); ell(c, x + 120, 106, 37, 37, '#102a50'); ell(c, x + 120, 106, 22, 22, '#5ac8ff'); ell(c, x + 120, 106, 19, 19, '#102a50'); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; limb(c, [[x + 120 + Math.cos(a) * 22, 106 + Math.sin(a) * 22], [x + 120 + Math.cos(a) * 40, 106 + Math.sin(a) * 40]], 1, '#5ac8ff'); }
      txt(c, 'MOTOR EDILSON-1 · COPIA 47 · INSTAVEL', x + 120, 54, '#ffd24a', 6); txt(c, 'FALTA: ????', x + 120, 158, '#ff5a5a', 6); }
    // tanques com líquido verde e criaturas (caranguejos gigantes em crescimento)
    for (let k = 0; k < 5; k++) { const x = 60 + k * 110; R(c, x, 80, 50, 124, '#3a4050'); R(c, x + 4, 90, 42, 104, '#2a6a4a'); R(c, x, 76, 50, 8, '#5a6070'); R(c, x, 196, 50, 8, '#5a6070'); }
    for (let y = 204; y < LH; y++) R(c, 0, y, W, 1, css(mixq([.22, .24, .28], [.1, .11, .14], (y - 204) / 66))); for (let x = 0; x < W; x += 20) R(c, x, 204, 1, 66, 'rgba(90,232,248,.08)'); R(c, 0, 204, W, 1, '#5ae8f8');
    // esteira de montagem com robôs
    R(c, 700, 178, 560, 10, '#3a3e44'); for (let x = 700; x < 1260; x += 8) R(c, x, 178, 4, 2, '#5a5e64'); R(c, 700, 188, 8, 22, '#2a2e34'); R(c, 1252, 188, 8, 22, '#2a2e34');
    // canos com válvulas, consoles com telas, armários de química e as faixas de perigo
    for (let k = 0; k < 3; k++) { const y = 100 + k * 26; R(c, 600, y, W - 600, 5, pick(['#4a5a6a', '#6a4a3a', '#3a5a4a'], k)); R(c, 600, y, W - 600, 1, 'rgba(255,255,255,.2)'); for (let x = 640 + k * 30; x < W; x += 160) { R(c, x, y - 3, 6, 11, '#2a2e34'); R(c, x - 2, y - 7, 10, 3, '#c43c3a'); } }
    for (let k = 0; k < 7; k++) { const x = 30 + k * 280 + 120; if (Math.abs(x - LAB.MOTOR) < 160) continue; R(c, x, 168, 46, 36, '#2a2e34'); R(c, x, 168, 46, 3, '#4a4e54'); R(c, x + 4, 140, 38, 26, '#14161c'); R(c, x + 6, 142, 34, 22, '#0a2a3a'); for (let q = 0; q < 5; q++) R(c, x + 8, 145 + q * 4, 6 + hash(k * 5 + q) * 24, 2, q % 2 ? '#5ae8f8' : '#3ab8c8'); for (let q = 0; q < 6; q++) R(c, x + 5 + q * 7, 176, 4, 3, pick(['#ff4a4a', '#5ae85a', '#ffd24a'], q + k)); }
    for (let k = 0; k < 4; k++) { const x = 620 + k * 60; R(c, x, 120, 40, 50, '#3a4050'); R(c, x + 2, 122, 36, 46, '#1a2028'); for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) { R(c, x + 5 + q * 8, 128 + r * 14, 5, 10, pick(['#5ae85a', '#c85ae8', '#ffd24a', '#5ac8ff'], q + r + k)); R(c, x + 6 + q * 8, 126 + r * 14, 3, 2, '#c8c8d0'); } }
    for (let x = 0; x < W; x += 16) { R(c, x, 206, 8, 4, '#ffd24a'); R(c, x + 8, 206, 8, 4, '#1a1a1e'); }
    return cv; }
  function laboratorio(c, s, t, camL) {
    if (!labMid) labMid = buildLab(); c.drawImage(labMid, camL, 0, LW, LH, 0, 0, LW, LH);
    // bolhas nos tanques e a criatura mexendo; o alarme vermelho girando
    for (let k = 0; k < 5; k++) { const sx = 60 + k * 110 - camL; if (!vis(sx, 60)) continue; for (let b = 0; b < 6; b++) { const q = (t * .5 + b / 6 + k * .2) % 1; R(c, sx + 10 + hash(b + k) * 28, 192 - q * 100, 2, 2, 'rgba(200,255,220,.6)'); }
      const by = 150 + Math.sin(t * .8 + k) * 4; R(c, sx + 12, by, 26, 10, 'rgba(200,80,40,.75)'); R(c, sx + 8, by - 4, 6, 6, 'rgba(200,80,40,.75)'); R(c, sx + 36, by - 4, 6, 6, 'rgba(200,80,40,.75)'); if (Math.sin(t * .4 + k) > .9) { R(c, sx + 18, by + 2, 2, 2, '#ffffff'); R(c, sx + 28, by + 2, 2, 2, '#ffffff'); } }
    for (let k = 0; k < 6; k++) { const sx = 160 + k * 340 - camL; if (!vis(sx, 60)) continue; R(c, sx - 4, 20, 8, 6, '#5a1a1a'); const a = t * 4 + k; c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,40,40,.12)'; window.IlheusPx.poli(c, [[sx, 24], [sx + Math.cos(a) * 120 - 20, 200], [sx + Math.cos(a) * 120 + 20, 200]], null, 1); c.restore(); R(c, sx - 2, 22, 4, 4, Math.cos(a) > 0 ? '#ff4a4a' : '#8a1a1a'); }
    // robôs saindo da esteira, braço mecânico soldando (faíscas), monitores com câmeras da cidade
    for (let i = 0; i < 6; i++) { const wx = 700 + ((t * 20 + i * 95) % 560), sx = wx - camL; if (!vis(sx, 20)) continue; R(c, sx - 6, 160, 12, 18, '#7a8088'); R(c, sx - 4, 152, 8, 8, '#9aa0a8'); R(c, sx - 3, 155, 6, 2, i % 2 ? '#ff4a4a' : '#5ae8f8'); }
    { const sx = 980 - camL; if (vis(sx, 60)) { const a = Math.sin(t * 2) * .5; limb(c, [[sx, 40], [sx + Math.sin(a) * 30, 100], [sx + Math.sin(a) * 30 + 10, 150]], 3, '#e8b030'); for (let k = 0; k < 6; k++) { const q = (t * 5 + k / 6) % 1; R(c, sx + Math.sin(a) * 30 + 10 + (hash(k + Math.floor(t * 5)) - .5) * 30 * q, 152 + q * 20, 1, 1, '#ffe24a'); } } }
    for (let k = 0; k < 8; k++) { const sx = 1800 + (k % 4) * 44 - camL, sy = 60 + Math.floor(k / 4) * 36; if (!vis(sx, 40)) continue; R(c, sx, sy, 40, 30, '#0c0e14'); R(c, sx + 2, sy + 2, 36, 26, ['#2a4a3a', '#3a3a4a', '#4a3a2a'][k % 3]); if (hash(Math.floor(t * 2) + k) > .2) { R(c, sx + 6 + Math.sin(t + k) * 8, sy + 14, 3, 8, '#1a1a1a'); txt(c, ['ORLA', 'CENTRO', 'PORTO', 'ITABUNA', 'PONTE', 'FEIRA', 'IATE', 'CASA'][k], sx + 20, sy + 24, '#5ae8f8', 5); } if (Math.sin(t * 3 + k) > .6) R(c, sx + 34, sy + 4, 2, 2, '#ff2a2a'); }
  }
  function labLights(g, s, t, camL) { for (let x = 0; x < LAB.W; x += 60) { const sx = x + 30 - camL; if (vis(sx, 80)) lightAdd(sx, 22, .35, 60); } const mx = LAB.MOTOR - camL; if (vis(mx, 200)) lightAdd(mx, 60, .6, 120); }
  registrar({ id: 86, key: 'laboratorio', nome: 'Laboratório secreto', lugar: 'Debaixo da fábrica: tanques, robôs e as cópias do motor', width: LAB.W * 2, draw: laboratorio, lights: labLights, amb: indoor(.4), noite: true, plat: K.PLAT.metal,
    interact: [['barrel', 700], ['barrel', 730], ['crate', 2700], ['crate', 2728, 1], ['barrel', 3400]] }, [[600, 384, 130], [780, 330, 120], [2700, 384, 130], [2880, 330, 120], [3060, 276, 110]]);

  /* =====================================================================
     87 · TORRE CACAU DOURADO (o topo do prédio na tempestade, heliponto)
     ===================================================================== */
  const TOR = { W: 1800, HELI: 1500 };
  let torMid = null;
  function buildTor() { const W = TOR.W, [cv, c] = mk(W, LH);
    // antenas, caixas d'água, o letreiro gigante (de costas) e o heliponto
    for (let k = 0; k < 6; k++) { const x = 60 + k * 300; R(c, x, 90, 3, 114, '#4a4e54'); for (let q = 0; q < 6; q++) R(c, x - 8 + q, 96 + q * 16, 19 - q * 2, 1, '#4a4e54'); }
    { const x = 400; R(c, x, 60, 500, 70, '#1a1c22'); for (let k = 0; k < 10; k++) R(c, x + 10 + k * 50, 66, 40, 58, '#24272e'); for (let k = 0; k < 500; k += 10) R(c, x + k, 128, 2, 76, '#2a2e34'); txt(c, 'O D A R U O D   U A C A C', x + 250, 95, '#3a3a40', 12); }
    { const x = TOR.HELI; ell(c, x, 204, 120, 10, '#2a2e34'); ell(c, x, 203, 110, 8, '#3a3e44'); ell(c, x, 203, 60, 5, '#e8c24c'); ell(c, x, 203, 56, 4, '#3a3e44'); txt(c, 'H', x, 203, '#e8c24c', 9); }
    for (let y = 204; y < LH; y++) R(c, 0, y, W, 1, css(mixq([.26, .27, .3], [.12, .12, .14], (y - 204) / 66))); for (let x = 0; x < W; x += 40) R(c, x, 204, 1, 66, 'rgba(0,0,0,.25)');
    for (let x = 0; x < W; x += 12) R(c, x, 186, 2, 18, '#5a5e64'); R(c, 0, 184, W, 3, '#7a7e84');
    return cv; }
  function torre(c, s, t, camL) {
    if (!torMid) torMid = buildTor();
    for (let y = 0; y < LH; y++) R(c, 0, y, LW, 1, css(mixq([.04, .05, .1], [.12, .1, .16], y / LH)));
    K.nuvens(c, s, t, camL, 9, 4, '#2a2e3a');
    // a cidade lá embaixo: alegre, cheia de luzes, como se nada estivesse acontecendo
    for (let i = 0; i < 90; i++) { const x = ((i * 11 - camL * .05) % 990 + 990) % 990 - 20, h = 8 + hash(i) * 40; R(c, x, 200 - h, 8, h, '#0c0e16'); for (let k = 0; k < h / 6; k++) if (hash(i * 7 + k + Math.floor(t * .5)) > .5) R(c, x + 2 + (k % 2) * 3, 202 - h + k * 6, 2, 2, pick(['#ffd27a', '#ff8ac8', '#8ad8ff'], i + k)); }
    const fl = K.relampago(c, t, .7);
    c.drawImage(torMid, camL, 0, LW, LH, 0, 0, LW, LH);
    if (fl > 0) { c.fillStyle = `rgba(220,230,255,${fl * .3})`; c.fillRect(0, 0, LW, LH); }
    // luz da antena piscando e o vento levando a chuva de lado
    for (let k = 0; k < 6; k++) { const sx = 61 + k * 300 - camL; if (vis(sx) && Math.sin(t * 2 + k) > .2) R(c, sx - 1, 86, 4, 4, '#ff2a2a'); }
    K.chuva(c, t, 1.4, 'rgba(170,190,230,.5)');
  }
  registrar({ id: 87, key: 'torre-cacau-dourado', nome: 'Torre Cacau Dourado', lugar: 'O topo do prédio da Firma, na tempestade', width: TOR.W * 2, draw: torre, lights: (g, s, t, camL) => {}, noite: true, amb: indoor(.3), plat: K.PLAT.metal,
    interact: [['barrel', 600], ['crate', 1200], ['crate', 1228, 1]] }, [[700, 384, 130], [880, 330, 120], [1060, 276, 110]]);

  /* =====================================================================
     88 · CEMITÉRIO DA VITÓRIA (no alto, de frente para o mar, na chuva)
     ===================================================================== */
  const CEM = { W: 1800, COVA: 900 };
  let cemMid = null;
  function buildCem() { const W = CEM.W, [cv, c] = mk(W, LH);
    for (let y = 204; y < LH; y++) R(c, 0, y, W, 1, css(mixq([.28, .34, .24], [.14, .16, .12], (y - 204) / 66))); for (let i = 0; i < W * 2; i++) R(c, hash(i) * W, 204 + hash(i + 1) * 66, 1, 2, pick(['#2f4a2a', '#3f5a34', '#24382a'], i));
    for (let k = 0; k < 40; k++) { const x = 20 + k * 45 + hash(k) * 10, h = 14 + hash(k + 1) * 22, kind = k % 4; if (Math.abs(x - CEM.COVA) < 70) continue;
      if (kind === 0) { R(c, x, 204 - h, 14, h, '#9a9890'); ell(c, x + 7, 204 - h, 7, 5, '#9a9890'); R(c, x + 6, 204 - h - 2, 2, 8, '#6a6860'); R(c, x + 3, 204 - h + 1, 8, 2, '#6a6860'); }
      else if (kind === 1) { R(c, x + 5, 204 - h - 8, 3, h + 8, '#5a5a56'); R(c, x, 204 - h - 2, 13, 3, '#5a5a56'); }
      else if (kind === 2) { R(c, x - 4, 196, 24, 8, '#8a8880'); R(c, x, 180, 16, 16, '#a8a49a'); ell(c, x + 8, 176, 6, 6, '#c8c4b8'); R(c, x + 2, 172, 4, 6, '#c8c4b8'); R(c, x + 10, 172, 4, 6, '#c8c4b8'); } // anjinho
      else { R(c, x, 204 - h, 20, h, '#c8c4b8'); R(c, x - 2, 204 - h - 4, 24, 4, '#a8a49a'); R(c, x + 6, 204 - h - 14, 8, 10, '#a8a49a'); R(c, x + 9, 204 - h - 20, 2, 8, '#6a6860'); } }
    // a cova aberta, a terra amontoada e o caixão
    { const x = CEM.COVA; R(c, x - 40, 214, 80, 14, '#2a1a10'); ell(c, x + 60, 214, 30, 10, '#5a3a20'); R(c, x - 30, 206, 60, 10, '#3a2414'); R(c, x - 30, 206, 60, 2, '#6a4428'); R(c, x - 26, 210, 52, 1, '#c8a020'); }
    R(c, 0, 150, W, 4, '#8a8880'); for (let x = 0; x < W; x += 8) R(c, x, 140, 2, 10, '#6a6860');
    return cv; }
  function cemiterio(c, s, t, camL) {
    if (!cemMid) cemMid = buildCem();
    for (let y = 0; y < 150; y++) R(c, 0, y, LW, 1, css(mixq([.32, .34, .38], [.46, .48, .5], y / 150)));
    K.nuvens(c, s, t, camL, 10, 0, '#5a5e66'); K.agua(c, s, t, camL, 120, 150, { top: [.3, .36, .4], bot: [.24, .3, .34], calmo: true });
    c.drawImage(cemMid, camL, 0, LW, LH, 0, 0, LW, LH);
    // árvore sem folhas, urubu no muro, velas apagando na chuva e a chuva
    { const sx = 300 - camL; if (vis(sx, 80)) { R(c, sx - 3, 120, 6, 84, '#2a2420'); for (let k = 0; k < 6; k++) limb(c, [[sx, 140 + k * 8], [sx + (k % 2 ? 40 : -40), 110 + k * 6], [sx + (k % 2 ? 50 : -50), 100 + k * 8]], 1, '#2a2420'); } }
    for (let i = 0; i < 6; i++) { const sx = 200 + i * 260 - camL; if (vis(sx)) { R(c, sx, 198, 2, 6, '#f2efe6'); if (Math.sin(t * 3 + i) > -.3) { R(c, sx, 195, 2, 3, '#ffd27a'); } } }
    K.chuva(c, t, 1, 'rgba(170,180,200,.5)');
    c.fillStyle = 'rgba(20,26,36,.18)'; c.fillRect(0, 0, LW, LH);
  }
  registrar({ id: 88, key: 'cemiterio-vitoria', nome: 'Cemitério da Vitória', lugar: 'No alto, de frente para o mar, numa tarde de chuva', width: CEM.W * 2, draw: cemiterio, lights: (g, s, t, camL) => {}, amb: indoor(.25), plat: K.PLAT.pedra,
    interact: [] }, []);

  /* =====================================================================
     89 · RODOVIA ITABUNA–ILHÉUS (a estrada do ônibus, de noite)
     ===================================================================== */
  const ROD2 = { W: 3000 };
  let estMid = null, estFar = null;
  function buildEstFar() { const T = 964, [cv, c] = mk(T, LH); for (let x = 0; x < T; x++) { const y = Math.round(110 + Math.sin(x / T * TAU * 2) * 18 + Math.sin(x / T * TAU * 6) * 6); R(c, x, y, 1, 180 - y, '#1c2a20'); } for (let i = 0; i < 50; i++) ell(c, hash(i) * T, 110 + hash(i + 1) * 40, 8 + hash(i + 2) * 8, 6, '#16241a'); return cv; }
  function buildEst() { const W = ROD2.W, [cv, c] = mk(W, LH);
    for (let i = 0; i < 60; i++) { const x = hash(i + 5) * W; K.cacaueiro ? null : 0; ell(c, x, 186, 14 + hash(i) * 10, 10, '#1a2a1c'); R(c, x - 1, 186, 3, 18, '#2a2018'); }
    for (let y = 196; y < 220; y++) R(c, 0, y, W, 1, '#2a2e24'); for (let x = 0; x < W; x += 140) { R(c, x, 180, 2, 20, '#e8e2d2'); R(c, x - 10, 176, 22, 6, '#2c6a3a'); px(c, 'BR-415', x + 1, 177, '#ffffff', { s: 1 }); }
    for (let y = 220; y < LH; y++) R(c, 0, y, W, 1, css(mixq([.2, .2, .22], [.1, .1, .12], (y - 220) / 50))); for (let x = 0; x < W; x += 30) R(c, x, 244, 16, 2, '#e8c24c'); R(c, 0, 222, W, 1, '#c8c8c4'); R(c, 0, 266, W, 1, '#c8c8c4');
    for (let x = 0; x < W; x += 260) { R(c, x + 100, 140, 3, 60, '#5a5a56'); R(c, x + 92, 140, 18, 2, '#5a5a56'); } // postes de luz (o trabalho do pai)
    for (let x = 0; x < W - 260; x += 260) for (let px2 = 0; px2 < 260; px2 += 2) R(c, x + 103 + px2, 142 + Math.round(Math.sin(px2 / 260 * Math.PI) * 10), 2, 1, '#3a3a36');
    return cv; }
  function estrada(c, s, t, camL) {
    if (!estMid) { estMid = buildEst(); estFar = buildEstFar(); }
    sky(c, s, t, camL); tile(c, estFar, camL * .15);
    c.drawImage(estMid, camL, 0, LW, LH, 0, 0, LW, LH);
    // os postes acesos piscando (um deles apaga quando o ônibus passa) e vagalumes na beira da estrada
    for (let x = 0; x < ROD2.W; x += 260) { const sx = x + 100 - camL; if (vis(sx, 20)) { const on = !(x === 1040 && Math.sin(t * 9) > 0); R(c, sx - 8, 138, 6, 3, on ? '#fff2b0' : '#4a4a40'); } }
    for (let k = 0; k < 24; k++) { const x = hash(k + 30) * LW + Math.sin(t + k) * 8, y = 170 + hash(k + 31) * 40; if (Math.sin(t * 3 + k * 2) > .4) R(c, x, y, 1, 1, '#d8ff8a'); }
  }
  function estradaLights(g, s, t, camL) { const a = night(s); if (a < .05) return; for (let x = 0; x < ROD2.W; x += 260) { const sx = x + 95 - camL; if (vis(sx, 100)) lampGlow(g, sx, 140, a); } }
  registrar({ id: 89, key: 'rodovia-415', nome: 'Rodovia Itabuna–Ilhéus', lugar: 'A BR-415 de noite, entre as roças de cacau', width: ROD2.W * 2, draw: estrada, lights: estradaLights, plat: K.PLAT.metal, interact: [] }, []);

  CAMS?.configurar?.(76, { fg: 'natureza' }); CAMS?.configurar?.(77, { fg: 'natureza' }); CAMS?.configurar?.(78, { fg: 'natureza' }); CAMS?.configurar?.(80, { fg: 'natureza' }); CAMS?.configurar?.(81, { fg: 'cidade' }); CAMS?.configurar?.(83, { fg: 'cidade' });
  try { window.Shader?.calor?.(81, .4); window.Shader?.calor?.(80, .3); } catch (e) {}
  // nomes para os roteiros
  try { window.Roteiro?.estender?.({ cenarios: { casa_roca: 63, rodoviaria_itabuna: 64, rodoviaria_ilheus: 65, praia_cristo: 66, ponte: 67, bar_vesubio: 68, rua_jorge_amado: 69, mercado: 70, porto: 71, armazem: 72, farol: 73, milionarios: 74, olivenca: 75, lagoa: 76, rio: 77, mangue: 78, cabruca: 79, vila: 80, aeroporto: 81, cassino: 82, palacio: 83, iate: 84, fabrica: 85, laboratorio: 86, torre: 87, cemiterio: 88, rodovia: 89 } }); } catch (e) {}
  window.IlheusLugaresB = Object.freeze({ LAG, RIO, MAN, CAB, VIL, AER, CAS, PAL, IAT, FAB, LAB, TOR, CEM, ROD2, cacauzinho, outdoor, drone, mascote, camera, suv });
})();
