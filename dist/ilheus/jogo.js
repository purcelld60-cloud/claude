/* Capítulo 3 · Ilhéus — O RESGATE DO SEU EDILSON.
   Um capítulo inteiro, com motor próprio por cima da tela do jogo (como a Campanha 2), save separado
   (daroca-c3-ilheus) e nada que mexa nos saves das outras campanhas.
   Fases (cenas): 60 Orla (chefe: Caranguejo-Rei) · 61 Centro Histórico (chefe: Dona Trufa) · 62 Fazenda de Cacau
   (chefe final: Coronel Cacau, com o Seu Edilson preso na jaula da Cacauzilla).
   Poderes novos: PIMENTA ARRETADA (Dona Zezé), REDE DO PESCADOR (Netinho) e CARONA DO PAI (Seu Edilson).
   Regras do dono: no golpe o inimigo só pisca (sem onomatopeia, faísca ou câmera lenta); chefes AVISAM
   antes de atacar (faixa no chão) e ficam vulneráveis logo depois. */
(() => {
  'use strict';
  if (window.Ilheus || !window.Art || !window.CampanhaCenarios) return;
  const W = 960, H = 540, FLOOR = 440, KEY = 'daroca-c3-ilheus', GRAV = 1000, TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), safe = (f, d) => { try { return f(); } catch (e) { return d; } };
  const CC = () => window.CampanhaCenarios, RT = () => window.Roteiro, MUS = () => window.CampanhaCutscenes?.musica;
  const px = (c, s, x, y, col, o) => window.CampanhaCamadas?.kit?.pxText?.(c, s, x, y, col, o);
  const DIF = () => window.Difficulty?.getSettings?.() || { hp: 1, windup: 1, recovery: 1, incomingDamage: 1 };
  const sfx = (n) => { if (som) safe(() => RT()?.sfx?.(n)); };

  /* ---------- trilhas sintetizadas novas (axé de praia e o tema do Coronel) ---------- */
  const AC = (s) => s.split(' ');
  safe(() => MUS()?.registrar?.('ilheus', { bpm: 118, timbre: 'triangle', arp: 'square', pizz: true, vol: .55, bat: 'k.sks.sh', comp: [
    [AC('D4 F#4 A4'), 'D3', ['A4', 'D5', 0, 'F#5', 'E5', 0, 'D5', 'B4']], [AC('G3 B3 D4'), 'G2', ['B4', 'D5', 0, 'G5', 'F#5', 0, 'E5', 0]],
    [AC('A3 C#4 E4'), 'A2', ['C#5', 'E5', 0, 'A5', 'G5', 0, 'E5', 'C#5']], [AC('D4 F#4 A4'), 'D3', ['D5', 0, 'A4', 0, 'F#4', 'A4', 'D5', 0]]] }));
  safe(() => MUS()?.registrar?.('coronel', { bpm: 128, timbre: 'square', arp: null, riff: true, vol: .65, bat: 'k.hsk.hs', comp: [
    [AC('A2 C3 E3'), 'A1', ['A4', 0, 'C5', 'A4', 'E5', 0, 'D5', 'C5']], [AC('F2 A2 C3'), 'F1', ['C5', 0, 'A4', 'F4', 'A4', 0, 'C5', 0]],
    [AC('G2 B2 D3'), 'G1', ['B4', 0, 'D5', 'G5', 'F5', 0, 'D5', 'B4']], [AC('E2 G#2 B2'), 'E1', ['G#4', 0, 'B4', 'E5', 'D5', 'C5', 'B4', 'G#4']]] }));
  safe(() => window.Roteiro?.estender?.({ nomes: window.IlheusPersonagens?.nomes || {}, cenarios: { orla: 60, orla_ilheus: 60, centro_ilheus: 61, centro_historico: 61, fazenda: 62, fazenda_cacau: 62 } }));

  /* ---------- liberação e save ---------- */
  const liberada = () => /[?&](ilheus|campanha2)\b/.test(location.search) || !!window.DAROCA_DEV || !!safe(() => window.Campanha2?.liberada?.(), false);
  const novoSave = () => ({ v: 1, passo: 'abertura', cena: 60, x: 260, hp: 100, poderes: [], poder: 0, flags: {}, criado: Date.now(), salvo: 0 });
  let S = null;
  const temSave = () => !!safe(() => JSON.parse(localStorage.getItem(KEY) || 'null')?.passo, false);
  function carregar() { const d = safe(() => JSON.parse(localStorage.getItem(KEY) || 'null'), null); if (!d || typeof d !== 'object' || !PASSOS[d.passo]) return null;
    const s = { ...novoSave(), ...d, flags: d.flags && typeof d.flags === 'object' ? { ...d.flags } : {}, poderes: Array.isArray(d.poderes) ? d.poderes.filter((p) => PODERES[p]) : [] };
    if (![60, 61, 62].includes(s.cena)) s.cena = PASSOS[s.passo].cena || 60; if (!Number.isFinite(s.x)) s.x = 260; s.hp = clamp(Number(s.hp) || 100, 1, 999); return s; }
  function salvar(msg) { if (!S) return; S.cena = cenaId; S.x = Math.round(P.x); S.hp = Math.round(P.hp); S.salvo = Date.now(); safe(() => localStorage.setItem(KEY, JSON.stringify(S))); if (msg) aviso(msg); }

  /* ---------- poderes ---------- */
  const PODERES = {
    pimenta: { nome: 'PIMENTA ARRETADA', cor: '#ff5a2a', recarga: 5, dica: 'Um bafo de fogo de acarajé na frente do Da Roça.' },
    rede: { nome: 'REDE DO PESCADOR', cor: '#5ac8e8', recarga: 6, dica: 'Joga a rede: quem for pego fica preso uns segundos.' },
    carona: { nome: 'CARONA DO PAI', cor: '#ffd24a', recarga: 14, dica: 'O carro a gás do pai atravessa a tela atropelando tudo.' }
  };

  /* ---------- missões ---------- */
  const PASSOS = {
    abertura: { cena: 60 },
    zeze: { obj: 'Ache a Dona Zezé, a baiana do acarajé, na barraca da orla.', cena: 60, alvo: 900, hora: 9.5 },
    orla: { obj: 'Siga pela praia. Dizem que tem um bicho enorme fazendo barulho na areia...', cena: 60, alvo: 2900, hora: 10.5, fase: 'caranguejo' },
    ir_centro: { obj: 'Passe pela Catedral de São Sebastião e siga até o fim da orla, para o Centro Histórico.', cena: 60, alvo: 5120, hora: 16 },
    netinho: { obj: 'Fale com o Netinho Pescador, perto do Teatro Municipal.', cena: 61, alvo: 1480, hora: 16.5 },
    centro: { obj: 'Atravesse o Centro até a fábrica de Chocolates Coronel. Os capangas estão por toda parte.', cena: 61, alvo: 4150, hora: 17.6, fase: 'trufa' },
    taina: { obj: 'Fale com a Tainá, que conhece cada pé de cacau dessa fazenda.', cena: 62, alvo: 720, hora: 7.5 },
    fazenda: { obj: 'Atravesse a cabruca até a Cacauzilla. O Seu Edilson está preso lá no fim!', cena: 62, alvo: 4900, hora: 8.5, fase: 'coronel' },
    zerou: { obj: 'Você resgatou o Seu Edilson! Passeie por Ilhéus à vontade: no menu, VIAJAR leva a cada lugar.', cena: 62, hora: 17.8 }
  };
  const ORDEM = ['abertura', 'zeze', 'orla', 'ir_centro', 'netinho', 'centro', 'taina', 'fazenda', 'zerou'];
  const feito = (p) => ORDEM.indexOf(S?.passo) > ORDEM.indexOf(p);
  function passo(id) { S.passo = id; const p = PASSOS[id]; if (p?.obj) objetivoNovo(p.obj); fase = null; salvar(); }

  /* ---------- pessoas no cenário ---------- */
  const NPC = [
    { id: 'zeze', quem: 'c3_zeze', cena: 60, x: 900, rotulo: 'FALAR COM A DONA ZEZÉ', falas: () => S.passo === 'zeze' ? [
      ['c3_zeze', 'Ôxe, menino! Tu é o filho do Edilson? Careca, bigodinho cinza, óculos... chegou aqui ontem com um carro que VOAVA.'],
      ['daroca', 'É ele! Meu pai! A senhora viu pra onde ele foi?'],
      ['c3_zeze', 'Uns homens de chapéu de palha botaram ele numa caminhonete escrita CHOCOLATES CORONEL. E levaram o carro também.'],
      ['c3_zeze', 'O Coronel Cacau quer o motor do carro a gás pra máquina dele. Ele acha que pode mandar em Ilhéus inteira.'],
      ['daroca', 'Ele mexeu com o carro do meu pai e com o MEU PAI. Agora mexeu comigo.', 'taunted'],
      ['c3_zeze', 'Então leva isso. Acarajé com pimenta arretada: quem come solta fogo pela boca. Aperta o botão de PODER e vê.'],
      ['c3_zeze', 'E cuidado na praia, viu? Os caranguejos de lá estão marrentos... e o rei deles é do tamanho de um fusca.']] :
      [['c3_zeze', pick(['Acarajé quentinho! Quer com pimenta ou SEM pimenta? Sem pimenta não existe, era brincadeira.', 'Cuidado com as gaivotas: elas roubam acarajé da mão do turista!', 'Teu pai é homem bom, menino. Vai buscar ele.'])]], fim: () => { if (S.passo === 'zeze') { ganharPoder('pimenta'); passo('orla'); } } },
    { id: 'netinho', quem: 'c3_netinho', cena: 61, x: 1480, rotulo: 'FALAR COM O NETINHO', falas: () => S.passo === 'netinho' ? [
      ['c3_netinho', 'Tu que é o Da Roça? A Dona Zezé ligou. Disse que tu derrubou o Caranguejo-Rei! Na praia só se fala disso.'],
      ['daroca', 'Ele que começou. Cadê o Coronel?'],
      ['c3_netinho', 'Primeiro tu tem que passar pela fábrica dele, no fim da rua. Quem manda lá é a Dona Trufa, a gerente. Ela é doce só no nome.'],
      ['c3_netinho', 'Leva minha rede de pescador. Joga com o PODER: quem cair nela fica enroscado igual sardinha.'],
      ['daroca', 'Uma pimenta e uma rede. Tô virando cardápio de restaurante de praia.', 'friend']] :
      [['c3_netinho', pick(['Daqui do Pontal dá pra ver a ponte inteirinha. Bonita, né?', 'Peixe bom é peixe que foge. Igual tu, dos capangas.', 'A rede é tua, mas devolve quando acabar, hein!'])]], fim: () => { if (S.passo === 'netinho') { ganharPoder('rede'); passo('centro'); } } },
    { id: 'taina', quem: 'c3_taina', cena: 62, x: 720, rotulo: 'FALAR COM A TAINÁ', falas: () => S.passo === 'taina' ? [
      ['c3_taina', 'Psiu! Abaixa! Tu é o filho do homem do carro voador? Eu trabalho na colheita aqui na fazenda.'],
      ['c3_taina', 'O Coronel prendeu teu pai numa jaula pendurada no guindaste da Cacauzilla, a máquina que faz chocolate sozinha.'],
      ['c3_taina', 'Ele quer ligar a máquina no motor a gás e cobrir Ilhéus de chocolate. Todo mundo comprando só dele.'],
      ['daroca', 'Isso parece bom e ruim ao mesmo tempo.', 'confused'],
      ['c3_taina', 'É ruim. Cuidado com a vassoura-de-bruxa: a praga do cacau aqui anda sozinha e solta esporo roxo. E os macacos do Coronel jogam fruto na cabeça.'],
      ['c3_taina', 'Segue a trilha até o fim. Eu vou soltar as cancelas pra tu passar. Boa sorte, Da Roça!']] :
      [['c3_taina', pick(['O cacau nasce no tronco, sabia? Parece que a árvore tá segurando uma bola.', 'As barcaças são pra secar as amêndoas. O telhado corre quando chove!', 'O mico-leão-de-cara-dourada só existe aqui na nossa mata!'])]], fim: () => { if (S.passo === 'taina') passo('fazenda'); } },
    { id: 'edilson', quem: 'c3_edilson', cena: 62, x: 4980, quando: ['zerou'], rotulo: 'FALAR COM O PAI', falas: () => [['c3_edilson', pick(['Filho, o carro tá inteiro! Só tem cheiro de chocolate agora. Muito cheiro.', 'Teu avô ia ficar orgulhoso. Eu tô MUITO orgulhoso.', 'Depois a gente passa na Dona Zezé. Eu tô devendo uns acarajés pra ela.', 'Dirige com cuidado. Voa com mais cuidado ainda.'])]] }
  ];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  const npcVisivel = (n) => n.cena === cenaId && (!n.quando || n.quando.includes(S.passo)) && !(n.id === 'edilson' && S.passo !== 'zerou');

  /* ---------- estado ---------- */
  const P = { x: 260, y: FLOOR, vx: 0, vy: 0, ground: true, facing: 1, hp: 100, max: 100, gas: 100, attack: 0, attackType: 'paper', inv: 0, dash: 0, cd: { papel: 0, peido: 0, dash: 0, poder: 0 }, lento: 0, anim: 0 };
  let dlgFim = 0, aberto = false, cenaId = 60, cam = 0, t = 0, last = 0, raf = 0, keys = new Set(), pausado = false, som = true, cut = null, dlg = null, banner = null, fase = null, tremor = 0, morto = false, perto = null, fadeT = 0, avisos = [], fps = 60;
  let box = null, cv = null, c = null, toque = false;
  const shots = [], vfx = [], curasPegas = new Set();
  const D = () => CC().lista.find((d) => d.id === cenaId) || { largura: 4800, plataformas: [] };
  const largura = () => CC().largura(cenaId) || 4800;

  /* =====================================================================
     FASES: inimigos, curas, chefe e arena
     ===================================================================== */
  const STATS = {
    caranguejo: { tipo: 'c3_caranguejo', hp: 90, ia: 'carang', dano: 8, alto: 34, larg: 24, vel: 170 },
    gaivota: { tipo: 'c3_gaivota', hp: 50, ia: 'voa', dano: 9, alto: 22, larg: 22, vel: 130 },
    ambulante: { tipo: 'c3i_ambulante', hp: 110, ia: 'tiro', proj: 'coco', dano: 10, alto: 66, larg: 22, vel: 90 },
    capanga: { tipo: 'c3i_capanga', hp: 160, ia: 'corpo', dano: 13, alto: 70, larg: 24, vel: 115 },
    capanga2: { tipo: 'c3i_capanga2', hp: 180, ia: 'corpo', dano: 14, alto: 70, larg: 24, vel: 105 },
    operario: { tipo: 'c3i_operario', hp: 130, ia: 'tiro', proj: 'bombom', dano: 11, alto: 68, larg: 22, vel: 90 },
    macaco: { tipo: 'c3_macaco', hp: 80, ia: 'tiro', proj: 'cacau', dano: 10, alto: 46, larg: 20, vel: 140 },
    vassoura: { tipo: 'c3_vassoura', hp: 120, ia: 'esporo', dano: 12, alto: 70, larg: 22, vel: 60 }
  };
  const FASES = {
    caranguejo: { cena: 60, checkpoint: 2420, chefe: { tipo: 'c3_caranguejo_rei', nome: 'CARANGUEJO-REI', titulo: 'O DONO DA AREIA', x: 2980, barras: [650, 650], arena: [2520, 3420], escala: 1, cor: '#e8603a', alto: 80, larg: 64, golpes: [['pinca', 'bolhas', 'investida'], ['pinca', 'onda', 'bolhas', 'investida', 'onda']] },
      intro: 'c3_vilao_caranguejo', derrota: 'c3_derrota_caranguejo', xp: 500,
      inimigos: [['caranguejo', 1150], ['gaivota', 1300], ['caranguejo', 1500], ['ambulante', 1750], ['caranguejo', 1950], ['gaivota', 2050], ['caranguejo', 2200], ['ambulante', 2300]], curas: [1650, 2380] },
    trufa: { cena: 61, checkpoint: 3640, chefe: { tipo: 'c3_trufa', nome: 'DONA TRUFA', titulo: 'A GERENTE DA FÁBRICA', x: 4200, barras: [780, 780], arena: [3760, 4680], escala: 1.35, cor: '#d0803a', alto: 92, larg: 32, golpes: [['trufas', 'poca', 'bombom'], ['trufas', 'granulado', 'bombom', 'poca', 'granulado']] },
      intro: 'c3_vilao_trufa', derrota: 'c3_derrota_trufa', xp: 600,
      inimigos: [['capanga', 1800], ['operario', 2050], ['capanga', 2350], ['gaivota', 2500], ['operario', 2700], ['capanga2', 2950], ['operario', 3200], ['capanga', 3400]], curas: [2200, 3100, 3560] },
    coronel: { cena: 62, checkpoint: 4300, final: true, chefe: { tipo: 'c3_coronel', nome: 'CORONEL CACAU', titulo: 'O DONO DE TUDO (ELE ACHA)', x: 4900, barras: [820, 820, 860], arena: [4420, 5380], escala: 1.4, cor: '#e8c24c', alto: 96, larg: 34, golpes: [['bengala', 'cacau', 'bengala'], ['bengala', 'capangas', 'esporos', 'cacau'], ['cacauzilla', 'bengala', 'esporos', 'cacau', 'capangas', 'cacauzilla']] },
      intro: 'c3_vilao_coronel', derrota: 'c3_resgate', xp: 1200,
      inimigos: [['macaco', 1000], ['capanga', 1250], ['vassoura', 1550], ['macaco', 1800], ['capanga2', 2100], ['vassoura', 2450], ['macaco', 2700], ['capanga', 3000], ['vassoura', 3350], ['macaco', 3600], ['capanga2', 3850], ['vassoura', 4050]], curas: [1400, 2300, 3200, 4200] }
  };
  const FALAS_CHEFE = {
    c3_caranguejo_rei: ['CLAC CLAC!', 'ESSA AREIA É MINHA!', 'VAI VIRAR MOQUECA!', 'PINÇA NELE!'],
    c3_trufa: ['META BATIDA!', 'HORA EXTRA PRA VOCÊ!', 'RECHEIO DE PANCADA!', 'O CORONEL MANDOU!', 'SEM DESCONTO!'],
    c3_coronel: ['EM ILHÉUS QUEM MANDA SOU EU!', 'TEU PAI VAI FICAR NA JAULA!', 'COM ESSE MOTOR, ILHÉUS É MINHA!', 'RESPEITA O CORONEL!', 'CHOCOLATE PRA TODO MUNDO! O MEU!']
  };

  function criarFase(slug) {
    const F = FASES[slug], K = F.chefe, dif = DIF();
    const inimigos = F.inimigos.map(([k, x]) => novoInimigo(k, x));
    const curas = F.curas.map((x) => ({ x, pego: curasPegas.has(slug + x) }));
    const barras = K.barras.map((n) => Math.round(n * (dif.hp || 1)));
    const B = { tipo: K.tipo, x: K.x, y: FLOOR, homeX: K.x, dir: -1, hp: barras[0], max: barras[0], barra: 0, st: 'espera', tt: 0, hit: 0, stun: 0, golpe: null, alvoX: 0, vx: 0, alto: K.alto, larg: K.larg, morto: 0, fala: '', falaT: 0, ataques: 0 };
    const f = { slug, F, K, B, barras, inimigos, curas, projs: [], marcas: [], pocas: [], nuvens: [], ondas: [], arena: false, vencido: false, entrou: false, minions: [] };
    return f;
  }
  function novoInimigo(k, x, extra = {}) { const st = STATS[k]; return { k, st, tipo: st.tipo, x, homeX: x, y: st.ia === 'voa' ? 300 : FLOOR, hp: st.hp, max: st.hp, dir: -1, est: 'patrulha', tt: rnd(0, 1.5), hit: 0, stun: 0, vx: 0, vy: 0, morto: 0, ...extra }; }

  /* ----- dano ----- */
  function danoInimigo(e, n) { if (e.morto) return; e.hp -= n; e.hit = .32; e.vx += (e.x < P.x ? -1 : 1) * 60; if (e.hp <= 0) { e.morto = .001; sfx('plim'); if (Math.random() < .25 && fase) fase.curas.push({ x: e.x, pego: false, solta: true }); } }
  function danoChefe(n, tipo) { const f = fase; if (!f || !f.arena || f.vencido) return; const B = f.B; const vul = B.st === 'recupera' || B.stun > 0;
    n = Math.round(n * (vul ? 1 : .5)); B.hp -= n; B.hit = .3;
    if (B.hp <= 0) { if (B.barra < f.barras.length - 1) { B.barra++; B.hp = B.max = f.barras[B.barra]; B.st = 'troca'; B.tt = 1.4; f.marcas.length = 0; tremor = 8; sfx('vs'); falaChefe(); if (f.F.final && B.barra === 2) chaveDoPai(); }
      else { B.hp = 0; vencer(); } } }
  function ferir(n, de) { if (morto || cut || dlg || P.inv > 0 || P.dash > 0) return; n = Math.round(n * (DIF().incomingDamage || 1)); P.hp = Math.max(0, P.hp - n); P.inv = .9; P.vy = -260; P.ground = false; P.vx = (P.x < de ? -1 : 1) * 220; tremor = Math.max(tremor, 6); sfx('impacto'); if (P.hp <= 0) desmaiar(); }

  /* ----- IA dos inimigos comuns ----- */
  function atualizarInimigos(dt, f) {
    const todos = f.inimigos.concat(f.minions);
    for (const e of todos) {
      if (e.morto) { e.morto += dt; continue; }
      e.hit = Math.max(0, e.hit - dt); e.x += e.vx * dt; e.vx *= Math.pow(.02, dt);
      if (e.stun > 0) { e.stun -= dt; continue; }
      const dx = P.x - e.x, dist = Math.abs(dx), st = e.st; e.tt -= dt;
      if (e.est === 'patrulha') { e.x += Math.sin(t * .8 + e.homeX) * 30 * dt; e.dir = Math.sin(t * .8 + e.homeX) > 0 ? 1 : -1; if (dist < 440) { e.est = 'caca'; e.tt = rnd(.4, 1); } continue; }
      if (e.est !== 'prepara') e.dir = dx > 0 ? 1 : -1;
      if (st.ia === 'corpo' || st.ia === 'carang') {
        if (e.est === 'caca') { if (dist > 52) e.x += Math.sign(dx) * st.vel * dt; else if (e.tt <= 0) { e.est = 'prepara'; e.tt = (st.ia === 'carang' ? .35 : .5) * (DIF().windup || 1); } }
        else if (e.est === 'prepara' && e.tt <= 0) { if (dist < 72 && Math.abs(P.y - e.y) < 60) ferir(st.dano, e.x); e.est = 'caca'; e.tt = rnd(.9, 1.4); e.golpe = .25; }
      } else if (st.ia === 'tiro') {
        if (e.est === 'caca') { const quer = dist < 200 ? -1 : dist > 330 ? 1 : 0; e.x += quer * Math.sign(dx) * st.vel * dt; if (e.k === 'macaco' && Math.random() < dt * .8 && e.vy === 0) e.vy = -300;
          if (e.tt <= 0 && dist < 520) { e.est = 'prepara'; e.tt = .55 * (DIF().windup || 1); } }
        else if (e.est === 'prepara' && e.tt <= 0) { atirar(f, e, st.proj, st.dano); e.est = 'caca'; e.tt = rnd(1.5, 2.3); e.golpe = .3; }
        if (e.vy || e.y < FLOOR) { e.vy += GRAV * dt; e.y += e.vy * dt; if (e.y >= FLOOR) { e.y = FLOOR; e.vy = 0; } }
      } else if (st.ia === 'voa') {
        if (e.est === 'caca') { const hx = P.x - e.dir * 120 + Math.sin(t * 1.5 + e.homeX) * 60; e.x += clamp(hx - e.x, -1, 1) * st.vel * dt; e.y += (290 + Math.sin(t * 3 + e.homeX) * 20 - e.y) * dt * 2; if (e.tt <= 0) { e.est = 'prepara'; e.tt = .45 * (DIF().windup || 1); } }
        else if (e.est === 'prepara' && e.tt <= 0) { e.est = 'mergulho'; const a = Math.atan2(P.y - 40 - e.y, P.x - e.x); e.vx = Math.cos(a) * 420; e.vy = Math.sin(a) * 420; e.tt = .9; }
        else if (e.est === 'mergulho') { e.x += e.vx * dt * .1; e.y += e.vy * dt; if (Math.abs(P.x - e.x) < 26 && Math.abs(P.y - 40 - e.y) < 34) { ferir(st.dano, e.x); e.vy = -300; } if (e.y > FLOOR - 20) e.vy = -Math.abs(e.vy); if (e.tt <= 0) { e.est = 'caca'; e.tt = rnd(1.4, 2.4); e.vy = 0; e.vx = 0; } }
      } else if (st.ia === 'esporo') {
        if (e.est === 'caca') { if (dist > 70) e.x += Math.sign(dx) * st.vel * dt; if (dist < 110 && e.tt <= 0) { e.est = 'prepara'; e.tt = .75 * (DIF().windup || 1); } }
        else if (e.est === 'prepara' && e.tt <= 0) { f.nuvens.push({ x: e.x, r: 95, t: 0, vida: 1.6, dano: st.dano, tick: 0 }); e.est = 'caca'; e.tt = rnd(2, 2.8); sfx('whoosh'); }
      }
      // contato com a parede da arena
      if (f.arena) e.x = clamp(e.x, f.K.arena[0] + 20, f.K.arena[1] - 20);
    }
    f.inimigos = f.inimigos.filter((e) => !e.morto || e.morto < .6); f.minions = f.minions.filter((e) => !e.morto || e.morto < .6);
  }
  function atirar(f, e, tipo, dano, alvo) {
    const tx = alvo ?? P.x, ty = P.y - 40, x0 = e.x + e.dir * 14, y0 = (e.y || FLOOR) - (e.alto || e.st?.alto || 60) * .7;
    if (tipo === 'bombom') { const a = Math.atan2(ty - y0, tx - x0); f.projs.push({ tipo, x: x0, y: y0, vx: Math.cos(a) * 380, vy: Math.sin(a) * 380, g: 0, dano, vida: 2.5 }); }
    else { const T = clamp(Math.abs(tx - x0) / 360, .55, 1.2); f.projs.push({ tipo, x: x0, y: y0, vx: (tx - x0) / T, vy: (ty - y0 - .5 * GRAV * .6 * T * T) / T, g: GRAV * .6, dano, vida: 3 }); }
    sfx('whoosh');
  }

  /* ----- chefes ----- */
  function falaChefe() { const f = fase; if (!f) return; f.B.fala = pick(FALAS_CHEFE[f.K.tipo] || ['!']); f.B.falaT = 2.2; }
  function marca(f, x, w, dur, tipo = 'chao', extra = {}) { f.marcas.push({ x, w, t: 0, dur, tipo, ...extra }); }
  function iniciarGolpe(f) {
    const B = f.B, K = f.K, lista = K.golpes[Math.min(B.barra, K.golpes.length - 1)], g = lista[B.ataques % lista.length], dif = DIF(), w = dif.windup || 1; B.ataques++; B.golpe = g; B.dir = P.x > B.x ? 1 : -1; B.st = 'prepara';
    const A = f.K.arena; if (Math.random() < .3) falaChefe();
    if (g === 'pinca') { B.tt = .7 * w; marca(f, B.x + (B.dir > 0 ? 10 : -170), 160, B.tt); }
    if (g === 'bolhas' || g === 'trufas' || g === 'cacau') { B.tt = .55 * w; }
    if (g === 'investida' || g === 'bengala') { B.tt = (g === 'investida' ? .85 : .65) * w; const x0 = g === 'investida' ? (B.dir > 0 ? B.x : A[0]) : B.dir > 0 ? B.x : B.x - 260; marca(f, x0, g === 'investida' ? (B.dir > 0 ? A[1] - B.x : B.x - A[0]) : 260, B.tt); }
    if (g === 'onda') { B.tt = 1 * w; marca(f, A[0], A[1] - A[0], B.tt, 'onda'); }
    if (g === 'bombom') { B.tt = .8 * w; marca(f, A[0], A[1] - A[0], B.tt, 'rola'); }
    if (g === 'poca') { B.tt = .5 * w; }
    if (g === 'granulado' || g === 'esporos' || g === 'cacauzilla') { B.tt = (g === 'cacauzilla' ? 1.1 : .9) * w; const n = g === 'esporos' ? 3 : g === 'cacauzilla' ? 4 : 5; for (let i = 0; i < n; i++) { const x = clamp(P.x + (i - (n - 1) / 2) * (g === 'cacauzilla' ? 200 : 130) + rnd(-30, 30), A[0] + 40, A[1] - 40); marca(f, x - (g === 'cacauzilla' ? 45 : 40), g === 'cacauzilla' ? 90 : 80, B.tt, g === 'cacauzilla' ? 'coluna' : 'circulo', { golpe: g }); } }
    if (g === 'capangas') { B.tt = .7 * w; }
    sfx(g === 'onda' || g === 'cacauzilla' ? 'trovao' : 'tambor');
  }
  function executarGolpe(f) {
    const B = f.B, g = B.golpe, dif = DIF(), rec = dif.recovery || 1, A = f.K.arena; let vul = 1;
    const dentro = (x, w) => P.x > x && P.x < x + w;
    if (g === 'pinca') { const m = f.marcas.find((q) => q.tipo === 'chao'); if (m && dentro(m.x, m.w) && P.y > FLOOR - 70) ferir(16, B.x); tremor = 7; sfx('impacto'); vul = 1; }
    if (g === 'bolhas' || g === 'trufas' || g === 'cacau') { const n = B.barra >= 2 ? 5 : 3, tipo = g === 'bolhas' ? 'bolha' : g === 'trufas' ? 'trufa' : 'cacau'; for (let i = 0; i < n; i++) atirar(f, { x: B.x, y: B.y, dir: B.dir, alto: B.alto }, tipo, 9 + B.barra, P.x + (i - (n - 1) / 2) * 90); vul = .7; }
    if (g === 'investida' || g === 'bengala') { B.st = 'corre'; B.vx = B.dir * (g === 'investida' ? 640 : 720); B.tt = g === 'investida' ? 2 : .36; f.marcas.length = 0; sfx('whoosh'); return; }
    if (g === 'onda') { f.ondas.push({ x: A[0], dir: 1, vel: 520, alto: 34, tipo: 'onda' }); vul = 1.2; sfx('whoosh'); }
    if (g === 'bombom') { const de = B.x < (A[0] + A[1]) / 2 ? A[0] : A[1]; f.ondas.push({ x: de, dir: de === A[0] ? 1 : -1, vel: 430, alto: 40, tipo: 'bombom', rot: 0 }); vul = 1.1; }
    if (g === 'poca') { for (let i = 0; i < 2; i++) f.projs.push({ tipo: 'poca', x: B.x, y: B.y - 60, vx: (P.x - B.x) / .9 + (i ? 90 : -90), vy: -420, g: GRAV * .9, dano: 6, vida: 3 }); vul = .9; }
    if (g === 'granulado' || g === 'esporos' || g === 'cacauzilla') { for (const m of f.marcas) { if (g === 'esporos') f.nuvens.push({ x: m.x + m.w / 2, r: 60, t: 0, vida: 2.2, dano: 7, tick: 0 }); else { if (dentro(m.x, m.w)) ferir(g === 'cacauzilla' ? 16 : 10, m.x + m.w / 2); vfx.push({ tipo: g === 'cacauzilla' ? 'jato' : 'chuvisco', x: m.x + m.w / 2, w: m.w, t: 0, vida: .6 }); } } f.marcas.length = 0; vul = g === 'cacauzilla' ? 1.5 : 1.1; if (g === 'cacauzilla') tremor = 9; }
    if (g === 'capangas') { if (f.minions.filter((e) => !e.morto).length < 2) for (const x of [A[0] + 30, A[1] - 30]) { const e = novoInimigo(Math.random() < .5 ? 'capanga' : 'capanga2', x); e.est = 'caca'; f.minions.push(e); } sfx('risada'); vul = 1.6; }
    f.marcas.length = 0;
    B.st = 'recupera'; B.tt = vul * 1.05 * rec;
  }
  function atualizarChefe(dt, f) {
    const B = f.B, A = f.K.arena; B.hit = Math.max(0, B.hit - dt); B.falaT = Math.max(0, B.falaT - dt);
    if (!f.arena) { B.dir = P.x > B.x ? 1 : -1; return; }
    if (B.stun > 0) { B.stun -= dt; return; }
    B.tt -= dt;
    if (B.st === 'espera') { if (B.tt <= 0) { B.st = 'anda'; B.tt = rnd(.8, 1.3); } }
    else if (B.st === 'anda') { const dx = P.x - B.x, quer = Math.abs(dx) > 170 ? Math.sign(dx) : Math.abs(dx) < 90 ? -Math.sign(dx) : 0; B.x += quer * 120 * (1 + B.barra * .15) * dt; B.dir = dx > 0 ? 1 : -1; if (B.tt <= 0) iniciarGolpe(f); }
    else if (B.st === 'prepara') { if (B.tt <= 0) executarGolpe(f); }
    else if (B.st === 'corre') { B.x += B.vx * dt; if (Math.abs(P.x - B.x) < B.larg && P.y > FLOOR - 80) ferir(18, B.x - B.vx * .1); if (B.x < A[0] + 40 || B.x > A[1] - 40) { B.x = clamp(B.x, A[0] + 40, A[1] - 40); B.vx = 0; B.st = 'recupera'; B.tt = (B.golpe === 'investida' ? 1.7 : 1) * (DIF().recovery || 1); tremor = 6; sfx('impacto'); } else if (B.tt <= 0) { B.vx = 0; B.st = 'recupera'; B.tt = 1 * (DIF().recovery || 1); } }
    else if (B.st === 'recupera' || B.st === 'troca') { if (B.tt <= 0) { B.st = 'anda'; B.tt = rnd(.5, 1.1) / (1 + B.barra * .2); } }
    B.x = clamp(B.x, A[0] + 40, A[1] - 40);
    if (B.st !== 'corre' && Math.abs(P.x - B.x) < B.larg * .6 && P.y > FLOOR - B.alto * .8 && P.inv <= 0) ferir(8, B.x); // encostar no chefe dói um pouco
  }
  function atualizarFase(dt) {
    const f = fase; if (!f) return; const A = f.K.arena;
    atualizarInimigos(dt, f); atualizarChefe(dt, f);
    // entrar na arena
    if (!f.arena && !f.vencido && P.x > A[0] + 100) { S.flags.cp = { cena: cenaId, x: f.F.checkpoint }; salvar(); f.inimigos = f.inimigos.filter((e) => e.x > A[0]); tocar(f.F.intro, () => { f.arena = true; f.B.st = 'espera'; f.B.tt = 1; P.x = Math.max(P.x, A[0] + 120); musica('coronel'); falaChefe(); }); }
    if (f.arena) P.x = clamp(P.x, A[0] + 16, A[1] - 16);
    // curas (acarajé)
    for (const q of f.curas) if (!q.pego && Math.abs(P.x - q.x) < 30 && P.y > FLOOR - 70) { q.pego = true; curasPegas.add(f.slug + q.x); P.hp = Math.min(P.max, P.hp + 35); sfx('plim'); aviso('ACARAJÉ! +35 DE VIDA'); }
    // projéteis inimigos
    for (const p of f.projs) { p.vida -= dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot = (p.rot || 0) + dt * 8;
      if (p.tipo === 'poca' && p.y >= FLOOR) { f.pocas.push({ x: p.x, w: 90, vida: 5 }); p.vida = 0; continue; }
      if (p.y >= FLOOR) { p.vida = 0; continue; }
      if (Math.abs(p.x - P.x) < 18 && p.y > P.y - 70 && p.y < P.y + 4) { ferir(p.dano, p.x); p.vida = 0; } }
    f.projs = f.projs.filter((p) => p.vida > 0);
    for (const q of f.pocas) { q.vida -= dt; if (Math.abs(P.x - q.x) < q.w / 2 && P.ground) P.lento = .2; } f.pocas = f.pocas.filter((q) => q.vida > 0);
    for (const n of f.nuvens) { n.t += dt; n.tick -= dt; if (n.t > .35 && Math.abs(P.x - n.x) < n.r && P.y > FLOOR - 110 && n.tick <= 0) { ferir(n.dano, n.x); n.tick = .6; } } f.nuvens = f.nuvens.filter((n) => n.t < n.vida);
    for (const o of f.ondas) { o.x += o.dir * o.vel * dt; o.rot = (o.rot || 0) + o.dir * dt * 8; if (Math.abs(P.x - o.x) < 30 && P.y > FLOOR - o.alto) ferir(14, o.x - o.dir * 40); } f.ondas = f.ondas.filter((o) => o.x > A[0] - 60 && o.x < A[1] + 60);
    for (const m of f.marcas) m.t += dt;
  }
  function chaveDoPai() { // no meio da luta final, o pai joga a chave do carro: poder CARONA DO PAI
    const f = fase; f.B.st = 'troca'; f.B.tt = 2.6;
    conversa([['c3_edilson_preso', 'FILHO! A CHAVE DO CARRO! PEGA!', 'shock'], ['daroca', 'Pai?! ...Ele jogou a chave pela grade!', 'friend'], ['c3_edilson_preso', 'O carro tá atrás da máquina. Aperta o PODER e chama ele! Ele te obedece mais do que me obedece!']], () => ganharPoder('carona'), 'c3_edilson_preso');
  }
  function vencer() {
    const f = fase; f.vencido = true; f.arena = false; f.B.morto = .001; f.projs.length = 0; f.marcas.length = 0; f.ondas.length = 0; f.nuvens.length = 0; f.minions.forEach((e) => { e.morto = .001; }); delete S.flags.cp;
    safe(() => window.Campanha2?.ganharXP?.(f.F.xp, 'c3-chefe-' + f.slug)); musica(null);
    setTimeout(() => {
      if (f.slug === 'caranguejo') tocar(f.F.derrota, () => { passo('ir_centro'); salvar('JOGO SALVO'); });
      if (f.slug === 'trufa') tocar(f.F.derrota, () => { irPara(62, 220); passo('taina'); salvar('JOGO SALVO'); });
      if (f.slug === 'coronel') tocar(f.F.derrota, () => tocar('c3_creditos', () => { S.flags.zerou = 1; passo('zerou'); P.x = 4800; salvar(); telaFim(); }));
    }, 900);
  }

  /* =====================================================================
     o herói: movimento, golpes e poderes
     ===================================================================== */
  function pular() { if (P.ground && !cut && !dlg) { P.vy = -440; P.ground = false; sfx('passos'); } }
  function papel() { if (P.cd.papel > 0 || cut || dlg) return; P.cd.papel = .28; P.attack = .28; P.attackType = 'paper'; shots.push({ tipo: 'papel', x: P.x + P.facing * 26, y: P.y - 40, vx: P.facing * 640, vy: -30, vida: .9, dano: 28 }); }
  function peido() { if (P.cd.peido > 0 || P.gas < 30 || cut || dlg) return; P.cd.peido = .6; P.gas -= 30; P.attack = .4; P.attackType = 'fart'; vfx.push({ tipo: 'gas', x: P.x - P.facing * 10, y: P.y - 20, t: 0, vida: .7 }); areaDano(P.x, 120, 55, 'peido'); sfx('whoosh'); }
  function dash() { if (P.cd.dash > 0 || P.gas < 15 || cut || dlg) return; P.cd.dash = .5; P.gas -= 15; P.dash = .22; P.vx = P.facing * 760; P.jaBateu = new Set(); sfx('whoosh'); }
  function areaDano(x, r, n, tipo) { const f = fase; if (!f) return; for (const e of f.inimigos.concat(f.minions)) if (!e.morto && Math.abs(e.x - x) < r && Math.abs((e.y || FLOOR) - P.y) < 120) danoInimigo(e, n); if (f.arena && Math.abs(f.B.x - x) < r + f.B.larg / 2) danoChefe(n, tipo); }
  function usarPoder() { if (cut || dlg) return; const id = S.poderes[S.poder % Math.max(1, S.poderes.length)]; if (!id) { aviso('Você ainda não tem um poder de Ilhéus.'); return; } if (P.cd.poder > 0) return; P.cd.poder = PODERES[id].recarga; P.attack = .4; P.attackType = 'fart';
    if (id === 'pimenta') { vfx.push({ tipo: 'fogo', x: P.x, y: P.y - 46, dir: P.facing, t: 0, vida: .95, tick: 0 }); sfx('whoosh'); }
    if (id === 'rede') { shots.push({ tipo: 'rede', x: P.x + P.facing * 20, y: P.y - 50, vx: P.facing * 520, vy: -120, vida: 1.2, dano: 30 }); sfx('whoosh'); }
    if (id === 'carona') { vfx.push({ tipo: 'carro', x: P.x - P.facing * 520, dir: P.facing, t: 0, vida: 1.6, bateu: new Set() }); sfx('buzina'); tremor = 5; } }
  function trocarPoder() { if (S.poderes.length < 2) return; S.poder = (S.poder + 1) % S.poderes.length; aviso('PODER: ' + PODERES[S.poderes[S.poder]].nome); sfx('plim'); }
  function ganharPoder(id) { if (!S.poderes.includes(id)) S.poderes.push(id); S.poder = S.poderes.indexOf(id); banner = { tipo: 'poder', id, t: 0, vida: 3.4 }; sfx('fanfarra'); salvar(); }

  function fisica(dt) {
    const d = D(), lim = [30, largura() - 30], dir = (keys.has('right') ? 1 : 0) - (keys.has('left') ? 1 : 0);
    P.lento = Math.max(0, P.lento - dt);
    if (P.dash > 0) { P.dash -= dt; P.vy = Math.min(P.vy, 0) * .5; const f = fase; if (f) for (const e of f.inimigos.concat(f.minions)) if (!e.morto && !P.jaBateu.has(e) && Math.abs(e.x - P.x) < 34) { P.jaBateu.add(e); danoInimigo(e, 20); } }
    else { const alvo = dir * 280 * (P.lento > 0 ? .5 : 1), ac = dir ? (P.ground ? 1800 : 1150) : (P.ground ? 2200 : 950); P.vx += clamp(alvo - P.vx, -ac * dt, ac * dt); if (dir) P.facing = dir; }
    P.vy += GRAV * dt * (keys.has('jump') && P.vy < 0 ? .78 : 1.15); const prevY = P.y; P.x = clamp(P.x + P.vx * dt, lim[0], lim[1]); P.y += P.vy * dt; P.ground = false;
    if (P.vy >= 0) { for (const [px2, py, pw] of d.plataformas || []) if (P.x > px2 - 6 && P.x < px2 + pw + 6 && prevY <= py + 2 && P.y >= py) { P.y = py; P.vy = 0; P.ground = true; } if (P.y >= FLOOR) { P.y = FLOOR; P.vy = 0; P.ground = true; } }
    if (Math.abs(P.vx) > 8 && P.ground) P.anim += dt * 9 * Math.abs(P.vx) / 280;
    P.inv = Math.max(0, P.inv - dt); P.attack = Math.max(0, P.attack - dt); for (const k in P.cd) P.cd[k] = Math.max(0, P.cd[k] - dt); P.gas = Math.min(100, P.gas + dt * 12);
    // tiros do herói
    const f = fase;
    for (const s of shots) { s.vida -= dt; s.x += s.vx * dt; s.vy += (s.tipo === 'rede' ? 400 : 120) * dt; s.y += s.vy * dt; if (s.y > FLOOR - 4) s.vida = 0; if (!f) continue;
      for (const e of f.inimigos.concat(f.minions)) if (!e.morto && s.vida > 0 && Math.abs(e.x - s.x) < (e.st.larg || 22) && s.y > (e.y || FLOOR) - (e.st.alto || 60) && s.y < (e.y || FLOOR) + 6) { danoInimigo(e, s.dano); if (s.tipo === 'rede') e.stun = 3; s.vida = 0; }
      if (f.arena && s.vida > 0 && Math.abs(f.B.x - s.x) < f.B.larg * .7 && s.y > FLOOR - f.B.alto - 10) { danoChefe(s.dano, s.tipo); if (s.tipo === 'rede') { f.B.stun = .9; if (f.B.st === 'corre') { f.B.st = 'recupera'; f.B.tt = 1; } } s.vida = 0; } }
    for (let i = shots.length - 1; i >= 0; i--) if (shots[i].vida <= 0) shots.splice(i, 1);
    // efeitos dos poderes
    for (const v of vfx) { v.t += dt;
      if (v.tipo === 'fogo') { v.x = P.x; v.dir = P.facing; v.tick -= dt; if (v.tick <= 0 && f) { v.tick = .1; for (const e of f.inimigos.concat(f.minions)) if (!e.morto && (e.x - P.x) * v.dir > 0 && Math.abs(e.x - P.x) < 190 && Math.abs((e.y || FLOOR) - P.y) < 100) danoInimigo(e, 14); if (f.arena && (f.B.x - P.x) * v.dir > 0 && Math.abs(f.B.x - P.x) < 190 + f.B.larg / 2) danoChefe(13, 'pimenta'); } }
      if (v.tipo === 'carro') { v.x += v.dir * 900 * dt; if (f) { for (const e of f.inimigos.concat(f.minions)) if (!e.morto && !v.bateu.has(e) && Math.abs(e.x - v.x) < 50) { v.bateu.add(e); danoInimigo(e, 140); e.vx = v.dir * 300; } if (f.arena && !v.bateu.has(f.B) && Math.abs(f.B.x - v.x) < 60) { v.bateu.add(f.B); danoChefe(110, 'carona'); f.B.stun = .8; } } } }
    for (let i = vfx.length - 1; i >= 0; i--) if (vfx[i].t >= vfx[i].vida) vfx.splice(i, 1);
  }

  /* ---------- interação ---------- */
  function procurarPerto() {
    perto = null; if (cut || dlg) return;
    for (const n of NPC) if (npcVisivel(n) && Math.abs(P.x - n.x) < 70) { perto = { tipo: 'npc', n, rotulo: n.rotulo, x: n.x }; return; }
    const p = PASSOS[S.passo];
    if (S.passo === 'ir_centro' && cenaId === 60 && P.x > 5060) { perto = { tipo: 'ir', rotulo: 'IR PARA O CENTRO HISTÓRICO', x: 5120, acao: () => viajar(61, 160, () => passo('netinho')) }; return; }
  }
  function usar() { if (cut) { avancarCut(); return; } if (dlg) { avancarDlg(); return; } if (!perto || performance.now() - dlgFim < 450) return;
    if (perto.tipo === 'npc') { const n = perto.n; conversa(n.falas(), n.fim, n.quem); }
    if (perto.tipo === 'ir') perto.acao(); }
  function conversa(linhas, fim, foco) { keys.clear(); P.vx = 0; dlg = { linhas, i: 0, typed: 0, fim, foco }; }
  function avancarDlg() { if (!dlg) return; const L = dlg.linhas[dlg.i]; if (dlg.typed < L[1].length) { dlg.typed = L[1].length; return; } dlg.i++; dlg.typed = 0; sfx('plim'); if (dlg.i >= dlg.linhas.length) { const f = dlg.fim; dlg = null; dlgFim = performance.now(); f?.(); } }
  function viajar(cena, x, depois) { fadeT = 1; keys.clear(); setTimeout(() => { irPara(cena, x); depois?.(); }, 380); }
  function irPara(id, x) { cenaId = id; P.x = clamp(x, 30, largura() - 30); P.y = FLOOR; P.vx = P.vy = 0; P.ground = true; cam = clamp(P.x - W * .36, 0, Math.max(0, largura() - W)); shots.length = 0; vfx.length = 0; fase = null; S.flags['visitou' + id] = 1; musica(id === 62 && S.passo === 'fazenda' ? 'tensao' : 'ilheus'); }

  /* ---------- cutscenes ---------- */
  function tocar(id, depois) { if (!RT()?.has?.(id)) { depois?.(); return; } keys.clear(); P.vx = 0; window.__somCutscene = som; const s = RT().create(id, {}); s.preview = true; cut = { s, depois, id }; }
  function avancarCut() { if (cut) RT().advance(cut.s); }
  function pularCut() { if (!cut) return; let n = 0; while (!cut.s.done && n++ < 999) RT().advance(cut.s); }
  function musica(id) { if (!som) id = null; safe(() => MUS()?.tocar?.(id)); }

  /* ---------- desmaio, fim e avisos ---------- */
  function desmaiar() { morto = true; keys.clear(); musica(null); const el = painelHtml(`<h2>VOCÊ DESMAIOU</h2><p>A Dona Zezé mandou um acarajé pelo correio. Bora de novo?</p><button type="button" data-a="volta">▶ TENTAR DE NOVO</button><button type="button" data-a="sair">SALVAR E SAIR</button>`, (a) => { if (a === 'volta') voltarDoDesmaio(); else { voltarDoDesmaio(); salvar(); fechar(); } }); }
  function voltarDoDesmaio() { morto = false; P.hp = P.max; P.inv = 1.5; const cp = S.flags.cp; fase = null; if (cp) irPara(cp.cena, cp.x); else irPara(cenaId, Math.max(200, P.x - 400)); salvar(); }
  function telaFim() { painelHtml(`<h2>CAPÍTULO 3 COMPLETO!</h2><p>O Seu Edilson está livre, o carro a gás voltou e Ilhéus não virou uma fábrica de chocolate. Pai e filho voltam juntos pra Itabuna... mas antes, um acarajé na orla.</p><button type="button" data-a="ok">▶ CONTINUAR PASSEANDO</button><button type="button" data-a="sair">VOLTAR AO MENU</button>`, (a) => { if (a === 'sair') fechar(); }); }
  function aviso(txt) { avisos.push({ txt, t: 0 }); if (avisos.length > 3) avisos.shift(); }
  function objetivoNovo(txt) { const o = box?.querySelector('.obj'); if (!o) return; o.querySelector('span').textContent = txt; o.classList.remove('novo'); void o.offsetWidth; o.classList.add('novo'); sfx('plim'); }
  function painelHtml(html, cb) { box.querySelector('.pausa')?.remove(); const el = document.createElement('div'); el.className = 'pausa'; el.innerHTML = `<div class="placa">${html}</div>`; el.addEventListener('click', (e) => { const a = e.target.closest('button')?.dataset.a; if (!a) return; el.remove(); cb?.(a); }); box.querySelector('.tela').appendChild(el); setTimeout(() => el.querySelector('button')?.focus(), 30); return el; }
  function pausar(v) {
    if (morto) return; pausado = v; keys.clear(); box.querySelector('.pausa')?.remove(); if (!v) return;
    const visitou = [60, 61, 62].filter((id) => S.flags['visitou' + id]), podeViajar = (feito('fazenda') || S.passo === 'zerou') && !fase?.arena;
    painelHtml(`<h2>PAUSA · ILHÉUS</h2><p>${PASSOS[S.passo]?.obj || ''}</p><button type="button" data-a="voltar">▶ CONTINUAR</button>${podeViajar ? '<button type="button" data-a="viajar">VIAJAR</button>' : ''}<button type="button" data-a="poderes">PODERES</button><button type="button" data-a="som">SOM: ${som ? 'LIGADO' : 'DESLIGADO'}</button><button type="button" data-a="sair">SALVAR E SAIR</button>`, (a) => {
      if (a === 'voltar') pausar(false);
      if (a === 'som') { som = !som; window.__somCutscene = som; musica(som ? 'ilheus' : null); pausar(true); }
      if (a === 'sair') { salvar(); fechar(); }
      if (a === 'poderes') painelHtml(`<h2>PODERES DE ILHÉUS</h2>${Object.entries(PODERES).map(([id, p]) => `<p style="color:${S.poderes.includes(id) ? p.cor : '#7a6a5a'}"><b>${S.poderes.includes(id) ? p.nome : '???'}</b><br>${S.poderes.includes(id) ? p.dica : 'Ainda não liberado.'}</p>`).join('')}<p>Tecla U (ou o botão PODER) usa · Tecla I troca</p><button type="button" data-a="ok">◀ VOLTAR</button>`, () => pausar(true));
      if (a === 'viajar') painelHtml(`<h2>VIAJAR</h2>${visitou.map((id) => `<button type="button" data-a="c${id}">${CC().lista.find((d) => d.id === id)?.nome || id}</button>`).join('')}<button type="button" data-a="ok">◀ VOLTAR</button>`, (b) => { if (b[0] === 'c') { pausado = false; viajar(Number(b.slice(1)), 300); } else pausar(true); });
    });
  }

  /* =====================================================================
     desenho
     ===================================================================== */
  const R = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h)); };
  function desenharProj(p) {
    const x = p.x, y = p.y;
    if (p.tipo === 'coco') { R(x - 7, y - 7, 14, 14, '#2a1a10'); R(x - 6, y - 6, 12, 12, '#7a5a2a'); R(x - 4, y - 5, 5, 3, '#a8844a'); R(x - 3, y - 9, 6, 3, '#4a8a2a'); }
    else if (p.tipo === 'bombom' || p.tipo === 'trufa') { R(x - 6, y - 6, 12, 12, '#2a1208'); R(x - 5, y - 5, 10, 10, p.tipo === 'trufa' ? '#5a2a14' : '#6a3a1a'); R(x - 3, y - 4, 4, 2, '#9a5a2a'); if (p.tipo === 'bombom') { R(x - 10, y - 3, 4, 6, '#e8c24c'); R(x + 6, y - 3, 4, 6, '#e8c24c'); } else for (let k = 0; k < 4; k++) R(x - 4 + k * 2, y - 6 + (k % 2) * 8, 1, 2, pick(['#f2c94c', '#e8433a', '#5ac8e8'])); }
    else if (p.tipo === 'cacau') { c.save(); c.translate(x, y); c.rotate(p.rot || 0); R(-5, -9, 10, 18, '#3a2410'); R(-4, -8, 8, 16, '#e8b030'); R(-1, -8, 1, 16, '#c88a20'); R(2, -8, 1, 16, '#c88a20'); c.restore(); }
    else if (p.tipo === 'bolha') { c.strokeStyle = 'rgba(200,240,255,.9)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 9, 0, TAU); c.stroke(); R(x - 4, y - 5, 3, 3, '#ffffff'); }
    else if (p.tipo === 'poca') { R(x - 8, y - 6, 16, 12, '#4a2410'); R(x - 5, y - 4, 5, 3, '#7a4420'); }
  }
  function desenharMarca(m, f) {
    const k = clamp(m.t / m.dur, 0, 1), pul = .35 + Math.abs(Math.sin(t * 14)) * .35;
    if (m.tipo === 'chao' || m.tipo === 'rola' || m.tipo === 'onda') { const cor = m.tipo === 'onda' ? `rgba(90,200,255,${pul})` : `rgba(255,60,40,${pul})`; R(m.x, FLOOR - 4, m.w, 10, cor); R(m.x, FLOOR - 4, m.w * k, 3, m.tipo === 'onda' ? '#bfefff' : '#ffd0c0'); for (let x = m.x + 6; x < m.x + m.w - 6; x += 34) { R(x, FLOOR - 16, 10, 3, cor); R(x + 3, FLOOR - 19, 4, 3, cor); } }
    if (m.tipo === 'circulo' || m.tipo === 'coluna') { const cx = m.x + m.w / 2, cor = m.golpe === 'esporos' ? `rgba(200,90,230,${pul})` : `rgba(255,60,40,${pul})`; c.fillStyle = cor; c.beginPath(); c.ellipse(cx, FLOOR + 2, m.w / 2 * (.4 + k * .6), 7, 0, 0, TAU); c.fill(); c.strokeStyle = cor; c.lineWidth = 2; c.beginPath(); c.ellipse(cx, FLOOR + 2, m.w / 2, 8, 0, 0, TAU); c.stroke();
      if (m.tipo === 'coluna') { R(cx - 3, 0, 6, FLOOR, `rgba(255,80,40,${.12 + pul * .15})`); } }
  }
  function desenharVfx(v) {
    const k = v.t / v.vida;
    if (v.tipo === 'gas') for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, r = 20 + k * 90; c.fillStyle = `rgba(150,200,90,${(1 - k) * .45})`; c.beginPath(); c.arc(v.x + Math.cos(a) * r, v.y + Math.sin(a) * r * .4, 14 + k * 14, 0, TAU); c.fill(); }
    if (v.tipo === 'fogo') for (let i = 0; i < 26; i++) { const q = ((t * 3 + i / 26) % 1), x = v.x + v.dir * (20 + q * 180), y = v.y + Math.sin(i * 2.1 + t * 20) * q * 26, s = 6 + q * 16; c.fillStyle = q < .3 ? `rgba(255,240,150,${(1 - q) * .9})` : q < .65 ? `rgba(255,140,40,${(1 - q) * .85})` : `rgba(200,40,20,${(1 - q) * .7})`; c.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), Math.round(s), Math.round(s)); }
    if (v.tipo === 'carro') { c.save(); c.translate(v.x, FLOOR); if (v.dir < 0) c.scale(-1, 1); safe(() => window.Art.drawVehicle(c, 0, 0, t)); c.restore(); for (let i = 0; i < 6; i++) R(v.x - v.dir * (60 + i * 26), FLOOR - 30 - i * 3, 22, 3, `rgba(255,255,255,${.5 - i * .07})`); }
    if (v.tipo === 'jato') { R(v.x - v.w / 2 + 10, 0, v.w - 20, FLOOR, `rgba(90,48,24,${(1 - k) * .9})`); R(v.x - v.w / 2 + 16, 0, 6, FLOOR, `rgba(160,100,60,${(1 - k) * .7})`); }
    if (v.tipo === 'chuvisco') for (let i = 0; i < 14; i++) R(v.x - v.w / 2 + (i * 37) % v.w, FLOOR - 200 + k * 200 + (i % 4) * 14, 2, 6, pick(['#f2c94c', '#e8433a', '#5ac8e8', '#f2efe6']));
  }
  function desenharMundo() {
    const d = D(), f = fase, o = { scene: cenaId, camera: cam, time: t, player: P, shots, enemies: [], minions: [] };
    safe(() => CC().heroi?.(P.x, P.y, P.vy));
    window.Art.drawScene(c, cenaId, cam, t);
    c.save(); c.translate(-Math.round(cam) + Math.round((Math.random() - .5) * tremor), Math.round((Math.random() - .5) * tremor));
    for (const pl of d.plataformas || []) if (pl[0] + pl[2] > cam - 20 && pl[0] < cam + 980) safe(() => CC().plataforma(c, cenaId, pl, t));
    safe(() => window.Interact?.drawBack?.(c, o)); safe(() => window.CampanhaPlantas?.drawBack?.(c, o));
    // jaula do pai, pendurada no guindaste da Cacauzilla
    if (cenaId === 62 && S.passo !== 'zerou') { const jx = 5200, jy = 300 + Math.sin(t * 1.4) * 3; R(jx - 1, 50, 2, jy - 50 - 70, '#2a2a2a'); safe(() => window.Art.drawCharacter(c, 'c3_edilson_preso', jx, jy, { frame: t, facing: -1, grounded: true, emotion: 'sad' })); for (let k = -30; k <= 30; k += 8) R(jx + k, jy - 74, 3, 78, '#3a3a3a'); R(jx - 34, jy - 78, 70, 5, '#2a2a2a'); R(jx - 34, jy + 2, 70, 5, '#2a2a2a'); }
    // curas (acarajé no prato)
    if (f) for (const q of f.curas) if (!q.pego) { const y = FLOOR - 26 + Math.sin(t * 3 + q.x) * 3; R(q.x - 11, y + 8, 22, 4, '#f2efe6'); R(q.x - 8, y, 16, 9, '#c8702a'); R(q.x - 7, y + 1, 14, 3, '#e8a040'); R(q.x - 6, y + 4, 12, 2, '#c43c3a'); R(q.x - 4, y + 3, 2, 1, '#3c8a3a'); }
    // pessoas
    for (const n of NPC) if (npcVisivel(n)) safe(() => window.Art.drawCharacter(c, n.quem, n.x, FLOOR, { frame: t, facing: P.x < n.x ? -1 : 1, grounded: true, cache: true }));
    if (f) {
      for (const q of f.pocas) { c.fillStyle = 'rgba(70,34,16,.85)'; c.beginPath(); c.ellipse(q.x, FLOOR + 3, q.w / 2, 6, 0, 0, TAU); c.fill(); R(q.x - 14, FLOOR, 8, 2, 'rgba(160,100,60,.7)'); }
      for (const m of f.marcas) desenharMarca(m, f);
      for (const n of f.nuvens) { const k = n.t / n.vida; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + t; c.fillStyle = `rgba(170,70,200,${(1 - k) * .4})`; c.beginPath(); c.arc(n.x + Math.cos(a) * n.r * .7, FLOOR - 30 + Math.sin(a * 2) * 20, 16 + Math.sin(t * 4 + i) * 4, 0, TAU); c.fill(); } }
      for (const e of f.inimigos.concat(f.minions)) { if (!vivoNaTela(e.x)) continue; const pisca = e.hit > 0 && Math.floor(t * 20) % 2 === 0;
        safe(() => window.Art.drawCharacter(c, e.tipo, e.x, e.y, { frame: t + e.homeX, facing: e.dir, grounded: e.y >= FLOOR, moving: e.est === 'caca' || e.est === 'mergulho', attack: e.est === 'prepara' || e.golpe > 0, attackProgress: .5, hit: pisca, opacity: e.morto ? 1 - e.morto / .6 : 1, cache: false }));
        if (e.est === 'prepara' && !e.morto) { R(e.x - 2, (e.y || FLOOR) - (e.st.alto || 60) - 22, 4, 10, '#ff4a3a'); R(e.x - 2, (e.y || FLOOR) - (e.st.alto || 60) - 9, 4, 4, '#ff4a3a'); }
        if (e.stun > 0) { c.strokeStyle = 'rgba(200,240,255,.8)'; c.lineWidth = 1; for (let k = -16; k <= 16; k += 6) { c.beginPath(); c.moveTo(e.x + k, (e.y || FLOOR) - (e.st.alto || 60)); c.lineTo(e.x + k + 8, e.y || FLOOR); c.stroke(); } }
        if (e.hp < e.max && !e.morto) { R(e.x - 16, (e.y || FLOOR) - (e.st.alto || 60) - 10, 32, 4, '#1a1010'); R(e.x - 15, (e.y || FLOOR) - (e.st.alto || 60) - 9, 30 * clamp(e.hp / e.max, 0, 1), 2, '#e8433a'); } }
      const B = f.B; if (!B.morto || B.morto < 1) { const pisca = B.hit > 0 && Math.floor(t * 20) % 2 === 0;
        safe(() => window.Art.drawCharacter(c, B.tipo, B.x, B.y, { frame: t, facing: B.dir, grounded: true, moving: B.st === 'anda' || B.st === 'corre', attack: B.st === 'prepara' || B.st === 'corre', attackProgress: B.st === 'prepara' ? .3 : .8, hit: pisca, scale: f.K.escala, emotion: B.st === 'recupera' ? 'shock' : 'angry', dash: B.st === 'corre', opacity: f.vencido ? Math.max(.35, 1 - (B.morto || 0)) : 1 }));
        if (B.st === 'recupera' && f.arena) { for (let k = 0; k < 3; k++) { const a = t * 5 + k * 2.1; R(B.x + Math.cos(a) * 20 - 2, B.y - B.alto - 12 + Math.sin(a) * 5, 4, 4, '#ffe24a'); } }
        if (B.stun > 0) { c.strokeStyle = 'rgba(200,240,255,.8)'; for (let k = -24; k <= 24; k += 7) { c.beginPath(); c.moveTo(B.x + k, B.y - B.alto); c.lineTo(B.x + k + 10, B.y); c.stroke(); } }
        if (B.falaT > 0 && f.arena) balaoGrito(B.x, B.y - B.alto - 30, B.fala); }
      for (const o2 of f.ondas) { if (o2.tipo === 'onda') { for (let k = 0; k < 6; k++) { R(o2.x - o2.dir * k * 10 - 20, FLOOR - o2.alto + k * 4 + Math.sin(t * 20 + k) * 2, 40, o2.alto - k * 4, `rgba(${60 + k * 20},${160 + k * 10},${220},${.75 - k * .1})`); } R(o2.x - 20, FLOOR - o2.alto - 4, 40, 6, 'rgba(255,255,255,.9)'); }
        else { c.save(); c.translate(o2.x, FLOOR - 26); c.rotate(o2.rot); R(-26, -26, 52, 52, '#2a1208'); R(-24, -24, 48, 48, '#6a3a1a'); R(-18, -20, 18, 8, '#9a5a2a'); R(-4, -24, 8, 48, '#e8c24c'); c.restore(); } }
      for (const p of f.projs) desenharProj(p);
      if (f.arena) { const A = f.K.arena; for (const x of [A[0], A[1]]) { for (let y = FLOOR - 90; y < FLOOR; y += 18) { R(x - 4, y, 8, 14, '#7a5a3a'); R(x - 4, y, 8, 3, '#a8845a'); } R(x - 14, FLOOR - 96, 28, 6, '#5a3a20'); px(c, 'CORONEL', x, FLOOR - 105, '#f2c94c'); } }
    }
    for (const v of vfx) if (v.tipo !== 'carro') desenharVfx(v);
    // o herói
    if (!(P.inv > 0 && Math.floor(t * 16) % 2) && !morto) { const at = P.attack, dur = P.attackType === 'paper' ? .28 : .4;
      window.Art.drawCharacter(c, 'daroca', P.x, P.y, { frame: Math.abs(P.vx) > 8 ? P.anim / 9 : t, speed: Math.abs(P.vx), facing: P.facing, moving: Math.abs(P.vx) > 8 && P.ground, grounded: P.ground, vy: P.vy, attack: at > 0, attackType: P.attackType, attackProgress: 1 - at / dur, attackObject: 'paper', dash: P.dash > 0 }); }
    for (const s of shots) { if (s.tipo === 'papel') { R(s.x - 5, s.y - 5, 10, 10, '#c8c8c0'); R(s.x - 4, s.y - 4, 8, 8, '#f6f6ee'); R(s.x - 2, s.y - 3, 3, 2, '#d8d8d0'); } else { c.strokeStyle = '#d8f2ff'; c.lineWidth = 1; const r = 16; for (let k = -r; k <= r; k += 6) { c.beginPath(); c.moveTo(s.x + k, s.y - r); c.lineTo(s.x + k, s.y + r); c.stroke(); c.beginPath(); c.moveTo(s.x - r, s.y + k); c.lineTo(s.x + r, s.y + k); c.stroke(); } R(s.x - r - 2, s.y - r - 2, 4, 4, '#e8c24c'); R(s.x + r - 2, s.y + r - 2, 4, 4, '#e8c24c'); } }
    for (const v of vfx) if (v.tipo === 'carro') desenharVfx(v);
    safe(() => window.Interact?.drawFront?.(c, o)); safe(() => window.CampanhaPlantas?.drawFront?.(c, o)); safe(() => window.CampanhaCamadas?.primeiroPlano?.(c, o));
    // seta do objetivo e rótulo de interação
    const p = PASSOS[S.passo]; if (p?.alvo && p.cena === cenaId && !fase?.arena && !dlg) { const ax = p.alvo, y = FLOOR - 120 + Math.sin(t * 4) * 5; if (ax > cam && ax < cam + W) { R(ax - 8, y - 8, 16, 10, '#1c1408'); R(ax - 6, y - 6, 12, 6, '#ffd24a'); R(ax - 3, y + 2, 6, 4, '#ffd24a'); R(ax - 1, y + 6, 2, 2, '#ffd24a'); } }
    if (perto && !dlg) { const w = (perto.rotulo.length * 4 + 14) * 2, x = perto.x - w / 2, y = FLOOR - 150; R(x, y, w, 22, '#1c1408'); R(x + 2, y + 2, w - 4, 18, '#4a3420'); px(c, (toque ? '' : '[E] ') + perto.rotulo, perto.x, y + 6, '#ffe9b0', { s: 2 }); }
    c.restore();
  }
  const vivoNaTela = (x) => x > cam - 120 && x < cam + W + 120;
  function balaoGrito(x, y, s) { const w = s.length * 8 + 20; R(x - w / 2 - 2, y - 2, w + 4, 24, '#2a0a0a'); R(x - w / 2, y, w, 20, '#fff4e0'); R(x - 4, y + 20, 8, 6, '#fff4e0'); px(c, s, x, y + 5, '#c42a1a', { s: 2 }); }
  function quebra(txt, max) { c.font = '15px Arial, sans-serif'; const out = []; let l = ''; for (const w2 of txt.split(' ')) { if (c.measureText(l + w2).width > max) { out.push(l.trim()); l = ''; } l += w2 + ' '; } out.push(l.trim()); return out; }
  function desenharDlg() {
    const L = dlg.linhas[dlg.i]; if (!L) return; dlg.typed = Math.min(L[1].length, dlg.typed + 1.4); const quem = L[0], txt = L[1].slice(0, Math.floor(dlg.typed));
    let wx = quem === 'daroca' ? P.x : (NPC.find((n) => n.quem === quem && n.cena === cenaId)?.x ?? (quem.startsWith('c3_edilson') ? 5200 : P.x + 120)), wy = quem === 'c3_edilson_preso' ? 220 : FLOOR - 92;
    const sx = clamp(wx - cam, 190, W - 190), linhas = quebra(L[1], 330), h = linhas.length * 19 + 34, x0 = sx - 180, y0 = Math.max(10, wy - h - 26);
    R(x0 - 3, y0 - 3, 366, h + 6, '#2a1a10'); R(x0, y0, 360, h, '#fff8e8'); R(x0, y0 + h - 4, 360, 4, '#e8d8b8');
    const tx = clamp(wx - cam, x0 + 20, x0 + 340); R(tx - 6, y0 + h, 12, 6, '#fff8e8'); R(tx - 3, y0 + h + 6, 6, 5, '#fff8e8'); R(tx - 8, y0 + h, 2, 6, '#2a1a10'); R(tx + 6, y0 + h, 2, 6, '#2a1a10');
    const nome = (safe(() => window.CampanhaPersonagens?.lista?.find((p) => p.id === quem)?.nome) || (quem === 'daroca' ? 'Da Roça' : quem)).toUpperCase(); const nw = nome.length * 8 + 16;
    R(x0 + 10, y0 - 12, nw, 18, '#2a1a10'); R(x0 + 12, y0 - 10, nw - 4, 14, quem === 'daroca' ? '#3c7a3a' : '#a8502a'); px(c, nome, x0 + 10 + nw / 2, y0 - 7, '#ffffff', { s: 2 });
    c.font = '15px Arial, sans-serif'; c.fillStyle = '#2a1a10'; c.textBaseline = 'top'; c.textAlign = 'left'; let rest = txt; let y = y0 + 14; for (const ln of linhas) { const part = rest.slice(0, ln.length); c.fillText(part, x0 + 14, y); rest = rest.slice(ln.length + 1); y += 19; }
    if (dlg.typed >= L[1].length && Math.sin(t * 8) > 0) R(x0 + 340, y0 + h - 14, 8, 6, '#a8502a');
  }
  function icone(id, x, y, s = 2) { const Q = (a, b, w, h, col) => R(x + a * s, y + b * s, w * s, h * s, col);
    if (id === 'pimenta') { Q(3, 2, 2, 3, '#3c8a3a'); Q(2, 4, 5, 3, '#e8433a'); Q(3, 7, 4, 3, '#e8433a'); Q(5, 10, 3, 2, '#c42a1a'); Q(3, 5, 1, 3, '#ff8a7a'); }
    if (id === 'rede') { for (let k = 0; k < 10; k += 3) { Q(k, 0, 1, 10, '#bfe8ff'); Q(0, k, 10, 1, '#bfe8ff'); } Q(0, 0, 2, 2, '#e8c24c'); Q(8, 8, 2, 2, '#e8c24c'); }
    if (id === 'carona') { Q(1, 4, 9, 4, '#e8c24c'); Q(3, 2, 5, 2, '#5ac8e8'); Q(1, 8, 3, 2, '#2a2a2a'); Q(7, 8, 3, 2, '#2a2a2a'); Q(9, 5, 1, 1, '#fff2b0'); } }
  function desenharHud() {
    // vida e gás
    R(14, 12, 236, 44, '#1c1408cc'); R(16, 14, 232, 40, '#3a2818cc'); px(c, 'DA ROCA', 24, 19, '#ffe9b0', { s: 2, align: 'left' });
    R(24, 32, 150, 9, '#1a0e0a'); R(25, 33, 148 * clamp(P.hp / P.max, 0, 1), 7, P.hp < 30 ? (Math.sin(t * 10) > 0 ? '#ff5a4a' : '#c42a1a') : '#e8433a'); R(25, 33, 148 * clamp(P.hp / P.max, 0, 1), 2, '#ff9a8a');
    R(24, 44, 150, 6, '#1a0e0a'); R(25, 45, 148 * P.gas / 100, 4, '#8ad05a'); px(c, Math.ceil(P.hp) + '', 182, 33, '#ffffff', { s: 2, align: 'left' });
    // poder
    const id = S.poderes[S.poder % Math.max(1, S.poderes.length)]; R(258, 12, 48, 44, '#1c1408cc'); R(260, 14, 44, 40, '#3a2818cc');
    if (id) { icone(id, 271, 21, 2); const cd = P.cd.poder / PODERES[id].recarga; if (cd > 0) R(260, 14, 44, 40 * cd, 'rgba(0,0,0,.6)'); px(c, toque ? 'PODER' : 'U', 282, 46, cd > 0 ? '#8a7a6a' : PODERES[id].cor, { s: 1 }); if (S.poderes.length > 1) px(c, toque ? '' : 'I TROCA', 282, 58, '#c8b898'); }
    else px(c, '?', 282, 28, '#7a6a5a', { s: 3 });
    // chefe
    const f = fase; if (f?.arena && !f.vencido) { const B = f.B, w = 520, x = (W - w) / 2, y = H - 54; R(x - 4, y - 18, w + 8, 40, '#1c1408dd'); px(c, f.K.nome, x, y - 13, '#ffe9b0', { s: 2, align: 'left' }); px(c, f.K.titulo, x + w, y - 12, '#c8a878', { s: 1, align: 'right' });
      R(x, y, w, 12, '#1a0e0a'); R(x + 1, y + 1, (w - 2) * clamp(B.hp / B.max, 0, 1), 10, f.K.cor); R(x + 1, y + 1, (w - 2) * clamp(B.hp / B.max, 0, 1), 3, 'rgba(255,255,255,.35)');
      for (let i = 0; i < f.barras.length; i++) R(x + i * 14, y + 15, 10, 4, i < f.barras.length - B.barra ? '#ffd24a' : '#3a2a1a');
      if (B.st === 'recupera' || B.stun > 0) px(c, 'AGORA! A GUARDA ABRIU!', W / 2, y - 30, Math.sin(t * 10) > 0 ? '#ffe24a' : '#ffffff', { s: 2 }); }
    // avisos
    avisos.forEach((a, i) => { a.t += 1 / 60; const al = clamp(Math.min(a.t * 4, (2.6 - a.t) * 2), 0, 1); if (al <= 0) return; c.globalAlpha = al; const w = a.txt.length * 8 + 24; R(W / 2 - w / 2, 92 + i * 30, w, 24, '#1c1408dd'); px(c, a.txt, W / 2, 99 + i * 30, '#ffe9b0', { s: 2 }); c.globalAlpha = 1; });
    avisos = avisos.filter((a) => a.t < 2.6);
  }
  function desenharBanner(dt) {
    const b = banner; b.t += dt; const k = b.t, a = clamp(Math.min(k / .3, (b.vida - k) / .4), 0, 1), P2 = PODERES[b.id];
    c.save(); c.globalAlpha = a; R(0, 0, W, H, 'rgba(8,8,16,.82)'); c.translate(W / 2, 210); c.rotate(k * .4); for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.fillStyle = P2.cor + '33'; c.beginPath(); c.moveTo(0, 0); c.lineTo(40, -520); c.lineTo(-40, -520); c.fill(); } c.restore();
    c.save(); c.globalAlpha = a; const sc = 6 + Math.sin(k * 3) * .4; icone(b.id, W / 2 - 5 * sc, 180 - 5 * sc, sc);
    if (k > .4) { px(c, 'NOVO PODER!', W / 2, 300, '#ffe23a', { s: 4, sombra: '#2a1a0a' }); px(c, P2.nome, W / 2, 346, P2.cor, { s: 3, sombra: '#0a0a10' }); }
    if (k > 1) { px(c, P2.dica, W / 2, 392, '#e8e2d0', { s: 2 }); px(c, toque ? 'USE O BOTAO PODER' : 'TECLA U USA · TECLA I TROCA', W / 2, 420, '#c8b898', { s: 2 }); }
    c.restore(); if (k >= b.vida) banner = null;
  }

  /* =====================================================================
     quadro
     ===================================================================== */
  function quadro(now) {
    raf = requestAnimationFrame(quadro); if (!aberto) return;
    const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; fps += ((dt > 0 ? 1 / dt : 60) - fps) * .05; MUS()?.quadro?.();
    if (cut) { RT().update(cut.s, dt); if (cut.s.done) { const f = cut.depois; cut = null; safe(() => window.DayTime?.force?.(null)); hudVisivel(true); f?.(); } else { hudVisivel(false); c.save(); RT().draw(c, cut.s); c.restore(); return; } }
    if (pausado || morto) return;
    t += dt; tremor = Math.max(0, tremor - dt * 20); fadeT = Math.max(0, fadeT - dt * 1.6);
    const p = PASSOS[S.passo]; safe(() => window.DayTime?.force?.(p?.cena === cenaId ? p.hora : cenaId === 61 ? 17 : 10));
    if (!dlg && !banner) { fisica(dt); if (p?.fase && p.cena === cenaId) { if (!fase || fase.slug !== p.fase) fase = criarFase(p.fase); atualizarFase(dt); } procurarPerto(); }
    if (!fase?.arena) cam += (clamp(P.x - W * .36, 0, Math.max(0, largura() - W)) - cam) * Math.min(1, dt * 8);
    else { const A = fase.K.arena; cam += (clamp((A[0] + A[1]) / 2 - W / 2, 0, largura() - W) - cam) * Math.min(1, dt * 5); }
    safe(() => window.Interact?.update?.(dt, { scene: cenaId, camera: cam, time: t, player: P, shots, enemies: [], minions: [] }));
    c.save(); desenharMundo(); c.restore();
    // com o shader ligado, a imagem dele fica numa camada acima do canvas: o HUD vai na camada de itens (sem efeito)
    const comShader = window.Graphics?.isShader?.() && safe(() => window.Shader?.apply?.(cv, { scene: cenaId, camera: cam, time: t, outdoor: true }), false), c0 = c;
    if (comShader) { const ic = safe(() => window.Shader?.items?.(), null); if (ic) { c = ic; c.imageSmoothingEnabled = false; } }
    try { if (dlg) desenharDlg(); desenharHud(); if (banner) desenharBanner(dt);
      if (fadeT > 0) { c.fillStyle = `rgba(0,0,0,${Math.min(1, fadeT * 1.4)})`; c.fillRect(0, 0, W, H); } } finally { c = c0; }
    atualizarToque();
  }

  /* =====================================================================
     tela, controles e botões
     ===================================================================== */
  function css() { if (document.getElementById('c3jCss')) return; const st = document.createElement('style'); st.id = 'c3jCss'; st.textContent = `
.c3j{position:fixed;inset:0;z-index:2147483000;background:#000;display:flex;align-items:center;justify-content:center;touch-action:none;user-select:none;-webkit-user-select:none}
.c3j[hidden]{display:none}.c3j .tela{position:relative;width:min(100vw,177.78vh);height:min(56.25vw,100vh)}
.c3j canvas{width:100%;height:100%;image-rendering:pixelated;display:block}
.c3j .obj{position:absolute;top:2.2%;left:34%;right:7%;font:clamp(8px,1.15vw,12px) Pixel,monospace;color:#f6ead0;background:#1c1408cc;border:2px solid #e8c66a;padding:.6em .9em;line-height:1.45;pointer-events:none}
.c3j .obj b{color:#ffd24a;margin-right:.6em}.c3j .obj.novo{animation:c3obj 1.2s}@keyframes c3obj{0%{transform:scale(1.08);background:#6a4a20}100%{transform:none}}
.c3j .menu{position:absolute;top:2.2%;right:1.6%;width:clamp(30px,4.4vw,44px);height:clamp(30px,4.4vw,44px);font:16px Pixel,monospace;background:#4a3420;color:#f6ead0;border:2px solid #e8c66a;cursor:pointer}
.c3j .pular{position:absolute;right:1.6%;bottom:4%;font:10px Pixel,monospace;padding:8px 12px;background:#1c1408cc;color:#f6ead0;border:2px solid #e8c66a;cursor:pointer}
.c3j .pausa{position:absolute;inset:0;background:#06080cd8;display:flex;align-items:center;justify-content:center;z-index:5}
.c3j .placa{display:flex;flex-direction:column;align-items:center;gap:8px;max-width:min(560px,92%);max-height:92%;overflow:auto;padding:18px 22px;background:#3a2414;border:4px solid #e8c66a;box-shadow:0 6px 0 #1a0e06,inset 0 0 0 3px #5a3a20}
.c3j .placa h2{font:clamp(13px,2vw,20px) Pixel,monospace;color:#ffd98a;margin:0 0 4px;text-align:center}.c3j .placa p{font:clamp(10px,1.4vw,13px)/1.5 Arial,sans-serif;color:#f6ead0;text-align:center;margin:0}
.c3j .placa button{font:clamp(10px,1.3vw,12px) Pixel,monospace;min-width:min(260px,80vw);padding:11px;background:#4a3420;color:#f6ead0;border:3px solid #e8c66a;box-shadow:0 4px 0 #2a1a10;cursor:pointer}
.c3j .placa button:hover,.c3j .placa button:focus-visible{background:#e8c66a;color:#2a1e14;outline:none}
.c3j .toque{position:absolute;inset:0;pointer-events:none}.c3j .toque button{pointer-events:auto;position:absolute;border-radius:50%;border:3px solid #e8c66acc;background:#2a1a10aa;color:#ffe9b0;font:clamp(7px,1.1vw,10px) Pixel,monospace;touch-action:none;display:flex;align-items:center;justify-content:center;text-align:center;line-height:1.1}
.c3j .toque button.on{background:#e8c66acc;color:#2a1a10}.c3j .toque .seta{width:clamp(48px,8vw,74px);height:clamp(48px,8vw,74px);bottom:5%;font-size:clamp(16px,2.6vw,24px)}
.c3j .toque .esq{left:2.5%}.c3j .toque .dir{left:calc(4% + clamp(48px,8vw,74px))}
.c3j .toque .acao{width:clamp(44px,7vw,64px);height:clamp(44px,7vw,64px)}
.c3j .toque .pulo{right:3%;bottom:5%;width:clamp(56px,9vw,82px);height:clamp(56px,9vw,82px);background:#2c5a2aaa}
.c3j .toque .papel{right:calc(5% + clamp(56px,9vw,82px));bottom:4%}.c3j .toque .peido{right:calc(4% + clamp(56px,9vw,82px));bottom:calc(8% + clamp(44px,7vw,64px));background:#4a6a2aaa}
.c3j .toque .dash{right:2.5%;bottom:calc(9% + clamp(56px,9vw,82px))}.c3j .toque .poder{right:calc(5% + clamp(56px,9vw,82px));bottom:calc(14% + 2*clamp(44px,7vw,64px));background:#8a2a1aaa}
.c3j .toque .troca{right:2.5%;bottom:calc(13% + clamp(56px,9vw,82px) + clamp(44px,7vw,64px));width:clamp(34px,5vw,46px);height:clamp(34px,5vw,46px)}
.c3j .toque .usar{right:3%;top:22%;width:auto;height:auto;border-radius:6px;padding:10px 14px;background:#4a3420ee}
.c3j.dialogo .toque button:not(.usar),.c3j.cena .toque,.c3j.cena .obj{display:none}
@media (pointer:fine){.c3j .toque{display:none}}`; document.head.appendChild(st); }
  function montar() {
    css(); box = document.createElement('div'); box.className = 'c3j'; box.hidden = true;
    box.innerHTML = `<div class="tela"><canvas width="960" height="540"></canvas><div class="obj"><b>OBJETIVO</b><span></span></div><button type="button" class="menu" aria-label="Pausa">☰</button><button type="button" class="pular" hidden>PULAR CENA ▶▶</button>
      <div class="toque"><button type="button" class="seta esq" data-b="left" aria-label="Esquerda">◀</button><button type="button" class="seta dir" data-b="right" aria-label="Direita">▶</button>
      <button type="button" class="pulo" data-b="jump">PULAR</button><button type="button" class="acao papel" data-b="paper">PAPEL</button><button type="button" class="acao peido" data-b="fart">PEIDO</button><button type="button" class="acao dash" data-b="dash">DASH</button>
      <button type="button" class="acao poder" data-b="poder1">PODER</button><button type="button" class="acao troca" data-b="poder2">⇄</button><button type="button" class="usar" data-b="interact" hidden>FALAR</button></div></div>`;
    document.body.appendChild(box); cv = box.querySelector('canvas'); c = cv.getContext('2d', { alpha: false }); c.imageSmoothingEnabled = false;
    box.querySelector('.menu').addEventListener('click', () => pausar(!pausado));
    box.querySelector('.pular').addEventListener('click', (e) => { e.stopPropagation(); pularCut(); });
    cv.addEventListener('pointerdown', () => { if (cut) avancarCut(); else if (dlg) avancarDlg(); else if (!toque) {} });
    for (const b of box.querySelectorAll('.toque button')) { const id = b.dataset.b; const down = (e) => { e.preventDefault(); toque = true; b.classList.add('on'); acao(id, true); try { b.setPointerCapture(e.pointerId); } catch (x) {} }, up = () => { b.classList.remove('on'); acao(id, false); };
      b.addEventListener('pointerdown', down); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up); b.addEventListener('contextmenu', (e) => e.preventDefault()); }
    addEventListener('keydown', teclaDown, true); addEventListener('keyup', teclaUp, true);
    addEventListener('blur', () => keys.clear());
  }
  function acao(id, down) {
    if (!aberto) return; if (cut) { if (down) avancarCut(); return; } if (morto || pausado) return;
    if (dlg) { if (down && ['interact', 'jump', 'paper'].includes(id)) avancarDlg(); return; } if (banner && down) { if (banner.t > .8) banner.t = Math.max(banner.t, banner.vida - .3); return; }
    if (id === 'left' || id === 'right') { if (down) keys.add(id); else keys.delete(id); return; }
    if (id === 'jump') { if (down) { keys.add('jump'); pular(); } else keys.delete('jump'); return; }
    if (!down) return;
    if (id === 'paper') papel(); if (id === 'fart') peido(); if (id === 'dash') dash(); if (id === 'poder1') usarPoder(); if (id === 'poder2') trocarPoder(); if (id === 'interact') usar();
  }
  const TECLAS = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'jump', KeyW: 'jump', ArrowUp: 'jump', KeyJ: 'paper', KeyK: 'fart', KeyL: 'dash', ShiftLeft: 'dash', ShiftRight: 'dash', KeyE: 'interact', Enter: 'interact', KeyU: 'poder1', KeyI: 'poder2' };
  const DA_C1 = { up: 'jump', vehicle: 'poder1', bivolt: 'poder2' }, USADAS = new Set(['left', 'right', 'jump', 'paper', 'fart', 'dash', 'interact', 'poder1', 'poder2']);
  function acoesDaTecla(k) { let a = safe(() => window.ControlSettings?.getActionsForCode?.(k) || [], []); a = a.map((x) => DA_C1[x] || x).filter((x) => USADAS.has(x)); if (!a.length && TECLAS[k]) a = [TECLAS[k]]; if (k === 'KeyU' && !a.includes('poder1')) a.push('poder1'); if (k === 'KeyI' && !a.includes('poder2')) a.push('poder2'); return a; }
  function teclaDown(e) { if (!aberto) return; toque = false; const k = e.code;
    if (k === 'Escape' || k === 'KeyP') { e.preventDefault(); e.stopImmediatePropagation(); if (cut) pularCut(); else if (dlg) { dlg.i = dlg.linhas.length - 1; dlg.typed = 999; avancarDlg(); } else pausar(!pausado); return; }
    if (box.querySelector('.pausa')) return; const a = acoesDaTecla(k); if (!a.length && !cut) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return;
    if (cut) { if (['Space', 'Enter', 'KeyE', 'KeyJ'].includes(k) || a.includes('interact') || a.includes('jump')) avancarCut(); return; }
    for (const x of a) acao(x, true); }
  function teclaUp(e) { if (!aberto) return; const a = acoesDaTecla(e.code); if (!a.length) return; e.preventDefault(); e.stopImmediatePropagation(); for (const x of a) acao(x, false); }
  function hudVisivel(v) { box.classList.toggle('cena', !v); box.querySelector('.pular').hidden = v; }
  function atualizarToque() { const u = box.querySelector('.usar'); const quer = !!(perto && !dlg) || !!dlg; if (u.hidden === quer) u.hidden = !quer; const txt = dlg ? 'CONTINUAR ▶' : perto ? (perto.tipo === 'ir' ? 'IR ▶' : 'FALAR') : ''; if (u.textContent !== txt) u.textContent = txt; box.classList.toggle('dialogo', !!dlg); }

  /* ---------- abrir e fechar ---------- */
  function abrir(o = {}) {
    if (!box) montar(); if (o.novo) safe(() => localStorage.removeItem(KEY)); S = (!o.novo && carregar()) || novoSave(); fase = null; morto = false; pausado = false; cut = null; dlg = null; banner = null; keys.clear(); curasPegas.clear(); box.querySelector('.pausa')?.remove();
    aberto = true; box.hidden = false; P.max = 100; P.hp = S.hp || 100; P.gas = 100; window.__somCutscene = som;
    window.dispatchEvent(new CustomEvent('controls-capture', { detail: { active: true } }));
    if (S.passo === 'abertura') { irPara(60, 260); tocar('c3_abertura', () => tocar('c3_chegada', () => passo('zeze'))); }
    else { const cp = S.flags.cp; irPara(cp?.cena ?? S.cena ?? 60, cp?.x ?? S.x ?? 260); objetivoNovo(PASSOS[S.passo]?.obj || ''); hudVisivel(true); }
    cancelAnimationFrame(raf); last = 0; raf = requestAnimationFrame(quadro);
  }
  function fechar() {
    aberto = false; cancelAnimationFrame(raf); if (box) { box.hidden = true; box.querySelector('.pausa')?.remove(); } keys.clear(); musica(null); window.__somCutscene = false;
    safe(() => window.DayTime?.force?.(null)); window.dispatchEvent(new CustomEvent('controls-capture', { detail: { active: false } }));
  }

  /* ---------- botão na tela inicial ---------- */
  function painel() {
    css(); let el = document.getElementById('c3Painel'); if (!el) { el = document.createElement('div'); el.id = 'c3Painel'; el.className = 'c3j'; el.style.background = '#06080cdd'; document.body.appendChild(el); }
    const ok = liberada(), zerou = !!safe(() => JSON.parse(localStorage.getItem(KEY) || 'null')?.flags?.zerou, false); el.hidden = false; let confirma = false;
    const html = () => `<div class="pausa" style="background:none"><div class="placa"><h2>CAPÍTULO 3 · ILHÉUS</h2><p><b>O RESGATE DO SEU EDILSON</b></p>${ok ? `<p>${zerou ? '✔ Capítulo completo: o Seu Edilson está livre! Continue passeando por Ilhéus.' : 'O pai do Da Roça foi pra Ilhéus com o carro a gás... e sumiu. O Coronel Cacau quer o motor. Ta na hora de resgatar o pai.'}</p>${confirma ? '<p><b>Começar de novo apaga o progresso deste capítulo.</b> As outras campanhas não mudam.</p><button type="button" data-a="apaga">SIM, COMEÇAR DO ZERO</button><button type="button" data-a="volta">◀ NÃO</button>' : `${temSave() ? '<button type="button" data-a="cont">▶ CONTINUAR</button>' : ''}<button type="button" data-a="novo">${temSave() ? 'COMEÇAR DE NOVO' : '▶ COMEÇAR'}</button>`}` : '<p>🔒 Termine a Campanha 1 para liberar.</p>'}<button type="button" data-a="fechar">◀ VOLTAR</button></div></div>`;
    el.innerHTML = html();
    el.onclick = (e) => { const a = e.target.closest('button')?.dataset.a; if (!a) return; if (a === 'fechar') el.hidden = true; if (a === 'cont') { el.hidden = true; abrir({}); } if (a === 'novo') { if (temSave()) { confirma = true; el.innerHTML = html(); } else { el.hidden = true; abrir({ novo: true }); } } if (a === 'apaga') { el.hidden = true; abrir({ novo: true }); } if (a === 'volta') { confirma = false; el.innerHTML = html(); } };
    setTimeout(() => el.querySelector('button')?.focus(), 30);
  }
  function botaoMenu() {
    const lista = document.querySelector('#startScreen .ranch-mode-entries'); if (!lista || document.querySelector('[data-open-ilheus]')) return;
    const b = document.createElement('button'); b.type = 'button'; b.dataset.openIlheus = ''; b.innerHTML = `<b>🌴 CAPÍTULO 3 · ILHÉUS</b><small>O resgate do Seu Edilson</small>`;
    b.addEventListener('click', (e) => { e.preventDefault(); painel(); }); lista.appendChild(b);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', botaoMenu); else botaoMenu();
  if (/[?&]ilheus\b/.test(location.search)) addEventListener('load', () => setTimeout(() => abrir({ novo: /[?&]ilheus=novo\b/.test(location.search) }), 400));

  window.Ilheus = Object.freeze({ liberada, abrir, fechar, painel, aberto: () => aberto,
    estado: () => ({ passo: S?.passo, cena: cenaId, x: Math.round(P.x), hp: Math.round(P.hp), poderes: S?.poderes?.slice() || [], cutscene: cut?.id || null, dialogo: !!dlg, banner: banner && +banner.t.toFixed(2), perto: perto?.rotulo || null, arena: !!fase?.arena, chefe: fase ? { hp: fase.B.hp, barra: fase.B.barra, st: fase.B.st } : null, inimigos: fase ? fase.inimigos.length : 0, fps: Math.round(fps) }),
    // testes
    _ir: (id, x) => irPara(id, x), _passo: (id) => passo(id), _pos: (x) => { P.x = x; }, _hp: (n) => { P.hp = n; }, _bater: (n) => danoChefe(n, 'teste'), _pular: pularCut, _usar: usar, _poder: ganharPoder, _acao: acao });
})();
