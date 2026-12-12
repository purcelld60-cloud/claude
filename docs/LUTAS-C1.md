# Lutas da Campanha 1: estudo completo e receita para lutas novas

Este guia descreve como as lutas da campanha 1 funcionam no código e como montar uma luta nova no mesmo padrão. Ele vale para chefes do Origens, do Ilhéus e de qualquer campanha futura. A regra da Andrea é: **copie a Batalha de Reis, troque o inimigo, altere os ataques e a arena.**

Arquivos de referência (todos em `dist/`):

| O quê | Onde |
| --- | --- |
| Máquina de estados, golpes, dano e avisos | `game.js` (`bossDefaults`, `beginBossWindup`, `performBossAttack`, `executePhaseSkill`, `updateEnemies`, `updateHazards`, `updateShots`, `hurt`, `damageEnemy`, `drawBossTelegraphs`) |
| Vida, multiplicadores e dificuldade | `difficulty.js` (`profiles`, `modes`) |
| Área de acerto = desenho | `golpes.js` (`CORPO`, `CAPANGA`, `TIRO`, `ONDA`) |
| Arte dos tiros, colunas e sinal de cada chefe | `golpes-chefes.js` |
| Impacto (só desenho) | `impactos.js` |
| Antecipação, rastro, recuo (só desenho) | `boss-fx.js` |
| Capangas da fase | `world.js` (`minions`, `rageMinions`) e `updateMinions` em `game.js` |
| Lutas emprestadas (Origens, Ilhéus) | `origens/luta-c1.js`, `ilheus/luta-c1.js` (branch `claude/project-thread-eavfa0`), registro `window.LutasC1` |

---

## 1. Vida e dano

### Herói

- Vida 100 (`bonus().maxHP`, cresce com atributos). Gás 100. HUD com 5 corações.
- `hurt(n, from)`:
  - não faz nada se `player.inv > 0`;
  - aplica o multiplicador da dificuldade (Difícil = dano ×2);
  - dá 0,65 s de invencibilidade, empurra 30 px para longe da origem, pulinho `vy = -135`, tremor 7 e flash.
- Invencibilidades extras: dash 0,18 s, entrada na arena 0,85 s, troca de fase = duração da troca, chamada do Reeis 2,3 s.

### Ataques do herói

| Golpe | Dano | Detalhe |
| --- | --- | --- |
| Papel | 18 (28 depois do treino) +14 régua / +22 estojo (3 tiros) | munição 30, recarga 0,23 s (0,31 no estojo), mira automática no chefe |
| Peidão | 34 (55 treinado) ×1 / ×1,25 / ×1,8 no combo 3 | raio 100/130/165, custa gás, **apaga os tiros inimigos dentro do raio** |
| Dash | 30 nos capangas | 0,2 s, invencível 0,18 s, recarga 1,1 s |
| Reeis (R) | 14 por tiro a cada 0,42 s por 8 s | recarga 29 s |
| Elemento | fogo queima 5 a cada 0,6 s por 3 s; elétrico atrasa o chefe +0,08 s na abertura e acerta capangas vizinhos | vem do papel com projectileTier |

### Chefe

- Perfil fixo em `difficulty.js`. Atributos do jogador **nunca** fortalecem o chefe.

| Chefe | Vida (barra 1) | Dano× | Velocidade tiro× | Windup× | Recuperação (fase 1/2/3) | Armadura |
| --- | --- | --- | --- | --- | --- | --- |
| Igor | 850 | 1,35 | 1,15 | 1,00 | 1,30 / 1,18 / 1,08 | 0,28 |
| Kaique | 1100 | 1,45 | 1,25 | 0,95 | 1,32 / 1,18 / 1,08 | 0,26 |
| Arthur | 950 | 1,50 | 1,28 | 0,86 | 1,02 / 0,90 / 0,84 | 0,24 |
| Dedé | 700 | 1,55 | 1,33 | 0,84 | 1,00 / 0,90 / 0,80 | 0,23 |
| Freddy | 900 | 1,65 | 1,35 | 0,81 | 0,98 / 0,86 / 0,78 | 0,22 |
| Reeis | 1450 | 1,70 | 1,36 | 0,80 | 1,00 / 0,88 / 0,80 | 0,22 |
| Marco | 2050 | 1,85 | 1,46 | 0,76 | 0,86 / 0,72 / 0,62 | 0,20 |
| Rabiscão (giant) | 2200 | 1,80 | 1,30 | 0,80 | 1,08 / 0,96 / 0,88 | 0,21 |
| Nicolas | 2000 | 1,80 | 1,38 | 0,80 | 1,00 / 0,88 / 0,80 | 0,20 |
| Menezes | 2350 | 2,12 | 1,62 | 0,70 | 0,80 / 0,68 / 0,58 | 0,20 |
| Nikolas | 4100 | 2,35 | 1,67 | 0,71 | 0,84 / 0,70 / 0,60 | 0,18 |

