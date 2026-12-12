/* Da Roça Origens · ARTE DAS LUTAS, parte C: Braço-Mãe, Vassourão, Protótipo P-0 e Augusto Dourado (Exo). */
(() => {
  'use strict';
  const K = window.OrigensArte, RC = K?.receita; if (!K || !RC || K.ARENAS.fabrica) return;
  const { LW, LH, CH, AW, clamp, hsh, Q, R, P, A_, SOMA, ell, anel, lin, mix, txt, bloco } = K;
  const art = (tipo, esc = 1) => (ctx, x, y, o) => window.Art?.drawCharacter?.(ctx, tipo, x, y, { ...o, scale: esc });
  const AMAR = ['#a2760f', '#dca418', '#f6cc3c', '#fff4a0', '#1c1408'];
  const ACO = ['#2e343c', '#46505a', '#76828e', '#b8c2cc', '#0a0c10'];
  const CREME = ['#a39272', '#d6c6a0', '#efe4c6', '#fffaf0', '#1c1814'];
  const listras = (x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, Math.floor((i + j) / 3) % 2 ? '#1a1a1a' : '#f0c020'); };

  /* ==========================================================================================
     BRAÇO-MÃE · Fábrica Dourado Robótica, linha 1 (13h, interior industrial com claraboias)
     ========================================================================================== */
  K.arena('fabrica', { id: 'fabrica', nome: 'FÁBRICA DOURADO ROBÓTICA · LINHA 1', hora: 13, fora: false, cor: '#ffc040',
    amb: (s, fz) => [.92, .9 - fz * .03, .86 - fz * .05],
    shader: { fx: { bloom: .3, split: .35, sombra: [.9, .92, 1.12], luz: [1.12, 1.0, .84], grao: .014 } },
    camadas: [
      [.08, 'telhado', (w, h, fz) => { R(0, 0, w, 110, '#3a3e46'); for (let x = 0; x < w; x += 64) { for (let j = 0; j < 30; j++) R(x + j * 2, 10 + j, 64 - j * 2, 1, '#4a505a'); K.c.clearRect(x + 2, 12, 24, 26); R(x, 40, 64, 3, '#2a2e36'); } // dente de serra com claraboia vazada
        for (let x = 0; x < w; x += 48) { lin(x, 44, x + 24, 64, '#5a606a'); lin(x + 24, 64, x + 48, 44, '#5a606a'); } R(0, 64, w, 4, '#5a606a');
        K.tijolos(0, 68, w, 132, ['#5a5a5a', '#7a7a78', '#9a9a96', '#c8c8c0'], 16, 6, 2); bloco(w / 2 - 140, 76, 280, 26, ['#1a1408', '#2a2010', '#3a3018', '#5a4a28', '#0a0804']);
        for (let i = 0; i < 9; i++) bloco(30 + i * 84, 108, 50, 34, ['#3a4a5a', '#5a6a7a', '#8a9aaa', '#c0d0e0', '#10141a'], { riv: true }); }],
      [.25, 'linha', (w, h, fz) => { R(0, 96, w, 4, ACO[1]); R(0, 96, w, 1, ACO[3]); for (let x = 0; x < w; x += 40) R(x, 100, 3, 6, ACO[0]); // trilho aéreo
        bloco(0, 168, w, 12, ACO, { tex: .02 }); for (let x = 0; x < w; x += 60) { R(x + 4, 180, 6, 20, ACO[0]); R(x + 5, 180, 1, 20, ACO[2]); } K.tabuas(0, 196, w, 24, ['#2a2e36', '#3a3e46', '#5a606a', '#7a808a'], 4, 3); }],
      [.5, 'maquinas', (w, h, fz) => { for (let i = 0; i < 6; i++) { const x = 20 + i * 128; // painéis com mostrador, tambores e grades amarelas
          bloco(x, 150, 40, 46, ['#3a4a3a', '#5a6a5a', '#7a8a7a', '#a8b8a8', '#101810'], { riv: true }); for (let k = 0; k < 3; k++) { K.ell(x + 10 + k * 10, 162, 4, 4, '#e8e8e0'); P(x + 10 + k * 10, 160, '#c8201a'); } R(x + 6, 172, 28, 4, '#1a1a1a'); for (let k = 0; k < 4; k++) R(x + 8 + k * 7, 180, 4, 3, ['#ff3a2a', '#5ae85a', '#ffd84a', '#5ac8ff'][k]);
          for (let k = 0; k < 2; k++) { bloco(x + 50 + k * 16, 176, 14, 20, ['#1a3a6a', '#2a5a9a', '#4a8ad0', '#a0d0ff', '#081428'], { riv: true }); R(x + 50 + k * 16, 182, 14, 2, '#0a1a3a'); }
          R(x + 90, 160, 30, 3, '#f0c020'); listras(x + 90, 186, 30, 4); R(x + 90, 163, 2, 33, '#f0c020'); R(x + 118, 163, 2, 33, '#f0c020'); K.ao(x - 2, 196, 124, .45, 5); } }],
      [1, 'chao', (w, h, fz) => { K.chaoBase(CH, ['#2a2e36', '#4a4e56', '#6a6e76', '#9a9ea6'], 'concreto', 4); for (let x = 0; x < w; x += 140) listras(x, CH + 2, 40, 3); for (let i = 0; i < 8; i++) K.ell(hsh(i, 2) * w, CH + 10 + hsh(i, 3) * 30, 10, 1.5, '#1a1c20'); }]
    ],
    entre: {
      telhado(t, cam, fz, E) { const o = K.ox(.08, cam), meta = Math.min(40, Math.floor(t * 2) % 41); txt('DOURADO ROBÓTICA', o + AW / 2, 80, 2, K.neonFalha(t, 1, fz >= 3 ? .3 : .05) > .5 ? '#ffd24a' : '#5a4a20', 'c', '#1a1408'); txt('META 40 ROBÔS/DIA · FEITOS: ' + meta, o + AW / 2, 94, 1, '#ff6a3a');
        for (let i = 0; i < 9; i++) { const x = o + 30 + i * 84; for (let k = 0; k < 3; k++) { const ang = Math.sin(t * (1 + k) + i) * 6; R(x + 8 + k * 14, 118, 1, 10, '#1a1a1a'); P(x + 8 + k * 14 + Math.round(ang / 3), 118, '#ff2a1a'); } } },
      linha(t, cam, fz, E) { const o = K.ox(.25, cam), vel = fz >= 3 ? 0 : 20; // robôs creme pendurados andando no trilho e esteira
        for (let i = 0; i < 9; i++) { const x = ((o + i * 90 + t * vel) % (AW) + AW) % AW + o - o % 1 - 140; if (x < -20 || x > LW + 20) continue; lin(x, 100, x, 112, '#1a1a1a'); bloco(x - 6, 112, 12, 14, CREME, { riv: true }); bloco(x - 4, 104 + 22, 8, 6, ACO); R(x - 2, 115, 4, 3, '#14161a'); P(x - 1, 116, fz >= 2 && i % 2 ? '#ff2a1a' : '#5ae85a'); for (const lx of [-5, 3]) R(x + lx, 132, 2, 8, ACO[2]); }
        for (let x = 0; x < LW; x += 6) R(x + (Q(t, 12) * (vel ? 2 : 0)) % 6, 168, 3, 1, '#7a828e');
        for (let i = 0; i < 6; i++) { const x = ((o + i * 130 - t * vel * 1.4) % AW + AW) % AW - 140; bloco(x, 156, 18, 12, CREME, { riv: true }); R(x + 4, 159, 10, 4, '#14161a'); } },
      maquinas(t, cam, fz, E) { const o = K.ox(.5, cam); for (let i = 0; i < 6; i++) { const x = o + 20 + i * 128; for (let k = 0; k < 4; k++) if (Q(t + i + k, 3) % 3 === 0) R(x + 8 + k * 7, 180, 4, 3, '#ffffff');
          const sx = x + 100, sold = Q(t + i, 12) % 6 < 2; lin(sx, 140, sx + 10, 150 + Math.sin(t * 3 + i) * 4, AMAR[1], 2); if (sold) K.faisca(sx + 10, 152, t, i, '#fff6a0'); } } // braço de solda
    },
    vivo(t, cam, fz, E) { for (let i = 0; i < 3; i++) { const x = 70 + i * 170 - cam * .6, q = (t * .4 + i * .3) % 1; A_(.5 * (1 - q), () => K.ell(x + q * 6, CH - 40 - q * 60, 4 + q * 10, 3 + q * 6, '#c8ccd4')); } // vapor das válvulas
      const oc = K.ox(1, cam); for (let i = 0; i < 4; i++) { const x = oc + 60 + i * 190, perto = E.perto(x + cam, 40), bal = Math.round(Math.sin(t * (perto ? 8 : 1.2) + i) * (perto ? 6 : 2)); // correntes penduradas (chacoalham)
        for (let k = 0; k < 14; k++) { const yy = k * 6, xx = x + Math.round(bal * k / 14); R(xx - 1, yy, 3, 4, k % 2 ? '#5a606a' : '#8a929e'); } R(x + bal - 4, 84, 8, 6, AMAR[1]); }
      if (fz >= 2) { SOMA(() => A_(.3, () => R(0, 0, LW, 8, Q(t, 6) % 2 ? '#ff2a1a' : '#5a0a0a'))); } },
    frente(t, cam, fz, E) { const o = Math.round(-cam * 1.25); for (let i = 0; i < 6; i++) { const x = ((o + i * 170) % 1020 + 1020) % 1020 - 120;
        if (i % 2) { bloco(x, LH - 30, 34, 30, ['#5a3a1a', '#8a5a2a', '#b08040', '#e0b070', '#1a0e06']); txt('PEÇAS', x + 17, LH - 22, 1, '#3a2010'); bloco(x + 6, LH - 46, 22, 16, ['#5a3a1a', '#8a5a2a', '#b08040', '#e0b070', '#1a0e06']); }
        else { R(x, LH - 50, 4, 50, '#f0c020'); R(x + 40, LH - 50, 4, 50, '#f0c020'); listras(x, LH - 50, 44, 4); listras(x, LH - 30, 44, 4); } } },
    luzes(t, cam, fz, E) { const o = K.ox(.08, cam); for (let x = o; x < LW + 64; x += 64) if (x > -64) K.feixe(x + 14, 12, 24, 60, 200, '#fff4d0', .12, t, .25);
      const ol = K.ox(.5, cam); for (let i = 0; i < 6; i++) if (Q(t + i, 12) % 6 < 2) K.halo(ol + 130 + i * 128, 152, 16, '#ffd060', .5);
      K.halo(K.ox(.08, cam) + AW / 2, 84, 80, '#ffd24a', .12 * K.neonFalha(t, 1, fz >= 3 ? .3 : .05), .3); },
    particula(t, fz, E) { for (let i = 0; i < (E.lite ? 8 : 18); i++) { const x = (hsh(i, 1) * 480 + t * 5) % 480, y = (hsh(i, 2) * 220 + t * 12) % 220; A_(.45, () => P(x, y, '#fff4d0')); } }
  });
  const T_MET = K.TEMA.metal;
  const parafuso = () => { R(-4, -3, 5, 6, ACO[4]); R(-3, -2, 3, 4, ACO[2]); P(-3, -2, ACO[3]); for (let k = 1; k < 8; k += 2) { R(1 + k - 1, -1, 1, 3, ACO[1]); R(1 + k, -1, 1, 3, ACO[3]); } };
  K.golpes('braco', [
    RC.queda({ id: 'conteiner', nome: 'Caixote da ponte rolante', aviso: 'CAIXOTE CAINDO! SAIA DA SOMBRA', cor: '#ffc040', n: (fz) => fz, gap: 120, w: 46, tema: K.TEMA.madeira, forca: 3, semGiro: true, passo: .25,
      sinal: (E, x) => { lin(x, 0, x, 20 + E.k * 10, '#1a1a1a'); if (Q(E.t, 10) % 2) R(x - 3, 20 + E.k * 10, 6, 3, '#ffc040'); },
      obj: () => { bloco(-22, -20, 44, 30, ['#5a3a1a', '#8a5a2a', '#b08040', '#e0b070', '#1a0e06']); lin(-22, -20, 22, 10, '#5a3a1a', 2); lin(22, -20, -22, 10, '#5a3a1a', 2); txt('D.R.', 0, -16, 1, '#3a2010'); } }),
    RC.tiro({ id: 'tiros', nome: 'Parafusos de montagem', aviso: 'PARAFUSOS! DESVIE DO LEQUE', cor: '#ffc040', n: (fz) => 3 + fz, leque: .9, v: 220, r: 4, tema: T_MET, obj: parafuso, giro: 12 }),
    RC.coluna({ id: 'punho', nome: 'Garra que esmaga', aviso: 'A GARRA DESCE! SAIA DO ALVO', cor: '#ffc040', w: 44, alt: 200, sobe: .06, tema: T_MET, gap: 140,
      sinal: (E, x) => E.frente(() => { lin(x, 0, x, 12 + E.k * 12, '#1a1a1a'); bloco(x - 8, 12 + E.k * 12, 16, 8, AMAR); }),
      desenho: (x, w, h, t) => { const top = CH - h; R(x - 2, 0, 4, CH - 28, '#2a2a2a'); bloco(x - 14, CH - 30, 28, 14, AMAR, { riv: true }); for (const s of [-1, 1]) { bloco(x + s * 16 - 4, CH - 22, 8, 22, ACO); bloco(x + s * 10 - 4, CH - 6, 8, 6, ACO); } listras(x - 12, CH - 30, 24, 3); } }),
    RC.feixe({ id: 'laser', nome: 'Solda que corta', aviso: 'SOLDA RENTE AO CHÃO! PULE', cor: '#5ac8ff', larg: 6, y: () => CH - 6, pal: ['#1a4a7a', '#5ac8ff', '#e8fcff', '#ffffff'], tema: K.TEMA.raio,
      extra: (E, p, d) => { for (let i = 0; i < 4; i++) K.faisca(p.x + d * (30 + i * 90), CH - 4, E.t + i, i, '#fff6a0'); } }),
    RC.queda({ id: 'chuva', nome: 'Peças da linha', aviso: 'PEÇAS CAINDO! OLHE A SOMBRA', cor: '#ffc040', n: (fz) => 4 + fz, gap: 60, w: 16, tema: T_MET,
      obj: (e, t, i) => { if (i % 3 === 0) { bloco(-6, -6, 12, 12, CREME, { riv: true }); R(-3, -3, 6, 3, '#14161a'); } else if (i % 3 === 1) parafuso(); else { K.ell(0, 0, 6, 6, ACO[4]); K.ell(0, 0, 5, 5, ACO[2]); R(-1, -1, 3, 3, ACO[4]); for (let k = 0; k < 4; k++) R([-7, 5, -1, -1][k], [-1, -1, -7, 5][k], 3, 3, ACO[2]); } } })
  ]);
  K.inimigo('braco', { nome: 'BRAÇO-MÃE · A LINHA DE MONTAGEM', arena: 'fabrica', tipo: 'chefe', nivel: 9, cor: '#ffc040', tema: T_MET,
    desenho: art('o_b_braco', 1.5), alto: 180, largura: 70, ponta: [78, 120], casa: 345, habilidades: ['MONTAR', 'SOLDAR', 'LINHA 1 A 40 ATIVAS'] });

  /* ==========================================================================================
     VASSOURÃO · Fazenda Boa Esperança, 23h12 (noite de lua, cabruca; névoa roxa da praga cresce por fase)
     ========================================================================================== */
  const FOLHA = ['#0e2a14', '#1e4a22', '#2e6a30', '#5a9a4a'], ROXO = ['#2a1440', '#5c3c88', '#8858c6', '#c89aff', '#140a20'];
  K.arena('fazenda', { id: 'fazenda', nome: 'FAZENDA BOA ESPERANÇA', hora: 23.2, fora: true, cor: '#c89aff',
    shader: { fx: { bloom: .3, split: .45, sombra: [.84, .86, 1.24], luz: [1.02, .98, 1.06], grao: .02 } },
    camadas: [
      [.04, 'serra', (w, h, fz) => { for (let x = 0; x < w; x += 2) { const y = 126 + Math.sin(x * .011) * 16 + Math.sin(x * .05) * 4; R(x, y, 2, 200 - y, '#141c30'); } for (let i = 0; i < 60; i++) { const x = hsh(i, 1) * w, y = 128 + Math.sin(x * .011) * 16; K.ell(x, y, 6 + hsh(i) * 6, 5, '#18223a'); } }],
      [.15, 'cabruca', (w, h, fz) => { for (let i = 0; i < 14; i++) { const x = 20 + i * 56, alt = 70 + hsh(i, 2) * 40; R(x - 2, 196 - alt * .5, 4, alt * .5, '#1a140e'); for (let k = 0; k < 4; k++) K.ell(x + (hsh(i, k) - .5) * 30, 196 - alt * .55 - hsh(k, i) * alt * .35, 18, 12, '#14261a'); }
        R(0, 186, w, 14, '#101a12'); }],
      [.4, 'barcaca', (w, h, fz) => { const bx0 = w / 2 - 60; bloco(bx0, 150, 120, 46, ['#4a2a14', '#6c4220', '#925e2e', '#bc8848', '#1a0e06'], { tex: .05 }); for (let k = 0; k < 120; k += 8) R(bx0 + k, 150, 1, 46, '#4a2a14'); bloco(bx0 - 10, 140, 140, 10, ['#5a4a3a', '#8a7a62', '#a89878', '#d8c8a8', '#1a140a']); R(bx0 + 50, 168, 18, 28, '#1a0e06'); txt('BOA ESPERANÇA', bx0 + 60, 154, 1, '#e8d8b0', 'c', '#2a1408');
        for (let i = 0; i < 8; i++) { const x = 20 + i * 96; if (Math.abs(x - w / 2) < 90) continue; R(x - 3, 140, 6, 56, '#2a1a0e'); for (let k = 0; k < 5; k++) K.ell(x + (hsh(i, k) - .5) * 40, 130 - hsh(k, i) * 30, 20, 14, FOLHA[k % 2]); }
        K.chaoBase(196, ['#141008', '#2a2010', '#3a3018', '#5a4a28'], 'terra', 3); }],
      [1, 'chao', (w, h, fz) => { K.chaoBase(CH, ['#1a1408', '#3a2a14', '#5a4220', '#7a5a30'], 'terra', 7); for (let i = 0; i < 70; i++) { const x = hsh(i, 4) * w, y = CH + 3 + hsh(i, 5) * 46; R(x, y, 3, 1, ['#3a5a2a', '#5a3a1a', '#6a4a2a'][i % 3]); } }]
    ],
    entre: {
      serra(t, cam, fz, E) { K.nevoa(150, 30, '#2a2a48', .5); },
      cabruca(t, cam, fz, E) { K.nevoa(186, 24, fz >= 2 ? '#3a2a5a' : '#202a3a', .3 + fz * .12); },
      barcaca(t, cam, fz, E) { const o = K.ox(.4, cam); // cacaueiros com fruto (fica preto com a praga), balançam e dobram quando o herói passa
        for (let i = 0; i < 8; i++) { const x = o + 20 + i * 96; if (Math.abs(x - o - AW / 2) < 90 || x < -40 || x > LW + 40) continue; for (let k = 0; k < 4; k++) { const fx0 = x - 10 + k * 7, fy = 150 + (k % 2) * 8, praga = hsh(i, k) < fz * .3; bloco(fx0 + Math.round(Math.sin(t + k) * 1), fy, 5, 8, praga ? ['#0a0a0a', '#1a1414', '#2a2020', '#3a3030', '#000'] : ['#7a3a0a', '#c8701a', '#e8a030', '#ffd060', '#2a1404'], { tex: false }); } }
        const oc = o + AW / 2 + 40, lamp = Math.sin(t * 5) > -.8; K.gente(oc, 196, t, 800, { roupa: '#e8e0cc', cabelo: '#c8c8c8' }); if (lamp) { R(oc + 3, 183, 3, 4, '#ffd27a'); } } // Seu Bené com o lampião
    },
    vivo(t, cam, fz, E) { for (let i = 0; i < (E.lite ? 10 : 22); i++) { const bx0 = (hsh(i, 1) * 520) - cam * .8, foge = E.perto(bx0 + cam, 36) ? 1 : 0, x = bx0 + Math.sin(t * .7 + i) * 10 + foge * (bx0 + cam > E.hx ? 24 : -24), y = 120 + hsh(i, 2) * 90 + Math.sin(t + i * 2) * 6 - foge * 16; K.vagalume(x, y, t, i); }
      const cx = 360 - cam * .3, pisca = Q(t, 1) % 5 === 0; R(cx, 70, 5, 6, '#3a2a1a'); P(cx + 1, 72, pisca ? '#3a2a1a' : '#ffd84a'); P(cx + 3, 72, pisca ? '#3a2a1a' : '#ffd84a'); // coruja no galho
      const n = (E.lite ? 12 : 24) * fz; for (let i = 0; i < n; i++) { const x = (hsh(i, 6) * 520 + t * 8 * (1 + hsh(i))) % 500 - 10, y = (hsh(i, 7) * 220 + t * (6 + hsh(i) * 10)) % 220; A_(.55, () => R(x, y, 1 + (i % 2), 1, ROXO[3])); } // pó roxo da praga
      if (fz >= 2) A_(.08 * fz, () => K.faixas(0, 150, LW, 70, '#000000', '#5c3c88', 6)); },
    frente(t, cam, fz, E) { const o = Math.round(-cam * 1.25); for (let i = 0; i < 9; i++) { const x = ((o + i * 110) % 990 + 990) % 990 - 100, perto = E.perto(x + cam / 1.25 + 20, 40), dob = perto ? 6 : 0; // folhas grandes de cacau na frente (dobram)
        for (let k = 0; k < 3; k++) { const bx0 = x + k * 12, b = Math.round(Math.sin(t * 1.5 + i + k) * 2) + dob * (k - 1); lin(bx0, LH, bx0 + b, LH - 30 - k * 6, '#0e2a14', 2); K.ell(bx0 + b, LH - 30 - k * 6, 6, 10, FOLHA[1 + (k % 2)]); lin(bx0 + b, LH - 38 - k * 6, bx0 + b, LH - 22 - k * 6, FOLHA[3]); } } },
    luzes(t, cam, fz, E) { const ob = K.ox(.4, cam); K.halo(ob + AW / 2 + 44, 185, 26, '#ffd27a', .45 * (Math.sin(t * 5) > -.8 ? 1 : .2)); K.halo(ob + AW / 2 + 9, 180, 20, '#ffb060', .3); R(ob + AW / 2 + 9 - 9, 168, 18, 2, '#ffd27a');
      K.halo(240, CH, 220, '#8858c6', .08 * fz, .3); },
    particula(t, fz, E) { for (let i = 0; i < (E.lite ? 5 : 12); i++) { const q = (t * .2 + hsh(i)) % 1; A_(.6 * (1 - q), () => R(hsh(i, 2) * 480, CH - q * 160, 2, 2, ROXO[3])); } }
  });
  const T_PRAGA = K.TEMA.praga;
  const esporo = (e, t) => { const r = 4 + (Q(t, 6) % 2); K.ell(0, 0, r + 1, r + 1, ROXO[4]); K.ell(0, 0, r, r, ROXO[2]); K.ell(-1, -1, r - 2, r - 2, ROXO[3]); for (let k = 0; k < 4; k++) P([r + 1, -r - 2, 0, 0][k], [0, 0, r + 1, -r - 2][k], ROXO[3]); };
  const droneMini = (e, t) => { R(-6, -2, 12, 4, '#1a1a20'); R(-5, -1, 10, 2, '#5c3c88'); const h = Q(t, 20) % 2; R(-8, -4, 5, 1, h ? '#8a8a96' : '#3a3a44'); R(3, -4, 5, 1, h ? '#3a3a44' : '#8a8a96'); R(-1, 2, 2, 3, ROXO[3]); P(0, 0, '#ff2a1a'); };
  K.golpes('vassourao', [
    RC.tiro({ id: 'esporos', nome: 'Leque de esporos', aviso: 'ESPOROS! DESVIE DO LEQUE', cor: '#c89aff', n: (fz) => 3 + fz, leque: 1, v: 120, r: 6, tema: T_PRAGA, obj: esporo, semGiro: true, rastro: ROXO[2] }),
    { id: 'drones', nome: 'Enxame de drones', aviso: 'DRONES MERGULHANDO! CORRA', pose: 'tiro', tA: .8, tG: 1.6, tR: .6, run(E) {
      if (E.fase === 'aviso') { E.frente(() => { for (let i = 0; i < 2 + E.fz; i++) { const x = E.boss.x - 20 + i * 14, y = 40 + Math.sin(E.t * 4 + i) * 6; K.c.save(); K.c.translate(x, y); droneMini({}, E.t); K.c.restore(); } }); E.atras(() => K.avisoMira(E.hx, CH, E.t, E.k, '#c89aff')); }
      if (E.fase === 'golpe') for (let i = 0; i < 2 + E.fz; i++) if (E.tt > i * .25 && E.uma('d' + i)) { const x0 = E.boss.x - 20 + i * 14, y0 = 40, tx = E.hx + (i - 1) * 16, ty = CH - 8, tt = .7; E.spawn({ x: x0, y: y0, vx: (tx - x0) / tt, vy: (ty - y0) / tt, r: 6, forca: 1, tema: T_PRAGA, desenho: droneMini }); } } },
    RC.queda({ id: 'chuva', nome: 'Saquinhos roxos', aviso: 'SACOS DE PRAGA CAINDO! OLHE A SOMBRA', cor: '#c89aff', n: (fz) => 4 + fz, gap: 64, w: 18, tema: T_PRAGA, giro: 6,
      sinal: (E, x) => E.frente(() => { for (let k = 0; k < 2; k++) P(x - 2 + k * 4, 6 + Q(E.t, 8) % 5, ROXO[3]); }),
      obj: () => { bloco(-5, -6, 10, 11, ROXO); R(-2, -9, 4, 3, '#c8a060'); txt('X', 0, -3, 1, '#ffffff'); },
      aoChao: (e) => {} }),
    RC.zona({ id: 'nuvem', nome: 'Nuvem da vassoura-de-bruxa', aviso: 'NUVEM ROXA! SAIA DA MARCA', cor: '#c89aff', w: 90, alt: 50, tema: T_PRAGA,
      desenho: (x, w, t, k) => { const ab = clamp(k / .2, 0, 1) * (k > .8 ? (1 - k) / .2 : 1); for (let i = 0; i < 8; i++) { const xx = x - w / 2 + 8 + i * (w - 16) / 7, yy = CH - 10 - (i % 3) * 10 - Math.sin(t * 2 + i) * 3, r = (10 + (i % 2) * 5) * ab; K.ell(xx, yy, r + 1, r * .8 + 1, ROXO[4]); K.ell(xx, yy, r, r * .8, ROXO[1]); K.ell(xx - 2, yy - 3, r * .5, r * .4, ROXO[2]); }
        for (let i = 0; i < 10; i++) { const q = (t + i / 10) % 1; A_(ab * (1 - q), () => P(x - w / 2 + hsh(i) * w, CH - 10 - q * 50, ROXO[3])); } } })
  ]);
  K.inimigo('vassourao', { nome: 'VASSOURÃO · A MÃE DA PRAGA', arena: 'fazenda', tipo: 'chefe', nivel: 9, cor: '#c89aff', tema: T_PRAGA,
    desenho: art('o_b_vassourao', 1.45), alto: 188, largura: 80, ponta: [70, 110], casa: 350, habilidades: ['ESPALHAR', 'ENXAME', 'FAZENDA À VENDA'] });

  /* ==========================================================================================
     PROTÓTIPO P-0 · Laboratório Consciência, subsolo, 1h (escuro; as telas olham o herói)
     ========================================================================================== */
  const CONC = ['#1a1c20', '#2a2e34', '#3a4048', '#5a626c', '#08090a'];
  K.arena('laboratorio', { id: 'laboratorio', nome: 'LABORATÓRIO CONSCIÊNCIA · SUBSOLO', hora: 1, fora: false, cor: '#fff0a0', holofote: .6,
    amb: (s, fz) => [.62 - fz * .05, .7 - fz * .06, .8 - fz * .05],
    shader: { fx: { bloom: .45, split: .4, sombra: [.86, .9, 1.2], luz: [1.06, .98, .9], lampadas: .8, grao: .025, ca: .15 } },
    ceu(s, t, fz, E) { R(0, 0, LW, LH, '#06080a'); },
    camadas: [
      [.1, 'parede', (w, h, fz) => { K.reboco(0, 0, w, 200, CONC, 6); for (let x = 0; x < w; x += 96) { R(x, 0, 6, 200, CONC[0]); R(x + 1, 0, 1, 200, CONC[3]); }
        for (let i = 0; i < 4; i++) { const y = 20 + i * 12; R(0, y, w, 4, ['#3a3e46', '#5a3a2a', '#2a4a3a', '#3a3a5a'][i]); R(0, y, w, 1, '#8a8e96'); } // canos no teto
        for (let i = 0; i < 6; i++) { const x = 40 + i * 120; bloco(x, 70, 40, 110, ['#1a3a3a', '#2a5a5a', '#4a8a8a', '#9ae8e8', '#081414'], { tex: false }); R(x + 4, 76, 32, 98, '#0c2a2a'); bloco(x - 2, 64, 44, 8, ACO, { riv: true }); bloco(x - 2, 178, 44, 10, ACO, { riv: true }); txt('P-0' + (i + 1), x + 20, 180, 1, '#fff0a0'); }
        K.tabuas(0, 196, w, 24, ['#14161a', '#22262c', '#32363e', '#4a4e56'], 4, 2); }],
      [.4, 'consoles', (w, h, fz) => { for (let i = 0; i < 5; i++) { const x = 30 + i * 150; bloco(x, 150, 90, 46, ['#3a3a30', '#5a5a48', '#7a7a62', '#a8a890', '#121210'], { riv: true }); for (let k = 0; k < 3; k++) { R(x + 6 + k * 28, 156, 24, 18, '#060806'); } for (let k = 0; k < 8; k++) R(x + 8 + k * 10, 180, 6, 4, ['#c8302a', '#e8c020', '#5a9a4a', '#3a6ab8'][k % 4]);
          bloco(x + 96, 160, 34, 36, ['#3a3a30', '#5a5a48', '#7a7a62', '#a8a890', '#121210']); K.ell(x + 106, 170, 6, 6, '#1a1a1a'); K.ell(x + 122, 170, 6, 6, '#1a1a1a'); K.ao(x - 2, 196, 134, .5, 5); }
        const cx = w / 2 + 10; bloco(cx - 14, 150, 28, 46, ['#4a2a1a', '#6a3a24', '#8a5030', '#b07040', '#1a0a04']); bloco(cx - 12, 130, 24, 10, ACO, { riv: true }); for (let k = 0; k < 5; k++) lin(cx - 10 + k * 5, 130, cx - 30 + k * 10, 100, '#1a1a1a'); // a cadeira da transferência
        K.chaoBase(196, CONC, 'concreto', 3); }],
      [1, 'chao', (w, h, fz) => { K.chaoBase(CH, ['#101214', '#1e2226', '#2e3238', '#4a4e56'], 'concreto', 2); for (let i = 0; i < 6; i++) { const x = 40 + i * 130; for (let k = 0; k < 60; k += 2) P(x + k, CH + 4 + Math.round(Math.sin(k * .3 + i) * 2), '#0a0a0c'); } }]
    ],
    entre: {
      parede(t, cam, fz, E) { const o = K.ox(.1, cam); for (let i = 0; i < 6; i++) { const x = o + 40 + i * 120; if (x < -50 || x > LW + 10) continue; // tanque com o corpo boiando e bolhas
          const by = Math.round(Math.sin(t * .8 + i) * 3); R(x + 16, 100 + by, 8, 7, '#0a1a1a'); R(x + 14, 107 + by, 12, 26, '#0a1a1a'); R(x + 15, 133 + by, 4, 20, '#0a1a1a'); R(x + 21, 133 + by, 4, 20, '#0a1a1a');
          for (let k = 0; k < 5; k++) { const q = (t * .5 + k / 5 + i * .1) % 1; P(x + 8 + hsh(i, k) * 24, 172 - q * 96, '#9ae8e8'); } if (fz >= 3 && i % 2) K.dither(x + 4, 76, 32, 98, '#c8201a', .25); } },
      consoles(t, cam, fz, E) { const o = K.ox(.4, cam), olho = clamp((E.hx - 240) / 240, -1, 1); // telas: falam e, de vez em quando, um olho segue o herói
        for (let i = 0; i < 5; i++) for (let k = 0; k < 3; k++) { const x = o + 30 + i * 150 + 6 + k * 28, y = 156; if (x < -30 || x > LW) continue; const modo = (Q(t, 1) + i + k) % 4 + (fz >= 3 ? 1 : 0);
          if (modo === 0 || fz >= 3 && k === 1) { R(x, y, 24, 18, '#0c1a0c'); K.ell(x + 12, y + 9, 8, 5, '#e8f0e8'); K.ell(x + 12 + olho * 4, y + 9, 3, 3, '#1a1a1a'); P(x + 11 + olho * 4, y + 8, '#ffffff'); }
          else if (modo === 1) { R(x, y, 24, 18, '#0c1a0c'); txt('SOU', x + 12, y + 2, 1, '#5ae88a'); txt('O AU', x + 12, y + 9, 1, '#5ae88a'); }
          else if (modo === 2) { for (let j = 0; j < 18; j += 2) for (let q = 0; q < 24; q += 2) if (hsh(q, j, Q(t, 20)) > .5) R(x + q, y + j, 2, 2, '#c8d8c8'); }
          else { R(x, y, 24, 18, '#0c1a0c'); const of = Q(t, 18) % 24; for (let q = 0; q < 24; q++) { const yy = Math.round(Math.sin((q + of) * .5) * 5); P(x + q, y + 9 + yy, '#5ae88a'); } } for (let j = 1; j < 18; j += 2) A_(.25, () => R(x, y + j, 24, 1, '#000')); }
        for (let i = 0; i < 5; i++) { const x = o + 30 + i * 150 + 106, a = t * 3 + i; for (const dx of [0, 16]) { R(x + dx + Math.round(Math.cos(a) * 3) - 1, 170 + Math.round(Math.sin(a) * 3) - 1, 2, 2, '#8a8a7a'); } } // fitas de rolo girando
        const cx = o + AW / 2 + 10; if (Q(t, 14) % 4 === 0) K.raio(cx - 30, 100, cx, 128, Q(t, 14), '#fff0a0'); }
    },
    vivo(t, cam, fz, E) { for (let i = 0; i < 3; i++) { const x = 80 + i * 160 - cam * .9, a = Q(t, 8 + i) % 4; R(x - 6, 4, 12, 3, '#2a2e34'); const p = [[-6, 0], [0, -6], [6, 0], [0, 6]][a]; lin(x, 12, x + p[0], 12 + p[1], '#5a626c'); lin(x, 12, x - p[0], 12 - p[1], '#5a626c'); } // ventiladores em 90°
      for (let i = 0; i < 4; i++) { const x = 60 + i * 130 - cam, perto = E.perto(x + cam, 30); for (let k = 0; k < 40; k += 3) P(x + k, CH - 2 + Math.round(Math.sin(k * .3 + t * (perto ? 6 : 1)) * (perto ? 2 : 1)), '#1a1a1a'); if (perto && Q(t, 10) % 2) K.faisca(x + 20, CH - 4, t, i, '#fff0a0'); } }, // cabos no chão (soltam faísca quando pisa)
    frente(t, cam, fz, E) { const o = Math.round(-cam * 1.25); for (let i = 0; i < 6; i++) { const x = ((o + i * 170) % 1020 + 1020) % 1020 - 120; R(x, LH - 60, 10, 60, '#2a3038'); R(x + 1, LH - 60, 2, 60, '#5a626c'); R(x - 4, LH - 30, 18, 4, '#3a4048'); if (i % 2) { R(x + 10, LH - 44, 40, 6, '#3a3a30'); R(x + 10, LH - 44, 40, 1, '#7a7a62'); } } },
    luzes(t, cam, fz, E) { const o = K.ox(.1, cam); for (let i = 0; i < 6; i++) K.halo(o + 60 + i * 120, 120, 40, fz >= 3 && i % 2 ? '#c8201a' : '#4ae8e8', .18, 1.6);
      const oc = K.ox(.4, cam); for (let i = 0; i < 5; i++) K.halo(oc + 75 + i * 150, 165, 40, '#5ae88a', .14, .5);
      for (let i = 0; i < 3; i++) { const x = 100 + i * 150 - cam * .7, f = K.neonFalha(t, i + 9, .1 + fz * .1); R(x - 2, 8, 4, 4, '#fff0c0'); K.feixe(x, 12, 4, 46, 200, '#fff0c0', .08 * f, t); }
      if (fz >= 2) K.halo(240, 8, 100, '#ff2a1a', .2 * (Q(t, 6) % 2 ? 1 : .3), .5); },
    particula(t, fz, E) { if (Q(t, 7) % 9 === 0) for (let j = 0; j < 4; j++) { const y = hsh(j, Q(t, 7)) * LH; A_(.3, () => R(0, y, LW, 2, '#9ae8e8')); } } // falha de imagem
  });
  const T_CART = K.TEMA.cartao;
  const cartao = () => { R(-6, -4, 12, 8, '#8a7a50'); R(-5, -3, 10, 6, '#e8dcb0'); for (let k = 0; k < 4; k++) P(-4 + k * 3, -2 + (k % 2) * 2, '#3a2a10'); R(-5, -3, 2, 1, '#ffffff'); };
  K.golpes('p0', [
    { id: 'teleporte', nome: 'Pulo de canal', aviso: 'ELE SOME E APARECE DO SEU LADO!', pose: 'some', tA: .7, tG: 1.2, tR: .7, run(E) { const b = E.boss;
      if (E.fase === 'aviso') E.frente(() => { for (let j = 0; j < 10; j++) if (hsh(j, Q(E.t, 16)) < E.k) R(b.x - 20 + hsh(j, 3) * 10, b.y - hsh(j, 4) * b.alto, 30 + hsh(j) * 20, 2, j % 2 ? '#2ac8e8' : '#fff0a0'); });
      if (E.fase === 'golpe') { E.frente(() => { for (let j = 0; j < 14; j++) if (hsh(j, Q(E.t, 20)) > .4) R(b.x - 24 + hsh(j, Q(E.t, 20)) * 10, b.y - hsh(j, 5) * b.alto, 40, 2, ['#2ac8e8', '#fff0a0', '#ff4a8a'][j % 3]); });
        if (E.k > .7 && E.uma('sai')) E.bate(b.x, b.y - b.alto / 2, { tipo: 'ar', forca: 2, tema: K.TEMA.tv }); if (E.k > .7) E.acerta(b.x - 26, b.x + 26, b.y - b.alto, b.y, { tema: K.TEMA.tv, forca: 2 }); } } },
    RC.feixe({ id: 'laser', nome: 'Olhar de válvula', aviso: 'LASER DOS OLHOS! PULE OU ABAIXE', cor: '#fff0a0', larg: 6, pal: ['#8a6a14', '#e8c24c', '#fff0a0', '#ffffff'], tema: K.TEMA.ouro, y: (E) => E.boss.y - E.boss.alto + 14 + (E.fz >= 2 ? 30 : 0) }),
    RC.tiro({ id: 'cartas', nome: 'Cartões perfurados', aviso: 'CARTÕES! DESVIE DO LEQUE', cor: '#e8dcb0', n: (fz) => 4 + fz, leque: 1.1, v: 170, r: 5, tema: T_CART, obj: cartao, giro: 10 }),
    { id: 'gancho', nome: 'Cabo-gancho', aviso: 'CABO-GANCHO! PULE POR CIMA', pose: 'tiro', tA: .8, tG: 1.1, tR: .6, pula: true, run(E) { const p = { x: E.boss.px, y: CH - 10 }, d = E.hx < p.x ? -1 : 1;
      if (E.fase === 'aviso') { E.frente(() => { K.carga(p.x, p.y, E.k, '#2ac8e8', E.t); }); E.atras(() => K.avisoChao(Math.min(p.x, p.x + d * 260), Math.max(p.x, p.x + d * 260), E.t, E.k, '#2ac8e8')); }
      if (E.fase === 'golpe') { const k = E.k, ida = k < .5 ? k / .5 : 1 - (k - .5) / .5, x = p.x + d * 260 * ida; E.frente(() => { for (let s = 0; s < Math.abs(x - p.x); s += 3) P(p.x + d * s, p.y + Math.round(Math.sin(s * .2 + E.t * 20) * 1), s % 6 ? '#1a1a1a' : '#5a626c'); R(x - 4, p.y - 4, 8, 8, '#14181c'); R(x - 3, p.y - 3, 6, 6, '#8a949e'); R(x + d * 3, p.y - 6, 2, 12, '#c8d2da'); });
        E.acerta(x - 6, x + 6, p.y - 8, p.y + 8, { tema: T_MET, forca: 2 }); if (Math.abs(x - E.hx) < 50) E.pular(); } } }
  ]);
  K.inimigo('p0', { nome: 'PROTÓTIPO P-0 · A PRIMEIRA CÓPIA DE UM HOMEM', arena: 'laboratorio', tipo: 'chefe', nivel: 9, cor: '#fff0a0', tema: K.TEMA.tv,
    desenho: art('o_b_p0', 1.4), alto: 160, largura: 34, ponta: [30, 88], casa: 340, habilidades: ['EU SOU O AUGUSTO', 'APAGANDO A LUZ', 'TÁ ESCURO AQUI DENTRO'] });

  /* ==========================================================================================
     AUGUSTO DOURADO (EXO) · Oficina do Pontal, 1990, o incêndio (fogo: silhueta preta na frente permitida)
     ========================================================================================== */
  const TIJ = ['#3a120a', '#6a2414', '#8a3a1e', '#c86a3a'], MAD = ['#4a2a14', '#6c4220', '#925e2e', '#bc8848', '#1a0e06'];
  K.arena('oficina', { id: 'oficina', nome: 'OFICINA DO PONTAL · 1990', hora: 23.6, fora: false, cor: '#ffd24a', holofote: .5,
    amb: (s, fz) => [.9, .62 - fz * .04, .5 - fz * .05],
    shader: { calorFixo: .9, fx: { bloom: .5, split: .45, sombra: [.86, .84, 1.16], luz: [1.16, .96, .8], grao: .02, ca: .12 } },
    ceu(s, t, fz, E) { K.ceu(s, t, { nuvens: false }); K.chuva(t, 70, -.5, 'rgba(160,170,200,.45)'); for (let i = 0; i < 5; i++) A_(.1, () => R(0, 60 + i * 16, LW, 16, '#ff6a2a')); },
    camadas: [
      [.12, 'parede', (w, h, fz) => { K.tijolos(0, 0, w, 200, TIJ, 14, 6, 9); for (let i = 0; i < 4; i++) { const x = 40 + i * 190; bloco(x - 3, 40, 86, 60, MAD, { tex: .03 }); K.c.clearRect(x, 43, 80, 54); R(x + 39, 43, 2, 54, MAD[1]); R(x, 68, 80, 2, MAD[1]); if (i % 2) for (let k = 0; k < 8; k++) lin(x + 20, 56, x + 20 + Math.cos(k) * 14, 56 + Math.sin(k) * 10, 'rgba(255,220,180,.7)'); }
        bloco(w / 2 - 50, 110, 100, 50, ['#8a1a14', '#e8e0cc', '#fff6e0', '#ffffff', '#3a0a08']); txt('MOTOR E-1', w / 2, 114, 1, '#a8201a'); for (let k = 0; k < 5; k++) R(w / 2 - 40, 124 + k * 6, 80 - k * 8, 1, '#8a7a5a'); K.ell(w / 2, 146, 8, 6, '#3a3a3a');
        bloco(80, 110, 90, 60, ['#6a5a3a', '#8a7a52', '#a89a72', '#d0c4a0', '#1a1408']); for (let i = 0; i < 6; i++) { R(90 + i * 13, 116, 3, 16 + (i % 3) * 4, '#5a5a64'); R(88 + i * 13, 114, 7, 3, '#8a8a96'); } // painel de ferramentas
        K.tabuas(0, 196, w, 24, ['#2a1408', '#3a200e', '#5a3418', '#7a4a24'], 4, 2); }],
      [.4, 'bancada', (w, h, fz) => { for (let i = 0; i < 4; i++) { const x = 20 + i * 190; bloco(x, 164, 110, 8, MAD); R(x + 4, 172, 4, 24, MAD[4]); R(x + 102, 172, 4, 24, MAD[4]); bloco(x + 10, 148, 26, 16, ACO, { riv: true }); bloco(x + 50, 152, 14, 12, ['#a83a14', '#e86a2a', '#ff9a5a', '#ffd0a0', '#3a1404']); R(x + 70, 156, 30, 2, '#8a8a96'); K.ao(x - 2, 196, 114, .5, 5); }
        const fx0 = w / 2 + 120; R(fx0, 120, 6, 76, '#3a3a40'); R(fx0 + 90, 120, 6, 76, '#3a3a40'); R(fx0 - 4, 150, 104, 5, '#5a5a64'); // elevador com o fusca
        bloco(fx0 + 4, 130, 88, 20, ['#1a3a6a', '#2a5a9a', '#4a8ad0', '#a0d0ff', '#081428']); bloco(fx0 + 22, 116, 50, 16, ['#1a3a6a', '#2a5a9a', '#4a8ad0', '#a0d0ff', '#081428']); R(fx0 + 28, 119, 18, 10, '#2a3a4a'); R(fx0 + 50, 119, 18, 10, '#2a3a4a');
        K.ell(fx0 + 20, 150, 7, 7, '#141414'); K.ell(fx0 + 76, 150, 7, 7, '#141414'); K.chaoBase(196, ['#1a0e06', '#2a1a0e', '#3a2414', '#5a3a20'], 'tabua', 5); }],
      [1, 'chao', (w, h, fz) => { K.chaoBase(CH, ['#1a0e06', '#3a2414', '#5a3a20', '#7a5230'], 'tabua', 8); for (let i = 0; i < 8; i++) K.ell(30 + i * 96, CH + 12 + (i % 3) * 10, 16, 2, '#140a04'); }]
    ],
    entre: {
      parede(t, cam, fz, E) { const o = K.ox(.12, cam); for (let i = 0; i < 4 + fz; i++) { const x = o + 20 + i * 150; K.chama(x, 40, 90, 40 + 10 * Math.sin(t * 2 + i), t, i); } K.fumaca(o + 200, 30, t, 6, '#1a1210', 40, 3); K.fumaca(o + 500, 30, t, 6, '#1a1210', 40, 7);
        if (fz >= 2) { const q = (t * .7) % 1; bloco(o + 300 + q * 10, q * 180, 30, 6, MAD); K.chama(o + 315 + q * 10, q * 180, 20, 12, t, 2); } }, // pedaço do teto caindo
      bancada(t, cam, fz, E) { const o = K.ox(.4, cam), rx = o + ((t * 40) % 900) - 100, ri = Q(t, 8) % 2; // o Raimundo tirando os aprendizes (silhueta correndo pro fundo)
        if (fz < 3) { K.gente(rx, 196, t * 2, 901, { roupa: '#e8e0cc', agita: 1 }); R(rx - 2, 180, 6, 2, '#f0f0e8'); K.gente(rx - 10, 196, t * 2, 902, { roupa: '#c8302a', agita: 1 }); }
        for (let i = 0; i < 4; i++) { const x = o + 20 + i * 190 + 57, on = (Q(t, 3) + i) % 2; R(x - 4, 150, 8, 4, '#3a3a3a'); P(x - 3, 151, '#ffd27a'); if (on) { const q = (t * .8 + i * .3) % 1; A_(1 - q, () => { R(x + 2 + q * 6, 144 - q * 14, 1, 4, '#fff6d8'); R(x + 3 + q * 6, 144 - q * 14, 2, 1, '#fff6d8'); R(x + 1 + q * 6, 147 - q * 14, 2, 2, '#fff6d8'); }); } } } // rádio tocando
    },
    vivo(t, cam, fz, E) { const oc = K.ox(1, cam), gx = oc + 100 + ((E.perto(oc + 100 + cam, 50) ? t * 120 : 0) % 300); bloco(gx - 6, CH - 8, 12, 6, ['#3a3a3a', '#5a5a5a', '#8a8a8a', '#c8c8c8', '#141414']); R(gx + 4, CH - 12, 5, 5, '#5a5a5a'); P(gx + 7, CH - 11, '#e8ff5a'); R(gx - 9, CH - 10, 3, 1, '#5a5a5a'); // gato fugindo
      for (let i = 0; i < 2; i++) { const x = oc + 250 + i * 260; bloco(x, CH - 26, 16, 26, ['#a83a14', '#c8201a', '#e84a2a', '#ff8a6a', '#2a0804'], { riv: true }); R(x + 4, CH - 30, 8, 4, '#5a5a64'); txt('GÁS', x + 8, CH - 18, 1, '#fff6d8'); if (fz >= 2) K.faisca(x + 8, CH - 30, t, i, '#ffd84a'); } },
    frente(t, cam, fz, E) { const o = Math.round(-cam * 1.25); for (let i = 0; i < 5; i++) { const x = ((o + i * 220) % 1100 + 1100) % 1100 - 160; R(x, LH - 18, 100, 18, '#0a0402'); lin(x + 20, LH - 18, x + 70, LH - 40, '#0a0402', 4); R(x + 70, LH - 30, 20, 12, '#0a0402'); K.chama(x + 50, LH - 14, 80, 20 + 6 * Math.sin(t * 4 + i), t, i * 3); }
      for (let i = 0; i < (E.lite ? 18 : 40); i++) { const q = (t * .3 + hsh(i, 4)) % 1; A_(1 - q, () => R((hsh(i) * 500 + Math.sin(t * 2 + i) * 14) % 490, LH - q * 240, 2, 2, ['#ffd84a', '#ff8a1a', '#ff5a1a', '#ffffff'][i % 4])); }
      if (fz >= 3) A_(.06 + .04 * Math.sin(t * 9), () => R(0, 0, LW, LH, '#ff3a1a')); },
    luzes(t, cam, fz, E) { const fl = .8 + Math.sin(t * 13) * .1 + Math.sin(t * 7.1) * .1, o = K.ox(.12, cam); for (let i = 0; i < 4 + fz; i++) K.halo(o + 20 + i * 150, 40, 70, '#ff7a2a', .3 * fl, .6);
      K.halo(240, CH, 220, '#ff6a1a', .18 * fl, .15); const ob = K.ox(.4, cam); for (let i = 0; i < 4; i++) { R(ob + 20 + i * 190 + 50, 100, 2, 30, '#1a1a1a'); K.halo(ob + 20 + i * 190 + 51, 132, 14, '#ffd27a', .4 * K.neonFalha(t, i, .15 + fz * .08)); } },
    particula(t, fz, E) { for (let i = 0; i < (E.lite ? 8 : 18); i++) { const q = (t * .25 + hsh(i, 3)) % 1; A_(1 - q, () => R((hsh(i) * 480 + Math.sin(t + i * 2) * 20) % 480, CH - q * 200, 1, 2, i % 3 ? '#ffb040' : '#ffffff')); } }
  });
  const T_OURO = K.TEMA.ouro, T_FOGO = K.TEMA.fogo;
  const missilOuro = (e, t) => { R(-9, -3, 14, 6, '#4a2e06'); R(-8, -2, 12, 4, '#e8c24c'); R(-8, -2, 12, 1, '#fff0a0'); R(4, -2, 4, 4, '#c8201a'); R(-11, -5, 4, 3, '#8a5a14'); R(-11, 2, 4, 3, '#8a5a14'); K.chama(-13, 0, 6, 8, t, 5); };
  const droneOuro = (e, t) => { R(-6, -2, 12, 4, '#4a2e06'); R(-5, -1, 10, 2, '#e8c24c'); const h = Q(t, 20) % 2; R(-8, -4, 5, 1, h ? '#fff0a0' : '#8a5a14'); R(3, -4, 5, 1, h ? '#8a5a14' : '#fff0a0'); P(0, 0, '#ff2a1a'); };
  K.golpes('exo', [
    RC.investida({ id: 'investida', nome: 'Investida do sócio', aviso: 'INVESTIDA DOURADA! PULE', cor: '#ffd24a', tema: T_OURO, larg: 26,
      rastro: (E, b) => { for (let i = 0; i < 4; i++) K.chama(b.x + (E.k < .55 ? 1 : -1) * (14 + i * 12), CH, 12, 14 + i * 2, E.t, i); } }),
    RC.tiro({ id: 'misseis', nome: 'Mísseis dourados', aviso: 'MÍSSEIS! ELES CAEM NA MIRA', cor: '#ffd24a', n: (fz) => 2 + fz, leque: .7, v: 150, g: 100, arco: true, r: 7, forca: 2, tema: T_FOGO, obj: missilOuro, semGiro: true, alvo: (E) => ({ x: E.hx, y: E.hy - 90 }),
      sinal: (E) => E.atras(() => K.avisoMira(E.hx, CH, E.t, E.k, '#ffd24a')) }),
    RC.feixe({ id: 'laser', nome: 'Raio do peito', aviso: 'RAIO DO PEITO! PULE', cor: '#ffd24a', larg: 12, y: (E) => CH - 14, pal: ['#8a5a14', '#f0c048', '#fff0a0', '#ffffff'], tema: T_OURO }),
    RC.coluna({ id: 'punho', nome: 'Punho de ouro', aviso: 'PUNHO DO CHÃO! SAIA DO DOURADO', cor: '#ffd24a', w: 40, alt: 130, tema: T_OURO, gap: 130,
      sinal: (E, x) => { const s = Math.round(E.k * 4); for (let k = -3; k <= 3; k++) R(x + k * 6 - 3, CH - s + Math.abs(k), 6, s, '#8a5a14'); },
      desenho: (x, w, h) => { const top = CH - h; bloco(x - 10, top + 26, 20, h - 26, ['#8a5a14', '#c88e2a', '#f0c048', '#fff0a0', '#3a2406'], { riv: true }); bloco(x - w / 2, top, w, 28, ['#8a5a14', '#c88e2a', '#f0c048', '#fff0a0', '#3a2406'], { riv: true }); for (let k = 0; k < 4; k++) bloco(x - w / 2 + 2 + k * 9, top - 6, 8, 10, ['#8a5a14', '#c88e2a', '#f0c048', '#fff0a0', '#3a2406']); R(x - 6, top + 8, 12, 6, '#c8201a'); } }),
    RC.coluna({ id: 'canhao', nome: 'Canhão de barras de ouro', aviso: 'BARRAS DE OURO DO CÉU! SAIA DA LUZ', cor: '#ffd24a', w: 30, alt: 230, sobe: .06, tema: T_OURO, gap: 110,
      alvos: (E) => [E.hx - 90, E.hx, E.hx + 90].slice(0, 1 + E.fz),
      desenho: (x, w, h, t) => { for (let y = CH - h; y < CH; y += 10) { bloco(x - 12, y, 24, 9, ['#8a5a14', '#c88e2a', '#f0c048', '#fff0a0', '#3a2406']); R(x - 10, y + 1, 18, 2, '#fff0a0'); } SOMA(() => A_(.2, () => R(x - w / 2, CH - h, w, h, '#ffd24a'))); } }),
    { id: 'drones', nome: 'Drones do Exo', aviso: 'DRONES MERGULHANDO! CORRA', pose: 'tiro', tA: .8, tG: 1.5, tR: .6, run(E) {
      if (E.fase === 'aviso') { E.frente(() => { for (let i = 0; i < 2 + E.fz; i++) { K.c.save(); K.c.translate(E.boss.x - 24 + i * 16, 50 + Math.sin(E.t * 4 + i) * 6); droneOuro({}, E.t); K.c.restore(); } }); E.atras(() => K.avisoMira(E.hx, CH, E.t, E.k, '#ffd24a')); }
      if (E.fase === 'golpe') for (let i = 0; i < 2 + E.fz; i++) if (E.tt > i * .22 && E.uma('d' + i)) { const x0 = E.boss.x - 24 + i * 16, y0 = 50, tx = E.hx + (i - 1) * 18, ty = CH - 8; E.spawn({ x: x0, y: y0, vx: (tx - x0) / .7, vy: (ty - y0) / .7, r: 6, forca: 2, tema: T_FOGO, desenho: droneOuro }); } } },
    RC.salto({ id: 'salto', nome: 'Queda do exoesqueleto', aviso: 'ELE VAI PULAR! SAIA DA SOMBRA', cor: '#ffd24a', tema: T_FOGO, crista: (x, d, ch, t) => K.chama(x, ch, 16, 24, t, Math.round(x)) })
  ]);
  K.inimigo('exo', { nome: 'AUGUSTO DOURADO · EXO-DOURADO, O SÓCIO', arena: 'oficina', tipo: 'chefe', nivel: 10, cor: '#ffd24a', tema: T_OURO,
    desenho: art('o_b_exo', 1.4), alto: 196, largura: 64, ponta: [66, 116], casa: 345, habilidades: ['ISSO É NOSSO, SÓCIO', 'QUEIMA TUDO', 'EU NÃO VOU MORRER POBRE'] });
})();
