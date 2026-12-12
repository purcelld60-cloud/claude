/* ACONTECIMENTOS NO FUNDO DA ARENA (pedido 2026-12-12): "quero que essa destruição do cenário tenha sentido no que
   acontece no fundo, exemplo um prédio no fundo caindo e pessoas fugindo, mas em outro que tem uma praia atrás é
   tubarões aparecendo e engolindo pessoas nadando e pessoas na praia correndo, nesse naipe".
   Cada arena do Ilhéus tem um tema; a fase 1 mostra o lugar em paz (gente nadando, andando, trabalhando), a fase 2 o
   começo do desastre (barbatana rondando, prédio rachando, guindaste balançando, mata tremendo) e a fase 3 o desastre
   (tubarão engolindo banhista, prédio desabando, pilha de contêiner tombando, mata pegando fogo, jacaré virando a
   canoa, farol tombando no mar, lustre caindo, avião de barriga na pista, chaminé caindo), com gente fugindo.
   Desenhado pela ArenaRuina na tela do FUNDO (antes dos atores, com névoa fria por cima): nunca atrapalha a luta.
   API: ArenaEventos.desenhar(c, o) com o = { arena, fz, t, dq (tempo desde a troca de fase), sx(wx), home, camera,
   lite, cor }. Coordenadas da tela do fundo: chão em y = 440 (aparece 44 px mais alto na tela).
   Pixel art na grade de 2 px, formas em degraus, giro em degraus de 90°. */
