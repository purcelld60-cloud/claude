/* Da Roça Origens · a luta do vilão COPIADA da campanha 1 (pedido do dono: "copie a Batalha de Reis, troque o inimigo pelo
   robô, altere os ataques e a arena").
   - Roda no motor da campanha 1 (Game.startSandboxBoss), igual à Campanha 2 faz com o C2Luta: mesmos controles, mesmo dash,
     mesma barra de chefe, mesmas fases, mesmos avisos no chão, mesma janela de "VULNERÁVEL! ATAQUE!".
   - O kit é o do Reeis (reeisBoss): vida em 3 barras, investida, plataformas da arena e o ritmo de golpes dele.
   - O que muda (só desenho e golpes, por ganchos no game.js chamados OC()):
     - herói: o Edilson, com o MESMO corpo animado do Da Roça (art.js, look), chave inglesa na mão e jetpack nas costas;
       o peido vira o JATO da jetpack (mesmo golpe do capítulo 1, fumaça cinza no lugar do gás verde);
     - inimigo: o DOURADO-1, robô dourado de feira de ciências de 1985 (desenho próprio, abaixo);
     - golpes: rebites, vapor da válvula, bobinas de Tesla, braço-sanfona, curto-circuito e os projetos da feira caindo;
     - arena: o Salão da Feira de Ciências da Universidade do Cacau, 1985 (fundo, plataformas-palco e frente próprios).
   - Por enquanto só o Dourado-1 usa esta luta (teste do modelo). Os outros vilões continuam no origens/luta.js. */
