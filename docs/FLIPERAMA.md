# Fliperama da Roça (Fase 6)

Minigames 2D em pixel art, para jogar sozinho ou em dupla no mesmo aparelho. O código fica em `dist/fliperama.js` e o visual em `dist/fliperama.css`.

## Onde fica

- **Menu inicial:** botão 🕹 FLIPERAMA.
- **Pausa:** "Fliperama da Roça".
- **INVENTÁRIO:** linha do fliperama com as fichas, as medalhas e o botão JOGAR.
- **Nos mapas:** máquinas de fliperama na roça, escola, quadra, praça, favela, campo e pátio. Chegue perto e aperte E.

## O salão

O fliperama abre num salão em pixel: o seu personagem (P1) anda pelo carpete e o P2 vem atrás. Cada jogo tem a sua máquina, com uma demonstração rodando na tela, o nome no letreiro e a medalha colada na lateral quando você ganha uma.

- **Andar:** setas ou WASD (o direcional do controle também). Ao soltar perto de uma máquina, o personagem para bem na frente dela. Os botões ◀ e ▶ embaixo levam até a máquina vizinha.
- **Entrar:** A (ou cima) na frente da máquina. A câmera mergulha na tela e abre as regras do jogo.
- **Toque ou mouse:** toque numa máquina para ir até ela; toque de novo para abrir. Tocar no chão também faz o personagem andar.
- **Estações:** SAÍDA (porta à esquerda), MODO TV (sofá e televisão), máquina ONLINE (com antena e globo), máquina de garra (enfeite) e LOJA DE FICHAS (balcão com o robô atendente). B abre a loja de qualquer lugar.
- **Vida no salão:** os personagens que você libera na loja aparecem jogando nas máquinas e comemoram de vez em quando; os bonecos da turma ficam na prateleira da loja (apagados até serem liberados); uma galinha anda pelo carpete e foge de quem chega perto.

O código do salão fica em `dist/fliperama.js`, na parte "salão do fliperama": `mapa()` monta a lista de estações (uma máquina por item de `GAMES`, então um jogo novo ganha máquina sozinho), `montaSalao()` pinta a parte fixa uma vez e `animSalao()` e `desenhaSalao()` desenham o que mexe. A demonstração da tela de cada jogo fica em `DEMO` (26x20 px); um jogo sem demonstração mostra barras na cor dele. O nome curto do letreiro fica em `CURTO`.

Enquanto o fliperama está aberto, a campanha fica parada e o cronômetro não conta. O progresso do fliperama fica salvo só neste aparelho (`daroca-fliperama-v1`) e não muda o save da campanha.

## Os 11 minigames

| Jogo | Inspirado em | Sozinho | Dupla |
| --- | --- | --- | --- |
| Minhoca do Cafezal | cobrinha | come café, cresce e foge do milho dourado | contra: quem bater primeiro perde |
| Pingue-Pongue do Pátio | pong | contra o Nikolas até 7 | contra, até 7 |
| Quebra-Caderno | quebra-blocos | 4 cadernos que se repetem cada vez mais rápido; itens lápis, borracha, cola e coração | juntos: duas réguas e vidas em comum |
| Cabo de Guerra | apertar rápido | melhor de 3 contra o Nikolas | contra, melhor de 3 |
| Chuva de Chinelo | desviar | sobreviva e pegue açaí | juntos: pontos somados, coração revive o parceiro |
| Reflexo do Galo | reflexo | 5 rodadas, com sons falsos para enganar | contra: vence quem fizer 3 |
| Memória da Feira | jogo da memória | 10 pares; menos jogadas e tempo dão mais pontos, com bônus de sequência | contra, em turnos: acertou, joga de novo |
| Tiro ao Alvo no Açude | tiro ao alvo | 60 s; lata, balão, pato e galinha dourada; a vaca tira pontos | contra: cada um com sua mira |
| Corrida da Estradinha | corrida | estrada de terra vista de cima; turbo gasta gás, galões reabastecem | contra: estradas iguais lado a lado, chegada em 2500 m |
| Subida do Morro | plataforma | pule de laje em laje antes da lama subir; telhas quebram e varais andam | juntos: vidas em comum, quem cai volta ao lado do parceiro |
| Igor Comilão | achar e entregar (referência ao Igor da campanha) | 75 s para catar comida nas bancas da feira e enfiar na boca do Igor; combo por entregas seguidas; meia, pedra e pimenta deixam ele bravo; a barriga esvazia | juntos: todo mundo alimenta o mesmo Igor |

No celular, as cartas da memória e os alvos do tiro também podem ser tocados direto na tela.

