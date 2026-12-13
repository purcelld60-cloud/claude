/* Capítulo 3 · Ilhéus · cenários HD (parte A): 60 Orla · 61 Centro Histórico · 62 Fazenda de Cacau ·
   63 Casa da Roça · 64 Rodoviária de Itabuna · 65 Rodoviária de Ilhéus · 66 Praia do Cristo · 67 Ponte Jorge Amado.
   Arte 482x270 (2x), chão em 212-220. Ver ilheus/hd-kit.js. */
(() => {
  'use strict';
  const X = window.IlheusHDKit; if (!X || window.IlheusHDa) return;
  const { LW, LH, TAU, R, hash, mix, sh, cl, pick, disco, oval, linha, fio, ruido, brilho, fumaca, arvore, poeiraAr, txt, relevo, arvoreSpr, figurante, reboco, azulejo, janela, ventilador, lampadaTeto, cartaz, tijolo, cachorro, urubu,
    CUR, camada, larg, por, visivel, cada, noiteK, lite, sol, MAR, marFundo, marVivo, arrebentacao, ilha, morroCasas, skyline, janelasNoite, telhado, sobrado, casinha, predio, coqueiro, sprArv, arvoreMata, cacaueiro, pedra,
    gaivotas, garca, caranguejo, barco, navio, guardaSol, cadeiraPraia, barraca, bandeirinhas, poste, lixeira, banco, carro, onibus, chao, meioFio, paredeInterna, quadro, prateleiraGarrafas, HK } = X;
  const HD = window.IlheusHD;
  const W = () => CUR.W;

  /* ---------- peças grandes ---------- */
  // CATEDRAL DE SÃO SEBASTIÃO (de frente para o mar): fachada clara, duas torres e a grande cúpula verde-acinzentada
  function catedral(c, x, base) {
    const F = '#efe6d2', Fs = '#c8bca4', Fl = '#fffaf0', cup = '#7a9a92', cups = '#4e6e68', cupl = '#a8c4bc';
    // cúpula atrás (tambor com janelas, calota em degraus, lanternim e cruz)
    const cx = x + 80; R(c, cx - 30, base - 150, 60, 30, F); for (let i = 0; i < 6; i++) { R(c, cx - 26 + i * 10, base - 146, 5, 14, '#3a4a5a'); R(c, cx - 26 + i * 10, base - 146, 5, 2, Fs); } R(c, cx - 32, base - 152, 64, 3, Fl); R(c, cx - 30, base - 122, 60, 2, Fs);
    for (let j = 0; j < 30; j++) { const u = j / 30, ww = Math.round(34 * Math.sqrt(1 - u * u)); R(c, cx - ww, base - 152 - j, ww * 2, 1, j % 5 === 0 ? cups : cup); R(c, cx - ww, base - 152 - j, Math.max(1, Math.round(ww * .5)), 1, j % 5 === 0 ? cup : cupl); R(c, cx + ww - 3, base - 152 - j, 3, 1, cups); }
    for (let k = -3; k <= 3; k++) linha(c, cx + k * 9, base - 152, cx + k * 3, base - 180, cups);
    R(c, cx - 5, base - 192, 10, 12, F); R(c, cx - 3, base - 189, 2, 6, '#3a4a5a'); R(c, cx + 1, base - 189, 2, 6, '#3a4a5a'); for (let j = 0; j < 5; j++) R(c, cx - 5 + j, base - 196 - j, 10 - j * 2, 1, cup); R(c, cx, base - 209, 1, 9, '#d8c890'); R(c, cx - 3, base - 206, 7, 1, '#d8c890');
    // corpo da nave
    R(c, x, base - 96, 160, 96, F); reboco(c, x, base - 96, 160, 96, F, 60); R(c, x - 2, base - 98, 164, 4, Fl);
    // torres
    for (const tx of [x - 6, x + 132]) { R(c, tx, base - 160, 34, 160, F); reboco(c, tx, base - 160, 34, 160, F, tx); R(c, tx, base - 160, 3, 160, Fl); R(c, tx + 31, base - 160, 3, 160, Fs);
      for (const yy of [base - 150, base - 110, base - 70]) { R(c, tx + 10, yy, 14, 22, '#2a3240'); for (let j = 0; j < 7; j++) R(c, tx + 10 + j, yy - 7 + Math.abs(j - 3) * 0, 14 - j * 2, 1, Fs); R(c, tx + 12, yy + 2, 4, 18, '#46566a'); R(c, tx + 8, yy + 22, 18, 2, Fl); }
      R(c, tx - 2, base - 162, 38, 4, Fl); R(c, tx - 2, base - 158, 38, 1, Fs); for (let j = 0; j < 16; j++) { const ww = Math.round(17 * (1 - j / 16)); R(c, tx + 17 - ww, base - 162 - j, ww * 2, 1, j % 3 ? cup : cups); R(c, tx + 17 - ww, base - 162 - j, Math.max(1, Math.round(ww * .4)), 1, cupl); }
      R(c, tx + 16, base - 186, 2, 8, '#d8c890'); R(c, tx + 13, base - 183, 8, 1, '#d8c890'); R(c, tx + 13, base - 40, 8, 10, '#3a3a40'); }
    // frontão, colunas e portas em arco
    for (let j = 0; j < 22; j++) { R(c, x + 28 + j * 2.4, base - 98 - j, 104 - j * 4.8, 1, j > 19 ? Fl : F); R(c, x + 28 + j * 2.4, base - 98 - j, 2, 1, Fl); R(c, x + 130 - j * 2.4, base - 98 - j, 2, 1, Fs); } for (let j = 0; j < 16; j++) R(c, x + 40 + j * 2.5, base - 101 - j, 80 - j * 5, 1, j % 4 ? sh(F, .96) : Fs); R(c, x + 79, base - 124, 3, 8, '#d8c890'); R(c, x + 76, base - 121, 9, 2, '#d8c890');
    R(c, x + 26, base - 96, 108, 4, Fl); R(c, x + 26, base - 92, 108, 1, Fs); disco(c, x + 80, base - 108, 6, Fs); disco(c, x + 80, base - 108, 5, '#2a3a4a'); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; R(c, x + 80 + Math.round(Math.cos(a) * 3), base - 108 + Math.round(Math.sin(a) * 3), 1, 1, pick(['#e84a3a', '#3a8ae8', '#f2c030', '#3aa84a'], k)); } R(c, x + 79, base - 109, 2, 2, '#f2e8a0'); for (let k = 0; k < 9; k++) R(c, x + 34 + k * 11, base - 86, 6, 1, Fs); txt(c, 'S. SEBASTIAO', x + 80, base - 90, sh(F, .55), { s: 1 });
    for (let k = 0; k < 6; k++) { const px2 = x + 34 + k * 18; R(c, px2, base - 92, 6, 72, Fl); R(c, px2 + 4, base - 92, 2, 72, Fs); R(c, px2 - 1, base - 94, 8, 3, Fl); R(c, px2 - 1, base - 22, 8, 3, Fs); }
    for (const [dx, ww] of [[52, 20], [72, 16], [88, 20]]) { const px2 = x + dx + (ww === 16 ? 0 : 0); R(c, px2, base - 50, ww - 6, 30, '#4a2e1a'); for (let j = 0; j < 4; j++) R(c, px2 + j, base - 54 + j, ww - 6 - j * 2, 1, '#4a2e1a'); R(c, px2 + (ww - 6) / 2 - 1, base - 50, 1, 30, '#2a1a10'); R(c, px2 + 1, base - 48, 2, 26, '#6a4428'); }
    for (let j = 0; j < 4; j++) R(c, x + 18 - j * 4, base - 6 + j * 2, 124 + j * 8, 2, j % 2 ? '#c8c0b0' : '#e0d8c8'); // escadaria
    for (let j = 0; j < 10; j++) R(c, x - 6, base - 10 + j, 172, 1, `rgba(0,0,0,${(j / 10 * .2).toFixed(3)})`);
  }
  // balaustrada branca da orla (mureta com pilaretes)
  function balaustrada(c, x0, x1, y, cor = '#ece6d8') { R(c, x0, y, x1 - x0, 3, cor); R(c, x0, y, x1 - x0, 1, '#ffffff'); R(c, x0, y + 3, x1 - x0, 1, sh(cor, .7)); for (let x = x0; x < x1; x += 5) { R(c, x + 1, y + 4, 3, 9, cor); R(c, x + 1, y + 6, 3, 2, sh(cor, .88)); R(c, x + 3, y + 4, 1, 9, sh(cor, .75)); } R(c, x0, y + 13, x1 - x0, 3, cor); R(c, x0, y + 16, x1 - x0, 1, 'rgba(0,0,0,.3)'); for (let x = x0; x < x1; x += 60) { R(c, x, y - 2, 6, 19, cor); R(c, x, y - 2, 6, 1, '#ffffff'); R(c, x + 5, y - 2, 1, 19, sh(cor, .7)); } }
  // quiosque de coco da orla
  function quiosque(c, x, base, cor, nome, sd) { R(c, x, base - 34, 3, 34, '#e8e2d2'); R(c, x + 37, base - 34, 3, 34, '#e8e2d2'); for (let j = 0; j < 9; j++) R(c, x + 2 - j, base - 44 + j, 36 + j * 2, 1, j % 2 ? cor : sh(cor, 1.15)); R(c, x + 18, base - 35, 1, 3, '#2a2a2a'); R(c, x + 16, base - 32, 5, 3, '#3a3a40'); R(c, x + 17, base - 30, 3, 2, '#fff2c0'); R(c, x - 7, base - 35, 54, 2, sh(cor, .6));
    R(c, x + 2, base - 16, 36, 16, '#c8b090'); R(c, x + 2, base - 16, 36, 2, '#e8d8b8'); for (let i = 4; i < 36; i += 5) R(c, x + 2 + i, base - 14, 1, 14, '#a88a68'); R(c, x + 4, base - 32, 32, 7, '#f2efe6'); txt(c, nome, x + 20, base - 31, '#2a6a3a', { s: 1 });
    for (let k = 0; k < 5; k++) { R(c, x + 6 + k * 6, base - 21, 5, 5, '#5a8a2a'); R(c, x + 6 + k * 6, base - 21, 5, 1, '#8aba4a'); R(c, x + 8 + k * 6, base - 23, 1, 2, '#3a5a1a'); } R(c, x - 4, base - 12, 8, 12, '#3a8ac8'); R(c, x - 4, base - 12, 8, 2, '#f2efe6'); oval(c, x + 20, base, 26, 2, 'rgba(0,0,0,.25)'); }
  // rede de vôlei de praia
  function redeVolei(c, x, base) { R(c, x, base - 26, 1, 26, '#e8e2d2'); R(c, x + 40, base - 26, 1, 26, '#e8e2d2'); for (let j = 0; j < 8; j += 2) for (let i = 0; i < 40; i += 2) R(c, x + i, base - 26 + j, 1, 1, '#3a3a3a'); R(c, x, base - 26, 40, 1, '#f2efe6'); }

  /* =====================================================================================
     60 · ORLA DE ILHÉUS (Avenida Soares Lopes, 9h30): mar aberto com os ilhéus e o Morro de Pernambuco,
     navio esperando o porto, veleiros e jangadas; praia com guarda-sóis, barracas, vôlei e gente;
     a balaustrada branca, os postes da orla, quiosques de coco e a Catedral de São Sebastião;
     calçadão de pedra portuguesa em ondas e a ciclovia vermelha.
     ===================================================================================== */
  const O60 = { HOR: 108, PRAIA: 150, MURO: 194, CAT: 1640 };
  function longe60(c, w) { marFundo(c, w, O60.HOR, O60.PRAIA + 4, MAR.aberto, 60);
    ilha(c, Math.round(w * .18), O60.HOR + 2, 46, 12, {}, 1); ilha(c, Math.round(w * .18) + 52, O60.HOR + 2, 18, 6, {}, 2); ilha(c, Math.round(w * .55), O60.HOR + 2, 30, 9, {}, 3); ilha(c, Math.round(w * .74), O60.HOR + 2, 14, 5, {}, 4);
    // Morro de Pernambuco com o farol, à direita no horizonte
    const mx = w - 150; for (let i = 0; i < 150; i++) { const h = Math.round(26 * Math.pow(Math.sin(Math.min(1, i / 120) * Math.PI * .5), 1.2)); R(c, mx + i, O60.HOR + 2 - h, 1, h, i < 40 ? '#6a8a74' : '#5a7a64'); R(c, mx + i, O60.HOR + 2 - h, 1, 1, '#9ab8a4'); }
    R(c, mx + 100, O60.HOR - 40, 4, 16, '#f2efe6'); for (let j = 0; j < 16; j += 4) R(c, mx + 100, O60.HOR - 40 + j, 4, 2, '#c84a3a'); R(c, mx + 99, O60.HOR - 43, 6, 3, '#3a3a3a'); }
  function praia60(c, w) { // camada k .5: areia, barracas, guarda-sóis, rede, coqueiros baixos
    for (let y = O60.PRAIA; y < 214; y++) R(c, 0, y, w, 1, mix('#d8bc84', '#ecd8a8', (y - O60.PRAIA) / 60)); ruido(c, 0, O60.PRAIA, w, 214 - O60.PRAIA, ['#c8ac74', '#f2e2b8', '#d8c090', '#e8d0a0'], .22, 61);
    for (let x = 0; x < w; x += 2) R(c, x, O60.PRAIA, 2, 3, 'rgba(110,80,40,.28)');
    for (let i = 0; i < w / 60; i++) { const x = 20 + i * 60 + hash(i) * 30, q = hash(i * 3 + 1); if (q < .45) { guardaSol(c, x, 186 + hash(i * 5) * 10, null, i); cadeiraPraia(c, x + 8, 190 + hash(i * 5) * 10, pick(['#e84a3a', '#2a7ac8', '#f2c030'], i)); } else if (q < .6) barraca(c, x, 186, 40, pick(['#c84a3a', '#2a7ac8', '#3aa86a'], i), pick(['COCO', 'ACAI', 'QUEIJO', 'PICOLE'], i), i); else if (q < .7) redeVolei(c, x, 190); else if (q < .78) { R(c, x, 186, 22, 6, '#c84a3a'); R(c, x, 186, 22, 1, '#e86a5a'); R(c, x + 2, 188, 18, 1, '#f2efe6'); } } // canga estendida
    for (let i = 0; i < w / 18; i++) { const x = hash(i * 7 + 2) * w, y = 170 + hash(i * 11) * 30; R(c, x, y, 2, 1, pick(['#f2e8e0', '#d8a890', '#3a6a2a'], i)); } }
  function meio60(c, w) { // camada k 1: balaustrada, canteiros, quiosques, catedral
    const y = O60.MURO; balaustrada(c, 0, w, y);
    catedral(c, O60.CAT, 212); for (let k = 0; k < 5; k++) X.refletor(c, O60.CAT + k * 40, 212);
    for (let i = 0; i < w / 340; i++) { const x = 120 + i * 340; if (Math.abs(x - O60.CAT - 80) < 200) continue; quiosque(c, x, 212, pick(['#3aa86a', '#e8b030', '#2a7ac8', '#c84a3a'], i), pick(['COCO GELADO', 'TAPIOCA', 'ACARAJE', 'CALDO DE CANA'], i), i); }
    for (let i = 0; i < w / 120; i++) { const x = 60 + i * 120 + hash(i) * 30; if (Math.abs(x - O60.CAT - 80) < 140) continue; if (i % 3 === 0) banco(c, x, 212); else if (i % 3 === 1) lixeira(c, x, 212, pick(['#3c8a3a', '#e8b030', '#2a7ac8'], i)); }
    // canteiro com pedrinhas e flores ao pé da balaustrada
    for (let x = 0; x < w; x += 2) if (hash(x * .37) > .6) R(c, x, 210, 2, 2, hash(x) > .5 ? '#4a8a3a' : '#5aa048'); }
  function d60(c, s, t, camL) {
    HK.sky(c, s, t, camL, {});
    por(c, camada('longe', larg(.06), LH, (g, w) => longe60(g, w)), camL, .06);
    marVivo(c, s, t, camL, O60.HOR + 1, O60.PRAIA, MAR.aberto, { k: .12 });
    // farol do morro piscando e navio cargueiro andando devagar no horizonte
    { const fx = larg(.06) - 50 - camL * .06, ni = noiteK(s); if (visivel(fx, 20) && ni > .1 && Math.floor(t * 1.5) % 3 === 0) R(c, fx, O60.HOR - 40, 4, 3, '#fff6c0'); }
    { const nx = ((t * 1.6) % (LW + 260)) - 130; navio(c, Math.round(nx), O60.HOR + 4, 92, t, 3); }
    gaivotas(c, t, camL, 7, 60, 36, 104);
    // veleiros, jangadas e um kitesurf (parallax .15)
    for (let i = 0; i < 6; i++) { const wx = 120 + i * 420 + Math.sin(t * .05 + i) * 30, sx = wx - camL * .15, y = O60.HOR + 12 + (i % 3) * 9; if (visivel(sx, 40)) barco(c, sx, y, 14 + (i % 2) * 6, pick(['#f2efe6', '#c84a3a', '#2a6ab8'], i), t, i, { vela: i % 2 === 0 }); }
    { const kx = 300 + Math.sin(t * .2) * 120 - camL * .2, ky = O60.HOR + 30; if (visivel(kx, 60)) { R(c, kx, ky, 3, 4, '#2a2a2a'); R(c, kx - 2, ky + 4, 7, 1, '#e8b030'); const ax = kx + 30, ay = ky - 34 + Math.sin(t * 1.3) * 4; linha(c, kx + 1, ky, ax, ay + 4, 'rgba(40,40,40,.6)'); for (let j = 0; j < 6; j++) R(c, ax - 10 + j, ay + j, 20 - j * 2, 1, j % 2 ? '#e84a3a' : '#f2c030'); } }
    por(c, camada('praia', larg(.5), LH, (g, w) => praia60(g, w)), camL, .5);
    arrebentacao(c, t, camL, O60.PRAIA - 1, .5);
    // gente na areia (k .5): banhistas, vendedor de queijo coalho com a brasa, jogadores de frescobol
    cada(camL, 70, 30, 20, (sx, i) => { if (hash(i * 7) < .45) return; const anda = Math.sin(t * .4 + i) * 10; figurante(c, sx + anda, 190 + (i % 3) * 7, t * 3, i + 60, { roupas: ['#e84a3a', '#2a7ac8', '#f2c030', '#e8e2d2', '#3aa86a', '#e84aa8'], vel: 5 }); }, .5);
    cada(camL, 380, 200, 30, (sx, i) => { const b = Math.sin(t * 3 + i); figurante(c, sx, 200, t * 6, i + 3); figurante(c, sx + 26, 200, t * 6 + 2, i + 4); const bx = sx + 13 + b * 11, by = 182 - Math.abs(Math.cos(t * 3 + i)) * 8; R(c, bx, by, 2, 2, '#f2efe6'); }, .5);
    cada(camL, 600, 420, 30, (sx, i) => { figurante(c, sx, 204, t, i + 9, { roupas: ['#f2efe6'] }); R(c, sx + 5, 194, 6, 6, '#8a8a90'); fumaca(c, sx + 8, 192, t, 3, 10, '#d8d0c8', .4); R(c, sx + 6, 196, 4, 2, Math.floor(t * 6) % 2 ? '#ff8a2a' : '#c84a1a'); }, .5);
    // coqueiros da areia (HdMaps: balançam no vento) e os da calçada (reagem ao herói)
    cada(camL, 210, 80, 60, (sx, i) => coqueiro(c, sx + hash(i) * 40, 196, .9 + hash(i * 3) * .3, t, i + 60), .62);
    por(c, camada('meio', W(), LH, (g, w) => meio60(g, w)), camL, 1);
    por(c, camada('chao', W(), LH, (g) => { chao(g, 'ondas', 60); R(g, 0, 248, g.canvas.width, 14, '#a8443a'); ruido(g, 0, 248, g.canvas.width, 14, ['#b8544a', '#983a30'], .2, 6); R(g, 0, 248, g.canvas.width, 1, '#f2efe6'); R(g, 0, 261, g.canvas.width, 1, '#f2efe6'); for (let x = 30; x < g.canvas.width; x += 240) { R(g, x, 252, 10, 6, '#f2efe6'); R(g, x + 2, 254, 6, 2, '#a8443a'); } }), camL, 1);
    cada(camL, 260, 40, 70, (sx, i, wx) => { if (Math.abs(wx - O60.CAT - 80) < 150) return; arvore(c, sx, 212, 1 + hash(i) * .15, 1, t, wx); });
    // gente na calçada (atrás do herói): corredor, ciclista, vendedor de picolé, casal com cachorro
    for (let k = 0; k < 4; k++) { const dir = k % 2 ? -1 : 1, vel = [26, 60, 10, 14][k], per = W() + 300, wx = ((t * vel * dir + k * 700) % per + per) % per - 150, sx = wx - camL; if (!visivel(sx, 30)) continue;
      if (k === 1) { R(c, sx - 8, 207, 5, 5, '#141416'); R(c, sx + 5, 207, 5, 5, '#141416'); linha(c, sx - 6, 209, sx, 203, '#c84a3a'); linha(c, sx, 203, sx + 7, 209, '#c84a3a'); figurante(c, sx, 204, t * 8, 31, { esc: 1 }); }
      else if (k === 2) { R(c, sx + 6, 200, 14, 10, '#f2efe6'); R(c, sx + 6, 200, 14, 2, '#3a8ac8'); txt(c, 'PICOLE', sx + 13, 203, '#c84a3a', { s: 1 }); R(c, sx + 8, 210, 3, 3, '#2a2a2a'); R(c, sx + 16, 210, 3, 3, '#2a2a2a'); figurante(c, sx, 212, t * 3, 41); }
      else { figurante(c, sx, 212, t * (k === 0 ? 9 : 3), 50 + k); if (k === 3) cachorro(c, sx + 12 * dir, 212, t, k); } }
  }
  const luz60 = (g, s, t, camL) => { const ni = noiteK(s);
    { const x = O60.CAT + 80 - camL; if (visivel(x, 200)) { for (let k = 0; k < 5; k++) brilho(g, x - 80 + k * 40, 200, 26, '255,236,200', .45 * ni); brilho(g, x, 150, 110, '255,236,200', .22 * ni); brilho(g, x - 80, 70, 60, '255,230,180', .25 * ni); brilho(g, x + 70, 70, 60, '255,230,180', .25 * ni); } }
    cada(camL, 340, 140, 60, (sx) => { if (Math.abs(sx + camL - O60.CAT - 80) < 200) return; brilho(g, sx, 182, 30, '255,220,150', .5 * ni); });
    { const fx = larg(.06) - 50 - camL * .06; if (visivel(fx, 60)) brilho(g, fx + 2, O60.HOR - 38, 18, '255,246,200', Math.floor(t * 1.5) % 3 === 0 ? .6 : .1); } };
  HD[60] = { draw: d60, lights: luz60, fora: true, rua: true, firma: { evita: [[O60.CAT - 30, O60.CAT + 190]] }, agua: [O60.HOR, O60.PRAIA], poeira: '#c8b890', calor: .6,
    lamp: { tipo: 'orla', passo: 170, ini: 85, y: 160 },
    interact: [['puddle', 3000, 70]],
    frente: (c, t, camL) => { cada(camL, 300, 60, 60, (sx, i) => { const q = i % 3; if (q === 0) { for (let k = 0; k < 9; k++) { const h = 8 + hash(i + k) * 8, sw = Math.round(Math.sin(t * 1.4 + k + i) * 1.5); linha(c, sx + k * 3, 270, sx + k * 3 + sw + (k % 2 ? 2 : -2), 270 - h, k % 3 ? '#2e6a2a' : '#4a8a3a'); } for (let k = 0; k < 4; k++) R(c, sx + 3 + k * 6, 258 - (k % 2) * 3, 2, 2, pick(['#e84a6a', '#f2c94c', '#ffffff'], k + i)); } else if (q === 1) { R(c, sx, 254, 4, 16, '#2a2e34'); R(c, sx + 18, 254, 4, 16, '#2a2e34'); R(c, sx, 254, 22, 3, '#2a2e34'); R(c, sx + 2, 254, 1, 16, '#5a6068'); } }, 1.25); },
  };

  /* ---------- peças do centro ---------- */
  // pombos: ciscam e voam quando o herói chega perto (reage ao herói)
  function pombos(c, t, camL, lista, cor = '#8a8a96') { const hx = (window.Ilheus?.heroiX?.() ?? -9999) / 2;
    for (const [wx, sd] of lista) { const sx = wx - camL; if (!visivel(sx, 40)) continue; const perto = Math.abs(hx - wx) < 46, k = perto ? Math.min(1, (t * 3 + sd) % 1 + .2) : 0;
      if (perto) { const vx = sx + (wx > hx ? 1 : -1) * k * 40, vy = 210 - k * 40 - Math.sin(k * 3) * 6, asa = Math.floor(t * 14 + sd) % 2; R(c, vx - 1, vy, 3, 2, cor); R(c, vx - 4, vy - asa * 2, 3, 1, sh(cor, 1.1)); R(c, vx + 2, vy - asa * 2, 3, 1, sh(cor, 1.1)); continue; }
      const bica = Math.sin(t * 4 + sd) > .5 ? 1 : 0; R(c, sx - 2, 208, 5, 3, cor); R(c, sx - 3, 209, 2, 2, sh(cor, .8)); R(c, sx + 2, 206 + bica, 2, 2, sh(cor, .9)); R(c, sx + 2, 206 + bica, 2, 1, '#6a8a7a'); R(c, sx + 4, 207 + bica, 1, 1, '#e8a030'); R(c, sx, 211, 1, 1, '#c86a5a'); R(c, sx + 1, 211, 1, 1, '#c86a5a'); } }
  // TEATRO MUNICIPAL: neoclássico creme, arcos no térreo, colunas, frontão e o letreiro
  function teatro(c, x, base) { const F = '#f0dcb0', Fl = '#fff6dc', Fs = '#c8b088', w = 170, h = 120;
    R(c, x - 1, base - h - 1, w + 2, h + 1, sh(F, .5)); reboco(c, x, base - h, w, h, F, 61); R(c, x - 4, base - h - 4, w + 8, 5, Fl); R(c, x - 4, base - h + 1, w + 8, 1, Fs);
    for (let j = 0; j < 18; j++) R(c, x + 30 + j * 3, base - h - 4 - j, w - 60 - j * 6, 1, j > 15 ? Fl : F); for (let j = 0; j < 12; j++) R(c, x + 42 + j * 3, base - h - 7 - j, w - 84 - j * 6, 1, Fs);
    R(c, x + w / 2 - 6, base - h - 20, 12, 8, '#e8c040'); R(c, x + w / 2 - 4, base - h - 18, 8, 4, '#c8901a');
    R(c, x + 10, base - h + 8, w - 20, 10, '#8a2a2a'); R(c, x + 10, base - h + 8, w - 20, 1, '#c84a3a'); txt(c, 'TEATRO MUNICIPAL', x + w / 2, base - h + 10, '#f8e8c0', { s: 1 });
    for (let k = 0; k < 6; k++) { const px2 = x + 14 + k * 29; R(c, px2, base - h + 22, 6, h - 58, Fl); R(c, px2 + 4, base - h + 22, 2, h - 58, Fs); R(c, px2 - 1, base - h + 21, 8, 2, Fl); }
    for (let k = 0; k < 5; k++) { const jx = x + 24 + k * 29; R(c, jx, base - h + 30, 12, 26, '#2a3242'); for (let j = 0; j < 6; j++) R(c, jx + j, base - h + 24 + j, 12 - j * 2, 1, '#2a3242'); R(c, jx + 1, base - h + 30, 3, 24, '#4a5a72'); R(c, jx - 2, base - h + 56, 16, 2, Fl); R(c, jx - 2, base - h + 46, 16, 1, '#2a2a2e'); for (let i = 0; i < 16; i += 2) R(c, jx - 2 + i, base - h + 46, 1, 10, '#2a2a2e'); }
    R(c, x, base - 38, w, 3, Fl); for (let k = 0; k < 5; k++) { const ax = x + 14 + k * 30; R(c, ax, base - 34, 22, 34, '#3a2216'); for (let j = 0; j < 11; j++) { const ww = Math.round(11 * Math.sqrt(1 - Math.pow(1 - j / 11, 2))); R(c, ax + 11 - ww, base - 34 - 11 + j, ww * 2, 1, '#3a2216'); } R(c, ax + 2, base - 32, 8, 32, '#6a3a22'); R(c, ax + 12, base - 32, 8, 32, '#5a3020'); R(c, ax + 10, base - 32, 2, 32, '#2a1810'); R(c, ax + 3, base - 30, 6, 1, '#8a5a32'); }
    if (true) { cartaz(c, x + w - 18, base - 30, 12, 16, '#e8c040', 61, '#c84a3a'); cartaz(c, x + 4, base - 30, 12, 16, '#f2efe6', 62, '#2a6ab8'); }
    for (let j = 0; j < 4; j++) R(c, x - 6 - j * 2, base - 4 + j, w + 12 + j * 4, 1, j % 2 ? '#b8b0a0' : '#d8d0c0'); }
  // IGREJA MATRIZ DE SÃO JORGE: branca, torre única com sino e relógio
  function igrejaSJ(c, x, base, t) { const F = '#f4f0e6', Fs = '#cfc8b8', Fl = '#ffffff', w = 96;
    reboco(c, x, base - 96, w, 96, F, 66); R(c, x - 3, base - 98, w + 6, 4, Fl); for (let j = 0; j < 20; j++) R(c, x + j * 2.4, base - 98 - j, w - j * 4.8, 1, j > 17 ? Fl : F); R(c, x + w / 2 - 6, base - 108, 12, 8, '#3a4a5a'); disco(c, x + w / 2, base - 104, 4, '#e8e2d2');
    { const ang = (t / 60) % 1 * TAU; linha(c, x + w / 2, base - 104, x + w / 2 + Math.round(Math.cos(ang - Math.PI / 2) * 3), base - 104 + Math.round(Math.sin(ang - Math.PI / 2) * 3), '#1a1a1a'); }
    for (const px2 of [x, x + w - 6]) { R(c, px2, base - 96, 6, 96, Fl); R(c, px2 + 5, base - 96, 1, 96, Fs); }
    R(c, x + w / 2 - 12, base - 46, 24, 46, '#3a2216'); for (let j = 0; j < 12; j++) { const ww = Math.round(12 * Math.sqrt(1 - Math.pow(1 - j / 12, 2))); R(c, x + w / 2 - ww, base - 58 + j, ww * 2, 1, '#3a2216'); } R(c, x + w / 2 - 10, base - 44, 9, 44, '#6a3a22'); R(c, x + w / 2 + 1, base - 44, 9, 44, '#5a3020');
    for (const jx of [x + 14, x + w - 28]) { R(c, jx, base - 76, 14, 22, '#2a3242'); for (let j = 0; j < 7; j++) R(c, jx + j, base - 83 + j, 14 - j * 2, 1, '#2a3242'); R(c, jx + 2, base - 74, 3, 18, '#4a5a72'); R(c, jx - 2, base - 54, 18, 2, Fl); }
    const tx = x + w + 2; reboco(c, tx, base - 150, 30, 150, F, 67); R(c, tx, base - 150, 2, 150, Fl); R(c, tx + 28, base - 150, 2, 150, Fs); R(c, tx + 8, base - 136, 14, 20, '#1e2228'); for (let j = 0; j < 7; j++) R(c, tx + 8 + j, base - 143 + j, 14 - j * 2, 1, '#1e2228');
    { const bal = Math.round(Math.sin(t * 2) * 2); R(c, tx + 12 + bal, base - 132, 6, 7, '#c8a040'); R(c, tx + 12 + bal, base - 132, 6, 1, '#f2d870'); R(c, tx + 14 + bal, base - 125, 2, 2, '#8a6a20'); }
    for (let j = 0; j < 22; j++) { const ww = Math.round(16 * (1 - j / 22)); R(c, tx + 15 - ww, base - 152 - j, ww * 2, 1, j % 4 ? '#e8e2d2' : Fs); } R(c, tx + 14, base - 182, 2, 9, '#c8b060'); R(c, tx + 11, base - 179, 8, 1, '#c8b060');
    for (let j = 0; j < 3; j++) R(c, x - 4 - j * 3, base - 3 + j, w + 40 + j * 6, 1, j % 2 ? '#c8c0b0' : '#e0d8c8'); }
  // FÁBRICA DE CHOCOLATE DO CORONEL (fim do Centro Histórico): tijolo, chaminé fumegando, portão de ferro, letreiro
  function fabricaCoronel(c, x, base, t) { const w = 230, h = 96; tijolo(c, x, base - h, w, h, '#a8503a', 68); R(c, x - 3, base - h - 4, w + 6, 5, '#e8dcc0'); R(c, x - 3, base - h + 1, w + 6, 1, '#8a7a60');
    for (let k = 0; k < 6; k++) { const jx = x + 12 + k * 36; R(c, jx, base - h + 12, 20, 28, '#2a2a30'); for (let i = 0; i < 20; i += 5) R(c, jx + i, base - h + 12, 1, 28, '#5a5a62'); for (let j = 0; j < 28; j += 7) R(c, jx, base - h + 12 + j, 20, 1, '#5a5a62'); R(c, jx + 1, base - h + 13, 4, 6, 'rgba(255,230,160,.25)'); R(c, jx - 2, base - h + 40, 24, 3, '#e8dcc0'); for (let j = 0; j < 4; j++) R(c, jx + j * 2, base - h + 8 - j, 20 - j * 4, 1, '#e8dcc0'); }
    R(c, x + 70, base - 44, 90, 44, '#1e1e22'); for (let i = 0; i < 90; i += 6) { R(c, x + 70 + i, base - 44, 2, 44, '#3a3a40'); R(c, x + 71 + i, base - 48, 1, 4, '#3a3a40'); } R(c, x + 70, base - 30, 90, 2, '#3a3a40'); R(c, x + 114, base - 44, 2, 44, '#141416');
    R(c, x + 30, base - h - 24, w - 60, 18, '#3a1a10'); R(c, x + 31, base - h - 23, w - 62, 16, '#5a2a14'); txt(c, 'CHOCOLATES DO CORONEL', x + w / 2, base - h - 19, '#f2c94c', { s: 1 });
    const cx = x + w - 30; tijolo(c, cx, base - h - 70, 18, 70, '#984a34', 69); R(c, cx - 2, base - h - 74, 22, 5, '#5a2a1a'); fumaca(c, cx + 9, base - h - 78, t, 9, 70, '#6a5a52', .55); for (let j = 0; j < 70; j += 12) R(c, cx, base - h - 70 + j, 18, 2, '#5a3a2a');
    for (let j = 0; j < 10; j++) R(c, x, base - 10 + j, w, 1, `rgba(0,0,0,${(j / 10 * .25).toFixed(3)})`); }
  // bondinho turístico (o "bonde" de Ilhéus que roda no centro)
  function bondinho(c, x, base, t, dir = 1) { const w = 70; R(c, x, base - 30, w, 22, '#e8b030'); R(c, x, base - 30, w, 2, '#ffd860'); R(c, x, base - 10, w, 3, '#8a2a2a'); for (let k = 0; k < 5; k++) { R(c, x + 4 + k * 13, base - 26, 10, 10, '#3a4a5a'); figurante(c, x + 9 + k * 13, base - 14, t * 2, k + 81, { esc: .7 }); } R(c, x - 2, base - 34, w + 4, 4, '#2a6a3a'); R(c, x - 2, base - 34, w + 4, 1, '#4a8a5a'); txt(c, 'BONDE TURISTICO', x + w / 2, base - 33, '#f2efe6', { s: 1 }); for (const wx of [x + 12, x + w - 12]) { R(c, wx - 5, base - 8, 10, 8, '#141416'); R(c, wx - 2, base - 6, 4, 4, '#c8c0a0'); } oval(c, x + w / 2, base, w / 2 + 3, 2, 'rgba(0,0,0,.3)'); }

  /* =====================================================================================
     61 · CENTRO HISTÓRICO (15h30): sobrados coloridos com sacadas, Teatro Municipal, Igreja de São Jorge,
     a fábrica do Coronel no fim da rua; lá atrás a baía, o morro do Pontal com casinhas.
     ===================================================================================== */
  const C61 = { TEATRO: 640, IGREJA: 1210, FAB: 1960 };
  function longe61(c, w) { marFundo(c, w, 120, 170, MAR.baia, 61); morroCasas(c, w, 128, 40, { mato: '#6a8a6a', casas: ['#e8d8c0', '#d8a888', '#c8d0d8', '#e8c8a0', '#b8c8a8'] }, 3);
 }  // (a ponte solta no meio do mar saiu: só aparece na cena 67, onde dá pra ver as duas margens)
  function telhados61(c, w) { for (let x = -20; x < w + 20;) { const bw = 30 + Math.floor(hash(x * .3) * 40), h = 50 + Math.floor(hash(x * .7) * 40), cor = pick(['#e8d0a8', '#d8b0a0', '#b8c8c8', '#e0c890', '#c8a8b8', '#d8d8c8'], Math.floor(hash(x) * 9));
      R(c, x, 212 - h, bw, h, mix(cor, '#a8c0d8', .3)); for (let yy = 212 - h + 6; yy < 200; yy += 10) for (let xx = x + 4; xx < x + bw - 4; xx += 8) R(c, xx, yy, 3, 5, mix('#4a5a6a', '#a8c0d8', .35)); telhado(c, x - 2, 212 - h - 8, bw + 4, 8, mix('#a8482a', '#a8c0d8', .3));
      if (hash(x * 3) > .85) { R(c, x + bw / 2 - 4, 212 - h - 34, 8, 26, mix('#f2efe6', '#a8c0d8', .3)); for (let j = 0; j < 8; j++) R(c, x + bw / 2 - 4 + j * .5, 212 - h - 34 - j, 8 - j, 1, mix('#c8c0b0', '#a8c0d8', .3)); } x += bw; } }
  function meio61(c, w) { let x = 0, i = 0;
    while (x < w) { const temMon = [[C61.TEATRO, 180], [C61.IGREJA, 140], [C61.FAB, 240]].find(([a, b]) => x + 10 > a - 6 && x < a + b); if (temMon) { x = temMon[0] + temMon[1] + 4; continue; }
      const bw = 56 + Math.floor(hash(i * 3.3) * 34), and = hash(i * 1.7) > .45 ? 2 : 1, cor = pick(['#e8a0a0', '#8ac0d8', '#f2d070', '#a8d0a0', '#f2b080', '#c8a8d8', '#f0e6d0', '#e87a6a'], i * 3 + 1);
      const nx = Math.min(bw, [C61.TEATRO, C61.IGREJA, C61.FAB].map((a) => a - 8 - x).filter((d) => d > 20).reduce((a, b) => Math.min(a, b), bw)); if (nx < 40) { x += nx + 8; continue; }
      sobrado(c, x, 212, nx, and, cor, i + 610, { ano: 1900 + Math.floor(hash(i) * 40), loja: and === 1 }); x += nx + 1; i++; }
    teatro(c, C61.TEATRO, 212); for (let k = 0; k < 4; k++) X.refletor(c, C61.TEATRO + 25 + k * 40, 212); fabricaCoronel(c, C61.FAB, 212, 0);
    for (let k = 0; k < w / 300; k++) bandeirinhas(c, 40 + k * 300, 300 + k * 300, 110 + (k % 2) * 8, 0, k, 10); }
  function d61(c, s, t, camL) { HK.sky(c, s, t, camL, {});
    por(c, camada('longe', larg(.06), LH, (g, w) => longe61(g, w)), camL, .06); marVivo(c, s, t, camL, 121, 170, MAR.baia, { k: .08, ondas: false });
    gaivotas(c, t, camL, 4, 61, 40, 100);
    por(c, camada('telhados', larg(.25), LH, (g, w) => telhados61(g, w)), camL, .25);
    HK.haze(c, s, t, camL, 120, 212);
    por(c, camada('meio', W(), LH, (g, w) => meio61(g, w)), camL, 1);
    { const sx = C61.IGREJA - camL; if (visivel(sx, 160)) igrejaSJ(c, sx, 212, t); }
    { const sx = C61.FAB - camL; if (visivel(sx, 260)) fumaca(c, sx + 209, 212 - 96 - 78, t, 9, 70, '#6a5a52', .55); }
    por(c, camada('chao', W(), LH, (g) => { chao(g, 'paralelepipedo', 61); R(g, 0, 212, g.canvas.width, 8, '#c8c0b0'); for (let x = 0; x < g.canvas.width; x += 14) { R(g, x, 212, 13, 1, '#e8e2d6'); R(g, x + 13, 212, 1, 8, '#9a9488'); } R(g, 0, 220, g.canvas.width, 2, '#8a8478'); R(g, 0, 222, g.canvas.width, 1, 'rgba(0,0,0,.35)'); for (let x = 0; x < g.canvas.width; x++) { R(g, x, 246, 1, 1, '#5a5a5e'); R(g, x, 247, 1, 1, '#b8b8c0'); R(g, x, 256, 1, 1, '#5a5a5e'); R(g, x, 257, 1, 1, '#b8b8c0'); } }), camL, 1);
    { const per = W() + 400, wx = ((t * 22) % per) - 200; bondinho(c, Math.round(wx - camL), 214, t); }
    cada(camL, 90, 30, 20, (sx, i) => { if (hash(i * 5 + 1) < .5) return; const dir = i % 2 ? 1 : -1, anda = ((t * (9 + hash(i) * 5) * dir) % 90 + 90) % 90 - 45; figurante(c, sx + anda, 214, t * 3, i + 610, { vel: 6 }); });
    pombos(c, t, camL, [[300, 1], [314, 2], [330, 3], [900, 4], [915, 5], [1500, 6], [1512, 7], [1530, 8], [2200, 9]]);
    cada(camL, 380, 160, 30, (sx, i) => { if (i % 3) return; figurante(c, sx, 214, t, i + 70); R(c, sx + 6, 196, 12, 14, '#f2efe6'); R(c, sx + 6, 196, 12, 2, '#c84a3a'); txt(c, 'ACARAJE', sx + 12, 201, '#c84a3a', { s: 1 }); R(c, sx + 8, 210, 2, 4, '#5a5a60'); R(c, sx + 15, 210, 2, 4, '#5a5a60'); fumaca(c, sx + 12, 194, t, 3, 10, '#d8d0c8', .35); });
  }
  const luz61 = (g, s, t, camL) => { const ni = noiteK(s);
    { const sx = C61.TEATRO + 85 - camL; if (visivel(sx, 120)) { for (let k = 0; k < 4; k++) brilho(g, sx - 60 + k * 40, 196, 26, '255,226,170', .45 * ni); brilho(g, sx, 160, 90, '255,226,170', .25 * ni); } } };
  HD[61] = { draw: d61, lights: luz61, fora: true, rua: true, agua: [120, 170], poeira: '#a8a090', firma: { evita: [[C61.TEATRO - 40, C61.TEATRO + 180], [C61.IGREJA - 40, C61.IGREJA + 140], [C61.FAB - 40, C61.FAB + 240]], outdoorY: [100, 108] },
    lamp: { tipo: 'colonial', passo: 150, ini: 70, y: 168 }, interact: [['puddle', 3200, 70], ['grass', 4300, 120]],
    frente: (c, t, camL) => cada(camL, 260, 40, 40, (sx, i) => { if (i % 2) { R(c, sx, 252, 7, 18, '#5a5a5e'); R(c, sx, 252, 7, 2, '#8a8a90'); R(c, sx + 1, 254, 2, 16, '#7a7a80'); } else { R(c, sx, 258, 30, 12, '#8a5a3a'); R(c, sx, 258, 30, 2, '#a87a4a'); for (let k = 0; k < 8; k++) { const sw = Math.round(Math.sin(t * 1.5 + k + i) * 1); R(c, sx + 2 + k * 3 + sw, 250 - (k % 3) * 2, 2, 8, k % 2 ? '#3a8a3a' : '#5aa84a'); if (k % 2) R(c, sx + 2 + k * 3 + sw, 249 - (k % 3) * 2, 2, 2, pick(['#e84a6a', '#f2c94c', '#ffffff', '#c84ae8'], k + i)); } } }, 1.25) };

  /* =====================================================================================
     62 · FAZENDA DE CACAU (cabruca, 8h30): serra azul, mata atlântica alta com fachos de sol entrando,
     cacaueiros carregados de fruto amarelo e vermelho, barcaças de secar cacau com telhado de correr,
     a casa-grande de varanda, cocho, sacos, trabalhador quebrando cacau, mico-leão nos galhos, burro.
     ===================================================================================== */
  const F62 = { BARC: [760, 1500], CASA: 2160, MAQ: 2430 };
  function serra62(c, w) { relevo(c, w, 90, 70, (x) => 40 + Math.sin(x * .012) * 14 + Math.sin(x * .033 + 1) * 6 + (hash(Math.floor(x / 3)) - .5) * 1.5, { luz: '#7aa0a8', meio: '#6890a0', sombra: '#567a8a', crista: '#9ab8c0', estrato: '#5e8494', nevoa: '#c8dce0' }, { nevoa: 16 }); }
  function mata62(c, w) { relevo(c, w, 90, 100, (x) => 44 + Math.sin(x * .02 + 2) * 10 + Math.sin(x * .05) * 4, { luz: '#4a8a54', meio: '#3a7a48', sombra: '#2a6a3c', crista: '#6aaa64' });
    for (let i = 0; i < w / 6; i++) { const x = hash(i * 1.9) * w, y = 112 + hash(i * 2.3) * 70; oval(c, x, y, 5 + hash(i) * 5, 3 + hash(i * 3) * 2, pick(['#2e6a3a', '#3a7a44', '#4a8a4c', '#246030'], i)); R(c, x - 3, y - 2, 3, 1, '#7ab06a'); } for (let i = 0; i < 9; i++) { const x = hash(i * 7) * w; R(c, x, 120 + hash(i) * 30, 4, 4, '#e8c040'); } R(c, 0, 188, w, 30, '#2a5a34'); for (let i = 0; i < w / 4; i++) { const x = hash(i * 3.3) * w; oval(c, x, 190 + hash(i) * 10, 4 + hash(i * 2) * 4, 3, pick(['#2e6a3a', '#3a7a44', '#24582e'], i)); } } // ipês amarelos no meio da mata
  function altas62(c, w) { for (let i = 0; i < w / 5; i++) { const x = hash(i * 5.1) * w, y = 196 + hash(i * 1.7) * 18; oval(c, x, y, 5 + hash(i) * 6, 4 + hash(i * 3) * 2, pick(['#1e4a26', '#2a5a2e', '#36683a', '#1a4022'], i)); R(c, x - 3, y - 3, 3, 1, '#4a8048'); } for (let i = 0; i < w / 70; i++) { const x = 20 + i * 70 + hash(i * 3) * 30; arvoreMata(c, x, 214, 120 + hash(i) * 50, i + 620, { copa: ['#163a20', '#22522a', '#346a36', '#5a904a'] }); } }
  function cacau62(c, w) { for (let i = 0; i < w / 34; i++) { const x = 10 + i * 34 + hash(i) * 12; c.drawImage(arvoreSpr('cacau', (i % 5) + 1, 1), Math.round(x - 28 * .95), Math.round(206 - 72 * .95), Math.round(56 * .95), Math.round(72 * .95)); }
    for (let x = 0; x < w; x += 2) { R(c, x, 204, 2, 10, pick(['#5a4a2a', '#6a5a32', '#4a3a22'], x)); if (hash(x) > .6) R(c, x, 204, 2, 1, pick(['#c8601a', '#e8a020', '#8a5a2a'], x)); } }
  function barcaca(c, x, base, sd) { const w = 150; for (const lx of [x + 4, x + 50, x + 96, x + w - 8]) { R(c, lx, base - 26, 5, 26, '#5a3a22'); R(c, lx, base - 26, 1, 26, '#7a5434'); }
    R(c, x - 2, base - 30, w + 4, 6, '#6a4428'); R(c, x - 2, base - 30, w + 4, 1, '#9a6a44'); for (let i = 0; i < w; i += 2) { R(c, x + i, base - 33, 2, 3, pick(['#7a3a1a', '#8a4a22', '#6a2e14', '#9a5a2a'], i + sd)); if (hash(i + sd) > .8) R(c, x + i, base - 34, 1, 1, '#a86a3a'); }
    const tx = x + 40 + Math.round(Math.sin(sd) * 20); for (let j = 0; j < 14; j++) R(c, tx - 4 + j, base - 62 + j, 100 - j * 2, 1, j % 3 === 2 ? '#7a6a5a' : '#9a8a72'); R(c, tx - 4, base - 49, 100, 2, '#5a4a3a'); for (const lx of [tx, tx + 88]) R(c, lx, base - 48, 3, 15, '#5a3a22');
    for (let i = 0; i < w; i += 10) { R(c, x + i, base - 24, 1, 24, '#4a2e18'); } R(c, x, base - 2, w, 2, 'rgba(0,0,0,.3)'); figurante(c, x + 60 + Math.round(Math.sin(sd * 3) * 30), base - 34, sd, sd + 1, { roupas: ['#e8e2d2', '#c8a868'] }); }
  function casaGrande(c, x, base) { const w = 200, h = 64; reboco(c, x, base - h, w, h, '#f2ead8', 62); R(c, x, base - h, w, 2, '#ffffff'); telhado(c, x - 10, base - h - 22, w + 20, 22, '#a8482a', { duasAguas: true });
    R(c, x - 6, base - 24, w + 12, 3, '#6a4428'); for (let k = 0; k < 11; k++) { const px2 = x - 4 + k * 20; R(c, px2, base - 22, 3, 22, '#e8e2d2'); R(c, px2 + 2, base - 22, 1, 22, '#b8b0a0'); } for (let i = 0; i < w + 8; i += 3) R(c, x - 4 + i, base - 12, 1, 8, '#7a5434'); R(c, x - 4, base - 12, w + 8, 1, '#7a5434');
    for (let k = 0; k < 6; k++) { const jx = x + 12 + k * 32; X.janelaReg(jx, base - h + 13, 12, 20); R(c, jx - 1, base - h + 12, 14, 22, '#3a6a4a'); R(c, jx, base - h + 13, 12, 20, '#1e2a24'); R(c, jx + 1, base - h + 14, 4, 18, '#3a4a42'); R(c, jx - 4, base - h + 12, 3, 22, '#3a6a4a'); R(c, jx + 13, base - h + 12, 3, 22, '#3a6a4a'); }
    R(c, x + w / 2 - 8, base - 40, 16, 40, '#5a3a22'); R(c, x + w / 2 - 7, base - 39, 7, 39, '#7a4a2a'); R(c, x + w / 2, base - 39, 7, 39, '#6a4024'); txt(c, 'FAZENDA SANTA RITA', x + w / 2, base - h - 30, '#5a2a14', { s: 1 });
    for (let j = 0; j < 8; j++) R(c, x, base - 8 + j, w, 1, `rgba(0,0,0,${(j / 8 * .25).toFixed(3)})`); }
  function meio62(c, w) { for (const bx of F62.BARC) barcaca(c, bx, 212, bx); casaGrande(c, F62.CASA, 212);
    // máquina do Coronel (lataria enferrujada, coberta com lona) e o cocho, sacos de cacau
    { const x = F62.MAQ; R(c, x, 160, 90, 52, '#5a6068'); R(c, x, 160, 90, 2, '#8a9098'); ruido(c, x, 160, 90, 52, ['#7a4a2a', '#6a3a1a', '#4a5058'], .1, 7); for (let j = 0; j < 30; j++) R(c, x - 6 + j * .4, 150 + j, 70 - j * .4, 1, j % 3 ? '#3a5a3a' : '#2e4e2e'); R(c, x + 70, 176, 16, 16, '#c8302a'); R(c, x + 74, 180, 8, 8, '#ff6a3a'); }
    for (let k = 0; k < 8; k++) { const x = 1250 + (k % 4) * 22 + Math.floor(k / 4) * 11, y = 212 - 13 - Math.floor(k / 4) * 12; R(c, x, y, 20, 13, '#b89a6a'); R(c, x, y, 20, 2, '#d8ba8a'); R(c, x + 3, y + 5, 14, 3, '#7a4a20'); }
    { const x = 420; R(c, x, 196, 60, 16, '#6a4428'); R(c, x + 2, 196, 56, 4, '#3a2a1a'); for (let i = 0; i < 56; i += 3) R(c, x + 2 + i, 196, 2, 2, pick(['#e8a020', '#c8601a', '#d8c030'], i)); } }
  function d62(c, s, t, camL) { HK.sky(c, s, t, camL, {});
    por(c, camada('serra', larg(.05), LH, (g, w) => serra62(g, w)), camL, .05);
    por(c, camada('mata', larg(.14), LH, (g, w) => mata62(g, w)), camL, .14);
    HK.haze(c, s, t, camL, 120, 200);
    por(c, camada('altas', larg(.35), LH, (g, w) => altas62(g, w)), camL, .35);
    // fachos de sol entrando pela mata (de manhã e à tarde) com poeira dourada dentro
    { const so = sol(s); if (so.alt > .05 && !lite()) { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const x0 = ((i * 140 + 60 - camL * .35) % 700 + 700) % 700 - 110, a = (.05 + .03 * Math.sin(t * .5 + i)) * (.5 + so.gold); for (let j = 0; j < 150; j += 2) R(c, x0 + j * .45, 50 + j, 18 + j * .12, 2, `rgba(255,240,180,${(a * (1 - j / 170)).toFixed(3)})`); } c.restore(); poeiraAr(c, t, 20, 62, 60, 200, 'rgba(255,236,170,.6)'); } }
    por(c, camada('cacau', larg(.62), LH, (g, w) => cacau62(g, w)), camL, .62);
    // mico-leão-dourado pulando de galho em galho
    for (let i = 0; i < 3; i++) { const per = 18 + i * 4, q = ((t + i * 6) % per) / per, wx = 300 + i * 700 + q * 160, sx = wx - camL * .62, y = 150 - Math.abs(Math.sin(q * Math.PI * 4)) * 14; if (!visivel(sx, 20)) continue; R(c, sx - 3, y, 7, 4, '#e8901a'); R(c, sx + 3, y - 3, 5, 5, '#f2a830'); R(c, sx + 4, y - 4, 4, 2, '#ffc850'); R(c, sx + 6, y - 2, 1, 1, '#2a1a10'); for (let k = 0; k < 6; k++) R(c, sx - 3 - k, y + 2 + Math.round(Math.sin(t * 4 + k) * 1), 1, 1, '#c8701a'); }
    por(c, camada('meio', W(), LH, (g, w) => meio62(g, w)), camL, 1);
    for (const [wx, k, sc] of [[120, 0, 1.1], [600, 0, 1], [1180, 0, 1.2], [1900, 0, 1.05], [2650, 0, 1]]) { const x = wx - camL; if (visivel(x, 80)) arvore(c, x, 212, sc, k, t, wx); }
    por(c, camada('chao', W(), LH, (g) => { chao(g, 'terra', 62); for (let i = 0; i < g.canvas.width / 4; i++) { const x = hash(i * 1.3 + 9) * g.canvas.width, y = 214 + hash(i * 2.1) * 54; R(g, x, y, 3, 2, pick(['#c8601a', '#a8481a', '#e8a020', '#8a5a2a', '#6a8a3a'], i)); R(g, x, y, 2, 1, pick(['#e8802a', '#f2c040'], i)); } }), camL, 1);
    // trabalhador quebrando cacau com o facão; burro com cangalha andando devagar; galinhas
    { const sx = 470 - camL; if (visivel(sx, 30)) { const g2 = Math.floor(t * 3) % 2; figurante(c, sx, 214, t, 6, { roupas: ['#e8e2d2'] }); linha(c, sx + 4, 198, sx + 9, g2 ? 196 : 203, '#c8c8d0'); if (g2) { R(c, sx + 10, 207, 2, 1, '#f2e8d0'); R(c, sx + 13, 205, 1, 1, '#f2e8d0'); } } }
    { const wx = 900 + ((t * 6) % 900), sx = wx - camL; if (visivel(sx, 40)) { const p = Math.floor(t * 4) % 2; R(c, sx - 12, 196, 24, 10, '#7a6a5a'); R(c, sx - 12, 196, 24, 1, '#9a8a78'); R(c, sx + 10, 190, 7, 8, '#7a6a5a'); R(c, sx + 15, 188, 2, 4, '#7a6a5a'); R(c, sx + 12, 186, 2, 4, '#6a5a4a'); R(c, sx + 15, 192, 1, 1, '#1a1a1a'); for (const lx of [-10, -6, 6, 10]) R(c, sx + lx, 206, 2, 8 - ((lx === -6 || lx === 10) ? p : 0), '#5a4a3a'); R(c, sx - 10, 190, 18, 8, '#c8a868'); R(c, sx - 10, 190, 18, 2, '#e8c888'); R(c, sx - 13, 197, 2, 6, '#5a4a3a'); } }
    for (const [wx, cor] of [[1120, '#f2efe6'], [1150, '#c87a3a'], [2050, '#2a2a2a'], [2080, '#f2efe6']]) { const x = wx + Math.sin(t * .3 + wx) * 10 - camL; if (visivel(x, 10)) X.O.galinha(c, x, 214, t, wx, cor); }
  }
  const luz62 = () => {};
  HD[62] = { draw: d62, lights: luz62, fora: true, mato: true, prado: 'verde', poeira: '#6a5030', folhas: true,
    lamp: { tipo: 'lampiao', passo: 460, ini: 300, y: 188 }, interact: [['grass', 1100, 220], ['grass', 2900, 240], ['grass', 4700, 200], ['lever', 4600, 'luzes']],
    frente: (c, t, camL) => cada(camL, 140, 20, 40, (sx, i) => { if (hash(i) > .7) return; for (let k = 0; k < 6; k++) { const a = -2.6 + k * .45; for (let j = 0; j < 12; j++) { const px2 = sx + 12 + Math.cos(a + Math.sin(t + i) * .05) * j * 1.6, py = 270 - Math.abs(Math.sin(a)) * j * 1.4; R(c, px2, py, 2, 1, '#1e4a22'); if (j % 2) R(c, px2, py - 2, 1, 2, '#2e6a2e'); } } }, 1.25) };

  /* =====================================================================================
     63 · CASA DA ROÇA POR DENTRO (Itabuna, 17h48): a casa do Seu Edilson revirada. Sala, cozinha com fogão a lenha,
     quarto e a oficininha dos fundos; pela janela, a roça no fim da tarde e um facho dourado entrando com poeira.
     Papéis pelo chão, gavetas abertas, quadro torto, a nota fiscal brilhando (pista).
     ===================================================================================== */
  const C63 = { SALA: 40, COZ: 260, QUARTO: 480, OFI: 700, NOTA: 90, JAN: [120, 330, 560, 780] };
  function fora63(c, w) { relevo(c, w, 70, 110, (x) => 30 + Math.sin(x * .02) * 10 + Math.sin(x * .05) * 4, { luz: '#8aaa5a', meio: '#7a9a4a', sombra: '#5a7a3a', crista: '#aac87a' }); for (let i = 0; i < w / 14; i++) { const x = hash(i * 3) * w; oval(c, x, 160 + hash(i) * 14, 6, 5, pick(['#3a6a2a', '#4a7a32'], i)); R(c, x - 1, 166 + hash(i) * 14, 2, 8, '#5a3a20'); } R(c, 0, 176, w, 60, '#a8884a'); }
  function parede63(c, w) {
    paredeInterna(c, w, { cor: '#e8dcc0', rodape: 202, rodapeCor: '#6a4a2a', tetoCor: '#6a4a2a', faixa: [120, '#c8a878'] }, 63);
    // cozinha com azulejo e a parede da oficina de tijolo sem reboco
    azulejo(c, C63.COZ, 140, 210, 56, '#f2efe6', '#7ab0c8', 6); tijolo(c, C63.OFI, 12, w - C63.OFI, 184, '#a8603a', 63); reboco(c, C63.QUARTO, 12, 210, 184, '#d8c8e0', 64);
    for (const x of [C63.COZ - 8, C63.QUARTO - 8, C63.OFI - 8]) { R(c, x, 12, 12, 200, '#8a6a44'); R(c, x, 12, 2, 200, '#b8946a'); R(c, x + 10, 12, 2, 200, '#5a3a20'); R(c, x + 2, 40, 8, 156, '#2a1a10'); R(c, x + 3, 40, 1, 156, '#4a3020'); }
    for (const jx of C63.JAN) janela(c, jx, 70, 50, 46, '#7a5a3a', { folhas: 2 });
    // sala: estante caída, quadro do pai torto, relógio, calendário
    { const x = C63.SALA + 30; quadro(c, x, 66, 26, 30, { moldura: '#6a4a24', foto: (g, qx, qy) => { R(g, qx, qy, 26, 30, '#c8b890'); R(g, qx + 9, qy + 6, 8, 8, '#c68a5e'); R(g, qx + 8, qy + 5, 10, 3, '#3a2418'); R(g, qx + 7, qy + 14, 12, 14, '#c84a3a'); R(g, qx + 7, qy + 18, 12, 10, '#3a5a8a'); } }); }
    { const x = C63.SALA + 160; disco(c, x, 60, 8, '#5a3a20'); disco(c, x, 60, 7, '#f2efe6'); R(c, x, 54, 1, 6, '#1a1a1a'); R(c, x, 60, 4, 1, '#1a1a1a'); R(c, x + 30, 52, 16, 22, '#f2efe6'); R(c, x + 30, 52, 16, 5, '#c84a3a'); txt(c, '1989', x + 38, 53, '#ffffff', { s: 1 }); for (let k = 0; k < 4; k++) R(c, x + 32, 60 + k * 3, 12, 1, '#8a8478'); }
    { const x = C63.SALA + 10; R(c, x, 176, 70, 20, '#7a3a2a'); R(c, x, 170, 70, 8, '#8a4a34'); R(c, x - 4, 168, 8, 28, '#6a3022'); R(c, x + 66, 168, 8, 28, '#6a3022'); R(c, x, 170, 70, 1, '#a86a50'); for (let k = 0; k < 3; k++) { R(c, x + 14 + k * 20, 176, 2, 3, '#f2e8d0'); R(c, x + 18 + k * 20, 178, 3, 2, '#f2e8d0'); } R(c, x + 20, 184, 16, 5, '#e8d8a8'); R(c, x + 4, 196, 66, 2, '#3a1a10');
      R(c, x + 100, 168, 40, 28, '#5a3a20'); R(c, x + 102, 170, 36, 2, '#8a6040'); R(c, x + 106, 146, 28, 22, '#2a2a2e'); R(c, x + 108, 148, 24, 16, '#4a5a5a'); R(c, x + 109, 149, 6, 4, 'rgba(255,255,255,.25)'); linha(c, x + 112, 146, x + 106, 136, '#5a5a5a'); linha(c, x + 128, 146, x + 136, 138, '#5a5a5a'); R(c, x + 106, 166, 28, 2, '#1a1a1e');
      for (let k = 0; k < 7; k++) { const bx = x + 150 + k * 6, tomb = k > 3; R(c, bx, tomb ? 190 : 176 - (k % 2) * 3, tomb ? 10 : 4, tomb ? 4 : 20, pick(['#c84a3a', '#3a6ab8', '#e8c040', '#3a8a5a', '#8a4aa8'], k)); } }
    // cozinha: fogão a lenha de tijolo com chapa e chaminé, panelas na parede, filtro de barro, geladeira aberta
    { const x = C63.COZ + 20; tijolo(c, x, 170, 70, 26, '#b8603a', 9); R(c, x - 2, 166, 74, 5, '#2a2a2e'); R(c, x - 2, 166, 74, 1, '#5a5a62'); for (const bx of [x + 10, x + 34]) { disco(c, bx + 6, 168, 5, '#1a1a1e'); R(c, bx + 4, 167, 5, 1, '#5a5a62'); } R(c, x + 50, 176, 14, 10, '#1a1210'); R(c, x + 52, 180, 10, 4, '#ff6a2a'); tijolo(c, x + 54, 30, 14, 136, '#a8583a', 10);
      for (let k = 0; k < 4; k++) { const px2 = x + 4 + k * 14; R(c, px2 + 4, 126, 1, 6, '#3a3a3a'); R(c, px2, 132, 10, 8, pick(['#8a929a', '#a8a8b0', '#6a6a70', '#c87a3a'], k)); R(c, px2, 132, 10, 1, '#d8dce0'); R(c, px2 + 9, 134, 4, 1, '#3a3a3a'); }
      R(c, x + 90, 150, 16, 26, '#b8603a'); R(c, x + 92, 146, 12, 6, '#c8703a'); R(c, x + 94, 160, 3, 2, '#8a8a90'); R(c, x + 86, 176, 24, 20, '#7a5434');
      R(c, x + 130, 120, 36, 76, '#e8e8e2'); R(c, x + 130, 120, 36, 2, '#ffffff'); R(c, x + 131, 122, 3, 72, '#ffffff'); R(c, x + 166, 124, 14, 70, '#d8d8d2'); R(c, x + 132, 150, 32, 2, '#c8c8c2'); R(c, x + 133, 126, 30, 22, '#f8f8e8'); R(c, x + 136, 138, 8, 8, '#c84a3a'); R(c, x + 148, 140, 6, 6, '#e8c040'); }
    // quarto: cama revirada, guarda-roupa aberto, colchão rasgado
    { const x = C63.QUARTO + 20; R(c, x, 120, 50, 76, '#6a4428'); R(c, x + 2, 122, 22, 72, '#3a2414'); R(c, x + 26, 122, 22, 72, '#3a2414'); R(c, x - 14, 124, 14, 70, '#7a5434'); R(c, x + 50, 124, 14, 70, '#7a5434'); for (let k = 0; k < 6; k++) R(c, x + 4 + k * 7, 130, 5, 20 + hash(k) * 10, pick(['#c84a3a', '#3a6ab8', '#e8e2d2', '#3a8a5a', '#e8c040', '#8a4aa8'], k));
      R(c, x + 90, 176, 90, 20, '#6a4428'); R(c, x + 90, 168, 90, 10, '#e8e2d2'); for (let k = 0; k < 9; k++) R(c, x + 94 + k * 10, 170, 2, 6, '#c8c0b0'); R(c, x + 160, 150, 18, 30, '#6a4428'); R(c, x + 120, 166, 30, 4, '#c84a3a'); R(c, x + 136, 168, 10, 2, '#f8f4e8'); for (let k = 0; k < 6; k++) R(c, x + 126 + hash(k) * 30, 168 + hash(k * 3) * 6, 3, 2, '#f8f4e8'); }
    // oficina: painel de ferramentas (com as silhuetas das que sumiram), bancada, motor desmontado
    { const x = C63.OFI + 24; R(c, x, 70, 90, 60, '#8a6a48'); for (let j = 3; j < 60; j += 5) for (let i = 3; i < 90; i += 5) R(c, x + i, 70 + j, 1, 1, '#5a4028');
      const fs = [[6, 8, 3, 30, '#9aa2aa', 0], [16, 10, 10, 4, '#c43c3a', 1], [32, 8, 3, 28, '#9aa2aa', 1], [42, 12, 12, 5, '#3a6ab8', 0], [60, 8, 3, 34, '#c8a050', 1], [70, 14, 10, 14, '#9aa2aa', 0]];
      for (const [a, b, cw, ch, cor, falta] of fs) { if (falta) { R(c, x + a, 70 + b, cw, ch, '#5a4028'); R(c, x + a, 70 + b, cw, 1, '#3a2a18'); } else { R(c, x + a, 70 + b, cw, ch, cor); R(c, x + a, 70 + b, 1, ch, sh(cor, 1.3)); } }
      R(c, x - 6, 164, 120, 6, '#5a3a20'); R(c, x - 6, 164, 120, 1, '#8a6040'); for (const lx of [x - 4, x + 108]) R(c, lx, 170, 4, 26, '#3a2414'); R(c, x + 10, 150, 30, 14, '#a87a2a'); R(c, x + 10, 150, 4, 14, '#dcb44a'); disco(c, x + 25, 146, 4, '#ffd27a'); R(c, x + 50, 154, 8, 10, '#5a6068'); R(c, x + 62, 158, 12, 6, '#8a929a'); for (let k = 0; k < 5; k++) R(c, x + 80 + k * 4, 162, 2, 2, '#c8c8d0'); }
    for (let j = 0; j < 12; j++) R(c, 0, 196 - 12 + j, w, 1, `rgba(0,0,0,${(j / 12 * .2).toFixed(3)})`); }
  function d63(c, s, t, camL) { HK.sky(c, s, t, camL, {}); por(c, camada('fora', larg(.3), LH, (g, w) => fora63(g, w)), camL, .3);
    por(c, camada('parede', W(), LH, (g, w) => parede63(g, w)), camL, 1);
    por(c, camada('chao', W(), LH, (g, w) => { chao(g, 'taco', 63, { cor: '#7a5434' }); const lad = (x0, x1) => { const [cv2, g2] = X.mk(x1 - x0, LH); chao(g2, 'ladrilho', 64, { a: '#a8584a', b: '#d8ccb0' }); g.drawImage(cv2, 0, 212, x1 - x0, 58, x0, 212, x1 - x0, 58); }; lad(C63.COZ, C63.QUARTO - 8); const [cv3, g3] = X.mk(w - C63.OFI, LH); chao(g3, 'cimento', 65); g.drawImage(cv3, 0, 212, w - C63.OFI, 58, C63.OFI, 212, w - C63.OFI, 58);
      for (let i = 0; i < w / 18; i++) { const x = hash(i * 2.9) * w, y = 214 + hash(i * 1.7) * 50; R(g, x - 1, y + 1, 6, 4, 'rgba(0,0,0,.18)'); R(g, x, y, 5, 4, '#f6f2e0'); R(g, x, y, 5, 1, '#ffffff'); R(g, x + 1, y + 2, 3, 1, '#9a9a94'); if (hash(i * 7) > .7) R(g, x + 6, y + 1, 4, 3, '#e8e2c8'); } // papel por todo lado
      for (let i = 0; i < 8; i++) { const x = 30 + i * 110 + hash(i) * 40; R(g, x, 218, 18, 8, '#7a5434'); R(g, x, 218, 18, 1, '#a87a4a'); R(g, x + 2, 220, 14, 4, '#3a2414'); } }), camL, 1); // gavetas no chão
    // facho de sol entrando pelas janelas, com poeira
    { const so = sol(s); if (so.alt > 0 || so.gold > 0) { c.save(); c.globalCompositeOperation = 'lighter'; const a = .07 + so.gold * .1; for (const jx of C63.JAN) { const sx = jx - camL; if (!visivel(sx, 120)) continue; for (let j = 0; j < 140; j += 2) R(c, sx + j * .5 + 2, 70 + j, 46, 2, `rgba(255,214,140,${(a * (1 - j / 150)).toFixed(3)})`); } c.restore(); poeiraAr(c, t, 26, 63, 70, 200, 'rgba(255,230,170,.7)'); } }
    for (let k = 0; k < 4; k++) { const sx = 110 + k * 220 - camL; if (visivel(sx, 20)) { const bal = Math.round(Math.sin(t * .8 + k) * 2); lampadaTeto(c, sx + bal, 12, 40, true); } }
    ventilador(c, 190 - camL, 26, t, 1);
    { const sx = C63.NOTA - camL; if (visivel(sx) && !window.Ilheus?.pegou?.('nota')) { const g = .5 + Math.sin(t * 4) * .5; R(c, sx - 5, 212, 10, 6, '#f6f2e0'); R(c, sx - 4, 213, 6, 1, '#7a7a76'); R(c, sx - 4, 215, 8, 1, '#7a7a76'); c.globalAlpha = g * .6; R(c, sx - 7, 210, 14, 10, '#ffe24a'); c.globalAlpha = 1; } }
    // a gata da casa escondida embaixo da mesa, olhinhos piscando
    { const sx = C63.COZ + 110 - camL; if (visivel(sx, 20)) { R(c, sx - 10, 186, 30, 3, '#7a5434'); R(c, sx - 8, 189, 2, 9, '#5a3a20'); R(c, sx + 16, 189, 2, 9, '#5a3a20'); if (Math.floor(t * .7) % 5) { R(c, sx, 205, 2, 1, '#e8f060'); R(c, sx + 4, 205, 2, 1, '#e8f060'); } } } }
  const luz63 = (g, s, t, camL) => { for (let k = 0; k < 4; k++) { const sx = 110 + k * 220 - camL; if (visivel(sx, 80)) brilho(g, sx, 46, 60, '255,220,160', .5); } { const sx = C63.COZ + 76 - camL; if (visivel(sx, 40)) brilho(g, sx, 182, 22, '255,120,40', .45 + Math.sin(t * 9) * .08); } { const sx = C63.COZ + 168 - camL; if (visivel(sx, 40)) brilho(g, sx, 140, 26, '220,240,255', .3); } };
  HD[63] = { draw: d63, lights: luz63, luzFixa: true, interact: [['lever', 1500, 'luzes']] };

  /* =====================================================================================
     64 e 65 · RODOVIÁRIAS (Itabuna à noite · Ilhéus de manhã): a cidade atrás, a marquise de concreto com
     pilares, guichês das empresas com letreiro, lanchonete, plataformas com ônibus encostando e saindo,
     relógio, bancos, gente com mala, vendedor de café e o painel de horários piscando.
     ===================================================================================== */
  function rodoFundo(c, w, ilh) { if (ilh) { morroCasas(c, w, 176, 50, { mato: '#5a8a5a', casas: ['#e8d8c0', '#d8a888', '#c8d0d8', '#e8c8a0', '#f2efe6'] }, 6); }
    skyline(c, w, 180, { predios: ilh ? ['#d8d0c0', '#c8d0d8', '#e0c8b0', '#b8c8c0'] : ['#8a8aa0', '#7a7a90', '#9a90a0', '#6a7088'] }, ilh ? 8 : 4, { min: 20, var: 50 }); }
  function rodoMeio(c, w, ilh) { const teto = ilh ? '#2a7a4a' : '#2a4a8a', conc = '#c8c0b0', Y = 60;
    // laje da marquise com faixa colorida e o nome
    R(c, 0, Y, w, 18, conc); R(c, 0, Y, w, 2, '#e8e2d6'); R(c, 0, Y + 16, w, 2, '#8a8478'); R(c, 0, Y + 4, w, 9, teto); R(c, 0, Y + 4, w, 1, sh(teto, 1.3)); for (let x = 60; x < w; x += 600) txt(c, ilh ? 'TERMINAL RODOVIARIO DE ILHEUS' : 'RODOVIARIA DE ITABUNA', x + 120, Y + 5, '#f2efe6', { s: 1 });
    for (let x = 0; x < w; x += 4) R(c, x, Y + 18, 2, 3, sh(conc, .7)); // pingadeira
    // janelões altos de vidro (vazados: dá pra ver a cidade e o céu atrás)
    // parede do fundo com guichês, lanchonete e painel
    reboco(c, 0, Y + 21, w, 212 - Y - 21, ilh ? '#ece4d2' : '#d8d4cc', 64); azulejo(c, 0, 168, w, 30, ilh ? '#f2efe6' : '#e8e4dc', ilh ? '#2a7a4a' : '#2a4a8a', 6);
    R(c, 0, Y + 23, w, 14, '#5a5e64'); c.clearRect(0, Y + 25, w, 10); for (let x = 0; x < w; x += 24) { R(c, x, Y + 23, 2, 14, '#5a5e64'); linha(c, x + 4, Y + 34, x + 12, Y + 26, 'rgba(255,255,255,.35)'); } c.fillStyle = 'rgba(180,210,230,.16)'; c.fillRect(0, Y + 25, w, 10); R(c, 0, Y + 37, w, 2, '#8a8478');
    for (let k = 0; k * 520 + 400 < w; k++) { const x = 400 + k * 520; R(c, x, 128, 110, 40, '#8a5a32'); R(c, x, 128, 110, 6, '#c84a3a'); txt(c, 'LANCHONETE', x + 55, 129, '#ffffff', { s: 1 }); R(c, x + 4, 136, 50, 26, '#2a2a2e'); for (let j = 0; j < 5; j++) { R(c, x + 7, 139 + j * 5, 26, 1, '#e8e2d2'); R(c, x + 40, 139 + j * 5, 10, 1, '#f2c030'); } R(c, x + 60, 136, 46, 24, '#f2efe6'); for (let j = 0; j < 3; j++) R(c, x + 63 + j * 14, 150, 10, 8, pick(['#c87a3a', '#e8c040', '#8a3a2a'], j)); R(c, x + 58, 160, 50, 8, '#5a3a20'); R(c, x + 58, 160, 50, 1, '#8a6040'); for (let j = 0; j < 4; j++) { R(c, x + 64 + j * 12, 168, 2, 10, '#3a3a3a'); R(c, x + 61 + j * 12, 166, 8, 2, '#c84a3a'); } }
    for (let k = 0; k * 300 + 150 < w; k++) { const x = 150 + k * 300; R(c, x + 10, Y + 39, 1, 8, '#3a3a3a'); R(c, x + 40, Y + 39, 1, 8, '#3a3a3a'); R(c, x, Y + 47, 52, 10, '#1a3a6a'); R(c, x, Y + 47, 52, 1, '#3a5a8a'); txt(c, k % 2 ? 'SAIDA >' : '< EMBARQUE', x + 26, Y + 49, '#f2efe6', { s: 1 }); }
    const emp = [['CACAU EXPRESS', '#c84a3a'], ['BAIANINHA', '#e8b030'], ['LITORAL SUL', '#2a6ab8'], ['ROTA DO SOL', '#3a8a5a'], ['AGUIA BRANCA', '#5a5a6a']];
    for (let k = 0; k * 260 + 80 < w; k++) { const x = 60 + k * 260, [n, cor] = emp[k % emp.length]; R(c, x - 2, 96, 84, 70, '#5a5a62'); R(c, x, 98, 80, 12, cor); R(c, x, 98, 80, 1, sh(cor, 1.3)); txt(c, n, x + 40, 100, '#ffffff', { s: 1 }); R(c, x, 110, 80, 40, '#2a3a4a'); for (let j = 0; j < 3; j++) { R(c, x + 4 + j * 26, 114, 22, 30, '#4a6a8a'); R(c, x + 5 + j * 26, 115, 4, 28, 'rgba(255,255,255,.25)'); } R(c, x - 4, 150, 88, 6, '#8a8478'); R(c, x - 4, 150, 88, 1, '#c8c0b0'); R(c, x, 156, 80, 12, '#6a6a72'); }
    for (let k = 0; k * 520 + 230 < w; k++) { const x = 230 + k * 520; R(c, x, 100, 30, 18, '#141416'); for (let j = 0; j < 4; j++) { R(c, x + 2, 102 + j * 4, 16, 2, '#ffb030'); R(c, x + 20, 102 + j * 4, 8, 2, '#4ae86a'); } }
    // pilares e as baias numeradas
    for (let x = 30, n = 1; x < w; x += 140, n++) { R(c, x, Y + 21, 8, 212 - Y - 21, conc); R(c, x, Y + 21, 2, 212 - Y - 21, '#e8e2d6'); R(c, x + 6, Y + 21, 2, 212 - Y - 21, '#8a8478'); R(c, x - 6, 120, 20, 14, '#1a3a6a'); txt(c, String(n), x + 4, 123, '#f2efe6', { s: 1 }); for (let j = 0; j < 8; j++) R(c, x, 204 + j, 8, 1, `rgba(0,0,0,${(.1 + j * .03).toFixed(3)})`); }
    for (let x = 90; x < w; x += 210) banco(c, x, 212, '#5a6a7a'); for (let x = 150; x < w; x += 330) lixeira(c, x, 212, '#e8b030'); }
  function rodo(id) { const ilh = id === 65;
    const d = (c, s, t, camL) => { HK.sky(c, s, t, camL, {}); if (ilh) gaivotas(c, t, camL, 3, 65, 30, 50);
      por(c, camada('fundo', larg(.12), LH, (g, w) => rodoFundo(g, w, ilh)), camL, .12);
      if (ilh) cada(camL, 160, 40, 60, (sx, i) => coqueiro(c, sx, 82, .9, t, i + 65), .3);
      por(c, camada('meio', W(), LH, (g, w) => rodoMeio(g, w, ilh)), camL, 1);
      // relógio grande
      { const sx = 700 - camL; if (visivel(sx, 30)) { disco(c, sx, 44, 12, '#2a2a2e'); disco(c, sx, 44, 11, '#f2efe6'); const h = s?.h ?? 12, am = (h % 12) / 12 * TAU, mm = (h % 1) * TAU; linha(c, sx, 44, sx + Math.round(Math.sin(am) * 6), 44 - Math.round(Math.cos(am) * 6), '#1a1a1a'); linha(c, sx, 44, sx + Math.round(Math.sin(mm) * 9), 44 - Math.round(Math.cos(mm) * 9), '#c84a3a'); R(c, sx - 1, 56, 2, 4, '#2a2a2e'); } }
      por(c, camada('chao', W(), LH, (g, w) => { chao(g, 'cimento', id, { cor: '#9a968c' }); R(g, 0, 214, w, 3, '#e8c020'); for (let x = 0; x < w; x += 6) R(g, x, 214, 3, 3, '#2a2a2a'); R(g, 0, 236, w, 34, '#3e3e44'); ruido(g, 0, 236, w, 34, ['#34343a', '#48484e'], .2, id); for (let x = 20; x < w; x += 46) R(g, x, 252, 22, 2, '#d8d8d0'); }), camL, 1);
      // ônibus encostando na baia, abrindo a porta e saindo (atrás do herói, na pista do fundo)
      for (let k = 0; k < 2; k++) { const per = 40, q = ((t + k * 20) % per) / per, para = 300 + k * 900, x = q < .3 ? para - 500 + q / .3 * 500 : q < .65 ? para : para + (q - .65) / .35 * 900; const sx = x - camL; if (visivel(sx, 110)) onibus(c, sx, 212, pick(ilh ? ['#2a7a4a', '#e8b030'] : ['#c84a3a', '#2a6ab8'], k), pick(['ITABUNA', 'ILHEUS', 'SALVADOR', 'OLIVENCA'], k + (ilh ? 2 : 0)), 1); }
      // gente com mala, vendedor de café, cachorro da rodoviária dormindo
      cada(camL, 64, 20, 20, (sx, i) => { if (hash(i * 3 + id) < .5) return; const parado = hash(i * 7) > .5, anda = parado ? 0 : ((t * 12 * (i % 2 ? 1 : -1)) % 64 + 64) % 64 - 32; figurante(c, sx + anda, 214, parado ? t : t * 3, i + id * 10); if (hash(i * 11) > .5) { R(c, sx + anda + 5, 206, 6, 8, pick(['#2a4a6a', '#8a2a2a', '#4a6a3a'], i)); R(c, sx + anda + 7, 204, 2, 2, '#3a3a3a'); } });
      { const sx = 520 - camL; if (visivel(sx, 30)) { figurante(c, sx, 214, t, 5, { roupas: ['#f2efe6'] }); R(c, sx + 6, 200, 10, 12, '#c8c0b0'); R(c, sx + 7, 198, 3, 3, '#8a8a90'); R(c, sx + 11, 198, 3, 3, '#c84a3a'); fumaca(c, sx + 9, 196, t, 3, 8, '#e8e2d8', .35); } }
      { const sx = 980 - camL; if (visivel(sx, 20)) { cachorro(c, sx, 214, 0, 2, '#b88a58'); if (Math.floor(t * .5) % 2) txt(c, 'z', sx + 6, 200 - (t * 4 % 6), '#f2efe6', { s: 1 }); } } };
    const luz = (g, s, t, camL) => { cada(camL, 260, 60, 100, (sx) => { brilho(g, sx + 40, 104, 40, '255,240,220', .4); brilho(g, sx + 40, 130, 50, '200,220,255', .25); }); cada(camL, 520, 230, 40, (sx) => brilho(g, sx + 15, 109, 24, '255,180,60', .35)); };
    return { draw: d, lights: luz, luzFixa: false, fora: true, rua: true, firma: { outdoorY: [8, 8], outdoors: false }, lamp: { tipo: 'tubo', passo: 140, ini: 100, y: 82, interno: 1, semPoste: false }, interact: [['lever', ilh ? 2000 : 1300, 'luzes']] };
  }
  HD[64] = rodo(64); HD[65] = rodo(65);

  /* ---------- baía do Pontal vista da cidade (66, 67) ---------- */
  function pontalLonge(c, w, hor, o = {}) { marFundo(c, w, hor, o.ate || 200, MAR.baia, 66);
    morroCasas(c, w, hor + 2, o.alt || 34, { mato: '#6a8a70', casas: ['#e8e2d2', '#d8b8a0', '#c8d0d8', '#e8d0a8', '#f2efe6'] }, 9);
    skyline(c, Math.round(w * .45), hor + 2, { predios: ['#e2dcd0', '#d0d8de', '#e8d8c0', '#c8d0c8'] }, 12, { min: 8, var: 22 }); }
  function ponteEstaiada(c, x, deck, topo, larg2, cor = '#eeeeea') { // mastro com estais em leque
    R(c, x - 3, topo, 7, deck - topo, cor); R(c, x - 3, topo, 2, deck - topo, '#ffffff'); R(c, x + 2, topo, 2, deck - topo, sh(cor, .75)); R(c, x - 5, topo - 4, 11, 5, cor);
    for (let k = 1; k <= 14; k++) { const ax = Math.round(larg2 * k / 14); linha(c, x, topo + 4 + k * 2, x - ax, deck, 'rgba(235,235,230,.85)'); linha(c, x, topo + 4 + k * 2, x + ax, deck, 'rgba(235,235,230,.85)'); }
    R(c, x - larg2 - 20, deck, larg2 * 2 + 40, 4, cor); R(c, x - larg2 - 20, deck + 4, larg2 * 2 + 40, 1, sh(cor, .6)); for (let px2 = x - larg2; px2 < x + larg2; px2 += 60) R(c, px2, deck + 4, 4, 30, sh(cor, .82)); }

  /* =====================================================================================
     66 · PRAIA DO CRISTO (11h30): a baía calma do Pontal, a cidade e o morro do outro lado, a ponte estaiada,
     o Cristo de braços abertos em cima das pedras, o píer do Netinho com vara e balde, barquinhos, areia.
     ===================================================================================== */
  const P66 = { CRISTO: 1100, PIER: 560 };
  function cristo(c, x, base) { const F = '#f2f0ea', Fs = '#c8c4b8', Fl = '#ffffff';
    pedra(c, x - 34, base, 50, 22, '#8a8478', 1); pedra(c, x + 30, base, 44, 18, '#7a766c', 2); pedra(c, x - 2, base - 8, 64, 28, '#9a948a', 3); pedra(c, x + 46, base, 20, 9, '#7a766c', 4);
    R(c, x - 16, base - 70, 32, 34, '#d8d4c8'); R(c, x - 16, base - 70, 32, 2, Fl); R(c, x + 12, base - 70, 4, 34, Fs); R(c, x - 20, base - 40, 40, 4, '#c8c4b8'); R(c, x - 18, base - 72, 36, 3, Fl); txt(c, 'CRISTO', x, base - 60, '#8a8478', { s: 1 }); R(c, x - 6, base - 52, 12, 8, '#b8b4a8');
    for (let j = 0; j < 56; j++) { const hw = 6 + Math.round(j * .12), y = base - 128 + j; R(c, x - hw, y, hw * 2, 1, F); R(c, x - hw, y, 2, 1, Fl); R(c, x + hw - 3, y, 3, 1, Fs); } // túnica alargando pra baixo
    for (let k = 0; k < 4; k++) linha(c, x - 3 + k * 2, base - 118, x - 6 + k * 4, base - 73, Fs); R(c, x - 6, base - 104, 12, 2, Fs); // dobras e cordão
    for (let i = 0; i < 44; i++) { const dy = Math.round(i * .18); R(c, x - 6 - i, base - 126 + dy, 1, 7 - Math.round(i * .06), F); R(c, x - 6 - i, base - 126 + dy, 1, 1, Fl); R(c, x + 6 + i, base - 126 + dy, 1, 7 - Math.round(i * .06), F); R(c, x + 6 + i, base - 120 + dy - Math.round(i * .06), 1, 1, Fs); } // braços abertos, mangas caindo
    R(c, x - 53, base - 119, 4, 5, F); R(c, x + 49, base - 119, 4, 5, Fs); // mãos
    R(c, x - 4, base - 139, 8, 11, F); R(c, x - 4, base - 139, 2, 11, Fl); R(c, x + 2, base - 139, 2, 11, Fs); R(c, x - 5, base - 141, 10, 4, Fs); R(c, x - 5, base - 137, 1, 8, Fs); R(c, x + 4, base - 137, 1, 8, Fs); R(c, x - 2, base - 131, 4, 3, Fs); // cabeça, cabelo e barba
    for (let k = 0; k < 9; k++) R(c, x - 8 + k * 2, base - 145 + (k % 2), 1, 2, '#e8c860'); for (let k = 0; k < 3; k++) X.refletor(c, x - 20 + k * 20, base - 40); }
  function pier(c, x, base, w) { R(c, x, base - 14, w, 4, '#8a6440'); R(c, x, base - 14, w, 1, '#b08a5a'); for (let i = 0; i < w; i += 6) R(c, x + i, base - 14, 1, 4, '#5a3e26'); for (let i = 4; i < w; i += 24) { R(c, x + i, base - 10, 4, 22, '#5a3e26'); R(c, x + i, base - 10, 1, 22, '#7a5a3a'); R(c, x + i - 1, base + 8, 6, 2, 'rgba(255,255,255,.4)'); } R(c, x, base - 22, 2, 8, '#6a4a2a'); for (let i = 0; i < w; i += 30) R(c, x + i, base - 20, 2, 6, '#6a4a2a'); R(c, x, base - 20, w, 1, '#6a4a2a'); }
  function d66(c, s, t, camL) { HK.sky(c, s, t, camL, {});
    por(c, camada('longe', larg(.06), LH, (g, w) => { pontalLonge(g, w, 110, { ate: 176, alt: 36 }); if (false) for (const d of [-1, 1]) { const ex = px + d * 90; for (let j = 0; j < 12; j++) { const ww = 26 + j * 3; R(g, d < 0 ? ex - ww : ex, 112 + j, ww, 1, j < 2 ? '#8aaa80' : j % 3 ? '#6a8a70' : '#5a7a62'); } R(g, d < 0 ? ex - 30 : ex, 118, 30, 6, '#b8b0a0'); for (let k = 0; k < 4; k++) { const hx = ex + d * (8 + k * 7); R(g, hx, 108 - (k % 2) * 2, 5, 4 + (k % 2) * 2, pick(['#e8e2d2', '#d8b8a0', '#c8d0d8'], k)); R(g, hx, 107 - (k % 2) * 2, 5, 1, '#a84a2a'); } } }), camL, .06);
    marVivo(c, s, t, camL, 111, 176, MAR.baia, { k: .1 }); gaivotas(c, t, camL, 6, 66, 40, 100);
    for (let i = 0; i < 5; i++) { const wx = 200 + i * 380 + Math.sin(t * .06 + i) * 24, sx = wx - camL * .2; if (visivel(sx, 30)) barco(c, sx, 132 + (i % 3) * 12, 16 + (i % 2) * 8, pick(['#f2efe6', '#3a8ac8', '#e8b030', '#c84a3a'], i), t, i, { cabine: i % 2 === 1 }); }
    por(c, camada('areia', larg(.5), LH, (g, w) => { for (let y = 172; y < 214; y++) R(g, 0, y, w, 1, mix('#d8c088', '#e8d4a0', (y - 172) / 42)); ruido(g, 0, 172, w, 42, ['#c8b078', '#f0e0b0', '#d0b880'], .22, 66); for (let i = 0; i < w / 90; i++) { const x = hash(i * 3) * w; pedra(g, x, 178 + hash(i) * 6, 14 + hash(i * 5) * 14, 6 + hash(i * 7) * 6, '#6a6a62', i); } pier(g, P66.PIER * .5 + 200, 178, 130); }), camL, .5);
    arrebentacao(c, t, camL, 174, .5, '#f2fbff', 'rgba(80,60,40,.12)');
    { const sx = P66.PIER * .5 + 200 + 120 - camL * .5; if (visivel(sx, 40)) { figurante(c, sx, 164, t, 3, { roupas: ['#e8b030'] }); const ph = Math.sin(t * .7) * 3; linha(c, sx + 4, 146, sx + 30, 136 + ph, '#5a4a3a'); linha(c, sx + 30, 136 + ph, sx + 34, 190, 'rgba(240,240,240,.55)'); R(c, sx + 33, 186 + Math.round(Math.sin(t * 2) * 1), 3, 2, '#e84a3a'); R(c, sx - 10, 158, 7, 6, '#3a8ac8'); } }
    por(c, camada('meio', W(), LH, (g, w) => { R(g, 0, 200, w, 12, '#c8c0b0'); R(g, 0, 200, w, 2, '#e8e2d6'); for (let x = 0; x < w; x += 16) R(g, x, 202, 1, 10, '#a8a094'); X.ruido(g, 0, 202, w, 10, ['#b8b0a2', '#d8d2c6'], .1, 3); cristo(g, P66.CRISTO, 206);
      for (let i = 0; i < w / 160; i++) { const x = 80 + i * 160 + hash(i) * 40; if (Math.abs(x - P66.CRISTO) < 90) continue; if (i % 2) banco(g, x, 212); else { guardaSol(g, x, 212, null, i + 3); cadeiraPraia(g, x + 6, 212); } } }), camL, 1);
    cada(camL, 300, 120, 70, (sx, i, wx) => { if (Math.abs(wx - P66.CRISTO) < 120) return; arvore(c, sx, 212, 1, 1, t, wx); });
    por(c, camada('chao', W(), LH, (g) => chao(g, 'areia', 66, { cor: '#e6cc92' })), camL, 1);
    cada(camL, 110, 40, 20, (sx, i) => { if (hash(i * 9) < .55) return; const anda = Math.sin(t * .3 + i) * 16; figurante(c, sx + anda, 214, t * 2, i + 660, { roupas: ['#e84a3a', '#2a7ac8', '#f2c030', '#e8e2d2', '#e84aa8'] }); });
    // turista tirando foto do Cristo (o mascote aparece no fundo da foto: a pista do capítulo)
    { const sx = P66.CRISTO - 70 - camL; if (visivel(sx, 30)) { figurante(c, sx, 214, t, 12, { roupas: ['#f2efe6'] }); R(c, sx + 4, 197, 5, 4, '#2a2a2e'); if (Math.floor(t * .8) % 6 === 0) { R(c, sx + 5, 196, 3, 2, '#ffffff'); X.brilho(c, sx + 6, 197, 8, '255,255,255', .5); } } }
    for (let i = 0; i < 3; i++) { const sx = 300 + i * 900 + Math.sin(t * .4 + i) * 30 - camL; if (visivel(sx, 10)) caranguejo(c, sx, 236 + i * 8, t, i); }
  }
  HD[66] = { draw: d66, lights: (g, s, t, camL) => { const ni = noiteK(s); const sx = P66.CRISTO - camL; if (visivel(sx, 120)) { brilho(g, sx, 120, 60, '255,240,220', .25 * ni); for (let k = 0; k < 3; k++) brilho(g, sx - 20 + k * 20, 140, 22, '255,230,190', .4 * ni); } },
    fora: true, agua: [110, 176], poeira: '#d8c090', calor: .5, firma: { evita: [[P66.CRISTO - 70, P66.CRISTO + 70]] }, lamp: { tipo: 'orla', passo: 180, ini: 90, y: 160 },
    interact: [['puddle', 1800, 70]], frente: (c, t, camL) => cada(camL, 240, 60, 40, (sx, i) => { if (i % 2) pedra(c, sx, 272, 30, 10, '#6a6a62', i); else for (let k = 0; k < 8; k++) { const sw = Math.round(Math.sin(t * 1.4 + k + i) * 1.5); linha(c, sx + k * 3, 270, sx + k * 3 + sw + (k % 2 ? 2 : -2), 260 - hash(i + k) * 6, k % 2 ? '#7a9a3a' : '#5a8a2a'); } }, 1.25) };

  /* =====================================================================================
     67 · PONTE JORGE AMADO (13h30): em cima da ponte estaiada. O mastro branco com os estais em leque,
     o guarda-corpo, a baía lá embaixo com a cidade de um lado e o Pontal do outro, carros passando.
     ===================================================================================== */
  const P67 = { TORRE: 1300 };
  function meio67(c, w) { // mastro e estais (camada k 1), guarda-corpo de trás e as faixas da pista de trás
    const x = P67.TORRE; R(c, x - 8, -10, 16, 222, '#eeeeea'); R(c, x - 8, -10, 4, 222, '#ffffff'); R(c, x + 4, -10, 4, 222, '#c8c8c0'); for (let y = 0; y < 200; y += 24) R(c, x - 8, y, 16, 1, '#d8d8d0'); for (let y = 40; y < 200; y += 40) { R(c, x + 8, y - 1, 3, 3, '#3a3a40'); R(c, x + 9, y, 1, 1, '#ff5a3a'); } R(c, x - 12, 194, 24, 18, '#d8d8d0'); R(c, x - 12, 194, 24, 2, '#ffffff');
    for (let k = 1; k <= 9; k++) { const ax = Math.round(90 + 520 * k / 9); for (const d of [-1, 1]) { linha(c, x + d * 2, 150 - k * 14, x + d * ax, 186, 'rgba(236,236,230,.85)'); R(c, x + d * ax - 1, 184, 3, 3, '#c8c8c0'); } }
    R(c, 0, 186, w, 4, '#e8e8e2'); R(c, 0, 186, w, 1, '#ffffff'); for (let px2 = 0; px2 < w; px2 += 6) R(c, px2, 190, 2, 12, '#9aa0a8'); R(c, 0, 196, w, 2, '#b8bec6'); R(c, 0, 202, w, 10, '#d8d8d2'); R(c, 0, 202, w, 1, '#f2f2ee'); for (let px2 = 0; px2 < w; px2 += 40) R(c, px2, 202, 1, 10, '#a8a8a0'); }
  function d67(c, s, t, camL) { HK.sky(c, s, t, camL, {});
    por(c, camada('longe', larg(.05), LH, (g, w) => { pontalLonge(g, w, 96, { ate: 190, alt: 30 }); skyline(g, w, 98, { predios: ['#e2dcd0', '#d0d8de', '#e8d8c0'] }, 21, { min: 10, var: 30 }); }), camL, .05);
    marVivo(c, s, t, camL, 97, 190, MAR.baia, { k: .08 }); gaivotas(c, t, camL, 8, 67, 30, 150);
    for (let i = 0; i < 6; i++) { const wx = 100 + i * 320 + (t * (3 + i)) % 300, sx = wx - camL * .14; if (visivel(sx, 30)) barco(c, sx, 130 + (i % 3) * 18, 12 + (i % 2) * 8, pick(['#f2efe6', '#3a8ac8', '#e8b030', '#c84a3a'], i), t, i, { vela: i % 3 === 0, cabine: i % 3 === 1 }); }
    por(c, camada('meio', W(), LH, (g, w) => meio67(g, w)), camL, 1);
    // carros na pista de trás (atrás do herói), nos dois sentidos, e uma moto do bonde de vez em quando
    for (let k = 0; k < 5; k++) { const dir = k % 2 ? -1 : 1, vel = 90 + k * 22, per = W() + 600; let wx = ((t * vel * dir + k * 523) % per + per) % per - 300; const sx = wx - camL; if (visivel(sx, 50)) carro(c, sx, 212, pick(['#3a6ab8', '#c84a3a', '#e8e2d2', '#3a8a5a', '#2a2a2e', '#e8b030'], k), dir); }
    por(c, camada('chao', W(), LH, (g, w) => { chao(g, 'asfalto', 67, { calcada: '#c8c4bc' }); for (let x = 0; x < w; x += 80) { R(g, x, 212, 2, 12, '#8a8680'); } }), camL, 1);
    cada(camL, 160, 40, 20, (sx, i) => { if (hash(i * 3) < .6) return; const dir = i % 2 ? 1 : -1, anda = ((t * 10 * dir) % 160 + 160) % 160 - 80; figurante(c, sx + anda, 222, t * 3, i + 670); });
  }
  HD[67] = { draw: d67, lights: (g, s, t, camL) => { const sx = P67.TORRE - camL; if (visivel(sx, 100)) for (let y = 40; y < 200; y += 40) brilho(g, sx + 9, y, 10, '255,60,40', Math.floor(t * 2) % 2 ? .5 : .08); },
    fora: true, rua: true, agua: [96, 190], firma: { evita: [[P67.TORRE - 120, P67.TORRE + 80]], outdoorY: [110, 116] }, lamp: { tipo: 'orla', passo: 150, ini: 75, y: 150 }, interact: [['puddle', 2600, 70]],
    frente: (c, t, camL) => { R(c, 0, 262, LW, 8, '#d8d8d2'); R(c, 0, 262, LW, 1, '#f2f2ee'); cada(camL, 40, 0, 10, (sx) => R(c, sx, 262, 1, 8, '#a8a8a0'), 1.25); } };

  window.IlheusHDa = { pombos, teatro, igrejaSJ, fabricaCoronel, bondinho, barcaca, casaGrande, catedral, balaustrada, quiosque };
})();
