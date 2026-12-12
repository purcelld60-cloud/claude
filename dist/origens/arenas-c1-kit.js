/* Da Roça Origens · kit das arenas e golpes dos vilões no motor da campanha 1 (pedido da Andrea: "crie uma arena de
   combate pra cada boss, e COPIE AS MECÂNICAS DA C1 adaptando pra c3").
   - Cada vilão usa o kit de um chefe da campanha 1 (reeisBoss ou giant): vida em barras, investida, ritmo, plataformas.
   - Os golpes usam as peças da campanha 1 (leque do bossFan, minas, colunas, onda do inkSlam, chuva, tiros em linha),
     só com desenho e números de cada vilão. As arenas são desenhadas aqui, em pixel (retângulos inteiros, nada liso).
   - window.OrigensArenaKit: ajuda compartilhada por origens/arenas-c1-a.js e origens/arenas-c1-b.js. */
(() => {
  'use strict';
  const OC = window.OrigensC1; if (!OC?.U || window.OrigensArenaKit) return;
  const U = OC.U, { W, H, FLOOR, TAU, clamp, hsh, Q, INK } = U;
  const R = (...a) => U.R(...a), L = (...a) => U.linha(...a), B = (...a) => U.brilhoQ(...a);
  const A_ = (a, f) => U.alfa(a, f);

  // ---------------------------------------------------------------- golpes (peças da campanha 1)
  const alvo = (e) => ({ x: e.targetX ?? e.x + 200, y: e.targetY ?? FLOOR - 30 });
  const lado = (e) => Math.sign(alvo(e).x - e.x) || -1;
  const bordas = (A, e) => A.arena?.bounds || [e.x - 430, e.x + 430];
  const G = {
    // leque do bossFan: n tiros abertos em direção ao herói, saindo da mão
    leque(e, A, o) { const m = U.mao(e), a0 = Math.atan2(alvo(e).y - m.y, alvo(e).x - m.x), n = o.n, v = o.v || 230;
      for (let i = 0; i < n; i++) { const an = a0 + (i - (n - 1) / 2) * (o.abre || .16); A.tiro({ x: m.x, y: m.y, vx: Math.cos(an) * v, vy: Math.sin(an) * v, delay: (o.passo || 0) * i, type: 'enemyBullet', dono: o.dono, variante: o.variante, damage: o.dano || 13, gravity: o.g || 0 }); }
      A.fx(m.x, m.y, o.cor || '#ffe08a', 12, 100); },
    // tiros rasantes em duas alturas (pula o de baixo, passa por baixo do de cima)
    linhas(e, A, o) { const d = lado(e); for (let i = 0; i < o.n; i++) A.tiro({ x: e.x + d * (o.sai || 40), y: (o.alturas || [24, 118])[i % 2] * -1 + FLOOR, vx: d * (o.v || 240), vy: 0, delay: i * (o.passo || .24), type: 'enemyBullet', dono: o.dono, variante: o.variante, damage: o.dano || 13 }); },
    // minas: áreas no chão em volta do herói (estilo próprio de cada vilão)
    minas(e, A, o) { const ax = alvo(e).x, n = o.n || 3; for (let i = 0; i < n; i++) { const off = (i - (n - 1) / 2) * (o.gap || 140), h = A.mina(ax + off, 'word', (o.delay || .7) + Math.abs(off) / 1200, o.r || 54); if (h) { h.dono = o.dono; h.estilo = o.estilo; } } },
    // colunas (pilar): sobem do chão no alvo, com aviso numerado da campanha 1
    pilares(e, A, o) { const b = bordas(A, e), ax = alvo(e).x; for (const [i, off] of (o.offs || [0]).entries()) { const h = A.pilar(clamp(ax + off, b[0] + 50, b[1] - 50), 'word', (o.delay || .85) + i * (o.passo || 0), o.alt || 170, o.r || 40, o.dano || 16); if (h) { h.dono = o.dono; h.estilo = o.estilo; h.golpe = o.golpe || o.estilo; } } },
    // onda do inkSlam: corre pelo chão para os dois lados
    onda(e, A, o) { A.perigo({ x: e.x, type: 'ring', r: 0, delay: o.delay || .6, speed: o.v || 220, maxR: 900, damage: o.dano || 14, dono: o.dono, estilo: o.estilo }); },
    // chuva: coisas caindo do teto em fila sobre o herói
    chuva(e, A, o) { const b = bordas(A, e), n = o.n || 6, vs = [].concat(o.variante); for (let i = 0; i < n; i++) A.tiro({ x: clamp(alvo(e).x + (i - (n - 1) / 2) * (o.gap || 86), b[0] + 25, b[1] - 25), y: 62 - (i % 2) * 18, vx: 0, vy: o.vy || 100, gravity: o.g || 260, delay: i * (o.passo || .08), type: 'enemyBullet', dono: o.dono, variante: vs[i % vs.length], damage: o.dano || 15 }); },
    // arco: arremesso por cima (granada, frasco, pneu) que cai perto do herói
    arco(e, A, o) { const m = U.mao(e), n = o.n || 3; for (let i = 0; i < n; i++) { const tx = alvo(e).x + (i - (n - 1) / 2) * (o.gap || 90), T = o.T || 1.05, g = o.g || 520, vx = (tx - m.x) / T, vy = ((FLOOR - 10 - m.y) - .5 * g * T * T) / T; A.tiro({ x: m.x, y: m.y, vx, vy, gravity: g, delay: i * (o.passo || .12), type: 'enemyBullet', dono: o.dono, variante: o.variante, damage: o.dano || 14 }); } }
  };

  // ---------------------------------------------------------------- desenho (tudo em blocos)
  const D = {
    // céu em faixas (degradê em degrau)
    ceu(cores, y0 = 0, y1 = 300) { const n = cores.length, h = Math.ceil((y1 - y0) / n); for (let i = 0; i < n; i++) R(0, y0 + i * h, W, h + 1, cores[i]); },
    estrelas(n, yMax, t, sem = 1) { for (let i = 0; i < n; i++) { const x = Math.round(hsh(i * 7 + sem) * W), y = Math.round(hsh(i * 13 + sem) * yMax), on = (Q(t, 3) + i) % 7; R(x, y, on ? 1 : 2, on ? 1 : 2, on ? '#c8d4f0' : '#ffffff'); } },
    disco(x, y, r, cor) { for (let yy = -r; yy < r; yy += 2) { const m = yy + 1, w = Math.round(Math.sqrt(Math.max(0, r * r - m * m)) / 2) * 2; R(x - w, y + yy, w * 2, 2, cor); } },
    lua(x, y, r, t) { A_(.12, () => D.disco(x, y, r + 14, '#e8e0ff')); A_(.2, () => D.disco(x, y, r + 6, '#e8e0ff')); D.disco(x, y, r, '#f2ecd8'); D.disco(x - 4, y - 3, Math.round(r * .3), '#d8d0bc'); D.disco(x + r * .35, y + r * .3, Math.round(r * .2), '#d8d0bc'); D.disco(x + r * .2, y - r * .45, Math.round(r * .14), '#e0d8c4'); },
    // prédios ao longe com janelas (luz por janela, apagável)
    predios(ox, base, sem, cor, luz, acesas = .5, alt = [40, 120]) { for (let i = -1; i < 22; i++) { const w = 36 + Math.round(hsh(i + sem) * 40), h = alt[0] + Math.round(hsh(i * 3 + sem) * (alt[1] - alt[0])), x = Math.round(((ox + i * 62) % (W + 124) + W + 124) % (W + 124) - 62);
      R(x, base - h, w, h, cor); R(x, base - h, w, 2, 'rgba(255,255,255,.06)'); if (luz) for (let yy = base - h + 6; yy < base - 6; yy += 9) for (let xx = x + 5; xx < x + w - 5; xx += 8) if (hsh(xx * .3 + yy + sem) < acesas) R(xx, yy, 3, 4, luz); } },
    // chuva em traços de pixel
    chuva(t, n, cor, vel = 620, incl = 3, alt = FLOOR) { for (let i = 0; i < n; i++) { const k = (t * vel / alt + hsh(i)) % 1, x = Math.round((hsh(i * 3) * (W + 80) - k * incl * 20 + W) % (W + 80)) - 40, y = Math.round(k * alt); for (let j = 0; j < 4; j++) R(x - j * incl / 3, y - j * 4, 1, 4, cor); } },
    // brasas subindo
    brasas(t, n, cores, camera = 0, vel = .18) { for (let i = 0; i < n; i++) { const k = (t * (vel + hsh(i) * .14) + hsh(i * 5)) % 1, x = Math.round(((hsh(i * 7) * W * 1.3 - camera * .9 + Math.sin(t * 2 + i) * 14) % W + W) % W), y = Math.round(FLOOR + 10 - k * (FLOOR + 30)), s = 1 + (i % 3 === 0 ? 1 : 0); A_(1 - k * .7, () => R(x, y, s + 1, s + 1, cores[i % cores.length])); } },
    // fumaça em blocos que anda pelo teto
    fumaca(t, y, n, cor, alfa = .35, camera = 0, vel = 18) { for (let i = 0; i < n; i++) { const x = Math.round(((hsh(i * 3) * (W + 200) + t * vel - camera * .3) % (W + 200) + W + 200) % (W + 200) - 100), yy = y + Math.round(hsh(i * 5) * 40 + Math.sin(t * .6 + i) * 6), s = 14 + Math.round(hsh(i) * 22); A_(alfa, () => { D.disco(x, yy, s, cor); D.disco(x + s, yy + 4, Math.round(s * .7), cor); D.disco(x - s * .8, yy + 6, Math.round(s * .6), cor); }); } }, // nuvem de fumaça em bolas de degrau
    // labaredas em degrau (largura w, altura h) com núcleo claro
    chama(x, y, w, h, t, sem = 0, cores = ['#8a1a0a', '#e8401a', '#ff9a2a', '#ffe08a']) { const f = Q(t, 10); for (let k = 0; k < 4; k++) { const ww = Math.round(w * (1 - k * .22)), hh = Math.round(h * (1 - k * .2) * (.85 + .15 * hsh(f + sem + k))); for (let j = 0; j < hh; j += 3) { const kk = j / hh, lw = Math.max(2, Math.round(ww * (1 - kk) * (.7 + .3 * hsh(f * 3 + j + sem)))), dx = Math.round(Math.sin(t * 9 + j * .2 + sem) * kk * 4); R(x - lw / 2 + dx, y - j - 3, lw, 3, cores[k]); } } },
    // chão: base + padrão
    chao(camera, tipo, cores) { const [a, b2, c2, d2] = cores; R(0, FLOOR - 64, W, 6, d2 || INK); R(0, FLOOR - 58, W, 58, a);
      if (tipo === 'taco') for (let y = FLOOR - 58, r = 0; y < FLOOR; y += 7, r++) for (let x = ((r % 2) * 24 - camera % 48) - 48; x < W; x += 48) { R(x, y, 47, 6, r % 2 ? b2 : a); R(x, y, 47, 1, c2); }
      if (tipo === 'piso') for (let y = FLOOR - 58, r = 0; y < FLOOR; y += 14, r++) for (let x = ((r % 2) * 14 - camera % 28) - 28; x < W; x += 28) { R(x, y, 27, 13, (r + Math.floor((x + camera) / 28)) % 2 ? b2 : a); R(x, y, 27, 1, c2); }
      if (tipo === 'chapa') { for (let y = FLOOR - 56; y < FLOOR; y += 8) for (let x = -camera % 16 - 16 + ((y / 8) % 2) * 8; x < W; x += 16) { R(x, y, 5, 2, c2); R(x + 1, y + 2, 5, 1, b2); } }
      if (tipo === 'terra') for (let i = 0; i < 140; i++) { const x = Math.round(((hsh(i) * 2400 - camera) % W + W) % W), y = FLOOR - 56 + Math.round(hsh(i * 3) * 52); R(x, y, 2 + (i % 3), 2, i % 4 ? b2 : c2); }
      if (tipo === 'concreto') { for (let x = -camera % 120 - 120; x < W; x += 120) R(x, FLOOR - 58, 2, 58, b2); for (let i = 0; i < 90; i++) { const x = Math.round(((hsh(i) * 2600 - camera) % W + W) % W), y = FLOOR - 56 + Math.round(hsh(i * 3) * 52); R(x, y, 2, 1, c2); } }
      if (tipo === 'brita') for (let i = 0; i < 260; i++) { const x = Math.round(((hsh(i) * 2800 - camera) % W + W) % W), y = FLOOR - 56 + Math.round(hsh(i * 3) * 54); R(x, y, 3, 2, [b2, c2, a][i % 3]); R(x, y, 1, 1, 'rgba(255,255,255,.25)'); }
      R(0, FLOOR, W, H - FLOOR, d2 || INK); R(0, FLOOR, W, 3, INK); for (let x = -camera % 32 - 32; x < W; x += 32) R(x, FLOOR + 10, 26, 2, b2); },
    // poças que refletem uma cor (luz do fogo, da tela, da lua)
    pocas(camera, cor, t, n = 5, sem = 3) { for (let i = 0; i < n; i++) { const x = Math.round(((hsh(i + sem) * 2000 - camera) % (W + 200) + W + 200) % (W + 200) - 100), y = FLOOR - 40 + Math.round(hsh(i * 9 + sem) * 30), w = 40 + Math.round(hsh(i * 2 + sem) * 50); R(x, y, w, 5, 'rgba(10,10,20,.35)'); A_(.35 + .2 * Math.sin(t * 5 + i), () => { R(x + 4, y + 1, w - 8, 1, cor); R(x + 10, y + 3, w * .4, 1, cor); }); } },
    // marca de limite da arena (dois postes, um em cada borda)
    limites(home, camera, f) { const b = U.limites(); for (const bx of [home + b[0], home + b[1]]) f(Math.round(bx - camera)); },
    plats(home, camera, f) { for (const [px0, py, pw] of U.plataformas()) { const x = Math.round(home + px0 - camera); if (x > W + 10 || x + pw < -10) continue; f(x, py, pw); } },
    // placa com texto de pixel
    placa(x, y, w, h, fundo, borda, txt, cor, px = 1) { R(x - 2, y - 2, w + 4, h + 4, INK); R(x - 1, y - 1, w + 2, h + 2, borda); R(x, y, w, h, fundo); if (txt) U.texto(txt, x + w / 2, y + Math.round((h - 5 * px) / 2), px, cor); },
    // treliça de ferro (torres, guindastes)
    trelica(x, y, w, h, cor, passo = 12) { R(x, y, 2, h, cor); R(x + w - 2, y, 2, h, cor); for (let yy = y; yy < y + h; yy += passo) { R(x, yy, w, 2, cor); L(x, yy, x + w, Math.min(y + h, yy + passo), cor, 1); } },
    // sombra no chão de um objeto do fundo
    paralaxe: (camera, home, k) => -(camera - (home - W / 2)) * k,
    rep: (x, per) => ((x % per) + per) % per
  };

  // ---------------------------------------------------------------- tiros comuns: giro em 90 graus
  const gira = (t, s, fps = 12) => U.giro4(t, s, fps);
  const rastro = (s, cor, n = 3) => { const a = Math.atan2(s.vy || 0, s.vx || 1); for (let i = 1; i <= n; i++) A_(.45 - i * .12, () => R(-Math.cos(a) * i * 7 - 2, -Math.sin(a) * i * 7 - 2, 4, 4, cor)); };

  window.OrigensArenaKit = Object.freeze({ U, G, D, R, L, B, A_, gira, rastro, alvo, lado });
})();
