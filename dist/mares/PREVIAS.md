# Maré de Cacau · Sala de ensaios

Na versão de testes, abra **Pausa → Sala de ensaios** e escolha uma das dez cenas. Use **Pausa** para repetir, trocar de cena ou voltar à partida. Os nove primeiros ensaios usam a semente 1978 e o décimo usa 2066. Cada demonstração roda em memória. Você pode assumir os controles depois da demonstração. O que fizer ali é temporário.

As prévias de 1 a 6 usam as funções de desenho, os modelos e os tempos de animação do jogo. Para inspecionar a silhueta e o contato, aproximei a câmera e renderizei os cubos por software. A luz e as texturas são simplificadas. Os GIFs não incluem som, interface, sombras do WebGL ou pós-processamento.

## 1 · Praça e controles

![Praça da guilda com Da Roça entre Seu Edilson, Lucas, a fogueira e a bancada](previas/paisagem.gif)

Os cacaueiros jovens em primeiro plano têm copa mais compacta. Os galhos acompanham a altura de cada espécie. No jogo, confira a visibilidade da trilha e experimente os novos botões de combate, a vida segmentada e os menus. A leitura em celular físico ainda precisa de conferência.

## 2 · Corrida pela trilha

![Da Roça corre pela trilha com apoio alternado dos pés e movimento da capa](previas/corrida.gif)

Observe a flexão do joelho de apoio, o instante com os dois pés no ar e o atraso da capa. Use **Shift** e as teclas de direção ou empurre o analógico até a borda. Troque de herói pelo retrato. As teclas de 1 a 9 selecionam a barra rápida.

## 3 · Forja da espada

![Metal aquecendo, martelo atingindo a lâmina, resfriamento e inspeção](previas/forja.gif)

Siga a peça da brasa até a bigorna. O cotovelo acompanha a posição do metal a cada martelada. Na primeira revisão, o martelo passava ao lado e duas tenazes apareciam ao mesmo tempo. A sequência acima já inclui a correção. A primeira fabricação dura 6,8 segundos e a repetição da receita dura 3,25.

## 4 · Combate na mina

![Combo de três ataques contra um besouro na mina](previas/combate.gif)

A carapaça se abre antes da mordida. O rastro acompanha a ponta da arma e o inimigo recua ao receber o golpe. Após a sequência, teste **F** para aparar, **J** para responder e **R** para carregar.

## 5 · Extração de ferro

![Três golpes de picareta na jazida com mira, rachaduras e fragmentos](previas/mina.gif)

A mira se fecha no ponto de contato. Compare o primeiro impacto com a quebra do veio no terceiro. A sala usa uma picareta sem melhorias.

## 6 · Vigília noturna

![Criatura da noite se prepara para atacar Da Roça na trilha](previas/noite.gif)

Observe o tronco recuar e os olhos mudarem de cor antes do golpe. Saia da área laranja com **Espaço** ou o botão de esquiva.

## 7 · Luz e marés

A cena percorre 24 horas em 16 segundos. Só a iluminação e a hora exibida avançam depressa. Você pode correr, usar a bancada e seguir a trilha para leste até a praia. Observe a sombra dos galhos e o contorno da espuma entre os blocos de areia e o mar.

Capturas do próprio jogo no Chromium, com WebGL e sem a camada dos controles.

![Sombras compridas no fim da tarde](previas/entardecer.jpg)

![Fogo da praça sob o luar](previas/luar.jpg)

![Quebra das ondas na areia](previas/costa.jpg)

## 8 · Serrote, balde e moqueca

![Da Roça corta a madeira, acende as tochas, ajusta o balde e prova a moqueca](previas/oficina.jpg)

A cena dura cerca de dez segundos. Observe a mão que apoia a madeira, o curso da serra e a serragem que sai do corte. Em seguida, as ripas do balde sobem, o martelo assenta os aros e a alça se ergue. Por último, acompanhe a colher da panela até a boca de Da Roça. Use **Z** ou a lupa para alternar entre a câmera de detalhe e a de exploração.

