/* Golpes dos chefes da campanha 1: a arte própria de cada um nos tiros e nas colunas.
   - Só desenho. Dano, tempos e áreas de acerto continuam no game.js e no golpes.js.
   - Cada desenho ocupa exatamente a área que machuca: o raio do tiro ou a caixa da coluna.
     Rastro e poeira ficam fora dela, fracos e transparentes, para não parecerem perigo.
   - Tiros:
     - tijolo baiano: Freddy;
     - bala de plasma dourado: Reeis;
     - bolinha de papel confiscada, com carimbo vermelho: Kaique;
     - lanche (coxinha, pizza, hambúrguer): Igor;
     - tapa voador: Arthur.
   - Colunas:
     - punho de concreto saindo do chão: Freddy;
     - torre de barras de ouro com coroa: Reeis;
     - gêiser de esgoto saindo do bueiro: Menezes;
     - lápis gigante caindo do céu: Marco;
     - coluna de fumaça: Dedé;
     - punho de batata, cascata de catarro e mão do titã: Nikolas.
   - Antes da coluna, a área inteira pisca fraquinho. Cada chefe tem o seu sinal:
     - tampa de bueiro tremendo;
     - sombra do lápis;
     - coroa marcada no chão;
     - chão de concreto estufando.
   - Punhos (Freddy e Nikolas): punho em cima mais largo que o braço, nas duas caixas do Golpes.PUNHO.
   - Corpo: efeitos animados no próprio chefe durante a carga, o disparo e o avanço (EFEITO, mais abaixo).
   Ganchos:
   - boss-fx.js: update chama atualiza; drawBack/drawFront chamam corpo ('atras' e 'frente');
   - golpes.js: desenharPerigo;
   - campaign-vfx.js: drawProjectile;
   - boss-fx.js: drawShotTrails;
   - game.js: executeBossAttack marca `dono` e `golpe`. */
