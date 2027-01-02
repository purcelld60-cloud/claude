# Maré de Cacau · Merenda

Base `5989c97`. A revisão trata de uma ação cotidiana nos mundos de controle direto, da geração 6 em diante. Da Roça usa o próprio alimento e a porção só sai da pilha ao chegar à boca. Mantive os valores nutricionais e a cura, a duração da passagem do tempo, a navegação manual, os mundos e o formato de gravação. As regras antigas de consumo continuam nas gerações anteriores. A revisão do gole cobre o leite e os pratos de colher. Elixires e água com gás continuam com a ação antiga.

## Como conferir

- Em terra, com fome ou vida a recuperar, selecione um caju na barra. Aponte para um espaço sem interação e clique com o botão direito ou toque no cenário. Repita com leite, canjica e chocolate. Pressione V ou segure a lupa para trocar de câmera. Em primeira pessoa, mantenha os controles de toque visíveis.
- Antes do contato, troque de posição na barra ou abra a mochila. A porção deve continuar lá. Depois do contato, trocar de item não deve devolver a comida. Repita com duas unidades para observar a próxima porção na mão. Use a última e confira a volta da mão vazia.
- A comparação usa o trecho de areia ao lado do rio na geração 10 da semente **4457**, em **X 343, Z 211**, às 13h. Da Roça está de capa, de frente para a diagonal e com um caju. Câmera a 0,235 rad de azimute e 0,38 rad de elevação, aproximada para inspecionar o rosto. A prova monta a cena e fornece o alimento apenas no perfil de teste. Não há itens iniciais novos no jogo.

## Revisão da seção 11.9

1. **Peso.** A manga inteira gira a partir do ombro. A palma aproxima o alimento e o tronco se inclina para a mordida. O corpo recua um pouco no gole. A inclinação da garrafa começa com o punho na mesma mão que a segura em repouso. Nenhuma articulação nova.
2. **Intenção e recuperação.** O herói levanta o braço, leva o alimento para o centro, mastiga e baixa a mão. O gesto dura 1,04 s. A última porção devolve o braço ao balanço da caminhada. Repetir o comando durante a refeição não reinicia a cobrança.
3. **Contato.** O consumo acontece ao cruzar 400 ms de simulação. A prova interrompe antes e depois e recarrega nas duas fases. Nos 27 alimentos, oito rumos e duas posturas, a maior distância do centro da boca às caixas orientadas do alimento caiu de 0,154 para 0,060 bloco. São 432 medições com Da Roça, sem capacete. Essa prova mede a folga e não exclui pequenas interpenetrações.
4. **Efeitos.** Até três migalhas acompanham o gesto por 320 ms. Elas usam as cores do alimento, respeitam a preferência de partículas e não viram itens coletáveis. As tigelas e o leite não deixam migalhas. Sete gravuras com cache distinguem os três pratos quentes, o leite, o pão, a torta e o chocolate.
5. **Som.** A mordida usa um pulso de ruído curto. Leite e tigela usam o gole uma vez no contato. O comparativo inclui o sinal do próprio jogo obtido em repetição do roteiro, aos 520 ms do vídeo, com ganho de 3× na montagem. A repetição lenta é silenciosa. Falta escuta em aparelho.
6. **Expressão.** A cabeça se volta para a mão, a boca abre e os olhos se fecham por um instante. O rosto relaxa ao mastigar. Na vista afastada à noite, vê-se melhor o braço do que a expressão.
7. **Ambiente.** A copa em primeiro plano encobriu a primeira tomada. Girei a câmera e preservei a árvore. A mão e a comida compartilham a luz do personagem. No celular em retrato estreito, a mão com alimento passa pelo espaço entre os polegares. Conferi o padrão em 390 × 640. Os botões reposicionados manualmente ainda podem passar por cima da mão.
8. **Personalidade.** A inclinação breve da cabeça, a expressão satisfeita e o GLUP! do leite dão ritmo à pausa. As mordidas não repetem a exclamação, e o gesto pode ser interrompido.
9. **Fluidez.** A comparação de duas sequências de 32 imagens em 512 × 288 usa dois passos de 20 ms por imagem. Na execução sem relógio controlado anterior ao ajuste final do ombro, a mediana dos dez intervalos em 390 × 260 foi 1.575 ms, com WebGL por software e outros ensaios em paralelo. A ação terminou sem erro WebGL. Falta validar tempo real em GPU e telefone. O vídeo não representa a taxa de quadros do aparelho.

## Provas e pendências

- Em perfis temporários, os 27 alimentos das sementes 4457, 917006 e 18100 respeitaram contagem e saciedade em 81 usos. Na prova de leite, tanto o clique direito em câmera elevada a 960 × 540 às 20h quanto o toque em primeira pessoa de dia mantiveram a garrafa até 380 ms e retiraram uma unidade aos 400 ms. A cena noturna e a prova da nutrição antecederam a calibração final do ombro.
- `verificar-camera.cjs` passou antes do último ajuste do ombro. Incluiu toque, mouse, visor parcial e total, mineração, giro, retorno da copa, transição para nado e recarga.
- `CHROMIUM=/usr/bin/chromium AMOSTRA_RAPIDA=1 node verificar.cjs caminho-do-html` aprovou a jornada 3D no pacote final. Inclui a prova de refeição, a folga máxima de 0,05957 bloco em 432 poses, 300 minas, 3.072 colunas de divisa, a guilda e dez ensaios com armazenamento preservado. A amostragem rápida reduz a frequência de renderização nos ensaios.
- Sintaxe, integridade dos arquivos e igualdade do HTML do ZIP e do IPA de teste arm64 sem assinatura conferidas. Não houve instalação em aparelho físico. Rever o contato com capacetes, os outros dois protagonistas, utensílios, receitas líquidas, a mão em layouts de toque personalizados e o desempenho em floresta. A campanha completa não foi percorrida manualmente nesta rodada.

# Maré de Cacau · Cardumes

Base `bc1f836`. Na superfície dos mundos de controle direto, parte dos peixes passa a formar bancos de dois ou três indivíduos. O fundo, o espaço para virar, o bioma e a semente determinam a formação. Conservei a chave do peixe original e o intervalo individual de captura. As novas posições, inclinações e batidas de cauda são transitórias. Mantive as costas, as cavernas, o veleiro, as missões, a guilda, os finais e o formato de gravação.

## Como conferir

- Geração 10, semente **4457**, rio junto à praia em **X −654, Z 564**. Na vista elevada, aproxime com Z ou toque na lupa. Pare alguns segundos na água e observe a curva do grupo. Passe pelo meio correndo com Ctrl e a direção do nado, solte e espere. No celular, dê dois toques no joystick e arraste no segundo. Compare com a entrada por salto. O susto leva em conta a distância da queda.
- Use V ou segure a lupa para ver da altura dos olhos. Mire em um peixe próximo e use o clique esquerdo ou a espada de toque. Acompanhe a boia até o contato e confira a mochila. Ao voltar à partida, o restante do grupo continua disponível.
- No comparativo, o teste começa às 13h em X −656,7, Z 564. Câmera para norte, elevação de 0,94 rad e aproximação de inspeção. Após 700 ms de acomodação, gravei 46 imagens por versão em 512 × 288, cada uma após três passos de 20 ms. Ctrl + D aos 540 ms, soltura em 1,62 s. A repetição a meia velocidade é silenciosa. O vídeo antecede o ajuste que bloqueia uma onda ao cruzar uma obra. Não há obra no trecho filmado.

## Revisão da seção 11.9

1. **Peso.** O peixe gira e inclina o corpo antes de avançar na direção nova. A cauda continua o gesto da base ao leque. Na fuga o peixe desce até o limite do leito.
2. **Intenção e recuperação.** O grupo tenta acompanhar as curvas dos vizinhos, reage em tempos distintos ao nadador, abre espaço e retoma a órbita. O afastamento dentro do grupo é gradual. Não há colisão rígida entre cardumes.
3. **Contato.** No ensaio de 230 passos de 20 ms, os três indivíduos continuaram presentes ao mudar de setor. A menor distância entre centros foi 0,563 bloco. A dois blocos de uma onda de queda simulada, o guia não reagiu aos 60 ms, mas reagiu aos 210 ms. Uma pilha simulada na célula intermediária bloqueou a passagem. A pesca só creditou um peixe após o contato, inclusive ao tentar repetir o recolhimento.
4. **Efeitos.** Na primeira reação forte, uma batida levanta até três gotas. O grupo compartilha um intervalo mínimo de 560 ms entre esses efeitos. Preservei o anel da boia.
5. **Som.** No roteiro do vídeo, registrei braçadas a 0,60, 1,02 e 1,44 s. A cauda respondeu a 1,08 s com o timbre de braçada a 44% do ganho. O comparativo usa os efeitos sintetizados pelo jogo em nova execução do roteiro com ganho de 8× na montagem. Falta conferir a distinção entre os dois sons em aparelho.
6. **Expressão.** A leitura do susto vem da guinada e do mergulho. Os olhos dos peixes são pequenos na vista elevada. Não alterei o rosto de Da Roça nem acrescentei gestos que disputem o controle do nado.
7. **Ambiente.** A água deixa ver melhor o dorso e o leito perto do protagonista. Os reflexos permanecem ao olhar para longe. Conferi a primeira pessoa em retrato a 390 × 640 às 13h, 17h42 e 20h. À noite ainda é difícil separar os peixes do fundo.
8. **Personalidade.** O menor acompanha o giro do grupo com cadência própria e pode se assustar antes do guia. O efeito sonoro curto evita um coro de sustos.
9. **Fluidez.** São até dois vizinhos por peixe. Além de nove blocos, a orientação acumula pelo menos 100 ms entre atualizações. A simulação respeita o raio ativo. Com WebGL por software, alcance 18 e outras verificações em paralelo, a mediana dos 22 intervalos da travessia em 390 × 260 foi **2.342 ms**. A reação ocorreu e terminou sem erro WebGL, mas esse ambiente foi lento demais para avaliar fluidez em tempo real. O vídeo com tempo controlado não mede desempenho.

## Verificações e pendências

- Em cinco pontos das sementes 4457, 917006 e 917001, rodei 600 passos de 20 ms por ponto. Nenhuma trajetória medida deixou o líquido. Três pontos tinham pares no alcance de comparação. Nas 10.641 amostras de pares, nenhuma distância entre centros ficou abaixo de 0,42 bloco. O percentil 95 do trecho de CPU que move peixes e confere caminhos ficou em até cerca de 0,2 ms por passo nesta execução. Essa medida exclui renderização e demais atores.
- Ao retornar por lados opostos em dez sementes, a lista de peixes, posições iniciais, tamanhos, cores e grupos se repetiu. Os testes reposicionam o protagonista para conferir locais específicos. Não percorri toda a campanha a pé.
- `verificar-pesca.cjs` passou no pacote final com mouse e toque emulado. Conferiu mochila cheia, queda, recarga, coleta, lançamento interrompido, passagem da linha no rio e retorno aos dez bancos de teste. `verificar-camera.cjs` passou antes do ajuste na travessia de obras, incluindo oclusão, mira próxima, giro e volta à câmera elevada.
- `CHROMIUM=/usr/bin/chromium AMOSTRA_RAPIDA=1 node verificar.cjs caminho-do-html` aprovou a jornada 3D no pacote final. A prova inclui 300 minas, 3.072 colunas na divisa, 12 locais de água e pouso, captura no remanso e os dez ensaios sem alteração do armazenamento.
- Conferi a sintaxe dos arquivos alterados, a integridade do ZIP e do IPA de teste arm64 sem assinatura e a igualdade do HTML embarcado. Não executei no iPhone. Faltam escuta em aparelho, calibração da leitura a distância, comparação de desempenho em GPU e revisão das curvas em canais muito estreitos e sob pontes. Uma obra que ocupa a coluna fica fora do percurso do peixe, mesmo que tenha vão livre embaixo.

# Maré de Cacau · Banho de Mar

Base `145e6b5`. A revisão separa a célula de água do instante em que Da Roça a toca. A trajetória, as colisões, o gerador e a navegação manual foram mantidos. Os dados de água na roupa e nos rastros são transitórios. Nenhuma alteração de campanha, guilda, masmorras ou formato de gravação.

## Conferência em jogo

- Geração 10 de **4457**, praia em **(−660, 563)**. Às 13h, com a capa e sem ferramenta, aproxime a vista elevada com a lupa. Com a orientação inicial da câmera, siga para leste com Ctrl + S + D. Repita saltando com Espaço antes da água. Volte para a areia com Ctrl + W + A. No celular, toque duas vezes no joystick, arraste na direção da água e toque em pular antes da borda. Compare o tempo da espuma e a cor da bainha e das marcas.
- Em primeira pessoa, V ou pressão longa na lupa. Olhe para leste e use W para avançar e S para recuar. Repita às 17h42. Observe a altura dos olhos ao entrar e sair e confira a passagem da mão na borda inferior da tela.
- Para reproduzir o comparativo, o roteiro automatizado começa em X −660,34, Z 563. Salto e corrida no início, inversão a 1,50 s e soltura a 3,36 s. O vídeo usa a diagonal elevada a 0,84 rad, com enquadramento aproximado de inspeção. São 66 imagens de cada versão em 512 × 288, três passos de simulação de 20 ms por imagem. Repetição silenciosa a meia velocidade. Captura feita antes da acomodação exclusiva dos olhos em primeira pessoa.

## Revisão da seção 11.9

1. **Peso.** Antes, o corpo assumia a pose horizontal perto do ponto mais alto do salto. Agora as pernas preservam a pose aérea até o nível médio da água. A capa encharcada abre menos no vento e a ponta recupera a rigidez à medida que seca.
2. **Intenção e recuperação.** A corrida leva à impulsão e à queda, seguida de entrada, braçadas e giro. Na saída há inclinação curta do tronco e abertura dos braços para equilibrar a primeira passada. O comando continua livre.
3. **Contato.** A prova da margem mediu a primeira entrada a 180 ms correndo e a 680 ms saltando. A comparação usa a altura física dos pés e a linha média de −0,22. Não há amostragem da crista individual ou da malha das botas durante o salto. A última ondulação usa o ponto ainda na água.
4. **Efeitos.** O salto lança gotas com altura e alcance ligados à queda, acompanhadas por um anel de espuma mais amplo no shader. A entrada a pé faz uma onda menor. Na saída, as primeiras marcas escurecem e secam. Na comparação de areia e grama em 4457, zerar partículas suprimiu as gotas e a intensidade do anel de impacto sem mudar o instante da entrada.
5. **Som.** O comparativo usa uma repetição dos efeitos procedurais do jogo com ganho de 3× no vídeo. Registrei vento no início, dois timbres no contato a 0,68 s, primeira braçada a 1,08 s, saída a 2,90 s e som de bota na areia a 3,32 s. Falta escuta em aparelho.
6. **Expressão.** O impacto do salto fecha os olhos por um instante e a recuperação reforça o esforço nas sobrancelhas. O chapéu e a distância limitam a leitura desse detalhe na vista elevada.
7. **Ambiente.** A passagem pelo ar não deve acionar a esteira nem assustar o cardume por velocidade de nado. Uma palmeira encobriu parte da prova lateral. Mantive a árvore, girei a câmera e acompanhei a trajetória na diagonal. Em retrato, revisei nove instantes ao entardecer antes e depois de ajustar a altura dos olhos.
8. **Personalidade.** A exclamação de água fica reservada ao salto nos mundos de controle direto. Caminhar para o mar não repete a exclamação a cada entrada. A capa escura e a volta do equilíbrio prolongam a reação sem interromper a exploração.
9. **Fluidez.** Reutilizei as três ondas e o lote de partículas. A câmera faz uma acomodação por passo de simulação ao atravessar a margem. O giro e a mira podem consultar a altura repetidamente sem alterar o resultado. Na prova sem relógio controlado do HTML final, Chromium em 390 × 260, alcance 18 e WebGL por software, a mediana dos 22 intervalos foi 4.191,5 ms, com outras verificações em execução no mesmo ambiente. O ciclo atravessou a margem e voltou sem erro WebGL, lento demais para atestar conforto ou fluidez em tempo real.

## Provas e limites

