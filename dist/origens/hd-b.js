/* Da Roça Origens · cenários refeitos no padrão do açude da C1 (parte B):
   94 hospital · 95 porto · 96 fábrica Dourado · 97 fazenda Boa Esperança · 98 laboratório Consciência · 99 oficina em chamas (extras).
   Mesmas regras da parte A: arte 482x270 (2x), chão em 220, luz de cima à esquerda, cada objeto com luz,
   sombra, contorno e textura; camadas com parallax guardadas em cache; vida animada por cima. */
(() => {
  'use strict';
  const X = window.OrigensHDKit, A = window.OrigensHDa; if (!X || !A || window.OrigensHDb) return;
  const { LW, LH, W, R, B, hash, mk, mix, sh, cl, pick, disco, oval, linha, fio, ruido, degrade, brilho, fumaca, camada, larg, por, noite, visivel, cada, capim, arvore, passaros, vagalumes, borboletas, poeiraAr, chao, frenteCapim, PLAT, HK } = X;
  const { relevo, arvoreSpr, reboco, azulejo, janela, figurante, ventilador, lampadaTeto, cartaz, tijolo, torre, txt } = A;
  const HD = window.OrigensHD;
  const TAU = Math.PI * 2;

  /* =====================================================================================
     94 · HOSPITAL SÃO JOSÉ (2h30). A enfermaria de madrugada: parede verde-hospital meia-altura com
     azulejo, janelas com a noite e a chuva lá fora, leitos de ferro com lençol e cobertor xadrez, suporte
     de soro com a bolsa pingando, biombo de pano, monitores com a linha do coração, respiradores a gás
     do Edilson (cilindro dourado), carrinho de remédios, crucifixo, relógio, luz fria piscando.
     ===================================================================================== */
  function fora94(c) { const w = larg(.2); R(c, 0, 0, w, LH, '#101828'); for (let i = 0; i < w / 6; i++) { const x = hash(i * 1.9) * w, y = 60 + hash(i * 2.3) * 80; R(c, x, y, 2, 2, '#1a2234'); if (hash(i) > .6) R(c, x, y, 1, 1, pick(['#ffd880', '#f8c060'], i)); }
    for (let x = 0; x < w; x += 50 + Math.floor(hash(x) * 40)) { const h = 30 + hash(x * 2) * 60; R(c, x, 150 - h, 34, h + 70, '#182030'); R(c, x, 150 - h, 2, h + 70, '#222c40'); for (let jy = 154 - h; jy < 210; jy += 8) for (let jx = 4; jx < 30; jx += 7) if (hash(x + jx + jy * 3) > .7) R(c, x + jx, jy, 3, 4, '#e8c070'); } }
  function sala94(c, w) {
    R(c, 0, 0, w, 212, '#bcc6b4'); ruido(c, 0, 0, w, 212, ['#b4beac', '#c6d0be', '#aab4a2'], .16, 94); for (let y = 16; y < 120; y += 2) R(c, 0, y, w, 1, `rgba(60,70,50,${((y - 16) * .0011).toFixed(3)})`); R(c, 0, 120, w, 92, '#7aa890'); azulejo(c, 0, 132, w, 80, '#a8d0c0', '#98c4b2', 8); R(c, 0, 120, w, 12, '#6a9a82'); R(c, 0, 120, w, 1, '#a8c8b8'); R(c, 0, 131, w, 1, '#4a7a62');
    for (let i = 0; i < w / 40; i++) { const x = hash(i * 3) * w; for (let j = 0; j < 30; j += 2) R(c, x + Math.sin(j) * 1, 90 + j, 2 + hash(i) * 4, 2, `rgba(80,90,60,${(.03 + j * .003).toFixed(3)})`); } // infiltração
    R(c, 0, 0, w, 16, '#c8d0c0'); for (let x = 0; x < w; x += 40) { R(c, x, 0, 40, 16, (x / 40) % 2 ? '#c8d0c0' : '#c0c8b8'); R(c, x, 15, 40, 1, '#a8b0a0'); }
    for (let x = 60; x < w; x += 300) { janela(c, x, 34, 64, 70, '#e8ece6', { folhas: 2 }); for (let k = 0; k < 64; k += 5) R(c, x + k, 34, 4, 12, '#c8c8b0'); R(c, x, 46, 64, 1, '#a8a890'); } // cortina recolhida
    for (let x = 200; x < w; x += 600) { R(c, x, 40, 2, 16, '#5a3a22'); R(c, x - 5, 45, 12, 2, '#5a3a22'); R(c, x - 1, 46, 4, 4, '#e8c8a0'); } // crucifixo
    for (let x = 520; x < w; x += 900) { disco(c, x, 30, 9, '#2a2a30'); disco(c, x, 30, 8, '#f2f2ea'); R(c, x, 24, 1, 6, '#1a1a1a'); R(c, x - 4, 30, 4, 1, '#1a1a1a'); }
    for (let x = 400; x < w; x += 900) { R(c, x, 56, 40, 50, '#f2f2ea'); R(c, x, 56, 40, 2, '#ffffff'); R(c, x + 2, 60, 36, 8, '#c84a3a'); txt(c, 'SILÊNCIO', x + 20, 62, '#ffffff', { s: 1 }); for (let k = 0; k < 4; k++) R(c, x + 4, 74 + k * 7, 26 + hash(k + x) * 6, 2, '#5a5a6a'); }
    // leitos de ferro
    for (let x = 30; x < w; x += 150) { const y = 212;
      for (const lx of [x, x + 70]) { R(c, lx, y - 44, 3, 44, '#e8ece6'); R(c, lx, y - 44, 1, 44, '#ffffff'); R(c, lx + 2, y - 44, 1, 44, '#9aa0a0'); disco(c, lx + 1, y - 45, 2, '#c8ccc8'); } for (let k = 0; k < 4; k++) R(c, x + 3, y - 40 + k * 8, 18, 1, '#c8ccc8');
      R(c, x + 3, y - 22, 70, 6, '#c8ccc8'); R(c, x + 3, y - 28, 70, 6, '#f2f2ee'); R(c, x + 3, y - 28, 70, 1, '#ffffff'); R(c, x + 6, y - 33, 16, 6, '#ffffff'); R(c, x + 6, y - 33, 16, 1, '#ffffff'); R(c, x + 21, y - 33, 1, 6, '#c8ccc8');
      for (let k = 24; k < 72; k += 4) for (let j = 0; j < 6; j += 3) R(c, x + k, y - 28 + j, 4, 3, ((k + j) / 3) % 2 ? '#c84a3a' : '#e8e2d2'); R(c, x + 24, y - 22, 48, 2, '#8a2a2a');
      if (hash(x) > .45) { R(c, x + 10, y - 36, 7, 5, pick(['#c68a5e', '#8a5a3c', '#e0b090'], x)); R(c, x + 10, y - 37, 7, 2, '#2a1e16'); oval(c, x + 44, y - 30, 22, 4, '#a8a090'); oval(c, x + 44, y - 31, 20, 3, '#e8e2d2'); }
      R(c, x + 6, y - 2, 4, 2, '#2a2a2a'); R(c, x + 66, y - 2, 4, 2, '#2a2a2a');
      // suporte de soro e bolsa
      R(c, x + 84, y - 96, 1, 96, '#a8acb0'); R(c, x + 80, y - 96, 9, 1, '#a8acb0'); R(c, x + 80, y - 2, 9, 2, '#6a6a70'); R(c, x + 79, y - 94, 4, 10, 'rgba(220,240,255,.7)'); R(c, x + 79, y - 94, 1, 10, '#ffffff'); R(c, x + 80, y - 88, 2, 5, '#e8e8a0'); fio(c, x + 81, y - 84, x + 18, y - 30, 18, '#c8dce8');
      // mesinha com copo e remédio
      R(c, x + 96, y - 24, 22, 3, '#b8a888'); R(c, x + 96, y - 24, 22, 1, '#d8c8a8'); R(c, x + 98, y - 21, 2, 21, '#8a7a5a'); R(c, x + 114, y - 21, 2, 21, '#8a7a5a'); R(c, x + 100, y - 30, 4, 6, 'rgba(200,230,255,.6)'); R(c, x + 108, y - 29, 5, 5, '#e8e2d2'); R(c, x + 108, y - 29, 5, 2, '#c84a3a');
    }
    // biombos de pano e o respirador a gás do Edilson
    for (let x = 180; x < w; x += 600) { for (let k = 0; k < 3; k++) { const bx = x + k * 18; R(c, bx, 150, 1, 62, '#a8acb0'); R(c, bx + 1, 152, 16, 50, '#e8e0d0'); for (let j = 0; j < 50; j += 4) R(c, bx + 1 + (j % 8 ? 4 : 10), 152 + j, 1, 4, '#d0c8b8'); R(c, bx + 1, 152, 16, 1, '#ffffff'); } }
    for (let x = 400; x < w; x += 600) { R(c, x, 168, 16, 44, '#c8a030'); R(c, x, 168, 4, 44, '#f0d060'); R(c, x + 13, 168, 3, 44, '#8a6a10'); R(c, x + 3, 162, 10, 6, '#8a8a92'); R(c, x + 6, 156, 4, 6, '#5a5a62'); txt(c, 'GÁS', x + 8, 186, '#5a3a10', { s: 1 }); R(c, x + 20, 176, 20, 16, '#e8ece6'); R(c, x + 22, 178, 16, 8, '#1a2a1a'); fio(c, x + 10, 158, x + 60, 186, 10, '#8ab8c8'); }
  }
  function d94(c, s, t, camL) {
    por(c, camada('94fora', larg(.2), LH, fora94), camL, .2);
    // chuva lá fora (aparece pelas janelas)
    for (let i = 0; i < 60; i++) { const x = (hash(i) * LW + t * 30) % LW, y = (hash(i * 3) * 120 + t * 260) % 120 + 20; R(c, x, y, 1, 4, 'rgba(160,190,230,.5)'); }
    por(c, camada('94sala', W, LH, (g) => sala94(g, W)), camL, 1);
    // pingo do soro, monitores com batimento, luz fria piscando, enfermeira passando com lanterna
    cada(camL, 150, 30, 40, (sx, i) => { const q = (t * 1.2 + i * .3) % 1; R(c, sx + 80, 128 + q * 8, 1, 1, '#c8e8ff'); });
    cada(camL, 600, 420, 60, (sx) => { for (let k = 0; k < 16; k++) { const ph = (t * 1.4 + k / 16) % 1, pico = Math.abs(ph - .5) < .04 ? -5 : 0; R(c, sx + 2 + k, 182 + pico, 1, 1, '#3aff6a'); } R(c, sx + 2 + ((t * 16) % 16), 179, 1, 6, 'rgba(160,255,190,.6)'); });
    cada(camL, 90, 20, 30, (sx, i) => { const pis = i % 5 === 2 && Math.floor(t * 9) % 5 === 0; lampadaTeto(c, sx + 20, 16, 22, !pis); });
    { const per = 1200, x = ((t * 16 - camL) % per + per) % per - 200; figurante(c, x, 212, t * 3, 21, { roupas: ['#f2f2ee'], vel: 6 }); R(c, x - 4, 186, 8, 3, '#f2f2ee'); R(c, x - 1, 185, 2, 1, '#c84a3a'); }
    por(c, camada('94chao', W, LH, (g) => chao(g, 'piso', 94, { a: '#c8d0c4', b: '#b0b8ac' })), camL, 1);
    cada(camL, 150, 30, 40, (sx) => { for (let j = 0; j < 10; j += 2) R(c, sx + 6 + j, 214 + j, 64 - j * 2, 1, `rgba(220,240,255,${(.12 - j * .01).toFixed(3)})`); });
  }
  const luz94 = (g, s, t, camL) => { cada(camL, 90, 20, 60, (sx, i) => { const pis = i % 5 === 2 && Math.floor(t * 9) % 5 === 0; if (pis) return; brilho(g, sx + 20, 28, 46, '210,240,230', .32); for (let j = 0; j < 180; j += 4) R(g, sx + 20 - j * .22, 28 + j, j * .44, 4, `rgba(200,235,225,${(.05 - j * .00025).toFixed(3)})`); });
    cada(camL, 600, 420, 60, (sx) => brilho(g, sx + 10, 182, 20, '80,255,140', .35)); { const per = 1200, x = ((t * 16 - camL) % per + per) % per - 200; brilho(g, x + 8, 196, 30, '255,246,200', .4); } };
  HD[94] = { draw: d94, lights: luz94, plat: PLAT.hospital, frente: (c, t, camL) => cada(camL, 360, 100, 40, (sx, i) => { if (i % 2) { R(c, sx, 246, 26, 24, '#c8ccd0'); R(c, sx, 246, 26, 2, '#f2f4f6'); R(c, sx + 2, 252, 22, 1, '#8a9098'); R(c, sx + 4, 240, 8, 6, '#e8e2d2'); R(c, sx + 14, 242, 6, 4, '#c84a3a'); } else { R(c, sx, 256, 2, 14, '#a8acb0'); R(c, sx - 6, 268, 14, 2, '#6a6a70'); } }, 1.25), poeira: '#c8d0c4' };

  /* =====================================================================================
     95 · PORTO DE ILHÉUS (5h36). Amanhecer: céu rosa-laranja, sol nascendo no mar, o morro do Pernambuco
     e o farol, o cargueiro CACAU DOURADO atracado com casco rebitado, guindastes de pórtico, contêineres
     empilhados com textura de chapa, sacas de cacau em paletes, empilhadeira, cabeços com cabo, gaivotas.
     ===================================================================================== */
  function mar95(c) { const w = larg(.15);
    relevo(c, w, 70, 96, (x) => 20 + Math.max(0, Math.sin(x * .012)) * 26 + Math.sin(x * .05) * 3, { luz: '#7a6a8a', meio: '#6a5a7a', sombra: '#5a4a6a', crista: '#a88aa0', nevoa: '#e8a8a0' }, { nevoa: 20 });
    for (let x = 60; x < w; x += 500) { R(c, x, 118, 6, 30, '#f2efe6'); for (let j = 0; j < 30; j += 6) R(c, x, 118 + j, 6, 3, '#c84a3a'); R(c, x - 1, 112, 8, 6, '#3a3a40'); R(c, x + 1, 113, 4, 3, '#fff6c0'); }
    degrade(c, 0, 166, w, 54, '#d88a7a', '#3a4a6a', 10); for (let i = 0; i < w * 1.5; i++) { const x = hash(i) * w, y = 168 + hash(i * 3) * 50; R(c, x, y, 3 + hash(i * 5) * 8, 1, y < 190 ? '#ffd0a0' : i % 2 ? '#6a7a9a' : '#2a3a5a'); } }
  function navio95(c, w) { // o cargueiro grande atrás do cais (camada .6)
    const x0 = 120, base = 206; for (let i = 0; i < 520; i++) { const proa = i > 470 ? (i - 470) * 1.1 : 0, top = 140 + proa * .3; for (let y = Math.round(top); y < base - (i < 20 ? (20 - i) : 0) - proa * .5; y++) { let cor = y < 152 ? '#2a3a5a' : y < 190 ? '#1a2a44' : '#8a2a22'; if (y === Math.round(top)) cor = '#4a5a7a'; if ((i % 26 === 0) && y > 152) cor = sh(cor, .8); if ((i % 13 === 0) && (y % 6 === 0)) cor = sh(cor, 1.2); R(c, x0 + i, y, 1, 1, cor); } }
    for (let i = 0; i < 520; i += 4) R(c, x0 + i, 189, 2, 1, '#e8e2d2'); txt(c, 'CACAU DOURADO', x0 + 420, 160, '#e8c040', { s: 1 }); txt(c, 'ILHÉUS', x0 + 40, 192, '#f2efe6', { s: 1 }); R(c, x0 + 460, 150, 2, 40, '#4a4a52'); for (let k = 0; k < 6; k++) R(c, x0 + 461, 152 + k * 6, 6, 1, '#4a4a52');
    // castelo de popa com janelinhas e chaminé
    R(c, x0 + 20, 96, 80, 44, '#e8e2d2'); R(c, x0 + 20, 96, 80, 2, '#ffffff'); R(c, x0 + 96, 96, 4, 44, '#a8a090'); for (let j = 0; j < 4; j++) for (let k = 0; k < 9; k++) R(c, x0 + 26 + k * 8, 102 + j * 9, 5, 4, j === 0 ? '#3a4a6a' : '#5a6a8a'); R(c, x0 + 30, 88, 60, 8, '#d8d2c2'); R(c, x0 + 50, 60, 16, 28, '#c84a3a'); R(c, x0 + 50, 60, 16, 6, '#1a1a1a'); R(c, x0 + 50, 70, 16, 3, '#e8c040'); R(c, x0 + 50, 60, 3, 28, '#e86a5a');
    // contêineres em cima do convés e guindaste do navio
    for (let k = 0; k < 9; k++) for (let j = 0; j < 2; j++) { const cx = x0 + 130 + k * 34, cy = 120 + j * 10, cor = pick(['#c4502a', '#2a6ab8', '#3a8a4a', '#d8a020', '#8a3a8a', '#e8e2d2'], k * 3 + j); R(c, cx, cy, 32, 10, cor); R(c, cx, cy, 32, 1, sh(cor, 1.25)); for (let q = 2; q < 32; q += 3) R(c, cx + q, cy + 1, 1, 9, sh(cor, .82)); }
    for (let k = 0; k < 2; k++) { const gx = x0 + 200 + k * 160; R(c, gx, 70, 4, 50, '#d8a020'); linha(c, gx + 2, 72, gx + 60, 100, '#d8a020', 2); fio(c, gx + 60, 100, gx + 60, 116, 0, '#2a2a2a'); } }
  function cais95(c, w) {
    // guindastes de pórtico
    for (let x = 300; x < w; x += 700) { for (const lx of [x, x + 70]) { R(c, lx, 40, 6, 172, '#c8a020'); R(c, lx, 40, 2, 172, '#f0c840'); for (let j = 50; j < 200; j += 14) linha(c, lx + 6, j, lx + (lx === x ? 64 : -58), j + 14, '#a8801a'); } R(c, x - 40, 34, 200, 8, '#c8a020'); R(c, x - 40, 34, 200, 2, '#f0c840'); R(c, x + 20, 24, 30, 10, '#e8e2d2'); R(c, x + 24, 26, 22, 4, '#3a4a6a'); for (let k = 0; k < 200; k += 10) linha(c, x - 40 + k, 42, x - 30 + k, 34, '#a8801a'); }
    // contêineres empilhados com porta, barras e número
    for (let x = 40; x < w; x += 260) { for (let j = 0; j < 3; j++) for (let k = 0; k < 2 - (j > 1 ? 1 : 0); k++) { const cx = x + k * 56 + j * 8, cy = 186 - j * 26, cor = pick(['#c4502a', '#2a6ab8', '#3a8a4a', '#d8a020', '#8a3a8a', '#6a6a70'], x / 10 + j * 3 + k); R(c, cx, cy, 54, 26, sh(cor, .6)); R(c, cx + 1, cy + 1, 52, 24, cor); for (let q = 3; q < 52; q += 4) { R(c, cx + q, cy + 2, 1, 22, sh(cor, 1.15)); R(c, cx + q + 1, cy + 2, 1, 22, sh(cor, .8)); } R(c, cx + 1, cy + 1, 52, 1, sh(cor, 1.35)); R(c, cx + 1, cy + 24, 52, 1, sh(cor, .55)); R(c, cx + 44, cy + 5, 1, 16, '#2a2a2a'); R(c, cx + 48, cy + 5, 1, 16, '#2a2a2a'); txt(c, 'CDSA', cx + 20, cy + 9, '#f2efe6', { s: 1 }); ruido(c, cx + 1, cy + 1, 52, 24, ['#8a5a3a', sh(cor, .7)], .03, cx); } }
    // paletes de sacas de cacau com corda
    for (let x = 180; x < w; x += 520) for (let j = 0; j < 3; j++) for (let k = 0; k < 4 - j; k++) { const sx = x + k * 14 + j * 7, sy = 204 - j * 8; oval(c, sx + 7, sy + 4, 7, 4, '#a88a5a'); oval(c, sx + 6, sy + 3, 6, 3, '#c8aa78'); R(c, sx + 2, sy + 1, 10, 1, '#e0c898'); R(c, sx + 6, sy + 1, 2, 6, '#8a6a3a'); if (j === 0 && k === 1) txt(c, 'CACAU', sx + 7, sy + 2, '#5a3a1a', { s: 1 }); }
    // cabeços com cabo de amarração
    for (let x = 90; x < w; x += 240) { R(c, x, 204, 10, 8, '#2a2a30'); R(c, x - 1, 202, 12, 3, '#4a4a52'); R(c, x + 1, 204, 2, 8, '#5a5a62'); fio(c, x + 5, 204, x - 60, 170, -8, '#c8b088'); }
  }
  function d95(c, s, t, camL) {
    HK.sky(c, s, t, camL, {});
    por(c, camada('95mar', larg(.15), LH, mar95), camL, .15);
    // reflexo do sol nascendo
    for (let j = 0; j < 30; j += 2) { const w = 30 - j + Math.sin(t * 3 + j) * 4; R(c, 300 - camL * .15 % 2 - w / 2, 170 + j * 1.5, w, 1, 'rgba(255,220,150,.45)'); }
    por(c, camada('95navio', larg(.6), LH, (g) => navio95(g, larg(.6))), camL, .6);
    passaros(c, t, camL, 7, 95, 40, 120, '#f2f2f2');
    por(c, camada('95cais', W, LH, (g) => cais95(g, W)), camL, 1);
    // contêiner sendo içado pelo pórtico (sobe e desce), empilhadeira indo e voltando, estivadores
    cada(camL, 700, 300, 120, (sx, i) => { const q = (Math.sin(t * .35 + i) + 1) / 2, y = 60 + q * 90, mx = sx + 35 + Math.sin(t * .2 + i) * 30; R(c, mx - 1, 42, 1, y - 42, '#2a2a2a'); R(c, mx + 1, 42, 1, y - 42, '#2a2a2a'); R(c, mx - 26, y, 54, 4, '#5a5a62'); const cor = pick(['#2a6ab8', '#c4502a', '#3a8a4a'], i); R(c, mx - 26, y + 4, 54, 22, cor); for (let k = 3; k < 52; k += 4) R(c, mx - 25 + k, y + 5, 1, 20, sh(cor, 1.15)); R(c, mx - 26, y + 25, 54, 1, sh(cor, .5)); });
    { const per = 900, x = ((Math.sin(t * .3) * 160 + 400 - camL) % per + per) % per - 100, d = Math.cos(t * .3) > 0 ? 1 : -1; R(c, x - 14, 196, 26, 12, '#e8a020'); R(c, x - 14, 196, 26, 2, '#f8c840'); R(c, x - 10, 184, 12, 12, '#2a2a30'); R(c, x - 8, 186, 8, 8, '#8ac8e8'); R(c, x + d * 14, 176, 2, 36, '#3a3a40'); R(c, x + d * 14 + (d > 0 ? 0 : -10), 204, 12, 2, '#3a3a40'); disco(c, x - 8, 208, 4, '#141414'); disco(c, x + 6, 208, 4, '#141414'); }
    cada(camL, 140, 60, 20, (sx, i) => { if (hash(i * 5) < .6) return; figurante(c, sx + Math.sin(t * .4 + i) * 10, 212, t * 2, i + 60, { roupas: ['#e8a020', '#3a6ab8', '#e8e2d2'], braco: true }); });
    poeiraAr(c, t, 10, 95, 60, 200, 'rgba(255,220,190,.5)');
    por(c, camada('95chao', W, LH, (g) => { chao(g, 'cais', 95); for (let x = 0; x < W; x += 2) R(g, x, 212, 2, 2, x % 8 < 4 ? '#e8c040' : '#2a2a2a'); }), camL, 1);
  }
  HD[95] = { draw: d95, lights: (g, s, t, camL) => { cada(camL, 700, 300, 120, (sx) => brilho(g, sx + 35, 30, 30, '255,230,170', .3)); }, plat: PLAT.conteiner, frente: (c, t, camL) => cada(camL, 280, 60, 40, (sx, i) => { if (i % 2) { R(c, sx, 256, 14, 14, '#2a2a30'); R(c, sx - 2, 254, 18, 3, '#4a4a52'); fio(c, sx + 7, 256, sx + 70, 270, 4, '#c8b088'); } else { oval(c, sx, 264, 9, 5, '#a88a5a'); oval(c, sx - 1, 263, 8, 4, '#c8aa78'); } }, 1.25), poeira: '#a8906a', fora: true };

  /* =====================================================================================
     96 · FÁBRICA DOURADO ROBÓTICA (13h). Galpão industrial: telhado em dente-de-serra com claraboias, ponte
     rolante com gancho, linha de montagem com esteira andando, braços robóticos soldando (faísca), robôs
     douradinhos em etapas na esteira, painéis de controle, faixas zebradas, letreiro DOURADO, operários de capacete.
     ===================================================================================== */
  function galpao96(c, w) {
    R(c, 0, 0, w, 212, '#8a8a82'); for (let x = 0; x < w; x += 4) R(c, x, 60, 3, 152, (x / 4) % 2 ? '#8a8a82' : '#7e7e76'); ruido(c, 0, 60, w, 152, ['#7a7a72', '#9a9a92'], .08, 96);
    // telhado dente-de-serra com claraboias vazadas
    for (let x = 0; x < w; x += 60) { for (let j = 0; j < 40; j++) R(c, x + j * 1.5, 20 + j, 60 - j * 1.5, 1, '#5a5a58'); c.clearRect(x, 2, 14, 44); R(c, x + 14, 0, 2, 60, '#4a4a48'); for (let j = 4; j < 46; j += 8) R(c, x, j, 14, 1, '#4a4a48'); }
    R(c, 0, 58, w, 4, '#3a3a38'); for (let x = 0; x < w; x += 30) { linha(c, x, 62, x + 15, 58, '#4a4a48'); }
    // vigas e trilho da ponte rolante
    R(c, 0, 68, w, 6, '#c8a020'); R(c, 0, 68, w, 1, '#f0c840'); R(c, 0, 73, w, 1, '#8a6a10'); for (let x = 0; x < w; x += 200) { R(c, x, 62, 10, 150, '#5a5a62'); R(c, x, 62, 2, 150, '#8a8a92'); R(c, x + 8, 62, 2, 150, '#3a3a40'); }
    // letreiro DOURADO e faixas de segurança
    for (let x = 300; x < w; x += 1200) { R(c, x, 80, 160, 24, '#2a2a30'); R(c, x + 2, 82, 156, 20, '#c8a020'); R(c, x + 2, 82, 156, 3, '#f8d860'); txt(c, 'DOURADO ROBÓTICA S.A.', x + 80, 89, '#2a2010', { s: 1 }); }
    for (let x = 0; x < w; x += 8) R(c, x, 200, 4, 12, (x / 8) % 2 ? '#e8c040' : '#2a2a2a');
    // painéis de controle com botões e telas
    for (let x = 140; x < w; x += 400) { R(c, x, 150, 50, 50, '#5a6a7a'); R(c, x, 150, 50, 2, '#8a9aaa'); R(c, x + 48, 150, 2, 50, '#3a4a5a'); R(c, x + 4, 154, 22, 14, '#1a2a1a'); for (let k = 0; k < 3; k++) R(c, x + 6, 157 + k * 3, 6 + hash(x + k) * 12, 1, '#3aff6a'); for (let k = 0; k < 4; k++) for (let j = 0; j < 2; j++) R(c, x + 30 + j * 8, 154 + k * 7, 4, 4, pick(['#c84a3a', '#3a8a3a', '#e8c040', '#3a6ab8'], k + j)); for (let k = 0; k < 6; k++) R(c, x + 4 + k * 7, 176, 5, 18, '#4a5a6a'); }
    // cartazes de segurança
    for (let x = 240; x < w; x += 600) { R(c, x, 160, 34, 24, '#e8c040'); R(c, x, 160, 34, 2, '#fff0a0'); txt(c, 'USE EPI', x + 17, 166, '#1a1a1a', { s: 1 }); R(c, x + 12, 173, 10, 6, '#c84a3a'); }
  }
  /* LINHA DE MONTAGEM DO FUNDO (pedido da Andrea): as máquinas montam um robô de verdade, em loop, peça por peça
     (pernas caem da tremonha → tronco → braços → cabeça soldada → pintura dourada → olhos acendem) e a esteira leva
     cada robô pronto para dentro de uma máquina misteriosa que engole tudo. Ninguém sabe para onde vai. */
  const LM = { seg: 640, ini: 40, fim: 560, y: 140, vel: 14, passo: 80, est: [[100, 'tronco'], [190, 'bracos'], [280, 'cabeca'], [370, 'tinta'], [460, 'liga']] };
  function roboLM(c, x, y, etapa, t, sd, cai = 0) { const ouro = etapa >= 5, cor = ouro ? '#d8a820' : '#8a9098', luz = ouro ? '#f8d860' : '#b8c0c8', esc = ouro ? '#8a6a10' : '#5a6068', yy = y - cai;
    // pernas e quadril
    R(c, x - 6, yy - 12, 4, 12, cor); R(c, x + 2, yy - 12, 4, 12, cor); R(c, x - 6, yy - 12, 1, 12, luz); R(c, x + 5, yy - 12, 1, 12, esc); R(c, x - 7, yy - 2, 6, 2, '#3a3a40'); R(c, x + 1, yy - 2, 6, 2, '#3a3a40'); R(c, x - 7, yy - 15, 14, 4, esc); R(c, x - 7, yy - 15, 14, 1, luz); R(c, x - 4, yy - 7, 1, 2, '#2a2a30'); R(c, x + 3, yy - 7, 1, 2, '#2a2a30');
    if (etapa >= 1) { R(c, x - 8, yy - 29, 16, 14, cor); R(c, x - 8, yy - 29, 16, 2, luz); R(c, x - 8, yy - 29, 2, 14, luz); R(c, x + 6, yy - 29, 2, 14, esc); R(c, x - 5, yy - 26, 10, 7, '#2a2e34'); for (let k = 0; k < 3; k++) R(c, x - 4, yy - 25 + k * 2, 8, 1, '#4a4e56'); R(c, x + 2, yy - 21, 2, 1, etapa >= 6 ? '#3aff6a' : '#3a3a42'); if (ouro) txt(c, 'D', x, yy - 20, '#6a4a10', { s: 1 }); }
    if (etapa >= 2) { for (const d of [-1, 1]) { const ax = x + d * 10 - (d > 0 ? 0 : 3); R(c, ax, yy - 28, 3, 11, cor); R(c, ax, yy - 28, 1, 11, luz); R(c, ax - (d < 0 ? 1 : 0), yy - 17, 4, 3, '#3a3a40'); } }
    if (etapa >= 3) { R(c, x - 6, yy - 39, 12, 10, cor); R(c, x - 6, yy - 39, 12, 2, luz); R(c, x + 4, yy - 39, 2, 10, esc); R(c, x - 1, yy - 43, 2, 4, '#5a5a62'); R(c, x - 2, yy - 45, 4, 2, etapa >= 6 && Math.floor(t * 4 + sd) % 2 ? '#ff3a2a' : '#7a2a2a'); R(c, x - 4, yy - 35, 8, 3, '#1a1a20'); const olho = etapa >= 6 ? '#7af8ff' : '#2a3038'; R(c, x - 3, yy - 34, 2, 1, olho); R(c, x + 1, yy - 34, 2, 1, olho); } }
  function linhaMontagem(c, t, camL) {
    cada(camL, LM.seg, 0, LM.seg, (sx, i) => { const y = LM.y, x0 = sx;
      // suportes e esteira elevada (rolos girando, faixa andando)
      for (let k = LM.ini; k < LM.fim + 10; k += 40) { R(c, x0 + k, y + 6, 4, 212 - y - 6, '#4a4e56'); R(c, x0 + k, y + 6, 1, 212 - y - 6, '#6a6e76'); }
      R(c, x0 + LM.ini - 8, y, LM.fim - LM.ini + 20, 6, '#2a2a30'); R(c, x0 + LM.ini - 8, y + 6, LM.fim - LM.ini + 20, 2, '#1a1a20'); const o = (t * LM.vel) % 6; for (let k = LM.ini - 8; k < LM.fim + 10; k += 6) R(c, x0 + k + o, y + 1, 3, 1, '#5a5a62'); for (let k = LM.ini - 4; k < LM.fim + 10; k += 12) { disco(c, x0 + k, y + 4, 2, '#3a3a40'); R(c, x0 + k - 1 + Math.round(Math.cos(t * 6 + k) * 1), y + 3, 1, 1, '#8a8a92'); }
      // tremonha que solta as pernas
      R(c, x0 + LM.ini - 14, 70, 30, 20, '#6a7078'); R(c, x0 + LM.ini - 14, 70, 30, 2, '#9aa0a8'); for (let j = 0; j < 12; j++) R(c, x0 + LM.ini - 14 + j, 90 + j, 30 - j * 2, 1, '#5a6068'); R(c, x0 + LM.ini - 3, 102, 8, 6, '#3a3e44'); txt(c, 'PEÇAS', x0 + LM.ini + 1, 76, '#e8c040', { s: 1 }); for (let k = 0; k < 30; k += 6) R(c, x0 + LM.ini - 14 + k, 62, 3, 8, '#3a3e44');
      // robôs na esteira
      const robos = []; for (let k = 0; k < 8; k++) { const d = ((t * LM.vel + k * LM.passo + i * 37) % (LM.fim - LM.ini + 40)); robos.push(LM.ini + d - 20); }
      const etapaDe = (rx) => LM.est.reduce((n, [ex]) => (rx > ex ? n + 1 : n), 0) + (rx > LM.est[4][0] + 30 ? 1 : 0);
      for (const rx of robos) { if (rx > LM.fim + 4) continue; const cai = rx < LM.ini + 4 ? Math.max(0, (LM.ini + 4 - rx) * 3) : 0; if (rx < LM.ini - 16) continue; roboLM(c, x0 + rx, y, etapaDe(rx), t, Math.round(rx)); }
      // estações: braço robótico que desce com a peça quando o robô passa embaixo
      for (const [ex, tipo] of LM.est) { const perto = robos.reduce((m, rx) => Math.abs(rx - ex) < Math.abs(m) ? rx - ex : m, 999), desce = Math.abs(perto) < 14 ? 1 - Math.abs(perto) / 14 : 0, bx = x0 + ex, topo = 62;
        R(c, bx - 10, topo - 4, 20, 6, '#3a3e44'); R(c, bx - 10, topo - 4, 20, 1, '#6a6e76'); R(c, bx - 2, topo, 4, 10, '#e86a20'); R(c, bx - 2, topo, 1, 10, '#ff9a50');
        const cot = topo + 10 + desce * 22, cx = bx + Math.round(-perto * .3 * desce); linha(c, bx, topo + 10, cx, cot, '#a84a10', 5); linha(c, bx, topo + 10, cx, cot, '#e86a20', 3); disco(c, bx, topo + 10, 3, '#3a3a40'); disco(c, cx, cot, 2, '#3a3a40'); R(c, cx - 4, cot + 2, 8, 3, '#5a5a62'); R(c, cx - 4, cot + 5, 2, 4, '#5a5a62'); R(c, cx + 2, cot + 5, 2, 4, '#5a5a62');
        if (perto < 0 && desce > 0) { if (tipo === 'tronco') R(c, cx - 7, cot + 6, 14, 10, '#8a9098'); if (tipo === 'bracos') { R(c, cx - 8, cot + 6, 3, 10, '#8a9098'); R(c, cx + 5, cot + 6, 3, 10, '#8a9098'); } if (tipo === 'cabeca') R(c, cx - 5, cot + 6, 10, 8, '#8a9098'); }
        if (tipo === 'cabeca' && desce > .6) for (let k = 0; k < 8; k++) { const a = hash(k + Math.floor(t * 30)) * Math.PI; R(c, cx + Math.cos(a) * (3 + k), cot + 10 - Math.sin(a) * (2 + k * .6), 1, 1, k % 2 ? '#fff6a0' : '#ffb040'); }
        if (tipo === 'tinta') { R(c, bx - 5, topo + 10, 10, 6, '#c8a020'); if (desce > .3) for (let k = 0; k < 10; k++) R(c, cx - 6 + hash(k + Math.floor(t * 20)) * 12, cot + 6 + hash(k * 3 + Math.floor(t * 20)) * 20, 1, 1, '#f8d860'); }
        if (tipo === 'liga' && desce > .2) for (let k = 0; k < 4; k++) linha(c, cx, cot + 6, cx + (hash(k + Math.floor(t * 20)) - .5) * 16, cot + 14 + k * 3, '#a8e8ff');
        txt(c, tipo === 'tronco' ? '1' : tipo === 'bracos' ? '2' : tipo === 'cabeca' ? '3' : tipo === 'tinta' ? '4' : '5', bx, topo - 3, '#e8c040', { s: 1 }); }
      // A MÁQUINA: engole os robôs prontos. Portinhola abre quando um chega; luz roxa pulsando; destino desconhecido
      const mx = x0 + LM.fim, chega = robos.some((rx) => rx > LM.fim - 22 && rx <= LM.fim + 4), pul = .5 + Math.sin(t * 3) * .5;
      R(c, mx - 4, 48, 74, 100, '#1a1c22'); R(c, mx - 2, 50, 70, 96, '#2a2e36'); R(c, mx - 2, 50, 70, 2, '#4a4e56'); R(c, mx + 66, 50, 2, 96, '#14161a'); for (let k = 0; k < 70; k += 8) R(c, mx - 2 + k, 140, 4, 6, (k / 8) % 2 ? '#e8c040' : '#1a1a1a'); for (let j = 56; j < 136; j += 10) { R(c, mx, j, 2, 2, '#5a5e66'); R(c, mx + 62, j, 2, 2, '#5a5e66'); }
      const ab = chega ? 1 : 0; R(c, mx + 2, 92, 26, 48, '#0a0a10'); for (let j = 0; j < 48; j += 2) R(c, mx + 2, 92 + j, 26, 1, `rgba(${Math.round(120 + pul * 80)},40,${Math.round(160 + pul * 60)},${(.25 + (j / 48) * .4).toFixed(2)})`); if (!ab) { for (let j = 0; j < 48; j += 4) { R(c, mx + 2, 92 + j, 26, 3, '#3a3e46'); R(c, mx + 2, 92 + j, 26, 1, '#5a5e66'); } }
      disco(c, mx + 46, 78, 10, '#14161a'); disco(c, mx + 46, 78, 8, '#3a1a4a'); for (let k = 0; k < 6; k++) { const a = t * 2 + k * TAU / 6; R(c, mx + 46 + Math.cos(a) * 5, 78 + Math.sin(a) * 5, 2, 2, k % 2 ? '#c84aff' : '#ff4a8a'); } disco(c, mx + 46, 78, 2, '#ffffff');
      R(c, mx + 36, 100, 22, 8, '#0a0a10'); txt(c, '???', mx + 47, 102, Math.floor(t * 2) % 2 ? '#ff4a3a' : '#7a2a2a', { s: 1 }); R(c, mx + 36, 114, 22, 18, '#1a1c22'); for (let k = 0; k < 3; k++) R(c, mx + 39 + k * 6, 118, 4, 4, Math.floor(t * 3 + k) % 3 ? '#3aff6a' : '#1a4a2a');
      // canos subindo pro teto: o robô vai pra cima, pra algum lugar
      for (let k = 0; k < 3; k++) { const px2 = mx + 8 + k * 18; R(c, px2, 0, 6, 50, '#3a3e46'); R(c, px2, 0, 2, 50, '#5a5e66'); for (let j = 4; j < 50; j += 12) R(c, px2 - 1, j, 8, 2, '#2a2e36'); const q = ((t * .9 + k * .33) % 1); R(c, px2 + 1, 48 - q * 48, 4, 4, `rgba(200,80,255,${(1 - q).toFixed(2)})`); }
      if (chega) { fumaca(c, mx + 14, 92, t, 4, 20, '#8a6aa8', .5); }
    });
  }
  function d96(c, s, t, camL) {
    HK.sky(c, s, t, camL, {});
    por(c, camada('96galpao', W, LH, (g) => galpao96(g, W)), camL, 1);
    linhaMontagem(c, t, camL);
    // ponte rolante indo e vindo com gancho e motor pendurado
    { const per = 1400, x = ((Math.sin(t * .15) * 300 + 600 - camL) % per + per) % per - 200; R(c, x - 40, 70, 80, 8, '#d8a020'); R(c, x - 40, 70, 80, 2, '#f8c840'); R(c, x - 8, 78, 16, 8, '#3a3a40'); const y = 120 + Math.sin(t * .5) * 10; R(c, x, 86, 1, y - 86, '#1a1a1a'); R(c, x - 3, y, 7, 3, '#5a5a62'); R(c, x - 1, y + 3, 3, 4, '#8a8a92'); R(c, x - 10, y + 7, 20, 12, '#7a7a82'); R(c, x - 10, y + 7, 20, 2, '#b8b8c0'); disco(c, x, y + 13, 3, '#c8a040'); }
    // embaixo da linha: carrinhos levando caixas de peças até a tremonha
    for (let k = 0; k < 3; k++) { const per = 900, x = ((t * 22 + k * 300 - camL) % per + per) % per - 100; R(c, x - 12, 196, 24, 10, '#3a6ab8'); R(c, x - 12, 196, 24, 2, '#5a8ad8'); R(c, x - 8, 188, 8, 8, '#a8804a'); R(c, x + 1, 190, 7, 6, '#c8a06a'); R(c, x - 8, 188, 8, 1, '#c8a06a'); disco(c, x - 8, 208, 3, '#141414'); disco(c, x + 8, 208, 3, '#141414'); }
    // operários de capacete amarelo e empilhadeira
    cada(camL, 180, 50, 20, (sx, i) => { if (hash(i * 3) < .5) return; const x = sx + Math.sin(t * .5 + i) * 12; figurante(c, x, 212, t * 2, i + 90, { roupas: ['#3a6ab8', '#2a4a7a'] }); R(c, x - 3, 190, 7, 2, '#e8c040'); R(c, x - 2, 189, 5, 1, '#f8d860'); });
    // sol pelas claraboias
    cada(camL, 60, 0, 40, (sx) => { c.save(); c.globalCompositeOperation = 'lighter'; for (let j = 0; j < 150; j += 3) R(c, sx + j * .3, 46 + j, 14, 3, `rgba(255,240,200,${(.06 - j * .0003).toFixed(3)})`); c.restore(); });
    poeiraAr(c, t, 22, 96, 40, 200, 'rgba(255,240,210,.5)');
    por(c, camada('96chao', W, LH, (g) => chao(g, 'metal', 96, { cor: '#5a6068' })), camL, 1);
  }
  HD[96] = { draw: d96, lights: (g, s, t, camL) => { cada(camL, LM.seg, 0, LM.seg, (sx) => { brilho(g, sx + LM.fim + 46, 78, 34, '200,80,255', .35 + Math.sin(t * 3) * .12); brilho(g, sx + LM.fim + 15, 116, 30, '180,60,255', .25); }); cada(camL, LM.seg, 0, LM.seg, (sx) => brilho(g, sx + 280, 96, 22, '255,200,110', .3 + Math.abs(Math.sin(t * 9)) * .2)); }, plat: PLAT.passarela, frente: (c, t, camL) => cada(camL, 300, 100, 40, (sx, i) => { if (i % 2) { R(c, sx, 250, 20, 20, '#3a6a3a'); R(c, sx, 250, 20, 2, '#5a8a5a'); R(c, sx, 256, 20, 1, '#2a4a2a'); R(c, sx, 263, 20, 1, '#2a4a2a'); } else { for (let k = 0; k < 24; k += 8) R(c, sx + k, 262, 4, 8, (k / 8) % 2 ? '#e8c040' : '#2a2a2a'); } }, 1.25), poeira: '#6a6a70' };

  /* =====================================================================================
     97 · FAZENDA BOA ESPERANÇA (23h12). O cacau à noite: lua cheia, serra azul, cabruca (cacaueiros com
     frutos sob árvores altas), a casa-grande com varanda acesa, a barcaça de secar cacau com telhado de
     correr, cocho de fermentação, cerca, vaga-lumes, sapos e coruja, e os drones da praga piscando vermelho.
     ===================================================================================== */
  function fundo97(c, dia) { const w = larg(.12); relevo(c, w, 100, 70, (x) => 40 + Math.sin(x * .011) * 16 + Math.sin(x * .037) * 6, dia ? { luz: '#6a9a6a', meio: '#4a7a58', sombra: '#3a5a48', crista: '#8ab88a', nevoa: '#a8c8d8' } : { luz: '#2a3a5a', meio: '#22304c', sombra: '#1a263e', crista: '#4a5a80', nevoa: '#2a3a58' }, { nevoa: 30 }); }
  function mata97(c) { const w = larg(.4); for (let i = 0; i < w / 34; i++) { const x = i * 34 + hash(i) * 14, sp = arvoreSpr(i % 3 ? 'cacau' : 'jaca', (i % 5) + 1, 1); c.save(); c.filter = 'brightness(.55) saturate(.7) hue-rotate(10deg)'; c.drawImage(sp, Math.round(x - 28), 206 - 72); c.restore(); } for (let x = 0; x < w; x += 2) R(c, x, 200 + Math.round(Math.sin(x * .1) * 2), 2, 12, '#1e3020'); }
  function sede97(c, w) {
    // casa-grande (meio do mapa: mundo 2840 => arte 1420)
    const hx = 1340; R(c, hx, 120, 200, 92, '#e8e0c8'); reboco(c, hx, 120, 200, 92, '#e8e0c8', 97); R(c, hx + 196, 120, 4, 92, '#a8a088'); for (let k = -10; k < 210; k += 4) { const y = 92 + Math.abs(k - 100) * .26; R(c, hx + k, y, 4, 120 - y + 2, (k / 4) % 2 ? '#a8543a' : '#984a32'); R(c, hx + k, y, 4, 1, '#c8644a'); } R(c, hx - 12, 118, 224, 3, '#5a3a22');
    for (let k = 0; k < 5; k++) { const jx = hx + 14 + k * 38; R(c, jx - 2, 140, 24, 34, '#3a6a4a'); R(c, jx, 142, 20, 30, '#ffd880'); R(c, jx + 9, 142, 2, 30, '#3a6a4a'); R(c, jx, 154, 20, 1, '#3a6a4a'); R(c, jx + 2, 144, 5, 8, '#fff0c0'); } // janelas acesas
    R(c, hx - 10, 176, 220, 4, '#8a6a4a'); for (let k = 0; k < 220; k += 22) { R(c, hx - 10 + k, 180, 4, 32, '#e8e0c8'); R(c, hx - 10 + k, 180, 1, 32, '#ffffff'); } for (let k = 0; k < 220; k += 4) R(c, hx - 10 + k, 196, 2, 16, '#c8c0a8'); R(c, hx - 10, 194, 220, 2, '#a89878'); // varanda
    R(c, hx + 90, 186, 20, 26, '#5a3a22'); R(c, hx + 92, 188, 16, 24, '#7a5434');
    // barcaça (telhado de correr sobre trilho, cacau secando)
    for (let bx = 500; bx < w; bx += 1500) { R(c, bx, 176, 220, 36, '#6a4a2a'); for (let k = 0; k < 220; k += 4) R(c, bx + k, 176, 2, 36, '#5a3a22'); R(c, bx, 176, 220, 4, '#8a5a32'); for (let i = 0; i < 300; i++) R(c, bx + hash(i + bx) * 220, 172 + hash(i * 3) * 4, 2, 2, pick(['#8a4a2a', '#6a3a1a', '#a85a3a'], i)); for (let k = 0; k < 220; k += 3) { const y = 140 + Math.abs(k - 110) * .1; R(c, bx - 30 + k, y, 3, 8, (k / 3) % 2 ? '#8a8a82' : '#7a7a72'); } R(c, bx - 30, 168, 280, 2, '#3a3a40'); for (let k = 0; k < 4; k++) R(c, bx - 30 + k * 90, 148, 3, 64, '#5a3a22'); txt(c, 'BOA ESPERANÇA', bx + 110, 182, '#d8c090', { s: 1 }); }
    // cochos de fermentação e sacas
    for (let x = 820; x < w; x += 1500) { R(c, x, 186, 80, 26, '#6a4428'); for (let k = 0; k < 80; k += 20) { R(c, x + k, 186, 2, 26, '#4a2e18'); R(c, x + k + 2, 188, 16, 6, '#c8a070'); } R(c, x, 186, 80, 2, '#9a6a3a'); for (let k = 0; k < 4; k++) { oval(c, x + 96 + k * 12, 206, 6, 6, '#a88a5a'); oval(c, x + 95 + k * 12, 205, 5, 5, '#c8aa78'); } }
    // cerca de arame e poste com lâmpada
    for (let x = 0; x < w; x += 40) { R(c, x, 186, 3, 26, '#4a3a2a'); R(c, x, 186, 1, 26, '#6a5a4a'); } for (const y of [192, 200]) for (let x = 0; x < w; x += 2) if ((x + y) % 7) R(c, x, y + Math.round(Math.sin(x * .06) * .5), 2, 1, '#5a5a62');
    for (let x = 1280; x < w; x += 1500) { R(c, x, 120, 3, 92, '#4a3a2a'); R(c, x - 6, 120, 15, 2, '#4a3a2a'); R(c, x - 4, 122, 6, 3, '#ffe8a0'); }
  }
  function d97(c, s, t, camL) {
    HK.sky(c, s, t, camL, {});
    { const dia = (s?.night || 0) < .5; por(c, camada(dia ? '97fundoD' : '97fundo', larg(.12), LH, (g) => fundo97(g, dia)), camL, .12); } // morro da noite ou do dia (o relógio anda)
    por(c, camada('97mata', larg(.4), LH, mata97), camL, .4);
    // drones da praga varrendo o cacau com luz vermelha
    for (let k = 0; k < 4; k++) { const x = ((t * (14 + k * 4) + k * 160 - camL * .4) % 600 + 600) % 600 - 60, y = 70 + Math.sin(t * 1.3 + k) * 12 + k * 10; R(c, x - 6, y, 12, 3, '#2a2a30'); R(c, x - 9, y - 2, 5, 1, '#5a5a62'); R(c, x + 4, y - 2, 5, 1, '#5a5a62'); R(c, x - 1, y + 3, 2, 2, Math.floor(t * 4 + k) % 2 ? '#ff2a2a' : '#6a1a1a'); c.save(); c.globalCompositeOperation = 'lighter'; for (let j = 0; j < 60; j += 3) R(c, x - j * .3, y + 5 + j, j * .6 + 2, 3, `rgba(255,60,40,${(.06 - j * .0008).toFixed(3)})`); c.restore(); }
    por(c, camada('97sede', W, LH, (g) => sede97(g, W)), camL, 1);
    // cacaueiros da cabruca perto (vivos, mexem com o vento e com o herói)
    cada(camL, 260, 60, 80, (sx, i) => arvore(c, sx, 212, .85 + hash(i) * .2, i % 3 ? 0 : 1, t, i + 970), 1);
    cada(camL, 260, 190, 40, (sx, i) => { const sp = arvoreSpr('cacau', (i % 5) + 1, Math.floor(t * 1.5 + i) % 3); c.drawImage(sp, sx - 28, 212 - 72); });
    // coruja no mourão, sapo pulando, cachorro da fazenda dormindo
    cada(camL, 1200, 300, 30, (sx) => { R(c, sx, 180, 4, 32, '#4a3a2a'); const pisc = Math.floor(t * .7) % 6 === 0; R(c, sx - 3, 170, 10, 10, '#8a6a4a'); R(c, sx - 3, 170, 10, 2, '#a88a6a'); R(c, sx - 1, 173, 2, 2, pisc ? '#8a6a4a' : '#ffd040'); R(c, sx + 3, 173, 2, 2, pisc ? '#8a6a4a' : '#ffd040'); R(c, sx + 1, 175, 2, 1, '#3a2a1a'); });
    vagalumes(c, t, 30, 97, 120, 214, 1);
    // névoa rasteira
    for (let k = 0; k < 3; k++) { const o = ((t * 4 + k * 160) % 640) - 80; for (let j = 0; j < 8; j++) R(c, o - camL * .1 % 2 + j * 4, 204 + k * 2 + (j % 3), 80 - j * 6, 1, 'rgba(180,200,230,.12)'); }
    por(c, camada('97chao', W, LH, (g) => { chao(g, 'terra', 97); for (let i = 0; i < W / 12; i++) { const x = hash(i * 7.3) * W, y = 220 + hash(i * 2.1) * 46; R(g, x, y, 4, 2, pick(['#a8783a', '#8a5a2a', '#c89a4a', '#5a7a3a'], i)); R(g, x + 1, y - 1, 2, 1, '#c8a060'); } }), camL, 1);
  }
  const luz97 = (g, s, t, camL) => { const hx = 1340 - camL; if (visivel(hx, 260)) { for (let k = 0; k < 5; k++) brilho(g, hx + 24 + k * 38, 156, 40, '255,210,120', .45); brilho(g, hx + 100, 196, 90, '255,200,110', .3); }
    cada(camL, 1500, 1280, 60, (sx) => { brilho(g, sx - 1, 124, 50, '255,224,150', .5); });
    for (let k = 0; k < 4; k++) { const x = ((t * (14 + k * 4) + k * 160 - camL * .4) % 600 + 600) % 600 - 60, y = 70 + Math.sin(t * 1.3 + k) * 12 + k * 10; brilho(g, x, y + 4, 14, '255,40,30', Math.floor(t * 4 + k) % 2 ? .5 : .15); }
    vagalumes(g, t, 30, 97, 120, 214, 1); };
  HD[97] = { draw: d97, lights: luz97, plat: PLAT.sacos, frente: (c, t, camL) => frenteCapim(c, t, camL, ['#1e3a22', '#2a4a2a', '#163018'], 97, .9), prado: 'noite', poeira: '#6a5a40', fora: true };

  /* =====================================================================================
     98 · LABORATÓRIO CONSCIÊNCIA (1h). Debaixo da fábrica: paredes de concreto com tubulação e válvulas,
     tubos de vidro com líquido verde borbulhando (e algo flutuando), bobinas de Tesla com raios, banco de
     monitores CRT com a mente do Augusto em ondas, cabos grossos no chão, armários de fita magnética girando.
     ===================================================================================== */
  function lab98(c, w) {
    R(c, 0, 0, w, 212, '#3a4048'); for (let y = 0; y < 212; y += 30) for (let x = (y / 30) % 2 ? 40 : 0; x < w; x += 80) { R(c, x, y, 80, 30, '#40464e'); R(c, x, y, 80, 1, '#50565e'); R(c, x, y, 1, 30, '#2e343c'); disco(c, x + 6, y + 6, 1, '#2a3038'); disco(c, x + 74, y + 24, 1, '#2a3038'); } ruido(c, 0, 0, w, 212, ['#363c44', '#464c54'], .1, 98);
    // tubulações com válvulas e flanges
    for (const [y, cor] of [[20, '#6a7a6a'], [30, '#8a5a3a'], [40, '#5a6a8a']]) { R(c, 0, y, w, 6, cor); R(c, 0, y, w, 1, sh(cor, 1.35)); R(c, 0, y + 5, w, 1, sh(cor, .6)); for (let x = 30; x < w; x += 120) { R(c, x, y - 1, 4, 8, sh(cor, .8)); R(c, x, y - 1, 1, 8, sh(cor, 1.3)); } }
    for (let x = 200; x < w; x += 400) { disco(c, x, 26, 5, '#c84a3a'); disco(c, x, 26, 2, '#8a2a2a'); R(c, x - 5, 25, 10, 1, '#e86a5a'); }
    // armários de fita magnética
    for (let x = 60; x < w; x += 500) for (let k = 0; k < 3; k++) { const ax = x + k * 34; R(c, ax, 120, 30, 92, '#c8ccd0'); R(c, ax, 120, 30, 2, '#f2f4f6'); R(c, ax + 28, 120, 2, 92, '#8a9098'); disco(c, ax + 9, 136, 6, '#2a2a30'); disco(c, ax + 21, 136, 6, '#2a2a30'); disco(c, ax + 9, 136, 2, '#8a8a92'); disco(c, ax + 21, 136, 2, '#8a8a92'); R(c, ax + 4, 150, 22, 12, '#1a1a20'); for (let j = 0; j < 4; j++) R(c, ax + 4 + j * 6, 168, 4, 3, pick(['#3aff6a', '#ff4a3a', '#e8c040'], j + k)); for (let j = 0; j < 6; j++) R(c, ax + 3, 178 + j * 5, 24, 1, '#a8acb0'); }
    // banco de monitores CRT
    for (let x = 300; x < w; x += 900) { R(c, x - 4, 70, 188, 142, '#2a2e34'); for (let j = 0; j < 3; j++) for (let k = 0; k < 5; k++) { const mx = x + k * 36, my = 74 + j * 34; R(c, mx, my, 34, 30, '#c8c0a8'); R(c, mx, my, 34, 2, '#e8e0c8'); R(c, mx + 32, my, 2, 30, '#8a8478'); R(c, mx + 3, my + 3, 26, 20, '#0a1a10'); R(c, mx + 28, my + 25, 3, 2, '#3aff6a'); } R(c, x, 178, 180, 34, '#4a4e54'); R(c, x, 178, 180, 2, '#6a6e74'); for (let k = 0; k < 30; k++) R(c, x + 6 + k * 5.6, 184 + (k % 3) * 6, 4, 4, pick(['#c8c8d0', '#2a2a30', '#e8c040'], k)); }
    // tubos de vidro (vazios aqui; o líquido é animado por cima)
    for (let x = 140; x < w; x += 300) { R(c, x - 2, 90, 36, 8, '#5a6068'); R(c, x - 2, 90, 36, 1, '#8a9098'); R(c, x - 2, 196, 36, 16, '#5a6068'); R(c, x - 2, 196, 36, 1, '#8a9098'); R(c, x, 98, 32, 98, 'rgba(120,200,160,.18)'); R(c, x, 98, 2, 98, 'rgba(220,255,240,.5)'); R(c, x + 30, 98, 2, 98, 'rgba(40,80,60,.5)'); fio(c, x + 16, 90, x + 16, 40, 0, '#2a2a30'); }
    // cabos grossos no chão
    for (let x = 0; x < w; x += 160) fio(c, x, 210, x + 160, 210, -4, '#141418');
  }
  function d98(c, s, t, camL) {
    por(c, camada('98lab', W, LH, (g) => lab98(g, W)), camL, 1);
    // líquido verde nos tubos com bolhas e uma silhueta flutuando (o cérebro/robô)
    cada(camL, 300, 140, 50, (sx, i) => { const nivel = 104 + Math.sin(t + i) * 2; R(c, sx, nivel, 32, 196 - nivel, 'rgba(60,220,140,.45)'); R(c, sx, nivel, 32, 1, '#a8ffd0'); for (let k = 0; k < 6; k++) { const q = (t * .6 + hash(k + i)) % 1; R(c, sx + 4 + hash(k * 3 + i) * 24, 194 - q * (194 - nivel), 2, 2, 'rgba(220,255,240,.8)'); } if (i % 2 === 0) { const fy = 140 + Math.sin(t * .8 + i) * 6; oval(c, sx + 16, fy, 7, 6, '#c8a0a8'); oval(c, sx + 15, fy - 1, 5, 4, '#e8c0c8'); linha(c, sx + 16, fy + 6, sx + 16, 196, '#5a6a8a'); } });
    // monitores com ondas cerebrais e texto rolando
    cada(camL, 900, 300, 200, (sx) => { for (let j = 0; j < 3; j++) for (let k = 0; k < 5; k++) { const mx = sx + k * 36 + 3, my = 74 + j * 34 + 3, tipo = (j * 5 + k) % 3; if (tipo === 0) for (let q = 0; q < 26; q++) R(c, mx + q, my + 10 + Math.round(Math.sin(t * 5 + q * .5 + k) * 4 * Math.sin(t + j)), 1, 1, '#3aff6a'); else if (tipo === 1) for (let q = 0; q < 5; q++) R(c, mx + 2, my + 2 + ((q * 4 + Math.floor(t * 6)) % 18), 6 + hash(q + Math.floor(t * 6)) * 16, 1, '#3aff6a'); else { const f = Math.floor(t * 2) % 2; R(c, mx + 8, my + 4, 10, 10, f ? '#3aff6a' : '#1a6a3a'); R(c, mx + 10, my + 7, 2, 2, '#0a1a10'); R(c, mx + 14, my + 7, 2, 2, '#0a1a10'); R(c, mx + 10, my + 11, 6, 1, '#0a1a10'); } R(c, mx, my + (Math.floor(t * 40) % 20), 26, 1, 'rgba(120,255,160,.2)'); } });
    // bobinas de Tesla com raios
    cada(camL, 600, 470, 80, (sx, i) => { R(c, sx - 8, 186, 16, 26, '#5a6068'); R(c, sx - 8, 186, 16, 2, '#8a9098'); for (let j = 0; j < 50; j += 2) R(c, sx - 4, 136 + j, 8, 1, j % 4 ? '#c88a3a' : '#a86a2a'); oval(c, sx, 132, 12, 5, '#a8acb0'); oval(c, sx, 131, 11, 3, '#e8ecf0'); if (Math.floor(t * 10 + i) % 3) for (let r = 0; r < 3; r++) { let px = sx, py = 130; const dir = hash(r + Math.floor(t * 12) + i) * TAU; for (let k = 0; k < 7; k++) { const nx = px + Math.cos(dir) * 5 + (hash(k + r * 9 + Math.floor(t * 12)) - .5) * 8, ny = py + Math.sin(dir) * 4 - 1 + (hash(k * 5 + r) - .5) * 6; linha(c, px, py, nx, ny, k < 3 ? '#ffffff' : '#a8c8ff'); px = nx; py = ny; } } });
    // vapor saindo das válvulas e gotejando
    cada(camL, 400, 200, 40, (sx) => fumaca(c, sx, 30, t, 5, 26, '#c8d0d8', .4));
    poeiraAr(c, t, 16, 98, 40, 200, 'rgba(160,255,200,.4)');
    por(c, camada('98chao', W, LH, (g) => chao(g, 'metal', 98, { cor: '#3a4048' })), camL, 1);
  }
  const luz98 = (g, s, t, camL) => { cada(camL, 300, 140, 60, (sx) => brilho(g, sx + 16, 150, 50, '60,255,150', .4)); cada(camL, 900, 300, 200, (sx) => brilho(g, sx + 90, 120, 110, '80,255,140', .25)); cada(camL, 600, 470, 80, (sx, i) => { if (Math.floor(t * 10 + i) % 3) brilho(g, sx, 130, 46, '170,200,255', .55); }); };
  HD[98] = { draw: d98, lights: luz98, plat: PLAT.vidro, frente: (c, t, camL) => cada(camL, 220, 40, 40, (sx, i) => { fio(c, sx - 20, 270, sx + 60, 268, 5, '#0e0e12'); if (i % 3 === 0) { R(c, sx + 20, 256, 12, 14, '#5a6068'); R(c, sx + 20, 256, 12, 2, '#8a9098'); R(c, sx + 23, 260, 6, 3, Math.floor(t * 3) % 2 ? '#3aff6a' : '#1a5a2a'); } }, 1.25), poeira: '#4a5058' };

  /* =====================================================================================
     99 · OFICINA EM CHAMAS (1990). Andrea amou o fogo: mantém o desenho original e soma por cima
     o Fusca queimando, o painel de ferramentas caindo, tambor explodindo de vez em quando, papéis
     (os projetos do Edilson) voando em brasa e a mangueira de água furada esguichando.
     ===================================================================================== */
  function extra99(c, s, t, camL) {
    // Fusca queimando (mesmo lugar do Fusca no macaco)
    cada(camL, 2400, 1080, 80, (sx) => { const x = sx, y = 212; R(c, x - 46, y - 22, 92, 16, '#1a1210'); for (let j = 0; j < 14; j++) R(c, x - 30 + j * .9 - 4, y - 36 + j, 60 - j * 2.2, 1, j < 2 ? '#3a2a20' : '#2a1a14'); R(c, x - 22, y - 33, 18, 9, '#ff8a2a'); R(c, x + 2, y - 33, 16, 9, '#ffb040'); for (let k = 0; k < 12; k++) { const h = 8 + Math.abs(Math.sin(t * 7 + k * 1.7)) * 20; for (let j = 0; j < h; j += 2) R(c, x - 30 + k * 5 + Math.sin(t * 9 + j) * 1, y - 34 - j, 4 - j / h * 3, 2, j < h * .4 ? '#ffe060' : j < h * .7 ? '#ff8020' : '#c83010'); } disco(c, x - 26, y - 6, 8, '#0a0a0a'); disco(c, x + 26, y - 6, 8, '#0a0a0a'); fumaca(c, x, y - 50, t, 8, 80, '#1a1010', .6); });
    // tambor de gás estourando a cada tanto (clarão + anel de fumaça)
    cada(camL, 1100, 760, 60, (sx, i) => { R(c, sx, 190, 16, 22, '#3a2a1a'); R(c, sx, 190, 3, 22, '#5a3a2a'); const ciclo = (t * .25 + i * .4) % 1; if (ciclo < .12) { const r = ciclo * 260; for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; R(c, sx + 8 + Math.cos(a) * r, 190 + Math.sin(a) * r * .5, 3, 3, k % 2 ? '#ffe080' : '#ff6a20'); } R(c, sx - r * .5 + 8, 190 - r * .3, r, r * .5, `rgba(255,200,80,${(.3 - ciclo * 2.4).toFixed(3)})`); } });
    // projetos do Edilson voando em brasa
    for (let i = 0; i < 12; i++) { const q = (t * (.08 + hash(i) * .06) + hash(i + 9)) % 1, x = ((hash(i + 3) * 700 + t * 20 - camL * .9) % 560 + 560) % 560 - 40, y = 210 - q * 200 + Math.sin(t * 2 + i) * 8, gira = Math.floor(t * 4 + i) % 2; R(c, x, y, gira ? 7 : 4, gira ? 5 : 6, q < .5 ? '#e8e2d2' : '#a89878'); R(c, x + 1, y + 1, 4, 1, '#3a5a9a'); R(c, x + (gira ? 6 : 3), y, 1, gira ? 5 : 6, '#ff6a20'); if (q > .7) R(c, x, y, 2, 2, '#ffb040'); }
    // mangueira furada esguichando água (vapor quando bate no fogo)
    cada(camL, 1400, 400, 60, (sx) => { fio(c, sx - 60, 212, sx, 206, 3, '#2a5a2a'); for (let k = 0; k < 14; k++) { const u = ((t * 2 + k / 14) % 1); R(c, sx + u * 40, 206 - Math.sin(u * Math.PI) * 30, 2, 1, '#a8d8ff'); } fumaca(c, sx + 40, 200, t, 5, 30, '#d8d8e0', .4); });
  }
  HD[99] = { extra: extra99, luzExtra: (g, s, t, camL) => { cada(camL, 2400, 1080, 80, (sx) => brilho(g, sx, 170, 90, '255,140,50', .55 + Math.sin(t * 8) * .08)); cada(camL, 1100, 760, 60, (sx, i) => { const ciclo = (t * .25 + i * .4) % 1; if (ciclo < .12) brilho(g, sx + 8, 190, 140, '255,200,90', .9 - ciclo * 6); }); }, plat: PLAT.queimada, poeira: '#3a2a20' };

  /* =====================================================================================
     HORA DO DIA, CLIMA E ALAVANCAS (pedido da Andrea): as cenas reagem à hora (lampiões e postes acendem
     sozinhos de noite, vaga-lume só de noite), ao clima da C1 (chão molhado brilhando, goteira, respingo,
     neve acumulando no chão) e às alavancas no estilo da C1 (Interact): a alavanca 'luzes' liga tudo
     no talo a qualquer hora; 'flood' é o holofote da C1. Grama alta, poças, caixas e barris também.
     ===================================================================================== */
  const INTER = {
    111: [['lever', 1800, 'luzes'], ['grass', 420, 220], ['grass', 2600, 240], ['grass', 3900, 200], ['puddle', 3200, 80], ['hay', 2300], ['bucket', 2900]],
    112: [['lever', 2000, 'luzes'], ['crate', 3000], ['pot', 3500]],
    90: [['lever', 3000, 'luzes'], ['tire', 3300]],
    91: [['lever', 1700, 'flood'], ['puddle', 2200, 90], ['puddle', 3600, 80], ['trash', 2900], ['cone', 3900]],
    92: [['lever', 2600, 'flood'], ['grass', 620, 240], ['grass', 3100, 260], ['puddle', 1400, 80], ['tire', 3500], ['tire', 3540], ['barrel', 4100]],
    93: [['lever', 1900, 'flood'], ['puddle', 3400, 80], ['cone', 4000], ['cone', 4060]],
    94: [['lever', 2600, 'luzes'], ['bucket', 3600]],
    95: [['lever', 1700, 'flood'], ['puddle', 2900, 80], ['barrel', 3300], ['crate', 3800], ['crate', 3828, 1]],
    96: [['lever', 2000, 'luzes'], ['barrel', 3500], ['cone', 4100]],
    97: [['lever', 2600, 'luzes'], ['grass', 500, 260], ['grass', 1500, 200], ['grass', 3400, 260], ['puddle', 3000, 80], ['hay', 4100]],
    98: [['lever', 2200, 'luzes'], ['barrel', 3600]]
  };
  // lampadas: { tipo, passo, ini, y } em coordenadas da arte (mundo / 2). interno = acesa de dia também (mais fraca)
  const LAMP = {
    111: { tipo: 'lampiao', passo: 420, ini: 150, y: 188 }, 97: { tipo: 'lampiao', passo: 380, ini: 200, y: 188 },
    92: { tipo: 'poste', passo: 600, ini: 300, y: 118 }, 95: { tipo: 'poste', passo: 350, ini: 100, y: 110 },
    112: { tipo: 'tubo', passo: 150, ini: 75, y: 26, interno: 1 }, 96: { tipo: 'tubo', passo: 200, ini: 100, y: 50, interno: 1, cor: '220,240,255' },
    98: { tipo: 'tubo', passo: 180, ini: 60, y: 14, interno: 1, cor: '160,255,210' }, 90: { tipo: 'tubo', passo: 320, ini: 260, y: 30, interno: 1 }, 94: { tipo: 'tubo', passo: 360, ini: 200, y: 20, interno: 1, cor: '210,240,230' }
  };
  const NATUREZA = new Set([111, 97]);
  const alavanca = (id, ef) => { try { return !!window.Interact?.ligado?.(id, ef); } catch (e) { return false; } };
  function acesa(id, s) { const L = LAMP[id]; if (!L) return 0; if (alavanca(id, 'luzes')) return 1; const n = cl(((s?.night || 0) - .2) * 2); return L.interno ? Math.max(.3, n) : n; }
  function clima() { try { return window.Weather?.state?.() || {}; } catch (e) { return {}; } }
  function luminaria(c, L, sx, k, t, i) { const on = k > .05, cor = L.cor || '255,214,130';
    if (L.tipo === 'lampiao') { R(c, sx, L.y - 2, 2, 214 - L.y, '#4a3420'); R(c, sx, L.y - 2, 1, 214 - L.y, '#6a4a2c'); R(c, sx, L.y - 2, 8, 2, '#4a3420'); R(c, sx + 6, L.y, 1, 3, '#2a2a2a'); R(c, sx + 3, L.y + 3, 7, 9, '#2a2a2a'); R(c, sx + 4, L.y + 4, 5, 7, on ? '#ffd870' : '#6a6a60'); if (on) { const fl = Math.floor(t * 9 + i) % 2; R(c, sx + 6, L.y + 6 - fl, 1, 3, '#fff6c0'); } R(c, sx + 3, L.y + 12, 7, 1, '#2a2a2a'); R(c, sx + 2, L.y + 2, 9, 1, '#5a5a5a'); }
    else if (L.tipo === 'poste') { R(c, sx, L.y, 3, 212 - L.y, '#5a3a22'); R(c, sx, L.y, 1, 212 - L.y, '#7a5434'); R(c, sx - 6, L.y + 4, 15, 2, '#5a3a22'); R(c, sx + 7, L.y + 6, 6, 3, '#3a3a40'); R(c, sx + 8, L.y + 9, 4, 2, on ? '#fff2b0' : '#7a7a70'); fio(c, sx - 6, L.y + 5, sx - 60, L.y + 10, 5, '#1a1a1a'); }
    else { R(c, sx - 12, L.y, 24, 3, '#5a5e66'); R(c, sx - 12, L.y, 24, 1, '#8a8e96'); R(c, sx - 10, L.y + 3, 20, 2, on ? (k > .9 ? '#ffffff' : '#e8f4f0') : '#7a7e80'); if (on && k < .9 && Math.floor(t * 13 + i * 7) % 23 === 0) R(c, sx - 10, L.y + 3, 20, 2, '#7a7e80'); } }
  function climaCena(c, s, t, camL, id, hd) { const w = clima(), r = hd.fora ? w.rain || 0 : 0, neve = hd.fora ? w.cover || 0 : 0;
    if (r > .03) { // chão molhado escuro com brilho correndo, goteiras e respingos
      R(c, 0, 213, LW, 57, `rgba(24,34,56,${(.24 * r).toFixed(3)})`);
      for (let i = 0; i < 26; i++) { const x = ((hash(i * 3.7) * 700 - camL * (1 + hash(i) * .1)) % 520 + 520) % 520 - 20, y = 220 + hash(i * 1.3) * 44, ww = 8 + hash(i * 5) * 26, a = (.10 + Math.sin(t * 1.5 + i) * .05) * r; R(c, x, y, ww, 1, `rgba(200,220,255,${a.toFixed(3)})`); }
      for (let i = 0; i < Math.round(26 * r); i++) { const x = ((hash(i * 9.1) * 900 - camL) % 500 + 500) % 500 - 10, q = (t * (1.1 + hash(i) * .6) + hash(i * 2)) % 1, y0 = 120 + hash(i * 4) * 60, y = y0 + q * (212 - y0); if (q < .92) R(c, x, y, 1, 3, 'rgba(210,230,255,.7)'); else { R(c, x - 2, 210, 1, 1, '#d8e8ff'); R(c, x + 2, 210, 1, 1, '#d8e8ff'); R(c, x, 208, 1, 1, '#ffffff'); } }
    }
    if (neve > .03) { for (let x = 0; x < LW; x += 2) { const h = 1 + Math.round((1 + Math.sin((x + camL) * .07)) * 1.5 * neve); R(c, x, 212 - h + 1, 2, h, `rgba(245,248,255,${Math.min(1, neve * 1.2).toFixed(2)})`); } for (let i = 0; i < 160 * neve; i++) { const x = ((hash(i * 1.7) * 900 - camL) % 500 + 500) % 500, y = 214 + hash(i * 3.3) * 54; R(c, x, y, 2, 1, 'rgba(245,248,255,.7)'); } }
  }
  /* VIDA DE FUNDO POR HORÁRIO (Andrea: "animações de fundo mais vivas, realistas, personalizadas por horário").
     Tudo em pixel, sem círculo liso. Manhã: neblina baixa correndo e bando de pássaros saindo; dia: bando em V batendo asa
     de verdade (4 quadros), borboleta e mosca; fim de tarde: poeira dourada no ar e pássaros voltando para casa;
     noite: morcegos em zigue-zague, mariposas rodando as lâmpadas, estrela cadente. Dentro: poeira nos fachos de luz
     de dia, mosca zanzando, e de noite só a poeira perto das lâmpadas. Qualidade BAIXA não desenha; MÉDIA desenha metade. */
  const qual = () => { try { return window.Graphics?.level?.() || 'high'; } catch (e) { return 'high'; } };
  const AVE = [[0, 0, 0, 0, 0], [-1, -1, 0, 1, 1], [0, 0, 0, 0, 0], [1, 1, 0, -1, -1]]; // altura da asa por quadro (5 colunas)
  function ave(c, x, y, f, cor, g) { const a = AVE[f & 3]; for (let k = 0; k < 5; k++) R(c, x - 2 * g + k * g, y + a[k] * g, g, g, cor); R(c, x, y + g, g, g, cor); }
  function bando(c, t, camL, sd, n, dir, y0, cor, vel) { const per = 46 + hash(sd) * 30, q = ((t + hash(sd * 3) * per) % per) / per, x0 = dir > 0 ? -60 + q * 620 : 560 - q * 620, ym = y0 + Math.sin(t * .4 + sd) * 8;
    for (let i = 0; i < n; i++) { const fila = Math.ceil(i / 2), lado = i % 2 ? 1 : -1, x = x0 - dir * fila * 9, y = ym + (i ? lado * fila * 5 : 0) + Math.sin(t * 2 + i) * 1.5, f = Math.floor(t * vel + i * 1.3); ave(c, Math.round(x - camL * .05), Math.round(y), f, cor, i === 0 ? 1 : 1); } }
  function morcegos(c, t, n, sd) { for (let i = 0; i < n; i++) { const x = (hash(i + sd) * 600 + t * (24 + hash(i) * 20) + Math.sin(t * 3 + i) * 30) % 560 - 40, y = 50 + hash(i * 4 + sd) * 70 + Math.sin(t * 5.3 + i * 2) * 10, f = Math.floor(t * 14 + i) % 3;
    R(c, x, y, 2, 2, '#121018'); if (f === 0) { R(c, x - 3, y - 2, 3, 1, '#121018'); R(c, x + 2, y - 2, 3, 1, '#121018'); } else if (f === 1) { R(c, x - 3, y, 3, 1, '#121018'); R(c, x + 2, y, 3, 1, '#121018'); } else { R(c, x - 2, y + 1, 2, 2, '#121018'); R(c, x + 2, y + 1, 2, 2, '#121018'); } } }
  function mosca(c, t, sd, cx, cy) { const x = cx + Math.sin(t * 3.1 + sd) * 14 + Math.sin(t * 11 + sd) * 4, y = cy + Math.sin(t * 2.3 + sd * 2) * 8 + Math.cos(t * 13) * 2; R(c, x, y, 1, 1, '#1a1a1a'); if (Math.floor(t * 30) % 2) R(c, x - 1, y - 1, 3, 1, 'rgba(220,230,240,.6)'); }
  function neblina(c, t, camL, k) { for (let i = 0; i < 7; i++) { const w = 120 + hash(i) * 140, x = ((hash(i * 3) * 700 + t * (4 + i) - camL * .6) % 760 + 760) % 760 - 160, y = 186 + i * 4; R(c, x, y, w, 4, `rgba(230,236,244,${(.09 * k).toFixed(3)})`); R(c, x + 20, y - 2, w - 40, 2, `rgba(230,236,244,${(.06 * k).toFixed(3)})`); } }
  function cadente(c, t, sd) { const per = 9 + hash(sd) * 5, q = (t % per) / per; if (q > .08) return; const k = q / .08, x = 80 + hash(Math.floor(t / per) + sd) * 300 + k * 90, y = 20 + hash(Math.floor(t / per) * 3) * 40 + k * 30;
    for (let i = 0; i < 12; i++) R(c, x - i * 3, y - i, 3, 1, `rgba(255,255,240,${((1 - i / 12) * (1 - k)).toFixed(2)})`); }
  function mariposas(c, t, L, camL, k) { cada(camL, L.passo, L.ini, 40, (sx, j) => { const ox = L.tipo === 'lampiao' ? 6 : L.tipo === 'poste' ? 10 : 0, oy = L.tipo === 'lampiao' ? 8 : L.tipo === 'poste' ? 10 : 6;
    for (let i = 0; i < 3; i++) { const a = t * (3 + i) + i * 2 + j, x = sx + ox + Math.cos(a) * (5 + i * 3), y = L.y + oy + Math.sin(a * 1.3) * (4 + i * 2); c.globalAlpha = k; R(c, x, y, 1, 1, '#f4ecd8'); if (Math.floor(t * 20 + i) % 2) R(c, x - 1, y, 3, 1, 'rgba(244,236,216,.5)'); c.globalAlpha = 1; } }); }
  const RUA = new Set([91, 92, 93, 95]), MATO = new Set([111, 97]);
  function vidaFundo(c, s, t, camL, n, hd) { const qq = qual(); if (qq === 'low' || n === 99) return; const meio = qq === 'medium' ? .5 : 1, ni = s?.night || 0, h = s?.h ?? 12, w = clima(), chuva = (w.rain || 0) > .3, L = LAMP[n];
    if (hd.fora) {
      const manha = h > 4.8 && h < 9 ? 1 - Math.abs(h - 6.6) / 2.4 : 0, tarde = h > 16 && h < 19.2 ? 1 - Math.abs(h - 17.8) / 1.6 : 0;
      if (manha > 0) neblina(c, t, camL, manha * (MATO.has(n) ? 1.3 : .8));
      if (ni < .4 && !chuva) { const cor = ni > .2 || tarde > .3 ? '#2a1e28' : '#24242c'; bando(c, t, camL, n, Math.round((5 + (n % 3) * 2) * meio) + 1, tarde > .2 ? -1 : 1, 40 + (n % 4) * 8, cor, 8); if (meio === 1) bando(c, t + 20, camL, n + 7, 3, 1, 70, cor, 10); }
      if (tarde > 0) poeiraAr(c, t, Math.round(30 * meio * tarde), n + 11, 60, 214, 'rgba(255,214,140,.6)');
      if (MATO.has(n) && ni < .3 && !chuva) borboletas(c, t, Math.round(5 * meio), n + 3);
      if (ni > .5) { morcegos(c, t, Math.round((MATO.has(n) ? 5 : 3) * meio), n); if (!chuva) cadente(c, t, n); }
      if (RUA.has(n) && ni < .5 && meio === 1) mosca(c, t, n, 240, 196);
    } else {
      const fachos = ni < .5 ? (1 - ni * 2) : .25; poeiraAr(c, t, Math.round(40 * meio * fachos), n + 21, 30, 210, `rgba(255,244,214,${(.35 + .3 * fachos).toFixed(2)})`);
      if (meio === 1) { mosca(c, t, n, 180 + (n % 5) * 30, 120); if (n === 96 || n === 90) mosca(c, t + 3, n + 1, 360, 90); }
    }
    if (L && ni > .45 && meio === 1) mariposas(c, t, L, camL, cl((ni - .45) * 2)); }
  for (const [id, hd] of Object.entries(HD)) { const n = Number(id); if (INTER[n]) hd.interact = (hd.interact || []).concat(INTER[n]);
    const L = LAMP[n], draw0 = hd.draw || hd.extra, chave = hd.draw ? 'draw' : 'extra', luz0 = hd.draw ? hd.lights : hd.luzExtra, chaveLuz = hd.draw ? 'lights' : 'luzExtra';
    if (!draw0) continue;
    hd[chave] = (c, s, t, camL) => { draw0(c, s, t, camL); vidaFundo(c, s, t, camL, n, hd);
      if (L) { const k = acesa(n, s); cada(camL, L.passo, L.ini, 40, (sx, i) => luminaria(c, L, sx, k, t, i)); }
      if (NATUREZA.has(n) && (s?.night || 0) > .3) vagalumes(c, t, 18, n + 5, 120, 214, cl((s.night - .3) * 2));
      climaCena(c, s, t, camL, n, hd); };
    hd[chaveLuz] = (g, s, t, camL) => { if (luz0) { const ni = s?.night || 0, a0 = g.globalAlpha; g.globalAlpha = a0 * (n === 99 ? 1 : hd.fora ? .35 + .65 * ni : .6 + .4 * ni); try { luz0(g, s, t, camL); } finally { g.globalAlpha = a0; } } // luz própria da cena: forte de noite, discreta de dia
     
      if (L) { const k = acesa(n, s); if (k > .05) cada(camL, L.passo, L.ini, 80, (sx) => { const ox = L.tipo === 'lampiao' ? 6 : L.tipo === 'poste' ? 10 : 0, oy = L.tipo === 'lampiao' ? 8 : L.tipo === 'poste' ? 10 : 4; brilho(g, sx + ox, L.y + oy, L.tipo === 'tubo' ? 60 : 44, L.cor || '255,214,130', .5 * k); if (L.tipo === 'poste') for (let j = 0; j < 120; j += 4) R(g, sx + ox - j * .3, L.y + oy + j, j * .6, 4, `rgba(${L.cor || '255,220,150'},${(.06 * k - j * .0004 * k).toFixed(3)})`); }); }
      if (NATUREZA.has(n) && (s?.night || 0) > .3) vagalumes(g, t, 18, n + 5, 120, 214, cl((s.night - .3) * 2)); }; }

  window.OrigensHDb = { lab98, sede97, acesa, LAMP, INTER };
})();
