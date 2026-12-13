/* Capítulo 3 · Ilhéus · CENÁRIOS NO PADRÃO DO AÇUDE DA C1 E DO ORIGENS HD (pedido da Andrea, 2026-12-12:
   "redesenhe todos os cenários da mesma forma que fez o do cap 3 e o açude, super trabalhado com camadas,
   gramas interativas, objetos interativos, shaders funcionando, clima e horários").

   Kit comum dos 30 cenários novos (ilheus/hd-a.js, hd-b.js, hd-c.js, hd-d.js). Usa o kit do Origens HD
   (window.OrigensHDKit + window.OrigensHDa) e acrescenta o que é de Ilhéus: mar com ondas e reflexo do sol,
   ilhas, morros com casinhas, sobrados coloniais, coqueiros, barcos, calçadão de ondas, areia, paralelepípedo,
   lama de mangue, interiores e a camada da Firma redesenhada (outdoors com moldura, câmeras, drones).

   Regras (skill arte-padrao-c1): arte 482x270 ampliada 2x, chão em y=220 (o povo pisa em ~214), tudo em
   retângulo inteiro (nada de círculo liso, degradê só em faixas/pontilhado, luz somada pode ser suave),
   luz vem de cima à esquerda (1 px claro em cima, 1 px escuro embaixo, oclusão no pé), longe = frio e claro.
   A hora do dia escurece tudo sozinha (HdMaps multiplica pelo ambiente); o que acende vai em lights().

   Registro: window.IlheusHD[id] = { draw, lights, frente, plat, amb, interact, fora, prado, poeira, agua }.
   O aplicar() de ilheus/hd-vida.js troca o desenho dos cenários já registrados (mesmas plataformas,
   pessoas, pistas e interativos de antes). Camadas guardadas só da cena atual e da anterior (memória do celular). */
