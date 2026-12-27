# Maré de Cacau · Sala de ensaios

Na versão de testes, abra **Pausa → Sala de ensaios** e escolha uma das seis cenas. Use **Pausa** para repetir, trocar de cena ou voltar à partida. A sala abre a semente 1978 em memória. Você pode assumir os controles depois da demonstração. O que fizer ali é temporário.

As imagens abaixo usam as funções de desenho, os modelos e os tempos de animação do jogo. Para inspecionar a silhueta e o contato, aproximei a câmera e renderizei os cubos por software. A luz e as texturas são simplificadas. Os GIFs não incluem som, interface, sombras do WebGL ou pós-processamento.

## 1 · Praça e controles

![Praça da guilda com Da Roça entre Seu Edilson, Lucas, a fogueira e a bancada](previas/paisagem.gif)

Os cacaueiros jovens em primeiro plano têm copa mais compacta. Os galhos acompanham a altura de cada espécie. No jogo, confira a visibilidade da trilha e experimente os novos botões de combate, a vida segmentada e os menus. A interface ainda precisa de inspeção em navegador.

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

---

Para testar em uma cópia da branch `chatgpt/rpg-mares`, rode `python3 -m http.server 8080 --directory dist` na raiz do projeto. Abra `http://localhost:8080/mares/?ensaio=1`. Com Playwright e Chromium disponíveis, execute `node dist/mares/verificar.cjs` em outro terminal.
