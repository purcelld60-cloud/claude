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
  const PELE = { skin: '#c68a5e', shade: '#9a6644' };
  const LOOKS = {
    o_edilson_moleque: { escala: .84, look: { ...PELE, shirt: '#c8482a', shirtLight: '#e86a4a', pants: '#2f5a94', macacao: '#2f5a94', hat: 'sem', hairStyle: 'curto', hairColor: '#16100c', jetpack: 'lata' } },
    o_edilson_facul: { look: { ...PELE, shirt: '#3a6ab8', shirtLight: '#6a9ae0', pants: '#3a3a44', hat: 'sem', hairStyle: 'mullet', hairColor: '#16100c', oculos: '#2a2a2a', bigode: '#2a1a10', jetpack: true } },
    o_edilson: { look: { ...PELE, shirt: '#c8482a', shirtLight: '#e86a4a', pants: '#2f5a94', macacao: '#2f5a94', hat: 'sem', hairStyle: 'mullet', hairColor: '#16100c', bigode: '#16100c', goggles: '#5ac8e8', jetpack: true } },
    o_edilson_fuga: { look: { ...PELE, shirt: '#3a6ab8', shirtLight: '#5a8ad0', pants: '#2a3a5a', hat: 'sem', hairStyle: 'curto', hairColor: '#8a8a8a', bigode: '#9a9a9a', oculos: '#2a2a2a', jetpack: true } }
  };
  // o menu de campanhas (menu-inicio.js) revela o Origens no primeiro clique no Ilhéus e grava em daroca-menu-v1
  const revelada = () => { try { return !!JSON.parse(localStorage.getItem('daroca-menu-v1') || 'null')?.origens; } catch (e) { return false; } };
  window.IlheusMotor({
    id: 'origens', global: 'Origens', key: 'daroca-origens-v1', param: 'origens', nome: 'DA ROÇA ORIGENS',
    lore: O, stats: O.STATS, heroi: 'o_edilson', ataque: 'chave', peido: false, dash: true, botaoDash: 'TURBO',
    // JETPACK: o mesmo voo do peido da campanha 1, com dois botijões nas costas soltando fumaça pra baixo (o avô do carro a gás)
    jetpack: (heroi) => /^o_edilson/.test(heroi || ''),
    // o Edilson usa o MESMO corpo animado do Da Roça (andar, pulo, voo, papel, peido, dash) com a cara, a roupa e a idade dele
    visual: (heroi) => LOOKS[heroi] || null,
    // a luta do vilão copiada da campanha 1 (por enquanto só o Dourado-1, como modelo)
    lutaC1: window.OrigensC1 || null,
    semPeido: 'O EDILSON NÃO TEM PEIDO. CHAMA A PAULINHA!', semDash: 'O TURBO DA JETPACK AINDA TÁ ESFRIANDO...',
    nomeHeroi: () => 'EDILSON', musicaBase: 'ilheus',
    abertura: { cena: O.ROTA[0].cena, x: 200 },
    parceiro: { modo: 'reeis', flag: 'paulinha', nome: 'PAULINHA', botao: 'PAULINHA', arte: 'o_paulinha', cor: '#ff4aa0',
      grito: 'OHHHH PAULINHAAA!', aviso: 'OHHHH PAULINHAAA! LÁ VEM A RAINHA!', carga: 'O PODER DA RAINHA!' },
    // o final próprio (origens/final.js): o Edilson some pro bem do filho e a história volta pro futuro
    fimFinal: window.OrigensFinal?.fim, telaFim: window.OrigensFinal?.telaFim,
    depoisChefe: (slug, IN) => { if (slug === 'bombeiro') { IN.S.flags.paulinha = 1; IN.salvar(); IN.rotularBotoes?.(); } },
    extras: () => window.OrigensMissoes || null, luta: true,
    // a vida da C1 no chão (grama que amassa, poeira, folhas) e o clima da C1 nas cenas ao ar livre
    vidaC1: true, climaC1: true, relogioC1: true,
    painel: { id: 'origensPainel', titulo: 'DA ROÇA ORIGENS', sub: 'Roça, 1974 · Ilhéus, 1990', trava: 'Termine a Campanha 2 e abra o Capítulo 3 para liberar.', zerado: 'Você já viu como tudo começou. Quer jogar de novo?', texto: 'Antes do Da Roça nascer, o pai dele era o maior inventor da Bahia. Essa é a história do Seu Edilson.',
      botao: (abrirPainel) => { const lista = document.querySelector('#startScreen .ranch-mode-entries'); if (!lista || document.querySelector('[data-open-origens]')) return; if (!(/[?&]origens\b/.test(location.search) || window.DAROCA_DEV || revelada() || window.Ilheus?.zerou?.())) return;
        const b = document.createElement('button'); b.type = 'button'; b.dataset.openOrigens = ''; b.innerHTML = '<b>🔧 ORIGENS · SEU EDILSON</b><small>Roça, 1974 · Ilhéus, 1990</small>'; b.addEventListener('click', (e) => { e.preventDefault(); abrirPainel(); }); lista.appendChild(b); } }, semMunicao: 'AS CHAVES ACABARAM! ELAS VOLTAM SOZINHAS. DESVIA DOS GOLPES ENQUANTO ISSO!',
    shader: (id, t, base) => C.shader(id, t, base),
    frente: (c, id, cam, t) => C.frente(c, id, cam, t),
    desmaio: ['A Dona Lia mandou um cuscuz pelo ônibus de Itabuna. Bora de novo?', 'A Rosa costurou o macacão de novo. Bora?', 'A Paulinha te arrastou pelo colarinho: "Levanta, cabeludo!"'],
    liberada: () => /[?&]origens\b/.test(location.search) || !!window.DAROCA_DEV || revelada() || !!window.Ilheus?.zerou?.()
  });
})();