- **Barras de vida:** 3 barras de ×1 / ×1,25 / ×1,5 da vida base (Nikolas tem 4: ×1 / 1,2 / 1,4 / 1,65). O Rabiscão tem uma barra só e troca de fase por terço de vida.
- **Armadura:** fora da janela `recover`, o dano do herói é multiplicado por `armor` (0,18 a 0,32). Na janela "VULNERÁVEL! ATAQUE!" entra o dano cheio. É a regra mais importante do ritmo: **bater na abertura vale de 3 a 5 vezes mais.**
- `damageLock` de 0,14 s entre acertos no chefe.
- **Dano dos golpes do chefe:** o valor base no código (10 a 20) × `damage` do perfil. Exemplos: leque do Reeis 16 × 1,7 = 27; coluna do Nikolas 20 × 2,35 = 47. Toque no corpo = 13 ×; investida/rolamento = 24 ×.
- **Dificuldade:** Fácil = vida ×0,68, windup ×1,22, recuperação ×1,4. Difícil = windup ×0,82, recuperação ×0,72, dano recebido ×2.
- **Troca de fase** (`beginBossPhase`): a barra enche, a fase vira a próxima, o chefe fica 1,05 s intocável (Nikolas 3,6 s), **limpa todos os tiros, perigos e capangas**, dá a mesma invencibilidade ao herói, tremor, flash, anel, placa "FASE N · VIDA RENOVADA" e o nome da habilidade nova.
- Perdeu: o chefe volta com vida cheia (`bossDefaults`). Recuou da arena: idem.

---

## 2. O ciclo da luta (máquina de estados)

```
idle → windup → (golpe) → firing / dashing / underground / concealed / bellyAir → recover → windup ...
                                         ↘ barra zerou → phaseChange → windup
```

- **windup (aviso):** `stateTimer = (1,05 − (fase−1)·0,12 − fúria·0,2) × perfil.windup`, nunca menor que `minWindup` (0,60 a 0,78). Nikolas, Rabiscão e Nicolas começam de 1,25. `e.charge` vai de 0 a 100 durante a carga.
- **O alvo trava no início do windup:** `targetX = player.x`, `targetY = player.y − 30`. O golpe cai onde o herói estava quando o aviso apareceu. Quem se mexe durante o aviso escapa. A segunda onda de um combo usa o mesmo alvo travado ("a segunda rajada não persegue quem desviou").
- **firing:** o tempo de execução do golpe (0,4 a 1,9 s, ×0,85 em `executeBossAttack`).
- **recover:** a janela de ataque, `perfil.recovery[fase−1]` segundos, com a faixa verde "VULNERÁVEL! ATAQUE!" (Kaique: "RECARREGANDO! ATAQUE!").
- **Toque no corpo:** em qualquer estado, menos `underground`, `monitorTransform` e `phaseChange`.
- **Fúria:** Marco (herói pisa na armadilha do Saruê → cutscene, +40 de vida, brainrots e SIX SEVEN) e Kaique (pisa no nome da Iraci → transformação e rajadas). Na fúria o windup encurta 0,2 s.

---

## 3. Estilos de ataque (o vocabulário da C1)

Todo golpe novo deve ser uma dessas formas com outra arte. As funções são do `game.js` e chegam às lutas emprestadas pelo `apiOC()`.

