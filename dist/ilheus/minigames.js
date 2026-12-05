/* Capítulo 3 · Ilhéus — minigames (e as lutas que viram minigame).
   Cada minigame é um objeto { nome, dica, update(dt, inp), draw(c, t), fim } desenhado por cima do jogo.
   inp = { segura: Set('left','right','up','down','a'), aperta: Set(...) } (aperta = só no quadro em que apertou).
   fim vira { ok: true|false } quando acaba. Lutas-minigame (repente) também mexem em vida: opts.ferir(n).
   Tudo pixel desenhado por código. */
(() => {
  'use strict';
  if (window.IlheusMini) return;
  const W = 960, H = 540, TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), ri = (a, b) => Math.floor(rnd(a, b + 1));
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const R = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h)); };
  const px = (c, s, x, y, col, o) => { const f = window.CampanhaCamadas?.kit?.pxText; if (f) f(c, s, x, y, col, o); else { c.fillStyle = col; c.font = `${8 * (o?.s || 1)}px monospace`; c.textAlign = o?.align || 'center'; c.textBaseline = 'top'; c.fillText(s, x, y); } };
  const ator = (c, id, x, y, o = {}) => { try { window.Art.drawCharacter(c, id, x, y, { frame: o.frame || 0, facing: o.facing || 1, grounded: true, ...o }); } catch (e) {} };
  const SETAS = ['left', 'up', 'right', 'down'], DX = { left: -1, right: 1, up: 0, down: 0 }, DY = { up: -1, down: 1, left: 0, right: 0 };
  function seta(c, dir, x, y, s, col, borda = '#1a1008') { // seta pixel de 9x9
    const M = ['....#....', '...###...', '..#####..', '.#######.', '#########', '...###...', '...###...', '...###...', '...###...'];
    for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) { if (M[j][i] !== '#') continue; let a = i - 4, b = j - 4, u, v; if (dir === 'up') { u = a; v = b; } else if (dir === 'down') { u = -a; v = -b; } else if (dir === 'left') { u = b; v = -a; } else { u = -b; v = a; } R(c, x + u * s - s / 2 - 1, y + v * s - s / 2 - 1, s + 2, s + 2, borda); }
    for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) { if (M[j][i] !== '#') continue; let a = i - 4, b = j - 4, u, v; if (dir === 'up') { u = a; v = b; } else if (dir === 'down') { u = -a; v = -b; } else if (dir === 'left') { u = b; v = -a; } else { u = -b; v = a; } R(c, x + u * s - s / 2, y + v * s - s / 2, s, s, col); } }
  const COR_SETA = { left: '#5ac8ff', up: '#8ae07a', right: '#ff6a5a', down: '#ffd24a' };
  function moldura(c, titulo, cor = '#e8c66a') { R(c, 0, 0, W, H, 'rgba(6,8,12,.86)'); R(c, 40, 24, W - 80, H - 48, '#1c1408'); R(c, 44, 28, W - 88, H - 56, '#3a2414'); R(c, 44, 28, W - 88, 4, cor); R(c, 44, H - 32, W - 88, 4, cor); px(c, titulo, W / 2, 40, '#ffe9b0', { s: 3, sombra: '#000' }); }
  function rodape(c, txt) { R(c, 60, H - 68, W - 120, 28, '#1c1408'); px(c, txt, W / 2, H - 60, '#e8d8b0', { s: 2 }); }
  const toque = () => !!window.__ilheusToque;

  /* =====================================================================
     1. A FIAÇÃO DO PAI — gire os fios até a corrente chegar na lâmpada
     ===================================================================== */
  function fiacao() {
    const N = 5, M = 4; // colunas x linhas
    // caminho solução (da bateria na linha 1, coluna -1, até a lâmpada na linha 2, coluna N)
    const cam = [[0, 1], [1, 1], [1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [4, 2]];
    const g = []; for (let y = 0; y < M; y++) { g.push([]); for (let x = 0; x < N; x++) g[y].push({ t: Math.random() < .5 ? 'reto' : 'curva', r: ri(0, 3) }); }
    const lado = (a, b) => (b[0] > a[0] ? 1 : b[0] < a[0] ? 3 : b[1] > a[1] ? 2 : 0); // 0 cima 1 dir 2 baixo 3 esq
    cam.forEach((p, i) => { const a = i === 0 ? [-1, 1] : cam[i - 1], b = i === cam.length - 1 ? [N, 2] : cam[i + 1], e1 = lado(p, a), e2 = lado(p, b); g[p[1]][p[0]].t = (e1 + 2) % 4 === e2 ? 'reto' : 'curva'; g[p[1]][p[0]].sol = [e1, e2]; });
    const ab = (cel) => { const r = cel.r; return cel.t === 'reto' ? [r % 2 === 0 ? 0 : 1, r % 2 === 0 ? 2 : 3] : [r % 4, (r + 1) % 4]; };
    for (const p of cam) g[p[1]][p[0]].r = ri(0, 3);
    let cx = 0, cy = 1, aceso = new Set(), venceu = 0, faisca = 0;
    function corrente() { aceso = new Set(); let x = 0, y = 1, de = 3, n = 0; while (n++ < 40) { if (x < 0 || y < 0 || x >= N || y >= M) return x === N && y === 2; const e = ab(g[y][x]); if (!e.includes(de)) return false; aceso.add(x + ',' + y); const sai = e[0] === de ? e[1] : e[0]; x += sai === 1 ? 1 : sai === 3 ? -1 : 0; y += sai === 2 ? 1 : sai === 0 ? -1 : 0; de = (sai + 2) % 4; } return false; }
    const o = { nome: 'A FIAÇÃO DO PAI', dica: toque() ? 'Setas movem · PAPEL gira o fio' : 'Setas movem · J gira o fio', fim: null,
      update(dt, inp) { if (venceu) { venceu += dt; if (venceu > 1.6) o.fim = { ok: true }; return; } faisca = Math.max(0, faisca - dt);
        for (const k of SETAS) if (inp.aperta.has(k)) { cx = clamp(cx + DX[k], 0, N - 1); cy = clamp(cy + DY[k], 0, M - 1); }
        if (inp.aperta.has('a')) { g[cy][cx].r = (g[cy][cx].r + 1) % 4; faisca = .15; if (corrente()) venceu = .001; } else corrente(); },
      draw(c, t) { moldura(c, 'A FIACAO DO PAI', '#5ac8ff'); const S = 74, x0 = W / 2 - N * S / 2, y0 = 110;
        R(c, x0 - 16, y0 - 16, N * S + 32, M * S + 32, '#22303a'); for (let i = 0; i < 30; i++) R(c, x0 - 10 + hash(i) * (N * S + 20), y0 - 10 + hash(i + 1) * (M * S + 20), 2, 2, '#2e3e4a');
        // bateria e lâmpada
        R(c, x0 - 80, y0 + S * 1 + 16, 56, 42, '#2a2a2a'); R(c, x0 - 76, y0 + S + 20, 48, 34, '#e8c24c'); px(c, '+', x0 - 52, y0 + S + 28, '#1a1a1a', { s: 2 }); R(c, x0 - 24, y0 + S + 35, 24, 6, '#c8a030');
        const luz = venceu > 0; R(c, x0 + N * S, y0 + S * 2 + 35, 24, 6, luz ? '#ffd24a' : '#6a6a6a'); c.fillStyle = luz ? '#fff2a0' : '#5a5a5a'; c.beginPath(); c.arc(x0 + N * S + 46, y0 + S * 2 + 30, 18, 0, TAU); c.fill(); R(c, x0 + N * S + 38, y0 + S * 2 + 46, 16, 10, '#7a7a7a');
        if (luz) { c.save(); c.globalCompositeOperation = 'lighter'; const gr = c.createRadialGradient(x0 + N * S + 46, y0 + S * 2 + 30, 4, x0 + N * S + 46, y0 + S * 2 + 30, 200); gr.addColorStop(0, 'rgba(255,240,160,.7)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(0, 0, W, H); c.restore(); }
        for (let y = 0; y < M; y++) for (let x = 0; x < N; x++) { const X = x0 + x * S, Y = y0 + y * S, cel = g[y][x], on = aceso.has(x + ',' + y); R(c, X + 3, Y + 3, S - 6, S - 6, '#121a20'); R(c, X + 5, Y + 5, S - 10, S - 10, '#1c262e');
          const cor = on ? (Math.sin(t * 20 + x + y) > 0 ? '#8ae8ff' : '#ffffff') : '#b87a3a', m = S / 2;
          for (const e of ab(cel)) { if (e === 0) R(c, X + m - 5, Y + 5, 10, m, cor); if (e === 2) R(c, X + m - 5, Y + m, 10, m - 5, cor); if (e === 3) R(c, X + 5, Y + m - 5, m, 10, cor); if (e === 1) R(c, X + m, Y + m - 5, m - 5, 10, cor); }
          R(c, X + m - 8, Y + m - 8, 16, 16, on ? '#e8f8ff' : '#7a5a2a'); }
        const X = x0 + cx * S, Y = y0 + cy * S, pul = Math.sin(t * 8) > 0 ? '#ffe24a' : '#ffffff'; R(c, X, Y, S, 4, pul); R(c, X, Y + S - 4, S, 4, pul); R(c, X, Y, 4, S, pul); R(c, X + S - 4, Y, 4, S, pul);
        if (faisca) for (let i = 0; i < 6; i++) R(c, X + S / 2 + rnd(-24, 24), Y + S / 2 + rnd(-24, 24), 3, 3, '#ffe24a');
        rodape(c, venceu ? 'A GAVETA DESTRAVOU!' : o.dica); px(c, 'O pai sempre dizia: "antes de mexer no fio, olha o fio."', W / 2, 420, '#c8b898', { s: 2 }); } };
    corrente(); return o;
  }

  /* =====================================================================
     2. ACARAJÉ RELÂMPAGO — os pedidos chegam, aperte as setas na ordem
     ===================================================================== */
  function acaraje() {
    const ING = { left: 'MASSA', up: 'VATAPA', right: 'CAMARAO', down: 'PIMENTA' };
    let pedido = [], i = 0, tempo = 0, lim = 4, feitos = 0, erros = 0, msg = '', msgT = 0, fila = 0;
    const novo = () => { pedido = Array.from({ length: 3 + Math.min(3, Math.floor(feitos / 2)) }, () => SETAS[ri(0, 3)]); i = 0; lim = Math.max(2.4, 4.4 - feitos * .25); tempo = lim; fila = ri(0, 2); }; novo();
    const o = { nome: 'ACARAJÉ RELÂMPAGO', dica: 'Aperte as setas na ordem do pedido!', fim: null,
      update(dt, inp) { msgT = Math.max(0, msgT - dt); if (o.fim) return; tempo -= dt; if (tempo <= 0) { erros++; msg = 'O TURISTA DESISTIU!'; msgT = 1; novo(); }
        for (const k of SETAS) if (inp.aperta.has(k)) { if (k === pedido[i]) { i++; if (i >= pedido.length) { feitos++; msg = 'ACARAJE NO PRATO!'; msgT = .8; novo(); } } else { erros++; msg = 'ERROU O RECHEIO!'; msgT = .8; novo(); } }
        if (feitos >= 6) o.fim = { ok: true }; else if (erros >= 3) o.fim = { ok: false }; },
      draw(c, t) { moldura(c, 'ACARAJE RELAMPAGO', '#ff8a3a');
        // a barraca da Dona Zezé
        R(c, 120, 150, 720, 20, '#e8433a'); for (let k = 0; k < 18; k++) R(c, 120 + k * 40, 150, 20, 20, '#f2efe6'); R(c, 140, 300, 680, 120, '#7a4a2a'); R(c, 140, 300, 680, 8, '#a8744a');
        R(c, 170, 280, 140, 26, '#3a3a3a'); for (let k = 0; k < 7; k++) R(c, 178 + k * 18, 274 + Math.sin(t * 6 + k) * 2, 12, 8, '#e8a83a'); c.fillStyle = 'rgba(255,200,120,.3)'; for (let k = 0; k < 5; k++) c.fillRect(180 + k * 26, 250 - ((t * 30 + k * 9) % 30), 6, 6);
        ator(c, 'c3_zeze', 250, 300, { frame: t, facing: 1, scale: 1.6 });
        // turistas na fila
        for (let k = 0; k < 3; k++) ator(c, ['c3n_turista', 'c3n_taxista', 'c3n_salva'][(k + fila) % 3], 640 + k * 70, 300, { frame: t + k, facing: -1, scale: 1.4 });
        // o pedido
        R(c, 360, 120, 300, 120, '#fff8e8'); R(c, 360, 120, 300, 22, '#c42a1a'); px(c, 'PEDIDO ' + (feitos + 1), 510, 126, '#fff', { s: 2 });
        pedido.forEach((k, j) => { const x = 510 - (pedido.length - 1) * 24 + j * 48; seta(c, k, x, 180, 3, j < i ? '#5a5a5a' : COR_SETA[k]); if (j === i) R(c, x - 14, 206, 28, 3, '#c42a1a'); });
        R(c, 370, 226, 280 * (tempo / lim), 6, tempo / lim < .3 ? '#ff3a2a' : '#5ac85a');
        px(c, 'SETAS: ' + SETAS.map((k) => ING[k]).join(' / '), W / 2, 438, '#c8b898', { s: 1 }); px(c, `FEITOS ${feitos}/6   ERROS ${erros}/3`, W / 2, 456, '#ffe9b0', { s: 2 });
        if (msgT) px(c, msg, W / 2, 256, '#ffe24a', { s: 3, sombra: '#000' }); rodape(c, o.dica); } };
    return o;
  }

  /* =====================================================================
     3. PESCARIA NO PONTAL — segure para subir a boia e mantenha o peixe dentro
     ===================================================================== */
  function pescaria() {
    let boia = 200, vb = 0, peixe = 220, alvo = 220, tt = 0, prog = .25, ok = 0;
    const o = { nome: 'PESCARIA NO PONTAL', dica: toque() ? 'Segure PAPEL para subir a boia' : 'Segure J para subir a boia', fim: null,
      update(dt, inp) { if (o.fim) return; tt += dt; vb += (inp.segura.has('a') || inp.segura.has('up') ? -900 : 700) * dt; vb *= Math.pow(.2, dt); boia = clamp(boia + vb * dt, 0, 300); if (boia === 0 || boia === 300) vb *= -.3;
        if (Math.random() < dt * (1.2 + prog)) alvo = rnd(10, 300); peixe += (alvo - peixe) * dt * (2 + prog * 2) + Math.sin(tt * 9) * 40 * dt;
        const dentro = peixe > boia - 6 && peixe < boia + 74; prog = clamp(prog + (dentro ? .22 : -.16) * dt, 0, 1); ok = dentro;
        if (prog >= 1) o.fim = { ok: true }; else if (prog <= 0) o.fim = { ok: false }; },
      draw(c, t) { moldura(c, 'PESCARIA NO PONTAL', '#5ac8e8');
        R(c, 60, 80, 560, 380, '#5aa8d8'); R(c, 60, 260, 560, 200, '#2a6a9a'); for (let k = 0; k < 20; k++) R(c, 60 + ((k * 60 + t * 20) % 560), 262 + (k % 4) * 40, 24, 2, '#4a8ab8');
        R(c, 60, 230, 220, 40, '#7a5a3a'); for (let k = 0; k < 6; k++) R(c, 70 + k * 36, 270, 8, 190, '#5a3a20'); ator(c, 'daroca', 200, 230, { frame: t, facing: 1, scale: 1.6, attack: true, attackProgress: .4 });
        ator(c, 'c3_netinho', 120, 230, { frame: t + 1, facing: 1, scale: 1.5 }); c.strokeStyle = '#e8e8e8'; c.lineWidth = 1; c.beginPath(); c.moveTo(250, 150); c.quadraticCurveTo(400, 160, 470, 280 + Math.sin(t * 3) * 4); c.stroke(); R(c, 466, 276 + Math.sin(t * 3) * 4, 8, 8, '#e8433a');
        // a barra de pesca
        const X = 700, Y = 90; R(c, X - 6, Y - 6, 72, 392, '#1a1008'); R(c, X, Y, 60, 380, '#1a3a5a'); R(c, X + 4, Y + 4 + boia, 52, 72, ok ? 'rgba(120,255,140,.55)' : 'rgba(255,255,255,.35)');
        const fy = Y + 4 + peixe; R(c, X + 14, fy, 26, 12, '#e8a83a'); R(c, X + 40, fy + 2, 8, 8, '#e8a83a'); R(c, X + 18, fy + 3, 3, 3, '#1a1a1a'); R(c, X + 14, fy + 9, 26, 3, '#c8842a');
        R(c, X + 76, Y, 16, 380, '#1a1008'); R(c, X + 78, Y + 378 - 376 * prog, 12, 376 * prog, prog > .7 ? '#5ae85a' : '#e8c24c');
        rodape(c, o.dica); } };
    return o;
  }

  /* =====================================================================
     4. VÔLEI NA AREIA — dez toques sem deixar a bola cair
     ===================================================================== */
  function volei() {
    let x = 480, vx = 0, bx = 480, by = 120, bvx = 80, bvy = 0, toques = 0, vidas = 3, pausa = 1;
    const o = { nome: 'VÔLEI NA AREIA', dica: 'Setas andam. Fique embaixo da bola!', fim: null,
      update(dt, inp) { if (o.fim) return; const d = (inp.segura.has('right') ? 1 : 0) - (inp.segura.has('left') ? 1 : 0); vx += (d * 420 - vx) * Math.min(1, dt * 12); x = clamp(x + vx * dt, 110, 850);
        if (pausa > 0) { pausa -= dt; return; } bvy += 520 * dt; bx += bvx * dt; by += bvy * dt; if (bx < 90 || bx > 870) { bvx *= -1; bx = clamp(bx, 90, 870); }
        if (bvy > 0 && by > 330 && by < 356 && Math.abs(bx - x) < 46) { by = 330; bvy = -rnd(470, 560); bvx = (bx - x) * 5 + rnd(-140, 140); toques++; if (toques >= 10) o.fim = { ok: true }; }
        if (by > 470) { vidas--; toques = 0; bx = 480; by = 120; bvy = 0; bvx = rnd(-120, 120); pausa = 1; if (vidas <= 0) o.fim = { ok: false }; } },
      draw(c, t) { moldura(c, 'VOLEI NA AREIA', '#e8c24c'); R(c, 60, 70, 840, 300, '#7ac0e8'); R(c, 60, 370, 840, 100, '#e8d29a'); for (let k = 0; k < 40; k++) R(c, 60 + hash(k) * 840, 374 + hash(k + 1) * 90, 3, 2, '#c8b07a');
        R(c, 478, 250, 4, 130, '#f2efe6'); for (let k = 0; k < 6; k++) R(c, 480 - 2, 250 + k * 8, 4, 2, '#3a3a3a');
        ator(c, 'daroca', x, 400, { frame: t * (Math.abs(vx) > 20 ? 1 : 0), facing: vx >= 0 ? 1 : -1, scale: 1.5, moving: Math.abs(vx) > 20 });
        ator(c, 'c3n_voleibol', 760, 400, { frame: t, facing: -1, scale: 1.4 });
        c.fillStyle = '#f8f8f8'; c.beginPath(); c.arc(bx, by, 12, 0, TAU); c.fill(); R(c, bx - 10, by - 2, 20, 3, '#e8c24c'); R(c, bx - 2, by - 10, 3, 20, '#2c6ab8'); c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(bx, 400, 14 * clamp(by / 400, .3, 1), 4, 0, 0, TAU); c.fill();
        px(c, `TOQUES ${toques}/10`, 120, 84, '#1a2a4a', { s: 2, align: 'left' }); for (let k = 0; k < vidas; k++) R(c, 820 - k * 22, 86, 14, 14, '#e8433a'); rodape(c, o.dica); } };
    return o;
  }

  /* =====================================================================
     5. QUEBRA-CACAU — ritmo da colheita (aperte quando o fruto passar na linha)
     ===================================================================== */
  function quebracacau() {
    const bpm = 112, beat = 60 / bpm; const notas = []; for (let i = 0; i < 26; i++) notas.push({ t: 1.5 + i * beat * (i % 5 === 4 ? 1.5 : 1) + (i > 13 ? -.0 : 0), feito: 0 });
    let tt = 0, acertos = 0, erros = 0, msg = '', msgT = 0;
    const o = { nome: 'QUEBRA-CACAU', dica: toque() ? 'PAPEL quando o fruto passar na linha' : 'J quando o fruto passar na linha', fim: null,
      update(dt, inp) { if (o.fim) return; tt += dt; msgT = Math.max(0, msgT - dt);
        if (inp.aperta.has('a')) { const n = notas.find((q) => !q.feito && Math.abs(q.t - tt) < .16); if (n) { n.feito = 1; acertos++; msg = Math.abs(n.t - tt) < .07 ? 'PERFEITO!' : 'BOM!'; msgT = .5; try { window.Roteiro?.sfx?.('tambor'); } catch (e) {} } else { erros++; msg = 'FORA DO RITMO'; msgT = .5; } }
        for (const q of notas) if (!q.feito && tt - q.t > .18) { q.feito = -1; erros++; }
        if (notas.every((q) => q.feito)) o.fim = { ok: acertos >= 18 }; },
      draw(c, t) { moldura(c, 'QUEBRA-CACAU', '#e8b030'); R(c, 60, 80, 840, 380, '#2a4a1a'); for (let k = 0; k < 8; k++) { R(c, 80 + k * 110, 90, 16, 160, '#4a3020'); c.fillStyle = '#3a6a2a'; c.beginPath(); c.ellipse(88 + k * 110, 100, 60, 30, 0, 0, TAU); c.fill(); }
        const LX = 260; R(c, 60, 300, 840, 70, '#5a3a20'); R(c, LX - 3, 290, 6, 90, '#ffe24a');
        for (const q of notas) { if (q.feito === 1) continue; const x = LX + (q.t - tt) * 420; if (x < 40 || x > 920) continue; R(c, x - 14, 318, 28, 34, q.feito === -1 ? '#5a4a3a' : '#e8a020'); R(c, x - 10, 322, 6, 26, '#c88a20'); R(c, x + 4, 322, 6, 26, '#f8c040'); R(c, x - 2, 312, 4, 8, '#3a6a2a'); }
        ator(c, 'daroca', LX - 60, 400, { frame: t, facing: 1, scale: 1.5, attack: msgT > .3, attackProgress: .5 }); ator(c, 'c3_taina', 140, 400, { frame: t + 1, facing: 1, scale: 1.4 });
        px(c, `ACERTOS ${acertos}  (PRECISA 18)   ERROS ${erros}`, W / 2, 420, '#ffe9b0', { s: 2 }); if (msgT) px(c, msg, LX, 250, '#ffe24a', { s: 3, sombra: '#000' }); rodape(c, o.dica); } };
    return o;
  }

  /* =====================================================================
     6. CORRIDA DE JANGADA — desvie das pedras por 30 segundos
     ===================================================================== */
  function jangada() {
    let faixa = 1, y = 1, tt = 0, batidas = 0, inv = 0; const pedras = [];
    const o = { nome: 'CORRIDA DE JANGADA', dica: 'Cima e baixo trocam de faixa. Aguente 30 segundos!', fim: null,
      update(dt, inp) { if (o.fim) return; tt += dt; inv = Math.max(0, inv - dt); if (inp.aperta.has('up')) faixa = Math.max(0, faixa - 1); if (inp.aperta.has('down')) faixa = Math.min(2, faixa + 1); y += (faixa - y) * Math.min(1, dt * 14);
        if (Math.random() < dt * (1.1 + tt / 18)) pedras.push({ x: 980, f: ri(0, 2), tipo: Math.random() < .2 ? 'tronco' : 'pedra' });
        const vel = 300 + tt * 9; for (const p of pedras) { p.x -= vel * dt; if (!p.bateu && Math.abs(p.x - 220) < 40 && Math.abs(p.f - y) < .5 && inv <= 0) { p.bateu = 1; batidas++; inv = 1; } }
        for (let i = pedras.length - 1; i >= 0; i--) if (pedras[i].x < -60) pedras.splice(i, 1);
        if (batidas >= 3) o.fim = { ok: false }; else if (tt >= 30) o.fim = { ok: true }; },
      draw(c, t) { moldura(c, 'CORRIDA DE JANGADA', '#5ac8e8'); R(c, 60, 80, 840, 380, '#2a7ab0'); for (let k = 0; k < 50; k++) R(c, 60 + ((hash(k) * 840 - t * 260 * (1 + hash(k + 1))) % 840 + 840) % 840, 90 + hash(k + 2) * 360, 18, 2, '#5aa8d8');
        const FY = (f) => 150 + f * 110; for (let f = 0; f < 3; f++) R(c, 60, FY(f) + 40, 840, 2, 'rgba(255,255,255,.15)');
        for (const p of pedras) { const yy = FY(p.f); if (p.tipo === 'pedra') { R(c, p.x - 30, yy - 6, 60, 46, '#4a4a52'); R(c, p.x - 22, yy - 12, 40, 20, '#6a6a72'); R(c, p.x - 30, yy + 36, 60, 6, '#e8f4ff'); } else { R(c, p.x - 44, yy + 10, 88, 20, '#5a3a20'); R(c, p.x - 44, yy + 10, 88, 4, '#7a5a3a'); } }
        const yy = 150 + y * 110; if (!(inv > 0 && Math.sin(t * 30) > 0)) { R(c, 160, yy + 20, 130, 18, '#a8844a'); for (let k = 0; k < 6; k++) R(c, 162 + k * 22, yy + 20, 2, 18, '#7a5a2a'); R(c, 220, yy - 60, 4, 82, '#5a3a20'); c.fillStyle = '#f2efe6'; c.beginPath(); c.moveTo(224, yy - 58); c.lineTo(290, yy + 6); c.lineTo(224, yy + 10); c.fill(); ator(c, 'daroca', 200, yy + 22, { frame: 0, facing: 1, scale: 1 }); ator(c, 'c3_mestre_arraia', 250, yy + 22, { frame: t, facing: 1, scale: .9 }); }
        R(c, 60, 470, 840 * Math.min(1, tt / 30), 6, '#ffe24a'); px(c, `${Math.max(0, 30 - Math.floor(tt))}s   BATIDAS ${batidas}/3`, W / 2, 86, '#ffffff', { s: 2 }); rodape(c, o.dica); } };
    return o;
  }

  /* =====================================================================
     7. HACKEAR O DRONE — repita a sequência de luzes (Simon)
     ===================================================================== */
  function hack() {
    let rodada = 0, seq = [], i = 0, fase = 'mostra', tt = 0, erros = 0, aceso = -1, ok = 0;
    const nova = () => { seq.push(SETAS[ri(0, 3)]); i = 0; fase = 'mostra'; tt = -.5; };
    nova(); nova(); nova();
    const o = { nome: 'HACKEAR O DRONE', dica: 'Repita a sequência de luzes com as setas.', fim: null,
      update(dt, inp) { if (o.fim) return; tt += dt; const passo = Math.max(.32, .6 - rodada * .05);
        if (fase === 'mostra') { const k = Math.floor(tt / passo); aceso = tt > 0 && k < seq.length && (tt % passo) < passo * .7 ? SETAS.indexOf(seq[k]) : -1; if (k >= seq.length) { fase = 'vez'; aceso = -1; } return; }
        if (fase === 'ok') { if (tt > .8) { rodada++; if (rodada >= 4) o.fim = { ok: true }; else nova(); } return; }
        for (const k of SETAS) if (inp.aperta.has(k)) { aceso = SETAS.indexOf(k); tt = 0; if (k === seq[i]) { i++; if (i >= seq.length) { fase = 'ok'; tt = 0; } } else { erros++; if (erros >= 3) o.fim = { ok: false }; else { i = 0; fase = 'mostra'; tt = -.6; } } }
        if (tt > .2 && fase === 'vez') aceso = -1; },
      draw(c, t) { moldura(c, 'HACKEAR O DRONE', '#5ae8f8'); R(c, 80, 80, 800, 380, '#0a1a22'); for (let y = 80; y < 460; y += 3) R(c, 80, y, 800, 1, 'rgba(90,232,248,.05)');
        // o drone
        const dx = 480, dy = 170 + Math.sin(t * 2) * 6; R(c, dx - 70, dy - 6, 140, 12, '#3a4a52'); R(c, dx - 30, dy - 20, 60, 40, '#5a6a72'); R(c, dx - 8, dy - 4, 16, 16, aceso >= 0 ? COR_SETA[SETAS[aceso]] : '#1a2a32'); for (const s of [-1, 1]) { R(c, dx + s * 70 - 30, dy - 12, 60, 3, Math.sin(t * 60) > 0 ? '#8a9aa2' : '#5a6a72'); }
        SETAS.forEach((k, j) => { const x = 330 + j * 100; R(c, x - 36, 290, 72, 72, aceso === j ? COR_SETA[k] : '#1a2a32'); R(c, x - 32, 294, 64, 64, aceso === j ? '#ffffff' : '#122028'); seta(c, k, x, 326, 4, aceso === j ? COR_SETA[k] : '#3a5a62'); });
        px(c, fase === 'mostra' ? 'OBSERVE...' : fase === 'ok' ? 'ACESSO PARCIAL OK' : 'SUA VEZ', W / 2, 250, fase === 'ok' ? '#5ae85a' : '#5ae8f8', { s: 2 }); px(c, `CAMADA ${rodada + 1}/4   ERROS ${erros}/3`, W / 2, 400, '#8ad8e8', { s: 2 }); rodape(c, o.dica); } };
    return o;
  }

  /* =====================================================================
     8. DUELO DE REPENTE (luta-minigame contra o Poeta Pistoleiro)
     As setas sobem; acerte na linha para rimar. Rima certa fere o Poeta; erro e verso perdido ferem você.
     No meio, o Poeta atira: aperte BAIXO (abaixar) quando a bala acender.
     ===================================================================== */
  function repente(opts = {}) {
    const bpm = 120, beat = 60 / bpm, notas = []; let t0 = 1.4; for (let i = 0; i < 64; i++) { if (i % 8 === 7) { notas.push({ t: t0, k: 'down', bala: true }); } else notas.push({ t: t0, k: SETAS[ri(0, 3)] }); t0 += beat * (i % 4 === 3 ? 1.5 : 1); }
    let tt = 0, hpP = 1, msg = '', msgT = 0, combo = 0, shake = 0;
    const dano = opts.dano || 7;
    const o = { nome: 'DUELO DE REPENTE', dica: 'Setas na linha = rima. Bala acesa: BAIXO para abaixar!', fim: null, hpPoeta: () => hpP,
      update(dt, inp) { if (o.fim) return; tt += dt; msgT = Math.max(0, msgT - dt); shake = Math.max(0, shake - dt * 20);
        for (const k of SETAS) if (inp.aperta.has(k)) { const n = notas.find((q) => !q.feito && q.k === k && Math.abs(q.t - tt) < .17); if (n) { n.feito = 1; combo++; if (n.bala) { msg = 'DESVIOU!'; } else { hpP = Math.max(0, hpP - (.024 + Math.min(combo, 10) * .002)); msg = combo > 5 ? 'RIMA DE OURO!' : 'RIMOU!'; } msgT = .5; } else { combo = 0; opts.ferir?.(3); msg = 'VERSO TORTO'; msgT = .5; shake = 4; } }
        for (const q of notas) if (!q.feito && tt - q.t > .2) { q.feito = -1; combo = 0; opts.ferir?.(q.bala ? dano * 1.6 : dano * .6); shake = q.bala ? 10 : 4; msg = q.bala ? 'A BALA PEGOU!' : 'PERDEU A DEIXA'; msgT = .5; }
        if (hpP <= 0) o.fim = { ok: true }; else if (opts.vivo && !opts.vivo()) o.fim = { ok: false }; else if (notas.every((q) => q.feito)) { // recomeça os versos até alguém cair
          let tb = tt + 1; for (const q of notas) { q.t = tb; q.feito = 0; tb += beat * (Math.random() < .25 ? 1.5 : 1); } } },
      draw(c, t) { c.save(); c.translate(rnd(-shake, shake), rnd(-shake, shake)); moldura(c, 'DUELO DE REPENTE', '#c8a878');
        // palco da Casa de Cultura
        R(c, 60, 80, 840, 380, '#3a1e14'); for (let k = 0; k < 6; k++) { c.fillStyle = 'rgba(255,220,150,.08)'; c.beginPath(); c.moveTo(150 + k * 130, 80); c.lineTo(110 + k * 130, 460); c.lineTo(220 + k * 130, 460); c.fill(); } R(c, 60, 400, 840, 60, '#5a3a20');
        ator(c, 'daroca', 200, 420, { frame: t, facing: 1, scale: 2, emotion: 'taunted' }); ator(c, 'c3b_poeta', 760, 420, { frame: t, facing: -1, scale: 2.2, hit: msgT > .3 && /RIM/.test(msg) });
        // barra de vida do poeta
        R(c, 620, 92, 260, 14, '#1a0e0a'); R(c, 622, 94, 256 * hpP, 10, '#c8a878'); px(c, 'POETA', 620, 112, '#e8d8b0', { align: 'left' });
        // trilha de setas
        const LX = 380, LY = 130; R(c, LX - 50, 80, 220, 380, 'rgba(0,0,0,.35)'); SETAS.forEach((k, j) => seta(c, k, LX - 20 + j * 46, LY, 3, '#5a4a3a', '#2a1a10'));
        for (const q of notas) { if (q.feito === 1) continue; const y = LY + (q.t - tt) * 360; if (y < 60 || y > 470) continue; const j = SETAS.indexOf(q.k), x = LX - 20 + j * 46;
          if (q.bala) { R(c, x - 18, y - 18, 36, 36, Math.sin(t * 20) > 0 ? '#ff3a2a' : '#ffe24a'); seta(c, 'down', x, y, 3, '#ffffff'); } else seta(c, q.k, x, y, 3, q.feito === -1 ? '#5a5a5a' : COR_SETA[q.k]); }
        if (msgT) px(c, msg, W / 2, 470 - 60, '#ffe24a', { s: 3, sombra: '#000' }); if (combo > 2) px(c, 'COMBO ' + combo, LX + 60, 92, '#ffd24a', { s: 2 }); rodape(c, o.dica); c.restore(); } };
    return o;
  }

  /* =====================================================================
     9. O COFRE DO CONTADOR — a senha tem 4 números (as pistas dizem o ano)
     ===================================================================== */
  function cofre(opts = {}) {
    const senha = String(opts.senha || '1989').split('').map(Number); let d = [0, 0, 0, 0], i = 0, tt = 0, erro = 0, ok = 0, tempo = opts.tempo || 25;
    const o = { nome: 'O COFRE', dica: 'Cima/baixo mudam o número · lados trocam · J confirma', fim: null,
      update(dt, inp) { if (o.fim) return; tt += dt; erro = Math.max(0, erro - dt); if (ok) { ok += dt; if (ok > 1.2) o.fim = { ok: true }; return; } tempo -= dt; if (tempo <= 0) { opts.ferir?.(12); o.fim = { ok: false }; return; }
        if (inp.aperta.has('left')) i = (i + 3) % 4; if (inp.aperta.has('right')) i = (i + 1) % 4; if (inp.aperta.has('up')) d[i] = (d[i] + 1) % 10; if (inp.aperta.has('down')) d[i] = (d[i] + 9) % 10;
        if (inp.aperta.has('a')) { if (d.join('') === senha.join('')) ok = .001; else { erro = .6; opts.ferir?.(8); } } },
      draw(c, t) { moldura(c, 'O COFRE DA FIRMA', '#a8e8a8'); R(c, 260, 90, 440, 350, '#2a2e34'); R(c, 270, 100, 420, 330, '#4a525a'); R(c, 270, 100, 420, 6, '#6a727a');
        c.fillStyle = '#3a4248'; c.beginPath(); c.arc(480, 200, 70, 0, TAU); c.fill(); c.save(); c.translate(480, 200); c.rotate(d.reduce((a, b) => a + b, 0) * .3 + (ok ? ok * 6 : 0)); for (let k = 0; k < 10; k++) { c.rotate(TAU / 10); R(c, -2, -66, 4, 12, '#c8c8d0'); } R(c, -6, -50, 12, 30, '#e8c24c'); c.restore();
        d.forEach((n, j) => { const x = 360 + j * 80; R(c, x - 30, 300, 60, 70, j === i ? '#ffe24a' : '#1a1e22'); R(c, x - 26, 304, 52, 62, erro ? '#5a1a1a' : ok ? '#1a5a2a' : '#0e1216'); px(c, String(n), x, 316, ok ? '#8aff8a' : '#a8e8a8', { s: 5 }); if (j === i) { seta(c, 'up', x, 288, 2, '#ffe24a'); seta(c, 'down', x, 384, 2, '#ffe24a'); } });
        if (erro) { for (let k = 0; k < 8; k++) { c.strokeStyle = '#8ae8ff'; c.lineWidth = 2; c.beginPath(); let x = 280 + hash(k + Math.floor(t * 20)) * 400, y = 100; c.moveTo(x, y); while (y < 430) { x += rnd(-20, 20); y += 25; c.lineTo(x, y); } c.stroke(); } }
        R(c, 280, 412, 400 * clamp(tempo / (opts.tempo || 25), 0, 1), 6, tempo < 6 ? '#ff3a2a' : '#a8e8a8'); px(c, ok ? 'ABRIU!' : erro ? 'CHOQUE!' : 'QUE ANO A CIDADE NUNCA ESQUECEU?', W / 2, 452, ok ? '#8aff8a' : '#e8d8b0', { s: 2 }); rodape(c, o.dica); } };
    return o;
  }

  const LISTA = { fiacao, acaraje, pescaria, volei, quebracacau, jangada, hack, repente, cofre };
  window.IlheusMini = Object.freeze({ criar: (id, opts) => LISTA[id]?.(opts || {}) || null, lista: () => Object.keys(LISTA), seta, COR_SETA });
})();
