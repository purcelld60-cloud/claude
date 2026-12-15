/* Da Roça Origens · O ÚLTIMO GOLPE QUE NÃO VEIO (pedido do Davi, 2026-12-13): "no final dos origens quando o cara for
   derrotado ele sai do robô, e quando o Edilson vai dar o último golpe, ele hesita e deixa ele fugir, mal sabendo o que
   iria acontecer".
   - Cutscene 'o_x_poupa', tocada por OrigensFinal.fim antes do 'o_x_fim' (a Luciana com o bebê).
   - O EXO-Dourado cai, o vidro do cockpit racha, o Augusto sai se arrastando, sem armadura. O Edilson ergue a chave em cima
     dele, lembra dos dois moleques na feira de 1985, a chave treme e desce. O Augusto foge pela fumaça e, lá fora, entra
     num carro preto na chuva. O narrador fecha: o Edilson achou que tinha salvado uma vida.
   - Quem jogar o Ilhéus depois entende o preço (o Augusto vira o Patrão e prende o Edilson). Aqui não se diz isso.
   - Fundos pintados em pixel (blocos de 2 e 4 px, kit IlheusPx). A silhueta escura na frente só aparece no fogo. */
(() => {
  'use strict';
  const RT = window.Roteiro, X = window.IlheusPx; if (!RT?.register || !RT?.estender || !X || window.OrigensPoupa) return;
  const W = 960, H = 540;
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const P = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h)); };
  const Q = (t, f) => Math.floor(t * f);
  const tela = (w) => w.setTransform(1, 0, 0, 1, 0, 0);
  const ator = (c, id, x, y, o = {}) => { try { window.Art.drawCharacter(c, id, x, y, { frame: o.frame || 0, facing: o.facing || 1, grounded: true, scale: o.scale || 1, emotion: o.emotion, ...o }); } catch (e) {} };
  const OURO = ['#7a5410', '#b8861e', '#e8c24c', '#fff2a0'];

  // fogo em degraus (labaredas de 4 px), usado no fundo dos planos pintados
  function fogo(w, x0, base, larg, alt, t, sem = 0, dens = 1) {
    const n = Math.round(larg / 16 * dens);
    for (let i = 0; i < n; i++) { const x = x0 + (i / n) * larg + hash(i + sem) * 10, h = alt * (.5 + hash(i + sem + 3) * .5) * (.7 + .3 * Math.abs(Math.sin(t * (5 + hash(i) * 4) + i))); const hh = Math.round(h / 4) * 4;
      P(w, x, base - hh, 12, hh, '#c8341a'); P(w, x + 2, base - hh * .75, 8, hh * .75, '#ff7a2a'); P(w, x + 4, base - hh * .45, 4, hh * .45, '#ffd24a'); if (Q(t, 10 + i) % 3 === 0) P(w, x + 4, base - hh - 8, 4, 4, '#ff9a3a'); }
  }
  function brasas(w, t, n = 40, a = 1) { for (let i = 0; i < n; i++) { const q = (hash(i) + t * (.12 + hash(i + 3) * .14)) % 1; P(w, hash(i + 5) * W + Math.sin(t * 2 + i) * 16, H - q * H, 2, 2, `rgba(255,${130 + hash(i) * 110 | 0},40,${(1 - q) * a})`); } }

  const fundos = {
    // o peito do EXO caído: o vidro do cockpit racha, a tampa sobe em degraus, o vapor sai, a mão do Augusto agarra a borda
    fp_cockpit(w, { t }) {
      tela(w); X.faixas(w, 0, 0, W, H, ['#1a0806', '#2a0e08', '#3a140a', '#4a1a0c', '#3a140a', '#2a0e08'], 6);
      fogo(w, -20, 300, W + 40, 120, t, 7, .9);
      w.save(); w.globalCompositeOperation = 'lighter'; for (let y = 160; y < 320; y += 4) P(w, 0, y, W, 4, `rgba(255,110,30,${.05 * (y - 160) / 160})`); w.restore();
      // a carcaça dourada deitada (placas com rebite, risco, queimado)
      const cx = 480, cy = 360;
      P(w, cx - 330, cy - 70, 660, 230, OURO[0]); P(w, cx - 320, cy - 80, 640, 220, OURO[1]); P(w, cx - 320, cy - 80, 640, 6, OURO[2]); P(w, cx - 320, cy + 134, 640, 6, '#5a3a0a');
      for (let i = 0; i < 6; i++) { const x = cx - 300 + i * 110; P(w, x, cy - 70, 4, 200, OURO[0]); for (let k = 0; k < 4; k++) { P(w, x + 10, cy - 60 + k * 52, 6, 6, OURO[0]); P(w, x + 10, cy - 60 + k * 52, 4, 4, OURO[3]); } }
      for (let i = 0; i < 40; i++) P(w, cx - 320 + hash(i + 40) * 640, cy - 80 + hash(i + 41) * 220, 6 + hash(i) * 20, 2, hash(i + 2) > .5 ? '#3a2408' : OURO[2]);
      for (let i = 0; i < 6; i++) X.fumaca(w, cx - 200 + i * 80, cy - 90 - ((t * 30 + i * 40) % 120), 18 + i % 3 * 8, '30,24,22', .5, 4);
      // o reator do peito apagando (pisca cada vez mais fraco)
      const r = clamp(1 - t / 5, 0, 1), on = Math.sin(t * (8 + t * 4)) > 0; X.elipse(w, cx + 200, cy + 30, 34, 34, '#2a1a04', 4); X.elipse(w, cx + 200, cy + 30, 26, 26, on && r > .05 ? '#ffd24a' : '#5a3a0a', 4); if (on) X.brilho(w, cx + 200, cy + 30, 70, '255,210,80', .4 * r, 4, 4);
      // o cockpit: moldura, vidro azul rachando
      const ck = { x: cx - 150, y: cy - 60, w: 240, h: 150 }; P(w, ck.x - 12, ck.y - 12, ck.w + 24, ck.h + 24, '#3a2408'); P(w, ck.x - 8, ck.y - 8, ck.w + 16, ck.h + 16, OURO[1]);
      const abre = ease((t - 2.4) / 1.6), passo = Math.floor(abre * 6) / 6; // a tampa sobe em 6 degraus
      P(w, ck.x, ck.y, ck.w, ck.h, '#0e161c');
      // o Augusto lá dentro: cara suja de fuligem, terno rasgado, corrente de ouro
      const ay = ck.y + 120 - ease((t - 3.4) / 1.4) * 40;
      P(w, ck.x + 60, ay - 4, 120, 80, '#e8e2d0'); P(w, ck.x + 108, ay - 4, 24, 80, '#2a2a30'); for (let i = 0; i < 8; i++) P(w, ck.x + 76 + i * 12, ay + 6 + Math.abs(i - 3.5) * 3, 8, 4, OURO[2]);
      P(w, ck.x + 88, ay - 66, 64, 62, '#e0ae88'); P(w, ck.x + 88, ay - 66, 64, 6, '#c8946e'); P(w, ck.x + 84, ay - 76, 72, 18, '#3a2414'); P(w, ck.x + 140, ay - 70, 12, 22, '#3a2414');
      for (let i = 0; i < 14; i++) P(w, ck.x + 90 + hash(i + 70) * 58, ay - 60 + hash(i + 71) * 54, 4, 4, 'rgba(30,20,16,.55)');
      P(w, ck.x + 100, ay - 44, 10, 6, '#1a1a1a'); P(w, ck.x + 128, ay - 44, 10, 6, '#1a1a1a'); P(w, ck.x + 98, ay - 52, 14, 4, '#3a2414'); P(w, ck.x + 126, ay - 52, 14, 4, '#3a2414'); P(w, ck.x + 106, ay - 22, 28, 4, '#7a2a1a'); P(w, ck.x + 116, ay - 30, 6, 4, '#b0805e');
      P(w, ck.x + 132, ay - 34, 4, 10, '#a01a10');
      // a tampa de vidro rachado subindo
      const ty = ck.y - passo * 150; w.save(); w.beginPath(); w.rect(ck.x, ty, ck.w, ck.h); w.clip();
      P(w, ck.x, ty, ck.w, ck.h, 'rgba(120,190,230,.35)'); for (let i = 0; i < 6; i++) P(w, ck.x + 20 + i * 36, ty + 10, 8, ck.h - 20, 'rgba(255,255,255,.12)');
      const rach = clamp((t - .6) / 1.6, 0, 1); for (let k = 0; k < 6; k++) { let x = ck.x + ck.w * .55, y = ty + ck.h * .4; const a = k * 1.05 + .3; for (let s = 0; s < Math.floor(rach * 14); s++) { x += Math.cos(a + (hash(k * 9 + s) - .5)) * 8; y += Math.sin(a + (hash(k * 9 + s) - .5)) * 8; P(w, x, y, 4, 4, 'rgba(240,250,255,.85)'); } }
      w.restore(); P(w, ck.x - 8, ty - 10, ck.w + 16, 10, OURO[2]); P(w, ck.x - 8, ty - 10, ck.w + 16, 2, OURO[3]);
      if (abre > 0 && abre < 1) for (let i = 0; i < 10; i++) { const q = (t * 1.5 + hash(i)) % 1; X.fumaca(w, ck.x + hash(i + 3) * ck.w, ty - q * 80, 10 + q * 24, '230,230,236', (1 - q) * .5, 4); }
      // a mão agarrando a borda
      if (t > 3.8) { const hx = ck.x + ck.w - 30, hy = ck.y - 10; P(w, hx, hy, 34, 16, '#e0ae88'); for (let i = 0; i < 4; i++) P(w, hx + 2 + i * 8, hy - 8, 6, 10, '#d09e78'); P(w, hx + 34, hy + 4, 30, 18, '#e8e2d0'); P(w, hx + 4, hy + 6, 8, 4, 'rgba(30,20,16,.5)'); }
      brasas(w, t, 50);
      X.vinheta(w, W, H, .6);
    },
    // o último golpe: de baixo, o Edilson enorme contra o fogo, a chave lá em cima, tremendo. p.desce = a chave abaixa.
    fp_chave(w, { t, p }) {
      tela(w); X.faixas(w, 0, 0, W, H, ['#1e0604', '#2e0a06', '#46120a', '#5e1a0c', '#7a2610', '#9a3414', '#7a2610'], 6);
      // o teto da oficina caindo em brasa (vigas em perspectiva)
      for (let i = 0; i < 7; i++) { const x = 60 + i * 140; X.linha(w, x, 0, 480 + (x - 480) * .35, 220, '#1a0a06', 8); }
      for (let i = 0; i < 9; i++) { const x = (i * 117 + 40) % W, y = 40 + (i % 3) * 30; P(w, x, y, 50, 8, '#2a100a'); if (Math.sin(t * 6 + i) > .2) P(w, x + 10, y + 2, 20, 4, '#ff7a2a'); }
      fogo(w, -20, 470, W + 40, 220, t, 31, 1.1);
      w.save(); w.globalCompositeOperation = 'lighter'; X.brilho(w, 480, 320, 380, '255,120,40', .22, 8, 6); w.restore();
      // o Edilson de baixo pra cima (o mesmo corpo do jogo, grande), a chave erguida com as duas mãos
      const desce = p.desce ? ease((t - (p.t0 ?? 1.2)) / 1.4) : 0, treme = p.desce ? (1 - desce) * 3 : 2 + Math.min(4, t * .8);
      const ox = Math.round(Math.sin(t * 31) * treme), cx = 480 + ox, base = 520;
      // com a chave lá em cima os braços ficam atrás da cabeça; quando ela desce, a chave passa pra frente do corpo
      const gx = cx + 20 + desce * 130, gy = base - 330 + desce * 170, ang = -.5 + desce * 3.4, L = 170;
      const chave = () => {
      // os dois braços subindo até a chave (punhos juntos no cabo); a chave desce pro lado do corpo quando ele desiste
      for (const [sx, sy] of [[cx - 70, base - 150], [cx + 70, base - 150]]) { X.linha(w, sx, sy, gx, gy + 14, '#1a3a64', 20); X.linha(w, sx, sy, gx, gy + 14, '#2f5a94', 14); X.linha(w, (sx + gx) / 2, (sy + gy) / 2 + 7, gx, gy + 14, '#c68a5e', 12); }
      w.save(); w.translate(gx, gy); w.rotate(Math.round(ang / (Math.PI / 16)) * (Math.PI / 16));
      P(w, -7, -L, 14, L + 20, '#5a6068'); P(w, -7, -L, 4, L + 20, '#9aa4ae'); P(w, 5, -L, 2, L + 20, '#34383e'); for (let k = 30; k < L - 30; k += 18) P(w, -7, -k, 14, 2, '#44484e');
      P(w, -28, -L - 36, 56, 36, '#6a727c'); P(w, -28, -L - 36, 56, 6, '#a8b2bc'); P(w, -28, -L - 4, 56, 4, '#3a3e44'); P(w, -10, -L - 56, 20, 30, '#6a727c'); P(w, -10, -L - 56, 4, 30, '#a8b2bc'); P(w, 8, -L - 30, 6, 14, '#2a2e34');
      w.restore();
      P(w, gx - 18, gy - 4, 36, 26, '#9a6644'); P(w, gx - 18, gy - 4, 36, 6, '#c68a5e'); for (let k = 0; k < 4; k++) P(w, gx - 16 + k * 9, gy + 4, 2, 14, '#7a4a30'); // os punhos fechados no cabo
      };
      if (desce < .5) { chave(); ator(w, 'o_edilson', cx, base, { scale: 4.6, facing: -1, emotion: p.desce ? 'sad' : 'taunted', frame: 0 }); } else { ator(w, 'o_edilson', cx, base, { scale: 4.6, facing: -1, emotion: p.desce ? 'sad' : 'taunted', frame: 0 }); chave(); }
      if (!p.desce) { const g = .3 + Math.sin(t * 9) * .15; X.brilho(w, gx + Math.sin(-ang) * -L * .9, gy - Math.cos(ang) * L * .9, 40, '255,220,140', g, 4, 3); }
      // em primeiro plano, o Augusto de costas, caído (silhueta escura: só no fogo)
      P(w, 260, 470, 440, 70, '#0e0604'); X.elipse(w, 480, 470, 90, 70, '#0e0604', 4); P(w, 430, 400, 100, 40, '#120806'); X.elipse(w, 480, 410, 46, 40, '#140806', 4);
      for (let i = 0; i < 10; i++) P(w, 440 + hash(i) * 80, 380 + hash(i + 1) * 30, 4, 4, '#1e0e08');
      P(w, 410, 486, 140, 6, 'rgba(255,140,60,.35)'); // a luz do fogo na beirada do ombro
      brasas(w, t, 60);
      X.vinheta(w, W, H, .55);
    },
    // a memória: o salão da feira de ciências da Universidade do Cacau, 1985 (faixa, bancadas, troféu, o robozinho do Augusto)
    fp_feira(w, { t }) {
      tela(w); X.faixas(w, 0, 0, W, 440, ['#d8c8a4', '#d2c09a', '#ccb890', '#c4ae86'], 8);
      for (let x = 0; x < W; x += 120) { P(w, x, 0, 8, 440, '#b8a07a'); P(w, x + 8, 0, 2, 440, '#e8dcc0'); }
      for (let i = 0; i < 4; i++) { const jx = 60 + i * 240; P(w, jx, 60, 140, 150, '#8a6a44'); X.faixas(w, jx + 8, 68, 124, 134, ['#bcdcf0', '#a8d0ec', '#94c4e6'], 6); P(w, jx + 68, 68, 4, 134, '#8a6a44'); P(w, jx + 8, 132, 124, 4, '#8a6a44'); }
      w.save(); w.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) for (let y = 210; y < 440; y += 4) { const k = (y - 210) / 230, jx = 60 + i * 240; P(w, jx + 20 + k * 60, y, 120, 4, `rgba(255,240,200,${.06 * (1 - k)})`); } w.restore();
      // a faixa pendurada
      P(w, 220, 20, 520, 40, '#2a5a9a'); P(w, 220, 20, 520, 4, '#4a7aba'); P(w, 220, 56, 520, 4, '#1a3a6a'); for (let i = 0; i < 26; i++) P(w, 226 + i * 20, 60, 10, 6, i % 2 ? '#e8c24c' : '#c42a1a');
      const tx = window.CampanhaCamadas?.kit?.pxText; if (tx) tx(w, 'FEIRA DE CIENCIAS 1985', 480, 30, '#fff2c0', { s: 2 });
      // bancadas com projetos e as plaquinhas
      for (const [x, cor] of [[90, '#5a8a4a'], [700, '#8a4a5a']]) { P(w, x, 360, 180, 12, '#7a5430'); P(w, x, 360, 180, 2, '#9a6a40'); P(w, x + 10, 372, 8, 68, '#5a3a20'); P(w, x + 162, 372, 8, 68, '#5a3a20'); P(w, x + 30, 320, 60, 40, cor); P(w, x + 30, 320, 60, 4, '#fff'); P(w, x + 110, 330, 40, 30, '#3a3a44'); if (Math.sin(t * 5 + x) > 0) P(w, x + 120, 336, 6, 6, '#3aff6a'); }
      // o troféu de 2o lugar na mesa do meio, com a fita
      P(w, 400, 380, 160, 12, '#7a5430'); P(w, 470, 344, 20, 36, '#a8a8b8'); P(w, 456, 320, 48, 30, '#c8c8d8'); P(w, 460, 324, 10, 22, '#f4f4ff'); P(w, 464, 380, 32, 4, '#4a4a54'); P(w, 486, 350, 6, 22, '#c42a1a');
      // chão encerado com reflexo e o público (cabeças) ao fundo
      for (let y = 440; y < H; y += 10) { P(w, 0, y, W, 10, y % 20 ? '#9a7a54' : '#a8885e'); P(w, 0, y, W, 2, '#b8986e'); }
      for (let i = 0; i < 30; i++) { const x = 20 + i * 32 + Math.sin(i) * 6, y = 236 + (i % 3) * 6 + Math.round(Math.sin(t * 2 + i) * 1); P(w, x, y, 20, 20, ['#3a2414', '#1a1410', '#6a4a2a', '#c8a070'][i % 4]); P(w, x - 4, y + 18, 28, 24, ['#c8482a', '#3a6ab8', '#e8dcc0', '#5a8a4a'][i % 4]); }
      for (let i = 0; i < 16; i++) { const on = Math.sin(t * 3 + i * 2.3) > .7; if (on) P(w, hash(i) * W, 80 + hash(i + 1) * 200, 4, 4, '#fff8c0'); } // flash das câmeras
    },
    // lá fora, na chuva: a oficina queimando ao longe, o Augusto correndo pro carro preto, faróis, porta, sumiu
    fp_fuga(w, { t }) {
      tela(w); X.faixas(w, 0, 0, W, 300, ['#0c0e16', '#10121c', '#141824', '#1a1e2c', '#2a1e24', '#3a2224', '#4a2620'], 4);
      for (let i = 0; i < 10; i++) { const x = ((i * 130 + t * 6) % 1200) - 160; X.nuvem(w, x, 20 + (i % 4) * 26, 220, '#1a1c26', '#12141c', '#262834', 4, i); }
      // a oficina pegando fogo lá no fundo, com a placa
      const ox = 180; P(w, ox, 180, 220, 120, '#120c0c'); for (let k = 0; k < 12; k++) P(w, ox - 10 + k * 20, 172 - Math.min(k, 11 - k) * 6, 20, 8, '#160e0e');
      fogo(w, ox, 200, 220, 90, t, 51, 1.2); P(w, ox + 60, 230, 100, 20, '#2a1a10'); P(w, ox + 64, 234, 92, 12, '#ffcf6a'); P(w, ox + 70, 238, 80, 4, '#2a1a10');
      for (let i = 0; i < 8; i++) { const q = (t * .2 + i / 8) % 1; X.fumaca(w, ox + 110 + Math.sin(q * 5 + i) * 30, 170 - q * 170, 20 + q * 50, '30,26,28', (1 - q) * .7, 4); }
      w.save(); w.globalCompositeOperation = 'lighter'; X.brilho(w, ox + 110, 220, 200, '255,110,40', .2, 8, 5); w.restore();
      // a rua de paralelepípedo molhada com o reflexo do fogo
      X.faixas(w, 0, 300, W, 240, ['#1a1818', '#181616', '#161414', '#141212', '#121010'], 4);
      for (let y = 304; y < H; y += 12) for (let x = (y % 24) ? 0 : 12; x < W; x += 24) P(w, x, y, 20, 8, y % 36 ? '#1e1c1c' : '#222020');
      w.save(); w.globalCompositeOperation = 'lighter'; for (let y = 304; y < H; y += 4) P(w, ox + 60 + Math.sin(y * .3 + t * 4) * 10, y, 100, 2, `rgba(255,120,40,${.12 * (1 - (y - 304) / 236)})`); w.restore();
      // o carro preto parado com os faróis acesos (a Firma veio buscar)
      const cx = 760 - (t > 4.8 ? Math.round(ease((t - 4.8) / 2.6) * 1000) : 0); P(w, cx - 110, 360, 230, 50, '#0c0c10'); P(w, cx - 70, 324, 140, 40, '#0c0c10'); P(w, cx - 60, 330, 56, 28, '#1a2028'); P(w, cx + 4, 330, 56, 28, '#1a2028'); P(w, cx - 110, 360, 230, 4, '#2a2a34');
      X.elipse(w, cx - 70, 412, 22, 22, '#060608', 4); X.elipse(w, cx + 70, 412, 22, 22, '#060608', 4); X.elipse(w, cx - 70, 412, 8, 8, '#3a3a44', 2); X.elipse(w, cx + 70, 412, 8, 8, '#3a3a44', 2);
      P(w, cx - 116, 370, 10, 10, '#fff2c0'); w.save(); w.globalCompositeOperation = 'lighter'; for (let k = 0; k < 20; k++) P(w, cx - 120 - k * 18, 368 - k * 2, 18, 14 + k * 4, `rgba(255,240,190,${.08 - k * .003})`); w.restore();
      P(w, cx + 112, 372, 8, 8, '#a01a10');
      // o Augusto correndo (silhueta de terno branco sujo) e entrando: some na porta em t = 4
      const k = clamp(t / 4, 0, 1), ax = 420 + k * 280, ab = Math.sin(t * 14) * 4;
      if (t < 4.2) { ator(w, 'o_augusto', ax, 410 + Math.abs(ab) * .5, { scale: 1.6, facing: 1, frame: Q(t, 8) % 4, emotion: 'shock' }); }
      const porta = t > 3.8 && t < 4.6 && cx > 700; P(w, cx - 4, 330, porta ? 30 : 4, 70, porta ? '#2a2a34' : '#0c0c10');
      // a chuva por cima de tudo
      for (let i = 0; i < 220; i++) { const y = (hash(i + 3) * H + t * (640 + hash(i) * 260)) % (H + 40) - 20, x = (hash(i + 7) * 1000 + y * .25) % 1000 - 20; P(w, x, y, 2, 10, 'rgba(200,210,230,.4)'); }
      X.vinheta(w, W, H, .6);
    }
  };
  try { RT.estender({ fundos, nomes: { narrador: '' } }); } catch (e) { console.warn('[origens] poupa', e.message); return; }

  const f = (quem, texto, emocao, aparece) => ({ quem, texto, ...(emocao ? { emocao } : {}) }), tela0 = { de: { x: 480, y: 270, zoom: 1 }, tempo: 1 }, X0 = 1500;
  const cenas = [
    // 1. o EXO desaba no meio do fogo
    { titulo: '', cenario: 99, hora: 23.6, trilha: 'tensao', camera: { de: { x: X0, y: 380, zoom: 1.2 }, para: { x: X0 + 40, y: 400, zoom: 1.5 }, tempo: 6 }, duracao: 5,
      atores: [{ quem: 'o_b_exo', x: X0 + 120, olhando: -1, anim: 'caido+fumegando', escala: 1.4 }, { quem: 'o_edilson', x: X0 - 120, olhando: 1 }, { quem: 'o_paulinha', x: X0 - 220, olhando: 1 }],
      efeitos: [{ tipo: 'tremer', forca: 10, t: 0, dur: .8 }, { tipo: 'flash', t: 0 }, { tipo: 'barras' }, { tipo: 'vinheta', forca: .5 }], sons: [{ som: 'impacto', t: 0 }, { som: 'sobrecarga', t: 1.2 }],
      falas: [f('o_b_exo', 'O motor... era pra ser... MEU...'), f('o_paulinha', 'Caiu! O almofadinha de lata CAIU!', 'shock')] },
    // 2. o cockpit racha e abre: o Augusto sai se arrastando
    { titulo: '', fundo: 'fp_cockpit', cenario: 0, camera: { de: { x: 480, y: 270, zoom: 1 }, para: { x: 480, y: 280, zoom: 1.12 }, tempo: 7 }, trilha: 'tensao', duracao: 6.5, atores: [],
      efeitos: [{ tipo: 'barras' }], sons: [{ som: 'impacto', t: .6 }, { som: 'whoosh', t: 2.4 }, { som: 'misterio', t: 4 }],
      falas: [f('o_augusto', 'Cof... cof... Tá bom. Tá bom! Acabou, sócio.', 'shock', 3.5)] },
    // 3. no chão, sem armadura
    { titulo: '', cenario: 99, hora: 23.6, trilha: 'tensao', camera: { de: { x: X0, y: 400, zoom: 1.5 }, para: { x: X0 + 10, y: 410, zoom: 1.8 }, tempo: 10 }, duracao: 6,
      atores: [{ quem: 'o_b_exo', x: X0 + 160, olhando: -1, anim: 'caido+fumegando', escala: 1.4 }, { quem: 'o_augusto', x: X0 + 60, olhando: -1, anim: 'tremendo' }, { quem: 'o_edilson', x: X0 - 110, ate: X0 - 10, tempo: [0, 2.4], olhando: 1 }, { quem: 'o_paulinha', x: X0 - 240, olhando: 1 }],
      efeitos: [{ tipo: 'barras' }, { tipo: 'vinheta', forca: .55 }], sons: [{ som: 'passos', t: .2 }],
      falas: [f('o_augusto', 'Olha pra mim, Edilson. Sem armadura. Sem robô. Sem nada. Só eu.', 'sad'),
        f('o_augusto', 'Vai. Faz. Tu ganhou. Termina o serviço.', 'taunted'),
        f('o_paulinha', 'ACABA COM ISSO, CABELUDO! Se esse homem sair daqui vivo, ele VOLTA!', 'taunted')] },
    // 4. a chave sobe
    { titulo: '', fundo: { nome: 'fp_chave' }, cenario: 0, camera: { de: { x: 480, y: 290, zoom: 1.05 }, para: { x: 480, y: 250, zoom: 1.22 }, tempo: 6 }, trilha: null, duracao: 5.5, atores: [],
      efeitos: [{ tipo: 'barras' }, { tipo: 'zoom_soco', t: .2, forca: .12 }], sons: [{ som: 'coracao', t: .4 }, { som: 'coracao', t: 1.8 }, { som: 'coracao', t: 3 }],
      falas: [f('o_edilson', '...', 'taunted')] },
    // 5. a memória: os dois moleques na feira de 1985
    { titulo: 'FEIRA DE CIENCIAS · 1985', fundo: 'fp_feira', cenario: 0, trilha: 'saudade', camera: { de: { x: 480, y: 270, zoom: 1 }, para: { x: 480, y: 300, zoom: 1.12 }, tempo: 7 }, duracao: 6,
      atores: [{ quem: 'o_edilson_facul', x: 420, y: 470, olhando: 1, escala: 1.7 }, { quem: 'o_augusto_jovem', x: 540, y: 470, olhando: -1, escala: 1.7 }],
      efeitos: ['memoria', { tipo: 'entrada', t: 0, dur: .5 }], sons: [{ som: 'sino', t: .3 }],
      falas: [f('o_augusto_jovem', 'Segundo lugar, cabeludo. Mas da próxima vez a gente ganha JUNTO. Tu inventa, eu vendo.', 'happy'),
        f('o_edilson_facul', 'Sócio?', 'happy'), f('o_augusto_jovem', 'Sócio. Pra sempre.', 'happy')] },
    // 6. a chave treme... e desce
    { titulo: '', fundo: { nome: 'fp_chave', desce: true, t0: 1 }, cenario: 0, camera: { de: { x: 480, y: 250, zoom: 1.22 }, para: { x: 480, y: 280, zoom: 1.05 }, tempo: 6 }, trilha: 'saudade', duracao: 6, atores: [],
      efeitos: [{ tipo: 'barras' }], sons: [{ som: 'coracao', t: .2 }, { som: 'impacto', t: 2.6 }],
      falas: [f('o_edilson', 'Não. Eu não sou tu, Augusto.', 'sad'),
        f('o_edilson', 'Some daqui. Some da Bahia. E nunca mais chega perto da minha família.', 'taunted')] },
    // 7. o Augusto foge pela fumaça e ainda vira pra trás
    { titulo: '', cenario: 99, hora: 23.6, trilha: 'vilao', camera: { de: { x: X0 - 60, y: 400, zoom: 1.45 }, para: { x: X0 + 220, y: 400, zoom: 1.3 }, tempo: 8 }, duracao: 7.5,
      atores: [{ quem: 'o_b_exo', x: X0 + 160, olhando: -1, anim: 'caido+fumegando', escala: 1.4 }, { quem: 'o_edilson', x: X0 - 10, olhando: 1 }, { quem: 'o_paulinha', x: X0 - 160, ate: X0 - 70, tempo: [3.6, 4.6], olhando: 1 },
        { quem: 'o_augusto', x: X0 + 60, ate: X0 + 520, tempo: [2.8, 6], olhando: 1, anim: 'correndo', some: 6.4 }],
      efeitos: [{ tipo: 'barras' }, { tipo: 'vinheta', forca: .5 }], sons: [{ som: 'passos', t: 2.8 }, { som: 'trovao', t: 6 }],
      falas: [f('o_augusto', 'Tu sempre foi bom demais, Edilson.', 'smug'), f('o_augusto', 'Esse vai ser o teu fim. Pode guardar o que eu tô dizendo.', 'smug'),
        f('o_paulinha', 'Tu DEIXOU ele ir?! Tu tá doido, cabeludo?!', 'shock'),
        f('o_edilson', 'Se eu desço essa chave, eu viro ele, Paulinha. Bora. O teto vai cair.', 'sad')] },
    // 8. lá fora, na chuva: o carro preto
    { titulo: '', fundo: 'fp_fuga', cenario: 0, camera: { de: { x: 470, y: 270, zoom: 1.08 }, para: { x: 500, y: 270, zoom: 1 }, tempo: 9 }, trilha: 'vilao', duracao: 8.5, atores: [],
      efeitos: [{ tipo: 'barras' }, { tipo: 'saida', t: 7.6, dur: .9 }], sons: [{ som: 'chuva', t: 0 }, { som: 'trovao', t: 1.2 }, { som: 'buzina', t: 5.4 }],
      falas: [f('narrador', 'O Edilson achou que tinha salvado uma vida naquela noite.'), f('narrador', 'Mal sabia ele o que tinha acabado de soltar no mundo.')] }
  ];
  try { RT.register({ id: 'o_x_poupa', titulo: 'O último golpe', balao: true, trilha: 'tensao', cenas }, 'origens/o_x_poupa'); } catch (e) { console.warn('[origens] poupa', e.message); }
  window.OrigensPoupa = Object.freeze({ id: 'o_x_poupa' });
})();
