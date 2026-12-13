/* Da Roça Origens · ARTE DAS LUTAS, parte B: Torre-Raio T-89, Doutor Aço e Major Chumbo (arena, golpes e animação). */
(() => {
  'use strict';
  const K = window.OrigensArte, RC = K?.receita; if (!K || !RC || K.ARENAS.subestacao) return;
  const { LW, LH, CH, AW, clamp, hsh, Q, R, P, A_, SOMA, ell, anel, lin, mix, txt, bloco } = K;
  const art = (tipo, esc = 1) => (ctx, x, y, o) => window.Art?.drawCharacter?.(ctx, tipo, x, y, { ...o, scale: esc });

  /* ==========================================================================================
     TORRE-RAIO T-89 · Subestação de Ilhéus na noite do apagão (ar livre, noite; chuva na fase 3)
     ========================================================================================== */
  const ACO = ['#2a3038', '#4a525c', '#7a848e', '#b8c2cc', '#0e1216'];
  const PORC = ['#8a7a6a', '#c8b8a8', '#ece2d4', '#ffffff', '#3a2e24'];
  const AZUL = ['#1a4a7a', '#3a8ac8', '#8ad8ff', '#e8fcff'];
  function torre(x, base, alt, larg) { const topo = base - alt; for (let y = topo; y < base; y += 10) { const k = (y - topo) / alt, w = larg * (.3 + k * .7); lin(x - w / 2, y, x + w / 2 * 1.1, y + 10, ACO[1]); lin(x + w / 2, y, x - w / 2 * 1.1, y + 10, ACO[1]); }
    lin(x - larg * .15, topo, x - larg / 2, base, ACO[2], 2); lin(x + larg * .15, topo, x + larg / 2, base, ACO[0], 2); for (const yy of [topo + 8, topo + 26]) { R(x - larg * .55, yy, larg * 1.1, 3, ACO[1]); R(x - larg * .55, yy, larg * 1.1, 1, ACO[3]); for (const sx of [-1, 1]) { R(x + sx * larg * .5 - 2, yy + 3, 4, 8, PORC[1]); for (let k = 0; k < 8; k += 2) R(x + sx * larg * .5 - 3, yy + 3 + k, 6, 1, PORC[2]); } } }
  const cabos = (w, ys) => { for (const y0 of ys) for (let i = 0; i < 6; i++) { const x0 = 40 + i * 140, x1 = x0 + 140; for (let k = 0; k <= 28; k++) { const u = k / 28; P(x0 + (x1 - x0) * u, y0 + Math.sin(u * Math.PI) * 14, '#141820'); } } };
  K.arena('subestacao', { id: 'subestacao', nome: 'SUBESTAÇÃO DE ILHÉUS · O APAGÃO', hora: 21.5, fora: true, cor: '#7ad8ff',
    shader: { fx: { bloom: .48, split: .42, sombra: [.86, .9, 1.22], luz: [1.12, 1.0, .86], lampadas: 1, grao: .015, ca: .12 } },
    camadas: [
      [.04, 'morro', (w, h, fz) => { for (let x = 0; x < w; x += 2) { const y = 150 - Math.max(0, 50 - Math.abs(x - w * .7) * .35) + Math.sin(x * .05) * 2; R(x, y, 2, 200 - y, '#141a2c'); } R(w * .7 - 2, 94, 4, 12, '#2a2a3a'); R(w * .7 - 3, 92, 6, 3, '#e8e8f0');
        R(0, 160, w, 40, '#0c1424'); for (let x = 0; x < w; x += 6) R(x, 162 + (x % 18 === 0 ? 1 : 0), 3, 1, '#2a3a5a');
        for (let i = 0; i < 40; i++) { const x = i * 19 + hsh(i) * 6, hh = 10 + hsh(i, 3) * 30; R(x, 160 - hh, 16, hh, '#0e1220'); R(x, 160 - hh, 16, 1, '#1e2438'); } }],
      [.15, 'torres', (w, h, fz) => { for (let i = 0; i < 6; i++) torre(40 + i * 140, 168, 120, 36); cabos(w, [56, 74]); }],
      [.45, 'patio', (w, h, fz) => { for (let i = 0; i < 5; i++) { const x = 20 + i * 150, y = 196; // transformadores com aletas, isoladores e placa
          bloco(x, y - 44, 70, 44, ['#2a3a2a', '#4a5a4a', '#6a7a6a', '#9aaa9a', '#0e140e'], { riv: true }); for (let k = 4; k < 70; k += 6) { R(x + k, y - 40, 3, 34, '#3a4a3a'); R(x + k, y - 40, 1, 34, '#7a8a7a'); }
          for (let k = 0; k < 3; k++) { const xx = x + 12 + k * 22; for (let j = 0; j < 14; j += 3) R(xx - 3, y - 58 + j, 7, 2, PORC[2]); R(xx - 1, y - 60, 3, 16, PORC[1]); }
          bloco(x + 24, y - 28, 22, 12, ['#a87a0a', '#e8b020', '#ffd84a', '#fff4a0', '#2a1c04']); txt('!', x + 35, y - 25, 1, '#1a1a1a'); K.ao(x - 2, y, 74, .5, 5); }
        bloco(w / 2 - 40, 140, 80, 56, ['#5a5a50', '#8a8a7a', '#b0b0a0', '#e0e0d0', '#1a1a14'], { tex: .05 }); R(w / 2 - 30, 152, 18, 14, '#1a2030'); R(w / 2 + 10, 152, 18, 14, '#1a2030'); R(w / 2 - 8, 168, 16, 28, '#3a2a1a'); txt('COELBA', w / 2, 144, 1, '#2a3a8a');
        K.chaoBase(196, ['#1a1a20', '#2a2a32', '#4a4a54', '#6a6a76'], 'terra', 4); }],
      [1, 'chao', (w, h, fz) => { K.chaoBase(CH, ['#1c1c22', '#34343c', '#54545e', '#7a7a86'], 'terra', 5); for (let i = 0; i < 90; i++) { const x = hsh(i, 1) * w, y = CH + 2 + hsh(i, 2) * 48; R(x, y, 2, 1, i % 3 ? '#5a5a66' : '#8a8a96'); } }]
    ],
    entre: {
      morro(t, cam, fz, E) { const o = K.ox(.04, cam); for (let i = 0; i < 40; i++) { if (fz >= 3 || hsh(i, 7) > .25 / fz) continue; const x = o + i * 19 + hsh(i) * 6 + 4; if (Math.sin(t * 2 + i) > -.5) R(x, 150 - hsh(i, 3) * 20, 2, 2, '#ffb84a'); } // velas nas janelas (a cidade no escuro)
        if (Q(t, 2) % 2) R(o + AW * .7 - 1, 93, 2, 2, '#ffffff'); K.nevoa(160, 26, '#1a2440', .4); },
      torres(t, cam, fz, E) { const o = K.ox(.15, cam); for (let c0 = 0; c0 < 2; c0++) for (let i = 0; i < 6; i++) { const u = ((t * .5 + i * .3 + c0 * .5) % 1), x0 = o + 40 + i * 140, x = x0 + 140 * u, y = [56, 74][c0] + Math.sin(u * Math.PI) * 14; R(x - 1, y - 1, 3, 3, '#bfe8ff'); P(x, y, '#ffffff'); } // faísca correndo no cabo
        for (let i = 0; i < (fz + 1); i++) { const x = o + 40 + ((i * 2 + Q(t, 3)) % 6) * 140; if (Q(t, 14) % 4 === 0) K.raio(x - 18, 60, x + 18, 60, Q(t, 14) + i, '#bfe8ff', 1, 8); } },
      patio(t, cam, fz, E) { const o = K.ox(.45, cam); for (let i = 0; i < 5; i++) { const x = o + 20 + i * 150; if (Q(t + i, 14) % (8 - fz * 2) === 0) K.raio(x + 12, 136, x + 34, 136, Q(t, 14) + i, '#8ad8ff', 1, 10); }
        const jx = o + AW / 2 - 30, luz = Math.sin(t * 7) > -.6; R(jx, 152, 18, 14, luz ? '#ffd27a' : '#1a2030'); if (luz) K.gente(jx + 9, 166, t, 333, { roupa: '#e8c020' }); } // vigia na janela
    },
    ceu(s, t, fz, E) { K.ceu(s, t); if (fz >= 3 && Q(t, 30) % 120 < 3) A_(.7, () => R(0, 0, LW, CH, '#e8f0ff')); },
    vivo(t, cam, fz, E) { for (let i = 0; i < 5; i++) { const a = t * 1.3 + i * 1.3; K.passaro(240 + Math.cos(a) * 160 - cam * .3, 30 + Math.sin(a * 2) * 10 + i * 8, t * 2, '#0a0a14', i); } // morcegos
      const oc = K.ox(1, cam); for (let i = 0; i < (E.lite ? 8 : 16); i++) { const bx0 = oc + 40 + i * 44, foge = E.perto(bx0 + cam, 40) ? 1 : 0, x = bx0 + Math.sin(t + i) * 6 + foge * (bx0 + cam > E.hx ? 1 : -1) * 30, y = CH - 14 - hsh(i) * 30 - foge * 20 + Math.sin(t * 2 + i) * 4; K.vagalume(x, y, t, i); } // vaga-lumes fogem
      for (let i = 0; i < 3; i++) { const x = 60 + i * 160 - cam * .6 + Math.sin(t * .7 + i) * 20; P(x, 186, '#ffd84a'); A_(.3, () => R(x - 1, 185, 3, 3, '#ffd84a')); } // lanternas da gangue lá longe
      if (fz >= 2) K.chuva(t, fz >= 3 ? 130 : 50, -.4); },
    frente(t, cam, fz, E) { const o = Math.round(-cam * 1.25); for (let i = 0; i < 6; i++) { const x = ((o + i * 170) % 1020 + 1020) % 1020 - 120; // alambrado e placa de perigo
        if (i % 2 === 0) { for (let k = 0; k < 70; k += 6) for (let j = 0; j < 40; j += 6) { P(x + k + (j % 12 ? 3 : 0), LH - 40 + j, '#5a6070'); } R(x, LH - 44, 2, 44, '#3a3e48'); R(x + 70, LH - 44, 2, 44, '#3a3e48'); }
        else { bloco(x, LH - 40, 36, 22, ['#a87a0a', '#e8b020', '#ffd84a', '#fff4a0', '#2a1c04']); txt('PERIGO', x + 18, LH - 36, 1, '#c8201a'); txt('13.8 KV', x + 18, LH - 28, 1, '#1a1a1a'); R(x + 16, LH - 18, 3, 18, '#3a3e48'); } }
      for (let i = 0; i < 10; i++) { const x = ((o * 1.1 + i * 60) % 600 + 600) % 600 - 60; for (let k = 0; k < 5; k++) lin(x + k * 3, LH, x + k * 3 + Math.round(Math.sin(t * 2 + i + k) * 2), LH - 10 - (k % 3) * 4, '#1a2a1a'); } },
    luzes(t, cam, fz, E) { const o = K.ox(.45, cam); for (let i = 0; i < 5; i++) K.halo(o + 55 + i * 150, 150, 40, '#5ac8ff', .15 + (Q(t + i, 14) % (8 - fz * 2) === 0 ? .4 : 0), .7);
      const jx = K.ox(.45, cam) + AW / 2 - 21; if (Math.sin(t * 7) > -.6) K.halo(jx, 160, 30, '#ffd27a', .3, .6);
      const lp = K.ox(1, cam) + AW / 2; R(lp - 1, CH - 100, 3, 100, '#1a1a20'); R(lp - 8, CH - 102, 16, 3, '#2a2a30'); const fal = K.neonFalha(t, 4, .1 + fz * .08); K.feixe(lp, CH - 98, 6, 60, 98, '#ffe8b0', .14 * fal, t); K.halo(lp, CH - 98, 12, '#ffe8b0', .5 * fal); E.s && 0; },
    particula(t, fz, E) { for (let i = 0; i < (E.lite ? 6 : 14); i++) { const x = (hsh(i, 1) * 480 + Math.sin(t * 3 + i) * 10) % 480, y = (hsh(i, 2) * 200 + t * 30) % 220; if (Q(t + i, 14) % 3 === 0) { P(x, y, '#bfe8ff'); P(x + 1, y + 1, '#5ac8ff'); } } }
  });
  const T_RAIO = K.TEMA.raio;
  const isolador = (e, t) => { for (let k = 0; k < 4; k++) { R(-6 + k % 2, -8 + k * 4, 12 - (k % 2) * 2, 3, PORC[4]); R(-5 + k % 2, -8 + k * 4, 10 - (k % 2) * 2, 2, PORC[2]); P(-4, -8 + k * 4, PORC[3]); } if (Q(t, 14) % 2) K.raio(0, -10, (hsh(Q(t, 14)) - .5) * 14, -18, Q(t, 14), '#bfe8ff'); };
  K.golpes('torre', [
    RC.feixe({ id: 'laser', nome: 'Raio de alta tensão', aviso: 'RAIO NA ALTURA DO PEITO! ABAIXE OU PULE', cor: '#8ad8ff', larg: 10, pal: [AZUL[0], AZUL[1], AZUL[2], AZUL[3]], tema: T_RAIO,
      sinal: (E, p) => E.frente(() => { if (Q(E.t, 12) % 2) K.raio(p.x - 6, p.y - 10, p.x + 6, p.y + 6, Q(E.t, 12), '#ffffff'); }),
      extra: (E, p, d) => { for (let i = 0; i < 3; i++) K.raio(p.x + d * i * 90, p.y, p.x + d * (i * 90 + 60), p.y + (hsh(i, Q(E.t, 14)) - .5) * 20, Q(E.t, 14) + i, '#ffffff', 1, 14); } }),
    RC.coluna({ id: 'chuva', nome: 'Raios do céu', aviso: 'RAIO VAI CAIR! SAIA DA LUZ', cor: '#8ad8ff', w: 22, alt: 230, sobe: .05, tema: T_RAIO, gap: 110,
      alvos: (E) => { const L = [E.hx]; if (E.fz >= 2) L.push(E.hx - 110); if (E.fz >= 3) L.push(E.hx + 110); return L; },
      sinal: (E, x) => E.frente(() => { for (let k = 0; k < 4; k++) K.ell(x - 12 + k * 8, 14 + (k % 2) * 3, 8, 5, '#2a3048'); if (Q(E.t, 10) % 3 === 0) K.raio(x - 6, 18, x + 4, 26, Q(E.t, 10), '#bfe8ff'); }),
      desenho: (x, w, h, t, k) => { K.raio(x, CH - h, x, CH, Q(t, 20), '#ffffff', 3, 20); K.raio(x - 4, CH - h, x + 2, CH, Q(t, 20) + 5, '#8ad8ff', 1, 26); SOMA(() => A_(.3, () => { R(x - w / 2, CH - h, w, h, '#5ac8ff'); K.ell(x, CH, w, 4, '#bfe8ff'); })); } }),
    { id: 'facho', nome: 'Facho de varredura', aviso: 'O HOLOFOTE QUEIMA! FIQUE FORA DA LUZ', pose: 'coluna', tA: .9, tG: 1.6, tR: .6, run(E) { const b = E.boss, ox = b.x, oy = b.y - b.alto + 6, a0 = E.hx < b.x ? 1 : 0, ida = E.fase === 'golpe' ? E.k : 0;
      const alvo = b.x + (E.hx < b.x ? -1 : 1) * (30 + ida * 300);
      if (E.fase === 'aviso') { E.frente(() => { K.carga(ox, oy, E.k, '#e8fcff', E.t); for (let x = b.x + (E.hx < b.x ? -30 : 30); Math.abs(x - b.x) < 330; x += (E.hx < b.x ? -6 : 6)) if (Q(E.t, 12) % 2) P(x, CH - 1, '#e8fcff'); }); }
      if (E.fase === 'golpe') { E.luz(() => { for (let j = 0; j < 40; j++) { const u = j / 40, x = ox + (alvo - ox) * u, y = oy + (CH - oy) * u, w = 4 + u * 30; A_(.25, () => R(x - w / 2, y, w, (CH - oy) / 40 + 1, '#e8fcff')); } });
        E.frente(() => { for (let j = 0; j < 40; j += 2) { const u = j / 40, x = ox + (alvo - ox) * u, y = oy + (CH - oy) * u, w = 2 + u * 22; A_(.35, () => R(x - w / 2, y, w, 4, '#c8f4ff')); } K.ell(alvo, CH, 18, 3, '#ffffff'); for (let i = 0; i < 3; i++) K.faisca(alvo + (i - 1) * 10, CH - 2, E.t + i, i, '#bfe8ff'); });
        E.acerta(alvo - 16, alvo + 16, CH - 40, CH, { tema: T_RAIO, forca: 2 }); if (Math.abs(alvo - E.hx) < 50) E.pular(); } } },
    RC.tiro({ id: 'canhao', nome: 'Canhão de isolador', aviso: 'ISOLADOR CARREGADO! ELE QUICA', cor: '#8ad8ff', n: (fz) => fz, leque: .6, v: 170, g: 200, arco: true, r: 7, forca: 2, tema: T_RAIO, obj: isolador, giro: 8, alvo: (E) => ({ x: E.hx, y: E.hy - 70 }) })
  ]);
  K.inimigo('torre', { nome: 'TORRE-RAIO T-89 · A SUBESTAÇÃO QUE ANDA', arena: 'subestacao', tipo: 'chefe', nivel: 9, cor: '#7ad8ff', tema: T_RAIO,
    desenho: art('o_b_torre', 1.1), alto: 202, largura: 50, ponta: [50, 150], casa: 345, habilidades: ['ALTA TENSÃO', 'TEMPESTADE', 'ILHÉUS NO ESCURO'] });

  /* ==========================================================================================
     DOUTOR AÇO · Hospital São José, 2h30 (interior, noite de chuva com relâmpago)
     ========================================================================================== */
  const AZU = ['#3a7a6a', '#5aa894', '#8ad0bc', '#d0f4e8', '#14302a'];
  const BRANCO = ['#98a2aa', '#cdd6dc', '#eaf0f2', '#ffffff', '#2a3038'];
  const relampago = (t) => (t % 7) < .12 || ((t % 7) > .2 && (t % 7) < .26);
  K.arena('hospital', { id: 'hospital', nome: 'HOSPITAL SÃO JOSÉ · 2H30', hora: 2.5, fora: false, cor: '#6affc0', holofote: .5,
    amb: (s, fz) => [.78 - fz * .04, .9 - fz * .05, .86 - fz * .03],
    shader: { fx: { bloom: .28, split: .4, sombra: [.88, 1.02, 1.06], luz: [1.02, 1.06, 1.0], lampadas: .6, grao: .03, ca: .1 } },
    ceu(s, t, fz, E) { K.ceu(s, t, { nuvens: false }); for (let i = 0; i < 6; i++) K.ell((i * 97 + t * 4) % 520 - 20, 30 + (i % 3) * 16, 50, 12, '#1a2030'); K.chuva(t, 80, -.3, 'rgba(150,170,210,.6)'); if (relampago(t)) A_(.8, () => R(0, 0, LW, 140, '#d8e4ff')); },
    camadas: [
      [.1, 'parede', (w, h, fz) => { K.reboco(0, 0, w, 120, ['#a8b0a8', '#c8d0c4', '#e0e6dc', '#ffffff'], 2); K.azulejo(0, 110, w, 90, AZU, 8, 3); R(0, 110, w, 3, BRANCO[3]); R(0, 113, w, 1, AZU[4]);
        for (let i = 0; i < 6; i++) { const x = 30 + i * 128; bloco(x - 3, 20, 66, 66, BRANCO, { tex: .02 }); K.c.clearRect(x, 23, 60, 60); R(x + 29, 23, 2, 60, BRANCO[1]); R(x, 52, 60, 2, BRANCO[1]); for (let k = 0; k < 60; k += 6) R(x + k, 23, 1, 60, 'rgba(40,50,60,.25)'); }
        bloco(w / 2 - 70, 92, 140, 14, BRANCO); txt('HOSPITAL SÃO JOSÉ · ALA INFANTIL', w / 2, 96, 1, '#c8201a'); bloco(w / 2 + 80, 88, 16, 16, BRANCO); R(w / 2 + 86, 90, 4, 12, '#c8201a'); R(w / 2 + 82, 94, 12, 4, '#c8201a');
        for (let i = 0; i < 3; i++) { const x = 140 + i * 230; bloco(x, 120, 34, 76, ['#5a4a3a', '#8a7a62', '#b0a080', '#e0d0b0', '#1a140a']); R(x + 4, 126, 26, 24, '#a8c8d0'); R(x + 26, 160, 3, 4, '#e8c020'); } // portas
        K.tabuas(0, 196, w, 24, ['#6a7a74', '#8a9a94', '#aabab4', '#d0dcd8'], 6, 1); }],
      [.35, 'leitos', (w, h, fz) => { for (let i = 0; i < 6; i++) { const x = 20 + i * 126, y = 200; // leito de ferro, colchão, criança dormindo, respirador e soro
          R(x, y - 30, 4, 30, '#5a646e'); R(x + 64, y - 22, 4, 22, '#5a646e'); bloco(x, y - 20, 68, 6, BRANCO); bloco(x + 2, y - 26, 64, 6, ['#9aaac8', '#c0d0f0', '#e0ecff', '#ffffff', '#2a3448']); bloco(x + 4, y - 30, 14, 6, BRANCO);
          K.ell(x + 12, y - 32, 4, 3, ['#c68a5e', '#8a5a3a', '#e0b090'][i % 3]); R(x + 8, y - 35, 8, 2, '#1c140c');
          bloco(x + 74, y - 34, 16, 34, ['#3a4a5a', '#5a6a7a', '#8a9aaa', '#c0d0e0', '#10141a'], { riv: true }); R(x + 76, y - 30, 12, 8, '#0c2418');
          R(x - 8, y - 60, 2, 60, '#8a949e'); R(x - 12, y - 60, 10, 2, '#8a949e'); bloco(x - 12, y - 58, 8, 12, ['#a8c8d0', '#c8e8f0', '#e8fcff', '#ffffff', '#3a4a50'], { tex: false }); lin(x - 8, y - 46, x + 10, y - 30, '#c8e8f0');
          K.ao(x - 2, y, 94, .4, 4); } }],
      [1, 'chao', (w, h, fz) => { K.chaoBase(CH, ['#4a5a54', '#7a8a84', '#9aaaa4', '#c8d4d0'], 'lajota', 6); for (let i = 0; i < 40; i++) { const x = hsh(i, 1) * w; R(x, CH + 2 + hsh(i, 2) * 40, 6, 1, 'rgba(255,255,255,.18)'); } }]
    ],
    entre: {
      leitos(t, cam, fz, E) { const o = K.ox(.35, cam);
        for (let i = 0; i < 6; i++) { const x = o + 20 + i * 126, y = 200; if (x < -100 || x > LW + 20) continue;
          const resp = Math.round(Math.sin(t * 2 + i) * 1.5); R(x + 20, y - 28 - Math.max(0, resp), 40, 2, '#c0d0f0'); // cobertor respirando
          const fole = Math.round((Math.sin(t * 2.4 + i) * .5 + .5) * 6); bloco(x + 78, y - 18 - fole, 8, 8 + fole, ['#2a6a5a', '#3a9a7a', '#5ac8a8', '#a0f0d8', '#0a2018'], { tex: false }); // fole do respirador
          const ecg = fz >= 3 && i % 2 ? 'estatica' : 'ecg'; tela(x + 76, y - 30, 12, 8, t + i, ecg);
          const gota = ((t * 1.5 + i * .3) % 1); P(x - 8, y - 46 + gota * 8, '#c8e8f0'); }
        // cortinas nos trilhos (balançam e se abrem quando o herói passa)
        const oc = K.ox(.7, cam); for (let i = 0; i < 5; i++) { const x = oc + 80 + i * 150, perto = E.perto(x + cam + 20, 50), ab = perto ? 16 : 0; R(x - 4, 64, 60, 2, '#8a949e');
          for (let k = 0; k < 8; k++) { const xx = x + k * (5 + ab / 8) + Math.round(Math.sin(t * 1.3 + k + i) * 1), cor = k % 2 ? '#7ab8a8' : '#8ac8b8'; R(xx, 66, 5, 120 - (k % 3) * 2, cor); R(xx, 66, 1, 120, '#a8e0d0'); } } }
    },
    vivo(t, cam, fz, E) { const oc = K.ox(1, cam), px = oc + AW / 2 + 130, olha = Math.sin(t * .6) > .2; // a Doutora Lúcia espiando pela porta
      if (olha) { R(px, CH - 40, 14, 40, '#1a2420'); K.gente(px + 7, CH - 10, t, 444, { roupa: '#ffffff', cabelo: '#2a1a10' }); }
      if (fz >= 2) { const a = Q(t, 8) % 4; SOMA(() => A_(.4, () => R(0, 0, LW, 12, a < 2 ? '#ff2a1a' : '#5a0a0a'))); } },
    frente(t, cam, fz, E) { const o = Math.round(-cam * 1.25); for (let i = 0; i < 5; i++) { const x = ((o + i * 200) % 1000 + 1000) % 1000 - 140;
        if (i % 2 === 0) { K.ell(x + 20, LH - 12, 12, 12, '#1a1a20'); K.anel(x + 20, LH - 12, 12, 12, 2, '#5a646e'); R(x + 6, LH - 44, 30, 4, '#3a4048'); R(x + 30, LH - 70, 4, 30, '#5a646e'); bloco(x + 4, LH - 40, 30, 16, ['#2a3a5a', '#3a5a8a', '#5a7aaa', '#9ab0d0', '#0a1020']); }
        else { bloco(x, LH - 50, 14, 50, ['#2a5a3a', '#3a8a5a', '#5ab87a', '#a0e8b0', '#0a2010'], { riv: true }); R(x + 4, LH - 56, 6, 6, '#8a949e'); txt('O2', x + 7, LH - 40, 1, '#ffffff'); } } },
    luzes(t, cam, fz, E) { const o = K.ox(.1, cam); for (let i = 0; i < 4; i++) { const x = o + 90 + i * 190, fal = (i === 1 || fz >= 2) ? K.neonFalha(t, i, .12 + fz * .1) : 1; R(x - 18, 4, 36, 3, '#e8fff8'); A_(.6 * fal, () => K.feixe(x, 7, 30, 90, 190, '#d8fff0', .07 * fal, t)); }
      const ol = K.ox(.35, cam); for (let i = 0; i < 6; i++) K.halo(ol + 102 + i * 126, 170, 14, '#5ae88a', .3);
      if (relampago(t)) for (let i = 0; i < 6; i++) A_(.4, () => R(K.ox(.1, cam) + 30 + i * 128, 23, 60, 180, '#d8e4ff'));
      if (fz >= 2) K.halo(240, 6, 60, '#ff2a1a', .25 * (Q(t, 8) % 4 < 2 ? 1 : .2), .5); },
    particula(t, fz, E) { for (let i = 0; i < (E.lite ? 4 : 10); i++) { const q = (t * .15 + hsh(i)) % 1; A_(.4 * (1 - q), () => K.ell((hsh(i, 2) * 480) % 480, CH - q * 120, 2, 2, '#c8fff0')); } }
  });
  function tela(x, y, w, h, t, modo) { R(x, y, w, h, '#0c2418'); if (modo === 'estatica') { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (hsh(i, j, Q(t, 20)) > .55) P(x + i, y + j, '#c8d8c8'); return; }
    const o = Q(t, 18) % w; for (let i = 0; i < w; i++) { const q = (i + o) % 12, yy = q === 5 ? -3 : q === 6 ? 2 : 0; P(x + i, y + Math.floor(h / 2) + yy, '#5ae88a'); } }
  const T_REM = K.TEMA.remedio, T_VID = K.TEMA.vidro;
  const bisturi = () => { R(-7, -1, 9, 3, '#3a4048'); R(-7, -1, 9, 1, '#8a949e'); R(2, -2, 6, 4, '#14181c'); R(2, -1, 6, 2, '#e8f0f8'); P(7, -1, '#ffffff'); };
  K.golpes('doutor', [
    RC.zona({ id: 'poca', nome: 'Poça de sedativo', aviso: 'SEDATIVO NO CHÃO! SAIA DA POÇA', cor: '#5ae8a8', w: 70, alt: 26, tema: T_REM,
      sinal: (E, x) => E.frente(() => { for (let k = 0; k < 3; k++) { const q = (E.t * 2 + k / 3) % 1; P(x - 10 + k * 10, 10 + q * (CH - 20), '#5ae8a8'); } }),
      chao: (x, w, t, k) => { const ab = clamp(k / .15, 0, 1) * (k > .85 ? (1 - k) / .15 : 1); K.ell(x, CH + 1, w / 2 * ab, 3, '#1a6a4a'); K.ell(x, CH, w / 2 * ab - 2, 2, '#3ac88a'); K.ell(x - w / 6, CH, w / 6 * ab, 1, '#a0ffd8'); },
      desenho: (x, w, t, k) => { const ab = clamp(k / .15, 0, 1) * (k > .85 ? (1 - k) / .15 : 1); for (let i = 0; i < 6; i++) { const q = (t * .8 + i / 6) % 1; A_((1 - q) * .6 * ab, () => K.ell(x - w / 2 + 8 + hsh(i) * (w - 16), CH - 4 - q * 26, 3 + q * 4, 2 + q * 3, '#8affc8')); } for (let i = 0; i < 4; i++) if (Q(t + i, 8) % 3 === 0) K.anel(x - w / 3 + i * w / 5, CH - 1, 3, 2, 1, '#e0fff0'); } }),
    RC.feixe({ id: 'laser', nome: 'Laser-bisturi', aviso: 'LASER CIRÚRGICO! PULE', cor: '#ff6a6a', larg: 4, y: () => CH - 12, pal: ['#5a0a0a', '#c8201a', '#ff6a6a', '#ffffff'], tema: T_VID,
      sinal: (E, p) => E.frente(() => { R(p.x - 1, p.y - 1, 3, 3, Q(E.t, 6) % 2 ? '#ff2a1a' : '#5a0a0a'); }) }),
    RC.investida({ id: 'investida', nome: 'Maca desgovernada', aviso: 'ELE VEM NA MACA! PULE', cor: '#6affc0', tema: K.TEMA.metal, larg: 20,
      rastro: (E, b) => { for (let i = 0; i < 3; i++) K.faisca(b.x + (E.k < .55 ? 1 : -1) * (8 + i * 10), CH - 2, E.t + i, i, '#e8f0f8'); for (let i = 0; i < 4; i++) A_(.4, () => R(b.x + (E.k < .55 ? 1 : -1) * (16 + i * 9), CH - 1, 5, 1, '#5ae8a8')); } }),
    RC.tiro({ id: 'facas', nome: 'Leque de bisturis', aviso: 'BISTURIS! DESVIE DO LEQUE', cor: '#e8f0f8', n: (fz) => 3 + fz, leque: .8, v: 230, r: 5, tema: T_VID, obj: bisturi, giro: 12 }),
    RC.queda({ id: 'seringas', nome: 'Seringas do teto', aviso: 'SERINGAS CAINDO! OLHE A SOMBRA', cor: '#5ae8a8', n: (fz) => 3 + fz, gap: 56, w: 14, tema: T_REM, semGiro: true,
      sinal: (E, x) => { P(x, 8 + (Q(E.t, 10) % 6), '#5ae8a8'); },
      obj: () => { R(-2, -12, 5, 4, '#8a949e'); R(-1, -8, 3, 12, '#e8f0f8'); R(-1, -4, 3, 7, '#5ae8a8'); R(0, 4, 1, 6, '#c8d2da'); P(0, 9, '#ffffff'); } })
  ]);
  K.inimigo('doutor', { nome: 'DOUTOR AÇO · O ROBÔ-CIRURGIÃO', arena: 'hospital', tipo: 'chefe', nivel: 7, cor: '#6affc0', tema: T_REM,
    desenho: art('o_b_doutor', 1.4), alto: 160, largura: 40, ponta: [52, 86], casa: 340, habilidades: ['SEDATIVO', 'BISTURIS E SERINGAS', 'PLANTÃO MALDITO'] });

  /* ==========================================================================================
     MAJOR CHUMBO · Porto de Ilhéus, 5h36 (amanhecer, água com reflexo)
     ========================================================================================== */
  const CONT = [['#5a1a14', '#a8302a', '#d8584a', '#ffa090', '#1a0806'], ['#1a3a5a', '#2a5a9a', '#4a8ad0', '#a0d0ff', '#081424'], ['#5a4a14', '#c8962a', '#f0c048', '#fff0a0', '#1a1406'], ['#1a4a2a', '#2a7a3a', '#4aa85a', '#a0e8a8', '#08180c'], ['#4a4a50', '#8a8a96', '#b8b8c4', '#e8e8f0', '#141418']];
  function conteiner(x, y, w, h, p, rot) { bloco(x, y, w, h, p, { tex: .03 }); for (let k = 3; k < w - 2; k += 4) { R(x + k, y + 2, 1, h - 4, p[0]); R(x + k + 1, y + 2, 1, h - 4, p[2]); } if (rot) txt(rot, x + w / 2, y + h / 2 - 2, 1, '#fff6d8', 'c', p[0]); }
  K.arena('porto', { id: 'porto', nome: 'PORTO DE ILHÉUS · 1989', hora: 5.6, fora: true, cor: '#d8b040',
    shader: { agua: [152 / 270, 198 / 270], fx: { bloom: .2, split: .32, sombra: [.9, .9, 1.14], luz: [1.14, .98, .86], grao: .01 } },
    camadas: [
      [.04, 'mar', (w, h, fz) => { for (let x = 0; x < w; x += 2) { const y = 130 - Math.max(0, 34 - Math.abs(x - w * .2) * .3); R(x, y, 2, 150 - y, '#3a3a5a'); } R(w * .2 - 2, 92, 4, 14, '#e8e8f0'); for (let k = 0; k < 14; k += 4) R(w * .2 - 2, 92 + k, 4, 2, '#c8201a');
        faixasMar(w); for (let i = 0; i < 3; i++) { const x = 160 + i * 220; bloco(x, 132, 80, 10, ['#2a2a3a', '#4a4a5a', '#6a6a7a', '#9a9aaa', '#0a0a14']); bloco(x + 50, 118, 20, 14, ['#c8c8d0', '#e8e8f0', '#ffffff', '#ffffff', '#3a3a44']); R(x + 58, 106, 3, 12, '#3a3a44'); } }],
      [.2, 'guindaste', (w, h, fz) => { for (let i = 0; i < 2; i++) { const x = 120 + i * 380; for (let y = 40; y < 196; y += 10) { lin(x, y, x + 14, y + 10, '#c84a1a'); lin(x + 14, y, x, y + 10, '#c84a1a'); } R(x - 1, 40, 2, 156, '#e86a2a'); R(x + 13, 40, 2, 156, '#a83a14'); bloco(x - 80, 34, 200, 8, ['#a83a14', '#e86a2a', '#ff9a5a', '#ffd0a0', '#3a1404']); bloco(x - 6, 22, 26, 14, ['#a83a14', '#e86a2a', '#ff9a5a', '#ffd0a0', '#3a1404']); R(x, 26, 14, 6, '#2a3a4a'); } }],
      [.45, 'conteineres', (w, h, fz) => { const rot = ['DOURADO', '', 'DRS', 'MOTOR', '', 'EXPORT', 'PERIGO', '']; for (let i = 0; i < 9; i++) { const x = 10 + i * 84, n = 2 + (i % 3 === 1 ? 1 : 0); for (let k = 0; k < n; k++) conteiner(x + (k % 2) * 4, 196 - (k + 1) * 26, 76, 25, CONT[(i * 2 + k) % 5], k === 0 ? rot[i % 8] : ''); K.ao(x - 2, 196, 82, .5, 5); }
        if (fz >= 2) for (let i = 1; i < 9; i += 3) { const x = 10 + i * 84; K.dither(x, 150, 76, 46, '#1a1410', .5); } K.tabuas(0, 196, w, 24, ['#2a2a30', '#4a4a52', '#6a6a74', '#8a8a96'], 4, 5); }],
      [1, 'chao', (w, h, fz) => { K.chaoBase(CH, ['#2a2a30', '#4a4a52', '#6a6a74', '#9a9aa6'], 'concreto', 8); for (let x = 0; x < w; x += 46) { R(x, CH + 3, 24, 3, '#e8c020'); R(x, CH + 3, 24, 1, '#fff0a0'); }
        for (let i = 0; i < 6; i++) { const x = 40 + i * 130; bloco(x, CH - 12, 12, 12, ['#1a1a20', '#3a3a44', '#5a5a66', '#8a8a96', '#06060a']); R(x - 2, CH - 14, 16, 3, '#3a3a44'); K.ao(x - 2, CH, 16, .5, 3); } }]
    ],
    entre: {
      mar(t, cam, fz, E) { const o = K.ox(.04, cam); for (let i = 0; i < 40; i++) { const x = (o + i * 23 + t * 6 * (1 + (i % 3))) % (LW + 20) - 10, y = 146 + (i % 7) * 2; R(x, y, 6 - (i % 3), 1, '#ffd0a0'); }
        const bx0 = o + 80 + Math.sin(t * .2) * 10, by = 150 + Math.round(Math.sin(t * 1.5)); bloco(bx0, by - 4, 20, 5, ['#6a3a1a', '#8a5a2a', '#b08040', '#e0b070', '#2a1408']); R(bx0 + 8, by - 16, 1, 12, '#3a2a1a'); R(bx0 + 9, by - 14, 8, 8, '#e8e0cc'); K.gente(bx0 + 4, by - 3, t, 66, { roupa: '#c8a060' }); // pescador
        K.nevoa(150, 30, '#e8a890', .35); if (fz < 3) { const fa = (t * .8) % (Math.PI * 2); SOMA(() => A_(.25, () => { for (let j = 0; j < 30; j++) R(K.ox(.04, cam) + AW * .2 + Math.cos(fa) * j * 6, 96 + Math.sin(fa) * j * .6, 4, 2, '#fff0c0'); })); } }, // farol girando
      guindaste(t, cam, fz, E) { const o = K.ox(.2, cam); for (let i = 0; i < 2; i++) { const x = o + 120 + i * 380, cx = x - 60 + ((t * 10 + i * 50) % 140), cy = 80 + Math.sin(t * .5 + i) * 10; lin(cx, 42, cx, cy, '#1a1a1a'); conteiner(cx - 20, cy, 40, 16, CONT[(i + 2) % 5], ''); if (Q(t, 3) % 2) R(x + 6, 28, 2, 2, '#ff2a1a'); } }
    },
    vivo(t, cam, fz, E) { const oc = K.ox(1, cam); for (let i = 0; i < 6; i++) { const bx0 = oc + 60 + i * 120, foge = E.perto(bx0 + cam, 50); const voa = foge ? Math.min(1, ((t * 2) % 3)) : 0, x = bx0 + voa * 30, y = CH - 14 - voa * 50; if (voa > 0) K.passaro(x, y, t * 2, '#e8e8f0', i); else { R(x - 2, y + 8, 5, 3, '#e8e8f0'); R(x + 2, y + 6, 3, 3, '#e8e8f0'); P(x + 4, y + 7, '#e8a020'); R(x - 1, y + 11, 1, 3, '#e8a020'); } } // gaivotas
      for (let i = 0; i < 4; i++) K.passaro((i * 140 + t * 25) % 540 - 30 - cam * .3, 40 + i * 9 + Math.sin(t + i) * 4, t, '#3a3040', i);
      if (fz >= 2) { const x = K.ox(.45, cam) + 10 + 84 * 4 + 38; K.chama(x, 144, 40, 30, t, 4); K.fumaca(x, 120, t, 5, '#2a2420', 80, 4); }
      for (let i = 0; i < 2; i++) { const x = (t * 40 + i * 300) % 700 - 100 - cam * .45; R(x, 180, 30, 12, '#4a5a2a'); R(x + 4, 172, 18, 8, '#3a4a1a'); if (Q(t, 4) % 2) R(x + 28, 182, 3, 2, '#fff0a0'); } }, // jipes do Major passando ao fundo
    frente(t, cam, fz, E) { const o = Math.round(-cam * 1.25); for (let i = 0; i < 6; i++) { const x = ((o + i * 180) % 1080 + 1080) % 1080 - 140;
        if (i % 2 === 0) { for (let k = 0; k < 4; k++) { K.ell(x + 20, LH - 6 - k * 4, 20 - k * 2, 4, '#5a4a2a'); K.anel(x + 20, LH - 6 - k * 4, 20 - k * 2, 4, 1, '#8a7a4a'); } }
        else { bloco(x, LH - 30, 40, 30, ['#5a3a1a', '#8a5a2a', '#b08040', '#e0b070', '#1a0e06']); txt('MOTOR', x + 20, LH - 22, 1, '#3a2010'); lin(x, LH - 30, x + 40, LH, '#5a3a1a'); } } },
    luzes(t, cam, fz, E) { const o = K.ox(.04, cam); K.halo(o + AW * .2, 94, 20, '#fff0c0', .5); const og = K.ox(.2, cam); for (let i = 0; i < 2; i++) K.halo(og + 127 + i * 380, 28, 8, '#ff2a1a', Q(t, 3) % 2 ? .5 : 0);
      const ol = K.ox(1, cam); for (let i = 0; i < 3; i++) { const x = ol + 100 + i * 260; R(x - 1, CH - 110, 3, 110, '#2a2a30'); K.feixe(x, CH - 106, 6, 70, 106, '#ffe8b0', .1, t); K.halo(x, CH - 106, 10, '#ffe8b0', .5); }
      if (fz >= 2) K.halo(K.ox(.45, cam) + 10 + 84 * 4 + 38, 140, 50, '#ff6a1a', .35); },
    particula(t, fz, E) { for (let i = 0; i < (E.lite ? 4 : 10); i++) { const x = (hsh(i, 1) * 480 + t * 20) % 480, y = 40 + hsh(i, 2) * 150; A_(.5, () => P(x, y, '#ffe0b0')); } }
  });
  function faixasMar(w) { K.faixas(0, 130, w, 70, '#e8a890', '#2a4a6a', 10); }
  const T_POL = K.TEMA.polvora;
  const bala = () => { R(-4, -1, 6, 3, '#3a3020'); R(-3, -1, 5, 2, '#c8a020'); R(2, -1, 3, 3, '#8a6a3a'); P(-3, -1, '#fff0a0'); };
  const missil = (e, t) => { R(-10, -3, 16, 6, '#2a3020'); R(-9, -2, 14, 4, '#6a7a4a'); R(-9, -2, 14, 1, '#9aaa6a'); R(6, -2, 4, 4, '#c8201a'); R(-12, -5, 4, 3, '#4a5a2a'); R(-12, 2, 4, 3, '#4a5a2a'); K.chama(-14, 0, 6, 8, t, 3); };
  K.golpes('chumbo', [
    RC.tiro({ id: 'rajada', nome: 'Rajada de metralhadora', aviso: 'RAJADA! DESVIE DO LEQUE', cor: '#ffd24a', n: 1, rajada: (fz) => 6 + fz * 2, leque: 0, v: 300, r: 3, tema: T_POL, obj: bala, semGiro: true, tG: 1.1,
      saida: (E, p) => { for (let k = 0; k < 2; k++) E.spawn({ x: p.x - 4, y: p.y, vx: (hsh(E.t, k) - .5) * 60, vy: -80, g: 400, r: 0, acerta: false, chao: false, vida: .6, desenho: () => { R(-1, 0, 2, 1, '#e8c020'); } }); } }), // cápsulas
    RC.queda({ id: 'artilharia', nome: 'Artilharia do navio', aviso: 'MORTEIRO! SAIA DA MIRA', cor: '#ff6a3a', n: (fz) => 2 + fz, gap: 100, w: 30, tema: T_POL, forca: 3, semGiro: true,
      sinal: (E, x) => E.atras(() => K.avisoMira(x, CH, E.t, E.k, '#ff6a3a')),
      obj: () => { R(-3, -8, 6, 12, '#2a3020'); R(-2, -7, 4, 10, '#5a6a3a'); R(-2, -7, 1, 10, '#8a9a5a'); R(-3, 4, 6, 2, '#c8a020'); R(-4, -10, 8, 3, '#3a4020'); },
      aoChao: (e) => {} }),
    { id: 'capangas', nome: 'Os capangas do Major', aviso: 'CAPANGAS! PULE POR CIMA', pose: 'tiro', tA: .8, tG: 1.8, tR: .6, run(E) { const S = E.S;
      if (E.fase === 'aviso') { E.atras(() => { const x = E.boss.x + 60; for (let k = 0; k < 3; k++) if (Q(E.t, 6) % 2) R(x - 10 + k * 8, CH - 30, 4, 4, '#ffd24a'); }); E.frente(() => K.carga(E.boss.px, E.boss.py, E.k, '#ffd24a', E.t)); }
      if (E.fase === 'golpe') { const n = 1 + E.fz; for (let i = 0; i < n; i++) if (E.tt > i * .35 && E.uma('cap' + i)) E.spawn({ x: E.boss.x + 70 + i * 10, y: CH, vx: -110, r: 7, forca: 2, tema: T_POL, chao: false, raso: 0, vida: 4,
          desenho: (e, t) => { try { const m = K.c; m.save(); m.scale(.5, .5); window.Art?.drawCharacter?.(m, 'o_capanga89', 0, 0, { frame: t * 1.5, moving: true, facing: -1, scale: 1.6 }); m.restore(); } catch (x) {} } }); if (E.hx > E.boss.x - 200 && E.tt % .7 < .05) E.pular(); } } },
    RC.tiro({ id: 'misseis', nome: 'Mísseis do contrato', aviso: 'MÍSSEIS! ELES CAEM NA MIRA', cor: '#ff6a3a', n: (fz) => 1 + fz, leque: .5, v: 140, g: 90, arco: true, r: 7, forca: 3, tema: T_POL, obj: missil, semGiro: true, alvo: (E) => ({ x: E.hx, y: E.hy - 90 }),
      sinal: (E) => E.atras(() => K.avisoMira(E.hx, CH, E.t, E.k, '#ff6a3a')) })
  ]);
  K.inimigo('chumbo', { nome: 'MAJOR CHUMBO · O COMPRADOR DE GUERRA', arena: 'porto', tipo: 'chefe', nivel: 7, cor: '#d8b040', tema: T_POL,
    desenho: art('o_major', 2.2), alto: 152, largura: 34, ponta: [52, 82], casa: 340, habilidades: ['RAJADA', 'ARTILHARIA E MÍSSEIS', 'GUERRA NO CAIS'] });
})();
