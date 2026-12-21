/* Da Roça Origens · onde cada um fica, missões, lutas e ataques.
   Entra depois de historia.js. Completa os dados do Origens:
   - NPCS novos (quem faltava aparecer: o Augusto de 1985 na feira, o Raimundo na fábrica e no incêndio, o
     professor preso no laboratório, o Chinelo de Ouro e o Seu Bené com fala de missão) e o campo `missao` de todos.
   - BICOS (missões secundárias), no mesmo formato dos bicos do Ilhéus. O motor usa CFG.extras() quando não é o
     Ilhéus, então basta a campanha passar `extras: () => window.OrigensMissoes`.
   - ATAQUES: o que o Edilson, a Paulinha, cada inimigo e cada chefe faz em luta, com o nome que aparece no jogo.
   Regra das campanhas: pulo, física e botões são cópia do capítulo 1. No Origens o botão de PAPEL vira CHAVE
   (chave inglesa girando) e o do REEIS vira PAULINHA (a mesma habilidade, com ela no lugar). */
(() => {
  'use strict';
  const H = window.OrigensHistoria; if (window.OrigensMissoes || !H?.ORIGENS) return;
  const O = H.ORIGENS, f = (q, t, e) => (e ? [q, t, e] : [q, t]);

  /* ---------- quem ainda não tinha lugar ---------- */
  const NOVOS = [
    { id: 'o_augusto_feira', ref: 'o_augusto_jovem', nome: 'Augusto', cena: 112, x: 3450,
      falas: [f('o_augusto_jovem', 'Ô da roça! Bonita tua bombinha. Meu pai comprou o meu robô inteiro em São Paulo. Vem ver ele ganhar.', 'smug'), f('o_edilson_facul', 'Comprou? Achei que era feira de quem INVENTA.', 'taunted'), f('o_augusto_jovem', 'É feira de quem GANHA, Edilson. Aprende isso cedo.', 'smug')] },
    { id: 'o_raimundo_fab', ref: 'o_raimundo', nome: 'Raimundo', cena: 96, x: 650,
      falas: [f('o_raimundo', 'Entrei pela casa de força. Cada vez que tu passar por uma grade de laser, eu derrubo o disjuntor dela por três segundos.'), f('o_edilson', 'Três segundos?', 'shock'), f('o_raimundo', 'Se fosse fácil, o Augusto não tinha posto. Corre, cabeludo.', 'smug')] },
    { id: 'o_prof_preso', ref: 'o_prof', nome: 'Prof. Valdomiro', cena: 98, x: 1500,
      falas: [f('o_prof', 'Edilson?! Ele me trouxe pra cá há dois meses. Queria que eu calculasse como copiar uma mente inteira pra uma válvula.', 'shock'), f('o_prof', 'Eu errei as contas de propósito. Por isso a primeira cópia saiu... daquele jeito.', 'sad'), f('o_edilson', 'O senhor sempre disse pra eu tomar cuidado com quem bate palma alto demais.'), f('o_prof', 'E tu não me ouviu. Ninguém ouve. Derruba o P-0 que a porta da minha cela abre junto.')] },
    { id: 'o_raimundo_fogo', ref: 'o_raimundo', nome: 'Raimundo', cena: 99, x: 520,
      falas: [f('o_raimundo', 'Os três aprendizes tão lá dentro! Eu tiro eles pela janela dos fundos. Tu vai atrás do Augusto!', 'shock'), f('o_edilson', 'Raimundo... se eu não voltar, cuida da Luciana.', 'sad'), f('o_raimundo', 'Tu vai voltar. E se não voltar, eu cuido dela e do menino a vida inteira. Palavra de Panamá.', 'sad')] }
  ];
  if (!O.NPCS.some((n) => n.id === NOVOS[0].id)) O.NPCS.push(...NOVOS);

  /* ---------- a missão de cada um, em uma linha (aparece no painel e no doc) ---------- */
  const MISSAO = {
    o_vo_antonio: 'Emendar os fios do cata-vento na bomba (minigame de fiação). Prêmio: GIRO DO CATA-VENTO.',
    o_vo_lia: 'Comer o cuscuz (vida máxima +20) e levar a carta dela pro professor da capital (bico A carta da Dona Lia).',
    o_raimundo_jovem: 'Dividir o sanduíche (vida máxima +20) e torcer na feira.',
    o_prof: 'Receber a carta da Dona Lia e pedir as páginas roubadas do caderno (bico O caderno do professor).',
    o_augusto_feira: 'Provocar o Edilson antes da luta contra o DOURADO-1.',
    o_augusto: 'Tentar convencer o sócio a vender o motor pro general. Primeira pista de que ele mente.',
    o_raimundo: 'Ligar os fios da lanterna de mina (minigame de fiação). Prêmio: LANTERNA-RAIO. Depois pede os fusíveis (bico Fusíveis da Coelba).',
    o_rosa: 'Pedir socorro pela tecelagem em chamas e cobrar o café prometido (bico O café da Luciana).',
    o_raimundo2: 'Contar que viu o carro do Augusto no ferro-velho de madrugada.',
    o_ze_sucata: 'Abrir o cofre com a senha 1989 (minigame do cofre). Prêmio: ÍMÃ DE FERRADURA.',
    o_paulinha_q: 'Entregar o chinelo dourado da Rainha. Prêmio: CHINELO DA RAINHA.',
    o_lucia: 'Remendar o Edilson (vida máxima +20) e pedir pra levar os remédios pro Seu Bené (bico Remédio pra fazenda).',
    o_rosa2: 'Costurar o macacão (vida máxima +20) e receber o café prometido.',
    o_chinelo_ouro: 'Segurar o cais com a gangue e avisar dos jipes do Major (fuga até a arena).',
    o_raimundo_fab: 'Derrubar o disjuntor das grades de laser enquanto o Edilson passa (parkour com portões).',
    o_bene: 'Dar o chá de folha de cacau (vida máxima +20) e receber os remédios da Doutora Lúcia.',
    o_prof_preso: 'Contar o Projeto Consciência. Fica livre quando o P-0 cai.',
    o_raimundo_fogo: 'Tirar os aprendizes do fogo enquanto o Edilson enfrenta o Augusto.'
  };
  for (const n of O.NPCS) if (MISSAO[n.id] && !n.missao) n.missao = MISSAO[n.id];

  /* ---------- bicos (missões secundárias). Cada item fica numa fase DEPOIS de quem pede. ---------- */
  const BICOS = [
    { id: 'o_carta_lia', nome: 'A carta da Dona Lia', quem: 'o_vo_lia', entrega: 'o_prof', xp: 150, vida: 5,
      dica: 'Entregue a carta da Dona Lia pro professor da Universidade do Cacau.',
      pedido: [f('o_vo_lia', 'Edilson, quando tu for pra capital, entrega essa carta pro teu professor. Não abre!'), f('o_edilson_moleque', 'Mãe, eu tenho dez anos. Faculdade é daqui a mil anos.', 'confused'), f('o_vo_lia', 'Então guarda bem guardada. Mãe sabe das coisas.', 'smug')],
      lembra: 'A carta é pro professor. Guarda e não abre, menino!',
      entregaFala: [f('o_prof', 'Uma carta... de 1974? "Professor, meu filho conserta o mundo com arame. Cuida dele por mim. Ass.: Lia."', 'shock'), f('o_prof', 'Pois diga à sua mãe que eu cuido. E que a bolsa é tua.', 'happy')] },
    { id: 'o_caderno', nome: 'O caderno do professor', quem: 'o_prof', xp: 300, vida: 10,
      dica: 'Três páginas do caderno do professor foram parar na Oficina, no Ferro-Velho e na Fábrica Dourado.',
      pedido: [f('o_prof', 'Arrancaram três páginas do meu caderno de cálculo. As contas de transferência de energia. Só um aluno meu sabia onde eu guardava.'), f('o_edilson_facul', 'O Augusto?', 'confused'), f('o_prof', 'Eu não acuso ninguém sem prova. Ache as páginas e a prova aparece sozinha.')],
      lembra: 'Três páginas, Edilson. Letra miúda, tinta azul.',
      itens: [{ cena: 90, x: 1900, tipo: 'doc', rotulo: 'PEGAR A PÁGINA' }, { cena: 92, x: 2900, tipo: 'doc', rotulo: 'PEGAR A PÁGINA' }, { cena: 96, x: 1500, tipo: 'doc', rotulo: 'PEGAR A PÁGINA' }],
      entrega: 'o_prof_preso',
      entregaFala: [f('o_prof', 'As três páginas... Olha aqui, no canto. "A.D." A letra dele. Eu sabia.', 'sad'), f('o_prof', 'Guarda isso. Um dia alguém vai precisar provar quem começou tudo.')] },
    { id: 'o_fusiveis', nome: 'Fusíveis da Coelba', quem: 'o_raimundo', entrega: 'o_raimundo_fab', xp: 250, vida: 10,
      dica: 'Três fusíveis queimados pelos robôs: em Itabuna, no Ferro-Velho e no caminho da festa.',
      pedido: [f('o_raimundo', 'Os robôs do teu sócio tão queimando fusível de poste pela cidade. Se o povo ficar no escuro, culpa o motor.'), f('o_raimundo', 'Acha os fusíveis queimados que eu troco. Três. Tu sabe o que é um fusível, né, engenheiro?', 'smug')],
      lembra: 'Três fusíveis, cabeludo. Itabuna, ferro-velho e onde mais tiver robô.',
      itens: [{ cena: 91, x: 2300, tipo: 'fusivel', rotulo: 'PEGAR O FUSÍVEL' }, { cena: 92, x: 1300, tipo: 'fusivel', rotulo: 'PEGAR O FUSÍVEL' }, { cena: 93, x: 600, tipo: 'fusivel', rotulo: 'PEGAR O FUSÍVEL' }],
      entregaFala: [f('o_raimundo', 'Três fusíveis, e os três com a marca "D.R." raspada por baixo. Teu sócio quer apagar a cidade pra dizer que a culpa é tua.', 'sad'), f('o_edilson', 'Então a demonstração não pode falhar. De jeito nenhum.', 'taunted')] },
    { id: 'o_cafe', nome: 'O café da Luciana', quem: 'o_rosa', entrega: 'o_rosa2', xp: 200, vida: 10,
      dica: 'Ache um pacote de café na festa da subestação e leve pra Luciana no hospital.',
      pedido: [f('o_rosa', 'Tu me deve um café, cabeludo de macacão. E não é café de garrafa térmica de oficina, não.', 'smug'), f('o_edilson', 'Café bom de verdade? Onde eu acho isso?', 'confused'), f('o_rosa', 'Na festa de Ilhéus vende o melhor café da Bahia. Te espero. Se demorar, eu cobro juros.', 'happy')],
      lembra: 'O café da festa de Ilhéus! Tô esperando, viu?',
      itens: [{ cena: 93, x: 1700, tipo: 'cafe', rotulo: 'COMPRAR O CAFÉ' }],
      entregaFala: [f('o_rosa', 'Tu lembrou. No meio de robô, fogo e apagão... tu lembrou do café.', 'shock'), f('o_rosa', 'Tá bom, Edilson. Depois dessa confusão toda, eu aceito sair contigo. Mas quem escolhe o lugar sou eu.', 'happy')] },
    { id: 'o_remedio', nome: 'Remédio pra fazenda', quem: 'o_lucia', entrega: 'o_bene', xp: 250, vida: 10,
      dica: 'Os robôs levaram as caixas de remédio. Ache as duas no Porto e na Fábrica e leve pro Seu Bené.',
      pedido: [f('o_lucia', 'O Seu Bené, lá da Fazenda Boa Esperança, tá com febre de tanto respirar o pó roxo. E os robôs levaram os remédios!'), f('o_lucia', 'Uma caixa foi pro porto, outra pra fábrica do teu sócio. Leva pra ele, por favor.')],
      lembra: 'Duas caixas de remédio: porto e fábrica. Pro Seu Bené!',
      itens: [{ cena: 95, x: 2100, tipo: 'remedio', rotulo: 'PEGAR O REMÉDIO' }, { cena: 96, x: 2700, tipo: 'remedio', rotulo: 'PEGAR O REMÉDIO' }],
      entregaFala: [f('o_bene', 'A doutora mandou? Deus abençoe aquela moça. E tu também, moço.', 'happy'), f('o_bene', 'Toma: uma muda do cacau do meu avô. Planta onde ninguém possa tomar.')] }
  ];

  /* ---------- itens novos em pixel (os outros vêm do Ilhéus) ---------- */
  const P = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
  function item(c, tipo, x, y, t) { const b = Math.round(Math.sin(t * 3 + x) * 2);
    if (tipo === 'fusivel') { P(c, x - 5, y - 22 + b, 10, 20, '#1a1a1e'); P(c, x - 4, y - 21 + b, 8, 18, '#d8d2c0'); P(c, x - 4, y - 21 + b, 8, 3, '#9aa2aa'); P(c, x - 4, y - 6 + b, 8, 3, '#9aa2aa'); P(c, x - 2, y - 16 + b, 4, 8, '#3a2a1a'); P(c, x - 1, y - 14 + b, 2, 2, '#ff6a2a'); P(c, x - 3, y - 20 + b, 1, 1, '#ffffff'); return; }
    if (tipo === 'cafe') { P(c, x - 9, y - 18 + b, 18, 18, '#1a0e06'); P(c, x - 8, y - 17 + b, 16, 16, '#8a3a1a'); P(c, x - 8, y - 17 + b, 16, 3, '#c85a2a'); P(c, x - 5, y - 12 + b, 10, 6, '#f2e8c8'); P(c, x - 3, y - 11 + b, 6, 4, '#4a2a12'); P(c, x - 2, y - 10 + b, 2, 2, '#7a4a22'); P(c, x - 8, y - 2 + b, 16, 1, '#5a2410'); return; }
    if (tipo === 'remedio') { P(c, x - 11, y - 14 + b, 22, 14, '#1a1c20'); P(c, x - 10, y - 13 + b, 20, 12, '#f6f6f2'); P(c, x - 10, y - 13 + b, 20, 2, '#ffffff'); P(c, x - 2, y - 11 + b, 4, 8, '#c8302a'); P(c, x - 4, y - 9 + b, 8, 4, '#c8302a'); P(c, x - 10, y - 3 + b, 20, 2, '#cdd6dc'); return; }
    window.IlheusExtras?.item?.(c, tipo, x, y, t);
  }
  const brilho = (c, x, y, cor, t, r) => window.IlheusExtras?.brilho?.(c, x, y, cor, t, r);

  /* ---------- os ataques de cada um (nome que aparece no jogo e o que faz) ---------- */
  const GOLPE = {
    tiros: 'TIROS: rajada de 3 a 5 projéteis seguidos na sua direção. Pule ou dê a volta.',
    investida: 'INVESTIDA: o chão pisca na direção dele e ele atravessa a arena correndo. Pule por cima.',
    salto: 'SALTO ESMAGADOR: marca um círculo onde você está e cai em cima. Saia do círculo.',
    tubo: 'MANGUEIRA DE ÓLEO: uma onda alta de óleo varre a arena de um lado ao outro. Pule no tempo certo.',
    bolhas: 'BOLHAS: leque de 3 a 5 bolhas de espuma em arco.',
    punho: 'PUNHO DO CÉU: uma sombra segue você e um punho de ferro cai. Treme a tela.',
    chuva: 'CHUVA DE PEÇAS: parafusos, peças ou faíscas caem em pontos marcados no chão.',
    terremoto: 'TERREMOTO: duas ondas de terra saem dos pés dele e pedras caem perto de você.',
    laser: 'LASER: uma linha acende no alto ou no chão e vira raio. No alto, fique no chão; embaixo, pule.',
    facho: 'FACHO DE LUZ: uma onda de luz varre a arena do lado em que você está.',
    canhao: 'CANHÃO DE RAIO: três lasers seguidos, baixo, alto e baixo. Pule, abaixe e pule.',
    poca: 'POÇA SEDATIVA: dois frascos em arco viram poça no chão. A poça machuca enquanto você pisa.',
    facas: 'BISTURIS: leque de bisturis voando.',
    rajada: 'RAJADA: cinco balas em leque, retas na sua direção.',
    artilharia: 'ARTILHARIA: sete granadas caem em fila, do Major até você.',
    capangas: 'REFORÇO: chama até dois capangas ou soldados pra arena.',
    misseis: 'MÍSSEIS: três a cinco mísseis caem onde você está e ao lado.',
    conteiner: 'CONTÊINER: três caixas pesadas caem; a primeira em cima de você.',
    esporos: 'ESPOROS: três círculos no chão viram nuvem roxa que machuca por 2 segundos.',
    drones: 'DRONES: solta dois drones-praga que perseguem você.',
    nuvem: 'NUVEM DE PRAGA: três nuvens roxas aparecem do seu lado e em cima de você.',
    teleporte: 'TELEPORTE: some na fumaça e aparece nas suas costas.',
    cartas: 'CARTÕES PERFURADOS: leque de sete cartões de computador cortantes.',
    gancho: 'GANCHO: lança um gancho que puxa você pra perto dele.'
  };
  const ATAQUES = {
    edilson: [
      { botao: 'CHAVE', nome: 'Chave inglesa', faz: 'No lugar do papel do Da Roça: arremessa a chave girando em linha reta, com a mesma mira automática, munição e recarga do papel do capítulo 1.' },
      { botao: 'PULO', nome: 'Pulo', faz: 'Cópia do pulo do capítulo 1. Sem voo de gás: o Edilson ainda não tem peido nem dash.' },
      { botao: 'PODER', nome: 'Invenções', faz: 'Cada chefe ou missão dá uma invenção nova no botão de poder. Troca no seletor de poderes.' }
    ],
    paulinha: [
      { botao: 'PAULINHA', nome: 'OHHHH PAULINHAAA!', faz: 'Cópia exata do OHHHH REEEEIS do capítulo 1 (corre, carrega, explode e atira por 8 s, recarga de 29 s), mas quem chega gritando é a Paulinha.' },
      { botao: 'PODER', nome: 'Chinelo da Rainha', faz: 'Depois da subestação: o chinelo dourado vai, acerta todo mundo na frente e volta.' }
    ],
    invencoes: Object.entries(O.PODERES).map(([id, p]) => ({ id, nome: p.nome, de: p.de, faz: p.dica, recarga: p.recarga })),
    inimigos: Object.entries(O.STATS).filter(([k]) => k !== 'capanga').map(([id, s]) => ({ id, arte: s.tipo, vida: s.hp, dano: s.dano,
      faz: { corpo: 'Anda até você e soca de perto.', tiro: 'Fica longe e atira ' + (s.proj || 'projétil') + '.', rapido: 'Corre muito rápido e morde a canela.', bomba: 'Voa por cima e solta bomba.', rajada: 'Para e solta rajada de bala.' }[s.ia] || s.ia })),
    chefes: Object.entries(O.CHEFES).filter(([, k]) => O.ROTA.some((r) => r.chefe && O.CHEFES[r.chefe] === k)).map(([id, k]) => ({ id, nome: k.nome, titulo: k.titulo, arte: k.arte, cena: O.ROTA.find((r) => r.chefe === id)?.cena, barras: k.barras.length, vida: k.barras,
      fases: k.golpes.map((l) => l.slice()), golpes: [...new Set(k.golpes.flat())].map((g) => GOLPE[g] || g) }))
  };

  window.OrigensMissoes = Object.freeze({ BICOS, MARCAS: [], CARTAS: [], item, brilho, marca: () => {}, carta: () => {}, MISSAO, GOLPE, ATAQUES, NOVOS });
})();
