/* Impacto dos golpes dos inimigos (campanha 1 e campanha 2), em pixel.
   - Só desenho. Dano, tempo e área de acerto continuam no game.js, no golpes.js e no combate-chefes.js.
   - Só nos golpes dos inimigos, quando batem no chão ou no herói. O chefe atingido pelo herói continua só piscando.
   - Sem texto e sem onomatopeia.
   O que cada batida desenha:
   - clarão em estrela;
   - onda de choque (achatada no chão, redonda no ar);
   - linhas de impacto em volta do herói;
   - rachadura acesa no chão;
   - cacos com a cara de cada chefe (tijolo, moeda, migalha, tinta, catarro, farinha, pixel...);
   - faíscas;
   - poeira rolando;
   - coluna de luz nos golpes mais fortes;
   - tremor, uma pausa curtinha no acerto e um clarão de tela.
   Antes do golpe:
   - carga: anel que fecha, bolinha de energia e um brilho em estrela logo antes de soltar;
   - saída: anel e faíscas na mão, na boca ou no nariz;
   - rastro dos golpes da campanha 2 enquanto voam.
   Ganchos:
   - game.js: hurt, updateHazards, updateShots, atualizarConquista, updateEffects e draw;
   - golpes-chefes.js: saída do golpe, carga, pouso da barriga do Igor e fim do avanço. */
