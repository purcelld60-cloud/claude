# Arte da Campanha 1: estudo completo de cenários, golpes, animação, luz, shaders e lutas

Este guia descreve, a partir do código, como a campanha 1 desenha o mundo e as lutas, e como fazer arte nova no mesmo padrão (Origens, Ilhéus, campanhas futuras). Ele complementa o [LUTAS-C1.md](LUTAS-C1.md), que cobre a mecânica das lutas (vida, dano, ciclo, golpes, avisos). Aqui o assunto é **o que aparece na tela e por quê**.

Regras da Andrea que valem para tudo abaixo:
- Tudo em **pixel art desenhada em código**. Nada de círculo liso, degradê liso, traço fino ou quadrado chapado sem textura.
- Nada "seco" ou vazio: cenário com **muitas camadas de parallax, muita vida animada e muitos objetos com textura**.
- Silhueta preta na frente do herói **só onde faz sentido** (o incêndio do Origens). Ela foi recusada no resto.
- Cenas alegres que **escurecem com o progresso** da história.
- Os golpes do Da Roça são **copiados da C1**, nunca refeitos.

## Mapa dos arquivos (todos em `dist/`)

| Assunto | Arquivo | Objeto global |
| --- | --- | --- |
| Cenários HD da C1 (roça, escola, academia, quadra, praça, favela, tinta, campo, Bigodon, pátio, casa da Rayssa) e **arenas de chefe** | `hd-maps.js` | `HdMaps` (e `HdMaps.kit`) |
| Cantina do Igor e corredor do Kaique (luz depois dos atores) | `hd-scene.js` | `HdScene` |
| Arte antiga (modo BAIXA), personagens, chefes, capangas | `art.js` | `Art` |
| Acabamento: céu, textura de chão, materiais | `scene-details.js` | `SceneDetails` |
| Vida em volta do herói: capim que dobra, poeira dos passos, amassar e esticar, folhas no vento | `scene-life.js` | `SceneLife` |
| Bichos: galinha, pombo, pardal, borboleta, cachorro, gato, pipa, bola, lata | `critters.js` | `Critters` |
| Hora do dia | `daytime.js` | `DayTime` |
| Clima: chuva, neve, vento, poeira, poças | `weather.js` | `Weather` |
| Sombra e luz no herói | `hero-shadow.js` | `HeroShadow` |
| Pós-processamento WebGL | `shader.js` | `Shader` |
| Qualidade BAIXA/MÉDIA/ALTA | `graphics.js` | `Graphics` |
| Golpes do herói (contato, gás, dash, tiro) | `campaign-vfx.js` | `CampaignVfx` |
| Área de acerto = desenho; aviso no chão; ondas, erupções, fumaça, brasa, feixe | `golpes.js` | `Golpes` |
| Arte própria dos tiros, colunas, sinais e corpo de cada chefe | `golpes-chefes.js` | `GolpesChefes` |
| Impacto dos golpes inimigos | `impactos.js` | `Impactos` |
| Antecipação, recuo, rastro, estrelinhas do chefe | `boss-fx.js` | `BossFx` |
| Palco da arena: holofotes, torcida, partículas, brilho no chão, vinheta | `boss-arena.js` | `BossArena` |
| Efeitos prontos da pixelfx (MIT) com paletas do jogo | `fx-pixel.js` + `vendor/pixelfx.js` | `FxPixel` |
| Aura, catarro e troca de fase do Nikolas | `nikolas-fx.js` | `NikolasFx` |
| Câmera e grão das cutscenes | `cinema-fx.js` | `CinemaFx` |
| Drama da luta: placa do chefe, anéis, congelamento, clarão | `game.js` (`epic*`, `drawEpicWorld`, `drawEpicScreen`) | — |

Comparação (C3 e Origens): `ilheus/pixel.js` (`IlheusPx`), `ilheus/cenarios.js`, `ilheus/decor.js`, `origens/cenarios.js`, `origens/retoques.js`, `origens/luta-arte.js`, e as lutas no motor da C1 em `ilheus/luta-c1.js`, `origens/luta-c1.js` e `origens/arenas-c1-*.js` (branch `claude/project-thread-eavfa0`).

---

## 1. Grade e densidade do pixel

- **Resolução de arte:** 480x270 (482 nos mapas, por causa do arredondamento da câmera), ampliada **2x sem filtro** para 960x540. Um pixel de arte = 2x2 pixels de tela.
- **Chão:** y = 220 em pixels de arte (`FLOOR`), que vira y = 440 na tela. Todo cenário, arena e personagem usa esse chão.
- **Uma densidade só.** Cenário, personagem, golpe e interface usam o mesmo tamanho de pixel. Quem desenha em coordenadas de tela (960x540), como as arenas do Ilhéus, deve andar em **blocos de 2 px** ou mais.
- **Sem borrão.** `imageSmoothingEnabled = false` em todo canvas; posições com `Math.round`. O shader lê a textura com `NEAREST` e só desloca a imagem em pixels inteiros.
- **Câmera em meio pixel:** os mapas desenham a camada baixa em `camL = floor(camera / 2)` e compensam o resto com `sub = round(camera) - camL * 2` na hora de ampliar. Assim o cenário anda liso sem quebrar a grade.
- **Retângulo é o átomo.** `R(c, x, y, w, h, cor)` é a função de desenho de quase tudo. Formas redondas saem de fileiras de retângulos:
  - `ell()` do `hd-maps.js`: elipse em fileiras de 1 px, com cache por cor e tamanho (até 1.500 formas guardadas);
  - `disco()` do `golpes-chefes.js` e do `impactos.js`: fileiras de 2 px;
  - `limb()` do `art.js`: braço e perna em blocos alinhados na grade de 2 px ("sem girar sprite");
  - `dither()`: faixa pontilhada para trocar de cor sem degradê;
  - `IlheusPx` (C3): tudo numa grade de 4 px (disco, anel, linha, curva, brilho em anéis, vinheta em faixas, nuvem, copa, furo de lanterna).
