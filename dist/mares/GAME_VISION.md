# Maré de Cacau • Visão do jogo

Este guia orienta toda atualização do RPG em `dist/mares`. Deve ser lido junto com [a pesquisa de referências](PESQUISA.md) e o [mural de colaboração](../../docs/COLABORACAO.md) antes de alterar o jogo. Os requisitos abaixo definem o que queremos alcançar. A implementação e os testes de cada entrega ficam registrados no mural. A numeração segue a seção fornecida pelo criador.

## 11. Animações avançadas, expressivas e cheias de personalidade

O objetivo é um mundo que pareça uma **animação tridimensional interativa**. A liberdade de viver a própria aventura inclui sentir prazer em ações simples como minerar uma pedra, cortar uma árvore e fabricar uma espada. A silhueta permanece cúbica. O movimento deve comunicar peso, esforço, intenção, personalidade e emoção, superando a rigidez de uma passada pendular simples.

### Direção de arte e referências

- **Minecraft Dungeons** orienta a fluidez, a leitura do combate com câmera elevada, o movimento de corpo inteiro e os efeitos de impacto.
- **Actions & Stuff** orienta a expressividade dos gestos, os pormenores da animação, os acessórios e o uso de objetos.
- **Fresh Animations** orienta o comportamento natural, as expressões, o olhar e a movimentação das criaturas.
- **Minecraft: Story Mode** orienta a atuação corporal, as expressões faciais e a linguagem cinematográfica.
- Estudar também pacotes de recursos e animações da comunidade de Minecraft com soluções criativas de postura, transição, locomoção e uso de ferramentas. Registrar as fontes e distinguir o que se observou em movimento do que se leu na documentação.

Criar personagens, criaturas, poses, texturas e efeitos originais do universo de Da Roça. Preservar as identidades da turma, a história, os diálogos centrais e os dois finais. Usar proporções cúbicas coerentes entre heróis e moradores, com roupas e acessórios que permitam reconhecer cada um de longe. Privilegiar diversão, cor e legibilidade.

A câmera elevada e afastada permite explorar o relevo. Árvores mais altas que os personagens conservam a copa inteira sempre que qualquer parte do jogador continuar visível. Somente a oclusão total autoriza um círculo local de transparência parcial. Conferir a leitura com vento, diferentes horas do dia, luz de tochas, chão texturizado, florestas, água e monstros à noite. Reservar espaço entre estruturas interativas. A interface usa botões quadrados ilustrados e a progressão de poder vem dos equipamentos da forja. Priorizar a superfície e a atuação. Nas cavernas, explorar luz de lava, água e minérios sem antecipar a reformulação completa das masmorras.

### 11.1. Animações completas de combate

Cada ataque tem **preparação, execução, impacto e recuperação**. Coordenar apoio dos pés, transferência de peso, quadril, tronco, braços, cabeça, olhar e arma. O contato visual da lâmina, a aplicação do dano, a reação do alvo e o som devem coincidir. A espada permanece presa à mão durante todo o arco.

- Retirar a espada da bainha, empunhar, assentar os pés e assumir postura de combate. Alternar entre uma e duas mãos conforme a arma e o esforço.
- Criar cortes horizontais, verticais e diagonais com silhuetas e trajetórias distintas, estocadas, sequências encadeadas e ataques carregados com tensão visível antes de soltar.
- Permitir bloqueio com espada ou escudo, contra-ataque, esquiva e rolamento. Distinguir aparar na hora certa, absorver um impacto e perder o equilíbrio após um golpe forte.
- Mostrar recuperação, retorno à guarda, exame da arma e o gesto de guardá-la na bainha.
- Armas pesadas exigem apoio mais largo, maior antecipação e desaceleração. As leves permitem resposta rápida. Testar os lados, diagonais, inversões de direção e séries interrompidas. Um golpe cancelado antes do contato não causa dano.

### 11.2. Animações de mineração

Posicionar os pés diante do veio, olhar o alvo, ajustar a empunhadura da picareta, erguer com braços e tronco, golpear a superfície e reagir à resistência. Variar a fase, a altura e o lado entre golpes. Materiais resistentes exigem mais esforço e provocam recuo mais perceptível. A picareta precisa alcançar a face real atingida.

Exibir rachaduras progressivas, fragmentos, poeira e partículas no ponto de contato. Distinguir madeira, pedra, ferro, cristal e outros minérios por timbre, recuo, resíduos, faíscas e resposta do material. A fratura final deve ser reconhecível mesmo com o áudio desligado. Interromper e retomar a extração deve respeitar o dano já aplicado.

### 11.3. Animações de ferraria e fabricação

O menu escolhe o trabalho. O personagem o executa no cenário. Para fabricar uma espada, encenar as dez etapas abaixo.

1. Colocar o metal na fornalha.
2. Acompanhar o aquecimento com o olhar e proteger o rosto do calor.
3. Retirar o metal incandescente com a tenaz.
4. Posicionar a peça sobre a bigorna.
5. Firmar a base e empunhar o martelo.
6. Martelar com peso, expressão de esforço, recuo e pausas entre batidas.
7. Mostrar a peça se alongando e adquirindo o perfil da lâmina.
8. Resfriar a lâmina na água, produzindo vapor e chiado.
9. Afiar a lâmina, com movimento e som de atrito.
10. Examinar o acabamento e reagir ao resultado.

Sincronizar faíscas, calor, luz dinâmica, fumaça, vapor e som metálico com a ferramenta e a posição real da peça. Mostrar satisfação, cansaço ou frustração conforme o resultado. Oferecer versões curtas nas repetições, conservando início, contato e conclusão legíveis. Evitar perder material ou duplicar o item ao pausar, salvar ou interromper o trabalho.

### 11.4. Animações para atividades cotidianas

Toda atividade importante deve ter poses próprias. Uma ferramenta deve permanecer na palma da mão, alcançar o ponto correto e mudar a postura conforme peso, formato e uso. Para objetos de duas mãos, manter os dois apoios durante a atividade. Variar a amplitude com a altura, distância e orientação do alvo.

| Atividade | Atuação, contato e reação esperados |
|---|---|
| Cortar uma árvore e serrar madeira | Rotação de tronco e golpe lateral de machado. Na serra, alternar empurrar e puxar, com serragem na linha do corte. |
| Construir | Medir o lugar com o olhar, erguer o bloco, assentá-lo e ajustar a peça. |
| Carregar caixas, sacos e cargas pesadas | Agachar, levantar com as pernas e compensar o peso ao caminhar e ao soltar. |
| Plantar, regar e colher | Abrir a cova, soltar a semente, virar o balde e recolher o alimento com o braço adequado. |
| Pescar | Preparar a vara, arremessar, reagir à mordida, tensionar e recolher a linha até o peixe. |
| Cozinhar, comer e beber | Misturar e servir, levar a comida à boca, mastigar, inclinar o recipiente e engolir. |
| Acender fogueiras | Abaixar, produzir a primeira chama e afastar as mãos quando o fogo crescer. |
| Abrir portas e baús | Alcançar maçaneta ou trinco e acompanhar o arco da porta ou da tampa. |
| Subir escadas | Alternar mãos e pés nos degraus e transferir o peso no topo. |
| Empurrar e puxar | Firmar os pés, inclinar o corpo e fazer o objeto responder à força aplicada. |
| Montar e desmontar animais | Apoiar, passar a perna, acomodar-se, acompanhar o animal e amortecer a descida. |
| Dormir, acordar e sentar | Usar a altura de camas, cadeiras e bancos. Mostrar respiração, espreguiçamento e apoio ao levantar. |
| Cumprimentar, entregar e receber | Estabelecer contato visual, acenar e sincronizar as mãos para passar o objeto. |
| Ler livros ou mapas | Abrir, sustentar, acompanhar a página com os olhos, mudar a página e guardar. |
| Examinar itens e usar equipamentos | Virar o objeto, observar detalhes, ajustar a pegada e demonstrar uma reação ao achado. |

### 11.5. Onomatopeias e efeitos visuais expressivos

Ancorar as palavras na posição do acontecimento no mundo 3D. Orientá-las para leitura pela câmera, animar surgimento, escala, deslocamento e desaparecimento. Usar cor, contorno e inclinação que combinem com o contexto. Evitar cobrir o alvo, o risco no chão, o herói ou os controles.

| Sinal | Contexto |
|---|---|
| **CLANG!** | Choque entre metais ou aparo |
| **TUM!** | Impacto pesado |
| **CRACK!** | Fratura de pedra ou madeira |
| **SWOOSH!** | Corte rápido da espada |
| **POW!** | Golpe de combate |
| **PLOFT!** | Queda engraçada |
| **SPLASH!** | Impacto na água |
| **ZZZ…** | Sono de personagens e criaturas |
| **ATCHIM!** | Espirro |
| **GRRR…** | Irritação de uma criatura |

Combinar com interrogações, exclamações, estrelas, gotas de suor e sinais de surpresa. Limitar simultaneidade e frequência por evento. Um momento dramático tem precedência sobre a piada visual.

### 11.6. Efeitos naturais e ambientais

- Corrida e aterrissagem levantam poeira em solo seco. Pés deixam impressões em superfícies adequadas. Ambientes frios tornam a respiração visível.
- Folhas respondem ao vento. Cabelos, capas, roupas e acessórios reagem com atraso, inércia e acomodação ao parar ou virar.
- Metais emitem faíscas. Mineração solta fragmentos. Madeira solta serragem. Fabricação produz fumaça, calor e vapor conforme a etapa.
- Água reage com ondulações e respingos. Distinguir a passada no raso, entrada na água, flutuação, braçada, mergulho e saída.
- Golpes deixam rastros curtos que acompanham a ponta da arma. Objetos atingidos reagem fisicamente. Reservar pequenos tremores de câmera para impactos importantes.
- Combinar efeitos visuais e sons específicos para cada ambiente. Limitar partículas, luzes e vozes simultâneas para manter fluidez e clareza em telas pequenas.

### 11.7. Humor visual e personalidade

Usar o contexto e a reação corporal para criar situações engraçadas mesmo sem diálogo. Explorar uma carga que quase desequilibra o herói, um aldeão assustado que deixa cair o que carrega, um escorregão seguido de recuperação, um espirro na poeira, um porco correndo desajeitado e um morto-vivo que tropeça durante a perseguição. Na forja, uma martelada errada pode provocar dor no dedo, vergonha e uma reação do observador. Os moradores devem reagir às atitudes do jogador.

Reservar tempo para antecipação, surpresa, breve pausa cômica e retomada. Usar exagero moderado e som pontual. Aplicar intervalos entre ocorrências e impedir repetições previsíveis. Proteger cenas dramáticas, revelações, decisões finais e ações críticas do jogador.

### 11.8. Princípios profissionais de animação

Combinar antecipação, aceleração e desaceleração naturais, continuidade após a ação, movimento secundário, exagero controlado, ritmo, peso, poses marcantes, expressão facial legível, deformação sutil e transições sem saltos. Preservar a silhueta cúbica. Diferenciar personagens pelo centro de gravidade, cadência, postura, direção do olhar, sobrancelhas e reação ao esforço.

Usar variações para a mesma atividade e modular a interpretação conforme emoção, cansaço, situação e personalidade. Conferir repouso, caminhada, corrida, parada, giro, água, transporte e combate em oito direções. Para animações por quadros, manter o mínimo de 15 poses por animação de ser vivo e 20 por direção de caminhada do protagonista. No modelo 3D contínuo, inspecionar pelo menos essas quantidades de amostras distintas por ciclo, sem confundir amostras com taxa de quadros do aparelho.

### 11.9. Regra obrigatória de qualidade para todas as atualizações