- Em ensaio adicional no pacote final, procurei margens em um raio de 18 células por eixo. Registrei uma entrada por salto em 15 percursos, oito direções em 4457 e sete em 917006. Não encontrei uma margem adequada para oeste perto de (−103, 240). Cada sequência teve 29 orientações distintas da perna amostrada em nado. O teste reposiciona o protagonista para isolar as ações. Não representa uma campanha percorrida a pé.
- `verificar-camera.cjs` com mouse e toque emulado passou no HTML final. O novo caso de 180 passos repetiu a leitura da câmera em cada instante, com variação vertical máxima de 0,180 bloco em 20 ms na travessia e retorno à altura esperada. Antes da acomodação a variação chegava a 0,461 bloco. `verificar-pesca.cjs` passou antes desse último ajuste de câmera, incluindo mochila cheia, captura, nado e recarga.
- `CHROMIUM=/usr/bin/chromium AMOSTRA_RAPIDA=1 node verificar.cjs caminho-do-html` aprovou a jornada no HTML final. A bateria incluiu a margem, 300 minas, as 3.072 colunas na divisa, 12 locais de água e pouso, a forja, a guilda e os dez ensaios com armazenamento preservado.
- Sintaxe e integridade do ZIP e do IPA de teste arm64 sem assinatura conferidas. O HTML embarcado coincide com o testado. Faltam escuta, movimento em aparelho físico e calibração do conforto em hardware acelerado. Rever saltos de grandes alturas, transições com paredes junto à água, cardumes, equipamento nas mãos e oclusão parcial de copas. O salto ainda usa as velocidades de deslocamento anteriores ao cruzar uma coluna de água. Esta revisão não altera a geração das costas nem simula mergulho livre.

# Maré de Cacau · Passadas

Base `782d4ef`. Revisão da caminhada, corrida, capa e interação com o piso. A atualização é visual e sonora. Mantive a velocidade, a escala de colisão, os seis membros, o gerador, a história, a guilda e o formato de gravação.

## Como conferir

- Geração 10, semente **4457**, Da Roça sem ferramenta, em **(302, 193)**, às 14h24. Na vista elevada, aproxime com a lupa. Siga para leste até (309, 193), solte o direcional e observe as marcas na areia. Repita correndo. Com a câmera apontada para norte, use D e depois Ctrl + D. Com o joystick, toque duas vezes e arraste na direção desejada. V ou pressão longa na lupa alterna a vista. Confira a posição das pegadas olhando para baixo.
- Às 16h, atravesse o capim entre **(382, 194)** e **(389, 194)**. Repita com botas de ferro. Observe o movimento curto das hastes no contato e o retorno ao vento na parada.
- No vídeo, as duas execuções usam a mesma passagem de areia com enquadramento lateral de inspeção. São 44 imagens de cada versão, duas atualizações de 20 ms por imagem, soltando os comandos a 1,24 s. A repetição a meia velocidade é silenciosa. O vídeo mostra a versão anterior ao último ajuste específico das grevas, sem grevas equipadas. Não serve para estimar FPS.

## Revisão da seção 11.9

1. **Peso.** O calcanhar e a ponta consultam o piso de cada pé até o limite de degrau automático. A cintura absorve parte da diferença de nível, com o tecido da perna sob a túnica. Não há articulação de joelho.
2. **Intenção e recuperação.** O pé adianta, transfere peso e retorna em arco. A corrida encurta o apoio. Na desaceleração a passada fecha, a capa e a vegetação ainda se movem. Corrigi a perda do apoio ao recolher um recurso durante a passada.
3. **Contato.** A medição das quinas inferiores da sola no trecho de areia encontrou penetração de até 0,137 bloco a pé e 0,195 correndo na base. Após o ajuste, o desvio vertical absoluto ficou abaixo de 0,000001 bloco nesse trajeto. A distância horizontal da marca ao centro da sola caiu de até 0,515 para menos de 0,000015 bloco. Os pontos de chegada se mantiveram. Uma segunda prova encontrou penetração de 0,00765 bloco nas grevas. Corrigi a medição separando sola e metal e repeti em oito direções.
4. **Efeitos.** A mesma passada determina marca, partículas, impulso curto da capa e deslocamento da haste. A verificação força uma coleta durante a movimentação, confere a posição das marcas, o retorno da vegetação e o repouso.
5. **Som.** Separei areia, relva, laje, tablado e neve. A reação das folhagens dependia de uma velocidade que a caminhada e a corrida não atingiam. Agora acompanha o apoio, com intervalo mínimo de 0,53 s. Na tomada de areia registrei seis passos de 0,20 a 1,12 s e um farfalhar em 0,56 s. O áudio do vídeo foi reconstituído com os efeitos do jogo nessa simulação, com ganho de 8× só no vídeo. Falta escuta em aparelho.
6. **Expressão.** A inclinação do corpo e o olhar para a frente continuam visíveis de perfil. A escala em retrato limita a avaliação dos olhos e da respiração. Não alterei as expressões.
7. **Ambiente.** Os dois últimos apoios alimentam o shader de cor e de sombra das hastes próximas. A resposta dura 0,36 s, sobreposta ao vento. Na prova em retrato, com ferro, houve flexão e retorno no capim, dois farfalhares e repouso dos dois impulsos ao parar.
8. **Personalidade.** Mantive o gesto de apanhar o recurso em movimento. O encontro breve com os coelhos na passagem de areia continua espontâneo, sem pausa ou balão de fala.
9. **Fluidez.** Há dois impulsos reaproveitados, com deformação local até quatro blocos do foco e sem reconstruir setores. Em vinte lotes de mil avaliações de altura, apoio e impulso, a mediana de CPU foi 8,45 ms por lote sem armadura e 12,2 ms com as botas de ferro. Essa prova exclui o desenho. Com Chromium renderizando por software em 480 × 270 e outras verificações simultâneas, medi 3.892 ms de mediana entre 20 quadros, mesmo com alcance 18. Essa execução foi lenta demais para avaliar conforto em tempo real.

## Escopo e testes

- Comparei 44 quadros por versão em 588 × 330 e 11 quadros da versão final em 390 × 670, usando o jogo no Chromium com tempo controlado e trajetos preparados. O enquadramento de retrato mostra um tronco cobrindo parte do corpo ao parar. A capa e parte do chapéu seguem visíveis. Mantive a árvore inteira conforme a regra de oclusão parcial.
- Os testes novos em `verificar.cjs` inspecionam o desenho de cada pé, inclusive durante a coleta. Em 325 apoios no desnível e 528 com botas de ferro no plano, a maior diferença vertical medida ficou abaixo de 0,000001 bloco. A prova com ferro percorre oito rumos e duas velocidades. Os números se aplicam a estas cenas.
- `verificar-camera.cjs` e `verificar-pesca.cjs` passaram com mouse e toque emulado no HTML anterior à correção final das grevas. Verifiquei a sintaxe dos seis arquivos de código e a integridade do ZIP e do IPA arm64 de teste sem assinatura. O HTML contido no aplicativo coincide byte a byte com o do ZIP.
- No HTML final, `CHROMIUM=/usr/bin/chromium AMOSTRA_RAPIDA=1 node verificar.cjs /tmp/sola/final.html` aprovou a jornada, incluindo 300 minas, 3.072 colunas de divisa, doze sementes de início, cascos, salto, combate, forja, guilda, mochila, salvamento e dez ensaios sem alterar o armazenamento. Para repetir, passe o caminho do HTML extraído do ZIP.
- Falta testar no iPhone físico, ouvir a mixagem em alto-falantes e conferir o ritmo em hardware acelerado. Ataque, ofício, salto, escalada, rolamento, barco, nado, interiores e subterrâneo conservam os apoios próprios. A precisão medida no terreno aberto não foi validada nesses estados. Próxima revisão sugerida para a passagem entre a corrida e essas poses, inclusive ao sair da água e entrar em combate.

# Maré de Cacau · Cascos

Base `a7e0f95`. A mudança atua nos modelos, nos efeitos de contato e nas texturas da superfície. A distribuição dos animais, o relevo físico, a campanha, a guilda e o formato dos mundos continuam os mesmos.

## Como conferir na partida

- Na geração 10 de **4457**, caminhe em (305, 194) na areia por dois ou três blocos, vire e olhe para baixo. Compare ao meio-dia e às 20h. Repita na praia em (−650, 574). As marcas da bota ficam por cinco segundos. Na câmera elevada, use a lupa para aproximar. Use **V** no teclado ou segure a lupa no celular para alternar a perspectiva.
- Observe um cavalo, burro, porco, vaca ou ovelha adulta a menos de 12 blocos. Os animais mais próximos deixam marcas em terreno apropriado por quatro segundos. Corra perto deles ou derrube uma árvore com o machado a poucos blocos. Acompanha-se o declive melhor de perfil. A idade, o vínculo e a posição do animal afetam a reação.
- O vídeo compara a base com a revisão na mesma passagem em (304, 206) às 14h. Preparei um cavalo e simulei um ruído de ruptura em (301, 206), com a câmera na posição (305,5 no eixo X e 210 no Z). O relevo vem da semente. O ensaio não depende de o cavalo nascer ali. O corte de 2,2 s é repetido em câmera lenta. A simulação usa passos de 25 ms e a captura amostra 20 quadros por segundo.

## Revisão da seção 11.9

1. **Peso.** Os cascos ficam apoiados em coordenadas do mundo. O peito e a garupa acompanham a altura média dos apoios com inclinação limitada. Duas patas no máximo mudam de posição ao mesmo tempo.
2. **Intenção e recuperação.** A escuta antecede a virada, a passagem pelas dunas e a parada. Na primeira tentativa, o giro soltava todos os apoios. A medição seguinte encontrou outra quebra na transição para o descanso. Corrigi ambas e repeti o trajeto.
3. **Contato.** Em 88 amostras por espécie, comparei o centro da base dos cascos nas matrizes das instâncias com o apoio esperado e a altura do piso. Os 1.183 apoios tiveram desvio máximo abaixo de 0,000017 bloco nessa passagem. A prova permanente confere as quatro matrizes do cavalo, 209 apoios mantidos entre passos e sete marcas.
4. **Efeitos.** A arrancada levanta um pouco de pó em piso solto. Bota, ferradura e casco fendido têm desenhos próprios. O teste avulso de rebaixamento e ocupação do chão reduziu de duas peças para zero a marca desenhada. Conferi os limites de quantidade e o desaparecimento.
5. **Som.** Há um limite compartilhado de uma batida a cada 135 ms e atenuação até seis blocos. Na cena, oito batidas entre 0,175 e 1,825 s e um relincho em 0,675 s. O vídeo usa uma repetição com os efeitos do jogo amplificados em 2× e a câmera lenta fica em silêncio. Falta escuta em aparelho.
6. **Expressão.** Vi o cavalo erguer e girar a cabeça e a cauda mudar de direção na corrida. As orelhas se destacam contra o céu. Na câmera elevada em retrato é difícil avaliar o olhar.
7. **Ambiente.** O atlas reserva três campos de 32 × 32 para cobrir áreas de dois por dois blocos. Conferi areia, praia e neve em primeira pessoa e a descida com luz baixa em retrato. A sombra do herói agora alcança a marca da sola.
8. **Personalidade.** A pausa curiosa e a meia-volta apressada precedem a fuga. Mantive o breve relincho sem outra exclamação na tela.
9. **Fluidez.** A postura é temporária, com desenho simplificado para filhotes, sustos de dano e animais distantes. Nas sementes 4457, 18100 e 917006, uma prova de CPU com 12 animais próximos e 28 distantes manteve os 28 sem animação de apoio. Em 300 iterações por mundo após aquecer, as medianas de simulação e preparação das instâncias foram 0,4, 0,4 e 0,2 ms, respectivamente. A prova exclui o desenho da GPU e não representa FPS.

## Testes e limites

- No HTML final, Chromium com WebGL por software, `AMOSTRA_RAPIDA=1` e `verificar.cjs` passaram, incluindo 300 minas, 3.072 colunas em divisas, contato do machado, apoio dos cascos, forja, salto, guilda e dez ensaios sem alterar o armazenamento. Na primeira versão desta rodada também passaram `verificar-camera.cjs` e `verificar-pesca.cjs` com mouse e toque simulado, antes do ajuste de repouso e das texturas finais. A execução intermediária de verificação geral foi substituída pela do HTML final. Sintaxe e integridade dos dois pacotes conferidas. O IPA arm64 sem assinatura contém o mesmo HTML do ZIP.
- Em primeira pessoa, 480 × 270, distância 18, cavalo preparado na passagem de 4457. Após aquecimento, a mediana de 20 intervalos reais do navegador foi 1.100 ms com a regressão concorrente e 300 ms na repetição isolada. O cavalo continuou ativo e a cena terminou com 19 marcas e nenhum erro WebGL nas duas execuções. O custo de renderização continua alto neste ambiente.
- A validação visual permanece aberta. Conferir em GPU física, iPhone, escarpas mais altas, viradas em espaços estreitos, filhotes e transição para o modelo distante. O desenho próximo foi inspecionado em sequência no cavalo. Para as demais espécies, conferi poses, geometria e capturas em retrato. Falta rever o movimento contínuo de cada uma em aparelho real, especialmente no sono e em situações de dano. Não instalei o IPA.

# Maré de Cacau · Escuta

Base `c0f22ca` da linha de testes. Alterações em `dist/mares`. Sem mudança de gerador, inventário, campanha, guilda ou formato do save. O estado de escuta é transitório e não mantém animais de setores descarregados em memória.

## Como conferir

Na geração 10 de **4457**, perto de 10h08, aproxime-se sem correr de (382, 198). Mire no ipê em (381, 198). Há duas ovelhas perto de (380, 203) quando o grupo surge. A posição posterior depende da movimentação dos animais. Dê um soco com o clique esquerdo e solte depois do contato. Selecione um machado de pedra e segure até o tronco quebrar. No celular use o botão de ataque. Compare com a mesma cena em uma nova partida, só com o machado. Evite segurar uma isca. Gire a câmera para ver as orelhas, as patas e a direção da fuga. Use **V** ou segure a lupa para observar a mata em primeira pessoa.

## Revisão da seção 11.9

1. **Peso.** O corpo se volta para o tronco e a capa acompanha a inclinação. As ovelhas param, giram com passos curtos e só depois ganham velocidade.
2. **Intenção e recuperação.** Na sequência gravada o soco não alcançou o par com o som. O primeiro golpe do machado interrompeu o movimento das duas ovelhas. A ruptura prolongou a atenção. Elas iniciaram o giro em quadros consecutivos e saíram do estado de fuga depois de cerca de 1,2 s.
3. **Contato.** O sinal sai de um impacto válido no bloco. O teste de dois golpes de machado confirma ausência de reação na preparação, escuta antes da fuga, afastamento de mais de um bloco sem ferir o animal observado e fim da reação nas duas ovelhas. Também verifica o vínculo.
4. **Efeitos.** As lascas, o balanço do ipê e a queda de folhas indicam a origem do ruído. Uma copa cobria parte do golpe no primeiro ângulo. Repeti o corte a partir do lado aberto da clareira.
5. **Som.** Madeira e folhas aos 0,45, 1,10 e 1,60 s de simulação. Um balido aos 1,825 s. O áudio usa os efeitos do próprio jogo gerados em repetição separada da cena, com ganho de 2×. Falta escutar a mistura num aparelho.
6. **Expressão.** Cabeça levantada, rotação em direção ao tronco, orelhas erguidas e pausa na mastigação do pasto. O olhar é pequeno na vista elevada. Falta conferir de perto os olhos de cada espécie.
7. **Ambiente.** O som considera o desnível e a força de quebra. A reação não simula a propagação acústica por paredes. O descarte de setores preserva as sombras que podem entrar no campo da câmera.
8. **Personalidade.** A primeira ovelha já inicia a volta enquanto a segunda ainda observa. As duas se separam na corrida sem precisar de outro balão ou susto cômico.
9. **Fluidez.** A cena usa posições e machado preparados, passos de 25 ms e uma captura a cada dois passos. O vídeo de 78 quadros a 20 quadros/s serve para observar as poses. A medição em tempo real é separada.

## Testes e pendências

- A 520 × 294, com sombra de 512, oito comparações em 4457 produziram PNGs idênticos com e sem descarte. Quatro tomadas na vista elevada e quatro em primeira pessoa, entre 8h e 22h. Foram excluídos de 1 a 3 dos 25 setores na vista elevada e de 6 a 14 dos 36 em primeira pessoa.
- Em 18100, geração 7, perto de (−127, −289), distância 18 e câmera em primeira pessoa a 480 × 270, a passagem principal manteve 22 lotes e 5.989 instâncias de terreno. A passagem de sombras caiu de 35 lotes e 10.534 instâncias para 29 e 8.728. A imagem com sombra de 1.024 ficou igual à da base. A resolução automática reduz detalhe em telas menores.
- Prova separada com pares preparados de galinhas, patos, vacas, cavalos, burros, porcos e ovelhas na mesma posição. Os pares reagiram e as trocas entre mapas de 512, 768 e 1.024 mantiveram três texturas reportadas pelo renderizador e zero erros WebGL. Somente as ovelhas tiveram a sequência inteira inspecionada.
- Chromium com `AMOSTRA_RAPIDA=1` no HTML empacotado. Passaram `verificar.cjs`, `verificar-camera.cjs` e `verificar-pesca.cjs`. Incluem 300 minas, 12 leitos, 3.072 colunas de terreno, corte, preservação do salvamento nos dez ensaios, forja, navegação, mochila, construção, capas, nado e pesca. A câmera e a pesca usaram mouse e toque emulado. Integridade de ZIP e IPA arm64 sem assinatura conferida. O HTML do aplicativo coincide com o do teste.
- Corte em primeira pessoa na mesma árvore de 18100, sem testes concorrentes. Após aquecimento, 12 intervalos de quadro por versão com o relógio do navegador. A mediana passou de 541,5 ms em Copas para 442 ms em Escuta. Três impactos em ambas, resistência de sete a quatro e nenhum erro WebGL. A amostra é curta e o renderizador por software continua muito lento.

