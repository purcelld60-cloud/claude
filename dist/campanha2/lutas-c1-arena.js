/* Campanha 2 · ARENAS das lutas no padrão da C1 (lutas-c1.js). Pedido da Andrea: "arena personalizada".
   - A luta é no PRÓPRIO lugar do vilão: o cenário da C2 (Art.drawScene) acompanhando a câmera da luta, sem escurecer nada.
   - Cerca da roça com fita zebrada nas pontas da arena (a arena é maior que a da C1: ArenaC1Info.limites).
   - Público do lugar assistindo atrás da cerca (vizinhas, mototaxistas, feirantes, seguidores...); na última fase metade foge.
   - Plataformas com a cara do lugar (telhado, bagageiro, banca de feira, andaime, sacas de café, palco, mesa da LAN, carteira,
     beiral de vitral), nas mesmas posições do kit da C1.
   - O LUGAR QUEBRA A CADA FASE: na troca de fase o estrago novo cai do alto com poeira. Fase 2: o lugar bagunça (coisas do
     próprio vilão no chão, rachaduras). Fase 3 (e 4/5 do Jorge): fogo, fumaça, rachadura acesa na cor do vilão, brasa.
   - Tudo em pixel art na grade de 2 px, retângulos inteiros, sem círculo liso. Qualidade BAIXA corta partículas e público.
   API: C2LutasArena.comecar(skin), .fase(n), .fundo(ctx, o) → true, .frente(ctx, o); o = { skin, camera, home, t, fz, chefe }. */
