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

Priorizar travessias longas em sementes adicionais, acessibilidade de encostas e cavernas, desempenho real em celular, exportação e validação mais profunda do salvamento. Depois revisar variedade de sementes agrícolas e preparo de refeições, reprodução, domesticação, rotinas de NPCs, resistência a tempestades e abrigo. Faltam arqueologia, mapas físicos, mecanismos, fluxos completos, melhorias de navegação, armas e trilhas adicionais. Manter a expansão das masmorras, chefes, reputação e cenas para depois da consolidação da base.

A suíte integrada em amostragem rápida encerrou com “Dez ensaios sem gravar” e “Jornada 3D aprovada”. Após o ajuste de mira entre pouso e canteiro, repetimos todos os casos do gerador 5 no pacote final, incluindo a verificação específica de interação adjacente. As capturas de lavoura e acampamento usam composição de teste. A prévia de subida usa dois blocos construídos, câmera ampliada e repetição em câmera lenta.