**Próxima revisão.** Conferir nitidez das sombras e estabilidade em movimento em GPU física. Avaliar contato das patas nos giros, olhos e reações das outras espécies em terreno irregular, som no aparelho e legibilidade no celular. A validação visual permanece aberta. O IPA não foi instalado em iPhone.

# Maré de Cacau · Copas

Base `7ad6786` na linha de testes. Alterações somente em `dist/mares`. Mantidos os geradores, o formato do salvamento, os drops, as regras de mineração, a navegação manual, a guilda, os personagens e os finais.

## Conferência na partida

- Na geração 10 de **4457**, aproxime-se do ipê em (381, 198) pelo lado leste. Espere um soco acertar a casca, solte e observe o tronco voltar à posição. Repita com o machado. Gire a câmera e use **V** ou segure a lupa para alternar a vista. Ao baixar a câmera, as folhas à frente do personagem devem manter a cor.
- Na geração 10 de **917006**, olhe para leste de (−305, −288). Mire no chão de (−304, −288) com a mão livre. Segure o clique esquerdo ou mantenha o toque. A dica identifica grama, indica o progresso a cada impacto e passa a identificar terra ao abrir o rebaixo. Teste também uma rocha com ferramenta inadequada. A indicação de coleta respeita a categoria e o nível. Uma receita fixada ou destino manual conserva a prioridade.
- Na câmera elevada, o círculo translúcido depende da oclusão total. O teste de profundidade é assíncrono. Ao mudar o ângulo, o enquadramento, o mundo ou o terreno, a leitura anterior deixa de valer. Durante giros contínuos ou deslocamentos rápidos o círculo pode aguardar uma nova leitura estável.

## Revisão da seção 11.9

1. **Peso.** Observei o avanço em direção ao tronco, a inclinação do chapéu e a capa abrindo atrás do corpo. O machado de pedra produziu mais deslocamento na copa que o soco.
2. **Intenção e recuperação.** Os braços alternam nos socos. A árvore oscila por até 0,42 s. O teste compara todas as matrizes da árvore com a pose de repouso, inclusive após o início do soco seguinte.
3. **Contato.** Aos 275 ms do primeiro soco do ensaio de câmera não havia lascas nem balanço. Aos 300 ms houve contato, lascas e duas folhas. A resistência passou de sete para seis, com 14% de progresso visível. A prova termina com três troncos coletados.
4. **Efeitos.** A árvore atingida responde ao redor do pé, mantendo os galhos unidos e o vento nas folhas. O ensaio do ipê chegou a doze folhas simultâneas. As cores saem da própria copa. O indicador de fratura e a mira usam o mesmo alvo na câmera elevada e nos olhos do personagem.
5. **Som.** Os eventos de madeira e folhagem do ipê coincidiram em 0,45, 1,10 e 1,60 s. Para o vídeo, os efeitos foram gerados numa segunda execução com a mesma sequência e ganho de reprodução de 2×. A captura inicial de áudio sem recompor os setores não reproduziu as folhas. Repeti com a árvore montada. Falta escuta crítica da mistura no aparelho.
6. **Expressão.** A postura e o movimento da cabeça são legíveis. O rosto fica pequeno na tomada lateral e parcialmente encoberto pelo chapéu. Não aprovei a leitura facial de perto.
7. **Ambiente.** A correção da névoa preserva o verde em primeiro plano e mantém o limite de desenho. A consulta de visibilidade usa a vista atual. Testei o giro em 18100 e um anteparo controlado em 4457. Na primeira versão do ensaio avulso, um lote vazio sem cores causou erro WebGL. A prova permanente preenche o obstáculo antes de desenhar e verifica o estado WebGL.
8. **Humor.** Mantida a reação ocasional de dor em sequências de socos. O corte curto do vídeo não alcança o quinto soco. As ovelhas atravessam a tomada naturalmente.
9. **Fluidez.** Apenas a faixa de instâncias da árvore atingida recebe a rotação. Não se reconstrói a mata por quadro. Em primeira pessoa, a 480 × 270, em 18100, geração 7, distância 18, houve três contatos e nenhum erro WebGL. Com a regressão geral rodando em paralelo, os 12 intervalos após aquecimento tiveram mediana de 1.291,5 ms por quadro. Renderização por software muito lenta. O vídeo de 60 quadros em três segundos usa passos de simulação fixos e posição e machado preparados para a cena. Sua cadência não mede o desempenho real.

Na repetição isolada da mesma cena, em (−127, −289), as medianas de 12 intervalos foram de 475 ms na base e 450 ms em Copas. As duas tiveram três impactos, com resistência de 7 a 4. A amostra é curta demais para afirmar ganho de velocidade e o custo ainda é alto no renderizador por software.

## Verificação e pendências

- Passaram `node --check` nos sete arquivos de código e teste, `git diff --check` e os testes offline no Chromium com `CHROMIUM=/usr/bin/chromium`. Execute `AMOSTRA_RAPIDA=1 node verificar.cjs /tmp/copa/jogo.html`, `node verificar-camera.cjs /tmp/copa/jogo.html` e `node verificar-pesca.cjs /tmp/copa/jogo.html` com o caminho do HTML extraído do ZIP.
- A regressão geral cobriu 300 minas, 12 leitos, 3.072 colunas de superfície, a sobrevivência sem kit e os dez ensaios sem alterar a gravação. O teste de câmera cobriu mouse e toque emulado, dica de diamante com machado de diamante e picaretas de madeira e ferro, giro de 90°, cobertura parcial e remoção do anteparo. Conferi as sequências do corte quadro a quadro. A tomada do ipê usa o estado de ataque do jogo. A prova de entrada por mouse e toque é separada.
- Conferi a integridade do ZIP e do IPA arm64 sem assinatura e a igualdade do HTML empacotado com o testado. Falta testar a instalação e a fluidez em iPhone, comparar a leitura do rosto em contraluz e conferir a resposta do visor correndo sob árvores em aparelhos lentos. Na próxima revisão, medir o custo da sombra e dos setores visíveis na perspectiva baixa antes de ampliar a densidade da mata.

# Maré de Cacau · Clareiras

Base `a63ee8f`, apenas na linha de testes. A geometria da superfície acompanha os desníveis visíveis a partir da geração 5. A montagem de cada setor usa uma reserva compartilhada de 4.608 cubos e guarda somente as instâncias usadas. Nenhuma alteração no formato do save, nas colisões, na navegação manual, na história, na guilda ou nos finais.

## Como conferir

- Na geração 10, inicie a semente **4457** sem partida anterior. Perto de (388, 203), olhe para noroeste. Ande entre as flores, pare e use **V** ou segure a lupa para olhar de perto. Compare as folhas estreitas com os recortes das copas. Gire para ver se a sombra acompanha as plantas.
- Na semente **917006**, geração 10, em (−305, −288), vire para leste e mire no chão de (−304, −288). Com um espaço vazio selecionado, segure o ataque até a primeira quebra. Confira a borda da terra, o bloco solto e a depressão após recarregar. São coordenadas de teste, sem viagem automática.

## Revisão da seção 11.9

- **Peso e intenção.** Da Roça acelera a pé e a capa assenta ao parar. A primeira pessoa conserva o movimento da mão e o horizonte estável. A relva se inclina para fora da passada. O vento atua mais no topo e tem efeito mínimo junto ao solo.
- **Contato e efeitos.** A raiz fica no chão. A altura de cada peça orienta a dobra do caule, das pétalas e do miolo no mesmo shader usado pelo passe de sombras. De longe, as partes encolhem em conjunto. No teste de escavação às 16h, três golpes de mãos vazias reduziram a cota de 2,75 para 2,25. A captura mostrou o aviso “CRACK!” e a queda de um bloco de grama. O rebaixo e um único item no chão persistiram na recarga.
- **Som, expressão e humor.** Mantidos os passos, o impacto da escavação e os gestos dos atores. Sem som extra a cada folha. Uma ovelha chegou a ocupar parte da vista baixa. Sem piada forçada nem mudança facial por atravessar plantas. A distância não permite aprovar as expressões e falta escuta crítica.
- **Ambiente e transições.** Conferi o campo, a mata de cacau, a luz baixa da serra e o mar sob chuva. No toque emulado a dica inicial do tronco continuou visível durante a escavação em solo. Rever a prioridade dessa dica. Faltam conferir a oclusão total e parcial em mais ângulos e a caminhada prolongada em aparelho físico.
- **Custo.** Na mata de 18100, geração 7, às 10h em (−127, −289), distância 18 e janela de 800 × 450, os mesmos 36 setores passaram de 14.692 para 10.845 cubos. Os três atributos de instância somavam 13.934.592 bytes. Agora somam 910.980 bytes mais 387.072 da reserva de montagem. A conta exclui os demais dados, o navegador e a memória da GPU.
- **Fluidez.** Na mesma posição, cortando em primeira pessoa a 480 × 270, medi 12 intervalos do relógio de animação após aquecimento por versão. A mediana passou de 1.350 para 683,5 ms por quadro. Nos dois casos houve três impactos e a resistência foi de 7 a 4. Houve outras tarefas no ambiente durante a comparação. A amostra curta com renderização por software não permite estimar FPS no celular. A execução local segue lenta.

## Provas e limites

- Testes offline no Chromium com `CHROMIUM=/usr/bin/chromium`. Passaram `AMOSTRA_RAPIDA=1 node verificar.cjs /tmp/clareira/final.html`, `node verificar-camera.cjs /tmp/clareira/final.html` e `node verificar-pesca.cjs /tmp/clareira/final.html`. A regressão geral incluiu 300 minas, 12 leitos de rio, 3.072 colunas em três sementes e dez ensaios sem alterar a gravação. O novo teste confere as matrizes dos setores, a continuidade das paredes e a reconstrução na divisa após descarregar a área. O primeiro ensaio avulso não encontrou uma divisa negativa na área escolhida. O caso reproduzível usa 917006 em (−304, −288).
- Na tomada de escavação em 844 × 390, a posição e a mira foram preparadas e o ataque mantido pelo estado de entrada do jogo, sem conceder ferramentas. A prova separada da câmera exercitou eventos de mouse e toque emulado. Nenhum teste em telefone físico.
- Inspecionei 72 quadros em 672 × 378 na semente 4457. Duas caminhadas com pausa, uma na vista elevada e outra à altura dos olhos, entre as ovelhas e as flores. O vídeo reúne imagens do jogo sem HUD nem áudio, com passos controlados de 50 ms. Em mais 18 quadros com vento local fixado em 1, às 17h18 e por volta das 22h, o miolo e as pétalas acompanharam a inclinação da haste. O relógio foi preparado e a câmera ficou parada nessa sequência. Falta comprovar o movimento em velocidade normal.
- `node --check` e `git diff --check` passaram. ZIP offline e IPA arm64 sem assinatura conferidos por integridade e comparação byte a byte do HTML com a versão testada. A campanha oficial ficou intacta.

# Maré de Cacau · Entalhes

Continuação de `376959b` na branch de testes. A revisão se concentra no contato da mão com a superfície. Não altera receitas, resistência, alcance, economia, terreno salvo, história, finais ou a guilda.

## Como conferir

- Em um mundo com interação direta, aperte **V** no PC ou segure a **lupa** no celular. Fique a um bloco de um tronco e escolha um espaço vazio. Mantenha o botão esquerdo ou a espada de madeira da interface de toque pressionado. Observe a troca de punhos. Solte e mire de novo sem destruir a árvore. A marca do último contato continua na casca durante a sessão. Repita com um machado e, diante de uma rocha, com uma picareta.
- Prova reproduzível da câmera com `CHROMIUM=/usr/bin/chromium node verificar-camera.cjs caminho-do-html`. Na geração 7, semente 18100, por volta das 10h09, Da Roça anda a oeste até aproximadamente (−127, −289) e atinge a árvore em (−128, −289). A versão do gerador importa. Criar hoje a mesma semente no menu utiliza a geração 10.
- Na geração 10, semente 917006, o ensaio de picareta usa a posição (−300, −282) e a rocha ao norte. O teste visual prepara a posição, a hora e a ferramenta de pedra. A regressão de corte, coleta e construção com mouse e toque começa sem materiais concedidos.

## Revisão da seção 11.9

- **Peso e intenção.** Alternância de socos livres e preparação mais lateral com o machado. A picareta parte de uma posição mais alta. O punho avança, recua conforme a resistência e volta ao repouso sem girar a lente. A projeção corrige a pose em primeira pessoa. Na elevada continua o gesto de corpo inteiro.
- **Contato.** A seleção mantém a tolerância original. Uma segunda consulta por pancada testa os volumes do modelo na coluna selecionada. Se o raio passar ao lado, usa a direção da mão para o centro do recurso. Em galerias internas e sem malha pronta, fica a marca anterior aproximada. A batida continua aos 48% do gesto. A prova de corte verificou a ausência de lascas aos 275 ms e a presença aos 300 ms.
- **Efeitos e ambiente.** As lascas seguem a normal da superfície e diminuem perto dos olhos. As fissuras acompanham a face, inclusive na base dos troncos. A última marca é transitória. Só a resistência restante já fazia parte da gravação e continua persistente. Ao recarregar, a localização exata da fenda será redefinida no próximo golpe.
- **Som, expressão e humor.** Mantidos o timbre do material no contato, a expressão de esforço externa e o “Ai!” ocasional ao insistir com as mãos. Em primeira pessoa não se vê o rosto. Faltam escuta crítica e revisão do timing cômico em aparelho físico.
- **Transições e custo.** O índice de cada setor ocupa 65 inteiros de 16 bits (130 bytes de dados) e acompanha o descarregamento do lote. O teste geométrico percorreu os recursos naturais no quadrado de 17 × 17 em torno do nascimento em 917006, 18100 e 4457, geração 10. Foram 21, 21 e 6 alvos, respectivamente. Em oito direções a 1,4 bloco de cada alvo, 384 de 384 pontos retornaram à face de um cubo após descontar os 0,012 bloco da marca. É uma prova de geometria com posição controlada. Não mede a chegada a pé a cada recurso.

## Verificação e limites

- No HTML offline com Chromium, `verificar-camera.cjs` passou com mouse e toque emulado em 844 × 390. Além das quatro faces e dos punhos alternados, o teste cobre o corte, a coleta de três troncos, a mochila, o uso de um tronco na construção, a rotação, o zoom e as preferências. `verificar-pesca.cjs` passou com mochila cheia, queda, coleta após recarga, interrupção, nado e limite de ondas. `AMOSTRA_RAPIDA=1 node verificar.cjs /tmp/vento2/jogo.html` terminou com “Jornada 3D aprovada”, incluindo dez ensaios sem gravar. Conferidos os scripts alterados com `node --check`.
- Inspeção com os shaders ativos. Comparei o enquadramento anterior e o corrigido e revisei 84 quadros da árvore de 18100. Dois socos e dois golpes com machado de pedra, desde o repouso até a quebra. O vídeo sem HUD e sem áudio usa passos controlados de 30 ms. Na rocha de 917006 conferi a picareta às 17h, recuperação às 22h e vista elevada. Ainda falta conferir contraluz, sombras e repetição em túneis e sob tetos baixos.
- Em uma medição separada do corte com o relógio real do Chromium, renderização por software, 480 × 270 e distância 18, os 12 intervalos após aquecimento variaram de 1.133 a 1.217 ms, média de 1.175 ms por quadro. Houve três contatos, resistência de 7 para 4 e nenhum erro WebGL. A execução foi lenta demais para avaliar conforto. Medir em GPU física, incluindo iPhone, antes de aprovar a fluidez. O vídeo não representa a taxa de quadros medida.
- ZIP e IPA arm64 sem assinatura passaram na verificação de integridade e contêm o mesmo HTML do teste. Sem instalação em iOS. Nenhuma publicação oficial.

# Maré de Cacau · Braçadas e cardumes

Continuação de `2b8f7d2` na linha de testes. A geração do terreno e as chaves de salvamento permanecem as mesmas. Mantidos os finais, a guilda, a navegação manual e a câmera elevada como vista inicial.

## Como conferir

