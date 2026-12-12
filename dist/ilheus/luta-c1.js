/* Capítulo 3 · Ilhéus · as lutas dos 25 chefes COPIADAS da campanha 1 (pedido da Andrea: "crie uma arena de combate pra cada
   boss, e COPIE AS MECÂNICAS DA C1 adaptando pra C3").
   - Roda no motor da campanha 1 (Game.startSandboxBoss), do mesmo jeito que o Dourado-1 do Origens (dist/origens/luta-c1.js)
     e a Conquista da Campanha 2: mesmos controles, mesmo papel, peido e dash, mesma barra de chefe, mesmas fases, mesmos
     avisos no chão, mesma investida e a mesma janela de "VULNERÁVEL! ATAQUE!".
   - Cada chefe pega emprestado o kit (vida em barras, investida, plataformas) do chefe da campanha 1 que mais combina com ele.
   - Os golpes são os desenhos de luta do capítulo 1 (leque do bossFan, minas, colunas, onda no chão, lanças, chuva,
     bumerangue, duas alturas) montados com os tiros, colunas, minas e ondas do próprio game.js (apiOC), com a arte de Ilhéus.
   - Cada um tem a SUA arena: fundo, público, chão, plataformas e frente próprios (ARENAS, abaixo).
   - Entra no registro window.LutasC1 (o game.js usa o primeiro módulo com .skin). Quem chama é o motor do Ilhéus
     (ilheus/jogo.js, CFG.lutaC1 ou este módulo quando é o Ilhéus). */
