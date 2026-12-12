/* Da Roça Origens · cenários refeitos no padrão do açude da C1 (parte A): sprites de natureza e
   111 roça 1974 · 112 universidade 1985 · 90 oficina do Pontal · 91 Itabuna à noite · 92 ferro-velho · 93 subestação.
   Arte 482x270 (2x), chão em 220. Luz sempre de cima à esquerda: lado de cá claro, lado de lá escuro,
   contorno escuro embaixo, brilho de 1 px nas quinas. Ver origens/hd-kit.js. */
(() => {
  'use strict';
  const X = window.OrigensHDKit; if (!X || window.OrigensHDa) return;
  const { LW, LH, W, R, B, hash, mk, mix, sh, cl, pick, disco, oval, linha, fio, ruido, degrade, brilho, fumaca, camada, larg, por, noite, visivel, cada, capim, arvore, galinha, passaros, vagalumes, borboletas, poeiraAr, chao, frenteCapim, PLAT, HK } = X;
  const HD = window.OrigensHD;
  const TAU = Math.PI * 2;
  const txt = (c, s, x, y, cor, o) => window.CampanhaCamadas?.kit?.pxText?.(c, s, x, y, cor, o);

  /* ========================= RELEVO (serra e morros, pixel a pixel) ========================= */
  // luz vinda da esquerda: encosta que sobe clara, que desce escura, estratos em faixa, crista clara e névoa na base
  function relevo(c, w, H, y0, alt, P, o = {}) {
    const suave = (x) => (alt(x - 3) + alt(x - 1) + alt(x) + alt(x + 1) + alt(x + 3)) / 5;
    for (let x = 0; x < w; x++) {
      const topo = H - suave(x), incl = suave(x + 4) - suave(x - 4);
      for (let y = Math.max(0, Math.round(topo)); y < H; y++) {
        const prof = (y - topo) / Math.max(1, H - topo);
        let cor = incl > 1.1 ? P.luz : incl < -1.1 ? P.sombra : P.meio;
        if (incl < -1.1 && prof > .3 && (x + y) % 2 === 0) cor = P.meio;
        if (incl > 1.1 && prof > .45 && (x + y) % 2 === 0) cor = P.meio;
        if (P.estrato && (Math.round(y + Math.sin(x * .05) * 3) % 9) === 0 && prof > .12 && prof < .7 && (x + y) % 3 !== 0) cor = P.estrato;
        if (o.faixas) { const f = Math.floor((x + y * 1.6) / o.faixas.passo) % o.faixas.cores.length; if (prof > .06) { cor = o.faixas.cores[f]; if (o.faixas.pes && f === 0 && x % 4 === 0 && y % 4 === 0) cor = o.faixas.pes; if (incl < -1.1 && (x + y) % 2) cor = sh(cor, .86); if (incl > 1.1 && (x + y) % 3 === 0) cor = sh(cor, 1.1); } }
        if (y - topo < 2) cor = P.crista;
        R(c, x, y0 + y, 1, 1, cor);
      }
    }
    if (P.nevoa) { const nv = o.nevoa || 20; for (let y = H - nv; y < H; y++) for (let x = (y % 2); x < w; x += 2) if (hash(x + y * 7) < (y - (H - nv)) / nv * .55) R(c, x, y0 + y, 1, 1, P.nevoa); }
  }

  /* ========================= ÁRVORES EM SPRITE (3 quadros de vento) ========================= */
  const SPR = {};
  // tipos: manga, cacau (cacaueiro com frutos), dende (palmeira de dendê), ipe (ipê amarelo), seca (árvore morta), jaca, coqueiro, bananeira
  function arvoreSpr(tipo, seed, f) {
    const k = tipo + seed + '_' + f; if (SPR[k]) return SPR[k];
    const [cv, c] = mk(56, 72), cx = 28, base = 71, bal = f - 1;
    const tronco = (h, larg = 5, cor = '#5a3a22') => { for (let y = 0; y < h; y++) { const x = cx - Math.floor(larg / 2) + Math.round(Math.sin(y * .09 + seed) * 1.2 + bal * y / h * .6); R(c, x, base - y, larg, 1, cor); R(c, x, base - y, 1, 1, sh(cor, 1.35)); R(c, x + larg - 1, base - y, 1, 1, sh(cor, .7)); if (y % 7 === 3) R(c, x + 1, base - y, larg - 2, 1, sh(cor, .82)); } R(c, cx - larg, base, larg * 2, 1, sh(cor, .8)); };
    const copa = (cores, n, raio, cy, larg = 1.2) => { const cachos = []; for (let i = 0; i < n; i++) { const a = hash(seed * 9 + i) * TAU, r = 3 + hash(seed + i * 3) * raio; cachos.push([cx + Math.cos(a) * r * larg + bal * (1 - Math.sin(a)) * .9, cy + Math.sin(a) * r * .75, 5 + hash(i + seed) * 4]); }
      for (const [x, y, r] of cachos) disco(c, x + 1, y + 2, r, cores[0]); for (const [x, y, r] of cachos) disco(c, x, y, r - 1, cores[1]);
      for (const [x, y, r] of cachos) if (y < cy + 2) disco(c, x - 1, y - 2, Math.max(1, r - 3), cores[2]); for (const [x, y, r] of cachos) if (y < cy - 4) disco(c, x - 2, y - 3, Math.max(1, r - 5), cores[3]);
      for (let i = 0; i < 46; i++) { const x = cx - raio * 1.6 + hash(i * 5 + seed) * raio * 3.2, y = cy - raio + hash(i * 3 + seed) * raio * 2; if (cachos.some(([a, b, r]) => (x - a) ** 2 + (y - b) ** 2 < (r - 1) ** 2)) R(c, x, y, 1, 1, i % 2 ? cores[3] : cores[0]); } return cachos; };
    if (tipo === 'coqueiro' || tipo === 'dende') {
      const alto = tipo === 'dende' ? 30 : 50;
      for (let y = 0; y < alto; y++) { const x = cx + Math.sin(y * .06 + seed) * 4 + bal * (y / alto) * 1.5; R(c, x, base - y, 3, 1, y % 4 ? '#8a6a44' : '#6a4a2a'); R(c, x, base - y, 1, 1, '#a88a5a'); }
      const tx = cx + Math.sin(alto * .06 + seed) * 4 + bal * 1.5, ty = base - alto, nf = tipo === 'dende' ? 9 : 7, len = tipo === 'dende' ? 17 : 15;
      for (let i = 0; i < nf; i++) { const a = -Math.PI / 2 + (i - (nf - 1) / 2) * (tipo === 'dende' ? .42 : .55) + bal * .06; for (let k2 = 0; k2 < len; k2++) { const x = tx + Math.cos(a) * k2 + 1, y = ty + Math.sin(a) * k2 * .6 + k2 * k2 * .05; R(c, x, y, 2, 1, k2 % 3 ? '#3a8a3a' : '#5aaa4a'); if (k2 % 2) R(c, x, y + 1, 1, 2 + (tipo === 'dende' ? 1 : 0), '#2a6a2a'); } }
      if (tipo === 'dende') { for (let i = 0; i < 4; i++) { R(c, tx - 3 + i * 2, ty + 2 + (i % 2), 2, 3, '#c8401a'); R(c, tx - 3 + i * 2, ty + 2 + (i % 2), 1, 1, '#f8803a'); } } else { R(c, tx - 1, ty + 2, 3, 3, '#7a5a2a'); R(c, tx + 2, ty + 3, 3, 3, '#8a6a2a'); }
    } else if (tipo === 'bananeira') {
      for (let y = 0; y < 22; y++) { R(c, cx - 1, base - y, 3, 1, '#6a8a3a'); R(c, cx - 1, base - y, 1, 1, '#8aaa4a'); }
      for (let i = 0; i < 6; i++) { const lado = i % 2 ? 1 : -1, a0 = base - 18 - i * 3; for (let k2 = 0; k2 < 16; k2++) { const x = cx + lado * k2 + bal * (k2 / 16) * 2, y = a0 - k2 * .5 + k2 * k2 * .06; R(c, x, y, 1, 4, k2 % 4 ? '#5aa84a' : '#3a8a3a'); R(c, x, y + 4, 1, 1, '#2a6a2a'); if (k2 > 11 && hash(i + k2) > .6) R(c, x, y + 2, 1, 2, '#b8a84a'); } }
      R(c, cx + 3, base - 20, 3, 5, '#8a3a5a'); R(c, cx + 3, base - 20, 1, 2, '#b85a7a');
    } else if (tipo === 'seca') {
      tronco(30, 4, '#6a5444');
      const galho = (x0, y0, a, len, e) => { let x = x0, y = y0; for (let i = 0; i < len; i++) { x += Math.cos(a); y += Math.sin(a); R(c, x, y, e, 1, '#6a5444'); R(c, x, y, 1, 1, '#8a7464'); if (i === Math.floor(len * .6) && len > 6) galho(x, y, a + (hash(seed + i) > .5 ? .6 : -.6), Math.floor(len * .5), 1); } };
      galho(cx, base - 28, -Math.PI / 2 - .5 + bal * .03, 16, 2); galho(cx, base - 26, -Math.PI / 2 + .6 + bal * .03, 14, 2); galho(cx, base - 30, -Math.PI / 2 + bal * .03, 12, 1); galho(cx, base - 18, -.3, 9, 1);
      for (let i = 0; i < 9; i++) R(c, cx - 14 + hash(i + seed) * 28, base - 44 + hash(i * 3 + seed) * 16, 2, 1, pick(['#b8a04a', '#a87a3a', '#8a8a3a'], i));
    } else if (tipo === 'ipe') {
      tronco(28, 4, '#5a4434');
      copa(['#a8801a', '#d8a820', '#f2c838', '#fff07a'], 13, 10, base - 38, 1.25);
      for (let i = 0; i < 8; i++) R(c, cx - 16 + hash(i * 7 + seed) * 32, base - 6 - hash(i) * 4, 1, 1, '#f2c838');
    } else if (tipo === 'cacau') {
      tronco(16, 4, '#5a3a24');
      copa(['#1e4a24', '#2e6a32', '#3e8a3e', '#5aa84a'], 12, 9, base - 26, 1.15);
      for (let i = 0; i < 7; i++) { const x = cx - 7 + hash(i + seed) * 14, y = base - 20 + hash(i * 2 + seed) * 10, cor = pick(['#e8a020', '#c8601a', '#d8c030', '#8a3a1a'], i + seed); R(c, x, y, 2, 4, cor); R(c, x, y, 1, 1, sh(cor, 1.3)); R(c, x + 1, y + 3, 1, 1, sh(cor, .7)); }
      if (seed % 3 === 0) for (let i = 0; i < 10; i++) R(c, cx - 10 + hash(i * 9 + seed) * 20, base - 34 + hash(i * 4 + seed) * 16, 1, 1, '#b89a3a'); // folha queimando de seca
    } else { // manga / jaca
      tronco(26, 5, '#5a3a22'); R(c, cx - 7, base - 18, 4, 2, '#5a3a22'); R(c, cx + 3, base - 22, 5, 2, '#5a3a22');
      copa(tipo === 'jaca' ? ['#1a4a26', '#2a6a34', '#3a8a40', '#6aac54'] : ['#1f5a2c', '#2f7a3a', '#4a9a46', '#7ac05a'], 14, 10, base - 38);
      if (tipo === 'jaca') for (let i = 0; i < 4; i++) { const x = cx - 6 + i * 4, y = base - 26 - (i % 2) * 4; R(c, x, y, 3, 5, '#a8b84a'); R(c, x, y, 3, 1, '#c8d86a'); R(c, x + 2, y + 4, 1, 1, '#6a7a2a'); }
      else for (let i = 0; i < 6; i++) { const x = cx - 10 + hash(i + seed) * 20, y = base - 42 + hash(i * 2 + seed) * 14; R(c, x, y, 2, 2, i % 2 ? '#f2a83a' : '#e86a3a'); R(c, x, y, 1, 1, '#ffd070'); }
    }
    return (SPR[k] = cv);
  }
  // fileira de árvores com parallax (3 quadros de vento) e devolve as posições (para reflexo)
  function fileira(c, camL, t, k, y0, espaco, tipos, sd, esc = [.8, 1.2]) {
    const off = camL * k;
    for (let i = -2; i < LW / espaco + 3; i++) {
      const idx = Math.floor(off / espaco) + i, x = idx * espaco - off + (hash(idx * 3.3 + sd) - .5) * espaco * .4, tipo = pick(tipos, Math.floor(hash(idx * 1.9 + sd) * 97)), fs = Math.sin(t * 1.3 + idx * .7), f = fs > .4 ? 2 : fs < -.4 ? 0 : 1, e = esc[0] + hash(idx * 1.7 + sd) * (esc[1] - esc[0]);
      c.drawImage(arvoreSpr(tipo, (Math.abs(idx) % 5) + 1, f), Math.round(x - 28 * e), Math.round(y0 - 72 * e), Math.round(56 * e), Math.round(72 * e));
    }
  }
  // cerca de mourão com arame (perto)
  function cercaArame(c, x0, x1, y, cor = '#6a4a2a', sd = 0) { for (let x = x0; x < x1; x += 22) { const h = 20 + Math.round(hash(x + sd) * 4), tort = Math.round((hash(x * 3) - .5) * 2); R(c, x + tort, y - h, 3, h, cor); R(c, x + tort, y - h, 1, h, sh(cor, 1.3)); R(c, x + tort + 2, y - h, 1, h, sh(cor, .7)); R(c, x + tort, y - h - 1, 3, 1, sh(cor, 1.4)); } for (const dy of [7, 13, 19]) { for (let x = x0; x < x1; x += 2) { const y2 = y - dy + Math.round(Math.sin((x - x0) / 22 * Math.PI) * 1.2); R(c, x, y2, 2, 1, '#8a8a8a'); if (x % 8 === 0) { R(c, x, y2 - 1, 1, 1, '#b8b8b8'); R(c, x + 1, y2 + 1, 1, 1, '#5a5a5a'); } } } }
  // cupinzeiro
  function cupim(c, x, y, h, cor = '#a86a3a') { for (let j = 0; j < h; j++) { const w = Math.round((h - j) * .55 + 3 + Math.sin(j * .9) * 1.2); R(c, x - w, y - j, w * 2, 1, j % 3 ? cor : sh(cor, .88)); R(c, x - w, y - j, 1, 1, sh(cor, 1.25)); R(c, x + w - 1, y - j, 1, 1, sh(cor, .7)); } for (let i = 0; i < h / 3; i++) R(c, x - 3 + hash(i + x) * 6, y - hash(i * 3) * h, 1, 1, sh(cor, .6)); }
  // boi magro pastando (sprite simples, 2 quadros)
  function boi(c, x, y, t, sd, cor = '#e8e2d2') { const bica = Math.sin(t * .7 + sd) > .3 ? 3 : 0, pe = Math.floor(t * 1.5 + sd) % 2; R(c, x - 10, y - 13, 20, 8, cor); R(c, x - 10, y - 13, 20, 1, sh(cor, 1.08)); R(c, x - 10, y - 6, 20, 1, sh(cor, .8)); for (let i = 0; i < 4; i++) R(c, x - 7 + i * 3, y - 11, 1, 4, sh(cor, .88)); R(c, x - 4, y - 15, 6, 3, sh(cor, .94)); R(c, x + 8, y - 13 + bica, 6, 5, cor); R(c, x + 13, y - 11 + bica, 2, 3, '#c8a8a0'); R(c, x + 9, y - 15 + bica, 1, 2, '#e8e2c8'); R(c, x + 12, y - 15 + bica, 1, 2, '#e8e2c8'); R(c, x + 11, y - 12 + bica, 1, 1, '#1a1a1a'); for (const lx of [x - 9, x - 6, x + 4, x + 7]) R(c, lx, y - 6, 2, 6 - (lx === x - 6 || lx === x + 7 ? pe : 0), sh(cor, .82)); R(c, x - 11, y - 13, 1, 6, sh(cor, .75)); }
  function urubu(c, x, y, t, sd) { const vira = Math.sin(t * .6 + sd) > .6; R(c, x - 3, y - 6, 6, 5, '#1a1a1e'); R(c, x - 4, y - 5, 2, 4, '#26262a'); R(c, x + (vira ? -4 : 2), y - 8, 3, 3, '#3a3030'); R(c, x + (vira ? -5 : 4), y - 7, 1, 1, '#c8c0b0'); R(c, x - 1, y - 1, 1, 2, '#5a5a5a'); R(c, x + 1, y - 1, 1, 2, '#5a5a5a'); }
  function cachorro(c, x, y, t, sd, cor = '#c8a070') { const rabo = Math.floor(t * 8 + sd) % 2; R(c, x - 8, y - 5, 14, 5, cor); R(c, x - 8, y - 5, 14, 1, sh(cor, 1.12)); R(c, x + 4, y - 8, 6, 5, cor); R(c, x + 9, y - 6, 2, 2, sh(cor, .8)); R(c, x + 5, y - 9, 2, 2, sh(cor, .7)); R(c, x + 8, y - 7, 1, 1, '#1a1a1a'); R(c, x - 10, y - 5 - rabo, 2, 1, cor); R(c, x - 6, y - 1, 12, 1, sh(cor, .75)); }

  /* =====================================================================================
     111 · A ROÇA · 1974 (7h12, seca). Mesmo jeito da roça da C1, sem casa e sem carro: serra azul,
     morros de roça amarelando, pasto seco com cupinzeiro e boi magro, cacau sofrendo, o cata-vento
     quebrado, a caixa d'água de madeira, o poço com sarilho, o carro de boi, galinhas e um urubu na cerca.
     ===================================================================================== */
  const R111 = { CATA: 760, CAIXA: 860, POCO: 520, CARRO: 1080, PAIOL: 1460, ESPANTA: 300 };
  function serra111(c) { relevo(c, larg(.06), 80, 92, (x) => 34 + Math.sin(x * .011) * 14 + Math.sin(x * .031 + 1.3) * 7 + Math.sin(x * .087 + .4) * 3 + (hash(Math.floor(x / 3)) - .5) * 1.5, { luz: '#94acba', meio: '#7892a2', sombra: '#5e7888', crista: '#aec2cc', estrato: '#66808f', nevoa: '#c8d6dc' }, { nevoa: 14 }); }
  function morros111(c) {
    const w = larg(.14);
    relevo(c, w, 84, 112, (x) => 40 + Math.sin(x * .017 + 2) * 12 + Math.sin(x * .043) * 5, { luz: '#a8b868', meio: '#98a85a', sombra: '#7a8a48', crista: '#c8c888' }, { faixas: { passo: 46, cores: ['#7a9a4a', '#a8a85a', '#6a8a44', '#c8b870'], pes: '#3a6a34' } });
    const alt = (x) => 40 + Math.sin(x * .017 + 2) * 12 + Math.sin(x * .043) * 5;
    for (let x = 0; x < w; x++) { const y = 196 - 10 - Math.sin(x * .02) * 6; R(c, x, y - 4, 1, 2, '#c8a878'); } // estradinha
    for (let x = 6; x < w; x += 9) { const y = 196 - alt(x) + 8; if (y < 190) { R(c, x, y, 1, 4, '#6a4a2a'); if (x + 9 < w) R(c, x, y + 1, 9, 1, '#8a6a4a'); } }
    for (let i = 0; i < 18; i++) { const x = hash(i * 7) * w, y = 196 - alt(x) + 10 + hash(i) * 14; if (y < 190) { R(c, x, y, 3, 2, i % 3 ? '#f2f2ec' : '#7a5a3a'); R(c, x + 3, y - 1, 1, 1, '#f2f2ec'); } }
    for (let i = 0; i < 6; i++) { const x = 40 + i * (w / 6) + hash(i) * 40, y = 196 - alt(x) + 4; R(c, x, y - 5, 2, 5, '#5a4a3a'); oval(c, x + 1, y - 7, 4, 3, i % 2 ? '#3a6a34' : '#4a7a3a'); } // árvores soltas
  }
  // pasto seco perto (k .55): capim alto amarelado, cupinzeiros, cerca, ipê florido
  function pasto111(c) {
    const w = larg(.55);
    for (let x = 0; x < w; x++) { const topo = 188 + Math.round(Math.sin(x * .013) * 3 + Math.sin(x * .05) * 1.5); for (let y = topo; y < 214; y++) { let cor = (y - topo) < 2 ? '#d8c88a' : ((x * 3 + y * 5) % 7 === 0 ? '#a89858' : (y - topo) > 14 ? '#a8a060' : '#c0b070'); if ((x + y) % 11 === 0) cor = '#8a9a4a'; R(c, x, y, 1, 1, cor); } }
    for (let i = 0; i < w / 3; i++) { const x = hash(i * 1.3) * w, y = 190 + hash(i * 2.7) * 20, h = 3 + hash(i) * 6; R(c, x, y - h, 1, h, pick(['#c8b870', '#a8a058', '#d8c890', '#8a9a4a'], i)); }
    for (let i = 0; i < 7; i++) cupim(c, 60 + i * (w / 7) + hash(i * 3) * 50, 204, 10 + Math.floor(hash(i) * 8));
    cercaArame(c, 0, w, 206, '#6a4a2a', 3);
  }
  function mid111(c, w) { // camada k=1 (a cena): tudo que fica no lugar
    // cacaual sofrendo na seca (fileira no fundo da cena, plantada em linha)
    for (let i = 0; i < 26; i++) { const x = 40 + i * 92 + hash(i) * 30; if (Math.abs(x - R111.CATA) < 70 || Math.abs(x - R111.PAIOL) < 90) continue; c.drawImage(arvoreSpr('cacau', (i % 5) + 1, 1), Math.round(x - 28 * .9), Math.round(214 - 72 * .9), Math.round(56 * .9), Math.round(72 * .9)); }
    // PAIOL de taipa e palha (guarda o milho; não é casa)
    { const x = R111.PAIOL, y = 214; R(c, x - 44, y - 46, 88, 46, '#b8885a'); for (let j = 0; j < 46; j += 2) for (let i = 0; i < 88; i += 2) if (hash(i * 3 + j * 7) > .82) R(c, x - 44 + i, y - 46 + j, 2, 1, hash(i + j) > .5 ? '#a07048' : '#c89a6a');
      for (let j = 4; j < 46; j += 9) R(c, x - 44, y - 46 + j, 88, 1, '#8a6040'); for (let i = 4; i < 88; i += 11) R(c, x - 44 + i, y - 46, 1, 46, '#7a5434');
      R(c, x - 44, y - 46, 2, 46, '#d0a070'); R(c, x + 42, y - 46, 2, 46, '#7a5030');
      for (let j = 0; j < 20; j++) { const ww = 104 - j * 4.6; R(c, x - ww / 2, y - 46 - j, ww, 1, j % 3 ? '#c8a858' : '#a8883a'); if (j % 2) for (let i = 0; i < ww; i += 3) R(c, x - ww / 2 + i, y - 46 - j, 1, 1, '#e0c070'); }
      R(c, x - 52, y - 46, 104, 3, '#8a6a2a'); for (let i = 0; i < 104; i += 3) R(c, x - 52 + i, y - 43, 1, 2 + (i % 2), '#a8883a');
      R(c, x - 12, y - 30, 24, 30, '#4a2e1a'); R(c, x - 11, y - 29, 22, 29, '#6a4428'); for (let i = 0; i < 22; i += 5) R(c, x - 11 + i, y - 29, 1, 29, '#4a2e1a'); R(c, x - 11, y - 18, 22, 2, '#4a2e1a'); R(c, x + 6, y - 16, 2, 2, '#c8b070');
      for (let i = 0; i < 5; i++) { R(c, x + 18 + i * 5, y - 10, 4, 10, '#d8b848'); R(c, x + 18 + i * 5, y - 10, 4, 2, '#7a8a3a'); } // espigas de milho
      R(c, x - 40, y - 20, 18, 14, '#5a3a22'); R(c, x - 39, y - 19, 16, 12, '#2a1a10'); R(c, x - 38, y - 18, 14, 1, '#8a6040'); }
    // CAIXA D'ÁGUA de madeira em cima do jirau (vazia: a seca)
    { const x = R111.CAIXA, y = 214; for (const lx of [-20, 16]) { R(c, x + lx, y - 70, 4, 70, '#6a4a2a'); R(c, x + lx, y - 70, 1, 70, '#8a6a44'); } linha(c, x - 18, y - 10, x + 18, y - 60, '#5a3a22', 2); linha(c, x + 18, y - 10, x - 18, y - 60, '#5a3a22', 2);
      R(c, x - 26, y - 72, 52, 4, '#5a3a22'); R(c, x - 24, y - 104, 48, 32, '#8a5a32'); for (let i = 0; i < 48; i += 6) { R(c, x - 24 + i, y - 104, 1, 32, '#6a4224'); R(c, x - 22 + i, y - 104, 1, 32, '#a87444'); } for (const dy of [4, 16, 28]) { R(c, x - 25, y - 104 + dy, 50, 2, '#4a4a4e'); R(c, x - 25, y - 104 + dy, 50, 1, '#8a8a90'); }
      R(c, x - 24, y - 104, 48, 2, '#b8884e'); R(c, x + 22, y - 104, 2, 32, '#5a3a20'); R(c, x - 2, y - 72, 4, 40, '#5a5a60'); R(c, x - 2, y - 72, 1, 40, '#9a9aa0'); R(c, x - 6, y - 34, 12, 3, '#4a4a50');
      for (let i = 0; i < 6; i++) R(c, x - 20 + hash(i) * 40, y - 100 + hash(i * 2) * 20, 1, 2 + hash(i * 3) * 4, 'rgba(255,255,255,.12)'); }
    // POÇO de pedra com sarilho e balde
    { const x = R111.POCO, y = 214; for (let j = 0; j < 20; j += 5) for (let i = 0; i < 40; i += 8) { const ox = (j / 5) % 2 ? 4 : 0, q = hash(i + j * 3); R(c, x - 20 + i + ox, y - 20 + j, 7, 4, q > .5 ? '#9a948a' : '#8a8478'); R(c, x - 20 + i + ox, y - 20 + j, 7, 1, '#c0b8aa'); R(c, x - 14 + i + ox, y - 17 + j, 1, 3, '#5a564e'); }
      R(c, x - 21, y - 22, 42, 3, '#aaa498'); R(c, x - 21, y - 22, 42, 1, '#d0c8b8'); for (const lx of [-18, 15]) { R(c, x + lx, y - 52, 3, 30, '#6a4a2a'); R(c, x + lx, y - 52, 1, 30, '#8a6a44'); }
      R(c, x - 18, y - 46, 36, 4, '#7a5434'); R(c, x - 18, y - 46, 36, 1, '#a87a4a'); for (let i = 0; i < 6; i++) R(c, x - 12 + i * 4, y - 46, 2, 4, '#c8b890'); R(c, x + 18, y - 48, 6, 2, '#5a5a60'); R(c, x + 22, y - 48, 2, 6, '#5a5a60');
      R(c, x - 1, y - 42, 1, 12, '#c8b890'); R(c, x - 5, y - 30, 9, 7, '#6a6a70'); R(c, x - 5, y - 30, 9, 1, '#a8a8b0'); R(c, x - 4, y - 29, 2, 5, '#8a8a90');
      R(c, x - 22, y - 56, 44, 4, '#8a5a2a'); for (let j = 0; j < 8; j++) R(c, x - 24 + j * 2, y - 56 - j, 48 - j * 4, 1, j % 2 ? '#a8783a' : '#c8984a'); }
    // CARRO DE BOI parado, cheio de cacau seco
    { const x = R111.CARRO, y = 214; R(c, x - 40, y - 26, 80, 5, '#6a4a2a'); R(c, x - 40, y - 26, 80, 1, '#9a7448'); for (let i = 0; i < 80; i += 8) R(c, x - 40 + i, y - 40, 2, 14, '#7a5434'); R(c, x - 40, y - 40, 80, 2, '#8a6040');
      for (let i = 0; i < 14; i++) { const px = x - 34 + i * 5, py = y - 34 - (i % 3) * 2; R(c, px, py, 4, 6, pick(['#c87a2a', '#a85a1a', '#d89a3a'], i)); R(c, px, py, 1, 1, '#f0c070'); }
      for (const wx of [x - 22, x + 22]) { disco(c, wx, y - 12, 12, '#4a3020'); disco(c, wx, y - 12, 10, '#7a5434'); disco(c, wx, y - 12, 3, '#3a2414'); for (let k2 = 0; k2 < 4; k2++) { const a = k2 * Math.PI / 4; linha(c, wx - Math.cos(a) * 9, y - 12 - Math.sin(a) * 9, wx + Math.cos(a) * 9, y - 12 + Math.sin(a) * 9, '#5a3a22'); } R(c, wx - 8, y - 22, 4, 2, '#9a7448'); }
      R(c, x + 40, y - 22, 46, 3, '#6a4a2a'); R(c, x + 80, y - 26, 3, 10, '#6a4a2a'); }
    // espantalho
    { const x = R111.ESPANTA, y = 214; R(c, x - 1, y - 52, 3, 52, '#6a4a2a'); R(c, x - 16, y - 40, 32, 2, '#6a4a2a'); R(c, x - 10, y - 42, 20, 18, '#c84a3a'); for (let i = 0; i < 20; i += 4) R(c, x - 10 + i, y - 42, 2, 18, '#e8e2d2'); R(c, x - 6, y - 52, 12, 10, '#e8d8a8'); R(c, x - 4, y - 48, 2, 2, '#1a1a1a'); R(c, x + 2, y - 48, 2, 2, '#1a1a1a'); R(c, x - 3, y - 45, 6, 1, '#6a3a2a'); R(c, x - 10, y - 55, 20, 3, '#d8b848'); R(c, x - 6, y - 60, 12, 5, '#c8a838'); for (const hx of [-17, 15]) for (let k2 = 0; k2 < 3; k2++) R(c, x + hx + k2, y - 39 + k2, 1, 3, '#d8c070'); }
    // pilão e gamela, cocho seco e pedras soltas
    { const x = 620, y = 214; R(c, x - 7, y - 18, 14, 18, '#7a5434'); R(c, x - 7, y - 18, 3, 18, '#9a7448'); R(c, x - 8, y - 20, 16, 3, '#5a3a22'); R(c, x + 2, y - 40, 3, 24, '#8a6a44'); R(c, x + 1, y - 42, 5, 4, '#9a7a54'); }
    { const x = 1240, y = 214; R(c, x - 26, y - 10, 52, 10, '#6a4a2a'); R(c, x - 24, y - 9, 48, 3, '#3a2414'); R(c, x - 26, y - 10, 52, 1, '#8a6a44'); for (let i = 0; i < 6; i++) R(c, x - 22 + i * 8, y - 8, 4, 1, '#a89a6a'); }
    for (let i = 0; i < 40; i++) { const x = hash(i * 13) * w, y = 212 + hash(i) * 3; R(c, x, y, 4, 2, '#8a8478'); R(c, x, y, 3, 1, '#b8b0a2'); }
    // bica de bambu do riacho seco até o cocho (rachada)
    for (let x = 1200; x < 1300; x += 2) { const y = 182 + Math.round((x - 1200) * .25); R(c, x, y, 2, 3, '#a8a050'); R(c, x, y, 2, 1, '#d8c878'); if (x % 20 === 0) R(c, x, y - 1, 2, 5, '#6a6a30'); }
  }
  function d111(c, s, t, camL) {
    HK.sky(c, s, t, camL, {});
    passaros(c, t, camL, 5, 3, 24, 70);
    por(c, camada('111serra', larg(.06), LH, serra111), camL, .06);
    // urubus planando em círculo (seca)
    for (let i = 0; i < 3; i++) { const a = t * .35 + i * 2.1, x = 300 + Math.cos(a) * 60 - camL * .05, y = 54 + Math.sin(a) * 12, asa = Math.sin(t * 2 + i) > .7 ? 1 : 0; R(c, x - 4, y - asa, 4, 1, '#1a1a20'); R(c, x + 1, y - asa, 4, 1, '#1a1a20'); R(c, x, y, 1, 1, '#1a1a20'); }
    por(c, camada('111morros', larg(.14), LH, morros111), camL, .14);
    fileira(c, camL, t, .3, 196, 52, ['manga', 'ipe', 'seca', 'dende', 'jaca', 'manga', 'bananeira'], 11, [.7, 1]);
    por(c, camada('111pasto', larg(.55), LH, pasto111), camL, .55);
    // bois magros no pasto (andam devagar)
    for (let i = 0; i < 3; i++) { const wx = 220 + i * 520 + Math.sin(t * .05 + i) * 30, x = wx - camL * .55; if (visivel(x, 30)) boi(c, x, 206, t, i, i === 1 ? '#c89a6a' : '#e8e2d2'); }
    por(c, camada('111mid', W, LH, (g) => mid111(g, W)), camL, 1);
    // árvores vivas do HdMaps (balançam e soltam folha quando o herói passa)
    for (const [wx, k, sc] of [[160, 0, 1], [1000, 0, .9], [1720, 0, 1.05], [2130, 1, 1]]) { const x = wx - camL; if (visivel(x, 70)) arvore(c, x, 214, sc, k, t, wx); }
    // CATA-VENTO quebrado: torre de madeira, roda de pás que gira aos trancos, uma pá torta e o leme
    { const x = R111.CATA - camL; if (visivel(x, 60)) { const y = 214;
      for (let j = 0; j < 96; j += 2) { const ww = 6 + j * .12; R(c, x - ww, y - j, 2, 2, '#6a4a2a'); R(c, x + ww - 2, y - j, 2, 2, '#5a3a20'); if (j % 16 === 0) { R(c, x - ww, y - j, ww * 2, 2, '#7a5434'); linha(c, x - ww, y - j, x + ww, y - j - 14, '#5a3a22'); } }
      R(c, x - 5, y - 100, 10, 4, '#4a4a50'); const ang = Math.floor(t * 1.2) % 4 * (Math.PI / 8) + (Math.floor(t * 1.2) % 7 === 0 ? .1 : 0);
      for (let k2 = 0; k2 < 12; k2++) { const a = ang + k2 * TAU / 12, torta = k2 === 4 ? .35 : 0; const ex = x + Math.cos(a + torta) * 20, ey = y - 106 + Math.sin(a + torta) * 20; linha(c, x, y - 106, ex, ey, '#8a8a90'); const px2 = x + Math.cos(a + torta) * 14, py2 = y - 106 + Math.sin(a + torta) * 14; if (k2 !== 9) { R(c, px2 - 2, py2 - 2, 5, 4, k2 % 2 ? '#c8c8c0' : '#a8a8a0'); R(c, px2 - 2, py2 - 2, 2, 1, '#f0f0e8'); } }
      disco(c, x, y - 106, 3, '#5a5a60'); R(c, x - 1, y - 107, 1, 1, '#c8c8d0'); R(c, x + 3, y - 108, 22, 2, '#7a7a80'); R(c, x + 20, y - 116, 10, 12, '#c84a3a'); R(c, x + 20, y - 116, 10, 2, '#e86a5a'); txt(c, 'ARE', x + 25, y - 112, '#f2efe6', { s: 1 });
      R(c, x - 1, y - 100, 2, 70, '#5a5a60'); R(c, x - 6, y - 30, 12, 6, '#3a3a40'); R(c, x - 5, y - 29, 10, 1, '#7a7a80'); } }
    // galinhas ciscando, cachorro magro deitado na sombra, urubu no mourão
    for (const [wx, cor] of [[420, '#f2efe6'], [470, '#c87a3a'], [1330, '#2a2a2a'], [1390, '#f2efe6']]) { const x = wx + Math.sin(t * .3 + wx) * 10 - camL; if (visivel(x, 10)) galinha(c, x, 214, t, wx, cor); }
    { const x = 1010 - camL; if (visivel(x, 20)) cachorro(c, x, 214, t, 1); }
    { const x = 1880 - camL; if (visivel(x, 20)) { R(c, x - 1, 186, 3, 28, '#6a4a2a'); R(c, x - 1, 186, 1, 28, '#8a6a44'); urubu(c, x, 186, t, 2); } }
    borboletas(c, t, 3, 7); poeiraAr(c, t, 14, 5, 120, 210, 'rgba(255,236,190,.5)');
    // redemoinho de poeira atravessando de vez em quando (seca)
    { const ciclo = (t * .06) % 1; if (ciclo < .4) { const x = (1700 - ciclo * 900) - camL, y = 214; if (visivel(x, 30)) for (let j = 0; j < 24; j++) { const r = 2 + j * .5, a = t * 9 + j; R(c, x + Math.cos(a) * r, y - j * 1.4, 2, 1, `rgba(200,170,120,${(.5 - j * .016).toFixed(3)})`); } } }
    por(c, camada('111chao', W, LH, (g) => chao(g, 'seca', 11)), camL, 1);
  }
  HD[111] = { draw: d111, plat: PLAT.mourao, frente: (c, t, camL) => frenteCapim(c, t, camL, ['#c8b870', '#a8a058', '#8a9a4a', '#d8c890'], 3, .7), prado: 'seco', poeira: '#c8a878', poeiraVento: true, fora: true };


  /* ---------- peças de prédio e interior ---------- */
  // parede de reboco pintado com textura, manchas e rodapé
  function reboco(c, x, y, w, h, cor, sd = 0) { R(c, x, y, w, h, cor); ruido(c, x, y, w, h, [sh(cor, .94), sh(cor, 1.05), sh(cor, .9)], .16, sd); for (let i = 0; i < w / 50; i++) { const mx = x + hash(i + sd) * w, mh = 6 + hash(i + sd + 3) * 26; for (let j = 0; j < mh; j += 2) R(c, mx + Math.sin(j * .3) * 1, y + h - mh + j, 2 + hash(i) * 3, 2, `rgba(60,40,20,${(.12 * j / mh).toFixed(3)})`); } }
  function azulejo(c, x, y, w, h, a, b, tam = 6) { for (let j = 0; j < h; j += tam) for (let i = 0; i < w; i += tam) { const cor = ((i + j) / tam) % 2 ? a : b; R(c, x + i, y + j, tam, tam, cor); R(c, x + i, y + j, tam, 1, sh(cor, 1.12)); R(c, x + i, y + j, 1, tam, sh(cor, 1.06)); R(c, x + i + tam - 1, y + j, 1, tam, sh(cor, .82)); if (hash(i * 3 + j) > .95) linha(c, x + i + 1, y + j + 1, x + i + tam - 2, y + j + tam - 2, sh(cor, .7)); } }
  // janela com caixilho, vidro com reflexo diagonal e peitoril (o vidro fica transparente para ver o fundo)
  function janela(c, x, y, w, h, quadro = '#e8e2d2', o = {}) { R(c, x - 3, y - 3, w + 6, h + 6, sh(quadro, .55)); R(c, x - 2, y - 2, w + 4, h + 4, quadro); R(c, x - 2, y - 2, w + 4, 1, sh(quadro, 1.12)); c.clearRect(x, y, w, h); if (!o.cheio) { c.fillStyle = 'rgba(200,230,255,.10)'; c.fillRect(x, y, w, h); } for (let i = 0; i < w + h; i += 18) linha(c, x + i, y, x + i - h * .6, y + h, 'rgba(255,255,255,.18)'); const n = o.folhas || 2; for (let k = 1; k < n; k++) R(c, x + Math.round(w * k / n) - 1, y, 2, h, quadro); if (o.travessa !== false) R(c, x, y + Math.round(h * .38), w, 2, quadro); R(c, x - 4, y + h + 2, w + 8, 3, sh(quadro, .9)); R(c, x - 4, y + h + 2, w + 8, 1, sh(quadro, 1.15)); R(c, x - 4, y + h + 5, w + 8, 1, 'rgba(0,0,0,.25)'); }
  // pessoa de fundo (silhueta colorida, 2 quadros), para multidão e figurantes
  function figurante(c, x, y, t, sd, o = {}) { const pele = pick(['#c68a5e', '#8a5a3c', '#e0b090', '#6a4028', '#b07850'], sd), roupa = pick(o.roupas || ['#c84a3a', '#3a6ab8', '#e8c040', '#3a8a5a', '#e8e2d2', '#8a4aa8', '#2a2a30'], sd * 3 + 1), calca = pick(['#2a3a5a', '#4a3a2a', '#3a3a40', '#6a6a70'], sd * 7), cabelo = pick(['#1a1210', '#3a2418', '#6a4a2a', '#c8c0b0'], sd * 5), mexe = Math.sin(t * (o.vel || 2) + sd) > .5 ? 1 : 0, e = o.esc || 1;
    const P2 = (dx, dy, w, h, cor) => R(c, x + dx * e, y + dy * e, Math.max(1, w * e), Math.max(1, h * e), cor);
    P2(-3, -6, 2, 6, calca); P2(1, -6, 2, 6, calca); P2(-4, -15, 8, 9, roupa); P2(-4, -15, 8, 1, sh(roupa, 1.2)); P2(3, -15, 1, 9, sh(roupa, .75)); P2(-5, -14 + mexe, 1, 6, pele); P2(4, -14 - mexe * (o.braco ? 4 : 0), 1, 6 + (o.braco ? -2 : 0), pele); P2(-2, -20 + mexe * .5, 5, 5, pele); P2(-2, -21 + mexe * .5, 5, 2, cabelo); if (sd % 3 === 0) P2(-3, -20 + mexe * .5, 1, 4, cabelo); }
  function ventilador(c, x, y, t, sd) { R(c, x, y - 12, 1, 12, '#3a3a40'); R(c, x - 2, y - 1, 5, 3, '#5a5a60'); const f = Math.floor(t * 10 + sd) % 3; for (let k = 0; k < 3; k++) { const a = (k / 3 + f / 9) * TAU; const ex = x + Math.cos(a) * 12, ey = y + 1 + Math.sin(a) * 2; linha(c, x, y + 1, ex, ey, '#8a8a90', 2); } R(c, x - 1, y, 3, 2, '#c8c8d0'); }
  function lampadaTeto(c, x, y0, y, liga = true) { R(c, x, y0, 1, y - y0, '#2a2a2a'); R(c, x - 5, y, 11, 3, '#3a3e44'); R(c, x - 6, y + 3, 13, 1, '#5a5e64'); R(c, x - 2, y + 4, 5, 2, liga ? '#fff2c0' : '#6a6a60'); }
  function cartaz(c, x, y, w, h, fundo, sd, titulo) { R(c, x - 1, y - 1, w + 2, h + 2, 'rgba(0,0,0,.35)'); R(c, x, y, w, h, fundo); for (let j = 6; j < h - 3; j += 4) R(c, x + 3, y + j, (w - 6) * (.4 + hash(j + sd) * .6), 1, sh(fundo, .55)); if (titulo) R(c, x + 3, y + 2, w - 6, 2, titulo); R(c, x + w / 2 - 1, y - 2, 2, 2, '#c43c3a'); }

  /* =====================================================================================
     112 · UNIVERSIDADE DO CACAU · 1985 (14h30). O salão da feira de ciências: janelões para o campus
     (céu, ipês e o prédio da reitoria lá fora), vigas e ventiladores no teto, faixa da feira, azulejo,
     estandes com projetos (vulcão, placa solar, a bomba d'água a cacau do Edilson, o robô do Augusto),
     a mesa dos troféus, público de fundo assistindo, quadro de avisos e piso de granilite brilhando.
     ===================================================================================== */
  function campus112(c) { const w = larg(.3); // lá fora (visto pelas janelas)
    for (let x = 0; x < w; x++) { const y = 150 + Math.round(Math.sin(x * .02) * 4); R(c, x, y, 1, LH - y, (x + y) % 5 ? '#7ab060' : '#6aa050'); }
    for (let i = 0; i < w / 160; i++) { const x = 60 + i * 160; R(c, x, 70, 120, 84, '#d8cdb8'); R(c, x, 70, 120, 3, '#b8ad98'); for (let jy = 80; jy < 146; jy += 16) for (let jx = 8; jx < 112; jx += 14) { R(c, x + jx, jy, 9, 10, '#6a8aa8'); R(c, x + jx, jy, 9, 2, '#a8c8e0'); R(c, x + jx, jy + 10, 9, 1, '#a89c88'); } R(c, x + 48, 120, 24, 34, '#5a3a22'); R(c, x + 40, 60, 40, 10, '#c8bca6'); }
    for (let i = 0; i < w / 40; i++) { const x = 20 + i * 40 + hash(i) * 20; c.drawImage(arvoreSpr(i % 3 ? 'ipe' : 'manga', (i % 5) + 1, 1), Math.round(x - 28), 154 - 72); } }
  function sala112(c, w) {
    // paredes: reboco creme em cima, azulejo verde-água embaixo, faixa marrom
    reboco(c, 0, 0, w, 150, '#e8dcc0', 7); azulejo(c, 0, 150, w, 62, '#9ad0c4', '#b8e0d4'); R(c, 0, 148, w, 3, '#7a5434'); R(c, 0, 148, w, 1, '#a87a4a');
    // teto: forro de madeira e vigas
    for (let x = 0; x < w; x += 4) R(c, x, 0, 4, 22, (x / 4) % 2 ? '#a87a4a' : '#9a6c40'); R(c, 0, 22, w, 3, '#5a3a22'); for (let x = 30; x < w; x += 120) { R(c, x, 0, 10, 26, '#6a4428'); R(c, x, 0, 2, 26, '#8a6040'); R(c, x + 8, 0, 2, 26, '#4a2e18'); }
    // janelões (vazados: o campus aparece atrás)
    for (let x = 40; x < w; x += 150) { janela(c, x, 40, 70, 84, '#f2efe6', { folhas: 3 }); for (let k = 0; k < 6; k++) R(c, x + 2 + k * 11, 30, 8, 9, k % 2 ? '#c84a3a' : '#e8c040'); }
    // quadro de avisos e lousas
    for (let x = 115; x < w; x += 300) { R(c, x - 2, 60, 34, 40, '#6a4a2a'); R(c, x, 62, 30, 36, '#c8a070'); ruido(c, x, 62, 30, 36, ['#b89060', '#d8b080'], .2, x); cartaz(c, x + 3, 65, 10, 12, '#f2efe6', x, '#c43c3a'); cartaz(c, x + 16, 66, 11, 9, '#ffe08a', x + 1); cartaz(c, x + 5, 80, 12, 14, '#a8d8f0', x + 2, '#2a5a9a'); cartaz(c, x + 19, 79, 8, 10, '#f2c0c0', x + 3); }
    for (let x = 265; x < w; x += 600) { R(c, x - 3, 56, 66, 46, '#6a4428'); R(c, x, 59, 60, 40, '#24503a'); ruido(c, x, 59, 60, 40, ['#2a5a42', '#1e4632'], .2, x); txt(c, 'E=mc²', x + 18, 66, '#e8e8d8', { s: 1 }); linha(c, x + 6, 90, x + 20, 78, '#e8e8d8'); linha(c, x + 20, 78, x + 32, 86, '#e8e8d8'); linha(c, x + 32, 86, x + 52, 70, '#e8e8d8'); R(c, x + 4, 97, 20, 2, '#d8d0c0'); R(c, x + 30, 97, 6, 2, '#f2f2f2'); }
    // relógio de parede
    for (let x = 520; x < w; x += 900) { disco(c, x, 34, 8, '#3a2a1a'); disco(c, x, 34, 7, '#f2efe6'); R(c, x, 28, 1, 6, '#1a1a1a'); R(c, x, 34, 4, 1, '#1a1a1a'); }
    // faixa da feira, bandeirinhas e luminárias
    for (let x = 0; x < w; x += 2) { const y = 28 + Math.round(Math.abs(Math.sin(x / 60 * Math.PI)) * 6); R(c, x, y, 2, 1, '#3a3a3a'); if (x % 12 === 0) { const cor = pick(['#c84a3a', '#e8c040', '#3a8a5a', '#3a6ab8', '#f2efe6'], x / 12); R(c, x, y + 1, 6, 3, cor); R(c, x + 1, y + 4, 4, 2, cor); R(c, x + 2, y + 6, 2, 1, cor); } }
    for (let x = 600; x < w; x += 1100) { R(c, x - 70, 40, 140, 16, '#2a5a9a'); R(c, x - 70, 40, 140, 2, '#4a7aba'); R(c, x - 70, 54, 140, 2, '#1a3a6a'); txt(c, 'FEIRA DE CIÊNCIAS 1985', x, 45, '#ffe08a', { s: 1 }); R(c, x - 70, 36, 1, 4, '#3a3a3a'); R(c, x + 69, 36, 1, 4, '#3a3a3a'); }
    // estandes (fundo): cada um com um projeto
    const projetos = ['vulcao', 'solar', 'bomba', 'robo', 'radio', 'trofeus', 'planta', 'motor'];
    for (let i = 0, x = 90; x < w - 60; x += 220, i++) { const tipo = projetos[i % projetos.length], y = 212;
      R(c, x - 40, y - 34, 80, 34, '#2a5a9a'); R(c, x - 40, y - 34, 80, 3, '#4a7aba'); R(c, x - 40, y - 3, 80, 3, '#1a3a6a'); for (let k = 0; k < 80; k += 16) R(c, x - 40 + k, y - 31, 1, 28, '#24508a'); R(c, x - 44, y - 38, 88, 4, '#e8e2d2'); R(c, x - 44, y - 38, 88, 1, '#ffffff');
      R(c, x - 30, y - 84, 60, 40, '#f2efe6'); R(c, x - 30, y - 84, 60, 2, '#ffffff'); R(c, x - 31, y - 85, 1, 42, '#b8b0a0'); R(c, x + 29, y - 85, 1, 42, '#b8b0a0'); for (let k = 0; k < 4; k++) R(c, x - 26, y - 76 + k * 7, 20 + hash(i + k) * 28, 2, k ? '#5a5a6a' : '#c43c3a'); R(c, x - 2, y - 44, 4, 6, '#b8b0a0');
      if (tipo === 'vulcao') { for (let j = 0; j < 18; j++) R(c, x - 2 - j, y - 56 + j, 4 + j * 2, 1, j % 3 ? '#8a5a3a' : '#a87048'); R(c, x - 3, y - 58, 6, 3, '#e84a2a'); R(c, x - 1, y - 60, 2, 2, '#ffb040'); }
      if (tipo === 'solar') { R(c, x - 18, y - 58, 30, 16, '#2a3a6a'); for (let k = 0; k < 30; k += 5) R(c, x - 18 + k, y - 58, 1, 16, '#6a8ac8'); R(c, x - 18, y - 51, 30, 1, '#6a8ac8'); R(c, x - 2, y - 42, 2, 4, '#5a5a60'); R(c, x + 18, y - 52, 6, 10, '#c8a040'); }
      if (tipo === 'bomba') { R(c, x - 20, y - 60, 14, 22, '#b8a060'); R(c, x - 20, y - 60, 14, 2, '#d8c080'); R(c, x - 4, y - 54, 18, 3, '#6a6a70'); R(c, x + 12, y - 58, 6, 20, '#3a6ab8'); R(c, x + 12, y - 58, 2, 20, '#5a8ad8'); R(c, x - 16, y - 66, 6, 6, '#c87a2a'); txt(c, 'CACAU', x - 13, y - 50, '#5a3a1a', { s: 1 }); }
      if (tipo === 'robo') { R(c, x - 10, y - 66, 20, 18, '#d8b030'); R(c, x - 10, y - 66, 20, 2, '#f8d860'); R(c, x - 6, y - 74, 12, 8, '#c8a028'); R(c, x - 4, y - 71, 2, 2, '#ff3a2a'); R(c, x + 2, y - 71, 2, 2, '#ff3a2a'); R(c, x - 14, y - 62, 4, 12, '#b89028'); R(c, x + 10, y - 62, 4, 12, '#b89028'); txt(c, 'D', x, y - 60, '#6a4a10', { s: 1 }); }
      if (tipo === 'radio') { R(c, x - 16, y - 54, 32, 16, '#6a4a2a'); R(c, x - 14, y - 52, 14, 12, '#2a2a2a'); for (let k = 0; k < 6; k++) R(c, x - 13 + k * 2, y - 51, 1, 10, '#4a4a4a'); disco(c, x + 8, y - 46, 3, '#c8b070'); R(c, x + 10, y - 62, 1, 8, '#8a8a90'); }
      if (tipo === 'trofeus') for (let k = 0; k < 3; k++) { const tx = x - 16 + k * 14, h = k === 1 ? 18 : 12; R(c, tx, y - 38 - h, 8, h - 4, '#e8c040'); R(c, tx, y - 38 - h, 2, h - 4, '#fff0a0'); R(c, tx + 2, y - 42, 4, 4, '#c8a020'); R(c, tx - 1, y - 42, 10, 2, '#6a4a2a'); }
      if (tipo === 'planta') { R(c, x - 6, y - 50, 12, 12, '#a85a2a'); for (let k = 0; k < 7; k++) { linha(c, x, y - 50, x - 10 + k * 3, y - 66 + (k % 2) * 4, '#3a8a3a'); } }
      if (tipo === 'motor') { R(c, x - 14, y - 56, 28, 18, '#7a7a82'); R(c, x - 14, y - 56, 28, 2, '#b8b8c0'); disco(c, x - 4, y - 47, 5, '#5a5a60'); disco(c, x - 4, y - 47, 2, '#c8a040'); R(c, x + 6, y - 60, 4, 6, '#b8b8c0'); } }
    // cadeiras de fórmica encostadas e a lixeira
    for (let x = 200; x < w; x += 440) for (let k = 0; k < 3; k++) { const cx = x + k * 12; R(c, cx, 196, 9, 2, '#c84a3a'); R(c, cx, 184, 9, 2, '#c84a3a'); R(c, cx, 186, 1, 26, '#8a8a90'); R(c, cx + 8, 186, 1, 26, '#8a8a90'); }
  }
  function d112(c, s, t, camL) {
    HK.sky(c, s, t, camL, {});
    por(c, camada('112campus', larg(.3), LH, campus112), camL, .3);
    if ((s?.night || 0) > .05) { R(c, 0, 0, LW, 212, `rgba(10,16,44,${(s.night * .62).toFixed(3)})`); cada(camL * .3, 90, 20, 10, (sx, i) => { if (hash(i * 7) > .55) R(c, sx, 120 + hash(i) * 40, 3, 4, `rgba(255,220,140,${(s.night * .8).toFixed(2)})`); }); } // de noite o campus lá fora escurece e acende janela
    // público de fundo (sobe e desce, aplaude), entre as janelas e os estandes
    por(c, camada('112sala', W, LH, (g) => sala112(g, W)), camL, 1);
    // público da feira olhando os estandes (anda devagar, aponta, cochicha)
    cada(camL, 34, 30, 20, (sx, i) => { if (hash(i * 3) < .45) return; const anda = Math.round(Math.sin(t * .3 + i) * 6); R(c, sx + anda - 5, 213, 11, 1, 'rgba(0,0,0,.18)'); figurante(c, sx + anda, 213, t, i, { vel: 2.4, braco: hash(i) > .75 }); });
    cada(camL, 300, 120, 20, (sx, i) => ventilador(c, sx, 26, t, i));
    // fumacinha do vulcão de bicarbonato, faíscas do motor e o robô piscando
    cada(camL, 1760, 90, 40, (sx) => fumaca(c, sx, 150, t, 5, 30, '#e8e2d2', .5));
    poeiraAr(c, t, 18, 4, 40, 200, 'rgba(255,248,220,.5)');
    // feixes de sol entrando pelos janelões
    cada(camL, 150, 40, 120, (sx) => { c.save(); c.globalCompositeOperation = 'lighter'; for (let j = 0; j < 90; j += 2) R(c, sx + j * .9, 124 + j, 70, 2, `rgba(255,236,190,${(.06 - j * .0006).toFixed(3)})`); c.restore(); });
    por(c, camada('112chao', W, LH, (g) => chao(g, 'piso', 112, { a: '#d8d0c0', b: '#c0b8a8' })), camL, 1);
    // reflexo das janelas no piso encerado
    cada(camL, 150, 40, 80, (sx) => { for (let j = 0; j < 14; j += 2) R(c, sx + 6 + j, 216 + j, 58 - j * 2, 1, `rgba(255,255,255,${(.16 - j * .01).toFixed(3)})`); });
  }
  HD[112] = { draw: d112, plat: PLAT.estande, frente: (c, t, camL) => cada(camL, 380, 60, 60, (sx, i) => { for (let k = 0; k < 4; k++) { const x = sx + k * 16; R(c, x, 258, 3, 12, '#5a5a60'); R(c, x - 6, 258, 14, 3, '#c84a3a'); } R(c, sx - 6, 262, 70, 2, '#b8a060'); }, 1.25), ervas: false, poeira: '#c8c0b0' };

  /* =====================================================================================
     90 · OFICINA DO PONTAL · 1989 (9h30). O galpão do Edilson e do Augusto com o portão aberto para o
     Pontal: mar, barcos de pesca balançando, coqueiros e a ponte ao longe. Dentro: parede de tijolo com
     reboco caindo, painel de ferramentas com contorno pintado, prateleiras de potes, o Fuscão a gás no
     macaco, o protótipo do motor na bancada, calendário de 1989, rádio, ventilador, fios e luz com poeira.
     ===================================================================================== */
  function tijolo(c, x, y, w, h, base, sd = 0) { R(c, x, y, w, h, sh(base, .66)); for (let j = 0; j < h; j += 5) { const off = (j / 5) % 2 ? 6 : 0; for (let i = -off; i < w; i += 12) { const bx = Math.max(x, x + i), bw = Math.min(11, x + i + 11 - bx, x + w - bx); if (bw <= 0) continue; const q = .86 + hash(i * 3 + j * 7 + sd) * .26, cor = sh(base, q); R(c, bx, y + j, bw, 4, cor); R(c, bx, y + j, bw, 1, sh(cor, 1.12)); R(c, bx + bw - 1, y + j + 1, 1, 3, sh(cor, .8)); if (hash(i + j + sd) > .93) R(c, bx + 2, y + j + 1, 3, 2, sh(cor, .7)); } } }
  function mar90(c) { const w = larg(.2); degrade(c, 0, 120, w, 100, '#5aa8d0', '#2a6a98', 8); for (let i = 0; i < w * 1.2; i++) { const x = hash(i) * w, y = 124 + hash(i * 3) * 90; R(c, x, y, 3 + hash(i * 5) * 6, 1, i % 2 ? '#a8d8f0' : '#3a7aa8'); }
    for (let x = 0; x < w; x++) { const y = 118 + Math.round(Math.sin(x * .03) * 2); R(c, x, y - 8 - Math.round(Math.abs(Math.sin(x * .011)) * 10), 1, 10 + Math.round(Math.abs(Math.sin(x * .011)) * 10), '#6a9a8a'); } // morro do outro lado
    for (let x = 30; x < w; x += 150) { R(c, x, 106, 60, 3, '#c8c8c0'); for (let k = 0; k < 60; k += 10) R(c, x + k, 106, 2, 14, '#a8a8a0'); } // a ponte
    for (let i = 0; i < w / 90; i++) { const x = 40 + i * 90 + hash(i) * 40; c.drawImage(arvoreSpr('coqueiro', (i % 5) + 1, 1), x - 28, 210 - 72); }
    for (let x = 0; x < w; x++) R(c, x, 200 + Math.round(Math.sin(x * .05) * 2), 1, 20, (x * 7) % 5 ? '#e8d8a8' : '#d8c898'); }
  function galpao90(c, w) {
    tijolo(c, 0, 26, w, 186, '#b8644a', 90);
    // reboco que sobrou, manchas de umidade e de graxa
    // reboco que sobrou: borda irregular coluna por coluna, espessura (luz em cima, sombra embaixo), rachaduras,
    // tijolo aparecendo nos buracos e mancha de umidade escorrendo
    for (let i = 0; i < w / 120; i++) { const x0 = Math.round(hash(i * 5) * w), ww = 40 + Math.round(hash(i) * 60), hh = 30 + Math.round(hash(i * 2) * 50), y0 = 30 + Math.round(hash(i * 3) * 80), cor = '#cdbd9c';
      let tw = hh * .25, bw = hh * .2; for (let k = 0; k < ww; k += 2) { const u = k / ww, ponta = Math.min(1, Math.min(u, 1 - u) * 8); tw = Math.max(0, Math.min(hh * .5, tw + (hash(k * 7 + i) - .5) * 7)); bw = Math.max(0, Math.min(hh * .45, bw + (hash(k * 3 + i * 5) - .5) * 7)); const top = y0 + Math.round(tw + (1 - ponta) * hh * .35), bot = y0 + hh - Math.round(bw + (1 - ponta) * hh * .3); if (bot - top < 3) continue;
        R(c, x0 + k, top, 2, bot - top, sh(cor, .92 + hash(k + i * 11) * .14)); R(c, x0 + k, top, 2, 1, sh(cor, 1.14)); R(c, x0 + k, bot, 2, 2, 'rgba(40,20,10,.45)'); if (hash(k * 13 + i) > .93) R(c, x0 + k, top + 2 + hash(k) * (bot - top - 4), 2, 3, sh('#b8644a', .85)); }
      ruido(c, x0 + 4, y0 + 6, ww - 8, hh - 12, ['#c2b292', '#dccaa8', '#b4a484'], .14, i);
      for (let r2 = 0; r2 < 2; r2++) { let cx = x0 + 6 + hash(i * 9 + r2) * (ww - 12), cy = y0 + hh * .3; for (let j = 0; j < 8; j++) { R(c, cx, cy, 1, 2, '#7a6a52'); cx += Math.round((hash(j + i + r2 * 5) - .5) * 4); cy += 2; } }
      for (let j = 0; j < 18; j += 2) R(c, x0 + ww * .6 + Math.sin(j * .5), y0 + hh * .55 + j, 3, 2, `rgba(90,70,40,${(.18 - j * .008).toFixed(3)})`); }
    for (let i = 0; i < w / 80; i++) { const x = hash(i * 9 + 1) * w; for (let j = 0; j < 30; j += 2) R(c, x + Math.sin(j * .4) * 2, 150 + j, 4 + hash(i) * 6, 2, `rgba(30,24,16,${(.04 + j * .006).toFixed(3)})`); }
    // telhado: tesouras de madeira e telha vã
    R(c, 0, 0, w, 26, '#3a2a1e'); for (let x = 0; x < w; x += 6) { R(c, x, 2, 5, 6, (x / 6) % 2 ? '#a8543a' : '#984a32'); R(c, x, 8, 5, 6, (x / 6) % 2 ? '#984a32' : '#a8543a'); R(c, x, 14, 5, 6, (x / 6) % 2 ? '#a8543a' : '#884028'); } for (let x = 0; x < w; x += 180) { R(c, x, 20, 180, 4, '#5a3a22'); linha(c, x, 24, x + 90, 2, '#5a3a22', 2); linha(c, x + 180, 24, x + 90, 2, '#5a3a22', 2); R(c, x + 89, 2, 2, 22, '#5a3a22'); }
    // telhas de vidro deixando passar sol
    for (let x = 140; x < w; x += 360) c.clearRect(x, 2, 12, 18);
    // PORTÃO aberto para o Pontal (vazado)
    for (const px of [520, 1640]) { R(c, px - 4, 58, 168, 154, '#4a3a2e'); c.clearRect(px, 62, 160, 150); R(c, px, 62, 160, 5, '#6a6a70'); for (let k = 0; k < 160; k += 4) R(c, px + k, 62, 2, 5, '#8a8a90'); R(c, px - 4, 58, 168, 4, '#3a2a1e'); for (let k = 0; k < 16; k += 2) R(c, px + 160, 62 + k * 8, 10, 6, '#7a7a80'); }
    // PAINEL DE FERRAMENTAS com o contorno pintado de cada uma
    for (let x = 140; x < w; x += 820) { R(c, x - 2, 80, 124, 64, '#4a3420'); R(c, x, 82, 120, 60, '#c8a878'); for (let j = 86; j < 140; j += 5) for (let i = 4; i < 118; i += 5) R(c, x + i, j, 1, 1, '#8a6a48');
      const f = [[8, 90, 3, 30, '#8a8a92'], [18, 88, 4, 26, '#c43c3a'], [30, 92, 18, 4, '#5a5a62'], [30, 92, 4, 20, '#5a5a62'], [56, 88, 3, 34, '#8a8a92'], [56, 88, 10, 4, '#8a8a92'], [74, 90, 6, 22, '#e8b030'], [86, 88, 3, 28, '#2a6ab8'], [96, 92, 16, 3, '#8a8a92'], [100, 112, 12, 12, '#3a3a3a'], [12, 124, 30, 3, '#7a5434'], [50, 124, 20, 10, '#c8302a']];
      for (const [fx, fy, fw, fh] of f) R(c, x + fx - 1, fy - 1, fw + 2, fh + 2, 'rgba(255,255,255,.55)'); for (const [fx, fy, fw, fh, cor] of f) { if (hash(fx + x) > .85) continue; R(c, x + fx, fy, fw, fh, cor); R(c, x + fx, fy, 1, fh, sh(cor, 1.3)); } }
    // prateleiras de potes, latas e caixas
    for (let x = 330; x < w; x += 820) for (let k = 0; k < 3; k++) { const y = 70 + k * 30; R(c, x, y, 100, 3, '#6a4a2a'); R(c, x, y, 100, 1, '#9a7448'); R(c, x + 2, y + 3, 4, 3, '#4a3420'); R(c, x + 94, y + 3, 4, 3, '#4a3420'); for (let i = 4; i < 96; i += 8) { const q = hash(x + i + k * 9); if (q < .3) { R(c, x + i, y - 9, 6, 9, '#b8c8c0'); R(c, x + i, y - 9, 6, 2, '#5a5a5a'); R(c, x + i + 1, y - 6, 4, 4, pick(['#c84a3a', '#e8c040', '#3a3a3a'], i)); } else if (q < .55) { R(c, x + i, y - 8, 7, 8, pick(['#c84a3a', '#3a6ab8', '#e8c040', '#3a8a5a'], i + k)); R(c, x + i, y - 8, 7, 1, '#e8e8e8'); } else if (q < .8) { R(c, x + i, y - 6, 8, 6, '#a8804a'); R(c, x + i, y - 6, 8, 1, '#c8a06a'); R(c, x + i + 2, y - 4, 4, 1, '#5a3a22'); } } }
    // calendário 1989, rádio, quadro de força com fios, pôster
    for (let x = 470; x < w; x += 1100) { R(c, x, 74, 24, 32, '#f2efe6'); R(c, x, 74, 24, 10, '#c84a3a'); txt(c, '1989', x + 12, 77, '#ffffff', { s: 1 }); for (let j = 88; j < 104; j += 3) for (let i = 2; i < 22; i += 3) R(c, x + i, j, 2, 2, hash(i + j) > .8 ? '#c84a3a' : '#5a5a6a'); }
    for (let x = 980; x < w; x += 1100) { R(c, x, 60, 22, 30, '#6a6a70'); R(c, x + 2, 62, 18, 26, '#8a8a92'); R(c, x + 8, 66, 6, 6, '#3a3a3a'); fio(c, x + 11, 90, x + 60, 120, 10, '#1a1a1a'); fio(c, x + 11, 60, x - 80, 30, 6, '#1a1a1a'); txt(c, '⚡', x + 11, 80, '#e8c040', { s: 1 }); }
    for (let x = 1240; x < w; x += 1100) { R(c, x, 68, 34, 46, '#1a3a6a'); R(c, x + 2, 70, 30, 30, '#e8a040'); disco(c, x + 17, 84, 8, '#f8d060'); R(c, x + 4, 104, 26, 2, '#e8e2d2'); R(c, x + 4, 108, 18, 2, '#e8e2d2'); }
    // bancada comprida embaixo com torno, latas de óleo e o protótipo do motor
    for (let x = 60; x < w; x += 560) { R(c, x, 170, 160, 6, '#6a4224'); R(c, x, 170, 160, 2, '#9a6a3a'); for (const lx of [x + 4, x + 150]) R(c, lx, 176, 6, 36, '#4a2e18'); R(c, x + 6, 200, 148, 3, '#4a2e18');
      R(c, x + 10, 160, 20, 10, '#3a5a7a'); R(c, x + 10, 160, 20, 2, '#5a7a9a'); R(c, x + 24, 156, 4, 4, '#2a2a2a');
      for (let k = 0; k < 3; k++) { R(c, x + 110 + k * 12, 160, 9, 10, pick(['#c84a3a', '#e8c040', '#2a6a3a'], k)); R(c, x + 110 + k * 12, 160, 9, 1, '#e8e8e8'); }
      R(c, x + 50, 150, 40, 20, '#9a8a6a'); R(c, x + 50, 150, 40, 2, '#c8b890'); disco(c, x + 62, 160, 6, '#7a6a4a'); disco(c, x + 62, 160, 3, '#c8a040'); R(c, x + 76, 144, 10, 8, '#8ad8e8'); R(c, x + 76, 144, 3, 8, '#c8f0f8'); fio(c, x + 90, 160, x + 104, 168, 4, '#c43c3a');
      for (let k = 0; k < 4; k++) R(c, x + 20 + k * 30, 190 + (k % 2) * 6, 14, 22 - (k % 2) * 6, pick(['#5a5a62', '#7a5434', '#3a3a40'], k)); }
  }
  function fusca90(c, x, y, t) { const cor = '#4a8ac8'; R(c, x - 46, y - 22, 92, 16, sh(cor, .6)); R(c, x - 44, y - 22, 88, 14, cor); for (let j = 0; j < 14; j++) { const ww = 60 - j * 2.2; R(c, x - ww / 2 - 4, y - 36 + j, ww, 1, j < 2 ? sh(cor, 1.25) : cor); } R(c, x - 22, y - 33, 18, 9, '#a8d8f0'); R(c, x + 2, y - 33, 16, 9, '#a8d8f0'); R(c, x - 22, y - 33, 18, 2, '#e8f8ff'); R(c, x - 44, y - 22, 88, 2, sh(cor, 1.3)); R(c, x + 40, y - 18, 6, 4, '#f8e8a0'); R(c, x - 46, y - 18, 4, 4, '#c84a3a'); R(c, x - 46, y - 9, 92, 3, '#b8b8c0');
    disco(c, x - 26, y - 6, 8, '#1a1a1a'); disco(c, x - 26, y - 6, 4, '#8a8a92'); R(c, x + 18, y - 10, 18, 10, '#5a5a62'); R(c, x + 20, y - 4, 14, 4, '#c84a3a'); // roda tirada e macaco
    R(c, x + 22, y - 30, 12, 10, '#b8a050'); R(c, x + 22, y - 30, 12, 2, '#e8d080'); txt(c, 'GÁS', x + 28, y - 27, '#5a3a1a', { s: 1 }); fio(c, x + 34, y - 26, x + 52, y - 8, 4, '#2a2a2a'); }
  function d90(c, s, t, camL) {
    HK.sky(c, s, t, camL, {});
    por(c, camada('90mar', larg(.2), LH, mar90), camL, .2);
    // barcos de pesca balançando no mar e gaivotas (vistos pelo portão)
    cada(camL, 210, 40, 40, (sx, i) => { const y = 168 + Math.sin(t * 1.4 + i) * 1.5, inc = Math.round(Math.sin(t * 1.4 + i + 1)); R(c, sx - 14, y, 28, 4, pick(['#c84a3a', '#2a6ab8', '#e8e2d2'], i)); R(c, sx - 12, y + 4, 24, 2, '#3a2a1a'); R(c, sx - 1, y - 18, 2, 18, '#5a3a22'); for (let j = 0; j < 14; j++) R(c, sx + 1, y - 16 + j, 1 + j * .6 + inc, 1, '#f2efe6'); R(c, sx - 16, y + 6, 32, 1, 'rgba(255,255,255,.4)'); }, .2);
    passaros(c, t, camL, 4, 9, 60, 110, '#f2f2f2');
    por(c, camada('90galpao', W, LH, (g) => galpao90(g, W)), camL, 1);
    // o Fuscão a gás no macaco e o carrinho de ferramentas
    cada(camL, 2400, 1080, 70, (sx) => fusca90(c, sx, 212, t));
    // lâmpadas de fio balançando, ventilador de pé girando, faísca de solda de vez em quando
    cada(camL, 240, 100, 20, (sx, i) => { const bal = Math.round(Math.sin(t * 1.2 + i) * 2); lampadaTeto(c, sx + bal, 24, 54 + (i % 2) * 6); });
    cada(camL, 1100, 900, 20, (sx) => { R(c, sx, 180, 2, 32, '#4a4a50'); R(c, sx - 6, 210, 14, 2, '#3a3a40'); disco(c, sx + 1, 176, 9, '#3a3a40'); const f = Math.floor(t * 14) % 2; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + f * Math.PI / 4; R(c, sx + 1 + Math.cos(a) * 5 - 1, 176 + Math.sin(a) * 5 - 1, 3, 3, '#8a8a92'); } disco(c, sx + 1, 176, 2, '#c8c8d0'); });
    cada(camL, 560, 120, 20, (sx, i) => { if (Math.floor(t * 3 + i) % 7 === 0) for (let k = 0; k < 6; k++) { const a = hash(k + Math.floor(t * 20)) * TAU; R(c, sx + Math.cos(a) * (2 + k), 156 + Math.sin(a) * (2 + k), 1, 1, k % 2 ? '#fff6a0' : '#ffb040'); } });
    // gato da oficina dormindo na prateleira, rabinho mexendo
    cada(camL, 1640, 380, 20, (sx) => { R(c, sx, 64, 12, 5, '#3a3a3a'); R(c, sx + 10, 62, 5, 4, '#3a3a3a'); R(c, sx + 11, 61, 1, 1, '#3a3a3a'); R(c, sx + 14, 61, 1, 1, '#3a3a3a'); R(c, sx - 3, 66 + Math.round(Math.sin(t * 2)), 3, 1, '#3a3a3a'); });
    // feixes de sol das telhas de vidro e do portão, com poeira
    cada(camL, 360, 140, 60, (sx) => { c.save(); c.globalCompositeOperation = 'lighter'; for (let j = 0; j < 190; j += 2) R(c, sx + j * .35, 20 + j, 14 + j * .12, 2, `rgba(255,232,170,${(.08 - j * .0003).toFixed(3)})`); c.restore(); });
    poeiraAr(c, t, 24, 90, 30, 210, 'rgba(255,240,200,.6)');
    por(c, camada('90chao', W, LH, (g) => chao(g, 'cimento', 90, { cor: '#8a8478', mancha: 'rgba(20,16,10,.45)' })), camL, 1);
  }
  const luz90 = (g, s, t, camL) => { cada(camL, 240, 100, 30, (sx, i) => { const bal = Math.round(Math.sin(t * 1.2 + i) * 2); brilho(g, sx + bal, 60 + (i % 2) * 6, 26, '255,226,150', .35); X.HK.lampGlow?.(g, sx * 1, 60, .3); }); };
  HD[90] = { draw: d90, lights: luz90, plat: PLAT.bancada, frente: (c, t, camL) => cada(camL, 520, 200, 60, (sx, i) => { if (i % 2) { R(c, sx, 252, 30, 18, '#2a1e16'); R(c, sx, 252, 30, 2, '#5a4030'); R(c, sx + 4, 248, 6, 4, '#5a5a60'); } else { for (let k = 0; k < 3; k++) { disco(c, sx + k * 6, 262 - k * 3, 7, '#141414'); disco(c, sx + k * 6, 262 - k * 3, 3, '#3a3a3a'); } } }, 1.25), poeira: '#8a8478' };

  /* =====================================================================================
     91 · ITABUNA, AV. DO CINQUENTENÁRIO · 1989 (20h36). A avenida à noite: sobrados coloniais coloridos
     com platibanda, o Cine Itabuna com letreiro de lâmpadas piscando, loja de TV com vitrine cheia de
     televisores ligados, farmácia com cruz de néon, bar com mesas na calçada, orelhão, poste de luz
     amarela com mariposas, fusca e Chevette passando, e ao fundo a tecelagem pegando fogo (brilho laranja).
     ===================================================================================== */
  function fundo91(c) { const w = larg(.25); // morros escuros com casinhas acesas + chaminé da tecelagem
    relevo(c, w, 90, 90, (x) => 28 + Math.sin(x * .013) * 12 + Math.sin(x * .041) * 5, { luz: '#2a3448', meio: '#222a3c', sombra: '#1a2030', crista: '#3a4660' });
    for (let i = 0; i < w / 5; i++) { const x = hash(i * 3.3) * w, y = 140 + hash(i * 1.7) * 36; R(c, x, y, 3, 2, '#1a1e28'); if (hash(i) > .55) R(c, x + 1, y, 1, 1, pick(['#ffd880', '#ffe8b0', '#a8d0ff'], i)); }
    for (let x = 0; x < w; x += 70 + Math.floor(hash(x) * 50)) { const h = 50 + hash(x * 2) * 40, ww = 30 + hash(x) * 30; R(c, x, 180 - h, ww, h, '#283040'); R(c, x, 180 - h, 2, h, '#343e52'); for (let jy = 184 - h; jy < 176; jy += 7) for (let jx = 4; jx < ww - 4; jx += 6) if (hash(x + jx * 3 + jy) > .5) R(c, x + jx, jy, 3, 4, pick(['#ffd880', '#f8c060', '#a8c8f0'], jx + jy)); }
    // tecelagem (vai pegar fogo): galpão com sheds e a chaminé
    const tx = Math.round(w * .82); R(c, tx, 130, 140, 50, '#30282a'); for (let k = 0; k < 140; k += 20) { for (let j = 0; j < 14; j++) R(c, tx + k + j, 116 + j, 20 - j, 1, '#3a3034'); } R(c, tx + 100, 60, 14, 70, '#4a3a34'); for (let j = 60; j < 130; j += 6) R(c, tx + 100, j, 14, 1, '#3a2a26'); R(c, tx + 98, 58, 18, 4, '#5a4a44'); txt(c, 'TECELAGEM', tx + 50, 140, '#5a4a40', { s: 1 }); }
  function sobrado(c, x, w, h, cor, sd) { const y = 212 - h; reboco(c, x, y, w, h, cor, sd); R(c, x, y, 2, h, sh(cor, 1.12)); R(c, x + w - 3, y, 3, h, sh(cor, .74));
    // platibanda com cimalha e ornamento
    R(c, x - 2, y - 14, w + 4, 14, sh(cor, 1.04)); R(c, x - 3, y - 2, w + 6, 3, sh(cor, 1.2)); R(c, x - 3, y + 1, w + 6, 1, sh(cor, .6)); R(c, x - 3, y - 16, w + 6, 3, sh(cor, 1.2)); for (let k = 6; k < w - 6; k += 10) { R(c, x + k, y - 11, 6, 7, sh(cor, .9)); R(c, x + k, y - 11, 6, 1, sh(cor, 1.15)); } R(c, x + w / 2 - 8, y - 22, 16, 8, sh(cor, 1.04)); R(c, x + w / 2 - 8, y - 22, 16, 1, sh(cor, 1.2)); txt(c, String(1920 + (sd % 30)), x + w / 2, y - 20, sh(cor, .6), { s: 1 });
    // janelas de cima com sacada de ferro e venezianas
    for (let k = 8; k < w - 16; k += 24) { R(c, x + k - 1, y + 10, 16, 26, sh(cor, .7)); const acesa = hash(sd + k) > .4; R(c, x + k, y + 11, 14, 24, acesa ? '#e8b860' : '#1e2230'); if (acesa) { R(c, x + k + 2, y + 13, 4, 10, '#ffe8a8'); R(c, x + k, y + 28, 14, 7, '#c89850'); } R(c, x + k - 4, y + 12, 4, 22, '#3a6a4a'); R(c, x + k + 14, y + 12, 4, 22, '#3a6a4a'); for (let j = 0; j < 22; j += 3) { R(c, x + k - 4, y + 12 + j, 4, 1, '#2a5038'); R(c, x + k + 14, y + 12 + j, 4, 1, '#2a5038'); } R(c, x + k - 3, y + 36, 20, 2, '#2a2a2a'); for (let j = 0; j < 20; j += 3) R(c, x + k - 3 + j, y + 38, 1, 6, '#2a2a2a'); R(c, x + k - 3, y + 44, 20, 1, '#2a2a2a'); R(c, x + k - 4, y + 45, 22, 2, sh(cor, .8)); } }
  function loja(c, x, w, tipo, sd) { const y = 160; R(c, x, y, w, 52, '#2a2a30'); R(c, x + 2, y + 14, w - 4, 38, '#1a1a20');
    // toldo listrado com franja
    const cor = pick(['#c84a3a', '#2a6ab8', '#3a8a5a', '#e8a020'], sd); for (let k = 0; k < w + 6; k += 6) { R(c, x - 3 + k, y, 3, 10, cor); R(c, x + k, y, 3, 10, '#f2efe6'); } for (let k = 0; k < w + 6; k += 6) R(c, x - 3 + k, y + 10, 4, 2, k % 12 ? cor : '#f2efe6'); R(c, x - 3, y + 12, w + 6, 1, 'rgba(0,0,0,.4)');
    if (tipo === 'tv') { for (let j = 0; j < 2; j++) for (let k = 4; k < w - 20; k += 22) { const tx = x + k, ty = y + 18 + j * 17; R(c, tx, ty, 18, 14, '#5a4028'); R(c, tx, ty, 18, 1, '#8a6040'); R(c, tx + 2, ty + 2, 11, 10, '#5a7aa8'); R(c, tx + 14, ty + 3, 2, 2, '#c8b070'); R(c, tx + 14, ty + 7, 2, 2, '#c8b070'); } txt(c, 'TV GLOBO-COR', x + w / 2, y + 3, '#ffffff', { s: 1 }); }
    if (tipo === 'farmacia') { R(c, x + 6, y + 16, w - 12, 34, '#d8e8e0'); for (let j = 0; j < 4; j++) for (let k = 8; k < w - 10; k += 6) R(c, x + k, y + 18 + j * 8, 4, 6, pick(['#f2f2f2', '#c84a3a', '#3a6ab8', '#e8c040', '#3a8a5a'], k + j)); txt(c, 'FARMÁCIA', x + w / 2, y + 3, '#ffffff', { s: 1 }); }
    if (tipo === 'bar') { R(c, x + 4, y + 30, w - 8, 22, '#6a4428'); R(c, x + 4, y + 30, w - 8, 2, '#9a6a3a'); for (let k = 8; k < w - 8; k += 7) { R(c, x + k, y + 18, 3, 8, pick(['#3a6a3a', '#8a4a1a', '#c8c0a0'], k)); R(c, x + k + 1, y + 16, 1, 2, '#8a8a8a'); } txt(c, 'BAR DO JOÃO', x + w / 2, y + 3, '#ffffff', { s: 1 }); }
    if (tipo === 'roupa') { for (let k = 8; k < w - 10; k += 14) { R(c, x + k + 3, y + 18, 2, 3, '#d8c8b0'); R(c, x + k, y + 21, 8, 12, pick(['#c84a8a', '#3a8ac8', '#e8c040', '#f2efe6'], k)); R(c, x + k + 1, y + 33, 6, 14, '#2a3a6a'); } txt(c, 'MODAS', x + w / 2, y + 3, '#ffffff', { s: 1 }); }
    R(c, x + w - 14, y + 18, 10, 34, '#4a3020'); R(c, x + w - 12, y + 20, 6, 30, '#6a4428'); R(c, x + w - 8, y + 34, 1, 2, '#e8c040'); }
  function rua91(c, w) {
    const plano = [['s', 120, '#d8a8a0'], ['tv', 110], ['s', 100, '#a8c8a0'], ['cine', 180], ['s', 110, '#e8d098'], ['farmacia', 100], ['s', 120, '#a8b8d8'], ['bar', 110], ['s', 90, '#e8b0c8'], ['roupa', 100], ['s', 130, '#c8d8a8']];
    let x = 0, i = 0; while (x < w) { const [tipo, ww, cor] = plano[i % plano.length];
      if (tipo === 's') sobrado(c, x, ww, 110 + (i % 3) * 8, cor, i + 7);
      else if (tipo === 'cine') { const y = 92; reboco(c, x, y, ww, 120, '#c8b898', 99); R(c, x, y, ww, 4, '#e8d8b8'); for (let k = 10; k < ww; k += 30) { R(c, x + k, y + 4, 6, 70, '#d8c8a8'); R(c, x + k, y + 4, 2, 70, '#f0e0c0'); R(c, x + k + 5, y + 4, 1, 70, '#a89878'); }
        R(c, x + 10, y + 74, ww - 20, 24, '#2a1a1a'); R(c, x + 10, y + 74, ww - 20, 2, '#c8a040'); R(c, x + 10, y + 96, ww - 20, 2, '#8a6a20'); txt(c, 'CINE ITABUNA', x + ww / 2, y + 79, '#ffe08a', { s: 1 }); txt(c, 'HOJE: O FUTURO', x + ww / 2, y + 88, '#f2efe6', { s: 1 });
        for (let k = 20; k < ww - 20; k += 34) { R(c, x + k, y + 102, 24, 34, '#1a1a20'); R(c, x + k + 2, y + 104, 20, 30, pick(['#c84a3a', '#3a6ab8', '#e8a020'], k)); R(c, x + k + 4, y + 108, 16, 10, '#f2efe6'); R(c, x + k + 6, y + 122, 12, 2, '#1a1a1a'); }
        R(c, x + ww / 2 - 10, y + 140, 20, 26, '#1a1210'); R(c, x + ww / 2 - 10, y + 140, 20, 2, '#c8a040'); R(c, x + ww / 2 - 30, y + 150, 12, 16, '#6a2a2a'); txt(c, 'BILHETES', x + ww / 2 - 24, y + 145, '#ffe08a', { s: 1 }); }
      else { sobrado(c, x, ww, 100, pick(['#e8d0b0', '#c8d8e0', '#e0c8a8'], i), i); loja(c, x + 4, ww - 8, tipo, i); }
      x += ww; i++; }
    // fios de poste atravessando, placas de rua
    for (let px = 70; px < w; px += 220) { fio(c, px, 92, px + 220, 92, 9, '#14161c'); fio(c, px, 98, px + 220, 98, 12, '#14161c'); }
    for (let px = 380; px < w; px += 880) { R(c, px, 150, 2, 62, '#3a3a40'); R(c, px - 16, 146, 34, 10, '#2a6a3a'); R(c, px - 16, 146, 34, 1, '#4a9a5a'); txt(c, 'AV. CINQUENTENÁRIO', px + 1, 148, '#f2efe6', { s: 1 }); }
    // orelhão laranja
    for (let px = 540; px < w; px += 960) { R(c, px, 176, 2, 36, '#6a6a70'); oval(c, px + 1, 176, 10, 9, '#e87a20'); oval(c, px + 1, 178, 8, 7, '#c85a10'); R(c, px - 2, 180, 6, 8, '#3a3a40'); R(c, px - 8, 171, 6, 2, '#ffa850'); }
    // banca de jornal e lixeira
    for (let px = 900; px < w; px += 1200) { R(c, px, 176, 40, 36, '#2a5a3a'); R(c, px, 176, 40, 3, '#3a7a4a'); for (let k = 0; k < 5; k++) R(c, px + 3 + k * 7, 182, 6, 9, pick(['#f2efe6', '#e8c040', '#c84a3a'], k)); R(c, px + 3, 194, 34, 18, '#1e4a2e'); txt(c, 'JORNAIS', px + 20, 196, '#e8e2d2', { s: 1 }); }
  }
  function poste91(c, x, t, i) { R(c, x, 104, 3, 108, '#3a3a40'); R(c, x, 104, 1, 108, '#5a5a62'); R(c, x - 1, 208, 5, 4, '#2a2a30'); R(c, x, 104, 22, 2, '#3a3a40'); R(c, x + 16, 106, 10, 4, '#2a2a30'); R(c, x + 17, 110, 8, 2, '#ffe8a0');
    for (let k = 0; k < 3; k++) { const a = t * 3 + k * 2 + i; R(c, x + 21 + Math.cos(a) * 6, 116 + Math.sin(a * 1.3) * 4, 1, 1, '#d8d0c0'); } }
  function carro91(c, x, y, cor, faro, mod) { R(c, x - 26, y - 12, 52, 9, cor); R(c, x - 26, y - 12, 52, 1, sh(cor, 1.3)); R(c, x - 26, y - 4, 52, 2, sh(cor, .6)); if (mod) { R(c, x - 14, y - 20, 28, 8, sh(cor, .9)); R(c, x - 12, y - 19, 11, 6, '#2a3a50'); R(c, x + 1, y - 19, 11, 6, '#2a3a50'); } else { for (let j = 0; j < 9; j++) R(c, x - 14 + j * .8, y - 20 + j, 28 - j * 1.6 + j * .9, 1, sh(cor, .95)); R(c, x - 10, y - 18, 8, 5, '#2a3a50'); R(c, x + 1, y - 18, 8, 5, '#2a3a50'); }
    R(c, x - 26, y - 6, 52, 1, '#c8c8d0'); disco(c, x - 15, y - 2, 4, '#141414'); disco(c, x + 15, y - 2, 4, '#141414'); disco(c, x - 15, y - 2, 1, '#8a8a92'); disco(c, x + 15, y - 2, 1, '#8a8a92'); R(c, x + faro * 26 - (faro > 0 ? 2 : 0), y - 10, 2, 3, '#fff6c8'); R(c, x - faro * 26 - (faro > 0 ? 0 : 2), y - 10, 2, 3, '#ff3a2a'); }
  function d91(c, s, t, camL) {
    HK.sky(c, s, t, camL, {});
    por(c, camada('91fundo', larg(.25), LH, fundo91), camL, .25);
    // fogo da tecelagem lá no fundo: labaredas e fumaça subindo
    { const tx = Math.round(larg(.25) * .82) - Math.round(camL * .25); if (visivel(tx, 200)) { for (let k = 0; k < 14; k++) { const fx = tx + 10 + k * 9, h = 10 + Math.abs(Math.sin(t * 6 + k * 1.3)) * 18; for (let j = 0; j < h; j += 2) R(c, fx + Math.sin(t * 9 + j + k) * 1.5, 130 - j, 4 - j / h * 3, 2, j < h * .4 ? '#ffd040' : j < h * .75 ? '#ff7a20' : '#c83a10'); } fumaca(c, tx + 60, 100, t, 10, 70, '#3a3034', .7); fumaca(c, tx + 107, 54, t + 3, 8, 60, '#2a2428', .6); } }
    por(c, camada('91rua', W, LH, (g) => rua91(g, W)), camL, 1);
    // letreiro do cinema com lâmpadas correndo, néon da farmácia piscando, TVs ligadas trocando imagem
    cada(camL, 1240, 330, 200, (sx) => { const x = sx, y = 92 + 72; for (let k = 0; k < 160; k += 4) { const on = (Math.floor(t * 8) + k / 4) % 3 === 0; R(c, x + 10 + k, y, 2, 2, on ? '#fff6c0' : '#8a6a20'); R(c, x + 10 + k, y + 26, 2, 2, !on ? '#fff6c0' : '#8a6a20'); } });
    cada(camL, 1240, 810, 120, (sx) => { const on = Math.floor(t * 2.3) % 7 !== 0; const x = sx + 50, y = 132; R(c, x - 2, y - 7, 4, 14, on ? '#3aff6a' : '#1a5a2a'); R(c, x - 7, y - 2, 14, 4, on ? '#3aff6a' : '#1a5a2a'); });
    cada(camL, 1240, 124, 120, (sx) => { for (let j = 0; j < 2; j++) for (let k = 4; k < 82; k += 22) { const ft = Math.floor(t * 1.5 + k + j) % 4, tx = sx + k + 2, ty = 160 + 18 + j * 17 + 2; R(c, tx, ty, 11, 10, ['#5a8ad8', '#3a9a5a', '#d87a3a', '#c8c8d0'][ft]); R(c, tx + 3, ty + 3 + (ft % 2), 5, 4, ft === 2 ? '#ffe08a' : '#f2efe6'); R(c, tx, ty + (Math.floor(t * 30) % 10), 11, 1, 'rgba(255,255,255,.35)'); } });
    // postes com mariposas
    cada(camL, 220, 70, 40, (sx, i) => poste91(c, sx, t, i));
    // gente na calçada: casal passeando, bêbado no bar, vendedor de pipoca
    cada(camL, 70, 40, 20, (sx, i) => { if (hash(i * 7) < .55) return; const anda = ((t * (8 + hash(i) * 6) * (i % 2 ? 1 : -1)) % 70 + 70) % 70; figurante(c, sx + anda - 35, 222, t * 3, i, { vel: 6 }); });
    cada(camL, 1240, 1020, 40, (sx) => { for (let k = 0; k < 3; k++) { R(c, sx + k * 22, 214, 14, 2, '#c84a3a'); R(c, sx + k * 22 + 6, 216, 2, 8, '#8a8a90'); R(c, sx + k * 22 + 4, 210, 3, 4, '#3a6a3a'); figurante(c, sx + k * 22 - 4, 224, t, k + 3); } });
    cada(camL, 1500, 700, 40, (sx) => { R(c, sx, 200, 18, 16, '#e8e2d2'); R(c, sx, 200, 18, 2, '#c84a3a'); R(c, sx + 2, 216, 3, 8, '#5a5a60'); R(c, sx + 14, 216, 3, 8, '#5a5a60'); for (let k = 0; k < 5; k++) R(c, sx + 3 + hash(k + Math.floor(t * 4)) * 12, 196 - hash(k * 3 + Math.floor(t * 4)) * 4, 2, 2, '#fff6e0'); figurante(c, sx + 26, 224, t, 11, { roupas: ['#f2efe6'] }); });
    // carros passando nos dois sentidos (na rua, atrás do herói)
    for (let k = 0; k < 3; k++) { const dir = k % 2 ? -1 : 1, vel = 70 + k * 18, per = 1400; let x = ((t * vel * dir + k * 470) % per + per) % per - 200 - (camL % per) * 0; x = ((x - camL) % per + per) % per - 260; carro91(c, x, 252 + (k % 2) * 8, pick(['#3a6ab8', '#c84a3a', '#e8e2d2', '#3a8a5a'], k), dir, k === 1); }
    // mariposa voando e jornal rolando com vento
    { const jx = ((t * 30) % 700) - 100; R(c, jx, 244 + Math.abs(Math.sin(t * 4)) * -6, 6, 4, '#e8e2d2'); R(c, jx + 1, 245 + Math.abs(Math.sin(t * 4)) * -6, 4, 1, '#8a8a8a'); }
    por(c, camada('91chao', W, LH, (g) => { chao(g, 'asfalto', 91, { calcada: '#d8d4cc' }); for (let x = 0; x < W; x += 2) for (let y = 213; y < 224; y++) if (Math.sin(x * .14 + Math.sin(y * .5) * 2) > .55) R(g, x, y, 2, 1, '#6a6660'); }), camL, 1);
  }
  const luz91 = (g, s, t, camL) => { cada(camL, 220, 70, 80, (sx) => { brilho(g, sx + 21, 112, 46, '255,214,120', .5); for (let j = 0; j < 100; j += 3) R(g, sx + 21 - j * .28, 112 + j, j * .56, 3, `rgba(255,214,140,${(.09 - j * .0008).toFixed(3)})`); });
    cada(camL, 1240, 330, 200, (sx) => brilho(g, sx + 90, 176, 90, '255,200,120', .45));
    cada(camL, 1240, 810, 120, (sx) => brilho(g, sx + 50, 132, 30, '60,255,110', Math.floor(t * 2.3) % 7 ? .45 : .1));
    cada(camL, 1240, 124, 120, (sx) => brilho(g, sx + 44, 194, 50, '120,170,255', .35));
    { const tx = Math.round(larg(.25) * .82) - Math.round(camL * .25); if (visivel(tx, 300)) brilho(g, tx + 70, 120, 150, '255,110,40', .45 + Math.sin(t * 5) * .08); }
    for (let k = 0; k < 3; k++) { const dir = k % 2 ? -1 : 1, vel = 70 + k * 18, per = 1400; let x = ((t * vel * dir + k * 470) % per + per) % per - 200; x = ((x - camL) % per + per) % per - 260; brilho(g, x + dir * 34, 244 + (k % 2) * 8, 22, '255,244,200', .4); }
    cada(camL, 1240, 600, 80, (sx, i) => { for (let k = 0; k < 6; k++) brilho(g, sx + k * 24, 120 + (k % 2) * 30, 16, '255,220,140', .25); }); };
  HD[91] = { draw: d91, lights: luz91, plat: PLAT.conteiner, frente: (c, t, camL) => cada(camL, 300, 120, 40, (sx, i) => { if (i % 3 === 0) { R(c, sx, 250, 14, 20, '#2a2a30'); R(c, sx, 250, 14, 2, '#5a5a62'); R(c, sx + 2, 247, 10, 3, '#3a3a40'); } else if (i % 3 === 1) { R(c, sx, 264, 22, 6, '#1a1a1e'); R(c, sx + 2, 262, 4, 2, '#3a3a40'); } }, 1.25), poeira: '#6a6a70', fora: true };

  /* =====================================================================================
     92 · FERRO-VELHO DO ZÉ SUCATA (16h24). Tarde quente: montanhas de sucata em 3 profundidades (carcaças,
     geladeiras, pneus, bicicletas, placas), guindaste de ímã erguendo um Opala, o barraco do Zé com placa
     pintada à mão, varal, cachorro latindo, pneus empilhados, tambor com fogo, poças com óleo arco-íris.
     ===================================================================================== */
  function monte(c, x, base, w, h, sd, escala = 1, tom = 1, so = 0) { // pilha de sucata pixel a pixel (so: 1 = só corpo, 2 = só peças)
    const top = (u) => base - h * Math.pow(Math.sin(Math.PI * u), .8) - Math.sin(u * 13 + sd) * 3;
    if (so !== 2) for (let i = 0; i < w; i++) { const u = i / w, ty = Math.round(top(u)), incl = top((i + 3) / w) - top((i - 3) / w); for (let y = ty; y < base; y++) { const d = (y - ty); let cor = incl > .5 ? '#5a4a3e' : incl < -.5 ? '#3a302a' : '#4a3e34'; if ((x + i + y) % 7 === 0) cor = sh(cor, .8); { const hq = hash((x + i) * 1.31 + y * 7.7 + sd); if (hq < .2) cor = pick(['#8a3a2a', '#3a5a8a', '#8a8a92', '#6a5a3a', '#c8b040', '#2a2a2a', '#a8a8a0'], Math.floor(hq * 70)); else if (hq < .26) cor = '#1e1a16'; } if (d < 2) cor = '#8a7a6a'; R(c, x + i, y, 1, 1, sh(cor, tom)); } }
    if (so === 1) return; const n = Math.floor(w * h / (70 * escala));
    for (let k = 0; k < n; k++) { const u = .06 + hash(k + sd) * .88, px = x + u * w, py = top(u) + 4 + hash(k * 3 + sd) * (base - top(u) - 6), q = hash(k * 7 + sd), e = escala;
      if (q < .25) { const cor = pick(['#8a3a2a', '#3a5a8a', '#c8b040', '#5a7a4a', '#8a8a92', '#e8e2d2'], k + sd); R(c, px - 10 * e, py - 4 * e, 20 * e, 7 * e, sh(cor, tom)); R(c, px - 10 * e, py - 4 * e, 20 * e, 1, sh(cor, 1.3 * tom)); R(c, px - 6 * e, py - 8 * e, 11 * e, 4 * e, sh(cor, .85 * tom)); R(c, px - 5 * e, py - 7 * e, 4 * e, 2 * e, sh('#5a7a9a', tom)); disco(c, px - 6 * e, py + 3 * e, Math.max(1, 2 * e), '#141414'); R(c, px + 4 * e, py - 2 * e, 3 * e, 2 * e, sh('#6a3a1a', tom)); }
      else if (q < .45) { disco(c, px, py, Math.round(4 * e), sh('#1a1a1a', tom)); disco(c, px, py, Math.round(2 * e), sh('#3a3a3a', tom)); R(c, px - 3 * e, py - 3 * e, 2, 1, '#4a4a4a'); }
      else if (q < .55) { R(c, px - 4 * e, py - 10 * e, 8 * e, 12 * e, sh('#e8e2d2', tom * .9)); R(c, px - 4 * e, py - 10 * e, 8 * e, 1, '#ffffff'); R(c, px + 2 * e, py - 7 * e, 1, 3 * e, '#8a8a8a'); R(c, px - 4 * e, py - 4 * e, 8 * e, 1, '#a8a8a0'); R(c, px - 1, py - 2 * e, 3 * e, 2, sh('#a86a3a', tom)); }
      else if (q < .65) { disco(c, px - 4 * e, py, Math.round(3 * e), sh('#2a2a2a', tom)); disco(c, px + 4 * e, py, Math.round(3 * e), sh('#2a2a2a', tom)); disco(c, px - 4 * e, py, Math.max(1, Math.round(2 * e) - 1), sh('#5a4a3e', tom)); disco(c, px + 4 * e, py, Math.max(1, Math.round(2 * e) - 1), sh('#5a4a3e', tom)); linha(c, px - 4 * e, py, px + 1, py - 3 * e, sh('#c84a3a', tom)); linha(c, px + 1, py - 3 * e, px + 4 * e, py, sh('#c84a3a', tom)); }
      else if (q < .75) { R(c, px - 5 * e, py - 5 * e, 10 * e, 7 * e, sh(pick(['#c84a3a', '#e8c040', '#2a6ab8'], k), tom)); R(c, px - 4 * e, py - 3 * e, 8 * e, 1, '#f2efe6'); }
      else if (q < .85) { R(c, px - 4 * e, py - 7 * e, 8 * e, 9 * e, sh('#5a6a5a', tom)); R(c, px - 4 * e, py - 7 * e, 2, 9 * e, sh('#7a8a7a', tom)); R(c, px - 4 * e, py - 4 * e, 8 * e, 1, sh('#3a4a3a', tom)); }
      else { linha(c, px - 8 * e, py, px + 8 * e, py - 5 * e, sh('#8a6a4a', tom), Math.max(1, Math.round(e))); R(c, px - 2, py - 3, 3, 2, sh('#a85a2a', tom)); } } }
  function fundo92(c) { const w = larg(.12); relevo(c, w, 70, 110, (x) => 22 + Math.sin(x * .02) * 8, { luz: '#c8a888', meio: '#b0907a', sombra: '#98806a', crista: '#e0c0a0', nevoa: '#e8c8a8' }, { nevoa: 26 }); }
  function meio92(c) { const w = larg(.35); const ms = []; for (let x = -40; x < w; x += 130 + hash(x) * 50) ms.push(Math.round(x)); for (const fase of [1, 2]) for (const x of ms) monte(c, x, 200, 150 + hash(x * 3) * 60, 50 + hash(x * 5) * 30, x, .7, .78, fase);
    // guindaste parado (fundo) e muro de chapa com pichação
    for (let x = 20; x < w; x += 6) { R(c, x, 186, 6, 26, (x / 6) % 2 ? '#8a7a6a' : '#7a6a5a'); R(c, x, 186, 6, 1, '#a89888'); } for (let x = 100; x < w; x += 260) txt(c, pick(['ZÉ SUCATA', 'COMPRA-SE FERRO', 'VENDE PEÇA'], x), x, 194, pick(['#c84a3a', '#2a6ab8', '#f2efe6'], x), { s: 1 }); }
  function perto92(c, w) { // montes de perto, barraco, pneus, sinalização
    for (let x = 0; x < w; x += 420) { monte(c, x + 220, 212, 200, 70, x + 3, 1, 1); }
    // barraco do Zé (perto do Zé, mundo 1900 => arte 950)
    const bx = 880; R(c, bx, 150, 110, 62, '#7a6a5a'); for (let k = 0; k < 110; k += 10) { R(c, bx + k, 150, 9, 62, pick(['#8a7a6a', '#6a8a9a', '#a86a4a', '#8a8a7a'], k)); R(c, bx + k, 150, 1, 62, '#b8a898'); R(c, bx + k + 8, 150, 1, 62, '#4a3a2e'); for (let j = 4; j < 62; j += 8) R(c, bx + k + 4, 150 + j, 1, 1, '#3a2a1e'); }
    for (let k = -6; k < 116; k += 4) R(c, bx + k, 138 + (k / 4) % 2, 4, 14, (k / 4) % 2 ? '#9a9a92' : '#8a8a82'); R(c, bx - 6, 150, 122, 2, '#5a5a52'); for (let k = 0; k < 5; k++) { R(c, bx + 10 + k * 22, 136, 6, 3, '#6a5a4a'); disco(c, bx + 10 + k * 22, 136, 2, '#3a3a3a'); } // telhado de zinco com pneu em cima
    R(c, bx + 14, 168, 26, 22, '#2a2a30'); R(c, bx + 16, 170, 22, 18, '#6a9ac8'); R(c, bx + 26, 170, 2, 18, '#7a6a5a'); R(c, bx + 16, 178, 22, 1, '#7a6a5a'); R(c, bx + 60, 164, 30, 48, '#4a3a2a'); R(c, bx + 62, 166, 26, 46, '#6a4a2a'); R(c, bx + 84, 188, 2, 3, '#e8c040');
    R(c, bx + 20, 120, 76, 18, '#f2efe6'); R(c, bx + 20, 120, 76, 2, '#ffffff'); R(c, bx + 20, 136, 76, 2, '#a8a8a0'); txt(c, 'ZÉ SUCATA', bx + 58, 123, '#c43c3a', { s: 1 }); txt(c, 'COMPRA E VENDE', bx + 58, 130, '#2a2a30', { s: 1 }); R(c, bx + 26, 138, 2, 12, '#5a3a22'); R(c, bx + 88, 138, 2, 12, '#5a3a22');
    // varal com macacão e camisa
    fio(c, bx + 112, 160, bx + 170, 158, 4, '#2a2a2a'); R(c, bx + 170, 158, 2, 54, '#5a3a22'); R(c, bx + 120, 162, 12, 16, '#3a5a8a'); R(c, bx + 120, 178, 5, 10, '#3a5a8a'); R(c, bx + 127, 178, 5, 10, '#3a5a8a'); R(c, bx + 140, 162, 14, 12, '#e8e2d2'); R(c, bx + 138, 162, 4, 6, '#e8e2d2'); R(c, bx + 152, 162, 4, 6, '#e8e2d2'); R(c, bx + 158, 162, 8, 10, '#c84a3a');
    // pilhas de pneus
    for (let x = 160; x < w; x += 640) for (let k = 0; k < 5; k++) { oval(c, x, 208 - k * 7, 13, 4, '#1a1a1a'); oval(c, x, 207 - k * 7, 13, 3, '#2a2a2a'); oval(c, x, 207 - k * 7, 6, 2, '#0e0e0e'); R(c, x - 12, 206 - k * 7, 4, 1, '#4a4a4a'); }
    // placa "CUIDADO CÃO BRAVO" e tambores enferrujados
    for (let x = 1240; x < w; x += 1100) { R(c, x, 170, 2, 42, '#5a3a22'); R(c, x - 14, 166, 30, 14, '#e8c040'); R(c, x - 14, 166, 30, 1, '#fff0a0'); txt(c, 'CÃO BRAVO', x + 1, 170, '#1a1a1a', { s: 1 }); }
    for (let x = 400; x < w; x += 760) for (let k = 0; k < 3; k++) { const tx = x + k * 16; R(c, tx, 190, 14, 22, '#8a4a2a'); R(c, tx, 190, 3, 22, '#a86a4a'); R(c, tx + 11, 190, 3, 22, '#5a2a1a'); R(c, tx, 196, 14, 1, '#5a2a1a'); R(c, tx, 205, 14, 1, '#5a2a1a'); ruido(c, tx, 190, 14, 22, ['#6a3a1a', '#a85a2a'], .12, k + x); }
  }
  function guindaste92(c, x, t) { // guindaste de ímã com o Opala pendurado balançando
    R(c, x - 20, 180, 50, 32, '#d8a020'); R(c, x - 20, 180, 50, 3, '#f8c840'); R(c, x + 24, 180, 6, 32, '#a87a10'); for (let k = 0; k < 50; k += 8) { R(c, x - 20 + k, 200, 4, 12, '#2a2a2a'); } R(c, x - 14, 168, 20, 14, '#3a3a40'); R(c, x - 12, 170, 16, 8, '#8ac8e8'); R(c, x - 12, 170, 4, 8, '#c8f0ff');
    for (let j = 0; j < 100; j += 2) { const bx = x + 4 + j * .9, by = 170 - j; R(c, bx, by, 6, 2, '#d8a020'); if (j % 10 === 0) { linha(c, bx, by, bx + 6, by - 6, '#a87a10'); } } const ex = x + 94, ey = 70;
    const bal = Math.sin(t * .9) * 6, mx = ex + bal, my = ey + 50; linha(c, ex, ey, mx, my, '#2a2a2a'); R(c, mx - 10, my, 20, 5, '#5a5a62'); R(c, mx - 10, my, 20, 1, '#8a8a92'); R(c, mx - 10, my + 4, 20, 1, '#3a3a40');
    const cy = my + 6; R(c, mx - 22, cy, 44, 9, '#7a2a2a'); R(c, mx - 22, cy, 44, 1, '#a84a3a'); R(c, mx - 14, cy - 6, 26, 6, '#6a2424'); R(c, mx - 12, cy - 5, 9, 4, '#5a7a9a'); R(c, mx + 1, cy - 5, 9, 4, '#5a7a9a'); disco(c, mx - 13, cy + 9, 3, '#141414'); disco(c, mx + 13, cy + 9, 3, '#141414'); for (let k = 0; k < 3; k++) R(c, mx - 6 + k * 6, cy + 12 + ((t * 20 + k * 7) % 14), 1, 2, '#3a2a1a'); }
  function d92(c, s, t, camL) {
    HK.sky(c, s, t, camL, {});
    por(c, camada('92fundo', larg(.12), LH, fundo92), camL, .12);
    passaros(c, t, camL, 5, 33, 40, 90);
    // urubus rodando em cima do lixão
    for (let k = 0; k < 3; k++) { const a = t * .4 + k * 2.1, ux = 240 + Math.cos(a) * 90 - (camL * .15) % 480, uy = 60 + Math.sin(a) * 16; const asa = Math.sin(t * 3 + k) > 0 ? 1 : 0; R(c, ux - 5, uy - asa, 4, 1, '#1a1a1a'); R(c, ux + 2, uy - asa, 4, 1, '#1a1a1a'); R(c, ux - 1, uy, 3, 2, '#1a1a1a'); }
    por(c, camada('92meio', larg(.35), LH, meio92), camL, .35);
    por(c, camada('92perto', W, LH, (g) => perto92(g, W)), camL, 1);
    cada(camL, 2400, 300, 200, (sx) => guindaste92(c, sx, t));
    // fogo no tambor com fumaça, cachorro latindo, Zé martelando (faísca)
    cada(camL, 880, 600, 30, (sx) => { R(c, sx, 194, 14, 18, '#4a2a1a'); R(c, sx, 194, 14, 2, '#6a4a3a'); for (let k = 0; k < 5; k++) { const h = 5 + Math.abs(Math.sin(t * 8 + k)) * 7; R(c, sx + 2 + k * 2, 194 - h, 2, h, k % 2 ? '#ffb040' : '#ff6a20'); R(c, sx + 2 + k * 2, 194 - h, 2, 2, '#ffe080'); } fumaca(c, sx + 7, 180, t, 6, 40, '#4a4040', .6); });
    cada(camL, 2400, 1080, 40, (sx) => { const late = Math.floor(t * 3) % 4 === 0, cx = sx + Math.round(Math.sin(t * .5) * 10); X.HK && 0; R(c, cx - 7, 204, 13, 6, '#8a5a2a'); R(c, cx - 7, 204, 13, 1, '#a87a4a'); R(c, cx + 5, 200 - (late ? 1 : 0), 6, 6, '#8a5a2a'); R(c, cx + 9, 202, 4, 2, '#6a4a2a'); R(c, cx + 8, 199, 2, 2, '#6a3a1a'); R(c, cx + 8, 202, 1, 1, '#1a1a1a'); if (late) { R(c, cx + 11, 205, 3, 1, '#c84a4a'); R(c, cx + 16, 196, 3, 1, '#f2efe6'); R(c, cx + 18, 199, 3, 1, '#f2efe6'); } R(c, cx - 6, 210, 2, 3, '#6a4a2a'); R(c, cx + 3, 210, 2, 3, '#6a4a2a'); R(c, cx - 9, 203 + Math.round(Math.sin(t * 12)), 3, 1, '#8a5a2a'); });
    cada(camL, 640, 160, 40, (sx, i) => { if (Math.floor(t * 2 + i) % 3) return; for (let k = 0; k < 5; k++) R(c, sx + 30 + hash(k + Math.floor(t * 9)) * 8, 196 - hash(k * 3 + Math.floor(t * 9)) * 8, 1, 1, '#ffe080'); });
    poeiraAr(c, t, 14, 92, 120, 210, 'rgba(255,230,190,.5)');
    // calor: linhas de mormaço
    for (let k = 0; k < 6; k++) { const y = 180 + k * 5, o = Math.sin(t * 3 + k) * 3; for (let x = (k * 37) % 80; x < LW; x += 80) R(c, x + o, y, 18, 1, 'rgba(255,240,220,.08)'); }
    por(c, camada('92chao', W, LH, (g) => { chao(g, 'terra', 92); for (let i = 0; i < W / 40; i++) { const x = hash(i * 13) * W, y = 230 + hash(i * 5) * 34, q = hash(i * 11); if (q < .3) { oval(g, x, y, 12, 3, '#1e1a16'); for (let k = 0; k < 10; k += 2) R(g, x - 8 + k, y - 1, 2, 1, pick(['#6a3a8a', '#3a6a9a', '#3a8a5a', '#b89a3a'], k + i)); } else if (q < .5) { R(g, x, y, 8, 2, '#8a8a92'); R(g, x, y, 8, 1, '#c8c8d0'); } else if (q < .65) { disco(g, x, y, 2, '#c8a020'); } else if (q < .8) { R(g, x, y, 5, 3, pick(['#5a7a4a', '#8a3a2a', '#e8e2d2'], i)); } } }), camL, 1);
  }
  HD[92] = { draw: d92, plat: PLAT.sucata, frente: (c, t, camL) => cada(camL, 260, 40, 40, (sx, i) => { if (i % 2) { oval(c, sx, 266, 16, 5, '#141414'); oval(c, sx, 265, 7, 2, '#0a0a0a'); } else { linha(c, sx - 14, 270, sx + 10, 252, '#4a3a2a', 2); R(c, sx + 8, 250, 4, 3, '#8a4a2a'); } }, 1.25), poeira: '#a88a6a', poeiraVento: true, fora: true };

  /* =====================================================================================
     93 · SUBESTAÇÃO DE ILHÉUS, O APAGÃO (21h30). Noite: torres treliçadas com isoladores e cabos, os
     transformadores com aletas, para-raios e placas de PERIGO, o palco da demonstração com faixa, holofotes
     e caixas de som, o motor do Edilson coberto por lona, a plateia de autoridades e a cidade lá embaixo.
     ===================================================================================== */
  function torre(c, x, base, h, w, cor = '#7a8088') { const topo = base - h; for (let j = 0; j < h; j++) { const ww = w - j / h * (w * .6); R(c, x - ww / 2, base - j, 1, 1, cor); R(c, x + ww / 2, base - j, 1, 1, sh(cor, .7)); }
    for (let j = 0; j < h - 10; j += 14) { const a = w - j / h * w * .6, b = w - (j + 14) / h * w * .6; linha(c, x - a / 2, base - j, x + b / 2, base - j - 14, sh(cor, .85)); linha(c, x + a / 2, base - j, x - b / 2, base - j - 14, sh(cor, .7)); R(c, x - a / 2, base - j, a, 1, sh(cor, .8)); }
    for (const [dy, bw] of [[0, w * .9], [16, w * .7]]) { R(c, x - bw / 2 - 6, topo + dy, bw + 12, 2, cor); R(c, x - bw / 2 - 6, topo + dy, bw + 12, 1, sh(cor, 1.3)); for (const ix of [x - bw / 2 - 4, x + bw / 2 + 3, x]) { for (let k = 0; k < 4; k++) R(c, ix - 1, topo + dy + 2 + k * 2, 3, 1, k % 2 ? '#6a8a6a' : '#a8c8a8'); } } }
  function fundo93(c) { const w = larg(.15); // Ilhéus lá embaixo com luzes e o mar escuro
    R(c, 0, 150, w, 70, '#141c2c'); for (let i = 0; i < w * 1.3; i++) { const x = hash(i * 1.3) * w, y = 152 + hash(i * 2.7) * 28; R(c, x, y, 1, 1, pick(['#ffd880', '#ffe8b0', '#f8b060', '#a8c8ff'], i)); }
    relevo(c, w, 80, 70, (x) => 24 + Math.sin(x * .017) * 9 + Math.sin(x * .05) * 4, { luz: '#1e2638', meio: '#18202e', sombra: '#121824', crista: '#2a3448' });
    for (let x = 30; x < w; x += 90) torre(c, x, 152, 50, 12, '#3a4050'); for (let x = 30; x < w - 90; x += 90) { fio(c, x - 7, 104, x + 83, 104, 6, '#2a3040'); fio(c, x + 7, 104, x + 97, 104, 6, '#2a3040'); } }
  function patio93(c, w) {
    // cerca de alambrado com arame farpado
    for (let x = 0; x < w; x += 2) for (let y = 150; y < 212; y += 2) if ((x + y) % 8 === 0 || (x - y + 400) % 8 === 0) R(c, x, y, 1, 1, '#4a5060'); for (let x = 0; x < w; x += 60) { R(c, x, 144, 3, 68, '#5a6070'); R(c, x, 144, 1, 68, '#7a8090'); } R(c, 0, 150, w, 1, '#5a6070'); for (let x = 0; x < w; x += 5) { R(c, x, 144 + (x % 10 ? 0 : 1), 3, 1, '#6a7080'); R(c, x + 1, 143, 1, 3, '#6a7080'); }
    // torres grandes e cabos
    for (let x = 120; x < w; x += 360) torre(c, x, 212, 170, 34); for (let x = 120; x < w - 360; x += 360) for (const dy of [0, 16]) for (const ox of [-20, 20]) fio(c, x + ox, 42 + dy + 2, x + 360 + ox, 42 + dy + 2, 16, '#20242c');
    // transformadores com aletas e isoladores
    for (let x = 250; x < w; x += 360) { R(c, x - 2, 160, 64, 52, '#2a3a2a'); R(c, x, 162, 60, 48, '#5a7a5a'); R(c, x, 162, 60, 2, '#7a9a7a'); R(c, x + 56, 162, 4, 48, '#3a5a3a'); for (let k = 0; k < 60; k += 5) { R(c, x + k, 168, 3, 36, '#4a6a4a'); R(c, x + k, 168, 1, 36, '#7a9a7a'); } for (let k = 0; k < 3; k++) { for (let j = 0; j < 7; j++) R(c, x + 8 + k * 20 - (j % 2), 148 + j * 2, 6 + (j % 2) * 2, 1, j % 2 ? '#a86a3a' : '#c88a5a'); R(c, x + 10 + k * 20, 144, 2, 4, '#8a8a92'); } R(c, x + 16, 186, 28, 12, '#e8c040'); R(c, x + 16, 186, 28, 1, '#fff0a0'); txt(c, 'PERIGO', x + 30, 188, '#1a1a1a', { s: 1 }); R(c, x + 22, 194, 16, 2, '#c43c3a'); }
    // chaves seccionadoras e disjuntores entre os transformadores
    for (let x = 70; x < w; x += 360) { for (let k = 0; k < 3; k++) { const cx = x + k * 16; R(c, cx, 150, 3, 62, '#7a8088'); R(c, cx, 150, 1, 62, '#a8b0b8'); for (let j = 0; j < 5; j++) R(c, cx - 2, 140 + j * 2, 7, 1, j % 2 ? '#6a8a6a' : '#a8c8a8'); linha(c, cx + 1, 140, cx + 9, 132, '#b8c0c8'); } R(c, x - 4, 186, 44, 26, '#8a9098'); R(c, x - 4, 186, 44, 2, '#c8ccd0'); R(c, x + 36, 186, 4, 26, '#5a6068'); for (let k = 0; k < 4; k++) { R(c, x + 2 + k * 9, 192, 5, 8, '#3a3a40'); R(c, x + 3 + k * 9, 193, 3, 2, k % 2 ? '#3aff6a' : '#ff4a3a'); } }
    // PALCO da demonstração (meio do mapa) com faixa
    const px = 1180; R(c, px, 176, 220, 36, '#3a2a1e'); for (let k = 0; k < 220; k += 8) { R(c, px + k, 176, 7, 4, '#8a5a32'); R(c, px + k, 176, 7, 1, '#b8845a'); } R(c, px, 180, 220, 32, '#1a1a1e'); for (let k = 0; k < 220; k += 4) R(c, px + k, 180, 2, 32, k % 8 ? '#2a1a3a' : '#3a2a4a');
    R(c, px + 20, 96, 4, 80, '#4a4a52'); R(c, px + 196, 96, 4, 80, '#4a4a52'); R(c, px + 20, 96, 180, 4, '#4a4a52'); R(c, px + 34, 104, 152, 20, '#c43c3a'); R(c, px + 34, 104, 152, 2, '#e85a4a'); R(c, px + 34, 122, 152, 2, '#8a2a2a'); txt(c, 'DEMONSTRAÇÃO · MOTOR DO FUTURO', px + 110, 109, '#ffe08a', { s: 1 }); txt(c, 'PREFEITURA DE ILHÉUS · 1989', px + 110, 117, '#f2efe6', { s: 1 });
    for (const sx of [px + 6, px + 200]) { R(c, sx, 148, 16, 28, '#1a1a1e'); R(c, sx, 148, 16, 1, '#3a3a40'); disco(c, sx + 8, 156, 4, '#3a3a40'); disco(c, sx + 8, 156, 2, '#5a5a62'); disco(c, sx + 8, 168, 3, '#3a3a40'); }
    R(c, px + 80, 150, 60, 26, '#6a7a5a'); for (let k = 0; k < 60; k += 6) R(c, px + 80 + k, 150 + (k % 12 ? 0 : 1), 6, 26, k % 12 ? '#6a7a5a' : '#5a6a4a'); R(c, px + 80, 150, 60, 2, '#8a9a7a'); R(c, px + 100, 146, 6, 4, '#c8a040'); // motor sob a lona
    // cadeiras das autoridades
    for (let k = 0; k < 10; k++) { const cx = px - 140 + k * 13 + (k > 4 ? 320 : 0); R(c, cx, 196, 9, 2, '#8a8a92'); R(c, cx, 184, 9, 2, '#8a8a92'); R(c, cx, 186, 1, 26, '#5a5a62'); R(c, cx + 8, 186, 1, 26, '#5a5a62'); }
    // casinha de controle com janela acesa
    for (let x = 1900; x < w; x += 1200) { R(c, x, 150, 90, 62, '#c8c0b0'); reboco(c, x, 150, 90, 62, '#c8c0b0', x); R(c, x - 4, 144, 98, 6, '#6a6a70'); R(c, x + 10, 164, 30, 20, '#ffe8a0'); R(c, x + 10, 164, 30, 2, '#fff8d0'); R(c, x + 24, 164, 2, 20, '#8a8a92'); for (let k = 0; k < 4; k++) R(c, x + 12 + k * 7, 176, 4, 6, pick(['#3a8a3a', '#c84a3a', '#e8c040'], k)); R(c, x + 56, 170, 22, 42, '#5a5a62'); R(c, x + 58, 172, 18, 40, '#7a7a82'); txt(c, 'CEB', x + 45, 152, '#2a5a9a', { s: 1 }); }
  }
  function d93(c, s, t, camL) {
    HK.sky(c, s, t, camL, {});
    por(c, camada('93fundo', larg(.15), LH, fundo93), camL, .15);
    por(c, camada('93patio', W, LH, (g) => patio93(g, W)), camL, 1);
    // faíscas nos isoladores, zumbido (cabos tremendo), luz piscando no topo das torres
    cada(camL, 360, 120, 60, (sx, i) => { if (Math.floor(t * 4 + i * 3) % 9 === 0) for (let k = 0; k < 8; k++) { const a = hash(k + Math.floor(t * 30)) * TAU; R(c, sx - 20 + Math.cos(a) * (2 + k), 46 + Math.sin(a) * (2 + k), 1, 1, k % 2 ? '#a8e8ff' : '#ffffff'); } R(c, sx - 1, 40, 3, 3, Math.floor(t * 1.5 + i) % 2 ? '#ff2a2a' : '#5a1a1a'); });
    cada(camL, 360, 250, 60, (sx, i) => { if (Math.floor(t * 3 + i * 5) % 11 === 0) { let px = sx + 10, py = 146; for (let k = 0; k < 6; k++) { const nx = px + (hash(k + Math.floor(t * 20)) - .5) * 10, ny = py - 5; linha(c, px, py, nx, ny, '#c8f0ff'); px = nx; py = ny; } } });
    // holofotes do palco varrendo o céu
    cada(camL, 2400, 1180, 260, (sx) => { for (const [o, f] of [[24, 0], [196, 2]]) { const a = -1.2 + Math.sin(t * .6 + f) * .4; c.save(); c.globalCompositeOperation = 'lighter'; for (let j = 0; j < 160; j += 3) { const x = sx + o + Math.cos(a) * j, y = 96 + Math.sin(a) * j; R(c, x - j * .08, y, 2 + j * .16, 3, `rgba(200,220,255,${(.08 - j * .0004).toFixed(3)})`); } c.restore(); R(c, sx + o - 3, 92, 7, 5, '#3a3a40'); R(c, sx + o - 2, 93, 5, 3, '#fff6d0'); } });
    // plateia e autoridades esperando, técnico com lanterna andando
    cada(camL, 2400, 1040, 260, (sx) => { for (let k = 0; k < 14; k++) { if (k === 5 || k === 6) continue; figurante(c, sx + k * 13 + (k > 4 ? 320 : 0) + 4, 212, t, k + 40, { roupas: ['#2a2a30', '#3a3a4a', '#4a3a2a', '#e8e2d2'], braco: k % 4 === 0 }); } });
    { const tx = ((t * 20) % 900) - camL % 900; const x = (tx + 900) % 900 - 100; figurante(c, x, 214, t * 4, 77, { roupas: ['#e8a020'], vel: 8 }); R(c, x + 5, 201, 3, 2, '#fff6c0'); }
    vagalumes(c, t, 10, 93, 130, 210, .8);
    por(c, camada('93chao', W, LH, (g) => { R(g, 0, 212, W, 58, '#5a5a5a'); ruido(g, 0, 212, W, 58, ['#4a4a4a', '#6a6a6a', '#7a7a7a', '#3e3e3e', '#8a8a82'], .55, 93); for (let i = 0; i < W / 6; i++) { const x = hash(i * 3.1) * W, y = 214 + hash(i * 1.9) * 54; R(g, x, y, 2, 1, '#9a9a92'); R(g, x, y + 1, 2, 1, '#2e2e2e'); } R(g, 0, 212, W, 2, '#3a3a3a'); for (let x = 0; x < W; x += 3) R(g, x, 211, 2, 1, '#6a6a62'); for (let x = 1160; x < 1420; x += 4) { R(g, x, 230 + Math.sin(x * .05) * 2, 3, 1, '#1a1a1a'); } }), camL, 1);
  }
  const luz93 = (g, s, t, camL) => { cada(camL, 360, 120, 60, (sx, i) => { brilho(g, sx, 41, 10, '255,40,40', Math.floor(t * 1.5 + i) % 2 ? .5 : 0); if (Math.floor(t * 4 + i * 3) % 9 === 0) brilho(g, sx - 20, 46, 24, '160,220,255', .6); });
    cada(camL, 2400, 1180, 260, (sx) => { brilho(g, sx + 110, 150, 110, '255,230,170', .3); brilho(g, sx + 24, 94, 18, '255,246,210', .6); brilho(g, sx + 196, 94, 18, '255,246,210', .6); });
    cada(camL, 1200, 1900, 100, (sx) => brilho(g, sx + 25, 174, 40, '255,232,160', .45)); };
  HD[93] = { draw: d93, lights: luz93, plat: (c, x, y, w, t, sd) => PLAT.passarela(c, x, y, w, t, sd, { cor: '#3a4048', grade: '#e8c040' }), frente: (c, t, camL) => cada(camL, 300, 80, 40, (sx, i) => { if (i % 2) { R(c, sx, 254, 10, 16, '#e86a20'); for (let k = 0; k < 16; k += 5) R(c, sx + 1, 254 + k, 8, 2, '#f2efe6'); R(c, sx - 3, 268, 16, 2, '#2a2a2a'); } else { fio(c, sx - 30, 270, sx + 40, 266, 4, '#141414'); } }, 1.25), poeira: '#7a7a7a', fora: true };
  window.OrigensHDa = { relevo, arvoreSpr, fileira, cercaArame, cupim, boi, urubu, cachorro, reboco, azulejo, janela, figurante, ventilador, lampadaTeto, cartaz, tijolo, torre, monte, galpao90, fusca90, txt };
})();
