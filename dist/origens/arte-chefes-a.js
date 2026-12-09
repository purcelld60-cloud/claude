/* Da Roça Origens · ARTE DAS LUTAS, parte A: Dourado-1, Bombeiro R-1, Sucatão, Torre-Raio T-89 e Doutor Aço.
   Cada chefe: arena própria (camadas com parallax, névoa, vida, luz, frente, texto, piora por fase) e golpes com aviso,
   objeto do chefe em 4 tons, impacto com cacos do tema. Só arte: o sistema de luta liga depois. */
(() => {
  'use strict';
  const K = window.OrigensArte, RC = K?.receita; if (!K || !RC || K.ARENAS.feira) return;
  const { LW, LH, CH, AW, clamp, hsh, Q, R, P, A_, SOMA, ell, anel, lin, mix, txt, bloco, ruido, dither, faixas } = K;
  const art = (tipo, esc = 1) => (ctx, x, y, o) => window.Art?.drawCharacter?.(ctx, tipo, x, y, { ...o, scale: esc });
  const vez = (t, per, dur) => (t % per) < dur;

  /* ==========================================================================================
     DOURADO-1 · Salão da Feira de Ciências da Universidade do Cacau · 1985 (tarde, interior)
     ========================================================================================== */
  const OURO = ['#8a5a14', '#c88e2a', '#f0c048', '#fff0a0', '#3a2406'];
  const CREME = ['#a89878', '#d8ccae', '#f2ead2', '#fffaf0', '#4a3e2a'];
  const MAD = ['#4a2a14', '#6c4220', '#925e2e', '#bc8848', '#24140a'];
  const VERDE70 = ['#5a7a5a', '#7a9a6e', '#9ab88a', '#c8dcb4', '#2a3a2a'];
  K.arena('feira', { id: 'feira', nome: 'FEIRA DE CIÊNCIAS · 1985', hora: 14.5, fora: false, cor: '#ffd24a', holofote: .7,
    amb: (s, fz) => [1 - s.night * .3, .98 - s.night * .32, .92 - s.night * .2],
    shader: { fx: { bloom: .22, split: .26, sombra: [.94, .94, 1.08], luz: [1.1, 1.02, .88], grao: .01 } },
    camadas: [
      [.1, 'parede', (w, h, fz) => { // parede alta com janelões (vazados: o céu aparece), treliça e faixa da feira
        K.reboco(0, 0, w, 150, VERDE70, 3); faixas(0, 0, w, 14, '#3a4a3a', VERDE70[0], 4);
        for (let x = 0; x < w; x += 40) { bloco(x, 14, 4, 136, VERDE70, { tex: .02 }); }
        for (let i = 0; i < 9; i++) { const x = 18 + i * 84, jw = 54; bloco(x - 3, 16, jw + 6, 54, CREME, { tex: .02 }); K.c.clearRect(x, 19, jw, 48);
          for (let k = 1; k < 3; k++) R(x + k * jw / 3, 19, 2, 48, CREME[1]); R(x, 42, jw, 2, CREME[1]); R(x, 19, jw, 1, CREME[0]);
          if (fz >= 3 && i % 3 === 1) { K.c.clearRect(x + 2, 20, 16, 14); for (let k = 0; k < 8; k++) lin(x + 10, 27, x + 10 + Math.cos(k) * 14, 27 + Math.sin(k) * 10, 'rgba(230,240,255,.8)'); } }
        R(0, 96, w, 54, VERDE70[1]); K.ruido(0, 96, w, 54, [VERDE70[0], VERDE70[2]], .05, 8); R(0, 96, w, 2, VERDE70[3]); // barrado
        for (let x = 0; x < w; x += 2) R(x, 0, 1, 3 + (x % 8 === 0 ? 3 : 0), '#2a3a2a'); // vigas do teto
        for (let x = 0; x < w; x += 76) { lin(x, 4, x + 38, 12, '#4a3a2a', 2); lin(x + 38, 12, x + 76, 4, '#4a3a2a', 2); }
        // faixa da feira com bandeirinhas
        const fw = 360, fx = w / 2 - fw / 2; bloco(fx, 72, fw, 16, ['#8a1a14', '#c8302a', '#e8584a', '#ffb0a0', '#3a0a08'], { tex: .03 }); txt('I FEIRA DE CIÊNCIAS · UNIVERSIDADE DO CACAU', w / 2, 77, 1, '#fff6d8', 'c', '#5a0e0a');
        if (fz >= 2) { K.c.clearRect(fx + fw - 30, 71, 32, 18); for (let k = 0; k < 8; k++) R(fx + fw - 30 + k * 4, 72 + k * 2, 4, 16 - k * 2, '#c8302a'); }
        for (let x = 6; x < w; x += 12) { const yy = 92 + Math.round(Math.sin(x * .05) * 3); R(x, yy, 6, 2, '#2a2a2a'); R(x + 1, yy + 2, 4, 4, ['#e8c020', '#3a6ab8', '#c8302a', '#5a9a4a'][(x / 12 | 0) % 4]); R(x + 2, yy + 6, 2, 1, ['#e8c020', '#3a6ab8', '#c8302a', '#5a9a4a'][(x / 12 | 0) % 4]); }
        // relógio de parede (os ponteiros andam ao vivo)
        bloco(w / 2 - 210, 20, 18, 18, CREME); K.ell(w / 2 - 201, 29, 7, 7, '#fffaf0'); for (let k = 0; k < 12; k++) P(w / 2 - 201 + Math.round(Math.cos(k / 12 * 6.28) * 6), 29 + Math.round(Math.sin(k / 12 * 6.28) * 6), '#3a3a3a');
      }],
      [.25, 'arquibancada', (w, h, fz) => { // arquibancada de madeira (o povo mexe ao vivo por cima)
        for (let r = 0; r < 5; r++) { const y = 110 + r * 12; bloco(0, y, w, 4, MAD, { tex: .05 }); R(0, y + 4, w, 8, mix(MAD[0], '#000', .3)); for (let x = 10; x < w; x += 60) R(x, y + 4, 3, 8, MAD[0]); }
        R(0, 170, w, 3, MAD[4]); K.ao(0, 170, w, .4, 5); bloco(0, 100, w, 4, ['#6a6a70', '#9a9aa0', '#c8c8d0', '#ffffff', '#2a2a30']); for (let x = 0; x < w; x += 30) R(x, 100, 2, 10, '#6a6a70');
      }],
      [.5, 'estandes', (w, h, fz) => { // estandes dos projetos: mesa com pano, cartaz e o projeto em cima
        K.tabuas(0, 196, w, 24, ['#3a200e', '#5a3418', '#7a4a24', '#a8703a'], 4, 2); K.ao(0, 220, w, .3, 4);
        const CART = ['VULCÃO', 'CATA-VENTO', 'BOBINA TESLA', 'BOMBA A CACAU', 'RÁDIO GALENA', 'TUBOS'];
        for (let i = 0; i < 8; i++) { const x = 20 + i * 96, y = 176, pano = [['#2a4a8a', '#3a6ab8', '#6a9ae0', '#c8dcff', '#0a1a3a'], ['#8a1a14', '#c8302a', '#e8584a', '#ffb0a0', '#3a0a08'], ['#5a6a1a', '#8a9a2a', '#b8c84a', '#e8f0a0', '#2a3008']][i % 3];
          bloco(x, y, 70, 6, MAD); bloco(x + 2, y + 6, 66, 22, pano, { tex: .03 }); for (let k = 4; k < 66; k += 8) R(x + 2 + k, y + 7, 1, 20, pano[0]); K.ao(x - 2, y + 28, 74, .4, 4);
          bloco(x + 12, y - 40, 46, 26, CREME, { tex: .02 }); txt(CART[i % 6], x + 35, y - 36, 1, '#3a2a1a'); for (let k = 0; k < 3; k++) R(x + 16, y - 28 + k * 4, 38 - k * 8, 1, '#8a7a5a');
          if (CART[i % 6] === 'BOMBA A CACAU') { R(x + 16, y - 24, 6, 6, '#6a4a2a'); txt('EDILSON', x + 35, y - 20, 1, '#3a6ab8'); }
          R(x + 14, y - 14, 2, 14, '#3a2a1a'); R(x + 54, y - 14, 2, 14, '#3a2a1a');
          if (fz >= 2 && i % 4 === 2) { K.c.clearRect(x + 12, y - 42, 48, 30); bloco(x + 14, y - 10, 44, 8, CREME); } } // cartaz derrubado
      }],
      [1, 'chao', (w, h, fz) => { K.chaoBase(CH, ['#4a2a14', '#7a4a24', '#a8703a', '#d8a060'], 'tabua', 4); // taco encerado com reflexo
        for (let x = 0; x < w; x += 9) for (let y = CH + 3; y < h; y += 6) if (hsh(x, y) > .55) R(x, y, 4, 1, 'rgba(255,230,180,.12)');
        // mesa do júri na beirada (palco)
        bloco(w / 2 - 260, CH - 26, 90, 8, MAD); bloco(w / 2 - 256, CH - 18, 82, 18, ['#2a2a4a', '#3a3a6a', '#5a5a9a', '#9a9ad0', '#0a0a1a']); txt('JURADOS', w / 2 - 215, CH - 13, 1, '#ffd24a'); K.ao(w / 2 - 262, CH, 94, .4, 4);
        bloco(w / 2 + 190, CH - 30, 54, 30, MAD); txt('PRÊMIO', w / 2 + 217, CH - 24, 1, '#ffd24a'); // pedestal do troféu
      }]
    ],
    entre: {
      arquibancada(t, cam, fz, E) { const o = K.ox(.25, cam); // estudantes: agitam mais a cada fase
        for (let r = 0; r < 5; r++) for (let i = 0; i < 34; i++) { const x = o + 8 + i * 22 + (r % 2) * 11, sem = r * 40 + i; if (x < -6 || x > LW + 6 || hsh(sem, 9) < .22) continue; K.gente(x, 110 + r * 12, t, sem, { agita: fz >= 2 ? (hsh(sem) < .5 ? 1 : 0) : hsh(sem) < .12 ? 1 : 0, sentado: true }); }
        for (let i = 0; i < 5; i++) { const x = o + 70 + i * 150, b = Math.round(Math.sin(t * 3 + i) * 2); R(x, 90 + b, 1, 16, '#3a2a1a'); R(x + 1, 90 + b, 10, 6, ['#c8302a', '#3a6ab8', '#e8c020'][i % 3]); } // bandeirinhas na mão
      },
      estandes(t, cam, fz, E) { const o = K.ox(.5, cam);
        for (let i = 0; i < 8; i++) { const x = o + 20 + i * 96, y = 176, kind = i % 6; if (x < -80 || x > LW + 10) continue;
          if (kind === 0) { R(x + 26, y - 12, 18, 12, '#7a5a3a'); R(x + 30, y - 16, 10, 4, '#8a6a4a'); R(x + 26, y - 12, 18, 1, '#a88a6a'); const er = vez(t + i, 3.4, fz >= 2 ? 2 : .9); if (er) for (let k = 0; k < 6; k++) { const q = ((t * 2 + k / 6) % 1); A_(1 - q, () => R(x + 34 + Math.sin(k * 2) * q * 10, y - 18 - q * 22, 3, 3, fz >= 2 ? '#c86ae8' : '#e8584a')); } if (fz >= 2) R(x + 24, y - 1, 26, 2, '#c86ae8'); }
          if (kind === 1) { R(x + 34, y - 24, 2, 24, '#5a5a5a'); const r = Q(t, 6) % 4; c90(x + 35, y - 25, r); } // cata-vento girando em 90°
          if (kind === 2) { R(x + 30, y - 18, 10, 18, '#b06a2a'); for (let k = 0; k < 18; k += 2) R(x + 30, y - 18 + k, 10, 1, '#d8904a'); ell(x + 35, y - 22, 6, 3, '#c8c8d0'); if (Q(t, 12) % 3 === 0) K.raio(x + 35, y - 24, x + 35 + (hsh(Q(t, 12)) - .5) * 26, y - 36, Q(t, 12), '#bfe8ff'); }
          if (kind === 3) { R(x + 24, y - 14, 10, 14, '#3a6ab8'); R(x + 36, y - 10, 12, 10, '#6a4a2a'); const go = Q(t, 8) % 4; R(x + 34, y - 12 + go, 1, 2, '#8ad8ff'); R(x + 48, y - 6, 1, 6 - go, '#8ad8ff'); }
          if (kind === 4) { R(x + 26, y - 12, 18, 12, '#6a4a2a'); R(x + 28, y - 10, 8, 6, '#2a2a2a'); for (let k = 0; k < 3; k++) if (Q(t, 4) % 3 === k) R(x + 40, y - 30 + k * 6, 4, 1, '#ffffff'); }
          if (kind === 5) for (let k = 0; k < 4; k++) { R(x + 26 + k * 5, y - 14, 3, 14, '#c8e8f0'); R(x + 26 + k * 5, y - 8, 3, 8, ['#5ae85a', '#e8584a', '#5a8ae8', '#e8c020'][k]); if (Q(t + k, 5) % 3 === 0) P(x + 27 + k * 5, y - 10 - Q(t * 2 + k, 6) % 5, '#ffffff'); } }
      }
    },
    vivo(t, cam, fz, E) { const o = K.ox(.1, cam), oc = K.ox(1, cam);
      // ponteiros do relógio (anda de verdade) e luz da tarde pelas janelas
      const cx = o + AW / 2 - 201, a1 = t * .2, a2 = t * .02; lin(cx, 29, cx + Math.cos(a1) * 5, 29 + Math.sin(a1) * 5, '#1a1a1a'); lin(cx, 29, cx + Math.cos(a2) * 3, 29 + Math.sin(a2) * 3, '#c8302a');
      // jurados na mesa: viram a placa de nota
      for (let j = 0; j < 3; j++) { const x = oc + AW / 2 - 246 + j * 26; if (x < -10 || x > LW + 10) continue; K.gente(x, CH - 24, t, 70 + j, { sentado: true, roupa: ['#3a3a3a', '#6a4a2a', '#2a3a5a'][j], cabelo: j === 1 ? '#c8c8c8' : '#1a1a1a' }); const nota = Q(t / 3 + j, 1) % 2; R(x - 3, CH - 44, 8, 7, '#fffaf0'); txt(nota ? '10' : (7 + j) + '', x + 1, CH - 43, 1, '#c8302a'); R(x, CH - 37, 1, 4, '#6a4a2a'); }
      // troféu no pedestal (brilha) e papéis que voam quando o herói passa
      const tx = oc + AW / 2 + 217; bloco(tx - 6, CH - 46, 12, 10, OURO); R(tx - 9, CH - 44, 3, 6, OURO[1]); R(tx + 6, CH - 44, 3, 6, OURO[1]); bloco(tx - 3, CH - 36, 6, 6, OURO); if (Q(t, 6) % 6 === 0) { P(tx - 3, CH - 45, '#ffffff'); P(tx - 4, CH - 46, '#fff0a0'); }
      if (!E.st) E.st = 1; const pap = 6; for (let i = 0; i < pap; i++) { const bx0 = 60 + i * 70 - cam, vento = E.perto(bx0 + cam, 40) ? 1 : 0; const lev = (Math.sin(t * 2 + i) * .5 + .5) * vento * 14; R(bx0, CH - 3 - lev, 5, 3, '#fffaf0'); R(bx0, CH - 3 - lev, 5, 1, '#c8c8c0'); P(bx0 + 1, CH - 2 - lev, '#8a8a9a'); }
    },
    frente(t, cam, fz, E) { const o = Math.round(-cam * 1.25);
      for (let i = 0; i < 6; i++) { const x = ((o + i * 140) % 840 + 840) % 840 - 120; // cadeiras dobráveis e o tripé da TV
        if (i % 3 === 0) { R(x, LH - 26, 24, 4, '#2a2a30'); R(x + 2, LH - 22, 2, 22, '#1a1a20'); R(x + 20, LH - 22, 2, 22, '#1a1a20'); R(x + 2, LH - 44, 20, 18, '#3a3a44'); R(x + 2, LH - 44, 20, 2, '#5a5a66'); }
        else if (i % 3 === 1) { lin(x + 12, LH - 50, x, LH, '#1a1a1a', 2); lin(x + 12, LH - 50, x + 24, LH, '#1a1a1a', 2); bloco(x, LH - 64, 26, 16, ['#2a2a30', '#3a3a44', '#5a5a66', '#8a8a96', '#0a0a0e']); R(x + 26, LH - 60, 6, 8, '#1a1a1a'); if (Q(t, 2) % 2) R(x + 3, LH - 62, 2, 2, '#ff3a2a'); txt('TV', x + 13, LH - 58, 1, '#e8c020'); }
        else { R(x, LH - 8, 60, 2, '#1a1a1a'); } }
    },
    luzes(t, cam, fz, E) { const o = K.ox(.1, cam), s = E.s, inc = s.sunT != null ? (s.sunT - .5) * -1.2 : 0;
      for (let i = 0; i < 9; i++) { const x = o + 18 + i * 84 + 27; if (x < -80 || x > LW + 80 || (fz >= 3 && i % 3 === 1)) continue; K.feixe(x, 20, 48, 70, 196, '#fff0c0', .09 * (1 - s.night), t, inc); }
      for (let i = 0; i < 6; i++) { const x = K.ox(.25, cam) + 60 + i * 130, fal = i === 2 || fz >= 3 ? K.neonFalha(t, i, fz >= 3 ? .3 : .12) : 1; R(x - 14, 18, 28, 2, '#ffffff'); A_(.18 * fal, () => { R(x - 18, 20, 36, 3, '#e8fff8'); K.halo(x, 30, 36, '#c8fff0', .2 * fal, .5); }); }
      const tx = K.ox(1, cam) + AW / 2 + 217; K.halo(tx, CH - 42, 16, '#ffd24a', .25);
    },
    particula(t, fz, E) { for (let i = 0; i < (E.lite ? 8 : 18); i++) { const x = (hsh(i, 1) * 520 + t * 8 * (1 + hsh(i))) % 500 - 10, y = (hsh(i, 2) * 200 + t * 10) % 220; A_(.5, () => R(x, y, 2, 1, ['#ffd24a', '#c8302a', '#3a6ab8', '#fff6d8'][i % 4])); } } // confete da feira
  });
  function c90(x, y, r) { const L = 8, cores = ['#c8302a', '#e8c020', '#3a6ab8', '#5a9a4a']; for (let k = 0; k < 4; k++) { const a = (k + r) % 4; const dx = [1, 0, -1, 0][a], dy = [0, 1, 0, -1][a]; R(x + (dx < 0 ? -L : 0) * Math.abs(dx), y + (dy < 0 ? -L : 0) * Math.abs(dy), dx ? L : 3, dy ? L : 3, cores[k]); } P(x, y, '#ffffff'); }

  // ---- golpes do Dourado-1 (objeto: rebite, válvula, bobina, engrenagem, projetos da feira)
  const rebite = () => { R(-4, -4, 8, 8, OURO[4]); R(-3, -3, 6, 6, OURO[1]); R(-3, -3, 5, 2, OURO[2]); P(-2, -2, OURO[3]); R(4, -1, 4, 3, OURO[4]); R(4, -1, 3, 2, OURO[0]); };
  const engr = (r = 6) => { ell(0, 0, r + 1, r + 1, OURO[4]); ell(0, 0, r, r, OURO[1]); for (let k = 0; k < 4; k++) { R(-1 + [r, 0, -r - 1, 0][k], -1 + [0, r, 0, -r - 1][k], 3, 3, OURO[1]); } ell(-1, -1, r * .6, r * .6, OURO[2]); R(-1, -1, 3, 3, OURO[4]); P(-2, -3, OURO[3]); };
  const T_OURO = K.TEMA.ouro;
  K.golpes('dourado1', [
    RC.tiro({ id: 'rebites', nome: 'Rebites dourados', aviso: 'REBITES! DESVIE DO LEQUE', cor: '#ffd24a', n: (fz) => 3 + fz, leque: .7, v: 200, r: 4, tema: T_OURO, obj: rebite, rastro: '#c88e2a',
      sinal: (E, p) => E.frente(() => { for (let k = 0; k < 3; k++) if (Q(E.t, 12) % 3 === k) R(p.x - 2 + k * 3, p.y - 8, 2, 2, '#fff0a0'); }) }),
    RC.onda({ id: 'vapor', nome: 'Vapor da válvula', aviso: 'VAPOR NO CHÃO! PULE', cor: '#fff6d8', v: 210, alt: 22, tema: { ...K.TEMA.metal, cor: '#e8e0d0', clara: '#ffffff' },
      crista: (x, d, ch, t) => { for (let k = 0; k < 4; k++) { const r = 6 + (k % 2) * 3, yy = ch - 6 - k * 5; ell(x - d * k * 3, yy, r + 1, r * .8 + 1, '#a8a090'); ell(x - d * k * 3, yy, r, r * .8, '#e8e0d0'); ell(x - d * k * 3 - 2, yy - 2, r * .5, r * .4, '#ffffff'); } },
      sinal: (E) => E.frente(() => { const b = E.boss; for (let k = 0; k < 3; k++) { const q = (E.t * 3 + k / 3) % 1; A_(1 - q, () => ell(b.x + Math.sin(k * 2) * 3, b.y - b.alto - 4 - q * 14, 2 + q * 3, 2 + q * 2, '#ffffff')); } }) }),
    RC.coluna({ id: 'tesla', nome: 'Bobinas de Tesla', aviso: 'BOBINAS! SAIA DA LUZ AZUL', cor: '#8ad8ff', w: 26, alt: 170, tema: K.TEMA.raio, gap: 120,
      sinal: (E, x) => { const sobe = Math.round(E.k * 14); bloco(x - 5, CH - sobe, 10, sobe, ['#6a3a14', '#b06a2a', '#d8904a', '#ffc080', '#2a1408']); for (let k = 0; k < sobe; k += 2) R(x - 5, CH - sobe + k, 10, 1, '#d8904a'); if (sobe > 8 && Q(E.t, 12) % 2) K.faisca(x, CH - sobe - 2, E.t, x); },
      desenho: (x, w, h, t, k) => { bloco(x - 6, CH - 16, 12, 16, ['#6a3a14', '#b06a2a', '#d8904a', '#ffc080', '#2a1408']); ell(x, CH - 18, 8, 3, '#c8c8d0');
        for (let i = 0; i < 3; i++) K.raio(x + (i - 1) * 6, CH - 18, x + (hsh(i, Q(t, 14)) - .5) * w, CH - h, Q(t, 14) * 3 + i, i === 1 ? '#ffffff' : '#8ad8ff', i === 1 ? 2 : 1, w * .8);
        SOMA(() => A_(.25, () => R(x - w / 2, CH - h, w, h, '#5ac8ff'))); } }),
    RC.investida({ id: 'investida', nome: 'Corrida do campeão', aviso: 'INVESTIDA! PULE POR CIMA', cor: '#ffd24a', tema: T_OURO, larg: 20,
      rastro: (E, b) => { for (let i = 0; i < 4; i++) A_(.6, () => R(b.x - (E.k < .55 ? -1 : 1) * (10 + i * 10), CH - 2 - hsh(i, Q(E.t, 12)) * 4, 3, 2, i % 2 ? '#ffd24a' : '#fff0a0')); } }),
    RC.salto({ id: 'salto', nome: 'Pulo da nota dez', aviso: 'VAI PULAR EM CIMA! SAIA DA SOMBRA', cor: '#ffd24a', tema: T_OURO,
      crista: (x, d, ch, t) => { K.c.save(); K.c.translate(Math.round(x), ch - 7); K.c.rotate(RC.giro(t, 12)); engr(6); K.c.restore(); } }),
    RC.queda({ id: 'projetos', nome: 'Os projetos da feira', aviso: 'PROJETOS CAINDO! OLHE A SOMBRA', cor: '#ffd24a', n: (fz) => 4 + fz, gap: 64, w: 20, tema: T_OURO,
      sinal: (E, x, i) => { if (Q(E.t, 12) % 2) R(x - 1, 2, 3, 4 + E.k * 6, '#fff0a0'); },
      obj: (e, t, i) => { const k = i % 4; if (k === 0) { R(-6, -4, 12, 9, '#4a3a2a'); R(-5, -3, 10, 7, '#7a5a3a'); R(-3, -6, 6, 3, '#8a6a4a'); R(-1, -7, 2, 2, '#e8584a'); }
        else if (k === 1) { ell(0, -1, 5, 5, '#3a3a3a'); ell(0, -1, 4, 4, '#fff8c0'); R(-2, 3, 4, 4, '#8a8a96'); P(-2, -3, '#ffffff'); }
        else if (k === 2) engr(6); else { bloco(-4, -6, 8, 7, OURO); R(-6, -4, 2, 4, OURO[1]); R(4, -4, 2, 4, OURO[1]); bloco(-2, 1, 4, 4, OURO); } } })
  ]);
  K.inimigo('dourado1', { nome: 'DOURADO-1 · O ROBÔ DO COLEGA RICO', arena: 'feira', tipo: 'chefe', nivel: 7, cor: '#ffd24a', tema: T_OURO, facul: true,
    desenho: (ctx, x, y, o) => window.OrigensC1?.desenharChefe?.(ctx, x, y, { ...o, scale: 1 }), alto: 150, largura: 50, ponta: [46, 96], casa: 340,
    habilidades: ['REBITES E CORRIDA', 'VAPOR E BOBINAS', 'A FEIRA INTEIRA'] });

  /* ==========================================================================================
     BOMBEIRO R-1 · Tecelagem Santa Rita, Itabuna · noite, incêndio (aqui a silhueta preta na frente é permitida: é fogo)
     ========================================================================================== */
  const TIJ = ['#3a120a', '#6a2414', '#8a3a1e', '#c86a3a', '#1a0604'];
  const OLEO = ['#120c06', '#2a2018', '#4a3a2a', '#8a7a5a', '#050302'];
  const VERM = ['#741c18', '#b4302a', '#de583c', '#ff9a6a', '#2a0a08'];
  const PANOS = ['#e8e0cc', '#c83a2a', '#3a6ab8', '#e8c020', '#8a4ab8', '#5a9a4a'];
  const arcos = (w) => { const L = []; for (let i = 0; i < 6; i++) L.push(30 + i * 128); return L; };
  K.arena('tecelagem', { id: 'tecelagem', nome: 'TECELAGEM SANTA RITA · ITABUNA', hora: 20.6, fora: false, cor: '#ff6a3a', holofote: .5,
    amb: (s, fz) => [.86, .66 - fz * .03, .56 - fz * .04],
    shader: { calorFixo: .7, fx: { bloom: .42, split: .45, sombra: [.86, .86, 1.2], luz: [1.14, .94, 1.02], grao: .018, ca: .1 } },
    ceu(s, t, fz, E) { K.ceu(s, t, { nuvens: false }); const o = K.ox(.05, E.cam); // cidade de fora com o céu alaranjado do fogo
      for (let i = 0; i < 6; i++) A_(.12, () => R(0, 40 + i * 14, LW, 14, '#ff6a2a'));
      for (let i = 0; i < 26; i++) { const x = o + i * 32, h = 30 + hsh(i, 2) * 40; R(x, 150 - h, 28, h, '#140a10'); for (let k = 0; k < 6; k++) if (hsh(i, k) > .6) R(x + 4 + (k % 3) * 8, 150 - h + 6 + (k >> 1) * 9, 3, 4, Math.sin(t * 3 + k + i) > .7 ? '#ff9a4a' : '#ffd27a'); }
      for (const x of arcos()) { const xx = K.ox(.12, E.cam) + x + 50; K.chama(xx, 150, 110, 70 + 12 * Math.sin(t * 2 + x), t, x, ['#4a0a04', '#a8240e', '#e85a1a', '#ffb040', '#fff0c0']); }
      if (Q(t, 4) % 2) A_(.18, () => R(0, 0, LW, 140, Q(t, 2) % 2 ? '#ff2a1a' : '#2a6aff')); }, // sirene lá fora
    camadas: [
      [.12, 'parede', (w, h, fz) => { K.tijolos(0, 0, w, 196, TIJ, 14, 6, 5);
        for (const x of arcos()) { const jw = 100; bloco(x - 4, 50, jw + 8, 104, ['#5a4a3a', '#8a7a62', '#b8a888', '#e8dcc0', '#2a2014'], { tex: .03 }); K.c.clearRect(x, 54, jw, 100);
          for (let j = 0; j < 8; j++) { const ww = jw - Math.round(Math.sqrt(64 - (8 - j) ** 2) * 0) ; } for (let j = 0; j < 10; j++) { const k = 1 - j / 10, hw = Math.round(jw / 2 * Math.sqrt(1 - k * k)); R(x, 54 + j * 2, jw / 2 - hw, 2, TIJ[1]); R(x + jw / 2 + hw, 54 + j * 2, jw / 2 - hw, 2, TIJ[1]); }
          for (let k = 1; k < 4; k++) R(x + k * 25, 64, 2, 90, '#2a2014'); R(x, 104, jw, 2, '#2a2014');
          if (fz >= 2) { for (let k = 0; k < 10; k++) lin(x + 30, 80, x + 30 + Math.cos(k) * 20, 80 + Math.sin(k) * 14, 'rgba(255,220,180,.7)'); } }
        bloco(w / 2 - 150, 10, 300, 18, ['#3a2a1a', '#5a4a3a', '#8a7a62', '#c8b898', '#140a04']); txt('TECELAGEM SANTA RITA · DESDE 1951', w / 2, 16, 1, '#e8c89a', 'c', '#1a0a04');
        for (let x = 0; x < w; x += 160) { R(x, 36, 160, 6, '#3a2010'); lin(x, 42, x + 80, 30, '#3a2010', 3); lin(x + 80, 30, x + 160, 42, '#3a2010', 3); } // treliça
        if (fz >= 3) { lin(w / 2 - 40, 36, w / 2 + 20, 120, '#1a0a04', 5); lin(w / 2 - 38, 36, w / 2 + 22, 120, '#5a3018', 2); }
        K.tabuas(0, 176, w, 20, ['#2a1408', '#4a2a14', '#6a4220', '#8a6030'], 4, 3); }],
      [.4, 'teares', (w, h, fz) => { for (let i = 0; i < 6; i++) { const x = 20 + i * 128, y = 196; // teares de ferro fundido
          bloco(x, y - 64, 104, 60, ['#24242a', '#3a3a42', '#5a5a66', '#8a8a96', '#0a0a0e'], { riv: true }); R(x + 6, y - 56, 92, 24, '#18181c');
          bloco(x + 10, y - 30, 84, 12, [PANOS[i % 6], PANOS[i % 6], mix(PANOS[i % 6], '#fff', .3), '#fff', '#1a1a1a'], { tex: .02 }); for (let k = 0; k < 84; k += 6) R(x + 10 + k, y - 30, 2, 12, 'rgba(255,255,255,.12)');
          K.ell(x + 16, y - 10, 7, 7, '#1a1a1e'); K.anel(x + 16, y - 10, 7, 7, 1, '#5a5a66'); K.ell(x + 88, y - 10, 7, 7, '#1a1a1e'); K.anel(x + 88, y - 10, 7, 7, 1, '#5a5a66');
          R(x + 4, y - 4, 8, 4, '#0a0a0e'); R(x + 92, y - 4, 8, 4, '#0a0a0e'); K.ao(x, y, 104, .5, 5); } K.tabuas(0, 196, w, 24, ['#2a1408', '#3a200e', '#5a3418', '#7a4a24'], 4, 7); }],
      [1, 'chao', (w, h, fz) => { K.chaoBase(CH, ['#2a1408', '#4a2a14', '#6a4220', '#8a6030'], 'tabua', 9);
        for (let i = 0; i < 9; i++) { const x = 30 + i * 84, pw = 30 + hsh(i) * 30; K.ell(x, CH + 14 + (i % 3) * 10, pw / 2, 3, OLEO[1]); K.ell(x - 4, CH + 13 + (i % 3) * 10, pw / 4, 1, OLEO[3]); }
        for (const x of [60, w - 90]) { bloco(x, CH - 40, 20, 40, VERM, { riv: true }); bloco(x - 3, CH - 28, 26, 8, VERM); bloco(x + 4, CH - 48, 12, 9, ['#a2760f', '#dca418', '#f6cc3c', '#fff4a0', '#1c1408']); K.ao(x - 4, CH, 28, .5, 4); txt('R-1', x + 10, CH - 20, 1, '#fff6d8'); } }]
    ],
    entre: {
      parede(t, cam, fz, E) { const o = K.ox(.12, cam); // costureiras saindo pela janela de trás (a gangue da Paulinha ajudando)
        for (let i = 0; i < 3; i++) { const x = o + arcos()[1 + i * 2] + ((t * 30 + i * 40) % 100), y = 152; if (fz >= 3 && i === 2) continue; K.gente(x, y, t * 2, 500 + i, { roupa: i === 1 ? '#ff4aa0' : '#e8e0cc', agita: 1 }); } },
      teares(t, cam, fz, E) { const o = K.ox(.4, cam);
        for (let i = 0; i < 6; i++) { const x = o + 20 + i * 128, y = 196; if (x < -110 || x > LW + 10) continue;
          for (let k = 0; k < 22; k++) R(x + 8 + k * 4 + (Q(t, 8) + k) % 2, y - 54, 1, 20, PANOS[k % 4]); // fios correndo
          const lan = Q(t, 6) % 8; R(x + 10 + lan * 10, y - 36, 8, 3, '#c8902a'); // lançadeira
          const quei = i % 3 === 0 || (fz >= 2 && i % 2 === 0) || fz >= 3; if (quei) { K.chama(x + 52, y - 62, 80, 40 + 10 * Math.sin(t * 3 + i), t, i * 5); K.fumaca(x + 52, y - 90, t, 4, '#2a1a18', 60, i); } } },
    },
    vivo(t, cam, fz, E) { const o = K.ox(.7, cam);
      for (let i = 0; i < 9; i++) { const x = o + i * 90, perto = E.perto(x + cam + 15, 50), bal = Math.round(Math.sin(t * (perto ? 7 : 1.6) + i) * (perto ? 5 : 2)), hh = 40 - (i % 3) * 8, cor = PANOS[i % 6]; // panos no varal do teto
        R(x - 20, 60, 110, 1, '#1a0e08'); R(x + bal, 61, 26, hh, mix(cor, '#000', .5)); R(x + 1 + bal, 61, 24, hh - 1, cor); for (let k = 0; k < 24; k += 4) R(x + 1 + bal + k, 61, 1, hh - 1, 'rgba(0,0,0,.15)'); R(x + bal, 60 + hh, 26, 1, mix(cor, '#000', .4));
        if (i % 4 === 1 || fz >= 3 && i % 2) K.chama(x + 13 + bal, 62 + hh, 22, 20, t, i); }
      const oc = K.ox(1, cam); for (let i = 0; i < 9; i++) { const x = oc + 30 + i * 84; if (x < -40 || x > LW + 40) continue; const fl = (Math.sin(t * 9 + i) * .5 + .5); A_(.25 + fl * .2, () => K.ell(x, CH + 14 + (i % 3) * 10, 8, 1, '#ff8a2a')); } // poças de óleo refletindo
      for (let i = 0; i < (E.lite ? 10 : 22); i++) { const k = (t * .06 + hsh(i, 9)) % 1; A_(.6, () => R((hsh(i) * 520 - cam * 1.1 + Math.sin(t + i) * 10) % 500, k * CH, 2, 2, '#6a6058')); } // cinza caindo
      if (Q(t, 3) % 5 === 0) for (let i = 0; i < 3; i++) P(40 + i * 160 - cam, 70 + Q(t, 10) % 40, '#8ad8ff'); // pingo do sprinkler
    },
    frente(t, cam, fz, E) { const o = Math.round(-cam * 1.25); // silhuetas pretas de viga e tear tombado com fogo (só aqui, porque é fogo)
      for (let i = 0; i < 5; i++) { const x = ((o + i * 210) % 1050 + 1050) % 1050 - 160; R(x, LH - 16, 90, 16, '#0a0402'); R(x + 10, LH - 24, 30, 8, '#0a0402'); lin(x + 50, LH - 16, x + 80, LH - 34, '#0a0402', 4); K.chama(x + 45, LH - 12, 70, 18 + 6 * Math.sin(t * 4 + i), t, i * 3); }
      K.R(0, LH - 6, LW, 6, '#0a0402'); for (let i = 0; i < (E.lite ? 20 : 46); i++) { const q = (t * .3 + hsh(i, 4)) % 1; A_(1 - q, () => R((hsh(i) * 500 + Math.sin(t * 2 + i) * 14) % 490, LH - q * 240, 2, 2, ['#ffd84a', '#ff8a1a', '#ff5a1a', '#ffffff'][i % 4])); } // brasas
      if (fz >= 3) A_(.05 + .04 * Math.sin(t * 9), () => R(0, 0, LW, LH, '#ff3a1a')); },
    luzes(t, cam, fz, E) { const o = K.ox(.12, cam), fl = .8 + Math.sin(t * 13) * .1 + Math.sin(t * 7.3) * .1;
      for (const x of arcos()) K.halo(o + x + 50, 120, 70, '#ff7a2a', .35 * fl, .8);
      const ot = K.ox(.4, cam); for (let i = 0; i < 6; i++) if (i % 3 === 0 || fz >= 2 && i % 2 === 0 || fz >= 3) K.halo(ot + 72 + i * 128, 150, 60, '#ff8a2a', .3 * fl, .7);
      K.halo(240, CH + 4, 200, '#ff6a1a', .2 * fl, .15); },
    particula(t, fz, E) { for (let i = 0; i < (E.lite ? 8 : 20); i++) { const q = (t * .25 + hsh(i, 3)) % 1; A_(1 - q, () => R((hsh(i) * 480 + Math.sin(t + i * 2) * 20) % 480, CH - q * 200, 1, 2, i % 3 ? '#ffb040' : '#ffffff')); } }
  });
  const T_OLEO = K.TEMA.oleo, T_FOGO = K.TEMA.fogo;
  const bolha = (e, t) => { const r = 5 + (Q(t, 8) % 2); K.ell(0, 0, r + 1, r + 1, OLEO[4]); K.ell(0, 0, r, r, OLEO[2]); K.ell(-1, -1, r - 2, r - 2, OLEO[1]); K.anel(0, 0, r, r, 1, '#6a5a4a'); R(-r + 2, -r + 2, 2, 2, '#ffb070'); P(-r + 2, -r + 2, '#ffffff'); P(r - 2, 1, '#ff8a2a'); };
  K.golpes('bombeiro', [
    RC.feixe({ id: 'mangueira', nome: 'Mangueira de óleo', aviso: 'JATO DE ÓLEO RENTE AO CHÃO! PULE', cor: '#ff8a2a', larg: 8, y: () => CH - 7, pal: [OLEO[4], '#3a2a1a', '#a8783a', '#ffd08a'], tema: T_OLEO,
      sinal: (E, p) => E.frente(() => { for (let k = 0; k < 3; k++) { const q = (E.t * 2 + k / 3) % 1; P(p.x + (hsh(k) - .5) * 4, p.y + q * 10, OLEO[2]); } bloco(p.x - 4, p.y - 3, 8, 6, VERM); }),
      extra: (E, p, d, w) => { for (let i = 0; i < 4; i++) { const x = p.x + d * (40 + i * 70 + Q(E.t, 12) * 3 % 30); K.chama(x, CH - 2, 14, 10 + hsh(i, Q(E.t, 8)) * 8, E.t, i); } } }),
    RC.tiro({ id: 'bolhas', nome: 'Bolhas de óleo', aviso: 'BOLHAS DE ÓLEO! VIRAM FOGO NO CHÃO', cor: '#ff8a2a', n: (fz) => 2 + fz, leque: 1, v: 150, g: 170, arco: true, r: 6, tema: T_FOGO, obj: bolha, semGiro: true, alvo: (E) => ({ x: E.hx, y: E.hy - 60 }), rastro: OLEO[2] }),
    RC.investida({ id: 'investida', nome: 'Investida do caminhão', aviso: 'INVESTIDA! USE O TURBO OU PULE', cor: '#ff3a2a', tema: T_FOGO, larg: 22,
      sinal: (E) => E.frente(() => { const b = E.boss; R(b.x - 4, b.y - b.alto - 6, 8, 4, Q(E.t, 6) % 2 ? '#ff2a1a' : '#2a6aff'); }),
      rastro: (E, b) => { const f = Q(E.t, 6) % 2; SOMA(() => A_(.3, () => K.ell(b.x, b.y - b.alto + 4, 18, 10, f ? '#ff2a1a' : '#2a6aff'))); for (let i = 0; i < 3; i++) K.chama(b.x + (E.k < .55 ? 1 : -1) * (14 + i * 14), CH, 10, 10 + i * 3, E.t, i); } }),
    RC.salto({ id: 'salto', nome: 'Pulo do hidrante', aviso: 'VAI CAIR EM CIMA! SAIA DA SOMBRA', cor: '#ff6a3a', tema: T_OLEO,
      crista: (x, d, ch, t) => { for (let k = 0; k < 3; k++) { R(x - d * k * 5 - 2, ch - 14 + k * 3, 4, 14 - k * 3, OLEO[2]); P(x - d * k * 5 - 1, ch - 15 + k * 3, '#ffb070'); } K.chama(x - d * 6, ch, 12, 10, t, Math.round(x)); } }),
    RC.coluna({ id: 'escada', nome: 'Escada Magirus', aviso: 'ESCADA DESCENDO! SAIA DO ALVO', cor: '#ff6a3a', w: 24, alt: 220, sobe: .08, tema: K.TEMA.metal, gap: 150,
      sinal: (E, x) => { if (Q(E.t, 12) % 2) { R(x - 10, 0, 20, 6, '#e8c020'); R(x - 10, 6, 20, 2, '#1a1a1a'); } },
      desenho: (x, w, h, t) => { const top = CH - h, xx = x - 10; R(xx - 1, top, 22, h, '#1a1a20'); R(xx, top, 3, h, '#c8c8d0'); R(xx + 17, top, 3, h, '#c8c8d0'); R(xx, top, 1, h, '#ffffff'); for (let y = top + 4; y < CH; y += 8) { R(xx + 3, y, 14, 2, '#9a9aa8'); R(xx + 3, y, 14, 1, '#e8e8f0'); } bloco(xx - 6, CH - 8, 32, 8, VERM); } }),
    RC.queda({ id: 'machados', nome: 'Machados e telhas', aviso: 'MACHADOS CAINDO DO TETO!', cor: '#ff8a2a', n: (fz) => 4 + fz, gap: 60, w: 20, tema: K.TEMA.madeira, giro: 10,
      sinal: (E, x) => { if (Q(E.t, 8) % 2) for (let k = 0; k < 3; k++) P(x - 4 + k * 4, 2 + Q(E.t, 12) % 4, '#ffb040'); },
      obj: (e, t, i) => { if (i % 2) { R(-1, -10, 3, 18, '#1a0e06'); R(0, -9, 1, 16, '#8a5a2a'); R(-8, -10, 9, 8, '#1a0e06'); R(-7, -9, 7, 6, VERM[1]); R(-7, -9, 2, 6, '#e8e8f0'); } else { R(-9, -4, 18, 8, '#3a120a'); R(-8, -3, 16, 6, '#a8482a'); R(-8, -3, 16, 1, '#d8784a'); for (let k = -6; k < 8; k += 5) R(k, -3, 1, 6, '#6a2a1a'); K.chama(0, -3, 10, 8, t, i); } } }),
    RC.onda({ id: 'incendio', nome: 'Incêndio geral', aviso: 'INCÊNDIO GERAL! PULE AS DUAS ONDAS', cor: '#ff5a1a', duplo: true, v: 200, alt: 40, tema: T_FOGO,
      crista: (x, d, ch, t) => { K.chama(x, ch, 26, 50, t, Math.round(x / 7)); SOMA(() => A_(.25, () => K.ell(x, ch - 20, 14, 22, '#ff8a2a'))); } })
  ]);
  K.inimigo('bombeiro', { nome: 'BOMBEIRO R-1 · O ROBÔ QUE APAGAVA FOGO', arena: 'tecelagem', tipo: 'chefe', nivel: 7, cor: '#ff6a3a', tema: T_FOGO,
    desenho: art('o_b_bombeiro', 1.4), alto: 162, largura: 44, ponta: [48, 92], casa: 340, habilidades: ['ÓLEO E INVESTIDA', 'ESCADA E MACHADOS', 'INCÊNDIO GERAL'] });

  /* ==========================================================================================
     SUCATÃO · Ferro-Velho do Zé Sucata · fim de tarde (ar livre, calor)
     ========================================================================================== */
  const FERR = ['#3a1a0a', '#7a3a1a', '#b0622a', '#e09a50', '#1a0a04'];
  const CARROS = [['#5a1a14', '#a8302a', '#d8584a', '#ffa090'], ['#1a3a5a', '#2a5a9a', '#4a8ad0', '#a0d0ff'], ['#5a5a14', '#a8a02a', '#d8d04a', '#fff0a0'], ['#1a4a2a', '#2a7a3a', '#4aa85a', '#a0e8a8'], ['#4a4a50', '#8a8a96', '#b8b8c4', '#e8e8f0'], ['#4a2a5a', '#7a4a9a', '#a87ad0', '#e0c0ff']];
  function carro(x, y, p, sem, ferrugem = .3) { const w = 56; bloco(x, y - 12, w, 12, [p[0], p[1], p[2], p[3], '#140a06'], { tex: .03 }); bloco(x + 12, y - 22, 30, 11, [p[0], p[1], p[2], p[3], '#140a06'], { tex: .02 }); R(x + 15, y - 20, 11, 7, '#2a3a4a'); R(x + 28, y - 20, 11, 7, '#2a3a4a'); P(x + 16, y - 19, '#8ab0c8');
    K.ell(x + 12, y, 5, 5, '#141414'); K.ell(x + 12, y, 2, 2, '#8a8a8a'); K.ell(x + 44, y, 5, 5, '#141414'); K.ell(x + 44, y, 2, 2, '#8a8a8a'); R(x, y - 8, 4, 2, '#fff0a0'); R(x + w - 3, y - 8, 3, 2, '#c8302a');
    K.ruido(x, y - 22, w, 22, [FERR[1], FERR[2]], ferrugem * .3, sem); K.dither(x, y - 6, w, 5, FERR[1], ferrugem * .8); }
  K.arena('ferrovelho', { id: 'ferrovelho', nome: 'FERRO-VELHO DO ZÉ SUCATA', hora: 16.4, fora: true, cor: '#e8a050',
    shader: { calor: 1.3, fx: { bloom: .14, split: .3, sombra: [.92, .9, 1.1], luz: [1.12, 1.0, .82], grao: .012 } },
    camadas: [
      [.04, 'serra', (w, h, fz, s) => { for (let x = 0; x < w; x += 2) { const y = 118 + Math.sin(x * .013) * 14 + Math.sin(x * .041) * 6; R(x, y, 2, 200 - y, '#7a8aa0'); } K.dither(0, 112, w, 40, '#b8c4d0', .25, 2);
        for (let i = 0; i < 30; i++) { const x = 40 + i * 24 + hsh(i) * 8, hh = 6 + hsh(i, 2) * 14; R(x, 140 - hh, 10, hh, '#8a96aa'); R(x, 140 - hh, 10, 1, '#a8b4c4'); } R(w * .7, 104, 4, 36, '#8a96aa'); R(w * .7 - 4, 112, 12, 2, '#8a96aa'); R(w * .7 + 1, 100, 2, 4, '#8a96aa'); }],
      [.12, 'morros', (w, h, fz) => { for (let x = 0; x < w; x += 2) { const y = 140 + Math.sin(x * .02 + 1) * 10 + Math.sin(x * .07) * 3; R(x, y, 2, 200 - y, '#5a6a4a'); R(x, y, 2, 1, '#7a8a5a'); }
        for (let i = 0; i < 40; i++) { const x = hsh(i, 3) * w, y = 150 + hsh(i, 4) * 20; K.ell(x, y, 5, 4, '#4a5a3a'); K.ell(x - 1, y - 1, 3, 2, '#6a7a4a'); }
        for (let i = 0; i < 9; i++) { const x = 30 + i * 84, y = 152 + (i % 3) * 4; bloco(x, y - 10, 16, 10, ['#a88a6a', '#c8a888', '#e8d0b0', '#fff0e0', '#3a2a1a'], { tex: .02 }); R(x - 2, y - 13, 20, 3, '#a8482a'); R(x + 5, y - 6, 4, 6, '#3a2a1a'); } }],
      [.3, 'pilhas', (w, h, fz) => { // pilhas de carros e o guindaste do ímã
        for (let i = 0; i < 7; i++) { const x = 10 + i * 110, base = 156; const n = fz >= 2 && i % 3 === 1 ? 2 : 3 + (i % 2); for (let k = 0; k < n; k++) carro(x + (k % 2) * 6, base - k * 22, CARROS[(i + k) % 6], i * 9 + k, .3 + k * .1); K.ao(x - 2, base + 6, 64, .45, 5); }
        for (let i = 0; i < 7; i++) { const x = 64 + i * 110; for (let k = 0; k < 3; k++) carro(x + k * 3, 166 - k * 14, CARROS[(i + k + 3) % 6], i * 5 + k + 40, .5); }
        const gx = w / 2 + 60; for (let y = 40; y < 196; y += 8) { lin(gx, y, gx + 12, y + 8, '#c89a2a', 1); lin(gx + 12, y, gx, y + 8, '#c89a2a', 1); } R(gx - 1, 40, 2, 156, '#e8b030'); R(gx + 11, 40, 2, 156, '#a8781a'); bloco(gx - 60, 34, 140, 8, ['#a8781a', '#e8b030', '#ffd060', '#fff0a0', '#3a2a08']); bloco(gx - 10, 24, 30, 12, ['#a8781a', '#e8b030', '#ffd060', '#fff0a0', '#3a2a08']); R(gx - 4, 28, 8, 5, '#2a3a4a');
        if (fz >= 3) { K.c.clearRect(gx - 60, 34, 40, 8); lin(gx - 20, 42, gx - 50, 80, '#a8781a', 3); } }],
      [.6, 'cerca', (w, h, fz) => { for (let x = 0; x < w; x += 32) { K.chapa(x, 150, 31, 50, [['#5a5a60', '#8a8a92', '#b8b8c0', '#e8e8f0', '#1a1a20'], FERR, ['#4a5a3a', '#6a7a4a', '#9aaa6a', '#d0e0a0', '#1a2010']][Math.floor(hsh(x, 1) * 3)], { ondas: true }); K.dither(x, 186, 31, 14, FERR[1], .5); }
        bloco(w / 2 - 74, 128, 148, 20, ['#8a1a14', '#e8e0cc', '#fff6e0', '#ffffff', '#3a0a08'], { tex: .04 }); txt('COMPRO FERRO · ZÉ SUCATA', w / 2, 135, 1, '#a8201a'); R(w / 2 - 60, 148, 3, 10, '#3a2a1a'); R(w / 2 + 58, 148, 3, 10, '#3a2a1a');
        for (let i = 0; i < 6; i++) { const x = 40 + i * 130; for (let k = 0; k < 4; k++) { K.ell(x, 196 - k * 7, 12, 4, '#141414'); K.anel(x, 196 - k * 7, 12, 4, 1, '#3a3a3a'); K.ell(x, 196 - k * 7, 5, 1.5, '#0a0a0a'); } } // pilha de pneus
        bloco(w / 2 + 170, 174, 22, 26, ['#a8a8b0', '#d8d8e0', '#f0f0f8', '#ffffff', '#2a2a30']); K.ell(w / 2 + 181, 186, 7, 7, '#3a4a5a'); K.ell(w / 2 + 181, 186, 5, 5, '#5a7a9a'); // máquina de lavar
        K.tabuas(0, 200, w, 20, ['#4a3a24', '#6a5434', '#8a7048', '#b0946a'], 3, 6); }],
      [1, 'chao', (w, h, fz) => { K.chaoBase(CH, ['#3a2a18', '#6a5034', '#8a6a48', '#b08a60'], 'terra', 11);
        for (let i = 0; i < 7; i++) { const x = hsh(i, 5) * w, y = CH + 6 + hsh(i, 6) * 40; K.ell(x, y, 8 + hsh(i) * 8, 1.5, '#2a1c10'); P(x - 3, y - 1, '#8a7a9a'); } // manchas de óleo
        for (let i = 0; i < 30; i++) { const x = hsh(i, 8) * w, y = CH + 3 + hsh(i, 9) * 44; R(x, y, 3 + (i % 3), 2, ['#8a8a92', '#b0622a', '#4a4a50'][i % 3]); P(x, y, '#e8e8f0'); } }]
    ],
    entre: {
      serra(t, cam, fz, E) { K.nevoa(140, 30, E.s.night > .5 ? '#2a3050' : '#f0d0a0', .35); },
      morros(t, cam, fz, E) { K.nevoa(170, 20, E.s.night > .5 ? '#2a3050' : '#e8c898', .22); },
      pilhas(t, cam, fz, E) { const o = K.ox(.3, cam), gx = o + AW / 2 + 60, a = Math.sin(t * .8) * .35, cx = gx - 50 + Math.sin(t * .8) * 30, cy = 92; // o ímã balança com um carro grudado
        lin(gx - 50, 42, cx, cy - 8, '#1a1a1a', 1); bloco(cx - 10, cy - 8, 20, 6, ['#3a3a40', '#5a5a64', '#8a8a96', '#c8c8d0', '#0a0a0e']); if (fz < 3) carro(cx - 28, cy + 22, CARROS[1], 77, .4);
        for (let i = 0; i < 3; i++) { const q = (t * .4 + i / 3) % 1; A_(.5 * (1 - q), () => K.ell(o + 120 + Math.sin(t + i) * 4 + q * 8, 120 - q * 50, 4 + q * 8, 3 + q * 5, fz >= 3 ? '#2a2420' : '#6a625a')); } } // pneu queimando
    },
    vivo(t, cam, fz, E) {
      for (let i = 0; i < 4; i++) { const a = t * .4 + i * 1.6, x = 240 + Math.cos(a) * (90 + i * 20) - cam * .2, y = 40 + Math.sin(a) * 14 + i * 6; K.passaro(x, y, t, '#1a1414', i); } // urubus
      const oc = K.ox(1, cam), bx0 = oc + AW / 2 - 140, foge = E.perto(bx0 + cam, 60); // cachorro do Zé: late e foge do herói
      const dx = foge ? Math.min(60, (t * 80) % 60) : 0, dog = bx0 + dx, pul = foge ? Math.abs(Math.sin(t * 14)) * 3 : 0;
      bloco(dog - 8, CH - 10 - pul, 16, 7, ['#5a3a1a', '#8a5a2a', '#b08040', '#e0b070', '#1a0e06']); bloco(dog + 6, CH - 15 - pul, 7, 6, ['#5a3a1a', '#8a5a2a', '#b08040', '#e0b070', '#1a0e06']); P(dog + 10, CH - 13 - pul, '#000'); R(dog - 10, CH - 12 - pul + Math.round(Math.sin(t * 12)), 3, 1, '#8a5a2a');
      for (const lx of [-6, -2, 2, 6]) R(dog + lx, CH - 3 - pul, 2, 3, '#5a3a1a'); if (!foge && Q(t, 3) % 4 === 0) txt('AU', dog + 14, CH - 26, 1, '#fff6d8', 'c', '#1a0e06');
      const zx = oc + AW / 2 + 120; bloco(zx - 8, CH - 22, 16, 22, ['#3a4a5a', '#5a6a7a', '#8a9aaa', '#c0d0e0', '#10141a'], { riv: true }); const esp = Math.sin(t * .9) > .3; if (esp) { K.gente(zx + 6, CH - 16, t, 901, { roupa: '#6a7a4a' }); R(zx + 3, CH - 31, 8, 2, '#c8a060'); } // Zé espiando atrás do tambor
      for (let i = 0; i < 6; i++) { const x = oc + 40 + i * 120 + Math.sin(t * 6 + i) * 3, y = CH - 20 - Math.abs(Math.sin(t * 5 + i * 2)) * 10; P(x, y, '#1a1a1a'); } // moscas
    },
    frente(t, cam, fz, E) { const o = Math.round(-cam * 1.25); for (let i = 0; i < 8; i++) { const x = ((o + i * 120) % 960 + 960) % 960 - 100;
        if (i % 3 === 0) { K.ell(x, LH - 6, 18, 8, '#141414'); K.anel(x, LH - 6, 18, 8, 2, '#3a3a3a'); K.ell(x, LH - 6, 8, 3, '#0a0a0a'); }
        else if (i % 3 === 1) { for (let k = 0; k < 3; k++) { lin(x + k * 6, LH, x + k * 6 + 4, LH - 30 - k * 6, FERR[1], 2); P(x + k * 6 + 4, LH - 30 - k * 6, FERR[3]); } }
        else for (let k = 0; k < 6; k++) { const bal = Math.round(Math.sin(t * 2 + k + i) * 2); lin(x + k * 4, LH, x + k * 4 + bal, LH - 16 - (k % 3) * 5, k % 2 ? '#5a6a2a' : '#7a8a3a'); } } },
    luzes(t, cam, fz, E) { const oc = K.ox(.3, cam); K.halo(oc + 120, 150, 30, '#ff8a2a', .3 + Math.sin(t * 9) * .05, .8); if (fz >= 3) K.halo(oc + 120, 150, 70, '#ff6a1a', .25, .8);
      K.halo(K.ox(1, cam) + 80, CH - 60, 40, '#ffd27a', .3); R(K.ox(1, cam) + 78, CH - 90, 3, 90, '#2a2a2a'); },
    particula(t, fz, E) { for (let i = 0; i < (E.lite ? 6 : 14); i++) { const x = (hsh(i, 1) * 500 + t * 14) % 500 - 10, y = CH - 10 - ((t * 20 + hsh(i) * 200) % 160); A_(.4, () => R(x, y, 2, 1, '#e8c080')); } } // poeira dourada do fim de tarde
  });
  const T_FERR = K.TEMA.ferrugem;
  K.golpes('sucatao', [
    RC.coluna({ id: 'punho', nome: 'Punho de lataria', aviso: 'PUNHO DE LATARIA! SAIA DO CHÃO ESTUFADO', cor: '#e8a050', w: 40, alt: 120, tema: T_FERR, gap: 140,
      sinal: (E, x) => { const s = Math.round(E.k * 5); for (let k = -3; k <= 3; k++) R(x + k * 6 - 3, CH - s + Math.abs(k), 6, s, FERR[1]); },
      desenho: (x, w, h, t) => { const top = CH - h; bloco(x - 12, top + 24, 24, h - 24, CARROS[0], { riv: true }); for (let y = top + 30; y < CH; y += 12) R(x - 12, y, 24, 2, FERR[1]);
        bloco(x - w / 2, top, w, 26, CARROS[4], { riv: true }); for (let k = 0; k < 4; k++) { bloco(x - w / 2 + 2 + k * 9, top - 6, 8, 10, FERR); } bloco(x + w / 2 - 6, top + 8, 10, 12, FERR); K.ell(x, top + 13, 6, 6, '#141414'); K.ell(x, top + 13, 2, 2, '#8a8a8a'); K.faisca(x - w / 2, top + 4, t, 3, '#fff0c0'); } }),
    RC.queda({ id: 'chuva', nome: 'Chuva de pneus e calotas', aviso: 'PNEUS VOANDO! OLHE A SOMBRA', cor: '#e8a050', n: (fz) => 4 + fz, gap: 66, w: 24, tema: T_FERR, giro: 10,
      sinal: (E, x, i) => { if (Q(E.t, 10) % 2) R(x - 2, 2, 4, 3, '#fff0c0'); },
      obj: (e, t, i) => { if (i % 3 === 0) { K.ell(0, 0, 8, 8, '#141414'); K.anel(0, 0, 8, 8, 2, '#3a3a3a'); K.ell(0, 0, 3, 3, '#8a8a8a'); R(-1, -8, 2, 3, '#5a5a5a'); } else if (i % 3 === 1) { K.ell(0, 0, 7, 7, '#5a5a64'); K.ell(0, 0, 6, 6, '#c8c8d0'); K.ell(-1, -1, 3, 3, '#ffffff'); R(-1, -1, 2, 2, '#5a5a64'); } else { bloco(-10, -3, 20, 6, CARROS[2]); R(-10, -1, 20, 1, '#fff0a0'); } } }),
    RC.investida({ id: 'investida', nome: 'Rolo de sucata', aviso: 'ELE VEM RASPANDO! PULE', cor: '#e8a050', tema: T_FERR, larg: 26,
      rastro: (E, b) => { for (let i = 0; i < 5; i++) K.faisca(b.x + (E.k < .55 ? 1 : -1) * (6 + i * 8), CH - 2, E.t + i, i, '#fff0c0'); } }),
    RC.zona({ id: 'terremoto', nome: 'Terremoto de vergalhão', aviso: 'O CHÃO VAI ESTOURAR! SAIA DA MARCA', cor: '#e8a050', w: 80, alt: 44, tema: T_FERR, forca: 2,
      alvos: (E) => E.fz >= 2 ? [E.hx - 70, E.hx + 70] : [E.hx],
      sinal: (E, x) => E.atras(() => { const s = Math.round(E.k * 4); for (let k = -6; k <= 6; k++) R(x + k * 6 - 3, CH - s * (1 - Math.abs(k) / 7), 6, s + 1, '#6a5034'); }),
      desenho: (x, w, t, k) => { const sob = clamp(k / .1, 0, 1) * (k > .8 ? (1 - k) / .2 : 1); for (let i = 0; i < 9; i++) { const xx = x - w / 2 + 4 + i * (w - 8) / 8, hh = (20 + (i % 2 ? 0 : 18) + Math.sin(i) * 6) * sob * (1 - Math.abs(i - 4) / 7); lin(xx, CH, xx + (i - 4), CH - hh, FERR[0], 3); lin(xx, CH, xx + (i - 4), CH - hh, FERR[2], 1); P(xx + (i - 4), CH - hh, FERR[3]); }
        for (let i = 0; i < 6; i++) { const xx = x - w / 2 + hsh(i) * w; R(xx, CH - 6 * sob - hsh(i, 2) * 8, 6, 4, '#6a5034'); } } }),
    RC.salto({ id: 'salto', nome: 'O pulo do gigante', aviso: 'O GIGANTE VAI PULAR! SAIA DA SOMBRA', cor: '#e8a050', tema: T_FERR,
      crista: (x, d, ch, t) => { K.c.save(); K.c.translate(Math.round(x), ch - 8); K.c.rotate(RC.giro(t, 14)); K.ell(0, 0, 8, 8, '#141414'); K.anel(0, 0, 8, 8, 2, '#3a3a3a'); R(-1, -8, 2, 4, '#5a5a5a'); K.c.restore(); } })
  ]);
  K.inimigo('sucatao', { nome: 'SUCATÃO · O GIGANTE DO FERRO-VELHO', arena: 'ferrovelho', tipo: 'chefe', nivel: 9, cor: '#e8a050', tema: T_FERR,
    desenho: art('o_b_sucatao', 1.45), alto: 194, largura: 64, ponta: [64, 110], casa: 350, habilidades: ['PUNHO E PNEUS', 'TERREMOTO', 'O FERRO-VELHO INTEIRO'] });
})();
