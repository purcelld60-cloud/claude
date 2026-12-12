/* Capítulo 3 · Ilhéus · cenários HD (parte C): 76 Lagoa Encantada · 77 Rio Cachoeira · 78 Manguezal · 79 Cabruca à noite ·
   80 Vila de Pescadores · 81 Aeroporto · 82 Cassino clandestino.
   Arte 482x270 (2x), chão em 212-220. Ver ilheus/hd-kit.js e ilheus/hd-vida.js. */
(() => {
  'use strict';
  const X = window.IlheusHDKit; if (!X || window.IlheusHDc) return;
  const { LW, LH, R, hash, mix, sh, cl, pick, disco, oval, linha, fio, ruido, brilho, fumaca, poeiraAr, txt, relevo, figurante, reboco, azulejo, janela, ventilador, lampadaTeto, cartaz, tijolo, cachorro, urubu, vagalumes, borboletas,
    CUR, camada, larg, por, visivel, cada, noiteK, lite, sol, MAR, marFundo, marVivo, arrebentacao, ilha, morroCasas, skyline, janelasNoite, telhado, casinha, predio, coqueiro, arvoreMata, cacaueiro, pedra,
    gaivotas, garca, caranguejo, barco, guardaSol, barraca, bandeirinhas, poste, lixeira, banco, carro, chao, paredeInterna, quadro, prateleiraGarrafas, HK } = X;
  const HD = window.IlheusHD, B = window.IlheusHDb || {};
  const W = () => CUR.W;
  const Q = (t, f) => Math.floor(t * f);
  const mar = (c, s, t, camL, y0, y1, P, o = {}) => { const k = o.k ?? .1; por(c, camada('mar' + y0 + '-' + y1, larg(k), LH, (g, w) => marFundo(g, w, y0, y1, P, CUR.id || 0)), camL, k); marVivo(c, s, t, camL, y0, y1, P, o); };
  const oc = (c, x, base, w, a = .32) => { for (let j = 0; j < 4; j++) R(c, x - 1, base - 4 + j, w + 2, 1, `rgba(0,0,0,${(a * j / 4).toFixed(3)})`); };
  const MATA = { luz: '#5a8a4a', meio: '#3e6e3a', sombra: '#2a4e2a', crista: '#7aaa5a' };
  // mata fechada em camada: fileira de copas sobrepostas com troncos aparecendo e sub-bosque até o chão
  function mataCamada(g, w, base, alt, P, sd, o = {}) { relevo(g, w, base, 0, (x) => alt + Math.sin(x * .02 + sd) * 8 + Math.sin(x * .07 + sd) * 4, P);
    for (let i = 0; i < w / (o.passo || 26); i++) { const x = i * (o.passo || 26) + hash(i * 3 + sd) * 14, h = (o.h || 60) + hash(i * 5 + sd) * (o.var || 40); arvoreMata(g, x, base, h, i + sd, o.cores ? { copa: o.cores } : {}); }
    if (o.ate) { R(g, 0, base, w, o.ate - base, o.chao || P.sombra); ruido(g, 0, base, w, o.ate - base, [P.meio, sh(P.sombra, .8)], .25, sd); for (let i = 0; i < w / 6; i++) { const x = hash(i * 1.7 + sd) * w; R(g, x, base - 4 - hash(i) * 6, 2, 8 + hash(i) * 6, pick([P.meio, P.luz, P.sombra], i)); } } }
  function samambaia(c, x, base, s, t, sd, cor = '#3a7a3a') { for (let k = 0; k < 6; k++) { const a = -2.7 + k * .35 + Math.sin(t * 1.2 + sd + k) * .04; for (let j = 0; j < 10 * s; j++) { const px2 = x + Math.cos(a) * j * 1.6, py = base - Math.abs(Math.sin(a)) * j * 1.5 + j * j * .02; R(c, px2, py, 2, 1, j % 3 ? cor : sh(cor, 1.25)); if (j % 2) R(c, px2, py - 2, 1, 2, sh(cor, .8)); } } }
  function canoa(c, x, y, w, cor, t, sd, gente = true) { const bal = Math.round(Math.sin(t * 1.2 + sd)); y += bal; for (let j = 0; j < 5; j++) R(c, x + j * 2, y + j, w - j * 4, 1, j === 0 ? sh(cor, 1.3) : j > 2 ? sh(cor, .6) : cor); R(c, x + 2, y + 1, w - 4, 1, sh(cor, .5)); R(c, x - 2, y + 6, w + 4, 1, 'rgba(255,255,255,.3)');
    if (gente) { figurante(c, x + w * .6, y + 1, 0, sd + 3, { esc: .8 }); const r = Math.sin(t * 1.5 + sd); linha(c, x + w * .6 + 3, y - 10, x + w * .6 + 10 + r * 4, y + 6, '#6a4a2a'); } }

  /* =====================================================================================
     76 · LAGOA ENCANTADA (6h24, amanhecer com neblina): a lagoa no meio da mata atlântica, a cachoeira caindo de um paredão
     de pedra (CACHU) com spray e arco-íris, garças, canoa de pescador, vitórias-régias, samambaias e borboletas.
     ===================================================================================== */
  const L76 = { CACHU: 1700 };
  function d76(c, s, t, camL) { HK.sky(c, s, t, camL, {});
    por(c, camada('serra', larg(.05), LH, (g, w) => { relevo(g, w, 130, 0, (x) => 50 + Math.sin(x * .006) * 18 + Math.sin(x * .021) * 8, { luz: '#6a8a7a', meio: '#5a7a6a', sombra: '#4a6a5e', crista: '#8aaa9a' }); }), camL, .05);
    por(c, camada('mataLonge', larg(.15), LH, (g, w) => mataCamada(g, w, 150, 26, { luz: '#5a8a6a', meio: '#4a7a5a', sombra: '#3a6a4e', crista: '#7aaa7a' }, 76, { passo: 30, h: 36, var: 20, cores: ['#2e5a3e', '#3e6e4a', '#5a8a5e', '#7aa874'] })), camL, .15);
    // neblina da manhã entre as camadas
    { const nb = cl(1 - Math.abs((s?.h ?? 7) - 6.5) / 4); if (nb > 0) for (let j = 0; j < 14; j++) { const y = 136 + j * 2, ox = Math.round(Math.sin(t * .1 + j) * 30); c.fillStyle = `rgba(236,240,236,${(.1 * nb * (1 - j / 14)).toFixed(3)})`; c.fillRect(ox - 40, y, LW + 80, 2); } }
    mar(c, s, t, camL, 150, 202, MAR.lagoa, { k: .3 });
    // paredão e cachoeira (k .3)
    por(c, camada('paredao', larg(.3), LH, (g, w) => { const cx = Math.round(L76.CACHU * .3 + 60); for (let j = 0; j < 110; j++) { const ww = 60 + Math.round(Math.sin(j * .07) * 5 + Math.sin(j * .23) * 2 + j * .25); R(g, cx - ww, 50 + j, ww * 2, 1, j % 6 ? '#6a6a62' : '#5a5a52'); R(g, cx - ww, 50 + j, 8, 1, '#8a8a80'); R(g, cx + ww - 10, 50 + j, 10, 1, '#4a4a44'); } ruido(g, cx - 80, 50, 160, 110, ['#5a5a52', '#7a7a70', '#4a6a3a'], .12, 76); for (let i = 0; i < 30; i++) { const x = cx - 70 + hash(i) * 140, y = 50 + hash(i * 3) * 100; oval(g, x, y, 5, 3, pick(['#3a6a3a', '#4a7a42'], i)); } arvoreMata(g, cx - 60, 52, 50, 3); arvoreMata(g, cx + 56, 52, 44, 4); }), camL, .3);
    { const cx = Math.round(L76.CACHU * .3 + 60) - Math.round(camL * .3); if (visivel(cx, 80)) { for (let j = 0; j < 102; j += 2) { const ww = 18 + Math.round(j * .06); for (let i = -ww; i < ww; i += 2) { const f = (Q(t, 14) + j + i) % 7; R(c, cx + i, 56 + j, 2, 2, f < 2 ? '#ffffff' : f < 4 ? '#d8eef0' : '#a8d0d8'); } } for (let k = 0; k < 18; k++) { const u = ((t * .8 + k * .13) % 1), px2 = cx - 26 + hash(k) * 52, py = 156 - u * 18; R(c, px2, py, 2, 2, `rgba(255,255,255,${(.7 * (1 - u)).toFixed(2)})`); } R(c, cx - 30, 154, 60, 4, '#f2fbff'); for (let i = -30; i < 30; i += 3) R(c, cx + i, 158 + (Q(t, 6) + i) % 3, 2, 1, '#d8eef0');
      const so = sol(s); if (so.alt > .05 && !s?.night) { c.save(); c.globalCompositeOperation = 'lighter'; const cores = ['255,80,80', '255,180,60', '255,255,90', '90,255,120', '90,160,255', '160,90,255']; for (let k = 0; k < 6; k++) for (let a = 0; a < 40; a++) { const ang = Math.PI + a / 40 * Math.PI, r = 40 + k * 2; R(c, cx + Math.cos(ang) * r, 150 + Math.sin(ang) * r * .7, 2, 2, `rgba(${cores[k]},.09)`); } c.restore(); } } }
    // vitórias-régias, garças e a canoa
    for (let i = 0; i < 14; i++) { const sx = 40 + i * 170 + hash(i) * 60 - camL * .7; if (!visivel(sx, 20)) continue; const y = 186 + hash(i * 3) * 12; oval(c, sx, y, 7, 2, '#3a7a3a'); R(c, sx - 6, y - 1, 5, 1, '#5aa04a'); R(c, sx, y, 1, 2, '#2a5a2a'); if (i % 3 === 0) { R(c, sx + 2, y - 3, 3, 2, '#f2a0c0'); R(c, sx + 3, y - 4, 1, 1, '#ffffff'); } }
    for (let k = 0; k < 3; k++) { const sx = 300 + k * 600 - camL * .7; if (visivel(sx, 20)) garca(c, sx, 194, t, k); }
    { const sx = 800 + Math.sin(t * .05) * 80 - camL * .5; if (visivel(sx, 40)) canoa(c, sx, 176, 30, '#8a5a3a', t, 76); }
    por(c, camada('margem', W(), LH, (g, w) => { for (let i = 0; i < w / 50; i++) { const x = hash(i * 7.3) * w; pedra(g, x, 212, 20 + hash(i) * 30, 8 + hash(i * 3) * 10, '#7a7a70', i); } for (let x = 0; x < w; x += 2) R(g, x, 204 + Math.round(Math.sin(x * .05) * 2), 2, 10, x % 6 ? '#4a7a3a' : '#3a6a2e'); }), camL, 1);
    por(c, camada('chao', W(), LH, (g, w) => chao(g, 'grama', 76, {})), camL, 1);
    for (let i = 0; i < 12; i++) { const sx = 100 + i * 220 + hash(i * 5) * 80 - camL; if (visivel(sx, 40)) samambaia(c, sx, 214, 1.2, t, i); }
  }
  HD[76] = { draw: d76, lights: () => {}, fora: true, mato: true, prado: 'verde', folhas: true, agua: [150, 202], poeira: '#6a7a5a', lamp: { tipo: 'lampiao', passo: 500, ini: 250, y: 186 },
    interact: [['grass', 3800, 220], ['puddle', 4400, 70], ['lever', 4600, 'luzes']],
    frente: (c, t, camL) => cada(camL, 150, 30, 40, (sx, i) => { if (hash(i) > .6) return; samambaia(c, sx, 274, 2, t, i, '#1e4a22'); }, 1.25) };

  /* =====================================================================================
     77 · RIO CACHOEIRA (15h): o rio largo e barrento, a ponte velha de ferro (PONTE) com treliça, palafitas na outra margem,
     canoas, lavadeiras batendo roupa na pedra com varal colorido, meninos pulando no rio, urubus.
     ===================================================================================== */
  const R77 = { PONTE: 1200 };
  function ponteFerro(c, x, base, w) { const cor = '#5a4a3a', l = '#7a6a54'; R(c, x, base - 6, w, 6, cor); R(c, x, base - 6, w, 1, l); for (let i = 0; i <= w; i += 24) { linha(c, x + i, base - 6, x + i + 12, base - 34, cor); linha(c, x + i + 24, base - 6, x + i + 12, base - 34, cor); } R(c, x, base - 36, w, 3, cor); R(c, x, base - 36, w, 1, l); for (let i = 40; i < w; i += 120) { R(c, x + i, base - 6, 8, 60, '#6a6a62'); R(c, x + i, base - 6, 2, 60, '#8a8a80'); for (let k = 0; k < 6; k++) R(c, x + i, base + 4 + k * 8, 8, 1, '#4a4a44'); } for (let i = 0; i < 4; i++) R(c, x + hash(i) * w, base - 30 + hash(i * 3) * 20, 6, 3, 'rgba(160,80,30,.5)'); }
  function palafita(c, x, base, w, h, cor, sd) { for (let k = 0; k < w; k += 10) { R(c, x + k, base - 4, 2, 24, '#4a3a2a'); R(c, x + k, base + 14, 2, 6, '#3a2a1a'); } R(c, x - 4, base - 6, w + 8, 3, '#7a5a3a'); casinha(c, x, base - 6, w, h, cor, sd, { telha: pick(['#8a8a90', '#a8482a', '#7a7a70'], sd) }); }
  function d77(c, s, t, camL) { HK.sky(c, s, t, camL, {});
    por(c, camada('longe', larg(.06), LH, (g, w) => { morroCasas(g, w, 128, 50, { mato: '#7a9a6a', casas: ['#e8d8c0', '#f2c8a0', '#d8e0e8', '#c8d8a8'], pe: 10 }, 77); skyline(g, w, 128, { predios: ['#d8dce0', '#e8e0d0'] }, 77, { min: 8, var: 18 }); }), camL, .06);
    por(c, camada('palafitas', larg(.25), LH, (g, w) => { for (let x = 0; x < w; x += 2) R(g, x, 138 + Math.round(Math.sin(x * .03) * 2), 2, 8, '#6a7a42'); for (let i = 0, x = 10; x < w; i++) { const pw = 30 + Math.floor(hash(i * 3) * 20); palafita(g, x, 138, pw, 22 + hash(i) * 8, pick(['#e86a5a', '#4aa8c8', '#f2c94c', '#7ac87a', '#e88ab8', '#f2efe6'], i), i + 77); x += pw + 10 + Math.floor(hash(i) * 30); } }), camL, .25);
    mar(c, s, t, camL, 146, 204, MAR.rio, { k: .4 });
    por(c, camada('ponte', larg(.55), LH, (g, w) => ponteFerro(g, R77.PONTE * .55 - 300, 150, 700)), camL, .55);
    // carro e gente atravessando a ponte velha
    { const base = R77.PONTE * .55 - 300, sx = base + ((t * 20) % 700) - camL * .55; if (visivel(sx, 30)) carro(c, sx, 144, '#e8b030', 1, { w: 22 }); const p2 = base + 700 - ((t * 8) % 700) - camL * .55; if (visivel(p2, 10)) figurante(c, p2, 144, t * 3, 77, { esc: .7 }); }
    for (let k = 0; k < 4; k++) { const sx = 200 + k * 520 + Math.sin(t * .1 + k) * 40 - camL * .7; if (visivel(sx, 40)) canoa(c, sx, 170 + (k % 2) * 12, 28, pick(['#8a5a3a', '#3a6a8a', '#c84a3a'], k), t, k + 7, k % 2 === 0); }
    for (let k = 0; k < 4; k++) { const sx = 150 + k * 700 - camL * .7; if (visivel(sx, 20)) urubu(c, sx, 168, t, k + 3); }
    // menino pulando no rio (salto em arco de degrau) e o splash
    { const per = 5, u = (t % per) / per, sx = 1600 - camL; if (visivel(sx, 40)) { if (u < .4) { const v = u / .4, x = sx + v * 30, y = 196 - Math.sin(v * Math.PI) * 26; figurante(c, x, y, 0, 21, { esc: .8 }); } else if (u < .6) { for (let k = 0; k < 8; k++) R(c, sx + 26 + (k - 4) * 3, 196 - Math.abs(4 - k) * 2 - (u - .4) * 20, 2, 3, '#e8f0e0'); } else figurante(c, sx - 4, 206, t * 2, 21, { esc: .8 }); } }
    por(c, camada('margem', W(), LH, (g, w) => { for (let x = 0; x < w; x++) R(g, x, 202 + Math.round(Math.sin(x * .04) * 2), 1, 12, x % 5 ? '#7a6a4a' : '#6a5a3a'); for (let i = 0; i < w / 120; i++) { const x = 60 + i * 120 + hash(i) * 40; pedra(g, x, 212, 30, 10, '#8a8478', i, { musgo: false }); } }), camL, 1);
    por(c, camada('chao', W(), LH, (g, w) => chao(g, 'lama', 77, {})), camL, 1);
    // lavadeiras batendo roupa e o varal
    cada(camL, 240, 60, 20, (sx, i) => { if (hash(i * 3) < .4) return; const bate = Math.sin(t * 5 + i) > 0; figurante(c, sx, 210, t * 2, i + 770, { roupas: ['#e86a8a', '#f2c94c', '#4aa8c8'] }); R(c, sx + 4, bate ? 196 : 200, 8, 4, pick(['#f2efe6', '#3a6ab8', '#c84a3a'], i)); R(c, sx - 14, 208, 10, 6, '#c8a878'); R(c, sx - 13, 207, 8, 2, '#f2efe6');
      linha(c, sx + 20, 182, sx + 90, 184, '#e8e2d2'); for (let k = 0; k < 6; k++) { const bal = Math.round(Math.sin(t * 2.4 + k + i) * 1.5); R(c, sx + 24 + k * 11 + bal, 183, 7, 9 + (k % 2) * 3, pick(['#c84a3a', '#f2efe6', '#3a6ab8', '#e8c040', '#8a4aa8', '#3a8a5a'], k + i)); } R(c, sx + 20, 182, 1, 32, '#6a4a2a'); R(c, sx + 90, 184, 1, 30, '#6a4a2a'); });
  }
  HD[77] = { draw: d77, lights: () => {},
    fora: true, mato: true, agua: [146, 204], poeira: '#8a7a5a', lamp: { tipo: 'poste', passo: 300, ini: 150, y: 160 },
    interact: [['puddle', 1800, 80], ['lever', 4400, 'luzes']] };

  /* =====================================================================================
     78 · MANGUEZAL (17h48, pôr do sol): mangue-vermelho com raízes em arco, canais de água refletindo o céu laranja,
     lama escura com tocas, guaiamuns azuis saindo das tocas, garças, catador de caranguejo, passarela de madeira.
     ===================================================================================== */
  // mangue-vermelho: tronco torto que sobe de um "joelho" de raízes; raízes-escora saindo do tronco em arco até a lama;
  // galhos tortos com raízes aéreas pendendo; copa larga e baixa, de folha brilhante
  function mangue(c, x, base, h, sd) { const tr = '#5a4232', trl = '#7a5a44', trs = '#3a2a1e', lean = (hash(sd) - .5) * 14, topo = base - h;
    const tronco = (u) => [x + lean * u * u, base - 16 - u * (h - 26)];
    // raízes-escora: arcos do tronco (entre 6 e 22 px de altura) até a lama, para os dois lados
    const nr = 5 + Math.floor(hash(sd * 3) * 3); for (let k = 0; k < nr; k++) { const lado = k % 2 ? 1 : -1, alt = 6 + hash(k + sd) * 16, alcance = 10 + hash(k * 5 + sd) * 18, [ox, oy] = [x + lean * .02, base - 14 - alt * .4];
      for (let j = 0; j <= 14; j++) { const u = j / 14, px2 = ox + lado * alcance * u, py = oy - Math.sin(u * Math.PI * .85) * alt * .8 + u * (base - oy); R(c, px2, py, 2, 2, j % 5 === 0 ? trl : tr); R(c, px2, py + 2, 2, 1, trs); } R(c, ox + lado * alcance - 1, base - 1, 4, 1, trs); }
    // tronco (fica mais fino para cima), casca com nós
    for (let j = 0; j <= h - 16; j++) { const u = j / (h - 16), [tx, ty] = tronco(u), ww = Math.max(2, Math.round(5 - u * 3)); R(c, tx - ww / 2, ty, ww, 1, tr); R(c, tx - ww / 2, ty, 1, 1, trl); R(c, tx + ww / 2 - 1, ty, 1, 1, trs); if (j % 11 === 5) R(c, tx - 1, ty, 2, 1, trs); }
    // galhos tortos e raízes aéreas
    const [cx, cy] = tronco(1); for (let k = 0; k < 4; k++) { const lado = k % 2 ? 1 : -1, len = 12 + hash(k * 7 + sd) * 14, by = cy + 6 + k * 4; for (let j = 0; j < len; j++) R(c, cx + lado * j, by - j * .5 + Math.sin(j * .4 + k) * 1.2, 2, 1, tr);
      const ax = cx + lado * len * .7; if (hash(k + sd * 9) > .35) for (let j = 0; j < base - by - 4; j += 2) R(c, ax + Math.sin(j * .15 + k) * 1.5, by - len * .35 + j, 1, 2, j % 6 ? trs : tr); }
    // copa larga e baixa
    const P = ['#1e4a2a', '#2e5e2e', '#3e7a3a', '#5a9a4a'], rx = h * .42 + 8, ry = h * .2 + 4; for (let i = 0; i < 26; i++) { const a = hash(i * 3.1 + sd) * Math.PI * 2, r = Math.sqrt(hash(i * 7.3 + sd)), bx = cx + Math.cos(a) * rx * r, by2 = cy + Math.sin(a) * ry * r * .8 - 2, br = 4 + hash(i + sd) * 5; oval(c, bx, by2 + 1, br + 1, br * .7 + 1, P[0]); oval(c, bx, by2, br, br * .7, P[1 + (i % 2)]); R(c, bx - br * .4, by2 - br * .5, Math.max(1, br * .6), 1, P[3]); }
    for (let i = 0; i < 18; i++) R(c, cx - rx + hash(i * 9 + sd) * rx * 2, cy - ry * .6 + hash(i * 4 + sd) * ry * 1.2, 1, 1, '#8ac06a'); }
  function d78(c, s, t, camL) { HK.sky(c, s, t, camL, {});
    por(c, camada('longe', larg(.08), LH, (g, w) => mataCamada(g, w, 150, 18, { luz: '#5a7a5a', meio: '#4a6a4e', sombra: '#3a5a42', crista: '#6a8a6a' }, 78, { passo: 22, h: 26, var: 14, cores: ['#2a4a3a', '#3a5e46', '#4e7a52', '#6a9466'] })), camL, .08);
    mar(c, s, t, camL, 150, 206, MAR.lagoa, { k: .3 });
    por(c, camada('meio', larg(.5), LH, (g, w) => { for (let i = 0; i < w / 50; i++) { const x = i * 50 + hash(i) * 24; mangue(g, x, 190, 34 + hash(i * 3) * 20, i + 78); } for (let x = 0; x < w; x++) R(g, x, 188 + Math.round(Math.sin(x * .05) * 2), 1, 4, '#3a2e24'); }), camL, .5);
    for (let k = 0; k < 4; k++) { const sx = 200 + k * 460 - camL * .5; if (visivel(sx, 20)) garca(c, sx, 188, t, k + 7); }
    por(c, camada('perto', W(), LH, (g, w) => { for (let i = 0; i < w / 160; i++) { const x = 40 + i * 160 + hash(i * 5) * 60; mangue(g, x, 212, 60 + hash(i) * 26, i + 90); }
      // passarela de madeira (por trás do herói)
      R(g, 0, 196, w, 4, '#8a6440'); R(g, 0, 196, w, 1, '#b08a5a'); for (let x = 0; x < w; x += 6) R(g, x, 196, 1, 4, '#5a3e26'); for (let x = 10; x < w; x += 40) { R(g, x, 200, 3, 14, '#5a3e26'); R(g, x, 180, 2, 16, '#6a4a2a'); } R(g, 0, 182, w, 2, '#6a4a2a'); }), camL, 1);
    por(c, camada('chao', W(), LH, (g, w) => { chao(g, 'lama', 78, {}); for (let i = 0; i < w / 30; i++) { const x = hash(i * 3.1) * w, y = 222 + hash(i * 1.3) * 40; oval(g, x, y, 3, 2, '#1a1410'); R(g, x - 2, y - 2, 4, 1, '#5a4a3a'); } for (let i = 0; i < w / 90; i++) { const x = hash(i * 5.7) * w, y = 230 + hash(i * 2.9) * 30; R(g, x, y, 30, 3, 'rgba(120,150,170,.45)'); R(g, x + 4, y, 12, 1, 'rgba(255,220,180,.4)'); } }), camL, 1);
    // guaiamuns saindo e entrando das tocas, catador
    for (let k = 0; k < 10; k++) { const wx = 80 + k * 240 + hash(k) * 80, sx = wx - camL; if (!visivel(sx, 12)) continue; const fora = Math.sin(t * .7 + k * 1.9) > 0, y = 226 + hash(k * 3) * 30; if (fora) caranguejo(c, sx + Math.sin(t * 1.4 + k) * 6, y, t, k, '#3a6ab8'); else { R(c, sx - 1, y - 1, 2, 1, '#1a1a1a'); R(c, sx + 2, y - 1, 2, 1, '#1a1a1a'); } }
    { const sx = 1200 + Math.sin(t * .1) * 100 - camL; if (visivel(sx, 30)) { figurante(c, sx, 222, t, 78, { roupas: ['#c84a3a'] }); R(c, sx - 10, 212, 8, 8, '#a8884a'); for (let k = 0; k < 4; k++) R(c, sx - 10 + k * 2, 211, 1, 2, '#3a6ab8'); } }
    for (let k = 0; k < 6; k++) { const u = (t * .3 + k * .17) % 1, sx = 100 + k * 400 - camL, y = 214 + k * 6; if (visivel(sx, 20)) R(c, sx + Math.sin(u * 6) * 3, y - u * 6, 1, 1, `rgba(180,200,210,${(.6 * (1 - u)).toFixed(2)})`); } // bolhas na lama
  }
  HD[78] = { draw: d78, lights: () => {}, fora: true, mato: true, prado: 'mangue', agua: [150, 206], poeira: '#5a4a3a', lamp: { tipo: 'lampiao', passo: 400, ini: 200, y: 180 },
    interact: [['grass', 4200, 200], ['lever', 4600, 'luzes']],
    frente: (c, t, camL) => cada(camL, 120, 20, 40, (sx, i) => { if (hash(i * 3) > .55) return; for (let k = 0; k < 5; k++) { for (let j = 0; j <= 8; j++) { const u = j / 8; R(c, sx + (k - 2) * 8 * u * 1.6, 270 - 26 + Math.sin(u * Math.PI) * -8 + u * 26, 3, 3, '#2a1e16'); } } }, 1.25) };

  /* =====================================================================================
     79 · CABRUCA À NOITE (23h): a mata do cacau no escuro. Árvores enormes, cacaueiros embaixo com frutos amarelos,
     fachos de lua entre as copas, vagalumes, neblina no chão, coruja piscando e olhos brilhando no mato.
     ===================================================================================== */
  function d79(c, s, t, camL) { const sN = { ...s, night: 1, sunT: null, moonT: .55 }; HK.sky(c, sN, t, camL, {});
    por(c, camada('longe', larg(.1), LH, (g, w) => mataCamada(g, w, 170, 40, { luz: '#1e2e3a', meio: '#18263a', sombra: '#121e2e', crista: '#2a3e4e' }, 79, { passo: 24, h: 70, var: 40, cores: ['#0e1a26', '#16243a', '#1e2e46', '#2a3e56'] })), camL, .1);
    // fachos de lua
    { c.save(); c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 5; k++) { const sx = 60 + k * 230 - (camL * .3) % 230; for (let j = 0; j < 200; j += 2) R(c, sx + j * .3, j, 18 + j * .08, 2, `rgba(170,200,255,${(.05 * (1 - j / 210)).toFixed(3)})`); } c.restore(); }
    por(c, camada('meio', larg(.4), LH, (g, w) => { for (let i = 0; i < w / 70; i++) { const x = i * 70 + hash(i) * 30; arvoreMata(g, x, 200, 120 + hash(i * 3) * 50, i + 79, { tronco: '#2a2a2e', copa: ['#0e1a22', '#14242e', '#1c303a', '#2a4048'] }); } R(g, 0, 196, w, 20, '#141e1e'); }), camL, .4);
    por(c, camada('cacau', W(), LH, (g, w) => { for (let i = 0; i < w / 60; i++) { const x = i * 60 + hash(i * 3) * 20; cacaueiro(g, x, 212, 1.1, 0, i + 79); } }), camL, 1);
    // frutos de cacau acesos pela lua, coruja, olhos no mato
    for (let k = 0; k < 6; k++) { const sx = 300 + k * 380 - camL * .4; if (visivel(sx, 20)) { R(c, sx, 120, 6, 8, '#6a5a4a'); R(c, sx + 1, 118, 4, 3, '#6a5a4a'); const pisca = Q(t, .7 + k * .1) % 7 === 0; R(c, sx + 1, 121, 1, 1, pisca ? '#3a3a3a' : '#f2d040'); R(c, sx + 4, 121, 1, 1, pisca ? '#3a3a3a' : '#f2d040'); } }
    for (let k = 0; k < 8; k++) { const sx = 120 + k * 290 - camL; if (!visivel(sx, 10)) continue; if (Math.sin(t * .5 + k * 2.3) > .4) { R(c, sx, 200 + (k % 3) * 4, 2, 1, k % 2 ? '#e8f060' : '#ff6a3a'); R(c, sx + 4, 200 + (k % 3) * 4, 2, 1, k % 2 ? '#e8f060' : '#ff6a3a'); } }
    por(c, camada('chao', W(), LH, (g, w) => { chao(g, 'terra', 79, {}); for (let i = 0; i < w / 6; i++) { const x = hash(i * 2.1) * w, y = 214 + hash(i * 3.3) * 54; R(g, x, y, 3, 2, pick(['#3a2a1a', '#4a3420', '#6a4a2a', '#2a3a1e'], i)); } for (let j = 0; j < 58; j++) R(g, 0, 212 + j, w, 1, `rgba(8,12,24,${(.35 + j / 58 * .2).toFixed(3)})`); }), camL, 1);
    vagalumes(c, t, lite() ? 12 : 30, 79, 120, 214, 1);
    for (let j = 0; j < 10; j++) { const ox = Math.round(Math.sin(t * .12 + j) * 40); c.fillStyle = `rgba(150,170,200,${(.05 * (1 - j / 10)).toFixed(3)})`; c.fillRect(ox - 50, 200 + j * 2, LW + 100, 2); } // neblina no chão
  }
  HD[79] = { draw: d79, lights: (g, s, t, camL) => { for (let k = 0; k < 6; k++) { const sx = 300 + k * 380 - camL * .4; if (visivel(sx, 30)) brilho(g, sx + 3, 121, 8, '255,220,80', .3); } }, luzFixa: true, mato: true, prado: 'noite', semAves: true, lamp: { tipo: 'lampiao', passo: 600, ini: 300, y: 186 },
    interact: [['grass', 1200, 240], ['grass', 3600, 240], ['lever', 4400, 'luzes']],
    frente: (c, t, camL) => cada(camL, 110, 30, 40, (sx, i) => { if (hash(i) > .6) return; for (let k = 0; k < 6; k++) { const a = -2.6 + k * .45 + Math.sin(t + i) * .04; for (let j = 0; j < 14; j++) { R(c, sx + 12 + Math.cos(a) * j * 1.6, 270 - Math.abs(Math.sin(a)) * j * 1.4, 2, 1, '#0a140e'); } } }, 1.25) };

  /* =====================================================================================
     80 · VILA DE PESCADORES (16h12): casinhas coloridas na areia, redes de pesca penduradas secando, jangadas com vela,
     a moqueca no fogo de lenha com fumaça, mulheres conversando, crianças correndo com pipa, cachorro, gaivotas.
     ===================================================================================== */
  function jangada(c, x, base, t, sd) { for (let k = 0; k < 6; k++) { R(c, x + k * 3, base - 4, 3, 4, k % 2 ? '#a87a4a' : '#8a6040'); R(c, x + k * 3, base - 4, 3, 1, '#c89a6a'); } R(c, x - 2, base - 6, 22, 2, '#6a4a2a'); R(c, x + 8, base - 40, 1, 34, '#5a4a3a'); const bal = Math.round(Math.sin(t * .8 + sd) * 1); for (let j = 0; j < 30; j++) R(c, x + 9, base - 39 + j, Math.round(j * .5) + (j > 20 ? bal : 0), 1, j % 5 ? '#f2efe6' : '#d8d2c6'); oc(c, x - 2, base, 22); }
  function redePesca(c, x, y, w, h) { for (let i = 0; i <= w; i += 3) linha(c, x + i, y, x + i + (i % 6 ? 1 : -1), y + h, 'rgba(60,70,60,.7)'); for (let j = 0; j <= h; j += 3) R(c, x, y + j, w, 1, 'rgba(60,70,60,.6)'); for (let i = 0; i < w; i += 7) R(c, x + i, y + h, 2, 2, '#e8c040'); R(c, x - 1, y - 1, w + 2, 1, '#6a4a2a'); }
  function d80(c, s, t, camL) { HK.sky(c, s, t, camL, {});
    por(c, camada('longe', larg(.05), LH, (g, w) => { ilha(g, Math.round(w * .6), 124, 160, 14, { mata: '#7a9a8a' }, 80); }), camL, .05);
    mar(c, s, t, camL, 124, 186, MAR.verde, { k: .1 }); gaivotas(c, t, camL, 8, 80, 30, 120);
    for (let k = 0; k < 4; k++) { const sx = 200 + k * 400 + Math.sin(t * .1 + k) * 20 - camL * .2; if (visivel(sx, 40)) barco(c, sx, 140 + (k % 2) * 16, 16, pick(['#f2efe6', '#3a8ac8', '#e8b030'], k), t, k + 80, { vela: true }); }
    arrebentacao(c, t, camL, 184, 1, '#f2fff8', 'rgba(80,60,40,.15)');
    por(c, camada('vila', W(), LH, (g, w) => { for (let y = 184; y < 212; y++) R(g, 0, y, w, 1, mix('#d8c088', '#e8d4a0', (y - 184) / 28)); ruido(g, 0, 184, w, 28, ['#c8b078', '#f2e4b8'], .2, 80);
      for (let i = 0, x = 20; x < w - 60; i++) { const cw = 46 + Math.floor(hash(i * 3) * 24); casinha(g, x, 212, cw, 34 + hash(i) * 10, pick(['#e86a5a', '#4aa8c8', '#f2c94c', '#7ac87a', '#e88ab8', '#f2a04a', '#8a7ac8'], i), i + 80, { telha: pick(['#a8482a', '#8a3a24', '#b85a3a'], i), porta: pick(['#3a6a8a', '#7a3a2a', '#3a8a5a'], i), varal: i % 3 === 0 }); if (i % 2 === 0) { R(g, x + cw + 6, 172, 2, 40, '#6a4a2a'); R(g, x + cw + 46, 172, 2, 40, '#6a4a2a'); redePesca(g, x + cw + 7, 173, 40, 26); } x += cw + (i % 2 === 0 ? 60 : 24) + Math.floor(hash(i) * 30); } }), camL, 1);
    for (let k = 0; k < 6; k++) { const sx = 140 + k * 420 - camL; if (visivel(sx, 60)) coqueiro(c, sx, 214, 1.1, t, k + 80); }
    for (let k = 0; k < 4; k++) { const sx = 300 + k * 600 - camL; if (visivel(sx, 30)) jangada(c, sx, 222, t, k); }
    por(c, camada('chao', W(), LH, (g, w) => chao(g, 'areia', 80, {})), camL, 1);
    // moqueca no fogo de lenha
    cada(camL, 600, 450, 20, (sx, i) => { R(c, sx - 12, 214, 24, 4, '#5a5a52'); for (let k = 0; k < 5; k++) R(c, sx - 10 + k * 5, 210, 4, 4, '#6a6a62'); const f = Q(t, 10) % 3; for (let k = 0; k < 4; k++) R(c, sx - 6 + k * 4, 204 - ((f + k) % 3) * 2, 3, 6 + ((f + k) % 2) * 2, k % 2 ? '#ff8a2a' : '#ffd040'); R(c, sx - 10, 194, 20, 10, '#3a2a20'); R(c, sx - 11, 194, 22, 2, '#5a4030'); R(c, sx - 8, 193, 16, 1, '#e8702a'); fumaca(c, sx, 188, t + i, 5, 40, '220,220,220', .4); figurante(c, sx + 22, 222, t * 1.5, i + 800, { braco: Math.sin(t * 2) > .5, roupas: ['#f2c94c', '#e86a8a'] }); });
    // crianças correndo com pipa, cachorro
    { const per = W() + 200, wx = (t * 40) % per - 100, sx = wx - camL; if (visivel(sx, 80)) { figurante(c, sx, 222, t * 6, 18, { esc: .8 }); const px2 = sx - 50 + Math.sin(t * 1.3) * 8, py = 90 + Math.sin(t * .9) * 10; linha(c, sx + 3, 206, px2, py + 8, 'rgba(240,240,240,.6)'); for (let j = 0; j < 8; j++) R(c, px2 - Math.abs(4 - j), py + j, Math.abs(4 - j) * 2 + 1, 1, j < 4 ? '#e84a3a' : '#f2c94c'); for (let k = 0; k < 4; k++) R(c, px2 + Math.sin(t * 4 + k) * 2, py + 9 + k * 3, 2, 2, pick(['#3a6ab8', '#e8e2d2'], k)); } cachorro(c, sx - 24, 222, t * 2, 3, '#c8a070'); }
    cada(camL, 180, 40, 20, (sx, i) => { if (hash(i * 3) < .5) return; figurante(c, sx + Math.sin(t * .2 + i) * 10, 220, t, i + 810); });
  }
  HD[80] = { draw: d80, lights: (g, s, t, camL) => { const n = noiteK(s); cada(camL, 600, 450, 20, (sx) => brilho(g, sx, 204, 30, '255,150,60', .5 + .2 * n)); },
    fora: true, agua: [124, 186], poeira: '#e2c890', lamp: { tipo: 'gambiarra', passo: 240, ini: 120, y: 160 },
    interact: [['grass', 3900, 160], ['lever', 4500, 'luzes']] };

  /* =====================================================================================
     81 · AEROPORTO DE ILHÉUS (6h48): o terminal de vidro, a torre de controle (TORRE) com radar girando em degraus,
     a pista com avião taxiando e outro decolando, carrinhos de bagagem, a biruta, a cerca e o hangar da Firma.
     ===================================================================================== */
  const A81 = { TORRE: 1900, HANGAR: 600 };
  function aviao(c, x, y, s, dir = 1, cor = '#f2efe6', faixa = '#2a6ab8') { const L = 80 * s; R(c, x, y - 8 * s, L, 8 * s, cor); R(c, x, y - 8 * s, L, 1, '#ffffff'); R(c, x, y - 3 * s, L, 2 * s, faixa); for (let j = 0; j < 8 * s; j++) R(c, dir > 0 ? x + L + j * .6 : x - j * .6 - 1, y - 8 * s + j, 1, 8 * s - j, cor); for (let k = 0; k < L * .6; k += 4 * s) R(c, x + L * .2 + k, y - 6 * s, 2 * s, 2 * s, '#3a4a5a');
    const cx = dir > 0 ? x + 2 : x + L - 14 * s; for (let j = 0; j < 16 * s; j++) R(c, cx + j * .4, y - 8 * s - j, 10 * s - j * .4, 1, faixa); R(c, x + L * .4, y - 2 * s, 24 * s, 3 * s, sh(cor, .85)); R(c, x + L * .45, y + s, 8 * s, 3 * s, '#5a5a62'); disco(c, x + L * .3, y + 2 * s, 2 * s, '#1a1a1e'); disco(c, x + L * .7, y + 2 * s, 2 * s, '#1a1a1e'); }
  function d81(c, s, t, camL) { HK.sky(c, s, t, camL, {});
    por(c, camada('longe', larg(.06), LH, (g, w) => { relevo(g, w, 150, 0, (x) => 30 + Math.sin(x * .01) * 10 + Math.sin(x * .03) * 4, { luz: '#7a9a7a', meio: '#6a8a6a', sombra: '#5a7a5e', crista: '#9aba9a' }); skyline(g, w, 150, { predios: ['#d8dce0', '#e8e0d0', '#c8d0d8'] }, 81, { min: 10, var: 24 }); }), camL, .06);
    // avião decolando lá longe (em ciclo)
    { const per = 40, u = (t % per) / per; if (u < .5) { const v = u / .5, sx = 60 + v * 500 - camL * .1, y = 150 - Math.max(0, v - .4) * 140; if (visivel(sx, 80)) { aviao(c, sx, y, .5, 1); if (v > .4) for (let k = 1; k < 8; k++) R(c, sx - k * 6, y - 1 + k * 1.5, 3, 1, `rgba(255,255,255,${(.5 - k * .06).toFixed(2)})`); } } }
    por(c, camada('pista', larg(.35), LH, (g, w) => { R(g, 0, 150, w, 30, '#5a5e64'); ruido(g, 0, 150, w, 30, ['#4a4e54', '#6a6e74'], .1, 81); for (let x = 0; x < w; x += 40) R(g, x, 164, 20, 2, '#f2efe6'); R(g, 0, 151, w, 1, '#f2efe6'); R(g, 0, 178, w, 1, '#f2efe6'); R(g, 0, 180, w, 16, '#6a8a4a'); for (let x = 0; x < w; x += 2) R(g, x, 180 + (hash(x) * 3 | 0), 1, 3, '#7a9a52'); for (let x = 0; x < w; x += 30) { R(g, x, 178, 3, 3, '#3a6ab8'); } }), camL, .35);
    { const per = 90, u = (t % per) / per, sx = (u * 1400 - 200) - camL * .35; if (visivel(sx, 100)) aviao(c, sx, 172, .9, 1, '#f2efe6', '#c84a3a'); }
    por(c, camada('terminal', W(), LH, (g, w) => {
      // terminal de vidro
      for (let k = 0; k < 2; k++) { const x = 1100 + k * 300; R(g, x, 140, 260, 72, '#e8e2d6'); R(g, x, 140, 260, 2, '#ffffff'); for (let i = 6; i < 254; i += 14) { R(g, x + i, 148, 12, 50, '#5a8aaa'); R(g, x + i, 148, 12, 3, '#8ab8d8'); linha(g, x + i + 2, 150, x + i + 8, 196, 'rgba(255,255,255,.25)'); } R(g, x - 6, 134, 272, 6, '#3a3a40'); R(g, x + 100, 196, 60, 16, '#3a4a5a'); oc(g, x, 212, 260); }
      txt(g, 'AEROPORTO JORGE AMADO', 1380, 124, '#2a4a7a', { s: 1 });
      // torre de controle
      { const x = A81.TORRE; R(g, x - 8, 60, 16, 152, '#e8e2d6'); R(g, x - 8, 60, 4, 152, '#ffffff'); R(g, x + 4, 60, 4, 152, '#c8c0b0'); for (let y = 70; y < 210; y += 16) R(g, x - 8, y, 16, 1, '#c8c0b0'); for (let j = 0; j < 8; j++) R(g, x - 20 + j, 52 - j, 40 - j * 2, 1, '#3a3a40'); R(g, x - 22, 30, 44, 22, '#3a4a5a'); for (let k = 0; k < 5; k++) R(g, x - 20 + k * 9, 32, 7, 16, '#6aa8c8'); R(g, x - 24, 28, 48, 3, '#2a2a2e'); R(g, x - 1, 16, 2, 12, '#3a3a40'); oc(g, x - 8, 212, 16); }
      // hangar da Firma
      { const x = A81.HANGAR; for (let j = 0; j < 30; j++) { const ww = Math.round(90 * Math.sqrt(1 - (j / 30) ** 2)); R(g, x + 90 - ww, 152 - j, ww * 2, 1, j % 4 ? '#8a8e94' : '#6a6e74'); } R(g, x, 152, 180, 60, '#9a9ea4'); for (let i = 0; i < 180; i += 4) R(g, x + i, 152, 1, 60, '#7a7e84'); R(g, x + 30, 160, 120, 52, '#2a2e34'); R(g, x + 60, 126, 60, 16, '#1a1a1e'); txt(g, 'CACAU DOURADO', x + 90, 130, '#c8a020', { s: 1 }); oc(g, x, 212, 180); }
      // cerca
      for (let x = 0; x < w; x += 8) { R(g, x, 186, 1, 26, '#8a8e94'); } for (let y = 188; y < 212; y += 4) R(g, 0, y, w, 1, 'rgba(140,145,150,.5)'); for (let x = 0; x < w; x += 4) R(g, x, 184 + (x % 8 ? 0 : 1), 3, 1, '#a8acb0'); }), camL, 1);
    // radar girando em degraus (4 posições), biruta
    { const sx = A81.TORRE - camL; if (visivel(sx, 30)) { const f = Q(t, 2) % 4; const ww = [10, 4, 1, 4][f]; R(c, sx - ww, 12, ww * 2, 3, '#e8e2d6'); R(c, sx - 1, 15, 2, 2, '#3a3a40'); brilho(c, sx, 14, 4, '255,60,40', Q(t, 1.5) % 2 ? .8 : .1); } }
    { const sx = 300 - camL; if (visivel(sx, 30)) { R(c, sx, 160, 2, 52, '#c8c8c0'); const bal = Math.round(Math.sin(t * 2) * 2); for (let k = 0; k < 5; k++) R(c, sx + 2 + k * 5, 160 + Math.round(k * bal * .3), 5, 6 - k * .6, k % 2 ? '#f2efe6' : '#e8602a'); } }
    por(c, camada('chao', W(), LH, (g, w) => chao(g, 'cimento', 81, {})), camL, 1);
    // carrinho de bagagem, passageiros com mala
    { const per = W() + 300, wx = (t * 30) % per - 150, sx = wx - camL; if (visivel(sx, 60)) { R(c, sx, 204, 18, 10, '#e8b020'); R(c, sx + 4, 196, 10, 8, 'rgba(160,200,230,.5)'); for (let k = 0; k < 3; k++) { R(c, sx + 22 + k * 24, 206, 22, 4, '#5a5a62'); for (let q = 0; q < 3; q++) R(c, sx + 23 + k * 24 + q * 7, 198 - (q % 2) * 3, 6, 8 + (q % 2) * 3, pick(['#c84a3a', '#2a2a2e', '#3a6ab8', '#e8c040'], k + q)); disco(c, sx + 26 + k * 24, 212, 2, '#1a1a1e'); disco(c, sx + 40 + k * 24, 212, 2, '#1a1a1e'); } disco(c, sx + 4, 212, 3, '#1a1a1e'); disco(c, sx + 14, 212, 3, '#1a1a1e'); } }
    cada(camL, 130, 30, 30, (sx, i) => { if (hash(i * 3) < .4) return; const dir = i % 2 ? 1 : -1, anda = ((t * 14 * dir) % 130 + 130) % 130 - 65; figurante(c, sx + anda, 222, t * 3, i + 811); R(c, sx + anda + 5 * dir, 214, 5, 7, pick(['#c84a3a', '#2a2a2e', '#3a6ab8'], i)); R(c, sx + anda + 6 * dir, 210, 1, 4, '#5a5a62'); });
  }
  HD[81] = { draw: d81, lights: (g, s, t, camL) => { const n = noiteK(s); for (let k = 0; k < 2; k++) { const sx = 1230 + k * 300 - camL; if (visivel(sx, 160)) brilho(g, sx, 172, 110, '200,230,255', .35 * n); } const tx = A81.TORRE - camL; if (visivel(tx, 40)) brilho(g, tx, 40, 26, '160,220,255', .5 * n); cada(camL, 30, 0, 60, (sx) => brilho(g, sx, 179, 4, '90,150,255', .6 * n), .35); },
    fora: true, rua: true, poeira: '#a8a090', poeiraVento: '#b8b0a0', firma: { evita: [[A81.TORRE - 60, A81.TORRE + 60], [A81.HANGAR - 20, A81.HANGAR + 200]], outdoorY: [96, 104] }, lamp: { tipo: 'poste', passo: 240, ini: 120, y: 140 },
    interact: [['puddle', 2000, 80], ['lever', 5000, 'luzes']] };

  /* =====================================================================================
     82 · CASSINO CLANDESTINO (1h30, debaixo da loja de chocolate): carpete vermelho, roleta girando (ROLETA) em degraus,
     caça-níqueis piscando, mesas de baralho com fichas, lustres, fumaça de charuto, a porta de aço do cofre e os seguranças.
     ===================================================================================== */
  const C82 = { ROLETA: 800, COFRE: 1450 };
  function parede82(c, w) { paredeInterna(c, w, { cor: '#5a1a22', rodape: 200, rodapeCor: '#2a0a10', tetoCor: '#1a0a0e', faixa: [60, '#c8a040'] }, 82);
    for (let x = 0; x < w; x += 16) { R(c, x, 62, 1, 138, 'rgba(0,0,0,.18)'); for (let y = 70; y < 200; y += 16) { R(c, x + 6, y, 4, 4, 'rgba(200,160,64,.12)'); } } // papel de parede damasco
    for (let x = 0; x < w; x += 200) { R(c, x + 40, 80, 60, 80, '#c8a040'); R(c, x + 42, 82, 56, 76, '#3a1a10'); R(c, x + 44, 84, 52, 72, pick(['#6a3a2a', '#2a3a5a', '#3a5a3a'], x)); R(c, x + 50, 100, 40, 40, 'rgba(255,220,180,.15)'); }
    { const x = C82.COFRE; R(c, x - 6, 70, 92, 132, '#2a2a2e'); disco(c, x + 40, 136, 44, '#5a5e64'); disco(c, x + 40, 136, 40, '#7a7e84'); disco(c, x + 40, 136, 12, '#3a3e44'); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; R(c, x + 40 + Math.cos(a) * 30, 136 + Math.sin(a) * 30, 4, 4, '#9a9ea4'); } R(c, x + 30, 132, 20, 8, '#c8c8d0'); txt(c, 'COFRE', x + 40, 74, '#c8a040', { s: 1 }); }
    txt(c, 'CASSINO', 200, 30, '#f2d878', { s: 2 }); for (let j = 0; j < 12; j++) R(c, 0, 188 + j, w, 1, `rgba(0,0,0,${(j / 12 * .35).toFixed(3)})`); }
  function d82(c, s, t, camL) { R(c, 0, 0, LW, LH, '#100608');
    por(c, camada('parede', W(), LH, (g, w) => parede82(g, w)), camL, 1);
    por(c, camada('chao', W(), LH, (g, w) => { chao(g, 'tapete', 82, { cor: '#7a1a22' }); for (let y = 212; y < LH; y += 12) for (let x = ((y / 12) % 2) * 12; x < w; x += 24) { R(g, x + 10, y + 4, 4, 4, 'rgba(220,180,80,.25)'); } }), camL, 1);
    // caça-níqueis piscando (fileira)
    cada(camL, 70, 30, 30, (sx, i) => { if (Math.abs(sx + camL - C82.ROLETA) < 120 || Math.abs(sx + camL - C82.COFRE - 40) < 90) return; R(c, sx - 12, 158, 24, 54, '#2a2a30'); R(c, sx - 12, 158, 24, 2, '#c8a040'); R(c, sx - 10, 150, 20, 10, Q(t, 4 + i % 3) % 2 ? '#ff3a6a' : '#3ad8ff'); R(c, sx - 8, 170, 16, 12, '#f2efe6'); for (let k = 0; k < 3; k++) { const f = (Q(t, 10) + k * 3 + i) % 4; R(c, sx - 7 + k * 5, 173, 4, 6, ['#e84a3a', '#f2c94c', '#3a8a5a', '#8a4aa8'][f]); } R(c, sx + 12, 168, 2, 14, '#8a8e94'); disco(c, sx + 13, 166, 2, '#e84a3a'); R(c, sx - 10, 190, 20, 4, '#1a1a1e'); figurante(c, sx, 226, t, i + 820, { roupas: ['#2a2a30', '#5a1a22', '#e8e2d2'] }); }, 1);
    // roleta girando em degraus e a mesa de feltro verde
    { const sx = C82.ROLETA - camL; if (visivel(sx, 120)) { R(c, sx - 80, 186, 160, 12, '#2a6a3a'); R(c, sx - 82, 184, 164, 3, '#6a3a1a'); R(c, sx - 82, 197, 164, 3, '#4a2a10'); for (const lx of [sx - 76, sx + 70]) R(c, lx, 200, 6, 12, '#4a2a10'); for (let k = 0; k < 12; k++) R(c, sx + 10 + (k % 6) * 10, 188 + Math.floor(k / 6) * 5, 8, 4, k % 2 ? '#c84a3a' : '#1a1a1e');
      const f = Q(t, 8) % 8; for (let j = 0; j < 10; j++) { const ww = Math.round(24 * Math.sqrt(1 - ((j - 5) / 5) ** 2)); for (let i = -ww; i < ww; i += 3) R(c, sx - 40 + i, 176 + j, 3, 1, ((i + 30 + f * 3) / 3 | 0) % 2 ? '#c84a3a' : '#1a1a1e'); } R(c, sx - 42, 179, 4, 4, '#c8a040'); const bx = sx - 40 + Math.round(Math.cos(f / 8 * Math.PI * 2) * 18), by = 181 + Math.round(Math.sin(f / 8 * Math.PI * 2) * 3); R(c, bx, by, 2, 2, '#ffffff');
      for (let k = 0; k < 5; k++) { R(c, sx + 12 + k * 12, 182 - (k % 3) * 2, 6, 2 + (k % 3) * 2, pick(['#e84a3a', '#3a6ab8', '#f2efe6', '#f2c94c'], k)); } figurante(c, sx + 90, 214, t * 2, 7, { roupas: ['#1a1a1e'] }); R(c, sx + 86, 194, 9, 2, '#f2efe6'); for (let k = 0; k < 3; k++) figurante(c, sx - 60 + k * 50, 230, t * 1.5, k + 830, { braco: Math.sin(t * 2 + k) > .7 }); } }
    // seguranças no cofre, lustres, fumaça de charuto
    { const sx = C82.COFRE - camL; if (visivel(sx, 60)) { figurante(c, sx - 14, 214, 0, 4, { roupas: ['#1a1a1e'], esc: 1.2 }); figurante(c, sx + 96, 214, 0, 9, { roupas: ['#1a1a1e'], esc: 1.2 }); } }
    for (let k = 0; k < 6; k++) { const sx = 130 + k * 260 - camL; if (!visivel(sx, 40)) continue; R(c, sx, 12, 1, 18, '#c8a040'); R(c, sx - 14, 30, 29, 3, '#c8a040'); for (let q = 0; q < 7; q++) { R(c, sx - 13 + q * 4, 33, 2, 6 + (q % 2) * 3, 'rgba(255,240,200,.8)'); if ((Q(t, 3) + q + k) % 9 === 0) R(c, sx - 13 + q * 4, 38, 1, 1, '#ffffff'); } R(c, sx - 6, 26, 13, 4, '#fff2c0'); }
    cada(camL, 300, 100, 20, (sx, i) => fumaca(c, sx, 190, t + i, 4, 50, '200,190,200', .3));
  }
  const luz82 = (g, s, t, camL) => { for (let k = 0; k < 6; k++) { const sx = 130 + k * 260 - camL; if (visivel(sx, 120)) brilho(g, sx, 36, 90, '255,210,150', .45); } cada(camL, 70, 30, 30, (sx, i) => { if (Math.abs(sx + camL - C82.ROLETA) < 120 || Math.abs(sx + camL - C82.COFRE - 40) < 90) return; brilho(g, sx, 160, 24, Q(t, 4 + i % 3) % 2 ? '255,60,110' : '60,220,255', .3); }, 1); { const sx = C82.ROLETA - 40 - camL; if (visivel(sx, 60)) brilho(g, sx, 180, 50, '255,230,180', .35); } };
  HD[82] = { draw: d82, lights: luz82, luzFixa: true, interact: [['lever', 3000, 'luzes']] };

  window.IlheusHDc = { mataCamada, samambaia, canoa, ponteFerro, palafita, mangue, jangada, redePesca, aviao };
})();
