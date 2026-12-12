/* Campanha 2 · as lutas dos 9 vilões REFEITAS no padrão da campanha 1 (pedido da Andrea, 2026-12-12: "conserte as lutas da
   campanha 2 ... com vários ataques personalizados e etc com arena personalizada").
   Regra de sempre: "copie a Batalha de Reis, troque o inimigo, altere os ataques e a arena".
   - Roda no motor da campanha 1 (Game.startSandboxBoss), igual ao Origens e ao Ilhéus: mesmos controles, mesmo papel, peido
     com combo, dash e Reeis (o código da C1, não uma cópia refeita), mesma barra, 3 fases (o Jorge tem 5), placa
     "FASE N · HABILIDADE", aviso numerado no chão, alvo travado no começo do aviso e a janela verde "VULNERÁVEL! ATAQUE!".
   - Cada vilão tem de 8 a 12 golpes próprios montados só com a apiOC() do game.js (tiro, perigo, pilar, mina, capanga...),
     nas formas da C1: leque 3/5/7 com eco, bumerangue, duas alturas, chuva, arco com mina, minas, coluna, faixas alternadas,
     onda no chão, lâmina rasante, comboio no compasso, fogo cruzado das bordas, grade com FAIXA SEGURA, nova circular,
     salto com sombra de aterrissagem, some e reaparece com "VAI SAIR AQUI!", capangas com o desenho da C2 e combos
     (coincidência) na última fase, sempre com saída visível.
   - A arena é o PRÓPRIO lugar do vilão (cenário da C2), maior que a da C1 e sem escurecer as bordas, com cerca, público,
     plataformas e o lugar quebrando a cada fase: lutas-c1-arena.js (window.C2LutasArena).
   - Entra no registro window.LutasC1. Quem chama é o C2Luta (luta-c1.js), que a Campanha 2 já usava. */
