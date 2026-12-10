/* Da Roça Origens · RECEITAS DE GOLPE (arte). Cada receita devolve um golpe pronto { id, nome, aviso, pose, tA, tG, tR, run(E) }
   com antecipação (aviso com o sinal próprio do chefe), golpe (objeto do chefe, área = desenho) e recuperação.
   Quem usa só troca o objeto (obj), o sinal, as cores e o tema dos cacos. Depende de origens/arte-kit.js. */
(() => {
  'use strict';
  const K = window.OrigensArte; if (!K || K.receita) return;
  const { CH, LW, clamp, hsh, Q, R, P, A_, SOMA, ell, anel, lin } = K;
  const val = (v, fz, d) => (typeof v === 'function' ? v(fz) : v ?? d);
  const giro = (t, fps = 10) => (Q(t, fps) % 4) * Math.PI / 2;
  const meio = (E) => ({ x: E.hx, y: E.hy - 16 });
  const rastro = (e, cor, n = 3) => { const sp = Math.hypot(e.vx, e.vy) || 1; for (let i = 1; i <= n; i++) A_(.35 - i * .09, () => R(-e.vx / sp * i * 5 - 1, -e.vy / sp * i * 5 - 1, 3, 3, cor)); };

  /* TIRO: leque ou rajada saindo da ponta do chefe (mão, boca, canhão), objeto girando em 90° */
  function tiro(o) { return { tipo: 'tiro', pose: 'tiro', tA: .85, tG: .9, tR: .6, ...o, run(E) { const p = { x: E.boss.px, y: E.boss.py }, alvo = o.alvo ? o.alvo(E) : meio(E), n = val(o.n, E.fz, 3), ab = o.leque ?? .5;
      const base = Math.atan2(alvo.y - p.y, alvo.x - p.x), angs = []; for (let i = 0; i < n; i++) angs.push(base + (n > 1 ? (i / (n - 1) - .5) * ab : 0) + (o.arco ? -.55 : 0));
      if (E.fase === 'aviso') { E.frente(() => { K.carga(p.x, p.y, E.k, o.cor, E.t); }); E.frente(() => { if (E.k > .3) for (const a of angs) { for (let d = 14; d < 150; d += 4) if ((d + Q(E.t, 14) * 2) % 8 < 4) A_(.25 + E.k * .5, () => P(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, o.cor)); } }); o.sinal?.(E, p); }
      if (E.fase === 'golpe') { const raj = val(o.rajada, E.fz, 1); for (let r = 0; r < raj; r++) if (E.k >= r / raj * .75 && E.uma('r' + r)) {
          for (const a0 of angs) { const a = a0 + (raj > 1 ? (hsh(r, E.t) - .5) * .12 : 0), v = o.v ?? 190; E.spawn({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.g ?? 0, r: o.r ?? 5, tema: o.tema, forca: o.forca ?? 1, vida: 3,
            desenho: (e, t) => { rastro(e, o.rastro || o.cor); if (o.semGiro) K.c.rotate(e.vx < 0 ? Math.PI : 0); else K.c.rotate(giro(e.t, o.giro ?? 10)); o.obj(e, t); } }); }
          E.bate(p.x, p.y, { tipo: 'ar', forca: 1, tema: o.tema }); o.saida?.(E, p); } } } }; }

  /* QUEDA: chuva de objetos do chefe; sombra crescendo no chão e o sinal próprio no alto */
  function queda(o) { return { tipo: 'queda', pose: 'coluna', tA: .95, tG: 1.25, tR: .6, ...o, run(E) { const S = E.S, n = val(o.n, E.fz, 4), gap = o.gap ?? 70, w = o.w ?? 22;
      if (!S.xs) { S.xs = []; for (let i = 0; i < n; i++) S.xs.push(clamp(E.hx + (i - (n - 1) / 2) * gap + (hsh(i, E.t) - .5) * 16, 24, LW + 60)); S.caiu = []; }
      const passo = o.passo ?? .09;
      S.xs.forEach((x, i) => { const pend = E.fase === 'aviso' || (E.fase === 'golpe' && E.tt < i * passo + .45); if (pend) E.atras(() => K.avisoSombra(x, w, E.fase === 'aviso' ? E.k : 1)); if (E.fase === 'aviso') E.frente(() => o.sinal?.(E, x, i)); });
      if (E.fase === 'golpe') S.xs.forEach((x, i) => { if (E.tt >= i * passo && E.uma('q' + i)) E.spawn({ x, y: -24 - (i % 2) * 14, vy: 60, g: 520, r: o.r ?? 7, tema: o.tema, forca: o.forca ?? 2, largura: w, aoChao: o.aoChao,
        desenho: (e, t) => { if (!o.semGiro) K.c.rotate(giro(e.t, o.giro ?? 8)); o.obj(e, t, i); } }); }); } }; }

  /* COLUNA: sobe do chão (ou desce do céu) na largura exata; fiapos de energia, lente no chão e o sinal do chefe no aviso */
  function coluna(o) { return { tipo: 'coluna', pose: 'coluna', tA: .95, tG: 1, tR: .6, ...o, run(E) { const S = E.S, w = o.w ?? 30, alt = o.alt ?? 120;
      if (!S.xs) S.xs = o.alvos ? o.alvos(E) : [E.hx].concat(E.fz >= 2 ? [E.hx + (hsh(E.t) < .5 ? -1 : 1) * (o.gap ?? 130)] : []);
      for (const x of S.xs) {
        if (E.fase === 'aviso') { E.frente(() => K.avisoFiapos(x, w, alt, E.t, E.k, o.cor)); E.atras(() => { K.avisoChao(x - w / 2, x + w / 2, E.t, E.k, o.cor); o.sinal?.(E, x); }); }
        if (E.fase === 'golpe') { const k = E.k, sobe = clamp(k / (o.sobe ?? .12), 0, 1), desce = k > .78 ? 1 - (k - .78) / .22 : 1, h = Math.round(alt * sobe * desce);
          E.frente(() => o.desenho(x, w, h, E.t, k, E)); if (sobe >= 1 && k < .78) E.acerta(x - w / 2, x + w / 2, CH - h, CH, { tema: o.tema, forca: o.forca ?? 2 });
          if (sobe >= 1 && E.uma('c' + x)) { E.bate(x, CH, { tipo: 'chao', forca: o.forcaChao ?? 2, tema: o.tema, largura: w }); E.tremor(4); } } } } }; }

  /* ONDA: crista correndo pelo chão a partir do chefe; quem está no chão leva (pule) */
  function onda(o) { return { tipo: 'onda', pose: 'coluna', tA: .8, tG: 1.5, tR: .5, ...o, run(E) { const S = E.S, v = o.v ?? 230, alt = o.alt ?? 26, b = E.boss;
      const lados = o.duplo || (E.fz >= 3 && o.duploFase3) ? [-1, 1] : [b.x > E.hx ? -1 : 1];
      if (E.fase === 'aviso') { for (const d of lados) E.atras(() => K.avisoChao(Math.min(b.x, b.x + d * 140), Math.max(b.x, b.x + d * 140), E.t, E.k, o.cor)); E.frente(() => K.carga(b.x, CH - 4, E.k, o.cor, E.t)); o.sinal?.(E); }
      if (E.fase === 'golpe') for (const d of lados) { const x = b.x + d * (14 + v * E.tt); if (x < -40 || x > LW + 100) continue;
        E.frente(() => { for (let i = 1; i < 6; i++) A_(.12, () => R(x - d * i * 12 - 4, CH - 2, 8, 2, o.cor)); o.crista(x, d, CH, E.t, E); }); E.acerta(x - 8, x + 8, CH - alt, CH, { tema: o.tema, forca: o.forca ?? 2 });
        if (Math.abs(x - E.hx) < 46) E.pular(); if (E.uma('ob' + d)) E.bate(b.x + d * 14, CH, { tipo: 'chao', forca: 2, tema: o.tema, largura: 30 }); } } }; }

  /* FEIXE: laser/jato em linha reta, linha de mira falhando no aviso; corpo em fileiras com beirada em degrau */
  function feixe(o) { return { tipo: 'feixe', pose: 'tiro', tA: .9, tG: .9, tR: .55, ...o, run(E) { const p = { x: E.boss.px, y: o.y ? o.y(E) : E.boss.py }, d = E.hx < p.x ? -1 : 1, fim = d < 0 ? -60 : LW + 80, larg = o.larg ?? 8;
      if (E.fase === 'aviso') { E.frente(() => { K.carga(p.x, p.y, E.k, o.cor, E.t); K.avisoLinha(p.x, p.y, fim, E.t, E.k, o.cor); }); o.sinal?.(E, p); }
      if (E.fase === 'golpe') { const k = E.k, w = Math.max(1, Math.round(larg * (k < .1 ? k / .1 : k > .8 ? (1 - k) / .2 : 1) * (1 + (Q(E.t, 14) % 2) * .15)));
        E.frente(() => { const pal = o.pal; for (let x = p.x; d > 0 ? x < fim : x > fim; x += d * 4) { const j = Q(E.t, 14) + Math.round(x / 4), dw = (hsh(j, 3) > .7 ? 1 : 0);
            R(Math.min(x, x + d * 4), p.y - w / 2 - 1 - dw, 4, w + 2 + dw * 2, pal[0]); R(Math.min(x, x + d * 4), p.y - w / 2, 4, w, pal[1]); R(Math.min(x, x + d * 4), p.y - w / 4, 4, Math.max(1, w / 2), pal[2]); R(Math.min(x, x + d * 4), p.y - 1, 4, 1, pal[3]); }
          ell(p.x, p.y, w * .9 + 2, w * .9 + 2, pal[2]); ell(p.x, p.y, w * .5 + 1, w * .5 + 1, pal[3]); o.extra?.(E, p, d, w); });
        E.luz(() => { for (let x = p.x; d > 0 ? x < fim : x > fim; x += d * 8) A_(.18, () => R(x - 4, p.y - w * 2, 8, w * 4, o.pal[2])); });
        if (k < .1 && p.y > CH - 40) E.pular(); if (k > .08 && k < .85) E.acerta(Math.min(p.x, fim), Math.max(p.x, fim), p.y - w / 2, p.y + w / 2, { tema: o.tema, forca: o.forca ?? 2 }); } } }; }

  /* ZONA: área no chão (poça, nuvem, brasa) que nasce, borbulha e some */
  function zona(o) { return { tipo: 'zona', pose: 'coluna', tA: .85, tG: 1.4, tR: .5, ...o, run(E) { const S = E.S, w = o.w ?? 60;
      if (!S.xs) S.xs = o.alvos ? o.alvos(E) : (E.fz >= 2 ? [E.hx - w * .7, E.hx + w * .7] : [E.hx]);
      for (const x of S.xs) {
        if (E.fase === 'aviso') { E.atras(() => K.avisoChao(x - w / 2, x + w / 2, E.t, E.k, o.cor)); o.sinal?.(E, x); }
        if (E.fase === 'golpe') { const k = E.k; E.atras(() => o.chao?.(x, w, E.t, k, E)); E.frente(() => o.desenho(x, w, E.t, k, E)); if (k > .08 && k < .9) E.acerta(x - w / 2, x + w / 2, CH - (o.alt ?? 30), CH, { tema: o.tema, forca: o.forca ?? 1 }); if (E.uma('z' + x)) E.bate(x, CH, { tipo: 'chao', forca: 1, tema: o.tema, largura: w }); } } } }; }

  /* INVESTIDA: o chefe atravessa a arena; antecipação agachado, chão rachando no caminho, fantasmas, poeira e o rastro do chefe */
  function investida(o) { return { tipo: 'investida', pose: 'investida', tA: .85, tG: 1.3, tR: .7, ...o, run(E) { const b = E.boss;
      if (E.fase === 'aviso') { E.atras(() => K.avisoChao(b.x - 260, b.x - 10, E.t, E.k, o.cor)); E.frente(() => { for (let i = 0; i < 4; i++) { const yy = CH - 6 - i * 8; A_(E.k * .7, () => R(b.x + 18 + Q(E.t, 12) % 3 * 2, yy, 6 + i * 2, 1, '#ffffff')); } }); o.sinal?.(E); }
      if (E.fase === 'golpe') { E.frente(() => { for (let i = 0; i < (E.lite ? 3 : 6); i++) { const yy = CH - 8 - i * (b.alto / 6); A_(.5, () => R(b.x + (E.k < .55 ? 1 : -1) * (20 + hsh(i, Q(E.t, 14)) * 20), yy, 10 + hsh(Q(E.t, 14), i) * 14, 1, '#ffffff')); } o.rastro?.(E, b); });
        if (Q(E.t, 12) % 2 && E.uma('p' + Q(E.t, 12))) E.bate(b.x, CH, { tipo: 'chao', forca: 1, tema: o.tema });
        E.acerta(b.x - (o.larg ?? 18), b.x + (o.larg ?? 18), CH - b.alto, CH, { tema: o.tema, forca: o.forca ?? 2 }); if (Math.abs(b.x - E.hx) < 70) E.pular(); } } }; }

  /* SALTO: pula em cima do herói; sombra e mira no chão, pouso com onda para os dois lados */
  function salto(o) { return { tipo: 'salto', pose: 'salto', tA: .8, tG: 1.2, tR: .8, ...o, run(E) { const S = E.S, b = E.boss;
      if (E.fase === 'aviso') { S.alvo = E.hx; E.atras(() => { K.avisoSombra(E.hx, 60, E.k); K.avisoMira(E.hx, CH, E.t, E.k, o.cor); }); o.sinal?.(E); }
      if (E.fase === 'golpe') { const k = E.k; if (k < .8) E.atras(() => K.avisoSombra(b.x, 60, k / .8));
        if (k >= .8 && E.uma('pouso')) { E.bate(b.x, CH, { tipo: 'chao', forca: 3, tema: o.tema, largura: 70 }); E.tremor(10); S.pouso = E.t; S.px = b.x; }
        if (k > .7 && k < .8) E.pular();
        if (S.pouso != null) { const tt = E.t - S.pouso, r = 10 + tt * 260; if (tt < .5) { E.frente(() => { for (const d of [-1, 1]) o.crista ? o.crista(S.px + d * r, d, CH, E.t, E) : (R(S.px + d * r - 3, CH - 10, 6, 10, o.cor), R(S.px + d * r - 1, CH - 14, 2, 4, '#ffffff')); });
            E.acerta(S.px - r - 6, S.px - r + 6, CH - 20, CH, { tema: o.tema, forca: 2 }) || E.acerta(S.px + r - 6, S.px + r + 6, CH - 20, CH, { tema: o.tema, forca: 2 }); } }
        else E.acerta(b.x - 18, b.x + 18, b.y - b.alto, b.y, { tema: o.tema, forca: 3 }); }
      if (E.fase === 'rec' && S.pouso != null) { const tt = E.t - S.pouso; if (tt < .5) E.frente(() => { const r = 10 + tt * 260; for (const d of [-1, 1]) o.crista ? o.crista(S.px + d * r, d, CH, E.t, E) : 0; }); } } }; }

  K.receita = { tiro, queda, coluna, onda, feixe, zona, investida, salto, giro, rastro };
})();
