/* Capítulo 3 · Ilhéus — as cutscenes, montadas em tempo de execução a partir do IlheusLore.
   - abertura na roça (a casa revirada), a nota fiscal, a viagem de ônibus e a chegada;
   - para cada um dos 24 chefes: VS + apresentação (ele quer o carro a gás) e o INTERROGATÓRIO
     (ele nega, é ameaçado, conta um pedaço da história sem dizer nomes, a coleira apita e explode);
   - flashbacks pintados (a oficina de 1989, a noite em que Ilhéus brilhou, o incêndio de 1990, o carro na TV);
   - o final (liga com o Da Roça Origens): o Patrão é o Augusto Dourado num corpo de robô, o Da Roça tira o pai VIVO do Colosso e abraça ele,
     o Augusto vira sinal e toma as máquinas, Ilhéus vira campo de batalha e o Da Roça volta pra 1989 pra estragar a carreira do pai. CONTINUA...
   Tudo em pixel desenhado por código. Sem onomatopeia: explosão é luz, fumaça e silêncio. */
(() => {
  'use strict';
  const RT = window.Roteiro, L = window.IlheusLore;
  if (!RT?.register || !L || window.IlheusCinema) return;
  const W = 960, H = 540, TAU = Math.PI * 2, X = window.IlheusPx;
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const P = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h)); };
  const txt = (c, s, x, y, col, o = {}) => { const f = window.CampanhaCamadas?.kit?.pxText; if (f) return f(c, s, x, y, col, o); c.save(); c.font = `bold ${8 * (o.s || 1)}px monospace`; c.textAlign = o.align || 'center'; c.textBaseline = 'top'; if (o.sombra) { c.fillStyle = o.sombra; c.fillText(s, x + (o.s || 1), y + (o.s || 1)); } c.fillStyle = col; c.fillText(s, x, y); c.restore(); };
  const ator = (c, id, x, y, o = {}) => { try { window.Art.drawCharacter(c, id, x, y, { frame: o.frame || 0, facing: o.facing || 1, grounded: true, scale: o.scale || 1, emotion: o.emotion, ...o }); } catch (e) {} };

  /* ---------- nomes (Roteiro carrega depois dos arquivos de personagens: registra aqui) ---------- */
  const NOMES = { ...(window.IlheusPersonagens?.nomes || {}), ...(window.IlheusGente?.nomes || {}), ...(L.NOMES || {}), c3_patrao: 'O Patrão', c3b_lauro: 'Inspetor Lauro', c3b_boneco: 'Seu Edilson?', c3b_colosso: 'Colosso' };
  for (const id of ['daroca', 'reeis', 'jorge', 'dede', 'ollyan', 'igor', 'amanda', 'davi', 'nikolas', 'c3_edilson', 'c3_zeze', 'c3_netinho', 'c3_taina', 'c3_gabriela', 'c3_mestre_arraia', 'c3_lauro', 'c3n_paulinha', 'c3n_zefa', 'c3n_vagner', 'c3n_padre', 'c3n_rapaz_luz', 'miguel', 'kaique', 'lucas'])
    NOMES['luto:' + id] = NOMES[id] || ({ daroca: 'Da Roça', reeis: 'Reeis', jorge: 'Jorge', dede: 'Dedé', ollyan: 'Ollyan', igor: 'Igor', amanda: 'Amanda', davi: 'Davi', nikolas: 'Nikolas', miguel: 'Miguel', kaique: 'Kaique', lucas: 'Lucas' })[id] || id;
  const CENARIOS = { casa_roca: 63, rodoviaria_itabuna: 64, rodoviaria_ilheus: 65, praia_cristo: 66, ponte: 67, bar_vesubio: 68, rua_jorge_amado: 69, mercado: 70, porto: 71, armazem: 72, farol: 73, milionarios: 74, olivenca: 75, lagoa: 76, rio_cachoeira: 77, manguezal: 78, cabruca: 79, vila: 80, aeroporto: 81, cassino: 82, palacio: 83, iate: 84, fabrica: 85, laboratorio: 86, torre: 87, cemiterio: 88, rodovia: 89, orla: 60, centro: 61, fazenda: 62 };

  /* =====================================================================
     FUNDOS PINTADOS (desenhados em coordenadas de tela: câmera x=480, zoom 1)
     ===================================================================== */
  const tela = (w) => w.setTransform(1, 0, 0, 1, 0, 0);
  function papel(w, x, y, ww, hh, rot, cor = '#f4efe0') { w.save(); w.translate(x, y); w.rotate(rot); P(w, -ww / 2 + 4, -hh / 2 + 6, ww, hh, 'rgba(0,0,0,.35)'); P(w, -ww / 2, -hh / 2, ww, hh, cor); return w; }
  const fundos = {
    // a nota fiscal na mesa revirada, com a passagem grampeada. p.verso mostra o bilhete atrás.
    nota_fiscal(w, { tt, p }) {
      tela(w); P(w, 0, 0, W, H, '#3a2414'); for (let i = 0; i < 18; i++) P(w, 0, i * 30 + (i % 3), W, 2, '#2e1c10'); for (let i = 0; i < 40; i++) P(w, hash(i) * W, hash(i + 9) * H, 30 + hash(i + 3) * 60, 1, '#4a301c');
      // papéis espalhados e a luz da janela
      for (let i = 0; i < 9; i++) { papel(w, 80 + hash(i + 40) * 800, 60 + hash(i + 41) * 420, 90, 120, hash(i + 42) - .5, '#d8d2c0'); for (let k = 0; k < 6; k++) P(w, -36, -44 + k * 14, 60 + hash(i * 7 + k) * 10, 2, '#a8a090'); w.restore(); }
      w.fillStyle = 'rgba(255,214,150,.12)'; for (let y = 0; y < H; y += 6) { const k = y / H; w.fillRect(Math.round((300 * k) / 6) * 6, y, Math.round((380 + (520 - 380) * k) / 6) * 6, 6); }
      const verso = p.verso, vira = clamp((tt - (p.vira ?? 99)) / .5, 0, 1), sx = verso ? 1 : Math.cos(vira * Math.PI);
      w.save(); w.translate(W / 2 - 60, H / 2); w.scale(Math.abs(sx) < .02 ? .02 : sx, 1); w.rotate(-.04);
      P(w, -150 + 6, -200 + 8, 300, 400, 'rgba(0,0,0,.4)'); P(w, -150, -200, 300, 400, '#f6f2e6');
      if (!verso && sx > 0) {
        P(w, -150, -200, 300, 46, '#e8e2d0'); txt(w, 'CACAU DOURADO S.A.', 0, -188, '#3a2a1a', { s: 2 }); txt(w, 'ILHEUS - BA  CNPJ 00.000.000/0001-89', 0, -166, '#6a5a4a');
        // o mascote sorridente no cabeçalho
        P(w, -138, -194, 26, 34, '#c8842a'); P(w, -134, -190, 18, 26, '#e8a83a'); P(w, -131, -184, 4, 4, '#1a0e06'); P(w, -121, -184, 4, 4, '#1a0e06'); P(w, -132, -175, 14, 2, '#1a0e06'); P(w, -133, -177, 2, 2, '#1a0e06'); P(w, -119, -177, 2, 2, '#1a0e06');
        txt(w, 'NOTA FISCAL DE VENDA', 0, -138, '#3a2a1a', { s: 2 });
        const it = [['1  VALVULA DE LATAO (ESPECIAL)', '0,00'], ['1  BOBINA DE COBRE 0.8MM', '0,00'], ['   SERVICO: CALIBRAGEM', '----']]; it.forEach(([a, b], i) => { txt(w, a, -134, -110 + i * 20, '#2a2a2a', { align: 'left' }); txt(w, b, 134, -110 + i * 20, '#2a2a2a', { align: 'right' }); });
        for (let k = 0; k < 14; k++) P(w, -134 + k * 20, -40, 12, 1, '#9a9488'); txt(w, 'CLIENTE: E. SANTOS', -134, -28, '#2a2a2a', { align: 'left' }); txt(w, 'DATA: 1989 / ??', -134, -10, '#8a2a1a', { align: 'left' });
        // a passagem de ônibus grampeada
        w.save(); w.translate(40, 90); w.rotate(.08); P(w, -112 + 4, -60 + 5, 224, 120, 'rgba(0,0,0,.3)'); P(w, -112, -60, 224, 120, '#e8f0f8'); P(w, -112, -60, 224, 26, '#2c6ab8'); txt(w, 'PASSAGEM RODOVIARIA', 0, -54, '#ffffff', { s: 2 });
        txt(w, 'ITABUNA  ->  ILHEUS', 0, -20, '#1a2a4a', { s: 2 }); txt(w, 'HOJE  21:40   POLTRONA 13', 0, 6, '#1a2a4a'); txt(w, 'PASSAGEIRO: DA ROCA', 0, 24, '#8a2a1a'); for (let k = 0; k < 20; k++) P(w, -100 + k * 10, 40, 6 - (k % 3) * 2, 14, '#1a1a1a'); w.restore();
        P(w, 20, 18, 3, 14, '#8a8a92'); P(w, 60, 18, 3, 14, '#8a8a92'); P(w, 20, 18, 43, 3, '#a8a8b0');
      } else {
        // o verso: a letra do pai, de caneta azul, tremida
        const msg = 'FILHO,', msg2 = 'NAO CONFIA', msg3 = 'NO SORRISO.', k = verso ? clamp(tt / 3, 0, 1) : 0;
        for (let i = 0; i < 12; i++) P(w, -134, -150 + i * 28, 268, 1, '#c8d8e8');
        const linhas = [msg, msg2, msg3], tot = msg.length + msg2.length + msg3.length; let n = Math.floor(k * tot);
        linhas.forEach((l, i) => { const s = l.slice(0, Math.max(0, n)); n -= l.length; w.save(); w.translate(Math.sin(i * 3 + tt) * .6, 0); txt(w, s, -120, -110 + i * 56, '#1a3a8a', { s: 4, align: 'left' }); w.restore(); });
        if (k >= 1) { txt(w, '- PAI', 110, 70, '#1a3a8a', { s: 2, align: 'right' }); for (let i = 0; i < 4; i++) P(w, -40 + i * 26, 130, 18, 18, i % 2 ? '#e8c24c' : '#c8842a'); txt(w, '1989', 0, 160, '#8a2a1a', { s: 2 }); }
      }
      w.restore();
      // vinheta
      X.vinheta(w, W, H, .8, 8, 9);
    },
    // dentro do ônibus da noite: janelas com os postes passando
    onibus_noite(w, { tt }) {
      tela(w); P(w, 0, 0, W, H, '#0e1020');
      for (let j = 0; j < 3; j++) { const x0 = 60 + j * 300; P(w, x0, 70, 260, 200, '#141a34');
        // céu e estrada passando
        w.save(); w.beginPath(); w.rect(x0, 70, 260, 200); w.clip(); P(w, x0, 70, 260, 120, '#1a2450'); for (let i = 0; i < 20; i++) P(w, x0 + hash(i + j * 30) * 260, 76 + hash(i + 3) * 80, 2, 2, '#e8e8ff');
          const mx = ((-tt * 40 + j * 300) % 600 + 600) % 600; for (let k = 0; k < 4; k++) { const mx2 = x0 + ((mx + k * 160) % 600) - 160; X.elipse(w, mx2, 200, 120, 40, '#0a1220', 4); X.copa(w, mx2 - 40, 176, 34, 18, '#0e1a2a', '#081018', '#16263a', 4, k + j * 7); }
          P(w, x0, 196, 260, 74, '#121622');
          for (let k = 0; k < 3; k++) { const px2 = x0 + (((-tt * 520 + k * 330 + j * 300) % 990) + 990) % 990 - 100; P(w, px2, 92, 6, 170, '#3a3a44'); P(w, px2 - 18, 96, 40, 4, '#3a3a44'); P(w, px2 + 10, 100, 12, 6, '#ffe8a0'); w.fillStyle = 'rgba(255,230,160,.16)'; for (let y = 104; y < 270; y += 6) { const k = (y - 104) / 166; w.fillRect(Math.round(px2 + 16 - 56 * k), y, Math.round(8 + 112 * k), 6); } }
          for (let k = 0; k < 10; k++) P(w, x0 + (((-tt * 700 + k * 60) % 600) + 600) % 600 - 100, 252, 30, 3, '#d8c060');
        w.restore(); P(w, x0, 70, 260, 6, '#2a2e40'); P(w, x0, 264, 260, 8, '#2a2e40'); P(w, x0 + 126, 70, 6, 200, '#2a2e40'); P(w, x0 + 10, 80, 60, 3, 'rgba(255,255,255,.08)'); }
      P(w, 0, 0, W, 64, '#1a1c2a'); for (let i = 0; i < 12; i++) P(w, 20 + i * 80, 30, 50, 6, '#2a2c3a'); P(w, 0, 272, W, 268, '#1c1e2c');
      // poltronas
      for (let i = 0; i < 5; i++) { const x = 40 + i * 200; P(w, x, 300, 150, 150, '#2c3a6a'); P(w, x + 6, 306, 138, 40, '#3a4a8a'); for (let k = 0; k < 6; k++) P(w, x + 10 + k * 22, 352, 14, 90, k % 2 ? '#34427a' : '#2c3a6a'); P(w, x, 296, 150, 6, '#4a5a9a'); }
      w.fillStyle = 'rgba(255,240,200,.05)'; w.fillRect(0, 0, W, H); X.vinheta(w, W, H, .7, 8, 8);
    },
    // 1989: a oficina do Pontal (de dia ou de noite)
    oficina_1989(w, { tt, p }) {
      tela(w); const noite = !!p.noite, fogo = !!p.fogo;
      P(w, 0, 0, W, H, noite ? '#101830' : '#7ab8d8'); if (!noite) P(w, 0, 200, W, 140, '#9ac8e0'); else for (let i = 0; i < 50; i++) P(w, hash(i) * W, hash(i + 2) * 200, 2, 2, '#e8e8ff');
      // mar e a baía de Ilhéus ao fundo
      P(w, 0, 300, W, 50, noite ? '#14223a' : '#3a8ab8'); for (let i = 0; i < 30; i++) P(w, hash(i + 7) * W, 306 + hash(i + 8) * 40, 20, 2, noite ? '#2a3a5a' : '#8ac8e8');
      // o galpão
      P(w, 120, 120, 720, 300, noite ? '#3a2a24' : '#b88a5a'); for (let i = 0; i < 18; i++) P(w, 120 + i * 40, 120, 2, 300, noite ? '#2a1e18' : '#a07848'); P(w, 100, 100, 760, 26, noite ? '#2a1a14' : '#7a4a2a');
      P(w, 300, 132, 360, 40, '#f2e6c0'); txt(w, 'OFICINA PONTAL', 480, 138, '#3a2a1a', { s: 3 }); txt(w, 'E.  &  ???', 480, 162, '#8a2a1a', { s: 1 });
      P(w, 200, 200, 560, 220, noite ? '#120c0a' : '#4a3424'); // porta aberta
      // bancada com o MOTOR EDILSON-1 brilhando
      P(w, 380, 330, 200, 14, '#6a4a2a'); P(w, 390, 344, 10, 76, '#4a3020'); P(w, 560, 344, 10, 76, '#4a3020');
      const brilho = .5 + Math.sin(tt * 3) * .25; P(w, 440, 290, 80, 40, '#8a8a92'); P(w, 444, 294, 72, 32, '#b8b8c0'); P(w, 470, 280, 20, 12, '#c8a030'); X.disco(w, 480, 310, 10, `rgba(120,230,255,${brilho})`, 4);
      X.brilho(w, 480, 310, 160, '120,230,255', brilho * .5, 8, 6);
      // cascas de cacau num cesto (o combustível)
      for (let i = 0; i < 8; i++) { P(w, 250 + (i % 4) * 16, 380 - Math.floor(i / 4) * 12, 14, 10, '#c8842a'); P(w, 252 + (i % 4) * 16, 382 - Math.floor(i / 4) * 12, 4, 6, '#e8a83a'); } P(w, 244, 392, 76, 28, '#7a5a2a');
      P(w, 0, 420, W, 120, noite ? '#2a2420' : '#c8b088'); for (let i = 0; i < 40; i++) P(w, hash(i + 20) * W, 424 + hash(i + 21) * 110, 8, 2, noite ? '#1a1612' : '#a89068');
      if (fogo) { // 1990: a oficina pegando fogo
        for (let i = 0; i < 70; i++) { const q = ((tt * (.6 + hash(i) * .5) + hash(i + 1)) % 1), x = 140 + hash(i + 2) * 680 + Math.sin(tt * 4 + i) * 8, y = 420 - q * (260 + hash(i + 3) * 160), s = (1 - q) * (18 + hash(i + 4) * 18);
          w.fillStyle = q < .3 ? 'rgba(255,240,160,.9)' : q < .6 ? 'rgba(255,140,40,.85)' : 'rgba(200,40,20,.6)'; w.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), Math.round(s), Math.round(s)); }
        for (let i = 0; i < 20; i++) { const q = ((tt * .2 + hash(i + 50)) % 1); X.fumaca(w, 200 + hash(i + 51) * 560 + q * 80, 160 - q * 200, 30 + q * 50, '40,30,30', (1 - q) * .6, 8); }
        w.fillStyle = `rgba(255,120,40,${.18 + Math.sin(tt * 9) * .05})`; w.fillRect(0, 0, W, H);
      }
    },
    // A NOITE EM QUE ILHÉUS BRILHOU: a cidade no apagão e a luz espalhando a partir do Pontal
    ilheus_1989(w, { tt }) {
      tela(w); P(w, 0, 0, W, H, '#060a18'); for (let i = 0; i < 90; i++) P(w, hash(i) * W, hash(i + 1) * 260, hash(i + 2) > .9 ? 2 : 1, 1, '#c8d0ff');
      X.disco(w, 820, 80, 18, '#d8d8c8', 4); X.disco(w, 828, 74, 14, '#060a18', 4); X.brilho(w, 820, 80, 60, '200,210,255', .12, 6, 4); P(w, 0, 360, W, 180, '#0a1426');
      const k = clamp((tt - 1.6) / 3.2, 0, 1), cx = 480;
      // morros e o skyline histórico (catedral, casarões, o Cristo)
      for (let x = 0; x < W; x += 8) { const y = Math.round((260 + Math.sin(x * .01) * 30 + hash(Math.floor(x / 40) * 40) * 10) / 4) * 4; P(w, x, y, 8, 360 - y, '#0c1220'); if (hash(x) > .7) P(w, x, y - 4, 4, 4, '#101a2c'); }
      for (let i = 0; i < 46; i++) { const x = i * 21, h = 30 + hash(i + 70) * 60, d = Math.abs(x + 10 - cx) / 480, aceso = k > d; P(w, x, 360 - h, 20, h, '#121a2a');
        for (let a = 0; a < 3; a++) for (let b = 0; b < Math.floor(h / 14); b++) if (hash(i * 9 + a * 3 + b) > .35) P(w, x + 3 + a * 6, 364 - h + 4 + b * 14, 3, 5, aceso ? (hash(i + a + b) > .5 ? '#ffe08a' : '#fff2c0') : '#1a2232'); }
      // a catedral
      P(w, 450, 250, 60, 110, '#141c2c'); P(w, 456, 220, 16, 40, '#141c2c'); P(w, 488, 220, 16, 40, '#141c2c'); if (k > .02) { P(w, 470, 300, 20, 30, '#ffe08a'); P(w, 460, 230, 8, 10, '#ffe08a'); P(w, 492, 230, 8, 10, '#ffe08a'); }
      // reflexo no mar e postes acendendo em cadeia
      for (let i = 0; i < 24; i++) { const x = 20 + i * 40, d = Math.abs(x - cx) / 480, aceso = k > d; P(w, x, 340, 2, 20, '#2a2a34'); if (aceso) { P(w, x - 2, 338, 6, 4, '#fff2c0'); w.fillStyle = 'rgba(255,230,150,.12)'; w.fillRect(x - 6, 362, 14, 80 + hash(i) * 60); } }
      if (k > 0 && k < 1) { w.save(); w.globalCompositeOperation = 'lighter'; X.anelElipse(w, cx, 360, 40 + k * 520, (40 + k * 520) * .55, 24, 'rgba(120,230,255,.16)', 8); X.anelElipse(w, cx, 360, 20 + k * 500, (20 + k * 500) * .55, 8, 'rgba(200,250,255,.2)', 8); w.restore(); }
      if (k >= 1) { w.save(); w.globalCompositeOperation = 'lighter'; w.fillStyle = 'rgba(255,220,140,.06)'; w.fillRect(0, 0, W, H); w.restore(); }
      txt(w, k < .05 ? 'ILHEUS, 1989. APAGAO.' : 'A NOITE EM QUE ILHEUS BRILHOU', W / 2, 40, '#ffe9b0', { s: 3, sombra: '#000' });
    },
    // o mundo acendendo: um mapa-múndi com luzinhas, cada uma um motor dado de graça
    mundo_luz(w, { tt }) {
      tela(w); P(w, 0, 0, W, H, '#081428'); const k = clamp(tt / 6, 0, 1);
      const terra = [[140, 120, 160, 90], [220, 210, 90, 140], [420, 110, 150, 70], [450, 190, 110, 150], [580, 100, 240, 120], [720, 300, 110, 70]];
      for (const [x, y, ww, hh] of terra) for (let i = 0; i < ww; i += 6) for (let j = 0; j < hh; j += 6) { const dx = (i - ww / 2) / (ww / 2), dy = (j - hh / 2) / (hh / 2); if (dx * dx + dy * dy < 1 - hash(x + i * 3 + j) * .25) P(w, x + i, y + j, 5, 5, '#1c3a2a'); }
      const ilheus = [292, 300]; P(w, ilheus[0] - 3, ilheus[1] - 3, 6, 6, '#ffe24a');
      for (let i = 0; i < 70; i++) { const tx = 120 + hash(i + 3) * 720, ty = 110 + hash(i + 4) * 300, d = Math.hypot(tx - ilheus[0], ty - ilheus[1]) / 700; if (k < d) continue; const q = clamp((k - d) * 6, 0, 1);
        X.curva(w, ilheus[0], ilheus[1], (tx + ilheus[0]) / 2, Math.min(ty, ilheus[1]) - 60, tx, ty, `rgba(255,226,74,${.3 * (1 - q)})`, 2);
        P(w, tx - 1, ty - 1, 3, 3, '#ffe9b0'); if (Math.sin(tt * 5 + i) > .6) { P(w, tx - 4, ty, 9, 1, '#fff2c0'); P(w, tx, ty - 4, 1, 9, '#fff2c0'); } }
      txt(w, 'OS DESENHOS FORAM DE GRACA. O MUNDO ACENDEU.', W / 2, 470, '#ffe9b0', { s: 2, sombra: '#000' });
    },
    // a TV: o carro voando em Itabuna, visto pela câmera de um drone da Firma
    tv_carro(w, { tt }) {
      tela(w); P(w, 0, 0, W, H, '#0a0a0e'); P(w, 140, 50, 680, 420, '#2a2a30'); P(w, 160, 70, 640, 380, '#0e1a2a');
      w.save(); w.beginPath(); w.rect(160, 70, 640, 380); w.clip();
      P(w, 160, 70, 640, 250, '#5aa8d8'); for (let i = 0; i < 6; i++) X.nuvem(w, 160 + ((i * 140 + tt * 20) % 700), 100 + (i % 3) * 30, 90, '#f0f8ff', '#b8d0e8', '#ffffff', 4, i);
      P(w, 160, 320, 640, 130, '#3a6a3a'); for (let i = 0; i < 12; i++) P(w, 170 + i * 55, 300 - hash(i) * 40, 40, 30 + hash(i) * 40, '#c8b8a0');
      const cx = 300 + ((tt * 80) % 500), cy = 200 + Math.sin(tt * 2) * 20; w.save(); w.translate(cx, cy); w.scale(.8, .8); try { window.Art.drawVehicle(w, 0, 0, tt); } catch (e) {} w.restore();
      for (let i = 0; i < 5; i++) P(w, cx - 60 - i * 20, cy - 10 + Math.sin(tt * 8 + i) * 3, 14, 3, 'rgba(255,255,255,.4)');
      for (let y = 70; y < 450; y += 4) P(w, 160, y, 640, 1, 'rgba(0,0,0,.18)');
      // a mira do drone e o carimbo da Firma
      for (const [a, b] of [[-50, -40], [38, -40], [-50, 18], [38, 18]]) { P(w, cx + a, cy + b + (b > 0 ? 10 : 0), 12, 2, '#ff3a3a'); P(w, cx + a + (a > 0 ? 10 : 0), cy + b, 2, 12, '#ff3a3a'); } P(w, cx - 1, cy - 50, 2, 14, '#ff3a3a'); P(w, cx - 1, cy + 26, 2, 14, '#ff3a3a');
      txt(w, 'ALVO: MOTOR E-1  STATUS: VIVO', cx, cy + 40, '#ff5a5a'); if (Math.sin(tt * 6) > 0) { P(w, 176, 84, 10, 10, '#ff2a2a'); txt(w, 'REC', 192, 84, '#ff5a5a', { align: 'left' }); }
      P(w, 160, 404, 640, 46, '#c42a1a'); txt(w, 'URGENTE: CARRO VOA EM ITABUNA', 480, 412, '#ffffff', { s: 2 }); txt(w, 'JORNAL DA TARDE', 480, 434, '#ffe9b0');
      w.restore(); P(w, 440, 470, 80, 20, '#1a1a20'); P(w, 760, 476, 10, 10, '#3aff6a');
    },
    // o céu chovendo (fundo do CONTINUA)
    ceu_chuva(w, { tt }) {
      tela(w); X.faixas(w, 0, 0, W, H, ['#22262f', '#2a2e3a', '#323744', '#3a404e', '#434957', '#4a505e', '#525866', '#5a606a'], 4);
      for (let i = 0; i < 16; i++) { const x = ((i * 130 + tt * (6 + (i % 3) * 4)) % 1300) - 170, y = 40 + (i % 5) * 70; X.nuvem(w, x - 160, y - 30, 320, i % 2 ? '#2a2e3a' : '#545a68', i % 2 ? '#1e222c' : '#3e4452', i % 2 ? '#363a48' : '#646a78', 8, i); }
      const luz = clamp((tt - 4) / 3, 0, 1); if (luz > 0) { w.save(); w.globalCompositeOperation = 'lighter'; w.fillStyle = `rgba(255,230,180,${luz * .12})`; for (let y = 0; y < H; y += 8) { const k = y / H; w.fillRect(Math.round((560 - 40 * k) / 8) * 8, y, Math.round((80 + 160 * k) / 8) * 8, 8); } for (let i = 0; i < 30; i++) { const q = (tt * .1 + hash(i)) % 1; P(w, 540 + hash(i + 3) * 200 * q + 20, q * H, 2, 2, `rgba(255,240,200,${luz * .5})`); } w.restore(); }
      for (let i = 0; i < 220; i++) { const y = (hash(i + 3) * H + tt * (620 + hash(i) * 260)) % (H + 40) - 20, x = (hash(i + 7) * 1000 + y * .25) % 1000 - 20; P(w, x, y, 1, 10, 'rgba(200,210,230,.5)'); }
    },
    // a caixa de sapato que a mãe escondia em cima do guarda-roupa: a carreira de inventor do pai
    caixa_fotos(w, { t: tt }) {
      tela(w); P(w, 0, 0, W, H, '#4a2e1a'); for (let i = 0; i < 18; i++) P(w, 0, i * 30 + (i % 3), W, 2, '#3e2614'); for (let i = 0; i < 50; i++) P(w, hash(i) * W, hash(i + 9) * H, 20 + hash(i + 3) * 40, 2, '#563620');
      // a caixa aberta
      P(w, 60, 300, 300, 200, '#c8b8a0'); P(w, 72, 312, 276, 176, '#3a2a20'); P(w, 60, 300, 300, 10, '#e8dcc4'); P(w, 40, 250, 340, 46, '#b8a890'); P(w, 40, 250, 340, 6, '#d8ccb4'); txt(w, 'NAO MEXE · MAE', 210, 266, '#8a1a10', { s: 2 });
      const k = (i) => ease((tt - .4 - i * .9) / .6);
      // 1. o recorte de jornal
      if (k(0) > 0) { papel(w, 520, 150 + (1 - k(0)) * 300, 300, 190, -.05, '#e8e0c8'); P(w, -140, -84, 280, 22, '#2a2a2a'); txt(w, 'DIARIO DE ITABUNA · 1988', 0, -80, '#e8e0c8'); txt(w, 'JOVEM INVENTA MOTOR', 0, -50, '#1a1a1a', { s: 2 }); txt(w, 'QUE ACENDE CASA SEM FIO', 0, -28, '#1a1a1a', { s: 2 });
        P(w, -130, -4, 110, 80, '#8a8478'); P(w, -118, 8, 40, 64, '#4a4440'); P(w, -88, 26, 50, 30, '#6a6458'); for (let i = 0; i < 7; i++) P(w, 0, 0 + i * 10, 120 - (i % 3) * 14, 4, '#9a9284'); w.restore(); }
      // 2. a formatura (beca e canudo)
      if (k(1) > 0) { papel(w, 780, 330 + (1 - k(1)) * 300, 170, 210, .08, '#f4f4f0'); P(w, -72, -92, 144, 150, '#7aa8c8'); P(w, -72, 20, 144, 38, '#5a8a5a');
        P(w, -22, -50, 44, 44, '#c68a5e'); P(w, -26, -62, 52, 14, '#1a1a1a'); P(w, -34, -66, 68, 6, '#1a1a1a'); P(w, 30, -62, 4, 18, '#e8c24c'); P(w, -10, -22, 20, 4, '#3a2418'); P(w, -36, -6, 72, 64, '#1a1a22'); P(w, 22, 6, 30, 8, '#f4efe0'); P(w, 34, 6, 6, 8, '#c42a1a');
        txt(w, 'ENG. ELETRICA · 1987', 0, 72, '#3a3a3a'); w.restore(); }
      // 3. a patente
      if (k(2) > 0) { papel(w, 400, 420 + (1 - k(2)) * 200, 200, 130, -.12, '#f0e8d0'); txt(w, 'CARTA PATENTE N. 0001', 0, -50, '#2a2a6a'); for (let i = 0; i < 5; i++) P(w, -80, -30 + i * 12, 160 - (i % 2) * 30, 4, '#b8ae98'); txt(w, 'MOTOR E-1 · EDILSON', 0, 34, '#1a1a1a'); P(w, 50, 20, 30, 30, '#c42a1a'); P(w, 56, 26, 18, 18, '#e84a3a'); w.restore(); }
      // 4. o troféu e o crachá falso de eletricista por cima
      if (k(3) > 0) { const y = 40 + (1 - k(3)) * 200; w.save(); w.translate(600, 0); P(w, 150, y + 90, 80, 14, '#5a3a1a'); P(w, 176, y + 50, 28, 40, '#c8a030'); P(w, 160, y, 60, 54, '#e8c24c'); P(w, 166, y + 6, 10, 40, '#fff2a0'); P(w, 146, y + 10, 14, 24, '#c8a030'); P(w, 220, y + 10, 14, 24, '#c8a030'); txt(w, '1o LUGAR', 190, y + 94, '#f4efe0'); w.restore(); }
      if (k(4) > 0) { papel(w, 230, 400 + (1 - k(4)) * 200, 150, 90, .15, '#f2c018'); P(w, -70, -40, 140, 18, '#e87a1a'); txt(w, 'CIA DE LUZ', 0, -36, '#ffffff'); P(w, -60, -12, 36, 44, '#c68a5e'); txt(w, 'EDILSON', 20, -6, '#1a1a1a'); txt(w, 'ELETRICISTA', 20, 10, '#1a1a1a'); w.restore(); }
      X.vinheta(w, W, H, .55);
    },
    // o rosto do Patrão rachando: por baixo da borracha, o metal do Augusto Dourado (p.tt conta o tempo da cena)
    rosto_robo(w, { t: tt }) {
      tela(w); X.faixas(w, 0, 0, W, H, ['#0a0a10', '#0e0c14', '#120e18', '#16101a', '#1a121c', '#1e141e'], 4);
      for (let i = 0; i < 160; i++) { const y = (hash(i + 3) * H + tt * (560 + hash(i) * 200)) % (H + 40) - 20, x = (hash(i + 7) * 1000 + y * .25) % 1000 - 20; P(w, x, y, 1, 9, 'rgba(170,180,210,.35)'); }
      const cx = 480, cy = 290, k = clamp((tt - 1.2) / 4, 0, 1), sh = tt > 1.2 && tt < 2.4 ? Math.round(Math.sin(tt * 60) * 3) : 0;
      w.save(); w.translate(sh, 0);
      // o chapéu fedora com a fita dourada
      P(w, cx - 190, cy - 170, 380, 16, '#14141a'); P(w, cx - 210, cy - 162, 30, 8, '#14141a'); P(w, cx + 180, cy - 162, 30, 8, '#14141a'); P(w, cx - 190, cy - 170, 380, 3, '#2a2a34'); P(w, cx - 120, cy - 246, 240, 82, '#14141a'); P(w, cx - 108, cy - 260, 216, 16, '#14141a'); P(w, cx - 20, cy - 262, 40, 10, '#0a0a0e'); P(w, cx + 80, cy - 240, 12, 70, '#1e1e26'); P(w, cx - 120, cy - 196, 240, 22, '#c8a020'); P(w, cx - 120, cy - 196, 240, 4, '#e8c24c'); P(w, cx - 110, cy - 258, 60, 6, '#24242c');
      // o rosto de borracha (silhueta escura do Patrão) em degraus
      const linhas = [[-120, 120], [-130, 130], [-134, 134], [-136, 136], [-134, 134], [-130, 130], [-124, 124], [-116, 116], [-104, 104], [-88, 88], [-70, 70]];
      linhas.forEach(([a, b], i) => P(w, cx + a, cy - 146 + i * 24, b - a, 24, i % 2 ? '#2a2428' : '#2e272c'));
      for (let i = 0; i < 90; i++) P(w, cx - 120 + hash(i) * 240, cy - 140 + hash(i + 2) * 240, 2, 2, '#1a161a');
      // por baixo: o crânio de metal aparece onde a borracha racha
      const placas = [[-30, -110, 120, 90], [10, -30, 110, 70], [-10, 30, 100, 60], [40, -100, 80, 200]];
      w.save(); w.beginPath(); for (let i = 0; i < 26; i++) { const q = i / 25; if (q > k) break; const yy = cy - 150 + q * 290, xx = cx + 10 + Math.sin(i * 1.7) * 22 + q * 40; w.rect(Math.round(xx - 8 - k * 70 * (1 - Math.abs(q - .45))), Math.round(yy), Math.round(16 + k * 150 * (1 - Math.abs(q - .45))), 12); } w.clip();
      P(w, cx - 140, cy - 160, 290, 320, '#6a7280'); for (const [x, y, ww, hh] of placas) { P(w, cx + x, cy + y, ww, hh, '#8a929e'); P(w, cx + x, cy + y, ww, 4, '#b8c0cc'); P(w, cx + x, cy + y + hh - 4, ww, 4, '#4a525e'); for (let j = 8; j < ww; j += 24) { P(w, cx + x + j, cy + y + 8, 4, 4, '#3a3e48'); P(w, cx + x + j, cy + y + hh - 12, 4, 4, '#3a3e48'); } }
      for (let i = 0; i < 6; i++) { P(w, cx + 20, cy - 80 + i * 32, 90, 2, i % 2 ? '#c8a020' : '#3aa8ff'); }
      // o olho vermelho do robô
      const ol = .6 + Math.sin(tt * 7) * .4; P(w, cx + 44, cy - 50, 40, 20, '#2a0808'); P(w, cx + 50, cy - 46, 28, 12, `rgba(255,40,30,${ol})`); X.brilho(w, cx + 64, cy - 40, 50, '255,40,30', .5 * ol, 4, 4);
      w.restore();
      // a rachadura (borda clara da borracha rasgada)
      for (let i = 0; i < 26; i++) { const q = i / 25; if (q > k) break; const yy = cy - 150 + q * 290, xx = cx + 10 + Math.sin(i * 1.7) * 22 + q * 40, ab = k * 75 * (1 - Math.abs(q - .45)); P(w, xx - 10 - ab, yy, 4, 12, '#4a3e44'); P(w, xx + 6 + ab, yy, 4, 12, '#4a3e44'); }
      // o olho que ainda é de gente, o bigode e o sorriso
      P(w, cx - 84, cy - 50, 40, 16, '#e8e2d0'); P(w, cx - 70, cy - 48, 14, 12, '#14100c'); P(w, cx - 94, cy - 64, 58, 6, '#14141a');
      P(w, cx - 70, cy + 40, 100, 14, '#14141a'); P(w, cx - 60, cy + 70, 80, 10, '#e8e2d0'); for (let i = 0; i < 6; i++) P(w, cx - 58 + i * 13, cy + 70, 2, 10, '#a8a090');
      // a corrente de ouro e o terno
      P(w, cx - 220, cy + 150, 440, 120, '#14141a'); P(w, cx - 30, cy + 150, 60, 120, '#e8e2d0'); P(w, cx - 12, cy + 160, 24, 110, '#c8a020'); for (let i = 0; i < 12; i++) P(w, cx - 110 + i * 18 + (i > 5 ? 20 : 0), cy + 150 + Math.abs(i - 5.5) * 6, 10, 6, '#e8c24c');
      w.restore();
      if (k > .2) for (let i = 0; i < 4; i++) if (hash(i + Math.floor(tt * 10)) > .6) { const y = hash(i * 7 + Math.floor(tt * 10)) * H; P(w, 0, y, W, 3 + hash(i) * 6, 'rgba(255,40,30,.18)'); }
      X.vinheta(w, W, H, .6);
    },
    // Ilhéus em guerra: céu vermelho, a catedral partida, drones caídos e postes acesos em vermelho
    campo_destruido(w, { tt }) {
      tela(w); X.faixas(w, 0, 0, W, H, ['#2a0a08', '#3a100a', '#4a160c', '#5e1e0e', '#742a10', '#8a3612', '#9a4416', '#6a2a12'], 4);
      for (let i = 0; i < 10; i++) { const x = ((i * 160 + tt * 8) % 1200) - 160; X.nuvem(w, x, 60 + (i % 4) * 40, 260, i % 2 ? '#2a1414' : '#3a1a14', '#1a0c0c', '#4a221a', 4, i); }
      // a silhueta da cidade quebrada e a catedral sem uma torre
      for (let i = 0; i < 40; i++) { const bh = 40 + hash(i + 30) * 110, x = i * 24, quebra = hash(i + 7) > .6; P(w, x, 360 - bh, 24, bh, '#1a0e0e'); if (quebra) { P(w, x + 4, 360 - bh - 8, 6, 8, '#1a0e0e'); P(w, x + 14, 360 - bh - 4, 4, 4, '#1a0e0e'); } else if (hash(i + 2) > .5) P(w, x + 8, 368 - bh, 6, 6, '#ff5a2a'); }
      P(w, 640, 150, 120, 210, '#140a0a'); P(w, 640, 90, 40, 60, '#140a0a'); P(w, 652, 70, 16, 20, '#140a0a'); P(w, 720, 110, 40, 40, '#140a0a'); P(w, 732, 100, 10, 10, '#140a0a'); P(w, 690, 200, 20, 40, '#ff7a2a');
      // fumaça subindo dos incêndios
      for (let f = 0; f < 5; f++) { const fx = 90 + f * 200; for (let k = 0; k < 6; k++) { const q = (tt * .25 + k / 6 + f * .13) % 1; X.fumaca(w, fx + Math.sin(q * 5 + f) * 20, 340 - q * 260, 14 + q * 50, '30,20,20', (1 - q) * .6, 4); } }
      // o chão: asfalto rachado, crateras, escombros
      X.faixas(w, 0, 360, W, 180, ['#2a2224', '#241e20', '#1e1a1c', '#1a1618'], 4);
      for (let i = 0; i < 70; i++) P(w, hash(i + 11) * W, 370 + hash(i + 12) * 160, 6 + hash(i) * 18, 4, '#3a3234');
      for (const [x, y, r] of [[160, 430, 60], [720, 470, 80], [470, 510, 50]]) { X.elipse(w, x, y, r, r * .25, '#0e0a0a', 4); X.elipse(w, x, y - 2, r * .7, r * .16, '#2a0e08', 4); }
      // drones caídos e um poste com a luz vermelha do Augusto
      for (const [x, y] of [[90, 470], [820, 430], [600, 500]]) { P(w, x - 24, y - 8, 48, 12, '#3a3e48'); P(w, x - 34, y - 12, 20, 4, '#5a5e68'); P(w, x + 14, y - 4, 22, 4, '#5a5e68'); if (Math.sin(tt * 5 + x) > .3) P(w, x - 3, y - 6, 6, 4, '#ff2a1a'); }
      for (const x of [40, 900]) { P(w, x, 200, 10, 240, '#1a1418'); P(w, x - 20, 200, 50, 8, '#1a1418'); const a = .6 + Math.sin(tt * 3 + x) * .4; P(w, x - 16, 208, 14, 8, `rgba(255,40,30,${a})`); X.brilho(w, x - 9, 214, 40, '255,40,30', .35 * a, 4, 3); }
      // fogo nas crateras
      for (let i = 0; i < 18; i++) { const x = 140 + (i % 6) * 112 + hash(i) * 30, base = 420 + Math.floor(i / 6) * 35, h = 10 + Math.abs(Math.sin(tt * 9 + i)) * 18; P(w, x, base - h, 8, h, '#ff7a2a'); P(w, x + 2, base - h * .6, 4, h * .6, '#ffd24a'); }
      // brasas no ar
      for (let i = 0; i < 50; i++) { const q = (hash(i) + tt * (.1 + hash(i + 3) * .1)) % 1; P(w, hash(i + 5) * W + Math.sin(tt + i) * 20, H - q * H, 2, 2, `rgba(255,${120 + hash(i) * 100 | 0},40,${1 - q})`); }
      X.vinheta(w, W, H, .55);
    },
    // o túnel do tempo: o carro a gás rasgando os anos, de 2026 até 1989
    tunel_tempo(w, { t: tt }) {
      tela(w); P(w, 0, 0, W, H, '#04040c'); const cx = 480, cy = 270;
      for (let i = 14; i >= 0; i--) { const q = ((i / 14) + tt * .7) % 1, sx = 20 + q * q * 560, sy = 12 + q * q * 320, cor = i % 3 === 0 ? '#3aa8ff' : i % 3 === 1 ? '#c8a020' : '#7a3aff'; w.globalAlpha = Math.min(1, q * 1.6);
        P(w, cx - sx, cy - sy, sx * 2, 4, cor); P(w, cx - sx, cy + sy - 4, sx * 2, 4, cor); P(w, cx - sx, cy - sy, 4, sy * 2, cor); P(w, cx + sx - 4, cy - sy, 4, sy * 2, cor); }
      w.globalAlpha = 1;
      for (let i = 0; i < 90; i++) { const a = hash(i) * TAU, q = (hash(i + 4) + tt * (.5 + hash(i + 8))) % 1, r = q * q * 640; P(w, cx + Math.cos(a) * r, cy + Math.sin(a) * r * .6, 2 + q * 6, 2, `rgba(220,240,255,${q})`); }
      for (let i = 0; i < 6; i++) if (hash(i + Math.floor(tt * 8)) > .5) { const a = hash(i * 9 + Math.floor(tt * 8)) * TAU; X.raio(w, cx, cy, cx + Math.cos(a) * 400, cy + Math.sin(a) * 260, 'rgba(160,230,255,.8)', 4, i + Math.floor(tt * 8), 26); }
      X.brilho(w, cx, cy, 90, '140,230,255', .55, 4, 5);
      const sc = .7 + Math.sin(tt * 3) * .04; w.save(); w.translate(cx, cy + 20 + Math.sin(tt * 9) * 3); w.scale(sc, sc); try { window.Art.drawVehicle(w, 0, 0, tt); } catch (e) {} w.restore();
      const ano = Math.round(2026 - clamp(tt / 5.6, 0, 1) * 37); txt(w, String(ano), cx, 60, ano === 1989 ? '#ffe24a' : '#e8f4ff', { s: 6, sombra: '#000' });
      if (tt > 5.6) txt(w, 'ILHEUS, BAHIA', cx, 120, '#ffe9b0', { s: 2, sombra: '#000' });
    },
    // o quadro de investigação (para o fim de cada interrogatório, quando a pista é presa)
    quadro_pistas(w, { tt, p }) {
      tela(w); P(w, 0, 0, W, H, '#5a3a22'); P(w, 40, 30, 880, 480, '#b8885a'); for (let i = 0; i < 300; i++) P(w, 40 + hash(i) * 880, 30 + hash(i + 1) * 480, 2, 2, hash(i + 2) > .5 ? '#a87a4a' : '#c89a6a');
      const n = Number(p.n) || 0, lista = Object.values(L.PISTAS).slice(0, Math.max(1, n));
      const pos = (i) => [100 + (i % 8) * 106 + hash(i) * 20, 70 + Math.floor(i / 8) * 112 + hash(i + 5) * 16];
      lista.forEach((q, i) => { if (!i) return; const [a, b] = pos(i - 1), [x, y] = pos(i); X.curva(w, a + 30, b + 10, (a + x) / 2 + 30, Math.max(b, y) + 24, x + 30, y + 10, '#8a1a10', 2); X.curva(w, a + 30, b + 8, (a + x) / 2 + 30, Math.max(b, y) + 22, x + 30, y + 8, '#d83a2a', 2); });
      lista.forEach((q, i) => { const [x, y] = pos(i), nova = i === lista.length - 1, k = nova ? ease((tt - .3) / .5) : 1; if (k <= 0) return; w.save(); w.translate(x + 30, y + 40 - (1 - k) * 60); w.rotate((hash(i + 9) - .5) * .2); P(w, -32, -32, 64, 72, nova ? '#fff8e0' : '#ece4d0'); P(w, -26, -26, 52, 34, '#2a2a30'); icone(w, q.icone, -10, -18); txt(w, q.titulo.slice(0, 12).toUpperCase(), 0, 12, '#2a1a10'); P(w, -4, -36, 8, 8, '#c42a1a'); w.restore(); });
      // o centro: um "?" e o sorriso
      w.save(); w.translate(W - 120, H - 110); P(w, -50, -50, 100, 100, '#f4efe0'); txt(w, '?', 0, -40, '#2a1a10', { s: 8 }); w.restore();
    }
  };
  function icone(w, tipo, x, y) { const q = (a, b, ww, hh, col) => P(w, x + a * 2, y + b * 2, ww * 2, hh * 2, col);
    switch (tipo) {
      case 'anel': q(2, 3, 6, 6, '#e8c24c'); q(3, 4, 4, 4, '#2a2a30'); q(4, 1, 2, 3, '#c8842a'); break;
      case 'van': q(0, 3, 10, 5, '#f2f2f2'); q(1, 4, 3, 2, '#5ac8e8'); q(1, 8, 2, 2, '#1a1a1a'); q(7, 8, 2, 2, '#1a1a1a'); q(5, 5, 4, 1, '#c8842a'); break;
      case 'foto': q(0, 1, 10, 8, '#f4f4f4'); q(1, 2, 8, 5, '#5a7a9a'); q(3, 3, 3, 3, '#e8a83a'); break;
      case 'caixa': q(1, 2, 8, 7, '#a87a3a'); q(1, 2, 8, 2, '#c89a5a'); q(4, 2, 2, 7, '#7a5a2a'); break;
      case 'coleira': q(1, 4, 8, 3, '#2a2a30'); q(4, 3, 2, 5, '#3a3a40'); q(4, 4, 2, 2, Math.sin(performance.now() / 120) > 0 ? '#ff2a2a' : '#5a1a1a'); break;
      case 'valvula': q(3, 1, 4, 8, '#c8a030'); q(2, 3, 6, 2, '#e8c24c'); q(4, 0, 2, 1, '#8ae8ff'); break;
      case 'mascara': q(1, 1, 8, 8, '#c8842a'); q(2, 3, 2, 2, '#1a0e06'); q(6, 3, 2, 2, '#1a0e06'); q(2, 6, 6, 1, '#1a0e06'); break;
      default: q(1, 1, 8, 8, '#e8e2d0'); for (let i = 0; i < 3; i++) q(2, 2 + i * 2, 6, 1, '#6a5a4a');
    } }

  /* =====================================================================
     EFEITOS
     ===================================================================== */
  const efeitos = {
    // o título do capítulo
    titulo_c3(c, e, t, { win }) {
      const f = win(Number(e.dur) || 5); if (!f.on) return; const k = t - f.t0, a = Math.min(1, k / .6, (f.t0 + f.d - t) / .6);
      c.save(); c.globalAlpha = a * .86; P(c, 0, 0, W, H, '#05060c'); c.globalAlpha = a;
      for (let i = 0; i < 40; i++) { const x = hash(i) * W, y = (hash(i + 1) * H + k * 20) % H; P(c, x, y, 2, 2, i % 3 ? '#3a4a6a' : '#e8c24c'); }
      txt(c, 'CAPITULO 3  -  ILHEUS', W / 2, 170, '#c8b898', { s: 3 });
      const T = 'O MOTOR DO MEU PAI', kk = clamp((k - .5) / 1.6, 0, 1); txt(c, T.slice(0, Math.ceil(T.length * kk)), W / 2, 220, '#ffe9b0', { s: 6, sombra: '#3a1a0a' });
      if (k > 2.2) { c.globalAlpha = a * clamp(k - 2.2, 0, 1); txt(c, 'uma cidade alegre. um segredo sombrio.', W / 2, 310, '#e8433a', { s: 2 }); }
      c.restore();
    },
    // explosão da coleira: clarão, bola de fogo pixelada, anel de choque, fumaça e cacos
    explosao(c, e, t) {
      const t0 = Number(e.t) || 0; if (t < t0) return; const k = t - t0, x = Number(e.x) || W / 2, y = Number(e.y) || 260, sc = Number(e.tam) || 1; if (k > 4) return;
      if (k < .25) { c.fillStyle = `rgba(255,250,235,${(1 - k / .25) * .95})`; c.fillRect(0, 0, W, H); }
      const r = Math.min(1, k / .35) * 120 * sc; if (k < 1.1) { const a = 1 - clamp((k - .35) / .75, 0, 1);
        for (let i = 0; i < 60; i++) { const ang = hash(i) * TAU, d = hash(i + 1) * r, s = (10 + hash(i + 2) * 20) * sc * (1 - k * .5); c.fillStyle = d < r * .35 ? `rgba(255,250,200,${a})` : d < r * .7 ? `rgba(255,150,40,${a})` : `rgba(200,50,20,${a * .9})`; c.fillRect(Math.round(x + Math.cos(ang) * d - s / 2), Math.round(y + Math.sin(ang) * d * .8 - s / 2), Math.round(s), Math.round(s)); }
        X.anelElipse(c, x, y + 40, r * 2, r * .4, 8, `rgba(255,240,200,${a})`, 4); }
      for (let i = 0; i < 30; i++) { const q = clamp((k - .2) / 3.6, 0, 1), ang = hash(i + 7) * TAU, d = 30 + q * (80 + hash(i + 8) * 120) * sc; X.fumaca(c, x + Math.cos(ang) * d, y - q * 90 + Math.sin(ang) * d * .5, (18 + q * 40) * sc, '50,46,46', (1 - q) * .75, 6); }
      for (let i = 0; i < 16; i++) { const vx = (hash(i + 30) - .5) * 600, vy = -200 - hash(i + 31) * 300, px2 = x + vx * k, py = y + vy * k + 600 * k * k; if (py < H) P(c, px2, py, 4, 4, hash(i) > .5 ? '#2a2a30' : '#ff5a2a'); }
    },
    // a coleira em close num círculo, piscando cada vez mais rápido
    coleira(c, e, t, { win }) {
      const f = win(Number(e.dur) || 3); if (!f.on) return; const k = (t - f.t0) / f.d, freq = 3 + k * k * 30, on = Math.sin((t - f.t0) * freq * TAU / 2) > 0;
      c.save(); c.fillStyle = `rgba(200,20,20,${on ? .16 + k * .14 : .04})`; c.fillRect(0, 0, W, H);
      const cx = Number(e.x) || 800, cy = Number(e.y) || 130, r = 86; X.disco(c, cx, cy, r + 6, '#0a0a0e', 6); c.beginPath(); X.caminho(c, cx, cy, r, r, 6); c.clip();
      P(c, cx - r, cy - r, r * 2, r * 2, String(e.pele || '#c68a5e')); P(c, cx - r, cy - 20, r * 2, 40, '#1a1a1e'); P(c, cx - r, cy - 20, r * 2, 6, '#4a4a52'); P(c, cx - 26, cy - 34, 52, 64, '#2a2a30'); P(c, cx - 20, cy - 28, 40, 30, '#3a3a42');
      P(c, cx - 12, cy - 22, 24, 18, on ? '#ff2a2a' : '#4a0a0a'); if (on) X.brilho(c, cx, cy - 13, 40, '255,40,40', .5, 4, 3);
      for (let i = 0; i < 6; i++) P(c, cx - 18 + i * 7, cy + 8, 4, 4, i / 6 < k ? '#ff5a2a' : '#3a3a42');
      c.restore(); X.anel(c, cx, cy, r + 6, 6, on ? '#ff3a3a' : '#5a1a1a', 6);
    },
    // NOVA PISTA: uma ficha presa no canto, com o título e o texto
    pista(c, e, t, { win }) {
      const f = win(Number(e.dur) || 5); if (!f.on) return; const k = t - f.t0, a = Math.min(1, k / .3, (f.t0 + f.d - t) / .4), sl = (1 - ease(k / .5)) * 400;
      c.save(); c.globalAlpha = a; c.translate(sl, 0); P(c, 210, 120, 540, 230, 'rgba(0,0,0,.4)'); P(c, 200, 110, 540, 230, '#f4ecd8'); for (let i = 0; i < 8; i++) P(c, 214, 168 + i * 22, 512, 1, '#d8ccb0');
      P(c, 200, 110, 540, 40, '#c42a1a'); txt(c, 'NOVA PISTA', 220, 122, '#ffffff', { s: 2, align: 'left' }); P(c, 462, 100, 16, 16, '#c42a1a'); P(c, 466, 104, 8, 8, '#ff6a5a');
      txt(c, String(e.titulo || '').toUpperCase(), 470, 160, '#2a1a10', { s: 2 });
      c.font = '16px Pixel, monospace'; c.fillStyle = '#2a1a10'; c.textAlign = 'left'; c.textBaseline = 'top'; let l = '', y = 188; for (const w2 of String(e.texto || '').split(' ')) { if (c.measureText(l + w2).width > 500) { c.fillText(l.trim(), 220, y); l = ''; y += 21; } l += w2 + ' '; } c.fillText(l.trim(), 220, y);
      c.restore();
    },
    // o reator do Colosso sobrecarregando: tela pulsando vermelho, raios no chão
    sobrecarga(c, e, t) { const t0 = Number(e.t) || 0; if (t < t0) return; const k = t - t0, on = Math.sin(k * (6 + k * 3)) > 0; c.fillStyle = `rgba(255,30,20,${on ? .22 : .06})`; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 5; i++) if (hash(i + Math.floor(k * 12)) > .55) { const x = hash(i * 3 + Math.floor(k * 12)) * W; X.raio(c, x, 0, x + (hash(i + 4) - .5) * 200, H, 'rgba(160,230,255,.85)', 4, i * 13 + Math.floor(k * 12), 30); } },
    // luz branca que engole tudo (o pai entrando no núcleo)
    luz_branca(c, e, t) { const t0 = Number(e.t) || 0; if (t < t0) return; const k = clamp((t - t0) / (Number(e.dur) || 1.5), 0, 1); c.fillStyle = `rgba(255,255,255,${k})`; c.fillRect(0, 0, W, H); },
    // CONTINUA...
    continua(c, e, t) {
      const t0 = Number(e.t) || 0; if (t < t0) return; const k = t - t0; c.fillStyle = `rgba(4,4,8,${Math.min(1, k / 1.5)})`; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 120; i++) { const y = (hash(i + 3) * H + k * (500 + hash(i) * 200)) % (H + 40) - 20, x = (hash(i + 7) * 1000 + y * .25) % 1000 - 20; P(c, x, y, 1, 8, `rgba(160,170,200,${.35 * Math.min(1, k / 1.5)})`); }
      { const a = Math.min(1, k / 2); c.save(); c.globalAlpha = a; // a cidade apagada lá embaixo e o helicóptero sumindo no céu
        for (let i = 0; i < 48; i++) { const bh = 20 + hash(i + 60) * 70, x = i * 20; P(c, x, H - bh, 20, bh, '#0c0c14'); for (let j = 0; j < bh - 12; j += 12) if (hash(i * 13 + j) > .8) P(c, x + 6, H - bh + 6 + j, 4, 4, hash(i + j) > .5 ? '#3a3020' : '#5a4a20'); }
        P(c, 452, H - 150, 56, 150, '#0c0c14'); P(c, 466, H - 190, 28, 40, '#0c0c14'); P(c, 476, H - 208, 8, 18, '#0c0c14'); P(c, 474, H - 176, 12, 12, Math.sin(t * 4) > 0 ? '#c42a1a' : '#3a0a08');
        const hx = W + 60 - (k * 70) % (W + 200), hy = 80 + Math.sin(k) * 6; P(c, hx, hy, 30, 10, '#1a1a24'); P(c, hx + 30, hy + 2, 22, 4, '#1a1a24'); P(c, hx - 16 + Math.cos(k * 30) * 14, hy - 4, 60, 2, '#2a2a34'); if (Math.sin(t * 6) > 0) P(c, hx + 4, hy + 10, 4, 4, '#ff2a2a'); c.restore(); }
      const T = 'CONTINUA...', kt = clamp((k - 1.6) / 2.2, 0, 1); if (kt > 0) txt(c, T.slice(0, Math.ceil(T.length * kt)), W / 2, 210, '#e8e2d0', { s: 8, sombra: '#000' });
      const ks = clamp((k - 4.4) / 1, 0, 1); if (ks > 0) { c.save(); c.globalAlpha = ks; txt(c, String(e.sub || 'O PATRAO FUGIU.'), W / 2, 320, '#c42a1a', { s: 2 }); txt(c, String(e.mem || 'EM MEMORIA DE SEU EDILSON, QUE ACENDEU O MUNDO.'), W / 2, 360, '#a8a8b8'); c.restore(); }
    },
    // laser de mira (atirador) no peito de alguém
    mira(c, e, t) { const t0 = Number(e.t) || 0, d = Number(e.dur) || 2; if (t < t0 || t > t0 + d) return; const x = Number(e.x) || 480, y = Number(e.y) || 260, jx = Math.sin(t * 9) * 4, jy = Math.cos(t * 7) * 3; X.linha(c, W, 40, x + jx, y + jy, 'rgba(255,30,30,.5)', 2); P(c, x + jx - 3, y + jy - 3, 6, 6, '#ff2a2a'); }
  };

  /* ---------- animações extras dos atores ---------- */
  const anims = {
    guarda_chuva: { depois(w, x) { try { window.IlheusGente?.guardaChuva?.(w, x.x, x.y, x.o.scale || 1, x.t); } catch (e) {} } },
    coleira: { depois(w, x) { try { window.IlheusGente?.coleira?.(w, x.x, x.y, x.o.scale || 1, x.t, 2); } catch (e) {} } },
    caido: { antes(w, x) { w.save(); w.translate(x.x, x.y); w.rotate(Math.PI / 2 * (x.o.facing < 0 ? -1 : 1)); w.translate(-x.x, -x.y + 8); }, depois(w) { w.restore(); } },
    fumegando: { depois(w, x) { for (let k = 0; k < 4; k++) { const q = (x.t * .5 + k / 4) % 1; X.fumaca(w, x.x + Math.sin(q * 6 + k) * 10, x.y - 30 - q * 70, 6 + q * 14, '60,56,56', (1 - q) * .55, 4); } } },
    brilho_valvula: { depois(w, x) { const s = x.o.scale || 1, hx = x.x + (x.o.facing < 0 ? -14 : 14) * s, hy = x.y - 34 * s; X.brilho(w, hx, hy, 26 * s, '140,230,255', .8, 3, 4); P(w, hx - 2 * s, hy - 5 * s, 4 * s, 10 * s, '#c8a030'); } }
  };

  window.Roteiro.estender({ nomes: NOMES, cenarios: CENARIOS, fundos, efeitos, anims, sons: {
    bip: ({ tone }) => { for (let i = 0; i < 10; i++) tone(1600, 1600, .05, 'square', i * (.32 - i * .025), .35); },
    explosao: ({ tone, noise }) => { noise(1.4, 1, 0, 900); tone(90, 30, 1.2, 'sawtooth', 0, 1.2); },
    chuva: ({ noise }) => { noise(3.5, .35, 0, 3000); },
    helicoptero: ({ tone }) => { for (let i = 0; i < 16; i++) tone(70, 60, .08, 'square', i * .11, .6); },
    sino_funebre: ({ tone }) => { for (let i = 0; i < 3; i++) tone(196, 190, 2.2, 'sine', i * 2.4, .7); },
    coracao: ({ tone }) => { for (let i = 0; i < 4; i++) { tone(60, 40, .12, 'sine', i * .9, .9); tone(55, 38, .14, 'sine', i * .9 + .22, .7); } },
    sobrecarga: ({ tone, noise }) => { tone(80, 1800, 4.6, 'sawtooth', 0, .45); noise(4.6, .25, 0, 6000); }
  } });

  /* =====================================================================
     MONTAGEM
     ===================================================================== */
  const ok = (id) => { try { return !!RT.has(id); } catch (e) { return false; } };
  function reg(id, titulo, trilha, cenas, extra = {}) { if (ok(id)) return; try { RT.register({ id, titulo, balao: true, trilha, cenas, ...extra }, 'ilheus/' + id); } catch (e) { console.warn('[ilheus] roteiro', id, e.message); } }
  const tela0 = { de: { x: 480, y: 270, zoom: 1 }, tempo: 1 };
  const f = (quem, texto, emocao) => ({ quem, texto, ...(emocao ? { emocao } : {}) });
  const LARG = (id) => window.CampanhaCenarios?.largura?.(id) || 4800;
  // posição da arena de cada chefe (o jogo usa a mesma conta)
  const arenaDe = (cena) => { const w = LARG(cena); if (cena === 68) return [1300, 2460]; return [w - 1180, w - 140]; };
  const HORA = Object.fromEntries(L.ROTA.map((r) => [r.cena, r.hora]));
  const CENA_DO = Object.fromEntries(L.ROTA.filter((r) => r.chefe).map((r) => [r.chefe, r.cena]));
  // quem fala depois da luta (os chefes montados descem da montaria)
  const FALANTE = { playboy: 'c3b_playboy', praga: 'c3b_praga', doutor: 'c3b_doutor', marreta: 'c3b_marreta_a', lauro: 'c3b_lauro', caranguejo: 'c3_caranguejo_rei', jacare: 'c3b_jacare', coronel: 'c3_coronel', trufa: 'c3_trufa' };
  const ESCALA_ATOR = (id) => window.IlheusGente?.escala?.(id) || (id === 'c3_trufa' ? 1.35 : id === 'c3_coronel' ? 1.4 : 1.3);
  const PERGUNTA = ['Cadê meu pai?', 'Pra onde levaram ele?', 'Quem mandou tu atrás do carro?', 'Fala. O que vocês fizeram com o meu pai?', 'Eu não vou perguntar duas vezes. Cadê o Seu Edilson?', 'Quem é o homem do anel?'];
  const AMEACA = ['Fala, ou o próximo papel vai direto no teu olho.', 'Eu peidei num caranguejo gigante hoje. Tu acha que eu tenho medo de tu?', 'Tu tem duas opções: falar agora, ou falar depois que eu chamar o carro de novo.', 'Eu sou de Itabuna. A gente não ameaça. A gente avisa.', 'Olha pra minha cara. Eu tô cansado, com fome e com raiva. Fala.', 'Fala, ou eu ligo pra Tia Paulinha. Ela tá vindo. Com o chinelo.', 'A coleira no teu pescoço tá piscando. Quem te botou isso?', 'Eu passei por vinte de vocês pra chegar aqui. Tu quer ser o vinte e um?'];
  const REACAO = ['NÃO! ...Ele ia falar. Alguém tá ouvindo tudo.', 'De novo... A coleira. Quem faz isso com a própria gente?', 'Eles explodem antes de dizer o nome. Sempre antes do nome.', 'Aguenta firme... Respira... Ele tá vivo. Desmaiado, mas vivo. Por pouco.', 'Isso não é bandido de rua. Isso é coisa organizada. Coisa grande.', 'Pai... em que tu se meteu?', 'O homem do anel aperta um botão e cala qualquer um.', 'Mais uma peça. Tá formando um desenho... e eu não tô gostando dele.'];
  const FUNDO_FLASH = { poeta: { fundo: 'oficina_1989' }, navalha: { fundo: 'ilheus_1989', dur: 7 }, faroleiro: { fundo: { nome: 'oficina_1989', noite: true } }, playboy: { fundo: 'mundo_luz', dur: 7 }, jacare: { fundo: { nome: 'oficina_1989', noite: true, fogo: true } }, turbina: { fundo: 'tv_carro' }, roleta: { cena: 63 }, marreta: { fundo: 'oficina_1989' }, surfista: { fundo: { nome: 'oficina_1989', noite: true } } };
  const PELE_CHEFE = { ze: '#a8704a', bagre: '#7c4f35', poeta: '#c68a5e', navalha: '#e0ae88', capita: '#c68a5e', marreta: '#a8704a', faroleiro: '#e0ae88', surfista: '#c68a5e', bruxa: '#e0ae88', barqueiro: '#5a3826', moreia: '#7c4f35', contador: '#f0c9af', vereador: '#e0ae88', turbina: '#c68a5e', roleta: '#f0c9af', general: '#a8704a', doutor: '#f0c9af', praga: '#f0c9af', playboy: '#f0c9af', trufa: '#c68a5e', coronel: '#e0ae88', caranguejo: '#e8603a', jacare: '#5a6a4a', lauro: '#c68a5e' };

  function montarChefe(slug, i) {
    const K = L.CHEFES[slug], cena = CENA_DO[slug]; if (!K || !cena) return; const A = arenaDe(cena), bx = Math.round(A[0] + (A[1] - A[0]) * .62), hx = bx - 150, hora = HORA[cena] ?? 12;
    const art = K.arte, esc = K.escala || 1, fal = FALANTE[slug] || art, escF = fal === art ? esc : ESCALA_ATOR(fal), noite = hora < 6 || hora > 19;
    const atoresBase = (anim) => [{ quem: 'daroca', x: hx, olhando: 1 }, { quem: fal, x: bx, olhando: -1, escala: escF, ...(anim ? { anim } : {}) }];
    // ----- a apresentação: VS + o pedido do carro -----
    const intro = [{ titulo: K.nome, cenario: cena, hora, duracao: 3.4, camera: { de: { x: bx - 60, y: 400, zoom: 1.3 }, para: { x: bx - 60, y: 400, zoom: 1.3 } }, atores: [{ quem: 'daroca', x: hx - 40, olhando: 1 }, { quem: art, x: bx, olhando: -1, escala: esc }],
      efeitos: [{ tipo: 'vs', vilao: art, nome: K.nome, titulo: K.titulo, cor: K.cor, t: 0, dur: 3.3 }, ...(noite ? ['noite'] : [])], sons: [{ som: 'vs', t: .1 }] },
    { cenario: cena, hora, camera: { de: { x: bx - 80, y: 410, zoom: 1.55 }, para: { x: bx - 80, y: 410, zoom: 1.7 }, tempo: 8 }, trilha: 'vilao',
      atores: K.intro.map(([quem], k) => ({ quem, x: quem === 'daroca' ? hx : quem === 'c3b_marreta_b' ? bx + 70 : quem === 'c3b_boneco' ? bx + 260 : bx, olhando: quem === 'daroca' ? 1 : -1, escala: quem === 'daroca' ? 1 : quem === art ? esc : ESCALA_ATOR(quem), ...(quem === 'c3b_boneco' ? { y: 300, anim: 'treme' } : {}) })).filter((a, k, arr) => arr.findIndex((b) => b.quem === a.quem) === k),
      efeitos: noite ? ['noite', { tipo: 'vinheta', forca: .5 }] : [{ tipo: 'vinheta', forca: .35 }], falas: K.intro.map(([q, txt2, em]) => f(q, txt2, em)) }];
    // garante que o Da Roça está em cena
    if (!intro[1].atores.some((a) => a.quem === 'daroca')) intro[1].atores.push({ quem: 'daroca', x: hx, olhando: 1 });
    reg('c3_x_vs_' + slug, K.nome, 'vilao', intro);
    if (slug === 'colosso') return;
    // ----- o interrogatório -----
    const P0 = L.PISTAS['p' + cena];
    const fl = FUNDO_FLASH[slug], cenas = [];
    cenas.push({ titulo: 'O INTERROGATORIO', cenario: cena, hora, trilha: 'tensao', camera: { de: { x: bx - 70, y: 400, zoom: 1.7 }, para: { x: bx - 70, y: 400, zoom: 1.9 }, tempo: 10 }, atores: atoresBase(slug === 'coronel' ? 'ajoelhado+suor' : slug === 'jacare' || slug === 'caranguejo' ? 'treme' : 'ajoelhado+suor+coleira'),
      efeitos: [...(noite ? ['noite'] : []), { tipo: 'barras', t: 0, dur: 1, altura: 40 }, { tipo: 'vinheta', forca: .55 }],
      falas: [f('daroca', PERGUNTA[i % PERGUNTA.length], 'taunted'), f(fal, K.nega), f('daroca', AMEACA[i % AMEACA.length], 'taunted'), f(fal, slug === 'jacare' ? 'AMEAÇA REGISTRADA. PROTOCOLO DE SOBREVIVÊNCIA: COLABORAR.' : pk(['Tá bom! Tá bom! Eu falo... mas só um pedaço. Se eu falar tudo, eu morro.', 'Tu não entende, menino... Eles escutam. Eles sempre escutam.', 'Abaixa isso. Eu conto o que eu sei. Mas sem nome. Nome mata.'], i))] });
    const conf = K.conf.map((tx) => f(fal, tx));
    if (fl) { const fundo = fl.fundo; cenas.push({ titulo: 'MEMORIA', ...(fundo ? { fundo, cenario: 0, camera: tela0 } : { cenario: fl.cena, hora: 20, camera: { de: { x: 700, y: 400, zoom: 1.3 }, para: { x: 900, y: 400, zoom: 1.3 }, tempo: 8 } }), trilha: 'flashback', duracao: fl.dur || 6,
      atores: fundo && (typeof fundo === 'string' ? fundo : fundo.nome) === 'oficina_1989' ? [{ quem: 'c3_edilson_jovem', x: 400, olhando: 1, escala: 1.6, y: 470 }, { quem: 'c3_socio_jovem', x: 580, olhando: -1, escala: 1.6, y: 470, anim: 'silhueta' }] : fl.cena === 63 ? [{ quem: 'c3i_mafioso', x: 640, ate: 1100, tempo: [0, 6], olhando: 1 }, { quem: 'c3i_mafioso', x: 900, olhando: -1, anim: 'treme' }, { quem: 'c3b_roleta', x: 760, olhando: 1, escala: 1.3 }] : [],
      efeitos: ['flashback', { tipo: 'vinheta', forca: .6 }], falas: conf }); }
    else cenas[0].falas.push(...conf);
    // o corte: a coleira apita
    const ex = { x: W / 2, y: 250 }, ultimo = { titulo: '', cenario: cena, hora, trilha: null, camera: { de: { x: bx, y: 400, zoom: 1.8 }, para: { x: bx, y: 400, zoom: 2.1 }, tempo: 4 } };
    if (slug === 'lauro') {
      cenas.push({ ...ultimo, atores: atoresBase('ajoelhado+coleira'), efeitos: ['noite', { tipo: 'coleira', t: .6, dur: 4.4, pele: PELE_CHEFE[slug] }], sons: [{ som: 'bip', t: .6 }], falas: [f(fal, K.corte), f('daroca', 'LAURO! A COLEIRA!', 'shock'), f(fal, 'Eu sei, garoto. Ele botou uma em mim também. Mas eu sou policial há vinte anos...', 'taunted')] });
      cenas.push({ ...ultimo, duracao: 5, atores: [{ quem: 'daroca', x: hx, olhando: 1, anim: 'exclama' }, { quem: fal, x: bx, ate: bx + 220, tempo: [1.6, 3], olhando: 1, escala: escF }], efeitos: ['noite', { tipo: 'explosao', t: 2.8, x: W / 2 + 330, y: 330, tam: .9 }, { tipo: 'tremer', forca: 5, t: 2.8, dur: .8 }], sons: [{ som: 'explosao', t: 2.8 }],
        falas: [f(fal, 'Arranquei e joguei no mar. Escuta: vai pra torre. Salva teu pai. Eu vou buscar a minha filha.'), f('daroca', 'Lauro... tu ainda é um traidor.', 'taunted'), f(fal, 'Eu sei. Por isso eu vou embora nadando. Corre, garoto!')] });
    } else {
      cenas.push({ ...ultimo, duracao: 4.2, atores: atoresBase(slug === 'jacare' || slug === 'caranguejo' ? 'treme' : 'ajoelhado+coleira'), efeitos: [...(noite ? ['noite'] : []), { tipo: 'coleira', t: .4, dur: 3.6, pele: PELE_CHEFE[slug] }], sons: [{ som: 'bip', t: .4 }],
        falas: [f(fal, K.corte), f('daroca', slug === 'jacare' ? 'Ele tá com um chip no pescoço piscando... SAI DE PERTO!' : 'Ei... essa coleira tá piscando... ABAIXA!', 'shock')] });
      cenas.push({ ...ultimo, duracao: 4.6, camera: { de: { x: bx, y: 400, zoom: 2.1 }, para: { x: bx - 40, y: 400, zoom: 1.5 }, tempo: 2 }, atores: [{ quem: 'daroca', x: hx - 30, olhando: 1, anim: 'exclama' }, { quem: fal, x: bx, olhando: -1, escala: escF, anim: 'caido+fumegando', aparece: .3 }],
        efeitos: [...(noite ? ['noite'] : []), { tipo: 'explosao', t: 0, ...ex }, { tipo: 'tremer', forca: 7, t: 0, dur: 1.2 }, { tipo: 'pb', t: .6, dur: 1.5, forca: .5 }], sons: [{ som: 'explosao', t: 0 }],
        falas: [f('daroca', REACAO[i % REACAO.length], 'sad')] });
    }
    if (slug === 'coronel') cenas.push({ titulo: 'O BONECO', cenario: cena, hora, trilha: 'tensao', camera: { de: { x: bx + 200, y: 360, zoom: 1.6 }, para: { x: bx + 250, y: 340, zoom: 2 }, tempo: 6 }, atores: [{ quem: 'daroca', x: bx + 120, olhando: 1, anim: 'exclama' }, { quem: 'c3b_boneco', x: bx + 260, y: 300, olhando: -1, anim: 'treme' }],
      efeitos: [{ tipo: 'flash', t: 1.2 }, { tipo: 'tremer', forca: 3, t: 1.2, dur: .5 }], sons: [{ som: 'impacto', t: 1.2 }],
      falas: [f('daroca', 'Pai? PAI! Fala comigo!', 'shock'), f('c3b_boneco', 'Fi... lho... sai... da... qui... sai... da... qui... sai...'), f('daroca', 'Isso... não é meu pai. Tem fio saindo do pescoço dele. É uma MÁQUINA.', 'confused'), f('daroca', 'Fizeram um boneco com a cara do meu pai pra eu perder tempo aqui. Isso é doentio.', 'taunted')] });
    if (P0) cenas.push({ titulo: 'PISTA', fundo: { nome: 'quadro_pistas', n: Object.keys(L.PISTAS).indexOf('p' + cena) + 1 }, cenario: 0, camera: tela0, duracao: 6, trilha: 'flashback', atores: [], efeitos: [{ tipo: 'pista', titulo: P0.titulo, texto: P0.texto, t: .8, dur: 5.2 }], sons: [{ som: 'misterio', t: .8 }] });
    reg('c3_x_conf_' + slug, 'Interrogatório · ' + K.nome, 'tensao', cenas);
  }
  function pk(a, i) { return a[i % a.length]; }

  /* =====================================================================
     ABERTURA, NOTA, ÔNIBUS E CHEGADA
     ===================================================================== */
  reg('c3_x_abertura', 'Abertura · A casa revirada', 'saudade', [
    { titulo: '', cenario: 0, hora: 18.2, duracao: 5.5, camera: { de: { x: 900, y: 380, zoom: 1.1 }, para: { x: 1200, y: 400, zoom: 1.3 }, tempo: 6 }, atores: [{ quem: 'carro', x: 500, ate: 1150, tempo: [0, 3.5], olhando: 1 }], efeitos: [{ tipo: 'titulo_c3', t: 0, dur: 5.2 }, { tipo: 'entrada', t: 0, dur: 1.2 }], sons: [{ som: 'buzina', t: 3.6 }] },
    { titulo: 'ITABUNA · A ROCA', cenario: 0, hora: 18.4, camera: { de: { x: 1200, y: 400, zoom: 1.5 }, para: { x: 1250, y: 400, zoom: 1.7 }, tempo: 8 }, atores: [{ quem: 'daroca', x: 1150, ate: 1260, tempo: [0, 2], olhando: 1 }],
      falas: [f('daroca', 'PAI! Cheguei! Trouxe o carro pra revisão, igual o senhor pediu!', 'friend'), f('daroca', '...Pai?', 'confused'), f('daroca', 'O portão tá aberto. O cachorro do vizinho tá quieto. E a luz da varanda... apagada. O pai nunca deixa a luz apagada.', 'confused')] },
    { titulo: 'A CASA', cenario: 63, hora: 18.6, trilha: 'tensao', camera: { de: { x: 1500, y: 380, zoom: 1.4 }, para: { x: 500, y: 380, zoom: 1.4 }, tempo: 7 }, atores: [{ quem: 'daroca', x: 1700, ate: 420, tempo: [0, 6.5], olhando: -1 }],
      efeitos: [{ tipo: 'vinheta', forca: .6 }], sons: [{ som: 'misterio', t: .5 }],
      falas: [f('daroca', 'Que... que bagunça é essa?', 'shock'), f('daroca', 'PAI?!', 'shock'), f('daroca', 'Reviraram tudo. As gavetas, o colchão, os armários... até a caixa de ferramentas dele.', 'sad'), f('daroca', 'Isso não foi ladrão. Ladrão leva a TV. A TV tá aqui. Alguém tava procurando ALGUMA COISA.', 'confused'), f('daroca', 'Calma, Da Roça. Respira. O pai sempre diz: antes de mexer no fio, olha o fio. Vou olhar tudo.', 'taunted')] }
  ]);
  reg('c3_x_nota', 'A nota fiscal', 'flashback', [
    { titulo: 'A NOTA FISCAL', fundo: 'nota_fiscal', cenario: 0, camera: tela0, atores: [], efeitos: [], sons: [{ som: 'misterio', t: .2 }],
      falas: [f('daroca', 'Uma nota fiscal... no meio dos papéis. "CACAU DOURADO S.A., Ilhéus".'), f('daroca', 'Uma válvula de latão. Uma bobina. Calibragem. O pai comprou peça em Ilhéus? Ele nunca vai pra Ilhéus.'), f('daroca', 'E grampeada... uma passagem de ônibus. Itabuna–Ilhéus. HOJE, 21:40. No MEU nome.', 'shock'), f('daroca', 'Ele sabia. Ele sabia que vinham buscar ele. E comprou a passagem pra mim.', 'sad')] },
    { titulo: 'O VERSO', fundo: { nome: 'nota_fiscal', verso: true }, cenario: 0, camera: tela0, atores: [], efeitos: [{ tipo: 'vinheta', forca: .5 }], duracao: 5,
      falas: [f('daroca', 'Tem coisa escrita atrás. É a letra do pai...'), f('daroca', '"FILHO, NÃO CONFIA NO SORRISO."', 'confused'), f('daroca', 'Que sorriso, pai? ...Tá bom. Eu vou pra Ilhéus. E eu vou te achar.', 'taunted')] },
    { titulo: 'EM CIMA DO GUARDA-ROUPA', fundo: 'caixa_fotos', cenario: 0, camera: tela0, trilha: 'saudade', duracao: 8, atores: [], efeitos: [{ tipo: 'vinheta', forca: .4 }], sons: [{ som: 'misterio', t: .3 }],
      falas: [f('daroca', 'Os caras que reviraram a casa derrubaram uma caixa de sapato. "NÃO MEXE. MÃE."'), f('daroca', '"Jovem de Itabuna inventa motor que acende casa sem fio." 1988. É o pai. Cabeludo, mas é o pai.', 'shock'), f('daroca', 'Formatura de engenharia. Patente número um. Troféu de primeiro lugar...', 'confused'), f('daroca', 'E por cima de tudo, o crachá da companhia de luz. A mãe sempre disse que ele era eletricista de poste.', 'sad'), f('daroca', 'Ela escondeu. Ela escondeu tudo de mim. ...Por quê, mãe?', 'sad')] }
  ]);
  reg('c3_x_onibus', 'A viagem', 'saudade', [
    { titulo: 'RODOVIARIA DE ITABUNA · 21:40', cenario: 64, hora: 21.6, camera: { de: { x: 1700, y: 400, zoom: 1.3 }, para: { x: 1900, y: 400, zoom: 1.3 }, tempo: 6 }, atores: [{ quem: 'daroca', x: 1600, ate: 1950, tempo: [0, 3], olhando: 1 }, { quem: 'c3n_paulinha', x: 1480, olhando: 1 }, { quem: 'reeis', x: 1420, olhando: 1, anim: 'chorando' }, { quem: 'jorge', x: 1360, olhando: 1 }],
      efeitos: ['noite'], falas: [f('c3n_paulinha', 'VAI COM DEUS, MENINO! E ME LIGA!'), f('reeis', 'Não tô chorando, não! É poeira de rodoviária!'), f('jorge', 'Qualquer coisa, manda mensagem. A gente vai.')] },
    { titulo: '', fundo: 'onibus_noite', cenario: 0, camera: tela0, trilha: 'saudade', duracao: 6, atores: [{ quem: 'daroca', x: 420, y: 430, olhando: -1, escala: 1.6 }],
      falas: [f('daroca', 'Toda sexta o pai pegava esse ônibus. O motorista disse que ele ficava olhando os postes.', 'sad'), f('daroca', 'Eu achava que ele era só eletricista. O homem que sobe no poste e volta pra casa cansado.', 'sad'), f('daroca', 'Bigodinho cinza, óculos torto, fazendo piada ruim no almoço...'), f('daroca', '...Quem é tu de verdade, pai?', 'sad')] },
    { titulo: 'BR-415', cenario: 89, hora: 23, duracao: 5, camera: { de: { x: 2000, y: 380, zoom: 1 }, para: { x: 3600, y: 380, zoom: 1 }, tempo: 5, curva: 'linear' }, atores: [], efeitos: ['noite', { tipo: 'vinheta', forca: .4 }], falas: [] },
    { titulo: 'ILHEUS', cenario: 65, hora: 7.2, trilha: 'ilheus', camera: { de: { x: 700, y: 380, zoom: 1.1 }, para: { x: 900, y: 400, zoom: 1.35 }, tempo: 7 }, atores: [{ quem: 'daroca', x: 600, ate: 860, tempo: [0, 2.5], olhando: 1 }],
      efeitos: [{ tipo: 'letreiro', texto: 'ILHEUS', sub: 'terra do chocolate e da alegria', t: .3 }, 'confete'], sons: [{ som: 'sino', t: .3 }],
      falas: [f('daroca', 'Ilhéus. Festival do Chocolate, sol, praia, gente sorrindo...'), f('daroca', '...Todo mundo sorrindo. Até aquele boneco de cacau no outdoor. Por que ele tá olhando pra mim?', 'confused')] }
  ]);

  /* =====================================================================
     O FINAL: Colosso, o Augusto robô, o pai vivo, o fim do mundo, a volta pra 1989 e CONTINUA...
     ===================================================================== */
  const T = 1500; // o heliponto da torre
  // O FINAL (liga com o Da Roça Origens): o Patrão é o Augusto Dourado, o sócio de 1989, que subiu a mente num robô.
  // O Da Roça tira o pai VIVO do núcleo do Colosso e abraça ele. O Augusto vira sinal e entra em toda máquina que tem um pedaço do motor E-1.
  reg('c3_x_sacrificio', 'O reencontro', 'final', [
    { titulo: 'MEIA-NOITE', cenario: 87, hora: 0, trilha: 'vilao', camera: { de: { x: T, y: 380, zoom: 1.2 }, para: { x: T + 120, y: 360, zoom: 1.45 }, tempo: 7 },
      atores: [{ quem: 'daroca', x: T - 300, olhando: 1 }, { quem: 'c3b_colosso', x: T, olhando: -1, anim: 'caido+fumegando', opcoes: { nucleo: 1, fumaca: true } }, { quem: 'c3_patrao', x: T + 270, olhando: -1 }],
      efeitos: ['chuva', 'raios', { tipo: 'vinheta', forca: .5 }, { tipo: 'barras' }], sons: [{ som: 'trovao', t: .8 }],
      falas: [f('c3_patrao', 'Trinta anos construindo o Colosso. E um moleque de Itabuna derruba com peido e papel.'), f('daroca', 'Acabou, Patrão! Cadê o meu pai?!', 'taunted'), f('c3_patrao', 'Patrão... Faz tempo que ninguém me chama pelo nome. Teu pai chamava. Ele me chamava de SÓCIO.')] },
    { titulo: 'AUGUSTO DOURADO', fundo: 'rosto_robo', cenario: 0, camera: tela0, trilha: 'vilao', duracao: 8, atores: [], efeitos: [{ tipo: 'tremer', forca: 2, t: 1.4, dur: 1 }], sons: [{ som: 'misterio', t: .3 }, { som: 'impacto', t: 1.4 }],
      falas: [f('c3_patrao', 'Augusto Dourado. Dourado Robótica, 1989. O incêndio da oficina... eu não morri nele, garoto. Eu SUBI.'), f('c3_patrao', 'A mente num robô. A cara num molde de borracha. Trinta anos de sorriso de plástico.'), f('daroca', 'Tu é... uma máquina?!', 'shock'), f('c3_patrao', 'Eu sou um SINAL. E agora que o teu pai acordou o motor no peito do Colosso, eu tenho por onde passar.')] },
    { titulo: '', cenario: 87, hora: 0, camera: { de: { x: T + 200, y: 330, zoom: 1.6 }, para: { x: T + 200, y: 300, zoom: 1.2 }, tempo: 5 },
      atores: [{ quem: 'c3_patrao', x: T + 270, olhando: -1, anim: 'treme', some: 3 }], efeitos: ['chuva', { tipo: 'sobrecarga', t: .8 }, { tipo: 'flash', t: 2.9 }, { tipo: 'tremer', forca: 5, t: 2.9, dur: 1 }], sons: [{ som: 'bip', t: .2 }, { som: 'explosao', t: 2.9 }],
      falas: [f('c3_patrao', 'Upload iniciado. Toda máquina com um pedaço do motor E-1... é minha. Tchau, filho do Edilson.')] },
    { titulo: '', cenario: 87, hora: 0, trilha: 'final', camera: { de: { x: T - 100, y: 380, zoom: 1.6 }, para: { x: T - 60, y: 390, zoom: 2 }, tempo: 10 },
      atores: [{ quem: 'daroca', x: T - 220, ate: T - 70, tempo: [0, 2.2], olhando: 1 }, { quem: 'c3b_colosso', x: T + 60, olhando: -1, anim: 'caido', opcoes: { nucleo: 0, fumaca: true } }, { quem: 'c3_edilson', x: T + 40, ate: T - 20, tempo: [2.6, 4.2], olhando: -1, anim: 'suor' }],
      efeitos: ['chuva', { tipo: 'vinheta', forca: .6 }], sons: [{ som: 'coracao', t: .4 }],
      falas: [f('daroca', 'O peito do Colosso... PAI! PAI, TU TÁ AÍ DENTRO?!', 'shock'), f('c3_edilson', '...Filho? Tu arrancou a placa na mão? ...Puxou à tua mãe, essa teimosia.'), f('daroca', 'PAI!!!', 'shock')] },
    { titulo: '', cenario: 87, hora: 0, trilha: 'saudade', camera: { de: { x: T - 45, y: 410, zoom: 2.3 }, para: { x: T - 45, y: 420, zoom: 2.7 }, tempo: 14 },
      atores: [{ quem: 'daroca', x: T - 58, olhando: 1, anim: 'chorando+abraco' }, { quem: 'c3_edilson', x: T - 32, olhando: -1, anim: 'abraco' }],
      efeitos: ['chuva', { tipo: 'vinheta', forca: .75 }], sons: [{ som: 'coracao', t: 0 }],
      falas: [f('daroca', 'Eu passei pela cidade INTEIRA. Vinte e cinco malucos, pai. Vinte e cinco!', 'sad'), f('c3_edilson', 'Eu vi tudo daqui de dentro. Tu foi mais longe do que eu jamais fui.'), f('daroca', 'Tu tá vivo... tu tá vivo, velho chato...', 'sad'), f('c3_edilson', 'Tô. Bigode torto, joelho ruim e vivo. Me abraça mais um pouco, que tá frio aqui em cima.')] },
    { titulo: 'MEMORIA · 1989', fundo: 'oficina_1989', cenario: 0, camera: tela0, trilha: 'flashback', duracao: 7, atores: [{ quem: 'c3_edilson_jovem', x: 400, y: 470, olhando: 1, escala: 1.6 }, { quem: 'c3_socio_jovem', x: 580, y: 470, olhando: -1, escala: 1.6, anim: 'silhueta' }],
      efeitos: ['memoria'],
      falas: [f('c3_edilson', 'Eu tinha a tua idade quando inventei o motor. Lanterna, bomba d\'água, o carro a gás... tudo pra salvar gente.'), f('c3_edilson', 'O Augusto copiava cada peça que eu fazia. Eu achei que tinha queimado tudo em 1990. Não queimei. ELE guardou.')] },
    { titulo: '', cenario: 87, hora: 0, trilha: 'tensao', camera: { de: { x: T - 40, y: 380, zoom: 1.8 }, para: { x: T + 300, y: 200, zoom: .9 }, tempo: 9 },
      atores: [{ quem: 'daroca', x: T - 58, olhando: 1 }, { quem: 'c3_edilson', x: T - 20, olhando: 1, anim: 'suor' }],
      efeitos: ['chuva', 'raios', { tipo: 'sobrecarga', t: 3 }, { tipo: 'tremer', forca: 3, t: 3, dur: 5 }], sons: [{ som: 'trovao', t: 3 }, { som: 'helicoptero', t: 4 }],
      falas: [f('c3_edilson', 'Escuta, filho. Olha a cidade. Os postes, os carros, os drones... tudo tem um pedaço do meu motor dentro.'), f('c3_edilson', 'Minhas invenções salvaram muita gente. E agora são a estrada por onde o Augusto vai entrar em tudo.'), f('daroca', 'Pai... as luzes da cidade tão ficando VERMELHAS.', 'shock'), f('c3_edilson', 'Começou.')] }
  ]);
  // o fim do mundo e a viagem no tempo: Ilhéus vira campo de batalha, o pai entrega a válvula e o Da Roça volta pra 1989
  reg('c3_x_funeral', 'O fim do mundo', 'vilao', [
    { titulo: 'TRES DIAS DEPOIS', fundo: 'campo_destruido', cenario: 0, camera: tela0, duracao: 9, atores: [{ quem: 'daroca', x: 380, y: 470, olhando: 1, escala: 1.4, anim: 'treme' }, { quem: 'c3_edilson', x: 470, y: 470, olhando: -1, escala: 1.4 }, { quem: 'c3n_paulinha', x: 250, y: 470, olhando: 1, escala: 1.3 }, { quem: 'reeis', x: 180, y: 470, olhando: 1, escala: 1.3 }],
      efeitos: [{ tipo: 'vinheta', forca: .6 }, { tipo: 'tremer', forca: 2, t: 2, dur: .6 }, { tipo: 'tremer', forca: 3, t: 6, dur: .8 }], sons: [{ som: 'explosao', t: 2 }, { som: 'explosao', t: 6 }],
      falas: [f('narrador', 'Três dias depois do upload, toda máquina do mundo obedecia uma voz só.'), f('reeis', 'PARCEIRO! Os drones derrubaram a ponte! A gente não segura mais a orla!'), f('c3n_paulinha', 'Eu já vi bandido ruim, meu filho. Mas bandido que mora dentro da torradeira é a primeira vez.'), f('daroca', 'Pai, a gente derrubou cem robôs hoje. Amanhã vem mil.', 'sad')] },
    { titulo: '', fundo: 'campo_destruido', cenario: 0, camera: tela0, trilha: 'saudade', duracao: 10, atores: [{ quem: 'daroca', x: 410, y: 470, olhando: 1, escala: 1.6 }, { quem: 'c3_edilson', x: 520, y: 470, olhando: -1, escala: 1.6, anim: 'brilho_valvula' }],
      efeitos: [{ tipo: 'vinheta', forca: .8 }],
      falas: [f('c3_edilson', 'Não tem como vencer agora, filho. Não DEPOIS. Tem que ser ANTES.'), f('c3_edilson', 'A válvula. Com o motor do carro a gás no máximo, ela não acende casa. Ela abre o tempo. Eu descobri isso em 1990... e escondi até de mim.'), f('daroca', 'Tu quer que eu volte pra 1989... e faça o quê?', 'confused'), f('c3_edilson', 'Que tu acabe com a minha carreira. Que eu nunca vire inventor. Que eu seja só um eletricista que sobe no poste e volta pra casa.'), f('daroca', 'Pai, NÃO. Eu acabei de te achar!', 'shock'), f('daroca', 'E outra: se tu nunca vira inventor, tu nunca foge pra roça. Tu nunca conhece a mãe do jeito que conheceu. Eu... eu posso nem nascer.', 'sad'), f('c3_edilson', '...Eu sei, filho. Eu fiz a conta mil vezes. Foi por isso que eu nunca te contei nada.'), f('c3_edilson', 'Talvez tu me ache de novo. Um velho chato, de bigode torto, contando piada ruim no almoço. Talvez não. Mas o mundo vai estar lá.')] },
    { titulo: '', fundo: 'campo_destruido', cenario: 0, camera: tela0, trilha: 'final', duracao: 8, atores: [{ quem: 'daroca', x: 450, y: 470, olhando: 1, escala: 1.7, anim: 'chorando+abraco' }, { quem: 'c3_edilson', x: 490, y: 470, olhando: -1, escala: 1.7, anim: 'abraco' }],
      efeitos: [{ tipo: 'vinheta', forca: .85 }], sons: [{ som: 'coracao', t: 0 }],
      falas: [f('daroca', 'Tá bom, pai. Eu vou estragar a tua vida inteira.', 'sad'), f('c3_edilson', 'Esse é o meu menino. Agora vai. E quando tu me encontrar lá... pega leve. Eu era bonito.')] },
    { titulo: '', fundo: 'tunel_tempo', cenario: 0, camera: tela0, trilha: null, duracao: 7, atores: [], efeitos: [{ tipo: 'luz_branca', t: 6.2, dur: .8 }], sons: [{ som: 'buzina', t: .2 }, { som: 'sobrecarga', t: 1 }, { som: 'trovao', t: 5.8 }], falas: [] },
    { titulo: 'ILHEUS · OFICINA DO PONTAL · 1989', fundo: 'oficina_1989', cenario: 0, camera: tela0, trilha: 'flashback', duracao: 9, atores: [{ quem: 'daroca', x: 250, y: 470, olhando: 1, escala: 1.6 }, { quem: 'c3_edilson_jovem', x: 520, y: 470, olhando: -1, escala: 1.6 }, { quem: 'c3_socio_jovem', x: 700, y: 470, olhando: -1, escala: 1.6, anim: 'silhueta' }],
      efeitos: [{ tipo: 'entrada', t: 0, dur: 1.4 }],
      falas: [f('c3_edilson_jovem', 'Ô, moço! Tu caiu do céu dentro de um Fusca?! Tá inteiro?'), f('daroca', '...Pai?', 'shock'), f('daroca', 'Quer dizer... prazer! Eu sou... um fã. Do teu trabalho. Muito fã.', 'confused'), f('c3_socio_jovem', 'Edilson, quem é esse aí? Fala pra ele não encostar no motor.'), f('daroca', '(Desculpa, pai. Eu vou estragar a tua vida pra salvar a de todo mundo.)', 'sad')] },
    { titulo: '', fundo: 'ceu_chuva', cenario: 0, camera: tela0, trilha: null, duracao: 9, atores: [], efeitos: [{ tipo: 'continua', t: 0, sub: 'MISSAO: ESTRAGAR A CARREIRA DO PAI.', mem: 'MESMO QUE O PRECO SEJA NUNCA TER EXISTIDO.' }], sons: [{ som: 'trovao', t: 1.5 }], falas: [] }
  ]);
  // o encontro com o pai no meio da luta final (a chave do carro)
  reg('c3_x_pai_na_luta', 'O pai no peito do Colosso', 'final', [
    { titulo: '', cenario: 87, hora: 0, camera: { de: { x: T, y: 360, zoom: 1.7 }, para: { x: T, y: 360, zoom: 1.9 }, tempo: 6 }, atores: [{ quem: 'daroca', x: T - 200, olhando: 1 }, { quem: 'c3b_colosso', x: T + 40, olhando: -1, opcoes: { nucleo: 1, fumaca: true } }],
      efeitos: ['chuva', { tipo: 'tremer', forca: 2, t: 0, dur: 1 }],
      falas: [f('c3_edilson', 'FILHO! Tô aqui dentro! O peito, mira no PEITO! Quando a placa abrir, é ali que dói!'), f('daroca', 'PAI! Aguenta! Eu vou abrir essa lata!', 'taunted')] }
  ]);

  /* ---------- registrar os 25 chefes ---------- */
  const ORDEM = L.ROTA.filter((r) => r.chefe).map((r) => r.chefe);
  ORDEM.forEach((slug, i) => { try { montarChefe(slug, i); } catch (e) { console.warn('[ilheus] chefe', slug, e.message); } });

  window.IlheusCinema = Object.freeze({ arenaDe, ordem: ORDEM.slice(), conf: (slug) => 'c3_x_conf_' + slug, vs: (slug) => 'c3_x_vs_' + slug });
})();