(() => {
  'use strict';
  if (window.IlheusHDKit) return;
  const O = window.OrigensHDKit, OA = window.OrigensHDa, HK = window.HdMaps?.kit;
  if (!O || !OA || !HK) return;
  const { LW, LH, R, B, hash, mk, mix, sh, cl, pick, disco, oval, linha, fio, ruido, degrade, brilho, fumaca, capim, arvore, passaros, vagalumes, borboletas, poeiraAr } = O;
  const { relevo, arvoreSpr, figurante, reboco, azulejo, janela, ventilador, lampadaTeto, cartaz, tijolo, cachorro, urubu } = OA;
  const TAU = Math.PI * 2;
  const txt = (c, s, x, y, cor, o) => window.CampanhaCamadas?.kit?.pxText?.(c, s, x, y, cor, o);

  /* ---------------- contexto da cena (largura muda por cenário) ---------------- */
  const CUR = { id: 0, W: 2400 };
  const largDe = (id) => (window.CampanhaCenarios?.largura?.(id) || 4800) / 2;
  // cache por cena: guarda as camadas da cena atual e da anterior; o resto vai embora (memória do celular)
  const CACHE = new Map(); let antes = 0;
  function cena(id) { if (CUR.id !== id) { const velho = CUR.id; antes = velho; CUR.id = id; CUR.W = largDe(id); for (const k of [...CACHE.keys()]) { const cid = Number(k.split(':')[0]); if (cid !== id && cid !== antes) CACHE.delete(k); } } return CUR; }
  let COLETA = null; // janelas desenhadas durante a montagem da camada (acendem de noite, exatamente onde estão)
  const janelaReg = (x, y, w, h) => { if (COLETA) COLETA.push([Math.round(x), Math.round(y), Math.round(w), Math.round(h)]); };
  const camada = (chave, w, h, build) => { const k = CUR.id + ':' + chave; let cv = CACHE.get(k); if (cv) return cv; const [cv2, c] = mk(Math.max(1, Math.ceil(w)), h); COLETA = []; try { build(c, cv2.width, h); } catch (e) { window.__ilheusHDErro = e; console.warn('IlheusHD', chave, e); } cv2.jan = COLETA; COLETA = null; CACHE.set(k, cv2); return cv2; };
  const camadasDaCena = () => { const out = []; for (const [k, cv] of CACHE) if (Number(k.split(':')[0]) === CUR.id) out.push(cv); return out; };
  const larg = (k) => Math.ceil(LW + (CUR.W - LW) * k) + 4;
  const por = (c, cv, camL, k, y = 0) => { cv.k = k; cv.py = y; const sx = Math.max(0, Math.min(cv.width - LW, Math.round(camL * k))); c.drawImage(cv, sx, 0, LW, cv.height, 0, y, LW, cv.height); if (cv.jan?.length && CUR.ni > .03) acender(c, cv, sx, y); };
  // janelas acesas de noite, desenhadas logo depois da camada delas (o que vem na frente cobre, como tem que ser)
  function acender(c, cv, ofs, py) { const ni = CUR.ni, dens = CUR.janDens ?? .45, t = CUR.t || 0;
    for (const [x, y, w, h] of cv.jan) { const sx = x - ofs; if (sx < -w || sx > LW) continue; const q = hash(x * .137 + y * .71 + CUR.id * 3.1); if (q > dens) continue; const tv = q < dens * .12, cor = tv ? (Math.floor(t * 6 + x) % 3 ? '120,170,255' : '170,200,255') : q < dens * .5 ? '255,214,140' : '255,190,110';
      R(c, sx, y + py, w, h, `rgba(${cor},${(.85 * ni).toFixed(3)})`); R(c, sx + 1, y + py + 1, Math.max(1, w - 2), Math.max(1, Math.round(h * .4)), `rgba(255,248,224,${(.5 * ni).toFixed(3)})`); if (w > 4) R(c, sx + Math.round(w / 2), y + py, 1, h, `rgba(60,40,20,${(.4 * ni).toFixed(3)})`); } }
  const visivel = (sx, m = 60) => sx > -m && sx < LW + m;
  const cada = (camL, passo, ini, m, fn, k = 1) => { const c0 = camL * k, a = Math.floor((c0 - ini - m) / passo); for (let i = Math.max(0, a); i < 9999; i++) { const wx = ini + i * passo; if (wx > CUR.W * Math.max(k, .2) + m + 400) break; const sx = wx - c0; if (sx > LW + m) break; if (sx > -m) fn(sx, i, wx); } };
  const noiteK = (s) => cl(((s?.night || 0) - .12) * 1.4);
  const qual = () => { try { return window.Graphics?.level?.() || 'high'; } catch (e) { return 'high'; } };
  const lite = () => { try { return !!window.Graphics?.isLite?.(); } catch (e) { return false; } };
  const sol = (s) => s?.sunT != null ? { x: 40 + s.sunT * 400, alt: Math.sin(s.sunT * Math.PI), gold: cl(1 - Math.sin(s.sunT * Math.PI) * 1.7) } : s?.moonT != null ? { x: 50 + s.moonT * 380, alt: Math.sin(s.moonT * Math.PI) * .5, gold: 0, lua: 1 } : { x: 240, alt: 0, gold: 0 };

  /* ================================= MAR ================================= */
  // P = { longe, meio, perto, onda, espuma, brilho } (cores do horizonte para perto)
  const MAR = {
    baia: { longe: '#8ec4d2', meio: '#3e9ab0', perto: '#24788e', onda: '#5ab4c6', espuma: '#e8f6f4', escuro: '#1a5a70' },
    aberto: { longe: '#9acce0', meio: '#3a8ec2', perto: '#1e6aa0', onda: '#64aedc', espuma: '#f2fbff', escuro: '#164e7a' },
    verde: { longe: '#a8d4c8', meio: '#4aaa9e', perto: '#2a8a80', onda: '#7ac8b8', espuma: '#f2fff8', escuro: '#1a6a62' },
    rio: { longe: '#a8b890', meio: '#7a8a5a', perto: '#5a6a42', onda: '#9aaa78', espuma: '#d8e0c0', escuro: '#3e4a2c' },
    lagoa: { longe: '#a8c8b8', meio: '#5a8a7a', perto: '#3a6a5e', onda: '#8ab8a4', espuma: '#e8f4ec', escuro: '#244a42' },
    noite: { longe: '#2a3a5a', meio: '#1a2a48', perto: '#101c34', onda: '#3a4e72', espuma: '#8aa0c8', escuro: '#0a1224' }
  };
  const cor0 = (P, u) => u < .35 ? mix(P.longe, P.meio, u / .35) : mix(P.meio, P.perto, (u - .35) / .65);
  // faixas do horizonte para perto, com traço de onda que cresce com a proximidade
  function marFundo(c, w, y0, y1, P, sd = 0) {
    const h = y1 - y0;
    for (let y = y0; y < y1; y++) { const u = (y - y0) / Math.max(1, h), cor = u < .35 ? mix(P.longe, P.meio, u / .35) : mix(P.meio, P.perto, (u - .35) / .65); R(c, 0, y, w, 1, cor); }
    for (let y = y0 + 1; y < y1; y++) { const u = (y - y0) / h, len = 2 + Math.round(u * 12), gap = 6 + Math.round(u * 20), n = Math.floor(w / gap);
      for (let i = 0; i < n; i++) { if (hash(i * 3.1 + y * 7.7 + sd) < .58) continue; const x = Math.floor(hash(i + y * 13 + sd) * w); R(c, x, y, len, 1, hash(i * 9 + y) > .5 ? mix(cor0(P, u), P.onda, .55) : mix(cor0(P, u), P.escuro || sh(P.perto, .85), .45)); if (u > .5 && hash(i + y) > .7) R(c, x + 1, y - 1, len - 2, 1, mix(P.onda, P.espuma, .35)); } }
    R(c, 0, y0, w, 1, mix(P.longe, '#ffffff', .35));
  }
  // vida do mar: brilho do sol/lua correndo, ondas que andam e quebram, espuma na beira
  function marVivo(c, s, t, camL, y0, y1, P, o = {}) {
    const so = sol(s), ni = s?.night || 0, k = o.k ?? .1;
    // reflexo do sol (coluna de traços que tremem) — de noite, da lua
    if (so.alt > .02 || so.lua) { const cx = so.x - camL * .012, cor = so.lua ? 'rgba(220,230,255,' : so.gold > .3 ? 'rgba(255,190,120,' : 'rgba(255,250,220,', a = so.lua ? .55 * ni : .5 + so.gold * .3;
      for (let y = y0 + 1; y < y1; y += 2) { const u = (y - y0) / (y1 - y0), wd = 4 + u * 26 * (1 + so.gold), ph = Math.sin(t * 3 + y * .9) * (2 + u * 6); for (let j = 0; j < 3; j++) { const xx = cx + ph + (hash(y * 3 + j + Math.floor(t * 4)) - .5) * wd * 2; if (hash(y + j * 7 + Math.floor(t * 6)) > .45) R(c, xx, y, 2 + Math.round(u * 6), 1, cor + (a * (1 - u * .5)).toFixed(3) + ')'); } } }
    // cintilação espalhada
    const n = lite() ? 18 : 46; for (let i = 0; i < n; i++) { const x = ((hash(i * 1.7) * 900 - camL * k * (1 + hash(i) * .5)) % 500 + 500) % 500 - 10, y = y0 + 2 + hash(i * 2.3) * (y1 - y0 - 3), on = Math.sin(t * (2 + hash(i) * 3) + i * 1.9) > .7; if (on) R(c, x, y, 1 + Math.round((y - y0) / (y1 - y0) * 3), 1, ni > .5 ? 'rgba(200,214,255,.55)' : 'rgba(255,255,255,.8)'); }
    // ondas que andam em direção à praia (linhas que aparecem e somem)
    if (o.ondas !== false) for (let i = 0; i < 6; i++) { const ph = ((t * .12 + i / 6) % 1), y = Math.round(y0 + (y1 - y0) * (.3 + ph * .7)), a = Math.sin(ph * Math.PI) * .55; for (let x = ((-camL * (k + ph * .3)) % 40 + 40) % 40 - 40; x < LW; x += 40) { const ww = 14 + Math.round(ph * 16); R(c, x + hash(i + Math.floor(x)) * 8, y, ww, 1, `rgba(240,250,255,${a.toFixed(3)})`); } }
  }
  // espuma da arrebentação (linha ondulada que vai e volta na areia)
  function arrebentacao(c, t, camL, y, k = 1, cor = '#f2fbff', molhado = 'rgba(80,60,40,.18)') {
    const vai = Math.sin(t * .9) * 3;
    for (let x = 0; x < LW; x += 2) { const wx = x + camL * k, yy = y + Math.round(Math.sin(wx * .045 + t * 1.3) * 1.5 + vai); R(c, x, yy, 2, 1, cor); if (hash(Math.floor(wx / 2)) > .5) R(c, x, yy + 1, 2, 1, 'rgba(242,251,255,.6)'); R(c, x, yy + 2, 2, 3, molhado); if (hash(Math.floor(wx / 3) + 7) > .86) R(c, x, yy - 1, 1, 1, '#ffffff'); }
  }
  // ilhas no mar (os ilhéus que dão nome à cidade): pedra com mata, crista clara
  function ilha(c, x, base, w, h, P = {}, sd = 0) { const mata = P.mata || '#4a7a5a', pedra = P.pedra || '#7a8a8a';
    for (let i = 0; i < w; i++) { const u = i / w, hh = Math.round(h * Math.pow(Math.sin(u * Math.PI), .7) * (.85 + .15 * Math.sin(i * .3 + sd))); R(c, x + i, base - hh, 1, hh, u < .45 ? mix(mata, '#ffffff', .12) : mata); R(c, x + i, base - hh, 1, 1, mix(mata, '#ffffff', .3)); if (hh > 4) R(c, x + i, base - 2, 1, 2, pedra); }
    R(c, x - 2, base, w + 4, 1, 'rgba(255,255,255,.5)'); }

  /* ============================ FUNDOS DE CIDADE ============================ */
  // morro com casinhas coloridas empilhadas (Pontal, Alto da Conquista): uma camada longe
  function morroCasas(c, w, base, alt, P, sd = 0) {
    const topo = (x) => base - alt * (.55 + .3 * Math.sin(x * .009 + sd) + .15 * Math.sin(x * .023 + sd * 2));
    for (let x = 0; x < w; x++) { const y = Math.round(topo(x)); R(c, x, y, 1, base - y, P.mato); R(c, x, y, 1, 1, sh(P.mato, 1.2)); if (P.pe) R(c, x, base, 1, P.pe, sh(P.mato, .8)); }
    for (let i = 0; i < w / 5; i++) { const x = Math.floor(hash(i * 2.7 + sd) * w), y0 = topo(x), y = y0 + 3 + hash(i * 4.1 + sd) * Math.max(0, base - y0 - 4); if (y > base - 2) continue; const cw = 3 + Math.floor(hash(i) * 4), ch = 2 + Math.floor(hash(i * 3) * 3), cor = pick(P.casas, i);
      R(c, x, y - ch, cw, ch, cor); R(c, x, y - ch, cw, 1, sh(cor, 1.18)); R(c, x, y - ch - 1, cw, 1, pick(['#a84a2a', '#8a3a24', '#b8b0a0'], i + 1)); if (cw > 4 && hash(i * 7) > .4) R(c, x + 1, y - ch + 1, 1, 1, '#3a3a40'); }
    for (let i = 0; i < w / 18; i++) { const x = Math.floor(hash(i * 5.3 + sd + 9) * w), y = topo(x); oval(c, x, y + 2, 3 + hash(i) * 3, 3, sh(P.mato, .82)); R(c, x - 1, y, 2, 1, sh(P.mato, 1.15)); }
  }
  // prédios distantes: blocos claros com janelinhas (de noite as janelas acendem via janelasNoite)
  let SKY_ULT = null; // último skyline desenhado: as janelas da noite só acendem DENTRO dos prédios
  function skyline(c, w, base, P, sd = 0, o = {}) {
    const lista = []; SKY_ULT = { c, base, lista };
    for (let x = -10; x < w + 10;) { const bw = 12 + Math.floor(hash(x * .7 + sd) * 22), bh = (o.min || 18) + Math.floor(hash(x * 1.3 + sd) * (o.var || 40)), cor = pick(P.predios, Math.floor(hash(x + sd * 3) * 9));
      R(c, x, base - bh, bw, bh, cor); R(c, x, base - bh, 1, bh, sh(cor, 1.1)); R(c, x + bw - 2, base - bh, 2, bh, sh(cor, .82)); R(c, x, base - bh, bw, 1, sh(cor, 1.2));
      for (let yy = base - bh + 3; yy < base - 3; yy += 4) for (let xx = x + 2; xx < x + bw - 3; xx += 3) R(c, xx, yy, 1, 2, sh(cor, .72));
      if (hash(x + sd) > .7) { R(c, x + 3, base - bh - 4, 1, 4, sh(cor, .6)); R(c, x + 6, base - bh - 2, 4, 2, sh(cor, .8)); }
      lista.push([x, bw, bh]); x += bw + Math.floor(hash(x * 3 + sd) * 4); }
    return lista;
  }
  // janelas acesas à noite numa camada guardada (desenhada só quando escuro)
  function janelasNoite(c, w, base, sd, dens = .35, o = {}) {
    const cor = (x, y) => pick(['#ffd88a', '#fff0c0', '#ffc070', '#c8e0ff'], x + y);
    if (SKY_ULT && SKY_ULT.c === c && SKY_ULT.base === base) { for (const [bx, bw, bh] of SKY_ULT.lista) for (let yy = base - bh + 3; yy < base - 3; yy += 4) for (let xx = bx + 2; xx < bx + bw - 3; xx += 3) if (hash(xx * 1.3 + yy * 7.1 + sd) < dens) R(c, xx, yy, 1, 2, cor(xx, yy)); return; }
    for (let x = 0; x < w; x += 3) for (let y = base - (o.alt || 60); y < base - 3; y += 4) if (hash(x * 1.3 + y * 7.1 + sd) < dens * (y > base - (o.alt || 60) * .6 ? 1 : .5)) R(c, x, y, 1, 2, pick(['#ffd88a', '#fff0c0', '#ffc070', '#c8e0ff'], x + y));
  }

  // refletor de chão (ilumina fachada e estátua): caixinha escura com a lente acesa; a luz da cena sai dele
  function refletor(c, x, y, on = 1) { R(c, x - 3, y - 4, 7, 4, '#24282e'); R(c, x - 3, y - 4, 7, 1, '#4a5058'); R(c, x - 2, y - 5, 5, 1, on ? '#fff6d0' : '#7a7a72'); R(c, x - 1, y, 1, 2, '#24282e'); R(c, x + 1, y, 1, 2, '#24282e'); }
  /* ============================== CONSTRUÇÕES ============================== */
  // telhado colonial de telha capa-e-canal
  function telhado(c, x, y, w, h, cor = '#a8482a', o = {}) { for (let j = 0; j < h; j++) { const ww = o.duasAguas ? w - j * 2 : w, xx = o.duasAguas ? x + j : x; R(c, xx, y + j, ww, 1, j % 3 === 2 ? sh(cor, .72) : cor); for (let i = (j % 6 < 3 ? 0 : 2); i < ww; i += 4) R(c, xx + i, y + j, 1, 1, j % 3 === 0 ? sh(cor, 1.22) : sh(cor, .86)); } R(c, x - 1, y + h, w + 2, 1, 'rgba(0,0,0,.35)'); }
  // SOBRADO COLONIAL: platibanda, cornija, sacadas de ferro, janelas com veneziana, porta de duas folhas, azulejo opcional
  function sobrado(c, x, base, w, andares, cor, sd = 0, o = {}) {
    const ah = o.ah || 30, h = andares * ah + 10, topo = base - h, esc = sh(cor, .62), cla = sh(cor, 1.15), moldura = o.moldura || mix(cor, '#fffaf0', .65);
    R(c, x - 1, topo - 1, w + 2, h + 1, sh(cor, .5)); reboco(c, x, topo, w, h, cor, sd);
    if (o.azulejo) azulejo(c, x + 1, topo + 12, w - 2, h - 18, o.azulejo[0], o.azulejo[1], 4);
    // umidade e reboco caindo com tijolo aparecendo
    for (let i = 0; i < 2 + Math.floor(hash(sd) * 3); i++) { const mx = x + 4 + hash(i + sd * 3) * (w - 16), my = topo + 14 + hash(i * 5 + sd) * (h - 30), mw = 6 + hash(i) * 8, mh = 4 + hash(i * 2) * 5; R(c, mx - 1, my - 1, mw + 2, mh + 2, sh(cor, .82)); tijolo(c, mx, my, mw, mh, '#b0583a', sd + i); }
    // platibanda com cornija e pináculos
    R(c, x - 3, topo - 2, w + 6, 4, moldura); R(c, x - 3, topo - 2, w + 6, 1, '#ffffff'); R(c, x - 3, topo + 2, w + 6, 1, sh(moldura, .6));
    R(c, x - 1, topo - 9, w + 2, 7, moldura); R(c, x - 1, topo - 9, w + 2, 1, sh(moldura, 1.1)); for (let i = 4; i < w - 4; i += 8) R(c, x + i, topo - 7, 4, 3, sh(moldura, .78));
    if (o.frontao !== false && w > 50) { const fx = x + w / 2; for (let j = 0; j < 8; j++) R(c, fx - 14 + j * 1.5, topo - 10 - j, 28 - j * 3, 1, j === 7 ? '#ffffff' : moldura); if (o.ano) txt(c, String(o.ano), fx, topo - 15, sh(cor, .5), { s: 1 }); }
    for (const px2 of [x - 3, x + w - 1]) { R(c, px2, topo - 13, 4, 4, moldura); R(c, px2 + 1, topo - 15, 2, 2, moldura); }
    // pilastras
    for (const px2 of [x, x + w - 4]) { R(c, px2, topo + 2, 4, h - 2, moldura); R(c, px2, topo + 2, 1, h - 2, '#ffffff'); R(c, px2 + 3, topo + 2, 1, h - 2, sh(moldura, .7)); }
    // andares
    const nj = Math.max(1, Math.floor((w - 12) / 16));
    for (let a = 0; a < andares; a++) { const yb = topo + 6 + a * ah, terreo = a === andares - 1;
      R(c, x + 2, yb + ah - 2, w - 4, 2, moldura); R(c, x + 2, yb + ah - 2, w - 4, 1, sh(moldura, 1.1));
      for (let j = 0; j < nj; j++) { const jx = x + 6 + j * ((w - 12) / nj) + ((w - 12) / nj - 10) / 2, jy = yb + 5, jh = ah - 11;
        if (terreo && (j === Math.floor(nj / 2) || (o.loja && j % 2 === 0))) { // porta
          R(c, jx - 1, jy - 2, 12, jh + 4, moldura); R(c, jx, jy, 10, jh + 2, o.porta || '#5a3a24'); R(c, jx + 4, jy, 2, jh + 2, sh(o.porta || '#5a3a24', .6)); R(c, jx + 1, jy + 1, 3, jh, sh(o.porta || '#5a3a24', 1.2)); R(c, jx + 6, jy + 1, 3, jh, sh(o.porta || '#5a3a24', 1.1)); R(c, jx, jy, 10, 4, '#2a2620'); for (let k = 1; k < 10; k += 3) R(c, jx + k, jy + 1, 1, 2, '#8a8478'); R(c, jx + 3, jy + jh * .55, 1, 2, '#e8c870'); R(c, jx + 6, jy + jh * .55, 1, 2, '#e8c870');
          R(c, jx - 2, jy + jh + 2, 14, 2, '#a8a094'); continue; }
        // janela com veneziana (aberta ou fechada) e verga em arco de degrau
        janelaReg(jx, jy, 10, jh); R(c, jx - 1, jy - 3, 12, jh + 4, moldura); R(c, jx + 1, jy - 4, 8, 1, moldura); R(c, jx, jy, 10, jh, '#1e2228'); R(c, jx + 1, jy + 1, 3, jh - 2, '#3a4a5a'); R(c, jx + 1, jy + 1, 1, 3, 'rgba(255,255,255,.35)');
        const ven = o.venezianas || pick(['#3a7a4a', '#2a5a8a', '#7a3a2a', '#3a6a7a', '#6a4a8a'], sd + j), fechada = hash(sd * 7 + j + a * 3) > .55;
        if (fechada) { R(c, jx, jy, 10, jh, ven); for (let k = 1; k < jh; k += 2) R(c, jx, jy + k, 10, 1, sh(ven, .75)); R(c, jx + 4, jy, 2, jh, sh(ven, .6)); }
        else { R(c, jx - 4, jy, 3, jh, ven); R(c, jx + 11, jy, 3, jh, ven); for (let k = 1; k < jh; k += 2) { R(c, jx - 4, jy + k, 3, 1, sh(ven, .72)); R(c, jx + 11, jy + k, 3, 1, sh(ven, .72)); } }
        R(c, jx - 2, jy + jh, 14, 2, sh(moldura, .9)); R(c, jx - 2, jy + jh + 2, 14, 1, 'rgba(0,0,0,.3)');
        if (!terreo && (o.sacada || hash(sd + j * 3) > .5)) { // sacada de ferro com floreira
          R(c, jx - 3, jy + jh, 16, 2, '#8a8478'); for (let k = 0; k <= 16; k += 2) R(c, jx - 3 + k, jy + jh - 7, 1, 7, '#2a2a2e'); R(c, jx - 3, jy + jh - 8, 17, 1, '#2a2a2e'); R(c, jx - 3, jy + jh - 4, 17, 1, '#2a2a2e');
          if (hash(j + sd * 5) > .5) { R(c, jx - 1, jy + jh - 4, 6, 3, '#a8502a'); for (let k = 0; k < 4; k++) R(c, jx - 1 + k * 2, jy + jh - 7 - (k % 2), 1, 3, pick(['#3a8a3a', '#5aa84a'], k)); R(c, jx + 1, jy + jh - 8, 1, 1, pick(['#e84a6a', '#f2c94c', '#ffffff'], j)); } } } }
    // fios e oclusão no pé
    for (let j = 0; j < 8; j++) R(c, x, base - 8 + j, w, 1, `rgba(0,0,0,${(j / 8 * .28).toFixed(3)})`);
    R(c, x - 2, base, w + 4, 1, 'rgba(0,0,0,.35)');
    return { topo, h };
  }
  // casinha térrea (vila de pescadores, beira de rio): parede colorida, telhado de duas águas, janela e porta
  function casinha(c, x, base, w, h, cor, sd = 0, o = {}) {
    const topo = base - h; R(c, x - 1, topo - 1, w + 2, h + 1, sh(cor, .5)); reboco(c, x, topo, w, h, cor, sd); R(c, x, topo, w, 2, sh(cor, 1.15));
    R(c, x, base - 6, w, 6, o.barra || sh(cor, .75)); for (let i = 0; i < w; i += 3) R(c, x + i, base - 6, 1, 1, sh(cor, .6));
    const tel = o.telha || '#a8482a', th = Math.min(14, Math.round(w * .28)); for (let j = 0; j < th; j++) { const u = (j + 1) / th, ww = Math.max(4, Math.round((w + 10) * u)), xx = x + Math.round((w - ww) / 2); R(c, xx, topo - th + j, ww, 1, j % 3 === 2 ? sh(tel, .72) : tel); R(c, xx, topo - th + j, 1, 1, sh(tel, 1.3)); R(c, xx + ww - 1, topo - th + j, 1, 1, sh(tel, .6)); for (let i = (j % 2) * 2; i < ww; i += 4) R(c, xx + i, topo - th + j, 1, 1, sh(tel, j % 3 ? 1.12 : .85)); } R(c, x + Math.round(w / 2) - 1, topo - th - 1, 3, 1, sh(tel, .55));
    R(c, x - 5, topo, w + 10, 2, sh(tel, .55));
    const dx = x + Math.round(w * .62); R(c, dx - 1, base - 22, 12, 22, sh(cor, .55)); R(c, dx, base - 21, 10, 21, o.porta || '#5a3a24'); R(c, dx, base - 21, 10, 1, sh(o.porta || '#5a3a24', 1.3)); R(c, dx + 7, base - 11, 1, 2, '#e8c870');
    const jx = x + 6; janelaReg(jx, topo + 11, 12, 10); R(c, jx - 1, topo + 10, 14, 12, '#f2efe6'); R(c, jx, topo + 11, 12, 10, '#24282e'); R(c, jx + 1, topo + 12, 4, 8, '#4a5a6a'); R(c, jx + 6, topo + 11, 1, 10, '#f2efe6'); R(c, jx - 2, topo + 22, 16, 2, '#d8d2c6');
    if (o.varal) { linha(c, x + w + 4, topo + 6, x + w + 40, topo + 8, '#e8e2d2'); }
    for (let j = 0; j < 6; j++) R(c, x, base - 6 + j, w, 1, `rgba(0,0,0,${(j / 6 * .3).toFixed(3)})`);
  }
  // prédio moderno (orla, aeroporto): vidro espelhado com reflexo do céu
  function predio(c, x, base, w, h, cor, sd = 0, o = {}) { const topo = base - h; R(c, x - 1, topo - 1, w + 2, h + 1, sh(cor, .5)); reboco(c, x, topo, w, h, cor, sd);
    for (let y = topo + 4; y < base - 8; y += 9) { R(c, x + 2, y + 6, w - 4, 2, sh(cor, .85)); for (let xx = x + 4; xx < x + w - 6; xx += 7) { janelaReg(xx, y, 5, 6); R(c, xx, y, 5, 6, o.vidro || '#4a6a8a'); R(c, xx, y, 2, 2, 'rgba(255,255,255,.35)'); R(c, xx + 4, y, 1, 6, 'rgba(0,0,0,.25)'); } }
    R(c, x, topo, w, 2, sh(cor, 1.2)); R(c, x + w - 3, topo, 3, h, sh(cor, .75)); }

  /* ============================== NATUREZA ============================== */
  // coqueiro em sprite (3 quadros de vento) do Origens, em escala
  const coqueiro = (c, x, base, e, t, sd) => { const fs = Math.sin(t * 1.3 + sd * .7), f = fs > .4 ? 2 : fs < -.4 ? 0 : 1; c.drawImage(arvoreSpr('coqueiro', (sd % 5) + 1, f), Math.round(x - 28 * e), Math.round(base - 72 * e), Math.round(56 * e), Math.round(72 * e)); };
  const sprArv = (c, tipo, x, base, e, t, sd) => { const fs = Math.sin(t * 1.3 + sd * .7), f = fs > .4 ? 2 : fs < -.4 ? 0 : 1; c.drawImage(arvoreSpr(tipo, (Math.abs(sd) % 5) + 1, f), Math.round(x - 28 * e), Math.round(base - 72 * e), Math.round(56 * e), Math.round(72 * e)); };
  // árvore grande da mata atlântica (cabruca): tronco alto, raízes tabulares, copa em camadas, cipó
  function arvoreMata(c, x, base, h, sd = 0, P = {}) { const tr = P.tronco || '#6a5440', cp = P.copa || ['#1e4a2a', '#2e6a36', '#4a8a46', '#7ab060'];
    for (let j = 0; j < h * .62; j++) { const ww = 5 + Math.max(0, 8 - j * .4); R(c, x - ww / 2, base - j, ww, 1, tr); R(c, x - ww / 2, base - j, 1, 1, sh(tr, 1.35)); R(c, x + ww / 2 - 1, base - j, 1, 1, sh(tr, .65)); if (j % 9 === 4) R(c, x - ww / 2 + 1, base - j, ww - 2, 1, sh(tr, .82)); }
    for (const d of [-1, 1]) for (let j = 0; j < 10; j++) R(c, x + d * (3 + j), base - 10 + j, 2, 1, sh(tr, .9)); // raízes tabulares
    for (let k = 0; k < 4; k++) { const a = -Math.PI / 2 + (k - 1.5) * .6, L = h * .25; linha(c, x, base - h * .55, x + Math.cos(a) * L, base - h * .55 + Math.sin(a) * L * .5, sh(tr, .9), 2); }
    const cx = x, cy = base - h * .78, rx = h * .36, ry = h * .15, cachos = [];
    for (let i = 0; i < 34; i++) { const a = hash(sd * 3 + i) * TAU, r = Math.sqrt(hash(sd + i * 7)), px2 = cx + Math.cos(a) * rx * r + (hash(i * 11 + sd) - .5) * 8, py = cy + Math.sin(a) * ry * r * 1.3; cachos.push([px2, py, 6 + hash(i * 13 + sd) * 8]); }
    cachos.sort((a, b) => b[1] - a[1]);
    for (const [px2, py, r] of cachos) { oval(c, px2 + 1, py + 2, r + 1, r * .62 + 1, cp[0]); }
    for (const [px2, py, r] of cachos) { oval(c, px2, py, r, r * .6, cp[1]); oval(c, px2 - r * .25, py - r * .22, r * .62, r * .36, cp[2]); R(c, px2 - r * .5, py - r * .45, Math.max(1, r * .4), 1, cp[3]); for (let k = 0; k < 3; k++) R(c, px2 - r + hash(k + px2) * r * 2, py + r * .3, 1, 2, cp[0]); }
    if (hash(sd) > .4) for (let j = 0; j < h * .5; j += 2) R(c, x + 6 + Math.sin(j * .2 + sd) * 2, cy + 6 + j, 1, 2, '#3a5a2a'); // cipó
    for (let i = 0; i < 30; i++) R(c, cx - rx + hash(i * 5 + sd) * rx * 2, cy - ry + hash(i * 3 + sd) * ry * 2, 1, 1, i % 2 ? cp[3] : cp[0]); }
  // cacaueiro com frutos no tronco (Ilhéus = terra do cacau)
  function cacaueiro(c, x, base, e, t, sd) { sprArv(c, 'cacau', x, base, e, t, sd); }
  // vitória-régia / aguapé / pedra com musgo
  function pedra(c, x, base, w, h, cor = '#7a7a72', sd = 0, o = {}) { // pedra arredondada: corpo, luz em cima à esquerda, sombra embaixo, rachadura, musgo
    const rx = w / 2, ry = h, cy = base;
    for (let j = 0; j < h; j++) { const v = 1 - j / h, ww = Math.round(rx * Math.sqrt(Math.max(0, 1 - v * v * .92)) * (.92 + .08 * Math.sin(j * .9 + sd))); if (ww <= 0) continue; const y = base - j - 1;
      R(c, x - ww, y, ww * 2, 1, cor); R(c, x - ww, y, Math.max(1, Math.round(ww * .55)), 1, sh(cor, 1.12)); R(c, x + Math.round(ww * .45), y, Math.max(1, Math.round(ww * .55)), 1, sh(cor, .82)); if (j > h * .72) R(c, x - Math.round(ww * .7), y, Math.max(1, Math.round(ww * .6)), 1, sh(cor, 1.28)); }
    ruido(c, x - rx, base - h, w, h, [sh(cor, .78), sh(cor, 1.18)], .05, sd);
    let lx = x - rx * .2 + hash(sd) * rx * .4, ly = base - h * .7; for (let k = 0; k < 4; k++) { const nx = lx + (hash(sd + k) - .4) * 5, ny = ly + 3; linha(c, lx, ly, nx, ny, sh(cor, .6)); lx = nx; ly = ny; }
    if (o.musgo !== false) for (let i = 0; i < w / 3; i++) { const mx = x - rx * .8 + hash(i * 3 + sd) * rx * 1.2, my = base - h + 1 + hash(i * 5 + sd) * h * .25; R(c, mx, my, 2, 1, pick(['#5a7a3a', '#6a8a42'], i)); }
    R(c, x - rx - 1, base - 1, w + 2, 1, 'rgba(0,0,0,.35)'); }
  function gaivotas(c, t, camL, n, sd, y0 = 30, y1 = 110) { for (let i = 0; i < n; i++) { const per = 40 + hash(i + sd) * 30, q = ((t + hash(i * 3 + sd) * per) % per) / per, dir = hash(i + sd * 2) > .5 ? 1 : -1, x = dir > 0 ? -30 + q * 560 : 530 - q * 560, y = y0 + hash(i * 7 + sd) * (y1 - y0) + Math.sin(t * .8 + i) * 6, f = Math.floor(t * 5 + i) % 4, asa = [0, -1, -2, -1][f];
    R(c, x - 1, y, 3, 1, '#f2f2ee'); R(c, x - 4, y + asa, 3, 1, '#e8e8e2'); R(c, x + 2, y + asa, 3, 1, '#e8e8e2'); R(c, x - 5, y + asa + (asa ? 1 : 0), 1, 1, '#4a4a50'); R(c, x + 5, y + asa + (asa ? 1 : 0), 1, 1, '#4a4a50'); R(c, x + dir * 2, y, 1, 1, '#e8a030'); } }
  function garca(c, x, y, t, sd) { const bica = Math.sin(t * .6 + sd) > .7 ? 3 : 0; R(c, x - 3, y - 12, 6, 6, '#f6f6f2'); R(c, x - 4, y - 11, 2, 4, '#d8d8d2'); R(c, x + 2, y - 18 + bica, 2, 7 - bica, '#f6f6f2'); R(c, x + 2, y - 20 + bica, 3, 2, '#f6f6f2'); R(c, x + 5, y - 19 + bica, 3, 1, '#e8b030'); R(c, x - 1, y - 6, 1, 6, '#2a2a2a'); R(c, x + 1, y - 6, 1, 6, '#2a2a2a'); }
  function caranguejo(c, x, y, t, sd, cor = '#c8501a') { const p = Math.floor(t * 8 + sd) % 2; R(c, x - 3, y - 3, 7, 3, cor); R(c, x - 3, y - 3, 7, 1, sh(cor, 1.25)); R(c, x - 5, y - 4 - p, 2, 2, sh(cor, 1.1)); R(c, x + 4, y - 4 - (1 - p), 2, 2, sh(cor, 1.1)); R(c, x - 1, y - 4, 1, 1, '#1a1a1a'); R(c, x + 2, y - 4, 1, 1, '#1a1a1a'); for (let k = 0; k < 3; k++) { R(c, x - 4 + k, y, 1, 1, sh(cor, .7)); R(c, x + 3 + k, y, 1, 1, sh(cor, .7)); } }

  /* ============================== BARCOS E COISAS DE PRAIA ============================== */
  function barco(c, x, y, w, cor, t, sd, o = {}) { const bal = Math.round(Math.sin(t * 1.4 + sd) * 1); y += bal;
    for (let j = 0; j < 6; j++) R(c, x + j, y + j, w - j * 2, 1, j === 0 ? sh(cor, 1.25) : j > 3 ? sh(cor, .65) : cor); R(c, x + 2, y + 2, w - 4, 1, '#f2efe6');
    if (o.vela) { R(c, x + w / 2, y - 22, 1, 22, '#5a4a3a'); for (let j = 0; j < 20; j++) R(c, x + w / 2 + 1, y - 21 + j, Math.round(j * .6), 1, j % 4 ? '#f2efe6' : '#d8d2c6'); }
    if (o.cabine) { R(c, x + w * .3, y - 6, w * .35, 6, '#f2efe6'); R(c, x + w * .32, y - 5, w * .1, 3, '#4a6a8a'); R(c, x + w * .46, y - 5, w * .1, 3, '#4a6a8a'); }
    R(c, x + 2, y + 6, w - 4, 1, 'rgba(0,0,0,.25)'); R(c, x - 2, y + 7, w + 4, 1, 'rgba(255,255,255,.35)'); }
  function navio(c, x, base, w, t, sd, o = {}) { const casco = o.casco || '#2a3a5a'; R(c, x, base - 12, w, 12, casco); R(c, x, base - 4, w, 4, '#a8302a'); R(c, x, base - 12, w, 1, sh(casco, 1.4)); for (let i = 0; i < 6; i++) R(c, x + w - 6 + i, base - 12 + i * 2, 6 - i, 2, casco);
    for (let i = 0; i < (w - 30) / 7; i++) for (let j = 0; j < 2; j++) R(c, x + 6 + i * 7, base - 17 - j * 4, 6, 3, pick(['#c84a2a', '#2a6ab8', '#3a8a4a', '#d8a020', '#8a3a8a', '#9a9a9a'], i * 2 + j + sd));
    R(c, x + 4, base - 28, 12, 16, '#f2efe6'); for (let k = 0; k < 3; k++) R(c, x + 6, base - 26 + k * 4, 8, 2, '#4a5a6a'); R(c, x + 8, base - 34, 4, 6, '#c8302a'); fumaca(c, x + 10, base - 36, t, 4, 16, '#c8c4c0', .35); }
  function guardaSol(c, x, base, cor, sd = 0, t = 0) { const a = pick([['#e84a3a', '#f2efe6'], ['#2a7ac8', '#f2efe6'], ['#f2c030', '#e84a3a'], ['#3aa86a', '#f2efe6']], sd), bal = Math.round(Math.sin(t * 1.1 + sd) * .5); R(c, x, base - 26, 1, 26, '#c8c0b0'); R(c, x + 1, base - 26, 1, 26, '#8a8478');
    for (let j = 0; j < 7; j++) { const ww = 6 + j * 3; for (let i = 0; i < ww * 2; i += 2) R(c, x - ww + i + bal, base - 33 + j, 2, 1, Math.floor((i - ww + 100) / 6) % 2 ? a[0] : a[1]); } R(c, x - 18, base - 26, 36, 1, sh(a[0], .6)); R(c, x, base - 35, 1, 2, '#c8c0b0');
    oval(c, x + 6, base, 16, 2, 'rgba(60,40,20,.22)'); }
  function cadeiraPraia(c, x, base, cor = '#e84a3a') { linha(c, x, base, x + 8, base - 10, '#c8c0b0'); linha(c, x + 10, base, x + 4, base - 6, '#c8c0b0'); for (let j = 0; j < 9; j++) R(c, x + 1 + j * .8, base - 2 - j, 3, 1, j % 2 ? cor : '#f2efe6'); }
  function barraca(c, x, base, w, cor, nome, sd = 0) { // barraca de praia de madeira com toldo de palha
    R(c, x, base - 30, 2, 30, '#6a4a2a'); R(c, x + w - 2, base - 30, 2, 30, '#6a4a2a'); R(c, x - 4, base - 36, w + 8, 6, '#c8a858'); for (let i = 0; i < w + 8; i += 2) R(c, x - 4 + i, base - 30, 1, 2 + (i % 4 ? 1 : 0), '#a8883a'); for (let i = 0; i < w + 8; i += 3) R(c, x - 4 + i, base - 36, 1, 1, '#e8d080');
    R(c, x + 2, base - 14, w - 4, 14, cor); R(c, x + 2, base - 14, w - 4, 2, sh(cor, 1.25)); for (let i = 4; i < w - 4; i += 6) R(c, x + i, base - 12, 1, 12, sh(cor, .8)); if (nome) { R(c, x + 4, base - 28, w - 8, 9, '#f2efe6'); txt(c, nome, x + w / 2, base - 27, '#2a1a10', { s: 1 }); }
    for (let k = 0; k < 4; k++) R(c, x + 6 + k * 6, base - 18, 3, 4, pick(['#5aa84a', '#e8c040', '#c84a3a', '#f2efe6'], k + sd)); }
  function bandeirinhas(c, x0, x1, y, t, sd, sag = 8) { let px = x0; for (let i = 0; i <= 24; i++) { const u = i / 24, x = x0 + (x1 - x0) * u, yy = y + Math.sin(u * Math.PI) * sag; if (i) linha(c, px, y + Math.sin((i - 1) / 24 * Math.PI) * sag, x, yy, '#3a3a3a'); px = x; if (i % 2 === 0 && i < 24) { const cor = pick(['#e84a3a', '#f2c030', '#3a8ae8', '#3aa84a', '#e84aa8', '#f2efe6'], i + sd), bal = Math.round(Math.sin(t * 3 + i) * .6); for (let j = 0; j < 4; j++) R(c, x - 2 + j * .5 + bal, yy + 1 + j, 4 - j, 1, cor); } } }
  function poste(c, x, base, h = 60, o = {}) { const cor = o.cor || '#2a2e34'; R(c, x - 1, base - h, 3, h, cor); R(c, x, base - h, 1, h, sh(cor, 1.6)); R(c, x - 3, base - 6, 7, 6, sh(cor, .8)); R(c, x - 3, base - 6, 7, 1, sh(cor, 1.4));
    if (o.colonial) { R(c, x - 4, base - h - 10, 9, 10, cor); R(c, x - 3, base - h - 9, 7, 7, o.aceso ? '#ffe8a0' : '#c8c8b0'); R(c, x - 5, base - h - 12, 11, 2, cor); R(c, x - 1, base - h - 14, 3, 2, cor); }
    else { R(c, x, base - h, 14, 2, cor); R(c, x + 10, base - h + 2, 8, 3, sh(cor, .8)); R(c, x + 11, base - h + 5, 6, 1, o.aceso ? '#fff2c0' : '#a8a8a0'); } }
  function lixeira(c, x, base, cor = '#3c8a3a') { R(c, x - 4, base - 12, 9, 12, sh(cor, .6)); R(c, x - 3, base - 12, 7, 12, cor); R(c, x - 3, base - 12, 2, 12, sh(cor, 1.25)); R(c, x - 5, base - 13, 11, 2, sh(cor, 1.1)); for (let k = 0; k < 3; k++) R(c, x - 2 + k * 2, base - 9, 1, 7, sh(cor, .72)); }
  function banco(c, x, base, cor = '#7a5434') { R(c, x, base - 9, 24, 2, cor); R(c, x, base - 9, 24, 1, sh(cor, 1.3)); R(c, x, base - 15, 24, 2, cor); R(c, x + 2, base - 7, 2, 7, '#2a2a2e'); R(c, x + 20, base - 7, 2, 7, '#2a2a2e'); R(c, x + 2, base - 15, 1, 6, '#2a2a2e'); R(c, x + 21, base - 15, 1, 6, '#2a2a2e'); oval(c, x + 12, base, 14, 1, 'rgba(0,0,0,.25)'); }
  function carro(c, x, base, cor, dir = 1, o = {}) { const w = o.w || 34; R(c, x, base - 10, w, 7, sh(cor, .55)); R(c, x + 1, base - 10, w - 2, 6, cor); R(c, x + 1, base - 10, w - 2, 1, sh(cor, 1.3)); R(c, x + 7, base - 16, w - 15, 6, cor); R(c, x + 9, base - 15, (w - 19) / 2, 4, '#4a6a8a'); R(c, x + 10 + (w - 19) / 2, base - 15, (w - 19) / 2 - 1, 4, '#3a5a7a'); R(c, x + 9, base - 15, 2, 2, 'rgba(255,255,255,.5)');
    for (const wx of [x + 7, x + w - 8]) { R(c, wx - 3, base - 5, 7, 5, '#141416'); R(c, wx - 1, base - 3, 3, 2, '#8a8a90'); } R(c, dir > 0 ? x + w - 2 : x, base - 8, 2, 2, '#fff2c0'); R(c, dir > 0 ? x : x + w - 2, base - 8, 2, 2, '#c42a1a'); oval(c, x + w / 2, base, w / 2 + 2, 1, 'rgba(0,0,0,.3)'); }
  function onibus(c, x, base, cor, nome, dir = 1) { const w = 96; R(c, x - 1, base - 31, w + 2, 26, '#141210'); R(c, x, base - 30, w, 25, cor); R(c, x, base - 30, w, 2, sh(cor, 1.3)); R(c, x, base - 12, w, 4, sh(cor, .6)); R(c, x, base - 16, w, 2, '#f2efe6');
    for (let k = 0; k < 6; k++) { R(c, x + 6 + k * 13, base - 27, 11, 9, '#2a3a4a'); R(c, x + 7 + k * 13, base - 26, 3, 7, '#5a7a9a'); } R(c, dir > 0 ? x + w - 8 : x + 2, base - 27, 6, 18, '#2a3a4a'); R(c, x + 30, base - 31, 36, 4, '#141210'); if (nome) txt(c, nome, x + 48, base - 30, '#ffe24a', { s: 1 });
    for (const wx of [x + 18, x + w - 18]) { R(c, wx - 5, base - 7, 11, 7, '#0e0e10'); R(c, wx - 2, base - 5, 5, 3, '#8a929a'); } R(c, dir > 0 ? x + w - 2 : x, base - 12, 2, 3, '#fff0b0'); oval(c, x + w / 2, base, w / 2 + 4, 2, 'rgba(0,0,0,.3)'); }

  /* ============================== CHÃO ============================== */
  // tipos novos de Ilhéus; o resto (terra, seca, asfalto, cimento, piso, metal, cais, grama) vem do Origens
  function chao(c, tipo, sd = 0, o = {}) {
    const y0 = 212, w = c.canvas.width;
    if (tipo === 'areia') { const base = o.cor || '#e2c890', esc = sh(base, .86), cla = sh(base, 1.08);
      for (let y = y0; y < LH; y++) R(c, 0, y, w, 1, mix(base, sh(base, .9), (y - y0) / (LH - y0)));
      ruido(c, 0, y0, w, LH - y0, [esc, cla, sh(base, .94), '#f6e8c0'], .3, sd);
      for (let x = 0; x < w; x += 2) { const y = 226 + Math.round(Math.sin(x * .02 + sd) * 3 + Math.sin(x * .07) * 1.5); R(c, x, y, 2, 1, cla); R(c, x, y + 1, 2, 1, esc); } // ondulação do vento
      for (let i = 0; i < w / 7; i++) { const x = hash(i + sd) * w, y = 216 + hash(i * 3 + sd) * 52, q = hash(i * 7 + sd);
        if (q < .2) { R(c, x, y, 3, 2, pick(['#f2e8e0', '#e8c8b8', '#d8a890', '#f8f0e8'], i)); R(c, x, y, 2, 1, '#ffffff'); } // concha
        else if (q < .28) { oval(c, x, y, 3, 1, sh(base, .8)); oval(c, x + 5, y + 2, 3, 1, sh(base, .8)); } // pegada
        else if (q < .32) { R(c, x, y, 4, 1, '#6a5a3a'); R(c, x + 1, y - 1, 2, 1, '#8a7a4a'); } // graveto
        else if (q < .35) { R(c, x, y, 5, 2, '#3a6a2a'); R(c, x + 1, y - 2, 1, 2, '#5a8a3a'); R(c, x + 3, y - 1, 1, 1, '#5a8a3a'); } // rasteirinha
        else if (q < .37) { R(c, x, y, 3, 3, '#5a3a2a'); R(c, x, y, 3, 1, '#8a5a3a'); } // coco seco
        else if (q < .39) { R(c, x, y, 2, 1, pick(['#e84a3a', '#2a7ac8', '#f2c030'], i)); } }
      if (o.molhada) for (let y = y0; y < y0 + 8; y++) R(c, 0, y, w, 1, `rgba(90,70,40,${(.25 - (y - y0) * .03).toFixed(3)})`);
      R(c, 0, y0, w, 1, sh(base, 1.12)); return; }
    if (tipo === 'ondas') { // calçadão de pedra portuguesa em ondas (Soares Lopes): pedrinhas miúdas, onda preta fina em perspectiva
      const cla = o.a || '#ece6d8', esc = o.b || '#34343a'; R(c, 0, y0, w, LH - y0, cla);
      for (let y = y0; y < LH; y += 2) for (let x = (y / 2) % 2 ? 1 : 0; x < w; x += 2) { const q = hash(x * .71 + y * 3.13 + sd); if (q > .78) R(c, x, y, 1, 1, sh(cla, .9)); else if (q < .06) R(c, x, y, 1, 1, '#ffffff'); }
      let y = y0 + 6, k = 0; while (y < LH + 6) { const per = 40 + k * 6, amp = 2 + k * .6, esp = 2 + (k > 2 ? 1 : 0);
        for (let x = 0; x < w; x++) { const yy = Math.round(y + Math.sin((x + k * 17) * (TAU / per)) * amp); R(c, x, yy, 1, esp, esc); if (x % 2 === 0 && hash(x + k * 31) > .7) R(c, x, yy - 1, 1, 1, 'rgba(0,0,0,.18)'); }
        y += 9 + k * 3; k++; }
      for (let i = 0; i < w / 30; i++) { const x = hash(i * 3 + sd) * w, yy = y0 + 6 + hash(i * 7 + sd) * (LH - y0 - 8); oval(c, x, yy, 4 + hash(i) * 8, 1, 'rgba(60,50,40,.14)'); }
      R(c, 0, y0, w, 3, '#c8c0b0'); R(c, 0, y0, w, 1, '#f8f4ea'); R(c, 0, y0 + 3, w, 1, 'rgba(0,0,0,.22)'); return; }
    if (tipo === 'paralelepipedo') { const b = o.cor || '#8a8478'; R(c, 0, y0, w, LH - y0, sh(b, .55));
      for (let y = y0, r = 0; y < LH; r++) { const hh = 4 + Math.floor(r * .5); for (let x = -(r % 2) * 4; x < w; x += 9) { const q = .82 + hash(x * .3 + r * 17 + sd) * .32, cor = sh(b, q); R(c, x + 1, y + 1, 7, hh - 1, cor); R(c, x + 1, y + 1, 7, 1, sh(cor, 1.18)); R(c, x + 7, y + 2, 1, hh - 2, sh(cor, .75)); if (hash(x + r * 3) > .9) R(c, x + 3, y + 2, 2, 1, sh(cor, .7)); if (hash(x * 3 + r) > .92) R(c, x + 1, y + hh - 1, 2, 1, '#4a7a3a'); } y += hh; }
      R(c, 0, y0, w, 2, sh(b, 1.25)); R(c, 0, y0 + 2, w, 1, 'rgba(0,0,0,.3)'); return; }
    if (tipo === 'lama') { const b = o.cor || '#4a3a2a'; for (let y = y0; y < LH; y++) R(c, 0, y, w, 1, mix(b, sh(b, .7), (y - y0) / (LH - y0))); ruido(c, 0, y0, w, LH - y0, [sh(b, .8), sh(b, 1.15), '#5a4a32', '#3a2a1e'], .25, sd);
      for (let i = 0; i < w / 10; i++) { const x = hash(i + sd) * w, y = 218 + hash(i * 3) * 48, q = hash(i * 5); if (q < .3) { oval(c, x, y, 6 + hash(i) * 8, 1.5, 'rgba(120,150,170,.35)'); R(c, x - 2, y - 1, 4, 1, 'rgba(220,235,255,.35)'); } else if (q < .45) { R(c, x, y, 2, 2, '#2a1a10'); R(c, x, y, 2, 1, '#5a4a3a'); } else if (q < .52) { R(c, x, y, 3, 1, '#d8d0c0'); } else if (q < .6) linha(c, x, y, x + 10, y + 1, '#2e2216'); }
      R(c, 0, y0, w, 1, sh(b, 1.3)); return; }
    if (tipo === 'deck') { for (let y = y0; y < LH; y += 4) { const b = pick(['#b88a5a', '#a87a4a', '#c0925e'], y + sd); R(c, 0, y, w, 4, b); R(c, 0, y, w, 1, sh(b, 1.18)); R(c, 0, y + 3, w, 1, '#2a2018'); for (let x = (y * 13) % 60; x < w; x += 60 + (y % 5) * 6) { R(c, x, y, 1, 3, '#2a2018'); R(c, x + 3, y + 1, 1, 1, '#d8c8a0'); } } ruido(c, 0, y0, w, LH - y0, ['rgba(255,240,200,.12)', 'rgba(0,0,0,.12)'], .06, sd); return; }
    if (tipo === 'tapete') { const b = o.cor || '#7a1a22', d = o.desenho || '#c8963a'; R(c, 0, y0, w, LH - y0, b); for (let y = y0 + 6; y < LH; y += 14) for (let x = (y % 28 ? 7 : 0); x < w; x += 14) { R(c, x - 1, y, 3, 1, d); R(c, x, y - 1, 1, 3, d); R(c, x - 3, y + 3, 1, 1, sh(d, .7)); R(c, x + 3, y + 3, 1, 1, sh(d, .7)); } R(c, 0, y0 + 2, w, 2, d); R(c, 0, LH - 6, w, 2, d); ruido(c, 0, y0, w, LH - y0, [sh(b, .85), sh(b, 1.1)], .12, sd); R(c, 0, y0, w, 2, sh(b, .5)); return; }
    if (tipo === 'taco') { const b = o.cor || '#8a5a32'; for (let y = y0; y < LH; y += 6) for (let x = Math.floor(hash(y) * 24) - 24; x < w; x += 24) { const cor = sh(b, .93 + hash(x + y * 3 + sd) * .14); R(c, x, y, 23, 5, cor); R(c, x, y, 23, 1, sh(cor, 1.08)); R(c, x + 22, y, 1, 5, sh(cor, .8)); R(c, x, y + 5, 23, 1, sh(cor, .86)); for (let k = 3; k < 22; k += 7) R(c, x + k, y + 2, 4, 1, sh(cor, .95)); } R(c, 0, y0, w, 2, sh(b, .5)); for (let y = y0; y < y0 + 20; y += 2) R(c, 0, y, w, 1, `rgba(255,240,210,${(.08 - (y - y0) * .004).toFixed(3)})`); return; }
    if (tipo === 'ladrilho') { const a = o.a || '#c8402a', b2 = o.b || '#e8dcc0'; for (let y = y0; y < LH; y += 8) for (let x = 0; x < w; x += 8) { const k = ((x + y) / 8) % 2; R(c, x, y, 8, 8, k ? a : b2); R(c, x + 3, y + 3, 2, 2, k ? b2 : a); R(c, x, y, 8, 1, 'rgba(255,255,255,.18)'); R(c, x, y, 1, 8, 'rgba(0,0,0,.2)'); if (hash(x * 3 + y + sd) > .93) linha(c, x + 1, y + 1, x + 6, y + 6, 'rgba(0,0,0,.35)'); } R(c, 0, y0, w, 2, '#3a2a20'); return; }
    return O.chao(c, tipo, sd, o);
  }
  // pé de calçada/beira (borda de concreto ou meio-fio) por cima do chão
  function meioFio(c, w, y, cor = '#b8b0a2') { R(c, 0, y, w, 3, cor); R(c, 0, y, w, 1, sh(cor, 1.2)); R(c, 0, y + 3, w, 1, 'rgba(0,0,0,.3)'); for (let x = 0; x < w; x += 18) R(c, x, y, 1, 3, sh(cor, .75)); }

  /* ============================== INTERIORES ============================== */
  function paredeInterna(c, w, P = {}, sd = 0) { const cor = P.cor || '#e8d8b8', top = P.top || 0, rod = P.rodape ?? 192;
    reboco(c, 0, top, w, rod - top, cor, sd);
    if (P.azulejo) azulejo(c, 0, P.azulejo[2] ?? 150, w, rod - (P.azulejo[2] ?? 150), P.azulejo[0], P.azulejo[1], 6);
    if (P.faixa) { R(c, 0, P.faixa[0], w, 3, P.faixa[1]); R(c, 0, P.faixa[0], w, 1, sh(P.faixa[1], 1.25)); }
    R(c, 0, rod, w, 20, P.rodapeCor || sh(cor, .6)); R(c, 0, rod, w, 1, sh(P.rodapeCor || sh(cor, .6), 1.3));
    for (let j = 0; j < 14; j++) R(c, 0, rod - 14 + j, w, 1, `rgba(0,0,0,${(j / 14 * .18).toFixed(3)})`);
    if (P.teto !== false) { R(c, 0, top, w, 10, P.tetoCor || sh(cor, .55)); for (let x = 0; x < w; x += 22) R(c, x, top, 3, 10, sh(P.tetoCor || sh(cor, .55), .7)); R(c, 0, top + 10, w, 2, sh(cor, 1.1)); for (let j = 0; j < 10; j++) R(c, 0, top + 12 + j, w, 1, `rgba(0,0,0,${(.16 - j * .016).toFixed(3)})`); } }
  function quadro(c, x, y, w, h, P = {}) { R(c, x - 2, y - 2, w + 4, h + 4, P.moldura || '#6a4a24'); R(c, x - 2, y - 2, w + 4, 1, sh(P.moldura || '#6a4a24', 1.4)); R(c, x, y, w, h, P.fundo || '#d8c8a0'); if (P.foto) P.foto(c, x, y, w, h); R(c, x + w / 2, y - 6, 1, 4, '#3a3a3a'); R(c, x - 2, y + h + 2, w + 4, 1, 'rgba(0,0,0,.3)'); }
  function prateleiraGarrafas(c, x, y, w, sd = 0) { R(c, x, y, w, 3, '#5a3a20'); R(c, x, y, w, 1, '#8a6040'); for (let i = 2; i < w - 4; i += 5) { const h = 9 + Math.floor(hash(i + sd) * 6), cor = pick(['#2a6a3a', '#7a3a1a', '#c8a040', '#3a4a8a', '#e8e2d2', '#8a1a2a'], i + sd); R(c, x + i, y - h, 3, h, cor); R(c, x + i + 1, y - h - 3, 1, 3, sh(cor, .7)); R(c, x + i, y - h + 2, 1, h - 4, 'rgba(255,255,255,.35)'); if (hash(i * 3) > .5) R(c, x + i, y - h + 4, 3, 3, '#f2efe6'); } }

  /* ============================== FIRMA (HD) ============================== */
  // outdoor da Cacau Dourado redesenhado: estrutura de treliça, placa com moldura e refletores, pôster com
  // o Cacauzinho em pixel, desgaste e pichação; à noite os refletores acendem; nível alto = falha "ESTAMOS VENDO VOCE"
  function cacauzinho(c, x, y, s = 1, t = 0, sinistro = 0) {
    const Q = (a, b, w, h, col) => R(c, x + a * s, y + b * s, w * s, h * s, col);
    Q(-7, -12, 14, 24, '#3a2410'); Q(-6, -11, 12, 22, '#f2b830'); Q(-6, -11, 3, 22, '#ffd860'); Q(3, -11, 3, 22, '#d89a20'); for (let k = -8; k < 10; k += 4) Q(-6, k, 12, 1, '#d89a20');
    const pisca = sinistro > 0 && Math.sin(t * 7) > .6; Q(-4, -5, 3, 3, pisca ? '#ff2a2a' : '#1a1a1a'); Q(2, -5, 3, 3, pisca ? '#ff2a2a' : '#1a1a1a'); Q(-3, -5, 1, 1, '#ffffff'); Q(3, -5, 1, 1, '#ffffff');
    Q(-5, 1, 11, 2, '#1a1a1a'); Q(-5, 0, 1, 1, '#1a1a1a'); Q(5, 0, 1, 1, '#1a1a1a'); Q(-4, 3, 9, 2, '#c42a2a'); for (let k = -4; k < 5; k += 2) Q(k, 1, 1, 1, '#ffffff'); Q(-1, -15, 2, 4, '#3c8a3a'); Q(1, -16, 4, 2, '#5aa84a'); }
  function outdoorHD(c, x, y, s, t, nivel, i = 0) { const w = 84, h = 36, nt = noiteK(s), base = 214;
    // treliça de aço
    for (const px2 of [x + 18, x + w - 22]) { R(c, px2, y + h, 4, base - y - h, '#3a3e44'); R(c, px2, y + h, 1, base - y - h, '#6a7078'); for (let yy = y + h + 6; yy < base - 4; yy += 8) linha(c, px2, yy, px2 + 3, yy + 6, '#2a2e34'); R(c, px2 - 2, base - 3, 8, 3, '#5a5e64'); }
    R(c, x + 10, y + h + 10, w - 20, 2, '#3a3e44'); R(c, x - 2, y + h + 1, w + 4, 3, '#4a4e54'); R(c, x - 2, y + h + 1, w + 4, 1, '#7a8088'); for (let k = 0; k < w; k += 6) R(c, x + k, y + h + 4, 1, 3, '#2a2e34'); // passarela
    // placa
    R(c, x - 3, y - 3, w + 6, h + 6, '#1a1c20'); R(c, x - 2, y - 2, w + 4, h + 4, '#5a5e64'); R(c, x - 2, y - 2, w + 4, 1, '#9aa0a8');
    const falha = nivel >= 2 && hash(Math.floor(t * 4) + i) > .93;
    if (falha) { R(c, x, y, w, h, '#120606'); for (let k = 0; k < h; k += 2) R(c, x, y + k, w, 1, `rgba(255,40,40,${(.05 + hash(k + Math.floor(t * 20)) * .1).toFixed(3)})`); txt(c, 'ESTAMOS VENDO VOCE', x + w / 2, y + h / 2 - 3, '#ff3a3a', { s: 1 }); }
    else { R(c, x, y, w, h, '#f2e2b0'); for (let k = 0; k < h; k++) R(c, x, y + k, w, 1, mix('#f8ecc0', '#e8d098', k / h)); R(c, x, y, w, 7, '#c8901a'); R(c, x, y + 6, w, 1, '#8a5a10'); txt(c, 'CACAU DOURADO S.A.', x + w / 2, y + 1, '#fff6d0', { s: 1 });
      R(c, x + 4, y + 9, 22, 25, '#a8481a'); R(c, x + 5, y + 10, 20, 23, '#e87a2a'); cacauzinho(c, x + 15, y + 23, .9, t, nivel >= 3 ? 1 : 0);
      const sl = ['A ALEGRIA', 'DE ILHEUS', 'SORRIA!', 'ENERGIA DO', 'FUTURO', 'CHOCOLATE', 'DE VERDADE'], q = Math.floor(t / 4 + i) % 3; txt(c, sl[q * 2] || 'SORRIA!', x + 55, y + 13, '#5a2a10', { s: 1 }); txt(c, sl[q * 2 + 1] || '', x + 55, y + 21, '#5a2a10', { s: 1 }); R(c, x + 32, y + 30, 46, 2, '#c8901a');
      ruido(c, x, y, w, h, ['rgba(120,80,30,.25)', 'rgba(255,255,255,.2)'], .04, i * 7); // desgaste
      if (nivel >= 2) { linha(c, x + 30, y + 26, x + 46, y + 30, '#2a2a2a', 1); txt(c, 'MENTIRA', x + 60, y + 27, '#c42a2a', { s: 1 }); } }
    // refletores no topo
    for (let k = 0; k < 3; k++) { const rx = x + 12 + k * 28; R(c, rx, y - 9, 1, 6, '#3a3e44'); R(c, rx - 3, y - 11, 7, 3, '#2a2e34'); R(c, rx - 2, y - 9, 5, 1, nt > .2 ? '#fff6d0' : '#a8a8a0'); } }
  function cameraVig(c, x, y, t, i) { R(c, x, y, 2, 214 - y, '#4a4e54'); R(c, x, y, 1, 214 - y, '#7a8088'); const a = Math.round(Math.sin(t * .6 + i) * 2); R(c, x - 4, y - 2, 10, 2, '#2a2e34'); R(c, x - 3 + a, y - 7, 9, 5, '#d8dce0'); R(c, x - 3 + a, y - 7, 9, 1, '#ffffff'); R(c, x - 3 + a + (a >= 0 ? 8 : -2), y - 6, 3, 3, '#1a1a1e'); if (Math.sin(t * 4 + i) > .3) R(c, x + a, y - 6, 1, 1, '#ff2a2a'); }
  function droneHD(c, x, y, t, nivel, i = 0) { const b = Math.round(Math.sin(t * 3 + i) * 2); R(c, x - 7, y + b, 14, 4, '#2a2e34'); R(c, x - 7, y + b, 14, 1, '#5a5e66'); R(c, x - 4, y + 4 + b, 8, 2, '#3a3e44'); R(c, x - 2, y + 6 + b, 4, 2, '#1a1a1e');
    for (const dx of [-11, 7]) { R(c, x + dx, y - 1 + b, 4, 2, '#5a5e64'); const f = Math.floor(t * 30 + dx) % 2; R(c, x + dx - 3 + f, y - 2 + b, 9, 1, 'rgba(200,200,210,.65)'); } if (Math.sin(t * 6 + i) > 0) R(c, x - 1, y + 7 + b, 2, 1, '#ff2a2a');
    if (nivel >= 2) { c.save(); c.globalCompositeOperation = 'lighter'; const ax = x + Math.sin(t + i) * 40; for (let j = 0; j < 214 - y - 8; j += 2) { const u = j / (214 - y), ww = 4 + u * 50; R(c, x + (ax - x) * u - ww / 2, y + 8 + j + b, ww, 2, `rgba(255,60,60,${(.06 * (1 - u * .5)).toFixed(3)})`); } c.restore(); } }
  function suvHD(c, x, t, i) { const base = 214; R(c, x, base - 15, 46, 11, '#0e0f12'); R(c, x + 1, base - 15, 44, 1, '#3a3e46'); R(c, x + 6, base - 24, 32, 9, '#0e0f12'); R(c, x + 8, base - 22, 13, 6, '#1e2430'); R(c, x + 23, base - 22, 13, 6, '#1e2430'); R(c, x + 9, base - 22, 4, 2, 'rgba(255,255,255,.18)'); R(c, x + 1, base - 9, 44, 1, '#2a2e36');
    for (const wx of [x + 10, x + 36]) { R(c, wx - 5, base - 7, 11, 7, '#050506'); R(c, wx - 2, base - 5, 5, 3, '#6a6a70'); } R(c, x + 44, base - 13, 2, 2, '#fff2b0'); R(c, x, base - 13, 2, 2, '#c42a1a'); oval(c, x + 23, base, 26, 2, 'rgba(0,0,0,.35)'); if (i % 2) fumaca(c, x - 2, base - 6, t, 3, 10, '#8a8a90', .3); }
  function mascoteHD(c, x, t, nivel, olha = 1) { const y = 214, aceno = Math.round(Math.sin(t * 4) * 5);
    R(c, x - 5, y - 13, 4, 13, '#3a2410'); R(c, x + 2, y - 13, 4, 13, '#3a2410'); R(c, x - 6, y - 2, 6, 2, '#1a1a1a'); R(c, x + 1, y - 2, 6, 2, '#1a1a1a');
    R(c, x - 8, y - 30, 16, 18, '#c8901a'); R(c, x - 7, y - 30, 14, 17, '#f2b830'); R(c, x - 7, y - 30, 3, 17, '#ffd860'); R(c, x - 3, y - 26, 6, 8, '#ffffff'); txt(c, 'CD', x, y - 25, '#c8901a', { s: 1 });
    linha(c, x - 7, y - 26, x - 13, y - 34 - aceno, '#f2b830', 2); R(c, x - 15, y - 37 - aceno, 4, 4, '#ffffff'); linha(c, x + 7, y - 26, x + 11, y - 17, '#f2b830', 2);
    c.save(); c.translate(x, y - 42); c.scale(olha, 1); cacauzinho(c, 0, 0, .8, t, nivel >= 3 ? 1 : 0); c.restore(); oval(c, x, y, 9, 1, 'rgba(0,0,0,.3)'); }
  const NIVEL = () => Math.max(0, Math.min(3, Number(window.Ilheus?.nivelFirma?.() ?? 1)));
  // mesma tabela e mesmos lugares do mascote da firma antiga (missão de fotografar continua igual)
  const FIRMA_CENAS = { 60: 1, 61: 1, 62: 0, 65: 1, 66: 1, 67: 1, 69: 1, 70: 1, 71: 1, 73: 0, 74: 1, 75: 1, 76: 0, 77: 1, 78: 0, 79: 0, 80: 1, 81: 1, 83: 1, 85: 1, 87: 0 };
  // posição dos outdoors (fugindo dos trechos com monumento: o.evita = [[x0, x1], ...] em coordenadas de arte)
  function outX(id, i, o) { let wx = (o.outdoorX && o.outdoorX[i]) ?? (420 + i * (CUR.W / 2) + hash(i + id) * 80); for (const [a, b] of (o.evita || [])) if (wx + 90 > a && wx < b) wx = b + 20; return wx; }
  function firmaHD(c, s, t, camL, id, o = {}) { if (!(id in FIRMA_CENAS)) return; const W = CUR.W, cidade = FIRMA_CENAS[id], n = NIVEL(), hx = (window.Ilheus?.heroiX?.() ?? 0) / 2;
    if (cidade && o.outdoors !== false) { const ys = o.outdoorY || [104, 112]; for (let i = 0; i < 2; i++) { const wx = outX(id, i, o), sx = wx - camL; if (visivel(sx, 100)) outdoorHD(c, sx, ys[i % ys.length], s, t, n, i + id); }
      for (let i = 0; i < 4; i++) { const wx = 200 + i * (W / 4) + hash(i * 3 + id) * 40, sx = wx - camL; if (visivel(sx, 20)) cameraVig(c, sx, 150 + (i % 2) * 8, t, i); }
      if (n >= 1 && o.suv !== false) { const wx = 700 + hash(id * 7) * (W - 1000), sx = wx - camL; if (visivel(sx, 60)) suvHD(c, sx, t, id); } }
    if (n >= 1) for (let i = 0; i < 1 + n; i++) { const wx = ((t * (14 + i * 6) + i * 400 + hash(id) * 300) % (W + 200)) - 100, sx = wx - camL; if (visivel(sx, 40)) droneHD(c, sx, 40 + i * 18 + Math.sin(t * .7 + i) * 8, t, n, i); }
    { const wx = 120 + hash(id * 13) * (W - 240), sx = wx - camL; if (visivel(sx, 30) && (cidade || n >= 2)) mascoteHD(c, sx, t, n, hx > wx ? 1 : -1); }
    if (n >= 3) { c.fillStyle = 'rgba(40,0,10,.08)'; c.fillRect(0, 0, LW, LH); } }
  function firmaLuz(g, s, t, camL, id) { if (!FIRMA_CENAS[id]) return; const nt = noiteK(s); if (nt < .15) return; const W = CUR.W;
    const o = window.IlheusHD?.[id]?.firma || {}; for (let i = 0; i < 2; i++) { const wx = outX(id, i, o), sx = wx - camL; if (visivel(sx, 120)) { const y = (o.outdoorY || [104, 112])[i % 2]; for (let k = 0; k < 3; k++) brilho(g, sx + 12 + k * 28, y - 4, 26, '255,236,190', .3 * nt); brilho(g, sx + 42, y + 18, 50, '255,220,150', .22 * nt); } } }

  /* ============================== REGISTRO ============================== */
  window.IlheusHD = window.IlheusHD || {};
  window.IlheusHDKit = Object.freeze({
    O, OA, HK, LW, LH, TAU, R, B, hash, mk, mix, sh, cl, pick, disco, oval, linha, fio, ruido, degrade, brilho, fumaca, capim, arvore, passaros, vagalumes, borboletas, poeiraAr, txt,
    relevo, arvoreSpr, figurante, reboco, azulejo, janela, ventilador, lampadaTeto, cartaz, tijolo, cachorro, urubu,
    CUR, cena, camada, camadasDaCena, janelaReg, refletor, larg, por, visivel, cada, noiteK, qual, lite, sol,
    MAR, marFundo, marVivo, arrebentacao, ilha, morroCasas, skyline, janelasNoite,
    telhado, sobrado, casinha, predio, coqueiro, sprArv, arvoreMata, cacaueiro, pedra, gaivotas, garca, caranguejo,
    barco, navio, guardaSol, cadeiraPraia, barraca, bandeirinhas, poste, lixeira, banco, carro, onibus, chao, meioFio,
    paredeInterna, quadro, prateleiraGarrafas, cacauzinho, outdoorHD, cameraVig, droneHD, suvHD, mascoteHD, firmaHD, firmaLuz, FIRMA_CENAS, NIVEL
  });
})();
