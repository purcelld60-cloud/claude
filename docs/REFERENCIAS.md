# Referências e créditos da turma

O botão **REFERÊNCIA** aparece no meio das falas. Ele aparece quando quem fala é dono de uma piada da turma ou quando a fala cita uma piada. Ao tocar, abre uma cutscene que conta como aquela piada nasceu. Ao fechar, o jogo volta exatamente na mesma fala.

No fim do jogo, os **créditos da turma** sobem passando por cada piada, com o personagem, o nome e de onde veio. A música de fundo é *Pra Sempre a Turma*, composta para o jogo.

As histórias foram contadas pelo dono do jogo (o Menezes). A lista completa, com onde cada piada aparece no código, está em [PIADAS-INTERNAS.md](PIADAS-INTERNAS.md).

## Arquivos

| Arquivo | O que faz |
| --- | --- |
| `dist/referencias.js` | O botão, a detecção da fala que está na tela, a tela da cutscene, os fundos pintados (`ref_sala_casa`, `ref_loja_acai`) e os efeitos (`ref_rec`, `ref_busca`, `ref_pingpong`, `ref_bolinhas`, `ref_foto_rato`). |
| `dist/referencias.json` | As 42 referências: nome, resumo, quem é dono, palavras e a cutscene de cada uma. |
| `dist/creditos-turma.js` | Os créditos da turma e a música sintetizada *Pra Sempre a Turma* (Web Audio, sem arquivo de fora). |

Os dois `.js` entram antes de todos os outros scripts em `index.html`. Assim, o ouvinte de teclado deles roda primeiro, e as teclas não vazam para o jogo enquanto a tela está aberta.

## Onde o botão aparece

O botão aparece nestes lugares:

- na caixa de conversa da campanha 1;
- nas cutscenes da campanha 1 (legenda ou balão);
- nas cutscenes e conversas da campanha 2, que têm balão desenhado no canvas;
- na conversa com os moradores (C1 e C2).

A posição é no meio da borda de cima da caixa de fala. Quando a fala é um balão desenhado no jogo, o botão fica no alto da tela.

Com mais de uma piada, o botão vira **REFERÊNCIAS · N** e abre uma lista. A lista mostra até 6 piadas: primeiro as de quem está falando, depois as citadas na fala.

## Formato de cada referência

```json
{
  "id": "reeis",
  "titulo": "OOO REEEIS",
  "resumo": "Uma frase que aparece nos créditos.",
  "rosto": ["reeis", "menezes"],
  "quem": ["^(gabriel )?re+i+s\\b"],
  "palavras": ["re{3,}i+s"],
  "roteiro": { "cenas": [ ... ] }
}
```

O que cada campo faz:

- **`quem`:** expressões testadas no **nome de quem fala**, sem acento e em minúsculas. Toda fala dessa pessoa mostra o botão.
- **`palavras`:** expressões testadas no **texto da fala**. Se aparecer em qualquer fala, de qualquer pessoa, o botão aparece.
- **`rosto`:** os personagens desenhados ao lado da piada nos créditos.
- **`roteiro`:** a cutscene, no formato de `dist/roteiros/*.json` (guia em [ROTEIROS.md](ROTEIROS.md)). Ela já vem com balão de fala. Pode usar os cenários e fundos das duas campanhas e os fundos e efeitos `ref_*` acima.

**Dica:** sempre ponha `"hora"` em cada cena. Nos fundos pintados, mantenha a câmera em `x = 480`.

## Como testar

- `?referencia=<id>` no endereço abre direto a cutscene, por exemplo `?referencia=jaglion`. No console, `Referencias.tocar('jaglion')` faz o mesmo.
- `?creditos=turma` abre os créditos. No console, `CreditosTurma.abrir()` faz o mesmo.
- `Referencias.para('Kauã · inventor', 'ummhumhumm... oprai da roça!')` diz quais referências valem para uma fala.

## Créditos da turma

Os créditos aparecem em quatro situações:

- **Campanha 1:** logo depois dos créditos do capítulo (o roteiro `creditos`, que toca uma vez por save depois da ligação do Jorge).
- **Campanha 2:** depois de `c2_creditos`, antes da tela de fim.
- **Tela de fim de jogo:** pelo botão **♪ CRÉDITOS DA TURMA**.
- **Teste:** por `?creditos=turma`.

Ordem dos créditos:

1. o logo;
2. "Criação, ideias e resenhas: Menezes, o dono do jogo";
3. o Da Roça, como estrela;
4. as 42 piadas;
5. a turma toda;
6. a música;
7. o "obrigado";
8. um quadro final com a turma pulando e "OPESTY REEEIS!".

A velocidade se ajusta para os créditos acabarem junto com a música.

Controles:

- segurar na tela, o botão ⏩, Enter ou → aceleram;
- **M** liga e desliga a música;
- **Esc** sai.

A música segue o som do jogo e o volume de música das opções. Se o som do jogo estiver desligado, ela começa desligada, e o botão ♪ liga.

Para trocar a música, coloque um arquivo em `dist/musicas` com o lugar `creditos-turma` (ver `dist/musicas/musicas.txt`). Esse arquivo toca no lugar da música sintetizada.

### A música: *Pra Sempre a Turma*

A música foi composta para o jogo e é sintetizada no navegador. Está em Ré maior, a 74 bpm, e dura uns 2 min e 50 s.

| Parte | O que toca |
| --- | --- |
| Introdução | Piano em arpejo |
| Verso | Melodia |
| Refrão | Cordas e sinos |
| Segundo verso | Bateria leve |
| Refrão | Voz dobrada |
| Ponte | Crescendo |
| Último refrão | Um tom acima |
| Final | Desacelera e termina num acorde |