- **Degradê:** na arte de fundo é sempre em **faixas** (`for (i...) R(..., css(mix(a, b, i/15)))`) ou **pontilhado Bayer 4x4** (`ditherRamp` e `ditherShade` no `art.js`). Degradê liso do canvas só aparece em **luz somada** (`lighter`, `screen`, `soft-light`), nunca na forma de um objeto.
- **Giro:** objetos que giram andam em degraus: tiros dos chefes a cada 45° numa frequência de 10 quadros/s (`giro45`); engrenagens do Origens em passos (`passo/80`); no C3 a regra é **90°**.
- **Relógio em degraus:** `Q(t, fps) = floor(t * fps)` dá o quadro da animação (12 ou 14 quadros/s nos golpes). Isso dá cara de quadro desenhado, em vez de movimento contínuo de vetor.

## 2. Cenário: as camadas

### 2.1 A ordem de desenho de um mapa HD (`HdMaps.draw` → `MAPS[cena].draw`)

Tudo é desenhado num canvas baixo (482x270) e ampliado 2x de uma vez. A roça (`farm`) é o modelo:

| # | Camada | Parallax | Como é feita |
| --- | --- | --- | --- |
| 1 | Céu da hora do dia | fixo + nuvens | `sky()`: degradê em faixas com as cores do `DayTime`, sol/lua no lugar do shader, cirros finos e nuvens com volume. Na hora dourada a barriga das nuvens pega laranja e rosa. |
| 2 | Serra mais longe | 0,04 | `tile(far[0])`, imagem pronta e repetida. |
| 3 | Serra média | 0,10 | `tile(far[1])` + **névoa** do horizonte (`haze`, mais quente na hora dourada, neblina baixa de manhã). |
| 4 | Morros perto | 0,22 | `tile(far[2])`. |
| 2-4b | **Relevo pelo sol** | igual | cada serra tem duas versões extras (`far[3]` luz da esquerda, `far[4]` da direita) por cima, com alfa pela força do sol: encosta virada para o sol clareia. |
| 5 | Fumaça das chaminés | 1 | 6 bolinhas por casa subindo e sumindo. |
| 6 | Meio do mapa inteiro | 1 | `mids[0] = buildFarmMid()`: **desenhado uma vez** (2.400 px de largura) com plantio ao fundo, chão em camadas (grama, terra, pedras, raízes) e objetos nos mesmos lugares do mapa antigo (casas, cercas, placas). |
| 7 | Neve nos telhados | 1 | só com `Weather.cover`. |
| 8 | **Sombras projetadas** | 1 | `slant()`: casa, cerca, poste e árvore jogam sombra inclinada pelo sol (comprida cedo e no fim da tarde). Cada sombra é registrada com `shadeAdd` para escurecer o herói quando ele passa. |
| 9 | Árvores ao vivo | 1 | `tree()`: a copa balança com o vento e **chacoalha e solta folhas** quando o Da Roça passa por ela (`HdMaps.touch`). |
| 10 | Sol nas paredes | 1 | lado da casa virado para o sol clareia em 28 colunas pontilhadas, o outro escurece; telhado idem; vidro da janela brilha. |
| 11 | Vida do lugar | 1 | varal com roupa ondulando linha a linha, milharal balançando, borboletas batendo asa. |
| 12 | Folhas no ar | 1 | `leavesDraw`. |
| 13 | Texto do lugar | 1 | `farmText`, em fonte Pixel, no mundo. |

Depois dos atores vem o **passo de luz** (seção 5).

Cada cenário da C1 segue o mesmo molde com peças próprias:
- **Academia:** janelas com persiana. O céu só aparece pelas frestas, e cada fresta desenha uma listra de luz no chão inclinada pela hora (`blindsLight`).
- **Quadra e campo:** refletores, arquibancada com torcida desenhada ao vivo, bandeirinhas, bola quicando.
- **Favela:** duas fileiras de casas atrás (0,2 e 0,4), fios com roupa, pipa no céu, janelas que acendem à noite e são recortadas com `destination-out`.
- **Praça Camacan:** rio com faixas, ondinhas andando e reflexo do sol ou da lua; o shader ainda espelha a cena na água.
- **Reino da Tinta:** tudo preto, menos em volta da **tocha do herói** e dos tinteiros luminosos (`darkness`).
- **Bigodon e casa da Rayssa:** interiores com luz ambiente própria (`amb: roomAmb(.6)`), vitral desenhando luz no chão.

### 2.2 Regras de composição que se repetem

