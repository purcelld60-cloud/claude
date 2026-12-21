/* Da Roça Adventure — menu principal enxuto.
   Na tela inicial ficam só três botões: JOGAR, MULTIPLAYER e DIÁRIO E TURMA.
   - JOGAR: escolha de campanha em CARTÕES com capa (capas.js). Clica uma vez para selecionar (moldura e brilho),
     clica de novo (ou ENTRAR / Enter) para jogar. Os botões originais de cada campanha continuam sendo os que abrem o jogo.
     Ordem da história: Campanha 1 → Campanha 2 → (Origens) → Ilhéus.
     - campanha trancada: capa em mosaico, "???" no título e na descrição;
     - antes de liberar Ilhéus, aparecem só 3 cartões (o 3º é "???");
     - Ilhéus libera depois de zerar a Campanha 2 (ou se já existe save do Ilhéus: ninguém perde progresso);
     - o primeiro clique no Ilhéus derruba a capa do ORIGENS com cadeado, que quebra: o Origens aparece e tem que ser
       jogado antes do Ilhéus. Antes de jogar, o cartão do Origens não diz nada sobre a história.
     O botão "+" mostra o resto: Dupla online, Terreiro dos Chefes, Fliperama (e as Cutscenes no modo dev).
   - MULTIPLAYER: Arena online e Modo TV.
   Memória do menu: localStorage 'daroca-menu-v1' ({ origens, ultima, vistos }). ?menu=novo zera essa memória (para testar). */
