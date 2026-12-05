/* Capítulo 3 · Ilhéus — BICOS (missões secundárias), os dois MISTÉRIOS escondidos pela cidade e as cutscenes deles.
   - 9 bicos: quem pede é morador de Ilhéus; buscar, entregar ou juntar coisas pela cidade. Prêmio: XP + vida máxima.
   - A ROTA DA LUZ: 7 marcas (engrenagem com raio) que o pai riscou na cidade em 1990. Juntas, apontam para o farol.
   - O HOMEM DO PANAMÁ: um senhor de chapéu panamá aparece de longe em 5 lugares e some, deixando uma carta de baralho.
   - Quando os dois mistérios fecham: O CONSELHO DOS TRÊS ANÉIS.
   Tudo em pixel desenhado por código, sem círculo liso. Os dados ficam aqui; o jogo (jogo.js) só consulta. */
(() => {
  'use strict';
  if (window.IlheusExtras) return;
  const RT = window.Roteiro, W = 960, H = 540, TAU = Math.PI * 2;
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const P = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h)); };
  const txt = (c, s, x, y, col, o = {}) => { const f = window.CampanhaCamadas?.kit?.pxText; if (f) return f(c, s, x, y, col, o); c.save(); c.font = `bold ${8 * (o.s || 1)}px monospace`; c.textAlign = o.align || 'center'; c.textBaseline = 'top'; if (o.sombra) { c.fillStyle = o.sombra; c.fillText(s, x + (o.s || 1), y + (o.s || 1)); } c.fillStyle = col; c.fillText(s, x, y); c.restore(); };
  const f = (quem, texto, emocao) => ({ quem, texto, ...(emocao ? { emocao } : {}) });
  const tela0 = { de: { x: 480, y: 270, zoom: 1 }, tempo: 1 };

  /* ---------- o homem do panamá (personagem novo) ---------- */
  try { window.CampanhaPersonagens?.registrar?.('c3n_panama', { name: 'Seu Raimundo Panamá', skin: '#8a5a3c', shade: '#5e3c28', build: 'slim', h: 1.02, top: '#e8e0c8', topKind: 'vest', vest: '#c8bc98', vestBand: '#8a7a58', sleeve: 'long', pants: '#d8d0b8', hair: { style: 'short', color: '#d8d4cc' }, mustache: '#d8d4cc', hat: { kind: 'rancher', color: '#efe6c8' }, item: 'book', pose: 'hips' }, 'misterio'); } catch (e) {}

  /* =====================================================================
     BICOS: quem pede, o que buscar (itens: cena + x) e pra quem entregar
     ===================================================================== */
  const BICOS = [
    { id: 'camera', nome: 'A câmera da Marlene', quem: 'c3n_turista', xp: 220, vida: 5, cut: 'c3_x_bico_foto',
      dica: 'A câmera caiu de um ônibus de turismo na Ponte Jorge Amado.',
      pedido: [['c3n_turista', 'Moço! MOÇO! Minha câmera caiu da janela do ônibus de turismo, lá na ponte! Tem três semanas de viagem ali dentro!'], ['c3n_turista', 'Se tu achar, eu te mostro as fotos. Tem uma que eu nem entendi direito... tem um homem de chapéu em TODAS.']],
      lembra: 'Lá na Ponte Jorge Amado, perto da cabeceira do outro lado. Por favor!',
      itens: [{ cena: 67, x: 3150, tipo: 'camera', rotulo: 'PEGAR A CÂMERA', fala: 'Uma câmera de turista, toda arranhada. Ainda liga!' }],
      fim: [['c3n_turista', 'MINHA CÂMERA! Ai, meu Deus, tu é um anjo! Olha, olha essa foto aqui da rodoviária...'], ['c3n_turista', 'Tu tá aqui no canto, chegando de ônibus. E lá atrás... de novo o homem de chapéu. Olhando pra TU.']] },
    { id: 'carta', nome: 'A carta de 1990', quem: 'c3n_bilheteiro', entrega: 'c3n_beata', xp: 200, vida: 5,
      dica: 'Entregue a carta esquecida para a Dona Fé, lá no Farol do Morro de Pernambuco.',
      pedido: [['c3n_bilheteiro', 'Menino, tu vai pra Ilhéus? Faz um favor pra um velho: essa carta tá na minha gaveta desde 1990.'], ['c3n_bilheteiro', 'Um rapaz cabeludo deixou pra entregar a uma tal de Dona Fé, do farol. O ônibus dela nunca mais passou. Eu nunca esqueci.']],
      lembra: 'A carta é pra Dona Fé, do farol. Trinta anos esperando, mais uns dias não mata.',
      entregaFala: [['c3n_beata', 'Uma carta... pra mim? Essa letra... é do Edilson. O menino da oficina do Pontal.'], ['c3n_beata', '"Dona Fé, obrigado por acender a vela todo dia. Um dia a cidade inteira vai acender sem pagar nada." ...E acendeu, meu filho. Uma noite só. Eu vi.'], ['c3n_beata', 'Vou rezar por ele hoje. E por tu.']] },
    { id: 'boias', nome: 'Boias perdidas', quem: 'c3n_peixeira', xp: 260, vida: 10,
      dica: 'Três boias de rede foram parar no Porto, na Vila de Pescadores e no Manguezal.',
      pedido: [['c3n_peixeira', 'Ô, criatura! A maré levou as três boias da rede do meu marido. Sem boia, rede afunda, e sem rede, sem peixe!'], ['c3n_peixeira', 'Uma foi pro porto, uma pra vila dos pescadores e uma enroscou no mangue. Traz as três que eu te pago em... gratidão. E XP.']],
      lembra: 'Porto, vila e mangue! Três boias laranja, não tem erro.',
      itens: [{ cena: 71, x: 2650, tipo: 'boia', rotulo: 'PEGAR A BOIA' }, { cena: 80, x: 2650, tipo: 'boia', rotulo: 'PEGAR A BOIA' }, { cena: 78, x: 1250, tipo: 'boia', rotulo: 'PEGAR A BOIA' }],
      fim: [['c3n_peixeira', 'As três! Tu é um peixe, menino! Toma: um prato de moqueca por conta da casa. Vida cheia!']] },
    { id: 'lencois', nome: 'Os lençóis voaram', quem: 'c3n_lavadeira', xp: 260, vida: 10,
      dica: 'Três lençóis voaram pelo Rio Cachoeira, pela Lagoa Encantada e pela Cabruca.',
      pedido: [['c3n_lavadeira', 'Um pé de vento levou três lençóis da patroa! Um ficou aqui no rio, um voou pra lagoa e o outro pra cabruca.'], ['c3n_lavadeira', 'Se a patroa descobre, eu tô lascada. Me ajuda?']],
      lembra: 'Rio, lagoa e cabruca. Lençol branco com bordado de flor.',
      itens: [{ cena: 77, x: 2900, tipo: 'lencol', rotulo: 'PEGAR O LENÇOL' }, { cena: 76, x: 1350, tipo: 'lencol', rotulo: 'PEGAR O LENÇOL' }, { cena: 79, x: 1300, tipo: 'lencol', rotulo: 'PEGAR O LENÇOL' }],
      fim: [['c3n_lavadeira', 'Tudo inteiro! E um tem até uma folha de cacau grudada... vai como enfeite. Obrigada, meu anjo!']] },
    { id: 'pipa', nome: 'A pipa do Zezinho', quem: 'c3n_crianca', xp: 160, vida: 0,
      dica: 'A pipa do Zezinho caiu na Praia dos Milionários.',
      pedido: [['c3n_crianca', 'Tio! A linha da minha pipa arrebentou e ela foi parar na praia dos rico! O segurança de lá não deixa criança entrar!'], ['c3n_crianca', 'É vermelha com rabiola amarela. Traz pra mim? Por favor por favor por favor!']],
      lembra: 'Praia dos Milionários! Vermelha com rabiola amarela!',
      itens: [{ cena: 74, x: 2950, tipo: 'pipa', rotulo: 'PEGAR A PIPA' }],
      fim: [['c3n_crianca', 'MINHA PIPA! Tio, tu é o melhor! Quando eu crescer quero ser igual tu: andar de carro a gás e bater em mafioso!']] },
    { id: 'livro', nome: 'O livro de capa preta', quem: 'c3n_livreiro', xp: 300, vida: 10,
      dica: 'O livro roubado do Seu Bené está no cassino clandestino, debaixo da loja de chocolate.',
      pedido: [['c3n_livreiro', 'Roubaram um livro da minha loja. Capa preta, sem título. Não vale nada pra ninguém... a não ser pra quem sabe o que tem dentro.'], ['c3n_livreiro', 'Dizem que o crupiê do cassino clandestino usa ele pra calçar a mesa da roleta. Um sacrilégio.']],
      lembra: 'Capa preta, no cassino clandestino. Debaixo da mesa da roleta.',
      itens: [{ cena: 82, x: 1000, tipo: 'livro', rotulo: 'PEGAR O LIVRO', fala: 'Um livro de capa preta. Dentro... um registro de patente de 1989. "MOTOR E-1".' }],
      fim: [['c3n_livreiro', 'O registro da patente do motor. Duas assinaturas: a do teu pai... e a outra, rasgada a navalha.'], ['c3n_livreiro', 'Repara no carimbo do cartório: TRÊS testemunhas. Três anéis de ouro desenhados no canto. Isso não é enfeite, menino.']] },
    { id: 'materia', nome: 'A matéria que ninguém publica', quem: 'c3n_jornalista', xp: 420, vida: 15, cut: 'c3_x_bico_jornal',
      dica: 'Ache os três documentos da Firma: na Fábrica abandonada, no Aeroporto e no Iate do Patrão.',
      pedido: [['c3n_jornalista', 'Eu escrevo a mesma matéria há dez anos. Nenhum jornal publica. Falta prova.'], ['c3n_jornalista', 'Preciso de três documentos: a folha de pagamento da fábrica velha, o manifesto de carga do hangar e a lista de convidados do iate. Tu consegue?']],
      lembra: 'Fábrica, aeroporto e iate. Três papéis. Com eles, a manchete sai amanhã.',
      itens: [{ cena: 85, x: 2850, tipo: 'doc', rotulo: 'PEGAR O DOCUMENTO' }, { cena: 81, x: 1350, tipo: 'doc', rotulo: 'PEGAR O DOCUMENTO' }, { cena: 84, x: 1300, tipo: 'doc', rotulo: 'PEGAR O DOCUMENTO' }],
      fim: [['c3n_jornalista', 'Tá tudo aqui. Nome, data, valor. Dez anos, Da Roça. DEZ ANOS.'], ['c3n_jornalista', 'Para as máquinas.']] },
    { id: 'taxi', nome: 'Encomenda pro Arlindo', quem: 'c3n_taxista', entrega: 'c3n_mecanico', xp: 170, vida: 5,
      dica: 'Leve a caixa de peças do Seu Didi para o Mecânico Arlindo, no Aeroporto.',
      pedido: [['c3n_taxista', 'Ô, garoto! Tu vai rodar a cidade toda, né? Leva essa caixa de peças pro Arlindo, lá no aeroporto. O táxi tá sem gasolina.'], ['c3n_taxista', 'Não abre, hein! ...Tá, pode abrir. É só carburador velho.']],
      lembra: 'A caixa é pro Arlindo, mecânico do aeroporto.',
      entregaFala: [['c3n_mecanico', 'O carburador do Didi! Esse velhaco me deve isso desde o carnaval. Valeu, moleque.'], ['c3n_mecanico', 'Toma uma dica de mecânico: carro a gás não gosta de pressa. Liga, espera o chiado e só então acelera.']] },
    { id: 'isopor', nome: 'O isopor fugitivo', quem: 'c3n_sorveteiro', xp: 140, vida: 5,
      dica: 'O isopor do Seu Picolé foi parar na Praia do Cristo.',
      pedido: [['c3n_sorveteiro', 'PICOLÉ! ...Ai, rapaz, não tenho picolé. A maré levou meu isopor reserva lá pra Praia do Cristo!'], ['c3n_sorveteiro', 'Traz de volta que eu te dou um de cacau. O de cacau é o melhor. Não conta pro de coco.']],
      lembra: 'Praia do Cristo! Isopor branco com tampa azul.',
      itens: [{ cena: 66, x: 3000, tipo: 'isopor', rotulo: 'PEGAR O ISOPOR' }],
      fim: [['c3n_sorveteiro', 'Meu isopor! Toma o de cacau. Esse aqui cura até coração partido... quase.']] }
  ];

  /* =====================================================================
     MISTÉRIO 1 · A ROTA DA LUZ — 7 marcas que o pai riscou em 1990
     ===================================================================== */
  const MARCAS = [
    { cena: 66, x: 3800, verso: '"Um: onde o Cristo olha o mar, a luz começa."' },
    { cena: 61, x: 3200, verso: '"Dois: a cidade velha guarda o que a nova esquece."' },
    { cena: 69, x: 2900, verso: '"Três: o poeta conta, mas não conta tudo."' },
    { cena: 71, x: 1650, verso: '"Quatro: o porto leva. O porto também traz de volta."' },
    { cena: 75, x: 3000, verso: '"Cinco: a onda apaga a areia, não apaga a pedra."' },
    { cena: 79, x: 2850, verso: '"Seis: a praga veio em saquinho. A cura vem em fio."' },
    { cena: 83, x: 1300, verso: '"Sete: quem junta as sete marcas, sobe o morro. A luz guarda a minha voz."' }
  ];
  /* =====================================================================
     MISTÉRIO 2 · O HOMEM DO PANAMÁ — 5 cartas de ouros
     ===================================================================== */
  const CARTAS = [
    { cena: 65, x: 2200, carta: 'ÁS DE OUROS', verso: 'Atrás da carta, a lápis: "EU"' },
    { cena: 70, x: 2950, carta: 'DOIS DE OUROS', verso: 'Atrás da carta, a lápis: "PROMETI"' },
    { cena: 73, x: 1350, carta: 'TRÊS DE OUROS', verso: 'Atrás da carta, a lápis: "AO TEU PAI"' },
    { cena: 77, x: 2600, carta: 'QUATRO DE OUROS', verso: 'Atrás da carta, a lápis: "QUE TU NUNCA"' },
    { cena: 80, x: 3000, carta: 'CINCO DE OUROS', verso: 'Atrás da carta, a lápis: "ANDARIA SOZINHO. BAR VESÚBIO, MESA DO CANTO."' }
  ];

  /* =====================================================================
     DESENHO NO MUNDO (coordenadas do mundo; chão = 440)
     ===================================================================== */
  const brilho = (c, x, y, cor, t, r = 10) => { const g = .5 + Math.sin(t * 4 + x) * .5; c.globalAlpha = .22 + g * .4; P(c, x - r, y - r, r * 2, r * 2, cor); c.globalAlpha = .12 + g * .2; P(c, x - r - 4, y - r + 4, r * 2 + 8, r * 2 - 8, cor); P(c, x - r + 4, y - r - 4, r * 2 - 8, r * 2 + 8, cor); c.globalAlpha = 1; };
  function item(c, tipo, x, y, t) {
    const b = Math.round(Math.sin(t * 3 + x) * 2);
    if (tipo === 'camera') { P(c, x - 12, y - 14 + b, 24, 14, '#2a2a30'); P(c, x - 10, y - 12 + b, 20, 2, '#4a4a52'); P(c, x - 4, y - 12 + b, 10, 10, '#1a1a1e'); P(c, x - 2, y - 10 + b, 6, 6, '#3a6a9a'); P(c, x, y - 9 + b, 2, 2, '#bfe4ff'); P(c, x - 10, y - 17 + b, 6, 3, '#3a3a42'); P(c, x + 7, y - 13 + b, 3, 2, '#e8433a'); }
    if (tipo === 'boia') { const cor = ['#e8631a', '#f2efe6']; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, qx = Math.round(Math.cos(a) * 9 / 2) * 2, qy = Math.round(Math.sin(a) * 6 / 2) * 2; P(c, x + qx - 3, y - 10 + qy + b, 6, 5, cor[(i >> 1) & 1]); } P(c, x - 3, y - 11 + b, 6, 3, '#6a3a1a'); }
    if (tipo === 'lencol') { const o = Math.round(Math.sin(t * 5 + x) * 3); P(c, x - 16, y - 4, 32, 4, '#3c6a2a'); P(c, x - 12, y - 8, 24, 4, '#4c8a3a'); for (let i = 0; i < 6; i++) P(c, x - 14 + i * 5, y - 30 + (i % 2) * 2 + (i > 2 ? o : 0), 5, 24 - (i % 3) * 3, i % 2 ? '#eae6dc' : '#f8f6f0'); P(c, x - 8, y - 22, 4, 4, '#d84a7a'); P(c, x + 2, y - 18, 4, 4, '#d84a7a'); P(c, x - 6, y - 20, 2, 2, '#3c8a3a'); }
    if (tipo === 'pipa') { for (let i = 0; i < 7; i++) { const w = (i < 4 ? i : 6 - i) * 4 + 2; P(c, x - w / 2, y - 34 + i * 4 + b, w, 4, i < 3 ? '#e8331a' : '#c42a1a'); } P(c, x - 1, y - 34 + b, 2, 28, '#5a3a1a'); for (let i = 0; i < 6; i++) P(c, x + Math.round(Math.sin(t * 6 + i) * 3), y - 6 + i * 2, 3, 2, i % 2 ? '#f2c018' : '#ffe24a'); }
    if (tipo === 'livro') { P(c, x - 12, y - 10 + b, 24, 10, '#141418'); P(c, x - 12, y - 10 + b, 3, 10, '#2a2a30'); P(c, x - 9, y - 2 + b, 20, 2, '#e8e2c8'); P(c, x + 2, y - 8 + b, 6, 2, '#c8a030'); }
    if (tipo === 'doc') { P(c, x - 11, y - 14 + b, 22, 14, '#c8a050'); P(c, x - 9, y - 16 + b, 18, 4, '#e8e2c8'); P(c, x - 7, y - 10 + b, 12, 1, '#5a3a1a'); P(c, x - 7, y - 7 + b, 10, 1, '#5a3a1a'); P(c, x + 3, y - 6 + b, 6, 4, '#c42a1a'); }
    if (tipo === 'isopor') { P(c, x - 14, y - 16 + b, 28, 16, '#f4f2ea'); P(c, x - 14, y - 16 + b, 28, 4, '#2c6ab8'); P(c, x - 12, y - 8 + b, 24, 1, '#d8d4c8'); P(c, x - 4, y - 19 + b, 8, 3, '#1a4a8a'); for (let i = 0; i < 3; i++) P(c, x - 10 + i * 8, y - 4 + b, 3, 2, '#d8d4c8'); }
    if (tipo === 'caixa') { P(c, x - 12, y - 14, 24, 14, '#8a5a2a'); P(c, x - 12, y - 14, 24, 3, '#a8723a'); P(c, x - 2, y - 14, 4, 14, '#5a3a1a'); }
  }
  // a marca do pai: engrenagem com um raio no meio, riscada na parede/pedra. Só aparece de perto.
  function marca(c, x, y, t, perto) {
    const a = perto ? .55 + Math.sin(t * 5) * .25 : .14; c.save(); c.globalAlpha = a;
    const G = ['..#.#.#..', '.#######.', '##.....##', '.#..#..#.', '##.##..##', '.#..##.#.', '##..#..##', '.#######.', '..#.#.#..'];
    for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) if (G[j][i] === '#') P(c, x - 13 + i * 3, y - 13 + j * 3, 3, 3, perto ? '#ffe24a' : '#2a2018');
    c.restore(); if (perto) { c.globalAlpha = .25 + Math.sin(t * 5) * .15; P(c, x - 18, y - 18, 36, 36, '#ffe9b0'); c.globalAlpha = 1; for (let i = 0; i < 3; i++) { const q = (t * .8 + i / 3) % 1; P(c, x - 14 + hash(i + Math.floor(t * .8 + i / 3)) * 28, y - 14 - q * 30, 2, 2, '#ffe24a'); } }
  }
  function carta(c, x, y, t) { const b = Math.round(Math.sin(t * 3) * 2); P(c, x - 6, y - 18 + b, 12, 16, '#f6f2e6'); P(c, x - 6, y - 18 + b, 12, 1, '#c8c0a8'); P(c, x - 2, y - 13 + b, 4, 2, '#e8a020'); P(c, x - 3, y - 11 + b, 6, 2, '#e8a020'); P(c, x - 2, y - 9 + b, 4, 2, '#e8a020'); P(c, x - 5, y - 17 + b, 2, 2, '#c42a1a'); }

  /* =====================================================================
     FUNDOS PINTADOS NOVOS
     ===================================================================== */
  const tela = (w) => w.setTransform(1, 0, 0, 1, 0, 0);
  const fundos = {
    // o mapa de Ilhéus em papel velho: as 7 marcas acendem uma a uma, e as linhas se cruzam no farol
    rota_luz(w, { tt }) {
      tela(w); P(w, 0, 0, W, H, '#2a1a0e'); for (let i = 0; i < 30; i++) P(w, 0, i * 18 + (i % 3), W, 2, '#241608');
      P(w, 96, 46, 776, 456, 'rgba(0,0,0,.45)'); P(w, 84, 34, 776, 456, '#e8dcb8'); for (let i = 0; i < 60; i++) P(w, 84 + hash(i) * 740, 34 + hash(i + 3) * 440, 20 + hash(i + 5) * 50, 2, '#d8c8a0');
      // mar, costa, rio
      for (let y = 34; y < 490; y += 6) { const cx = 610 + Math.round(Math.sin(y * .03) * 22 / 6) * 6; P(w, cx, y, 860 - cx, 6, '#9ab8c0'); P(w, cx - 6, y, 6, 6, '#c8b888'); }
      for (let x = 84; x < 610; x += 6) { const ry = 300 + Math.round(Math.sin(x * .02) * 18 / 6) * 6; P(w, x, ry, 6, 6, '#8aa8b4'); }
      for (let i = 0; i < 40; i++) { const x = 120 + hash(i + 90) * 460, y = 60 + hash(i + 91) * 400; if (Math.abs(y - 300) > 20) { P(w, x, y, 8, 6, '#b8a880'); P(w, x + 2, y - 4, 4, 4, '#a89870'); } }
      const F = [584, 120], pts = [[560, 360], [430, 250], [360, 200], [520, 300], [600, 440], [220, 260], [470, 170]];
      pts.forEach(([x, y], i) => { const k = clamp((tt - .3 - i * .32) / .3, 0, 1); if (k <= 0) return; const G = ['.#.#.', '#####', '.#.#.', '#####', '.#.#.']; for (let j = 0; j < 5; j++) for (let q = 0; q < 5; q++) if (G[j][q] === '#') P(w, x - 10 + q * 4, y - 10 + j * 4, 4, 4, k < 1 ? '#c8a020' : '#8a1a1a'); txt(w, String(i + 1), x, y + 14, '#5a1a0a', { s: 2 });
        const kl = clamp((tt - 2.8 - i * .12) / .8, 0, 1); if (kl > 0) for (let s = 0; s < 30 * kl; s++) { const q = s / 30; P(w, x + (F[0] - x) * q - 1, y + (F[1] - y) * q - 1, 3, 3, '#c42a1a'); } });
      const kf = clamp((tt - 3.9) / .6, 0, 1); if (kf > 0) { w.globalAlpha = kf; P(w, F[0] - 6, F[1] - 26, 12, 30, '#f4efe0'); P(w, F[0] - 8, F[1] - 32, 16, 6, '#2a2a30'); P(w, F[0] - 4, F[1] - 30, 8, 4, '#ffe24a'); for (let i = 0; i < 6; i++) P(w, F[0] + 8 + i * 10, F[1] - 30 - i * 3, 10, 2 + i, 'rgba(255,230,120,.7)'); txt(w, 'O FAROL', F[0], F[1] + 12, '#8a1a1a', { s: 2 }); w.globalAlpha = 1; }
      txt(w, 'ILHEUS  -  A ROTA DA LUZ', 472, 46, '#5a3a1a', { s: 2 });
    },
    // três anéis de ouro sobre veludo preto, à luz de vela, e três mãos na sombra
    tres_aneis(w, { tt, p }) {
      tela(w); P(w, 0, 0, W, H, '#07060a'); for (let y = 280; y < H; y += 4) P(w, 0, y, W, 4, y % 8 ? '#1a0a10' : '#160810');
      const fl = Math.sin(tt * 9) * .5 + Math.sin(tt * 23) * .3, vx = 480, vy = 230; for (let r = 7; r > 0; r--) { w.globalAlpha = .05 + fl * .01; P(w, vx - r * 40, vy - r * 30 + 40, r * 80, r * 60, '#ffb050'); } w.globalAlpha = 1;
      P(w, vx - 8, vy + 10, 16, 60, '#e8e0c8'); P(w, vx - 8, vy + 10, 4, 60, '#d0c8b0'); P(w, vx - 1, vy + 2, 2, 8, '#2a2a2a'); P(w, vx - 4, vy - 12 + fl * 2, 8, 12, '#ffcc40'); P(w, vx - 2, vy - 18 + fl * 3, 4, 8, '#fff2a0');
      const n = p.mostra ?? 3; [[260, 360], [480, 390], [700, 360]].slice(0, n).forEach(([x, y], i) => { const k = clamp((tt - .5 - i * 1.1) / .6, 0, 1); if (k <= 0) return; w.globalAlpha = k;
        for (let a = 0; a < 12; a++) { const q = a / 12 * TAU; P(w, x + Math.round(Math.cos(q) * 30 / 3) * 3 - 4, y + Math.round(Math.sin(q) * 12 / 3) * 3 - 3, 8, 6, a < 6 ? '#e8c24c' : '#a8822a'); }
        P(w, x - 10, y - 26, 20, 16, '#c8a030'); P(w, x - 6, y - 24, 12, 12, '#5a2a10'); P(w, x - 4, y - 22, 8, 8, '#8a4a1a'); P(w, x - 1, y - 22, 2, 8, '#5a2a10'); if (Math.sin(tt * 3 + i) > .6) P(w, x + 6, y - 26, 4, 4, '#fff6c0');
        // a mão na sombra
        const hy = y - 120 - (1 - k) * 40, luz = (q) => `rgba(255,170,80,${q})`;
        P(w, x - 46, hy - 60, 92, 54, ['#16121a', '#1a1014', '#12141a'][i]); P(w, x - 46, hy - 10, 92, 8, ['#2a2430', '#3a1a22', '#22283a'][i]); P(w, x - 44, hy - 8, 88, 2, '#e8e0c8');
        P(w, x - 36, hy, 72, 34, '#5a3a28'); P(w, x - 36, hy, 72, 4, '#7a5238'); P(w, x - 36, hy + 30, 72, 4, '#3a2418');
        [[-34, 26], [-16, 34], [2, 32], [20, 24]].forEach(([dx, h], j) => { P(w, x + dx, hy + 30, 13, h, '#5a3a28'); P(w, x + dx, hy + 30, 3, h, '#7a5238'); P(w, x + dx + 2, hy + 28 + h, 9, 3, '#c8a888'); if (j === 1) { P(w, x + dx - 2, hy + 44, 17, 6, '#e8c24c'); P(w, x + dx + 3, hy + 42, 7, 3, '#6a3a1a'); } });
        P(w, x + 34, hy + 18, 10, 26, '#5a3a28'); w.globalAlpha = k * .35; P(w, x - 36, hy + 26, 72, 40, luz(.5)); w.globalAlpha = k;
        w.globalAlpha = 1; txt(w, ['I', 'II', 'III'][i], x, y + 28, '#8a6a2a', { s: 2 }); });
      if (p.titulo) { const k = clamp((tt - (p.tt0 ?? 4)) / 1.2, 0, 1); if (k > 0) { w.globalAlpha = k; txt(w, p.titulo, W / 2, 60, '#e8c24c', { s: 4, sombra: '#2a1a00' }); if (p.sub) txt(w, p.sub, W / 2, 110, '#a8a0b8', { s: 2 }); w.globalAlpha = 1; } }
    },
    // a foto da turista: a rodoviária, o Da Roça no canto e o homem de chapéu lá atrás. A lupa chega.
    foto_polaroid(w, { tt }) {
      tela(w); P(w, 0, 0, W, H, '#3a2a1a'); for (let i = 0; i < 16; i++) P(w, 0, i * 34, W, 3, '#33240f');
      w.save(); w.translate(480, 270); w.rotate(-.03); P(w, -230 + 8, -200 + 10, 460, 400, 'rgba(0,0,0,.45)'); P(w, -230, -200, 460, 400, '#f6f4ec');
      P(w, -206, -178, 412, 300, '#a8c8d8'); P(w, -206, -178, 412, 90, '#c8dce4'); P(w, -206, 30, 412, 92, '#9a9088'); for (let i = 0; i < 9; i++) P(w, -206 + i * 48, -88, 40, 118, i % 2 ? '#d8b878' : '#e8c888');
      P(w, -206, -100, 412, 14, '#c43a2a'); txt(w, 'RODOVIARIA DE ILHEUS', 0, -97, '#ffffff');
      // o ônibus e o Da Roça
      P(w, -190, -30, 160, 70, '#2c6ab8'); for (let i = 0; i < 5; i++) P(w, -184 + i * 30, -22, 24, 20, '#a8d8f0'); P(w, -170, 36, 20, 12, '#1a1a1e'); P(w, -70, 36, 20, 12, '#1a1a1e');
      P(w, -10, 10, 14, 34, '#e8833a'); P(w, -10, -4, 14, 14, '#7c4f35'); P(w, -12, -8, 18, 6, '#1c1410'); P(w, -8, 44, 4, 16, '#3a4a62'); P(w, -2, 44, 4, 16, '#3a4a62');
      // o homem de chapéu, pequenininho, no fundo
      const hx = 150, hy = 0; P(w, hx - 4, hy + 6, 8, 18, '#e8e0c8'); P(w, hx - 3, hy, 6, 6, '#8a5a3c'); P(w, hx - 8, hy - 2, 16, 3, '#efe6c8'); P(w, hx - 4, hy - 6, 8, 4, '#efe6c8'); P(w, hx - 4, hy - 4, 8, 1, '#3a2a1a'); P(w, hx - 3, hy + 24, 2, 10, '#d8d0b8'); P(w, hx + 1, hy + 24, 2, 10, '#d8d0b8');
      txt(w, 'ilheus, 3a semana', 0, 140, '#5a5a6a', { s: 2 }); w.restore();
      // a lupa (quadrada, de lata) chegando no homem
      const k = ease((tt - 1.2) / 1.6), lx = 760 - (760 - 628) * k, ly = 440 - (440 - 266) * k; if (tt > 1) { for (let r = 0; r < 3; r++) P(w, lx - 46 - r * 2, ly - 46 - r * 2, 92 + r * 4, 92 + r * 4, r === 2 ? '#2a2a30' : '#5a5a62'); P(w, lx - 44, ly - 44, 88, 88, 'rgba(220,240,255,.35)'); P(w, lx + 40, ly + 40, 14, 40, '#5a3a1a'); P(w, lx + 44, ly + 44, 8, 34, '#7a5a2a');
        if (k >= 1) { const z = 3, hx2 = lx, hy2 = ly; w.save(); w.beginPath(); w.rect(lx - 44, ly - 44, 88, 88); w.clip(); P(w, lx - 44, ly - 44, 88, 88, '#b8c8d0'); P(w, hx2 - 4 * z, hy2 + 6 * z - 20, 8 * z, 18 * z, '#e8e0c8'); P(w, hx2 - 3 * z, hy2 - 20, 6 * z, 6 * z, '#8a5a3c'); P(w, hx2 - 8 * z, hy2 - 2 * z - 20, 16 * z, 3 * z, '#efe6c8'); P(w, hx2 - 4 * z, hy2 - 6 * z - 20, 8 * z, 4 * z, '#efe6c8'); P(w, hx2 - 4 * z, hy2 - 4 * z - 20, 8 * z, z, '#3a2a1a'); P(w, hx2 - 2 * z, hy2 + 3 * z - 20, 4 * z, z, '#d8d4cc'); P(w, hx2 + z, hy2 - 18, 2 * z, z, '#1a1a1e'); w.restore(); } }
    },
    // a primeira página do jornal: a manchete que ninguém publicava
    jornal(w, { tt }) {
      tela(w); P(w, 0, 0, W, H, '#1a1a1e'); const k = ease(tt / 1.4), rot = (1 - k) * 6, s = .3 + k * .7;
      w.save(); w.translate(480, 270); w.rotate(rot); w.scale(s, s);
      P(w, -300 + 10, -230 + 12, 600, 460, 'rgba(0,0,0,.5)'); P(w, -300, -230, 600, 460, '#eeeae0'); P(w, -280, -212, 560, 40, '#1a1a1e'); txt(w, 'DIARIO DE ILHEUS', 0, -204, '#eeeae0', { s: 3 });
      P(w, -280, -166, 560, 2, '#1a1a1e'); txt(w, 'EDICAO EXTRA', -270, -160, '#c42a1a', { s: 1, align: 'left' });
      txt(w, 'CACAU DOURADO S.A.', 0, -136, '#1a1a1e', { s: 4 }); txt(w, 'SOLTOU A PRAGA', 0, -96, '#1a1a1e', { s: 4 }); txt(w, 'E SEQUESTROU INVENTOR', 0, -56, '#c42a1a', { s: 3 });
      P(w, -280, -20, 250, 170, '#c8c4b8'); for (let i = 0; i < 10; i++) P(w, -270, -12 + i * 16, 230, 1, '#a8a498'); P(w, -200, 20, 90, 110, '#8a8478'); P(w, -180, 30, 50, 40, '#6a6458'); P(w, -186, 70, 62, 60, '#5a5448');
      for (let col = 0; col < 2; col++) for (let i = 0; i < 18; i++) P(w, -10 + col * 150, -16 + i * 10, 130 - (i % 5 === 4 ? 50 : 0), 3, '#8a8a8a');
      txt(w, 'por Rita Moraes', 140, 170, '#5a5a6a', { s: 1 }); w.restore();
      if (tt > 2.2) { const a = clamp((tt - 2.2) / .5, 0, 1); for (let i = 0; i < 8; i++) { w.globalAlpha = a * .6; P(w, 60 + i * 110 + Math.sin(tt * 2 + i) * 10, 500 - ((tt * 60 + i * 30) % 80), 60, 3, '#eeeae0'); } w.globalAlpha = 1; }
    }
  };
  // o Seu Raimundo some numa nuvem de poeira (efeito de cutscene)
  const efeitos = {
    sumico(c, e, t) { const t0 = Number(e.t) || 0; if (t < t0 || t > t0 + 1.6) return; const k = (t - t0) / 1.6, x = Number(e.x) || 480, y = Number(e.y) || 400; for (let i = 0; i < 26; i++) { const a = hash(i) * TAU, d = k * (30 + hash(i + 1) * 70); c.globalAlpha = (1 - k) * .7; P(c, x + Math.cos(a) * d, y - 40 + Math.sin(a) * d * .6 - k * 30, 6, 6, i % 3 ? '#d8d0b8' : '#efe6c8'); } c.globalAlpha = 1; }
  };
  try { RT?.estender?.({ fundos, efeitos, nomes: { c3n_panama: 'Seu Raimundo Panamá', c3n_beata: 'Dona Fé', c3n_jornalista: 'Jornalista Rita', c3n_turista: 'Turista Marlene', narrador: 'Narrador' } }); } catch (e) {}

  /* =====================================================================
     CUTSCENES NOVAS
     ===================================================================== */
  const reg = (id, titulo, trilha, cenas) => { try { if (RT?.has?.(id)) return; RT?.register?.({ id, titulo, balao: true, trilha, cenas }, 'ilheus/' + id); } catch (e) { console.warn('[ilheus] extra', id, e.message); } };
  const FAROL = 2600, BAR = 1600;
  reg('c3_x_rota_luz', 'A rota da luz', 'tensao', [
    { titulo: 'A ROTA DA LUZ', fundo: 'rota_luz', cenario: 0, camera: tela0, duracao: 9, atores: [], efeitos: [{ tipo: 'vinheta', forca: .5 }], sons: [{ som: 'misterio', t: .3 }, { som: 'misterio', t: 4.8 }],
      falas: [f('daroca', 'Sete marcas. Se eu ligar uma na outra no mapa...', 'confused'), f('daroca', 'Todas as linhas cruzam no mesmo lugar. O FAROL. "A luz guarda a minha voz."', 'shock')] },
    { titulo: 'MORRO DE PERNAMBUCO · MEIA-NOITE', cenario: 73, hora: 0.2, trilha: 'tensao', camera: { de: { x: FAROL - 500, y: 360, zoom: 1 }, para: { x: FAROL, y: 330, zoom: 1.35 }, tempo: 8 },
      atores: [{ quem: 'daroca', x: FAROL - 600, ate: FAROL - 60, tempo: [0, 6.5], olhando: 1 }], efeitos: ['noite', { tipo: 'vinheta', forca: .7 }, { tipo: 'barras' }], sons: [{ som: 'trovao', t: 2 }],
      falas: [f('daroca', 'A porta do farol tá aberta. Ninguém sobe aqui desde 1990... mas a fechadura tá limpa.', 'confused'), f('daroca', 'Embaixo da lente... um tijolo solto. E dentro: um gravador de fita. Etiqueta: "PRO MEU FILHO. 1990."', 'shock')] },
    { titulo: '', cenario: 73, hora: 0.2, camera: { de: { x: FAROL - 60, y: 380, zoom: 2.2 }, para: { x: FAROL - 60, y: 390, zoom: 2.5 }, tempo: 10 },
      atores: [{ quem: 'daroca', x: FAROL - 60, olhando: 1, anim: 'treme' }], efeitos: ['noite', { tipo: 'vinheta', forca: .8 }, { tipo: 'batimento', t: 0 }], sons: [{ som: 'coracao', t: 0 }],
      falas: [f('daroca', '...Aperta o play, Da Roça. Aperta.', 'sad')] },
    { titulo: 'FITA K7 · LADO A', fundo: { nome: 'oficina_1989', noite: true }, cenario: 0, camera: tela0, trilha: 'flashback', duracao: 7, atores: [{ quem: 'c3_edilson_jovem', x: 430, y: 470, olhando: 1, escala: 1.6 }],
      efeitos: ['flash_memoria', 'flashback'],
      falas: [f('c3_edilson', 'Se tu tá ouvindo isso, filho, é porque achou as sete marcas. Então tu é teimoso igual a tua mãe. Que bom.'), f('c3_edilson', 'Escuta com atenção. Meu sócio não fez tudo sozinho. Ele nunca teve coragem pra fazer nada sozinho.'), f('c3_edilson', 'Naquela noite de 1990, eram TRÊS homens na mesa. Três anéis de ouro. Três assinaturas na patente que eles roubaram.')] },
    { titulo: '', fundo: { nome: 'tres_aneis', titulo: 'TRES ANEIS', sub: 'um voltou pra Ilheus. dois nunca sairam da sombra.', tt0: 3.6 }, cenario: 0, camera: tela0, trilha: 'vilao', duracao: 9, atores: [], efeitos: [{ tipo: 'vinheta', forca: .7 }], sons: [{ som: 'sino_funebre', t: .4 }],
      falas: [f('c3_edilson', 'O primeiro anel é do meu sócio. Esse tu vai conhecer cedo demais.'), f('c3_edilson', 'O segundo é de um homem da lei. Ele assina papel e apaga incêndio... no arquivo.'), f('c3_edilson', 'O terceiro... eu nunca vi o rosto. Só o anel. E a voz. Calma. Educada. Da capital.'), f('c3_edilson', 'Se um dia o terceiro anel aparecer, filho, não briga. CORRE. E procura o Raimundo. Ele me deve um favor.')] },
    { titulo: '', cenario: 73, hora: 0.4, camera: { de: { x: FAROL, y: 300, zoom: 1.4 }, para: { x: FAROL + 200, y: 200, zoom: 1 }, tempo: 8 },
      atores: [{ quem: 'daroca', x: FAROL - 60, olhando: 1 }], efeitos: ['noite', { tipo: 'vinheta', forca: .5 }],
      falas: [f('daroca', 'Três anéis. Não é um vilão, pai. É uma mesa inteira.', 'taunted'), f('daroca', 'Tudo bem. Eu também tenho uma mesa. E ela é muito mais barulhenta.', 'taunted')] }
  ]);
  reg('c3_x_panama', 'O homem do panamá', 'tensao', [
    { titulo: 'BAR VESUBIO · MESA DO CANTO', cenario: 68, hora: 22, camera: { de: { x: BAR - 300, y: 380, zoom: 1.2 }, para: { x: BAR, y: 390, zoom: 1.5 }, tempo: 7 },
      atores: [{ quem: 'daroca', x: BAR - 420, ate: BAR - 110, tempo: [0, 4.5], olhando: 1 }, { quem: 'c3n_panama', x: BAR + 40, olhando: -1 }], efeitos: ['noite', { tipo: 'vinheta', forca: .6 }, { tipo: 'barras' }], sons: [{ som: 'misterio', t: .3 }],
      falas: [f('c3n_panama', 'Cinco de ouros. Tu juntou a mão inteira. Senta, filho do Edilson. A cerveja é minha.'), f('daroca', 'Tu tá me seguindo desde a rodoviária! A turista tem foto! Quem é tu?!', 'shock'), f('c3n_panama', 'Raimundo. Projecionista do Cine-Teatro, aposentado. E o terceiro amigo da oficina do Pontal.')] },
    { titulo: 'MEMORIA · 1989', fundo: 'ilheus_1989', cenario: 0, camera: tela0, trilha: 'flashback', duracao: 7, atores: [], efeitos: ['flash_memoria', 'flashback'],
      falas: [f('c3n_panama', 'A noite que Ilhéus brilhou, quem projetou a luz no céu fui eu. O motor do teu pai ligado no meu projetor.'), f('c3n_panama', 'Depois veio o incêndio. Teu pai sumiu com o motor. E me pediu UMA coisa: "se um dia meu filho vier pra Ilhéus, não deixa ele andar sozinho".')] },
    { titulo: '', cenario: 68, hora: 22, camera: { de: { x: BAR - 40, y: 400, zoom: 2 }, para: { x: BAR - 40, y: 400, zoom: 2.2 }, tempo: 10 },
      atores: [{ quem: 'daroca', x: BAR - 110, olhando: 1, anim: 'chorando' }, { quem: 'c3n_panama', x: BAR + 40, olhando: -1 }], efeitos: ['noite', { tipo: 'vinheta', forca: .7 }],
      falas: [f('daroca', 'Então... era tu. A van que tirou o pneu furado do meu caminho. A cura no chão antes do chefe. O aviso no meu ouvido no farol.', 'sad'), f('c3n_panama', 'Uma parte fui eu. A outra parte foi tu mesmo. Teu pai te criou bem.'), f('c3n_panama', 'Agora presta atenção, que isso é sério: o Patrão é só o primeiro anel. Os outros dois tão mexendo os pauzinhos.'), f('c3n_panama', 'Um deles usa terno de juiz. O outro... manda carta da capital, sem remetente. Toda sexta-feira 13.')] },
    { titulo: '', cenario: 68, hora: 22, camera: { de: { x: BAR, y: 380, zoom: 1.5 }, para: { x: BAR + 60, y: 380, zoom: 1.3 }, tempo: 6 },
      atores: [{ quem: 'daroca', x: BAR - 110, olhando: 1 }, { quem: 'c3n_panama', x: BAR + 40, olhando: -1, some: 2.6 }], efeitos: ['noite', { tipo: 'sumico', t: 2.4, x: 540, y: 400 }],
      falas: [f('c3n_panama', 'Toma o meu chapéu. Quando precisar de mim, coloca ele na janela do carro. Eu apareço.'), f('daroca', 'Espera! Raimundo? ...Ué. Cadê ele? Ele tava AQUI.', 'confused'), f('daroca', '...E pagou a cerveja. Pelo menos isso.', 'taunted')] }
  ]);
  reg('c3_x_conselho', 'O conselho dos três anéis', 'vilao', [
    { titulo: '', fundo: { nome: 'tres_aneis', titulo: 'O CONSELHO', sub: 'tres aneis. uma mesa. a bahia inteira no tabuleiro.', tt0: 4.2 }, cenario: 0, camera: tela0, duracao: 11, atores: [], efeitos: [{ tipo: 'vinheta', forca: .8 }, { tipo: 'barras' }], sons: [{ som: 'trovao', t: .2 }, { som: 'sino_funebre', t: 3.6 }],
      falas: [f('c3_patrao', 'O menino juntou as sete marcas e as cinco cartas. O Edilson criou um detetive.'), f('narrador', 'Voz educada, de longe, num telefone sem fio: "Então ele já sabe que somos três."'), f('narrador', 'Voz grossa, de toga: "Ele sabe que somos três. Não sabe QUEM somos. Ainda."'), f('c3_patrao', 'Deixem o garoto crescer. Garoto que cresce, um dia liga o motor. E quem liga o motor... vem até nós.')] },
    { titulo: '', fundo: 'ceu_chuva', cenario: 0, camera: tela0, trilha: null, duracao: 7, atores: [], efeitos: [{ tipo: 'letreiro', texto: 'MISTERIOS RESOLVIDOS', sub: 'mas o jogo dos tres aneis so comecou', t: .4 }], sons: [{ som: 'chuva', t: 0 }],
      falas: [f('daroca', 'Pai, eu sei que tu tá ouvindo. Eu vou achar os três. Um por um.', 'taunted')] }
  ]);
  // payoff dos bicos
  reg('c3_x_bico_foto', 'A foto da turista', 'tensao', [
    { titulo: 'A FOTO', fundo: 'foto_polaroid', cenario: 0, camera: tela0, duracao: 7, atores: [], efeitos: [{ tipo: 'vinheta', forca: .55 }], sons: [{ som: 'misterio', t: 2.8 }],
      falas: [f('c3n_turista', 'Tá vendo? Esse senhor de chapéu panamá. Tá em todas. Na praia, na catedral, no ônibus... sempre olhando pro mesmo lado.'), f('daroca', 'Olhando pra mim. Desde que eu desci do ônibus.', 'confused'), f('daroca', 'Se tu tá me seguindo, velho, por que nunca me atacou?', 'confused')] }
  ]);
  reg('c3_x_bico_jornal', 'A manchete', 'final', [
    { titulo: '', fundo: 'jornal', cenario: 0, camera: tela0, duracao: 7, atores: [], efeitos: [{ tipo: 'flash', t: 1.4 }], sons: [{ som: 'sino', t: 1.4 }],
      falas: [f('c3n_jornalista', 'Dez anos escrevendo a mesma matéria. Hoje ela saiu.'), f('daroca', '"Cacau Dourado S.A. soltou a praga." Agora a cidade inteira sabe, Rita.', 'friend'), f('c3n_jornalista', 'A cidade sabe. Agora eles sabem que a cidade sabe. Cuidado na rua, menino.')] }
  ]);

  window.IlheusExtras = Object.freeze({ BICOS, MARCAS, CARTAS, item, marca, carta, brilho });
})();