- **Fundo fixo desenhado uma vez, vida desenhada ao vivo.** O pesado (paredes, chão, plantio) vai para um canvas guardado (`buildXxxMid`, `aLayer`, `cached`). O que mexe (árvore, gente, água, bicho, luz) é desenhado a cada quadro, por cima.
- **Parallax em faixas de profundidade:** céu 0 a 0,05; montanha/cidade longe 0,04 a 0,1; meio 0,2 a 0,48; chão 1. No Origens, o primeiro plano anda **1,25x** a câmera.
- **Tudo o que está longe é mais claro, mais frio e com menos contraste.** Névoa entre a segunda e a terceira camada.
- **Objetos nos lugares do mapa antigo.** Portas, missões e colisões continuam valendo porque o cenário novo só troca o desenho.
- **Material em toda superfície:** reboco com 1.100 pontinhos e rachaduras de 9 passos (`hd-scene.js`), azulejo com brilho e peça lascada (7% e 2,5% de chance), lajota com perspectiva (`tileFloor`), calçamento com junta e matinho (`paving`), tijolo com variação de tom por peça (Origens `tijolos`), chapa rebitada, cano com flange, viga treliçada.
- **Luz e sombra no próprio objeto:** borda de cima 1 px mais clara, borda de baixo e lateral 1 px mais escura (`R(c, x, y, w, 1, claro)`, `R(c, x, y + h - 1, w, 1, escuro)`). É o que faz um retângulo virar objeto.
- **Contorno:** personagens e objetos principais com contorno escuro **colorido** (`#2c3030`, `#263b42`, `#14211d`), não preto puro. Fundo sem contorno, para separar das camadas da frente.
- **Paleta:** sombra puxa para o frio (azul, roxo), luz puxa para o quente. Vermelho-alaranjado é reservado para perigo; amarelo vivo para o que é interativo ou recompensa.
- **Texto do lugar** escrito no cenário (placa, letreiro, faixa) com a fonte Pixel, nunca como interface.

### 2.3 Vida no cenário (nada parado)

| Fonte | O que faz |
| --- | --- |
| `hd-maps.js` | árvores com vento e reação ao toque, varal, milharal, borboletas, fumaça de chaminé, bola quicando, torcida, rio com ondas, pipa, globo espelhado girando, pombo |
| `art.js` (`liveBackground`, `windowPerson`) | vizinhos na janela que **viram e acenam** quando o herói passa; avião a cada ~38 s e bando de pássaros em V a cada ~23 s |
| `critters.js` | bichos espalhados por cena (tabela `PLAN`: tipo, espaçamento e chance), que fogem do herói; galinha na roça, pombo na praça, cachorro, gato e pipa na favela |
| `scene-life.js` | tapete de capim na frente que **dobra embaixo dos pés** (mola por tufo) e balança com o vento; mato nas rachaduras dos pisos; folhas e pétalas voando; poeira dos passos na cor do chão (`DUST`) |
| `weather.js` | chuva inclinada pelo vento, respingo e poças que crescem e brilham; neve que vai branqueando o chão e pegadas; vento com folhas; poeira baixa nos lugares secos |
| `world-life.js` | objetos com história (bomba do pomar, sino, ventilador com bilhete) |

Medidas de referência: 22 folhas no ar ao mesmo tempo, 8 borboletas, 22 pés de milho, partículas de poeira com teto de 70 (14 no modo BAIXA).

### 2.4 Comparação com C3 e Origens

- **C3 (Ilhéus)** usa o mesmo molde (482x270, chão 220, céu da hora, luz à noite e shader) pelo kit `CampanhaCenarios.arte` e pelo `HdMaps.kit`. O `ilheus/decor.js` acrescenta um **meio** (móveis, objetos, textura) e uma **frente** baixa (capim, pedra, grade) com parallax maior, embaixo dos pés.
- **Origens** é o padrão mais alto que a Andrea aprovou ("pqp tá mt foda" no incêndio): muitas camadas, textura em tudo (tijolo, reboco descascado, chapa, cano, CRT, engrenagem que gira em passos, esteira), **oclusão de contato** (`ao()`: faixa escura de 14 px na base de cada objeto), **feixes de luz** somados em fileiras de 2 px (`feixe()`), poeira no ar (`poeira()`), faísca de solda, neon que falha de vez em quando (`neon()`).
- O que a C3/Origens fazem melhor e vale levar para qualquer cenário novo: oclusão de contato embaixo dos objetos, feixe de luz com poeira dentro, neon e lâmpada que falham de vez em quando, e uma frente que passa mais rápido que o chão.
- O que a C1 faz e as novas às vezes esquecem: **sombra projetada pelo sol** com `shadeAdd`, **relevo das montanhas pelo lado do sol**, árvore que reage ao toque e bichos que fogem.

## 3. Luz

A luz da C1 tem cinco camadas que se somam. Nenhuma muda jogo, só cor.

### 3.1 Hora do dia (`daytime.js`)

O dia inteiro passa em **6 minutos** (começa às 15h30). Modos fixos: manhã 8h12, tarde 13h30, pôr do sol 17h42, noite 22h.

| Hora | Céu em cima | Céu embaixo | Luz ambiente | Sol/lua | Noite |
| --- | --- | --- | --- | --- | --- |
| 0 | `#0b1030` | `#1c2a55` | `#7d8ccc` | `#8fa8ff` | 1 |
| 6,2 | `#4a5aa0` | `#f0a078` | `#dcbcb0` | `#ffb07a` | 0,45 |
| 8 | `#5aa0e0` | `#c8e4f0` | `#fff4e6` | `#fff1c8` | 0 |
| 12 | `#3f8fe0` | `#bfe2f5` | `#ffffff` | `#fff8dc` | 0 |
| 16 | `#4a90d8` | `#f2dcae` | `#fff0d8` | `#ffe2a0` | 0 |
| 17,8 | `#5a5aa8` | `#ff9a5a` | `#ffc89a` | `#ff9a4a` | 0,3 |
| 19 | `#2a2a68` | `#a0507a` | `#a890c0` | `#c88ab0` | 0,85 |
| 20,5 | `#0d1236` | `#22305e` | `#7d8ccc` | `#8fa8ff` | 1 |

`DayTime.state()` devolve `top`, `bot`, `amb`, `sun`, `night`, `sunT` (0 nasce, 1 se põe) e `moonT`. Cutscenes travam a hora com `DayTime.force(h)`.

### 3.2 Passo de luz do cenário (`HdMaps.finish`, depois das pontes)

