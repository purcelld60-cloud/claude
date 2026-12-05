/* Capítulo 3 · Ilhéus — personagens novos, no mesmo traço dos personagens da Campanha 2 (CampanhaPersonagens).
   Seu Edilson, o pai do Da Roça: careca, bigodinho grisalho e óculos (foi ele quem deu o carro a gás pro filho).
   Aliados: Dona Zezé do Acarajé, Netinho Pescador e Tainá do Cacau.
   Vilões: Coronel Cacau (chefe final), Dona Trufa (a gerente da fábrica) e os capangas.
   Bichos e monstros desenhados aqui mesmo em pixel: caranguejo, Caranguejo-Rei, gaivota ladra,
   macaco-prego do Coronel e a vassoura-de-bruxa (a praga do cacau, que anda e solta esporos).
   Uso: Art.drawCharacter(ctx, 'c3_edilson', x, y, { frame, facing, moving, attack, hit, emotion, scale }). */
(() => {
  'use strict';
  if (window.IlheusPersonagens || !window.CampanhaPersonagens?.registrar || !window.Art?.drawCharacter) return;
  const reg = (id, spec, papel) => window.CampanhaPersonagens.registrar(id, spec, papel);

  /* ---------- gente ---------- */
  const EDILSON = { name: 'Seu Edilson', skin: '#c68a5e', shade: '#9a6644', build: 'strong', top: '#3c7a5a', topKind: 'polo', sleeve: 'short', pattern: '#2f6a4a', pants: '#3a4a62', shoes: '#4a3424', hair: { style: 'bald', color: '#9a948a' }, mustache: '#a8a49c', glasses: '#2a2a2a', item: 'keys', pose: 'talk' };
  reg('c3_edilson', EDILSON, 'pai do Da Roça');
  reg('c3_edilson_preso', { ...EDILSON, name: 'Seu Edilson (preso)', item: undefined, pose: 'hips', mood: 'sad' }, 'pai do Da Roça');
  reg('c3_zeze', { name: 'Dona Zezé do Acarajé', skin: '#6a4430', shade: '#4a2e20', build: 'belly', h: .95, top: '#f6f2ea', topKind: 'robe', robeDots: '#e8e0d0', skirt: '#f6f2ea', hat: { kind: 'turbante', color: '#f6f2ea', band: '#e8b030' }, hair: { style: 'short', color: '#1c1410' }, chain: '#e8433a', earrings: '#e8c24c', pose: 'offer' }, 'aliada');
  reg('c3_netinho', { name: 'Netinho Pescador', skin: '#9a6440', shade: '#6e4430', build: 'slim', top: '#2c8ad8', topKind: 'tank', pants: '#c8b48a', shoes: '#6a4a2a', hat: { kind: 'straw', color: '#e2c878' }, hair: { style: 'short', color: '#1c1612' }, stubble: '#3a2a20', pose: 'thumb' }, 'aliado');
  reg('c3_taina', { name: 'Tainá do Cacau', skin: '#a8704a', shade: '#7c5034', build: 'slim', h: .93, top: '#c8502a', topKind: 'tee', sleeve: 'short', print: '#f2c94c', pants: '#4a5a3a', shoes: '#5a3a20', hat: { kind: 'capback', color: '#3c7a4a' }, hair: { style: 'ponytail', color: '#1e1410' }, earrings: '#e8b030', pose: 'hips' }, 'aliada');
  reg('c3_coronel', { name: 'Coronel Cacau', skin: '#e0ae88', shade: '#b0805e', build: 'belly', top: '#f2efe6', topKind: 'coat', inner: '#7a3a1a', pants: '#e8e2d2', shoes: '#5a3018', hat: { kind: 'straw', color: '#f2e6c0' }, mustache: '#5a3a24', chain: '#e8c24c', item: 'cane', pose: 'cane', mood: 'smug' }, 'chefe final');
  reg('c3_trufa', { name: 'Dona Trufa', skin: '#f0c8a8', shade: '#c49a7c', build: 'normal', h: .95, top: '#5a2a18', topKind: 'apron', apron: '#f2e6d0', skirt: '#3a1a10', hair: { style: 'bun', color: '#4a2a1a' }, glasses: '#c43c3a', lipstick: '#8a2a3a', item: 'biscuit', pose: 'hips' }, 'chefe');
  reg('c3i_capanga', { name: 'Capanga do Coronel', skin: '#b98258', shade: '#8a5c3c', build: 'strong', top: '#f2efe6', topKind: 'tank', pants: '#5a4a3a', hat: { kind: 'straw', color: '#d8c080' }, mustache: '#2a1d16', pose: 'fists', mood: 'angry' }, 'inimigo');
  reg('c3i_capanga2', { name: 'Capanga do Coronel', skin: '#7c4f35', shade: '#55362a', build: 'strong', top: '#e8d8b8', topKind: 'vest', vest: '#7a4a2a', vestBand: '#5a3418', pants: '#3a3a3a', hat: { kind: 'rancher', color: '#6a4a2c', band: '#2c1e14' }, pose: 'fists', mood: 'angry' }, 'inimigo');
  reg('c3i_ambulante', { name: 'Ambulante do Coronel', skin: '#c48a60', shade: '#956445', build: 'normal', top: '#e8b030', topKind: 'apron', apron: '#f2efe6', pants: '#3a4a5a', hat: { kind: 'cap', color: '#5a2a18', band: '#f2c94c' }, hair: { style: 'short', color: '#2a1d16' }, pose: 'offer' }, 'inimigo');
  reg('c3i_operario', { name: 'Operário da Fábrica', skin: '#d9a57f', shade: '#ac7856', build: 'normal', top: '#6a3a22', topKind: 'overall', inner: '#e8d8b8', pants: '#6a3a22', hat: { kind: 'capacete_obra', color: '#f2c018' }, hair: { style: 'short', color: '#3a2a1a' }, gloves: '#e8e2d2', pose: 'carry' }, 'inimigo');

  /* ---------- bichos e monstros ---------- */
  const R = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h)); };
  const OUT = '#2c2020';
  function caranguejo(c, o, rei) {
    const t = Number(o.frame) || 0, hit = o.hit, cor = hit ? '#ffffff' : rei ? '#d8402a' : '#e8602a', esc = hit ? '#e8e8e8' : rei ? '#a82a1a' : '#b8401a', claro = rei ? '#f2805a' : '#f2905a';
    const andar = o.moving ? Math.sin(t * 18) : Math.sin(t * 3) * .3, garra = o.attack ? 1 : 0;
    R(c, -16, -2, 32, 3, 'rgba(0,0,0,.25)');
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const lx = s * (8 + i * 3), ph = andar * (i % 2 ? 1 : -1) * 2; R(c, lx - (s < 0 ? 4 : 0), -6 + ph * .3, 5, 2, OUT); R(c, lx + s * 3 - (s < 0 ? 1 : 0), -5 + Math.abs(ph) * .3, 2, 5, OUT); }
    R(c, -12, -15, 24, 10, OUT); R(c, -11, -14, 22, 8, cor); R(c, -9, -14, 18, 2, claro); R(c, -11, -8, 22, 2, esc);
    for (const s of [-1, 1]) { const gy = -16 - garra * 8 + Math.sin(t * 4 + s) * 1, gx = s * 15; R(c, gx - 4, gy - 4, 9, 8, OUT); R(c, gx - 3, gy - 3, 7, 6, cor); R(c, gx - 3, gy - 6 - garra * 2, 3, 4, cor); R(c, gx + 1, gy - 6, 3, 3, cor); R(c, s * 10, -12, 3, 2, OUT); }
    for (const s of [-1, 1]) { R(c, s * 4 - 1, -21, 2, 6, OUT); R(c, s * 4 - 2, -24, 4, 4, '#f2f2ee'); R(c, s * 4 - 1 + (o.facing > 0 ? 1 : 0), -23, 2, 2, '#1a1a1a'); }
    if (rei) { R(c, -7, -30, 14, 3, '#e8c24c'); for (let k = 0; k < 4; k++) R(c, -7 + k * 4, -33, 2, 3, '#e8c24c'); R(c, -2, -31, 3, 2, '#e8433a'); R(c, -5, -11, 10, 1, '#5a1a10'); }
  }
  function gaivotaInimiga(c, o) {
    const t = Number(o.frame) || 0, f = Math.sin(t * 14) > 0, corpo = o.hit ? '#ffffff' : '#f2f2ee', asa = o.hit ? '#e8e8e8' : '#c8ccd0';
    R(c, -9, -5, 18, 8, OUT); R(c, -8, -4, 16, 6, corpo); R(c, 6, -9, 7, 7, OUT); R(c, 7, -8, 5, 5, corpo); R(c, 10, -7, 1, 1, '#1a1a1a'); R(c, 12, -6, 5, 2, '#e8a030'); R(c, 12, -5, 4, 1, '#c43c3a');
    if (f) { R(c, -6, -14, 10, 10, OUT); R(c, -5, -13, 8, 8, asa); R(c, -5, -14, 3, 2, '#3a3a3a'); } else { R(c, -6, 2, 10, 7, OUT); R(c, -5, 2, 8, 5, asa); R(c, -5, 7, 3, 2, '#3a3a3a'); }
    R(c, -13, -3, 5, 4, asa); if (o.carrega) { R(c, 12, -2, 6, 4, '#d8a040'); R(c, 13, -1, 4, 1, '#f2d070'); } // roubou um acarajé
  }
  function macaco(c, o) {
    const t = Number(o.frame) || 0, cor = o.hit ? '#ffffff' : '#6a4a2a', claro = o.hit ? '#f0f0f0' : '#c8a070', pulo = o.attack ? -4 : Math.round(Math.abs(Math.sin(t * 3)) * 2);
    R(c, -10, -2, 20, 3, 'rgba(0,0,0,.25)');
    for (let k = 0; k < 9; k++) R(c, -10 - k * .6, -10 - Math.sin(k * .6 + t * 3) * 4 - k, 2, 2, cor); // rabo
    R(c, -7, -20 + pulo, 13, 14, OUT); R(c, -6, -19 + pulo, 11, 12, cor); R(c, -3, -15 + pulo, 6, 7, claro);
    R(c, -2, -31 + pulo, 13, 12, OUT); R(c, -1, -30 + pulo, 11, 10, cor); R(c, 1, -27 + pulo, 8, 6, claro); R(c, 3, -26 + pulo, 2, 2, '#1a1a1a'); R(c, 7, -26 + pulo, 2, 2, '#1a1a1a'); R(c, 4, -23 + pulo, 4, 1, '#5a2a1a');
    R(c, -1, -33 + pulo, 11, 3, '#2a1a10'); R(c, -3, -30 + pulo, 3, 4, cor); R(c, 10, -30 + pulo, 3, 4, cor); // topete do macaco-prego
    R(c, -5, -6, 4, 6, cor); R(c, 2, -6, 4, 6, cor);
    const bx = o.attack ? 12 : 8, by = o.attack ? -34 + pulo : -14 + pulo; R(c, bx - 4, by - 5, 9, 11, OUT); R(c, bx - 3, by - 4, 7, 9, '#e8b030'); R(c, bx - 1, by - 4, 1, 9, '#c88a20'); // o fruto do cacau na mão
  }
  function vassoura(c, o) {
    const t = Number(o.frame) || 0, hit = o.hit, cab = hit ? '#ffffff' : '#7a5a3a', pal = hit ? '#f0f0f0' : '#9a7a4a', sway = Math.sin(t * 5) * 2;
    R(c, -12, -2, 24, 3, 'rgba(0,0,0,.25)');
    for (let k = -9; k <= 9; k += 2) { const top = -30 + Math.abs(k) * .6; for (let y = top; y < -2; y += 2) R(c, k + Math.sin(y * .3 + t * 6 + k) * 1.2 + (y - top) * k * .02, y, 2, 2, k % 4 ? pal : shadeH(pal)); }
    R(c, -2 + sway * .5, -54, 4, 26, cab); R(c, -2 + sway * .5, -54, 1, 26, '#a88a5a'); R(c, -6, -32, 12, 4, '#4a2a1a');
    for (let k = 0; k < 4; k++) { const by = -50 + k * 5; R(c, -6 + sway * .5 + (k % 2 ? 8 : -2), by, 4, 2, '#5a3a22'); } // galhinhos secos
    R(c, -6, -24, 12, 6, '#2a1a10'); R(c, -4, -23, 3, 3, o.attack ? '#ff5aff' : '#e8e24a'); R(c, 2, -23, 3, 3, o.attack ? '#ff5aff' : '#e8e24a'); R(c, -3, -19, 6, 1, '#d84aa8'); // cara brava
    for (let i = 0; i < 5; i++) { const q = (t * .7 + i / 5) % 1; R(c, Math.sin(i * 2.3 + t) * 10, -34 - q * 20, 2, 2, `rgba(200,90,220,${(1 - q) * .8})`); } // esporos
  }
  function shadeH(hex) { const n = parseInt(hex.slice(1), 16); return '#' + [n >> 16 & 255, n >> 8 & 255, n & 255].map((v) => Math.round(v * .75).toString(16).padStart(2, '0')).join(''); }
  const CRIATURAS = { c3_caranguejo: (c, o) => caranguejo(c, o, false), c3_caranguejo_rei: (c, o) => caranguejo(c, o, true), c3_gaivota: gaivotaInimiga, c3_macaco: macaco, c3_vassoura: vassoura };
  const NOMES = { c3_caranguejo: 'Caranguejo Marrento', c3_caranguejo_rei: 'Caranguejo-Rei', c3_gaivota: 'Gaivota Ladra', c3_macaco: 'Macaco-Prego do Coronel', c3_vassoura: 'Vassoura-de-Bruxa' };
  const base = window.Art.drawCharacter;
  window.Art.drawCharacter = function (c, type, x, y, o = {}) {
    const f = CRIATURAS[type]; if (!f) return base(c, type, x, y, o);
    c.save(); c.imageSmoothingEnabled = false; c.translate(Math.round(x), Math.round(y)); const sc = (o.scale || 1) * (type === 'c3_caranguejo_rei' ? 3.2 : 1.4); c.scale((o.facing < 0 ? -1 : 1) * sc, sc);
    if (Number.isFinite(o.opacity)) c.globalAlpha *= o.opacity; try { f(c, o); } finally { c.restore(); }
  };
  const TODOS = { ...NOMES, c3_edilson: 'Seu Edilson', c3_edilson_preso: 'Seu Edilson', c3_zeze: 'Dona Zezé', c3_netinho: 'Netinho', c3_taina: 'Tainá', c3_coronel: 'Coronel Cacau', c3_trufa: 'Dona Trufa', c3i_capanga: 'Capanga', c3i_ambulante: 'Ambulante', c3i_operario: 'Operário' };
  try { window.Roteiro?.estender?.({ nomes: TODOS }); } catch (e) {}
  window.IlheusPersonagens = Object.freeze({ criaturas: Object.keys(CRIATURAS), nomes: TODOS });
})();