| Forma | Função | Como desvia | Exemplos C1 |
| --- | --- | --- | --- |
| **Leque** | `bossFan(e,tipo,n,vel,abre)` | passa entre os tiros; 3/5/7 por fase | doodle do Marco, gangFan do Reeis, astralFan, poseFan, heavyFan, smokeFan |
| **Leque que volta** | `phaseReturnFan` (`returnAt 2,8`) | desvia duas vezes | slapBoomerang, smokeSpiral, astralOrbit |
| **Duas rajadas** | leque + leque com `delay .78` no mesmo alvo | desvia, espera, desvia | slimeFan fase 3 do Nikolas, echo do Menezes |
| **Mina no chão** | `addHazard(x,tipo,delay,r)` | sai do círculo | mines, cloudMines, cinzas |
| **Coluna** | `phasePillar(e,x,tipo,delay,altura,r,dano)` | sai da coluna (altura pode deixar passar por cima) | heavyUppercut, inkColumns, sewerEruption, skyLances |
| **Onda no chão** | hazard `type:'ring'` (`speed`, `maxR`) | pula a crista (26 px × 58 px) | inkSlam, stomp, poseWave, supremeRing, bellyQuake |
| **Lâmina rasante** | tiro em `FLOOR−19` | pula | sketchLine (fase 3 vem uma de cada lado) |
| **Duas alturas** | tiros alternando chão e cabeça | pula o de baixo, fica no chão para o de cima | monitorCrossfire, royalCrossfire |
| **Grade com vão** | 7 tiros em alturas, um buraco | entra no vão | monitorGrid, wordWalls (parede com `gapY`) |
| **Fogo cruzado** | tiros saindo das duas bordas da arena | olha os dois lados | inkCrossfire, heavenCross |
| **Chuva** | tiros com `gravity` em volta do alvo | sai de baixo | doodleRain, slimeRain |
| **Morteiro com respingo** | tiro em arco com `splash` que vira mina | sai de onde cai | slimeMortar, bitucas (deixa brasa) |
| **Nova** | 12 tiros em círculo | acha o vão | slimeNova |
| **Investida** | `state:'dashing'` (580 a 710 px/s) | dash por cima ou plataforma | dash de quase todos, goldenRush, bellyRoll |
| **Salto com aterrissagem** | `bellyAir` com sombra crescendo onde vai cair | sai da sombra; onda ao cair | bellyBounce do Igor |
| **Some e reaparece** | `underground` com marca "VAI SAIR AQUI!" / `concealed` | se posiciona longe da saída | sewerDive, smokeVeil |
| **Invocação** | capangas temporários (`summoned`, vida 7 a 10 s, máx. 6) | mata ou foge | ratsArmy, ratPincer, sketchSwarm, brainrots |
| **Zona que lança** | hazard `provoke` joga o herói para o alto | sai da zona | provokeZone |
| **Faixa segura** | colunas em todas as faixas menos uma, faixa verde | entra na faixa verde | giantSlam do Nikolas |

---

## 4. Aviso de ataque (telegraph)

O jogador **sempre** sabe o que vem, onde e quando. Camadas de aviso, da mais geral para a mais precisa:

1. **Placa de texto em cima do chefe** (`pill`, cor `#ffd096`): sempre `NOME DO GOLPE! O QUE FAZER`. Exemplos: "PILARES DE TINTA! SAIA DAS MARCAS", "DOIS PISÕES! PULE DUAS VEZES", "GRADE DA FISCALIZAÇÃO! USE O VÃO". O verbo diz a resposta: PULE, SAIA, DESVIE, USE O DASH, OLHE, ENTRE.
2. **Linha de mira:** do chefe até o alvo travado, com um X no alvo, piscando (`#f4b878`). Na investida a linha é grossa, rente ao chão, 330 px na direção do golpe. O Kaique desenha a própria mira laser (`GolpesChefes.mira`).
3. **Marca no chão na largura exata do dano:** enquanto `h.delay > 0`, o chão racha pulsando na largura do perigo (`drawHazardPixel` e `Golpes.desenharPerigo`), com brasas subindo até a altura da coluna e um "!" em cima. Cada chefe tem seu sinal próprio (`golpes-chefes.js`): tampa de bueiro tremendo, sombra do lápis, coroa marcada no chão, concreto estufando.
4. **Sinal no corpo do chefe** (`boss-fx.js`, `GolpesChefes.corpo`): antecipação, carga, brilho, tragada do Dedé com fumaça puxando.
5. **Marcas especiais:** "VAI SAIR AQUI!" no bueiro, sombra crescendo onde a barriga vai cair, "FAIXA SEGURA" verde, "FUMAÇA! OBSERVE A SILHUETA".
6. **Abertura:** "VULNERÁVEL! ATAQUE!" em verde (`#d3ed9e`) durante `recover`.
7. **Troca de fase:** "FASE N · NOME DA HABILIDADE NOVA" com chamas, na cor `#ffe4ad`.

