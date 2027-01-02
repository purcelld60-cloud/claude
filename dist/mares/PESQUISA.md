# Maré de Cacau em blocos

**Caderno de pesquisa e revisão jogável · Da Roça Adventure**

A ideia central foi conservar o motivo da aventura e variar o percurso. Na festa de Itabuna, Seu Edilson alimenta o farol com o motor do carro. Reeis tenta segurar o tempo para que a turma continue junta. O jogador procura três faíscas, reúne os três heróis no farol e decide o destino da maré. A viagem deve permitir sair para pescar, construir um chalé ou atravessar uma floresta sem perder o fio dessa história.

## O que observar no vídeo de referência

Analisei quadros do arquivo enviado, com 2 min 12 s, incluindo amostras mais próximas na vila, na ponte e no combate. Os tempos abaixo são aproximados. Um trailer mostra decisões de composição e movimento. Ele não revela o algoritmo que produziu o terreno ou os controles de um jogo em tempo real.

| Trecho | Leitura visual | Aplicação e critério de revisão |
|---|---|---|
| 00:05–00:12 | Faixas de relva, fachada quente, estrada livre, personagens em diferentes planos. | Reservar o centro da vila. Separar a cor da trilha do verde da grama. A bancada deve poder ser encontrada na primeira tela. |
| 00:14–00:21 | Um animal baixa a cabeça e o personagem interrompe a passada para se inclinar. A ação tem um antes e um depois. | O gato acompanha o jogador, encolhe, salta, dispara e retorna. Sua reação depende de velocidade e proximidade. |
| 00:22–00:28 | A linha contínua da ponte atravessa um vazio. Há sombra na lateral dos barrancos e vegetação no topo. | Agrupar troncos, separar camadas de pedra e terra, deixar entradas de praia transitáveis. A construção de pontes usa módulos sobre água. O cânion cinematográfico fica como referência para uma futura travessia elevada. |
| 00:30–00:34 | Pontos quentes de luz conduzem o olhar em uma grande massa azul. | Caverna com luz fria, cristais e fogo quente. Na revisão, a luz do guardião foi reforçada para separar sua silhueta do fundo. |
| 01:28–01:40 | A arena tem um eixo fácil de ler. No ataque, o rastro destaca o sentido do movimento. | Altar central, aviso no chão antes do impacto, rastro curto durante o golpe. A câmera permanece estável para não prejudicar a esquiva. |
| 01:51 | Luz de fogo recorta o rosto e a roupa contra o ambiente frio. | Testar a mesma roupa de dia, na mina e com tocha na mão à noite. |

## Como organizar uma aventura procedural

### Minecraft Dungeons