- Em um mundo com interação direta (geração 6 em diante), entre na água e pressione **V** no PC ou segure a **lupa** no toque. Aproxime-se de um peixe, enquadre-o e dê um clique esquerdo ou toque curto na espada. A vara aparece durante o lançamento. A mira favorece o peixe mais alinhado entre os visíveis num raio de 3,35 blocos. Na vista elevada vale o mais próximo.
- Nade perto do cardume, pare e alterne a perspectiva. Experimente desligar o balanço da mão em **Ambiente e conforto**. A costa da prova fica em (−750, 480) na semente 917006, geração 10. A posição e o horário foram preparados nos testes. A viagem até lá não fez parte da prova.
- O contato válido marca 55 segundos para o reaparecimento. As variações de cor compartilham o ingrediente de cozinha e o ícone azul. Nas partidas anteriores à geração 6 a captura continua registrada no início do gesto.

## Revisão da seção 11.9

- **Peso e intenção.** Os braços alternam a puxada no mesmo ciclo usado pelos ombros da vista elevada. A mão sai do repouso, ergue a vara, lança, recolhe e retorna ao nado. A lente permanece estável. A capa continua visível de fora.
- **Contato e efeitos.** A linha parte da projeção da ponteira. A boia dispara o contato a 42% de 0,91 s. O jogo verifica outra vez água, distância e obstrução. Corrigi uma barreira falsa nos rios, onde a altura de apoio de construções salvas ficava acima do leito. Os anéis duram 0,69 s. Na segunda captura do quadro 49 as gotas próximas deixaram de ocupar a área das mãos.
- **Som.** Vento no lançamento, respingo na captura, som curto para a entrada alternada das mãos com o volume de ambiente. Falta escuta crítica em aparelho.
- **Expressão e humor.** Os peixes agitam a cauda e se afastam da passagem rápida. A captura mantém a cor e oscila com a linha. Sem gag nem texto sobre o rosto durante a mira. O rosto do protagonista fica fora do campo em primeira pessoa. Revisar as expressões na vista externa.
- **Ambiente.** No oceano, algas em manchas e corais em águas quentes seguem o fundo. O cardume preserva sua posição quando setores adjacentes renovam a lista. A vegetação é parte do lote de terreno. O modelo do peixe perde detalhes à distância.
- **Transições e custo.** Até três anéis por vez no shader da água. A simulação de fuga fica limitada à vizinhança. Conferidos os quadros de lançamento, contato e retorno, a vista elevada e o toque emulado em 844 × 390, inclusive à noite. Sem aprovação final da fluidez, da ocultação parcial em todas as margens ou do conforto em iPhone físico.

## Verificação

- `CHROMIUM=/usr/bin/chromium node verificar-pesca.cjs /tmp/vela/final.html` passou no HTML offline. Aos 380 ms não havia item. Aos 390 ms havia um peixe na mochila com o mouse ou uma queda física com a mochila cheia no toque. Nesse segundo teste, a carga de pedras foi preparada para ocupar os 36 espaços. Após recarregar e liberar uma pilha, houve uma única coleta. O teste verificou também o alvo atrás da câmera, a interrupção antes do contato, o limite de ondas e a recuperação. A primeira tentativa de provar o leito do rio abriu a gravação da geração 10. O ensaio corrigido usa outra origem isolada para a geração 6 da mesma semente.
- `verificar-camera.cjs` passou em Chromium com mouse e toque, incluindo giro, corte de árvore, coleta, construção, retorno à câmera elevada, preferências e entrada no rio pelo PC. A última alteração visual depois dessa rodada limitou o tamanho aparente dos respingos em primeira pessoa. A gravação e a prova de pesca foram repetidas com o limite aplicado.
- O HTML do ZIP e o do IPA de testes são idênticos ao usado para a gravação final. O empacotador verificou o contêiner arm64 sem assinatura. Não houve instalação em dispositivo.

- A regressão geral com `AMOSTRA_RAPIDA=1 CHROMIUM=/usr/bin/chromium node verificar.cjs /tmp/vela/final.html` passou na montagem anterior ao ajuste das gotas. Resultado “Jornada 3D aprovada”, incluindo os dez ensaios com armazenamento inalterado. A opção reduz a frequência de desenho na sala de ensaios. A prova de pesca e as capturas finais rodaram com o ajuste.
- Em execução com o relógio real de Chromium e SwiftShader a 640 × 360, medi 28 intervalos de requestAnimationFrame depois do aquecimento, lançando a vara e nadando no mesmo trecho. Média de 292 ms no ZIP Horizonte e 290 ms nesta versão, cerca de 3,4 quadros/s nas duas. Ambas chegaram a Z 485,10 com um peixe e sem erro WebGL. O ambiente por software ficou lento e a amostra curta não demonstra ganho. O vídeo a 20 quadros/s foi montado com relógio controlado. Próximos testes em GPU física, margem estreita, embarque durante o lançamento e passagem sob folhagem.

# Maré de Cacau · Horizonte

Continuação de `8d0f8f1` na linha de testes. Nenhuma troca de gerador. Partidas com interação direta (geração 6 em diante) começam a sessão na câmera elevada. Os controles clássicos das anteriores e a sala de ensaios permanecem separados.

## Como conferir

- PC — V troca a perspectiva, Z aproxima, o mouse orienta a mira em primeira pessoa. Esc libera o ponteiro e um clique no cenário recupera a captura se o navegador permitir. Na vista elevada ou sem captura, arraste com o botão central ou Alt e o esquerdo.
- Toque — arraste no cenário para orientar a câmera. Segure a lupa por cerca de meio segundo para trocar a vista. Um toque curto aproxima. Aponte a cruz para o tronco, segure a espada e caminhe até o recurso. Toque brevemente no cenário para usar o item na mira.
- A pausa permite alternar e restaurar a câmera. Em **Ambiente e conforto**, teste sensibilidade de 55 a 165%, ângulo vertical de 60°, 72°, 82° ou 90° e balanço da mão em 55%, integral ou desligado. As preferências ficam no mundo. O rumo e a perspectiva voltam ao padrão ao carregar.
- Em 1234, procure uma vista aberta para oeste ao entardecer. Observe as nuvens, a entrada das estrelas, a fase da Lua indicada no caderno e a faixa de reflexo na água. No subsolo há teto e neblina próprios. A primeira pessoa exibe a vizinhança conectada em vez da superfície sobre a galeria.

## Revisão jogável e seção 11.9

- Em Chromium offline, `verificar-camera.cjs` percorre a mesma rota com mouse e toque emulado em 844 × 390. Na semente 18100, geração 7, sem conceder material, uma rotação para oeste e movimento para frente enquadram a árvore. Mantendo o golpe, a árvore quebra. A aproximação rende três troncos. Abrir e fechar a mochila interrompe entradas do mundo. A construção na face superior à frente consome um tronco. O teste recarrega os dois restantes, campo de 82°, sensibilidade de 135% e balanço desligado. Confere ainda o zoom intermediário e as duas perspectivas.
- O primeiro teste de entrada no rio usou por engano a geografia atual, onde o trecho era seco. A margem da regressão de 917006 pertence à geração 6. Com a versão correta, a aproximação pela margem leva ao nado. Na inspeção separada do oceano da versão 10, a primeira altura expôs o fundo indevidamente. Corrigida a posição vertical e conferido o reflexo ao poente.
- O ensaio geral encontrou um teste que cobrava cantaria do gerador 4. Agora verifica que essas receitas mais recentes permaneçam indisponíveis nesse mundo. Ao trocar a vista, lotes vazios da masmorra eram reativados sem cores. A restrição a lotes com instâncias resolveu o erro WebGL 1282 reproduzido na jornada antiga.
- **Peso, intenção e contato** — a mão acompanha o passo e o avanço do golpe, sem inclinar o horizonte. A mira central e a caixa da face governam a interação. O ensaio comprova contato lógico, coleta e débito. Conferir a distância aparente da ponta de cada ferramenta e a recuperação em movimento contínuo.
- **Efeitos e ambiente** — céu e água compartilham a névoa. O Sol e a Lua orientam luz e reflexo. Nuvens altas e baixas se deslocam em ritmos diferentes. A câmera de nado acompanha a transição da postura. Capturas com hora e posição preparadas em `PESQUISA.md`.
- **Som, expressão e humor** — preservados os eventos de impacto e ambiente, sem escuta crítica nesta rodada. O rosto do protagonista sai do campo em primeira pessoa. As conversas voltam à câmera externa. A alternância de expressões nas cenas ainda exige revisão em movimento. Nenhuma gag nova durante a mira.
- **Desempenho** — um cubo para o céu, uma textura de densidade compartilhada e um passe para a mão. A visão frontal pode desenhar mais setores que a elevada. A amostragem com WebGL por software serve para detectar erros e examinar quadros. Faltam medições de fluidez, avaliação de enjoo e testes em iPhone físico. Revisar folhagens a curta distância, giro em túneis e a passagem pelas entradas abertas. O acabamento visual continua em revisão.

## Verificação do pacote

- No HTML final, `CHROMIUM=/usr/bin/chromium node verificar-camera.cjs /tmp/olhar/mar.html` passou com mouse e toque emulado. O trecho do rio registrou os olhos acima das cristas em 18 passos consecutivos desde a margem. A pausa, o retorno à vista elevada e a orientação independente dos controles clássicos permanecem disponíveis.
- `AMOSTRA_RAPIDA=1 CHROMIUM=/usr/bin/chromium node verificar.cjs /tmp/olhar/mar.html` terminou com “Jornada 3D aprovada”, inclusive os dez ensaios sem alterar a gravação. A amostragem reduz a frequência de desenho nos ensaios. As rotas de toque e de controles também foram executadas na montagem anterior ao refinamento do céu.
- ZIP offline e IPA arm64 sem assinatura tiveram integridade conferida e HTML comparado byte a byte com o testado. Vídeo acelerado de 37 amostras da cena 1234 em 640 × 360, sem HUD ou som, pela câmera do próprio jogo. Posição, hora e clima controlados para inspeção. Nenhum dos pacotes foi publicado como lançamento.

# Maré de Cacau · Chapadas e cantaria

Revisão sobre `c0431f6`. Na pausa, abrir uma semente inédita para usar o gerador 10. A semente 1234 começa perto do arenito, a noroeste do ponto de chegada. As partidas anteriores mantêm sua versão e as receitas já aprendidas conservam os identificadores.

- Chapadas em terreno quente e seco, com platôs separados por sulcos, camadas dobradas de arenito de mel e rubro e afloramentos de ardósia nas serras. Os canais e o centro das vilas ficam livres. A rocha exposta deixa de aceitar plantio. A picareta de madeira já serve para colher os três materiais.
- Na grade pessoal 2 × 2, quatro blocos iguais rendem quatro de cantaria de mel, tijolos rubros ou placas de ardósia. Para a Rosácea do cais, use mel e ardósia na primeira linha e inverta a segunda. Para a Trama de cacau, comece com rubro e mel. As peças podem ser colocadas e recuperadas.
- Galerias secundárias procuram uma direção com saída apoiada e cobertura. Sem eixo viável, preserva-se o recanto sem esse túnel opcional. O piso acompanha o desnível e a lateral fecha até a cota vizinha. A correção do alfa do visor também preserva a rocha atrás do protagonista em oclusão total. A copa permanece inteira.

## Ensaios e seção 11.9

- Chromium automatizado no HTML offline. Em `verificar-controles.cjs`, sementes 912300 a 912309, amostra de 21.780 colunas em divisas, inclusive negativas, geradas em duas ordens. As duas leituras coincidiram. Apareceram 23 biomas, 1.199 colunas de ardósia, 499 de rubro e 209 de mel. Teste de movimento com partida preparada na boca de cada uma das 50 minas de vila. Em 70813, conferência geométrica do eixo de 32 galerias secundárias em 121 distritos. Esta última conta verifica os pisos, sem percorrer a pé cada ramificação.
- Na partida nova 70813, sem conceder recursos ou mudar a posição por código, o percurso chegou a quatro peças equipadas, 24 ferros gastos e 39% de defesa após recarga. Em 71881, uma gravação na versão 9 manteve a chegada, as vilas e a amostra de terreno.
- Em 1234, (−255, −23), com posição, ferramentas e materiais de fabricação preparados, dois impactos de picareta de madeira produziram um arenito. O deslocamento curto recolheu a peça. Doze golpes de machado de diamante não deram recurso. As cinco receitas no livro consumiram quatro unidades cada, sem fechar a mochila. Após colocar cantaria e recarregar, sobraram três, duas escavações e a obra. Ao desmontá-la com a picareta caiu exatamente uma cantaria.
- Inspeção de dia, câmera elevada, golpe em direção leste. O tronco acompanha o arco da picareta, recua entre contatos e volta ao repouso. A capa oscila no intervalo. As lascas precedem a queda do bloco. A durabilidade baixou de 36 para 35 e 34 nos contatos. O jogo dispara som de pedra a cada impacto e “CRACK!” ao romper. Removido o ruído de madeira sobreposto ao desmontar as peças novas. Mantidas a expressão de esforço e a reação de dor ocasional reservada aos socos em troncos. Sem piada extra a cada golpe repetido.
- As colunas das encostas usam duas instâncias por célula de afloramento e faixas calculadas no shader. O atlas passou de 256 × 256 para 256 × 512, com desenhos de 16 × 16 e miniaturas em cache. Os eixos de galeria são calculados por distrito. O visor restaurou o alfa e o WebGL não reportou erro nas três cenas de comparação.
- Na montagem de um piso 5 × 5 em (−370, 58) na semente 1234, duas células estavam ocupadas pela fauna. Foram colocadas e debitadas 23 peças. Repetindo com o espaço livre, foram colocadas e debitadas 25. Cena preparada por código com materiais e posição de obra para inspecionar as juntas, as cores, a peça na mão e a barra.
- `verificar-toque.cjs` passou em dez formatos, incluindo dois dedos, corrida, salto, dash, cautela, escalada, construção e perfis de posição. A verificação integral dos controles precedeu os últimos ajustes de alfa e de solo cultivável. O pacote final repetiu os trechos de dez sementes, galerias secundárias, versão 9, extração, receitas, obra e desmontagem. ZIP e IPA ARM64 sem assinatura passaram na verificação de integridade. O HTML de ambos confere byte a byte.
- `AMOSTRA_RAPIDA=1 CHROMIUM=/usr/bin/chromium node verificar.cjs` aprovou a jornada 3D e os dez ensaios sem gravar. Essa execução começou antes dos ajustes nas galerias secundárias, no visor e no solo. As verificações específicas acima complementam a regressão.
- Próxima revisão visual ainda aberta. Em 1234 a copa por vezes deixa só uma fração do herói à vista, o que mantém o visor desligado. Faltam observar o movimento contínuo em aparelho, fisionomia em aproximação, sincronia do áudio, chuva, leitura noturna e desempenho prolongado. Simulação em passos fixos e WebGL por software não medem fluidez em celular. Não houve instalação em iOS nem repetição integral de todos os finais.

# Maré de Cacau · Manobras no toque e corrida com dois toques

Revisão sobre `d021e22`. Mundos com interação direta em telas de toque ganham pulo contextual, agachamento e dash junto à espada. O mapa, a lupa e a pausa ficam na fileira superior. Pausa → Posição dos botões permite arrastar as quatro ações individualmente. O editor mantém coordenadas fracionárias para que o centro não mude na recarga. Se uma posição antiga ocupa o lugar de um novo comando, o jogo procura um espaço livre para o botão automático sem sobrescrever o perfil.

- Toque brevemente no joystick e volte a tocar em até 300 ms. Arraste no segundo toque ou dê dois toques no centro e depois indique a direção. O losango verde indica corrida. Soltar após o deslocamento, cancelar ou perder o foco limpa o gesto. A borda continua acionando corrida. Um movimento com outro dedo acionando pulo, dash ou agachamento não inicia uma sequência dupla por engano.
- A seta para cima salta ou sobe uma borda alcançável. As setas duplas dão o impulso e escurecem durante a recarga. A seta para baixo alterna a cautela, com moldura acesa e losango achatado. A cautela também permite posicionar o bloco sobre uma estação. Preservados o formato dos mundos e os comandos do teclado e das partidas clássicas.

## Ensaios e seção 11.9

