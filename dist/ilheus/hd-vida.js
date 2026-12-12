/* Capítulo 3 · Ilhéus · HORA DO DIA, CLIMA, VIDA DE FUNDO, ALAVANCAS E LIGAÇÃO DOS CENÁRIOS NOVOS.
   Roda depois de ilheus/hd-a..d.js. Para cada cena em window.IlheusHD:
   - troca o desenho do cenário já registrado (mesmas plataformas, pessoas, pistas e interativos de antes) e
     soma os interativos novos (grama alta, poças, caixotes, alavanca de luz no estilo da C1);
   - lâmpadas da cena (hd.lamp) acendem sozinhas de noite ou no talo com a alavanca 'luzes';
   - vida de fundo por horário (neblina de manhã, bando em V de dia, poeira dourada no fim da tarde,
     morcegos e estrela cadente de noite, mariposas nas lâmpadas); BAIXA não desenha, MÉDIA desenha metade;
   - clima da C1 (Weather) nas cenas ao ar livre: chão molhado brilhando, goteiras, neve no chão;
     chuva da história (funeral, tempestade) via Weather.registrar(id, { chuva }) no modo AUTOMÁTICO;
   - grama da C1 (SceneLife prado: o herói amassa), poeira dos passos e folhas no vento;
   - camada da Firma redesenhada (outdoorHD etc.) no lugar da antiga, com o mascote no mesmo lugar;
   - frente própria (CFG.frente do motor) no lugar do primeiro plano genérico da Campanha 2. */
