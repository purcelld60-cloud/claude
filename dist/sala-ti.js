/* Sala do TI do Colégio Adventista (Campanha 1, escola · cena 1)
   Funciona como as salas dos professores: chegue na porta "SALA DO TI" (no corredor, entre a entrada e a sala do
   Almiro), aperte E e converse com o Heyber, o técnico de TI (branco, careca lisa e brilhando como a do Almiro, forte, camisa vinho, calça jeans escura
   e aparelho nos dentes).
   - Lá dentro: servidor piscando, bancada com osciloscópio, ferro de solda e impressora 3D, roteador, drone, óculos
     de realidade virtual, ring light e o PC gamer com RGB, três monitores, teclado que acende e cadeira gamer.
   - Desafio "Monte o PC gamer": cinco perguntas de escolha (processador, cooler, memória, placa de vídeo e fonte).
     Cada acerto encaixa a peça no gabinete; no fim o PC liga com RGB.
   - Prêmio: o traje DA ROÇA GAMER no espelho (DarocaLook.ganhar('gamer')) e 200 de XP, uma vez só.
   Estado no save da campanha 1: q.tiAceito, q.tiFeito, q.tiPapo. Só aparência: não muda vida, dano nem dificuldade.
   Usa as salas da campanha 1 (WorldData.doors + enterRoom do game.js), do mesmo jeito que as casas da favela. */
