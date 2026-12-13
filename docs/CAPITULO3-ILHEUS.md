# Capítulo 3 · Ilhéus — O MOTOR DO MEU PAI

O Da Roça volta pra roça e encontra a casa revirada. O pai, **Seu Edilson**, sumiu. Todo mundo achava que ele era só eletricista de poste. Na verdade, ele foi um inventor genial que ajudou o mundo a progredir. O capítulo é um jogo de ação lateral separado, com save próprio (`daroca-c3-ilheus`, versão 2). Ele não mexe nos saves nem na campanha principal.

## Como abrir

- Menu inicial: bloco **CAPÍTULO 3 · ILHÉUS**. Ele libera junto com a Campanha 2.
- Direto pelo endereço:
  - `?ilheus` continua o save.
  - `?ilheus=novo` começa do zero.
  - `?dev` também libera.

## Arquivos (`dist/ilheus/`)

| Arquivo | O que tem |
| --- | --- |
| `personagens.js` | Seu Edilson (corpo do Miguel), Zezé, Netinho, Tainá, Coronel, Trufa, Caranguejo-Rei e os capangas antigos |
| `cenarios.js` | Cenários 60 (orla), 61 (centro) e 62 (fazenda) |
| `gente.js` | Pessoas da história e chefes novos. Também tem as máquinas desenhadas à mão: drone, robô, cão, jacaré, tubarão, vassoura-mãe, aranha, Marretas, boneco, Colosso e helicóptero. Para o funeral, `luto:<id>` veste qualquer personagem de preto. Ainda tem a coleira e o guarda-chuva. |
| `lugares-a.js` | Cenários 63 a 75. Inclui a casa da roça por dentro, as rodoviárias, a Praia do Cristo, a ponte, o Bar Vesúbio, a Rua Jorge Amado, o mercado, o porto, o armazém, o farol, os Milionários e Olivença. |
| `lugares-b.js` | Cenários 76 a 89. Também desenha a **camada da Firma**: outdoors, câmeras, SUVs e drones, e o mascote que olha para o herói. Ela fica mais sombria conforme a história avança. |
| `hd-kit.js` | Kit dos cenários HD (`window.IlheusHDKit`): mar vivo com reflexo do sol e da lua, sobrados, prédios, coqueiros, barcos, chãos, Firma HD e cache de camadas por cena |
| `hd-a.js` a `hd-d.js` | Os 30 cenários redesenhados em HD (`window.IlheusHD[id]`): A = 60–67, B = 68–75, C = 76–82, D = 83–89 |
| `hd-vida.js` | Liga o HD no motor: postes por tipo, alavanca `luzes`, poças e chuva, grama/folhas da C1, vida de fundo por hora e frente em parallax. Se o HD de uma cena faltar, o desenho antigo continua |
| `lore.js` | A história inteira em dados: a rota de 30 cenários, os 25 chefes (golpes, falas e confissões), as 30 pistas, as 50 pessoas e os 7 poderes |
| `cinema.js` | As cutscenes montadas em tempo de execução (ids `c3_x_*`) e os fundos pintados (nota fiscal, ônibus, 1989, TV, céu de chuva). Também tem os efeitos (explosão, coleira, pista, CONTINUA). |
| `minigames.js` | Fiação, acarajé, pescaria, vôlei, quebra-cacau, jangada, hackear drone, duelo de repente e cofre |
| `mapa.js` | O mapa gigante de Ilhéus, de Itabuna a Olivença |
| `jogo.js` | O motor de luta. Tem 45 golpes de chefe e 20 tipos de inimigo, além de fugas, parkour, hordas, escudos de terminal e luz apagada. Também cuida do HUD, do quadro de pistas, das missões e do save. |

Os roteiros antigos `roteiros/c3_*.json` continuam no repositório, mas o capítulo não usa mais.

## Como a luta funciona

Todo golpe avisa antes de acontecer:

- faixa vermelha no chão;
- linha de laser piscando;
- círculo;
- sombra do que vai cair.

Depois do golpe, o chefe fica vulnerável ("AGORA! A GUARDA ABRIU!"). No acerto, o inimigo só pisca.

| Tipo de luta | Chefes |
| --- | --- |
| Perseguição (ele foge pelo cenário jogando coisas) | Zé Mão-Leve, Barqueiro |
| Fuga (uma ameaça vem por trás) | Ponte (motos), Manguezal (maré), Fábrica (fogo) |
| Parkour | Porto (contêineres caindo), Laboratório (portões de laser) |
| Luta-minigame | Poeta (duelo de repente inteiro em ritmo) |
| Terminal na arena | Contador (cofre, senha 1989), Turbina (hackear o escudo) |
| Horda (ele fica protegido enquanto houver capanga) | Vereador, General |
| Guindaste (ele fica no alto; suba nos contêineres) | Capitã Ferrugem |
| Escuro (só o brilho em volta do herói) | Inspetor Lauro |
| Juros (ela se cura se você parar de bater) | Dona Moréia |

## Missões paralelas

| Missão | Recompensa |
| --- | --- |
| Fotografar o mascote Cacauzinho em 10 lugares | +20 de vida máxima |
| Achar as 6 páginas do caderno do pai | +20 de vida máxima |
| Minigames com as pessoas da cidade | Poderes |

Os poderes vêm destas pessoas:

| Poder | Quem dá |
| --- | --- |
| Pimenta | Dona Zezé |
| Rede | Netinho |
| Escudo | Tainá |
| Chinelo | Tia Paulinha |
| Rabo de arraia | Mestre Arraia |

O Mecânico Arlindo desliga o escudo do Comandante Turbina.

## Ganchos para testes

`window.Ilheus` tem estes ganchos:

- `estado()`
- `_etapa(i)`
- `_arena()`
- `_golpe(nome)`
- `_mini(id)`
- `_limpar()`
- `_bater(n)`
- `_pular()`

O roteiro completo e as referências estão em [CAPITULO3-ROTEIRO.md](CAPITULO3-ROTEIRO.md).