(() => {
  'use strict';
  if (window.Impactos) return;
  const CHAO = 440;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const sai = (k) => 1 - Math.pow(1 - clamp(k, 0, 1), 3);
  const leve = () => !!window.Graphics?.isLite?.();
  let ctx = null, OX = 0, OY = 0, Z = 1; // Z: escala dos cacos (pixel grosso), a partir de OX, OY
  function px(x, y, w, h, cor) { ctx.fillStyle = cor; ctx.fillRect(Math.round(OX + x * Z), Math.round(OY + y * Z), Math.max(1, Math.round(w * Z)), Math.max(1, Math.round(h * Z))); }
  function disco(x, y, r, cor) { r = Math.max(1, r); for (let yy = -r; yy < r; yy += 2) { const m = yy + 1, w = Math.sqrt(Math.max(0, r * r - m * m)); px(x - w, y + yy, w * 2, 2, cor); } }
  // anel: traço contínuo (barato) com contorno escuro e alguns quadradinhos acesos em volta, para ficar com cara de pixel
  function anel(cx, cy, rx, ry, cor, s = 2, de = 0, ate = Math.PI * 2, borda = null) {
    if (rx <= 1 || ry <= .5) return;
    cx = Math.round(cx); cy = Math.round(cy);
    if (borda) { const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * .5; ctx.strokeStyle = borda; ctx.lineWidth = s + 2; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, de, ate); ctx.stroke(); ctx.globalAlpha = a0; }
    ctx.strokeStyle = cor; ctx.lineWidth = s; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, de, ate); ctx.stroke();
    const n = leve() ? 6 : 12; for (let i = 0; i < n; i++) { const a = de + (ate - de) * (i + .5) / n, q = s + 1; px(cx + Math.cos(a) * rx - q / 2, cy + Math.sin(a) * ry - q / 2, q, q, cor); }
  }

  // raio afinando, em quadradinhos (o clarão e as linhas de impacto)
  function raio(x, y, ang, de, ate, grosso, cor) {
    const c = Math.cos(ang), s = Math.sin(ang), n = Math.max(1, Math.ceil((ate - de) / Math.max(2, grosso * .8)));
    for (let j = 0; j <= n; j++) { const d = de + (ate - de) * j / n, g = Math.max(1, grosso * (1 - j / (n + 1))); px(x + c * d - g / 2, y + s * d - g / 2, g, g, cor); }
  }
  // estrela de 8 pontas (4 longas, 4 médias), em duas camadas: uma forma só, barata de desenhar
  function estrela(x, y, tam, achata, cores, giro = 0) {
    for (let camada = 0; camada < 2; camada++) {
      const k = camada ? .58 : 1; ctx.fillStyle = cores[camada]; ctx.beginPath();
      for (let i = 0; i < 16; i++) { const a = giro + i * Math.PI / 8, r = (i % 4 === 0 ? tam : i % 2 === 0 ? tam * .55 : tam * .2) * k, xx = Math.round(x + Math.cos(a) * r), yy = Math.round(y + Math.sin(a) * r * achata); i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
      ctx.closePath(); ctx.fill();
    }
  }
  // linhas de impacto (cunhas finas apontando para o centro)
  function cunhas(x, y, n, giro, r1, r2, larg, cor, filtro) {
    ctx.fillStyle = cor; ctx.beginPath();
    for (let i = 0; i < n; i++) { if (!filtro(i)) continue; const a = giro + i * Math.PI * 2 / n + (i % 2) * .12, c = Math.cos(a), s = Math.sin(a), d1 = r1 + (i % 3) * 4, d2 = d1 + (r2 - r1) * (1 - (i % 3) * .2); ctx.moveTo(Math.round(x + c * d1 - s * larg), Math.round(y + s * d1 + c * larg)); ctx.lineTo(Math.round(x + c * d2), Math.round(y + s * d2)); ctx.lineTo(Math.round(x + c * d1 + s * larg), Math.round(y + s * d1 - c * larg)); ctx.closePath(); }
    ctx.fill();
  }


  // ======================================================================
  // TEMAS: cor, cor clara, tinta escura e os cacos de cada chefe
  // ======================================================================
  const T = (cor, clara, escura, pecas) => ({ cor, clara, escura, pecas });
  const TEMAS = {
    // campanha 1
    freddy: T('#d0663a', '#ffd6a8', '#2e1a12', ['tijolo', 'pedra', 'pedra']),
    reeisBoss: T('#f2c94c', '#fff6c0', '#4a2e06', ['moeda', 'moeda', 'estrela']),
    kaique: T('#e04848', '#ffe6dc', '#3a1414', ['papel', 'papel', 'pedra']),
    igor: T('#e0a848', '#fff0b8', '#4a2a10', ['migalha', 'migalha', 'pedra']),
    arthur: T('#9fdcff', '#ffffff', '#1e3a5a', ['vento', 'vento', 'pedra']),
    marco: T('#a274d6', '#eed4ff', '#160c26', ['tinta', 'tinta', 'papel']),
    menezes: T('#8aa63e', '#e4f0b8', '#141a0c', ['esgoto', 'esgoto', 'pedra']),
    dede: T('#ff8a30', '#ffe39a', '#2c3236', ['brasa', 'brasa', 'fumo']),
    nicolas: T('#7fe6f0', '#fff4b8', '#1e3c64', ['estrela', 'estrela', 'pixel']),
    nikolas: T('#9fd040', '#f4ffd0', '#1a2a08', ['gota', 'gota', 'pedra']),
    giant: T('#e8dcc0', '#ffffff', '#3a3226', ['papel', 'papel', 'pedra']),
    // campanha 2
    creuza: T('#ff96c2', '#ffe4f0', '#3a1426', ['papel', 'confete', 'pedra']),
    tonhao: T('#ffaf43', '#fff0c8', '#221a14', ['oleo', 'pedra', 'faisca']),
    valdomiro: T('#ffcf74', '#fffaf0', '#4a3418', ['farinha', 'farinha', 'migalha']),
    kaua: T('#76efff', '#e8ffff', '#0c2a3a', ['pixel', 'pixel', 'estrela']),
    barao: T('#aede70', '#f0ffd8', '#2a1a0c', ['grao', 'grao', 'folha']),
    breno: T('#ff8268', '#ffe0c8', '#2a0e14', ['confete', 'estrela', 'papel']),
    gemeos: T('#69f1dd', '#fff0ff', '#0e2430', ['pixel', 'pixel', 'confete']),
    fred: T('#ffcb55', '#fff6d8', '#3a2410', ['migalha', 'migalha', 'pedra']),
    jorge: T('#d2aaff', '#f8f0ff', '#1e1030', ['vidro', 'vidro', 'papel']),
    padrao: T('#ffd376', '#fff1bf', '#263b42', ['pedra', 'pedra', 'faisca'])
  };
  function tema(k) {
    if (k && typeof k === 'object') return k;
    if (TEMAS[k]) return TEMAS[k];
    const cor = window.ConquistaCombate?.chefes?.[k]?.cor;
    return cor ? T(cor, '#ffffff', '#1a1a24', ['pixel', 'pedra', 'faisca']) : TEMAS.padrao;
  }

  // ======================================================================
  // ESTADO (tudo com limite: nada cresce sem parar)
  // ======================================================================
  let golpes = [], pecas = [], fendas = [], cargas = new Map();
  let tremorPendente = 0, pausaPendente = 0;
  const tela = { idade: 1, vida: 0, a: 0, cor: '#ffffff', borda: false };
  const LIM = () => leve() ? { g: 8, p: 60, f: 3 } : { g: 12, p: 160, f: 6 };
  function peca(o) {
    const lim = LIM().p; if (pecas.length >= lim) pecas.splice(0, pecas.length - lim + 1);
    const p = Object.assign({ vx: 0, vy: 0, g: 820, ar: 1, vida: .7, s: 2, giro: Math.random() * 6, chao: CHAO, quica: 1 }, o); p.max = p.vida; pecas.push(p);
  }
  function cacos(x, y, n, Tm, tipo, larg, dir, forca) {
    for (let i = 0; i < n; i++) {
      const kind = Tm.pecas[i % Tm.pecas.length]; let vx, vy;
      if (tipo === 'chao') { vx = rnd(-1, 1) * (60 + forca * 45); vy = -rnd(150, 240 + forca * 70); }
      else { const a = dir ? (dir > 0 ? rnd(-1.4, .5) : Math.PI + rnd(-.5, 1.4)) : rnd(0, Math.PI * 2), v = rnd(110, 220 + forca * 40); vx = Math.cos(a) * v; vy = Math.sin(a) * v - 70; }
      const leveza = kind === 'papel' || kind === 'folha' || kind === 'confete' ? .35 : kind === 'brasa' || kind === 'fumo' || kind === 'farinha' ? -.1 : 1;
      peca({ tipo: kind, T: Tm, z: 2, x: x + (larg ? rnd(-larg, larg) * .4 : rnd(-4, 4)), y: y - 3, vx, vy, g: 820 * leveza, ar: leveza < .5 ? .965 : .995, vida: rnd(.55, .95) + (leveza < .5 ? .4 : 0), s: rnd(2, 4), chao: tipo === 'chao' ? y : CHAO });
    }
  }
  function faiscas(x, y, n, Tm, tipo, dir, forca) {
    for (let i = 0; i < n; i++) {
      let a;
      if (tipo === 'chao') a = -Math.PI / 2 + rnd(-1.25, 1.25);
      else if (dir) a = (dir > 0 ? 0 : Math.PI) + rnd(-1.1, 1.1);
      else a = rnd(0, Math.PI * 2);
      const v = rnd(230, 400 + forca * 70);
      peca({ tipo: 'faisca', x, y: y - 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 620, ar: .93, vida: rnd(.16, .32), cor: i % 3 ? Tm.clara : '#ffffff', quica: 0 });
    }
  }
  function poeira(x, y, n, Tm, forca, larg) {
    for (let k = 0; k < n; k++) {
      const lado = k % 2 ? 1 : -1;
      peca({ tipo: 'nuvem', x: x + lado * (rnd(2, 10) + larg * .35), y: y - rnd(5, 9), vx: lado * rnd(50, 110 + forca * 40), vy: -rnd(4, 22), g: 0, ar: .9, s: rnd(2.5, 4) + forca * .6, vida: rnd(.42, .7), cor: k % 3 === 0 ? Tm.clara : '#d8c8a8', quica: 0 });
    }
  }
  function fenda(x, y, forca, larg, Tm) {
    const lim = LIM().f; if (fendas.length >= lim) fendas.shift();
    const ramos = [], nr = 2 + forca;
    for (let r = 0; r < nr; r++) {
      const lado = r % 2 ? 1 : -1, comp = (24 + forca * 18 + larg * .3) * rnd(.65, 1.1);
      let cx = x + lado * rnd(0, larg * .25), cy = y + rnd(0, 3), d = 0; const pts = [[cx, cy]];
      while (d < comp) {
        const passo = rnd(5, 10); d += passo; cx += lado * passo; cy = clamp(cy + rnd(-2.5, 3.2), y - 2, y + 14); pts.push([cx, cy]);
        if (Math.random() < .22 && ramos.length < nr + 5) { let bx = cx, by = cy; const br = [[bx, by]]; for (let j = 0; j < 3; j++) { bx += lado * rnd(3, 7); by = clamp(by + rnd(1, 4), y - 2, y + 16); br.push([bx, by]); } ramos.push(br); }
      }
      ramos.push(pts);
    }
    fendas.push({ x, y, ramos, idade: 0, vida: 1.8, T: Tm, forca, larg });
  }

  // ======================================================================
  // BATER: tipo 'chao' (golpe no chão), 'jogador' (acertou o herói) ou 'ar' (some no ar)
  //   o.forca 1..3, o.tema (chefe), o.largura (área inteira do golpe), o.de (x de quem bateu)
  //   devolve o tremor sugerido (o game.js decide se usa)
  // ======================================================================
  function bate(x, y, o = {}) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return 0;
    const L = leve(), tipo = o.tipo === 'jogador' || o.tipo === 'ar' ? o.tipo : 'chao', forca = clamp(Math.round(o.forca || 1), 1, 3), Tm = tema(o.tema), larg = clamp(Number(o.largura) || 0, 0, 320);
    const dir = o.de == null ? 0 : (x >= o.de ? 1 : -1);
    const lim = LIM().g; if (golpes.length >= lim) golpes.shift();
    golpes.push({ x, y, tipo, forca, T: Tm, larg, dir, idade: 0, vida: tipo === 'chao' ? .6 + .1 * forca : tipo === 'jogador' ? .5 : .34 + .05 * forca, giro: Math.random() * Math.PI / 4 });
    const base = tipo === 'ar' ? 2 : 4;
    cacos(x, y, (L ? base / 2 : base) + forca * (L ? 1 : 3) + Math.round(larg / 50), Tm, tipo, larg, dir, forca);
    faiscas(x, y, (L ? 2 : 4) + forca * (L ? 1 : 3), Tm, tipo, dir, forca);
    if (tipo === 'chao') { poeira(x, y, (L ? 2 : 3) + forca * (L ? 0 : 1), Tm, forca, larg); if (forca >= 2 && !L) fenda(x, y, forca, larg, Tm); }
    if (tipo === 'jogador') Object.assign(tela, { idade: 0, vida: .26, a: .16 + .05 * forca, cor: Tm.cor, borda: true });
    else if (forca >= 3) Object.assign(tela, { idade: 0, vida: .2, a: .16, cor: Tm.clara, borda: false });
    const tremor = tipo === 'jogador' ? 6 + forca * 1.5 : tipo === 'chao' ? 1.5 + forca * 2 + (larg > 120 ? 1.5 : 0) : forca;
    tremorPendente = Math.max(tremorPendente, tremor);
    if (tipo === 'jogador' && forca >= 2) pausaPendente = Math.max(pausaPendente, .035 + .015 * forca);
    else if (tipo === 'chao' && forca >= 3) pausaPendente = Math.max(pausaPendente, .045);
    return tremor;
  }
  // saída do golpe: anel e faíscas na mão (ou boca) de quem atira
  function solta(x, y, dir, temaChefe) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    const Tm = tema(temaChefe), lim = LIM().g; if (golpes.length >= lim) golpes.shift();
    golpes.push({ x, y, tipo: 'saida', forca: 1, T: Tm, larg: 0, dir: dir < 0 ? -1 : 1, idade: 0, vida: .24, giro: Math.random() });
    for (let i = 0; i < (leve() ? 2 : 5); i++) { const a = (dir < 0 ? Math.PI : 0) + rnd(-.7, .7), v = rnd(180, 320); peca({ tipo: 'faisca', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 300, ar: .9, vida: rnd(.12, .22), cor: i % 2 ? Tm.clara : '#ffffff', quica: 0 }); }
    tremorPendente = Math.max(tremorPendente, 1);
  }

  function atualizar(dt) {
    dt = clamp(Number(dt) || 0, 0, .05);
    for (const g of golpes) g.idade += dt; if (golpes.length) golpes = golpes.filter((g) => g.idade < g.vida);
    for (const f of fendas) f.idade += dt; if (fendas.length) fendas = fendas.filter((f) => f.idade < f.vida);
    for (const p of pecas) {
      p.vida -= dt; p.vy += p.g * dt; const k = Math.pow(p.ar, dt * 60); p.vx *= k; p.vy *= k; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.quica && p.g > 0 && p.y > p.chao - 2) { p.y = p.chao - 2; if (Math.abs(p.vy) < 60) { p.vy = 0; p.vx *= .6; p.g = 0; } else { p.vy = -p.vy * .32; p.vx *= .6; } }
    }
    if (pecas.length) pecas = pecas.filter((p) => p.vida > 0);
    tela.idade += dt;
    for (const [k, c] of cargas) if ((c.parada += dt) > .2) cargas.delete(k);
  }
  function tremor() { const t = tremorPendente; tremorPendente = 0; return t; }
  function pausa() { const t = pausaPendente; pausaPendente = 0; return t; }
  function limpar() { golpes = []; pecas = []; fendas = []; cargas.clear(); tremorPendente = 0; pausaPendente = 0; tela.idade = 1; tela.vida = 0; }

  // ======================================================================
  // DESENHO
  // ======================================================================
  const PECA = {
    pedra(p) { px(p.x - 2, p.y - 2, 5, 4, '#2e2824'); px(p.x - 1, p.y - 1, 3, 2, '#948a7e'); px(p.x - 1, p.y - 1, 1, 1, '#e2d8ca'); },
    tijolo(p, t) { const v = Math.floor((t + p.giro) * 14) % 2, w = v ? 4 : 6, h = v ? 6 : 4; px(p.x - w / 2, p.y - h / 2, w, h, '#3a1a10'); px(p.x - w / 2 + 1, p.y - h / 2 + 1, w - 2, h - 2, '#c4562e'); px(p.x - w / 2 + 1, p.y - h / 2 + 1, w - 2, 1, '#e2865a'); },
    moeda(p, t) { const w = [5, 4, 1, 4][Math.floor((t + p.giro) * 16) % 4]; px(p.x - w / 2, p.y - 3, w, 5, '#8a6210'); if (w > 1) px(p.x - w / 2 + (w > 2 ? 1 : 0), p.y - 2, Math.max(1, w - 2), 3, '#f2c94c'); if (w > 3) px(p.x - 1, p.y - 2, 1, 1, '#fff6c0'); },
    papel(p, t, a, Tm) { const v = Math.floor((t + p.giro) * 9) % 3, w = [6, 4, 2][v], h = [4, 5, 5][v]; px(p.x - w / 2, p.y - h / 2, w, h, '#f6f1e2'); if (w > 2) px(p.x - w / 2, p.y, w, 1, Tm.cor); },
    migalha(p, t, a, Tm) { px(p.x - 1, p.y - 1, p.s, p.s, Tm.cor); px(p.x - 1, p.y - 1, 1, 1, Tm.clara); },
    tinta(p) { px(p.x - 1, p.y - 2, 3, 4, '#2e1848'); px(p.x, p.y - 1, 1, 2, '#9d6ec7'); },
    esgoto(p) { px(p.x - 1, p.y - 2, 3, 3, '#6a7a36'); px(p.x - 1, p.y - 2, 1, 1, '#dfe8c0'); },
    gota(p) { px(p.x - 2, p.y - 2, 4, 4, '#3e5a14'); px(p.x - 1, p.y - 2, 3, 3, '#a2c946'); px(p.x - 1, p.y - 2, 1, 1, '#f6ffd6'); },
    oleo(p) { px(p.x - 2, p.y - 2, 4, 4, '#14100c'); px(p.x - 1, p.y - 2, 1, 1, '#ffaf43'); },
    brasa(p, t) { px(p.x - 1, p.y - 1, 2, 2, Math.floor((t + p.giro) * 20) % 2 ? '#ffd36b' : '#ff7a2a'); },
    fumo(p, t, a) { ctx.globalAlpha *= .45; disco(p.x, p.y, Math.round(2 + (1 - a) * 5), '#b8c3c0'); },
    farinha(p, t, a) { ctx.globalAlpha *= .7; disco(p.x, p.y, Math.round(1 + (1 - a) * 4), '#fffaf0'); },
    estrela(p, t, a, Tm) { const s = Math.floor((t + p.giro) * 10) % 2 ? 2 : 1, c = Tm.clara; px(p.x - s, p.y, s * 2 + 1, 1, c); px(p.x, p.y - s, 1, s * 2 + 1, c); px(p.x, p.y, 1, 1, '#ffffff'); },
    vento(p) { const v = Math.hypot(p.vx, p.vy) || 1; for (let i = 0; i < 8; i += 2) px(p.x - p.vx / v * i, p.y - p.vy / v * i, 2, 1, i < 3 ? '#ffffff' : '#cfeeff'); },
    pixel(p, t, a, Tm) { const pula = Math.floor((t + p.giro) * 18) % 5 === 0 ? 2 : 0; px(p.x - 2 + pula, p.y - 2, 4, 4, Tm.escura); px(p.x - 1 + pula, p.y - 1, 2, 2, Math.floor((t + p.giro) * 12) % 2 ? Tm.cor : Tm.clara); },
    confete(p, t) { const cores = ['#ff96c2', '#ffe36b', '#76efff', '#aede70', '#ff8268'], v = Math.floor((t + p.giro) * 12) % 2; px(p.x - 1, p.y - 1, v ? 3 : 1, v ? 1 : 3, cores[Math.floor(p.giro * 10) % cores.length]); },
    grao(p) { px(p.x - 2, p.y - 1, 4, 3, '#3a2010'); px(p.x - 1, p.y - 1, 2, 1, '#8a5a30'); },
    folha(p, t) { const v = Math.floor((t + p.giro) * 8) % 2; px(p.x - 2, p.y - 1, v ? 4 : 2, v ? 2 : 3, '#5a9a30'); px(p.x - 1, p.y - 1, 1, 1, '#c8f08a'); },
    vidro(p, t, a, Tm) { const v = Math.floor((t + p.giro) * 10) % 3; px(p.x - 1, p.y - 2, v === 1 ? 4 : 2, v === 2 ? 2 : 4, Tm.cor); px(p.x - 1, p.y - 2, 1, 1, '#ffffff'); },
    faisca(p) { const v = Math.hypot(p.vx, p.vy) || 1, n = clamp(v / 40, 2, 9); for (let i = 0; i < n; i += 1.5) px(p.x - p.vx / v * i, p.y - p.vy / v * i, i < 2 ? 2 : 1, i < 2 ? 2 : 1, i < 3 ? '#ffffff' : (p.cor || '#fff1bf')); },
    nuvem(p, t, a) { // tufo de poeira em pixel: cruz arredondada com contorno, crescendo enquanto some
      const r = Math.max(2, Math.round(p.s * (1 + (1 - a) * .9))), q = Math.round(r * .6), cor = p.cor || '#d8c8a8'; ctx.globalAlpha *= .72;
      px(p.x - r - 1, p.y - q - 1, r * 2 + 2, q * 2 + 2, '#6a5a46'); px(p.x - q - 1, p.y - r - 1, q * 2 + 2, r * 2 + 2, '#6a5a46');
      px(p.x - r, p.y - q, r * 2, q * 2, cor); px(p.x - q, p.y - r, q * 2, r * 2, cor); px(p.x - q, p.y - r + 1, Math.max(2, q), 2, '#fff6e0'); }
  };

  function desenhaFenda(f) {
    const k = f.idade / f.vida, some = k > .7 ? (1 - k) / .3 : 1, brilho = clamp(1 - f.idade / .55, 0, 1), Tm = f.T;
    // marca afundada no chão
    ctx.globalAlpha = .32 * some; const rx = 16 + f.forca * 7 + f.larg * .25;
    for (let yy = 0; yy < 6; yy += 2) { const w = rx * Math.sqrt(1 - Math.pow((yy - 2) / 4, 2)); px(f.x - w, f.y + yy, w * 2, 2, '#1a120c'); }
    for (const r of f.ramos) {
      ctx.globalAlpha = .85 * some;
      traco(r, 2, Tm.escura);
      if (brilho > 0) { ctx.globalAlpha = Math.min(1, brilho * 1.4) * some; traco(r, brilho > .45 ? 2 : 1, brilho > .6 ? Tm.clara : Tm.cor); if (r.length > 2) traco(r, 1, '#ffffff', 3); }
    }
    if (brilho > 0) { ctx.globalAlpha = .35 * brilho * some; px(f.x - rx, f.y - 1, rx * 2, 2, Tm.cor); }
    ctx.globalAlpha = 1;
  }
  function traco(r, s, cor, ate = r.length) { ctx.strokeStyle = cor; ctx.lineWidth = s; ctx.lineCap = 'square'; ctx.lineJoin = 'miter'; ctx.beginPath(); const o = s % 2 ? .5 : 0; ctx.moveTo(Math.round(r[0][0]) + o, Math.round(r[0][1]) + o); for (let i = 1; i < ate; i++) ctx.lineTo(Math.round(r[i][0]) + o, Math.round(r[i][1]) + o); ctx.stroke(); }

  function desenhaGolpe(g, t) {
    const k = g.idade / g.vida, Tm = g.T, f = g.forca, chao = g.tipo === 'chao';
    // 1) clarão em estrela: branco, depois cor clara, depois só os raios
    const fl = g.idade;
    if (fl < .15) {
      const fase = fl < .045 ? 0 : fl < .1 ? 1 : 2, tam = (g.tipo === 'saida' ? 10 : 14 + f * 8) * (g.tipo === 'jogador' ? 1.35 : 1) * (1 + fase * .18);
      const cores = fase === 0 ? ['#ffffff', '#ffffff'] : fase === 1 ? [Tm.clara, '#ffffff'] : [Tm.cor, Tm.clara];
      ctx.globalAlpha = fase === 2 ? .75 : 1;
      estrela(g.x, chao ? g.y - 6 : g.y, tam, chao ? .55 : 1, cores, g.giro);
      ctx.globalAlpha = 1;
    }
    // 2) coluna de luz nos golpes mais fortes
    if (chao && f >= 3 && g.idade < .3) { const a = 1 - g.idade / .3, w = Math.max(2, 22 * a); ctx.globalAlpha = .55 * a; px(g.x - w / 2, g.y - 220, w, 220, Tm.clara); ctx.globalAlpha = .9 * a; px(g.x - w / 6, g.y - 220, Math.max(1, w / 3), 220, '#ffffff'); ctx.globalAlpha = 1; }
    // 3) onda de choque
    if (g.tipo === 'saida') { const R = 6 + sai(k) * 26; ctx.globalAlpha = 1 - k; anel(g.x, g.y, R, R * .8, Tm.clara, 2); ctx.globalAlpha = 1; return; }
    const Rmax = chao ? 50 + f * 26 + g.larg * .5 : 28 + f * 16, R = sai(k) * Rmax, esp = Math.max(2, Math.round((f + 3) * (1 - k)));
    ctx.globalAlpha = clamp(1.15 - k, 0, 1);
    if (chao) {
      if (k < .22) { ctx.globalAlpha = (.22 - k) * 2.2; for (let yy = -3; yy <= 3; yy += 2) { const w = R * Math.sqrt(1 - (yy * yy) / 16); px(g.x - w, g.y + yy, w * 2, 2, Tm.clara); } ctx.globalAlpha = clamp(1.15 - k, 0, 1); }
      anel(g.x, g.y, R, R * .16, k < .3 ? '#ffffff' : Tm.clara, esp + 1, 0, Math.PI * 2, Tm.escura);
      anel(g.x, g.y, R * .68, R * .11, Tm.cor, esp);
      if (k < .45) { ctx.globalAlpha = (.45 - k) * 1.2; anel(g.x, g.y - 2, R * .78, R * .5, Tm.clara, 2, Math.PI * 1.08, Math.PI * 1.92); }
      // riscos rasantes saindo pelo chão
      ctx.globalAlpha = clamp(1 - k * 1.4, 0, 1);
      for (let i = 0; i < 3; i++) for (const lado of [-1, 1]) { const x0 = g.x + lado * (R * .5 + i * 6), y0 = g.y - 3 - i * 3; px(lado > 0 ? x0 : x0 - (14 - i * 3), y0, 14 - i * 3, 1, i ? Tm.clara : '#ffffff'); }
    } else {
      anel(g.x, g.y, R, R, k < .3 ? '#ffffff' : Tm.clara, esp + 1, 0, Math.PI * 2, Tm.escura);
      anel(g.x, g.y, R * .62, R * .62, Tm.cor, esp);
    }
    // 4) linhas de impacto em volta do herói
    if (g.tipo === 'jogador' && k < .55) {
      const q = k / .55; ctx.globalAlpha = 1 - q;
      const r1 = 24 + q * 26, r2 = r1 + 30 * (1 - q);
      cunhas(g.x, g.y, 12, g.giro * 3, r1, r2, 2, Tm.clara, (i) => i % 3 !== 0); cunhas(g.x, g.y, 12, g.giro * 3, r1, r2, 2.5, '#ffffff', (i) => i % 3 === 0);
    }
    ctx.globalAlpha = 1;
  }

  function desenhar(c, camada = 'frente') {
    if (!c) return; ctx = c; c.save();
    try {
      c.imageSmoothingEnabled = false;
      const t = performance.now() / 1000;
      if (camada === 'atras') { for (const f of fendas) desenhaFenda(f); return; }
      for (const g of golpes) desenhaGolpe(g, t);
      for (const p of pecas) { const a = clamp(p.vida / p.max, 0, 1); c.globalAlpha = Math.min(1, a * 2.4); if (p.z > 1) { const ox = p.x, oy = p.y; OX = Math.round(ox); OY = Math.round(oy); Z = p.z; p.x = 0; p.y = 0; PECA[p.tipo]?.(p, t, a, p.T || TEMAS.padrao); p.x = ox; p.y = oy; OX = OY = 0; Z = 1; }
        else PECA[p.tipo]?.(p, t, a, p.T || TEMAS.padrao); }
    } finally { c.restore(); }
  }

  // clarão de tela (depois do mundo, fora da câmera)
  function desenharTela(c, W, H, calmo) {
    if (!c || tela.idade >= tela.vida) return;
    const k = tela.idade / tela.vida, a = tela.a * Math.pow(1 - k, 2) * (calmo ? .35 : 1); if (a <= .01) return;
    ctx = c; c.save();
    try {
      if (tela.borda) {
        // moldura acesa nas bordas, em degraus de pixel
        for (let i = 0; i < 4; i++) { const e = 10 + i * 12; c.globalAlpha = a * (1.4 - i * .3); c.fillStyle = tela.cor; c.fillRect(-20, -20, W + 40, e + 20 - i * 12); c.fillRect(-20, H - e + i * 12, W + 40, e + 20); c.fillRect(-20, -20, e + 20 - i * 12, H + 40); c.fillRect(W - e + i * 12, -20, e + 20, H + 40); }
        c.globalAlpha = a * .35; c.fillStyle = tela.cor; c.fillRect(-20, -20, W + 40, H + 40);
      } else { c.globalAlpha = a; c.fillStyle = tela.cor; c.fillRect(-20, -20, W + 40, H + 40); }
    } finally { c.restore(); }
  }

  // carga do golpe: anel que fecha, energia juntando e um brilho em estrela no fim
  function carga(c, x, y, k, temaChefe, t, chave) {
    if (!c || !Number.isFinite(x) || !Number.isFinite(y)) return;
    k = clamp(k, 0, 1); const Tm = tema(temaChefe), L = leve(); ctx = c; c.save();
    try {
      c.imageSmoothingEnabled = false;
      const r = 8 + 40 * (1 - sai(k)), n = L ? 10 : 18, gira = t * 4;
      c.globalAlpha = .3 + .55 * k;
      for (let i = 0; i < n; i++) { const a = gira + i * Math.PI * 2 / n, s = i % 3 === 0 ? 3 : 2; px(x + Math.cos(a) * r - s / 2, y + Math.sin(a) * r * .85 - s / 2, s, s, i % 3 === 0 ? '#ffffff' : Tm.cor); }
      if (!L) for (let i = 0; i < 4; i++) { const a = -gira * .7 + i * Math.PI / 2 + .4, d0 = r + 14, d1 = r + 4; c.globalAlpha = .5 * k; raio(x, y, a, d1, d0, 2, Tm.clara); }
      const pisca = Math.floor(t * 20) % 2, nucleo = 2 + 5 * k + (pisca ? 1 : 0);
      c.globalAlpha = .35 + .5 * k; disco(x, y, nucleo + 3, Tm.cor);
      c.globalAlpha = .7 + .3 * k; disco(x, y, nucleo, Tm.clara); px(x - 1, y - 1, 2, 2, '#ffffff');
      if (k > .82) { const q = (k - .82) / .18, len = 5 + 22 * q; c.globalAlpha = 1; for (let i = 0; i < 4; i++) raio(x, y, i * Math.PI / 2 + Math.PI / 4 * (pisca ? 0 : .08), 0, i % 2 ? len * .7 : len, 3, '#ffffff'); }
    } finally { c.restore(); }
    if (chave != null) cargas.set(chave, { parada: 0 });
  }

  // rastro dos golpes da campanha 2 enquanto voam (fica atrás do desenho do golpe e não marca área nova)
  function rastrosC2(c, f) {
    if (!c || !f || f.estado !== 'firing' || f.estrada || leve()) return;
    const ponto = window.ConquistaCombate?.ponto; if (!ponto) return;
    const Tm = tema(f.slug); ctx = c; c.save();
    try {
      c.imageSmoothingEnabled = false;
      for (const o of f.objetos || []) {
        if (o.area || o.piloto || o.corpo || o.fim || !o.dur) continue;
        const tt = (f.tempo - o.atraso) / o.dur; if (tt <= 0 || tt > 1) continue;
        const r = clamp(Math.min(o.rx || 8, o.ry || 8), 3, 14);
        for (let i = 1; i <= 6; i++) {
          const ti = (f.tempo - o.atraso - i * .022) / o.dur; if (ti < 0) break;
          const p = ponto(o, ti), s = Math.max(2, Math.round(r * 1.4 * (1 - i / 7)));
          c.globalAlpha = .38 * (1 - i / 7); px(p.x - s / 2, p.y - s / 2, s, s, i < 3 ? Tm.clara : Tm.cor);
        }
      }
    } finally { c.restore(); }
  }

  window.Impactos = Object.freeze({ bate, solta, carga, atualizar, desenhar, desenharTela, rastrosC2, tremor, pausa, limpar, tema, TEMAS,
    estado: () => ({ golpes: golpes.length, pecas: pecas.length, fendas: fendas.length, tela: tela.idade < tela.vida }) });
})();