Ao conceber ou revisar qualquer mecânica, responder às nove perguntas abaixo e conferir a execução no jogo.

- [ ] Como o personagem executa fisicamente a ação e distribui o peso?
- [ ] Qual animação própria conduz da intenção à recuperação?
- [ ] Como os objetos reagem e como o contato é conferido?
- [ ] Quais efeitos visuais tornam a ação legível?
- [ ] Quais sons acompanham cada etapa e em que instante tocam?
- [ ] Quais expressões faciais comunicam intenção, esforço e resultado?
- [ ] Como o ambiente reage ao contato, à luz, ao vento e ao deslocamento?
- [ ] Existe oportunidade de humor ou personalidade adequada à cena?
- [ ] Como preservar a fluidez e o desempenho com vários atores e em tela pequena?

**Critério de conclusão.** O funcionamento técnico por si só não conclui a parte visual. Conferir o movimento em tempo real e quadro a quadro, incluindo ações interrompidas ou repetidas. Verificar câmera afastada e próxima, dia e noite, teclado e toque, visibilidade parcial e total, sincronismo e recuperação. Registrar a cena observada, o método de teste, as limitações e o que ainda exige revisão. Uma atividade sem validação visual permanece pendente. Testes com simulação de tempo, inspeção do código e capturas estáticas complementam a avaliação em movimento.


#### Aplicação permanente na revisão de cada atualização

Usar os itens 11.1 a 11.9 desde o planejamento até o teste jogável, inclusive ao revisar mecânicas antigas. Para cada ação alterada, registrar no mural uma sequência reproduzível com personagem, alvo, posição, comando, materiais e hora do jogo. Identificar as poses de antecipação, contato, reação e recuperação. Testar pelo menos duas repetições para observar variação, cansaço e pausas.

Na revisão visual, comparar a ação com luz do dia, contraluz e pouca luz. Conferir se a sombra acompanha o movimento, se a mão alcança o objeto no espaço e se o alvo continua legível com efeitos ativos. Para a forja, conferir também a peça na tenaz, os três contatos do martelo, a têmpera e o gesto de inspeção na sequência longa e na curta.

Distinguir no registro o que foi observado no jogo, o que passou em teste automatizado e o que ainda requer revisão. Uma prévia simplificada pode ajudar a acertar poses. Para aprovar iluminação, materiais, sombras ou interação com a interface, usar o jogo com os shaders ativos. A lista de ações desta seção descreve a direção permanente do projeto. Só marcar cada ação como concluída após a respectiva conferência.

## 12. Movimento, objetos e orientação no mundo

Esta seção complementa o item 11 e vale em todas as revisões. Preservar a história, os dois finais, a geração por semente e as proporções cúbicas clássicas com cabeça proporcional. Manter as referências de atuação de Minecraft: Story Mode, fluidez de Minecraft Dungeons e Minecraft Legends, expressividade de Actions & Stuff e Fresh Animations, trailers e demonstrações da comunidade. Os modelos, as poses, os ícones e os efeitos de Maré de Cacau têm autoria própria.

### Locomoção e controle

A sensação de correr, frear e fazer curvas já deve sustentar uma brincadeira sem inimigos. Ajustar marcha pela distância real dos pés, separar o olhar do tronco, transferir peso com a inclinação do chão e dobrar joelhos conforme a queda. Conferir braços, acessórios, esforço e assimetria entre os heróis. Rever a passagem entre repouso, caminhada, corrida, salto e retomada, inclusive ao inverter a direção.

Manter em camadas a locomoção, as mãos, o contato da arma e os gestos cosméticos. Aceitar um comando por antecipação, permitir esquiva antes do contato ou na recuperação e impedir dano repetido. Testar correr ou andar durante o saque, antes e depois de rolar, disparar o dash e atacar ao sair de ambos. Se o direcional estiver neutro, usar a orientação do herói. Nenhuma manobra atravessa uma barreira. Validar em diagonais e com baixa taxa de quadros.

- Rolar leva cerca de 0,35 a 0,50 s e cobre de dois a três blocos. Recolher membros, rodar sobre o eixo do corpo, soltar poeira e recuperar o apoio.
- O dash dura cerca de 0,15 a 0,30 s e cobre de três a cinco blocos com recarga de um a dois segundos. Incluir impulso, inclinação, linhas de velocidade, vento, reação discreta da câmera e expressão ocasional. Manter botões de toque e atalhos independentes e configuráveis.
- Articular a capa a partir dos ombros. O vento, a gravidade, o tronco e a velocidade modulam as ondas. Observar em marcha, arrancada, curva, salto, queda, aterrissagem, rolo, dash, ataque e parada. A ponta deve atrasar e repousar gradualmente. Rever penetração, vibração e silhueta de perfil e de costas.

### Pertences, equipamentos e interfaces

Manter uma coleção de pilhas por mundo, com nove espaços sempre acessíveis e mais 27 na mochila. Equipar ou retirar peças e mão secundária deve mudar o herói no mundo e no provador 3D. Mostrar ícones pixelados próprios, quantidades, desgaste, foco, atributos e espaços vazios. Permitir teclado, roda, toque e botões superiores do controle quando disponíveis. Testar cliques e arrasto, troca, empilhamento até 64 para materiais, divisão, limite, excedente, descarte, coleta próxima, uso, reparo e persistência. Impedir duplicação entre receitas, saque, descarte e salvamento. Proteger as ferramentas essenciais da campanha.

Cada item pede pegada e ação próprias. Observar o punho e a mão de apoio ao empunhar, mirar, bloquear, minerar, cortar, iluminar, comer, beber, construir e trabalhar na bancada. Conferir o som e o momento em que o recurso muda. A barra deve continuar legível na luta, com gestos de troca que preservem o controle. Validar também em tela estreita e com o controle direcional pressionado.

### Mapa, continuidade e entrega

A carta e o radar devem refletir o terreno percorrido, construções, pontos de interesse e objetivos. Permitir marcar rotas e comparar sementes sem sacrificar uma partida. As vilas e a sequência narrativa podem usar referências fixas. A diferença de relevo, costa, água, matas, recursos, segredos e galerias deve poder ser constatada em jogo. Registrar a semente usada. Preservar a geografia de arquivos anteriores.

Antes de entregar, repetir os quinze testes de movimentação, capa, inventário, salvamento e desempenho do pedido. Conferir a interface real e separar medições de simulação de taxa de quadros. Documentar o que foi visto em sequência, os dispositivos usados, amostras limitadas e o que falta medir em hardware real.

## 13. Diretriz definitiva · Mundo aberto, exploração, fabricação e progressão

A partir do gerador continental, o arquipélago delimitado deixa de ser o modelo de mundo. Continentes, oceanos e ilhas naturais podem se formar em qualquer direção. Preservar as partidas antigas com o gerador de origem. As seções 11 e 12 continuam valendo para todos os sistemas compatíveis, inclusive atuação, corte de câmera, controles, dash, rolo, capa, combate e personagens. A lista abaixo orienta o desenvolvimento progressivo. O mural e os testes distinguem entregas de objetivos futuros.

### 13.1. Território vivo

- Cada partida nova recebe uma semente. Versão, semente e coordenadas determinam os mesmos blocos independentemente da ordem de exploração. Carregar e liberar chunks progressivamente. Persistir edições, construções, encontros, descoberta de lugares, objetos e estado de cada estação separadamente da geração. Explorar até os limites técnicos da plataforma.
- Combinar altitude, temperatura, umidade, erosão, continentalidade, vegetação e campos subterrâneos. Trabalhar em escalas diferentes para gerar rios, desníveis, corredores naturais e transições suaves. Evitar fronteiras de chunk perceptíveis, repetição geométrica e sobreposição de estruturas.
- Biomas comuns incluem planícies, florestas temperadas e densas, savanas, desertos, pântanos, taigas, montanhas, neve, florestas tropicais, praias, oceanos e campos de flores. Os especiais incluem matas encantadas e corrompidas, terras vulcânicas, montanhas cristalinas, pântanos amaldiçoados, árvores gigantes, terras devastadas, vales de neblina, galerias luminosas e cavernas de cristais. Diferenciar cada região por relevo, vegetação, recurso exclusivo, fauna, risco, clima, arquitetura e mecânica.
- Gerar pequenas grutas, complexos ramificados, passagens inundadas, rios, lagos, ravinas profundas, abismos, túneis em alturas distintas, lava, minas abandonadas, vegetação, cristais, ruínas soterradas, segredos, santuários e entradas ocultas. Distribuir recompensas por risco e profundidade.

### 13.2. Destinos e história

- Combinar módulos autorais, terreno e variantes de planta, escala, conservação e conteúdo. Vilarejos, cidades, fazendas, acampamentos, postos, oficinas, estalagens, torres, fortalezas e assentamentos de diferentes povos devem ter moradores e funções concretas.
- Espalhar aldeias destruídas, casas vazias, castelos, torres partidas, templos, fortalezas esquecidas, minas, bibliotecas, prisões, cemitérios, naufrágios, acampamentos destruídos, pontes antigas, laboratórios e santuários. Incluir covis, saqueadores, templos com armadilhas, catacumbas, feiticeiros, cidades subterrâneas, fortalezas corrompidas, arenas e portais.
- Cada local deve oferecer história, inimigos, recompensa, documento, mistério ou pista. Conectar objetos, marcas, diários e depoimentos de sobreviventes às antigas civilizações e aos acontecimentos da festa de Itabuna. Deixar espaço para interpretação.
- Preservar Seu Edilson, Lucas, Jorge, Fred, Paulinha, os três heróis, o motor, as faíscas, Reeis e os dois finais. Sortear e persistir posições narrativas com separação e acesso garantidos. Conservar rotas de ida e volta, desbloqueios e um plano de recuperação quando faltar algum recurso.
- Orientar por rumores, viajantes, mapas vendidos ou achados, inscrições, manuscritos, estradas, símbolos, bússolas, enigmas, fragmentos e marcos naturais que correspondam ao terreno. Tornar a orientação direta opcional. Moradores viajam, exercem ofícios, negociam, pedem ajuda, procuram recursos, organizam expedições, fogem, acompanham o jogador e comentam descobertas e equipamentos. Manter atuação contextual em eventos espontâneos.
- Variar portais em ruínas, cavernas, fortalezas, templos, montanhas, florestas especiais, cidades subterrâneas e santuários. Alguns abertos, outros ativados por cristais, chaves, artefatos, runas, enigmas, guardiões, mecanismos, missões ou ritos fictícios. Sincronizar atuação, reação de testemunhas, pedras móveis, luz, partículas e som.
- Montar dungeons de catacumbas, fortalezas, templos elementais e vulcânicos, minas amaldiçoadas, matas corrompidas, castelos enterrados, cavernas de cristal, santuários de gelo e dimensões próprias. Misturar módulos artesanais, atalhos e salas procedurais com enigmas, armadilhas, criaturas, mecanismos, minichefes, chefes, baús, segredos e narrativa. Garantir rota válida e recompensas úteis, incluindo receitas e equipamentos exclusivos.

### 13.3. Mochila e objetos

Unificar inventário, barra e equipamento. Acrescentar acessórios, mão principal e secundária, armadura e capa. Usar metal, madeira e couro em molduras próprias, ícones pixelados e abertura breve com sons. Preservar visualização do personagem, comparação, transferência rápida, filtros, ordenação, empilhamento, divisão, descarte e expansão por aquisição ou costura. Conferir a ergonomia em telas estreitas.

Modelar em 3D armas, arco, ferramentas, armaduras, escudos, minérios, cristais, comida, poções, livros, chaves, artefatos, materiais e itens de missão. Inspecionar e girar o objeto selecionado. Manter coerência entre a forma na mão, na barra, no chão, nos expositores, nas estações e nas cenas. Usar miniaturas em cache para limitar custo e uma animação de flutuação e brilho proporcional à raridade.