(() => {
  'use strict';
  if (window.C2LutasC1) return;
  const FLOOR = 440, W = 960, TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const hsh = (n) => { const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
  const Q = (t, fps = 12) => Math.floor(t * fps);
  const DONO = 'c2';

  let skin = null, aoFim = null, entrando = false, chefe = null, forcado = null, deus = false, nIni = 0, c = null;
  let marcas = [], mov = null, falaT = 4, ultimoFZ = 1;

  /* ======================================================================
     A BIBLIOTECA DE GOLPES (as formas da C1, com a arte de cada vilão)
     ====================================================================== */
  const alto = () => (skin?.alto || 78) * (skin?.escala || 1.3);
  const mao = (e) => { const face = (e.targetX ?? e.x + 1) >= e.x ? 1 : -1; return { x: e.x + face * 22, y: e.y - alto() * .6, face }; };
  const B = (A, e) => A.arena?.bounds || [e.x - 430, e.x + 430];
  const fim = (e, dur) => { e.state = 'firing'; e.stateTimer = dur; return true; };
  const tiro = (A, o) => A.tiro({ type: 'enemyBullet', dono: DONO, damage: 13, ...o });
  const marca = (o) => { marcas.push({ t: 0, dur: 1, ...o }); if (marcas.length > 24) marcas.shift(); };
  const som = (A, k = 0, d = .1) => { const s = skin?.som || [300, 'triangle']; A.beep(s[0] + k, d, s[1], .02); };
  const L = {
    // bossFan: 3, 5 e 7 tiros mirando onde o herói estava (o eco repete no mesmo alvo 0,8 s depois)
    leque(e, A, art, o = {}) { const f = e.phase || 1, p = mao(e), n = (o.n || 3) + Math.min(2, f - 1) * 2, v = (o.v || 220) + f * 20, base = Math.atan2((e.targetY ?? FLOOR - 30) - p.y, (e.targetX ?? p.x) - p.x);
      const onda = (atraso) => { for (let i = 0; i < n; i++) { const an = base + (i - (n - 1) / 2) * (o.abre || .16); tiro(A, { x: p.x, y: p.y, vx: Math.cos(an) * v, vy: Math.sin(an) * v, variante: art, delay: atraso + (o.passo || 0) * i, damage: o.dano || 13, ...(o.volta ? { returnAt: 2.6, life: 4.2 } : {}) }); } };
      onda(0); if (o.eco) onda(.8);
      A.fx(p.x, p.y, skin.cor, 12, 100); som(A, 40); return fim(e, (f >= 3 ? .8 : .5) + (o.eco ? .8 : 0)); },
    volta(e, A, art) { return L.leque(e, A, art, { n: 3, volta: true, v: 200 }); },
    // duas alturas: o de baixo se pula, o de cima passa por cima de quem fica no chão
    alturas(e, A, art, o = {}) { const d = Math.sign((e.targetX ?? e.x) - e.x) || -1, n = (o.n || 4) + Math.min(3, e.phase || 1);
      for (let i = 0; i < n; i++) tiro(A, { x: e.x + d * 40, y: i % 2 ? FLOOR - 118 : FLOOR - 22, vx: d * (o.v || 250), vy: 0, delay: i * (o.passo || .26), variante: art, life: 4.5 });
      som(A, -60, .18); return fim(e, .95); },
    // doodleRain: coisas caindo espalhadas em volta do alvo
    chuva(e, A, art, o = {}) { const b = B(A, e), n = (o.n || 5) + Math.min(3, e.phase || 1);
      for (let i = 0; i < n; i++) tiro(A, { x: clamp((e.targetX ?? e.x) + (i - (n - 1) / 2) * (o.passo || 84), b[0] + 25, b[1] - 25), y: 60 - (i % 2) * 18, vx: 0, vy: 90, gravity: 280, delay: i * .09, variante: art, damage: 14 });
      som(A, 120, .1); return fim(e, .75); },
    // arremesso em arco que cai e deixa uma área no chão (granada, garrafa, cadeira)
    arco(e, A, art, estilo, o = {}) { const p = mao(e), b = B(A, e), n = (o.n || 2) + ((e.phase || 1) >= 3 ? 1 : 0);
      for (let i = 0; i < n; i++) { const x1 = clamp((e.targetX ?? e.x) + (i - (n - 1) / 2) * 150, b[0] + 40, b[1] - 40), T = .85 + i * .12, g = 520, vx = (x1 - p.x) / T, vy = ((FLOOR - 12 - p.y) - .5 * g * T * T) / T;
        tiro(A, { x: p.x, y: p.y, vx, vy, gravity: g, variante: art, life: T + .05, delay: i * .18 }); const h = A.mina(x1, 'word', T + i * .18, o.r || 54); if (h) { h.dono = DONO; h.estilo = estilo; } }
      som(A, 0, .12); return fim(e, .9); },
    // mines: três áreas em volta do alvo, as das pontas um pouco depois
    minas(e, A, estilo, o = {}) { const f = e.phase || 1, n = o.n || 3;
      for (let i = 0; i < n; i++) { const k = i - (n - 1) / 2, h = A.mina((e.targetX ?? e.x) + k * (f >= 3 ? 115 : 140), 'word', .7 + Math.abs(k) * .14, (o.r || 52) + (f >= 3 ? 8 : 0)); if (h) { h.dono = DONO; h.estilo = estilo; } }
      som(A, 0, .12); return fim(e, .5); },
    // fila de minas cobrindo a arena de um lado ao outro (pede pulo + andar)
    filaMinas(e, A, estilo) { const b = B(A, e), n = 6, w = (b[1] - b[0]) / n;
      for (let i = 0; i < n; i++) { const h = A.mina(b[0] + (i + .5) * w, 'word', .7 + i * .16, 44); if (h) { h.dono = DONO; h.estilo = estilo; } }
      som(A, -40, .16); return fim(e, 1.2); },
    // phasePillar: coluna embaixo do alvo (cai do alto ou sobe do chão)
    pilar(e, A, estilo, o = {}) { const b = B(A, e), n = o.n || 1;
      for (let i = 0; i < n; i++) { const h = A.pilar(clamp((e.targetX ?? e.x) + (i - (n - 1) / 2) * 170, b[0] + 50, b[1] - 50), 'word', .85 + i * .18, o.alt || 180, o.r || 40, 16); if (h) { h.dono = DONO; h.estilo = estilo; } }
      A.tremor(4); som(A, -120, .18); return fim(e, .85); },
    // duas colunas nas laterais do alvo (fica no meio)
    lados(e, A, estilo, o = {}) { const b = B(A, e), x = clamp(e.targetX ?? e.x, b[0] + 160, b[1] - 160);
      for (const d of [-1, 1]) { const h = A.pilar(x + d * 120, 'word', .9, o.alt || 200, o.r || 42, 16); if (h) { h.dono = DONO; h.estilo = estilo; } }
      marca({ tipo: 'segura', x0: x - 70, x1: x + 70, dur: 1.4 }); som(A, -80, .16); return fim(e, .95); },
    // skyLances: faixas alternadas na arena inteira (primeiro as ímpares, depois as pares)
    lancas(e, A, estilo, o = {}) { const b = B(A, e), n = o.n || 8, w = (b[1] - b[0]) / n;
      for (let i = 0; i < n; i++) { const h = A.pilar(b[0] + (i + .5) * w, 'word', i % 2 ? 1.35 : .75, o.alt || 300, w / 2 - 8, 15); if (h) { h.dono = DONO; h.estilo = estilo; } }
      som(A, 200, .16); return fim(e, 1.1); },
    // grade com vão: colunas em todas as faixas menos uma, marcada de verde ("FAIXA SEGURA")
    grade(e, A, estilo, o = {}) { const b = B(A, e), n = o.n || 8, w = (b[1] - b[0]) / n, px = A.player?.x ?? e.x;
      const cur = clamp(Math.floor((px - b[0]) / w), 0, n - 1); let vao = clamp(cur + (hsh(e.pattern + n) > .5 ? 1 : -1), 0, n - 1); if (vao === cur) vao = clamp(cur + (cur ? -1 : 1), 0, n - 1); // o vão fica na faixa do lado (dá tempo de chegar)
      for (let i = 0; i < n; i++) { if (i === vao) continue; const h = A.pilar(b[0] + (i + .5) * w, 'word', o.atraso || 1.35, o.alt || 320, w / 2 - 6, 16); if (h) { h.dono = DONO; h.estilo = estilo; } }
      marca({ tipo: 'segura', x0: b[0] + vao * w + 6, x1: b[0] + (vao + 1) * w - 6, dur: (o.atraso || 1.35) + .5 });
      som(A, 160, .2); return fim(e, (o.atraso || 1.35) + .3); },
    // inkSlam: onda no chão para os dois lados (pula a crista); mina opcional no alvo
    anel(e, A, estilo, o = {}) { const x = o.x ?? e.x; A.perigo({ x, type: 'ring', r: 0, delay: o.atraso ?? .6, speed: (o.v || 215) + (e.phase || 1) * 12, maxR: 1400, damage: 14, dono: DONO, estilo });
      if (o.mina) { const h = A.mina(e.targetX ?? e.x, 'word', 1.1, 60); if (h) { h.dono = DONO; h.estilo = o.mina; } }
      A.tremor(6); som(A, -200, .3); return fim(e, .8); },
    // duas ou três ondas no compasso (0,7 s)
    compasso(e, A, estilo, o = {}) { const n = o.n || ((e.phase || 1) >= 3 ? 3 : 2);
      for (let i = 0; i < n; i++) A.perigo({ x: e.x, type: 'ring', r: 0, delay: .6 + i * .7, speed: 230 + (e.phase || 1) * 10, maxR: 1400, damage: 14, dono: DONO, estilo });
      A.tremor(5); som(A, -180, .3); return fim(e, .7 + n * .7); },
    // sketchLine: uma lâmina rente ao chão correndo para o herói (pula); na fase 3 vem outra do lado oposto
    rasante(e, A, art, o = {}) { const b = B(A, e), d = Math.sign((e.targetX ?? e.x) - e.x) || -1, n = (e.phase || 1) >= 3 ? 2 : 1;
      for (let i = 0; i < n; i++) tiro(A, { x: i ? (d > 0 ? b[1] + 30 : b[0] - 30) : e.x + d * 30, y: FLOOR - (o.h || 16), vx: (i ? -d : d) * (o.v || 300), vy: 0, delay: i * .55, variante: art, damage: 15, life: 5 });
      som(A, -100, .14); return fim(e, .7); },
    // comboio: 3 coisas rentes ao chão no compasso (pula uma, pula outra)
    comboio(e, A, art, o = {}) { const b = B(A, e), d = Math.sign((e.targetX ?? e.x) - e.x) || -1, x0 = d > 0 ? b[0] - 40 : b[1] + 40, n = o.n || 3;
      for (let i = 0; i < n; i++) tiro(A, { x: x0, y: FLOOR - (o.h || 18), vx: d * (o.v || 330), vy: 0, delay: .25 + i * (o.passo || .72), variante: art, damage: 15, life: 6 });
      marca({ tipo: 'seta', x: x0 + d * 60, d, dur: 1.2 }); som(A, -60, .2); return fim(e, .6 + n * .5); },
    // fogo cruzado das bordas: das duas pontas da arena, em duas alturas trocadas
    cruzado(e, A, art, o = {}) { const b = B(A, e), n = 2 + Math.min(2, e.phase || 1);
      for (let i = 0; i < n; i++) for (const d of [1, -1]) { const baixo = (i + (d > 0 ? 0 : 1)) % 2 === 0; tiro(A, { x: d > 0 ? b[0] - 20 : b[1] + 20, y: baixo ? FLOOR - 22 : FLOOR - 112, vx: d * (o.v || 240), vy: 0, delay: .35 + i * .55 + (d > 0 ? 0 : .27), variante: art, life: 5.5 }); }
      marca({ tipo: 'seta', x: b[0] + 40, d: 1, dur: 1 }); marca({ tipo: 'seta', x: b[1] - 40, d: -1, dur: 1 }); som(A, 80, .16); return fim(e, .9 + n * .4); },
    // nova circular: o vilão solta um anel de coisas para cima e para os lados (abra distância)
    nova(e, A, art, o = {}) { const f = e.phase || 1, n = (o.n || 9) + f * 2, cx = e.x, cy = e.y - alto() * .55, v = o.v || 170;
      for (let w = 0; w < (f >= 3 ? 2 : 1); w++) for (let i = 0; i < n; i++) { const an = Math.PI + .38 - (i / (n - 1)) * (Math.PI + .76) + w * (Math.PI / n); tiro(A, { x: cx, y: cy, vx: Math.cos(an) * v, vy: Math.sin(an) * v, delay: .2 + w * .45, variante: art, life: 4 }); }
      A.fx(cx, cy, skin.cor, 22, 160); A.tremor(3); som(A, 220, .2); return fim(e, f >= 3 ? 1.1 : .8); },
    // salto: o vilão pula no alvo travado; a sombra cresce onde ele vai cair, e na queda sai uma onda
    salto(e, A, o = {}) { const b = B(A, e), x1 = clamp(e.targetX ?? e.x, b[0] + 60, b[1] - 60), dur = o.dur || .95;
      mov = { tipo: 'salto', x0: e.x, x1, t: 0, dur, h: o.h || 210, onda: o.onda !== false, estilo: o.estilo || 'c2poeira' };
      const h = A.mina(x1, 'word', dur, o.r || 64); if (h) { h.dono = DONO; h.estilo = o.estilo || 'c2poeira'; h.damage = 18; }
      marca({ tipo: 'sombra', x: x1, dur }); som(A, -140, .2); return fim(e, dur + .45); },
    // some e reaparece: marca "VAI SAIR AQUI!", volta atirando
    some(e, A, art, o = {}) { const b = B(A, e), px = A.player?.x ?? e.x, lado = px < (b[0] + b[1]) / 2 ? 1 : -1, x1 = clamp(px + lado * (o.longe || 260), b[0] + 60, b[1] - 60), dur = o.dur || 1;
      mov = { tipo: 'some', x0: e.x, x1, t: 0, dur, art, estilo: o.estilo }; marca({ tipo: 'saida', x: x1, dur });
      A.fx(e.x, e.y - 40, skin.cor, 20, 140); som(A, 300, .16); return fim(e, dur + .8); },
    // invocação de capangas com o desenho da C2 (máx. 6 vivos, 9 s)
    capangas(e, A, arte, o = {}) { const b = B(A, e), f = e.phase || 1, n = (o.n || 2) + (f >= 3 ? 1 : 0), tipo = o.tipo || 'doodle';
      for (let i = 0; i < n; i++) { const lado = i % 2 ? 1 : -1, x = clamp(e.x + lado * (150 + i * 40), b[0] + 40, b[1] - 40), hp = 36 + f * 10;
        A.capanga?.({ x, type: tipo, kind: tipo === 'doodle' ? 1 : 0, arteC2: arte, weapon: o.arma, tier: o.tier || f, hp, max: hp, damage: 7 + f * 2, speed: o.vel || 110 + f * 10, range: tipo === 'rat' ? 460 : 140, dir: -lado, provocation: (o.falas || [])[i % (o.falas?.length || 1)] || null, life: 9 });
        A.fx(x, FLOOR - 30, skin.cor, 10, 90); }
      if (o.grito) A.floating(e.x, e.y - alto() - 40, o.grito, skin.cor); som(A, -20, .2); return fim(e, .7); },
    // coincidência: dois golpes juntos (com saída visível)
    combo(e, A, ...fns) { let dur = 0; for (const fn of fns) { fn(e, A); dur = Math.max(dur, e.stateTimer || 0); } e.state = 'firing'; e.stateTimer = dur; return true; }
  };
  const g = (nome, fn) => ({ nome, fn });

  /* ======================================================================
     OS 9 VILÕES: kit da C1, golpes próprios, fases, habilidades com o nome do personagem
     ====================================================================== */
  const CH = {
    creuza: { kit: 'dede', vida: 1.6, dano: 1.25, escala: 1.3, cor: '#e48fb0', som: [720, 'sine'], arena: 'creuza',
      habil: ['CORRENTE DO ZAP', 'O BAIRRO INTEIRO SABE'], dash: 'DONA CREUZA VEM CORRENDO! USE O DASH',
      golpes: {
        fofoca: g('FOFOCA ESPALHADA! DESVIE DO LEQUE', (e, A) => L.leque(e, A, 'balao', { v: 190 })),
        celular: g('CHUVA DE CELULAR! SAIA DE BAIXO', (e, A) => L.chuva(e, A, 'celular')),
        chinelo: g('CHINELADA! ELE VOLTA', (e, A) => L.volta(e, A, 'chinelo')),
        audio: g('ÁUDIO DE CINCO MINUTOS! PULE A ONDA', (e, A) => L.anel(e, A, 'c2audio')),
        varal: g('VARAL NAS DUAS ALTURAS! PULE A DE BAIXO', (e, A) => L.alturas(e, A, 'camisa', { v: 230 })),
        vizinhas: g('CHAMOU AS VIZINHAS! LIMPE O CAMINHO', (e, A) => L.capangas(e, A, 'c2i_vizinha', { grito: 'MENINAS, VEM VER!', falas: ['EU VI TUDO!', 'JURA?!', 'CONTA MAIS!'] })),
        balde: g('BALDE DA JANELA! SAIA DAS COLUNAS', (e, A) => L.lancas(e, A, 'c2agua', { alt: 260 })),
        grupo: g('GRUPO DA RUA, 99+ MENSAGENS! ENTRE NO VÃO', (e, A) => L.grade(e, A, 'c2zap')),
        eco: g('ENCAMINHADO DE NOVO! DESVIE DUAS VEZES', (e, A) => L.leque(e, A, 'balao', { v: 200, eco: true })),
        c_audio: g('ÁUDIO + BALDE! FIQUE NO MEIO E PULE', (e, A) => L.combo(e, A, (a, b) => L.lados(a, b, 'c2agua'), (a, b) => L.anel(a, b, 'c2audio', { atraso: .9 }))),
        c_fila: g('TODO MUNDO NA JANELA! PULE AS MARCAS', (e, A) => L.combo(e, A, (a, b) => L.filaMinas(a, b, 'c2zap'), (a, b) => L.chuva(a, b, 'celular', { n: 3 })))
      },
      fases: [['fofoca', 'celular', 'dash', 'chinelo'], ['audio', 'fofoca', 'vizinhas', 'dash', 'varal', 'celular', 'chinelo'],
        ['grupo', 'eco', 'c_audio', 'vizinhas', 'dash', 'varal', 'c_fila', 'balde', 'chinelo']] },
    tonhao: { kit: 'arthur', vida: 1.6, dano: 1.25, escala: 1.3, cor: '#f08a24', som: [104, 'sawtooth'], arena: 'tonhao',
      habil: ['TAXA DE NEBLINA', 'O REI DO MOTOTÁXI'], dash: 'FOOOM! ACELEROU! USE O DASH',
      golpes: {
        cobranca: g('CENTO E CINQUENTA! DESVIE DO LEQUE', (e, A) => L.leque(e, A, 'nota', { v: 230 })),
        capacete: g('CAPACETE BUMERANGUE! ELE VOLTA', (e, A) => L.volta(e, A, 'capacete')),
        moto: g('MOTO RENTE AO CHÃO! PULA', (e, A) => L.rasante(e, A, 'moto', { h: 20, v: 360 })),
        oleo: g('ÓLEO NA PISTA! SAIA DAS MARCAS', (e, A) => L.minas(e, A, 'c2oleo')),
        grau: g('GRAU NA MOTO! SAIA DA SOMBRA', (e, A) => L.salto(e, A, { estilo: 'c2oleo', h: 230 })),
        pneus: g('PNEU RODANDO! PULE OS DOIS', (e, A) => L.comboio(e, A, 'pneu', { n: 2, h: 14, v: 300, passo: .6 })),
        motocas: g('CHAMOU A FROTA! OLHE A MIRA', (e, A) => L.capangas(e, A, 'c2i_motoca', { tipo: 'thug', arma: 'pistol', grito: 'BORA, RAPAZIADA!', falas: ['PAGA A CORRIDA!', 'É CENTO E CINQUENTA!', 'SOBE NA GARUPA!'] })),
        buzinaco: g('BUZINAÇO! PULE AS ONDAS NO COMPASSO', (e, A) => L.compasso(e, A, 'c2som')),
        comboio: g('COMBOIO DE MOTOTÁXI! PULE AS MOTOS', (e, A) => L.comboio(e, A, 'moto', { n: 3, h: 20, v: 360 })),
        recibo: g('RECIBO DE NEBLINA! SAIA DE BAIXO', (e, A) => L.chuva(e, A, 'recibo', { passo: 74 })),
        c_oleo: g('ÓLEO + MOTO! PULE E NÃO CAIA NA POÇA', (e, A) => L.combo(e, A, (a, b) => L.minas(a, b, 'c2oleo', { n: 2 }), (a, b) => L.rasante(a, b, 'moto', { h: 20, v: 320 }))),
        c_grau: g('GRAU + BUZINAÇO! SAIA DA SOMBRA E PULE', (e, A) => L.combo(e, A, (a, b) => L.salto(a, b, { estilo: 'c2oleo' }), (a, b) => L.compasso(a, b, 'c2som', { n: 2 })))
      },
      fases: [['cobranca', 'moto', 'dash', 'capacete'], ['grau', 'cobranca', 'oleo', 'dash', 'pneus', 'motocas', 'capacete'],
        ['comboio', 'buzinaco', 'c_oleo', 'cobranca', 'motocas', 'dash', 'c_grau', 'recibo', 'capacete']] },
    valdomiro: { kit: 'freddy', vida: 2, dano: 1.3, escala: 1.3, cor: '#e9d6a8', som: [260, 'triangle'], arena: 'valdomiro',
      habil: ['SEM A MINHA BÊNÇÃO', 'A FEIRA É MINHA'], dash: 'EMPURRÃO DE BARRIGA! USE O DASH',
      golpes: {
        biscoitos: g('BISCOITO DE POLVILHO! DESVIE DO LEQUE', (e, A) => L.leque(e, A, 'biscoito')),
        quilo: g('SÓ VENDO NO QUILO! SAIA DO ALVO', (e, A) => L.pilar(e, A, 'c2saco', { alt: 200, r: 46 })),
        polvilho: g('NUVEM DE POLVILHO! SAIA DAS MARCAS', (e, A) => L.minas(e, A, 'c2polvilho')),
        banca: g('A BANCA DESABOU! SAIA DE BAIXO', (e, A) => L.chuva(e, A, 'fruta')),
        balanca: g('BALANÇA VICIADA! PULE A ONDA', (e, A) => L.anel(e, A, 'c2polvilho', { mina: 'c2polvilho' })),
        carrinho: g('CARRINHO DE FEIRA! PULA', (e, A) => L.rasante(e, A, 'carrinho', { h: 18, v: 300 })),
        feirantes: g('CHAMOU OS FEIRANTES! LIMPE O CAMINHO', (e, A) => L.capangas(e, A, 'c2i_feirante', { grito: 'Ô FREGUESIA!', falas: ['NO QUILO!', 'OLHA A XEPA!', 'TÁ FRESQUINHO!'] })),
        fornada: g('FORNADA QUENTINHA! SAIA DE ONDE ELA CAI', (e, A) => L.arco(e, A, 'forma', 'c2fogo', { n: 2 })),
        barrigada: g('BARRIGADA NO QUILO! SAIA DA SOMBRA', (e, A) => L.salto(e, A, { estilo: 'c2polvilho', h: 180 })),
        melancias: g('MELANCIA NAS DUAS ALTURAS! PULE A DE BAIXO', (e, A) => L.alturas(e, A, 'melancia', { v: 230, n: 3 })),
        c_quilo: g('DOIS SACOS + BALANÇA! FIQUE NO MEIO E PULE', (e, A) => L.combo(e, A, (a, b) => L.lados(a, b, 'c2saco'), (a, b) => L.anel(a, b, 'c2polvilho', { atraso: .95 }))),
        c_feira: g('A FEIRA INTEIRA! PULE AS MARCAS', (e, A) => L.combo(e, A, (a, b) => L.filaMinas(a, b, 'c2polvilho'), (a, b) => L.leque(a, b, 'biscoito', { n: 3 })))
      },
      fases: [['biscoitos', 'quilo', 'dash', 'carrinho'], ['barrigada', 'biscoitos', 'polvilho', 'dash', 'banca', 'feirantes', 'quilo'],
        ['fornada', 'c_quilo', 'biscoitos', 'melancias', 'feirantes', 'dash', 'c_feira', 'balanca', 'carrinho']] },
    kaua: { kit: 'menezes', vida: 1, dano: 1.25, escala: 1.3, cor: '#c8d8ff', som: [840, 'square'], arena: 'kaua',
      habil: ['ATIVA O SININHO', 'TRENDING TOPICS'], dash: 'CORRE PRO STORY! USE O DASH',
      golpes: {
        flash: g('FLASH! DESVIE DO LEQUE', (e, A) => L.leque(e, A, 'flash', { v: 250 })),
        likes: g('CHUVA DE LIKE! SAIA DE BAIXO', (e, A) => L.chuva(e, A, 'like', { passo: 72 })),
        enquadrar: g('SAI DO ENQUADRAMENTO! SAIA DO ALVO', (e, A) => L.pilar(e, A, 'c2visor', { alt: 240, r: 48 })),
        live: g('CAIU A LIVE! ELE VOLTA NA MARCA', (e, A) => L.some(e, A, 'flash', { longe: 240 })),
        drone: g('DRONE DE GRAVAÇÃO! PULE O DE BAIXO', (e, A) => L.alturas(e, A, 'drone', { v: 240 })),
        seguidores: g('SEGUIDORES CORRENDO! USE O PEIDO', (e, A) => L.capangas(e, A, 'c2i_seguidor', { tipo: 'rat', vel: 120, grito: 'BORA, GALERA!', falas: ['FOTO! FOTO!', 'SEGUE DE VOLTA!', 'MANDA SALVE!'] })),
        viral: g('VAI VIRALIZAR! PULE A ONDA', (e, A) => L.anel(e, A, 'c2like', { v: 235 })),
        carrossel: g('ARRASTA PRO LADO! ENTRE NO VÃO', (e, A) => L.grade(e, A, 'c2visor', { alt: 260 })),
        ringlight: g('RING LIGHT! ABRA DISTÂNCIA', (e, A) => L.nova(e, A, 'flash', { v: 180 })),
        c_live: g('LIVE + LIKES! OLHE A MARCA E SAIA DE BAIXO', (e, A) => L.combo(e, A, (a, b) => L.some(a, b, 'flash'), (a, b) => L.chuva(a, b, 'like', { n: 3, passo: 100 }))),
        c_viral: g('VIRAL EM DOBRO! PULE NO COMPASSO', (e, A) => L.combo(e, A, (a, b) => L.compasso(a, b, 'c2like'), (a, b) => L.minas(a, b, 'c2visor', { n: 1, r: 60 })))
      },
      fases: [['flash', 'enquadrar', 'dash', 'likes'], ['live', 'flash', 'drone', 'dash', 'seguidores', 'enquadrar', 'likes'],
        ['carrossel', 'ringlight', 'c_live', 'flash', 'seguidores', 'dash', 'c_viral', 'drone', 'viral']] },
    barao: { kit: 'reeisBoss', vida: 1.7, dano: 1.3, escala: 1.3, cor: '#a8743a', som: [176, 'triangle'], arena: 'barao',
      habil: ['DÉCIMO QUINTO CAFEZINHO', 'OVERDOSE DE CAFEÍNA'], dash: 'CA-FE-Í-NA! USE O DASH',
      golpes: {
        graos: g('GRÃO TORRADO! DESVIE DO LEQUE', (e, A) => L.leque(e, A, 'grao', { v: 250, abre: .14 })),
        cafe: g('CAFÉ FERVENDO! SAIA DAS MARCAS', (e, A) => L.minas(e, A, 'c2cafe')),
        xicaras: g('CHUVA DE XÍCARA! SAIA DE BAIXO', (e, A) => L.chuva(e, A, 'xicara')),
        garrafa: g('GARRAFA TÉRMICA! SAIA DE ONDE ELA CAI', (e, A) => L.arco(e, A, 'garrafa', 'c2cafe', { r: 58 })),
        jaguncos: g('JAGUNÇOS, ATIRAR! OLHE A MIRA', (e, A) => L.capangas(e, A, 'c2i_jagunco', { tipo: 'thug', arma: 'carbine', grito: 'PEGUEM O FORASTEIRO!', falas: ['A TERRA É DO BARÃO!', 'SAI DAQUI!', 'NINGUÉM PASSA!'] })),
        geiser: g('PÓ DE CAFÉ SUBINDO! SAIA DAS COLUNAS', (e, A) => L.lancas(e, A, 'c2cafe')),
        moenda: g('A MOENDA LIGOU! PULE A ONDA', (e, A) => L.anel(e, A, 'c2grao')),
        tremedeira: g('TREMEDEIRA DE CAFEÍNA! ABRA DISTÂNCIA', (e, A) => L.nova(e, A, 'grao', { v: 190 })),
        cruzado: g('JAGUNÇOS NOS DOIS LADOS! OLHE AS DUAS ALTURAS', (e, A) => L.cruzado(e, A, 'bala', { v: 260 })),
        c_cafe: g('CAFÉ + MOENDA! PULE E NÃO CAIA NA POÇA', (e, A) => L.combo(e, A, (a, b) => L.anel(a, b, 'c2grao'), (a, b) => L.minas(a, b, 'c2cafe', { n: 1, r: 62 }))),
        c_lancas: g('SAFRA INTEIRA! FAIXAS + LEQUE', (e, A) => L.combo(e, A, (a, b) => L.lancas(a, b, 'c2cafe', { alt: 260 }), (a, b) => L.leque(a, b, 'grao', { n: 3, v: 200 })))
      },
      fases: [['graos', 'cafe', 'dash', 'xicaras'], ['garrafa', 'graos', 'jaguncos', 'dash', 'geiser', 'cafe', 'xicaras'],
        ['tremedeira', 'cruzado', 'c_cafe', 'graos', 'jaguncos', 'dash', 'c_lancas', 'garrafa', 'moenda']] },
    breno: { kit: 'freddy', vida: 3, dano: 1.3, escala: 1.32, cor: '#e8433a', som: [96, 'triangle'], arena: 'breno',
      habil: ['PITBULL NÃO LATE', 'ÚLTIMO ATO'], dash: 'OLHA O BRAÇO! USE O DASH',
      golpes: {
        socos: g('SOCO À DISTÂNCIA! DESVIE DO LEQUE', (e, A) => L.leque(e, A, 'punho', { v: 240 })),
        refletor: g('REFLETOR CAINDO! SAIA DO ALVO', (e, A) => L.pilar(e, A, 'c2refletor', { alt: 300, r: 40 })),
        contrapesos: g('CONTRAPESOS! SAIA DAS COLUNAS', (e, A) => L.lancas(e, A, 'c2contrapeso', { alt: 300 })),
        pisao: g('PISÃO DO PITBULL! PULE A ONDA', (e, A) => L.anel(e, A, 'c2palco')),
        cadeiras: g('CADEIRA VOANDO! SAIA DE ONDE ELA CAI', (e, A) => L.arco(e, A, 'cadeira', 'c2palco', { n: 2 })),
        valentoes: g('CHAMOU A TURMA DO TEATRO! LIMPE O CAMINHO', (e, A) => L.capangas(e, A, 'c2i_valentao', { grito: 'PEGA ELE!', falas: ['RESPEITA!', 'VEM, FORASTEIRO!', 'TÁ COM MEDO?'] })),
        mascara: g('MÁSCARA BUMERANGUE! ELA VOLTA', (e, A) => L.volta(e, A, 'mascara')),
        salto: g('SALTO DO PITBULL! SAIA DA SOMBRA', (e, A) => L.salto(e, A, { estilo: 'c2palco', h: 240 })),
        cortina: g('FECHA A CORTINA! ENTRE NO VÃO', (e, A) => L.grade(e, A, 'c2cortina')),
        compasso: g('DOIS PISÕES! PULE NO COMPASSO', (e, A) => L.compasso(e, A, 'c2palco')),
        c_salto: g('SALTO + SOCOS! SAIA DA SOMBRA E DESVIE', (e, A) => L.combo(e, A, (a, b) => L.salto(a, b, { estilo: 'c2palco' }), (a, b) => L.leque(a, b, 'punho', { n: 3, v: 210 }))),
        c_refletor: g('DOIS REFLETORES + PISÃO! FIQUE NO MEIO E PULE', (e, A) => L.combo(e, A, (a, b) => L.lados(a, b, 'c2refletor', { alt: 300 }), (a, b) => L.anel(a, b, 'c2palco', { atraso: .95 })))
      },
      fases: [['socos', 'refletor', 'dash', 'pisao'], ['salto', 'socos', 'cadeiras', 'dash', 'valentoes', 'contrapesos', 'mascara'],
        ['cortina', 'compasso', 'c_salto', 'socos', 'valentoes', 'dash', 'c_refletor', 'cadeiras', 'mascara']] },
    gemeos: { kit: 'arthur', vida: 3, dano: 1.3, escala: 1.28, cor: '#5ae0d0', som: [516, 'square'], arena: 'gemeos', dupla: 'c2_bryan',
      habil: ['COMBO DUPLO', 'MODO HARDCORE'], dash: 'RUSH B! USE O DASH',
      golpes: {
        pixels: g('TIRO DE PIXEL! DESVIE DO LEQUE', (e, A) => L.leque(e, A, 'pixel', { v: 250 })),
        mouse: g('MOUSE BUMERANGUE! ELE VOLTA', (e, A) => L.volta(e, A, 'mouse')),
        teclas: g('CHUVA DE TECLA! SAIA DE BAIXO', (e, A) => L.chuva(e, A, 'tecla', { passo: 70 })),
        cabo: g('CABO DE REDE NAS DUAS ALTURAS! PULE O DE BAIXO', (e, A) => L.alturas(e, A, 'cabo', { v: 260 })),
        p1p2: g('PLAYER 1 E PLAYER 2! OLHE OS DOIS LADOS', (e, A) => L.cruzado(e, A, 'pixel', { v: 250 })),
        lag: g('LAG! ELE VOLTA NA MARCA', (e, A) => L.some(e, A, 'pixel', { longe: 250, dur: .9 })),
        gamers: g('CHAMOU A LAN! LIMPE O CAMINHO', (e, A) => L.capangas(e, A, 'c2i_gamer', { grito: 'RESPAWN!', falas: ['GG EZ!', 'NOOB!', 'TÔ NA SUA COSTA!'] })),
        invasores: g('INVASORES! ENTRE NO VÃO', (e, A) => L.grade(e, A, 'c2pixel')),
        gameover: g('GAME OVER! PULE A ONDA', (e, A) => L.anel(e, A, 'c2pixel', { v: 240 })),
        c_lag: g('LAG + TECLAS! OLHE A MARCA E SAIA DE BAIXO', (e, A) => L.combo(e, A, (a, b) => L.some(a, b, 'pixel'), (a, b) => L.chuva(a, b, 'tecla', { n: 3, passo: 100 }))),
        c_duplo: g('COMBO DUPLO! LEQUE E ECO', (e, A) => L.leque(e, A, 'pixel', { v: 230, eco: true })),
        c_over: g('GAME OVER + CABO! PULE NO COMPASSO', (e, A) => L.combo(e, A, (a, b) => L.compasso(a, b, 'c2pixel', { n: 2 }), (a, b) => L.minas(a, b, 'c2pixel', { n: 1, r: 60 })))
      },
      fases: [['pixels', 'mouse', 'dash', 'teclas'], ['p1p2', 'pixels', 'cabo', 'dash', 'gamers', 'lag', 'mouse'],
        ['invasores', 'c_duplo', 'c_lag', 'cabo', 'gamers', 'dash', 'c_over', 'teclas', 'mouse']] },
    fred: { kit: 'reeisBoss', vida: 2.2, dano: 1.3, escala: 1.3, cor: '#ffd24a', som: [353, 'triangle'], arena: 'fred',
      habil: ['CLUBE DO TOPETE', 'O JORGE ME ESCOLHEU'], dash: 'TOPETE DE ARIETE! USE O DASH',
      golpes: {
        paes: g('PÃO DE QUEIJO! DESVIE DO LEQUE', (e, A) => L.leque(e, A, 'pao')),
        pente: g('PENTE BUMERANGUE! ELE VOLTA', (e, A) => L.volta(e, A, 'pente')),
        gel: g('POÇA DE GEL! SAIA DAS MARCAS', (e, A) => L.minas(e, A, 'c2gel')),
        carteiras: g('CARTEIRA VOANDO! SAIA DE ONDE ELA CAI', (e, A) => L.arco(e, A, 'carteiraEsc', 'c2poeira', { n: 2 })),
        turma: g('A TURMA DO FRED! LIMPE O CAMINHO', (e, A) => L.capangas(e, A, 'c2i_aluno', { grito: 'CLUBE DO TOPETE, VEM!', falas: ['O FRED É O CARA!', 'VOCÊ É O PASSADO!', 'TOPETE, TOPETE!'] })),
        convite: g('CONVITE NAS DUAS ALTURAS! PULE O DE BAIXO', (e, A) => L.alturas(e, A, 'convite', { v: 240 })),
        broche: g('BROCHE DO CLUBE! SAIA DAS COLUNAS', (e, A) => L.lancas(e, A, 'c2topete')),
        topete: g('TOPETE GIRATÓRIO! ABRA DISTÂNCIA', (e, A) => L.nova(e, A, 'gel', { v: 175 })),
        pulo: g('PULO DO TOPETE! SAIA DA SOMBRA', (e, A) => L.salto(e, A, { estilo: 'c2gel', h: 220 })),
        c_gel: g('GEL + CARTEIRA! PULE E NÃO CAIA NA POÇA', (e, A) => L.combo(e, A, (a, b) => L.anel(a, b, 'c2gel'), (a, b) => L.minas(a, b, 'c2gel', { n: 1, r: 62 }))),
        c_clube: g('O CLUBE INTEIRO! ENTRE NO VÃO', (e, A) => L.combo(e, A, (a, b) => L.grade(a, b, 'c2topete'), (a, b) => L.leque(a, b, 'pao', { n: 3, v: 190 })))
      },
      fases: [['paes', 'pente', 'dash', 'gel'], ['pulo', 'paes', 'turma', 'dash', 'carteiras', 'convite', 'pente'],
        ['topete', 'c_clube', 'c_gel', 'paes', 'turma', 'dash', 'broche', 'carteiras', 'pente']] },
    jorge: { kit: 'nicolas', vida: 2, dano: 1.35, escala: 1.32, cor: '#9a7ad8', som: [286, 'sine'], arena: 'jorge', barras: [.56, .68, .8, .93, 1.03],
      habil: ['O PESO DA LEMBRANÇA', 'PALAVRAS QUE PARTEM', 'O CÉU SE ABRE', 'ATENDE, SOU EU'], dash: 'SAI DA MINHA VIDA! USE O DASH',
      golpes: {
        bolinhas: g('BOLINHA DE PAPEL, LEMBRA? DESVIE DO LEQUE', (e, A) => L.leque(e, A, 'papel', { v: 230 })),
        bilhetes: g('BILHETES SEM RESPOSTA! SAIA DE BAIXO', (e, A) => L.chuva(e, A, 'bilhete', { passo: 76 })),
        retrato: g('RETRATO PARTIDO! ELE VOLTA', (e, A) => L.volta(e, A, 'retrato')),
        tenis: g('O PESO DA LEMBRANÇA! SAIA DO ALVO', (e, A) => L.pilar(e, A, 'c2tenis', { alt: 220, r: 46, n: 2 })),
        salto: g('OLHA ONDE EU VOU CAIR! SAIA DA SOMBRA', (e, A) => L.salto(e, A, { estilo: 'c2fio', h: 250 })),
        farpa: g('PALAVRAS QUE PARTEM! PULE A DE BAIXO', (e, A) => L.alturas(e, A, 'palavra', { v: 250 })),
        coracao: g('CORAÇÃO PARTIDO! ABRA DISTÂNCIA', (e, A) => L.nova(e, A, 'caco', { v: 185 })),
        vitral: g('O VITRAL QUEBROU! ENTRE NO VÃO', (e, A) => L.grade(e, A, 'c2vitral')),
        rasante: g('RASANTE DO CÉU! PULA', (e, A) => L.rasante(e, A, 'asa', { h: 16, v: 340 })),
        telefone: g('ATENDE, SOU EU! PULE A ONDA', (e, A) => L.anel(e, A, 'c2fio', { mina: 'c2fio' })),
        linha: g('LINHA CRUZADA! OLHE OS DOIS LADOS', (e, A) => L.cruzado(e, A, 'telefone', { v: 250 })),
        eco: g('EU NÃO TE CONHEÇO! DESVIE DUAS VEZES', (e, A) => L.leque(e, A, 'papel', { v: 230, eco: true })),
        c_ceu: g('O CÉU SE ABRE! FAIXAS + RASANTE', (e, A) => L.combo(e, A, (a, b) => L.lancas(a, b, 'c2vitral', { alt: 320 }), (a, b) => L.rasante(a, b, 'asa', { h: 16, v: 300 }))),
        c_peso: g('DOIS TÊNIS + ONDA! FIQUE NO MEIO E PULE', (e, A) => L.combo(e, A, (a, b) => L.lados(a, b, 'c2tenis'), (a, b) => L.anel(a, b, 'c2fio', { atraso: .95 }))),
        c_fim: g('A ÚLTIMA LIGAÇÃO! PULE NO COMPASSO', (e, A) => L.combo(e, A, (a, b) => L.compasso(a, b, 'c2fio', { n: 3 }), (a, b) => L.minas(a, b, 'c2fio', { n: 1, r: 60 })))
      },
      fases: [['bolinhas', 'bilhetes', 'dash', 'retrato'], ['tenis', 'salto', 'bolinhas', 'dash', 'bilhetes', 'retrato'],
        ['farpa', 'coracao', 'bolinhas', 'tenis', 'dash', 'eco', 'retrato'], ['vitral', 'rasante', 'c_ceu', 'farpa', 'dash', 'coracao', 'salto'],
        ['telefone', 'linha', 'c_peso', 'eco', 'vitral', 'dash', 'c_fim', 'coracao', 'rasante']] }
  };

  /* ======================================================================
     ENTRAR E SAIR DA LUTA
     ====================================================================== */
  function iniciar(o = {}, fimCb) {
    const k = CH[o.slug]; nIni++; if (!k || skin || !window.Game?.startSandboxBoss) return false;
    const F = window.CampanhaFases?.FASES?.[o.slug] || {}, K = F.chefe || {};
    const cena = o.cena ?? F.cena, larg = window.CampanhaCenarios?.largura?.(cena) || 4000, bx = Number(o.bossX ?? K.x) || larg / 2;
    // centro da arena no cenário: o vilão fica um pouco à direita do centro (o herói entra pela esquerda)
    const centro = Math.round(clamp(bx - 160, Math.min(larg / 2, 840), Math.max(larg / 2, larg - 840)));
    const meia = Math.round(clamp(Math.min(720, centro - 70, larg - centro - 70), 430, 720));
    const lugar = window.CampanhaCenarios?.lista?.find((d) => d.id === cena)?.nome || 'Itabuna';
    skin = { slug: o.slug, kit: k.kit, vida: k.vida, dano: k.dano, corpo: 1, efeito: o.slug, cor: k.cor, som: k.som, escala: k.escala, alto: 78,
      tipo: o.tipo || K.tipo, dupla: k.dupla || null, nome: o.nome || K.nome || o.slug, titulo: K.titulo || '', nivel: K.nivel, lugar, rotulo: 'CONQUISTA',
      cena, centro, meia, falas: K.falasFase ? K.falasFase.flat() : (K.falas || []), nomeY: Math.round(78 * k.escala + 46),
      kinds, golpe, aviso: (kd) => k.golpes[kd]?.nome || (kd === 'dash' ? k.dash : null), habilidade: (f) => (f >= 2 && k.habil[f - 2]) ? 'FASE ' + f + ' · ' + k.habil[f - 2] : null,
      barras: k.barras ? (ph) => { const base = ph?.[0] || 1000; return k.barras.map((m) => Math.max(1, Math.round(base * m))); } : null };
    aoFim = fimCb; chefe = null; marcas = []; mov = null; falaT = 4; ultimoFZ = 1;
    window.MotorArena = { cena, centro, meia, cor: k.cor, slug: o.slug, c2: true };
    window.C2LutasArena?.comecar?.(skin);
    try { dispatchEvent(new CustomEvent('controls-capture', { detail: { active: false } })); } catch (e) {}
    let ok = false; entrando = true;
    try { ok = !!window.Game.startSandboxBoss(k.kit); } catch (e) { ok = false; console.warn('[c2-c1]', e); } finally { entrando = false; }
    if (ok) window.DayTime?.force?.(o.hora ?? F.hora ?? 12); else { skin = null; aoFim = null; window.MotorArena = null; }
    return ok;
  }
  function soltar() { skin = null; mov = null; marcas = []; if (window.MotorArena?.c2) window.MotorArena = null; window.DayTime?.force?.(null); }
  addEventListener('sandbox-change', (ev) => {
    const d = ev.detail; if (!skin || !aoFim || entrando) return;
    if (!d) { const cb = aoFim; aoFim = null; soltar(); cb('recuou'); return; }
    if (!d.result || d.type !== skin.kit) return;
    const r = d.result, cb = aoFim; aoFim = null;
    setTimeout(() => { soltar(); try { window.Game.exitSandbox(); } catch (x) {} cb?.(r === 'won' ? 'venceu' : r === 'retreat' ? 'recuou' : 'perdeu'); }, r === 'won' ? 900 : 500);
  });
  function kinds(fase, e) { chefe = e; const k = CH[skin?.slug]; if (!k) return null; return forcado ? [forcado] : k.fases[clamp(fase, 1, k.fases.length) - 1]; }
  function golpe(e, A) { chefe = e; if (deus && A?.player) A.player.inv = 6; const k = CH[skin?.slug], gk = k?.golpes[e.kind]; if (!gk) return false;
    try { return !!gk.fn(e, A); } catch (x) { console.warn('[c2-c1] golpe', e.kind, x); return false; } }

  // a cada quadro (depois do update do chefe): salto, some-e-volta, marcas e provocações
  let apiT = null;
  function passo(dt, A, e) {
    if (!skin) return; chefe = e || chefe; apiT = A;
    for (const m of marcas) m.t += dt; marcas = marcas.filter((m) => m.t < m.dur);
    if (e && e.phase !== ultimoFZ) { if (e.phase > ultimoFZ) { mov = null; e.oculto = false; window.C2LutasArena?.fase?.(e.phase); } ultimoFZ = e.phase; }
    if (e && mov) { mov.t += dt; const k = clamp(mov.t / mov.dur, 0, 1);
      if (e.state === 'phaseChange' || e.hp <= 0) { e.y = FLOOR; e.oculto = false; mov = null; }
      else if (mov.tipo === 'salto') { e.x = mov.x0 + (mov.x1 - mov.x0) * k; e.y = FLOOR - Math.sin(k * Math.PI) * mov.h; e.vy = 0;
        if (k >= 1) { e.y = FLOOR; A.tremor(9); A.fx(e.x, FLOOR - 6, '#d8c8a8', 26, 200); som(A, -220, .3); if (mov.onda) A.perigo({ x: e.x, type: 'ring', r: 0, delay: .05, speed: 250, maxR: 1400, damage: 14, dono: DONO, estilo: mov.estilo }); mov = null; } }
      else if (mov.tipo === 'some') { e.oculto = k < 1; e.y = k < 1 ? FLOOR - 2000 : FLOOR; e.vy = 0;
        if (k >= 1) { e.x = mov.x1; e.y = FLOOR; e.oculto = false; A.fx(e.x, FLOOR - 40, skin.cor, 26, 190); A.tremor(4); som(A, 400, .2);
          e.targetX = A.player?.x ?? e.x; e.targetY = (A.player?.y ?? FLOOR) - 30; L.leque(e, A, mov.art, { n: 3, v: 230 }); e.stateTimer = Math.max(e.stateTimer, .7); mov = null; } } }
    if (e && !e.oculto && e.state === 'recover' && skin.falas.length) { falaT -= dt; if (falaT <= 0) { falaT = 6 + hsh(e.pattern || 1) * 4;
      const f = skin.falas[(e.pattern || 0) % skin.falas.length]; A.floating(e.x, e.y - skin.nomeY - 30, f, skin.cor); } }
  }

  /* ======================================================================
     DESENHO: o vilão (mesmo desenho da C2, maior), os tiros e o chão
     ====================================================================== */
  const R = (x, y, w, h, col) => { if (w <= 0 || h <= 0) return; c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const INK = '#1a1420';
  const txt = (s, x, y, col, o = {}) => { const f = window.CampanhaCamadas?.kit?.pxText; if (f) return f(c, s, x, y, col, o); c.save(); c.font = `bold ${8 * (o.s || 1)}px monospace`; c.textAlign = o.align || 'center'; c.textBaseline = 'top'; c.fillStyle = col; c.fillText(s, x, y); c.restore(); };
  function motoTonhao(x, y, d, t) { // a moto do Tonhão por baixo dele na investida
    c.save(); c.translate(Math.round(x), Math.round(y)); c.scale(d * 1.4, 1.4);
    R(-30, -6, 60, 4, 'rgba(0,0,0,.3)'); for (const wx of [-20, 20]) { R(wx - 10, -22, 20, 20, INK); R(wx - 7, -19, 14, 14, '#4a4e56'); R(wx - 3, -15, 6, 6, Q(t, 16) % 2 ? '#c8ccd0' : '#8a8e96'); }
    R(-18, -30, 34, 10, INK); R(-16, -28, 30, 6, '#f08a24'); R(-16, -28, 30, 2, '#ffd070'); R(10, -40, 6, 12, INK); R(12, -44, 12, 4, '#3a3a3a'); R(22, -34, 6, 5, '#fff2b0'); R(-26, -22, 12, 4, '#8a8e96');
    for (let i = 0; i < 4; i++) R(-34 - i * 8 - (Q(t, 14) % 2) * 3, -18 - i * 3, 6 + i * 2, 4 + i, `rgba(180,170,160,${.5 - i * .1})`);
    c.restore(); }
  function desenharChefe(ctx, x, y, o = {}) {
    if (!skin) return; c = ctx; const e = chefe, esc = skin.escala * (o.scale || 1), t = o.frame ?? 0;
    if (e?.oculto) { // sumiu: só um brilho no chão onde vai sair
      for (let i = 0; i < 6; i++) R(x - 20 + hsh(i + Q(t, 10)) * 40, FLOOR - 8 - hsh(i * 3 + Q(t, 10)) * 30, 3, 3, skin.cor); return; }
    const prepara = e?.state === 'windup', ataca = e?.state === 'firing', u = prepara ? clamp(1 - e.stateTimer / (e.windupDuration || 1), 0, 1) : 0;
    const carga = prepara ? u * u : 0, golpeK = ataca ? Math.sin(Math.min(1, ((t - (e.visualAttackAt ?? t)) / .45)) * Math.PI) : 0, d = o.facing < 0 ? -1 : 1;
    if (skin.slug === 'tonhao' && o.dash) motoTonhao(x, y + 2, d, t);
    // o irmão gêmeo luta junto (fica um passo atrás e imita)
    if (skin.dupla) { c.save(); c.translate(Math.round(x - d * 64), Math.round(y)); c.scale(esc * .96 * (1 + carga * .04), esc * .96 * (1 - carga * .06)); try { window.Art.drawCharacter(c, skin.dupla, 0, 0, { ...o, scale: 1, frame: t + .3 }); } catch (x2) {} c.restore(); }
    c.save(); c.translate(Math.round(x), Math.round(y - (skin.slug === 'tonhao' && o.dash ? 18 : 0)));
    c.scale(esc * (1 + carga * .055 - golpeK * .035), esc * (1 - carga * .085 + golpeK * .052)); c.rotate(d * (golpeK * .08 - carga * .05));
    try { window.Art.drawCharacter(c, skin.tipo, 0, 0, { ...o, scale: 1, attack: prepara || ataca, attackProgress: prepara ? carga * .24 : ataca ? .25 + golpeK * .72 : 0 }); } catch (x2) {}
    c.restore();
    // carregando o golpe: faíscas na cor do vilão subindo em volta do corpo (nada de caixa lisa)
    if (prepara) { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 10; i++) { const ph = (t * 1.6 + i / 10) % 1, a = i / 10 * TAU + t * 2, rx = 30 + carga * 10; c.globalAlpha = (1 - ph) * (.4 + carga * .5);
      R(x + Math.cos(a) * rx - 2, y - 8 - ph * alto() * 1.1, 4, 4, i % 3 ? skin.cor : '#ffffff'); } c.restore(); }
  }

  /* ---------- os tiros em pixel art ('#' contorno, 1 sombra, 2 cor, 3 luz, 4 detalhe) ---------- */
  const MAPAS = {
    balao: ['#c8b8c8 #f4eef4 #ffffff #d0508a', '.##########. #3333333332# #3424242422# #3222222222# .#22211111#. ..#21###.... ..#1#....... ..##........'],
    celular: ['#1a1a22 #3a5a8a #9ad8ff #c8c8d0', '.########. #44444444# #43333322# #43333222# #43332222# #43322222# #43222221# #42222211# #44444444# #44.##.44# #44444444# .########.'],
    chinelo: ['#c83a6a #ff6aa0 #ffc0d8 #ffffff', '..#########.. .#3333332222#. #33244442222## #22222222222## .#11111111111# ..###########.'],
    camisa: ['#2a5a9a #4a8ae0 #8ac0ff #ffffff', '.###....###. #332####233# #32222222223# .##2222222##. ..#2222222#.. ..#2244422#.. ..#2222222#.. ..#1111111#.. ..#########..'],
    nota: ['#2a5a2a #6aa86a #a8e0a8 #2a3a2a', '############## #3333333333332# #3244222224422# #3222244442222# #3244222224422# #2222222222221# ##############'],
    recibo: ['#a8a8a0 #f0ece0 #ffffff #f08a24', '########## #33333332# #34444432# #32222222# #34444222# #32222222# #34442222# #22222221# #2.2.2.2.# .#.#.#.#.'],
    capacete: ['#1a3a6a #2c5a9e #6a9ae0 #2a3a46', '...######... .##333332##. #3333322222# #3222222222# #2244444444# #2244444444# ############'],
    pneu: ['#141418 #2a2a30 #5a5a62 #c8ccd0', '..######.. .#222222#. #22#44#22# #2#4334#2# #2#4334#2# #22#44#22# .#221122#. ..######..'],
    moto: ['#2a2a30 #c46a1a #ffb06a #6a6a72', '..........##...... .........#44#..... ...#######3#...... ..#33333332##..... .#3222222222####.. #32222222222222##. #22211111111122##. .#####....######.. #44444#..#44444#.. #4#3#4#..#4#3#4#.. #44444#..#44444#.. .#####....#####...'],
    biscoito: ['#c8a878 #f0e0b8 #fffaf0 #d8b880', '..######.. .#332222#. #33#..#22# #3#....#2# #2#....#1# #22#..#11# .#221111#. ..######..'],
    fruta: ['#8a1a10 #e8402a #ff8a6a #3a8a2a', '...##... ..#44#.. .######. #332222# #322222# #222221# .#2211#. ..####..'],
    melancia: ['#1a5a1a #e83a3a #ff8a8a #2a1a10', '############ #3343343332# #2242242221# .#22222221#. ..#111111#.. ...######...'],
    carrinho: ['#3a3a42 #8a8e96 #c8ccd0 #c84a2a', '#............. ############## .#3#3#3#3#3#.# .#2#2#2#2#2#.. .###########.. ..#4......#4.. ..##......##..'],
    forma: ['#3a3a42 #8a8e96 #f0e0b8 #e8a040', '############ #4444444444# #3##3##3##4# #3##3##3##4# #4444444444# ############'],
    flash: ['#8a8aa0 #e8f0ff #ffffff #ffe070', '....#.... ...#3#... .#.#3#.#. ..#333#.. ###343### ..#333#.. .#.#3#.#. ...#3#... ....#....'],
    like: ['#8a1a3a #e83a6a #ff8aaa #ffffff', '.##...##. #33#.#32# #3422222# #3222222# .#22221#. ..#221#.. ...#1#... ....#....'],
    drone: ['#2a2a30 #5a5a62 #a8a8b0 #ff3a3a', '###..........### #33#........#33# .##############. ..#3333333333#.. ..#2224442222#.. ...#22222221#... ....########....'],
    grao: ['#2a1408 #6a3a18 #9a5a2a #3a1a08', '.####. #3322# #32#2# #2#21# #2#11# .####.'],
    xicara: ['#8a8a92 #f0f0f4 #ffffff #6a3a18', '.#######... #4444444#.. #3333332###. #3222222#.# #3222222###. .#222221#.. ..######...'],
    garrafa: ['#2a2a30 #c84a2a #ff8a6a #c8ccd0', '..####.. ..#44#.. .######. #433332# #432222# #422222# #422222# #422221# .######.'],
    bala: ['#6a4a08 #c8a020 #fff0a0 #3a3a42', '.####### #3322224# #2222114# .#######'],
    punho: ['#7a1a10 #e8433a #ff9a8a #ffffff', '..#####... .#33332#.. #3332222#. #3222222## #3222222#4# #2222221#4# .#222211##. ..#######..'],
    cadeira: ['#4a1010 #a82a2a #e86a5a #3a2a1a', '.######. #333332# #322222# #322222# ######## #422224# #4#..#4# ##....##'],
    mascara: ['#8a7a5a #f0e8d0 #ffffff #1a1420', '.########. #33333332# #3##22##2# #32222222# #22#222#2# .#2###21#. ..#2221#.. ...####...'],
    pixel: ['#0a3a3a #5ae0d0 #c8fff8 #ff5ad8', '###### #3324# #3224# #2221# #4411# ######'],
    mouse: ['#2a2a30 #5a5e66 #a8acb4 #5ae0d0', '...#..... ...#..... ..#####.. .#33#32#. #334#422# #3222222# #2222222# #2222221# .#22211#. ..#####..'],
    tecla: ['#3a3a42 #c8ccd0 #ffffff #1a1a1a', '######## #333332# #344432# #334332# #334332# #222221# ########'],
    pao: ['#a8702a #e8b85a #fff0a0 #c88a3a', '..####.. .#3332#. #332242# #322222# #242221# .#2211#. ..####..'],
    pente: ['#3a2a1a #c8902a #ffd070 #3a2a1a', '############## #333333333332# #22222222222## #4#4#4#4#4#4#. #.#.#.#.#.#.#.'],
    gel: ['#2a6a8a #5ac8f0 #c8f0ff #ffffff', '...##... ..#33#.. .#3432#. #334222# #322222# #222221# .#2211#. ..####..'],
    carteiraEsc: ['#5a3a1a #a8742a #d8a050 #3a3a42', '############ #3333333332# ############ .#4......#4# .#4......#4# .#44444444#. .#4......#4# .##......##.'],
    convite: ['#a89878 #f4ecd8 #ffffff #e83a3a', '############ #3333333333# #2333443332# #2233443322# #2223333222# #2222222222# ############'],
    papel: ['#a8a8a0 #e8e8e0 #ffffff #8a8a90', '..####.. .#3423#. #332242# #423324# #242232# #322411# .#2141#. ..####..'],
    bilhete: ['#c8b878 #f8f0c8 #ffffff #9a7ad8', '########## #33333332# #34434432# #32222222# #34444222# #22222221# ##########'],
    caco: ['#5a2a6a #d2aaff #f8f0ff #ff8aaa', '.##.. #33#. #342# #2221# .#21# ..##.'],
    asa: ['#3a2a5a #9a7ad8 #d2aaff #ffffff', '..........#### ......####3332# ..####33332222# ##3333222221##. .###########...'],
    retrato: ['#5a3a1a #c8902a #ffd070 #8ac8ff', '########## #33333332# #3######2# #3#4444#2# #3#4##4#2# #3######2# #22222221# ##########'],
    telefone: ['#1a1a1a #3a3a42 #6a6a72 #d2aaff', '.####......####. #3332######3332# #3222333333222#. .###222222221##. ....########....']
  };
  const cache = new Map();
  function img(k) { if (cache.has(k)) return cache.get(k); const m = MAPAS[k]; if (!m) return null; const [pal, mapa] = m, linhas = mapa.split(' '), cores = [INK, ...pal.split(' ')];
    const cv = document.createElement('canvas'); cv.width = Math.max(...linhas.map((l) => l.length)); cv.height = linhas.length; const gx = cv.getContext('2d');
    linhas.forEach((l, yy) => { for (let xx = 0; xx < l.length; xx++) if (l[xx] !== '.') { gx.fillStyle = cores[l[xx] === '#' ? 0 : +l[xx]]; gx.fillRect(xx, yy, 1, 1); } }); cache.set(k, cv); return cv; }
  const TAM = { moto: 2, carrinho: 2, pente: 1.7, asa: 2, telefone: 1.7, camisa: 1.7, nota: 1.5, carteiraEsc: 1.8, cadeira: 2, melancia: 1.8, forma: 1.7, mascara: 1.8, retrato: 1.7, pneu: 2, convite: 1.6, balao: 2, grao: 2, caco: 2.2, pixel: 2.2 };
  const GIRA = ['chinelo', 'capacete', 'pneu', 'biscoito', 'mouse', 'tecla', 'pente', 'mascara', 'retrato', 'cadeira', 'carteiraEsc', 'caco', 'papel', 'recibo', 'xicara', 'garrafa', 'convite'];
  function desenharTiro(s, t) {
    const v = s.variante; if (!c) return;
    if (v === 'cabo') { const d = Math.sign(s.vx) || 1; for (let i = 0; i < 9; i++) R(s.x - d * i * 7 - 4, s.y - 2 + (i % 2), 8, 4, i % 2 ? '#2a6aa8' : '#4a9ae8'); R(s.x - 7, s.y - 5, 12, 10, INK); R(s.x - 6, s.y - 4, 10, 8, '#c8ccd0'); R(s.x - 4, s.y - 2, 6, 4, '#e8c24c'); return; }
    if (v === 'palavra') { const pal = ['NUNCA', 'FORA', 'PASSADO', 'TCHAU', 'ESQUECE'], w = 46, s2 = pal[(s.semente ??= (Math.random() * 5) | 0) % 5]; R(s.x - w / 2 - 2, s.y - 9, w + 4, 18, INK); R(s.x - w / 2, s.y - 7, w, 14, '#f8f0ff'); R(s.x - w / 2, s.y + 5, w, 2, '#d2aaff'); txt(s2, s.x, s.y - 4, '#5a2a6a'); return; }
    const im = img(v); if (!im) { R(s.x - 5, s.y - 5, 10, 10, INK); R(s.x - 4, s.y - 4, 8, 8, skin?.cor || '#e8433a'); return; }
    const k = TAM[v] || 1.5, w = im.width * k, h = im.height * k, d = Math.sign(s.vx || 1);
    // rastro curto na cor do vilão (igual aos golpes da C1)
    if (Math.hypot(s.vx || 0, s.vy || 0) > 60) { c.save(); c.globalAlpha = .35; const n = Math.hypot(s.vx, s.vy); for (let i = 1; i <= 3; i++) R(s.x - s.vx / n * i * 7 - 2, s.y - s.vy / n * i * 7 - 2, 5 - i, 5 - i, skin?.cor || '#ffffff'); c.restore(); }
    c.save(); c.imageSmoothingEnabled = false; c.translate(Math.round(s.x), Math.round(s.y));
    if (GIRA.includes(v)) c.rotate(((Q(t, 12) + (s.semente ??= (Math.random() * 4) | 0)) % 4) * Math.PI / 2 * d);
    else if (v === 'flash' || v === 'like' || v === 'pixel') { const p = 1 + (Q(t, 10) % 2) * .15; c.scale(p, p); }
    else c.scale(-d, 1);
    c.drawImage(im, -Math.round(w / 2), -Math.round(h / 2), Math.round(w), Math.round(h)); c.restore();
    if (v === 'moto') for (let i = 1; i < 4; i++) R(s.x - d * (18 + i * 8), s.y + 4 - i * 2, 6 + i * 2, 4 + i, `rgba(170,160,150,${.5 - i * .1})`);
  }

  /* ---------- chão: áreas (minas), colunas e ondas nos estilos da C2 ---------- */
  const PAL = {
    c2agua: ['#1a4a7a', '#3a8ad8', '#8ad0ff', '#e8f8ff'], c2cafe: ['#2a1408', '#5a3418', '#8a5a30', '#e8d0a0'], c2gel: ['#2a6a8a', '#5ac8f0', '#c8f0ff', '#ffffff'],
    c2oleo: ['#0a0a0c', '#2a2a30', '#5a5a6a', '#c8a0ff'], c2polvilho: ['#a89878', '#e8dcc0', '#fffaf0', '#ffffff'], c2poeira: ['#5a4a3a', '#8a7a62', '#b8a888', '#e0d4bc'],
    c2grao: ['#2a1408', '#6a3a18', '#9a5a2a', '#c8904a'], c2palco: ['#3a1a0a', '#8a4a2a', '#c87a4a', '#e8433a'], c2fogo: ['#8a1a10', '#e8502a', '#ffa03a', '#ffe070'],
    c2like: ['#8a1a3a', '#e83a6a', '#ff8aaa', '#ffffff'], c2zap: ['#0a5a2a', '#25d366', '#a8f0c0', '#ffffff'], c2papel: ['#8a8a90', '#e8e8e0', '#ffffff', '#d2aaff'],
    c2som: ['#8a4a10', '#f08a24', '#ffd070', '#ffffff'], c2audio: ['#8a2a5a', '#e48fb0', '#ffd0e8', '#ffffff'], c2visor: ['#3a4a6a', '#c8d8ff', '#ffffff', '#ff3a3a'],
    c2refletor: ['#8a7a20', '#e8d84a', '#fff4a0', '#ffffff'], c2pixel: ['#0a3a3a', '#5ae0d0', '#c8fff8', '#ff5ad8'], c2fio: ['#3a2a5a', '#9a7ad8', '#d2aaff', '#ffffff'],
    c2vitral: ['#3a1a6a', '#9a7ad8', '#5ad0ff', '#ffd24a'], c2topete: ['#8a6a10', '#ffd24a', '#fff0a0', '#ffffff'], c2cortina: ['#4a0a10', '#a81a2a', '#e8433a', '#e8c24c'],
    c2saco: ['#5a4a2a', '#b09a6a', '#e0d0a0', '#6a3a1a'], c2contrapeso: ['#3a3a42', '#7a6a4a', '#b0a07a', '#c84a2a'], c2tenis: ['#2a2a3a', '#e8e8f0', '#ffffff', '#9a7ad8']
  };
  const FAM = { c2agua: 'jato', c2cafe: 'jato', c2gel: 'jato', c2oleo: 'jato', c2polvilho: 'poeira', c2poeira: 'poeira', c2grao: 'poeira', c2palco: 'poeira', c2fogo: 'fogo',
    c2like: 'confete', c2zap: 'confete', c2papel: 'confete', c2som: 'raio', c2audio: 'raio', c2visor: 'luz', c2refletor: 'luz', c2pixel: 'pixel', c2fio: 'raio', c2vitral: 'vitral',
    c2topete: 'luz', c2cortina: 'cortina', c2saco: 'queda', c2contrapeso: 'queda', c2tenis: 'queda' };
  const ESTILOS = Object.keys(PAL);
  let X = null;
  function chaoEstilo(est) { return (h, chao, t, alt) => { if (!X) return; c = X; const P = PAL[est], x0 = h.x - h.r, w = h.r * 2, f = Q(t, 14), fam = FAM[est];
    if (fam === 'jato' || fam === 'cortina') { const n = 8; for (let i = 0; i < n; i++) { const hh = alt * (.55 + .45 * hsh(i + f * .3 + h.x)), xx = x0 + i * w / n; R(xx, chao - hh, w / n + 1, hh, P[1 + (i % 2)]); R(xx, chao - hh, w / n + 1, 3, P[3]); }
      for (let i = 0; i < 8; i++) R(x0 + hsh(i * 3 + f) * w, chao - hsh(i + f) * alt, 4, 4, P[3]); if (est === 'c2cafe') for (let i = 0; i < 3; i++) R(x0 + 10 + i * w / 3, chao - alt - 8 - ((t * 30 + i * 9) % 20), 4, 6, 'rgba(255,255,255,.4)'); return; }
    if (fam === 'poeira' || fam === 'queda') { R(x0 + 6, chao - 8, w - 12, 8, P[0]); R(x0 + 12, chao - 12, w - 24, 5, P[1]);
      for (let i = 0; i < 14; i++) { const a = hsh(i + f * .2 + h.x), yy = chao - 8 - a * alt, xx = h.x + (hsh(i * 3 + f) - .5) * w * (.3 + a * .7); R(xx - 4, yy - 4, 8, 8, P[1 + (i % 3)]); R(xx - 2, yy - 3, 3, 2, P[3]); } return; }
    if (fam === 'fogo') { for (let i = 0; i < 9; i++) { const xx = x0 + 6 + i * (w - 12) / 8, hh = alt * (.4 + .6 * hsh(i + f * .37)); R(xx - 7, chao - hh, 14, hh, P[0]); R(xx - 5, chao - hh * .75, 10, hh * .75, P[1]); R(xx - 3, chao - hh * .45, 6, hh * .45, P[3]); } return; }
    if (fam === 'confete' || fam === 'pixel') { R(x0 + 4, chao - 6, w - 8, 6, P[0]); for (let i = 0; i < 12; i++) { const ph = (t * 1.5 + i * .23) % 1, s = fam === 'pixel' ? 6 : 8; R(x0 + hsh(i + h.x) * (w - 8), chao - 6 - Math.sin(ph * Math.PI) * alt * .8, s, s, ph > .5 ? P[2] : P[i % 3 ? 1 : 3]); }
      if (est === 'c2zap') { R(h.x - 14, chao - alt * .6 - 10, 28, 16, INK); R(h.x - 12, chao - alt * .6 - 8, 24, 12, '#ff3a3a'); txt('99+', h.x, chao - alt * .6 - 6, '#ffffff'); } return; }
    // raio, luz, vitral: faixa de luz e zigue-zague
    c.save(); c.globalCompositeOperation = 'lighter'; R(x0, chao - alt, w, alt, P[1] + '30'); c.restore();
    for (let k = 0; k < 3; k++) { let px = x0, py = chao - 4; for (let s = 1; s <= 8; s++) { const nx = x0 + w * s / 8, ny = chao - 4 - hsh(k * 17 + s + f) * alt; for (let j = 0; j <= 4; j++) R(px + (nx - px) * j / 4 - 1, py + (ny - py) * j / 4 - 1, 3, 3, k ? P[2] : P[3]); px = nx; py = ny; } } }; }
  function pilarEstilo(est) { return (h, b, t, idade) => { if (!X) return; c = X; const P = PAL[est], f = Q(t, 14), sobe = clamp(idade / .1, 0, 1), topo = b.chao - b.alt * sobe, cx = b.x0 + b.w / 2, fam = FAM[est];
    if (fam === 'queda' || est === 'c2refletor') { // cai do alto e bate no chão
      const k = clamp(idade / .12, 0, 1), hh = est === 'c2tenis' ? 46 : est === 'c2refletor' ? 40 : Math.min(b.alt, 70), y = b.topo + (b.chao - hh - b.topo) * k;
      if (est !== 'c2tenis') R(cx - 1, 0, 2, y, '#2a2a2a');
      if (est === 'c2saco') { R(b.x0 - 2, y - 2, b.w + 4, hh + 4, INK); R(b.x0, y + 6, b.w, hh - 6, P[1]); R(b.x0 + 6, y, b.w - 12, 10, P[2]); R(b.x0 + 4, y + hh * .4, b.w - 8, 16, P[3]); txt('1 KG', cx, y + hh * .4 + 4, '#f0e0b8'); }
      else if (est === 'c2contrapeso') { R(b.x0 - 2, y - 2, b.w + 4, hh + 4, INK); R(b.x0, y, b.w, hh, P[1]); R(b.x0, y, b.w, 4, P[2]); for (let x = b.x0 + 6; x < b.x0 + b.w - 4; x += 10) R(x, y + 8, 3, hh - 14, P[0]); R(cx - 10, y + hh / 2 - 6, 20, 12, P[3]); txt('KG', cx, y + hh / 2 - 4, '#ffffff'); }
      else if (est === 'c2tenis') { R(b.x0 - 2, y + 10, b.w + 4, hh - 8, INK); R(b.x0, y + 12, b.w, hh - 12, P[1]); R(b.x0, y + hh - 10, b.w, 8, P[3]); R(b.x0 + 4, y + 2, b.w * .5, 14, P[1]); for (let i = 0; i < 4; i++) R(b.x0 + 8 + i * 8, y + 16, 5, 3, INK); R(b.x0 + b.w * .55, y + 22, b.w * .3, 4, '#c84a2a'); }
      else { R(cx - 22, y - 4, 44, 30, INK); R(cx - 20, y - 2, 40, 26, '#3a3a42'); R(cx - 14, y + 18, 28, 8, P[2]); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .25; R(b.x0, y + 26, b.w, b.chao - y - 26, P[2]); c.restore(); }
      if (k >= 1) for (let i = 0; i < 8; i++) R(b.x0 - 10 + hsh(i + f) * (b.w + 20), b.chao - 6 - hsh(i * 5 + f) * 18, 4, 4, P[2]);
      return; }
    if (fam === 'luz' || fam === 'raio' || fam === 'vitral' || fam === 'pixel') { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) R(b.x0 + i * 5, topo, b.w - i * 10, b.chao - topo, P[1] + '28'); c.restore();
      if (fam === 'vitral') { for (let yy = topo; yy < b.chao; yy += 12) for (let xx = b.x0 + 4; xx < b.x0 + b.w - 4; xx += 12) R(xx, yy, 10, 10, [P[1], P[2], P[3], '#ff8aaa'][((xx + yy) / 12 + f) & 3]); }
      else if (fam === 'pixel') { for (let i = 0; i < 18; i++) R(b.x0 + hsh(i + f) * (b.w - 8), topo + hsh(i * 3 + f) * (b.chao - topo), 8, 8, P[1 + (i % 3)]); }
      else { R(cx - 4, topo, 8, b.chao - topo, P[2]); R(cx - 1, topo, 2, b.chao - topo, P[3]); }
      for (let i = 0; i < 8; i++) R(b.x0 + hsh(i + f) * b.w, topo + hsh(i * 3 + f) * (b.chao - topo), 3, 3, P[3]);
      if (est === 'c2visor') { const m = 10; for (const [ax, ay, sx, sy] of [[b.x0, topo, 1, 1], [b.x0 + b.w, topo, -1, 1], [b.x0, b.chao, 1, -1], [b.x0 + b.w, b.chao, -1, -1]]) { R(ax - (sx < 0 ? m : 0), ay - (sy < 0 ? 3 : 0), m, 3, '#ffffff'); R(ax - (sx < 0 ? 3 : 0), ay - (sy < 0 ? m : 0), 3, m, '#ffffff'); } if (Q(t, 3) % 2) { R(b.x0 + 6, topo + 6, 8, 8, '#ff3a3a'); txt('REC', b.x0 + 26, topo + 7, '#ffffff'); } }
      return; }
    if (fam === 'cortina') { for (let i = 0; i < 6; i++) { const xx = b.x0 + i * b.w / 6; R(xx, topo, b.w / 6 + 1, b.chao - topo, P[1 + (i % 2)]); R(xx + 2, topo, 3, b.chao - topo, P[0]); } R(b.x0, topo, b.w, 10, P[3]); return; }
    // jato (água, café, gel, óleo, polvilho, confete...)
    for (let i = 0; i < 7; i++) { const xx = b.x0 + i * b.w / 7, hh = (b.chao - topo) * (.8 + .2 * hsh(i + f * .3)); R(xx, b.chao - hh, b.w / 7 + 1, hh, P[1 + (i % 2)]); R(xx, b.chao - hh, b.w / 7 + 1, 3, P[3]); }
    for (let i = 0; i < 10; i++) R(b.x0 + hsh(i * 3 + f) * b.w - 2, topo + hsh(i + f) * (b.chao - topo), 4, 4, P[3]);
    if (est === 'c2agua') { R(cx - 14, 0, 28, 14, INK); R(cx - 12, 2, 24, 10, '#8a8e96'); R(cx - 12, 2, 24, 3, '#c8ccd0'); } }; }
  function cristaEstilo(est) { return (h, cx, dir, chao, t) => { if (!X) return; c = X; const P = PAL[est], f = Q(t, 14);
    for (let i = 0; i < 7; i++) { const hh = 58 * (1 - Math.abs(i - 4) / 5) * (.9 + .1 * ((f + i) % 2)), xx = cx - 14 + i * 4; R(xx, chao - hh, 4, hh, P[1 + (i % 2)]); R(xx, chao - hh, 4, 3, P[3]); }
    if (FAM[est] === 'raio') for (let k = 1; k <= 3; k++) { const r = k * 10 + (t * 40) % 10; R(cx - dir * r - 2, chao - 30 - k * 4, 3, 8 + k * 6, P[2]); }
    for (let i = 0; i < 5; i++) { const ph = (t * 3 + i * .2) % 1; R(cx - dir * (4 + ph * 30) - 2, chao - 30 - Math.sin(ph * Math.PI) * 20, 4, 4, P[i % 2 ? 2 : 3]); } }; }
  let registrado = false;
  function registrar() {
    if (registrado) return; const G = window.Golpes, GC = window.GolpesChefes; if (!G || !GC) return; registrado = true;
    for (const est of ESTILOS) { if (G.CHAO_ESTILO && !G.CHAO_ESTILO[est]) G.CHAO_ESTILO[est] = chaoEstilo(est); if (G.CRISTA && !G.CRISTA[est]) G.CRISTA[est] = cristaEstilo(est);
      if (GC.PILAR && !GC.PILAR[est]) GC.PILAR[est] = pilarEstilo(est); if (GC.COR_AVISO) GC.COR_AVISO[est] = PAL[est][2]; }
    // o GolpesChefes.tiro já transladou o ctx para (s.x, s.y): desfaz para desenhar em coordenadas do mundo
    if (GC.TIROS && !GC.TIROS[DONO]) GC.TIROS[DONO] = { enemyBullet: (s, t) => { if (!X) return; c = X; c.save(); c.translate(-Math.round(s.x), -Math.round(s.y)); try { desenharTiro(s, t); } finally { c.restore(); } } };
  }

  /* ---------- marcas no chão do mundo: sombra do salto, "VAI SAIR AQUI!", FAIXA SEGURA, setas das bordas ---------- */
  function desenharMarcas(home, camera, t) {
    for (const m of marcas) { const k = clamp(m.t / m.dur, 0, 1), pisca = Q(t, 8) % 2;
      if (m.tipo === 'sombra') { const x = m.x, r = 16 + k * 46; c.save(); c.globalAlpha = .35 + k * .35; for (let yy = -6; yy <= 6; yy += 2) { const w = r * Math.sqrt(1 - (yy / 7) ** 2); R(x - w, FLOOR + yy - 2, w * 2, 2, '#140a10'); } c.restore();
        R(x - 2, FLOOR - 40 - (1 - k) * 60, 4, 30, skin.cor); txt('SAIA DA SOMBRA!', x, FLOOR - 60 - (1 - k) * 60, pisca ? '#ffffff' : skin.cor); }
      else if (m.tipo === 'saida') { const x = m.x; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + t * 3, rr = 34 * (1 - k * .5); R(x + Math.cos(a) * rr - 2, FLOOR - 30 + Math.sin(a) * rr * .4 - 2, 4, 4, skin.cor); }
        c.save(); c.globalAlpha = .25 + k * .4; R(x - 30, FLOOR - 6, 60, 6, skin.cor); c.restore(); R(x - 62, FLOOR - 104, 124, 18, INK); R(x - 60, FLOOR - 102, 120, 14, pisca ? skin.cor : '#2a1a2a'); txt('VAI SAIR AQUI!', x, FLOOR - 99, pisca ? INK : '#ffffff'); }
      else if (m.tipo === 'segura') { c.save(); c.globalAlpha = .22 + (pisca ? .12 : 0); R(m.x0, 0, m.x1 - m.x0, FLOOR, '#5af07a'); c.restore(); R(m.x0, FLOOR - 4, m.x1 - m.x0, 4, '#5af07a');
        const cx = (m.x0 + m.x1) / 2; R(cx - 46, FLOOR - 130, 92, 18, INK); R(cx - 44, FLOOR - 128, 88, 14, '#2a8a3a'); txt('FAIXA SEGURA', cx, FLOOR - 125, '#e8ffe8'); }
      else if (m.tipo === 'seta') { const x = m.x; for (let i = 0; i < 3; i++) { const xx = x + m.d * (i * 14 + (t * 60) % 14); R(xx - 3, FLOOR - 70 - 6, 6, 12, pisca ? '#ffffff' : skin.cor); R(xx + m.d * 3 - 2, FLOOR - 70 - 3, 4, 6, pisca ? '#ffffff' : skin.cor); } txt('!', x, FLOOR - 96, '#ffffff', { s: 2 }); } }
  }

  /* ======================================================================
     FUNDO E FRENTE: o lugar do vilão (lutas-c1-arena.js) + as marcas
     ====================================================================== */
  function desenharFundo(ctx, camera, time, arena) {
    if (!skin) return false; X = ctx; c = ctx; registrar();
    const home = arena?.homeX ?? (camera + W / 2), fz = chefe?.phase || 1;
    c.save(); c.imageSmoothingEnabled = false;
    let ok = false; try { ok = !!window.C2LutasArena?.fundo?.(ctx, { skin, camera, home, t: time, fz, chefe }); } catch (e) { console.warn('[c2-c1] arena', e); ok = false; }
    if (!ok) { try { const cx = Math.round(skin.centro - home + camera); window.Art?.drawScene?.(ctx, skin.cena, cx, time); ok = true; } catch (e) { ok = false; } }
    c.translate(-camera, 0); desenharMarcas(home, camera, time); c.restore();
    return ok;
  }
  function frente(ctx, camera, time, arena) {
    if (!skin) return; c = ctx; const home = arena?.homeX ?? (camera + W / 2);
    c.save(); try { window.C2LutasArena?.frente?.(ctx, { skin, camera, home, t: time, fz: chefe?.phase || 1, chefe }); } catch (e) {} c.restore();
  }
  // a fumaça do voo do peido: a mesma da C1 (fx verde-claro do game.js)
  function fumaca(particles, p) { if (!particles || !p || Math.random() > .35 || particles.length > 140) return; particles.push({ x: p.x, y: p.y + 3, vx: (Math.random() - .5) * 50, vy: (Math.random() - .5) * 50, life: .4, max: .4, color: '#bed970', size: 3 }); }

  const modulo = Object.freeze({ get skin() { return skin; }, tem: (slug) => !!CH[slug], iniciar, kinds, golpe, passo, aviso: (k) => skin?.aviso?.(k) || null,
    desenharChefe, desenharFundo, frente, desenhaPlataformas: true, tiro: () => false, fumaca, CH,
    _teste: { get nIni() { return nIni; }, forcar: (k) => { forcado = k || null; }, deus: (v) => { deus = !!v; }, get chefe() { return chefe; }, golpes: L, get marcas() { return marcas; }, fase: (n) => apiT?.__fase?.(n) } });
  window.C2LutasC1 = modulo;
  window.LutasC1 = (window.LutasC1 || []).concat(modulo);
})();