Cada jogo mostra regras e controles antes de começar e de novo na contagem regressiva. Depois vêm o placar, as medalhas (bronze, prata e ouro no modo sozinho) e as fichas. O ranking guarda os 5 melhores com iniciais de 3 letras, no estilo fliperama; nos jogos de dupla "contra", ele conta as vitórias de cada um.

## Online (Fase 7)

No menu do fliperama, toque em ONLINE ou aperte O:
- **CRIAR SALA:** mostra um código de 6 letras e números.
- **ENTRAR COM CÓDIGO:** entra na sala de um amigo.
- **SALA RÁPIDA:** junta você com quem estiver esperando.

Quem cria a sala escolhe o jogo; os dois jogam em dupla, cada um no seu aparelho. É preciso um servidor online no ar: veja `docs/SERVIDOR-ONLINE.md`.

## Recompensas

- **Fichas** em toda partida. No modo sozinho, a primeira medalha de cada nível dá fichas extras.
- **LOJA** (botão no menu do fliperama ou B): gaste fichas para liberar personagens da turma e jogar com eles no fliperama. São 12 a mais, além de Da Roça e Reeis: Lucas, Nikolas, Aica, Ravile, Freddy, Dedé, Caleb, Mota, Menezes, Nicolas, Rayssa e Allef. Os personagens são os mesmos do jogo, sem redesenho. A aperta escolhe para P1; B, para P2.
- **Estante de troféus na roça**, ao lado da máquina: um troféu por minigame, na cor da melhor medalha.
- **INVENTÁRIO** da campanha mostra as fichas e as medalhas.

Nada disso muda vida, dano ou dificuldade da campanha.

## Controles

| Quem | Teclado | Controle | Toque |
| --- | --- | --- | --- |
| Jogando sozinho | setas ou WASD; A = J, Espaço ou Enter; B = K | controle 1 | direcional à esquerda, A e B à direita |
| P1 em dupla | WASD; A = J; B = K | controle 1 | metade esquerda da tela |
| P2 em dupla | setas; A = Enter; B = Shift direito | controle 2 | metade direita da tela |

Esc ou o ✕ volta uma tela; durante a partida, pausa. P também pausa.

## Criar um minigame novo

Acrescente um objeto na lista `GAMES` em `dist/fliperama.js`, ou chame `Fliperama.register({...})` de outro script carregado depois:

```js
{
  id: 'meujogo', name: 'MEU JOGO', sub: 'Frase curta.', color: '#e8823a',
  duo: 'coop',            // 'coop' (juntos) ou 'versus' (contra)
  medals: [100, 300, 600], // pontos para bronze, prata e ouro (modo sozinho)
  rules: ['Regra 1', 'Regra 2', 'Regra 3'], rulesDuo: ['Regra em dupla'],
  controls: ['Direcional: mover', 'A: pular'],
  init(st) { /* st.mode é 'solo' ou 'duo'; st.score = [0, 0] */ },
  update(st, dt) { /* use P[0] e P[1]: x, y (-1/0/1), a, b, ap e bp (apertou agora); termine com st.end({ score }) ou st.end({ winner: 0 }) */ },
  drawLow(g, st) { /* cenário em 480x270, ampliado 2x com pixels nítidos */ },
  drawMain(c, st) { /* textos e personagens em 960x540 */ }
}
```

Para desenhar o ícone nas regras, acrescente um caso em `gameIcon`; para a tela da máquina no salão, um caso em `DEMO`. Os sons (`sfx('pick')`, `'hit'`, `'win'` e outros) são sintetizados e não precisam de arquivo.

### Visual neon

O fliperama tem visual neon futurista em pixel. Para um jogo novo combinar com os outros, use o kit que fica no começo de `dist/fliperama.js`:

- `NE`: paleta (`noite`, `painel`, `ciano`, `magenta`, `amarelo`, `laranja`, `lima`, `vermelho`, `roxo`, `tinta`, `branco`);
- `luz(g, x, y, w, h, cor)`: retângulo aceso com halo;
- `neon(cor)`: deixa qualquer cor saturada como tubo de neon;
- `alfa(cor, a)`: a mesma cor com transparência;
- `cenaSynth(g, st.t, { h, cidade, manha, sol, grade, montes })`: fundo pronto com céu, sol listrado, morros, cidade e chão de grade;
- `lua(g, x, y, r)`: lua cheia em pixel.

Textos, molduras e botões (`txt`, `frame`, `button`) já saem no estilo neon, e a tela de tubo (`crt`) é desenhada por cima de tudo.