(() => {
  'use strict';
  if (window.IlheusC1) return;
  const FLOOR = 440, W = 960, H = 540, TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const hsh = (n) => { const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
  const Q = (t, fps = 12) => Math.floor(t * fps);
  const LORE = () => window.IlheusLore?.CHEFES || {};

  /* ======================================================================
     OS GOLPES (biblioteca): cada um é um desenho de luta do capítulo 1, com a arte trocada
     ====================================================================== */
  const DONO = 'ilheus';
  const mao = (e) => { const K = LORE()[skin?.slug] || {}, alto = (K.alto || 88) * (K.escala || 1.3) * (skin?.corpo || 1), face = (e.targetX ?? e.x + 1) >= e.x ? 1 : -1; return { x: e.x + face * 24, y: e.y - alto * .62, face }; };
  const B = (A, e) => A.arena?.bounds || [e.x - 430, e.x + 430];
  const fim = (e, dur) => { e.state = 'firing'; e.stateTimer = dur; return true; };
  const tiro = (A, o) => A.tiro({ type: 'enemyBullet', dono: DONO, damage: 13, ...o });
  const L = {
    // bossFan: 3, 5 e 7 tiros mirando onde o herói estava
    leque(e, A, art, o = {}) { const f = e.phase || 1, p = mao(e), n = (o.n || 3) + (f - 1) * 2, v = (o.v || 220) + f * 22, base = Math.atan2((e.targetY ?? FLOOR - 30) - p.y, (e.targetX ?? p.x) - p.x);
      for (let i = 0; i < n; i++) { const an = base + (i - (n - 1) / 2) * (o.abre || .16); tiro(A, { x: p.x, y: p.y, vx: Math.cos(an) * v, vy: Math.sin(an) * v, variante: art, delay: (o.passo || 0) * i, ...(o.volta ? { returnAt: 2.6, life: 4.2 } : {}) }); }
      A.fx(p.x, p.y, skin.cor, 12, 100); A.beep(o.hz || 180, .1, 'square', .02); return fim(e, f >= 3 ? .8 : .5); },
    // duas alturas: o de baixo se pula, o de cima passa por cima de quem fica no chão
    alturas(e, A, art, o = {}) { const d = Math.sign((e.targetX ?? e.x) - e.x) || -1, n = (o.n || 4) + (e.phase || 1);
      for (let i = 0; i < n; i++) tiro(A, { x: e.x + d * 40, y: i % 2 ? FLOOR - 118 : FLOOR - 22, vx: d * (o.v || 250), vy: 0, delay: i * (o.passo || .26), variante: art });
      A.beep(220, .18, 'sawtooth', .02); return fim(e, .95); },
    // doodleRain: coisas caindo espalhadas em volta do alvo
    chuva(e, A, art, o = {}) { const b = B(A, e), n = (o.n || 5) + (e.phase || 1);
      for (let i = 0; i < n; i++) tiro(A, { x: clamp((e.targetX ?? e.x) + (i - (n - 1) / 2) * (o.passo || 84), b[0] + 25, b[1] - 25), y: 60 - (i % 2) * 18, vx: 0, vy: 90, gravity: 280, delay: i * .09, variante: art, damage: 14 });
      A.beep(420, .1, 'triangle', .015); return fim(e, .75); },
    // arremesso em arco que cai no chão e deixa uma mina (granada, bombom, garrafa)
    arco(e, A, art, estilo, o = {}) { const p = mao(e), b = B(A, e), n = (o.n || 2) + ((e.phase || 1) >= 3 ? 1 : 0);
      for (let i = 0; i < n; i++) { const x1 = clamp((e.targetX ?? e.x) + (i - (n - 1) / 2) * 150, b[0] + 40, b[1] - 40), T = .85 + i * .12, g = 520, vx = (x1 - p.x) / T, vy = ((FLOOR - 12 - p.y) - .5 * g * T * T) / T;
        tiro(A, { x: p.x, y: p.y, vx, vy, gravity: g, variante: art, life: T + .05, delay: i * .18 }); const h = A.mina(x1, 'word', T + i * .18, o.r || 54); if (h) { h.dono = DONO; h.estilo = estilo; } }
      A.beep(300, .12, 'triangle', .02); return fim(e, .9); },
    // mines: três áreas em volta do alvo, as das pontas um pouco depois
    minas(e, A, estilo, o = {}) { const f = e.phase || 1;
      for (let i = -1; i <= 1; i++) { const h = A.mina((e.targetX ?? e.x) + i * (f >= 3 ? 115 : 140), 'word', .7 + Math.abs(i) * .14, (o.r || 52) + (f >= 3 ? 8 : 0)); if (h) { h.dono = DONO; h.estilo = estilo; if (o.alt) h.height = o.alt; } }
      A.beep(300, .12, 'square', .016); return fim(e, .5); },
    // phasePillar: uma coluna embaixo do alvo (o soco do Freddy, o gêiser do Menezes)
    pilar(e, A, estilo, o = {}) { const b = B(A, e), n = o.n || 1;
      for (let i = 0; i < n; i++) { const h = A.pilar(clamp((e.targetX ?? e.x) + (i - (n - 1) / 2) * 170, b[0] + 50, b[1] - 50), 'word', .85 + i * .18, o.alt || 180, o.r || 40, 16); if (h) { h.dono = DONO; h.estilo = estilo; } }
      A.tremor(4); A.beep(90, .18, 'sawtooth', .02); return fim(e, .85); },
    // skyLances: faixas alternadas na arena inteira (primeiro as ímpares, depois as pares)
    lancas(e, A, estilo, o = {}) { const b = B(A, e), n = 6, w = (b[1] - b[0]) / n;
      for (let i = 0; i < n; i++) { const h = A.pilar(b[0] + (i + .5) * w, 'word', i % 2 ? 1.35 : .75, o.alt || 300, w / 2 - 8, 15); if (h) { h.dono = DONO; h.estilo = estilo; } }
      A.beep(520, .16, 'triangle', .02); return fim(e, 1.1); },
    // inkSlam: onda no chão para os dois lados (pula a crista)
    anel(e, A, estilo, o = {}) { A.perigo({ x: e.x, type: 'ring', r: 0, delay: .6, speed: (o.v || 215) + (e.phase || 1) * 12, maxR: 850, damage: 14, dono: DONO, estilo });
      if (o.mina) { const h = A.mina(e.targetX ?? e.x, 'word', 1.1, 60); if (h) { h.dono = DONO; h.estilo = o.mina; } }
      A.tremor(6); A.beep(70, .3, 'sawtooth', .025); return fim(e, .8); },
    // bumerangue (o leque que volta, do Arthur)
    volta(e, A, art) { return L.leque(e, A, art, { n: 3, volta: true, v: 200 }); },
    // sketchLine: uma lâmina rente ao chão correndo para o herói (pula)
    rasante(e, A, art, o = {}) { const d = Math.sign((e.targetX ?? e.x) - e.x) || -1, n = (e.phase || 1) >= 3 ? 2 : 1;
      for (let i = 0; i < n; i++) tiro(A, { x: i ? (d > 0 ? B(A, e)[1] : B(A, e)[0]) : e.x + d * 30, y: FLOOR - (o.h || 16), vx: (i ? -d : d) * (o.v || 300), vy: 0, delay: i * .5, variante: art, damage: 15, life: 3.4 });
      A.beep(160, .14, 'square', .02); return fim(e, .7); }
  };

  /* ======================================================================
     OS 25 CHEFES: kit do capítulo 1, golpes próprios por fase, nomes e arena
     cada golpe: [nome em cima do chefe / aviso, função(e, A)]
     ====================================================================== */
  const g = (nome, fn) => ({ nome, fn });
  const CH = {
    ze: { kit: 'arthur', vida: .9, arena: 'rodoviaria', golpes: {
      carteiras: g('CARTEIRAS VOADORAS! DESVIE DO LEQUE', (e, A) => L.leque(e, A, 'carteira')),
      chinelo: g('CHINELO BUMERANGUE! ELE VOLTA', (e, A) => L.volta(e, A, 'chinelo')),
      celular: g('CHUVA DE CELULAR! SAIA DE BAIXO', (e, A) => L.chuva(e, A, 'celular')),
      moto: g('MOTO-TÁXI RENTE AO CHÃO! PULA', (e, A) => L.rasante(e, A, 'moto', { h: 18, v: 340 })),
      fumaca: g('BOMBINHA DE FUMAÇA! SAIA DAS MARCAS', (e, A) => L.minas(e, A, 'c3fumaca')) },
      fases: [['carteiras', 'dash', 'chinelo'], ['celular', 'carteiras', 'dash', 'moto', 'chinelo'], ['fumaca', 'carteiras', 'moto', 'dash', 'celular', 'chinelo']] },
    caranguejo: { kit: 'freddy', vida: 1, arena: 'orla', golpes: {
      bolhas: g('BOLHAS DE MARÉ! DESVIE DO LEQUE', (e, A) => L.leque(e, A, 'bolha', { v: 170 })),
      pinca: g('PINÇA NO CHÃO! SAIA DO ALVO', (e, A) => L.pilar(e, A, 'c3areia', { alt: 150, r: 46 })),
      mare: g('A MARÉ SUBIU! PULE A ONDA', (e, A) => L.anel(e, A, 'c3mar')),
      concha: g('CHUVA DE CONCHA! SAIA DE BAIXO', (e, A) => L.chuva(e, A, 'concha')),
      areia: g('AREIA MOVEDIÇA! SAIA DAS MARCAS', (e, A) => L.minas(e, A, 'c3areia')) },
      fases: [['bolhas', 'dash', 'pinca'], ['mare', 'bolhas', 'dash', 'concha', 'pinca'], ['areia', 'mare', 'bolhas', 'dash', 'concha', 'pinca']] },
    bagre: { kit: 'reeisBoss', vida: .9, arena: 'ponte', golpes: {
      chave: g('CHAVE INGLESA! DESVIE DO LEQUE', (e, A) => L.leque(e, A, 'chave')),
      motos: g('BONDE DAS MOTOS! PULA', (e, A) => L.rasante(e, A, 'moto', { h: 18, v: 360 })),
      oleo: g('ÓLEO NA PISTA! SAIA DAS MARCAS', (e, A) => L.minas(e, A, 'c3lama')),
      corrente: g('CORRENTE NAS DUAS ALTURAS! PULE O DE BAIXO', (e, A) => L.alturas(e, A, 'chave')),
      pecas: g('CHUVA DE PEÇA! SAIA DE BAIXO', (e, A) => L.chuva(e, A, 'parafusoC3')) },
      fases: [['chave', 'dash', 'oleo', 'chave'], ['motos', 'chave', 'dash', 'oleo', 'corrente'], ['pecas', 'motos', 'chave', 'dash', 'corrente', 'oleo']] },
    trufa: { kit: 'dede', vida: 1, arena: 'centro', golpes: {
      trufas: g('TRUFAS! DESVIE DO LEQUE', (e, A) => L.leque(e, A, 'trufa')),
      bombom: g('BOMBOM EXPLOSIVO! SAIA DE ONDE ELE CAI', (e, A) => L.arco(e, A, 'bombom', 'c3fogo')),
      poca: g('POÇA DE CHOCOLATE! SAIA DAS MARCAS', (e, A) => L.minas(e, A, 'c3lama')),
      granulado: g('GRANULADO! SAIA DE BAIXO', (e, A) => L.chuva(e, A, 'granulado', { passo: 64 })),
      esteira: g('ESTEIRA DA FÁBRICA! PULA', (e, A) => L.rasante(e, A, 'barra', { h: 14 })) },
      fases: [['trufas', 'poca', 'dash'], ['bombom', 'trufas', 'poca', 'dash', 'esteira'], ['granulado', 'bombom', 'trufas', 'dash', 'esteira', 'poca']] },
    poeta: { kit: 'arthur', vida: .9, arena: 'jorgeamado', golpes: {
      versos: g('VERSO DE PÉ-QUEBRADO! DESVIE DO LEQUE', (e, A) => L.leque(e, A, 'verso')),
      rima: g('RIMA NAS DUAS ALTURAS! PULE O DE BAIXO', (e, A) => L.alturas(e, A, 'verso', { v: 270 })),
      cordel: g('CORDEL BUMERANGUE! ELE VOLTA', (e, A) => L.volta(e, A, 'verso')),
      mote: g('MOTE E GLOSA! SAIA DAS COLUNAS', (e, A) => L.lancas(e, A, 'c3versos')),
      viola: g('VIOLA NA CABEÇA! SAIA DE BAIXO', (e, A) => L.chuva(e, A, 'viola', { n: 3, passo: 120 })) },
      fases: [['versos', 'dash', 'rima'], ['cordel', 'versos', 'dash', 'mote', 'rima'], ['viola', 'mote', 'versos', 'dash', 'cordel', 'rima']] },
    navalha: { kit: 'freddy', vida: 1, arena: 'feira', golpes: {
      facas: g('FACAS DA BANCA! DESVIE DO LEQUE', (e, A) => L.leque(e, A, 'faca', { v: 250 })),
      cutelo: g('CUTELO NO TOCO! SAIA DO ALVO', (e, A) => L.pilar(e, A, 'c3cutelo', { alt: 170, r: 38 })),
      peixe: g('PEIXE NA CARA! PULE O DE BAIXO', (e, A) => L.alturas(e, A, 'peixe')),
      feira: g('A FEIRA DESABOU! SAIA DE BAIXO', (e, A) => L.chuva(e, A, 'fruta')),
      balanca: g('BALANÇA VICIADA! PULE A ONDA', (e, A) => L.anel(e, A, 'c3areia')) },
      fases: [['facas', 'dash', 'cutelo'], ['peixe', 'facas', 'dash', 'feira', 'cutelo'], ['balanca', 'facas', 'cutelo', 'dash', 'feira', 'peixe']] },
    capita: { kit: 'reeisBoss', vida: 1, arena: 'porto', golpes: {
      conteiner: g('CONTÊINER LÁ DE CIMA! SAIA DO ALVO', (e, A) => L.pilar(e, A, 'c3conteiner', { alt: 230, r: 56 })),
      rebites: g('REBITES DO CASCO! DESVIE DO LEQUE', (e, A) => L.leque(e, A, 'rebite')),
      gancho: g('GANCHO DO GUINDASTE! ELE VOLTA', (e, A) => L.volta(e, A, 'gancho')),
      cabo: g('CABO DE AÇO NAS DUAS ALTURAS! PULE O DE BAIXO', (e, A) => L.alturas(e, A, 'cabo')),
      fileira: g('FILEIRA DE CONTÊINERES! SAIA DAS COLUNAS', (e, A) => L.lancas(e, A, 'c3conteiner', { alt: 230 })) },
      fases: [['conteiner', 'rebites', 'dash', 'gancho'], ['cabo', 'conteiner', 'rebites', 'dash', 'gancho'], ['fileira', 'conteiner', 'cabo', 'dash', 'rebites', 'gancho']] },
    marreta: { kit: 'freddy', vida: 1.1, arena: 'armazem', golpes: {
      marretada: g('MARRETADA NO CHÃO! PULE A ONDA', (e, A) => L.anel(e, A, 'c3madeira')),
      sacos: g('SACO DE CACAU! SAIA DE BAIXO', (e, A) => L.chuva(e, A, 'saco', { n: 3, passo: 110 })),
      parafusos: g('PARAFUSOS! DESVIE DO LEQUE', (e, A) => L.leque(e, A, 'parafusoC3')),
      pilha: g('PILHA DE CAIXA! SAIA DO ALVO', (e, A) => L.pilar(e, A, 'c3caixas', { alt: 200, r: 48, n: 2 })),
      empilhadeira: g('EMPILHADEIRA! PULA', (e, A) => L.rasante(e, A, 'empilhadeira', { h: 20, v: 300 })) },
      fases: [['marretada', 'dash', 'parafusos'], ['sacos', 'marretada', 'dash', 'pilha', 'parafusos'], ['empilhadeira', 'pilha', 'marretada', 'dash', 'sacos', 'parafusos']] },
    faroleiro: { kit: 'nicolas', vida: .95, arena: 'farol', golpes: {
      lanternas: g('LANTERNAS DE VIDRO! DESVIE DO LEQUE', (e, A) => L.leque(e, A, 'lanterna')),
      fachos: g('FACHOS DO FAROL! SAIA DAS COLUNAS', (e, A) => L.lancas(e, A, 'c3luz')),
      gaivotas: g('GAIVOTAS NAS DUAS ALTURAS! PULE A DE BAIXO', (e, A) => L.alturas(e, A, 'gaivota', { v: 230 })),
      nevoa: g('NÉVOA DO MORRO! SAIA DAS MARCAS', (e, A) => L.minas(e, A, 'c3fumaca')),
      luz: g('O FACHO TE ACHOU! SAIA DO ALVO', (e, A) => L.pilar(e, A, 'c3luz', { alt: 300, r: 36 })) },
      fases: [['lanternas', 'fachos', 'dash'], ['luz', 'lanternas', 'fachos', 'dash', 'gaivotas'], ['nevoa', 'fachos', 'luz', 'lanternas', 'dash', 'gaivotas']] },
    playboy: { kit: 'reeisBoss', vida: .9, arena: 'mansao', golpes: {
      rolhas: g('CHAMPANHE ESTOURADO! DESVIE DO LEQUE', (e, A) => L.leque(e, A, 'rolha', { v: 260 })),
      dinheiro: g('CHUVA DE DINHEIRO! SAIA DE BAIXO', (e, A) => L.chuva(e, A, 'nota', { passo: 70 })),
      jetski: g('JET-SKI! PULA', (e, A) => L.rasante(e, A, 'jetski', { h: 18, v: 380 })),
      piscina: g('GARRAFA NA PISCINA! SAIA DE ONDE ELA CAI', (e, A) => L.arco(e, A, 'champanhe', 'c3mar')),
      onda: g('ONDA DO IATE! PULE A ONDA', (e, A) => L.anel(e, A, 'c3mar')) },
      fases: [['rolhas', 'dash', 'piscina', 'rolhas'], ['dinheiro', 'rolhas', 'dash', 'jetski', 'piscina'], ['onda', 'jetski', 'rolhas', 'dash', 'dinheiro', 'piscina']] },
    surfista: { kit: 'arthur', vida: 1, arena: 'olivenca', golpes: {
      tubo: g('TUBO PERFEITO! PULE A ONDA', (e, A) => L.anel(e, A, 'c3mar', { v: 240 })),
      prancha: g('PRANCHA BUMERANGUE! ELA VOLTA', (e, A) => L.volta(e, A, 'prancha')),
      cocos: g('COCO DO QUIOSQUE! SAIA DE BAIXO', (e, A) => L.chuva(e, A, 'coco')),
      serie: g('SÉRIE DE ONDAS! SAIA DAS COLUNAS', (e, A) => L.lancas(e, A, 'c3mar', { alt: 220 })),
      rasgada: g('RASGADA NA AREIA! PULA', (e, A) => L.rasante(e, A, 'prancha', { h: 12, v: 360 })) },
      fases: [['tubo', 'dash', 'prancha'], ['cocos', 'tubo', 'dash', 'rasgada', 'prancha'], ['serie', 'tubo', 'cocos', 'dash', 'rasgada', 'prancha']] },
    bruxa: { kit: 'dede', vida: 1.3, arena: 'lagoa', golpes: {
      feitico: g('FEITIÇO VERDE! DESVIE DO LEQUE', (e, A) => L.leque(e, A, 'feitico', { v: 190 })),
      fumaca: g('FUMAÇA DA LENDA! SAIA DAS MARCAS', (e, A) => L.minas(e, A, 'c3fumaca')),
      raiz: g('RAIZ DO FUNDO DA LAGOA! SAIA DO ALVO', (e, A) => L.pilar(e, A, 'c3raiz', { alt: 170, r: 40, n: 2 })),
      sapos: g('CHUVA DE SAPO! SAIA DE BAIXO', (e, A) => L.chuva(e, A, 'sapo')),
      lagoa: g('A LAGOA ACORDOU! PULE A ONDA', (e, A) => L.anel(e, A, 'c3fumaca')) },
      fases: [['feitico', 'fumaca', 'dash'], ['raiz', 'feitico', 'fumaca', 'dash', 'sapos'], ['lagoa', 'raiz', 'feitico', 'dash', 'sapos', 'fumaca']] },
    barqueiro: { kit: 'menezes', vida: .95, arena: 'rio', golpes: {
      remo: g('REMO BUMERANGUE! ELE VOLTA', (e, A) => L.volta(e, A, 'remo')),
      peixes: g('PEIXE PULANDO! DESVIE DO LEQUE', (e, A) => L.leque(e, A, 'peixe')),
      redemoinho: g('REDEMOINHO! SAIA DO ALVO', (e, A) => L.pilar(e, A, 'c3mar', { alt: 190, r: 46, n: 2 })),
      mare: g('MARÉ DO RIO! PULE A ONDA', (e, A) => L.anel(e, A, 'c3mar')),
      rede: g('REDE DE PESCA! SAIA DE ONDE ELA CAI', (e, A) => L.arco(e, A, 'rede', 'c3rede', { r: 64 })) },
      fases: [['remo', 'sewerDive', 'peixes'], ['mare', 'remo', 'sewerDive', 'redemoinho', 'peixes'], ['rede', 'mare', 'sewerDive', 'redemoinho', 'remo', 'peixes', 'dash']] },
    jacare: { kit: 'menezes', vida: 1, arena: 'mangue', golpes: {
      lama: g('LAMA NA CARA! DESVIE DO LEQUE', (e, A) => L.leque(e, A, 'lama')),
      bolhas: g('BOLHAS DO MANGUE! SAIA DAS MARCAS', (e, A) => L.minas(e, A, 'c3lama')),
      rabada: g('RABADA RENTE AO CHÃO! PULA', (e, A) => L.rasante(e, A, 'rabo', { h: 14, v: 300 })),
      raizes: g('RAÍZES DO MANGUE! SAIA DAS COLUNAS', (e, A) => L.lancas(e, A, 'c3raiz', { alt: 200 })),
      siris: g('CHUVA DE SIRI! SAIA DE BAIXO', (e, A) => L.chuva(e, A, 'concha')) },
      fases: [['lama', 'sewerDive', 'bolhas'], ['rabada', 'lama', 'sewerDive', 'bolhas', 'raizes'], ['siris', 'raizes', 'sewerDive', 'rabada', 'lama', 'dash']] },
    coronel: { kit: 'reeisBoss', vida: 1.1, arena: 'fazenda', golpes: {
      jagunços: g('JAGUNÇOS, ATIRAR! DESVIE DO LEQUE', (e, A) => L.leque(e, A, 'balaC3', { v: 280 })),
      cacau: g('CACAU NA CABEÇA! SAIA DE BAIXO', (e, A) => L.chuva(e, A, 'cacau')),
      esporos: g('ESPOROS DA VASSOURA! SAIA DAS MARCAS', (e, A) => L.minas(e, A, 'c3esporo')),
      bengala: g('BENGALA RENTE AO CHÃO! PULA', (e, A) => L.rasante(e, A, 'bengala', { h: 14, v: 320 })),
      cacauzilla: g('A CACAUZILLA LIGOU! PULE A ONDA', (e, A) => L.anel(e, A, 'c3cacau', { mina: 'c3esporo' })) },
      fases: [['jagunços', 'dash', 'cacau', 'jagunços'], ['esporos', 'jagunços', 'dash', 'cacau', 'bengala'], ['cacauzilla', 'esporos', 'jagunços', 'dash', 'cacau', 'bengala']] },
    praga: { kit: 'dede', vida: 1.7, arena: 'cabruca', golpes: {
      esporos: g('ESPOROS! DESVIE DO LEQUE', (e, A) => L.leque(e, A, 'esporoC3', { v: 180 })),
      raizes: g('RAÍZES! SAIA DAS COLUNAS', (e, A) => L.lancas(e, A, 'c3raiz', { alt: 210 })),
      nuvem: g('NUVEM DA PRAGA! SAIA DAS MARCAS', (e, A) => L.minas(e, A, 'c3esporo')),
      chuva: g('CHUVA ROXA! SAIA DE BAIXO', (e, A) => L.chuva(e, A, 'gotaRoxaC3', { passo: 70 })),
      casulo: g('CASULO! SAIA DE ONDE ELE CAI', (e, A) => L.arco(e, A, 'casuloC3', 'c3esporo')) },
      fases: [['esporos', 'raizes', 'dash'], ['nuvem', 'esporos', 'raizes', 'dash', 'chuva'], ['casulo', 'raizes', 'esporos', 'dash', 'chuva', 'nuvem']] },
    moreia: { kit: 'menezes', vida: 1, arena: 'vila', golpes: {
      moedas: g('COBRANÇA DE JUROS! DESVIE DO LEQUE', (e, A) => L.leque(e, A, 'moeda')),
      caderninho: g('O CADERNINHO! SAIA DE BAIXO', (e, A) => L.chuva(e, A, 'livro', { n: 3, passo: 110 })),
      enguia: g('ENGUIA RENTE AO CHÃO! PULA', (e, A) => L.rasante(e, A, 'enguia', { h: 14, v: 300 })),
      juros: g('JUROS SOBRE JUROS! SAIA DAS MARCAS', (e, A) => L.minas(e, A, 'c3moedas')),
      mare: g('MARÉ DA COBRANÇA! PULE A ONDA', (e, A) => L.anel(e, A, 'c3mar')) },
      fases: [['moedas', 'sewerDive', 'juros'], ['caderninho', 'moedas', 'sewerDive', 'enguia', 'juros'], ['mare', 'enguia', 'moedas', 'sewerDive', 'caderninho', 'juros', 'dash']] },
    contador: { kit: 'kaique', vida: 1.3, arena: 'bar', golpes: {
      notas: g('NOTA FISCAL! DESVIE DO LEQUE', (e, A) => L.leque(e, A, 'notaFiscal')),
      livros: g('LIVRO-CAIXA! SAIA DE BAIXO', (e, A) => L.chuva(e, A, 'livro', { n: 4, passo: 100 })),
      calculadora: g('CALCULADORA! SAIA DE ONDE ELA CAI', (e, A) => L.arco(e, A, 'calculadora', 'c3fogo')),
      regua: g('RÉGUA NAS DUAS ALTURAS! PULE A DE BAIXO', (e, A) => L.alturas(e, A, 'regua')),
      auditoria: g('AUDITORIA! SAIA DAS COLUNAS', (e, A) => L.lancas(e, A, 'c3luz')) },
      fases: [['notas', 'regua', 'dash'], ['livros', 'notas', 'regua', 'dash', 'calculadora'], ['auditoria', 'notas', 'calculadora', 'dash', 'livros', 'regua']] },
    vereador: { kit: 'reeisBoss', vida: 1.2, arena: 'palacio', golpes: {
      santinhos: g('SANTINHO! DESVIE DO LEQUE', (e, A) => L.leque(e, A, 'santinho')),
      discurso: g('DISCURSO NAS DUAS ALTURAS! PULE O DE BAIXO', (e, A) => L.alturas(e, A, 'microfone')),
      promessa: g('PROMESSA VAZIA! SAIA DAS MARCAS', (e, A) => L.minas(e, A, 'c3fumaca')),
      urna: g('VOTO DE CABRESTO! SAIA DE ONDE ELA CAI', (e, A) => L.arco(e, A, 'urna', 'c3fogo')),
      chuva: g('CHUVA DE SANTINHO! SAIA DE BAIXO', (e, A) => L.chuva(e, A, 'santinho', { passo: 70 })),
      faixa: g('FAIXA DE CAMPANHA! PULE A ONDA', (e, A) => L.anel(e, A, 'c3papel')) },
      fases: [['santinhos', 'discurso', 'dash'], ['promessa', 'santinhos', 'discurso', 'dash', 'urna'], ['faixa', 'chuva', 'santinhos', 'dash', 'urna', 'discurso']] },
    turbina: { kit: 'nicolas', vida: 1, arena: 'aeroporto', golpes: {
      misseis: g('MÍSSEIS! SAIA DE ONDE ELES CAEM', (e, A) => L.arco(e, A, 'missilC3', 'c3fogo', { n: 2 })),
      drones: g('DRONES NAS DUAS ALTURAS! PULE O DE BAIXO', (e, A) => L.alturas(e, A, 'drone', { v: 230 })),
      laser: g('LASER DA TORRE! SAIA DAS COLUNAS', (e, A) => L.lancas(e, A, 'c3laser')),
      rajada: g('BALA TRAÇANTE! DESVIE DO LEQUE', (e, A) => L.leque(e, A, 'balaC3', { v: 290 })),
      turbina: g('TURBINA LIGADA! PULE A ONDA', (e, A) => L.anel(e, A, 'c3vento', { v: 260 })) },
      fases: [['rajada', 'laser', 'dash'], ['misseis', 'rajada', 'laser', 'dash', 'drones'], ['turbina', 'misseis', 'laser', 'dash', 'drones', 'rajada']] },
    roleta: { kit: 'kaique', vida: 1.5, arena: 'cassino', golpes: {
      cartas: g('CARTAS MARCADAS! DESVIE DO LEQUE', (e, A) => L.leque(e, A, 'carta')),
      roleta: g('A ROLETA GIROU! SAIA DAS COLUNAS', (e, A) => L.lancas(e, A, 'c3roleta', { alt: 120 })),
      fichas: g('CHUVA DE FICHA! SAIA DE BAIXO', (e, A) => L.chuva(e, A, 'ficha', { passo: 70 })),
      dado: g('DADO VICIADO! PULA', (e, A) => L.rasante(e, A, 'dado', { h: 16, v: 300 })),
      baralho: g('O BARALHO VOLTA! ELE VOLTA', (e, A) => L.volta(e, A, 'carta')) },
      fases: [['cartas', 'roleta', 'dash'], ['fichas', 'cartas', 'roleta', 'dash', 'dado'], ['baralho', 'roleta', 'cartas', 'dash', 'fichas', 'dado']] },
    general: { kit: 'reeisBoss', vida: .9, arena: 'fabrica', golpes: {
      artilharia: g('ARTILHARIA! SAIA DAS COLUNAS', (e, A) => L.lancas(e, A, 'c3fogo', { alt: 220 })),
      granadas: g('GRANADA! SAIA DE ONDE ELA CAI', (e, A) => L.arco(e, A, 'granadaC3', 'c3fogo', { n: 3 })),
      rajada: g('RAJADA NAS DUAS ALTURAS! PULE A DE BAIXO', (e, A) => L.alturas(e, A, 'balaC3', { v: 300, passo: .2 })),
      tanque: g('TANQUE! PULA', (e, A) => L.rasante(e, A, 'tanque', { h: 22, v: 260 })),
      bombardeio: g('BOMBARDEIO NO CHÃO! PULE A ONDA', (e, A) => L.anel(e, A, 'c3fogo')) },
      fases: [['artilharia', 'rajada', 'dash'], ['granadas', 'artilharia', 'rajada', 'dash', 'tanque'], ['bombardeio', 'granadas', 'artilharia', 'dash', 'tanque', 'rajada']] },
    doutor: { kit: 'kaique', vida: 1.6, arena: 'laboratorio', golpes: {
      frascos: g('FRASCOS! SAIA DE ONDE ELES CAEM', (e, A) => L.arco(e, A, 'frascoC3', 'c3acido', { n: 3 })),
      laser: g('LASER DO JALECO! PULE O DE BAIXO', (e, A) => L.alturas(e, A, 'laserC3', { v: 320 })),
      tesla: g('BOBINA DE TESLA! SAIA DAS COLUNAS', (e, A) => L.lancas(e, A, 'c3choque')),
      parafusos: g('PARAFUSOS! DESVIE DO LEQUE', (e, A) => L.leque(e, A, 'parafusoC3')),
      choque: g('CHÃO ELETRIFICADO! PULE A ONDA', (e, A) => L.anel(e, A, 'c3choque')) },
      fases: [['parafusos', 'tesla', 'dash'], ['frascos', 'parafusos', 'tesla', 'dash', 'laser'], ['choque', 'frascos', 'tesla', 'dash', 'laser', 'parafusos']] },
    lauro: { kit: 'arthur', vida: 1.7, arena: 'iate', golpes: {
      algemas: g('ALGEMAS! DESVIE DO LEQUE', (e, A) => L.leque(e, A, 'algema')),
      tiros: g('TIRO DE SERVIÇO NAS DUAS ALTURAS! PULE O DE BAIXO', (e, A) => L.alturas(e, A, 'balaC3', { v: 320 })),
      lanterna: g('LANTERNA NA CARA! SAIA DO ALVO', (e, A) => L.pilar(e, A, 'c3luz', { alt: 300, r: 36, n: 2 })),
      distintivo: g('DISTINTIVO BUMERANGUE! ELE VOLTA', (e, A) => L.volta(e, A, 'distintivo')),
      conves: g('O IATE BALANÇOU! PULE A ONDA', (e, A) => L.anel(e, A, 'c3mar')) },
      fases: [['algemas', 'dash', 'tiros'], ['lanterna', 'algemas', 'dash', 'distintivo', 'tiros'], ['conves', 'lanterna', 'algemas', 'dash', 'distintivo', 'tiros']] },
    colosso: { kit: 'reeisBoss', vida: 1.2, corpo: 1.15, arena: 'torre', golpes: {
      punho: g('PUNHO-FOGUETE! SAIA DO ALVO', (e, A) => L.pilar(e, A, 'c3choque', { alt: 220, r: 50 })),
      misseis: g('MÍSSEIS DO PEITO! SAIA DE ONDE ELES CAEM', (e, A) => L.arco(e, A, 'missilC3', 'c3fogo', { n: 3 })),
      laser: g('LASER DO OLHO! SAIA DAS COLUNAS', (e, A) => L.lancas(e, A, 'c3laser')),
      pisao: g('PISÃO! PULE A ONDA', (e, A) => L.anel(e, A, 'c3choque', { v: 250 })),
      parafusos: g('PARAFUSOS DO MOTOR! DESVIE DO LEQUE', (e, A) => L.leque(e, A, 'parafusoC3', { v: 250 })) },
      fases: [['parafusos', 'punho', 'dash'], ['misseis', 'parafusos', 'laser', 'dash', 'punho'], ['pisao', 'misseis', 'laser', 'dash', 'punho', 'parafusos']] }
  };

  /* ======================================================================
     ENTRAR E SAIR DA LUTA (igual ao OrigensC1 / C2Luta)
     ====================================================================== */
  let nIni = 0, deus = false, skin = null, aoFim = null, entrando = false, chefe = null, X = null, c = null, forcado = null;
  function iniciar(o = {}, fimCb) {
    const k = CH[o.slug]; nIni++; if (!k || skin || !window.Game?.startSandboxBoss) return false;
    const K = LORE()[o.slug] || {};
    skin = { kit: k.kit, vida: k.vida || 1, dano: k.dano || 1, corpo: k.corpo || 1, efeito: 'ilheus', cor: K.cor || '#e8c24c', slug: o.slug,
      nome: o.nome || K.nome || o.slug, lugar: o.lugar || ARENAS[k.arena]?.placa?.[0] || K.titulo || 'Ilhéus', rotulo: 'ILHÉUS', nomeY: Math.round((K.alto || 88) * (K.escala || 1.3) * (k.corpo || 1) + 44), kinds, golpe, aviso: (kd) => k.golpes[kd]?.nome || GEN[kd]?.nome || AVISO_C1[kd] || null };
    aoFim = fimCb; chefe = null; MS = null;
    try { dispatchEvent(new CustomEvent('controls-capture', { detail: { active: false } })); } catch (e) {}
    let ok = false; entrando = true;
    try { ok = !!window.Game.startSandboxBoss(k.kit); } catch (e) { ok = false; console.warn('[ilheus-c1]', e); } finally { entrando = false; }
    if (ok) window.DayTime?.force?.(o.hora ?? 12); else { skin = null; aoFim = null; }
    return ok;
  }
  const AVISO_C1 = { dash: 'INVESTIDA! USE O DASH', sewerDive: 'MERGULHOU! OLHE ONDE O CHÃO ESTUFA' };
  addEventListener('sandbox-change', (ev) => {
    const d = ev.detail; if (!skin || !aoFim || entrando) return;
    if (!d) { const cb = aoFim; aoFim = null; skin = null; window.DayTime?.force?.(null); cb('recuou'); return; }
    if (!d.result || d.type !== skin.kit) return;
    const r = d.result, cb = aoFim; aoFim = null;
    setTimeout(() => { skin = null; window.DayTime?.force?.(null); try { window.Game.exitSandbox(); } catch (x) {} cb?.(r === 'won' ? 'venceu' : r === 'retreat' ? 'recuou' : 'perdeu'); }, r === 'won' ? 900 : 500);
  });
  /* ---------- golpes de coincidência e invocação (skill luta-padrao-c1) ----------
     Todo chefe ganha, com a própria arte: BANDO na fase 2 (capangas) e dois combos na fase 3.
     A arte e o estilo saem de um ensaio seco dos golpes do próprio chefe. */
  const MAT = {};
  function materiais(slug) { if (MAT[slug]) return MAT[slug]; const k = CH[slug], arts = [], ests = [];
    const fake = new Proxy({ arena: { bounds: [-430, 430] }, player: { x: 120, y: FLOOR }, FLOOR,
      tiro: (o) => { if (o?.variante) arts.push(o.variante); return o; }, perigo: (o) => { const h = { ...o }; ests.push(h); return h; },
      mina: () => { const h = {}; ests.push(h); return h; }, pilar: () => { const h = {}; ests.push(h); return h; }, leque: () => [], capanga: () => null, minions: () => [] }, { get: (t, n) => n in t ? t[n] : () => null });
    const sk = skin; for (const nm in k.golpes) { try { k.golpes[nm].fn({ x: 0, y: FLOOR, phase: 1, targetX: 120, hp: 1, max: 1 }, fake); } catch (x) {} } skin = sk;
    const est = ests.map((h) => h.estilo).filter(Boolean);
    return (MAT[slug] = { art: arts[0] || 'carteira', art2: arts.find((a) => a !== arts[0]) || arts[0] || 'carteira', est: est[0] || 'c3choque', est2: est.find((a) => a !== est[0]) || est[0] || 'c3choque' }); }
  const GEN = {
    bando: g('CHAMOU O BANDO! DERRUBE OS CAPANGAS', (e, A) => { const b = B(A, e), f = e.phase || 1, L2 = HORDA[skin.slug] || HORDA.vereador;
      for (let i = 0; i < 2; i++) { const [arte, tipo, arma] = L2[i % L2.length], hp = 40 + f * 8; A.capanga?.({ x: i ? b[1] - 60 : b[0] + 60, type: tipo === 'thug' ? 'thug' : 'doodle', kind: 1, arteC2: arte, weapon: arma, tier: Math.min(4, f + 1), hp, max: hp, damage: 9, speed: 80, range: 150, life: 9, dir: i ? -1 : 1, provocation: 'É O BANDO DO CHEFE!' }); }
      A.fx(e.x, e.y - 60, skin.cor, 16, 120); A.beep(200, .2, 'square', .02); return fim(e, .6); }),
    // 2 colunas nas laterais + onda: fica no meio e pula
    cerco: g('CERCO! FIQUE NO MEIO E PULE A ONDA', (e, A) => { const b = B(A, e), m = materiais(skin.slug), cx = (b[0] + b[1]) / 2;
      for (const x of [b[0] + 110, b[1] - 110]) { const h = A.pilar(x, 'word', .8, 260, 110, 16); if (h) { h.dono = DONO; h.estilo = m.est; } }
      A.perigo({ x: e.x, type: 'ring', r: 0, delay: 1.35, speed: 230 + (e.phase || 1) * 12, maxR: 850, damage: 14, dono: DONO, estilo: m.est2 });
      A.floating?.(cx, FLOOR - 150, 'FIQUE NO MEIO!', '#9cff8a'); A.tremor(5); A.beep(90, .25, 'sawtooth', .025); return fim(e, 1.2); }),
    // leque + eco no mesmo alvo 0,8 s depois
    eco: g('ECO! DESVIE DO LEQUE DUAS VEZES', (e, A) => { const m = materiais(skin.slug), p = mao(e), tx = e.targetX ?? e.x, ty = FLOOR - 30;
      for (let w = 0; w < 2; w++) { const n = 5 + w * 2, v = 240 + w * 30, base = Math.atan2(ty - p.y, tx - p.x);
        for (let i = 0; i < n; i++) { const an = base + (i - (n - 1) / 2) * .15; tiro(A, { x: p.x, y: p.y, vx: Math.cos(an) * v, vy: Math.sin(an) * v, delay: w * .8, variante: w ? m.art2 : m.art, damage: 13, life: 4 }); } }
      A.fx(p.x, p.y, skin.cor, 12, 100); A.beep(180, .1, 'square', .02); return fim(e, 1.1); }),
    // colunas em todas as faixas menos uma, marcada em verde
    faixa: g('FAIXA SEGURA! ENTRE NA FAIXA VERDE', (e, A) => { const b = B(A, e), m = materiais(skin.slug), n = 7, w = (b[1] - b[0]) / n, livre = Math.floor(Math.random() * n);
      for (let i = 0; i < n; i++) { const x = b[0] + (i + .5) * w; if (i === livre) { A.floating?.(x, FLOOR - 120, 'FAIXA SEGURA', '#7dff7a'); A.fx?.(x, FLOOR - 10, '#7dff7a', 14, 80); continue; } const h = A.pilar(x, 'word', 1.2, 300, w / 2 - 6, 17); if (h) { h.dono = DONO; h.estilo = m.est; } }
      A.beep(520, .2, 'triangle', .02); return fim(e, 1.3); }),
    // fogo cruzado das bordas, baixo (pula) e alto (fica no chão), em compasso
    cruzado: g('FOGO CRUZADO! PULE OS TIROS BAIXOS', (e, A) => { const b = B(A, e), m = materiais(skin.slug), v = 250 + (e.phase || 1) * 15;
      for (let i = 0; i < 4; i++) { const lado = i % 2, alto = i >= 2; tiro(A, { x: lado ? b[1] - 10 : b[0] + 10, y: alto ? FLOOR - 120 : FLOOR - 20, vx: (lado ? -1 : 1) * v, vy: 0, delay: .5 + Math.floor(i / 2) * .7, variante: alto ? m.art2 : m.art, damage: 14, life: 5 }); }
      A.beep(240, .15, 'sawtooth', .02); return fim(e, 1.1); }),
  };
  const LISTAS = {};
  function listas(slug) { if (LISTAS[slug]) return LISTAS[slug]; const k = CH[slug], i = Object.keys(CH).indexOf(slug), f = k.fases.map((l) => [...l]);
    if (f[1] && !MODO[slug]) f[1].push('bando');
    if (f[2]) { const [a, b] = i % 2 ? ['faixa', 'eco'] : ['cerco', 'cruzado']; f[2].splice(1, 0, a); f[2].push(b); }
    return (LISTAS[slug] = f); }
  function kinds(fase, e) { chefe = e; const k = CH[skin?.slug]; if (!k) return null; const f = listas(skin.slug); return forcado ? [forcado] : f[clamp(fase, 1, f.length) - 1]; }
  function golpe(e, A) { chefe = e; if (deus && A?.player) A.player.inv = 6; const k = CH[skin?.slug]; const gk = k?.golpes[e.kind] || GEN[e.kind]; if (!gk) return false; try { return !!gk.fn(e, A); } catch (x) { console.warn('[ilheus-c1] golpe', e.kind, x); return false; } }

  /* ======================================================================
     DESENHO
     ====================================================================== */
  const R = (x, y, w, h, col) => { if (w <= 0 || h <= 0) return; c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const INK = '#1a1420';
  const txt = (s, x, y, col, o = {}) => { const f = window.CampanhaCamadas?.kit?.pxText; if (f) return f(c, s, x, y, col, o); c.save(); c.font = `bold ${8 * (o.s || 1)}px monospace`; c.textAlign = o.align || 'center'; c.textBaseline = 'top'; c.fillStyle = col; c.fillText(s, x, y); c.restore(); };
  // o vilão: o mesmo desenho dele no capítulo 3 (gente.js), no tamanho da luta
  function desenharChefe(ctx, x, y, o = {}) {
    const K = LORE()[skin?.slug] || {}; if (!K.arte) return; const esc = (K.escala || 1.3) * (skin?.corpo || 1) * (o.scale || 1);
    const sobe = MS && MS.modo === 'guindaste' && MS.estado === 'sobe' && MS.e?.hp > 0, dy = sobe ? -230 : 0;
    if (sobe) { const c0 = c; c = ctx; R(x - 2, 0, 4, y - 230 - (K.alto || 88) * esc, '#2a2a2a'); R(x - 10, y - 236, 20, 8, '#e8b020'); R(x - 40, y - 230, 80, 10, '#c84a2a'); R(x - 40, y - 230, 80, 2, '#e86a4a'); for (let k = 0; k < 8; k++) R(x - 36 + k * 10, y - 228, 2, 7, '#8a2a1a'); c = c0; }
    try { window.Art.drawCharacter(ctx, K.arte, x, y + dy, { ...o, scale: esc, bossPhase: o.bossPhase }); } catch (e) {}
  }

  /* ---------- mapas de pixel dos tiros ('#' contorno, 1 sombra, 2 cor, 3 luz, 4 detalhe) ---------- */
  const MAPAS = {

    carteira: ['#3a2410 #7a5a3a #a8845a #e8c24c', '############ #3333333332# #3222222222# #3222444422# #3222224422# #2222222221# #1111111111# ############'],
    celular: ['#1a1a22 #3a5a8a #9ad8ff #c8c8d0', '.########. #44444444# #43333322# #43333222# #43332222# #43322222# #43222221# #42222211# #44444444# #44.##.44# #44444444# .########.'],
    chinelo: ['#1a3a6a #2c6ab8 #8ac8ff #ffffff', '..#########.. .#3333332222#. #33244442222## #22222222222## .#11111111111# ..###########.'],
    moto: ['#2a2a30 #c42a1a #ff8a6a #6a6a72', '..........##...... .........#44#..... ...#######3#...... ..#33333332##..... .#3222222222####.. #32222222222222##. #22211111111122##. .#####....######.. #44444#..#44444#.. #4#3#4#..#4#3#4#.. #44444#..#44444#.. .#####....#####...'],
    concha: ['#8a4a3a #e8a088 #fff0e0 #c86a5a', '....####.... ..##3333##.. .#3433434333# #33433433433# #23423423422# #22422422421# .#211211211#. ..#########..'],
    pinca: ['#7a1a10 #e8603a #ffb090 #3a1a10', '.####....... #3332#...... #3222#..###. #3222##3332# #222222222## #2222221###. .#22221#.... ..######....'],
    chave: ['#4a4a52 #a8a8b0 #f0f0f4 #c84a2a', '.###.......... #333#......... #3.33######### #3.3222222222# #33322222221## .###########..'],
    trufa: ['#2a1208 #6a3a1a #9a5a2a #e8c24c', '...####... .##3333##. #33322222# #32222222# #22222221# #22122121# .#211111#. ..######..'],
    bombom: ['#2a1208 #6a3a1a #9a5a2a #e8c24c', '#4#..####..#4# #44##3332##44# #444#32222#444# #44##22221##44# #4#..####..#4#'],
    granulado: ['#3a1a08 #8a4a1a #e86ab8 #5ae8f8', '.##. #34# #43# .##.'],
    verso: ['#8a8070 #f4efe0 #ffffff #3a3a3a', '############ #3333333332# #3444444422# #3222222222# #3444444222# #3222222222# #3444442222# #2222222221# ############'],
    viola: ['#5a3a1a #b07a3a #e8b878 #2a1a10', '..........####. .........#3333# ..####..#3##3# .#3332####33#. #3322244444#.. #3224#44#.... #3224#44#.... #2222444#..... .#2221##...... ..####........'],
    faca: ['#5a5a62 #c8c8d0 #ffffff #5a3a20', '#####........... #444######..... #444#33333332## #444#22222222#. #############..'],
    cutelo: ['#4a4a52 #b8b8c0 #f0f0f4 #5a3a20', '....#########. ...#333333333# ...#322222222# ####322222222# #444#22222222# ####222222221# ...#111111111# ...##########.'],
    peixe: ['#2a4a5a #6a9ab0 #c8e8f0 #e8c24c', '.....######..... ...##33333322#.#. ..#33433332222### .#33333322222#2#. #22222222221###.. .#1111111111#.#.. ..##########.....'],
    ancora: ['#2a2a30 #5a5a62 #a8a8b0 #c84a2a', '...####... ...#33#... .########. ...#32#... ...#32#... ...#32#... ...#32#... #..#32#..# ##.#32#.## .#3#22#2#. ..#32221#. ...####...'],
    saco: ['#5a4a2a #b09a6a #e0d0a0 #6a3a1a', '...####... ..#4444#.. ..#3333#.. .#333222#. #33222222# #32224222# #32244422# #32224222# #22222221# .########.'],
    empilhadeira: ['#2a2a30 #e8b030 #fff0a0 #5a5a62', '#4......####........ #4.....#3332#....... #4.....#3..2#....... #4######3..2#####... #4#333333322222222#. #4#322222222222222#. ##################.. .#444#........#444#. .#4#4#........#4#4#. ..###..........###..'],
    lanterna: ['#5a4a10 #e8c24c #fff8d0 #3a3a3a', '..####.. ..#44#.. .######. #433334# #432234# #432234# #433334# .######. ..#44#..'],
    gaivota: ['#4a4a52 #e8e8f0 #ffffff #e8a030', '##.......## .#3#...#3#. ..#3#.#3#.. ...#222#4.. ....###....'],
    rolha: ['#6a4a2a #b08a5a #e0c090 #3a2a1a', '.####. #3332# #3222# #3222# #2221# .####.'],
    champanhe: ['#1a3a1a #2a6a2a #6aa86a #e8c24c', '...##... ..#44#.. ..#44#.. ..#33#.. .#3322#. #332222# #322222# #344442# #322222# #322222# #222221# .######.'],
    jetski: ['#2a2a30 #e8e8f0 #ffffff #c42a2a', '.........###...... ........#33#...... ..######33######.. .#33333333333333#. #3444444444444442# #2222222222222221# .################.'],
    nota: ['#2a5a2a #6aa86a #a8e0a8 #2a3a2a', '############## #3333333333332# #3244222224422# #3222244442222# #3244222224422# #2222222222221# ##############'],
    prancha: ['#3a1a5a #5a2a8a #a87ae8 #ffffff', '..##################.. .#333333333333333333#. #32222224444422222222# #22222222222222222221# .#111111111111111111#. ..##################..'],
    coco: ['#2a1a10 #7a5a2a #a8844a #4a8a2a', '...#44#... ..#4444#.. .########. #33322222# #32222222# #22222212# #22122221# .#211111#. ..######..'],
    feitico: ['#1a4a2a #3c8a5a #9ae8b0 #ffffff', '...#.#... ..#3#3#.. .#34443#. #3444443# .#34443#. #3444443# .#32223#. ..#2#2#.. ...#.#...'],
    fantasma: ['#3a5a4a #8ab8a0 #d8f0e0 #1a2a20', '...######... .##333333##. #3333333332# #3344334432# #3344334432# #3333333322# #3333443322# #3222222222# #2222222221# #2#22#22#21# ##.##.##.###'],
    sapo: ['#1a4a1a #3a8a3a #8ae88a #ffffff', '.##....##. #44#..#44# #34####43# #33333332# #32222222# #22222221# .#2#..#2#.'],
    remo: ['#5a3a20 #8a6a3a #c8a070 #3a2410', '.................#### ################3332# #33333333333333332222# ################2221# .................####'],
    rede: ['#3a3a2a #8a8a6a #d8d8b0 #c84a2a', '#.#.#.#.#.#.#. .#.#.#.#.#.#.# #.#.#.#.#.#.#. .#.#.#.#.#.#.# #.#.#.#.#.#.#. .#.#.#.#.#.#.# #4#4#4#4#4#4#4'],
    lama: ['#2a1608 #5a3418 #8a5a30 #3a2410', '..####.. .#3332#. #333222# #322222# #222221# .#2211#. ..####..'],
    rabo: ['#2a3a1a #5a6a4a #8a9a6a #c8c890', '......##########.. ....##333333333332# ..##4242422222222# ##222222222222221# .#####11111111###.'],
    bengala: ['#3a2410 #6a4a2a #a87a4a #e8c24c', '.###...................... #333#..................... #3.3##################### #3.3333333333333333333334# ##.#####################.'],
    cacau: ['#5a3a08 #c88a20 #f0c050 #3a6a20', '....#4#.... ...#44#.... ..#3332#... .#332222#.. #33222222#. #32222222#. #32222222#. #22222221#. .#222211#.. ..#2211#... ...####....'],
    moeda: ['#8a6010 #e8c24c #fff4a0 #a8801a', '..####.. .#3332#. #334422# #324422# #324422# #224421# .#2211#. ..####..'],
    livro: ['#2a2a3a #4a5a8a #8a9ad8 #f4efe0', '############ #3444444442# #3222222222# #3222442222# #3222222222# #3222222222# #2111111111# ############'],
    enguia: ['#1a3a2a #3a7a5a #8ae8b0 #ffe24a', '......########.. ....##33333333#. ..##222242222224# ##222222222222#.. .#11111111111#... ..###########....'],
    calculadora: ['#2a2a30 #5a5a62 #9ad8ff #e8e8f0', '########## #33333332# #3444444# #3######2# #3#4#4#42# #3######2# #3#4#4#42# #3######2# #2222222## ##########'],
    regua: ['#6a5a2a #e8c878 #fff0c0 #3a2a1a', '###################### #34343434343434343432# #22222222222222222221# ######################'],
    santinho: ['#3a3a5a #f0ece0 #ffffff #2a3a6a', '########## #33333332# #34444442# #34333342# #34444442# #32222222# #34444422# #22222221# ##########'],
    microfone: ['#2a2a2a #6a6a72 #c8c8d0 #c42a1a', '.####. #3332# #3232# #3332# .####. ..##.. ..#4.. ..#4.. ..#4..'],
    urna: ['#3a3a42 #e8e8f0 #ffffff #2a3a6a', '..######.. ..#4444#.. ########## #33333332# #34444422# #34222422# #34444422# #22222221# ##########'],
    faixaPolitica: ['#2a3a6a #f0ece0 #ffffff #c42a2a', '############################ #3333333333333333333333332# #3444444443333444444443332# #2222222222222222222222221# ############################'],
    drone: ['#2a2a30 #5a5a62 #a8a8b0 #ff3a3a', '###..........### #33#........#33# .##############. ..#3333333333#.. ..#2224442222#.. ...#22222221#... ....########....'],
    aviaozinho: ['#4a4a52 #e8e8f0 #ffffff #c42a2a', '#4#................. #44#................ #4444############.. ##33333333333333##. #3222222244222222## .#####444#######... .....#44#.......... .....###...........'],
    carta: ['#6a6a6a #f4f4f4 #ffffff #c42a1a', '########## #33333332# #34333332# #33333332# #33334332# #33344432# #33334332# #33333342# #22222221# ##########'],
    ficha: ['#5a0a10 #c42a2a #ff8a8a #ffffff', '..######.. .#434343#. #34222224# #42244222# #32422422# #42244222# #34222224# .#434343#. ..######..'],
    dado: ['#8a8a92 #f0f0f4 #ffffff #c42a2a', '########## #33333332# #34333342# #33333332# #33343332# #33333332# #34333342# #22222221# ##########'],
    tanque: ['#2a3a1a #5a6a3a #8a9a5a #2a2a2a', '........######............. .......#3333332############# ....######22222############ ..#3333333333333333#....... .#322222222222222222#...... #3222222222222222222#...... #44444444444444444444#..... #4#4#4#4#4#4#4#4#4#4#..... .####################......'],
    frasco: ['#1a4a2a #5ae86a #c8ffc8 #8a8a92', '..####.. ..#44#.. ..#44#.. .#3222#. #332222# #322222# #222222# #222221# .######.'],
    teia: ['#8a8a92 #e8e8f2 #ffffff #5ac8ff', '#....#....# .#...#...#. ..#..#..#.. ...#.#.#... ####3#3#### ...#.#.#... ..#..#..#.. .#...#...#. #....#....#'],
    algema: ['#4a4a52 #a8a8b0 #f0f0f4 #6a6a72', '.####...####. #3333#.#3333# #3..3#4#3..3# #3..3###3..3# #2..2#.#2..2# #2222#.#2222# .####...####.'],
    distintivo: ['#6a4a10 #e8b830 #fff4a0 #2a3a6a', '....##.... ...#33#... ##.#32#.## #33#22#32# .#334422#. .#244442#. #32244222# ##.#22#.## ...#21#... ....##....'],
    parafusoC3: ['#4a4a52 #8a8a92 #d8d8e0 #ffffff', '.######. #332233# #322223# .#3223#. ..#22#.. ..#21#.. ..#21#.. ..#11#.. ...##...'],
    rebite: ['#5a2a10 #a85a2a #e8904a #ffd0a0', '.####. #3342# #3222# #2221# .####.'],
    barra: ['#3a1a08 #6a3a18 #9a5a2a #e8e2d2', '############ #3323323321# #2212212211# #2212212211# #4444444444# ############'],
    fruta: ['#8a1a10 #e8402a #ff8a6a #3a8a2a', '...##... ..#44#.. .######. #332222# #322222# #222221# .#2211#. ..####..'],
    gancho: ['#3a3a42 #8a8a92 #d8d8e0 #e8c24c', '..##.... .#33#... .#2#.... .#2#.... .#2#..#. .#22##2# ..#2222# ...####.'],
    balaC3: ['#6a4a08 #c8a020 #fff0a0 #3a3a42', '.####### #3322224# #2222114# .#######'],
    esporoC3: ['#3a1a4a #8a3ab8 #c070ff #f0d0ff', '.#.##.#. #.#33#.# .#3442#. #344222# #322221# .#2211#. #.#11#.# .#.##.#.'],
    gotaRoxaC3: ['#3a1a4a #8a3ab8 #c070ff #f0d0ff', '..##.. .#43#. .#32#. #3222# #2221# .####.'],
    casuloC3: ['#2a1a2a #6a3a5a #a86a8a #c070ff', '..####.. .#3322#. #322221# #244421# #322221# #322211# .#2211#. ..####..'],
    notaFiscal: ['#6a6a6a #c8c8c8 #ffffff #c84a2a', '########## #33333333# #34433443# #33333333# #32222222# #33333333# #32222223# #33334443# #3.3.3.3.# .#.#.#.#.'],
    missilC3: ['#3a3a42 #8a8a92 #e8e8f0 #c84a2a', '..##.. .#44#. .#44#. .#33#. .#32#. .#32#. .#32#. #432234# #44##44# .#..#.'],
    granadaC3: ['#2a3a1a #4a6a2a #7a9a4a #c8c8d0', '..#44#.. ..####.. .#3322#. #332222# #322221# #322221# .#2211#. ..####..'],
    frascoC3: ['#1a4a2a #5ae86a #c8ffc8 #8a8a92', '..####.. ..#44#.. ..#44#.. .#3222#. #332222# #322222# #222222# #222221# .######.']
  };
  const cache = new Map();
  function img(k) { if (cache.has(k)) return cache.get(k); const m = MAPAS[k]; if (!m) return null; const [pal, mapa] = m, linhas = mapa.split(' '), cores = [INK, ...pal.split(' ')];
    const cv = document.createElement('canvas'); cv.width = Math.max(...linhas.map((l) => l.length)); cv.height = linhas.length; const gx = cv.getContext('2d');
    linhas.forEach((l, yy) => { for (let xx = 0; xx < l.length; xx++) if (l[xx] !== '.') { gx.fillStyle = cores[l[xx] === '#' ? 0 : +l[xx]]; gx.fillRect(xx, yy, 1, 1); } }); cache.set(k, cv); return cv; }
  // tamanho na tela de cada tiro (o raio de acerto do enemyBullet é o do capítulo 1)
  const TAM = { moto: 2, jetski: 2, empilhadeira: 2, tanque: 2, rabo: 2, enguia: 2, prancha: 2, bengala: 2, regua: 2, saco: 2.2, viola: 2, rede: 2.4, remo: 1.6, cabo: 1.6, missilC3: 2, granadaC3: 2 };
  function desenharTiro(s, t) {
    const v = s.variante; if (!c) return;
    if (v === 'bolha') { const r = 10; c.save(); c.globalAlpha = .3; for (let yy = -r; yy < r; yy += 2) { const w = Math.sqrt(r * r - (yy + 1) * (yy + 1)); R(s.x - w, s.y + yy, w * 2, 2, '#a0dcff'); } c.restore(); for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; R(s.x + Math.cos(a) * r - 1, s.y + Math.sin(a) * r - 1, 2, 2, '#e8f8ff'); } R(s.x - 5, s.y - 6, 4, 2, '#ffffff'); return; }
    if (v === 'cabo') { const d = Math.sign(s.vx) || 1; for (let i = 0; i < 9; i++) R(s.x - d * i * 7 - 4, s.y - 2 + (i % 2), 8, 4, i % 2 ? '#8a8a92' : '#c8c8d0'); R(s.x - 5, s.y - 4, 10, 8, '#e8e8f0'); return; }
    if (v === 'laserC3') { const d = Math.sign(s.vx) || 1; c.save(); c.globalCompositeOperation = 'lighter'; R(s.x - d * 40 - 20, s.y - 5, 40, 10, 'rgba(255,60,40,.35)'); c.restore(); R(s.x - d * 36 - 18, s.y - 2, 36, 4, '#ff3a2a'); R(s.x - d * 36 - 18, s.y - 1, 36, 2, '#ffffff'); return; }
    const im = img(v); if (!im) { R(s.x - 5, s.y - 5, 10, 10, INK); R(s.x - 4, s.y - 4, 8, 8, skin?.cor || '#e8433a'); return; }
    const k = TAM[v] || 1.5, w = im.width * k, h = im.height * k, gira = ['chave', 'carteira', 'chinelo', 'faca', 'carta', 'algema', 'remo', 'distintivo', 'parafusoC3', 'rolha', 'dado', 'livro', 'calculadora'].includes(v);
    const d = Math.sign(s.vx || 1); c.save(); c.imageSmoothingEnabled = false; c.translate(Math.round(s.x), Math.round(s.y));
    if (gira) c.rotate(((Q(t, 12) + (s.semente ??= (Math.random() * 4) | 0)) % 4) * Math.PI / 2 * d);
    else if (v === 'missilC3' || v === 'granadaC3') c.rotate(Math.round(Math.atan2(s.vy, s.vx) / (Math.PI / 4)) * Math.PI / 4 + (v === 'missilC3' ? Math.PI / 2 : 0));
    else c.scale(-d, 1);
    c.drawImage(im, -Math.round(w / 2), -Math.round(h / 2), Math.round(w), Math.round(h)); c.restore();
    if (v === 'missilC3') for (let i = 1; i < 4; i++) R(s.x - Math.sign(s.vx) * i * 7 - 3, s.y - Math.sign(s.vy) * i * 5 - 3, 6, 6, i === 1 ? '#ffe070' : i === 2 ? '#ff8a3a' : 'rgba(120,110,100,.6)');
  }

  /* ---------- chão: minas (área), colunas e ondas, nos estilos de Ilhéus ---------- */
  const PAL = {
    c3mar: ['#1a4a7a', '#2a7ab8', '#5ab8e8', '#e8f8ff'], c3areia: ['#8a6a3a', '#c8a060', '#e8c88a', '#fff0c0'], c3lama: ['#2a1608', '#5a3418', '#8a5a30', '#b08050'],
    c3fumaca: ['#3a5a4a', '#5a8a6a', '#8ab8a0', '#d8f0e0'], c3luz: ['#8a7a20', '#e8d84a', '#fff4a0', '#ffffff'], c3fogo: ['#8a1a10', '#e8502a', '#ffa03a', '#ffe070'],
    c3raiz: ['#2a1a0a', '#5a3a1a', '#8a6a3a', '#8ac86a'], c3esporo: ['#3a1a4a', '#8a3ab8', '#c070ff', '#f0d0ff'], c3moedas: ['#6a4a08', '#a8801a', '#e8c24c', '#fff4a0'],
    c3choque: ['#1a3a6a', '#3a8ae8', '#7ad8ff', '#ffffff'], c3laser: ['#6a0a08', '#e82a1a', '#ff7a5a', '#ffffff'], c3conteiner: ['#5a1a10', '#c4502a', '#ff9070', '#e8e2d2'],
    c3caixas: ['#4a2a10', '#8a5a2a', '#c89050', '#e8c890'], c3madeira: ['#3a2410', '#6a4a2a', '#a87a4a', '#d8b080'], c3cutelo: ['#3a3a42', '#8a8a92', '#c8c8d0', '#ffffff'],
    c3versos: ['#6a5a3a', '#c8a878', '#f4efe0', '#ffffff'], c3rede: ['#3a3a2a', '#8a8a6a', '#d8d8b0', '#c84a2a'], c3cacau: ['#5a3a08', '#c88a20', '#f0c050', '#3a6a20'],
    c3roleta: ['#1a1a1a', '#c42a2a', '#e8c24c', '#ffffff'], c3vento: ['#6a8aa8', '#a8d0e8', '#e8f8ff', '#ffffff'], c3acido: ['#1a4a1a', '#3aa83a', '#7aff8a', '#d8ffd8'],
    c3papel: ['#2a3a6a', '#4a6ab8', '#f0ece0', '#ffffff']
  };
  const ESTILOS = Object.keys(PAL);
  // área no chão (mina): o desenho sobe de dentro da marca até a altura da área
  function chaoEstilo(est) { return (h, chao, t, alt) => { if (!X) return; c = X; const P = PAL[est], x0 = h.x - h.r, w = h.r * 2, f = Q(t, 14);
    if (est === 'c3mar' || est === 'c3fumaca' || est === 'c3esporo' || est === 'c3acido') { const n = 8; for (let i = 0; i < n; i++) { const hh = alt * (.55 + .45 * hsh(i + f * .3 + h.x)), xx = x0 + i * w / n; R(xx, chao - hh, w / n + 1, hh, P[1 + (i % 2)]); R(xx, chao - hh, w / n + 1, 3, P[3]); }
      for (let i = 0; i < 8; i++) R(x0 + hsh(i * 3 + f) * w, chao - hsh(i + f) * alt, 4, 4, P[3]); return; }
    if (est === 'c3areia' || est === 'c3lama' || est === 'c3madeira' || est === 'c3caixas' || est === 'c3cacau') { R(x0 + 6, chao - 8, w - 12, 8, P[0]); R(x0 + 12, chao - 12, w - 24, 5, P[1]);
      for (let i = 0; i < 14; i++) { const a = hsh(i + f * .2 + h.x), yy = chao - 8 - a * alt, xx = h.x + (hsh(i * 3 + f) - .5) * w * (.3 + a * .7); R(xx - 4, yy - 4, 8, 8, P[1 + (i % 3)]); R(xx - 2, yy - 3, 3, 2, P[3]); } return; }
    if (est === 'c3fogo') { for (let i = 0; i < 9; i++) { const xx = x0 + 6 + i * (w - 12) / 8, hh = alt * (.4 + .6 * hsh(i + f * .37)); R(xx - 7, chao - hh, 14, hh, P[0]); R(xx - 5, chao - hh * .75, 10, hh * .75, P[1]); R(xx - 3, chao - hh * .45, 6, hh * .45, P[3]); } return; }
    if (est === 'c3moedas' || est === 'c3roleta') { R(x0 + 4, chao - 6, w - 8, 6, P[0]); for (let i = 0; i < 10; i++) { const ph = (t * 1.5 + i * .23) % 1; R(x0 + hsh(i + h.x) * (w - 8), chao - 6 - Math.sin(ph * Math.PI) * alt * .8, 8, 8, ph > .5 ? P[2] : P[1]); } return; }
    if (est === 'c3choque' || est === 'c3laser' || est === 'c3luz') { c.save(); c.globalCompositeOperation = 'lighter'; R(x0, chao - alt, w, alt, P[1] + '30'); c.restore(); for (let k = 0; k < 3; k++) { let px = x0, py = chao - 4; for (let s = 1; s <= 8; s++) { const nx = x0 + w * s / 8, ny = chao - 4 - hsh(k * 17 + s + f) * alt; for (let j = 0; j <= 4; j++) R(px + (nx - px) * j / 4 - 1, py + (ny - py) * j / 4 - 1, 3, 3, k ? P[2] : P[3]); px = nx; py = ny; } } return; }
    // padrão: lascas que sobem
    for (let i = 0; i < 12; i++) { const a = hsh(i + f * .2 + h.x), yy = chao - 6 - a * alt, xx = h.x + (hsh(i * 3 + f) - .5) * w; R(xx - 3, yy - 3, 6, 6, P[1 + (i % 3)]); } }; }
  // coluna (pilar): ocupa [x0, x0+w] x [topo, chao]
  function pilarEstilo(est) { return (h, b, t, idade) => { if (!X) return; c = X; const P = PAL[est], f = Q(t, 14), sobe = clamp(idade / .1, 0, 1), topo = b.chao - b.alt * sobe, cx = b.x0 + b.w / 2;
    if (est === 'c3conteiner' || est === 'c3caixas' || est === 'c3cutelo') { // cai de cima e bate no chão
      const k = clamp(idade / .12, 0, 1), hh = est === 'c3cutelo' ? 60 : Math.min(b.alt, 90), y = b.topo + (b.chao - hh - b.topo) * k;
      if (est !== 'c3cutelo') R(cx - 2, 0, 4, y, '#3a3a42');
      R(b.x0 - 2, y - 2, b.w + 4, hh + 4, INK); R(b.x0, y, b.w, hh, P[1]); R(b.x0, y, b.w, 4, P[2]); for (let x = b.x0 + 6; x < b.x0 + b.w - 4; x += 10) R(x, y + 6, 3, hh - 12, P[0]);
      if (est === 'c3conteiner') { R(b.x0 + 8, y + hh / 2 - 6, b.w - 16, 12, P[3]); txt('FIRMA', cx, y + hh / 2 - 4, '#5a1a10'); }
      if (est === 'c3cutelo') { R(b.x0, y + hh - 6, b.w, 6, P[3]); R(cx - 4, y - 30, 8, 30, '#5a3a20'); }
      if (k >= 1) for (let i = 0; i < 8; i++) R(b.x0 - 10 + hsh(i + f) * (b.w + 20), b.chao - 6 - hsh(i * 5 + f) * 18, 4, 4, P[2]);
      return; }
    if (est === 'c3luz' || est === 'c3laser' || est === 'c3choque') { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) R(b.x0 + i * 5, topo, b.w - i * 10, b.chao - topo, P[1] + '28'); c.restore();
      R(cx - 4, topo, 8, b.chao - topo, P[2]); R(cx - 1, topo, 2, b.chao - topo, P[3]); for (let i = 0; i < 8; i++) R(b.x0 + hsh(i + f) * b.w, topo + hsh(i * 3 + f) * (b.chao - topo), 3, 3, P[3]);
      if (est === 'c3luz') { R(cx - 16, topo - 10, 32, 10, '#3a3a42'); R(cx - 12, topo - 4, 24, 4, P[3]); } return; }
    if (est === 'c3raiz') { for (let i = 0; i < 4; i++) { const xx = b.x0 + 6 + i * (b.w - 12) / 3, hh = (b.chao - topo) * (.7 + .3 * hsh(i + h.x)); for (let k = 0; k < hh; k += 4) { const ww = Math.max(3, 10 - k / hh * 8); R(xx - ww / 2 + Math.sin(k * .15 + i) * 3, b.chao - k - 4, ww, 4, k > hh - 8 ? P[3] : P[1 + (k / 4) % 2]); } } return; }
    // jato (água, fumaça, fogo, esporo, moedas, versos...)
    for (let i = 0; i < 7; i++) { const xx = b.x0 + i * b.w / 7, hh = (b.chao - topo) * (.8 + .2 * hsh(i + f * .3)); R(xx, b.chao - hh, b.w / 7 + 1, hh, P[1 + (i % 2)]); R(xx, b.chao - hh, b.w / 7 + 1, 3, P[3]); }
    for (let i = 0; i < 10; i++) R(b.x0 + hsh(i * 3 + f) * b.w - 2, topo + hsh(i + f) * (b.chao - topo), 4, 4, P[3]);
    if (est === 'c3versos') { const pal = ['QUE', 'RIMA', 'MAR', 'DOR', 'SOL']; for (let i = 0; i < 4; i++) txt(pal[(i + f) % 5], cx, topo + 10 + ((t * 80 + i * 40) % Math.max(20, b.chao - topo - 20)), INK); } }; }
  // crista de onda correndo no chão: [cx-13, cx+13] x [chao-58, chao]
  function cristaEstilo(est) { return (h, cx, dir, chao, t) => { if (!X) return; c = X; const P = PAL[est], f = Q(t, 14);
    for (let i = 0; i < 7; i++) { const hh = 58 * (1 - Math.abs(i - 4) / 5) * (.9 + .1 * ((f + i) % 2)), xx = cx - 14 + i * 4; R(xx, chao - hh, 4, hh, P[1 + (i % 2)]); R(xx, chao - hh, 4, 3, P[3]); }
    for (let i = 0; i < 5; i++) { const ph = (t * 3 + i * .2) % 1; R(cx - dir * (4 + ph * 30) - 2, chao - 30 - Math.sin(ph * Math.PI) * 20, 4, 4, P[i % 2 ? 2 : 3]); } }; }
  let registrado = false;
  function registrar() {
    if (registrado) return; const G = window.Golpes, GC = window.GolpesChefes, I = window.Impactos; if (!G || !GC) return; registrado = true;
    for (const est of ESTILOS) { if (G.CHAO_ESTILO && !G.CHAO_ESTILO[est]) G.CHAO_ESTILO[est] = chaoEstilo(est); if (G.CRISTA && !G.CRISTA[est]) G.CRISTA[est] = cristaEstilo(est);
      if (GC.PILAR && !GC.PILAR[est]) GC.PILAR[est] = pilarEstilo(est); if (GC.COR_AVISO) GC.COR_AVISO[est] = PAL[est][2]; }
    // o GolpesChefes.tiro já transladou o ctx para (s.x, s.y): desfaz (antes o tiro saía desenhado no dobro da posição, fora da tela)
    if (GC.TIROS && !GC.TIROS[DONO]) GC.TIROS[DONO] = { enemyBullet: (s, t) => { if (!X) return; c = X; c.save(); c.translate(-Math.round(s.x), -Math.round(s.y)); try { desenharTiro(s, t); } finally { c.restore(); } } };
    if (I?.TEMAS && !I.TEMAS.ilheus) I.TEMAS.ilheus = { cor: '#e8c24c', clara: '#fff6c0', escura: '#3a2a0a', pecas: ['faisca', 'pedra', 'faisca'] };
  }

  /* ======================================================================
     AS ARENAS (uma por chefe): céu, fundo em camadas com paralaxe, público ou vida do lugar,
     chão, plataformas (as mesmas posições do kit da C1, em world.js) e a frente.
     A cada fase da luta o lugar escurece e se estraga um pouco mais.
     ====================================================================== */
  let CAM = 0, HOME = 0, T = 0, FZ = 1;
  const OFF = (k) => -(CAM - (HOME - W / 2)) * k;
  const wrap = (x, p) => ((x % p) + p) % p;
  const A_ = (a, fn) => { c.globalAlpha = a; fn(); c.globalAlpha = 1; };
  function faixas(cores, y0, y1) { const n = cores.length, h = (y1 - y0) / n; cores.forEach((col, i) => R(0, Math.floor(y0 + i * h), W, Math.ceil(h) + 1, col)); }
  function disco(x, y, r, col) { for (let yy = -r; yy < r; yy += 2) { const w = Math.round(Math.sqrt(Math.max(0, r * r - (yy + 1) * (yy + 1)))); R(x - w, y + yy, w * 2, 2, col); } }
  function sol(x, y, r, col, halo) { A_(.12, () => disco(x, y, r * 2.2, halo)); A_(.22, () => disco(x, y, r * 1.5, halo)); disco(x, y, r, col); }
  function lua(x, y, r) { A_(.1, () => disco(x, y, r * 2.4, '#e8f0ff')); disco(x, y, r, '#f4f0dc'); disco(x + r * .35, y - r * .2, r * .25, '#d8d4c0'); disco(x - r * .3, y + r * .35, r * .18, '#d8d4c0'); }
  function nuvens(k, y, col, n, vel = 6, luz) { for (let i = 0; i < n; i++) { const x = Math.round(wrap(OFF(k) + i * 260 + hsh(i) * 120 + T * vel, W + 320) - 160), yy = y + Math.round(hsh(i * 3) * 40), w = 70 + hsh(i * 5) * 80;
    R(x, yy, w, 12, col); R(x + 14, yy - 10, w * .55, 12, col); R(x + w * .35, yy - 18, w * .35, 10, col); R(x - 12, yy + 6, w + 24, 8, col); if (luz) R(x + 14, yy - 10, w * .55, 3, luz); } }
  function estrelas(n, y1 = 240) { for (let i = 0; i < n; i++) { const pis = Q(T + hsh(i) * 9, 3) % 7 === 0; R(Math.round(wrap(hsh(i) * W * 1.3 + OFF(.05), W)), Math.round(hsh(i * 7) * y1), pis ? 3 : 2, pis ? 3 : 2, pis ? '#ffffff' : '#c8d0f0'); } }
  function mar(y0, y1, cores, espuma = '#e8f8ff') { faixas(cores, y0, y1); for (let i = 0; i < 40; i++) { const yy = y0 + 4 + Math.round(hsh(i * 3) * (y1 - y0 - 8)), x = Math.round(wrap(hsh(i) * W * 1.5 + OFF(.25 + (yy - y0) / (y1 - y0) * .3) + Math.sin(T * 1.2 + i) * 8, W + 60) - 30); R(x, yy, 10 + (i % 4) * 6, 2, espuma); } }
  function predios(k, base, seed, cores, jan, n = 14, alt = 120, larg = 70) { for (let i = 0; i < n; i++) { const w = larg * (.6 + hsh(seed + i) * .8), h = alt * (.4 + hsh(seed + i * 3) * .9), x = Math.round(wrap(OFF(k) + i * larg * 1.05 + hsh(seed + i * 7) * 20, n * larg * 1.05) - larg), col = cores[i % cores.length];
    R(x, base - h, w, h, col); R(x, base - h, w, 3, cores[(i + 1) % cores.length]); if (hsh(seed + i * 11) > .6) R(x + w * .3, base - h - 14, 4, 14, col);
    if (jan) for (let yy = base - h + 10; yy < base - 10; yy += 14) for (let xx = x + 6; xx < x + w - 8; xx += 12) { const acesa = hsh(xx * 3.1 + yy + seed) > (FZ >= 3 ? .65 : .45); if (acesa) R(xx, yy, 6, 7, jan); else R(xx, yy, 6, 7, 'rgba(0,0,0,.25)'); } } }
  function morros(k, base, col, amp, seed, topo) { for (let x = 0; x < W; x += 8) { const wx = x - OFF(k), h = amp * (.5 + .3 * Math.sin(wx * .006 + seed) + .2 * Math.sin(wx * .017 + seed * 3)); R(x, base - h, 8, h + 2, col); if (topo) R(x, base - h, 8, 3, topo); } }
  function palmeira(x, y, h, cor = '#3a7a3a', tronco = '#7a5a3a') { x = Math.round(x); for (let i = 0; i < h; i += 6) R(x + Math.round(Math.sin(i * .03) * 6) - 4, y - i - 6, 8, 6, i % 12 ? tronco : '#5a3a20'); const tx = x + Math.round(Math.sin(h * .03) * 6), ty = y - h, b = Math.round(Math.sin(T * 1.5 + x) * 2);
    for (let f = 0; f < 6; f++) { const ang = -Math.PI + f * Math.PI / 5; for (let s = 0; s < 8; s++) { const px = tx + Math.cos(ang) * s * 7, py = ty + Math.sin(ang) * s * 4 + s * s * .7 + b; R(px - 4, py - 2, 8, 4, s % 2 ? cor : '#2a5a2a'); } } R(tx - 6, ty - 2, 12, 8, '#5a3a20'); R(tx - 4, ty + 4, 6, 6, '#8a6a2a'); }
  function arvore(x, y, h, cor, escura, tronco = '#4a2e18') { x = Math.round(x); R(x - 5, y - h * .5, 10, h * .5, tronco); for (let i = 0; i < 4; i++) { const w = h * (.9 - i * .18), yy = y - h * .45 - i * h * .16; R(x - w / 2, yy - h * .18, w, h * .2, i % 2 ? cor : escura); } }
  function publico(y, k, cores, agita, n = 40, pele = ['#f0c8a0', '#c68a5e', '#8a5a3a', '#5a3a22']) { for (let i = 0; i < n; i++) { const x = Math.round(wrap(OFF(k) + i * 34 + hsh(i) * 14, W + 60) - 30), b = agita ? Math.round(Math.sin(T * 8 + i) * 2) : Math.round(Math.sin(T * 2 + i) * 1), yy = y + (i % 2) * 6;
    R(x - 7, yy - 4 + b, 14, 18, cores[i % cores.length]); R(x - 5, yy - 15 + b, 10, 11, pele[i % pele.length]); R(x - 6, yy - 17 + b, 12, 4, '#1a1410'); if (agita && i % 3 === 0) { R(x - 11, yy - 22 + b, 4, 12, pele[i % pele.length]); R(x + 7, yy - 22 - b, 4, 12, pele[i % pele.length]); } } }
  function poste(x, y, h, luz = '#fff0a0') { x = Math.round(x); R(x - 2, y - h, 4, h, '#2a2a30'); R(x - 2, y - h, 22, 4, '#2a2a30'); R(x + 14, y - h + 4, 10, 5, '#3a3a42'); const on = FZ < 3 || Q(T, 7) % 5 > 0; R(x + 15, y - h + 8, 8, 3, on ? luz : '#5a5a4a'); if (on) A_(.1, () => { for (let i = 0; i < 6; i++) R(x + 19 - i * 6, y - h + 12 + i * 20, 12 + i * 12, 20, luz); }); }
  function placa(x, y, s, fundo, cor = '#ffffff') { const w = s.length * 8 + 16; R(x - w / 2 - 2, y - 2, w + 4, 18, INK); R(x - w / 2, y, w, 14, fundo); R(x - w / 2, y, w, 2, 'rgba(255,255,255,.3)'); txt(s, x, y + 3, cor); }
  function bandeirolas(y, k, cores, n = 40) { for (let i = 0; i < n; i++) { const x = Math.round(wrap(OFF(k) + i * 26, W + 52) - 26), yy = y + Math.round(Math.sin(i * .9) * 3 + Math.sin(T * 2 + i)); for (let s = 0; s < 6; s++) R(x + s, yy + s, 12 - s * 2, 1, cores[i % cores.length]); } R(0, y - 1, W, 1, INK); }
  function chuva(n, col = 'rgba(200,220,255,.55)', vel = 700, inc = .25) { for (let i = 0; i < n; i++) { const y = wrap(hsh(i) * H + T * vel * (.8 + hsh(i * 3) * .4), H + 40) - 20, x = wrap(hsh(i * 7) * W * 1.3 - CAM * 1.1 - y * inc, W + 40) - 20; R(x, y, 2, 14, col); } }
  function particulas(n, cores, vy, vx, tam = 3, osc = 0, k = 1.1) { for (let i = 0; i < n; i++) { const y = wrap(hsh(i) * H + T * vy * (.6 + hsh(i * 3) * .8), H + 30) - 15, x = wrap(hsh(i * 7) * W * 1.4 - CAM * k + T * vx + Math.sin(T * 2 + i) * osc, W + 30) - 15; R(Math.round(x), Math.round(y), tam, tam, cores[i % cores.length]); } }
  function escurece(cor = '#0a0a1a') { if (FZ >= 2) A_(FZ >= 3 ? .26 : .12, () => R(0, 0, W, FLOOR - 50, cor)); }

  /* ---------- chão: a faixa de cima é a profundidade, a de baixo é a frente ---------- */
  const CHAO = {
    areia(p) { R(0, FLOOR - 50, W, 50, p[1] || '#e8c88a'); for (let i = 0; i < 120; i++) R(wrap(hsh(i) * W * 2 - CAM, W), FLOOR - 50 + hsh(i * 3) * 48, 2, 2, i % 3 ? '#c8a060' : '#fff0c0'); for (let i = 0; i < 10; i++) { const x = wrap(i * 140 - CAM, W + 140) - 70; R(x, FLOOR - 20 + (i % 3) * 6, 8, 3, '#b8905a'); R(x + 14, FLOOR - 16 + (i % 3) * 6, 8, 3, '#b8905a'); } R(0, FLOOR, W, H - FLOOR, '#a8804a'); for (let x = wrap(-CAM, 24) - 24; x < W; x += 24) R(x, FLOOR + 10 + (x / 24 | 0) % 3 * 8, 10, 3, '#8a6a3a'); },
    asfalto(p) { R(0, FLOOR - 50, W, 50, '#4a4a52'); for (let i = 0; i < 90; i++) R(wrap(hsh(i) * W * 2 - CAM, W), FLOOR - 50 + hsh(i * 3) * 48, 2, 2, '#5a5a64'); for (let x = wrap(-CAM, 120) - 120; x < W; x += 120) R(x, FLOOR - 27, 60, 4, p[0] || '#e8c24c'); R(0, FLOOR - 50, W, 4, '#8a8a92'); R(0, FLOOR, W, H - FLOOR, '#2a2a30'); R(0, FLOOR, W, 3, '#1a1a1e'); },
    pedra(p) { R(0, FLOOR - 50, W, 50, p[0] || '#8a7a6a'); for (let r = 0; r < 5; r++) for (let x = wrap(-CAM + r * 11, 22) - 22; x < W; x += 22) { R(x + 1, FLOOR - 50 + r * 10 + 1, 19, 8, r % 2 ? (p[1] || '#a8988a') : (p[2] || '#9a8a7a')); R(x + 2, FLOOR - 50 + r * 10 + 1, 17, 2, 'rgba(255,255,255,.18)'); } R(0, FLOOR, W, H - FLOOR, p[3] || '#5a4a3a'); R(0, FLOOR, W, 3, INK); },
    portuguesa() { R(0, FLOOR - 50, W, 50, '#f0ece0'); for (let x = 0; x < W; x += 4) { const wx = x + CAM, y = FLOOR - 30 + Math.round(Math.sin(wx * .03) * 12); R(x, y, 4, 8, '#2a2a2a'); R(x, y - 22 + Math.round(Math.sin(wx * .03 + 1) * 3), 4, 3, '#2a2a2a'); } R(0, FLOOR, W, H - FLOOR, '#5a5a5a'); R(0, FLOOR, W, 3, INK); },
    madeira(p) { R(0, FLOOR - 50, W, 50, p[0] || '#8a5a2a'); for (let r = 0; r < 6; r++) { const y = FLOOR - 50 + r * 8; R(0, y, W, 1, p[1] || '#5a3a1a'); for (let x = wrap(-CAM + r * 37, 96) - 96; x < W; x += 96) { R(x, y, 2, 8, p[1] || '#5a3a1a'); R(x + 30, y + 3, 6, 2, p[2] || '#a87a4a'); } } R(0, FLOOR, W, H - FLOOR, p[3] || '#4a2e14'); R(0, FLOOR, W, 3, INK); },
    concreto(p) { R(0, FLOOR - 50, W, 50, p[0] || '#8a8a8a'); for (let x = wrap(-CAM, 80) - 80; x < W; x += 80) { R(x, FLOOR - 50, 2, 50, '#6a6a6a'); R(x + 20 + (x / 80 | 0) % 3 * 7, FLOOR - 40, 14, 2, '#6a6a6a'); } R(0, FLOOR - 26, W, 1, '#6a6a6a'); if (p[1]) A_(.35, () => { for (let i = 0; i < 5; i++) { const x = wrap(i * 230 - CAM, W + 230) - 115; R(x, FLOOR - 18, 70, 8, p[1]); R(x + 10, FLOOR - 16, 30, 2, '#ffffff'); } }); R(0, FLOOR, W, H - FLOOR, '#4a4a4a'); R(0, FLOOR, W, 3, INK); },
    lama(p) { R(0, FLOOR - 50, W, 50, p[0] || '#4a3018'); for (let i = 0; i < 60; i++) { const x = wrap(hsh(i) * W * 2 - CAM, W), y = FLOOR - 48 + hsh(i * 3) * 44; R(x, y, 10 + (i % 3) * 6, 3, i % 2 ? '#5a3a20' : '#3a2410'); } for (let i = 0; i < 6; i++) { const ph = (T * .6 + hsh(i)) % 1, x = wrap(hsh(i * 5) * W * 1.6 - CAM, W); if (ph < .3) { R(x - 3, FLOOR - 30 + i * 4 - ph * 12, 6, 6, '#6a4a2a'); R(x - 1, FLOOR - 29 + i * 4 - ph * 12, 2, 2, '#8a6a4a'); } } R(0, FLOOR, W, H - FLOOR, '#2a1808'); R(0, FLOOR, W, 3, INK); },
    terra(p) { R(0, FLOOR - 50, W, 50, p[0] || '#8a5a30'); for (let i = 0; i < 80; i++) R(wrap(hsh(i) * W * 2 - CAM, W), FLOOR - 50 + hsh(i * 3) * 48, 3, 2, i % 2 ? '#7a4a24' : '#a06a3a'); for (let x = wrap(-CAM, 60) - 60; x < W; x += 60) { R(x, FLOOR - 52, 2, 6, p[1] || '#5a8a2a'); R(x + 3, FLOOR - 54, 2, 8, p[1] || '#5a8a2a'); R(x + 6, FLOOR - 51, 2, 5, '#3a6a1a'); } R(0, FLOOR, W, H - FLOOR, '#5a3418'); R(0, FLOOR, W, 3, INK); },
    folhas(p) { R(0, FLOOR - 50, W, 50, p[0] || '#3a2a18'); for (let i = 0; i < 140; i++) R(wrap(hsh(i) * W * 2 - CAM, W), FLOOR - 50 + hsh(i * 3) * 48, 5, 3, ['#6a4a1a', '#8a5a2a', '#4a5a1a', '#a8702a'][i % 4]); R(0, FLOOR, W, H - FLOOR, '#2a1a0a'); R(0, FLOOR, W, 3, INK); },
    grade(p) { R(0, FLOOR - 50, W, 50, p[0] || '#3a3a42'); for (let x = wrap(-CAM, 12) - 12; x < W; x += 12) R(x, FLOOR - 50, 3, 50, '#22222a'); for (let y = FLOOR - 50; y < FLOOR; y += 10) R(0, y, W, 2, '#5a5a64'); if (p[1]) A_(.25 + .1 * Math.sin(T * 4), () => R(0, FLOOR - 50, W, 50, p[1])); R(0, FLOOR, W, H - FLOOR, '#1a1a1e'); R(0, FLOOR, W, 3, '#5a5a64'); for (let x = wrap(-CAM, 40) - 40; x < W; x += 40) R(x, FLOOR + 14, 6, 6, '#8a8a92'); },
    marmore(p) { for (let r = 0; r < 3; r++) for (let x = wrap(-CAM + r * 30, 60) - 60; x < W; x += 60) { R(x, FLOOR - 50 + r * 17, 59, 16, (x / 60 + r | 0) % 2 ? (p[0] || '#f0ece4') : (p[1] || '#d8d0c4')); R(x + 8, FLOOR - 46 + r * 17, 20, 1, 'rgba(120,110,100,.3)'); } A_(.25, () => { for (let i = 0; i < 6; i++) R(wrap(i * 180 - CAM, W + 180) - 90, FLOOR - 44, 40, 3, '#ffffff'); }); R(0, FLOOR, W, H - FLOOR, p[2] || '#8a8070'); R(0, FLOOR, W, 3, INK); },
    xadrez(p) { for (let r = 0; r < 5; r++) for (let x = wrap(-CAM, 40) - 40; x < W; x += 20) R(x, FLOOR - 50 + r * 10, 20, 10, ((x + CAM) / 20 + r | 0) % 2 ? (p[0] || '#f0ece0') : (p[1] || '#2a2a2a')); R(0, FLOOR, W, H - FLOOR, '#3a2a1a'); R(0, FLOOR, W, 3, INK); },
    carpete(p) { R(0, FLOOR - 50, W, 50, p[0] || '#7a1a2a'); for (let y = FLOOR - 46; y < FLOOR; y += 14) for (let x = wrap(-CAM + (y % 28 ? 14 : 0), 28) - 28; x < W; x += 28) { R(x + 10, y, 8, 2, p[1] || '#e8c24c'); R(x + 13, y - 3, 2, 8, p[1] || '#e8c24c'); } R(0, FLOOR, W, H - FLOOR, '#3a0a14'); R(0, FLOOR, W, 3, '#e8c24c'); },
    pista() { R(0, FLOOR - 50, W, 50, '#3a3a40'); for (let x = wrap(-CAM, 160) - 160; x < W; x += 160) R(x, FLOOR - 27, 80, 5, '#f0f0f0'); for (let x = wrap(-CAM, 60) - 60; x < W; x += 60) { const on = (Q(T, 4) + (x / 60 | 0)) % 6 === 0; R(x, FLOOR - 48, 6, 4, on ? '#ffffff' : '#6a8aa8'); R(x, FLOOR - 6, 6, 4, on ? '#ffe070' : '#8a7a3a'); } R(0, FLOOR, W, H - FLOOR, '#1a1a20'); R(0, FLOOR, W, 3, INK); },
    tech(p) { R(0, FLOOR - 50, W, 50, '#2a3a48'); for (let x = wrap(-CAM, 64) - 64; x < W; x += 64) { R(x, FLOOR - 50, 2, 50, '#1a2a38'); R(x + 4, FLOOR - 46, 56, 2, '#3a4a5a'); } const k = (T * 160) % W; R(0, FLOOR - 26, W, 2, '#1a5a6a'); R(k - 60, FLOOR - 26, 60, 2, p[0] || '#5af0ff'); R(0, FLOOR, W, H - FLOOR, '#141c24'); R(0, FLOOR, W, 3, p[0] || '#5af0ff'); },
    conves() { R(0, FLOOR - 50, W, 50, '#a8703a'); for (let y = FLOOR - 50; y < FLOOR; y += 6) { R(0, y, W, 1, '#4a2a10'); for (let x = wrap(-CAM + y * 7, 140) - 140; x < W; x += 140) R(x, y, 2, 6, '#4a2a10'); } A_(.2, () => R(0, FLOOR - 50, W, 50, '#0a1a3a')); R(0, FLOOR, W, H - FLOOR, '#f0ece0'); R(0, FLOOR + 6, W, 4, '#2a3a6a'); R(0, FLOOR, W, 3, INK); },
    aco() { R(0, FLOOR - 50, W, 50, '#5a5e66'); for (let x = wrap(-CAM, 70) - 70; x < W; x += 70) { R(x, FLOOR - 50, 2, 50, '#3a3e46'); for (let y = FLOOR - 46; y < FLOOR; y += 12) { R(x + 5, y, 3, 3, '#8a8e96'); R(x + 62, y, 3, 3, '#8a8e96'); } } R(0, FLOOR, W, H - FLOOR, '#2a2e36'); for (let x = wrap(-CAM, 48) - 48; x < W; x += 48) R(x, FLOOR, 24, 10, (x / 48 | 0) % 2 ? '#e8c020' : '#1a1a1a'); R(0, FLOOR, W, 3, INK); }
  };
  /* ---------- plataformas (posições do kit da C1) ---------- */
  function plataforma(tipo, x, py, pw) {
    const pe = (lx, col, col2) => { R(x + lx, py + 6, 8, FLOOR - py - 6, INK); R(x + lx + 1, py + 6, 6, FLOOR - py - 6, col); R(x + lx + 1, py + 6, 2, FLOOR - py - 6, col2); };
    switch (tipo) {
      case 'metal': pe(8, '#5a5e66', '#8a8e96'); pe(pw - 16, '#5a5e66', '#8a8e96'); R(x - 2, py - 2, pw + 4, 12, INK); R(x, py, pw, 8, '#7a7e86'); R(x, py, pw, 2, '#b8bcc4'); for (let k = 6; k < pw; k += 16) R(x + k, py + 3, 3, 3, '#3a3e46'); for (let k = 0; k < pw; k += 20) R(x + k, py + 10, 10, 4, k % 40 ? '#1a1a1a' : '#e8c020'); return;
      case 'conteiner': { const cor = ['#c4502a', '#2a6a9a', '#3a8a4a', '#e8a020'][Math.abs(Math.round(py / 64 + pw)) % 4], h = 40; pe(6, '#e8a020', '#ffd070'); pe(pw - 14, '#e8a020', '#ffd070'); for (let y = py + h + 10; y < FLOOR - 10; y += 26) for (let k = 0; k < 6; k++) R(x + 10 + k * (pw - 24) / 6, y + k * 3, (pw - 24) / 6, 3, '#c88a1a');
        R(x - 2, py - 2, pw + 4, h + 4, INK); R(x, py, pw, h, cor); for (let k = 4; k < pw - 2; k += 8) R(x + k, py + 4, 3, h - 8, 'rgba(0,0,0,.22)'); R(x, py, pw, 3, 'rgba(255,255,255,.3)'); R(x + pw - 14, py + 6, 3, h - 12, INK); R(x + pw - 22, py + 6, 3, h - 12, INK); txt('FIRMA', x + pw / 2 - 10, py + 16, '#f0ece0'); return; }
      case 'pedra': R(x - 2, py - 2, pw + 4, 18, INK); for (let k = 0; k < pw; k += 14) R(x + k, py + (k % 28 ? 2 : 0), 14, 14 - (k % 28 ? 2 : 0), k % 28 ? '#7a7268' : '#8a8278'); R(x, py, pw, 2, '#a8a094'); for (let k = 6; k < pw - 6; k += 22) { R(x + k, py + 16, 8, 6 + (k % 3) * 3, '#5a5248'); } R(x + 4, py - 3, pw - 8, 3, '#5a8a3a'); return;
      case 'raiz': for (let k = 0; k < 3; k++) { const lx = 10 + k * (pw - 20) / 2; for (let y = py + 6; y < FLOOR; y += 4) R(x + lx + Math.round(Math.sin(y * .05 + k) * 5) - 3, y, 6, 4, y % 8 ? '#4a2e18' : '#5a3a20'); } R(x - 2, py - 2, pw + 4, 12, INK); for (let k = 0; k < pw; k += 6) R(x + k, py + Math.round(Math.sin(k * .2) * 1), 6, 8, k % 12 ? '#5a3a20' : '#6a4a28'); R(x + 6, py - 4, pw - 12, 4, '#4a7a2a'); for (let k = 8; k < pw; k += 26) R(x + k, py - 8, 4, 4, '#6a9a3a'); return;
      case 'barco': R(x - 2, py - 2, pw + 4, 24, INK); R(x, py, pw, 20, '#2a6a9a'); R(x, py + 4, pw, 4, '#f0ece0'); R(x + 6, py + 20, pw - 12, 4, INK); R(x, py, pw, 2, '#6aa8d8'); txt('ILHEUS', x + pw / 2, py + 10, '#f0ece0'); for (let k = 0; k < 2; k++) R(x + 10 + k * (pw - 24), py + 24, 4, FLOOR - py - 24, '#5a3a20'); A_(.4, () => R(x - 6, py + 22 + Math.round(Math.sin(T * 2 + x) * 2), pw + 12, 3, '#e8f8ff')); return;
      case 'lona': { const cor = ['#c83a2a', '#3a6ab8', '#e8c020', '#3a8a4a'][(Math.abs(x) / 3 | 0) % 4]; pe(4, '#8a6a4a', '#a8885a'); pe(pw - 12, '#8a6a4a', '#a8885a'); R(x - 4, py - 2, pw + 8, 10, INK); for (let k = 0; k < pw + 4; k += 12) R(x - 2 + k, py, 12, 6, (k / 12) % 2 ? cor : '#f0ece0'); for (let k = 0; k < pw + 4; k += 12) R(x + k, py + 6, 8, 4, (k / 12) % 2 ? cor : '#f0ece0'); return; }
      case 'mesa': pe(10, '#4a2e14', '#6a4a2a'); pe(pw - 18, '#4a2e14', '#6a4a2a'); R(x - 2, py - 2, pw + 4, 10, INK); R(x, py, pw, 8, '#2a6a3a'); R(x, py, pw, 2, '#4a9a5a'); R(x, py + 6, pw, 2, '#e8c24c'); for (let k = 12; k < pw - 10; k += 30) { R(x + k, py - 4, 8, 4, ['#c83a2a', '#3a3a3a', '#e8c24c'][(k / 30 | 0) % 3]); R(x + k, py - 4, 8, 1, '#ffffff'); } return;
      case 'vidro': pe(pw / 2 - 4, '#c8c8d0', '#ffffff'); R(x - 2, py - 2, pw + 4, 10, INK); R(x, py, pw, 8, '#a8e0f0'); A_(.6, () => R(x, py, pw, 2, '#ffffff')); for (let k = 10; k < pw; k += 30) R(x + k, py + 2, 10, 2, '#e8f8ff'); R(x, py + 8, pw, 2, '#e8c24c'); return;
      case 'caixas': { for (let k = 0; k < pw; k += 34) for (let y = py; y < FLOOR - 4; y += 34) { const w = Math.min(34, pw - k); R(x + k, y, w, 34, INK); R(x + k + 2, y + 2, w - 4, 30, '#a87a4a'); R(x + k + 2, y + 2, w - 4, 3, '#c89a6a'); R(x + k + 4, y + 15, w - 8, 3, '#7a5a2a'); } if (FLOOR - py > 40) txt('CACAU', x + pw / 2, py + 10, '#4a2a10'); return; }
      case 'palafita': for (let k = 0; k < 3; k++) R(x + 6 + k * (pw - 16) / 2, py + 6, 6, FLOOR - py, k % 2 ? '#5a3a20' : '#4a2e18'); R(x - 2, py - 2, pw + 4, 10, INK); for (let k = 0; k < pw; k += 10) R(x + k, py, 9, 8, k % 20 ? '#a8784a' : '#8a5a30'); return;
      default: pe(8, '#4a2e14', '#6a4a2a'); pe(pw - 16, '#4a2e14', '#6a4a2a'); R(x - 2, py - 2, pw + 4, 10, INK); R(x, py, pw, 6, '#8a5a2a'); R(x, py, pw, 2, '#c8904a'); for (let k = 12; k < pw; k += 28) R(x + k, py + 1, 1, 5, '#5a3a1a');
    }
  }
  function bordas(estilo, b) { for (const bx of [HOME + b[0], HOME + b[1]]) { const x = Math.round(bx - CAM); if (x < -20 || x > W + 20) continue;
    if (estilo === 'cone') { for (let k = 0; k < 4; k++) R(x - 4 - k * 3, FLOOR - 40 + k * 9, 8 + k * 6, 9, k % 2 ? '#f0ece0' : '#e8602a'); R(x - 16, FLOOR - 4, 32, 4, INK); }
    else if (estilo === 'fita') { R(x - 3, FLOOR - 64, 6, 64, INK); R(x - 2, FLOOR - 63, 4, 62, '#e8c020'); for (let y = FLOOR - 60; y < FLOOR; y += 12) R(x - 2, y, 4, 6, '#1a1a1a'); }
    else if (estilo === 'tocha') { R(x - 2, FLOOR - 70, 4, 70, '#4a2e14'); const f = Q(T, 10); R(x - 5, FLOOR - 82, 10, 12, '#e8502a'); R(x - 3, FLOOR - 88 + f % 2 * 2, 6, 10, '#ffa03a'); R(x - 1, FLOOR - 84, 2, 6, '#ffe070'); A_(.15, () => disco(x, FLOOR - 80, 26, '#ffa03a')); }
    else { R(x - 4, FLOOR - 58, 8, 58, INK); R(x - 3, FLOOR - 57, 6, 56, '#e8c24c'); R(x - 3, FLOOR - 57, 2, 56, '#fff4a0'); R(x - 7, FLOOR - 62, 14, 6, INK); R(x - 6, FLOOR - 61, 12, 4, '#fff4a0'); R(x - 8, FLOOR - 4, 16, 4, INK); } } }

  /* ---------- peças de cenário ---------- */
  function onibus(x, y, cor, dest) { x = Math.round(x); if (x < -220 || x > W + 40) return; R(x - 2, y - 2, 184, 70, INK); R(x, y, 180, 66, cor); R(x, y, 180, 4, 'rgba(255,255,255,.35)'); for (let k = 0; k < 6; k++) R(x + 10 + k * 28, y + 10, 22, 20, '#3a5a7a'); R(x + 12, y + 12, 6, 16, '#8ab0d0'); R(x, y + 40, 180, 6, '#f0ece0'); R(x + 150, y + 6, 26, 10, '#1a1a1a'); txt(dest, x + 90, y - 14, '#f0ece0'); R(x + 20, y + 58, 26, 16, INK); R(x + 130, y + 58, 26, 16, INK); R(x + 26, y + 62, 14, 8, '#5a5a64'); R(x + 136, y + 62, 14, 8, '#5a5a64'); }
  function casarao(x, y, w, h, cor, borda = '#f0ece0') { x = Math.round(x); if (x < -w - 20 || x > W + 20) return; R(x - 2, y - h - 2, w + 4, h + 2, INK); R(x, y - h, w, h, cor); R(x - 6, y - h - 8, w + 12, 8, borda); R(x - 4, y - h - 14, w + 8, 6, INK); for (let k = 0; k < (w - 20) / 30; k++) { const jx = x + 14 + k * 30; R(jx, y - h + 16, 16, 26, INK); R(jx + 1, y - h + 17, 14, 24, k % 2 ? '#3a5a3a' : '#2a4a6a'); R(jx - 3, y - h + 12, 22, 4, borda); R(jx, y - 44, 16, 40, '#5a3a20'); R(jx + 7, y - 44, 2, 40, '#3a2410'); R(jx - 3, y - 48, 22, 4, borda); } R(x, y - h + 48, w, 3, borda); }
  function guindaste(x, base, h, t, cor = '#e8a020') { x = Math.round(x); for (let y = base - h; y < base; y += 16) { R(x - 10, y, 4, 16, cor); R(x + 6, y, 4, 16, cor); R(x - 8, y + 6, 16, 3, cor); } const ang = Math.sin(t * .3) * 40; R(x - 60, base - h - 6, 180, 8, cor); for (let k = -60; k < 120; k += 12) R(x + k, base - h - 12, 3, 6, cor); R(x - 70, base - h - 10, 20, 20, '#5a5a64'); R(x + 80 + ang * .5, base - h + 2, 2, 60 + ang, '#2a2a30'); R(x + 74 + ang * .5, base - h + 62 + ang, 14, 8, '#3a3a42'); R(x - 8, base - h + 20, 18, 14, '#3a5a7a'); }
  function navio(x, y, w) { x = Math.round(x); R(x, y, w, 40, '#2a2a3a'); R(x + 10, y + 34, w - 20, 10, '#8a1a10'); R(x, y, w, 4, '#5a5a6a'); for (let k = 0; k < w - 40; k += 28) for (let r = 0; r < 2; r++) R(x + 20 + k, y - 18 - r * 16, 26, 15, ['#c4502a', '#2a6a9a', '#3a8a4a', '#e8a020'][(k / 28 + r) % 4 | 0]); R(x + w - 50, y - 60, 30, 60, '#f0ece0'); R(x + w - 46, y - 54, 22, 6, '#2a4a6a'); R(x + w - 40, y - 80, 8, 20, '#c83a2a'); }
  function farol(x, y, t, ativo) { x = Math.round(x); for (let k = 0; k < 10; k++) R(x - 20 + k, y - k * 18 - 18, 40 - k * 2, 18, k % 2 ? '#c83a2a' : '#f0ece0'); const top = y - 198; R(x - 16, top - 30, 32, 30, INK); R(x - 14, top - 28, 28, 26, '#fff4a0'); R(x - 18, top - 36, 36, 6, '#2a2a30'); R(x - 10, top - 44, 20, 8, '#2a2a30');
    if (ativo) { const a = (t * 1.2) % TAU, dir = Math.cos(a); c.save(); c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 12; k++) A_(.08 * Math.abs(dir), () => R(dir > 0 ? x : x - k * 60 - 60, top - 22 - k * 3, 60 + k * 0, 10 + k * 6, '#fff4a0')); c.restore(); } }
  function maquinaCacau(x, y) { x = Math.round(x); R(x - 40, y - 80, 80, 80, '#5a5e66'); R(x - 40, y - 80, 80, 4, '#8a8e96'); R(x - 30, y - 70, 24, 24, '#2a2e36'); R(x - 28, y - 68, 20, 20, Q(T, 4) % 2 ? '#e8502a' : '#8a2a1a'); for (let k = 0; k < 3; k++) R(x + 6, y - 66 + k * 10, 26, 6, '#3a3e46'); R(x - 10, y - 120, 16, 40, '#4a4e56'); for (let i = 0; i < 4; i++) { const ph = (T * .5 + i / 4) % 1; A_(.5 * (1 - ph), () => R(x - 14 + Math.sin(i) * 10, y - 130 - ph * 80, 24 + ph * 20, 14, '#8a8a8a')); } }

  /* ---------- as 25 arenas ---------- */
  const ARENAS = {
    rodoviaria: { base: '#7a7e84', chao: ['asfalto', ['#e8c24c']], plat: 'metal', borda: 'cone', placa: ['RODOVIÁRIA DE ILHÉUS', '#2a6a9a'], fundo() { faixas(['#7ab8e8', '#8ac4ec', '#9ad0f0', '#b0dcf4'], 0, 240); sol(820, 70, 22, '#fff4c0', '#fff0a0'); nuvens(.08, 40, '#f4f8ff', 5, 5, '#ffffff'); predios(.18, 250, 3, ['#c8b8a0', '#a89880', '#d8c8b0', '#b8a890'], '#5a7a9a', 16, 110, 70);
      R(0, 228, W, 14, '#5a5e66'); for (let x = wrap(OFF(.45), 120) - 120; x < W; x += 120) { R(x, 240, 10, 150, '#8a8e96'); R(x + 2, 240, 3, 150, '#b8bcc4'); } R(0, 222, W, 8, '#e8c24c'); txt('PLATAFORMA 1  2  3  4  5  6  7', W / 2 + OFF(.45) % 240, 230, '#1a1a1a');
      const o = OFF(.6); onibus(o + 40, 330, '#c83a2a', 'ITABUNA'); onibus(o + 300, 330, '#2a6a9a', 'SALVADOR'); onibus(o + 560, 330, '#3a8a4a', 'OLIVENÇA'); onibus(o - 220, 330, '#e8a020', 'URUÇUCA');
      publico(372, .75, ['#c83a2a', '#3a6ab8', '#e8c020', '#f0ece0', '#5a9a4a'], FZ >= 2, 26); for (let i = 0; i < 6; i++) { const x = wrap(OFF(.75) + i * 190, W + 190) - 60; R(x, 380, 24, 18, '#7a5a3a'); R(x + 2, 378, 20, 4, '#a87a4a'); } escurece(); },
      frente() { particulas(10, ['#f0ece0', '#c8c0a8'], 40, -30, 4, 20); for (let i = 0; i < 3; i++) { const x = wrap(-CAM * 1.25 + i * 520 + T * 40, W + 200) - 100, y = 120 + i * 40 + Math.round(Math.sin(T * 6 + i) * 4); R(x, y, 10, 5, '#6a6a74'); R(x - 6, y - 3 + (Q(T, 8) % 2) * 4, 8, 3, '#8a8a92'); R(x + 8, y - 2, 3, 3, '#3a3a42'); } } },
    orla: { base: '#e0c080', chao: ['areia', []], plat: 'barco', borda: 'tocha', placa: ['AVENIDA SOARES LOPES', '#c4502a'], fundo() { faixas(['#f8a86a', '#f8b87a', '#fac890', '#fcd8a8', '#fde4b8'], 0, 250); sol(640, 210, 34, '#fff0a0', '#ffd070'); nuvens(.06, 50, '#f8c8a0', 5, 3, '#ffe8c8');
      mar(250, 340, ['#3a7ab8', '#4a8ac4', '#5a9ad0', '#6aaad8'], '#ffe8c8'); A_(.45, () => { for (let k = 0; k < 8; k++) R(640 - 30 + Math.sin(T * 2 + k) * 6 - k * 3, 254 + k * 10, 60 + k * 6, 3, '#fff0a0'); }); morros(.1, 254, '#4a6a5a', 40, 2, '#5a7a6a'); predios(.14, 254, 9, ['#e8e0d0', '#d8c8b0', '#f0e8d8'], '#f8c870', 10, 50, 40);
      for (let i = 0; i < 5; i++) palmeira(wrap(OFF(.55) + i * 230, W + 230) - 100, 380, 140 + (i % 2) * 30); const o = OFF(.7); for (let i = 0; i < 3; i++) { const x = wrap(o + i * 340 + 120, W + 340) - 170; R(x - 50, 340, 100, 8, '#c83a2a'); for (let k = 0; k < 10; k++) R(x - 50 + k * 10, 348, 10, 6, k % 2 ? '#c83a2a' : '#f0ece0'); R(x - 2, 354, 4, 36, '#7a5a3a'); R(x - 30, 372, 60, 18, '#7a5a3a'); txt(['ÁGUA DE COCO', 'ACARAJÉ', 'CERVEJA'][i], x, 376, '#fff4a0'); }
      for (let i = 0; i < 4; i++) { const x = wrap(OFF(.9) + i * 260 + T * 12 * (i % 2 ? 1 : -1), W + 100) - 50, y = 392; R(x - 8, y, 16, 8, '#c83a2a'); R(x - 14, y - 4 + (Q(T, 6) % 2) * 2, 6, 4, '#e8502a'); R(x + 8, y - 4 + (Q(T, 6) % 2) * 2, 6, 4, '#e8502a'); R(x - 4, y - 3, 2, 3, INK); R(x + 2, y - 3, 2, 3, INK); } escurece('#2a0a2a'); },
      frente() { particulas(14, ['#ffffff', '#e8f8ff'], -30, 20, 3, 30); } },
    ponte: { base: '#5a4a7a', chao: ['asfalto', ['#f0f0f0']], plat: 'metal', borda: 'cone', placa: ['PONTE JORGE AMADO', '#3a3a42'], fundo() { faixas(['#3a2a5a', '#6a3a6a', '#a84a5a', '#e87a4a', '#f8a85a'], 0, 260); sol(200, 240, 28, '#ffd070', '#ff8a3a'); nuvens(.05, 40, '#8a4a6a', 4, 4, '#c86a6a');
      mar(260, 330, ['#4a3a6a', '#5a4a7a', '#6a5a8a'], '#f8a85a'); predios(.12, 262, 21, ['#2a2040', '#3a2a50', '#2a2a48'], '#ffd070', 18, 70, 46);
      const o = OFF(.5); for (let i = -1; i < 4; i++) { const x = Math.round(wrap(o + i * 360, 360 * 4) - 360); R(x - 8, 120, 16, 270, '#8a8e96'); R(x - 6, 120, 4, 270, '#c8ccd4'); for (let k = 1; k < 9; k++) { const ex = x + k * 20, ey = 130 + k * 28; for (let s = 0; s < 8; s++) R(x + (ex - x) * s / 8 + 8, 128 + (ey - 128) * s / 8, 3, 3, '#c8ccd4'); const ex2 = x - k * 20; for (let s = 0; s < 8; s++) R(x + (ex2 - x) * s / 8 - 8, 128 + (ey - 128) * s / 8, 3, 3, '#c8ccd4'); } }
      R(0, 360, W, 10, '#5a5e66'); for (let x = wrap(OFF(.7), 40) - 40; x < W; x += 40) { R(x, 370, 4, 20, '#8a8e96'); } R(0, 368, W, 4, '#c8ccd4'); R(0, 386, W, 4, '#8a8e96'); for (let i = 0; i < 6; i++) poste(wrap(OFF(.75) + i * 200, W + 200) - 60, 390, 120, '#ffd070'); escurece(); },
      frente() { for (let i = 0; i < 2; i++) { const x = wrap(T * 600 + i * 700, W + 1400) - 700 - CAM * 0; A_(.3, () => R(x, FLOOR + 30 + i * 30, 120, 6, '#fff4a0')); } particulas(8, ['#ffa03a', '#ffe070'], -60, 0, 2, 10); } },
    centro: { base: '#a89880', chao: ['pedra', ['#8a7a6a', '#a8988a', '#9a8a7a', '#5a4a3a']], plat: 'lona', borda: 'pedestal', placa: ['CENTRO HISTÓRICO', '#5a3a1a'], fundo() { faixas(['#8ac8f0', '#9ad0f0', '#aad8f4', '#c0e0f4'], 0, 220); nuvens(.07, 30, '#ffffff', 6, 4); R(0, 0, 0, 0, INK);
      const o2 = OFF(.2); for (let i = 0; i < 3; i++) { const x = wrap(o2 + i * 420 + 200, W + 420) - 210; R(x - 14, 60, 28, 170, '#8a3a2a'); R(x - 16, 56, 32, 6, '#5a2a1a'); for (let y = 70; y < 230; y += 12) R(x - 14, y, 28, 2, '#6a2a1a'); txt('CACAU DOURADO', x, 40, '#e8c24c'); for (let k = 0; k < 4; k++) { const ph = (T * .3 + k / 4) % 1; A_(.5 * (1 - ph) * (FZ >= 2 ? 1.6 : 1), () => R(x - 10 - ph * 20 + k * 3, 50 - ph * 60, 20 + ph * 30, 12, FZ >= 3 ? '#4a3a3a' : '#a8a8a8')); } }
      const o = OFF(.5), cores = ['#e8c24c', '#4a9aa8', '#e87a8a', '#7ab86a', '#a87ac8', '#f0a050']; for (let i = 0; i < 8; i++) casarao(wrap(o + i * 170, 170 * 8) - 170, 380, 160, 150 + (i % 3) * 20, cores[i % cores.length]);
      bandeirolas(230, .6, ['#c83a2a', '#e8c020', '#3a6ab8', '#5a9a4a']); publico(380, .8, ['#f0ece0', '#c83a2a', '#3a6ab8', '#7a5a3a'], FZ >= 2, 22); escurece(); },
      frente() { particulas(12, ['#6a3a18', '#8a5a2a', '#e8c24c'], 50, 10, 4, 25); } },
    jorgeamado: { base: '#d8c8a8', chao: ['portuguesa', []], plat: 'madeira', borda: 'pedestal', placa: ['RUA JORGE AMADO', '#2a4a6a'], fundo() { faixas(['#f8c060', '#f8c870', '#f8d080', '#f8d890'], 0, 230); sol(760, 120, 30, '#fff8c0', '#ffe080'); nuvens(.06, 60, '#fce0a0', 4, 3, '#ffffff');
      const o = OFF(.45), cores = ['#4a9aa8', '#e8c24c', '#c84a5a', '#7ab86a', '#f08a3a']; for (let i = 0; i < 7; i++) casarao(wrap(o + i * 190, 190 * 7) - 190, 380, 180, 160 + (i % 2) * 24, cores[i % cores.length]);
      { const x = Math.round(wrap(o + 380, 190 * 7) - 190 + 90); placa(x, 190, 'BAR VESÚBIO', '#1a3a5a', '#e8c24c'); } for (let r = 0; r < 3; r++) bandeirolas(140 + r * 30, .55 + r * .05, ['#c83a2a', '#e8c020', '#3a6ab8', '#5a9a4a', '#f0ece0']);
      for (let i = 0; i < 10; i++) { const x = wrap(OFF(.6) + i * 110, W + 110) - 55, y = 252 + (i % 3) * 10; R(x - 1, 240, 2, y - 240, '#5a3a20'); R(x - 10, y, 20, 26, '#f0ece0'); R(x - 8, y + 4, 16, 2, '#2a2a2a'); R(x - 8, y + 10, 12, 2, '#2a2a2a'); R(x - 6, y + 16, 12, 8, '#2a2a2a'); }
      publico(380, .8, ['#c83a2a', '#e8c020', '#f0ece0', '#3a6ab8'], true, 24); escurece('#2a1a0a'); },
      frente() { for (let i = 0; i < 8; i++) { const y = wrap(hsh(i) * H + T * 50, H + 30) - 15, x = wrap(hsh(i * 7) * W * 1.4 - CAM * 1.15 + Math.sin(T * 1.5 + i) * 30, W + 30) - 15; R(x, y, 10, 12, '#f4efe0'); R(x + 2, y + 3, 6, 1, '#6a6a6a'); R(x + 2, y + 6, 5, 1, '#6a6a6a'); } } },
    feira: { base: '#8a7a6a', chao: ['concreto', ['#8a8a8a', '#a8c8e8']], plat: 'lona', borda: 'cone', placa: ['FEIRA DO MALHADO', '#3a8a4a'], fundo() { faixas(['#a8d8f0', '#b8dcf0', '#c8e4f4'], 0, 180); nuvens(.07, 30, '#ffffff', 5, 4); predios(.15, 200, 33, ['#d8c8a8', '#c8b898', '#e8d8b8'], '#5a7a9a', 14, 60, 60);
      R(0, 190, W, 16, '#5a5e66'); for (let x = wrap(OFF(.4), 100) - 100; x < W; x += 100) R(x, 200, 6, 190, '#8a8e96'); for (let x = wrap(OFF(.4), 24) - 24; x < W; x += 24) R(x, 178, 12, 14, (x / 24 | 0) % 2 ? '#8a8e96' : '#6a6e76');
      const o = OFF(.6); for (let i = 0; i < 7; i++) { const x = Math.round(wrap(o + i * 160, 160 * 7) - 160), cor = ['#c83a2a', '#3a6ab8', '#e8c020', '#3a8a4a'][i % 4]; for (let k = 0; k < 14; k++) R(x + k * 10, 260, 10, 18, k % 2 ? cor : '#f0ece0'); R(x, 278, 140, 4, INK); R(x + 4, 282, 4, 108, '#5a3a20'); R(x + 132, 282, 4, 108, '#5a3a20'); R(x + 10, 340, 120, 50, '#7a5a3a'); R(x + 10, 340, 120, 4, '#a87a4a');
        for (let k = 0; k < 10; k++) disco(x + 20 + k * 11, 334 - (k % 2) * 6, 5, ['#e8402a', '#f0a020', '#7ac83a', '#f0d020', '#8a3ab8'][(k + i) % 5]); if (i % 3 === 0) for (let k = 0; k < 3; k++) { R(x + 30 + k * 30, 282, 2, 20, '#8a8a92'); R(x + 26 + k * 30, 302, 10, 22, '#c84a4a'); R(x + 28 + k * 30, 304, 6, 4, '#f0a0a0'); } }
      publico(386, .8, ['#c83a2a', '#e8c020', '#f0ece0', '#3a6ab8', '#7a5a3a'], FZ >= 2, 26); escurece(); },
      frente() { particulas(10, ['#1a1a1a'], 10, 0, 2, 40); } },
    porto: { base: '#6a6e74', chao: ['concreto', ['#6a6a6a', '#3a5a7a']], plat: 'conteiner', borda: 'fita', placa: ['PORTO DO MALHADO', '#2a6a9a'], fundo() { faixas(['#6a8aa8', '#7a9ab4', '#8aaac0', '#9ab8c8'], 0, 250); nuvens(.05, 30, '#c8d4e0', 6, 6, '#e8f0f8'); mar(250, 320, ['#2a4a6a', '#3a5a7a', '#4a6a8a'], '#c8d8e8');
      navio(wrap(OFF(.15), W + 500) - 300, 250, 340); for (let i = 0; i < 3; i++) guindaste(wrap(OFF(.35) + i * 380, 380 * 3) - 200, 380, 250, T + i, ['#e8a020', '#c83a2a', '#e8a020'][i]);
      const o = OFF(.6); for (let i = 0; i < 10; i++) for (let r = 0; r < 2 + (i % 3); r++) { const x = Math.round(wrap(o + i * 96, 960) - 96); R(x, 360 - r * 30, 92, 28, ['#c4502a', '#2a6a9a', '#3a8a4a', '#e8a020', '#8a3a6a'][(i + r) % 5]); for (let k = 4; k < 90; k += 8) R(x + k, 362 - r * 30, 3, 24, 'rgba(0,0,0,.2)'); R(x, 360 - r * 30, 92, 2, 'rgba(255,255,255,.3)'); } R(0, 388, W, 2, '#3a3a42'); escurece(); },
      frente() { for (let i = 0; i < 4; i++) { const x = wrap(T * 50 * (i % 2 ? 1 : -.7) + i * 300 - CAM * .2, W + 60) - 30, y = 90 + i * 30 + Math.sin(T * 3 + i) * 10, a = Q(T * 2 + i, 4) % 2; R(x - 8, y + (a ? -3 : 1), 7, 2, '#f0f0f0'); R(x + 1, y + (a ? -3 : 1), 7, 2, '#f0f0f0'); R(x - 2, y, 4, 3, '#e0e0e0'); } if (FZ >= 3) chuva(60); } },
    armazem: { base: '#4a3020', chao: ['madeira', ['#7a5030', '#4a2e14', '#a07040', '#3a2410']], plat: 'caixas', borda: 'fita', placa: ['ARMAZÉM 7 · CACAU DOURADO S.A.', '#5a1a10'], fundo() { R(0, 0, W, FLOOR, '#4a3020'); for (let x = wrap(OFF(.3), 40) - 40; x < W; x += 40) { R(x, 0, 38, FLOOR, '#5a3a24'); R(x, 0, 2, FLOOR, '#3a2414'); R(x + 18, 20 + (x / 40 | 0) % 5 * 40, 4, 3, '#2a1a0a'); }
      for (let i = 0; i < 4; i++) { const x = Math.round(wrap(OFF(.3) + i * 260, 260 * 4) - 260 + 100); R(x, 40, 70, 50, '#2a1a0a'); R(x + 4, 44, 62, 42, '#f8e0a0'); R(x + 33, 44, 4, 42, '#2a1a0a'); A_(.1, () => { for (let k = 0; k < 8; k++) R(x - k * 6, 90 + k * 40, 70 + k * 10, 40, '#fff0c0'); }); }
      for (let i = 0; i < 30; i++) { const k = (T * .04 + hsh(i)) % 1; A_(.6, () => R(wrap(hsh(i * 3) * W + OFF(.3), W), 90 + k * 300, 2, 2, '#fff6d8')); }
      const o = OFF(.6); for (let i = 0; i < 8; i++) { const x = Math.round(wrap(o + i * 130, 1040) - 130); for (let r = 0; r < 4; r++) for (let k = 0; k < 3 - (r > 2 ? 1 : 0); k++) { const sx = x + k * 36 + (r % 2) * 18, sy = 380 - r * 24; R(sx, sy, 34, 22, INK); R(sx + 1, sy + 1, 32, 20, '#c8a070'); R(sx + 1, sy + 1, 32, 4, '#d8b080'); txt('CD', sx + 17, sy + 9, '#5a3a1a'); } }
      R(0, 120, W, 10, '#2a1a0a'); for (let x = wrap(OFF(.8), 220) - 220; x < W; x += 220) { R(x + 100, 130, 2, 40, '#2a2a2a'); R(x + 90, 170, 22, 8, '#3a3a3a'); R(x + 92, 176, 18, 3, FZ >= 3 && Q(T, 9) % 3 === 0 ? '#5a4a2a' : '#fff0a0'); } escurece('#0a0500'); },
      frente() { particulas(26, ['#fff0c0', '#d8c8a0'], 12, 6, 2, 30, 1.05); } },
    farol: { base: '#1a2a1a', chao: ['pedra', ['#5a5a4a', '#6a6a5a', '#7a7a6a', '#3a3a2a']], plat: 'pedra', borda: 'tocha', placa: ['MORRO DE PERNAMBUCO', '#1a2a4a'], fundo() { faixas(['#0a1028', '#101838', '#182048', '#202a58'], 0, 270); estrelas(70); lua(180, 80, 20); nuvens(.05, 60, '#1a2240', 5, 4, '#2a3460');
      mar(270, 340, ['#0a1830', '#102040', '#182848'], '#4a6a9a'); A_(.3, () => { for (let k = 0; k < 6; k++) R(180 - 20 + Math.sin(T * 2 + k) * 4, 276 + k * 10, 40, 2, '#f4f0dc'); }); morros(.25, 380, '#1a2a1a', 120, 5, '#2a3a2a');
      farol(Math.round(wrap(OFF(.3) + 620, W + 300) - 150), 300, T, true); for (let i = 0; i < 6; i++) arvore(wrap(OFF(.55) + i * 200, W + 200) - 80, 386, 90 + (i % 3) * 20, '#1a3a1a', '#0a2a10', '#1a1008');
      for (let i = 0; i < 4; i++) { const x = wrap(OFF(.7) + i * 300, W + 300) - 100; R(x, 340, 60, 50, '#2a2a3a'); R(x - 4, 334, 68, 8, '#3a2a2a'); R(x + 10, 352, 12, 12, '#f8d070'); R(x + 36, 352, 12, 12, FZ >= 2 ? '#1a1a2a' : '#f8d070'); } escurece('#000010'); },
      frente() { for (let i = 0; i < 5; i++) { const k = (T * .05 + i / 5) % 1, x = wrap(i * 300 - CAM * 1.2 + T * 20, W + 300) - 150; A_(.12, () => R(x, 300 + (i % 3) * 40, 260, 30, '#c8d4e8')); } particulas(10, ['#e8ff8a'], -8, 6, 2, 30); } },
    mansao: { base: '#e8e0d0', chao: ['marmore', ['#f4f0e8', '#e0d8c8', '#9a9080']], plat: 'vidro', borda: 'pedestal', placa: ['PRAIA DOS MILIONÁRIOS', '#2a7ab8'], fundo() { faixas(['#4aa8f0', '#5ab4f0', '#6ac0f4', '#80ccf4'], 0, 230); sol(160, 60, 26, '#fffce0', '#fff4a0'); nuvens(.06, 40, '#ffffff', 4, 4);
      mar(230, 300, ['#1a8ac8', '#2a9ad0', '#3aaad8'], '#ffffff'); { const x = Math.round(wrap(OFF(.12) + 700, W + 400) - 200); R(x, 250, 180, 22, '#f0f0f0'); R(x + 20, 236, 120, 14, '#f0f0f0'); R(x + 40, 226, 60, 10, '#e0e0e0'); R(x + 24, 240, 100, 5, '#2a3a5a'); R(x, 268, 180, 4, '#2a6a9a'); txt('LUXO', x + 90, 254, '#2a3a5a'); }
      const o = OFF(.45); for (let i = 0; i < 2; i++) { const x = Math.round(wrap(o + i * 560, 1120) - 280); R(x, 200, 300, 190, '#f8f4ec'); R(x, 200, 300, 8, '#c8c0b0'); R(x + 20, 230, 260, 70, '#5aa8d8'); for (let k = 0; k < 6; k++) R(x + 20 + k * 44, 230, 3, 70, '#f8f4ec'); A_(.4, () => R(x + 30, 236, 80, 10, '#ffffff')); R(x + 100, 160, 200, 40, '#e8e0d0'); R(x + 110, 170, 180, 22, '#4a98c8'); R(x + 20, 320, 120, 70, '#3a3a3a'); }
      for (let i = 0; i < 4; i++) palmeira(wrap(OFF(.6) + i * 260 + 60, W + 260) - 100, 390, 150);
      R(0, 360, W, 30, '#3ac8e8'); for (let i = 0; i < 14; i++) R(wrap(i * 80 + Math.sin(T * 2 + i) * 10 + OFF(.7), W), 364 + (i % 3) * 8, 30, 2, '#a8f0ff'); R(0, 358, W, 3, '#f0f0f0'); escurece('#1a0a2a'); },
      frente() { for (let i = 0; i < 12; i++) { const y = wrap(hsh(i) * H + T * 40, H + 30) - 15, x = wrap(hsh(i * 7) * W * 1.4 - CAM * 1.15 + Math.sin(T * 2 + i) * 30, W + 30) - 15, f = Q(T + i, 5) % 2; R(x, y, f ? 14 : 4, 7, '#3a8a3a'); if (f) R(x + 4, y + 2, 6, 3, '#8ad08a'); } } },
    olivenca: { base: '#e8c88a', chao: ['areia', ['', '#f0d8a0']], plat: 'madeira', borda: 'tocha', placa: ['OLIVENÇA', '#e8602a'], fundo() { faixas(['#58b8f0', '#68c0f0', '#78c8f4', '#90d4f4'], 0, 200); sol(820, 50, 24, '#fffce0', '#fff4a0'); nuvens(.06, 40, '#ffffff', 5, 6);
      const amp = FZ >= 3 ? 1.6 : FZ >= 2 ? 1.3 : 1; for (let r = 0; r < 5; r++) { const y0 = 200 + r * 32; for (let x = 0; x < W; x += 6) { const wx = x - OFF(.15 + r * .1), h = (14 + r * 4) * amp * (.6 + .4 * Math.sin(wx * .02 + T * (1.5 + r * .3) + r)); R(x, y0 - h, 6, h + 32, ['#1a6aa8', '#2a7ab8', '#3a8ac8', '#4aa0d8', '#6ab8e0'][r]); if (Math.sin(wx * .02 + T * (1.5 + r * .3) + r) > .7) R(x, y0 - h, 6, 4, '#ffffff'); } }
      for (let i = 0; i < 2; i++) { const x = wrap(OFF(.3) + i * 500 + T * 30, W + 300) - 150, y = 250 + Math.sin(T * 2 + i) * 10; R(x - 20, y, 40, 4, '#e8602a'); R(x - 4, y - 18, 8, 18, '#1a1a1a'); R(x - 4, y - 24, 8, 7, '#8a5a3a'); }
      for (let i = 0; i < 3; i++) { const x = wrap(OFF(.65) + i * 380, W + 380) - 150; for (let k = 0; k < 5; k++) { R(x + k * 16, 300, 12, 80, ['#e8602a', '#3ab8e8', '#e8c020', '#e84a8a', '#5ac85a'][k]); R(x + k * 16 + 4, 310, 4, 60, '#ffffff'); } R(x - 6, 380, 90, 10, '#7a5a3a'); }
      R(Math.round(wrap(OFF(.65) + 200, W + 380) - 150), 280, 60, 6, '#c83a2a'); escurece(); },
      frente() { particulas(20, ['#ffffff', '#e8f8ff', '#a8e0ff'], -20, 40, 3, 20); } },
    lagoa: { base: '#0a2a2a', chao: ['lama', ['#2a3a20']], plat: 'raiz', borda: 'tocha', placa: ['LAGOA ENCANTADA', '#2a4a2a'], fundo() { faixas(['#0a1a1a', '#102420', '#18302a', '#203a30'], 0, 280); estrelas(40, 160); lua(760, 70, 18);
      for (let i = 0; i < 3; i++) { const x = Math.round(wrap(OFF(.15) + i * 400 + 200, W + 400) - 200); for (let y = 60; y < 300; y += 4) R(x - 12 + Math.sin(y * .1 + T * 6) * 2, y, 24, 4, y % 8 ? '#5ab8c8' : '#8ad8e8'); A_(.3, () => R(x - 30, 290, 60, 20, '#c8f0ff')); }
      R(0, 300, W, 90, '#0a2a2a'); for (let i = 0; i < 30; i++) R(wrap(hsh(i) * W + OFF(.3) + Math.sin(T + i) * 6, W), 304 + hsh(i * 3) * 80, 16, 2, '#2a5a5a'); A_(.35, () => { for (let k = 0; k < 8; k++) R(760 - 15 + Math.sin(T * 2 + k) * 5, 306 + k * 9, 30, 2, '#f4f0dc'); });
      for (let i = 0; i < 9; i++) arvore(wrap(OFF(.5) + i * 130, W + 130) - 60, 330, 220 + (i % 3) * 40, '#1a3a2a', '#0a2a1a', '#1a1008');
      for (let i = 0; i < 5; i++) { const x = wrap(OFF(.7) + i * 240, W + 240) - 80; R(x, 340, 30, 50, '#1a2a1a'); for (let k = 0; k < 6; k++) R(x - 10 + k * 8, 330 - (k % 3) * 10, 6, 20, '#2a4a2a'); }
      A_(.25 + (FZ - 1) * .1, () => { for (let i = 0; i < 6; i++) R(wrap(i * 220 + T * 10 + OFF(.6), W + 300) - 150, 330 + (i % 3) * 20, 240, 26, '#8ab8a0'); }); escurece('#000a05'); },
      frente() { particulas(18, ['#c8ff8a', '#8aff6a'], -10, 8, 3, 40); A_(.12, () => { for (let i = 0; i < 4; i++) R(wrap(i * 300 - CAM * 1.2 + T * 15, W + 300) - 150, 400 + (i % 2) * 30, 300, 40, '#c8e8d8'); }); } },
    rio: { base: '#5a4a2a', chao: ['madeira', ['#8a6a3a', '#4a3018', '#a8885a', '#2a4a5a']], plat: 'barco', borda: 'tocha', placa: ['RIO CACHOEIRA', '#2a5a4a'], fundo() { faixas(['#e8a870', '#e8b880', '#e8c890', '#d8d0a0'], 0, 200); sol(300, 150, 26, '#fff0a0', '#ffc870'); nuvens(.06, 30, '#f0c8a0', 5, 3);
      morros(.12, 220, '#3a6a3a', 60, 8, '#4a7a4a'); for (let i = 0; i < 10; i++) arvore(wrap(OFF(.25) + i * 110, W + 110) - 50, 236, 70, '#2a5a2a', '#1a4a1a');
      R(0, 230, W, 130, '#5a7a6a'); for (let r = 0; r < 10; r++) for (let i = 0; i < 8; i++) { const v = FZ >= 3 ? 120 : FZ >= 2 ? 80 : 50, x = wrap(i * 150 + hsh(r * 7 + i) * 80 + T * v * (1 + r * .1) + OFF(.3 + r * .04), W + 150) - 75; R(x, 236 + r * 12, 30 + (i % 3) * 10, 2, r % 2 ? '#8aaa9a' : '#a8c8b8'); }
      for (let i = 0; i < 3; i++) { const x = wrap(OFF(.45) + i * 380 + Math.sin(T * .5 + i) * 20, W + 380) - 150, y = 300 + Math.sin(T * 2 + i) * 3; R(x, y, 90, 12, '#6a3a1a'); R(x + 6, y + 12, 78, 4, '#4a2410'); R(x + 40, y - 30, 4, 30, '#5a3a20'); R(x + 20, y - 30, 3, 3, '#f0ece0'); }
      for (let i = 0; i < 8; i++) { const x = wrap(OFF(.75) + i * 130, W + 130) - 50; R(x, 360, 8, 30, '#4a2e18'); R(x - 2, 358, 12, 4, '#5a3a20'); } escurece(); },
      frente() { particulas(14, ['#a8d8e8', '#ffffff'], -30, 30, 2, 20); } },
    mangue: { base: '#3a3a2a', chao: ['lama', []], plat: 'raiz', borda: 'tocha', placa: ['MANGUEZAL', '#3a4a1a'], fundo() { faixas(['#c87a4a', '#b8704a', '#a8684a', '#8a5a4a'], 0, 240); sol(700, 180, 30, '#ffc060', '#ff8a3a'); nuvens(.05, 40, '#a8604a', 5, 3, '#e8a070');
      R(0, 240, W, 150, '#3a3a2a'); for (let i = 0; i < 20; i++) R(wrap(hsh(i) * W + OFF(.3), W), 250 + hsh(i * 3) * 130, 20, 2, '#5a5a3a');
      for (let i = 0; i < 10; i++) { const x = Math.round(wrap(OFF(.4) + i * 120, W + 120) - 60), h = 180 + (i % 3) * 30; for (let k = -2; k <= 2; k++) for (let y = 0; y < 60; y += 4) R(x + k * 10 * y / 60 - 2, 390 - y, 4, 4, '#3a2a18'); R(x - 3, 390 - h, 6, h - 60, '#4a3a20'); for (let k = 0; k < 4; k++) R(x - 40 + k * 10, 390 - h - 20 + (k % 2) * 8, 60 - k * 6, 18, k % 2 ? '#2a4a1a' : '#3a5a2a'); }
      for (let i = 0; i < 6; i++) { const x = wrap(OFF(.8) + i * 180 + Math.sin(T + i) * 20, W + 180) - 80, y = 384 - Math.abs(Math.sin(T * 3 + i)) * 4; R(x - 6, y, 12, 6, '#c83a2a'); R(x - 10, y - 2, 4, 4, '#e8502a'); R(x + 6, y - 2, 4, 4, '#e8502a'); } escurece('#0a0500'); },
      frente() { particulas(26, ['#1a1a1a'], 0, 0, 2, 60, 1.0); } },
    fazenda: { base: '#5a7a3a', chao: ['terra', ['#8a5a30', '#5a8a2a']], plat: 'madeira', borda: 'tocha', placa: ['FAZENDA DO CORONEL', '#5a2a10'], fundo() { faixas(FZ >= 3 ? ['#3a1a1a', '#5a2a1a', '#8a3a1a', '#a84a2a'] : ['#e89a5a', '#f0aa6a', '#f4ba7a', '#f8ca8a'], 0, 230); sol(200, 160, 30, '#fff0a0', '#ffc870'); nuvens(.05, 40, '#e8a070', 5, 3, '#f8c890');
      morros(.1, 240, '#4a6a2a', 70, 1, '#5a7a3a'); { const x = Math.round(wrap(OFF(.2) + 600, W + 400) - 200); R(x, 160, 200, 80, '#f0e8d0'); R(x - 10, 140, 220, 24, '#a84a2a'); for (let k = 0; k < 5; k++) { R(x + 16 + k * 38, 180, 18, 30, '#3a5a3a'); } R(x, 210, 200, 6, '#c8c0a8'); }
      const o = OFF(.4); for (let i = 0; i < 2; i++) { const x = Math.round(wrap(o + i * 520, 1040) - 260); R(x, 280, 260, 60, '#5a3a1a'); R(x - 10, 270, 280, 12, '#7a5a3a'); for (let k = 0; k < 26; k++) R(x + k * 10, 284, 8, 4, '#a8701a'); R(x + 8, 340, 6, 50, '#4a2e14'); R(x + 246, 340, 6, 50, '#4a2e14'); txt('BARCAÇA', x + 130, 300, '#f0e0a0'); }
      for (let i = 0; i < 8; i++) { const x = wrap(OFF(.65) + i * 150, W + 150) - 60; arvore(x, 392, 120, '#2a5a2a', '#1a4a1a'); for (let k = 0; k < 3; k++) { R(x - 8 + k * 6, 340 + k * 10, 6, 10, FZ >= 2 && k === 1 ? '#5a3a6a' : '#e8a020'); } }
      if (FZ >= 3) { const x = Math.round(wrap(OFF(.3) + 300, W + 500) - 250), b = Math.round(Math.sin(T * 3) * 4); R(x, 150 + b, 80, 200, '#3a2a1a'); R(x - 20, 180 + b, 120, 60, '#4a3a2a'); R(x + 14, 170 + b, 14, 10, '#ff3a2a'); R(x + 52, 170 + b, 14, 10, '#ff3a2a'); txt('CACAUZILLA', x + 40, 130 + b, '#ff7a5a'); } escurece('#1a0500'); },
      frente() { for (let i = 0; i < 10; i++) { const y = wrap(hsh(i) * H + T * 40, H + 30) - 15, x = wrap(hsh(i * 7) * W * 1.4 - CAM * 1.15 + Math.sin(T * 1.5 + i) * 30, W + 30) - 15; R(x, y, 8, 4, i % 3 ? '#3a7a2a' : '#c8a020'); } if (FZ >= 2) particulas(16, ['#c070ff', '#8a3ab8'], -15, 10, 3, 20); } },
    cabruca: { base: '#1a1020', chao: ['folhas', []], plat: 'raiz', borda: 'tocha', placa: ['CABRUCA · À NOITE', '#3a1a4a'], fundo() { faixas(['#0a0a18', '#100c20', '#18102a', '#201434'], 0, 300); estrelas(30, 120); lua(500, 60, 16);
      for (let L of [[.15, '#140a20', 300], [.35, '#1a1028', 260], [.55, '#22142e', 220]]) for (let i = 0; i < 8; i++) { const x = Math.round(wrap(OFF(L[0]) + i * 140 + hsh(i) * 60, W + 140) - 70); R(x - 10, 390 - L[2], 20, L[2], L[1]); for (let k = 0; k < 4; k++) R(x - 60 + k * 10, 390 - L[2] - 30 + (k % 2) * 12, 120 - k * 20, 26, L[1]); }
      for (let i = 0; i < 20; i++) { const x = wrap(OFF(.6) + i * 70, W + 70) - 30, y = 300 + (i % 4) * 20; R(x, y, 10, 14, FZ >= 2 && i % 2 ? '#6a2a7a' : '#c8901a'); R(x + 2, y + 2, 3, 8, '#ffffff22'); }
      A_(.2 + FZ * .06, () => { for (let i = 0; i < 6; i++) R(wrap(i * 200 + T * 12 + OFF(.6), W + 300) - 150, 320 + (i % 3) * 20, 260, 26, '#8a3ab8'); }); escurece('#05000a'); },
      frente() { particulas(30, ['#c070ff', '#f0d0ff', '#8a3ab8'], -14, 10, 3, 30); } },
    vila: { base: '#e0c890', chao: ['areia', ['', '#d8b880']], plat: 'palafita', borda: 'tocha', placa: ['VILA DE PESCADORES', '#2a5a7a'], fundo() { faixas(['#e88a6a', '#e89a7a', '#e8aa8a', '#e8b89a'], 0, 230); sol(480, 200, 30, '#fff0a0', '#ffb070'); nuvens(.05, 40, '#e8907a', 5, 3, '#f8c0a0'); mar(230, 320, ['#3a5a8a', '#4a6a9a', '#5a7aa8'], '#f8c0a0');
      for (let i = 0; i < 4; i++) { const x = wrap(OFF(.2) + i * 300, W + 300) - 150, y = 280 + Math.sin(T * 1.5 + i) * 3; R(x, y, 60, 10, ['#c83a2a', '#2a7ab8', '#e8c020', '#3a8a4a'][i]); R(x + 28, y - 40, 3, 40, '#5a3a20'); R(x + 31, y - 38, 20, 30, '#f0ece0'); }
      const o = OFF(.5); for (let i = 0; i < 6; i++) { const x = Math.round(wrap(o + i * 190, 190 * 6) - 190); R(x, 290, 120, 70, ['#4aa8a8', '#e8c24c', '#e87a6a', '#7ab86a'][i % 4]); R(x - 6, 280, 132, 12, '#8a4a2a'); R(x + 20, 310, 22, 24, '#3a2a1a'); R(x + 70, 304, 30, 20, '#2a4a6a'); for (let k = 0; k < 4; k++) R(x + 10 + k * 34, 360, 6, 30, '#5a3a20'); }
      for (let i = 0; i < 4; i++) { const x = Math.round(wrap(OFF(.7) + i * 280, W + 280) - 140); R(x, 300, 2, 90, '#5a3a20'); R(x + 100, 300, 2, 90, '#5a3a20'); for (let k = 0; k < 10; k++) for (let j = 0; j < 6; j++) R(x + 2 + k * 10, 306 + j * 10 + Math.sin(k * .5) * 6, 8, 1, '#c8c0a0'); } escurece(); },
      frente() { for (let i = 0; i < 3; i++) { const x = wrap(T * 40 + i * 400 - CAM * .3, W + 60) - 30, y = 100 + i * 25 + Math.sin(T * 3 + i) * 8, a = Q(T * 2 + i, 4) % 2; R(x - 8, y + (a ? -3 : 1), 7, 2, '#f0f0f0'); R(x + 1, y + (a ? -3 : 1), 7, 2, '#f0f0f0'); } particulas(8, ['#ffffff'], -20, 30, 2, 10); } },
    bar: { base: '#5a2a1a', chao: ['xadrez', []], plat: 'mesa', borda: 'pedestal', placa: ['BAR VESÚBIO', '#1a3a5a'], fundo() { R(0, 0, W, FLOOR, '#5a2a1a'); for (let x = wrap(OFF(.3), 60) - 60; x < W; x += 60) { R(x, 0, 2, 260, '#4a1a10'); } R(0, 0, W, 30, '#3a1a0a'); R(0, 260, W, 130, '#7a4a2a'); for (let x = wrap(OFF(.3), 30) - 30; x < W; x += 30) R(x, 262, 2, 128, '#5a3018');
      const o = OFF(.4); for (let r = 0; r < 3; r++) { R(0, 110 + r * 50, W, 6, '#3a2010'); for (let i = 0; i < 30; i++) { const x = Math.round(wrap(o + i * 34 + r * 11, W + 34) - 17), cor = ['#3a7a3a', '#8a3a2a', '#e8c24c', '#2a4a6a', '#c8c8c8'][(i + r) % 5]; R(x, 80 + r * 50, 10, 30, INK); R(x + 1, 82 + r * 50, 8, 28, cor); R(x + 3, 74 + r * 50, 4, 8, cor); R(x + 2, 86 + r * 50, 2, 10, '#ffffff55'); } }
      { const x = Math.round(wrap(o + 400, W + 400) - 200); R(x - 80, 30, 160, 34, INK); R(x - 78, 32, 156, 30, '#1a3a5a'); txt('VESÚBIO · DESDE 1919', x, 42, '#e8c24c'); }
      for (let i = 0; i < 4; i++) { const x = Math.round(wrap(OFF(.6) + i * 260, W + 260) - 130), a = Q(T * (FZ >= 3 ? 3 : 1.5), 8) % 4; R(x - 1, 0, 2, 40, '#2a2a2a'); R(x - 6, 40, 12, 8, '#3a3a3a'); for (let k = 0; k < 2; k++) R(x - (a % 2 ? 40 : 4), 44, a % 2 ? 80 : 8, 3, '#4a3a2a'); R(x - 4, 48, 8, 6, '#fff0a0'); }
      R(0, 330, W, 20, '#3a1a0a'); R(0, 326, W, 6, '#a87a4a'); for (let i = 0; i < 10; i++) { const x = wrap(OFF(.7) + i * 110, W + 110) - 50; R(x, 350, 6, 40, '#2a1a0a'); R(x - 8, 346, 22, 6, '#c83a2a'); } publico(318, .7, ['#f0ece0', '#3a3a3a', '#8a5a3a', '#2a4a6a'], FZ >= 2, 16); escurece('#0a0500'); },
      frente() { A_(.2, () => { for (let i = 0; i < 6; i++) { const k = (T * .1 + i / 6) % 1; R(wrap(i * 180 - CAM * 1.1 + Math.sin(T + i) * 20, W + 100) - 50, 300 - k * 260, 40 + k * 40, 12, '#c8c8c0'); } }); } },
    palacio: { base: '#c8c0a8', chao: ['pedra', ['#9a9a8a', '#b8b8a8', '#a8a898', '#6a6a5a']], plat: 'pedra', borda: 'fita', placa: ['PALÁCIO PARANAGUÁ', '#1a4a2a'], fundo() { faixas(['#7ab0d8', '#8abcdc', '#9ac8e0', '#aad4e4'], 0, 220); nuvens(.06, 30, '#ffffff', 5, 4);
      { const x = Math.round(W / 2 + OFF(.3) - 300); R(x, 80, 600, 230, '#f0e8c8'); R(x - 10, 66, 620, 18, '#d8d0b0'); R(x + 220, 30, 160, 40, '#e8e0c0'); R(x + 270, 10, 60, 22, '#d8d0b0'); for (let k = 0; k < 10; k++) { R(x + 20 + k * 60, 100, 16, 180, '#f8f4e0'); R(x + 18 + k * 60, 96, 20, 6, '#d8d0b0'); R(x + 40 + k * 60, 130, 20, 40, '#3a5a7a'); R(x + 40 + k * 60, 200, 20, 40, '#3a5a7a'); } R(x + 250, 220, 100, 90, '#5a3a20'); txt('PALÁCIO PARANAGUÁ', x + 300, 72, '#5a4a2a'); }
      for (let i = 0; i < 8; i++) { const x = Math.round(wrap(OFF(.45) + i * 140, W + 140) - 70); R(x, 160, 3, 150, '#3a3a3a'); R(x + 3, 162, 40, 26, ['#1a8a3a', '#e8c020', '#2a4a9a'][i % 3]); R(x + 3, 162 + 26, 40, 2, INK); }
      publico(330, .65, ['#c83a2a', '#f0ece0', '#e8c020', '#2a4a9a', '#3a8a4a'], true, 40); for (let i = 0; i < 8; i++) { const x = Math.round(wrap(OFF(.65) + i * 140 + 20, W + 140) - 70); R(x, 280 + (i % 2) * 6, 2, 40, '#5a3a20'); R(x - 20, 270 + (i % 2) * 6, 42, 14, '#f0ece0'); txt(['VOTE', 'FORA', '#ILHEUS', 'POVO'][i % 4], x + 1, 273 + (i % 2) * 6, '#c83a2a'); }
      { const x = Math.round(W / 2 + OFF(.75)); R(x - 80, 340, 160, 50, '#c83a2a'); R(x - 80, 340, 160, 4, '#e8c24c'); for (let k = 0; k < 4; k++) R(x - 60 + k * 40, 320, 6, 20, '#3a3a3a'); } escurece(); },
      frente() { for (let i = 0; i < 14; i++) { const y = wrap(hsh(i) * H + T * 45, H + 30) - 15, x = wrap(hsh(i * 7) * W * 1.4 - CAM * 1.15 + Math.sin(T * 2 + i) * 30, W + 30) - 15, f = Q(T + i, 5) % 2; R(x, y, f ? 12 : 3, 8, '#f0ece0'); if (f) R(x + 2, y + 2, 4, 4, '#c83a2a'); } } },
    aeroporto: { base: '#3a3a40', chao: ['pista', []], plat: 'metal', borda: 'cone', placa: ['AEROPORTO JORGE AMADO', '#2a3a5a'], fundo() { faixas(['#2a2a5a', '#4a3a6a', '#8a4a6a', '#d86a5a', '#f8a86a'], 0, 260); sol(780, 250, 26, '#ffd070', '#ff8a3a'); estrelas(20, 90); nuvens(.05, 60, '#6a4a6a', 4, 6, '#a86a6a');
      predios(.12, 270, 44, ['#2a2040', '#3a2a50'], '#ffd070', 12, 50, 60); { const x = Math.round(wrap(OFF(.3) + 200, W + 400) - 200); R(x, 140, 30, 250, '#8a8e96'); R(x - 30, 110, 90, 40, '#3a4a5a'); R(x - 26, 116, 82, 20, '#8ad0f0'); R(x + 13, 90, 4, 20, '#3a3a3a'); R(x + 11, 86, 8, 6, Q(T, 2) % 2 ? '#ff3a2a' : '#5a1a10'); }
      { const k = (T * .06) % 1, x = W + 200 - k * (W + 600), y = 120 - k * 40; R(x, y, 120, 16, '#f0f0f0'); R(x + 20, y - 12, 50, 12, '#f0f0f0'); R(x + 100, y - 18, 20, 18, '#c83a2a'); for (let i = 0; i < 6; i++) R(x + 10 + i * 14, y + 4, 6, 4, '#3a5a7a'); }
      { const x = Math.round(wrap(OFF(.55) + 500, W + 600) - 300); R(x, 310, 260, 40, '#f0f0f0'); R(x + 20, 296, 60, 14, '#f0f0f0'); R(x + 200, 260, 40, 50, '#2a5a9a'); R(x + 80, 330, 160, 10, '#d8d8d8'); for (let i = 0; i < 12; i++) R(x + 10 + i * 18, 320, 8, 6, '#3a5a7a'); R(x + 40, 350, 10, 20, '#3a3a3a'); R(x + 200, 350, 10, 20, '#3a3a3a'); }
      for (let i = 0; i < 12; i++) { const x = wrap(OFF(.8) + i * 90, W + 90) - 45, on = (Q(T, 6) + i) % 4 === 0; R(x, 384, 6, 6, on ? '#5ac8ff' : '#2a5a8a'); } escurece('#000010'); },
      frente() { for (let i = 0; i < 10; i++) { const x = wrap(-T * 900 + i * 230 - CAM * 1.2, W + 200) - 100, y = 60 + i * 40; A_(.25, () => R(x, y, 80, 2, '#ffffff')); } } },
    cassino: { base: '#2a0a1a', chao: ['carpete', ['#7a1a2a', '#e8c24c']], plat: 'mesa', borda: 'pedestal', placa: ['CASSINO DA ILHA', '#5a0a2a'], fundo() { R(0, 0, W, FLOOR, '#2a0a1a'); for (let x = wrap(OFF(.3), 50) - 50; x < W; x += 50) { R(x, 0, 25, FLOOR, '#320c20'); } R(0, 0, W, 40, '#1a0510');
      for (let i = 0; i < 5; i++) { const x = Math.round(wrap(OFF(.35) + i * 240, W + 240) - 120); R(x - 1, 0, 2, 50, '#e8c24c'); for (let k = 0; k < 5; k++) R(x - 40 + k * 8, 50 + k * 4, 80 - k * 16, 6, '#e8c24c'); for (let k = 0; k < 6; k++) { const on = (Q(T, 6) + k) % 3; R(x - 34 + k * 12, 76, 4, 6, on ? '#fff4a0' : '#a88a3a'); } A_(.08, () => disco(x, 90, 60, '#fff0a0')); }
      { const x = Math.round(W / 2 + OFF(.4)); R(x - 140, 110, 280, 40, INK); R(x - 138, 112, 276, 36, '#5a0a2a'); for (let k = 0; k < 34; k++) R(x - 134 + k * 8, 114, 4, 4, (Q(T, 8) + k) % 2 ? '#fff4a0' : '#c83a2a'); for (let k = 0; k < 34; k++) R(x - 134 + k * 8, 140, 4, 4, (Q(T, 8) + k + 1) % 2 ? '#fff4a0' : '#c83a2a'); txt('A BANCA SEMPRE GANHA', x, 124, '#fff4a0', { s: 1 }); }
      const o = OFF(.6); for (let i = 0; i < 9; i++) { const x = Math.round(wrap(o + i * 110, 990) - 110); R(x, 250, 70, 140, INK); R(x + 2, 252, 66, 136, ['#c83a2a', '#2a4a9a', '#8a2a8a'][i % 3]); R(x + 8, 270, 54, 40, '#1a1a1a'); for (let k = 0; k < 3; k++) R(x + 12 + k * 18, 276, 14, 28, '#f0ece0'); for (let k = 0; k < 3; k++) txt(['7', '$', 'C'][(Q(T, 6) + k + i) % 3], x + 19 + k * 18, 284, '#c83a2a'); R(x + 8, 256, 54, 10, (Q(T, 4) + i) % 2 ? '#fff4a0' : '#e8a020'); R(x + 66, 290, 6, 30, '#c8c8c8'); }
      publico(380, .8, ['#1a1a1a', '#f0ece0', '#c83a2a', '#5a0a2a'], FZ >= 2, 20); escurece('#0a0005'); },
      frente() { particulas(16, ['#e8c24c', '#fff4a0', '#c83a2a'], 30, 0, 3, 20); } },
    fabrica: { base: '#1a1414', chao: ['grade', ['#3a3a42', '#e8502a']], plat: 'metal', borda: 'fita', placa: ['FÁBRICA DA FIRMA', '#3a3a3a'], fundo() { faixas(['#1a0a0a', '#2a1010', '#3a1810', '#5a2010'], 0, 300); for (let i = 0; i < 30; i++) A_(.5, () => R(wrap(hsh(i) * W + OFF(.1), W), hsh(i * 3) * 200, 3, 3, '#ff8a3a'));
      for (let i = 0; i < 6; i++) { const x = Math.round(wrap(OFF(.2) + i * 190, W + 190) - 90); R(x, 60, 40, 330, '#2a2a30'); R(x - 4, 56, 48, 8, '#3a3a42'); for (let y = 80; y < 380; y += 30) R(x, y, 40, 3, '#c83a2a'); for (let k = 0; k < 4; k++) { const ph = (T * .4 + k / 4 + i * .1) % 1; A_(.5 * (1 - ph), () => R(x - 10 - ph * 30, 40 - ph * 100, 60 + ph * 50, 20, '#3a3030')); } }
      for (let r = 0; r < 4; r++) R(0, 160 + r * 50, W, 10, ['#5a5e66', '#4a4e56'][r % 2]); for (let x = wrap(OFF(.4), 160) - 160; x < W; x += 160) { R(x, 160, 10, 230, '#4a4e56'); R(x + 60, 210, 30, 30, '#5a5e66'); disco(x + 75, 225, 10, '#8a8e96'); }
      const o = OFF(.6); R(0, 330, W, 16, '#2a2a30'); for (let x = wrap(o + T * 60, 30) - 30; x < W; x += 30) R(x, 332, 14, 4, '#5a5e66'); for (let i = 0; i < 6; i++) { const x = wrap(o + T * 60 + i * 180, W + 180) - 90; R(x, 312, 26, 20, '#5a3a1a'); txt('CD', x + 13, 318, '#e8c24c'); }
      for (let i = 0; i < 3; i++) maquinaCacau(wrap(OFF(.75) + i * 360 + 100, W + 360) - 180, 390); if (FZ >= 2) A_(.2 + .1 * Math.sin(T * 6), () => R(0, 0, W, FLOOR - 50, '#ff3a1a')); },
      frente() { particulas(30, ['#ff8a3a', '#ffe070', '#e8502a'], -50, 10, 3, 20); } },
    laboratorio: { base: '#1a2a38', chao: ['tech', ['#5af0ff']], plat: 'metal', borda: 'fita', placa: ['LABORATÓRIO · ACESSO RESTRITO', '#1a3a4a'], fundo() { R(0, 0, W, FLOOR, '#1a2a38'); for (let x = wrap(OFF(.3), 80) - 80; x < W; x += 80) { R(x, 0, 78, FLOOR, '#1e3040'); R(x, 0, 2, FLOOR, '#14202c'); for (let y = 40; y < 380; y += 60) R(x + 10, y, 58, 2, '#2a4050'); }
      const o = OFF(.45); for (let i = 0; i < 5; i++) { const x = Math.round(wrap(o + i * 220, 1100) - 220); R(x, 140, 80, 250, INK); R(x + 4, 150, 72, 230, '#0a3a3a'); R(x + 4, 150 + 20, 72, 210, FZ >= 3 ? '#3a8a3a' : '#1a7a6a'); for (let k = 0; k < 6; k++) { const ph = (T * .5 + k / 6 + i * .2) % 1; R(x + 14 + (k * 11) % 50, 370 - ph * 200, 4, 4, '#8affd8'); } R(x - 4, 130, 88, 14, '#5a5e66'); R(x - 4, 380, 88, 10, '#5a5e66'); if (i % 2) { R(x + 24, 210, 32, 60, '#0a2a2a'); R(x + 30, 214, 20, 18, '#3a5a5a'); R(x + 34, 220, 4, 4, '#ff3a2a'); R(x + 42, 220, 4, 4, '#ff3a2a'); } }
      for (let i = 0; i < 4; i++) { const x = Math.round(wrap(OFF(.3) + i * 280 + 140, W + 280) - 140); R(x, 30, 120, 80, INK); R(x + 4, 34, 112, 72, '#0a1a10'); for (let k = 0; k < 6; k++) R(x + 8, 40 + k * 10, 20 + hsh(k + Q(T, 3) + i) * 80, 4, '#3aff6a'); }
      for (let i = 0; i < 2; i++) { const x = Math.round(wrap(OFF(.7) + i * 520 + 260, W + 520) - 260); R(x - 10, 300, 20, 90, '#5a5e66'); for (let k = 0; k < 8; k++) R(x - 14, 300 + k * 10, 28, 4, '#c87a2a'); disco(x, 290, 18, '#8a8e96'); if (Q(T, 10) % 3 === 0 || FZ >= 3) for (let k = 0; k < 10; k++) R(x + (hsh(k + Q(T, 10)) - .5) * 80, 290 - k * 6, 4, 4, '#bff6ff'); } escurece('#000a10'); },
      frente() { particulas(10, ['#bff6ff', '#ffffff'], 60, 0, 2, 10); } },
    iate: { base: '#0c182c', chao: ['conves', []], plat: 'vidro', borda: 'pedestal', placa: ['IATE DO DELEGADO', '#0a1a3a'], fundo() { faixas(['#05081a', '#0a1028', '#101838'], 0, 260); estrelas(60); lua(700, 60, 16); nuvens(.05, 40, '#141c34', 6, 8, '#1c2848');
      mar(260, 390, ['#050a18', '#08101e', '#0a1426', '#0c182c'], '#3a5a8a'); predios(.08, 266, 60, ['#0a0e1a', '#10141e'], '#f8d070', 22, 40, 40); for (let i = 0; i < 20; i++) A_(.5, () => R(wrap(hsh(i) * W + OFF(.08), W), 270 + (i % 4) * 8, 2, 6, '#f8d070'));
      const o = OFF(.5); R(0, 250, W, 6, '#c8c8d0'); for (let x = wrap(o, 50) - 50; x < W; x += 50) R(x, 256, 3, 130, '#a8a8b0'); { const x = Math.round(W / 2 + o); R(x - 160, 230, 320, 160, '#e8e8f0'); R(x - 150, 250, 300, 40, '#1a2a4a'); for (let k = 0; k < 8; k++) R(x - 146 + k * 38, 254, 30, 32, FZ >= 2 && k % 3 === 0 ? '#0a1020' : '#f8d070'); R(x - 2, 120, 4, 110, '#c8c8d0'); for (let k = 0; k < 12; k++) R(x - 2 - k * 12, 130 + k * 8, 3, 3, '#a8a8b0'); }
      if (FZ >= 2) { const a = Math.sin(T * 1.5) * 4; A_(.15, () => R(0, 0, W, FLOOR, '#000000')); c.save(); c.globalCompositeOperation = 'lighter'; A_(.15, () => { for (let k = 0; k < 6; k++) R(W / 2 + a * 20 - 40 - k * 20, 60 + k * 50, 80 + k * 40, 50, '#c8d8ff'); }); c.restore(); } escurece('#000005'); },
      frente() { chuva(FZ >= 3 ? 110 : FZ >= 2 ? 70 : 30, 'rgba(180,200,240,.5)'); } },
    torre: { base: '#1a1418', chao: ['aco', []], plat: 'metal', borda: 'fita', placa: ['TORRE DA FIRMA · ÚLTIMO ANDAR', '#3a0a0a'], fundo() { faixas(['#0a0a14', '#141020', '#20142a', '#3a1a2a', '#5a2020'], 0, 300); if (Q(T, 10) % 37 === 0 || (FZ >= 3 && Q(T, 10) % 17 === 0)) { R(0, 0, W, 300, 'rgba(255,255,255,.25)'); let x = 200 + hsh(Q(T, 1)) * 500, y = 0; for (let k = 0; k < 10; k++) { const nx = x + (hsh(k + Q(T, 1)) - .5) * 60; R(Math.min(x, nx), y, Math.abs(nx - x) + 4, 30, '#e8f0ff'); x = nx; y += 30; } }
      nuvens(.05, 30, '#1a1424', 7, 10, '#2a2034'); predios(.12, 330, 77, ['#0a0810', '#120c18', '#0e0a14'], '#f8a050', 22, 140, 50); for (let i = 0; i < 10; i++) { const x = wrap(hsh(i) * W + OFF(.12), W); for (let k = 0; k < 4; k++) { const ph = (T * .5 + k / 4 + i * .1) % 1; A_(.6 * (1 - ph), () => R(x - 10 - ph * 10, 300 - ph * 100, 20 + ph * 20, 12, k % 2 ? '#3a2a2a' : '#5a3a2a')); } R(x - 6, 320, 12, 10, Q(T + i, 8) % 2 ? '#ff8a3a' : '#ffe070'); }
      const o = OFF(.5); for (let x = wrap(o, 200) - 200; x < W; x += 200) { R(x, 120, 12, 270, '#3a3e46'); for (let y = 130; y < 390; y += 40) { for (let s = 0; s < 10; s++) R(x + 12 + s * 19, y + s * 4, 4, 4, '#3a3e46'); } } R(0, 120, W, 10, '#3a3e46');
      { const x = Math.round(wrap(OFF(.65) + 600, W + 400) - 200); R(x - 30, 200, 60, 190, '#2a2e36'); R(x - 24, 210, 48, 60, '#1a1a22'); R(x - 20, 214, 40, 52, FZ >= 2 ? '#ff3a2a' : '#5af0ff'); txt('MOTOR', x, 280, '#e8c24c'); for (let k = 0; k < 6; k++) R(x - 40 + (k % 2) * 76, 300 + k * 12, 8, 8, Q(T * 2 + k, 4) % 2 ? '#5af0ff' : '#1a4a5a'); } escurece('#100000'); },
      frente() { chuva(FZ >= 3 ? 120 : 70, 'rgba(200,180,220,.45)', 800, .35); particulas(14, ['#ff8a3a', '#ffe070'], -60, -20, 2, 20); } }
  };

  function desenharFundo(ctx, camera, time, arena) {
    if (!skin) return false; X = ctx; c = ctx; registrar();
    const k = CH[skin.slug], ar = ARENAS[k?.arena]; if (!ar) return false;
    CAM = camera; T = time; HOME = arena?.homeX ?? (camera + W / 2); FZ = chefe?.phase || 1;
    c.save(); c.imageSmoothingEnabled = false;
    // a luta no LUGAR do vilão (pedido da Andrea, 2026-12-11): o motor manda a cena e o centro em window.MotorArena
    const M = window.MotorArena, lugar = M && M.slug === skin.slug && M.cena != null && window.Art?.drawScene, b = (window.ArenaC1Info?.limites(skin.kit) || window.WorldData?.arenaBounds?.[skin.kit]) || [-430, 430];
    let foi = false; if (lugar) try { window.Art.drawScene(ctx, M.cena, Math.round(M.centro - HOME + camera), time); try { window.ArenaRuina?.fundo(c, ruinaO(M)); } catch (e) {} /* sem escurecer fora da cerca; o lugar quebra a cada fase */ const oP = { ...ruinaO(M), arena: k.arena, b, placa: ar.placa }; try { window.ArenaRuina?.palco?.(c, oP); } catch (e) {} for (const bb of b) window.CercaArena?.(c, HOME + bb - camera, FLOOR + 2, 1, M.cor, time); try { window.ArenaRuina?.placaLugar?.(c, oP); } catch (e) {} foi = true; } catch (e) { foi = false; }
    if (!foi) { R(0, 0, W, FLOOR, ar.base || '#2a2a30');
    try { ar.fundo(); } catch (e) { console.warn('[ilheus-c1] arena', k.arena, e); }
    // o nome do lugar numa placa pendurada no alto, que se mexe com o fundo
    if (ar.placa) { const x = Math.round(W / 2 + OFF(.4) % 10); R(x - 1, 0, 2, 124, '#2a2a2a'); placa(x, 124, ar.placa[0], ar.placa[1], '#fff4c0'); }
    CHAO[ar.chao[0]]?.(ar.chao[1] || []);
    bordas(ar.borda, b); }
    const PL = (window.ArenaC1Info?.plataformas(skin.kit) || window.WorldData?.arenaPlatforms?.[skin.kit]) || [];
    for (const [px0, py, pw] of PL) { const x = Math.round(HOME + px0 - camera); if (x > W + 10 || x + pw < -10) continue; plataforma(ar.plat, x, py, pw); }
    c.restore(); return true;
  }
  const ruinaO = (M) => ({ camera: CAM, home: HOME, fz: FZ, t: T, cor: M.cor || '#ffd24a', slug: skin.slug, arena: CH[skin.slug]?.arena, meia: M.meia || 430, lite: !!window.Graphics?.isLite?.() });
  function frente(ctx, camera, time, arena) {
    if (!skin) return; try { const e0 = MS?.e, K0 = LORE()[skin.slug] || {}; if (e0) extrasChefe(ctx, e0.x - camera, e0.y, (K0.alto || 88) * (K0.escala || 1.3) * (skin.corpo || 1)); escuroFrente(ctx, camera); } catch (e) {} c = ctx; const ar = ARENAS[CH[skin.slug]?.arena];
    CAM = camera; T = time; HOME = arena?.homeX ?? (camera + W / 2); FZ = chefe?.phase || 1;
    const M = window.MotorArena; if (M && M.slug === skin.slug && M.cena != null) { c.save(); try { c.translate(0, 0); window.ArenaRuina?.frente(c, ruinaO(M)); } catch (e) {} c.restore(); return; }
    if (!ar?.frente) return;
    c.save(); c.imageSmoothingEnabled = false; try { ar.frente(); } catch (e) {} c.restore();
  }

  /* ======================================================================
     LUTAS DIFERENTES (pedido da Andrea, 2026-12-12: "quero também lutas diferentes por meio de minigames, fugas e etc").
     Tudo dentro do motor da C1 (mesmos poderes, mesma barra, mesma interface); o que muda é a regra da luta:
       · horda (Vereador, General): a guarda do chefe só cai quando a leva de capangas morre; aí ele fica tonto e apanha.
       · fuga (Zé do Moto-Táxi, Barqueiro): ele foge quando você chega perto; só apanha quando tropeça no próprio rastro.
       · guindaste (Capitã): ela sobe no guindaste e despeja contêiner no seu pé; quando desce, fica tonta.
       · cofre (Contador) e terminal (Turbina): o chefe está protegido; bata no cofre / no terminal para abrir a guarda.
       · escuro (Lauro): o iate apaga as luzes; só a sua lanterna e os relâmpagos mostram onde ele está.
     ====================================================================== */
  const MODO = { vereador: 'horda', general: 'horda', ze: 'fuga', barqueiro: 'fuga', capita: 'guindaste', contador: 'cofre', turbina: 'cofre', lauro: 'escuro' };
  const HORDA = { vereador: [['c3i_seguranca', 'anda'], ['c3i_capanga', 'anda'], ['c3i_mafioso', 'thug', 'pistol']], general: [['c3i_soldado', 'thug', 'carbine'], ['c3i_soldado', 'anda'], ['c3i_capanga2', 'rat']] };
  let MS = null, ULT = null;
  const tela = (A, s, cor) => A.floating?.(A.player.x, A.player.y - 130, s, cor || '#ffe070');
  function trava(e, s = .25) { e.damageLock = Math.max(e.damageLock || 0, s); }
  function tonto(e, A, seg, msg) { e.state = 'recover'; e.stateTimer = seg; e.damageLock = 0; A.tremor?.(6); A.fx?.(e.x, e.y - 60, '#fff6a0', 18, 140); if (msg) tela(A, msg, '#a8ff8a'); }
  let ULT_A = null;
  function passo(dt, A, e) { ULT_A = A;
    if (!skin || !e || e.hp <= 0) return; const modo = MODO[skin.slug]; ULT = A; if (!modo) return;
    if (!MS || MS.e !== e) MS = { e, modo, t: 0, leva: 0, escudo: modo === 'horda' || modo === 'cofre', estado: 'chao', tt: modo === 'guindaste' ? 9 : 0, prox: 6, objs: [], flash: 0 };
    const M = MS, b = A.arena?.bounds || [e.x - 430, e.x + 430], P = A.player; M.t += dt; M.flash = Math.max(0, M.flash - dt);
    if (modo === 'horda') {
      const vivos = A.minions().filter((m) => m.summoned && !m.dead && m.horda).length;
      if (M.escudo) { trava(e); if (!vivos) { if (M.leva > 0) { M.escudo = false; M.aberto = 9; tonto(e, A, 3.2, 'A GUARDA CAIU! BATE AGORA!'); } else M.chama = (M.chama ?? 1.2) - dt; }
        if (!vivos && M.escudo && M.chama <= 0) { M.chama = null; M.leva++; const L = HORDA[skin.slug] || HORDA.vereador, n = 2 + Math.min(3, M.leva + (e.phase || 1) - 1);
          for (let i = 0; i < n; i++) { const [arte, tipo, arma] = L[i % L.length], x = i % 2 ? b[1] - 40 - i * 18 : b[0] + 40 + i * 18, hp = 46 + (e.phase || 1) * 10;
            const m = A.capanga?.({ x, type: tipo === 'thug' ? 'thug' : tipo === 'rat' ? 'rat' : 'doodle', kind: tipo === 'anda' ? 0 : 1, arteC2: arte, weapon: arma, tier: Math.min(4, 1 + (e.phase || 1)), hp, max: hp, damage: 8 + (e.phase || 1) * 2, speed: tipo === 'rat' ? 120 : 70, range: 160, life: 999, dir: i % 2 ? -1 : 1, provocation: skin.slug === 'general' ? 'SIM, SENHOR GENERAL!' : 'VOTE NO HOMEM!' }); if (m) m.horda = 1; }
          tela(A, 'LEVA ' + M.leva + '! DERRUBE TODOS PRA ABRIR A GUARDA', '#ffb070'); A.beep?.(160, .2, 'sawtooth', .03); } }
      else { M.aberto -= dt; if (M.aberto <= 0) { M.escudo = true; M.chama = .6; tela(A, 'A GUARDA FECHOU! VEM MAIS GENTE', '#ff8a6a'); } } }
    else if (modo === 'cofre') {
      const alvo = A.minions().find((m) => m.cofre && !m.dead);
      if (M.escudo) { trava(e); if (!alvo) { if (M.criou) { M.escudo = false; M.criou = false; M.aberto = 10; tonto(e, A, 3, skin.slug === 'contador' ? 'O COFRE ABRIU! O DINHEIRO SUMIU! BATE NELE!' : 'TERMINAL HACKEADO! O ESCUDO CAIU!'); } else { const x = e.x < (b[0] + b[1]) / 2 ? b[1] - 70 : b[0] + 70, hp = 70 + (e.phase || 1) * 15;
          const m = A.capanga?.({ x, type: 'doodle', kind: 0, hp, max: hp, damage: 3, speed: 0, range: 0, life: 999, dir: 1, provocation: skin.slug === 'contador' ? 'CLIQUE... CLIQUE...' : 'ACESSO NEGADO', arteC2: 'c3_cofre', arteC2fn: (ctx, mm, t) => desenharCofre(ctx, mm, t, skin.slug) }); if (m) { m.cofre = 1; M.criou = true; tela(A, skin.slug === 'contador' ? 'ELE TÁ PROTEGIDO! ARROMBE O COFRE!' : 'ESCUDO DE DRONE! QUEBRE O TERMINAL!', '#ffe070'); } } } }
      else { M.aberto -= dt; if (M.aberto <= 0) { M.escudo = true; tela(A, 'A GUARDA FECHOU DE NOVO!', '#ff8a6a'); } } }
    else if (modo === 'fuga') {
      M.prox -= dt; const perto = Math.abs(P.x - e.x) < 190;
      if (e.state !== 'recover') { trava(e, .1); if (perto) { const d = P.x < e.x ? 1 : -1, alvoX = d > 0 ? b[1] - 50 : b[0] + 50; e.x += clamp(alvoX - e.x, -1, 1) * 420 * dt; if (Math.abs(alvoX - e.x) < 6) { e.x = d > 0 ? b[0] + 60 : b[1] - 60; A.fx?.(e.x, e.y - 40, '#ffffff', 14, 120); } if (Math.random() < dt * 4) A.fx?.(e.x - d * 20, e.y - 6, '#d8c8a8', 4, 60); }
        if (M.prox <= 0) { M.prox = 7 - Math.min(2, (e.phase || 1)); tonto(e, A, 2.6, skin.slug === 'ze' ? 'O PNEU FUROU! ALCANCE ELE!' : 'O BARCO ENCALHOU! ALCANCE ELE!'); } } }
    else if (modo === 'guindaste') {
      M.tt -= dt;
      if (M.estado === 'chao' && M.tt <= 0 && e.state !== 'recover') { M.estado = 'sobe'; M.tt = 7 + (e.phase || 1); M.drop = .6; tela(A, 'ELA SUBIU NO GUINDASTE! CUIDADO COM OS CONTÊINERES', '#ffb070'); }
      if (M.estado === 'sobe') { trava(e); e.state = 'firing'; e.stateTimer = .3; M.drop -= dt;
        if (M.drop <= 0) { M.drop = Math.max(.55, 1.1 - (e.phase || 1) * .15); const x = clamp(P.x + (Math.random() - .5) * 60, b[0] + 30, b[1] - 30); A.mina?.(x, 'c3areia', .8, 54); A.tiro?.({ type: 'enemyBullet', dono: DONO, variante: 'saco', x, y: -40, vx: 0, vy: 520, delay: .35, damage: 16, life: 2 }); }
        if (M.tt <= 0) { M.estado = 'chao'; M.tt = 11; tonto(e, A, 3, 'ELA DESCEU TONTA! BATE AGORA!'); A.tremor?.(10); } } }
    else if (modo === 'escuro') { M.prox -= dt; if (M.prox <= 0) { M.prox = 4 + Math.random() * 4; M.flash = .18; A.beep?.(70, .3, 'sawtooth', .04); } M.px = P.x; M.py = P.y; M.ex = e.x; M.ey = e.y; }
  }
  function desenharCofre(ctx, m, t, slug) { const c0 = c; c = ctx; const x = Math.round(m.x), y = Math.round(m.y), pisca = m.hit > 0;
    if (slug === 'contador') { R(x - 26, y - 56, 52, 56, INK); R(x - 24, y - 54, 48, 52, pisca ? '#ffffff' : '#5a5e66'); R(x - 24, y - 54, 48, 4, '#8a8e96'); R(x - 20, y - 48, 40, 40, '#4a4e56'); R(x - 6, y - 36, 12, 12, '#c8a040'); R(x - 2, y - 32, 4, 4, INK); for (let k = 0; k < 4; k++) R(x + 12, y - 44 + k * 8, 4, 4, '#2a2e36'); txt('$', x, y - 66 + Math.round(Math.sin(t * 4) * 2), '#e8c24c', { s: 2 }); }
    else { R(x - 20, y - 70, 40, 70, INK); R(x - 18, y - 68, 36, 66, pisca ? '#ffffff' : '#2a3a4a'); R(x - 14, y - 62, 28, 22, '#0a1a10'); for (let k = 0; k < 4; k++) R(x - 12, y - 58 + k * 5, 6 + ((Math.floor(t * 6) + k) % 4) * 5, 2, '#3aff6a'); R(x - 12, y - 32, 24, 6, Math.floor(t * 3) % 2 ? '#ff3a2a' : '#5a1a1a'); R(x - 2, y - 84, 4, 14, '#8a8e96'); R(x - 6, y - 88, 12, 4, Math.floor(t * 4) % 2 ? '#ff3a2a' : '#8a2a2a'); }
    R(x - 16, y - 92 - 6, 32, 4, '#1a1010'); R(x - 15, y - 97, 30 * clamp(m.hp / (m.max || 1), 0, 1), 2, '#e8c24c'); c = c0; }
  // escudo em volta do chefe (horda e cofre) e o guindaste com a Capitã lá em cima
  function extrasChefe(ctx, x, y, alto) { const M = MS; if (!M || !skin || M.e?.hp <= 0) return; const c0 = c; c = ctx; const T2 = performance.now() / 1000;
    if (M.escudo) { const r = Math.round(alto * .62), cy = y - alto * .5, rx = r * .78; for (let j = -r; j <= r; j += 4) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / r) ** 2))); R(x - w, cy + j, w * 2, 4, 'rgba(120,200,255,.10)'); R(x - w - 2, cy + j, 4, 4, 'rgba(170,230,255,.7)'); R(x + w - 2, cy + j, 4, 4, 'rgba(170,230,255,.7)'); }
      for (let a = 0; a < 6; a++) { const an = a / 6 * TAU + T2 * 1.6; R(Math.round(x + Math.cos(an) * rx) - 3, Math.round(cy + Math.sin(an) * r) - 3, 6, 6, '#ffffff'); } txt(M.modo === 'cofre' ? (skin.slug === 'contador' ? 'PROTEGIDO PELO COFRE' : 'ESCUDO DE DRONE') : 'GUARDA FECHADA', x, Math.round(y + 26), '#bfe8ff'); }
    c = c0; }
  function escuroFrente(ctx, camera) { const M = MS; if (!M || M.modo !== 'escuro' || !skin || M.e?.hp <= 0 || M.flash > 0) return; const lite = !!window.Graphics?.isLite?.();
    let cv = escuroFrente.cv; if (!cv) { cv = escuroFrente.cv = document.createElement('canvas'); cv.width = W / 4; cv.height = H / 4; } const g = cv.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, cv.width, cv.height); g.fillStyle = 'rgba(4,4,12,.93)'; g.fillRect(0, 0, cv.width, cv.height);
    g.globalCompositeOperation = 'destination-out'; const furo = (x, y, r, a) => { for (let k = 3; k >= 0; k--) { g.globalAlpha = a * (k === 0 ? 1 : .35); const rr = r * (1 + k * .18); for (let j = -rr; j <= rr; j++) { const w = Math.round(Math.sqrt(Math.max(0, rr * rr - j * j))); g.fillRect(Math.round(x - w), Math.round(y + j), w * 2, 1); } } g.globalAlpha = 1; };
    furo((M.px - camera) / 4, (M.py - 40) / 4, 30, 1); furo((M.ex - camera) / 4, (M.ey - 70) / 4, 5 + Math.sin(performance.now() / 300) * 1.5, .8); furo(W / 8, (FLOOR + 30) / 4, 4, .3);
    ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(cv, 0, 0, W, H); ctx.restore();
    if (!lite) { ctx.save(); ctx.fillStyle = '#ff3a2a'; const ex = Math.round(M.ex - camera), ey = Math.round(M.ey - 96); ctx.fillRect(ex - 8, ey, 4, 3); ctx.fillRect(ex + 4, ey, 4, 3); ctx.restore(); } }
  function fumaca(particles, p) { if (!particles || !p || Math.random() > .35 || particles.length > 140) return; particles.push({ x: p.x, y: p.y + 3, vx: (Math.random() - .5) * 50, vy: (Math.random() - .5) * 50, life: .4, max: .4, color: '#bed970', size: 3 }); }
  const modulo = Object.freeze({ get skin() { return skin; }, tem: (slug) => !!CH[slug], iniciar, kinds, golpe, aviso: (k) => skin?.aviso?.(k) || null,
    desenharChefe, desenharFundo, frente, passo, tiro: () => false, fumaca, CH, MODO, ARENAS, _teste: { get ms() { return MS && { modo: MS.modo, escudo: MS.escudo, leva: MS.leva, estado: MS.estado, t: MS.t }; }, get nIni() { return nIni; }, get mins() { return ULT_A ? ULT_A.minions().filter((m) => !m.dead).map((m) => ({ x: Math.round(m.x), y: Math.round(m.y), hp: m.hp, cofre: !!m.cofre, horda: !!m.horda, arte: m.arteC2 })) : []; }, get bounds() { return ULT_A?.arena?.bounds; }, fase: (n) => ULT_A?.__fase?.(n), pular: () => { if (MS) { MS.tt = 0; MS.prox = 0; } }, forcar: (k) => { forcado = k || null; }, deus: (v) => { deus = !!v; }, get chefe() { return chefe; }, golpes: L } });
  window.IlheusC1 = modulo;
  window.LutasC1 = (window.LutasC1 || []).concat(modulo);
})();