(() => {
  'use strict';
  if (window.OrigensC1) return;
  const FLOOR = 440, W = 960, H = 540, TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const hsh = (n) => { const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
  const Q = (t, fps = 12) => Math.floor(t * fps);

  // ======================================================================
  // KITS (só o Dourado-1 por enquanto)
  // ======================================================================
  const LOOK_FACUL = { skin: '#c68a5e', shade: '#9a6644', shirt: '#3a6ab8', shirtLight: '#6a9ae0', pants: '#3a3a44', hat: 'sem', hairStyle: 'mullet', hairColor: '#16100c', oculos: '#2a2a2a', jetpack: true };
  const KIT = {
    dourado1: { kit: 'reeisBoss', vida: .8, dano: .8, hora: 14.5, efeito: 'dourado', cor: '#ffd24a',
      nome: 'Dourado-1 · O robô do colega rico', lugar: 'Feira de Ciências · 1985' }
  };
  const DEFS = {}; // desenho e golpes de cada vilão (o Dourado-1 aqui; os outros em origens/arenas-c1-*.js)
  const GAS = ['#3a3a3a', '#8a8a86', '#c8c4bc', '#ffd27a']; // o jato da jetpack: fumaça cinza com brasa
  let skin = null, def = null, aoFim = null, entrando = false, chefe = null, X = null;

  function iniciar(o = {}, fim) {
    const k = KIT[o.slug]; if (!k || skin || !window.Game?.startSandboxBoss) return false;
    def = DEFS[o.slug] || DEFS.dourado1;
    skin = { ...k, slug: o.slug, look: o.visual?.look || LOOK_FACUL, gasPaleta: def.gas || GAS, kinds, golpe, aviso: (kd) => def.aviso?.[kd] || null, habilidade: (n) => def.habilidades?.[n - 1] || null }; def.iniciar?.(o, U); aoFim = fim; chefe = null; arenaT0 = performance.now();
    try { dispatchEvent(new CustomEvent('controls-capture', { detail: { active: false } })); } catch (e) {}
    let ok = false; entrando = true;
    try { ok = !!window.Game.startSandboxBoss(k.kit); } catch (e) { ok = false; console.warn('[origens-c1]', e); } finally { entrando = false; }
    if (ok) { window.DayTime?.force?.(o.hora ?? k.hora); rotulos(true); } else { skin = null; aoFim = null; }
    return ok;
  }
  // botões da campanha 1 com os nomes do Edilson (e sem o que é só do filho: Reeis, bivolt, carro a gás)
  let rotOrig = null;
  function rotulos(on) {
    try {
      if (!document.getElementById('origensC1Css')) { const st = document.createElement('style'); st.id = 'origensC1Css'; st.textContent = 'body.origens-c1 .reeis-btn,body.origens-c1 .vehicle-btn,body.origens-c1 .bivolt-btn,body.origens-c1 [data-action="reeis"],body.origens-c1 [data-action="vehicle"]{display:none!important}'; document.head.appendChild(st); }
      document.body.classList.toggle('origens-c1', !!on);
      const alvo = [['fart', 'JATO'], ['paper', 'CHAVE']];
      if (on) { rotOrig = []; for (const [a, txt] of alvo) for (const sm of document.querySelectorAll(`[data-action="${a}"] small`)) { rotOrig.push([sm, sm.innerHTML]); sm.textContent = txt; }
        for (const sm of document.querySelectorAll('[data-action="dash"] small')) { const n = [...sm.childNodes].find((x) => x.nodeType === 3); if (n) { rotOrig.push([n, n.nodeValue, 1]); n.nodeValue = 'TURBO '; } } }
      else if (rotOrig) { for (const [el, v, txt] of rotOrig) { if (txt) el.nodeValue = v; else el.innerHTML = v; } rotOrig = null; }
    } catch (e) {}
  }
  addEventListener('sandbox-change', (e) => {
    const d = e.detail; if (!skin || !aoFim || entrando) return;
    if (!d) { const cb = aoFim; aoFim = null; skin = null; rotulos(false); window.DayTime?.force?.(null); cb('recuou'); return; }
    if (!d.result || d.type !== skin.kit) return;
    const r = d.result, cb = aoFim; aoFim = null;
    setTimeout(() => { skin = null; rotulos(false); window.DayTime?.force?.(null); try { window.Game.exitSandbox(); } catch (x) {} cb?.(r === 'won' ? 'venceu' : r === 'retreat' ? 'recuou' : 'perdeu'); }, r === 'won' ? 900 : 500);
  });

  // ======================================================================
  // GOLPES (a ordem segue a do Reeis: leque, investida, minas... e uma habilidade nova por fase)
  // ======================================================================
  const KINDS = {
    1: ['rebites', 'dash', 'bobinas', 'braco'],
    2: ['valvula', 'rebites', 'dash', 'bobinas', 'braco', 'rebites'],
    3: ['curto', 'valvula', 'rebites', 'chuva', 'dash', 'bobinas', 'braco']
  };
  const AVISO = {
    rebites: 'REBITES! DESVIE DO LEQUE', valvula: 'VAPOR DA VÁLVULA! PULE O DE BAIXO', curto: 'CURTO-CIRCUITO! PULE A ONDA E SAIA DAS BOBINAS',
    bobinas: 'BOBINAS DE TESLA! SAIA DAS MARCAS', braco: 'BRAÇO-SANFONA! SAIA DO ALVO', chuva: 'OS PROJETOS DA FEIRA TÃO CAINDO!',
    dash: 'INVESTIDA A VAPOR! USE O TURBO', royalCrossfire: 'VAPOR DA VÁLVULA', royalSeal: 'CURTO-CIRCUITO'
  };
  let forcado = null; // só para testes (gravação das prévias)
  function kinds(fase, e) { chefe = e; const K = def?.kinds || KINDS; return forcado ? [forcado] : K[clamp(fase, 1, 3)] || K[1]; }
  // onde fica a boca do canhão de rebites (o braço da frente mira no alvo)
  const OMBRO = [26, -110];
  function mira(e) { const face = (e.targetX ?? e.x + 1) >= e.x ? 1 : -1, sx = e.x + face * OMBRO[0], sy = e.y + OMBRO[1];
    const a = Math.atan2((e.targetY ?? FLOOR - 30) - sy, Math.abs((e.targetX ?? e.x + 200) - sx)); return { face, a: clamp(a, -.9, 1.35), sx, sy }; }
  function ponta(e) { const m = mira(e), L = 54; return { x: m.sx + m.face * Math.cos(m.a) * L, y: m.sy + Math.sin(m.a) * L, face: m.face, a: m.a }; }
  function golpe(e, A) { chefe = e; if (def && def.golpe !== golpeDourado) { if (e.kind === 'dash') return false; try { return !!def.golpe(e, A, U); } catch (x) { console.warn('[origens-c1]', x); return false; } } return golpeDourado(e, A); }
  function golpeDourado(e, A) {
    chefe = e; const fase = e.phase || 1, b = A.arena?.bounds || [e.x - 430, e.x + 430];
    if (e.kind === 'dash') return false; // a investida é a do Reeis, igualzinha (só o desenho muda)
    const fim = (dur) => { e.state = 'firing'; e.stateTimer = dur; };
    if (e.kind === 'rebites') {
      const p = ponta(e), n = 3 + fase * 2, v = 220 + fase * 22, base = Math.atan2((e.targetY ?? FLOOR - 30) - p.y, (e.targetX ?? p.x) - p.x);
      for (let i = 0; i < n; i++) { const an = base + (i - (n - 1) / 2) * .16; A.tiro({ x: p.x, y: p.y, vx: Math.cos(an) * v, vy: Math.sin(an) * v, type: 'enemyBullet', dono: 'dourado', variante: 'rebite', damage: 13 }); }
      if (fase === 3) for (let i = 0; i < 4; i++) { const an = base + (i - 1.5) * .2; A.tiro({ x: p.x, y: p.y, vx: Math.cos(an) * (v + 30), vy: Math.sin(an) * (v + 30), delay: .75, type: 'enemyBullet', dono: 'dourado', variante: 'parafuso', damage: 13 }); }
      A.fx(p.x, p.y, '#ffe08a', 14, 110); A.beep(150, .1, 'square', .02); fim(fase === 3 ? 1.05 : .5); return true;
    }
    if (e.kind === 'valvula') { // seis jatos de vapor em duas alturas, saindo do escapamento: o de baixo se pula, o de cima passa por cima
      const d = Math.sign((e.targetX ?? e.x) - e.x) || -1;
      for (let i = 0; i < 6; i++) A.tiro({ x: e.x + d * 40, y: i % 2 ? FLOOR - 118 : FLOOR - 24, vx: d * 240, vy: 0, delay: i * .24, type: 'enemyBullet', dono: 'dourado', variante: 'vapor', damage: 13 });
      A.beep(220, .2, 'sawtooth', .02); fim(.95); return true;
    }
    if (e.kind === 'bobinas') {
      for (let i = -1; i <= 1; i++) { const h = A.mina((e.targetX ?? e.x) + i * (fase === 3 ? 115 : 140), 'word', .7 + Math.abs(i) * .12, fase === 3 ? 60 : 52); if (h) { h.dono = 'dourado'; h.estilo = 'tesla'; } }
      A.beep(300, .12, 'square', .016); fim(.5); return true;
    }
    if (e.kind === 'braco') { const h = A.pilar(clamp(e.targetX ?? e.x, b[0] + 50, b[1] - 50), 'word', .85, 170, 44, 17); if (h) { h.dono = 'dourado'; h.estilo = 'sanfona'; h.golpe = 'braco'; } A.tremor(4); A.beep(90, .18, 'sawtooth', .02); fim(.8); return true; }
    if (e.kind === 'curto') {
      for (const off of [-170, 170]) { const h = A.pilar(clamp((e.targetX ?? e.x) + off, b[0] + 50, b[1] - 50), 'word', .95, 200, 34, 14); if (h) { h.dono = 'dourado'; h.estilo = 'tesla'; } }
      const w = A.perigo({ x: e.x, type: 'ring', r: 0, delay: .65, speed: 215, maxR: 850, damage: 14, dono: 'dourado', estilo: 'tesla' });
      A.tremor(6); A.beep(70, .3, 'sawtooth', .025); fim(.8); return true;
    }
    if (e.kind === 'chuva') {
      const n = 6 + (fase >= 3 ? 1 : 0), tipos = ['lampada', 'engrenagem', 'tubo'];
      for (let i = 0; i < n; i++) A.tiro({ x: clamp((e.targetX ?? e.x) + (i - (n - 1) / 2) * 86, b[0] + 25, b[1] - 25), y: 62 - (i % 2) * 18, vx: 0, vy: 100, gravity: 260, delay: i * .08, type: 'enemyBullet', dono: 'dourado', variante: tipos[i % 3], damage: 15 });
      A.beep(400, .1, 'triangle', .015); fim(.7); return true;
    }
    return false;
  }

  // ======================================================================
  // DESENHO: kit de pixel (tudo em retângulos inteiros)
  // ======================================================================
  let c = null; // contexto em uso
  const R = (x, y, w, h, col) => { if (w <= 0 || h <= 0) return; c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const INK = '#1e1408';
  const OURO = ['#4a2e06', '#8a5a14', '#c88e2a', '#f0c048', '#fff0a0'];
  const CREME = ['#5a4a30', '#a8987a', '#e0d4b4', '#fff6dc'];
  const ACO = ['#22252a', '#4a4e56', '#868c96', '#c4c8d0', '#f2f4f8'];
  const COBRE = ['#4a1e0a', '#9a4a1e', '#d8803a', '#ffc080'];
  function placa(x, y, w, h, P, o = {}) { // chapa com contorno, luz em cima/esquerda, sombra embaixo/direita e rebites
    R(x - 1, y - 1, w + 2, h + 2, INK); R(x, y, w, h, P[2]); R(x, y, w, 2, P[3]); R(x, y, 2, h, P[3]); R(x, y + h - 2, w, 2, P[1]); R(x + w - 2, y, 2, h, P[1]);
    if (o.brilho) R(x + 2, y + 2, Math.max(1, w * .3), 1, P[4] || P[3]);
    if (o.riv) for (const [rx, ry] of [[2, 2], [w - 4, 2], [2, h - 4], [w - 4, h - 4]]) { R(x + rx, y + ry, 2, 2, P[1]); R(x + rx, y + ry, 1, 1, P[4] || P[3]); }
  }
  function linha(x0, y0, x1, y1, col, s = 2) { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / s)); for (let j = 0; j <= n; j++) R(x0 + (x1 - x0) * j / n, y0 + (y1 - y0) * j / n, s, s, col); }
  function raio(x0, y0, x1, y1, seed, col, larg = 2) { // raio em zigue-zague de blocos
    const n = Math.max(3, Math.round(Math.hypot(x1 - x0, y1 - y0) / 10)); let px = x0, py = y0;
    for (let i = 1; i <= n; i++) { const k = i / n, ox = i < n ? (hsh(seed + i) - .5) * 14 : 0, oy = i < n ? (hsh(seed + i * 3) - .5) * 8 : 0, nx = x0 + (x1 - x0) * k + ox, ny = y0 + (y1 - y0) * k + oy; linha(px, py, nx, ny, col, larg); px = nx; py = ny; }
  }
  function brilhoQ(x, y, r, col) { R(x - r, y - 1, r * 2 + 1, 3, col); R(x - 1, y - r, 3, r * 2 + 1, col); }
  // fonte 3x5 de pixel para cartazes e faixas
  const FONTE = { A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100', Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010', Z: '111001010100111', 0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110', 4: '101101111001001', 5: '111100110001110', 6: '011100110101010', 7: '111001010010010', 8: '010101010101010', 9: '010101011001110', '·': '000000010000000', '-': '000000111000000', '!': '010010010000010', '.': '000000000000010', ':': '000010000010000', '?': '110001010000010', '"': '101101000000000', '+': '000010111010000', '/': '001001010100100' };
  const SEM = { 'Á': 'A', 'À': 'A', 'Â': 'A', 'Ã': 'A', 'É': 'E', 'Ê': 'E', 'Í': 'I', 'Ó': 'O', 'Ô': 'O', 'Õ': 'O', 'Ú': 'U', 'Ç': 'C' };
  function texto(s, x, y, p, col, centro = true) { s = String(s).toUpperCase(); const w = s.length * 4 * p - p; let cx = centro ? Math.round(x - w / 2) : x;
    for (const ch0 of s) { const g = FONTE[SEM[ch0] || ch0]; if (g) for (let i = 0; i < 15; i++) if (g[i] === '1') R(cx + (i % 3) * p, y + Math.floor(i / 3) * p, p, p, col); cx += 4 * p; } }

  // ======================================================================
  // O DOURADO-1 (o robô do Augusto): esmalte dourado, cabeça de válvula, peito de painel, braços-sanfona, canhão de rebites
  // ======================================================================
  function sanfona(x0, y0, x1, y1, n, pal) { for (let i = 0; i <= n; i++) { const k = i / n, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k, s = i % 2 ? 5 : 7; R(x - s / 2 - 1, y - s / 2 - 1, s + 2, s + 2, INK); R(x - s / 2, y - s / 2, s, s, i % 2 ? pal[1] : pal[2]); R(x - s / 2, y - s / 2, s, 1, pal[3]); } }
  function perna(xc, lift, escuro, t) {
    const P2 = escuro ? [ACO[0], ACO[0], ACO[1], ACO[2]] : ACO, C2 = escuro ? [CREME[0], CREME[0], CREME[1], CREME[2]] : CREME, G2 = escuro ? [OURO[0], OURO[0], OURO[1], OURO[2]] : OURO;
    placa(xc - 9, -50 - lift, 18, 8, G2); // joelho
    placa(xc - 7, -42 - lift, 14, 30, C2); R(xc - 2, -40 - lift, 4, 26, P2[3]); R(xc - 2, -40 - lift, 1, 26, ACO[4]); R(xc - 6, -28 - lift, 12, 2, P2[1]); // canela com pistão
    placa(xc - 13, -12 - lift, 28, 10, P2, { riv: !escuro }); R(xc + 11, -8 - lift, 5, 6, P2[1]); // pé chato de ferro
  }
  function desenharChefe(ctx, x, y, o = {}) { if (def && def.chefe !== chefeDourado) { c = ctx; return (def.chefe || chefeGenerico)(ctx, x, y, o, U); } return chefeDourado(ctx, x, y, o); }
  function chefeDourado(ctx, x, y, o = {}) {
    c = ctx; const e = chefe, t = +o.frame || 0, face = o.facing < 0 ? -1 : 1, fase = e?.phase || 1, est = e?.state || (o.attack ? 'windup' : 'idle'), kind = e?.kind || '';
    const prep = est === 'windup', atira = est === 'firing', corre = est === 'dashing' || !!o.dash, troca = est === 'phaseChange';
    const anda = corre || o.moving ? Math.sin(t * (corre ? 18 : 8)) : 0, bob = Math.round(Math.sin(t * 2.6) * 1.2) + (prep ? 2 : 0);
    c.save(); c.imageSmoothingEnabled = false; c.translate(Math.round(x), Math.round(y)); c.scale(face * (o.scale || 1), o.scale || 1);
    if (Number.isFinite(o.opacity)) c.globalAlpha *= clamp(o.opacity, 0, 1);
    // sombra no chão
    c.globalAlpha *= .9; R(-40, -3, 80, 4, 'rgba(0,0,0,.28)'); R(-30, -4, 60, 2, 'rgba(0,0,0,.18)'); c.globalAlpha /= .9;
    // perna de trás, braço de trás
    perna(-12, Math.max(0, -anda) * 4, true, t);
    if (corre) c.transform(1, 0, -.16, 1, 0, 0); // inclina pra frente na investida
    const atrasA = prep && (kind === 'bobinas' || kind === 'curto') ? -1.9 : 1.6 + Math.sin(t * 2) * .08;
    { const sx = -26, sy = -108 + bob, L = 38, ex = sx + Math.cos(atrasA) * L * .5 - 6, ey = sy + Math.sin(atrasA) * L; sanfona(sx, sy, ex, ey, 5, [ACO[0], ACO[1], ACO[2], ACO[3]]); placa(ex - 6, ey - 2, 10, 8, [ACO[0], ACO[0], ACO[1], ACO[2]]); R(ex - 7, ey + 6, 3, 7, INK); R(ex + 2, ey + 6, 3, 7, INK); }
    // escapamento nas costas, com fumaça
    placa(-44, -120 + bob, 8, 26, ACO); R(-45, -124 + bob, 10, 4, INK); R(-44, -123 + bob, 8, 2, ACO[1]);
    for (let i = 0; i < 4; i++) { const k = ((t * (corre ? 2.4 : .9)) + i / 4) % 1, s = 4 + Math.round(k * 8); c.globalAlpha = (1 - k) * (corre ? .75 : .5); R(-40 - s / 2 - k * (corre ? 30 : 6), -128 + bob - k * 34, s, s, i % 2 ? '#c8c4bc' : '#9a968e'); } c.globalAlpha = 1;
    if (corre) { const f = Q(t, 20) % 3; R(-58 - f * 3, -114 + bob, 14 + f * 3, 6, '#ff9a2a'); R(-52, -113 + bob, 8, 4, '#ffe08a'); }
    // perna da frente
    perna(12, Math.max(0, anda) * 4, false, t);
    // quadril
    placa(-30, -64 + bob, 60, 12, ACO, { riv: true }); for (let i = 0; i < 6; i++) R(-26 + i * 9, -59 + bob, 5, 3, i % 2 ? '#e8c020' : '#22252a');
    // tronco dourado
    placa(-36, -124 + bob, 72, 62, OURO, { riv: true, brilho: true }); R(-34, -96 + bob, 68, 2, OURO[1]);
    placa(-24, -116 + bob, 48, 42, CREME); // painel do peito
    for (const [mx, sd] of [[-20, 0], [0, 2]]) { R(mx - 1, -113 + bob, 18, 12, INK); R(mx, -112 + bob, 16, 10, '#f4ecd0'); R(mx, -104 + bob, 16, 2, '#d8ccb0'); const ag = -Math.PI / 2 + Math.sin(t * (prep ? 14 : 3) + sd) * (prep ? 1.1 : .55); for (let k = 0; k < 4; k++) R(mx + 8 + Math.cos(ag) * k * 2, -103 + bob + Math.sin(ag) * k * 2, 1, 1, '#c8302a'); R(mx + 7, -104 + bob, 2, 2, INK); } // dois mostradores VU
    for (let i = 0; i < 5; i++) { const on = prep ? Q(t, 16) % 2 === 0 : (Q(t, 4) + i) % 5 < 3, cor = prep ? '#ff3a2a' : ['#ff4a3a', '#5ae85a', '#ffd24a', '#5ac8ff', '#ff8a2a'][i]; R(-20 + i * 8, -96 + bob, 5, 5, INK); R(-19 + i * 8, -95 + bob, 3, 3, on ? cor : '#3a3026'); if (on) R(-19 + i * 8, -95 + bob, 1, 1, '#ffffff'); } // lâmpadas
    for (let i = 0; i < 4; i++) R(-2, -86 + bob + i * 3, 22, 1, CREME[1]); // grade do alto-falante
    placa(-22, -88 + bob, 16, 14, OURO); R(-18, -85 + bob, 3, 9, INK); R(-15, -85 + bob, 3, 2, INK); R(-15, -78 + bob, 3, 2, INK); R(-12, -83 + bob, 2, 5, INK); // a placa "D" da Dourado Robótica
    // dano por fase: amassado, rachadura, faísca e fumaça saindo da costura
    if (fase >= 2) { R(10, -122 + bob, 14, 3, OURO[1]); linha(12, -120 + bob, 20, -112 + bob, OURO[0], 1); linha(-30, -70 + bob, -22, -78 + bob, OURO[0], 1); }
    if (fase >= 3) { if (Q(t, 10) % 3 === 0) { brilhoQ(30, -100 + bob, 3, '#bff6ff'); R(32, -98 + bob, 2, 2, '#ffffff'); } for (let i = 0; i < 3; i++) { const k = (t * .8 + i / 3) % 1; c.globalAlpha = (1 - k) * .45; R(24 + k * 10, -104 + bob - k * 30, 5 + k * 5, 5 + k * 5, '#5a5650'); } c.globalAlpha = 1; }
    // pescoço-sanfona
    for (let i = 0; i < 3; i++) { R(-11, -131 + bob + i * 3, 22, 3, INK); R(-10, -131 + bob + i * 3, 20, 2, i % 2 ? ACO[1] : ACO[3]); }
    // cabeça: caixa de câmera + cúpula de vidro com a válvula acesa
    placa(-20, -146 + bob, 40, 16, ACO, { riv: true });
    const olho = prep || atira ? '#ff3a2a' : fase >= 3 && Q(t, 7) % 5 === 0 ? '#3a2a1a' : '#ffd24a';
    for (const ex of [-8, 6]) { R(ex - 1, -142 + bob, 10, 9, INK); R(ex, -141 + bob, 8, 7, '#2a2a30'); R(ex + 2, -139 + bob, 4, 3, olho); R(ex + 2, -139 + bob, 1, 1, '#ffffff'); }
    if (prep || atira) { c.globalAlpha = .35 + .25 * Math.sin(t * 20); R(-10, -143 + bob, 28, 11, '#ff3a2a'); c.globalAlpha = 1; }
    const dome = [[28, 0], [26, 2], [24, 4], [20, 6], [16, 8], [8, 10]];
    for (const [w, dy] of dome) R(-w / 2 - 1, -148 + bob - dy - 2, w + 2, 3, INK);
    for (const [w, dy] of dome) R(-w / 2, -148 + bob - dy - 1, w, 2, 'rgba(168,216,232,.55)');
    R(-9, -157 + bob, 3, 6, 'rgba(255,255,255,.55)'); // reflexo do vidro
    const fil = Q(t, prep ? 24 : 8) % 2, fc = prep ? '#ff6a2a' : '#ffb040'; for (let i = 0; i < 5; i++) R(-6 + i * 3, -152 + bob + ((i + fil) % 2) * 3, 2, 2, fc); // filamento
    c.globalAlpha = .25 + .15 * fil; R(-8, -156 + bob, 16, 8, fc); c.globalAlpha = 1;
    if (fase >= 2) { linha(4, -158 + bob, 9, -151 + bob, '#ffffff', 1); linha(9, -151 + bob, 6, -148 + bob, '#ffffff', 1); }
    R(-1, -170 + bob, 2, 10, INK); R(-3, -173 + bob, 6, 4, INK); R(-2, -172 + bob, 4, 2, Q(t, 3) % 2 ? '#ff3a2a' : '#6a1a10'); // antena
    // braço da frente: sanfona até o canhão de rebites (mira no alvo quando prepara ou atira)
    let a = 1.2 + Math.sin(t * 2.2) * .06;
    if (e && (prep || atira) && ['rebites', 'valvula', 'chuva'].includes(kind)) a = mira(e).a;
    if (prep && (kind === 'bobinas' || kind === 'curto')) a = -1.75;
    if ((prep || atira) && kind === 'braco') a = Math.PI / 2;
    if (corre) a = .1;
    const recuo = atira ? Math.max(0, 1 - (Number(o.attackProgress) || 0)) * 4 : 0, sx = OMBRO[0], sy = OMBRO[1] + bob, L = (prep && kind === 'braco' ? 50 : 40) - recuo, ex = sx + Math.cos(a) * L, ey = sy + Math.sin(a) * L;
    sanfona(sx, sy, ex, ey, 6, ACO);
    placa(sx - 9, sy - 9, 20, 14, OURO, { riv: true }); // ombreira
    c.save(); c.translate(Math.round(ex), Math.round(ey)); c.rotate(Math.round(a / (Math.PI / 12)) * (Math.PI / 12)); // o canhão gira em degraus de 15°
    placa(-7, -7, 16, 14, ACO, { riv: true }); R(-4, -4, 10, 8, ACO[1]); for (let i = 0; i < 3; i++) R(-3 + i * 3, -3, 2, 6, ACO[0]); // tambor
    placa(9, -3, 12, 6, OURO); R(21, -4, 3, 8, INK); R(21, -3, 2, 6, '#3a3026'); // cano
    if (prep && ['rebites', 'valvula', 'chuva'].includes(kind)) { const k = clamp(1 - (e?.stateTimer || 0) / (e?.windupDuration || 1), 0, 1), r = 2 + Math.round(k * 4); c.globalAlpha = .5 + .5 * Math.sin(t * 30); brilhoQ(24, 0, r, '#ffe08a'); R(23, -1, 3, 3, '#ffffff'); c.globalAlpha = 1; }
    if (atira && (Number(o.attackProgress) || 0) < .55) { brilhoQ(26, 0, 7, '#ffe08a'); brilhoQ(26, 0, 4, '#ffffff'); }
    c.restore();
    if (prep && (kind === 'bobinas' || kind === 'curto')) { const ax = -26 + Math.cos(atrasA) * 13, ay = -108 + bob + Math.sin(atrasA) * 38; raio(ax, ay, ex, ey, Q(t, 18), '#bff6ff', 2); raio(ax, ay - 4, ex, ey + 3, Q(t, 18) + 9, '#5ac8ff', 1); }
    if (troca) { for (let i = 0; i < 6; i++) { const an = i / 6 * TAU + t * 3; brilhoQ(Math.cos(an) * 46, -90 + Math.sin(an) * 50, 2, i % 2 ? '#ffe08a' : '#bff6ff'); } }
    if (o.hit) { c.globalAlpha = .55; R(-36, -170, 72, 168, '#fff4d8'); c.globalAlpha = 1; }
    c.restore();
  }

  // ======================================================================
  // TIROS do robô (no raio 8 do enemyBullet): rebite, parafuso, vapor, lâmpada, engrenagem e válvula de rádio
  // ======================================================================
  function giro4(t, s, fps = 12) { if (s.semente == null) s.semente = (Math.random() * 4) | 0; return ((Q(t, fps) + s.semente) % 4) * Math.PI / 2 * Math.sign(s.vx || 1); }
  const TIRO = {
    enemyBullet(s, t) {
      const v = s.variante || 'rebite', ang = Math.atan2(s.vy || 0, s.vx || 1);
      if (v === 'vapor') { c.rotate(Math.abs(s.vx) > Math.abs(s.vy) ? (s.vx < 0 ? Math.PI : 0) : 0); for (let i = 1; i <= 4; i++) { c.globalAlpha = .55 - i * .11; R(-6 - i * 7, -4 + (i % 2), 7, 7, i < 2 ? '#e8e8e4' : '#b8b4ac'); } c.globalAlpha = 1;
        R(-8, -6, 16, 12, '#b8b4ac'); R(-6, -8, 12, 16, '#d8d4cc'); R(-5, -6, 10, 12, '#f4f2ee'); R(-2, -4, 4, 3, '#ffffff'); R(3, -1, 3, 2, '#ffb040'); return; } // nuvem de vapor quente (r 8)
      if (v === 'lampada') { c.rotate(Math.sin(Q(t, 8)) * .3); R(-5, -8, 10, 10, INK); R(-4, -7, 8, 8, '#fff6c0'); R(-3, -6, 3, 3, '#ffffff'); R(-1, -4, 2, 3, '#ffb040'); R(-4, 2, 8, 6, INK); R(-3, 2, 6, 2, ACO[3]); R(-3, 5, 6, 2, ACO[2]); R(-1, 7, 2, 1, COBRE[1]); return; }
      if (v === 'engrenagem') { c.rotate(giro4(t, s, 10) / 2); R(-6, -6, 12, 12, INK); R(-5, -5, 10, 10, ACO[2]); for (const [dx, dy] of [[-2, -9], [-2, 6], [-9, -2], [6, -2]]) { R(dx, dy, 4, 3 + (dy === 6 || dx === 6 ? 0 : 0), INK); R(dx + 1, dy + 1, 2, 2, ACO[3]); } R(-2, -2, 4, 4, INK); R(-4, -4, 3, 2, ACO[4]); return; }
      if (v === 'tubo') { c.rotate(giro4(t, s, 9)); R(-4, -9, 8, 15, INK); R(-3, -8, 6, 11, 'rgba(190,225,240,.85)'); R(-2, -6, 4, 6, '#ffb040'); R(-1, -7, 1, 8, '#ffffff'); R(-4, 4, 8, 4, ACO[1]); R(-2, 8, 1, 2, ACO[3]); R(1, 8, 1, 2, ACO[3]); return; }
      // rebite / parafuso de latão com rastro quente
      c.rotate(ang); for (let i = 1; i <= 4; i++) { c.globalAlpha = .5 - i * .1; R(-6 - i * 5, -2, 5, 3, i < 2 ? '#ffe08a' : '#ff9a2a'); } c.globalAlpha = 1;
      if (v === 'parafuso') { c.rotate(giro4(t, s, 14) - ang); R(-7, -4, 14, 8, INK); R(-6, -3, 12, 6, ACO[3]); for (let i = -5; i < 5; i += 3) R(i, -3, 1, 6, ACO[1]); R(4, -5, 4, 10, INK); R(5, -4, 2, 8, ACO[2]); return; }
      R(-6, -4, 10, 8, INK); R(-5, -3, 8, 6, OURO[2]); R(-5, -3, 8, 2, OURO[3]); R(4, -6, 5, 12, INK); R(5, -5, 3, 10, OURO[3]); R(5, -5, 1, 4, OURO[4]); R(-4, 1, 6, 1, OURO[1]);
    }
  };

  // ======================================================================
  // CHÃO: bobina de Tesla (minas), coluna de Tesla e braço-sanfona (colunas), onda de curto-circuito
  // ======================================================================
  function tesla(h, chao, t, alt, lite, sobe) { // bobina de cobre sobe do chão e solta raios dentro da área [x-r, x+r] x [chao-alt, chao]
    const x0 = h.x - h.r, w = h.r * 2, cx = h.x, topo = chao - alt * sobe, f = Q(t, 18);
    const bw = Math.max(10, Math.round(w * .3)), bt = Math.max(chao - alt * .55, topo + 14);
    R(cx - bw / 2 - 4, chao - 8, bw + 8, 8, INK); R(cx - bw / 2 - 3, chao - 7, bw + 6, 6, ACO[1]); // base
    for (let y = chao - 8; y > bt; y -= 3) { R(cx - bw / 2 - 1, y - 3, bw + 2, 3, INK); R(cx - bw / 2, y - 2, bw, 2, ((chao - y) / 3) % 2 < 1 ? COBRE[2] : COBRE[1]); } // enrolamento de cobre
    R(cx - bw / 2 - 3, bt - 7, bw + 6, 7, INK); R(cx - bw / 2 - 2, bt - 6, bw + 4, 5, ACO[3]); R(cx - bw / 2 - 2, bt - 6, bw + 4, 1, ACO[4]); // topo
    for (let k = 0; k < (lite ? 2 : 4); k++) { const tx = x0 + 4 + hsh(f + k * 7 + h.x) * (w - 8), ty = topo + hsh(f * 3 + k + h.x) * (bt - topo) * .5; raio(cx, bt - 6, tx, ty, f * 5 + k + h.x, k % 2 ? '#5ac8ff' : '#e8fcff', 2); }
    c.globalAlpha = .25 + .2 * (f % 2); R(x0, topo, w, chao - topo, '#5ac8ff'); c.globalAlpha = 1;
    R(cx - 2, bt - 10, 4, 4, '#ffffff');
  }
  function colTesla(h, b, t, idade) { tesla(h, b.chao, t, b.alt, false, clamp(idade / .1, 0, 1)); }
  function sanfonaChao(h, b, t, idade) { // a tampa do chão abre e o braço-sanfona sobe com a garra fechada
    const sobe = clamp(idade / .1, 0, 1), topo = b.chao - b.alt * sobe, cx = h.x, w = b.w;
    R(cx - w / 2, b.chao - 5, w, 5, INK); R(cx - w / 2 + 2, b.chao - 4, w / 2 - 4, 3, '#e8c020'); R(cx + 2, b.chao - 4, w / 2 - 4, 3, '#22252a'); // a tampa listrada aberta
    for (let y = b.chao - 6, i = 0; y > topo + 34; y -= 8, i++) { const s = i % 2 ? w * .34 : w * .46; R(cx - s / 2 - 1, y - 7, s + 2, 8, INK); R(cx - s / 2, y - 6, s, 6, i % 2 ? ACO[1] : ACO[2]); R(cx - s / 2, y - 6, s, 1, ACO[3]); }
    const gw = w * .9; placa(cx - gw / 2, topo + 14, gw, 20, OURO, { riv: true }); // pulso dourado
    R(cx - gw / 2, topo, gw * .3, 16, INK); R(cx - gw / 2 + 1, topo + 1, gw * .3 - 2, 14, ACO[3]); R(cx + gw / 2 - gw * .3, topo, gw * .3, 16, INK); R(cx + gw / 2 - gw * .3 + 1, topo + 1, gw * .3 - 2, 14, ACO[3]); // garra fechada
    R(cx - 3, topo + 4, 6, 10, INK); R(cx - 2, topo + 5, 4, 8, ACO[4]);
    if (idade < .25) for (let i = 0; i < 6; i++) { const k = idade / .25; R(cx - w / 2 + hsh(i + h.x) * w, b.chao - 6 - k * 40 * hsh(i * 3 + h.x), 3, 3, i % 2 ? '#ffe08a' : '#ffffff'); }
  }
  function cristaTesla(h, cx, dir, chao, t) { // onda de curto-circuito: arcos azuis rasantes que correm pelo chão (26 x 58)
    const f = Q(t, 18); for (let k = 0; k < 3; k++) raio(cx - dir * 10 + k * 3 * dir, chao - 2, cx + dir * 4 - k * 2 * dir, chao - 56 + k * 10, f * 7 + k + Math.round(h.r), k ? '#5ac8ff' : '#e8fcff', 2);
    c.globalAlpha = .3; R(cx - 13, chao - 58, 26, 58, '#5ac8ff'); c.globalAlpha = 1; R(cx - 13, chao - 3, 26, 3, '#bff6ff');
  }
  function registrar() { // os desenhos entram nos mesmos lugares onde moram os do capítulo 1
    const G = window.Golpes, GC = window.GolpesChefes, I = window.Impactos;
    if (G?.CHAO_ESTILO && !G.CHAO_ESTILO.tesla) G.CHAO_ESTILO.tesla = (h, chao, t, alt, lite) => { if (X) { c = X; if (h.__tz == null) h.__tz = t; tesla(h, chao, t, alt, lite, clamp((t - h.__tz) / .12, 0, 1)); } };
    if (G?.CRISTA && !G.CRISTA.tesla) G.CRISTA.tesla = (h, cx, dir, chao, t) => { if (X) { c = X; cristaTesla(h, cx, dir, chao, t); } };
    if (GC?.PILAR && !GC.PILAR.tesla) { GC.PILAR.tesla = (h, b, t, idade) => { if (X) { c = X; colTesla(h, b, t, idade); } }; GC.PILAR.sanfona = (h, b, t, idade) => { if (X) { c = X; sanfonaChao(h, b, t, idade); } }; if (GC.COR_AVISO) { GC.COR_AVISO.tesla = '#8ae0ff'; GC.COR_AVISO.sanfona = '#ffd24a'; } }
    if (GC?.TIROS && !GC.TIROS.dourado) GC.TIROS.dourado = { enemyBullet: (s, t) => { if (X) { c = X; TIRO.enemyBullet(s, t); } } };
    if (GC?.PONTA) GC.PONTA.dourado = [74, 96];
    if (GC?.EFEITO && !GC.EFEITO.dourado) GC.EFEITO.dourado = EFEITO;
    for (const [slug, d] of Object.entries(DEFS)) { if (d === DEFS.dourado1 || d.__reg) continue; d.__reg = true; const ef = KIT[slug].efeito;
      if (GC?.TIROS && d.tiro) GC.TIROS[ef] = { enemyBullet: (s2, t) => { if (X) { c = X; c.imageSmoothingEnabled = false; d.tiro(s2, t, U); } } };
      if (GC?.PONTA) GC.PONTA[ef] = d.ponta || [40, 60];
      if (GC?.EFEITO) GC.EFEITO[ef] = efeitoCom(d.faisca || [KIT[slug].cor, '#ffffff'], d.fumo || '#b8b4ac');
      if (I?.TEMAS) I.TEMAS[ef] = d.tema || { cor: KIT[slug].cor, clara: '#ffffff', escura: '#1a1410', pecas: ['faisca', 'pedra', 'faisca'] };
      for (const [nome, f] of Object.entries(d.chao || {})) if (G?.CHAO_ESTILO) G.CHAO_ESTILO[nome] = (h, chao, t, alt, lite) => { if (X) { c = X; if (h.__tz == null) h.__tz = t; f(h, chao, t, alt, lite, clamp((t - h.__tz) / .12, 0, 1), U); } };
      for (const [nome, f] of Object.entries(d.crista || {})) if (G?.CRISTA) G.CRISTA[nome] = (h, cx, dir, chao, t) => { if (X) { c = X; f(h, cx, dir, chao, t, U); } };
      for (const [nome, f] of Object.entries(d.pilar || {})) if (GC?.PILAR) { GC.PILAR[nome] = (h, b, t, idade) => { if (X) { c = X; f(h, b, t, idade, U); } }; if (GC.COR_AVISO) GC.COR_AVISO[nome] = d.corAviso || KIT[slug].cor; }
      for (const [nome, pal] of Object.entries(d.cores || {})) if (G?.COR && !G.COR[nome]) G.COR[nome] = pal; }
    if (I?.TEMAS && !I.TEMAS.dourado) I.TEMAS.dourado = { cor: '#ffd24a', clara: '#fff6c0', escura: '#3a2a0a', pecas: ['faisca', 'pedra', 'faisca'] };
  }
  // efeitos no corpo do robô (golpes-chefes.js chama: carga, veCarga, solta, vePos, rastro)
  const pega = (m, o) => { if (m.p.length > 60) m.p.shift(); const p = Object.assign({ vx: 0, vy: 0, g: 0, ar: 1, vida: .5, s: 2, giro: Math.random() * 6 }, o); p.max = p.vida; m.p.push(p); };
  const EFEITO = {
    carga(m, e, g, k, dt, face, L) { m.ac = (m.ac || 0) + dt * (L ? 8 : 26); while (m.ac >= 1) { m.ac--; const an = Math.random() * TAU, r = 30 + Math.random() * 20, x = g.mao.x + Math.cos(an) * r, y = g.mao.y + Math.sin(an) * r * .7; pega(m, { tipo: 'estrela', x, y, vx: (g.mao.x - x) * 2.4, vy: (g.mao.y - y) * 2.4, vida: .4, cor: Math.random() < .5 ? '#bff6ff' : '#ffe08a' }); } },
    veCarga(e, g, k, t, face, L, camada) { if (camada !== 'frente' || !X) return; c = X; const r = 3 + Math.round(k * 6); c.globalAlpha = .3 + .3 * Math.abs(Math.sin(t * 18)); R(g.mao.x - r - 3, g.mao.y - r - 3, (r + 3) * 2, (r + 3) * 2, '#5ac8ff'); c.globalAlpha = 1; brilhoQ(g.mao.x, g.mao.y, r, '#e8fcff'); },
    solta(m, e, g, face, L) { for (let i = 0; i < (L ? 2 : 5); i++) pega(m, { tipo: 'brasa', x: g.mao.x, y: g.mao.y, vx: face * (60 + Math.random() * 140), vy: -60 - Math.random() * 120, g: 520, vida: .6, chao: 1 }); for (let i = 0; i < (L ? 1 : 3); i++) pega(m, { tipo: 'fumo', x: g.mao.x - face * 8, y: g.mao.y - 4, vx: -face * 20, vy: -30, s: 3, vida: .7, cor: '#e4e0d8' }); },
    vePos(e, g, k, t, face) { if (!X || k > .6) return; c = X; brilhoQ(g.mao.x + face * 6, g.mao.y, Math.round(9 * (1 - k)) + 2, '#ffe08a'); R(g.mao.x + face * 6 - 2, g.mao.y - 2, 4, 4, '#ffffff'); },
    rastro(m, e, g, dt, L, face) { const d = e.dashDir || face; m.ac = (m.ac || 0) + dt * (L ? 10 : 30); while (m.ac >= 1) { m.ac--; pega(m, Math.random() < .5 ? { tipo: 'brasa', x: e.x - d * 10 + (Math.random() - .5) * 30, y: FLOOR - 3, vx: -d * (40 + Math.random() * 80), vy: -40 - Math.random() * 80, g: 500, vida: .4, chao: 1 } : { tipo: 'fumo', x: e.x - d * 44, y: e.y - 120, vx: -d * 60, vy: -20, s: 4, vida: .6, cor: '#b8b4ac' }); } }
  };

  function efeitoCom([c1, c2], fumo) { // os mesmos efeitos do corpo, nas cores de cada vilão
    return {
      carga(m, e, g, k, dt, face, L) { m.ac = (m.ac || 0) + dt * (L ? 8 : 24); while (m.ac >= 1) { m.ac--; const an = Math.random() * TAU, r = 28 + Math.random() * 20, x = g.mao.x + Math.cos(an) * r, y = g.mao.y + Math.sin(an) * r * .7; pega(m, { tipo: 'estrela', x, y, vx: (g.mao.x - x) * 2.4, vy: (g.mao.y - y) * 2.4, vida: .4, cor: Math.random() < .5 ? c1 : c2 }); } },
      veCarga(e, g, k, t, face, L, camada) { if (camada !== 'frente' || !X) return; c = X; const r = 3 + Math.round(k * 6); c.globalAlpha = .25 + .3 * Math.abs(Math.sin(t * 18)); R(g.mao.x - r - 3, g.mao.y - r - 3, (r + 3) * 2, (r + 3) * 2, c1); c.globalAlpha = 1; brilhoQ(g.mao.x, g.mao.y, r, c2); },
      solta(m, e, g, face, L) { for (let i = 0; i < (L ? 2 : 5); i++) pega(m, { tipo: 'brasa', x: g.mao.x, y: g.mao.y, vx: face * (60 + Math.random() * 140), vy: -60 - Math.random() * 120, g: 520, vida: .6, chao: 1 }); for (let i = 0; i < (L ? 1 : 3); i++) pega(m, { tipo: 'fumo', x: g.mao.x - face * 8, y: g.mao.y - 4, vx: -face * 20, vy: -30, s: 3, vida: .7, cor: fumo }); },
      vePos(e, g, k, t, face) { if (!X || k > .6) return; c = X; brilhoQ(g.mao.x + face * 6, g.mao.y, Math.round(9 * (1 - k)) + 2, c1); R(g.mao.x + face * 6 - 2, g.mao.y - 2, 4, 4, '#ffffff'); },
      rastro(m, e, g, dt, L, face) { const d = e.dashDir || face; m.ac = (m.ac || 0) + dt * (L ? 10 : 28); while (m.ac >= 1) { m.ac--; pega(m, Math.random() < .5 ? { tipo: 'brasa', x: e.x - d * 10 + (Math.random() - .5) * 30, y: FLOOR - 3, vx: -d * (40 + Math.random() * 80), vy: -40 - Math.random() * 80, g: 500, vida: .4, chao: 1 } : { tipo: 'fumo', x: e.x - d * 30, y: e.y - g.alto * .6, vx: -d * 60, vy: -20, s: 4, vida: .6, cor: fumo }); } }
    };
  }
  // ======================================================================
  // CHEFE GENÉRICO: o desenho de cada máquina (origens/gente.js) no tamanho da luta, com carga, investida e troca de fase
  // ======================================================================
  function chefeGenerico(ctx, x, y, o = {}) {
    c = ctx; const e = chefe, t = +o.frame || 0, fz = e?.phase || 1, est = e?.state || '', prep = est === 'windup', atira = est === 'firing', corre = est === 'dashing' || !!o.dash, troca = est === 'phaseChange', face = o.facing < 0 ? -1 : 1, sc = def.escala || 1.3, cor = KIT[skin.slug].cor;
    const P2 = def.ponta || [40, 60], mx = Math.round(x + face * P2[0]), my = Math.round(y - P2[1]);
    if (corre) { c.save(); for (let i = 1; i <= 3; i++) { c.globalAlpha = .22 - i * .05; try { window.Art.drawCharacter(ctx, def.arte, x - (e?.dashDir || face) * i * 18, y, { ...o, scale: sc, moving: true, hit: false, attack: false }); } catch (x2) {} } c.restore(); }
    c.save(); try { window.Art.drawCharacter(ctx, def.arte, x, y + (prep ? Math.round(Math.sin(t * 30)) : 0), { ...o, scale: sc, moving: o.moving || corre, attack: prep || atira || !!o.attack, attackProgress: prep ? .25 : atira ? .9 : o.attackProgress, fumaca: fz >= 3 || corre, nucleo: fz - 1, emotion: fz >= 3 ? 'angry' : o.emotion }); } catch (x2) {} c.restore();
    c.save(); c.imageSmoothingEnabled = false;
    if (prep) { const k = clamp(1 - (e?.stateTimer || 0) / (e?.windupDuration || 1), 0, 1), r = 3 + Math.round(k * 6); c.globalAlpha = .45 + .4 * Math.sin(t * 30); brilhoQ(mx, my, r + 3, cor); brilhoQ(mx, my, r, '#ffffff'); c.globalAlpha = 1; }
    if (atira && (Number(o.attackProgress) || 0) < .5) { brilhoQ(mx + face * 4, my, 8, cor); brilhoQ(mx + face * 4, my, 4, '#ffffff'); }
    if (fz >= 2 && Q(t, 10) % 4 === 0) { const sx = x + (hsh(Q(t, 10)) - .5) * 40, sy = y - (def.alto || 120) * (.3 + hsh(Q(t, 10) + 3) * .5); brilhoQ(sx, sy, 3, '#bff6ff'); R(sx - 1, sy - 1, 2, 2, '#ffffff'); }
    if (troca) for (let i = 0; i < 8; i++) { const an = i / 8 * TAU + t * 3; brilhoQ(x + Math.cos(an) * 56, y - (def.alto || 120) * .55 + Math.sin(an) * 60, 2, i % 2 ? cor : '#ffffff'); }
    c.restore();
  }

  // ======================================================================
  // ARENA: Salão da Feira de Ciências da Universidade do Cacau, 1985
  // ======================================================================
  let arenaT0 = 0;
  const PLAT = [[-350, 384, 155], [-155, 320, 150], [35, 256, 150], [225, 320, 145]]; // as mesmas plataformas da arena do Reeis (world.js)
  const PUBLICO = Array.from({ length: 64 }, (_, i) => ({ fila: i % 4, x: Math.floor(i / 4) * 64 + (i % 4) * 16 + hsh(i) * 10, pele: ['#f0c8a0', '#c68a5e', '#8a5a3a', '#5a3a22', '#e0b088'][(hsh(i * 3) * 5) | 0], roupa: ['#c83a2a', '#3a6ab8', '#e8c020', '#5a9a4a', '#f2efe6', '#8a4ab8', '#e87a2a'][(hsh(i * 7) * 7) | 0], cabelo: ['#16100c', '#3a2414', '#6a4a2a', '#c8a050', '#1a1a1a'][(hsh(i * 11) * 5) | 0], fala: hsh(i * 13) }));
  function fase() { return chefe?.phase || 1; }
  function plataformas() { return (window.ArenaC1Info?.plataformas(skin?.kit) || window.WorldData?.arenaPlatforms?.[skin?.kit]) || PLAT; }
  function limites() { return (window.ArenaC1Info?.limites(skin?.kit) || window.WorldData?.arenaBounds?.[skin?.kit]) || [-430, 430]; }
  function desenharFundo(ctx, camera, time, arena) {
    if (!skin) return false; X = ctx; c = ctx; registrar();
    if (def && def.fundo !== fundoDourado) { const home = arena?.homeX ?? (camera + W / 2); c.save(); c.imageSmoothingEnabled = false; try { def.fundo(U, camera, time, home, fase(), arena); } finally { c.restore(); } return true; }
    return fundoDourado(ctx, camera, time, arena);
  }
  function fundoDourado(ctx, camera, time, arena) {
    const t = time, home = arena?.homeX ?? (camera + W / 2), fz = fase(), pnc = fz >= 2;
    c.save(); c.imageSmoothingEnabled = false;
    // PAREDE (paralaxe .3): verde-água institucional com faixa de azulejo, janelões com persiana e luz da tarde
    const ox = -(camera - (home - W / 2)) * .3;
    R(0, 0, W, H, '#8fb8a8'); for (let y = 0; y < 230; y += 6) R(0, y, W, 3, 'rgba(255,255,255,.035)');
    R(0, 0, W, 34, '#6a8a7e'); R(0, 34, W, 4, '#4a6a5e'); // forro
    for (let i = -1; i < 7; i++) { const x = Math.round(ox + i * 190 + 30); // janelões
      R(x - 4, 50, 128, 156, '#3a2a1a'); R(x, 54, 120, 148, '#ffe6a8'); for (let k = 0; k < 6; k++) R(x, 58 + k * 24, 120, 3, '#c8a868'); R(x + 58, 54, 4, 148, '#3a2a1a'); R(x, 126, 120, 4, '#3a2a1a');
      for (let k = 0; k < 14; k++) R(x, 54 + k * 7, 120, 2, 'rgba(120,90,50,.28)'); // persiana meio baixada
      c.globalAlpha = .1; for (let k = 0; k < 10; k++) R(x + 20 + k * 6 + (k * 7) % 11, 206 + k * 18, 92 - k * 4, 18, '#fff2c0'); c.globalAlpha = 1; } // facho de luz da tarde
    for (let i = 0; i < 24; i++) { const k = (t * .03 + hsh(i)) % 1; c.globalAlpha = .5; R(Math.round(ox * .5 + hsh(i * 5) * W), 60 + k * 200, 2, 2, '#fff6d8'); } c.globalAlpha = 1; // poeirinha na luz
    R(0, 206, W, 40, '#e8e0cc'); for (let x = Math.round(ox % 16) - 16; x < W; x += 16) { R(x, 206, 15, 19, (x / 16 | 0) % 2 ? '#d8ccb0' : '#c8bc9e'); R(x, 225, 15, 20, (x / 16 | 0) % 2 ? '#c8bc9e' : '#d8ccb0'); } // azulejo
    // FAIXA da feira
    const fx = Math.round(W / 2 + ox * .4); for (const s of [-1, 1]) R(fx + s * 214 - 1, 38, 2, 34, '#3a2a1a'); R(fx - 216, 70, 432, 26, '#5a1410'); R(fx - 214, 72, 428, 22, '#c83a2a'); R(fx - 214, 72, 428, 2, '#e86a4a'); R(fx - 214, 92, 428, 2, '#8a2418');
    texto('I FEIRA DE CIÊNCIAS · UNIVERSIDADE DO CACAU · 1985', fx, 77, 2, '#fff6dc');
    // bandeirolas
    for (let i = 0; i < 40; i++) { const x = Math.round(((ox * 1.3 + i * 26) % (W + 52)) - 26), y = 44 + Math.round(Math.sin(i * .9) * 3 + Math.sin(t * 2 + i) * 1), cor = ['#e8c020', '#c83a2a', '#3a6ab8', '#5a9a4a', '#f2efe6'][i % 5]; for (let k = 0; k < 6; k++) R(x + k, y + k, 12 - k * 2, 1, cor); } R(0, 43, W, 1, '#3a2a1a');
    // ARQUIBANCADA (paralaxe .55) com o público de 1985
    const o55 = -(camera - (home - W / 2)) * .55;
    for (let f = 0; f < 4; f++) { const y = 250 + f * 24; R(0, y + 14, W, 10, f % 2 ? '#8a5a2a' : '#9a6a32'); R(0, y + 14, W, 2, '#c8904a'); R(0, y + 22, W, 2, '#5a3a1a'); }
    for (const p of PUBLICO) { const x = Math.round(((p.x * 1.6 + o55) % (W + 80) + W + 80) % (W + 80) - 40), y = 252 + p.fila * 24, sobe = pnc && p.fala > .45 ? 4 : 0, b = Math.round(Math.sin(t * (pnc ? 9 : 3) + p.x) * (pnc ? 2 : 1));
      R(x - 6, y - 4 - sobe + b, 12, 16, p.roupa); R(x - 6, y - 4 - sobe + b, 12, 2, 'rgba(255,255,255,.25)'); R(x - 4, y - 14 - sobe + b, 9, 10, p.pele); R(x - 5, y - 16 - sobe + b, 11, 4, p.cabelo); R(x + 1, y - 10 - sobe + b, 2, 2, '#1a1008');
      if (pnc && p.fala > .7) { R(x - 9, y - 22 - sobe + b - (Q(t, 6) % 2) * 2, 3, 10, p.pele); R(x + 7, y - 22 - sobe + b - ((Q(t, 6) + 1) % 2) * 2, 3, 10, p.pele); } // braços pra cima no susto
      else if (p.fala > .9 && Q(t * .5 + p.x, 1) % 5 === 0) { R(x - 9, y - 6 + b, 4, 3, '#2a2a2a'); if (Q(t, 10) % 7 === 0) brilhoQ(x - 8, y - 6 + b, 5, '#ffffff'); } } // flash de câmera
    // ESTANDES (paralaxe .8)
    const o8 = -(camera - (home - W / 2)) * .8 + W / 2;
    estande(o8 - 520, 'VULCÃO', t, 0); estande(o8 - 320, 'VAN DE GRAAFF', t, 1); estande(o8 + 250, 'BOMBA SOLAR · E. SANTOS', t, 2); estande(o8 + 470, 'QUÍMICA', t, 3);
    jurados(o8 - 70, t, pnc);
    // CHÃO de taco encerado (mundo)
    R(0, FLOOR - 64, W, 6, '#4a2e14'); R(0, FLOOR - 58, W, 58, '#b07840');
    for (let y = FLOOR - 58, r = 0; y < FLOOR; y += 7, r++) for (let x = ((r % 2) * 24 - camera % 48) - 48; x < W; x += 48) { R(x, y, 47, 6, r % 2 ? '#a06a36' : '#bc844a'); R(x, y, 47, 1, '#d0985a'); }
    c.globalAlpha = .18; for (let i = 0; i < 8; i++) R(((i * 140 - camera * 1) % (W + 140) + W + 140) % (W + 140) - 70, FLOOR - 52 + (i % 3) * 14, 60, 3, '#fff2c0'); c.globalAlpha = 1; // reflexo da janela no taco
    R(0, FLOOR, W, H - FLOOR, '#5a3a1a'); for (let x = -camera % 32 - 32; x < W; x += 32) R(x, FLOOR + 8, 30, 2, '#4a2e14'); R(0, FLOOR, W, 3, '#2a1a0a');
    // fio do robô colado no chão com fita
    { const x0 = home - 430 - camera; for (let x = x0; x < x0 + 860; x += 4) R(x, FLOOR - 6 + Math.round(Math.sin(x * .05) * 1), 4, 2, '#22252a'); for (let x = x0 + 40; x < x0 + 860; x += 120) R(x, FLOOR - 8, 8, 6, '#c8c0a8'); }
    // FIM DA ARENA: corda de isolamento com pedestais dourados nas bordas
    for (const bx of [home - 430, home + 430]) { const x = Math.round(bx - camera); R(x - 4, FLOOR - 58, 8, 58, INK); R(x - 3, FLOOR - 57, 6, 56, OURO[2]); R(x - 3, FLOOR - 57, 2, 56, OURO[3]); R(x - 7, FLOOR - 62, 14, 6, INK); R(x - 6, FLOOR - 61, 12, 4, OURO[3]); R(x - 8, FLOOR - 4, 16, 4, INK); }
    // PLATAFORMAS: praticáveis de palco com saia de pano e lâmpadas de ribalta
    for (const [px0, py, pw] of plataformas()) { const x = Math.round(home + px0 - camera); if (x > W + 10 || x + pw < -10) continue;
      for (const lx of [8, pw - 16]) { R(x + lx, py, 8, FLOOR - py, INK); R(x + lx + 1, py, 6, FLOOR - py, ACO[1]); for (let y = py + 30; y < FLOOR - 8; y += 18) linha(x + lx + 1, y, x + lx + 7, y + 12, ACO[2], 1); } // cavaletes de ferro
      R(x - 2, py - 2, pw + 4, 10, INK); R(x, py, pw, 6, '#8a5a2a'); R(x, py, pw, 2, '#c8904a'); for (let k = 12; k < pw; k += 28) R(x + k, py + 1, 1, 5, '#5a3a1a'); // tampo
      R(x, py + 8, pw, 22, '#7a1a14'); for (let k = 0; k < pw; k += 8) { R(x + k, py + 8, 4, 22, '#9a2a1e'); R(x + k, py + 28, 6, 3, '#e8c020'); } // saia de veludo com franja
      for (let k = 10; k < pw - 6; k += 24) { const on = (Q(t, 5) + k) % 3 > 0 || !pnc; R(x + k, py - 6, 6, 5, INK); R(x + k + 1, py - 5, 4, 3, on ? '#fff0a0' : '#5a4a2a'); if (on) { c.globalAlpha = .18; R(x + k - 4, py - 16, 14, 10, '#fff0a0'); c.globalAlpha = 1; } } }
    // TETO: luminárias fluorescentes; na fase 3 uma balança e pisca, e a sirene vermelha gira
    for (let i = -1; i < 6; i++) { const x = Math.round(-(camera - (home - W / 2)) * .9 % 220 + i * 220 + 60), solta = fz >= 3 && i === 2, ang = solta ? Math.sin(t * 2.2) * .35 : 0, on = !(fz >= 2 && (Q(t, 9) + i * 3) % 13 === 0);
      c.save(); c.translate(x + 50, 0); c.rotate(Math.round(ang / (Math.PI / 24)) * Math.PI / 24); R(-1, 0, 2, 58, '#2a2a2a'); R(-52, 58, 104, 10, INK); R(-50, 60, 100, 6, on ? '#f4fbff' : '#5a6470'); R(-50, 60, 100, 2, '#ffffff'); c.restore();
      if (on) { c.globalAlpha = .07; for (let k = 0; k < 5; k++) R(x - k * 10, 70 + k * 30, 100 + k * 20, 30, '#e8f6ff'); c.globalAlpha = 1; } }
    if (fz >= 3) { const sx = Math.round(W / 2 + o55 * .2), on = Q(t, 8) % 2; R(sx - 8, 46, 16, 10, INK); R(sx - 6, 47, 12, 8, on ? '#ff3a2a' : '#8a1a14'); if (on) { c.globalAlpha = .12; const a = Q(t, 8) % 4; for (let k = 0; k < 6; k++) R(sx + (a < 2 ? 1 : -1) * k * 40 - 20, 56 + k * 20, 40, 20, '#ff3a2a'); c.globalAlpha = 1; } }
    c.restore();
    return true;
  }
  function estande(x, nome, t, tipo) { x = Math.round(x); if (x < -200 || x > W + 200) return; const y = 330;
    R(x - 64, y, 128, 6, INK); R(x - 62, y + 1, 124, 4, '#e8e0cc'); R(x - 60, y + 6, 120, 44, '#3a6ab8'); for (let k = 0; k < 120; k += 10) R(x - 60 + k, y + 6, 5, 44, '#2a5aa8'); // mesa com toalha azul
    R(x - 46, y - 92, 92, 56, INK); R(x - 44, y - 90, 88, 52, '#f2efe6'); texto(nome, x, y - 86, 1, '#2a1a0a'); R(x - 40, y - 78, 80, 1, '#c8c0a8'); // cartaz
    for (let k = 0; k < 5; k++) R(x - 38, y - 72 + k * 6, 30 + (k * 13) % 40, 2, '#a8a094');
    if (tipo === 0) { const erup = Q(t, 6) % 9 < 2; for (let k = 0; k < 6; k++) R(x - 22 + k * 3, y - 6 - k * 5, 44 - k * 6, 6, k > 3 ? '#8a4a2a' : '#6a3a1a'); R(x - 4, y - 32, 8, 4, '#ff6a1a'); if (erup) for (let k = 0; k < 5; k++) R(x - 6 + k * 3, y - 40 - (Q(t, 12) % 5) * 3 - k * 2, 3, 3, k % 2 ? '#ff9a2a' : '#ffe08a'); }
    if (tipo === 1) { R(x - 3, y - 40, 6, 40, ACO[2]); const d = [[20, 0], [24, 4], [26, 8], [24, 14], [20, 18]]; for (const [w, dy] of d) { R(x - w / 2 - 1, y - 64 + dy, w + 2, 6, INK); R(x - w / 2, y - 63 + dy, w, 5, ACO[3]); } R(x - 6, y - 60, 4, 3, '#ffffff'); if (Q(t, 10) % 4 === 0) raio(x + 12, y - 54, x + 40, y - 20, Q(t, 10), '#bff6ff', 1); }
    if (tipo === 2) { R(x - 40, y - 26, 34, 4, INK); R(x - 39, y - 25, 32, 2, '#2a4a8a'); for (let k = 0; k < 4; k++) R(x - 38 + k * 8, y - 25, 1, 2, '#8ab0e8'); R(x - 24, y - 22, 2, 22, ACO[1]); // placa solar
      R(x, y - 20, 18, 20, INK); R(x + 1, y - 19, 16, 18, '#5a9a4a'); R(x + 18, y - 14, 18, 4, ACO[1]); for (let k = 0; k < 4; k++) { const q = (t * 2 + k / 4) % 1; R(x + 36, y - 10 + q * 12, 3, 3, '#5ac8e8'); } R(x + 30, y - 2, 20, 2, '#5ac8e8'); // bomba d'água funcionando
      R(x + 40, y - 60, 22, 14, '#e8c020'); texto('1º', x + 51, y - 57, 2, '#7a1a14'); } // fitinha de primeiro lugar
    if (tipo === 3) for (let k = 0; k < 3; k++) { const fx = x - 30 + k * 26, cor = ['#5ae85a', '#ff4aa0', '#5ac8ff'][k]; R(fx - 7, y - 22, 14, 22, INK); R(fx - 6, y - 14, 12, 13, cor); R(fx - 3, y - 30, 6, 9, INK); R(fx - 2, y - 29, 4, 8, 'rgba(220,240,250,.7)'); const q = (t * 1.5 + k / 3) % 1; R(fx - 1 + Math.sin(q * 9) * 2, y - 30 - q * 18, 3, 3, cor); }
  }
  function jurados(x, t, pnc) { x = Math.round(x); if (x < -200 || x > W + 200) return; const y = 340;
    R(x - 90, y, 180, 6, INK); R(x - 88, y + 1, 176, 4, '#8a5a2a'); R(x - 86, y + 6, 172, 36, '#6a4220'); texto('JURADOS', x, y + 14, 2, '#f2c94c');
    for (let i = 0; i < 3; i++) { const jx = x - 56 + i * 56, b = pnc ? Math.round(Math.sin(t * 10 + i) * 2) : 0, pele = ['#e0b088', '#8a5a3a', '#f0c8a0'][i];
      R(jx - 10, y - 30 + b, 20, 30, ['#2a2a30', '#5a3a2a', '#3a4a6a'][i]); R(jx - 3, y - 30 + b, 6, 10, '#f2efe6'); R(jx - 7, y - 46 + b, 14, 15, pele); R(jx - 8, y - 48 + b, 16, 5, ['#8a8a8a', '#16100c', '#c8c8c8'][i]); R(jx + 2, y - 41 + b, 2, 2, '#1a1008');
      if (i === 1) { R(jx - 5, y - 42 + b, 10, 1, '#2a2a2a'); R(jx - 1, y - 43 + b, 2, 3, '#2a2a2a'); } // o Prof. Valdomiro de óculos
      if (pnc) { R(jx - 14, y - 58 + b, 4, 14, pele); R(jx + 10, y - 58 + b, 4, 14, pele); } else { R(jx + 8, y - 26, 12, 14, INK); R(jx + 9, y - 25, 10, 12, '#fff6dc'); texto(String([9, 10, 8][i]), jx + 14, y - 22, 1, '#c83a2a'); } } }
  // FRENTE: confete caindo e o tripé da TV Santa Cruz no canto (sem tampar a luta)
  function frente(ctx, camera, time, arena) {
    if (!skin) return; if (def && def.frente !== frenteDourado) { c = ctx; X = ctx; if (def.frente) { c.save(); c.imageSmoothingEnabled = false; try { def.frente(U, camera, time, arena?.homeX ?? (camera + W / 2), fase(), arena); } finally { c.restore(); } } return; }
    frenteDourado(ctx, camera, time, arena);
  }
  function frenteDourado(ctx, camera, time, arena) {
    if (!skin) return; c = ctx; const t = time, fz = fase(); c.save(); c.imageSmoothingEnabled = false;
    for (let i = 0; i < 26; i++) { const k = (t * (.08 + hsh(i) * .06) + hsh(i * 3)) % 1, x = Math.round(((hsh(i * 7) * W * 1.4 - camera * 1.15) % (W + 40) + W + 40) % (W + 40) - 20), y = Math.round(k * (FLOOR + 20)) - 10, f = Q(t + i, 6) % 2; R(x, y, f ? 4 : 2, f ? 2 : 4, ['#e8c020', '#c83a2a', '#3a6ab8', '#f2efe6', '#5a9a4a'][i % 5]); }
    const tx = Math.round(30 - ((camera - ((arena?.homeX ?? camera + W / 2) - W / 2)) * 1.2)); if (tx > -120 && tx < W) { R(tx, H - 80, 4, 80, '#2a2a2a'); linha(tx + 2, H - 80, tx - 30, H, '#2a2a2a', 3); linha(tx + 2, H - 80, tx + 34, H, '#2a2a2a', 3); R(tx - 26, H - 108, 52, 28, INK); R(tx - 24, H - 106, 48, 24, '#5a5e66'); R(tx + 22, H - 100, 14, 12, INK); R(tx + 24, H - 98, 10, 8, '#2a2a30'); R(tx - 22, H - 104, 22, 4, '#c83a2a'); R(tx - 20, H - 96, 3, 3, Q(t, 2) % 2 ? '#ff3a2a' : '#5a1a10'); texto('TV', tx - 6, H - 92, 1, '#f2efe6'); }
    if (fz >= 3) for (let i = 0; i < 4; i++) { const k = (t * .7 + i / 4) % 1; c.globalAlpha = (1 - k) * .35; R(Math.round(hsh(i) * W), Math.round(60 + k * 60), 30 + k * 30, 14, '#4a4640'); } c.globalAlpha = 1; // fumaça junto do teto
    c.restore();
  }

  // ======================================================================
  // HERÓI: chave inglesa no lugar do papel e fumaça da jetpack no voo
  // ======================================================================
  function tiro(ctx, s, time) {
    if (!skin || s.type === 'reeis' || s.owner !== 'player') return false; c = ctx; const ang = Math.round(((time * 22 + (s.x * .01)) % TAU) / (Math.PI / 2)) * Math.PI / 2;
    c.save(); c.imageSmoothingEnabled = false; c.translate(Math.round(s.x), Math.round(s.y)); c.rotate(ang * Math.sign(s.vx || 1));
    R(-11, -2, 18, 4, INK); R(-10, -1, 16, 2, ACO[3]); R(-10, -1, 16, 1, ACO[4]); R(5, -6, 7, 4, INK); R(5, 2, 7, 4, INK); R(6, -5, 5, 2, ACO[2]); R(6, 3, 5, 2, ACO[2]); R(-13, -3, 4, 6, INK); R(-12, -2, 2, 4, '#c8323a');
    if (s.element === 'electric' || s.charged) { R(12, -1, 3, 2, '#bff6ff'); R(-15, 0, 2, 2, '#5ac8ff'); }
    c.restore(); return true;
  }
  function fumaca(particles, p, dt) { if (!particles || !p) return; const bx = p.x - (p.facing || 1) * 20, by = p.y - 12;
    if (Math.random() < dt * 40 && particles.length < 120) particles.push({ x: bx + (Math.random() - .5) * 6, y: by + 4, vx: (Math.random() - .5) * 50, vy: 120 + Math.random() * 60, life: .42, max: .48, color: ['#8a8a8a', '#a8a8a4', '#6a6a6a', '#c8c4bc'][(Math.random() * 4) | 0], size: Math.random() < .5 ? 6 : 4 });
    if (Math.random() < dt * 22 && particles.length < 120) particles.push({ x: bx + (Math.random() - .5) * 3, y: by + 2, vx: (Math.random() - .5) * 30, vy: 170 + Math.random() * 50, life: .18, max: .48, color: ['#ffe08a', '#ff9a2a', '#e8502a'][(Math.random() * 3) | 0], size: 3 }); }

  DEFS.dourado1 = { kinds: KINDS, aviso: AVISO, golpe: golpeDourado, chefe: chefeDourado, fundo: fundoDourado, frente: frenteDourado };
  // kit de desenho e golpes para os outros vilões (origens/arenas-c1-*.js)
  const U = {
    W, H, FLOOR, TAU, clamp, hsh, Q, INK, OURO, CREME, ACO, COBRE,
    get c() { return c; }, R, placa, linha, raio, brilhoQ, texto, sanfona, giro4,
    get chefe() { return chefe; }, get fase() { return fase(); }, get skin() { return skin; }, plataformas, limites, chefeGenerico, chefeDourado,
    alfa(a, f) { const g = c.globalAlpha; c.globalAlpha = g * a; try { f(); } finally { c.globalAlpha = g; } },
    mao(e, d) { const P2 = (d || def)?.ponta || [40, 60], face = (e.targetX ?? e.x + 1) >= e.x ? 1 : -1; return { x: e.x + face * P2[0], y: e.y - P2[1], face }; },
    fim(e, dur) { e.state = 'firing'; e.stateTimer = dur; return true; }
  };
  // d.herda: a luta nova reaproveita o que o vilão já tinha (sprite, ponta, efeitos) e troca só o que trouxer (arena, golpes...)
  function registrarChefe(slug, kit, d) { if (KIT[slug] && slug === 'dourado1' && !d.herda) return false; KIT[slug] = { ...(d.herda ? KIT[slug] : null), ...kit }; DEFS[slug] = d.herda ? { ...DEFS[slug], ...d } : d; return true; }
  function passo(dt, A, e) { if (skin && def?.passo) try { def.passo(dt, A, e, U); } catch (x) { console.warn('[origens-c1] passo', x); } }
  window.OrigensC1 = Object.freeze({ get skin() { return skin; }, tem: (slug) => !!KIT[slug], iniciar, kinds, golpe, aviso: (k) => def?.aviso?.[k] || AVISO[k] || null, registrarChefe, passo, U, desenhaPlataformas: true,
    desenharChefe, desenharFundo, frente, tiro, fumaca, KIT, _teste: { mira, ponta, forcar: (k) => { forcado = k || null; }, get chefe() { return chefe; } } });
})();
