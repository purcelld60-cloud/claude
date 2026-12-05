/* Lutas de chefe do Origens no estilo da campanha 1: o chefe anuncia, o golpe acontece, o chefe abre a guarda.
   - O aviso é a própria trajetória: os pontinhos mostram o arco do que vai ser jogado, a faixa no chão enche
     até a hora do golpe e os dentes marcam a largura exata que machuca. Aviso e dano usam a mesma geometria.
   - Cada chefe tem 7 golpes próprios. A cada barra de vida a lista cresce e os combos aparecem.
   - Golpes baixos se pulam (topo até 36 px do chão). Faixas altas pedem para ficar no chão.
   - O cenário é a arena: duas faixas pintadas no chão marcam a luta. Saiu delas, a contagem começa;
     longe demais ou contagem no fim, a luta recomeça (jogo.js chama reiniciar).
   Desenho: dist/origens/luta-arte.js (window.OrigensLutaArte). */
(() => {
  'use strict';
  if (window.OrigensLuta) return;
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  const mix = (a, b, t) => a + (b - a) * t;
  // 7 golpes: a, b, c, d, e, f, g. d e g são os combos grandes.
  const listas = (n, a, b, c, d, e, f, g) => n === 2 ? [[a, b, e, c], [d, g, f, c, e, b, a]] : [[a, b, e], [c, f, a, e, b], [d, g, f, c, e, b, a]];

  function palco(f, p) {
    const l = f.l + 30, r = f.r - 30;
    // Mira travada no começo do aviso, com uma leve antecipação da corrida nas barras finais.
    const lead = clamp((p.vx || 0) * Math.min(.16, (f.fase - 1) * .07), -56, 56);
    const x = clamp(p.x + lead, l, r), d = p.x < f.x ? -1 : 1, edge = d < 0 ? l : r;
    const bh = clamp(f.piso - (f.y - f.alto * .58), 30, 330);
    const alvo = (dx) => clamp(x + dx, l, r);
    const mov = (art, x0, h0, x1, h1, dur, op = {}) => ({ art, x0, y0: f.piso - h0, x1, y1: f.piso - h1, dur, atraso: 0, rx: 14, ry: 12, dano: 13, ...op });
    // área com o pé no chão (coluna, chama, prensa)
    const area = (art, cx, w, h, atraso = 0, dur = .4, op = {}) => { const ax = clamp(cx, f.l + w / 2, f.r - w / 2);
      return { art, area: true, x0: ax, x1: ax, y0: f.piso - h / 2, y1: f.piso - h / 2, rx: w / 2, ry: h / 2, atraso, dur, dano: 15, ...op }; };
    // faixa no ar: centro na altura hc (laser, cabo, rajada)
    const faixa = (art, x0, x1, hc, hh, atraso = 0, dur = .4, op = {}) => { const a0 = clamp(Math.min(x0, x1), f.l, f.r), a1 = clamp(Math.max(x0, x1), f.l, f.r), cx = (a0 + a1) / 2;
      return { art, area: true, faixa: true, x0: cx, x1: cx, y0: f.piso - hc, y1: f.piso - hc, rx: (a1 - a0) / 2, ry: hh, atraso, dur, dano: 14, ...op }; };
    const cai = (art, cx, atraso, dur, rx, ry, op = {}) => mov(art, cx, 300, cx, ry, dur, { rx, ry, atraso, cai: 1, ...op });
    const corpo = (x1, h, dur, op = {}) => mov('corpo', f.x, h, clamp(x1, l, r), h, dur, { corpo: h, rx: 24, ry: h, dano: 16, ...op });
    return { f, l, r, x, d, edge, bh, alvo, mov, area, faixa, cai, corpo, b: f.x, centro: (l + r) / 2,
      setor: (dx) => clamp(x, l + 140, r - 140) + dx, longe: (dx) => clamp(f.x + d * dx, l, r) };
  }

  /* ---------------- os golpes ----------------
     Cada golpe: [nome na tela, fábrica de objetos]. Tempos em segundos, alturas a partir do chão. */
  const G = {
    // DOURADO-1: o robô do colega rico na feira de ciências
    parafusos: ['CHUVA DE PARAFUSOS!', (a) => [-96, 0, 96].map((dx, i) => a.mov('parafuso', a.b, a.bh, a.alvo(dx), 10, .78, { arco: 118, atraso: i * .2, rx: 9, ry: 9 }))],
    molaSoco: ['SOCO DE MOLA!', (a) => [a.mov('punhoMola', a.b + a.d * 26, 22, a.longe(560), 22, .5, { rx: 20, ry: 13, mola: 1 }),
      a.mov('punhoMola', a.longe(560), 22, a.b + a.d * 26, 22, .5, { rx: 20, ry: 13, mola: 1, atraso: .62, volta: 1 })]],
    trofeus: ['TROFÉU NA CABEÇA!', (a) => [-118, 0, 118].map((dx, i) => a.cai('trofeu', a.alvo(dx), i * .24, .5, 14, 18))],
    deslizar: ['CARRINHO DE LATA!', (a) => [a.corpo(a.edge, 18, .72, { rx: 30, ry: 18 })]],
    vulcao: ['VULCÃO DE BICARBONATO!', (a) => [-128, 0, 128].map((dx, i) => a.area('vulcao', a.alvo(a.d * dx), 62, 150, i * .34, .5))],
    olhoLaser: ['OLHO LASER: PULA E ABAIXA!', (a) => [a.faixa('laser', a.b, a.edge, 14, 9, 0, .42), a.faixa('laser', a.b, a.edge, 88, 9, .95, .42)]],
    curto: ['CURTO-CIRCUITO!', (a) => [a.area('faisca', a.setor(-125), 92, 170, 0, .55), a.area('faisca', a.setor(125), 92, 170, 0, .55),
      a.area('faisca', a.setor(0), 100, 170, .85, .5), ...[-70, 70].map((dx, i) => a.mov('parafuso', a.b, a.bh, a.alvo(dx), 10, .7, { arco: 100, atraso: 1.5 + i * .18, rx: 9, ry: 9 }))]],

    // BOMBEIRO R-1: o robô que apagava fogo e agora espalha
    jato: ['JATO DE ÓLEO!', (a) => [a.mov('jato', a.b + a.d * 20, 20, a.edge, 16, .7, { rx: 22, ry: 12, onda: 5 })]],
    mangueira: ['MANGUEIRA DESGOVERNADA!', (a) => [-110, -36, 36, 110].map((dx, i) => a.mov('gotaOleo', a.b, a.bh, a.alvo(dx), 10, .7, { arco: 90 + i * 12, atraso: i * .15, rx: 9, ry: 11 }))],
    escada: ['ESCADA MAGIRUS!', (a) => [a.mov('escada', a.x, 250, a.x, 40, .45, { rx: 15, ry: 40, cai: 1 }), a.mov('escada', a.x, 14, a.edge, 14, .6, { rx: 40, ry: 12, atraso: .55, deitada: 1 })]],
    incendio: ['INCÊNDIO NA TECELAGEM!', (a) => [a.area('fogo', a.setor(-130), 100, 120, 0, .9), a.area('fogo', a.setor(130), 100, 120, 0, .9),
      a.mov('extintor', a.b, a.bh, a.setor(0), 18, .8, { arco: 120, atraso: .6, rx: 12, ry: 18 }), a.area('espuma', a.setor(0), 120, 70, 1.4, .5)]],
    sirene: ['SIRENE LIGADA!', (a) => [a.corpo(a.edge, 18, .62, { rx: 30, ry: 18 })]],
    espuma: ['NUVEM DE ESPUMA!', (a) => [a.area('espuma', a.longe(110), 150, 90, 0, .55), a.area('espuma', a.longe(270), 150, 90, .4, .55)]],
    machado: ['MACHADO DE BOMBEIRO!', (a) => [a.mov('machado', a.b, a.bh, a.edge, 30, .7, { rx: 16, ry: 16, gira: 1 }), a.mov('machado', a.edge, 30, a.b, 96, .7, { rx: 16, ry: 16, gira: 1, atraso: .78, arco: 40 })]],

    // SUCATÃO: o gigante do ferro-velho
    pneu: ['PNEU CARECA!', (a) => [a.mov('pneu', a.b, 20, a.edge, 20, 1.1, { quiques: 3, arco: 70, rx: 20, ry: 20, gira: 1 })]],
    ima: ['ÍMÃ GIGANTE: VOLTA TUDO!', (a) => [0, 1, 2].map((i) => a.mov(i % 2 ? 'lata' : 'sucata', a.edge, 14 + (i === 1 ? 0 : 0), a.b, 14, .8, { atraso: i * .32, rx: 14, ry: 12, gira: 1 }))],
    prensa: ['PRENSA DE CARRO!', (a) => [a.area('prensa', a.x, 96, 230, 0, .45), a.area('prensa', a.alvo(a.d * -110), 96, 230, .8, .45)]],
    avalanche: ['AVALANCHE DE SUCATA!', (a) => [...[-150, -50, 50, 150].map((dx, i) => a.cai(i % 2 ? 'lata' : 'sucata', a.alvo(dx), i * .2, .55, 15, 14)),
      a.mov('pneu', a.b, 20, a.edge, 20, 1, { quiques: 3, arco: 64, rx: 20, ry: 20, gira: 1, atraso: 1 })]],
    pisao: ['PISÃO: PULA A ONDA!', (a) => [-1, 1].map((s) => a.mov('ondaChao', a.b, 12, clamp(a.b + s * 600, a.l, a.r), 12, .75, { rx: 18, ry: 12 }))],
    guincho: ['GANCHO DO GUINCHO!', (a) => [a.mov('gancho', a.alvo(-a.d * 230), 70, a.alvo(a.d * 230), 70, .9, { arco: -50, rx: 18, ry: 18, cabo: 1 }),
      a.mov('gancho', a.alvo(a.d * 230), 70, a.alvo(-a.d * 230), 70, .9, { arco: -50, rx: 18, ry: 18, cabo: 1, atraso: 1 })]],
    ferroVelho: ['O FERRO-VELHO INTEIRO!', (a) => [a.area('prensa', a.setor(-130), 96, 230, 0, .35), a.area('prensa', a.setor(130), 96, 230, 0, .35),
      a.area('prensa', a.setor(0), 100, 230, .8, .35), ...[-1, 1].map((s) => a.mov('ondaChao', a.setor(0), 12, clamp(a.setor(0) + s * 420, a.l, a.r), 12, .6, { rx: 18, ry: 12, atraso: 1.2 }))]],

    // TORRE-RAIO T-89: a subestação que anda
    raio: ['RAIO NA CABEÇA!', (a) => [a.area('raio', a.x, 70, 300, 0, .32)]],
    isolador: ['ISOLADOR DE PORCELANA!', (a) => [-80, 40].map((dx, i) => a.mov('isolador', a.b, a.bh, a.alvo(dx), 12, .8, { arco: 70, atraso: i * .3, rx: 11, ry: 14 }))],
    cabo: ['CABO DE ALTA: PULA E ABAIXA!', (a) => [a.faixa('cabo', a.l, a.r, 16, 9, 0, .45), a.faixa('cabo', a.l, a.r, 90, 9, 1, .45)]],
    tempestade: ['TEMPESTADE ELÉTRICA!', (a) => [-210, -70, 70, 210].map((dx, i) => a.area('raio', a.setor(a.d * dx), 70, 300, i * .3, .3))],
    bolaRaio: ['BOLA DE FOGO DE SANTELMO!', (a) => [a.mov('bolaRaio', a.b, a.bh, a.x, 18, .5, { arco: 30, rx: 13, ry: 13 }), a.mov('bolaRaio', a.x, 18, a.edge, 18, .55, { rx: 13, ry: 13, onda: 6, atraso: .5 })]],
    transformador: ['TRANSFORMADOR CAINDO!', (a) => [a.cai('transformador', a.x, 0, .5, 20, 22), a.area('choque', a.x, 150, 40, .55, .4)]],
    apagao: ['APAGÃO GERAL!', (a) => [a.area('raio', a.setor(-125), 80, 300, 0, .3), a.area('raio', a.setor(125), 80, 300, 0, .3), a.area('raio', a.setor(0), 90, 300, .8, .3),
      a.faixa('cabo', a.l, a.r, 16, 9, 1.4, .45)]],

    // DOUTOR AÇO: o robô-cirurgião
    bisturi: ['BISTURIS!', (a) => [20, 52, 20].map((h, i) => a.mov('bisturi', a.b + a.d * 20, h, a.edge, h, .55, { atraso: i * .34, rx: 16, ry: 6 }))],
    seringa: ['INJEÇÃO NA VEIA!', (a) => [a.mov('seringa', a.b + a.d * 20, 20, a.edge, 20, .55, { rx: 26, ry: 11 })]],
    frascos: ['FRASCOS DE ÁCIDO!', (a) => [-60, 60].flatMap((dx, i) => [a.mov('frasco', a.b, a.bh, a.alvo(dx), 12, .7, { arco: 110, atraso: i * .3, rx: 9, ry: 12 }), a.area('acido', a.alvo(dx), 96, 40, .72 + i * .3, .9)])],
    cirurgia: ['CIRURGIA SEM ANESTESIA!', (a) => [a.area('laserCir', a.setor(-110), 84, 220, 0, .45), a.area('laserCir', a.setor(110), 84, 220, 0, .45),
      a.area('laserCir', a.setor(0), 84, 220, .7, .45), ...[20, 52].map((h, i) => a.mov('bisturi', a.b + a.d * 20, h, a.edge, h, .5, { atraso: 1.35 + i * .3, rx: 16, ry: 6 }))]],
    maca: ['MACA SEM FREIO!', (a) => [a.mov('maca', a.edge, 16, a.b, 16, .75, { rx: 34, ry: 16 })]],
    choque: ['DESFIBRILADOR: AFASTA!', (a) => [a.area('choque', a.alvo(-78), 70, 110, 0, .35), a.area('choque', a.alvo(78), 70, 110, 0, .35), a.area('choque', a.alvo(0), 80, 110, .6, .35)]],
    soro: ['SORO NA CABEÇA!', (a) => [-150, -50, 50, 150].map((dx, i) => a.cai('soro', a.alvo(dx * (i % 2 ? 1 : -1)), i * .2, .55, 9, 14))],

    // MAJOR CHUMBO: o comprador de guerra
    rajada: ['RAJADA!', (a) => [14, 48, 14].map((h, i) => a.mov('bala', a.b + a.d * 24, h, a.edge, h, .42, { atraso: i * .3, rx: 10, ry: 5 }))],
    granada: ['GRANADA!', (a) => [a.mov('granada', a.b, a.bh, a.x, 12, .75, { arco: 120, rx: 9, ry: 11 }), a.area('explosao', a.x, 120, 110, .78, .38)]],
    morteiro: ['MORTEIRO!', (a) => [-130, 0, 130].flatMap((dx, i) => [a.cai('obus', a.alvo(dx), i * .3, .5, 9, 14), a.area('explosao', a.alvo(dx), 100, 100, .52 + i * .3, .35)])],
    bombardeio: ['BOMBARDEIO EM LINHA!', (a) => [0, 1, 2, 3, 4].flatMap((i) => [a.cai('obus', a.longe(90 + i * 120), i * .22, .45, 9, 14), a.area('explosao', a.longe(90 + i * 120), 104, 104, .47 + i * .22, .32)])],
    baioneta: ['BAIONETA CALADA!', (a) => [a.corpo(a.alvo(a.d * 40), 18, .5, { rx: 26, ry: 18, dano: 15 })]],
    jipe: ['O JIPE DO EXÉRCITO!', (a) => [a.mov('jipe', a.d > 0 ? a.l : a.r, 22, a.d > 0 ? a.r : a.l, 22, .95, { rx: 44, ry: 22, dano: 17 })]],
    medalha: ['MEDALHA DE GUERRA!', (a) => [a.mov('medalha', a.b, a.bh, a.edge, 24, .7, { arco: 40, rx: 12, ry: 12, gira: 1 }), a.mov('medalha', a.edge, 24, a.b, 90, .7, { atraso: .75, rx: 12, ry: 12, gira: 1 })]],

    // BRAÇO-MÃE: a linha de montagem
    solda: ['SOLDA NA CABEÇA!', (a) => [a.area('solda', a.x, 64, 250, 0, .4), a.area('solda', a.alvo(-a.d * 100), 64, 250, .5, .4)]],
    rebite: ['PISTOLA DE REBITE!', (a) => [0, 1, 2, 3].map((i) => a.mov('rebite', a.b, a.bh, a.alvo((i - 1.5) * 70), 8, .55, { atraso: i * .16, rx: 7, ry: 7 }))],
    caixa: ['CAIXA NA CABEÇA!', (a) => [a.cai('caixa', a.x, 0, .5, 26, 24), a.cai('caixa', a.alvo(a.d * 120), .4, .5, 26, 24)]],
    esteira: ['LINHA DE MONTAGEM!', (a) => [0, 1, 2].map((i) => a.mov('caixa', a.l + (a.d > 0 ? 0 : a.r - a.l), 24, a.d > 0 ? a.r : a.l, 24, 1.3, { atraso: i * .7, rx: 24, ry: 22, esteira: 1 }))],
    garra: ['A GARRA DESCE!', (a) => [a.mov('garra', a.x, 260, a.x, 30, .45, { rx: 20, ry: 26, cabo: 1 }), a.mov('garra', a.x, 30, a.edge, 30, .6, { rx: 20, ry: 26, cabo: 1, atraso: .55 })]],
    hidraulica: ['PRENSA HIDRÁULICA!', (a) => [-1, 0, 1].map((k, i) => a.area('prensa', a.setor(k * 120), 90, 230, i * .4, .32))],
    serra: ['SERRA CIRCULAR!', (a) => [a.mov('serra', a.b, 20, a.edge, 20, 1, { quiques: 2, arco: 60, rx: 18, ry: 18, gira: 1 })]],

    // VASSOURÃO: a mãe da praga
    esporos: ['ESPOROS ROXOS!', (a) => [-90, 90].flatMap((dx, i) => [a.mov('esporo', a.b, a.bh, a.alvo(dx), 14, .75, { arco: 100, atraso: i * .25, rx: 10, ry: 10 }), a.area('nuvemRoxa', a.alvo(dx), 110, 90, .78 + i * .25, .7)])],
    enxame: ['ENXAME DE MOSQUITO DE FERRO!', (a) => [0, 1, 2].map((i) => a.mov('mosquito', a.b, [20, 60, 20][i], a.edge, [20, 60, 20][i], .9, { atraso: i * .35, onda: 10, rx: 12, ry: 9 }))],
    raizes: ['RAÍZES PODRES!', (a) => [0, 1, 2, 3, 4].map((i) => a.area('raiz', a.longe(80 + i * 105), 70, 90, i * .16, .3))],
    praga: ['A PRAGA TOMA CONTA!', (a) => [a.area('nuvemRoxa', a.setor(-130), 120, 100, 0, .7), a.area('nuvemRoxa', a.setor(130), 120, 100, 0, .7),
      ...[0, 1, 2, 3].map((i) => a.area('raiz', a.setor(-90 + i * 60), 56, 90, .9 + i * .14, .3))]],
    vassourada: ['VASSOURADA!', (a) => [a.mov('vassoura', a.b, 14, a.edge, 14, .65, { rx: 34, ry: 12 })]],
    chuvaRoxa: ['CHUVA ROXA!', (a) => [-180, -90, 0, 90, 180].map((dx, i) => a.cai('gotaRoxa', a.alvo(dx), (i % 3) * .2, .5, 8, 12))],
    casulo: ['CASULOS!', (a) => [-100, 100].flatMap((dx, i) => [a.cai('casulo', a.alvo(dx), i * .3, .55, 16, 20), a.area('nuvemRoxa', a.alvo(dx), 120, 90, .58 + i * .3, .6)])],

    // PROTÓTIPO P-0: a primeira cópia de um homem
    eco: ['ECO DA VOZ DO AUGUSTO!', (a) => [-1, 1].map((s, i) => a.mov('eco', a.b, i ? 56 : 18, clamp(a.b + s * 700, a.l, a.r), i ? 56 : 18, .8, { rx: 14, ry: i ? 14 : 12, atraso: i * .45 }))],
    faiscas: ['FAÍSCAS DO NÚCLEO!', (a) => [-70, 0, 70].map((dx, i) => a.mov('faisca', a.b, a.bh, a.alvo(dx), 12, .7, { arco: 130 - i * 20, atraso: i * .18, rx: 9, ry: 9 }))],
    holograma: ['CÓPIA HOLOGRÁFICA!', (a) => [a.mov('holo', a.d > 0 ? a.r : a.l, 18, a.d > 0 ? a.l : a.r, 18, .85, { rx: 22, ry: 18 })]],
    falha: ['FALHA NO SISTEMA!', (a) => [-200, -100, 0, 100, 200].map((dx, i) => a.area('falha', a.setor(dx), 64, 220, [0, .5, .25, .5, 0][i], .32))],
    salto: ['SALTO DO PROTÓTIPO!', (a) => [a.mov('corpo', a.b, 30, a.alvo(0), 30, .7, { corpo: 30, salto: 1, arco: 160, rx: 22, ry: 30, dano: 16 }), a.area('choque', a.alvo(0), 150, 36, .7, .3)]],
    cartoes: ['CARTÕES PERFURADOS!', (a) => [-120, -40, 40, 120].map((dx, i) => a.mov('cartao', a.alvo(dx - 30), 290, a.alvo(dx), 10, .7, { onda: 14, atraso: i * .15, rx: 12, ry: 8 }))],
    sobrecarga: ['SOBRECARGA!', (a) => [a.area('falha', a.setor(-120), 70, 220, 0, .32), a.area('falha', a.setor(120), 70, 220, 0, .32),
      ...[-1, 1].map((s, i) => a.mov('eco', a.b, 18, clamp(a.b + s * 700, a.l, a.r), 18, .7, { rx: 14, ry: 12, atraso: .7 + i * .1 })), a.area('falha', a.setor(0), 80, 220, 1.5, .32)]],

    // EXO-DOURADO: o sócio na armadura
    canhao: ['CANHÃO DO PEITO: PULA E ABAIXA!', (a) => [a.faixa('feixe', a.b, a.edge, 16, 10, 0, .45), a.faixa('feixe', a.b, a.edge, 90, 10, .9, .45)]],
    misseis: ['MÍSSEIS!', (a) => [-110, 0, 110].flatMap((dx, i) => [a.mov('missil', a.b, a.bh + 40, a.alvo(dx), 14, .8, { arco: 140, atraso: i * .2, rx: 10, ry: 12 }), a.area('explosao', a.alvo(dx), 100, 100, .82 + i * .2, .3)])],
    punhoFoguete: ['PUNHO-FOGUETE!', (a) => [a.mov('punho', a.b + a.d * 24, 22, a.edge, 22, .55, { rx: 22, ry: 14 }), a.mov('punho', a.edge, 22, a.b, 60, .55, { rx: 22, ry: 14, atraso: .7, arco: 30 })]],
    ouro: ['OURO DERRETIDO!', (a) => [a.area('ouro', a.setor(-140), 110, 46, 0, 1.1), a.area('ouro', a.setor(140), 110, 46, 0, 1.1),
      a.mov('punho', a.b + a.d * 24, 22, a.edge, 22, .55, { rx: 22, ry: 14, atraso: .8 }), a.area('ouro', a.setor(0), 120, 46, 1.6, .9)]],
    jatoExo: ['TURBINA NAS COSTAS!', (a) => [a.mov('corpo', a.b, 40, a.alvo(0), 40, .75, { corpo: 40, salto: 1, arco: 200, rx: 30, ry: 40, dano: 18 }), ...[-1, 1].map((s) => a.mov('ondaChao', a.alvo(0), 12, clamp(a.alvo(0) + s * 420, a.l, a.r), 12, .55, { rx: 18, ry: 12, atraso: .78, cor: '#ffb040' }))]],
    barras: ['CHUVA DE BARRAS DE OURO!', (a) => [-160, -80, 0, 80, 160].map((dx, i) => a.cai('barraOuro', a.alvo(dx), [0, .3, .15, .3, 0][i] + (i % 2) * .05, .5, 18, 10))],
    socio: ['ISSO É NOSSO, SÓCIO!', (a) => [a.faixa('feixe', a.b, a.edge, 16, 10, 0, .4), ...[-120, 120].map((dx) => a.area('ouro', a.setor(dx), 110, 46, .6, 1)),
      ...[-60, 60].flatMap((dx, i) => [a.mov('missil', a.b, a.bh + 40, a.alvo(dx), 14, .7, { arco: 130, atraso: 1.1 + i * .2, rx: 10, ry: 12 }), a.area('explosao', a.alvo(dx), 96, 96, 1.82 + i * .2, .3)]),
      a.faixa('feixe', a.b, a.edge, 90, 10, 2.3, .4)]]
  };

  const CHEFES = {
    dourado1: { cor: '#ffd24a', fases: listas(2, 'parafusos', 'molaSoco', 'trofeus', 'curto', 'deslizar', 'vulcao', 'olhoLaser') },
    bombeiro: { cor: '#ff6a3a', fases: listas(2, 'jato', 'mangueira', 'escada', 'incendio', 'sirene', 'espuma', 'machado') },
    sucatao: { cor: '#e8a050', fases: listas(3, 'pneu', 'ima', 'prensa', 'avalanche', 'pisao', 'guincho', 'ferroVelho') },
    torre: { cor: '#7ad8ff', fixo: 1, fases: listas(3, 'raio', 'isolador', 'cabo', 'tempestade', 'bolaRaio', 'transformador', 'apagao') },
    doutor: { cor: '#6affc0', fases: listas(2, 'bisturi', 'seringa', 'frascos', 'cirurgia', 'maca', 'choque', 'soro') },
    chumbo: { cor: '#d8b040', fases: listas(2, 'rajada', 'granada', 'morteiro', 'bombardeio', 'baioneta', 'jipe', 'medalha') },
    braco: { cor: '#ffc040', fixo: 1, fases: listas(3, 'solda', 'rebite', 'caixa', 'esteira', 'garra', 'hidraulica', 'serra') },
    vassourao: { cor: '#c080ff', fases: listas(3, 'esporos', 'enxame', 'raizes', 'praga', 'vassourada', 'chuvaRoxa', 'casulo') },
    p0: { cor: '#fff0a0', fases: listas(3, 'eco', 'faiscas', 'holograma', 'falha', 'salto', 'cartoes', 'sobrecarga') },
    exo: { cor: '#ffc84a', fases: listas(3, 'canhao', 'misseis', 'punhoFoguete', 'ouro', 'jatoExo', 'barras', 'socio') }
  };

  function criar(slug, x, y, piso, l, r, op = {}) {
    return { slug, x, y, piso, l, r, alto: op.alto || 100, larg: op.larg || 40, fixo: !!CHEFES[slug]?.fixo, base: y,
      fase: 1, indice: 0, estado: 'recover', tempo: 0, dur: 1.2, idade: 0, objetos: [], marcas: [], restos: [], golpe: '', dir: -1,
      destino: x, avisoModo: op.windup || 1, recuperacao: op.recovery || 1, pxAntes: null, pyAntes: null, nome: '' };
  }
  function preparar(f, p) {
    const lista = CHEFES[f.slug].fases[Math.min(f.fase, CHEFES[f.slug].fases.length) - 1];
    f.golpe = lista[f.indice++ % lista.length]; f.nome = G[f.golpe][0];
    f.objetos = G[f.golpe][1](palco(f, p));
    const ritmo = (1 + (f.fase - 1) * .08) / Math.sqrt(f.avisoModo);
    for (const o of f.objetos) { o.dur /= ritmo; o.atraso /= ritmo; }
    // a ordem dos golpes: números 1, 2, 3 no aviso quando eles vêm um depois do outro
    const tempos = [...new Set(f.objetos.map((o) => Math.round(o.atraso * 20)))].sort((x, y) => x - y);
    for (const o of f.objetos) { o.ordem = tempos.indexOf(Math.round(o.atraso * 20)) + 1; o.ordens = tempos.length; }
    f.dir = p.x < f.x ? -1 : 1;
    f.estado = 'windup'; f.tempo = 0;
    f.dur = Math.max(.55, (.9 - (f.fase - 1) * .06) * f.avisoModo);
  }
  function trocar(f, fase) {
    f.fase = fase; f.indice = 0; f.estado = 'phaseChange'; f.tempo = 0; f.dur = 1.3;
    f.objetos = []; f.marcas = []; f.restos = []; f.golpe = ''; f.nome = ''; f.y = f.base; f.pxAntes = f.pyAntes = null;
  }
  function ponto(o, t) {
    t = clamp(t, 0, 1);
    return { x: mix(o.x0, o.x1, t), y: mix(o.y0, o.y1, t) - (o.arco || 0) * (o.quiques ? Math.abs(Math.sin(t * Math.PI * o.quiques)) : 4 * t * (1 - t)) -
      (o.onda || 0) * Math.sin(t * Math.PI * 2) };
  }
  // corpo do herói: caixa de 26 x 64 com os pés em p.y
  const HX = 13, HY = 32;
  function cruzaCaixa(x0, y0, x1, y1, rx, ry) {
    const dx = (x1 - x0) / 2, dy = (y1 - y0) / 2, cx = x0 + dx, cy = y0 + dy;
    return Math.abs(cx) < rx + Math.abs(dx) && Math.abs(cy) < ry + Math.abs(dy) && Math.abs(cx * dy - cy * dx) <= rx * Math.abs(dy) + ry * Math.abs(dx);
  }
  function contato(o, fim, tempo, dt, p, xA, yA) {
    const ini = Math.max(tempo - dt, o.atraso), ter = Math.min(tempo, o.atraso + o.dur);
    const fr = (i) => dt > 0 ? clamp(1 - (tempo - i) / dt, 0, 1) : 1;
    const p0 = ponto(o, (ini - o.atraso) / o.dur), u = fr(ini);
    let x0 = p0.x - mix(xA, p.x, u), y0 = p0.y - mix(yA, p.y, u) + HY;
    const passos = o.arco || o.onda ? Math.max(1, Math.ceil((ter - ini) * 60)) : 1;
    for (let i = 1; i <= passos; i++) {
      const ins = mix(ini, ter, i / passos), v = fr(ins), pos = i === passos ? fim : ponto(o, (ins - o.atraso) / o.dur);
      const x1 = pos.x - mix(xA, p.x, v), y1 = pos.y - mix(yA, p.y, v) + HY;
      if (cruzaCaixa(x0, y0, x1, y1, o.rx + HX, o.ry + HY)) return true;
      x0 = x1; y0 = y1;
    }
    return false;
  }
  function impacto(f, o, pos) { if (f.marcas.length >= 10) f.marcas.shift(); f.marcas.push({ art: o.art, x: pos.x, y: o.area ? o.y0 + o.ry : pos.y, idade: 0, area: !!o.area, w: o.rx * 2 }); }
  function atualizar(f, dt, p, ferir, som) {
    const xA = f.pxAntes ?? p.x, yA = f.pyAntes ?? p.y; f.pxAntes = p.x; f.pyAntes = p.y;
    f.idade += dt; f.tempo += dt;
    for (let i = f.marcas.length - 1; i >= 0; i--) if ((f.marcas[i].idade += dt) > .35) f.marcas.splice(i, 1);
    for (let i = f.restos.length - 1; i >= 0; i--) if ((f.restos[i].idade += dt) > .4) f.restos.splice(i, 1);
    if (f.estado === 'idle') { preparar(f, p); return; }
    if (f.estado === 'phaseChange' || f.estado === 'recover') {
      if (f.estado === 'recover' && !f.fixo) { const passo = (120 + 14 * (f.fase - 1)) * dt; f.x += clamp(f.destino - f.x, -passo, passo); }
      if (f.tempo >= f.dur) preparar(f, p);
      return;
    }
    if (f.estado === 'windup') {
      if (f.tempo < f.dur) return;
      f.tempo -= f.dur; f.estado = 'firing'; f.dur = Math.max(...f.objetos.map((o) => o.atraso + o.dur));
      som?.('golpe', f);
    }
    for (const o of f.objetos) {
      const u = (f.tempo - o.atraso) / o.dur;
      if (u < 0 || o.fim) continue;
      if (!o.começou) { o.começou = 1; if (o.area) som?.('area', f, o); }
      const pos = ponto(o, u);
      if (o.corpo) { f.x = pos.x; f.y = pos.y + o.corpo; }
      if (!o.acertou && contato(o, pos, f.tempo, dt, p, xA, yA)) { o.acertou = true; impacto(f, o, pos); ferir(o.dano, pos.x); }
      if (u >= 1) { o.fim = true; if (o.area) f.restos.push({ o, idade: 0 }); if (!o.acertou) impacto(f, o, pos); if (o.cai || o.area || o.salto) som?.('cai', f, o); }
    }
    if (f.tempo < f.dur) return;
    f.estado = 'recover'; f.tempo = 0; f.objetos = []; f.y = f.base;
    f.dur = Math.max(.5, [1.15, 1, .9][f.fase - 1] * f.recuperacao);
    const lado = f.x >= p.x ? 1 : -1; f.destino = clamp(p.x + lado * 230, f.l + 60, f.r - 60);
  }
  const tem = (slug) => !!CHEFES[slug];
  window.OrigensLuta = Object.freeze({ CHEFES, G, tem, criar, preparar, trocar, atualizar, ponto, palco });
})();
