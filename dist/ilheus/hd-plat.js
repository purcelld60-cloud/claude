/* Capítulo 3 · Ilhéus · PLATAFORMAS PRÓPRIAS DE CADA CENÁRIO (HD).
   Cada plataforma é um objeto do lugar, com estrutura até o chão (nada flutua): pilha de caixotes na feira,
   contêiner no porto, andaime no centro, pedra no farol, deck de palafita no rio, tronco na mata, passarela de
   aço na fábrica, mausoléu no cemitério, móvel dentro de casa... O topo é sempre a linha de pisar.
   Coordenadas do mundo (2x); desenha na grade da arte (482x270), chão em y = 220. */
(() => {
  'use strict';
  const X = window.IlheusHDKit; if (!X || window.IlheusHDPlat) return;
  const { R, hash, sh, pick, oval, linha, fio, pedra, txt } = X;
  const HD = window.IlheusHD;
  const CH = 220;
  const sombra = (c, x, w) => { R(c, x + 1, CH - 1, w - 2, 2, 'rgba(0,0,0,.28)'); R(c, x - 2, CH, w + 4, 1, 'rgba(0,0,0,.14)'); };
  const tabuas = (c, x, y, w, cor, sd) => { R(c, x - 1, y - 1, w + 2, 6, sh(cor, .45)); for (let k = 0; k < w; k += 7) { const cc = pick([cor, sh(cor, .9), sh(cor, 1.08)], sd + k); R(c, x + k, y, 6, 4, cc); R(c, x + k, y, 6, 1, sh(cc, 1.25)); R(c, x + k + 6, y, 1, 4, sh(cor, .55)); } R(c, x, y + 4, w, 1, sh(cor, .5)); };

  const T = {
    // pilha de caixotes de feira/porto, com fruta ou carimbo
    caixotes(c, x, y, w, t, sd, o = {}) { sombra(c, x, w); const cor = o.cor || '#a87a4a'; const fr = o.fruta;
      for (let yy = y, r = 0; yy < CH; r++) { const hh = Math.min(12, CH - yy), off = r % 2 ? 4 : 0; for (let k = off - (r % 2 ? 4 : 0); k < w; k += 16) { const ww = Math.min(15, w - k); if (ww < 4) continue; const cc = pick([cor, sh(cor, .9), sh(cor, 1.1)], sd + k + r); R(c, x + k, yy, ww, hh, cc); for (let j = 3; j < hh; j += 4) R(c, x + k, yy + j, ww, 1, sh(cc, .7)); R(c, x + k, yy, ww, 1, sh(cc, 1.3)); R(c, x + k, yy, 1, hh, sh(cc, 1.15)); R(c, x + k + ww - 1, yy, 1, hh, sh(cc, .6)); if (r === 1 && o.carimbo && ww > 12) R(c, x + k + 4, yy + 4, 7, 3, 'rgba(120,40,20,.6)'); } yy += hh; }
      if (fr) for (let k = 1; k < w - 2; k += 3) { const f = pick(fr, sd + k); R(c, x + k, y - 3 + (k % 2), 3, 3, f); R(c, x + k, y - 3 + (k % 2), 1, 1, sh(f, 1.4)); } },
    // contêineres empilhados (porto)
    conteiner(c, x, y, w, t, sd) { sombra(c, x, w); const cores = ['#c84a2a', '#2a6ab8', '#3a8a4a', '#d8a020', '#8a3a8a', '#5a6a7a', '#e86a2a']; let r = 0;
      for (let yy = y; yy < CH; r++) { const hh = Math.min(16, CH - yy), cor = pick(cores, sd + r * 3); R(c, x, yy, w, hh, cor); for (let i = 2; i < w - 1; i += 3) R(c, x + i, yy + 1, 1, hh - 2, sh(cor, .78)); R(c, x, yy, w, 1, sh(cor, 1.3)); R(c, x, yy + hh - 1, w, 1, sh(cor, .5)); R(c, x, yy, 2, hh, sh(cor, .62)); R(c, x + w - 2, yy, 2, hh, sh(cor, .62)); for (let q = 0; q < 2; q++) R(c, x + 4 + hash(sd + r + q) * (w - 10), yy + 3 + hash(sd * 3 + q) * (hh - 6), 4, 2, 'rgba(120,60,30,.4)'); if (r === 0 && w > 40) txt(c, 'CD', x + w / 2, yy + 4, sh(cor, 1.7), { s: 1 }); yy += hh; } },
    // andaime de obra de sobrado: tubos, travessas em X, tábua em cima e balde
    andaime(c, x, y, w, t, sd) { sombra(c, x, w); const tubo = '#8a929a'; for (const px of [x + 2, x + w - 4]) { R(c, px, y + 4, 2, CH - y - 4, tubo); R(c, px, y + 4, 1, CH - y - 4, '#b8c0c8'); }
      for (let yy = y + 6; yy < CH - 4; yy += 22) { R(c, x + 2, yy, w - 4, 2, tubo); linha(c, x + 3, yy + 2, x + w - 4, Math.min(CH - 2, yy + 22), '#6a7278'); linha(c, x + w - 4, yy + 2, x + 3, Math.min(CH - 2, yy + 22), '#6a7278'); }
      tabuas(c, x, y, w, '#a87a4a', sd); R(c, x - 1, y - 6, 1, 6, tubo); R(c, x + w, y - 6, 1, 6, tubo); R(c, x - 1, y - 6, w + 2, 1, tubo); if (hash(sd) > .4) { const bx = x + 6 + hash(sd * 3) * (w - 16); R(c, bx, y - 6, 6, 6, '#c8c8c0'); R(c, bx + 1, y - 6, 4, 1, '#8a8a84'); } },
    // toldo listrado em postes (rua, feira): pisa em cima da lona esticada
    toldo(c, x, y, w, t, sd, o = {}) { sombra(c, x, w); const a = o.a || pick(['#c43c3a', '#2a7ac8', '#3aa86a', '#e8a030'], sd), b = '#f2efe6'; for (const px of [x + 2, x + w - 4]) { R(c, px, y + 4, 2, CH - y - 4, '#6a4a2a'); R(c, px, y + 4, 1, CH - y - 4, '#8a6a44'); }
      R(c, x - 2, y, w + 4, 2, '#5a3a20'); for (let k = 0; k < w + 4; k += 6) { R(c, x - 2 + k, y + 2, 6, 5, Math.floor(k / 6) % 2 ? a : b); R(c, x - 2 + k, y + 7, 6, 2 + (Math.floor(k / 6) % 2), Math.floor(k / 6) % 2 ? sh(a, .8) : sh(b, .85)); } R(c, x - 2, y + 2, w + 4, 1, 'rgba(255,255,255,.35)');
      R(c, x + 6, CH - 16, w - 12, 3, '#8a6440'); for (let k = 8; k < w - 8; k += 4) { const f = pick(['#e84a3a', '#f2a030', '#5aa84a', '#f2d040'], sd + k); R(c, x + k, CH - 19, 3, 3, f); } },
    // monte de pedra (farol, Olivença, lagoa, Cristo): pedras arredondadas encaixadas até o chão
    pedras(c, x, y, w, t, sd, o = {}) { const cor = o.cor || '#8a8478'; sombra(c, x - 4, w + 8); const h = CH - y; R(c, x - 3, y + 2, w + 6, h - 2, sh(cor, .42));
      // fileiras de pedras arredondadas encaixadas (base mais larga), juntas escuras, luz em cima à esquerda
      const rows = Math.max(2, Math.round(h / 12)), rh = h / rows; for (let r = 0; r < rows; r++) { const yy = Math.round(y + r * rh), hh = Math.round(y + (r + 1) * rh) - yy, ab = Math.round(r * 4 / rows); let k = -ab;
        while (k < w + ab) { const pw = Math.min(w + ab - k, 12 + Math.floor(hash(sd + k * 3 + r * 17) * 12)); if (pw < 5) break; const cc = pick([cor, sh(cor, .88), sh(cor, 1.1), sh(cor, .95)], sd + k + r * 5), px = x + k, ph = hh - 1;
          R(c, px + 2, yy, pw - 4, ph, cc); R(c, px + 1, yy + 1, pw - 2, ph - 2, cc); R(c, px, yy + 2, pw, Math.max(1, ph - 4), cc);
          R(c, px + 2, yy, pw - 5, 1, sh(cc, 1.3)); R(c, px + 1, yy + 1, 1, ph - 3, sh(cc, 1.18)); R(c, px + 2, yy + ph - 1, pw - 4, 1, sh(cc, .62)); R(c, px + pw - 1, yy + 2, 1, ph - 4, sh(cc, .7));
          if (hash(sd + k + r) > .55) linha(c, px + 3 + hash(sd * 2 + k) * (pw - 7), yy + 2, px + 4 + hash(sd * 5 + k) * (pw - 7), yy + ph - 2, sh(cc, .66));
          if (o.musgo !== false && hash(sd * 3 + k + r) > .6) R(c, px + 2, yy, Math.min(6, pw - 4), 2, pick(['#5a7a3a', '#4a6a32'], k));
          k += pw + 1; } }
      R(c, x, y, w, 2, sh(cor, 1.25)); R(c, x, y + 2, w, 1, sh(cor, .75)); if (o.capim !== false) for (let k = 3; k < w - 3; k += 5) R(c, x + k, y - 2 - (k % 3), 1, 3, pick(['#4a7a32', '#6a8a3a'], k + sd)); },
    // deck de palafita / píer (rio, vila, mangue): tábuas sobre estacas fincadas
    deck(c, x, y, w, t, sd, o = {}) { sombra(c, x, w); for (let k = 3; k < w; k += 18) { R(c, x + k, y + 4, 3, CH - y - 4, '#5a3e26'); R(c, x + k, y + 4, 1, CH - y - 4, '#7a5a3a'); for (let j = y + 12; j < CH; j += 9) R(c, x + k, j, 3, 1, '#3a2614'); }
      for (let k = 3; k + 18 < w; k += 18) linha(c, x + k + 2, y + 6, x + k + 18, Math.min(CH - 2, y + 24), '#4a3018'); tabuas(c, x, y, w, o.cor || '#9a6a3e', sd); if (o.corda !== false) { R(c, x + 2, y - 8, 1, 8, '#6a4a2a'); R(c, x + w - 3, y - 8, 1, 8, '#6a4a2a'); fio(c, x + 2, y - 7, x + w - 3, y - 7, 3, '#c8b088'); } },
    // tronco caído sobre tocos (fazenda, cabruca, lagoa): casca, anéis, musgo e cogumelo
    tronco(c, x, y, w, t, sd) { sombra(c, x, w); const alto = CH - y > 26;
      if (!alto) for (const px of [x + 4, x + w - 12]) { R(c, px, y + 6, 8, CH - y - 6, '#5a4232'); R(c, px, y + 6, 2, CH - y - 6, '#7a5a44'); R(c, px + 6, y + 6, 2, CH - y - 6, '#3a2a1e'); R(c, px - 2, CH - 3, 12, 3, '#4a3424'); }
      else { // jirau de caçador: dois paus fincados, travessas amarradas com cipó, escada de galho
        for (const px of [x + 3, x + w - 8]) { R(c, px, y + 4, 5, CH - y - 4, '#5a4232'); R(c, px, y + 4, 1, CH - y - 4, '#7a5a44'); R(c, px + 4, y + 4, 1, CH - y - 4, '#3a2a1e'); for (let j = y + 9; j < CH; j += 6) R(c, px + 1, j, 3, 1, '#4a3424'); R(c, px - 2, CH - 3, 9, 3, '#4a3424'); }
        for (let yy = y + 16; yy < CH - 6; yy += 24) { R(c, x + 3, yy, w - 6, 3, '#6a5040'); R(c, x + 3, yy, w - 6, 1, '#8a6a52'); for (const px of [x + 3, x + w - 8]) { R(c, px - 1, yy - 1, 7, 1, '#7a8a3a'); R(c, px - 1, yy + 3, 7, 1, '#5a6a2a'); } linha(c, x + 8, yy + 3, x + w - 8, Math.min(CH - 3, yy + 24), '#4a3424', 2); }
        const lx = x + Math.round(w * .5) - 4; R(c, lx, y + 6, 1, CH - y - 6, '#6a5040'); R(c, lx + 8, y + 6, 1, CH - y - 6, '#6a5040'); for (let j = y + 10; j < CH - 2; j += 7) R(c, lx, j, 9, 1, '#8a6a52');
        for (let k = 0; k < 3; k++) { const vx = x + 3 + hash(sd + k) * (w - 8); for (let j = 0; j < 14; j += 2) R(c, vx + Math.round(Math.sin(j * .5 + k) * 1.5), y + 6 + j, 1, 2, pick(['#4a7a32', '#5a8a3a', '#3a6a2a'], j + k)); } }
      R(c, x - 2, y, w + 4, 7, '#6a5040'); R(c, x - 2, y, w + 4, 2, '#8a6a52'); R(c, x - 2, y + 6, w + 4, 1, '#3a2a1e'); for (let k = 0; k < w; k += 5) R(c, x + k, y + 2 + (k % 3), 3, 1, '#5a4232'); oval(c, x - 2, y + 3, 2, 3, '#c8a878'); R(c, x - 3, y + 3, 1, 1, '#8a6a4a');
      for (let k = 0; k < w; k += 4) if (hash(sd + k) > .55) R(c, x + k, y - 1, 3, 2, pick(['#4a7a32', '#5a8a3a'], k)); if (hash(sd) > .5) { const mx = x + 8 + hash(sd * 7) * (w - 16); R(c, mx, y - 3, 4, 2, '#c84a3a'); R(c, mx + 1, y - 3, 1, 1, '#f2efe6'); R(c, mx + 1, y - 1, 2, 1, '#e8e0c8'); } },
    // passarela de aço com guarda-corpo e pernas treliçadas (fábrica, porto, aeroporto, laboratório, torre)
    aco(c, x, y, w, t, sd, o = {}) { sombra(c, x, w); const cor = o.cor || '#5a6068'; for (const px of [x + 3, x + w - 6]) { R(c, px, y + 5, 3, CH - y - 5, cor); R(c, px, y + 5, 1, CH - y - 5, sh(cor, 1.4)); }
      for (let yy = y + 8; yy < CH - 4; yy += 16) { linha(c, x + 5, yy, x + w - 5, Math.min(CH - 2, yy + 16), sh(cor, .8)); linha(c, x + w - 5, yy, x + 5, Math.min(CH - 2, yy + 16), sh(cor, .8)); }
      R(c, x - 1, y - 1, w + 2, 6, sh(cor, .5)); R(c, x, y, w, 4, sh(cor, 1.2)); for (let k = 2; k < w; k += 4) R(c, x + k, y + 1, 2, 2, sh(cor, .7)); R(c, x, y, w, 1, sh(cor, 1.6)); for (let k = 0; k < w; k += 8) { R(c, x + k, y + 4, 4, 2, '#e8b020'); R(c, x + k + 4, y + 4, 4, 2, '#1a1a1e'); }
      for (let k = 0; k <= w; k += 10) R(c, x + Math.min(k, w - 1), y - 9, 1, 9, sh(cor, 1.2)); R(c, x, y - 9, w, 1, sh(cor, 1.4)); R(c, x, y - 5, w, 1, sh(cor, .9)); },
    // deck de luxo: mármore branco com guarda-corpo de vidro e pilares (Milionários, iate)
    luxo(c, x, y, w, t, sd) { sombra(c, x, w); for (const px of [x + 4, x + w - 10]) { R(c, px, y + 6, 6, CH - y - 6, '#e8e4dc'); R(c, px, y + 6, 2, CH - y - 6, '#ffffff'); R(c, px + 4, y + 6, 2, CH - y - 6, '#b8b4ac'); }
      R(c, x - 2, y, w + 4, 6, '#f2efe8'); R(c, x - 2, y, w + 4, 1, '#ffffff'); R(c, x - 2, y + 5, w + 4, 1, '#a8a49c'); for (let k = 0; k < w; k += 12) R(c, x + k, y + 1, 1, 4, '#d8d4cc'); R(c, x, y - 10, w, 10, 'rgba(170,220,240,.28)'); R(c, x, y - 10, w, 1, '#e8f4f8'); for (let k = 0; k <= w; k += 20) R(c, x + Math.min(k, w - 1), y - 10, 1, 10, '#c8ccd0');
      if (hash(sd) > .5) { const vx = x + 6 + hash(sd * 5) * (w - 16); R(c, vx, y - 8, 6, 8, '#3a3a40'); for (let k = 0; k < 4; k++) R(c, vx + k * 2 - 1, y - 14 - (k % 2) * 2, 2, 6, '#3a8a3a'); } },
    // mausoléu (cemitério): bloco de mármore com porta de ferro, anjo e cruz em cima
    mausoleu(c, x, y, w, t, sd) { sombra(c, x, w); const m = pick(['#d8d4cc', '#c8c4bc', '#b8b4aa'], sd), ms = sh(m, .72); R(c, x, y + 4, w, CH - y - 4, m); R(c, x, y + 4, 2, CH - y - 4, sh(m, 1.12)); R(c, x + w - 2, y + 4, 2, CH - y - 4, ms); for (let j = y + 12; j < CH; j += 10) R(c, x, j, w, 1, ms); for (let i = 0; i < 6; i++) R(c, x + hash(sd + i) * (w - 4), y + 6 + hash(sd * 3 + i) * (CH - y - 12), 2, 3, 'rgba(60,80,50,.4)');
      R(c, x - 2, y, w + 4, 4, sh(m, 1.15)); R(c, x - 2, y + 3, w + 4, 1, ms); const pw = Math.min(14, w - 8), px = x + (w - pw) / 2; R(c, px, CH - 20, pw, 20, '#2a2a2e'); for (let k = 1; k < pw; k += 3) R(c, px + k, CH - 20, 1, 20, '#4a4a50'); R(c, px - 1, CH - 22, pw + 2, 2, ms);
      R(c, x + w / 2 - 1, y - 10, 2, 10, ms); R(c, x + w / 2 - 4, y - 7, 8, 2, ms); },
    // móvel (dentro de casa, bar, cassino): estante/armário de madeira com coisas em cima
    movel(c, x, y, w, t, sd, o = {}) { sombra(c, x, w); const cor = o.cor || '#6a4428'; R(c, x, y, w, CH - y, cor); R(c, x, y, w, 2, sh(cor, 1.35)); R(c, x, y, 1, CH - y, sh(cor, 1.2)); R(c, x + w - 1, y, 1, CH - y, sh(cor, .6)); for (let j = y + 14; j < CH - 4; j += 14) { R(c, x + 2, j, w - 4, 1, sh(cor, .55)); for (let k = 4; k < w - 6; k += 4 + (k % 3)) R(c, x + k, j - 9 + (k % 2), 3, 9 - (k % 2), pick(o.coisas || ['#c84a3a', '#3a6ab8', '#e8c040', '#3a8a5a', '#e8e2d2'], sd + k + j)); }
      for (let k = 6; k < w - 6; k += 12) { R(c, x + k, y - 6, 6, 6, pick(['#f2efe6', '#c8a040', '#8a5a3a', '#3a8a5a'], sd + k)); R(c, x + k, y - 6, 6, 1, '#ffffff'); } },
    // barris empilhados (bar, armazém)
    barris(c, x, y, w, t, sd) { sombra(c, x, w); for (let yy = y, r = 0; yy < CH; r++) { const hh = Math.min(14, CH - yy); for (let k = (r % 2) * 7; k < w - 6; k += 14) { const ww = Math.min(13, w - k); R(c, x + k, yy, ww, hh, '#7a4a2a'); R(c, x + k + 1, yy, ww - 2, hh, '#8a5a34'); R(c, x + k, yy + 2, ww, 1, '#3a3a40'); R(c, x + k, yy + hh - 3, ww, 1, '#3a3a40'); R(c, x + k + 2, yy, 2, hh, '#a8784a'); } yy += hh; } },
    // jangada virada e cesto de pesca (vila)
    jangada(c, x, y, w, t, sd) { sombra(c, x, w); for (let k = 2; k < w; k += 16) { R(c, x + k, y + 4, 4, CH - y - 4, '#5a3e26'); R(c, x + k, y + 4, 1, CH - y - 4, '#7a5a3a'); }
      for (let k = 0; k < w; k += 4) { R(c, x + k, y, 4, 5, k % 8 ? '#a87a4a' : '#8a6040'); R(c, x + k, y, 4, 1, '#c89a6a'); } R(c, x - 2, y + 5, w + 4, 1, '#4a3018'); for (let k = 6; k < w - 6; k += 22) { R(c, x + k, CH - 12, 10, 12, '#c8a868'); for (let j = 0; j < 12; j += 3) R(c, x + k, CH - 12 + j, 10, 1, '#a8884a'); } fio(c, x, y + 2, x - 6, CH, 4, '#c8b088'); },
    // ônibus / abrigo de ponto (rodoviária, rodovia): telhado de metal sobre pilares, banco embaixo
    abrigo(c, x, y, w, t, sd) { sombra(c, x, w); for (const px of [x + 3, x + w - 6]) { R(c, px, y + 4, 3, CH - y - 4, '#3a3e44'); R(c, px, y + 4, 1, CH - y - 4, '#6a6e74'); } R(c, x - 3, y, w + 6, 4, '#c8ccd0'); R(c, x - 3, y, w + 6, 1, '#ffffff'); R(c, x - 3, y + 4, w + 6, 2, '#5a5e64'); R(c, x + 4, y + 6, w - 8, CH - y - 26, 'rgba(160,200,230,.22)');
      R(c, x + 8, CH - 12, w - 16, 3, '#7a5434'); R(c, x + 10, CH - 9, 2, 9, '#3a3e44'); R(c, x + w - 12, CH - 9, 2, 9, '#3a3e44'); if (w > 50) cartazinho(c, x + w - 22, y + 10, sd); },
  };
  function cartazinho(c, x, y, sd) { R(c, x, y, 12, 16, '#f2efe6'); R(c, x + 1, y + 1, 10, 6, pick(['#c43c3a', '#2a6ab8', '#c8a020'], sd)); for (let k = 0; k < 3; k++) R(c, x + 2, y + 9 + k * 2, 8, 1, '#8a8478'); }

  // embrulha para o motor: coordenadas do mundo → arte, sempre na grade
  const P = (tipo, o) => (c, x, y, w, t, sd) => { c.save(); c.imageSmoothingEnabled = false; c.scale(2, 2); try { T[tipo](c, Math.round(x / 2), Math.round(y / 2), Math.round(w / 2), Number(t) || 0, sd || 0, o || {}); } catch (e) { window.__ilheusHDErro = e; } c.restore(); };
  // mistura por plataforma (o sd muda de plataforma para plataforma): cada cenário tem 2 ou 3 objetos que fazem sentido nele
  const MIX = (lista) => { const fs = lista.map(([tipo, o]) => P(tipo, o)); return (c, x, y, w, t, sd) => fs[Math.abs(Math.round(x / 7 + y)) % fs.length](c, x, y, w, t, sd); };
  const FRUTA = ['#e84a3a', '#f2a030', '#5aa84a', '#f2d040'], CACAU = ['#c8701a', '#e8a030', '#a85a1a'];
  const MAPA = {
    60: MIX([['deck', { cor: '#b88a58' }], ['toldo', { a: '#2a7ac8' }]]),
    61: MIX([['andaime'], ['toldo', { a: '#c43c3a' }]]),
    62: MIX([['caixotes', { fruta: CACAU }], ['tronco']]),
    63: MIX([['movel'], ['movel', { cor: '#8a6a48', coisas: ['#9aa2aa', '#c43c3a', '#c8a050'] }]]),
    64: MIX([['abrigo'], ['caixotes', { cor: '#8a7a6a' }]]), 65: MIX([['abrigo'], ['caixotes', { cor: '#8a7a6a' }]]),
    66: MIX([['deck', { cor: '#a87a4a' }], ['toldo', { a: '#e8a030' }]]),
    67: MIX([['aco', { cor: '#c8c8c0' }]]),
    68: MIX([['barris'], ['movel', { cor: '#5a3418', coisas: ['#3c8a3a', '#7a3a1a', '#c8a020', '#e8e2d2'] }]]),
    69: MIX([['andaime'], ['toldo', { a: '#3aa86a' }], ['caixotes', { cor: '#8a6a48' }]]),
    70: MIX([['caixotes', { fruta: FRUTA }], ['toldo'], ['caixotes', { fruta: ['#7aa83a', '#5a8a2a'] }]]),
    71: MIX([['conteiner'], ['caixotes', { carimbo: true }], ['aco', { cor: '#e8a020' }]]),
    72: MIX([['caixotes', { cor: '#8a6a40', carimbo: true }], ['barris'], ['aco']]),
    73: MIX([['pedras', { cor: '#9a948a' }], ['deck', { cor: '#8a6a44', corda: false }]]),
    74: MIX([['luxo'], ['deck', { cor: '#c89a6a' }]]),
    75: MIX([['pedras', { cor: '#6a6a6e', musgo: false, capim: false }], ['deck', { cor: '#a87a4a' }]]),
    76: MIX([['pedras', { cor: '#7a7a70' }], ['tronco']]),
    77: MIX([['deck'], ['caixotes', { cor: '#8a6a48' }]]),
    78: MIX([['deck', { cor: '#7a5a3a' }]]),
    79: MIX([['tronco'], ['caixotes', { fruta: CACAU }]]),
    80: MIX([['jangada'], ['deck', { cor: '#a87a4a' }]]),
    81: MIX([['aco', { cor: '#8a929a' }], ['caixotes', { cor: '#5a6a7a' }], ['abrigo']]),
    82: MIX([['movel', { cor: '#3a1a10', coisas: ['#c8a040', '#e84a3a', '#1a1a1e', '#f2efe6'] }], ['barris']]),
    83: MIX([['andaime'], ['abrigo']]),
    84: MIX([['luxo']]),
    85: MIX([['aco', { cor: '#6a4a3a' }], ['caixotes', { cor: '#5a4a3a' }], ['barris']]),
    86: MIX([['aco', { cor: '#3a4656' }]]),
    87: MIX([['aco', { cor: '#4a4e58' }]]),
    88: MIX([['mausoleu'], ['pedras', { cor: '#8a8a80' }]]),
    89: MIX([['abrigo'], ['caixotes', { fruta: CACAU }]]),
  };
  for (const [id, f] of Object.entries(MAPA)) if (HD[id]) HD[id].plat = f;
  window.IlheusHDPlat = Object.freeze({ T, P, MIX, MAPA });
})();