(() => {
  'use strict';
  if (window.ArenaEventos) return;
  const W = 960, FLOOR = 440;
  let c = null;
  const R = (x, y, w, h, col) => { if (w <= 0 || h <= 0) return; c.fillStyle = col; c.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, Math.max(2, Math.round(w / 2) * 2), Math.max(2, Math.round(h / 2) * 2)); };
  const A = (a, fn) => { const o = c.globalAlpha; c.globalAlpha = o * a; try { fn(); } finally { c.globalAlpha = o; } };
  const SOMA = (fn) => { const o = c.globalCompositeOperation; c.globalCompositeOperation = 'lighter'; try { fn(); } finally { c.globalCompositeOperation = o; } };
  const Q = (t, n) => Math.floor(t * n);
  const hsh = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = (k) => 1 - Math.pow(1 - clamp(k, 0, 1), 3);
  const wrap = (v, n) => ((v % n) + n) % n;
  const INK = '#1a1420';

  // objeto grande (tubarão, prédio): mesma grade em blocos de 4 px (como o IlheusPx), escala 2 em volta de (x, y)
  function grande(x, y, fn) { c.save(); c.translate(Math.round(x / 4) * 4, Math.round(y / 4) * 4); c.scale(2, 2); try { fn(); } finally { c.restore(); } }

  // mesma coisa sem mudar as coordenadas do desenho: amplia 2x em volta do ponto (cx, cy)
  function grandeEm(cx, cy, fn) { c.save(); cx = Math.round(cx / 4) * 4; cy = Math.round(cy / 4) * 4; c.translate(cx, cy); c.scale(2, 2); c.translate(-cx, -cy); try { fn(); } finally { c.restore(); } }

  /* ---------- gente ---------- */
  const PELE = ['#8a5a3a', '#c8946a', '#5a3a24', '#e0b088', '#a87050'], ROUPA = ['#d84a3a', '#3a7ac8', '#e8c24c', '#4aa86a', '#f0f0e8', '#c85ab8', '#e8843a', '#2a8aa8'], CALCA = ['#2a3a5a', '#4a3a2a', '#3a3a42', '#6a5a3a'];
  // pessoa de 26 px: modo 'anda' | 'corre' | 'panico' (braços pra cima) | 'acena' | 'parado'
  function pessoa(x, y, i, t, modo, d = 1, roupa) { x = Math.round(x / 2) * 2; y = Math.round(y / 2) * 2;
    const pe = PELE[i % PELE.length], ro = roupa || ROUPA[(i * 3) % ROUPA.length], ca = CALCA[i % CALCA.length], vel = modo === 'corre' || modo === 'panico' ? 12 : modo === 'anda' ? 6 : 0, f = vel ? Q(t + i * .37, vel) % 3 : 1, pula = vel > 8 && f === 1 ? 2 : 0;
    y -= pula;
    // pernas em três poses
    const pL = [[-4, 2], [-2, -2], [2, -4]][f], pR = [[2, -4], [-2, -2], [-4, 2]][f];
    R(x + pL[0] * d - 1, y - 10, 4, 10, ca); R(x + pR[0] * d - 1, y - 10, 4, 10, ca); R(x + pL[0] * d - 1, y - 2, 4, 2, INK); R(x + pR[0] * d - 1, y - 2, 4, 2, INK);
    R(x - 5, y - 21, 10, 12, INK); R(x - 4, y - 20, 8, 10, ro); R(x - 4, y - 20, 8, 2, 'rgba(255,255,255,.25)');
    if (modo === 'panico' || modo === 'acena') { const sobe = modo === 'acena' ? (Q(t + i, 4) % 2 ? 2 : 0) : (Q(t + i, 8) % 2 ? 2 : 0); R(x - 8, y - 30 + sobe, 3, 12, pe); R(x + 5, y - 30 + (modo === 'acena' ? 6 : 2 - sobe), 3, modo === 'acena' ? 8 : 12, pe); }
    else { const sw = vel ? (f - 1) * 2 : 0; R(x - 7, y - 19 + sw, 3, 9, pe); R(x + 4, y - 19 - sw, 3, 9, pe); }
    R(x - 4, y - 28, 8, 8, INK); R(x - 3, y - 27, 6, 6, pe); R(x - 3, y - 27, 6, 2, i % 3 ? '#2a1a10' : '#5a3a1a'); R(x + d * 1, y - 24, 2, 2, INK);
    if (modo === 'panico' && Q(t + i, 3) % 2) { R(x - 2, y - 38, 4, 2, '#f8f0d8'); R(x - 1, y - 36, 2, 2, '#f8f0d8'); } }
  // gente fugindo: n pessoas correndo de cx pra longe, num vão de largura span (some de um lado e volta do outro)
  function fuga(o, cxw, n, span, y, modo = 'panico', semente = 1) { for (let i = 0; i < n; i++) { const d = i % 2 ? 1 : -1, vel = 70 + hsh(i, semente) * 50, dist = wrap(o.t * vel + hsh(i, semente + 1) * span, span), x = o.sx(cxw) + d * (30 + dist);
      if (x < -20 || x > W + 20) continue; pessoa(x, y + (i % 3) * 4, i + semente * 7, o.t, i % 3 === 2 ? 'corre' : modo, d); } }
  function passeio(o, cxw, n, span, y, semente = 2) { for (let i = 0; i < n; i++) { const d = hsh(i, semente) < .5 ? 1 : -1, x = o.sx(cxw - span / 2 + wrap(hsh(i, semente + 3) * span + o.t * 18 * d, span)); if (x < -20 || x > W + 20) continue; pessoa(x, y + (i % 3) * 4, i + semente * 5, o.t, i % 4 === 3 ? 'parado' : 'anda', d); } }

  /* ---------- formas ---------- */
  function bolota(x, y, r, cs, cl, cd) { for (let yy = -r; yy <= r; yy += 2) { const w = Math.round(Math.sqrt(Math.max(0, r * r - yy * yy)) / 2) * 2; if (w < 2) continue; R(x - w, y + yy, w * 2, 2, yy > r * .35 ? cd : yy < -r * .45 ? cl : cs); } }
  function poeira(x, y, k, larg) { const n = 7; for (let i = 0; i < n; i++) { const dx = (i - (n - 1) / 2) / ((n - 1) / 2), r = Math.round((8 + k * 22 * (.6 + hsh(i, 3) * .5)) / 2) * 2; A(.75 * (1 - k * .8), () => bolota(x + dx * larg * (.5 + k * .6), y - r * .6 - k * 20 * (1 - Math.abs(dx)), r, '#a8987a', '#c8b89a', '#7a6a52')); } }
  function chama(x, y, w, t, k = 1) { const n = Math.max(2, Math.round(w / 10)), f = Q(t, 12);
    for (let i = 0; i < n; i++) { const cx = x - w / 2 + (i + .5) * (w / n), alt = (18 + hsh(i, f) * 22) * k, lg = 8;
      R(cx - lg / 2, y - alt * .7, lg, alt * .7, '#c8321a'); R(cx - lg / 2 + 2, y - alt, lg - 4, alt * .3, '#c8321a'); R(cx - 2, y - alt * .55, 4, alt * .5, '#ff8a2a'); R(cx - 1, y - alt * .3, 2, alt * .3, '#ffe27a'); }
    SOMA(() => A(.1, () => { const hh = 50 * k; for (let yy = 0; yy < hh; yy += 4) { const q = yy / hh, ww = (w + 20) * (1 - q * q * .7); R(x - ww / 2, y - yy - 4, ww, 4, '#ff7a2a'); } })); }
  function fumo(x, y, t, n, alto, s = 1) { for (let i = 0; i < n; i++) { const q = (t * .25 + i / n) % 1, r = Math.round((4 + q * 12) * s / 2) * 2; A(Math.ceil((1 - q) * 4) / 4 * .6, () => bolota(x + Math.sin(q * 5 + i) * 6 + q * 20, y - q * alto, r, '#5a544e', '#7a746c', '#3a3634')); } }
  function respingo(x, y, k) { for (let i = 0; i < 8; i++) { const an = (i / 7) * Math.PI, v = 24 + hsh(i, 2) * 20, px = x + Math.cos(an) * v * k * 1.4, py = y - Math.sin(an) * v * 2.2 * k + 50 * k * k; R(px, py, 4, 4, i % 2 ? '#f0f8ff' : '#a8d8f0'); } R(x - 14 * (1 + k), y - 2, 28 * (1 + k), 4, '#f0f8ff'); }
  function onda(x, y, w, t, i = 0) { R(x - w / 2, y, w, 2, 'rgba(240,248,255,.55)'); R(x - w / 2 + 4 + (Q(t + i, 3) % 2) * 4, y + 4, w - 8, 2, 'rgba(240,248,255,.35)'); }
  function nadador(x, y, i, t, panico) { const pe = PELE[i % PELE.length], b = Q(t + i * .4, panico ? 8 : 3) % 2;
    onda(x, y + 2, 22, t, i); R(x - 4, y - 8, 8, 8, INK); R(x - 3, y - 7, 6, 6, pe); R(x - 3, y - 7, 6, 2, '#2a1a10');
    if (panico) { R(x - 9, y - 14 + b * 2, 3, 10, pe); R(x + 6, y - 14 + (1 - b) * 2, 3, 10, pe); } else { R(b ? x - 12 : x + 6, y - 4, 6, 3, pe); } }
  // barbatana rondando (degraus)
  function barbatana(x, y, d) { for (let r = 0; r < 6; r++) R(x - (r < 2 ? 2 : 0) * d, y - 12 + r * 2, 2 + r * 2, 2, r === 0 ? '#8a9aaa' : '#4a5a6a'); R(x - 6, y, 18, 2, 'rgba(240,248,255,.6)'); }
  // bocarra que salta da água (tubarão ou jacaré): k 0..1 sobe, abre, fecha e afunda
  function bocarra(x, y, k, tipo = 'tubarao') { const tub = tipo !== 'jacare', P = tub ? { cont: '#1a2430', corpo: '#5a6a7a', luz: '#8a9aaa', barriga: '#e8ecf0', esc: '#3a4656' } : { cont: '#1a2410', corpo: '#4a6a2a', luz: '#6a8a3a', barriga: '#c8c890', esc: '#2a3a1a' };
    // sobe da água (0 a .3), boca aberta (.15 a .45), fecha com a vítima (.45 a .6), afunda (.6 a 1)
    const sobe = k < .3 ? ease(k / .3) : k < .6 ? 1 : 1 - ease((k - .6) / .4), abre = k < .15 ? 0 : k < .45 ? 1 : k < .6 ? 1 - (k - .45) / .15 : 0, boca = Math.round(abre * 7) * 2, alto = Math.round(sobe * 56 / 2) * 2;
    if (alto < 4) return; const top = y - alto;
    // de cima pra baixo: focinho, olho, guelra, boca com dentes, maxila de baixo e corpo até a água (cortado na linha d'água)
    const sup = tub ? [6, 10, 14, 16, 18, 20, 20] : [12, 14, 16, 16, 16, 16, 16], inf = tub ? [20, 20, 18] : [16, 16, 16];
    let yy = top; const linha = (w, col, bar) => { if (yy >= y) { yy += 2; return; } R(x - w / 2 - 2, yy, w + 4, 2, P.cont); R(x - w / 2, yy, w, 2, col); if (bar) R(x - bar / 2, yy, bar, 2, P.barriga); R(x - w / 2, yy, 2, 2, P.luz); yy += 2; };
    sup.forEach((w, n) => linha(w, n < 2 ? P.luz : P.corpo));
    if (top + 8 < y) { R(x - 6, top + 6, 4, 2, P.cont); R(x - 6, top + 6, 2, 2, '#ffffff'); if (tub) { R(x + 4, top + 10, 2, 4, P.esc); R(x + 7, top + 10, 2, 4, P.esc); } else { R(x - 8, top - 2, 4, 2, P.esc); R(x + 4, top - 2, 4, 2, P.esc); } }
    if (boca > 0) { for (let b = 0; b < boca; b += 2) { if (yy >= y) break; R(x - 10, yy, 20, 2, P.cont); R(x - 8, yy, 16, 2, b < 2 || b >= boca - 2 ? '#ffffff' : '#7a1a1a'); if (b < 2 || b >= boca - 2) for (let d = 0; d < 4; d++) R(x - 7 + d * 4, yy + (b < 2 ? 2 : -2), 2, 2, '#ffffff'); yy += 2; } }
    else if (k >= .45 && k < .62) { R(x - 12, yy - 2, 4, 6, '#2a3a5a'); R(x + 8, yy - 2, 4, 6, '#2a3a5a'); R(x - 12, yy + 2, 4, 2, '#c8946a'); R(x + 8, yy + 2, 4, 2, '#c8946a'); } // as pernas do banhista pra fora da boca
    inf.forEach((w) => linha(w, P.corpo, 10)); while (yy < y) linha(tub ? 22 : 18, P.corpo, 10);
    respingo(x, y, clamp(k * 1.6, 0, 1)); onda(x, y + 2, 40, k * 3); }
  function predio(x, base, w, h, cor, janela, k = 0, rach = 0, t = 0, luz = 0) { // k = desabando 0..1 (fatias caindo), rach = rachadura
    const fat = 6, hf = Math.round(h / fat / 2) * 2, esc = sombra(cor), cla = clarear(cor);
    const afunda = ease(k) * h, dir = (Math.round(x) % 4 ? 1 : -1);
    for (let s = 0; s < fat; s++) { const y0 = base - h + s * hf + afunda, dx = Math.round(k * (fat - s) * 4 * dir / 2) * 2; if (y0 >= base - 2) continue; const xx = x + dx;
      const hh = Math.min(hf, base - y0); c.save(); c.beginPath(); c.rect(xx - w / 2 - 8, y0 - 20, w + 16, hh + 20); c.clip(); R(xx - w / 2 - 2, y0 - 2, w + 4, hf + 2, INK); R(xx - w / 2, y0, w, hf, cor); R(xx + w / 2 - 6, y0, 6, hf, esc); R(xx - w / 2, y0 + hf - 2, w, 2, esc); // lado na sombra e laje
      for (let p = 0; p < 5; p++) R(xx - w / 2 + 3 + hsh(p, s) * (w - 8), y0 + 2 + hsh(s, p) * (hf - 4), 2, 2, p % 2 ? esc : cla); // textura
      for (let jx = 0; jx < Math.floor((w - 6) / 12); jx++) { const qq = hsh(jx, s * 3 + Math.round(x)), quebrada = rach > 0 && qq < rach * .45, jxx = xx - w / 2 + 5 + jx * 12;
        R(jxx - 1, y0 + 3, 8, hf - 7, INK); R(jxx, y0 + 4, 6, hf - 9, quebrada ? '#1a1a22' : luz && qq < .6 ? '#ffe08a' : janela); if (!quebrada) R(jxx, y0 + 4, 6, 2, luz && qq < .6 ? '#fff4c0' : '#9ac0e0'); R(jxx - 1, y0 + hf - 4, 8, 2, cla); /* peitoril */ }
      if (s === 0) { R(xx - w / 2 - 4, y0 - 4, w + 8, 4, INK); R(xx - w / 2 - 2, y0 - 4, w + 4, 2, cla); R(xx + w / 4 - 6, y0 - 16, 12, 12, INK); R(xx + w / 4 - 5, y0 - 15, 10, 10, '#4a8ab8'); R(xx - w / 4, y0 - 10, 2, 6, '#3a3a3a'); R(xx - w / 4 - 4, y0 - 12, 10, 2, '#3a3a3a'); } // cornija, caixa d'água, antena
      if (s === fat - 1) { R(xx - 6, y0 + hf - 14, 12, 14, INK); R(xx - 5, y0 + hf - 13, 10, 13, '#5a3a24'); R(xx - w / 2, y0 + hf - 2, w, 2, '#2a2420'); } c.restore(); } // porta e oclusão no pé
    if (rach > 0 && k < .05) { let cx = x - w * .2, cy = base - h + 6; for (let i = 0; i < 12 * rach; i++) { cx += (hsh(i, 4) - .5) * 8; cy += 6; R(cx, cy, 2, 6, INK); if (i % 4 === 2) R(cx + 2, cy + 2, 4, 2, INK); } }
    R(x - w / 2 - 6, base - 2, w + 12, 2, '#3a3632'); }
  function hex(c) { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function sombra(c) { const [r, g, b] = hex(c); return `rgb(${r * .68 | 0},${g * .7 | 0},${b * .8 | 0})`; }
  function clarear(c) { const [r, g, b] = hex(c); return `rgb(${Math.min(255, r * 1.15 + 20) | 0},${Math.min(255, g * 1.12 + 18) | 0},${Math.min(255, b * 1.05 + 12) | 0})`; }
  function arvore(x, y, s, t, queima = 0, treme = 0) { const sh = treme ? (Q(t * 10 + x, 1) % 2 ? 2 : -2) * treme : 0, tronco = queima >= 1 ? '#1a1410' : '#5a3a20', copa = queima >= 1 ? null : queima > 0 ? ['#3a2a10', '#6a4a1a'] : ['#2a4a1a', '#3a6a2a', '#5a8a3a'];
    R(x - 3 * s, y - 30 * s, 6 * s, 30 * s, tronco); if (queima >= 1) { R(x - 10 * s, y - 28 * s, 8 * s, 3 * s, tronco); R(x + 3 * s, y - 34 * s, 8 * s, 3 * s, tronco); return; }
    for (let r = 0; r < 4; r++) { const ww = (14 + (r === 1 || r === 2 ? 8 : 0)) * s; R(x - ww / 2 + sh, y - (54 - r * 8) * s, ww, 8 * s, copa[r === 0 ? 2 : r === 3 ? 0 : 1] || copa[1]); } }
  function canoa(x, y, d, t, i, vira = 0) { const tilt = Math.round(vira * 3); if (vira >= 1) { R(x - 22, y - 6, 44, 8, INK); R(x - 20, y - 4, 40, 4, '#7a4a2a'); return; }
    R(x - 22, y - 8 + tilt, 44, 8, INK); R(x - 20, y - 6 + tilt, 40, 4, '#a86a3a'); R(x - 20, y - 6 + tilt, 40, 2, '#c88a5a'); pessoa(x - 4 * d, y - 6, i, t, vira > 0 ? 'panico' : 'parado', d); if (!vira) R(x + 8 * d, y - 20, 2, 20, '#6a4a2a'); onda(x, y, 56, t, i); }
  function carro(x, y, cor, alarme, t) { R(x - 18, y - 12, 36, 10, INK); R(x - 16, y - 10, 32, 6, cor); R(x - 10, y - 18, 20, 8, INK); R(x - 8, y - 16, 16, 6, '#9ac8e8'); R(x - 12, y - 4, 6, 4, INK); R(x + 6, y - 4, 6, 4, INK); if (alarme && Q(t, 4) % 2) SOMA(() => { R(x - 18, y - 10, 4, 4, '#ffb03a'); R(x + 14, y - 10, 4, 4, '#ffb03a'); }); }
  function passaros(o, n, cx, y, t) { for (let i = 0; i < n; i++) { const q = wrap(t * .25 + hsh(i, 3), 1), x = o.sx(cx) + (i % 2 ? 1 : -1) * q * 500, yy = y - q * 160 - (i % 3) * 10, b = Q(t + i, 6) % 2; R(x - 4, yy - (b ? 2 : 0), 3, 2, INK); R(x + 1, yy - (b ? 2 : 0), 3, 2, INK); R(x - 1, yy, 2, 2, INK); } }

  /* ---------- os temas ---------- */
  const MAR = { orla: 330, olivenca: 372, vila: 364, mansao: 410, iate: 372, farol: 360, lagoa: 404, rio: 412, mangue: 430 };
  const TEMA = { orla: 'praia', olivenca: 'praia', vila: 'praia', mansao: 'praia', iate: 'praia', rodoviaria: 'cidade', centro: 'cidade', jorgeamado: 'cidade', palacio: 'cidade', ponte: 'cidade', feira: 'cidade',
    porto: 'porto', armazem: 'porto', fazenda: 'mata', cabruca: 'mata', rio: 'rio', mangue: 'rio', lagoa: 'rio', farol: 'farol', bar: 'interior', cassino: 'interior', laboratorio: 'interior', aeroporto: 'aeroporto', fabrica: 'fabrica', torre: 'fabrica' };

  const T = {
    praia(o) { const y = MAR[o.arena] || 360, fz = o.fz, t = o.t, n = o.lite ? 4 : 6, noite = o.arena === 'iate';
      // banhistas (ou náufragos no iate) espalhados na água
      const vivos = [];
      for (let i = 0; i < n; i++) { const wx = o.home + (i - (n - 1) / 2) * 150 + Math.sin(t * .3 + i) * 10, x = o.sx(wx);
        const ciclo = 3.4, j = Math.floor((t + i * 1.13) / ciclo), q = ((t + i * 1.13) % ciclo) / ciclo, alvo = fz >= 3 && (j + i) % 3 === 0;
        if (alvo && q > .35) { if (q < .75) grande(x, y + 4, () => bocarra(0, 0, (q - .35) / .4, 'tubarao')); else onda(x, y + 2, 30, t, i); continue; }
        if (noite && i % 2 === 0) { canoa(x, y + 4, i % 2 ? 1 : -1, t, i, 0); continue; }
        grande(x, y, () => nadador(0, 0, i, t, fz >= 2)); vivos.push(x); if (alvo && q > .2) grande(x - 60 + (q - .2) / .15 * 60, y + 2, () => barbatana(0, 0, 1)); }
      if (fz >= 2) for (let k = 0; k < (fz >= 3 ? 3 : 2); k++) { const cx = o.sx(o.home + Math.sin(t * .5 + k * 2.4) * 380), d = Math.cos(t * .5 + k * 2.4) > 0 ? -1 : 1; grande(cx, y + 6 + k * 4, () => barbatana(0, 0, d)); }
      // gente na areia: passeando na fase 1, apontando na 2, correndo na 3
      if (fz <= 1) passeio(o, o.home, o.lite ? 4 : 7, 900, FLOOR);
      else fuga(o, o.home, o.lite ? 5 : 9, 520, FLOOR, fz >= 3 ? 'panico' : 'corre', 3);
      if (fz >= 2) { const x = o.sx(o.home - 260); R(x - 2, FLOOR - 70, 4, 70, '#8a6a4a'); R(x - 14, FLOOR - 80, 28, 14, INK); R(x - 12, FLOOR - 78, 24, 10, '#e8402a'); R(x - 6, FLOOR - 76, 12, 6, '#f8f0d8'); if (Q(t, 3) % 2) SOMA(() => A(.4, () => R(x - 20, FLOOR - 86, 40, 26, '#ff4a2a'))); } }, // bandeira vermelha do salva-vidas

    cidade(o) { const fz = o.fz, t = o.t, noite = (window.DayTime?.state?.()?.night || 0) > .5, cores = ['#c8a888', '#a8b8c8', '#d8c098'];
      // dois prédios (um de cada lado da arena): racham na fase 2, desabam um depois do outro na fase 3
      [-1, 1].forEach((lado, n) => { const bx = o.home + lado * 280, x = o.sx(bx), k = fz >= 3 ? clamp((o.dq - .3 - n * 1.4) / 2.4, 0, 1) : 0;
        grande(x, FLOOR, () => { predio(0, 0, 64, 110, cores[(o.arena.length + n) % 3], '#5a7a9a', k, fz >= 2 ? 1 : 0, t, noite); if (fz === 2 && n === 0) pessoa(-12, -72, 3, t, 'acena', 1); if (k > 0 && k < 1) poeira(0, 0, k, 50); });
        if (fz >= 2 && k < 1) fumo(x + 30, FLOOR - 160, t + n, 5, 110);
        if (k >= 1) { for (let i = 0; i < 10; i++) { const w = 24 + hsh(i, 1) * 30; R(x - 80 + i * 16, FLOOR - 12 - hsh(i, 2) * 30, w, 14 + hsh(i, 3) * 12, i % 2 ? '#7a746c' : '#a49c90'); } chama(x - 24, FLOOR - 24, 44, t); chama(x + 34, FLOOR - 30, 34, t + 1); fumo(x, FLOOR - 50, t, o.lite ? 3 : 4, 180, 1.5); } });
      carro(o.sx(o.home - 80), FLOOR, '#c83a2a', fz >= 2, t); carro(o.sx(o.home + 120), FLOOR, '#3a6ac8', fz >= 3, t + .5);
      if (fz <= 1) passeio(o, o.home, o.lite ? 5 : 8, 900, FLOOR); else { fuga(o, o.home - 280, o.lite ? 4 : 6, 480, FLOOR, 'panico', 5); fuga(o, o.home + 280, o.lite ? 4 : 6, 480, FLOOR, 'panico', 6); } },

    porto(o) { const fz = o.fz, t = o.t, bx = o.home - 160, x = o.sx(bx), cols = ['#c84a2a', '#2a6a9a', '#3a8a4a', '#e8a02a', '#8a3a7a', '#2a8a8a'];
      const k = fz >= 3 ? clamp((o.dq - .3) / 1.8, 0, 1) : 0;
      // pilha de contêiner 3 x 3; na fase 3 a coluna de cima tomba em degraus de 90°
      grandeEm(x, FLOOR, () => { for (let r = 0; r < 3; r++) for (let cI = 0; cI < 3; cI++) { const cx = x - 60 + cI * 46, cy = FLOOR - 26 - r * 26, cai = r === 2 && k > 0, kk = cai ? ease(clamp(k * 1.3 - cI * .15, 0, 1)) : 0, gira = Math.min(1, Math.floor(kk * 2)) ;
        const px = cx + kk * (80 + cI * 30), py = cy + kk * (52 + (cI % 2) * 10), w = gira ? 26 : 44, h = gira ? 44 : 24;
        R(px - 2, py - 2 - (gira ? 20 : 0), w + 4, h + 4, INK); R(px, py - (gira ? 20 : 0), w, h, cols[(r * 3 + cI) % cols.length]); R(px, py - (gira ? 20 : 0), w, 2, 'rgba(255,255,255,.3)'); for (let l = 4; l < w - 2; l += 6) R(px + l, py - (gira ? 20 : 0) + 2, 2, h - 4, 'rgba(0,0,0,.25)'); }
      if (k > 0 && k < 1) poeira(x + 60, FLOOR, k, 70); });
      // guindaste: balança na fase 2 (ângulo em degraus), lança quebrada na 3
      const gx = o.sx(bx + 330), ang = fz >= 2 ? (Q(t, 2) % 4 - 1.5) * 6 : 0; grandeEm(gx, FLOOR, () => { R(gx - 6, FLOOR - 170, 12, 170, '#e8b020'); for (let yy = FLOOR - 166; yy < FLOOR; yy += 12) R(gx - 6, yy, 12, 2, '#8a6a10');
      if (fz < 3) { R(gx - 60, FLOOR - 176 + ang, 120, 8, '#e8b020'); R(gx + 40 + ang * 2, FLOOR - 168 + ang, 2, 50, '#3a3a3a'); R(gx + 34 + ang * 2, FLOOR - 120 + ang, 14, 10, '#c84a2a'); }
      else { R(gx - 8, FLOOR - 176, 60, 8, '#e8b020'); R(gx + 50, FLOOR - 170, 8, 120, '#e8b020'); chama(gx, FLOOR - 170, 24, t); fumo(gx, FLOOR - 180, t, 4, 100); } });
      if (fz <= 1) passeio(o, bx, o.lite ? 3 : 6, 700, FLOOR, 7); else fuga(o, bx + 60, o.lite ? 5 : 8, 520, FLOOR, 'panico', 7); },

    mata(o) { const fz = o.fz, t = o.t, n = o.lite ? 7 : 11, fogo = fz >= 3 ? clamp(o.dq / 4, 0, 1) : 0;
      for (let i = 0; i < n; i++) { const wx = o.home + (i - (n - 1) / 2) * 120, x = o.sx(wx), q = Math.abs(i - (n - 1) / 2) / ((n - 1) / 2), queima = fogo > 0 ? clamp((fogo - (1 - q) * .6) * 3, 0, 1) : 0;
        grandeEm(x, FLOOR, () => arvore(x, FLOOR, 1 + hsh(i, 2) * .3, t, queima >= 1 ? 1 : queima > .3 ? .5 : 0, fz >= 2 ? 1 : 0)); if (queima > .1) { chama(x, FLOOR - 70, 44, t + i, Math.min(1, queima * 1.5)); chama(x, FLOOR - 10, 30, t + i + 2, Math.min(1, queima)); if (i % 3 === 0) fumo(x, FLOOR - 110, t + i, 3, 140, 1.3); } }
      if (fz >= 2) passaros(o, o.lite ? 3 : 5, o.home, FLOOR - 80, t);
      // bicho correndo (capivara) e gente fugindo
      if (fz >= 2) for (let i = 0; i < 3; i++) { const d = i % 2 ? 1 : -1, x = o.sx(o.home) + d * wrap(t * 110 + i * 170, 520); R(x - 10, FLOOR - 12, 20, 10, INK); R(x - 8, FLOOR - 10, 16, 6, '#8a5a3a'); R(x + d * 8, FLOOR - 14, 6, 6, '#8a5a3a'); R(x - 6, FLOOR - 4, 2, 4, INK); R(x + 4, FLOOR - 4, 2, 4, INK); }
      if (fz <= 1) passeio(o, o.home, o.lite ? 2 : 4, 700, FLOOR, 9); else fuga(o, o.home, o.lite ? 3 : 6, 520, FLOOR, 'panico', 9); },

    rio(o) { const y = MAR[o.arena] || 410, fz = o.fz, t = o.t, n = o.lite ? 3 : 5;
      for (let i = 0; i < n; i++) { const wx = o.home + (i - (n - 1) / 2) * 190 + Math.sin(t * .2 + i) * 20, x = o.sx(wx), d = i % 2 ? 1 : -1;
        const ciclo = 4, j = Math.floor((t + i * 1.3) / ciclo), q = ((t + i * 1.3) % ciclo) / ciclo, alvo = fz >= 3 && (j + i) % 2 === 0;
        if (alvo && q > .3 && q < .8) { grandeEm(x, y, () => canoa(x, y, d, t, i, clamp((q - .45) / .2, 0, 1))); grande(x + d * 20, y + 4, () => bocarra(0, 0, (q - .3) / .5, 'jacare')); continue; }
        if (alvo && q >= .8) { grande(x + d * 50, y, () => nadador(0, 0, i, t, true)); continue; }
        grandeEm(x, y, () => canoa(x, y, d, t, i, 0));
        if (fz >= 2) { const ex = x - d * (110 - (q * 60)); grandeEm(ex, y, () => { R(ex - 10, y - 4, 20, 4, '#3a5a1a'); R(ex - 8, y - 6, 4, 4, '#4a6a2a'); R(ex + 4, y - 6, 4, 4, '#4a6a2a'); R(ex - 7, y - 5, 2, 2, '#ffe04a'); R(ex + 5, y - 5, 2, 2, '#ffe04a'); onda(ex, y, 26, t, i); }); } }
      if (fz >= 2) fuga(o, o.home, o.lite ? 3 : 6, 520, FLOOR, 'panico', 11); else passeio(o, o.home, o.lite ? 2 : 4, 700, FLOOR, 11); },

    farol(o) { const fz = o.fz, t = o.t, y = MAR.farol, bx = o.home + 230, x = o.sx(bx), k = fz >= 3 ? clamp((o.dq - .4) / 1.6, 0, 1) : 0, passo = Math.min(3, Math.floor(ease(k) * 4));
      // torre: base fica, o topo tomba em degraus de 30° até deitar no mar
      R(x - 14, FLOOR - 90, 28, 90, INK); for (let s = 0; s < 5; s++) R(x - 12, FLOOR - 88 + s * 18, 24, 18, s % 2 ? '#f0f0e8' : '#d83a2a');
      if (passo === 0) { for (let s = 0; s < 4; s++) R(x - 10, FLOOR - 160 + s * 18, 20, 18, s % 2 ? '#d83a2a' : '#f0f0e8'); R(x - 14, FLOOR - 176, 28, 16, INK); const on = fz < 2 || Q(t, 5) % 3; R(x - 10, FLOOR - 172, 20, 10, on ? '#ffe88a' : '#3a3a2a'); if (on) SOMA(() => A(.18, () => { const a = Math.sin(t * 1.5); R(a > 0 ? x : x - 220 * Math.abs(a), FLOOR - 172, 220 * Math.abs(a), 10, '#fff2b0'); })); if (fz >= 2) { for (let i = 0; i < 6; i++) R(x - 6 + (i % 2) * 6, FLOOR - 150 + i * 10, 2, 8, INK); } }
      else { const L = 80, ang = passo * 30 * Math.PI / 180; for (let s = 0; s < 8; s++) { const d = s * 10, px = x + Math.sin(ang) * d, py = FLOOR - 92 - Math.cos(ang) * d; R(px - 8, py - 8, 16, 14, s % 2 ? '#d83a2a' : '#f0f0e8'); } if (passo >= 3) { respingo(x + L + 10, y, clamp((k - .75) / .25, 0, 1)); } }
      if (k > 0 && k < 1) poeira(x, FLOOR - 90, k, 40);
      // pescador no rochedo e barquinho
      grandeEm(o.sx(bx - 330), y + 6, () => canoa(o.sx(bx - 330), y + 6, 1, t, 4, 0));
      if (fz <= 1) passeio(o, bx - 200, o.lite ? 2 : 4, 500, FLOOR, 13); else fuga(o, bx, o.lite ? 4 : 6, 460, FLOOR, 'panico', 13); },

    interior(o) { const fz = o.fz, t = o.t, a = o.arena, k = fz >= 3 ? clamp((o.dq - .3) / .9, 0, 1) : 0;
      // lustres / luminárias do teto: balançam na fase 2, um despenca na 3
      for (let i = 0; i < 3; i++) { const x = o.sx(o.home + (i - 1) * 300), bal = fz >= 2 ? Math.round(Math.sin(t * 3 + i) * 3) * 2 : 0, cai = fz >= 3 && i === 1, yk = cai ? ease(k) * 300 : 0, lx = x + bal;
        if (!cai || k < 1) { R(lx - 1, 0, 2, 120 + yk * 0, cai && k > 0 ? 'rgba(0,0,0,0)' : '#3a3a3a'); R(lx - 16, 120 + yk, 32, 10, INK); R(lx - 14, 122 + yk, 28, 6, a === 'laboratorio' ? '#9ae8ff' : '#e8c24c'); SOMA(() => A(.18, () => R(lx - 30, 128 + yk, 60, 30, a === 'laboratorio' ? '#5af0ff' : '#ffd27a'))); }
        else { for (let j = 0; j < 6; j++) R(lx - 30 + j * 12, FLOOR - 6 - hsh(j, 4) * 8, 6, 4, j % 2 ? '#e8c24c' : '#f0f0e8'); if (Q(t, 10) % 3) SOMA(() => { for (let j = 0; j < 4; j++) R(lx - 10 + hsh(j, Q(t, 10)) * 20, FLOOR - 10 - hsh(Q(t, 10), j) * 20, 2, 2, '#fff2a0'); }); } }
      // o que voa das prateleiras: garrafas (bar), fichas e moedas (cassino), frascos (laboratório)
      if (fz >= 2) { const n = o.lite ? 2 : 3, col = a === 'cassino' ? ['#e8c24c', '#d83a2a', '#2a8a4a'] : a === 'laboratorio' ? ['#5af07a', '#9ae8ff', '#e85ab8'] : ['#3a8a4a', '#8a5a2a', '#c8d8e8'];
        for (let i = 0; i < n; i++) { const q = wrap(t * .6 + hsh(i, 1), 1), x = o.sx(o.home + (hsh(i, 2) - .5) * 800), y = 160 + q * q * (FLOOR - 160); if (q > .92) { R(x - 6, FLOOR - 4, 12, 2, col[i % 3]); continue; } R(x - 2, y - 6, 4, 8, INK); R(x - 1, y - 5, 2, 6, col[i % 3]); } }
      if (a === 'laboratorio' && fz >= 2) { const x = o.sx(o.home - 220); R(x - 16, FLOOR - 70, 32, 70, INK); R(x - 14, FLOOR - 68, 28, 66, fz >= 3 ? '#1a3a2a' : '#3a8a6a'); if (fz >= 3) { R(x - 30, FLOOR - 4, 60, 4, '#5af07a'); for (let i = 0; i < 4; i++) R(x - 12 + i * 8, FLOOR - 60 + (i % 2) * 20, 4, 4, '#c8f8ff'); } }
      // porta da saída com luz: o povo foge por ela
      const px = o.sx(o.home + 380); R(px - 20, FLOOR - 60, 40, 60, INK); R(px - 18, FLOOR - 58, 36, 58, '#ffe8a8'); SOMA(() => A(.15, () => R(px - 40, FLOOR - 70, 80, 70, '#ffe8a8')));
      if (fz <= 1) passeio(o, o.home, o.lite ? 3 : 6, 700, FLOOR, 15); else for (let i = 0; i < (o.lite ? 4 : 8); i++) { const xx = px - 20 - wrap(-o.t * (70 + hsh(i, 4) * 40) + hsh(i, 5) * 640, 640); if (xx > -20 && xx < W + 20) pessoa(xx, FLOOR + (i % 3) * 4, i + 30, t, fz >= 3 ? 'panico' : 'corre', 1); } },

    aeroporto(o) { const fz = o.fz, t = o.t, y0 = FLOOR - 4;
      // terminal ao fundo
      const tx = o.sx(o.home - 250); R(tx - 90, FLOOR - 60, 180, 60, INK); R(tx - 88, FLOOR - 58, 176, 56, '#c8ccd0'); for (let i = 0; i < 10; i++) R(tx - 84 + i * 17, FLOOR - 52, 12, 20, '#5a8ab8'); R(tx - 88, FLOOR - 58, 176, 4, '#e8e8f0');
      if (fz >= 2) { // avião com motor fumegando: passa baixo na 2; na 3 pousa de barriga e arrasta faísca
        const k = fz >= 3 ? clamp((o.dq - .2) / 3, 0, 1) : wrap(t / 7, 1), x = fz >= 3 ? o.sx(o.home + 700 - ease(k) * 900) : W + 120 - k * (W + 240), y = fz >= 3 ? y0 - 18 * (1 - clamp(k * 3, 0, 1)) - 10 : FLOOR - 160 + Math.sin(t) * 6;
        grandeEm(x, y, () => { R(x - 50, y - 12, 100, 16, INK); R(x - 48, y - 10, 96, 12, '#f0f0f4'); R(x - 48, y - 2, 96, 4, '#3a6ac8'); R(x + 30, y - 24, 14, 14, '#f0f0f4'); R(x - 14, y - 4, 40, 6, '#c8ccd0'); for (let i = 0; i < 8; i++) R(x - 40 + i * 10, y - 8, 4, 4, '#5a7a9a'); R(x + 30, y - 24, 14, 2, '#d83a2a');
        chama(x + 10, y + 2, 14, t, .6); }); fumo(x + 20, y - 8, t, o.lite ? 3 : 6, 90, 1.4);
        if (fz >= 3 && k > .3 && k < 1) SOMA(() => { for (let i = 0; i < 8; i++) R(x + 40 + hsh(i, Q(t, 12)) * 60, y0 - hsh(Q(t, 12), i) * 14, 2, 2, i % 2 ? '#fff2a0' : '#ffb03a'); });
        if (fz >= 3 && k >= 1) { chama(x, y0 - 10, 60, t); fumo(x, y0 - 30, t, o.lite ? 4 : 7, 160, 1.3); } }
      if (fz <= 1) passeio(o, o.home - 250, o.lite ? 3 : 6, 500, FLOOR, 17); else fuga(o, o.home - 250, o.lite ? 5 : 9, 520, FLOOR, 'panico', 17); },

    fabrica(o) { const fz = o.fz, t = o.t, bx = o.home + 220, x = o.sx(bx), k = fz >= 3 ? clamp((o.dq - .3) / 1.6, 0, 1) : 0, passo = Math.min(3, Math.floor(ease(k) * 4));
      // chaminé de tijolo: fumaça normal na 1, racha e solta faísca na 2, tomba em degraus na 3
      R(x - 40, FLOOR - 50, 80, 50, INK); R(x - 38, FLOOR - 48, 76, 48, '#6a3a2a'); for (let i = 0; i < 6; i++) R(x - 32 + i * 12, FLOOR - 40, 6, 10, fz >= 2 ? (hsh(i, 2) < .5 ? INK : '#ffb05a') : '#e8c070');
      if (passo === 0) { for (let s = 0; s < 8; s++) { R(x - 10, FLOOR - 50 - (s + 1) * 18, 20, 18, INK); R(x - 8, FLOOR - 50 - (s + 1) * 18 + 2, 16, 16, s % 2 ? '#8a3a24' : '#a04a2a'); } fumo(x, FLOOR - 200, t, o.lite ? 3 : 6, 140, 1.2); if (fz >= 2) for (let i = 0; i < 8; i++) R(x - 4 + (i % 2) * 4, FLOOR - 190 + i * 16, 2, 10, INK); }
      else { const ang = passo * 30 * Math.PI / 180; for (let s = 0; s < 8; s++) { const d = s * 18, px = x + Math.sin(ang) * d, py = FLOOR - 60 - Math.cos(ang) * d; R(px - 9, py - 9, 18, 18, INK); R(px - 7, py - 7, 14, 14, s % 2 ? '#8a3a24' : '#a04a2a'); } }
      if (k > 0 && k < 1) poeira(x + 60, FLOOR, k, 80);
      if (k >= 1) { chama(x + 70, FLOOR - 10, 60, t); fumo(x + 70, FLOOR - 40, t, o.lite ? 4 : 7, 160, 1.3); }
      if (o.arena === 'torre' && fz >= 3) { const hk = clamp((o.dq - 1) / 2.4, 0, 1), hx = o.sx(o.home - 200) + hk * 120, hy = 80 + ease(hk) * (FLOOR - 120), gira = Q(t, 6) % 4; // helicóptero da Firma rodando (degraus de 90°) e caindo
        if (hk < 1) grandeEm(hx, hy, () => { R(hx - 18, hy - 8, 36, 16, INK); R(hx - 16, hy - 6, 32, 12, '#2a2a32'); R(hx + 16, hy - 4, 24, 4, '#2a2a32'); R(hx - 24 + (gira % 2) * 12, hy - 12, gira % 2 ? 24 : 48, 2, '#8a8a92'); fumo(hx, hy, t, 4, 60); }); else { chama(hx, FLOOR - 10, 60, t); fumo(hx, FLOOR - 40, t, 5, 140, 1.3); } }
      if (fz <= 1) passeio(o, bx - 120, o.lite ? 3 : 6, 600, FLOOR, 19); else fuga(o, bx, o.lite ? 5 : 9, 520, FLOOR, 'panico', 19); }
  };

  function desenhar(ctx, o) { if (!ctx || !o) return; const tema = T[TEMA[o.arena]]; if (!tema) return; c = ctx; c.save(); c.imageSmoothingEnabled = false; try { tema(o); } catch (e) { if (!window.__evErro) { window.__evErro = e; console.warn('[arena-eventos]', o.arena, e); } } finally { c.restore(); } }
  window.ArenaEventos = Object.freeze({ desenhar, TEMA });
})();