Regras de tempo do aviso:
- Perigos no chão têm atraso próprio (`delay` 0,5 a 1,35 s). O `executeBossAttack` multiplica por 0,9 e nunca deixa menos de **0,5 s**.
- Nos grupos, os do meio caem primeiro e as pontas depois (`.95 + |i|·.17`): o jogador vê a ordem.
- A área que aparece é a área que machuca (`golpes.js`): nada de hitbox invisível maior que o desenho.

Capangas também avisam: o atirador entra em `charging` 0,4 s antes de atirar.

---

## 5. Ataques em coincidência (combinados e simultâneos)

A C1 cria pressão juntando formas que pedem respostas **diferentes e compatíveis**. Nunca junta duas que exigem a mesma tecla no mesmo instante sem saída.

| Combo C1 | O que junta | Resposta |
| --- | --- | --- |
| inkSlam (Marco) | onda no chão + mina embaixo do alvo | pula a onda e não cai na mina |
| royalSeal (Reeis) | 2 colunas nas laterais do alvo + onda | fica no meio e pula a onda |
| slam (Rabiscão) | 5 minas em fila + onda | acha o buraco e pula |
| echo (Menezes) | leque agora + leque eco 0,8 s depois | desvia duas vezes |
| slimeFan fase 3 (Nikolas) | duas rajadas, a 2ª com 0,78 s, mesmo alvo | desvia duas vezes |
| tragada fase 3 (Dedé) | duas ondas com 0,75 s | pula duas vezes no ritmo |
| bellyQuake / slapClap | três ondas em compasso (0,65 a 0,72 s) | pula no ritmo |
| bitucas (Dedé) | arco de tiros que viram brasas no chão | desvia do tiro e depois das brasas |
| invocações | capangas andando + golpes do chefe | limpa um lado e continua desviando |
| giantSlam (Nikolas) | colunas em todas as faixas menos uma | corre para a faixa verde |

Coincidência também nasce do ritmo:
- **Ondas e perigos sobrevivem ao golpe:** a onda vive 3 s e anda até 850 px; o chefe já entra no próximo windup com ela ainda correndo.
- **Capangas invocados vivem 7 a 10 s** e atacam enquanto o chefe segue o ciclo.
- **Fase 3 empilha:** a habilidade nova das fases 2 e 3 entra na **frente** da lista e as duas ficam na rotação junto com os golpes antigos.

Limites que a C1 respeita:
- Teto de 6 capangas invocados.
- A troca de fase limpa a tela: nunca começa fase nova com tiro velho voando.
- Todo combo tem uma saída visível (vão, faixa, ritmo). Se dois golpes cobrem a arena toda no mesmo instante, há uma faixa segura marcada.

---

## 6. Variedade por fase

Cada chefe tem uma lista de golpes que roda em ordem (`e.kind = kinds[e.pattern++ % n]`). A lista muda por fase:

- **Fase 1:** 3 a 4 golpes, o básico do personagem e uma investida.
- **Fase 2:** entra 1 habilidade nova (`bossPhaseSkills[tipo][0]`) na frente, e a lista cresce para 5 a 7 golpes.
- **Fase 3:** entra a 2ª habilidade nova, as duas na frente; lista de 6 a 9 golpes. Mais tiros no leque (3 → 5 → 7), ondas mais rápidas (+12 a +22 px/s por fase), segunda lâmina, segunda onda.
- **Nikolas:** cada fase troca de forma (normal, musculoso, voando, gigante) e de lista inteira.

Exemplos reais:

| Chefe | Fase 1 | Fase 2 | Fase 3 |
| --- | --- | --- | --- |
| Menezes | wordWalls, sewerDive, ratsArmy, echo | + ratPincer; wordWalls, sewerDive, echo, ratsArmy, ring, provokeZone, dash | + sewerEruption; 9 golpes com sewerDive e echo duas vezes |
| Dedé | smokeFan, bitucas, smokeVeil, dash | + smokeSpiral; bitucas, tragada, smokeFan, cloudMines, smokeVeil, dash | + smokePrison; tragada, cinzas, bitucas, smokeVeil, cloudMines, dash |
| Nicolas | astralFan, skyLances, dash | + astralOrbit; skyLances, supremeRing, astralFan, dash | + heavenCross; supremeRing duas vezes |
| Reeis | gangFan, dash, mines, gangFan | + royalCrossfire | + royalSeal |

