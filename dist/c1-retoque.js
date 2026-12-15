/* Da Roça Adventure · retoque dos cenários da Campanha 1.
   Pedido do dono (13/12): "redesenhe todos os cenários do c1 pra melhorar ele, mas melhorando, não criando um novo".
   Nada aqui troca o desenho original: o mesmo cenário, nos mesmos lugares, ganha por cima
   - textura no chão em corte (terra com raiz, pedra e camadas; laje com mancha, chiclete, rachadura e folha caída);
   - reboco, mancha de umidade, encardido e sombra de contato na base das paredes;
   - reflexo no piso encerado dos interiores;
   - vida: pólen e poeira no ar, sombra de nuvem passando, bando de passarinhos, vaga-lumes e mariposas nas lâmpadas
     à noite, brilho na água;
   - uma frente baixa de capim e pedra que passa mais rápido que o chão (1,25x), só nos lugares de terra.
   Entra pelo gancho HdMaps.retocar (depois do desenho do cenário, antes das folhas e da luz) e por
   C1Retoque.frente (chamado pelo game.js depois dos personagens). Modo BAIXA: só a textura guardada. */
(() => {
  'use strict';
  const H = window.HdMaps; if (!H?.retocar || !H.kit) return;
  const K = H.kit, { R, ell, mk, hash, LH, FLOOR } = K;
  const lite = () => !!window.Graphics?.isLite?.();
  const calmo = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  const cl = (v) => Math.max(0, Math.min(1, v));
  const largura = (scene) => scene >= 40 ? Math.ceil((window.LugaresC1?.largura?.(scene) || 2400) / 2) + 40 : K.worldW(scene);
  const vaos = (scene) => (window.WorldData?.gaps?.[scene] || []).map(([x, w]) => [x / 2 - 3, (x + w) / 2 + 3]);
  const noVao = (V, ax, w = 0) => { for (const [a, b] of V) if (ax + w > a && ax < b) return true; return false; };
  // dia de sol (0..1) e noite (0..1) a partir da hora do DayTime
  const sol = (s) => (s.sunT === null || s.sunT === undefined) ? 0 : cl(Math.sin(s.sunT * Math.PI) * 1.4) * (1 - (s.night || 0));
  const noite = (s) => cl(((s.night || 0) - .12) * 1.4);
  const chuva = () => { try { const w = window.Weather?.state?.() || {}; return (w.rain || 0) + (w.snow || 0); } catch (e) { return 0; } };

  /* ------------------------------------------------------------ como cada cenário é retocado
     solo: tipo da textura do chão em corte (y 220 a 270)
     parede: [y0, y1] faixa de parede com reboco e encardido; ao: y da sombra de contato no pé da parede
     reflexo: força do reflexo no piso; ar: 'polen' | 'poeira'; nuvem: sombra de nuvem; aves: passarinhos;
     vagalume, mariposa, agua: [y0, y1] da água com brilho; frente: capim e pedra na frente (1,25x) */
  const CFG = {
    0: { solo: 'terra', ar: 'polen', nuvem: 1, aves: 1, vagalume: 1, mariposa: 1, frente: 'campo', agua: [228, 268] },
    1: { solo: 'laje', parede: [118, 219], ao: 220, ar: 'polen', nuvem: 1, aves: 1, mariposa: 1 },
    2: { solo: 'piso', parede: [96, 219], ao: 220, reflexo: .16, ar: 'poeira', teto: 1, brilho: 1 },
    3: { solo: 'laje', ar: 'polen', nuvem: 1, aves: 1, mariposa: 1 },
    4: { solo: 'laje', ar: 'polen', nuvem: 1, aves: 1, mariposa: 1, agua: [128, 160] },
    5: { solo: 'laje', ar: 'polen', nuvem: 1, aves: 1, mariposa: 1 },
    7: { solo: 'terra', ar: 'polen', nuvem: 1, aves: 1, vagalume: 1, mariposa: 1, frente: 'campo' },
    8: { solo: 'piso', parede: [20, 190], ao: 214, reflexo: .28, ar: 'poeira', teto: 1, brilho: 1, janelas: { chao: 220, lista: [2, 3, 4, 5, 7, 8].map((i) => [163 + 219 * i, 64]) } },
    9: { solo: 'laje', parede: [118, 219], ao: 220, ar: 'polen', nuvem: 1, aves: 1, mariposa: 1 },
    10: { solo: 'piso', parede: [20, 190], reflexo: .14, ar: 'poeira', teto: 1, brilho: 1, janelas: { chao: 168, lista: [0, 1, 2, 3, 4, 5, 6].map((i) => [62 + 330 * i, 103]) } },
    40: { solo: 'concreto', parede: [36, 219], ao: 220, reflexo: .08, ar: 'poeira', teto: 1, brilho: 1, janelas: { chao: 220, lista: [300, 560, 820, 1080].map((x) => [x, 60]) } },
    41: { solo: 'piso', reflexo: .12, ar: 'poeira', teto: 1, brilho: 1 },
    42: { solo: 'terra', ar: 'polen', nuvem: 1, aves: 1, vagalume: 1, mariposa: 1, frente: 'campo', agua: [146, 182] }
  };

  /* ------------------------------------------------------------ chão em corte (guardado, desenhado uma vez) */
  const SOLO = {};
  function pedra(c, x, y, w, h, base, luz, sombra) { ell(c, x, y, w, h, sombra); ell(c, x, y - 1, w - 1, h - 1, base); R(c, Math.round(x - w / 2), Math.round(y - h + 1), Math.max(1, Math.round(w * .6)), 1, luz); }
  function raiz(c, x, y, n, seed, cor) { let px = x, py = y; for (let k = 0; k < n; k++) { R(c, Math.round(px), Math.round(py), 1, 2, cor); py += 1 + (hash(seed + k) > .7 ? 1 : 0); px += hash(seed * 3 + k) > .66 ? 1 : hash(seed * 5 + k) > .5 ? -1 : 0; if (k > 4 && hash(seed + k * 7) > .86) { R(c, Math.round(px) + 1, Math.round(py), 2, 1, cor); } } }
  function buildSolo(scene) {
    const tipo = CFG[scene].solo, W = largura(scene), [cv, c] = mk(W, 50), V = vaos(scene), n = (k) => Math.round(W * k);
    const livre = (x, w = 4) => !noVao(V, x, w);
    if (tipo === 'terra') {
      // húmus escuro logo embaixo da grama, pontilhado
      for (let x = 0; x < W; x++) { if (!livre(x, 1)) continue; for (let y = 3; y < 9; y++) if (((x + y) & 1) === 0 && hash(x * 7 + y) < (9 - y) / 7) R(c, x, y, 1, 1, 'rgba(40,22,10,.32)'); }
      // camadas da terra: faixas onduladas mais escuras e mais claras
      for (const [y0, cor, amp] of [[17, 'rgba(60,34,16,.22)', 2], [29, 'rgba(255,220,170,.10)', 3], [41, 'rgba(50,28,14,.26)', 2]]) for (let x = 0; x < W; x += 2) { if (!livre(x, 2)) continue; const y = y0 + Math.round(Math.sin(x * .021 + y0) * amp + Math.sin(x * .07) * 1); R(c, x, y, 2, 1, cor); if (((x >> 1) & 1) === 0) R(c, x, y + 1, 2, 1, cor); }
      // raízes descendo da grama
      for (let i = 0; i < n(1 / 22); i++) { const x = Math.floor(hash(i + 3101) * W); if (!livre(x, 3)) continue; raiz(c, x, 3, 6 + Math.floor(hash(i + 3102) * 12), i * 13, hash(i) > .5 ? 'rgba(52,30,14,.6)' : 'rgba(84,52,26,.5)'); }
      // pedras enterradas com luz em cima e sombra embaixo
      for (let i = 0; i < n(1 / 26); i++) { const x = hash(i + 3201) * W, y = 12 + hash(i + 3202) * 34, w = 2 + Math.floor(hash(i + 3203) * 5), h = 1 + Math.floor(w * .6); if (!livre(x - w, w * 2)) continue; const tom = hash(i + 3204);
        pedra(c, x, y, w, h, tom > .6 ? '#8a7a66' : tom > .3 ? '#7a6a58' : '#9a8e7c', tom > .6 ? '#b8a890' : '#a89884', '#4a3a2a'); }
      // cascalho miúdo
      for (let i = 0; i < n(.5); i++) { const x = Math.floor(hash(i + 3301) * W), y = 6 + Math.floor(hash(i + 3302) * 43); if (!livre(x, 1)) continue; R(c, x, y, 1, 1, i % 3 ? 'rgba(255,236,200,.18)' : 'rgba(30,16,8,.25)'); }
      // achados da roça: caco de telha, tampinha, minhoca, osso de galinha
      for (let i = 0; i < n(1 / 160); i++) { const x = Math.round(hash(i + 3401) * W), y = 14 + Math.round(hash(i + 3402) * 30), k = i % 4; if (!livre(x, 8)) continue;
        if (k === 0) { R(c, x, y, 6, 2, '#a8563a'); R(c, x + 1, y - 1, 4, 1, '#c87250'); R(c, x, y + 2, 6, 1, '#6a2e1e'); }
        else if (k === 1) { R(c, x, y, 3, 2, '#c8b040'); R(c, x, y, 3, 1, '#f0dc78'); }
        else if (k === 2) { for (let j = 0; j < 6; j++) R(c, x + j, y + (j % 3 === 1 ? 1 : 0), 1, 1, '#c87a7a'); R(c, x + 5, y, 1, 1, '#e8a0a0'); }
        else { R(c, x, y, 7, 1, '#e8dcc0'); R(c, x - 1, y - 1, 2, 3, '#e8dcc0'); R(c, x + 6, y - 1, 2, 3, '#e8dcc0'); R(c, x, y + 1, 7, 1, 'rgba(60,40,20,.35)'); } }
    } else if (tipo === 'laje' || tipo === 'concreto') {
      // luz no canto da laje e sombra logo abaixo (borda com volume)
      for (let x = 0; x < W; x += 2) { if (!livre(x, 2)) continue; R(c, x, 0, 2, 1, 'rgba(255,255,255,.16)'); if ((x >> 1) & 1) R(c, x, 4, 2, 1, 'rgba(20,24,30,.14)'); R(c, x, 5, 2, 1, 'rgba(20,24,30,.08)'); }
      // manchas encardidas em pontilhado
      for (let i = 0; i < n(1 / 38); i++) { const cx = hash(i + 4101) * W, cy = 10 + hash(i + 4102) * 36, rx = 4 + hash(i + 4103) * 12, ry = 2 + hash(i + 4104) * 4; if (!livre(cx - rx, rx * 2)) continue;
        for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) { const d = (x * x) / (rx * rx) + (y * y) / (ry * ry); if (d < 1 && ((Math.round(cx + x) + Math.round(cy + y)) & 1) === 0 && hash(i * 31 + x * 7 + y * 13) > d * .7) R(c, Math.round(cx + x), Math.round(cy + y), 1, 1, i % 4 === 0 ? 'rgba(70,60,40,.14)' : 'rgba(30,30,40,.10)'); } }
      // chiclete grudado (preto com brilho) e tampinha
      for (let i = 0; i < n(1 / 48); i++) { const x = Math.round(hash(i + 4201) * W), y = 8 + Math.round(hash(i + 4202) * 38); if (!livre(x, 3)) continue; if (i % 5 === 4) { R(c, x, y, 3, 2, '#b84a3a'); R(c, x, y, 3, 1, '#e88a6a'); } else { R(c, x, y, 3, 2, 'rgba(36,34,40,.45)'); R(c, x, y, 1, 1, 'rgba(255,255,255,.3)'); } }
      // rachaduras finas com mato nascendo
      for (let i = 0; i < n(1 / 120); i++) { let x = hash(i + 4301) * W, y = 2; if (!livre(x - 10, 20)) continue; const len = 10 + hash(i + 4302) * 22;
        for (let k = 0; k < len; k++) { R(c, Math.round(x), Math.round(y), 1, 1, 'rgba(30,30,36,.42)'); R(c, Math.round(x) + 1, Math.round(y), 1, 1, 'rgba(255,255,255,.12)'); y += hash(i * 5 + k) > .35 ? 1 : 0; x += hash(i * 7 + k) > .55 ? 1 : -1; if (y > 46) break; }
        if (tipo === 'laje' && hash(i + 4303) > .4) { const mx = Math.round(hash(i + 4301) * W); R(c, mx, 0, 1, 2, '#5f8a3a'); R(c, mx + 1, 1, 1, 1, '#7aa84a'); R(c, mx - 1, 1, 1, 1, '#4f7a30'); } }
      // folhas secas e papel de bala
      for (let i = 0; i < n(1 / 70); i++) { const x = Math.round(hash(i + 4401) * W), y = 4 + Math.round(hash(i + 4402) * 42), k = i % 3; if (!livre(x, 4)) continue;
        if (k === 0) { R(c, x, y, 3, 1, '#c88a3a'); R(c, x + 1, y + 1, 2, 1, '#9a5a22'); } else if (k === 1) { R(c, x, y, 2, 2, '#a8b04a'); R(c, x + 2, y + 1, 1, 1, '#7a8a30'); } else { R(c, x, y, 3, 2, i % 2 ? '#e8e0f0' : '#f0d070'); R(c, x + 1, y, 1, 2, 'rgba(0,0,0,.15)'); } }
      if (tipo === 'concreto') for (let i = 0; i < n(1 / 90); i++) { const cx = hash(i + 4501) * W, cy = 12 + hash(i + 4502) * 30; if (!livre(cx - 10, 20)) continue; for (let k = 0; k < 18; k++) { const a = hash(i * 11 + k) * 6.28, r = hash(i * 13 + k) * 9; R(c, Math.round(cx + Math.cos(a) * r * 1.6), Math.round(cy + Math.sin(a) * r * .5), 2, 1, 'rgba(20,18,24,.22)'); } }
    } else if (tipo === 'piso') {
      // marcas de sapato, poeirinha e brilho de cera
      for (let i = 0; i < n(1 / 30); i++) { const x = Math.round(hash(i + 5101) * W), y = 4 + Math.round(hash(i + 5102) * 40), w = 4 + Math.round(hash(i + 5103) * 8); if (!livre(x, w)) continue; R(c, x, y, w, 1, i % 3 ? 'rgba(20,20,30,.10)' : 'rgba(255,255,255,.14)'); }
      for (let i = 0; i < n(.05); i++) { const x = Math.floor(hash(i + 5201) * W), y = 2 + Math.floor(hash(i + 5202) * 46); if (!livre(x, 1)) continue; R(c, x, y, 1, 1, i % 2 ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.08)'); }
    }
    return cv;
  }

  /* ------------------------------------------------------------ parede: reboco, umidade, encardido e sombra no pé */
  const PAREDE = {};
  function buildParede(scene) {
    const [y0, y1] = CFG[scene].parede, W = largura(scene), h = y1 - y0, [cv, c] = mk(W, h), n = (k) => Math.round(W * h * k);
    for (let i = 0; i < n(1 / 26); i++) { const x = Math.floor(hash(i + 6101) * W), y = Math.floor(hash(i + 6102) * h); R(c, x, y, 1, 1, i % 3 ? 'rgba(40,36,30,.07)' : 'rgba(255,255,255,.08)'); }
    // marcas de umidade escorrendo de cima
    for (let i = 0; i < Math.round(W / 140); i++) { const x = Math.round(hash(i + 6201) * W), len = 8 + Math.round(hash(i + 6202) * Math.min(40, h * .4)), w = 3 + Math.round(hash(i + 6203) * 6);
      for (let y = 0; y < len; y++) for (let k = 0; k < w; k++) if (((x + k + y) & 1) === 0 && hash(i * 17 + k * 5 + y) > y / len) R(c, x + k + Math.round(Math.sin(y * .3 + i) * 1), y, 1, 1, 'rgba(60,70,60,.07)'); }
    // encardido de mão e de pé perto do chão
    for (let i = 0; i < Math.round(W / 50); i++) { const x = Math.round(hash(i + 6301) * W), y = h - 10 - Math.round(hash(i + 6302) * 26), w = 6 + Math.round(hash(i + 6303) * 14);
      for (let k = 0; k < w; k++) for (let j = 0; j < 4; j++) if (((x + k + j) & 1) === 0 && hash(i * 7 + k + j * 3) > .45) R(c, x + k, y + j, 1, 1, 'rgba(50,40,30,.06)'); }
    return cv;
  }
  function ao(c, y, camL, W) { // sombra de contato pontilhada no pé da parede
    for (let k = 0; k < 6; k++) { c.fillStyle = `rgba(16,18,26,${.03 + (6 - k) * .022})`; c.fillRect(0, y - 1 - k, LW(), 1); }
    c.fillStyle = 'rgba(16,18,26,.06)'; for (let x = -((camL) & 1); x < LW(); x += 2) c.fillRect(x, y - 8, 1, 1);
  }
  const LW = () => (H.kit.largura?.() || 482);

  // sombra do teto e dos cantos: o alto da sala escurece em faixas pontilhadas (profundidade)
  function teto(c) { const w = LW(); for (let k = 0; k < 14; k++) { c.fillStyle = `rgba(20,14,24,${(.2 - k * .014).toFixed(3)})`; c.fillRect(0, k * 2, w, 2); } c.fillStyle = 'rgba(20,14,24,.08)'; for (let x = 0; x < w; x += 2) c.fillRect(x, 28 + (x & 2 ? 1 : 0), 1, 1); }
  // sol entrando pela janela e caindo no piso (de dia), com a sombra do caixilho
  function solJanela(g, s, J, camL) {
    const a = sol(s); if (a < .08) return; const lean = (H.sun?.().lean) || 0, w = LW(), D = 30;
    for (const [x, ww] of J.lista) { const sx = x - camL; if (sx < -ww - 60 || sx > w + 60) continue;
      for (let r = 0; r < D; r += 2) { const k = (1 - r / D), off = Math.round(lean * r * 1.6), y = J.chao + 1 + r; g.fillStyle = `rgba(255,226,160,${(.16 * a * k).toFixed(3)})`;
        g.fillRect(Math.round(sx + off), y, ww, 2); g.clearRect(Math.round(sx + off + ww / 2 - 1), y, 2, 2); if (ww > 80) { g.clearRect(Math.round(sx + off + ww / 4), y, 1, 2); g.clearRect(Math.round(sx + off + ww * .75), y, 1, 2); } } }
  }
  // brilho das lâmpadas refletido no piso encerado: faixas verticais que vão sumindo
  function brilhoPiso(g, s, camL) {
    const L = H.kit.luzesAtuais?.() || [], w = LW();
    for (const l of L) { if (l.a < .08 || l.x < -10 || l.x > w + 10 || l.top > 200) continue; for (let r = 0; r < 34; r += 2) { const k = 1 - r / 34, ww = Math.max(2, Math.round(8 * k)); if ((r >> 1) % 3 === 2) continue; g.fillStyle = `rgba(255,236,190,${(.22 * l.a * k).toFixed(3)})`; g.fillRect(Math.round(l.x - ww / 2), FLOOR + 3 + r, ww, 2); } }
  }

  /* ------------------------------------------------------------ reflexo no piso encerado */
  let refCv = null, refC = null;
  function reflexo(c, scene, k, camL) {
    const RH = 34, y = FLOOR, w = LW();
    if (!refCv || refCv.width !== w) [refCv, refC] = mk(w, RH);
    refC.clearRect(0, 0, w, RH); refC.save(); refC.translate(0, RH); refC.scale(1, -1); refC.drawImage(c.canvas, 0, y - RH, w, RH, 0, 0, w, RH); refC.restore();
    // sem reflexo em cima dos vãos (a água continua água)
    for (const [a, b] of vaos(scene)) { const x0 = Math.round(a - camL), x1 = Math.round(b - camL); if (x1 > 0 && x0 < w) refC.clearRect(x0, 0, x1 - x0, RH); }
    c.save(); c.imageSmoothingEnabled = false;
    for (let j = 0; j < RH; j += 2) { c.globalAlpha = k * (1 - j / RH) * (1 - j / RH); c.drawImage(refCv, 0, j, w, 2, 0, y + 1 + j, w, 2); }
    c.restore();
  }

  /* ------------------------------------------------------------ vida no ar */
  function ar(c, tipo, s, t, camL, scene) {
    const dia = sol(s), nt = noite(s), w = LW();
    if (tipo === 'polen') { // pólen e sementinhas dourados no sol; à noite quase somem
      const a = .25 + dia * .6; if (a < .1) return; const N = lite() ? 8 : 20;
      for (let i = 0; i < N; i++) { const sp = 4 + hash(i + 7001) * 8, x = ((hash(i + 7002) * 900 + t * sp - camL * (.6 + hash(i) * .5)) % 520 + 520) % 520 - 20, y = 60 + hash(i + 7003) * 150 + Math.sin(t * .7 + i * 1.3) * 8;
        const tw = (Math.sin(t * 3 + i * 2.1) + 1) / 2; c.globalAlpha = a * (.35 + tw * .65) * (1 - nt * .8); R(c, Math.round(x), Math.round(y), 1, 1, i % 3 ? '#fff4c8' : '#ffffff'); if (tw > .85 && i % 2) { R(c, Math.round(x) - 1, Math.round(y), 3, 1, 'rgba(255,248,210,.5)'); } }
      c.globalAlpha = 1;
    } else { // poeira lenta nos interiores, mais visível perto das luzes
      const N = lite() ? 8 : 24;
      for (let i = 0; i < N; i++) { const x = ((hash(i + 7101) * 700 + Math.sin(t * .2 + i) * 30 + t * (1 + hash(i) * 2) - camL * .9) % 500 + 500) % 500 - 10, y = 30 + ((hash(i + 7102) * 180 + t * (1.5 + hash(i + 7103) * 2)) % 180);
        c.globalAlpha = .18 + ((Math.sin(t * 1.3 + i) + 1) / 2) * .3; R(c, Math.round(x), Math.round(y), 1, 1, '#fff2d0'); }
      c.globalAlpha = 1;
    }
  }
  // sombra de nuvem deslizando no chão e nas paredes (só de dia com sol)
  function nuvens(c, s, t, camL) {
    const a = sol(s) * (1 - Math.min(1, chuva())); if (a < .15) return; const w = LW();
    for (let i = 0; i < 3; i++) { const span = 1400, x = ((hash(i + 7201) * span + t * (6 + i * 2) - camL * 1) % span + span) % span - 300, rx = 90 + hash(i + 7202) * 70, ry = 16 + hash(i + 7203) * 8;
      if (x + rx < 0 || x - rx > w) continue; const cy = 196 + hash(i + 7204) * 30;
      c.globalAlpha = .07 * a; ell(c, Math.round(x), Math.round(cy), Math.round(rx), Math.round(ry * 2.4), '#203048'); c.globalAlpha = .05 * a; ell(c, Math.round(x + rx * .3), Math.round(cy - 10), Math.round(rx * .6), Math.round(ry * 1.6), '#203048'); }
    c.globalAlpha = 1;
  }
  // bando de passarinhos cruzando o céu de vez em quando (asas em dois quadros)
  function aves(c, s, t) {
    if (sol(s) < .1 || chuva() > .4) return; const per = 26, k = (t % per) / per, ciclo = Math.floor(t / per); if (k > .55) return;
    const dir = hash(ciclo) > .5 ? 1 : -1, w = LW(), x0 = dir > 0 ? -40 + k / .55 * (w + 80) : w + 40 - k / .55 * (w + 80), y0 = 26 + hash(ciclo + 3) * 50, n = 4 + Math.floor(hash(ciclo + 5) * 4);
    c.fillStyle = 'rgba(40,46,60,.75)';
    for (let i = 0; i < n; i++) { const bx = Math.round(x0 - dir * (i * 9 + (i % 2) * 4)), by = Math.round(y0 + Math.abs(i - n / 2) * 4 + Math.sin(t * 2 + i) * 2), f = Math.floor(t * 8 + i) % 2;
      if (f) { c.fillRect(bx - 3, by - 1, 2, 1); c.fillRect(bx + 2, by - 1, 2, 1); c.fillRect(bx - 1, by, 3, 1); } else { c.fillRect(bx - 3, by + 1, 2, 1); c.fillRect(bx + 2, by + 1, 2, 1); c.fillRect(bx - 1, by, 3, 1); } }
  }
  // vaga-lumes piscando baixinho (noite)
  function vagalumes(c, s, t, camL, desenhar) {
    const a = noite(s); if (a < .1) return []; const out = [], N = lite() ? 6 : 16, w = LW();
    for (let i = 0; i < N; i++) { const x = ((hash(i + 7301) * 1200 + Math.sin(t * .4 + i) * 26 - camL) % 560 + 560) % 560 - 40, y = 150 + hash(i + 7302) * 62 + Math.sin(t * .9 + i * 2) * 7, on = (Math.sin(t * 2.2 + i * 1.7) + 1) / 2;
      if (x < -4 || x > w + 4 || on < .35) continue; out.push([x, y, on * a]); if (desenhar) { c.globalAlpha = on * a; R(c, Math.round(x), Math.round(y), 1, 1, '#f4ff9a'); } }
    if (c) c.globalAlpha = 1; return out;
  }
  // mariposas rodando as lâmpadas acesas
  function mariposas(c, s, t) {
    const a = noite(s); if (a < .2) return; const L = H.kit.luzesAtuais?.() || [], w = LW(); let n = 0;
    for (const l of L) { if (l.a < .2 || l.x < -20 || l.x > w + 20) continue; for (let k = 0; k < 3; k++) { const ang = t * (3 + k) + k * 2.1 + l.x, r = 5 + k * 3, x = l.x + Math.cos(ang) * r, y = l.top + 4 + Math.sin(ang * 1.3) * r * .6, f = Math.floor(t * 14 + k) % 2;
      c.globalAlpha = .8 * a; R(c, Math.round(x), Math.round(y), f ? 2 : 1, 1, '#e8e0c8'); } if (++n > 12) break; }
    c.globalAlpha = 1;
  }
  // brilho do sol (ou da lua) na água
  function agua(c, s, t, camL, y0, y1) {
    const dia = sol(s), nt = noite(s), a = Math.max(dia, nt * .5); if (a < .1) return; const w = LW(), N = lite() ? 10 : 30;
    for (let i = 0; i < N; i++) { const per = 1.6 + hash(i + 7401) * 2, ph = ((t + hash(i + 7402) * per) % per) / per; if (ph > .4) continue; const cyc = Math.floor((t + hash(i + 7402) * per) / per);
      const x = ((hash(i * 13 + cyc) * 900 - camL * .9) % 500 + 500) % 500 - 10, y = y0 + Math.floor(hash(i * 7 + cyc + 1) * (y1 - y0)), k = Math.sin(ph / .4 * Math.PI);
      c.globalAlpha = k * a * .9; R(c, Math.round(x), y, ph < .2 ? 3 : 2, 1, nt > .5 ? '#cfe0ff' : '#fffbe0'); if (k > .7) R(c, Math.round(x) + 1, y - 1, 1, 1, '#ffffff'); }
    c.globalAlpha = 1;
  }

  // ondinhas andando na água: tracinhos claros e escuros em fileiras, mais curtos e juntos lá no fundo
  function ondas(c, s, t, camL, y0, y1, scene, soVao) {
    const w = LW(), dia = Math.max(sol(s), .35), V = soVao ? vaos(scene).map(([a, b]) => [a - camL, b - camL]) : null;
    for (let y = y0 + 2, r = 0; y < y1 - 1; y += 3, r++) { const k = (y - y0) / (y1 - y0), passo = 14 + Math.round(k * 22), len = 3 + Math.round(k * 6), off = ((t * (6 + r % 3 * 3) * (r % 2 ? 1 : -1) - camL * (soVao ? 1 : .9) + r * 37) % passo + passo) % passo;
      for (let x = -passo + off; x < w; x += passo) { const xx = Math.round(x + hash(r * 13 + Math.floor((x - off) / passo)) * 6); if (V && !noVao(V, xx, len)) continue; c.globalAlpha = (.18 + k * .2) * dia; R(c, xx, y, len, 1, '#e8f6ff'); c.globalAlpha = (.12 + k * .12); R(c, xx + 2, y + 1, len, 1, '#1c4660'); } }
    c.globalAlpha = 1;
  }

  /* ------------------------------------------------------------ o que roda por cima de cada cenário */
  function depois(scene) {
    const C = CFG[scene];
    return (c, s, t, camL) => {
      const w = LW(), sub = 0;
      if (C.solo) { const cv = SOLO[scene] || (SOLO[scene] = buildSolo(scene)); c.drawImage(cv, camL, 0, Math.min(w, cv.width - camL), 50, sub, FLOOR, Math.min(w, cv.width - camL), 50); }
      if (C.parede) { const cv = PAREDE[scene] || (PAREDE[scene] = buildParede(scene)), y0 = C.parede[0]; c.drawImage(cv, camL, 0, Math.min(w, cv.width - camL), cv.height, 0, y0, Math.min(w, cv.width - camL), cv.height); }
      if (C.ao) ao(c, C.ao, camL);
      if (C.teto) teto(c);
      if (lite() && scene >= 40) return;
      if (C.reflexo) reflexo(c, scene, C.reflexo, camL);
      if (calmo()) return;
      if (C.nuvem) nuvens(c, s, t, camL);
      if (C.agua) { ondas(c, s, t, camL, C.agua[0], C.agua[1], scene, scene === 0); agua(c, s, t, camL, C.agua[0], C.agua[1]); }
      if (C.aves) aves(c, s, t);
      if (C.ar) ar(c, C.ar, s, t, camL, scene);
      if (C.vagalume) vagalumes(c, s, t, camL, true);
      if (C.mariposa) mariposas(c, s, t);
    };
  }
  function luzes(scene) {
    const C = CFG[scene];
    return (g, s, t, camL) => {
      if (lite() && scene >= 40) return;
      if (C.janelas) solJanela(g, s, C.janelas, camL);
      if (C.brilho) brilhoPiso(g, s, camL);
      if (!C.vagalume || calmo() || lite()) return;
      for (const [x, y, a] of vagalumes(null, s, t, camL, false)) { g.fillStyle = `rgba(220,255,120,${.22 * a})`; g.fillRect(Math.round(x) - 2, Math.round(y) - 2, 5, 5); g.fillStyle = `rgba(240,255,170,${.5 * a})`; g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3); }
    };
  }
  for (const id of Object.keys(CFG)) H.retocar(Number(id), { depois: depois(Number(id)), luzes: luzes(Number(id)) });

  /* ------------------------------------------------------------ frente baixa (capim e pedra) depois dos personagens */
  let fcv = null, fc = null, fcv2 = null, fc2 = null;
  const PECA = {
    capim(c, x, y, seed, t) { const n = 7 + Math.floor(hash(seed) * 6); for (let k = 0; k < n; k++) { const h = 8 + Math.floor(hash(seed + k) * 14), sw = Math.sin(t * 1.5 + k * .7 + seed) * 2;
      for (let j = 0; j < h; j += 2) { const f = j / h; R(c, Math.round(x + k * 2 + sw * f * f + (k % 2 ? f * 2 : -f * 2)), y - j - 2, 2, 2, f > .7 ? '#8ab84e' : k % 3 ? '#4f7a30' : '#5f8a3a'); } } },
    flor(c, x, y, seed, t) { PECA.capim(c, x, y, seed, t); const sw = Math.round(Math.sin(t * 1.5 + seed) * 2), cor = ['#f3d36a', '#f2a2b2', '#ffffff', '#c8a0f0'][seed % 4];
      for (let k = 0; k < 3; k++) { const fx = x + 3 + k * 5 + sw, fy = y - 14 - (k % 2) * 4; R(c, fx - 1, fy, 3, 1, cor); R(c, fx, fy - 1, 1, 3, cor); R(c, fx, fy, 1, 1, '#e88a2a'); } },
    pedra(c, x, y, seed) { const w = 7 + Math.floor(hash(seed) * 6); ell(c, x + w, y - 3, w + 1, 5, '#3c3428'); ell(c, x + w, y - 4, w, 4, '#6a6050'); R(c, x + Math.round(w * .5), y - 7, Math.round(w * .8), 1, '#8a8070'); R(c, x + w - 2, y - 5, 2, 1, '#9a907e'); },
    cogumelo(c, x, y, seed, t) { PECA.capim(c, x, y, seed + 1, t); R(c, x + 6, y - 7, 2, 5, '#e8dcc0'); R(c, x + 3, y - 10, 8, 3, '#c84a3a'); R(c, x + 4, y - 11, 6, 1, '#e86a5a'); R(c, x + 5, y - 9, 1, 1, '#ffffff'); R(c, x + 8, y - 10, 1, 1, '#ffffff'); }
  };
  const SET = { campo: ['capim', 'capim', 'flor', 'pedra', 'capim', 'cogumelo', 'flor'] };
  function frente(ctx, o) {
    try {
      const scene = Number(o.scene), C = CFG[scene];
      if (scene === 11 && !o.arena && !o.room) { const cam = Number(o.camera) || 0; ctx.save(); ctx.translate(Math.round(cam), 0); baile(ctx, cam, Number(o.time) || 0); ctx.restore(); return; }
      if (!C?.frente || o.arena || o.room || lite() || !H.handles?.(scene)) return;
      const w = 482; if (!fcv) { [fcv, fc] = mk(w, LH); [fcv2, fc2] = mk(w, LH); }
      const cam = Number(o.camera) || 0, camL = cam / 2, t = calmo() ? 0 : Number(o.time) || 0, k = 1.25, set = SET[C.frente], V = vaos(scene), Wd = largura(scene) * k;
      fc.clearRect(0, 0, w, LH);
      for (let i = 0, x = 30; x < Wd; i++) { const sx = Math.round(x - camL * k); if (sx > -40 && sx < w + 10) { if (!noVao(V.map(([a, b]) => [a - camL, b - camL]), sx, 24)) PECA[set[(i * 5 + scene) % set.length]](fc, sx, LH + 1, i * 13 + scene, t); } x += 70 + hash(i * 5 + scene) * 120; }
      // mesma luz do cenário: multiplica pela cor ambiente sem perder a transparência
      const amb = H.camadas?.ambiente?.(scene) || [1, 1, 1];
      fc2.clearRect(0, 0, w, LH); fc2.drawImage(fcv, 0, 0);
      fc.save(); fc.globalCompositeOperation = 'multiply'; fc.fillStyle = `rgb(${Math.round(amb[0] * 255)},${Math.round(amb[1] * 255)},${Math.round(amb[2] * 255)})`; fc.fillRect(0, 0, w, LH); fc.globalCompositeOperation = 'destination-in'; fc.drawImage(fcv2, 0, 0); fc.restore();
      ctx.save(); ctx.translate(Math.round(cam), 0); ctx.imageSmoothingEnabled = false; ctx.drawImage(fcv, 0, 0, w * 2, LH * 2); ctx.restore();
    } catch (e) { window.__c1RetoqueErro = e; }
  }

  /* ------------------------------------------------------------ Caderno do Caos: o escuro ganha vida (coordenadas de tela 960x540) */
  function escuro(ctx, o) {
    try {
      if (calmo()) return; const t = Number(o.time) || 0, cam = Number(o.camera) || 0, f = o.facing < 0 ? -1 : 1, tx = o.hx + f * 16, ty = o.hy - 56, N = lite() ? 10 : 28;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      // esporos de tinta brilhando no escuro, subindo devagar
      for (let i = 0; i < N; i++) { const x = ((hash(i + 8101) * 2400 + Math.sin(t * .5 + i) * 30 - cam * .8) % 1000 + 1000) % 1000 - 20, y = 520 - ((hash(i + 8102) * 500 + t * (8 + hash(i) * 10)) % 500), on = (Math.sin(t * 2 + i * 1.9) + 1) / 2;
        ctx.globalAlpha = .25 + on * .55; ctx.fillStyle = i % 3 ? '#b05ae8' : '#5ad0e8'; ctx.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, 2, 2); if (on > .8) { ctx.globalAlpha = .18; ctx.fillRect(Math.round(x / 2) * 2 - 2, Math.round(y / 2) * 2 - 2, 6, 6); } }
      // fagulhas da tocha
      for (let i = 0; i < 8; i++) { const u = (t * .9 + i / 8) % 1, x = tx + Math.sin(t * 3 + i * 2.3) * 10 * u + f * u * 6, y = ty - u * 70; ctx.globalAlpha = (1 - u) * .9; ctx.fillStyle = u < .4 ? '#ffe08a' : '#ff8a3a'; ctx.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, 2, 2); }
      ctx.globalCompositeOperation = 'source-over';
      // folhas de caderno rasgadas boiando, só aparecem perto da tocha
      for (let i = 0; i < 9; i++) { const x = ((hash(i + 8201) * 2000 + t * 14 - cam) % 1100 + 1100) % 1100 - 60, y = 140 + hash(i + 8202) * 240 + Math.sin(t * .8 + i) * 18, d = Math.hypot(x - tx, y - ty), a = cl(1 - d / 190); if (a < .05) continue;
        const q = Math.floor(t * 2 + i) % 4, w = q % 2 ? 6 : 10, h = q % 2 ? 10 : 6; ctx.globalAlpha = a * .9; ctx.fillStyle = '#e8e2d0'; ctx.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, w, h); ctx.fillStyle = '#7a8ac8'; for (let k = 2; k < h; k += 2) ctx.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2 + k, w, 1 / 1); ctx.fillStyle = '#2a1a3a'; ctx.fillRect(Math.round(x / 2) * 2 + 2, Math.round(y / 2) * 2 + 2, 2, 2); }
      ctx.restore();
    } catch (e) { window.__c1RetoqueErro = e; }
  }

  /* ------------------------------------------------------------ Baile funk: fumaça de gelo seco no chão e brilho caindo (tela 960x540) */
  function baile(c, camera, t) {
    try {
      if (lite() || calmo()) return; const porta = (window.BaileGalpao?.PORTA ?? 760), len = window.BaileWorld?.getLength?.() || 4800, cores = ['255,80,200', '80,220,255', '255,220,90', '160,110,255'];
      c.save(); c.imageSmoothingEnabled = false;
      // fumaça baixa em blocos de 4 px, puxando a cor da luz que passa
      for (let i = 0; i < 46; i++) { const wx = porta + 60 + hash(i + 9101) * (len - porta - 60) + Math.sin(t * .3 + i) * 40, sx = wx - camera; if (sx < -90 || sx > 1050) continue;
        const y = 418 + hash(i + 9102) * 46 + Math.sin(t * .7 + i * 1.3) * 6, rx = 40 + hash(i + 9103) * 50, k = Math.floor(t * .6 + i * .37) % 4, a = .1 + .05 * Math.sin(t * 1.1 + i);
        c.fillStyle = `rgba(${cores[k]},${a.toFixed(3)})`; for (let r = -3; r <= 3; r++) { const w = Math.round(rx * Math.sqrt(1 - (r * r) / 16) / 4) * 4; c.fillRect(Math.round((sx - w) / 4) * 4, Math.round((y + r * 4) / 4) * 4, w * 2, 4); } }
      // véu branco por cima, mais denso no chão
      for (let y = 452; y < 540; y += 4) { c.fillStyle = `rgba(220,210,255,${(.05 + (y - 452) / 88 * .06).toFixed(3)})`; const x0 = Math.max(0, Math.round((porta + 40 - camera) / 4) * 4); if (x0 < 960) c.fillRect(x0, y, 960 - x0, 4); }
      // brilho caindo do teto (confete dourado e prata), girando em degraus
      for (let i = 0; i < 140; i++) { const wx = porta + 80 + hash(i + 9201) * (len - porta - 80), sx = wx - camera; if (sx < -10 || sx > 970) continue; const y = ((hash(i + 9202) * 420 + t * (30 + hash(i) * 30)) % 420) + 20, q = Math.floor(t * 8 + i) % 4;
        c.fillStyle = i % 3 ? '#ffe08a' : '#e8e8ff'; c.globalAlpha = .75; c.fillRect(Math.round(sx / 2) * 2, Math.round(y / 2) * 2, q % 2 ? 2 : 4, q % 2 ? 4 : 2); }
      c.restore();
    } catch (e) { window.__c1RetoqueErro = e; }
  }
  const reflexoHeroi = (scene) => { const C = CFG[Number(scene)]; return C?.reflexo && !lite() && H.handles?.(Number(scene)) ? Math.min(.3, C.reflexo * 1.1) : 0; };
  window.C1Retoque = Object.freeze({ baile, escuro, frente, reflexoHeroi, CFG, limpar: () => { for (const k in SOLO) delete SOLO[k]; for (const k in PAREDE) delete PAREDE[k]; } });
})();
