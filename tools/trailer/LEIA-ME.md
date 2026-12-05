# Trailer do jogo

Scripts que geram o `DaRoca-Trailer.mp4` (80 s, 1280×720, 30 qps) a partir do próprio jogo. A trilha é original: um chiptune em levada de baião, gerado por código.

## Como gerar

Precisa de Node com Playwright, Python 3 com numpy e Pillow, e ffmpeg.

1. Suba o servidor local: `python3 tools/dev-server.py`.
2. Entre na pasta e filme as cenas: `cd tools/trailer && node captura.js`.
   - O relógio do jogo é controlado e cada quadro vira um JPG em `quadros/<cena>/`.
   - Para refazer só algumas cenas, passe os nomes: `node captura.js luta_arthur,mapa_c1`.
3. Gere a trilha: `python3 musica.py` (cria `musica.wav`).
4. Monte o vídeo: `python3 montagem.py` (cria `DaRoca-Trailer.mp4`).

Os cortes, legendas e pontos de início de cada cena ficam na lista `LINHA` do `montagem.py`. A duração de cada cena é medida em compassos da música: 1 compasso = 1,875 s.

`quadros/`, `musica.wav` e o `.mp4` não vão para o Git.

## Versão vertical (TikTok, Reels e Shorts)

59 s, 1080×1920 e 30 qps, com cortes rápidos: os 10 chefes da campanha 1, os 8 vilões da campanha 2, a turma, o baile, o fliperama e as lutas na arena.

1. `node captura-tiktok.js` filma em 1920×1080 e grava em `foco.json` onde está a ação em cada quadro.
2. `python3 musica_tt.py` gera `musica-tt.wav`, a mesma trilha rearranjada para começar com tudo.
3. `python3 montagem_tt.py` gera `DaRoca-Trailer-TikTok.mp4`.

Na montagem, as lutas e a cidade são recortadas na vertical seguindo o Da Roça, com uma faixa de título no topo. As cutscenes aparecem inteiras sobre fundo desfocado. Os textos ficam fora da área que o TikTok cobre (embaixo e à direita).

## Trailer 2 (deitado e em pé) e fotos de divulgação

78 s, nas versões 1920×1080 (YouTube, PC) e 1080×1920 (TikTok, Reels, Shorts, Status). A primeira parte é a ação com o baião. Na pausa da música, o botão REFERÊNCIA aparece numa conversa e é tocado. Então entra o último refrão de "Pra Sempre a Turma", a música dos créditos, com as cutscenes de origem das piadas e os créditos da turma.

1. `node captura-v2.js` filma tudo em 1920×1080 e grava em `quadros-v2/` (ou na pasta da variável `QUADROS`).
   - Também salva o logo da tela inicial com fundo transparente (`logo.png`).
   - Dá para filmar em dois processos ao mesmo tempo: `node captura-v2.js acao` e `node captura-v2.js refs`.
   - Para refazer só algumas cenas: `node captura-v2.js ref_rato,creditos_fim`.
2. `python3 musica.py` gera o baião. Grave a música dos créditos tocando no jogo (abra `?creditos=turma` e grave o som; a gravação usada tinha 175 s) e converta para `pra-sempre.wav` em 44100 Hz.
3. `python3 musica_v2.py` junta as duas em `musica-v2.wav` e grava os tempos em `musica-v2.json`. A cabeça do último refrão é achada sozinha pelo salto de energia.
4. `python3 montagem_v2.py deitado` gera `DaRoca-Trailer-2.mp4`; `python3 montagem_v2.py empe` gera `DaRoca-Trailer-2-Vertical.mp4`.
5. `python3 fotos_v2.py` gera a pasta `fotos-v2/`:
   - `capturas/`: 16 telas limpas em 1920×1080;
   - `posts/`: 6 posts quadrados 1080×1080;
   - `stories/`: 3 stories 1080×1920;
   - `capa-1920x1080.png` e `miniatura-youtube-1280x720.png`.

Os cortes ficam nas listas `A` (ação, em compassos de 1,875 s) e `B` (referências, em compassos de 3,243 s) do `montagem_v2.py`. Nas cutscenes das referências e nos créditos, a captura esconde os botões e põe o quadro em tela cheia.