1. **Multiplica** a tela pela luz ambiente (`multiply` com `s.amb`). Interiores usam a própria (`amb`).
2. **Luz direcional** (`dirLight`, só ao ar livre): `soft-light` quente do lado do sol e frio do lado oposto, `screen` em volta do sol e uma faixa laranja rasante no chão na hora dourada. Com o shader ligado a força cai para 55%.
3. **Luzes do lugar** (`MAPS[cena].lights`) num canvas próprio somado com `lighter`: janelas, postes (`lampGlow`, cone até o chão), refletores (`floodBeam`), lâmpadas (`bulbGlow`), poça de luz no chão (`pool`, achatada 0,28). Acendem com `a = (night - .12) * 1.4`.
4. Cada luz chama `lightAdd(x, top, a, reach)`, e cada sombra `shadeAdd(x0, x1, k)`. O `hero-shadow.js` lê essas listas.

### 3.3 Luz depois dos atores (`hd-scene.js`)

Na cantina e no corredor, a luz é aplicada **depois** dos personagens: eles escurecem à noite e clareiam debaixo das lâmpadas. Janela joga um quadrilátero de luz inclinado pela hora até o chão, com poeira subindo nele; lâmpada de tubo faz cone e poça (uma delas pisca); geladeira e estufa sempre acesas.

### 3.4 Luz no herói (`hero-shadow.js`)

- **Sombra projetada:** a silhueta do próprio Da Roça na pose do quadro, deitada no chão pelo ângulo do sol (comprida cedo e à tarde, curta ao meio-dia, fraca à noite e na chuva). No pulo, a sombra fica no chão, se afasta e clareia. Perto de postes, até 3 luzes (`lightsAt`) fazem sombras para o lado contrário. Montada em meia resolução e ampliada 2x, com a mesma grade do cenário.
- **Sombra sobre ele:** passando na frente de árvore, casa ou arquibancada, escurece com `shadeAt`, e debaixo de árvore ganha **manchas de luz das folhas** mexendo com o vento. Embaixo de plataforma também fica na sombra.
- **Luz do sol no corpo:** lado virado para o sol mais claro, o outro mais escuro.
- **Molhado e com neve:** escurece, brilho em cima, pingos caindo do chapéu e flocos nos ombros.

### 3.5 Escuridão com tocha

`HdMaps.darkness` (Reino da Tinta): tela preta com buraco em volta da tocha e dos tinteiros. No C3, `IlheusPx.furoDisco` faz o mesmo em degraus (lanterna, mira).

## 4. Shaders (`shader.js`, qualidade ALTA)

Um único fragment shader roda sobre o quadro pronto, num canvas WebGL **por cima** do canvas do jogo (não copia de volta: mais leve no iPhone). Os itens que dá para pegar ficam numa terceira camada 2D sem efeito (`Shader.items()`). Se o WebGL cair, a camada some e é recriada depois (até 6 vezes).

### 4.1 Efeitos em ordem

| Efeito | Uniforme | Como | Quando |
| --- | --- | --- | --- |
| Calor | `heat` | linhas ondulam em **pixels inteiros** | meio-dia nas cenas quentes (`HOT`: quadra, favela, campo); `calorFixo` liga mesmo sem sol (incêndio do Origens) |
| Aberração cromática | `ca` | vermelho e azul separados na borda, em pixels | só C3 |
| Reflexo na água | `water` | espelha o que está acima da linha d'água com ondas | `WATER[cena]` ou `s.agua` (pode ser função da câmera) |
| Relevo de luz | `relief`, `ldir` | normal estimada pelo brilho dos vizinhos a 2 px (1 pixel de arte), iluminada pelo lado do sol | 0,32 fora, 0,22 dentro, ×0,55 na lua |
| Brilho (bloom) | `bloom` | 8 direções, vizinhos acima de 0,86 a 0,88 espalham luz | sempre um pouco, mais à noite; `fx.bloom` soma |
| Raios de sol | `rays`, `sun` | 16 amostras até o sol, decaimento 0,905 a 0,938 | ao ar livre, ×0,15 na chuva |
| Halo das lâmpadas | `lamps` | cruz pixelada em volta dos pontos claros | só C3, à noite |
| Luz de contorno | `rim` | borda virada para o céu claro ganha um fio quente | ao ar livre com sol |
| Faixas e poeira dourada | `rays` | cone de faixas girando e pontinhos de poeira de 6 px | ao ar livre |
| Hora dourada | `golden` | luz rosada, sombra roxa, véu perto do sol | sol baixo |
| Névoa | `fogCol`, `fogY`, `fogAmt` | faixa no horizonte (y 0,56) com a cor de baixo do céu | ao ar livre, mais na chuva e na neve |
| Profundidade de campo | `dof` | só o topo do céu amacia | ao ar livre |
| Chuva | `wet` | mais frio e mais contraste | chuva |
| Correção de cor | `warm`, `night` | luz quente, sombra fria (mais azul à noite), saturação ×1,1, contraste ×1,07, compressão do branco | sempre |
| Split-toning | `split`, `shTint`, `hiTint` | sombra e luz com cores diferentes (desenho animado) | só C3/Origens |
| Grão | `grain` | blocos de 2 px | só C3/Origens |
| Vinheta | `night` | borda escura, mais forte à noite | sempre |

### 4.2 Como cada campanha liga o shader

- **C1:** `Shader.apply(canvas, { scene, camera, time, outdoor, arena })`. Tudo sai da hora do dia e do clima. Nada de `fx`.
- **Cenas novas (12+):** `Shader.agua(cena, [y0, y1])` e `Shader.calor(cena, k)` registram água e calor sem mexer na C1.
- **C3:** `shaderC3()` em `ilheus/jogo.js` devolve `fx` por cena:
  - normal: `bloom .12`, `split .3`, sombra `[.9,.97,1.12]`, luz `[1.07,1.01,.9]`, grão 0,012;
  - **sombrio** (noite, cena 88 ou a Firma forte à tarde): `bloom .32`, `split .42`, sombra roxa `[.9,.86,1.16]`, luz laranja `[1.1,.96,.86]`, `lampadas 1`;
  - **na arena** a aberração sobe 0,4, e **com vida abaixo de 30%** pulsa (`.4 + sin(t*6)*.2`). É o shader avisando perigo.
