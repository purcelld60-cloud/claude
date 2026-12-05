/* Capítulo 3 · Ilhéus — mais camadas, móveis e textura nos cenários que estavam simples.
   Roda depois do desenho de cada cenário (gancho window.IlheusDecor, chamado pelo registrar de lugares-a/b).
   Tudo em pixel no buffer baixo (482x270, chão onde o povo pisa ~ y 219):
   - "meio": móveis, objetos e textura no chão e nas paredes;
   - "frente": uma faixa de primeiro plano com paralaxe maior (capim, pedra, frade, grade) embaixo dos pés. */
(() => {
  'use strict';
  if (window.IlheusDecor || !window.CampanhaCenarios?.arte || !window.IlheusLugaresA) return;
  const A = window.CampanhaCenarios.arte, K = window.IlheusLugaresA.K;
  const { R, hash, vis, limb, pick, night, shadeHex } = A;
  const LW = 482, CH = 219;
  const larg = (id) => (window.CampanhaCenarios.largura?.(id) || 2400) / 2;
  const ell = (c, x, y, rx, ry, col) => { c.fillStyle = col; c.beginPath(); const X0 = Math.round(x), Y0 = Math.round(y); for (let j = -Math.ceil(ry); j < ry; j++) { const v = (j + .5) / ry; if (v * v > 1) continue; const hw = Math.round(rx * Math.sqrt(1 - v * v)); if (hw > 0) c.rect(X0 - hw, Y0 + j, hw * 2, 1); } c.fill(); };
  const txt = (c, s, x, y, col, size = 6) => { c.font = `${size}px Pixel, monospace`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, Math.round(x), Math.round(y)); };
  // percorre posições do mundo de "passo" em "passo" e chama f só para o que aparece na tela
  const cada = (camL, W, passo, ini, f, par = 1, m = 40) => { for (let wx = ini, i = 0; wx < W * par + 200; wx += passo, i++) { const sx = wx - camL * par; if (sx > -m && sx < LW + m) f(sx, i, wx); } };

  /* ---------- peças ---------- */
  const P = {
    tufo(c, x, y, cor = '#3f8045', claro = '#68ad58', h = 6) { for (let k = 0; k < 5; k++) limb(c, [[x + k * 2, y], [x + k * 2 + (k - 2), y - h + Math.abs(k - 2)]], 1, k % 2 ? cor : claro); },
    pedra(c, x, y, w, cor = '#7a7a72') { ell(c, x, y - w * .3, w * .6, w * .35, shadeHex(cor, .7)); ell(c, x - 1, y - w * .35, w * .55, w * .3, cor); R(c, x - w * .3, y - w * .55, w * .3, 1, shadeHex(cor, 1.3)); },
    flor(c, x, y, cor) { R(c, x, y - 4, 1, 4, '#3f8045'); R(c, x - 1, y - 6, 3, 2, cor); R(c, x, y - 7, 1, 1, cor); R(c, x, y - 6, 1, 1, '#ffe24a'); },
    vaso(c, x, y, cor = '#a8502a') { R(c, x - 5, y - 9, 10, 9, cor); R(c, x - 6, y - 10, 12, 2, shadeHex(cor, 1.2)); R(c, x - 5, y - 2, 10, 2, shadeHex(cor, .7)); for (let k = 0; k < 7; k++) limb(c, [[x, y - 10], [x + (k - 3) * 3, y - 20 + Math.abs(k - 3) * 2]], 1, k % 2 ? '#2e6a2a' : '#4a8a3a'); },
    lixeira(c, x, y, cor = '#3c8a3a') { R(c, x - 4, y - 12, 8, 12, cor); R(c, x - 5, y - 13, 10, 2, shadeHex(cor, 1.25)); for (let k = 0; k < 3; k++) R(c, x - 3 + k * 3, y - 10, 1, 8, shadeHex(cor, .75)); },
    cartaz(c, x, y, w, h, seed, moldura = '#2a2a2e') { R(c, x - 1, y - 1, w + 2, h + 2, moldura); const cor = pick(['#c43c3a', '#2c6ab8', '#e8b030', '#3c8a3a', '#7a3a8a', '#e8833a'], seed); R(c, x, y, w, h, '#f2efe6'); R(c, x, y, w, h * .45, cor); R(c, x + 2, y + h * .55, w - 4, 1, '#6a6a6a'); R(c, x + 2, y + h * .7, w - 8, 1, '#6a6a6a'); if (seed % 2) ell(c, x + w / 2, y + h * .25, w * .18, h * .14, '#ffe9b0'); else R(c, x + w * .3, y + 2, w * .4, h * .3, shadeHex(cor, 1.3)); },
    poste(c, x, gy, cor = '#3a3e44', luz = 0) { R(c, x, gy - 46, 2, 46, cor); R(c, x - 1, gy - 2, 4, 2, cor); R(c, x - 5, gy - 48, 12, 3, cor); R(c, x - 3, gy - 45, 8, 2, luz ? '#fff2b0' : '#c8c8b0'); },
    cadeira(c, x, y, cor = '#5a7a9a') { R(c, x, y - 6, 8, 2, cor); R(c, x + 6, y - 13, 2, 9, cor); R(c, x, y - 4, 1, 4, '#3a3a3e'); R(c, x + 7, y - 4, 1, 4, '#3a3a3e'); },
    caixa(c, x, y, w = 12, h = 10, cor = '#a8784a') { R(c, x, y - h, w, h, shadeHex(cor, .7)); R(c, x + 1, y - h + 1, w - 2, h - 2, cor); R(c, x + 1, y - h + 1, w - 2, 1, shadeHex(cor, 1.25)); R(c, x + w / 2 - 1, y - h, 2, h, shadeHex(cor, .8)); },
    tambor(c, x, y, cor = '#2c5a8a') { R(c, x, y - 14, 10, 14, cor); R(c, x, y - 14, 10, 2, shadeHex(cor, 1.3)); R(c, x, y - 9, 10, 1, shadeHex(cor, .7)); R(c, x, y - 4, 10, 1, shadeHex(cor, .7)); R(c, x + 2, y - 13, 1, 12, 'rgba(255,255,255,.2)'); },
    cone(c, x, y) { R(c, x - 1, y - 9, 3, 2, '#e8833a'); R(c, x - 2, y - 7, 5, 2, '#f2efe6'); R(c, x - 3, y - 5, 7, 3, '#e8833a'); R(c, x - 4, y - 2, 9, 2, '#3a3a3e'); },
    arvore(c, x, y, h, cor = '#3f8045', esc = '#2a5f36', claro = '#68ad58', seed = 0) { R(c, x - 2, y - h, 4, h, '#5a3a20'); R(c, x - 2, y - h, 1, h, '#7a5a3a'); const r = h * .45; ell(c, x, y - h - r * .3, r * 1.2, r, esc); ell(c, x - 2, y - h - r * .45, r * 1.05, r * .85, cor); for (let k = 0; k < 14; k++) R(c, x - r + hash(seed + k) * r * 2, y - h - r * 1.1 + hash(seed + k + 9) * r, 2, 1, claro); },
    guardasol(c, x, y, cor) { R(c, x, y - 22, 1, 22, '#e8e2d2'); for (let k = -11; k <= 11; k++) { const h = 4 - Math.abs(k) / 3.5; R(c, x + k, y - 24 - h + 2, 1, h + 1, Math.floor((k + 11) / 4) % 2 ? cor : '#f2efe6'); } },
    espreguicadeira(c, x, y, cor = '#f2efe6') { R(c, x, y - 4, 18, 2, cor); limb(c, [[x + 14, y - 4], [x + 20, y - 10]], 2, cor); R(c, x + 1, y - 2, 1, 2, '#8a8a8a'); R(c, x + 16, y - 2, 1, 2, '#8a8a8a'); R(c, x + 2, y - 5, 10, 1, '#5ac8e8'); },
    garca(c, x, y, t, i) { const b = Math.sin(t * 2 + i) > .7 ? 1 : 0; R(c, x, y - 10, 1, 6, '#2a2a2a'); R(c, x - 2, y - 14, 6, 5, '#f2f2ee'); R(c, x + 3, y - 20 + b, 1, 7, '#f2f2ee'); R(c, x + 3, y - 21 + b, 3, 2, '#f2f2ee'); R(c, x + 6, y - 21 + b, 3, 1, '#e8b030'); },
    caranguejo(c, x, y, t, i) { const dx = Math.sin(t * 1.5 + i) * 6; R(c, x + dx - 3, y - 3, 6, 3, '#c84a2a'); R(c, x + dx - 5, y - 4, 2, 2, '#c84a2a'); R(c, x + dx + 3, y - 4, 2, 2, '#c84a2a'); R(c, x + dx - 2, y - 5, 1, 1, '#1a1a1a'); R(c, x + dx + 1, y - 5, 1, 1, '#1a1a1a'); },
    lapide(c, x, y, tipo, seed) { const cor = pick(['#a8a8a0', '#c8c8c0', '#8a8a84'], seed); if (tipo === 0) { R(c, x, y - 14, 10, 14, cor); R(c, x + 1, y - 16, 8, 2, cor); R(c, x + 2, y - 17, 6, 1, cor); R(c, x + 3, y - 12, 4, 1, shadeHex(cor, .7)); R(c, x + 3, y - 9, 4, 1, shadeHex(cor, .7)); } else if (tipo === 1) { R(c, x + 4, y - 20, 2, 20, cor); R(c, x, y - 16, 10, 2, cor); } else { R(c, x - 2, y - 6, 16, 6, cor); R(c, x - 2, y - 6, 16, 1, shadeHex(cor, 1.2)); R(c, x + 3, y - 18, 6, 12, cor); R(c, x + 2, y - 20, 8, 3, cor); } R(c, x - 2, y, 14, 1, 'rgba(0,0,0,.25)'); }
  };

  /* ---------- faixa da frente (paralaxe 1.3) ---------- */
  /* ---------- VIDA: gente passando (turistas, trabalhadores, vendedores), ondas, outdoors que trocam, postes acesos,
     lixeiras e pombos que reagem ao Da Roça. Roda em todo cenário aberto, logo antes da faixa da frente. ---------- */
  let curId = 0, curS = null; const reacao = new Map(), aguaY = {};
  const RUA = new Set([60, 61, 64, 65, 66, 67, 69, 70, 71, 73, 74, 75, 80, 81, 89]), NATUREZA = new Set([62, 76, 77, 78, 79]), SOMBRIO = new Set([85, 87, 88]);
  const heroi = () => (window.Ilheus?.heroiX?.() || -9999) / 2;
  const PELE = ['#f2c8a0', '#d8a070', '#a8683a', '#7a4a2a', '#5a341c'], CAMISA = ['#ff5a8a', '#3ac8e8', '#ffd23a', '#5ad86a', '#ff8a3a', '#a86ae8', '#f2f2ee', '#e8433a'];
  function passante(c, x, y, tipo, seed, t, dir, parado) { // ~22 px de altura, pernas em 4 quadros, braços balançando
    const f = parado ? 0 : Math.floor(t * 8 + seed) % 4, pa = [0, 1, 0, -1][f], pele = pick(PELE, seed), cam = pick(CAMISA, seed + 3), calca = tipo === 'turista' ? pick(['#e8d8a8', '#3a6ab8', '#f2f2ee'], seed) : tipo === 'trab' ? '#3a4a6a' : '#5a4a3a';
    const b = parado ? 0 : Math.abs(pa) ? 0 : 1; R(c, x - 5, y, 11, 2, 'rgba(0,0,0,.2)');
    R(c, x - 3 + pa, y - 7, 2, 7, calca); R(c, x + 1 - pa, y - 7, 2, 7, shadeHex(calca, .8)); R(c, x - 3 + pa, y - 1, 3, 1, '#2a2a2a'); R(c, x + 1 - pa, y - 1, 3, 1, '#2a2a2a');
    if (tipo === 'turista') { R(c, x - 3, y - 9, 6, 3, calca); }
    R(c, x - 4, y - 15 - b, 8, 8, cam); R(c, x - 4, y - 15 - b, 8, 1, shadeHex(cam, 1.25)); R(c, x + (dir > 0 ? -4 : 3), y - 14 - b, 1, 7, shadeHex(cam, .75));
    const br = parado ? (Math.floor(t * 4) % 2 ? -3 : 0) : pa * 2; R(c, x - 5, y - 14 - b + Math.max(0, -br), 2, 6, pele); R(c, x + 4, y - 14 - b + Math.max(0, br), 2, 6, pele); if (parado) R(c, x + 4, y - 19, 2, 5, pele); // acenando
    R(c, x - 3, y - 21 - b, 6, 6, pele); R(c, x + (dir > 0 ? 1 : -2), y - 19 - b, 1, 1, '#1a1a1a'); R(c, x - 3, y - 22 - b, 6, 2, pick(['#2a1a10', '#5a3a1a', '#e8c24c', '#1a1a1a'], seed + 1));
    if (tipo === 'turista') { R(c, x - 5, y - 23 - b, 10, 2, pick(['#f2e2a8', '#ff8ac8', '#3ac8e8'], seed)); R(c, x - 3, y - 25 - b, 6, 2, pick(['#f2e2a8', '#ff8ac8', '#3ac8e8'], seed)); R(c, x + dir * 3, y - 13 - b, 3, 3, '#2a2a2e'); R(c, x + dir * 3 + 1, y - 12 - b, 1, 1, '#8ac8ff'); }
    else if (tipo === 'trab') { R(c, x - 4, y - 24 - b, 8, 3, '#ff8a1a'); R(c, x - 5, y - 22 - b, 10, 1, '#ff8a1a'); R(c, x - 4, y - 12 - b, 8, 1, '#e8ff3a'); if (seed % 2) { R(c, x + dir * 6, y - 14 - b, 1, 14, '#8a6a3a'); R(c, x + dir * 6 - 2, y - 2, 5, 2, '#9aa0a6'); } else { R(c, x - 6 + dir * 5, y - 18 - b, 12, 4, '#a8784a'); R(c, x - 6 + dir * 5, y - 18 - b, 12, 1, '#c8986a'); } }
    else { R(c, x - 7, y - 26 - b, 14, 3, '#a8784a'); for (let q = 0; q < 4; q++) R(c, x - 6 + q * 3, y - 28 - b, 2, 2, pick(['#e8b030', '#ff6a3a', '#f2efe6'], q + seed)); if (seed % 3 === 0) { R(c, x - dir * 14 - 6, y - 10, 12, 8, '#3ac8e8'); R(c, x - dir * 14 - 6, y - 10, 12, 2, '#f2f2ee'); R(c, x - dir * 14 - 5, y - 2, 2, 2, '#2a2a2a'); R(c, x - dir * 14 + 3, y - 2, 2, 2, '#2a2a2a'); } } }
  function acharAgua(c, id) { // procura uma faixa de água (azul) no cenário já desenhado, uma vez por cenário
    if (aguaY[id] !== undefined) return aguaY[id]; let y0 = null;
    try { const d = c.getImageData(0, 130, LW, 80).data, cont = new Array(80).fill(0); for (let y = 0; y < 80; y++) for (let x = 4; x < LW; x += 12) { const i = (y * LW + x) * 4, r = d[i], g = d[i + 1], b = d[i + 2]; if (b > r + 35 && b > g - 10 && b > 90 && r < 95 && r + g + b < 430) cont[y]++; }
      let melhor = 0; for (let y = 0; y < 80; y++) if (cont[y] > 22 && cont[y] >= melhor * .9) { if (y0 === null) y0 = y; melhor = Math.max(melhor, cont[y]); } if (y0 !== null) { let y1 = y0; while (y1 < 79 && cont[y1 + 1] > 22) y1++; aguaY[id] = [130 + y0, 130 + y1]; return aguaY[id]; } } catch (e) {}
    aguaY[id] = null; return null; }
  function ondas(c, t, camL, faixa) { const [y0, y1] = faixa, n = night(curS || {});
    for (let y = y0 + 2; y < y1; y += 5) { const k = (y - y0) / Math.max(1, y1 - y0), passo = 18 + Math.round(k * 22), vel = 6 + k * 10, off = ((t * vel + camL * (.3 + k * .6)) % passo + passo) % passo;
      for (let x = -passo + off + ((y * 7) % passo); x < LW; x += passo) { const w = 3 + Math.round(k * 5), sob = Math.sin(t * 2 + x * .05 + y) > .2 ? 0 : 1; R(c, x, y - sob, w, 1, n > .4 ? 'rgba(160,190,255,.35)' : 'rgba(255,255,255,.55)'); R(c, x + 1, y + 1 - sob, w - 2, 1, 'rgba(255,255,255,.2)'); } }
    for (let k = 0; k < 14; k++) { const x = (hash(k * 3 + Math.floor(t * 1.5)) * LW) | 0, y = y0 + 2 + ((hash(k * 7 + Math.floor(t * 1.5)) * (y1 - y0 - 2)) | 0); if (Math.sin(t * 9 + k) > .5) { R(c, x, y, 1, 1, '#ffffff'); R(c, x - 1, y, 3, 1, 'rgba(255,255,255,.5)'); } } }
  function outdoor(c, sx, t, i) { const ads = [['CACAU', '#c43c3a', '#ffe24a'], ['ACARAJE', '#ff8a1a', '#fff6dc'], ['PRAIA', '#3ac8e8', '#ffffff'], ['SORRIA', '#e8b030', '#3a1a0a'], ['FORRO', '#a86ae8', '#ffe24a']];
    const ciclo = 5, fase = (t + i * 1.7) % ciclo, a = Math.floor((t + i * 1.7) / ciclo) + i, virando = fase > ciclo - .5, ad = ads[a % ads.length], nx = ads[(a + 1) % ads.length];
    R(c, sx + 22, 150, 3, 64, '#4a4e54'); R(c, sx + 18, 212, 11, 2, '#3a3e44'); R(c, sx - 2, 118, 52, 34, '#2a2a2e');
    for (let q = 0; q < 8; q++) { const cur = virando && q < Math.floor((fase - (ciclo - .5)) / .5 * 8) ? nx : ad; R(c, sx + q * 6, 120, 6, 30, cur[1]); R(c, sx + q * 6, 120, 1, 30, shadeHex(cur[1], .75)); }
    if (!virando) txt(c, ad[0], sx + 24, 135, ad[2], 7); const n = night(curS || {}); if (n > .3) for (let q = 0; q < 3; q++) { R(c, sx + 6 + q * 16, 116, 4, 2, '#fff2b0'); c.fillStyle = 'rgba(255,240,170,.12)'; c.fillRect(sx + 4 + q * 16, 118, 8, 32); } }
  const PRAIA = new Set([60, 66, 74, 75, 80]), RUAS = new Set([61, 64, 65, 67, 69, 70, 71, 81, 89]);
  function carro(c, x, y, cor, dir, t, i) { const b = Math.floor(t * 10 + i) % 2; R(c, x - 14, y, 28, 2, 'rgba(0,0,0,.25)'); R(c, x - 13, y - 8, 26, 7, cor); R(c, x - 13, y - 8, 26, 1, shadeHex(cor, 1.3)); R(c, x - 7 + dir * 1, y - 13, 15, 5, cor); R(c, x - 6 + dir, y - 12, 6, 3, '#9fd0e8'); R(c, x + 1 + dir, y - 12, 6, 3, '#9fd0e8');
    for (const wx of [-8, 7]) { R(c, x + wx - 3, y - 3, 6, 4, '#1c1c1c'); R(c, x + wx - 1, y - 2 + b, 2, 1, '#8a8e94'); } R(c, x + dir * 12, y - 6, 2, 2, '#fff2b0'); R(c, x - dir * 13, y - 6, 1, 2, '#e8433a'); }
  function onibus(c, x, y, aberto, t) { R(c, x - 40, y, 80, 2, 'rgba(0,0,0,.25)'); R(c, x - 39, y - 26, 78, 24, '#3c8a5a'); R(c, x - 39, y - 26, 78, 2, '#5ab07a'); R(c, x - 39, y - 10, 78, 3, '#ffd23a');
    for (let q = 0; q < 6; q++) { R(c, x - 34 + q * 11, y - 22, 9, 8, '#9fd0e8'); R(c, x - 34 + q * 11, y - 22, 9, 1, '#d8f0ff'); if ((q + Math.floor(t)) % 3 === 0) R(c, x - 31 + q * 11, y - 19, 3, 4, pick(PELE, q)); }
    R(c, x + 30, y - 23, 7, 21, aberto ? '#1c2a30' : '#9fd0e8'); R(c, x + 30, y - 23, 1, 21, '#2a5a3a'); for (const wx of [-26, 24]) { R(c, x + wx - 5, y - 5, 10, 6, '#1c1c1c'); R(c, x + wx - 2, y - 3, 4, 2, '#8a8e94'); } R(c, x + 37, y - 24, 2, 4, '#1c1c1c'); R(c, x - 36, y - 30, 30, 4, '#1c1c1c'); txt(c, 'ILHEUS', x - 21, y - 28, '#ffd23a', 4); }
  function ceu(c, t, camL, n) { // céu mais vivo: cirros finos, avião com rastro de tempos em tempos, helicóptero da Firma às vezes
    if (n < .6) for (let k = 0; k < 5; k++) { const x = ((hash(k * 9) * 900 - camL * .05 + t * 2) % 560 + 560) % 560 - 40, y = 18 + k * 9; for (let q = 0; q < 6; q++) R(c, x + q * 7, y + (q % 2), 6 - (q % 3), 1, 'rgba(255,255,255,.35)'); }
    const ciclo = 22, u = (t % ciclo) / ciclo; if (u < .55) { const k = u / .55, x = -30 + k * (LW + 60), y = 34 - k * 10; for (let q = 1; q < 40; q++) { c.fillStyle = `rgba(255,255,255,${.5 * (1 - q / 40)})`; c.fillRect(Math.round(x - q * 3), Math.round(y + q * .25), 3, 1); }
      R(c, x - 6, y, 12, 2, n > .5 ? '#c8c8d8' : '#f2f4f6'); R(c, x - 2, y - 1, 4, 1, '#f2f4f6'); R(c, x - 1, y + 2, 4, 1, '#c8ccd0'); R(c, x - 6, y - 2, 2, 2, '#3c6aa8'); if (Math.floor(t * 3) % 2) R(c, x + 1, y + 1, 1, 1, '#ff3a3a'); } }
  function barcos(c, t, camL, ag) { const [y0, y1] = ag, alt = y1 - y0; if (alt < 6) return;
    for (let k = 0; k < 3; k++) { const vel = 4 + k * 3, dir = k % 2 ? -1 : 1, base = hash(k * 31 + curId) * 900, x = ((base + dir * t * vel - camL * .35) % 620 + 620) % 620 - 70, y = y0 + 3 + Math.round(alt * (.25 + k * .25)), bal = Math.round(Math.sin(t * 2 + k) * 1);
      if (k === 0) { R(c, x - 14, y + bal, 28, 4, '#f6f6f0'); R(c, x - 12, y + 4 + bal, 24, 1, '#2a3a5a'); R(c, x - 8, y - 4 + bal, 16, 4, '#f2f2ee'); R(c, x - 6, y - 3 + bal, 10, 2, '#2a4a6a'); R(c, x - 4, y - 7 + bal, 6, 3, '#e8e8e0'); R(c, x - dir * 16, y + 3 + bal, 6, 1, 'rgba(255,255,255,.6)'); }
      else if (k === 1) { R(c, x - 6, y + 2 + bal, 12, 3, '#a8643a'); R(c, x, y - 12 + bal, 1, 14, '#5a3820'); for (let q = 0; q < 10; q++) R(c, x + 1, y - 11 + q + bal, Math.max(1, 8 - q * .7), 1, '#f6f6f0'); }
      else { R(c, x - 8, y + 1 + bal, 16, 3, '#c43c3a'); R(c, x - 4, y - 3 + bal, 6, 4, '#f2f2ee'); R(c, x + 4, y - 6 + bal, 1, 7, '#5a3820'); } } }
  function praia(c, t, camL, W) { // guarda-sóis, gente tomando sol e o ambulante do picolé andando
    cada(camL, W, 70, 20, (sx, i) => { const cor = pick(['#ff4a6a', '#3ac8e8', '#ffd23a', '#5ad86a', '#ff8a3a'], i); R(c, sx, 194, 1, 18, '#f2efe6'); for (let q = 0; q < 7; q++) R(c, sx - 10 + q * 3, 192 - (q < 3 ? q : 6 - q) - 1, 3, 3 + (q < 3 ? q : 6 - q), q % 2 ? cor : '#f6f6f0'); R(c, sx - 10, 196, 21, 1, shadeHex(cor, .7));
      if (i % 2) { R(c, sx + 4, 209, 14, 3, pick(['#3a6ab8', '#ff6ab8', '#f2e2a8'], i)); R(c, sx + 5, 207, 10, 2, pick(PELE, i)); R(c, sx + 15, 206, 3, 3, pick(PELE, i)); } }, 1, 20);
    for (let k = 0; k < 2; k++) { const W2 = W, wx = ((hash(k + 77) * W2 + (k ? -1 : 1) * t * 12) % W2 + W2) % W2, sx = wx - camL; if (!vis(sx, 20)) continue; passante(c, sx, 213, 'vend', 3 + k * 3, t, k ? -1 : 1, false);
      R(c, sx + (k ? 8 : -20), 200, 12, 10, '#f2f2ee'); R(c, sx + (k ? 8 : -20), 200, 12, 3, '#3ac8e8'); txt(c, 'PICOLE', sx + (k ? 14 : -14), 206, '#c43c3a', 4); } }
  function transito(c, t, camL, W, hx) { // carros na pista de trás e o ônibus que para, espera o povo entrar e sai
    for (let k = 0; k < 4; k++) { const dir = k % 2 ? -1 : 1, vel = 40 + k * 9, wx = ((hash(k * 5 + curId) * W + dir * t * vel) % W + W) % W, sx = wx - camL; if (vis(sx, 20)) carro(c, sx, 205 - (k % 2), pick(['#e8433a', '#3c6ab8', '#f2f2ee', '#ffd23a', '#2a2a2a', '#5ad86a'], k + curId), dir, t, k); }
    const ponto = Math.min(W - 120, 640), ciclo = 18, u = t % ciclo; let bx, aberto = false, sobem = -1;
    if (u < 4) bx = ponto - 260 + 260 * (1 - Math.pow(1 - u / 4, 2)); else if (u < 11) { bx = ponto; aberto = u > 4.6 && u < 10.4; sobem = (u - 4.6) / 5.8; } else bx = ponto + Math.pow((u - 11) / 7, 2) * 500;
    const sx = ponto - camL; if (vis(sx, 40)) { R(c, sx + 46, 176, 2, 36, '#3a3e44'); R(c, sx + 42, 172, 10, 6, '#2c6ab8'); txt(c, 'BUS', sx + 47, 175, '#ffffff', 4); }
    const bsx = bx - camL; window.__c3Onibus = { id: curId, x: bx * 2, t: performance.now() }; if (vis(bsx, 50)) onibus(c, bsx, 207, aberto, t);
    if (sobem >= 0 && sobem < 1) for (let q = 0; q < 3; q++) { const k = Math.min(1, Math.max(0, sobem * 3 - q)); if (k >= 1) continue; const px = ponto + 70 + q * 12 - k * (36 + q * 12), psx = px - camL; if (vis(psx, 10)) passante(c, psx, 212, ['turista', 'trab', 'vend'][q], q + 11, t, -1, false); }
    else if (u > 11 || u < 4) for (let q = 0; q < 3; q++) { const psx = ponto + 70 + q * 12 - camL; if (vis(psx, 10)) passante(c, psx, 212, ['turista', 'trab', 'vend'][q], q + 11, t, -1, true); } }
  function fotos(c, t, camL, W) { // turistas parados tirando foto (o flash pisca)
    cada(camL, W, 480, 260, (sx, i) => { passante(c, sx, 212, 'turista', i * 3 + 1, t, i % 2 ? 1 : -1, false && 0); const d = i % 2 ? 1 : -1; R(c, sx + d * 5, 196, 4, 3, '#2a2a2e'); R(c, sx + d * 5 + 1, 197, 2, 1, '#8ac8ff');
      if ((t + i) % 3 < .12) { c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(sx + d * 8 - 3, 193, 7, 8); R(c, sx + d * 8 - 6, 197, 13, 1, '#ffffff'); } }, 1, 20); }
  function vida(c, t, camL, W) {
    const id = curId, s = curS || {}, n = night(s), hx = heroi(), agora = performance.now() / 1000;
    if (!RUA.has(id) && !NATUREZA.has(id) && !SOMBRIO.has(id)) return;
    // ondas e brilho na água (onde o cenário tem mar, rio ou lagoa)
    const ag = acharAgua(c, id); window.__c3Agua = ag && ag[1] - ag[0] > 4 ? { id, y: ag } : null; if (ag && ag[1] - ag[0] > 4) ondas(c, t, camL, ag);
    // pássaros no céu (fogem rápido quando o herói pula perto? não: só voam) e borboletas na natureza
    for (let k = 0; k < 4; k++) { const x = ((t * (14 + k * 3) + k * 140 - camL * .2) % (LW + 60) + LW + 60) % (LW + 60) - 30, y = 40 + k * 14 + Math.sin(t + k) * 4, f = Math.floor(t * 6 + k) % 2; R(c, x - 3, y - f, 3, 1, n > .5 ? '#c8c8d8' : '#2a2a2a'); R(c, x + 1, y - f, 3, 1, n > .5 ? '#c8c8d8' : '#2a2a2a'); R(c, x, y, 1, 1, n > .5 ? '#c8c8d8' : '#2a2a2a'); }
    if (NATUREZA.has(id) && n < .5) for (let k = 0; k < 6; k++) { const x = ((hash(k + id) * W + Math.sin(t * .7 + k) * 40) - camL), y = 180 + Math.sin(t * 1.3 + k * 2) * 14, f = Math.floor(t * 10 + k) % 2; if (vis(x, 4)) { R(c, x - 2, y, 2, 2 - f, pick(['#ff6ab8', '#ffe24a', '#5ae8f8'], k)); R(c, x + 1, y, 2, 2 - f, pick(['#ff6ab8', '#ffe24a', '#5ae8f8'], k)); R(c, x, y, 1, 2, '#2a2a2a'); } }
    if (NATUREZA.has(id) && n > .4) for (let k = 0; k < 18; k++) { const x = hash(k + id * 3) * LW + Math.sin(t + k) * 10, y = 150 + hash(k * 5) * 60 + Math.cos(t * 1.3 + k) * 6; if (Math.sin(t * 3 + k * 2) > 0) R(c, x, y, 1, 1, '#d8ff6a'); }
    if (!SOMBRIO.has(id)) ceu(c, t, camL, n);
    if (ag && ag[1] - ag[0] > 6 && !SOMBRIO.has(id)) barcos(c, t, camL, ag);
    if (!RUA.has(id)) return;
    if (PRAIA.has(id)) praia(c, t, camL, W);
    if (RUAS.has(id)) transito(c, t, camL, W, hx);
    if (n < .6) fotos(c, t, camL, W);
    // outdoors que trocam de anúncio (as réguas viram uma a uma) e postes que acendem à noite com mariposas
    cada(camL, W, 640, 330, (sx, i) => outdoor(c, sx, t, i), .95, 60);
    cada(camL, W, 210, 95, (sx, i) => { R(c, sx, 168, 2, 46, '#3a3e44'); R(c, sx - 1, 212, 4, 2, '#3a3e44'); R(c, sx - 6, 166, 9, 2, '#3a3e44'); R(c, sx - 7, 168, 6, 2, n > .3 ? '#fff2b0' : '#c8c8b0');
      if (n > .3) { c.fillStyle = 'rgba(255,240,170,.10)'; for (let q = 0; q < 5; q++) c.fillRect(sx - 9 - q * 2, 170 + q * 9, 10 + q * 4, 9); for (let q = 0; q < 3; q++) R(c, sx - 4 + Math.round(Math.sin(t * 7 + q * 2) * 5), 172 + Math.round(Math.cos(t * 5 + q) * 4), 1, 1, '#f2efe6');
        // a poça de luz do poste no chão (degraus, mais forte no meio), tremendo de leve
        const fl = .9 + Math.sin(t * 13 + i) * .05; [[30, 213, .07], [46, 215, .07], [40, 217, .07], [26, 219, .06], [22, 214, .08], [30, 216, .08], [16, 216, .08]].forEach(([w, y, a]) => { c.fillStyle = `rgba(255,226,150,${a * fl * Math.min(1, (n - .3) * 3)})`; c.fillRect(sx - 4 - w / 2, y, w, 2); }); } });
    // lixeiras: o Da Roça passa correndo e ela balança, a tampa pula e cai um papel
    cada(camL, W, 260, 150, (sx, i, wx) => { let r = reacao.get(id * 1e5 + i); if (Math.abs(hx - wx) < 10) { if (!r || agora - r > 2.5) reacao.set(id * 1e5 + i, r = agora); } const k = r ? agora - r : 9, bal = k < .6 ? Math.round(Math.sin(k * 30) * 2 * (1 - k / .6)) : 0, cor = pick(['#3c8a3a', '#2c6ab8', '#e8833a'], i);
      R(c, sx - 4 + bal, 202, 8, 12, cor); for (let q = 0; q < 3; q++) R(c, sx - 3 + q * 3 + bal, 204, 1, 8, shadeHex(cor, .75)); const tampa = k < .5 ? -Math.round(Math.sin(k / .5 * Math.PI) * 6) : 0; R(c, sx - 5 + bal * 2, 200 + tampa, 10, 2, shadeHex(cor, 1.25));
      if (k < 1.6) { const u = k / 1.6; R(c, sx + 2 + u * 14, 198 - Math.sin(u * Math.PI) * 14 + u * 14, 3, 2, '#f2efe6'); } });
    // pombos no chão: saem voando quando o herói chega perto
    cada(camL, W, 330, 40, (sx, i, wx) => { const key = id * 1e5 + 5e4 + i; let r = reacao.get(key); if (Math.abs(hx - wx) < 26) { if (!r || agora - r > 6) reacao.set(key, r = agora); } const k = r ? agora - r : 99;
      for (let q = 0; q < 3; q++) { const bx = sx + q * 6, voo = k < 3 ? k * (30 + q * 8) : 0; if (k < 3) { const f = Math.floor(t * 12 + q) % 2; R(c, bx + voo * .6 - 2, 210 - voo - f, 3, 1, '#7a7a84'); R(c, bx + voo * .6 + 2, 210 - voo - f, 3, 1, '#7a7a84'); R(c, bx + voo * .6, 210 - voo, 2, 2, '#9a9aa4'); }
        else { const bic = Math.floor(t * 3 + q) % 3 === 0 ? 1 : 0; R(c, bx, 209 + bic, 4, 3, '#8a8a94'); R(c, bx + 3, 207 + bic * 2, 2, 2, '#9a9aa4'); R(c, bx + 5, 208 + bic * 2, 1, 1, '#e8a03a'); } } });
    // gente passando: turistas de câmera, trabalhadores de capacete, vendedores de tabuleiro e isopor. Quando o herói chega perto, param e acenam.
    const qtd = n > .5 ? 4 : 10, tipos = ['turista', 'trab', 'vend'];
    for (let i = 0; i < qtd; i++) { const dir = i % 2 ? 1 : -1, vel = 14 + (i % 4) * 4, base = hash(i * 13 + id) * W, wx0 = ((base + dir * t * vel) % W + W) % W, sx = wx0 - camL; if (!vis(sx, 12)) continue;
      const perto = Math.abs(hx - wx0) < 22; passante(c, sx, 212 - (i % 3), tipos[(i + id) % 3], i + id * 7, t, perto ? (hx > wx0 ? 1 : -1) : dir, perto); }
  }
  function frente(c, camL, W, tema, t) {
    try { vida(c, t, camL, W); } catch (e) { if (!window.__vidaErro) { window.__vidaErro = 1; console.warn("[ilheus] vida", curId, e.message); } }
    const par = 1.3; R(c, 0, 262, LW, 8, 'rgba(0,0,0,.12)');
    cada(camL, W, 23, 7, (sx, i) => { const y = 270 - (i % 3) * 2, h = hash(i + 31);
      if (tema === 'capim') { P.tufo(c, sx, y, '#2a5f36', '#3f8045', 10 + h * 8); if (h > .7) P.flor(c, sx + 9, y, pick(['#e86a8a', '#ffe24a', '#f2efe6'], i)); if (h < .2) P.pedra(c, sx + 12, y + 2, 10, '#6a6a62'); }
      else if (tema === 'areia') { if (h > .55) { P.tufo(c, sx, y, '#7a8a3a', '#a8b85a', 7); } if (h < .25) ell(c, sx, y - 1, 4, 2, '#f2e8d0'); if (h > .9) R(c, sx + 6, y - 3, 3, 3, '#c84a2a'); }
      else if (tema === 'mangue') { limb(c, [[sx, y], [sx + 6, y - 14], [sx + 12, y]], 2, '#4a3020'); if (h > .5) P.tufo(c, sx + 14, y, '#2a4a2a', '#4a6a3a', 10); if (h > .8) P.caranguejo(c, sx + 4, y, t, i); }
      else if (tema === 'rua') { if (i % 4 === 0) { R(c, sx, y - 12, 4, 12, '#3a3a3e'); R(c, sx, y - 12, 4, 2, '#e8c24c'); } else if (h > .7) P.tufo(c, sx, y, '#3f6a3a', '#5a8a4a', 5); else if (h < .15) R(c, sx, y - 2, 8, 2, '#3a3a3e'); }
      else if (tema === 'chuva') { P.tufo(c, sx, y, '#2a3a2a', '#3a4a3a', 9 + h * 6); if (h > .75) { R(c, sx + 8, y - 4, 2, 4, '#e8e2d2'); if (Math.sin(t * 9 + i) > 0) R(c, sx + 8, y - 6, 2, 2, '#ffb040'); } }
      else if (tema === 'deque') { if (i % 5 === 0) { R(c, sx, y - 16, 3, 16, '#c8c0b0'); R(c, sx - 1, y - 17, 5, 2, '#e8e2d2'); } if (h > .8) { ell(c, sx + 10, y - 3, 6, 3, '#c8a878'); ell(c, sx + 10, y - 3, 3, 1, '#a8885a'); } }
      else if (tema === 'telhado') { if (i % 3 === 0) { R(c, sx, y - 8, 16, 8, '#4a4e54'); R(c, sx, y - 8, 16, 1, '#6a6e74'); R(c, sx + 2, y - 6, 12, 1, '#2a2e34'); } else if (h > .6) R(c, sx, y - 3, 20, 3, '#5a5e64'); }
    }, par);
  }

  /* ---------- cenário a cenário ---------- */
  const D = {};
  // 64 e 65 · rodoviárias: azulejo, cartazes, relógio, máquina de lanche, carrinho de mala, plantas, pombos, fila, piso tátil
  D[64] = D[65] = (c, s, t, camL, id) => { const W = larg(id), il = id === 65;
    const livre = (wx) => !(wx > W - 175) && !(wx > W - 340 && wx < W - 170); cada(camL, W, 6, 0, (sx, i, wx) => { if (!livre(wx)) return; R(c, sx, 176, 3, 26, il ? '#2c8a6a' : '#2c5a9e'); R(c, sx + 3, 176, 3, 26, '#f2efe6'); R(c, sx, 176 + (i % 2) * 6, 6, 1, 'rgba(0,0,0,.12)'); }, 1, 10);
    cada(camL, W, 110, 30, (sx, i, wx) => { if ((wx > 120 && wx < 700) || !livre(wx + 40)) return; if (i % 2) P.cartaz(c, sx + 12, 100 + (i % 3) * 2, 18, 24, i + id); else { R(c, sx + 18, 100, 16, 16, '#2a2a2e'); R(c, sx + 19, 101, 14, 14, '#f2efe6'); R(c, sx + 26, 103, 1, 6, '#1a1a1a'); R(c, sx + 26, 108, 4, 1, '#1a1a1a'); } });
    cada(camL, W, 260, 70, (sx, i, wx) => { if (!livre(wx + 20)) return; const k = i % 4;
      if (k === 0) { R(c, sx, 180, 18, 30, '#c43c3a'); R(c, sx + 2, 183, 14, 14, '#14161c'); for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) R(c, sx + 3 + q * 4, 184 + r * 4, 3, 3, pick(['#e8b030', '#3c8a3a', '#f2efe6', '#c84a2a'], r + q + i)); R(c, sx + 2, 200, 14, 3, '#1a1a1a'); }
      else if (k === 1) { R(c, sx, 204, 22, 2, '#8a8a92'); R(c, sx, 196, 2, 10, '#8a8a92'); P.caixa(c, sx + 3, 204, 12, 9, '#5a3a7a'); P.caixa(c, sx + 5, 195, 10, 7, '#c8842a'); R(c, sx + 3, 206, 3, 3, '#1a1a1a'); R(c, sx + 17, 206, 3, 3, '#1a1a1a'); }
      else if (k === 2) { P.vaso(c, sx, 210); P.vaso(c, sx + 16, 210, '#7a5a3a'); }
      else { P.lixeira(c, sx, 210, il ? '#2c8a6a' : '#2c6ab8'); K.pombos(c, sx + 10, 216, 3, t + i); } });
    cada(camL, W, 8, 0, (sx, i) => { R(c, sx, 216, 6, 3, '#e8c24c'); R(c, sx + 1, 217, 1, 1, '#a8801a'); R(c, sx + 4, 217, 1, 1, '#a8801a'); }, 1, 10);
    cada(camL, W, 380, 200, (sx, i) => { for (let q = 0; q < 3; q++) K.gente(c, sx + q * 8, 214, i * 3 + q + id); });
    frente(c, camL, W, 'rua', t);
  };
  // 66 · Praia do Cristo: quiosque, bicicletas, vendedor de coco, posto de salva-vidas, plantas de restinga
  D[66] = (c, s, t, camL) => { const W = larg(66);
    cada(camL, W, 420, 120, (sx, i) => { const k = i % 3;
      if (k === 0) { R(c, sx, 186, 40, 26, '#7a5a3a'); R(c, sx + 2, 188, 36, 10, '#f2e8c8'); for (let q = 0; q < 10; q++) R(c, sx - 4 + q * 5, 180, 5, 6, q % 2 ? '#e8433a' : '#f2efe6'); R(c, sx - 4, 178, 50, 2, '#c42a1a'); for (let q = 0; q < 5; q++) R(c, sx + 5 + q * 6, 190, 3, 6, pick(['#3c8a3a', '#e8b030', '#c84a2a'], q)); txt(c, 'COCO GELADO', sx + 20, 200, '#3a2414', 5); }
      else if (k === 1) { for (let q = 0; q < 3; q++) { const bx = sx + q * 16; ell(c, bx + 2, 212, 3, 3, '#1a1a1a'); ell(c, bx + 11, 212, 3, 3, '#1a1a1a'); ell(c, bx + 2, 212, 2, 2, '#c8c8c0'); ell(c, bx + 11, 212, 2, 2, '#c8c8c0'); limb(c, [[bx + 2, 212], [bx + 6, 206], [bx + 11, 212]], 1, pick(['#c43c3a', '#2c6ab8', '#e8b030'], q)); R(c, bx + 4, 205, 4, 1, '#1a1a1a'); } R(c, sx - 2, 214, 52, 1, '#8a8a92'); }
      else { R(c, sx + 4, 170, 2, 42, '#e8e2d2'); R(c, sx + 18, 170, 2, 42, '#e8e2d2'); R(c, sx, 164, 24, 8, '#e8433a'); R(c, sx + 2, 166, 20, 4, '#ffe24a'); R(c, sx + 10, 150, 1, 14, '#5a3a20'); R(c, sx + 11, 150, 6, 4, '#e8433a'); K.gente(c, sx + 12, 163, 66 + i); } });
    cada(camL, W, 150, 40, (sx, i) => { P.poste(c, sx, 214, '#3a4a4a', night(s) > .3); P.lixeira(c, sx + 12, 214, '#e8833a'); });
    frente(c, camL, W, 'areia', t);
  };
  // 70 · mercado: chão de pedra, caixotes, sacos de farinha, carrinho de mão, gato e frutas no chão
  D[70] = (c, s, t, camL) => { const W = larg(70);
    cada(camL, W, 8, 0, (sx, i) => { for (let r = 0; r < 6; r++) { const y = 222 + r * 8, o = (r % 2) * 4; R(c, sx + o, y, 7, 7, shadeHex('#8a7a62', .85 + hash(i * 7 + r) * .3)); R(c, sx + o, y, 7, 1, 'rgba(255,255,255,.12)'); } }, 1, 10);
    cada(camL, W, 170, 60, (sx, i) => { const k = i % 3;
      if (k === 0) { for (let q = 0; q < 3; q++) { P.caixa(c, sx + q * 13, 216, 12, 9, '#a8784a'); for (let f = 0; f < 3; f++) ell(c, sx + q * 13 + 3 + f * 3, 206, 2, 2, pick(['#e8433a', '#e8b030', '#3c8a3a', '#e8833a'], q + f + i)); } P.caixa(c, sx + 6, 207, 12, 9, '#8a6440'); }
      else if (k === 1) { for (let q = 0; q < 3; q++) { R(c, sx + q * 11, 204, 10, 12, '#e8dcc0'); R(c, sx + q * 11, 204, 10, 2, '#c8b898'); R(c, sx + q * 11 + 2, 209, 6, 2, '#c42a1a'); } limb(c, [[sx + 40, 216], [sx + 56, 206]], 2, '#5a3a20'); R(c, sx + 34, 206, 16, 6, '#7a7a82'); ell(c, sx + 38, 214, 3, 3, '#1a1a1a'); }
      else { R(c, sx, 212, 8, 4, '#3a3a3a'); R(c, sx + 6, 209, 4, 4, '#3a3a3a'); R(c, sx + 6, 208, 1, 1, '#3a3a3a'); R(c, sx + 9, 208, 1, 1, '#3a3a3a'); R(c, sx - 2, 210 + Math.sin(t * 3) * 1, 2, 1, '#3a3a3a'); for (let q = 0; q < 4; q++) ell(c, sx + 20 + q * 5, 216, 2, 2, pick(['#e8b030', '#3c8a3a'], q)); } });
    frente(c, camL, W, 'rua', t);
  };
  // 73 · subida do farol: capim com textura, trilha de pedras, cerca, pedras e flores
  D[73] = (c, s, t, camL) => { const W = larg(73);
    cada(camL, W, 5, 0, (sx, i) => { const h = hash(i); if (h > .5) R(c, sx, 150 + Math.floor(hash(i + 3) * 50), 1, 2 + Math.floor(h * 3), h > .8 ? '#8aa85a' : '#4a6a2a'); }, 1, 10);
    cada(camL, W, 60, 20, (sx, i) => { R(c, sx, 196, 2, 18, '#6a4a2a'); R(c, sx, 196, 2, 2, '#8a6a4a'); R(c, sx, 201, 60, 1, '#8a6a4a'); R(c, sx, 207, 60, 1, '#6a4a2a'); });
    cada(camL, W, 14, 0, (sx, i) => { ell(c, sx + 5, 216 + (i % 2), 6, 2, '#a8a090'); R(c, sx + 2, 214 + (i % 2), 4, 1, '#c8c0b0'); }, 1, 10);
    cada(camL, W, 37, 10, (sx, i) => { const h = hash(i + 50); if (h > .55) P.flor(c, sx, 212, pick(['#e86a8a', '#ffe24a', '#f2efe6', '#8a5ae8'], i)); else if (h > .3) P.tufo(c, sx, 212, '#3a6a2a', '#5a8a44', 7); else P.pedra(c, sx, 214, 12); });
    cada(camL, W, 330, 160, (sx, i) => { P.arvore(c, sx, 200, 26, '#3f8045', '#2a5f36', '#68ad58', i * 7); });
    cada(camL, W, 3, 0, (sx, i) => { const h = hash(i + 200); if (h > .35) R(c, sx, 160 + Math.floor(hash(i + 201) * 40), 2, 1, h > .75 ? '#7a9a4a' : '#3a5a24'); }, .9, 10);
    cada(camL, W, 90, 30, (sx, i) => { const y = 168 + (i % 4) * 7; ell(c, sx, y, 9 + (i % 3) * 3, 5, '#2e5a24'); ell(c, sx - 1, y - 1, 7 + (i % 3) * 3, 4, '#4a7a34'); R(c, sx - 3, y - 4, 3, 1, '#6a9a4a'); }, .9);
    cada(camL, W, 260, 100, (sx, i) => { for (let q = 0; q < 4; q++) P.pedra(c, sx + q * 9, 196 + (q % 2) * 3, 14 - q * 2, '#8a8a80'); }, .95);
    cada(camL, W, 24, 0, (sx, i) => { const y = 186 + Math.round(Math.sin(i * .5) * 6); R(c, sx, y, 10, 2, '#c8b88a'); R(c, sx + 2, y + 2, 6, 1, '#a89868'); }, .92, 10);
    frente(c, camL, W, 'capim', t);
  };
  // 74 · praia dos milionários: guarda-sóis, espreguiçadeiras, piscina, jet ski e palmeirinhas em vaso
  D[74] = (c, s, t, camL) => { const W = larg(74);
    cada(camL, W, 120, 40, (sx, i) => { P.guardasol(c, sx, 214, pick(['#e8433a', '#2c6ab8', '#e8b030', '#3c8a3a'], i)); P.espreguicadeira(c, sx + 6, 216); if (i % 3 === 0) K.gente(c, sx + 26, 214, 74 + i); });
    cada(camL, W, 520, 260, (sx) => { R(c, sx, 204, 80, 10, '#c8c0b0'); R(c, sx + 3, 206, 74, 6, '#3ab8e8'); for (let q = 0; q < 6; q++) R(c, sx + 6 + q * 12 + Math.sin(t * 2 + q) * 2, 208, 6, 1, '#b8ecff'); R(c, sx + 70, 196, 1, 10, '#e8e2d2'); R(c, sx + 74, 196, 1, 10, '#e8e2d2'); });
    cada(camL, W, 200, 90, (sx, i) => { P.vaso(c, sx, 214, '#f2efe6'); });
    { const sx = ((t * 30) % 900) - 200; R(c, sx, 168, 12, 4, '#e8433a'); R(c, sx + 4, 165, 4, 3, '#2a2a2a'); for (let q = 0; q < 4; q++) R(c, sx - 4 - q * 5, 171, 4, 1, '#ffffff'); }
    frente(c, camL, W, 'areia', t);
  };
  // 77 · Rio Cachoeira: ondinhas, aguapés boiando, canoa, garças e juncos
  D[77] = (c, s, t, camL) => { const W = larg(77);
    cada(camL, W, 9, 0, (sx, i) => { const y = 196 + (i % 5) * 4; if (hash(i) > .4) R(c, sx + Math.sin(t + i) * 2, y, 5, 1, 'rgba(255,240,200,.18)'); }, 1, 10);
    cada(camL, W, 70, 20, (sx, i) => { const y = 198 + (i % 3) * 5, dx = Math.sin(t * .5 + i) * 3; ell(c, sx + dx, y, 6, 2, '#3a7a3a'); R(c, sx + dx - 2, y - 2, 2, 1, '#5a9a4a'); if (i % 3 === 0) R(c, sx + dx + 1, y - 3, 2, 2, '#b88ae8'); });
    { const sx = ((t * 8) % 700) - 150 - camL * .2; R(c, sx, 200, 34, 4, '#5a3a20'); R(c, sx + 2, 198, 30, 2, '#7a5a3a'); K.gente(c, sx + 16, 199, 77); limb(c, [[sx + 20, 190], [sx + 30, 206]], 1, '#8a6a48'); }
    cada(camL, W, 260, 100, (sx, i) => P.garca(c, sx, 214, t, i));
    cada(camL, W, 31, 0, (sx, i) => { if (hash(i + 3) > .4) for (let k = 0; k < 4; k++) limb(c, [[sx + k * 2, 216], [sx + k * 2 + (k - 1), 200 + hash(i + k) * 6]], 1, k % 2 ? '#5a7a3a' : '#7a9a4a'); });
    frente(c, camL, W, 'capim', t);
  };
  // 78 · manguezal: lama brilhando, raízes, caranguejos, garça e a passarela de tábua
  D[78] = (c, s, t, camL) => { const W = larg(78);
    cada(camL, W, 7, 0, (sx, i) => { if (hash(i) > .6) R(c, sx, 222 + Math.floor(hash(i + 1) * 40), 3, 1, 'rgba(200,220,255,.12)'); }, 1, 10);
    cada(camL, W, 40, 10, (sx, i) => { for (let k = 0; k < 3; k++) limb(c, [[sx + k * 6, 214], [sx + 6 + k * 3, 196 - (i % 3) * 4], [sx + 12 + k * 2, 214]], 1, '#4a3020'); });
    cada(camL, W, 55, 25, (sx, i) => P.caranguejo(c, sx, 220, t, i));
    cada(camL, W, 300, 140, (sx, i) => P.garca(c, sx, 212, t, i));
    cada(camL, W, 12, 0, (sx, i) => { R(c, sx, 230, 11, 3, '#8a6a44'); R(c, sx, 230, 11, 1, '#a8845a'); if (i % 4 === 0) R(c, sx + 4, 233, 3, 12, '#5a3a20'); }, 1.15, 12);
    frente(c, camL, W, 'mangue', t);
  };
  // 81 · aeroporto: painéis do hangar, biruta, caminhão de combustível, carrinho de mala, cones e luzes de pista
  D[81] = (c, s, t, camL) => { const W = larg(81);
    cada(camL, W, 16, 0, (sx, i) => { R(c, sx, 90, 1, 110, 'rgba(0,0,0,.12)'); if (i % 4 === 0) R(c, sx + 2, 96, 10, 4, 'rgba(160,200,230,.4)'); }, 1, 10);
    cada(camL, W, 400, 120, (sx, i) => { const k = i % 3;
      if (k === 0) { R(c, sx, 196, 56, 16, '#e8e2d2'); R(c, sx + 40, 188, 18, 24, '#e8e2d2'); R(c, sx + 44, 191, 10, 7, '#5a8ab8'); R(c, sx, 200, 40, 3, '#c43c3a'); txt(c, 'JET A-1', sx + 20, 207, '#c43c3a', 5); ell(c, sx + 8, 213, 4, 4, '#1a1a1a'); ell(c, sx + 48, 213, 4, 4, '#1a1a1a'); }
      else if (k === 1) { for (let q = 0; q < 3; q++) { R(c, sx + q * 20, 206, 18, 4, '#5a5e64'); P.caixa(c, sx + q * 20 + 2, 206, 14, 8, pick(['#2c6ab8', '#3a3a3e', '#c43c3a'], q)); ell(c, sx + q * 20 + 3, 212, 2, 2, '#1a1a1a'); ell(c, sx + q * 20 + 15, 212, 2, 2, '#1a1a1a'); } }
      else { R(c, sx, 150, 2, 64, '#c8c8c0'); for (let q = 0; q < 4; q++) R(c, sx + 2 + q * 5, 150 + q * .5, 5, 6 - q, q % 2 ? '#f2efe6' : '#e8833a'); } });
    cada(camL, W, 90, 45, (sx) => P.cone(c, sx, 216));
    cada(camL, W, 40, 0, (sx, i) => { R(c, sx, 232, 4, 3, '#3a3a3e'); R(c, sx + 1, 231, 2, 2, (Math.floor(t * 3) + i) % 6 === 0 ? '#fff2b0' : '#5ac8ff'); }, 1.15, 10);
    frente(c, camL, W, 'capim', t);
  };
  // 83 · Palácio Paranaguá: calçada portuguesa, canteiros com flor, chafariz, bandeiras e postes antigos
  D[83] = (c, s, t, camL) => { const W = larg(83);
    cada(camL, W, 12, 0, (sx, i) => { for (let r = 0; r < 4; r++) { const y = 224 + r * 10; if (((i + r) % 3) === 0) { R(c, sx, y, 12, 2, '#3a3a3e'); R(c, sx + 4, y + 2, 4, 2, '#3a3a3e'); } } }, 1, 14);
    cada(camL, W, 160, 30, (sx, i) => { if (i % 2) { R(c, sx, 206, 40, 8, '#6a4a2a'); R(c, sx, 206, 40, 1, '#8a6a4a'); for (let q = 0; q < 8; q++) P.flor(c, sx + 3 + q * 5, 206, pick(['#e8433a', '#ffe24a', '#f2efe6', '#e86a8a'], q + i)); } else { R(c, sx, 160, 2, 54, '#1a1a1e'); R(c, sx - 4, 158, 10, 3, '#1a1a1e'); R(c, sx - 3, 152, 8, 6, '#2a2a2e'); R(c, sx - 2, 153, 6, 4, night(s) > .3 ? '#fff2b0' : '#c8c8a8'); R(c, sx - 3, 212, 8, 2, '#1a1a1e'); } });
    cada(camL, W, 700, 340, (sx) => { ell(c, sx, 212, 26, 5, '#8a8a84'); ell(c, sx, 211, 23, 3, '#3a8ab8'); R(c, sx - 3, 194, 6, 16, '#a8a8a0'); R(c, sx - 8, 194, 16, 3, '#a8a8a0'); for (let q = 0; q < 8; q++) { const k = (t * 2 + q / 8) % 1; R(c, sx + (q - 4) * 3 * k, 192 - Math.sin(k * Math.PI) * 10, 1, 2, '#b8ecff'); } });
    frente(c, camL, W, 'capim', t);
  };
  // 84 · iate: sofás, bar, balde de champanhe, piscininha, boias, cordas e lanternas
  D[84] = (c, s, t, camL) => { const W = larg(84);
    cada(camL, W, 10, 0, (sx) => { R(c, sx, 222, 1, 48, 'rgba(0,0,0,.12)'); }, 1, 10);
    cada(camL, W, 300, 60, (sx, i) => { const k = i % 3;
      if (k === 0) { R(c, sx, 204, 44, 10, '#f2efe6'); R(c, sx, 196, 44, 8, '#e8e2d2'); R(c, sx, 196, 4, 18, '#e8e2d2'); R(c, sx + 40, 196, 4, 18, '#e8e2d2'); for (let q = 0; q < 3; q++) R(c, sx + 6 + q * 12, 200, 9, 6, pick(['#2c6ab8', '#e8b030', '#c43c3a'], q)); R(c, sx + 50, 208, 16, 2, '#c8a030'); R(c, sx + 57, 210, 2, 6, '#c8a030'); R(c, sx + 52, 202, 6, 6, '#c8c8d0'); R(c, sx + 54, 196, 2, 6, '#2a5a2a'); }
      else if (k === 1) { R(c, sx, 190, 60, 24, '#5a3a20'); R(c, sx, 190, 60, 3, '#8a5a34'); for (let q = 0; q < 10; q++) R(c, sx + 4 + q * 5, 180 - (q % 3), 3, 10, pick(['#e8c24c', '#3c8a3a', '#7a2a1a', '#e8e2d2'], q)); for (let q = 0; q < 4; q++) { R(c, sx + 6 + q * 14, 214, 2, 6, '#c8c8d0'); R(c, sx + 3 + q * 14, 210, 8, 3, '#c43c3a'); } }
      else { R(c, sx, 206, 70, 10, '#c8c0b0'); R(c, sx + 3, 208, 64, 6, '#3ab8e8'); for (let q = 0; q < 5; q++) R(c, sx + 6 + q * 12 + Math.sin(t * 2 + q) * 2, 210, 6, 1, '#b8ecff'); ell(c, sx + 20, 209, 5, 2, '#e8433a'); ell(c, sx + 20, 209, 2, 1, '#3ab8e8'); } });
    cada(camL, W, 160, 0, (sx, i) => { const on = Math.sin(t * 2 + i) > -.5; R(c, sx, 150, 4, 5, on ? pick(['#ffe24a', '#ff6ab8', '#5ae8f8'], i) : '#3a3a3e'); });
    frente(c, camL, W, 'deque', t);
  };
  // 85 · fábrica abandonada: entulho, paletes quebrados, tambores enferrujados, mato e cerca de arame
  D[85] = (c, s, t, camL) => { const W = larg(85);
    cada(camL, W, 9, 0, (sx, i) => { const h = hash(i); if (h > .55) R(c, sx, 216 + Math.floor(hash(i + 2) * 40), 2 + Math.floor(h * 3), 1, h > .8 ? '#5a4a3a' : '#3a3632'); }, 1, 10);
    cada(camL, W, 190, 60, (sx, i) => { const k = i % 3;
      if (k === 0) { for (let q = 0; q < 6; q++) R(c, sx + q * 4, 212 - q % 3 * 2, 6, 3, pick(['#8a3a2a', '#6a6a62', '#7a5a3a'], q)); P.tufo(c, sx + 26, 214, '#4a5a2a', '#6a7a3a', 9); }
      else if (k === 1) { P.tambor(c, sx, 214, '#7a4a2a'); P.tambor(c, sx + 11, 214, '#6a5a3a'); R(c, sx + 3, 204, 3, 2, '#a8602a'); }
      else { for (let q = 0; q < 3; q++) R(c, sx, 206 + q * 3, 30, 2, '#8a6a44'); R(c, sx + 2, 204, 3, 12, '#6a4a2a'); R(c, sx + 25, 204, 3, 12, '#6a4a2a'); limb(c, [[sx + 8, 204], [sx + 18, 198]], 1, '#8a6a44'); } });
    cada(camL, W, 5, 0, (sx, i) => { if (i % 2) limb(c, [[sx, 196], [sx + 5, 206]], 1, 'rgba(160,160,150,.5)'); else limb(c, [[sx + 5, 196], [sx, 206]], 1, 'rgba(160,160,150,.5)'); }, .9, 10);
    frente(c, camL, W, 'chuva', t);
  };
  // 87 · alto da torre: ar-condicionado, caixas d'água, antenas, heliponto, tubos e para-raios
  D[87] = (c, s, t, camL) => { const W = larg(87);
    cada(camL, W, 12, 0, (sx, i) => { R(c, sx, 220, 1, 50, 'rgba(0,0,0,.15)'); if (hash(i) > .7) R(c, sx + 3, 226 + Math.floor(hash(i + 1) * 30), 4, 2, 'rgba(160,190,220,.25)'); }, 1, 10);
    cada(camL, W, 230, 50, (sx, i) => { const k = i % 4;
      if (k === 0) { R(c, sx, 196, 26, 18, '#8a8e94'); R(c, sx, 196, 26, 2, '#aab0b6'); ell(c, sx + 9, 205, 6, 6, '#3a3e44'); for (let q = 0; q < 4; q++) { const a = t * 20 + q * 1.57; R(c, sx + 9 + Math.cos(a) * 4, 205 + Math.sin(a) * 4, 2, 2, '#6a6e74'); } }
      else if (k === 1) { R(c, sx, 180, 30, 28, '#5a6a7a'); R(c, sx, 180, 30, 2, '#7a8a9a'); for (let q = 0; q < 4; q++) R(c, sx + 3 + q * 7, 208, 2, 6, '#3a3e44'); R(c, sx + 2, 184, 26, 1, '#4a5a6a'); }
      else if (k === 2) { R(c, sx + 6, 140, 2, 74, '#3a3e44'); for (let q = 0; q < 4; q++) R(c, sx + 1 + q, 146 + q * 12, 12 - q * 2, 1, '#3a3e44'); if (Math.sin(t * 4 + i) > 0) R(c, sx + 5, 138, 4, 3, '#ff2a2a'); }
      else { R(c, sx, 208, 60, 2, '#e8e2d2'); txt(c, 'H', sx + 30, 214, '#e8e2d2', 10); } });
    cada(camL, W, 420, 130, (sx, i) => { if (i % 2) { R(c, sx, 150, 60, 64, '#3a3e44'); R(c, sx, 150, 60, 3, '#5a5e64'); for (let q = 0; q < 6; q++) R(c, sx + 2, 156 + q * 10, 56, 1, '#2a2e34'); R(c, sx + 22, 186, 16, 28, '#1a1c20'); R(c, sx + 36, 199, 2, 2, '#e8c24c'); R(c, sx + 4, 158, 12, 6, Math.sin(t * 2 + i) > 0 ? '#5ae85a' : '#1a4a1a'); txt(c, 'MAQ', sx + 44, 162, '#8a8e94', 5); }
      else { for (let q = 0; q < 4; q++) { R(c, sx + 4 + q * 12, 178, 2, 36, '#4a4e54'); } R(c, sx, 174, 52, 4, '#5a5e64'); R(c, sx + 4, 136, 44, 38, '#6a7a8a'); R(c, sx + 4, 136, 44, 3, '#8a9aaa'); for (let q = 0; q < 4; q++) R(c, sx + 4, 144 + q * 8, 44, 1, '#5a6a7a'); txt(c, 'CACAU', sx + 26, 156, '#e8c24c', 6); } }, 1);
    cada(camL, W, 700, 520, (sx, i) => { for (let q = 0; q < 12; q++) { const w2 = 22 - q * 1.5; R(c, sx - w2 / 2, 214 - q * 10, 1, 10, '#5a5e64'); R(c, sx + w2 / 2, 214 - q * 10, 1, 10, '#5a5e64'); limb(c, [[sx - w2 / 2, 214 - q * 10], [sx + w2 / 2, 204 - q * 10]], 1, '#4a4e54'); } if (Math.sin(t * 3) > 0) R(c, sx - 2, 92, 4, 4, '#ff2a2a'); }, 1);
    cada(camL, W, 60, 0, (sx) => { R(c, sx, 214, 60, 3, '#4a4e54'); R(c, sx + 28, 210, 4, 7, '#3a3e44'); }, 1, 10);
    frente(c, camL, W, 'telhado', t);
  };
  // 88 · cemitério: mais túmulos, mausoléu, anjo, ciprestes, coroas de flor, velas e poças na chuva
  D[88] = (c, s, t, camL) => { const W = larg(88);
    cada(camL, W, 90, 0, (sx, i) => { R(c, sx + 20, 150, 8, 64, '#1e2a1e'); for (let q = 0; q < 6; q++) R(c, sx + 18 - q, 150 + q * 10, 12 + q * 2, 8, '#24341e'); }, .85);
    cada(camL, W, 36, 8, (sx, i) => P.lapide(c, sx, 212, i % 3, i));
    cada(camL, W, 520, 220, (sx) => { R(c, sx, 168, 44, 46, '#8a8a84'); R(c, sx - 4, 164, 52, 6, '#a8a8a0'); R(c, sx + 2, 156, 40, 8, '#9a9a94'); R(c, sx + 16, 186, 12, 28, '#2a2a2e'); R(c, sx + 20, 144, 4, 12, '#a8a8a0'); R(c, sx + 16, 148, 12, 3, '#a8a8a0'); });
    cada(camL, W, 610, 420, (sx) => { R(c, sx, 194, 12, 20, '#a8a8a0'); R(c, sx + 3, 180, 6, 14, '#c8c8c0'); R(c, sx + 4, 176, 4, 4, '#c8c8c0'); limb(c, [[sx + 3, 184], [sx - 6, 178], [sx - 8, 186]], 2, '#c8c8c0'); limb(c, [[sx + 9, 184], [sx + 18, 178], [sx + 20, 186]], 2, '#c8c8c0'); });
    cada(camL, W, 72, 30, (sx, i) => { if (i % 2) { ell(c, sx, 210, 5, 4, '#2a5a2a'); for (let q = 0; q < 5; q++) R(c, sx - 4 + q * 2, 207 + (q % 2) * 3, 2, 2, pick(['#e8433a', '#f2efe6', '#ffe24a'], q)); } else { R(c, sx, 210, 2, 4, '#e8e2d2'); if (Math.sin(t * 9 + i) > -.3) R(c, sx, 207, 2, 3, '#ffb040'); } });
    cada(camL, W, 50, 20, (sx, i) => { ell(c, sx, 236 + (i % 3) * 8, 10 + (i % 4) * 3, 2, 'rgba(120,140,170,.35)'); if (Math.sin(t * 7 + i) > .8) R(c, sx - 2, 235 + (i % 3) * 8, 4, 1, 'rgba(220,230,255,.6)'); }, 1, 20);
    frente(c, camL, W, 'chuva', t);
  };
  // 89 · BR-415: placas, mureta, quilômetro, barraquinha de cacau na beira da estrada e árvores
  D[89] = (c, s, t, camL) => { const W = larg(89);
    cada(camL, W, 120, 0, (sx, i) => { P.arvore(c, sx, 204, 20 + (i % 3) * 6, '#2e5a24', '#1e4a1e', '#4a8a3a', i * 5); }, .8);
    cada(camL, W, 300, 140, (sx, i) => { const k = i % 3;
      if (k === 0) { R(c, sx, 180, 2, 34, '#8a8a92'); R(c, sx - 14, 170, 30, 14, '#2a7a3a'); R(c, sx - 13, 171, 28, 12, '#3a9a4a'); txt(c, 'ILHEUS 12', sx + 1, 177, '#ffffff', 5); }
      else if (k === 1) { R(c, sx, 196, 40, 18, '#7a5a3a'); for (let q = 0; q < 8; q++) R(c, sx - 4 + q * 6, 190, 6, 6, q % 2 ? '#e8b030' : '#3c8a3a'); for (let q = 0; q < 5; q++) ell(c, sx + 6 + q * 7, 200, 3, 4, pick(['#e8b030', '#c84a2a', '#e87a20'], q)); txt(c, 'CACAU', sx + 20, 208, '#ffe9b0', 5); K.gente(c, sx + 46, 214, 89 + i); }
      else { R(c, sx, 200, 6, 14, '#f2efe6'); R(c, sx, 200, 6, 3, '#c43c3a'); txt(c, String(10 + i), sx + 3, 208, '#1a1a1a', 5); } });
    cada(camL, W, 30, 0, (sx) => { R(c, sx, 214, 30, 3, '#a8a8b0'); R(c, sx, 214, 30, 1, '#d8d8e0'); R(c, sx + 2, 217, 2, 4, '#6a6a72'); }, 1, 10);
    frente(c, camL, W, 'capim', t);
  };
  // frente simples para os outros cenários abertos
  const SO_FRENTE = { 60: 'areia', 61: 'rua', 62: 'capim', 67: 'rua', 69: 'rua', 71: 'rua', 75: 'areia', 76: 'capim', 79: 'mangue', 80: 'areia' };

  window.IlheusDecor = function (c, s, t, camL, id) {
    curId = id; curS = s;
    try { if (D[id]) D[id](c, s, t, camL, id); else if (SO_FRENTE[id]) frente(c, camL, larg(id), SO_FRENTE[id], t); } catch (e) { if (!window.__decorErro) { window.__decorErro = 1; console.warn('[ilheus] decor', id, e.message); } }
  };
})();