(() => {
  'use strict';
  const X = window.IlheusHDKit; if (!X || window.IlheusHDVida) return;
  const { LW, LH, R, hash, cl, mix, sh, pick, linha, fio, brilho, poeiraAr, vagalumes, borboletas, cada, noiteK, qual, CUR } = X;
  const HD = window.IlheusHD;

  /* ---------------- lâmpadas ---------------- */
  const alavanca = (id, ef) => { try { return !!window.Interact?.ligado?.(id, ef); } catch (e) { return false; } };
  function acesa(id, s) { const L = HD[id]?.lamp; if (!L) return 0; if (alavanca(id, 'luzes')) return 1; const n = cl(((s?.night || 0) - .2) * 2); return L.interno ? Math.max(.3, n) : n; }
  const clima = () => { try { return window.Weather?.state?.() || {}; } catch (e) { return {}; } };
  function luminaria(c, L, sx, k, t, i) { const on = k > .05, y = L.y, base = L.base || 214;
    if (L.tipo === 'colonial') { R(c, sx - 1, y, 3, base - y, '#24282e'); R(c, sx, y, 1, base - y, '#5a6068'); R(c, sx - 3, base - 6, 7, 6, '#1e2228'); R(c, sx - 3, base - 6, 7, 1, '#5a6068'); for (let j = 0; j < 4; j++) R(c, sx - 2 + j % 2, y + 12 + j * 8, 1, 1, '#4a5058');
      R(c, sx - 4, y - 12, 9, 2, '#1e2228'); R(c, sx - 3, y - 10, 7, 9, '#24282e'); R(c, sx - 2, y - 9, 5, 7, on ? '#ffe8a0' : '#9a9a8a'); if (on) R(c, sx - 1, y - 8, 2, 4, '#fffbe0'); R(c, sx - 4, y - 1, 9, 1, '#1e2228'); R(c, sx - 1, y - 15, 3, 3, '#1e2228'); }
    else if (L.tipo === 'orla') { R(c, sx - 1, y, 3, base - y, '#e8e4d8'); R(c, sx - 1, y, 1, base - y, '#ffffff'); R(c, sx + 1, y, 1, base - y, '#a8a498'); R(c, sx - 3, base - 5, 7, 5, '#c8c4b8'); for (const d of [-1, 1]) { R(c, sx + (d < 0 ? -10 : 2), y - 1, 9, 2, '#e8e4d8'); R(c, sx + (d < 0 ? -12 : 9), y - 2, 4, 4, '#3a3e44'); R(c, sx + (d < 0 ? -11 : 10), y + 1, 2, 1, on ? '#fff6c0' : '#a8a8a0'); } }
    else if (L.tipo === 'poste') { R(c, sx, y, 3, base - y, '#6a6a6a'); R(c, sx, y, 1, base - y, '#9a9a9a'); R(c, sx - 6, y + 4, 15, 2, '#5a5a5a'); R(c, sx + 7, y + 6, 6, 3, '#3a3a40'); R(c, sx + 8, y + 9, 4, 2, on ? '#fff2b0' : '#7a7a70'); if (L.fios !== false && L.passo <= 340) { fio(c, sx - 6, y + 5, sx - L.passo + 8, y + 5, Math.round(L.passo * .05), '#1a1a1a'); fio(c, sx - 6, y + 2, sx - L.passo + 8, y + 2, Math.round(L.passo * .06), '#24242a'); } R(c, sx - 7, y + 4, 2, 2, '#c8c8c0'); R(c, sx + 7, y + 4, 2, 2, '#c8c8c0'); }
    else if (L.tipo === 'lampiao') { R(c, sx, y - 2, 2, base - y, '#4a3420'); R(c, sx, y - 2, 1, base - y, '#6a4a2c'); R(c, sx, y - 2, 8, 2, '#4a3420'); R(c, sx + 6, y, 1, 3, '#2a2a2a'); R(c, sx + 3, y + 3, 7, 9, '#2a2a2a'); R(c, sx + 4, y + 4, 5, 7, on ? '#ffd870' : '#6a6a60'); if (on) R(c, sx + 6, y + 6 - (Math.floor(t * 9 + i) % 2), 1, 3, '#fff6c0'); }
    else if (L.tipo === 'gambiarra') { for (let x = -L.passo / 2; x < L.passo / 2; x += 2) { const u = (x + L.passo / 2) / L.passo, yy = y + Math.round(Math.sin(u * Math.PI) * 10); R(c, sx + x, yy, 2, 1, '#2a2a2a'); if (Math.round(x) % 14 === 0) R(c, sx + x, yy + 1, 2, 2, on && (Math.floor(t * 2) + Math.round(x) / 14 + i) % 4 ? pick(['#ffe39a', '#ff9a9a', '#9ad8ff', '#a8ff9a'], Math.round(x) + i) : '#8a8478'); } }
    else { R(c, sx - 12, y, 24, 3, '#5a5e66'); R(c, sx - 12, y, 24, 1, '#8a8e96'); R(c, sx - 10, y + 3, 20, 2, on ? (k > .9 ? '#ffffff' : '#e8f4f0') : '#7a7e80'); if (on && k < .9 && Math.floor(t * 13 + i * 7) % 23 === 0) R(c, sx - 10, y + 3, 20, 2, '#7a7e80'); } }
  // luminária sem poste (balizador no guarda-corpo, arandela na parede): a luz sempre sai de uma peça desenhada
  function arandela(c, L, sx, k, t, i) { const on = k > .05, y = L.y, ap = L.apoio ?? y + 10; R(c, sx - 1, y + 3, 2, Math.max(0, ap - y - 3), '#3a3e44'); R(c, sx - 3, y - 2, 7, 5, '#2a2e34'); R(c, sx - 2, y - 1, 5, 3, on ? '#fff2c0' : '#7a7a72'); R(c, sx - 3, y - 3, 7, 1, '#5a5e64'); R(c, sx - 3, ap, 7, 1, '#5a5e64'); }
  const lampOff = (L) => L.semPoste ? [0, 0] : L.tipo === 'colonial' ? [0, -6] : L.tipo === 'orla' ? [0, 0] : L.tipo === 'poste' ? [10, 10] : L.tipo === 'lampiao' ? [6, 8] : L.tipo === 'gambiarra' ? [0, 6] : [0, 4];

  /* ---------------- clima no chão ---------------- */
  function climaCena(c, s, t, camL, hd) { const w = clima(), r = hd.fora ? w.rain || 0 : 0, neve = hd.fora ? w.cover || 0 : 0, y0 = hd.chaoY || 213;
    if (r > .03) { R(c, 0, y0, LW, LH - y0, `rgba(24,34,56,${(.22 * r).toFixed(3)})`);
      for (let i = 0; i < 28; i++) { const x = ((hash(i * 3.7) * 700 - camL * (1 + hash(i) * .1)) % 520 + 520) % 520 - 20, y = y0 + 6 + hash(i * 1.3) * (LH - y0 - 8), ww = 8 + hash(i * 5) * 26, a = (.1 + Math.sin(t * 1.5 + i) * .05) * r; R(c, x, y, ww, 1, `rgba(200,220,255,${a.toFixed(3)})`); }
      for (let i = 0; i < Math.round(22 * r); i++) { const x = ((hash(i * 9.1) * 900 - camL) % 500 + 500) % 500 - 10, q = (t * (1.1 + hash(i) * .6) + hash(i * 2)) % 1, ya = 110 + hash(i * 4) * 70, y = ya + q * (210 - ya); if (q < .92) R(c, x, y, 1, 3, 'rgba(210,230,255,.6)'); else { R(c, x - 2, 210, 1, 1, '#d8e8ff'); R(c, x + 2, 210, 1, 1, '#d8e8ff'); R(c, x, 208, 1, 1, '#ffffff'); } } }
    if (neve > .03) { for (let x = 0; x < LW; x += 2) { const h = 1 + Math.round((1 + Math.sin((x + camL) * .07)) * 1.5 * neve); R(c, x, y0 - h, 2, h, `rgba(245,248,255,${Math.min(1, neve * 1.2).toFixed(2)})`); } for (let i = 0; i < 150 * neve; i++) { const x = ((hash(i * 1.7) * 900 - camL) % 500 + 500) % 500, y = y0 + 2 + hash(i * 3.3) * (LH - y0 - 4); R(c, x, y, 2, 1, 'rgba(245,248,255,.7)'); } } }

  /* ---------------- vida de fundo por horário ---------------- */
  const AVE = [[0, 0, 0, 0, 0], [-1, -1, 0, 1, 1], [0, 0, 0, 0, 0], [1, 1, 0, -1, -1]];
  function ave(c, x, y, f, cor) { const a = AVE[f & 3]; for (let k = 0; k < 5; k++) R(c, x - 2 + k, y + a[k], 1, 1, cor); R(c, x, y + 1, 1, 1, cor); }
  function bando(c, t, camL, sd, n, dir, y0, cor, vel) { const per = 46 + hash(sd) * 30, q = ((t + hash(sd * 3) * per) % per) / per, x0 = dir > 0 ? -60 + q * 620 : 560 - q * 620, ym = y0 + Math.sin(t * .4 + sd) * 8;
    for (let i = 0; i < n; i++) { const fila = Math.ceil(i / 2), lado = i % 2 ? 1 : -1; ave(c, Math.round(x0 - dir * fila * 9 - camL * .05), Math.round(ym + (i ? lado * fila * 5 : 0) + Math.sin(t * 2 + i) * 1.5), Math.floor(t * vel + i * 1.3), cor); } }
  function morcegos(c, t, n, sd) { for (let i = 0; i < n; i++) { const x = (hash(i + sd) * 600 + t * (24 + hash(i) * 20) + Math.sin(t * 3 + i) * 30) % 560 - 40, y = 50 + hash(i * 4 + sd) * 70 + Math.sin(t * 5.3 + i * 2) * 10, f = Math.floor(t * 14 + i) % 3;
    R(c, x, y, 2, 2, '#121018'); if (f === 0) { R(c, x - 3, y - 2, 3, 1, '#121018'); R(c, x + 2, y - 2, 3, 1, '#121018'); } else if (f === 1) { R(c, x - 3, y, 3, 1, '#121018'); R(c, x + 2, y, 3, 1, '#121018'); } else { R(c, x - 2, y + 1, 2, 2, '#121018'); R(c, x + 2, y + 1, 2, 2, '#121018'); } } }
  function neblina(c, t, camL, k, y0 = 186) { for (let i = 0; i < 7; i++) { const w = 120 + hash(i) * 140, x = ((hash(i * 3) * 700 + t * (4 + i) - camL * .6) % 760 + 760) % 760 - 160, y = y0 + i * 4; R(c, x, y, w, 4, `rgba(230,236,244,${(.09 * k).toFixed(3)})`); R(c, x + 20, y - 2, w - 40, 2, `rgba(230,236,244,${(.06 * k).toFixed(3)})`); } }
  function cadente(c, t, sd) { const per = 9 + hash(sd) * 5, q = (t % per) / per; if (q > .08) return; const k = q / .08, x = 80 + hash(Math.floor(t / per) + sd) * 300 + k * 90, y = 20 + hash(Math.floor(t / per) * 3) * 40 + k * 30; for (let i = 0; i < 12; i++) R(c, x - i * 3, y - i, 3, 1, `rgba(255,255,240,${((1 - i / 12) * (1 - k)).toFixed(2)})`); }
  function mosca(c, t, sd, cx, cy) { const x = cx + Math.sin(t * 3.1 + sd) * 14 + Math.sin(t * 11 + sd) * 4, y = cy + Math.sin(t * 2.3 + sd * 2) * 8 + Math.cos(t * 13) * 2; R(c, x, y, 1, 1, '#1a1a1a'); if (Math.floor(t * 30) % 2) R(c, x - 1, y - 1, 3, 1, 'rgba(220,230,240,.6)'); }
  function mariposas(c, t, L, camL, k) { const [ox, oy] = lampOff(L); cada(camL, L.passo, L.ini, 40, (sx, j) => { for (let i = 0; i < 3; i++) { const a = t * (3 + i) + i * 2 + j, x = sx + ox + Math.cos(a) * (5 + i * 3), y = L.y + oy + Math.sin(a * 1.3) * (4 + i * 2); c.globalAlpha = k; R(c, x, y, 1, 1, '#f4ecd8'); if (Math.floor(t * 20 + i) % 2) R(c, x - 1, y, 3, 1, 'rgba(244,236,216,.5)'); c.globalAlpha = 1; } }); }
  function vidaFundo(c, s, t, camL, n, hd) { const qq = qual(); if (qq === 'low' || hd.semVida) return; const meio = qq === 'medium' ? .5 : 1, ni = s?.night || 0, h = s?.h ?? 12, w = clima(), chuva = (w.rain || 0) > .3, L = hd.lamp;
    if (hd.fora) { const manha = h > 4.8 && h < 9 ? 1 - Math.abs(h - 6.6) / 2.4 : 0, tarde = h > 16 && h < 19.2 ? 1 - Math.abs(h - 17.8) / 1.6 : 0;
      if (manha > 0) neblina(c, t, camL, manha * (hd.mato ? 1.3 : .7), hd.neblinaY);
      if (ni < .4 && !chuva && !hd.semAves) { const cor = ni > .2 || tarde > .3 ? '#2a1e28' : '#24242c'; bando(c, t, camL, n, Math.round((5 + (n % 3) * 2) * meio) + 1, tarde > .2 ? -1 : 1, 40 + (n % 4) * 8, cor, 8); if (meio === 1) bando(c, t + 20, camL, n + 7, 3, 1, 70, cor, 10); }
      if (tarde > 0) poeiraAr(c, t, Math.round(30 * meio * tarde), n + 11, 60, 214, 'rgba(255,214,140,.6)');
      if (hd.mato && ni < .3 && !chuva) borboletas(c, t, Math.round(5 * meio), n + 3);
      if (ni > .5) { morcegos(c, t, Math.round((hd.mato ? 5 : 3) * meio), n); if (!chuva) cadente(c, t, n); }
      if (hd.mato && ni > .3) vagalumes(c, t, Math.round(18 * meio), n + 5, 120, 214, cl((ni - .3) * 2));
      if (hd.rua && ni < .5 && meio === 1) mosca(c, t, n, 240, 196);
    } else { const fachos = ni < .5 ? 1 - ni * 2 : .25; poeiraAr(c, t, Math.round(36 * meio * fachos), n + 21, 30, 210, `rgba(255,244,214,${(.3 + .3 * fachos).toFixed(2)})`); if (meio === 1) mosca(c, t, n, 180 + (n % 5) * 30, 120); }
    if (L && ni > .45 && meio === 1) mariposas(c, t, L, camL, cl((ni - .45) * 2)); }

  /* ---------------- frente (primeiro plano, por cima do herói, só na faixa de baixo) ---------------- */
  function frente(c, id, cam, t) { const hd = HD[id]; if (!hd?.frente || hd.desligado) return; c.save(); c.translate(Math.round(cam), 0); c.scale(2, 2); c.imageSmoothingEnabled = false; try { X.cena(id); hd.frente(c, t, Math.floor(cam / 2)); } catch (e) { window.__ilheusHDErro = e; } c.restore(); }

  /* ---------------- ligação ---------------- */
  const PRADOS = { verde: ['#2f6e31', '#3e863d', '#5f9f3f', '#86b84a', '#a9cf5d'], seco: ['#6a5a24', '#7a6a2e', '#94843c', '#b0a050', '#c8b868'], noite: ['#16321a', '#1e4222', '#28522c', '#346236', '#427240'], mangue: ['#2a3a1e', '#3a4a26', '#4a5a2e', '#5a6a36', '#6a7a3e'], restinga: ['#4a6a2a', '#5a7a32', '#6a8a3a', '#8aa04a', '#a8b85a'] };
  let vidaOk = false;
  function registrarVida() { if (vidaOk || !window.SceneLife?.registrar) return; vidaOk = true;
    for (const [id, hd] of Object.entries(HD)) { if (!hd.draw) continue; const prado = hd.prado === true ? PRADOS.verde : typeof hd.prado === 'string' ? PRADOS[hd.prado] : hd.prado;
      try { window.SceneLife.registrar(id, { prado, ervas: hd.ervas !== false && !prado && hd.fora, poeira: hd.poeira, folhas: !!hd.folhas || (!!hd.fora && !!hd.mato) }); } catch (e) {} } }
  window.addEventListener('load', registrarVida);
  const aplicadas = new Set();
  function aplicar() { const CC = window.CampanhaCenarios, DEFS = window.IlheusDefs || {}; if (!CC?.registrar) return;
    for (const [sid, hd] of Object.entries(HD)) { const id = Number(sid), reg = DEFS[id]; if (!hd.draw || !reg || aplicadas.has(id)) continue; aplicadas.add(id);
      const d = reg.d, L = hd.lamp;
      const draw = (c, s, t, camL) => { X.cena(id); X.CUR.ni = (hd.fora || hd.janelas) && hd.janelas !== false ? cl(((s?.night || 0) - .15) * 1.6) : 0; X.CUR.t = t; X.CUR.janDens = hd.janDens; if (hd.agua) window.__c3Agua = { id, y: hd.agua }; else if (window.__c3Agua?.id === id) window.__c3Agua = null;
        hd.draw(c, s, t, camL); vidaFundo(c, s, t, camL, id, hd);
        if (L) { const k = acesa(id, s); cada(camL, L.passo, L.ini, 40, (sx, i) => L.semPoste ? arandela(c, L, sx, k, t, i) : luminaria(c, L, sx, k, t, i)); }
        try { X.firmaHD(c, s, t, camL, id, hd.firma || {}); } catch (e) {}
        climaCena(c, s, t, camL, hd); };
      const lights = (g, s, t, camL) => { X.cena(id); if (hd.lights) { const ni = s?.night || 0, a0 = g.globalAlpha; g.globalAlpha = a0 * (hd.luzFixa ? 1 : hd.fora ? .35 + .65 * ni : .6 + .4 * ni); try { hd.lights(g, s, t, camL); } finally { g.globalAlpha = a0; } }
        if (L) { const k = acesa(id, s); if (k > .05) { const [ox, oy] = lampOff(L); cada(camL, L.passo, L.ini, 80, (sx) => { if (L.tipo === 'gambiarra') { for (let x = -L.passo / 2; x < L.passo / 2; x += 28) brilho(g, sx + x, L.y + 8, 14, '255,220,150', .25 * k); return; }
          const cor = L.cor || '255,214,130'; brilho(g, sx + ox, L.y + oy, L.tipo === 'tubo' ? 60 : 44, cor, .5 * k); if (L.tipo === 'orla') brilho(g, sx - 10, L.y + 1, 30, cor, .35 * k); if (L.tipo === 'poste' || L.tipo === 'orla' || L.tipo === 'colonial') for (let j = 0; j < 214 - L.y - oy; j += 4) R(g, sx + ox - j * .3, L.y + oy + j, j * .6, 4, `rgba(${cor},${Math.max(0, .06 * k - j * .0004 * k).toFixed(3)})`); }); } }
        try { X.firmaLuz(g, s, t, camL, id); } catch (e) {} };
      const def = { ...d, draw, lights, plat: hd.plat || d.plat, interact: (d.interact || []).concat(hd.interact || []) };
      if (hd.amb !== undefined) def.amb = hd.amb;
      try { CC.registrar(def, hd.plats ? { platforms: hd.plats, gaps: [] } : reg.l); } catch (e) { window.__ilheusHDErro = e; }
      // sem o primeiro plano genérico da Campanha 2 e sem os canteiros antigos: a cena tem a frente dela
      try { window.CampanhaCamadas?.configurar?.(id, { fgLista: [] }); } catch (e) {}
      try { window.CampanhaPlantas?.adicionar?.(id, hd.canteiros || []); } catch (e) {}
      if (hd.fora) try { window.Weather?.registrar?.(id, { poeira: !!hd.poeiraVento, chuva: hd.chuva }); } catch (e) {}
      if (hd.calor) try { window.Shader?.calor?.(id, hd.calor); } catch (e) {} } }
  aplicar();
  window.IlheusHDVida = Object.freeze({ aplicar, registrarVida, frente, acesa, luminaria, PRADOS, ligada: (id) => !!HD[id]?.draw && aplicadas.has(Number(id)) });
})();