Na partida, aproxime-se da bancada de madeira na praça e use **E** ou o botão de interação. O diário mostra a etapa atual e o tempo transcorrido. A primeira fabricação de três tochas leva 3,15 s. A moqueca leva 3,4 s e mantém a recompensa de dois bolos da receita original. Repetir uma dessas receitas leva 58% do tempo inicial. O balde leva 2,65 s e só precisa ser feito uma vez.

![Menezes e Nikolas Batata em horários diferentes na mesma bancada](previas/turma-bancada.jpg)

Para comparar a luz, troque de herói pelo retrato na partida. As capturas acima usam horários fixados durante a verificação no Chromium. Na cena 8, a demonstração começa de manhã com Da Roça.

## Gestos na partida

![Três momentos da bebida, da abertura do baú e do recolhimento da vara em WebGL](previas/gestos.jpg)

- No carro vermelho da primeira ilha, pegue a garrafa uma vez para ver o gesto de beber e a reação de Da Roça.
- Entre na mina e procure o baú em uma galeria lateral. A tampa acompanha a dobradiça e a recompensa só pode ser recolhida uma vez.
- Aproxime-se de um cardume de barco e pressione **J** ou o botão da espada. Observe o recolhimento da linha.

---

Para testar em uma cópia da branch `chatgpt/rpg-mares`, rode `python3 -m http.server 8080 --directory dist` na raiz do projeto. Abra `http://localhost:8080/mares/?ensaio=1`. Com Playwright e Chromium disponíveis, execute `node dist/mares/verificar.cjs` em outro terminal.

## 9 · Passos, capa e impulso

Em Pausa → Sala de ensaios, escolha **Passos, capa e impulso**. Da Roça sai do arco do Porto na manhã do primeiro dia, na semente 1978. O ensaio abre a vista da trilha removendo árvores em primeiro plano só na memória da demonstração. Observe o tronco virar antes da ponta da capa. A sequência automática inclui corrida, rolamento, dash, salto, retorno e ataque. Use a lupa para comparar a câmera próxima com a normal. Depois, tente a mesma sequência segurando Shift e D + S. Use Espaço, Q, L e J. Na tela de toque, mantenha o analógico na borda enquanto pressiona o outro botão.

Na partida, escolha **I**. Toque na pedra, selecione Dividir e toque num espaço vazio. Arraste de volta para juntar. Use o botão sob o modelo para girar o herói. Retire a capa, confira as costas, equipe de novo e feche. **U** usa o item. No celular, toque outra vez no espaço ativo. Ao soltar uma pilha, afaste-se e volte para recolhê-la. Ferramentas essenciais ficam com a turma, mesmo desgastadas. Repare com uma pedra. Abra Pausa → Teclas e atalhos para redefinir rolo, dash, salto e mochila.

Em **M**, amplie uma das ilhas na faixa inferior e marque uma mina ou lagoa. A direção do mapa é norte para cima. O radar acompanha os eixos da câmera. Role a carta para gerar um mundo novo ou voltar a um anterior. Os mundos antigos preservam a geografia de origem. A versão de teste guarda tudo neste navegador.

## 10 · Arco na vigília

Abra **Pausa → Sala de ensaios → Arco na vigília**. Às 20h20, no caminho leste do Porto do Cacau, Da Roça mira uma Sombra do Cacau entre duas tochas. A câmera da demonstração enquadra os dois. Use a lupa para comparar com a visão usual. A clareira vem da semente 2066 e as árvores permanecem intactas.

A mão de apoio ergue o arco. O herói gira o tronco, fecha um olho e puxa a corda. Depois de soltar, o cotovelo recua e a corda vibra brevemente. A flecha ilumina a superfície até o impacto. O segundo disparo termina o encontro. Aperte Pausa e escolha a cena outra vez para repetir.

Na partida, selecione o arco na barra (posição inicial 4), afaste-se da praça à noite e use J ou o botão de ataque. Teste com o alvo atrás de uma árvore. O marcador automático ignora a criatura encoberta e o tronco detém um disparo manual. Role logo no início da preparação para cancelar sem desgaste.

