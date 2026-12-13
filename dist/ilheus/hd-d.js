/* Capítulo 3 · Ilhéus · cenários HD (parte D, o fim escurece): 83 Palácio Paranaguá na chuva · 84 Iate do Patrão ·
   85 Fábrica abandonada na tempestade · 86 Laboratório secreto · 87 Torre Cacau Dourado · 88 Cemitério da Vitória · 89 BR-415 à noite.
   Arte 482x270 (2x), chão em 212-220. Ver ilheus/hd-kit.js e ilheus/hd-vida.js. */
(() => {
  'use strict';
  const X = window.IlheusHDKit; if (!X || window.IlheusHDd) return;
  const { LW, LH, R, hash, mix, sh, cl, pick, disco, oval, linha, fio, ruido, brilho, fumaca, poeiraAr, txt, relevo, figurante, reboco, azulejo, janela, ventilador, lampadaTeto, cartaz, tijolo, cachorro, urubu, vagalumes,
    CUR, camada, larg, por, visivel, cada, noiteK, lite, sol, MAR, marFundo, marVivo, ilha, morroCasas, skyline, janelasNoite, telhado, sobrado, casinha, predio, coqueiro, arvoreMata, cacaueiro, pedra,
    barco, poste, banco, carro, chao, paredeInterna, quadro, HK } = X;
  const HD = window.IlheusHD, B = window.IlheusHDb || {};
  const W = () => CUR.W;
  const Q = (t, f) => Math.floor(t * f);
  const oc = (c, x, base, w, a = .32) => { for (let j = 0; j < 4; j++) R(c, x - 1, base - 4 + j, w + 2, 1, `rgba(0,0,0,${(a * j / 4).toFixed(3)})`); };
  const mar = (c, s, t, camL, y0, y1, P, o = {}) => { const k = o.k ?? .1; por(c, camada('mar' + y0 + '-' + y1, larg(k), LH, (g, w) => marFundo(g, w, y0, y1, P, CUR.id || 0)), camL, k); marVivo(c, s, t, camL, y0, y1, P, o); };
  // céu de tempestade: nuvens pesadas em faixas que andam, relâmpago que clareia tudo e o raio em degraus
  function nuvemPesada(c, x, y, w, cor, cor2, sd) { for (let k = 0; k < 5; k++) { const cx = x + (k / 4) * w, rx = w * (.22 + hash(k + sd) * .12), ry = 8 + hash(k * 3 + sd) * 8; oval(c, cx, y - ry * .3 + (k % 2) * 3, rx, ry, cor); } for (let k = 0; k < 4; k++) oval(c, x + w * (.15 + k * .23), y + 6, w * .2, 5, cor2); R(c, x - w * .1, y + 8, w * 1.2, 2, cor2); }
  function tempestade(c, t, camL, sd, o = {}) { for (let y = 0; y < 160; y++) R(c, 0, y, LW, 1, mix('#10121a', '#262a36', y / 160));
    for (let k = 0; k < 3; k++) { const vel = 3 + k * 3, yb = 18 + k * 30, n = 6; for (let i = 0; i < n; i++) { const w = 90 + hash(i + k * 9 + sd) * 80, x = ((i * 150 + hash(i * 5 + k) * 60 - t * vel - camL * (.03 + k * .03)) % (n * 150) + n * 150) % (n * 150) - 160; nuvemPesada(c, x, yb + hash(i + k) * 10, w, mix('#2a2e3a', '#3a3e4c', k / 3), mix('#181a22', '#22252e', k / 3), i + k * 7); } }
    const per = o.per || 7, u = (t + sd) % per; if (u < .35) { const a = u < .08 || (u > .16 && u < .22) ? .45 : .12; c.fillStyle = `rgba(220,226,255,${a})`; c.fillRect(0, 0, LW, LH); let x = 80 + hash(Math.floor((t + sd) / per)) * 320, y = 20; c.fillStyle = '#f2f4ff'; while (y < 150) { const nx = x + (hash(y + x) - .5) * 18; for (let j = 0; j < 8; j++) c.fillRect(Math.round(x + (nx - x) * j / 8), y + j, 2, 1); if (hash(y * 3 + x) > .8) for (let j = 0; j < 10; j++) c.fillRect(Math.round(nx + j), y + 8 + j, 1, 1); x = nx; y += 8; } } }
  const flash = (t, sd, per = 7) => { const u = (t + sd) % per; return u < .08 || (u > .16 && u < .22) ? 1 : 0; };
  function chuvaInterna(c, t, x0, x1, y0, y1, n, a = .5) { for (let i = 0; i < n; i++) { const x = x0 + hash(i * 3.1) * (x1 - x0), y = y0 + (((t * 260 + hash(i) * 400) % (y1 - y0)) + (y1 - y0)) % (y1 - y0); R(c, x - (y - y0) * .1, y, 1, 5, `rgba(180,200,230,${a})`); } }

  /* =====================================================================================
     83 · PALÁCIO PARANAGUÁ (22h, chuva): a prefeitura neoclássica amarela iluminada por baixo, a praça com chafariz,
     palmeiras imperiais, poças refletindo as luzes, gente de guarda-chuva correndo, carro da Firma parado na porta.
     ===================================================================================== */
  const P83 = { PALACIO: 900 };
  function palacio(c, x, base) { const F = '#e8c870', Fs = '#b8984a', Fl = '#fff2c0', w = 320, h = 110, top = base - h; R(c, x - 1, top - 1, w + 2, h + 1, '#7a6030'); reboco(c, x, top, w, h, F, 83); R(c, x, top, w, 3, Fl);
    R(c, x - 6, top - 10, w + 12, 10, '#f2efe6'); R(c, x - 6, top - 10, w + 12, 1, '#ffffff'); for (let i = 0; i < w; i += 10) { R(c, x + i, top - 18, 6, 8, '#f2efe6'); R(c, x + i + 1, top - 17, 4, 1, '#ffffff'); } R(c, x - 6, top - 20, w + 12, 3, '#f2efe6');
    for (let j = 0; j < 30; j++) R(c, x + w / 2 - 70 + j * 2.3, top - 20 - j, 140 - j * 4.6, 1, j % 4 ? '#f2efe6' : '#d8d2c6'); txt(c, 'PREFEITURA', x + w / 2, top - 34, '#8a7a50', { s: 1 }); R(c, x + w / 2 - 6, top - 60, 12, 10, '#f2efe6'); disco(c, x + w / 2, top - 55, 4, '#2a2a2e'); R(c, x + w / 2, top - 58, 1, 3, '#f2efe6');
    for (let k = 0; k < 8; k++) { const cx = x + w / 2 - 70 + k * 20; R(c, cx, top, 8, h, '#f2efe6'); R(c, cx, top, 2, h, '#ffffff'); R(c, cx + 6, top, 2, h, '#c8c0b0'); R(c, cx - 2, top, 12, 3, '#ffffff'); R(c, cx - 2, base - 6, 12, 6, '#d8d2c6'); }
    for (let a = 0; a < 2; a++) for (let k = 0; k < 10; k++) { if (k > 2 && k < 7) continue; const jx = x + 12 + k * 30, jy = top + 14 + a * 46; R(c, jx - 2, jy - 6, 18, 38, '#f2efe6'); R(c, jx, jy, 14, 30, '#2a2a34'); R(c, jx + 1, jy + 1, 5, 28, '#3a4a5a'); R(c, jx + 6, jy, 2, 30, '#f2efe6'); for (let j = 0; j < 6; j++) R(c, jx - 2 + j, jy - 6 - j, 18 - j * 2, 1, '#f2efe6'); }
    for (let k = 0; k < 6; k++) R(c, x + w / 2 - 60 + k * 2, base - 6 + k, 120 - k * 4, 1, '#c8c0b0'); oc(c, x, base, w); }
  function d83(c, s, t, camL) { const sN = { ...s, night: Math.max(s?.night || 0, .9) }; HK.sky(c, sN, t, camL, {}); c.fillStyle = 'rgba(20,24,36,.45)'; c.fillRect(0, 0, LW, 150);
    por(c, camada('longe', larg(.08), LH, (g, w) => { skyline(g, w, 150, { predios: ['#2a3046', '#323a52', '#262c40'] }, 83, { min: 14, var: 34 }); janelasNoite(g, w, 150, 83, .35); }), camL, .08);
    por(c, camada('casario', larg(.3), LH, (g, w) => { for (let x = -10, i = 0; x < w; i++) { const bw = 50 + Math.floor(hash(i * 4.1) * 40); sobrado(g, x, 190, bw, 2, pick(['#8a7a5a', '#6a7a6a', '#7a6a6a', '#6a6a7a'], i), i + 830, { ah: 24, frontao: false }); x += bw + 4; } c.fillStyle = 'rgba(0,0,0,0)'; }), camL, .3);
    cada(camL, 40, 10, 10, (sx, i) => { if (hash(i * 7) > .55) R(c, sx, 150 + (i % 3) * 14, 4, 6, 'rgba(255,214,140,.8)'); }, .3);
    por(c, camada('meio', W(), LH, (g, w) => { palacio(g, P83.PALACIO, 212);
      for (let i = 0; i < w / 220; i++) { const x = 100 + i * 220; if (Math.abs(x - P83.PALACIO - 160) < 220) continue; R(g, x - 2, 90, 4, 122, '#8a8478'); for (let j = 0; j < 122; j += 6) R(g, x - 2, 90 + j, 4, 1, '#6a665c'); for (let k = 0; k < 9; k++) { const a = -Math.PI + k * Math.PI / 8; for (let j = 0; j < 22; j++) R(g, x + Math.cos(a) * j * 1.3, 90 + Math.sin(a) * j * .6 + j * j * .03, 2, 1, j % 3 ? '#2e5a3a' : '#3e7a4a'); } }
      { const x = P83.PALACIO - 200; R(g, x - 30, 200, 60, 12, '#c8c0b0'); R(g, x - 30, 200, 60, 1, '#e8e2d6'); R(g, x - 26, 202, 52, 4, '#3a5a7a'); R(g, x - 4, 176, 8, 24, '#c8c0b0'); R(g, x - 12, 174, 24, 4, '#c8c0b0'); } }), camL, 1);
    { const bx = P83.PALACIO + 20 - camL; for (let k = 0; k < 5; k++) if (visivel(bx + k * 70, 20)) X.refletor(c, bx + k * 70, 213); }
    // chafariz jorrando
    { const sx = P83.PALACIO - 200 - camL; if (visivel(sx, 40)) for (let k = 0; k < 14; k++) { const u = ((t * 1.2 + k / 14) % 1), d = (k % 2 ? 1 : -1) * u * 16; R(c, sx + d, 172 - Math.sin(u * Math.PI) * 14 + u * 26, 1, 2, 'rgba(200,220,255,.8)'); } }
    por(c, camada('chao', W(), LH, (g, w) => { chao(g, 'paralelepipedo', 83, {}); for (let j = 0; j < 58; j++) R(g, 0, 212 + j, w, 1, `rgba(10,16,30,${(.25 + j / 58 * .15).toFixed(3)})`); for (let i = 0; i < w / 70; i++) { const x = hash(i * 3.7) * w, y = 222 + hash(i * 1.9) * 40; oval(g, x, y, 14 + hash(i) * 16, 3, 'rgba(60,80,110,.7)'); } }), camL, 1);
    // reflexo das luzes do palácio nas poças
    { const sx = P83.PALACIO + 160 - camL; if (visivel(sx, 200)) for (let y = 216; y < 266; y += 2) { const ph = Math.sin(t * 4 + y) * 2; R(c, sx - 120 + ph, y, 240, 1, `rgba(255,214,130,${(.12 * (1 - (y - 216) / 50)).toFixed(3)})`); } }
    // carro da Firma parado com o pisca, pessoas de guarda-chuva correndo
    { const sx = P83.PALACIO + 340 - camL; if (visivel(sx, 60)) { carro(c, sx, 222, '#1a1a1e', -1, { w: 46 }); if (Q(t, 2) % 2) { R(c, sx, 214, 3, 2, '#ffb030'); R(c, sx + 43, 214, 3, 2, '#ffb030'); } } }
    cada(camL, 160, 30, 30, (sx, i) => { if (hash(i * 3) < .4) return; const dir = i % 2 ? 1 : -1, anda = ((t * 30 * dir) % 160 + 160) % 160 - 80, x = sx + anda; figurante(c, x, 224, t * 6, i + 831, { roupas: ['#2a2a30', '#3a3a5a', '#5a2a2a'] }); const cor = pick(['#1a1a1e', '#c43c3a', '#2a4a8a', '#e8c040'], i); for (let j = 0; j < 5; j++) R(c, x - 8 + j, 198 - 5 + j, 17 - j * 2, 1, cor); R(c, x, 198, 1, 8, '#2a2a2e'); });
  }
  HD[83] = { draw: d83, lights: (g, s, t, camL) => { const sx = P83.PALACIO + 160 - camL; if (visivel(sx, 220)) { brilho(g, sx, 150, 160, '255,214,130', .45); for (let k = 0; k < 5; k++) brilho(g, sx - 140 + k * 70, 210, 30, '255,230,160', .5); } { const fx = P83.PALACIO - 200 - camL; if (visivel(fx, 40)) brilho(g, fx, 190, 30, '160,200,255', .3); } },
    luzFixa: true, fora: true, rua: true, chuva: .85, chaoY: 213, firma: { evita: [[P83.PALACIO - 60, P83.PALACIO + 380]], outdoorY: [96, 104] }, lamp: { tipo: 'colonial', passo: 160, ini: 80, y: 160 },
    interact: [['lever', 4200, 'luzes']] };

  /* =====================================================================================
     84 · IATE DO PATRÃO (23h12): o convés do Cacau Dourado I no mar. Deck de teca, guarda-corpo de inox, a cabine
     (CABINE) com vidro iluminado, jacuzzi soltando vapor, mesa com champanhe, seguranças, holofote varrendo o mar,
     a cidade de Ilhéus como um colar de luzes lá longe e a lua no mar.
     ===================================================================================== */
  const I84 = { CABINE: 1300 };
  function d84(c, s, t, camL) { const sN = { ...s, night: 1, sunT: null, moonT: .45 }; HK.sky(c, sN, t, camL, {});
    por(c, camada('cidade', larg(.03), LH, (g, w) => { morroCasas(g, w, 132, 26, { mato: '#1a2234', casas: ['#2a3246'], pe: 0 }, 84); skyline(g, w, 132, { predios: ['#1e2638', '#222a3e'] }, 84, { min: 6, var: 18 }); janelasNoite(g, w, 132, 84, .5); for (let x = 0; x < w; x += 3) if (hash(x) > .6) R(g, x, 131, 1, 1, '#ffd890'); }), camL, .03);
    mar(c, sN, t, camL, 132, 206, MAR.noite, { k: .2 });
    // o iate balança: tudo do convés sobe e desce 1 px
    const bal = Math.round(Math.sin(t * .9) * 1.2);
    c.save(); c.translate(0, bal);
    por(c, camada('conves', W(), LH, (g, w) => { const x = I84.CABINE; R(g, 0, 196, w, 16, '#f2efe6'); R(g, 0, 196, w, 1, '#ffffff'); R(g, 0, 208, w, 4, '#2a3a5a');
      R(g, x - 160, 110, 320, 86, '#f2efe6'); R(g, x - 160, 110, 320, 2, '#ffffff'); R(g, x + 156, 110, 4, 86, '#c8c8c0'); for (let k = 0; k < 7; k++) { R(g, x - 150 + k * 44, 122, 38, 40, '#14202e'); R(g, x - 150 + k * 44, 122, 38, 2, '#2a3a4e'); } R(g, x - 180, 102, 360, 8, '#e8e2d6'); R(g, x - 80, 80, 160, 22, '#f2efe6'); for (let k = 0; k < 4; k++) R(g, x - 70 + k * 36, 84, 30, 12, '#14202e'); R(g, x - 4, 50, 3, 30, '#c8c8d0'); R(g, x - 14, 56, 24, 2, '#c8c8d0'); txt(g, 'CACAU DOURADO I', x, 168, '#c8a020', { s: 1 });
      for (let x2 = 0; x2 < w; x2 += 10) { R(g, x2, 180, 1, 16, '#c8ccd4'); } R(g, 0, 180, w, 2, '#e8ecf2'); R(g, 0, 188, w, 1, '#a8acb4');
      for (let bx = 40; bx < w; bx += 120) { R(g, bx - 1, 190, 3, 6, '#3a3e44'); R(g, bx - 2, 188, 5, 2, '#fff2c0'); R(g, bx - 2, 187, 5, 1, '#5a5e64'); } { const jx = x - 420; R(g, jx - 40, 186, 80, 10, '#e8e2d6'); R(g, jx - 36, 188, 72, 4, '#2a8ab0'); R(g, jx - 36, 188, 72, 1, '#6ad0f0'); }
      { const mx = x + 300; R(g, mx - 20, 176, 40, 3, '#f2efe6'); R(g, mx - 1, 179, 3, 17, '#c8c8d0'); for (let k = 0; k < 3; k++) { R(g, mx - 14 + k * 10, 168, 3, 8, '#1a3a1a'); R(g, mx - 13 + k * 10, 165, 1, 3, '#c8a020'); } R(g, mx + 30, 186, 10, 2, '#5a3a20'); R(g, mx + 30, 172, 2, 14, '#5a3a20'); } }), camL, 1);
    // cabine iluminada: silhueta do Patrão andando atrás do vidro
    { const sx = I84.CABINE - camL; if (visivel(sx, 180)) { for (let k = 0; k < 7; k++) R(c, sx - 148 + k * 44, 124, 34, 36, 'rgba(255,214,140,.28)'); const px2 = sx - 100 + ((t * 10) % 200); R(c, px2, 130, 10, 30, 'rgba(10,8,6,.75)'); R(c, px2 + 2, 124, 6, 6, 'rgba(10,8,6,.75)'); } }
    // vapor da jacuzzi, seguranças, holofote varrendo
    { const sx = I84.CABINE - 420 - camL; if (visivel(sx, 60)) for (let k = 0; k < 8; k++) { const u = ((t * .4 + k / 8) % 1); R(c, sx - 30 + k * 8 + Math.sin(t + k) * 3, 184 - u * 30, 6, 3, `rgba(220,230,240,${(.3 * (1 - u)).toFixed(2)})`); } }
    for (let k = 0; k < 3; k++) { const per = 400, u = (t * 12 + k * 200) % (per * 2), wx = 300 + k * 700 + (u < per ? u : per * 2 - u), sx = wx - camL; if (visivel(sx, 20)) { figurante(c, sx, 214, t * 2, k + 840, { roupas: ['#1a1a1e'], esc: 1.1 }); R(c, sx - 2, 190, 5, 1, '#3a3a40'); } }
    c.restore();
    { const sx = I84.CABINE - camL; if (visivel(sx, 420)) { const ang = Math.sin(t * .4) * .9; c.save(); c.globalCompositeOperation = 'lighter'; for (let j = 0; j < 300; j += 3) { const x = sx + Math.sin(ang) * j * 1.2, y = 58 + j * .3, ww = 4 + j * .14; R(c, x - ww / 2, y, ww, 3, `rgba(255,250,220,${(.12 * (1 - j / 300)).toFixed(3)})`); } c.restore(); } }
    por(c, camada('chao', W(), LH, (g, w) => { chao(g, 'deck', 84, {}); }), camL, 1);
  }
  HD[84] = { draw: d84, lights: (g, s, t, camL) => { const sx = I84.CABINE - camL; if (visivel(sx, 220)) { brilho(g, sx, 140, 150, '255,214,140', .5); brilho(g, sx, 58, 16, '255,250,220', .8); } const jx = I84.CABINE - 420 - camL; if (visivel(jx, 60)) brilho(g, jx, 188, 40, '80,200,255', .45); cada(camL, 120, 40, 30, (bx) => brilho(g, bx, 189, 14, '255,230,180', .45)); },
    luzFixa: true, fora: true, agua: [132, 206], semAves: true, lamp: { tipo: 'orla', passo: 260, ini: 130, y: 174, apoio: 180, semPoste: true },
    interact: [['puddle', 2800, 70], ['lever', 4400, 'luzes']] };

  /* =====================================================================================
     85 · FÁBRICA ABANDONADA (2h30, tempestade, por dentro): a velha fábrica de chocolate da Firma. Telhado furado mostrando
     o céu de tempestade e a chuva caindo pelos buracos, tachos de chocolate enferrujados, esteiras paradas, correntes,
     vidraças quebradas piscando com os relâmpagos, poças e ratos.
     ===================================================================================== */
  function parede85(c, w) { tijolo(c, 0, 20, w, 182, '#7a4a32', 85); R(c, 0, 200, w, 14, '#3a3634'); R(c, 0, 200, w, 1, '#5a5450'); for (let x = 0; x < w; x += 30) R(c, x, 201, 1, 13, '#2a2624'); ruido(c, 0, 20, w, 182, ['rgba(0,0,0,.25)', 'rgba(40,60,40,.25)'], .1, 85);
    for (let x = 30; x < w; x += 160) { janela(c, x, 50, 70, 60, '#3a3a40', { folhas: 4 }); for (let k = 0; k < 6; k++) { const qx = x + hash(x + k) * 60, qy = 50 + hash(k * 3 + x) * 50; R(c, qx, qy, 8, 6, 'rgba(60,70,80,.85)'); linha(c, qx, qy, qx + 8, qy + 6, 'rgba(200,210,220,.4)'); } }
    for (let i = 0; i < w / 100; i++) { const x = hash(i * 5.3) * w; for (let j = 0; j < 60; j++) R(c, x + Math.sin(j * .3) * 2, 110 + j, 2, 1, 'rgba(20,30,20,.35)'); } // escorrido
    for (let x = 0; x < w; x += 200) txt(c, 'CHOCOLATE IRACEMA', x + 100, 30, 'rgba(240,220,180,.35)', { s: 1 });
    for (let j = 0; j < 12; j++) R(c, 0, 190 + j, w, 1, `rgba(0,0,0,${(j / 12 * .4).toFixed(3)})`); }
  function tacho(c, x, base, sd) { for (let j = 0; j < 30; j++) { const ww = Math.round(26 - Math.abs(j - 10) * .3); R(c, x - ww, base - 50 + j, ww * 2, 1, j < 3 ? '#8a6a4a' : '#6a4a32'); R(c, x - ww, base - 50 + j, 4, 1, '#9a7a5a'); } R(c, x - 24, base - 50, 48, 3, '#3a2010'); for (let k = 0; k < 6; k++) R(c, x - 20 + hash(k + sd) * 40, base - 46 + hash(k * 3 + sd) * 24, 4, 3, 'rgba(160,80,30,.6)'); for (const lx of [x - 20, x + 16]) R(c, lx, base - 20, 4, 20, '#4a3a2a'); oc(c, x - 24, base, 48); }
  function d85(c, s, t, camL) { tempestade(c, t, camL, 85);
    por(c, camada('parede', W(), LH, (g, w) => { parede85(g, w); R(g, 0, 0, w, 20, '#1a1a1e'); for (let x = 0; x < w; x += 6) R(g, x, 12, 4, 8, '#2a2a2e'); for (let x = 60; x < w; x += 260) g.clearRect(x, 0, 80 + hash(x) * 40, 18); }), camL, 1);
    // chuva entrando pelos buracos do telhado
    for (let x = 60; x < W(); x += 260) { const sx = x - camL; if (!visivel(sx, 120)) continue; chuvaInterna(c, t, sx, sx + 90, 18, 212, lite() ? 12 : 30, .45); for (let k = 0; k < 4; k++) R(c, sx + 10 + k * 20, 210 + (Q(t, 8) + k) % 3, 3, 1, 'rgba(200,220,255,.7)'); }
    por(c, camada('maquinas', W(), LH, (g, w) => { for (let i = 0; i < w / 240; i++) { const x = 120 + i * 240; tacho(g, x, 212, i); R(g, x + 40, 180, 120, 6, '#3a3a40'); for (let k = 0; k < 120; k += 8) disco(g, x + 44 + k, 183, 3, '#5a5a62'); R(g, x + 40, 186, 4, 26, '#3a3a40'); R(g, x + 156, 186, 4, 26, '#3a3a40'); for (let k = 0; k < 3; k++) { R(g, x + 60 + k * 30, 170, 16, 10, '#8a6a40'); R(g, x + 60 + k * 30, 170, 16, 1, '#a8885a'); } for (let y = 20; y < 160; y += 3) R(g, x + 100 + (y % 6 ? 0 : 1), y, 2, 2, '#4a4a50'); R(g, x + 96, 160, 10, 6, '#5a5a62'); } }), camL, 1);
    por(c, camada('chao', W(), LH, (g, w) => { chao(g, 'cimento', 85, {}); for (let j = 0; j < 58; j++) R(g, 0, 212 + j, w, 1, `rgba(0,0,0,${(.3 + j / 58 * .2).toFixed(3)})`); for (let x = 60; x < w; x += 260) { oval(g, x + 50, 230, 50, 5, 'rgba(70,90,120,.6)'); R(g, x + 20, 229, 30, 1, 'rgba(200,220,255,.25)'); } }), camL, 1);
    // relâmpago acendendo a sala, correntes balançando, ratos
    for (let k = 0; k < 8; k++) { const sx = 60 + k * 220 - camL; if (visivel(sx, 20)) { const bal = Math.round(Math.sin(t * .8 + k) * 3); for (let y = 20; y < 110; y += 3) R(c, sx + Math.round(bal * (y - 20) / 90), y, 2, 2, '#5a5a62'); R(c, sx + bal - 3, 110, 8, 6, '#6a6a72'); } }
    for (let k = 0; k < 2; k++) { const per = W() + 100, wx = (t * (70 + k * 20) + k * 500) % per, sx = wx - camL; if (visivel(sx, 10)) { R(c, sx, 224, 6, 3, '#3a3a3e'); R(c, sx + 6, 223, 2, 2, '#3a3a3e'); R(c, sx - 4, 225, 4, 1, '#5a4a4a'); } }
    for (let k = 0; k < 4; k++) { const sx = 260 + k * 480 - camL; if (visivel(sx, 30)) { R(c, sx, 18, 1, 16, '#2a2a2e'); R(c, sx - 6, 34, 13, 4, '#3a3e44'); R(c, sx - 7, 38, 15, 1, '#5a5e64'); R(c, sx - 2, 39, 5, 2, Q(t, 7 + k) % 11 > 1 ? '#fff2c0' : '#5a5a50'); } }
    if (flash(t, 85)) { c.fillStyle = 'rgba(200,210,255,.18)'; c.fillRect(0, 0, LW, LH); }
  }
  HD[85] = { draw: d85, lights: (g, s, t, camL) => { if (flash(t, 85)) for (let x = 30; x < W(); x += 160) { const sx = x + 35 - camL; if (visivel(sx, 80)) brilho(g, sx, 80, 70, '200,210,255', .6); } for (let k = 0; k < 4; k++) { const sx = 260 + k * 480 - camL; if (visivel(sx, 60) && Q(t, 7 + k) % 11 > 1) brilho(g, sx, 41, 50, '255,220,150', .45); } },
    luzFixa: true, firma: { outdoors: false }, interact: [['lever', 4600, 'luzes']] };

  /* =====================================================================================
     86 · LABORATÓRIO SECRETO (3h, debaixo da fábrica): luz fria, tanques de vidro com líquido verde e bolhas,
     robôs (cópias) dormindo em cápsulas, o MOTOR do pai brilhando no centro, cabos no chão, telas com gráficos, vapor.
     ===================================================================================== */
  const L86 = { MOTOR: 1500 };
  function parede86(c, w) { R(c, 0, 0, w, LH, '#1a2028'); for (let x = 0; x < w; x += 40) { R(c, x, 14, 38, 186, '#222a34'); R(c, x, 14, 1, 186, '#2e3846'); R(c, x + 37, 14, 1, 186, '#141a22'); for (let y = 20; y < 200; y += 30) { R(c, x + 4, y, 2, 2, '#3a4656'); R(c, x + 32, y, 2, 2, '#3a4656'); } } R(c, 0, 0, w, 14, '#10141a'); for (let x = 0; x < w; x += 12) R(c, x, 8, 8, 4, '#2a3240');
    for (let x = 0; x < w; x += 300) { R(c, x + 30, 40, 80, 50, '#0a0e14'); R(c, x + 32, 42, 76, 46, '#0e2a22'); for (let k = 0; k < 6; k++) R(c, x + 36 + k * 12, 80 - hash(k + x) * 30, 8, 4 + hash(k + x) * 30, '#2ad89a'); R(c, x + 32, 42, 76, 1, '#4af0b0'); }
    for (let i = 0; i < 6; i++) { const y = 150 + i * 6; R(c, 0, y, w, 2, pick(['#2a3a4a', '#3a2a2a', '#2a3a2a'], i)); }
    for (let j = 0; j < 12; j++) R(c, 0, 188 + j, w, 1, `rgba(0,0,0,${(j / 12 * .4).toFixed(3)})`); }
  function tanque(c, x, base, t, sd, dentro) { R(c, x - 18, base - 120, 36, 120, '#1a2a2a'); R(c, x - 16, base - 112, 32, 100, 'rgba(60,220,140,.35)'); R(c, x - 16, base - 112, 4, 100, 'rgba(200,255,220,.25)'); R(c, x - 20, base - 124, 40, 12, '#3a4656'); R(c, x - 20, base - 12, 40, 12, '#3a4656'); R(c, x - 20, base - 124, 40, 1, '#5a6a7a');
    if (dentro) { R(c, x - 5, base - 92, 10, 10, 'rgba(20,40,30,.7)'); R(c, x - 7, base - 82, 14, 30, 'rgba(20,40,30,.7)'); R(c, x - 3, base - 89, 2, 2, Q(t, .5 + sd * .1) % 5 ? '#ff3a3a' : '#3a1a1a'); }
    for (let k = 0; k < 6; k++) { const u = ((t * .5 + k / 6 + hash(sd)) % 1); R(c, x - 10 + hash(k + sd) * 20, base - 14 - u * 96, 2, 2, 'rgba(220,255,230,.7)'); } }
  function d86(c, s, t, camL) { R(c, 0, 0, LW, LH, '#0a0e14');
    por(c, camada('parede', W(), LH, (g, w) => parede86(g, w)), camL, 1);
    cada(camL, 140, 60, 40, (sx, i) => { if (Math.abs(sx + camL - L86.MOTOR) < 160) return; tanque(c, sx, 212, t, i, i % 2 === 0); });
    // o MOTOR do pai no pedestal, pulsando
    { const sx = L86.MOTOR - camL; if (visivel(sx, 120)) { R(c, sx - 50, 196, 100, 16, '#2a3240'); R(c, sx - 50, 196, 100, 1, '#4a5666'); R(c, sx - 30, 150, 60, 46, '#a87a2a'); R(c, sx - 30, 150, 8, 46, '#dcb44a'); R(c, sx + 22, 150, 8, 46, '#7a5420'); for (let k = 0; k < 5; k++) R(c, sx - 26 + k * 12, 156, 6, 36, '#8a6020'); const p = .5 + Math.sin(t * 3) * .5; disco(c, sx, 140, 8, '#ffd27a'); disco(c, sx, 140, 5, '#fff6d0'); c.save(); c.globalCompositeOperation = 'lighter'; disco(c, sx, 140, 14 + p * 4, `rgba(255,210,120,${(.25 + p * .2).toFixed(2)})`); c.restore(); for (let k = 0; k < 4; k++) { const a = t * 2 + k * 1.57; R(c, sx + Math.cos(a) * 24, 140 + Math.sin(a) * 8, 2, 2, '#ffe6a0'); } for (let k = 0; k < 6; k++) fio(c, sx - 40 + k * 16, 196, sx - 200 + k * 80, 212, 6, pick(['#2a2a2e', '#c43c3a', '#2a6ab8'], k)); } }
    por(c, camada('chao', W(), LH, (g, w) => { chao(g, 'metal', 86, {}); for (let j = 0; j < 58; j++) R(g, 0, 212 + j, w, 1, `rgba(0,10,20,${(.25 + j / 58 * .2).toFixed(3)})`); }), camL, 1);
    for (let j = 0; j < 8; j++) { const ox = Math.round(Math.sin(t * .2 + j) * 40); c.fillStyle = `rgba(160,220,200,${(.04 * (1 - j / 8)).toFixed(3)})`; c.fillRect(ox - 50, 196 + j * 2, LW + 100, 2); } // vapor frio no chão
    for (let k = 0; k < 2; k++) { const per = 500, u = (t * 20 + k * 250) % (per * 2), wx = 400 + k * 900 + (u < per ? u : per * 2 - u), sx = wx - camL; if (visivel(sx, 20)) { figurante(c, sx, 214, t * 2, k + 860, { roupas: ['#e8ecf2'] }); R(c, sx - 3, 194, 7, 2, '#c8f0ff'); } }
  }
  HD[86] = { draw: d86, lights: (g, s, t, camL) => { cada(camL, 140, 60, 40, (sx) => { if (Math.abs(sx + camL - L86.MOTOR) < 160) return; brilho(g, sx, 150, 40, '80,255,170', .35); }); const sx = L86.MOTOR - camL; if (visivel(sx, 120)) brilho(g, sx, 140, 90, '255,210,120', .45 + Math.sin(t * 3) * .15); cada(camL, 300, 70, 60, (mx) => brilho(g, mx, 64, 40, '60,240,170', .25)); },
    luzFixa: true, interact: [['lever', 3600, 'luzes']] };

  /* =====================================================================================
     87 · TORRE CACAU DOURADO (23h54, tempestade no topo do prédio): o heliponto (HELI) com o H pintado, antenas com
     luz vermelha piscando, o letreiro gigante CACAU DOURADO meio apagado, a cidade lá embaixo, relâmpagos e chuva forte.
     ===================================================================================== */
  const T87 = { HELI: 1500 };
  function d87(c, s, t, camL) { tempestade(c, t, camL, 87, { per: 5 });
    por(c, camada('cidade', larg(.05), LH, (g, w) => { R(g, 0, 150, w, 120, '#0e1220'); skyline(g, w, 190, { predios: ['#161c2c', '#1a2234', '#141a28'] }, 87, { min: 10, var: 50 }); janelasNoite(g, w, 190, 87, .45); for (let x = 0; x < w; x += 2) if (hash(x * 3) > .7) R(g, x, 192 + hash(x) * 10, 1, 1, '#ffd890'); }), camL, .05);
    por(c, camada('letreiro', larg(.4), LH, (g, w) => { const lt = 'CACAU DOURADO'; for (let i = 0; i < lt.length; i++) { const x = Math.round(w / 2 - 195) + i * 30; if (lt[i] === ' ') continue; R(g, x, 70, 24, 34, '#2a2a2e'); R(g, x + 2, 72, 20, 30, '#3a3020'); txt(g, lt[i], x + 12, 80, '#c8a020', { s: 2 }); R(g, x + 10, 104, 3, 80, '#3a3a40'); } for (let x = Math.round(w / 2 - 205); x < w / 2 + 200; x += 8) linha(g, x, 104, x + 8, 184, '#2a2a30'); }), camL, .4);
    // letras acendendo/falhando
    { const lt = 'CACAU DOURADO'; for (let i = 0; i < lt.length; i++) { if (lt[i] === ' ') continue; const sx = Math.round(larg(.4) / 2 - 195) + i * 30 - camL * .4; if (!visivel(sx, 30)) continue; const on = (Q(t, 6) + i * 7) % 17 > 2 && i !== 9; if (on) { c.save(); c.globalCompositeOperation = 'lighter'; R(c, sx + 2, 72, 20, 30, 'rgba(255,190,60,.25)'); c.restore(); } } }
    por(c, camada('topo', W(), LH, (g, w) => { R(g, 0, 196, w, 16, '#3a3e48'); R(g, 0, 196, w, 2, '#5a5e68'); for (let x = 0; x < w; x += 4) R(g, x, 188, 1, 8, '#6a6e78'); R(g, 0, 188, w, 1, '#8a8e98');
      { const x = T87.HELI; R(g, x - 100, 192, 200, 6, '#5a5e68'); R(g, x - 100, 192, 200, 1, '#8a8e98'); for (let k = 0; k < 10; k++) R(g, x - 96 + k * 20, 194, 10, 2, '#e8c040'); }
      for (let x = 100; x < w; x += 320) { R(g, x, 80, 3, 116, '#5a5e68'); for (let y = 90; y < 196; y += 10) linha(g, x - 6, y, x + 9, y + 10, '#4a4e58'); R(g, x - 8, 120, 19, 2, '#5a5e68'); R(g, x - 5, 100, 13, 2, '#5a5e68'); }
      for (let x = 260; x < w; x += 400) { R(g, x, 160, 60, 36, '#4a4e58'); R(g, x, 160, 60, 2, '#6a6e78'); for (let k = 0; k < 4; k++) R(g, x + 6 + k * 14, 168, 10, 22, '#3a3e48'); disco(g, x + 30, 156, 8, '#5a5e68'); } }), camL, 1);
    for (let x = 100; x < W(); x += 320) { const sx = x + 1 - camL; if (visivel(sx, 10)) R(c, sx - 1, 76, 4, 4, Q(t, 1.5) % 2 ? '#ff2a2a' : '#4a1010'); }
    por(c, camada('chao', W(), LH, (g, w) => { chao(g, 'cimento', 87, {}); for (let j = 0; j < 58; j++) R(g, 0, 212 + j, w, 1, `rgba(10,14,24,${(.35 + j / 58 * .15).toFixed(3)})`); const x = T87.HELI; for (let j = 0; j < 40; j++) { const ww = Math.round(90 * (.6 + j / 100)); R(g, x - ww, 216 + j, ww * 2, 1, 'rgba(232,192,64,.0)'); } for (let j = 0; j < 8; j++) { R(g, x - 40 - j * 1.2, 222 + j * 5, 6, 5, '#e8c040'); R(g, x + 34 + j * 1.2, 222 + j * 5, 6, 5, '#e8c040'); } for (let i = -40; i < 40; i += 4) R(g, x + i * (1 + .3), 238, 4, 4, '#e8c040'); }), camL, 1);
    if (flash(t, 87, 5)) { c.fillStyle = 'rgba(210,220,255,.15)'; c.fillRect(0, 0, LW, LH); }
  }
  HD[87] = { draw: d87, lights: (g, s, t, camL) => { for (let x = 100; x < W(); x += 320) { const sx = x + 1 - camL; if (visivel(sx, 30) && Q(t, 1.5) % 2) brilho(g, sx, 78, 16, '255,40,40', .7); } const hx = T87.HELI - camL; if (visivel(hx, 120)) for (let k = 0; k < 10; k++) brilho(g, hx - 91 + k * 20, 195, 8, '255,220,80', Q(t, 3) % 10 === k ? .8 : .25); },
    luzFixa: true, fora: true, chuva: 1, chaoY: 213, semAves: true, lamp: { tipo: 'tubo', passo: 300, ini: 150, y: 180, apoio: 188, semPoste: true },
    interact: [['puddle', 1600, 90], ['lever', 3200, 'luzes']] };

  /* =====================================================================================
     88 · CEMITÉRIO DA VITÓRIA (16h, chuva fina, o funeral): no alto, de frente para o mar cinza. Túmulos antigos de mármore,
     cruzes tortas, anjos de pedra, ciprestes, o portão de ferro, a COVA aberta com flores, gente de preto com guarda-chuva.
     ===================================================================================== */
  const C88 = { COVA: 900 };
  function tumulo(c, x, base, tipo, sd) { const m = pick(['#d8d4cc', '#c8c4bc', '#b8b4aa', '#a8a49a'], sd), ms = sh(m, .72);
    if (tipo === 0) { R(c, x - 3, base - 30, 6, 30, m); R(c, x - 12, base - 24, 24, 5, m); R(c, x - 3, base - 30, 2, 30, sh(m, 1.1)); R(c, x - 12, base - 24, 24, 1, sh(m, 1.15)); }
    else if (tipo === 1) { R(c, x - 14, base - 24, 28, 24, m); for (let j = 0; j < 6; j++) R(c, x - 14 + j, base - 24 - j, 28 - j * 2, 1, m); R(c, x - 14, base - 24, 2, 24, sh(m, 1.1)); R(c, x + 12, base - 24, 2, 24, ms); R(c, x - 8, base - 18, 16, 8, ms); for (let k = 0; k < 3; k++) R(c, x - 6, base - 16 + k * 2, 12, 1, sh(m, .55)); }
    else if (tipo === 2) { R(c, x - 10, base - 12, 20, 12, m); R(c, x - 10, base - 12, 20, 1, sh(m, 1.15)); for (let j = 0; j < 40; j++) { const ww = Math.round(6 - j * .1); R(c, x - ww, base - 12 - j, ww * 2, 1, m); R(c, x - ww, base - 12 - j, 1, 1, sh(m, 1.15)); R(c, x + ww - 1, base - 12 - j, 1, 1, ms); } for (let j = 0; j < 4; j++) R(c, x - 2 + j * .5, base - 52 - j, 4 - j, 1, m); R(c, x - 3, base - 30, 6, 4, ms); }
    else { R(c, x - 16, base - 10, 32, 10, m); R(c, x - 16, base - 10, 32, 1, sh(m, 1.15)); R(c, x - 6, base - 20, 12, 10, m); }
    for (let k = 0; k < 4; k++) R(c, x - 10 + hash(k + sd) * 20, base - 4 - hash(k * 3 + sd) * 16, 2, 2, 'rgba(60,80,50,.5)'); oc(c, x - 16, base, 32); }
  function cipreste(c, x, base, h, t, sd) { const bal = Math.round(Math.sin(t * .7 + sd)); for (let j = 0; j < h; j++) { const u = j / h, ww = Math.round(7 * Math.sin(Math.min(1, u * 1.4) * Math.PI * .5) * (1 - u * .4)); R(c, x - ww + (u > .6 ? bal : 0), base - j, ww * 2, 1, j % 4 ? '#1e3a2a' : '#2a4a34'); R(c, x - ww + (u > .6 ? bal : 0), base - j, 2, 1, '#3a5a42'); } R(c, x - 1, base, 2, 4, '#3a2a1a'); }
  function d88(c, s, t, camL) { HK.sky(c, s, t, camL, {}); for (let y = 0; y < 160; y++) R(c, 0, y, LW, 1, `rgba(${Math.round(80 + y * .2)},${Math.round(86 + y * .2)},${Math.round(96 + y * .15)},.82)`); for (let k = 0; k < 6; k++) { const x = ((k * 110 - t * 3 - camL * .03) % 700 + 700) % 700 - 120; nuvemPesada(c, x, 20 + (k % 3) * 22, 120, '#7a808a', '#5a606a', k); }
    por(c, camada('mar', larg(.04), LH, (g, w) => { marFundo(g, w, 120, 190, { longe: '#8a929a', meio: '#6a747e', perto: '#5a646e', onda: '#8a949e', espuma: '#c8ccd0', escuro: '#4a545e' }, 88); ilha(g, Math.round(w * .3), 120, 100, 12, { mata: '#5a6a6a' }, 88); }), camL, .04);
    por(c, camada('encosta', larg(.3), LH, (g, w) => { relevo(g, w, 190, 0, (x) => 30 + Math.sin(x * .01) * 10, { luz: '#5a6a4a', meio: '#4a5a3e', sombra: '#3a4a32', crista: '#6a7a5a' }); for (let i = 0; i < w / 24; i++) { const x = i * 24 + hash(i) * 10; tumulo(g, x, 176 + hash(i * 3) * 8, i % 4, i); } }), camL, .3);
    por(c, camada('meio', W(), LH, (g, w) => { for (let x = 0; x < w; x += 6) R(g, x, 176, 2, 36, '#2a2a2e'); R(g, 0, 178, w, 2, '#2a2a2e'); R(g, 0, 196, w, 2, '#2a2a2e'); for (let x = 0; x < w; x += 6) R(g, x, 172, 2, 4, '#3a3a40'); R(g, 0, 200, w, 12, '#8a8478'); R(g, 0, 200, w, 1, '#a8a294');
      for (let i = 0; i < w / 70; i++) { const x = 30 + i * 70 + hash(i) * 20; if (Math.abs(x - C88.COVA) < 90) continue; tumulo(g, x, 212, (i * 3) % 4, i + 40); } }), camL, 1);
    for (let k = 0; k < 8; k++) { const sx = 60 + k * 230 - camL; if (Math.abs(sx + camL - C88.COVA) < 120) continue; if (visivel(sx, 20)) cipreste(c, sx, 212, 90 + hash(k) * 30, t, k); }
    // a cova aberta com a terra, flores e o caixão descendo; gente de preto com guarda-chuva
    { const sx = C88.COVA - camL; if (visivel(sx, 120)) { R(c, sx - 30, 210, 60, 10, '#2a1a10'); R(c, sx + 34, 202, 30, 10, '#5a3a24'); for (let k = 0; k < 8; k++) R(c, sx + 36 + k * 3, 200 - (k % 3), 3, 3, '#6a4a2a'); for (let k = 0; k < 10; k++) R(c, sx - 26 + k * 5, 208, 3, 3, pick(['#f2efe6', '#e84a6a', '#f2c94c', '#8a4aa8'], k)); R(c, sx - 20, 204, 40, 6, '#5a3a20'); R(c, sx - 20, 204, 40, 1, '#8a6040');
      for (let k = 0; k < 7; k++) { const x = sx - 90 + k * 30 + (k > 3 ? 40 : 0); figurante(c, x, 214, 0, k + 880, { roupas: ['#1a1a1e', '#2a2a2e'] }); for (let j = 0; j < 5; j++) R(c, x - 8 + j, 188 + j, 17 - j * 2, 1, '#14141a'); R(c, x, 193, 1, 8, '#2a2a2e'); } } }
    por(c, camada('chao', W(), LH, (g, w) => { chao(g, 'grama', 88, {}); for (let j = 0; j < 58; j++) R(g, 0, 212 + j, w, 1, `rgba(40,50,60,${(.45 + j / 58 * .1).toFixed(3)})`); for (let i = 0; i < w / 90; i++) { const x = hash(i * 3.3) * w; oval(g, x, 230 + hash(i) * 30, 16, 3, 'rgba(110,120,140,.55)'); } }), camL, 1);
    for (let k = 0; k < 3; k++) { const sx = 400 + k * 600 - camL * .3; if (visivel(sx, 20)) urubu(c, sx, 150, t, k + 8); }
  }
  HD[88] = { draw: d88, lights: () => {}, fora: true, chuva: .6, chaoY: 213, mato: false, semAves: true, poeira: '#5a6a4a', lamp: { tipo: 'colonial', passo: 400, ini: 200, y: 170 },
    interact: [['grass', 600, 200], ['puddle', 2400, 80]] };

  /* =====================================================================================
     89 · RODOVIA BR-415 (22h24): a estrada entre as roças de cacau, de noite. Faróis vindo e indo, caminhão de cacau,
     placa ILHÉUS 18 KM, postes de luz alaranjada espaçados, a lua sobre a mata, vagalumes no acostamento.
     ===================================================================================== */
  function d89(c, s, t, camL) { HK.sky(c, s, t, camL, {});
    por(c, camada('serra', larg(.04), LH, (g, w) => relevo(g, w, 160, 0, (x) => 40 + Math.sin(x * .008) * 14 + Math.sin(x * .03) * 5, { luz: '#1a2a2e', meio: '#16242a', sombra: '#121e24', crista: '#2a3a3e' })), camL, .04);
    por(c, camada('roca', larg(.25), LH, (g, w) => { for (let i = 0; i < w / 30; i++) { const x = i * 30 + hash(i) * 12; arvoreMata(g, x, 186, 40 + hash(i * 3) * 30, i + 89, { tronco: '#1a1a1e', copa: ['#0e1a1e', '#14242a', '#1c3036', '#243c42'] }); } R(g, 0, 182, w, 8, '#10181c'); }), camL, .25);
    por(c, camada('cacau', larg(.6), LH, (g, w) => { for (let i = 0; i < w / 44; i++) cacaueiro(g, i * 44 + hash(i) * 14, 200, .9, 0, i + 89); R(g, 0, 198, w, 4, '#1a1e1e'); for (let x = 0; x < w; x += 12) { R(g, x, 196, 1, 8, '#5a5a52'); } R(g, 0, 198, w, 1, '#6a6a62'); }), camL, .6);
    c.fillStyle = 'rgba(6,10,22,.45)'; c.fillRect(0, 120, LW, 90);
    // placa verde e o caminhão de cacau
    { const sx = 1400 - camL; if (visivel(sx, 60)) { R(c, sx, 160, 2, 52, '#6a6a70'); R(c, sx + 40, 160, 2, 52, '#6a6a70'); R(c, sx - 6, 140, 54, 26, '#1e6a3a'); R(c, sx - 5, 141, 52, 1, '#f2efe6'); R(c, sx - 5, 164, 52, 1, '#f2efe6'); txt(c, 'ILHEUS', sx + 21, 144, '#f2efe6', { s: 1 }); txt(c, '18 KM', sx + 21, 154, '#f2efe6', { s: 1 }); } }
    por(c, camada('chao', W(), LH, (g, w) => { chao(g, 'asfalto', 89, {}); }), camL, 1);
    // carros: na pista de trás (lanterna vermelha) e na da frente (farol), com o facho no asfalto
    for (let k = 0; k < 6; k++) { const dir = k % 2 ? -1 : 1, vel = 160 + k * 30, per = W() + 900; const wx = ((t * vel * dir + k * 731) % per + per) % per - 400, sx = wx - camL; if (!visivel(sx, 120)) continue; const big = k === 2; if (big) { R(c, sx, 180, 70, 30, '#3a3a40'); R(c, sx + 4, 182, 62, 6, '#c8a020'); txt(c, 'CACAU', sx + 35, 184, '#1a1a1e', { s: 1 }); R(c, sx + (dir > 0 ? 70 : -22), 188, 22, 22, '#5a5a62'); for (const wx2 of [sx + 10, sx + 50, sx + (dir > 0 ? 82 : -12)]) disco(c, wx2, 212, 5, '#0a0a0e'); }
      else carro(c, sx, 214, pick(['#2a3a5a', '#5a2a2a', '#c8c8c0', '#2a2a2e'], k), dir); const fx = dir > 0 ? sx + (big ? 92 : 34) : sx - (big ? 22 : 0); R(c, fx - 1, big ? 200 : 206, 3, 2, '#fff6d0'); R(c, dir > 0 ? sx - 1 : sx + (big ? 70 : 33), big ? 202 : 207, 2, 2, '#ff2a2a'); c.save(); c.globalCompositeOperation = 'lighter'; for (let j = 0; j < 80; j += 2) R(c, fx + dir * j, 210 + j * .1, 2, 4 + j * .1, `rgba(255,240,200,${(.14 * (1 - j / 80)).toFixed(3)})`); c.restore(); }
    vagalumes(c, t, lite() ? 8 : 18, 89, 160, 210, .8);
  }
  HD[89] = { draw: d89, lights: (g, s, t, camL) => { for (let k = 0; k < 6; k++) { const dir = k % 2 ? -1 : 1, vel = 160 + k * 30, per = W() + 900; const wx = ((t * vel * dir + k * 731) % per + per) % per - 400, sx = wx - camL; if (visivel(sx, 120)) brilho(g, sx + (dir > 0 ? 40 : -10), 210, 40, '255,240,200', .45); } },
    fora: true, rua: true, mato: true, prado: 'noite', semAves: true, lamp: { tipo: 'poste', passo: 280, ini: 140, y: 140, cor: '255,170,80' },
    interact: [['grass', 1400, 240], ['grass', 4200, 240], ['lever', 5600, 'luzes']],
    frente: (c, t, camL) => cada(camL, 60, 0, 20, (sx, i) => { R(c, sx, 262, 30, 2, '#c8c8c0'); R(c, sx, 264, 30, 6, '#3a3a40'); if (i % 3 === 0) { R(c, sx + 2, 248, 3, 16, '#e8e2d2'); R(c, sx + 2, 250, 3, 2, '#e84a3a'); } }, 1.25) };

  window.IlheusHDd = { tempestade, chuvaInterna, palacio, tanque, tumulo, cipreste };
})();
