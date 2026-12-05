// Filmagem do trailer 2 (deitado 16:9 e em pé 9:16): quadro a quadro, relógio controlado, em 1920x1080.
// Além das cenas de ação, filma o botão REFERÊNCIA numa conversa, as cutscenes de origem das piadas e os créditos da turma.
// Uso: node captura-v2.js            (tudo)
//      node captura-v2.js refs       (só um grupo: acao, refs)
//      node captura-v2.js ref_rato,creditos_fim   (só essas cenas)
const { chromium } = require('playwright'); const fs = require('fs');
const GRUPOS = {
  acao: ['titulo', 'abertura', 'chegada_escola', 'chegada_favela', 'chegada_rayssa', 'roca', 'ref_botao', 'chefe_dede', 'chefe_kaique', 'chefe_arthur', 'chefe_freddy', 'chefe_menezes', 'chefe_giant', 'chefe_marco',
    'chefe_nicolas', 'chefe_nikolas', 'chefe_reeisBoss', 'ollyan', 'mapa_c1', 'fliperama', 'jorge_anime', 'c2_voo', 'vilao_creuza', 'vilao_tonhao', 'vilao_valdomiro', 'vilao_kaua', 'vilao_barao', 'vilao_breno',
    'vilao_gemeos', 'vilao_fred', 'c2_cidade', 'c2_luta_tonhao', 'c2_luta_kaua', 'c2_luta_barao', 'c2_luta_jorge', 'mapa_c2', 'c2_final'],
  refs: ['ref_reeis', 'ref_opesty', 'ref_pegou_ar', 'ref_sixseven', 'ref_peido', 'ref_carro_gas', 'ref_bivolt', 'ref_rato', 'ref_daroca', 'ref_acai', 'ref_teketeke', 'ref_jaglion', 'creditos_inicio', 'creditos_refs', 'creditos_fim']
};
const arg = process.argv[2]; const SO = !arg ? null : GRUPOS[arg] || arg.split(',');
const FPS = 30, DT = 1000 / FPS, Q = process.env.QUADROS || 'quadros-v2', FOCO = `${Q}/foco-${(arg || 'tudo').replace(/[^a-z0-9_]/gi, '').slice(0, 30)}.json`; // um por processo: dá para filmar os grupos em paralelo
const relogio = () => {
  const rn = performance.now.bind(performance), rd = Date.now, nRaf = window.requestAnimationFrame.bind(window), nCaf = window.cancelAnimationFrame.bind(window);
  let virt = false, vt = 0, base = 0, id = 1e7; const q = new Map();
  performance.now = () => (virt ? vt : rn()); Date.now = () => (virt ? base + vt : rd());
  window.requestAnimationFrame = (cb) => { if (!virt) return nRaf(cb); const i = ++id; q.set(i, cb); return i; };
  window.cancelAnimationFrame = (i) => { if (q.has(i)) q.delete(i); else nCaf(i); };
  window.__virt = () => { if (virt) return; vt = rn(); base = rd() - vt; virt = true; };
  window.__step = (ms) => { vt += ms; const l = [...q.values()]; q.clear(); for (const cb of l) { try { cb(vt); } catch (e) { console.error('raf', e && e.message); } } };
  const ft = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (s, ...r) { if (typeof s === 'string' && /Esc fecha/.test(s)) return; return ft.call(this, s, ...r); };
  try {
    localStorage.setItem('daroca-graphics-v1', 'high'); localStorage.setItem('daroca-difficulty-v1', 'easy'); localStorage.setItem('daroca-sandbox-v1', '1');
    if (!localStorage.getItem('da-roca-adventure-v1')) localStorage.setItem('da-roca-adventure-v1', JSON.stringify({ q: { lucas: true, jorgeSeen: true, nikolas: true, celebrationSeen: true }, scene: 0, x: 420 }));
  } catch (e) {}
};
// tela cheia e sem botões nas cutscenes das referências e nos créditos (o trailer põe as próprias legendas)
const LIMPO = `.ref-tela,.cred-tela{background:#000!important;padding:0!important;gap:0!important;animation:none!important}
.ref-tela .ref-topo,.ref-tela .ref-ctl,.cred-tela .cred-topo,.cred-tela .cred-ctl{display:none!important}
.ref-tela canvas,.cred-tela canvas{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;max-width:none!important;max-height:none!important;border:0!important;border-radius:0!important;box-shadow:none!important}`;
(async () => {
  fs.mkdirSync(Q, { recursive: true });
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1920, height: 1080 } }); const p = await ctx.newPage();
  p.on('pageerror', (e) => console.log('ERRO', e.message)); await p.addInitScript(relogio);
  const trocar = (pad, de, para) => p.route(pad, async (r) => { const res = await r.fetch(); const t = (await res.text()).replace(de, para); r.fulfill({ response: res, body: t }); });
  await trocar('**/game.js*', 'window.Game={', 'window.__pl=()=>player;window.__cam=()=>camera;window.__go=(n,x)=>{scene=n;resetWorldSize();player.x=x;player.y=FLOOR;player.vx=0;player.vy=0;vehicle=false;room=null;arena=null;camera=Math.max(0,Math.min(WORLD-W,player.x-W*.36));};window.Game={');
  await trocar('**/campanha2/jogo.js*', 'window.Campanha2 = Object.freeze({', 'window.__c2P=()=>P;window.__c2cam=()=>cam;window.Campanha2 = Object.freeze({');
  await trocar('**/referencias.js*', 'window.Referencias = Object.freeze({', 'window.__refA=()=>aberta;window.Referencias = Object.freeze({');
  await p.goto('http://127.0.0.1:8080/?dev'); await p.waitForTimeout(3000);
  // o logo da tela inicial com fundo transparente (cartelas do trailer e fotos de divulgação)
  const lg = await p.evaluate(() => { try { return TelaInicial.logo().toDataURL('image/png'); } catch (e) { return null; } });
  if (lg) fs.writeFileSync(`${Q}/logo.png`, Buffer.from(lg.split(',')[1], 'base64'));
  await p.evaluate(() => { for (const d of document.querySelectorAll('body > div')) if (d.textContent === 'MODO DESENVOLVEDOR') d.remove(); window.__virt(); const D = window.Difficulty; if (D) window.Difficulty = { ...D, scaleIncomingDamage: () => 0.01 }; });
  const passo = async (n = 1) => { for (let i = 0; i < n; i++) await p.evaluate((dt) => window.__step(dt), DT); };
  const segurando = new Set(); const tecla = async (k, on) => { if (on && !segurando.has(k)) { segurando.add(k); await p.keyboard.down(k); } else if (!on && segurando.has(k)) { segurando.delete(k); await p.keyboard.up(k); } };
  const soltar = async () => { for (const k of [...segurando]) await tecla(k, false); };
  const toque = async (k) => { await p.keyboard.down(k); await passo(1); await p.keyboard.up(k); };
  const foco = fs.existsSync(FOCO) ? JSON.parse(fs.readFileSync(FOCO)) : {};
  const ondeC1 = () => p.evaluate(() => { const P = __pl(), c = __cam(), s = Game.getState(); let x = P.x; const bx = s.activeBoss?.x; if (Number.isFinite(bx) && Math.abs(bx - x) < 520) x = (x + bx) / 2; return (x - c) * 2; });
  const ondeC2 = () => p.evaluate(() => (__c2P().x - __c2cam()) * 2);
  const centro = async () => 960;
  const quer = (nome) => !SO || SO.includes(nome);
  // filma n quadros (ou até "parar" dizer chega); grava onde está a ação para o recorte em pé
  async function filmar(nome, n, porQuadro, onde = centro, parar) {
    if (!quer(nome)) return; const dir = `${Q}/${nome}`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); const fx = []; const t0 = Date.now();
    for (let f = 0; f < n; f++) {
      if (porQuadro) await porQuadro(f); await passo(1); fx.push(Math.round(await onde().catch(() => 960)));
      await p.screenshot({ path: `${dir}/${String(f).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 93 });
      if (parar && await parar(f)) break;
    }
    await soltar(); foco[nome] = fx; fs.writeFileSync(FOCO, JSON.stringify(foco)); console.log(nome, fx.length, 'quadros em', ((Date.now() - t0) / 1000).toFixed(0), 's');
  }
  const lutar = async (f) => {
    if (f % 3) return; const s = await p.evaluate(() => { const g = Game.getState(); return { px: g.player?.x, bx: g.activeBoss?.x ?? g.enemies?.[0]?.x }; });
    if (s.bx == null) { await tecla('d', true); return; } const d = s.bx - s.px;
    await tecla('d', d > 0); await tecla('a', d < 0);
    if (f % 6 === 0) await toque('j'); if (f % 39 === 18) await toque('l'); if (f % 45 === 30) await toque('k'); if (f % 51 === 9) await toque(' ');
  };
  const cena = async (kind, pular = 0) => { await p.evaluate((k) => window.DarocaDev.tocarCena(k), kind); await passo(pular); };
  const fecharCena = async () => { await p.keyboard.press('Escape'); await passo(3); };
  const limpo = (on) => p.evaluate(([on, css]) => { let st = document.getElementById('trailer-limpo'); if (on && !st) { st = document.createElement('style'); st.id = 'trailer-limpo'; st.textContent = css; document.head.append(st); } if (!on && st) st.remove(); }, [on, LIMPO]);

  /* ---------- ação: campanha 1 ---------- */
  await filmar('titulo', 90);
  if (quer('abertura')) { await cena('abertura', 40); await filmar('abertura', 90); await fecharCena(); }
  for (const k of ['chegada_escola', 'chegada_favela', 'chegada_rayssa']) if (quer(k)) { await cena(k, 50); await filmar(k, 50); await fecharCena(); }
  await p.evaluate(() => document.getElementById('continueBtn')?.click()); await passo(60); await p.evaluate(() => { try { Game.closeDialogue?.(); } catch (e) {} }); await passo(20);
  if (quer('roca')) await filmar('roca', 90, async (f) => { await tecla('d', true); if (f % 9 === 3) await toque('j'); if (f === 20) await toque(' '); if (f === 40) await toque('l'); if (f === 55) await toque('k'); }, ondeC1);
  if (quer('ref_botao')) {
    // conversa com o Lucas na roça: o botão REFERÊNCIA aparece em cima da caixa de fala; depois é clicado
    await soltar(); await p.evaluate(() => __go(0, 790)); await passo(15);
    const visivel = () => p.evaluate(() => { const bt = document.querySelector('.ref-btn'); return !!(bt && !bt.hidden && bt.offsetWidth); });
    for (let i = 0; i < 14 && !(await visivel()); i++) { await toque('e'); await passo(20); await p.waitForTimeout(350); }
    console.log('botão visível:', await visivel(), JSON.stringify(await p.evaluate(() => Referencias.falaAtual())));
    let clicou = -1;
    await filmar('ref_botao', 230, async (f) => {
      if (f === 75) { clicou = f; await p.evaluate(() => document.querySelector('.ref-btn')?.click()); }
      if (f === 100) await p.evaluate(() => { const l = document.querySelector('.ref-lista'); if (l && !l.hidden) l.querySelector('button')?.click(); });
      if (f > 100 && f < 106) await p.evaluate(() => { const a = __refA(); if (a) a.s.options.auto = true; });
      if (f < 75) await p.waitForTimeout(60); // o botão é posicionado por um relógio de verdade
    });
    await p.evaluate(() => { try { Referencias.fechar(); } catch (e) {} }); await passo(5); await p.evaluate(() => { try { Game.closeDialogue?.(); } catch (e) {} }); await passo(10);
  }
  for (const t of ['dede', 'kaique', 'arthur', 'freddy', 'menezes', 'giant', 'marco', 'nicolas', 'nikolas', 'reeisBoss']) {
    const nome = 'chefe_' + t; if (!quer(nome)) continue; await p.evaluate((t) => Game.startSandboxBoss(t), t); await passo(25);
    await filmar(nome, 56, lutar, ondeC1); await p.evaluate(() => { try { Game.exitSandbox(); } catch (e) {} }); await passo(15);
  }
  if (quer('ollyan')) { await p.evaluate(() => Game.startSandboxBoss('ollyan')); await passo(25); await filmar('ollyan', 120, lutar); await p.evaluate(() => { try { Game.exitSandbox(); } catch (e) {} }); await passo(15); }
  if (quer('mapa_c1')) {
    await p.evaluate(() => { const o = window.Mapa3D; window.Mapa3D = { ...o, abrir: (d, ...r) => o.abrir({ ...d, aoIr: () => {}, locais: d.locais.map((L) => ({ ...L, estado: L.atual ? L.estado : { ok: true } })) }, ...r) }; MapasJogo.abrirCampanha1(0); window.Mapa3D = o; });
    await passo(60); await p.evaluate(() => [...document.querySelectorAll('.m3d .lugares button')].filter((b) => !b.className)[6]?.click()); await passo(25);
    await p.evaluate(() => document.querySelector('.m3d .pv .ir')?.click()); await passo(14); await filmar('mapa_c1', 80);
    await p.evaluate(() => { try { Mapa3D.fechar(); } catch (e) {} }); await passo(10);
  }
  if (quer('fliperama')) { await p.evaluate(() => Fliperama.open('corrida')); await passo(40); for (let i = 0; i < 4; i++) { await toque('Enter'); await passo(15); } await passo(60);
    await filmar('fliperama', 50, async (f) => { await tecla(f % 20 < 10 ? 'a' : 'd', true); await tecla(f % 20 < 10 ? 'd' : 'a', false); if (f % 7 === 0) await toque(' '); }); await p.evaluate(() => { try { Fliperama.close(); } catch (e) {} }); await passo(10); }
  if (quer('jorge_anime')) { await cena('jorge_epilogue', 50); await p.keyboard.press('Enter'); await passo(24); await filmar('jorge_anime', 50); await fecharCena(); }
  await p.evaluate(() => { try { Game.returnToMenu?.(); } catch (e) {} }); await passo(10);

  /* ---------- ação: campanha 2 ---------- */
  if (quer('c2_voo')) { await cena('c2_voo', 25); await filmar('c2_voo', 60); await fecharCena(); }
  for (const v of ['creuza', 'tonhao', 'valdomiro', 'kaua', 'barao', 'breno', 'gemeos', 'fred']) { const nome = 'vilao_' + v; if (!quer(nome)) continue; await cena('c2_vilao_' + v, 70); await filmar(nome, 44, async (f) => { if (f === 20) await p.keyboard.press('Enter'); }); await fecharCena(); }
  if (quer('c2_cidade')) { await p.evaluate(() => window.DarocaDev.capitulo(4)); await passo(80); await p.evaluate(() => { for (const b of document.querySelectorAll('.c2j button')) if (/pular|fechar|continuar/i.test(b.textContent)) b.click(); }); await passo(30);
    await filmar('c2_cidade', 70, async (f) => { await tecla('a', true); if (f % 10 === 5) await toque('j'); if (f === 25) await toque(' '); }, ondeC2); await p.evaluate(() => { try { Campanha2.fechar(); } catch (e) {} }); await passo(10); }
  for (const [slug, tipo, nome, cn, x] of [['tonhao', 'c2_tonhao', 'TONHÃO', 16, 3000], ['kaua', 'c2_kaua_influencer', 'KAUÃ INFLUENCER', 15, 4290], ['barao', 'c2_barao', 'BARÃO DO CAFÉ', 18, 4100], ['jorge', 'jorge', 'JORGE', 14, 2080]]) {
    const id = 'c2_luta_' + slug; if (!quer(id)) continue;
    await p.evaluate(([slug, tipo, nome, cn, x]) => C2Luta.iniciar({ slug, tipo, nome, cena: cn, bossX: x }, () => {}), [slug, tipo, nome, cn, x]); await passo(25);
    await filmar(id, 60, lutar, ondeC1); await p.evaluate(() => dispatchEvent(new CustomEvent('sandbox-change', { detail: { type: 'x', result: 'retreat' } }))); await p.waitForTimeout(900); await passo(20);
  }
  if (quer('mapa_c2')) { await p.evaluate(() => MapasJogo.abrirCampanha2('c2_conquista_bairro', () => {}, { liberado: () => ({ ok: true }) })); await passo(60);
    await p.evaluate(() => [...document.querySelectorAll('.m3d .lugares button')].filter((b) => !b.className)[3]?.click()); await passo(25);
    await p.evaluate(() => document.querySelector('.m3d .pv .ir')?.click()); await passo(10); await filmar('mapa_c2', 60); await p.evaluate(() => { try { Mapa3D.fechar(); } catch (e) {} }); }
  if (quer('c2_final')) { await cena('c2_final', 30); await filmar('c2_final', 50); await fecharCena(); }

  /* ---------- referências: a origem de cada piada ---------- */
  const fimRef = () => p.evaluate(() => !!__refA()?.fim);
  for (const nome of (SO || GRUPOS.refs).filter((n) => n.startsWith('ref_') && n !== 'ref_botao')) {
    const id = nome.slice(4); await limpo(true);
    const ok = await p.evaluate((id) => { const r = Referencias.tocar(id); const a = __refA(); if (a) a.s.options.auto = true; return r; }, id);
    if (!ok) { console.log('não abriu', id); continue; }
    let fimEm = -1; await filmar(nome, 300, null, centro, async (f) => { if (fimEm < 0 && await fimRef()) fimEm = f; return fimEm >= 0 && f - fimEm > 20; });
    await p.evaluate(() => { try { Referencias.fechar(); } catch (e) {} }); await passo(5);
  }

  /* ---------- créditos da turma ---------- */
  if (['creditos_inicio', 'creditos_refs', 'creditos_fim'].some(quer)) {
    await limpo(true); await p.evaluate(() => CreditosTurma.abrir({ origem: 'trailer', depois: () => {} })); await passo(2);
    const correr = async (n) => { await p.keyboard.down('ArrowRight'); for (let i = 0; i < n; i++) await passo(1); await p.keyboard.up('ArrowRight'); };
    await filmar('creditos_inicio', 300);
    await correr(160); await filmar('creditos_refs', 300);
    // acelera até a cena final (a turma pulando com confete)
    await p.keyboard.down('ArrowRight'); let n = 0; while (n < 9000 && !(await p.evaluate(() => !document.querySelector('.cred-voltar')?.hidden))) { await passo(10); n += 10; } await p.keyboard.up('ArrowRight');
    await filmar('creditos_fim', 330);
    await p.evaluate(() => { try { CreditosTurma.fechar(); } catch (e) {} }); await limpo(false);
  }
  console.log('FIM'); await b.close();
})();