### 13.4. Artesanato e descoberta

- Bancada física com grade 3 × 3, combinações originais manuais, experimentação, resultado 3D, preenchimento automático, produção em lote e livro compartilhado. Mostrar materiais disponíveis e faltantes, estação, propriedades e opção de acompanhar uma receita. Ensinar pelo contato com materiais, NPCs, mestres, comerciantes, livros, documentos, ruínas, missões, dungeons e tentativas do jogador.
- Separar trabalho básico, fornalha com combustível, entrada, calor, fumaça e saída, forja com bigorna, alquimia, encantamentos, carpintaria, culinária, costura e couro, e restauração de artefatos. Dar a cada estação um uso, modelo, interface e atuação. Garantir transação única de insumos e resultado, inclusive ao salvar e interromper.
- Mostrar a organização dos materiais, montagem de componentes, ferramentas ajustadas às mãos e exame da peça. Manter as dez fases da forja. Na alquimia mostrar mistura, agitação, líquidos e surpresa. Coordenar som, partículas, humor e expressões. Agilizar repetições.
- Diferenciar madeira, pedra, cobre, ferro, aço, ligas, cristais, rocha vulcânica, materiais encantados, fragmentos e recursos de dungeon. Armas leves e pesadas trocam velocidade por potência. Incorporar componentes como cabo, guarda, lâmina e fixação, além de efeitos, técnicas e habilidades especiais.

### 13.5. Integração e critérios de entrega

Fechar um percurso verificável entre conversa, pista, preparação, viagem, bioma, ravina ou ruína, recuperação do artefato, aprendizado, estação, equipamento, portal e dungeon. Uma descoberta deve abrir outra possibilidade. Cada semente deve oferecer outra jornada para a mesma história.

Repetir testes com múltiplas sementes. Medir diferenças geográficas, continuidade e descarregamento, cobertura de biomas, cavernas, ravinas, sobreposição, acessibilidade narrativa, portais, conectividade e conclusão de dungeons. Exercitar persistência, inventário cheio, consumo, cancelamento, receitas, combustível, duplicação, animações, locomoção, combate, cenas e exploração prolongada. Registrar resultados e limitações com a seção 11.9. Usar somente a branch de teste autorizada e recursos próprios ou licenciados. Preservar os sistemas compatíveis e fazer mudanças progressivas com commits verificáveis.

## 14. Diretriz permanente · O sandbox vem primeiro

Esta hierarquia substitui a ordem anterior de produção e o requisito de dobrar cotovelos ou joelhos. As responsabilidades de 11.9, os controles e as salvaguardas das seções 12 e 13 continuam válidos. As metas abaixo devem ser conferidas no jogo. Consultar o mural para distinguir o que está disponível na versão de testes.

### 14.1. Mundo e geografia

1. Gerar por semente versionada e coordenadas globais. Carregar, descartar e reconstruir chunks em todas as direções. Separar dados de geração dos registros persistentes de construção, cultivo, saques, baús e missões. Testar em ordens distintas e nos dois lados do zero. Reservar terreno estável para os objetivos da história.
2. Cruzar continentalidade, erosão, altitude, temperatura, umidade, drenagem e vegetação. Buscar silhuetas legíveis de montanhas, planícies largas, colinas, vales, penhascos, lagos, rios conectados, quedas d’água, grandes oceanos e ilhas naturais. Evitar crateras de ruído e cortes artificiais nas transições.
3. Priorizar planícies, carvalhos, bétulas, mata fechada e tropical, taiga, savana, deserto, pântano, montanha, neve, campos floridos, praia, oceano e rio. Associar a cada ambiente textura, cobertura do solo, recursos, fauna, clima, sons e estruturas. Manter os biomas míticos do projeto.
4. Variar largura, dunas e rochedos da praia. Incluir coqueiros, plantas, conchas, caranguejos, tartarugas, peixes, naufrágios, grutas e tesouros. Mostrar a transição da areia para o fundo submerso, com rochas, algas, animais, destroços, profundidade progressiva, transparência, espuma, movimento e som das ondas.
5. Formar túneis naturais de alturas distintas, ravinas profundas, salões, rios e lagos subterrâneos, trechos inundados, lava, formações minerais, estalactites, estalagmites, vegetação, cristais, minas e ruínas. Relacionar riqueza e raridade à profundidade, ao perigo e ao bioma. Testar cada passagem com a colisão real do jogador.

### 14.2. Arte e leitura

Desenhar texturas originais de 16 ou 32 pixels com variação por face e filtragem nítida. Incluir grama, terra, rochas, areia, cascalho, argila, veios, madeira, casca, anéis, folhas, tábuas, tijolo, vidro, água, lava, neve, gelo, musgo e alvenaria antiga. Variar tronco, porte, ramificação e copa dos carvalhos, bétulas, pinheiros, acácias, palmeiras, mangues, árvores tropicais, gigantes, mortas e míticas. Agrupar arbustos, gramíneas, flores, fungos, samambaias, cipós, plantas aquáticas, folhas e gravetos segundo o habitat.

Recortar a folhagem pixel a pixel também nas sombras. Manter volume cúbico, galhos internos, variações de luz, vento moderado e folhas caindo. Conferir a leitura do herói sem remover árvores. Revelação circular somente em oclusão total.

### 14.3. Seis partes principais

O esqueleto do protagonista tem cabeça de 8 × 8 × 8, tronco de 8 × 12 × 4 e quatro membros de 4 × 12 × 4. A cabeça sem adornos ocupa um quarto das 32 unidades de altura. Cada membro é um prisma contínuo com rotação no quadril ou ombro. Evitar juntas intermediárias e alongamento aparente. Rosto, equipamento, chapéu e capa têm atuação independente. Preservar corrida, transições, esquiva, rolamento rápido, impulso, nado, salto e combinação de comandos. Expressar esforço e intenção com tempo, olhar, ombros, tronco, inclinações, contato, partículas e som.

### 14.4. Interfaces e fabricação

Manter identidade de Itabuna com tipografia legível, molduras retangulares, relevo em pixels, texturas discretas, realce, foco e som. Aplicar aos menus de entrada, mundos, pausa, opções, trocas, mochila, baús, livro e estações. Projetar para toque e teclado, inclusive paisagem curta.

Usar nove atalhos, 27 casas iniciais, ampliação, armadura, capa, mão secundária, visualização do herói e inspeção giratória de itens. Preferir miniaturas renderizadas dos modelos em cache. Preservar durabilidade, separação, transferência, empilhamento, arrasto, descarte e descrições. Oferecer grade portátil 2 × 2, bancada 3 × 3 com seta, resultado, inventário e livro. Validar combinações próprias com e sem formato, reservas, cancelamento, falta de espaço, cliques repetidos e fabricação em lote.

Fornalhas devem exibir ingrediente, combustível, chama, progresso e saída, com fogo, luz e fumaça no mundo. Bigorna e forja devem mostrar equipamento, componentes, custo e resultado, com contato e faíscas. Baús devem animar tampa e persistir conteúdos. Alquimia, encantamento, carpintaria, cozinha, costura e restauro seguem a mesma linguagem, com ferramentas e ações específicas e versões rápidas em repetições.

### 14.5. Sobrevivência, coleta e construção

- Distribuir vacas, porcos, galinhas, ovelhas, coelhos, cavalos, burros, cabras, lobos, raposas, tartarugas, peixes, caranguejos, veados, patos e javalis por habitat. Diferenciar postura, pelagem, sons, alimentação, repouso, passos, susto, fuga, atração, interação social e criação. Oferecer leite, ovos e lã sem abate.
- Configurar probabilidades, condições e quantidades de carne, pescado, ovos, penas, pele, lã e outros recursos por espécie. Mostrar itens em três dimensões no chão, animar coleta e registrar uma única entrada na mochila. Equilibrar saciedade, vida, regeneração, alimentos crus e preparados, frutas, plantio, pesca e criação sem obrigar a comer o tempo todo.
- Desenvolver famílias originais de mortos-vivos, arqueiros, aranhas gigantes, criaturas explosivas, habitantes de grutas, saqueadores, guardiões, corrompidos e monstros aquáticos. Cada uma exige modelo, comportamento, golpes, reação, som e recompensa. Escolher surgimento por luz, hora, habitat e perigo.
- Usar seleção por face, contorno, tempo por material, ferramenta, desgaste, rachaduras, partículas, sons e itens físicos. Persistir alterações livres de terreno e construção, protegendo locais indispensáveis da história.

### 14.6. Exploração, dungeons e narrativa

Quando a base estiver sólida, ampliar as estruturas de 13.2, inclusive vilas, casas abandonadas, torres, fortalezas, castelos, templos, minas, acampamentos, naufrágios, santuários, catacumbas, bibliotecas, pontes e portais em ruínas. Conferir apoio no terreno e junções de chunks. Dar motivo para investigar cada uma. Depois, integrar chaves, cristais, mecanismos, pistas e artefatos aos portais. Combinar salas autorais em percursos com alternativas, enigmas, armadilhas, segredos, grupos de inimigos, mini-chefes, chefes, recompensas e progressão. Por fim, aprofundar a atuação cinematográfica e as escolhas sem perder personagens, trama ou finais.

### 14.7. Orçamento e validação em todas as fases

A ordem é mundo, arte, personagem, interfaces, sobrevivência, exploração, dungeons e narrativa. Em todas as etapas limitar separadamente desenho e simulação, descartar regiões distantes e usar neblina na borda configurável. Medir descarte por campo de visão, oclusão, níveis de detalhe, fusão de faces contíguas, remoção de faces ocultas, atlas, instâncias na GPU, geração assíncrona e custo dos atores. Não confundir renderização instanciada com fusão de faces ou um mapa de sombra com descarte por oclusão.

Estudar visualmente as edições Java e Bedrock, Caves & Cliffs, Dungeons, Legends, Story Mode, trailers, Actions & Stuff, Fresh Animations e pacotes de texturas quando acessíveis. Registrar fontes e limitações em PESQUISA.md. Criar recursos próprios ou licenciados. Testar sementes distintas, persistência, ações em movimento, compatibilidade e custo em sessões longas. Registrar os testes reais, pendências e commits apenas na branch de testes, preservando o restante do projeto.

## 15. Sobrevivência e descoberta natural · direção permanente

Esta seção acrescenta os requisitos de sobrevivência às seções 11 a 14. Prevalece sobre qualquer regra anterior de equipamento inicial, estrada entre objetivos, carta onisciente ou teleporte ao entrar em cavernas naturais. Respeitar o gerador e o progresso das partidas já abertas. Manter exclusivamente a branch de testes até autorização expressa. As metas abaixo precisam de validação jogável, com resultados e lacunas registrados por entrega.

### 15.1. Começar de mãos vazias

- Em novos mundos, nove atalhos e 27 espaços vazios, sem equipamento de combate, ferramenta, mantimento, dinheiro ou insumo. Conservar apenas vestuário e capa de identidade. Ganhar os demais objetos por coleta, trabalho, descoberta, trocas ou recompensas merecidas. Evitar distribuir um kit na primeira conversa.
- Permitir inícios diferentes. Buscar gravetos, seixos, sílex, folhas, frutas, fungos, sementes, fibras, conchas, ossos, galhos secos, lascas de cristal e carvão em habitats compatíveis. Dar a cada achado volume, gesto curto de coleta, contato e som. Exibir ajuda contextual e caderno de receitas sem uma sequência obrigatória.
- Para obter troncos à mão, alternar punhos, olhar, apoio, inclinação e torção do peito. Comunicar esforço e cansaço, com recuo, careta ou dor ocasional. Som, serragem, partículas e onomatopeia acompanham o contato. Mostrar rachaduras graduais e soltar itens físicos. Medir a diferença de tempo até cortar a mesma espécie com um machado.
- Conservar seis partes articuladas, proporção clássica, capa, expressão, corrida, nado, dash, rolamento, encadeamento de comandos e cinematografia. Aplicar a revisão 11.9 a cada ação, inclusive interromper, repetir, fabricar e empunhar. Usar as referências já estudadas de atuação, fisicalidade e humor com arte própria.

