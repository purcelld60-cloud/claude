/* Capítulo 3 · Ilhéus · cenários HD (parte B): 68 Bar Vesúbio · 69 Rua Jorge Amado · 70 Mercado e Feira · 71 Porto do Malhado ·
   72 Armazém do Porto · 73 Farol do Morro de Pernambuco · 74 Praia dos Milionários · 75 Olivença.
   Arte 482x270 (2x), chão em 212-220. Ver ilheus/hd-kit.js e ilheus/hd-vida.js. */
(() => {
  'use strict';
  const X = window.IlheusHDKit; if (!X || window.IlheusHDb) return;
  const { LW, LH, TAU, R, hash, mix, sh, cl, pick, disco, oval, linha, fio, ruido, brilho, fumaca, poeiraAr, txt, relevo, figurante, reboco, azulejo, janela, ventilador, lampadaTeto, cartaz, tijolo, cachorro, urubu,
    CUR, camada, larg, por, visivel, cada, noiteK, lite, sol, MAR, marFundo, marVivo, arrebentacao, ilha, morroCasas, skyline, janelasNoite, telhado, sobrado, casinha, predio, coqueiro, arvoreMata, pedra,
    gaivotas, garca, caranguejo, barco, navio, guardaSol, cadeiraPraia, barraca, bandeirinhas, poste, lixeira, banco, carro, chao, paredeInterna, quadro, prateleiraGarrafas, HK } = X;
  const HD = window.IlheusHD;
  const W = () => CUR.W;
  const Q = (t, f) => Math.floor(t * f);
  const mar = (c, s, t, camL, y0, y1, P, o = {}) => { const k = o.k ?? .1; por(c, camada('mar' + y0 + '-' + y1, larg(k), LH, (g, w) => marFundo(g, w, y0, y1, P, CUR.id || 0)), camL, k); marVivo(c, s, t, camL, y0, y1, P, o); };
  const oc = (c, x, base, w, a = .32) => { for (let j = 0; j < 4; j++) R(c, x - 1, base - 4 + j, w + 2, 1, `rgba(0,0,0,${(a * j / 4).toFixed(3)})`); }; // oclusão no pé

  /* peças comuns */
  function cadeira(c, x, base, cor = '#7a4a2a', dir = 1) { R(c, x, base - 10, 8, 2, cor); R(c, x, base - 10, 8, 1, sh(cor, 1.3)); R(c, x, base - 8, 1, 8, sh(cor, .7)); R(c, x + 7, base - 8, 1, 8, sh(cor, .7)); const ex = dir > 0 ? x : x + 7; R(c, ex, base - 20, 1, 10, cor); R(c, ex, base - 20, 1, 1, sh(cor, 1.3)); for (let k = 0; k < 3; k++) R(c, dir > 0 ? x : x + 4, base - 18 + k * 3, 4, 1, sh(cor, .85)); }
  function mesaXadrez(c, x, base, w, a = '#c43c3a', b = '#f2efe6') { R(c, x, base - 16, w, 3, a); for (let q = 0; q < w; q += 4) R(c, x + q, base - 16, 2, 3, b); R(c, x - 1, base - 13, w + 2, 6, a); for (let q = 0; q < w + 2; q += 4) { R(c, x - 1 + q, base - 13, 2, 3, b); R(c, x + 1 + q, base - 10, 2, 3, b); } R(c, x - 1, base - 7, w + 2, 1, sh(a, .6)); R(c, x + w / 2 - 1, base - 7, 3, 7, '#3a2414'); R(c, x + w / 2 - 6, base - 1, 13, 1, '#2a1a10'); }
  function garrafa(c, x, y, cor) { R(c, x, y - 7, 3, 7, cor); R(c, x + 1, y - 10, 1, 3, sh(cor, .7)); R(c, x, y - 6, 1, 4, 'rgba(255,255,255,.4)'); }
  function caixote(c, x, base, w, h, cor = '#a87a4a', sd = 0, fruta = null) { R(c, x, base - h, w, h, cor); for (let j = 0; j < h; j += 4) R(c, x, base - h + j, w, 1, sh(cor, .7)); R(c, x, base - h, 1, h, sh(cor, 1.25)); R(c, x + w - 1, base - h, 1, h, sh(cor, .6)); R(c, x, base - h, w, 1, sh(cor, 1.3));
    if (fruta) for (let i = 0; i < w - 2; i += 3) { const fc = pick(fruta, i + sd); R(c, x + 1 + i, base - h - 2 - (i % 2), 3, 3, fc); R(c, x + 1 + i, base - h - 2 - (i % 2), 1, 1, sh(fc, 1.35)); } oc(c, x, base, w); }
  function lona(c, x, y, w, cor, cor2, t, sd) { const bal = Math.round(Math.sin(t * 1.6 + sd) * 1); for (let j = 0; j < 8; j++) for (let i = 0; i < w; i += 6) R(c, x + i - j, y + j, 6, 1, Math.floor(i / 6) % 2 ? cor : cor2); for (let i = 0; i < w; i += 6) { R(c, x + i - 8, y + 8, 6, 3 + bal * ((i / 6) % 2), Math.floor(i / 6) % 2 ? cor : cor2); R(c, x + i - 8, y + 11 + bal * ((i / 6) % 2), 6, 1, 'rgba(0,0,0,.25)'); } R(c, x - 8, y + 8, w, 1, 'rgba(255,255,255,.3)'); }
  function guindaste(c, x, base, h, ang, cor = '#e8a020', cabo = 60, carga = null) { // pórtico de cais: torre treliçada, lança horizontal com carrinho que corre
    const top = base - h; for (const dx of [-14, 12]) { R(c, x + dx, top, 3, h, cor); R(c, x + dx, top, 1, h, sh(cor, 1.3)); } for (let y = top + 6; y < base - 4; y += 12) { linha(c, x - 13, y, x + 13, y + 12, sh(cor, .7)); linha(c, x + 13, y, x - 13, y + 12, sh(cor, .7)); R(c, x - 14, y, 29, 1, sh(cor, .8)); }
    R(c, x - 70, top - 6, 170, 5, cor); R(c, x - 70, top - 6, 170, 1, sh(cor, 1.3)); R(c, x - 70, top - 1, 170, 1, sh(cor, .55)); for (let i = -68; i < 98; i += 8) linha(c, x + i, top - 6, x + i + 4, top - 1, sh(cor, .65));
    R(c, x - 20, top - 22, 22, 16, '#d8d8d0'); R(c, x - 18, top - 19, 8, 6, '#4a6a8a'); R(c, x - 8, top - 19, 8, 6, '#4a6a8a'); R(c, x - 20, top - 22, 22, 1, '#ffffff'); linha(c, x - 4, top - 28, x - 70, top - 6, '#5a5a5a'); linha(c, x - 4, top - 28, x + 98, top - 6, '#5a5a5a'); R(c, x - 5, top - 34, 3, 12, cor); R(c, x - 6, top - 37, 5, 3, '#3a3a40'); R(c, x - 5, top - 36, 3, 1, '#ff4a3a');
    const cx = x + Math.round(ang); R(c, cx - 5, top - 1, 10, 4, '#3a3a40'); R(c, cx, top + 3, 1, cabo, '#2a2a2e'); R(c, cx - 3, top + 3 + cabo, 7, 3, '#5a5a60'); if (carga) carga(cx, top + 6 + cabo); R(c, x - 22, base - 4, 46, 4, sh(cor, .6)); }
  function conteiner(c, x, base, w, h, cor, sd = 0, nome = '') { R(c, x, base - h, w, h, cor); for (let i = 2; i < w - 1; i += 3) R(c, x + i, base - h + 1, 1, h - 2, sh(cor, .78)); R(c, x, base - h, w, 1, sh(cor, 1.3)); R(c, x, base - 1, w, 1, sh(cor, .5)); R(c, x, base - h, 2, h, sh(cor, .65)); R(c, x + w - 2, base - h, 2, h, sh(cor, .65));
    for (let i = 0; i < 3; i++) R(c, x + 4 + hash(sd + i) * (w - 10), base - h + 2 + hash(sd * 3 + i) * (h - 6), 3 + hash(i) * 4, 2, 'rgba(120,60,30,.35)'); if (nome) txt(c, nome, x + w / 2, base - h / 2 - 3, sh(cor, 1.6), { s: 1 }); }
  function lampiaoParede(c, x, y) { R(c, x - 1, y - 6, 3, 2, '#2a2a2e'); R(c, x - 3, y - 4, 7, 8, '#2a2a2e'); R(c, x - 2, y - 3, 5, 6, '#ffe6a0'); R(c, x - 2, y - 3, 2, 2, '#fffaf0'); R(c, x - 4, y + 4, 9, 1, '#2a2a2e'); }

  /* =====================================================================================
     68 · BAR VESÚBIO POR DENTRO (20h30): o bar mais famoso da praça. Paredes de lambri ocre, faixa de azulejo azul,
     piso xadrez, o balcão comprido com espelho e garrafas, chope tirado na torneira, gente comendo e jogando dominó,
     ventiladores girando, a TV com o jogo e, no fundo, a porta vermelha do PRIVADO com o leão de chácara.
     Pela janela grande, a praça de noite com a catedral iluminada.
     ===================================================================================== */
  const B68 = { BALCAO: 300, FUNDO: 1080, JAN: 880, TV: 620 };
  function fora68(c, w) { R(c, 0, 0, w, LH, '#1a2238'); skyline(c, w, 150, { predios: ['#2a3450', '#323c58', '#26304a'] }, 68, { min: 16, var: 26 }); janelasNoite(c, w, 150, 68, .3);
    const cx = Math.round(w * .55); R(c, cx - 40, 70, 80, 80, '#d8c8a0'); for (let j = 0; j < 20; j++) { const ww = Math.round(24 * Math.sqrt(1 - (j / 20) ** 2)); R(c, cx - ww, 70 - j, ww * 2, 1, j % 4 ? '#6a8a84' : '#4e6e68'); } R(c, cx - 1, 40, 2, 10, '#e8d090'); for (const tx of [cx - 46, cx + 34]) { R(c, tx, 50, 12, 100, '#e0d0a8'); R(c, tx + 3, 60, 6, 10, '#3a2a20'); R(c, tx + 3, 90, 6, 10, '#3a2a20'); }
    for (let i = 0; i < w; i += 3) R(c, i, 150, 2, 40, i % 9 ? '#2a3a2a' : '#1e2e22'); R(c, 0, 176, w, 60, '#3a3a40'); for (let i = 0; i < w; i += 40) { R(c, i + 10, 140, 2, 40, '#1a1a1e'); R(c, i + 6, 138, 10, 3, '#fff0c0'); } }
  function parede68(c, w) {
    paredeInterna(c, w, { cor: '#d8b878', rodape: 202, rodapeCor: '#4a2a14', tetoCor: '#5a3a1e', faixa: [146, '#1d4a8a'] }, 68);
    for (let x = 0; x < w; x += 12) { R(c, x, 22, 1, 124, 'rgba(120,70,20,.16)'); R(c, x + 1, 22, 1, 124, 'rgba(255,240,200,.08)'); } // lambri
    azulejo(c, 0, 149, w, 53, '#2c6ab8', '#f2efe6', 6); R(c, 0, 149, w, 1, '#ffffff');
    // janela grande pra praça (buraco)
    janela(c, B68.JAN, 56, 120, 80, '#5a3a20', { folhas: 4 }); R(c, B68.JAN - 6, 136, 132, 6, '#6a4428'); R(c, B68.JAN - 6, 136, 132, 1, '#a8784a');
    for (let k = 0; k < 4; k++) { const vx = B68.JAN + 6 + k * 30; R(c, vx, 128, 8, 8, '#a8502a'); for (let q = 0; q < 5; q++) R(c, vx + q * 2 - 1, 120 - (q % 2) * 3, 2, 8, pick(['#3a8a3a', '#5aa84a', '#2e6a2e'], q + k)); }
    // balcão: espelho, prateleiras, garrafas, letreiro e caixa registradora
    { const x = B68.BALCAO; R(c, x - 4, 40, 268, 100, '#4a2a14'); R(c, x - 4, 40, 268, 2, '#7a4a24'); R(c, x + 4, 46, 252, 52, '#7aa0b0'); for (let j = 0; j < 52; j += 2) R(c, x + 4, 46 + j, 252, 1, j % 6 ? 'rgba(255,255,255,.04)' : 'rgba(255,255,255,.1)'); for (let i = 0; i < 252; i += 38) linha(c, x + 4 + i, 46, x + 4 + i - 30, 98, 'rgba(255,255,255,.18)');
      prateleiraGarrafas(c, x + 6, 74, 248, 68); prateleiraGarrafas(c, x + 6, 96, 248, 69); prateleiraGarrafas(c, x + 6, 118, 248, 70); R(c, x + 4, 120, 252, 18, '#3a2010'); for (let k = 0; k < 10; k++) { R(c, x + 10 + k * 24, 124, 20, 12, '#5a3418'); R(c, x + 10 + k * 24, 124, 20, 1, '#8a5a30'); R(c, x + 19 + k * 24, 129, 3, 2, '#e8c24c'); }
      txt(c, 'BAR VESUBIO', x + 130, 26, '#f2d878', { s: 2 }); R(c, x + 40, 22, 180, 1, '#c8a040'); R(c, x + 40, 38, 180, 1, '#c8a040');
      // balcão da frente
      R(c, x - 12, 164, 284, 38, '#6a4428'); for (let i = 0; i < 284; i += 20) { R(c, x - 10 + i, 172, 16, 26, '#5a361c'); R(c, x - 10 + i, 172, 16, 1, '#8a5a30'); R(c, x - 10 + i, 197, 16, 1, '#3a2010'); } R(c, x - 14, 160, 288, 6, '#9a6a3a'); R(c, x - 14, 160, 288, 1, '#d8a868'); R(c, x - 14, 165, 288, 1, '#4a2a14'); R(c, x - 12, 198, 284, 4, '#c8a040'); R(c, x - 12, 198, 284, 1, '#f2d878');
      // chopeira, caixa registradora, pote de ovo colorido, petiscos
      R(c, x + 40, 144, 18, 16, '#c8c8d0'); R(c, x + 40, 144, 18, 2, '#ffffff'); for (let k = 0; k < 3; k++) { R(c, x + 43 + k * 5, 136, 2, 8, '#e8e8f0'); R(c, x + 42 + k * 5, 134, 4, 3, '#2a2a2e'); }
      R(c, x + 200, 142, 30, 18, '#3a3a40'); R(c, x + 202, 136, 26, 8, '#5a5a62'); R(c, x + 204, 138, 10, 4, '#7ae07a'); for (let k = 0; k < 8; k++) R(c, x + 203 + (k % 4) * 6, 146 + Math.floor(k / 4) * 5, 4, 3, '#c8c8d0');
      R(c, x + 110, 146, 14, 14, 'rgba(220,240,255,.5)'); for (let k = 0; k < 8; k++) R(c, x + 111 + (k % 4) * 3, 150 + Math.floor(k / 4) * 4, 3, 3, pick(['#e84a6a', '#4aa8e8', '#f2c94c', '#7ad87a'], k)); R(c, x + 108, 144, 18, 2, '#c8c8d0');
      for (let k = 0; k < 4; k++) { R(c, x + 140 + k * 14, 156, 10, 4, '#f2efe6'); R(c, x + 141 + k * 14, 154, 8, 2, pick(['#d89a4a', '#c8602a', '#e8c070'], k)); } }
    // quadros, cartazes antigos, a camisa do time, a bandeira do Brasil
    for (let k = 0; k < 8; k++) { const x = 24 + k * 150; if (x > B68.BALCAO - 50 && x < B68.BALCAO + 280) continue; if (x > B68.JAN - 50 && x < B68.JAN + 130) continue; if (x > B68.FUNDO - 50) continue;
      if (k % 3 === 0) quadro(c, x, 64, 34, 44, { moldura: '#6a4a24', foto: (g, qx, qy) => { R(g, qx, qy, 34, 44, '#c8b890'); R(g, qx + 12, qy + 8, 10, 10, '#a8784a'); R(g, qx + 11, qy + 6, 12, 4, '#2a1a10'); R(g, qx + 8, qy + 18, 18, 26, '#e8e2d2'); R(g, qx + 4, qy + 38, 26, 6, '#8a7a60'); } });
      else if (k % 3 === 1) cartaz(c, x, 60, 40, 50, pick(['#e8d8b0', '#f2e2c0'], k), k, '#c43c3a');
      else { R(c, x + 6, 66, 24, 30, '#e8e2d2'); for (let q = 0; q < 30; q += 6) R(c, x + 6, 66 + q, 24, 3, '#1a1a1a'); R(c, x, 66, 6, 10, '#e8e2d2'); R(c, x + 30, 66, 6, 10, '#e8e2d2'); R(c, x + 14, 70, 8, 6, '#c8a040'); } }
    { const x = 120; R(c, x, 40, 54, 36, '#2a8a3a'); for (let j = 0; j < 14; j++) R(c, x + 27 - 22 + j * 1.6, 44 + j, 44 - j * 3.2, 1, '#f2c94c'); for (let j = 0; j < 10; j++) R(c, x + 27 - Math.round(9 * Math.sqrt(1 - ((j - 5) / 5) ** 2)), 53 + j, Math.round(18 * Math.sqrt(1 - ((j - 5) / 5) ** 2)), 1, '#2a4aa8'); R(c, x + 19, 57, 16, 1, '#f2efe6'); }
    // TV no suporte
    { const x = B68.TV; R(c, x + 18, 30, 4, 14, '#2a2a2e'); R(c, x, 44, 44, 30, '#14161c'); R(c, x, 44, 44, 1, '#3a3a40'); R(c, x + 2, 46, 40, 26, '#0a0a0e'); }
    // porta do PRIVADO
    { const x = B68.FUNDO; R(c, x - 4, 92, 60, 110, '#2a1a10'); R(c, x, 96, 52, 106, '#7a1a1a'); for (let j = 0; j < 4; j++) { R(c, x + 6, 104 + j * 24, 18, 18, '#6a1414'); R(c, x + 28, 104 + j * 24, 18, 18, '#6a1414'); R(c, x + 6, 104 + j * 24, 18, 1, '#9a2a2a'); R(c, x + 28, 104 + j * 24, 18, 1, '#9a2a2a'); } R(c, x + 44, 150, 4, 4, '#e8c24c'); R(c, x, 96, 2, 106, '#9a2a2a');
      R(c, x - 2, 80, 56, 12, '#1a1a1a'); txt(c, 'PRIVADO', x + 26, 82, '#c84a3a', { s: 1 }); R(c, x + 18, 72, 16, 6, '#3a3a40'); }
    R(c, B68.FUNDO + 70, 22, w - B68.FUNDO - 70, 180, 'rgba(20,10,4,.25)');
    for (let j = 0; j < 12; j++) R(c, 0, 190 + j, w, 1, `rgba(0,0,0,${(j / 12 * .22).toFixed(3)})`); }
  function d68(c, s, t, camL) { HK.sky(c, { ...s, night: 1, sunT: null, moonT: .5 }, t, camL, {});
    por(c, camada('fora', larg(.4), LH, (g, w) => fora68(g, w)), camL, .4);
    // carro passando na praça, lá fora
    { const sx = ((t * 40) % (W() * .5 + 200)) - 100 - camL * .4 + B68.JAN * .4 - 60; if (visivel(sx, 40)) { R(c, sx, 168, 24, 6, '#c84a3a'); R(c, sx + 4, 164, 14, 4, '#a83a2a'); R(c, sx + 20, 169, 4, 2, '#fff2a0'); } }
    por(c, camada('parede', W(), LH, (g, w) => parede68(g, w)), camL, 1);
    por(c, camada('chao', W(), LH, (g, w) => { for (let y = 212, r = 0; y < LH; r++) { const hh = 4 + Math.floor(r * 1.3); for (let x = (r % 2) * 10; x < w; x += 20) { R(g, x, y, 10, hh, '#3a3230'); R(g, x + 10, y, 10, hh, '#d8cfbc'); R(g, x + 10, y, 10, 1, '#ffffff'); R(g, x, y, 10, 1, '#3a3a40'); } y += hh; } ruido(g, 0, 212, w, 58, ['rgba(255,255,255,.08)', 'rgba(0,0,0,.12)'], .1, 68); for (let j = 0; j < 58; j++) R(g, 0, 212 + j, w, 1, `rgba(40,20,10,${(j / 58 * .3).toFixed(3)})`); for (let i = 0; i < w / 40; i++) { const x = hash(i * 3.3) * w, y = 216 + hash(i * 1.9) * 48; R(g, x, y, 3, 1, pick(['#f2efe6', '#c8a040', '#7a3a1a'], i)); } }), camL, 1);
    // mesas com toalha xadrez e gente
    por(c, camada('mesas', W(), LH, (g, w) => { for (let k = 0; k < 8; k++) { const x = 30 + k * 150; if (x > B68.BALCAO - 70 && x < B68.BALCAO + 280) continue; if (x > B68.FUNDO - 70) continue; cadeira(g, x - 12, 212, '#6a3a1e', 1); cadeira(g, x + 46, 212, '#6a3a1e', -1); mesaXadrez(g, x, 212, 40); garrafa(g, x + 10, 196, '#c8a040'); garrafa(g, x + 26, 196, '#3a6a3a'); R(g, x + 16, 192, 6, 4, '#f2efe6'); oc(g, x - 12, 212, 64, .25); }
      for (let k = 0; k < 6; k++) { const x = B68.BALCAO + 10 + k * 44; R(g, x, 196, 10, 3, '#c43c3a'); R(g, x, 196, 10, 1, '#e86a5a'); R(g, x + 4, 199, 2, 13, '#3a3a40'); R(g, x + 1, 211, 8, 1, '#2a2a2e'); } }), camL, 1);
    // clientes: comendo, rindo, o cara do dominó batendo a pedra, a fumaça
    for (let k = 0; k < 8; k++) { const x = 30 + k * 150; if (x > B68.BALCAO - 70 && x < B68.BALCAO + 280) continue; if (x > B68.FUNDO - 70) continue; const sx = x - camL; if (!visivel(sx, 60)) continue;
      figurante(c, sx - 8, 204, t * (k % 2 ? 1.5 : .6), k + 680, { braco: k % 3 === 0 && Math.sin(t * 3 + k) > .6 }); figurante(c, sx + 50, 204, t * .8, k + 690);
      if (k % 3 === 0) { for (let q = 0; q < 5; q++) R(c, sx + 6 + q * 6, 194, 4, 2, '#f2efe6'); if (Math.sin(t * 3 + k) > .9) { R(c, sx + 18, 190, 4, 4, '#ffffff'); } }
      if (k % 2) fumaca(c, sx + 54, 186, t + k, 4, 24, '220,220,220', .35); }
    // garçom com bandeja indo e voltando, o barman enxugando copo
    { const per = 1000, u = ((t * 34) % (per * 2)), wx = u < per ? 80 + u : 80 + per * 2 - u, sx = wx - camL; if (visivel(sx, 20)) { figurante(c, sx, 214, t * 3, 7, { roupas: ['#f2efe6'] }); R(c, sx - 8, 192, 16, 2, '#c8c8d0'); R(c, sx - 5, 186, 3, 6, '#e8c24c'); R(c, sx + 1, 186, 3, 6, '#e8c24c'); R(c, sx - 5, 186, 3, 1, '#ffffff'); R(c, sx + 1, 186, 3, 1, '#ffffff'); } }
    { const sx = B68.BALCAO + 160 - camL; if (visivel(sx, 20)) { figurante(c, sx, 162, t * 2, 3, { roupas: ['#f2efe6'] }); const m = Math.round(Math.sin(t * 6) * 2); R(c, sx + 4 + m, 146, 4, 5, '#d8eef8'); R(c, sx + 3 + m, 147, 6, 3, '#e8e2d2'); } }
    // TV: o jogo (campo, linha, bola correndo, placar)
    { const sx = B68.TV - camL; if (visivel(sx, 50)) { R(c, sx + 2, 46, 40, 26, '#2a8a3a'); for (let k = 0; k < 40; k += 8) R(c, sx + 2 + k, 46, 4, 26, '#329a42'); R(c, sx + 22, 46, 1, 26, '#e8f2e8'); const bx = sx + 22 + Math.round(Math.sin(t * 1.3) * 14), by = 58 + Math.round(Math.sin(t * 2.1) * 6); R(c, bx, by, 2, 2, '#ffffff'); for (let k = 0; k < 4; k++) R(c, sx + 8 + k * 9 + Math.round(Math.sin(t * 2 + k) * 3), 54 + (k % 2) * 8, 2, 4, k < 2 ? '#e8e2d2' : '#c43c3a'); R(c, sx + 2, 46, 16, 5, '#1a1a1e'); txt(c, '2x1', sx + 10, 46, '#ffffff', { s: 1 }); if (Q(t, 8) % 2) R(c, sx + 2, 46, 40, 26, 'rgba(255,255,255,.04)'); } }
    for (let k = 0; k < 6; k++) { const sx = 120 + k * 210 - camL; if (visivel(sx, 30)) ventilador(c, sx, 30, t, k); }
    for (let k = 0; k < 7; k++) { const sx = 60 + k * 180 - camL; if (visivel(sx, 20)) lampadaTeto(c, sx + Math.round(Math.sin(t * .6 + k) * 1), 12, 46, true); }
    for (let k = 0; k < 4; k++) { const sx = B68.BALCAO + 20 + k * 60 - camL; if (visivel(sx) && Math.sin(t * 2 + k * 1.7) > .9) { R(c, sx, 80, 1, 3, '#ffffff'); R(c, sx - 1, 81, 3, 1, '#ffffff'); } }
    // leão de chácara na porta, braços cruzados; o letreiro de neon CHOPP piscando
    { const sx = B68.FUNDO - 18 - camL; if (visivel(sx, 30)) { figurante(c, sx, 214, 0, 4, { roupas: ['#1a1a1e'], esc: 1.2 }); R(c, sx - 4, 192, 9, 2, '#8a5a3c'); } }
    { const sx = 40 - camL; if (visivel(sx, 40)) { const on = !(Q(t, 7) % 23 === 0); txt(c, 'CHOPP', sx + 30, 120, on ? '#ff6a8a' : '#5a2a3a', { s: 1 }); R(c, sx + 12, 118, 36, 1, on ? '#ff6a8a' : '#5a2a3a'); R(c, sx + 12, 128, 36, 1, on ? '#ff6a8a' : '#5a2a3a'); } }
    // gato no parapeito da janela
    { const sx = B68.JAN + 100 - camL; if (visivel(sx, 20)) { R(c, sx, 130, 10, 6, '#2a2a2e'); R(c, sx + 8, 126, 5, 5, '#2a2a2e'); R(c, sx + 8, 125, 1, 2, '#2a2a2e'); R(c, sx + 12, 125, 1, 2, '#2a2a2e'); const rab = Math.round(Math.sin(t * 2) * 2); R(c, sx - 3, 128 + rab, 4, 2, '#2a2a2e'); if (Q(t, .8) % 6) { R(c, sx + 9, 128, 1, 1, '#e8f060'); R(c, sx + 11, 128, 1, 1, '#e8f060'); } } }
  }
  const luz68 = (g, s, t, camL) => { for (let k = 0; k < 7; k++) { const sx = 60 + k * 180 - camL; if (visivel(sx, 80)) brilho(g, sx, 52, 70, '255,210,140', .5); }
    { const sx = B68.TV + 22 - camL; if (visivel(sx, 50)) brilho(g, sx, 60, 40, '140,220,160', .25 + Math.sin(t * 7) * .05); }
    { const sx = 70 - camL; if (visivel(sx, 50) && Q(t, 7) % 23) brilho(g, sx, 124, 40, '255,90,130', .35); }
    { const sx = B68.FUNDO + 26 - camL; if (visivel(sx, 50)) brilho(g, sx, 74, 26, '255,60,40', .5); }
    { const sx = B68.BALCAO + 130 - camL; if (visivel(sx, 160)) brilho(g, sx, 80, 120, '255,220,170', .25); } };
  HD[68] = { draw: d68, lights: luz68, luzFixa: true, interact: [['lever', 2300, 'luzes']] };

  /* =====================================================================================
     69 · RUA JORGE AMADO (16h30): a rua dos sobrados coloridos, a Casa de Cultura amarela, a livraria com livros na calçada,
     a sorveteria, bandeirinhas cruzando a rua, o morro com casinhas ao fundo e a cúpula da catedral espiando.
     ===================================================================================== */
  const R69 = { CASA: 900, LIVRARIA: 1500, SORVETE: 380 };
  function d69(c, s, t, camL) { HK.sky(c, s, t, camL, {});
    por(c, camada('morro', larg(.08), LH, (g, w) => { morroCasas(g, w, 120, 70, { mato: '#7aa06a', casas: ['#e8d8c0', '#f2c8a0', '#d8e8f0', '#f2efe6', '#e8b8a8'], pe: 30 }, 69); }), camL, .08);
    por(c, camada('telhados', larg(.25), LH, (g, w) => { for (let x = -20; x < w; x += 36 + Math.floor(hash(x) * 20)) { const h = 30 + hash(x * 3) * 26, cw = 34 + hash(x) * 20; R(g, x, 150 - h, cw, h + 10, pick(['#e8c8a0', '#d8e0e8', '#f2d8c8', '#e8e0c8'], x)); telhado(g, x - 3, 150 - h - 8, cw + 6, 8, pick(['#a8482a', '#b85a3a', '#8a3a24'], x * 3)); for (let k = 0; k < 2; k++) R(g, x + 6 + k * 14, 150 - h + 8, 6, 8, '#3a4a5a'); } const cx = Math.round(w * .62); for (let j = 0; j < 22; j++) { const ww = Math.round(24 * Math.sqrt(1 - (j / 22) ** 2)); R(g, cx - ww, 100 - j, ww * 2, 1, j % 4 ? '#7a9a92' : '#4e6e68'); R(g, cx - ww, 100 - j, Math.max(1, Math.round(ww * .4)), 1, '#a8c4bc'); } R(g, cx - 26, 100, 52, 30, '#efe6d2'); R(g, cx, 66, 1, 12, '#d8c890'); }), camL, .25);
    por(c, camada('rua', W(), LH, (g, w) => {
      const cores = ['#f2c94c', '#e86a5a', '#4aa8c8', '#7ac87a', '#e88ab8', '#f2a04a', '#8a7ac8', '#5ac8b0'];
      let x = 0, i = 0; while (x < w) { const bw = 70 + Math.floor(hash(i * 3.1) * 50); if (Math.abs(x + bw / 2 - R69.CASA - 70) < 120) { x = R69.CASA + 160; continue; }
        sobrado(g, x, 212, bw, hash(i) > .5 ? 3 : 2, pick(cores, i * 5 + 1), i + 690, { loja: hash(i * 7) > .5, sacada: hash(i * 5) > .4, ano: 1900 + Math.floor(hash(i) * 40) }); x += bw + 2; i++; }
      // Casa de Cultura Jorge Amado
      { const cx = R69.CASA; sobrado(g, cx, 212, 140, 3, '#f2c94c', 4, { sacada: true, ano: 1926, venezianas: '#2a6a4a' }); R(g, cx + 20, 104, 100, 12, '#f2efe6'); txt(g, 'CASA DE CULTURA', cx + 70, 106, '#5a3a20', { s: 1 }); R(g, cx + 40, 118, 60, 8, '#f2efe6'); txt(g, 'JORGE AMADO', cx + 70, 119, '#5a3a20', { s: 1 }); }
      // livraria com toldo e livros na calçada
      { const lx = R69.LIVRARIA; for (let k = 0; k < 3; k++) { R(g, lx + 8 + k * 22, 192, 18, 20, '#6a4428'); for (let q = 0; q < 3; q++) for (let b = 0; b < 6; b++) R(g, lx + 9 + k * 22 + b * 3, 193 + q * 6, 2, 5, pick(['#c84a3a', '#3a6ab8', '#e8c040', '#3a8a5a', '#8a4aa8', '#e8e2d2'], b + q * 3 + k)); } R(g, lx, 172, 80, 4, '#3a6a4a'); txt(g, 'LIVRARIA', lx + 40, 164, '#2a4a3a', { s: 1 }); }
      // sorveteria
      { const sx = R69.SORVETE; R(g, sx, 186, 26, 26, '#e8e2e8'); R(g, sx, 186, 26, 2, '#ffffff'); for (let k = 0; k < 4; k++) R(g, sx + 3 + k * 6, 189, 4, 6, pick(['#f2a0c0', '#f2e0a0', '#8a5a3a', '#a0e0c0'], k)); R(g, sx + 2, 196, 22, 1, '#c8c8d0'); txt(g, 'SORVETE', sx + 13, 178, '#c84a7a', { s: 1 }); }
      for (let x2 = 0; x2 < w; x2 += 120) { R(g, x2 + 40, 196, 2, 16, '#2a2a2e'); R(g, x2 + 37, 196, 8, 1, '#2a2a2e'); } }), camL, 1);
    por(c, camada('chao', W(), LH, (g, w) => { chao(g, 'paralelepipedo', 69, {}); R(g, 0, 212, w, 4, '#c8c0b0'); R(g, 0, 212, w, 1, '#e8e2d6'); R(g, 0, 215, w, 1, '#8a8478'); }), camL, 1);
    // bandeirinhas cruzando a rua
    for (let k = 0; k < 6; k++) { const sx = k * 420 - camL; if (visivel(sx, 420)) bandeirinhas(c, sx, sx + 400, 120, t, k + 69, 18); }
    // pessoas: turista com câmera, vendedor de cocada, menino de bicicleta, casal passeando
    cada(camL, 110, 20, 30, (sx, i) => { if (hash(i * 3) < .45) return; const dir = i % 2 ? 1 : -1, anda = ((t * 12 * dir) % 110 + 110) % 110 - 55; figurante(c, sx + anda, 222, t * 3, i + 691); });
    { const per = W() + 200, wx = (t * 70) % per - 100, sx = wx - camL; if (visivel(sx, 30)) { const p = Q(t, 8) % 2; R(c, sx - 8, 216, 5, 5, '#1a1a1e'); R(c, sx + 6, 216, 5, 5, '#1a1a1e'); R(c, sx - 7, 217, 3, 3, '#5a5a62'); R(c, sx + 7, 217, 3, 3, '#5a5a62'); linha(c, sx - 6, 218, sx + 2, 210, '#c84a3a'); linha(c, sx + 2, 210, sx + 8, 218, '#c84a3a'); figurante(c, sx + 1, 212, t * 4, 12, { esc: .8 }); R(c, sx - 2 + p, 216, 2, 2, '#3a3a40'); } }
    { const sx = R69.SORVETE + 40 - camL; if (visivel(sx, 30)) { figurante(c, sx, 218, t, 9, { braco: Math.sin(t * 2) > 0 }); R(c, sx + 5, 200 + (Math.sin(t * 2) > 0 ? -4 : 0), 2, 4, '#f2a0c0'); } }
    cachorro(c, ((t * 8) % 400) + 1200 - camL, 220, t, 6, '#c8a070');
    { const sx = R69.CASA + 70 - camL; if (visivel(sx, 40)) { figurante(c, sx - 20, 222, 0, 30, { roupas: ['#e8c040'] }); R(c, sx - 16, 202, 6, 4, '#2a2a2e'); if (Q(t, .5) % 7 === 0) brilho(c, sx - 13, 203, 10, '255,255,255', .9); } }
  }
  HD[69] = { draw: d69, lights: () => {},
    fora: true, rua: true, poeira: '#b8a890', firma: { evita: [[R69.CASA - 60, R69.CASA + 180]], outdoorY: [96, 104] }, lamp: { tipo: 'colonial', passo: 170, ini: 90, y: 160 },
    interact: [['puddle', 2200, 60], ['lever', 4400, 'luzes']],
    frente: (c, t, camL) => cada(camL, 260, 60, 30, (sx, i) => { if (hash(i * 5) > .5) return; R(c, sx, 246, 14, 24, '#a8502a'); R(c, sx, 246, 14, 2, '#c8703a'); for (let k = 0; k < 7; k++) { const a = Math.sin(t * 1.4 + k + i) * 1; R(c, sx + 1 + k * 2 + a, 232 - (k % 3) * 4, 2, 14, pick(['#2e6a2e', '#3a8a3a', '#4a9a3a'], k)); } R(c, sx + 4, 228, 3, 3, '#e84a6a'); }, 1.25) };

  /* =====================================================================================
     70 · MERCADO E FEIRA (8h12): o Mercado Municipal art déco, bancas com lona listrada de cacau, jaca, banana, peixe e
     farinha, caminhão descarregando, feirantes gritando, urubus no telhado, carrinho de mão e muita gente.
     ===================================================================================== */
  const M70 = { MERCADO: 1100 };
  function mercado(c, x, base) { const F = '#e8dcc0', Fs = '#c8b898', Fl = '#fffaf0', w = 300, h = 120, top = base - h;
    R(c, x - 1, top - 1, w + 2, h + 1, '#8a7a60'); reboco(c, x, top, w, h, F, 70); R(c, x, top, w, 3, Fl);
    for (let j = 0; j < 26; j++) R(c, x + w / 2 - 50 + j * 2, top - 26 + j, 100 - j * 4, 1, j % 5 ? F : Fs); txt(c, 'MERCADO MUNICIPAL', x + w / 2, top + 10, '#6a4a2a', { s: 1 }); txt(c, '1937', x + w / 2, top - 18, '#8a7a60', { s: 1 });
    for (let k = 0; k < 6; k++) { const ax = x + 14 + k * 48; R(c, ax, top + 30, 36, h - 30, '#3a2a20'); for (let j = 0; j < 18; j++) { const ww = Math.round(18 * Math.sqrt(1 - (j / 18) ** 2)); R(c, ax + 18 - ww, top + 30 - j, ww * 2, 1, '#3a2a20'); } for (let q = 0; q < 36; q += 4) R(c, ax + q, top + 30, 1, h - 30, '#5a4a3a'); for (let q = 0; q < h - 30; q += 8) R(c, ax, top + 30 + q, 36, 1, '#5a4a3a'); R(c, ax - 3, top + 12, 2, h - 12, Fs); R(c, ax + 37, top + 12, 2, h - 12, Fl); }
    for (let k = 0; k < 7; k++) R(c, x + 4 + k * 48, top + 20, 6, h - 20, Fl); R(c, x - 4, top + 22, w + 8, 3, Fs); oc(c, x, base, w); }
  function banca(c, x, base, w, P, t, sd) { lona(c, x + 6, base - 50, w, P.lona[0], P.lona[1], t, sd); R(c, x, base - 42, 2, 42, '#6a4a2a'); R(c, x + w - 2, base - 42, 2, 42, '#6a4a2a');
    R(c, x, base - 18, w, 4, '#8a6440'); R(c, x, base - 18, w, 1, '#b08a5a'); R(c, x + 2, base - 14, w - 4, 14, '#6a4a2a'); for (let i = 4; i < w - 4; i += 8) R(c, x + i, base - 14, 1, 14, '#4a3018');
    for (let i = 2; i < w - 4; i += 4) { const cor = pick(P.prod, i + sd), yy = base - 21 - (hash(i + sd) * 3 | 0); R(c, x + i, yy, P.tam || 4, 3, cor); R(c, x + i, yy, 1, 1, sh(cor, 1.4)); R(c, x + i, yy + 2, P.tam || 4, 1, sh(cor, .7)); }
    if (P.pendura) for (let i = 6; i < w - 6; i += 10) { R(c, x + i, base - 42, 1, 6, '#3a3a3a'); P.pendura(c, x + i, base - 36, i); }
    if (P.placa) { R(c, x + w / 2 - 14, base - 34, 28, 9, '#f2efe6'); R(c, x + w / 2 - 14, base - 34, 28, 1, '#ffffff'); txt(c, P.placa, x + w / 2, base - 33, '#c43c3a', { s: 1 }); } oc(c, x, base, w); }
  const BANCAS = [
    { lona: ['#c43c3a', '#f2efe6'], prod: ['#c8701a', '#e8a030', '#a85a1a'], placa: 'CACAU', tam: 5 },
    { lona: ['#2a7ac8', '#f2efe6'], prod: ['#c8c8d0', '#9aa8b8', '#e8e8f0'], placa: 'PEIXE', pendura: (c, x, y, i) => { R(c, x - 2, y, 4, 9, '#a8b8c8'); R(c, x - 1, y + 1, 1, 6, '#e8f0f8'); R(c, x - 3, y + 8, 6, 2, '#8a9aa8'); } },
    { lona: ['#3aa86a', '#f2c94c'], prod: ['#f2d040', '#e8c030', '#a8c040'], placa: 'BANANA', pendura: (c, x, y, i) => { for (let k = 0; k < 4; k++) R(c, x - 3 + k * 2, y + k, 2, 7, k % 2 ? '#f2d040' : '#d8b830'); } },
    { lona: ['#f2a04a', '#f2efe6'], prod: ['#e8d8a8', '#f2e8c8', '#d8c890'], placa: 'FARINHA', tam: 6 },
    { lona: ['#8a4aa8', '#f2efe6'], prod: ['#7aa83a', '#5a8a2a', '#c8d040'], placa: 'JACA', tam: 6 },
    { lona: ['#e86a5a', '#f2c94c'], prod: ['#e84a3a', '#f2a030', '#5aa84a', '#c83a6a'], placa: 'FRUTA' }];
  function d70(c, s, t, camL) { HK.sky(c, s, t, camL, {});
    por(c, camada('longe', larg(.08), LH, (g, w) => { skyline(g, w, 140, { predios: ['#d8dce0', '#e8e0d0', '#c8d0d8'] }, 70, { min: 14, var: 34 }); morroCasas(g, w, 150, 40, { mato: '#8aa878', casas: ['#e8d8c0', '#f2c8a0', '#f2efe6'], pe: 20 }, 70); }), camL, .08);
    por(c, camada('casario', larg(.3), LH, (g, w) => { for (let x = -10, i = 0; x < w; i++) { const bw = 50 + Math.floor(hash(i * 4.1) * 40); sobrado(g, x, 196, bw, 2, pick(['#e8b878', '#c8d8c0', '#e8c8c8', '#d8d0b8', '#b8c8d8'], i), i + 700, { ah: 24, frontao: false }); x += bw + 4; } for (let j = 0; j < 12; j++) R(g, 0, 184 + j, w, 1, `rgba(220,226,232,${(j / 12 * .5).toFixed(3)})`); }), camL, .3);
    por(c, camada('meio', W(), LH, (g, w) => { mercado(g, M70.MERCADO, 212);
      for (let k = 0, x = 60; x < w - 80; k++) { if (Math.abs(x - M70.MERCADO - 150) < 200) { x = M70.MERCADO + 360; continue; } banca(g, x, 212, 64, BANCAS[k % BANCAS.length], 0, k + 70); x += 84 + Math.floor(hash(k) * 30); }
      for (let i = 0; i < w / 60; i++) { const x = hash(i * 7.7) * w; caixote(g, x, 212, 16, 10, '#a87a4a', i, hash(i) > .5 ? ['#e84a3a', '#f2a030', '#5aa84a'] : null); if (hash(i * 3) > .6) caixote(g, x + 2, 202, 12, 8, '#b88a5a', i + 1); } }), camL, 1);
    // lonas balançando por cima (vivas)
    { let k = 0, x = 60; while (x < W() - 80) { if (Math.abs(x - M70.MERCADO - 150) < 200) { x = M70.MERCADO + 360; continue; } const sx = x - camL; if (visivel(sx, 80)) lona(c, sx + 6, 162, 64, BANCAS[k % BANCAS.length].lona[0], BANCAS[k % BANCAS.length].lona[1], t, k); x += 84 + Math.floor(hash(k) * 30); k++; } }
    // urubus no telhado do mercado, pombos no chão
    for (let k = 0; k < 4; k++) { const sx = M70.MERCADO + 40 + k * 70 - camL; if (visivel(sx, 20)) urubu(c, sx, 90, t, k); }
    por(c, camada('chao', W(), LH, (g, w) => { chao(g, 'paralelepipedo', 70, {}); for (let i = 0; i < w / 10; i++) { const x = hash(i * 2.3) * w, y = 216 + hash(i * 4.7) * 50; R(g, x, y, 3, 2, pick(['#c8a030', '#5aa84a', '#e84a3a', '#a87a4a', '#f2e8c8'], i)); R(g, x, y + 2, 3, 1, 'rgba(0,0,0,.2)'); } for (let i = 0; i < 6; i++) { const x = 200 + i * 400; R(g, x, 236, 40, 4, 'rgba(60,80,100,.35)'); R(g, x + 6, 236, 20, 1, 'rgba(255,255,255,.3)'); } }), camL, 1);
    // feirantes gritando atrás das bancas e fregueses passando
    { let k = 0, x = 60; while (x < W() - 80) { if (Math.abs(x - M70.MERCADO - 150) < 200) { x = M70.MERCADO + 360; continue; } const sx = x + 32 - camL; if (visivel(sx, 40)) { figurante(c, sx, 196, t * 4, k + 701, { braco: Math.sin(t * 4 + k) > .3 }); if (Math.sin(t * 4 + k) > .3) { R(c, sx + 6, 172, 3, 1, '#f2efe6'); R(c, sx + 8, 170, 3, 1, '#f2efe6'); } } x += 84 + Math.floor(hash(k) * 30); k++; } }
    cada(camL, 70, 20, 30, (sx, i) => { if (hash(i * 3) < .3) return; const dir = i % 2 ? 1 : -1, anda = ((t * 9 * dir) % 70 + 70) % 70 - 35; figurante(c, sx + anda, 222 + (i % 3) * 4, t * 3, i + 710); if (i % 4 === 0) R(c, sx + anda + 4, 208 + (i % 3) * 4, 5, 6, pick(['#e8e2d2', '#c84a3a', '#3a8a5a'], i)); });
    // carregador com carrinho de mão cheio de jaca
    { const per = W() + 300, wx = (t * 26) % per - 150, sx = wx - camL; if (visivel(sx, 40)) { figurante(c, sx, 226, t * 4, 33); R(c, sx + 6, 214, 24, 8, '#8a8a90'); R(c, sx + 6, 214, 24, 1, '#c8c8d0'); for (let k = 0; k < 4; k++) oval(c, sx + 10 + k * 5, 212, 3, 3, '#7aa83a'); disco(c, sx + 28, 224, 3, '#2a2a2e'); linha(c, sx + 4, 216, sx + 6, 214, '#5a3a20'); } }
    // caminhão descarregando
    { const sx = 300 - camL; if (visivel(sx, 80)) { R(c, sx, 180, 70, 30, '#3a6ab8'); R(c, sx, 180, 70, 2, '#6a9ae8'); for (let k = 0; k < 7; k++) R(c, sx + 4 + k * 10, 184, 8, 22, '#2a5aa8'); R(c, sx + 70, 190, 24, 20, '#e8e2d2'); R(c, sx + 80, 192, 12, 8, '#4a6a8a'); for (const wx2 of [sx + 14, sx + 50, sx + 84]) { disco(c, wx2, 212, 5, '#1a1a1e'); disco(c, wx2, 212, 2, '#8a8a90'); } for (let k = 0; k < 5; k++) caixote(c, sx + 4 + k * 13, 180, 12, 8, '#a87a4a', k, ['#e84a3a', '#f2a030']); figurante(c, sx - 10, 214, t * 3, 44, { braco: Math.sin(t * 2) > 0 }); } }
  }
  HD[70] = { draw: d70, lights: () => {}, fora: true, rua: true, poeira: '#c8b080', firma: { evita: [[M70.MERCADO - 40, M70.MERCADO + 340]], outdoorY: [96, 104] }, lamp: { tipo: 'poste', passo: 220, ini: 110, y: 150 },
    interact: [['puddle', 1200, 60], ['puddle', 3600, 70], ['lever', 4600, 'luzes']] };

  /* =====================================================================================
     71 · PORTO DO MALHADO (10h30): o navio de carga atracado, os guindastes pórtico trazendo contêiner, pilhas de
     contêineres coloridos, empilhadeira, estivadores de capacete, caminhões, cabeços de amarração e gaivotas.
     ===================================================================================== */
  const P71 = { NAVIO: 700, GUIND: [520, 900, 2100], PILHAS: [1300, 1700, 2500] };
  function d71(c, s, t, camL) { HK.sky(c, s, t, camL, {});
    por(c, camada('longe', larg(.05), LH, (g, w) => { ilha(g, Math.round(w * .3), 112, 140, 20, { mata: '#7a9a8a' }, 71); ilha(g, Math.round(w * .78), 112, 90, 14, { mata: '#8aa898' }, 72); }), camL, .05);
    mar(c, s, t, camL, 112, 206, MAR.aberto, { k: .1 }); gaivotas(c, t, camL, 10, 71, 30, 120);
    for (let i = 0; i < 3; i++) { const sx = 300 + i * 600 + Math.sin(t * .05 + i) * 20 - camL * .12; if (visivel(sx, 120)) navio(c, sx, 124 + i * 4, 90 + i * 20, t, i + 71); }
    for (let i = 0; i < 4; i++) { const sx = 160 + i * 420 + ((t * (4 + i)) % 300) - camL * .2; if (visivel(sx, 30)) barco(c, sx, 150 + (i % 2) * 14, 14, pick(['#e8b030', '#c84a3a', '#f2efe6'], i), t, i + 71, { cabine: true }); }
    // o navio grande atracado (k 1), casco, contêineres no convés, ponte de comando, chaminé
    por(c, camada('navio', W(), LH, (g, w) => { const x = P71.NAVIO - 260, L = 620, base = 202; R(g, x, base - 40, L, 40, '#2a3a5a'); R(g, x, base - 40, L, 2, '#4a5a7a'); R(g, x, base - 12, L, 12, '#a8302a'); R(g, x, base - 12, L, 1, '#c84a3a'); for (let i = 0; i < L; i += 14) R(g, x + i, base - 38, 1, 26, '#22304a'); for (let j = 0; j < 20; j++) R(g, x + L + j * .2, base - 40 + j * 2, 18 - j, 2, '#2a3a5a'); txt(g, 'MV ITABUNA', x + L - 60, base - 32, '#e8e2d2', { s: 1 }); R(g, x + 30, base - 34, 8, 8, '#1a2238'); disco(g, x + 34, base - 30, 3, '#5a6a8a');
      for (let k = 0; k < 9; k++) for (let j = 0; j < 3; j++) conteiner(g, x + 120 + k * 46, base - 40 - j * 14, 44, 14, pick(['#c84a2a', '#2a6ab8', '#3a8a4a', '#d8a020', '#8a3a8a', '#e8e2d2', '#5a6a7a'], k * 3 + j), k * 3 + j);
      R(g, x + 20, base - 110, 80, 70, '#f2efe6'); R(g, x + 20, base - 110, 80, 2, '#ffffff'); for (let j = 0; j < 4; j++) for (let k = 0; k < 6; k++) R(g, x + 26 + k * 12, base - 102 + j * 16, 8, 6, '#3a4a5a'); R(g, x + 10, base - 116, 100, 6, '#e8e2d2'); R(g, x + 40, base - 140, 20, 24, '#c43c3a'); R(g, x + 40, base - 140, 20, 4, '#1a1a1a'); R(g, x + 70, base - 130, 2, 16, '#3a3a40'); R(g, x + 64, base - 130, 14, 2, '#3a3a40'); }), camL, 1);
    { const sx = P71.NAVIO - 210 - camL; if (visivel(sx, 40)) fumaca(c, sx, 52, t, 6, 50, '90,90,96', .45); }
    // guindastes pórtico com o carrinho correndo e o contêiner pendurado
    for (let k = 0; k < P71.GUIND.length; k++) { const sx = P71.GUIND[k] - camL; if (!visivel(sx, 120)) continue; const u = (Math.sin(t * .25 + k * 2) + 1) / 2, cabo = 30 + Math.round((Math.sin(t * .5 + k) + 1) * 30); guindaste(c, sx, 214, 150, -50 + u * 130, k % 2 ? '#e8a020' : '#3a7ac8', cabo, (cx, cy) => conteiner(c, cx - 22, cy + 14, 44, 14, pick(['#c84a2a', '#3a8a4a', '#d8a020'], k), k)); }
    por(c, camada('cais', W(), LH, (g, w) => { R(g, 0, 200, w, 4, '#1e5a80'); for (let x = 0; x < w; x += 6) R(g, x + (x % 12 ? 0 : 2), 201, 3, 1, '#4a8ab0'); R(g, 0, 204, w, 8, '#8a8a84'); R(g, 0, 204, w, 1, '#b8b8b0'); for (let x = 0; x < w; x += 24) R(g, x, 204, 1, 8, '#6a6a64'); for (let x = 30; x < w; x += 90) { R(g, x, 203, 8, 8, '#1a1a1e'); R(g, x + 2, 205, 4, 4, '#3a3a40'); } for (const px2 of P71.PILHAS) for (let k = 0; k < 4; k++) for (let j = 0; j < 3 + (k % 2); j++) conteiner(g, px2 + k * 46, 212 - j * 16, 44, 16, pick(['#c84a2a', '#2a6ab8', '#3a8a4a', '#d8a020', '#8a3a8a', '#5a6a7a', '#e86a2a'], px2 + k * 3 + j), px2 + k + j, j === 0 && k === 1 ? 'CACAU' : '');
      for (let x = 40; x < w; x += 160) { R(g, x, 204, 8, 8, '#2a2a2e'); R(g, x - 2, 202, 12, 3, '#3a3a40'); R(g, x + 1, 202, 2, 1, '#6a6a70'); } // cabeços
      for (let k = 0; k < 3; k++) { const x = 3000 - 400 + k * 120; R(g, x, 150, 80, 62, '#a8a8a0'); R(g, x, 150, 80, 2, '#d8d8d0'); for (let q = 0; q < 80; q += 4) R(g, x + q, 152, 1, 60, '#8a8a84'); R(g, x + 20, 180, 40, 32, '#3a3a40'); } }), camL, 1);
    por(c, camada('chao', W(), LH, (g, w) => { chao(g, 'cais', 71, {}); for (let x = 0; x < w; x += 4) R(g, x, 212, 2, 2, x % 8 ? '#f2c94c' : '#1a1a1e'); }), camL, 1);
    // empilhadeira indo e vindo, caminhão, estivadores de capacete
    { const per = 700, u = (t * 30) % (per * 2), wx = 1200 + (u < per ? u : per * 2 - u), dir = u < per ? 1 : -1, sx = wx - camL; if (visivel(sx, 40)) { R(c, sx, 198, 22, 14, '#e8b020'); R(c, sx, 198, 22, 2, '#f2d050'); R(c, sx + 4, 188, 12, 10, 'rgba(160,200,230,.5)'); R(c, sx + 4, 186, 14, 2, '#2a2a2e'); const fx = dir > 0 ? sx + 24 : sx - 6; R(c, fx, 176, 2, 36, '#3a3a40'); R(c, fx - 2, 206, 8, 2, '#3a3a40'); conteiner(c, dir > 0 ? fx + 2 : fx - 18, 206, 20, 10, '#c84a2a', 3); disco(c, sx + 5, 212, 4, '#1a1a1e'); disco(c, sx + 18, 212, 4, '#1a1a1e'); figurante(c, sx + 10, 200, t, 15, { roupas: ['#e86a2a'], esc: .8 }); R(c, sx + 7, 182, 6, 2, '#f2d040'); } }
    cada(camL, 140, 30, 20, (sx, i) => { if (hash(i * 3) < .5) return; const anda = Math.sin(t * .4 + i) * 30; figurante(c, sx + anda, 222, t * 3, i + 711, { roupas: ['#e86a2a', '#f2d040'] }); R(c, sx + anda - 2, 200, 6, 2, pick(['#f2d040', '#f2efe6'], i)); });
    { const per = W() + 300, wx = W() - ((t * 45) % per), sx = wx - camL; if (visivel(sx, 120)) { conteiner(c, sx + 30, 200, 90, 24, '#2a6ab8', 9, 'CACAU DOURADO'); R(c, sx, 186, 30, 22, '#e8e2d2'); R(c, sx + 4, 190, 14, 8, '#4a6a8a'); for (const wx2 of [sx + 10, sx + 50, sx + 100]) { disco(c, wx2, 212, 5, '#1a1a1e'); disco(c, wx2, 212, 2, '#8a8a90'); } } }
  }
  HD[71] = { draw: d71, lights: (g, s, t, camL) => { for (const gx of P71.GUIND) { const sx = gx - camL; if (visivel(sx, 120)) brilho(g, sx - 4, 28, 12, '255,60,40', Math.floor(t * 1.5) % 2 ? .5 * noiteK(s) + .1 : .05); } },
    fora: true, agua: [112, 206], poeira: '#a8a090', firma: { evita: [[P71.NAVIO - 280, P71.NAVIO + 380]], outdoorY: [96, 104] }, lamp: { tipo: 'poste', passo: 260, ini: 130, y: 120 },
    interact: [['puddle', 2400, 70], ['lever', 5600, 'luzes']] };

  /* =====================================================================================
     72 · ARMAZÉM DO PORTO (21h, por dentro): o galpão da Firma. Arcos de ferro, claraboias mostrando a noite, sacaria e caixas
     carimbadas CACAU DOURADO, contêiner aberto, empilhadeira parada, correntes, lâmpadas balançando e a mesa do mapa (MESA).
     Vigias com lanterna fazendo a ronda (o facho anda), ratos correndo.
     ===================================================================================== */
  const A72 = { MESA: 1300 };
  function parede72(c, w) { R(c, 0, 0, w, LH, '#3a3e44');
    for (let x = 0; x < w; x += 4) R(c, x, 20, 2, 182, x % 8 ? '#40454c' : '#34383e'); ruido(c, 0, 20, w, 182, ['#2e3238', '#4a4e56', '#5a3e2a'], .06, 72);
    for (let x = 60; x < w; x += 180) { janela(c, x, 26, 100, 22, '#2a2e34', { folhas: 5 }); }
    for (let x = 0; x < w; x += 180) { for (let j = 0; j < 30; j++) { const u = j / 30; R(c, x + Math.round(u * 90), 20 + Math.round(Math.sin(u * Math.PI) * -12) + 14, 4, 2, '#5a5e66'); R(c, x + 180 - Math.round(u * 90), 20 + Math.round(Math.sin(u * Math.PI) * -12) + 14, 4, 2, '#5a5e66'); } R(c, x - 3, 20, 6, 192, '#4a4e56'); R(c, x - 3, 20, 2, 192, '#6a6e76'); for (let y = 30; y < 200; y += 16) { R(c, x - 3, y, 6, 1, '#2a2e34'); R(c, x - 2, y + 1, 1, 1, '#8a8e96'); } }
    R(c, 0, 12, w, 10, '#2a2e34'); R(c, 0, 21, w, 1, '#5a5e66');
    for (let x = 40; x < w; x += 240) { R(c, x, 70, 70, 26, '#c8a020'); R(c, x + 2, 72, 66, 22, '#1a1a1e'); txt(c, 'CACAU', x + 35, 74, '#c8a020', { s: 1 }); txt(c, 'DOURADO', x + 35, 84, '#c8a020', { s: 1 }); }
    for (let j = 0; j < 12; j++) R(c, 0, 190 + j, w, 1, `rgba(0,0,0,${(j / 12 * .35).toFixed(3)})`); }
  function d72(c, s, t, camL) { HK.sky(c, { ...s, night: 1, sunT: null, moonT: .55 }, t, camL, {});
    por(c, camada('parede', W(), LH, (g, w) => parede72(g, w)), camL, 1);
    por(c, camada('carga', W(), LH, (g, w) => { for (let i = 0; i < w / 120; i++) { const x = 30 + i * 120 + hash(i) * 30; if (Math.abs(x - A72.MESA) < 120) continue; const tipo = i % 3;
        if (tipo === 0) for (let j = 0; j < 4; j++) for (let k = 0; k < 4 - j; k++) { const sx2 = x + k * 18 + j * 9, sy = 212 - j * 10; R(g, sx2, sy - 10, 18, 10, '#c8b078'); R(g, sx2, sy - 10, 18, 1, '#e8d098'); R(g, sx2 + 17, sy - 10, 1, 10, '#8a7448'); txt(g, 'CD', sx2 + 9, sy - 8, '#8a5a2a', { s: 1 }); }
        else if (tipo === 1) { caixote(g, x, 212, 30, 22, '#8a6a40', i); caixote(g, x + 32, 212, 30, 22, '#7a5a34', i + 1); caixote(g, x + 14, 190, 30, 20, '#9a7a4a', i + 2); txt(g, 'FRAGIL', x + 29, 196, '#c43c3a', { s: 1 }); }
        else { conteiner(g, x, 212, 90, 46, '#c84a2a', i, 'CACAU DOURADO'); R(g, x + 66, 168, 24, 44, '#1a1a1e'); for (let k = 0; k < 4; k++) R(g, x + 68, 176 + k * 9, 20, 7, '#c8b078'); } }
      for (let x = 100; x < w; x += 260) { for (let y = 22; y < 140; y += 3) R(g, x + (y % 6 ? 0 : 1), y, 2, 2, '#6a6e76'); R(g, x - 3, 140, 8, 6, '#8a8e96'); R(g, x - 1, 146, 2, 6, '#8a8e96'); }
      { const x = A72.MESA; R(g, x - 60, 174, 120, 6, '#6a4a2a'); R(g, x - 60, 174, 120, 1, '#9a7a4a'); for (const lx of [x - 56, x + 52]) R(g, lx, 180, 4, 32, '#4a3018'); R(g, x - 50, 166, 70, 9, '#e8dcb8'); for (let k = 0; k < 8; k++) linha(g, x - 48 + k * 8, 167, x - 44 + k * 8, 174, '#a89870'); R(g, x - 20, 168, 3, 3, '#c43c3a'); R(g, x + 6, 170, 3, 3, '#c43c3a'); linha(g, x - 18, 169, x + 7, 171, '#c43c3a'); R(g, x + 30, 164, 10, 10, '#2a2a2e'); R(g, x + 32, 160, 6, 4, '#c8c8d0'); for (const cx of [x - 80, x + 70]) { R(g, cx, 196, 12, 2, '#5a3a20'); R(g, cx, 182, 2, 30, '#5a3a20'); R(g, cx + 10, 198, 2, 14, '#5a3a20'); } } }), camL, 1);
    por(c, camada('chao', W(), LH, (g, w) => { chao(g, 'cimento', 72, {}); for (let i = 0; i < w / 80; i++) { const x = hash(i * 5.1) * w, y = 222 + hash(i * 2.3) * 40; oval(g, x, y, 10 + hash(i) * 14, 3, 'rgba(10,10,14,.35)'); } for (let x = 0; x < w; x += 4) R(g, x, 214, 2, 2, x % 8 ? '#c8a020' : '#2a2a2e'); }), camL, 1);
    // empilhadeira parada com a luz de alerta girando, lâmpadas de galpão balançando
    { const sx = 500 - camL; if (visivel(sx, 40)) { R(c, sx, 196, 26, 16, '#e8b020'); R(c, sx + 4, 182, 14, 14, 'rgba(160,200,230,.35)'); R(c, sx + 4, 180, 16, 2, '#2a2a2e'); R(c, sx + 28, 168, 2, 44, '#3a3a40'); disco(c, sx + 6, 212, 4, '#1a1a1e'); disco(c, sx + 20, 212, 4, '#1a1a1e'); R(c, sx + 10, 176, 4, 4, Q(t, 3) % 2 ? '#ff8a20' : '#7a4010'); } }
    for (let k = 0; k < 8; k++) { const sx = 110 + k * 220 - camL; if (visivel(sx, 30)) { const bal = Math.round(Math.sin(t * .9 + k) * 3); linha(c, sx, 20, sx + bal, 54, '#2a2a2e'); R(c, sx + bal - 8, 54, 17, 4, '#3a3e44'); R(c, sx + bal - 9, 58, 19, 1, '#5a5e64'); R(c, sx + bal - 3, 59, 7, 2, k === 5 && Q(t, 9) % 13 < 2 ? '#5a5a50' : '#fff2c0'); } }
    // vigias com lanterna fazendo ronda
    for (let k = 0; k < 2; k++) { const per = 600, u = (t * 16 + k * 300) % (per * 2), wx = 300 + k * 800 + (u < per ? u : per * 2 - u), dir = u < per ? 1 : -1, sx = wx - camL; if (!visivel(sx, 120)) continue; figurante(c, sx, 214, t * 2.5, k + 720, { roupas: ['#1a1a1e'] }); R(c, sx - 3, 193, 7, 2, '#1a1a1e');
      c.save(); c.globalCompositeOperation = 'lighter'; for (let j = 0; j < 60; j += 2) R(c, sx + dir * (6 + j), 200 - j * .1, 2, 2 + j * .35, `rgba(255,240,190,${(.18 * (1 - j / 60)).toFixed(3)})`); c.restore(); R(c, sx + dir * 5, 199, 3, 2, '#fff2c0'); }
    // ratos
    for (let k = 0; k < 2; k++) { const per = W() + 100, wx = (t * (60 + k * 30) + k * 700) % per, sx = wx - camL; if (visivel(sx, 10) && Math.sin(t * .3 + k) > .2) { R(c, sx, 222, 6, 3, '#4a4a4e'); R(c, sx + 6, 221, 2, 2, '#4a4a4e'); R(c, sx - 4, 223, 4, 1, '#6a5a5a'); R(c, sx + 2 + (Q(t, 12) % 2), 225, 1, 1, '#2a2a2e'); } }
    poeiraAr(c, t, lite() ? 10 : 24, 72, 40, 200, 'rgba(255,240,200,.35)');
  }
  const luz72 = (g, s, t, camL) => { for (let k = 0; k < 8; k++) { const sx = 110 + k * 220 - camL; if (!visivel(sx, 100)) continue; if (k === 5 && Q(t, 9) % 13 < 2) continue; const bal = Math.round(Math.sin(t * .9 + k) * 3); brilho(g, sx + bal, 62, 80, '255,226,160', .55); for (let j = 0; j < 150; j += 3) R(g, sx + bal - 8 - j * .25, 60 + j, 17 + j * .5, 3, `rgba(255,226,160,${(.06 * (1 - j / 150)).toFixed(3)})`); }
    { const sx = A72.MESA + 34 - camL; if (visivel(sx, 40)) brilho(g, sx, 166, 30, '255,220,150', .5); } { const sx = 514 - camL; if (visivel(sx, 40) && Q(t, 3) % 2) brilho(g, sx, 178, 24, '255,140,30', .45); } };
  HD[72] = { draw: d72, lights: luz72, luzFixa: true, interact: [['lever', 3200, 'luzes']] };

  /* =====================================================================================
     73 · FAROL DO MORRO DE PERNAMBUCO (18h12, pôr do sol): o farol branco e vermelho no alto, o facho girando,
     o mar aberto dourado lá embaixo, pedras, capim de restinga dobrando no vento, a casinha do faroleiro, a cerca de madeira.
     ===================================================================================== */
  const F73 = { FAROL: 1500, CASA: 1640 };
  function farol(c, x, base) { const h = 150, top = base - h; for (let j = 0; j < h; j++) { const ww = Math.round(14 + (j / h) * 8), y = top + j, faixa = Math.floor(j / 22) % 2; const cor = faixa ? '#c8302a' : '#f2efe6'; R(c, x - ww, y, ww * 2, 1, cor); R(c, x - ww, y, Math.round(ww * .5), 1, sh(cor, 1.12)); R(c, x + ww - 4, y, 4, 1, sh(cor, .72)); }
    for (let k = 0; k < 4; k++) { R(c, x - 3, top + 30 + k * 30, 6, 8, '#2a3a4a'); R(c, x - 3, top + 30 + k * 30, 6, 1, '#f2efe6'); }
    R(c, x - 20, top - 4, 40, 4, '#2a2a2e'); for (let k = 0; k <= 40; k += 3) R(c, x - 20 + k, top - 10, 1, 6, '#2a2a2e'); R(c, x - 20, top - 10, 40, 1, '#2a2a2e');
    R(c, x - 10, top - 26, 20, 22, '#2a2e34'); R(c, x - 8, top - 24, 16, 18, '#fff6c8'); R(c, x - 2, top - 24, 2, 18, '#2a2e34'); for (let j = 0; j < 8; j++) R(c, x - 12 + j * 1.5, top - 27 - j, 24 - j * 3, 1, '#c8302a'); R(c, x, top - 38, 1, 4, '#2a2a2e'); oc(c, x - 22, base, 44); }
  function d73(c, s, t, camL) { HK.sky(c, s, t, camL, {});
    por(c, camada('longe', larg(.04), LH, (g, w) => { ilha(g, Math.round(w * .25), 128, 120, 18, { mata: '#6a7a8a' }, 73); ilha(g, Math.round(w * .7), 128, 60, 10, { mata: '#7a8a9a' }, 74); }), camL, .04);
    mar(c, s, t, camL, 128, 214, MAR.aberto, { k: .06 }); gaivotas(c, t, camL, 8, 73, 40, 140);
    for (let i = 0; i < 3; i++) { const sx = 200 + i * 500 + ((t * (2 + i)) % 200) - camL * .1; if (visivel(sx, 40)) barco(c, sx, 150 + i * 14, 16, pick(['#f2efe6', '#c84a3a', '#e8b030'], i), t, i + 73, { vela: i !== 1 }); }
    // o morro (k .5): encosta de pedra e capim descendo para o mar, arrebentação batendo
    por(c, camada('encosta', larg(.5), LH, (g, w) => { relevo(g, w, 214, 0, (x) => 44 + Math.sin(x * .01) * 16 + Math.sin(x * .037) * 6, { luz: '#8a9a5a', meio: '#6a7a42', sombra: '#4a5a32', crista: '#aab86a' }); for (let i = 0; i < w / 30; i++) { const x = hash(i * 3.7) * w; pedra(g, x, 200 + hash(i) * 14, 16 + hash(i * 5) * 20, 8 + hash(i * 7) * 8, '#8a8478', i); }
      // textura da encosta (revisão 15/12): veios de pedra seguindo o morro e moitas de restinga em degraus, para o morro não ficar liso
      const topo73 = (x) => 214 - (44 + Math.sin(x * .01) * 16 + Math.sin(x * .037) * 6);
      for (let x = 0; x < w; x += 2) { const y0 = topo73(x); for (let k = 1; k < 4; k++) if (hash(x * .13 + k * 3.1) > .5) R(g, x, Math.round(y0 + k * 9 + Math.sin(x * .05 + k) * 2), 2, 1, k === 1 ? '#7e8e4e' : '#56663a'); }
      for (let i = 0; i < w / 12; i++) { const x = Math.round(hash(i * 2.3 + 7) * w), y0 = topo73(x), y = Math.round(y0 + 3 + hash(i * 1.7) * Math.max(4, 214 - y0 - 12)), r = 2 + ((hash(i * 5.3) * 3) | 0);
        R(g, x - r, y - r + 1, r * 2, r, '#3e5a2c'); R(g, x - r + 1, y - r, r * 2 - 2, 1, '#5e7a3a'); R(g, x - r + 1, y - r + 1, r, 1, '#86a050'); R(g, x - r - 1, y, r * 2 + 2, 1, '#34482a'); } }), camL, .5);
    arrebentacao(c, t, camL, 176, .5, '#f2fbff', 'rgba(0,0,0,0)');
    por(c, camada('topo', W(), LH, (g, w) => { relevo(g, w, 214, 0, (x) => 12 + Math.sin(x * .013) * 5, { luz: '#9aaa62', meio: '#7a8a4a', sombra: '#5a6a3a', crista: '#bac87a' });
      farol(g, F73.FAROL, 210); casinha(g, F73.CASA, 212, 60, 34, '#f2efe6', 73, { telha: '#c8302a', porta: '#2a6a8a' });
      for (let x = 0; x < w; x += 18) { if (Math.abs(x - F73.FAROL) < 40) continue; R(g, x, 196, 3, 16, '#8a6a44'); R(g, x, 196, 1, 16, '#b08a5a'); } R(g, 0, 200, w, 2, '#8a6a44'); R(g, 0, 206, w, 2, '#7a5a34');
      for (let i = 0; i < w / 50; i++) { const x = hash(i * 9.1) * w; if (Math.abs(x - F73.FAROL) < 60) continue; pedra(g, x, 212, 14 + hash(i) * 14, 6 + hash(i * 3) * 6, '#9a948a', i + 9); }
      for (let i = 0; i < w / 40; i++) { const x = hash(i * 4.3) * w; for (let k = 0; k < 5; k++) R(g, x + k * 2, 206 - (k % 3) * 3, 1, 6 + (k % 3) * 3, pick(['#5a7a3a', '#6a8a42', '#8a9a52'], k + i)); if (i % 3 === 0) { R(g, x + 2, 196, 4, 16, '#4a7a3a'); R(g, x, 200, 2, 6, '#4a7a3a'); R(g, x + 6, 198, 2, 6, '#4a7a3a'); } } // capim e mandacaru
    }), camL, 1);
    por(c, camada('chao', W(), LH, (g, w) => { chao(g, 'terra', 73, {}); for (let x = 0; x < w; x += 2) R(g, x, 212, 2, 2 + (hash(x) * 3 | 0), pick(['#7a8a4a', '#6a7a42', '#8a9a52'], x)); }), camL, 1);
    // faroleiro acenando, varal, bandeira tremulando
    { const sx = F73.CASA + 70 - camL; if (visivel(sx, 40)) { figurante(c, sx, 214, t, 5, { braco: Math.sin(t * 2) > 0, roupas: ['#2a4a8a'] }); linha(c, sx + 10, 186, sx + 60, 188, '#e8e2d2'); for (let k = 0; k < 4; k++) { const bal = Math.round(Math.sin(t * 3 + k) * 2); R(c, sx + 16 + k * 11 + bal, 187, 7, 10, pick(['#c84a3a', '#f2efe6', '#3a6ab8', '#e8c040'], k)); } } }
    { const sx = F73.FAROL + 40 - camL; if (visivel(sx, 40)) { R(c, sx, 150, 1, 62, '#8a8478'); for (let j = 0; j < 8; j++) R(c, sx + 1, 150 + j, 12 + Math.round(Math.sin(t * 6 + j * .6) * 2), 1, j < 4 ? '#3a8a3a' : '#f2c94c'); } }
    // facho de luz girando (k 1): degraus de 45° — 8 posições
    { const sx = F73.FAROL - camL, n = noiteK(s); if (visivel(sx, 400) && n > .05) { const fase = Q(t, 1.5) % 8, ang = [0, 1, 2, 1, 0, -1, -2, -1][fase], lado = fase < 4 ? 1 : -1; c.save(); c.globalCompositeOperation = 'lighter'; const len = 340; for (let j = 0; j < len; j += 3) { const ww = 6 + j * .18, a = .22 * n * (1 - j / len) * (Math.abs(ang) === 2 ? .4 : 1); R(c, sx + lado * j, 46 - ww / 2 + ang * j * .03, 3, ww, `rgba(255,244,200,${a.toFixed(3)})`); } c.restore(); } }
  }
  HD[73] = { draw: d73, lights: (g, s, t, camL) => { const sx = F73.FAROL - camL, n = noiteK(s); if (visivel(sx, 120)) { brilho(g, sx, 47, 30, '255,244,200', .4 + .5 * n); }  },
    fora: true, mato: true, prado: 'restinga', agua: [128, 214], poeira: '#a89870', poeiraVento: '#c8b890', lamp: { tipo: 'lampiao', passo: 400, ini: 200, y: 180 },
    interact: [['grass', 1000, 220], ['grass', 3600, 220], ['lever', 3100, 'luzes']],
    frente: (c, t, camL) => cada(camL, 70, 10, 40, (sx, i) => { if (hash(i) > .7) return; for (let k = 0; k < 7; k++) { const ben = Math.sin(t * 2 + i + k * .3) * 3; linha(c, sx + k * 2, 270, sx + k * 2 + ben, 252 - (k % 3) * 4, pick(['#5a6a32', '#6a7a3a', '#7a8a4a'], k)); } }, 1.25) };

  /* =====================================================================================
     74 · PRAIA DOS MILIONÁRIOS (12h30): mansões de vidro com piscina no alto da encosta, iates e jet-skis no mar verde,
     o beach club com espreguiçadeiras e guarda-sóis, coqueiros, vôlei, e a lancha da Firma ancorada.
     ===================================================================================== */
  function mansao(c, x, base, w, h, sd) { const top = base - h; R(c, x, top, w, h, '#f2efe6'); R(c, x, top, w, 2, '#ffffff'); for (let k = 0; k < w - 10; k += 22) { R(c, x + 6 + k, top + 8, 18, h - 16, '#6aa8c8'); R(c, x + 6 + k, top + 8, 18, 3, '#a8d8f0'); linha(c, x + 8 + k, top + 10, x + 14 + k, top + h - 10, 'rgba(255,255,255,.35)'); }
    R(c, x - 10, top - 4, w + 20, 4, '#3a3a40'); R(c, x + w * .5, top - h * .6, w * .5, h * .6 - 4, '#e8e2d6'); R(c, x + w * .5 + 4, top - h * .6 + 6, w * .5 - 8, h * .6 - 16, '#5a98b8'); R(c, x + w * .5 - 6, top - h * .6 - 4, w * .5 + 12, 4, '#3a3a40');
    R(c, x - 20, base - 4, w + 40, 4, '#d8d2c6'); R(c, x - 16, base - 3, w * .6, 3, '#4ac8e8'); R(c, x - 16, base - 3, w * .6, 1, '#a8f0ff'); for (let k = 0; k < 3; k++) { R(c, x + w + 4 + k * 8, base - 12, 1, 8, '#5a8a3a'); oval(c, x + w + 4 + k * 8, base - 14, 4, 3, '#3a7a3a'); } }
  function d74(c, s, t, camL) { HK.sky(c, s, t, camL, {});
    por(c, camada('encosta', larg(.12), LH, (g, w) => { const alt = (x) => 50 + Math.sin(x * .008) * 20 + Math.sin(x * .03) * 6; relevo(g, w, 152, 0, alt, { luz: '#7aa85a', meio: '#5a8a42', sombra: '#3a6a32', crista: '#9ac86a' }); for (let i = 0; i < w / 120; i++) { const x = 30 + i * 120 + hash(i) * 40, mw = 60 + hash(i) * 30, by = Math.round(152 - Math.max(alt(x), alt(x + mw)) + 16); for (let xi = x - 22; xi < x + mw + 22; xi++) { const gy = Math.round(152 - alt(xi)); if (gy > by) { R(g, xi, by, 1, gy - by + 2, (xi - x) % 14 === 0 ? '#6a665c' : '#8a8478'); if ((xi + by) % 5 === 0) R(g, xi, by + 2 + ((xi * 7) % Math.max(1, gy - by)), 1, 1, '#a8a294'); } } R(g, x - 22, by, mw + 44, 1, '#b8b2a4'); mansao(g, x, by, mw, 22 + hash(i * 5) * 10, i); } for (let i = 0; i < w / 14; i++) { const x = hash(i * 2.2) * w; oval(g, x, 140 + hash(i) * 10, 5, 4, pick(['#3a6a2a', '#4a7a32', '#2e5a26'], i)); } }), camL, .12);
    mar(c, s, t, camL, 150, 196, MAR.verde, { k: .2 }); gaivotas(c, t, camL, 6, 74, 30, 120);
    // iates ancorados e jet-skis riscando o mar
    for (let i = 0; i < 4; i++) { const sx = 100 + i * 380 + Math.sin(t * .2 + i) * 4 - camL * .3; if (!visivel(sx, 80)) continue; const bal = Math.round(Math.sin(t * 1.2 + i)), y = 164 + (i % 2) * 8 + bal; R(c, sx, y, 60, 8, '#f2efe6'); for (let j = 0; j < 6; j++) R(c, sx + 60 + j, y + j, 8 - j, 1, '#f2efe6'); R(c, sx, y + 6, 66, 2, '#2a4a7a'); R(c, sx + 10, y - 8, 36, 8, '#e8e2d6'); R(c, sx + 14, y - 6, 28, 3, '#2a3a4a'); R(c, sx + 18, y - 14, 18, 6, '#f2efe6'); R(c, sx + 22, y - 12, 10, 2, '#2a3a4a'); R(c, sx - 2, y + 9, 70, 1, 'rgba(255,255,255,.4)'); if (i === 2) txt(c, 'CD', sx + 50, y + 1, '#c8a020', { s: 1 }); }
    for (let i = 0; i < 3; i++) { const per = 900, u = ((t * (60 + i * 15) + i * 300) % per), sx = u - 200 + i * 400 - camL * .4, y = 180 + i * 5; if (!visivel(sx, 30)) continue; R(c, sx, y, 12, 3, pick(['#e8302a', '#f2d040', '#2a8ae8'], i)); R(c, sx + 4, y - 6, 3, 6, '#2a2a2e'); R(c, sx + 4, y - 8, 3, 2, '#c68a5e'); for (let k = 1; k < 10; k++) R(c, sx - k * 4, y + 2 + (k % 2), 3, 1, `rgba(255,255,255,${(.7 - k * .07).toFixed(2)})`); }
    arrebentacao(c, t, camL, 194, 1, '#f2fff8', 'rgba(80,60,40,.15)');
    por(c, camada('praia', W(), LH, (g, w) => { for (let y = 194; y < 212; y++) R(g, 0, y, w, 1, mix('#d8c088', '#ecd8a8', (y - 194) / 18)); ruido(g, 0, 194, w, 18, ['#c8b078', '#f2e4b8'], .2, 74);
      for (let k = 0; k < 4; k++) { const x = 300 + k * 600; R(g, x, 166, 100, 46, '#f2efe6'); R(g, x, 166, 100, 2, '#ffffff'); R(g, x - 6, 160, 112, 6, '#2a2a2e'); R(g, x + 6, 172, 88, 24, '#5a98b8'); R(g, x + 6, 172, 88, 3, '#a8d8f0'); txt(g, 'BEACH CLUB', x + 50, 150, '#c8a020', { s: 1 }); R(g, x + 10, 198, 80, 14, '#e8e2d6'); for (let q = 0; q < 4; q++) R(g, x + 14 + q * 20, 200, 14, 2, '#c8a020'); oc(g, x, 212, 100); }
      for (let i = 0; i < w / 90; i++) { const x = 40 + i * 90 + hash(i) * 20; if ((x - 300) % 600 < 120 && x > 280) continue; guardaSol(g, x, 212, null, i + 7); cadeiraPraia(g, x + 8, 212, pick(['#f2efe6', '#2a2a2e', '#c8a020'], i)); } }), camL, 1);
    for (let i = 0; i < 8; i++) { const sx = 160 + i * 300 - camL; if (visivel(sx, 60)) coqueiro(c, sx, 214, 1.1, t, i + 74); }
    por(c, camada('chao', W(), LH, (g, w) => chao(g, 'areia', 74, { cor: '#e8d098' })), camL, 1);
    cada(camL, 120, 10, 20, (sx, i) => { if (hash(i * 3) < .4) return; if (i % 3 === 0) { R(c, sx - 8, 214, 18, 3, pick(['#e84a6a', '#4aa8e8', '#f2c94c'], i)); R(c, sx - 6, 211, 12, 3, '#c68a5e'); R(c, sx + 6, 210, 4, 4, '#3a2418'); } else figurante(c, sx + Math.sin(t * .3 + i) * 20, 222, t * 2, i + 740, { roupas: ['#e84a6a', '#4aa8e8', '#f2c94c', '#f2efe6'] }); });
    // garçom do beach club com drink, helicóptero passando de vez em quando
    { const sx = 360 - camL + Math.sin(t * .4) * 60; if (visivel(sx, 20)) { figurante(c, sx, 222, t * 3, 2, { roupas: ['#f2efe6'] }); R(c, sx - 8, 200, 12, 2, '#c8c8d0'); R(c, sx - 6, 194, 3, 6, '#f2a040'); R(c, sx - 6, 193, 4, 1, '#3aa86a'); } }
    { const per = 60, u = t % per; if (u < 14) { const sx = 520 - u * 50, y = 50 + Math.sin(u) * 3; R(c, sx, y, 22, 8, '#2a2a2e'); R(c, sx + 2, y + 2, 8, 4, '#6aa8c8'); R(c, sx + 22, y + 3, 16, 2, '#2a2a2e'); R(c, sx + 36, y, 2, 6, '#2a2a2e'); R(c, sx + 4, y + 8, 14, 1, '#2a2a2e'); const f = Q(t, 16) % 2; R(c, sx - 10 + f * 6, y - 2, 40 - f * 12, 1, '#3a3a40'); } }
  }
  HD[74] = { draw: d74, lights: (g, s, t, camL) => { const n = noiteK(s); for (let k = 0; k < 4; k++) { const sx = 350 + k * 600 - camL; if (visivel(sx, 80)) brilho(g, sx, 184, 60, '120,220,255', .3 * n); } },
    fora: true, agua: [150, 196], poeira: '#e8d098', calor: .7, firma: { outdoorY: [100, 108] }, lamp: { tipo: 'orla', passo: 200, ini: 100, y: 150 },
    interact: [['lever', 4500, 'luzes']] };

  /* =====================================================================================
     75 · OLIVENÇA (17h12): ondas fortes de mar aberto com surfistas, pedras pretas, barracas de surfe com prancha fincada,
     coqueiral, e a igrejinha branca no alto do morro (IGREJA) com a escadaria.
     ===================================================================================== */
  const O75 = { IGREJA: 1400 };
  function igrejinha(c, x, base) { const F = '#f2efe6'; for (let k = 0; k < 14; k++) { R(c, x - 50 + k * 3, base - k * 3, 100 - k * 6 + 30, 3, k % 2 ? '#c8c0b0' : '#d8d2c6'); }
    const b = base - 42; R(c, x - 30, b - 50, 60, 50, F); reboco(c, x - 30, b - 50, 60, 50, F, 75); for (let j = 0; j < 14; j++) R(c, x - 30 + j * 2, b - 50 - j, 60 - j * 4, 1, j % 3 ? F : '#d8d2c6'); R(c, x - 8, b - 26, 16, 26, '#3a6a8a'); for (let j = 0; j < 8; j++) R(c, x - 8 + j, b - 26 - j, 16 - j * 2, 1, '#3a6a8a');
    R(c, x + 30, b - 74, 18, 74, F); R(c, x + 30, b - 74, 3, 74, '#ffffff'); R(c, x + 45, b - 74, 3, 74, '#c8c0b0'); R(c, x + 34, b - 66, 10, 12, '#2a3a4a'); for (let j = 0; j < 10; j++) R(c, x + 30 + j, b - 74 - j, 18 - j * 2, 1, '#7a9a92'); R(c, x + 38, b - 92, 1, 8, '#d8c890'); R(c, x + 35, b - 89, 7, 1, '#d8c890'); R(c, x - 2, b - 70, 4, 1, '#d8c890'); R(c, x, b - 74, 1, 10, '#d8c890'); oc(c, x - 30, b, 80); }
  function d75(c, s, t, camL) { HK.sky(c, s, t, camL, {});
    mar(c, s, t, camL, 120, 190, MAR.aberto, { k: .08 }); gaivotas(c, t, camL, 6, 75, 30, 110);
    // ondas grandes quebrando (vivas) e surfistas
    for (let k = 0; k < 3; k++) { const y = 150 + k * 14, ph = (t * .35 + k * .33) % 1; for (let x = 0; x < LW; x += 2) { const crista = Math.sin((x + camL * (.3 + k * .1)) * .03 + k) * 2, h = Math.round(3 + ph * 4); R(c, x, y + crista - h, 2, h, k === 2 ? '#2a7ab8' : '#3a8ec2'); if (((x + Math.round(camL * .3) + Math.round(ph * 120)) % 60) < 22) R(c, x, y + crista - h, 2, 2, '#f2fbff'); } }
    for (let k = 0; k < 3; k++) { const sx = ((t * (18 + k * 6) + k * 200) % 600) - 60 - camL * .3 + k * 300; if (!visivel(sx, 20)) continue; const y = 150 + k * 14 - 6; R(c, sx - 6, y + 4, 14, 2, pick(['#f2d040', '#e84a3a', '#f2efe6'], k)); R(c, sx - 1, y - 6, 3, 10, '#1a1a1e'); R(c, sx - 1, y - 9, 3, 3, '#8a5a3c'); R(c, sx - 4, y - 4 + Math.round(Math.sin(t * 3 + k)), 3, 1, '#1a1a1e'); R(c, sx + 2, y - 5, 3, 1, '#1a1a1e'); for (let q = 1; q < 6; q++) R(c, sx - 6 - q * 3, y + 5 + (q % 2), 2, 1, 'rgba(255,255,255,.6)'); }
    arrebentacao(c, t, camL, 188, 1, '#f2fbff', 'rgba(80,60,40,.18)');
    por(c, camada('morro', W(), LH, (g, w) => { const ix = O75.IGREJA; relevo(g, w, 214, 0, (x) => Math.max(0, 70 - Math.abs(x - ix) * .18) + 10 + Math.sin(x * .02) * 4, { luz: '#7a9a52', meio: '#5a7a3a', sombra: '#3a5a2a', crista: '#9aba6a' }); igrejinha(g, ix, 212 - 28);
      for (let i = 0; i < w / 40; i++) { const x = hash(i * 5.3) * w; if (Math.abs(x - ix) < 120) continue; pedra(g, x, 200 + hash(i) * 12, 16 + hash(i * 3) * 30, 8 + hash(i * 5) * 12, '#3a3a40', i, { musgo: false }); }
      for (let k = 0; k < 5; k++) { const x = 200 + k * 520; if (Math.abs(x - ix) < 200) continue; barraca(g, x, 212, 46, pick(['#3aa86a', '#e8b030', '#2a7ac8', '#c84a3a'], k), 'SURF', k); R(g, x + 23, 176, 1, 4, '#2a2a2a'); R(g, x + 21, 180, 5, 6, '#2a2a2a'); R(g, x + 22, 181, 3, 4, '#ffd870'); for (let q = 0; q < 3; q++) { const px2 = x + 52 + q * 7; R(g, px2, 182, 5, 30, pick(['#f2d040', '#e84a3a', '#4ac8e8', '#f2efe6'], q + k)); R(g, px2 + 2, 184, 1, 26, 'rgba(0,0,0,.25)'); R(g, px2, 182, 5, 1, '#ffffff'); } } }), camL, 1);
    for (let i = 0; i < 10; i++) { const sx = 80 + i * 240 + hash(i) * 60 - camL; if (Math.abs(sx + camL - O75.IGREJA) < 140) continue; if (visivel(sx, 60)) coqueiro(c, sx, 214, 1 + hash(i) * .3, t, i + 75); }
    por(c, camada('chao', W(), LH, (g, w) => chao(g, 'areia', 75, { cor: '#dcc490' })), camL, 1);
    cada(camL, 150, 20, 20, (sx, i) => { if (hash(i * 3) < .5) return; const anda = Math.sin(t * .3 + i) * 24; figurante(c, sx + anda, 222, t * 2.5, i + 750); if (i % 2) { R(c, sx + anda + 5, 200, 4, 20, pick(['#f2d040', '#4ac8e8'], i)); } });
    for (let k = 0; k < 3; k++) caranguejo(c, 300 + k * 700 + Math.sin(t * .8 + k) * 20 - camL, 228 + k * 6, t, k);
    { const sx = O75.IGREJA + 38 - camL; if (visivel(sx, 40) && Math.floor(t * .2) % 6 === 0) { const b = Math.round(Math.sin(t * 6) * 2); R(c, sx - 4 + b, 120, 4, 4, '#d8b040'); } } // sino balançando
  }
  HD[75] = { draw: d75, lights: (g, s, t, camL) => { const n = noiteK(s), sx = O75.IGREJA - camL; if (visivel(sx, 80)) { brilho(g, sx, 140, 50, '255,230,180', .35 * n); } for (let k = 0; k < 5; k++) { const bx = 223 + k * 520 - camL; if (visivel(bx, 40) && Math.abs(bx + camL - 23 - O75.IGREJA) >= 200) brilho(g, bx + 1, 183, 20, '255,200,120', .5 * n); } },
    fora: true, mato: true, prado: 'restinga', agua: [120, 190], poeira: '#dcc490', poeiraVento: '#e8d8a8', lamp: { tipo: 'lampiao', passo: 300, ini: 150, y: 180 },
    interact: [['grass', 2400, 160], ['lever', 4400, 'luzes']],
    frente: (c, t, camL) => cada(camL, 90, 30, 40, (sx, i) => { if (hash(i * 7) > .5) return; for (let k = 0; k < 6; k++) { const ben = Math.sin(t * 2.2 + i + k * .4) * 3; linha(c, sx + k * 2, 270, sx + k * 2 + ben, 254 - (k % 3) * 3, pick(['#8a9a52', '#a8b06a', '#6a7a3a'], k)); } }, 1.25) };

  window.IlheusHDb = { cadeira, mesaXadrez, caixote, lona, guindaste, conteiner, lampiaoParede, mercado, banca, farol, mansao, igrejinha };
})();