Regras da variedade:
- Alterne a resposta pedida: leque (desviar), investida (dash), mina (sair), onda (pular). A C1 quase nunca põe dois iguais seguidos; a exceção é a volta da lista do Reeis (gangFan no fim e no começo).
- A investida aparece uma vez por volta da lista, para o jogador usar o dash.
- Um golpe que repete na lista (gangFan duas vezes) é o "golpe-assinatura" do chefe.
- Os nomes das habilidades de fase têm nome próprio do personagem (SELO DO REI, PRISÃO DE FUMAÇA, CERCO DOS RATOS).

---

## 7. Inimigos comuns (capangas)

| Tipo | Comportamento | Vida | Dano |
| --- | --- | --- | --- |
| Rabisco `kind 0` | patrulha entre `homeX ± range` | 34 a 85 | 6 a 14 |
| Rabisco `kind 1` | patrulha e pula a cada 1,5 s | idem | idem |
| Rabisco `kind 2` / capanga | atira mirando o herói a cada 2,3 s (capanga: 2,8 − tier·0,3, mín. 1,25), aviso `charging` 0,4 s | capanga 38 / 58 / 84 / 116 por tier | 8 / 10 / 13 / 16 |
| Arma do capanga | pistola 1 tiro, carabina 2, escopeta 3 em leque | | |
| Rato | persegue o herói | 24 a 34 | 6 a 8 |

- Vida e dano sobem com o tier, e o tier sobe ao longo do cenário (a cada 2 a 4 inimigos).
- Cada capanga tem uma provocação escrita (`provocation`) a cada ~5 s.
- Matar dá XP, +4 papéis e +8 de gás. Invocados de chefe não dão nada.
- Invocados de chefe ganham +15% de vida, +25% de dano e +20% de velocidade (`executeBossAttack`).

---

## 8. Receita: luta nova no padrão da C1

1. **Escolha o kit** do chefe da C1 que mais combina (vida em barras, investida, plataformas): `reeisBoss`, `freddy`, `arthur`, `dede`, `nicolas`, `menezes`. Evite `marco` (abre a cutscene do Saruê) e `nikolas` (barra e aura de catarro).
2. **Registre o módulo** como o Ilhéus e o Origens fazem: um objeto com `skin` (`kit`, `vida`, `dano`, `kinds(fase,e)`, `golpe(e,A)`, `aviso(kind)`, `look`, `efeito`, `corpo`), `desenharChefe`, `desenharFundo`, `frente`, `desenhaPlataformas`, empurrado em `window.LutasC1`. Comece com `Game.startSandboxBoss(kit)`.
3. **Monte 5 a 7 golpes**, cada um uma forma da seção 3 com a arte do vilão, usando só a `apiOC()` (`tiro`, `perigo`, `pilar`, `leque`, `mina`, `fx`, `beep`, `floating`, `tremor`). Marque `dono` e `estilo` para a arte.
4. **Escreva o aviso de cada golpe** no formato `NOME! O QUE FAZER`.
5. **Monte as listas por fase:** fase 1 com 3 ou 4 golpes e a investida; fase 2 com 5 ou 6 e a primeira habilidade nova na frente; fase 3 com 6 ou 7, a segunda habilidade nova na frente e pelo menos **um combo de coincidência** da seção 5.
6. **Números:** não invente vida nem dano. Use `vida` (0,8 a 1,1) e `dano` como multiplicadores do kit. Danos base de 12 a 17 por golpe, colunas até 20. Atraso dos perigos entre 0,6 e 1,35 s.
7. **Arena própria:** fundo com parallax, público e chão próprios, plataformas desenhadas pela arena, frente. Pixel art em retângulos inteiros, sem círculo liso.
8. **Teste:** `node --check`, abrir a luta no navegador, ver em desktop e celular, conferir com `?hitbox` que a área do golpe é o desenho, e jogar até a fase 3 no Normal e no Difícil.

Checklist rápido de uma luta boa:
- [ ] Todo golpe tem placa, marca no chão ou linha de mira antes de machucar.
- [ ] Alvo travado no começo do aviso.
- [ ] Janela verde depois de cada golpe; bater fora dela quase não tira vida.
- [ ] 3 barras; cada fase traz golpe novo com nome do personagem.
- [ ] Pelo menos 2 combos de coincidência na fase 3, todos com saída visível.
- [ ] Investida uma vez por volta, para usar o dash.
- [ ] Troca de fase limpa a tela.
- [ ] Os ataques do Da Roça são os da C1, copiados, nunca recriados.
