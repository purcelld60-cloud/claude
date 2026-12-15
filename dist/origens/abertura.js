/* Da Roça Origens · A ABERTURA DO NARRADOR (pedido da Andrea, 2026-12-13): antes da roça de 1974, um narrador conta a
   história que o Da Roça conhece (o pai era eletricista de poste e morreu num acidente) e avisa que o que vem aí é outra coisa:
   a ascensão do maior inventor da Bahia. No fim, um gancho sem entregar nada: uma cela escura, um homem riscando na parede
   o desenho do motor, os risquinhos dos anos. Quem jogar o Ilhéus depois entende (o pai está vivo e preso).
   - Cutscene 'o_x_abertura' no mesmo sistema do Ilhéus e do final do Origens (window.Roteiro), tocada pelo motor no
     começo de um save novo (CFG.abertura.cut em origens/campanha.js). Saves antigos não veem de novo (flag 'abertura').
   - Fundos pintados por código em pixel (blocos de 2 e 4 px, kit IlheusPx), 960x540, sem degradê liso.
   - Sem onomatopeia: o estouro do poste é luz, faísca e silêncio. */
(() => {
  'use strict';
  const RT = window.Roteiro, X = window.IlheusPx; if (!RT?.register || !RT?.estender || !X || window.OrigensAbertura) return;
  const W = 960, H = 540;
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const P = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h)); };
  const Q = (t, f) => Math.floor(t * f);
  const txt = (c, s, x, y, col, o = {}) => { const f = window.CampanhaCamadas?.kit?.pxText; if (f) return f(c, s, x, y, col, o); c.save(); c.font = `bold ${8 * (o.s || 1)}px monospace`; c.textAlign = o.align || 'center'; c.textBaseline = 'top'; if (o.sombra) { c.fillStyle = o.sombra; c.fillText(s, x + (o.s || 1), y + (o.s || 1)); } c.fillStyle = col; c.fillText(s, x, y); c.restore(); };
  const tela = (w) => w.setTransform(1, 0, 0, 1, 0, 0);
  // parede de reboco com textura (manchas, rachaduras, junta), luz em cima e oclusão embaixo
  function parede(w, x, y, ww, hh, base, claro, escuro, sem = 0) {
    P(w, x, y, ww, hh, base);
    for (let i = 0; i < 160; i++) { const px = x + hash(i + sem) * ww, py = y + hash(i + sem + 50) * hh; P(w, px, py, 2 + Math.floor(hash(i + sem + 9) * 3) * 2, 2, hash(i + sem + 3) > .5 ? claro : escuro); }
    for (let i = 0; i < 5; i++) { let px = x + hash(i * 7 + sem) * ww, py = y + hash(i * 7 + sem + 1) * hh * .5; for (let k = 0; k < 10; k++) { P(w, px, py, 2, 4, escuro); px += (hash(i * 31 + k) > .5 ? 2 : -2); py += 4; } }
  }
  // o porta-retrato de madeira com a foto do "eletricista"
  function fotoEletricista(w, cx, cy, sc, t, queima = 0) {
    w.save(); w.translate(Math.round(cx), Math.round(cy)); w.scale(sc, sc);
    P(w, -66, -84, 140, 176, 'rgba(0,0,0,.35)');
    P(w, -72, -90, 144, 180, '#5a3418'); P(w, -72, -90, 144, 4, '#8a5428'); P(w, -72, 86, 144, 4, '#3a2010'); P(w, -72, -90, 4, 180, '#7a4822'); P(w, 68, -90, 4, 180, '#3a2010');
    for (let i = 0; i < 12; i++) P(w, -70 + hash(i + 70) * 136, -88 + hash(i + 71) * 176, 6, 2, '#4a2a14');
    P(w, -60, -78, 120, 156, '#e8dcc0');
    // a foto (sépia): céu, poste, o homem de capacete e cinto, lá em cima
    w.save(); w.beginPath(); w.rect(-56, -74, 112, 132); w.clip();
    X.faixas(w, -56, -74, 112, 132, ['#d8c8a0', '#d0bc92', '#c8b086', '#bca47a', '#b0986e'], 4);
    P(w, -12, -74, 12, 132, '#6a5238'); P(w, -10, -74, 4, 132, '#86684a'); P(w, -40, -54, 80, 6, '#5a4430'); for (const x of [-36, -20, 16, 32]) { P(w, x, -60, 4, 6, '#a8a090'); }
    for (const [a, b] of [[-56, -56], [36, -52]]) P(w, a, b, 20, 2, '#4a3a2a');
    // o eletricista agarrado no poste
    P(w, 0, -36, 14, 14, '#9a6a44'); P(w, -2, -42, 18, 8, '#e8c24c'); P(w, -4, -36, 22, 2, '#c8a030'); P(w, 2, -22, 14, 26, '#3a5a8a'); P(w, -4, -10, 26, 4, '#5a3a20'); P(w, 14, -20, 10, 4, '#9a6a44'); P(w, 2, 4, 6, 20, '#2a3a5a'); P(w, 10, 4, 6, 18, '#2a3a5a'); P(w, 18, -8, 4, 10, '#a8a8b0');
    // chão e grão de foto velha
    P(w, -56, 40, 112, 18, '#8a7454'); for (let i = 0; i < 70; i++) P(w, -56 + hash(i + 300) * 112, -74 + hash(i + 301) * 132, 2, 2, hash(i) > .5 ? 'rgba(255,240,210,.25)' : 'rgba(60,40,20,.2)');
    w.restore();
    txt(w, 'SEU EDILSON', 0, 62, '#3a2a1a'); txt(w, 'CIA DE LUZ', 0, 74, '#8a6a4a');
    // a fita preta de luto no canto
    P(w, 42, -90, 30, 8, '#14100c'); P(w, 52, -82, 8, 22, '#14100c'); P(w, 60, -82, 8, 16, '#1e1814');
    // queimando: a borda vira brasa e some, mostrando o azul da planta por trás
    if (queima > 0) {
      const r = queima * 150;
      for (let gy = -92; gy < 96; gy += 4) for (let gx = -76; gx < 80; gx += 4) {
        const d = Math.max(Math.abs(gx) * 1.2, Math.abs(gy)) + hash(gx * 13 + gy) * 18; const borda = 120 - r;
        if (d > borda + 6) w.clearRect(gx, gy, 4, 4);
        else if (d > borda) P(w, gx, gy, 4, 4, hash(gx + gy * 3 + Q(t, 12)) > .5 ? '#ff8a2a' : '#ffd24a');
        else if (d > borda - 6) P(w, gx, gy, 4, 4, '#2a1a10');
      }
    }
    w.restore();
  }

  let FC = null; // canvas da foto queimando (o buraco mostra a planta de verdade)
  const fundos = {
    // o quarto do Da Roça, noite: a foto do pai na parede, a vela, a janela com a lua e a roça lá fora
    ab_quarto(w, { t }) {
      tela(w);
      parede(w, 0, 0, W, 440, '#3a2c36', '#46363f', '#2e222c', 11);
      X.faixas(w, 0, 0, W, 30, ['#1e161c', '#241a22', '#2a2028', '#30242c'], 6);
      // a janela: céu de noite, lua em degraus, a roça e os pés de cacau lá fora
      const jx = 120, jy = 90; P(w, jx - 10, jy - 10, 220, 200, '#4a2e1a'); P(w, jx - 10, jy - 10, 220, 4, '#6a4426');
      X.faixas(w, jx, jy, 200, 180, ['#0e1430', '#121a3a', '#162044', '#1a264c', '#202c54', '#26325a'], 6);
      for (let i = 0; i < 26; i++) if (Math.sin(t * 2 + i * 1.7) > -.3) P(w, jx + hash(i + 5) * 196, jy + hash(i + 6) * 100, 2, 2, '#e8ecff');
      X.elipse(w, jx + 150, jy + 40, 18, 18, '#f4ecc8', 4); X.elipse(w, jx + 156, jy + 36, 12, 12, '#fffadc', 4); X.brilho(w, jx + 150, jy + 40, 50, '230,230,255', .18, 4, 3);
      for (let i = 0; i < 10; i++) { const bx = jx + i * 22 + Math.sin(t * .8 + i) * 1.5; X.copa(w, bx + 10, jy + 140, 18, 14, '#142a1a', '#0c1c12', '#1e3a22', 4, i); P(w, bx + 8, jy + 150, 4, 30, '#1a1410'); }
      P(w, jx, jy + 168, 200, 12, '#141c12');
      P(w, jx + 96, jy, 8, 180, '#4a2e1a'); P(w, jx, jy + 86, 200, 8, '#4a2e1a'); P(w, jx - 14, jy + 186, 228, 10, '#6a4426'); P(w, jx - 14, jy + 194, 228, 4, '#2a1a0c');
      // cortina de chita balançando
      for (let k = 0; k < 2; k++) { const cx0 = k ? jx + 170 : jx - 30; for (let y = 0; y < 200; y += 4) { const off = Math.round(Math.sin(t * 1.4 + y * .04 + k) * (y / 40)) * 2; P(w, cx0 + off, jy - 16 + y, 44, 4, y % 16 < 8 ? '#b83a2a' : '#c84a34'); if (y % 12 === 0) P(w, cx0 + off + 10 + (y % 24), jy - 16 + y, 4, 4, '#f2c14e'); } }
      // o calendário velho, o terço pendurado e a prateleira
      P(w, 380, 110, 60, 80, '#e8e0cc'); P(w, 380, 110, 60, 16, '#c42a1a'); txt(w, '2026', 410, 112, '#ffffff'); for (let i = 0; i < 20; i++) P(w, 384 + (i % 5) * 11, 132 + Math.floor(i / 5) * 12, 8, 8, i === 12 ? '#c42a1a' : '#b8b0a0');
      P(w, 600, 300, 240, 10, '#6a4426'); P(w, 600, 300, 240, 2, '#8a5a32'); P(w, 600, 310, 240, 4, '#2a1a0c'); P(w, 612, 310, 8, 20, '#4a2e1a'); P(w, 820, 310, 8, 20, '#4a2e1a');
      // o capacete amarelo do pai pendurado num prego (sujo, arranhado) e o rádio velho no banquinho
      P(w, 506, 196, 4, 4, '#1a1410'); P(w, 507, 199, 2, 10, '#6a6a70'); X.elipse(w, 508, 236, 34, 22, '#2a2018', 4); X.elipse(w, 508, 232, 32, 22, '#d8a828', 4); X.elipse(w, 500, 226, 20, 12, '#f2c84a', 4); P(w, 470, 244, 76, 8, '#b88a1a'); P(w, 470, 250, 76, 2, '#7a5a10'); P(w, 504, 212, 8, 32, '#c8961e');
      for (const [a, b] of [[-18, 4], [12, -6], [20, 8]]) P(w, 508 + a, 232 + b, 6, 2, '#9a7414'); P(w, 486, 222, 6, 4, '#fff2b0');
      P(w, 400, 380, 70, 8, '#5a3a20'); P(w, 400, 380, 70, 2, '#7a5230'); P(w, 406, 388, 6, 52, '#3e2814'); P(w, 458, 388, 6, 52, '#3e2814'); P(w, 404, 420, 62, 4, '#3e2814');
      P(w, 408, 344, 54, 36, '#6a3a22'); P(w, 408, 344, 54, 4, '#8a5232'); P(w, 412, 350, 28, 24, '#c8b88a'); for (let i = 0; i < 6; i++) P(w, 414, 352 + i * 4, 24, 2, '#8a7a5a'); X.elipse(w, 450, 356, 6, 6, '#2a1a10', 2); X.elipse(w, 450, 370, 4, 4, '#2a1a10', 2); P(w, 452, 320, 2, 24, '#a8a8b0'); P(w, 448, 318, 10, 2, '#c8c8d0');
      if (Q(t, 3) % 2) P(w, 414, 340, 2, 2, '#ff6a3a');
      // a foto do pai em cima da prateleira, com flor seca e a vela
      fotoEletricista(w, 720, 200, .9, t);
      P(w, 640, 270, 20, 30, '#4a6a8a'); P(w, 644, 264, 12, 6, '#5a7a9a'); for (const [a, b, c] of [[-6, -26, '#c8784a'], [4, -30, '#a85a3a'], [0, -36, '#d8984a']]) { P(w, 650 + a, 264 + b, 2, -b, '#4a5a2a'); P(w, 648 + a, 260 + b, 6, 6, c); }
      const fl = Math.sin(t * 13) * .5 + Math.sin(t * 7.3) * .5, vx = 800; P(w, vx - 6, 262, 12, 38, '#f0e8d4'); P(w, vx - 6, 262, 4, 38, '#fffaf0'); P(w, vx + 4, 262, 2, 38, '#c8c0a8'); P(w, vx - 1, 254, 2, 8, '#2a1a10');
      P(w, vx - 3, 240 + Math.round(fl), 6, 14, '#ffb43a'); P(w, vx - 1, 244 + Math.round(fl), 2, 8, '#fff6c8'); X.brilho(w, vx, 248, 120 + fl * 6, '255,180,80', .22, 4, 5);
      // chão de tábua com a luz da vela e da lua
      for (let y = 440; y < H; y += 12) { P(w, 0, y, W, 12, y % 24 ? '#4a3020' : '#523624'); P(w, 0, y, W, 2, '#5e402a'); for (let x = (y % 36) * 6; x < W; x += 180) P(w, x, y, 2, 12, '#2e1c10'); }
      P(w, 0, 436, W, 6, '#24180e');
      w.save(); w.globalCompositeOperation = 'lighter'; for (let y = 446; y < H; y += 4) { const k = (y - 446) / 94; P(w, 150 - k * 80, y, 160 + k * 60, 4, `rgba(120,140,220,${.07 * (1 - k)})`); } w.restore();
      // a poeirinha no feixe da lua e um mosquito rodando a vela
      for (let i = 0; i < 14; i++) { const q = (t * .05 + hash(i)) % 1; P(w, 170 + hash(i + 2) * 160 + q * 40, 200 + q * 240, 2, 2, 'rgba(220,230,255,.35)'); }
      const mx = vx + Math.round(Math.cos(t * 5) * 26), my = 228 + Math.round(Math.sin(t * 9) * 10); P(w, mx, my, 2, 2, '#1a1a1a'); if (Q(t, 20) % 2) P(w, mx - 2, my - 2, 6, 2, 'rgba(255,255,255,.4)');
      X.vinheta(w, W, H, .55);
    },
    // a história que contaram: temporal, o poste, o homem lá em cima e o estouro (luz e faísca, sem palavra)
    ab_poste(w, { t }) {
      tela(w);
      const est = t > 4.2, kE = clamp((t - 4.2) / 2.5, 0, 1);
      X.faixas(w, 0, 0, W, 360, ['#141820', '#181c26', '#1c222c', '#202834', '#262e3a', '#2c3440', '#323a46'], 4);
      for (let i = 0; i < 12; i++) { const x = ((i * 120 + t * (4 + (i % 3) * 3)) % 1200) - 160; X.nuvem(w, x, 30 + (i % 4) * 30, 240, i % 2 ? '#232a36' : '#2c3440', '#181c26', '#3a4250', 4, i); }
      if (Math.sin(t * 1.7) > .96) { w.save(); w.globalCompositeOperation = 'lighter'; P(w, 0, 0, W, 360, 'rgba(200,210,255,.18)'); w.restore(); X.raio(w, 700, 0, 760, 200, 'rgba(230,240,255,.9)', 4, Q(t, 3), 20); }
      // casas da roça ao longe, uma janela acesa
      for (let i = 0; i < 9; i++) { const x = 40 + i * 110, hh = 40 + hash(i + 3) * 20; P(w, x, 360 - hh, 70, hh, '#1a1e24'); for (let k = 0; k < 9; k++) P(w, x - 8 + k * 8, 360 - hh - 4 - Math.min(k, 8 - k) * 4, 8, 4, '#20242c'); if (i % 3 === 1 && !est) P(w, x + 28, 360 - hh + 14, 10, 10, '#e8b04a'); }
      // chão de barro molhado com poças
      X.faixas(w, 0, 360, W, 180, ['#2a2420', '#26201c', '#221c18', '#1e1814'], 4);
      for (let i = 0; i < 60; i++) P(w, hash(i + 40) * W, 366 + hash(i + 41) * 170, 6 + hash(i) * 12, 2, '#34302a');
      for (const [x, y, r] of [[300, 470, 60], [620, 500, 80], [120, 430, 40]]) { X.elipse(w, x, y, r, r * .16, '#2a3444', 4); for (let k = 0; k < 3; k++) { const q = (t * 1.5 + k / 3 + x) % 1; X.anelElipse(w, x + (k - 1) * r * .4, y, 4 + q * 14, 2 + q * 3, 2, `rgba(160,180,210,${(1 - q) * .5})`, 2); } }
      // o poste de madeira, a cruzeta, o transformador e os fios balançando
      const px = 520; P(w, px - 10, 60, 20, 380, '#4a3826'); P(w, px - 10, 60, 6, 380, '#5e4a32'); P(w, px + 6, 60, 4, 380, '#2e2418'); for (let y = 90; y < 430; y += 34) P(w, px - 8, y, 16, 2, '#3a2c1e');
      P(w, px - 110, 90, 220, 10, '#3e2e1e'); P(w, px - 110, 90, 220, 2, '#5a4430'); for (const dx of [-100, -60, 60, 100]) { P(w, px + dx - 4, 78, 8, 12, '#8a9a8a'); P(w, px + dx - 6, 76, 12, 4, '#aabaaa'); }
      P(w, px + 14, 130, 40, 56, '#5a6068'); P(w, px + 14, 130, 40, 4, '#7a8088'); P(w, px + 18, 140, 32, 2, '#3a4048'); P(w, px + 18, 156, 32, 2, '#3a4048');
      for (const dx of [-100, -60, 60, 100]) { const sw = Math.round(Math.sin(t * 2.2 + dx) * 4); X.curva(w, px + dx, 80, px + dx / 2 + (dx < 0 ? -300 : 300), 140 + sw, dx < 0 ? -40 : W + 40, 110, '#14161a', 2); }
      // o eletricista (silhueta de capa de chuva) lá em cima, com o capacete amarelo
      // depois do estouro o homem some na fumaça e só o capacete cai na poça (o resto a história não mostra)
      if (!est) { w.save(); w.translate(px - 18, 214); w.scale(2, 2); const ex = -14, ey = -40;
      P(w, ex, ey, 16, 16, '#9a6a44'); P(w, ex + 10, ey + 6, 2, 2, '#1a1008'); P(w, ex - 2, ey - 6, 20, 8, '#f2c84a'); P(w, ex, ey - 6, 10, 2, '#fff2a0'); P(w, ex - 4, ey, 24, 2, '#b89a30'); P(w, ex - 2, ey + 16, 20, 30, '#e8782a'); P(w, ex - 2, ey + 16, 4, 30, '#ff9a4a'); P(w, ex + 16, ey + 20, 16, 4, '#e8782a'); P(w, ex + 28, ey + 18, 6, 6, '#9a6a44');
      P(w, ex - 4, ey + 30, 30, 4, '#5a3a20'); P(w, ex + 6, ey + 32, 4, 6, '#a8a8b0'); P(w, ex, ey + 46, 6, 24, '#2a3a5a'); P(w, ex + 10, ey + 46, 6, 20, '#2a3a5a'); P(w, ex + 14, ey + 64, 8, 4, '#1a1410'); P(w, ex - 2, ey + 68, 8, 4, '#1a1410'); P(w, ex + 18, ey + 12, 2, 40, '#c8c8c0');
      w.restore(); }
      else { const k = t - 4.2, cai = clamp(k / .8, 0, 1), cx2 = px - 40 - cai * 140, cy2 = 140 + cai * cai * 320 - (cai >= 1 ? 0 : 0), gira = cai >= 1 ? 0 : Math.floor(k * 8) % 4;
        w.save(); w.translate(Math.round(cx2), Math.round(Math.min(cy2, 456))); if (gira % 2) w.scale(1, -1); X.elipse(w, 0, 0, 20, 12, '#d8a828', 4); X.elipse(w, -4, -4, 12, 6, '#f2c84a', 4); P(w, -22, 8, 44, 6, '#b88a1a'); w.restore();
        if (cai >= 1) for (let i = 0; i < 2; i++) { const q = ((k - .8) * .8 + i * .5) % 1; X.anelElipse(w, cx2, 462, 10 + q * 40, 3 + q * 6, 2, `rgba(160,180,210,${(1 - q) * .5})`, 2); } }
      if (!est) { X.brilho(w, px + 34, 140, 70, '255,210,120', .25, 4, 4); P(w, px + 30, 136, 8, 8, '#ffe9a0'); }
      // o estouro: faísca azul, depois clarão, depois só fumaça e o poste apagado
      if (t > 3.2 && t < 4.2) for (let i = 0; i < 10; i++) if (hash(i + Q(t, 16)) > .5) { const a = hash(i * 3 + Q(t, 16)) * 6.28; P(w, px + 34 + Math.cos(a) * 20 * hash(i), 140 + Math.sin(a) * 20 * hash(i + 1), 4, 4, i % 2 ? '#a8e8ff' : '#ffffff'); }
      if (est) {
        if (kE < .3) { w.save(); w.globalCompositeOperation = 'lighter'; P(w, 0, 0, W, H, `rgba(200,230,255,${(1 - kE / .3) * .95})`); w.restore(); }
        for (let i = 0; i < 26; i++) { const q = clamp((t - 4.2) / 4 + hash(i) * .3 - .15, 0, 1); X.fumaca(w, px + 10 + Math.sin(i + q * 4) * 40, 170 - q * 170, 16 + q * 50, '34,34,40', (1 - q) * .9, 4); }
        for (let i = 0; i < 14; i++) { const k = t - 4.2, vx = (hash(i + 90) - .5) * 260, vy = -120 - hash(i + 91) * 160, x = px + 34 + vx * k, y = 140 + vy * k + 400 * k * k; if (y < 440 && k < 1.6) P(w, x, y, 2, 2, hash(i) > .5 ? '#ffd24a' : '#a8e8ff'); }
      }
      for (let i = 0; i < 200; i++) { const y = (hash(i + 3) * H + t * (640 + hash(i) * 260)) % (H + 40) - 20, x = (hash(i + 7) * 1000 + y * .25) % 1000 - 20; P(w, x, y, 2, 10, 'rgba(200,210,230,.45)'); }
      X.vinheta(w, W, H, .6);
    },
    // a mesma foto queimando de fora pra dentro: por trás dela, a planta azul de um motor
    ab_queima(w, { t }) {
      tela(w); P(w, 0, 0, W, H, '#140e10');
      const k = clamp((t - 1.4) / 5, 0, 1);
      // o azul da planta crescendo atrás
      if (k > .1) { w.save(); w.globalAlpha = ease((k - .1) / .5); X.faixas(w, 0, 0, W, H, ['#16325e', '#1a3a6a', '#1e4276', '#1a3a6a'], 8); for (let x = 0; x < W; x += 24) P(w, x, 0, 2, H, 'rgba(180,210,255,.10)'); for (let y = 0; y < H; y += 24) P(w, 0, y, W, 2, 'rgba(180,210,255,.10)'); w.restore(); }
      if (!FC) { FC = document.createElement('canvas'); FC.width = W; FC.height = H; } const fc = FC.getContext('2d'); fc.setTransform(1, 0, 0, 1, 0, 0); fc.clearRect(0, 0, W, H); fc.imageSmoothingEnabled = false;
      fotoEletricista(fc, 480, 270, 2, t, k); w.drawImage(FC, 0, 0);
      // o rascunho do motor aparecendo no papel azul (liga com o plano seguinte)
      if (k > .55) { const a = ease((k - .55) / .45) * .5, L = `rgba(220,236,255,${a})`; X.linha(w, 320, 160, 640, 160, L, 2); X.linha(w, 640, 160, 640, 290, L, 2); X.linha(w, 640, 290, 320, 290, L, 2); X.linha(w, 320, 290, 320, 160, L, 2); X.linha(w, 420, 160, 420, 100, L, 2); X.linha(w, 420, 100, 500, 100, L, 2); X.linha(w, 500, 100, 500, 160, L, 2); w.save(); w.globalAlpha = a * 2; txt(w, 'PROJETO E-1', 480, 320, '#e8f0ff', { s: 2 }); w.restore(); }
      // brasas subindo
      for (let i = 0; i < 40; i++) { const q = (hash(i) + t * (.12 + hash(i + 3) * .1)) % 1; if (k > .05) P(w, 300 + hash(i + 5) * 360 + Math.sin(t * 2 + i) * 10, H - q * H, 2, 2, `rgba(255,${140 + hash(i) * 100 | 0},40,${(1 - q) * Math.min(1, k * 3)})`); }
      X.vinheta(w, W, H, .6);
    },
    // a planta do motor E-1, as engrenagens girando em degraus e a Bahia acendendo lá embaixo
    ab_planta(w, { t }) {
      tela(w); X.faixas(w, 0, 0, W, H, ['#14305a', '#183866', '#1c3e70', '#1e4478', '#1c3e70', '#183866'], 8);
      for (let x = 0; x < W; x += 24) P(w, x, 0, 2, H, 'rgba(180,210,255,.10)'); for (let y = 0; y < H; y += 24) P(w, 0, y, W, 2, 'rgba(180,210,255,.10)');
      const L = 'rgba(220,236,255,.85)', L2 = 'rgba(220,236,255,.45)';
      // o motor desenhado em linha branca: carcaça, válvula de latão, bobina, a casca de cacau no funil
      const cx = 480, cy = 220, d = ease(t / 3);
      const tr = [[cx - 160, cy - 60, cx + 160, cy - 60], [cx + 160, cy - 60, cx + 160, cy + 70], [cx + 160, cy + 70, cx - 160, cy + 70], [cx - 160, cy + 70, cx - 160, cy - 60], [cx - 60, cy - 60, cx - 60, cy - 120], [cx - 60, cy - 120, cx + 20, cy - 120], [cx + 20, cy - 120, cx + 20, cy - 60], [cx - 210, cy - 20, cx - 160, cy - 20], [cx - 250, cy - 70, cx - 210, cy - 20], [cx - 170, cy - 70, cx - 210, cy - 20]];
      tr.forEach(([a, b, c2, e2], i) => { const q = clamp(d * tr.length - i, 0, 1); if (q > 0) X.linha(w, a, b, a + (c2 - a) * q, b + (e2 - b) * q, L, 2); });
      if (d > .6) { for (let i = 0; i < 9; i++) P(w, cx + 50 + i * 10, cy - 40, 4, 90, i % 2 ? L2 : L); X.anelElipse(w, cx - 20, cy - 140, 26, 26, 2, L, 2); txt(w, 'VALVULA DE LATAO', cx - 20, cy - 186, '#e8f0ff'); txt(w, 'BOBINA 0.8MM', cx + 96, cy + 86, '#e8f0ff'); txt(w, 'CASCA DE CACAU', cx - 210, cy - 96, '#e8f0ff'); X.anelElipse(w, cx - 210, cy - 52, 24, 12, 2, L, 2); for (let i = -2; i <= 2; i++) P(w, cx - 210 + i * 8, cy - 62, 2, 20, L2); for (const [a, b] of [[cx - 160, cy + 100], [cx + 160, cy + 100]]) { P(w, a - 1, b - 8, 2, 16, L2); } X.linha(w, cx - 160, cy + 100, cx + 160, cy + 100, L2, 2); txt(w, '320 MM', cx, cy + 106, '#c8dcff'); txt(w, 'E. SANTOS · ITABUNA', cx - 300, cy + 150, '#e8f0ff', { s: 2, align: 'left' }); for (let i = 0; i < 4; i++) P(w, cx - 300, cy + 176 + i * 8, 160 - i * 30, 2, L2); }
      // a válvula acende e pulsa
      if (t > 3.4) { const a = .5 + Math.sin(t * 6) * .3; X.elipse(w, cx - 20, cy - 140, 18, 18, `rgba(255,210,80,${a})`, 4); X.brilho(w, cx - 20, cy - 140, 90, '255,200,80', .35 * a, 4, 5); for (let i = 0; i < 3; i++) if (hash(i + Q(t, 10)) > .5) X.raio(w, cx - 20, cy - 140, cx - 20 + (hash(i + Q(t, 10) * 3) - .5) * 260, cy - 60, 'rgba(255,230,140,.8)', 2, i + Q(t, 10), 14); }
      // engrenagens girando de 90 em 90 graus
      for (const [gx, gy, r, sp] of [[150, 120, 52, 1], [230, 168, 34, -1.5], [810, 110, 60, -.8], [880, 196, 30, 1.6]]) {
        const passo = Math.floor(t * Math.abs(sp) * 2) % 2; X.anelElipse(w, gx, gy, r, r, 6, L2, 4); X.elipse(w, gx, gy, r * .3, r * .3, L2, 4);
        for (let k2 = 0; k2 < 8; k2++) { const a = (k2 / 8) * 6.283 + passo * (Math.PI / 8) * Math.sign(sp); P(w, gx + Math.cos(a) * (r + 6) - 5, gy + Math.sin(a) * (r + 6) - 5, 10, 10, L2); }
      }
      // carimbo PATENTE N. 0001 e a assinatura
      if (t > 4.6) { const kk = ease((t - 4.6) / .3), s2 = 1 + (1 - kk) * .6; w.save(); w.translate(790, 330); w.scale(s2, s2); w.rotate(-.12); w.globalAlpha = kk; P(w, -94, -22, 188, 44, 'rgba(200,40,30,.15)'); X.moldura(w, -94, -22, 188, 44, '#e84a3a', 4); txt(w, 'PATENTE N. 0001', 0, -8, '#ff6a5a', { s: 2 }); w.restore(); }
      // a Bahia lá embaixo: casinhas acendendo uma por uma, da roça até Ilhéus
      P(w, 0, 420, W, 120, '#0e1a30'); for (let i = 0; i < 60; i++) { const x = i * 16, hh = 12 + hash(i + 200) * 46; P(w, x, 440 - hh, 16, hh + 100, '#0a1424'); const ac = t > 2 + (i / 60) * 4; if (hash(i + 201) > .35) P(w, x + 6, 446 - hh, 4, 4, ac ? (hash(i + Q(t, 2)) > .97 ? '#8a6a2a' : '#ffd86a') : '#1a2438'); }
      if (t > 2) { w.save(); w.globalCompositeOperation = 'lighter'; const kk = clamp((t - 2) / 4, 0, 1); for (let y = 380; y < 440; y += 4) P(w, 0, y, W * kk, 4, `rgba(255,200,90,${.05 * (y - 380) / 60})`); w.restore(); }
      X.vinheta(w, W, H, .5);
    },
    // a montagem épica: cinco cortes secos com clarão (a roça de 1974, o voo de jetpack sobre Ilhéus, a horda de robôs,
    // a Rainha do crime e o EXO-Dourado no fogo). Cada corte dura 1,5 s e o ciclo repete enquanto o narrador fala.
    ab_montagem(w, { t }) {
      tela(w); const v = Math.floor(t / 1.5) % 5, k = (t % 1.5) / 1.5, z = 1 + k * .06;
      const ator = (id, x, y, o = {}) => { try { window.Art.drawCharacter(w, id, x, y, { frame: o.frame || 0, facing: o.facing || 1, grounded: o.grounded !== false, scale: o.scale || 1, emotion: o.emotion, ...o }); } catch (e) {} };
      const tx = window.CampanhaCamadas?.kit?.pxText;
      w.save(); w.translate(480, 270); w.scale(z, z); w.translate(-480, -270);
      if (v === 0) { // 1974: o sol nascendo na roça e o moleque em cima do morro, do lado do cata-vento
        X.faixas(w, 0, 0, W, 330, ['#3a2a5a', '#6a3a6a', '#a8486a', '#e0684a', '#f2944a', '#ffc46a'], 6); X.elipse(w, 480, 300, 70, 70, '#ffe08a', 4); X.elipse(w, 480, 300, 54, 54, '#fff2c0', 4);
        for (let i = 0; i < 3; i++) { const cor = ['#4a3a5a', '#3a2e48', '#2a2238'][i]; for (let x = 0; x < W; x += 8) { const hh = 60 + i * 30 + Math.sin(x / (90 - i * 20) + i) * 24; P(w, x, 330 - hh + i * 40, 8, hh + 300, cor); } }
        P(w, 610, 250, 6, 140, '#1a1424'); for (let a = 0; a < 4; a++) { const g = a * Math.PI / 2 + Math.floor(t * 4) * Math.PI / 4; X.linha(w, 613, 250, 613 + Math.cos(g) * 50, 250 + Math.sin(g) * 50, '#1a1424', 6); }
        ator('o_edilson_moleque', 470, 430, { scale: 3, facing: 1, emotion: 'happy' }); if (tx) tx(w, '1974', 860, 60, '#fff2c0', { s: 3, sombra: '#3a1a0a' });
      } else if (v === 1) { // 1989: a noite em que Ilhéus brilhou, o Edilson voando de jetpack por cima dos prédios
        X.faixas(w, 0, 0, W, H, ['#060a1e', '#0a1028', '#0e1632', '#141c3a', '#1a2444'], 6); for (let i = 0; i < 50; i++) P(w, hash(i) * W, hash(i + 1) * 260, 2, 2, '#c8d4ff');
        for (let i = 0; i < 40; i++) { const x = i * 24, hh = 60 + hash(i + 7) * 160; P(w, x, H - hh, 24, hh, '#0c1020'); for (let y = H - hh + 8; y < H - 6; y += 14) for (let xx = x + 4; xx < x + 20; xx += 8) if (hash(xx * 3 + y) > .35) P(w, xx, y, 4, 6, '#ffd86a'); }
        w.save(); w.globalCompositeOperation = 'lighter'; X.brilho(w, 480, 520, 400, '255,200,90', .18, 8, 5); w.restore();
        const ey = 240 + Math.sin(t * 6) * 8; for (let i = 0; i < 8; i++) { const q = (t * 3 + i / 8) % 1; X.fumaca(w, 456 - q * 40, ey + 20 + q * 120, 8 + q * 20, '160,160,170', (1 - q) * .6, 4); } P(w, 452, ey + 6, 10, 18, '#ff8a2a'); P(w, 454, ey + 16, 6, 12, '#ffd24a');
        ator('o_edilson', 470, ey, { scale: 2.6, facing: 1, grounded: false, emotion: 'happy' }); if (tx) tx(w, '1989', 860, 60, '#ffe9b0', { s: 3, sombra: '#000' });
        for (let i = 0; i < 18; i++) P(w, ((i * 97 - t * 900) % 1100 + 1100) % 1100 - 70, 40 + hash(i) * 460, 60, 2, 'rgba(220,230,255,.4)');
      } else if (v === 2) { // a horda de robôs da Firma marchando, olhos vermelhos
        X.faixas(w, 0, 0, W, H, ['#1a0606', '#2a0a08', '#3e100a', '#5a180c', '#3e100a'], 6); for (let i = 0; i < 6; i++) { const x = ((i * 190 + t * 20) % 1200) - 120; X.fumaca(w, x, 140 + (i % 3) * 30, 70, '20,8,8', .6, 6); }
        X.faixas(w, 0, 420, W, 120, ['#140a0a', '#100808', '#0c0606'], 4);
        for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const x = 90 + i * 160 + r * 80, y = 440 - r * 40; ator('o_robo89', x, y, { scale: 2.2 - r * .5, facing: -1, frame: Math.floor(t * 6 + i) % 4 }); X.brilho(w, x - 6, y - 70 + r * 16, 18, '255,40,30', .45, 4, 3); }
        if (tx) tx(w, 'A FIRMA', 860, 60, '#ff6a5a', { s: 3, sombra: '#000' });
      } else if (v === 3) { // a Rainha do crime de Itabuna, no beco de neon
        X.faixas(w, 0, 0, W, H, ['#14061a', '#1e0a26', '#2a0e34', '#1e0a26'], 6); for (let x = 0; x < W; x += 140) { P(w, x, 0, 100, 440, '#1a0a20'); for (let y = 30; y < 400; y += 50) P(w, x + 20, y, 20, 26, hash(x + y) > .5 ? '#ff4aa0' : '#3a1a40'); }
        P(w, 140, 120, 200, 40, '#2a0a2a'); P(w, 146, 126, 188, 28, Math.sin(t * 9) > -.6 ? '#ff4aa0' : '#5a1a4a'); if (tx) tx(w, 'BAR DA RAINHA', 240, 132, '#fff0fa', { s: 2 });
        X.faixas(w, 0, 440, W, 100, ['#1a0a20', '#14081a', '#0e0614'], 4); w.save(); w.globalCompositeOperation = 'lighter'; for (let y = 444; y < H; y += 4) P(w, 160 + Math.sin(y * .4 + t * 3) * 6, y, 160, 2, `rgba(255,74,160,${.12 * (1 - (y - 444) / 96)})`); w.restore();
        ator('o_paulinha', 520, 470, { scale: 3, facing: -1, emotion: 'taunted' }); if (tx) tx(w, 'A RAINHA', 860, 60, '#ff8ac8', { s: 3, sombra: '#000' });
      } else { // o EXO-Dourado no meio do fogo
        X.faixas(w, 0, 0, W, H, ['#1e0604', '#36100a', '#5a1a0c', '#8a2a10', '#5a1a0c'], 6);
        for (let i = 0; i < 40; i++) { const x = i * 24 + hash(i) * 8, h = 80 + Math.abs(Math.sin(t * 7 + i)) * 120; P(w, x, 470 - h, 14, h, '#c8341a'); P(w, x + 3, 470 - h * .7, 8, h * .7, '#ff7a2a'); P(w, x + 5, 470 - h * .4, 4, h * .4, '#ffd24a'); }
        ator('o_b_exo', 480, 480, { scale: 3, facing: -1, frame: Math.floor(t * 4) % 4, attack: Math.sin(t * 3) > .5 ? 1 : 0 }); X.brilho(w, 480, 300, 60, '255,210,80', .4, 4, 4);
        if (tx) tx(w, 'O SOCIO', 860, 60, '#ffd24a', { s: 3, sombra: '#000' });
        for (let i = 0; i < 40; i++) { const q = (hash(i) + t * .3) % 1; P(w, hash(i + 5) * W, H - q * H, 2, 2, `rgba(255,180,60,${1 - q})`); }
      }
      w.restore();
      // linhas de velocidade nas bordas e o clarão do corte
      for (let i = 0; i < 24; i++) { const a = hash(i) * 6.283, r0 = 380 + hash(i + 1) * 80; X.linha(w, 480 + Math.cos(a) * r0, 270 + Math.sin(a) * r0 * .6, 480 + Math.cos(a) * (r0 + 160), 270 + Math.sin(a) * (r0 + 160) * .6, 'rgba(255,255,255,.18)', 2); }
      if (k < .08) P(w, 0, 0, W, H, `rgba(255,250,235,${(1 - k / .08) * .9})`);
      X.vinheta(w, W, H, .55);
    },
    // o gancho: uma cela, a lâmpada piscando, o desenho do motor riscado na parede e os risquinhos dos anos
    ab_cela(w, { t }) {
      tela(w);
      const on = !(hash(Q(t, 9)) > .82), luz = on ? 1 : .25;
      parede(w, 0, 0, W, 440, '#22242a', '#2c2e34', '#18191e', 31);
      for (let y = 0; y < 440; y += 44) { P(w, 0, y, W, 2, '#141518'); for (let x = (y / 44 % 2) * 60; x < W; x += 120) P(w, x, y, 2, 44, '#141518'); }
      // os risquinhos: grupos de 5, um mundo deles
      for (let g = 0; g < 46; g++) { const gx = 60 + (g % 10) * 52, gy = 60 + Math.floor(g / 10) * 34; for (let k = 0; k < 4; k++) P(w, gx + k * 8, gy, 2, 22, '#8a8a84'); X.linha(w, gx - 4, gy + 18, gx + 30, gy + 4, '#8a8a84', 2); }
      // o motor riscado de giz, do mesmo jeito da planta (quem viu, reconhece)
      const gz = '#e0e0d4', mx = 690, my = 230, d = ease((t - .6) / 4);
      const tr = [[mx - 140, my - 50, mx + 140, my - 50], [mx + 140, my - 50, mx + 140, my + 60], [mx + 140, my + 60, mx - 140, my + 60], [mx - 140, my + 60, mx - 140, my - 50], [mx - 50, my - 50, mx - 50, my - 100], [mx - 50, my - 100, mx + 20, my - 100], [mx + 20, my - 100, mx + 20, my - 50], [mx - 180, my - 10, mx - 140, my - 10], [mx - 214, my - 54, mx - 180, my - 10], [mx - 146, my - 54, mx - 180, my - 10]];
      tr.forEach(([a, b, c2, e2], i) => { const q = clamp(d * tr.length - i, 0, 1); if (q > 0) X.linha(w, a, b, a + (c2 - a) * q, b + (e2 - b) * q, gz, 4); });
      if (d > .7) { for (let i = 0; i < 7; i++) P(w, mx + 40 + i * 12, my - 30, 4, 74, gz); }
      if (d >= 1) { X.anelElipse(w, mx - 15, my - 120, 18, 18, 4, gz, 4); txt(w, 'E-1', mx - 60, my + 76, gz, { s: 3 }); txt(w, 'LUCIANA', mx + 70, my + 80, gz, { s: 2 }); }
      // a mão que risca (só a mão, a manga e o giz)
      const hx = mx - 140 + Math.min(1, d) * 230 + Math.sin(t * 8) * 3, hy = my + 60 - Math.min(1, d) * 10;
      w.save(); w.translate(hx, hy); w.scale(2, 2); w.translate(-hx, -hy);
      P(w, hx, hy, 14, 10, '#8a5a3e'); P(w, hx - 2, hy + 2, 4, 6, '#6a4430'); P(w, hx + 12, hy - 4, 4, 6, '#e8e8e0'); for (let i = 0; i < 14; i++) { P(w, hx + 8 + i * 5, hy + 6 + i * 7, 16, 12, i % 3 ? '#3a3e48' : '#343842'); P(w, hx + 8 + i * 5, hy + 6 + i * 7, 16, 2, '#4a4e58'); if (i % 4 === 1) P(w, hx + 12 + i * 5, hy + 10 + i * 7, 6, 2, '#2a2e36'); }
      if (Q(t, 6) % 3 === 0) P(w, hx + 14, hy - 6 + (Q(t, 6) % 2) * 4, 2, 2, '#e8e8e0');
      w.restore();
      // a grade na frente (barras com rebite e ferrugem) e o chão de concreto
      X.faixas(w, 0, 440, W, 100, ['#1a1a1e', '#18181c', '#151518', '#121215'], 4); for (let i = 0; i < 40; i++) P(w, hash(i + 70) * W, 446 + hash(i + 71) * 90, 8 + hash(i) * 14, 2, '#24242a');
      for (let x = 20; x < 360; x += 56) { P(w, x, 0, 12, H, '#2e3036'); P(w, x, 0, 4, H, '#4a4c54'); P(w, x + 10, 0, 2, H, '#1a1a1e'); for (let y = 30; y < H; y += 90) { P(w, x - 2, y, 16, 6, '#3a3c42'); P(w, x + 2, y + 6, 6, 4, '#5a3a26'); } }
      P(w, 0, 120, 360, 10, '#2e3036'); P(w, 0, 120, 360, 2, '#4a4c54'); P(w, 0, 400, 360, 10, '#2e3036');
      // a lâmpada pendurada, balançando de leve e piscando
      const sw = Math.round(Math.sin(t * 1.3) * 3) * 2, lx = 560 + sw; P(w, lx - 1, 0, 2, 70, '#14141a'); P(w, lx - 8, 70, 16, 8, '#3a3a40'); X.elipse(w, lx, 86, 10, 10, on ? '#fff2b0' : '#5a5440', 2);
      w.save(); w.globalCompositeOperation = 'lighter'; for (let y = 96; y < 440; y += 4) { const k = (y - 96) / 344, half = 20 + k * 200; P(w, lx - half, y, half * 2, 4, `rgba(255,220,140,${.05 * luz * (1 - k * .5)})`); } w.restore();
      w.save(); w.globalCompositeOperation = 'multiply'; P(w, 0, 0, W, H, on ? 'rgba(215,205,215,1)' : 'rgba(120,120,140,1)'); w.restore();
      for (let i = 0; i < 12; i++) { const q = (t * .04 + hash(i)) % 1; P(w, lx - 80 + hash(i + 2) * 160, 100 + q * 320, 2, 2, `rgba(255,230,180,${.4 * luz})`); }
      X.vinheta(w, W, H, .7);
    }
  };

  // o título: DA ROÇA ORIGENS, escrito em pixel, com a faísca correndo pelas letras
  const efeitos = {
    titulo_origens(c, e, t, { win }) {
      const f = win(Number(e.dur) || 7); if (!f.on) return; const k = t - f.t0, a = Math.min(1, k / .3, (f.t0 + f.d - t) / .8);
      c.save(); c.globalAlpha = a; P(c, 0, 0, W, H, '#06060a');
      // raios atrás das letras e as estrelas subindo
      for (let i = 0; i < 70; i++) { const x = hash(i) * W, y = (hash(i + 1) * H - k * 30 + H) % H; P(c, x, y, 2, 2, i % 4 ? '#3a3a5a' : '#e8c24c'); }
      if (k > .5) for (let i = 0; i < 3; i++) if (hash(i + Q(k, 8)) > .55) { const x = 200 + hash(i * 5 + Q(k, 8)) * 560; X.raio(c, x, 0, x + (hash(i + 9) - .5) * 160, 230, 'rgba(160,230,255,.8)', 4, i + Q(k, 8), 20); }
      X.brilho(c, 480, 230, 300, '255,200,90', .12 + (k > 1.6 ? .08 : 0), 8, 5);
      txt(c, 'DA ROCA', W / 2, 140, '#c8b898', { s: 4, sombra: '#1a0e06' });
      // ORIGENS: cada letra cai do alto e bate com clarão (0,18 s entre elas)
      const T = 'ORIGENS', lw = 52, x0 = W / 2 - (T.length - 1) * lw / 2;
      for (let i = 0; i < T.length; i++) { const t0 = .4 + i * .18, q = clamp((k - t0) / .16, 0, 1); if (q <= 0) continue; const y = 200 - (1 - q) * 120, sc = 9 + (1 - q) * 6;
        c.save(); c.globalAlpha = a * q; txt(c, T[i], x0 + i * lw, y, '#ffe9b0', { s: Math.round(sc), sombra: '#5a2a0a' }); c.restore();
        if (k - t0 > .16 && k - t0 < .3) { for (let s2 = 0; s2 < 8; s2++) { const an = s2 / 8 * 6.283; P(c, x0 + i * lw + Math.cos(an) * 40, 236 + Math.sin(an) * 30, 4, 4, '#fff6c8'); } } }
      // brilhinhos piscando em cima das letras
      if (k > 1.8) for (let i = 0; i < T.length; i++) if (Math.sin(k * 5 + i * 1.9) > .85) { const sx = x0 + i * lw + 14, sy = 206; P(c, sx, sy - 6, 2, 14, '#fff6c8'); P(c, sx - 6, sy, 14, 2, '#fff6c8'); }
      const kl = k - (.4 + T.length * .18); if (kl > 0 && kl < .25) P(c, 0, 0, W, H, `rgba(255,250,230,${(1 - kl / .25) * .7})`);
      if (k > 2.4) { const S2 = 'A ASCENSAO DO MAIOR INVENTOR DA BAHIA', n = Math.ceil(S2.length * clamp((k - 2.4) / 1.4, 0, 1)); txt(c, S2.slice(0, n), W / 2, 318, '#e8c24c', { s: 2, sombra: '#000' }); }
      if (k > 4) { c.globalAlpha = a * clamp(k - 4, 0, 1); txt(c, 'ROCA DE CACAU · SUL DA BAHIA · 1974', W / 2, 356, '#a8a8b8'); }
      c.restore();
    }
  };

  try { RT.estender({ fundos, efeitos, nomes: { narrador: '' } }); } catch (e) { console.warn('[origens] abertura', e.message); return; }

  const f = (quem, texto, emocao) => ({ quem, texto, ...(emocao ? { emocao } : {}) }), tela0 = { de: { x: 480, y: 270, zoom: 1 }, tempo: 1 };
  const cenas = [
    { titulo: 'HOJE · A ROCA', fundo: 'ab_quarto', cenario: 0, camera: { de: { x: 480, y: 270, zoom: 1 }, para: { x: 560, y: 260, zoom: 1.12 }, tempo: 14 }, trilha: 'saudade', duracao: 7,
      atores: [{ quem: 'daroca', x: 560, y: 470, olhando: 1, escala: 1.6 }], efeitos: [{ tipo: 'entrada', t: 0, dur: 1.2 }, { tipo: 'vinheta', forca: .35 }], sons: [{ som: 'misterio', t: .4 }],
      falas: [f('narrador', 'Todo mundo na roça conhece a história do Seu Edilson.'),
        f('narrador', 'Eletricista de poste. Mão calejada, cheiro de fio queimado, e um capacete amarelo que nunca tirava nem pra almoçar.'),
        f('daroca', 'Meu pai subia em poste até com chuva. Minha mãe diz que ele consertava o rádio da vizinha com chiclete e reza.', 'happy'),
        f('daroca', '...Eu nem lembro da cara dele direito. Só dessa foto.', 'sad')] },
    { titulo: 'O QUE CONTARAM', fundo: 'ab_poste', cenario: 0, camera: { de: { x: 480, y: 270, zoom: 1 }, para: { x: 500, y: 250, zoom: 1.15 }, tempo: 10 }, trilha: 'saudade', duracao: 9, atores: [],
      efeitos: [{ tipo: 'tremer', forca: 6, t: 4.2, dur: .6 }, { tipo: 'vinheta', forca: .35 }], sons: [{ som: 'trovao', t: .5 }, { som: 'sobrecarga', t: 3.2 }, { som: 'impacto', t: 4.2 }],
      falas: [f('narrador', 'Um dia de temporal. Um poste. Um estouro.'), f('narrador', 'Acidente de trabalho, disseram. Caixão fechado. O menino nem tinha nascido.'), f('narrador', 'Fim da história. Foi isso que contaram pro Da Roça.')] },
    { titulo: '', fundo: 'ab_queima', cenario: 0, camera: { de: { x: 480, y: 270, zoom: 1 }, para: { x: 480, y: 270, zoom: 1.25 }, tempo: 8 }, trilha: 'saudade', duracao: 7, atores: [], efeitos: [{ tipo: 'vinheta', forca: .4 }], sons: [{ som: 'whoosh', t: 1.4 }],
      falas: [f('narrador', 'Pelo menos... foi isso que contaram.'), f('narrador', 'Mas essa não é a história de um eletricista.')] },
    { titulo: '', fundo: 'ab_planta', cenario: 0, camera: { de: { x: 480, y: 250, zoom: 1.12 }, para: { x: 480, y: 270, zoom: 1 }, tempo: 9 }, trilha: 'conquista', duracao: 8, atores: [], efeitos: [], sons: [{ som: 'plim', t: 3.4 }, { som: 'impacto', t: 4.6 }],
      falas: [f('narrador', 'É a história de um moleque de uma roça de cacau, que olhou pra uma casca seca e viu luz.'),
        f('narrador', 'Que fez a Bahia inteira acender. E que arrumou os inimigos mais perigosos que um homem pode ter.'),
        f('narrador', 'Essa é a ascensão do maior inventor da Bahia.')] },
    { titulo: '', fundo: 'ab_montagem', cenario: 0, camera: tela0, trilha: 'conquista', duracao: 7.5, atores: [], efeitos: [{ tipo: 'barras' }, { tipo: 'zoom_soco', t: 0, forca: .1 }, { tipo: 'zoom_soco', t: 1.5, forca: .1 }, { tipo: 'zoom_soco', t: 3, forca: .1 }, { tipo: 'zoom_soco', t: 4.5, forca: .1 }, { tipo: 'zoom_soco', t: 6, forca: .1 }],
      sons: [{ som: 'impacto', t: 0 }, { som: 'whoosh', t: 1.5 }, { som: 'impacto', t: 3 }, { som: 'whoosh', t: 4.5 }, { som: 'impacto', t: 6 }],
      falas: [f('narrador', 'Uma roça. Um motor. Um sócio. Uma rainha do crime.'), f('narrador', 'E uma guerra de robôs que Ilhéus nunca viu chegar.')] },
    { titulo: '', fundo: 'ab_cela', cenario: 0, camera: { de: { x: 480, y: 270, zoom: 1 }, para: { x: 560, y: 260, zoom: 1.2 }, tempo: 9 }, trilha: 'tensao', duracao: 7, atores: [], efeitos: [{ tipo: 'entrada', t: 0, dur: .8 }], sons: [{ som: 'misterio', t: .3 }],
      falas: [f('narrador', 'E toda história que termina com caixão fechado...'), f('narrador', '...um dia merece ser aberta de novo.')] },
    { titulo: '', fundo: 'preto', cenario: 0, camera: tela0, trilha: 'conquista', duracao: 7, atores: [], efeitos: [{ tipo: 'titulo_origens', t: 0, dur: 7 }, ...[0, 1, 2, 3, 4, 5, 6].map((i) => ({ tipo: 'tremer', forca: 5, t: .56 + i * .18, dur: .2 })), { tipo: 'tremer', forca: 12, t: 1.66, dur: .6 }], sons: [{ som: 'impacto', t: .56 }, { som: 'impacto', t: .92 }, { som: 'impacto', t: 1.28 }, { som: 'trovao', t: 1.66 }, { som: 'fanfarra', t: 1.9 }], falas: [] }
  ];
  try { RT.register({ id: 'o_x_abertura', titulo: 'Quem foi o Seu Edilson', balao: true, trilha: 'saudade', cenas }, 'origens/o_x_abertura'); } catch (e) { console.warn('[origens] abertura', e.message); }
  window.OrigensAbertura = Object.freeze({ id: 'o_x_abertura' });
})();