(() => {
  'use strict';
  if (window.SalaTI) return;
  const CENA = 1, ID = 'sala_ti', PORTA_X = 744, FLOOR = 440, NOME = 'Sala do TI', NPC = 'Heyber · TI';

  /* ---------- Heyber (no desenhista detalhado dos personagens) ---------- */
  const HEIBER = { name: 'Heyber · TI', skin: '#f4d6c2', shade: '#d3ab92', build: 'strong', h: 1.02, top: '#6b1d2c', topKind: 'tee', sleeve: 'short', pants: '#1b2537', shoes: '#17181c', sole: '#e6e6e2', hair: { style: 'shiny', color: '#f4d6c2' }, braces: '#a9b9c9', mood: 'happy', pose: 'talk' };
  const registrar = () => { const CP = window.CampanhaPersonagens; if (!CP?.registrar) return false; CP.registrar('heyber', HEIBER, 'Técnico de TI (Colégio Adventista)'); return true; };
  if (!registrar()) addEventListener('DOMContentLoaded', registrar, { once: true });

  // porta na lista de salas do jogo (o WorldData vem congelado: troca por uma cópia com a porta nova, antes do game.js)
  const porPorta = () => {
    const W = window.WorldData; if (!W?.doors) return false;
    if (W.doors.some((d) => d.id === ID)) return true;
    try { window.WorldData = Object.freeze({ ...W, doors: Object.freeze([...W.doors, Object.freeze({ id: ID, scene: CENA, x: PORTA_X, label: 'SALA DO TI', width: 960, exitX: 90, teacherX: 610, ti: true })]) }); } catch (e) { return false; }
    return true;
  };
  if (!porPorta()) addEventListener('DOMContentLoaded', porPorta, { once: true });

  /* ---------- conversa ---------- */
  const fala = (name, text, actionLabel) => (actionLabel ? { name, text, actionLabel } : { name, text });
  const DR = 'Da Roça';
  // papo do Heyber depois do PC montado: anime e PC gamer (os animes citados são inventados para o jogo)
  const PAPOS = [
    () => [fala(NPC, 'Dublado ou legendado? Pensa bem, Da Roça. Essa resposta define uma amizade.'), fala(DR, 'Dublado, pra eu comer pipoca sem ler.'), fala(NPC, 'Respeito. Mas eu choro mais no legendado.')],
    () => [fala(NPC, 'Placa de vídeo boa é igual protagonista de anime: esquenta, faz barulho e no fim salva todo mundo.')],
    () => [fala(NPC, 'Botei water cooler no PC. Agora ele tá mais frio que vilão de anime no episódio do flashback.'), fala(DR, 'Aquele que chora no final?'), fala(NPC, 'Todo vilão chora no final, parça. É regra.')],
    () => [fala(NPC, 'Meu setup tem três monitores: um pro jogo, um pro anime e um pra fingir que eu tô trabalhando.')],
    () => [fala(NPC, 'Saiu temporada nova de Mecha Jegue Zero! Robô gigante em forma de jegue. Melhor coisa que já passou na TV.'), fala(DR, 'Meu tio tem um jegue de verdade lá na roça.'), fala(NPC, 'E ele vira robô?'), fala(DR, 'Só vira bicho quando vê cenoura.')],
    () => [fala(NPC, 'Por que todo PC gamer tem RGB? Simples: luz colorida dá mais quadros por segundo. Ciência do TI.'), fala(DR, 'Isso é verdade?'), fala(NPC, 'No meu coração é.')],
    () => [fala(NPC, 'Episódio de enchimento é igual atualização do sistema: ninguém pediu, demora uma hora e no fim nada mudou.')],
    () => [fala(NPC, 'Meu sonho é fazer um anime da roça: um caipira que ganha poder comendo cacau e grita o nome do golpe na lavoura.'), fala(DR, 'Esse caipira sou eu?'), fala(NPC, 'Você e a sua fome, parça.')],
    () => [fala(NPC, 'No Samurai do Cacau, o golpe final leva três episódios pra sair. Mas quando sai, o PC até esquenta junto.'), fala(DR, 'Três episódios? Eu já tinha colhido a roça inteira.')],
    () => [fala(NPC, 'Testei aquele jogo pesado no PC novo: ultra, 144 quadros e a ventoinha cantando a abertura do Shinobi do Sertão.'), fala(DR, 'Ventoinha cantando?'), fala(NPC, 'No ritmo, juro.')],
    () => [fala(NPC, 'Já tentou desligar e ligar de novo? Resolve noventa por cento da vida. Os outros dez é cabo solto.')],
    () => [fala(NPC, 'Meu aparelho brilha mais que o RGB? Brilha igual olho de protagonista na transformação. Segredo do TI.'), fala(DR, 'Dá pra ver do corredor, Heyber.')]
  ];
  function falar(id, q, api) {
    if (id !== ID || !q) return false;
    if (q.tiFeito) {
      const i = (Number(q.tiPapo) || 0) % PAPOS.length; q.tiPapo = i + 1;
      api?.say?.(PAPOS[i]()); api?.save?.(); return true;
    }
    if (!q.tiAceito) {
      api?.say?.([
        fala(NPC, 'Opa, Da Roça! Bem-vindo à sala do TI. Servidor, impressora 3D, pôster de anime na parede... e o meu xodó: o PC gamer da escola.'),
        fala(NPC, 'Chegaram as peças novas! Com esse PC eu rodo jogo no ultra e ainda assisto o episódio novo de Samurai do Cacau na outra tela.'),
        fala(DR, 'Samurai do Cacau? Aquele que grita o nome do golpe antes de bater?'),
        fala(NPC, 'Esse mesmo! Episódio de vinte minutos, quinze de grito. Obra-prima. Me ajuda a montar o PC? Se ligar, tem presente.'),
        fala(DR, 'Heyber, teu aparelho tá brilhando igual olho de protagonista na transformação.'),
        fala(NPC, 'É o poder do TI, parça. Bora montar?'),
        fala(DR, 'Bora! Modo protagonista ligado.', 'Montar o PC')
      ], () => { q.tiAceito = true; api?.save?.(); api?.desafio?.(); });
      return true;
    }
    api?.say?.([fala(NPC, 'Voltou! As peças tão na bancada esperando, igual eu esperando a segunda temporada. Bora terminar esse PC?', 'Montar o PC')], () => api?.desafio?.());
    return true;
  }
  // fim do desafio (chamado pelo game.js quando o minigame termina)
  function fim(res, q, api) {
    if (!res?.success) { api?.toast?.('O PC ficou pela metade. Fale com o Heyber para continuar.'); return; }
    if (q.tiFeito) { api?.say?.([fala(NPC, 'Montou de novo em tempo recorde! Foi mais rápido que arco de treino de anime.')]); return; }
    q.tiFeito = true;
    window.DarocaLook?.ganhar?.('gamer');
    api?.xp?.(200, 'side-ti');
    api?.say?.([
      fala(NPC, 'LIGOU! Olha esse RGB, parece cena de transformação no último episódio!'),
      fala(NPC, 'Agora roda tudo: jogo no ultra, 144 quadros por segundo e anime na segunda tela sem travar.'),
      fala(NPC, 'Separei um kit pra você: headset com luz, camisa de time, calça com listra neon e tênis que acende.'),
      fala(DR, 'DA ROÇA GAMER! Agora eu desço o morro com lag zero e música de abertura de anime.'),
      fala(NPC, 'Tá no espelho. Abre em INVENTÁRIO › ESPELHO e veste.', 'Pegar o kit')
    ], () => api?.toast?.('DA ROÇA GAMER no espelho! Abra em INVENTÁRIO › ESPELHO.'));
    api?.save?.();
  }

  /* ---------- desenho (pixels de arte 480 x 270, chão em y = 220, ampliado 2x) ---------- */
  const LW = 480, LH = 270, GY = 220;
  const hsh = (n) => { const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
  const R = (c, x, y, w, h, cor) => { c.fillStyle = cor; c.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
  const mk = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; return [cv, c]; };
  const hue = (h, l = 60, s = 95) => `hsl(${Math.round(((h % 360) + 360) % 360)},${s}%,${l}%)`;
  const disco = (c, x, y, r, cor) => { for (let yy = -r; yy <= r; yy++) { const w = Math.round(Math.sqrt(Math.max(0, r * r - yy * yy))); R(c, x - w, y + yy, w * 2 + 1, 1, cor); } };
  const anel = (c, x, y, r, cor, esp = 1) => { for (let a = 0; a < 40; a++) { const k = a / 40 * Math.PI * 2; R(c, x + Math.cos(k) * r - esp / 2, y + Math.sin(k) * r - esp / 2, esp, esp, cor); } };
  // luz macia em elipses (sem retângulo de brilho)
  const halo = (c, x, y, rx, ry, cor, a) => { c.save(); for (let i = 0; i < 4; i++) { const k = 1 - i * .22; c.globalAlpha = a * (.35 + i * .2); for (let yy = -ry * k; yy <= ry * k; yy += 2) { const w = Math.sqrt(Math.max(0, 1 - (yy / (ry * k)) ** 2)) * rx * k; R(c, x - w, y + yy, w * 2, 2, cor); } } c.restore(); };
  const brilho = (c, x, y, w, h, cor, a) => { c.save(); c.globalAlpha = a; R(c, x, y, w, h, cor); c.globalAlpha = a * .5; R(c, x - 3, y - 3, w + 6, h + 6, cor); c.restore(); };

  // ventoinha vista de frente: aro RGB e três pás girando
  function ventoinha(c, x, y, r, t, h0, vel = 9) {
    disco(c, x, y, r, '#0b0d12'); anel(c, x, y, r - .5, hue(h0 + t * 120), 1.4);
    for (let p = 0; p < 3; p++) { const a = t * vel + p * Math.PI * 2 / 3; for (let k = 1; k < r - 1; k++) R(c, x + Math.cos(a + k * .12) * k - .5, y + Math.sin(a + k * .12) * k - .5, 1.4, 1.4, '#3a3f52'); }
    disco(c, x, y, 1, '#5a6078');
  }

  function salaFixa(c) {
    // parede escura de sala técnica, com painéis
    R(c, 0, 0, LW, GY, '#1c2234');
    for (let i = 0; i < 700; i++) R(c, hsh(i) * LW, 16 + hsh(i + .37) * (GY - 16), 1, 1, i % 2 ? '#20273b' : '#192030');
    for (let x = 12; x < LW; x += 36) { R(c, x, 16, 1, GY - 22, '#242c42'); R(c, x + 1, 16, 1, GY - 22, '#161b29'); }
    // forro com placas e o trilho da fita de LED
    R(c, 0, 0, LW, 12, '#10131d'); for (let x = 4; x < LW; x += 40) { R(c, x, 2, 32, 7, '#161a27'); R(c, x, 2, 32, 1, '#1d2232'); }
    R(c, 0, 12, LW, 3, '#0a0c13');
    // rodapé e piso elevado de data center (placas com furinhos)
    R(c, 0, GY - 6, LW, 6, '#141927'); R(c, 0, GY - 6, LW, 1, '#2c3550');
    R(c, 0, GY, LW, LH - GY, '#283042');
    for (let y = GY, r = 0; y < LH; y += 10 + r * 2, r++) { R(c, 0, y, LW, 1, '#1a1f2d'); const passo = 30 + r * 6; for (let x = (r % 2) * passo / 2; x < LW; x += passo) { R(c, x, y, 1, 10 + r * 2, '#1d2332'); if (hsh(x + r * 7) > .55) for (let a = 0; a < 3; a++) for (let b = 0; b < 2; b++) R(c, x + 6 + a * 5, y + 3 + b * 4, 1, 1, '#1a1f2c'); } }
    R(c, 0, GY, LW, 1, '#3a4560');
    // calha de cabos no chão, do servidor até a mesa gamer
    R(c, 60, GY + 6, 400, 5, '#1a1e2a'); R(c, 60, GY + 6, 400, 1, '#343c52'); for (let x = 64; x < 456; x += 3) R(c, x, GY + 8, 2, 2, ['#3a7ad0', '#e8c24a', '#d8504a', '#5ab86a'][Math.floor(x / 3) % 4]);

    // porta de saída (esquerda) com placa verde
    R(c, 12, 118, 46, 102, '#3a4256'); R(c, 15, 121, 40, 99, '#2a3145'); R(c, 18, 126, 34, 92, '#323a50'); R(c, 22, 132, 26, 20, '#0d1220'); R(c, 23, 133, 24, 2, '#3a4a6a'); R(c, 44, 172, 4, 3, '#c8ccd4');
    R(c, 16, 104, 38, 11, '#0a0c12'); R(c, 17, 105, 36, 9, '#1c8a4c'); R(c, 20, 108, 6, 3, '#e8fff0'); R(c, 20, 107, 2, 5, '#e8fff0');

    // rack de servidores
    R(c, 64, 60, 50, 160, '#07090e'); R(c, 66, 62, 46, 156, '#1a1f2c'); R(c, 66, 62, 46, 2, '#3a4258'); R(c, 66, 62, 2, 156, '#2a3044');
    for (let u = 0; u < 13; u++) { const y = 68 + u * 11; R(c, 70, y, 38, 9, '#10131b'); R(c, 70, y, 38, 1, '#2c3346'); for (let v = 0; v < 6; v++) R(c, 84 + v * 3, y + 3, 2, 4, '#1c2130'); R(c, 72, y + 2, 8, 1, '#3a4258'); }
    // cabos coloridos saindo do patch panel
    for (let i = 0; i < 8; i++) { const x = 72 + i * 4.5, cor = ['#3a7ad0', '#e8c24a', '#d8504a', '#5ab86a', '#b87ad8', '#3ae8ff', '#e8823a', '#f2f2ee'][i]; for (let k = 0; k < 14; k++) R(c, x + Math.sin(k / 14 * Math.PI) * 3, 80 + k, 1, 1, cor); }
    R(c, 66, 214, 46, 4, '#0c0f16');

    // quadro branco com o desenho da rede da escola
    R(c, 124, 30, 86, 62, '#9aa0ac'); R(c, 126, 32, 82, 58, '#eef1f4'); R(c, 126, 32, 82, 1, '#ffffff'); R(c, 130, 92, 74, 3, '#7a808c');
    for (const [x, y] of [[164, 40], [140, 62], [164, 62], [188, 62], [140, 80], [188, 80]]) { R(c, x - 6, y - 4, 13, 8, '#3a6ad0'); R(c, x - 5, y - 3, 11, 6, '#eef1f4'); }
    for (const [x0, y0, x1, y1] of [[164, 44, 140, 58], [164, 44, 164, 58], [164, 44, 188, 58], [140, 66, 140, 76], [188, 66, 188, 76]]) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let k = 0; k <= n; k++) R(c, x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, 1, 1, '#3a6ad0'); }
    R(c, 196, 36, 8, 1, '#d8504a'); R(c, 199, 33, 2, 7, '#d8504a'); // "+" vermelho de quem anota tudo
    R(c, 134, 93, 6, 2, '#3a6ad0'); R(c, 142, 93, 6, 2, '#d8504a'); R(c, 150, 93, 6, 2, '#1a1a1e');

    // prateleira: roteador, drone, óculos de realidade virtual e a caixa de cabos
    R(c, 122, 116, 116, 4, '#4a3a2c'); R(c, 122, 116, 116, 1, '#6a5440'); R(c, 128, 120, 3, 6, '#2a2f3e'); R(c, 228, 120, 3, 6, '#2a2f3e');
    R(c, 128, 108, 24, 8, '#0f1118'); R(c, 129, 108, 22, 1, '#2c3346'); for (const x of [131, 140, 149]) R(c, x, 96, 1, 12, '#20242f');
    R(c, 160, 111, 26, 3, '#3a3f4e'); R(c, 170, 109, 6, 4, '#2a2f3e'); for (const x of [158, 184]) { R(c, x - 3, 109, 8, 1, '#5a6078'); R(c, x, 110, 1, 2, '#3a3f4e'); }
    R(c, 194, 109, 20, 7, '#e8e8ee'); R(c, 195, 110, 18, 4, '#1a1c24'); R(c, 196, 111, 6, 2, '#3a4a6a'); R(c, 206, 111, 6, 2, '#3a4a6a'); R(c, 192, 111, 2, 3, '#1a1c24'); R(c, 214, 111, 2, 3, '#1a1c24');
    R(c, 218, 101, 17, 15, '#b8905a'); R(c, 218, 101, 17, 2, '#d8b07a'); R(c, 220, 106, 13, 3, '#f2ecd8'); for (let k = 0; k < 5; k++) R(c, 221 + k * 2, 98 - (k % 2) * 2, 1, 4, ['#3a7ad0', '#d8504a', '#e8c24a', '#5ab86a', '#f2f2ee'][k]);

    // bancada de eletrônica
    R(c, 116, 172, 124, 5, '#3a2e24'); R(c, 116, 172, 124, 2, '#7a6450'); R(c, 120, 177, 4, GY - 177, '#2a2018'); R(c, 232, 177, 4, GY - 177, '#2a2018'); R(c, 124, 200, 108, 3, '#3a2e24');
    R(c, 128, 188, 26, 12, '#b83a32'); R(c, 128, 188, 26, 2, '#d85a4a'); R(c, 138, 185, 6, 3, '#2a2a2e'); // caixa de ferramentas
    R(c, 168, 180, 30, 20, '#2a2f3e'); R(c, 169, 181, 28, 18, '#1a1e28'); R(c, 172, 184, 12, 10, '#1e4a34'); for (let k = 0; k < 4; k++) R(c, 186, 184 + k * 3, 8, 1, '#3a4258'); // gabinete velho aberto
    R(c, 206, 190, 22, 10, '#3a4258'); R(c, 208, 192, 18, 6, '#1a1e28'); // estabilizador
    // osciloscópio
    R(c, 124, 152, 26, 20, '#9a968c'); R(c, 125, 153, 24, 18, '#c8c4b8'); R(c, 127, 155, 14, 11, '#0a1a12'); for (const y of [156, 160, 164]) R(c, 144, y, 3, 2, '#3a3a40'); R(c, 127, 167, 14, 2, '#8a867c');
    // estação de solda com o ferro no suporte
    R(c, 152, 164, 13, 8, '#2a2d36'); R(c, 154, 166, 6, 3, '#d8504a'); R(c, 161, 166, 2, 2, '#5ab86a');
    for (let k = 0; k < 12; k++) R(c, 162 + k * .6, 152 + k, 2, 1, k < 8 ? '#2a2a30' : '#c8ccd4');
    // placa de circuito verde com chips
    R(c, 168, 167, 24, 5, '#1e6a3a'); R(c, 168, 167, 24, 1, '#3a9a5a'); for (const x of [171, 178, 185]) R(c, x, 168, 4, 3, '#14161c'); R(c, 189, 168, 2, 2, '#e8c24a');
    // lupa com lâmpada articulada
    for (let k = 0; k < 18; k++) R(c, 196 - k * .4, 170 - k, 1, 1, '#5a6078'); R(c, 186, 146, 14, 7, '#3a3f4e'); R(c, 188, 152, 10, 2, '#cfe8f4');
    // impressora 3D
    R(c, 202, 134, 32, 38, '#14161e'); R(c, 203, 135, 2, 36, '#3a3f52'); R(c, 231, 135, 2, 36, '#3a3f52'); R(c, 203, 135, 30, 2, '#3a3f52'); R(c, 205, 166, 26, 3, '#2a2f3e'); R(c, 206, 165, 24, 1, '#8a96a4'); R(c, 225, 169, 7, 3, '#0a1a2a');
    R(c, 236, 140, 4, 14, '#e8c24a'); R(c, 237, 141, 2, 12, '#f2d870'); // carretel de filamento amarelo

    // pôster "Já tentou reiniciar?"
    R(c, 246, 34, 30, 40, '#1a1a1e'); R(c, 247, 35, 28, 38, '#f2d24a'); for (let a = 0; a < 26; a++) { const k = -1.1 + a / 26 * 5.4; R(c, 261 + Math.cos(k) * 7, 50 + Math.sin(k) * 7, 2, 2, '#1a1a1e'); } R(c, 260, 41, 2, 9, '#1a1a1e');
    // pôster de anime inventado (SAMURAI DO CACAU, citado pelo Heyber): pôr do sol, linhas de velocidade, herói de faixa vermelha e espada
    { const X = 342, Y = 16;
      R(c, X, Y, 30, 42, '#0a0a10'); const ceu = ['#22124a', '#2e1658', '#3e1a62', '#561e68', '#76266a', '#9a3264', '#c44a52', '#e8743a', '#f29a3a'];
      for (let y = 0; y < 32; y++) R(c, X + 1, Y + 1 + y, 28, 1, ceu[Math.min(ceu.length - 1, Math.floor(y / 3.6))]);
      for (let y = 0; y < 9; y++) { const w = Math.round(Math.sqrt(Math.max(0, 1 - ((y - 8) / 8) ** 2)) * 8); R(c, X + 15 - w, Y + 24 + y, w * 2, 1, y % 3 === 1 ? '#f2a03a' : '#ffd86a'); }
      for (const [x0, y0, n] of [[3, 6, 7], [24, 4, 6], [4, 20, 5], [25, 18, 5], [2, 13, 4], [26, 11, 3]]) for (let k = 0; k < n; k++) R(c, X + x0 + (x0 < 15 ? k : -k), Y + y0 + k, 1, 1, '#f2e6ff');
      for (let k = 0; k < 24; k++) R(c, X + 4 + k, Y + 30 - k, 1, 1, k < 5 ? '#c0392b' : k < 6 ? '#e8c24a' : '#dce4f0'); // espada atravessada
      R(c, X + 9, Y + 23, 13, 10, '#1c1c34'); R(c, X + 7, Y + 26, 17, 7, '#24244a'); R(c, X + 13, Y + 23, 5, 3, '#f2c8a0'); R(c, X + 14, Y + 26, 3, 5, '#c0392b'); // ombros, pescoço e gola
      R(c, X + 10, Y + 12, 11, 11, '#f2c8a0'); R(c, X + 10, Y + 20, 11, 3, '#e0a882'); R(c, X + 10, Y + 12, 11, 2, '#d83a3a'); R(c, X + 21, Y + 13, 4, 1, '#d83a3a'); R(c, X + 22, Y + 14, 3, 1, '#a82a2a'); // rosto e faixa
      for (const [x, y, w, h] of [[9, 6, 13, 6], [8, 8, 2, 6], [21, 8, 2, 5], [11, 4, 2, 2], [15, 3, 2, 3], [19, 4, 2, 2], [7, 7, 2, 2], [22, 6, 2, 2]]) R(c, X + x, Y + y, w, h, '#14142a'); // cabelo espetado
      for (const ex of [11, 17]) { R(c, X + ex, Y + 15, 3, 4, '#ffffff'); R(c, X + ex + 1, Y + 16, 2, 3, '#3a2ad8'); R(c, X + ex + 1, Y + 16, 1, 1, '#ffffff'); R(c, X + ex, Y + 14, 3, 1, '#14142a'); }
      R(c, X + 14, Y + 20, 3, 1, '#8a3a3a'); R(c, X + 1, Y + 33, 28, 8, '#0c0c18'); R(c, X + 1, Y + 33, 28, 1, '#e8c24a');
    }
    // ring light com celular no tripé
    for (const dx of [-6, 0, 6]) for (let k = 0; k < 64; k++) R(c, 262 + dx * k / 64, 154 + k, 1, 1, '#2a2f3e'); R(c, 261, 124, 2, 32, '#2a2f3e');
    // espuma acústica atrás do Heyber
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = 286 + i * 11, y = 38 + j * 11, a = (i + j) % 2; R(c, x, y, 10, 10, a ? '#262c3c' : '#2e3446'); R(c, x + 2, y + 2, 6, 6, a ? '#30374a' : '#262c3c'); R(c, x + 4, y + 4, 2, 2, '#3a4258'); }

    // mesa gamer
    R(c, 330, 178, 150, 5, '#0d0f16'); R(c, 330, 178, 150, 1, '#2c3346'); R(c, 336, 183, 5, GY - 183, '#0b0d13'); R(c, 470, 183, 5, GY - 183, '#0b0d13'); R(c, 336, 205, 139, 2, '#0b0d13');
    R(c, 352, 175, 82, 3, '#08090e'); // mouse pad comprido
    // braços e bases dos monitores
    R(c, 349, 158, 3, 18, '#1a1c24'); R(c, 344, 174, 13, 2, '#1a1c24'); R(c, 389, 160, 4, 16, '#1a1c24'); R(c, 382, 174, 18, 2, '#1a1c24'); R(c, 430, 158, 3, 18, '#1a1c24'); R(c, 425, 174, 13, 2, '#1a1c24');
    // molduras dos três monitores
    R(c, 333, 131, 35, 28, '#08090d'); R(c, 368, 122, 48, 39, '#08090d'); R(c, 416, 131, 34, 28, '#08090d');
    // gabinete do PC gamer (vidro lateral, ventoinhas desenhadas ao vivo)
    R(c, 450, 116, 30, 62, '#05060a'); R(c, 451, 117, 28, 60, '#12141c'); R(c, 453, 120, 18, 54, '#0a0c12'); R(c, 453, 120, 18, 1, '#3a4258'); R(c, 471, 118, 1, 58, '#2a2f3e'); R(c, 452, 177, 4, 2, '#05060a'); R(c, 474, 177, 4, 2, '#05060a');
    // suporte de headset e latinha
    R(c, 456, 170, 2, 8, '#2a2f3e'); R(c, 336, 164, 2, 14, '#2a2f3e'); R(c, 333, 176, 8, 2, '#2a2f3e');
    R(c, 418, 169, 5, 8, '#3a7ad0'); R(c, 418, 169, 5, 1, '#c8ccd4'); R(c, 419, 172, 3, 2, '#f2f2ee');
    // cadeira gamer de lado
    R(c, 424, 146, 10, 52, '#0c0d12'); R(c, 425, 147, 8, 50, '#c22a3a'); R(c, 427, 150, 4, 44, '#1a1b22'); R(c, 426, 152, 6, 4, '#f2f2ee');
    R(c, 398, 194, 36, 7, '#0c0d12'); R(c, 399, 195, 34, 5, '#1a1b22'); R(c, 399, 195, 34, 1, '#c22a3a'); R(c, 404, 186, 16, 3, '#1a1b22'); R(c, 404, 186, 2, 9, '#1a1b22');
    R(c, 415, 201, 3, 12, '#2a2b32'); R(c, 400, 213, 34, 3, '#2a2b32'); for (const x of [400, 415, 431]) disco(c, x, 217, 2, '#0c0d12');
  }

  function salaAnim(c, t) {
    // fita de LED no forro: arco-íris andando
    for (let x = 0; x < LW; x += 3) R(c, x, 13, 3, 1, hue(x * 1.4 - t * 90));
    c.save(); for (let x = 0; x < LW; x += 12) { c.globalAlpha = .1; R(c, x, 15, 12, 3, hue(x * 1.4 - t * 90)); c.globalAlpha = .05; R(c, x + 2, 18, 8, 4, hue(x * 1.4 - t * 90)); } c.restore();
    // ponto de Wi-Fi no teto e projetor
    disco(c, 300, 16, 4, '#d8dce4'); R(c, 299, 18, 3, 1, Math.sin(t * 3) > 0 ? '#3ae8ff' : '#1a4a5a');
    R(c, 150, 14, 14, 6, '#2a2f3e'); R(c, 146, 16, 4, 3, '#3a3f52'); R(c, 160, 16, 2, 2, '#d8504a');
    // luz verde da saída
    brilho(c, 17, 105, 36, 9, '#3ae88a', .12 + .04 * Math.sin(t * 2));
    // servidor: luzes piscando
    for (let u = 0; u < 13; u++) for (let k = 0; k < 4; k++) { const on = hsh(u * 13 + k * 7 + Math.floor(t * (3 + (u % 3)))) > .45; R(c, 99 + k * 2, 70 + u * 11, 1, 1, on ? (k === 3 && u % 5 === 2 ? '#f2a83a' : '#4af27a') : '#143a22'); }
    // roteador: antenas e luzes
    for (let k = 0; k < 4; k++) R(c, 132 + k * 4, 112, 2, 1, hsh(k + Math.floor(t * 6)) > .4 ? '#4af27a' : '#14301e');
    // drone com as hélices girando
    for (const x of [158, 184]) { const w = Math.abs(Math.cos(t * 30 + x)) * 4 + 1; R(c, x - w, 108, w * 2 + 1, 1, '#8a96a4'); }
    R(c, 172, 110, 2, 1, Math.sin(t * 4) > 0 ? '#d8504a' : '#3a1a1a');
    // osciloscópio com a onda andando
    for (let x = 0; x < 14; x++) R(c, 127 + x, 160 + Math.round(Math.sin(x * .9 - t * 8) * 3), 1, 1, '#5aff8a');
    // fumacinha da solda
    for (let i = 0; i < 3; i++) { const k = (t * .7 + i / 3) % 1; c.globalAlpha = (1 - k) * .45; R(c, 169 + Math.sin(t * 2 + i) * 2 + k * 2, 162 - k * 22, 2, 2, '#c8ccd4'); } c.globalAlpha = 1;
    R(c, 189, 168, 2, 2, Math.sin(t * 5) > 0 ? '#e8c24a' : '#5a4a1a'); // LED da plaquinha
    brilho(c, 188, 152, 10, 2, '#fff4c8', .25); // luz da lupa
    // impressora 3D: o bico anda e o chapeuzinho de palha vai subindo
    const ciclo = (t / 14) % 1, alt = Math.floor(ciclo * 9), bx = 210 + (Math.sin(t * 5) * .5 + .5) * 16;
    R(c, 204, 142 + 8 - alt, 28, 2, '#3a3f52'); R(c, bx - 2, 140 + 8 - alt, 6, 6, '#e8e8ee'); R(c, bx, 146 + 8 - alt, 2, 2, '#e8823a');
    for (let k = 0; k < alt; k++) { const w = k < 2 ? 14 : 7; R(c, 218 - w / 2, 164 - k, w, 1, k % 2 ? '#d8b04a' : '#e8c86a'); }
    R(c, 226, 170, 1, 1, Math.sin(t * 6) > 0 ? '#5ab86a' : '#1a3a1a');
    // ring light acesa e celular gravando
    anel(c, 262, 113, 11, '#fff8e8', 2); anel(c, 262, 113, 9, '#f2ecd8', 1); R(c, 259, 106, 7, 13, '#1a1c24'); R(c, 260, 107, 5, 11, '#2a3a5a'); R(c, 261, 108, 1, 1, Math.sin(t * 3) > 0 ? '#d8504a' : '#2a3a5a');
    c.save(); c.globalAlpha = .06; disco(c, 262, 113, 22, '#fff8e8'); c.restore();
    // luz atrás dos monitores (cor que muda devagar)
    const hb = t * 25;
    halo(c, 390, 142, 70, 34, hue(hb, 55), .22);
    // letreiro neon (os textos vêm depois, por cima, na tela grande)
    const pisca = hsh(Math.floor(t * 7)) > .06 ? 1 : .35;
    halo(c, 396, 76, 56, 20, '#ff3ad0', .16 * pisca);
    // monitores
    R(c, 335, 133, 31, 24, '#06101a'); for (let i = 0; i < 8; i++) { const y = 135 + ((i * 3 + Math.floor(t * 6)) % 22); R(c, 337 + (i % 3) * 3, y, 6 + hsh(i) * 14, 1, i % 4 ? '#3ad87a' : '#d8c24a'); } // código
    R(c, 370, 124, 44, 35, '#5ab0e8'); R(c, 370, 146, 44, 13, '#4a8a3a'); for (let x = 0; x < 44; x += 6) R(c, 370 + ((x - t * 30) % 44 + 44) % 44, 146, 3, 1, '#6aba4a'); // jogo: céu e grama correndo
    for (let i = 0; i < 3; i++) { const x = 370 + ((i * 18 - t * 26) % 44 + 44) % 44; R(c, x, 128 + i * 5, 6, 2, '#f2f8ff'); }
    { const ox = 370 + ((30 - t * 30) % 44 + 44) % 44; R(c, ox, 140, 3, 6, '#7a4a2a'); } // toco no caminho
    { const pulo = Math.max(0, Math.sin(t * 3.5)) * 8, px = 382; R(c, px, 140 - pulo, 5, 6, '#dc8c47'); R(c, px - 1, 137 - pulo, 7, 2, '#e8c86a'); R(c, px + 1, 135 - pulo, 3, 2, '#e8c86a'); R(c, px, 146 - pulo, 2, 1, '#455b62'); R(c, px + 3, 146 - pulo, 2, 1, '#455b62'); } // bonequinho de chapéu pulando
    R(c, 418, 133, 30, 24, '#120c1c'); R(c, 420, 135, 3, 3, Math.sin(t * 4) > 0 ? '#f23a4a' : '#5a1a22'); R(c, 424, 135, 12, 3, '#3a2a4a'); for (let i = 0; i < 5; i++) R(c, 420, 141 + i * 3, 10 + hsh(i + Math.floor(t)) * 16, 1, ['#b87ad8', '#3ae8ff', '#f2e27a', '#5ab86a', '#ff8ab0'][i]); // transmissão ao vivo
    for (let i = 0; i < 3; i++) { const k = (t * .6 + i / 3) % 1; R(c, 442, 154 - k * 18, 2, 2, '#ff5a8a'); }
    // teclado com onda de RGB e mouse aceso
    R(c, 360, 172, 46, 5, '#0b0c11'); for (let col = 0; col < 15; col++) for (let row = 0; row < 2; row++) R(c, 361 + col * 3, 173 + row * 2, 2, 1, hue(col * 22 - t * 160));
    R(c, 412, 172, 5, 5, '#0b0c11'); R(c, 413, 173, 3, 1, hue(-t * 160)); R(c, 412, 176, 5, 1, hue(40 - t * 160, 50));
    // headset no suporte com as conchas acesas
    R(c, 333, 158, 10, 3, '#1a1c24'); R(c, 331, 160, 3, 7, '#1a1c24'); R(c, 341, 160, 3, 7, '#1a1c24'); R(c, 331, 163, 3, 3, hue(t * 120)); R(c, 341, 163, 3, 3, hue(t * 120));
    // PC gamer: ventoinhas, placa de vídeo, memórias e a luz da frente
    for (let i = 0; i < 3; i++) ventoinha(c, 462, 130 + i * 15, 6, t, i * 60);
    R(c, 454, 163, 16, 4, '#1a1e28'); R(c, 454, 166, 16, 1, hue(t * 120 + 180));
    for (let k = 0; k < 3; k++) R(c, 455 + k * 2, 156, 1, 5, hue(t * 160 + k * 40));
    for (let y = 120; y < 176; y += 2) R(c, 473, y, 4, 2, hue(y * 6 - t * 140));
    halo(c, 464, 148, 22, 36, hue(t * 120), .2);
    // borda da mesa com fita de LED
    for (let x = 330; x < 480; x += 3) R(c, x, 182, 3, 1, hue(x * 2 - t * 90));
    halo(c, 405, 188, 76, 9, hue(t * 40, 55), .14);
  }

  // escurece as pontas em degradê de pixel (igual às casas da favela)
  function vinheta(c) {
    for (let i = 0; i < 10; i++) { const a = Math.pow(1 - i / 10, 1.6) * .8, x = i * 4; c.globalAlpha = a; R(c, x, 0, 4, LH, '#000'); R(c, LW - x - 4, 0, 4, LH, '#000'); }
    for (let i = 0; i < 5; i++) { c.globalAlpha = (1 - i / 5) * .5; R(c, 0, LH - 5 - i * 4, LW, 4, '#000'); }
    c.globalAlpha = 1;
  }

  let fixo = null, tela = null, tctx = null;
  function base(t) {
    if (!fixo) { const [cv, c] = mk(LW, LH); salaFixa(c); fixo = cv; }
    if (!tela) [tela, tctx] = mk(LW, LH);
    tctx.globalAlpha = 1; tctx.clearRect(0, 0, LW, LH); tctx.drawImage(fixo, 0, 0); salaAnim(tctx, t); vinheta(tctx);
    return tela;
  }
  function textoNeon(ctx, txt, x, y, cor, tam, a = 1) {
    ctx.save(); ctx.globalAlpha = a; ctx.font = tam + 'px Pixel, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = cor; ctx.globalAlpha = a * .35; for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) ctx.fillText(txt, x + dx, y + dy);
    ctx.globalAlpha = a; ctx.fillStyle = '#ffffff'; ctx.fillText(txt, x, y + 1); ctx.fillStyle = cor; ctx.fillText(txt, x, y); ctx.restore();
  }
  function desenhar(ctx, id, t) {
    if (id !== ID) return false; t = Number(t) || 0;
    ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(base(t), 0, 0, LW * 2, LH * 2);
    const pisca = hsh(Math.floor(t * 7)) > .06 ? 1 : .35;
    textoNeon(ctx, 'SEM WI-FI,', 792, 132, '#ff5ae0', 16, pisca); textoNeon(ctx, 'SEM RESENHA', 792, 166, '#3ae8ff', 16, pisca);
    ctx.font = '8px Pixel, monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#1a1a1e'; ctx.fillText('JÁ TENTOU', 522, 128); ctx.fillText('REINICIAR?', 522, 140);
    ctx.font = '6px Pixel, monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffd86a'; ctx.fillText('SAMURAI', 714, 106); ctx.fillText('DO CACAU', 714, 114);
    ctx.fillStyle = '#eafff2'; ctx.fillText('SAÍDA', 76, 220);
    ctx.fillStyle = '#3a6ad0'; ctx.fillText('REDE DO COLÉGIO', 334, 176);
    ctx.fillStyle = '#5a4a30'; ctx.fillText('CABOS', 452, 216);
    ctx.restore();
    return true;
  }

  // porta no corredor da escola: placa acesa, vidro com a luz colorida lá de dentro e fita de LED no batente
  function portas(ctx, cena, t) {
    if (Number(cena) !== CENA) return; t = Number(t) || 0; const x = PORTA_X;
    const P = (xx, y, w, h, cor) => { ctx.fillStyle = cor; ctx.fillRect(Math.round(xx), Math.round(y), w, h); };
    ctx.save();
    P(x - 55, 267, 110, 168, '#1a1e2a'); P(x - 51, 271, 102, 161, '#2c3346');
    let k = 0; for (let y = 271; y < 432; y += 6, k++) { P(x - 51, y, 3, 6, hue(k * 14 - t * 120)); P(x + 48, y, 3, 6, hue(k * 14 - t * 120 + 180)); }
    for (let xx = x - 48, j = 0; xx < x + 48; xx += 6, j++) P(xx, 271, 6, 3, hue(j * 14 - t * 120 + 90));
    P(x - 44, 280, 88, 152, '#1c2130'); P(x - 44, 280, 88, 2, '#3a4258'); P(x - 44, 280, 2, 152, '#2a3044');
    P(x - 33, 293, 66, 58, '#0b0e18'); P(x - 30, 296, 60, 52, '#101626');
    for (let i = 0; i < 5; i++) { ctx.globalAlpha = .55; P(x - 30, 296 + i * 10, 60, 10, hue(i * 30 + t * 60, 45)); }
    ctx.globalAlpha = 1; for (let i = 0; i < 6; i++) P(x - 26 + i * 9, 336, 2, 2, hsh(i + Math.floor(t * 4)) > .4 ? '#4af27a' : '#14301e');
    for (let kk = 0; kk < 22; kk++) { ctx.globalAlpha = .3; P(x - 24 + Math.round((22 - kk) * .4), 298 + kk * 2, 3, 2, '#ffffff'); } ctx.globalAlpha = 1;
    P(x + 28, 384, 6, 6, '#c8ccd4'); P(x + 27, 383, 8, 2, '#8a96a4');
    P(x - 26, 360, 52, 14, '#f2d24a'); P(x - 25, 361, 50, 12, '#1a1a1e'); // adesivo
    P(x - 48, 428, 96, 7, '#283042'); P(x - 46, 429, 92, 2, '#3a4560');
    ctx.globalAlpha = .18; P(x - 58, 433, 116, 2, hue(t * 60)); P(x - 46, 435, 92, 2, hue(t * 60)); P(x - 30, 437, 60, 2, hue(t * 60)); ctx.globalAlpha = 1; // luz colorida escapando por baixo da porta
    // placa da sala, igual às dos professores, mas acesa
    P(x - 78, 237, 156, 28, '#0e1220'); P(x - 75, 240, 150, 22, '#151b2e'); P(x - 75, 240, 150, 2, hue(t * 80)); P(x - 75, 260, 150, 2, hue(t * 80 + 180));
    for (let a = 0; a < 3; a++) { ctx.globalAlpha = Math.sin(t * 3 - a) > -.2 ? 1 : .3; const r = 3 + a * 3; for (let s = -4; s <= 4; s++) { const ang = -Math.PI / 2 + s * .18; P(x - 58 + Math.cos(ang) * r, 256 + Math.sin(ang) * r, 2, 2, '#3ae8ff'); } } ctx.globalAlpha = 1;
    ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#3ae8ff'; ctx.globalAlpha = .4; ctx.fillText('SALA · TI', x + 9, 250); ctx.fillText('SALA · TI', x + 7, 252); ctx.globalAlpha = 1; ctx.fillStyle = '#eaffff'; ctx.fillText('SALA · TI', x + 8, 251);
    ctx.font = 'bold 7px monospace'; ctx.fillStyle = '#f2d24a'; ctx.fillText('NÃO DESLIGUE', x, 365); ctx.fillText('O SERVIDOR!', x, 372);
    ctx.restore();
  }

  /* ---------- desafio: monte o PC gamer ---------- */
  const PECAS = [
    { slot: 'cpu', prompt: 'Primeiro o cérebro do PC! Qual peça encaixa nesse soquete quadrado da placa-mãe?', choices: ['PROCESSADOR', 'PEN DRIVE', 'CAIXA DE SOM'], answer: 0 },
    { slot: 'cooler', prompt: 'O processador esquenta mais que chapa de pastel. O que vai em cima dele?', choices: ['WEBCAM', 'COOLER', 'IMPRESSORA'], answer: 1 },
    { slot: 'ram', prompt: 'Pra abrir trezentas abas e o jogo junto sem travar, o que vai nesses slots compridos?', choices: ['CONTROLE', 'MOUSEPAD', 'MEMÓRIA RAM'], answer: 2 },
    { slot: 'gpu', prompt: 'Agora o slot grandão: qual peça deixa o jogo liso e bonito?', choices: ['PLACA DE VÍDEO', 'ROTEADOR', 'TECLADO'], answer: 0 },
    { slot: 'fonte', prompt: 'Falta energia pra tudo isso! O que vai lá embaixo do gabinete?', choices: ['HEADSET', 'FONTE', 'MICROFONE'], answer: 1 }
  ];
  const ACERTOS = ['ENCAIXOU! Clique perfeito.', 'Isso! Subiu de nível igual protagonista de anime.', 'Boa! Mais uma peça no lugar.', 'Certinho! Nem precisou de manual.'];
  const ERROS = ['Heyber: kkkk errou, parça! Essa peça nem cabe aí. ', 'Heyber: aí o PC dá tela azul! Tenta outra. ', 'Heyber: quase! Olha o formato do encaixe. '];
  const LIGA = 2.2;
  function criar(options = {}) { return { kind: 'ti', options, time: 0, done: false, success: false, cancelled: false, score: 0, correct: 0, attempts: 0, erros: 0, phase: 'question', phaseTime: 0, cooldown: 0, feedback: '', feedbackGood: true, selected: null, encaixe: -1, encT: 0 }; }
  function atualizar(s, dt) {
    if (!s || s.done) return; dt = Math.max(0, Number(dt) || 0); s.time += dt; s.phaseTime += dt; s.cooldown = Math.max(0, s.cooldown - dt); s.encT += dt;
    if (s.phase === 'feedback' && s.phaseTime >= .7) { if (s.correct >= PECAS.length) { s.phase = 'ligando'; s.phaseTime = 0; s.feedback = 'Ligando... o RGB acordou!'; } else { s.phase = 'question'; s.phaseTime = 0; s.feedback = ''; s.selected = null; } }
    else if (s.phase === 'ligando' && s.phaseTime >= LIGA) { s.done = true; s.success = true; s.phase = 'complete'; s.feedback = 'PC GAMER MONTADO!'; }
  }
  function responder(s, v) {
    if (!s || s.done || s.cooldown > 0 || s.phase !== 'question') return false;
    const a = Number(v), p = PECAS[s.correct]; if (!p || !Number.isInteger(a) || a < 0 || a > 2) return false;
    s.attempts++; s.selected = a; s.cooldown = .25;
    if (a === p.answer) { s.correct++; s.score = s.correct; s.phase = 'feedback'; s.phaseTime = 0; s.feedbackGood = true; s.feedback = ACERTOS[(s.correct - 1) % ACERTOS.length]; s.encaixe = s.correct - 1; s.encT = 0; }
    else { s.erros++; s.feedbackGood = false; s.feedback = ERROS[s.erros % ERROS.length] + p.prompt; }
    return true;
  }
  function ver(s) {
    const p = PECAS[Math.min(s.correct, PECAS.length - 1)];
    return { title: 'MONTE O PC GAMER · HEIBER', text: s.feedback || p.prompt, scoreLabel: `${s.correct} / ${PECAS.length} peças · ${s.attempts} tentativas`, actionLabel: s.phase === 'ligando' ? 'LIGANDO…' : s.phase === 'complete' ? 'LIGOU!' : '', choices: s.phase === 'ligando' || s.phase === 'complete' ? null : p.choices.map((label, value) => ({ label, value, disabled: s.phase !== 'question' })) };
  }
  function cancelar(s) { if (!s || s.done) return; s.done = true; s.success = false; s.cancelled = true; s.phase = 'cancelled'; }

  // gabinete aberto no meio da tela (pixels de arte 480 x 270)
  let gab = null, gctx = null;
  function desenhaGabinete(c, s) {
    const t = s.time, feitos = s.correct, liga = s.phase === 'ligando' || s.phase === 'complete', lk = liga ? Math.min(1, s.phaseTime / .6) : 0;
    const X = 160, Y = 28, W = 160, H = 180;
    if (liga) { halo(c, X + W / 2, Y + H / 2, W * .75, H * .65, hue(t * 120), .3 * lk); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + t * .8, r0 = 96 + (i % 2) * 8, r1 = r0 + 14 + 10 * Math.sin(t * 6 + i); for (let k = r0; k < r1; k += 2) R(c, X + W / 2 + Math.cos(a) * k * 1.05, Y + H / 2 + Math.sin(a) * k * .72, 2, 2, hue(t * 120 + i * 22, 70)); } }
    R(c, X - 3, Y - 3, W + 6, H + 6, '#05060a'); R(c, X, Y, W, H, '#1a1d26'); R(c, X, Y, W, 2, '#3a4258'); R(c, X, Y, 2, H, '#2c3346');
    R(c, X + 8, Y + 8, W - 16, H - 16, '#0e1016');
    // placa-mãe
    const MX = X + 16, MY = Y + 12, MW = 116, MH = 112;
    R(c, MX, MY, MW, MH, '#12352a'); R(c, MX, MY, MW, 1, '#2a6a4e');
    for (let i = 0; i < 14; i++) { const y = MY + 6 + i * 7.5; R(c, MX + 4, y, 20 + hsh(i) * 60, 1, '#1e5a40'); }
    for (let i = 0; i < 10; i++) R(c, MX + 8 + i * 10, MY + MH - 8, 1, 6, '#1e5a40');
    R(c, MX + 2, MY + 4, 8, 30, '#3a3f4e'); R(c, MX + 3, MY + 5, 6, 28, '#5a6078'); // painel traseiro
    for (let i = 0; i < 4; i++) R(c, MX + 96, MY + 60 + i * 4, 10, 2, '#1e2a24'); // chipset
    const pisca = Math.sin(t * 8) > 0, cor = pisca ? '#f2e27a' : '#8a7a2a';
    const vez = liga ? -1 : feitos;
    const marca = (x, y, w, h) => { R(c, x - 2, y - 2, w + 4, 1, cor); R(c, x - 2, y + h + 1, w + 4, 1, cor); R(c, x - 2, y - 2, 1, h + 4, cor); R(c, x + w + 1, y - 2, 1, h + 4, cor); };
    const salta = (i) => i === s.encaixe && s.encT < .35 ? -Math.round(Math.sin(s.encT / .35 * Math.PI) * 3) : 0;
    // soquete / processador / cooler
    const CX = MX + 44, CY = MY + 18;
    R(c, CX, CY, 26, 26, '#2a2f3e'); R(c, CX + 2, CY + 2, 22, 22, '#3a3f4e'); for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) R(c, CX + 4 + i * 3.4, CY + 4 + j * 3.4, 1, 1, '#c8a24a');
    if (feitos > 0) { const d = salta(0); R(c, CX + 3, CY + 3 + d, 20, 20, '#8a96a4'); R(c, CX + 4, CY + 4 + d, 18, 18, '#c8d0dc'); R(c, CX + 4, CY + 4 + d, 3, 3, '#e8c24a'); R(c, CX + 9, CY + 11 + d, 8, 3, '#8a96a4'); }
    if (vez === 0) marca(CX, CY, 26, 26);
    if (feitos > 1) { const d = salta(1); R(c, CX - 4, CY - 4 + d, 34, 34, '#05060a'); R(c, CX - 3, CY - 3 + d, 32, 32, '#2a2f3e'); ventoinha(c, CX + 13, CY + 13 + d, 13, liga ? t * 2 : t * .15, 0, liga ? 9 : 2); if (!liga) { c.save(); c.globalAlpha = .6; anel(c, CX + 13, CY + 13 + d, 12.5, '#3a3f52', 1.4); c.restore(); } }
    else if (vez === 1) marca(CX - 4, CY - 4, 34, 34);
    // memórias
    const RX = MX + 80, RY = MY + 10;
    for (let k = 0; k < 2; k++) { R(c, RX + k * 6, RY, 3, 52, '#0a0c12'); R(c, RX + k * 6, RY, 3, 2, '#e8e8ee'); R(c, RX + k * 6, RY + 50, 3, 2, '#e8e8ee'); }
    if (feitos > 2) { const d = salta(2); for (let k = 0; k < 2; k++) { R(c, RX + k * 6 - 1, RY - 2 + d, 5, 54, '#14161e'); R(c, RX + k * 6, RY + 8 + d, 3, 40, '#2a2f3e'); for (let j = 0; j < 4; j++) R(c, RX + k * 6, RY + 12 + j * 9 + d, 3, 6, '#1a1e28'); R(c, RX + k * 6, RY - 2 + d, 3, 3, liga ? hue(t * 160 + k * 60) : '#5a6078'); } }
    else if (vez === 2) marca(RX - 1, RY, 10, 52);
    // placa de vídeo
    const GX = MX + 6, GY2 = MY + 74;
    R(c, GX, GY2, 100, 4, '#0a0c12'); R(c, GX + 2, GY2 + 1, 96, 2, '#2a2f3e');
    if (feitos > 3) { const d = salta(3); R(c, GX - 2, GY2 - 6 + d, 128, 26, '#05060a'); R(c, GX - 1, GY2 - 5 + d, 126, 24, '#2a2f3e'); R(c, GX - 1, GY2 - 5 + d, 126, 2, liga ? hue(t * 120 + 120) : '#4a4f60'); ventoinha(c, GX + 30, GY2 + 8 + d, 9, liga ? t * 2 : t * .2, 120, liga ? 9 : 2); ventoinha(c, GX + 72, GY2 + 8 + d, 9, liga ? t * 2.1 : t * .2, 200, liga ? 9 : 2); R(c, GX + 104, GY2 - 1 + d, 18, 16, '#1a1e28'); for (let k = 0; k < 4; k++) R(c, GX + 106, GY2 + 1 + k * 4 + d, 14, 2, '#3a3f52'); }
    else if (vez === 3) marca(GX, GY2, 100, 4);
    // fonte embaixo
    const FX = X + 14, FY = Y + H - 44;
    R(c, FX - 2, FY - 2, 70, 34, '#14161e'); for (let k = 0; k < 6; k++) R(c, FX + 2 + k * 11, FY + 2, 8, 1, '#2a2f3e');
    if (feitos > 4) { const d = salta(4); R(c, FX, FY + d, 66, 30, '#2a2f3e'); R(c, FX, FY + d, 66, 2, '#4a4f60'); ventoinha(c, FX + 18, FY + 15 + d, 11, liga ? t * 1.8 : t * .1, 260, liga ? 9 : 1); R(c, FX + 40, FY + 8 + d, 20, 12, '#1a1e28'); R(c, FX + 42, FY + 10 + d, 6, 3, liga ? '#4af27a' : '#1a3a22'); for (let k = 0; k < 6; k++) R(c, FX + 64 + k, FY - 30 + d + k * 4, 2, 30, ['#d8504a', '#e8c24a', '#1a1a1e', '#1a1a1e', '#e8c24a', '#d8504a'][k]); }
    else if (vez === 4) marca(FX, FY, 66, 30);
    // ventoinhas da frente do gabinete e fita de LED (acendem quando liga)
    for (let i = 0; i < 3; i++) ventoinha(c, X + W - 14, Y + 30 + i * 34, 11, liga ? t * 1.7 + i : 0, i * 70 + 30, liga ? 9 : 0);
    if (!liga) { c.save(); c.globalAlpha = .7; for (let i = 0; i < 3; i++) anel(c, X + W - 14, Y + 30 + i * 34, 10.5, '#2a2f3e', 1.4); c.restore(); }
    for (let y = Y + 4; y < Y + H - 4; y += 3) R(c, X + 3, y, 2, 3, liga ? hue(y * 5 - t * 160) : '#2a2f3e');
    // contador de peças embaixo do gabinete
    for (let i = 0; i < PECAS.length; i++) { const x = 220 + i * 10 - (PECAS.length - 1) * 5, on = i < feitos; R(c, x - 3, Y + H + 8, 7, 7, '#05060a'); R(c, x - 2, Y + H + 9, 5, 5, on ? (liga ? hue(t * 160 + i * 50) : '#f2e27a') : '#2a2f3e'); }
    if (s.phase === 'feedback' && s.feedbackGood) { for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, rr = 10 + s.phaseTime * 60; R(c, 240 + Math.cos(a) * rr, 118 + Math.sin(a) * rr * .6, 2, 2, '#f2e27a'); } }
  }
  function desenharDesafio(ctx, s) {
    if (!s) return; const t = s.time;
    ctx.save(); ctx.imageSmoothingEnabled = false;
    desenhar(ctx, ID, t);
    ctx.fillStyle = 'rgba(6,8,16,.55)'; ctx.fillRect(0, 0, 960, 540);
    if (!gab) [gab, gctx] = mk(LW, LH);
    gctx.clearRect(0, 0, LW, LH); desenhaGabinete(gctx, s);
    ctx.drawImage(gab, 0, 0, LW * 2, LH * 2);
    const liga = s.phase === 'ligando' || s.phase === 'complete';
    const PK = window.PixelKit;
    if (PK?.texto) { PK.texto(ctx, 'MONTE O PC GAMER', 480, 34, 16, liga ? hue(t * 120, 70) : '#f2f2ea', 'center', '#0a0c14'); if (liga) PK.texto(ctx, 'LIGOU!', 480, 248, 24, '#ffffff', 'center', '#0a0c14'); }
    else { ctx.font = '16px Pixel, monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#f2f2ea'; ctx.fillText('MONTE O PC GAMER', 480, 40); }
    try { window.Art?.drawCharacter?.(ctx, 'heyber', 150, 432, { facing: 1, frame: t, scale: 1.15, talking: true, grounded: true, emotion: liga ? 'happy' : s.feedback && !s.feedbackGood ? 'smug' : '' }); } catch (e) {}
    try { window.Art?.drawCharacter?.(ctx, 'daroca', 812, 432, { facing: -1, frame: t, scale: 1.1, grounded: true, muscular: !!s.options?.trained }); } catch (e) {}
    ctx.restore();
  }

  const ehCasa = (id) => id === ID;
  const falante = (id, norm) => id === ID && /heyber|heiber/.test(norm || '');
  window.SalaTI = Object.freeze({
    ID, CENA, PORTA_X, PECAS, HEIBER,
    ehCasa, falar, fim, desenhar, portas, falante,
    nome: (id) => (id === ID ? NOME : ''), nomeNpc: (id) => (id === ID ? NPC : ''), morador: (id) => (id === ID ? 'heyber' : null), saida: '[E] sair da sala',
    desafio: Object.freeze({ criar, atualizar, responder, ver, cancelar, desenhar: desenharDesafio })
  });
})();