- **Origens:** tabela `SHADER[cena]` em `origens/cenarios.js` (`outdoor`, `calor`, `calorFixo`, `agua`, `fx`). Relâmpago: o `bloom` vai a 0,9 por 2 quadros a cada 7 s (cena 94); brasa: o `bloom` pulsa (cena 93); fogo: `calorFixo` oscilando.

### 4.3 Regras do shader

- Só aparência. Entrada, interface, física e saves não mudam.
- Tudo que desloca a imagem anda em **pixels inteiros**; a textura é lida com `NEAREST`.
- Efeito novo de uma campanha nova entra como **uniforme opcional com valor neutro** (0 ou `[1,1,1]`), lido de `s.fx`. A C1 não manda `fx`, então continua igual.
- Sem WebGL, o jogo fica como está (MÉDIA). Na BAIXA nada disso existe; o automático desce de nível se a média de quadro passar de 26 ms três vezes seguidas.

## 5. Animação

### 5.1 Da Roça (`art.js`, `character`)

- Catálogo de quadros: parado 4, andar 12, pulo 3, queda 3, pouso 3, dash 4, papel 6, peidão 6, voo 4 (`heroFrameCatalog`).
- **Perna em três poses** (contato, passagem, pé levantado), joelho dobrando separado, pé sobe até 7 px. Pernas e braços com `limb()` em blocos de 2 px, sem girar sprite.
- **Balanço:** parado `[0,-1,-2,-1]`; andando `(1 - cos(2φ)) * 1,2`.
- **Inclinação:** dash 8 px, andando 2, voo +4, recuo -6; no papel, -3 na antecipação e +4 no golpe.
- **Peidão:** agacha 5 px até 28% do golpe, solta, e sobe 2 px na recuperação ("comprime antes de soltar, depois mola para cima").
- **Amassar e esticar** (`SceneLife.heroScale`): mola amortecida (`k 210`, atrito 16); no pulo -0,14 de escala; no pouso até -0,2 × força; no ar estica com a velocidade (até +7% subindo, +4% caindo). A área se conserva: `sx = 1 / √sy`.
- **Poeira:** 2 contatos por passada (3 correndo), 6 no pulo, 6 a 12 no pouso, anel no pouso forte. Linhas de velocidade no dash e risco no golpe.

### 5.2 Chefes (`boss-fx.js`)

| Estado | Corpo | Em volta |
| --- | --- | --- |
| `windup` (aviso) | agacha 7%, alarga 5%, recua 2 px | partículas convergindo no chefe (até 26), brilho no chão |
| disparo (`firing`, 0,14 s) | recua 4 px, 3% mais alto | anel na mão |
| `dashing` | estica 7% e achata 5% | fantasmas a cada 0,045 s (até 5) |
| `recover` (abertura) | respira | **estrelinhas de tontura** em cima da cabeça |
| atingido | treme ±2 px | pisca |
| pouso | — | anel de poeira e `SceneLife.burst` |

O Igor tem poses próprias para a barrigada (braços para trás, sobe, abre para equilibrar, prepara o pouso) e mola de pouso com tremida (`jig`).

`golpes-chefes.js` desenha **no corpo** de cada chefe, ligado ao estado: carga (partículas sugadas para a mão, `suga`), disparo (jato saindo da `PONTA`: mão do Reeis, lápis do Marco, cigarro do Dedé) e rastro do avanço. A tabela `PONTA` diz de onde sai cada tiro.

Personagens de história também têm vida própria: o Dedé balança devagar, leva o cigarro à boca de tempos em tempos e solta fumaça em bolinhas; o Nikolas esfrega o nariz sem parar.

### 5.3 Princípios

- **Antecipação → golpe → recuperação** em todo ataque, do herói e do chefe.
- **Exagero no impacto, conserve a área** no amassar e esticar.
- **Quadros em degrau** (`Q(t, 12)`) nos efeitos; corpo pode ser contínuo, mas sempre arredondado para a grade.
- **Movimento reduzido:** quem tem `prefers-reduced-motion` não recebe congelamento, tremor forte, linhas de velocidade nem câmera de mão.

## 6. Arte dos golpes

### 6.1 Regra de ouro: o desenho é a área

`golpes.js` mede tudo a partir do desenho: corpo de cada chefe (`CORPO`), capangas (`CAPANGA`), raio de cada tiro (`TIRO`: papel 8, régua 10, tiro inimigo 8, gosma 12, lâmina de tinta 22, astral 15), onda de choque (26 de largura × 58 de altura), erupção (80), brasa (40), punho (×1,22 em cima, braço com a largura antiga). **Rastro, poeira e brilho ficam fora da área, fracos e transparentes, para não parecer perigo.** Confira com `?hitbox`.

### 6.2 Golpes do herói (`campaign-vfx.js`)

Só nasce efeito de um acerto confirmado. Até 18 eventos ao mesmo tempo. Duração: onda 0,62 s, gás 0,42, dash 0,28, lançamento 0,18, impacto 0,24.
- Impacto: estrela de contorno escuro (18 px para dano ≥ 40, 13 para menos) + 5 fagulhas; elétrico ganha raio em zigue-zague, fogo ganha labaredas.
- Gás: 4 nuvens de pixel indo até o raio do peidão (a área exata é do `Golpes.desenharGas`).
- Cores: gás `#9ecb4b`/`#bedc69`, elétrico `#85e3f3`, fogo `#f9b457`, dourado `#ffd376`, tinta escura `#263b42`, creme `#fff1bf`.

