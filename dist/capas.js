/* Da Roça Adventure — CAPAS das campanhas (menu JOGAR), no estilo capa de anime, em pixel art desenhada em código.
   Cada capa (360x450) junta, em camadas:
   1. o cenário real da campanha (Art.drawScene) com cor de cinema em faixas pontilhadas;
   2. céu dramático: sol/lua em degrau, raios de luz, silhueta gigante no céu;
   3. os personagens do jogo ampliados (pixel inteiro, contorno grosso e luz de recorte);
   4. linhas de velocidade, partículas e o logo em fonte de pixel (sem antisserrilhado).
   Também desenha a versão TRANCADA (mosaico + interrogação) e o CADEADO/CORRENTES da animação do Origens.
   Nada aqui mexe em jogo, save ou áudio: só desenha. */
(() => {
  'use strict';
  if (window.CapasCampanha) return;
  const W = 360, H = 450, TAU = Math.PI * 2;
  const PX = () => window.IlheusPx;
  const safe = (f, d = null) => { try { return f(); } catch (e) { return d; } };
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const mk = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; return [cv, c]; };
  const R = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };

  /* ---------- camadas de base ---------- */
  function cenario(c, id, cam, sx, sy, t = 2) {
    const [cv, cc] = mk(960, 540); safe(() => window.Art.drawScene(cc, id, cam, t));
    c.drawImage(cv, sx, sy, W, H, 0, 0, W, H);
  }
  // cor de cinema: faixas horizontais (com pontilhado na emenda) aplicadas com um modo de mistura
  function tinta(c, cores, modo = 'multiply', a = 1, x = 0, y = 0, w = W, h = H) {
    c.save(); c.globalCompositeOperation = modo; c.globalAlpha = a; PX().faixas(c, x, y, w, h, cores, 3); c.restore();
  }
  function grao(c, semente, cor = 'rgba(40,20,10,.18)', n = 900) {
    c.fillStyle = cor; for (let i = 0; i < n; i++) c.fillRect(Math.floor(hash(semente + i) * W / 2) * 2, Math.floor(hash(semente + i * 3.7) * H / 2) * 2, 2, 2);
  }
  // raios saindo de um ponto (fatias em degrau)
  function raios(c, cx, cy, n, cor, a0 = 0, larg = .45, modo = 'lighter') {
    c.save(); c.globalCompositeOperation = modo;
    for (let i = 0; i < n; i++) { const a = a0 + i * TAU / n, b = a + TAU / n * larg * (.7 + hash(i * 9.1) * .6);
      PX().poli(c, [[cx, cy], [cx + Math.cos(a) * 700, cy + Math.sin(a) * 700], [cx + Math.cos(b) * 700, cy + Math.sin(b) * 700]], cor, 3); }
    c.restore();
  }
  // linhas de foco de anime vindo das bordas
  function foco(c, cx, cy, cor, n = 70, r0 = 170, sem = 1) {
    c.save();
    for (let i = 0; i < n; i++) { const a = hash(sem + i * 1.3) * TAU, w = .006 + hash(sem + i * 2.9) * .014, ri = r0 + hash(sem + i * 5.3) * 90;
      PX().poli(c, [[cx + Math.cos(a) * ri, cy + Math.sin(a) * ri], [cx + Math.cos(a - w) * 520, cy + Math.sin(a - w) * 520], [cx + Math.cos(a + w) * 520, cy + Math.sin(a + w) * 520]], cor, 2); }
    c.restore();
  }
  function astro(c, x, y, r, cores, s = 6) { cores.forEach((col, i) => PX().disco(c, x, y, r * (1 - i * .16), col, s)); }
  function brilhos(c, sem, n, cores, area = [0, 0, W, H], tam = 3) {
    for (let i = 0; i < n; i++) { const x = area[0] + hash(sem + i) * area[2], y = area[1] + hash(sem + i * 7.7) * area[3], s = tam * (1 + Math.floor(hash(sem + i * 3.3) * 2)), col = cores[i % cores.length];
      R(c, x, y - s, s / 1.5 | 0 || 1, s * 3, col); R(c, x - s, y, s * 3, s / 1.5 | 0 || 1, col); R(c, x - 1, y - 1, s / 1.5 + 1, s / 1.5 + 1, '#ffffff'); }
  }

  /* ---------- personagens ampliados ---------- */
  // desenha o personagem em escala 1 numa tela pequena; depois amplia com pixel inteiro
  function boneco(tipo, o = {}) {
    const [cv, cc] = mk(150, 170); cv._ax = 75; cv._ay = 150;
    safe(() => window.Art.drawCharacter(cc, tipo, 75, 150, Object.assign({ frame: 0.15, facing: 1, grounded: true }, o)));
    return cv;
  }
  function silhueta(src, cor) { const [cv, cc] = mk(src.width, src.height); cc.drawImage(src, 0, 0); cc.globalCompositeOperation = 'source-in'; cc.fillStyle = cor; cc.fillRect(0, 0, cv.width, cv.height); return cv; }
  function borda(src, cor, dx, dy) { const s = silhueta(src, cor), sc = s.getContext('2d'); sc.globalCompositeOperation = 'destination-out'; sc.drawImage(src, dx, dy); return s; }
  const OITO = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]];
  function heroi(c, src, x, y, k, o = {}) {
    const w = src.width * k, h = src.height * k, px = Math.round(x - src._ax * k), py = Math.round(y - src._ay * k);
    c.save(); c.imageSmoothingEnabled = false;
    if (o.aura) { const a = silhueta(src, o.aura); c.globalCompositeOperation = 'lighter';
      for (let r = 4; r >= 2; r--) { c.globalAlpha = (o.auraA || .22) * (5 - r) / 3; for (const [dx, dy] of OITO) c.drawImage(a, px + dx * r * k, py + dy * r * k - (r - 2) * k, w, h); }
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
    const s = silhueta(src, o.contorno || '#140a08'); for (const [dx, dy] of OITO) c.drawImage(s, px + dx * k, py + dy * k, w, h);
    c.drawImage(src, px, py, w, h);
    if (o.sombra) { c.globalAlpha = .38; c.drawImage(borda(src, o.sombra, o.ld ? o.ld : -1, 0), px, py, w, h); c.globalAlpha = 1; }
    if (o.luz) { c.globalAlpha = .9; c.drawImage(borda(src, o.luz, o.ld ? -o.ld : 1, 1), px, py, w, h); c.globalAlpha = 1; }
    if (o.escuro) { c.globalAlpha = o.escuro; c.drawImage(silhueta(src, o.escuroCor || '#1a1028'), px, py, w, h); c.globalAlpha = 1; }
    c.restore();
  }
  function gigante(c, src, x, y, k, cor, a) { c.save(); c.globalAlpha = a; c.imageSmoothingEnabled = false; c.drawImage(silhueta(src, cor), Math.round(x - src._ax * k), Math.round(y - src._ay * k), src.width * k, src.height * k); c.restore(); }
  function bolo(c, x, y, k) {
    const [cv, cc] = mk(60, 50); safe(() => window.Art.drawCake(cc, 30, 42)); cv._ax = 30; cv._ay = 42;
    heroi(c, cv, x, y, k, { luz: '#fff2b0', contorno: '#2a1208' });
  }

  /* ---------- logo em fonte de pixel (sem borrão) ---------- */
  function texto(txt, tam, cores, contorno = '#1a0c06', fonte = 'Pixel') {
    const [m] = mk(1, 1), mc = m.getContext('2d'); mc.font = `${tam}px ${fonte}, monospace`;
    const tw = Math.ceil(mc.measureText(txt).width) + 8, th = Math.ceil(tam * 1.5) + 8;
    const [cv, cc] = mk(tw, th); cc.font = `${tam}px ${fonte}, monospace`; cc.textBaseline = 'top'; cc.fillStyle = '#fff'; cc.fillText(txt, 4, 4);
    const img = cc.getImageData(0, 0, tw, th), d = img.data; for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 110 ? 255 : 0; cc.putImageData(img, 0, 0);
    const [gv, gc] = mk(tw, th); R(gc, 0, 0, tw, th, cores[cores.length - 1]); PX().faixas(gc, 0, 4, tw, tam * 1.15, cores, 1); cc.globalCompositeOperation = 'source-in'; cc.drawImage(gv, 0, 0);
    const [out, oc] = mk(tw + 4, th + 4); const sil = silhueta(cv, contorno);
    for (const [dx, dy] of OITO) oc.drawImage(sil, 2 + dx, 2 + dy); oc.drawImage(sil, 3, 4); oc.drawImage(cv, 2, 2);
    return out;
  }
  function logo(c, txt, x, y, k, tam, cores, alinha = 'center', contorno) {
    const t = texto(txt, tam, cores, contorno), w = t.width * k, h = t.height * k, px = alinha === 'center' ? x - w / 2 : alinha === 'right' ? x - w : x;
    c.save(); c.imageSmoothingEnabled = false; c.drawImage(t, Math.round(px), Math.round(y), w, h); c.restore(); return h;
  }
  // tarja de anime com o subtítulo
  function tarja(c, txt, y, fundo, cor, borda2) {
    const t = texto(txt, 8, [cor, cor], '#00000000'), w = t.width + 18;
    const x = Math.round(W / 2 - w / 2);
    PX().poli(c, [[x - 8, y], [x + w + 4, y], [x + w + 12, y + 18], [x, y + 18]], borda2, 1);
    PX().poli(c, [[x - 6, y + 2], [x + w + 3, y + 2], [x + w + 9, y + 16], [x + 2, y + 16]], fundo, 1);
    c.drawImage(t, x + 6, y + 1);
  }

  /* ---------- molduras de cena ---------- */
  function capim(c, cor, sem, alt = 40, y0 = H) {
    c.fillStyle = cor;
    for (let x = -4; x < W + 4; x += 3) { const h = 8 + hash(sem + x * .37) * alt * (x < 70 || x > 290 ? 1 : .45); c.fillRect(x, y0 - h, 3, h); if (hash(sem + x) > .8) c.fillRect(x - 3, y0 - h * .8, 3, 6); }
  }
  function palmeira(c, x, y, h, cor, dir = 1) {
    const X = PX(); for (let i = 0; i < h; i += 6) { const xx = x + Math.sin(i / h * 1.4) * 22 * dir; X.R(c, xx - 5, y - i, 10, 7, cor); X.R(c, xx - 6, y - i + 5, 12, 2, cor); }
    const tx = x + Math.sin(1.4) * 22 * dir, ty = y - h;
    for (let f = 0; f < 7; f++) { const a = -Math.PI / 2 + (f - 3) * .5; X.curva(c, tx, ty, tx + Math.cos(a) * 40, ty + Math.sin(a) * 30 - 18, tx + Math.cos(a) * 74, ty + Math.sin(a) * 40 + 22, cor, 5); }
    X.disco(c, tx, ty + 4, 9, cor, 3);
  }
  function engrenagem(c, x, y, r, dentes, cor, furo, fase = 0) {
    const X = PX(); X.disco(c, x, y, r, cor, 4);
    for (let i = 0; i < dentes; i++) { const a = fase + i * TAU / dentes, ca = Math.cos(a), sa = Math.sin(a), d = r * .2, w = r * .14;
      X.poli(c, [[x + ca * (r - 2) - sa * w, y + sa * (r - 2) + ca * w], [x + ca * (r + d) - sa * w * .8, y + sa * (r + d) + ca * w * .8], [x + ca * (r + d) + sa * w * .8, y + sa * (r + d) - ca * w * .8], [x + ca * (r - 2) + sa * w, y + sa * (r - 2) - ca * w]], cor, 2); }
    X.disco(c, x, y, r * .62, furo, 4); X.disco(c, x, y, r * .45, cor, 4); X.disco(c, x, y, r * .16, furo, 3);
    for (let i = 0; i < 6; i++) { const a = fase + i * TAU / 6; X.R(c, x + Math.cos(a) * r * .53 - 3, y + Math.sin(a) * r * .53 - 3, 6, 6, furo); }
  }

  /* ---------- as capas ---------- */
  const CAPAS = {
    // CAMPANHA 1 · Itabuna — o Da Roça e o bolo de sapo brilhando no céu do fim de tarde
    c1(c) {
      cenario(c, 0, 380, 300, 70, 2.5);
      tinta(c, ['#ff9a6a', '#ffa070', '#ffb27a', '#ffc58a', '#e8a088', '#b8869a', '#8a6e98'], 'multiply', 1);
      tinta(c, ['#3a1440', '#5a1c48', '#00000000', '#00000000', '#00000000', '#00000000'], 'source-over', .55, 0, 0, W, 260);
      raios(c, 180, 160, 18, 'rgba(255,214,140,.12)', .1);
      astro(c, 180, 160, 70, ['#ff8a4a', '#ffb05a', '#ffd27a', '#ffeaa8'], 6);
      PX().brilho(c, 180, 160, 110, '255,200,120', .35, 6, 5);
      bolo(c, 180, 188, 2.5);
      brilhos(c, 11, 14, ['#fff6c8', '#ffd27a'], [90, 90, 180, 120], 2);
      heroi(c, boneco('reeis', { facing: 1, emotion: 'happy' }), 62, 404, 2, { escuro: .32, contorno: '#1a0c14', luz: '#ffc27a' });
      heroi(c, boneco('caleb', { facing: -1 }), 300, 404, 2, { escuro: .32, contorno: '#1a0c14', luz: '#ffc27a', ld: 1 });
      heroi(c, boneco('daroca', { facing: 1, emotion: 'happy' }), 178, 448, 3, { luz: '#ffe39a', sombra: '#3a1030' });
      capim(c, '#2a160e', 5, 46);
      foco(c, 180, 230, 'rgba(255,240,210,.35)', 60, 190, 3);
      logo(c, 'DA ROÇA', W / 2, 10, 2, 20, ['#fff6c0', '#ffd25a', '#ff9a2a', '#e06018']);
      tarja(c, 'A MISSÃO DO BOLO DE SAPO', 72, '#ffd25a', '#3a1a08', '#2a1008');
      PX().vinheta(c, W, H, .55, 6, 6);
    },
    // CAMPANHA 2 · Conquista — o reencontro do Da Roça com o Jorge, cada um de um lado do raio
    c2(c) {
      cenario(c, 14, 900, 300, 60, 21);
      const [cl, cc] = mk(W, H); cc.drawImage(c.canvas, 0, 0);
      tinta(c, ['#4a4aa8', '#5450b0', '#5e5ab4', '#6a62b0', '#5a4a98', '#3a2c70'], 'multiply', 1);
      c.save(); c.beginPath(); c.moveTo(0, 0); c.lineTo(205, 0); c.lineTo(150, H); c.lineTo(0, H); c.clip(); c.drawImage(cl, 0, 0);
      tinta(c, ['#ff8a5a', '#ff9a62', '#f8a070', '#e08070', '#a05a70', '#6a3a60'], 'multiply', 1); c.restore();
      tinta(c, ['#0a0820', '#1a1040', '#00000000', '#00000000', '#00000000'], 'source-over', .6, 0, 0, W, 240);
      astro(c, 300, 70, 34, ['#c8c8ff', '#e0e0ff', '#ffffff'], 4);
      PX().brilho(c, 300, 70, 70, '160,160,255', .3, 5, 4);
      raios(c, 180, 250, 20, 'rgba(200,180,255,.1)', .3);
      heroi(c, boneco('jorge_aura', { facing: -1 }), 268, 446, 3, { aura: '#a050ff', auraA: .26, luz: '#e0b0ff', ld: 1, contorno: '#0c0618' });
      heroi(c, boneco('daroca', { facing: 1, attack: true, attackType: 'paper', attackProgress: .5 }), 92, 446, 3, { aura: '#ff9a3a', auraA: .18, luz: '#ffd890', contorno: '#180806' });
      PX().raio(c, 205, -4, 150, H + 4, '#ffffff', 4, 7, 18);
      c.save(); c.globalCompositeOperation = 'lighter'; PX().raio(c, 209, -4, 154, H + 4, 'rgba(180,140,255,.6)', 4, 7, 18); c.restore();
      PX().brilho(c, 178, 262, 46, '255,240,200', .5, 4, 5);
      brilhos(c, 21, 10, ['#ffffff', '#ffe9a0', '#d8b8ff'], [140, 220, 80, 80], 3);
      for (let i = 0; i < 90; i++) R(c, hash(i * 3.1) * W, hash(i * 5.7) * H, 2 + (i % 3 === 0 ? 1 : 0), 2 + (i % 3 === 0 ? 1 : 0), i % 4 ? 'rgba(255,255,255,.75)' : '#ffffff');
      foco(c, 180, 260, 'rgba(230,220,255,.3)', 70, 180, 7);
      logo(c, 'CONQUISTA', W / 2, 10, 2, 16, ['#ffffff', '#d8e0ff', '#a8b0ff', '#7a6aff'], 'center', '#0c0620');
      tarja(c, 'O REENCONTRO COM O JORGE', 64, '#c8b8ff', '#1a0c3a', '#0c0620');
      PX().vinheta(c, W, H, .6, 6, 6);
    },
    // CAPÍTULO 3 · Ilhéus — o pôr do sol na orla, o filho na frente e o pai como lembrança no céu
    c3(c) {
      cenario(c, 60, 1500, 260, 60, 18.5);
      tinta(c, ['#c8506a', '#e06a60', '#ff8a5a', '#ffa868', '#e8906a', '#a05a6a', '#6a3a5a'], 'multiply', 1);
      tinta(c, ['#2a0820', '#4a1028', '#00000000', '#00000000', '#00000000'], 'source-over', .5, 0, 0, W, 230);
      astro(c, 180, 215, 64, ['#ff5a3a', '#ff7a40', '#ffa050', '#ffd070'], 6);
      for (let i = 0; i < 9; i++) { const y = 236 + i * 7, w = 90 - i * 8 + (i % 2) * 20; R(c, 180 - w / 2, y, w, 3, i % 2 ? 'rgba(255,200,120,.55)' : 'rgba(255,150,90,.5)'); }
      raios(c, 180, 215, 16, 'rgba(255,170,110,.1)', .2);
      heroi(c, boneco('c3_edilson', { facing: -1 }), 262, 420, 2.8, { escuro: .78, escuroCor: '#2a0a20', contorno: '#12040c' });
      { const e = boneco('c3_edilson', { facing: -1 }); c.save(); c.imageSmoothingEnabled = false; c.globalCompositeOperation = 'lighter'; c.drawImage(borda(e, '#ff9a50', -1, 0), Math.round(262 - e._ax * 2.8), Math.round(420 - e._ay * 2.8), e.width * 2.8, e.height * 2.8); c.restore(); }
      palmeira(c, 18, H, 260, '#1c0a14', 1); palmeira(c, 345, H, 220, '#1c0a14', -1);
      heroi(c, boneco('daroca', { facing: 1, emotion: 'sad' }), 128, 448, 3, { luz: '#ffb070', sombra: '#2a0818', ld: -1 });
      for (let i = 0; i < 40; i++) { const x = hash(i * 7.3) * W, y = 120 + hash(i * 2.1) * 320, s = 2 + (i % 3); R(c, x, y, s, s, i % 3 ? '#ffb060' : '#ff6a3a'); }
      foco(c, 180, 260, 'rgba(255,220,190,.28)', 60, 190, 11);
      logo(c, 'ILHÉUS', W / 2, 8, 2, 22, ['#fff0c0', '#ffc070', '#ff7a40', '#c83a2a'], 'center', '#1a0610');
      tarja(c, 'O MOTOR DO MEU PAI', 74, '#ff9a5a', '#2a0810', '#1a0610');
      PX().vinheta(c, W, H, .6, 6, 6);
    },
    // DA ROÇA ORIGENS — 1974 em sépia: o jovem Edilson, a Paulinha e as engrenagens do futuro
    or(c) {
      cenario(c, 111, 700, 300, 70, 3);
      tinta(c, ['#d8b07a', '#d0a272', '#c8966a', '#b88460', '#9a6a4e', '#6a4634'], 'multiply', 1);
      tinta(c, ['#1a0e08', '#2a1a10', '#00000000', '#00000000', '#00000000'], 'source-over', .6, 0, 0, W, 230);
      engrenagem(c, 70, 110, 70, 12, 'rgba(70,40,20,.55)', 'rgba(20,10,6,.35)', .1);
      engrenagem(c, 300, 70, 52, 10, 'rgba(70,40,20,.5)', 'rgba(20,10,6,.3)', .3);
      engrenagem(c, 250, 190, 34, 8, 'rgba(90,56,30,.5)', 'rgba(20,10,6,.3)', 0);
      gigante(c, boneco('o_augusto', { facing: -1 }), 180, 300, 3.4, '#1a0c06', .42);
      raios(c, 180, 220, 18, 'rgba(255,220,160,.11)', .4);
      heroi(c, boneco('o_paulinha', { facing: -1 }), 286, 432, 2.4, { luz: '#ff7ac0', ld: 1, contorno: '#14080a', escuro: .12 });
      heroi(c, boneco('o_edilson', { facing: 1 }), 150, 448, 3, { aura: '#60d8ff', auraA: .16, luz: '#a8f0ff', sombra: '#2a140a' });
      c.save(); c.globalCompositeOperation = 'lighter';
      PX().raio(c, 96, 300, 40, 220, 'rgba(120,220,255,.9)', 3, 4, 14); PX().raio(c, 200, 290, 250, 230, 'rgba(120,220,255,.8)', 3, 9, 12); PX().raio(c, 120, 330, 70, 360, 'rgba(160,240,255,.7)', 3, 13, 10);
      c.restore();
      brilhos(c, 31, 12, ['#c8f4ff', '#ffffff'], [30, 200, 300, 160], 2);
      capim(c, '#24140a', 9, 38);
      grao(c, 41);
      foco(c, 180, 250, 'rgba(255,236,200,.22)', 50, 190, 13);
      logo(c, 'DA ROÇA', W / 2, 8, 1, 14, ['#fff4d8', '#e8c890'], 'center', '#1a0c06');
      logo(c, 'ORIGENS', W / 2, 30, 2, 18, ['#fff0c8', '#ffd890', '#e0a050', '#a86020'], 'center', '#160a04');
      tarja(c, 'ROÇA, 1974', 84, '#e8c890', '#2a1608', '#160a04');
      PX().vinheta(c, W, H, .7, 6, 7);
    }
  };

  const cache = new Map();
  function capa(id) {
    if (cache.has(id)) return cache.get(id);
    const [cv, c] = mk(W, H); R(c, 0, 0, W, H, '#1a1410');
    safe(() => CAPAS[id](c)); cache.set(id, cv); return cv;
  }
  // versão trancada: a capa vira mosaico escuro (dá pra sentir a cor, não dá pra ver nada)
  function mosaico(id, bloco = 30, escuro = .62) {
    const fonte = capa(id), [cv, c] = mk(W, H), [mi, mc] = mk(Math.ceil(W / bloco), Math.ceil(H / bloco));
    mc.imageSmoothingEnabled = true; mc.drawImage(fonte, 0, 0, mi.width, mi.height);
    c.drawImage(mi, 0, 0, mi.width * bloco, mi.height * bloco);
    if (escuro > 0) { c.fillStyle = `rgba(12,8,6,${escuro})`; c.fillRect(0, 0, W, H); }
    for (let y = 0; y < H; y += bloco) for (let x = 0; x < W; x += bloco) { R(c, x, y, bloco, 2, 'rgba(255,255,255,.05)'); R(c, x, y + bloco - 2, bloco, 2, 'rgba(0,0,0,.25)'); }
    return cv;
  }
  function trancada(id) {
    const k = 'lock:' + id; if (cache.has(k)) return cache.get(k);
    const cv = mosaico(id), c = cv.getContext('2d');
    interrogacao(c, W / 2, 96, 12);
    cadeado(c, W / 2, 352, 2, 0);
    cache.set(k, cv); return cv;
  }

  // interrogação em bitmap 7x9 (a da fonte fica torta ampliada)
  function interrogacao(c, cx, y, k) {
    const M = ['.#####.', '##...##', '##...##', '.....##', '...###.', '...##..', '.......', '...##..', '...##..'];
    const w = 7 * k, x0 = Math.round(cx - w / 2), cores = ['#fff6d0', '#ffe27a', '#ffd25a', '#f0b040', '#e09a30', '#c88a2a', '#c88a2a', '#a86a1a', '#a86a1a'];
    const cel = (cor, dx, dy) => M.forEach((l, j) => [...l].forEach((ch, i) => { if (ch === '#') R(c, x0 + i * k + dx, y + j * k + dy, k, k, cor || cores[j]); }));
    for (const [dx, dy] of OITO) cel('#1a0c06', dx * 4, dy * 4); cel('#1a0c06', 4, 8); cel(null, 0, 0);
    M.forEach((l, j) => [...l].forEach((ch, i) => { if (ch === '#' && (j === 0 || M[j - 1][i] !== '#')) R(c, x0 + i * k, y + j * k, k, 3, '#ffffff'); }));
  }

  /* ---------- cadeado e correntes (para a capa trancada e para a animação do Origens) ---------- */
  // rachado: 0 inteiro, 1 trincado, 2 quase quebrando
  function cadeado(c, x, y, k, rachado = 0) {
    const X = PX(); c.save(); c.translate(Math.round(x), Math.round(y)); c.scale(k, k);
    X.anel(c, 0, -14, 15, 5, '#2a1a08', 1); X.anel(c, 0, -14, 13, 3, '#c8c0b0', 1); X.R(c, -12, -14, 3, 12, '#8a8478'); X.R(c, 10, -14, 3, 12, '#8a8478');
    X.R(c, -17, -6, 34, 28, '#2a1a08'); X.R(c, -15, -4, 30, 24, '#e8a820'); X.R(c, -15, -4, 30, 4, '#ffd860'); X.R(c, -15, 16, 30, 4, '#a86a10');
    for (let i = 0; i < 4; i++) X.R(c, -13 + i * 8, 2 + (i % 2) * 6, 2, 2, '#ffe890');
    X.disco(c, 0, 5, 4, '#2a1a08', 1); X.R(c, -1, 6, 3, 8, '#2a1a08');
    if (rachado >= 1) { X.linha(c, -9, -4, -2, 6, '#2a1a08', 1); X.linha(c, -2, 6, -6, 14, '#2a1a08', 1); X.linha(c, 8, -4, 4, 4, '#2a1a08', 1); }
    if (rachado >= 2) { X.linha(c, -6, 14, 2, 20, '#2a1a08', 1); X.linha(c, 4, 4, 13, 10, '#2a1a08', 1); X.linha(c, 13, 10, 10, 20, '#2a1a08', 1); X.R(c, -1, 6, 5, 3, '#fff8d0'); }
    c.restore();
  }
  function corrente(c, x0, y0, x1, y1, k = 2, fase = 0) {
    const X = PX(), n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (9 * k));
    for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * 6 * k;
      const deitado = (i + fase) % 2 === 0;
      c.save(); c.translate(Math.round(x), Math.round(y)); c.scale(k, k);
      if (deitado) { X.anelElipse(c, 0, 0, 7, 4, 3, '#1a1410', 1); X.anelElipse(c, 0, 0, 6, 3, 2, '#b8b0a4', 1); X.R(c, -4, -3, 3, 1, '#eeeae0'); }
      else { X.R(c, -2, -5, 4, 10, '#1a1410'); X.R(c, -1, -4, 2, 8, '#9a9488'); }
      c.restore(); }
  }

  // partículas animadas por cima da capa selecionada (vida no cartão)
  const VIDA = {
    c1: { cores: ['#ffe39a', '#ffd27a', '#9ac86a'], sobe: true },
    c2: { cores: ['#ffffff', '#e0e8ff'], cai: true },
    c3: { cores: ['#ffb060', '#ff7a40', '#ffd890'], sobe: true },
    or: { cores: ['#c8f4ff', '#ffe8b0'], faisca: true }
  };
  function vida(c, id, t) {
    const V = VIDA[id]; c.clearRect(0, 0, W, H); if (!V) return;
    for (let i = 0; i < 26; i++) {
      const sp = 20 + hash(i * 4.1) * 40, ph = hash(i * 9.7) * H;
      let x = hash(i * 2.3) * W + Math.sin(t * 1.3 + i) * 8, y = V.cai ? (ph + t * sp) % (H + 20) - 10 : H - ((ph + t * sp) % (H + 20)) + 10;
      const s = 2 + (i % 3 === 0 ? 2 : 0) + (V.cai && i % 4 === 0 ? 1 : 0), col = V.cores[i % V.cores.length];
      if (V.faisca && Math.floor(t * 6 + i) % 5) continue;
      c.fillStyle = col; c.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, s, s);
      if (i % 5 === 0) { c.fillRect(Math.round(x / 2) * 2 - s, Math.round(y / 2) * 2 + s / 2 - 1, s * 3, 2); c.fillRect(Math.round(x / 2) * 2 + s / 2 - 1, Math.round(y / 2) * 2 - s, 2, s * 3); }
    }
    // brilho que varre o cartão em degraus
    const f = ((t * .45) % 1.6) * (W + H) - H;
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,255,255,.07)';
    for (let y = 0; y < H; y += 6) c.fillRect(Math.round((f + y * .5) / 6) * 6, y, 30, 6);
    c.fillStyle = 'rgba(255,255,255,.05)'; for (let y = 0; y < H; y += 6) c.fillRect(Math.round((f + 40 + y * .5) / 6) * 6, y, 12, 6);
    c.restore();
  }

  async function pronto() { try { await Promise.race([document.fonts?.load?.('16px Pixel'), new Promise((r) => setTimeout(r, 1500))]); } catch (e) {} return true; }

  window.CapasCampanha = Object.freeze({ W, H, capa, mosaico, trancada, cadeado, corrente, vida, logo, texto, pronto, limpar: () => cache.clear() });
})();