### 15.2. Materiais, ferramentas e fabricação

- Preservar cor e textura de troncos e tábuas por espécie, incluindo carvalho, bétula, pinheiro, acácia e palmeira. Processar troncos em tábuas e madeira descascada, tábuas em gravetos, componentes, objetos e blocos, madeira em carvão vegetal.
- Registrar em catálogo extensível terra, grama, pedra, pedregulho, areia, cascalho, argila, troncos, tábuas, folhas, vidro, tijolos, blocos de carvão, metal e decoração, escadas, lajes, cercas, portas, alçapões, muros, tochas, baús, bancadas e fornalhas. Unificar tipo, miniatura volumétrica, modelo inspecionável, pegada, forma no chão, propriedades e ação ao instalar. Dar função real às peças. Permitir casas, bases, escadas, torres, travessias, fazendas, móveis e abrigos subterrâneos. Contornar seleção e antever destino. Impedir interseção com o corpo, duplicação, perda ao desmontar ou apagar alterações ao descarregar regiões.
- Madeira e pedra iniciam famílias de picareta, machado, pá, espada e enxada. Cobre, ferro, bronze, aço, ligas especiais, cristais, raridades, encantamentos, artefatos míticos e materiais de dungeon ampliam possibilidades. Diferenciar desenho, gesto, resistência, vida útil, peso, velocidade, dano, eficiência e nível de extração.
- Mãos recolhem material frágil, terra e madeira. Picareta primitiva abre rocha comum. Pedra libera metais iniciais. Metais alcançam minerais resistentes. Ferramentas avançadas recuperam cristais e riquezas raras. Avisar sobre requisito antes de destruir material. Distribuir carvão, cobre, ferro, estanho, prata, ouro, cristais, gemas e materiais de bioma, raros ou antigos em veios condicionados pelo estrato, rocha e ambiente.
- Usar grade portátil 2 × 2, bancada 3 × 3, forja e bigorna com componentes. Na fornalha separar material, combustível, duração, chama, fumaça, luz e saída. Fundir minérios e lingotes, cozinhar, carbonizar madeira, fazer vidro, cerâmica e outros blocos. Persistir a carga por estação. Sincronizar ferramentas, faíscas e marteladas, oferecendo gestos curtos para repetições.

### 15.3. Mundo subterrâneo contínuo

Cavernas naturais integram as coordenadas do terreno. Descer a pé, atravessar ravinas, abrir passagens, buscar saídas distantes e construir dentro da rocha. Gerar volumes por ruído 3D e túneis conectados com seções, alturas e profundidades diversas. Distinguir esses ambientes das futuras masmorras de campanha.

| Região | Recursos visuais e possibilidades |
|---|---|
| Exuberante | Musgo, cipós, flores luminosas, lagos, arvoretas, animais passivos |
| Cristais | Geodos variados, reflexos coloridos e veios específicos |
| Calcita | Estalactites, estalagmites, gotejamento, abismos |
| Vulcânica | Basalto, lava, vapor, fumaça, fauna e minério resistente ao calor |
| Congelada | Gelo suspenso, água parcialmente congelada, cristais azuis e estalos |
| Inundada | Túneis submersos, vegetação, peixes, ruínas e recursos próprios |
| Cogumelos | Esporos, fungos gigantes, bioluminescência e fauna |
| Profunda e corrompida | Sombra, ruínas, criaturas perigosas, sons, artefatos e portais |

Cada região precisa de transição gradual, fauna, iluminação, sons, recursos e riscos próprios. Preservar a importância de preparar tochas, lanternas e provisões. Usar sombra física, cristais, lava, criaturas emissivas e partículas. Acompanhar a mudança de luz natural para artificial.

### 15.4. Visibilidade e privacidade da exploração

- Detectar obstáculos no trajeto da câmera. Usar colisão da câmera, ocultação seletiva de teto, recorte ou transparência gradual localizada, inclusive em túneis escavados, fortalezas, casas, castelos, minas, templos, masmorras e edifícios de vários andares. Restaurar ao sair. Preservar a superfície e as paredes fora do campo relevante. Manter a regra especial de oclusão total das árvores.
- Considerar conectividade e alcance de visão do personagem. Nunca exibir outras salas, passagens secretas, minério enterrado ou tesouro através de paredes. O recorte é exclusivamente visual. Preservar cobertura nas sombras, colisões, extração, IA, geografia e arquivos salvos.
- Remover rede obrigatória de estradas globais. Manter vias locais ou justificadas pela trama. Descobrir vilas, fortalezas, torres, templos, minas, ruínas, acampamentos, naufrágios, portais e cavernas por pistas aproximadas, relevo e exploração. Variar posição, raridade e contexto por semente, com acesso garantido à trama principal.
- O radar começa quase vazio. Revelar só por deslocamento, independentemente de carregar um chunk ou alterar o alcance. Guardar compactamente por região e camada. A carta completa por tecla e toque mostra apenas terreno conhecido, rios, biomas, montanhas, vilas, portais e estruturas descobertas. Permitir rotas, nomes personalizados, marcação de base e alternância entre superfície e profundidades visitadas. Registrar túneis, salas, acessos e ravinas conhecidos sem revelar inimigos, baús, segredos ou minérios.

### 15.5. Desempenho e aceite

Manter descarte por frustum e oclusão, níveis de detalhe, fusão de faces contíguas, eliminação de faces invisíveis, atlas, instâncias e gerenciamento dos chunks como requisitos de desempenho. Separar simulação e desenho. Limitar alcance e memória. Atualizar recorte por regiões e malhas agrupadas. Mapas usam dados leves sem segunda cena 3D.

Reproduzir o percurso livre desde mãos vazias, graveto, socos, madeira, bancada, ferramentas de madeira e pedra, forno, carvão, tocha, entrada e saída da gruta, metais, construção e desmontagem de abrigo, exploração, raridades e portais. Verificar em sementes distintas os veios, biomas subterrâneos, colisão com recorte, segredo atrás de paredes, ausência de estradas globais, descoberta gradual na carta e radar, camadas, persistência, tempo, carga e descarregamento. Verificar regressões de combate, campanha e salvamentos antigos. Registrar separadamente observação visual, testes automáticos e lacunas. Consolidar sobrevivência antes de expandir chefes, dungeons, história e cenas interativas.

## 16. Cordilheiras, fauna, coleta e escalada

Diretrizes permanentes de projeto. O registro de execução deve distinguir o que está jogável, o que passou por ensaio controlado e o que ainda é objetivo.

### 16.1. Deixar que a topografia proponha o desafio

Sobrepor continentalidade, cristas dobradas, falhas, altitude, erosão, temperatura e umidade em coordenadas mundiais contínuas. Contrastar longas planícies abertas com colinas, contrafortes florestados, paredões rochosos, ravinas, cavernas, picos nevados e travessias de vários minutos. Rios, lagos, cachoeiras e praias devem acompanhar as bacias. Variar os trajetos por semente, garantir acesso à história e respeitar as versões antigas. Conservar rotas alternativas, saliências, recursos e locais onde construir ou minerar faça diferença. Evitar escadarias sistemáticas.

### 16.2. Movimento vertical

- Um comando interpreta direção, velocidade, apoio e espaço livre. Usar como ponto de partida 15% da estatura para passo automático suave, 50% para salto balístico e 100% para subida com as mãos. Acima do alcance, procurar outra rota, alterar o terreno, construir apoios ou usar escada, corda, cipó ou equipamento conquistado. Repetir o comando contra uma parede lisa não pode dar altura ilimitada.
- Testar volume do corpo, teto, quinas, trajetória e destino ao iniciar e durante o movimento. Manter corrida, dash e rolamento independentes. Animar impulso, contato das mãos, transferência de peso, tronco inclinado, pernas sobre a borda e recuperação nos seis segmentos. Distinguir corrida, salto, queda, aterrissagem conforme altura e tentativa frustrada. Usar capa, expressão, som e poeira com parcimônia.

### 16.3. Animais e itens no chão

- Priorizar vacas, ovelhas, porcos, galinhas, coelhos e cavalos em grupos compatíveis com o bioma. Variar pelagem e silhueta. Animar olhos, cabeça, cauda, orelhas, alimentação, repouso, caminhada, fuga e reação a ameaças e golpes. Diferenciar sons e interações entre indivíduos.
- Registrar probabilidades, quantidades e condições por fonte. Preservar carne específica e couro quando cabível, lã das ovelhas, penas das aves, ossos e flechas de arqueiros, troncos por espécie, terra, pedregulho e minério bruto. Respeitar colheitas renováveis e não violentas.
- Mostrar recursos de combate, exploração e mineração como miniaturas reconhecíveis após o contato. Aplicar impulso, gravidade, colisão, quique, sombra, rotação, flutuação e sinal discreto de raridade. Agrupar só pilhas compatíveis, manter estado e durabilidade. Atrair a cerca de 1–1,5 bloco com som e gesto. Remover apenas a quantidade confirmada na mochila. Preservar excedentes e objetos de missão mesmo fora do alcance de simulação.
- Limitar física, desenho, instâncias e memória por região. Conferir muitos animais, centenas de unidades no chão, coleta parcial, mochila lotada, recarga de setores e salvamento durante a coleta.

### 16.4. Ferramenta, material e contato

Registrar por bloco a categoria, resistência, tempo, uso das mãos, ferramenta ideal, nível mínimo de coleta, resultado, som e fragmentos. Por ferramenta, separar classe, material, peso, nível, força, eficiência, velocidade, durabilidade e atributos de combate. Madeira, pedra, cobre, ferro, bronze, aço, ouro, diamante, cristais, ligas e materiais de masmorra devem ter compromissos distintos.

Picaretas extraem rocha, metais e cristais. Machados cortam madeira e suas construções. Pás escavam solos, areia e neve. Enxadas preparam terra e vegetação. Espadas cortam plantas frágeis e teias. Tesouras colhem folhas, cipós e lã. Martelos trabalham ferraria, componentes e construção. Tratar cada gesto pela seção 11. Punhos contra pedra exigem mais esforço que contra madeira. Sincronizar resistência, rachaduras, desgaste e queda do item com o contato.

Terra, tronco e areia admitem mãos. Usar madeira como referência para pedra e carvão, pedra para cobre e ferro, ferro para ouro e diamante e diamante para rocha excepcional. Uma tentativa inadequada pode destruir lentamente o alvo com desgaste e sem render recurso. Cobrir explicitamente mãos e machado de diamante em pedra, picareta de madeira em diamante e os respectivos controles com a picareta adequada.

## 17. Mundo vivo e evolução criativa

A jornada deve sustentar horas de vida própria desde as mãos vazias até casa, lavoura, companheiros, equipamentos, descobertas e histórias pessoais. Conservar o elenco, a mitologia, as escolhas e os finais. A equipe pode rever ritmo, controles, arte e equilíbrio por iniciativa própria. Apresentar antes mudanças fundamentais na estrutura, história, identidade do protagonista ou direção artística.

### 17.1. Ritmo do mundo