- No HTML offline, Chromium com eventos de toque e simulação a 40 passos por segundo, semente 70813, planície inicial entre 10h08 e 10h21. Da Roça sem ferramenta, câmera elevada. Após a diagonal para baixo e à direita, usar o centro e deslocar o dedo 18 px à direita. Conferir ritmos de caminhada (0,67), corrida (1) e cautela (0,31). Com dois dedos, verificar impulso vertical, retorno ao chão, direção e rastro do dash, recarga, agachar até a borda do joystick, soltar e levantar. O intervalo de 360 ms ficou na caminhada. Corrigida uma corrida acidental ao retomar o direcional depois de agachar.
- Na semente 18100, repetir a quebra de madeira com a espada de toque, a coleta e a colocação de um tronco no cenário. Em ensaio separado, preparar uma borda de dois blocos a leste da origem. Avançar em diagonal para baixo e à direita, tocar na seta para cima e soltar. Depois de subir, agachar e voltar pela diagonal oposta. O herói parou no topo e desceu ao levantar.
- O salto e a escalada reutilizam o impulso, o apoio e a recuperação do corpo. A cautela baixa a postura. O dash projeta a capa, ergue poeira e mantém o “VUSH!” ocasional. Preservados os sons de vento, apoio e pouso e as expressões existentes. O teste verifica altura, contato, direção, recuperação, pausa e cancelamento. Os ajustes de sobreposição rodam ao aplicar posições, fora do ciclo de animação. Inspeção por capturas em repouso, corrida, salto, dash e cautela. A copa cobre parcialmente o herói no início desta rota. Faltam revisão em movimento contínuo, expressões de perto, sincronismo do áudio, condições noturnas, conforto dos polegares e desempenho em aparelho real.
- `verificar-toque.cjs` passou em dez tamanhos, com reposicionamento do dash, recarga, troca de orientação, perfil anterior com mapa no lugar do pulo, controles clássicos e os gestos acima. `verificar-controles.cjs` passou pela rota até a armadura de ferro e pelos atalhos do teclado. `AMOSTRA_RAPIDA=1` com `verificar.cjs` aprovou a jornada 3D, incluindo colisões, capa, combos e dez ensaios sem gravar. Os testes gerais começaram antes do último ajuste de arredondamento exclusivo do editor, coberto pelo ensaio de toque no pacote final.
- IPA de teste sem assinatura com o contêiner ARM64 descrito abaixo. CRC, ausência de assinatura e conteúdo do HTML conferidos contra o ZIP offline. Instalação e execução em iOS seguem pendentes.

# Maré de Cacau · Mochila na barra, atalhos e espada de toque

Revisão sobre `df9426d`, em `dist/mares`. O gerador, a campanha, a guilda e o formato das partidas foram preservados.

- A mochila com o desenho anterior fica no décimo quadrado da barra. Os nove demais continuam sendo os mesmos itens do inventário. A roda passa do 9 ao 1. A mochila abre sem trocar o item selecionado.
- Em Pausa → Posição dos botões, arraste o direcional, a barra inteira, os atalhos ou os indicadores. A seta dupla desloca o painel se ele cobrir um comando. Soltar em cima de outro comando desfaz o movimento. Salvar grava a orientação atual no navegador. Cancelar preserva a última disposição salva. Padrão seguido de Salvar restaura o arranjo original.
- Em Pausa → Teclas e atalhos, escolha uma ação ou espaço e pressione uma letra, número, seta, Espaço, Shift ou Ctrl. Teclas ocupadas fazem os dois comandos trocarem entre si. Esc cancela uma captura e permanece disponível para a pausa. Corrigido o cancelamento imediato da pausa pelo navegador. Os mundos clássicos mantêm o perfil anterior separado. A tecla da corrida dá o dash com um toque duplo e a do agachamento aciona o rolamento nos mundos recentes.
- Em mundos de interação direta, toque na espada de madeira para golpear. O jogo dá preferência a uma ameaça visível à frente. Segure por 260 ms para extrair um recurso ou quebrar um bloco à frente. A peça muda para uma picareta. O indicador avança com o dano real do bloco. A pressão longa se encerra ao quebrar esse bloco, mesmo antes de levantar o dedo. Para escolher outra face, ainda é possível segurar diretamente no mundo. Um toque curto na face livre com o bloco equipado instala uma unidade. Pausar ou cancelar não inicia outro golpe.

## Verificação do toque e seção 11.9

- No HTML offline, semente 18100, gerador 7, Da Roça com as mãos vazias pela manhã. Caminhar na diagonal superior esquerda até a árvore dois blocos a oeste da chegada. Tocar na espada, cancelar uma pressão, depois segurar até derrubar a árvore. Conferir o contorno, a fratura parcial e o fim da sequência sem escavar o chão. Recolher três troncos, escolher a pilha e tocar no topo livre um bloco a leste e um ao sul do início. Dois troncos devem restar. No primeiro ensaio outra face não devolveu alvo válido. O teste usa uma face visível e preserva a verificação de alcance e obstrução.
- Em um ensaio separado, criar um inimigo à frente, tocar com o tronco na mão e conferir vida antes do contato, depois dele e ao terminar a recuperação. A rotina usa o golpe e o deslocamento de peso existentes. O dano só ocorre no contato. A interface acompanha o material e a força calculados pela extração. O cenário reage com os fragmentos e drops existentes. Os sons de impacto, as expressões, a capa e a reação de esforço ao socar madeira seguem a atuação anterior. Evitar humor repetido ao tocar no menu. O arraste mede as peças no início do gesto e na soltura, sem consultar a geometria a cada movimento.
- Validação com Chromium, WebGL por software, gestos de toque e simulação em passos fixos. Capturas em repouso, em corrida, no editor e durante a extração. Revisão em tempo real, áudio, expressões de perto, conforto, desempenho sustentado e margens em aparelhos físicos permanecem pendentes. Sem aferição de FPS.

## Pacote de teste iOS

- O executável ARM64 e os recursos nativos vêm do contêiner WKWebView de Da Roça, versão `ios-dev-b208`. O arquivo `native/ios/App/App.swift` dessa versão é idêntico ao do ramo. Só foram aproveitados os seis arquivos nativos fora de `dist`. O conteúdo web é exclusivamente o HTML de Maré de Cacau e a licença da fonte. O identificador `com.daroca.mares.teste` separa o progresso da campanha oficial e do navegador.
- Para reproduzir, gerar o ZIP com `python3 ../../tools/empacotar-mares.py jogo.zip` e executar `python3 empacotar-ios.py DaRoca.ipa jogo.zip Mare-de-Cacau.ipa` com o contêiner indicado e Python 3.11 ou posterior. Conferidos CRC, caminho inicial, permissão do binário, arquitetura, ausência de assinatura e igualdade byte a byte do HTML. O app usa iOS 16 ou posterior na horizontal. Exige assinatura antes de instalar normalmente. Faltam validação no WebKit do iOS, instalação, áudio, recorte de tela e persistência após encerrar o app. Nenhuma publicação oficial.

## Ensaios de regressão

- `verificar-toque.cjs` passou em dez dimensões de 320 × 568 a 1024 × 768. Conferidos os nove itens e a mochila, joystick com dois dedos e cancelamento, mapa, zoom, pausa, bloqueio de sobreposição, salvamento e retorno ao padrão em duas orientações. A sequência de extração e construção acima passou, assim como o golpe único segurando um tronco. A primeira versão do teste tentava reabrir a semente 18100 como geração 5 depois de salvá-la como geração 7. O carregamento respeitou o mundo já salvo. Os ensaios antigos agora usam a semente independente 18109 e verificam a geração carregada.
- `verificar-controles.cjs` passou com a rota da árvore à armadura de ferro na semente 70813, mira estável na jazida de cobalto, teclas remapeadas de mochila, caminhada, corrida e barra, troca de mapa com zoom, cancelamento com Esc, restauração do padrão, perfis isolados e roda de 9 para 1 e de 1 para 9.
- `AMOSTRA_RAPIDA=1` com `verificar.cjs` aprovou a jornada 3D e os dez ensaios sem alterar o armazenamento das partidas. Todos os testes usaram `CHROMIUM=/usr/bin/chromium node nome-do-teste.cjs caminho-do-html`. Os pacotes ZIP e IPA contêm o mesmo HTML validado. Nada foi alterado na versão estável.

# Maré de Cacau · Controles de madeira

Revisão de toque sobre `70e2239` no ramo de testes. Preservados os mundos, o gerador, as teclas, a hotbar, os golpes e a interação direta com o terreno.

- Nas partidas de controles diretos, no celular, o mapa, a mochila, o zoom e a pausa passaram do alto à esquerda para um quadrado de quatro botões à direita. Os ícones foram redesenhados em 16 × 16. A lupa alterna entre mais e menos. As molduras do diário, bússola, relógio e personagem usam os mesmos tons de madeira escura. Nas partidas antigas os botões de combate continuam à direita e também receberam o acabamento de madeira.
- O direcional tem base e manopla quadradas. O antigo curso de 33 pixels e a posição fixa da manopla davam problemas nas telas menores. Agora o curso depende do tamanho real, há uma folga central de 16% e o indicador verde marca a corrida. Um segundo dedo não toma o controle do primeiro. Soltar, cancelar, perder o foco, abrir um painel ou redimensionar a tela recolhe a manopla. A dica inicial e a ajuda em tela de toque explicam os gestos.
- Teste reproduzível com Playwright e o HTML extraído. Use `CHROMIUM=/usr/bin/chromium node verificar-toque.cjs Mare-de-Cacau.html` em `dist/mares`. A opção `CAPTURAS=1` registra o direcional em repouso e em corrida. Verificados dez formatos de 320 × 568 a 1024 × 768. Corrigida a interseção com a barra em 660 × 510. Testados centro, caminhada, corrida, oito direções normalizadas, deslocamento do personagem, segundo dedo, cancelamento, perda de foco, abertura de mapa, mochila, pausa e alternância de zoom. Também conferido o tamanho quadrado dos cinco comandos de combate da geração 5.
- A suíte geral `verificar.cjs` com `AMOSTRA_RAPIDA=1` aprovou a jornada 3D e os dez ensaios. Após o último ajuste de espaçamento da barra, `verificar-toque.cjs` e `verificar-controles.cjs` passaram no HTML empacotado, incluindo a progressão até a armadura de ferro. A integridade do ZIP e a igualdade do HTML testado foram verificadas.
- **Seção 11.9.** A alteração trata da entrada e da interface. Peso, passada, antecipação, retorno, expressões, som, humor, capa e contato no mundo seguem as animações existentes. O arraste move a peça sem atraso de interpolação e ilumina as direções selecionadas. A volta ao centro dura 120 ms e respeita a preferência de reduzir movimento. O jogo mede a base ao iniciar o contato, sem ler o layout a cada movimento. As capturas em Chromium mostraram o campo central livre, a cor de corrida e os controles em pé e deitados. Limites da revisão incluem o conforto sob os polegares em aparelho físico, margens de celulares com recorte, áudio e fluidez em tempo real. Não foram medidos FPS.

# Maré de Cacau · Fornada

Revisão da base `670ce29` em `chatgpt/rpg-mares`, somente em `dist/mares`. Sem troca de versão do gerador ou do formato das partidas. A campanha e os finais permanecem como estavam.

## Como conferir

Use **Esc → Abrir mundo da semente** com **70813** em um perfil com essa semente livre. O início fica em (64, 21). Duas árvores em (67, 23) e (65, 18) dão seis troncos. Segure o clique esquerdo e se aproxime dos drops. Com **E**, passe os troncos para a grade e retire as tábuas. Faça gravetos e bancada. Coloque a bancada com o botão direito e clique nela com o mesmo botão. Prepare a picareta de madeira. Transforme pedregulho em pedra na grade para fazer a picareta de pedra e a fornalha.

Procure as inclusões prateadas nas rochas, por exemplo em (67, 18) e (64, 10). Ponha ferro bruto acima da chama e tábuas abaixo. Passe o cursor sobre o peitoral no livro da bancada para consultar o estoque. Uma armadura de ferro completa consome 24 lingotes. Use o filtro do capacete, retire as quatro peças e equipe cada uma com **Shift + clique** na mochila.

## Alterações e resultados

- A prévia da fornalha usa o ícone do produto. A seta acompanha cada unidade de quatro segundos. A previsão do lote considera a entrada, o calor disponível e o espaço na saída. Corrigida a chama que continuava acesa com energia reservada e sem trabalho. A fornalha de pedra ganhou boca, respiros, chaminé e o mesmo efeito de brasa nas vilas e em construções próprias.
- A grade e a mão do cursor agora contam para o livro de receitas. Pedregulho e minérios brutos indicam o processamento na descrição. Treze recursos de coleta receberam desenhos de 16 × 16 com contorno e luz. Testados os 13 ícones distintos em cache e as 54 receitas e representações de equipamentos de metal e gemas. O ferro das rochas isoladas do gerador 9 passou a compartilhar o brilho prateado e a dica de picareta do ferro em veios.
- Em Chromium com Playwright e tempo de simulação controlado, o percurso de 70813 usou comandos de movimento e mouse com leitura das colunas para planejar a caminhada e projetar a mira. Sem concessão de itens ou teleporte. Seis rochas comuns, doze fontes de ferro, 24 minérios brutos e 15 tábuas carregadas na fornalha. A interface permaneceu aberta durante a fundição. Saíram 24 lingotes em 96 segundos de simulação. Sobraram sete tábuas. Após salvar e reabrir, defesa de 39%, zero lingotes ou minério na mochila e as sete tábuas na estação.
- Testes separados com entradas preparadas confirmaram a pausa em 64 na saída, o bloqueio com produto diferente e a retomada sem perder o saldo de calor. Ao assar duas carnes com uma tábua, restou uma unidade de energia com a chama apagada.
- Nas sementes 912300 a 912309, 21.780 amostras de colunas nas divisas foram repetidas em ordem inversa. Mesmas alturas, coberturas, minérios e galerias. Registrados 23 biomas, cota máxima de 80, 2.285 lajes expostas, 471 coberturas finas e 665 espessas. O teste de acesso parte das entradas de 50 galerias. Não mede o caminho até elas saindo do início.
- Em uma sondagem adicional das mesmas dez sementes e de 70813, contei os afloramentos secos, fora de aberturas, em raio de 32 blocos do início. A 12ª fonte de ferro ficou entre 11 e 25 blocos em linha reta, com arredondamento para cima. Em 912306 não apareceu carvão superficial nesse raio. Tábuas funcionam diretamente como combustível. Vale testar a raridade em viagens mais longas antes de mudar a distribuição.

## Revisão da seção 11.9

1. **Peso e alcance.** Em 912310, o tronco avança sobre a rocha ao baixar a picareta. Na praça de 731058, o corpo pode cobrir a boca do forno quando fica exatamente à frente dela.
2. **Intenção e retorno.** Cinco amostras da mineração mostraram a ferramenta levantada, a descida e o retorno antes de outro golpe. A animação da chama na interface respeita a opção de reduzir movimento. Ainda falta observar a transição entre fechar a bancada e voltar a correr em tempo real.
3. **Contato.** A mira reteve o mesmo bloco nos três impactos. O depósito ao lado ficou íntegro e duas unidades de cobalto caíram no chão. Na inspeção de 70813, as duas rochas isoladas indicaram picareta de pedra ou melhor.
4. **Efeitos.** A faísca marca o impacto. Na praça, quatro quadros mostraram a fumaça subindo e a luz local desaparecendo ao fim do processo. No acampamento improvisado de 70813 parte da fornalha ficou encoberta pela copa. Manter a árvore intacta nessa oclusão parcial.
5. **Som.** O início do consumo chama o som de brasa e a entrega de cada unidade chama o de encaixe com a estação aberta. Falta ouvir o volume e a repetição durante um lote longo.
6. **Expressão.** A aba do chapéu e o ângulo elevado limitam a leitura dos olhos durante os golpes. O provador mostra o rosto sob o capacete de ferro.
7. **Ambiente.** Conferência do pico antes e depois em (−149, 143), às 10h08 na semente 912310. A cota de 71,5 foi mantida. A antiga faixa de terra sob a neve deu lugar à rocha mais fria. A outra crista ficou visível no mesmo alcance. A névoa de clima continua se somando à de altitude.
8. **Personalidade.** O “CRACK!” apareceu na quebra. A operação longa usa o movimento da chama e a mudança da luz, sem falas repetidas.
9. **Desempenho.** O material das serras é calculado por coluna durante geração. São os mesmos cubos e o mesmo corte de distância. O livro soma os materiais uma vez por atualização. Avaliação em Chromium com renderização por software e amostras de tempo controladas. Capturas de 700 × 440 a 928 × 590. Não houve medição de FPS em hardware nativo, validação auditiva, teste físico de toque ou sessão prolongada em tempo real. A revisão visual permanece aberta.

## Verificação e continuidade

- Código em `8a65833` e percurso em `ffa7648`. Para reproduzir, empacote com `python3 tools/empacotar-mares.py /tmp/mares.zip` na raiz, extraia o HTML e execute a partir de `dist/mares` com Playwright instalado. A suíte `CHROMIUM=/usr/bin/chromium node verificar-controles.cjs /tmp/Mare-de-Cacau.html` passou com `CAPTURAS=1`. Em ensaio separado com cinco minérios e uma tábua preparados, toques simulados em 844 × 390 e 390 × 844 transferiram insumos e retiraram três lingotes. Os dois minérios restantes ficaram na entrada com aviso de falta de combustível. Conferidos os limites dos slots e o texto nos dois formatos. O pacote offline passou em `unzip -t` e a cópia do HTML foi comparada byte a byte com a testada.
- A versão final passou em `AMOSTRA_RAPIDA=1 CHROMIUM=/usr/bin/chromium node verificar.cjs /tmp/Mare-de-Cacau.html`. A suíte conferiu 300 minas, a campanha, a guilda, combate, salto, corrida, dash, rolamento, nado, capa e dez ensaios sem alterar o armazenamento. A amostragem rápida desenha menos quadros. Nos 240 passos de simulação sem renderização foram medidos 130,4 ms nesta execução compartilhada. Esse valor não representa FPS.
- Próximas verificações. Comparar o esforço real de transporte em encostas e planícies. Repetir a fundição à noite com o protagonista fora do painel e observar se o abrigo permite alcançar a bancada sob ataque. Em uma tentativa anterior, uma criatura noturna interceptou a interação. Conferir os gestos e o som em aparelho real antes de dar o acabamento por concluído.

