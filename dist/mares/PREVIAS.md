# Maré de Cacau · Sala de ensaios

Na versão de testes, abra **Pausa → Sala de ensaios** e escolha uma das oito cenas. Use **Pausa** para repetir, trocar de cena ou voltar à partida. A sala abre a semente 1978 em memória. Você pode assumir os controles depois da demonstração. O que fizer ali é temporário.

As prévias de 1 a 6 usam as funções de desenho, os modelos e os tempos de animação do jogo. Para inspecionar a silhueta e o contato, aproximei a câmera e renderizei os cubos por software. A luz e as texturas são simplificadas. Os GIFs não incluem som, interface, sombras do WebGL ou pós-processamento.

## 1 · Praça e controles

![Praça da guilda com Da Roça entre Seu Edilson, Lucas, a fogueira e a bancada](previas/paisagem.gif)

Os cacaueiros jovens em primeiro plano têm copa mais compacta. Os galhos acompanham a altura de cada espécie. No jogo, confira a visibilidade da trilha e experimente os novos botões de combate, a vida segmentada e os menus. A leitura em celular físico ainda precisa de conferência.

## 2 · Corrida pela trilha

![Da Roça corre pela trilha com apoio alternado dos pés e movimento da capa](previas/corrida.gif)

Observe a flexão do joelho de apoio, o instante com os dois pés no ar e o atraso da capa. Use **Shift** e as teclas de direção ou empurre o analógico até a borda. Troque de herói com **1**, **2** ou **3**.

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

Para comparar a luz, use o retrato ou as teclas **2** e **3** na partida. As capturas acima usam horários fixados durante a verificação no Chromium. Na cena 8, a demonstração começa de manhã com Da Roça.

## Gestos na partida

![Três momentos da bebida, da abertura do baú e do recolhimento da vara em WebGL](previas/gestos.jpg)

- No carro vermelho da primeira ilha, pegue a garrafa uma vez para ver o gesto de beber e a reação de Da Roça.
- Entre na mina e procure o baú em uma galeria lateral. A tampa acompanha a dobradiça e a recompensa só pode ser recolhida uma vez.
- Aproxime-se de um cardume de barco e pressione **J** ou o botão da espada. Observe o recolhimento da linha.

---

Para testar em uma cópia da branch `chatgpt/rpg-mares`, rode `python3 -m http.server 8080 --directory dist` na raiz do projeto. Abra `http://localhost:8080/mares/?ensaio=1`. Com Playwright e Chromium disponíveis, execute `node dist/mares/verificar.cjs` em outro terminal.