- Integrar amanhecer com névoa, sombras solares graduais, poente quente, lua em fases, estrelas e céu noturno às rotinas de fauna, NPCs e criaturas exclusivas da escuridão. Modular garoa, chuva intensa, trovoadas, nevascas, ventos e areia pelo bioma. Transições graduais, superfícies úmidas, pingos, abrigo dos animais, árvores e capa sob vento, arco-íris e estrelas cadentes ocasionais.
- Dar necessidades e hábitos às espécies. Vacas pastam, ovelhas seguem o grupo, porcos fuçam e brincam na lama, galinhas bicam e se assustam, patos nadam, peixes formam cardumes, lobos caçam, raposas farejam e pássaros pousam. Integrar água, repouso e filhotes. Tratar confiança, nomes, comandos, defesa, companhia, montaria e carga como vínculos persistentes de lobos, gatos, cavalos, burros e espécies locais.
- Espaçar encontros como migrações, viajantes e comerciantes, expedições, resgates, ataques a acampamentos, meteoros e visitas lunares. Selecionar por contexto e reservar silêncio entre eles.

### 17.2. Curiosidade e memória

Variar arcos naturais, vales escondidos, ilhas fluviais ou tropicais, florestas gigantes, cascatas de montanha, crateras alagadas, falésias, ravinas florestais, cavernas imensas, oásis e rochedos. Misturar indícios menores, como carroças, fogueiras frias, mochilas, túmulos, altares, árvores marcadas, poços, cabanas, estátuas partidas, fósseis, armas, esconderijos e ruínas. Alguns devem apenas sugerir o passado.

Criar arqueologia com pincel, solos suspeitos, moedas, cacos, inscrições, documentos e restauração de artefatos. Mapas físicos vindos de naufrágios, ruínas, baús e pousos devem apontar por pistas a ocorrências reais da semente. Conservar o sigilo da carta. Diário com notas pessoais, bestiário gradual, paisagens, adversários, minérios, receitas, lugares, personagens, relíquias e missões conforme descobertos.

### 17.3. Subsistência e viagem

- Enxada, plantio, rega, luz, clima, crescimento e colheita devem conectar trigo, cenoura, batata, milho, tomate, abóbora, melancia, mandioca, cana, cacau, ervas e culturas subterrâneas. Valorizar o cacau na cozinha e no comércio. Cercados, atração por alimento, reprodução, filhotes, ovos, ordenha e tosquia renováveis sem punir ausência do jogador.
- Variar pesca por rio, lago, praia e oceano, com vara, isca, lançamento, reação, recolhimento e achados raros. Dar propósito a pães, sopas, ensopados, assados, espetos, bolos, tortas, sucos, chocolate e bebidas com animações e efeitos temporários equilibrados.
- Permitir acampamentos construídos com barraca, luz, saco de dormir, baús portáteis, utensílios, fogueira, fumaça e lugar para companheiros. Dormir e avançar até a manhã com segurança. Validar retorno em cama ou pouso, ter resgate alternativo, proteger itens essenciais, oferecer marcador temporário da morte e escolha sobre manter a mochila conforme dificuldade.
- Aplicar gravidade seletiva a areia, cascalho, neve solta e entulho com aviso audiovisual. Água e lava devem interagir. Correntes, nado, mergulho, ar, flutuação, bolhas, capa e acústica submersa. Escadas fabricáveis, cordas, alçapões, plataformas, pontes suspensas e equipamento vertical avançado conquistado. Barcos com remo, carga, passageiros e riscos de tempestade, navegação manual, ruínas submersas, naufrágios e fauna aquática.

### 17.4. Construir e organizar

Permitir orientar e prever em transparência escadas, lajes, cercas, portões, janelas, portas, telhados, vigas, pilares, correntes, lanternas, placas, bandeiras, estantes, mesas, cadeiras, camas, vasos, barris, baús e expositores. Evoluir alavancas, botões, pressão, portas, interruptores e armadilhas para uma lógica própria de sinais em casa e em enigmas.

Organizar recipientes pequenos e grandes por nome, pesquisa, categoria, transferência rápida, ordenação, novidades e comparação. Preservar ícones coerentes, grade manual 3 × 3, arraste para distribuir, livro de receitas, quantidade, preenchimento, faltantes, objetivo fixado, comparação do resultado e cancelamento seguro.

### 17.5. Risco, recompensa e narrativa

- Distinguir espada equilibrada, machado de recuperação lenta, adaga curta, lança direcional, martelo pesado, arco tensionado, besta com recarga e escudo direcional. Integrar saltos, movimento, leves, pesados, carga, combos, bloqueio, esquiva, interrupções, empurrão e recuperação. Dosar pausa, sons materiais, onomatopeias, expressão, partículas direcionais e câmera. Variar flanco, alerta de grupo, recuo, alcance, defesa, cobertura, fuga e proteção territorial. Antecipar ameaças de forma legível.
- Depois de consolidar a sobrevivência, combinar entradas físicas, chaves, cristais, acontecimentos, artefatos e enigmas com salas artesanais conectadas. Garantir solução mesmo com pontes frágeis, inundações, luzes, segredos, armadilhas, salas mutáveis, bibliotecas, prisões, adormecidos, resgates e rotas alternativas. Chefes com história, apresentação, silhueta, música, fases, sinais e fraquezas próprias. Botas, capas, amuletos, cristais e armas conquistados devem abrir escolhas e caminhos.
- Nas vilas, alternar lavoura, ferraria, pesca, comércio, guarda, carpintaria, expedição, cura, estudo e viagem com conversas, reações e descanso. Reputação local proporcional influencia preços, confiança, falas, pedidos, ajuda e informação. Missões com famílias, dilemas, desaparecimentos, humor, mistérios e expedições em lugares da semente. Preservar cenas com silêncio, tempo de resposta quando adequado, interrupção, gestos, olhares, câmera e memória das decisões.

### 17.6. Imersão e qualidade técnica

- Usar folhas, grama reativa, insetos, vaga-lumes, borboletas, pólen, poeira, gotas, espuma, pegadas em neve ou areia, chaminés, cristais e cinzas como sinais discretos. Buscar oclusão ambiente, suavidade entre blocos, sombra de contato, emissivos coloridos, reflexo simplificado, neblina e luz pela copa sem perder legibilidade do subsolo.
- Ambiência e passos por material, água, vento, fauna, ecos, ruínas e música contextual com pausas. Alternar repouso com olhares, ajuste da capa, inspeção, espreguiçar, tirar poeira, sentir frio ou chuva, reagir a bichos, sentar e bocejar, respeitando seis partes.
- Somar aos critérios de 15.5 geração assíncrona, reutilização de objetos, instâncias na GPU, suspensão de simulação remota e descarte efetivo da geometria distante. Preservar por mundo semente, gerador, posição, inventário, equipamentos, obras, terreno, estações, animais, descobertas, mapa, decisões, masmorras e configurações. Gravar automaticamente, manter recuperação e jamais apagar mundos sem autorização.
- Oferecer qualidade, alcances de desenho e simulação, áudio separado, sensibilidade, atalhos, partículas, tremor, escala da interface, dificuldade, orientação, legendas e velocidade de diálogo. Separar ferramentas de teste da partida normal. Cobrir sementes, biomas, teleporte, fauna, estruturas, equipamento, masmorras, colisões, setores, saque, receitas, desempenho e restauração sem conceder itens na aventura.

### 17.7. Critério de entrega

Priorizar a base funcional, depois sobrevivência, imersão, exploração, RPG e narrativa. Testar e otimizar em todas as etapas. Estudar referências visuais quando disponíveis, inclusive o incentivo à descoberta de Terraria, a preparação de Valheim e a curiosidade ambiental de Breath of the Wild. Adaptar princípios com arte e áudio originais ou licenciados. Evitar controles vazios, estatísticas inventadas e conclusões sem prova. Repetir o percurso de 15.5 com alimento, montanha, abrigo, oficina, fornalha, estrutura abandonada, portal, equipamento e masmorra disponível. Registrar em cada entrega testes, correções, limites e prioridades, separando o percurso jogado da simulação controlada.

### 17.8. Famílias de animais e continuidade da fazenda

- A primeira criação começa com o que Da Roça encontra ou cultiva. Permitir a descoberta de cada dieta observando a reação do animal e consultando o caderno após o encontro. Preservar o início vazio e a liberdade de ignorar a criação.
- A oferta tem intenção, contato e recuperação. Revalidar distância, alimento e estado no contato. Cancelar antes desse instante preserva a porção. Exibir mastigação, resposta sonora e satisfação com moderação. Distinguir adultos de filhotes por escala, silhueta e detalhes de pelagem.
- Verificar o espaço entre os adultos, inclusive cercas, água e desníveis. Proteger o filhote de coleta e golpes. Vincular crescimento e recuperação ao relógio do mundo. Nenhum animal exige que o jogador fique perto para sobreviver.
- Manter identidade, nome, parentesco, confiança, última posição e escolha de acompanhar a cada recarga. Não duplicar o animal na origem nem movê-lo artificialmente por barreiras. A localização pelo caderno indica apenas animais já conhecidos e preserva a névoa da carta.
- Tratar cercas e porteiras como construções utilizáveis pelos dois lados. Conferir a ocupação ao construir e fechar. Testar passagem, interrupção, tela pequena, recarga distante e grupos densos antes de ampliar o número de animais ou as opções de transporte.

## 18. Revisão visual e exploração natural · diretriz permanente

Esta etapa de acabamento precede novas expansões de sobrevivência, combate, dungeons e narrativa. Preservar as seções anteriores, em especial 11.9, o corpo de seis partes, a capa dinâmica, expressões e ações encadeáveis, salto e escalada contextual, dash e rolamento, a chegada sem kit, mineração, construção, fabricação, quedas físicas e coleta próxima. Manter biomas e recorte subterrâneos, névoa de guerra por camada, navegação manual, guilda, personagens, história e finais. Continuar em `chatgpt/rpg-mares` dentro de `dist/mares`. Versionar alterações de geração. Nunca reposicionar as conquistas de uma partida antiga.

### 18.1. Geometria primeiro

Revisar as malhas em vista frontal, lateral, diagonal e na distância de jogo. Conferir escala, silhueta, orientação, vínculos, pivôs, sobreposições, folgas, faces, UV, iluminação, sombras e colisões. Refazer uma geometria inadequada desde o volume principal. Estudar modelagem por peças e pivôs do Blockbench. Criar arte própria ou usar somente material licenciado.

- Prioridade absoluta à vaca de corpo retangular, quatro apoios, cauda, focinho e chifres proporcionais, com pelagens claras, escuras, castanhas e malhadas.
- Distinguir lã em volumes cúbicos sobre rosto, corpo e pernas curtas da ovelha. Mostrar o animal tosquiado com silhueta própria.
- Porco de patas curtas, focinho projetado, cauda pequena, orelhas móveis, pele rosada e variação sutil.
- Cavalo de pescoço articulado, cabeça comprida, focinho, orelhas, crina, cauda e cascos. Variar pelagens e passadas entre caminhada, trote e corrida. Reservar espaço para sela e montaria futura.

### 18.2. Direção artística

Em seguida, padronizar escala de pixels, leitura dos olhos, iluminação e animação dos demais animais e monstros. Observar apoio das patas, respiração, piscar, orelhas e caudas em movimento. Distinguir pastar, mastigar, farejar, balançar a crina e inclinar a cabeça. Incluir descanso, curiosidade, susto, dano e respostas ao grupo e ao entorno. Evitar sincronismo mecânico.

