/* Créditos da turma: no fim do jogo, os créditos sobem passando por cada piada (referência) da turma, com o personagem,
   o nome da piada e de onde ela veio, ao som de "Pra Sempre a Turma", uma música original composta aqui mesmo
   (sintetizada com Web Audio, sem arquivo de fora).

   Quando aparecem:
   - na campanha 1, logo depois dos créditos do capítulo (o roteiro "creditos", depois da ligação do Jorge);
   - na campanha 2, depois dos créditos da Campanha 2 (antes da tela de fim);
   - no botão "♪ CRÉDITOS DA TURMA" da tela de fim de jogo;
   - para testar: ?creditos=turma no endereço, ou CreditosTurma.abrir().
   Os dados vêm de dist/referencias.json ("titulo", "resumo" e "rosto" de cada referência).

   Controles: segurar na tela (ou o botão ⏩, ou Enter/→) acelera; M liga e desliga a música; Esc sai.
   Se você colocar um arquivo de música para o lugar "creditos-turma" (ver dist/musicas/musicas.txt), ele toca no lugar. */
(() => {
  'use strict';
  if (window.CreditosTurma) return;
  const W = 960, H = 540, Z = 2147482100;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  let aberto = null;

  /* =====================================================================
     A MÚSICA: "Pra Sempre a Turma" (composição original do jogo)
     Ré maior, 74 bpm: introdução no piano, verso, refrão com cordas e sinos, segundo verso com bateria,
     ponte que cresce, último refrão um tom acima e final que desacelera.
     ===================================================================== */
  const Musica = (() => {
    let ac = null, mestre = null, bus = null, ruidoBuf = null, timer = 0, prox = 0, idx = 0, passo = 0, ativo = false, mudo = false, terminar = false;
    const BPM = 74, DT = 60 / BPM / 2, r = 0;
    const NT = (n, tom = 0) => { const m = /^([A-G])(#|b)?(\d)$/.exec(n || ''); if (!m) return 0; const i = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 }[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (Number(m[3]) - 4) * 12 + tom; return 440 * Math.pow(2, i / 12); };
    const A = (s) => s.split(' ');
    const INTRO = [[A('D3 F#3 A3'), 'D2', []], [A('A2 C#3 E3'), 'A1', []], [A('B2 D3 F#3'), 'B1', []], [A('G2 B2 D3'), 'G1', []]];
    const VERSO = [
      [A('D3 F#3 A3'), 'D2', ['A4', r, 'D5', r, 'E5', r, 'F#5', r]], [A('A2 C#3 E3'), 'A1', ['E5', r, r, r, 'C#5', r, 'A4', r]],
      [A('B2 D3 F#3'), 'B1', ['B4', r, 'D5', r, 'F#5', r, 'E5', 'D5']], [A('F#2 A2 C#3'), 'F#1', ['C#5', r, r, r, r, r, r, r]],
      [A('G2 B2 D3'), 'G1', ['B4', r, 'D5', r, 'G5', r, 'F#5', r]], [A('D3 F#3 A3'), 'D2', ['F#5', r, 'E5', r, 'D5', r, 'A4', r]],
      [A('E2 G2 B2'), 'E2', ['G4', r, 'B4', r, 'E5', r, 'D5', r]], [A('A2 C#3 E3'), 'A1', ['E5', r, r, r, r, r, r, r]]];
    const REFRAO = [
      [A('G2 B2 D3'), 'G1', ['D5', r, 'G5', r, r, 'F#5', 'G5', r]], [A('A2 C#3 E3'), 'A1', ['A5', r, r, r, 'E5', r, r, r]],
      [A('F#2 A2 C#3'), 'F#1', ['F#5', r, 'A5', r, r, 'G5', 'F#5', r]], [A('B2 D3 F#3'), 'B1', ['D5', r, r, r, 'B4', r, r, r]],
      [A('G2 B2 D3'), 'G1', ['B4', r, 'D5', r, 'G5', r, 'B5', r]], [A('A2 C#3 E3'), 'A1', ['A5', r, r, 'G5', 'F#5', r, 'E5', r]],
      [A('D3 F#3 A3'), 'D2', ['F#5', r, r, r, 'E5', r, 'D5', r]], [A('D3 F#3 A3'), 'D2', ['D5', r, r, r, r, r, r, r]]];
    const PONTE = [[A('B2 D3 F#3'), 'B1', ['F#5', r, r, r, 'D5', r, 'E5', r]], [A('G2 B2 D3'), 'G1', ['D5', r, r, r, 'B4', r, r, r]],
      [A('D3 F#3 A3'), 'D2', ['A4', r, 'D5', r, 'F#5', r, 'A5', r]], [A('A2 C#3 E3'), 'A1', ['G5', r, r, r, 'E5', r, 'C#5', r]]];
    const FIM = [[A('D3 F#3 A3'), 'D2', ['A5', r, r, r, 'F#5', r, r, r]], [A('G2 B2 D3'), 'G1', ['G5', r, 'F#5', r, 'E5', r, 'D5', r]],
      [A('D3 F#3 A3'), 'D2', ['D5', r, r, r, r, r, r, r]], [A('D3 F#3 A3'), 'D2', []]];
    const SECOES = [
      { nome: 'intro', bars: INTRO, piano: .07, baixo: .13 },
      { nome: 'verso', bars: VERSO, piano: .06, baixo: .16, mel: .11, subida: true },
      { nome: 'refrao', bars: REFRAO, piano: .06, baixo: .18, mel: .12, pad: .02, sino: .03, prato: .05 },
      { nome: 'verso2', bars: VERSO, piano: .055, baixo: .18, mel: .11, pad: .012, bumbo: .26, subida: true },
      { nome: 'refrao2', bars: REFRAO, piano: .06, baixo: .2, mel: .12, harm: .045, pad: .024, sino: .035, bumbo: .3, caixa: .05, prato: .06 },
      { nome: 'ponte', bars: PONTE, piano: .05, baixo: .18, mel: .1, pad: .03, subida: true },
      { nome: 'refrao3', bars: REFRAO, tom: 2, piano: .065, baixo: .2, mel: .13, harm: .05, pad: .03, sino: .04, bumbo: .32, caixa: .06, prato: .07 },
      { nome: 'fim', bars: FIM, tom: 2, piano: .05, baixo: .15, mel: .1, pad: .022, ralenta: true }
    ];
    const PADRAO = [0, 2, 3, 4, 5, 4, 3, 2]; // arpejo do piano: sobe e desce pelo acorde
    const duracao = () => SECOES.reduce((s, x) => s + x.bars.length * 8 * DT, 0);

    let impulso = null;
    function preparar() {
      if (ac) return true;
      try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; return false; }
      // reverb: sala grande feita de ruído que some aos poucos
      const len = Math.floor(ac.sampleRate * 2.8); impulso = ac.createBuffer(2, len, ac.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = impulso.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
      ruidoBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const nd = ruidoBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      return true;
    }
    // cada vez que a música começa, um caminho novo (mestre → compressor → saída); o antigo some no fade
    function grafo() {
      const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3; comp.connect(ac.destination);
      mestre = ac.createGain(); mestre.gain.value = 0; mestre.connect(comp);
      bus = ac.createGain(); const seco = ac.createGain(); seco.gain.value = .85; bus.connect(seco); seco.connect(mestre);
      const rev = ac.createConvolver(); rev.buffer = impulso; const molhado = ac.createGain(); molhado.gain.value = .38; bus.connect(rev); rev.connect(molhado); molhado.connect(mestre);
      mestre.__fim = [comp, bus, seco, rev, molhado];
    }
    function env(g, t0, at, vol, sus, solta, fim) { g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + at); g.gain.setTargetAtTime(vol * sus, t0 + at, Math.max(.05, (fim - t0 - at) * .5)); g.gain.setTargetAtTime(0, fim, solta / 4); }
    function osc(tipo, f, t0, t1, destino, det = 0) { const o = ac.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(f, t0); if (det) o.detune.value = det; o.connect(destino); o.start(t0); o.stop(t1); return o; }
    function filtro(tipo, f, destino) { const fl = ac.createBiquadFilter(); fl.type = tipo; fl.frequency.value = f; fl.connect(destino); return fl; }
    const voz = {
      piano(f, t0, dur, vol) { if (!f) return; const g = ac.createGain(); g.connect(bus); const lp = filtro('lowpass', 2600, g);
        g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .006); g.gain.exponentialRampToValueAtTime(vol * .28, t0 + .35); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur + 1);
        osc('triangle', f, t0, t0 + dur + 1.05, lp); const g2 = ac.createGain(); g2.gain.value = .35; g2.connect(lp); osc('sine', f * 2, t0, t0 + dur + 1.05, g2); const g3 = ac.createGain(); g3.gain.value = .08; g3.connect(lp); osc('sine', f * 3, t0, t0 + .8, g3); },
      mel(f, t0, dur, vol) { const g = ac.createGain(); g.connect(bus); env(g, t0, .07, vol, .8, .45, t0 + dur);
        const o1 = osc('sine', f, t0, t0 + dur + .6, g); const g2 = ac.createGain(); g2.gain.value = .4; g2.connect(g); const o2 = osc('triangle', f, t0, t0 + dur + .6, g2, 4);
        if (dur > .35) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 5.2; lg.gain.setValueAtTime(0, t0); lg.gain.linearRampToValueAtTime(f * .005, t0 + .45); l.connect(lg); lg.connect(o1.frequency); lg.connect(o2.frequency); l.start(t0); l.stop(t0 + dur + .6); } },
      harm(f, t0, dur, vol) { const g = ac.createGain(); g.connect(bus); env(g, t0, .1, vol, .8, .5, t0 + dur); osc('triangle', f, t0, t0 + dur + .7, g); },
      sino(f, t0, vol) { const g = ac.createGain(); g.connect(bus); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .004); g.gain.exponentialRampToValueAtTime(.0001, t0 + 1.7); osc('sine', f, t0, t0 + 1.75, g);
        const g2 = ac.createGain(); g2.connect(bus); g2.gain.setValueAtTime(0, t0); g2.gain.linearRampToValueAtTime(vol * .3, t0 + .003); g2.gain.exponentialRampToValueAtTime(.0001, t0 + .6); osc('sine', f * 2.76, t0, t0 + .65, g2); },
      baixo(f, t0, dur, vol) { const g = ac.createGain(); g.connect(bus); env(g, t0, .04, vol, .7, .4, t0 + dur); const lp = filtro('lowpass', 420, g); osc('sine', f, t0, t0 + dur + .5, lp); const g2 = ac.createGain(); g2.gain.value = .5; g2.connect(lp); osc('triangle', f, t0, t0 + dur + .5, g2); },
      pad(f, t0, dur, vol) { const g = ac.createGain(); g.connect(bus); env(g, t0, dur * .35, vol, 1, 1.2, t0 + dur); const lp = filtro('lowpass', 1200, g); osc('sawtooth', f, t0, t0 + dur + 1.4, lp, -7); osc('sawtooth', f, t0, t0 + dur + 1.4, lp, 7); },
      bumbo(t0, vol) { const g = ac.createGain(); g.connect(mestre); g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + .32); const o = osc('sine', 110, t0, t0 + .34, g); o.frequency.exponentialRampToValueAtTime(45, t0 + .18); },
      ruido(t0, dur, vol, tipo, f, subindo) { const s = ac.createBufferSource(); s.buffer = ruidoBuf; const g = ac.createGain(); g.connect(bus); const fl = filtro(tipo, f, g); s.connect(fl);
        if (subindo) { g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + dur); g.gain.linearRampToValueAtTime(0, t0 + dur + .05); } else { g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur); }
        s.start(t0, Math.random()); s.stop(t0 + dur + .1); },
      caixa(t0, vol) { voz.ruido(t0, .2, vol, 'bandpass', 1800); const g = ac.createGain(); g.connect(bus); g.gain.setValueAtTime(vol * 1.4, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + .1); osc('sine', 190, t0, t0 + .12, g); }
    };
    function agendar() {
      if (!ac || !ativo) return;
      while (prox < ac.currentTime + .3) {
        const sec = SECOES[idx], nb = sec.bars.length, b = Math.floor(passo / 8), i = passo % 8, t0 = prox, tom = sec.tom || 0;
        const [acorde, baixo, mel] = sec.bars[b];
        let base = acorde.map((n) => NT(n, tom)); while (base[0] < 140) base = base.map((f) => f * 2); while (base[0] > 300) base = base.map((f) => f / 2);
        const ext = base.concat(base.map((f) => f * 2)), passoDur = DT * (sec.ralenta ? 1 + (passo / (nb * 8)) * .7 : 1);
        if (i === 0) {
          if (sec.baixo) voz.baixo(NT(baixo, tom), t0, passoDur * 8, sec.baixo);
          if (sec.pad) for (const f of base) voz.pad(f, t0, passoDur * 8, sec.pad);
          if (sec.prato && b === 0) voz.ruido(t0, 2.2, sec.prato, 'highpass', 6000);
          if (sec.subida && b === nb - 1) voz.ruido(t0, passoDur * 8, .045, 'highpass', 5000, true);
        }
        if (sec.nome === 'fim' && b === nb - 1) { if (i === 0) for (const f of ext.slice(0, 5)) voz.piano(f, t0, passoDur * 8, sec.piano * .9); } // acorde final
        else if (sec.piano) voz.piano(ext[PADRAO[i]], t0, passoDur * 2.2, sec.piano * (i === 0 ? 1.25 : 1));
        const n = mel[i];
        if (n && sec.mel) { let d = 1; while (i + d < 8 && !mel[i + d]) d++; const f = NT(n, tom); voz.mel(f, t0, passoDur * d * .96, sec.mel); if (sec.harm) voz.harm(f / 2, t0, passoDur * d * .96, sec.harm); if (sec.sino) voz.sino(f * 2, t0, sec.sino); }
        if (sec.bumbo && (i === 0 || i === 5)) voz.bumbo(t0, sec.bumbo * (i === 0 ? 1 : .7));
        if (sec.caixa && i === 4) voz.caixa(t0, sec.caixa);
        prox += passoDur; passo++;
        if (passo >= nb * 8) { passo = 0; idx++; if (idx >= SECOES.length) { if (terminar) { parar(3); return; } idx = 1; } }
      }
    }
    function volume() { return mudo ? 0 : .62 * (window.DarocaAudio?.music?.() ?? 1); }
    function tocar() {
      if (ativo || !preparar()) return;
      try { if (ac.state === 'suspended') ac.resume(); } catch (e) {}
      grafo(); ativo = true; terminar = false; idx = 0; passo = 0; prox = ac.currentTime + .12;
      mestre.gain.cancelScheduledValues(ac.currentTime); mestre.gain.setValueAtTime(0, ac.currentTime); mestre.gain.linearRampToValueAtTime(volume(), ac.currentTime + .8);
      clearInterval(timer); timer = setInterval(agendar, 50); agendar();
    }
    function parar(fade = 1.2) {
      if (!ac || !mestre) return; ativo = false; clearInterval(timer);
      const m = mestre; mestre = null;
      try { const g = m.gain; g.cancelScheduledValues(ac.currentTime); g.setValueAtTime(g.value, ac.currentTime); g.linearRampToValueAtTime(0, ac.currentTime + fade); } catch (e) {}
      setTimeout(() => { for (const n of [m, ...(m.__fim || [])]) try { n.disconnect(); } catch (e) {} }, fade * 1000 + 300);
    }
    function setMudo(v) { mudo = !!v; if (ac && mestre && ativo) { const g = mestre.gain; g.cancelScheduledValues(ac.currentTime); g.setValueAtTime(g.value, ac.currentTime); g.linearRampToValueAtTime(volume(), ac.currentTime + .4); } }
    function destravar() { try { if (ac && ac.state === 'suspended') ac.resume(); } catch (e) {} }
    return { tocar, parar, setMudo, mudo: () => mudo, ativo: () => ativo, terminarNoFim: () => { terminar = true; }, destravar, rodando: () => !!ac && ac.state === 'running', duracao, secao: () => SECOES[idx]?.nome };
  })();

  /* =====================================================================
     O DESENHO DOS CRÉDITOS
     ===================================================================== */
  const ELENCO = ['daroca', 'reeis', 'menezes', 'aica', 'freddy', 'dede', 'giselle', 'eloisa', 'kaua', 'marco', 'caleb', 'lucas', 'mota', 'davi', 'vitor', 'nicolas', 'nikolas', 'ollyan', 'igor', 'kaique', 'arthur', 'ravid', 'allef', 'jorge', 'miguel'];
  const NOMES = ['DA ROÇA', 'MENEZES', 'REEEIS', 'AICA', 'FREDDY', 'DEDÉ', 'ARTHUR', 'RAYSSA', 'ELOISA', 'GISELLE', 'ANA LAURA', 'RAVILE', 'RAVID', 'MARCO', 'NIKOLAS', 'NICOLAS', 'DAVI COSTA', 'VITOR',
    'CALEB', 'LUCAS', 'MOTA', 'ALLEF', 'KAIQUE', 'KAUA', 'IGOR', 'OLLYAN', 'AMANDA', 'JORGE', 'MIGUEL', 'ALMIRÃO', 'MIQUEIAS', 'HEYBER'];
  const fonte = (tam, pixel = true, bold = false) => `${bold ? 'bold ' : ''}${tam}px ${pixel ? 'Pixel, monospace' : 'Space, Arial, sans-serif'}`;
  function quebrar(c, texto, larg, font) {
    c.font = font; const out = []; let linha = '';
    for (const p of String(texto).split(/\s+/)) { const t = linha ? linha + ' ' + p : p; if (c.measureText(t).width > larg && linha) { out.push(linha); linha = p; } else linha = t; }
    if (linha) out.push(linha); return out;
  }
  function blocos(c, dados) {
    const B = [];
    B.push({ tipo: 'logo', h: 300 });
    B.push({ tipo: 'linha', titulo: 'CRIAÇÃO, IDEIAS E RESENHAS', nome: 'MENEZES', sub: 'O DONO DO JOGO', rosto: ['menezes'], h: 200 });
    B.push({ tipo: 'linha', titulo: 'ESTRELANDO', nome: 'DA ROÇA', sub: 'O HERÓI DE ITABUNA', rosto: ['daroca'], h: 200 });
    B.push({ tipo: 'secao', titulo: 'AS PIADAS DA TURMA', sub: 'E COMO CADA UMA NASCEU', h: 170 });
    dados.forEach((r, i) => {
      const linhas = quebrar(c, r.resumo || '', 400, fonte(15, false));
      B.push({ tipo: 'ref', n: i + 1, titulo: r.titulo, linhas, rosto: (r.rosto || ['daroca']).slice(0, 2), lado: i % 2 ? 1 : -1, h: 112 + linhas.length * 21 });
    });
    B.push({ tipo: 'secao', titulo: 'A TURMA DA RESENHA', sub: 'TODO MUNDO QUE VIROU PIADA (COM CARINHO)', h: 150 });
    B.push({ tipo: 'nomes', h: Math.ceil(NOMES.length / 3) * 30 + 40 });
    B.push({ tipo: 'linha', titulo: 'HISTÓRIAS CONTADAS POR', nome: 'MENEZES', sub: 'O REI DOS RATOS · O DONO DO JOGO', rosto: ['menezes'], h: 200 });
    B.push({ tipo: 'linha', titulo: 'MÚSICA DOS CRÉDITOS', nome: '"PRA SEMPRE A TURMA"', sub: 'COMPOSIÇÃO ORIGINAL FEITA PARA O JOGO', h: 180 });
    B.push({ tipo: 'linha', titulo: 'E VOCÊ, QUE JOGOU ATÉ AQUI', nome: 'OBRIGADO!', sub: 'OPESTY REEEIS!', rosto: ['daroca', 'reeis'], h: 260 });
    let y = 0; for (const b of B) { b.y = y; y += b.h; }
    return { B, total: y };
  }
  // fundo: anoitecer na roça (fica pronto uma vez; por cima, só o que mexe)
  function pintarFundo() {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
    const cores = ['#0b0a22', '#141032', '#1f1642', '#2e1c4e', '#46245a', '#6a3060', '#9a4a62', '#c86a5e'];
    for (let y = 0; y < 420; y += 4) { const k = y / 420, i = Math.min(cores.length - 1, Math.floor(Math.pow(k, 1.6) * cores.length)); c.fillStyle = cores[i]; c.fillRect(0, y, W, 4); }
    // morros de longe e de perto
    const morro = (base, amp, fr, cor, sem) => { c.fillStyle = cor; for (let x = 0; x < W; x += 4) { const y = base - Math.abs(Math.sin(x * fr + sem)) * amp - Math.sin(x * fr * 2.3 + sem * 2) * amp * .3; c.fillRect(x, Math.round(y / 4) * 4, 4, H); } };
    morro(380, 70, .006, '#2a1a40', 1); morro(410, 46, .011, '#1c1230', 4); morro(440, 26, .02, '#140c22', 7);
    // chão da roça
    c.fillStyle = '#100a18'; c.fillRect(0, 470, W, 70); c.fillStyle = '#1a1226'; for (let x = 0; x < W; x += 12) c.fillRect(x, 470, 6, 2);
    // cerca, casinha com janela acesa e árvore
    c.fillStyle = '#0c0814'; for (let x = 10; x < W; x += 46) c.fillRect(x, 440, 6, 32); c.fillRect(0, 448, W, 4); c.fillRect(0, 460, W, 4);
    c.fillStyle = '#0a0612'; c.fillRect(70, 396, 120, 76); for (let i = 0; i < 34; i += 2) c.fillRect(60 + i * 2, 396 - i, 140 - i * 4, 2);
    c.fillRect(820, 330, 14, 142); for (let i = 0; i < 9; i++) { const rx = 826 + Math.sin(i * 1.7) * 40, ry = 330 + Math.cos(i * 2.1) * 26; c.beginPath(); c.arc(rx, ry, 30 - i, 0, Math.PI * 2); c.fill(); }
    return cv;
  }
  const ESTRELAS = Array.from({ length: 110 }, (_, i) => ({ x: hash(i) * W, y: hash(i + 99) * 330, f: hash(i + 7) * 6, g: hash(i + 31) > .85 ? 4 : 2 }));
  const VAGA = Array.from({ length: 22 }, (_, i) => ({ x: hash(i + 300) * W, y: 380 + hash(i + 400) * 90, s: .5 + hash(i + 500) }));
  const CONF = Array.from({ length: 90 }, (_, i) => ({ x: hash(i + 600) * W, v: 40 + hash(i + 700) * 60, f: hash(i + 800) * 6, cor: ['#f2c14e', '#e85d75', '#9bc53d', '#5ac8ff', '#b56cf0', '#fff3b8'][i % 6] }));
  function ator(c, tipo, x, y, o = {}) { try { window.Art?.drawCharacter?.(c, tipo, x, y, { facing: 1, frame: 0, scale: 1, grounded: true, ...o }); } catch (e) {} }
  function texto(c, s, x, y, cor, font, sombra = '#0a0612') { c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle'; if (sombra) { c.fillStyle = sombra; c.fillText(s, x + 2, y + 2); } c.fillStyle = cor; c.fillText(s, x, y); }

  function desenhar(a, t) {
    const c = a.c;
    c.drawImage(a.fundo, 0, 0);
    // estrelas, lua, estrela cadente e janela acesa
    for (const s of ESTRELAS) { const k = .45 + .55 * Math.abs(Math.sin(t * .9 + s.f)); c.globalAlpha = k; c.fillStyle = '#fff6d8'; c.fillRect(Math.round(s.x), Math.round(s.y), s.g, s.g); }
    c.globalAlpha = .18; c.fillStyle = '#ffe9b0'; c.beginPath(); c.arc(800, 92, 58, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
    c.fillStyle = '#fff3c8'; c.beginPath(); c.arc(800, 92, 34, 0, Math.PI * 2); c.fill(); c.fillStyle = '#efdca0'; c.fillRect(788, 80, 8, 6); c.fillRect(806, 100, 10, 6); c.fillRect(796, 108, 6, 4);
    const ce = (t % 11) / 1.2; if (ce < 1) { const x = 200 + ce * 360, y = 60 + ce * 90; c.globalAlpha = 1 - ce; c.fillStyle = '#fff'; for (let i = 0; i < 10; i++) c.fillRect(x - i * 8, y - i * 2, 4 - i * .3, 2); c.globalAlpha = 1; }
    c.fillStyle = Math.sin(t * 3) > -.9 ? '#ffd76a' : '#e8b850'; c.fillRect(96, 420, 18, 16); c.fillRect(146, 420, 18, 16);
    // carro a gás estacionado
    try { c.save(); c.translate(330, 468); c.scale(.8, .8); window.Art?.drawVehicle?.(c, 0, 0, 0); c.restore(); } catch (e) { c.restore(); }
    // vaga-lumes
    for (const v of VAGA) { const x = (v.x + Math.sin(t * v.s + v.x) * 30) % W, y = v.y + Math.sin(t * 1.3 * v.s + v.y) * 12; c.globalAlpha = .35 + .65 * Math.abs(Math.sin(t * 2 * v.s + v.x)); c.fillStyle = '#e8ff7a'; c.fillRect(Math.round(x), Math.round(y), 3, 3); }
    c.globalAlpha = 1;
    // faixa escura no meio para a letra ler bem
    const gr = c.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, 'rgba(8,6,20,0)'); gr.addColorStop(.18, 'rgba(8,6,20,.42)'); gr.addColorStop(.82, 'rgba(8,6,20,.42)'); gr.addColorStop(1, 'rgba(8,6,20,0)');
    c.fillStyle = gr; c.fillRect(0, 0, W, 470);

    const kFim = a.fimEm ? ease((t - a.fimEm) / 1.4) : 0;
    if (kFim < 1) { c.globalAlpha = 1 - kFim; desenharRolagem(a, t); c.globalAlpha = 1; desfile(a, t, 1 - kFim); }
    if (kFim > 0) desenharFinal(a, t, kFim);
    // entrada no escuro e o nome da música no canto
    const kIn = clamp(1 - t / 1.6, 0, 1); if (kIn > 0) { c.fillStyle = `rgba(0,0,0,${kIn})`; c.fillRect(0, 0, W, H); }
    const kM = clamp(Math.min(t - 1.5, 9 - t), 0, 1); if (kM > 0) { c.globalAlpha = kM; c.fillStyle = 'rgba(10,6,20,.7)'; c.fillRect(16, 16, 250, 28); texto(c, '♪ PRA SEMPRE A TURMA', 141, 31, '#ffe9b0', fonte(11), null); c.globalAlpha = 1; }
    if (a.precisaToque && !Musica.rodando() && !Musica.mudo()) { c.globalAlpha = .7 + .3 * Math.sin(t * 4); texto(c, 'TOQUE NA TELA PARA OUVIR A MÚSICA', W / 2, H - 14, '#fff3b8', fonte(10)); c.globalAlpha = 1; }
  }
  function desenharRolagem(a, t) {
    const c = a.c, base = c.globalAlpha;
    for (const b of a.B) {
      const y = a.topo + b.y - a.rolou; if (y > H || y + b.h < 0) continue;
      const meio = y + b.h / 2, k = clamp((meio - 30) / 80, 0, 1) * clamp((470 - meio) / 80, 0, 1); if (k <= 0) continue;
      c.globalAlpha = base * k;
      if (b.tipo === 'logo') {
        texto(c, 'DA ROÇA', W / 2, y + 90, '#f2c14e', fonte(54, true, true), '#3b2412'); texto(c, 'ADVENTURE', W / 2, y + 146, '#ffe9b0', fonte(28, true, true), '#3b2412');
        texto(c, 'UM JOGO DE MENEZES', W / 2, y + 196, '#d7e7a0', fonte(14)); texto(c, 'FEITO PARA A TURMA DA RESENHA', W / 2, y + 222, '#bfa7d8', fonte(11));
      } else if (b.tipo === 'linha') {
        texto(c, b.titulo, W / 2, y + 30, '#bfa7d8', fonte(12)); texto(c, b.nome, W / 2, y + 66, '#f2c14e', fonte(b.nome.length > 14 ? 24 : 32, true, true), '#3b2412'); if (b.sub) texto(c, b.sub, W / 2, y + 104, '#d7e7a0', fonte(11));
        (b.rosto || []).forEach((q, i) => ator(c, q, W / 2 + (i ? 250 : -250), y + 150, { facing: i ? -1 : 1, frame: t + i, scale: 1.5, emotion: 'friend' }));
      } else if (b.tipo === 'secao') {
        c.fillStyle = '#f2c14e'; c.fillRect(W / 2 - 220, y + 40, 440, 3); c.fillRect(W / 2 - 220, y + 118, 440, 3);
        texto(c, b.titulo, W / 2, y + 70, '#ffe9b0', fonte(26, true, true), '#3b2412'); texto(c, b.sub, W / 2, y + 100, '#bfa7d8', fonte(11));
      } else if (b.tipo === 'ref') {
        const tx = b.lado < 0 ? 560 : 400, sx = b.lado < 0 ? 220 : 740;
        texto(c, '#' + b.n + ' · COMO NASCEU', tx, y + 24, '#bfa7d8', fonte(10));
        texto(c, b.titulo.toUpperCase(), tx, y + 54, '#f2c14e', fonte(b.titulo.length > 22 ? 17 : 22, true, true), '#3b2412');
        b.linhas.forEach((l, i) => texto(c, l, tx, y + 88 + i * 21, '#f6ecd0', fonte(15, false), 'rgba(10,6,18,.8)'));
        const pe = y + b.h - 14, pulo = Math.max(0, Math.sin(t * 3 + b.n)) * 4;
        b.rosto.forEach((q, i) => ator(c, q, sx + (i ? -b.lado * 70 : 0), pe - (i ? 0 : pulo), { facing: -b.lado, frame: t + i, scale: 1.45, emotion: 'friend' }));
        c.fillStyle = 'rgba(242,193,78,.35)'; c.fillRect(tx - 6, y + b.h - 6, 12, 4);
      } else if (b.tipo === 'nomes') {
        NOMES.forEach((n, i) => texto(c, n, W / 2 + ((i % 3) - 1) * 220, y + 26 + Math.floor(i / 3) * 30, i < 3 ? '#f2c14e' : '#f6ecd0', fonte(14)));
      }
    }
    c.globalAlpha = base;
  }
  // a turma passa andando lá embaixo
  function desfile(a, t, k) {
    const c = a.c; c.globalAlpha = k;
    ELENCO.forEach((q, i) => { const x = ((t * 28 + i * 74) % (ELENCO.length * 74)) - 60; if (x < -60 || x > W + 60) return; ator(c, q, x, 528, { facing: 1, frame: t * 1.2 + i, scale: .8, moving: true }); });
    c.globalAlpha = 1;
  }
  function desenharFinal(a, t, k) {
    const c = a.c, tf = t - a.fimEm;
    c.globalAlpha = k;
    for (const p of CONF) { const y = ((tf * p.v + p.f * 90) % 600) - 40, x = p.x + Math.sin(tf * 2 + p.f) * 16; c.fillStyle = p.cor; c.fillRect(Math.round(x), Math.round(y), 4, 6); }
    texto(c, 'DA ROÇA ADVENTURE', W / 2, 120, '#f2c14e', fonte(40, true, true), '#3b2412');
    texto(c, 'UM JOGO DE MENEZES · O DONO DO JOGO', W / 2, 168, '#ffe9b0', fonte(13));
    texto(c, 'PRA SEMPRE A TURMA DA RESENHA', W / 2, 204, '#d7e7a0', fonte(15));
    const fila = ['menezes', 'aica', 'freddy', 'dede', 'kaua', 'marco', 'daroca', 'reeis', 'jorge', 'caleb', 'lucas', 'mota', 'davi', 'nikolas'];
    fila.forEach((q, i) => { const x = 70 + i * (W - 140) / (fila.length - 1), pulo = Math.max(0, Math.sin(tf * 4 + i * .7)) * 14; ator(c, q, x, 520 - pulo, { facing: x < W / 2 ? 1 : -1, frame: tf + i, scale: q === 'daroca' || q === 'reeis' ? 1.35 : 1.1, emotion: 'friend' }); });
    const kg = clamp(tf - 1.2, 0, 1), pul = 1 + Math.sin(tf * 5) * .04; if (kg > 0) { c.save(); c.globalAlpha = k * kg; c.translate(W / 2, 290); c.scale(pul, pul); texto(c, 'OPESTY REEEIS!', 0, 0, '#ffffff', fonte(34, true, true), '#7a3fb0'); c.restore(); }
    c.globalAlpha = 1;
  }

  /* =====================================================================
     A TELA (por cima de tudo, como a das referências)
     ===================================================================== */
  const CSS = `
.cred-tela{position:fixed;inset:0;z-index:${Z};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;background:#05030c;
  padding:max(8px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left));
  touch-action:none;user-select:none;-webkit-user-select:none;animation:credEntra .6s ease both}
@keyframes credEntra{from{opacity:0}to{opacity:1}}
.cred-topo{display:flex;align-items:center;gap:10px;width:min(100%,calc((100dvh - 120px) * 16 / 9),1280px);color:#ffe9b0;font:10px Pixel,monospace;letter-spacing:1px}
.cred-topo span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cred-topo em{font-style:normal;color:#bfa7d8;font-size:9px;white-space:nowrap}
.cred-tela canvas{display:block;width:min(100%,calc((100dvh - 120px) * 16 / 9),1280px);aspect-ratio:16/9;height:auto;background:#000;image-rendering:pixelated;
  border:3px solid #2a1840;box-shadow:0 0 0 3px #f2c14e,0 10px 30px rgba(0,0,0,.6)}
.cred-ctl{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
.cred-ctl button{min-height:42px;min-width:120px;padding:6px 14px;border:3px solid #2a1840;font:10px Pixel,monospace;cursor:pointer;touch-action:manipulation;box-shadow:0 4px 0 #2a1840;background:#e7ddbc;color:#3b2412}
.cred-ctl button:active{transform:translateY(3px);box-shadow:0 1px 0 #2a1840}
.cred-ctl button[aria-pressed="true"]{background:#f2c14e}
.cred-ctl .cred-voltar{background:#9bc53d;color:#1d2a0c}
.cred-ctl button[hidden]{display:none}
@media (orientation:landscape) and (max-height:430px){
  .cred-tela{flex-direction:row;flex-wrap:wrap;gap:6px 10px;align-content:center}
  .cred-topo{width:100%;justify-content:center;font-size:9px}.cred-topo span{flex:none}
  .cred-tela canvas{width:min(calc(100vw - 190px),calc((100dvh - 44px) * 16 / 9))}
  .cred-ctl{flex-direction:column}.cred-ctl button{min-width:150px}
}
@media (prefers-reduced-motion:reduce){.cred-tela{animation:none}}`;
  let cssPronto = false;
  function anfitriao() { return document.fullscreenElement || document.webkitFullscreenElement || document.body; }

  addEventListener('keydown', (e) => {
    if (!aberto) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (e.repeat && e.key !== 'Enter' && e.key !== 'ArrowRight' && e.key !== 'ArrowDown') return;
    Musica.destravar();
    const k = e.key;
    if (k === 'Escape' || k === 'Backspace') fechar();
    else if (k === 'Enter' || k === ' ' || k === 'ArrowRight' || k === 'ArrowDown' || k === 'e' || k === 'E') { if (aberto.fimEm) fechar(); else aberto.teclaRapida = true; }
    else if (k === 'm' || k === 'M') alternarSom();
    else if ((k === 'r' || k === 'R') && aberto.fimEm) recomecar();
  }, true);
  addEventListener('keyup', (e) => { if (aberto && (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'e' || e.key === 'E')) aberto.teclaRapida = false; }, true);

  function abrir(o = {}) {
    if (aberto) return false;
    const Rf = window.Referencias;
    if (!Rf?.pronta?.()) { addEventListener('referencias-prontas', () => abrir(o), { once: true }); return true; }
    if (Rf.aberta?.()) Rf.fechar();
    const dados = Rf.dados?.() || [];
    if (!cssPronto) { const st = document.createElement('style'); st.id = 'creditos-turma-css'; st.textContent = CSS; document.head.append(st); cssPronto = true; }
    const tela = document.createElement('div'); tela.className = 'cred-tela'; tela.setAttribute('role', 'dialog'); tela.setAttribute('aria-label', 'Créditos da turma');
    tela.innerHTML = `<div class="cred-topo"><span>♪ CRÉDITOS · AS PIADAS DA TURMA</span><em>Segure para acelerar · Esc sai</em></div>
<canvas width="${W}" height="${H}" aria-label="Créditos: cada piada da turma e de onde ela veio"></canvas>
<div class="cred-ctl"><button type="button" class="cred-rapido" aria-pressed="false">⏩ ACELERAR</button><button type="button" class="cred-voltar" hidden>VOLTAR AO JOGO →</button><button type="button" class="cred-de-novo" hidden>↺ VER DE NOVO</button><button type="button" class="cred-som" aria-pressed="true">♪ MÚSICA: LIGADA</button><button type="button" class="cred-sair">✕ PULAR</button></div>`;
    for (const ev of ['pointerdown', 'pointerup', 'pointermove', 'mousedown', 'mouseup', 'touchstart', 'touchmove', 'touchend', 'click', 'wheel', 'contextmenu']) tela.addEventListener(ev, (e) => { e.stopPropagation(); if (ev === 'contextmenu' || ev === 'touchmove') e.preventDefault(); if (ev === 'pointerdown' || ev === 'touchend') Musica.destravar(); }, { passive: false });
    const cv = tela.querySelector('canvas'), c = cv.getContext('2d');
    const botao = (sel, fn) => { const el = tela.querySelector(sel); el.addEventListener('touchend', (e) => { if (!e.cancelable) return; e.preventDefault(); fn(); }, { passive: false }); el.addEventListener('click', (e) => { e.preventDefault(); fn(); }); return el; };
    const { B, total } = blocos(c, dados);
    const somJogo = window.Game?.soundOn ? window.Game.soundOn() : true;
    aberto = { tela, cv, c, B, total, fundo: pintarFundo(), t: 0, rolou: 0, topo: 120, ultimo: performance.now(), raf: 0, rapido: false, teclaRapida: false, segurando: false, fimEm: 0, depois: o.depois || null, foco: document.activeElement, origem: o.origem || '', musicaJogo: false, precisaToque: false };
    // a rolagem acaba junto com a música (uns 2 min e 40 s), sem ficar nem rápida nem lenta demais
    aberto.vel = clamp((total + 120 - 60) / (Musica.duracao() - 14), 34, 70);
    cv.addEventListener('pointerdown', () => { if (aberto) aberto.segurando = true; });
    for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) cv.addEventListener(ev, () => { if (aberto) aberto.segurando = false; });
    aberto.btRapido = botao('.cred-rapido', () => { aberto.rapido = !aberto.rapido; aberto.btRapido.setAttribute('aria-pressed', String(aberto.rapido)); });
    aberto.btSom = botao('.cred-som', alternarSom);
    aberto.btSair = botao('.cred-sair', fechar); aberto.btVoltar = botao('.cred-voltar', fechar); aberto.btDeNovo = botao('.cred-de-novo', recomecar);
    anfitriao().append(tela);
    try { window.Game?.releaseInputs?.(); } catch (e) {}
    try { window.CampanhaCutscenes?.musica?.parar?.(.6); } catch (e) {}
    // a música do lugar dá a vez; se houver uma música escolhida para "creditos-turma", ela toca no lugar da sintetizada
    try { if (window.GameMusic?.setContext) { window.GameMusic.setContext('creditos-turma'); aberto.musicaJogo = true; } } catch (e) {}
    Musica.setMudo(!somJogo); setSom(somJogo);
    setTimeout(() => { if (!aberto) return; if (window.GameMusic?.isPlaying?.()) return; Musica.tocar(); if (!Musica.rodando()) aberto.precisaToque = true; }, 700);
    const passo = (agora) => {
      const a = aberto; if (!a || a.tela !== tela) return;
      const dt = Math.min(.1, (agora - a.ultimo) / 1000); a.ultimo = agora; a.t += dt;
      if (!a.fimEm) {
        const fator = a.rapido || a.segurando || a.teclaRapida ? 5 : 1;
        if (a.t > 4) a.rolou += dt * a.vel * fator;
        if (a.topo + a.total - a.rolou < 60) mostrarFim();
      }
      desenhar(a, a.t);
      a.raf = requestAnimationFrame(passo);
    };
    aberto.raf = requestAnimationFrame(passo);
    aberto.btRapido.focus({ preventScroll: true });
    return true;
  }
  function setSom(ligado) { const a = aberto; if (!a) return; a.btSom.textContent = ligado ? '♪ MÚSICA: LIGADA' : '♪ MÚSICA: DESLIGADA'; a.btSom.setAttribute('aria-pressed', String(ligado)); }
  function alternarSom() { if (!aberto) return; const ligar = Musica.mudo(); Musica.setMudo(!ligar); setSom(ligar); if (ligar) { Musica.destravar(); if (!Musica.ativo() && !window.GameMusic?.isPlaying?.()) Musica.tocar(); } }
  function mostrarFim() {
    const a = aberto; if (!a || a.fimEm) return;
    a.fimEm = a.t; Musica.terminarNoFim();
    a.btRapido.hidden = true; a.btSair.hidden = true; a.btVoltar.hidden = false; a.btDeNovo.hidden = false;
    a.btVoltar.focus({ preventScroll: true });
  }
  function recomecar() {
    const a = aberto; if (!a) return;
    a.t = 0; a.rolou = 0; a.fimEm = 0; a.rapido = false; a.btRapido.setAttribute('aria-pressed', 'false');
    a.btRapido.hidden = false; a.btSair.hidden = false; a.btVoltar.hidden = true; a.btDeNovo.hidden = true;
    Musica.parar(.6); setTimeout(() => { if (aberto === a && !window.GameMusic?.isPlaying?.()) Musica.tocar(); }, 700);
  }
  function fechar() {
    const a = aberto; if (!a) return;
    cancelAnimationFrame(a.raf); a.tela.remove(); aberto = null;
    Musica.parar(1.4);
    try { if (a.musicaJogo) window.GameMusic.setContext(null); } catch (e) {}
    try { window.Game?.releaseInputs?.(); } catch (e) {}
    try { (a.foco && document.contains(a.foco) ? a.foco : document.getElementById('gameCanvas'))?.focus?.({ preventScroll: true }); } catch (e) {}
    if (a.depois) try { a.depois(); } catch (e) { console.warn(e); }
  }

  /* ---------- quando os créditos entram sozinhos ---------- */
  // Campanha 1: o roteiro "creditos" (créditos do capítulo) acabou de passar e o capítulo terminou.
  let viuCreditosC1 = -1e9;
  function ligarGancho() { try { window.Roteiro?.estender?.({ gancho: { quadro(s, sc) { if (sc?.id === 'creditos' && !s?.preview) viuCreditosC1 = performance.now(); } } }); } catch (e) {} }
  addEventListener('chapter-ended', (e) => { if (e.detail?.chapter !== 1 || performance.now() - viuCreditosC1 > 30000) return; viuCreditosC1 = -1e9; setTimeout(() => abrir({ origem: 'c1' }), 500); });
  // botão na tela de fim de jogo
  function botaoFim() {
    const op = document.querySelector('#chapterEndScreen .ending-options'); if (!op || op.querySelector('#endingCreditsBtn')) return;
    const b = document.createElement('button'); b.type = 'button'; b.id = 'endingCreditsBtn'; b.textContent = '♪ CRÉDITOS DA TURMA';
    b.addEventListener('click', (e) => { e.preventDefault(); abrir({ origem: 'fim' }); }); op.prepend(b);
  }
  function iniciar() {
    ligarGancho(); botaoFim();
    try { if (new URLSearchParams(location.search).get('creditos') === 'turma') { const tentar = (n) => { if (window.Referencias?.pronta?.() && window.Art?.drawCharacter) abrir({ origem: 'teste' }); else if (n < 80) setTimeout(() => tentar(n + 1), 100); }; setTimeout(() => tentar(0), 500); } } catch (e) {}
    document.addEventListener('fullscreenchange', () => { if (aberto) anfitriao().append(aberto.tela); });
  }
  if (document.readyState === 'complete') iniciar(); else addEventListener('load', iniciar, { once: true });

  window.CreditosTurma = Object.freeze({ abrir, fechar, aberto: () => !!aberto, musica: { tocar: () => Musica.tocar(), parar: () => Musica.parar(), secao: () => Musica.secao(), duracao: () => Musica.duracao() } });
})();
