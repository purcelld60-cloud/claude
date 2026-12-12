/* Capítulo 3 · Ilhéus — cenários novos (parte A): 63 a 75.
   Mesmo estilo dos mapas HD (HdMaps.kit): arte de 482x270 escalada 2x, chão em y=220 (440 na tela),
   camadas com parallax, coisas animadas por cima e luzes à noite.
   63 Casa da Roça por dentro (revirada) · 64 Rodoviária de Itabuna · 65 Rodoviária de Ilhéus · 66 Praia do Cristo
   67 Ponte Jorge Amado · 68 Bar Vesúbio por dentro · 69 Rua Jorge Amado · 70 Mercado e feira · 71 Porto do Malhado
   72 Armazém do porto · 73 Farol do Morro de Pernambuco · 74 Praia dos Milionários · 75 Olivença.
   Referências das fotos de Ilhéus: a estátua do Cristo de braços abertos na beira da baía, a ponte estaiada
   sobre a baía do Pontal, o porto do Malhado com navios e guindastes, o farol branco no morro, as praias do sul
   (Milionários e Olivença, com ondas fortes e a igrejinha no alto) e a feira com cacau, jaca e peixe.
   Nomes de lojas são paródias. Nada aqui mexe nos cenários das outras campanhas. */
(() => {
  'use strict';
  if (window.IlheusLugaresA || !window.CampanhaCenarios?.arte || !window.HdMaps?.kit) return;
  const CC = window.CampanhaCenarios, A = CC.arte, HK = window.HdMaps.kit;
  const { R, mk, hash, cl, mix, limb, sky, haze, tile, vis, night, shadeHex, pick, lightAdd, lampGlow, dither } = A;

  // pixel de verdade: elipse em degrau, degradê em faixas (com pontilhado na troca) no lugar do liso
  const ell = (c, x, y, rx, ry, col) => { c.fillStyle = col; c.beginPath(); const X0 = Math.round(x), Y0 = Math.round(y); rx = Math.max(.5, rx); ry = Math.max(.5, ry); for (let j = -Math.ceil(ry); j < ry; j++) { const v = (j + .5) / ry; if (v * v > 1) continue; const hw = Math.round(rx * Math.sqrt(1 - v * v)); if (hw > 0) c.rect(X0 - hw, Y0 + j, hw * 2, 1); } c.fill(); };
  const mixq = (a, b, k) => mix(a, b, Math.round(Math.max(0, Math.min(1, k)) * 7) / 7);
  const css = HK.css, TAU = Math.PI * 2, LW = 482, LH = 270;
  const px = (c, s, x, y, col, o) => window.CampanhaCamadas?.kit?.pxText?.(c, s, x, y, col, o);
  const sw = (t, i, k = 1) => Math.sin(t * 1.3 + i * 1.7) * k + Math.sin(t * 2.9 + i) * k * .35;
  const IC = () => window.IlheusCenarios || {};
  const indoor = (k) => (s) => mix(s.amb, [1, 1, 1], k);
  const vg = (c, x, y, w, h, a, b) => { const n = Math.max(1, Math.min(7, Math.floor(h / 4))); for (let i = 0; i < n; i++) { const y0 = y + Math.round(h * i / n), y1 = y + Math.round(h * (i + 1) / n); A.vgrad(c, x, y0, w, y1 - y0, A.lerpC ? A.lerpC(a, b, i / Math.max(1, n - 1)) : a, A.lerpC ? A.lerpC(a, b, i / Math.max(1, n - 1)) : a); } };
  const txt = (c, s, x, y, col, size = 7, al = 'center') => { c.font = `${size}px Pixel, monospace`; c.textAlign = al; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, Math.round(x), Math.round(y)); };

  /* =====================================================================
     peças comuns (exportadas para a parte B também)
     ===================================================================== */
  const K = {};
  // água animada: faixas de cor, brilho que corre e espuma; y0..y1 em pixels de arte, par = parallax
  K.agua = (c, s, t, camL, y0, y1, o = {}) => {
    const nt = night(s), top = o.top || [.24, .56, .66], bot = o.bot || [.12, .36, .5], par = o.par ?? .2;
    for (let y = y0; y < y1; y++) { const k = (y - y0) / Math.max(1, y1 - y0); R(c, 0, y, LW, 1, css(mixq(mix(top, bot, k), [.04, .08, .16], nt * .7))); }
    const step = o.calmo ? 9 : 6;
    for (let y = y0 + 2; y < y1; y += 3) { const k = (y - y0) / (y1 - y0), sp = 6 + k * 30, len = 3 + k * 9;
      for (let i = 0; i < 26; i++) { const x = ((hash(i * 7 + y) * 560 - camL * par * (.5 + k) + t * sp * (hash(i + y) > .5 ? 1 : -1)) % 560 + 560) % 560 - 40;
        if (hash(i * 3 + y + Math.floor(t * 1.5 + i)) > .55) R(c, x, y + Math.round(Math.sin(t * 2 + i + y) * .6), len, 1, `rgba(255,255,255,${(.18 + k * .2) * (1 - nt * .5)})`); } }
    if (o.lua && nt > .2) for (let y = y0 + 3; y < y1; y += 2) { const w = 4 + (y - y0) * .5; if (hash(y + Math.floor(t * 3)) > .3) R(c, o.lua - w / 2 + Math.sin(t * 2 + y) * 3, y, w, 1, `rgba(255,248,210,${.5 * nt})`); }
    if (o.sol && nt < .5) for (let y = y0 + 2; y < y1; y += 2) { const w = 6 + (y - y0) * .7; if (hash(y * 3 + Math.floor(t * 4)) > .4) R(c, o.sol - w / 2 + Math.sin(t * 3 + y) * 4, y, w, 1, 'rgba(255,248,200,.45)'); }
  };
  // espuma de onda quebrando na areia (vai e volta)
  K.espuma = (c, t, y, x0, x1, seed = 0) => { const wv = Math.sin(t * .9 + seed) * 3; for (let k = 0; k < 3; k++) { const yy = y + k * 2 + wv * (1 - k * .3); for (let x = Math.max(x0, -4); x < Math.min(x1, LW + 4); x += 2) if (hash(Math.floor(x / 2) + k * 77 + Math.floor(t * 2) + seed) > .25) R(c, x, yy + Math.round(Math.sin(x * .15 + t * 2 + k) * 1), 2, 1, `rgba(255,255,255,${.75 - k * .2})`); } };
  // nuvens que andam (camada própria)
  K.nuvens = (c, s, t, camL, n = 5, y = 20, cor = '#ffffff', seed = 0) => { const nt = night(s); for (let i = 0; i < n; i++) { const w = 30 + hash(i + seed) * 40, x = ((hash(i * 3 + seed) * 700 + t * (3 + i) - camL * .05) % 700 + 700) % 700 - 100, yy = y + hash(i + 9 + seed) * 30;
    c.globalAlpha = .85 - nt * .5; ell(c, x, yy, w * .5, 6, cor); ell(c, x - w * .25, yy + 2, w * .3, 5, cor); ell(c, x + w * .2, yy - 2, w * .3, 6, cor); R(c, x - w * .4, yy + 4, w * .8, 3, shadeHex(cor, .9)); c.globalAlpha = 1; } };
  // chuva forte (para cenas de tempestade)
  K.chuva = (c, t, forca = 1, cor = 'rgba(190,210,240,.55)') => { for (let i = 0; i < 160 * forca; i++) { const sp = 260 + hash(i) * 120, y = (hash(i + 3) * LH + t * sp) % (LH + 20) - 10, x = (hash(i + 7) * 540 + y * .35 - t * 30) % 540 - 30; R(c, x, y, 1, 5, cor); }
    for (let i = 0; i < 24 * forca; i++) { const q = (t * 2 + hash(i)) % 1, x = hash(i + 50) * LW, y = 220 + hash(i + 51) * 48; if (q < .25) { R(c, x - q * 8, y, 1, 1, 'rgba(220,230,255,.6)'); R(c, x + q * 8, y, 1, 1, 'rgba(220,230,255,.6)'); } } };
  K.relampago = (c, t, seed = 0) => { const q = (t * .27 + seed) % 1; if (q > .04) return 0; const k = 1 - q / .04; c.fillStyle = `rgba(230,235,255,${.55 * k})`; c.fillRect(0, 0, LW, LH);
    let x = 120 + hash(Math.floor(t * .27 + seed)) * 260, y = 0; c.fillStyle = `rgba(255,255,255,${k})`; while (y < 150) { const nx = x + (hash(y + x) - .5) * 26; limb(c, [[x, y], [nx, y + 14]], 1, `rgba(255,255,255,${k})`); x = nx; y += 14; } return k; };
  // poste de luz da cidade (art y do chão = gy)
  K.poste = (c, x, gy = 212, cor = '#3a4a4a') => { R(c, x, gy - 58, 2, 58, cor); R(c, x - 8, gy - 60, 18, 2, cor); R(c, x - 9, gy - 60, 4, 3, '#f2e8b0'); R(c, x + 7, gy - 60, 4, 3, '#f2e8b0'); R(c, x - 2, gy - 2, 6, 2, shadeHex(cor, .7)); };
  // sobrado colonial colorido (centro histórico)
  K.sobrado = (c, x, w, h, col, seed, o = {}) => { const gy = o.gy || 212, top = gy - h; R(c, x - 1, top - 1, w + 2, h + 1, '#3a2a20'); R(c, x, top, w, h, col); for (let i = 0; i < w * h / 26; i++) R(c, x + hash(i + seed) * w, top + hash(i * 2 + seed) * h, 1, 1, shadeHex(col, .9));
    R(c, x, top, w, 4, shadeHex(col, 1.12)); R(c, x - 2, top - 3, w + 4, 3, '#f2ecd8'); R(c, x, gy - 8, w, 8, shadeHex(col, .82));
    const n = Math.max(2, Math.floor(w / 18)); for (let k = 0; k < n; k++) { const wx = x + 6 + k * (w - 12) / n, ww = 10; for (let f = 0; f < (o.andares || 2); f++) { const wy = top + 8 + f * 30; R(c, wx - 1, wy - 1, ww + 2, 18, '#f2ecd8'); R(c, wx, wy, ww, 16, f === (o.andares || 2) - 1 && k === Math.floor(n / 2) ? '#5a3a24' : pick(['#3c6a8a', '#2a5a4a', '#5a3a24', '#3a4a6a'], seed + k + f)); R(c, wx + ww / 2 - 1, wy, 1, 16, '#2a1a10');
      if (f === 0 && o.sacada !== false) { R(c, wx - 3, wy + 16, ww + 6, 2, '#2a2a2e'); for (let b = 0; b < ww + 6; b += 3) R(c, wx - 3 + b, wy + 10, 1, 6, '#2a2a2e'); } } }
    if (o.porta !== false) { const dx = x + w / 2 - 6; R(c, dx - 1, gy - 26, 14, 26, '#f2ecd8'); R(c, dx, gy - 25, 12, 25, o.portaCor || '#6a3a1a'); R(c, dx + 6, gy - 25, 1, 25, '#3a1a0a'); }
    if (o.letreiro) { R(c, x + 4, gy - 40, w - 8, 9, o.letreiroCor || '#2a1a10'); txt(c, o.letreiro, x + w / 2, gy - 35, '#ffe9b0', 6); } };
  // carrinho/barraca de feira
  K.banca = (c, x, w, lona, coisas, seed) => { R(c, x, 186, w, 4, shadeHex(lona, .8)); for (let k = 0; k < w; k += 6) R(c, x + k, 186, 3, 4, '#f2efe6'); R(c, x, 190, w, 2, shadeHex(lona, .6)); R(c, x + 2, 192, 2, 20, '#5a4a3a'); R(c, x + w - 4, 192, 2, 20, '#5a4a3a'); R(c, x, 200, w, 6, '#8a6a48'); R(c, x, 200, w, 1, '#a88a62');
    for (let k = 0; k < w - 6; k += 4) { const col = coisas[(k / 4 + seed) % coisas.length]; ell(c, x + 4 + k, 198 - (k % 8 ? 0 : 2), 2, 2, col); } };
  // gente pequena ao fundo (2 tons, anda) — usa a pessoa da Campanha 2
  K.gente = (c, x, y, i) => { try { A.pessoa(c, x, y, i); } catch (e) { R(c, x, y - 12, 4, 12, '#5a4a3a'); } };
  // ônibus (frente para a direita), luzes acesas à noite
  K.onibus = (c, x, y, cor = '#2c6ab8', nome = 'ITABUNA', farol = 0, t = 0) => { R(c, x, y - 40, 120, 34, '#1c1c22'); R(c, x + 1, y - 39, 118, 32, '#eef2f4'); R(c, x + 1, y - 18, 118, 8, cor); R(c, x + 1, y - 10, 118, 3, '#e8c24c');
    for (let k = 0; k < 7; k++) { R(c, x + 6 + k * 15, y - 35, 12, 12, '#2a3a4a'); R(c, x + 7 + k * 15, y - 34, 4, 3, 'rgba(255,255,255,.35)'); }
    R(c, x + 108, y - 36, 10, 22, '#2a3a4a'); R(c, x + 2, y - 37, 30, 4, '#14161c'); px(c, nome, x + 17, y - 36, '#ff9a3a', { s: 1 });
    for (const wx of [x + 18, x + 96]) { ell(c, wx, y - 5, 6, 6, '#1a1a1a'); ell(c, wx, y - 5, 3, 3, '#9a9a96'); }
    R(c, x + 117, y - 12, 3, 3, farol ? '#fff2b0' : '#c8c8b0'); R(c, x, y - 12, 2, 3, '#c42a1a'); };
  // coqueiro e cacaueiro da parte 1
  K.coqueiro = (...a) => IC().coqueiro?.(...a);
  K.cacaueiro = (...a) => IC().cacaueiro?.(...a);
  // pombos/aves pousadas
  K.pombos = (c, x, y, n, t) => { for (let i = 0; i < n; i++) { const j = Math.sin(t * 5 + i * 1.3) > .8 ? 1 : 0; R(c, x + i * 7, y - j, 4, 2, '#8a9096'); R(c, x + i * 7 + 3, y - 1 - j, 2, 2, '#6a7076'); } };
  K.gaivotas = (c, t, n = 5, y = 40, seed = 0) => { for (let i = 0; i < n; i++) { const x = ((hash(i + seed) * 600 + t * (14 + i * 3)) % 640) - 80, yy = y + i * 9 + Math.sin(t + i) * 7, f = Math.sin(t * 8 + i) > 0 ? 1 : 0; R(c, x - 4, yy - f, 3, 1, '#f2f2ee'); R(c, x + 2, yy - f, 3, 1, '#f2f2ee'); R(c, x - 1, yy, 3, 2, '#e8e8e2'); } };
  // contêiner de navio (pode virar plataforma)
  K.conteiner = (c, x, y, w, h, col, seed = 0, rotulo = '') => { R(c, x - 1, y - 1, w + 2, h + 2, '#1a1a1e'); R(c, x, y, w, h, col); for (let k = 2; k < w - 1; k += 3) R(c, x + k, y + 1, 1, h - 2, shadeHex(col, .78)); R(c, x, y, w, 1, shadeHex(col, 1.25)); R(c, x + w - 6, y + 2, 1, h - 4, '#c8c8c0'); R(c, x + w - 9, y + 2, 1, h - 4, '#c8c8c0'); if (rotulo) { R(c, x + 4, y + h / 2 - 3, rotulo.length * 4 + 4, 7, '#f2efe6'); px(c, rotulo, x + 6 + rotulo.length * 2, y + h / 2 - 2, shadeHex(col, .6), { s: 1 }); } };
  // fogo/fogueira animada
  K.fogo = (c, x, y, t, s = 1) => { for (let i = 0; i < 10; i++) { const q = (t * 2.2 + i / 10) % 1, xx = x + Math.sin(i * 2.1 + t * 7) * 3 * s * (1 - q), yy = y - q * 14 * s, w = (4 - q * 3) * s; R(c, xx - w / 2, yy, w, w, q < .3 ? '#fff2a0' : q < .6 ? '#ffa23a' : '#d8402a'); } };
  K.fumaca = (c, x, y, t, n = 6, cor = '150,150,150', s = 1) => { for (let i = 0; i < n; i++) { const q = (t * .25 + i / n) % 1; const r = (3 + q * 9) * s; window.IlheusPx.elipse(c, x + Math.sin(t + i) * 4 + q * 14, y - q * 50 * s, r, r * .9, `rgba(${cor},${(1 - q) * .45})`, 1); } };
  // papel voando (casa revirada, rua)
  K.papeis = (c, t, camL, n, x0, x1, seed = 0) => { for (let i = 0; i < n; i++) { const wx = x0 + hash(i + seed) * (x1 - x0), sx = wx - camL; if (!vis(sx, 20)) continue; const q = (t * (.2 + hash(i + 5) * .2) + hash(i + 9)) % 1, voa = hash(i + 3) > .6;
    const y = voa ? 140 + Math.sin(q * TAU) * 30 + q * 60 : 214 + hash(i + 4) * 6, x = sx + (voa ? Math.sin(t * 1.3 + i) * 18 : 0), rot = voa ? Math.sin(t * 3 + i) : 0;
    R(c, x, y, rot > 0 ? 6 : 5, rot > .5 ? 3 : 4, '#f2efe6'); R(c, x + 1, y + 1, 3, 1, '#9aa0a6'); } };
  // plataformas
  K.PLAT = {
    caixote: (c, x, y, w, t, sd) => { R(c, x - 1, y - 1, w + 2, 14, '#2a1a10'); for (let k = 0; k < w; k += 16) { R(c, x + k, y, 15, 12, pick(['#a8784a', '#9a6a3e', '#b88a58'], sd + k)); R(c, x + k, y, 15, 1, '#c8a070'); limb(c, [[x + k + 1, y + 1], [x + k + 14, y + 11]], 1, '#6a4a2a'); } for (const px2 of [x + 4, x + w - 8]) R(c, px2, y + 12, 4, 220 - y - 12, '#5a4030'); },
    metal: (c, x, y, w, t, sd) => { R(c, x - 1, y - 1, w + 2, 8, '#1c1e22'); R(c, x, y, w, 6, '#6a7076'); R(c, x, y, w, 1, '#a8b0b6'); for (let k = 2; k < w; k += 6) R(c, x + k, y + 2, 2, 2, '#3a3e44'); for (const px2 of [x + 4, x + w - 8]) { R(c, px2, y + 6, 3, 220 - y - 6, '#4a4e54'); for (let yy = y + 10; yy < 218; yy += 10) limb(c, [[px2, yy], [px2 + 3, yy + 8]], 1, '#3a3e44'); } },
    pedra: (c, x, y, w, t, sd) => { ell(c, x + w / 2, y + 8, w / 2 + 2, 10, '#3a3a36'); ell(c, x + w / 2, y + 6, w / 2, 9, '#8a8a80'); R(c, x + 4, y, w - 8, 3, '#a6a69a'); R(c, x + w * .3, y + 4, w * .2, 2, '#76766c'); for (let k = 0; k < w; k += 9) R(c, x + k + 3, y - 2 - (k % 2), 3, 2, '#4f8a34'); },
    madeira: (c, x, y, w, t, sd) => { R(c, x - 2, y - 2, w + 4, 14, '#3a2414'); R(c, x, y, w, 10, '#8a6a48'); R(c, x, y, w, 2, '#a88a62'); for (let k = 0; k < w; k += 10) R(c, x + k, y, 1, 10, '#5a3e26'); for (const px2 of [x + 6, x + w - 12]) R(c, px2, y + 10, 5, 220 - y - 10, '#5a4030'); },
    luxo: (c, x, y, w, t, sd) => { R(c, x - 2, y - 2, w + 4, 10, '#2a1a10'); R(c, x, y, w, 8, '#7a2a2a'); R(c, x, y, w, 2, '#e8c24c'); for (let k = 6; k < w - 4; k += 12) R(c, x + k, y + 3, 4, 2, '#e8c24c'); for (const px2 of [x + 6, x + w - 10]) { R(c, px2, y + 8, 4, 220 - y - 8, '#e8c24c'); R(c, px2 + 1, y + 8, 1, 220 - y - 8, '#fff2b0'); } }
  };
  const REG = CC.registrar, CAMS = window.CampanhaCamadas, PL = window.CampanhaPlantas;
  function registrar(def, plats) { const d0 = def.draw; (window.IlheusDefs = window.IlheusDefs || {})[def.id] = { d: { grupo: 'ilheus', ...def }, l: { platforms: plats || [], gaps: [] } }; REG({ grupo: 'ilheus', ...def, draw: (c, s, t, camL) => { d0(c, s, t, camL); try { window.IlheusDecor?.(c, s, t, camL, def.id); } catch (e) {} try { window.IlheusFirma?.(c, s, t, camL, def.id); } catch (e) {} } }, { platforms: plats || [], gaps: [] }); }

  /* =====================================================================
     63 · CASA DA ROÇA POR DENTRO (ITABUNA) — revirada, papéis por todo lado
     ===================================================================== */
  const CASA = { W: 900, SALA: 40, COZ: 260, QUARTO: 480, OFI: 700, NOTA: 90 };
  let casaMid = null;
  function buildCasa() {
    const W = CASA.W, [cv, c] = mk(W, LH);
    // forro de madeira e paredes caiadas com rodapé de azulejo
    for (let y = 0; y < 24; y++) R(c, 0, y, W, 1, y % 6 === 5 ? '#4a3420' : '#7a5a38'); for (let x = 0; x < W; x += 22) R(c, x, 0, 1, 24, '#5a3e26');
    R(c, 0, 24, W, 3, '#3a2818');
    for (const [x0, x1, col] of [[0, 230, '#e8dcc0'], [230, 450, '#d8e4d0'], [450, 670, '#e4d0c8'], [670, 900, '#c8ccd4']]) { A.plaster(c, x0, 27, x1 - x0, 177, col, x0); R(c, x0, 170, x1 - x0, 34, shadeHex(col, .9)); A.azulejo(c, x0, 172, x1 - x0, 32, '#5a8ab0', '#e8eef2'); R(c, x0, 170, x1 - x0, 2, '#3a5a7a'); }
    // portas/vãos entre os cômodos
    for (const x of [230, 450, 670]) { R(c, x - 14, 70, 28, 134, '#3a2818'); R(c, x - 12, 72, 24, 132, '#1e140c'); R(c, x - 12, 72, 24, 4, '#2a1c12'); }
    // chão de taco/cimento queimado vermelho
    for (let y = 204; y < 220; y++) R(c, 0, y, W, 1, css(mixq([.56, .24, .18], [.42, .16, .12], (y - 204) / 16)));
    for (let x = 0; x < W; x += 24) R(c, x, 204, 1, 16, '#5a1e14'); R(c, 0, 204, W, 1, '#8a3a2a');
    for (let y = 220; y < LH; y++) R(c, 0, y, W, 1, css(mixq([.5, .2, .15], [.24, .1, .08], (y - 220) / 50))); for (let x = 0; x < W; x += 30) R(c, x + (x % 60 ? 15 : 0), 220, 1, 50, 'rgba(0,0,0,.18)');
    // SALA: sofá rasgado, TV caída, estante derrubada, quadro torto da família
    { const x = 30; R(c, x, 176, 74, 28, '#2a1a10'); R(c, x + 2, 178, 70, 24, '#7a3a2a'); R(c, x + 2, 178, 70, 4, '#9a4a36'); for (let k = 0; k < 4; k++) R(c, x + 10 + k * 16, 186, 6, 2, '#e8d8b8'); R(c, x + 20, 184, 10, 6, '#f2e8d0'); limb(c, [[x + 40, 182], [x + 52, 196]], 1, '#3a1a10'); // espuma saindo do rasgo
      R(c, x + 100, 196, 34, 8, '#1a1a1e'); R(c, x + 100, 196, 34, 2, '#3a3a40'); limb(c, [[x + 104, 194], [x + 124, 186]], 1, '#9a9a96'); // TV de cara no chão
      R(c, x + 140, 150, 12, 54, '#5a3a20'); for (let k = 0; k < 4; k++) R(c, x + 140, 154 + k * 13, 40, 2, '#5a3a20'); // estante
      for (let k = 0; k < 9; k++) R(c, x + 142 + hash(k) * 36, 198 + hash(k + 1) * 4, 4 + hash(k + 2) * 4, 3, pick(['#c43c3a', '#2c6ab8', '#e8c24c', '#3c8a3a'], k)); // livros no chão
      // quadro torto: Seu Edilson e o Da Roça pequeno
      c.save(); c.translate(x + 60, 110); c.rotate(-.18); R(c, -20, -15, 40, 30, '#5a3a20'); R(c, -18, -13, 36, 26, '#d8e8f0'); R(c, -14, -2, 8, 12, '#3c7a5a'); ell(c, -10, -6, 4, 4, '#c68a5e'); R(c, -12, -7, 6, 1, '#2a2a2a'); R(c, 4, 2, 6, 8, '#c8702a'); ell(c, 7, -1, 3, 3, '#c68a5e'); R(c, 3, -5, 8, 2, '#e2c878'); c.restore();
      R(c, x + 58, 92, 1, 6, '#3a2818'); }
    // COZINHA: fogão a lenha, armário aberto, panelas e pratos quebrados
    { const x = 250; R(c, x, 160, 60, 44, '#9a948a'); R(c, x, 160, 60, 3, '#c8c0b0'); R(c, x + 4, 166, 52, 14, '#2a2a2a'); for (let k = 0; k < 3; k++) { ell(c, x + 12 + k * 18, 166, 6, 2, '#1a1a1a'); } R(c, x + 8, 184, 18, 12, '#1a1010'); R(c, x + 42, 100, 8, 60, '#7a756a');
      R(c, x + 80, 90, 70, 44, '#6a4a2a'); R(c, x + 82, 92, 32, 40, '#3a2818'); R(c, x + 116, 92, 32, 40, '#3a2818'); limb(c, [[x + 82, 92], [x + 70, 102], [x + 70, 132]], 1, '#8a6a48'); // portinhas escancaradas
      for (let k = 0; k < 6; k++) { ell(c, x + 90 + k * 14, 210, 5, 2, '#f2efe6'); R(c, x + 86 + k * 14, 208, 3, 2, '#d8d0c0'); } ell(c, x + 170, 206, 9, 4, '#5a5a5e'); R(c, x + 160, 204, 5, 2, '#3a3a3e');
      R(c, x + 160, 150, 40, 54, '#e8e4dc'); R(c, x + 160, 150, 40, 2, '#ffffff'); R(c, x + 196, 160, 2, 12, '#9a9a96'); R(c, x + 162, 180, 36, 1, '#c8c4bc'); } // geladeira
    // QUARTO DO PAI: cama revirada, colchão rasgado, armário aberto, capacete e cinto de eletricista
    { const x = 470; R(c, x, 180, 90, 24, '#5a3a20'); R(c, x + 2, 174, 86, 10, '#e8e0d0'); limb(c, [[x + 10, 174], [x + 30, 164], [x + 60, 170]], 2, '#c8c0b0'); for (let k = 0; k < 8; k++) R(c, x + 6 + hash(k + 40) * 80, 176 + hash(k + 41) * 6, 3, 2, '#f2efe6');
      R(c, x + 110, 70, 70, 134, '#4a3020'); R(c, x + 112, 72, 33, 130, '#1e140c'); R(c, x + 146, 72, 32, 130, '#1e140c'); for (let k = 0; k < 6; k++) R(c, x + 114 + hash(k + 50) * 26, 100 + k * 14, 12, 6, pick(['#3c7a5a', '#3a4a62', '#e8e0d0', '#7a3a2a'], k)); // roupas caídas
      // o uniforme e o capacete amarelo de eletricista, pendurados (o disfarce de anos)
      R(c, x + 190, 96, 2, 6, '#3a2818'); ell(c, x + 191, 106, 9, 6, '#f2c018'); R(c, x + 182, 108, 18, 2, '#c89a10'); R(c, x + 186, 116, 12, 30, '#e87a1a'); R(c, x + 186, 126, 12, 2, '#e8e8e0'); px(c, 'COELBA?', x + 192, 135, '#3a2a10', { s: 1 });
      R(c, x + 30, 120, 34, 26, '#2a3a4a'); R(c, x + 32, 122, 30, 22, '#8ec4e8'); R(c, x + 46, 122, 1, 22, '#2a3a4a'); R(c, x + 32, 133, 30, 1, '#2a3a4a'); } // janela
    // OFICINA ESCONDIDA: estante arrastada revelando a parede de projetos do motor
    { const x = 690; R(c, x, 60, 150, 110, '#2a2018'); for (let k = 0; k < 7; k++) { const bx = x + 6 + (k % 4) * 36, by = 66 + Math.floor(k / 4) * 50; R(c, bx, by, 30, 40, '#d8e2ee'); for (let l = 0; l < 6; l++) R(c, bx + 3, by + 4 + l * 6, 10 + hash(k * 9 + l) * 14, 1, '#2c5aa8'); ell(c, bx + 18, by + 22, 7, 7, '#2c5aa8'); ell(c, bx + 18, by + 22, 5, 5, '#d8e2ee'); R(c, bx + 17, by + 15, 2, 14, '#2c5aa8'); }
      limb(c, [[x + 30, 90], [x + 70, 110], [x + 110, 80], [x + 130, 130]], 1, '#c42a1a'); // barbante vermelho ligando os projetos
      R(c, x + 160, 120, 14, 84, '#5a3a20'); c.save(); c.translate(x + 168, 204); c.rotate(.35); R(c, -6, -80, 12, 80, '#5a3a20'); c.restore(); // estante empurrada
      R(c, x + 20, 184, 80, 6, '#6a4a2a'); R(c, x + 24, 190, 4, 14, '#5a3a20'); R(c, x + 92, 190, 4, 14, '#5a3a20'); R(c, x + 40, 176, 22, 8, '#c43c3a'); R(c, x + 42, 174, 18, 2, '#e85a4a'); px(c, 'FERRAM.', x + 51, 179, '#ffe9b0', { s: 1 }); } // caixa de ferramentas
    // janela quebrada da sala (o vento entra por aqui)
    { const x = 170; R(c, x, 80, 40, 40, '#3a2818'); R(c, x + 2, 82, 36, 36, '#2a3a5a'); limb(c, [[x + 6, 84], [x + 16, 100], [x + 10, 116]], 1, '#cfe2f0'); limb(c, [[x + 16, 100], [x + 34, 96]], 1, '#cfe2f0'); }
    return cv;
  }
  function casa(c, s, t, camL) {
    if (!casaMid) casaMid = buildCasa(); c.drawImage(casaMid, camL, 0, LW, LH, 0, 0, LW, LH);
    // cortina batendo na janela quebrada e a lâmpada balançando
    { const x = 170 - camL; for (let k = 0; k < 8; k++) { const sway = Math.sin(t * 2.4 + k * .4) * (3 + k * .6); R(c, x - 6 + sway * (k / 8), 78 + k * 5, 6, 5, k % 2 ? '#c8a0b0' : '#d8b0c0'); } }
    for (const lx of [120, 360, 560, 780]) { const sx = lx - camL; if (!vis(sx, 40)) continue; const a = Math.sin(t * 1.6 + lx) * .22, ex = sx + Math.sin(a) * 30, ey = 24 + Math.cos(a) * 30; limb(c, [[sx, 24], [ex, ey]], 1, '#2a2a2a'); R(c, ex - 3, ey, 6, 5, '#f2e8b0'); R(c, ex - 1, ey + 5, 2, 2, '#fff8d0'); }
    // poeira no feixe de luz da janela
    for (let i = 0; i < 26; i++) { const x = 180 - camL + 20 + hash(i) * 120 + Math.sin(t * .6 + i) * 6, y = 90 + ((hash(i + 1) * 120 + t * 4) % 120); R(c, x, y, 1, 1, 'rgba(255,240,200,.45)'); }
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,220,160,.07)'; window.IlheusPx.poli(c, [[172 - camL, 82], [212 - camL, 82], [330 - camL, 220], [250 - camL, 220]], null, 1); c.restore();
    K.papeis(c, t, camL, 60, 0, CASA.W, 3);
    // a nota fiscal brilhando perto da porta (pista)
    { const sx = CASA.NOTA - camL; if (vis(sx) && !window.Ilheus?.pegou?.('nota')) { const g = .5 + Math.sin(t * 4) * .5; R(c, sx - 5, 212, 10, 6, '#f6f2e0'); R(c, sx - 4, 213, 6, 1, '#7a7a76'); R(c, sx - 4, 215, 8, 1, '#7a7a76'); c.globalAlpha = g * .6; R(c, sx - 7, 210, 14, 10, '#ffe24a'); c.globalAlpha = 1; } }
    // gato da vizinha olhando a bagunça
    { const sx = 400 - camL; if (vis(sx)) { A.gato(c, sx, 204 - (Math.sin(t * .8) > .9 ? 1 : 0), '#e8a040'); } }
  }
  function casaLights(g, s, t, camL) { for (const lx of [120, 360, 560, 780]) { const sx = lx - camL; if (vis(sx, 120)) lightAdd(sx, 60, .55, 70); } }
  registrar({ id: 63, key: 'casa-roca', nome: 'Casa da Roça (por dentro)', lugar: 'Itabuna · a casa do Seu Edilson, revirada', width: CASA.W * 2, draw: casa, lights: casaLights, amb: indoor(.62), plat: K.PLAT.caixote,
    interact: [['crate', 520], ['crate', 548, 1], ['pot', 640], ['bucket', 960], ['trash', 1180]] }, [[300, 384, 120], [1200, 360, 140], [1480, 330, 110]]);

  /* =====================================================================
     64 · RODOVIÁRIA DE ITABUNA (noite) e 65 · RODOVIÁRIA DE ILHÉUS (manhã)
     ===================================================================== */
  const ROD = { W: 1400 };
  const rodMid = {};
  function buildRodo(id) {
    const W = id === 64 ? ROD.W : 1900, [cv, c] = mk(W, LH), ilheus = id === 65;
    // prédio do terminal: marquise comprida, pilares, guichês e painel de horários
    R(c, 0, 92, W, 120, ilheus ? '#e8e2d2' : '#d8d4c8'); for (let i = 0; i < W * 2; i++) R(c, hash(i) * W, 92 + hash(i + 1) * 120, 1, 1, 'rgba(0,0,0,.05)');
    R(c, 0, 80, W, 14, ilheus ? '#2c8a6a' : '#2c5a9e'); R(c, 0, 80, W, 2, '#ffffff55'); R(c, 0, 94, W, 4, '#3a3a3e');
    txt(c, ilheus ? 'TERMINAL RODOVIARIO DE ILHEUS' : 'RODOVIARIA DE ITABUNA', W / 2, 87, '#ffffff', 8);
    for (let x = 30; x < W; x += 110) { R(c, x, 98, 8, 114, '#b8b4a8'); R(c, x, 98, 2, 114, '#d8d4c8'); }
    for (let k = 0; k < 6; k++) { const gx = 140 + k * 90; R(c, gx, 120, 70, 52, '#3a3a3e'); R(c, gx + 2, 122, 66, 26, '#8ec4e8'); R(c, gx + 2, 148, 66, 4, '#5a5a5e'); R(c, gx, 110, 70, 10, pick(['#c43c3a', '#2c6ab8', '#e8833a', '#3c8a3a', '#7a3a8a', '#c8a020'], k + id)); txt(c, ['AGUIA', 'ROTA', 'SAO JORGE', 'CACAU EXPRESS', 'BAIANINHA', 'LITORAL'][k], gx + 35, 115, '#ffffff', 6); R(c, gx + 20, 158, 30, 14, '#e8e2d2'); }
    // painel de horários (os letreiros mudam no draw)
    R(c, W - 330, 108, 150, 60, '#14161c'); R(c, W - 328, 110, 146, 56, '#1e2228'); txt(c, 'PARTIDAS', W - 255, 115, '#ffd24a', 6);
    // bancos de espera e lanchonete
    for (let x = 80; x < W - 80; x += 170) A.bench(c, x, 210, 36, '#5a6a7a', '#8a9aaa');
    R(c, W - 160, 128, 120, 84, '#c8702a'); R(c, W - 158, 130, 116, 30, '#f2e8c8'); txt(c, ilheus ? 'PASTEL DO PORTO' : 'CAFE DA RODO', W - 100, 122, '#ffffff', 6); R(c, W - 160, 118, 120, 10, '#8a3a1a'); for (let k = 0; k < 8; k++) R(c, W - 150 + k * 13, 136, 8, 10, pick(['#e8c24c', '#c8702a', '#f2efe6'], k));
    // plataformas de embarque: chão de concreto com faixa amarela, depois o asfalto
    R(c, 0, 212, W, 8, '#a8a49a'); R(c, 0, 212, W, 1, '#d8d4c8'); for (let x = 0; x < W; x += 6) R(c, x, 216, 3, 2, '#e8c24c');
    for (let y = 220; y < LH; y++) R(c, 0, y, W, 1, css(mixq([.36, .36, .38], [.22, .22, .24], (y - 220) / 50))); for (let x = 0; x < W; x += 40) R(c, x, 244, 20, 2, '#d8d4c8');
    for (let x = 40; x < W; x += 220) { R(c, x, 222, 2, 18, '#e8e2d2'); px(c, String(1 + Math.floor(x / 220)), x + 8, 226, '#e8e2d2', { s: 1 }); }
    if (ilheus) { for (let x = 60; x < W; x += 300) { R(c, x, 60, 3, 32, '#8a6a48'); } }
    return cv;
  }
  function rodo(id) { return (c, s, t, camL) => {
    const ilheus = id === 65, W = ilheus ? 1900 : ROD.W, nt = night(s);
    sky(c, s, t, camL); K.nuvens(c, s, t, camL, 4, 18);
    if (ilheus) { for (let i = 0; i < 10; i++) { const wx = 40 + i * 190, sx = wx - camL * .6; if (vis(sx, 60)) K.coqueiro(c, sx, 96, 50 + hash(i) * 20, (hash(i + 1) - .5) * .6, t, i, .9); } }
    else { R(c, 0, 50, LW, 46, 'rgba(20,24,40,.0)'); for (let i = 0; i < 16; i++) { const x = ((i * 64 - camL * .3) % 1024 + 1024) % 1024 - 60; R(c, x, 60 + hash(i) * 10, 40, 40, '#2a2e40'); for (let k = 0; k < 6; k++) if (hash(i * 9 + k) > .4) R(c, x + 4 + (k % 3) * 12, 66 + Math.floor(k / 3) * 12, 4, 4, nt > .3 ? '#ffd27a' : '#5a6a7a'); } }
    if (!rodMid[id]) rodMid[id] = buildRodo(id); c.drawImage(rodMid[id], camL, 0, LW, LH, 0, 0, LW, LH);
    // painel de horários piscando
    { const sx = W - 330 - camL; if (vis(sx, 160)) { const dest = ilheus ? ['ITABUNA 08:10', 'OLIVENCA 08:30', 'SALVADOR 09:00', 'CANAVIEIRAS 09:40'] : ['ILHEUS 21:40', 'SALVADOR 22:00', 'CONQUISTA 22:30', 'UNA 23:10']; dest.forEach((d, k) => { const on = Math.floor(t * 2 + k) % 9 !== 0; txt(c, on ? d : '----------', sx + 75, 126 + k * 10, k === 0 && Math.sin(t * 6) > 0 ? '#ffffff' : '#ffb84a', 6); }); } }
    // ônibus estacionados (o primeiro liga e desliga o motor)
    for (let i = 0; i < 4; i++) { const wx = 120 + i * 320, sx = wx - camL; if (!vis(sx, 140)) continue; K.onibus(c, sx, 252 + (i === 0 ? Math.sin(t * 30) * .4 : 0), pick(['#2c6ab8', '#c43c3a', '#3c8a3a', '#e8833a'], i + id), ilheus ? ['ITABUNA', 'SALVADOR', 'OLIVENCA', 'URUCUCA'][i] : ['ILHEUS', 'SALVADOR', 'CONQUISTA', 'UNA'][i], nt > .3, t);
      if (i === 0) K.fumaca(c, sx - 4, 244, t, 5, '120,120,120', .6); }
    // gente esperando e andando
    for (let i = 0; i < 14; i++) { const wx = ((hash(i + id) * W + t * (6 + i % 4) * (i % 2 ? 1 : -1)) % W + W) % W, sx = wx - camL; if (vis(sx, 10)) K.gente(c, sx, 210, i + id * 3); }
    K.pombos(c, 300 - camL, 211, 6, t);
    // relógio da rodoviária
    { const sx = W / 2 - camL; if (vis(sx, 30)) { ell(c, sx, 62, 10, 10, '#2a2a2e'); ell(c, sx, 62, 8, 8, '#f2efe6'); const h = (s.h || (ilheus ? 8 : 21.4)) / 12 * TAU, m = ((s.h || 0) % 1) * TAU; limb(c, [[sx, 62], [sx + Math.sin(h) * 4, 62 - Math.cos(h) * 4]], 1, '#1a1a1a'); limb(c, [[sx, 62], [sx + Math.sin(m) * 6, 62 - Math.cos(m) * 6]], 1, '#1a1a1a'); R(c, sx - 1, 72, 2, 8, '#3a3a3e'); } }
    if (ilheus) K.gaivotas(c, t, 4, 30, 2);
  }; }
  function rodoLights(id) { return (g, s, t, camL) => { const a = night(s), W = id === 65 ? 1900 : ROD.W; if (a < .05) return; for (let x = 30; x < W; x += 110) { const sx = x - camL; if (vis(sx, 100)) lightAdd(sx + 4, 100, .65 * a, 70); } for (let i = 0; i < 4; i++) { const sx = 120 + i * 320 + 118 - camL; if (vis(sx, 120)) lightAdd(sx, 240, .5 * a, 40); } }; }
  registrar({ id: 64, key: 'rodoviaria-itabuna', nome: 'Rodoviária de Itabuna', lugar: 'Terminal de ônibus, à noite: a passagem para Ilhéus', width: ROD.W * 2, draw: rodo(64), lights: rodoLights(64), plat: K.PLAT.metal,
    interact: [['trash', 500], ['trash', 1700], ['crate', 2300], ['crate', 2328, 1]] }, [[900, 384, 140], [1500, 384, 140]]);
  registrar({ id: 65, key: 'rodoviaria-ilheus', nome: 'Rodoviária de Ilhéus', lugar: 'O terminal de Ilhéus, de manhã cedo', width: 1900 * 2, draw: rodo(65), lights: rodoLights(65), plat: K.PLAT.metal,
    interact: [['trash', 600], ['trash', 2100], ['crate', 1500], ['crate', 1528, 1], ['cone', 3000], ['cone', 3060]] }, [[1100, 384, 140], [1300, 328, 140], [2400, 384, 140], [2600, 328, 130]]);

  /* =====================================================================
     66 · PRAIA DO CRISTO (a estátua de braços abertos de frente para a baía)
     ===================================================================== */
  const CRI = { W: 2200, CRISTO: 1100 };
  let criMid = null, criFar = null;
  function buildCriFar() { const T = 964, [cv, c] = mk(T, LH); // o Pontal do outro lado da baía e a ponte ao longe
    for (let x = 0; x < T; x++) { const y = Math.round(112 + Math.sin(x / T * TAU * 2) * 6 + Math.sin(x / T * TAU * 9) * 2); R(c, x, y, 1, 128 - y, '#5f8a62'); R(c, x, y, 1, 1, '#82ac7a'); }
    for (let i = 0; i < 60; i++) { const x = hash(i + 4) * T, y = 114 + hash(i + 5) * 10; R(c, x, y, 4, 3, pick(['#f2efe6', '#f2c8a0', '#a8d0e8', '#e8a0a0'], i)); R(c, x - 1, y - 1, 6, 1, '#b8583a'); }
    const px0 = 600; R(c, px0, 72, 3, 50, '#e8e8e4'); for (let k = 0; k < 9; k++) { limb(c, [[px0 + 1, 74 + k * 3], [px0 - 30 - k * 14, 118]], 1, 'rgba(240,240,236,.7)'); limb(c, [[px0 + 1, 74 + k * 3], [px0 + 30 + k * 14, 118]], 1, 'rgba(240,240,236,.7)'); } R(c, px0 - 170, 116, 340, 3, '#c8c8c4');
    return cv; }
  function buildCri() { const W = CRI.W, [cv, c] = mk(W, LH);
    // muro da orla da baía e o calçadão
    for (let y = 196; y < 204; y++) R(c, 0, y, W, 1, '#c8c0a8'); R(c, 0, 196, W, 1, '#e8e0c8'); for (let x = 0; x < W; x += 12) R(c, x, 197, 1, 7, '#a8a08a');
    A.pedraPortuguesa(c, W, 204); for (let y = 220; y < LH; y++) R(c, 0, y, W, 1, css(mixq([.86, .78, .6], [.74, .64, .46], (y - 220) / 50)));
    for (let i = 0; i < W / 2; i++) R(c, hash(i) * W, 222 + hash(i + 1) * 46, 1, 1, pick(['#c8b48a', '#f2e8c8', '#a8946a'], i));
    // o Cristo sobre o pedestal de pedra, de braços abertos para a baía
    { const x = CRI.CRISTO; ell(c, x, 200, 40, 10, '#7a7a70'); R(c, x - 26, 150, 52, 50, '#9a968a'); R(c, x - 26, 150, 52, 3, '#c8c4b8'); for (let k = 0; k < 6; k++) R(c, x - 24 + k * 9, 156, 7, 40, shadeHex('#9a968a', .92 + (k % 2) * .1)); R(c, x - 30, 146, 60, 6, '#b8b4a8');
      R(c, x - 6, 74, 12, 72, '#e8e6de'); R(c, x - 6, 74, 3, 72, '#ffffff'); R(c, x + 3, 74, 3, 72, '#c8c6be'); for (let k = 0; k < 6; k++) R(c, x - 5 + k * 2, 110, 1, 36, '#d8d6ce'); // túnica
      R(c, x - 44, 80, 88, 7, '#e8e6de'); R(c, x - 44, 80, 88, 2, '#ffffff'); R(c, x - 48, 81, 5, 5, '#d8d6ce'); R(c, x + 43, 81, 5, 5, '#d8d6ce'); // braços abertos
      ell(c, x, 68, 6, 7, '#e8e6de'); R(c, x - 5, 61, 10, 5, '#d8d6ce'); txt(c, 'PRAIA DO CRISTO', x, 176, '#3a3a36', 6); }
    for (let i = 0; i < 14; i++) { const x = 60 + i * 150; if (Math.abs(x - CRI.CRISTO) < 80) continue; K.poste(c, x, 206); }
    for (let i = 0; i < 9; i++) { const x = 140 + i * 230; if (Math.abs(x - CRI.CRISTO) < 120) continue; R(c, x, 186, 30, 18, '#c8702a'); R(c, x - 4, 180, 38, 7, pick(['#e8433a', '#2c6ab8', '#3c8a3a'], i)); txt(c, ['COCO', 'PICOLE', 'ACAI', 'MILHO', 'CALDO', 'ACARAJE', 'QUEIJO', 'CAFE', 'SORVETE'][i], x + 15, 192, '#ffffff', 5); }
    return cv; }
  function cristo(c, s, t, camL) {
    if (!criMid) { criMid = buildCri(); criFar = buildCriFar(); }
    sky(c, s, t, camL); K.nuvens(c, s, t, camL, 5, 16); K.agua(c, s, t, camL, 112, 196, { calmo: true, sol: 330, top: [.3, .6, .66], bot: [.16, .44, .54] });
    tile(c, criFar, camL * .08); haze(c, s, t, camL, 100, 130);
    // barcos fundeados balançando, canoas, um catamarã passando
    for (let i = 0; i < 8; i++) { const wx = 120 + i * 270, sx = wx - camL * .5, y = 150 + (i % 3) * 12 + Math.sin(t * 1.4 + i) * 1.2; if (!vis(sx, 30)) continue; R(c, sx - 10, y, 22, 3, pick(['#f2efe6', '#2c6ab8', '#e8433a', '#3c8a3a'], i)); R(c, sx - 8, y + 3, 18, 2, '#5a3a20'); R(c, sx, y - 12, 1, 12, '#6a4a2a'); if (i % 2) for (let k = 0; k < 10; k++) R(c, sx + 1, y - 11 + k, k * .6, 1, '#f2efe6'); }
    { const sx = ((t * 10) % 1300) - 200 - camL * .3; R(c, sx, 128, 40, 4, '#f2efe6'); R(c, sx + 6, 124, 24, 4, '#2c5a9e'); R(c, sx + 2, 132, 36, 2, 'rgba(255,255,255,.6)'); }
    c.drawImage(criMid, camL, 0, LW, LH, 0, 0, LW, LH);
    // pescadores no muro com a linha balançando e gente na praça
    for (let i = 0; i < 6; i++) { const wx = 200 + i * 340, sx = wx - camL; if (!vis(sx, 40)) continue; R(c, sx, 186, 4, 10, '#3a4a62'); ell(c, sx + 2, 184, 2, 2, '#9a6440'); limb(c, [[sx + 3, 186], [sx + 20, 170]], 1, '#5a3a20'); const by = 200 + Math.sin(t * 2 + i) * 2; limb(c, [[sx + 20, 170], [sx + 26, by]], 1, 'rgba(255,255,255,.5)'); }
    for (let i = 0; i < 16; i++) { const wx = ((hash(i + 66) * CRI.W + t * (7 + i % 5) * (i % 2 ? 1 : -1)) % CRI.W + CRI.W) % CRI.W, sx = wx - camL; if (vis(sx, 10)) K.gente(c, sx, 212, i + 90); }
    // pombos aos pés do Cristo e a rede de vôlei com a bola subindo
    K.pombos(c, CRI.CRISTO - 40 - camL, 205, 9, t);
    { const sx = 1700 - camL; if (vis(sx, 60)) { R(c, sx, 200, 1, 26, '#e8e2d2'); R(c, sx + 50, 200, 1, 26, '#e8e2d2'); for (let k = 0; k < 50; k += 3) R(c, sx + k, 202 + (k % 6 ? 0 : 1), 2, 6, 'rgba(255,255,255,.5)'); const bx = sx + 25 + Math.sin(t * 1.4) * 40, by = 196 - Math.abs(Math.sin(t * 2.8)) * 40; ell(c, bx, by, 2, 2, '#f2efe6'); R(c, bx - 1, by - 1, 1, 1, '#2c6ab8'); } }
    K.gaivotas(c, t, 6, 30, 66);
  }
  function cristoLights(g, s, t, camL) { const a = night(s); if (a < .05) return; for (let i = 0; i < 14; i++) { const sx = 60 + i * 150 - camL; if (vis(sx, 80)) { lampGlow(g, sx - 7, 146, a * .8); lampGlow(g, sx + 9, 146, a * .8); } } const cx = CRI.CRISTO - camL; if (vis(cx, 140)) lightAdd(cx, 70, .9 * a, 130); }
  registrar({ id: 66, key: 'praia-cristo', nome: 'Praia do Cristo', lugar: 'Baía do Pontal · o Cristo de braços abertos', width: CRI.W * 2, draw: cristo, lights: cristoLights, plat: K.PLAT.pedra,
    interact: [['ball', 3400], ['ball', 3460], ['bucket', 800], ['trash', 1500], ['trash', 2900], ['crate', 3900], ['crate', 3928, 1]] }, [[600, 384, 120], [800, 330, 110], [2700, 384, 120], [2900, 330, 110], [3100, 276, 110]]);
  PL?.adicionar?.(66, [['floreira', 1500, 100], ['floreira', 2800, 100], ['capim', 4000, 120]]);

  /* =====================================================================
     67 · PONTE JORGE AMADO (estaiada) — luta em cima do tabuleiro
     ===================================================================== */
  const PON = { W: 2600, TORRE: 1300 };
  let ponMid = null, ponFar = null;
  function buildPonFar() { const T = 964, [cv, c] = mk(T, LH); // o centro de Ilhéus do outro lado: catedral, prédios e morro
    for (let x = 0; x < T; x++) { const y = Math.round(96 + Math.sin(x / T * TAU * 3 + 2) * 9 + Math.sin(x / T * TAU * 11) * 3); R(c, x, y, 1, 136 - y, '#4f7a58'); }
    for (let i = 0; i < 40; i++) { const x = hash(i + 70) * T, w = 10 + hash(i + 71) * 16, h = 14 + hash(i + 72) * 30; R(c, x, 136 - h, w, h, pick(['#e8e2d2', '#d8d0c0', '#f2e8c8', '#c8d8e0'], i)); for (let k = 0; k < h / 6; k++) R(c, x + 2, 136 - h + 3 + k * 6, w - 4, 1, 'rgba(60,80,100,.3)'); }
    R(c, 400, 92, 30, 44, '#f2ecd8'); R(c, 404, 76, 8, 20, '#f2ecd8'); R(c, 418, 76, 8, 20, '#f2ecd8'); ell(c, 415, 88, 10, 7, '#8a9a96');
    return cv; }
  function buildPon() { const W = PON.W, [cv, c] = mk(W, LH);
    // tabuleiro da ponte: guarda-corpo, faixas, mureta de concreto
    for (let y = 204; y < 220; y++) R(c, 0, y, W, 1, css(mixq([.52, .52, .54], [.42, .42, .44], (y - 204) / 16)));
    for (let y = 220; y < LH; y++) R(c, 0, y, W, 1, css(mixq([.34, .34, .36], [.22, .22, .24], (y - 220) / 50))); for (let x = 0; x < W; x += 34) R(c, x, 240, 18, 2, '#f2efe6'); R(c, 0, 262, W, 2, '#e8c24c');
    for (let x = 0; x < W; x += 3) R(c, x, 188, 1, 16, '#c8c8c4'); R(c, 0, 186, W, 3, '#e8e8e4'); R(c, 0, 202, W, 2, '#9a9a96');
    for (let x = 0; x < W; x += 60) { R(c, x, 180, 3, 24, '#9a9a96'); R(c, x - 6, 178, 15, 3, '#5a5a56'); R(c, x - 5, 177, 4, 2, '#f2e8b0'); R(c, x + 4, 177, 4, 2, '#f2e8b0'); }
    // o mastro central e os estais em leque
    { const x = PON.TORRE; R(c, x - 7, 4, 14, 200, '#e8e8e4'); R(c, x - 7, 4, 4, 200, '#ffffff'); R(c, x + 3, 4, 4, 200, '#c8c8c4'); R(c, x - 9, 2, 18, 4, '#d8d8d4');
      for (let k = 0; k < 12; k++) { const yy = 12 + k * 7; limb(c, [[x, yy], [x - 60 - k * 70, 188]], 1, 'rgba(236,236,232,.85)'); limb(c, [[x, yy], [x + 60 + k * 70, 188]], 1, 'rgba(236,236,232,.85)'); }
      R(c, x - 50, 160, 100, 8, '#2c5a9e'); txt(c, 'PONTE JORGE AMADO', x, 164, '#ffffff', 6); }
    return cv; }
  function ponte(c, s, t, camL) {
    if (!ponMid) { ponMid = buildPon(); ponFar = buildPonFar(); }
    const nt = night(s); sky(c, s, t, camL); K.nuvens(c, s, t, camL, 5, 14);
    tile(c, ponFar, camL * .1); haze(c, s, t, camL, 90, 140); K.agua(c, s, t, camL, 136, 186, { top: [.26, .5, .6], bot: [.16, .38, .5], sol: 360, lua: 260 });
    // barcos passando por baixo
    for (let i = 0; i < 3; i++) { const sx = ((t * (8 + i * 4) + i * 400) % 1100) - 200 - camL * .3, y = 160 + i * 8; R(c, sx, y, 26, 3, pick(['#f2efe6', '#c43c3a', '#2c6ab8'], i)); R(c, sx + 2, y + 3, 22, 2, '#3a2a1a'); R(c, sx + 8, y - 6, 8, 6, '#e8e2d2'); R(c, sx - 10, y + 2, 10, 1, 'rgba(255,255,255,.5)'); }
    c.drawImage(ponMid, camL, 0, LW, LH, 0, 0, LW, LH);
    // trânsito na pista de trás (carros e motos passando)
    for (let i = 0; i < 7; i++) { const dir = i % 2 ? 1 : -1, wx = ((hash(i + 67) * PON.W + t * (60 + i * 9) * dir) % PON.W + PON.W) % PON.W, sx = wx - camL; if (!vis(sx, 40)) continue; if (i === 3) { A.moto(c, sx, '#1a1a1e'); continue; } A.carro(c, sx, 216, pick(['#c43c3a', '#e8e2d2', '#2c6ab8', '#3a3a3e', '#e8c24c'], i), dir); if (nt > .3) R(c, sx + (dir > 0 ? 30 : -4), 210, 4, 2, '#fff2b0'); }
    // bandeirolas e pipas sobre a baía
    A.pipas?.(c, t, camL, 7); K.gaivotas(c, t, 5, 24, 67);
    // as luzes de cima dos estais piscando à noite
    if (nt > .2) { const sx = PON.TORRE - camL; if (vis(sx, 40) && Math.sin(t * 3) > 0) R(c, sx - 2, 0, 4, 4, '#ff4a3a'); }
  }
  function ponteLights(g, s, t, camL) { const a = night(s); if (a < .05) return; for (let x = 0; x < PON.W; x += 60) { const sx = x - camL; if (vis(sx, 80)) { lampGlow(g, sx - 3, 178, a * .7); lampGlow(g, sx + 6, 178, a * .7); } } const tx = PON.TORRE - camL; if (vis(tx, 100)) lightAdd(tx, 10, .8 * a, 160); }
  registrar({ id: 67, key: 'ponte-jorge-amado', nome: 'Ponte Jorge Amado', lugar: 'A ponte estaiada sobre a baía do Pontal', width: PON.W * 2, draw: ponte, lights: ponteLights, plat: K.PLAT.metal,
    interact: [['cone', 800], ['cone', 860], ['cone', 2100], ['cone', 2160], ['trash', 3400], ['crate', 4300], ['crate', 4328, 1]] }, [[1000, 384, 130], [1200, 330, 120], [3500, 384, 130], [3700, 330, 120]]);

  /* =====================================================================
     68 · BAR VESÚBIO POR DENTRO (paródia do bar famoso da praça)
     ===================================================================== */
  const BAR = { W: 1300, BALCAO: 300, FUNDO: 1080 };
  let barMid = null;
  function buildBar() { const W = BAR.W, [cv, c] = mk(W, LH);
    for (let y = 0; y < 30; y++) R(c, 0, y, W, 1, y % 5 ? '#e8e0c8' : '#c8c0a8');
    for (let y = 30; y < 204; y++) R(c, 0, y, W, 1, css(mixq([.94, .86, .52], [.86, .72, .36], (y - 30) / 174)));
    for (let i = 0; i < W * 3; i++) R(c, hash(i) * W, 30 + hash(i + 2) * 170, 1, 1, 'rgba(120,80,20,.08)');
    A.azulejo(c, 0, 150, W, 54, '#2c6ab8', '#f2efe6'); R(c, 0, 148, W, 3, '#1d4a8a');
    // piso xadrez
    for (let y = 204; y < LH; y += 8) for (let x = ((y - 204) / 8) % 2 * 8; x < W; x += 16) { R(c, x, y, 8, 8, '#1e1e22'); R(c, x + 8, y, 8, 8, '#e8e2d2'); }
    for (let y = 204; y < LH; y++) R(c, 0, y, W, 1, `rgba(40,20,10,${(y - 204) / 66 * .35})`);
    // balcão de madeira com garrafas na prateleira e o espelho
    { const x = BAR.BALCAO; R(c, x, 60, 260, 70, '#5a3a20'); R(c, x + 6, 64, 248, 40, '#8ab0c0'); R(c, x + 6, 64, 248, 6, '#b8d8e4'); for (let k = 0; k < 3; k++) R(c, x, 104 + k * 9, 260, 2, '#3a2414');
      for (let k = 0; k < 44; k++) { const bx = x + 8 + (k % 22) * 11, by = k < 22 ? 92 : 101 + 9 - 8; R(c, bx, by - 10 - (k % 3) * 2, 4, 10 + (k % 3) * 2, pick(['#3c8a3a', '#7a3a1a', '#c8a020', '#e8e2d2', '#5a2a5a', '#2a5a3a'], k)); R(c, bx + 1, by - 13 - (k % 3) * 2, 2, 3, '#2a2a2a'); }
      R(c, x - 10, 168, 280, 36, '#6a4428'); R(c, x - 12, 164, 284, 6, '#8a5a34'); R(c, x - 12, 164, 284, 1, '#b8844a'); for (let k = 0; k < 8; k++) { R(c, x + 4 + k * 34, 184, 2, 20, '#3a2414'); ell(c, x + 5 + k * 34, 182, 6, 2, '#c43c3a'); } }
    // mesas com toalha xadrez, quadros na parede e a porta dos fundos do escritório
    for (let k = 0; k < 6; k++) { const x = 40 + k * 190; if (x > BAR.BALCAO - 40 && x < BAR.BALCAO + 280) continue; R(c, x, 190, 44, 4, '#c43c3a'); for (let q = 0; q < 44; q += 4) R(c, x + q, 190, 2, 4, '#f2efe6'); R(c, x + 20, 194, 4, 18, '#3a2414'); R(c, x - 8, 196, 8, 14, '#5a3a20'); R(c, x + 44, 196, 8, 14, '#5a3a20'); R(c, x + 10, 184, 4, 6, '#e8c24c'); R(c, x + 28, 183, 3, 7, '#3c8a3a'); }
    for (let k = 0; k < 7; k++) { const x = 30 + k * 180; if (x > BAR.BALCAO - 20 && x < BAR.BALCAO + 270) continue; R(c, x, 70, 30, 40, '#5a3a20'); R(c, x + 2, 72, 26, 36, pick(['#c8a878', '#8ab0c0', '#d8b8a0'], k)); ell(c, x + 15, 84, 5, 6, '#7a5a3a'); R(c, x + 8, 92, 14, 14, '#3a3a3e'); }
    { const x = BAR.FUNDO; R(c, x, 100, 50, 104, '#3a2414'); R(c, x + 3, 103, 44, 101, '#6a1a1a'); R(c, x + 3, 103, 44, 4, '#8a2a2a'); R(c, x + 38, 150, 4, 4, '#e8c24c'); R(c, x - 4, 86, 58, 12, '#1a1a1a'); txt(c, 'PRIVADO', x + 25, 92, '#ff4a3a', 6); }
    txt(c, 'BAR VESUBIO', 160, 44, '#7a2a1a', 12);
    // lambri listrado, plantas, cartazes do bar e a janela para a praça
    for (let x = 0; x < W; x += 12) R(c, x, 30, 2, 118, 'rgba(160,110,40,.12)');
    for (let k = 0; k < 6; k++) { const x = 140 + k * 200; if (x > BAR.BALCAO - 40 && x < BAR.BALCAO + 280) continue; R(c, x, 40, 34, 22, '#f2efe6'); R(c, x + 2, 42, 30, 8, pick(['#c43c3a', '#2c6ab8', '#3c8a3a'], k)); R(c, x + 4, 52, 26, 2, '#6a6a6a'); R(c, x + 4, 56, 18, 2, '#6a6a6a'); }
    for (let k = 0; k < 5; k++) { const x = 100 + k * 260; R(c, x, 186, 14, 18, '#a8502a'); R(c, x, 186, 14, 3, '#c8703a'); for (let q = 0; q < 7; q++) limb(c, [[x + 7, 186], [x + 7 + (q - 3) * 4, 168 + Math.abs(q - 3) * 3]], 2, q % 2 ? '#2e6a2a' : '#4a8a3a'); }
    { const x = 900; R(c, x, 60, 90, 70, '#5a3a20'); R(c, x + 4, 64, 82, 62, '#8ac8e8'); R(c, x + 4, 100, 82, 26, '#c8b8a0'); for (let q = 0; q < 4; q++) R(c, x + 8 + q * 20, 86 - q * 4, 14, 14 + q * 4, pick(['#e8d8c0', '#f2c2a0', '#c8e0c0'], q)); R(c, x + 43, 64, 4, 62, '#5a3a20'); R(c, x + 4, 93, 82, 3, '#5a3a20'); }
    return cv; }
  function bar(c, s, t, camL) {
    if (!barMid) barMid = buildBar(); c.drawImage(barMid, camL, 0, LW, LH, 0, 0, LW, LH);
    // ventiladores de teto girando
    for (let k = 0; k < 6; k++) { const sx = 120 + k * 210 - camL; if (!vis(sx, 40)) continue; R(c, sx - 1, 30, 2, 10, '#3a3a3a'); ell(c, sx, 41, 4, 2, '#5a5a5a'); const a = t * 9 + k; for (let p = 0; p < 3; p++) { const aa = a + p * TAU / 3, ex = sx + Math.cos(aa) * 20; limb(c, [[sx, 41], [ex, 41 + Math.sin(aa) * 2]], 2, '#7a5a3a'); } }
    // garçom passando com a bandeja, fumaça do cigarro de um cliente e o brilho das garrafas
    { const wx = 200 + ((t * 40) % 900), sx = wx - camL; if (vis(sx, 20)) { K.gente(c, sx, 208, 7); R(c, sx - 6, 186, 14, 2, '#c8c8c4'); R(c, sx - 3, 180, 3, 6, '#e8c24c'); R(c, sx + 2, 180, 3, 6, '#e8c24c'); } }
    for (let k = 0; k < 4; k++) { const sx = 60 + k * 380 - camL; if (vis(sx, 40)) { K.gente(c, sx, 210, 20 + k); K.fumaca(c, sx + 4, 180, t + k, 4, '210,210,210', .4); } }
    for (let k = 0; k < 4; k++) { const sx = BAR.BALCAO + 20 + k * 60 - camL; if (vis(sx) && Math.sin(t * 2 + k * 1.7) > .92) R(c, sx, 80, 2, 2, '#ffffff'); }
    // televisão na parede passando o futebol
    { const sx = 620 - camL; if (vis(sx, 40)) { R(c, sx, 46, 40, 26, '#14161c'); R(c, sx + 2, 48, 36, 22, '#3c8a3a'); R(c, sx + 2, 58, 36, 1, '#f2efe6'); const bx = sx + 20 + Math.sin(t * 1.3) * 14; R(c, bx, 56 + Math.sin(t * 3) * 3, 2, 2, '#ffffff'); R(c, sx + 8 + Math.sin(t) * 6, 60, 2, 4, '#c43c3a'); R(c, sx + 26 + Math.cos(t * 1.2) * 6, 54, 2, 4, '#2c6ab8'); } }
  }
  function barLights(g, s, t, camL) { for (let k = 0; k < 7; k++) { const sx = 80 + k * 190 - camL; if (vis(sx, 120)) lightAdd(sx, 40, .5, 80); } }
  registrar({ id: 68, key: 'bar-vesubio', nome: 'Bar Vesúbio (por dentro)', lugar: 'O bar mais famoso da praça · e a sala dos fundos', width: BAR.W * 2, draw: bar, lights: barLights, amb: indoor(.66), plat: K.PLAT.madeira,
    interact: [['barrel', 400], ['barrel', 2000], ['crate', 1500], ['crate', 1528, 1], ['pot', 1200]] }, [[560, 330, 60], [700, 384, 120], [1860, 384, 140], [2040, 330, 120]]);

  /* =====================================================================
     69 · RUA JORGE AMADO (casa de cultura, livraria e sobrados)
     ===================================================================== */
  const RJA = { W: 2400, CASA: 900 };
  let rjaMid = null;
  function buildRja() { const W = RJA.W, [cv, c] = mk(W, LH);
    for (let y = 204; y < 220; y++) R(c, 0, y, W, 1, css(mixq([.72, .7, .64], [.62, .6, .54], (y - 204) / 16))); R(c, 0, 204, W, 1, '#e8e2d2');
    for (let y = 220; y < LH; y += 4) for (let x = ((y - 220) / 4) % 2 * 3; x < W; x += 6) { R(c, x, y, 5, 3, pick(['#7a7064', '#8a8074', '#6a6054'], x * 7 + y)); R(c, x, y, 5, 1, '#9a9084'); }
    const cores = ['#e8a0a0', '#a8d0e8', '#f2e2a0', '#b8e0b0', '#e8b8e0', '#f2c8a0', '#c8e0f2', '#f2a878'];
    let x = 0, i = 0; while (x < W) { const w = 70 + hash(i + 300) * 50; if (x + w > RJA.CASA - 10 && x < RJA.CASA + 190) { x = RJA.CASA + 190; continue; } K.sobrado(c, x, w, 70 + hash(i + 301) * 40, cores[i % cores.length], i + 300, { letreiro: i % 3 === 1 ? ['LIVRARIA GABRIELA', 'SORVETE DE CACAU', 'CASA DO CORDEL', 'ARTESANATO', 'BARBEARIA'][i % 5] : '' }); x += w + 4; i++; }
    // Casa de Cultura Jorge Amado: casarão azul-claro de janelas altas com placa
    { const x = RJA.CASA; R(c, x - 2, 88, 184, 124, '#2a3a4a'); R(c, x, 90, 180, 122, '#bcd8e8'); R(c, x, 90, 180, 6, '#f2f6f8'); R(c, x - 6, 84, 192, 6, '#f2f6f8'); for (let k = 0; k < 6; k++) { const wx = x + 10 + k * 28; R(c, wx - 1, 104, 16, 34, '#f2f6f8'); R(c, wx, 105, 14, 32, '#2c4a6a'); R(c, wx - 1, 150, 16, 34, '#f2f6f8'); R(c, wx, 151, 14, 32, k === 2 || k === 3 ? '#5a3a24' : '#2c4a6a'); }
      R(c, x + 40, 72, 100, 14, '#f2f6f8'); txt(c, 'CASA DE CULTURA', x + 90, 79, '#2c4a6a', 7); R(c, x + 50, 196, 80, 8, '#f2e8c8'); txt(c, 'JORGE AMADO', x + 90, 200, '#3a2a1a', 6); }
    for (let k = 0; k < 10; k++) K.poste(c, 120 + k * 240, 206);
    return cv; }
  function rua(c, s, t, camL) {
    if (!rjaMid) rjaMid = buildRja(); const nt = night(s);
    sky(c, s, t, camL); K.nuvens(c, s, t, camL, 4, 16);
    for (let i = 0; i < 8; i++) { const x = ((i * 130 - camL * .2) % 1040 + 1040) % 1040 - 80; R(c, x, 70 + hash(i) * 12, 60, 50, '#c8b8a0'); R(c, x + 4, 66 + hash(i) * 12, 52, 5, '#a85a3a'); } haze(c, s, t, camL, 80, 140);
    c.drawImage(rjaMid, camL, 0, LW, LH, 0, 0, LW, LH);
    // bandeirinhas e varal entre os sobrados, gatos e gente
    for (let k = 0; k < 6; k++) { const x0 = k * 420 - camL; if (vis(x0, 420)) A.bandeirinhas(c, x0, x0 + 400, 84 + (k % 2) * 6, k); }
    for (let i = 0; i < 12; i++) { const wx = ((hash(i + 69) * RJA.W + t * (6 + i % 4) * (i % 2 ? 1 : -1)) % RJA.W + RJA.W) % RJA.W, sx = wx - camL; if (vis(sx, 10)) K.gente(c, sx, 212, i + 120); }
    for (let i = 0; i < 3; i++) { const sx = 300 + i * 700 - camL; if (vis(sx)) A.gato(c, sx, 204, pick(['#2a2a2a', '#e8a040', '#f2efe6'], i)); }
    // um poeta recitando na porta da Casa de Cultura, com folhas voando
    K.papeis(c, t, camL, 8, RJA.CASA - 100, RJA.CASA + 300, 69);
    if (nt > .2) for (let k = 0; k < 20; k++) { const sx = hash(k + 77) * RJA.W - camL; if (vis(sx) && hash(k + Math.floor(t / 3)) > .4) R(c, sx, 120 + hash(k + 78) * 60, 4, 6, 'rgba(255,214,120,.7)'); }
  }
  function ruaLights(g, s, t, camL) { const a = night(s); if (a < .05) return; for (let k = 0; k < 10; k++) { const sx = 120 + k * 240 - camL; if (vis(sx, 80)) { lampGlow(g, sx - 7, 146, a * .8); lampGlow(g, sx + 9, 146, a * .8); } } }
  registrar({ id: 69, key: 'rua-jorge-amado', nome: 'Rua Jorge Amado', lugar: 'Casa de Cultura, livraria e sobrados coloridos', width: RJA.W * 2, draw: rua, lights: ruaLights, plat: (c, x, y, w, t, sd) => IC().PLAT?.sacada?.(c, x, y, w, t, sd) || K.PLAT.madeira(c, x, y, w, t, sd),
    interact: [['pot', 700], ['pot', 2100], ['trash', 1500], ['trash', 3600], ['crate', 2600], ['crate', 2628, 1], ['puddle', 4100, 70]] }, [[1000, 384, 140], [1200, 328, 130], [3000, 384, 140], [3200, 328, 130], [3400, 272, 120]]);
  PL?.adicionar?.(69, [['floreira', 600, 100], ['floreira', 2400, 100], ['floreira', 4200, 100]]);

  /* =====================================================================
     70 · MERCADO E FEIRA (cacau, jaca, banana, peixe e farinha)
     ===================================================================== */
  const MER = { W: 2400, MERCADO: 1100 };
  let merMid = null;
  function buildMer() { const W = MER.W, [cv, c] = mk(W, LH);
    for (let y = 206; y < LH; y++) R(c, 0, y, W, 1, css(mixq([.58, .54, .48], [.36, .32, .28], (y - 206) / 64))); for (let i = 0; i < W; i++) R(c, hash(i) * W, 210 + hash(i + 1) * 58, 2, 1, pick(['#4a4038', '#6a6058', '#7a3a2a', '#3c6a2a'], i));
    // o mercado municipal: fachada art déco amarela com relógio
    { const x = MER.MERCADO; R(c, x - 2, 70, 264, 142, '#3a2a1a'); R(c, x, 72, 260, 140, '#f2d890'); R(c, x, 72, 260, 8, '#fff2c0'); R(c, x + 100, 40, 60, 34, '#f2d890'); R(c, x + 100, 40, 60, 4, '#fff2c0'); ell(c, x + 130, 56, 10, 10, '#3a2a1a'); ell(c, x + 130, 56, 8, 8, '#f2efe6'); R(c, x + 129, 50, 1, 6, '#1a1a1a'); R(c, x + 130, 56, 5, 1, '#1a1a1a');
      txt(c, 'MERCADO MUNICIPAL', x + 130, 88, '#7a3a1a', 9); for (let k = 0; k < 5; k++) { const ax = x + 16 + k * 50; R(c, ax, 110, 36, 102, '#5a3a24'); ell(c, ax + 18, 110, 18, 12, '#5a3a24'); R(c, ax + 3, 112, 30, 100, '#2a1a10'); ell(c, ax + 18, 112, 15, 10, '#2a1a10'); } }
    return cv; }
  function mercado(c, s, t, camL) {
    if (!merMid) merMid = buildMer();
    sky(c, s, t, camL); K.nuvens(c, s, t, camL, 4, 16);
    for (let i = 0; i < 10; i++) { const x = ((i * 110 - camL * .25) % 1100 + 1100) % 1100 - 60; K.sobrado(c, x, 90, 80 + hash(i) * 20, pick(['#c8b8a0', '#d8c0a0', '#c0c8b0'], i), i, { gy: 150, porta: false, sacada: false, andares: 1 }); } haze(c, s, t, camL, 80, 150);
    c.drawImage(merMid, camL, 0, LW, LH, 0, 0, LW, LH);
    // as bancas da feira com lona colorida e frutas
    const sets = [['#e8b030', '#c8402a', '#e8c24c'], ['#e8d04a', '#7ac83a', '#e8d04a'], ['#7a5a2a', '#9a7a3a', '#5a8a3a'], ['#c8c8d0', '#9aa8b8', '#e8e8ec'], ['#f2efe6', '#e8d8a0', '#c8a870'], ['#c43c3a', '#e85a4a', '#3c8a3a']];
    for (let i = 0; i < 16; i++) { const wx = 40 + i * 150, sx = wx - camL; if (!vis(sx, 80) || Math.abs(wx - MER.MERCADO - 130) < 150) continue; K.banca(c, sx, 60, pick(['#e8433a', '#2c6ab8', '#3c8a3a', '#e8833a', '#c8a020'], i), sets[i % sets.length], i);
      const nome = ['CACAU', 'JACA', 'BANANA', 'PEIXE', 'FARINHA', 'PIMENTA'][i % 6]; R(c, sx + 12, 176, 36, 8, '#f2efe6'); px(c, nome, sx + 30, 178, '#3a2a1a', { s: 1 });
      if (i % 6 === 3) for (let k = 0; k < 3; k++) { const fy = 192 + Math.sin(t * 2 + k) * .6; R(c, sx + 10 + k * 14, fy, 10, 3, '#9aa8b8'); R(c, sx + 8 + k * 14, fy, 3, 3, '#7a8898'); } }
    // moscas na banca de peixe, gente comprando, carrinho de mão
    for (let i = 0; i < 18; i++) { const wx = ((hash(i + 70) * MER.W + t * (5 + i % 4) * (i % 2 ? 1 : -1)) % MER.W + MER.W) % MER.W, sx = wx - camL; if (vis(sx, 10)) K.gente(c, sx, 214, i + 140); }
    for (let i = 0; i < 10; i++) { const wx = 490 + Math.floor(i / 5) * 900, sx = wx - camL + Math.sin(t * 9 + i * 2) * 6, y = 186 + Math.cos(t * 11 + i) * 4; if (vis(sx)) R(c, sx, y, 1, 1, '#1a1a1a'); }
    { const wx = ((t * 20) % (MER.W + 200)) - 100, sx = wx - camL; if (vis(sx, 30)) { K.gente(c, sx, 214, 9); R(c, sx + 6, 202, 20, 8, '#7a5a3a'); ell(c, sx + 26, 210, 4, 4, '#2a2a2a'); for (let k = 0; k < 4; k++) ell(c, sx + 9 + k * 4, 200, 2, 2, '#e8b030'); } }
    K.pombos(c, 700 - camL, 216, 5, t); K.pombos(c, 1700 - camL, 216, 7, t + 1);
  }
  registrar({ id: 70, key: 'mercado-feira', nome: 'Mercado e Feira', lugar: 'Mercado municipal, bancas de cacau, jaca, peixe e farinha', width: MER.W * 2, draw: mercado, lights: (g, s, t, camL) => {}, plat: K.PLAT.caixote,
    interact: [['crate', 600], ['crate', 628, 1], ['melon', 900], ['melon', 2900], ['barrel', 1700], ['bucket', 3300], ['crate', 3900], ['crate', 3928, 1], ['trash', 4500]] }, [[1200, 384, 120], [1400, 330, 110], [3200, 384, 130], [3400, 330, 110]]);

  /* =====================================================================
     71 · PORTO DO MALHADO (navio, guindastes e contêineres)
     ===================================================================== */
  const POR = { W: 3000, NAVIO: 700 };
  let porMid = null;
  function buildPor() { const W = POR.W, [cv, c] = mk(W, LH);
    // o navio atracado (casco enorme ao fundo)
    { const x = POR.NAVIO; R(c, x, 120, 1500, 60, '#1c2a3a'); R(c, x, 120, 1500, 4, '#c43c3a'); R(c, x, 168, 1500, 12, '#7a1a1a'); txt(c, 'SANTA CACAU · PANAMA', x + 200, 150, '#e8e2d2', 9); for (let k = 0; k < 30; k++) R(c, x + 30 + k * 48, 136, 4, 4, '#3a4a5a');
      R(c, x + 1300, 64, 160, 58, '#e8e2d2'); for (let k = 0; k < 8; k++) R(c, x + 1310 + k * 18, 74, 12, 8, '#2a3a4a'); R(c, x + 1340, 40, 40, 26, '#e8e2d2'); R(c, x + 1356, 22, 8, 20, '#c43c3a');
      const cores = ['#c43c3a', '#2c6ab8', '#3c8a3a', '#e8833a', '#e8c24c', '#7a3a8a', '#5a6a7a']; for (let r = 0; r < 3; r++) for (let k = 0; k < 24; k++) K.conteiner(c, x + 40 + k * 52, 104 - r * 16, 50, 16, cores[(k * 3 + r) % cores.length], k); }
    // o cais: concreto com defensas de pneu e cabeços de amarração
    for (let y = 180; y < 204; y++) R(c, 0, y, W, 1, css(mixq([.62, .62, .6], [.5, .5, .48], (y - 180) / 24))); for (let x = 0; x < W; x += 90) { ell(c, x + 20, 190, 6, 6, '#1a1a1a'); ell(c, x + 20, 190, 3, 3, '#3a3a3a'); R(c, x + 60, 176, 8, 6, '#2a2a2a'); }
    for (let y = 204; y < LH; y++) R(c, 0, y, W, 1, css(mixq([.56, .56, .54], [.34, .34, .32], (y - 204) / 66))); for (let x = 0; x < W; x += 3) if (hash(x) > .7) R(c, x, 206 + hash(x + 1) * 60, 2, 1, '#3a3a38'); R(c, 0, 230, W, 2, '#e8c24c');
    for (let x = 0; x < W; x += 2) R(c, x, 256, 2, 1, (x / 2) % 2 ? '#5a5a58' : '#7a7a78'); // trilho
    return cv; }
  function porto(c, s, t, camL) {
    if (!porMid) porMid = buildPor(); const nt = night(s);
    sky(c, s, t, camL); K.nuvens(c, s, t, camL, 5, 14, '#e8ecf0');
    K.agua(c, s, t, camL, 110, 180, { top: [.2, .4, .48], bot: [.12, .28, .36] });
    c.drawImage(porMid, camL, 0, LW, LH, 0, 0, LW, LH);
    // guindastes pórtico: o carrinho anda e o contêiner sobe e desce
    for (let i = 0; i < 4; i++) { const wx = 300 + i * 720, sx = wx - camL; if (!vis(sx, 120)) continue; R(c, sx, 30, 6, 186, '#e8b030'); R(c, sx + 80, 30, 6, 186, '#e8b030'); R(c, sx - 60, 26, 200, 8, '#e8b030'); R(c, sx - 60, 26, 200, 2, '#fff2a0'); for (let k = 0; k < 9; k++) limb(c, [[sx + 2, 40 + k * 18], [sx + 84, 52 + k * 18]], 1, '#c8901a');
      const q = (t * .12 + i * .3) % 1, cx = sx - 50 + Math.abs(q * 2 - 1) * 170, cy = 40 + Math.abs(Math.sin(q * Math.PI * 2)) * 80; R(c, cx - 6, 32, 12, 6, '#3a3a3a'); limb(c, [[cx, 38], [cx, cy]], 1, '#2a2a2a'); K.conteiner(c, cx - 24, cy, 48, 14, pick(['#2c6ab8', '#c43c3a', '#3c8a3a'], i), i); }
    // empilhadeira indo e voltando, estivadores e gaivotas
    { const wx = 1200 + Math.sin(t * .4) * 400, sx = wx - camL, dir = Math.cos(t * .4) > 0 ? 1 : -1; if (vis(sx, 40)) { R(c, sx, 196, 26, 14, '#e8b030'); R(c, sx + 4, 186, 12, 10, '#2a3a4a'); R(c, sx + (dir > 0 ? 26 : -6), 176, 3, 34, '#3a3a3a'); R(c, sx + (dir > 0 ? 26 : -14), 204, 14, 2, '#3a3a3a'); ell(c, sx + 5, 212, 4, 4, '#1a1a1a'); ell(c, sx + 21, 212, 4, 4, '#1a1a1a'); } }
    for (let i = 0; i < 10; i++) { const wx = ((hash(i + 71) * POR.W + t * (6 + i % 3) * (i % 2 ? 1 : -1)) % POR.W + POR.W) % POR.W, sx = wx - camL; if (vis(sx, 10)) K.gente(c, sx, 212, i + 160); }
    K.gaivotas(c, t, 7, 20, 71);
    if (nt > .2) for (let i = 0; i < 4; i++) { const sx = 300 + i * 720 - camL; if (vis(sx, 40) && Math.sin(t * 3 + i) > 0) R(c, sx - 2, 22, 4, 4, '#ff4a3a'); }
  }
  function portoLights(g, s, t, camL) { const a = night(s); if (a < .05) return; for (let i = 0; i < 4; i++) { const sx = 300 + i * 720 - camL; if (vis(sx, 160)) { lightAdd(sx - 60, 30, .8 * a, 160); lightAdd(sx + 140, 30, .8 * a, 160); } } }
  registrar({ id: 71, key: 'porto-malhado', nome: 'Porto do Malhado', lugar: 'O porto: navio de carga, guindastes e contêineres', width: POR.W * 2, draw: porto, lights: portoLights, plat: (c, x, y, w, t, sd) => K.conteiner(c, x, y, w, 220 - y > 40 ? 26 : 220 - y, pick(['#c43c3a', '#2c6ab8', '#3c8a3a', '#e8833a'], sd), sd, 'MSC'),
    interact: [['crate', 700], ['crate', 728, 1], ['barrel', 1300], ['barrel', 1330], ['barrel', 3100], ['crate', 4200], ['crate', 4228, 1], ['cone', 5200]] }, [[1500, 384, 100], [1640, 330, 100], [1780, 276, 100], [3600, 384, 100], [3740, 330, 100], [4700, 384, 100]]);

  /* =====================================================================
     72 · ARMAZÉM DO PORTO (galpão da Firma, à noite)
     ===================================================================== */
  const ARM = { W: 1800, MESA: 1300 };
  let armMid = null;
  function buildArm() { const W = ARM.W, [cv, c] = mk(W, LH);
    for (let y = 0; y < 204; y++) R(c, 0, y, W, 1, css(mixq([.2, .22, .26], [.3, .3, .32], y / 204)));
    for (let x = 0; x < W; x += 6) R(c, x, 30, 3, 174, 'rgba(255,255,255,.025)'); // chapa ondulada
    for (let x = 0; x < W; x += 140) { R(c, x, 0, 8, 204, '#4a4e54'); R(c, x, 0, 2, 204, '#6a7076'); for (let y = 10; y < 200; y += 24) { limb(c, [[x + 8, y], [x + 70, y + 24]], 1, '#3a3e44'); limb(c, [[x + 140, y], [x + 78, y + 24]], 1, '#3a3e44'); } }
    R(c, 0, 0, W, 14, '#2a2e34'); for (let x = 0; x < W; x += 80) R(c, x + 20, 14, 40, 6, '#5a5e64'); // claraboias
    const cores = ['#c43c3a', '#2c6ab8', '#3c8a3a', '#e8833a', '#7a3a8a'];
    for (let k = 0; k < 14; k++) { const x = 20 + k * 126; if (Math.abs(x - ARM.MESA) < 160) continue; const n = 1 + (k % 3); for (let r = 0; r < n; r++) K.conteiner(c, x, 176 - r * 28, 110, 28, cores[(k + r) % cores.length], k + r, r === 0 ? 'CACAU EXPORT' : ''); }
    // a mesa da Firma: mapa de Ilhéus, dinheiro, rádio e uma lâmpada só
    { const x = ARM.MESA; R(c, x, 180, 110, 6, '#5a3a20'); R(c, x + 6, 186, 4, 24, '#3a2414'); R(c, x + 100, 186, 4, 24, '#3a2414'); R(c, x + 10, 172, 54, 8, '#e8dcb0'); for (let k = 0; k < 6; k++) R(c, x + 14 + k * 8, 174, 4, 4, pick(['#c43c3a', '#2c6ab8'], k)); R(c, x + 70, 174, 16, 6, '#3c8a3a'); R(c, x + 72, 170, 16, 6, '#4a9a4a'); R(c, x + 90, 168, 10, 12, '#2a2a2a'); R(c, x + 94, 160, 1, 8, '#9a9a96');
      for (let k = 0; k < 4; k++) { R(c, x - 20 + k * 40, 192, 12, 2, '#3a2a1a'); R(c, x - 18 + k * 40, 194, 2, 16, '#3a2a1a'); } }
    for (let y = 204; y < LH; y++) R(c, 0, y, W, 1, css(mixq([.34, .34, .34], [.18, .18, .18], (y - 204) / 66))); for (let i = 0; i < 40; i++) ell(c, hash(i) * W, 230 + hash(i + 1) * 30, 10 + hash(i + 2) * 20, 2, 'rgba(10,10,10,.35)');
    // sacas de cacau empilhadas, paletes, tambores, a empilhadeira e as faixas de segurança no chão
    for (let k = 0; k < 9; k++) { const x = 60 + k * 200 + (k % 2) * 30; if (Math.abs(x - ARM.MESA) < 180) continue; R(c, x, 196, 48, 8, '#6a4a2a'); for (let q = 0; q < 48; q += 8) R(c, x + q, 196, 6, 8, '#8a6a3a');
      for (let r = 0; r < 3; r++) for (let q = 0; q < 3 - r; q++) { const sx = x + 2 + q * 15 + r * 7, sy = 184 - r * 12; R(c, sx, sy, 14, 12, '#a88a5a'); R(c, sx, sy, 14, 2, '#c8a878'); R(c, sx + 3, sy + 4, 8, 4, '#5a3a1a'); R(c, sx + 5, sy + 5, 4, 2, '#e8b030'); R(c, sx + 13, sy + 2, 1, 10, '#7a5a3a'); } }
    for (let k = 0; k < 6; k++) { const x = 160 + k * 290; if (Math.abs(x - ARM.MESA) < 140) continue; for (let q = 0; q < 2; q++) { R(c, x + q * 14, 186, 12, 18, '#2c5a8a'); R(c, x + q * 14, 188, 12, 2, '#5a8ab8'); R(c, x + q * 14, 196, 12, 2, '#1a3a5a'); R(c, x + q * 14 + 4, 186, 4, 2, '#1a1a1e'); } }
    { const x = 560; R(c, x, 170, 40, 26, '#e8b030'); R(c, x, 170, 40, 3, '#f8d060'); R(c, x + 4, 150, 24, 20, '#2a2a2e'); R(c, x + 6, 152, 20, 14, '#5a7a8a'); R(c, x + 40, 130, 4, 72, '#3a3a3e'); R(c, x + 44, 192, 22, 4, '#8a8a92'); R(c, x + 4, 196, 12, 12, '#1a1a1e'); R(c, x + 26, 196, 12, 12, '#1a1a1e'); R(c, x + 8, 200, 4, 4, '#5a5a60'); R(c, x + 30, 200, 4, 4, '#5a5a60'); }
    for (let x = 0; x < W; x += 24) { R(c, x, 206, 12, 3, '#c8a020'); R(c, x + 12, 206, 12, 3, '#1a1a1e'); }
    for (let k = 0; k < 4; k++) { const x = 300 + k * 420; R(c, x, 60, 90, 22, '#1e2024'); txt(c, ['A FIRMA', 'PROIBIDO', 'SETOR 7', 'SILENCIO'][k], x + 45, 71, '#c8a020', 8); }
    return cv; }
  function armazem(c, s, t, camL) {
    if (!armMid) armMid = buildArm(); c.drawImage(armMid, camL, 0, LW, LH, 0, 0, LW, LH);
    // correntes penduradas balançando e lâmpadas industriais (uma pisca)
    for (let k = 0; k < 10; k++) { const sx = 90 + k * 180 - camL; if (!vis(sx, 30)) continue; const a = Math.sin(t * 1.1 + k) * .08; for (let j = 0; j < 14; j++) { const y = 14 + j * 5, x = sx + Math.sin(a) * j * 5; R(c, x - 1, y, 3, 3, j % 2 ? '#5a5e64' : '#7a7e84'); } R(c, sx + Math.sin(a) * 70 - 4, 84, 8, 6, '#3a3a3e'); limb(c, [[sx + Math.sin(a) * 70, 90], [sx + Math.sin(a) * 70 + 4, 96]], 1, '#9a9a96'); }
    for (let k = 0; k < 6; k++) { const sx = 140 + k * 300 - camL; if (!vis(sx, 40)) continue; const pisca = k === 2 && Math.sin(t * 17) * Math.sin(t * 3.1) > .3; R(c, sx - 1, 14, 2, 26, '#2a2a2a'); R(c, sx - 10, 40, 20, 4, '#3a3e44'); R(c, sx - 6, 44, 12, 3, pisca ? '#5a5a40' : '#fff2b0'); }
    // ratos, poças pingando do teto, fumaça de cigarro sobre a mesa
    for (let i = 0; i < 3; i++) { const wx = ((t * 30 + i * 500) % (ARM.W + 100)) - 50, sx = wx - camL; if (vis(sx)) { R(c, sx, 216, 6, 3, '#4a4a4e'); R(c, sx + 6, 215, 2, 2, '#4a4a4e'); R(c, sx - 4, 217, 4, 1, '#c8a0a0'); } }
    for (let i = 0; i < 5; i++) { const sx = 200 + i * 340 - camL, q = (t * 1.2 + i * .37) % 1; if (vis(sx)) { R(c, sx, 20 + q * 196, 1, 3, 'rgba(160,190,220,.6)'); if (q > .95) { R(c, sx - 3, 217, 2, 1, '#a0b8d0'); R(c, sx + 2, 217, 2, 1, '#a0b8d0'); } } }
    { const sx = ARM.MESA + 50 - camL; if (vis(sx, 60)) { K.fumaca(c, sx, 168, t, 5, '200,200,200', .5); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,220,140,.08)'; window.IlheusPx.poli(c, [[sx - 4, 60], [sx + 4, 60], [sx + 70, 200], [sx - 70, 200]], null, 1); c.restore(); R(c, sx - 1, 14, 2, 44, '#2a2a2a'); R(c, sx - 6, 58, 12, 4, '#3a3a3e'); } }
  }
  function armLights(g, s, t, camL) { for (let k = 0; k < 6; k++) { const sx = 140 + k * 300 - camL; if (vis(sx, 120) && !(k === 2 && Math.sin(t * 17) * Math.sin(t * 3.1) > .3)) lightAdd(sx, 46, .7, 110); } const mx = ARM.MESA + 50 - camL; if (vis(mx, 100)) lightAdd(mx, 60, .8, 90); }
  registrar({ id: 72, key: 'armazem-porto', nome: 'Armazém do Porto', lugar: 'O galpão da Firma, à noite', width: ARM.W * 2, draw: armazem, lights: armLights, amb: indoor(.35), noite: true, plat: K.PLAT.metal,
    interact: [['crate', 500], ['crate', 528, 1], ['barrel', 900], ['barrel', 930], ['barrel', 2200], ['crate', 3000], ['crate', 3028, 1]] }, [[700, 384, 120], [860, 330, 110], [1800, 384, 130], [2000, 330, 120], [2200, 276, 110]]);

  /* =====================================================================
     73 · FAROL DO MORRO DE PERNAMBUCO (ondas batendo nas pedras)
     ===================================================================== */
  const FAR = { W: 2200, FAROL: 1500 };
  let farMid = null;
  function buildFar() { const W = FAR.W, [cv, c] = mk(W, LH);
    // o morro subindo: trilha de pedra, mato e o farol branco listrado no alto
    for (let x = 0; x < W; x++) { const y = Math.round(168 - Math.max(0, Math.sin((x - 600) / 1600 * Math.PI)) * 60 + Math.sin(x / 40) * 3); R(c, x, y, 1, 204 - y, x % 7 ? '#4f7a3a' : '#5f8a44'); R(c, x, y, 1, 2, '#7aa65a'); }
    for (let i = 0; i < 160; i++) { const x = hash(i + 7) * W, y = 150 + hash(i + 8) * 50; ell(c, x, y, 3 + hash(i) * 4, 2 + hash(i + 1) * 2, pick(['#3f6a2a', '#5a8a3a', '#2f5a24'], i)); }
    { const x = FAR.FAROL; R(c, x - 14, 40, 28, 84, '#f2f2ee'); for (let k = 0; k < 4; k++) R(c, x - 14, 48 + k * 20, 28, 8, '#c43c3a'); R(c, x - 14, 40, 4, 84, '#ffffff'); R(c, x + 10, 40, 4, 84, '#c8c8c4'); R(c, x - 18, 34, 36, 6, '#2a2a2e'); R(c, x - 10, 18, 20, 16, '#3a4a5a'); R(c, x - 8, 20, 16, 12, '#f2e8b0'); R(c, x - 12, 12, 24, 6, '#2a2a2e'); R(c, x - 2, 6, 4, 6, '#2a2a2e');
      R(c, x - 40, 110, 30, 24, '#f2efe6'); R(c, x - 42, 104, 34, 6, '#c8583a'); R(c, x - 30, 120, 8, 14, '#5a3a24'); }
    for (let y = 204; y < 220; y++) R(c, 0, y, W, 1, css(mixq([.56, .5, .4], [.46, .4, .32], (y - 204) / 16)));
    for (let y = 220; y < LH; y++) R(c, 0, y, W, 1, css(mixq([.42, .36, .28], [.24, .2, .16], (y - 220) / 50))); for (let i = 0; i < W / 3; i++) ell(c, hash(i) * W, 224 + hash(i + 1) * 40, 2 + hash(i + 2) * 3, 1 + hash(i + 3), pick(['#6a6058', '#8a8074', '#5a5048'], i));
    for (let x = 0; x < W; x += 40) { R(c, x, 196, 2, 10, '#6a4a2a'); } for (let x = 0; x < W; x += 2) R(c, x, 198 + Math.round(Math.sin(x / 20)), 2, 1, '#8a6a48'); // cerquinha de corda
    return cv; }
  function farol(c, s, t, camL) {
    if (!farMid) farMid = buildFar(); const nt = night(s);
    sky(c, s, t, camL); K.nuvens(c, s, t, camL, 6, 14);
    K.agua(c, s, t, camL, 120, 200, { top: [.2, .46, .58], bot: [.1, .3, .44], lua: 140, sol: 140 });
    // as ondas batendo nas pedras lá embaixo (spray)
    for (let i = 0; i < 6; i++) { const sx = ((i * 180 - camL * .35) % 1080 + 1080) % 1080 - 60; ell(c, sx, 190, 30, 12, '#4a4a46'); ell(c, sx - 6, 186, 20, 8, '#6a6a64'); const q = (t * .5 + i * .23) % 1; if (q < .35) { const k = q / .35; for (let j = 0; j < 10; j++) R(c, sx - 20 + j * 4, 184 - Math.sin(k * Math.PI) * (10 + hash(j) * 20), 2, 2, `rgba(255,255,255,${1 - k})`); } }
    c.drawImage(farMid, camL, 0, LW, LH, 0, 0, LW, LH);
    // o facho do farol girando (aparece mais à noite e no fim da tarde)
    { const sx = FAR.FAROL - camL; if (vis(sx, 300)) { const a = (t * .9) % TAU, d = Math.cos(a), al = .12 + nt * .3; c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,240,180,${al * Math.abs(d)})`; window.IlheusPx.poli(c, [[sx, 26], [sx + d * 300, 10], [sx + d * 300, 44]], null, 1); c.restore(); if (Math.abs(d) > .9) R(c, sx - 8, 20, 16, 12, '#ffffff'); } }
    for (let i = 0; i < 4; i++) { const sx = 300 + i * 500 - camL + Math.sin(t * .5 + i) * 10; if (vis(sx)) for (let k = 0; k < 3; k++) { const fy = 120 + k * 8 + Math.sin(t * 3 + i + k) * 3; R(c, sx + k * 9, fy, 3, 1, '#2a2a2a'); } } // urubus planando
    K.gaivotas(c, t, 6, 40, 73);
    if (nt > .3) for (let k = 0; k < 18; k++) { const x = (hash(k + 30) * LW + Math.sin(t + k) * 10), y = 150 + hash(k + 31) * 60; if (Math.sin(t * 3 + k * 2) > .4) R(c, x, y, 1, 1, '#d8ff8a'); }
  }
  function farolLights(g, s, t, camL) { const a = night(s), sx = FAR.FAROL - camL; if (vis(sx, 200)) lightAdd(sx, 20, .5 + a * .6, 120); }
  registrar({ id: 73, key: 'farol-pernambuco', nome: 'Farol do Morro de Pernambuco', lugar: 'O farol branco e vermelho no alto do morro, de frente para o mar', width: FAR.W * 2, draw: farol, lights: farolLights, plat: K.PLAT.pedra,
    interact: [['grass', 600, 200], ['grass', 2400, 180], ['crate', 1700], ['bucket', 3400]] }, [[800, 384, 110], [960, 330, 100], [1120, 276, 100], [2600, 384, 110], [2760, 330, 100]]);
  PL?.adicionar?.(73, [['samambaia', 400, 150], ['capim', 1300, 160], ['flores', 2200, 120], ['capim', 3900, 160]]);

  /* =====================================================================
     74 · PRAIA DOS MILIONÁRIOS (mansões, iates e jet-skis)
     ===================================================================== */
  const MIL = { W: 2400 };
  let milMid = null;
  function buildMil() { const W = MIL.W, [cv, c] = mk(W, LH);
    // mansões com vidro, piscina e palmeiras imperiais
    for (let k = 0; k < 6; k++) { const x = 60 + k * 400, w = 220; R(c, x, 120, w, 70, '#f2f2ee'); R(c, x, 120, w, 4, '#ffffff'); R(c, x + 10, 130, w - 20, 34, '#8ac8e0'); A.reflexo?.(c, x + 10, 130, w - 20, 34); R(c, x - 10, 114, w + 20, 6, '#d8d4c8'); R(c, x + 30, 92, 120, 28, '#f2f2ee'); R(c, x + 36, 98, 108, 16, '#8ac8e0'); R(c, x + 24, 88, 132, 4, '#d8d4c8');
      R(c, x, 190, w, 12, '#2a8ac8'); R(c, x, 190, w, 2, '#8ae0f8'); R(c, x - 4, 188, w + 8, 2, '#e8e2d2'); px(c, ['VILA CARAMELO', 'MANSAO DO DOLAR', 'CASA SECRETA', 'VILLA CACAU', 'RECANTO GOLD', 'SOLAR DO MAR'][k], x + w / 2, 84, '#c8a020', { s: 1 }); }
    for (let y = 202; y < 220; y++) R(c, 0, y, W, 1, '#e8dcb8'); R(c, 0, 202, W, 1, '#fff2d0');
    for (let y = 220; y < LH; y++) R(c, 0, y, W, 1, css(mixq([.92, .84, .64], [.82, .72, .52], (y - 220) / 50))); for (let i = 0; i < W / 2; i++) R(c, hash(i) * W, 222 + hash(i + 1) * 46, 1, 1, pick(['#c8b48a', '#fff2d8', '#a8946a'], i));
    return cv; }
  function milionarios(c, s, t, camL) {
    if (!milMid) milMid = buildMil();
    sky(c, s, t, camL); K.nuvens(c, s, t, camL, 3, 14); K.agua(c, s, t, camL, 100, 200, { sol: 260, top: [.18, .62, .74], bot: [.1, .48, .64] });
    // iates fundeados e jet-ski rasgando o mar
    for (let i = 0; i < 4; i++) { const wx = 200 + i * 600, sx = wx - camL * .4, y = 128 + (i % 2) * 14 + Math.sin(t + i) * 1; if (!vis(sx, 60)) continue; R(c, sx, y, 60, 6, '#f2f2ee'); R(c, sx + 4, y + 6, 54, 3, '#1c2a3a'); R(c, sx + 14, y - 8, 30, 8, '#f2f2ee'); R(c, sx + 16, y - 6, 26, 3, '#2a3a4a'); R(c, sx + 22, y - 14, 12, 6, '#e8e2d2'); }
    for (let i = 0; i < 2; i++) { const sx = ((t * (60 + i * 30) + i * 500) % 1000) - 200 - camL * .3, y = 170 + i * 10 + Math.sin(t * 5 + i) * 2; R(c, sx, y, 12, 3, i ? '#e8c24c' : '#c43c3a'); R(c, sx + 4, y - 6, 3, 6, '#2a2a2a'); for (let k = 0; k < 8; k++) R(c, sx - 4 - k * 4, y + 2 + Math.sin(k + t * 10), 3, 1, `rgba(255,255,255,${.7 - k * .08})`); }
    c.drawImage(milMid, camL, 0, LW, LH, 0, 0, LW, LH);
    K.espuma(c, t, 198, 0, LW, 74);
    for (let i = 0; i < 12; i++) { const wx = 120 + i * 200, sx = wx - camL; if (vis(sx, 60)) K.coqueiro(c, sx, 210, 60 + hash(i + 74) * 30, (hash(i + 75) - .5) * .6, t, i + 74); }
    // gente rica tomando sol, garçom com champanhe, cachorrinho de madame
    for (let i = 0; i < 10; i++) { const sx = 90 + i * 230 - camL; if (!vis(sx, 20)) continue; R(c, sx, 212, 22, 3, '#f2f2ee'); R(c, sx + 2, 210, 8, 2, '#e8b090'); R(c, sx + 16, 206, 2, 8, '#e8e2d2'); for (let k = -10; k <= 10; k++) R(c, sx + 16 + k, 202 + Math.abs(k) * .3, 1, 3, k % 4 ? '#f2f2ee' : '#c8a020'); }
    { const wx = 400 + ((t * 18) % 1800), sx = wx - camL; if (vis(sx, 20)) { K.gente(c, sx, 216, 3); R(c, sx - 2, 194, 10, 2, '#c8c8c4'); R(c, sx + 2, 188, 2, 6, '#e8e2a0'); A.cachorro(c, sx + 18, 218, '#f2efe6'); } }
  }
  registrar({ id: 74, key: 'praia-milionarios', nome: 'Praia dos Milionários', lugar: 'Mansões, piscinas, iates e jet-skis', width: MIL.W * 2, draw: milionarios, lights: (g, s, t, camL) => {}, plat: K.PLAT.luxo,
    interact: [['ball', 900], ['ball', 960], ['bucket', 1600], ['crate', 2700], ['crate', 2728, 1], ['trash', 3800]] }, [[1100, 384, 120], [1260, 330, 110], [3000, 384, 120], [3160, 330, 110], [3320, 276, 100]]);

  /* =====================================================================
     75 · OLIVENÇA (ondas grandes, pedras e a igrejinha no alto)
     ===================================================================== */
  const OLI = { W: 2400, IGREJA: 1400 };
  let oliMid = null, oliFar = null;
  function buildOliFar() { const T = 964, [cv, c] = mk(T, LH);
    for (let x = 0; x < T; x++) { const y = Math.round(80 + Math.sin(x / T * TAU) * 14 + Math.sin(x / T * TAU * 5) * 4); R(c, x, y, 1, 120 - y, '#3f6a3a'); R(c, x, y, 1, 1, '#5f8a4a'); }
    { const x = 420; R(c, x, 52, 40, 30, '#f2efe6'); R(c, x + 14, 34, 12, 20, '#f2efe6'); ell(c, x + 20, 34, 6, 4, '#f2efe6'); R(c, x + 19, 26, 2, 6, '#3a3a3a'); R(c, x + 17, 28, 6, 1, '#3a3a3a'); R(c, x + 16, 66, 8, 16, '#5a3a24'); R(c, x - 2, 50, 44, 3, '#c8583a'); }
    for (let i = 0; i < 30; i++) { const x = hash(i + 9) * T, y = 84 + hash(i + 10) * 20; R(c, x, y, 5, 4, pick(['#f2efe6', '#f2e2a0', '#e8a0a0', '#a8d0e8'], i)); R(c, x - 1, y - 1, 7, 1, '#b8583a'); }
    return cv; }
  function buildOli() { const W = OLI.W, [cv, c] = mk(W, LH);
    for (let y = 196; y < LH; y++) R(c, 0, y, W, 1, css(mixq([.9, .82, .62], [.7, .6, .42], (y - 196) / 74))); for (let i = 0; i < W; i++) R(c, hash(i) * W, 198 + hash(i + 1) * 70, 1, 1, pick(['#c8b48a', '#fff2d8', '#a8946a', '#8a7a5a'], i));
    for (let i = 0; i < 12; i++) { const x = 100 + i * 200 + hash(i) * 60; A.rocha(c, x, 200, 14 + hash(i + 1) * 16, 8 + hash(i + 2) * 6, i); }
    for (let i = 0; i < 5; i++) { const x = 300 + i * 480; R(c, x, 170, 50, 30, '#8a6a48'); R(c, x - 6, 160, 62, 12, '#c8b070'); for (let k = 0; k < 62; k += 3) R(c, x - 6 + k, 170, 2, 3 + (k % 2), '#a8904a'); px(c, ['BARRACA DO SURF', 'CABANA TUPI', 'AGUA DE COCO', 'MOQUECA', 'LUAU'][i], x + 25, 178, '#3a2a1a', { s: 1 }); }
    return cv; }
  function olivenca(c, s, t, camL) {
    if (!oliMid) { oliMid = buildOli(); oliFar = buildOliFar(); }
    sky(c, s, t, camL); K.nuvens(c, s, t, camL, 5, 12); tile(c, oliFar, camL * .06); haze(c, s, t, camL, 70, 130);
    K.agua(c, s, t, camL, 120, 196, { sol: 380, top: [.16, .5, .64], bot: [.1, .38, .52] });
    // as ondas grandes de Olivença: a crista cresce, quebra e vira espuma; surfistas descendo
    for (let i = 0; i < 3; i++) { const q = (t * .18 + i / 3) % 1, y = 140 + q * 52, h = Math.sin(Math.min(1, q * 1.4) * Math.PI) * 14;
      for (let x = 0; x < LW; x += 2) { const xx = x, hh = h * (.7 + .3 * Math.sin(x * .02 + i * 2 - camL * .002)); R(c, xx, y - hh, 2, hh, 'rgba(40,120,150,.55)'); if (q > .55) R(c, xx, y - hh - 1, 2, 2, `rgba(255,255,255,${(q - .55) * 2})`); else R(c, xx, y - hh, 2, 1, 'rgba(200,240,250,.6)'); }
      if (i === 0) { const sx = ((t * 40) % 600) - 60; R(c, sx - 8, y - h - 2, 16, 2, '#e8833a'); R(c, sx - 1, y - h - 10, 3, 8, '#9a6440'); R(c, sx - 1, y - h - 7, 3, 3, '#2a2a2a'); } }
    c.drawImage(oliMid, camL, 0, LW, LH, 0, 0, LW, LH);
    K.espuma(c, t, 194, 0, LW, 75);
    for (let i = 0; i < 9; i++) { const wx = 60 + i * 270, sx = wx - camL; if (vis(sx, 60)) K.coqueiro(c, sx, 208, 66 + hash(i + 75) * 30, (hash(i + 76) - .5) * .9, t, i + 175); }
    for (let i = 0; i < 6; i++) { const sx = 160 + i * 380 - camL; if (!vis(sx, 20)) continue; R(c, sx, 180, 4, 26, pick(['#e8833a', '#2c6ab8', '#e8c24c'], i)); R(c, sx + 1, 182, 2, 22, '#f2efe6'); } // pranchas fincadas
    for (let i = 0; i < 10; i++) { const wx = ((hash(i + 750) * OLI.W + t * (5 + i % 4) * (i % 2 ? 1 : -1)) % OLI.W + OLI.W) % OLI.W, sx = wx - camL; if (vis(sx, 10)) K.gente(c, sx, 214, i + 190); }
    K.gaivotas(c, t, 5, 30, 75);
  }
  registrar({ id: 75, key: 'olivenca', nome: 'Olivença', lugar: 'Ondas fortes, pedras, barracas de surfe e a igrejinha no alto', width: OLI.W * 2, draw: olivenca, lights: (g, s, t, camL) => {}, plat: K.PLAT.pedra,
    interact: [['ball', 800], ['bucket', 1300], ['crate', 2200], ['crate', 2228, 1], ['grass', 3300, 160], ['trash', 4100]] }, [[1000, 384, 110], [1160, 330, 100], [2800, 384, 110], [2960, 330, 100], [3120, 276, 100]]);

  CAMS?.configurar?.(65, { fg: 'cidade' }); CAMS?.configurar?.(66, { fg: 'cidade' }); CAMS?.configurar?.(67, { fg: 'cidade' }); CAMS?.configurar?.(69, { fg: 'cidade' }); CAMS?.configurar?.(70, { fg: 'cidade' }); CAMS?.configurar?.(73, { fg: 'natureza' }); CAMS?.configurar?.(75, { fg: 'natureza' });
  try { window.Shader?.calor?.(74, .5); window.Shader?.calor?.(75, .4); window.Shader?.calor?.(66, .35); } catch (e) {}
  window.IlheusLugaresA = Object.freeze({ K, CASA, ROD, CRI, PON, BAR, RJA, MER, POR, ARM, FAR, MIL, OLI });
})();