Rever os blocos por família, preservando texturas que funcionam. Trabalhar em 16 ou 32 pixels com bordas nítidas, variações coerentes e contraste moderado. Comparar grama, terra, areia, argila, cascalho, rochas, pedregulho, minérios, troncos, tábuas, folhas, musgo, tijolos, vidro, gelo, neve, água, lava, mobiliário, estações, ruínas e fortalezas. Distinguir topo, base, lados e frente quando aplicável, incluindo anéis, casca, borda gramada, encaixes, fechadura e abertura da fornalha. Conferir iluminação ambiente, oclusão, contato, sombras da copa, neblina e luz colorida ao longo do dia, preservando meios-tons e leitura dos materiais.

Representar o progresso real de mineração em cerca de dez estágios, com fibras de madeira, fissuras finas de vidro, gelo cristalino, fraturas angulares da pedra, terra se soltando e marcas no metal. Ligar fragmentos à textura e ao ponto de contato. Preservar resistência, ferramenta mínima, categoria, dano, durabilidade e regras de obtenção.

### 18.3. A interação pertence ao objeto

Usar um comando contextual direto. Deixar botões funcionais para navegação, operações e escolhas com significado. Abrir cadernos, livros e diários em páginas ilustradas, anotáveis e numeradas, com papel envelhecido, manchas, animação e som de abertura e virada. Cartas usam uma folha com marcas de seu remetente e época. Mapas mostram símbolos e pistas sobre papel e respeitam as áreas desconhecidas. Ler placas e inscrições na cena ou ampliar o próprio suporte. Permitir girar um artefato ao examiná-lo.

Animar a tampa do baú e mostrar os dois inventários juntos. A bancada abre a grade 3 × 3 e a fornalha mostra insumo, combustível, resultado e tempo. Portas, interruptores e mecanismos respondem no cenário. Ativar portais fisicamente com os materiais exigidos. Dar às falas enquadramento, legendas, olhar, gestos, emoção, áudio disponível e escolhas narrativas dentro da cena. Conferir os dois rostos acima das legendas em telas pequenas.

### 18.4. Inventário e miniaturas

Usar um limite central por item em mochila, nove atalhos, baús, barris, comércio, coleta e estações. Até 64 unidades por pilha de bloco, uma para equipamentos com desgaste e limites específicos para outros itens. Completar pilhas existentes antes de abrir outra. De 60 mais 10 devem resultar 64 e 6. Excedente de coleta fica fisicamente no chão. Transferência parcial conserva o saldo na origem. Preservar desgaste e quantidade ao dividir, arrastar, trocar, guardar e recarregar.

Renderizar uma vez e guardar em cache miniaturas transparentes, ortográficas, diagonais, com topo e dois lados iluminados distintamente. Reaproveitar o atlas e a geometria real, inclusive em escadas, portas, cercas, estações, armas e ferramentas. Manter bordas pixeladas, seleção clara, espaços quadrados, quantidade inferior direita, barra de desgaste, descrição e transferência rápida por toque e mouse.

### 18.5. O mundo determina a jornada

A seed e a versão do gerador determinam as estruturas, independentemente da ordem de visita. Aplicar a vilas, cidades, fortes, ruínas, templos, acampamentos, portais, minas e locais de missão. Avaliar bioma, altitude, inclinação, espaço, água, raridade e compatibilidade. Evitar coordenadas fixas, deslocamentos em torno da chegada e teto curto de distância. Garantir presença e acesso físico a destinos essenciais. Derivar pistas das paisagens reais. Evitar vias globais, teletransporte obrigatório e revelação automática de locais desconhecidos. Variar organização interna, materiais, telhados, relevo, número e forma das casas, lavouras, profissões, residentes e ornamentos. Preservar papéis e relações da campanha.

### 18.6. Vegetação por paisagem

Criar clareiras e agrupamentos pela combinação de umidade, temperatura, densidade, relevo e vizinhança. Nos campos alternar gramas baixas e altas, flores silvestres, moitas e rasteiras. Em matas combinar samambaias de diferentes portes, cogumelos, arbustos, musgo, folhas caídas e galhos. Nos trópicos favorecer cipós, trepadeiras, bromélias, folhas largas, mudas, cacaueiros e palmeiras. Distinguir capins secos e acácias de savana, cactos e oásis, dunas com conchas e vegetação costeira, flores de altitude e musgos da serra. Pântanos comportam juncos, mangues e vitórias-régias. Nas cavernas trabalhar raízes, cipós, flores luminosas e fungos.

Rever carvalhos, bétulas, pinheiros, acácias, palmeiras, mangues, cacaueiros e árvores tropicais, gigantes e mortas. Variar altura, largura, tronco, galhos e copas. Usar recorte alfa, luz entre folhas, vento sutil e queda ocasional. Manter a copa intacta e o círculo apenas em ocultação total. Associar passagem a som, movimento e partículas. Integrar espécies adequadas à alimentação dos animais, coleta de fibras, sementes, frutos, gravetos, flores, fungos e ingredientes. Remover ou substituir a vegetação nas obras do jogador.

### 18.7. Revisão e evidências

Antes de editar, analisar imagens, demonstrações ou quadros reais disponíveis de Java, Bedrock, Actions & Stuff, Fresh Animations, Dungeons, Legends, trailers oficiais, Blockbench e pacotes detalhados. Registrar fonte e limites em PESQUISA.md. Conferir animais em movimento, fotografar antes e depois quando possível e testar os fluxos das seções 18.1 a 18.6. Comparar pelo menos dez sementes, repetir a geração, salvar e retomar, verificar acessibilidade e campanha. Em floresta densa conferir folhas recortadas, variação e custo real. Separar testes automáticos, inspeção visual e experiência interativa.

Preservar descarregamento por regiões, distâncias independentes de desenho e simulação, descarte por câmera, oclusão e faces, agrupamento de superfícies, atlas, instâncias, reaproveitamento de objetos, níveis de detalhe e cache de ícones. Evitar simular individualmente vegetação e animais distantes. Registrar o que ainda não foi medido e os limites de cada teste. Avançar para expansões somente após consolidar o acabamento.

### 18.8. Margens e pequenos animais

Ao revisar rios e lagos, conferir a altura do leito, a lâmina ondulante e o limite de colisão em conjunto. Comparar a mesma margem de manhã, com sol baixo e à noite. Assegurar que o jogador veja a água antes de começar a nadar. Verificar pés, peito e apoio na entrada, ao boiar e na saída. Coordenar mão, respingo, giro do corpo, pernada e inércia da capa. Conferir a esteira por escala e velocidade do nadador, da fauna e do casco sem excesso de espuma.

Em aves e pequenos mamíferos, testar a aproximação tranquila, fuga, repouso e alimentação. Conferir de perto e à distância do jogo. Silhuetas, focinhos, orelhas, patas e caudas devem comunicar espécie e ação. Conferir a variação entre adulto e filhote quando houver criação. O animal que nada precisa de um ponto de descanso alcançável e de um retorno seguro à margem. Repetir os testes junto a desníveis, cercas e obras do jogador.

## Diretriz permanente · mãos livres e mundo natural

Estas regras substituem qualquer instrução incompatível sobre modos de construção, teclas, abas, confirmações e botões de ação. Preservar a identidade, as receitas, os personagens, a campanha, os finais, os dados antigos e a seção 11. Usar mecânicas familiares com arte própria. A ordem abaixo é obrigatória antes de ampliar conteúdo, combate ou masmorras. Uma diretriz é um critério de aceitação, não uma declaração de entrega.

### 1 · Controles e mira

- Durante a partida manter a barra de nove espaços, seleção, quantidades, durabilidade e navegação indispensável. Retirar a coleção de botões de ação. WASD movimenta, Control corre, Shift agacha e protege a borda, Espaço salta ou escala, E abre e fecha a mochila, Q solta uma unidade e Ctrl + Q solta a pilha. Rodar a roda muda a mão imediatamente. Usar dois toques em Ctrl para dash e em Shift para rolar, preservando o fluxo da corrida, da capa e do salto. Evitar atalhos obrigatórios adicionais e conflitos com o navegador.
- Mouse orienta câmera, alvo e interação na perspectiva elevada. Usar raio, alcance, face e linha de visão. O único realce do terreno é um contorno discreto. Paredes continuam sólidas, mesmo durante recortes. Nunca acertar, atravessar ou colocar através delas ou dentro do protagonista. Liberar o cursor em qualquer interface e impedir que um clique atravesse o painel.
- Esquerdo golpeia com qualquer item, inclusive mãos vazias, comida, graveto e bloco. Segurar repete a mineração. Preparar o golpe, aplicar resistência, fraturas e fragmentos no contato. Respeitar família e nível da ferramenta independentemente do dano. Mãos contra pedra, machado contra minério ou picareta insuficiente não produzem recurso protegido. Manter drops físicos, aproximação e recuperação de durabilidade exata ao recolher.
- Direito opera diretamente portas, mecanismos, estações, recipientes, documentos, animais, pessoas e ferramentas, planta, come ou coloca a peça selecionada. Priorizar o objeto visado. Shift permite colocar em vez de abrir, se houver apoio válido. Só gastar no sucesso. Dispensar modo, confirmação ou menu de construção. Cada objeto conserva sua representação específica, com páginas de cadernos e livros, carta avulsa, mapa com névoa, gestos de diálogo e mecanismos físicos. Reservar escolhas para decisões reais.

### 2 · Mochila e transferências

- Ao abrir, apresentar 27 espaços de reserva, nove da barra, equipamento, capa, mão secundária, personagem vestido em 3D, grade 2 × 2 com saída e livro à esquerda. A cabeça acompanha o cursor nos dois eixos com limites naturais, o tronco segue menos, os olhos piscam, o corpo respira e a capa oscila. Manter os seis segmentos principais e a peça empunhada. Sem abas de ações comuns.
- Esquerdo pega, arrasta, troca, junta ou coloca. Direito separa metade e distribui unidades durante o arrasto. Shift transfere rapidamente. Q descarta sem restaurar desgaste. Máximo de 64 por pilha de blocos em qualquer recipiente, com peças duráveis individuais. Completar pilhas, ocupar espaços livres e preservar o excedente no chão. Garantir conservação ao salvar, fechar, trocar de mundo e retomar com a mochila cheia.

### 3 · Fabricação por encaixe

- Grade portátil 2 × 2 e bancada física 3 × 3 compartilham as fórmulas. Tela de estação com livro à esquerda, grade, seta, saída em ícone, inventário e barra abaixo. Eliminar prévia ampliada do resultado, listas de comandos e botões de confirmação. Usar ícones de categorias e receitas conhecidas, destacar disponibilidade, mostrar faltas discretamente e distribuir ingredientes disponíveis no formato real ao clicar. Permitir também encaixe manual com e sem formato.
- Conferir madeira por espécie, tábuas, gravetos, bancada, picaretas, machados, pás, enxadas, espadas, fornalhas, baús, portas, cercas, degraus, tochas, decoração, armaduras, equipamentos avançados e componentes próprios. Só consumir quando a saída puder ser retirada. Shift permite lotes. Repetir sem fechar nem exigir a conclusão de uma animação. Recuperar a mão e ingredientes ao sair. Grade e cursor têm um único dono a cada instante.
- Na fornalha separar insumo, combustível, chama, tempo e saída. Iniciar ao combinar pilhas válidas, suspender com saída bloqueada, preservar carga, conteúdo e tempo. Baús transferem diretamente. Aplicar a mesma linguagem às demais estações, com efeitos físicos breves e coerentes.

### 4 · Arte dos itens

Refinar silhueta, volume, material e acabamento em armas, ferramentas por nível, alimentos, carnes, matérias-primas, cristais, equipamentos, documentos, mapas e artefatos. Conferir ícone, mão e chão. Gerar blocos ortográficos com topo e duas laterais, luzes distintas, texturas do mundo nítidas, geometria real, transparência e cache. Preservar bordas pixeladas, números legíveis e contraste de seleção.

