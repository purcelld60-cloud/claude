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
| Minhoca do Cafezal | cobrinha | café com COMBO até x5; a cada 6 grãos vem uma colheita nova com pedras e tocas de tatu; pimenta (rápida, pontos x2), expresso (tudo devagar) e milho dourado | contra: quem bater primeiro perde |
| Pingue-Pongue do Pátio | pong | contra o Nikolas até 7; CORTADA em chamas com A na hora certa; itens no meio da mesa; bônus de rally | contra, até 7 |
| Quebra-Caderno | quebra-blocos | páginas com COMBO até x5; tinteiro explode as vizinhas; a cada 4 cadernos vem a PROVA (chefe que joga tinta e trava a régua); lápis laser, borracha, cola, régua grande e coração | juntos: duas réguas, vidas em comum |
| Cabo de Guerra | apertar rápido | A e B alternados; círculo verde dobra o puxão; SETA na tela dá PUXÃO para quem acertar primeiro; FORÇA cheia + A e B juntos = SUPERPUXÃO; melhor de 3 | contra, melhor de 3 |
| Chuva de Chinelo | desviar | ondas (chuva fina, fila, teleguiado, tempestade) e o CHINELÃO da mãe; B arranca atravessando chinelo; passar raspando dá +15; chinelo voador se pula com A | juntos: pontos somados, coração revive o parceiro |
| Reflexo do Galo | reflexo | 5 rodadas; algumas pedem uma SETA em vez do A; abaixo de 250 ms é RAIO (+100); galinha, pato e o galo que estufa o peito e não canta enganam | contra: vence quem fizer 3 |
| Memória da Feira | jogo da memória | 90 s; pares seguidos dão SEQUÊNCIA; par da LUPA mostra tudo, par do RELÓGIO dá +10 s; 3 erros seguidos e a galinha troca duas cartas | contra, em turnos; RELÓGIO dá VEZ DUPLA |
| Tiro ao Alvo no Açude | tiro ao alvo | 60 s; SÉRIE até x5; patos voando, balões de ouro; eventos aos 45, 30 e 15 s; a vaca tira 30 e zera a série | contra: cada um com sua mira e sua série |
| Corrida da Estradinha | corrida | lama escorrega, rampa faz voar, fichas valem pontos, turbo gasta gás e galões reabastecem | contra: estradas iguais lado a lado, chegada em 2500 m |
| Subida do Morro | plataforma | mola, tênis de pulo duplo, pombos (pise em cima: +30); a cada 50 m a lama baixa um pouco | juntos: vidas em comum, quem cai volta ao lado do parceiro |
| Igor Comilão | achar e entregar (referência ao Igor da campanha) | 75 s na cantina da escola: pegue o lanche nos balcões e leve à boca do Igor; o balão mostra o pedido (vale o dobro); CHUVA DE PASTEL do teto; meia, pedra e pimenta deixam ele bravo; a barriga esvazia | juntos: todo mundo alimenta o mesmo Igor |

Os jogos têm efeitos de impacto (faíscas, anéis, estrelas, tela tremendo e clarão) feitos pelo kit `FX` em `dist/fliperama.js`. Os efeitos guardam só números no estado da partida, então funcionam também no online e no MODO TV.

### Igor em pixel art

O Igor do minigame é desenhado pixel por pixel, no visual dele na campanha: careca com brilho, sobrancelha grossa, barba castanha, colete cinza aberto, crachá de fiscal do lanche e a barriga de fora. Ele fica na tabela `IGOR_PX`, em camadas (`corpo`, `barriga`, `cracha`, `cabeca`, `bracoE`, `bracoD`, `estica`) e partes trocáveis (olhos, pupila, piscada, sobrancelhas, testa e quatro bocas). Cada camada é uma grade de letras em RLE: cada letra é uma cor de `IGOR_PAL`, o número depois dela diz quantas vezes ela se repete, `.` é transparente e `/` muda de linha. Quando o Igor fica bravo, as cores de pele trocam pelas de `IGOR_BRAVO`. Cada camada é pintada uma vez numa tela pequena e depois só copiada.

Ele olha para a comida, levanta a sobrancelha, abre a boca, baba e estica o braço quando alguém chega perto; mastiga e balança a barriga quando come; fica vermelho, solta fumaça e range os dentes quando come coisa ruim; e a barriga ronca quando a fome está baixa.

No celular, as cartas da memória e os alvos do tiro também podem ser tocados direto na tela.

Cada jogo mostra regras e controles antes de começar e de novo na contagem regressiva. Depois vêm o placar, as medalhas (bronze, prata e ouro no modo sozinho) e as fichas. O ranking guarda os 5 melhores com iniciais de 3 letras, no estilo fliperama; nos jogos de dupla "contra", ele conta as vitórias de cada um.

## Abertura

Ao entrar no fliperama vindo da campanha ou do menu, uma tela de pixels neon cobre tudo de cima para baixo com uma musiquinha de fliperama e depois revela o salão também de cima para baixo. Ela não aparece ao voltar da TV nem quando o jogo pede `semTransicao`. O código fica em `abreVeu()`, `fechaVeu()` e `desenhaVeu()`.

## No celular

- Direcional à esquerda e A e B à direita. Em cima de cada botão aparece o que ele faz naquele jogo (PULA, ATIRA, PUXA...). A lista fica em `TOQUE`.
- No Cabo de Guerra aparece também o botão A+B, para o SUPERPUXÃO.
- Pingue-pongue, Quebra-Caderno e Corrida aceitam arrastar o dedo na tela: a raquete, a régua ou o carro seguem o dedo. Em dupla, a metade esquerda é do P1 e a direita do P2. No pingue-pongue e no Quebra-Caderno, encostar o dedo também aperta A.
- Com o celular deitado, os botões ficam meio transparentes para não esconder o jogo. Em pé, aparece a dica para deitar o celular.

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
