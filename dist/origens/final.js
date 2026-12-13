/* Da Roça Origens · O FINAL PRÓPRIO (pedido da Andrea, 2026-12-11: "depois do final das origens faça uma cutscene voltando
   pro futuro, mas antes mostre o bebê da roça no colo da mãe dele e ele falando que pro bem dele, ele vai fugir").
   - Antes o EXO-DOURADO caía no fim do Ilhéus (c3_x_sacrificio). Agora: bate-papo no fogo (O_CHEFES.exo.depois) → 'o_x_fim'
     (a Luciana com o bebê no colo, o Edilson decide sumir pro bem do filho, sai na chuva, túnel do tempo, a caixa da mãe hoje)
     → zerou e tela de fim própria. O Ilhéus continua liberando pelo zerou do Origens (menu de campanhas).
   - Cutscene no mesmo sistema do Ilhéus (window.Roteiro): fundos 'tunel_tempo' e 'caixa_fotos', efeitos 'chuva', 'memoria',
     'continua'. A Luciana com o bebê é o ator 'o_rosa_bebe' (origens/gente.js). */
(() => {
  'use strict';
  const RT = window.Roteiro; if (!RT?.register || window.OrigensFinal) return;
  const f = (quem, texto, emocao) => ({ quem, texto, ...(emocao ? { emocao } : {}) }), tela0 = { de: { x: 480, y: 270, zoom: 1 }, tempo: 1 }, X = 1240;
  try { RT.estender?.({ nomes: { o_rosa_bebe: 'Luciana', narrador: '' } }); } catch (e) {}
  const cenas = [
    { titulo: 'TRES MESES DEPOIS · PONTAL, 1990', cenario: 90, hora: 22.5, trilha: 'saudade', camera: { de: { x: X - 60, y: 400, zoom: 1.35 }, para: { x: X - 20, y: 410, zoom: 1.6 }, tempo: 10 },
      atores: [{ quem: 'o_rosa_bebe', x: X + 40, olhando: -1 }, { quem: 'o_edilson', x: X - 80, ate: X - 30, tempo: [0, 1.6], olhando: 1 }],
      efeitos: ['chuva', { tipo: 'vinheta', forca: .45 }, { tipo: 'barras' }], sons: [{ som: 'trovao', t: .6 }],
      falas: [f('narrador', 'Ilhéus, 1990. Três meses depois do incêndio da oficina.'), f('o_rosa_bebe', 'Ele dormiu, Edilson. Puxou teu ronco, coitadinho.', 'happy'), f('o_edilson', 'Deixa eu ver ele de pertinho.', 'happy')] },
    { titulo: '', cenario: 90, hora: 22.5, trilha: 'saudade', camera: { de: { x: X + 5, y: 410, zoom: 2.2 }, para: { x: X + 5, y: 415, zoom: 2.6 }, tempo: 16 },
      atores: [{ quem: 'o_rosa_bebe', x: X + 40, olhando: -1 }, { quem: 'o_edilson', x: X - 30, olhando: 1, anim: 'suor' }],
      efeitos: ['chuva', { tipo: 'vinheta', forca: .7 }], sons: [{ som: 'coracao', t: .3 }],
      falas: [f('o_edilson', 'Oi, meu filho. Tu nem sabe o tamanho da confusão que teu pai arrumou.', 'sad'),
        f('o_edilson', 'Luciana... eu tive o Augusto na minha mão e deixei ele ir. Ele vai voltar atrás do motor. E atrás de quem eu amo.', 'sad'),
        f('o_rosa_bebe', 'Então a gente foge junto. Nós três.', 'shock'),
        f('o_edilson', 'Se eu ficar perto, eles acham vocês. Pro bem dele, eu vou fugir. Sozinho. Vão achar que eu morri.', 'sad'),
        f('o_rosa_bebe', 'Edilson... não.', 'sad'),
        f('o_edilson', 'Conta pra ele que o pai era eletricista de poste. Que nunca inventou nada. Que era um homem comum.', 'sad'),
        f('narrador', '(O bebê agarra o dedo do pai e não solta.)'),
        f('o_edilson', 'E se um dia ele perguntar... diz que o pai amava ele mais do que tudo que já inventou.', 'sad'),
        f('o_edilson', 'Cresce forte, meu filho. Da roça, igual teu pai.', 'sad')] },
    { titulo: '', cenario: 90, hora: 22.5, trilha: 'saudade', camera: { de: { x: X - 60, y: 400, zoom: 1.4 }, para: { x: X - 240, y: 390, zoom: 1.15 }, tempo: 8 },
      atores: [{ quem: 'o_rosa_bebe', x: X + 40, olhando: -1 }, { quem: 'o_edilson', x: X - 30, ate: X - 620, tempo: [1.2, 6.5], olhando: -1 }],
      efeitos: ['chuva', 'raios', { tipo: 'vinheta', forca: .6 }], sons: [{ som: 'trovao', t: 4 }],
      falas: [f('o_rosa_bebe', 'Olha, filho. Teu pai indo embora... pra te salvar.', 'sad')] },
    { titulo: '', fundo: 'tunel_tempo', cenario: 0, camera: tela0, trilha: null, duracao: 6, atores: [], efeitos: [{ tipo: 'luz_branca', t: 5.2, dur: .8 }], sons: [{ som: 'sobrecarga', t: .4 }, { som: 'trovao', t: 5 }], falas: [] },
    { titulo: 'ILHEUS · HOJE', fundo: 'caixa_fotos', cenario: 0, camera: tela0, trilha: 'flashback', duracao: 9, atores: [], efeitos: [{ tipo: 'vinheta', forca: .4 }], sons: [{ som: 'misterio', t: .3 }],
      falas: [f('narrador', 'Mais de trinta anos depois. Em cima do guarda-roupa da Dona Luciana, uma caixa de sapato.'), f('daroca', 'Mãe... que caixa é essa? Tem foto do pai aqui... de JALECO?!', 'shock'), f('daroca', '"Edilson Santos, inventor do motor de casca de cacau"?! Meu pai era ELETRICISTA!', 'confused'), f('narrador', 'O Da Roça nunca soube quem o pai foi. Até agora.')] },
    { titulo: '', fundo: 'ceu_chuva', cenario: 0, camera: tela0, trilha: null, duracao: 9, atores: [], efeitos: [{ tipo: 'continua', t: 0, sub: 'FIM DAS ORIGENS. A HISTORIA CONTINUA EM ILHEUS.', mem: 'O PAI SUMIU PRO BEM DO FILHO. O FILHO VAI ATRAS DELE.' }], sons: [{ som: 'trovao', t: 1.5 }], falas: [] }
  ];
  try { RT.register({ id: 'o_x_fim', titulo: 'Pro bem dele', balao: true, trilha: 'saudade', cenas }, 'origens/o_x_fim'); } catch (e) { console.warn('[origens] final', e.message); }
  // chamado pelo motor (CFG.fimFinal) depois do bate-papo do fogo
  function fim(f, IN) { const ir = () => IN.tocar('o_x_fim', () => { const S = IN.S; S.flags.zerou = 1; if (!S.vencidos.includes(f.slug)) S.vencidos.push(f.slug); IN.salvar(); IN.telaFim(); });
    // antes da Luciana com o bebê: o Augusto sai do robô e o Edilson deixa ele fugir (origens/poupa.js)
    if (window.OrigensPoupa) IN.tocar(window.OrigensPoupa.id, ir); else ir(); }
  function telaFim(IN) { IN.painelHtml('<h2>FIM DAS ORIGENS</h2><p>O Edilson acendeu Ilhéus, derrubou os robôs do Augusto, poupou a vida do sócio e sumiu na chuva pro bem do filho. A Luciana guardou a carreira dele numa caixa de sapato e contou pro menino que o pai era eletricista de poste.</p><p><b>CAPÍTULO 3 · ILHÉUS LIBERADO.</b> Trinta anos depois, o Da Roça vai achar essa caixa.</p><button type="button" data-a="ok">▶ CONTINUAR PASSEANDO</button><button type="button" data-a="sair">VOLTAR AO MENU</button>', (a) => { if (a === 'sair') IN.fechar(); }); }
  window.OrigensFinal = Object.freeze({ fim, telaFim });
})();