### 5 e 6 · Chegada e geração

- Cada mundo começa sem kit, provisões, armas, ferramentas ou estação, em natureza segura e variada, longe de vila, comerciante, acampamento e baú. Validar solo seco, altura livre, declive, possibilidade de coleta e ausência de perigos imediatos. Só roupa e capa de identidade. A seed define a chegada independentemente da distribuição dos cinco núcleos narrativos.
- Estruturas essenciais garantidas e alcançáveis, com locais, cavernas, fortalezas, portais e ruínas condicionados ao terreno. Mesma versão e seed reproduzem tudo independentemente da ordem dos setores. Sem teto curto de viagem, estrada global ou descoberta automática. Pistas e campanha leem o mundo gerado.
- Combinar continentalidade, altitude, erosão, temperatura, umidade, densidade, vegetação e veios. Procurar cordilheiras nevadas, vales, colinas, penhascos, planícies, arcos, ravinas, rios, cachoeiras, lagos, praias e oceanos. Agrupar capins, flores, arbustos, samambaias, cogumelos, cipós, cacaueiros, palmeiras, plantas aquáticas, musgo e folhagem recortada por clima, preservando clareiras e a geometria dos animais.

### 7 · Subsolo e câmera

Integrar volumes 3D, salões e túneis, travessias de montanha, bocas múltiplas, águas, desníveis, cristais, ruínas, estalactites e estalagmites. Distinguir ambientes exuberantes, cristalinos, fúngicos, congelados, vulcânicos, inundados, profundos e corrompidos com materiais, vegetação, criaturas, sons, luz e descobertas próprias. Adaptar enquadramento suavemente ao espaço, preservando mira, protagonista e ameaças. Dissolver só a obstrução entre a câmera e a área conectada imediatamente visível. Não revelar minério enterrado, câmaras secretas ou iluminação solar indevida. Restaurar cobertura ao sair. Preservar colisões, trechos construídos, casas, minas, templos, fortalezas e dungeons. Evitar refazer malhas ao mover a câmera.

### 8 · Verificação permanente

- Estudar controles e fabricação de Java e Bedrock, exemplos em movimento, arte e terreno de Caves & Cliffs. Identificar a origem e os limites de cada observação. Preservar descarte de faces, frustum e oclusão, níveis de detalhe, mesclagem, atlas, instâncias, reaproveitamento, setores assíncronos, descarga e limites distintos para desenho e simulação.
- Partir de uma seed nova sem conceder recursos. Cortar árvore com os punhos, recolher troncos, arrastar à grade, retirar tábuas, obter gravetos e bancada, fechar com E, colocar e reabrir com o direito. Fabricar picareta, machado e espada na mesma janela, minerar segurando o esquerdo, melhorar em pedra, erguer abrigo, encontrar animais e comida, montar e operar a fornalha. Explorar montanha, salão subterrâneo e estrutura naturalmente. Registrar onde o percurso parou.
- Separar os ensaios preparados. Cobrir lotes manuais e automáticos, pilha 64 e excedente, divisão, transferências, equipamentos, olhar, cliques isolados, golpes com objetos variados, posicionamento, colisões, persistência, dez seeds, distância das vilas, câmera, ausência de visão através de paredes e desempenho. Registrar evidências e limitações conforme 11.9.

### Relevo e travessias · critério permanente

- Versionar mudanças que deslocam terreno, rios, árvores ou assentamentos. Um número de semente já utilizado reabre o mundo salvo com seu gerador. Testar também uma partida inédita, sem inventário de teste.
- Variar largura, leito, vegetação das margens e inclinação dos vales em coordenadas mundiais. Comparar os dois lados das divisas de setores, inclusive em coordenadas negativas e após descarregar e reconstruir o terreno. Evitar leitos secos por troca brusca de bioma e platôs quadrados sob estruturas. Conferir paisagens na câmera de jogo.
- Verificar a entrada da mina com o corpo do protagonista em movimento. Usar profundidade relativa à encosta, conferir espaço para voltar saltando e preservar colisões durante a transição do recorte. Separar as provas de acesso local da exploração a pé até cada vila.

### Jazidas e armaduras · critério permanente

- A geologia deve ser legível na paisagem. As dobras das serras, a erosão, a profundidade e o tipo de salão orientam a ocorrência de veios. Afloramentos variam de porte, deixando rotas para chegar de lado. As câmaras de geodos se ligam à rede caminhável. O mapa permanece coberto até a descoberta. A mira só pode identificar uma face exposta ao alcance. Regerar setores em ordem diferente deve preservar relevo, depósitos e acessos. Manter a versão de geração de cada partida.
- Começar de mãos vazias. Usar pedra para extrair cobre e ferro, cobre para cobalto, ferro para ouro, diamante e marésio, ou picaretas superiores. Exigir categoria e nível, sincronizar o drop físico com o impacto e fundir minérios brutos em slots com combustível. Gemas lapidáveis como o diamante entram diretamente na receita. O marésio, de brilho verde e detalhes de ouro, pertence à mitologia do farol.
- Usar a bancada física 3 × 3 e o livro lateral para ferramentas, espadas e peças de proteção. Aceitar montagem manual e retirada pelo resultado. Em cada molde, usar um só material. O capacete usa uma fileira cheia e duas laterais abaixo. O peitoral deixa apenas a gola vazia. As calças têm cintura cheia e duas pernas. As botas usam duas colunas laterais de dois itens. Ao todo são 5 + 8 + 7 + 4 unidades. Não cobrar pela prévia nem fechar a bancada após a retirada.
- Permitir combinar capacete, peitoral, calças e botas de metais diferentes. Manter capa e mão secundária independentes, inclusive depois de abrir uma mochila expandida antiga. O colete da campanha ocupa o lugar do peitoral. Separar proteção, desgaste, reparo, mineração e dano ofensivo. Desgaste zerado retira a proteção até o reparo. Devolver a peça restaurada somente após consumir a peça usada e uma unidade do material correspondente.
- Dar silhueta própria aos ícones pequenos, com contorno, luz coerente, diferenças de material e cache. Preservar as miniaturas tridimensionais dos blocos. A mesma roupa deve aparecer no provador e em movimento, presa aos seis pivôs do protagonista. Verificar encaixe com a capa e a ferramenta, legibilidade em telas pequenas, integridade dos itens, salvamento e custo em jogo. Preservar o percurso antigo e testar em separado o ciclo novo em mundos de várias sementes.

### Da coleta à armadura · revisão contínua

- Manter jogável uma rota completa de sobrevivência no gerador atual. Testar sem presentear o protagonista, mudar sua posição ou substituir os depósitos da rota. Começar vazio, derrubar árvores, recolher drops, montar a bancada, evoluir da picareta de madeira à de pedra, extrair minério, fundir, fabricar e vestir as quatro peças. Conferir custos, defesa e reserva de combustível depois de reabrir o mundo. Distinguir esses percursos dos testes de bancada com insumos preparados.
- Todo afloramento do mesmo mineral deve ter a mesma linguagem de cor e dica de ferramenta, inclusive quando tiver origem em regras diferentes do gerador. A neve das serras deve mostrar rocha exposta e cobertura irregular. Preservar a forma física do cume e o limite de renderização ao ajustar a névoa de altitude.
- No livro, incluir na contagem os ingredientes que podem voltar da grade e do cursor. Mostrar estoque e custo por ingrediente. Na fornalha, separar tempo de processamento, energia disponível e produto pronto. Entrada, saída, chama e luz no mundo devem concordar. Uma prévia nunca pode ser retirada. Interromper o consumo ao bloquear a saída e retomar com a reserva existente quando houver espaço.

### Controles de madeira no toque

Manter base e manopla quadradas, setas legíveis, zona central de repouso e indicação da corrida na borda. O primeiro dedo mantém o controle até a soltura ou interrupção. Nos mundos com interação direta, agrupar ataque, mapa, lupa e pausa à direita no toque. Usar botões quadrados de madeira em pixel art, inclusive nos comandos de combate das partidas anteriores. Preservar espaço para a mira e os nove slots nas duas orientações. Testar em tela compacta, com dois dedos e após perda de foco.

### Barra, atalhos e gestos de campo

- O décimo quadrado da barra rápida é sempre o botão de madeira com o desenho da mochila. Mantê-lo junto à barra ao reposicioná-la. Preservar as nove pilhas de itens, a seleção atual ao abrir a mochila, o ciclo da roda e a quantidade de espaços salvos.
- Em telas de toque, usar um único botão de espada para os dois gestos. Um toque dá um golpe. Segurar mostra a picareta e o progresso da quebra do bloco à frente. Conservar o contato físico, o alcance, a categoria da ferramenta, a durabilidade e os drops. Encerrar a sequência ao destruir o alvo. Segurar diretamente no cenário continua permitindo mirar em um bloco específico.
- Com um bloco selecionado, tocar em uma face livre para construir. Priorizar a função do objeto ao tocar em uma estação ou personagem. Nenhum botão extra de construção ou confirmação. Cancelar gestos pendentes ao interromper o toque, perder foco ou abrir o menu.
- No menu de pausa, permitir reposicionar os comandos no próprio campo pausado com prévia, cancelamento, restauração e salvamento local por orientação. Preservar os perfis dos mundos antigos. No teclado, permitir trocar as teclas e as posições numeradas da barra, resolver conflitos por troca explícita e manter Esc para sair. Conferir com dois dedos, em telas pequenas e após recarregar a partida.
- Manter o pacote iOS de testes isolado da campanha oficial. Conferir nome, identificador, estrutura, ausência de assinatura e igualdade do jogo offline antes de entregar. Registrar separadamente qualquer teste em aparelho real.

### Manobras com dois polegares

- No toque dos mundos de interação direta, manter a espada e três comandos quadrados de madeira à direita. A seta acima da linha salta ou escala, as setas duplas acionam o dash na direção do movimento ou do olhar e a seta abaixo da linha alterna entre agachar e levantar. Mostrar a recarga e o estado agachado. Manter os três comandos reposicionáveis e acessíveis enquanto o outro dedo dirige o herói.
- Para correr com pouco deslocamento do polegar, aceitar dois toques rápidos no direcional. Permitir arrastar no segundo ou logo após dois toques no centro. O centro em repouso nunca desloca o personagem sozinho. Manter também a corrida pela borda. Ao agachar, andar com cuidado e proteger a borda mesmo no curso máximo. Não contar o uso simultâneo de uma manobra como primeiro toque de corrida.
- Testar a volta à caminhada, interrupção do toque, pausa, perda de foco, salto em corrida, escalada, dash, cautela à beira de uma queda, perfis de posição anteriores e controles clássicos. Preservar o teclado.

### Chapadas e materiais de construção

- Nas regiões quentes e secas, combinar depósitos de arenito, erosão, cortes de drenagem e morros isolados. Na serra, deixar a ardósia aflorar entre lajes, respeitando a cobertura de neve. Evitar manchas de rocha no meio de construções, nos canais ativos e nos passeios das vilas.
- A superfície minerável deve comunicar o material que o jogador recolhe. Distinguir cada pedra no chão, nas lascas, no inventário, nas mãos e na obra. Manter miniaturas em cache, escala da textura nas faces altas e sombras. Conferir a categoria da ferramenta, o desgaste e a queda física no contato final.
- Reutilizar as rochas em receitas de cantaria e em motivos próprios de Maré. Preservar a grade manual, a retirada pelo resultado e a contagem ao desmontar. Verificar com inventário, obras e pontos de extração salvos. Manter a versão do gerador anterior em mundos existentes.
- Conferir as duas bocas e a cobertura de galerias de encosta antes de abrir um túnel entre elas. Respeitar a diferença de cotas, manter uma passagem percorrível, fechar a face inferior do piso e testar em divisas de setores e coordenadas negativas.