### 6.3 Golpes dos chefes

**Paletas de 4 tons** (sombra, corpo, luz, brilho) por material, em `golpes.js`:

| Material | Tons |
| --- | --- |
| gosma | `#24401c` `#4f8a2c` `#9ccf4a` `#e4f7a0` |
| fumaça | `#3a4044` `#7d8a8c` `#b8c3c0` `#eef3ec` |
| tinta | `#241434` `#5a2f7a` `#9d6ec7` `#e6c6f5` |
| astral | `#1c3a68` `#3f7fc0` `#9de5ec` `#fff0ac` |
| brasa | `#3a1408` `#a8401a` `#ff8a30` `#ffe08a` |
| provoca | `#4a1a38` `#a8457a` `#f0a0cc` `#ffe3f2` |

As paletas da pixelfx (`fx-pixel.js`) têm 6 a 7 tons do escuro ao branco: peido, poeira, fumaça, brasa, choque, tinta, ouro, elétrico, catarro.

**Formas** (todas em pixel, nenhuma caixa):
- **Onda de choque** (`crista`): rolo de fumaça, gosma que enrola para a frente, parede de luz com estrelas, espinhos de pedra ou tinta crescendo até a frente; deixa marca no chão por onde passou (`rastro`, não machuca).
- **Erupção:** espinhos mais altos no meio, encostando nas bordas da área.
- **Nuvem no chão** (Dedé): rolos desencontrados, base escura, topo claro, cinza e brasa.
- **Brasas:** chão em brasa com labaredas até 40 px.
- **Feixe astral:** do céu ao chão, beirada que ondula, miolo branco, estrelas descendo, luz espirrando no chão.
- **Tiros com objeto do chefe** (`GolpesChefes.TIROS`): tijolo baiano (Freddy), plasma dourado (Reeis), bolinha de papel com carimbo (Kaique), lanches (Igor), tapa voador (Arthur). Giram em 45°.
- **Colunas com objeto do chefe** (`PILAR`): punho de concreto (Freddy), torre de barras de ouro com coroa (Reeis), gêiser saindo do bueiro (Menezes), lápis gigante caindo (Marco), coluna de fumaça (Dedé), punho de batata, cascata de catarro e mão do titã (Nikolas). O punho tem dedos dobrados, dedão atravessado, cantos arredondados e base afinando até o pulso. O jato tem pé alargado, cintura ondulando, beirada irregular e ponta arredondada.

### 6.4 Aviso visual (telegraph)

A mecânica do aviso está no LUTAS-C1.md (seção 4). A arte:
- **Chão rachando** (`Golpes.aviso`): fileira de blocos de 4×2 na largura exata do golpe, piscando entre 45% e 80% numa frequência de 12, com faíscas subindo. Só racha o chão o que encosta nele.
- **Coluna** (`GolpesChefes.aviso`): sem caixa. **Fiapos de energia** subindo na largura do golpe, **brilho em lente** no chão, uma **faísca em cruz** marcando a altura máxima, tudo mais forte conforme o aviso enche (`prog`). Cor por estilo (`COR_AVISO`).
- **Sinal de cada chefe**, contando a história do golpe: tampa de bueiro tremendo e soltando vapor (Menezes); sombra do que vai cair crescendo e a ponta do lápis aparecendo no alto (Marco); coroa piscando no chão (Reeis); chão de concreto estufando (Freddy, Nikolas); fumaça juntando na base (Dedé); pingos caindo (catarro).
- **Carga na mão** (`Impactos.carga`): anel que fecha, bolinha de energia e brilho em estrela logo antes de soltar.

### 6.5 Impacto (`impactos.js`, só golpes inimigos)

`Impactos.bate(x, y, { tipo: 'chao' | 'jogador' | 'ar', forca: 1..3, tema, largura, de })` desenha:
1. clarão em estrela de 8 pontas;
2. onda de choque (achatada no chão, redonda no ar);
3. linhas de impacto em volta do herói;
4. rachadura acesa no chão (força 2 ou mais);
5. **cacos com a cara do chefe** (tijolo, moeda, migalha, tinta, catarro, farinha, pixel), por tema (`TEMAS`: cor, clara, escura, peças);
6. faíscas e poeira rolando;
7. coluna de luz nos golpes mais fortes;
8. tremor sugerido: no herói 6 + 1,5 × força; no chão 1,5 + 2 × força (+1,5 se largo); no ar = força;
9. **pausa no acerto:** no herói 0,035 + 0,015 × força (força 2+); no chão 0,045 (força 3);
10. clarão de tela na cor do tema quando acerta o herói.

Sem texto e sem onomatopeia. O chefe atingido pelo herói **só pisca**. Limites: 12 golpes e 160 peças (8 e 60 no modo BAIXA).

`Impactos.solta(x, y, dir, tema)` faz a saída do golpe: anel e 5 faíscas na mão, boca ou nariz.

### 6.6 pixelfx (`fx-pixel.js`)

Biblioteca MIT com efeitos prontos em pixel. Uso: `FxPixel.tocar('categoria/efeito', { x, y, palette, flip, atraso, duracao, avancar, dono })` e `FxPixel.desenhar(ctx, { dono, camada: 'back' | 'front' })`. Na C1:
- área do chefe disparando: `arcane/star-fall`, `nature/acid-splash`, `spawn/poof`, `explosions/smoke-bomb`, `water/wave-crash`, `shadow/dark-explosion`, `impacts/ground-slam`, `nature/quake`;
- troca de fase: `arcane/magic-circle-cast` na cor do chefe + golpe de assinatura (`holy/sunburst`, `explosions/plasma-explosion`, `holy/feather-burst`...);
- derrota: `explosions/firework-burst` dourado.
Para efeito novo: `tools/pixelfx/efeitos.txt` e `bash tools/pixelfx/montar.sh`.

