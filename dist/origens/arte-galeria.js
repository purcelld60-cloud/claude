/* Da Roça Origens · GALERIA DAS LUTAS (só arte, sem o sistema de luta): abra com ?arte-origens
   Mostra cada inimigo na própria arena, repetindo os golpes com aviso, golpe e recuperação, o Edilson andando e levando
   os golpes, a arena piorando por fase, a hora do dia, o palco, o drama da C1 (entrada, troca de fase, aura, derrota) e o shader.
   Teclas: ← → inimigo · ↑ ↓ golpe · 1 2 3 fase · H hora · Q qualidade · S shader · E entrada · F troca de fase · D derrota · P pausa
   Parâmetros: ?arte-origens=<inimigo>&golpe=<id>&fase=2&hora=22&qualidade=low|medium|high&parado=1&t=3.2 (para prints) */
(() => {
  'use strict';
  const K = window.OrigensArte; if (!K || window.OrigensGaleria) return;
  const q = new URLSearchParams(location.search); const ATIVA = q.has('arte-origens');
  const { LW, LH, CH, clamp, hsh, Q, mix, f2c } = K;
  const W = LW * 2, H = LH * 2;
  const LOOK = { skin: '#c68a5e', shade: '#9a6644', shirt: '#e8dcc0', shirtLight: '#f8f0dc', pants: '#2f5a94', hat: 'sem', hairStyle: 'mullet', hairColor: '#16100c', bigode: '#16100c', goggles: '#5ac8e8', jetpack: true };
  const LOOK_FACUL = { skin: '#c68a5e', shade: '#9a6644', shirt: '#3a6ab8', shirtLight: '#6a9ae0', pants: '#3a3a44', hat: 'sem', hairStyle: 'mullet', hairColor: '#16100c', oculos: '#2a2a2a', jetpack: true };
  const mk = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d'); x.imageSmoothingEnabled = false; return [cv, x]; };

  let raiz, tela, m, b, bx, f, fx, g, gx, u, ux, painel, info;
  const st = { ini: null, golpe: 0, fase: 1, hora: null, pausa: false, shader: true, t: 0, tc: 0, cam: 0, tremor: 0, pausaHit: 0, flash: null, flashT: 0,
    drama: null, dramaT: 0, vida: 1, ciclo: null, S: {}, ents: [], heroi: { x: 150, vx: 0, y: 0, vy: 0, hit: 0, dir: 1, alvo: 150 }, chefe: { x: 340, y: 0, dir: -1, sx: 1, sy: 1, alpha: 1, fantasmas: [], hit: 0 } };

  /* ---------------------------------------------------------------- ciclo de golpe */
  function lista() { return K.GOLPES[st.ini] || []; }
  function golpeAtual() { const l = lista(); return l[((st.golpe % l.length) + l.length) % l.length]; }
  function novoCiclo() { st.n = (st.n || 0) + 1; st.desvia = st.n % 2 === 0; const gp = golpeAtual(); st.S = {}; st.ents.length = 0; st.ciclo = gp ? { gp, fase: 'aviso', tt: 0 } : null; const d = K.INIMIGOS[st.ini]; st.chefe.x = d?.casa ?? 340; st.chefe.y = 0; st.chefe.alpha = 1; st.chefe.dir = -1; }
  function durs(gp) { return { aviso: gp.tA ?? .9, golpe: gp.tG ?? 1.1, rec: gp.tR ?? .7 }; }

  function ponta(d) { const c = st.chefe, p = d.ponta || [20, 40]; return { x: c.x + c.dir * p[0] / 2, y: CH - c.y - p[1] / 2 }; }
  function E(dt) { const cy = st.ciclo, gp = cy.gp, D = durs(gp), d = K.INIMIGOS[st.ini], pn = ponta(d);
    return { fase: cy.fase, tt: cy.tt, k: clamp(cy.tt / D[cy.fase], 0, 1), dur: D[cy.fase], t: st.t, dt, fz: st.fase, S: st.S, d, hx: st.heroi.x, hy: CH - st.heroi.y,
      boss: { x: st.chefe.x, y: CH - st.chefe.y, dir: st.chefe.dir, px: pn.x, py: pn.y, alto: (d.alto || 80) / 2 },
      lite: K.lite(), atras: (fn) => { const p = K.usar(bx); try { fn(); } finally { K.usar(p); } }, frente: (fn) => { const p = K.usar(fx); try { fn(); } finally { K.usar(p); } }, luz: (fn) => { const p = K.usar(gx); try { fn(); } finally { K.usar(p); } },
      spawn: (e) => { if (st.ents.length < 90) st.ents.push({ t: 0, vida: 3, vx: 0, vy: 0, g: 0, r: 5, forca: 1, ...e }); },
      bate: (x, y, o) => impacto(x, y, o), tremor: (n) => { st.tremor = Math.max(st.tremor, n); },
      acerta: (x0, x1, y0, y1, o = {}) => { const h = st.heroi, top = CH - h.y - 34, bot = CH - h.y; if (h.hit > 0 || h.x + 6 < x0 || h.x - 6 > x1 || bot < y0 || top > y1) return false; acertaHeroi(o); return true; },
      pular: () => { const h = st.heroi; if (st.desvia && h.y <= 0 && h.vy <= 0 && !st.S._pulou) { st.S._pulou = 1; h.vy = 215; } },
      uma: (nome) => (st.S['_' + nome] ? false : (st.S['_' + nome] = true)) }; }
  function impacto(x, y, o = {}) { const r = K.bate(x, y, o); if (!K.calmo()) { st.tremor = Math.max(st.tremor, r.tremor); st.pausaHit = Math.max(st.pausaHit, r.pausa); } if (r.flash) { st.flash = r.flash; st.flashT = .18; } return r; }
  function acertaHeroi(o = {}) { const h = st.heroi; if (h.hit > 0) return; h.hit = .7; h.vx = (h.x < st.chefe.x ? -1 : 1) * 70; impacto(h.x, CH - h.y - 18, { tipo: 'jogador', forca: o.forca || 2, tema: o.tema || K.INIMIGOS[st.ini]?.tema || K.TEMA.metal }); }

  function passo(dt) {
    st.t += dt; K.impactosPasso(dt);
    const cy = st.ciclo, ch = st.chefe, d = K.INIMIGOS[st.ini];
    if (cy) { cy.tt += dt; const D = durs(cy.gp); if (cy.tt >= D[cy.fase]) { cy.tt = 0; cy.fase = cy.fase === 'aviso' ? 'golpe' : cy.fase === 'golpe' ? 'rec' : 'fim'; if (cy.fase === 'fim') { if (!st.travaGolpe) st.golpe++; novoCiclo(); } } }
    // pose do chefe a partir da fase do golpe (antecipação → golpe → recuperação)
    const gp = st.ciclo?.gp, fase = st.ciclo?.fase, k = st.ciclo ? clamp(st.ciclo.tt / durs(gp)[fase], 0, 1) : 0, pose = gp?.pose || 'tiro', casa = d?.casa ?? 340;
    let sy = 1, alvoX = casa, alvoY = 0, alpha = 1;
    if (fase === 'aviso') sy = 1 - .07 * Math.sin(Math.min(1, k * 1.4) * Math.PI / 2); // agacha 7%
    if (fase === 'golpe') {
      if (pose === 'tiro') sy = 1 + .03 * Math.max(0, 1 - k * 6);
      if (pose === 'investida') { const ida = k < .55 ? k / .55 : 1 - (k - .55) / .45, fim = casa - 250; alvoX = casa + (fim - casa) * (ida < 1 ? 1 - Math.pow(1 - ida, 2) : 1); sy = .95; if (Q(st.t, 22) % 1 === 0 && ch.fantasmas.length < 5 && Math.abs(ch.x - alvoX) > 2) ch.fantasmas.push({ x: ch.x, y: ch.y, t: 0 }); }
      if (pose === 'salto') { alvoX = casa + (st.heroi.x - casa) * Math.min(1, k * 1.2) * (k < .85 ? 1 : 1); alvoY = Math.sin(Math.min(1, k / .8) * Math.PI) * 90; sy = k < .1 ? .9 : k > .78 && k < .9 ? .82 : 1.06; }
      if (pose === 'coluna') sy = 1 + .05 * Math.sin(Math.min(1, k * 3) * Math.PI / 2);
      if (pose === 'some') alpha = k < .3 ? (Q(st.t, 20) % 2 ? .2 : .8) * (1 - k / .3) : k < .7 ? 0 : (Q(st.t, 20) % 2 ? .3 : 1) * ((k - .7) / .3);
    }
    if (fase === 'rec' && pose === 'salto') { alvoX = ch.x; }
    if (pose === 'salto' && fase === 'rec') alvoX = ch.x + (casa - ch.x) * Math.min(1, k * 1.6);
    if (pose === 'investida' || pose === 'salto') ch.x = alvoX; else ch.x += (alvoX - ch.x) * Math.min(1, dt * 8);
    if (pose === 'some' && fase === 'golpe' && k > .5 && !st.S._tp) { st.S._tp = 1; ch.x = clamp(st.heroi.x + 70, 90, 400); }
    if (pose === 'some' && fase === 'rec') ch.x += (casa - ch.x) * Math.min(1, dt * 3);
    ch.y = alvoY; ch.alpha = alpha; const sx = 1 / Math.sqrt(sy); ch.sy += (sy - ch.sy) * Math.min(1, dt * 18); ch.sx += (sx - ch.sx) * Math.min(1, dt * 18);
    ch.dir = st.heroi.x < ch.x ? -1 : 1; if (pose === 'investida' && fase === 'golpe') ch.dir = k < .55 ? -1 : 1;
    for (const gh of ch.fantasmas) gh.t += dt; ch.fantasmas = ch.fantasmas.filter((gh) => gh.t < .3);
    if (ch.hit > 0) ch.hit -= dt;
    // herói: anda devagar entre dois pontos, pula o que vem baixo, recua quando apanha
    const h = st.heroi; if (h.hit > 0) h.hit -= dt;
    if (Math.abs(h.alvo - h.x) < 3) h.alvo = 110 + hsh(Math.floor(st.t / 2.3)) * 110;
    const quer = Math.sign(h.alvo - h.x) * 40; h.vx += (quer - h.vx) * Math.min(1, dt * 4); if (h.hit > .4) h.vx *= .9;
    h.x = clamp(h.x + h.vx * dt, 40, 440); h.dir = h.vx > 4 ? 1 : h.vx < -4 ? -1 : 1;
    if (gp?.pula && fase === 'golpe' && h.y === 0 && k > (gp.pulaEm ?? .15) && k < (gp.pulaEm ?? .15) + .1 && !st.S._pulou) { st.S._pulou = 1; h.vy = 210; }
    if (h.y > 0 || h.vy > 0) { h.vy -= 520 * dt; h.y = Math.max(0, h.y + h.vy * dt); if (h.y === 0) { h.vy = 0; K.bate(h.x, CH, { tipo: 'chao', forca: 1, tema: { ...K.TEMA.terra, cor: '#a89878' } }); } }
    // entidades (tiros, coisas caindo)
    for (const e of st.ents) { e.t += dt; e.vy += e.g * dt; e.x += e.vx * dt; e.y += e.vy * dt; if (e.passo) e.passo(e, dt);
      if (!e.morto && e.acerta !== false && h.hit <= 0 && Math.abs(e.x - h.x) < e.r + 6 && e.y > CH - h.y - 36 - e.r && e.y < CH - h.y + e.r) { e.morto = true; acertaHeroi({ forca: e.forca, tema: e.tema }); }
      if (!e.morto && e.chao !== false && e.y >= CH - (e.raso || 0)) { e.morto = true; impacto(e.x, CH, { tipo: 'chao', forca: e.forca, tema: e.tema, largura: e.largura || 0 }); if (e.aoChao) e.aoChao(e); }
      if (e.x < -60 || e.x > LW + 60 || e.t > e.vida) e.morto = true; }
    st.ents = st.ents.filter((e) => !e.morto);
    // câmera segue o meio da luta, com limite
    const alvoCam = clamp((h.x + ch.x) / 2 - 240, -50, 50); st.cam += (alvoCam - st.cam) * Math.min(1, dt * 2);
    if (st.drama) st.dramaT += dt;
  }

  /* ---------------------------------------------------------------- desenho */
  function desenhar() {
    const d = K.INIMIGOS[st.ini], A = d && K.ARENAS[d.arena]; if (!A) return;
    if (st.hora != null) window.DayTime?.force?.(st.hora); else window.DayTime?.force?.(A.hora);
    const s = K.dia(), t = st.t, fz = st.fase, cam = Math.round(st.cam), lite = K.lite();
    const Ev = { s, t, fz, cam, hx: st.heroi.x, bossX: st.chefe.x, lite, perto: (x, r = 30) => Math.abs(st.heroi.x - (x - cam)) < r };
    // 1) fundo baixo
    bx.setTransform(1, 0, 0, 1, 0, 0); bx.clearRect(0, 0, LW, LH); K.usar(bx);
    if (A.ceu) A.ceu(s, t, fz, Ev); else K.ceu(s, t);
    for (const [par, chave, fn] of A.camadas) { const img = K.camada(st.ini + '|' + A.id + '|' + chave + '|' + fz + '|' + (A.porHora ? Math.round(s.night * 4) : ''), K.AW, LH, (w, h) => fn(w, h, fz, s)); K.paralaxe(img, cam, par); if (A.entre?.[chave]) A.entre[chave](t, cam, fz, Ev); }
    A.vivo?.(t, cam, fz, Ev);
    // sombras dos atores no chão
    const ch = st.chefe, h = st.heroi;
    bx.setTransform(1, 0, 0, 1, -cam, 0);
    K.A_(.35, () => { K.ell(h.x, CH + 1, 9 - Math.min(5, h.y / 12), 2, '#0a0608'); K.ell(ch.x, CH + 1, (d.largura || 22) / 2 * (1 - Math.min(.5, ch.y / 160)), 3, '#0a0608'); });
    // golpes que ficam atrás dos atores (avisos no chão)
    fx.setTransform(1, 0, 0, 1, 0, 0); fx.clearRect(0, 0, LW, LH); gx.setTransform(1, 0, 0, 1, 0, 0); gx.clearRect(0, 0, LW, LH);
    fx.setTransform(1, 0, 0, 1, -cam, 0); gx.setTransform(1, 0, 0, 1, -cam, 0);
    if (st.ciclo) { const e = E(0); try { st.ciclo.gp.run(e); } catch (x) { console.warn('[origens-arte] golpe', st.ciclo.gp.id, x); } }
    gx.setTransform(1, 0, 0, 1, 0, 0); bx.setTransform(1, 0, 0, 1, 0, 0);
    // 2) amplia o fundo
    m.setTransform(1, 0, 0, 1, 0, 0); m.imageSmoothingEnabled = false; const tr = st.tremor > .3 && !K.calmo() ? [Math.round((Math.random() - .5) * st.tremor) * 2, Math.round((Math.random() - .5) * st.tremor) * 2] : [0, 0];
    m.fillStyle = '#000'; m.fillRect(0, 0, W, H); m.translate(tr[0], tr[1]); m.drawImage(b, 0, 0, W, H);
    // 3) atores em 960x540 (mesma grade: 1 pixel de arte = 2 px)
    const aura = st.fase === 3 && st.vida < .35; if (aura) auraVermelha(ch, d);
    for (const gh of ch.fantasmas) { m.save(); m.globalAlpha = .35 * (1 - gh.t / .3); ator(d, gh.x, gh.y, { fantasma: true }); m.restore(); }
    m.save(); m.globalAlpha = ch.alpha; ator(d, ch.x, ch.y, {}); m.restore();
    if (st.ciclo?.fase === 'rec' && ch.alpha > .5) estrelinhas(ch, d);
    heroi();
    // 4) frente baixa: golpes, impactos, frente da arena
    K.usar(fx); for (const e of st.ents) { fx.save(); fx.translate(Math.round(e.x), Math.round(e.y)); try { e.desenho?.(e, t); } catch (x) {} fx.restore(); }
    K.impactosDesenha(); fx.setTransform(1, 0, 0, 1, 0, 0); A.frente?.(t, cam, fz, Ev);
    m.drawImage(f, 0, 0, W, H);
    // 5) luz: multiplica pela luz ambiente (piora por fase) e soma as luzes do lugar
    const amb = A.fora ? s.amb : (A.amb ? A.amb(s, fz) : [.9, .9, .95]), esc = 1 - (fz - 1) * .12; m.globalCompositeOperation = 'multiply'; m.fillStyle = f2c([amb[0] * esc, amb[1] * esc, amb[2] * esc]); m.fillRect(-4, -4, W + 8, H + 8);
    K.usar(gx); A.luzes?.(t, cam, fz, Ev); const forca = A.fora ? clamp((s.night - .12) * 1.4, 0, 1) : 1;
    if (A.fora && s.sunT != null && s.night < .5) { const lado = s.sunT < .5 ? 0 : LW / 2; K.A_(.08 * (1 - s.night), () => K.R(lado, 0, LW / 2, CH, f2c(s.sun))); }
    m.globalCompositeOperation = 'lighter'; m.globalAlpha = Math.max(.25, forca); m.drawImage(g, 0, 0, W, H); m.globalAlpha = 1; m.globalCompositeOperation = 'source-over';
    // 6) palco por cima (luz da cor do chefe, holofotes, partícula, brilho no chão, vinheta)
    ux.setTransform(1, 0, 0, 1, 0, 0); ux.clearRect(0, 0, LW, LH); K.usar(ux);
    A.particula?.(t, fz, Ev); K.palco(t, d.cor || '#ffd24a', fz, { holofote: A.holofote ?? 1 });
    if (st.flashT > 0) K.A_(st.flashT * 1.6, () => K.R(0, 0, LW, LH, st.flash));
    drama(d);
    m.drawImage(u, 0, 0, W, H); m.setTransform(1, 0, 0, 1, 0, 0);
    // 7) shader (ALTA)
    if (st.shader && window.Shader) { const sh = A.shader || {}, ca = (sh.fx?.ca || 0) + .25 + (fz - 1) * .1 + (st.vida < .3 ? .2 + Math.sin(t * 6) * .2 : 0);
      const ok = window.Shader.apply(tela, { scene: 9000, camera: cam, time: t, outdoor: !!A.fora, arena: 'origens', agua: sh.agua || null, calor: sh.calor || 0, calorFixo: sh.calorFixo ?? null, fx: { ...(sh.fx || {}), ca } });
      if (!ok) window.Shader.hide?.(); } else window.Shader?.hide?.();
  }
  function ator(d, wx, wy, o) { const ch = st.chefe, sx = Math.round((wx - st.cam) * 2), sy = Math.round((CH - wy) * 2), fase = st.ciclo?.fase, k = st.ciclo ? clamp(st.ciclo.tt / durs(st.ciclo.gp)[fase], 0, 1) : 0;
    m.save(); m.translate(sx, sy); if (!o.fantasma) m.scale(ch.sx, ch.sy); const tremeX = ch.hit > 0 ? (Q(st.t, 30) % 2 ? 2 : -2) : 0; m.translate(tremeX, 0);
    const recua = fase === 'golpe' && (st.ciclo.gp.pose || 'tiro') === 'tiro' && k < .2 ? -ch.dir * 4 : 0; m.translate(recua, 0);
    try { d.desenho(m, 0, 0, { frame: st.t, facing: ch.dir, attack: fase === 'aviso' || fase === 'golpe', attackProgress: fase === 'aviso' ? k * .5 : fase === 'golpe' ? .5 + k * .5 : 0, moving: (st.ciclo?.gp.pose === 'investida' && fase === 'golpe'), hit: ch.hit > 0 && Q(st.t, 20) % 2 === 0, fase: st.fase, estado: fase, golpe: st.ciclo?.gp.id, k }); } catch (e) { console.warn(e); }
    m.restore(); }
  function heroi() { const h = st.heroi, sx = Math.round((h.x - st.cam) * 2), sy = Math.round((CH - h.y) * 2);
    try { window.Art.drawCharacter(m, 'daroca', sx, sy, { look: K.INIMIGOS[st.ini]?.facul ? LOOK_FACUL : LOOK, frame: st.t, moving: Math.abs(h.vx) > 6, facing: st.chefe.x > h.x ? 1 : -1, grounded: h.y <= 0, vy: -h.vy, hit: h.hit > .45 && Q(st.t, 20) % 2 === 0, scale: 1 }); } catch (e) {} }
  function estrelinhas(ch, d) { const x = (ch.x - st.cam) * 2, y = (CH - ch.y) * 2 - (d.alto || 80) - 10; for (let i = 0; i < 3; i++) { const a = st.t * 4 + i * 2.1, px = Math.round(x + Math.cos(a) * 16), py = Math.round(y + Math.sin(a) * 5); m.fillStyle = '#14211d'; m.fillRect(px - 4, py - 2, 8, 4); m.fillRect(px - 2, py - 4, 4, 8); m.fillStyle = '#fff176'; m.fillRect(px - 2, py, 4, 2); m.fillRect(px, py - 2, 2, 4); } }
  function auraVermelha(ch, d) { const x = (ch.x - st.cam) * 2, y = (CH - ch.y) * 2 - (d.alto || 80) / 2, a = .25 + Math.sin(st.t * 6) * .12; m.save(); m.globalCompositeOperation = 'lighter';
    for (let r = 4; r >= 1; r--) { m.globalAlpha = a / 4; const R = (d.alto || 80) * .45 * r / 4 + 18; for (let j = -R; j < R; j += 4) { const w = Math.round(Math.sqrt(1 - (j / R) ** 2) * R * .8 / 2) * 2; m.fillStyle = '#ff2a1a'; m.fillRect(Math.round(x - w), Math.round(y + j), w * 2, 4); } }
    m.globalAlpha = .8; for (let i = 0; i < 8; i++) { const an = st.t * 2 + i / 8 * Math.PI * 2; m.fillStyle = i % 2 ? '#ff8a2a' : '#ffd84a'; m.fillRect(Math.round(x + Math.cos(an) * 60 / 2) * 2 / 2, Math.round(y + Math.sin(an) * 40), 4, 4); } m.restore(); }
  function drama(d) { if (!st.drama) return; const t = st.dramaT, ch = st.chefe, x = ch.x - st.cam, y = CH - ch.y - (d.alto || 80) / 4;
    if (st.drama === 'entrada') { K.faixasCinema(t < .32 ? t / .32 : t > 2.6 ? 1 - (t - 2.6) / .32 : 1); K.placaDrama(0, (d.tipo === 'comum' ? 'INIMIGO' : 'CHEFE') + ' · NÍVEL ' + (d.nivel || 7), d.nome, d.cor, t); if (t > .36 && t < .42) st.tremor = 7; if (t > .36 && t < .46) K.A_(.5, () => K.R(0, 0, LW, LH, '#ffffff')); if (t > 3) st.drama = null; }
    if (st.drama === 'fase') { if (t < .16) st.pausaHit = .16; if (t < .4) K.A_(.6 * (1 - t / .4), () => K.R(0, 0, LW, LH, '#ffffff')); if (t < .2) st.tremor = 7; K.anelEpico(x, y, clamp(t / .9, 0, 1), d.cor);
      const hab = d.habilidades?.[st.fase - 1] || 'NOVOS GOLPES'; if (t < 2.4) { const w = K.largTxt('FASE ' + st.fase + ' · ' + hab, 2) + 20, a = t < .2 ? t / .2 : t > 2 ? 1 - (t - 2) / .4 : 1; K.A_(a, () => { K.R(240 - w / 2 - 2, 52, w + 4, 22, '#14211d'); K.R(240 - w / 2, 54, w, 18, '#1e2e28'); K.R(240 - w / 2, 54, w, 2, d.cor); K.txt('FASE ' + st.fase + ' · ' + hab, 240, 58, 2, d.cor, 'c', '#14211d'); }); } if (t > 2.5) st.drama = null; }
    if (st.drama === 'derrota') { if (t < .3) st.pausaHit = .3; if (t < .1) st.tremor = 12; if (t < .75) K.A_(.75 * (1 - t / .75), () => K.R(0, 0, LW, LH, '#ffffff')); K.anelEpico(x, y, clamp(t / 1, 0, 1), '#ffd24a'); K.anelEpico(x, y, clamp((t - .25) / 1, 0, 1), '#ff8a2a');
      for (let i = 0; i < 5; i++) { const tt = t - .4 - i * .35; if (tt < 0 || tt > 1.2) continue; const fx0 = 80 + hsh(i, 7) * 320, fy = 40 + hsh(i, 8) * 70; for (let j = 0; j < 14; j++) { const a = j / 14 * Math.PI * 2, r = tt * 40; K.A_(1 - tt / 1.2, () => K.R(fx0 + Math.cos(a) * r, fy + Math.sin(a) * r + tt * tt * 20, 2, 2, ['#ffd24a', '#ff8a2a', '#fff6d8', '#5ac8ff'][(i + j) % 4])); } }
      if (t > 3.2) st.drama = null; } }

  /* ---------------------------------------------------------------- laço, interface */
  let ult = 0;
  function laco(now) { requestAnimationFrame(laco); if (!raiz || raiz.hidden) return; let dt = Math.min(.05, (now - (ult || now)) / 1000); ult = now;
    const real = dt; if (st.pausa) dt = 0; if (st.pausaHit > 0) { st.pausaHit -= real; dt = 0; } st.tremor = Math.max(0, st.tremor - real * 30); if (st.flashT > 0) st.flashT -= real;
    passo(dt); desenhar(); }
  function montar() {
    raiz = document.createElement('div'); raiz.id = 'origensArte'; raiz.style.cssText = 'position:fixed;inset:0;z-index:2147483600;background:#06040a;overflow:hidden;font:12px monospace;color:#fff6d8';
    [tela, m] = mk(W, H); tela.style.cssText = 'position:absolute;image-rendering:pixelated;'; raiz.appendChild(tela);
    [b, bx] = mk(LW, LH); [f, fx] = mk(LW, LH); [g, gx] = mk(LW, LH); [u, ux] = mk(LW, LH);
    painel = document.createElement('div'); painel.style.cssText = 'position:absolute;left:0;right:0;bottom:0;display:flex;flex-wrap:wrap;gap:4px;padding:6px;background:rgba(6,4,10,.82);z-index:3';
    info = document.createElement('div'); info.style.cssText = 'position:absolute;left:8px;top:6px;z-index:3;background:rgba(6,4,10,.7);padding:4px 8px;border:2px solid #3a2a1a;letter-spacing:1px';
    raiz.append(painel, info); document.body.appendChild(raiz);
    const bt = (txt, fn, id) => { const e = document.createElement('button'); e.textContent = txt; if (id) e.dataset.id = id; e.style.cssText = 'font:11px monospace;background:#2a1e14;color:#fff6d8;border:2px solid #6a4a2a;padding:4px 7px;cursor:pointer'; e.onclick = () => { fn(); atualiza(); }; painel.appendChild(e); return e; };
    bt('◀ INIMIGO', () => troca(-1)); bt('INIMIGO ▶', () => troca(1)); bt('◀ GOLPE', () => { st.golpe--; novoCiclo(); }); bt('GOLPE ▶', () => { st.golpe++; novoCiclo(); });
    for (const n of [1, 2, 3]) bt('FASE ' + n, () => { st.fase = n; st.vida = n === 3 ? .3 : 1; });
    bt('HORA', () => { const L = [null, 8.2, 13.5, 17.7, 22]; st.hora = L[(L.indexOf(st.hora) + 1) % L.length]; });
    bt('QUALIDADE', () => { const g0 = window.Graphics; if (!g0) return; const n = g0.level?.() === 'low' ? 'medium' : g0.level?.() === 'medium' ? 'high' : 'low'; g0.set(n); });
    bt('SHADER', () => { st.shader = !st.shader; });
    bt('ENTRADA', () => { st.drama = 'entrada'; st.dramaT = 0; }); bt('TROCA DE FASE', () => { st.fase = st.fase % 3 + 1; st.vida = st.fase === 3 ? .3 : 1; st.drama = 'fase'; st.dramaT = 0; }); bt('DERROTA', () => { st.drama = 'derrota'; st.dramaT = 0; });
    bt('PAUSA', () => { st.pausa = !st.pausa; }); bt('FECHAR', () => { raiz.hidden = true; window.Shader?.hide?.(); window.DayTime?.force?.(null); });
    addEventListener('keydown', (e) => { if (raiz.hidden) return; const k = e.key.toLowerCase();
      if (k === 'arrowright') troca(1); else if (k === 'arrowleft') troca(-1); else if (k === 'arrowup') { st.golpe++; novoCiclo(); } else if (k === 'arrowdown') { st.golpe--; novoCiclo(); }
      else if ('123'.includes(k)) { st.fase = +k; st.vida = st.fase === 3 ? .3 : 1; } else if (k === 'p') st.pausa = !st.pausa; else if (k === 's') st.shader = !st.shader; else if (k === 'e') { st.drama = 'entrada'; st.dramaT = 0; } else if (k === 'd') { st.drama = 'derrota'; st.dramaT = 0; } else if (k === 'f') { st.fase = st.fase % 3 + 1; st.drama = 'fase'; st.dramaT = 0; }
      else if (k === 'h') { const L = [null, 8.2, 13.5, 17.7, 22]; st.hora = L[(L.indexOf(st.hora) + 1) % L.length]; } else return; e.preventDefault(); atualiza(); }, true);
    addEventListener('resize', encaixa); encaixa(); }
  function encaixa() { if (!tela) return; const pw = innerWidth, ph = innerHeight - (painel?.offsetHeight || 0), s = Math.min(pw / W, ph / H), w = Math.round(W * s), h = Math.round(H * s); tela.style.width = w + 'px'; tela.style.height = h + 'px'; tela.style.left = Math.round((pw - w) / 2) + 'px'; tela.style.top = Math.round((ph - h) / 2) + 'px'; }
  const ordem = () => Object.keys(K.INIMIGOS);
  function troca(n) { const o = ordem(); st.ini = o[(o.indexOf(st.ini) + n + o.length) % o.length]; st.golpe = 0; novoCiclo(); st.heroi.x = 150; }
  function atualiza() { const d = K.INIMIGOS[st.ini], gp = golpeAtual(); if (!info || !d) return; const l = lista();
    info.textContent = `${ordem().indexOf(st.ini) + 1}/${ordem().length} ${d.nome} · ${K.ARENAS[d.arena]?.nome || ''} · golpe ${(((st.golpe % l.length) + l.length) % l.length) + 1}/${l.length}: ${gp?.nome || '-'} · fase ${st.fase} · ${window.Graphics?.label?.() || ''}${st.shader ? ' · shader' : ''}`; }

  function abrir(id) { if (!raiz) { montar(); requestAnimationFrame(laco); } raiz.hidden = false; st.ini = K.INIMIGOS[id] ? id : ordem()[0]; st.golpe = 0;
    const gq = q.get('golpe'); if (gq) { const i = lista().findIndex((x) => x.id === gq); if (i >= 0) st.golpe = i; }
    if (q.get('fase')) { st.fase = clamp(+q.get('fase') || 1, 1, 3); st.vida = st.fase === 3 ? .3 : 1; }
    if (q.get('hora')) st.hora = +q.get('hora'); if (q.get('qualidade')) window.Graphics?.set?.(q.get('qualidade')); if (q.get('shader') === '0') st.shader = false;
    if (q.get('parado')) { st.travaGolpe = true; } novoCiclo(); atualiza(); encaixa(); }
  // para os prints: avança o tempo sem depender do relógio
  function avancar(seg, passoS = 1 / 30) { for (let i = 0; i < seg / passoS; i++) { passo(passoS); desenhar(); } }
  window.OrigensGaleria = { abrir, avancar, st, novoCiclo, desenhar, golpeAtual };
  if (ATIVA) { const go = () => setTimeout(() => { try { document.querySelectorAll('.tela-inicial,#telaInicial').forEach((e) => { e.style.display = 'none'; }); } catch (e) {} abrir(q.get('arte-origens')); }, 300); if (document.readyState === 'complete') go(); else addEventListener('load', go); }
})();
