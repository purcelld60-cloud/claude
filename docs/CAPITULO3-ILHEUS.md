# Capítulo 3 · Ilhéus — o resgate do Seu Edilson

O pai da Da Roça, **Seu Edilson** (careca, bigodinho cinza, óculos; foi ele que deu o carro pra Da Roça), foi sequestrado pelo **Coronel Cacau** em Ilhéus. O capítulo é um jogo de ação lateral separado, com save próprio (`daroca-c3-ilheus`), que não mexe nos saves nem na campanha principal.

## Como abrir

- Menu inicial: bloco **CAPÍTULO 3 · ILHÉUS** (libera junto com a Campanha 2).
- Direto: `?ilheus` (continua o save) ou `?ilheus=novo` (começa do zero). `?dev` também libera.

## Arquivos

| Arquivo | O que tem |
| --- | --- |
| `dist/ilheus/personagens.js` | Edilson, Zezé (baiana do acarajé), Netinho (surfista), Tainá (guia da mata), Coronel Cacau, Dona Trufa, capangas, ambulante, operário, caranguejos, Caranguejo-Rei, gaivota, mico e vassoura-de-bruxa |
| `dist/ilheus/cenarios.js` | Cenários 60 (Orla: praia, mar animado, Catedral de São Sebastião, Bar Vesúvio, calçadão de ondas), 61 (Centro Histórico: Teatro Municipal, Igreja de São Jorge, Pontal e ponte, fábrica de chocolate) e 62 (Fazenda de cacau na cabruca, barcaças, casa grande e a máquina CACAUZILLA) |
| `dist/ilheus/jogo.js` | Motor do capítulo: missões, inimigos, 3 chefes, poderes, HUD, pausa, controles de toque e teclado, trilhas `ilheus` e `coronel` |
| `dist/roteiros/c3_*.json` | 9 cutscenes (abertura, chegada, vilões, derrotas, resgate e créditos) |

Os IDs 40–42 já eram da C1 (`lugares-c1.js`); por isso os cenários são 60–62.

## Poderes novos

- **Pimenta do acarajé** (Zezé): cone de fogo.
- **Rede de pesca** (Netinho): prende e atordoa.
- **Carona do Edilson**: o carro passa atropelando tudo (a chave vem do pai na luta final).

## Chefes

1. **Caranguejo-Rei** (Orla): pinça, bolhas, investida e onda.
2. **Dona Trufa** (Centro): trufas, poça de chocolate, bombom e granulado.
3. **Coronel Cacau** (Fazenda): 3 barras; bengala, cacau, capangas, esporos de vassoura-de-bruxa e a CACAUZILLA.

Shader: calor leve na orla (`Shader.calor`). A reflexão de água foi desligada porque espelhava os coqueiros.