# Maré de Cacau · Jazidas

Base `f476478`, implementação `0014dfd` no ramo de testes `chatgpt/rpg-mares`. Alterações restritas a `dist/mares`. O gerador 9 vale para partidas novas. Ao reabrir uma semente existente, o jogo continua usando o gerador original. As peças novas funcionam nas partidas com controles diretos (gerador 6 em diante). O colete da campanha continua valendo no encaixe do peitoral.

## Onde testar

1. Abra **Esc → Abrir mundo da semente** e use **912310** se estiver livre. O início fica junto à várzea. Há cobalto na neve em (−148, 144) e outra exposição em (−183, 85). O ponto inicial fica distante da serra. São coordenadas de conferência, sem seta de missão.
2. Comece com madeira e pedra. Fundir cobre dá acesso à picareta de cobre, suficiente para cobalto. O ferro dá acesso ao marésio. Na galeria de (652, 525), a parede em (653, 525) contém marésio. Aponte para o veio e segure o botão esquerdo. Leve o minério bruto e combustível à fornalha. Para diamante, use a gema diretamente.
3. Use o botão direito na bancada, depois o filtro do capacete ou a montagem manual. Os quatro moldes abaixo aceitam cobre, ferro, ouro refinado, cobalto, diamante ou marésio. Cada `#` significa uma unidade. Retire a peça pelo slot de saída. Use **E** e arraste a peça ou use **Shift + clique**. A defesa considera apenas peças vestidas com durabilidade positiva.

```
Capacete   Peitoral   Calças   Botas
  ###        #.#        ###      #.#
  #.#        ###        #.#      #.#
  ...        ###        #.#      ...
   5          8          7        4
```

O conjunto de cobre reduz o dano em 24%, ouro em 29%, ferro em 39%, cobalto em 48%, diamante em 55% e marésio em 60%. Misturas somam as parcelas, com arredondamento do dano final. Cada impacto que passa pelo bloqueio consome um ponto por peça ativa. Repare a peça com uma unidade do material na grade. A forja anterior continua disponível. As novas receitas da bancada cobrem 24 peças e 30 combinações de ferramentas ou espadas, incluindo materiais já conhecidos na forja.

## Evidências e limites

- Chromium com Playwright e WebGL por software, HTML empacotado offline. `CHROMIUM=/usr/bin/chromium node verificar-controles.cjs /tmp/mina/mina.html` usa passos fixos. Na semente 731060, a partida nova começou sem itens coletáveis, o personagem derrubou uma árvore e fabricou tábuas manualmente. O percurso longo de sobrevivência permanece na semente 18100 do gerador 7.
- Sementes 912300 a 912309. O personagem entrou nas 50 galerias a partir das bocas preparadas. A amostra de bordas de setores teve 23 biomas e altitude máxima de 80. Regerar em ordem inversa preservou os dados amostrados. Busca por colunas conectadas alcançou os 50 salões laterais e encontrou 497 paredes com cobalto e 318 com marésio, contadas uma vez por posição em cada semente. A busca confere continuidade geométrica. Não comprova que todos os saltos são fáceis de fazer.
- Preparação de ensaio separada da sobrevivência. Posicionamos o personagem e fornecemos ferramentas, combustível e parte dos ingredientes. Um machado de diamante e uma picareta de madeira não atendem ao requisito dos dois minérios. Confirmamos drops físicos, coleta, fundição, picareta de marésio e conjunto de cobalto. Golpe de 40 causou 21 de dano. Conferimos os 54 moldes e ícones diferentes, proteção, desgaste, reparo, escavação após recarga e migração de uma mochila expandida da geração 8 com 39 lingotes de ferro depois de duas recargas.
- Na bancada da semente 137460, o ensaio com 24 lingotes de ferro fornecidos montou manualmente os quatro moldes, inclusive um capacete deslocado uma linha para baixo. Fechar com as botas ainda na grade devolveu os quatro lingotes. O encaixe da cabeça recusou as botas. As quatro peças equipadas mostraram 39% de defesa.
- Reprodução da revisão visual em 912310, às 10h08. Da Roça em (−149, 143), picareta de cobre, armadura de marésio, zoom aproximado, clique esquerdo mantido na junção das duas pedras nevadas. A sequência capturada mostra preparação, dois contatos, retomada do braço e quebra no terceiro contato. A mira ficava entre duas rochas. Agora o deslocamento da câmera pelo cursor e o abalo do metal ficam suspensos durante o golpe. A rocha vizinha permanece intacta.
- Revisão 11.9. A inclinação do corpo precede o impacto e a capa acompanha o retorno. O capacete mantém os olhos livres. A leitura do esforço facial ainda é limitada na câmera distante. O contorno, as rachaduras, as faíscas e o CRACK! ajudam a localizar o contato sem uma nova piada a cada golpe. O brilho dos cristais e o corte local do teto foram inspecionados em quadros, com granulação visível na borda. O áudio de metal e encaixe continua ligado aos eventos existentes. Não houve escuta crítica, validação em aparelho móvel ou medição de FPS em hardware de jogador. A animação e o equilíbrio seguem em revisão.
- Validação final no HTML offline. A suíte de controles de `a384165` passou, incluindo a mira em três golpes com dois minérios no chão, a devolução da grade e o encaixe das peças de ferro. `AMOSTRA_RAPIDA=1 CHROMIUM=/usr/bin/chromium node verificar.cjs /tmp/mina/mina.html` terminou com “Dez ensaios sem gravar” e “Jornada 3D aprovada”. Também passaram a sintaxe JavaScript, a integridade do ZIP e a comparação byte a byte com o HTML testado.
- Próximas prioridades. Acompanhar a progressão inteira até uma armadura sem suprimentos de teste, aferir raridade de metais e tempo de retorno, verificar leitura do subsolo sob copas densas e ajustar o alcance em faces parcialmente ocultas. Há um único vão subterrâneo por coluna. Faltam cavernas naturalmente sobrepostas e testes de duração prolongada.

---

# Maré de Cacau · Vales

O gerador 8 de `c581512` vale para sementes inéditas. Os mundos já gravados mantêm o número de geração e a geografia anterior. A versão 7 e o percurso anterior continuam cobertos por testes. Trabalho sobre `9bd9224` na branch `chatgpt/rpg-mares`, somente em `dist/mares`.

## Onde conferir

Em **Esc → Abrir mundo da semente**, use um número ainda livre neste navegador.

- **912310** começa em (61, −317), às 10h08, com Da Roça de capa, barra vazia e um rio a três blocos. Segure W + D em direção à areia para nadar até a mata tropical. Nesta seed a primeira margem fica em Z −319 e a outra em −326.
- **912321** começa em (287, 252), perto da água no bosque de carvalhos. **912328** tem um campo de flores com água nos arredores. **731060** permite testar o primeiro tronco a dois blocos em X e Z do início.
- **18100** em geração 8 tem um cume nevado em (31, −209), um riacho na montanha em (−113, −384) e um trecho de rio em (−358, −348). As capturas de inspeção posicionaram a câmera nesses pontos. O percurso anotado abaixo em “Mãos livres” se refere à geração 7 da mesma semente.

## Terreno

- O leito segue um campo deformado em duas escalas. A estimativa de distância usa a inclinação local. Largura, profundidade, bancos entre braços e abertura dos vales variam conforme umidade, erosão e proximidade da costa. Os riachos nas encostas ganharam faixas de reflexo animadas e espuma nas quedas. Removidos plantas e achados que atravessavam a água rasa.
- O litoral alterna dunas baixas e falésias, com fundo mais profundo em mar aberto. A vegetação acompanha a umidade do leito e rareia nos cumes. A base dos recantos usa transição radial em lugar de um patamar quadrado. Há verificações adicionais de inclinação e água antes de aceitar locais.
- A primeira versão desta rodada travava o corpo na junção da rampa com o teto. A altura livre agora considera o salto de volta e o acesso depende da profundidade em relação à encosta. A passagem central das minas de vila fica livre mesmo quando a câmara curva para o lado.

## Evidências e limites

- Jornada 3D aprovada em `AMOSTRA_RAPIDA=1 CHROMIUM=/usr/bin/chromium node verificar.cjs /tmp/mao/vale.html` com os dez ensaios sem gravar e 300 minas. Essa opção amostra menos quadros de desenho. O ensaio de controles também terminou com código zero no mesmo HTML. Pacote íntegro em `unzip -t`. Sintaxe e espaços conferidos. Para repetir, substitua o caminho temporário pelo HTML extraído.

- `verificar-controles.cjs`, Chromium offline com relógio controlado. Em 912300 a 912309, dez chegadas e dez portos distintos, três biomas iniciais e distâncias de 169 a 1.694 blocos entre chegadas e os cinquenta centros. Com o personagem posicionado em cada entrada, a física permitiu atravessar os cinquenta primeiros vãos cobertos usando WA. A inspeção de células nas divisas em ordem direta e inversa comparou altura, tipo de bioma, objeto e piso de galeria. Em 20.480 posições houve 23 biomas, 1.368 pontos de rio ou lago e cota máxima de 75 blocos.
- Em 731060, caminhada, socos, coleta e fabricação na grade com os materiais da árvore local. Em 912310, travessia com W + D, salvamento e retomada durante o nado e saída na mata tropical. Em geração 7, repetido o percurso a pé da seed 18100 até o frango assado e o Pouso dos tropeiros. Nenhum recurso concedido nesses percursos. O teste de equipamento, baú, pilhas e forno persistente inclui casos separados com materiais preparados.
- Revisão 11.9 na travessia. As capturas mostram a aproximação à margem, a redução da parte exposta do corpo e a mudança de postura ao entrar na água. O nado e os sete segmentos da capa continuaram ativos. A volta à caminhada foi conferida no estado do jogo. Em (−113, −384), a sequência de três quadros mostrou o deslocamento dos reflexos sem reconstruir blocos. O renderizador registrou 37 chamadas de desenho nas duas amostras em movimento do riacho em 700 × 440. A câmera distante limita a leitura facial. Os sons de água e a personalidade do herói foram preservados, sem inserir humor na travessia. Faltam escuta de sincronismo, teste de FPS em dispositivo físico e revisão das poses em tempo real.
- A drenagem usa campos geométricos. Não há simulação hidráulica nem garantia de que todo curso termine no oceano. Aberturas naturais distantes, atalhos escavados, travessia da montanha inteira e progressão completa em dez mundos continuam pendentes. O acesso validado é local. O recorte de câmera continua limitado a um vão por coluna. Próxima revisão deve procurar cortes de rio nos limites das áreas protegidas e testar escalada nas encostas mais abruptas.

---

# Maré de Cacau · Mãos livres

Rodada sobre `fd207ee` em `chatgpt/rpg-mares`. Jogo em `38ca234`. Exclusivamente em `dist/mares`. O outro checkout com alterações locais foi mantido intacto. Não houve merge, publicação ou mudança na campanha oficial.

## Para testar

Extraia o pacote e abra `Mare-de-Cacau.html` no navegador com teclado e mouse. Em Esc, use **Abrir mundo da semente** com 18100 se estiver livre. Seeds já usadas retomam a partida. O progresso local depende do navegador e do caminho do arquivo. Mundos novos usam geração 7. A geração 6 recebe os novos controles e conserva o terreno anterior. Até a 5, as interfaces e comandos históricos continuam por compatibilidade.

Comece sem recursos, com a capa vestida. Aproxime-se do tronco até ver o contorno e segure o esquerdo. Passe sobre o saque. E abre e fecha a grade portátil. Arraste os troncos, retire as tábuas e use os ícones à esquerda para montar o próximo desenho. Shift no ícone preenche em lote, Shift na saída recolhe os resultados. O clique direito divide ou distribui unidades. Q larga uma unidade, Ctrl + Q larga a pilha. Uma ferramenta gasta com uma pedra na grade recupera o desgaste ao retirar a peça.

Use a roda ou 1–9 e clique com o direito no chão para instalar a bancada. O direito na bancada abre a grade maior. Shift prioriza colocar sobre uma estação construída se houver apoio. Ctrl corre e Shift agacha e evita bordas. Para dar impulso ou rolar, toque duas vezes em Ctrl ou Shift, respectivamente. Espaço salta ou sobe uma borda. M abre o mapa. O guia da pausa explica os gestos.

## O que mudou

- O mouse desloca levemente o enquadramento e projeta um raio na vizinhança. A seleção considera face, distância e obstrução desde o corpo. O esquerdo golpeia com o objeto empunhado e repete a extração. A categoria e o nível continuam determinando a coleta. Corrigido o primeiro soco interrompido por uma coleta que preenchia a mão vazia.
- Inventário, bancada e estações compartilham manipulação de pilhas, grade e livro por ícones. O resultado só gasta a receita ao ser recolhido. Fechar devolve o cursor e a grade, com sobra física. O baú guarda as pilhas e a fornalha recebe insumo e combustível, processa sozinha e mantém carga e progresso. Desgaste acompanha ferramentas soltas. Personagem com seis partes e olhar dirigido, arte de materiais e ferramentas revisada e ícones em cache.
- Novas sementes procuram solo seco fora dos assentamentos, com espaço e árvores por perto. Reforçadas cristas, clareiras e vegetação de margem, largura e altura das galerias. O enquadramento e a dissolução acompanham a área conectada. Corrigido bloqueio ao deixar o degrau anterior em descidas sem permitir que o mesmo desnível seja vencido a pé na subida.

## Verificação

- Empacotamento com `python3 tools/empacotar-mares.py`, integridade do arquivo com `unzip -t`, sintaxe com `node --check`. Playwright e Chromium em HTML offline. Rodar `CHROMIUM=/usr/bin/chromium node dist/mares/verificar-controles.cjs /caminho/Mare-de-Cacau.html`. Para gravar telas, usar `CAPTURAS=1` numa pasta temporária.
- Seed 18100 com relógio fixo, mouse e teclado automatizados. O teste consulta células para escolher passos e projeta alvos na tela. Não concede recursos nem muda a posição diretamente no percurso de sobrevivência. Duas árvores renderam seis troncos e 24 tábuas. Foram feitos gravetos, bancada, picareta, machado e espada de madeira sem reabrir a bancada. A mineração rendeu material para uma espada de pedra e a fornalha. Quatro colocações de tábuas em dois pontos, caça de galinha e frango assado pelo forno com combustível da partida.
- Ensaios separados com estados preparados cobriram 64 + 6, divisão, depósitos unitários, Shift, equipamento do colete, olhar nos dois eixos, cliques isolados, salvar com pilha na mão e ingredientes na grade, Q com desgaste, forno retomado após carregar, reparo sem subir nível, impulso e rolamento. Na boca da galeria de Porto, descida com WA até cota −3,06, bloqueio com DS e saída saltando. Esse ensaio posicionou o herói na entrada.
- Dez sementes 912300 a 912309 deram dez chegadas e dez portos distintos, quatro biomas iniciais e cinquenta objetivos verificados. Os centros estavam entre 84 e cerca de 1.333 blocos das respectivas chegadas. A recomputação preservou os locais. Não foi percorrida a campanha em cada uma.

- A rota adicional chegou ao Pouso dos tropeiros em 30 passos de navegação, 19 blocos em X e −12 em Z relativos ao início. O teste confirmou o registro pelo mapa do jogo. A busca automática escolheu o trajeto. Faltam um abrigo fechado e uma subida completa de montanha no mesmo percurso.
- `verificar.cjs` aprovou a Jornada 3D, incluindo dez ensaios, 300 minas e 41 ícones. A execução ampla começou antes de concluir os ajustes de reparo. O percurso de controles rodou após esses ajustes.

## Revisão 11.9 e limites

Em 18100, Da Roça de capa golpeou o tronco a um bloco para leste e dois para sul da chegada, após aproximação. Em duas sequências de socos, conferi braço, inclinação, recuperação e obstáculos no quadro. A copa e o tronco ainda encobrem parte do corpo. Vi a alteração da resistência e lascas no segundo contato. Corrigida depois a perda de contato durante a coleta. O gesto de dor e o humor breve foram preservados. A distância limita a leitura facial. As capturas mostram o olhar na mochila e o recorte na galeria, inclusive o contraste da luz no piso. O jogo usa os sons de material, encaixe e brasa. Faltam escuta da sincronização, fluidez num aparelho físico e revisão em telas táteis. O relógio controlado não mede FPS.

