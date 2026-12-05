/* Referências: o botão REFERÊNCIA nas falas e a cutscene que conta como cada piada da turma nasceu.

   Os dados ficam em dist/referencias.json. Cada referência tem:
   - "titulo": o nome da piada (aparece no botão e no alto da cutscene);
   - "quem": nomes de quem é dono da piada. Toda fala dessa pessoa mostra o botão;
   - "palavras": palavras que fazem o botão aparecer em qualquer fala (sem acento e sem diferença de maiúscula);
   - "roteiro": a cutscene, no mesmo formato dos arquivos de dist/roteiros (ver docs/ROTEIROS.md).

   Onde o botão aparece: na conversa da campanha 1 (caixa de fala), nas cutscenes da campanha 1, nas cutscenes e
   conversas com balão da campanha 2 e na conversa com os moradores. Ao tocar, a cutscene abre por cima de tudo;
   ao fechar, o jogo volta exatamente na mesma fala. Nada aqui muda save, vida, progresso, controles ou música.

   Para testar: abra o site com ?referencia=<id> (por exemplo ?referencia=reeis) ou chame Referencias.tocar('reeis'). */
(() => {
  'use strict';
  if (window.Referencias) return;
  const W = 960, H = 540, Z = 2147482000;
  const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
  const regex = (p) => { try { return new RegExp(p, 'i'); } catch (e) { console.warn('Referência: expressão inválida', p); return null; } };
  const VERSAO = 'ref1';
  let refs = [], porId = Object.create(null), carregado = false, aberta = null;

  /* ---------- teclado: quando a cutscene está aberta, as teclas são dela e não chegam ao jogo ---------- */
  // Este arquivo entra antes dos outros scripts para o ouvinte de captura rodar primeiro.
  addEventListener('keydown', (e) => {
    if (!aberta) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (e.repeat) return;
    const k = e.key;
    if (k === 'Escape' || k === 'Backspace') fechar();
    else if (k === 'Enter' || k === ' ' || k === 'e' || k === 'E' || k === 'ArrowRight' || k === 'j' || k === 'J') avancar();
    else if ((k === 'r' || k === 'R') && aberta.fim) recomecar();
  }, true);

  /* ---------- dados ---------- */
  function preparar(raw) {
    const id = String(raw?.id || '').trim();
    if (!/^[a-z0-9_]+$/.test(id) || !raw.roteiro || !Array.isArray(raw.roteiro.cenas)) { console.warn('Referência ignorada:', id || raw); return null; }
    return {
      id, rid: 'ref_' + id, titulo: String(raw.titulo || id), resumo: String(raw.resumo || ''), rosto: Array.isArray(raw.rosto) ? raw.rosto.map(String) : [],
      quem: (raw.quem || []).map(regex).filter(Boolean), palavras: (raw.palavras || []).map(regex).filter(Boolean),
      roteiro: { balao: true, ...raw.roteiro, id: 'ref_' + id, titulo: 'Referência · ' + String(raw.titulo || id) }
    };
  }
  async function carregar() {
    try {
      const r = await fetch('referencias.json?v=' + VERSAO, { cache: 'no-cache' });
      if (!r.ok) throw new Error('referencias.json não encontrado');
      const d = await r.json();
      refs = (Array.isArray(d) ? d : d.referencias || []).map(preparar).filter(Boolean);
      porId = Object.create(null); for (const ref of refs) porId[ref.id] = ref;
    } catch (e) { console.warn('Referências:', e.message); refs = []; }
    carregado = true;
    try { window.dispatchEvent(new CustomEvent('referencias-prontas', { detail: { ids: refs.map((r) => r.id) } })); } catch (e) {}
  }
  // O roteiro só entra no motor na primeira vez que é aberto (não aparece nas listas de cenas do jogo antes disso).
  function registrar(ref) {
    const R = window.Roteiro; if (!R?.register) return false;
    estender();
    if (R.has?.(ref.rid)) return true;
    return !!R.register(JSON.parse(JSON.stringify(ref.roteiro)), 'referencias.json#' + ref.id);
  }

  /* ---------- qual referência vale para a fala que está na tela ---------- */
  function para(nome, texto) {
    const n = norm(nome), t = norm(texto), achou = [];
    if (!t) return achou;
    // primeiro as piadas de quem está falando, depois as que aparecem na fala
    if (n) for (const ref of refs) if (ref.quem.some((r) => r.test(n))) achou.push(ref);
    for (const ref of refs) if (!achou.includes(ref) && ref.palavras.some((r) => r.test(t))) achou.push(ref);
    return achou.slice(0, 6);
  }
  const vis = (el) => !!el && !el.hidden && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden' && getComputedStyle(el).display !== 'none';
  const txt = (sel) => document.querySelector(sel)?.textContent || '';
  function falaAtual() {
    if (aberta || window.CreditosTurma?.aberto?.()) return null;
    if (document.querySelector('dialog[open]')) return null;
    // Campanha 2 (tela própria por cima do jogo)
    const c2 = window.Campanha2;
    if (c2?.aberto?.()) {
      if (window.CampanhaMoradores?.aberto?.()) return { nome: txt('.c2m-nome'), texto: txt('.c2m-txt'), el: document.querySelector('.c2m-box') };
      const f = c2.fala?.(); if (f && f.texto) return { nome: f.nome, texto: f.texto, el: null, topo: document.querySelector('.c2j canvas') };
      return null;
    }
    const view = window.Game?.getDialogueView?.(); if (view?.paused) return null;
    const dlg = document.getElementById('dialogBox');
    if (vis(dlg)) return { nome: txt('#dialogName'), texto: txt('#dialogText'), el: dlg };
    const cin = document.getElementById('cinematicOverlay');
    if (vis(cin)) {
      const p = document.getElementById('cinematicText'), roteiro = cin.classList.contains('is-roteiro');
      const texto = roteiro ? p?.getAttribute('aria-label') || p?.textContent : p?.textContent;
      const cap = cin.querySelector('.cinematic-caption');
      return { nome: txt('#cinematicName'), texto, el: !cin.classList.contains('roteiro-balao') && vis(cap) ? cap : null, topo: document.getElementById('gameCanvas') };
    }
    if (window.CampanhaMoradores?.aberto?.()) return { nome: txt('.c2m-nome'), texto: txt('.c2m-txt'), el: document.querySelector('.c2m-box') };
    return null;
  }

  /* ---------- botão ---------- */
  const CSS = `
.ref-btn{position:fixed;z-index:${Z};transform:translate(-50%,-62%);display:inline-flex;align-items:center;gap:7px;padding:5px 11px 5px 6px;
  border:3px solid #3b2412;border-radius:0;background:#f2c14e;color:#2a1a10;font:9px Pixel,monospace;letter-spacing:.5px;cursor:pointer;
  box-shadow:0 4px 0 #3b2412,inset 0 2px 0 #fff3b8,inset 0 -3px 0 #c98f22;touch-action:manipulation;user-select:none;-webkit-user-select:none;
  -webkit-tap-highlight-color:transparent;animation:refPulso 1.6s ease-in-out infinite;max-width:min(320px,calc(100vw - 24px))}
.ref-btn[hidden]{display:none}
.ref-btn:hover,.ref-btn:focus-visible{background:#ffd76a;outline:none}
.ref-btn:active{transform:translate(-50%,-55%);box-shadow:0 1px 0 #3b2412,inset 0 2px 0 #fff3b8}
.ref-btn .ref-ico{display:grid;place-items:center;width:20px;height:20px;background:#7a3fb0;color:#fff;border:2px solid #3b2412;font:bold 11px Pixel,monospace;flex:none}
.ref-btn b{font-weight:normal;white-space:nowrap}
.ref-btn small{font:8px Space,Arial,sans-serif;color:#5a3a1a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:150px}
@keyframes refPulso{0%,100%{filter:brightness(1)}50%{filter:brightness(1.12)}}
.ref-lista{position:fixed;z-index:${Z};transform:translateX(-50%);display:flex;flex-direction:column;gap:4px;padding:6px;background:#2a1a10;border:3px solid #f2c14e;
  box-shadow:0 6px 0 rgba(0,0,0,.35);max-width:min(320px,calc(100vw - 24px))}
.ref-lista[hidden]{display:none}
.ref-lista button{min-height:36px;padding:6px 10px;text-align:left;background:#f6ecd0;color:#2a1a10;border:2px solid #7a5a32;font:9px Pixel,monospace;cursor:pointer;touch-action:manipulation}
.ref-lista button:hover,.ref-lista button:focus-visible{background:#ffe08a;outline:none}
.ref-tela{position:fixed;inset:0;z-index:${Z + 1};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;
  background:radial-gradient(circle at 50% 40%,#2a1d14,#0b0805 75%);padding:max(8px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left));
  touch-action:none;user-select:none;-webkit-user-select:none;animation:refEntra .28s steps(6) both}
@keyframes refEntra{from{clip-path:inset(50% 0 50% 0)}to{clip-path:inset(0 0 0 0)}}
.ref-topo{display:flex;align-items:center;gap:10px;width:min(100%,calc((100dvh - 120px) * 16 / 9),1280px);color:#ffe9b0;font:10px Pixel,monospace;letter-spacing:1px}
.ref-topo .ref-ico{display:grid;place-items:center;width:22px;height:22px;background:#7a3fb0;color:#fff;border:2px solid #f2c14e;font:bold 12px Pixel,monospace;flex:none}
.ref-topo span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ref-topo em{font-style:normal;color:#bfa77a;font-size:9px;white-space:nowrap}
.ref-tela canvas{display:block;width:min(100%,calc((100dvh - 120px) * 16 / 9),1280px);aspect-ratio:16/9;height:auto;background:#000;image-rendering:pixelated;
  border:3px solid #3b2412;box-shadow:0 0 0 3px #f2c14e,0 10px 30px rgba(0,0,0,.6);cursor:pointer}
.ref-ctl{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
.ref-ctl button{min-height:42px;min-width:120px;padding:6px 16px;border:3px solid #3b2412;font:10px Pixel,monospace;cursor:pointer;touch-action:manipulation;
  box-shadow:0 4px 0 #3b2412}
.ref-ctl button:active{transform:translateY(3px);box-shadow:0 1px 0 #3b2412}
.ref-ctl .ref-seguir{background:#9bc53d;color:#1d2a0c}
.ref-ctl .ref-sair{background:#e7ddbc;color:#5a4128}
.ref-ctl button[hidden]{display:none}
@media (orientation:landscape) and (max-height:430px){
  .ref-tela{flex-direction:row;flex-wrap:wrap;gap:6px 10px;align-content:center}
  .ref-topo{width:100%;justify-content:center;font-size:9px}.ref-topo span{flex:none}
  .ref-tela canvas{width:min(calc(100vw - 190px),calc((100dvh - 44px) * 16 / 9))}
  .ref-ctl{flex-direction:column}.ref-ctl button{min-width:150px}
}
@media (prefers-reduced-motion:reduce){.ref-btn{animation:none}.ref-tela{animation:none}}`;
  let btn = null, lista = null, atual = [], ultimaChave = '';
  function montar() {
    if (btn) return;
    const st = document.createElement('style'); st.id = 'referencias-css'; st.textContent = CSS; document.head.append(st);
    btn = document.createElement('button'); btn.type = 'button'; btn.className = 'ref-btn'; btn.hidden = true;
    btn.innerHTML = '<span class="ref-ico" aria-hidden="true">?</span><b>REFERÊNCIA</b><small></small>';
    lista = document.createElement('div'); lista.className = 'ref-lista'; lista.hidden = true; lista.setAttribute('role', 'menu');
    // O toque no botão não pode chegar ao jogo (senão avança a fala de baixo).
    for (const el of [btn, lista]) for (const ev of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click']) el.addEventListener(ev, (e) => e.stopPropagation());
    btn.addEventListener('click', (e) => { e.preventDefault(); if (atual.length === 1) tocar(atual[0].id); else abrirLista(); });
    lista.addEventListener('click', (e) => { const b = e.target.closest('button[data-ref]'); if (!b) return; e.preventDefault(); lista.hidden = true; tocar(b.dataset.ref); });
  }
  function anfitriao() { return document.fullscreenElement || document.webkitFullscreenElement || document.body; }
  function encaixar(el) { const h = anfitriao(); if (el.parentNode !== h) h.append(el); }
  function abrirLista() {
    lista.innerHTML = atual.map((r) => `<button type="button" role="menuitem" data-ref="${r.id}">${r.titulo}</button>`).join('');
    encaixar(lista); const b = btn.getBoundingClientRect();
    lista.style.left = Math.round(b.left + b.width / 2) + 'px'; lista.hidden = false;
    const l = lista.getBoundingClientRect(), cabe = b.bottom + 6 + l.height < innerHeight;
    lista.style.top = Math.round(cabe ? b.bottom + 6 : Math.max(6, b.top - 6 - l.height)) + 'px';
    const meio = Math.max(l.width / 2 + 6, Math.min(innerWidth - l.width / 2 - 6, b.left + b.width / 2)); lista.style.left = Math.round(meio) + 'px';
    lista.querySelector('button')?.focus({ preventScroll: true });
  }
  function esconder() { if (btn) btn.hidden = true; if (lista) lista.hidden = true; atual = []; ultimaChave = ''; }
  function vigiar() {
    if (!carregado || !refs.length) return;
    const f = falaAtual(), achou = f ? para(f.nome, f.texto) : [];
    if (!achou.length) { if (btn && !btn.hidden) esconder(); return; }
    montar(); encaixar(btn);
    const chave = achou.map((r) => r.id).join(',');
    if (chave !== ultimaChave) {
      ultimaChave = chave; atual = achou; lista.hidden = true;
      btn.querySelector('b').textContent = achou.length > 1 ? 'REFERÊNCIAS · ' + achou.length : 'REFERÊNCIA';
      btn.querySelector('small').textContent = achou.length > 1 ? achou.map((r) => r.titulo).join(' · ') : achou[0].titulo;
      btn.setAttribute('aria-label', 'Ver a referência: ' + achou.map((r) => r.titulo).join(', '));
    }
    // no meio da borda de cima da caixa de fala (ou no alto da tela, quando a fala é um balão desenhado no jogo)
    let x = innerWidth / 2, y = 60;
    if (f.el) { const r = f.el.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top; }
    else if (f.topo) { const r = f.topo.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + Math.max(34, r.height * .09) + 18; }
    btn.hidden = false;
    const bw = btn.offsetWidth || 160, bh = btn.offsetHeight || 30;
    x = Math.max(bw / 2 + 8, Math.min(innerWidth - bw / 2 - 8, x)); y = Math.max(bh * .62 + 6, Math.min(innerHeight - bh * .38 - 6, y));
    btn.style.left = Math.round(x) + 'px'; btn.style.top = Math.round(y) + 'px';
  }

  /* ---------- a cutscene da referência ---------- */
  function tocar(id) {
    const ref = porId[id]; if (!ref || aberta) return false;
    montar(); // o estilo da tela vem junto com o botão; o link ?referencia= abre antes de qualquer botão aparecer
    if (!registrar(ref)) { console.warn('Referência sem cutscene:', id, window.Roteiro?.errors?.()); return false; }
    const R = window.Roteiro;
    esconder();
    const tela = document.createElement('div'); tela.className = 'ref-tela'; tela.setAttribute('role', 'dialog'); tela.setAttribute('aria-label', 'Referência: ' + ref.titulo);
    tela.innerHTML = `<div class="ref-topo"><span class="ref-ico" aria-hidden="true">?</span><span>REFERÊNCIA · ${ref.titulo}</span><em>Enter avança · Esc fecha</em></div>
<canvas width="${W}" height="${H}" aria-label="Cutscene: como nasceu ${ref.titulo}"></canvas>
<div class="ref-ctl"><button type="button" class="ref-seguir">CONTINUAR →</button><button type="button" class="ref-sair">✕ VOLTAR AO JOGO</button></div>`;
    for (const ev of ['pointerdown', 'pointerup', 'pointermove', 'mousedown', 'mouseup', 'touchstart', 'touchmove', 'touchend', 'click', 'wheel', 'contextmenu']) tela.addEventListener(ev, (e) => { e.stopPropagation(); if (ev === 'contextmenu' || ev === 'touchmove') e.preventDefault(); }, { passive: false });
    const cv = tela.querySelector('canvas'), c = cv.getContext('2d'), seguir = tela.querySelector('.ref-seguir'), sair = tela.querySelector('.ref-sair');
    const toque = (el, fn) => { el.addEventListener('touchend', (e) => { if (!e.cancelable) return; e.preventDefault(); fn(); }, { passive: false }); el.addEventListener('click', (e) => { e.preventDefault(); fn(); }); };
    toque(cv, avancar); toque(seguir, avancar); toque(sair, fechar);
    encaixar(tela);
    const somAntes = window.__somCutscene; window.__somCutscene = window.Game?.soundOn ? window.Game.soundOn() : somAntes;
    const s = R.create(ref.rid, {}); s.preview = true;
    aberta = { ref, tela, cv, c, s, seguir, sair, fim: false, ultimo: performance.now(), raf: 0, somAntes, foco: document.activeElement };
    try { window.Game?.releaseInputs?.(); } catch (e) {}
    const passo = (agora) => {
      const a = aberta; if (!a || a.tela !== tela) return;
      const dt = Math.min(.1, (agora - a.ultimo) / 1000); a.ultimo = agora;
      if (!a.fim) { R.update(a.s, dt); if (a.s.done) mostrarFim(); else R.draw(c, a.s); }
      if (a.fim) desenharFim(agora / 1000);
      a.raf = requestAnimationFrame(passo);
    };
    aberta.raf = requestAnimationFrame(passo);
    seguir.focus({ preventScroll: true });
    return true;
  }
  function avancar() {
    const a = aberta; if (!a) return;
    if (a.fim) { fechar(); return; }
    window.Roteiro?.advance?.(a.s); if (a.s.done) mostrarFim();
  }
  function recomecar() {
    const a = aberta; if (!a) return;
    a.s = window.Roteiro.create(a.ref.rid, {}); a.s.preview = true; a.fim = false;
    a.seguir.textContent = 'CONTINUAR →'; a.sair.textContent = '✕ VOLTAR AO JOGO'; a.tela.querySelector('.ref-de-novo')?.remove();
  }
  function mostrarFim() {
    const a = aberta; if (!a || a.fim) return;
    a.fim = true; a.t0 = performance.now() / 1000;
    a.seguir.textContent = 'VOLTAR AO JOGO →'; a.sair.textContent = '↺ VER DE NOVO';
    a.sair.onclick = null; const novo = a.sair.cloneNode(true); a.sair.replaceWith(novo); a.sair = novo; novo.classList.add('ref-de-novo');
    novo.addEventListener('touchend', (e) => { if (!e.cancelable) return; e.preventDefault(); recomecar(); voltarSair(); }, { passive: false });
    novo.addEventListener('click', (e) => { e.preventDefault(); recomecar(); voltarSair(); });
  }
  function voltarSair() {
    const a = aberta; if (!a) return; const velho = a.sair, novo = velho.cloneNode(true); novo.classList.remove('ref-de-novo'); novo.textContent = '✕ VOLTAR AO JOGO';
    velho.replaceWith(novo); a.sair = novo;
    novo.addEventListener('touchend', (e) => { if (!e.cancelable) return; e.preventDefault(); fechar(); }, { passive: false });
    novo.addEventListener('click', (e) => { e.preventDefault(); fechar(); });
  }
  function desenharFim(t) {
    const a = aberta, c = a.c, k = Math.min(1, (t - a.t0) / .5);
    c.save(); c.fillStyle = `rgba(10,7,4,${.12 * k})`; c.fillRect(0, 0, W, H);
    const y = 230; c.globalAlpha = k; c.fillStyle = 'rgba(12,16,14,.82)'; c.fillRect(0, y - 70, W, 150); c.fillStyle = '#f2c14e'; c.fillRect(0, y - 70, W, 4); c.fillRect(0, y + 76, W, 4);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 26px Pixel, monospace'; c.fillStyle = '#2a1c10'; c.fillText(a.ref.titulo.toUpperCase(), W / 2 + 3, y - 18 + 3); c.fillStyle = '#ffe9b0'; c.fillText(a.ref.titulo.toUpperCase(), W / 2, y - 18);
    c.font = '13px Pixel, monospace'; c.fillStyle = '#d7e7a0'; c.fillText('AGORA VOCÊ SABE DE ONDE VEIO.', W / 2, y + 22);
    c.font = '11px Pixel, monospace'; c.fillStyle = '#bfa77a'; c.fillText('UMA PIADA DA TURMA · DA ROÇA ADVENTURE', W / 2, y + 50);
    c.restore();
  }
  function fechar() {
    const a = aberta; if (!a) return;
    cancelAnimationFrame(a.raf); a.tela.remove(); aberta = null;
    window.__somCutscene = a.somAntes;
    // a hora do dia volta para a do jogo (as cenas do jogo forçam a delas de novo no próximo quadro)
    try { window.DayTime?.force?.(null); } catch (e) {}
    try { window.Game?.releaseInputs?.(); } catch (e) {}
    try { (a.foco && document.contains(a.foco) ? a.foco : document.getElementById('gameCanvas'))?.focus?.({ preventScroll: true }); } catch (e) {}
    ultimaChave = ''; vigiar();
  }

  /* ---------- cenários e efeitos próprios das referências ---------- */
  let estendido = false;
  function estender() {
    if (estendido || !window.Roteiro?.estender) return; estendido = true;
    const P = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
    const T = (c, s, x, y, col, tam = 14, al = 'center') => { c.font = `bold ${tam}px Pixel, monospace`; c.textAlign = al; c.textBaseline = 'middle'; c.fillStyle = 'rgba(0,0,0,.35)'; c.fillText(s, x + 2, y + 2); c.fillStyle = col; c.fillText(s, x, y); };
    const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    const fundos = {
      // Sala de estar com sofá (o dia do teketeke)
      ref_sala_casa(c, { tt }) {
        P(c, 0, 0, W, 440, '#e9d8b4'); for (let y = 0; y < 440; y += 24) for (let x = (y / 24) % 2 * 12; x < W; x += 24) P(c, x, y + 10, 4, 4, '#dcc79e');
        P(c, 0, 300, W, 8, '#b98e5e'); P(c, 0, 308, W, 132, '#d9c39a'); for (let x = 0; x < W; x += 40) P(c, x, 308, 2, 132, '#c8b088');
        P(c, 0, 440, W, H - 440, '#b08a5e'); for (let y = 452; y < H; y += 18) P(c, 0, y, W, 2, '#9a7650'); for (let x = 0, k = 0; x < W; x += 66, k++) for (let y = 440; y < H; y += 18) P(c, x + (y / 18 % 2) * 33, y, 2, 16, '#9a7650');
        // janela com o dia lá fora
        P(c, 60, 70, 200, 170, '#8a5a36'); P(c, 70, 80, 180, 150, '#9fd3ee'); P(c, 70, 190, 180, 40, '#7cbf5a'); P(c, 156, 80, 8, 150, '#8a5a36'); P(c, 70, 150, 180, 6, '#8a5a36');
        for (let i = 0; i < 3; i++) { const x = 90 + ((tt * 8 + i * 70) % 170); P(c, x, 96 + i * 14, 26, 8, '#ffffff'); P(c, x + 6, 90 + i * 14, 14, 6, '#ffffff'); }
        P(c, 48, 60, 224, 14, '#c44a3a'); for (let x = 48; x < 272; x += 16) P(c, x, 74, 8, 120, x % 32 ? '#d85a48' : '#c44a3a');
        // quadros, estante e TV
        P(c, 330, 90, 70, 54, '#6a4228'); P(c, 336, 96, 58, 42, '#f2e2a8'); P(c, 348, 110, 18, 22, '#5a9a4a'); P(c, 370, 104, 16, 28, '#e8a33a');
        P(c, 420, 100, 46, 46, '#6a4228'); P(c, 426, 106, 34, 34, '#cfe6f2'); P(c, 436, 116, 14, 18, '#c0703a');
        P(c, 700, 170, 200, 130, '#7a4a2a'); P(c, 708, 178, 184, 114, '#6a3f22'); P(c, 718, 112, 164, 98, '#1a1c22'); P(c, 724, 118, 152, 86, ['#2a6a9a', '#3a8aba', '#2a6a9a'][Math.floor(tt * 2) % 3]);
        P(c, 740, 150, 40, 30, '#f2c14e'); P(c, 800, 140, 50, 44, '#e85d75'); P(c, 786, 210, 28, 8, '#2a2a30');
        P(c, 712, 232, 70, 6, '#a87a54'); P(c, 812, 232, 70, 6, '#a87a54'); P(c, 720, 222, 10, 10, '#d85a48'); P(c, 740, 218, 8, 14, '#5ab0e0'); P(c, 830, 220, 22, 12, '#f2e2a8');
        // vaso de planta
        P(c, 920, 360, 30, 40, '#b8643a'); for (let i = 0; i < 7; i++) P(c, 912 + i * 7, 300 + (i % 3) * 14, 10, 62 - (i % 3) * 14, i % 2 ? '#4a9a3a' : '#3a7a2e');
        // tapete
        P(c, 220, 420, 520, 20, '#b84a4a'); for (let x = 228; x < 732; x += 16) P(c, x, 426, 8, 8, '#e8c27a');
        // sofá grande (fica atrás dos personagens)
        P(c, 300, 300, 380, 30, '#4a6aa8'); P(c, 290, 330, 400, 70, '#3a5a98'); P(c, 290, 330, 400, 8, '#5a7ab8'); P(c, 270, 320, 40, 90, '#34508a'); P(c, 670, 320, 40, 90, '#34508a');
        P(c, 316, 340, 170, 46, '#4a6aa8'); P(c, 494, 340, 170, 46, '#4a6aa8'); P(c, 300, 400, 380, 10, '#2a3a6a'); P(c, 300, 410, 10, 30, '#3a2414'); P(c, 670, 410, 10, 30, '#3a2414');
        P(c, 330, 316, 46, 30, '#e8c27a'); P(c, 600, 316, 46, 30, '#d85a48');
      },
      // Loja de açaí de Itabuna (a promoção de quarta)
      ref_loja_acai(c, { tt }) {
        P(c, 0, 0, W, 440, '#5a2a6a'); for (let x = 0; x < W; x += 32) P(c, x, 0, 16, 440, '#62307a');
        P(c, 0, 0, W, 26, '#3a1848');
        // cardápio luminoso
        P(c, 120, 50, 720, 150, '#2a1030'); P(c, 128, 58, 704, 134, '#f6ecd0');
        T(c, 'AÇAÍ DA QUARTA', 480, 82, '#7a1fa0', 22); P(c, 160, 100, 640, 4, '#c43c8a');
        T(c, '300 ML ........ R$ 9', 300, 128, '#3a1848', 12); T(c, '500 ML ........ R$ 13', 300, 152, '#3a1848', 12); T(c, 'COPO CHEIO!', 300, 176, '#c43c3a', 12);
        const pisca = Math.sin(tt * 5) > 0; P(c, 560, 116, 240, 62, pisca ? '#ffd23a' : '#f2a43a'); T(c, 'PROMOÇÃO', 680, 134, '#7a1010', 16); T(c, 'TODA QUARTA', 680, 160, '#3a1848', 12);
        // balcão com as caixas de acompanhamento
        P(c, 80, 300, 800, 140, '#7a3f9a'); P(c, 80, 300, 800, 10, '#a86ac8'); P(c, 80, 310, 800, 6, '#5a2a7a');
        const cores = ['#f2e2a8', '#e85d75', '#ffd23a', '#7a4a2a', '#9bc53d', '#f6f6f0', '#c0703a', '#5ac8ff'];
        for (let i = 0; i < 8; i++) { P(c, 110 + i * 92, 272, 80, 30, '#d8d8e0'); P(c, 114 + i * 92, 276, 72, 22, cores[i]); for (let k = 0; k < 6; k++) P(c, 118 + i * 92 + hash(i * 9 + k) * 60, 280 + hash(k + i) * 12, 4, 4, 'rgba(255,255,255,.5)'); }
        // máquina de açaí e os copos
        P(c, 40, 200, 60, 100, '#c8c8d0'); P(c, 46, 206, 48, 40, '#5a2a6a'); P(c, 64, 246, 12, 20, '#8a8a96'); P(c, 60, 266 + (tt * 30 % 20), 20, 6, '#4a1a5a');
        for (let i = 0; i < 4; i++) { const x = 760 + i * 30; P(c, x, 240, 22, 32, '#f6f6f0'); P(c, x + 2, 236, 18, 10, '#4a1a5a'); P(c, x + 4, 232, 6, 6, '#e85d75'); }
        P(c, 0, 440, W, 100, '#3a1848');
      }
    };
    const efeitos = {
      // visor do celular gravando (a copa do mundo da escola)
      ref_rec(c, e, t, { win }) {
        const f = win(Number(e.dur) || 99); if (!f.on) return;
        c.save(); c.strokeStyle = '#ffffff'; c.lineWidth = 4; const m = 40, L = 46;
        for (const [x, y, sx, sy] of [[m, m + 10, 1, 1], [W - m, m + 10, -1, 1], [m, H - m - 6, 1, -1], [W - m, H - m - 6, -1, -1]]) { c.beginPath(); c.moveTo(x, y + sy * L); c.lineTo(x, y); c.lineTo(x + sx * L, y); c.stroke(); }
        if (Math.sin(t * 6) > -.2) { c.fillStyle = '#ff2a2a'; c.beginPath(); c.arc(m + 26, m + 36, 9, 0, Math.PI * 2); c.fill(); }
        c.font = 'bold 16px Pixel, monospace'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#ffffff'; c.fillText('REC', m + 42, m + 37);
        const seg = Math.floor(t + (Number(e.inicio) || 12)); c.textAlign = 'right'; c.fillText('00:' + String(Math.floor(seg / 60)).padStart(2, '0') + ':' + String(seg % 60).padStart(2, '0'), W - m - 14, m + 37);
        c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(W - m - 70, H - m - 34, 44, 18); c.fillStyle = '#9bc53d'; c.fillRect(W - m - 68, H - m - 32, 32, 14); c.fillRect(W - m - 26, H - m - 29, 4, 8);
        c.restore();
      },
      // busca no celular: "leão + onça" vira JAGLION
      ref_busca(c, e, t, { win, ease }) {
        const f = win(Number(e.dur) || 6); if (!f.on) return;
        const k = t - f.t0, pop = ease(Math.min(1, k / .4)), X = Number(e.x) || 700, Y = 70;
        c.save(); c.translate(X, Y + (1 - pop) * 300);
        P(c, -130, 0, 260, 400, '#14161c'); P(c, -122, 10, 244, 380, '#f6f6f0'); P(c, -122, 10, 244, 34, '#2c5a9e');
        c.font = 'bold 11px Pixel, monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText('PESQUISAR', 0, 27);
        P(c, -110, 56, 220, 34, '#e0e4ea'); const q = String(e.busca || 'leão + onça'), n = Math.min(q.length, Math.floor(k * 9));
        c.textAlign = 'left'; c.fillStyle = '#2a2a30'; c.font = '13px Space, Arial, sans-serif'; c.fillText(q.slice(0, n) + (Math.sin(k * 8) > 0 && n < q.length ? '|' : ''), -100, 73);
        if (k > q.length / 9 + .6) {
          const r = Math.min(1, (k - q.length / 9 - .6) / .4); c.globalAlpha = r;
          c.fillStyle = '#5a5a66'; c.font = '11px Space, Arial, sans-serif'; c.fillText('Resultado:', -100, 112);
          c.font = 'bold 26px Pixel, monospace'; c.textAlign = 'center'; c.fillStyle = '#c98f22'; c.fillText(String(e.resultado || 'JAGLION'), 0, 150);
          // o bicho: meio leão, meio onça
          const bx = -60, by = 190; P(c, bx, by + 40, 120, 60, '#e8b04a'); for (let i = 0; i < 9; i++) P(c, bx + 8 + hash(i) * 100, by + 46 + hash(i + 4) * 46, 8, 6, '#3a2414');
          P(c, bx + 84, by + 10, 56, 56, '#c0703a'); P(c, bx + 92, by + 18, 40, 40, '#e8b04a'); P(c, bx + 100, by + 30, 6, 6, '#1a1a1a'); P(c, bx + 118, by + 30, 6, 6, '#1a1a1a'); P(c, bx + 108, by + 42, 8, 6, '#3a2414');
          for (const lx of [bx + 8, bx + 32, bx + 80, bx + 104]) P(c, lx, by + 100, 12, 26, '#e8b04a'); P(c, bx - 20, by + 44, 24, 6, '#e8b04a');
          c.font = '10px Space, Arial, sans-serif'; c.fillStyle = '#5a5a66'; c.fillText('cruzamento de leão com onça', 0, 350);
        }
        c.restore();
      },
      // mesa de pingue-pongue na frente dos jogadores (x e y na tela; y é a altura do chão)
      ref_pingpong(c, e, t) {
        const X = Number(e.x) || 480, Y = Number(e.y) || 446, L = Number(e.largura) || 300, meio = L / 2;
        P(c, X - meio + 10, Y - 40, 10, 40, '#2a2a30'); P(c, X + meio - 20, Y - 40, 10, 40, '#2a2a30');
        P(c, X - meio, Y - 62, L, 22, '#1f6a4a'); P(c, X - meio, Y - 62, L, 4, '#3a9a6a'); P(c, X - meio, Y - 42, L, 4, '#164a34');
        P(c, X - meio, Y - 62, L, 2, '#f6f6f0'); P(c, X - 1, Y - 62, 2, 22, '#f6f6f0');
        P(c, X - 3, Y - 84, 6, 24, '#d8d8e0'); for (let k = 0; k < 4; k++) P(c, X - 2, Y - 82 + k * 5, 4, 2, '#8a8a96');
        if (e.bola !== false) { const k = (t * 1.3) % 2, ida = k < 1 ? k : 2 - k, bx = X - meio * .8 + ida * meio * 1.6, by = Y - 70 - Math.abs(Math.sin(ida * Math.PI * 2)) * 40; P(c, bx - 4, by - 4, 8, 8, '#ffffff'); P(c, bx - 2, by - 2, 4, 4, '#ffd27a'); }
      },
      // bolinhas de papel voando de um lado da sala para o outro
      ref_bolinhas(c, e, t, { win }) {
        const f = win(Number(e.dur) || 99); if (!f.on) return;
        const de = Number(e.de) || 160, ate = Number(e.ate) || 760, n = Number(e.quantas) || 7;
        for (let i = 0; i < n; i++) {
          const q = ((t - f.t0) * (.8 + hash(i) * .5) + hash(i + 7)) % 1, x = de + (ate - de) * q + (hash(i + 3) - .5) * 80, y = 360 - Math.sin(q * Math.PI) * (120 + hash(i + 5) * 90) - hash(i + 9) * 40;
          P(c, x - 5, y - 5, 10, 10, '#f6f6f0'); P(c, x - 3, y - 3, 3, 3, '#c8c8c0'); P(c, x + 1, y, 3, 3, '#d8d8d0');
        }
      },
      // foto antiga do Menezes pequeno, com orelhinhas e bigodes de rato rabiscados
      ref_foto_rato(c, e, t, { win, ease, ajuda }) {
        const f = win(Number(e.dur) || 6); if (!f.on) return;
        const k = t - f.t0, a = Math.min(1, k / .4, (f.t0 + f.d - t) / .4), X = 480, Y = 250 - (1 - ease(Math.min(1, k / .6))) * 60;
        c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(16,10,6,.55)'; c.fillRect(0, 0, W, H);
        c.translate(X, Y); c.rotate(-.04 + Math.sin(k * .8) * .01);
        P(c, -150, -170, 300, 340, '#f6f2e8'); P(c, -134, -154, 268, 250, '#9fc8e0'); P(c, -134, 30, 268, 66, '#7cbf5a');
        const ret = document.createElement('canvas'); ret.width = ret.height = 64; try { ajuda.portrait(ret.getContext('2d'), 'menezes', 64, 0, 'friend'); } catch (err) {}
        c.imageSmoothingEnabled = false; c.drawImage(ret, -88, -130, 176, 176);
        if (k > 1.2) { // os rabiscos da turma
          const r = Math.min(1, (k - 1.2) / .6); c.globalAlpha = a * r; c.strokeStyle = '#3a3a3a'; c.fillStyle = '#c8a0a0'; c.lineWidth = 3;
          for (const sx of [-1, 1]) { c.beginPath(); c.arc(sx * 66, -118, 30, 0, Math.PI * 2); c.fill(); c.stroke(); c.fillStyle = '#e8b8b8'; c.beginPath(); c.arc(sx * 66, -118, 16, 0, Math.PI * 2); c.fill(); c.fillStyle = '#c8a0a0'; }
          c.beginPath(); for (const sx of [-1, 1]) for (const dy of [-8, 0, 8]) { c.moveTo(sx * 22, -6 + dy / 2); c.lineTo(sx * 74, -14 + dy * 1.6); } c.stroke();
        }
        c.globalAlpha = a; c.font = 'bold 22px Pixel, monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#3a2a1a'; c.fillText(k > 1.6 ? String(e.legenda || 'RATEX') : '', 0, 132);
        c.restore();
      }
    };
    window.Roteiro.estender({ fundos, efeitos });
  }

  /* ---------- começo ---------- */
  function iniciar() {
    carregar().then(() => {
      setInterval(vigiar, 160);
      try { const id = new URLSearchParams(location.search).get('referencia'); if (id) { const tentar = (n) => { if (window.Roteiro?.ready?.()) tocar(id); else if (n < 60) setTimeout(() => tentar(n + 1), 100); }; setTimeout(() => tentar(0), 400); } } catch (e) {}
    });
    addEventListener('resize', () => { if (btn && !btn.hidden) vigiar(); });
    document.addEventListener('fullscreenchange', () => { if (aberta) encaixar(aberta.tela); if (btn && !btn.hidden) encaixar(btn); });
  }
  if (document.readyState === 'complete') iniciar(); else addEventListener('load', iniciar, { once: true });

  window.Referencias = Object.freeze({
    tocar, fechar, para: (nome, texto) => para(nome, texto).map((r) => r.id), lista: () => refs.map((r) => ({ id: r.id, titulo: r.titulo })),
    aberta: () => (aberta ? aberta.ref.id : null), pronta: () => carregado,
    dados: () => refs.map((r) => ({ id: r.id, titulo: r.titulo, resumo: r.resumo, rosto: r.rosto.slice() })), falaAtual: () => { const f = falaAtual(); return f && { nome: f.nome, texto: f.texto }; }
  });
})();