(() => {
  'use strict';
  if (window.C2LutasArena) return;
  const W = 960, H = 540, FLOOR = 440, TAU = Math.PI * 2;
  let c = null, T = 0, CAM = 0, HOME = 0, FZ = 1, MEIA = 430, COR = '#ffd24a', LITE = false, SK = null;
  const R = (x, y, w, h, col) => { if (w <= 0 || h <= 0) return; c.fillStyle = col; c.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, Math.max(2, Math.round(w / 2) * 2), Math.max(2, Math.round(h / 2) * 2)); };
  const A = (a, fn) => { const o = c.globalAlpha; c.globalAlpha = o * a; try { fn(); } finally { c.globalAlpha = o; } };
  const SOMA = (fn) => { const o = c.globalCompositeOperation; c.globalCompositeOperation = 'lighter'; try { fn(); } finally { c.globalCompositeOperation = o; } };
  const Q = (t, n) => Math.floor(t * n);
  const hsh = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = (k) => 1 - Math.pow(1 - clamp(k, 0, 1), 3);
  const INK = '#1a1420';
  const txt = (s, x, y, col, o = {}) => { const f = window.CampanhaCamadas?.kit?.pxText; if (f) return f(c, s, x, y, col, o); c.save(); c.font = `bold ${8 * (o.s || 1)}px monospace`; c.textAlign = 'center'; c.textBaseline = 'top'; c.fillStyle = col; c.fillText(s, x, y); c.restore(); };
  const sx = (wx) => wx - CAM; // mundo → tela
  let tFase = {}, pedeFase = 0;

  /* ======================================================================
     PEÇAS (cada uma desenhada com a base em (x, FLOOR))
     ====================================================================== */
  const P = {
    racha(x, s) { const n = 5 + Math.round(s * 4), cor = FZ >= 3 ? COR : '#1a1410'; let px = x, py = FLOOR + 2;
      for (let i = 0; i < n; i++) { const nx = px + (hsh(x, i) - .3) * 26 * (i % 2 ? 1 : -1) + 12, ny = FLOOR + 2 + hsh(i, x) * 10; R(Math.min(px, nx), py, Math.abs(nx - px) + 2, 2, cor); R(nx, Math.min(py, ny), 2, Math.abs(ny - py) + 2, cor); px = nx; py = ny; }
      if (FZ >= 3) SOMA(() => A(.25 + .1 * Math.sin(T * 5 + x), () => R(x - 6, FLOOR, n * 14, 8, COR))); },
    fumaca(x, s) { if (LITE) return; for (let i = 0; i < 6; i++) { const ph = (T * .32 + i / 6 + s) % 1, r = 8 + ph * 26; A(.42 * (1 - ph), () => { R(x - r + Math.sin(T + i) * 6, FLOOR - 30 - ph * 220, r * 2, r * 1.3, i % 2 ? '#4a4440' : '#5e5752'); }); } },
    fogo(x, s) { const w = 26 + s * 26; for (let i = 0; i < 6; i++) { const xx = x - w / 2 + i * w / 5, hh = (18 + s * 26) * (.5 + .5 * hsh(i, Q(T, 10) + x)); R(xx - 5, FLOOR - 6 - hh, 10, hh, '#c8301a'); R(xx - 3, FLOOR - 6 - hh * .7, 6, hh * .7, '#ff8a2a'); R(xx - 1, FLOOR - 6 - hh * .35, 3, hh * .35, '#ffe070'); }
      SOMA(() => A(.16, () => R(x - w, FLOOR - 70, w * 2, 70, '#ff7a2a'))); },
    entulho(x, s, pal = ['#3a3632', '#7a746c', '#a49c90']) { const w = 30 + s * 40; for (let i = 0; i < 9; i++) { const bw = 8 + hsh(x, i) * 12, bh = 6 + hsh(i, x) * 8, bx = x - w / 2 + hsh(i * 3, x) * w, by = FLOOR - bh - (i > 5 ? 8 : 0); R(bx - 1, by - 1, bw + 2, bh + 2, INK); R(bx, by, bw, bh, pal[1 + (i % 2)]); R(bx, by, bw, 2, pal[2]); } },
    papeis(x, s) { for (let i = 0; i < 6; i++) { const xx = x - 30 + hsh(x, i) * 60, yy = FLOOR - 4 - (i % 2) * 2; R(xx, yy, 12, 6, INK); R(xx + 1, yy + 1, 10, 4, i % 3 ? '#f0ece0' : '#e8d8b0'); R(xx + 3, yy + 2, 6, 1, '#8a8a90'); } },
    // ---- Dona Creuza (bairro da pensão)
    varal(x) { R(x - 60, FLOOR - 4, 4, 4, '#5a3a20'); R(x + 56, FLOOR - 8, 4, 8, '#5a3a20'); for (let i = 0; i < 30; i++) R(x - 56 + i * 4, FLOOR - 6 + Math.round(Math.sin(i * .4) * 2), 4, 2, '#d8d8d0');
      const roupa = [['#e84a6a', 12, 10], ['#4a8ae0', 16, 12], ['#f0e060', 10, 8], ['#ffffff', 14, 10]]; roupa.forEach(([cor, w, h], i) => { const xx = x - 46 + i * 26; R(xx - 1, FLOOR - h - 3, w + 2, h + 2, INK); R(xx, FLOOR - h - 2, w, h, cor); R(xx, FLOOR - h - 2, w, 2, 'rgba(255,255,255,.35)'); }); },
    vaso(x) { R(x - 12, FLOOR - 14, 24, 14, INK); R(x - 10, FLOOR - 12, 10, 12, '#c8603a'); R(x + 2, FLOOR - 8, 8, 8, '#a8482a'); R(x - 18, FLOOR - 4, 36, 4, '#4a3020'); for (let i = 0; i < 5; i++) R(x - 8 + i * 4, FLOOR - 22 - (i % 2) * 6, 4, 10 + (i % 2) * 6, i % 2 ? '#3a8a3a' : '#5ab05a'); R(x + 14, FLOOR - 8, 6, 6, '#e84a8a'); },
    janelaChao(x) { R(x - 24, FLOOR - 30, 48, 30, INK); R(x - 22, FLOOR - 28, 44, 26, '#4a8ab8'); R(x - 1, FLOOR - 28, 2, 26, INK); R(x - 22, FLOOR - 16, 44, 2, INK); for (let i = 0; i < 6; i++) R(x - 30 + hsh(x, i) * 60, FLOOR - 4 - hsh(i, x) * 4, 4, 2, '#c8f0ff'); R(x - 20, FLOOR - 26, 8, 4, 'rgba(255,255,255,.5)'); },
    telhas(x) { for (let i = 0; i < 8; i++) { const xx = x - 28 + (i % 4) * 14 + (i > 3 ? 7 : 0), yy = FLOOR - 8 - (i > 3 ? 8 : 0); R(xx - 1, yy - 1, 14, 10, INK); R(xx, yy, 12, 8, '#c8603a'); R(xx, yy, 12, 2, '#e88a5a'); } },
    celularChao(x) { R(x - 10, FLOOR - 6, 20, 6, INK); R(x - 8, FLOOR - 5, 16, 4, Q(T, 3) % 2 ? '#9ad8ff' : '#5a8ab8'); const b = Math.round(Math.sin(T * 3 + x) * 3); R(x - 14, FLOOR - 30 + b, 28, 14, INK); R(x - 12, FLOOR - 28 + b, 24, 10, '#25d366'); txt('...', x, FLOOR - 27 + b, '#ffffff'); },
    balde(x) { R(x - 10, FLOOR - 14, 18, 14, INK); R(x - 8, FLOOR - 12, 14, 10, '#2a6ab8'); R(x - 8, FLOOR - 12, 14, 2, '#6aa8e8'); A(.7, () => R(x + 6, FLOOR - 3, 46, 3, '#5aa8e8')); R(x + 14, FLOOR - 4, 8, 1, '#c8f0ff'); },
    // ---- Tonhão (Monumento ao Índio)
    cone(x) { R(x - 14, FLOOR - 6, 28, 6, INK); R(x - 12, FLOOR - 5, 24, 4, '#f08a24'); R(x - 4, FLOOR - 9, 22, 6, INK); R(x - 2, FLOOR - 8, 18, 4, '#f08a24'); R(x + 4, FLOOR - 8, 4, 4, '#ffffff'); },
    pneuChao(x) { R(x - 16, FLOOR - 10, 32, 10, INK); R(x - 14, FLOOR - 9, 28, 8, '#2a2a30'); R(x - 6, FLOOR - 7, 12, 4, '#5a5a62'); },
    motoTombada(x) { R(x - 34, FLOOR - 14, 68, 14, INK); R(x - 32, FLOOR - 12, 40, 10, '#f08a24'); R(x - 32, FLOOR - 12, 40, 2, '#ffd070'); R(x + 10, FLOOR - 20, 20, 20, INK); R(x + 12, FLOOR - 18, 16, 16, '#4a4e56'); R(x - 44, FLOOR - 18, 16, 16, INK); R(x - 42, FLOOR - 16, 12, 12, '#4a4e56'); R(x - 8, FLOOR - 22, 14, 8, '#3a3a3a'); if (FZ >= 3) P.fogo(x - 8, .5); },
    oleo(x) { A(.85, () => { R(x - 36, FLOOR - 2, 72, 4, '#0a0a0c'); R(x - 26, FLOOR - 4, 50, 2, '#1a1a20'); }); const k = Q(T, 4) % 4; R(x - 20 + k * 10, FLOOR - 3, 10, 1, ['#c8a0ff', '#8ad0ff', '#a0ffb0', '#ffd070'][k]); },
    placa(x) { R(x - 2, FLOOR - 60, 4, 60, '#6a6a72'); c.save(); c.translate(x, FLOOR - 60); c.rotate(.35); R(-14, -14, 28, 28, INK); R(-12, -12, 24, 24, '#c83a2a'); txt('PARE', 0, -4, '#ffffff'); c.restore(); },
    capaceteChao(x) { R(x - 12, FLOOR - 12, 24, 12, INK); R(x - 10, FLOOR - 10, 20, 10, '#2c5a9e'); R(x - 10, FLOOR - 10, 20, 2, '#6a9ae0'); R(x + 2, FLOOR - 6, 10, 4, '#2a3a46'); },
    // ---- Seu Valdomiro (feira)
    bancaTombada(x) { c.save(); c.translate(x, FLOOR); c.rotate(-.2); R(-50, -30, 100, 10, INK); R(-48, -28, 96, 6, '#8a5a2a'); for (let i = 0; i < 6; i++) R(-50 + i * 17, -52, 17, 20, i % 2 ? '#e8e2d2' : '#c83a2a'); R(-50, -54, 102, 4, INK); R(-44, -20, 4, 20, '#5a3a1a'); R(40, -20, 4, 20, '#5a3a1a'); c.restore(); },
    frutas(x) { const cores = ['#e8402a', '#f0a020', '#8ac83a', '#f0d040', '#a83a8a']; for (let i = 0; i < 9; i++) { const xx = x - 44 + hsh(x, i) * 88, rr = 4 + (i % 3); R(xx - rr, FLOOR - rr * 2, rr * 2, rr * 2, INK); R(xx - rr + 1, FLOOR - rr * 2 + 1, rr * 2 - 2, rr * 2 - 2, cores[i % 5]); R(xx - rr + 2, FLOOR - rr * 2 + 2, 2, 2, 'rgba(255,255,255,.5)'); } },
    sacoRasgado(x) { R(x - 16, FLOOR - 24, 30, 24, INK); R(x - 14, FLOOR - 22, 26, 22, '#b09a6a'); R(x - 10, FLOOR - 14, 18, 8, '#e0d0a0'); txt('1KG', x - 1, FLOOR - 14, '#6a3a1a'); R(x + 10, FLOOR - 6, 40, 6, '#f4ecd8'); R(x + 16, FLOOR - 10, 24, 4, '#ffffff');
      if (!LITE) A(.35, () => { for (let i = 0; i < 4; i++) { const ph = (T * .5 + i / 4) % 1; R(x + 14 + i * 8, FLOOR - 12 - ph * 40, 10, 8, '#ffffff'); } }); },
    caixote(x) { R(x - 18, FLOOR - 24, 36, 24, INK); R(x - 16, FLOOR - 22, 32, 20, '#a8742a'); for (let i = 0; i < 3; i++) R(x - 16, FLOOR - 20 + i * 7, 32, 2, '#6a4a1a'); R(x - 10, FLOOR - 30, 16, 6, '#c83a2a'); R(x + 4, FLOOR - 28, 10, 6, '#f0a020'); },
    forno(x) { R(x - 30, FLOOR - 50, 60, 50, INK); R(x - 28, FLOOR - 48, 56, 46, '#a8482a'); for (let yy = FLOOR - 44; yy < FLOOR - 4; yy += 8) R(x - 28, yy, 56, 2, '#6a2a1a'); R(x - 14, FLOOR - 28, 28, 22, '#1a0a08'); R(x - 6, FLOOR - 66, 12, 18, '#6a2a1a');
      SOMA(() => A(.5 + .2 * Math.sin(T * 8), () => R(x - 12, FLOOR - 26, 24, 18, '#ff7a2a'))); if (FZ >= 3) { P.fogo(x, .7); P.fumaca(x, .3); } },
    balancaQ(x) { R(x - 3, FLOOR - 40, 6, 40, '#8a8e96'); R(x - 26, FLOOR - 4, 52, 4, '#5a5e66'); c.save(); c.translate(x, FLOOR - 40); c.rotate(.4); R(-30, -2, 60, 4, '#c8ccd0'); c.restore(); R(x + 18, FLOOR - 8, 22, 8, '#c8ccd0'); R(x - 36, FLOOR - 6, 18, 6, '#c8ccd0'); },
    // ---- Kauã (Serra do Periperi)
    tripe(x) { c.save(); c.translate(x, FLOOR); c.rotate(-1.1); R(-2, -70, 4, 70, '#2a2a30'); R(-14, -84, 28, 28, INK); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; R(Math.cos(a) * 11 - 2, -70 + Math.sin(a) * 11 - 2, 4, 4, '#ffffff'); } c.restore(); R(x - 20, FLOOR - 4, 40, 4, '#2a2a30'); },
    droneChao(x) { R(x - 16, FLOOR - 8, 32, 8, INK); R(x - 14, FLOOR - 7, 28, 6, '#3a3f48'); R(x - 4, FLOOR - 6, 8, 4, Q(T, 2) % 2 ? '#ff3a3a' : '#5a1a1a'); R(x - 24, FLOOR - 10, 10, 2, '#8a8e96'); R(x + 14, FLOOR - 4, 10, 2, '#8a8e96'); if (FZ >= 3 && Q(T, 6) % 3 === 0) R(x + 4, FLOOR - 16, 4, 4, '#bff6ff'); },
    cabos(x) { for (let k = 0; k < 3; k++) { let px = x - 50; for (let i = 0; i < 12; i++) { const yy = FLOOR - 3 - Math.round(Math.abs(Math.sin(i * .7 + k)) * 4); R(px, yy, 9, 2, ['#1a1a1a', '#c83a2a', '#2a6ab8'][k]); px += 9; } } },
    telao(x) { R(x - 2, FLOOR - 120, 4, 120, '#2a2a30'); R(x - 54, FLOOR - 170, 108, 64, INK); R(x - 50, FLOOR - 166, 100, 56, '#0a1020'); for (let i = 0; i < 6; i++) R(x - 46 + i * 16, FLOOR - 160 + (Q(T, 8) + i) % 4 * 10, 12, 6, ['#c8d8ff', '#e83a6a', '#5ae0d0'][i % 3]);
      R(x - 46, FLOOR - 164, 40, 10, Q(T, 2) % 2 ? '#ff3a3a' : '#8a1a1a'); txt('AO VIVO', x - 26, FLOOR - 163, '#ffffff'); if (FZ >= 3) { for (let i = 0; i < 6; i++) R(x - 30 + i * 12, FLOOR - 160 + i * 9, 14, 2, '#ffffff'); R(x - 50, FLOOR - 140, 100, 2, '#ffffff'); } },
    holofote(x) { R(x - 14, FLOOR - 20, 28, 20, INK); R(x - 12, FLOOR - 18, 24, 16, '#3a3a42'); R(x - 8, FLOOR - 16, 16, 12, FZ >= 3 ? '#4a4a3a' : '#fff4a0'); R(x - 18, FLOOR - 4, 36, 4, '#2a2a30'); if (FZ < 3) SOMA(() => A(.12, () => { for (let i = 0; i < 5; i++) R(x - 10 - i * 18, FLOOR - 30 - i * 40, 20 + i * 36, 40, '#fff4a0'); })); },
    coracaoMurcho(x) { R(x - 18, FLOOR - 12, 36, 12, INK); R(x - 16, FLOOR - 10, 14, 8, '#e83a6a'); R(x + 2, FLOOR - 10, 14, 8, '#c82a5a'); R(x - 2, FLOOR - 6, 4, 6, '#a81a4a'); R(x + 18, FLOOR - 2, 30, 2, '#d8d8d0'); },
    // ---- Barão do Café (fazenda)
    sacoCafe(x) { R(x - 18, FLOOR - 28, 36, 28, INK); R(x - 16, FLOOR - 26, 32, 26, '#a8865a'); R(x - 16, FLOOR - 26, 32, 3, '#c8a878'); txt('CAFÉ', x, FLOOR - 18, '#3a2410'); for (let i = 0; i < 10; i++) R(x + 14 + hsh(x, i) * 40, FLOOR - 4 - (i % 2) * 2, 4, 3, i % 2 ? '#6a3a18' : '#3a1a08'); },
    cafeteira(x) { R(x - 22, FLOOR - 50, 44, 50, INK); R(x - 20, FLOOR - 48, 40, 46, '#c8ccd0'); R(x - 20, FLOOR - 48, 6, 46, '#ffffff'); R(x + 18, FLOOR - 40, 14, 6, '#8a8e96'); R(x - 10, FLOOR - 58, 20, 10, '#3a3a42');
      if (!LITE) A(.45, () => { for (let i = 0; i < 4; i++) { const ph = (T * .6 + i / 4) % 1; R(x + 30 + ph * 10, FLOOR - 42 - ph * 50, 8, 10, '#ffffff'); } }); },
    xicaraQ(x) { R(x - 10, FLOOR - 10, 14, 10, INK); R(x - 8, FLOOR - 8, 10, 8, '#f0f0f4'); R(x + 8, FLOOR - 6, 8, 6, '#f0f0f4'); R(x - 20, FLOOR - 3, 24, 3, '#5a3418'); },
    pocaCafe(x) { R(x - 40, FLOOR - 3, 80, 4, '#2a1408'); R(x - 30, FLOOR - 4, 56, 2, '#5a3418'); if (!LITE) A(.35, () => { for (let i = 0; i < 3; i++) { const ph = (T * .5 + i / 3) % 1; R(x - 20 + i * 20, FLOOR - 10 - ph * 30, 6, 8, '#ffffff'); } }); },
    peCafe(x) { R(x - 3, FLOOR - 40, 6, 40, '#4a2e18'); for (let i = 0; i < 5; i++) { const w = 46 - i * 6; R(x - w / 2, FLOOR - 40 - i * 12, w, 14, i % 2 ? '#2a6a2a' : '#3a8a3a'); } for (let i = 0; i < 8; i++) R(x - 18 + hsh(x, i) * 36, FLOOR - 70 + hsh(i, x) * 40, 4, 4, '#c83a2a'); if (FZ >= 3) P.fogo(x, .8); },
    cercaQ(x) { for (let i = 0; i < 4; i++) { c.save(); c.translate(x - 30 + i * 20, FLOOR); c.rotate((hsh(x, i) - .5) * .8); R(-3, -36, 6, 36, '#8a5a2a'); R(-3, -36, 6, 3, '#a87a4a'); c.restore(); } R(x - 34, FLOOR - 20, 70, 4, '#6a4a2a'); },
    // ---- Breno Pitbull (teatro)
    cortinaQ(x) { for (let i = 0; i < 7; i++) { const hh = 14 + hsh(x, i) * 16; R(x - 42 + i * 12, FLOOR - hh, 13, hh, i % 2 ? '#a81a2a' : '#c82a3a'); R(x - 42 + i * 12, FLOOR - hh, 13, 3, '#e8433a'); } R(x - 42, FLOOR - 6, 84, 3, '#e8c24c'); },
    refletorChao(x) { R(x - 18, FLOOR - 22, 36, 22, INK); R(x - 16, FLOOR - 20, 32, 18, '#2a2a30'); R(x - 10, FLOOR - 16, 20, 12, FZ >= 3 ? '#3a3a2a' : '#fff4a0'); R(x + 14, FLOOR - 30, 4, 10, '#5a5e66'); if (FZ >= 3 && Q(T, 7) % 4 === 0) for (let i = 0; i < 5; i++) R(x - 6 + hsh(i, Q(T, 7)) * 12, FLOOR - 30 - i * 5, 3, 3, '#fff4a0'); },
    cadeiraV(x) { c.save(); c.translate(x, FLOOR); c.rotate(1.2); R(-12, -24, 24, 24, INK); R(-10, -22, 20, 10, '#a82a2a'); R(-10, -10, 20, 8, '#c83a3a'); c.restore(); },
    tabuas(x) { for (let i = 0; i < 4; i++) { c.save(); c.translate(x - 24 + i * 16, FLOOR - 4); c.rotate((hsh(x, i) - .5) * 1.2); R(-20, -3, 40, 6, INK); R(-19, -2, 38, 4, '#a8742a'); R(-19, -2, 38, 1, '#d8a050'); c.restore(); } },
    papelao(x) { R(x - 2, FLOOR - 70, 4, 70, '#8a6a3a'); for (let i = 0; i < 4; i++) R(x - 30 + i * 6, FLOOR - 110 + i * 12, 60 - i * 12, 14, '#3a8a3a'); R(x - 32, FLOOR - 112, 64, 2, INK); R(x + 4, FLOOR - 60, 10, 12, '#c8a070'); if (FZ >= 3) { P.fogo(x, 1); } },
    mascaraChao(x) { R(x - 12, FLOOR - 14, 24, 14, INK); R(x - 10, FLOOR - 12, 20, 12, '#f0e8d0'); R(x - 6, FLOOR - 9, 4, 3, INK); R(x + 2, FLOOR - 9, 4, 3, INK); R(x - 4, FLOOR - 4, 8, 2, INK); },
    // ---- Ryan e Bryan (LAN do shopping)
    monitor(x) { R(x - 24, FLOOR - 34, 48, 30, INK); R(x - 22, FLOOR - 32, 44, 26, '#0a1a1a'); for (let i = 0; i < 5; i++) R(x - 20 + hsh(i, Q(T, 6)) * 36, FLOOR - 30 + i * 5, 8, 3, ['#5ae0d0', '#ff5ad8', '#ffffff'][i % 3]); R(x - 22, FLOOR - 20, 44, 2, '#ffffff'); R(x - 4, FLOOR - 4, 8, 4, '#2a2a30'); },
    teclado(x) { R(x - 26, FLOOR - 6, 52, 6, INK); R(x - 24, FLOOR - 5, 48, 4, '#3a3a42'); for (let i = 0; i < 10; i++) R(x - 22 + i * 5, FLOOR - 5, 3, 2, (Q(T, 8) + i) % 5 === 0 ? '#5ae0d0' : '#c8ccd0'); },
    cabosRede(x) { for (let k = 0; k < 2; k++) { let px = x - 44; for (let i = 0; i < 11; i++) { R(px, FLOOR - 3 - Math.round(Math.abs(Math.sin(i * .8 + k * 2)) * 4), 8, 2, k ? '#2a6aa8' : '#e8c24c'); px += 8; } } },
    cpu(x) { R(x - 14, FLOOR - 44, 28, 44, INK); R(x - 12, FLOOR - 42, 24, 40, '#2a2a30'); for (let i = 0; i < 4; i++) R(x - 8, FLOOR - 36 + i * 8, 16, 2, (Q(T, 4) + i) % 2 ? '#5ae0d0' : '#ff5ad8'); if (FZ >= 3) { P.fogo(x, .4); P.fumaca(x, .6); } },
    cadeiraGamer(x) { c.save(); c.translate(x, FLOOR); c.rotate(-1.3); R(-12, -44, 24, 36, INK); R(-10, -42, 20, 32, '#c82a3a'); R(-4, -42, 8, 32, '#1a1a1a'); c.restore(); R(x - 16, FLOOR - 4, 32, 4, '#2a2a30'); },
    gameover(x) { const b = Math.round(Math.sin(T * 2) * 4); R(x - 54, FLOOR - 200 + b, 108, 26, INK); R(x - 52, FLOOR - 198 + b, 104, 22, Q(T, 2) % 2 ? '#ff5ad8' : '#5a1a4a'); txt('GAME OVER', x, FLOOR - 192 + b, '#ffffff', { s: 1 }); },
    // ---- Fred (pátio da escola)
    carteiraV(x) { c.save(); c.translate(x, FLOOR); c.rotate(-.5); R(-24, -24, 48, 6, INK); R(-22, -23, 44, 4, '#a8742a'); R(-20, -18, 4, 18, '#3a3a42'); R(16, -18, 4, 18, '#3a3a42'); c.restore(); },
    paoChao(x) { for (let i = 0; i < 4; i++) { const xx = x - 20 + i * 12; R(xx - 4, FLOOR - 6, 9, 6, INK); R(xx - 3, FLOOR - 5, 7, 4, i === 2 ? '#c88a3a' : '#e8b85a'); } R(x - 24, FLOOR - 2, 48, 2, '#f0d080'); },
    cartaz(x) { R(x - 2, FLOOR - 70, 4, 70, '#5a3a1a'); R(x - 40, FLOOR - 96, 80, 40, INK); R(x - 38, FLOOR - 94, 76, 36, '#ffd24a'); txt('CLUBE DO', x, FLOOR - 90, '#3a2410'); txt('TOPETE', x, FLOOR - 78, '#c83a2a'); if (FZ >= 2) { R(x + 10, FLOOR - 94, 28, 36, 'rgba(0,0,0,.0)'); R(x + 8, FLOOR - 94, 4, 20, INK); R(x + 12, FLOOR - 76, 26, 18, '#e8e2d2'); } },
    armario(x) { c.save(); c.translate(x, FLOOR); c.rotate(-1.45); R(-16, -70, 32, 70, INK); R(-14, -68, 28, 66, '#3a6ab8'); for (let i = 0; i < 4; i++) R(-10, -62 + i * 4, 20, 2, '#1a3a6a'); R(8, -36, 4, 8, '#c8ccd0'); c.restore(); },
    vidro(x) { for (let i = 0; i < 10; i++) { const xx = x - 30 + hsh(x, i) * 60; R(xx, FLOOR - 4, 4 + (i % 3) * 2, 2, i % 2 ? '#c8f0ff' : '#ffffff'); } SOMA(() => A(.2 + .2 * Math.sin(T * 6 + x), () => R(x - 6, FLOOR - 6, 4, 4, '#ffffff'))); },
    mochila(x) { R(x - 14, FLOOR - 22, 28, 22, INK); R(x - 12, FLOOR - 20, 24, 20, '#c83a2a'); R(x - 8, FLOOR - 12, 16, 8, '#a82a2a'); R(x - 4, FLOOR - 26, 8, 6, INK); R(x + 12, FLOOR - 4, 16, 4, '#f0ece0'); },
    // ---- Jorge (praça da catedral, à noite)
    bilhetesChao(x) { for (let i = 0; i < 7; i++) { const xx = x - 36 + hsh(x, i) * 72; R(xx - 1, FLOOR - 7, 12, 7, INK); R(xx, FLOOR - 6, 10, 5, '#f8f0c8'); R(xx + 3, FLOOR - 5, 4, 3, '#d2aaff'); } },
    retratoChao(x) { R(x - 20, FLOOR - 26, 40, 26, INK); R(x - 18, FLOOR - 24, 36, 22, '#c8902a'); R(x - 14, FLOOR - 20, 28, 14, '#8ac8ff'); R(x - 10, FLOOR - 16, 6, 10, '#f0c8a0'); R(x + 4, FLOOR - 16, 6, 10, '#c68a5e'); R(x - 2, FLOOR - 22, 2, 18, '#ffffff'); R(x + 1, FLOOR - 20, 2, 14, INK); },
    tenisChao(x) { R(x - 14, FLOOR - 12, 28, 12, INK); R(x - 12, FLOOR - 10, 24, 6, '#e8e8f0'); R(x - 12, FLOOR - 4, 24, 4, '#9a7ad8'); for (let i = 0; i < 3; i++) R(x - 8 + i * 6, FLOOR - 10, 3, 2, INK); R(x - 22, FLOOR - 4, 10, 2, '#e8e8f0'); },
    vitralCacos(x) { const cores = ['#9a7ad8', '#5ad0ff', '#ffd24a', '#ff8aaa', '#5af07a']; for (let i = 0; i < 12; i++) { const xx = x - 44 + hsh(x, i) * 88; R(xx, FLOOR - 4 - (i % 3) * 2, 6, 4, cores[i % 5]); } SOMA(() => A(.18 + .1 * Math.sin(T * 3 + x), () => R(x - 50, FLOOR - 40, 100, 40, cores[Q(T, 1) % 5]))); },
    orelhao(x) { c.save(); c.translate(x, FLOOR); c.rotate(-1.35); R(-3, -80, 6, 80, '#5a5e66'); R(-22, -110, 44, 34, INK); R(-20, -108, 40, 30, '#e8a020'); R(-14, -96, 28, 16, '#2a2a30'); c.restore(); for (let i = 0; i < 14; i++) R(x + 20 + i * 4, FLOOR - 6 - Math.round(Math.sin(i * .9 + T * 2) * 3), 3, 2, '#1a1a1a'); R(x + 76, FLOOR - 8, 14, 6, '#1a1a1a'); },
    coracaoPapel(x) { R(x - 30, FLOOR - 20, 26, 20, INK); R(x - 28, FLOOR - 18, 22, 16, '#ff8aaa'); R(x + 4, FLOOR - 16, 26, 16, INK); R(x + 6, FLOOR - 14, 22, 12, '#e86a8a'); R(x - 6, FLOOR - 18, 2, 4, '#ffffff'); R(x + 2, FLOOR - 10, 2, 4, '#ffffff'); }
  };

  /* ======================================================================
     CADA LUGAR: público, plataforma, partículas da frente e o que quebra em cada fase
     estragos: [fase, peça, posição (fração da meia-arena: -1 = cerca esquerda, 1 = cerca direita)]
     ====================================================================== */
  const LUGAR = {
    creuza: { publico: ['c2i_vizinha', 'c2i_vizinha2', 'c2i_vizinha', 'c2i_vizinha2'], plat: 'telhado', vida: 'fofoca',
      estragos: [[2, 'varal', -.55], [2, 'vaso', .2], [2, 'celularChao', -.15], [2, 'racha', .5], [2, 'janelaChao', .78], [2, 'balde', -.85],
        [3, 'telhas', -.35], [3, 'racha', -.7], [3, 'fumaca', .62], [3, 'fogo', .62], [3, 'vaso', .9], [3, 'racha', .05], [3, 'papeis', .38]] },
    tonhao: { publico: ['c2i_motoca', 'c2i_motoca', 'c2i_motoca', 'c2i_motoca'], plat: 'bagageiro', vida: 'escape',
      estragos: [[2, 'cone', -.6], [2, 'oleo', .1], [2, 'pneuChao', .55], [2, 'racha', -.25], [2, 'capaceteChao', .85], [2, 'cone', .35],
        [3, 'motoTombada', -.8], [3, 'placa', .72], [3, 'oleo', -.4], [3, 'racha', .3], [3, 'fumaca', -.8], [3, 'fogo', .15]] },
    valdomiro: { publico: ['c2i_feirante', 'c2i_feirante', 'c2i_feirante', 'c2i_feirante'], plat: 'banca', vida: 'polvilho',
      estragos: [[2, 'frutas', -.4], [2, 'sacoRasgado', .3], [2, 'caixote', -.8], [2, 'racha', .6], [2, 'bancaTombada', .82], [2, 'frutas', .05],
        [3, 'forno', -.62], [3, 'balancaQ', .55], [3, 'sacoRasgado', -.15], [3, 'racha', -.3], [3, 'fogo', .9], [3, 'fumaca', .9]] },
    kaua: { publico: ['c2i_seguidor', 'c2i_seguidor', 'c2i_seguidor', 'c2i_seguidor'], plat: 'andaime', vida: 'likes',
      estragos: [[2, 'tripe', -.5], [2, 'cabos', .15], [2, 'droneChao', .6], [2, 'racha', -.1], [2, 'holofote', .88], [2, 'coracaoMurcho', -.85],
        [3, 'telao', -.72], [3, 'droneChao', .3], [3, 'racha', .45], [3, 'fumaca', .88], [3, 'fogo', .88], [3, 'tripe', .7]] },
    barao: { publico: ['c2i_jagunco', 'c2i_jagunco', 'c2i_jagunco', 'c2i_jagunco'], plat: 'sacas', vida: 'vapor',
      estragos: [[2, 'sacoCafe', -.5], [2, 'xicaraQ', .2], [2, 'pocaCafe', .55], [2, 'cercaQ', -.85], [2, 'racha', .05], [2, 'cafeteira', .85],
        [3, 'peCafe', -.7], [3, 'peCafe', .7], [3, 'pocaCafe', -.2], [3, 'racha', .35], [3, 'fumaca', -.7], [3, 'sacoCafe', .4]] },
    breno: { publico: ['c2i_valentao', 'c2i_valentao', 'c2i_valentao', 'c2i_valentao'], plat: 'palco', vida: 'palco',
      estragos: [[2, 'cortinaQ', -.55], [2, 'cadeiraV', .25], [2, 'refletorChao', .6], [2, 'tabuas', -.15], [2, 'mascaraChao', .85], [2, 'racha', -.85],
        [3, 'papelao', -.78], [3, 'papelao', .78], [3, 'tabuas', .4], [3, 'racha', .05], [3, 'fumaca', -.78], [3, 'cadeiraV', -.35]] },
    gemeos: { publico: ['c2i_gamer', 'c2i_gamer', 'c2i_gamer', 'c2i_gamer'], plat: 'mesaLan', vida: 'pixels',
      estragos: [[2, 'monitor', -.5], [2, 'teclado', .15], [2, 'cabosRede', .55], [2, 'racha', -.2], [2, 'cadeiraGamer', .85], [2, 'monitor', -.88],
        [3, 'cpu', -.7], [3, 'cpu', .7], [3, 'gameover', 0], [3, 'teclado', -.3], [3, 'racha', .35], [3, 'monitor', .4]] },
    fred: { publico: ['c2i_aluno', 'c2i_aluna', 'c2i_aluno', 'c2i_aluna'], plat: 'carteira', vida: 'folhas',
      estragos: [[2, 'carteiraV', -.5], [2, 'paoChao', .15], [2, 'cartaz', .62], [2, 'mochila', -.15], [2, 'racha', .4], [2, 'carteiraV', .88],
        [3, 'armario', -.75], [3, 'vidro', .3], [3, 'carteiraV', -.25], [3, 'racha', -.5], [3, 'fumaca', .75], [3, 'vidro', -.85]] },
    jorge: { publico: [], plat: 'vitral', vida: 'chuva',
      estragos: [[2, 'bilhetesChao', -.45], [2, 'bilhetesChao', .5], [2, 'racha', .1], [3, 'retratoChao', -.6], [3, 'coracaoPapel', .35], [3, 'racha', -.2], [3, 'tenisChao', .75],
        [4, 'vitralCacos', -.3], [4, 'vitralCacos', .6], [4, 'racha', .8], [4, 'fumaca', -.85], [5, 'orelhao', -.78], [5, 'racha', -.5], [5, 'fogo', .9], [5, 'fumaca', .9], [5, 'vitralCacos', .1]] }
  };

  /* ---------- público atrás da cerca ---------- */
  function publico(L) {
    if (LITE || !L.publico.length || !window.Art?.drawCharacter) { if (SK.slug === 'jorge') pombos(); return; }
    L.publico.forEach((tipo, i) => { const lado = i % 2 ? 1 : -1, ordem = Math.floor(i / 2), wx = HOME + lado * (MEIA + 70 + ordem * 52), x = sx(wx); if (x < -60 || x > W + 60) return;
      if (FZ >= 3 && i >= 2) return; // na última fase metade foge
      const pula = FZ >= 2 ? Math.abs(Math.sin(T * 7 + i * 1.7)) * 6 : Math.abs(Math.sin(T * 2 + i)) * 2;
      c.save(); c.translate(Math.round(x), Math.round(FLOOR - 6 - pula)); c.scale(.82, .82);
      try { window.Art.drawCharacter(c, tipo, 0, 0, { facing: -lado, frame: T + i, attack: FZ >= 2 && Q(T + i, 2) % 3 === 0, attackProgress: .5, grounded: true }); } catch (e) {}
      c.restore();
      if (Q(T * .5 + i * .37, 1) % 4 === 0) { const s = ['UHUU!', 'BRIGA!', 'EITA!', 'VAI!'][i % 4]; c.fillStyle = INK; R(x - 22, FLOOR - 100 - pula, 44, 14, INK); R(x - 20, FLOOR - 98 - pula, 40, 10, '#f8f0d8'); txt(s, x, FLOOR - 97 - pula, '#3a2410'); } });
  }
  function pombos() { for (let i = 0; i < 5; i++) { const wx = HOME + (i % 2 ? 1 : -1) * (MEIA + 60 + i * 30), x = sx(wx), bic = Q(T + i, 3) % 3 === 0; if (x < -30 || x > W + 30) continue; R(x - 8, FLOOR - 10, 15, 8, INK); R(x - 7, FLOOR - 9, 13, 6, '#8a9096'); R(x + (bic ? 6 : 4), FLOOR - (bic ? 8 : 14), 6, 6, '#8a9096'); R(x + (bic ? 10 : 8), FLOOR - (bic ? 6 : 12), 3, 2, '#e8833a'); } }

  /* ---------- a cerca nas pontas da arena: mourão da roça, arame e fita zebrada, lâmpada na cor do vilão ---------- */
  function cerca(wx) { const x = Math.round(sx(wx) / 2) * 2; if (x < -40 || x > W + 40) return; const top = FLOOR - 104;
    A(.12, () => R(x - 8, 0, 16, FLOOR, COR));
    R(x - 18, FLOOR - 8, 36, 8, '#16120e'); R(x - 16, FLOOR - 8, 32, 2, '#5a5046');
    R(x - 7, top, 14, 100, INK); R(x - 5, top + 2, 10, 96, '#7a5432'); R(x - 5, top + 2, 3, 96, '#a87a4a'); for (let y = top + 10; y < FLOOR - 10; y += 16) R(x - 5, y, 10, 2, '#4a3220');
    for (let k = 0; k < 3; k++) { const yy = top + 20 + k * 26; R(x - 30, yy, 60, 2, '#8a8e96'); for (let i = -2; i <= 2; i++) R(x + i * 12 - 1, yy - 2, 3, 6, '#c8ccd0'); }
    for (let yy = top + 34; yy < top + 50; yy += 2) for (let cx = -28; cx < 28; cx += 2) R(x + cx, yy, 2, 2, ((cx + yy) / 2 + Q(T, 6)) % 8 < 4 ? '#e8c24c' : '#26221c');
    const on = Q(T, 4) % 2 === 0; R(x - 7, top - 14, 14, 12, INK); R(x - 5, top - 12, 10, 8, on ? COR : '#3a2a1a'); if (on) SOMA(() => A(.22, () => R(x - 16, top - 22, 32, 26, COR))); }

  /* ---------- plataformas com a cara do lugar (mesma caixa do kit da C1) ---------- */
  function plataforma(est, x, y, w) {
    if (est === 'telhado') { R(x - 2, y - 2, w + 4, 18, INK); for (let i = 0; i < w; i += 12) { R(x + i, y, 12, 10, '#c8603a'); R(x + i, y, 12, 2, '#e88a5a'); R(x + i + 10, y, 2, 10, '#8a3a20'); } R(x, y + 10, w, 6, '#e8e2d2'); R(x + w - 26, y - 18, 16, 16, INK); R(x + w - 24, y - 16, 12, 14, '#c8603a'); R(x + w - 26, y - 26, 4, 10, '#3a8a3a'); R(x + w - 18, y - 30, 4, 14, '#5ab05a'); return; }
    if (est === 'bagageiro') { R(x - 2, y - 2, w + 4, 14, INK); R(x, y, w, 10, '#3a3a42'); for (let i = 4; i < w - 4; i += 10) R(x + i, y + 2, 6, 6, '#8a8e96'); R(x, y, w, 2, '#c8ccd0'); R(x + 10, y + 12, 4, 10, '#2a2a30'); R(x + w - 14, y + 12, 4, 10, '#2a2a30'); R(x + w / 2 - 14, y - 12, 28, 12, INK); R(x + w / 2 - 12, y - 10, 24, 8, '#f08a24'); return; }
    if (est === 'banca') { R(x - 2, y - 2, w + 4, 14, INK); R(x, y, w, 10, '#8a5a2a'); R(x, y, w, 2, '#c8904a'); for (let i = 0; i < w; i += 16) R(x + i, y + 12, 16, 8, (i / 16) % 2 ? '#e8e2d2' : '#c83a2a'); R(x, y + 20, w, 2, INK); for (let i = 6; i < w - 10; i += 18) { R(x + i, y - 8, 8, 8, ['#e8402a', '#f0a020', '#8ac83a'][(i / 18 | 0) % 3]); R(x + i + 1, y - 7, 2, 2, 'rgba(255,255,255,.5)'); } return; }
    if (est === 'andaime') { R(x - 2, y - 2, w + 4, 12, INK); R(x, y, w, 8, '#5a5e66'); for (let i = 0; i < w; i += 8) R(x + i, y + 2, 4, 4, '#2a2a30'); R(x, y, w, 2, '#c8ccd0'); R(x + 6, y + 10, 4, FLOOR - y - 10, '#4a4e56'); R(x + w - 10, y + 10, 4, FLOOR - y - 10, '#4a4e56');
      for (let yy = y + 20; yy < FLOOR - 10; yy += 30) R(x + 10, yy, w - 20, 2, '#4a4e56'); R(x + w - 22, y - 16, 12, 16, INK); R(x + w - 20, y - 14, 8, 8, '#fff4a0'); return; }
    if (est === 'sacas') { const n = Math.max(2, Math.round(w / 34)), sw = w / n; for (let i = 0; i < n; i++) { R(x + i * sw - 1, y - 1, sw + 2, 16, INK); R(x + i * sw + 1, y + 1, sw - 2, 12, '#a8865a'); R(x + i * sw + 1, y + 1, sw - 2, 3, '#c8a878'); txt('CAFÉ', x + i * sw + sw / 2, y + 4, '#3a2410'); } return; }
    if (est === 'palco') { R(x - 2, y - 2, w + 4, 16, INK); R(x, y, w, 12, '#8a4a2a'); for (let i = 0; i < w; i += 14) R(x + i, y, 2, 12, '#5a2a1a'); R(x, y, w, 2, '#c87a4a'); R(x, y + 12, w, 4, '#a81a2a'); for (let i = 6; i < w; i += 16) R(x + i, y + 12, 4, 4, Q(T, 4) % 2 === (i / 16 | 0) % 2 ? '#fff4a0' : '#8a6a2a'); return; }
    if (est === 'mesaLan') { R(x - 2, y - 2, w + 4, 12, INK); R(x, y, w, 8, '#2a2a30'); R(x, y, w, 2, '#5ae0d0'); R(x + 6, y + 10, 4, 16, '#1a1a1a'); R(x + w - 10, y + 10, 4, 16, '#1a1a1a');
      for (let i = 8; i < w - 24; i += 40) { R(x + i, y - 22, 26, 20, INK); R(x + i + 2, y - 20, 22, 14, (Q(T, 3) + i) % 3 ? '#0a3a3a' : '#5ae0d0'); R(x + i + 4, y - 18, 10, 2, '#ff5ad8'); R(x + i + 10, y - 4, 6, 4, '#3a3a42'); } return; }
    if (est === 'carteira') { R(x - 2, y - 2, w + 4, 12, INK); R(x, y, w, 8, '#a8742a'); R(x, y, w, 2, '#d8a050'); for (let i = 8; i < w; i += 46) { R(x + i, y + 8, 4, 18, '#3a3a42'); R(x + i + 26, y + 8, 4, 18, '#3a3a42'); } R(x + 10, y - 6, 18, 6, '#f0ece0'); R(x + 12, y - 4, 14, 1, '#4a6ab8'); return; }
    if (est === 'vitral') { R(x - 2, y - 2, w + 4, 16, INK); R(x, y, w, 12, '#6a6a72'); R(x, y, w, 2, '#a8a8b0'); for (let i = 4; i < w - 8; i += 12) R(x + i, y + 4, 8, 6, ['#9a7ad8', '#5ad0ff', '#ffd24a', '#ff8aaa'][(i / 12 | 0) % 4]);
      SOMA(() => A(.12 + .05 * Math.sin(T * 2 + x), () => R(x, y + 14, w, 30, '#9a7ad8'))); return; }
    R(x - 2, y - 2, w + 4, 14, INK); R(x, y, w, 10, '#8a5a2a'); R(x, y, w, 2, '#c8904a');
  }

  /* ---------- o estrago: aparece na fase dele; na troca de fase cai do alto com poeira ---------- */
  function estragos(L) {
    for (const [fz, tipo, f] of L.estragos) { if (fz > FZ) continue; const wx = HOME + f * (MEIA + 40), x = sx(wx); if (x < -140 || x > W + 140) continue;
      const t0 = tFase[fz], k = t0 == null ? 1 : ease((T - t0) / .55), dy = (1 - k) * -420;
      c.save(); c.translate(0, Math.round(dy)); try { P[tipo]?.(x, hsh(f * 10, fz)); } catch (e) {} c.restore();
      if (t0 != null && T - t0 > .5 && T - t0 < 1.2 && tipo !== 'fumaca' && tipo !== 'fogo' && tipo !== 'racha') { const q = (T - t0 - .5) / .7; A(1 - q, () => { for (let i = 0; i < 6; i++) R(x - 30 + i * 12 - q * 20 * (i < 3 ? 1 : -1), FLOOR - 10 - q * 24 - (i % 2) * 6, 10 + q * 10, 8, '#c8b8a0'); }); } }
  }

  /* ---------- partículas da frente (vida do lugar, mais forte a cada fase) ---------- */
  function frenteVida(L) { const n = (LITE ? 4 : 9) + FZ * (LITE ? 2 : 4), viz = (i, vy, vx = 0) => ({ x: ((hsh(i) * W * 1.4 - CAM * 1.15 + vx * T) % (W + 40) + W + 40) % (W + 40) - 20, y: ((hsh(i * 7) * H + vy * T) % (H + 20) + H + 20) % (H + 20) - 10 });
    if (L.vida === 'fofoca') for (let i = 0; i < n; i++) { const p = viz(i, -24, 14); if (i % 3) { R(p.x, p.y, 8, 6, '#f0ece0'); R(p.x + 2, p.y + 2, 4, 1, '#8a8a90'); } else { R(p.x, p.y, 14, 8, '#ffffff'); txt('...', p.x + 7, p.y, '#d0508a'); } }
    else if (L.vida === 'escape') for (let i = 0; i < n; i++) { const p = viz(i, -14, -30); A(.35, () => R(p.x, p.y, 14 + (i % 3) * 6, 8, '#8a8070')); }
    else if (L.vida === 'polvilho') for (let i = 0; i < n * 1.5; i++) { const p = viz(i, 18, 10); R(p.x, p.y, 3, 3, i % 4 ? '#fffaf0' : '#e8dcc0'); }
    else if (L.vida === 'likes') for (let i = 0; i < n; i++) { const p = viz(i, -40, 6), b = i % 3; if (b === 0) { R(p.x, p.y, 4, 4, '#e83a6a'); R(p.x + 4, p.y, 4, 4, '#e83a6a'); R(p.x + 2, p.y + 4, 4, 4, '#e83a6a'); } else R(p.x, p.y, 4, 4, ['#c8d8ff', '#5ae0d0'][b - 1]); }
    else if (L.vida === 'vapor') for (let i = 0; i < n; i++) { const p = viz(i, -20, 8); if (i % 2) A(.3, () => R(p.x, p.y, 10, 12, '#ffffff')); else R(p.x, p.y, 6, 4, i % 4 ? '#3a8a3a' : '#6a3a18'); }
    else if (L.vida === 'palco') { for (let i = 0; i < n; i++) { const p = viz(i, 36, 10); R(p.x, p.y, 4, 3, ['#e8433a', '#ffd24a', '#5ae0d0', '#ffffff'][i % 4]); } if (FZ < 3) SOMA(() => A(.08, () => { for (let k = 0; k < 3; k++) { const x0 = W / 2 + Math.sin(T * .7 + k * 2) * 300; for (let i = 0; i < 8; i++) R(x0 - 10 - i * 10, i * 55, 20 + i * 20, 55, '#fff4a0'); } })); }
    else if (L.vida === 'pixels') for (let i = 0; i < n; i++) { const p = viz(i, -12, 0); if (Q(T * 3 + i, 1) % 3) R(Math.round(p.x / 8) * 8, Math.round(p.y / 8) * 8, 8, 8, ['#5ae0d0', '#ff5ad8', '#c8fff8'][i % 3]); }
    else if (L.vida === 'folhas') for (let i = 0; i < n; i++) { const p = viz(i, 30, 20); R(p.x, p.y, 6, 4, i % 3 ? '#5a9a3a' : '#e8c24c'); }
    else if (L.vida === 'chuva') { const m = (LITE ? 30 : 60) + FZ * 24; A(.55, () => { for (let i = 0; i < m; i++) { const p = viz(i, 620, -90); R(p.x, p.y, 2, 12, '#b8c8f0'); } }); for (let i = 0; i < 6 + FZ * 2; i++) { const p = viz(i + 400, 22, 18); R(p.x, p.y, 8, 6, '#f8f0c8'); } }
    if (FZ >= 3 && !LITE) for (let i = 0; i < 10; i++) { const ph = (T * .45 + i / 10) % 1, x = sx(HOME + (hsh(i * 5) * 2 - 1) * MEIA) + Math.sin(T * 2 + i) * 14; R(x, FLOOR - ph * 300, 3, 3, ph < .5 ? '#ffe070' : COR); }
  }

  /* ======================================================================
     API
     ====================================================================== */
  function comecar(skin) { tFase = {}; pedeFase = 0; SK = skin; }
  function fase(n) { pedeFase = n; }
  function fundo(ctx, o) {
    c = ctx; SK = o.skin; T = o.t; CAM = o.camera; HOME = o.home; FZ = o.fz || 1; COR = SK.cor || '#ffd24a'; LITE = !!window.Graphics?.isLite?.();
    const lim = window.ArenaC1Info?.limites?.(SK.kit) || [-SK.meia, SK.meia]; MEIA = Math.max(Math.abs(lim[0]), Math.abs(lim[1]));
    if (pedeFase) { tFase[pedeFase] = T; pedeFase = 0; }
    const L = LUGAR[SK.slug]; if (!L || !window.Art?.drawScene) return false;
    c.save(); c.imageSmoothingEnabled = false;
    window.Art.drawScene(ctx, SK.cena, Math.round(SK.centro - HOME + CAM), T);
    publico(L); estragos(L);
    for (const d of [-1, 1]) cerca(HOME + d * MEIA);
    const PL = window.ArenaC1Info?.plataformas?.(SK.kit) || window.WorldData?.arenaPlatforms?.[SK.kit] || [];
    for (const [px0, py, pw] of PL) { const x = Math.round(sx(HOME + px0)); if (x > W + 10 || x + pw < -10) continue; plataforma(L.plat, x, py, pw); }
    c.restore(); return true;
  }
  function frente(ctx, o) { c = ctx; SK = o.skin; T = o.t; CAM = o.camera; HOME = o.home; FZ = o.fz || 1; COR = SK.cor || '#ffd24a'; LITE = !!window.Graphics?.isLite?.();
    const L = LUGAR[SK.slug]; if (!L) return; c.save(); c.imageSmoothingEnabled = false; try { frenteVida(L); } catch (e) {} c.restore(); }
  window.C2LutasArena = Object.freeze({ comecar, fase, fundo, frente, LUGAR, PECAS: P });
})();
