/* Da Roça Origens · arenas e golpes no motor da campanha 1, parte A:
   Bombeiro R-1 (tecelagem em chamas), Sucatão (ferro-velho), Torre-Raio T-89 (subestação no apagão),
   Doutor Aço (hospital de madrugada) e Major Chumbo (porto de Ilhéus ao amanhecer).
   Cada um: kit de um chefe da campanha 1, golpes com as peças da campanha 1 (origens/arenas-c1-kit.js), tiros,
   colunas, minas e ondas desenhados à mão, arena com várias camadas e frente animada. */
(() => {
  'use strict';
  const K = window.OrigensArenaKit, OC = window.OrigensC1; if (!K || !OC?.registrarChefe) return;
  const { U, G, D, R, L, B, A_, gira, rastro } = K, { W, H, FLOOR, TAU, clamp, hsh, Q, INK, ACO, OURO, COBRE } = U;
  const T = (...a) => U.texto(...a);
  const fim = (e, d) => U.fim(e, d);

  /* =====================================================================================================
     BOMBEIRO R-1 · Tecelagem Santa Rita em chamas · Itabuna, 1986
     ===================================================================================================== */
  const FOGO = ['#6a0e06', '#d8381a', '#ff8a1a', '#ffd84a'];
  OC.registrarChefe('bombeiro', { kit: 'reeisBoss', vida: .85, dano: .85, hora: 20.6, efeito: 'bombeiro', cor: '#ff6a3a', corpo: 1, nomeY: 186,
    nome: 'Bombeiro R-1 · O robô que apagava fogo', lugar: 'Tecelagem Santa Rita · Itabuna' }, {
    arte: 'o_b_bombeiro', escala: 1.4, alto: 162, ponta: [48, 92], faisca: ['#ff8a2a', '#ffe08a'], fumo: '#3a3430',
    kinds: { 1: ['oleo', 'dash', 'focos', 'escada'], 2: ['mangueira', 'oleo', 'dash', 'focos', 'escada', 'sirene'], 3: ['incendio', 'mangueira', 'oleo', 'machados', 'dash', 'focos', 'sirene'] },
    aviso: { oleo: 'LEQUE DE ÓLEO! DESVIE DAS GOTAS', mangueira: 'MANGUEIRA DE ÓLEO! PULE O JATO DE BAIXO', focos: 'FOCOS DE INCÊNDIO! SAIA DAS MARCAS', escada: 'ESCADA MAGIRUS! SAIA DO ALVO',
      sirene: 'SIRENE! PULE A ONDA', machados: 'MACHADOS CAINDO DO TETO!', incendio: 'INCÊNDIO GERAL! COLUNAS E ONDA DE FOGO', dash: 'INVESTIDA DO CAMINHÃO! USE O TURBO' },
    golpe(e, A) { const f = e.phase || 1, o = { dono: 'bombeiro' };
      switch (e.kind) {
        case 'oleo': G.leque(e, A, { ...o, n: 3 + f * 2, v: 225 + f * 15, variante: 'gota', cor: '#3a2a1a' }); A.beep(160, .1, 'square', .02); return fim(e, .55);
        case 'mangueira': G.linhas(e, A, { ...o, n: 6, v: 250, variante: 'jato', sai: 50 }); A.beep(200, .25, 'sawtooth', .02); return fim(e, 1);
        case 'focos': G.minas(e, A, { ...o, n: f === 3 ? 4 : 3, gap: f === 3 ? 120 : 140, estilo: 'fogoChao', r: 54 }); A.beep(260, .12, 'square', .016); return fim(e, .5);
        case 'escada': G.pilares(e, A, { ...o, offs: f >= 2 ? [0, 190 * (Math.random() < .5 ? -1 : 1)] : [0], estilo: 'escada', alt: 190, r: 34, passo: .2 }); A.tremor(4); A.beep(110, .18, 'sawtooth', .02); return fim(e, .85);
        case 'sirene': G.onda(e, A, { ...o, estilo: 'sirene', v: 230 }); if (f >= 3) G.onda(e, A, { ...o, estilo: 'sirene', v: 230, delay: 1.3 }); A.beep(880, .3, 'square', .02); return fim(e, .8);
        case 'machados': G.chuva(e, A, { ...o, n: 6, variante: ['machado', 'telha'], gap: 90 }); A.beep(420, .1, 'triangle', .015); return fim(e, .7);
        case 'incendio': G.pilares(e, A, { ...o, offs: [-170, 170], estilo: 'fogo', alt: 210, r: 36, dano: 15 }); G.onda(e, A, { ...o, estilo: 'fogo', v: 215, delay: .7 }); A.tremor(6); A.beep(70, .3, 'sawtooth', .025); return fim(e, .85);
      } return false; },
    tiro(s, t) { const v = s.variante;
      if (v === 'gota') { rastro(s, '#2a2018'); R(-5, -4, 10, 10, INK); R(-4, -7, 6, 4, INK); R(-4, -3, 8, 8, '#2a2018'); R(-3, -6, 4, 4, '#2a2018'); R(-2, -2, 2, 3, '#ff9a2a'); R(-3, -5, 1, 2, '#6a5a4a'); return; }
      if (v === 'jato') { c().rotate(s.vx < 0 ? Math.PI : 0); for (let i = 1; i <= 4; i++) A_(.6 - i * .12, () => R(-6 - i * 8, -3 + (i % 2), 9, 6, i < 2 ? '#3a2a1a' : '#5a4a3a')); R(-9, -5, 18, 10, INK); R(-8, -4, 16, 8, '#2a2018'); R(-6, -3, 10, 2, '#7a6a5a'); R(4, -2, 3, 3, '#ff8a2a'); return; }
      if (v === 'machado') { c().rotate(gira(t, s, 12)); R(-1, -10, 3, 18, INK); R(0, -9, 1, 16, '#8a5a2a'); R(-8, -10, 9, 8, INK); R(-7, -9, 7, 6, '#c83a2a'); R(-7, -9, 2, 6, '#e8e8f0'); return; }
      if (v === 'telha') { c().rotate(gira(t, s, 8) / 2); R(-9, -4, 18, 8, INK); R(-8, -3, 16, 6, '#a8482a'); R(-8, -3, 16, 1, '#d8784a'); for (let i = -6; i < 8; i += 5) R(i, -3, 1, 6, '#6a2a1a'); D.chama(0, -3, 10, 10, t, s.x, FOGO); return; }
    },
    chao: { fogoChao(h, chao, t, alt, lite, sobe) { const x0 = h.x - h.r, w = h.r * 2; R(x0, chao - 4, w, 4, '#1a1008'); A_(.6, () => R(x0 + 4, chao - 3, w - 8, 2, '#ff8a1a'));
      for (let i = 0; i < (lite ? 3 : 5); i++) D.chama(x0 + 8 + i * (w - 16) / ((lite ? 3 : 5) - 1), chao - 2, 14, alt * sobe * (.6 + .4 * hsh(i + h.x)), t, i * 7 + h.x, FOGO); } },
    pilar: {
      escada(h, b, t, idade) { const sobe = clamp(idade / .12, 0, 1), topo = b.chao - b.alt * sobe, x = h.x - 12; R(x - 1, topo, 26, b.chao - topo, INK);
        R(x, topo, 4, b.chao - topo, '#c8c8d0'); R(x + 20, topo, 4, b.chao - topo, '#c8c8d0'); R(x, topo, 1, b.chao - topo, '#ffffff'); for (let y = topo + 6; y < b.chao; y += 12) { R(x + 4, y, 16, 3, '#9a9aa8'); R(x + 4, y, 16, 1, '#e8e8f0'); }
        R(x - 6, b.chao - 8, 36, 8, INK); R(x - 5, b.chao - 7, 34, 6, '#c83a2a'); R(x - 5, b.chao - 7, 34, 2, '#ff6a4a'); // base vermelha do caminhão
        R(x - 2, topo - 4, 28, 6, INK); R(x - 1, topo - 3, 26, 4, '#e8c020'); if (idade < .3) for (let i = 0; i < 6; i++) R(x - 10 + hsh(i + h.x) * 44, b.chao - 6 - idade * 120 * hsh(i * 3), 3, 3, i % 2 ? '#ffe08a' : '#ffffff'); },
      fogo(h, b, t, idade) { const sobe = clamp(idade / .1, 0, 1); D.chama(h.x, b.chao, b.w, b.alt * sobe, t, h.x, FOGO); A_(.2, () => R(b.x0, b.chao - b.alt * sobe, b.w, b.alt * sobe, '#ff8a1a')); }
    },
    crista: {
      sirene(h, cx, dir, chao, t) { const f = Q(t, 14) % 2; for (let k = 0; k < 3; k++) { const s = 12 + k * 10, x = cx - dir * k * 6; R(x - 2, chao - 20 - s, 4, s * 2, INK); R(x - 1, chao - 19 - s, 2, s * 2 - 2, (k + f) % 2 ? '#ff3a2a' : '#4a8aff'); } A_(.25, () => R(cx - 13, chao - 58, 26, 58, f ? '#ff3a2a' : '#4a8aff')); R(cx - 13, chao - 3, 26, 3, '#ffffff'); },
      fogo(h, cx, dir, chao, t) { D.chama(cx, chao, 28, 58, t, Math.round(h.r), FOGO); }
    },
    fundo(u, camera, t, home, fz) { const ox = D.paralaxe(camera, home, .25), o5 = D.paralaxe(camera, home, .55), o8 = D.paralaxe(camera, home, .8), luz = .5 + .5 * Math.sin(t * 7) * Math.sin(t * 3.1);
      // PAREDE de tijolo com fogo lá fora pelos janelões em arco
      R(0, 0, W, H, '#2a0e08'); for (let y = 0, r = 0; y < FLOOR - 58; y += 8, r++) for (let x = D.rep(ox + (r % 2) * 12, 24) - 24; x < W; x += 24) { R(x, y, 23, 7, (hsh(x * .1 + r) < .2) ? '#5a1e10' : '#4a180c'); R(x, y, 23, 1, '#6a2a18'); }
      for (let i = -1; i < 6; i++) { const x = Math.round(D.rep(ox + i * 210, 210 * 6) - 210 + 40); if (x < -140 || x > W) continue; R(x - 4, 60, 108, 150, INK); R(x, 64, 100, 146, '#1a0604');
        for (let j = 0; j < 7; j++) R(x + 50 - (14 - j * 2) * 3.5, 64 - j * 3 + 20, (14 - j * 2) * 7, 3, '#1a0604'); // arco
        D.chama(x + 50, 210, 100, 120 + Math.sin(t * 2 + i) * 14, t, i * 9, ['#4a0a04', '#a8240e', '#e85a1a', '#ffb040']);
        for (let k = 0; k < 4; k++) R(x + 24 * k + 2, 64, 3, 146, INK); R(x, 136, 100, 3, INK); A_(.12 * luz, () => R(x - 30, 210, 160, 90, '#ff8a2a')); }
      D.fumaca(t, 0, 14, '#120806', .55, camera, 14);
      // treliça de madeira do telhado
      for (let x = D.rep(ox * 1.2, 160) - 160; x < W; x += 160) { R(x, 30, 160, 6, '#3a2010'); L(x, 36, x + 80, 8, '#3a2010', 4); L(x + 80, 8, x + 160, 36, '#3a2010', 4); R(x + 78, 8, 4, 28, '#3a2010'); }
      T('TECELAGEM SANTA RITA · DESDE 1951', Math.round(W / 2 + ox * .6), 44, 2, '#e8c89a');
      // TEARES (paralaxe .55): fileira de máquinas de tecer com fios e rolos de pano
      for (let i = -1; i < 9; i++) { const x = Math.round(D.rep(o5 + i * 150, 150 * 9) - 150 + 30), y = 318, quei = (i + 9) % 3 === 0 || fz >= 2 && i % 2 === 0;
        R(x - 2, y - 72, 104, 74, INK); R(x, y - 70, 100, 70, '#3a3a42'); R(x, y - 70, 100, 3, '#5a5a66'); R(x + 6, y - 60, 88, 26, '#24242a'); for (let k = 0; k < 22; k++) L(x + 8 + k * 4, y - 58, x + 8 + k * 4 + ((Q(t, 8) + k) % 2), y - 36, ['#e8e0cc', '#c83a2a', '#3a6ab8', '#e8c020'][k % 4], 1);
        R(x + 10, y - 30, 80, 14, INK); R(x + 11, y - 29, 78, 12, ['#c83a2a', '#3a6ab8', '#e8c020', '#5a9a4a'][(i + 9) % 4]); for (let k = 0; k < 78; k += 6) R(x + 11 + k, y - 29, 2, 12, 'rgba(255,255,255,.15)');
        R(x + 4, y - 4, 8, 4, INK); R(x + 88, y - 4, 8, 4, INK); if (quei) D.chama(x + 50, y - 70, 70, 50 + 10 * Math.sin(t * 3 + i), t, i * 5, FOGO); }
      // panos pendurados no varal do teto, alguns queimando
      for (let i = -1; i < 12; i++) { const x = Math.round(D.rep(o8 * .9 + i * 96, 96 * 12) - 96), bal = Math.round(Math.sin(t * 1.6 + i) * 2), cor = ['#e8e0cc', '#c83a2a', '#3a6ab8', '#e8c020', '#8a4ab8'][(i + 12) % 5];
        R(x, 92, 96, 2, '#2a1a10'); R(x + 20 + bal, 94, 30, 46 - (i % 3) * 8, INK); R(x + 21 + bal, 94, 28, 44 - (i % 3) * 8, cor); for (let k = 0; k < 28; k += 4) R(x + 21 + bal + k, 94, 1, 44 - (i % 3) * 8, 'rgba(0,0,0,.12)'); if ((i + 12) % 4 === 1) D.chama(x + 35 + bal, 140 - (i % 3) * 8, 26, 26, t, i, FOGO); }
      // CHÃO de tábua com poças de óleo refletindo o fogo
      D.chao(camera, 'taco', ['#5a3a20', '#4a2e18', '#7a5230', '#1a0e06']); D.pocas(camera, '#ff8a2a', t, 6, 11); A_(.1 + .06 * luz, () => R(0, FLOOR - 58, W, 58, '#ff6a1a'));
      // limites: hidrante vermelho e extintor
      D.limites(home, camera, (x) => { R(x - 10, FLOOR - 40, 20, 40, INK); R(x - 9, FLOOR - 39, 18, 38, '#c8201a'); R(x - 9, FLOOR - 39, 4, 38, '#ff5a3a'); R(x - 13, FLOOR - 28, 26, 8, INK); R(x - 12, FLOOR - 27, 24, 6, '#a81a14'); R(x - 6, FLOOR - 48, 12, 9, INK); R(x - 5, FLOOR - 47, 10, 7, '#e8c020'); A_(.3 + .2 * luz, () => R(x - 24, FLOOR - 4, 48, 4, '#ff3a2a')); });
      // plataformas: fardos de pano no palete
      D.plats(home, camera, (x, py, pw) => { R(x + 6, py + 26, pw - 12, FLOOR - py - 26, 'rgba(0,0,0,.25)'); for (let k = 0; k < pw - 4; k += 22) { const cor = ['#c83a2a', '#e8e0cc', '#3a6ab8', '#e8c020', '#5a9a4a'][(k / 22 + py) % 5 | 0]; R(x + k, py - 2, 22, 20, INK); R(x + k + 1, py - 1, 20, 18, cor); R(x + k + 1, py - 1, 20, 3, 'rgba(255,255,255,.28)'); R(x + k + 8, py + 5, 6, 6, 'rgba(0,0,0,.25)'); }
        R(x - 2, py + 18, pw + 4, 8, INK); R(x, py + 19, pw, 6, '#8a6a3a'); for (let k = 4; k < pw; k += 16) R(x + k, py + 19, 6, 6, '#5a3a1a'); for (const lx of [6, pw - 14]) { R(x + lx, py + 26, 8, FLOOR - py - 26, INK); R(x + lx + 1, py + 26, 6, FLOOR - py - 26, '#6a5040'); } });
    },
    frente(u, camera, t, home, fz) { D.brasas(t, fz >= 3 ? 70 : 42, ['#ffd84a', '#ff8a1a', '#ff5a1a', '#ffffff'], camera);
      for (let i = 0; i < 18; i++) { const k = (t * .05 + hsh(i * 9)) % 1; A_(.6, () => R(Math.round(D.rep(hsh(i) * W * 1.4 - camera * 1.1 + Math.sin(t + i) * 20, W)), Math.round(k * FLOOR), 2, 2, '#8a8078')); } // cinza caindo
      const mx = Math.round(70 - D.rep((camera - (home - W / 2)) * 1.25, 4000)); if (mx > -160 && mx < W) { for (let k = 0; k < 4; k++) { R(mx - 40 + k * 4, H - 30 - k * 8, 90 - k * 8, 8, INK); R(mx - 39 + k * 4, H - 29 - k * 8, 88 - k * 8, 6, '#c8201a'); } R(mx + 44, H - 52, 14, 8, '#c8c8d0'); }
      if (fz >= 3) A_(.06 + .04 * Math.sin(t * 9), () => R(0, 0, W, H, '#ff3a1a')); }
  });

  /* =====================================================================================================
     SUCATÃO · Ferro-Velho do Zé Sucata · fim de tarde
     ===================================================================================================== */
  const FERRUGEM = ['#3a1a0a', '#7a3a1a', '#b0622a', '#e09a50'];
  OC.registrarChefe('sucatao', { kit: 'giant', vida: .8, dano: .85, hora: 16.4, efeito: 'sucatao', cor: '#e8a050', corpo: .8, nomeY: 210,
    nome: 'Sucatão · O gigante do ferro-velho', lugar: 'Ferro-Velho do Zé Sucata' }, {
    arte: 'o_b_sucatao', escala: 1.45, alto: 194, ponta: [64, 110], faisca: ['#ffb060', '#fff0c0'], fumo: '#8a7a6a',
    kinds: { 1: ['pneus', 'dash', 'prensa', 'porcas'], 2: ['ima', 'pneus', 'dash', 'prensa', 'porcas', 'avalanche'], 3: ['pisao', 'ima', 'pneus', 'avalanche', 'dash', 'prensa', 'porcas'] },
    aviso: { pneus: 'PNEUS VOANDO! SAIA DE BAIXO', porcas: 'LEQUE DE PORCAS! DESVIE', prensa: 'PRENSA DE CARRO! SAIA DO ALVO', ima: 'ELETROÍMÃ! SAIA DAS MARCAS', avalanche: 'AVALANCHE DE SUCATA!', pisao: 'PISÃO! PULE A ONDA DE POEIRA', dash: 'ROLO COMPRESSOR! USE O TURBO' },
    golpe(e, A) { const f = e.phase || 1, o = { dono: 'sucatao' };
      switch (e.kind) {
        case 'pneus': G.arco(e, A, { ...o, n: 2 + f, variante: 'pneu', gap: 110, T: 1.1 }); A.beep(120, .14, 'square', .02); return fim(e, .7);
        case 'porcas': G.leque(e, A, { ...o, n: 4 + f * 2, abre: .13, v: 240, variante: 'porca', cor: '#c8c8d0' }); A.beep(180, .1, 'square', .02); return fim(e, .5);
        case 'prensa': G.pilares(e, A, { ...o, offs: f >= 3 ? [0, -200, 200] : f >= 2 ? [0, 200] : [0], estilo: 'prensa', alt: 150, r: 50, passo: .18, dano: 17 }); A.tremor(6); A.beep(80, .2, 'sawtooth', .025); return fim(e, .9);
        case 'ima': G.minas(e, A, { ...o, n: 3, gap: 150, estilo: 'ima', r: 58 }); A.beep(60, .4, 'sawtooth', .02); return fim(e, .55);
        case 'avalanche': G.chuva(e, A, { ...o, n: 7, variante: ['calota', 'lata', 'porca'], gap: 80 }); A.tremor(4); return fim(e, .75);
        case 'pisao': G.onda(e, A, { ...o, estilo: 'poeira', v: 240 }); G.onda(e, A, { ...o, estilo: 'poeira', v: 240, delay: 1.25 }); A.tremor(10); A.beep(50, .35, 'sawtooth', .03); return fim(e, 1);
      } return false; },
    tiro(s, t) { const v = s.variante;
      if (v === 'pneu') { c().rotate(gira(t, s, 10)); R(-9, -9, 18, 18, INK); R(-8, -8, 16, 16, '#2a2a2e'); for (let i = 0; i < 4; i++) R(-8 + i * 5, -8, 2, 16, '#3a3a40'); R(-4, -4, 8, 8, INK); R(-3, -3, 6, 6, '#a8a8b0'); R(-3, -3, 2, 2, '#ffffff'); return; }
      if (v === 'porca') { c().rotate(gira(t, s, 14)); R(-6, -6, 12, 12, INK); R(-5, -5, 10, 10, '#8a8c96'); R(-5, -5, 10, 2, '#c4c8d0'); R(-2, -2, 4, 4, INK); return; }
      if (v === 'calota') { c().rotate(gira(t, s, 9)); R(-9, -4, 18, 8, INK); R(-8, -3, 16, 6, '#c4c8d0'); R(-6, -3, 12, 2, '#ffffff'); R(-2, -2, 4, 4, '#4a4e56'); return; }
      if (v === 'lata') { c().rotate(gira(t, s, 8)); R(-6, -8, 12, 16, INK); R(-5, -7, 10, 14, '#c83a2a'); R(-5, -3, 10, 5, '#e8e0cc'); R(-5, -7, 10, 2, '#a8a8b0'); R(-5, 5, 10, 2, '#a8a8b0'); return; }
    },
    chao: { ima(h, chao, t, alt, lite, sobe) { const x0 = h.x - h.r, w = h.r * 2, f = Q(t, 12); R(h.x - 18, chao - 10, 36, 10, INK); R(h.x - 17, chao - 9, 34, 8, '#c83a2a'); R(h.x - 17, chao - 9, 10, 8, '#c8c8d0'); R(h.x + 7, chao - 9, 10, 8, '#c8c8d0');
      for (let k = 0; k < (lite ? 2 : 4); k++) { const y = chao - 12 - ((f * 3 + k * 12) % Math.max(12, alt * sobe)); A_(.7, () => { R(x0 + 6 + k * 3, y, w - 12 - k * 6, 2, k % 2 ? '#8ae0ff' : '#e8fcff'); }); }
      for (let i = 0; i < 6; i++) { const k = (t * 1.4 + i / 6) % 1; R(x0 + hsh(i + h.x) * w, chao - 4 - k * alt * sobe, 3, 3, ['#8a8c96', '#b0622a', '#c8c8d0'][i % 3]); } } },
    pilar: { prensa(h, b, t, idade) { const sobe = clamp(idade / .1, 0, 1), topo = b.chao - b.alt * sobe, cores = ['#3a6ab8', '#c83a2a', '#e8c020', '#5a9a4a', '#e8e0cc'];
      for (let y = b.chao, i = 0; y > topo; y -= 24, i++) { const w = b.w - (i % 2) * 6, x = h.x - w / 2, hh = Math.min(24, y - topo); R(x - 1, y - hh, w + 2, hh, INK); R(x, y - hh + 1, w, hh - 2, cores[(i + Math.round(h.x)) % 5]); R(x, y - hh + 1, w, 2, 'rgba(255,255,255,.3)'); R(x + 4, y - hh + 6, w * .3, 5, '#2a3a4a'); R(x + w - 10, y - 8, 6, 6, INK); R(x + 3, y - 8, 6, 6, INK); for (let k = 0; k < w; k += 9) R(x + k, y - hh + 12 + (k % 3), 4, 1, 'rgba(0,0,0,.3)'); }
      R(h.x - b.w / 2 - 6, topo - 10, b.w + 12, 10, INK); R(h.x - b.w / 2 - 5, topo - 9, b.w + 10, 8, '#e8c020'); for (let k = 0; k < b.w + 10; k += 10) R(h.x - b.w / 2 - 5 + k, topo - 9, 5, 8, '#22252a'); } },
    crista: { poeira(h, cx, dir, chao, t) { for (let k = 0; k < 5; k++) { const s = 10 + k * 5, x = cx - dir * k * 4 + Math.round(hsh(Q(t, 12) + k) * 4); R(x - s / 2, chao - 8 - k * 10 - s / 2, s, s, k % 2 ? '#c8a878' : '#a88a5a'); } R(cx - 13, chao - 6, 26, 6, '#7a6448'); for (let i = 0; i < 3; i++) R(cx + dir * (4 + i * 4), chao - 20 - i * 12, 4, 4, '#8a8c96'); } },
    fundo(u, camera, t, home, fz) { const ox = D.paralaxe(camera, home, .15), o3 = D.paralaxe(camera, home, .35), o5 = D.paralaxe(camera, home, .6);
      D.ceu(['#3a4a8a', '#6a5a9a', '#b06a7a', '#e88a5a', '#f8b04a', '#ffd88a'], 0, 300);
      D.disco(Math.round(W * .72 + ox * .3), 210, 34, '#ffe8a0'); D.disco(Math.round(W * .72 + ox * .3), 210, 26, '#fff4c8');
      for (let i = 0; i < 4; i++) { const x = Math.round(D.rep(t * 22 + i * 260 + ox, W + 80) - 40), y = 60 + i * 18 + Math.round(Math.sin(t * 2 + i) * 6), a = Q(t, 4) % 2; R(x - 7, y + a, 6, 2, '#2a1a14'); R(x + 1, y + a, 6, 2, '#2a1a14'); R(x - 1, y + 1, 2, 2, '#2a1a14'); } // urubus
      // montanhas de sucata ao longe
      for (let i = -1; i < 10; i++) { const x = Math.round(D.rep(o3 + i * 140, 1400) - 140), h2 = 70 + hsh(i + 9) * 60; for (let k = 0; k < h2; k += 4) { const w = (h2 - k) * 2; R(x - w / 2 + 70, 300 - k, w, 4, k % 8 ? '#5a3a3a' : '#6a4440'); } for (let k = 0; k < 8; k++) R(x + 40 + hsh(k + i) * 60, 300 - hsh(k * 3 + i) * h2 * .8, 6, 3, ['#8a8c96', '#b0622a', '#3a6ab8'][k % 3]); }
      // guindaste com eletroímã segurando um fusca, balançando em degraus
      { const gx = Math.round(W * .3 + o3 * 1.1); D.trelica(gx, 70, 16, 240, '#c89a2a', 14); D.trelica(gx - 120, 64, 260, 12, '#c89a2a', 14); R(gx - 2, 300, 20, 10, INK);
        const ang = Math.round(Math.sin(t * 1.1) * 3) * .04, cx = gx + 110, cy = 76; c().save(); c().translate(cx, cy); c().rotate(ang); R(-1, 0, 2, 80, '#2a2a2a'); R(-16, 80, 32, 10, INK); R(-15, 81, 30, 8, '#c83a2a');
        R(-26, 92, 52, 20, INK); R(-24, 94, 48, 14, '#3a8a9a'); R(-14, 88, 28, 8, INK); R(-12, 90, 24, 6, '#4a9aaa'); R(-18, 106, 10, 10, INK); R(10, 106, 10, 10, INK); R(-10, 90, 9, 5, '#bfe8f0'); c().restore(); }
      // fileiras de carros empilhados, pneus, a casinha do Zé
      for (let i = -1; i < 8; i++) { const x = Math.round(D.rep(o5 + i * 170, 1360) - 170); for (let k = 0; k < 3; k++) { const y = 360 - k * 30, cor = ['#3a6ab8', '#c83a2a', '#e8c020', '#5a9a4a', '#e8e0cc', '#8a4ab8'][(i + 8 + k * 2) % 6], cx = x + k * 8, w = 104 - k * 12, vira = (i + k) % 2; // carro velho deitado na pilha
        R(cx, y - 18, w, 18, INK); R(cx + 1, y - 17, w - 2, 16, cor); R(cx + 1, y - 17, w - 2, 2, 'rgba(255,255,255,.25)'); R(cx + 20, y - 30, w - 44, 13, INK); R(cx + 22, y - 28, w - 48, 11, cor); R(cx + 25, y - 26, (w - 54) / 2 - 2, 7, vira ? '#1a2028' : '#5a7a8a'); R(cx + 25 + (w - 54) / 2 + 2, y - 26, (w - 54) / 2 - 2, 7, '#5a7a8a'); if (!vira) R(cx + 26, y - 25, 2, 5, '#c8e0e8');
        R(cx - 2, y - 10, 5, 5, '#c8c8d0'); R(cx + w - 3, y - 10, 5, 5, '#c8c8d0'); for (const wx of [16, w - 20]) { D.disco(cx + wx, y - 1, 7, INK); D.disco(cx + wx, y - 1, 3, '#6a6c76'); } R(cx + 4, y - 9, 8, 4, '#ffe08a');
        for (let j = 0; j < 7; j++) R(cx + hsh(j + i * 9 + k) * (w - 6), y - 16 + hsh(j * 3 + i) * 14, 3 + (j % 3), 2, j % 2 ? '#8a4a1a' : '#5a2a10'); } }
      { const x = Math.round(W * .62 + o5); R(x, 272, 120, 70, INK); R(x + 2, 274, 116, 66, '#8a6a4a'); for (let k = 0; k < 116; k += 8) R(x + 2 + k, 274, 1, 66, '#6a4a2a'); R(x - 8, 262, 136, 14, INK); R(x - 6, 264, 132, 10, '#8a8c96'); for (let k = 0; k < 132; k += 6) R(x - 6 + k, 264, 3, 10, '#6a6c76'); R(x + 44, 300, 26, 40, '#3a2a1a');
        D.placa(x + 6, 236, 108, 20, '#e8e0cc', '#c83a2a', 'COMPRO FERRO', '#c83a2a', 2); R(x + 10, 256, 3, 10, INK); R(x + 106, 256, 3, 10, INK);
        const dx = x + 90, late = Q(t, 5) % 6 < 2; R(dx, 330, 20, 10, '#8a5a2a'); R(dx + 16, 324, 10, 9, '#8a5a2a'); R(dx + 24, 327, 4, 3, '#6a4020'); R(dx + 2, 340, 3, 2, INK); R(dx + 14, 340, 3, 2, INK); R(dx - 4, 330 - (Q(t, 6) % 2) * 2, 5, 2, '#8a5a2a'); if (late) { T('AU', dx + 32, 312, 1, '#ffffff'); } } // o cachorro do Zé
      // pilha de pneus
      for (let i = 0; i < 2; i++) { const x = Math.round(W * (.1 + i * .78) + o5 * 1.1); for (let k = 0; k < 5; k++) { R(x - 18, 360 - k * 9, 36, 9, INK); R(x - 17, 361 - k * 9, 34, 7, '#2a2a2e'); R(x - 8, 362 - k * 9, 16, 2, '#4a4a50'); } }
      D.chao(camera, 'terra', ['#6a4a2a', '#4a321a', '#8a6a4a', '#2a1a0e']); D.pocas(camera, '#e8a050', t, 4, 21);
      for (let i = 0; i < 18; i++) { const x = Math.round(D.rep(hsh(i * 4) * 2400 - camera, W)), y = FLOOR - 50 + Math.round(hsh(i) * 44); R(x, y, 6, 3, ['#8a8c96', '#b0622a', '#5a5c66'][i % 3]); } // parafusos e ferro no chão
      D.limites(home, camera, (x) => { R(x - 14, FLOOR - 44, 28, 44, INK); R(x - 13, FLOOR - 43, 26, 42, '#3a6a3a'); R(x - 13, FLOOR - 43, 26, 4, '#5a8a5a'); R(x - 13, FLOOR - 26, 26, 3, '#2a4a2a'); R(x - 6, FLOOR - 36, 12, 10, '#e8c020'); T('OLEO', x, FLOOR - 34, 1, INK); });
      D.plats(home, camera, (x, py, pw) => { for (let k = 0; k < pw; k += pw / 2) { const w = pw / 2 - 2, cor = ['#3a6ab8', '#c83a2a', '#e8c020', '#5a9a4a'][(k > 0 ? 1 : 0) + py % 3]; R(x + k, py - 2, w, 24, INK); R(x + k + 1, py - 1, w - 2, 22, cor); R(x + k + 1, py - 1, w - 2, 3, 'rgba(255,255,255,.3)'); for (let j = 0; j < w; j += 7) R(x + k + j, py + 8 + (j % 3), 4, 1, 'rgba(0,0,0,.35)'); R(x + k + 6, py + 4, 14, 5, '#2a3a4a'); }
        for (const lx of [10, pw - 22]) { R(x + lx, py + 22, 12, FLOOR - py - 22, INK); R(x + lx + 1, py + 22, 10, FLOOR - py - 22, '#5a5c66'); for (let y = py + 28; y < FLOOR; y += 10) R(x + lx + 1, y, 10, 2, '#3a3c46'); } });
    },
    frente(u, camera, t, home, fz) { for (let i = 0; i < 30; i++) { const k = (t * (.3 + hsh(i) * .3) + hsh(i * 7)) % 1; A_(.5 * (1 - k), () => R(Math.round(D.rep(hsh(i * 3) * W + k * 300 - camera * .8, W)), FLOOR - 10 - Math.round(hsh(i * 5) * 120 + Math.sin(t + i) * 10), 3, 2, '#c8a878')); } // poeira com vento
      if (fz >= 2) for (let i = 0; i < 6; i++) if ((Q(t, 8) + i) % 5 === 0) B(Math.round(hsh(i + Q(t, 8)) * W), FLOOR - 20 - hsh(i * 3) * 60, 3, '#ffe08a'); }
  });

  /* =====================================================================================================
     TORRE-RAIO T-89 · Subestação de Ilhéus, a noite do apagão, debaixo de tempestade
     ===================================================================================================== */
  const AZUL = ['#e8fcff', '#9ae8ff', '#5ac8ff', '#2a6aff'];
  OC.registrarChefe('torre', { kit: 'giant', vida: .82, dano: .85, hora: 21.5, efeito: 'torre', cor: '#7ad8ff', corpo: .85, nomeY: 222,
    nome: 'Torre-Raio T-89 · A subestação que anda', lugar: 'Subestação de Ilhéus · o apagão' }, {
    arte: 'o_b_torre', escala: 1.1, alto: 202, ponta: [50, 150], faisca: ['#5ac8ff', '#e8fcff'], fumo: '#5a6a7a',
    kinds: { 1: ['raio', 'dash', 'isoladores', 'cabo'], 2: ['transformador', 'raio', 'dash', 'isoladores', 'cabo', 'bolas'], 3: ['tempestade', 'transformador', 'raio', 'bolas', 'dash', 'isoladores', 'cabo'] },
    aviso: { raio: 'RAIO NO ALVO! SAIA DA MARCA', isoladores: 'ISOLADORES! DESVIE DO LEQUE', cabo: 'CABO NO CHÃO! PULE A ONDA', transformador: 'TRANSFORMADORES! SAIA DAS BOBINAS', bolas: 'BOLAS DE RAIO! PULE A DE BAIXO', tempestade: 'TEMPESTADE! RAIOS E GRANIZO', dash: 'TORRE ANDANDO! USE O TURBO' },
    golpe(e, A) { const f = e.phase || 1, o = { dono: 'torre' };
      switch (e.kind) {
        case 'raio': G.pilares(e, A, { ...o, offs: f >= 2 ? [0, -160, 160] : [0, 170 * (Math.random() < .5 ? -1 : 1)], estilo: 'raioCeu', alt: 400, r: 30, passo: .22, dano: 15 }); A.beep(90, .3, 'sawtooth', .025); return fim(e, .95);
        case 'isoladores': G.leque(e, A, { ...o, n: 3 + f * 2, v: 230, variante: 'isolador', cor: '#9ae8ff' }); A.beep(300, .1, 'square', .02); return fim(e, .55);
        case 'cabo': G.onda(e, A, { ...o, estilo: 'tesla', v: 225 }); A.tremor(4); A.beep(70, .3, 'sawtooth', .02); return fim(e, .8);
        case 'transformador': G.minas(e, A, { ...o, n: 3, gap: 140, estilo: 'tesla', r: 52 }); A.beep(240, .12, 'square', .016); return fim(e, .5);
        case 'bolas': G.linhas(e, A, { ...o, n: 4 + f, v: 190, variante: 'bola', passo: .3, sai: 50 }); A.beep(500, .2, 'triangle', .02); return fim(e, 1);
        case 'tempestade': G.chuva(e, A, { ...o, n: 8, variante: ['granizo', 'faisca'], gap: 70, g: 320 }); G.pilares(e, A, { ...o, offs: [-260, 260], estilo: 'raioCeu', alt: 400, r: 28, delay: 1.1, dano: 14 }); A.tremor(5); return fim(e, 1);
      } return false; },
    tiro(s, t) { const v = s.variante;
      if (v === 'isolador') { c().rotate(gira(t, s, 12)); for (let i = 0; i < 3; i++) { R(-7 + i, -8 + i * 5, 14 - i * 2, 5, INK); R(-6 + i, -7 + i * 5, 12 - i * 2, 3, '#9a7a5a'); R(-6 + i, -7 + i * 5, 12 - i * 2, 1, '#e8d8c0'); } R(-1, 6, 2, 3, ACO[2]); B(0, -9, 2, '#9ae8ff'); return; }
      if (v === 'bola') { const f = Q(t, 16) % 2; R(-8, -8, 16, 16, 'rgba(90,200,255,.35)'); R(-6, -7, 12, 14, '#5ac8ff'); R(-7, -6, 14, 12, '#5ac8ff'); R(-4, -5, 8, 10, '#e8fcff'); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + f * Math.PI / 4; R(Math.cos(a) * 10 - 1, Math.sin(a) * 10 - 1, 3, 3, '#ffffff'); } return; }
      if (v === 'granizo') { R(-5, -5, 10, 10, INK); R(-4, -4, 8, 8, '#d8e8f0'); R(-3, -3, 3, 3, '#ffffff'); return; }
      if (v === 'faisca') { U.raio(0, -10, 0, 8, Q(t, 18) + s.x, '#e8fcff', 2); B(0, 8, 3, '#5ac8ff'); return; }
    },
    pilar: { raioCeu(h, b, t, idade) { const sobe = clamp(idade / .06, 0, 1), f = Q(t, 20); const y0 = b.chao - b.alt, y1 = y0 + (b.chao - y0) * sobe;
      A_(.25, () => R(b.x0, y0, b.w, y1 - y0, '#5ac8ff')); U.raio(h.x, y0, h.x, y1, f + h.x, '#2a6aff', 6); U.raio(h.x, y0, h.x, y1, f + h.x, '#9ae8ff', 4); U.raio(h.x, y0, h.x, y1, f + h.x + 1, '#ffffff', 2);
      if (sobe >= 1) { for (let k = 0; k < 6; k++) B(h.x + (hsh(f + k) - .5) * b.w * 1.6, b.chao - 4 - hsh(k * 3 + f) * 20, 2, k % 2 ? '#ffffff' : '#9ae8ff'); R(b.x0 - 6, b.chao - 4, b.w + 12, 4, '#e8fcff'); }
      if (idade < .08) A_(.25, () => R(0, 0, W, H, '#e8fcff')); } },
    fundo(u, camera, t, home, fz) { const ox = D.paralaxe(camera, home, .12), o3 = D.paralaxe(camera, home, .3), o6 = D.paralaxe(camera, home, .6), rel = (Q(t, 10) % 47 < 2) || (fz >= 3 && Q(t, 10) % 23 === 0);
      D.ceu(['#05060e', '#0a0c1c', '#10142a', '#161c38', '#1c2444'], 0, 300); D.fumaca(t, 10, 12, '#22284a', .7, camera, 10);
      if (rel) { A_(.3, () => R(0, 0, W, 300, '#8aa8ff')); const x = Math.round(hsh(Q(t, 10)) * W); U.raio(x, 0, x + 40, 240, Q(t, 10), '#e8fcff', 3); }
      // Ilhéus no escuro: casario, a catedral com as duas torres, e só vela acesa
      D.predios(ox, 300, 7, '#0c0e1c', '#ffcc66', .05, [30, 80]);
      { const x = Math.round(W * .55 + ox * .5), y = 300; R(x - 50, y - 70, 100, 70, '#10122a'); for (const s of [-1, 1]) { R(x + s * 40 - 10, y - 120, 20, 50, '#10122a'); R(x + s * 40 - 6, y - 132, 12, 12, '#10122a'); R(x + s * 40 - 2, y - 144, 4, 12, '#10122a'); } for (let k = 0; k < 8; k++) R(x - 22 + k * 6, y - 94 + Math.abs(k - 3.5) * 3, 4, 30, '#10122a'); R(x - 1, y - 112, 2, 14, '#10122a'); R(x - 4, y - 106, 8, 2, '#10122a'); if (rel) A_(.6, () => R(x - 50, y - 144, 100, 144, '#3a4a7a')); }
      // torres de transmissão com cabos
      for (let i = -1; i < 5; i++) { const x = Math.round(D.rep(o3 + i * 280, 1400) - 140); for (let k = 0; k < 230; k += 4) { const w = 8 + (230 - k) * .18; R(x - w / 2, 300 - k, 2, 4, '#2a3048'); R(x + w / 2, 300 - k, 2, 4, '#2a3048'); } for (let k = 0; k < 230; k += 18) L(x - (8 + (230 - k) * .18) / 2, 300 - k, x + (8 + (230 - k - 18) * .18) / 2, 300 - k - 18, '#2a3048', 1); R(x - 40, 110, 82, 3, '#2a3048'); R(x - 30, 150, 62, 3, '#2a3048');
        for (const [dy, a] of [[110, -40], [110, 40], [150, -30], [150, 30]]) { for (let k = 0; k <= 28; k++) { const xx = x + a + k * 10, yy = dy + 3 + Math.round(Math.sin(k / 28 * Math.PI) * 26); R(xx, yy, 10, 1, '#1a2034'); } } if (fz >= 2 && (Q(t, 8) + i) % 9 === 0) B(x + 40, 112, 4, '#9ae8ff'); }
      // pátio: transformadores, isoladores, cerca com placa de PERIGO
      for (let i = -1; i < 7; i++) { const x = Math.round(D.rep(o6 + i * 180, 1260) - 180), y = 350; R(x, y - 60, 70, 60, INK); R(x + 1, y - 59, 68, 58, '#5a6070'); for (let k = 4; k < 68; k += 6) R(x + 1 + k, y - 56, 2, 52, '#4a5060'); R(x + 1, y - 59, 68, 3, '#8a90a0');
        for (let k = 0; k < 3; k++) { const ix = x + 12 + k * 22; for (let j = 0; j < 4; j++) { R(ix - 5 + j, y - 66 - j * 6, 10 - j * 2, 5, INK); R(ix - 4 + j, y - 65 - j * 6, 8 - j * 2, 3, '#9a7a5a'); } B(ix, y - 90, 1, (Q(t, 6) + k + i) % 5 ? '#3a5a7a' : '#9ae8ff'); }
        D.placa(x + 18, y - 40, 34, 18, '#e8c020', INK, '', INK); R(x + 31, y - 37, 8, 8, INK); R(x + 33, y - 35, 2, 2, '#e8c020'); R(x + 36, y - 35, 2, 2, '#e8c020'); R(x + 32, y - 28, 6, 2, INK); } // caveira da alta tensão
      for (let x = D.rep(o6 * 1.1, 24) - 24; x < W; x += 24) { R(x, 300, 2, 80, '#3a4050'); for (let y = 304; y < 380; y += 8) { L(x, y, x + 12, y + 8, '#2a3040', 1); L(x + 24, y, x + 12, y + 8, '#2a3040', 1); } } R(0, 300, W, 2, '#4a5060'); R(0, 380, W, 2, '#3a4050');
      D.chao(camera, 'brita', ['#2a2c34', '#3a3c46', '#5a5c66', '#121318']); D.pocas(camera, rel ? '#e8fcff' : '#3a5aaa', t, 7, 5);
      D.limites(home, camera, (x) => { R(x - 3, FLOOR - 80, 6, 80, INK); R(x - 2, FLOOR - 79, 4, 78, '#8a8c96'); D.placa(x - 20, FLOOR - 84, 40, 22, '#e8c020', INK, 'PERIGO', '#c83a2a'); U.raio(x, FLOOR - 72, x, FLOOR - 66, 1, '#c83a2a', 2); });
      D.plats(home, camera, (x, py, pw) => { R(x - 2, py - 2, pw + 4, 14, INK); R(x, py, pw, 10, '#5a6070'); R(x, py, pw, 2, '#9aa0b0'); for (let k = 6; k < pw; k += 10) R(x + k, py + 3, 6, 4, '#3a4050'); for (let k = 10; k < pw - 10; k += 30) { R(x + k, py + 10, 3, 6, '#2a2a2a'); R(x + k + 4, py + 10, 3, 4, '#c83a2a'); }
        for (const lx of [8, pw - 18]) { R(x + lx, py + 12, 10, FLOOR - py - 12, INK); R(x + lx + 1, py + 12, 8, FLOOR - py - 12, '#7a7e8a'); for (let y = py + 20; y < FLOOR; y += 14) R(x + lx + 1, y, 8, 2, '#5a5e6a'); } if ((Q(t, 9) + px0(x)) % 11 === 0) B(x + pw - 6, py - 2, 3, '#9ae8ff'); });
    },
    frente(u, camera, t, home, fz) { D.chuva(t, fz >= 3 ? 150 : 100, 'rgba(170,200,255,.55)', 760, 4); for (let i = 0; i < 10; i++) { const k = (t * 2.4 + hsh(i)) % 1; if (k < .3) A_(.6 * (1 - k / .3), () => R(Math.round(hsh(i * 3 + Q(t, 2)) * W), FLOOR - 2, 6, 2, '#c8d8ff')); } }
  });
  const px0 = (x) => Math.abs(Math.round(x / 50));

  /* =====================================================================================================
     DOUTOR AÇO · Hospital São José, 2h30 da madrugada
     ===================================================================================================== */
  const VERDE = ['#0a3a2a', '#1a8a5a', '#5ae8a8', '#c8ffe8'];
  OC.registrarChefe('doutor', { kit: 'reeisBoss', vida: .85, dano: .85, hora: 2.5, efeito: 'doutor', cor: '#6affc0', corpo: 1, nomeY: 186,
    nome: 'Doutor Aço · O robô-cirurgião', lugar: 'Hospital São José · 2h30' }, {
    arte: 'o_b_doutor', escala: 1.4, alto: 160, ponta: [52, 86], faisca: ['#6affc0', '#ffffff'], fumo: '#a8c8b8',
    kinds: { 1: ['bisturis', 'dash', 'frascos', 'choque'], 2: ['seringas', 'bisturis', 'dash', 'frascos', 'choque', 'soro'], 3: ['cirurgia', 'seringas', 'bisturis', 'soro', 'dash', 'frascos', 'choque'] },
    aviso: { bisturis: 'BISTURIS! DESVIE DO LEQUE', seringas: 'SERINGAS! PULE A DE BAIXO', frascos: 'FRASCOS QUÍMICOS! SAIA DAS POÇAS', choque: 'DESFIBRILADOR! SAIA DO ALVO', soro: 'BOLSAS DE SORO CAINDO!', cirurgia: 'CIRURGIA! PULE A ONDA DO MONITOR', dash: 'MACA EM DISPARADA! USE O TURBO' },
    golpe(e, A) { const f = e.phase || 1, o = { dono: 'doutor' };
      switch (e.kind) {
        case 'bisturis': G.leque(e, A, { ...o, n: 3 + f * 2, v: 250, abre: .14, variante: 'bisturi', cor: '#e8f0f2' }); A.beep(600, .08, 'square', .015); return fim(e, .5);
        case 'seringas': G.linhas(e, A, { ...o, n: 6, v: 270, variante: 'seringa', passo: .22 }); A.beep(700, .15, 'triangle', .015); return fim(e, .95);
        case 'frascos': G.arco(e, A, { ...o, n: f >= 2 ? 3 : 2, variante: 'frasco', gap: 130, T: .9 }); G.minas(e, A, { ...o, n: f >= 2 ? 3 : 2, gap: 130, estilo: 'quimico', r: 50, delay: 1 }); A.beep(400, .12, 'square', .016); return fim(e, .7);
        case 'choque': G.pilares(e, A, { ...o, offs: f >= 3 ? [0, -150, 150] : [0], estilo: 'desfib', alt: 180, r: 36, passo: .2 }); A.beep(150, .25, 'sawtooth', .02); A.tremor(3); return fim(e, .85);
        case 'soro': G.chuva(e, A, { ...o, n: 6, variante: ['soro', 'comprimido'], gap: 90 }); A.beep(500, .1, 'triangle', .015); return fim(e, .7);
        case 'cirurgia': G.onda(e, A, { ...o, estilo: 'ecg', v: 230 }); G.pilares(e, A, { ...o, offs: [-200, 200], estilo: 'desfib', alt: 180, r: 30, delay: 1.1, dano: 14 }); A.beep(990, .2, 'square', .02); return fim(e, .9);
      } return false; },
    tiro(s, t) { const v = s.variante, a = Math.atan2(s.vy || 0, s.vx || 1);
      if (v === 'bisturi') { c().rotate(Math.round(a / (Math.PI / 4)) * Math.PI / 4); R(-9, -2, 10, 4, INK); R(-8, -1, 8, 2, '#3a8a6a'); R(1, -3, 10, 5, INK); R(2, -2, 8, 3, '#e8f0f2'); R(2, -2, 8, 1, '#ffffff'); R(9, -1, 2, 1, '#ffffff'); return; }
      if (v === 'seringa') { c().rotate(s.vx < 0 ? Math.PI : 0); R(-12, -4, 18, 8, INK); R(-11, -3, 14, 6, '#e8f0f2'); R(-9, -2, 8, 4, '#6affc0'); R(-14, -5, 3, 10, INK); R(6, -1, 8, 2, '#c8d2da'); R(13, -1, 1, 2, '#ffffff'); return; }
      if (v === 'frasco') { c().rotate(gira(t, s, 10)); R(-5, -6, 10, 12, INK); R(-4, -2, 8, 7, '#6affc0'); R(-4, -5, 8, 3, 'rgba(220,255,240,.6)'); R(-2, -9, 4, 4, INK); R(-1, -8, 2, 2, '#8a5a2a'); R(-3, 0, 2, 2, '#ffffff'); return; }
      if (v === 'soro') { c().rotate(Math.round(Math.sin(t * 6 + s.x) * 2) * .12); R(-6, -8, 12, 14, INK); R(-5, -7, 10, 12, 'rgba(220,240,255,.85)'); R(-5, -1, 10, 6, '#ffe8a0'); T('S', 0, -5, 1, '#3a6ab8'); R(-1, 6, 2, 5, '#c8d2da'); return; }
      if (v === 'comprimido') { c().rotate(gira(t, s, 12)); R(-7, -4, 14, 8, INK); R(-6, -3, 6, 6, '#e8402a'); R(0, -3, 6, 6, '#f2efe6'); R(-5, -3, 3, 1, '#ff8a6a'); return; }
    },
    chao: { quimico(h, chao, t, alt, lite, sobe) { const x0 = h.x - h.r, w = h.r * 2; R(x0, chao - 5, w, 5, '#0a3a2a'); R(x0 + 4, chao - 4, w - 8, 3, '#1a8a5a'); R(x0 + 8, chao - 4, w * .3, 1, '#c8ffe8');
      for (let i = 0; i < (lite ? 4 : 8); i++) { const k = (t * (1 + hsh(i) * .8) + hsh(i + h.x)) % 1, x = x0 + 6 + hsh(i * 3 + h.x) * (w - 12), y = chao - 4 - k * alt * sobe, s = 3 + (i % 3) * 2; A_(1 - k * .6, () => { R(x - s / 2, y - s / 2, s, s, VERDE[1 + (i % 3)]); R(x - s / 2, y - s / 2, 1, 1, '#ffffff'); }); }
      A_(.18, () => R(x0, chao - alt * sobe, w, alt * sobe, '#5ae8a8')); } },
    pilar: { desfib(h, b, t, idade) { const sobe = clamp(idade / .1, 0, 1), topo = b.chao - b.alt * sobe, f = Q(t, 18);
      for (const s of [-1, 1]) { const px = h.x + s * (b.w / 2 - 6); R(px - 7, topo - 2, 14, 18, INK); R(px - 6, topo - 1, 12, 16, '#e8e8f0'); R(px - 6, topo + 11, 12, 4, '#c83a2a'); R(px - 2, topo + 15, 4, b.chao - topo - 15, '#3a3a42'); }
      for (let k = 0; k < 3; k++) U.raio(h.x - b.w / 2 + 6, topo + 6 + k * 10, h.x + b.w / 2 - 6, topo + 30 + k * 20, f + k + h.x, k ? '#6affc0' : '#ffffff', 2);
      for (let k = 0; k < 3; k++) U.raio(h.x, topo + 20, h.x + (hsh(f + k) - .5) * b.w, b.chao, f * 3 + k, '#5ae8a8', 2); A_(.22, () => R(b.x0, topo, b.w, b.chao - topo, '#6affc0')); } },
    crista: { ecg(h, cx, dir, chao, t) { const pts = [[-13, 40], [-8, 40], [-5, 20], [-2, 56], [2, 4], [5, 44], [8, 40], [13, 40]]; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; L(cx + x0 * dir, chao - y0, cx + x1 * dir, chao - y1, '#0a3a2a', 4); } for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; L(cx + x0 * dir, chao - y0, cx + x1 * dir, chao - y1, '#6affc0', 2); } A_(.25, () => R(cx - 13, chao - 58, 26, 58, '#6affc0')); R(cx - 13, chao - 3, 26, 3, '#c8ffe8'); } },
    fundo(u, camera, t, home, fz) { const ox = D.paralaxe(camera, home, .3), o6 = D.paralaxe(camera, home, .6), pisca = fz >= 2 && Q(t, 9) % 13 === 0, verm = fz >= 3 && Q(t, 4) % 2;
      // parede: azulejo verde em baixo, tinta creme em cima, janelas com a noite e chuva fina
      R(0, 0, W, 300, '#c8c4a8'); for (let y = 0; y < 300; y += 5) R(0, y, W, 1, 'rgba(0,0,0,.03)'); R(0, 0, W, 26, '#9a9a88'); R(0, 26, W, 3, '#6a6a5a');
      for (let y = 180, r = 0; y < FLOOR - 58; y += 12, r++) for (let x = D.rep(ox, 12) - 12; x < W; x += 12) { R(x, y, 11, 11, (r + x / 12 | 0) % 2 ? '#5a9a7a' : '#4a8a6a'); R(x, y, 11, 1, '#7ab89a'); } R(0, 176, W, 4, '#2a5a4a');
      for (let i = -1; i < 6; i++) { const x = Math.round(D.rep(ox + i * 220, 1320) - 220 + 50); R(x - 3, 50, 96, 100, '#3a3a34'); R(x, 53, 90, 94, '#0a1020'); D.lua(x + 70, 80, 8, t); for (let k = 0; k < 10; k++) { const q = (t * 1.2 + hsh(k + i)) % 1; R(x + hsh(k * 3 + i) * 88, 53 + q * 90, 1, 4, 'rgba(160,190,230,.5)'); } R(x + 44, 53, 3, 94, '#3a3a34'); R(x, 98, 90, 3, '#3a3a34'); }
      D.placa(Math.round(W / 2 + ox * .5) - 70, 36, 140, 16, '#f2efe6', '#3a6ab8', 'SILÊNCIO · UTI', '#3a6ab8');
      { const x = Math.round(W * .2 + ox * .5); R(x - 18, 34, 36, 36, INK); R(x - 16, 36, 32, 32, '#f2efe6'); R(x - 1, 52, 2, 2, INK); L(x, 52, x, 40, INK, 1); L(x, 52, x + 8, 56, INK, 1); } // relógio 2h30
      // leitos com cortina, suporte de soro, monitor de batimento e armário
      for (let i = -1; i < 6; i++) { const x = Math.round(D.rep(o6 + i * 200, 1200) - 200), y = 360;
        R(x, 150, 140, 2, '#8a8c96'); for (let k = 0; k < 7; k++) { const sx = x + 4 + k * 10 + (i % 2 ? 60 : 0); R(sx, 152, 9, 150, k % 2 ? '#8ac8b8' : '#9ad8c8'); R(sx, 152, 1, 150, 'rgba(255,255,255,.3)'); }
        R(x + 10, y - 44, 110, 10, INK); R(x + 11, y - 43, 108, 8, '#f2efe6'); R(x + 11, y - 35, 108, 8, '#c8d2da'); R(x + 10, y - 62, 8, 30, INK); R(x + 112, y - 52, 8, 20, INK); R(x + 20, y - 52, 30, 10, '#ffffff'); for (const wx of [16, 104]) { R(wx + x, y - 26, 4, 22, '#8a8c96'); R(wx + x - 3, y - 6, 10, 6, INK); }
        const mx = x + 150, my = y - 120; R(mx - 2, my - 2, 44, 34, INK); R(mx, my, 40, 30, '#2a2a30'); R(mx + 3, my + 3, 34, 22, '#04140c'); const fase2 = (t * 30 + i * 7) % 34; for (let k = 0; k < 34; k++) { const d = (k - fase2 + 34) % 34, y2 = d === 10 ? -8 : d === 11 ? 6 : d === 12 ? -3 : 0; R(mx + 3 + k, my + 14 + y2, 1, 1, d < 18 ? '#6affc0' : '#1a5a3a'); } T(String(80 + (Q(t, 1) + i) % 30), mx + 30, my + 4, 1, '#6affc0'); R(mx + 18, my + 30, 4, 60, '#8a8c96');
        R(x + 128, y - 150, 2, 150, '#8a8c96'); R(x + 122, y - 152, 14, 2, '#8a8c96'); R(x + 118, y - 148, 10, 16, 'rgba(220,240,255,.8)'); R(x + 118, y - 140, 10, 8, '#ffe8a0'); }
      // luzes fluorescentes do teto (piscam na fase 2, sirene vermelha na fase 3)
      for (let i = -1; i < 6; i++) { const x = Math.round(D.rep(D.paralaxe(camera, home, .9) + i * 200, 1200) - 200), on = !(pisca && i % 2); R(x + 40, 29, 110, 8, INK); R(x + 42, 30, 106, 5, on ? '#e8fff4' : '#4a5a54'); if (on) A_(.06, () => { for (let k = 0; k < 5; k++) R(x + 30 - k * 10, 37 + k * 34, 130 + k * 20, 34, '#c8ffe8'); }); }
      if (verm) A_(.1, () => R(0, 0, W, H, '#ff2a2a'));
      D.chao(camera, 'piso', ['#d8dcd0', '#b8c0b0', '#f2f4ea', '#3a4a40']); D.pocas(camera, '#6affc0', t, 4, 31);
      D.limites(home, camera, (x) => { R(x - 14, FLOOR - 40, 28, 4, INK); L(x - 12, FLOOR - 36, x - 6, FLOOR, INK, 3); L(x + 12, FLOOR - 36, x + 6, FLOOR, INK, 3); R(x - 12, FLOOR - 54, 24, 18, INK); R(x - 11, FLOOR - 53, 22, 16, '#e8c020'); T('PISO', x, FLOOR - 51, 1, INK); T('MOLH', x, FLOOR - 44, 1, INK); });
      D.plats(home, camera, (x, py, pw) => { R(x - 2, py - 2, pw + 4, 12, INK); R(x, py, pw, 8, '#f2efe6'); R(x, py, pw, 2, '#ffffff'); R(x + 6, py + 2, 30, 4, '#c8d2da'); R(x, py + 8, pw, 4, '#8a8c96'); for (const lx of [10, pw - 14]) { R(x + lx, py + 12, 4, FLOOR - py - 20, '#8a8c96'); R(x + lx - 4, FLOOR - 8, 12, 8, INK); R(x + lx - 2, FLOOR - 6, 8, 4, '#4a4e56'); } L(x + 14, py + 40, x + pw - 14, py + 40, '#8a8c96', 2); });
    },
    frente(u, camera, t, home, fz) { D.fumaca(t, FLOOR - 70, 10, '#5ae8a8', fz >= 2 ? .12 : .06, camera, 22); for (let i = 0; i < 4; i++) { const k = (t * .12 + hsh(i * 3)) % 1, x = Math.round(D.rep(hsh(i) * W - camera * 1.2 + t * 30, W)), y = Math.round(80 + k * 300); c().save(); c().translate(x, y); c().rotate(Math.round(Math.sin(t * 2 + i) * 2) * .2); R(-7, -9, 14, 18, '#f2efe6'); for (let j = 0; j < 4; j++) R(-5, -6 + j * 4, 10, 1, '#8a8c96'); c().restore(); } }
  });

  /* =====================================================================================================
     MAJOR CHUMBO · Porto de Ilhéus, 1989, amanhecer
     ===================================================================================================== */
  const EXPL = ['#3a1a0a', '#c8401a', '#ffa02a', '#fff0a0'];
  OC.registrarChefe('chumbo', { kit: 'reeisBoss', vida: .85, dano: .9, hora: 5.6, efeito: 'chumbo', cor: '#d8b040', corpo: .9, nomeY: 176,
    nome: 'Major Chumbo · O comprador de guerra', lugar: 'Porto de Ilhéus · 1989' }, {
    arte: 'o_major', escala: 2.2, alto: 152, ponta: [52, 82], faisca: ['#ffd24a', '#ffffff'], fumo: '#6a6a5a',
    kinds: { 1: ['rajada', 'dash', 'granadas', 'morteiro'], 2: ['jipe', 'rajada', 'dash', 'granadas', 'morteiro', 'medalhas'], 3: ['bombardeio', 'jipe', 'rajada', 'medalhas', 'dash', 'granadas', 'morteiro'] },
    aviso: { rajada: 'RAJADA! DESVIE DO LEQUE', granadas: 'GRANADAS! SAIA DAS MARCAS', morteiro: 'MORTEIRO! SAIA DO ALVO', jipe: 'FOGO DO JIPE! PULE A BALA DE BAIXO', medalhas: 'MEDALHAS DE CHUMBO!', bombardeio: 'BOMBARDEIO! PULE A ONDA E SAIA DE BAIXO', dash: 'BAIONETA! USE O TURBO' },
    golpe(e, A) { const f = e.phase || 1, o = { dono: 'chumbo' };
      switch (e.kind) {
        case 'rajada': G.leque(e, A, { ...o, n: 3 + f * 2, v: 280, abre: .1, passo: .05, variante: 'bala', cor: '#ffe08a' }); A.beep(140, .2, 'square', .02); return fim(e, .7);
        case 'granadas': G.arco(e, A, { ...o, n: f >= 2 ? 3 : 2, variante: 'granada', gap: 140, T: 1 }); G.minas(e, A, { ...o, n: f >= 2 ? 3 : 2, gap: 140, estilo: 'explosao', r: 54, delay: 1.1 }); A.beep(300, .1, 'square', .016); return fim(e, .7);
        case 'morteiro': G.pilares(e, A, { ...o, offs: f >= 2 ? [0, -180, 180] : [0, 180 * (Math.random() < .5 ? -1 : 1)], estilo: 'morteiro', alt: 200, r: 38, passo: .25 }); A.beep(900, .6, 'triangle', .012); return fim(e, .9);
        case 'jipe': G.linhas(e, A, { ...o, n: 8, v: 320, variante: 'bala', passo: .14, alturas: [22, 112] }); A.beep(120, .4, 'square', .02); return fim(e, 1.1);
        case 'medalhas': G.leque(e, A, { ...o, n: 5, v: 200, abre: .22, variante: 'medalha', g: 120, cor: '#ffd24a' }); A.beep(700, .1, 'triangle', .015); return fim(e, .6);
        case 'bombardeio': G.chuva(e, A, { ...o, n: 7, variante: 'bomba', gap: 80, g: 300 }); G.onda(e, A, { ...o, estilo: 'explosao', v: 230, delay: .9 }); A.tremor(7); return fim(e, 1);
      } return false; },
    tiro(s, t) { const v = s.variante, a = Math.atan2(s.vy || 0, s.vx || 1);
      if (v === 'bala') { c().rotate(a); for (let i = 1; i <= 3; i++) A_(.5 - i * .14, () => R(-4 - i * 6, -1, 6, 2, '#ffe08a')); R(-5, -3, 10, 6, INK); R(-4, -2, 6, 4, '#d8b040'); R(2, -2, 3, 4, '#a87a2a'); R(-4, -2, 6, 1, '#fff0a0'); return; }
      if (v === 'granada') { c().rotate(gira(t, s, 10)); R(-6, -7, 12, 14, INK); R(-5, -6, 10, 12, '#5a6a3a'); for (let k = 0; k < 3; k++) R(-5, -4 + k * 4, 10, 1, '#3a4a2a'); R(-2, -10, 5, 4, INK); R(-1, -9, 3, 2, '#8a8c96'); R(3, -10, 2, 5, '#c8c8d0'); return; }
      if (v === 'medalha') { c().rotate(gira(t, s, 10) / 4); R(-3, -10, 6, 7, '#c83a2a'); R(-1, -10, 2, 7, '#e8c020'); R(-6, -4, 12, 12, INK); R(-5, -3, 10, 10, '#d8b040'); R(-3, -1, 6, 6, '#fff0a0'); R(-1, 1, 2, 2, '#a87a2a'); return; }
      if (v === 'bomba') { R(-5, -10, 10, 18, INK); R(-4, -9, 8, 16, '#4a5a3a'); R(-4, -9, 2, 16, '#6a7a5a'); R(-6, -12, 12, 4, INK); R(-5, -11, 4, 2, '#8a8c96'); R(1, -11, 4, 2, '#8a8c96'); R(-2, 6, 4, 4, '#c83a2a'); return; }
    },
    chao: { explosao(h, chao, t, alt, lite, sobe) { const x0 = h.x - h.r, w = h.r * 2, f = Q(t, 14); R(x0 + 6, chao - 4, w - 12, 4, '#1a1008');
      for (let k = 0; k < (lite ? 5 : 9); k++) { const s = 10 + hsh(k + f) * 14, x = h.x + (hsh(k * 3 + h.x) - .5) * w * .8, y = chao - 6 - hsh(k * 7) * alt * sobe * .8; R(x - s / 2, y - s / 2, s, s, EXPL[(k + f) % 4]); }
      for (let k = 0; k < 4; k++) R(h.x + (hsh(k + f) - .5) * w, chao - alt * sobe * hsh(k * 5 + f), 3, 3, '#3a3a3a'); } },
    pilar: { morteiro(h, b, t, idade) { const sobe = clamp(idade / .08, 0, 1), topo = b.chao - b.alt * sobe, f = Q(t, 14);
      for (let y = b.chao; y > topo; y -= 12) { const k = (b.chao - y) / b.alt, w = b.w * (1 - k * .4) * (.8 + .2 * hsh(y + f)); R(h.x - w / 2, y - 12, w, 12, EXPL[Math.min(3, Math.floor(k * 3 + (f + y) % 2))]); }
      for (let k = 0; k < 4; k++) { const s = 14 + k * 4; A_(.7, () => R(h.x - s / 2 + (hsh(k + f) - .5) * 20, topo - 10 - k * 8, s, s * .6, k % 2 ? '#4a4440' : '#6a6460')); } R(b.x0 - 8, b.chao - 5, b.w + 16, 5, '#2a1a0a'); } },
    crista: { explosao(h, cx, dir, chao, t) { const f = Q(t, 16); for (let k = 0; k < 5; k++) { const s = 12 + hsh(k + f) * 12; R(cx - s / 2 + (hsh(k * 3 + f) - .5) * 16, chao - 6 - k * 11 - s / 2, s, s, EXPL[(k + f) % 4]); } R(cx - 13, chao - 4, 26, 4, '#3a1a0a'); } },
    fundo(u, camera, t, home, fz) { const ox = D.paralaxe(camera, home, .1), o3 = D.paralaxe(camera, home, .3), o6 = D.paralaxe(camera, home, .6);
      D.ceu(['#2a2a5a', '#5a3a6a', '#a85a6a', '#e8806a', '#f8a85a', '#ffd88a'], 0, 250);
      const sx = Math.round(W * .7 + ox * .3); A_(.25, () => D.disco(sx, 250, 60, '#ffe8a0')); D.disco(sx, 250, 34, '#fff0b0'); D.disco(sx, 250, 28, '#fff8d8');
      for (let i = 0; i < 6; i++) { const x = Math.round(D.rep(t * 26 + i * 170 + ox, W + 60) - 30), y = 70 + i * 14 + Math.round(Math.sin(t * 3 + i) * 5), a = Q(t, 5 + i % 2) % 2; R(x - 6, y - a, 5, 2, '#f2efe6'); R(x + 1, y - a, 5, 2, '#f2efe6'); R(x - 1, y, 2, 2, '#c8c8c8'); } // gaivotas
      // mar com reflexo do sol
      for (let y = 250, i = 0; y < 330; y += 5, i++) { R(0, y, W, 5, ['#4a5a8a', '#3a4a7a', '#2e3e6a', '#24345a'][Math.min(3, i >> 2)]); for (let x = D.rep(ox * (1 + i * .1) + t * 8 * (i % 2 ? 1 : -1), 40) - 40; x < W; x += 40) R(x, y + 2, 14, 1, 'rgba(255,255,255,.12)'); A_(.6 - i * .03, () => R(sx - 30 + Math.round(Math.sin(t * 2 + i) * 6) + (i % 3) * 4, y + 1, 60 - i * 2, 2, '#ffd88a')); }
      // farol e navio de carga "DOURADO S.A."
      { const x = Math.round(W * .12 + ox * .6); R(x - 8, 180, 16, 70, '#e8e0cc'); for (let k = 0; k < 4; k++) R(x - 8, 186 + k * 16, 16, 6, '#c83a2a'); R(x - 10, 170, 20, 10, INK); R(x - 8, 172, 16, 6, Q(t, 2) % 2 ? '#fff0a0' : '#8a8a6a'); }
      { const x = Math.round(W * .45 + o3), y = 300, bal = Math.round(Math.sin(t * .8) * 2); R(x - 4, y - 30 + bal, 320, 34, INK); R(x, y - 28 + bal, 312, 30, '#2a3a4a'); R(x, y - 12 + bal, 312, 4, '#c83a2a'); T('DOURADO S.A.', x + 90, y - 24 + bal, 2, '#f2c94c');
        for (let k = 0; k < 5; k++) { R(x + 20 + k * 36, y - 52 + bal, 34, 22, INK); R(x + 21 + k * 36, y - 51 + bal, 32, 20, ['#c83a2a', '#3a6ab8', '#e8c020', '#5a9a4a', '#e87a2a'][k]); } R(x + 230, y - 80 + bal, 50, 50, INK); R(x + 232, y - 78 + bal, 46, 46, '#f2efe6'); for (let k = 0; k < 4; k++) R(x + 236 + k * 10, y - 70 + bal, 6, 5, '#3a4a6a'); R(x + 250, y - 100 + bal, 10, 22, '#2a2a2a'); D.fumaca(t, y - 130, 3, '#5a5a5a', .3, -x * 3, 12); }
      // portêiner (guindaste do porto) com container pendurado
      { const gx = Math.round(W * .78 + o6 * .8); D.trelica(gx - 60, 90, 14, 280, '#e8a020', 14); D.trelica(gx + 60, 90, 14, 280, '#e8a020', 14); D.trelica(gx - 200, 80, 340, 14, '#e8a020', 14); const cx = gx - 140 + Math.round(Math.sin(t * .5) * 3) * 4; R(cx, 94, 2, 120, '#2a2a2a'); R(cx + 30, 94, 2, 120, '#2a2a2a'); R(cx - 14, 214, 60, 30, INK); R(cx - 13, 215, 58, 28, '#3a6ab8'); for (let k = 0; k < 58; k += 5) R(cx - 13 + k, 215, 2, 28, '#2a5aa8'); }
      // containers empilhados e sacas de cacau
      for (let i = -1; i < 8; i++) { const x = Math.round(D.rep(o6 + i * 160, 1280) - 160); for (let k = 0; k < 3 - (i + 8) % 2; k++) { const y = 372 - k * 34, cor = ['#c83a2a', '#3a6ab8', '#e8a020', '#3a8a5a', '#8a4a2a', '#e8e0cc'][(i + 8 + k * 3) % 6]; R(x, y - 34, 120, 34, INK); R(x + 1, y - 33, 118, 32, cor); for (let j = 0; j < 118; j += 6) R(x + 1 + j, y - 33, 2, 32, 'rgba(0,0,0,.18)'); R(x + 1, y - 33, 118, 2, 'rgba(255,255,255,.25)'); if ((i + k) % 3 === 0) T('DRS', x + 60, y - 22, 2, '#f2efe6'); } }
      for (let k = 0; k < 9; k++) { const x = Math.round(W * .35 + o6 * 1.1 + (k % 4) * 22 + (k > 3 ? 11 : 0) + (k > 6 ? 11 : 0)), y = 372 - (k > 3 ? (k > 6 ? 36 : 18) : 0); R(x, y - 18, 22, 18, INK); R(x + 1, y - 17, 20, 16, '#b0905a'); T('CACAU', x + 11, y - 12, 1, '#5a3a1a'); }
      D.chao(camera, 'concreto', ['#7a7a74', '#5a5a54', '#9a9a90', '#2a2a28']); for (let x = D.rep(-camera, 80) - 80; x < W; x += 80) R(x, FLOOR - 20, 40, 4, '#e8c020'); D.pocas(camera, '#ffd88a', t, 4, 41);
      D.limites(home, camera, (x) => { R(x - 10, FLOOR - 26, 20, 26, INK); R(x - 9, FLOOR - 25, 18, 24, '#3a3a3a'); R(x - 12, FLOOR - 30, 24, 6, INK); R(x - 11, FLOOR - 29, 22, 4, '#5a5a5a'); for (let k = 0; k < 4; k++) R(x - 9 + k * 5, FLOOR - 18, 3, 3, '#c8b040'); });
      D.plats(home, camera, (x, py, pw) => { const cor = ['#c83a2a', '#3a6ab8', '#e8a020', '#3a8a5a'][(py / 64 | 0) % 4], ch = Math.min(FLOOR - py, 34); // container no andaime de ferro
        for (const lx of [6, pw - 14]) { R(x + lx, py + ch, 8, FLOOR - py - ch, INK); R(x + lx + 1, py + ch, 6, FLOOR - py - ch, '#c89a2a'); for (let y = py + ch + 8; y < FLOOR; y += 18) L(x + lx + 1, y, x + lx + 7, y + 12, '#8a6a1a', 1); } if (FLOOR - py - ch > 20) for (let y = py + ch + 20; y < FLOOR - 10; y += 40) { R(x + 6, y, pw - 12, 4, INK); R(x + 7, y + 1, pw - 14, 2, '#c89a2a'); }
        R(x - 1, py - 1, pw + 2, ch + 2, INK); R(x, py, pw, ch, cor); for (let j = 0; j < pw; j += 6) R(x + j, py + 4, 2, ch - 6, 'rgba(0,0,0,.2)'); R(x, py, pw, 3, 'rgba(255,255,255,.35)'); R(x, py + ch - 3, pw, 3, 'rgba(0,0,0,.3)'); R(x + pw - 18, py + 6, 4, ch - 10, '#2a2a2a'); R(x + pw - 12, py + 6, 4, ch - 10, '#2a2a2a'); T('DOURADO', x + pw / 2 - 8, py + 12, 1, '#f2efe6');
        for (let k = 0; k < 4; k++) R(x + hsh(k + py) * pw, py + 6 + hsh(k * 3 + py) * (ch - 10), 5, 3, '#8a4a1a'); });
    },
    frente(u, camera, t, home, fz) { D.fumaca(t, FLOOR - 40, 8, '#f2e8e0', .16, camera, 26); if (fz >= 2) D.fumaca(t, 60, 8, '#3a3434', .35, camera, 30);
      const x = Math.round(W - 90 - D.rep((camera - (home - W / 2)) * 1.3, 4000)); if (x > -100 && x < W) { R(x, H - 46, 60, 46, INK); R(x + 2, H - 44, 56, 44, '#6a5a3a'); for (let k = 0; k < 56; k += 7) R(x + 2 + k, H - 44, 1, 44, '#5a4a2a'); T('TNT', x + 30, H - 30, 2, '#c83a2a'); } }
  });

  function c() { return U.c; }
})();
