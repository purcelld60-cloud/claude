/* Da Roça Origens · a campanha ligada no motor (o mesmo do Ilhéus: luta, interface e botões do capítulo 1).
   Entra depois de ilheus/jogo.js e de todos os arquivos de dist/origens/.
   - Herói: o Edilson (a idade muda por fase, pela ROTA). Botão de PAPEL vira CHAVE; sem peido e sem dash.
   - Parceira: a Paulinha no lugar do Reeis (modo 'reeis' = cópia do OHHHH REEEEIS), liberada depois do Bombeiro R-1.
   - Save próprio: daroca-origens-v1. Abre com ?origens (ou ?origens=novo). */
(() => {
  'use strict';
  const H = window.OrigensHistoria, C = window.OrigensCenarios;
  if (!window.IlheusMotor || !H?.ORIGENS || !C || window.Origens) return;
  const O = H.ORIGENS;
  window.IlheusMotor({
    id: 'origens', global: 'Origens', key: 'daroca-origens-v1', param: 'origens', nome: 'DA ROÇA ORIGENS',
    lore: O, stats: O.STATS, heroi: 'o_edilson', ataque: 'chave', peido: false, dash: false,
    semPeido: 'O EDILSON NÃO TEM PEIDO. CHAMA A PAULINHA!', semDash: 'O DASH SÓ EXISTE NO FUTURO...',
    nomeHeroi: () => 'EDILSON', musicaBase: 'ilheus',
    abertura: { cena: O.ROTA[0].cena, x: 200 },
    parceiro: { modo: 'reeis', flag: 'paulinha', nome: 'PAULINHA', botao: 'PAULINHA', arte: 'o_paulinha', cor: '#ff4aa0',
      grito: 'OHHHH PAULINHAAA!', aviso: 'OHHHH PAULINHAAA! LÁ VEM A RAINHA!', carga: 'O PODER DA RAINHA!' },
    depoisChefe: (slug, IN) => { if (slug === 'bombeiro') { IN.S.flags.paulinha = 1; IN.salvar(); IN.rotularBotoes?.(); } },
    extras: () => window.OrigensMissoes || null, luta: true, semMunicao: 'AS CHAVES ACABARAM! ELAS VOLTAM SOZINHAS. DESVIA DOS GOLPES ENQUANTO ISSO!',
    shader: (id, t, base) => C.shader(id, t, base),
    frente: (c, id, cam, t) => C.frente(c, id, cam, t),
    desmaio: ['A Dona Lia mandou um cuscuz pelo ônibus de Itabuna. Bora de novo?', 'A Rosa costurou o macacão de novo. Bora?', 'A Paulinha te arrastou pelo colarinho: "Levanta, cabeludo!"'],
    liberada: () => /[?&]origens\b/.test(location.search) || !!window.DAROCA_DEV || !!window.Ilheus?.zerou?.()
  });
})();