### Horizonte, câmera livre e conforto em primeira pessoa

- Conservar a câmera elevada como vista inicial. Nos mundos com interação direta, permitir girar em volta do protagonista e alternar para a altura dos olhos sem perder a direção horizontal. Usar V remapeável, pressão longa na lupa ou a pausa. Preservar a aproximação curta, oferecer restauração do ângulo e indicar os gestos na ajuda.
- Em primeira pessoa, alinhar caminhada, analógico, mira, alcance e radar ao mesmo rumo, mantendo as descobertas manuais. Respeitar as faces e barreiras do terreno. Arrastar a vista não pode acionar golpes nem gastar itens. Soltar o mouse em interfaces e recuperar a mira no retorno. Conservar a atuação de corpo inteiro durante as conversas.
- Exibir a mão, a manga, o equipamento e o item escolhido sem tapar a mira em repouso. Dar peso ao gesto pelo punho, sem inclinar o horizonte nas passadas ou no rolamento. Ajustar a altura dos olhos ao agachar, nadar e embarcar. Interpolar o zoom e salvar sensibilidade, campo de visão vertical e balanço da mão por mundo, inclusive a opção de desligar o balanço.
- Dar vida ao horizonte com cores de alvorada e poente, nuvens pixeladas em planos distintos, Sol, estrelas e fases da Lua ligadas ao caderno. Manter o céu contínuo ao girar, acompanhar o tempo local e unir reflexos, sombras, água e neblina. Usar o alcance definido pelo jogador. Preservar a escuridão, o teto e a conectividade das galerias sem revelar áreas ocultas.
- Conferir a entrada na água pela margem, o retorno à vista elevada, o voo das nuvens, a visibilidade noturna, o cursor da mochila e a precisão da extração por toque e mouse. Medir o custo em aparelhos reais antes de aprovar a fluidez.

### Braçadas, costa e pesca nas duas perspectivas

- Coordenar as mãos em primeira pessoa com os ombros e a capa da vista externa. Preservar a mira estável, a regulagem de balanço e o espaço central livre. Reduzir gotas perto dos olhos. Ao parar, desacelerar a esteira e devolver as mãos ao repouso.
- Com interação direta, escolher na primeira pessoa um peixe à vista, ao alcance e sem barreira. Na elevada, preservar a escolha pela proximidade. Tornar o lançamento, o contato da boia e a recuperação legíveis. Só registrar o peixe e o intervalo de reaparecimento no contato válido. Usar o mesmo inventário, limite de pilha e queda física dos demais recursos.
- Respeitar o leito dos rios, a altura das ondas e o relevo costeiro. Agrupar a flora conforme o ambiente e conservar o movimento da fauna entre setores vizinhos. Reduzir o custo dos animais distantes e limitar os efeitos simultâneos. Verificar com mouse, toque, mochila cheia, lançamento interrompido e recarga de mundo.

### Corte e mineração vistos de perto

- Distinguir a caixa de seleção, que tolera pequenos desvios do cursor, da face da geometria atingida. Usar o ponto da superfície para orientar o golpe, as rachaduras, os resíduos e o som de contato. Preservar o dano acumulado, o alcance físico, os obstáculos e os requisitos da ferramenta. A câmera não decide o rendimento da extração.
- Na primeira pessoa, alternar os punhos livres no ritmo da atuação externa. Usar o gume do machado e a ponta da picareta como referência do contato projetado. Mostrar a recuperação sem inclinar a câmera nem deixar o fim da manga visível. Conferir também o chão, toras e blocos empilhados, com o alvo acima e abaixo do olhar.
- Testar os quatro lados do tronco e volumes menores, como os frutos. Verificar que não há dano antes da batida nem coleta duplicada. Ao processar uma pancada, consultar apenas a coluna escolhida. Liberar o índice de instâncias junto com o setor.

### Clareiras, encostas e margens

- Na geometria da superfície, medir a face exposta pelo piso natural de cada vizinho. Usar o leito debaixo da água e o terreno debaixo das obras. Manter uma pequena sobreposição sob os degraus sem duplicar paredes em bocas de gruta. Uma escavação na borda precisa atualizar também o outro setor, mesmo em coordenadas negativas.
- Conservar a escala dos pixels nas tiras finas de solo. Na vegetação pequena, distinguir lâminas estreitas das folhas recortadas das copas. Manter pé, caule, pétalas e miolo ligados durante o vento, a passagem do protagonista e a redução de detalhes a distância. Conferir o movimento também nas sombras.
- Medir o tamanho dos atributos efetivamente guardados pelos setores separadamente da memória total do jogo. Comparar enquadramentos iguais e observar o custo de caminhar, escavar e recarregar regiões antes de aprovar a fluidez.

### Contato com as árvores e leitura da mira

- Em cada pancada válida, ligar a resposta da árvore ao contato com a casca. O pé do tronco é o pivô. Os galhos, os frutos e a copa acompanham o balanço sem perder a forma. Manter o vento, a sombra e as colisões independentes do balanço. Não acumular inclinação após golpes repetidos. Respeitar a intensidade de partículas e o espaço livre em frente aos olhos.
- Usar a mesma regra de categoria e nível para explicar e conceder a coleta. Indicar apenas a superfície ao alcance da mira. Não antecipar o próximo estrato, revelar depósitos ocultos ou cobrir o destino manual e a receita fixada com uma dica inicial.
- Na vista elevada, separar a névoa do horizonte das copas em primeiro plano. Validar a oclusão na orientação atual antes de exibir o círculo. Descartar resultados de outra câmera, de outra região ou anteriores à edição do obstáculo. Verificar oclusão parcial, total e remoção durante um giro, incluindo as telas de toque.

### Sons do trabalho e reação da fauna

- Ligar a escuta da fauna ao golpe que efetivamente alcança o material. Distinguir uma batida leve, uma pancada de ferramenta e a ruptura. Considerar a posição do contato, o desnível e a distância de simulação. Evitar sustos disparados durante a preparação ou através de andares subterrâneos.
- Separar atenção, giro, impulso e volta à rotina. A cabeça e as orelhas podem antecipar o corpo. A reação de um grupo deve ter variação individual, apoio das patas e tempo para recuperar a postura. Preservar a alimentação, o vínculo, os filhotes e a distinção entre susto e dano. Evitar um coro a cada golpe.
- Em ambas as câmeras, conservar a sombra de quem está fora do quadro quando ela ainda pode alcançar a área visível. Reutilizar os limites conservadores do setor e incluir o movimento da folhagem. Comparar a mesma imagem com e sem descarte, mantendo a resolução da sombra constante. Ao mudar a resolução em telas menores, verificar novamente a nitidez e a estabilidade.

### Peso da passada e superfície

- Em animais próximos, acompanhar a altura sob cada casco e manter o pé plantado em coordenadas do mundo durante a transferência de peso. Diferenciar passo, trote, arrancada e repouso. Conferir o encontro entre a sola do modelo e o piso nas viradas, nas descidas e ao deitar. Conservar a leitura das silhuetas e as colisões de jogo.
- Usar a fase de pouso da pata para marca, poeira e som. Diferenciar a bota de Da Roça, os cascos dos equinos e os cascos fendidos. Respeitar água, altura real do apoio, rocha exposta e alterações do jogador. Limitar simultaneidade e distância. As marcas são transitórias.
- As faixas da areia e a cobertura de neve devem manter a escala dos pixels no chão e acompanhar as coordenadas do mundo. Na revisão, comparar contraluz, noite e sombra do protagonista. Evitar geometria e texturas adicionais por passo ou por setor.

### Passada de Da Roça na superfície

- Conferir a base da bota renderizada, com e sem grevas, no plano, nas diagonais e ao cruzar degraus baixos. Acompanhar o avanço do corpo com as pernas rígidas, preservando os seis membros principais e a física de locomoção. Verificar a coleta sem interromper a corrida.
- Usar o apoio de cada pé como referência comum para a pegada, a poeira, o som do piso e a reação discreta da capa. A vegetação próxima deve ceder na direção da passada e voltar ao vento junto com a própria sombra. Evitar buscas por todas as plantas ou reconstrução do setor.
- Rever as passadas em câmera elevada e a leitura do chão em primeira pessoa. Testar a parada e a passagem para ações com poses próprias. Registrar separadamente o que foi medido nas instâncias, o que foi visto em movimento e o que ainda requer teste em aparelho.

### Travessia da margem e contato com a água

- Separar a passagem por cima do rio do contato com a superfície. O corpo mantém a pose aérea enquanto os pés estão acima da água. Conferir que a esteira, o susto do cardume, as braçadas, o respingo e o som de entrada respeitam o instante da queda. Diferenciar a travessia a pé do salto.
- Na volta, deixar a última onda no líquido. Transferir o peso para a terra com recuperação breve, água no tecido da capa e marcas temporárias em solo compatível. A saída não deve exigir comando especial, interromper o controle ou criar itens.
- Conferir as duas câmeras na mesma margem. Em primeira pessoa, acomodar a altura com o tempo da simulação, preservar a direção da mira e manter os olhos acima das ondas. Repetir com efeitos reduzidos e conferir que a física e o trajeto permanecem iguais. Preservar o embarque e o reencontro com o veleiro.

### Cardumes e leitura da água

- Reservar as formações em grupo para água com espaço e profundidade. Manter a variação entre peixes solitários e pequenos grupos. A mesma semente e as mesmas obras devem permitir o reencontro com o banco, seja qual for o setor de chegada. Preservar os identificadores das capturas anteriores.
- Mostrar a intenção da curva na inclinação do corpo e no atraso da cauda. Variar a cadência conforme o esforço. A reação ao salto começa quando a onda chega. Nenhum estímulo deve atravessar uma margem ou uma coluna ocupada. O grupo deve voltar a se aproximar quando a água sossegar.
- Conferir a leitura do dorso de cima, das nadadeiras à altura dos olhos e da boia durante a fuga. A luz rasante preserva o reflexo. Na sombra, evitar criar um brilho que denuncie a posição dos peixes. Limitar os efeitos de superfície compartilhados e a frequência de simulação à distância.
- Verificar captura individual, interrupção antes do contato, mochila cheia, divisas, bloqueio do leito e retorno à partida. A pesca deve continuar manual. Comparar o custo da simulação local com o tempo total de quadro em hardware real.

### Merenda e contato com objetos pequenos

- Manter a identidade visual do que foi colhido, preparado ou comprado no chão, na barra e nas duas câmeras. Caju com castanha, cacau com gomos, bolo com recheio, pão com cortes, chocolate dividido e tigelas com os ingredientes visíveis ajudam a reconhecer a comida sem ler o nome.
- Orientar o olhar, a cabeça e o ombro antes de aproximar o alimento. Usar os seis volumes principais, com o objeto apoiado na palma. Diferenciar a inclinação da garrafa, a borda da tigela e a mordida. Respeitar a respiração, a corrida, a capa e os comandos de defesa.
- Nos mundos de controle direto, manter o item na pilha até o primeiro contato. Consumo, saciedade, recuperação e som devem ocorrer uma vez por porção. Antes do contato, uma interrupção preserva o item. Depois dele, interromper a recuperação não devolve nem desconta outra unidade. Conferir a última porção e a recarga de ambos os lados desse instante.
- Em primeira pessoa deixar a mira livre e conferir a mão com os controles de toque visíveis, principalmente no retrato estreito. Em terceira pessoa conferir a distância do alimento à boca em oito rumos. Avaliar o som e o gesto em movimento além das medições de geometria.
