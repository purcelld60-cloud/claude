/* Capítulo 3 · Ilhéus — o elenco da história da FIRMA.
   Gente (no traço da Campanha 2, CampanhaPersonagens): Seu Edilson jovem (1989, cabeludo), o Sócio jovem, O Patrão
   (silhueta de terno com o anel de ouro), o Inspetor Lauro, os chefes humanos e os soldados da Firma.
   Máquinas e bichos desenhados aqui em pixel: drone, robô-sentinela, cão-robô, Jacaré de Aço, Tubarão-Jet,
   Vassoura-Mãe, Aranha do Doutor Ferrugem, os Irmãos Marreta (dois num só), o Boneco do Edilson e o COLOSSO.
   Também: Art.drawCharacter(ctx, 'luto:<id>', ...) desenha qualquer personagem de roupa preta (o funeral)
   e IlheusGente.coleira(ctx, x, y, escala, t, pisca) desenha a coleira-bomba no pescoço de quem sabe demais. */
(() => {
  'use strict';
  if (window.IlheusGente || !window.CampanhaPersonagens?.registrar || !window.Art?.drawCharacter) return;
  const reg = (id, spec, papel) => window.CampanhaPersonagens.registrar(id, spec, papel);
  const R = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h)); };
  const OUT = '#1c1a1e', TAU = Math.PI * 2;
  const limb = (c, pts, w, col) => { for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])) + 1; for (let k = 0; k <= n; k++) { const u = k / n; R(c, a[0] + (b[0] - a[0]) * u - w / 2, a[1] + (b[1] - a[1]) * u - w / 2, w, w, col); } } };
  const ell = (c, x, y, rx, ry, col) => { c.fillStyle = col; c.beginPath(); const X = Math.round(x), Y = Math.round(y); rx = Math.max(.5, rx); ry = Math.max(.5, ry); for (let j = -Math.ceil(ry); j < ry; j++) { const v = (j + .5) / ry; if (v * v > 1) continue; const hw = Math.round(rx * Math.sqrt(1 - v * v)); if (hw > 0) c.rect(X - hw, Y + j, hw * 2, 1); } c.fill(); }; // elipse em degrau (pixel)

  /* ---------- gente da história ---------- */
  const PELE = [['#f0c9af', '#c3977f'], ['#e0ae88', '#b0805e'], ['#c68a5e', '#9a6644'], ['#a8704a', '#7c5034'], ['#7c4f35', '#55362a'], ['#5a3826', '#3c2418']];
  const terno = (cor, extra = {}) => ({ topKind: 'coat', top: cor, inner: '#f2efe6', pants: cor, shoes: '#111111', collar: '#f2efe6', ...extra });
  reg('c3_edilson_jovem', { name: 'Edilson (1989)', skin: '#c68a5e', shade: '#9a6644', build: 'strong', top: '#e8e2d2', topKind: 'overall', inner: '#c84a2a', pants: '#3a5a8a', shoes: '#4a3424', hair: { style: 'mullet', color: '#1c1410' }, mustache: '#1c1410', gloves: '#e8b030', item: 'wrench', pose: 'thumb', grease: true }, 'o pai, jovem');
  reg('c3_socio_jovem', { name: 'O Sócio (1989)', skin: '#e0ae88', shade: '#b0805e', build: 'slim', top: '#e8e2d2', topKind: 'overall', inner: '#2a2a2a', pants: '#3a3a42', shoes: '#2a1a10', hair: { style: 'side', color: '#3a2a1a' }, item: 'gadget', pose: 'cocky', mood: 'smug' }, 'o sócio do pai');
  reg('c3_patrao', { name: 'O Patrão', skin: '#2a2428', shade: '#1a161a', build: 'normal', ...terno('#14141a'), hat: { kind: 'fedora', color: '#14141a', band: '#c8a020' }, chain: '#e8c24c', item: 'cane', pose: 'cane', mood: 'smug' }, 'o chefe da Firma');
  reg('c3_lauro', { name: 'Inspetor Lauro', skin: '#c68a5e', shade: '#9a6644', build: 'normal', top: '#b89a6a', topKind: 'coat', inner: '#e8e2d2', pants: '#4a4a42', shoes: '#3a2a1a', hat: { kind: 'fedora', color: '#7a6a4a', band: '#3a2a1a' }, mustache: '#2a1d16', item: 'pad', pose: 'thumb' }, 'aliado (?)');
  reg('c3_vo_benta', { name: 'Vó Benta', skin: '#7c4f35', shade: '#55362a', build: 'normal', h: .88, hunch: true, top: '#8a5aa0', topKind: 'cardigan', inner: '#efe2c8', skirt: '#5b4a62', hair: { style: 'curlers', color: '#e8e4dc' }, glasses: '#3a3a3a', pose: 'offer' }, 'vizinha');
  reg('c3_mestre_arraia', { name: 'Mestre Arraia', skin: '#5a3826', shade: '#3c2418', build: 'strong', top: '#f2efe6', topKind: 'tank', pants: '#f2efe6', shoes: '#5a3826', hair: { style: 'buzz', color: '#d8d4cc' }, beard: '#d8d4cc', chain: '#3c8a3a', pose: 'fists' }, 'aliado');
  reg('c3_gabriela', { name: 'Dona Gabriela do Bar', skin: '#a8704a', shade: '#7c5034', build: 'slim', h: .95, top: '#e8433a', topKind: 'apron', apron: '#f2efe6', skirt: '#2a2a3c', hair: { style: 'long', color: '#1c1410' }, earrings: '#e8c24c', lipstick: '#8a2a3a', item: 'mug', pose: 'hips' }, 'aliada');

  // chefes humanos (cada um com a coleira, que só aparece no interrogatório)
  const P = (i) => ({ skin: PELE[i][0], shade: PELE[i][1] });
  const CH = {
    c3b_ze: { name: 'Zé Mão-Leve', ...P(3), build: 'slim', top: '#2c6ab8', topKind: 'hoodie', inner: '#1a1a2a', pants: '#2a2e34', hat: { kind: 'capback', color: '#e8433a' }, chain: '#e8c24c', pose: 'cocky', mood: 'smug' },
    c3b_bagre: { name: 'Cabeça de Bagre', ...P(2), build: 'strong', top: '#1a1a1e', topKind: 'vest', vest: '#2a2a2e', vestBand: '#e8433a', pants: '#2a3038', hat: { kind: 'helmet', color: '#1a1a1e', visor: '#e8433a' }, beard: '#1c1410', pose: 'fists', mood: 'angry' },
    c3b_poeta: { name: 'O Poeta Pistoleiro', ...P(1), build: 'slim', top: '#3a2a1a', topKind: 'coat', inner: '#e8e2d2', pants: '#3a3a32', hat: { kind: 'rancher', color: '#5a3a20', band: '#2a1a10' }, mustache: '#3a2a1a', item: 'book', pose: 'talk' },
    c3b_navalha: { name: 'Seu Navalha', ...P(1), build: 'belly', top: '#f2efe6', topKind: 'apron', apron: '#e8d8d0', pants: '#3a3a42', hair: { style: 'bald', color: '#3a2a1a' }, mustache: '#3a2a1a', item: 'wrench', pose: 'fists', mood: 'angry' },
    c3b_ferrugem_capita: { name: 'Capitã Ferrugem', ...P(4), build: 'strong', h: .98, top: '#e8833a', topKind: 'overall', inner: '#3a3a42', pants: '#e8833a', hat: { kind: 'capacete_obra', color: '#e8e2d2' }, hair: { style: 'ponytail', color: '#1c1410' }, gloves: '#3a3a3a', pose: 'fists' },
    c3b_faroleiro: { name: 'O Faroleiro', ...P(0), build: 'slim', top: '#2a3a5a', topKind: 'puffer', pants: '#2a2a32', hat: { kind: 'cap', color: '#1a2a4a', band: '#e8c24c' }, beard: '#d8d4cc', glasses: '#e8e24a', pose: 'talk' },
    c3b_playboy: { name: 'Playboy Tubarão', ...P(0), build: 'strong', top: '#f2efe6', topKind: 'tank', pants: '#2c8ac8', hair: { style: 'quiff', color: '#e8c24c' }, shades: true, chain: '#e8c24c', pose: 'cocky', mood: 'smug' },
    c3b_surfista: { name: 'Surfista Sombrio', ...P(3), build: 'slim', top: '#1a1a1e', topKind: 'tee', print: '#5a2a8a', pants: '#1a1a1e', hair: { style: 'long', color: '#1a1a1a' }, shades: true, pose: 'cocky' },
    c3b_bruxa: { name: 'Bruxa da Lagoa', ...P(1), build: 'slim', h: .96, top: '#3a5a3a', topKind: 'robe', robeDots: '#8ab87a', skirt: '#2a3a2a', hair: { style: 'long', color: '#d8d4cc' }, earrings: '#8ae0a0', item: 'book', pose: 'sing' },
    c3b_barqueiro: { name: 'Barqueiro Caveira', ...P(4), build: 'slim', top: '#e8e2d2', topKind: 'tank', pants: '#2a2a2a', hat: { kind: 'straw', color: '#3a3a3a' }, beard: '#e8e2d2', pose: 'talk' },
    c3b_praga: { name: 'Doutora Praga', ...P(0), build: 'slim', h: .96, top: '#f2f2ee', topKind: 'coat', inner: '#8a3aa8', pants: '#2a2a32', hair: { style: 'bun', color: '#5a2a8a' }, glasses: '#8a3aa8', gloves: '#8a3aa8', item: 'gadget', pose: 'talk' },
    c3b_moreia: { name: 'Dona Moréia', ...P(2), build: 'chubby', h: .95, top: '#2a6a5a', topKind: 'robe', robeDots: '#e8c24c', skirt: '#1a3a3a', hair: { style: 'curlyBig', color: '#1c1410' }, earrings: '#e8c24c', chain: '#e8c24c', lipstick: '#5a1a2a', item: 'pad', pose: 'hips', mood: 'smug' },
    c3b_contador: { name: 'O Contador', ...P(0), build: 'slim', ...terno('#3a3a42', { inner: '#e8e2d2' }), hair: { style: 'side', color: '#9a948a' }, glasses: '#2a2a2a', item: 'book', pose: 'talk' },
    c3b_vereador: { name: 'Vereador Vira-Casaca', ...P(1), build: 'belly', ...terno('#2a3a6a'), hair: { style: 'side', color: '#d8d4cc' }, chain: '#e8c24c', item: 'phone', pose: 'talk', mood: 'smug' },
    c3b_turbina: { name: 'Comandante Turbina', ...P(2), build: 'strong', top: '#3a4a3a', topKind: 'puffer', pants: '#3a4a3a', hat: { kind: 'helmet', color: '#3a4a3a', visor: '#5ae8f8' }, gloves: '#2a2a2a', item: 'gadget', pose: 'fists' },
    c3b_roleta: { name: 'Madame Roleta', ...P(0), build: 'slim', h: .97, top: '#8a1a2a', topKind: 'coat', inner: '#1a1a1a', skirt: '#1a1a1a', hair: { style: 'long', color: '#8a1a2a' }, earrings: '#e8c24c', chain: '#e8c24c', lipstick: '#c42a3a', item: 'mic', pose: 'hips', mood: 'smug' },
    c3b_general: { name: 'General Sem-Nome', ...P(1), build: 'strong', top: '#3a4a2a', topKind: 'coat', inner: '#2a3a1a', pants: '#3a4a2a', shoes: '#111111', hat: { kind: 'quepe', color: '#3a4a2a', band: '#c8a020' }, mustache: '#3a3a3a', shades: true, chain: '#c8a020', pose: 'fists', mood: 'angry' },
    c3b_doutor: { name: 'Doutor Ferrugem', ...P(0), build: 'slim', h: .9, hunch: true, top: '#e8e2d2', topKind: 'coat', inner: '#5a4a3a', pants: '#3a3a32', hair: { style: 'curlyShort', color: '#e8e4dc' }, glasses: '#5ae8f8', gloves: '#3a3a3a', item: 'wrench', pose: 'talk' },
    c3b_lauro: { name: 'Inspetor Lauro', ...P(2), build: 'normal', top: '#1a1a1e', topKind: 'coat', inner: '#3a3a42', pants: '#1a1a1e', shoes: '#111111', hat: { kind: 'fedora', color: '#1a1a1e', band: '#8a1a1a' }, mustache: '#2a1d16', item: 'cane', pose: 'cane', mood: 'angry' }
  };
  for (const [id, s] of Object.entries(CH)) reg(id, s, 'chefe');
  // soldados e capangas da Firma
  reg('c3i_soldado', { name: 'Soldado da Firma', ...P(2), build: 'strong', top: '#2a2e24', topKind: 'puffer', pants: '#2a2e24', hat: { kind: 'helmet', color: '#2a2e24', visor: '#e8433a' }, gloves: '#1a1a1a', pose: 'fists', mood: 'angry' }, 'inimigo');
  reg('c3i_seguranca', { name: 'Segurança de Terno', ...P(4), build: 'strong', ...terno('#111116'), hair: { style: 'buzz', color: '#1c1410' }, shades: true, pose: 'fists', mood: 'angry' }, 'inimigo');
  reg('c3i_mafioso', { name: 'Mafioso do Cacau', ...P(1), build: 'normal', ...terno('#3a2a1a', { inner: '#c8a020' }), hat: { kind: 'fedora', color: '#3a2a1a', band: '#c8a020' }, mustache: '#2a1d16', pose: 'cocky', mood: 'smug' }, 'inimigo');
  reg('c3i_motoqueiro', { name: 'Motoqueiro da Ponte', ...P(3), build: 'normal', top: '#1a1a1e', topKind: 'puffer', pants: '#2a2a32', hat: { kind: 'helmet', color: '#e8433a', visor: '#1a1a1a' }, pose: 'fists' }, 'inimigo');
  reg('c3i_trombadinha', { name: 'Trombadinha', ...P(3), build: 'slim', h: .86, top: '#e8c24c', topKind: 'tee', pants: '#3a4a62', hat: { kind: 'capback', color: '#2c6ab8' }, pose: 'cocky' }, 'inimigo');
  reg('c3i_pistoleiro', { name: 'Pistoleiro', ...P(1), build: 'slim', top: '#5a3a20', topKind: 'vest', vest: '#3a2414', vestBand: '#c8a020', pants: '#3a3a32', hat: { kind: 'rancher', color: '#3a2414', band: '#1a1a1a' }, mustache: '#1c1410', pose: 'fists', mood: 'angry' }, 'inimigo');
  reg('c3i_mergulhador', { name: 'Mergulhador da Firma', ...P(2), build: 'strong', top: '#111116', topKind: 'tank', pants: '#111116', hat: { kind: 'bandana', color: '#1a1a1a' }, shades: true, pose: 'fists' }, 'inimigo');
  reg('c3i_laboratorista', { name: 'Laboratorista', ...P(0), build: 'slim', top: '#f2f2ee', topKind: 'coat', inner: '#3c8a3a', pants: '#2a2a32', hair: { style: 'short', color: '#3a2a1a' }, glasses: '#3c8a3a', gloves: '#3c8a3a', item: 'gadget', pose: 'talk' }, 'inimigo');

  /* ---------- máquinas e bichos ---------- */
  const met = (o, base) => (o.hit ? '#ffffff' : base);
  function drone(c, o) { const t = Number(o.frame) || 0, b = Math.sin(t * 4) * 1.5, corpo = met(o, '#3a3e44');
    R(c, -12, -5 + b, 24, 8, OUT); R(c, -11, -4 + b, 22, 6, corpo); R(c, -6, 2 + b, 12, 4, OUT); R(c, -5, 2 + b, 10, 3, '#5a5e64'); R(c, -2, 3 + b, 4, 2, o.attack ? '#ff2a2a' : '#5ae8f8');
    for (const dx of [-16, 10]) { R(c, dx, -8 + b, 6, 3, OUT); R(c, dx - 5 + (Math.floor(t * 30) % 2) * 3, -10 + b, 14, 1, 'rgba(210,210,220,.7)'); }
    if (Math.sin(t * 6) > 0) R(c, -1, -7 + b, 2, 2, '#ff2a2a'); if (o.carrega) { R(c, -3, 6 + b, 6, 6, '#2a2a2a'); R(c, -1, 5 + b, 2, 2, '#e8433a'); } }
  function robo(c, o) { const t = Number(o.frame) || 0, corpo = met(o, '#7a8088'), esc = met(o, '#4a5058'), w = o.moving ? Math.sin(t * 10) * 3 : 0;
    R(c, -14, -2, 28, 3, 'rgba(0,0,0,.25)'); R(c, -8, -14, 6, 14 + w * .3, OUT); R(c, 2, -14, 6, 14 - w * .3, OUT); R(c, -7, -13, 4, 12, esc); R(c, 3, -13, 4, 12, esc);
    R(c, -12, -40, 24, 28, OUT); R(c, -11, -39, 22, 26, corpo); R(c, -11, -39, 22, 3, '#a8b0b8'); R(c, -6, -32, 12, 10, '#2a2e34'); R(c, -4, -30, 8, 2, o.attack ? '#ff2a2a' : '#5ae8f8'); for (let k = 0; k < 3; k++) R(c, -9 + k * 7, -18, 4, 2, '#3a3e44');
    R(c, -9, -54, 18, 14, OUT); R(c, -8, -53, 16, 12, corpo); R(c, -6, -49, 12, 4, '#1a1a1e'); R(c, -5 + (o.attack ? 0 : Math.sin(t * 2) * 3) + 3, -48, 4, 2, o.attack ? '#ff2a2a' : '#ff6a3a'); R(c, -1, -58, 2, 5, OUT); R(c, -2, -60, 4, 3, Math.sin(t * 5) > 0 ? '#ff2a2a' : '#5a1a1a');
    const ax = o.attack ? 14 : 12; R(c, 11, -38, 4, 16, esc); R(c, ax, -24, 10, 5, OUT); R(c, ax + 1, -23, 8, 3, '#5a5e64'); if (o.attack) R(c, ax + 9, -23, 3, 3, '#ff4a4a'); R(c, -15, -38, 4, 18, esc); }
  function cao(c, o) { const t = Number(o.frame) || 0, corpo = met(o, '#5a5e64'), w = o.moving ? Math.sin(t * 16) * 3 : 0;
    R(c, -14, -2, 28, 3, 'rgba(0,0,0,.25)'); for (const [lx, ph] of [[-10, 1], [-4, -1], [6, 1], [10, -1]]) { R(c, lx, -10, 3, 10 + w * ph * .3, OUT); }
    R(c, -13, -20, 26, 12, OUT); R(c, -12, -19, 24, 10, corpo); R(c, -12, -19, 24, 2, '#8a8e94'); for (let k = 0; k < 3; k++) R(c, -8 + k * 6, -15, 3, 2, '#3a3e44');
    R(c, 8, -28, 12, 11, OUT); R(c, 9, -27, 10, 9, corpo); R(c, 16, -22, 6, 4, '#3a3e44'); R(c, 13, -25, 3, 2, o.attack ? '#ff2a2a' : '#ffaa2a'); R(c, 9, -31, 3, 4, OUT); if (o.attack) { R(c, 17, -19, 6, 2, '#e8e8e2'); }
    R(c, -16, -20 - Math.abs(Math.sin(t * 8)) * 3, 5, 2, OUT); }
  function jacare(c, o) { const t = Number(o.frame) || 0, corpo = met(o, '#5a6a4a'), placa = met(o, '#7a8a6a'), boca = o.attack ? 8 : 2 + Math.sin(t * 2) * 1, w = o.moving ? Math.sin(t * 10) * 2 : 0;
    R(c, -40, -2, 80, 4, 'rgba(0,0,0,.3)'); for (const lx of [-24, -10, 10, 22]) R(c, lx, -10, 6, 10 + (lx % 20 ? w : -w), OUT);
    R(c, -44, -20, 66, 14, OUT); R(c, -43, -19, 64, 12, corpo); for (let k = 0; k < 9; k++) { R(c, -40 + k * 7, -23, 5, 4, placa); R(c, -39 + k * 7, -22, 3, 1, '#a8b89a'); } for (let k = 0; k < 6; k++) R(c, -38 + k * 10, -14, 6, 1, '#3a4a2a');
    for (let k = 0; k < 6; k++) R(c, -44 - k * 6, -16 + k + Math.sin(t * 3 + k) * 2, 7, 8 - k, corpo); // rabo de metal
    R(c, 20, -20, 30, 8, OUT); R(c, 21, -19, 28, 6, corpo); R(c, 20, -12 + boca, 30, 6, OUT); R(c, 21, -11 + boca, 28, 4, corpo); for (let k = 0; k < 6; k++) { R(c, 24 + k * 4, -13, 2, 2, '#f2f2ee'); R(c, 26 + k * 4, -11 + boca - 1, 2, 2, '#f2f2ee'); }
    R(c, 28, -24, 6, 5, OUT); R(c, 29, -23, 4, 3, o.attack ? '#ff2a2a' : '#ffd24a'); R(c, -6, -30, 12, 8, '#2a3a4a'); R(c, -4, -28, 8, 4, '#5ae8f8'); }
  function tubarao(c, o) { const t = Number(o.frame) || 0, corpo = met(o, '#7a8a9a'), barriga = met(o, '#e8e8e2'), b = Math.sin(t * 3) * 2, boca = o.attack ? 6 : 1;
    for (let k = 0; k < 10; k++) R(c, -50 + k * 10 + Math.sin(t * 6 + k) * 2, -2, 8, 3, 'rgba(255,255,255,.6)');
    R(c, -40, -26 + b, 70, 22, OUT); R(c, -39, -25 + b, 68, 20, corpo); R(c, -36, -12 + b, 60, 7, barriga); c.fillStyle = OUT; window.IlheusPx.poli(c, [[-10, -26 + b], [0, -46 + b], [8, -26 + b]], null, 1); R(c, -2, -38 + b, 4, 10, corpo);
    R(c, -54, -34 + b, 14, 30, OUT); R(c, -52, -32 + b, 10, 26, corpo); for (let k = 0; k < 4; k++) R(c, 10 + k * 5, -18 + b, 1, 5, '#3a4a5a');
    R(c, 24, -14 + b, 10, 3 + boca, '#2a0a0a'); for (let k = 0; k < 4; k++) { R(c, 24 + k * 3, -14 + b, 2, 2, '#ffffff'); R(c, 24 + k * 3, -12 + b + boca, 2, 2, '#ffffff'); } R(c, 20, -22 + b, 4, 3, o.attack ? '#ff2a2a' : '#1a1a1a');
    R(c, -20, -6 + b, 40, 6, '#e8433a'); R(c, -20, -6 + b, 40, 2, '#ff8a6a'); for (let k = 0; k < 3; k++) R(c, -30 - k * 6, -4 + b, 5, 3, '#ffaa3a'); // o jet por baixo
    // o Playboy montado em cima
    c.save(); c.translate(-6, -24 + b); c.scale(.62, .62); window.Art.drawCharacter(c, 'c3b_playboy', 0, 0, { frame: t, facing: 1, grounded: true, attack: o.attack, hit: o.hit, emotion: 'angry' }); c.restore(); }
  function vassouraMae(c, o) { const t = Number(o.frame) || 0, cab = met(o, '#5a3a22'), pal = met(o, '#7a5a3a'), sway = Math.sin(t * 2) * 4;
    R(c, -30, -2, 60, 4, 'rgba(0,0,0,.3)');
    for (let k = -24; k <= 24; k += 2) { const top = -60 + Math.abs(k) * .8; for (let y = top; y < -2; y += 3) R(c, k + Math.sin(y * .2 + t * 4 + k) * 2 + (y - top) * k * .02, y, 2, 3, (k / 2) % 2 ? pal : '#5a3a22'); }
    R(c, -3 + sway, -110, 6, 52, cab); R(c, -12, -62, 24, 6, '#3a1a10'); for (let k = 0; k < 6; k++) R(c, -10 + sway + (k % 2 ? 12 : -4), -104 + k * 7, 6, 3, '#4a2a14');
    R(c, -14, -50, 28, 12, '#1a0a08'); R(c, -10, -48, 6, 6, o.attack ? '#ff5aff' : '#e8e24a'); R(c, 4, -48, 6, 6, o.attack ? '#ff5aff' : '#e8e24a'); R(c, -8, -40, 16, 2, '#d84aa8');
    for (let i = 0; i < 12; i++) { const q = (t * .6 + i / 12) % 1; R(c, Math.sin(i * 2.3 + t) * 24, -70 - q * 40, 3, 3, `rgba(200,90,220,${(1 - q) * .8})`); }
    c.save(); c.translate(sway * .8, -112); c.scale(.6, .6); window.Art.drawCharacter(c, 'c3b_praga', 0, 0, { frame: t, facing: o.facing < 0 ? 1 : 1, grounded: true, attack: o.attack, hit: o.hit }); c.restore(); }
  function aranha(c, o) { const t = Number(o.frame) || 0, corpo = met(o, '#6a5a4a'), esc = met(o, '#4a3a2a'), w = o.moving ? 1 : .3;
    R(c, -40, -2, 80, 4, 'rgba(0,0,0,.3)');
    for (let k = 0; k < 4; k++) for (const s of [-1, 1]) { const ph = Math.sin(t * 8 * w + k * 1.4 + (s > 0 ? 1 : 0)) * 6, kx = s * (14 + k * 7), jx = s * (30 + k * 6); limb(c, [[kx, -30], [jx, -46 + ph], [jx + s * 10, 0]], 3, OUT); limb(c, [[kx, -30], [jx, -46 + ph], [jx + s * 10, 0]], 1, esc); }
    ell(c, 0, -32, 28, 16, OUT); ell(c, 0, -33, 26, 14, corpo); R(c, -20, -38, 40, 3, '#8a7a6a'); for (let k = 0; k < 5; k++) R(c, -16 + k * 8, -28, 4, 3, '#3a2a1a');
    for (let k = 0; k < 4; k++) R(c, -9 + k * 5, -24, 3, 3, o.attack ? '#ff2a2a' : '#ffaa2a');
    R(c, -10, -52, 20, 6, '#3a3e44'); c.save(); c.translate(0, -50); c.scale(.6, .6); window.Art.drawCharacter(c, 'c3b_doutor', 0, 0, { frame: t, facing: o.facing < 0 ? -1 : 1, grounded: true, attack: o.attack, hit: o.hit }); c.restore(); }
  function marreta(c, o) { const t = Number(o.frame) || 0; // dois irmãos fortões, lado a lado, um com marreta
    for (const [dx, tipo] of [[-16, 'c3b_marreta_a'], [16, 'c3b_marreta_b']]) { c.save(); c.translate(dx, 0); window.Art.drawCharacter(c, tipo, 0, 0, { ...o, frame: t + (dx > 0 ? .4 : 0), scale: 1, facing: 1 }); c.restore(); } }
  reg('c3b_marreta_a', { name: 'Tico Marreta', ...P(2), build: 'strong', top: '#2c6ab8', topKind: 'overall', inner: '#f2efe6', pants: '#2c6ab8', hat: { kind: 'cap', color: '#e8433a' }, mustache: '#1c1410', item: 'wrench', pose: 'fists', mood: 'angry' }, 'chefe');
  reg('c3b_marreta_b', { name: 'Teco Marreta', ...P(2), build: 'strong', top: '#e8433a', topKind: 'overall', inner: '#f2efe6', pants: '#e8433a', hat: { kind: 'cap', color: '#2c6ab8' }, beard: '#1c1410', pose: 'fists', mood: 'angry' }, 'chefe');
  function boneco(c, o) { // o "Seu Edilson" da jaula... que é um robô: metade do rosto aberta
    window.Art.drawCharacter(c, 'c3_edilson_preso', 0, 0, { ...o, scale: 1, facing: 1 }); const t = Number(o.frame) || 0;
    R(c, 2, -60, 12, 18, '#5a5e64'); R(c, 3, -59, 10, 16, '#7a8088'); R(c, 6, -54, 4, 3, Math.sin(t * 6) > 0 ? '#ff2a2a' : '#5a1a1a'); for (let k = 0; k < 3; k++) R(c, 4, -50 + k * 3, 8, 1, '#3a3e44'); limb(c, [[8, -42], [12, -30]], 1, '#e8b030'); if (Math.sin(t * 9) > .7) R(c, 11, -31, 2, 2, '#ffe24a'); }
  function colosso(c, o) { // o robô gigante da Firma, com o motor do carro brilhando no peito
    const t = Number(o.frame) || 0, corpo = met(o, '#3a3e48'), placa = met(o, '#5a606c'), w = o.moving ? Math.sin(t * 5) * 4 : 0, at = o.attack ? 1 : 0, nucleo = o.nucleo ?? 1;
    R(c, -50, -2, 100, 5, 'rgba(0,0,0,.35)');
    for (const [lx, ph] of [[-30, 1], [14, -1]]) { R(c, lx, -48 + w * ph, 18, 48, OUT); R(c, lx + 1, -47 + w * ph, 16, 46, corpo); R(c, lx - 2, -8, 22, 8, OUT); R(c, lx - 1, -7, 20, 6, placa); R(c, lx + 2, -30 + w * ph, 12, 4, '#2a2e34'); }
    R(c, -40, -120, 80, 74, OUT); R(c, -38, -118, 76, 70, corpo); R(c, -38, -118, 76, 6, placa); for (let k = 0; k < 6; k++) R(c, -34 + k * 13, -60, 8, 4, '#2a2e34'); R(c, -42, -100, 6, 34, placa); R(c, 36, -100, 6, 34, placa);
    // o núcleo: o motor a gás do carro, azul, pulsando (ou vermelho quando sobrecarrega)
    const pul = .5 + Math.sin(t * 6) * .5, corN = nucleo > 1 ? `rgba(255,${80 - pul * 60},40,1)` : `rgba(90,${180 + pul * 60},255,1)`; ell(c, 0, -86, 16, 16, OUT); ell(c, 0, -86, 14, 14, '#1a1e2a'); ell(c, 0, -86, 9 + pul * 3, 9 + pul * 3, corN); ell(c, -3, -89, 3, 3, '#ffffff');
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + t; R(c, Math.cos(a) * 14 - 1, -86 + Math.sin(a) * 14 - 1, 2, 2, corN); }
    // braços: o direito vira canhão quando ataca
    limb(c, [[-40, -110], [-60, -80 + at * -20], [-62, -50 + at * -30]], 10, OUT); limb(c, [[-40, -110], [-60, -80 + at * -20], [-62, -50 + at * -30]], 7, placa); R(c, -72, -54 + at * -30, 20, 14, OUT); R(c, -71, -53 + at * -30, 18, 12, corpo);
    limb(c, [[40, -110], [64, -92 - at * 6], [80 - at * -6, -96 - at * 10]], 10, OUT); limb(c, [[40, -110], [64, -92 - at * 6], [80 - at * -6, -96 - at * 10]], 7, placa); R(c, 78, -104 - at * 10, 22, 14, OUT); R(c, 80, -102 - at * 10, 20, 10, '#2a2e34'); if (at) { ell(c, 100, -97 - at * 10, 4 + pul * 4, 4 + pul * 4, '#ff4a2a'); }
    // cabeça com o visor e a antena; a boca é uma grade
    R(c, -20, -146, 40, 28, OUT); R(c, -18, -144, 36, 24, corpo); R(c, -14, -138, 28, 8, '#14161c'); R(c, -12 + Math.sin(t * 1.5) * 8 + 8, -136, 8, 4, o.attack ? '#ff2a2a' : '#ff6a2a'); for (let k = 0; k < 5; k++) R(c, -10 + k * 5, -126, 3, 4, '#2a2e34');
    R(c, -2, -160, 4, 14, OUT); R(c, -4, -164, 8, 6, Math.sin(t * 4) > 0 ? '#ff2a2a' : '#5a1a1a'); R(c, -30, -118, 60, 2, 'rgba(255,255,255,.12)');
    if (o.fumaca) for (let i = 0; i < 6; i++) { const q = (t * .4 + i / 6) % 1; const r = 6 + q * 14; ell(c, Math.sin(i * 2 + t) * 20, -120 - q * 80, r, r * .9, `rgba(60,60,60,${(1 - q) * .6})`); }
  }
  function helicoptero(c, o) { const t = Number(o.frame) || 0; R(c, -40, -20, 70, 26, OUT); R(c, -38, -18, 66, 22, '#14141a'); R(c, 10, -16, 18, 12, '#2a3a4a'); R(c, 12, -14, 6, 4, 'rgba(255,255,255,.2)'); R(c, -80, -12, 44, 6, '#14141a'); R(c, -84, -22, 6, 16, '#14141a');
    R(c, -60 + Math.cos(t * 30) * 50, -30, 120, 2, 'rgba(160,160,170,.6)'); R(c, -2, -28, 4, 8, '#2a2a2a'); R(c, -30, 6, 50, 2, '#2a2a2a'); R(c, -24, 2, 2, 6, '#2a2a2a'); R(c, 12, 2, 2, 6, '#2a2a2a'); if (Math.sin(t * 5) > 0) R(c, 26, -6, 3, 3, '#ff2a2a'); R(c, -20, -10, 22, 3, '#c8a020'); }

  const ESCALA = { c3b_drone: 1.4, c3b_robo: 1.3, c3b_cao: 1.3, c3b_jacare: 1.8, c3b_tubarao: 1.7, c3b_vassoura_mae: 1.5, c3b_aranha: 1.5, c3b_marreta: 1.15, c3b_boneco: 1, c3b_colosso: 1.6, c3b_helicoptero: 1.6 };
  const DESENHO = { c3b_drone: drone, c3b_robo: robo, c3b_cao: cao, c3b_jacare: jacare, c3b_tubarao: tubarao, c3b_vassoura_mae: vassouraMae, c3b_aranha: aranha, c3b_marreta: marreta, c3b_boneco: boneco, c3b_colosso: colosso, c3b_helicoptero: helicoptero };
  const NOMES = { c3b_drone: 'Drone da Firma', c3b_robo: 'Robô-Sentinela', c3b_cao: 'Cão-Robô', c3b_jacare: 'Jacaré de Aço', c3b_tubarao: 'Playboy Tubarão', c3b_vassoura_mae: 'Doutora Praga', c3b_aranha: 'Doutor Ferrugem', c3b_marreta: 'Irmãos Marreta', c3b_boneco: 'Seu Edilson?', c3b_colosso: 'COLOSSO', c3b_helicoptero: 'Helicóptero' };

  /* ---------- luto: qualquer personagem de roupa preta (recolore o que não é pele) ---------- */
  const [lcv, lc] = (() => { const cv = document.createElement('canvas'); cv.width = 220; cv.height = 240; const c = cv.getContext('2d', { willReadFrequently: true }); c.imageSmoothingEnabled = false; return [cv, c]; })();
  const cacheLuto = new Map();
  function pele(r, g, b) { return r > g && g >= b * .82 && r - b > 26 && r - b < 150 && r > 70 && !(r > 200 && g > 190 && b > 170); }
  function luto(c, base, x, y, o) {
    const sc = o.scale || 1, key = base + '|' + (o.facing < 0 ? -1 : 1) + '|' + (o.emotion || '') + '|' + (o.anim || '') + '|' + Math.floor((Number(o.frame) || 0) * 4) % 8;
    let img = cacheLuto.get(key);
    if (!img) { lc.setTransform(1, 0, 0, 1, 0, 0); lc.clearRect(0, 0, 220, 240); try { baseDraw(lc, base, 110, 200, { ...o, scale: 1, cache: false }); } catch (e) {}
      const d = lc.getImageData(0, 0, 220, 240), p = d.data;
      for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; const r = p[i], g = p[i + 1], b = p[i + 2]; if (pele(r, g, b)) { p[i] = r * .85; p[i + 1] = g * .82; p[i + 2] = b * .85; continue; } const l = (r * .3 + g * .5 + b * .2); const v = l > 210 ? 225 : 18 + l * .16; p[i] = v; p[i + 1] = v; p[i + 2] = v + (l > 210 ? 0 : 6); }
      const cv = document.createElement('canvas'); cv.width = 220; cv.height = 240; cv.getContext('2d').putImageData(d, 0, 0); img = cv; cacheLuto.set(key, img); if (cacheLuto.size > 400) cacheLuto.delete(cacheLuto.keys().next().value); }
    c.save(); c.imageSmoothingEnabled = false; if (Number.isFinite(o.opacity)) c.globalAlpha *= o.opacity; c.drawImage(img, Math.round(x - 110 * sc), Math.round(y - 200 * sc), 220 * sc, 240 * sc); c.restore();
  }
  // guarda-chuva preto por cima de quem está no funeral
  function guardaChuva(c, x, y, sc = 1, t = 0) { const yy = y - 92 * sc, w = 30 * sc; R(c, x - 1, yy, 2, 40 * sc, '#1a1a1a'); { const u = Math.max(1, Math.round(sc)); for (let k = -w; k < w; k += u) { const q = k / w, top = yy + 6 * sc - (1 - q * q) * 11 * sc; R(c, x + k, top, u, yy + 6 * sc - top + u, Math.abs(Math.round(k / (w / 3))) % 2 ? '#0e0e12' : '#16161c'); } R(c, x - w, yy + 6 * sc, 2 * w, u, '#22222a'); R(c, x - u, yy - 7 * sc, 2 * u, 3 * u, '#2a2a30'); } for (let k = -w; k < w; k += 3) if (Math.sin(t * 9 + k) > .8) R(c, x + k, yy + 7 * sc, 1, 4, 'rgba(180,200,230,.6)'); }

  /* ---------- coleira-bomba: pisca cada vez mais rápido quando o Patrão aperta o botão ---------- */
  function coleira(c, x, y, sc, t, urg = 0) { const yy = y - 42 * sc, w = 18 * sc; R(c, x - w / 2, yy - 2 * sc, w, 4 * sc, '#1a1a1e'); R(c, x - w / 2, yy - 2 * sc, w, 1 * sc, '#4a4a52'); R(c, x - 3 * sc, yy - 4 * sc, 6 * sc, 7 * sc, '#2a2a30');
    const vel = 3 + urg * 25, on = Math.sin(t * vel) > 0; R(c, x - 1.5 * sc, yy - 2.5 * sc, 3 * sc, 3 * sc, on ? '#ff2a2a' : '#5a1010'); if (on && urg > .3) { c.save(); c.globalCompositeOperation = 'lighter'; ell(c, x, yy, 12 * sc, 12 * sc, `rgba(255,40,40,${.18 * urg})`); ell(c, x, yy, 6 * sc, 6 * sc, `rgba(255,80,60,${.25 * urg})`); c.restore(); } }

  const baseDraw = window.Art.drawCharacter;
  window.Art.drawCharacter = function (c, type, x, y, o = {}) {
    if (typeof type === 'string' && type.startsWith('luto:')) return luto(c, type.slice(5), x, y, o);
    const f = DESENHO[type]; if (!f) return baseDraw(c, type, x, y, o);
    c.save(); c.imageSmoothingEnabled = false; c.translate(Math.round(x), Math.round(y)); const sc = (o.scale || 1) * (ESCALA[type] || 1); c.scale((o.facing < 0 ? -1 : 1) * sc, sc);
    if (Number.isFinite(o.opacity)) c.globalAlpha *= o.opacity; try { f(c, o); } finally { c.restore(); }
  };
  const TODOS = { ...NOMES, c3_edilson_jovem: 'Edilson (1989)', c3_socio_jovem: 'O Sócio', c3_patrao: 'O Patrão', c3_lauro: 'Inspetor Lauro', c3_vo_benta: 'Vó Benta', c3_mestre_arraia: 'Mestre Arraia', c3_gabriela: 'Dona Gabriela' };
  for (const [id, s] of Object.entries(CH)) TODOS[id] = s.name;
  try { window.Roteiro?.estender?.({ nomes: TODOS }); } catch (e) {}
  window.IlheusGente = Object.freeze({ nomes: TODOS, coleira, guardaChuva, escala: (t) => ESCALA[t] || 1, maquinas: Object.keys(DESENHO) });
})();