## 7. Arte das lutas

### 7.1 A arena (`HdMaps.ARENA[tipo]`)

Cada chefe da C1 tem a sua. Estrutura:

```js
ARENA.reeisBoss = {
  layers: [[.08, 'ree-sky', build], [.4, 'ree-fav', build], [1, 'ree-plaza', build]], // parallax, chave do cache, desenho
  mid(c, s, t, ox) {},   // vida entre as duas últimas camadas (bandeirolas balançando)
  near(c, s, t, ox) {},  // frente da arena (tufos, rabiscos)
  text(c, t, ox) {},     // nome do lugar e do chefe no cenário
  light(g, s, t) {},     // luz somada (cone do holofote, poça, lâmpadas)
  daytime: false         // true = multiplica pela hora do dia
};
```

- Camadas de **780 px** de largura (`AW`) com margem de 150 (`AO`), centro em x = 240, desenhadas uma vez e guardadas (`aLayer`).
- Céu em 16 faixas de cor, estrelas, lua com halo em 6 anéis; morros com luzes (`hillLights`); fileira de casas da favela (`favRow`); chão com junta (`arenaGround`); palco, trono, torres de som, placa.
- Nome do lugar escrito na arena: **"O TRONO DO MORRO" / "GABRIEL REEIS · RESPEITA O REI"**.
- `light()` é somado com `lighter` × `arena.blend` (entra junto com o fade da arena).

Lista das arenas da C1: cantina (Igor), corredor (Kaique), pátio com torre do relógio e torcida (Arthur), dentro do caderno à noite (Marco), teatro no esgoto com plateia de ratos (Menezes), reino de doces na tempestade (Nikolas), laje na fumaça (Dedé), céu imaginado com roda solar (Nicolas), ringue na laje no pôr do sol (Freddy), trono do morro (Reeis), o rabisco colossal (gigante).

### 7.2 O palco por cima (`boss-arena.js`)

Tema por chefe (`THEME`): cor da luz, torcida, partícula (vapor, papel, folhas, tinta, ratos, gosma, brasa, tempestade de papel, penas, fumaça) e extras:
- **holofotes** varrendo (dois laterais + um branco no meio);
- **alarme** vermelho pulsando (Kaique);
- **grito da torcida** "BRIGA! UUUUH!" (Arthur);
- **tempestade** com relâmpago a cada 4,2 s (Nikolas);
- **raios** girando em volta do chefe (Nicolas);
- brilho no chão de 440 a 540 na cor da luz (18%) e **vinheta** de 42%.

### 7.3 O drama (`game.js`)

| Momento | O que aparece |
| --- | --- |
| Entrada do chefe | **faixas de cinema** (8,5% da altura) entram em 0,32 s; a placa **"CHEFE · NÍVEL N" + nome** desliza da esquerda (0,18 a 0,38 s), bate em 0,36 s com tremor 7 e clarão branco; sai entre 2,25 e 2,65 s |
| Troca de fase | congela 0,16 s, clarão 0,4, tremor 7 (10 no Nikolas), anel de partículas, placa "FASE N · NOME DA HABILIDADE", círculo de poder da pixelfx; tela limpa |
| Abertura | "VULNERÁVEL! ATAQUE!" verde + estrelinhas de tontura |
| Última fase com menos de 35% | **aura vermelha pulsando** atrás do chefe e brasas girando (`drawEpicWorld`) |
| Derrota | tremor 12, congela 0,3 s, clarão 0,75, dois anéis (dourado e laranja), fogos |
| Herói atingido | clarão vermelho da tela (`hitFlash`), tremor e pausa do `Impactos` |

Anel épico: 24 partículas que se abrem com `1 - (1-k)^2,2`, caem um pouco e somem, alternando a cor do chefe com creme `#fff6d8`. Congelamento tem teto de 0,35 s.

Placa de texto: `bold 34px monospace`, contorno de 7 px em `#14211d`, cor do chefe, entra com "pop" (0,6 → 1,1 → 1).

### 7.4 Ordem de desenho da luta (para não errar a camada)

1. fundo da arena (`Art.drawArena` → `HdMaps.drawArena` + `BossArena.overlay`)
2. golpes do herói atrás (`CampaignVfx` 'back'), nuvem do gás, pixelfx 'back', impactos 'atras'
3. plataformas
4. capangas
5. chefe: carga do `Impactos`, `BossFx.drawBack`, sprite com `BossFx.transform`, `BossFx.drawFront`, pixelfx do chefe
6. **avisos** (`drawBossTelegraphs`), chamada do Reeis
7. vida em volta do herói atrás (`SceneLife.drawBack`), herói com sombra (`HeroShadow`), vida na frente (`SceneLife.drawFront`)
8. rastros dos tiros (`BossFx.drawShotTrails`), tiros (`CampaignVfx.drawProjectile` → `GolpesChefes.tiro`)
9. golpes do herói na frente (`CampaignVfx` 'front')
10. luz da arena (`HdScene.drawFront`, `HdMaps.arenaFront`)
11. drama no mundo (`drawEpicWorld`), interface, clarão de dano, drama na tela (`drawEpicScreen`)
12. shader por cima de tudo (ALTA)

### 7.5 Comparação com C3 e Origens