A câmera mantém a orientação elevada. A mira usa caixas próximas. A construção ainda trabalha com colunas apoiadas e a galeria tem um vão por coluna. Faltam sobreposições de vários pavimentos, teste de ocultação em todas as construções, revisão de objetos narrativos legados e cobertura completa de ações secundárias de ferramentas. O colete é a peça de armadura do modelo atual. Não se validou cada item como arma. Preservar estes limites ao retomar.

---

# Maré de Cacau · Margens

Continuação de `19276cc` na branch `chatgpt/rpg-mares`. Mantido o gerador 6, sem mudar coordenadas, inventários, chaves de armazenamento ou finais. O outro checkout apresentava alterações locais, que ficaram intactas. O registro desta rodada fica em `dist/mares` para respeitar o escopo autorizado.

## Para ver a mudança

Em **Esc → Abrir mundo da semente**, escolha **917006** se esse número estiver livre. A chegada fica em (-108, 297). Siga para o norte e um pouco para leste até (-103, 240). A margem fica a leste de Porto do Cacau. Da Roça começa sem itens de uso. Se já houver uma partida nesse número, o navegador retoma o que foi salvo.

- Por volta das 10h08, sem isca ou ferramenta, aproxime-se da água. O pato nasce em (-102, 240) e pode se afastar. Observe o bico, as faixas das asas, as ondulações e a reação à aproximação. À noite, deixe a margem livre para o descanso.
- Na margem oeste, segure **Shift + D + S** por cerca de um segundo para entrar no rio rumo leste. Solte as teclas para boiar. Observe a capa, os braços e a localização dos respingos. Use **E** ou toque em **Abrir veleiro** enquanto nada. Navegue com **WASD**. Reabra a partida para conferir o embarque.
- Procure galinhas perto de (-113, 265) e coelhos perto de (-88, 255). Aproxime-se primeiro a pé e depois correndo. Procure a abertura das asas e o atraso das orelhas. Nascimentos continuam seguindo as regras da Fazenda.

## Mudanças e limites

- O fundo de rios e lagos do bioma 22 aparecia a +0,08 bloco, acima da água a −0,22. Agora o desenho do fundo e a amostra de profundidade da iluminação usam a cota natural do leito. A referência das construções, colisões e galerias salvas permanece a anterior. Pedras, juncos e vitórias-régias ocupam porções diferentes da margem. A água continua sendo uma superfície animada.
- Patos de rio ocupam pontos determinísticos junto a uma margem baixa e livre. Podem atravessar água e subir para a margem, com bloqueio em cercas, construções e desníveis. Preservada a restrição terrestre para as demais espécies. A população silvestre segue a regra local de descarregamento. Os pontos de rio são adicionais aos animais de pântano, somente nos mundos do gerador 6.
- Pato com peito, pescoço, bico achatado e faixa azul nas asas. Galinha com crista, barbela, leque de cauda e pernas finas. Pintinho amarelo sem crista. Coelho com pernas traseiras volumosas, nariz móvel, pés, cauda e orelhas independentes. Olhos piscam e o detalhe diminui além de 14 blocos.
- Nado com alternância de ombros, braços e pernadas, cadência ligada ao deslocamento, capa amortecida e recuperação ao boiar. O shader da água desenha até quatro esteiras por quadro, reservando a primeira ao protagonista ou ao veleiro quando presentes. Nenhuma nova malha por ondulação.

## Conferência da seção 11.9

1. **Peso.** Transferência do peito do pato entre apoio e flutuação, corpo do coelho sobe e retorna à base, nadador desacelera e verticaliza ao soltar as teclas. Falta aferir as patas em todos os degraus.
2. **Intenção e transições.** No susto a ave abre as asas. Em aproximação tranquila, inclina a cabeça para observar. Coelho projeta as patas no salto. Conferência por sequências de quadros. Falta validar paradas no meio da passada e repetição longa.
3. **Contato.** Respingo lateral acompanha o ciclo da braçada e só aparece sobre água. A posição é estimada pelo rumo e distância ao corpo. Falta medir a distância exata do pulso em curvas rápidas.
4. **Efeitos.** O shader diferencia ondulação curta do pato, abertura do nado e esteira larga do casco. Conferidos contraste e oclusão em capturas. Folhas podem esconder parcialmente um animal.
5. **Som.** Grasnado sintético, contato com a água, sons de galinha e coelho. Verificados no Web Audio quatro sinais de amplitude não nula e silêncio ao desativar os efeitos. Pendente escuta de timbre, volume e sincronia.
6. **Expressão.** Piscar, movimento do bico, inclinação e farejo. Olhos e narinas têm leitura limitada à distância.
7. **Ambiente.** O mesmo ponto foi observado às 8h, 17h36 e 21h com o shader ativo. A iluminação diferencia a superfície, os reflexos e o fundo. O pouso na margem foi testado com horário controlado.
8. **Personalidade.** A batida curta das asas e o nariz do coelho ficam a cargo do comportamento. Não se adicionou diálogo ou gag à história.
9. **Fluidez.** Rastro calculado no material existente com orçamento compartilhado. Nas três amostras de luz, Chromium em 720 × 320 registrou 27, 36 e 35 chamadas de desenho, respectivamente. Sem erro WebGL. Medidas com renderização por software não representam FPS de aparelho físico.

## Como foi verificado

- Playwright e Chromium com WebGL por software. HTML extraído do pacote offline em perfis isolados. No diretório do projeto, executar `AMOSTRA_RAPIDA=1 CHROMIUM=/usr/bin/chromium node dist/mares/verificar.cjs /tmp/Mare-de-Cacau.html` com o arquivo já extraído nesse caminho. A amostragem reduz quadros desenhados nos ensaios, mantendo os passos de simulação.
- Entre as sementes 917000 e 917011, doze coordenadas de água e pouso encontradas na exploração automatizada entraram no teste reprodutível. Comparação com a profundidade natural, altura da superfície e existência de terra adjacente. Rejeição de cerca e barranco testada pela regra de passagem. Em 917006, fuga pela água, repouso em terra à noite, corrida para a água, desaceleração, capa, embarque, avanço do veleiro, salvamento e recarga embarcado. A seleção dos 12 locais permite repetir casos conhecidos. Não garante todas as margens possíveis.
- Controles por teclado e toque emulados. Inspeção de quadros com o renderizador real do jogo em 1080 × 480 e 720 × 320. Antes e depois na mesma margem, comparação de modelos em palco de teste, quatro instantes de cada fuga no mundo e 21 quadros de travessia em intervalos de 75 ms. O clipe sem som reproduz esses quadros em câmera lenta com enquadramento de inspeção. O ensaio usou posicionamento assistido no mapa e avanço de tempo controlado. Não foi realizada uma sessão manual prolongada.
- Falta revisar percurso de retorno quando o jogador cerca uma margem depois da geração, comparar gestos de alimentação dos pequenos animais e perfilar bandos numerosos em aparelho físico. Preservar estas e as demais pendências de Interior antes de ampliar as masmorras.

**Resultado.** A execução de `verificar.cjs` terminou com código 0, “Dez ensaios sem gravar” e “Jornada 3D aprovada”. As regressões incluem a campanha e seus dois finais em partidas de teste, controles de locomoção, guilda, mineração, equipamentos, inventário, armazenamento e criação de animais. A confirmação audiovisual integral do item 11.9 permanece pendente.

---

# Maré de Cacau · Interior

Branch de testes `chatgpt/rpg-mares`. Esta passagem parte de `d15be99`. Novas partidas usam o gerador 6. A versão, os destinos e as alterações das partidas anteriores permanecem salvos. Os roteiros de Fazenda e Cordilheiras ao fim deste arquivo são históricos e dependem do gerador 5.

## Para experimentar

1. Em **Esc**, digite **917006** e selecione **Abrir mundo da semente**. Use uma semente livre para experimentar a nova geração. Um número já utilizado recupera a partida correspondente. A chegada começa sem materiais e sem ferramenta, com capa.
2. Nesta semente, a praça do Porto do Cacau fica a noroeste, a cerca de 65 blocos em linha reta. Em **917009**, fica a sudeste, a 1.163 blocos. Compare o relevo, a vegetação e a carta em **M**. Esta distância mede o deslocamento entre as coordenadas, não a rota percorrida.
3. Entre às 10h no Porto, procure Seu Edilson dois blocos a oeste do centro, aproxime-se pela praça e use **E**. Aceite procurar as faíscas e leia a pista sobre Jorge. Feche no × ou Esc. Compare os dois ângulos de aproximação e verifique se ambos os rostos aparecem.
4. Da praça, dois blocos a leste e dois ao norte está a bancada. Mais dois a leste fica a fornalha. Dois a leste e um ao sul da praça fica o baú. Aproxime-se e use **E**. Examine os itens com **I**. Teste guardar uma picareta gasta e retirar após recarregar.
5. Abra **Esc → Caderno de campo**. Registre uma nota, visite um animal, volte ao índice e vire para o bestiário. Observe os focinhos de perto e compare o apoio das patas durante o passeio e a fuga. Use o roteiro da Fazenda mais abaixo para alimentação e tosquia.
6. Compare golpes em tronco com as mãos e com machado usando **J**. Observe as linhas na fibra e os fragmentos no contato. Uma ferramenta muito eficiente salta estágios. Repita em rocha com a ferramenta inadequada antes de testar uma picareta.

## O que mudou

- Vaca, ovelha, porco e cavalo ganharam perfis e articulações próprios. O burro compartilha a base equina. Há pelagens, lã removível, focinhos, crina, cascos, orelhas, caudas, passadas e reações de atenção. As aves inclinam a cabeça. A figura principal conserva as seis partes.
- Atlas com motivos originais em grade de 16 pixels, faces para grama e madeira, rocha e minério revistos, dez faixas de fratura e variação por família de impacto. Ícones ortográficos em cache usam a geometria de construção e ferramentas.
- Caderno ilustrado com descoberta progressiva, páginas, notas, som de papel e índice. Bilhetes nos recantos, tratamento de inscrições e mapa, falas em legenda com câmera que procura espaço entre volumes. Esta checagem ocorre ao abrir a fala. Grades de baú, bancada e forno abrem diretamente. Nos portais de âmbar, interagir com o material adequado em mãos inicia o ritual.
- O mesmo cálculo distribui itens entre pilhas e espaços livres na mochila e no baú. Limite de 64 por bloco e uma unidade para equipamentos com durabilidade. Transferência parcial preserva saldo e desgaste.
- A nova distribuição avalia candidatos no espaço do mundo, filtrando água, desnível, altitude e entorno. A classificação considera bioma e proximidade da água, com separação entre destinos. A chegada é sorteada separadamente. Se 80 tentativas falharem, a praça seca é a salvaguarda. Há variações de casas, telhados e abrigos. As pistas amostram o percurso até a vila. Sem rede global de estradas.
- Manchas de flores, samambaias, fungos, capins e juncos levam em conta relevo por bioma, umidade e ruído em escalas diferentes. Variação de copa tropical e bétula, vento e reação ao atravessar a vegetação. Peças curtas diminuem à distância no shader e compartilham os lotes existentes.

## Ensaios e correções

- Chromium com WebGL via SwiftShader e Playwright em perfil isolado. Gerar o HTML com `python3 tools/empacotar-mares.py /tmp/mares.zip`, extrair e executar `AMOSTRA_RAPIDA=1 CHROMIUM=/usr/bin/chromium node dist/mares/verificar.cjs /tmp/Mare-de-Cacau.html` a partir da raiz. A opção reduz amostras de desenho na sala, mantendo a simulação. Não usar a partida pessoal para testes destrutivos.
- Sementes 917000 a 917011. Distâncias em blocos até o primeiro porto, em ordem, de 871, 890, 424, 721, 662, 343, 65, 251, 920, 1.163, 232 e 891. Doze portos distintos. As cinco posições se repetiram ao consultar os locais em ordem inversa e ao recarregar. Foram verificados começo vazio, terra seca, ausência de estrada global, névoa preservada ao consultar o terreno e rotas locais da praça aos atores, arcos e farol. Um lampião sobre água levou à correção do perímetro da praça.
- Nas doze sementes, posicionamento assistido junto a Edilson, primeira missão, mudança de objetivo e persistência. Teste de projeção dos rostos em 917006. O cálculo não prova que todos os percursos entre vilas sejam transitáveis nem substitui terminar a história nas doze sementes. A suíte verifica os dois finais em partidas de regressão anteriores. Após a aprovação da suíte com amostragem rápida, o ajuste final do ângulo e olhar foi verificado pela cena de conversa e pela repetição do trecho do gerador 6, incluindo as novas asserções de enquadramento e estações.
- Em 918100, as 70 unidades ficaram em pilhas de 64 e 6. Transferência ao baú, salvamento, retorno da ferramenta com durabilidade 7, nove posições da bancada, três espaços e progresso do forno, índice e bestiário, dez faixas numéricas de dano e cache de 41 tipos de bloco. Conferência de seis miniaturas distintas. O teste de transferência foi corrigido para clicar dentro do baú. A barra rápida usa os mesmos identificadores de posição. Regressões incluem coleta parcial com mochila cheia, fabricação, etapas da forja, salto, escalada, dash, rolamento, queda, reprodução, tosquia, recuperação de save e cavernas.
- Capturas controladas da Fazenda e do Interior com os mesmos quatro animais, 26 amostras de movimento, cenas de campo, praia, vila, mata tropical, carta, caderno, mochila e conversa. A primeira captura da mata excedeu 30 segundos e foi repetida isoladamente. Em 917006, perto de (-400, -360), janela de 35 × 35 com 80 árvores e cerca de 475 células de vegetação. Alcance 18, 36 lotes, cerca de 14,2 mil instâncias, maior lote com 641 e 36 chamadas no quadro amostrado. Três desenhos preservaram a névoa, com erro WebGL zero. Medição de carga, sem estimativa de FPS. O tempo da automação inclui concorrência e renderização por software.

## Revisão da seção 11.9

1. **Peso** — pernas com pivôs no ombro e quadril e balanço do dorso. Rever deslizamento de cascos em encostas e junto às cercas.
2. **Ação** — capturas de caminhada e fuga em estúdio de teste, com pescoço, crina e cauda independentes. Falta avaliar o trote em deslocamento livre por tempo prolongado.
3. **Contato** — a fratura depende do dano confirmado. O baú preserva a pilha no destino ou o saldo na origem. Revisar a junção de rachaduras nas quinas e a visibilidade da tampa sob a interface.
4. **Efeitos** — diferenças de pelagem, manchas, fibras, poeira e ícones em três faces. A inspeção da progressão por cálculo ainda pede revisão visual golpe a golpe em todos os materiais.
5. **Som** — papel ao abrir e folhear, contato vegetal e efeitos existentes de coleta e estações. Sincronismo e mixagem ainda exigem escuta humana.
6. **Expressão** — olhos, focinhos, orelhas e olhares independentes. Ajuste do ângulo após observar uma copa cobrindo os interlocutores. Verificar casas construídas pelo jogador, retrato em tela estreita e variações de diálogo.
7. **Ambiente** — vento, discretos movimentos e sons de passagem, recorte alfa e sombras existentes. Conferir mais horários, oclusão total em movimento e cavernas.
8. **Personalidade** — farejo do porco, atenção das aves e mastigação. A comédia permanece ligada ao comportamento. Falta observar as pausas em encontros espontâneos.
9. **Desempenho** — instanciamento, redução visual da relva à distância, teste local de obstáculos para a conversa e cache de ícones. Medir travamentos da primeira abertura, celular, GPU física e caminhada contínua em mata densa.

## Pendências antes de expandir o RPG

Revisar os outros mobs e o catálogo completo de faces e colisões. Ampliar o livro de receitas, cartas por remetente, artefatos, placas, mecanismos e interações antigas que ainda usam painéis. Validar transferências em todos os comerciantes e recipientes. Diversificar o miolo das vilas, profissões e plantações. Rever acessibilidade de rotas longas e progressão completa no Interior. Ampliar a vegetação interativa, as árvores e o subsolo. Completar a comparação com vídeos e a avaliação audiovisual em tempo real. A seção 18 de GAME_VISION.md registra os critérios permanentes.

---

# Maré de Cacau · Cordilheiras

Versão de testes do gerador 5, a partir de `b7ad093`. O mundo novo usa Cordilheiras. Os geradores anteriores continuam disponíveis para suas próprias partidas. Os capítulos 16 e 17 de GAME_VISION.md são diretrizes de desenvolvimento, inclusive para funcionalidades futuras. Esta página descreve o alcance desta entrega.

## Roteiro de jogo