(() => {
  'use strict';
  if (window.GolpesChefes) return;
  let ctx = null;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const hsh = (n) => { const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
  const Q = (t, fps = 12) => Math.floor(t * fps);
  const sai = (k) => 1 - Math.pow(1 - clamp(k, 0, 1), 3);
  const leve = () => !!window.Graphics?.isLite?.();
  function px(x, y, w, h, cor) { ctx.fillStyle = cor; ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); }
  // disco em fileiras de 2 px (o mesmo raio que acerta)
  function disco(x, y, r, cor) { for (let yy = -r; yy < r; yy += 2) { const m = yy + 1, w = Math.sqrt(Math.max(0, r * r - m * m)); px(x - w, y + yy, w * 2, 2, cor); } }
  function bolha(x, y, r, cor, borda) {
    if (borda) for (let yy = -r - 2; yy <= r + 2; yy += 3) { const w = Math.sqrt(Math.max(0, (r + 2) * (r + 2) - yy * yy)); px(x - w, y + yy, w * 2, 3, borda); }
    for (let yy = -r; yy <= r; yy += 3) { const w = Math.sqrt(Math.max(0, r * r - yy * yy)); px(x - w, y + yy, w * 2, 3, cor); }
  }
  // polígono cheio (pontos inteiros), usado nos lanches e no papel amassado
  function poli(pts, cor) { ctx.fillStyle = cor; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(Math.round(p[0]), Math.round(p[1])) : ctx.moveTo(Math.round(p[0]), Math.round(p[1]))); ctx.closePath(); ctx.fill(); }
  const escala = (pts, k, dx = 0, dy = 0) => pts.map((p) => [p[0] * k + dx, p[1] * k + dy]);

  const P = {
    concreto: ['#2e2824', '#5e544c', '#948a7e', '#bdb2a4', '#e2d8ca'], tijolo: ['#3a1a10', '#8e3a1c', '#c4562e', '#e2865a', '#5a2210'],
    poeira: ['#7a6448', '#b09a78', '#dcc8a4'], ouro: ['#4a2e06', '#8a6210', '#c8961e', '#f2c94c', '#fff6c0'],
    esgoto: ['#141a0c', '#2a3414', '#3e4a22', '#6a7a36', '#a8b878', '#dfe8c0'], ferro: ['#1e1e22', '#3a3a40', '#62626c', '#8a8a96'],
    tinta: ['#140a22', '#2e1848', '#5a2f7a', '#9d6ec7', '#e6c6f5'], fumaca: ['#2c3236', '#4a5256', '#7d8a8c', '#b8c3c0', '#eef3ec'],
    catarro: ['#101806', '#22320c', '#3e5a14', '#69922a', '#a2c946', '#d8ee8c', '#f6ffd6'], batata: ['#3a2410', '#6a4420', '#9a6a34', '#c8995a', '#e8c890'],
    pele: ['#4a2a1a', '#a8684a', '#d8946a', '#f0b88c', '#ffdcbc'], aura: ['#3a2a6a', '#7a5ac8', '#cbb7ff', '#f0e8ff']
  };

  // ======================================================================
  // TIROS (o desenho cabe no raio do Golpes.TIRO do tipo; nada muda no acerto)
  // ======================================================================
  function giro45(t, s, fps = 10) { if (s.semente == null) s.semente = Math.floor(Math.random() * 8); return ((Q(t, fps) + s.semente) % 8) * Math.PI / 4 * (Math.sign(s.vx || 1)); }
  const TIROS = {
    freddy: {
      enemyBullet(s, t) { // tijolo baiano arrancado da parede da favela (r 8)
        const ang = Math.atan2(s.vy || 0, s.vx || 1);
        ctx.save(); ctx.rotate(ang); for (let i = 1; i <= 3; i++) { ctx.globalAlpha = .34 - i * .08; bolha(-7 - i * 7, Math.sin(t * 9 + i) * 2, 4 - i, P.poeira[1]); } ctx.restore();
        ctx.rotate(giro45(t, s)); const T = P.tijolo;
        px(-7, -4, 14, 8, T[0]); px(-6, -3, 12, 6, T[2]); px(-6, -3, 12, 1, T[3]); px(-6, 2, 12, 1, T[1]);
        for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) px(-5 + i * 3, -2 + j * 2, 2, 1, T[4]);
        px(-7, -4, 3, 2, '#b8b0a0'); px(4, 2, 3, 2, '#b8b0a0'); px(-1, -4, 2, 1, '#d8d0c0');
      }
    },
    reeisBoss: {
      enemyBullet(s, t) { // bola de plasma dourado do rei (o brilho de fora é o raio 8 que acerta)
        const ang = Math.atan2(s.vy || 0, s.vx || 1), f = Q(t, 14), O = P.ouro; ctx.rotate(ang);
        for (let i = 1; i <= 5; i++) { ctx.globalAlpha = .5 - i * .08; px(-6 - i * 5, -2 + (i % 2), 6, 3, i < 3 ? O[3] : O[2]); if ((f + i) % 3 === 0) px(-8 - i * 5, -5 + ((i * 5) % 9), 2, 2, O[4]); }
        ctx.globalAlpha = .45; disco(0, 0, 8, '#e8a628'); ctx.globalAlpha = 1;
        disco(0, 0, 6, O[3]); disco(1, -1, 4, O[4]); px(0, -2, 2, 2, '#ffffff');
        const g = f % 4; px(-1, -8 + (g % 2), 2, 3, O[4]); px(-1, 5 - (g % 2), 2, 3, O[4]); px(5 - (g % 2), -1, 3, 2, O[4]); // brilho de quatro pontas girando
        px(-4, -2, 1, 1, O[1]); px(-3, -3, 1, 1, O[1]); px(-2, -2, 1, 1, O[1]); px(-4, -1, 3, 1, O[1]); // coroinha
      }
    },
    kaique: {
      enemyBullet(s, t) { // bolinha de papel confiscada, devolvida pela metralhadora de brinquedo (r 8)
        const ang = Math.atan2(s.vy || 0, s.vx || 1);
        ctx.save(); ctx.rotate(ang); ctx.globalAlpha = .5; px(-17, -4, 6, 1, '#f0e8e0'); px(-20, 0, 8, 1, '#f0e8e0'); px(-15, 4, 4, 1, '#f0e8e0'); ctx.restore();
        ctx.rotate(Q(t, 12) * Math.PI / 3 * Math.sign(s.vx || 1));
        const bola = [[-7, -3], [-4, -7], [2, -7], [6, -4], [7, 2], [4, 6], [-2, 7], [-6, 4]];
        poli(bola, '#5a3440'); poli(escala(bola, .78), '#f4efe2'); poli(escala(bola, .5, 1.5, 1.5), '#d8cfbe');
        px(-5, -2, 9, 1, '#8ab0d8'); px(-4, 1, 8, 1, '#8ab0d8'); px(-3, 4, 5, 1, '#8ab0d8'); // pauta do caderno
        px(-2, -5, 1, 4, '#c8bca8'); px(2, -1, 3, 1, '#c8bca8');
        px(-5, -5, 1, 1, '#e0303a'); px(-4, -4, 1, 1, '#e0303a'); px(-3, -3, 1, 1, '#e0303a'); px(-3, -5, 1, 1, '#e0303a'); px(-5, -3, 1, 1, '#e0303a'); // X de confiscado
        px(1, 2, 4, 3, '#e0303a'); px(2, 3, 2, 1, '#ffb0b0');
      }
    },
    igor: {
      doodle(s, t) { // lanche confiscado voando da barriga (r 20)
        const ang = Math.atan2(s.vy || 0, s.vx || 1), v = (s.variant ?? 0) % 3;
        ctx.save(); ctx.rotate(ang); for (let i = 0; i < 3; i++) { ctx.globalAlpha = .4 - i * .1; px(-22 - i * 6, (i - 1) * 6, 3, 3, i % 2 ? '#e8a040' : '#fff0b0'); } ctx.restore();
        if (v === 0) { // coxinha (gota), balançando
          ctx.rotate(Math.sin(Q(t, 8) * .9) * .35);
          for (let y = -19; y <= 19; y += 2) { const w = y >= -4 ? Math.sqrt(Math.max(0, 196 - (y - 5) * (y - 5))) : 2 + (y + 19) / 15 * 10; px(-w - 1, y, w * 2 + 2, 2, '#5a2e14'); }
          for (let y = -17; y <= 17; y += 2) { const w = y >= -4 ? Math.sqrt(Math.max(0, 144 - (y - 5) * (y - 5))) : 1 + (y + 17) / 13 * 9; px(-w, y, w * 2, 2, y > 8 ? '#a8501a' : '#c8641e'); }
          for (let i = 0; i < 9; i++) px(-9 + hsh(i) * 16, -2 + hsh(i + 9) * 14, 2, 1, '#e8a040');
          px(-7, -2, 3, 8, '#f0b060'); px(-2, -14, 2, 4, '#f0b060'); px(-1, -19, 2, 2, '#8a4a18');
        } else if (v === 1) { // fatia de pizza girando
          ctx.rotate(Q(t, 10) * Math.PI / 4 * Math.sign(s.vx || 1));
          poli([[18, 0], [-14, -13], [-14, 13]], '#5a2e14'); poli([[14, 0], [-11, -10], [-11, 10]], '#f2c94c');
          px(-14, -13, 5, 26, '#a85a24'); px(-13, -11, 2, 22, '#e8a040');
          for (const [x, y] of [[-4, -4], [2, 3], [-6, 5], [7, 0]]) { px(x - 2, y - 2, 5, 4, '#c83a2a'); px(x - 1, y - 2, 2, 1, '#f07a5a'); }
          px(3, -4, 2, 1, '#5a9a3a'); px(-2, 7, 2, 1, '#5a9a3a'); px(9, 1, 1, 3, '#fff0b0');
        } else { // hambúrguer quicando
          ctx.rotate(Math.sin(Q(t, 8) * 1.1) * .25);
          for (let y = -13; y < -3; y += 2) { const w = Math.sqrt(Math.max(0, 196 - (y + 3) * (y + 3) * 1.9)); px(-w - 1, y, w * 2 + 2, 2, '#5a2e14'); px(-w, y + (y === -13 ? 1 : 0), w * 2, 2, '#d8903a'); }
          px(-15, -4, 30, 17, '#5a2e14');
          px(-14, -4, 28, 2, '#6ab83a'); for (let x = -14; x < 14; x += 4) px(x, -2, 3, 1, '#4a9a2a');
          px(-14, -1, 28, 2, '#f2c94c'); px(-6, 1, 4, 2, '#f2c94c');
          px(-14, 1, 28, 5, '#6a3418'); px(-13, 2, 26, 1, '#8a4a28');
          px(-13, 6, 26, 6, '#c8803a'); px(-13, 6, 26, 1, '#e8a860');
          for (const [x, y] of [[-6, -10], [0, -12], [5, -9], [-1, -7], [8, -6]]) px(x, y, 2, 1, '#fff0c0');
        }
      }
    },
    arthur: {
      confetti(s, t) { // tapa voador: a mão aberta empurrando o ar (r 8)
        const ang = Math.atan2(s.vy || 0, s.vx || 1), volta = s.returnAt != null;
        ctx.rotate(ang);
        for (let k = 0; k < 2; k++) { ctx.globalAlpha = .55 - k * .2; for (let y = -8; y <= 8; y += 2) px(-11 - k * 6 + Math.pow(Math.abs(y) / 8, 2) * 4, y, 2, 2, '#e8f4ff'); }
        ctx.globalAlpha = .6; px(-20, -3, 6, 1, '#ffffff'); px(-22, 3, 7, 1, '#ffffff'); ctx.globalAlpha = 1;
        if (volta) ctx.rotate(Q(t, 12) * Math.PI / 2);
        const K = '#5a3a2a', S = '#f2c8a2', D = '#d8a07c', L = '#ffe4c8';
        px(-6, -5, 8, 11, K); px(-5, -4, 6, 9, S); px(-5, -4, 2, 9, L); px(0, 2, 2, 3, D); // palma
        for (const [y, c] of [[-5, 5], [-2, 6], [1, 6], [4, 4]]) { px(2, y, c, 2, K); px(2, y, c - 1, 1, S); } // dedos
        px(-3, -8, 3, 3, K); px(-2, -7, 2, 2, S); // dedão
        px(-1, -1, 2, 2, '#e89a8a'); // vermelhinho do tapa
      }
    }
  };
  function tiro(c, s, t = 0) {
    if (!c || !s || s.delay > 0 || !s.dono) return false;
    const f = TIROS[s.dono]?.[s.type]; if (!f) return false;
    ctx = c; c.save(); c.imageSmoothingEnabled = false; c.translate(Math.round(s.x), Math.round(s.y));
    try { f(s, t); } finally { c.restore(); }
    return true;
  }
  const cuida = (s) => !!(s && s.dono && TIROS[s.dono]?.[s.type]);

  // ======================================================================
  // COLUNAS [x-r, x+r] x [chão-altura, chão] (phasePillar)
  // ======================================================================
  function pedraFaixa(x0, y, w, h, pal, seed, borda = 2) { // faixa de concreto com borda quebrada
    const a = Math.round(hsh(seed) * borda), b = Math.round(hsh(seed + 3) * borda);
    px(x0 + a, y, w - a - b, h, pal[2]); px(x0 + a, y, 3, h, pal[3]); px(x0 + w - b - 5, y, 5, h, pal[1]);
    if (hsh(seed + 7) > .72) px(x0 + 6 + hsh(seed + 1) * (w - 16), y, 4 + hsh(seed + 2) * 6, 2, pal[0]);
    if (hsh(seed + 11) > .8) { const bx = x0 + 8 + hsh(seed + 5) * (w - 26); px(bx, y, 12, h, P.tijolo[2]); px(bx, y, 12, 1, P.tijolo[3]); px(bx + 2, y + 1, 2, 1, P.tijolo[4]); px(bx + 7, y + 1, 2, 1, P.tijolo[4]); }
  }
  // punho fechado visto de frente: quatro dedos dobrados com os nós no alto, dedão atravessado com unha
  // punho fechado visto de frente: quatro dedos dobrados com os nós no alto, dedão atravessado com unha.
  // Cantos arredondados e a base afinando até o pulso (pw = largura do braço), para não parecer um bloco.
  function punhoFechado(x0, topo, w, punho, C, pw) {
    pw = pw || w * .8; const fw = (w - 4) / 4, dobra = punho * .6, base = topo + punho, px0 = x0 + (w - pw) / 2;
    for (let i = 0; i < 4; i++) { const fx = x0 + 2 + i * fw, ti = topo + (i === 0 || i === 3 ? 3 : 0); px(fx + 2, ti, fw - 4, 2, C[0]); px(fx, ti + 2, fw, 5, C[0]); } // nós dos dedos (borda ondulada)
    px(x0, topo + 7, w, punho - 19, C[0]);
    for (let k = 0; k < 4; k++) { const y = base - 12 + k * 3, a = ((w - pw) / 2) * (k + 1) / 4; px(x0 + a, y, w - a * 2, 3, C[0]); }
    for (let i = 0; i < 4; i++) {
      const fx = x0 + 2 + i * fw, borda = i === 0 || i === 3 ? 3 : 0;
      px(fx + 1, topo + 2 + borda, fw - 2, dobra - borda, C[2]); px(fx + 2, topo + 3 + borda, fw - 5, 4, C[3]); px(fx + 4, topo + 3 + borda, fw * .35, 2, C[4]); px(fx + 2, topo + 7 + borda, 3, dobra - 12, C[3]);
      px(fx + fw - 5, topo + 7, 3, dobra - 7, C[1]); px(fx + 3, topo + dobra * .45, fw - 7, 2, C[1]);
      if (i) px(fx - 1, topo + 3, 2, dobra - 1, C[0]);
    }
    px(x0 + 2, topo + dobra, w - 4, punho - dobra - 14, C[2]); px(x0 + w - 12, topo + dobra, 10, punho - dobra - 14, C[1]);
    for (let k = 0; k < 4; k++) { const y = base - 12 + k * 3, a = ((w - pw) / 2) * (k + 1) / 4 + 1; px(x0 + a, y, w - a * 2, 3, k > 2 ? C[1] : C[2]); }
    const ty = topo + dobra - 9, tw = w * .62;
    px(x0 + 1, ty - 1, tw + 2, 17, C[0]); px(x0 + 2, ty, tw, 15, C[3]); px(x0 + 2, ty, tw, 3, C[4]); px(x0 + 2, ty + 12, tw, 3, C[1]);
    px(x0 + tw - 9, ty + 3, 8, 8, C[0]); px(x0 + tw - 8, ty + 4, 6, 6, C[4]); px(x0 + tw - 7, ty + 5, 2, 2, '#ffffff');
    px(px0, base - 2, pw, 2, C[1]); // pulso
  }
  // jato com contorno vivo (nunca um retângulo): pé alargado, cintura que ondula, beirada irregular e ponta arredondada.
  // meia = meia largura média (a área do golpe continua a mesma no golpes.js); cores: sombra, corpo, luz, brilho.
  // o.cai: o jato vem de cima (a fonte é o topo e a ponta fica embaixo)
  function jato(cx, base, topo, meia, t, seed, cores, o = {}) {
    const alt = base - topo; if (alt <= 2 || meia <= 1) return;
    const passo = 3, cai = !!o.cai, f = Q(t, 12);
    for (let y = 0; y < alt; y += passo) {
      const u = y / alt; let p = 1;
      if (u < .12) p = 1 + (.12 - u) / .12 * .28; // pé (ou fonte) alargado
      p *= .9 + .1 * Math.sin(u * 9 + t * 7 + seed);
      if (u > .8) { const q = (u - .8) / .2; p *= Math.sqrt(Math.max(0, 1 - q * q)); } // ponta arredondada
      const w = Math.max(1.5, meia * p + (hsh(seed + y * .7 + f) - .5) * 3), yy = cai ? topo + y : base - y - passo, dx = Math.sin(u * 5 + t * 5 + seed) * 2 * u;
      px(cx + dx - w, yy, w * 2, passo, cores[0]);
      if (w > 3) px(cx + dx - w + 2, yy, w * 2 - 4, passo, cores[1]);
      px(cx + dx - w * .55, yy, w * .9, passo, cores[2]);
      px(cx + dx - w * .38, yy, Math.max(1, w * .22), passo, cores[3]);
    }
  }
  function aro(cx, chao, rw, escuro, claro) { // aro oval no chão (bueiro, poça)
    for (let yy = 0; yy < 6; yy += 2) { const ww = rw * Math.sqrt(1 - Math.pow((yy - 2.5) / 3.5, 2)); px(cx - ww, chao - 6 + yy, ww * 2, 2, escuro); }
    px(cx - rw * .8, chao - 5, rw * 1.6, 1, claro);
  }
  const PILAR = {
    soco(h, b, t, idade, lite) { // Freddy: punho de concreto que sobe do chão (gancho); braço mais fino que o punho
      const C = P.concreto, sobe = sai(idade / .09), dy = (1 - sobe) * b.alt, treme = idade < .25 ? (Q(t, 30) % 2 ? 1 : -1) : 0;
      const x0 = b.x0 + treme, w = b.w, topo = b.topo + dy, punho = b.punho;
      for (let y = topo + punho; y < b.chao; y += 4) { const i = Math.floor((y - topo) / 4), a = Math.round(hsh(i * 3 + h.x) * 4), c2 = Math.round(hsh(i * 5 + h.x) * 4); pedraFaixa(x0 + a, y, w - a - c2, 4, C, i * 7 + h.x, 3); } // beirada quebrada, não reta
      for (let i = 0; i < 3; i++) px(x0 + w * (.3 + i * .2), topo + punho + 4, 2, (b.chao - topo - punho) * .35, C[1]); // músculo do antebraço
      px(x0 + w * .26, topo + punho + 14, 2, b.alt - punho - 20, '#7a3a1a'); px(x0 + w * .66, topo + punho + 22, 2, 18, '#7a3a1a'); // ferragem
      for (let i = 0; i < 3; i++) { const y = topo + punho + 16 + i * 26, x = x0 + 10 + hsh(i + h.x) * (w - 26); px(x, y, 2, 7, C[0]); px(x + 2, y + 6, 2, 6, C[0]); px(x - 2, y + 11, 2, 5, C[0]); }
      punhoFechado(b.fx0 + treme, topo, b.fw, punho, C, w);
      for (let i = 0; i < 5; i++) { const x = x0 + 4 + i * (w - 12) / 4, a = 10 + hsh(i * 3 + h.x) * 14; for (let yy = 0; yy < a; yy += 3) { const ww = Math.max(3, 12 * (1 - yy / a)); px(x - ww / 2 + 4, b.chao - yy - 3, ww, 3, yy < 3 ? C[0] : yy / a < .6 ? C[1] : C[3]); } }
      if (!lite) for (let i = 0; i < 6; i++) { const k = (t * 2.4 + i / 6) % 1; ctx.globalAlpha = 1 - k; px(x0 + hsh(i * 5 + h.x) * (w - 4), b.chao - 10 - k * (b.alt - 20), 3, 3, i % 2 ? C[3] : P.tijolo[2]); ctx.globalAlpha = 1; }
    },
    ouro(h, b, t, idade, lite) { // Reeis: chama de ouro saindo do chão, com barras e moedas girando dentro e a coroa do rei no alto
      const O = P.ouro, sobe = sai(idade / .1), topo = b.chao - b.alt * sobe, cx = b.x0 + b.w / 2, alto = b.chao - topo, f = Q(t);
      ctx.globalAlpha = .4; jato(cx, b.chao, topo, b.w * .6, t * 1.2, h.x, [O[1], O[2], O[3], O[4]]); ctx.globalAlpha = 1;
      jato(cx, b.chao, topo + 18, b.w * .4, t * 1.7, h.x + 9, [O[1], O[2], O[3], O[4]]);
      for (let i = 0; i < (lite ? 4 : 8); i++) { // barras e moedas subindo em espiral
        const k = (t * .9 + i / 8) % 1, y = b.chao - 10 - k * Math.max(0, alto - 40), x = cx + Math.sin(k * 7 + i * 1.7) * b.w * .26;
        if (i % 2) { const bw = [12, 9, 4, 9][(f + i) % 4]; px(x - bw / 2, y - 3, bw, 6, O[0]); px(x - bw / 2 + 1, y - 2, Math.max(1, bw - 2), 4, O[3]); px(x - bw / 2 + 1, y - 2, Math.max(1, bw - 2), 1, O[4]); }
        else { const w2 = [5, 3, 1, 3][(f + i) % 4]; px(x - w2, y - 4, w2 * 2 + 1, 8, O[1]); px(x - w2 + 1, y - 3, Math.max(1, w2 * 2 - 1), 6, O[3]); }
      }
      for (let yy = 0; yy < 10; yy += 2) { const ww = b.w * .62 * (1 - yy / 11); px(cx - ww, b.chao - 2 - yy, ww * 2, 2, yy < 2 ? O[0] : yy < 6 ? O[2] : O[3]); } // monte de ouro na base
      if (sobe >= 1) { // coroa flutuando no alto
        const cw = Math.min(b.w * .9, 44), x0 = cx - cw / 2, base = topo + 16 + Math.round(Math.sin(t * 5) * 2);
        for (let i = 0; i < 5; i++) { const ux = x0 + 4 + i * (cw - 8) / 4, hh = i % 2 ? 10 : 16; for (let yy = 0; yy < hh; yy += 2) { const ww = Math.max(2, 8 * (1 - yy / hh)); px(ux - ww / 2, base - yy, ww, 2, yy < 2 ? O[2] : O[3]); } px(ux - 2, base - hh - 3, 4, 4, i === 2 ? '#e0303a' : O[4]); }
        px(x0, base, cw, 9, O[0]); px(x0 + 1, base + 1, cw - 2, 7, O[3]); px(x0 + 1, base + 1, cw - 2, 2, O[4]);
        for (let i = 0; i < 3; i++) { const gx = x0 + cw * (.25 + i * .25); px(gx - 2, base + 3, 4, 3, i === 1 ? '#3a7ae0' : '#e0303a'); px(gx - 1, base + 3, 1, 1, '#ffffff'); }
      }
      if (!lite) for (let i = 0; i < 4; i++) { const k = ((f + i * 5) % 12) / 12, x = cx + (hsh(i * 7 + h.x) - .5) * b.w * .8, y = b.chao - 8 - hsh(i + f * .1) * (alto * .8); ctx.globalAlpha = 1 - k; px(x - 3, y, 7, 1, '#ffffff'); px(x, y - 3, 1, 7, '#ffffff'); ctx.globalAlpha = 1; }
    },
    esgoto(h, b, t, idade, lite) { // Menezes: gêiser de esgoto estourando o bueiro (cintura que ondula, coroa de espuma, gotas caindo)
      const E = P.esgoto, sobe = sai(idade / .1), topo = b.chao - b.alt * sobe, cx = b.x0 + b.w / 2, f = Q(t, 16), alto = b.chao - topo;
      ctx.globalAlpha = .45; jato(cx, b.chao, topo, b.w * .6, t, h.x, [E[0], E[1], E[2], E[3]]); ctx.globalAlpha = 1; // névoa em volta
      jato(cx, b.chao, topo + 10, b.w * .44, t * 1.4, h.x + 5, [E[1], E[2], E[3], E[4]]);
      if (alto > 30) for (let i = 0; i < (lite ? 4 : 8); i++) { const k = (t * (1.6 + hsh(i) * .8) + hsh(i * 3 + h.x)) % 1, y = b.chao - 8 - k * (alto - 24), x = cx + (hsh(i * 7 + h.x) - .5) * b.w * .5 + Math.sin(k * 8 + i) * 2; px(x, y, 2, 8 + (i % 3) * 3, i % 2 ? E[4] : E[5]); } // filetes subindo
      for (let i = 0; i < 9; i++) { const a = Math.PI * (i / 8), r = 5 + (i % 3) * 2 + ((f + i) % 2); bolha(cx + Math.cos(a) * b.w * .55, topo + 14 - Math.sin(a) * 12, r, i % 2 ? E[4] : E[5], E[3]); } // coroa de espuma
      if (!lite) for (let i = 0; i < 10; i++) { const k = (t * 2.2 + i / 10) % 1, a = Math.PI * (.15 + .7 * hsh(i * 5 + h.x)), d = k * b.w * .9; ctx.globalAlpha = 1 - k; px(cx + Math.cos(a) * d * (i % 2 ? 1 : -1) - 1, topo + 6 - Math.sin(a) * d * .8 + k * k * 30, 3, 3, i % 3 ? E[5] : E[4]); ctx.globalAlpha = 1; } // borrifo saindo da coroa
      if (!lite) for (let i = 0; i < 6; i++) { const k = (t * 1.3 + i / 6) % 1, lado = i % 2 ? 1 : -1, x = cx + lado * (b.w * .3 + k * b.w * .3), y = topo + 10 + k * k * alto * .6 - Math.sin(k * Math.PI) * 14; ctx.globalAlpha = 1 - k; px(x - 1, y - 1, 3, 3, E[4]); px(x - 1, y - 1, 1, 1, E[5]); ctx.globalAlpha = 1; } // gotas caindo pelos lados
      const giro = Math.abs(Math.cos(f * .55)), tw = Math.max(4, b.w * .62 * giro), ty = topo - 2 + Math.sin(t * 9) * 3; // tampa girando no alto
      px(cx - tw / 2, ty, tw, 7, P.ferro[0]); px(cx - tw / 2 + 1, ty + 1, tw - 2, 5, P.ferro[2]); if (tw > 14) for (let gx = -tw / 2 + 4; gx < tw / 2 - 3; gx += 5) px(cx + gx, ty + 2, 2, 3, P.ferro[1]);
      if (alto > 60) { const ry = b.chao - 30 - ((t * 140) % Math.max(1, alto - 50)); px(cx - 5, ry - 3, 10, 4, '#4a4448'); px(cx + 3, ry - 5, 3, 2, '#5a5458'); px(cx - 9, ry - 2, 4, 1, '#e88a9a'); } // rato subindo no jato
      aro(cx, b.chao, b.w * .55, P.ferro[0], P.ferro[3]); // aro do bueiro
    },
    tinta(h, b, t, idade, lite) { // Marco: lápis gigante caindo do céu, com a coluna de tinta atrás
      const T = P.tinta, desce = sai(idade / .08), dy = -(1 - desce) * b.alt;
      ctx.globalAlpha = .5; jato(b.x0 + b.w / 2, b.chao, b.topo, b.w * .4, t, h.x, [T[1], T[2], T[3], T[4]], { cai: true }); ctx.globalAlpha = 1; // rastro de tinta que o lápis deixa
      for (let i = 0; i < 5; i++) { const x = b.x0 + b.w * (.3 + i * .1), y = b.topo + ((i * 37 + Math.floor(t * 300)) % Math.max(1, b.alt)); px(x, y, 2, 10, T[4]); }
      const inc = (hsh(h.x * .13) - .5) * .12 + (desce >= 1 ? Math.sin(idade * 42) * Math.exp(-idade * 7) * .05 : 0), pcx = b.x0 + b.w / 2; // inclinado e tremendo ao cravar
      ctx.save(); ctx.translate(pcx, b.chao); ctx.rotate(inc); ctx.translate(-pcx, -b.chao);
      b = Object.assign({}, b, { x0: pcx - b.w * .36, w: b.w * .72 });
      const y0 = b.topo + dy, bor = 22, fer = 12, cone = 46, ponta = 14, corpo = b.alt - bor - fer - cone;
      px(b.x0, y0, b.w, bor, '#7a2a3a'); px(b.x0 + 2, y0 + 2, b.w - 4, bor - 2, '#e88a9a'); px(b.x0 + 4, y0 + 3, 5, bor - 6, '#ffc0c8'); // borracha
      px(b.x0, y0 + bor, b.w, fer, '#4a5058'); for (let i = 0; i < 3; i++) px(b.x0 + 1, y0 + bor + 2 + i * 4, b.w - 2, 2, i % 2 ? '#6a7078' : '#b8c0c8'); // ponteira de metal
      const yc = y0 + bor + fer, f1 = b.w * .3, f2 = b.w * .4; // corpo sextavado roxo (três faces)
      px(b.x0, yc, b.w, corpo, '#2a1048'); px(b.x0 + 1, yc, f1, corpo, '#c49af0'); px(b.x0 + 1 + f1, yc, f2, corpo, '#9a5ad8'); px(b.x0 + 1 + f1 + f2, yc, b.w - 2 - f1 - f2, corpo, '#6a32a8');
      px(b.x0 + 1 + f1, yc, 1, corpo, '#4e2280'); px(b.x0 + f1 + f2, yc, 1, corpo, '#4e2280'); px(b.x0 + 4, yc, 2, corpo, '#ecdcff');
      for (let i = 0; i < 2; i++) px(b.x0 + f1 + f2 * .3, yc + 30 + i * 14, f2 * .4, 3, '#f2dc8a'); // "HB" dourado no lápis roxo
      const yk = yc + corpo; // madeira apontada e grafite
      for (let y = 0; y < cone; y += 2) { const ww = b.w - (b.w - 14) * y / cone; px(b.x0 + (b.w - ww) / 2, yk + y, ww, 2, y % 6 < 2 ? '#d8b088' : '#e8c8a0'); }
      for (let y = 0; y < ponta; y += 2) { const ww = 14 - 12 * y / ponta; px(b.x0 + (b.w - ww) / 2, yk + cone + y, ww, 2, y < 4 ? '#2a2a2a' : '#4a4a52'); }
      ctx.restore();
      if (desce >= 1) for (let i = 0; i < 7; i++) { const k = i / 6, x = b.x0 + k * b.w, a = 10 + (1 - Math.abs(k - .5) * 2) * 6 + Math.abs(k - .5) * 46 * (.85 + .15 * Math.sin(t * 20 + i)); bolha(clamp(x, b.x0 + 5, b.x0 + b.w - 5), b.chao - Math.min(a, 40) / 2, Math.min(9, a / 3), i % 2 ? T[2] : T[1], T[0]); } // respingo de tinta no chão
    },
    fumaca(h, b, t, idade, lite) { // Dedé: coluna de fumaça grossa, em rolos que sobem, com brasa e cinza
      const F = P.fumaca, sobe = sai(idade / .12), topo = b.chao - b.alt * sobe, passo = 17, rolo = (t * 40) % passo;
      ctx.globalAlpha = .3; jato(b.x0 + b.w / 2, b.chao, topo, b.w * .5, t * .6, h.x, [F[1], F[2], F[2], F[3]]); ctx.globalAlpha = 1;
      for (let y = b.chao - 6 + rolo, n = 0; y > topo - passo; y -= passo, n++) {
        const k = clamp((b.chao - y) / b.alt, 0, 1), base = k < .3 ? F[1] : k < .65 ? F[2] : F[3], luz = k < .3 ? F[2] : k < .65 ? F[3] : F[4], sombra = k < .3 ? F[0] : k < .65 ? F[1] : F[2];
        const lin = Math.floor((y - rolo) / passo), m = 3;
        for (let i = 0; i < m; i++) {
          const u = (i + hsh(lin * 7 + i) * .8 - .2) / (m - .6), r = b.w * .2 + hsh(lin * 5 + i) * b.w * .12, x = clamp(b.x0 + r * .5 + u * (b.w - r), b.x0 + r * .4, b.x0 + b.w - r * .4) + Math.sin(t * 2.2 + lin + i) * 2;
          bolha(x + 1, y + 2, r, sombra); bolha(x, y, r - 1, base); bolha(x - r * .3, y - r * .35, r * .42, luz);
        }
      }
      for (let i = 0; i < 6; i++) { const k = (t * .9 + i / 6) % 1, x = b.x0 + 4 + hsh(i * 3 + h.x) * (b.w - 8), y = b.chao - 10 - k * (b.alt - 20); px(x, y, 2, 2, i % 2 ? '#ff8a30' : '#9a948c'); if (i % 2) px(x, y - 1, 1, 1, '#ffe08a'); }
      bolha(b.x0 + b.w / 2, topo + 9, b.w * .34, F[4], F[2]); bolha(b.x0 + b.w / 2, topo + 9, b.w * .17, F[2]); // anel de fumaça no topo
    },
    gosma(h, b, t, idade, lite) {
      if (h.golpe === 'potatoUppercut') return BATATA(h, b, t, idade, lite);
      if (h.golpe === 'giantPalm') return MAO(h, b, t, idade, lite);
      return CASCATA(h, b, t, idade, lite);
    }
  };
  function BATATA(h, b, t, idade, lite) { // Nikolas (shape): punho de batata subindo do chão, melado de catarro
    const B = P.batata, G = P.catarro, sobe = sai(idade / .09), topo = b.topo + (1 - sobe) * b.alt, punho = b.punho;
    for (let y = topo + punho; y < b.chao; y += 4) { const i = Math.floor((y - topo) / 4), a = Math.round(hsh(i * 3 + h.x) * 3), c2 = Math.round(hsh(i * 5 + h.x) * 3); px(b.x0 + a, y, b.w - a - c2, 4, B[2]); px(b.x0 + a, y, 4, 4, B[3]); px(b.x0 + b.w - c2 - 6, y, 6, 4, B[1]); }
    punhoFechado(b.fx0, topo, b.fw, punho, B, b.w);
    for (let i = 0; i < 9; i++) { const dentro = i < 4, x = dentro ? b.fx0 + 8 + hsh(i * 7 + h.x) * (b.fw - 18) : b.x0 + 6 + hsh(i * 7 + h.x) * (b.w - 14), y = dentro ? topo + 8 + hsh(i * 11 + h.x) * (punho - 20) : topo + punho + 6 + hsh(i * 11 + h.x) * (b.chao - topo - punho - 14); px(x, y, 3, 2, B[0]); px(x + 1, y - 1, 1, 1, B[4]); } // olhos da batata
    px(b.fx0 + b.fw * .72, topo - 1, 3, 4, '#7ab83a'); px(b.fx0 + b.fw * .72 + 2, topo - 1, 3, 2, '#a8d86a'); px(b.fx0 + b.fw * .3, topo, 2, 3, '#8a5aa8'); // brotos
    for (let i = 0; i < 6; i++) { const x = b.fx0 + 8 + i * (b.fw - 16) / 5, a = 8 + ((Q(t, 10) + i * 3) % 5) * 5; px(x - 3, topo + 3, 6, a, G[3]); px(x - 2, topo + 3, 2, a - 2, G[5]); bolha(x, topo + 3 + a, 3, G[4]); } // catarro escorrendo
    for (let i = 0; i < 5; i++) { const x = b.x0 + 4 + i * (b.w - 8) / 4; bolha(x, b.chao - 6, 8, G[3], G[1]); }
  }
  function CASCATA(h, b, t, idade, lite) { // Nikolas (aura e titã): cascata de catarro caindo do céu, com beirada que escorre
    const G = P.catarro, A = P.aura, desce = sai(idade / .08), fim = b.topo + b.alt * desce, lanca = h.golpe === 'skySlimeLances', cx = b.x0 + b.w / 2;
    ctx.globalAlpha = .45; jato(cx, fim, b.topo, b.w * .58, t, h.x, lanca ? [A[0], A[1], G[3], G[4]] : [G[1], G[2], G[3], G[4]], { cai: true }); ctx.globalAlpha = 1;
    jato(cx, fim, b.topo, b.w * .4, t * 1.5, h.x + 4, [G[2], G[3], G[4], G[5]], { cai: true });
    for (let i = 0; i < (lite ? 4 : 8); i++) { const k = (t * (2.2 + hsh(i) * .8) + hsh(i * 3 + h.x)) % 1, y = b.topo + k * Math.max(0, fim - b.topo - 10), x = cx + (hsh(i * 7 + h.x) - .5) * b.w * .5; px(x, y, 3, 8 + (i % 3) * 4, i % 2 ? G[5] : G[6]); } // filetes descendo
    if (lanca) for (let y = b.topo + ((Q(t, 12) * 3) % 14); y < fim; y += 14) for (const lado of [-1, 1]) { const x = cx + lado * b.w * (.48 + .06 * Math.sin(y * .1 + t * 8)); px(x - 1, y, 2, 4, A[2]); px(x - 1, y + 1, 1, 1, A[3]); } // faíscas da aura nas beiradas
    if (desce >= 1) for (let i = 0; i < 6; i++) { const u = i / 5 - .5, x = cx + u * b.w * 1.1, a = 10 + ((Q(t, 12) + i * 2) % 4) * 5 * (1 - Math.abs(u)); bolha(x, b.chao - a / 2, Math.min(9, b.w / 8) * (1 - Math.abs(u) * .6), i % 2 ? G[4] : G[3], G[1]); px(x - 1, b.chao - a - 6, 3, 3, G[5]); } // respingo no chão
  }
  function MAO(h, b, t, idade, lite) { // Nikolas titã: a mão aberta desce com os dedos para baixo e esmaga o chão
    const K = P.pele, G = P.catarro, desce = sai(idade / .08), y0 = b.topo - (1 - desce) * b.alt, alt = b.alt, x0 = b.x0, w = b.w, chao = y0 + alt;
    const manga = 14, palma = alt * .4, yp = y0 + manga, yd = yp + palma, dx0 = x0 + w * .2, dw = (w - (dx0 - x0)) / 4;
    for (let i = 0; i < 3; i++) { const sx = dx0 + dw * (i + 1), l = (chao - yd) * (.35 + .2 * Math.sin(t * 6 + i)); px(sx - 2, yd - 2, 4, l, G[3]); px(sx - 1, yd - 2, 1, l - 2, G[5]); bolha(sx, yd + l, 3, G[4]); } // fios de catarro entre os dedos
    for (let i = 0; i < 4; i++) bolha(x0 + 6 + i * (w - 12) / 3, chao - 6, 9, G[3], G[1]);
    px(x0, y0, w, manga, '#3a1e4a'); px(x0 + 1, y0, w - 2, manga - 2, '#7a4a9a'); px(x0 + 3, y0 + 3, w - 6, 2, '#a87ac8'); // manga roxa
    px(x0 + 4, yp, w - 4, palma + 2, K[0]); px(x0 + 5, yp, w - 7, palma, K[2]); px(x0 + 5, yp, 6, palma, K[3]); px(x0 + w - 10, yp, 7, palma, K[1]);
    for (let i = 0; i < 3; i++) px(dx0 + dw * (i + 1) - 1, yp + 6, 2, palma - 8, K[1]); // tendões até os nós
    const comp = [.78, 1, .92, .7]; // indicador, médio, anelar, mindinho
    for (let i = 0; i < 4; i++) {
      const fx = dx0 + i * dw, l = (chao - yd) * comp[i];
      px(fx + 1, yd - 4, dw - 2, l + 4, K[0]); px(fx + 2, yd - 4, dw - 4, l + 2, K[2]); px(fx + 2, yd - 4, 3, l, K[3]);
      px(fx + 3, yd - 2, dw - 6, 3, K[4]); // nó
      px(fx + 3, yd + l * .45, dw - 6, 1, K[1]); // dobra
      bolha(fx + dw / 2, yd + l - 2, dw / 2 - 1, K[2], K[0]); // ponta redonda
      px(fx + 3, yd + l - 8, dw - 6, 5, '#f4d0c0'); px(fx + 3, yd + l - 8, dw - 6, 1, K[1]); // unha
    }
    const tl = (chao - yd) * .55; // dedão saindo para o lado
    px(x0, yd - palma * .4, w * .24, palma * .4 + tl, K[0]); px(x0 + 1, yd - palma * .4, w * .24 - 3, palma * .4 + tl - 2, K[2]); px(x0 + 1, yd - palma * .4, 3, palma * .4 + tl - 4, K[3]);
    bolha(x0 + w * .12, yd + tl - 4, w * .12 - 1, K[2], K[0]); px(x0 + 3, yd + tl - 10, w * .24 - 7, 5, '#f4d0c0');
    for (let i = 0; i < 5; i++) { const x = x0 + 6 + i * (w - 12) / 4, a = 8 + ((Q(t, 10) + i) % 3) * 6; px(x - 2, yp - 2, 5, a, G[3]); px(x - 1, yp - 2, 2, a - 2, G[5]); bolha(x, yp + a, 3, G[4]); } // catarro escorrendo da manga
  }
  function pilar(c, h, t, lite, estilo, idade, chao) {
    const f = PILAR[estilo]; if (!c || !h || !h.height || !f) return false;
    ctx = c; const b = { x0: h.x - h.r, w: h.r * 2, topo: chao - h.height, alt: h.height, chao };
    const PU = window.Golpes?.PUNHO, punho = !!(PU && PU.golpes[h.golpe]); // punho mais largo que o braço (mesma forma da área)
    b.fw = punho ? h.r * 2 * PU.escala : b.w; b.fx0 = h.x - b.fw / 2; b.punho = punho ? Math.min(PU.alt, h.height * .4) : 0;
    c.save(); c.imageSmoothingEnabled = false;
    if ((h.life || 0) < .08) c.globalAlpha *= clamp((h.life || 0) / .08, 0, 1);
    const doCeu = estilo === 'tinta' || h.golpe === 'giantPalm'; // o que cai do céu entra pelo alto
    c.beginPath(); c.rect(b.fx0 - 16, doCeu ? -2000 : b.topo - 26, b.fw + 32, doCeu ? chao + 2004 : h.height + 30); c.clip(); // margem: o contorno ondula, não é a caixa
    try { f(h, b, t, idade, lite); } finally { c.restore(); }
    return true;
  }

  // ======================================================================
  // AVISO antes da coluna: a área inteira pisca fraquinho + o sinal de cada chefe no chão
  // ======================================================================
  const COR_AVISO = { soco: '#d6ccbe', ouro: '#ffd166', esgoto: '#a8b878', tinta: '#9d6ec7', fumaca: '#c3cfcb', gosma: '#a2c946' };
  function aviso(c, h, t, lite, estilo, chao) {
    if (!c || !h || !h.height || !PILAR[estilo]) return false;
    ctx = c; h.__d0 = Math.max(h.__d0 || 0, h.delay); const prog = clamp(1 - h.delay / (h.__d0 || 1), 0, 1), x0 = h.x - h.r, w = h.r * 2, topo = chao - h.height, f = Q(t, 12);
    c.save();
    const caixas = window.Golpes?.perigoCaixas?.(h, chao) || [{ x0, y0: topo, x1: x0 + w, y1: chao }];
    for (const k of caixas) {
      const y1 = Math.min(k.y1, chao);
      // sem caixa: fiapos de energia subindo na largura do golpe, brilho em lente no chão e uma faísca marcando até onde vai
      const kw = k.x1 - k.x0, kc = (k.x0 + k.x1) / 2, alto = y1 - k.y0, cor = COR_AVISO[estilo], n = lite ? 3 : 5;
      for (let i = 0; i < n; i++) {
        const u = n > 1 ? i / (n - 1) : .5, x = k.x0 + kw * (.14 + .72 * u), fase = (t * (.9 + hsh(i + h.x) * .6) + hsh(i * 3 + h.x)) % 1, comp = alto * (.25 + .35 * prog), yb = y1 - fase * alto;
        for (let s2 = 0; s2 < comp; s2 += 3) { const yy = yb + s2; if (yy > y1 || yy < k.y0) continue; c.globalAlpha = (.15 + .5 * prog) * (1 - s2 / comp); px(x + Math.sin((yy + t * 60) * .08 + i) * 2.5, yy, 2, 3, cor); }
      }
      if (y1 >= chao - 1) { c.globalAlpha = .18 + .3 * prog * (.6 + .4 * Math.abs(Math.sin(t * 10))); for (let yy = 0; yy < 6; yy += 2) { const ww = kw * .5 * (1 - yy / 7); px(kc - ww, y1 - 2 - yy, ww * 2, 2, cor); } }
      if (prog > .35 && k.y0 < y1 - 20) { c.globalAlpha = .4 + .4 * prog; const s3 = f % 2 ? 3 : 2; px(kc - s3, k.y0 + 2, s3 * 2 + 1, 1, cor); px(kc, k.y0 + 2 - s3, 1, s3 * 2 + 1, cor); }
    }
    c.globalAlpha = 1;
    if (estilo === 'esgoto') { // a tampa do bueiro treme e solta vapor
      const pulo = prog > .5 ? (f % 2) * Math.round(prog * 4) : 0, tw = w * .78;
      px(h.x - tw / 2 - 2, chao - 4, tw + 4, 4, P.ferro[0]); px(h.x - tw / 2, chao - 6 - pulo, tw, 4, P.ferro[2]); for (let gx = -tw / 2 + 4; gx < tw / 2 - 3; gx += 6) px(h.x + gx, chao - 5 - pulo, 3, 2, P.ferro[1]);
      if (!lite) for (let i = 0; i < 3; i++) { const k = (t * 1.4 + i / 3) % 1; c.globalAlpha = (1 - k) * .6; bolha(h.x + (i - 1) * tw * .3, chao - 10 - k * 30, 3 + k * 4, P.esgoto[4]); } c.globalAlpha = 1;
    } else if (estilo === 'tinta' || h.golpe === 'giantPalm' || h.golpe === 'skySlimeLances' || h.golpe === 'giantSlam') { // sombra do que vai cair
      const sw = w * (.4 + .6 * prog), cor = estilo === 'tinta' ? P.tinta[0] : P.catarro[1];
      c.globalAlpha = .35 + .3 * prog; px(h.x - sw / 2, chao - 3, sw, 3, cor); px(h.x - sw * .35, chao - 5, sw * .7, 2, cor); c.globalAlpha = 1;
      if (estilo === 'tinta' && prog > .45) { const ty = topo - 40 + (prog - .45) / .55 * 30; for (let y = 0; y < 14; y += 2) { const ww = 2 + 12 * y / 14; px(h.x - ww / 2, ty - y, ww, 2, y < 4 ? '#2a2a2a' : '#e8c8a0'); } } // a ponta do lápis aparecendo lá em cima
      if (estilo === 'gosma' && !lite) for (let i = 0; i < 3; i++) { const k = (t * 1.8 + i / 3) % 1; px(x0 + w * (.25 + i * .25), topo + k * (h.height - 10), 3, 5, P.catarro[4]); } // pingos caindo
    } else if (estilo === 'ouro') { // coroa marcada no chão
      const g = prog > .3 ? (f % 2 ? P.ouro[4] : P.ouro[3]) : P.ouro[2];
      px(h.x - w * .35, chao - 4, w * .7, 3, g); for (let i = 0; i < 3; i++) px(h.x - w * .3 + i * w * .3, chao - 9 - (i === 1 ? 3 : 0), 3, 6 + (i === 1 ? 3 : 0), g);
    } else if (estilo === 'soco' || estilo === 'gosma') { // o chão estufa antes do punho sair
      const sobe = Math.round(prog * prog * 6), cor = estilo === 'soco' ? P.concreto : P.batata;
      for (let i = 0; i < 5; i++) { const x = x0 + 4 + i * (w - 12) / 4, a = sobe + (f + i) % 2; if (a > 0) { px(x, chao - a, 8, a, cor[1]); px(x + 1, chao - a, 4, 1, cor[3]); } }
    } else if (estilo === 'fumaca' && !lite) { // fiapos de fumaça juntando na base
      for (let i = 0; i < 4; i++) { const k = (t * .8 + i / 4) % 1; c.globalAlpha = .5 * (1 - k) * (.4 + prog); bolha(x0 + w * (.2 + i * .2), chao - 8 - k * 40 * prog, 4 + k * 4, P.fumaca[3]); } c.globalAlpha = 1;
    }
    c.restore();
    return true;
  }


  // ======================================================================
  // CORPO: efeitos animados no próprio chefe enquanto ele golpeia
  //   carga (windup) -> disparo (visualAttackAt) -> rastro do avanço (dashing)
  //   Só desenho: lê o estado do chefe e nunca mexe em dano, tempo ou área.
  // ======================================================================
  const CHAO = 440;
  const memC = new WeakMap();
  const aleat = (a, b) => a + Math.random() * (b - a);
  function memo(e) { let m = memC.get(e); if (!m) { m = { p: [], atk: e.visualAttackAt, est: e.state, pos: 9, acum: 0, face: 1, sem: 1, disparou: true }; memC.set(e, m); } return m; }
  // onde fica a mão, o cano ou a ponta do lápis/cigarro no desenho de cada um (sem esta tabela: e.x ± 30, e.y - 42, de onde saem os tiros)
  const PONTA = { reeisBoss: [100, 48], kaique: [62, 57], arthur: [50, 52], marco: [38, 49], dede: [42, 37] };
  function geo(e, face) {
    let b = window.Golpes?.chefe?.(e) || { x0: e.x - 17, y0: e.y - 70, x1: e.x + 17, y1: e.y };
    if (e.type === 'igor') { const sc = e.igorScale || 1; b = { x0: e.x - 30 * sc, y0: e.y - 92 * sc, x1: e.x + 30 * sc, y1: e.y }; }
    const meia = (b.x1 - b.x0) / 2, alto = b.y1 - b.y0, M = PONTA[e.efeito || e.type], esc = e.type === 'marco' && e.rage ? 1.4 : 1;
    const g = { b, meia, alto, topo: b.y0, pe: e.y, mao: M ? { x: e.x + face * M[0] * esc, y: e.y - M[1] * esc } : { x: e.x + face * 30, y: e.y - 42 }, boca: { x: e.x + face * meia * .45, y: b.y0 + alto * .15 } };
    if (e.type === 'nikolas') { const n = window.NikolasFx?.geo?.(e, face); if (n) g.boca = n.boca; }
    if (e.type === 'igor') g.boca = { x: e.x + face * meia * .1, y: b.y0 + alto * .33 }; // boca do Igor fica mais baixa (cabeça grande)
    g.nariz = { x: g.boca.x + face * Math.max(2, meia * .12), y: g.boca.y - Math.max(5, alto * .07) };
    return g;
  }
  function solta(m, o) { if (m.p.length >= (leve() ? 24 : 72)) m.p.shift(); const p = Object.assign({ vx: 0, vy: 0, g: 0, ar: 1, vida: .5, s: 2, giro: Math.random() * 6 }, o); p.max = p.vida; m.p.push(p); }
  function rumo(m, x, y, n, ang, abre, vel, o) { for (let i = 0; i < n; i++) { const a = ang + (Math.random() - .5) * abre, v = vel * (.5 + Math.random() * .7); solta(m, Object.assign({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v }, o)); } }
  function suga(m, x, y, raio, o) { const a = Math.random() * Math.PI * 2, r = raio * (.7 + Math.random() * .5); solta(m, Object.assign({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * .8, alvo: { x, y }, vida: .42 }, o)); }
  function cada(m, dt, taxa, f) { m.acum += dt * taxa; let n = 0; while (m.acum >= 1 && n++ < 6) { m.acum -= 1; f(); } }
  function linha(x0, y0, x1, y1, cor, s = 2) { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / s)); for (let j = 0; j <= n; j++) px(x0 + (x1 - x0) * j / n, y0 + (y1 - y0) * j / n, s, s, cor); }
  function anel(cx, cy, rx, ry, cor, s = 2, de = 0, ate = Math.PI * 2) { const n = Math.max(8, Math.round((rx + ry) * (ate - de) / 5)); for (let i = 0; i <= n; i++) { const a = de + (ate - de) * i / n; px(cx + Math.cos(a) * rx - s / 2, cy + Math.sin(a) * ry - s / 2, s, s, cor); } }
  function chama(x, base, alto, larg, t, seed, cores) { // labareda em blocos de 3 px que afina e balança
    for (let k = 0; k < alto; k += 3) { const f = k / alto, w = Math.max(1, larg * Math.pow(1 - f, .8) * (.75 + .25 * Math.sin(t * 13 + seed * 3 + k * .3))), ox = Math.sin(t * 8 + seed + k * .12) * k * .14;
      px(x + ox - w / 2, base - k - 3, w, 3, f < .3 ? cores[0] : f < .65 ? cores[1] : cores[2]); if (w > 4) px(x + ox - w / 4, base - k - 3, w / 2, 3, f < .5 ? cores[2] : cores[3]); }
  }
  // peças soltas (todas em pixel, com 1 ou 2 quadros)
  const PECA = {
    po(p) { px(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s, p.cor || P.poeira[1]); },
    pedra(p) { px(p.x - 2, p.y - 2, 4, 3, P.concreto[2]); px(p.x - 2, p.y - 2, 2, 1, P.concreto[4]); px(p.x - 2, p.y + 1, 4, 1, P.concreto[1]); },
    tijolo(p, t) { const v = Q(t + p.giro, 14) % 2, w = v ? 4 : 6, h = v ? 6 : 4; px(p.x - w / 2, p.y - h / 2, w, h, P.tijolo[0]); px(p.x - w / 2 + 1, p.y - h / 2 + 1, w - 2, h - 2, P.tijolo[2]); px(p.x - w / 2 + 1, p.y - h / 2 + 1, w - 2, 1, P.tijolo[3]); },
    moeda(p, t) { const w = [5, 4, 1, 4][Q(t + p.giro, 16) % 4]; px(p.x - w / 2, p.y - 3, w, 5, P.ouro[1]); if (w > 1) px(p.x - w / 2 + (w > 2 ? 1 : 0), p.y - 2, Math.max(1, w - 2), 3, P.ouro[3]); if (w > 3) px(p.x - 1, p.y - 2, 1, 1, P.ouro[4]); },
    papel(p, t) { const v = Q(t + p.giro, 9) % 3, w = [6, 4, 2][v], h = [4, 5, 5][v]; px(p.x - w / 2, p.y - h / 2, w, h, '#f6f1e2'); if (w > 2) px(p.x - w / 2, p.y, w, 1, '#7aa0d8'); if (p.cor) px(p.x - w / 2, p.y - h / 2, 1, 1, p.cor); },
    migalha(p) { px(p.x - 1, p.y - 1, p.s, p.s, p.cor || '#d9a54a'); },
    tinta(p) { px(p.x - 1, p.y - 2, 3, 4, P.tinta[1]); px(p.x, p.y - 1, 1, 2, P.tinta[3]); },
    brasa(p, t) { px(p.x - 1, p.y - 1, 2, 2, Q(t + p.giro, 20) % 2 ? '#ffd36b' : '#ff7a2a'); },
    fumo(p, t, a) { const r = Math.round(p.s * (1 + (1 - a) * 1.3)); ctx.globalAlpha *= .5; disco(p.x, p.y, r + 1, P.fumaca[3]); disco(p.x - 1, p.y - 1, r, p.cor || P.fumaca[4]); }, // nuvem clara que cresce enquanto some
    estrela(p, t) { const s = Q(t + p.giro, 10) % 2 ? 2 : 1; px(p.x - s, p.y, s * 2 + 1, 1, p.cor || '#fff0aa'); px(p.x, p.y - s, 1, s * 2 + 1, p.cor || '#fff0aa'); px(p.x, p.y, 1, 1, '#ffffff'); },
    gota(p) { const G = P.catarro; px(p.x - 2, p.y - 2, 4, 4, G[2]); px(p.x - 1, p.y - 2, 3, 3, G[4]); px(p.x - 1, p.y - 2, 1, 1, G[6]); },
    esgoto(p) { const E = P.esgoto; px(p.x - 1, p.y - 2, 3, 3, E[3]); px(p.x - 1, p.y - 2, 1, 1, E[5]); },
    vento(p) { const v = Math.hypot(p.vx, p.vy) || 1, n = Math.round(4 + p.s * 2); for (let i = 0; i < n; i += 2) px(p.x - p.vx / v * i, p.y - p.vy / v * i, 2, 1, i < 3 ? '#ffffff' : '#ffe9dc'); }
  };

  const EFEITO = {
    freddy: { // pedreiro: punho de concreto carregando, chão rachando, estouro de tijolo e poeira
      carga(m, e, g, k, dt, face, L) {
        cada(m, dt, L ? 14 : 42, () => suga(m, g.mao.x, g.mao.y, 34, { tipo: 'po', s: Math.random() < .3 ? 3 : 2, cor: P.poeira[(Math.random() * 3) | 0], gira: face * 6 }));
        if (k > .45 && Math.random() < dt * (L ? 6 : 16)) solta(m, { tipo: 'pedra', x: e.x + aleat(-26, 26), y: CHAO - 2, vy: aleat(-110, -50), vx: aleat(-20, 20), g: 420, vida: .55, chao: 1 });
      },
      veCarga(e, g, k, t, face, L, camada) {
        if (camada === 'atras') { ctx.globalAlpha = .75 * k; for (let i = 0; i < 6; i++) { const lado = i % 2 ? -1 : 1, len = (14 + hsh(i * 7) * 30) * k; let x = e.x + lado * 4, y = CHAO - 1; for (let s2 = 0; s2 < len; s2 += 3) { x += lado * 3; y = CHAO - 1 + ((hsh(i * 13 + s2) * 3) | 0) - 1; px(x, y, 3, 2, P.concreto[0]); } } ctx.globalAlpha = 1; return; }
        const pul = .55 + .45 * Math.abs(Math.sin(t * (8 + k * 16))), r = 3 + k * 6;
        ctx.globalAlpha = .3 * pul; disco(g.mao.x, g.mao.y, Math.round(r + 5), '#f4a04a'); ctx.globalAlpha = .75 * pul; disco(g.mao.x, g.mao.y, Math.round(r), '#ffd08a'); ctx.globalAlpha = 1; px(g.mao.x - 1, g.mao.y - 1, 3, 3, '#ffffff');
      },
      solta(m, e, g, face, L) { const a = face > 0 ? 0 : Math.PI; rumo(m, g.mao.x, g.mao.y, L ? 3 : 7, a - .3 * face, 1.3, 230, { tipo: 'tijolo', g: 560, vida: .75, chao: 1 }); rumo(m, g.mao.x, g.mao.y, L ? 4 : 12, a, 1.8, 170, { tipo: 'po', s: 3, ar: .9, vida: .45, cor: P.poeira[1] }); },
      vePos(e, g, k, t, face) { for (let i = 0; i < 3; i++) { const y = g.mao.y - 6 + i * 6, x = g.mao.x + face * (6 + k * 30), len = 16 - i * 4; ctx.globalAlpha = 1 - k; px(face > 0 ? x : x - len, y, len, 2, i === 1 ? '#ffffff' : P.concreto[3]); } },
      rastro(m, e, g, dt, L, face) { const d = e.dashDir || face; cada(m, dt, L ? 12 : 36, () => solta(m, { tipo: 'po', x: e.x - d * 14 + aleat(-6, 6), y: CHAO - 3, vx: -d * aleat(20, 80), vy: aleat(-55, -10), ar: .9, s: 3, vida: .4, cor: P.poeira[(Math.random() * 3) | 0] })); }
    },
    reeisBoss: { // rei do crime: aura de chamas douradas, moedas girando na mão, clarão do disparo e cápsulas de ouro
      carga(m, e, g, k, dt, face, L) { cada(m, dt, L ? 6 : 20, () => solta(m, { tipo: 'estrela', x: e.x + aleat(-g.meia, g.meia), y: g.pe - aleat(10, g.alto * .9), vy: aleat(-70, -25), vida: .5, cor: P.ouro[3] })); },
      veCarga(e, g, k, t, face, L, camada) {
        if (camada === 'atras') { if (L) return; ctx.globalAlpha = .55 * k; for (let i = 0; i < 7; i++) chama(g.b.x0 + 4 + i * (g.meia * 2 - 8) / 6, g.pe - 2, (16 + hsh(i * 3 + Q(t, 8)) * 30) * (.4 + .6 * k), 9, t, i, [P.ouro[2], P.ouro[3], P.ouro[4], '#ffffff']); ctx.globalAlpha = 1; return; }
        const pul = .6 + .4 * Math.abs(Math.sin(t * (10 + k * 14)));
        ctx.globalAlpha = .35 * pul; disco(g.mao.x, g.mao.y, Math.round(5 + k * 6), P.ouro[3]); ctx.globalAlpha = 1; px(g.mao.x - 1, g.mao.y - 1, 3, 3, P.ouro[4]);
        for (let i = 0; i < 3; i++) { const a = t * (5 + k * 8) + i * 2.094, x = g.mao.x + Math.cos(a) * (12 + k * 4), y = g.mao.y + Math.sin(a) * 6; PECA.moeda({ x, y, giro: i }, t); }
      },
      solta(m, e, g, face, L) {
        for (let i = 0; i < (L ? 2 : 4); i++) solta(m, { tipo: 'moeda', x: g.mao.x - face * 4, y: g.mao.y - 2, vx: -face * aleat(40, 110), vy: aleat(-200, -130), g: 620, vida: .9, chao: 1 });
        if (!L) for (let i = 0; i < 3; i++) solta(m, { tipo: 'fumo', x: g.mao.x + face * 6, y: g.mao.y, vx: face * aleat(10, 40), vy: aleat(-40, -15), s: 3, vida: .7, cor: '#e8dcb0' });
      },
      vePos(e, g, k, t, face) { if (k > .55) return; const r = 10 * (1 - k) + 4, x = g.mao.x + face * 8, y = g.mao.y; ctx.globalAlpha = 1 - k; px(x - r, y - 1, r * 2, 3, P.ouro[3]); px(x - 1, y - r * .7, 3, r * 1.4, P.ouro[3]); px(x - r * .5, y - 1, r, 3, '#ffffff'); disco(x, y, 3, '#ffffff'); },
      rastro(m, e, g, dt, L, face) { const d = e.dashDir || face; cada(m, dt, L ? 5 : 16, () => solta(m, Math.random() < .5 ? { tipo: 'moeda', x: e.x - d * 20, y: g.pe - aleat(30, 80), vx: -d * aleat(10, 50), vy: aleat(-80, -20), g: 600, vida: .7, chao: 1 } : { tipo: 'estrela', x: e.x - d * aleat(10, 40), y: g.pe - aleat(10, g.alto), vx: -d * 30, vida: .35, cor: P.ouro[3] })); }
    },
    kaique: { // monitor da escola: mira vermelha até o alvo, olho piscando, papéis confiscados voando
      carga(m, e, g, k, dt, face, L) { if (e.kind === 'monitorReload') cada(m, dt, L ? 6 : 18, () => suga(m, g.mao.x, g.mao.y, 60, { tipo: 'papel', vida: .5 })); },
      veCarga(e, g, k, t, face, L, camada) {
        if (camada === 'atras') return;
        const pisca = Q(t, 4 + k * 20) % 2 === 0 || k > .85;
        if (pisca) { px(g.boca.x - 1, g.topo + g.alto * .12, 3, 2, '#ff3a3a'); }
        if (!mira(e)) return;
        let tx = Number.isFinite(e.targetX) ? e.targetX : e.x + face * 300, ty = Number.isFinite(e.targetY) ? e.targetY : g.mao.y;
        if (e.kind === 'monitorSweep') { tx = g.mao.x + face * 420; ty = g.mao.y; }
        const ax = tx - g.mao.x, ay = ty - g.mao.y, d = Math.hypot(ax, ay) || 1, ux = ax / d, uy = ay / d, ate = Math.min(d, 440);
        const forte = pisca ? 1 : .55;
        ctx.globalAlpha = (.35 + .5 * k) * forte; for (let s2 = 4; s2 < ate; s2 += 6) px(g.mao.x + ux * s2, g.mao.y + uy * s2 - 1, 4, 2, '#ff3a3a');
        ctx.globalAlpha = forte; for (let s2 = 4; s2 < ate; s2 += 6) px(g.mao.x + ux * s2 + 1, g.mao.y + uy * s2 - 1, 2, 1, '#ffd0c8');
        if (e.kind !== 'monitorSweep') { const r = 22 - k * 8; ctx.globalAlpha = (.55 + .45 * k) * forte; anel(tx, ty, r, r, '#ff3a3a', 2); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) linha(tx + dx * (r - 6), ty + dy * (r - 6), tx + dx * (r + 6), ty + dy * (r + 6), '#ff3a3a', 2); px(tx - 1, ty - 1, 3, 3, '#ffffff'); }
      },
      solta(m, e, g, face, L) { rumo(m, g.mao.x, g.mao.y, L ? 3 : 7, face > 0 ? -.4 : Math.PI + .4, 1.4, 150, { tipo: 'papel', g: 160, ar: .96, vida: .9, cor: '#d83a3a' }); },
      vePos(e, g, k, t, face) { if (k > .5) return; const x = g.mao.x + face * 6, r = 7 * (1 - k) + 2; ctx.globalAlpha = 1 - k; px(x - r, g.mao.y - 1, r * 2, 2, '#ff6a5a'); px(x - 1, g.mao.y - r * .6, 2, r * 1.2, '#ff6a5a'); px(x - 2, g.mao.y - 2, 4, 4, '#ffffff'); },
      rastro(m, e, g, dt, L, face) { const d = e.dashDir || face; cada(m, dt, L ? 4 : 12, () => solta(m, { tipo: 'papel', x: e.x - d * 14, y: g.pe - aleat(30, 80), vx: -d * aleat(20, 60), vy: aleat(-30, 10), g: 120, ar: .95, vida: .8 })); }
    },
    igor: { // comilão: barriga ondulando, farelo caindo da boca, estouro de farelo
      carga(m, e, g, k, dt, face, L) { cada(m, dt, L ? 6 : 18, () => solta(m, { tipo: 'migalha', x: g.boca.x + aleat(-4, 4), y: g.boca.y + 6, vx: aleat(-20, 20), vy: aleat(-30, 10), g: 420, vida: .7, s: Math.random() < .4 ? 3 : 2, cor: Math.random() < .5 ? '#d9a54a' : '#f2d08a', chao: 1 })); },
      veCarga(e, g, k, t, face, L, camada) {
        if (camada === 'atras') return;
        const cx = e.x + face * g.meia * .1, cy = g.pe - g.alto * .4, R = g.meia * 1.15, s2 = g.alto > 150 ? 3 : 2;
        for (let i = 0; i < 3; i++) { const f = (t * 2.6 + i / 3) % 1; ctx.globalAlpha = (1 - f) * (.45 + .5 * k); anel(cx, cy, R * (.35 + f * .65), R * (.25 + f * .45), i % 2 ? '#f2c14e' : '#fff0c0', s2, Math.PI * .1, Math.PI * .9); }
      },
      solta(m, e, g, face, L) { rumo(m, g.boca.x, g.boca.y + 4, L ? 5 : 14, -Math.PI / 2, Math.PI * 1.4, 190, { tipo: 'migalha', g: 520, vida: .8, s: 3, cor: '#d9a54a', chao: 1 }); if (!L) rumo(m, g.boca.x, g.boca.y + 4, 6, -Math.PI / 2, Math.PI, 150, { tipo: 'migalha', g: 520, vida: .8, s: 2, cor: '#fff0c0', chao: 1 }); },
      rastro(m, e, g, dt, L, face) { const d = e.dashDir || face; cada(m, dt, L ? 8 : 26, () => solta(m, { tipo: Math.random() < .6 ? 'po' : 'migalha', x: e.x - d * g.meia * .7, y: CHAO - 3, vx: -d * aleat(20, 70), vy: aleat(-60, -15), g: 200, s: 3, vida: .45, cor: Math.random() < .5 ? P.poeira[2] : '#d9a54a', chao: 1 })); }
    },
    arthur: { // exibido do tapa: redemoinho de ar na mão levantada e o arco do tapa cortando o ar
      carga(m, e, g, k, dt, face, L) { cada(m, dt, L ? 6 : 20, () => suga(m, g.mao.x, g.mao.y - 6, 40, { tipo: 'vento', s: 1, vida: .3 })); },
      veCarga(e, g, k, t, face, L, camada) {
        if (camada === 'atras') return;
        const r = 9 + k * 6, gira = t * (10 + k * 12);
        for (let i = 0; i < 2; i++) { ctx.globalAlpha = (.35 + .45 * k) * (i ? .6 : 1); anel(g.mao.x, g.mao.y - 6, r + i * 4, (r + i * 4) * .7, i ? '#ffe9dc' : '#ffffff', 2, gira + i * Math.PI, gira + i * Math.PI + 2.2); }
      },
      solta(m, e, g, face, L) { rumo(m, g.mao.x, g.mao.y, L ? 3 : 7, face > 0 ? 0 : Math.PI, .7, 320, { tipo: 'vento', s: 2, ar: .9, vida: .25 }); },
      vePos(e, g, k, t, face) { // meia-lua do tapa (fina nas pontas)
        const R = 16 + k * 16; ctx.globalAlpha = 1 - k;
        for (let a = -1.15; a <= 1.15; a += .1) { const w = 1 + Math.round(3 * (1 - Math.abs(a) / 1.15)), x = g.mao.x + face * Math.cos(a) * R, y = g.mao.y + Math.sin(a) * R * 1.1; px(x - w / 2, y - w / 2, w, w, '#f08a5d'); px(x - face * 2 - 1, y - 1, Math.max(1, w - 1), Math.max(1, w - 1), '#ffffff'); }
      },
      rastro(m, e, g, dt, L, face) { const d = e.dashDir || face; cada(m, dt, L ? 6 : 20, () => solta(m, { tipo: 'vento', x: e.x - d * 16, y: g.pe - aleat(10, g.alto * .9), vx: -d * aleat(120, 220), vy: 0, s: 2, vida: .22 })); }
    },
    marco: { // desenhista: rabisco de tinta sendo desenhado no ar, gotas pingando do lápis, respingo de tinta
      carga(m, e, g, k, dt, face, L) { cada(m, dt, L ? 4 : 12, () => solta(m, { tipo: 'tinta', x: g.mao.x + aleat(-2, 2), y: g.mao.y + 2, vx: aleat(-10, 10), vy: aleat(0, 30), g: 380, vida: .7, chao: 1 })); },
      veCarga(e, g, k, t, face, L, camada, m) {
        if (camada === 'atras' || !m) return;
        if (!m.rabisco || m.rabiscoSem !== m.sem) { m.rabiscoSem = m.sem; const pts = []; let x = 0, y = 0, a = -1.2; for (let i = 0; i < 22; i++) { a += (hsh(m.sem * 31 + i) - .5) * 2.4; x += Math.cos(a) * 5; y += Math.sin(a) * 4; x = clamp(x, -18, 18); y = clamp(y, -24, 6); pts.push([x, y]); } m.rabisco = pts; }
        desenhaRabisco(m.rabisco, g.mao.x + face * 6, g.mao.y - 16 + Math.sin(t * 4) * 1.5, face, Math.ceil(k * m.rabisco.length), e.rage ? 1.6 : 1.2);
      },
      solta(m, e, g, face, L) { rumo(m, g.mao.x, g.mao.y, L ? 5 : 12, face > 0 ? -.3 : Math.PI + .3, 2.2, 180, { tipo: 'tinta', g: 460, vida: .7, chao: 1 }); },
      vePos(e, g, k, t, face, m) { if (m?.rabisco) { ctx.globalAlpha = 1 - k; desenhaRabisco(m.rabisco, g.mao.x + face * (6 + k * 14), g.mao.y - 16 - k * 10, face, m.rabisco.length, e.rage ? 1.6 : 1.2); } },
      dura: .35,
      rastro(m, e, g, dt, L, face) { const d = e.dashDir || face; cada(m, dt, L ? 5 : 16, () => solta(m, { tipo: 'tinta', x: e.x - d * 12 + aleat(-4, 4), y: g.pe - aleat(10, 50), vx: -d * aleat(10, 40), vy: aleat(-20, 10), g: 420, vida: .6, chao: 1 })); }
    },
    giant: { // gigante de papel: folhas soltando do corpo e voando
      carga(m, e, g, k, dt, face, L) { cada(m, dt, L ? 5 : 16, () => solta(m, { tipo: 'papel', x: e.x + aleat(-g.meia, g.meia), y: g.pe - aleat(20, g.alto * .9), vx: aleat(-30, 30), vy: aleat(-60, -20), g: -10, ar: .97, vida: .8 })); },
      solta(m, e, g, face, L) { rumo(m, g.mao.x, g.mao.y, L ? 4 : 12, face > 0 ? -.5 : Math.PI + .5, 2, 200, { tipo: 'papel', g: 140, ar: .95, vida: 1 }); },
      rastro(m, e, g, dt, L, face) { const d = e.dashDir || face; cada(m, dt, L ? 5 : 14, () => solta(m, { tipo: 'papel', x: e.x - d * g.meia * .6, y: g.pe - aleat(20, g.alto * .8), vx: -d * aleat(20, 60), vy: aleat(-30, 10), g: 90, ar: .95, vida: .9 })); }
    },
    menezes: { // bueiro: ondas do grito saindo da boca, respingo de esgoto
      carga(m, e, g, k, dt, face, L) { cada(m, dt, L ? 4 : 12, () => solta(m, { tipo: 'esgoto', x: e.x + aleat(-g.meia, g.meia), y: g.pe - aleat(20, g.alto * .7), vy: aleat(0, 30), g: 420, vida: .6, chao: 1 })); },
      veCarga(e, g, k, t, face, L, camada) {
        if (camada === 'atras') return;
        for (let i = 0; i < 3; i++) { const f = (t * (2.4 + k * 2) + i / 3) % 1, r = 5 + f * 22; ctx.globalAlpha = (1 - f) * (.4 + .5 * k); anel(g.boca.x, g.boca.y, r, r * 1.1, i % 2 ? '#efbfd3' : '#ffffff', 2, face > 0 ? -.8 : Math.PI - .8, face > 0 ? .8 : Math.PI + .8); }
      },
      solta(m, e, g, face, L) { rumo(m, g.boca.x, g.boca.y + 10, L ? 4 : 10, -Math.PI / 2, Math.PI * 1.2, 170, { tipo: 'esgoto', g: 500, vida: .7, chao: 1 }); },
      vePos(e, g, k, t, face) { ctx.globalAlpha = 1 - k; for (let i = 0; i < 9; i++) { const a = (face > 0 ? 0 : Math.PI) + (i - 4) * .26, r0 = 8 + k * 22, r1 = r0 + 7 - k * 3; linha(g.boca.x + Math.cos(a) * r0, g.boca.y + Math.sin(a) * r0, g.boca.x + Math.cos(a) * r1, g.boca.y + Math.sin(a) * r1, i % 2 ? '#efbfd3' : '#ffffff', 2); } },
      dura: .3,
      rastro(m, e, g, dt, L, face) { const d = e.dashDir || face; cada(m, dt, L ? 6 : 20, () => solta(m, { tipo: 'esgoto', x: e.x - d * 10 + aleat(-6, 6), y: CHAO - 3, vx: -d * aleat(20, 80), vy: aleat(-120, -50), g: 520, vida: .5, chao: 1 })); }
    },
    dede: { // fumante: brasa do cigarro acendendo, fumaça sendo puxada em espiral e soprada
      carga(m, e, g, k, dt, face, L) { cada(m, dt, L ? 4 : 12, () => suga(m, g.boca.x + face * 3, g.boca.y + 2, 42, { tipo: 'fumo', s: 3, gira: -face * 5, vida: .5 })); },
      veCarga(e, g, k, t, face, L, camada) {
        if (camada === 'atras') return;
        const x = g.mao.x, y = g.mao.y, pul = .6 + .4 * Math.abs(Math.sin(t * (6 + k * 10)));
        ctx.globalAlpha = .3 * pul * (.4 + .6 * k); disco(x, y, Math.round(4 + k * 4), '#ff7a2a'); ctx.globalAlpha = 1; px(x - 1, y - 1, 3, 3, k > .5 && pul > .8 ? '#fff2a8' : '#ff9a3a');
      },
      solta(m, e, g, face, L) {
        for (let i = 0; i < (L ? 2 : 5); i++) solta(m, { tipo: 'fumo', x: g.boca.x + face * 5, y: g.boca.y + 2, vx: face * aleat(30, 120), vy: aleat(-35, 5), ar: .93, s: 3 + i * .8, vida: 1 });
        rumo(m, g.mao.x, g.mao.y, L ? 2 : 5, face > 0 ? 0 : Math.PI, 1.6, 110, { tipo: 'brasa', g: 200, vida: .5 });
      },
      rastro(m, e, g, dt, L, face) { const d = e.dashDir || face; cada(m, dt, L ? 4 : 12, () => solta(m, { tipo: 'fumo', x: e.x - d * 12, y: g.pe - aleat(15, g.alto * .8), vx: -d * aleat(10, 40), vy: aleat(-20, -5), s: 3, vida: .6 })); }
    },
    nicolas: { // cósmico: estrelas puxadas para a mão, auréola acima da cabeça, estouro de estrelas
      carga(m, e, g, k, dt, face, L) { cada(m, dt, L ? 8 : 26, () => suga(m, g.mao.x, g.mao.y, 56, { tipo: 'estrela', gira: face * 4, vida: .4, cor: Math.random() < .5 ? '#fff0aa' : '#cbb7ff' })); },
      veCarga(e, g, k, t, face, L, camada) {
        if (camada === 'atras') return;
        ctx.globalAlpha = .4 + .5 * k * (.6 + .4 * Math.sin(t * 9)); anel(e.x, g.topo - 7, 11 + k * 3, 3, '#fff0aa', 2); ctx.globalAlpha = .8; anel(e.x, g.topo - 7, 11 + k * 3, 3, '#ffffff', 1, Math.PI * 1.1, Math.PI * 1.5);
        ctx.globalAlpha = .5 + .5 * k; disco(g.mao.x, g.mao.y, Math.round(2 + k * 4), '#cbb7ff'); px(g.mao.x - 1, g.mao.y - 1, 2, 2, '#ffffff');
      },
      solta(m, e, g, face, L) { rumo(m, g.mao.x, g.mao.y, L ? 5 : 12, 0, Math.PI * 2, 200, { tipo: 'estrela', ar: .9, vida: .5 }); },
      vePos(e, g, k, t, face) { ctx.globalAlpha = 1 - k; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .2, r0 = 4 + k * 10, r1 = r0 + (i % 2 ? 6 : 12) * (1 - k * .5); linha(g.mao.x + Math.cos(a) * r0, g.mao.y + Math.sin(a) * r0, g.mao.x + Math.cos(a) * r1, g.mao.y + Math.sin(a) * r1, i % 2 ? '#cbb7ff' : '#fff0aa', 2); } },
      rastro(m, e, g, dt, L, face) { const d = e.dashDir || face; cada(m, dt, L ? 6 : 22, () => solta(m, { tipo: 'estrela', x: e.x - d * aleat(6, 30), y: g.pe - aleat(10, g.alto * .9), vx: -d * 20, vy: aleat(-20, 20), vida: .4, cor: Math.random() < .5 ? '#fff0aa' : '#cbb7ff' })); }
    },
    nikolas: { // nariz de batata: bolha de catarro crescendo no nariz e estourando em respingos
      carga(m, e, g, k, dt, face, L) { if (k > .3) cada(m, dt, L ? 2 : 6, () => solta(m, { tipo: 'gota', x: g.nariz.x, y: g.nariz.y + 4, vy: 20, g: 400, vida: .7, chao: 1 })); },
      veCarga(e, g, k, t, face, L, camada) {
        if (camada === 'atras') return;
        const sc = clamp(g.alto / 68, 1, 3.4), r = Math.max(2, Math.round((1.5 + k * 5) * sc + Math.sin(t * 9) * (k > .2 ? sc * .6 : 0))), x = g.nariz.x + face * r * .6, y = g.nariz.y + r * .45, G = P.catarro;
        ctx.globalAlpha = .4; disco(x, y, r, G[4]); ctx.globalAlpha = .9; anel(x, y, r, r, G[3], 2); // película fina com borda
        ctx.globalAlpha = .55; px(x - r * .2, y + r * .45, r * .7, 2, G[5]);
        ctx.globalAlpha = 1; px(x - r * .5, y - r * .55, Math.max(2, r * .3), 2, G[6]); px(x - r * .6, y - r * .3, 2, 2, G[6]); px(g.nariz.x - 1, g.nariz.y, 3, 3, G[4]);
      },
      solta(m, e, g, face, L) { const sc = clamp(g.alto / 68, 1, 3.4); rumo(m, g.nariz.x + face * 8 * sc, g.nariz.y, L ? 5 : 12, face > 0 ? .3 : Math.PI - .3, 2.4, 160 * Math.sqrt(sc), { tipo: 'gota', g: 520, vida: .75, chao: 1 }); },
      vePos(e, g, k, t, face) { if (k > .6) return; const sc = clamp(g.alto / 68, 1, 3.4), r = (8 + k * 14) * sc; ctx.globalAlpha = 1 - k / .6; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; px(g.nariz.x + face * 8 * sc + Math.cos(a) * r - 1, g.nariz.y + Math.sin(a) * r - 1, 3, 3, i % 2 ? P.catarro[4] : P.catarro[5]); } },
      rastro(m, e, g, dt, L, face) { const d = e.dashDir || face; cada(m, dt, L ? 5 : 16, () => solta(m, { tipo: 'gota', x: e.x - d * g.meia * .5, y: g.pe - aleat(10, g.alto * .6), vx: -d * aleat(10, 50), vy: aleat(-40, 0), g: 480, vida: .6, chao: 1 })); }
    }
  };
  function desenhaRabisco(pts, ox, oy, face, n, e) { // linha de tinta escura com brilho roxo, em pixel (e = escala)
    for (let i = 1; i < Math.min(n, pts.length); i++) { const p0 = pts[i - 1], p1 = pts[i]; linha(ox + p0[0] * face * e, oy + p0[1] * e, ox + p1[0] * face * e, oy + p1[1] * e, P.tinta[1], 3); }
    for (let i = 1; i < Math.min(n, pts.length); i++) { const p0 = pts[i - 1], p1 = pts[i]; linha(ox + p0[0] * face * e, oy + p0[1] * e - 1, ox + p1[0] * face * e, oy + p1[1] * e - 1, P.tinta[3], 1); }
    const u = pts[Math.min(n, pts.length) - 1]; if (u && n < pts.length) { px(ox + u[0] * face * e - 2, oy + u[1] * e - 2, 4, 4, '#ffffff'); }
  }

  const temCorpo = (e) => !!(e && EFEITO[e.efeito || e.type] && !e.conquista); // e.efeito: um chefe emprestado de outra campanha usa os efeitos próprios (Origens)
  // de onde o golpe sai (impactos.js desenha a carga e a saída ali): mão, boca ou nariz; no avanço, o meio do corpo
  const SAIDA = { igor: 'boca', menezes: 'boca', dede: 'boca', nikolas: 'nariz' };
  function origem(e, g) { if (/dash|belly|roll|charge/i.test(String(e.kind || ''))) return { x: e.x, y: g.pe - g.alto * .5 }; const k = SAIDA[e.efeito || e.type]; return k ? g[k] : g.mao; }
  // o Kaique desenha a própria mira (laser vermelho até o alvo); o game.js então não risca a linha genérica
  const mira = (e) => !!(e && e.type === 'kaique' && !e.conquista && e.state === 'windup' && e.kind !== 'dash' && e.kind !== 'monitorReload');
  // chamado pelo boss-fx.js a cada quadro (dt do jogo); face = lado em que o chefe olha
  function atualiza(dt, e, face) {
    if (!temCorpo(e) || e.hp <= 0) return;
    dt = clamp(Number(dt) || 0, 0, .05); const m = memo(e), fx = EFEITO[e.efeito || e.type], L = leve();
    m.face = face || m.face || 1;
    const g = geo(e, m.face);
    if (e.state === 'windup' && m.est !== 'windup') { m.sem = (m.sem + 1) % 9973; m.disparou = false; }
    const atirou = e.visualAttackAt != null && e.visualAttackAt !== m.atk;
    if (atirou || (m.est === 'windup' && e.state !== 'windup' && e.state !== 'dashing' && !m.disparou)) { fx.solta?.(m, e, g, m.face, L); m.pos = 0; m.disparou = true; m.posG = g; const o = origem(e, g); window.Impactos?.solta?.(o.x, o.y, m.face, e.efeito || e.type); }
    // pouso da barriga do Igor e fim do avanço: impacto no chão (só desenho)
    if (m.est !== e.state && window.Impactos) {
      if (m.est === 'bellyAir') window.Impactos.bate(e.x, CHAO, { tipo: 'chao', forca: 3, tema: e.efeito || e.type, largura: g.meia * 1.6 });
      else if (m.est === 'dashing' || m.est === 'bellyRolling') window.Impactos.bate(e.x + (e.dashDir || m.face) * g.meia * .6, CHAO, { tipo: 'chao', forca: 1, tema: e.efeito || e.type });
    }
    m.atk = e.visualAttackAt; m.est = e.state; m.pos += dt;
    if (e.state === 'windup') fx.carga?.(m, e, g, clamp(1 - (e.stateTimer || 0) / (e.windupDuration || 1), 0, 1), dt, m.face, L);
    else if (e.state === 'dashing' || e.state === 'bellyRolling') fx.rastro?.(m, e, g, dt, L, m.face);
    for (const p of m.p) {
      p.vida -= dt;
      if (p.alvo) { const dx = p.alvo.x - p.x, dy = p.alvo.y - p.y; p.x += dx * dt * 7 - dy * dt * (p.gira || 0) * .5; p.y += dy * dt * 7 + dx * dt * (p.gira || 0) * .5; continue; }
      p.vy += p.g * dt; p.vx *= Math.pow(p.ar, dt * 60); p.vy *= Math.pow(p.ar, dt * 60); p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.chao && p.y > CHAO - 2) { p.y = CHAO - 2; p.vy = -p.vy * .25; p.vx *= .5; if (Math.abs(p.vy) < 20) { p.vy = 0; p.g = 0; } }
    }
    if (m.p.length) m.p = m.p.filter((p) => p.vida > 0);
  }
  // camada 'atras' (antes do sprite) ou 'frente' (depois)
  function corpo(c, e, t, camada) {
    if (!c || !temCorpo(e) || e.hp <= 0) return;
    const m = memC.get(e); if (!m) return;
    const fx = EFEITO[e.efeito || e.type], L = leve(); ctx = c; c.save();
    try {
      if (e.state === 'windup' && camada === 'frente' && window.Impactos) { const g = geo(e, m.face), o = origem(e, g); window.Impactos.carga(c, o.x, o.y, clamp(1 - (e.stateTimer || 0) / (e.windupDuration || 1), 0, 1), e.efeito || e.type, t); ctx = c; }
      if (e.state === 'windup' && fx.veCarga) { const g = geo(e, m.face); fx.veCarga(e, g, clamp(1 - (e.stateTimer || 0) / (e.windupDuration || 1), 0, 1), t, m.face, L, camada, m); c.globalAlpha = 1; }
      if (camada === 'frente') {
        const dura = fx.dura || .22;
        if (m.pos < dura && fx.vePos) { fx.vePos(e, m.posG || geo(e, m.face), m.pos / dura, t, m.face, m); c.globalAlpha = 1; }
        for (const p of m.p) { const a = clamp(p.vida / p.max, 0, 1); c.globalAlpha = Math.min(1, a * 2.2); PECA[p.tipo]?.(p, t, a); }
      }
    } finally { c.restore(); }
  }

  window.GolpesChefes = Object.freeze({ tiro, cuida, pilar, aviso, atualiza, corpo, temCorpo, mira, TIROS, PILAR, EFEITO, PONTA, SAIDA, PECA, COR_AVISO });
})();
