/* Pescaria do Vagner: arremesso, agitação da isca e disputa com o peixe.
   A campanha continua responsável pela recompensa e pelo save. */
(() => {
  'use strict';
  if (window.PescariaBene) return;

  const LW = 480, LH = 270, TENTATIVAS = 5, TAU = Math.PI * 2;
  const VERDE_INICIO = .65, VERDE_FIM = .83;
  const PEIXES = ['TILÁPIA', 'TRAÍRA', 'PIABA', 'CARÁ', 'TUCUNARÉ'];
  const TECLAS = ['KeyE', 'Space', 'Enter', 'KeyJ'];
  const limite = (valor, min = 0, max = 1) => Math.min(max, Math.max(min, valor));
  const R = (c, x, y, w, h, cor) => { c.fillStyle = cor; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  let tela = null, ctx = null, raf = 0, j = null, aoFim = null;

  function mudarFase(fase, dica, rotulo = '') {
    j.fase = fase;
    j.tf = 0;
    tela.box.dataset.fase = fase;
    tela.dica.textContent = dica;
    tela.acao.textContent = rotulo || 'Arremessar';
    tela.acao.hidden = !rotulo;
    tela.agitar.hidden = true;
  }

  function prepararArremesso() {
    j.forca = 0;
    j.alvoX = 300;
    j.alvoY = 158;
    mudarFase('pronto', 'Mire na água. Segure e solte no verde.', 'Arremessar');
  }

  function iniciarPressao(entrada) {
    if (j.entrada !== null || !['pronto', 'recolher'].includes(j.fase)) return false;
    j.entrada = entrada;
    if (j.fase === 'pronto') mudarFase('mirando', 'Solte quando o marcador chegar no verde.', 'Arremessar');
    return true;
  }

  function terminarPressao(entrada, cancelada = false) {
    if (!j || entrada !== j.entrada) return;
    j.entrada = null;
    if (j.fase !== 'mirando') return;
    if (cancelada) {
      prepararArremesso();
      return;
    }
    j.preciso = j.forca >= VERDE_INICIO && j.forca <= VERDE_FIM;
    j.boiaX = limite(j.alvoX + (j.forca - .74) * 108, 174, 440);
    j.boiaY = j.alvoY;
    mudarFase('arremessando', j.preciso ? 'Arremesso preciso!' : 'Isca lançada.');
  }

  function atrairPeixe() {
    j.mordidaEm = (j.preciso ? 4.2 : 5.8) + Math.random() * 1.4;
    j.proximoAgitar = .4;
    j.agitadaEm = -1;
    mudarFase('atrair', 'Toque em AGITAR ou aperte E para atrair o peixe.');
  }

  function mostrarAgitar() {
    tela.agitar.style.left = (46 + Math.random() * 35).toFixed(1) + '%';
    tela.agitar.style.top = (47 + Math.random() * 30).toFixed(1) + '%';
    tela.agitar.hidden = false;
    j.proximoAgitar = j.tf + 1.4;
  }

  function agitar() {
    if (j.fase !== 'atrair' || tela.agitar.hidden) return;
    tela.agitar.hidden = true;
    j.agitadaEm = j.tf;
    j.proximoAgitar = j.tf + .28;
    j.mordidaEm = Math.max(j.tf + .12, j.mordidaEm - .95);
  }

  function mordida() {
    j.peixe = PEIXES[Math.floor(Math.random() * PEIXES.length)];
    j.centro = .5;
    j.velocidade = 0;
    j.largura = j.preciso ? .32 : .26;
    j.posPeixe = .5;
    j.progresso = .28;
    j.sentido = Math.random() < .5 ? -1 : 1;
    mudarFase('recolher', 'Cubra o peixe com a barra branca. Segure para ir à direita, solte para voltar.', 'Puxar');
  }

  function terminarTentativa(pegou) {
    j.entrada = null;
    if (pegou) {
      j.peixes++;
      j.peixesTipo.push(j.peixe);
    }
    mudarFase(pegou ? 'pegou' : 'escapou', pegou ? 'Você pescou: ' + j.peixe + '!' : 'O peixe escapou!');
  }

  function recolher(dt) {
    const t = j.tf;
    const posPeixe = .5 + j.sentido * (.27 * Math.sin(t * 1.65) + .095 * Math.sin(t * 3.4));
    j.peixeVaiDireita = posPeixe > j.posPeixe;
    j.posPeixe = posPeixe;
    const metade = j.largura / 2;
    const aceleracao = j.entrada !== null ? 2.2 : -1.9;
    j.velocidade = limite(j.velocidade + aceleracao * dt, -.78, .78);
    const posicao = j.centro + j.velocidade * dt;
    j.centro = limite(posicao, metade, 1 - metade);
    if (j.centro !== posicao) j.velocidade = 0;
    j.cobriu = Math.abs(j.posPeixe - j.centro) <= metade;
    j.progresso = limite(j.progresso + dt * (j.cobriu ? .34 : -.19));
    if (j.progresso >= 1) terminarTentativa(true);
    else if (j.progresso <= 0 || t >= 18) terminarTentativa(false);
  }

  function quadro(agora) {
    if (!j) return;
    const dt = document.hidden ? 0 : limite((agora - (j.ultimoT ?? agora)) / 1000, 0, .05);
    j.ultimoT = agora;
    j.t += dt;
    j.tf += dt;

    if (j.fase === 'mirando') {
      const ciclo = (j.tf * 1.45) % 2;
      j.forca = ciclo <= 1 ? ciclo : 2 - ciclo;
    } else if (j.fase === 'arremessando' && j.tf >= .42) {
      atrairPeixe();
    } else if (j.fase === 'atrair') {
      if (j.tf >= j.mordidaEm) mordida();
      else if (j.tf >= j.proximoAgitar) mostrarAgitar();
    } else if (j.fase === 'recolher') {
      recolher(dt);
    } else if (['pegou', 'escapou'].includes(j.fase) && j.tf >= 1.25) {
      j.tent++;
      if (j.tent === TENTATIVAS) {
        const resultado = j.peixes >= 3 ? 'Pescador de verdade!' : 'Volte ao Vagner para tentar de novo.';
        mudarFase('fim', 'Capturas: ' + j.peixes + ' de ' + TENTATIVAS + '. ' + resultado);
      } else prepararArremesso();
    } else if (j.fase === 'fim' && j.tf >= 1.6) {
      fechar();
      return;
    }

    desenhar();
    raf = requestAnimationFrame(quadro);
  }
  // fundo parado (céu, serra, mata, casinha, píer) desenhado uma vez por hora do dia
  const fundos = {};
  function fundo(noite) {
    const k = noite ? 'n' : 'd'; if (fundos[k]) return fundos[k];
    const PK = window.PixelKit, cvf = document.createElement('canvas'); cvf.width = LW; cvf.height = LH; const c = cvf.getContext('2d'); c.imageSmoothingEnabled = false;
    const T = (d, n) => (noite ? n : d), h = PK.hash;
    PK.faixas(c, 0, 0, LW, 104, noite ? ['#0a1028', '#0e1634', '#121c3e', '#18244a', '#1e2c54', '#26365e'] : ['#4a92da', '#5aa0e0', '#6aaee6', '#7cbcea', '#90caf0', '#a8d8f4']);
    if (noite) { for (let i = 0; i < 70; i++) R(c, h(i) * LW, h(i + 9) * 80, 1, 1, i % 7 ? '#c8d0f0' : '#ffffff'); for (let y = -7; y <= 7; y++) { const w = Math.round(Math.sqrt(49 - y * y)); R(c, 236 - w, 34 + y, w * 2, 1, '#f2f2e0'); } R(c, 233, 31, 3, 2, '#d8d8c8'); R(c, 239, 37, 2, 2, '#d8d8c8'); }
    else { for (let y = -9; y <= 9; y++) { const w = Math.round(Math.sqrt(81 - y * y)); R(c, 236 - w, 36 + y, w * 2, 1, y < -3 ? '#fffbe0' : '#fff2b0'); } for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; if (k % 2) R(c, 236 + Math.cos(a) * 13, 36 + Math.sin(a) * 13, 1, 1, '#fff6c8'); } }
    // nuvens de pixel: bolotas com base reta e sombra embaixo
    for (const [cx, cy, n] of [[70, 30, 5], [190, 18, 4], [300, 50, 3], [440, 70, 3]]) { for (let k = 0; k < n; k++) { const r = 5 + (k % 2) * 3, x = cx + k * 9 - n * 4; for (let y = -r; y <= 0; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); R(c, x - w, cy + y, w * 2, 1, T('#ffffff', '#3a4468')); } } R(c, cx - n * 4 - 4, cy, n * 9 + 6, 2, T('#d8e8f4', '#2a3254')); }
    // serra azulada, morros verdes com roças de cacau e a mata na beira
    for (let x = 0; x < LW; x++) { const y1 = Math.round(76 + Math.sin(x * .021) * 8 + Math.sin(x * .07 + 1) * 3), y2 = Math.round(90 + Math.sin(x * .03 + 2) * 6 + Math.sin(x * .11) * 2);
      const sobe = Math.cos(x * .021) * 8 * .021 + Math.cos(x * .07 + 1) * 3 * .07; R(c, x, y1, 1, 112 - y1, T(sobe < 0 ? '#86a4b8' : '#6a8aa4', '#1e2a44')); R(c, x, y1, 1, 1, T('#b8cedc', '#2a3858')); if (h(x * 1.3) > .6) R(c, x, y1 + 3 + Math.floor(h(x) * 8), 1, 1, T('#5a7a94', '#18223a'));
      R(c, x, y2, 1, 112 - y2, T((Math.floor((x + y2) / 14) % 2) ? '#5a9a4e' : '#6aaa58', '#16281e')); if (x % 4 === 0 && y2 + 4 < 108) R(c, x, y2 + 4, 1, 1, T('#3a7a3a', '#0e1c16')); }
    for (let i = 0; i < 40; i++) { const x = i * 12 + h(i) * 8, y = 106 - h(i * 3) * 4, r = 4 + Math.floor(h(i * 7) * 4); for (let yy = -r; yy <= 0; yy++) { const w = Math.round(Math.sqrt(r * r - yy * yy)); R(c, x - w, y + yy, w * 2, 1, T(yy < -r / 2 ? '#4a8a40' : '#2f6a34', yy < -r / 2 ? '#1a3226' : '#12241a')); } }
    for (const x of [150, 330]) { for (let y = 0; y < 24; y++) R(c, x + Math.sin(y * .1) * 2, 106 - y, 2, 1, T('#7a5a34', '#2a2018')); for (let f = 0; f < 6; f++) { const a = -Math.PI / 2 + (f - 2.5) * .55; for (let k = 1; k < 10; k++) R(c, x + 1 + Math.cos(a) * k, 82 + Math.sin(a) * k * .6 + k * k * .05, 1, 1, T('#3a8a3a', '#16301e')); } }
    // casinha do Vagner do outro lado, com janela e chaminé
    R(c, 400, 92, 26, 16, T('#e8d8b8', '#3a3448')); for (let k = 0; k < 8; k++) R(c, 398 + k, 92 - k, 30 - k * 2, 1, T('#b8543a', '#2a2238')); R(c, 418, 82, 4, 8, T('#8a4a3a', '#2a2020')); R(c, 405, 96, 6, 6, noite ? '#ffd27a' : '#5a7a9a'); R(c, 415, 98, 6, 10, T('#7a4a2a', '#1a1418'));
    // água em faixas com pontilhado
    PK.faixas(c, 0, 110, LW, 160, noite ? ['#1e3058', '#1a2a50', '#162448', '#132040', '#101c38', '#0e1830', '#0c1428', '#0a1222'] : ['#8ac4e4', '#78b6dc', '#68a8d2', '#5a9ac8', '#4c8cbc', '#407eb0', '#3670a4', '#2c6298']);
    // aguapés e vitórias-régias com flor, taboas na beira direita
    for (const [x, y, w] of [[260, 214, 14], [290, 222, 10], [420, 190, 16], [446, 200, 11], [380, 240, 13]]) { R(c, x - w / 2, y, w, 3, T('#3a8a3a', '#14301e')); R(c, x - w / 2 + 1, y, w - 2, 1, T('#5aaa4a', '#1e4028')); R(c, x, y + 1, 2, 2, T('#2a6a2a', '#0e2414')); if (w > 12) { R(c, x - 2, y - 2, 3, 2, '#f2a8c8'); R(c, x - 1, y - 3, 1, 1, '#ffffff'); } }
    for (let k = 0; k < 9; k++) { const x = 452 + k * 3, hh = 26 + (k % 3) * 9; for (let y = 0; y < hh; y++) R(c, x + (y > hh * .6 ? 1 : 0), 268 - y, 1, 1, T('#4a7a3a', '#16301e')); R(c, x, 268 - hh - 6, 2, 6, T('#6a4a2a', '#22180e')); }
    // píer de tábuas com pregos, frente escura, pilares e musgo na linha d'água
    for (let x = 0; x < 158; x += 10) { R(c, x, 174, 9, 4, T(['#b8844e', '#a8784a', '#c08a52'][(x / 10) % 3], '#4a3420')); R(c, x + 9, 174, 1, 4, T('#6a4224', '#22160c')); R(c, x + 2, 175, 1, 1, '#3a2414'); R(c, x + 6, 175, 1, 1, '#3a2414'); }
    R(c, 0, 178, 158, 7, T('#7a5230', '#2a1c10')); R(c, 0, 178, 158, 1, T('#5a3a20', '#1c120a')); for (let x = 4; x < 158; x += 26) R(c, x, 180, 14, 1, T('#6a4628', '#24180e'));
    for (let x = 8; x < 158; x += 30) { R(c, x, 185, 6, 85, T('#5a3a22', '#1e140c')); R(c, x, 185, 2, 85, T('#7a5230', '#2a1c10')); R(c, x, 196, 6, 4, T('#4a7a3a', '#16301e')); R(c, x - 2, 200, 10, 1, T('#a8d8f0', '#3a5a8a')); }
    // balde, lata de minhoca e caixa de anzol no píer
    R(c, 136, 160, 14, 14, T('#3a6aa8', '#18243a')); R(c, 135, 160, 16, 2, T('#6a9ad8', '#24365a')); R(c, 137, 156, 12, 1, T('#9aa0a6', '#3a3e48')); R(c, 136, 157, 1, 3, T('#9aa0a6', '#3a3e48')); R(c, 149, 157, 1, 3, T('#9aa0a6', '#3a3e48'));
    R(c, 6, 166, 9, 8, T('#9aa0a6', '#3a3e48')); R(c, 6, 166, 9, 2, T('#c43c3a', '#3a1a1a')); R(c, 8, 164, 2, 2, T('#c87a7a', '#3a2a2a')); R(c, 11, 163, 1, 3, T('#c87a7a', '#3a2a2a'));
    R(c, 18, 168, 14, 6, T('#2f7a4a', '#10261a')); R(c, 18, 168, 14, 1, T('#5aa86a', '#1e3a28')); R(c, 24, 170, 2, 2, T('#e8c24a', '#3a3418'));
    return (fundos[k] = cvf);
  }
  function desenhar() {
    const c = ctx, t = j.t, PK = window.PixelKit; c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false;
    if (!PK) { R(c, 0, 0, LW, LH, '#3a7aa8'); return; }
    const noite = (window.DayTime?.state?.()?.night || 0) > .55;
    c.drawImage(fundo(noite), 0, 0);
    // reflexo da mata e da casinha tremendo na água; marolas andando; brilhos
    const f = fundo(noite); for (let y = 0; y < 14; y++) { const dx = Math.round(Math.sin(t * 2.2 + y * .8) * (1 + y * .15)); c.globalAlpha = .28 - y * .015; c.drawImage(f, 0, 108 - y, LW, 1, dx, 111 + y, LW, 1); } c.globalAlpha = 1;
    for (let k = 0; k < 34; k++) { const x = ((k * 61 + t * (6 + (k % 3) * 3)) % 520) - 20, y = 118 + (k * 23) % 150, w = 3 + (k % 4) * 2; R(c, x, y, w, 1, noite ? (k % 2 ? '#3a5a8a' : '#2a4a7a') : (k % 2 ? '#a8d8f0' : '#8ac0e0')); }
    for (let k = 0; k < 8; k++) if (Math.sin(t * 4 + k * 2.1) > .6) PK.brilho4(c, Math.round(170 + PK.hash(k) * 300), Math.round(116 + PK.hash(k + 4) * 120), 2, noite ? '#c8d8ff' : '#ffffff');
    { const x = 236; for (let y = 112; y < 170; y += 2) { const w = 2 + Math.round(Math.sin(t * 3 + y * .7) * 1.5 + (y - 110) * .06); c.globalAlpha = .5 - (y - 110) / 140; R(c, x - w + Math.sin(t * 2 + y) * 2, y, w * 2, 1, noite ? '#e8f0ff' : '#fff6c8'); } c.globalAlpha = 1; }
    // sombra de peixe passando no fundo
    { const u = (t * .07) % 1, x = 520 - u * 600, y = 236 + Math.sin(t * .8) * 6; c.globalAlpha = .25; R(c, x, y, 14, 3, '#0a1a2a'); R(c, x + 3, y - 1, 8, 5, '#0a1a2a'); R(c, x + 14, y - 1, 3, 5, '#0a1a2a'); c.globalAlpha = 1; }
    // libélula
    if (!noite) { const x = 220 + Math.sin(t * .7) * 60, y = 150 + Math.sin(t * 1.9) * 12, a = Math.sin(t * 40) > 0; R(c, x, y, 6, 1, '#3a6ac8'); R(c, x + 1, y - (a ? 2 : 1), 3, 1, 'rgba(220,240,255,.8)'); }
    // Vagner e o Da Roça no píer
    try { window.Art?.drawCharacter?.(c, 'vagner', 40, 174, { frame: t, facing: 1, grounded: true, scale: .85 }); window.Art?.drawCharacter?.(c, 'daroca', 108, 174, { frame: t, facing: 1, grounded: true, scale: .9, attack: j.fase === 'pegou' && j.tf < .4 }); } catch (e) {}
    desenharLinha(c, PK, noite);
    // placar: um peixinho por pegada e a contagem dos arremessos
    PK.painel(c, 300, 6, 172, 30, { fundo: '#13283a', borda: '#9ad0e8', rebite: '#5a8aa8' });
    for (let k = 0; k < TENTATIVAS; k++) { const x = 318 + k * 22, y = 21; if (k < j.peixes) PK.peixe(c, (j.peixesTipo && j.peixesTipo[k]) || 'TILÁPIA', x, y, 1); else { c.globalAlpha = .3; PK.peixe(c, 'PIABA', x, y, 1); c.globalAlpha = 1; } }
    PK.texto(c, `${Math.min(j.tent + 1, TENTATIVAS)}/${TENTATIVAS}`, 448, 21, 8, '#fff6dc');
    if (j.fase === 'mirando') desenharMedidor(c, PK);
    if (j.fase === 'recolher') desenharDisputa(c, PK);
    if (j.fase === 'fim') {
      PK.painel(c, 70, 96, 340, 64, { fundo: '#101c2a', borda: '#e8c24a', rebite: '#5a8aa8' });
      PK.texto(c, 'PEIXES: ' + j.peixes + '/' + TENTATIVAS, LW / 2, 117, 14, '#ffe9a8');
      PK.texto(c, j.peixes >= 3 ? 'PESCADOR DE VERDADE!' : 'TENTE DE NOVO COM O VAGNER', LW / 2, 139, 8, '#fff6dc');
    }
  }

  function desenharLinha(c, PK, noite) {
    const puxando = j.fase === 'recolher' && j.entrada !== null || j.fase === 'pegou';
    const tx = puxando ? 171 : 186, ty = puxando ? 75 : 92;
    for (let k = 0; k <= 22; k++) {
      const u = k / 22, x = 118 + (tx - 118) * u;
      const y = 142 + (ty - 142) * u - Math.sin(u * Math.PI) * (puxando ? 5 : 2);
      R(c, x, y, k < 6 ? 2 : 1, 2, k < 6 ? '#3a2414' : '#8a5a2a');
    }
    R(c, 120, 140, 4, 4, '#9aa0a6');
    R(c, 121, 141, 2, 2, '#3a3e44');
    if (['pronto', 'mirando'].includes(j.fase)) {
      const x = j.alvoX, y = j.alvoY;
      R(c, x - 7, y, 5, 1, '#fff6dc');
      R(c, x + 3, y, 5, 1, '#fff6dc');
      R(c, x, y - 3, 1, 7, '#fff6dc');
      return;
    }
    if (j.fase === 'fim' || j.fase === 'escapou') return;
    let bx = j.boiaX, by = j.boiaY;
    const fase = j.fase, tf = j.tf;
    if (fase === 'arremessando') {
      const u = limite(tf / .42);
      bx = tx + (bx - tx) * u;
      by = ty + (by - ty) * u - Math.sin(u * Math.PI) * 42;
    } else if (fase === 'recolher') by += Math.sin(tf * 22) * 2 + 4;
    else by += Math.sin(j.t * 2) * 1.2;

    if (fase === 'pegou') {
      const u = limite(tf / .6);
      PK.peixe(c, j.peixe, bx + (140 - bx) * u, by - Math.sin(u * Math.PI) * 70 - u * 20, 1, false);
      return;
    }

    for (let k = 0; k <= 30; k++) {
      const u = k / 30, x = tx + (bx - tx) * u;
      const y = ty + (by - 6 - ty) * u * u - Math.sin(u * Math.PI) * 6;
      R(c, x, y, 1, 1, noite ? 'rgba(200,210,240,.6)' : 'rgba(255,255,255,.8)');
    }
    R(c, bx - 3, by - 6, 6, 3, '#e8433a');
    R(c, bx - 3, by - 3, 6, 3, '#f2f2ee');
    R(c, bx, by - 10, 1, 4, '#3b2424');

    const agitouAgora = fase === 'atrair' && j.agitadaEm >= 0 && tf - j.agitadaEm < .6;
    if (agitouAgora || fase === 'recolher' && tf < .65) {
      const idade = agitouAgora ? tf - j.agitadaEm : tf;
      const raio = 5 + idade * 26;
      c.globalAlpha = limite(1 - idade / .7);
      for (let i = 0; i < 24; i++) {
        const a = i / 24 * TAU;
        R(c, bx + Math.cos(a) * raio, by + Math.sin(a) * raio * .32, 1, 1, '#def6ff');
      }
      c.globalAlpha = 1;
    }
    if (fase === 'recolher' && tf < .65) PK.contorno(c, 'MORDEU!', bx, by - 22, 10, '#ffd24a', '#2a1a0a');
  }

  function desenharMedidor(c, PK) {
    const x = 116, y = 230, w = 248;
    PK.painel(c, x - 8, y - 17, w + 16, 35, { fundo: '#13283a', borda: '#9ad0e8' });
    PK.texto(c, 'PRECISÃO DO ARREMESSO', LW / 2, y - 9, 8, '#fff6dc');
    R(c, x, y, w, 10, '#284c61');
    R(c, x + w * VERDE_INICIO, y, w * (VERDE_FIM - VERDE_INICIO), 10, '#73c668');
    R(c, x + w * j.forca - 2, y - 2, 4, 14, '#fff6dc');
  }

  function desenharDisputa(c, PK) {
    const x = 66, y = 213, w = 348;
    PK.painel(c, x - 8, y - 17, w + 16, 63, { fundo: '#13283a', borda: '#9ad0e8' });
    PK.texto(c, 'MANTENHA A BARRA SOBRE O PEIXE', LW / 2, y - 9, 8, '#fff6dc');
    R(c, x, y, w, 16, '#28566d');
    const esquerda = x + w * (j.centro - j.largura / 2);
    R(c, esquerda, y, w * j.largura, 16, '#b8d0d6');
    R(c, esquerda + 1, y + 2, w * j.largura - 2, 12, '#fff8e6');
    PK.peixe(c, j.peixe, x + w * j.posPeixe, y + 8, 1, j.peixeVaiDireita);
    R(c, x, y + 27, w, 9, '#284c61');
    R(c, x, y + 27, w * j.progresso, 9, j.cobriu ? '#8dd774' : '#e6a65a');
    PK.contorno(c, Math.round(j.progresso * 100) + '%', LW / 2, y + 31, 7, '#fff6dc', '#173241');
  }

  function ponteiro(e) {
    if (e.button !== 0 || j.entrada !== null) return;
    if (e.currentTarget === tela.canvas && j.fase === 'pronto') {
      const area = tela.canvas.getBoundingClientRect();
      const x = (e.clientX - area.left) / area.width * LW;
      const y = (e.clientY - area.top) / area.height * LH;
      if (x < 162 || y < 110 || y > 218) return;
      j.alvoX = limite(x, 175, 440);
      j.alvoY = y;
    }
    if (!iniciarPressao(e.pointerId)) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
  }

  function tecla(e) {
    if (e.code === 'Escape' && e.type === 'keydown') {
      e.preventDefault();
      e.stopImmediatePropagation();
      fechar();
      return;
    }
    if (e.code === 'Tab' && e.type === 'keydown') {
      const botoes = [tela.sair, tela.agitar, tela.acao].filter((botao) => !botao.hidden);
      const indice = botoes.indexOf(document.activeElement);
      const proximo = indice === -1 ? (e.shiftKey ? botoes.length - 1 : 0)
        : (indice + (e.shiftKey ? -1 : 1) + botoes.length) % botoes.length;
      e.preventDefault();
      botoes[proximo].focus();
      return;
    }
    const controle = window.ControlSettings;
    const teclaDeAcao = TECLAS.includes(e.code) || controle?.matches?.('interact', e.code)
      || controle?.matches?.('jump', e.code);
    if (!teclaDeAcao || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target === tela.sair && ['Space', 'Enter'].includes(e.code) && j.entrada !== e.code) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (e.type === 'keyup') terminarPressao(e.code);
    else if (!e.repeat) {
      if (j.fase === 'atrair') agitar();
      else iniciarPressao(e.code);
    }
  }

  function interromperControle() {
    terminarPressao(j.entrada, true);
    j.ultimoT = null;
  }

  function prepararEstilo() {
    if (document.getElementById('pbEstilo')) return;
    const st = document.createElement('style');
    st.id = 'pbEstilo';
    st.textContent = `
      .pb-overlay{position:fixed;inset:0;z-index:9000;background:#0a1720e8;display:flex;align-items:center;justify-content:center;color:#fff6dc;font:14px/1.3 monospace;touch-action:none;user-select:none}
      .pb-painel{width:min(94vw,calc((100dvh - 112px)*16/9),900px);display:grid;gap:8px}
      .pb-topo,.pb-controles{display:flex;align-items:center;justify-content:space-between;gap:10px}
      .pb-topo strong{font:11px Pixel,monospace;color:#ffe9a8}
      .pb-lago{position:relative;box-shadow:0 0 0 2px #e8c24a,0 0 0 5px #5a3a22}
      .pb-lago canvas{display:block;width:100%;aspect-ratio:16/9;image-rendering:pixelated;touch-action:none}
      .pb-overlay[data-fase=pronto] canvas{cursor:crosshair}
      .pb-overlay button{font:bold 13px monospace;color:#fff6dc;background:#28566d;border:2px solid #a1cee0;border-radius:0;min-height:40px;padding:6px 12px;touch-action:none;cursor:pointer}
      .pb-overlay button:active{background:#3a7aa8}
      .pb-overlay button:focus-visible{outline:2px solid #ffe9a8;outline-offset:2px}
      .pb-overlay button[hidden]{display:none}
      .pb-overlay .pb-sair{min-height:32px;background:#2a1e12;border-color:#d8ad64}
      .pb-overlay .pb-agitar{position:absolute;transform:translate(-50%,-50%);color:#173241;background:#fff3c9;border-color:#ba8b47;box-shadow:2px 3px 0 #18394a}
      .pb-dica{margin:0;min-height:2.6em}
      @media (max-width:580px),(max-height:460px){.pb-overlay{font-size:12px}.pb-painel{gap:6px}.pb-topo strong{font-size:9px}}
    `;
    document.head.append(st);
  }

  function abrir(o = {}) {
    if (tela) return false;
    prepararEstilo();
    const box = document.createElement('div');
    box.className = 'pb-overlay';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Pescaria do Vagner');
    box.innerHTML = '<div class="pb-painel"><div class="pb-topo"><strong>PESCARIA DO VAGNER</strong><button class="pb-sair" type="button">Sair</button></div><div class="pb-lago"><canvas aria-label="Açude e medidor de pesca"></canvas><button class="pb-agitar" type="button" hidden>Agitar</button></div><div class="pb-controles"><p class="pb-dica" role="status"></p><button class="pb-acao" type="button">Arremessar</button></div></div>';
    const canvas = box.querySelector('canvas');
    const acao = box.querySelector('.pb-acao'), sair = box.querySelector('.pb-sair');
    tela = { box, canvas, acao, sair, agitar: box.querySelector('.pb-agitar'), dica: box.querySelector('.pb-dica') };
    canvas.width = LW;
    canvas.height = LH;
    ctx = canvas.getContext('2d');
    for (const el of [canvas, acao]) {
      el.addEventListener('pointerdown', ponteiro);
      el.addEventListener('pointerup', (e) => terminarPressao(e.pointerId));
      for (const nome of ['pointercancel', 'lostpointercapture']) {
        el.addEventListener(nome, (e) => terminarPressao(e.pointerId, true));
      }
    }
    tela.agitar.addEventListener('click', agitar);
    sair.addEventListener('click', fechar);
    box.addEventListener('contextmenu', (e) => e.preventDefault());
    j = { t: 0, tf: 0, tent: 0, peixes: 0, peixesTipo: [], entrada: null, ultimoT: null };
    aoFim = o.onFim || null;
    prepararArremesso();
    const host = document.fullscreenElement || document.webkitFullscreenElement || document.body;
    host.append(box);
    acao.focus({ preventScroll: true });
    addEventListener('keydown', tecla, true);
    addEventListener('keyup', tecla, true);
    addEventListener('blur', interromperControle);
    document.addEventListener('visibilitychange', interromperControle);
    window.dispatchEvent(new CustomEvent('controls-capture', { detail: { active: true } }));
    raf = requestAnimationFrame(quadro);
    return true;
  }

  function fechar() {
    if (!tela) return;
    const peixes = j.peixes, fn = aoFim;
    cancelAnimationFrame(raf);
    removeEventListener('keydown', tecla, true);
    removeEventListener('keyup', tecla, true);
    removeEventListener('blur', interromperControle);
    document.removeEventListener('visibilitychange', interromperControle);
    tela.box.remove();
    tela = null;
    ctx = null;
    j = null;
    aoFim = null;
    window.dispatchEvent(new CustomEvent('controls-capture', { detail: { active: false } }));
    document.getElementById('gameCanvas')?.focus?.();
    fn?.(peixes);
  }

  window.PescariaBene = Object.freeze({
    abrir,
    aberto: () => !!tela,
    estado: () => j && {
      fase: j.fase, peixes: j.peixes, tent: j.tent, forca: j.forca,
      preciso: j.preciso, peixe: j.posPeixe, barra: j.centro, progresso: j.progresso
    }
  });
})();
