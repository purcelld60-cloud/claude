/* Da Roça Origens · retoques do elenco.
   Cada personagem de carne e osso do Origens usa o corpo da Campanha 2 (mesmo esqueleto, mesma altura, mesmo
   contorno). Por cima dele este arquivo desenha o que conta a história de cada um: o óculos de solda e o cinto de
   ferramenta do Edilson, o cata-vento do Edilsinho, o crachá da faculdade, a fita métrica da Luciana, o relógio de
   ouro e o cravo do Augusto, o rolo de fio do Raimundo, as medalhas do Major, o estetoscópio da Doutora Lúcia...
   Tudo em bloco de pixel com contorno, no mesmo quadro de coordenadas do corpo (pés em 0, cabeça de -61 a -40,
   olho em x 3, nuca em x -12) e acompanhando o balanço do tronco (respirar, andar, corcunda).
   Entra depois de gente.js. Tipo sem retoque segue igual. */
(() => {
  'use strict';
  if (window.OrigensRetoques || !window.Art?.drawCharacter) return;
  const OUT = '#2c3030';
  let c = null;
  const r = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const px = (x, y, col) => r(x, y, 1, 1, col);
  // caixa com contorno de 1 px (o traço do jogo)
  const box = (x, y, w, h, col, luz, esc) => { r(x - 1, y - 1, w + 2, h + 2, OUT); r(x, y, w, h, col); if (luz) r(x, y, w, 1, luz); if (esc) r(x, y + h - 1, w, 1, esc); };
  const linha = (pts, w, col) => { for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])))); for (let j = 0; j <= n; j++) r(a[0] + (b[0] - a[0]) * j / n - w / 2, a[1] + (b[1] - a[1]) * j / n - w / 2, w, w, col); } };
  const LARG = { belly: 18, strong: 17, slim: 10, chubby: 14 };

  /* ---------- peças reaproveitadas ---------- */
  function oculosSolda(t, lente = '#5ac8e8', aro = '#b0822c') {
    r(-13, -61, 28, 3, OUT); r(-12, -60, 26, 1, '#4a4038');
    for (const x of [1, 9]) { box(x, -64, 6, 5, aro, '#f0cc3a', '#73501a'); r(x + 1, -63, 4, 3, lente); px(x + 1, -63, '#ffffff'); if (Math.floor(t * 1.3) % 5 === 0) { px(x + 3, -62, '#ffffff'); px(x + 2, -63, '#ffffff'); } }
    r(7, -62, 2, 2, '#73501a');
  }
  function lapis(x, y) { linha([[x, y], [x + 4, y + 6]], 2, OUT); linha([[x, y], [x + 3, y + 5]], 1, '#f2c94c'); px(x + 4, y + 6, '#f2d8b0'); px(x, y, '#e88a9a'); }
  function rolo(x, y, cor, luz) { // rolo de fio no ombro: anel em degraus
    const pts = [[0, -6], [3, -5], [5, -3], [6, 0], [5, 3], [3, 5], [0, 6], [-3, 5], [-5, 3], [-6, 0], [-5, -3], [-3, -5]];
    for (const [a, b] of pts) r(x + a - 1.5, y + b - 1.5, 3, 3, OUT); for (const [a, b] of pts) r(x + a - 1, y + b - 1, 2, 2, cor); for (const [a, b] of pts.slice(9)) px(x + a, y + b - 1, luz);
  }
  function fumacinha(x, y, t) { for (let i = 0; i < 3; i++) { const q = (t * .6 + i / 3) % 1, a = (.55 * (1 - q)).toFixed(2); r(x + Math.round(Math.sin(q * 6 + i) * 1.5), y - Math.round(q * 12), q > .5 ? 2 : 1, q > .5 ? 2 : 1, `rgba(220,220,216,${a})`); } }
  function catavento(x, y, t) { // na vareta, gira de 90 em 90 graus
    linha([[x, y + 22], [x, y]], 2, OUT); r(x - .5, y, 1, 22, '#c89a5a');
    const passo = Math.floor(t * 8) % 2, cores = [['#e8433a', '#ff8a6a'], ['#f2cf3b', '#fff0a0'], ['#3a8ae8', '#9ac8ff'], ['#5ac85a', '#a8f0a0']];
    const pas = passo ? [[1, -6, 4, 6], [1, 1, 6, 4], [-4, 1, 4, 6], [-6, -4, 6, 4]] : [[-1, -7, 4, 6], [2, -1, 6, 4], [-3, 2, 4, 6], [-7, -3, 6, 4]];
    pas.forEach(([a, b, w, h], i) => { r(x + a - 1, y + b - 1, w + 2, h + 2, OUT); }); pas.forEach(([a, b, w, h], i) => { r(x + a, y + b, w, h, cores[i][0]); r(x + a, y + b, w, 1, cores[i][1]); });
    r(x - 1, y - 1, 2, 2, '#f2efe6'); px(x - 1, y - 1, '#ffffff');
  }
  function relogioOuro(x, y, t) { box(x, y, 4, 3, '#c8962a', '#fff6c0', '#86600f'); if (Math.floor(t * 2) % 6 === 0) px(x + 1, y, '#ffffff'); }

  /* ---------- um retoque por personagem ---------- */
  const RET = {
    o_edilson(S, t, w) {
      oculosSolda(t); lapis(-11, -58);
      r(8, -48, 3, 1, 'rgba(30,22,16,.55)'); r(9, -47, 2, 1, 'rgba(30,22,16,.35)'); // graxa na bochecha
      box(-w + 1, -23, w * 2 - 2, 3, '#5a3a20', '#8a5a2e', '#3a2412'); box(-2, -23, 4, 3, '#b0822c', '#f0cc3a'); // cinto e fivela
      box(-w + 2, -21, 6, 6, '#7a4e26', '#a8743a', '#4a2c12'); r(-w + 3, -19, 4, 1, '#4a2c12'); // bolsa
      box(-w + 3, -28, 2, 5, '#c8302a', '#ff6a4a'); r(-w + 3, -24, 2, 1, '#9aa3a6'); // chave de fenda
      box(w - 7, -21, 4, 5, '#7a4e26', '#a8743a'); r(w - 6, -24, 1, 3, '#9aa3a6'); r(w - 5, -25, 2, 1, '#9aa3a6'); // alicate
      r(-6, -33, 3, 3, '#3a2a20'); r(5, -28, 2, 2, 'rgba(30,22,16,.6)'); // mancha de óleo
    },
    o_edilson_moleque(S, t, w) {
      px(8, -49, '#8a5434'); px(11, -48, '#8a5434'); px(9, -47, '#8a5434'); // sardas
      catavento(w + 10, -44, t);
      linha([[-w - 1, -26], [-w + 2, -20]], 2, OUT); r(-w - 2, -28, 1, 3, '#7a4e26'); r(-w + 1, -28, 1, 3, '#7a4e26'); r(-w, -25, 2, 4, '#7a4e26'); r(-w - 1, -28, 3, 1, '#c84a3a'); // estilingue no bolso
      box(-4, -33, 3, 3, '#c84a3a', '#ff8a6a'); // remendo
    },
    o_edilson_facul(S, t, w) {
      box(3, -36, 6, 5, '#f2efe6', '#ffffff', '#c8c4b4'); for (const [x, col] of [[4, '#2e4e9a'], [6, '#c8302a'], [8, '#1a1a1a']]) r(x, -39, 1, 3, col); // protetor de bolso com canetas
      linha([[-3, -41], [-2, -31]], 1, '#c8302a'); box(-5, -31, 5, 6, '#f6f6f2', '#ffffff'); r(-5, -31, 5, 2, '#2e4e9a'); r(-4, -27, 3, 1, '#5a5a5a'); px(-4, -29, '#c68a5e'); // crachá
      linha([[-w - 4, -40], [-w + 4, -22]], 4, OUT); linha([[-w - 4, -40], [-w + 4, -22]], 2, '#9ac8ff'); px(-w - 4, -40, '#ffffff'); px(-w - 3, -38, '#4a76c8'); // planta enrolada debaixo do braço
    },
    o_edilson_fuga(S, t, w) {
      oculosSolda(t, '#ffb028'); r(4, -57, 1, 3, '#d8a080'); // cicatriz da sobrancelha
      box(-w + 1, -23, w * 2 - 2, 3, '#3a2a1a', '#5a4a3a'); box(-2, -23, 4, 3, '#9aa3a6', '#ffffff');
    },
    o_paulinha(S, t, w) {
      for (const [a, b] of [[-11, -50], [-12, -48], [-12, -46], [-11, -44], [-9, -44], [-8, -46], [-8, -48], [-9, -50]]) r(a, b, 2, 2, '#c8962a'); px(-11, -50, '#fff6c0'); // argola grande
      r(-1, -34, 5, 6, OUT); r(0, -33, 3, 4, '#f0cc3a'); r(0, -33, 1, 4, '#fff6c0'); r(2, -32, 1, 1, '#86600f'); // pingente "P"
      box(-w - 3, -27, 4, 9, '#f0cc3a', '#fff6c0', '#c8962a'); r(-w - 3, -24, 4, 1, '#c8962a'); // chinelo dourado no bolso de trás
      if (Math.floor(t * 1.7) % 4 === 0) { px(1, -36, '#ffffff'); px(-w - 2, -28, '#ffffff'); }
    },
    o_augusto(S, t, w) {
      for (const [a, b] of [[-3, -63], [-1, -63], [1, -64], [3, -64]]) px(a, b, 'rgba(255,255,255,.7)'); // brilhantina
      box(-7, -38, 3, 3, '#c8302a', '#ff6a6a'); r(-6, -35, 1, 2, '#3a7a2a'); // cravo na lapela
      r(1, -33, 2, 3, '#f0cc3a'); px(1, -33, '#fff6c0'); // prendedor de gravata
      relogioOuro(w + 2, -22, t);
    },
    o_augusto_jovem(S, t, w) {
      box(-w - 1, -42, w * 2 + 2, 3, '#1e3264', '#2e4e9a'); linha([[1, -39], [3, -31]], 3, OUT); linha([[1, -39], [3, -31]], 2, '#2e4e9a'); linha([[4, -39], [7, -32]], 3, OUT); linha([[4, -39], [7, -32]], 2, '#1e3264'); // suéter amarrado no ombro
      box(-11, -45, 3, 4, '#ff8a2a', '#ffb870'); r(-9, -42, 10, 1, '#5a5a62'); // fone do walkman
      relogioOuro(w + 2, -22, t);
    },
    o_rosa(S, t, w) {
      box(-8, -65, 4, 4, '#e8335a', '#ff8aa0', '#a81a3a'); box(-4, -63, 3, 3, '#e8335a', '#ff8aa0'); px(-7, -64, '#f2cf3b'); px(-6, -63, '#f2cf3b'); // flor no cabelo
      for (const [x, y0, n] of [[-6, -41, 12], [6, -41, 9]]) { r(x - 1, y0, 4, n + 1, OUT); r(x, y0, 2, n, '#f2cf3b'); for (let k = 1; k < n; k += 2) px(x, y0 + k, '#1a1a1a'); } // fita métrica
      box(-w - 2, -26, 4, 3, '#c8302a', '#ff6a4a'); px(-w - 2, -28, '#d8dde2'); px(-w, -28, '#d8dde2'); px(-w - 1, -29, '#d8dde2'); // alfineteira no pulso
    },
    o_rosa_gravida(S, t, w) {
      box(-7, -62, 3, 3, '#e8335a', '#ff8aa0'); box(-4, -60, 2, 2, '#e8335a'); px(-6, -61, '#f2cf3b');
      r(-7, -41, 4, 8, OUT); r(-6, -41, 2, 7, '#f2cf3b'); for (let k = 1; k < 7; k += 2) px(-6, -41 + k, '#1a1a1a');
    },
    o_vo_antonio(S, t, w) {
      box(12, -45, 5, 1, '#f2e8c8'); px(17, -45, Math.floor(t * 3) % 2 ? '#ff6a2a' : '#ffb040'); fumacinha(18, -47, t); // pito de palha
      box(-w - 1, -24, 3, 6, '#c8302a', '#ff6a4a'); px(-w, -21, '#f2efe6'); // lenço no bolso
    },
    o_vo_lia(S, t, w) {
      const cont = [[-4, -40], [-5, -37], [-5, -34], [-4, -31], [-2, -29], [0, -27]];
      for (const [a, b] of cont) r(a - 1, b - 1, 3, 3, OUT); for (const [a, b] of cont) r(a, b, 2, 2, '#f2efe6'); r(0, -27, 1, 5, '#c8962a'); r(-1, -25, 3, 1, '#c8962a'); // terço
      for (const [a, b] of [[4, -30], [7, -27], [-6, -24], [2, -22], [9, -33]]) px(a, b, '#ffffff'); // farinha do cuscuz
    },
    o_prof(S, t, w) {
      box(-1, -42, 3, 3, '#c8302a', '#ff6a4a'); box(3, -42, 3, 3, '#c8302a', '#ff6a4a'); r(2, -41, 1, 2, '#741c18'); // gravata-borboleta
      for (const [a, b] of [[-8, -30], [6, -27], [9, -35], [-4, -24], [11, -22]]) px(a, b, '#ffffff'); // pó de giz
      for (const [x, col] of [[7, '#2e4e9a'], [9, '#c8302a']]) r(x, -38, 1, 3, col);
    },
    o_raimundo_jovem(S, t, w) {
      rolo(-w + 2, -34, '#b26e3c', '#dc9e62'); lapis(-11, -58);
      box(w - 6, -22, 2, 5, '#c8302a', '#ff6a4a'); px(w - 6, -24, '#9aa3a6'); // caneta de teste
    },
    o_raimundo(S, t, w) {
      rolo(-w + 2, -34, '#1a1a1a', '#5a5a62');
      box(w - 6, -24, 3, 7, '#c8302a', '#ff6a4a'); r(w - 6, -26, 1, 2, '#9aa3a6'); r(w - 4, -26, 1, 2, '#9aa3a6'); // alicate no bolso
      if (Math.floor(t * 1.5) % 5 === 0) px(10, -45, '#fff6c0'); // dente de ouro
    },
    o_ze_sucata(S, t, w) {
      linha([[-5, -40], [0, -32], [5, -40]], 1, '#9aa3a6'); box(-2, -33, 2, 4, '#c8302a', '#ff6a4a'); box(1, -33, 2, 4, '#c8302a', '#ff6a4a'); r(-2, -30, 2, 1, '#d8dde2'); r(1, -30, 2, 1, '#d8dde2'); // ímã no pescoço
      oculosSolda(t, '#86c8d0', '#5c646e'); r(12, -45, 4, 1, '#f2efe6'); px(16, -45, '#ff6a2a'); fumacinha(16, -47, t);
    },
    o_lucia(S, t, w) {
      linha([[-6, -41], [-7, -34], [-4, -28]], 2, '#3a3f48'); linha([[6, -41], [7, -35]], 2, '#3a3f48'); box(-5, -28, 3, 3, '#c8d2da', '#ffffff', '#5c646e'); // estetoscópio
      box(4, -36, 5, 5, '#f6f6f2', '#ffffff'); r(6, -35, 1, 3, '#c8302a'); r(5, -34, 3, 1, '#c8302a'); // cruz vermelha
    },
    o_bene(S, t, w) {
      linha([[-w + 2, -22], [-w - 2, -6]], 4, OUT); linha([[-w + 2, -22], [-w - 2, -6]], 2, '#6c4220'); // facão na bainha
      box(w - 4, -24, 4, 7, '#e8a020', '#ffd060', '#a8600f'); r(w - 3, -22, 1, 4, '#c8781a'); r(w - 3, -26, 2, 2, '#5a8a2a'); // cacau no cinto
    },
    o_major(S, t, w) {
      box(-w - 1, -42, 6, 2, '#f0cc3a', '#fff6c0'); box(w - 4, -42, 6, 2, '#f0cc3a', '#fff6c0'); // dragonas
      [['#c8302a', '#f0cc3a'], ['#2e4e9a', '#d8dde2'], ['#3a7a2a', '#f0cc3a']].forEach(([fita, med], i) => { r(-9 + i * 4, -36, 3, 2, fita); box(-9 + i * 4, -33, 3, 3, med, '#ffffff'); }); // medalhas
      box(12, -45, 6, 2, '#6c4220', '#925e2e'); px(18, -45, '#ff6a2a'); fumacinha(19, -47, t); // charuto
    },
    o_chinelo_ouro(S, t, w) {
      box(-w + 2, -36, 4, 10, '#f0cc3a', '#fff6c0', '#c8962a'); r(-w + 2, -32, 4, 1, '#c8962a'); // chinelo de ouro no colete
      r(12, -44, 5, 1, '#d8c090'); // palito
      r(-13, -63, 27, 4, OUT); r(-12, -62, 25, 2, '#e0307a'); r(-15, -60, 4, 5, '#e0307a'); // bandana da gangue
    },
    o_capanga89(S, t, w) {
      box(-w, -34, 4, 3, '#c8962a', '#f0cc3a'); r(-w + 1, -33, 2, 1, '#2a1a0a'); // braçadeira do Major
    },
    o_soldado89(S, t, w) {
      box(-w + 2, -24, 4, 5, '#5a6a4a', '#7a8a6a'); r(-w + 3, -26, 2, 2, '#3a3a32'); // cantil
      box(w - 5, -24, 3, 4, '#3a4a2a', '#5a6a4a'); px(w - 4, -25, '#9aa3a6'); // granada
    }
  };
  const base = window.Art.drawCharacter;
  window.Art.drawCharacter = function (cx, type, x, y, o = {}) {
    const out = base.apply(this, arguments), f = RET[type];
    if (!f || o.hit) return out;
    const S = window.OrigensHistoria?.SPEC?.[type] || {};
    const t = +o.frame || 0, air = o.grounded === false, moving = (!!o.moving || Number(o.speed) > 8) && !air;
    const walk = moving ? Math.sin(t * 9) : 0, bob = moving ? Math.round(Math.abs(Math.cos(t * 9)) * 2) : Math.round(Math.sin(t * 2) * .7);
    const sc = o.scale || 1, w = LARG[S.build] || 12;
    cx.save(); cx.imageSmoothingEnabled = false; cx.translate(Math.round(x), Math.round(y)); cx.scale((o.facing < 0 ? -1 : 1) * sc, sc * (S.h || 1));
    cx.translate(o.dash ? 5 : Math.round(walk * 1.5), -bob + (S.hunch ? 2 : 0));
    if (Number.isFinite(o.opacity)) cx.globalAlpha *= Math.max(0, Math.min(1, o.opacity));
    const pc = c; c = cx; try { f(S, t, w, o); } catch (e) {} finally { c = pc; cx.restore(); }
    return out;
  };
  window.OrigensRetoques = Object.freeze({ tipos: Object.keys(RET) });
})();