1. Em **Esc**, escolha **Novo mundo aberto** ou digite uma semente livre e use **Abrir mundo da semente**. Um número existente retoma a partida. A mochila e a barra começam vazias, com a capa equipada.
2. Na semente 710001, vá para a árvore à esquerda do ponto de partida, perto do graveto. Segure **J** e ande sobre os itens. Abra **I** e use a grade 2 × 2 para fazer tábuas, bancada e gravetos. Selecione a bancada na barra, prepare com **U** e coloque com **E**. Use a bancada para a picareta de madeira. Converta pedregulho em pedra para fazer a segunda picareta.
3. Desça pela abertura a oeste da vila. Use **L** para transpor as bordas na volta. O mesmo comando pula, escala ou falha se a altura ou o teto impedirem a passagem. Use **M** para a carta conhecida. A semente 695002 tem neve na região de (292, −206).
4. Com uma semente vegetal e a enxada, **U** escolhe a cultura e **J** planta. Use **V** com balde perto da água e **E** para regar um canteiro. Chuva e proximidade de água também ajudam. Com a planta madura, **E** colhe. O cogumelo requer subsolo. Cacau e cana dão chocolate na fogueira.
5. O saco de dormir usa duas lãs e duas fibras. Use **E** para marcar retorno ou atravessar a noite sem perigo próximo. Um leito removido ou obstruído aciona o resgate da guilda. A mochila fica com o jogador. Se houver duas ações disponíveis na base, vire-se para a peça desejada.
6. Em **Esc**, o **Caderno de campo** registra o que já encontrou e uma nota por mundo. **Ambiente e conforto** controla música, efeitos, tremores, partículas e simulação da fauna. Alterar a distância gráfica na pausa não revela a carta.

## Implementação

- O relevo combina cristas, dobra de encostas, erosão, bacias, vales, ravinas, altitude, clima, vegetação e proteção dos acessos locais. Correções de textura nas faces expostas, salto com gravidade, apoio das mãos e validação do trajeto. Altura de referência de 2,22 blocos.
- Registro de extração por material, resistência, classe e nível. Desgaste e saque no impacto. Grupos animais com variações, susto, fuga e repouso noturno ou sob chuva forte. O retorno mira a origem do grupo e não escolhe telhados. Tosquia com retorno da lã.
- Itens no chão com gravidade, quique, atração a até 1,45 bloco, transferência parcial e agrupamento. Suspensão da física além de 16 blocos, lista local renovada por setor, reserva de até 96 objetos. Itens distantes continuam no salvamento.
- Sete condições de tempo, neblina matinal, vento na capa, solo molhado, trovão com atraso, fases da lua indicadas na interface. Doze culturas e seis preparos. O plantio usa a mesma semente básica para as culturas. A horta tem índice por setor de 20 blocos e camada. O crescimento distante é calculado ao retornar pelo tempo de jogo, incluindo o sono. Fechar o jogo não avança a safra.
- Fogueira, saco de dormir, diário e reserva do último estado legível por semente no armazenamento local. A recuperação verifica estrutura básica e conserva as entradas se ambas estiverem ilegíveis. Continua sujeita à cota e à limpeza de dados do navegador. Fazer cópias externas ainda é uma necessidade.
- Duas vinhetas instrumentais originais geradas com Sound para esta versão, de aproximadamente 32 s cada, embutidas em MP3 a 80 kb/s. Alternância entre superfície diurna e subsolo, com silêncio e redução de volume nas transições. Efeitos sintetizados no jogo. A pesquisa visual anterior permanece em PESQUISA.md. Nesta rodada a revisão visual foi do próprio jogo.

## Testes reproduzíveis

A partir da raiz, com Playwright e Chromium disponíveis, use um perfil isolado. O verificador cria dados de teste e simula corrupção apenas nesse perfil.

```sh
python3 tools/empacotar-mares.py /tmp/Mare.zip
unzip -oq /tmp/Mare.zip -d /tmp/cordilheiras
AMOSTRA_RAPIDA=1 CHROMIUM=/usr/bin/chromium node dist/mares/verificar.cjs /tmp/cordilheiras/Mare-de-Cacau.html
```

A amostragem rápida reduz quadros desenhados nos ensaios. O relógio de simulação é controlado. As trajetórias extensas usam reposicionamento entre pontos e cenários de teste para ferramentas e perigos. Não equivalem a uma campanha inteira percorrida a pé.

- No Chromium, o percurso 710001 começou sem material ou ferramenta injetados. Testou graveto, socos, troncos, tábuas, bancada física, duas picaretas, pedregulho, cacau, caverna, cobre, fornalha salva durante a queima, lingote e chalé persistente. A Torre partida em (−114, −112) e o Portal de âmbar em (−170, 63) forneceram suas pistas. O percurso parou antes de ativar o portal.
- Teste adicional pela interface de pausa e teclado, com o HTML servido localmente. Sem teleporte na praça, o personagem quebrou a árvore e a mochila exibiu um graveto, duas fibras, três troncos e um cacau. O Chromium do ambiente bloqueou navegação direta pelo protocolo de arquivo, então os ensaios usaram HTTP local ou o HTML interceptado pelo Playwright com a rede desconectada.
- Amostra de −500 a 500 com passo de 6 em cada eixo. As sementes 695002, 695111 e 696200 alcançaram 53,75, 60,75 e 50,75 blocos, respectivamente. As três continham planícies baixas e os cinco centros narrativos em terra. Essa verificação não prova acessibilidade de todas as rotas.
- Degrau de 0,25 automático, salto de um bloco, escalada de dois, parede de três e teto insuficiente bloqueados. Na serra de 695002 houve subida de 44,5 a 45,75 com variação da capa, colocação e extração no alto. A descida de 708105 atingiu −3,11 e permitiu retorno. Regressões cobrem oito sementes de cavernas anteriores, 300 minas, inventário, navegação, combate, capa, dash, rolamento e ensaios separados do salvamento.
- Pedra com mãos ou machado de diamante exigiu 15 impactos e não deu recurso. Picaretas de madeira e diamante exigiram três e um golpe respectivamente. Diamante com madeira se perdeu após 14 golpes, com ferro caiu em três. Árvore com punhos exigiu sete golpes, com machado de madeira três.
- Em 707333 foram localizados e testados vaca, porco, ovelha, galinha, cavalo e coelho com seus saques. Confirmados retorno do rebanho e tosquia. Em um ensaio controlado perto de (29, 41), 21 indivíduos próximos estavam em repouso à noite, quatro de dia e 22 durante chuva forte. Os cinco ajustes de ambiente sobreviveram à recarga.
- Em 707400 com mochila lotada os cinco diamantes permaneceram. Dois couberam na primeira transferência, depois os três restantes. Em uma carga sintética com 500 pilhas distantes e 160 unidades locais, restaram três pilhas ativas e 1.160 unidades totais com 30 animais carregados. Os 200 passos de 25 ms levaram cerca de 27 a 72 ms de tempo decorrido em execuções distintas, sem renderização. Não é medida de FPS.
- Em 710003 a seleção entre saco de dormir e plantação respeitou a mira. Milho regado, saída da região, avanço de 150 s, gravação, recarga e retorno renderam três espigas e sementes. Nota persistida, sem alterar a névoa da carta. Em 710004 o teste fabricou e colocou fogueira e leito, dormiu até as 6 h, cozinhou chocolate e recuperou o jogador junto ao leito com a mochila. Materiais desses casos foram preparados. Sete condições climáticas amostradas em quatro biomas. Áudio decodificado e verificada a troca entre as duas faixas e o silêncio.
- A reserva de 710001 restaurou mochila e bancada após danificar o registro principal. Com as duas cópias ilegíveis de 710002, outro mundo abriu preservando os dados inválidos.

## Revisão da seção 11.9

1. **Peso.** Conferidos em sequência o impulso, apoio e recuperação sobre dois blocos. Resta ajustar o breve afastamento entre mãos e quina em alguns ângulos.
2. **Movimento.** Doze quadros da subida em intervalos de 50 ms, com seis partes e capa. Capturas de fuga e extração. Falta revisão em tempo real em aparelho móvel e em todos os ritmos de repetição.
3. **Contato.** Ensaios impedem saque antes do golpe. Inspeção de quebra e queda do item. Rever contato das ferramentas em diagonais.
4. **Leitura.** Capturas de manhã, chuva, acampamento, pico, lavoura, diário e animais. Conferir legibilidade em telas menores e sob nevasca.
5. **Som.** Ouvidos trechos das vinhetas e verificada a execução pelo Web Audio. Falta revisão auditiva do sincronismo de todos os golpes e da mixagem no celular.
6. **Expressão.** Há susto, repouso e reação à chuva. Falta avaliar expressões de perto em cada atividade agrícola.
7. **Ambiente.** Conferidos solo, névoa, mudança de luz, vento, repouso e umidade. Riachos e quedas são formas desenhadas sobre o relevo. Ainda falta simular vazão, rios conectados e interação com lava.
8. **Personalidade.** A fuga em grupo e o sono têm sinais visuais. Rever frequência das reações em fazendas densas, sem forçar piadas.
9. **Desempenho.** Testes de setores, acúmulo e reserva sem medir fluidez em GPU de telefone. A revisão visual continua aberta.

## Continuação

Priorizar travessias longas em sementes adicionais, acessibilidade de encostas e cavernas, desempenho real em celular, exportação e validação mais profunda do salvamento. Depois revisar variedade de sementes agrícolas e preparo de refeições, rotinas de NPCs, resistência a tempestades e abrigo. Faltam arqueologia, mapas físicos, mecanismos, fluxos completos, melhorias de navegação, armas e trilhas adicionais. Manter a expansão das masmorras, chefes, reputação e cenas para depois da consolidação da base.

A suíte integrada em amostragem rápida encerrou com “Dez ensaios sem gravar” e “Jornada 3D aprovada”. Após o ajuste de mira entre pouso e canteiro, repetimos todos os casos do gerador 5 no pacote final, incluindo a verificação específica de interação adjacente. As capturas de lavoura e acampamento usam composição de teste. A prévia de subida usa dois blocos construídos, câmera ampliada e repetição em câmera lenta.

## Fazenda · continuação de Cordilheiras a partir de 79f14c8

Em mundos do gerador 5, a colheita e a coleta na mata agora alimentam seis espécies. A primeira oferta cria um vínculo. O animal ganha um lenço turquesa e pode receber um nome. Ofertas posteriores aumentam a confiança até três níveis, com aproximação mais rápida e maior proximidade ao seguir. A criação aceita até 48 animais por mundo, incluindo filhotes. Esse limite inicial restringe o trabalho perto de currais densos e ainda precisa de medição em aparelhos móveis.

### Como experimentar

1. Em **Esc**, abra a semente **707333**. Partindo da vila em **(20, 20)**, procure a árvore em **(15, 21)**. Segure **J** com as mãos vazias e aproxime-se dos itens no chão para recolher duas fibras. Procure as vacas na planície perto de **(26, 40)**. Os animais andam.
2. Selecione fibra na barra. Quando aparecer **Alimentar Vaca**, use **E** ou toque no botão de ação. Ofereça a segunda porção à outra vaca em até 45 segundos. Os adultos precisam estar a até cinco blocos um do outro, sem barreiras entre eles. O bezerro nasce com lenço dourado, acompanha os pais e cresce ao longo de um dia de jogo, 360 segundos. Os pais descansam pelo mesmo período.
3. Troque para uma mão sem alimento compatível e use **E** para nomear, pedir para seguir por terra, ficar na área ou deixar livre com confirmação. Adultos permitem obter leite, ovos ou lã conforme a espécie e a ferramenta. Na superfície, abra **Esc → Caderno de campo → Minha criação**. Escolha um animal para acompanhar o losango dourado no radar.
4. Faça a **Porteira da roça** na bancada. Use madeira, graveto e madeira na primeira linha, graveto, fibra e graveto na segunda e deixe a terceira livre. Instale entre cercas e abra ou feche com **E**. A passagem fica aberta se houver um animal nela.

| Animais | Alimentos aceitos |
| --- | --- |
| Vaca e ovelha | Trigo ou fibra |
| Galinha | Milho, semente ou fibra |
| Porco | Cenoura, batata ou cacau |
| Coelho | Cenoura ou erva |
| Cavalo | Cenoura, trigo ou cacau |

### Revisão da seção 11.9

1. **Peso e alcance.** Da Roça avança o corpo e inclina o tronco ao oferecer a porção. A rotação do corpo e a distância ao alvo determinam a leitura do gesto. A mão ainda pode ficar afastada do focinho, em especial nas espécies baixas.
2. **Animação.** O gesto de 0,69 s usa o braço da oferta e o outro como contrapeso. A cabeça do animal acompanha a aproximação. O movimento retorna ao repouso com a capa ativa e preserva a liberdade de mudar de ação.
3. **Contato.** Aos 0,32 s, o jogo confere novamente o alvo, o alcance, a ação e o item antes do consumo. A porteira verifica a ocupação e muda de posição de uma vez. Falta interpolar o giro das dobradiças.
4. **Efeitos.** Folhas, coração, lenços, pequeno salto no nascimento e crescimento de escala distinguem as etapas. Pintinhos têm penugem amarela e bezerros começam sem chifres. Em grupos apertados os corpos ainda podem se sobrepor.
5. **Som.** O contato aciona o som de alimentação. O nascimento chama a voz da espécie e a porteira usa o som de abertura. Falta conferir de ouvido a sincronização e o volume em aparelho real.
6. **Expressão.** O protagonista reage com satisfação. O animal fecha os olhos e mastiga. O enquadramento amplo limita a leitura dos olhos.
7. **Ambiente.** Os animais respeitam cercas, vãos, água e desníveis. O par é escolhido pela distância entre os adultos, com preferência pelo mais próximo que esteja do mesmo lado da cerca. As travessas da cerca se ligam às vizinhas, inclusive ao atualizar a borda entre setores.
8. **Personalidade.** A reação breve do recém-nascido e o filhote tentando acompanhar os pais dão movimento ao curral. Não há falas obrigatórias nem piadas repetidas.
9. **Fluidez.** A separação do grupo consulta vizinhos em uma grade local a cada décimo de segundo. A simulação distante para e o relógio continua contando o crescimento. A posição e a identidade vêm do mesmo registro salvo. O seguimento é direto e pode parar em obstáculos ou quando o jogador sai do alcance. Ainda faltam desvio de rotas complexas, montaria e transporte marítimo de companheiros.

### Verificação e limites

- **Do zero, no Chromium.** Ensaio complementar na semente 707333 sem injetar itens. O jogo começou com os 36 espaços vazios. A árvore natural em (15, 21) caiu em sete golpes, a coleta por proximidade rendeu duas fibras e as duas vacas geradas pela semente receberam uma porção cada. O salvamento devolveu os dois adultos e uma única cria. Os deslocamentos até a árvore, os itens e os animais foram feitos por posicionamento de teste.
- **Persistência.** O verificador interrompe a oferta por troca de item, repete o comando rapidamente, confere o consumo, a proteção do filhote, o leite, o nome, o afastamento, a recarga, o crescimento e o radar sem revelar área. Valida a rejeição de um registro sem origem. Na semente 710021 confere receita, consumo, abertura e fechamento, bloqueio por animal e recarga da passagem. Pares controlados em 710030 a 710035 exercitam as seis espécies. Em 710041 uma cerca isola o pretendente mais próximo e o par válido fica a mais de cinco blocos do jogador, mas dentro do alcance do outro adulto.
- **Seguimento e tela.** Em percurso controlado, uma vaca reduziu a distância de cinco para 1,13 bloco em 3,1 segundos simulados. A posição se manteve ao suspender o setor e recarregar. Em Chromium com toque emulado a 844 × 390, duas ofertas pelo botão de ação produziram um bezerro. Foi possível salvar o nome Canela e escolhê-la no caderno. O destino apontou o animal e o contexto WebGL retornou zero.
- **Inspeção.** A sequência de imagens de jogo usa duas vacas reposicionadas, curral preparado, trigo fornecido, câmera próxima e comandos pelo teclado. A prévia silenciosa repete a cena em câmera lenta. A revisão se apoiou em PESQUISA.md e nas capturas desta versão. Não houve nova análise de trailers externos. Ainda falta jogar uma sessão prolongada em aparelho físico, ouvir as interações e conferir a leitura dos gestos nas seis espécies em escala normal. A avaliação artística segue aberta.
- **Continuação.** Verificar as rotas em currais com esquinas, testar o limite de criação em celular e revisar alcance da mão por espécie. Manter travessia de encostas, cavernas e salvamento entre as próximas prioridades. Campanha, finais e expansão de masmorras ficaram fora desta rodada.
- **Suíte do pacote final.** O comando de verificação documentado acima com `AMOSTRA_RAPIDA=1` terminou com “Dez ensaios sem gravar” e “Jornada 3D aprovada”. Incluiu a regressão da distância entre adultos, as seis espécies e a comparação do armazenamento antes e depois dos ensaios. A amostragem reduz quadros desenhados e não mede FPS. O ZIP passou em `unzip -t` e o HTML extraído corresponde byte a byte ao testado.
