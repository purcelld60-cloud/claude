/* Da Roça Origens · arenas e golpes no motor da campanha 1, parte B:
   Braço-Mãe (fábrica Dourado Robótica), Vassourão (fazenda de cacau com a praga), Protótipo P-0 (Laboratório
   Consciência) e Augusto Dourado no Exo-Dourado (a oficina do Pontal pegando fogo, 1990). */
(() => {
  'use strict';
  const K = window.OrigensArenaKit, OC = window.OrigensC1; if (!K || !OC?.registrarChefe) return;
  const { U, G, D, R, L, B, A_, gira, rastro } = K, { W, H, FLOOR, TAU, clamp, hsh, Q, INK, ACO, OURO } = U;
  const T = (...a) => U.texto(...a), fim = (e, d) => U.fim(e, d), c = () => U.c;
  const FOGO = ['#6a0e06', '#d8381a', '#ff8a1a', '#ffd84a'];

  /* =====================================================================================================
     BRAÇO-MÃE · Fábrica Dourado Robótica, linha de montagem, 13h
     ===================================================================================================== */
  OC.registrarChefe('braco', { kit: 'giant', vida: .82, dano: .85, hora: 13, efeito: 'braco', cor: '#ffc040', corpo: .85, nomeY: 206,
    nome: 'Braço-Mãe · A linha de montagem', lugar: 'Fábrica Dourado Robótica' }, {
    arte: 'o_b_braco', escala: 1.5, alto: 180, ponta: [78, 120], faisca: ['#ffc040', '#bff6ff'], fumo: '#8a8c96',
    kinds: { 1: ['rebites', 'dash', 'garra', 'solda'], 2: ['caixas', 'rebites', 'dash', 'garra', 'solda', 'esteira'], 3: ['serra', 'caixas', 'rebites', 'esteira', 'dash', 'garra', 'solda'] },
    aviso: { rebites: 'REBITADEIRA! DESVIE DO LEQUE', garra: 'GARRA HIDRÁULICA! SAIA DO ALVO', solda: 'PONTOS DE SOLDA! SAIA DAS MARCAS', caixas: 'CAIXAS DA ESTEIRA CAINDO!', esteira: 'PEÇAS NA ESTEIRA! PULE A DE BAIXO', serra: 'SERRA CIRCULAR! PULE A ONDA', dash: 'BRAÇO NO TRILHO! USE O TURBO' },
    golpe(e, A) { const f = e.phase || 1, o = { dono: 'braco' };
      switch (e.kind) {
        case 'rebites': G.leque(e, A, { ...o, n: 4 + f * 2, v: 250, abre: .12, variante: 'rebite', cor: '#ffc040' }); A.beep(160, .12, 'square', .02); return fim(e, .5);
        case 'garra': G.pilares(e, A, { ...o, offs: f >= 2 ? [0, 200 * (Math.random() < .5 ? -1 : 1)] : [0], estilo: 'garra', alt: 190, r: 44, passo: .2, dano: 17 }); A.tremor(5); A.beep(90, .2, 'sawtooth', .02); return fim(e, .85);
        case 'solda': G.minas(e, A, { ...o, n: f >= 3 ? 4 : 3, gap: f >= 3 ? 115 : 140, estilo: 'solda', r: 52 }); A.beep(1200, .15, 'sawtooth', .01); return fim(e, .5);
        case 'caixas': G.chuva(e, A, { ...o, n: 6, variante: ['caixa', 'cabeca'], gap: 90 }); A.beep(300, .1, 'triangle', .015); return fim(e, .7);
        case 'esteira': G.linhas(e, A, { ...o, n: 6, v: 240, variante: 'peca', passo: .26, sai: 60 }); A.beep(200, .25, 'square', .015); return fim(e, 1);
        case 'serra': G.onda(e, A, { ...o, estilo: 'serra', v: 240 }); G.onda(e, A, { ...o, estilo: 'serra', v: 240, delay: 1.3 }); A.beep(1500, .4, 'sawtooth', .01); return fim(e, 1);
      } return false; },
    tiro(s, t) { const v = s.variante, a = Math.atan2(s.vy || 0, s.vx || 1);
      if (v === 'rebite') { c().rotate(a); rastro(s, '#ffc040'); R(-6, -4, 10, 8, INK); R(-5, -3, 8, 6, ACO[2]); R(-5, -3, 8, 2, ACO[3]); R(4, -6, 5, 12, INK); R(5, -5, 3, 10, ACO[3]); return; }
      if (v === 'caixa') { c().rotate(gira(t, s, 6) / 4); R(-9, -8, 18, 16, INK); R(-8, -7, 16, 14, '#b08a5a'); R(-8, -7, 16, 2, '#d8b07a'); R(-1, -7, 2, 14, '#8a6a3a'); T('D', 0, -2, 1, '#5a3a1a'); return; }
      if (v === 'cabeca') { c().rotate(gira(t, s, 10)); R(-8, -7, 16, 14, INK); R(-7, -6, 14, 12, ACO[2]); R(-7, -6, 14, 2, ACO[3]); R(-5, -2, 4, 3, '#ff3a2a'); R(1, -2, 4, 3, '#ff3a2a'); R(-1, -10, 2, 4, INK); return; }
      if (v === 'peca') { c().rotate(gira(t, s, 12)); R(-7, -7, 14, 14, INK); R(-6, -6, 12, 12, OURO[2]); R(-6, -6, 12, 2, OURO[3]); for (const [dx, dy] of [[-2, -10], [-2, 7], [-10, -2], [7, -2]]) R(dx, dy, 4, 3, OURO[1]); R(-2, -2, 4, 4, INK); return; }
    },
    chao: { solda(h, chao, t, alt, lite, sobe) { const x0 = h.x - h.r, w = h.r * 2, f = Q(t, 20); R(x0 + 4, chao - 4, w - 8, 4, '#2a2a30'); R(h.x - 3, chao - 6, 6, 4, '#ffffff'); A_(.5 + .4 * (f % 2), () => B(h.x, chao - 4, 8, '#bff6ff'));
      for (let i = 0; i < (lite ? 6 : 12); i++) { const k = (t * 2 + hsh(i + h.x)) % 1, ang = -Math.PI / 2 + (hsh(i * 3 + f) - .5) * 2.4, d = k * alt * sobe; R(h.x + Math.cos(ang) * d, chao - 4 + Math.sin(ang) * d + k * k * 20, 2, 2, i % 3 ? '#ffe08a' : '#ffffff'); } A_(.15, () => R(x0, chao - alt * sobe, w, alt * sobe, '#ffc040')); } },
    pilar: { garra(h, b, t, idade) { const sobe = clamp(idade / .1, 0, 1), topo = b.chao - b.alt * sobe, cx = h.x;
      R(cx - b.w / 2, b.chao - 6, b.w, 6, INK); for (let k = 0; k < b.w; k += 10) R(cx - b.w / 2 + k, b.chao - 5, 5, 4, '#e8c020');
      for (let y = b.chao - 6, i = 0; y > topo + 40; y -= 14, i++) { const w = i % 2 ? 18 : 24; R(cx - w / 2 - 1, y - 13, w + 2, 14, INK); R(cx - w / 2, y - 12, w, 12, i % 2 ? '#e8a020' : '#ffc040'); R(cx - w / 2, y - 12, w, 2, '#fff0a0'); R(cx - 2, y - 10, 4, 8, '#8a8c96'); }
      U.placa(cx - b.w / 2 + 4, topo + 22, b.w - 8, 18, ACO, { riv: true }); const ab = Math.round(Math.max(0, 1 - idade * 3) * 6);
      for (const s of [-1, 1]) { R(cx + s * (8 + ab) - 5, topo, 10, 24, INK); R(cx + s * (8 + ab) - 4, topo + 1, 8, 22, ACO[3]); R(cx + s * (4 + ab) - 3, topo - 2, 6, 6, INK); } } },
    crista: { serra(h, cx, dir, chao, t) { c().save(); c().translate(Math.round(cx), chao - 22); c().rotate(Q(t, 16) % 4 * Math.PI / 2 * dir); R(-20, -20, 40, 40, 'rgba(0,0,0,0)'); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; R(Math.cos(a) * 18 - 3, Math.sin(a) * 18 - 3, 6, 6, INK); R(Math.cos(a) * 18 - 2, Math.sin(a) * 18 - 2, 4, 4, '#e8e8f0'); } D.disco(0, 0, 18, INK); D.disco(0, 0, 16, '#c8c8d0'); D.disco(0, 0, 6, '#8a8c96'); R(-2, -2, 4, 4, INK); R(-14, -2, 6, 2, '#ffffff'); c().restore(); for (let i = 0; i < 5; i++) R(cx - dir * (14 + i * 4), chao - 6 - hsh(i + Q(t, 16)) * 16, 2, 2, '#ffe08a'); } },
    fundo(u, camera, t, home, fz) { const ox = D.paralaxe(camera, home, .2), o5 = D.paralaxe(camera, home, .5), o7 = D.paralaxe(camera, home, .75), alarme = fz >= 3 && Q(t, 4) % 2;
      // galpão: chapa ondulada, janelões de grade com o sol do meio-dia, painel de meta
      R(0, 0, W, FLOOR - 58, '#5a5e66'); for (let x = D.rep(ox, 10) - 10; x < W; x += 10) { R(x, 0, 5, FLOOR - 58, '#6a6e78'); R(x, 0, 1, FLOOR - 58, '#7a7e88'); } R(0, 300, W, FLOOR - 358, 'rgba(20,20,26,.35)');
      for (let i = -1; i < 6; i++) { const x = Math.round(D.rep(ox + i * 230, 1380) - 230 + 40); R(x - 3, 40, 146, 110, INK); R(x, 43, 140, 104, '#c8e0f0'); for (let k = 0; k < 140; k += 20) R(x + k, 43, 2, 104, '#3a3e46'); for (let k = 0; k < 104; k += 26) R(x, 43 + k, 140, 2, '#3a3e46'); A_(.08, () => { for (let k = 0; k < 6; k++) R(x + k * 8, 150 + k * 26, 140, 26, '#fff8e0'); }); }
      { const x = Math.round(W / 2 + ox * .5); D.placa(x - 120, 160, 240, 40, '#1a1a1e', '#ffc040', '', '#fff'); T('DOURADO ROBÓTICA', x, 166, 2, '#ffc040'); T('META: 1000 ROBÔS · FEITO: ' + (900 + Q(t, 2) % 99), x, 184, 1, '#5ae85a'); }
      R(0, 220, W, 8, '#e8c020'); for (let x = D.rep(ox, 24) - 24; x < W; x += 24) R(x, 220, 12, 8, '#22252a');
      // trilho do teto com corpos de robô pendurados andando
      R(0, 236, W, 6, INK); R(0, 237, W, 4, '#8a8c96');
      for (let i = -1; i < 9; i++) { const x = Math.round(D.rep(o5 + i * 120 + t * 30, 1080) - 120), y = 242; R(x - 1, y, 2, 18, '#2a2a2a'); R(x - 14, y + 18, 28, 30, INK); R(x - 13, y + 19, 26, 28, (i + 9) % 3 ? ACO[2] : OURO[2]); R(x - 9, y + 23, 18, 10, '#3a3e46'); R(x - 10, y + 48, 7, 16, INK); R(x + 3, y + 48, 7, 16, INK); if ((i + 9) % 2) { R(x - 7, y + 26, 3, 3, '#ff3a2a'); R(x + 4, y + 26, 3, 3, '#ff3a2a'); } }
      // esteira com braços de solda
      const ey = 372; R(0, ey - 20, W, 22, INK); R(0, ey - 19, W, 6, '#3a3e46'); for (let x = D.rep(o7 - t * 60, 12) - 12; x < W; x += 12) R(x, ey - 19, 6, 6, '#22252a'); R(0, ey - 13, W, 14, '#5a5e66'); for (let x = D.rep(o7, 40) - 40; x < W; x += 40) { R(x + 16, ey - 13, 8, 14, INK); D.disco(x + 20, ey - 6, 5, '#8a8c96'); }
      for (let i = -1; i < 10; i++) { const x = Math.round(D.rep(o7 + i * 110 - t * 60, 1100) - 110); R(x, ey - 36, 26, 16, INK); R(x + 1, ey - 35, 24, 14, ['#b08a5a', OURO[2], ACO[2]][(i + 10) % 3]); }
      for (let i = -1; i < 4; i++) { const x = Math.round(D.rep(o7 + i * 330, 1320) - 330 + 160), a = Math.sin(t * 3 + i) * .4; R(x - 12, ey - 26, 24, 8, INK); R(x - 10, ey - 25, 20, 6, '#ffc040'); const ex = x + Math.sin(a) * 40, ey2 = ey - 90; L(x, ey - 26, x + Math.sin(a) * 20, ey - 70, '#ffc040', 6); L(x + Math.sin(a) * 20, ey - 70, ex, ey2 + 40, '#e8a020', 5); R(ex - 4, ey2 + 38, 8, 14, INK); if ((Q(t, 12) + i) % 3) { B(ex, ey2 + 56, 4, '#ffffff'); for (let k = 0; k < 4; k++) R(ex + (hsh(k + Q(t, 12)) - .5) * 30, ey2 + 56 + hsh(k * 3 + Q(t, 12)) * 20, 2, 2, '#ffe08a'); } }
      // canos de vapor
      for (let x = D.rep(o5 * 1.2, 300) - 300; x < W; x += 300) { R(x + 40, 150, 10, 200, INK); R(x + 41, 150, 8, 200, '#8a6a4a'); R(x + 41, 150, 2, 200, '#b08a6a'); if (Q(t, 3) % 4 === 0) A_(.4, () => R(x + 50, 200, 20, 10, '#e8e8e8')); }
      if (alarme) { A_(.1, () => R(0, 0, W, H, '#ff3a2a')); }
      D.chao(camera, 'chapa', ['#4a4e56', '#3a3e46', '#7a7e88', '#1a1c20']); for (let x = D.rep(-camera, 60) - 60; x < W; x += 60) { R(x, FLOOR - 58, 30, 4, '#e8c020'); R(x + 30, FLOOR - 58, 30, 4, '#22252a'); }
      D.limites(home, camera, (x) => { R(x - 8, FLOOR - 50, 16, 50, INK); for (let k = 0; k < 6; k++) R(x - 7, FLOOR - 49 + k * 8, 14, 8, k % 2 ? '#22252a' : '#e8c020'); R(x - 10, FLOOR - 54, 20, 5, INK); R(x - 6, FLOOR - 58, 12, 4, alarme ? '#ff3a2a' : '#ff8a2a'); });
      D.plats(home, camera, (x, py, pw) => { R(x - 2, py - 2, pw + 4, 8, INK); R(x, py, pw, 4, '#8a8c96'); for (let k = 0; k < pw; k += 4) R(x + k, py + 4, 2, 2, '#3a3e46'); R(x, py - 16, 2, 16, '#e8c020'); R(x + pw - 2, py - 16, 2, 16, '#e8c020'); R(x, py - 16, pw, 2, '#e8c020'); for (let k = 12; k < pw; k += 24) R(x + k, py - 16, 2, 16, '#e8c020');
        for (const lx of [8, pw - 14]) { R(x + lx, py + 6, 6, FLOOR - py - 6, '#3a3e46'); for (let y = py + 12; y < FLOOR; y += 16) L(x + lx, y, x + lx + 6, y + 8, '#5a5e66', 1); } });
    },
    frente(u, camera, t, home, fz) { for (let i = 0; i < 16; i++) { const k = (t * .9 + hsh(i)) % 1; A_(1 - k, () => R(Math.round(D.rep(hsh(i * 7) * W * 1.3 - camera, W)), Math.round(FLOOR - 120 + k * 120 + k * k * 40), 2, 2, i % 3 ? '#ffe08a' : '#ffffff')); }
      const gx = Math.round(D.rep(-camera * 1.2 + t * 40, W + 300) - 150); R(gx, 0, 3, 40, '#2a2a2a'); R(gx - 10, 40, 23, 10, INK); L(gx + 1, 50, gx - 6, 66, '#2a2a2a', 4); L(gx + 1, 50, gx + 8, 66, '#2a2a2a', 4); }
  });

  /* =====================================================================================================
     VASSOURÃO · Fazenda Boa Esperança, meia-noite, a praga roxa no cacau
     ===================================================================================================== */
  const ROXO = ['#2a0e3a', '#5c3c88', '#8858c6', '#c89aff'];
  OC.registrarChefe('vassourao', { kit: 'giant', vida: .82, dano: .85, hora: 23.2, efeito: 'vassourao', cor: '#c080ff', corpo: .85, nomeY: 214,
    nome: 'Vassourão · A mãe da praga', lugar: 'Fazenda Boa Esperança' }, {
    arte: 'o_b_vassourao', escala: 1.45, alto: 188, ponta: [70, 110], faisca: ['#c89aff', '#e8ffb0'], fumo: '#5c3c88',
    kinds: { 1: ['esporos', 'dash', 'raizes', 'praga'], 2: ['enxame', 'esporos', 'dash', 'raizes', 'praga', 'chuvaRoxa'], 3: ['casulo', 'enxame', 'esporos', 'chuvaRoxa', 'dash', 'raizes', 'praga'] },
    aviso: { esporos: 'ESPOROS! DESVIE DO LEQUE', raizes: 'RAÍZES! SAIA DO ALVO', praga: 'PRAGA NO CHÃO! SAIA DAS MARCAS', enxame: 'ENXAME DE MOSQUITO DE FERRO! PULE O DE BAIXO', chuvaRoxa: 'VASSOURAS CAINDO DO CACAUEIRO!', casulo: 'CASULO ESTOUROU! PULE A ONDA', dash: 'ARRASTÃO DE GALHO! USE O TURBO' },
    golpe(e, A) { const f = e.phase || 1, o = { dono: 'vassourao' };
      switch (e.kind) {
        case 'esporos': G.leque(e, A, { ...o, n: 4 + f * 2, v: 190, abre: .18, variante: 'esporo', cor: '#c89aff' }); A.beep(220, .2, 'triangle', .02); return fim(e, .55);
        case 'raizes': G.pilares(e, A, { ...o, offs: f >= 2 ? [0, -170, 170] : [0], estilo: 'raiz', alt: 170, r: 38, passo: .22 }); A.tremor(4); A.beep(70, .3, 'sawtooth', .02); return fim(e, .9);
        case 'praga': G.minas(e, A, { ...o, n: f >= 3 ? 4 : 3, gap: f >= 3 ? 115 : 140, estilo: 'praga', r: 54 }); A.beep(180, .15, 'square', .015); return fim(e, .5);
        case 'enxame': G.linhas(e, A, { ...o, n: 8, v: 230, variante: 'mosquito', passo: .18 }); A.beep(900, .4, 'sawtooth', .008); return fim(e, 1.1);
        case 'chuvaRoxa': G.chuva(e, A, { ...o, n: 7, variante: ['vassoura', 'cacau'], gap: 80 }); A.beep(300, .12, 'triangle', .015); return fim(e, .75);
        case 'casulo': G.onda(e, A, { ...o, estilo: 'roxa', v: 220 }); G.pilares(e, A, { ...o, offs: [-230, 230], estilo: 'raiz', alt: 150, r: 32, delay: 1.1, dano: 14 }); A.tremor(6); return fim(e, .9);
      } return false; },
    tiro(s, t) { const v = s.variante;
      if (v === 'esporo') { const f = Q(t, 8) % 2; A_(.35, () => R(-8, -8, 16, 16, '#8858c6')); R(-5, -6, 10, 12, ROXO[2]); R(-6, -5, 12, 10, ROXO[2]); R(-3, -4, 6, 8, ROXO[3]); R(-2, -3, 2, 2, '#ffffff'); R(-8 + f * 2, -1, 2, 2, '#e8ffb0'); R(6 - f * 2, 2, 2, 2, '#e8ffb0'); return; }
      if (v === 'mosquito') { c().scale(s.vx < 0 ? -1 : 1, 1); const a = Q(t, 24) % 2; R(-7, -2, 12, 5, INK); R(-6, -1, 10, 3, '#5a5e66'); R(4, -3, 5, 5, INK); R(5, -2, 3, 3, '#ff3a2a'); R(8, 0, 6, 1, '#8a8c96'); A_(.7, () => { R(-4, -8 + a * 2, 8, 5 - a * 2, '#c8d8e8'); }); R(-5, 3, 1, 4, INK); R(0, 3, 1, 4, INK); return; }
      if (v === 'vassoura') { c().rotate(gira(t, s, 8)); R(-1, -10, 3, 12, INK); R(0, -9, 1, 10, '#6a4a2a'); for (let k = 0; k < 5; k++) { R(-6 + k * 3, 0, 2, 9, INK); R(-6 + k * 3, 0, 1, 8, ROXO[2 + k % 2]); } return; }
      if (v === 'cacau') { c().rotate(gira(t, s, 8) / 2); R(-6, -9, 12, 18, INK); R(-5, -8, 10, 16, '#c8901a'); for (let k = 0; k < 3; k++) R(-4 + k * 3, -8, 1, 16, '#8a5a1a'); R(-5, 2, 10, 6, ROXO[1]); R(-4, 3, 3, 2, ROXO[3]); return; }
    },
    chao: { praga(h, chao, t, alt, lite, sobe) { const x0 = h.x - h.r, w = h.r * 2; R(x0 + 2, chao - 5, w - 4, 5, ROXO[0]); for (let k = 0; k < w - 8; k += 6) R(x0 + 4 + k, chao - 6 - (k % 3), 4, 3, ROXO[1 + (k / 6) % 2 | 0]);
      for (let i = 0; i < (lite ? 4 : 8); i++) { const k = (t * (.7 + hsh(i) * .6) + hsh(i + h.x)) % 1, x = x0 + 6 + hsh(i * 3 + h.x) * (w - 12) + Math.sin(t * 3 + i) * 4, y = chao - 4 - k * alt * sobe; A_(1 - k, () => R(x, y, 3, 3, i % 3 ? ROXO[3] : '#e8ffb0')); }
      for (let k = 0; k < 3; k++) { const px = x0 + 10 + k * (w - 20) / 2, hh = Math.round(12 * sobe); R(px - 1, chao - hh, 3, hh, '#4a3a1a'); R(px - 4, chao - hh - 6, 8, 7, ROXO[2]); R(px - 3, chao - hh - 5, 3, 2, ROXO[3]); } } },
    pilar: { raiz(h, b, t, idade) { const sobe = clamp(idade / .12, 0, 1), topo = b.chao - b.alt * sobe;
      for (let k = 0; k < 3; k++) { let x = h.x + (k - 1) * b.w * .3; for (let y = b.chao; y > topo + k * 14; y -= 6) { const w = Math.max(3, Math.round((b.w * .34) * (1 - (b.chao - y) / b.alt * .8))); x += Math.round(Math.sin(y * .08 + k * 2 + t * 2) * 1.5); R(x - w / 2 - 1, y - 6, w + 2, 6, INK); R(x - w / 2, y - 6, w, 6, k === 1 ? '#5a3a1a' : '#4a2e14'); R(x - w / 2, y - 6, 1, 6, '#7a5a3a'); if ((y / 6 | 0) % 7 === k) { R(x + w / 2, y - 8, 6, 3, ROXO[2]); R(x + w / 2 + 4, y - 10, 3, 3, ROXO[3]); } } }
      R(b.x0 - 6, b.chao - 5, b.w + 12, 5, '#3a2a1a'); for (let k = 0; k < 6; k++) R(b.x0 + hsh(k + h.x) * b.w, b.chao - 8 - (idade < .3 ? idade * 60 * hsh(k * 3) : 0), 4, 3, '#5a4a2a'); } },
    crista: { roxa(h, cx, dir, chao, t) { const f = Q(t, 12); for (let k = 0; k < 6; k++) { const s = 8 + hsh(k + f) * 10, y = chao - 6 - k * 9; R(cx - s / 2 + (hsh(k * 3 + f) - .5) * 12 - dir * k * 2, y - s / 2, s, s, ROXO[1 + (k + f) % 3]); } R(cx - 13, chao - 4, 26, 4, ROXO[0]); for (let i = 0; i < 4; i++) R(cx + (hsh(i + f) - .5) * 26, chao - 30 - hsh(i * 7 + f) * 30, 2, 2, '#e8ffb0'); } },
    fundo(u, camera, t, home, fz) { const ox = D.paralaxe(camera, home, .1), o3 = D.paralaxe(camera, home, .3), o6 = D.paralaxe(camera, home, .6), inf = Math.min(1, (fz - 1) * .5);
      D.ceu(['#05040e', '#0c0818', '#140c24', '#1c1030', '#26143a'], 0, 300); D.estrelas(90, 220, t, 5); D.lua(Math.round(W * .78 + ox * .2), 80, 30, t);
      A_(.4, () => D.fumaca(t, 160, 10, ROXO[1], .5, camera, 8));
      // morros e barcaça (casa de secar cacau com o teto que corre)
      for (let x = 0; x < W; x += 4) { const h2 = 50 + Math.sin((x - o3) * .008) * 26 + Math.sin((x - o3) * .021) * 12; R(x, 300 - h2, 4, h2, '#0e1410'); }
      { const x = Math.round(W * .3 + o3 * 1.2), y = 300; R(x, y - 60, 160, 60, '#2a1a10'); for (let k = 0; k < 160; k += 8) R(x + k, y - 60, 1, 60, '#3a2418'); R(x - 10, y - 74, 180, 14, INK); R(x - 8 + Math.round(Math.sin(t * .2) * 6), y - 72, 176, 10, '#3a3e46'); for (let k = 0; k < 176; k += 8) R(x - 8 + k, y - 72, 3, 10, '#4a4e56'); for (let k = 0; k < 6; k++) R(x + 20 + k * 22, y - 40, 12, 10, (Q(t, 2) + k) % 4 ? '#ffb040' : '#8a5a2a'); T('BOA ESPERANÇA', x + 80, y - 56, 1, '#c8a878'); }
      // cacaueiros com os frutos e a vassoura-de-bruxa (galho seco roxo)
      for (let i = -1; i < 9; i++) { const x = Math.round(D.rep(o6 + i * 130, 1170) - 130), y = 380, bal = Math.round(Math.sin(t * 1.2 + i) * 2);
        R(x + 40, y - 120, 12, 120, '#3a2414'); R(x + 41, y - 120, 3, 120, '#5a3a20'); L(x + 46, y - 90, x + 16, y - 130, '#3a2414', 6); L(x + 46, y - 100, x + 86, y - 140, '#3a2414', 6);
        for (let k = 0; k < 22; k++) { const lx = x + hsh(k + i * 22) * 110 - 6 + bal, ly = y - 190 + hsh(k * 3 + i) * 80; R(lx, ly, 22, 12, k % 3 ? '#1a3a1a' : '#24482a'); R(lx + 2, ly, 10, 2, '#3a6a3a'); }
        for (let k = 0; k < 4; k++) { const fx = x + 30 + k * 10, fy = y - 70 - (k % 2) * 30, ruim = hsh(k + i * 4) < .3 + inf * .5; R(fx - 4, fy - 8, 9, 16, INK); R(fx - 3, fy - 7, 7, 14, ruim ? ROXO[1] : '#e8a020'); R(fx - 2, fy - 7, 2, 14, ruim ? ROXO[2] : '#ffd84a'); }
        if (hsh(i * 9) < .5 + inf * .5) { for (let k = 0; k < 6; k++) L(x + 70, y - 150, x + 60 + k * 6, y - 175 + (k % 2) * 6, ROXO[2], 2); } }
      // vaga-lumes e mosquitos de ferro
      for (let i = 0; i < 24; i++) { const x = Math.round(D.rep(hsh(i) * W + Math.sin(t * .7 + i) * 30 + o6 * .5, W)), y = Math.round(200 + hsh(i * 3) * 150 + Math.cos(t + i) * 10); if ((Q(t, 4) + i) % 5) R(x, y, 2, 2, i % 4 ? '#e8ffb0' : ROXO[3]); }
      D.chao(camera, 'terra', ['#2a1c10', '#1a1208', '#3a2a1a', '#0e0804']); for (let i = 0; i < 30; i++) { const x = Math.round(D.rep(hsh(i * 5) * 2600 - camera, W)), y = FLOOR - 52 + Math.round(hsh(i) * 46); R(x, y, 7, 3, i % 4 ? '#3a4a1a' : ROXO[1]); R(x + 1, y, 3, 1, '#5a6a2a'); }
      A_(.12 + inf * .1, () => R(0, FLOOR - 58, W, 58, ROXO[1]));
      D.limites(home, camera, (x) => { R(x - 4, FLOOR - 60, 8, 60, INK); R(x - 3, FLOOR - 59, 6, 58, '#6a4a2a'); R(x - 3, FLOOR - 44, 26 * Math.sign(x - W / 2 || 1), 3, '#6a4a2a'); R(x - 8, FLOOR - 74, 16, 14, INK); R(x - 6, FLOOR - 72, 12, 10, (Q(t, 4) % 5) ? '#ffb040' : '#c87a20'); A_(.2, () => R(x - 20, FLOOR - 84, 40, 34, '#ffb040')); });
      D.plats(home, camera, (x, py, pw) => { R(x - 2, py - 2, pw + 4, 10, INK); R(x, py, pw, 8, '#6a4a2a'); for (let k = 0; k < pw; k += 6) R(x + k, py, 3, 8, '#7a5a32'); for (let k = 4; k < pw - 8; k += 9) { R(x + k, py - 5, 7, 5, '#5a3a1a'); R(x + k + 1, py - 5, 3, 2, '#8a6a3a'); } for (const lx of [8, pw - 16]) { R(x + lx, py + 8, 8, FLOOR - py - 8, INK); R(x + lx + 1, py + 8, 6, FLOOR - py - 8, '#5a3a1a'); } L(x + 12, py + 30, x + pw - 12, FLOOR - 20, '#4a2e14', 2); });
    },
    frente(u, camera, t, home, fz) { for (let i = 0; i < (fz >= 3 ? 50 : 30); i++) { const k = (t * (.06 + hsh(i) * .06) + hsh(i * 5)) % 1, x = Math.round(D.rep(hsh(i * 3) * W * 1.4 - camera * 1.1 + Math.sin(t * 1.3 + i) * 20, W)), y = Math.round(FLOOR - k * 420); A_(.8, () => R(x, y, 2 + (i % 3 === 0), 2, i % 4 ? ROXO[3] : '#e8ffb0')); }
      A_(.12, () => D.fumaca(t, FLOOR - 50, 10, ROXO[2], .6, camera, 14)); }
  });

  /* =====================================================================================================
     PROTÓTIPO P-0 · Laboratório Consciência, debaixo da fábrica, 1h da manhã
     ===================================================================================================== */
  const CIANO = ['#04141c', '#0a4a5a', '#2ac8e8', '#bff6ff'];
  OC.registrarChefe('p0', { kit: 'reeisBoss', vida: .85, dano: .85, hora: 1, efeito: 'p0', cor: '#fff0a0', corpo: .95, nomeY: 186,
    nome: 'Protótipo P-0 · A primeira cópia de um homem', lugar: 'Laboratório Consciência' }, {
    arte: 'o_b_p0', escala: 1.4, alto: 160, ponta: [30, 88], faisca: ['#fff0a0', '#2ac8e8'], fumo: '#2a3a4a',
    kinds: { 1: ['eco', 'dash', 'holograma', 'sobrecarga'], 2: ['cartoes', 'eco', 'dash', 'holograma', 'sobrecarga', 'bits'], 3: ['falha', 'cartoes', 'eco', 'bits', 'dash', 'holograma', 'sobrecarga'] },
    aviso: { eco: 'ECO DA MEMÓRIA! DESVIE DO LEQUE', holograma: 'HOLOGRAMAS! SAIA DAS MARCAS', sobrecarga: 'SOBRECARGA! SAIA DA COLUNA', cartoes: 'CARTÕES PERFURADOS CAINDO!', bits: 'BITS! PULE O DE BAIXO', falha: 'FALHA GERAL! PULE A ONDA', dash: 'SALTO DE CÓPIA! USE O TURBO' },
    golpe(e, A) { const f = e.phase || 1, o = { dono: 'p0' };
      switch (e.kind) {
        case 'eco': G.leque(e, A, { ...o, n: 3 + f * 2, v: 230, variante: 'eco', cor: '#fff0a0' }); if (f >= 3) G.leque(e, A, { ...o, n: 4, v: 260, variante: 'eco', passo: .12 }); A.beep(440, .15, 'triangle', .02); return fim(e, f >= 3 ? .9 : .55);
        case 'holograma': G.minas(e, A, { ...o, n: 3, gap: f >= 3 ? 120 : 140, estilo: 'holo', r: 52 }); A.beep(660, .12, 'square', .014); return fim(e, .5);
        case 'sobrecarga': G.pilares(e, A, { ...o, offs: f >= 2 ? [0, 180 * (Math.random() < .5 ? -1 : 1)] : [0], estilo: 'glitch', alt: 200, r: 36, passo: .22 }); A.beep(110, .25, 'sawtooth', .02); return fim(e, .85);
        case 'cartoes': G.chuva(e, A, { ...o, n: 7, variante: 'cartao', gap: 80, g: 200 }); A.beep(800, .08, 'square', .01); return fim(e, .7);
        case 'bits': G.linhas(e, A, { ...o, n: 8, v: 260, variante: 'bit', passo: .16 }); A.beep(1000, .3, 'square', .01); return fim(e, 1);
        case 'falha': G.onda(e, A, { ...o, estilo: 'glitch', v: 240 }); G.pilares(e, A, { ...o, offs: [-190, 190], estilo: 'glitch', alt: 200, r: 30, delay: 1.1, dano: 14 }); A.tremor(5); return fim(e, .9);
      } return false; },
    tiro(s, t) { const v = s.variante;
      if (v === 'eco') { const f = Q(t, 12) % 2; R(-7, -7, 14, 14, f ? '#fff0a0' : '#2ac8e8'); R(-5, -5, 10, 10, '#04141c'); R(-3, -3, 6, 6, f ? '#2ac8e8' : '#fff0a0'); R(-1, -1, 2, 2, '#ffffff'); A_(.4, () => R(-10 + f * 2, -1, 20, 2, '#bff6ff')); return; }
      if (v === 'cartao') { c().rotate(Math.round(Math.sin(t * 5 + s.x) * 2) * .15); R(-10, -6, 20, 12, INK); R(-9, -5, 18, 10, '#f2e8c8'); R(-9, -5, 3, 3, INK); for (let k = 0; k < 12; k++) R(-6 + (k % 6) * 3, -3 + (k / 6 | 0) * 4 + (hsh(k + s.x) < .5 ? 0 : 2), 1, 2, '#2a2a2a'); return; }
      if (v === 'bit') { c().scale(s.vx < 0 ? -1 : 1, 1); const f = Q(t, 10) % 2; T(f ? '1' : '0', 0, -5, 2, '#2ac8e8'); A_(.4, () => { R(-14, -1, 8, 2, '#2ac8e8'); R(-20, -1, 4, 2, '#2ac8e8'); }); return; }
    },
    chao: { holo(h, chao, t, alt, lite, sobe) { const x0 = h.x - h.r, w = h.r * 2, f = Q(t, 10); R(x0 + 4, chao - 4, w - 8, 4, CIANO[1]); for (let k = 0; k < w - 8; k += 6) R(x0 + 4 + k, chao - 3, 2, 2, CIANO[2]);
      A_(.45 + .2 * (f % 2), () => { const hh = Math.round(alt * sobe); R(h.x - 8, chao - hh, 16, hh - 4, CIANO[2]); R(h.x - 5, chao - hh - 8, 10, 9, CIANO[2]); for (let y = chao - hh - 8; y < chao; y += 3) R(h.x - 10, y, 20, 1, 'rgba(4,20,28,.5)'); });
      if (f % 7 === 0) R(h.x - 12 + (hsh(f) - .5) * 8, chao - alt * sobe * .5, 24, 3, '#fff0a0'); } },
    pilar: { glitch(h, b, t, idade) { const sobe = clamp(idade / .08, 0, 1), topo = b.chao - b.alt * sobe, f = Q(t, 14);
      for (let y = topo; y < b.chao; y += 6) { const off = Math.round((hsh(y + f) - .5) * 12), w = b.w * (.7 + hsh(y * 3 + f) * .3); R(h.x - w / 2 + off, y, w, 5, [CIANO[2], '#fff0a0', CIANO[1], '#ffffff', '#ff3a8a'][Math.floor(hsh(y + f * 7) * 5)]); }
      A_(.3, () => R(b.x0, topo, b.w, b.chao - topo, '#2ac8e8')); R(b.x0 - 4, b.chao - 3, b.w + 8, 3, '#bff6ff'); } },
    crista: { glitch(h, cx, dir, chao, t) { const f = Q(t, 14); for (let y = chao - 58; y < chao; y += 4) { const off = Math.round((hsh(y + f) - .5) * 16); R(cx - 12 + off, y, 24, 3, [CIANO[2], '#fff0a0', '#ff3a8a', '#ffffff'][(y + f) % 4]); } } },
    fundo(u, camera, t, home, fz) { const ox = D.paralaxe(camera, home, .25), o6 = D.paralaxe(camera, home, .6), gl = fz >= 2 && Q(t, 12) % 17 < 2;
      R(0, 0, W, 300, '#0a0e14'); for (let x = D.rep(ox, 80) - 80; x < W; x += 80) { R(x, 0, 2, 300, '#1a2028'); for (let y = 20; y < 300; y += 60) { R(x + 6, y, 3, 3, '#2a3038'); R(x + 70, y, 3, 3, '#2a3038'); } } R(0, 0, W, 28, '#14181e'); for (let x = D.rep(ox * 1.2, 30) - 30; x < W; x += 30) L(x, 28, x + 15, 40 + (x / 30 | 0) % 3 * 6, '#1a1a1e', 3); // cabos no teto
      // tanques de vidro com cópias boiando
      for (let i = -1; i < 6; i++) { const x = Math.round(D.rep(ox + i * 200, 1200) - 200 + 30); R(x - 4, 60, 88, 220, INK); R(x, 64, 80, 212, '#0a3a3a'); A_(.6, () => R(x, 64, 80, 212, '#1a6a5a')); R(x + 6, 64, 4, 212, 'rgba(200,255,240,.3)');
        const by = 150 + Math.round(Math.sin(t * .8 + i) * 4); R(x + 30, by, 20, 20, '#0a2a2a'); R(x + 26, by + 20, 28, 50, '#0a2a2a'); R(x + 22, by + 24, 6, 36, '#0a2a2a'); R(x + 52, by + 24, 6, 36, '#0a2a2a'); R(x + 30, by + 70, 8, 40, '#0a2a2a'); R(x + 42, by + 70, 8, 40, '#0a2a2a'); if ((Q(t, 3) + i) % 9 === 0) { R(x + 34, by + 8, 3, 2, '#fff0a0'); R(x + 43, by + 8, 3, 2, '#fff0a0'); }
        for (let k = 0; k < 6; k++) { const q = (t * .3 + hsh(k + i * 6)) % 1; R(x + 8 + hsh(k * 3 + i) * 64, 270 - q * 200, 3, 3, 'rgba(200,255,240,.5)'); }
        R(x - 8, 50, 96, 14, INK); R(x - 6, 52, 92, 10, '#3a4048'); R(x - 8, 276, 96, 14, INK); R(x - 6, 278, 92, 10, '#3a4048'); T('P-0' + (i + 2), x + 40, 280, 1, '#fff0a0'); }
      // fileira de computadores: CRT com ondas e fita de rolo girando em degraus
      for (let i = -1; i < 9; i++) { const x = Math.round(D.rep(o6 + i * 140, 1260) - 140), y = 370; R(x, y - 70, 120, 70, INK); R(x + 2, y - 68, 116, 68, '#c8c4b0'); R(x + 2, y - 68, 116, 3, '#e8e4d0');
        for (const k of [0, 1]) { const rx = x + 22 + k * 40, ry = y - 46; R(rx - 13, ry - 13, 26, 26, INK); R(rx - 12, ry - 12, 24, 24, '#3a3a3a'); c().save(); c().translate(rx, ry); c().rotate((Q(t, 6) + k) % 4 * Math.PI / 2); R(-9, -2, 18, 4, '#6a6a6a'); R(-2, -9, 4, 18, '#6a6a6a'); c().restore(); R(rx - 3, ry - 3, 6, 6, INK); }
        R(x + 92, y - 60, 22, 40, '#3a3a3a'); for (let k = 0; k < 5; k++) R(x + 96, y - 56 + k * 7, 4, 4, (Q(t, 5) + k + i) % 3 ? '#5ae85a' : '#ff3a2a'); }
      for (let i = -1; i < 5; i++) { const x = Math.round(D.rep(o6 * .9 + i * 260, 1300) - 260 + 120), y = 230; R(x - 2, y - 2, 74, 54, INK); R(x, y, 70, 50, '#2a2a30'); R(x + 4, y + 4, 62, 40, '#04141c'); for (let k = 0; k < 62; k++) { const yy = y + 24 + Math.round(Math.sin(k * .3 + t * 6 + i) * 8 * Math.sin(k * .05 + t)); R(x + 4 + k, yy, 1, 2, '#2ac8e8'); } T('CONSC ' + (12 + fz * 29 + Q(t, 1) % 3) + '%', x + 35, y + 6, 1, '#fff0a0'); }
      D.chao(camera, 'chapa', ['#14181e', '#0a0e14', '#2a3038', '#04060a']); for (let x = D.rep(-camera, 64) - 64; x < W; x += 64) { R(x, FLOOR - 58, 64, 2, '#0a4a5a'); A_(.5 + .3 * Math.sin(t * 3 + x), () => R(x + 30, FLOOR - 59, 6, 3, '#2ac8e8')); }
      if (gl) for (let k = 0; k < 6; k++) { const y = Math.round(hsh(Q(t, 12) + k) * 400), x = Math.round(hsh(k * 5 + Q(t, 12)) * W); A_(.5, () => { R(x - 120, y, 240, 3, k % 2 ? '#2ac8e8' : '#ff3a8a'); R(x - 60, y + 4, 140, 2, '#fff0a0'); }); } // falha de imagem em faixas
      D.limites(home, camera, (x) => { R(x - 6, FLOOR - 70, 12, 70, INK); R(x - 5, FLOOR - 69, 10, 68, '#3a4048'); for (let k = 0; k < 6; k++) R(x - 3, FLOOR - 64 + k * 10, 6, 4, (Q(t, 6) + k) % 6 ? '#0a4a5a' : '#2ac8e8'); A_(.25, () => R(x - 1, FLOOR - 70, 2, -200, '#2ac8e8')); });
      D.plats(home, camera, (x, py, pw) => { R(x - 2, py - 2, pw + 4, 8, INK); R(x, py, pw, 4, '#3a4048'); for (let k = 0; k < pw; k += 5) R(x + k, py + 4, 3, 2, '#1a2028'); A_(.6 + .3 * Math.sin(t * 4 + x), () => R(x, py - 2, pw, 1, '#2ac8e8')); for (const lx of [6, pw - 12]) { R(x + lx, py + 6, 6, FLOOR - py - 6, '#1a2028'); for (let y = py + 10; y < FLOOR; y += 12) R(x + lx, y, 6, 2, '#2a3038'); } });
    },
    frente(u, camera, t, home, fz) { for (let y = 0; y < H; y += 4) R(0, y, W, 1, 'rgba(0,0,0,.08)'); for (let i = 0; i < 4; i++) { const x = Math.round(D.rep(i * 260 - camera * 1.25, W + 200) - 100), len = 60 + (i % 3) * 30, bal = Math.round(Math.sin(t * 1.3 + i) * 3); L(x, 0, x + bal, len, '#0a0a0e', 4); R(x + bal - 3, len, 7, 8, '#2a2a30'); if ((Q(t, 8) + i) % 6 === 0) B(x + bal, len + 9, 3, '#2ac8e8'); } }
  });

  /* =====================================================================================================
     AUGUSTO DOURADO no EXO-DOURADO · Oficina do Pontal pegando fogo, 1990
     ===================================================================================================== */
  OC.registrarChefe('exo', { kit: 'giant', vida: .85, dano: .9, hora: 23.6, efeito: 'exo', cor: '#ffc84a', corpo: .9, nomeY: 220,
    nome: 'Augusto Dourado · Exo-Dourado, o sócio', lugar: 'Oficina do Pontal · 1990' }, {
    arte: 'o_b_exo', escala: 1.4, alto: 196, ponta: [66, 116], faisca: ['#ffd24a', '#ff8a2a'], fumo: '#4a4440',
    kinds: { 1: ['canhao', 'dash', 'lingotes', 'punho'], 2: ['misseis', 'canhao', 'dash', 'lingotes', 'punho', 'jato'], 3: ['ouroFogo', 'misseis', 'canhao', 'jato', 'dash', 'lingotes', 'punho'] },
    aviso: { canhao: 'CANHÃO DE OURO! DESVIE DO LEQUE', lingotes: 'COLUNAS DE OURO! SAIA DO ALVO', punho: 'PUNHO-FOGUETE! SAIA DAS MARCAS', misseis: 'MÍSSEIS DO SÓCIO!', jato: 'JATO DO EXO! PULE A CHAMA DE BAIXO', ouroFogo: 'A OFICINA DESABA! PULE A ONDA DE FOGO', dash: 'INVESTIDA DO EXO! USE O TURBO' },
    golpe(e, A) { const f = e.phase || 1, o = { dono: 'exo' };
      switch (e.kind) {
        case 'canhao': G.leque(e, A, { ...o, n: 4 + f * 2, v: 250, abre: .13, variante: 'plasma', cor: '#ffd24a' }); A.beep(180, .15, 'square', .022); return fim(e, .55);
        case 'lingotes': G.pilares(e, A, { ...o, offs: f >= 2 ? [0, -190, 190] : [0, 190 * (Math.random() < .5 ? -1 : 1)], estilo: 'lingote', alt: 180, r: 40, passo: .2, dano: 17 }); A.tremor(5); A.beep(120, .2, 'sawtooth', .02); return fim(e, .9);
        case 'punho': G.minas(e, A, { ...o, n: f >= 3 ? 4 : 3, gap: 140, estilo: 'cratera', r: 54, delay: .8 }); A.beep(400, .4, 'sawtooth', .015); return fim(e, .55);
        case 'misseis': G.chuva(e, A, { ...o, n: 7, variante: 'missil', gap: 80, vy: 140, g: 380 }); A.beep(600, .3, 'triangle', .015); return fim(e, .75);
        case 'jato': G.linhas(e, A, { ...o, n: 6, v: 260, variante: 'chama', passo: .24, sai: 60 }); A.beep(140, .4, 'sawtooth', .02); return fim(e, 1);
        case 'ouroFogo': G.onda(e, A, { ...o, estilo: 'fogoOuro', v: 230 }); G.chuva(e, A, { ...o, n: 6, variante: ['viga', 'missil'], gap: 100, delay: .4 }); A.tremor(8); return fim(e, 1);
      } return false; },
    tiro(s, t) { const v = s.variante, a = Math.atan2(s.vy || 0, s.vx || 1);
      if (v === 'plasma') { c().rotate(a); for (let i = 1; i <= 3; i++) A_(.5 - i * .13, () => R(-6 - i * 7, -3, 7, 6, '#ff8a2a')); R(-7, -6, 14, 12, '#c8962a'); R(-6, -7, 12, 14, '#c8962a'); R(-5, -5, 10, 10, '#ffd24a'); R(-3, -3, 6, 6, '#fff6c0'); return; }
      if (v === 'missil') { c().rotate(Math.PI / 2); R(-4, -10, 12, 8, INK); R(-10, -4, 18, 8, INK); R(-9, -3, 16, 6, '#c8c8d0'); R(5, -3, 3, 6, '#c83a2a'); R(-9, -3, 16, 2, '#ffffff'); R(-12, -5, 3, 10, INK); D.chama(-14, 0, 6, 10, t, s.x, FOGO); return; }
      if (v === 'chama') { c().rotate(s.vx < 0 ? Math.PI : 0); for (let i = 0; i < 4; i++) R(-12 + i * 5, -6 + i, 8, 12 - i * 2, FOGO[i]); R(6, -2, 4, 4, '#ffffff'); return; }
      if (v === 'viga') { c().rotate(gira(t, s, 6) / 2); R(-12, -4, 24, 8, INK); R(-11, -3, 22, 6, '#5a3a1a'); R(-11, -3, 22, 1, '#8a5a2a'); D.chama(0, -3, 16, 12, t, s.x, FOGO); return; }
    },
    chao: { cratera(h, chao, t, alt, lite, sobe) { const x0 = h.x - h.r, w = h.r * 2, f = Q(t, 14); R(x0 + 6, chao - 5, w - 12, 5, '#1a1008'); for (let k = 0; k < w - 12; k += 6) R(x0 + 6 + k, chao - 7 - (k % 4), 4, 3, '#3a2a1a');
      if (sobe >= 1) for (let k = 0; k < (lite ? 5 : 9); k++) { const s = 10 + hsh(k + f) * 12, x = h.x + (hsh(k * 3 + h.x) - .5) * w * .8, y = chao - 6 - hsh(k * 7 + f) * alt * .8; R(x - s / 2, y - s / 2, s, s, ['#ffd24a', '#ff8a1a', '#c8962a', '#fff6c0'][(k + f) % 4]); }
      else { const py = chao - alt * 2 * (1 - sobe); R(h.x - 8, py - 20, 16, 20, INK); R(h.x - 7, py - 19, 14, 18, '#c8962a'); R(h.x - 7, py - 19, 14, 3, '#fff0a0'); } } },
    pilar: { lingote(h, b, t, idade) { const sobe = clamp(idade / .1, 0, 1), topo = b.chao - b.alt * sobe;
      for (let y = b.chao, i = 0; y > topo; y -= 16, i++) { const w = b.w - (i % 2 ? 8 : 0), x = h.x - w / 2, hh = Math.min(16, y - topo); R(x - 1, y - hh, w + 2, hh, INK); R(x, y - hh + 1, w, hh - 2, OURO[2]); R(x + 2, y - hh + 1, w - 4, 3, OURO[3]); R(x + 4, y - hh + 2, w * .3, 1, OURO[4]); R(x, y - 3, w, 2, OURO[1]); if (i % 3 === 1) T('D', h.x, y - hh + 5, 1, OURO[1]); }
      if (idade < .4) for (let k = 0; k < 6; k++) B(h.x + (hsh(k + h.x) - .5) * b.w * 1.3, topo + hsh(k * 3) * 40, 2, '#fff6c0'); } },
    crista: { fogoOuro(h, cx, dir, chao, t) { D.chama(cx, chao, 28, 58, t, Math.round(h.r), ['#6a3a06', '#c8962a', '#ffd24a', '#fff6c0']); } },
    fundo(u, camera, t, home, fz) { const ox = D.paralaxe(camera, home, .12), o4 = D.paralaxe(camera, home, .4), o7 = D.paralaxe(camera, home, .7), luz = .5 + .5 * Math.sin(t * 8) * Math.sin(t * 2.3);
      // noite com o clarão do incêndio e o mar do Pontal
      D.ceu(['#0a0610', '#1a0a10', '#3a1410', '#6a2410', '#a8401a'], 0, 260); D.estrelas(40, 120, t, 9); D.fumaca(t, 20, 14, '#1a1010', .7, camera, 12);
      for (let y = 230, i = 0; y < 270; y += 4, i++) { R(0, y, W, 4, ['#1a1420', '#141020', '#100c1a'][i % 3]); A_(.5, () => R(Math.round(W * .5 + ox + Math.sin(t * 2 + i) * 10) - 60 + i * 2, y + 1, 120 - i * 4, 1, '#ff8a2a')); }
      // a oficina: parede de tábua com quadro de ferramentas, pôsteres, o carro no elevador, tudo queimando
      R(0, 120, W, 180, '#3a2010'); for (let x = D.rep(o4, 18) - 18; x < W; x += 18) { R(x, 120, 17, 180, (x / 18 | 0) % 3 ? '#4a2a14' : '#3e2412'); R(x, 120, 1, 180, '#5a3a1e'); } R(0, 116, W, 6, INK);
      for (let x = D.rep(o4 * 1.1, 200) - 200; x < W; x += 200) { R(x, 100, 200, 6, '#2a1608'); L(x, 106, x + 100, 76, '#2a1608', 5); L(x + 100, 76, x + 200, 106, '#2a1608', 5); D.chama(x + 100, 100, 70, 40 + 10 * Math.sin(t * 3 + x), t, x, FOGO); }
      for (let i = -1; i < 6; i++) { const x = Math.round(D.rep(o4 + i * 240, 1440) - 240 + 30); R(x, 150, 120, 80, '#6a5030'); for (let k = 0; k < 120; k += 6) for (let j = 0; j < 80; j += 6) R(x + k + 2, 150 + j + 2, 1, 1, '#4a3420');
        R(x + 10, 160, 6, 40, ACO[2]); R(x + 6, 158, 14, 8, ACO[3]); R(x + 30, 164, 30, 6, ACO[2]); R(x + 54, 160, 10, 14, ACO[3]); R(x + 74, 162, 4, 36, '#c83a2a'); R(x + 72, 158, 8, 8, ACO[2]); R(x + 90, 168, 20, 20, ACO[1]); D.disco(x + 100, 178, 7, ACO[3]); }
      { const x = Math.round(W * .62 + o4 * 1.1); D.placa(x, 136, 70, 90, '#e8e0cc', INK, '', INK); T('EDILSON', x + 35, 142, 1, '#c83a2a'); T('ELÉTRICA', x + 35, 150, 1, '#c83a2a'); R(x + 20, 162, 30, 40, '#3a6ab8'); R(x + 28, 170, 14, 14, '#c68a5e'); D.chama(x + 35, 226, 40, 50 + 8 * Math.sin(t * 4), t, 77, FOGO); }
      for (let i = -1; i < 8; i++) { const x = Math.round(D.rep(o4 * 1.05 + i * 150, 1200) - 150 + 60); D.chama(x, 300, 44 + (i % 3) * 14, 46 + 14 * Math.sin(t * 2.4 + i) + (fz - 1) * 16, t, i * 13, FOGO); } // a parede pegando fogo, mais alto a cada barra
      // bancada com O MOTOR (brilha, é o que o Augusto quer)
      { const x = Math.round(W * .4 + o7 * 1.1), y = 360; R(x - 4, y - 40, 188, 10, INK); R(x - 2, y - 39, 184, 8, '#6a4a2a'); R(x + 6, y - 30, 8, 30, '#4a2e14'); R(x + 166, y - 30, 8, 30, '#4a2e14');
        R(x + 60, y - 78, 60, 38, INK); R(x + 62, y - 76, 56, 34, ACO[2]); for (let k = 0; k < 5; k++) R(x + 66 + k * 10, y - 72, 6, 26, ACO[1]); const p = .5 + .5 * Math.sin(t * 4); A_(.4 + .4 * p, () => B(x + 90, y - 60, 10, '#5ac8ff')); R(x + 86, y - 64, 8, 8, '#e8fcff');
        for (let k = 0; k < 3; k++) { R(x + 130 + k * 14, y - 52, 10, 12, '#2a2a2a'); } R(x + 10, y - 50, 30, 10, '#c83a2a'); }
      // carro no elevador
      { const x = Math.round(W * .1 + o7), y = 380; R(x, y - 120, 8, 120, '#5a5e66'); R(x + 170, y - 120, 8, 120, '#5a5e66'); R(x, y - 64, 178, 6, '#e8c020'); R(x + 14, y - 100, 150, 36, INK); R(x + 15, y - 99, 148, 34, '#3a6a9a'); R(x + 40, y - 120, 90, 22, INK); R(x + 42, y - 118, 86, 20, '#3a6a9a'); R(x + 50, y - 116, 30, 12, '#8ab0c8'); R(x + 86, y - 116, 30, 12, '#8ab0c8'); for (const wx of [40, 130]) { D.disco(x + wx, y - 64, 12, INK); D.disco(x + wx, y - 64, 6, '#8a8c96'); } D.chama(x + 90, y - 120, 60, 30 + 6 * Math.sin(t * 5), t, 13, FOGO); }
      A_(.1 + .08 * luz, () => R(0, 0, W, H, '#ff6a1a'));
      D.chao(camera, 'concreto', ['#4a3e34', '#3a3028', '#6a5a4a', '#140e0a']); D.pocas(camera, '#ff8a2a', t, 6, 51); for (let i = 0; i < 14; i++) { const x = Math.round(D.rep(hsh(i * 9) * 2600 - camera, W)), y = FLOOR - 50 + Math.round(hsh(i) * 44); R(x, y, 10, 3, ACO[2]); R(x + 8, y - 2, 4, 7, ACO[3]); }
      D.limites(home, camera, (x) => { R(x - 12, FLOOR - 36, 24, 36, INK); R(x - 11, FLOOR - 35, 22, 34, '#c8201a'); R(x - 11, FLOOR - 30, 22, 4, '#8a1a14'); R(x - 11, FLOOR - 14, 22, 4, '#8a1a14'); D.chama(x, FLOOR - 36, 18, 22 + 6 * Math.sin(t * 6 + x), t, x, FOGO); });
      D.plats(home, camera, (x, py, pw) => { R(x - 2, py - 2, pw + 4, 10, INK); R(x, py, pw, 8, '#5a3a1e'); R(x, py, pw, 2, '#8a5a2a'); for (let k = 6; k < pw - 10; k += 20) { R(x + k, py - 10, 12, 10, INK); R(x + k + 1, py - 9, 10, 8, ['#c83a2a', '#3a6ab8', '#e8c020', ACO[2]][(k / 20 | 0) % 4]); } for (const lx of [4, pw - 10]) { R(x + lx, py + 8, 6, FLOOR - py - 8, '#4a3020'); } R(x + 4, py + 40, pw - 8, 4, '#4a3020'); if ((x + py) % 3 === 0) D.chama(x + pw - 20, py - 2, 18, 18, t, x, FOGO); });
    },
    frente(u, camera, t, home, fz) { D.brasas(t, fz >= 3 ? 80 : 50, ['#ffd84a', '#ff8a1a', '#ffd24a', '#ffffff'], camera, .22); D.fumaca(t, 40, 6, '#1a1010', .5, camera, 30);
      for (let i = 0; i < 2; i++) { const x = Math.round(D.rep(i * 600 + 200 - (camera - (home - W / 2)) * 1.3, 2400) - 400); if (x > -120 && x < W + 40) D.chama(x, H, 120, 70 + 10 * Math.sin(t * 3 + i), t, i * 31, FOGO); } }
  });
})();