A [apresentação do jogo](https://www.minecraft.net/en-us/about-dungeons) situa o combate cooperativo e a progressão por equipamento. Na [entrevista com Laura de Llorens e Christian Berg](https://www.minecraft.net/en-us/article/the-road-dungeons), o detalhe mais útil é a troca de perspectiva. Os designers montavam salas em primeira pessoa e voltavam à câmera elevada para conferir encaixes, orientação e visibilidade. A ordem de certos marcos dá ritmo e permite reconhecer o progresso mesmo quando os intervalos mudam. A [página de ambientes](https://www.minecraft.net/en-us/article/dungeons-diaries--environments) relaciona cenário e enredo.

A comunidade descreve [missões compostas de trechos, módulos, portas e objetos](https://minecraft.wiki/w/Dungeons:Mission). Isso permite tratar separadamente conectividade, decoração e quantidade de inimigos. Em Maré, cada mina ganha cinco salões, quatro ramais de recursos e três encontros intermediários. Primeiro são abertos os salões e corredores. Em seguida entram baús, veios e o altar. O teste de conectividade parte da entrada e tenta chegar a distância de interação de cada destino sem atravessar paredes ou minério. Mudanças futuras precisam preservar essa propriedade.

A [entrevista de David Nisshagen à Game Informer](https://gameinformer.com/preview/2019/05/17/mojang-unearths-a-bit-more-info) ajuda a distinguir o papel do equipamento e a proposta de um jogo de exploração de masmorras. Aqui os três heróis conservam identidade, trocam de posição sem perder inventário e recebem os mesmos reforços de equipamento. A construção e a coleta pertencem ao ciclo de vida das ilhas. O uso de sementes numeradas é uma escolha desta versão.

O [diário dos comerciantes e desafios](https://www.minecraft.net/en-us/article/dungeons-september-dev-blog) e a [descrição comunitária do acampamento](https://minecraft.wiki/w/Dungeons:Camp) mostram o valor de voltar à base depois de explorar. O [diário das caçadas ancestrais](https://www.minecraft.net/en-us/article/dungeons-dev-blog---adjusting-endgame) explica a relação entre adversário e recompensa específica. Na versão atual a guilda troca entregas por benefícios duradouros. As recompensas dos chefes ainda são muito parecidas. Uma boa próxima experiência seria um componente próprio de cada chefe, com uma receita correspondente visível antes da partida.

### Hytale e Factorio

A wiki de Hytale cobre [geração](https://hytalewiki.org/w/World_Generation), [zonas](https://hytalewiki.org/w/Zones) e [estruturas prontas](https://hytalewiki.org/w/Prefab). A própria página de geração sinaliza desatualização. Comparei com a [explicação da comunidade Hytale.game](https://hytale.game/en/hytale-infinite-worlds-random-generation/). O ponto aproveitável é reservar lugar para locais narrativos e usar regras regionais para o restante. Evitei depender de números ou promessas relacionados a uma versão específica de Hytale.

O [diário técnico de Factorio sobre funções de ruído](https://factorio.com/blog/post/fff-390) separa a decisão sobre cada célula em campos como altura, recursos e distribuição dos biomas. A distinção importa quando uma alteração visual elimina uma rota. No arquipélago, uma função estável de coordenadas e semente determina a variação local. Uma faixa de costa regula areia e profundidade. Campos suaves determinam altura e densidade da mata. Os candidatos a árvore competem com os vizinhos imediatos, mesmo na borda de setores. O caminho principal e a clareira do monumento têm prioridade.

A distância entre centros das ilhas passou de 48 para 76 blocos na revisão. O raio nominal da costa no eixo leste passou de 20,2 para 28,3. Isso deixa cerca de 19 blocos de canal antes das variações locais. A viagem comporta correções manuais e perseguição aos peixes. O arquipélago é finito. A ordem das cinco ilhas, as vilas, os moradores e a função de cada arco permanecem reconhecíveis em todas as sementes.

## Fazer a vila valer a viagem de volta

| Fonte | O que ela esclarece | Escolha em Maré |
|---|---|---|
| [LEGO Fortnite, guia da Epic](https://www.fortnite.com/news/welcome-to-lego-fortnite) | Construir e atribuir funções aos moradores cria motivos para retornar. | Quatro pedidos da guilda. Jorge reúne madeira, Lucas prepara bolo, Paulinha fornece ferro e Fred reúne cacau. Cada tarefa guarda até cinco unidades. |
| [LEGO Fortnite, modos de dificuldade](https://www.fortnite.com/news/lego-fortnite-v30-10-adds-cozy-mode-and-expert-mode) | O custo de falhar muda o público disposto a explorar. | Derrota leva à vila com a mochila intacta. Plantas de construção indicam se o lugar está livre. Desmontar devolve o material. |
| [Valheim](https://www.valheimgame.com/) | Explorar, preparar alimento e equipamento, construir um abrigo e atravessar o mar compõem uma expedição. | O chalé permite descansar. O peixe e o cacau viram comida. Navegar desbloqueia retorno rápido ao porto alcançado. |
| [Terraria, guia da comunidade](https://terraria.wiki.gg/wiki/Guide:Getting_started) | Madeira, ferramentas e bancada oferecem uma sequência inicial fácil de experimentar. | J escolhe a ferramenta por proximidade. Madeira e pedra permitem outra bancada. Ferro e cristal servem à progressão. |
| [Don't Starve e Shipwrecked](https://www.klei.com/games/dont-starve) | O ambiente muda as condições de sobrevivência em uma expedição. | A hora muda a iluminação e torna a tocha útil. Fome, naufrágio e morte permanente ficaram fora do primeiro teste. |

A guilda usa um relógio de simulação. Descansar adianta a hora e a produção até o limite da despensa. Não existe trabalho em segundo plano com o aplicativo fechado. Ainda vale comparar o valor da produção do ferreiro com a quantidade de minério obtida numa mina para que a automação não torne a exploração dispensável.

## Movimento, equipamentos e combate

Consultei a descrição e as galerias de [Fresh Animations](https://modrinth.com/resourcepack/fresh-animations) e da [extensão para o jogador](https://modrinth.com/resourcepack/fa-player-extension). O pacote principal trata de criaturas e a extensão detalha movimentos do jogador, cabeça, água, corrida e equipamentos. Observei as imagens de postura disponibilizadas nos projetos. O gato de Maré tem quatro patas, cauda articulada, orelhas móveis e olhos que reagem ao susto. Da Roça usa um conjunto próprio de peças tridimensionais. A inclinação da cabeça compensa parte da rotação do tronco. O balde mantém a alça orientada para cima enquanto a água oscila.

A [página comunitária de capas](https://minecraft.wiki/w/Dungeons:Cape) descreve o acessório. As fontes consultadas não dão uma equação de física da capa. A nossa usa seis segmentos encadeados com diferença de fase da gola até a barra. A corrida afasta a primeira dobra das pernas e a oscilação percorre o tecido. A câmera ortográfica, a intensidade do vento e a duração dos golpes também foram reguladas localmente.

Analisei as três demonstrações animadas de [Better Combat](https://modrinth.com/mod/better-combat) e a apresentação dos estilos e habilidades de [Epic Fight](https://modrinth.com/mod/epic-fight). O que dá peso ao golpe é separar o momento de preparar o braço do instante em que a lâmina alcança o alvo. Após cada impulso há tempo para recuperar a postura. Cada ataque de Maré trava a orientação inicial e testa a distância e o ângulo no momento do contato. A esquiva pode interromper a preparação.

| Golpe original | Duração | Alcance em blocos | Função |
|---|---:|---:|---|
| Corte | 0,50 s | 2,87 | Cobrir um arco largo |
| Estocada | 0,47 s | 3,48 | Alcançar pela frente |
| Golpe alto | 0,68 s | 3,08 | Fechar a sequência com mais dano |

O contato ocorre a 48% da duração e o estado registra se o dano já foi aplicado. Assim um quadro atrasado pode atravessar o instante de impacto sem perder nem repetir o golpe. A mesma regra vale para o machado e a picareta. A animação é calculada continuamente. A quantidade visível de quadros por segundo depende do aparelho.

## Como repetir a revisão

1. Abra a semente 1978 e fale com Seu Edilson. Corra perto do gato. Observe a reação dele e a capa no retorno à caminhada.
2. Entregue madeira na placa da guilda, use a bancada, monte uma coluna e desmonte um bloco por vez. Reabra a mesma semente para verificar o que ficou.
3. Siga a estrada para baixo e à direita. Nade, abra o veleiro com E, aproxime-se de um peixe e pressione J. Desembarque na Mata do Lápis.
4. Entre na mina. Procure as salas laterais antes do altar. Segure J por três ataques. Experimente esquivar durante a preparação e compare com um golpe completo.
5. Em outra semente, confira a posição de um monumento e o desenho dos corredores. As falas, as três faíscas, as runas e as duas decisões finais devem continuar disponíveis.

A pesquisa reuniu textos, documentação comunitária, imagens de projeto, demonstrações animadas e o vídeo fornecido. O domínio oficial de Hytale e as páginas do Fandom tentadas recusaram acesso. Os jogos e mods de referência não foram executados localmente. Os testes de interação e renderização foram feitos no próprio Maré de Cacau, em Chromium. A próxima revisão deve medir desempenho em aparelho físico, validar o arquivo baixado em Android e iPhone e diversificar as galerias, recompensas e encontros de cada ilha.

## Revisão da atuação e da câmera

A [seção 11 do GAME_VISION.md](GAME_VISION.md) rege todas as próximas revisões. Ela substitui o critério anterior de progressão por XP. Espada, ferramentas e colete se aprimoram na forja. As duas decisões da alavanca permanecem.

Voltei ao trecho da ponte de 00:22,9 a 00:23,9 do vídeo enviado para comparar a silhueta com o chão. Analisei sequências animadas públicas de [caminhada](https://minecraft.wiki/w/Walking), [corrida](https://minecraft.wiki/w/Sprinting) e [entrada na água](https://minecraft.wiki/w/Swimming). O pé precisa alternar apoio e retorno sem deslizar ao encontrar um obstáculo. A velocidade de deslocamento alimenta o ciclo e a rotação do pescoço antecipa a mudança de rumo.

A descrição de [Actions & Stuff pela Oreville](https://orevillestudios.com/) reúne partículas, texturas e animações. Consultei a documentação da [extensão de jogador do Fresh Animations](https://modrinth.com/resourcepack/fa-player-extension) sobre transições, caminhada, nado, repouso e manejo de itens. Estas referências foram consultadas como documentação. Não executei esses pacotes nem assisti a seus vídeos completos. A atuação de Minecraft Story Mode permanece uma referência de direção para a próxima análise. Nenhuma animação de terceiros foi importada.

### Revisão de movimento e leitura do cenário

Na revisão do vídeo enviado, a sequência de interação em torno do cubo luminoso (aprox. 41 a 53 s) chama atenção pela separação entre olhar, ombros e mãos. A rotação dos ombros responde à direção do corpo e o olhar pode chegar antes. O teste de inversão na cena 9 permite verificar o atraso da borda da capa. O momento de uma pose de trailer não mede a latência de um controle.

A inspiração para o impulso curto vem da leitura de combate de Minecraft Dungeons e do deslocamento de aventura de Minecraft Legends. As durações e as molas foram ajustadas no protótipo da turma de Itabuna. A câmera próxima do ensaio mostra o contraste entre a silhueta recolhida do rolamento e a cabeça ainda erguida no dash. A captura de 24 quadros por segundo usa passos controlados de simulação e serve para inspecionar a sequência. Ela não mede desempenho em um telefone.

## Continentes · estudo visual da base sandbox

- Extraí nove quadros espaçados do vídeo fornecido. Na abertura da vila e no vale, os telhados destacam-se da vegetação. Nas interações, o olhar antecede o movimento do tronco. Mantive áreas livres de chegada, troncos legíveis e a orientação da cabeça separada do corpo, eliminando a dobra visível dos membros.
- Examinei a [galeria e notas de Caves & Cliffs II para Java](https://www.minecraft.net/en-us/article/caves---cliffs--part-ii-out-today-java). Comparei a pradaria com vila, o corte de rocha, as encostas nevadas, as coníferas, a gruta verde, a mina escura e o gráfico de minérios. Apliquei regiões largas, relevo em patamares, faixas de cobertura e pinheiros com neve nas extremidades. A distribuição volumétrica de minérios por profundidade e os aquíferos contínuos continuam pendentes.
- Vi imagens de [Dungeons](https://www.minecraft.net/en-us/about-dungeons), [Legends](https://www.minecraft.net/en-us/about-legends) e [Update Aquatic](https://www.minecraft.net/en-us/about-minecraft). Observei as silhuetas de torres, a separação de volumes por valor de cor e a variação da luz na água. Usei pilares de alturas distintas e um gradiente costeiro com vegetação submersa.
- Na [galeria de Fresh Animations](https://modrinth.com/resourcepack/fresh-animations/gallery), comparei poses de animais e a inclinação do rosto do aldeão. A cabeça do rebanho baixa no repouso e levanta no susto. Examinei imagens da [Oreville](https://orevillestudios.com/) e as prévias da mesma cena agrícola em resoluções diferentes da [PureBDcraft](https://bdcraft.net/downloads/purebdcraft-minecraft/). Apliquei recortes de copa no atlas do projeto e no passe de sombra. Para Story Mode vi uma [miniatura promocional](https://i.ytimg.com/vi/vdrn4ouZRvQ/hqdefault.jpg), útil para a silhueta, insuficiente para avaliar o ritmo da atuação.
- A página específica de Bedrock procurada retornou 404. As imagens da Oreville incluíam material promocional de Flat Textures. Não confirmei o ciclo completo de Actions & Stuff nem reproduzi novos trailers oficiais completos nesta rodada. As imagens de terceiros serviram somente para estudo visual e não integram o pacote.

## Interior · revisão de geometria e leitura em escala pequena

Material visual consultado antes da revisão. Imagens serviram de referência de direção. Nenhuma textura, modelo, animação ou ilustração de terceiros foi extraída para o jogo.

- [Java, snapshot 25w05a](https://www.minecraft.net/en-us/article/minecraft-snapshot-25w05a) e [Bedrock 1.21.70](https://www.minecraft.net/en-us/article/minecraft-1-21-70-bedrock-changelog) — nas imagens de bovinos e da atualização de primavera, a leitura das pontas dos chifres, das áreas claras do focinho e das manchas grandes resiste à redução de escala. A clareira entre as bétulas alterna flores, grama e chão visível. Aplicação em perfis dos animais, contraste de pelagem, capins e intervalos de vegetação.
- [Galeria de Fresh Animations](https://modrinth.com/resourcepack/fresh-animations/gallery) — quadros de animais, incluindo raposa e ave, e pandas. A diferença de orientação entre rosto e caixa torácica ajuda a mostrar atenção. [Oreville Studios](https://orevillestudios.com/) — miniatura de Actions & Stuff 1.13, com ave e gato em destaque. Usada para estudar expressão e direção do olhar. Não foi uma avaliação da cadência do pacote.
- [Guia de modelagem do Blockbench](https://www.blockbench.net/wiki/guides/bedrock-modeling/) — imagens de montagem e animação do exemplo mecânico. A posição de pivôs organiza os volumes em cadeia. No cavalo, a cabeça acompanha o pescoço, e o conjunto da crina acompanha o movimento da base.
- Revisão da prancha de pesquisa anterior de Continentes, com ilustrações de Dungeons e Legends e vistas de PureBDcraft. Observei separação entre silhuetas e fundo, legibilidade de equipamento na mão e contraste do inventário. O novo jogo de miniaturas usa os modelos e o atlas do próprio Maré de Cacau.

Nesta passagem não assisti a novos trailers em movimento nem obtive uma sequência externa isolada de livro e bancada. As aberturas, folhas e grades foram avaliadas no próprio jogo, com a ressalva de que a grade foi exercitada principalmente por automação. A comparação da Fazenda com o Interior usa o mesmo enquadramento ortográfico de teste, o renderizador WebGL do jogo e um chão de grama controlado. É um estudo de modelos, separado das capturas da campanha. A sequência de marcha acelerada para fuga tem 26 poses amostradas e foi exportada em câmera lenta, sem áudio.

## Margens · apoio dos pequenos animais e leitura da água

Nesta revisão consultei novamente as pranchas já reunidas de Fresh Animations, Oreville, Blockbench, Java, Bedrock, Dungeons, Legends e PureBDcraft. Usei as notas do vídeo sobre a antecipação de uma interação entre 14 e 21 segundos e a distinção entre planos na ponte. Não houve nova visualização dos trailers. As referências de combate e exploração permanecem em vigor. O foco desta rodada foi o gesto breve de aproximação, susto e fuga e a separação entre margem, animal e água. As geometrias, a síntese do grasnado e o shader são próprios.

A comparação mais importante surgiu na própria semente 917006. A vista do rio antes da correção mostrava o fundo seco e blocos vermelhos onde a simulação permitia navegar. A classificação de água estava correta, mas o mínimo de altura do solo cobria toda a lâmina. O teste agora compara a altura do leito visual com a geografia gerada e confronta capturas na mesma posição. Conferir também a margem em sol baixo e de noite. A silhueta de um pato continua pequena na câmera ampla.

## Mãos livres · controles e fabricação

- Consultei as páginas [Controls](https://minecraft.wiki/w/Controls), [Inventory](https://minecraft.wiki/w/Inventory), [Recipe book](https://minecraft.wiki/w/Recipe_book), [Crafting Table](https://minecraft.wiki/w/Crafting_Table) e [Furnace](https://minecraft.wiki/w/Furnace). Usei como referência a separação entre destruir e usar, os modificadores para colocar e transferir, a divisão pelo direito, Q e o comportamento da saída. Comparei a imagem da fornalha com a disposição de dois insumos à esquerda e saída à direita.
- Inspecionei as imagens de [How to craft](https://www.minecraft.net/en-us/article/how-craft) da bancada no terreno e do inventário com a pequena grade junto ao personagem. Extraí sequências de quadros de duas demonstrações de desenvolvimento do livro no Bedrock, [alternância do livro](https://minecraft.wiki/images/Ore_UI_development_crafting_on_book_toggle_and_recipe_book.mp4) e [alternância da fabricação](https://minecraft.wiki/images/Ore_UI_development_crafting_on_toggle_and_recipe_book.mp4). Observei o painel lateral, o espaço mantido para a grade e a mudança de destaque dos ícones. São estudos de interface. Não validei o comportamento final de todas as edições por essas demonstrações.
- Adaptei esses princípios à vista elevada com cursor livre, alcance curto e teste de obstrução a partir do corpo. A paleta de madeira e ardósia, o personagem, os desenhos e o traçado das peças são do projeto. Os materiais consultados ficaram fora da distribuição. Não consegui acompanhar em vídeo uma partida contínua de Java e Bedrock cobrindo todos os gestos, o olhar, a mineração e as cavernas. Para a geração usei os estudos anteriores deste arquivo e testes locais.

## Vales · observação no jogo

Retomei as observações já registradas de Caves & Cliffs II. Nesta revisão a comparação visual foi feita no próprio Maré de Cacau. Na semente 18100, em (31, −209), a linha de árvores encobria o perfil do cume. Em (−113, −384), a textura de cristal repetia reflexos em cada bloco de riacho e havia plantas atravessando a água. Comparei as capturas antes e depois do ajuste de altitude da vegetação e três instantes do material animado em coordenadas globais. Em 912310 e 912321, comparei os inícios na planície e no bosque, com margens de areia, passagem entre as árvores e a névoa restrita ao mapa descoberto. Nenhum vídeo externo novo foi usado nesta rodada.

## Jazidas · armaduras e leitura da mira

Revisei as imagens já reunidas de [How to craft](https://www.minecraft.net/en-us/article/how-craft) e a prancha anterior das quatro interfaces de Maré de Cacau. A coluna de peças ao lado do corpo permite conferir a combinação sem sair da mochila. Mantive a grade pessoal 2 × 2, as receitas no lado esquerdo e a bancada 3 × 3. O formato das peças usa a gola, o espaço entre as pernas e a altura das botas para facilitar a leitura da receita. As matrizes de pixels são desenhos próprios. Não houve nova análise de vídeo externo nesta rodada.

Nas capturas do jogo, a antiga projeção do modelo de picareta escondia o gume atrás do cabo. A nova gravura mostra o perfil da ferramenta. Na semente 912310, a sequência com dois veios encostados também mostrou o contorno saltando para a rocha vizinha quando a câmera acompanhava a mira. Repeti com o movimento lateral da câmera suspenso durante a pressão. A mira permaneceu na rocha em (−148, 144) nos três contatos. O minério caiu no último. A simulação usou passos de 25 ms e a posição e o equipamento foram preparados para inspeção.

## Chapadas · leitura do relevo na câmera elevada

Retomei o estudo anterior das faixas de vegetação, silhueta e leitura à distância do vídeo de referência. Nesta rodada analisei capturas do próprio jogo. Na semente 70813, em (−63, 82), a primeira versão deixou o piso de uma galeria no ar. O ponto de interesse ficava mais alto que a saída no outro lado do vale. Repeti a vista depois de testar eixos alternativos e a cobertura da passagem. A fenda azul e a passarela suspensa desapareceram. Na semente 1234, em (−255, −23), a copa em primeiro plano complicou a leitura da extração. A oclusão parcial deve preservar a árvore. Em 4016, comparei o azul das placas de ardósia com o arenito quente da encosta vizinha. As juntas, a rosácea e a semente de cacau foram desenhadas no atlas local. Não consultei um novo vídeo externo.

A comparação da encosta na semente 18100, em (543, −364), mostrou o retrato do protagonista sobre um disco preto. O alvo de renderização herdava o alfa opaco da tela. Após zerar o alfa só durante o passe do retrato, a rocha continuou legível através do contorno. Na planície e na chapada de 70813, o passe extra ficou desligado. Ainda há oclusões parciais difíceis de ler entre folhas.

Para separar essa limitação da animação, repeti a extração na área aberta de (−259, −25) em 1234, com distância reduzida para inspeção. Em quadros a cada 50 ms de simulação, vi a ferramenta subir, as lascas do primeiro contato, a volta do tronco e a queda do arenito no segundo golpe. A sequência não mede a taxa de quadros real.

### Horizonte · primeiras observações na altura dos olhos

Revisei o material já registrado neste caderno e observei o próprio jogo no Chromium com WebGL por software. Nesta rodada não assisti a novos vídeos externos. Os desenhos do céu e o mapa de densidade são originais. As duas alturas de nuvem usam a mesma textura periódica de 128 × 128, com escalas e deslocamentos diferentes. O relógio da partida e a fase do caderno orientam o céu.

Em 1234, em (−259, −25), comparei capturas de 900 × 438 com posição e clima preparados. De dia as copas se destacaram contra o azul. Às 17h15 a serra ficou recortada contra o poente. Na primeira captura das 22h uma nuvem cobriu quase toda a Lua cheia. Reduzi a opacidade da camada alta e deixei o luar atravessar as nuvens quando a cobertura do tempo local é baixa. Na segunda captura apareceram o disco e as manchas da Lua. Também comparei a cobertura com chuva simulada. Em uma sequência acelerada, os pontos de luz apareceram de forma progressiva depois que o Sol passou atrás das árvores. A sequência amostra o relógio em passos de 1,62 segundo, sem avançar a simulação da fauna.

No oceano de 917006, em (−748, 478), a primeira versão deixava os olhos em −0,33 durante o nado, abaixo da superfície média de −0,22. Via-se o leito exposto até o limite do cenário. Ao repetir a cena com a altura corrigida, a câmera ficou em 0,21. O brilho das ondas acompanhou o pôr do sol e a água distante se misturou à névoa. Ao retornar à vista elevada, o material voltou ao tratamento anterior. São verificações com posição preparada. A legibilidade e o conforto durante uma sessão prolongada em aparelho físico ainda precisam de avaliação.

## Braçadas e cardumes · leitura do contato em primeira pessoa

Retomei as notas anteriores de Update Aquatic para a distribuição da vegetação e as de Fresh Animations e do vídeo de movimento para a relação entre impulso e reação. Nesta rodada examinei imagens do próprio jogo. Não assisti a novos vídeos externos nem importei modelos ou texturas.

Na costa da semente 917006, geração 10, com a posição de teste em (−750, 480), a vista baixa evidenciou dois problemas da vista externa. O peixe chegava a parecer suspenso no ar e a mão mantinha a pose de caminhada dentro da água. Passei a usar a oscilação da superfície como referência para a altura do peixe, com limite no fundo. A entrada das mãos na água segue o ciclo dos ombros. A cauda acelera quando o nadador passa depressa.

A sequência de 65 quadros do jogo cobre a aproximação da vara, captura, recuperação e nado com giro. A primeira gravação revelou gotas grandes perto dos olhos, em especial no quadro 49. O desenho agora restringe a dimensão na tela pela profundidade da gota e pelo campo de visão. A gravação usa passos controlados de 50 ms, sem som ou HUD, e não mede quantos quadros um aparelho entrega por segundo.

## Entalhes · punhos e gumes

Retomei as notas de leitura do eixo de ataque do vídeo de referência (1 min 28 s a 1 min 40 s) e as observações sobre antecipação e recuperação. Usei capturas próprias do jogo com os shaders ativos. Não assisti a novos vídeos externos nesta rodada.

Em 18100, geração 7, ao encarar o tronco a oeste, a animação anterior deixava a mão e o machado bem à direita da cruz. O golpe usava o centro da coluna para os resíduos e desenhava ranhuras sempre nos lados positivos de X e Z. Com a câmera livre, olhar de outra direção podia esconder o dano. A comparação no mesmo lugar mostrou também a extremidade da manga acima da mão quando o braço avançava.

A nova atuação leva o punho ou o gume até a projeção do contato. Na primeira revisão o punho chegava à marca, mas a manga terminava no ar. Corrigi a orientação do eixo e estendi a manga para baixo do enquadramento. O enquadramento da câmera permanece estável. Na prova geométrica, os frutos de cacau inclinados interceptaram o raio antes da casca em duas direções. Para comparar quatro lados equivalentes usei a base do tronco abaixo dos frutos.

## Clareiras · leitura do chão em movimento

Retomei as notas de 00:05–00:12 e 00:22–00:28 do vídeo já analisado para observar a leitura da relva e das laterais dos barrancos. Usei capturas próprias em WebGL nas duas perspectivas. Não consultei novos vídeos externos.

No nascimento de 4457, geração 10, às 13h, uma ovelha se aproxima da câmera e as flores chegam a ocupar uma parte importante do primeiro plano. O recorte das copas aplicado nas pétalas e em folhas estreitas deixava falhas muito visíveis. A primeira revisão ainda deixava a base de algumas flores vazada. Repeti a tomada depois de aplicar a nova textura também às duas folhas do modelo menor. Em 18100, geração 7, a casca e os frutos continuaram legíveis à distância de um soco. Em 1234 conferi o contorno dos degraus contra o poente e em 917006 comparei o leito sob chuva e a encosta arborizada vista de cima.

Na prova de desempenho, desligar a atualização de sombras só para diagnóstico ainda deixava o corte lento. Ocultar os setores inteiros no ensaio isolado reduziu muito o tempo. A inspeção mostrou colunas sobrepostas até abaixo do nível do mar. A versão jogável mantém as sombras e reduz a altura desenhada pelo piso exposto. Não há mudança de relevo físico ou de distribuição de sementes.

## Copas · corte, profundidade e resposta da mira

Retomei as anotações do vídeo aos 00:14–00:21 e 01:28–01:40 sobre antecipação, consequência do gesto e eixo de ataque. Nesta revisão usei sequências do próprio jogo. Não assisti a novos vídeos externos.

Em 18100, geração 7, a vista baixa entre as árvores confundia a silhueta de Da Roça com a do tronco. Em 4457, geração 10, observei o corte de um ipê de perfil em campo aberto. O chapéu acompanha a inclinação, a capa abre no avanço e volta após o contato. Folhas rosadas se destacam do fundo verde. Para a cena, usei o movimento da árvore inteira em torno do pé, com amplitude maior no machado. Os fragmentos da casca continuam saindo do ponto atingido.

Na comparação com a mesma posição e iluminação, as folhas na borda inferior esquerda apareciam azul-claras. A distância horizontal até o jogador colocava a copa no limite da névoa mesmo quando estava perto da câmera. A profundidade na vista ortográfica passou a controlar a parcela de névoa do horizonte. A comparação em 672 × 378 recuperou o verde e o sombreamento dessas folhas. A distância máxima de desenho permanece a mesma.

O ensaio em 543, −364 da geração 10 de 18100 mostrou outra diferença. Ao trocar de lado, o resultado da oclusão do quadro anterior podia chegar depois da rotação. A nova prova usa um obstáculo de altura controlada no campo de flores e separa o quadro da mudança do quadro em que a GPU fornece a resposta. Falta observar a legibilidade durante giros contínuos em telefone.

### Escuta na clareira

Retomei as observações do vídeo já estudado em 00:14–00:21, sobre o animal que baixa a cabeça e a interrupção do passo, e 00:22–00:28, sobre a sombra na lateral do barranco. Apliquei as referências de Fresh Animations e Actions & Stuff registradas no projeto ao intervalo entre a interrupção do pasto e o primeiro passo. A direção do som vem do tronco. As duas ovelhas de 4457 reagem em tempos diferentes, mesmo quando recebem o mesmo sinal. As imagens novas são da própria partida em WebGL. Não consultei outro vídeo externo nesta rodada.

Para testar as sombras, comparei o desenho de todos os setores com a exclusão por plano da câmera e direção da luz. Na mesma resolução de sombra, oito pares de imagens da clareira foram idênticos. Esse resultado vale para os ângulos medidos. Ele não garante equivalência ao reduzir a resolução da sombra. Também experimentei uma passagem extra de profundidade em primeira pessoa. A mediana de intervalo entre quadros subiu de 508,5 para 541,5 ms no renderizador por software, então deixei esse experimento fora do jogo.

### Cascos · descida das dunas

Retomei os apontamentos de 00:14–00:21 e 00:22–00:28 do vídeo, as notas sobre a parada antes do gesto e as referências já registradas de Fresh Animations e Actions & Stuff. Para esta revisão usei o próprio jogo como referência de movimento e iluminação. Não assisti a vídeos externos novos.

Comparei a versão Escuta com um cavalo na mesma trajetória em 4457, na passagem de areia entre o arenito vermelho e os cactos. Na versão anterior o chão do centro do corpo comandava os quatro pés. Ao atravessar o degrau, as patas dianteiras continuavam na altura das traseiras até o centro passar. Na primeira correção os pés podiam avançar juntos na virada. Limitar a duas transferências de peso simultâneas melhorou essa fase. No retorno à calma, o modelo ainda passava de uma vez para o apoio antigo. A medição das matrizes de desenho revelou desvios de até 0,6055 bloco. Mantive o apoio também durante o descanso, com afastamento gradual dos pés nos animais de pernas curtas.

Aproveitei as três posições livres na última linha do atlas para trabalhar areia exposta, ondulações mais discretas da costa e neve. As laterais mantêm o corte anterior. A tomada das 11h de (305, 194) mostrou que na sombra do jogador a sola clara parecia iluminada por dentro. A marca agora recebe a oclusão do piso. Revisei o mesmo local às 20h e fiz provas em (−650, 574) na praia e (−650, −317) na neve. As marcas foram posicionadas para comparar os três formatos lado a lado. Na neve, um obstáculo e o declive restringiram a leitura.

### Passadas · sola e resposta do capim

Reaproveitei as observações de caminhada e corrida do vídeo já analisado (00:22,9 a 00:23,9). A referência para o ajuste foi o próprio jogo filmado de perfil em 4457. Não houve novo vídeo externo nesta rodada. Comparei a entrada do pé dianteiro na areia, a inversão das pernas, o atraso da bainha e o repouso em duas execuções sincronizadas.

A vista de perfil deixava ver a bota sumindo no piso. Extraí as matrizes das instâncias para separar a penetração real da oclusão pelo degrau em primeiro plano. Na caminhada, a pegada podia ficar a mais de meio bloco do pé. A primeira correção perdia o apoio ao receber um item. Depois, o ensaio equipado mostrou que considerar só a chapa deixava a sola entrar na areia em certas inclinações. Passei a considerar as duas superfícies. Para a relva, usei uma flexão curta seguida de um retorno menor no sentido contrário. A haste continua recebendo vento durante a recuperação.

### Banho de Mar · da areia à primeira braçada

Retomei as notas do vídeo em 00:22–00:28 e as observações de Braçadas e cardumes sobre a leitura das gotas perto dos olhos. Usei as capturas do próprio Maré como referência de atuação e contato. Não vi material externo novo.

Na geração 10 de 4457, o salto sobre a água perto de (−647, 578) já tinha uma onda aos 180 ms, ainda na subida. Na passagem de (−660, 563), a copa de uma palmeira encobria boa parte da ação na vista lateral. Girei para a diagonal elevada preservando a árvore. Comparei a mesma entrada antes e depois em passos de 20 ms. A linha de contato adotada é a altura média da água. Não se faz leitura de profundidade da GPU para acompanhar cada crista. O chapéu ajuda a distinguir a queda vertical da pose inclinada do nado.

A câmera na altura dos olhos em 390 × 640 mostrou o outro problema da margem. Ao sair, os pés recuperavam a altura do piso e o tronco terminava o nado quase ao mesmo tempo. O maior deslocamento vertical entre amostras de 20 ms chegou a 0,461 bloco na travessia. Depois da acomodação no eixo vertical, o máximo medido foi 0,180. Repeti a passagem ao entardecer, olhando para a praia durante o recuo. Os ensaios com tempo controlado não atestam a sensação de conforto em aparelho.

### Cardumes · leitura das costas e resposta à passagem

Retomei as observações já registradas de Update Aquatic sobre a luz na água, o movimento secundário estudado em Actions & Stuff e a reação em etapas de Fresh Animations. Nesta rodada usei apenas imagens e sequências do próprio Maré de Cacau. Não assisti a material externo novo.

Comparei 46 instantes da travessia de 4457 com a base `bc1f836`. A faixa lateral isolada era difícil de ver de cima. Fiz a faixa passar pelo dorso, separei o movimento do leque e o da base da cauda e deixei o leito mais legível perto do nadador. Percebe-se a mudança de direção pelo deslocamento de cada silhueta na água mesmo quando a nadadeira já é pequena demais para se distinguir. O efeito mais sutil é o da inclinação do corpo durante a curva.

Na vista em primeira pessoa em 390 × 640, olhando para leste, as costas aparecem e voltam a se confundir com o reflexo. O contraste sobre o rio escurece à noite. A comparação às 13h, 17h42 e 20h usa três amostras em horários definidos pelo teste. Falta observar um ciclo de luz contínuo em tela de celular e comparar a visibilidade na escala normal da câmera elevada.

### Merenda · da mão à boca

Retomei as notas do vídeo já analisado sobre antecipação, movimento secundário e recuperação, os gestos de uso de objetos de Actions & Stuff e a leitura de expressões de Story Mode. Nesta rodada analisei as sequências do próprio Maré. Não assisti a outro vídeo externo.

Na versão `5989c97`, o caju parecia um cogumelo com folha. A primeira mordida o substituía por um bolo com cabo de ferramenta. O leite desaparecia da primeira pessoa e a atuação em terceira pessoa usava a mesma garrafa azul da água. Comparei o mesmo trecho de areia na geração 10 de 4457. Entre oito ângulos de observação, escolhi a diagonal em que o braço sai da frente de uma copa sem mexer na árvore.

As primeiras imagens pareciam mostrar contato, mas as matrizes dos cubos revelaram folgas de até 0,154 bloco. Elevei mais o ombro para a tigela e a barra de chocolate e aproximei a garrafa. A prova usa a distância do centro da boca à caixa orientada mais próxima do alimento. Ela detecta separação, mas não mede quanto duas peças se atravessam. A aproximação do caju foi revista na sequência de 32 quadros.

O ensaio sem interface também escondia um problema. Ao reexibir a barra e os controles em 390 × 640, vi a garrafa atrás dos atalhos de toque. Passei a usar o espaço entre os polegares quando a tela é estreita. Comparei repouso e contato com os botões na posição padrão. Layouts personalizados ainda podem se sobrepor ao objeto.