**Medição do contato.** O teste amostra 61 poses por herói em oito orientações. As distâncias usam as matrizes do desenho após a rotação do tronco. O apoio é medido durante todo o ciclo, e a mão de tração é comparada com a corda entre o encaixe e a soltura. O teste também verifica interrupção, som, colisão com um tronco, durabilidade e vitória com dois disparos. A câmera do ensaio não modifica a câmera normal.

## Registro de teste · Passos e trilhas

Ambiente isolado em Chromium, com WebGL por software, HTML empacotado e eventos reais do Playwright. A simulação avança em passos controlados. Para repetir os testes com amostragem visual reduzida, defina AMOSTRA_RAPIDA=1 e CHROMIUM com o caminho do executável ao rodar verificar.cjs. Sem a variável de amostragem, o roteiro desenha mais quadros.

| Verificação | Resultado observado |
|---|---|
| 1 e 2 · correr, rolar e continuar | Na estrada a leste, semente 729003, Shift + D + S e Espaço. Deslocamento de 2,62 blocos em 0,36 s. Os primeiros 50 ms após o rolo mantiveram 5,8 blocos/s. |
| 3 e 4 · dash andando e correndo | Acionamento por toque na caminhada e Q na corrida. Em pista livre, 3,85 blocos em 0,205 s. Recarga independente de 1,32 s, contra 0,72 s para rolar. |
| 5 · mudanças de direção | Oito inversões, teste de inclinação, salto com corrida mantida e aterrissagem. |
| 6 · combinar | Dash, J antecipado, rolo durante a janela de contato e novo J. A fila de 180 ms entregou os golpes após as esquivas. Conferida também a tecla Y no lugar de Q. |
| 7 · colisões | Ambas as manobras pararam diante da bancada do Porto, da coluna do arco e da parede sul da sala final. |
| 8 · capa | Conferidos os sete segmentos e o repouso depois da corrida. Inspeção de quadros aproximados da corrida, rolamento, dash, salto, curva, ataque e parada. O ensaio 9 deixa livre o primeiro plano para facilitar a leitura. |
| 9 e 10 · trocar e empunhar | Teclas 1–9, roda, toque e botões superiores simulados. Nos nove espaços iniciais, conferido o item enviado ao desenho da mão do jogador. Arco disparado às 20h20 contra uma criatura noturna com perda de uma unidade de durabilidade. |
| 11 e 12 · mochila | Abrir com I, mover machado, dividir três pedras por toque, juntar por arrasto, remover capa e recusar alimento no lugar da capa. |
| 13 · coletar, usar, descartar | Soltar pedras, sair do raio e voltar. Consumo de bolo com recuperação de 60 PV. Excedente de 4.000 madeiras permaneceu no chão e reentrou nos espaços livres depois da recarga. |
| 14 · persistência | Conferidas as pilhas, desgaste, equipamento, seleção e migração da bolsa antiga. Outra semente pôde ser gerada, ampliada e abandonada para retornar à 1978. |
| 15 · desempenho e regressões | Uma medição local de 240 passos a 1/120 s sem desenho levou 9,6 ms. Não equivale a FPS. Conferidos os dois finais, dez etapas da forja, receitas, nado, barco, pesca e rotas de 300 minas. |

**Orientação e tela.** Em 100 sementes de 1030 a 1129, houve 100 conjuntos distintos de lagoas. Os centros das 500 lagoas tinham água, as estradas centrais até 20 blocos de cada lado ficaram secas e os 1.000 marcos e entradas conferidos estavam em terra. Em 568×320, 320×568, 390×844, 760×416 e 1280×740 não houve sobreposição entre os retângulos de barra, analógico, ação, atalhos e combate na praça inicial. Conferência visual adicional da mochila, radar e carta em retrato e paisagem. Testar em telefone e controle físicos, inclusive toque simultâneo e taxa de quadros com muitos inimigos.