(() => {
  'use strict';
  const tela = document.getElementById('startScreen'); if (!tela || window.MenuInicio) return;
  const menu = tela.querySelector('.start-menu'), listaVelha = tela.querySelector('.ranch-mode-entries'); if (!menu) return;
  const safe = (f, d = null) => { try { return f(); } catch (e) { return d; } };
  const LS = (k) => safe(() => JSON.parse(localStorage.getItem(k) || 'null'), null);
  const MEM_KEY = 'daroca-menu-v1';
  if (/[?&]menu=novo\b/.test(location.search)) safe(() => localStorage.removeItem(MEM_KEY));
  const mem = Object.assign({ origens: 0, ultima: 'c1', vistos: {} }, LS(MEM_KEY) || {});
  const salvarMem = () => safe(() => localStorage.setItem(MEM_KEY, JSON.stringify(mem)));

  const novo = (id, cls, html) => { const b = document.createElement('button'); b.type = 'button'; b.id = id; b.className = cls; b.innerHTML = html; return b; };
  const jogar = novo('menuJogarBtn', 'primary-btn title-start menu-jogar', '<span>▶</span> JOGAR');
  const multi = novo('menuMultiBtn', 'menu-coop-button menu-multi', '<b aria-hidden="true">👥</b> MULTIPLAYER');

  const painel = document.createElement('div'); painel.className = 'menu-escolha'; painel.hidden = true; painel.setAttribute('role', 'dialog');
  painel.innerHTML = `<div class="me-caixa"><h3 class="me-titulo"></h3>
    <div class="me-pagina" data-pg="jogar">
      <div class="me-cartoes" role="listbox" aria-label="Campanhas"></div>
      <div class="me-detalhe" aria-live="polite">
        <div class="me-det-txt"><small class="me-det-num"></small><b class="me-det-tit"></b><p class="me-det-desc"></p></div>
        <div class="me-det-bts">
          <div class="me-camp me-c1" data-c="c1"><div class="me-bts"></div></div>
          <div class="me-camp me-c2" data-c="c2"><div class="me-bts ranch-mode-entries"></div></div>
          <div class="me-camp me-or" data-c="or"><div class="me-bts ranch-mode-entries"></div></div>
          <div class="me-camp me-c3" data-c="c3"><div class="me-bts ranch-mode-entries"></div></div>
        </div>
      </div>
      <div class="me-guardado" hidden></div>
      <div class="me-rodape"><button type="button" class="me-mais" aria-expanded="false">＋ MAIS MODOS</button></div>
      <div class="me-extra ranch-mode-entries" hidden></div>
    </div>
    <div class="me-pagina" data-pg="multi"><div class="me-lista ranch-mode-entries"></div></div>
    <button type="button" class="me-voltar">◀ VOLTAR</button></div>`;
  tela.appendChild(painel);
  const $ = (s) => painel.querySelector(s), c1 = $('.me-c1 .me-bts'), c2 = $('.me-c2 .me-bts'), c3 = $('.me-c3 .me-bts'), cor = $('.me-or .me-bts'), guardado = $('.me-guardado'), extra = $('.me-extra'), multiLista = $('.me-lista');
  const cartoes = $('.me-cartoes');

  // para onde vai cada botão que os outros arquivos põem na tela inicial
  function destino(b) {
    if (b === jogar || b === multi || b.id === 'adventureInfoBtn') return menu;
    if (b.id === 'startBtn' || b.id === 'continueBtn') return c1;
    if (b.hasAttribute('data-open-campanha2')) return guardado;
    if (b.hasAttribute('data-open-ilheus')) return guardado;
    if (b.hasAttribute('data-open-origens')) return guardado; // o cartão do Origens abre o painel dele direto
    if (b.hasAttribute('data-open-arena') || b.hasAttribute('data-open-tv')) return multiLista;
    if (b.id === 'partyEntryBtn') return null; // a Festa (party) saiu do jogo
    return extra; // dupla online, terreiro dos chefes, fliperama, cutscenes (dev) e o que vier
  }
  let obs = null;
  function arrumar() {
    obs?.disconnect(); // enquanto arruma, não reage às próprias mudanças
    try {
      for (const b of [...menu.children, ...(listaVelha ? [...listaVelha.children] : [])]) { if (b.tagName !== 'BUTTON') continue; const d = destino(b); if (d === null) { b.remove(); continue; }
        // o mesmo modo não aparece duas vezes (alguns arquivos recolocam o botão se não acham no lugar antigo)
        const chave = [...b.attributes].find((a) => a.name.startsWith('data-open-'))?.name; if (chave && b.parentElement !== d && painel.querySelector(`[${chave}]`)) { b.remove(); continue; }
        if (d !== b.parentElement) d.appendChild(b); }
      // ordem da tela principal: JOGAR, MULTIPLAYER, DIÁRIO E TURMA
      const diario = document.getElementById('adventureInfoBtn'); if (menu.firstElementChild !== jogar) menu.prepend(jogar); if (jogar.nextElementSibling !== multi) jogar.after(multi); if (diario && multi.nextElementSibling !== diario) multi.after(diario);
      // continuar vem antes de nova aventura
      const cont = document.getElementById('continueBtn'), ini = document.getElementById('startBtn'); if (cont && ini && cont.parentElement === c1 && cont.nextElementSibling !== ini) c1.insertBefore(cont, ini);
      if (listaVelha && !listaVelha.hidden) listaVelha.hidden = true;
      $('.me-mais').hidden = !extra.children.length;
    } finally { if (obs) { obs.observe(menu, { childList: true }); if (listaVelha) obs.observe(listaVelha, { childList: true }); } }
  }

  /* ---------- quem está liberado ---------- */
  const param = (re) => re.test(location.search);
  function estado() {
    const dev = !!window.DAROCA_DEV, c1ok = !!safe(() => window.Campanha2?.liberada?.(), false);
    const c2zerou = !!LS('daroca-c2-save')?.flags?.zerou, ilhSave = !!LS('daroca-c3-ilheus'), orSave = LS('daroca-origens-v1'), orZerou = !!orSave?.flags?.zerou;
    const ilhParam = param(/[?&]ilheus\b/), orParam = param(/[?&]origens\b/);
    const c3ok = dev || c2zerou || ilhSave || ilhParam;
    const revelada = !!mem.origens || !!orSave || !!safe(() => window.Ilheus?.zerou?.(), false) || orParam;
    return {
      c1: { ok: true, jogavel: true },
      c2: { ok: c1ok, jogavel: c1ok, trava: 'Termine a Campanha 1 para liberar.' },
      or: { ok: revelada, visivel: revelada, jogavel: revelada, segredo: !orSave },
      c3: { ok: c3ok, jogavel: c3ok && revelada && (orZerou || ilhSave || dev || ilhParam), revelar: c3ok && !revelada,
        trava: c3ok ? 'Jogue o DA ROÇA ORIGENS primeiro. Essa história começa antes.' : 'Termine a Campanha 2 para liberar.' }
    };
  }
  const INFO = {
    c1: { num: 'CAMPANHA 1', tit: 'ITABUNA', nome: 'A MISSÃO DO BOLO DE SAPO', desc: 'Um bolo roubado, uma turma sem limites e uma aventura direto de Itabuna.' },
    c2: { num: 'CAMPANHA 2', tit: 'VITÓRIA DA CONQUISTA', nome: 'A BUSCA PELO JORGE', desc: 'Um ano depois, no frio de Conquista: 8 vilões no caminho e um reencontro com o Jorge que ninguém esperava.' },
    or: { num: 'CAMPANHA SECRETA', tit: 'DA ROÇA ORIGENS', nome: 'DA ROÇA ORIGENS', desc: 'Antes do Da Roça nascer, o pai dele era o maior inventor da Bahia. Essa é a história do Seu Edilson.' },
    c3: { num: 'CAPÍTULO 3', tit: 'ILHÉUS', nome: 'O MOTOR DO MEU PAI', desc: 'A casa revirada, o pai sumido, uma passagem pra Ilhéus e um bilhete: "NÃO CONFIA NO SORRISO".' }
  };
  const ORDEM = ['c1', 'c2', 'or', 'c3'];
  let E = null, sel = mem.ultima || 'c1', vidaRaf = 0;

  /* ---------- cartões ---------- */
  function montarCartoes() {
    E = estado(); const C = window.CapasCampanha;
    cartoes.textContent = '';
    for (const id of ORDEM) {
      const st = E[id]; if (id === 'or' && !st.visivel) continue;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'me-cartao'; b.dataset.id = id; b.setAttribute('role', 'option');
      b.classList.toggle('trancado', !st.ok);
      const nova = st.ok && id !== 'c1' && !mem.vistos[id];
      b.innerHTML = `<span class="me-capa"><canvas class="me-arte" width="360" height="450"></canvas><canvas class="me-vida" width="360" height="450"></canvas><i class="me-quina"></i></span>
        <span class="me-rotulo"><small>${st.ok ? INFO[id].num : '???'}</small><b>${st.ok ? INFO[id].tit : '???'}</b></span>${nova ? '<em class="me-novo">NOVO!</em>' : ''}${st.ok && !st.jogavel && !st.revelar ? '<em class="me-cadeado" aria-hidden="true">🔒</em>' : ''}`;
      b.setAttribute('aria-label', st.ok ? `${INFO[id].num}: ${INFO[id].tit}` : 'Campanha trancada');
      if (C) { const arte = b.querySelector('.me-arte').getContext('2d'); arte.imageSmoothingEnabled = false; arte.drawImage(st.ok ? C.capa(id) : C.trancada(id), 0, 0); }
      b.addEventListener('click', () => clicar(id));
      b.addEventListener('dblclick', (e) => { e.preventDefault(); if (sel === id) acao(id); });
      cartoes.appendChild(b);
    }
    if (!cartoes.querySelector(`[data-id="${sel}"]`)) sel = 'c1';
    selecionar(sel, false);
  }
  function selecionar(id, efeito = true) {
    sel = id; mem.ultima = id; const st = E[id];
    if (st.ok && !mem.vistos[id]) { mem.vistos[id] = 1; }
    salvarMem();
    for (const b of cartoes.children) { const on = b.dataset.id === id; b.classList.toggle('sel', on); b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1;
      if (on && efeito) { b.classList.remove('flash'); void b.offsetWidth; b.classList.add('flash'); b.querySelector('.me-novo')?.remove(); } }
    cartoes.querySelector(`[data-id="${id}"]`)?.scrollIntoView?.({ block: 'nearest', inline: 'center', behavior: efeito ? 'smooth' : 'auto' });
    // texto do detalhe: trancada = só interrogação; Origens antes de jogar = só o nome
    const I = INFO[id];
    $('.me-det-num').textContent = st.ok ? I.num : '???';
    $('.me-det-tit').textContent = st.ok ? I.nome : '???';
    $('.me-det-desc').textContent = !st.ok ? '???' : (id === 'or' && st.segredo) ? '???' : I.desc;
    // botões: os da campanha escolhida
    for (const box of painel.querySelectorAll('.me-det-bts .me-camp')) box.hidden = box.dataset.c !== id;
    const cx = painel.querySelector(`.me-det-bts .me-camp[data-c="${id}"]`);
    let aviso = cx.querySelector('.me-aviso'); if (!aviso) { aviso = document.createElement('small'); aviso.className = 'me-aviso'; cx.prepend(aviso); }
    aviso.textContent = !st.ok ? '🔒 ' + (st.trava || 'Termine a campanha anterior para liberar.') : st.revelar ? '' : !st.jogavel ? '🔒 ' + st.trava : '';
    aviso.hidden = !aviso.textContent;
    if (id !== 'c1') {
      const bts = cx.querySelector('.me-bts'); let ent = bts.querySelector('.me-entrar');
      if (!ent) { ent = document.createElement('button'); ent.type = 'button'; ent.className = 'me-entrar'; ent.addEventListener('click', () => acao(id)); bts.appendChild(ent); }
      ent.innerHTML = st.revelar ? '<b>▶ ENTRAR</b>' : '<b>▶ JOGAR</b>';
      ent.disabled = !(st.jogavel || st.revelar); ent.setAttribute('aria-disabled', String(ent.disabled));
    }
    animarVida();
  }
  function clicar(id) { if (revelando) return; if (sel !== id) { selecionar(id); return; } acao(id); }
  // o que o cartão faz quando já está selecionado
  function acao(id) {
    const st = E[id]; if (revelando) return;
    if (id === 'c3' && st.revelar) { revelarOrigens(); return; }
    if (!st.jogavel) { const b = cartoes.querySelector(`[data-id="${id}"]`); b?.classList.remove('nega'); void b?.offsetWidth; b?.classList.add('nega'); return; }
    if (id === 'c1') { (document.getElementById('continueBtn')?.hidden === false ? document.getElementById('continueBtn') : document.getElementById('startBtn'))?.focus(); return; }
    if (id === 'c2') { document.querySelector('[data-open-campanha2]')?.click(); return; }
    if (id === 'c3') { const b = document.querySelector('[data-open-ilheus]'); if (b) b.click(); else window.Ilheus?.painel?.(); return; }
    if (id === 'or') { if (window.Origens?.painel) window.Origens.painel(); else document.querySelector('[data-open-origens]')?.click(); }
  }
  // vida na capa selecionada (partículas e o brilho que varre)
  function animarVida() {
    cancelAnimationFrame(vidaRaf); const C = window.CapasCampanha; if (!C) return;
    for (const v of cartoes.querySelectorAll('.me-vida')) v.getContext('2d').clearRect(0, 0, 360, 450);
    const b = cartoes.querySelector(`[data-id="${sel}"]`); if (!b || b.classList.contains('trancado')) return;
    const vc = b.querySelector('.me-vida').getContext('2d'); let ult = 0;
    const passo = (ms) => { if (painel.hidden) return; vidaRaf = requestAnimationFrame(passo); if (ms - ult < 66) return; ult = ms; C.vida(vc, sel, ms / 1000); };
    vidaRaf = requestAnimationFrame(passo);
  }
  cartoes.addEventListener('keydown', (e) => {
    const ids = [...cartoes.children].map((b) => b.dataset.id), i = ids.indexOf(sel);
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const n = ids[(i + (e.key === 'ArrowRight' ? 1 : -1) + ids.length) % ids.length]; selecionar(n); cartoes.querySelector(`[data-id="${n}"]`)?.focus(); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); acao(sel); }
  });

  /* ---------- a capa do Origens caindo com cadeado (só uma vez) ---------- */
  let revelando = false;
  function som(tipo) {
    if (window.Game?.soundOn && !window.Game.soundOn()) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext; som.ac = som.ac || new AC(); const ac = som.ac; if (ac.state === 'suspended') ac.resume();
      const t = ac.currentTime, g = ac.createGain(); g.connect(ac.destination);
      const ruido = (dur, vol, freq) => { const n = ac.sampleRate * dur | 0, buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = ac.createBufferSource(); s.buffer = buf; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; s.connect(f); f.connect(g); g.gain.setValueAtTime(vol, t); s.start(t); };
      const nota = (f0, f1, dur, vol, onda = 'square', atraso = 0) => { const o = ac.createOscillator(), gg = ac.createGain(); o.type = onda; o.frequency.setValueAtTime(f0, t + atraso); o.frequency.exponentialRampToValueAtTime(f1, t + atraso + dur); gg.gain.setValueAtTime(vol, t + atraso); gg.gain.exponentialRampToValueAtTime(.001, t + atraso + dur); o.connect(gg); gg.connect(ac.destination); o.start(t + atraso); o.stop(t + atraso + dur + .02); };
      if (tipo === 'cai') { nota(160, 40, .45, .22, 'triangle'); ruido(.35, .25, 300); }
      if (tipo === 'trinca') { nota(1800, 900, .06, .05); ruido(.08, .12, 3000); }
      if (tipo === 'quebra') { ruido(.6, .35, 2400); nota(900, 120, .5, .08, 'sawtooth'); }
      if (tipo === 'libera') { [523, 659, 784, 1047, 1319].forEach((f, i) => nota(f, f, .28, .06, 'square', i * .09)); }
    } catch (e) {}
  }
  function revelarOrigens() {
    const C = window.CapasCampanha; revelando = true;
    const fim = () => { if (!revelando) return; revelando = false; cancelAnimationFrame(raf); ov.remove(); mem.origens = 1; salvarMem(); sel = 'or'; montarCartoes(); selecionar('or'); const b = cartoes.querySelector('[data-id="or"]'); b?.classList.add('chegou'); b?.focus({ preventScroll: true }); };
    if (!C) { fim(); return; }
    const ov = document.createElement('div'); ov.className = 'me-revela'; ov.innerHTML = '<canvas width="960" height="540"></canvas><small>toque para pular</small>';
    painel.appendChild(ov); const cv = ov.querySelector('canvas'), c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
    const P = window.IlheusPx, CX = 300, CY = 45, t0 = performance.now(); let raf = 0, tocou = {}, cacos = [], elos = [];
    const uma = (k, f) => { if (!tocou[k]) { tocou[k] = 1; f(); } };
    ov.addEventListener('click', () => { if (performance.now() - t0 > 700) fim(); });
    const MOS = [30, 24, 18, 12, 8, 5, 3, 2], mos = {};
    const quadro = (ms) => {
      raf = requestAnimationFrame(quadro); const t = ms - t0; c.clearRect(0, 0, 960, 540);
      // escurece em degraus
      c.fillStyle = `rgba(8,5,3,${Math.min(.86, Math.floor(t / 80) * .12)})`; c.fillRect(0, 0, 960, 540);
      // queda com quique
      let y = CY, tre = 0;
      if (t < 400) y = -520; else if (t < 1000) { const k = (t - 400) / 600; y = -520 + (CY + 520) * k * k; } else if (t < 1400) { const k = (t - 1000) / 400; y = CY - Math.abs(Math.sin(k * Math.PI * 2)) * 34 * (1 - k); }
      if (t > 1000 && t < 1350) { tre = (1 - (t - 1000) / 350) * 10; uma('cai', () => som('cai')); }
      if (t > 2300 && t < 2600) tre = (1 - (t - 2300) / 300) * 14;
      const sx = Math.round((Math.random() - .5) * tre), sy = Math.round((Math.random() - .5) * tre);
      c.save(); c.translate(sx, sy);
      // raios girando atrás depois de liberar
      if (t > 2400) { const a = (t - 2400) / 1000 * .5; c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 16; i++) { const a0 = a + i * Math.PI * 2 / 16; P.poli(c, [[480, 270], [480 + Math.cos(a0) * 700, 270 + Math.sin(a0) * 700], [480 + Math.cos(a0 + .12) * 700, 270 + Math.sin(a0 + .12) * 700]], 'rgba(255,214,140,.14)', 4); } c.restore(); }
      // a capa: mosaico até quebrar, depois os blocos vão diminuindo até a arte aparecer
      let arte;
      if (t < 2400) arte = C.mosaico('or', 30, .62);
      else { const i = Math.floor((t - 2400) / 110); if (i >= MOS.length) arte = C.capa('or'); else { const b = MOS[i]; arte = mos[b] = mos[b] || C.mosaico('or', b, .62 * (1 - i / MOS.length)); } }
      c.fillStyle = '#140a06'; c.fillRect(CX - 6, y - 6, 372, 462); c.fillStyle = '#e8c66a'; c.fillRect(CX - 3, y - 3, 366, 456);
      c.drawImage(arte, CX, y);
      // poeira do impacto
      if (t > 1000 && t < 1700) { const k = (t - 1000) / 700; for (let i = 0; i < 18; i++) { const d = i % 2 ? 1 : -1, x = 480 + d * (190 + k * 120 * (1 + (i % 5) / 4)), yy = CY + 450 - k * 40 * ((i % 3) + 1) + k * k * 30; P.disco(c, x, yy, 10 * (1 - k) + 2, `rgba(200,170,130,${(.6 * (1 - k)).toFixed(2)})`, 4); } }
      // correntes e cadeado
      if (t < 2300) {
        C.corrente(c, CX - 10, y + 30, CX + 370, y + 420, 2); C.corrente(c, CX + 370, y + 30, CX - 10, y + 420, 2, 1);
        let rach = 0; if (t > 1700) { rach = 1; uma('r1', () => som('trinca')); } if (t > 2000) { rach = 2; uma('r2', () => som('trinca')); }
        const bal = t > 1400 ? Math.round(Math.sin(t / 28) * Math.min(6, (t - 1400) / 90)) : 0;
        C.cadeado(c, 480 + bal, y + 245, 4, rach);
      } else uma('quebra', () => { som('quebra');
        for (let i = 0; i < 26; i++) { const a = Math.random() * Math.PI * 2, v = 160 + Math.random() * 380; cacos.push({ x: 480, y: CY + 245, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 260, s: 6 + (i % 4) * 4, cor: ['#e8a820', '#ffd860', '#a86a10', '#2a1a08'][i % 4] }); }
        for (let i = 0; i < 24; i++) { const k = i / 23, l = i % 2; elos.push({ x: l ? CX + 370 - 380 * k : CX - 10 + 380 * k, y: CY + 30 + 390 * k, vx: (Math.random() - .5) * 120, vy: -60 - Math.random() * 120, d: i % 2 }); }
        som.t = t; });
      if (t >= 2300) { const dt = (t - (som.t || 2300)) / 1000;
        for (const q of cacos) { const x = q.x + q.vx * dt, yy = q.y + q.vy * dt + 900 * dt * dt; if (yy < 600) { c.fillStyle = q.cor; c.fillRect(Math.round(x / 2) * 2, Math.round(yy / 2) * 2, q.s, q.s); c.fillStyle = '#2a1a08'; c.fillRect(Math.round(x / 2) * 2, Math.round(yy / 2) * 2 + q.s - 2, q.s, 2); } }
        for (const e of elos) { const x = e.x + e.vx * dt, yy = e.y + e.vy * dt + 1100 * dt * dt; if (yy < 600) { c.fillStyle = '#1a1410'; c.fillRect(x - 6, yy - 4, 12, 8); c.fillStyle = '#b8b0a4'; c.fillRect(x - 5, yy - 3, 10, 6); c.fillStyle = '#1a1410'; c.fillRect(x - 3, yy - 1, 6, 2); } }
        // anel de choque e clarão
        const k = Math.min(1, dt / .5); if (k < 1) P.anel(c, 480, CY + 245, 30 + k * 420, 10 * (1 - k) + 2, `rgba(255,240,200,${(1 - k).toFixed(2)})`, 6);
        if (dt < .3) { c.fillStyle = `rgba(255,250,230,${(.9 * (1 - dt / .3)).toFixed(2)})`; c.fillRect(-20, -20, 1000, 580); }
      }
      c.restore();
      // texto de campanha nova
      if (t > 3300) { uma('libera', () => som('libera')); const k = Math.min(1, (t - 3300) / 300), pisca = Math.floor(t / 300) % 2;
        const a = C.logo; c.save(); c.globalAlpha = k;
        a(c, 'NOVA CAMPANHA LIBERADA!', 480, 6, 2, 12, pisca ? ['#fff6c0', '#ffd25a', '#ff9a2a'] : ['#ffffff', '#fff0a0', '#ffc040']);
        a(c, 'JOGUE ANTES DO CAPÍTULO 3', 480, 506, 2, 8, ['#f6ead0', '#e8c66a']);
        c.restore(); }
      if (t > 5600) fim();
    };
    raf = requestAnimationFrame(quadro);
  }

  function travaC2() { if (!painel.hidden) montarCartoes(); } // compatibilidade: outros arquivos chamavam para atualizar as travas
  function abrir(pg) {
    arrumar(); painel.hidden = false; painel.dataset.pg = pg; painel.querySelector('.me-caixa').classList.toggle('me-larga', pg === 'jogar');
    $('.me-titulo').textContent = pg === 'multi' ? 'MULTIPLAYER' : 'ESCOLHA A CAMPANHA';
    for (const p of painel.querySelectorAll('.me-pagina')) p.hidden = p.dataset.pg !== pg;
    mais(false);
    if (pg === 'jogar') { const ir = () => { montarCartoes(); requestAnimationFrame(() => cartoes.querySelector('.sel')?.focus({ preventScroll: true })); };
      if (window.CapasCampanha) window.CapasCampanha.pronto().then(ir); else ir(); }
    else requestAnimationFrame(() => (painel.querySelector(`.me-pagina[data-pg="${pg}"] button:not([hidden]):not([disabled])`))?.focus());
  }
  function fechar() { if (revelando) return; painel.hidden = true; cancelAnimationFrame(vidaRaf); jogar.focus?.({ preventScroll: true }); }
  function mais(v) { extra.hidden = !v; const b = $('.me-mais'); b.setAttribute('aria-expanded', String(v)); b.textContent = v ? '－ MENOS MODOS' : '＋ MAIS MODOS'; }

  jogar.addEventListener('click', () => abrir('jogar'));
  multi.addEventListener('click', () => abrir('multi'));
  $('.me-voltar').addEventListener('click', fechar);
  $('.me-mais').addEventListener('click', () => mais(extra.hidden));
  painel.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fechar(); } });
  painel.addEventListener('click', (e) => { if (e.target === painel) fechar(); });
  // voltou para a tela inicial: menu fechado de novo
  new MutationObserver(() => { if (tela.hidden || getComputedStyle(tela).display === 'none') { painel.hidden = true; cancelAnimationFrame(vidaRaf); } }).observe(tela, { attributes: true, attributeFilter: ['hidden', 'style', 'class'] });
  // botões que outros arquivos acrescentam depois também vão para o lugar certo
  obs = new MutationObserver(() => arrumar());
  arrumar(); if (document.readyState === 'loading') addEventListener('DOMContentLoaded', arrumar); addEventListener('load', arrumar);

  window.MenuInicio = Object.freeze({ abrir, fechar, arrumar, travaC2, estado: () => estado(), origensRevelada: () => !!estado().or.visivel });
})();