Para mudar notas ou instrumentos, edite `SECOES`, `VERSO`, `REFRAO`, `PONTE` e `FIM` em `creditos-turma.js`.

## As 42 referências

| id | Nome | Dono (`quem`) | Palavras |
| --- | --- | --- | --- |
| `reeis` | OOO REEEIS | `^(gabriel )?re+i+s\b` · `^reis\b` | `re{3,}i+s` · `\bo+h*\s+re+i+s\b` · `opes\w*\s+re+i+s` |
| `opesty` | OPESTY | `^aica\b` | `\bop+e+s+t` |
| `poudiam` | POUDIAAAM | — | `pou+d+i` · `\bpody\b` |
| `pegou_ar` | PEGOU AR | — | `\bpeg(ou\|a\|ar\|ando\|aram\|uei)\s+ar\b` |
| `teketeke` | TEKETEKETEKE | — | `teke` |
| `ravid` | Ó PRA RAVID FALANDO SOZINHO | `^ravid\b` | `falando sozinho` · `com a parede` · `parede (escuta\|tem historia)` · `monologo` |
| `gilo` | SEU GILÓ HOMI | `^dede\b` | `\bgilo\b` |
| `aff` | AFF VEYR JURO | `^(eloisa\|giselle\|rayssa\|ana laura)\b` | `\baf+s?\b` · `\bveyr\b` |
| `bestaiado` | SE PASSOU / BESTAIADO | `^arthur\b` | `se passou` · `bestaiad` · `se toca\b` |
| `iraci` | IRACI | — | `\biraci\b` |
| `kaique` | KAIQUE E A BOLA DO INTERVALO | `^kaique\b` | — |
| `fortalece` | FORTALECE O PAI | `^igor\b` | `fortalece` |
| `sarue` | SARUÊ | `^marco\b` | `\bsarue\b` |
| `sixseven` | SIX SEVEN | `^marco\b` | `six\W*seven` · `\b67\b` · `seis sete` |
| `batata` | NARIZ DE BATATA | `^nikolas\b` | `batat` · `potato` |
| `ummhum` | UMMHUMHUMM | `^kaua\b(?!.*influ)` | `\bu+m+h+u+m` |
| `oprai` | OPRAI | — | `\boprai\b` |
| `almiro` | SACANA É COM CERVEJA | `almir` | `com cerveja` · `\bsacana\b` · `\bmoral\b` |
| `bolinhas` | GUERRA DE BOLINHA DE PAPEL | — | `bolinha` |
| `miqueias` | O INGLÊS DO MIQUEIAS | `miqueias` | `all ?right` · `e ou nao e` · `beleza,? creuza` · `sem corda` · `sim ou nao` |
| `caleb` | CALEB E O SHAPE | `^caleb\b` | `\bshape\b` · `\bcardio\b` · `leg day` |
| `lucas` | LUCAS, O SAPO | `^lucas\b` | `\bsapo\b` |
| `mota` | O CRAQUE MOTA | `^(gabriel )?mota\b` | `campo do mota` |
| `allef` | ALLEF SEM FREIO | `^allef\b` | — |
| `nicolas` | NICOLAS, O PROTAGONISTA | `^nicolas\b` | `protagonista` · `coadjuvante` · `aura suprema` |
| `bigodon` | BIGODON | `^davi\b` | `bigodon` |
| `vitor` | VITOR | `^vitor\b` | — |
| `reis_crime` | O REI DO CRIME | `^(gabriel )?re+i+s\b` · `^reis\b` · `^dona dalva` · `^seu tiao` · `^kelly\b` | `rei do (crime\|morro)` · `comanda o crime` · `lendas? do re+i+s` |
| `freddy` | O BRAÇO FORTE DO REEIS | `^freddy\b` | `braco forte` |
| `dede` | DEDÉ FUMACINHA | `^dede\b` | `fumacinha` |
| `ollyan` | ORELHAS AO VENTO | `^ollyan\b` | `orelhas? ao vento` · `orelhada` · `turbina de orelha` |
| `rato` | O RATO | `^menezes\b` | `\brat(o\|os\|ex\|inho)\b` · `rei dos ratos` |
| `peido` | O PEIDO COMO PODER | — | `peid` · `gas no talo` · `combustivel e caseiro` · `gas natural` · `tanque de gas` |
| `carro_gas` | O CARRO A GÁS | — | `carro a gas` |
| `bivolt` | BIVOLT | — | `bivolt` |
| `acai` | AÇAÍ DE QUARTA | — | `\bacai\b` |
| `daroca` | O NOME DA ROÇA | `^da roca\b` | `chico bento` · `julio da roca` · `caipira no shopping` |
| `jaglion` | JAGLION | `^amanda\b` | `jaglion` · `\bonca\b` |
| `swift` | CLARA SWIFT | `swift` | `\bswift` |
| `gordo` | O GORDO | `^jorge\b` | `\bgordo\b` |
| `miguel` | MIGUEL | `^miguel\b` | `intercambio` |
| `kaua` | KAUA, O INVENTOR | `^kaua\b(?!.*influ)` | — |

**Versões leves:** algumas histórias aparecem no jogo numa versão mais leve que a contada pelo dono, porque o jogo é público e os colegas também jogam. É o caso de Iraci, Dedé Fumacinha, O rei do crime e Allef. As versões completas estão em `PIADAS-INTERNAS.md`.
