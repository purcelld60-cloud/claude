# Roblox Studio com a IA (plugin oficial do Roblox)

O plugin [Roblox/roblox-studio-agent-plugin](https://github.com/Roblox/roblox-studio-agent-plugin) liga o Claude ao
servidor MCP que já vem dentro do Roblox Studio. Com ele a IA consegue:
- **testar:** abrir e fechar o teste (`start_stop_play`), fotografar a tela (`screen_capture`), simular teclado e mouse
  (`user_keyboard_input`, `user_mouse_input`);
- **inspecionar:** ler o Output (`get_console_output`), rodar Luau no lugar (`execute_luau`), procurar e editar
  scripts (`script_read`, `script_grep`, `multi_edit`).

**Importante:** esse servidor só aceita uma IA rodando **no mesmo computador** do Studio. Uma sessão do Claude na
nuvem (claude.ai/code, celular) não consegue usar. Por isso o trabalho com o Studio precisa ser feito numa sessão do
Claude aberta no seu PC.

## O que você faz no PC (uma vez)

1. Instale e abra o **Roblox Studio**, entre na sua conta e abra o jogo **da roça adventure demo** (Home → abrir a
   experiência). A versão publicada mais nova já está lá (versão 32, `roblox-28nov-celular2`).
2. No Studio, abra **Assistant**, clique em **⋯ → Settings → MCP Servers** (em versões antigas: *Manage MCP Servers*)
   e ligue **Enable Studio as MCP server**. O painel Assistant só aparece com um lugar aberto.
3. No app **Claude** do computador, abra o **Claude Code** com uma cópia deste repositório
   (`purcelld60-cloud/claude`, ramo `claude/game-update-6g517u` ou `main` depois do PR #79).
4. No Claude Code, digite `/plugin`, procure **Roblox Studio** e instale. Confira com `/mcp`: das duas entradas
   (`plugin:roblox-studio:windows` e `plugin:roblox-studio:macos`), só a do seu sistema conecta, e a outra falhar é
   normal.
5. Se travar, peça ao Claude: *"Get me set up with Roblox Studio"*. O próprio plugin confere o que falta. Ele nunca
   pede a sua senha.

## Regra de ouro: o código mora no repositório

O lugar do Roblox é **gerado** a partir deste repositório:
- **conversão:** `roblox/ferramentas/converter.mjs`;
- **arquivo do lugar:** `roblox/tools/gerar_rbxlx.py`;
- **publicação:** `roblox/ferramentas/nuvem.py`.

Se a IA editar um script **só dentro do Studio**, a próxima publicação feita a partir do repositório apaga a edição.
Então:
- **Studio** é para **testar e investigar**: jogar, fotografar, ler o Output, simular toques, rodar Luau de teste;
- **correções** vão nos arquivos do repositório: `dist/*.js`, `roblox/src/runtime/*.lua` e
  `roblox/src/cliente/DaRoca.client.lua`;
- **depois:** gerar de novo e publicar, ou, para um teste rápido, colar o arquivo gerado no Studio e depois levar a
  mesma mudança para o repositório.

## Pedido pronto para colar na sessão do Claude no PC

> Leia `CLAUDE.md`, `AGENTS.md`, `docs/COLABORACAO.md` (as entradas de 28/11 sobre o Roblox) e
> `roblox/ESTUDIO-COM-IA.md`. Use as ferramentas do Roblox Studio (plugin roblox-studio) para testar o jogo **da roça
> adventure demo** e deixá-lo igual ao jogo do navegador e liso.
>
> 1. Inicie o teste (`start_stop_play`) e fotografe (`screen_capture`) a tela de carregamento, a tela inicial e, depois
>    de clicar em JOGAR (`user_mouse_input`), o painel de JOGAR. Compare com o jogo do navegador
>    (`python3 tools/dev-server.py` ou `python3 -m http.server --directory dist`).
> 2. Clique em NOVA AVENTURA, pule a história e jogue: ande (`user_keyboard_input` com A/D), pule, abra a pausa. Leia o
>    Output (`get_console_output`) e anote todo aviso `[Da Roça]` e erro.
> 3. Aperte F3 para o painel de desempenho e anote quadros por segundo e os milissegundos de cada parte. Faça o mesmo
>    no emulador de celular do Studio (iPhone), testando os controles de toque.
> 4. Para cada diferença ou erro, corrija nos arquivos do repositório, gere de novo
>    (`cd roblox && npm run converter`, depois `python3 roblox/tools/gerar_rbxlx.py`), teste outra vez no Studio e só
>    então publique.
> 5. Registre o que foi feito em `docs/COLABORACAO.md`.

## O que já está pronto no repositório (para a IA do PC saber)

- **Telas da página:** cada canvas da página é uma camada na placa de vídeo, enviada só quando muda. A interface é
  redesenhada só quando o que aparece muda. O cenário HD da campanha 1 (céu, fundos, meio) fica em camadas e é
  desenhado aos poucos numa rotina à parte. F2 liga e desliga as camadas; F3 (ou o botão "i") mostra o desempenho.
- **Celular:**
  - controles de toque próprios do Roblox: direcional e os botões PULAR, PAPEL, PEIDÃO, DASH, FALAR, REEIS, BIVOLT e
    CARRO;
  - o estado da página é escolhido pelos elementos que estão na tela, o que conserta o painel JOGAR e a pausa.
- **Ainda falta:**
  - cenários da campanha 2 em camadas (hoje usam o desenho direto);
  - acabamento dos personagens na qualidade MÉDIA (pesado);
  - luz do sol (`dirLight`) nas camadas;
  - som: precisa enviar os 5 arquivos `onda_*.ogg` pela conta (Passo 6 do `PASSO-A-PASSO.md`).
- **Testes sem o Studio:**
  - `roblox/teste/nuvem-*.lua` rodam o jogo num servidor do Roblox pela Open Cloud (`roblox/ferramentas/nuvem.py`);
  - `DAROCA_SEM_NATIVO=1` gera uma versão sem código nativo, que mede no servidor como roda no aparelho do jogador.