- **Ilhéus** (`ilheus/luta-c1.js`): 25 arenas desenhadas direto em 960x540 com blocos de 2 a 8 px. Peças reutilizáveis: `faixas`, `sol`, `lua`, `nuvens`, `estrelas`, `mar` (espuma andando em parallax por profundidade), `predios` (janelas acesas por sorteio), `morros`, `palmeira`, `publico` (agita a partir da fase 2), `poste`, `placa`, `bandeirolas`, `chuva`, `particulas`. Cada arena tem `fundo()` e `frente()` próprios.
  - Ideia boa que a C1 não tem: **a arena piora a cada fase** (`FZ`). Na fase 2 escurece 12%, na 3 escurece 26%, os postes começam a falhar e menos janelas ficam acesas.
- **Origens** (`origens/luta-c1.js`, `arenas-c1-*.js`): o mesmo, com o kit `OrigensArenaKit`. O herói Edilson usa **o mesmo corpo animado do Da Roça** com outro visual (`look`), e o peidão vira o jato da jetpack com fumaça cinza (`GAS = ['#3a3a3a','#8a8a86','#c8c4bc','#ffd27a']`).
- Tiros e colunas novos entram **nas tabelas da C1** (`GolpesChefes.TIROS[dono]`, `Impactos.TEMAS[dono]`), então ganham carga, saída, rastro e impacto de graça.

## 8. Qualidade e desempenho

| | BAIXA | MÉDIA | ALTA |
| --- | --- | --- | --- |
| Cenário | arte antiga do `art.js` | mapas HD, hora do dia, clima, partículas (60%) | tudo + shader |
| Efeitos | só os sinais baratos (`lite`) | completos | completos |

- Teste sempre `window.Graphics?.isLite?.()` e corte partículas, faíscas e fiapos na BAIXA (os arquivos usam metade ou um terço).
- **Tudo tem teto:** partículas 70, impactos 12/160, eventos do herói 18, motes 26, fantasmas 5, anéis épicos 8, cache de elipses 1.500, cache de camadas 28.
- **Desenhe uma vez, guarde e reuse** o que não mexe. Desenhe ao vivo só o que mexe, e só o que aparece na tela (`if (x < -70 || x > LW + 70) continue`).
- O iPhone derruba o WebGL em segundo plano: o shader já se recria sozinho.

## 9. Receita: cenário, golpe ou arena nova no padrão da C1

1. **Grade:** desenhe em 482x270 com chão em y = 220 (ou em 960x540 com blocos de 2 px). `imageSmoothingEnabled = false`, tudo arredondado.
2. **Kit:** use `HdMaps.kit` (`R`, `ell`, `dither`, `limb`, `sky`, `haze`, `tile`, `tree`, `bush`, `fence`, `slant`, `sunInfo`, `sunWall`, `win`, `bench`, `lampPost`, `lampGlow`, `paving`, `city`, `shadeAdd`, `lightAdd`). No C3, `IlheusPx` para formas redondas em degrau. Nada de `arc`, `ellipse`, `stroke` ou degradê liso na forma.
3. **Camadas:** céu da hora → 2 ou 3 fundos com parallax (0,04 / 0,1 / 0,22) com névoa entre eles → meio guardado → sombras do sol → objetos ao vivo → frente. Pelo menos **5 camadas**.
4. **Material:** toda superfície com textura (ruído, junta, rachadura, mancha), borda clara em cima e escura embaixo, oclusão na base.
5. **Vida:** pelo menos 4 coisas mexendo em cada tela (vento em planta, gente, bicho, água, fumaça, luz piscando) e algo que **reage ao herói**.
6. **Luz:** registre luzes com `lightAdd` e sombras com `shadeAdd`; escreva `lights(g, s, t, camL)` para a noite; sombra projetada pelo sol nos objetos grandes.
7. **Shader:** água e calor com `Shader.agua`/`Shader.calor`, ou `fx` próprio por cena (campanhas novas). Nunca mude o padrão da C1.
8. **Golpe:** o desenho ocupa a área exata; paleta de 4 tons; objeto do chefe (não bolinha genérica); quadros em degrau; aviso com o sinal do chefe; entre nas tabelas `GolpesChefes.TIROS`, `Impactos.TEMAS`, `FxPixel`.
9. **Arena:** `layers` + `mid` + `near` + `text` + `light`, nome do lugar escrito nela, palco (`BossArena`: luz, torcida, partícula), e piora a cada fase.
10. **Animação:** antecipação, golpe, recuperação; amassar e esticar conservando área; poeira em todo contato; `BossFx` cobre o chefe se ele usar um kit da C1.
11. **Qualidade:** corte na BAIXA, teto em tudo, respeite `prefers-reduced-motion`.
12. **Prévia:** print no desktop e no celular, de dia e de noite, com e sem shader; mande para a Andrea.

## 10. Checklist de arte

- [ ] Uma densidade de pixel só; nada liso (círculo, degradê, traço fino).
- [ ] Pelo menos 5 camadas de parallax, com névoa e cor mais fria ao longe.
- [ ] Toda superfície com textura, luz em cima, sombra embaixo e oclusão no pé.
- [ ] Vida animada em toda tela, e algo que reage ao herói.
- [ ] Hora do dia muda o céu, a luz, as sombras e acende as luzes à noite.
- [ ] Silhueta preta na frente só se a cena pedir (fogo).
- [ ] Golpe: desenho = área; objeto do chefe; paleta de 4 tons; aviso com sinal próprio.
- [ ] Impacto com cacos do tema, faíscas, poeira, tremor e pausa curtinha.
- [ ] Arena com nome escrito, palco e luz própria, e que piora a cada fase.
- [ ] Entrada, troca de fase e derrota com placa, anel, clarão e congelamento.
- [ ] Funciona na BAIXA, na MÉDIA e na ALTA; nada cresce sem limite.
