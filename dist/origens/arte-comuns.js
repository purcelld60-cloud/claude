/* Da Roça Origens · ARTE DAS LUTAS, inimigos comuns: Robô de Lata, Robô-TV, Aranha de Sucata, Drone 89, Capanga e Mercenário.
   Cada um ganha uma arena de emboscada própria (mesmo padrão das arenas de chefe, só mais curta) e os golpes com aviso. */
(() => {
  'use strict';
  const K = window.OrigensArte, RC = K?.receita; if (!K || !RC || K.ARENAS.patio) return;
  const { LW, LH, CH, AW, clamp, hsh, Q, R, P, A_, SOMA, ell, anel, lin, mix, txt, bloco } = K;
  const art = (tipo, esc = 1) => (ctx, x, y, o) => window.Art?.drawCharacter?.(ctx, tipo, x, y, { ...o, scale: esc });
  const CREME = ['#a39272', '#d6c6a0', '#efe4c6', '#fffaf0', '#1c1814'], ACO = ['#2e343c', '#46505a', '#76828e', '#b8c2cc', '#0a0c10'], VERM = ['#741c18', '#b4302a', '#de583c', '#ff9a6a', '#1c0e0e'];
  const T_MET = K.TEMA.metal;
  const sanfona = (x0, y0, x1, y1) => { const n = Math.max(2, Math.round(Math.abs(x1 - x0) / 5)); for (let i = 0; i <= n; i++) { const k = i / n, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k, s = i % 2 ? 4 : 6; bloco(x - s / 2, y - s / 2, s, s, i % 2 ? ACO : CREME, { tex: false }); } };

  /* ---------- ROBÔ DE LATA · Pátio de testes da Dourado Robótica (manhã) ---------- */
  K.arena('patio', { id: 'patio', nome: 'PÁTIO DE TESTES · DOURADO ROBÓTICA', hora: 9.5, fora: true, cor: '#de583c',
    shader: { calor: .6, fx: { bloom: .12, split: .25, sombra: [.92, .96, 1.1], luz: [1.08, 1.02, .9], grao: .01 } },
    camadas: [
      [.04, 'mar', (w) => { R(0, 150, w, 50, '#5a8ab0'); for (let x = 0; x < w; x += 2) { const y = 142 - Math.max(0, 30 - Math.abs(x - w * .3) * .25) + Math.sin(x * .03) * 2; R(x, y, 2, 152 - y, '#6a8a7a'); } for (let x = 0; x < w; x += 8) R(x, 152 + (x % 24 ? 0 : 2), 4, 1, '#a8d0e8'); }],
      [.15, 'fabrica', (w) => { for (let i = 0; i < 5; i++) { const x = 20 + i * 160; bloco(x, 110, 130, 86, ['#8a8a86', '#b0b0aa', '#d0d0c8', '#f0f0e8', '#2a2a28'], { tex: .04 }); for (let k = 0; k < 6; k++) R(x + 8 + k * 20, 124, 12, 10, '#3a4a5a'); for (let k = 0; k < 130; k += 10) { R(x + k, 104, 10, 6, '#7a7a76'); R(x + k, 104, 5, 6, '#9a9a94'); } R(x + 100, 70, 10, 40, '#7a6a5a'); R(x + 100, 70, 10, 2, '#c8302a'); }
        const tx = w / 2; R(tx - 2, 60, 4, 50, '#5a5a5a'); R(tx - 22, 60, 4, 50, '#5a5a5a'); K.ell(tx - 10, 46, 22, 16, '#c8c8c0'); K.ell(tx - 12, 42, 16, 10, '#e8e8e0'); txt('DOURADO', tx - 10, 42, 1, '#c88e2a'); K.chaoBase(196, ['#5a5a54', '#7a7a74', '#9a9a94', '#c0c0b8'], 'concreto', 3); }],
      [.45, 'pista', (w) => { for (let x = 0; x < w; x += 4) { R(x, 172, 1, 24, '#5a5a5a'); } R(0, 172, w, 2, '#8a8a8a'); R(0, 186, w, 1, '#8a8a8a'); // alambrado
        for (let i = 0; i < 4; i++) { const x = 60 + i * 190; bloco(x, 150, 26, 8, ['#a8781a', '#e8b030', '#ffd060', '#fff0a0', '#3a2a08']); txt('TESTE ' + (i + 1), x + 13, 151, 1, '#3a2a08'); R(x + 12, 158, 2, 38, '#3a3a3a'); } K.chaoBase(196, ['#4a4a46', '#6a6a64', '#8a8a84', '#b0b0a8'], 'concreto', 5); }],
      [1, 'chao', (w) => { K.chaoBase(CH, ['#3a3a38', '#5a5a56', '#7a7a74', '#a0a098'], 'concreto', 7); for (let x = 0; x < w; x += 40) R(x, CH + 20, 20, 2, '#e8e0a0'); R(0, CH + 2, w, 2, '#e8c020'); }]
    ],
    entre: {
      mar(t, cam, fz, E) { K.nevoa(150, 24, '#d0e0e8', .35); },
      fabrica(t, cam, fz, E) { const o = K.ox(.15, cam); for (let i = 0; i < 5; i++) K.fumaca(o + 125 + i * 160, 66, t, 5, '#9a9a96', 50, i); },
      pista(t, cam, fz, E) { const o = K.ox(.45, cam); for (let i = 0; i < 7; i++) { const x = o + ((i * 60 + t * 18) % 520) - 20, f = Math.sin(t * 8 + i) * 2; // robôs em fila marchando
          R(x - 3, 182, 6, 8, CREME[1]); R(x - 3, 182, 6, 1, CREME[2]); R(x - 2, 178, 4, 4, ACO[2]); P(x - 1, 179, '#ff3a2a'); R(x - 3 + Math.round(f / 2), 190, 2, 6, ACO[1]); R(x + 1 - Math.round(f / 2), 190, 2, 6, ACO[1]); }
        const bx0 = o + 120, b = Math.round(Math.sin(t * 2) * 2); R(bx0, 140, 1, 24, '#3a2a1a'); R(bx0 + 1, 140 + b, 14, 8, '#c8302a'); R(bx0 + 1, 140 + b, 14, 2, '#e8584a'); } // bandeira
    },
    vivo(t, cam, fz, E) { for (let i = 0; i < 5; i++) K.passaro((i * 90 + t * 30) % 560 - 40 - cam * .2, 40 + i * 6 + Math.sin(t * 2 + i) * 3, t, '#3a3a44', i);
      const oc = K.ox(1, cam); for (let i = 0; i < 3; i++) { const x = oc + 100 + i * 220, perto = E.perto(x + cam, 30), bal = perto ? Math.round(Math.sin(t * 14) * 4) : 0; // bonecos de teste (balançam quando passa)
        R(x - 1, CH - 30, 3, 30, '#5a4a3a'); bloco(x - 7 + bal, CH - 48, 14, 18, ['#a87a4a', '#c89a6a', '#e8c09a', '#fff0d0', '#3a2a1a']); K.ell(x + bal, CH - 54, 5, 5, '#c89a6a'); R(x - 3 + bal, CH - 44, 6, 6, '#c8302a'); R(x - 1 + bal, CH - 42, 2, 2, '#fff6d8'); K.ao(x - 4, CH, 8, .4, 3); }
      const tx = oc + AW / 2 + 140; K.gente(tx, CH, t, 77, { roupa: '#e8e8e0', cabelo: '#3a2a1a' }); R(tx + 2, CH - 10, 4, 5, '#a87a4a'); },
    frente(t, cam, fz, E) { const o = Math.round(-cam * 1.25); for (let i = 0; i < 6; i++) { const x = ((o + i * 170) % 1020 + 1020) % 1020 - 120; if (i % 2) { for (let k = 0; k < 3; k++) { bloco(x + k * 10, LH - 22, 10, 22, ['#c84a1a', '#e86a2a', '#ff9a5a', '#ffd0a0', '#3a1404']); R(x + k * 10 + 1, LH - 14, 8, 3, '#ffffff'); } } else { bloco(x, LH - 26, 40, 26, ['#5a3a1a', '#8a5a2a', '#b08040', '#e0b070', '#1a0e06']); txt('LOTE 1', x + 20, LH - 18, 1, '#3a2010'); } } },
    luzes() {},
    particula(t, fz, E) { for (let i = 0; i < (E.lite ? 4 : 10); i++) { const x = (hsh(i, 1) * 500 + t * 12) % 500, y = CH - 6 - ((t * 10 + hsh(i) * 100) % 60); A_(.35, () => R(x, y, 2, 1, '#d8d0b8')); } }
  });
  K.golpes('robo89', [
    { id: 'soco', nome: 'Soco-sanfona', aviso: 'SOCO-SANFONA! SAIA DO ALCANCE', pose: 'tiro', tA: .7, tG: .7, tR: .6, run(E) { const b = E.boss, d = E.hx < b.x ? -1 : 1, y = CH - 22, alc = 90;
      if (E.fase === 'aviso') { E.atras(() => K.avisoChao(Math.min(b.x, b.x + d * alc), Math.max(b.x, b.x + d * alc), E.t, E.k, '#de583c')); E.frente(() => K.carga(b.x + d * 10, y, E.k, '#de583c', E.t)); }
      if (E.fase === 'golpe') { const k = E.k, ext = (k < .4 ? k / .4 : 1 - (k - .4) / .6) * alc, x1 = b.x + d * (10 + ext); E.frente(() => { sanfona(b.x + d * 8, y, x1, y); bloco(x1 - 5, y - 6, 10, 12, ACO, { riv: true }); R(x1 + d * 4, y - 6, 3, 3, ACO[4]); R(x1 + d * 4, y + 3, 3, 3, ACO[4]); });
        E.acerta(Math.min(x1 - 6, x1 + 6), Math.max(x1 - 6, x1 + 6), y - 8, y + 8, { tema: T_MET, forca: 1 }); if (k > .35 && k < .45 && E.uma('b')) E.bate(x1, y, { tipo: 'ar', forca: 1, tema: T_MET }); } } },
    RC.onda({ id: 'vapor', nome: 'Apito da válvula', aviso: 'VAPOR NO CHÃO! PULE', cor: '#fff6d8', v: 170, alt: 16, tema: T_MET,
      crista: (x, d, ch) => { for (let k = 0; k < 3; k++) { const r = 4 + (k % 2) * 2; K.ell(x - d * k * 3, ch - 4 - k * 4, r + 1, r * .8 + 1, '#a8a090'); K.ell(x - d * k * 3, ch - 4 - k * 4, r, r * .8, '#efe8d8'); } },
      sinal: (E) => E.frente(() => { const b = E.boss; for (let k = 0; k < 3; k++) { const q = (E.t * 3 + k / 3) % 1; A_(1 - q, () => K.ell(b.x, b.y - b.alto - 2 - q * 10, 2 + q * 2, 2, '#ffffff')); } }) })
  ]);
  K.inimigo('robo89', { nome: 'ROBÔ DE LATA', arena: 'patio', tipo: 'comum', nivel: 2, cor: '#de583c', tema: T_MET, desenho: art('o_robo89', 1.1), alto: 80, largura: 26, ponta: [24, 48], casa: 330 });

  /* ---------- ROBÔ-TV · Vitrine da Eletro Itabuna, Av. do Cinquentenário (noite de chuva) ---------- */
  K.arena('vitrine', { id: 'vitrine', nome: 'ELETRO ITABUNA · AV. DO CINQUENTENÁRIO', hora: 21, fora: true, cor: '#5ae88a',
    shader: { fx: { bloom: .42, split: .45, sombra: [.86, .86, 1.2], luz: [1.14, .94, 1.02], lampadas: 1, grao: .018, ca: .12 } },
    camadas: [
      [.06, 'predios', (w) => { for (let i = 0; i < 20; i++) { const x = i * 40, hh = 60 + hsh(i, 2) * 70; bloco(x, 196 - hh, 38, hh, ['#14141e', '#1e1e2c', '#2a2a3a', '#3a3a4e', '#08080c'], { tex: .03 }); for (let j = 0; j < hh - 16; j += 12) for (let k = 0; k < 3; k++) R(x + 4 + k * 12, 196 - hh + 6 + j, 6, 6, hsh(i, j + k) > .55 ? '#ffd27a' : '#14141e'); } }],
      [.3, 'loja', (w) => { const lx = 60; bloco(lx, 90, w - 120, 106, ['#4a3a2a', '#6a5a46', '#8a7a62', '#b0a080', '#1a140a'], { tex: .04 }); R(lx + 10, 124, w - 140, 66, '#0a0c10'); for (let k = 0; k < w - 140; k += 60) R(lx + 10 + k, 124, 2, 66, '#3a3a3a');
        for (let i = 0; i < 9; i++) { const x = lx + 20 + i * 64; bloco(x, 140, 44, 34, ['#3a2a1a', '#6a4a2a', '#8a6a3a', '#b08a5a', '#140a04'], { tex: .03 }); R(x + 4, 144, 28, 22, '#060806'); K.ell(x + 38, 150, 2, 2, '#c8c8c8'); K.ell(x + 38, 158, 2, 2, '#c8c8c8'); R(x + 14, 174, 4, 6, '#1a1a1a'); }
        R(lx + 10, 180, w - 140, 10, '#3a3a40'); R(lx, 186, w - 120, 10, '#5a5a60'); }],
      [1, 'chao', (w) => { K.chaoBase(CH, ['#1a1a20', '#2a2a32', '#3e3e48', '#5a5a66'], 'lajota', 4); R(0, CH - 1, w, 2, '#6a6a76'); }]
    ],
    entre: {
      predios(t, cam, fz, E) { K.nevoa(170, 30, '#2a2a48', .35); },
      loja(t, cam, fz, E) { const o = K.ox(.3, cam), neon = K.neonFalha(t, 2, .1 + fz * .06);
        bloco(o + AW / 2 - 90, 96, 180, 22, ['#0a0a10', '#14141e', '#1e1e2c', '#2a2a3a', '#000']); txt('ELETRO ITABUNA', o + AW / 2, 100, 2, neon > .5 ? '#ff4a8a' : '#3a1a2a', 'c', '#000');
        for (let i = 0; i < 9; i++) { const x = o + 80 + i * 64 + 4, y = 144; if (x < -40 || x > LW + 10) continue; const prog = (i + Q(t, .5)) % 4;
          if (prog === 0) { const cores = ['#e8e8e8', '#e8e020', '#20e8e8', '#20e820', '#e820e8', '#e82020', '#2020e8']; for (let k = 0; k < 7; k++) R(x + k * 4, y, 4, 22, cores[k]); }
          else if (prog === 1) { for (let j = 0; j < 22; j += 2) for (let q = 0; q < 28; q += 2) if (hsh(q, j, Q(t, 20) + i) > .5) R(x + q, y + j, 2, 2, '#c8d0c8'); }
          else if (prog === 2) { R(x, y, 28, 22, '#2a6a2a'); R(x, y + 14, 28, 8, '#3a8a3a'); const bx0 = x + 4 + ((t * 10 + i * 5) % 20); P(bx0, y + 12, '#ffffff'); R(x + 2, y + 8, 2, 6, '#ffffff'); R(x + 24, y + 8, 2, 6, '#ffffff'); }
          else { R(x, y, 28, 22, '#5a3a4a'); K.gente(x + 9, y + 22, t, 900 + i, { roupa: '#c83a5a' }); K.gente(x + 19, y + 22, t, 910 + i, { roupa: '#3a6ab8' }); }
          for (let j = 1; j < 22; j += 2) A_(.25, () => R(x, y + j, 28, 1, '#000')); } }
    },
    vivo(t, cam, fz, E) { K.chuva(t, 90, -.25); const oc = K.ox(1, cam);
      for (let i = 0; i < 3; i++) { const x = ((t * (14 + i * 6) + i * 200) % 640) - 80 - cam * .8, y = 196; K.gente(x, y, t * 2, 700 + i, { roupa: ['#c8302a', '#3a6ab8', '#e8c020'][i] }); R(x - 7, y - 18, 14, 2, '#1a1a1a'); R(x - 5, y - 20, 10, 2, ['#c8302a', '#2a2a2a', '#3a6ab8'][i]); R(x, y - 18, 1, 6, '#1a1a1a'); } // gente de guarda-chuva
      for (let i = 0; i < 8; i++) { const x = oc + 30 + i * 90, w = 20 + (i % 3) * 8; K.ell(x, CH + 10 + (i % 3) * 12, w / 2, 2, '#14141e'); const reflexo = (Q(t, 2) + i) % 3; A_(.4, () => R(x - w / 4, CH + 10 + (i % 3) * 12, w / 2, 1, ['#ff4a8a', '#5ae88a', '#ffd27a'][reflexo])); } // poças com reflexo do neon
      const bx0 = ((t * 90) % 1400) - 300 - cam; if (bx0 > -120 && bx0 < LW) { bloco(bx0, 150, 110, 40, ['#8a5a14', '#c88e2a', '#f0c048', '#fff0a0', '#2a1a04']); for (let k = 0; k < 6; k++) R(bx0 + 8 + k * 16, 156, 12, 12, '#2a3a4a'); txt('CIRCULAR', bx0 + 55, 172, 1, '#3a2a08'); K.ell(bx0 + 20, 190, 7, 7, '#141414'); K.ell(bx0 + 90, 190, 7, 7, '#141414'); } }, // ônibus passando
    frente(t, cam, fz, E) { const o = Math.round(-cam * 1.25); for (let i = 0; i < 5; i++) { const x = ((o + i * 220) % 1100 + 1100) % 1100 - 160; R(x, LH - 80, 4, 80, '#2a2a30'); R(x + 1, LH - 80, 1, 80, '#5a5a66'); if (i % 2) { bloco(x + 6, LH - 60, 30, 20, ['#a87a0a', '#e8b020', '#ffd84a', '#fff4a0', '#2a1c04']); txt('PONTO', x + 21, LH - 56, 1, '#1a1a1a'); } } },
    luzes(t, cam, fz, E) { const o = K.ox(.3, cam), neon = K.neonFalha(t, 2, .1 + fz * .06); K.halo(o + AW / 2, 106, 80, '#ff4a8a', .25 * neon, .4); for (let i = 0; i < 9; i++) K.halo(o + 98 + i * 64, 155, 22, '#9ae8ff', .22, .8);
      const ol = K.ox(1, cam); for (let i = 0; i < 2; i++) { const x = ol + 140 + i * 380; R(x - 1, CH - 110, 3, 110, '#2a2a30'); R(x - 10, CH - 112, 20, 3, '#3a3a40'); K.feixe(x, CH - 108, 8, 80, 108, '#ffe8b0', .13 * K.neonFalha(t, i + 5, .06), t); } },
    particula(t, fz, E) {}
  });
  const T_TV = K.TEMA.tv;
  const parafuso = () => { R(-4, -3, 5, 6, ACO[4]); R(-3, -2, 3, 4, ACO[2]); P(-3, -2, ACO[3]); for (let k = 1; k < 8; k += 2) { R(k, -1, 1, 3, ACO[1]); R(k + 1, -1, 1, 3, ACO[3]); } };
  K.golpes('robotv', [
    RC.tiro({ id: 'parafuso', nome: 'Parafuso de antena', aviso: 'PARAFUSOS! DESVIE', cor: '#5ae88a', n: 2, leque: .3, v: 200, r: 4, tema: T_MET, obj: parafuso, giro: 12 }),
    RC.feixe({ id: 'estatica', nome: 'Tela de chiado', aviso: 'CHIADO NA TELA! PULE O FEIXE', cor: '#c8d0c8', larg: 10, y: (E) => CH - 12, pal: ['#3a463a', '#8a968a', '#c8d0c8', '#ffffff'], tema: T_TV,
      extra: (E, p, d, w) => { for (let i = 0; i < 30; i++) { const x = p.x + d * hsh(i, Q(E.t, 20)) * 400, y = p.y + (hsh(Q(E.t, 20), i) - .5) * w; P(x, y, hsh(i) > .5 ? '#000000' : '#ffffff'); } } }),
    RC.zona({ id: 'barras', nome: 'Barras coloridas', aviso: 'FIM DE TRANSMISSÃO! SAIA DAS BARRAS', cor: '#e8e020', w: 56, alt: 60, tema: T_TV, alvos: (E) => [E.hx],
      desenho: (x, w, t, k) => { const ab = clamp(k / .1, 0, 1) * (k > .85 ? (1 - k) / .15 : 1), cores = ['#e8e8e8', '#e8e020', '#20e8e8', '#20e820', '#e820e8', '#e82020', '#2020e8']; for (let i = 0; i < 7; i++) A_(.7 * ab, () => R(x - w / 2 + i * w / 7, CH - 60 * ab, w / 7, 60 * ab, cores[i])); for (let j = 0; j < 60 * ab; j += 2) A_(.3, () => R(x - w / 2, CH - j, w, 1, '#000')); } })
  ]);
  K.inimigo('robotv', { nome: 'ROBÔ-TV', arena: 'vitrine', tipo: 'comum', nivel: 2, cor: '#5ae88a', tema: T_TV, desenho: art('o_robotv', 1.1), alto: 84, largura: 26, ponta: [20, 58], casa: 330 });

  /* ---------- ARANHA DE SUCATA · Galeria de cabos debaixo da subestação (escuro, água correndo) ---------- */
  K.arena('galeria', { id: 'galeria', nome: 'GALERIA DE CABOS · DEBAIXO DA SUBESTAÇÃO', hora: 0, fora: false, cor: '#e8a050', holofote: .4,
    amb: (s, fz) => [.84 - fz * .05, .8 - fz * .05, .84 - fz * .04],
    shader: { fx: { bloom: .35, split: .38, sombra: [.86, .9, 1.18], luz: [1.12, 1.0, .86], grao: .022 } },
    ceu() { R(0, 0, LW, LH, '#06070a'); },
    camadas: [
      [.15, 'tunel', (w) => { K.tijolos(0, 0, w, 200, ['#2a2420', '#4a4038', '#6a5e52', '#8a7e70'], 12, 5, 4); for (let x = 0; x < w; x += 120) { for (let j = 0; j < 30; j++) { const k = j / 30; R(x + 60 - (1 - k) * 60, j * 2, (1 - k) * 120, 2, '#100e0c'); } } // arcos do túnel
        for (let i = 0; i < 5; i++) { const y = 70 + i * 8; R(0, y, w, 3, ['#1a1a1a', '#3a1a1a', '#1a2a3a', '#2a2a1a', '#1a1a1a'][i]); for (let x = 0; x < w; x += 50) R(x, y - 1, 4, 5, '#3a3a3a'); } // cabos na parede
        for (let i = 0; i < 6; i++) { const x = 30 + i * 120; bloco(x, 120, 30, 40, ['#3a4048', '#5a626c', '#7a848e', '#b8c2cc', '#0a0c10'], { riv: true }); R(x + 4, 126, 22, 10, '#1a1a1a'); txt(['CX 01', 'CX 02', 'PERIGO', 'CX 04', 'CX 05', 'SAÍDA'][i], x + 15, 128, 1, i === 2 ? '#ff4a2a' : '#e8c020'); K.ell(x + 15, 148, 6, 6, '#c8201a'); K.anel(x + 15, 148, 6, 6, 1, '#ff6a4a'); R(x + 14, 142, 2, 12, '#8a1a14'); R(x + 9, 147, 12, 2, '#8a1a14'); K.ao(x - 2, 160, 34, .3, 3); }
        for (let x = 0; x < w; x += 6) { R(x, 164, 3, 30, '#1a1e24'); } R(0, 164, w, 2, '#5a626c'); R(0, 196, w, 24, '#0e1210'); }],
      [1, 'chao', (w) => { K.chaoBase(CH, ['#141410', '#24241e', '#34342c', '#4a4a40'], 'concreto', 2); }]
    ],
    entre: {
      tunel(t, cam, fz, E) { const o = K.ox(.15, cam); for (let x = 0; x < LW; x += 4) { const y = 200 + Math.round(Math.sin(x * .1 + t * 3) * 1); R(x, y, 4, 2, '#2a4a5a'); if ((x + Q(t, 10) * 4) % 24 === 0) R(x, y, 3, 1, '#8ac8e8'); } // canal de água correndo
        for (let i = 0; i < 6; i++) { const x = o + 60 + i * 120, q = ((t * .8 + i * .37) % 1); P(x, 10 + q * 186, '#6a9ab0'); if (q > .95) R(x - 1, 196, 3, 1, '#8ac8e8'); } } // goteiras
    },
    vivo(t, cam, fz, E) { for (let i = 0; i < 5; i++) { const bx0 = (i * 113 + t * (20 + i * 9)) % 560 - 40 - cam, foge = E.perto(bx0 + cam, 40), x = bx0 + (foge ? (t * 300) % 200 : 0); R(x, CH - 3, 6, 3, '#3a3430'); R(x + 5, CH - 4, 2, 2, '#3a3430'); P(x + 6, CH - 4, '#ff3a2a'); R(x - 4, CH - 2, 4, 1, '#5a4a44'); } // ratos (fogem)
      if (fz >= 2) for (let i = 0; i < 3; i++) if (Q(t + i, 14) % 5 === 0) K.raio(60 + i * 160 - cam * .15, 72, 90 + i * 160 - cam * .15, 72, Q(t, 14) + i, '#bfe8ff'); },
    frente(t, cam, fz, E) { const o = Math.round(-cam * 1.25); for (let i = 0; i < 6; i++) { const x = ((o + i * 170) % 1020 + 1020) % 1020 - 120; R(x, LH - 30, 8, 30, '#1a1a1a'); R(x + 1, LH - 30, 2, 30, '#3a3a3a'); bloco(x - 6, LH - 40, 20, 10, ['#1a1a20', '#2a2a32', '#3a3a44', '#5a5a66', '#06060a']); } },
    luzes(t, cam, fz, E) { const o = K.ox(.15, cam); for (let i = 0; i < 6; i++) { const x = o + 60 + i * 120, f = K.neonFalha(t, i, .08 + fz * .1); R(x - 4, 44, 8, 8, '#3a3a30'); for (let k = 0; k < 8; k += 2) R(x - 4 + k, 44, 1, 8, '#1a1a14'); R(x - 2, 46, 4, 4, f > .5 ? '#ffd27a' : '#3a3020'); K.halo(x, 48, 30, '#ffb060', .35 * f, .8); K.feixe(x, 52, 8, 50, 148, '#ffd8a0', .07 * f, t); } },
    particula() {}
  });
  const fio = '#d8803a';
  K.golpes('aranha', [
    RC.investida({ id: 'mordida', nome: 'Mordida na canela', aviso: 'ELA VEM CORRENDO! PULE', cor: '#e8a050', tema: K.TEMA.ferrugem, larg: 14, tG: .9,
      rastro: (E, b) => { for (let i = 0; i < 3; i++) A_(.5, () => R(b.x + (E.k < .55 ? 1 : -1) * (8 + i * 8), CH - 2, 3, 2, '#e8a050')); } }),
    RC.zona({ id: 'teia', nome: 'Teia de fio de cobre', aviso: 'TEIA DE COBRE NO CHÃO! SAIA DA MARCA', cor: '#e8a050', w: 60, alt: 12, tema: K.TEMA.ferrugem,
      desenho: (x, w, t, k) => { const ab = clamp(k / .15, 0, 1); for (let i = 0; i < 6; i++) { lin(x, CH - 2, x + Math.cos(i / 6 * Math.PI) * w / 2 * ab, CH - 2 - Math.sin(i / 6 * Math.PI) * 8 * ab, fio); } for (let r = 1; r <= 3; r++) K.anel(x, CH - 2, w / 2 * ab * r / 3, 8 * ab * r / 3, 1, fio); if (Q(t, 12) % 3 === 0) K.faisca(x + (hsh(Q(t, 12)) - .5) * w, CH - 4, t, 2, '#ffd08a'); } }),
    RC.salto({ id: 'pulo', nome: 'Bote da aranha', aviso: 'BOTE! SAIA DA SOMBRA', cor: '#e8a050', tema: K.TEMA.ferrugem, tG: 1 })
  ]);
  K.inimigo('aranha', { nome: 'ARANHA DE SUCATA', arena: 'galeria', tipo: 'comum', nivel: 2, cor: '#e8a050', tema: K.TEMA.ferrugem, desenho: art('o_aranha', 1.2), alto: 36, largura: 32, ponta: [20, 16], casa: 330 });

  /* ---------- DRONE 89 · Telhados de Ilhéus no fim da tarde ---------- */
  const TELHA = ['#6a2a14', '#a8482a', '#d8784a', '#ffb08a', '#2a0e06'];
  K.arena('telhados', { id: 'telhados', nome: 'TELHADOS DE ILHÉUS · FIM DE TARDE', hora: 17.6, fora: true, cor: '#ff8a5a',
    shader: { fx: { bloom: .2, split: .32, sombra: [.9, .9, 1.14], luz: [1.14, .98, .86], grao: .01 } },
    camadas: [
      [.04, 'catedral', (w) => { R(0, 150, w, 50, '#d08a7a'); for (let x = 0; x < w; x += 6) R(x, 152 + (x % 18 ? 0 : 1), 3, 1, '#ffd0a0'); const cx = w / 2 + 40; bloco(cx - 30, 96, 60, 56, ['#b8a8a0', '#d8c8c0', '#f0e4dc', '#ffffff', '#5a4a44'], { tex: .02 }); for (const s of [-1, 1]) { bloco(cx + s * 26 - 8, 66, 16, 40, ['#b8a8a0', '#d8c8c0', '#f0e4dc', '#ffffff', '#5a4a44']); R(cx + s * 26 - 4, 56, 8, 10, '#b8a8a0'); R(cx + s * 26 - 1, 50, 2, 6, '#8a7a74'); } K.ell(cx, 94, 14, 10, '#c8b8b0'); R(cx - 1, 80, 2, 6, '#8a7a74'); R(cx - 8, 116, 16, 36, '#7a5a4a'); }],
      [.18, 'casarios', (w) => { for (let i = 0; i < 18; i++) { const x = i * 44, hh = 30 + hsh(i, 3) * 24, cor = ['#e8c87a', '#7ac8c8', '#e8a0a0', '#a0c8e8', '#c8e8a0', '#e8e0d0'][i % 6]; bloco(x, 196 - hh, 42, hh, [mix(cor, '#000', .3), cor, mix(cor, '#fff', .3), '#fff', '#2a1a14'], { tex: .04 }); for (let k = 0; k < 3; k++) R(x + 5 + k * 13, 196 - hh + 8, 7, 10, '#3a2a24'); for (let k = 0; k < 44; k += 4) { R(x - 1 + k, 196 - hh - 6, 4, 6, TELHA[(k / 4) % 2 ? 1 : 2]); } } }],
      [.5, 'telhado', (w) => { for (let y = 168; y < 200; y += 5) for (let x = (y % 10) ? 0 : 6; x < w; x += 12) { bloco(x, y, 12, 5, TELHA, { tex: false, contorno: false }); R(x, y, 12, 1, TELHA[3]); R(x + 11, y, 1, 5, TELHA[0]); }
        for (let i = 0; i < 5; i++) { const x = 40 + i * 150; bloco(x, 140, 14, 30, ['#8a6a5a', '#b08a7a', '#d0aa9a', '#f0d0c0', '#3a2a24']); R(x - 2, 138, 18, 3, '#6a4a3a'); } K.chaoBase(200, ['#4a1a0a', '#6a2a14', '#8a3a1e', '#a84a2a'], 'concreto', 6); }],
      [1, 'chao', (w) => { for (let y = CH; y < LH; y += 6) for (let x = (y % 12) ? 0 : 7; x < w; x += 14) { bloco(x, y, 14, 6, TELHA, { tex: false, contorno: false }); R(x, y, 14, 1, TELHA[3]); R(x + 13, y, 1, 6, TELHA[0]); } R(0, CH - 1, w, 2, TELHA[0]); }]
    ],
    entre: {
      catedral(t, cam, fz, E) { K.nevoa(150, 26, '#f0b8a0', .35); const o = K.ox(.04, cam); if (Q(t, 1) % 6 === 0) { const sx = o + AW / 2 + 14; R(sx - 1, 70, 3, 4, '#e8c020'); } }, // sino
      casarios(t, cam, fz, E) { const o = K.ox(.18, cam); for (let i = 0; i < 18; i++) { const x = o + i * 44; if (x < -44 || x > LW) continue; const hh = 30 + hsh(i, 3) * 24; for (let k = 0; k < 3; k++) if (hsh(i, k + 9) > .6 && E.s.night > .2) R(x + 5 + k * 13, 196 - hh + 8, 7, 10, '#ffd27a'); }
        for (let i = 0; i < 4; i++) { const x = o + 30 + i * 180; for (let k = 0; k < 5; k++) { const b = Math.round(Math.sin(t * 2 + k + i) * 2); R(x + k * 9 + b, 150, 6, 8 + (k % 2) * 3, ['#c8302a', '#3a6ab8', '#e8e0cc', '#e8c020', '#5a9a4a'][k]); } R(x - 4, 149, 50, 1, '#3a3a3a'); } } // varal
    },
    vivo(t, cam, fz, E) { const oc = K.ox(.5, cam); for (let i = 0; i < 5; i++) { const x = oc + 47 + i * 150; R(x, 110, 1, 30, '#2a2a2a'); for (let k = 0; k < 3; k++) R(x - 8 + k * 2, 112 + k * 6, 16 - k * 4, 1, '#3a3a3a'); } // antenas de TV
      for (let i = 0; i < 6; i++) { const bx0 = 40 + i * 80 - cam, foge = E.perto(bx0 + cam, 46); if (foge) K.passaro(bx0 + ((t * 60) % 80), CH - 30 - ((t * 40) % 60), t * 2, '#8a8a96', i); else { R(bx0, CH - 6, 6, 4, '#8a8a96'); R(bx0 + 4, CH - 8, 3, 3, '#6a6a76'); P(bx0 + 6, CH - 7, '#e8a020'); } } // pombos
      const gx = 380 - cam, rabo = Math.round(Math.sin(t * 3) * 2); bloco(gx, CH - 8, 12, 6, ['#3a3a3a', '#5a5a5a', '#8a8a8a', '#c8c8c8', '#141414']); R(gx - 4, CH - 10, 5, 5, '#5a5a5a'); P(gx - 3, CH - 9, '#e8ff5a'); R(gx + 12, CH - 10 + rabo, 2, 6, '#5a5a5a'); // gato no telhado
      for (let i = 0; i < 5; i++) K.passaro((i * 110 + t * 20) % 560 - 40 - cam * .2, 30 + i * 8 + Math.sin(t + i) * 3, t, '#3a2a3a', i); },
    frente(t, cam, fz, E) { const o = Math.round(-cam * 1.25); for (let i = 0; i < 5; i++) { const x = ((o + i * 220) % 1100 + 1100) % 1100 - 160; bloco(x, LH - 40, 22, 40, ['#8a6a5a', '#b08a7a', '#d0aa9a', '#f0d0c0', '#3a2a24']); R(x - 3, LH - 43, 28, 4, '#6a4a3a'); if (i % 2) K.fumaca(x + 11, LH - 46, t, 4, '#8a8088', 40, i); } },
    luzes(t, cam, fz, E) {},
    particula(t, fz, E) { for (let i = 0; i < (E.lite ? 4 : 10); i++) { const x = (hsh(i, 1) * 500 + t * 16) % 500, y = 30 + hsh(i, 2) * 160; A_(.5, () => P(x, y, '#ffe0b0')); } }
  });
  const T_POL = K.TEMA.polvora;
  K.golpes('drone', [
    RC.queda({ id: 'bomba', nome: 'Bombinha de lata', aviso: 'BOMBA CAINDO! OLHE A SOMBRA', cor: '#ff8a5a', n: (fz) => fz, gap: 70, w: 30, tema: T_POL, forca: 2, semGiro: true,
      obj: (e, t) => { K.ell(0, 0, 6, 6, '#1a1a1a'); K.ell(0, 0, 5, 5, '#3a3a3a'); P(-2, -2, '#8a8a8a'); R(-1, -9, 2, 4, '#8a6a3a'); if (Q(t, 14) % 2) R(-2, -11, 4, 3, '#ffd84a'); } }),
    { id: 'mergulho', nome: 'Mergulho kamikaze', aviso: 'MERGULHO! SAIA DA MIRA', pose: 'some', tA: .8, tG: 1, tR: .6, run(E) { const S = E.S, b = E.boss;
      if (E.fase === 'aviso') { S.alvo = E.hx; E.atras(() => K.avisoMira(E.hx, CH, E.t, E.k, '#ff8a5a')); E.frente(() => { for (let k = 0; k < 3; k++) A_(E.k, () => R(b.x - 8 + k * 6, b.y - b.alto - 6, 3, 3, '#ff3a2a')); }); }
      if (E.fase === 'golpe') { const k = E.k, x = b.x + (S.alvo - b.x) * k, y = 60 + (CH - 8 - 60) * k * k; E.frente(() => { K.c.save(); K.c.translate(Math.round(x), Math.round(y)); K.c.scale(2, 2); R(-6, -2, 12, 4, '#1a1a20'); R(-5, -1, 10, 2, '#c8302a'); R(-8, -4, 5, 1, '#8a8a96'); R(3, -4, 5, 1, '#8a8a96'); K.c.restore(); for (let i = 1; i < 5; i++) A_(.3, () => R(x - (S.alvo - b.x) * .04 * i, y - 10 * i, 4, 4, '#8a8088')); });
        if (k > .95 && E.uma('boom')) { E.bate(S.alvo, CH, { tipo: 'chao', forca: 2, tema: T_POL, largura: 30 }); E.tremor(5); } if (k > .7) E.acerta(x - 10, x + 10, y - 10, y + 10, { tema: T_POL, forca: 2 }); } } }
  ]);
  K.inimigo('drone', { nome: 'DRONE 89', arena: 'telhados', tipo: 'comum', nivel: 2, cor: '#ff8a5a', tema: T_POL, desenho: (ctx, x, y, o) => window.Art?.drawCharacter?.(ctx, 'o_drone89', x, y - 120 + Math.round(Math.sin((o.frame || 0) * 3) * 6), { ...o, scale: 2 }), alto: 40, largura: 30, ponta: [0, 110], casa: 330 });

  /* ---------- CAPANGA DO MAJOR · Beco do bar, Itabuna (noite) ---------- */
  K.arena('beco', { id: 'beco', nome: 'BECO DO BAR DO TONINHO · ITABUNA', hora: 22.5, fora: true, cor: '#ff4a8a',
    shader: { fx: { bloom: .4, split: .45, sombra: [.86, .86, 1.2], luz: [1.14, .94, 1.02], lampadas: 1, grao: .02, ca: .1 } },
    camadas: [
      [.06, 'fundo', (w) => { for (let i = 0; i < 16; i++) { const x = i * 50, hh = 80 + hsh(i) * 60; R(x, 196 - hh, 48, hh, '#121018'); for (let j = 8; j < hh - 10; j += 14) if (hsh(i, j) > .6) R(x + 8 + (j % 3) * 10, 196 - hh + j, 6, 6, '#e8b05a'); } }],
      [.35, 'paredes', (w) => { K.reboco(0, 40, w, 160, ['#3a3040', '#524658', '#6a5e70', '#8a7e90'], 5); for (let i = 0; i < 4; i++) { const x = 40 + i * 190; bloco(x, 130, 40, 66, ['#2a1a10', '#4a2e1a', '#6a4426', '#8a5e36', '#0a0604']); R(x + 32, 162, 3, 3, '#e8c020'); }
        bloco(w / 2 - 50, 110, 100, 86, ['#1a1410', '#2a2018', '#3a2e22', '#5a4a3a', '#000']); R(w / 2 - 40, 120, 80, 76, '#2a1a14'); // porta aberta do bar
        for (let i = 0; i < 6; i++) { bloco(70 + i * 120, 70, 40, 30, ['#c8b898', '#e8dcc0', '#fff6e0', '#ffffff', '#3a2e1a'], { tex: .05 }); txt(['BAILE', 'FORRÓ', 'VOTE', 'SHOW', 'BAILE', 'PROCURA-SE'][i], 90 + i * 120, 76, 1, '#a8201a'); } // cartazes
        for (let y = 50; y < 196; y += 24) { R(w - 160, y, 70, 2, '#3a3a40'); R(w - 160, y, 2, 24, '#3a3a40'); R(w - 92, y, 2, 24, '#3a3a40'); } K.chaoBase(196, ['#16141a', '#24222a', '#34323c', '#4a4854'], 'concreto', 2); }],
      [1, 'chao', (w) => { K.chaoBase(CH, ['#141218', '#24222a', '#34323c', '#4a4854'], 'lajota', 3); }]
    ],
    entre: {
      fundo(t, cam, fz, E) { K.nevoa(180, 40, '#2a2238', .4); },
      paredes(t, cam, fz, E) { const o = K.ox(.35, cam), dx = o + AW / 2, neon = K.neonFalha(t, 7, .1 + fz * .08); // dentro do bar: a sinuca e os fregueses
        R(dx - 40, 120, 80, 76, '#3a2418'); bloco(dx - 28, 168, 56, 10, ['#0a3a1a', '#1a5a2a', '#2a7a3a', '#5aa86a', '#000']); R(dx - 26, 178, 4, 18, '#3a2010'); R(dx + 22, 178, 4, 18, '#3a2010'); K.gente(dx - 30, 196, t, 61, { roupa: '#e8e0cc' }); K.gente(dx + 30, 196, t, 62, { roupa: '#3a6ab8', agita: fz >= 2 ? 1 : 0 }); lin(dx - 26, 178, dx - 6, 170, '#c8a060');
        bloco(dx - 34, 96, 68, 14, ['#0a0a10', '#14141e', '#1e1e2c', '#2a2a3a', '#000']); txt('BAR', dx, 99, 2, neon > .5 ? '#ff4a8a' : '#3a1a2a'); }
    },
    vivo(t, cam, fz, E) { const oc = K.ox(1, cam); for (let i = 0; i < 2; i++) { const x = oc + 100 + i * 420, perto = E.perto(x + cam, 40); bloco(x, CH - 22, 18, 22, ['#2a3a2a', '#3a5a3a', '#5a7a5a', '#8aa88a', '#0a140a'], { riv: true }); const tampa = perto ? -6 : 0; bloco(x - 2, CH - 25 + tampa, 22, 3, ['#2a3a2a', '#3a5a3a', '#5a7a5a', '#8aa88a', '#0a140a']); K.ao(x - 2, CH, 22, .5, 4);
        if (perto) { const q = (t * 3) % 1; R(x + 6 + q * 40, CH - 30 + q * 20, 6, 4, '#3a3a3a'); P(x + 11 + q * 40, CH - 29 + q * 20, '#e8ff5a'); } else { R(x + 6, CH - 28, 6, 4, '#3a3a3a'); P(x + 11, CH - 27, '#e8ff5a'); } } // gato no lixo (pula fora)
      for (let i = 0; i < 6; i++) { const x = oc + 40 + i * 120, w = 16 + (i % 3) * 8; K.ell(x, CH + 12 + (i % 3) * 12, w / 2, 2, '#0c0a10'); A_(.4, () => R(x - w / 4, CH + 12 + (i % 3) * 12, w / 2, 1, Q(t, 2) % 3 ? '#ff4a8a' : '#ffd27a')); }
      if (Q(t, 1) % 7 === 0) A_(.7, () => txt('ÔÔÔ!', 240 - cam * .35, 104, 1, '#fff6d8')); },
    frente(t, cam, fz, E) { const o = Math.round(-cam * 1.25); for (let i = 0; i < 5; i++) { const x = ((o + i * 220) % 1100 + 1100) % 1100 - 160; for (let k = 0; k < 4; k++) { bloco(x + k * 12, LH - 18 - (k % 2) * 6, 10, 18 + (k % 2) * 6, ['#3a2a10', '#6a4a1a', '#9a6a2a', '#c89a4a', '#140a04']); R(x + k * 12 + 3, LH - 24 - (k % 2) * 6, 4, 6, '#2a5a2a'); } } },
    luzes(t, cam, fz, E) { const o = K.ox(.35, cam), neon = K.neonFalha(t, 7, .1 + fz * .08); K.halo(o + AW / 2, 103, 50, '#ff4a8a', .35 * neon, .4); K.feixe(o + AW / 2, 120, 50, 90, 100, '#ffd27a', .12, t); K.halo(o + AW / 2, 150, 40, '#8aff8a', .15, .5);
      const lx = K.ox(1, cam) + AW / 2 - 200, f = K.neonFalha(t, 3, .15); R(lx - 1, CH - 120, 3, 120, '#2a2a30'); K.feixe(lx, CH - 116, 6, 70, 116, '#ffe8b0', .12 * f, t); K.halo(lx, CH - 116, 10, '#ffe8b0', .5 * f); },
    particula(t, fz, E) {}
  });
  const garrafa = () => { R(-2, -7, 4, 3, '#1a3a1a'); R(-3, -4, 6, 10, '#1a3a1a'); R(-2, -3, 4, 8, '#3a7a3a'); R(-2, -1, 4, 3, '#e8e0cc'); P(-2, -3, '#a0e8a0'); };
  K.golpes('capanga89', [
    RC.investida({ id: 'soco', nome: 'Soco de capanga', aviso: 'ELE VEM NO SOCO! PULE', cor: '#ff4a8a', tema: K.TEMA.terra, larg: 16, tG: 1 }),
    RC.tiro({ id: 'garrafa', nome: 'Garrafada', aviso: 'GARRAFA VOANDO! ELA QUEBRA NO CHÃO', cor: '#5ae85a', n: 1, v: 160, g: 260, arco: true, r: 5, tema: K.TEMA.vidro, obj: garrafa, giro: 10, alvo: (E) => ({ x: E.hx, y: E.hy - 60 }) }),
    RC.coluna({ id: 'cadeira', nome: 'Cadeirada', aviso: 'CADEIRADA! SAIA DO ALVO', cor: '#ff4a8a', w: 26, alt: 60, sobe: .1, tema: K.TEMA.madeira, alvos: (E) => [E.hx],
      sinal: (E, x) => E.frente(() => { if (Q(E.t, 10) % 2) txt('!', x, CH - 70, 2, '#ff4a8a'); }),
      desenho: (x, w, h) => { const top = CH - h; bloco(x - 12, top, 24, 6, ['#4a2a14', '#6c4220', '#925e2e', '#bc8848', '#1a0e06']); bloco(x - 12, top - 20, 4, 20, ['#4a2a14', '#6c4220', '#925e2e', '#bc8848', '#1a0e06']); R(x - 11, top + 6, 3, h - 6, '#4a2a14'); R(x + 8, top + 6, 3, h - 6, '#4a2a14'); } })
  ]);
  K.inimigo('capanga89', { nome: 'CAPANGA DO MAJOR', arena: 'beco', tipo: 'comum', nivel: 3, cor: '#ff4a8a', tema: K.TEMA.terra, desenho: art('o_capanga89', 1.6), alto: 76, largura: 24, ponta: [24, 56], casa: 330 });

  /* ---------- MERCENÁRIO · Acampamento do Major no cais velho (madrugada) ---------- */
  const LONA = ['#3a4a2a', '#5a6a3a', '#7a8a4a', '#a8b870', '#141a0a'];
  K.arena('acampamento', { id: 'acampamento', nome: 'ACAMPAMENTO DO MAJOR · CAIS VELHO', hora: 6.1, fora: true, cor: '#c8a020',
    shader: { agua: [150 / 270, 196 / 270], fx: { bloom: .2, split: .35, sombra: [.9, .9, 1.16], luz: [1.14, .98, .86], grao: .012 } },
    camadas: [
      [.04, 'mar', (w) => { K.faixas(0, 140, w, 60, '#f0a078', '#2a3a5a', 8); for (let i = 0; i < 3; i++) { const x = 100 + i * 240; bloco(x, 126, 90, 14, ['#2a2a34', '#3a3a4a', '#5a5a6a', '#8a8a9a', '#0a0a10']); R(x + 60, 106, 20, 20, '#3a3a4a'); R(x + 66, 90, 4, 16, '#3a3a4a'); } }],
      [.3, 'tendas', (w) => { for (let i = 0; i < 5; i++) { const x = 30 + i * 150; for (let j = 0; j < 40; j++) R(x + 40 - j * 1.2, 156 + j, j * 2.4, 1, j % 6 ? LONA[1] : LONA[0]); R(x - 8, 196, 96, 2, LONA[4]); R(x + 32, 170, 16, 26, '#1a1a10'); K.ao(x - 8, 196, 96, .45, 4); }
        for (let i = 0; i < 7; i++) { const x = 10 + i * 108; for (let k = 0; k < 3; k++) bloco(x + k * 14, 186 - (k % 2) * 6, 14, 8, ['#6a5a3a', '#8a7a52', '#b0a070', '#d8c8a0', '#1a1408'], { tex: .08 }); } K.chaoBase(196, ['#2a2418', '#3a3424', '#4a4430', '#6a6044'], 'terra', 3); }],
      [1, 'chao', (w) => { K.chaoBase(CH, ['#2a2418', '#4a4030', '#6a5a44', '#8a7a5a'], 'terra', 9); for (let x = 0; x < w; x += 6) { P(x, CH + 30 + Math.round(Math.sin(x * .2) * 2), '#8a8a96'); if (x % 18 === 0) { P(x, CH + 29, '#c8c8d0'); P(x + 1, CH + 31, '#c8c8d0'); } } }]
    ],
    entre: {
      mar(t, cam, fz, E) { K.nevoa(150, 30, '#f0c0a8', .4); const o = K.ox(.04, cam); for (let i = 0; i < 24; i++) R((o + i * 30 + t * 8) % LW, 150 + (i % 5) * 3, 5, 1, '#ffd0a0'); },
      tendas(t, cam, fz, E) { const o = K.ox(.3, cam), bx0 = o + AW / 2 + 60, b = Math.round(Math.sin(t * 2.5) * 2); R(bx0, 110, 2, 86, '#3a3a3a'); bloco(bx0 + 2, 112 + b, 26, 16, ['#3a4a2a', '#5a6a3a', '#7a8a4a', '#a8b870', '#141a0a'], { tex: .02 }); K.ell(bx0 + 15, 120 + b, 4, 4, '#c8a020'); // bandeira do Major
        const ax = o + 120; R(ax, 90, 2, 106, '#5a5a5a'); for (let k = 0; k < 4; k++) R(ax - 6 + k, 96 + k * 10, 14 - k * 2, 1, '#5a5a5a'); if (Q(t, 3) % 2) R(ax, 88, 2, 2, '#ff2a1a'); // antena do rádio
        K.fumaca(o + 330, 176, t, 5, '#8a8488', 60, 3); K.chama(o + 330, 196, 14, 12, t, 3); } // fogueira
    },
    vivo(t, cam, fz, E) { const oc = K.ox(1, cam); for (let i = 0; i < 3; i++) { const x = oc + 80 + i * 260; for (let k = 0; k < 4; k++) bloco(x + k * 10, CH - 10 - (k % 2) * 6, 12, 7, ['#5a4a2a', '#8a7a4a', '#a89a6a', '#d0c098', '#1a1408'], { tex: .1 }); K.ao(x - 2, CH, 44, .45, 3); } // sacos de areia
      const jx = oc + AW / 2 - 60; bloco(jx, CH - 26, 70, 18, LONA, { riv: true }); bloco(jx + 10, CH - 40, 30, 14, LONA); R(jx + 14, CH - 38, 22, 8, '#2a3a4a'); K.ell(jx + 14, CH - 6, 7, 7, '#141414'); K.ell(jx + 56, CH - 6, 7, 7, '#141414'); txt('EB', jx + 50, CH - 22, 1, '#e8e0cc'); K.ao(jx - 2, CH, 74, .5, 4);
      const rx = oc + AW / 2 + 140; K.gente(rx, CH, t, 88, { roupa: '#5a6a3a', cabelo: '#2a2a1a' }); if (Q(t, 2) % 2) txt('CÂMBIO', rx, CH - 26, 1, '#c8f0c8');
      for (let i = 0; i < 4; i++) K.passaro((i * 130 + t * 24) % 560 - 40 - cam * .2, 40 + i * 8, t, '#3a3040', i); },
    frente(t, cam, fz, E) { const o = Math.round(-cam * 1.25); for (let i = 0; i < 6; i++) { const x = ((o + i * 170) % 1020 + 1020) % 1020 - 120; R(x, LH - 30, 3, 30, '#3a3020'); R(x + 60, LH - 34, 3, 34, '#3a3020'); for (let k = 0; k < 60; k += 3) { const y = LH - 26 + Math.round(Math.sin(k * .5) * 2); P(x + k, y, '#8a8a96'); if (k % 9 === 0) { P(x + k - 1, y - 1, '#c8c8d0'); P(x + k + 1, y + 1, '#c8c8d0'); } } } }, // arame farpado
    luzes(t, cam, fz, E) { const o = K.ox(.3, cam); K.halo(o + 330, 190, 30, '#ffb060', .45 + Math.sin(t * 9) * .05, .6); },
    particula(t, fz, E) { for (let i = 0; i < (E.lite ? 3 : 8); i++) { const q = (t * .3 + hsh(i)) % 1; A_(1 - q, () => P(K.ox(.3, 0) + 326 + hsh(i, 3) * 10, 186 - q * 40, '#ffd84a')); } }
  });
  const bala = () => { R(-4, -1, 6, 3, '#3a3020'); R(-3, -1, 5, 2, '#c8a020'); R(2, -1, 3, 3, '#8a6a3a'); P(-3, -1, '#fff0a0'); };
  const granada = (e, t) => { K.ell(0, 0, 4, 5, '#2a3020'); K.ell(0, 0, 3, 4, '#5a6a3a'); R(-1, -7, 3, 3, '#8a8a8a'); P(-1, -2, '#9aaa6a'); for (let k = -3; k <= 3; k += 3) R(-3, k, 7, 1, '#3a4020'); };
  K.golpes('soldado89', [
    RC.tiro({ id: 'rajada', nome: 'Rajada curta', aviso: 'RAJADA! PULE OU SAIA DA LINHA', cor: '#ffd24a', n: 1, rajada: (fz) => 4 + fz, leque: 0, v: 280, r: 3, tema: T_POL, obj: bala, semGiro: true }),
    RC.tiro({ id: 'granada', nome: 'Granada', aviso: 'GRANADA! SAIA DA MIRA', cor: '#ff6a3a', n: 1, v: 150, g: 240, arco: true, r: 6, forca: 2, tema: T_POL, obj: granada, giro: 8, alvo: (E) => ({ x: E.hx, y: E.hy - 70 }),
      sinal: (E) => E.atras(() => K.avisoMira(E.hx, CH, E.t, E.k, '#ff6a3a')) })
  ]);
  K.inimigo('soldado89', { nome: 'MERCENÁRIO', arena: 'acampamento', tipo: 'comum', nivel: 3, cor: '#c8a020', tema: T_POL, desenho: art('o_soldado89', 1.6), alto: 76, largura: 22, ponta: [26, 58], casa: 330 });
})();
