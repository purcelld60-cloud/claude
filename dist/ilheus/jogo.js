/* Capítulo 3 · Ilhéus — O MOTOR DO MEU PAI.
   Motor próprio por cima da tela do jogo (como a Campanha 2), save separado (daroca-c3-ilheus, versão 2)
   e nada que mexa nos saves das outras campanhas. A história vem do IlheusLore (rota de 30 cenários,
   25 chefes, 30 pistas, 50 pessoas), as cutscenes do IlheusCinema, os minigames do IlheusMini e o mapa do IlheusMapa.
   Regras do dono: no golpe o inimigo só pisca (sem onomatopeia); chefes AVISAM antes de atacar (faixa no chão,
   linha de laser, círculo, sombra) e ficam vulneráveis logo depois. Botões e dificuldade da campanha principal não mudam. */
(() => {
  'use strict';
  if (window.IlheusMotor || !window.Art || !window.CampanhaCenarios || !window.IlheusLore) return;
  /* O MOTOR virou uma fábrica: criarMotor(CFG) monta uma campanha inteira com a mesma luta, interface e save próprio.
     Ilhéus é criado logo abaixo com a configuração padrão (nada muda nele); as campanhas secretas
     (dist/origens/) chamam window.IlheusMotor(cfg) com a história, o herói, o parceiro e o save delas. */
  const criarMotor = (CFG = {}) => {
  const ID = CFG.id || 'ilheus', ILH = ID === 'ilheus', GLOBAL = CFG.global || 'Ilheus', XPID = ILH ? 'c3' : ID;
  if (window[GLOBAL]) return window[GLOBAL];
  const q4 = (a) => Math.round((a || 0) / (Math.PI / 2)) * Math.PI / 2; // giro em 4 quadros (pixel não entorta)
  const L = CFG.lore || window.IlheusLore, X = window.IlheusPx, W = 960, H = 540, FLOOR = 440, KEY = CFG.key || 'daroca-c3-ilheus', GRAV = 1000, TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), safe = (f, d) => { try { return f(); } catch (e) { return d; } };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const CC = () => window.CampanhaCenarios, RT = () => window.Roteiro, MUS = () => window.CampanhaCutscenes?.musica, MINI = () => window.IlheusMini;
  const px = (c, s, x, y, col, o) => window.CampanhaCamadas?.kit?.pxText?.(c, s, x, y, col, o);
  const DIF = () => window.Difficulty?.getSettings?.() || { hp: 1, windup: 1, recovery: 1, incomingDamage: 1 };
  const sfx = (n) => { if (som) safe(() => RT()?.sfx?.(n)); };

  /* ---------- trilhas sintetizadas (axé de praia e o tema dos chefes) ---------- */
  const AC = (s) => s.split(' ');
  safe(() => MUS()?.registrar?.('ilheus', { bpm: 118, timbre: 'triangle', arp: 'square', pizz: true, vol: .55, bat: 'k.sks.sh', comp: [
    [AC('D4 F#4 A4'), 'D3', ['A4', 'D5', 0, 'F#5', 'E5', 0, 'D5', 'B4']], [AC('G3 B3 D4'), 'G2', ['B4', 'D5', 0, 'G5', 'F#5', 0, 'E5', 0]],
    [AC('A3 C#4 E4'), 'A2', ['C#5', 'E5', 0, 'A5', 'G5', 0, 'E5', 'C#5']], [AC('D4 F#4 A4'), 'D3', ['D5', 0, 'A4', 0, 'F#4', 'A4', 'D5', 0]]] }));
  safe(() => MUS()?.registrar?.('coronel', { bpm: 128, timbre: 'square', arp: null, riff: true, vol: .65, bat: 'k.hsk.hs', comp: [
    [AC('A2 C3 E3'), 'A1', ['A4', 0, 'C5', 'A4', 'E5', 0, 'D5', 'C5']], [AC('F2 A2 C3'), 'F1', ['C5', 0, 'A4', 'F4', 'A4', 0, 'C5', 0]],
    [AC('G2 B2 D3'), 'G1', ['B4', 0, 'D5', 'G5', 'F5', 0, 'D5', 'B4']], [AC('E2 G#2 B2'), 'E1', ['G#4', 0, 'B4', 'E5', 'D5', 'C5', 'B4', 'G#4']]] }));
  safe(() => MUS()?.registrar?.('firma', { bpm: 96, timbre: 'sawtooth', arp: 'square', vol: .5, bat: 'k..sk.s.', comp: [
    [AC('D3 F3 A3'), 'D2', ['D5', 0, 'F5', 0, 'E5', 'D5', 0, 'A4']], [AC('A#2 D3 F3'), 'A#1', ['F5', 0, 'D5', 0, 'C5', 'A#4', 0, 'A4']],
    [AC('C3 E3 G3'), 'C2', ['E5', 0, 'G5', 0, 'F5', 'E5', 0, 'C5']], [AC('A2 C#3 E3'), 'A1', ['C#5', 0, 'E5', 'A5', 'G5', 'E5', 'C#5', 0]]] }));
  // o Roteiro carrega depois dos arquivos de personagens: os nomes e cenários são registrados aqui também
  const NOMES = { ...(window.IlheusPersonagens?.nomes || {}), ...(window.IlheusGente?.nomes || {}), ...(L.NOMES || {}), daroca: 'Da Roça' };
  safe(() => RT()?.estender?.({ nomes: NOMES, cenarios: { orla: 60, orla_ilheus: 60, centro_ilheus: 61, centro_historico: 61, fazenda: 62, fazenda_cacau: 62 } }));

  /* ---------- liberação e save (versão 2; o save antigo vira começo novo, com os poderes guardados) ---------- */
  const liberada = CFG.liberada || (() => /[?&](ilheus|campanha2)\b/.test(location.search) || !!window.DAROCA_DEV || !!safe(() => window.Campanha2?.liberada?.(), false));
  const ROTA = L.ROTA, PODERES = L.PODERES, CHEFES = L.CHEFES;
  const novoSave = () => ({ v: 2, etapa: 0, cena: CFG.abertura?.cena ?? 63, x: 200, hp: 100, max: 100, poderes: [], poder: 0, flags: {}, pistas: [], vencidos: [], fotos: [], paginas: [], bicos: {}, itens: [], marcas: [], cartas: [], criado: Date.now(), salvo: 0 });
  let S = null;
  const temSave = () => !!safe(() => JSON.parse(localStorage.getItem(KEY) || 'null'), null);
  function carregar() { const d = safe(() => JSON.parse(localStorage.getItem(KEY) || 'null'), null); if (!d || typeof d !== 'object') return null;
    const s = novoSave(); if (d.v === 2) Object.assign(s, d); else { s.flags.veioDoV1 = 1; } // v1: recomeça a nova história
    s.flags = s.flags && typeof s.flags === 'object' ? { ...s.flags } : {}; for (const k of ['poderes', 'pistas', 'vencidos', 'fotos', 'paginas']) s[k] = Array.isArray(d[k]) ? d[k].slice() : [];
    s.poderes = s.poderes.filter((p) => PODERES[p]); s.etapa = clamp(Math.floor(Number(s.etapa) || 0), 0, ROTA.length - 1); if (!CC().largura(s.cena)) s.cena = ROTA[s.etapa].cena;
    if (!Number.isFinite(s.x)) s.x = 200; s.max = clamp(Number(s.max) || 100, 100, 200); s.hp = clamp(Number(s.hp) || s.max, 1, s.max); return s; }
  function salvar(msg) { if (!S) return; S.cena = cenaId; S.x = Math.round(P.x); S.hp = Math.round(P.hp); S.max = Math.max(100, P.max - Math.max(0, BON().maxHP - 100)); S.salvo = Date.now(); safe(() => localStorage.setItem(KEY, JSON.stringify(S))); if (msg) aviso(msg); }
  const R0 = () => ROTA[S.etapa], noPalco = () => R0().cena === cenaId;
  const nivelFirma = () => { if (!S) return 0; const r = ROTA.find((q) => q.cena === cenaId); const ate = R0().firma; return r && ROTA.indexOf(r) < S.etapa ? Math.max(r.firma, Math.min(ate, 3)) : r ? r.firma : ate; };

  /* ---------- estado ---------- */
  const P = { papers: 30, attackDuration: .24, dashDir: 1, x: 200, y: FLOOR, vx: 0, vy: 0, ground: true, facing: 1, hp: 100, max: 100, gas: 100, attack: 0, attackType: 'paper', inv: 0, dash: 0, cd: { papel: 0, peido: 0, dash: 0, poder: 0 }, lento: 0, anim: 0, raiz: 0, semPoder: 0, escudo: 0, giro: 0 };
  let dlgFim = 0, aberto = false, cenaId = 63, cam = 0, t = 0, last = 0, raf = 0, keys = new Set(), aperta = new Set(), pausado = false, som = true, cut = null, dlg = null, banner = null, fase = null, tremor = 0, morto = false, perto = null, fadeT = 0, avisos = [], fps = 60, flashT = 0;
  /* DESEMPENHO: com esta campanha aberta, o jogo principal (game.js, HUD, falas, tela inicial e o enquadramento do celular) para de
     desenhar por trás, igual já fazia com a Campanha 2. Antes os dois jogos rodavam juntos e o shader pulava de um canvas pro outro a
     cada quadro (era isso que travava a Origens e Ilhéus). Durante a luta no motor da C1 o motor fica fechado e a C1 volta a rodar. */
  window.MotorCampanha = window.MotorCampanha || { aberto: () => (window.DaRocaMotores || []).some((m) => { try { return !!m.aberto?.(); } catch (e) { return false; } }) };
  let modo = null; // null | { tipo:'mini', jogo, fim } | { tipo:'mapa', cursor } | { tipo:'quadro', i }
  let box = null, cv = null, c = null, toque = false, hazard = null, cartaz = null;
  const shots = [], vfx = [], curasPegas = new Set();
  const D = () => CC().lista.find((d) => d.id === cenaId) || { largura: 4800, plataformas: [] };
  const largura = () => CC().largura(cenaId) || 4800;
  const CIN = () => CFG.cinema || window.IlheusCinema || {};
  const CINC = () => CFG.cinema || (ILH ? window.IlheusCinema : null) || {}; // VS e confronto: só os da própria campanha (o 'doutor' do Origens não pode tocar a cutscene do Doutor Ferrugem do Ilhéus)
  const arenaDe = (cena) => CIN().arenaDe?.(cena) || [largura() - 1180, largura() - 140];
  // herói, golpe básico e botões por etapa (a campanha do pai troca de herói no ato final)
  const HEROI = () => (S && R0().heroi) || CFG.heroi || 'daroca';
  const ATQ = () => (S && R0().ataque) || (HEROI() === 'daroca' ? 'papel' : CFG.ataque || 'papel');
  const temPeido = () => (S && R0().peido != null) ? !!R0().peido : CFG.peido !== false;
  const temDash = () => (S && R0().dash != null) ? !!R0().dash : CFG.dash !== false;
  const PARC = () => { const pc = CFG.parceiro; if (!pc || !S) return null; if (R0().parceiro === false) return null; if (pc.flag && !S.flags[pc.flag]) return null; return pc; };
  const NPIS = () => Object.keys(L.PISTAS || {}).length;
  const NOME_HEROI = () => (CFG.nomeHeroi?.(HEROI()) || (HEROI() === 'daroca' ? 'DA ROCA' : 'HEROI'));
  const BASE_MUS = CFG.musicaBase || 'ilheus';

  /* =====================================================================
     INIMIGOS COMUNS (cada um com IA própria)
     ===================================================================== */
  const STATS = {
    caranguejo: { tipo: 'c3_caranguejo', hp: 90, ia: 'carang', dano: 8, alto: 34, larg: 24, vel: 170 },
    gaivota: { tipo: 'c3_gaivota', hp: 50, ia: 'voa', dano: 9, alto: 22, larg: 22, vel: 130 },
    ambulante: { tipo: 'c3i_ambulante', hp: 110, ia: 'tiro', proj: 'coco', dano: 10, alto: 66, larg: 22, vel: 90 },
    capanga: { tipo: 'c3i_capanga', hp: 160, ia: 'corpo', dano: 13, alto: 70, larg: 24, vel: 115, coleira: 1 },
    capanga2: { tipo: 'c3i_capanga2', hp: 180, ia: 'corpo', dano: 14, alto: 70, larg: 24, vel: 105, coleira: 1 },
    operario: { tipo: 'c3i_operario', hp: 130, ia: 'tiro', proj: 'bombom', dano: 11, alto: 68, larg: 22, vel: 90 },
    macaco: { tipo: 'c3_macaco', hp: 80, ia: 'tiro', proj: 'cacau', dano: 10, alto: 46, larg: 20, vel: 140 },
    vassoura: { tipo: 'c3_vassoura', hp: 120, ia: 'esporo', dano: 12, alto: 70, larg: 22, vel: 60 },
    trombadinha: { tipo: 'c3i_trombadinha', hp: 70, ia: 'rapido', dano: 7, alto: 58, larg: 20, vel: 240, rouba: 1 },
    motoqueiro: { tipo: 'c3i_motoqueiro', hp: 120, ia: 'investe', dano: 14, alto: 64, larg: 34, vel: 420, coleira: 1 },
    soldado: { tipo: 'c3i_soldado', hp: 150, ia: 'rajada', proj: 'bala', dano: 7, alto: 70, larg: 22, vel: 95, coleira: 1 },
    seguranca: { tipo: 'c3i_seguranca', hp: 200, ia: 'escudo', dano: 14, alto: 72, larg: 26, vel: 100, coleira: 1 },
    mafioso: { tipo: 'c3i_mafioso', hp: 130, ia: 'tiro', proj: 'bala', reto: 1, dano: 9, alto: 70, larg: 22, vel: 100, coleira: 1 },
    pistoleiro: { tipo: 'c3i_pistoleiro', hp: 110, ia: 'tiro', proj: 'bala', reto: 1, dano: 9, alto: 70, larg: 22, vel: 110, coleira: 1 },
    mergulhador: { tipo: 'c3i_mergulhador', hp: 110, ia: 'salta', dano: 12, alto: 66, larg: 22, vel: 160 },
    laboratorista: { tipo: 'c3i_laboratorista', hp: 100, ia: 'tiro', proj: 'frasco', dano: 8, alto: 68, larg: 22, vel: 90 },
    drone: { tipo: 'c3b_drone', hp: 90, ia: 'bomba', dano: 12, alto: 26, larg: 30, vel: 160, escala: .75 },
    robo: { tipo: 'c3b_robo', hp: 260, ia: 'laser', dano: 15, alto: 80, larg: 30, vel: 70, escala: .85 },
    cao: { tipo: 'c3b_cao', hp: 90, ia: 'rapido', dano: 10, alto: 36, larg: 30, vel: 290, escala: .8 },
    clone: { tipo: 'c3b_bruxa', hp: 60, ia: 'tiro', proj: 'feitico', reto: 1, dano: 8, alto: 80, larg: 24, vel: 60, escala: 1.3, fantasma: 1 }
  };
  Object.assign(STATS, CFG.stats || {});
  function novoInimigo(k, x, extra = {}) { const st = STATS[k] || STATS.capanga; const voa = st.ia === 'voa' || st.ia === 'bomba';
    return { k, st, tipo: st.tipo, x, homeX: x, y: voa ? 300 : FLOOR, hp: Math.round(st.hp * FORTE * (DIF().hp || 1) ** .5), max: Math.round(st.hp * FORTE * (DIF().hp || 1) ** .5), dir: -1, est: 'patrulha', tt: rnd(0, 1.5), hit: 0, stun: 0, vx: 0, vy: 0, morto: 0, ...extra }; }

  /* =====================================================================
     FASES: monta a etapa atual (inimigos ao longo do cenário, curas, chefe e arena)
     ===================================================================== */
  function criarFase() {
    const r = R0(), slug = r.chefe, K = slug ? CHEFES[slug] : null, A = arenaDe(r.cena), W0 = largura(), dif = DIF();
    const lista = r.inimigos || [], ini = 650, fimX = K ? A[0] - 140 : W0 - 400;
    const inimigos = lista.map((k, i) => novoInimigo(k, ini + (fimX - ini) * (lista.length > 1 ? i / (lista.length - 1) : .5) + rnd(-40, 40)));
    const curas = []; for (let x = ini + 500; x < fimX; x += 1100) curas.push({ x, pego: curasPegas.has(r.cena + ':' + x) }); if (K) curas.push({ x: A[0] - 60, pego: curasPegas.has(r.cena + ':arena') , id: 'arena' });
    const f = { r, slug, K, A, inimigos, curas, projs: [], marcas: [], linhas: [], quedas: [], pocas: [], nuvens: [], ondas: [], minions: [], plats: [], arena: false, vencido: !K || S.vencidos.includes(slug), terminais: [] };
    if (K) { const barras = K.barras.map((n) => Math.round(n * FORTE_CHEFE * (dif.hp || 1))), home = Math.round(A[0] + (A[1] - A[0]) * .62);
      f.barras = barras; f.B = { x: K.tipo === 'perseguicao' ? 900 : home, y: FLOOR, home, dir: -1, hp: barras[0], max: barras[0], barra: 0, st: 'espera', tt: 0, hit: 0, stun: 0, golpe: null, vx: 0, vy: 0, alto: K.alto, larg: K.larg, morto: 0, fala: '', falaT: 0, ataques: 0, escudo: 0, oculto: 0, alfa: 1, base: FLOOR };
      if (K.tipo === 'guindaste') { f.B.base = f.B.y = FLOOR - 162; f.B.home = A[1] - 160; f.B.x = f.B.home; f.plats.push([A[1] - 250, FLOOR - 162, 180], [A[0] + 300, FLOOR - 56, 120], [A[0] + 470, FLOOR - 110, 120], [A[1] - 420, FLOOR - 70, 110]); }
      if (slug === 'contador') f.terminais.push({ tipo: 'cofre', x: A[0] + 110, rotulo: 'ABRIR O COFRE' });
      if (slug === 'turbina') { f.terminais.push({ tipo: 'hack', x: A[0] + 110, rotulo: 'HACKEAR O ESCUDO' }); }
      if (slug === 'contador' || slug === 'turbina') f.B.escudo = 1;
      if (!ILH && K.terminal) { f.terminais.push({ tipo: K.terminal, x: A[0] + 110, rotulo: K.terminalRotulo || 'HACKEAR O ESCUDO' }); f.B.escudo = 1; }
      if (slug === 'turbina' && S.flags.hackTurbina) { f.B.escudo = 0; f.hackFeito = 1; }
      if (f.vencido) f.B.morto = 9; }
    hazard = r.fuga && !f.vencido ? { ...r.fuga, x: r.fuga.de - 520, ativo: false, tick: 0 } : null;
    f.gates = r.parkour && !f.vencido ? (r.cena === 86 && ILH ? [700, 1100, 1500, 1900, 2300].map((x, i) => ({ x, fase: i * .55 })) : (r.gates || []).map((x, i) => ({ x, fase: i * .55 }))) : [];
    f.cair = r.parkour && ((ILH && r.cena === 71) || r.cair) && !f.vencido ? 1 : 0;
    return f;
  }

  /* ---------- XP, nível e DADOS da campanha 1 (o mesmo sistema: Progression; os pontos de atributo valem aqui) ---------- */
  const FORTE = 1.35, FORTE_CHEFE = 1.25, DANO_INIMIGO = 1.2; // inimigos de Ilhéus mais fortes que os da roça
  const BON0 = { maxHP: 100, maxGas: 100, damageMultiplier: 1, moveSpeed: 280, dashCooldown: 1.1, projectileTier: 0, gasRegen: 16, airGasRegen: 6 };
  const BON = () => { const b = safe(() => window.Progression?.bonuses?.(), null); return b ? { ...BON0, ...b } : BON0; };
  const SAVE1 = 'da-roca-adventure-v1', xpTxt = [];
  function carregarProgressao() { try { const sv = JSON.parse(localStorage.getItem(SAVE1) || 'null'), cur = window.Progression?.getState?.(); const melhor = [sv?.progression, S?.progressao].filter(Boolean).sort((a, b) => (b.totalXP || 0) - (a.totalXP || 0))[0];
    if (melhor && (!cur || (cur.totalXP || 0) < (melhor.totalXP || 0))) window.Progression.restore(melhor); } catch (e) {} vidaMaxima(); }
  let tProg = 0;
  function salvarProgressao() { clearTimeout(tProg); tProg = setTimeout(() => { const pr = window.Progression?.serialize?.(); if (!pr) return; try { const sv = JSON.parse(localStorage.getItem(SAVE1) || 'null'); if (sv) { sv.progression = pr; localStorage.setItem(SAVE1, JSON.stringify(sv)); } } catch (e) {} if (S) { S.progressao = pr; salvar(); } }, 400); }
  function vidaMaxima() { const antes = P.max || 100, novo = (S?.max || 100) + Math.max(0, BON().maxHP - 100); P.max = novo; if (novo > antes) P.hp = Math.min(novo, P.hp + (novo - antes)); }
  function ganharXP(n, id, x, y) { const pg = window.Progression; if (!pg?.award) return null; const antes = pg.getState?.()?.level || 1, r = pg.award(n, id); if (!r?.awarded) return r;
    if (x !== undefined) xpTxt.push({ x, y, s: '+' + r.awarded + ' XP', t: 0 });
    if ((r.level || antes) > antes) { vidaMaxima(); P.hp = P.max; aviso('NÍVEL ' + r.level + '! ABRA DADOS E DISTRIBUA OS PONTOS'); sfx('fanfarra'); }
    salvarProgressao(); return r; }
  addEventListener('progression-change', (e) => { if (aberto && e.detail?.reason === 'spend') { vidaMaxima(); salvarProgressao(); } });
  /* ----- dano ----- */
  /* CAPANGAS NO PADRÃO DA C1 (pedido do Davi, 2026-12-12: "chefes e capangas no padrão C1"): o mesmo damageMinion e o
     mesmo updateMinions do game.js, copiados: patrulha de ida e volta, pulinho, atirador que carrega a mira e solta o tiro,
     o rato que corre atrás, dano por encostar, o dash que atravessa e machuca, provocação, número de dano, fogo e choque. */
  const C1CAP = () => ILH || CFG.capangasC1;
  const PROVOC = { capanga: ['O CORONEL MANDOU!', 'VOLTA PRA ROÇA!'], capanga2: ['AQUI É TERRA DO CORONEL!'], ambulante: ['OLHA O COCO!', 'É DEZ REAL!'], operario: ['HORA EXTRA!', 'A FIRMA PAGA!'], macaco: ['UH UH AH AH!'], trombadinha: ['PERDEU, PLAYBOY!'], motoqueiro: ['SOBE NA GARUPA!', 'É CORRIDA!'], soldado: ['ALVO À VISTA!'], seguranca: ['ÁREA RESTRITA!'], mafioso: ['A FIRMA NÃO PERDOA!'], pistoleiro: ['TÁ NA MIRA!'], mergulhador: ['VEM PRO FUNDO!'], laboratorista: ['COBAIA NOVA!'], drone: ['ALVO DETECTADO.'], robo: ['PROTOCOLO: ELIMINAR.'], cao: ['AU! AU!'], clone: ['HI HI HI!'], gaivota: ['QUÁ!'], caranguejo: ['TEC TEC!'], vassoura: ['SSSS...'] };
  const perfilC1 = (e) => { const ia = e.st.ia; return ia === 'tiro' || ia === 'rajada' || ia === 'laser' ? 'thug' : ia === 'voa' || ia === 'bomba' ? 'doodle' : ia === 'rapido' || ia === 'investe' ? 'rat' : ia === 'salta' || ia === 'carang' ? 'pula' : 'anda'; };
  const tierDe = (e) => clamp(Math.round((e.st.hp || 100) / 60), 1, 4);
  function danoCapangaC1(e, n, el) { if (e.morto || e.hit > 0) return; n = Math.round(n * BON().damageMultiplier); e.hp -= n; e.hit = .14; const cor = el === 'electric' ? '#a9e7f4' : el === 'fire' ? '#f4ad60' : '#e9c27a';
    safe(() => window.SceneLife?.impact?.(e.x, (e.y || FLOOR) - 22, cor, n, -P.facing)); safe(() => window.CampaignVfx?.emit?.('hit', { x: e.x, y: (e.y || FLOOR) - 22, dir: P.facing, element: el, damage: n, kind: e.k }));
    if (el === 'fire') e.burn = 2.5; fxC1(e.x, (e.y || FLOOR) - 20, el === 'electric' ? '#a9e7f4' : el === 'fire' ? '#f4ad60' : '#d2afd9', 7, 75); xpTxt.push({ x: e.x, y: (e.y || FLOOR) - 55, s: '-' + Math.round(n), t: 0, cor: '#ffffff' });
    if (el === 'electric' && fase) for (const a of alvosVivos()) if (a !== e && Math.abs(a.x - e.x) < 150) { a.hp -= Math.max(3, n * .35); fxC1(a.x, (a.y || FLOOR) - 20, '#b9edf7', 6, 60); if (a.hp <= 0) { a.hit = 0; danoCapangaC1(a, 1); } }
    if (e.hp <= 0) { e.hp = 0; e.morto = .001; P.papers = Math.min(30, P.papers + 4); P.gas = Math.min(BON().maxGas, P.gas + 8); fxC1(e.x, (e.y || FLOOR) - 20, '#ecd2f0', 15, 120); sfx('plim'); ganharXP(25 + tierDe(e) * 10, null, e.x, (e.y || FLOOR) - 70); } }
  function atualizarCapangasC1(dt, f) {
    for (const e of f.inimigos.concat(f.minions)) {
      if (e.morto) { e.morto += dt; continue; }
      e.hit = Math.max(0, e.hit - dt); e.golpe = Math.max(0, (e.golpe || 0) - dt); e.x += (e.vx || 0) * dt; e.vx = (e.vx || 0) * Math.pow(.02, dt);
      if (e.burn > 0) { e.burn -= dt; e.burnTick = (e.burnTick || 0) + dt; if (e.burnTick > .6) { e.burnTick = 0; e.hit = 0; danoCapangaC1(e, 4); if (e.morto) continue; } }
      if (e.stun > 0) { e.stun -= dt; continue; }
      if (Math.abs(e.x - P.x) > 650) continue;
      const pf = e.pf || (e.pf = perfilC1(e)), tier = e.tier || (e.tier = tierDe(e));
      e.taunt = (e.taunt ?? 1.2 + Math.random() * 2) - dt; if (e.taunt <= 0 && Math.abs(e.x - P.x) < 410) { e.taunt = 5 + tier * .3; const fl = PROVOC[e.k] || ['DA ROÇA PEGOU AR!']; xpTxt.push({ x: e.x, y: (e.y || FLOOR) - (e.st.alto || 60) - 12, s: pick(fl), t: 0, cor: pf === 'thug' ? '#edce9a' : '#e1b6ee', s1: 1 }); }
      e.tt -= dt; const alcance = e.range || (e.range = e.st.coleira ? 120 : 160);
      if (pf !== 'thug' && pf !== 'doodle') e.est = 'caca';
      if (pf === 'rat') { e.dir = Math.sign(P.x - e.x) || e.dir; e.x += e.dir * Math.min(e.st.vel * .55, 170) * dt; e.y = FLOOR; }
      else if (pf === 'thug' || pf === 'doodle') { e.dir = P.x < e.x ? -1 : 1; e.carrega = e.tt < .4; e.est = e.carrega ? 'prepara' : 'caca';
        if (pf === 'doodle') { e.y += ((FLOOR - 150 + Math.sin(t * 2 + e.homeX) * 14) - e.y) * Math.min(1, dt * 2); e.x += Math.sin(t * .8 + e.homeX) * 30 * dt; }
        if (e.tt <= 0) { e.carrega = false; e.golpe = .25; e.tt = pf === 'thug' ? Math.max(1.25, 2.8 - tier * .3) : 2.3; const n = pf === 'thug' ? (e.st.ia === 'rajada' ? 2 : e.k === 'seguranca' ? 3 : 1) : 1, x0 = e.x + e.dir * 14, y0 = (e.y || FLOOR) - (e.st.alto || 60) * .55, a = Math.atan2(P.y - 30 - y0, P.x - x0), v = 185 + tier * 16;
          for (let i = 0; i < n; i++) { const sp = (i - (n - 1) / 2) * .15; f.projs.push({ tipo: e.st.proj || (pf === 'doodle' ? 'bomba' : 'bala'), x: x0, y: y0, vx: Math.cos(a + sp) * v, vy: Math.sin(a + sp) * v, g: 0, dano: e.st.dano, vida: 4 }); } sfx('whoosh'); } }
      else { e.x += e.dir * (pf === 'pula' ? 75 : 58) * (e.st.vel > 150 ? 1.3 : 1) * dt; if (Math.abs(e.x - e.homeX) > alcance) { e.x = e.homeX + Math.sign(e.x - e.homeX) * alcance; e.dir *= -1; }
        if (pf === 'pula' && e.tt <= 0 && (e.y || FLOOR) >= FLOOR) { e.vy = -240; e.tt = 1.5; } }
      if (pf !== 'doodle') { e.vy = (e.vy || 0) + 760 * dt; e.y = Math.min(FLOOR, (e.y || FLOOR) + e.vy * dt); if (e.y >= FLOOR) e.vy = 0; }
      const larg = (e.st.larg || 24) * .6 + 12, alto = e.st.alto || 60;
      if (Math.abs(e.x - P.x) < larg && P.y > (e.y || FLOOR) - alto - 10 && P.y - 60 < (e.y || FLOOR)) { if (P.dash > 0) { if (!P.jaBateu?.has?.(e)) { P.jaBateu?.add?.(e); danoCapangaC1(e, 30); } } else ferir(e.st.dano, e.x); }
      if (f.arena) e.x = clamp(e.x, f.A[0] + 20, f.A[1] - 20);
    }
    f.inimigos = f.inimigos.filter((e) => !e.morto || e.morto < .6); f.minions = f.minions.filter((e) => !e.morto || e.morto < .6);
  }
  function danoInimigo(e, n, el) { if (C1CAP()) return danoCapangaC1(e, n, el); if (e.morto) return; n = Math.round(n * BON().damageMultiplier); if (e.st.ia === 'escudo' && e.est !== 'prepara' && e.stun <= 0 && Math.sign(P.x - e.x) === e.dir && n < 40) { e.hit = .12; vfx.push({ tipo: 'bloqueio', x: e.x + e.dir * 16, y: e.y - 40, t: 0, vida: .25 }); return; }
    e.hp -= n; e.hit = .32; e.vx += (e.x < P.x ? -1 : 1) * 60; if (e.hp <= 0) { e.morto = .001; P.papers = Math.min(30, P.papers + 4); P.gas = Math.min(BON().maxGas, P.gas + 8); sfx('plim'); ganharXP(10 + Math.round((e.max || 60) / 12), null, e.x, (e.y || FLOOR) - 70); if (Math.random() < .2 && fase) fase.curas.push({ x: e.x, pego: false, solta: true }); } }
  function danoChefe(n, tipo) { const f = fase; if (!f?.K || f.vencido) return; const B = f.B; if (!f.arena && !B.fugindo) return; if (B.oculto) return;
    if (B.escudo) { vfx.push({ tipo: 'bloqueio', x: B.x, y: B.y - B.alto / 2, t: 0, vida: .3 }); if (Math.random() < .3) aviso(f.slug === 'contador' ? 'O COFRE PROTEGE ELE! ABRA O COFRE!' : f.slug === 'turbina' || f.K.terminal ? 'ESCUDO DE DRONE! HACKEIE O TERMINAL!' : 'ELE TÁ PROTEGIDO! DERRUBE OS CAPANGAS!'); return; }
    const vul = B.st === 'recupera' || B.stun > 0; n = Math.round(n * BON().damageMultiplier * (vul ? 1 : .5) * (f.K.final && !vul ? .6 : 1)); B.hp -= n; B.hit = .3; B.ultimoDano = t;
    if (B.hp <= 0) { if (B.fugindo) { B.hp = 1; return; } if (B.barra < f.barras.length - 1) { B.barra++; B.hp = B.max = f.barras[B.barra]; B.st = 'troca'; B.tt = 1.4; limparAtaques(f); tremor = 8; sfx('vs'); falaChefe(); quandoTrocaBarra(f); }
      else { B.hp = 0; vencer(); } } }
  function ferir(n, de, tipo) { if (morto || cut || dlg || modo || P.inv > 0 || P.dash > 0 || P.giro > 0) return; if (P.escudo > 0) { vfx.push({ tipo: 'bloqueio', x: P.x + P.facing * 14, y: P.y - 40, t: 0, vida: .25 }); sfx('impacto'); return; }
    n = Math.round(n * DANO_INIMIGO * (DIF().incomingDamage || 1)); P.hp = Math.max(0, P.hp - n); P.inv = .9; P.vy = -260; P.ground = false; P.vx = (P.x < de ? -1 : 1) * 220; tremor = Math.max(tremor, 6); flashT = .12; sfx('impacto'); if (P.hp <= 0) desmaiar(); }
  const limparAtaques = (f) => { f.marcas.length = 0; f.linhas.length = 0; f.quedas.length = 0; f.ondas.length = 0; };

  /* ----- IA dos inimigos comuns ----- */
  function atualizarInimigos(dt, f) { if (C1CAP()) return atualizarCapangasC1(dt, f);
    const todos = f.inimigos.concat(f.minions), w = DIF().windup || 1;
    for (const e of todos) {
      if (e.morto) { e.morto += dt; continue; }
      e.hit = Math.max(0, e.hit - dt); e.x += e.vx * dt; e.vx *= Math.pow(.02, dt); e.golpe = Math.max(0, (e.golpe || 0) - dt);
      if (e.stun > 0) { e.stun -= dt; continue; }
      const dx = P.x - e.x, dist = Math.abs(dx), st = e.st; e.tt -= dt;
      if (e.est === 'patrulha') { e.x += Math.sin(t * .8 + e.homeX) * 30 * dt; e.dir = Math.sin(t * .8 + e.homeX) > 0 ? 1 : -1; if (dist < 460) { e.est = 'caca'; e.tt = rnd(.4, 1); } continue; }
      if (e.est !== 'prepara' && e.est !== 'corre') e.dir = dx > 0 ? 1 : -1;
      const ia = st.ia;
      if (ia === 'corpo' || ia === 'carang' || ia === 'escudo') {
        if (e.est === 'caca') { if (dist > 52) e.x += Math.sign(dx) * st.vel * dt; else if (e.tt <= 0) { e.est = 'prepara'; e.tt = (ia === 'carang' ? .35 : ia === 'escudo' ? .7 : .5) * w; } }
        else if (e.est === 'prepara' && e.tt <= 0) { if (dist < (ia === 'escudo' ? 90 : 72) && Math.abs(P.y - e.y) < 60) ferir(st.dano, e.x); e.est = 'caca'; e.tt = rnd(.9, 1.4); e.golpe = .25; }
      } else if (ia === 'rapido') { // trombadinha e cão: entra, morde, sai correndo
        if (e.est === 'caca') { const alvo = e.recua > 0 ? e.x - Math.sign(dx) * 200 : P.x; e.recua = Math.max(0, (e.recua || 0) - dt); e.x += clamp(alvo - e.x, -1, 1) * st.vel * dt * (e.recua > 0 ? .9 : 1); if (dist < 120 && e.tt <= 0 && !e.recua) { e.est = 'prepara'; e.tt = .3 * w; } }
        else if (e.est === 'prepara' && e.tt <= 0) { e.est = 'corre'; e.vx = e.dir * st.vel * 2.2; e.tt = .3; }
        else if (e.est === 'corre') { if (dist < 30 && Math.abs(P.y - e.y) < 50) { ferir(st.dano, e.x); if (st.rouba) { P.gas = Math.max(0, P.gas - 35); aviso('O TROMBADINHA ROUBOU SEU GÁS!'); } e.recua = 1.2; } if (e.tt <= 0) { e.est = 'caca'; e.tt = rnd(.8, 1.4); e.recua = e.recua || .8; } }
      } else if (ia === 'investe') { // motoqueiro: atravessa a tela
        if (e.est === 'caca') { if (dist > 160) e.x += Math.sign(dx) * 120 * dt; if (e.tt <= 0 && dist < 520) { e.est = 'prepara'; e.tt = .7 * w; e.alvoDir = e.dir; } }
        else if (e.est === 'prepara') { e.dir = e.alvoDir; if (e.tt <= 0) { e.est = 'corre'; e.tt = 1.4; } }
        else if (e.est === 'corre') { e.x += e.dir * st.vel * dt; if (Math.abs(P.x - e.x) < 30 && P.y > FLOOR - 40) ferir(st.dano, e.x - e.dir * 30); if (e.tt <= 0) { e.est = 'caca'; e.tt = rnd(1.2, 2); } }
      } else if (ia === 'tiro' || ia === 'rajada') {
        if (e.est === 'caca') { const quer = dist < 200 ? -1 : dist > 340 ? 1 : 0; e.x += quer * Math.sign(dx) * st.vel * dt; if (e.k === 'macaco' && Math.random() < dt * .8 && e.vy === 0) e.vy = -300;
          if (e.tt <= 0 && dist < 540) { e.est = 'prepara'; e.tt = (ia === 'rajada' ? .7 : .55) * w; } }
        else if (e.est === 'prepara' && e.tt <= 0) { if (ia === 'rajada') { for (let k = 0; k < 3; k++) setTimeout(() => { if (!e.morto && fase === f) atirar(f, e, 'bala', st.dano, null, true); }, k * 150); } else atirar(f, e, st.proj, st.dano, null, !!st.reto); e.est = 'caca'; e.tt = rnd(1.5, 2.3); e.golpe = .3; }
        if (e.vy || e.y < FLOOR) { e.vy += GRAV * dt; e.y += e.vy * dt; if (e.y >= FLOOR) { e.y = FLOOR; e.vy = 0; } }
      } else if (ia === 'voa') {
        if (e.est === 'caca') { const hx = P.x - e.dir * 120 + Math.sin(t * 1.5 + e.homeX) * 60; e.x += clamp(hx - e.x, -1, 1) * st.vel * dt; e.y += (290 + Math.sin(t * 3 + e.homeX) * 20 - e.y) * dt * 2; if (e.tt <= 0) { e.est = 'prepara'; e.tt = .45 * w; } }
        else if (e.est === 'prepara' && e.tt <= 0) { e.est = 'mergulho'; const a = Math.atan2(P.y - 40 - e.y, P.x - e.x); e.vx = Math.cos(a) * 420; e.vy = Math.sin(a) * 420; e.tt = .9; }
        else if (e.est === 'mergulho') { e.x += e.vx * dt * .1; e.y += e.vy * dt; if (Math.abs(P.x - e.x) < 26 && Math.abs(P.y - 40 - e.y) < 34) { ferir(st.dano, e.x); e.vy = -300; } if (e.y > FLOOR - 20) e.vy = -Math.abs(e.vy); if (e.tt <= 0) { e.est = 'caca'; e.tt = rnd(1.4, 2.4); e.vy = 0; e.vx = 0; } }
      } else if (ia === 'bomba') { // drone: fica em cima do herói e solta bomba (com sombra antes)
        const hx = P.x + Math.sin(t * .9 + e.homeX) * 90; e.x += clamp(hx - e.x, -1, 1) * st.vel * dt; e.y += (230 + Math.sin(t * 2 + e.homeX) * 16 - e.y) * dt * 2;
        if (e.tt <= 0) { f.quedas.push({ x: e.x, t: 0, dur: .9 * w, w: 70, tipo: 'bomba', dano: st.dano, de: e.y }); e.tt = rnd(2.2, 3.2); }
      } else if (ia === 'laser') { // robô: carrega e dispara um laser na altura do peito (pule!)
        if (e.est === 'caca') { if (dist > 260) e.x += Math.sign(dx) * st.vel * dt; if (e.tt <= 0 && dist < 600) { e.est = 'prepara'; e.tt = 1 * w; e.alvoDir = e.dir; f.linhas.push({ y: FLOOR - 26, x0: e.dir > 0 ? e.x : e.x - 700, x1: e.dir > 0 ? e.x + 700 : e.x, t: 0, dur: 1 * w, ativo: .35, dano: st.dano, cor: '#ff3a3a' }); } }
        else if (e.est === 'prepara') { e.dir = e.alvoDir; if (e.tt <= 0) { e.est = 'caca'; e.tt = rnd(2, 3); e.golpe = .4; } }
      } else if (ia === 'salta') { // mergulhador: pula em arco por cima do herói
        if (e.y < FLOOR || e.vy) { e.vy += GRAV * dt; e.y += e.vy * dt; e.x += e.vxs * dt; if (Math.abs(P.x - e.x) < 26 && Math.abs(P.y - 30 - e.y) < 40) ferir(st.dano, e.x); if (e.y >= FLOOR) { e.y = FLOOR; e.vy = 0; } }
        else if (e.est === 'caca') { if (dist > 220) e.x += Math.sign(dx) * st.vel * dt; if (e.tt <= 0 && dist < 360) { e.est = 'prepara'; e.tt = .45 * w; } }
        else if (e.est === 'prepara' && e.tt <= 0) { e.vy = -560; e.y = FLOOR - 1; e.vxs = (P.x - e.x) / 1.1; e.est = 'caca'; e.tt = rnd(1.6, 2.4); }
      } else if (ia === 'esporo') {
        if (e.est === 'caca') { if (dist > 70) e.x += Math.sign(dx) * st.vel * dt; if (dist < 110 && e.tt <= 0) { e.est = 'prepara'; e.tt = .75 * w; } }
        else if (e.est === 'prepara' && e.tt <= 0) { f.nuvens.push({ x: e.x, r: 95, t: 0, vida: 1.6, dano: st.dano, tick: 0 }); e.est = 'caca'; e.tt = rnd(2, 2.8); sfx('whoosh'); }
      }
      if (f.arena) e.x = clamp(e.x, f.A[0] + 20, f.A[1] - 20);
    }
    f.inimigos = f.inimigos.filter((e) => !e.morto || e.morto < .6); f.minions = f.minions.filter((e) => !e.morto || e.morto < .6);
  }
  function atirar(f, e, tipo, dano, alvo, reto, extra = {}) {
    const tx = alvo ?? P.x, ty = P.y - 40, x0 = e.x + e.dir * 14, y0 = (e.y || FLOOR) - (e.alto || e.st?.alto || 60) * .7;
    if (reto || tipo === 'bombom' || tipo === 'bala') { const a = Math.atan2(ty - y0, tx - x0), v = tipo === 'bala' ? 520 : 380; f.projs.push({ tipo, x: x0, y: y0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0, dano, vida: 2.5, ...extra }); }
    else { const T = clamp(Math.abs(tx - x0) / 360, .55, 1.2); f.projs.push({ tipo, x: x0, y: y0, vx: (tx - x0) / T, vy: (ty - y0 - .5 * GRAV * .6 * T * T) / T, g: GRAV * .6, dano, vida: 3, ...extra }); }
    sfx('whoosh');
  }

  /* =====================================================================
     CHEFES: biblioteca de golpes (todos avisados antes)
     ===================================================================== */
  function falaChefe() { const f = fase; if (!f?.K) return; f.B.fala = pick(f.K.falas || ['!']); f.B.falaT = 2.2; }
  function marca(f, x, w, dur, tipo = 'chao', extra = {}) { f.marcas.push({ x, w, t: 0, dur, tipo, cor: f.K?.fx, ...extra }); }
  const queda = (f, x, dur, w, tipo, dano, extra = {}) => f.quedas.push({ x: clamp(x, f.A[0] + 20, f.A[1] - 20), t: 0, dur, w, tipo, dano, ...extra });
  const onda = (f, x, dir, vel, alto, tipo, extra = {}) => f.ondas.push({ x, dir, vel, alto, tipo, cor: f.K?.fx, ...extra });
  const linha = (f, y, dur, ativo, dano, cor) => f.linhas.push({ y, x0: f.A[0], x1: f.A[1], t: 0, dur, ativo, dano, cor: cor || f.K?.fx || '#ff3a3a' });
  function invocar(f, tipos, n = 2) { const vivos = f.minions.filter((e) => !e.morto).length; for (let i = 0; i < n && vivos + i < 4; i++) { const x = i % 2 ? f.A[1] - 30 : f.A[0] + 30, e = novoInimigo(pick(tipos), x); e.est = 'caca'; f.minions.push(e); } sfx('risada'); }
  const CAPANGAS = (f) => { const l = (f.r.inimigos || []).filter((k) => !['gaivota', 'caranguejo', 'macaco'].includes(k)); return l.length ? l : ['capanga']; };

  // cada golpe: prep → devolve o tempo de aviso; exec → devolve o quanto o chefe fica vulnerável depois
  const G = {
    pinca: { prep: (f, B) => { marca(f, B.x + (B.dir > 0 ? 10 : -170), 160, .7); return .7; }, exec: (f, B) => { const m = f.marcas[0]; if (m && P.x > m.x && P.x < m.x + m.w && P.y > FLOOR - 70) ferir(16, B.x); tremor = 7; return 1; } },
    bolhas: { prep: () => .55, exec: (f, B) => { leque(f, B, f.K.proj || 'bolha', B.barra >= 1 ? 5 : 3, 9 + B.barra); return .7; } },
    trufas: { prep: () => .55, exec: (f, B) => { leque(f, B, 'trufa', B.barra >= 1 ? 5 : 3, 10); return .7; } },
    cacau: { prep: () => .55, exec: (f, B) => { leque(f, B, 'cacau', B.barra >= 2 ? 5 : 3, 10); return .7; } },
    investida: { prep: (f, B) => { marca(f, B.dir > 0 ? B.x : f.A[0], B.dir > 0 ? f.A[1] - B.x : B.x - f.A[0], .85); return .85; }, exec: (f, B) => corre(f, B, 640, 2, 1.7) },
    bengala: { prep: (f, B) => { marca(f, B.dir > 0 ? B.x : B.x - 260, 260, .65); return .65; }, exec: (f, B) => corre(f, B, 720, .36, 1) },
    rasteira: { prep: (f, B) => { marca(f, B.dir > 0 ? B.x : f.A[0], B.dir > 0 ? f.A[1] - B.x : B.x - f.A[0], .6, 'rola'); return .6; }, exec: (f, B) => corre(f, B, 760, 1.6, 1.3, { baixo: 1 }) },
    roubo: { prep: (f, B) => { marca(f, B.dir > 0 ? B.x : B.x - 380, 380, .55); return .55; }, exec: (f, B) => corre(f, B, 900, .45, 1.2, { rouba: 1 }) },
    giro: { prep: (f, B) => { marca(f, f.A[0], f.A[1] - f.A[0], .9, 'rola'); return .9; }, exec: (f, B) => corre(f, B, 600, 3.2, 1.6, { volta: 1, baixo: 1 }) },
    onda: { prep: (f) => { marca(f, f.A[0], f.A[1] - f.A[0], 1, 'onda'); return 1; }, exec: (f, B) => { onda(f, f.A[0], 1, 520, 34, 'onda'); if (B.barra >= 1) setTimeout(() => fase === f && onda(f, f.A[1], -1, 480, 34, 'onda'), 900); return 1.2; } },
    tubo: { prep: (f) => { marca(f, f.A[0], f.A[1] - f.A[0], 1, 'onda'); return 1; }, exec: (f, B) => { const de = B.x < (f.A[0] + f.A[1]) / 2 ? f.A[0] : f.A[1]; onda(f, de, de === f.A[0] ? 1 : -1, 560, 62, 'onda', { dano: 16 }); return 1.1; } },
    facho: { prep: (f) => { marca(f, f.A[0], f.A[1] - f.A[0], .9, 'luz'); return .9; }, exec: (f, B) => { const de = P.x > B.x ? f.A[0] : f.A[1]; onda(f, de, de === f.A[0] ? 1 : -1, 620, 40, 'luz'); return 1; } },
    bombom: { prep: (f) => { marca(f, f.A[0], f.A[1] - f.A[0], .8, 'rola'); return .8; }, exec: (f, B) => { const de = B.x < (f.A[0] + f.A[1]) / 2 ? f.A[0] : f.A[1]; onda(f, de, de === f.A[0] ? 1 : -1, 430, 40, 'bombom'); return 1.1; } },
    motos: { prep: (f) => { marca(f, f.A[0], f.A[1] - f.A[0], .9, 'rola'); return .9; }, exec: (f, B) => { onda(f, f.A[0], 1, 640, 46, 'moto'); if (B.barra >= 1) setTimeout(() => fase === f && onda(f, f.A[1], -1, 640, 46, 'moto'), 700); return 1.2; } },
    poca: { prep: () => .5, exec: (f, B) => { for (let i = 0; i < 2; i++) f.projs.push({ tipo: 'poca', x: B.x, y: B.y - 60, vx: (P.x - B.x) / .9 + (i ? 90 : -90), vy: -420, g: GRAV * .9, dano: 6, vida: 3 }); return .9; } },
    granulado: { prep: (f, B) => circulos(f, 5, 130, 80, .9, 'circulo'), exec: (f) => explodeCirculos(f, 10, 'chuvisco', 1.1) },
    esporos: { prep: (f) => circulos(f, 3, 130, 80, .9, 'circulo', { esporo: 1 }), exec: (f) => { for (const m of f.marcas) f.nuvens.push({ x: m.x + m.w / 2, r: 60, t: 0, vida: 2.2, dano: 7, tick: 0 }); return 1.1; } },
    cacauzilla: { prep: (f) => circulos(f, 4, 200, 90, 1.1, 'coluna'), exec: (f) => { tremor = 9; return explodeCirculos(f, 16, 'jato', 1.5); } },
    capangas: { prep: () => .7, exec: (f) => { invocar(f, CAPANGAS(f)); return 1.6; } },
    drones: { prep: () => .6, exec: (f) => { invocar(f, ['drone'], 2); return 1.4; } },
    clones: { prep: () => .6, exec: (f, B) => { invocar(f, ['clone'], 2); B.x = pick([f.A[0] + 120, f.A[1] - 120]); vfx.push({ tipo: 'fumaca', x: B.x, y: B.y - 40, t: 0, vida: .6 }); return 1.2; } },
    tiros: { prep: () => .5, exec: (f, B) => { for (let k = 0; k < 3 + B.barra; k++) setTimeout(() => fase === f && !f.vencido && atirar(f, { x: B.x, y: B.y, dir: B.dir, alto: B.alto }, f.K.proj || 'bala', 8 + B.barra, null, true), k * 170); return .9; } },
    rajada: { prep: () => .65, exec: (f, B) => { for (let k = -2; k <= 2; k++) { const a = Math.atan2(P.y - 40 - (B.y - B.alto * .6), P.x - B.x) + k * .16; f.projs.push({ tipo: f.K.proj || 'bala', x: B.x, y: B.y - B.alto * .6, vx: Math.cos(a) * 430, vy: Math.sin(a) * 430, g: 0, dano: 9, vida: 2.4 }); } return 1; } },
    facas: { prep: () => .55, exec: (f, B) => { leque(f, B, 'faca', 3 + B.barra, 11); return .8; } },
    cartas: { prep: () => .5, exec: (f, B) => { for (let k = -3; k <= 3; k++) { const a = Math.atan2(P.y - 40 - (B.y - B.alto * .6), P.x - B.x) + k * .12; f.projs.push({ tipo: 'carta', x: B.x, y: B.y - B.alto * .6, vx: Math.cos(a) * 360, vy: Math.sin(a) * 360, g: 0, dano: 8, vida: 2.6, segue: .8 }); } return 1; } },
    moedas: { prep: () => .55, exec: (f, B) => { for (let k = 0; k < 7; k++) f.projs.push({ tipo: 'moeda', x: B.x, y: B.y - B.alto * .7, vx: (k - 3) * 95, vy: -480 - Math.abs(k - 3) * 30, g: GRAV * .9, dano: 8, vida: 3 }); return .9; } },
    cutelo: { prep: (f, B) => { marca(f, B.x + (B.dir > 0 ? 0 : -170), 170, .9); return .9; }, exec: (f, B) => { const m = f.marcas[0]; if (m && P.x > m.x && P.x < m.x + m.w && P.y > FLOOR - 90) ferir(20, B.x); tremor = 9; vfx.push({ tipo: 'corte', x: B.x + B.dir * 80, y: FLOOR - 50, dir: B.dir, t: 0, vida: .3, cor: f.K.fx }); return 1.3; } },
    remada: { prep: (f, B) => { marca(f, B.x - 200, 400, .75); return .75; }, exec: (f, B) => { if (Math.abs(P.x - B.x) < 200 && P.y > FLOOR - 60) ferir(14, B.x); vfx.push({ tipo: 'corte', x: B.x, y: FLOOR - 30, dir: B.dir, t: 0, vida: .35, cor: '#bfe8ff', largo: 1 }); onda(f, B.x, 1, 420, 26, 'onda'); onda(f, B.x, -1, 420, 26, 'onda'); return 1.1; } },
    mordida: { prep: (f, B) => { marca(f, B.x + (B.dir > 0 ? 20 : -220), 200, .6); return .6; }, exec: (f, B) => { B.x += B.dir * 120; const m = f.marcas[0]; if (m && P.x > m.x && P.x < m.x + m.w && P.y > FLOOR - 70) ferir(18, B.x); tremor = 6; return 1.2; } },
    salto: { prep: (f, B) => { B.alvoX = P.x; marca(f, P.x - 70, 140, 1, 'circulo'); return 1; }, exec: (f, B) => { B.st = 'salto'; B.tt = .55; B.sx = B.x; return null; } },
    terremoto: { prep: (f, B) => { marca(f, f.A[0], f.A[1] - f.A[0], .85, 'rola'); return .85; }, exec: (f, B) => { onda(f, B.x, 1, 460, 30, 'terra'); onda(f, B.x, -1, 460, 30, 'terra'); for (let k = 0; k < 3 + B.barra; k++) queda(f, P.x + rnd(-260, 260), .8 + k * .15, 50, 'pedra', 10); tremor = 10; sfx('trovao'); return 1.3; } },
    discurso: { prep: () => .7, exec: (f, B) => { onda(f, B.x, 1, 380, 36, 'som'); onda(f, B.x, -1, 380, 36, 'som'); setTimeout(() => { if (fase === f) { onda(f, B.x, 1, 380, 36, 'som'); onda(f, B.x, -1, 380, 36, 'som'); } }, 600); return 1.2; } },
    chuva: { prep: (f, B) => { for (let k = 0; k < 5 + B.barra; k++) queda(f, rnd(f.A[0] + 30, f.A[1] - 30), .9 + k * .12, 60, f.K.proj || 'pedra', 10); return .5; }, exec: () => .9 },
    misseis: { prep: (f, B) => { for (let k = 0; k < 3 + B.barra; k++) queda(f, P.x + (k - 1) * 130 + rnd(-30, 30), 1 + k * .2, 90, 'missil', 13); return .5; }, exec: () => 1 },
    artilharia: { prep: (f, B) => { const de = B.x, dir = Math.sign(P.x - B.x) || 1; for (let k = 0; k < 7; k++) queda(f, de + dir * (120 + k * 110), .8 + k * .18, 100, 'granada', 13); return .5; }, exec: () => 1.2 },
    conteiner: { prep: (f, B) => { for (let k = 0; k < 3; k++) queda(f, k === 0 ? P.x : rnd(f.A[0] + 60, f.A[1] - 260), 1.1 + k * .25, 120, 'conteiner', 16); return .6; }, exec: () => 1 },
    punho: { prep: (f, B) => { queda(f, P.x, 1.1, 150, 'punho', 22); return .6; }, exec: (f) => { tremor = 10; return 1.2; } },
    laser: { prep: (f, B) => { const alto = Math.random() < .5; linha(f, alto ? FLOOR - 110 : FLOOR - 24, 1, .45, 15); if (B.barra >= 1) setTimeout(() => fase === f && linha(f, alto ? FLOOR - 24 : FLOOR - 110, 1, .45, 15), 1100); return 1; }, exec: () => 1.1 },
    canhao: { prep: (f, B) => { linha(f, FLOOR - 24, 1.2, .6, 20, '#5ac8ff'); setTimeout(() => fase === f && linha(f, FLOOR - 110, 1, .6, 20, '#5ac8ff'), 1300); setTimeout(() => fase === f && linha(f, FLOOR - 24, .9, .6, 20, '#5ac8ff'), 2500); return 1.2; }, exec: () => 2.4 },
    teia: { prep: () => .55, exec: (f, B) => { atirar(f, { x: B.x, y: B.y, dir: B.dir, alto: B.alto }, 'teia', 8, null, true, { raiz: 1.2 }); return .8; } },
    algemas: { prep: () => .5, exec: (f, B) => { for (let k = 0; k < 2; k++) setTimeout(() => fase === f && atirar(f, { x: B.x, y: B.y, dir: B.dir, alto: B.alto }, 'algema', 8, P.x + (k ? 60 : -60), true, { raiz: 1 }), k * 220); return .8; } },
    gancho: { prep: () => .6, exec: (f, B) => { atirar(f, { x: B.x, y: B.y, dir: B.dir, alto: B.alto }, 'gancho', 6, null, true, { puxa: B }); return 1; } },
    teleporte: { prep: (f, B) => { vfx.push({ tipo: 'fumaca', x: B.x, y: B.y - 40, t: 0, vida: .6 }); B.oculto = 1; return .6; }, exec: (f, B) => { B.x = clamp(P.x - P.facing * 110, f.A[0] + 40, f.A[1] - 40); B.dir = P.x > B.x ? 1 : -1; B.oculto = 0; vfx.push({ tipo: 'fumaca', x: B.x, y: B.y - 40, t: 0, vida: .6 }); B.golpe = 'cutelo'; B.st = 'prepara'; B.tt = .5 * (DIF().windup || 1); marca(f, B.x + (B.dir > 0 ? 0 : -160), 160, B.tt); return null; } },
    emboscada: { prep: (f, B) => { B.oculto = 1; B.st = 'cava'; B.tt = 1.3; return null; }, exec: (f, B) => { const m = f.marcas[0]; if (m && P.x > m.x && P.x < m.x + m.w) ferir(17, B.x); B.oculto = 0; B.y = B.base; tremor = 8; vfx.push({ tipo: 'terra', x: B.x, y: FLOOR, t: 0, vida: .6 }); return 1.4; } },
    raizes: { prep: (f, B) => { const dir = Math.sign(P.x - B.x) || 1; for (let k = 0; k < 6; k++) marca(f, B.x + dir * (80 + k * 90) - 40, 80, .7 + k * .14, 'circulo', { raiz: 1, sozinho: 1 }); return .6; }, exec: () => 1.2 },
    nuvem: { prep: () => .5, exec: (f, B) => { for (const dx of [-120, 0, 120]) f.nuvens.push({ x: P.x + dx, r: 64, t: 0, vida: 2.6, dano: 7, tick: 0 }); return 1; } },
    cobrança: { prep: (f, B) => { marca(f, B.x - 130, 260, .8, 'circulo'); B.x += Math.sign(P.x - B.x) * Math.min(160, Math.abs(P.x - B.x) - 40); return .8; }, exec: (f, B) => { if (Math.abs(P.x - B.x) < 130 && P.y > FLOOR - 70) { ferir(14, B.x); B.hp = Math.min(B.max, B.hp + B.max * .05); aviso('JUROS! ELA SE CUROU COM O SEU DINHEIRO.'); } return 1.2; } },
    roleta: { prep: (f, B) => { const cor = Math.random() < .5 ? 0 : 1, w = (f.A[1] - f.A[0]) / 8; for (let k = 0; k < 8; k++) if (k % 2 === cor) marca(f, f.A[0] + k * w, w, 1.1, 'roleta', { corRoleta: cor }); return 1.1; }, exec: (f) => { for (const m of f.marcas) { if (P.x > m.x && P.x < m.x + m.w && P.y > FLOOR - 80) ferir(15, m.x + m.w / 2); vfx.push({ tipo: 'jato', x: m.x + m.w / 2, w: m.w, t: 0, vida: .5, cor: m.corRoleta ? '#1a1a1a' : '#c42a1a' }); } return 1.1; } },
    enterra: { prep: (f, B) => G.emboscada.prep(f, B), exec: (f, B) => G.emboscada.exec(f, B) },
    mergulho: { prep: (f, B) => G.emboscada.prep(f, B), exec: (f, B) => G.emboscada.exec(f, B) },
    submerso: { prep: (f, B) => G.emboscada.prep(f, B), exec: (f, B) => G.emboscada.exec(f, B) }
  };
  function leque(f, B, tipo, n, dano) { for (let i = 0; i < n; i++) atirar(f, { x: B.x, y: B.y, dir: B.dir, alto: B.alto }, tipo, dano, P.x + (i - (n - 1) / 2) * 90); }
  function corre(f, B, vel, tempo, rec, extra = {}) { B.st = 'corre'; B.vx = B.dir * vel; B.tt = tempo; B.rec = rec; B.corrida = extra; f.marcas.length = 0; sfx('whoosh'); return null; }
  function circulos(f, n, passo, w, dur, tipo, extra = {}) { for (let i = 0; i < n; i++) { const x = clamp(P.x + (i - (n - 1) / 2) * passo + rnd(-30, 30), f.A[0] + 40, f.A[1] - 40); marca(f, x - w / 2, w, dur, tipo, extra); } return dur; }
  function explodeCirculos(f, dano, vtipo, vul) { for (const m of f.marcas) { if (P.x > m.x && P.x < m.x + m.w) ferir(dano, m.x + m.w / 2); vfx.push({ tipo: vtipo, x: m.x + m.w / 2, w: m.w, t: 0, vida: .6, cor: f.K.fx }); } f.marcas.length = 0; return vul; }
  function iniciarGolpe(f) {
    const B = f.B, K = f.K, lista = K.golpes[Math.min(B.barra, K.golpes.length - 1)], g = lista[B.ataques % lista.length], w = DIF().windup || 1; B.ataques++; B.golpe = g; B.dir = P.x > B.x ? 1 : -1; B.st = 'prepara';
    if (Math.random() < .3) falaChefe(); const def = G[g] || G.tiros; const d = def.prep(f, B); if (d != null) { B.tt = d * w; for (const m of f.marcas) if (!m.sozinho) m.dur = Math.max(m.dur, B.tt); }
    sfx(['onda', 'cacauzilla', 'canhao', 'terremoto', 'punho'].includes(g) ? 'trovao' : 'tambor');
  }
  function executarGolpe(f) { const B = f.B, g = B.golpe, def = G[g] || G.tiros; const vul = def.exec(f, B); if (vul == null) return; f.marcas = f.marcas.filter((m) => m.sozinho && m.t < m.dur); B.st = 'recupera'; B.tt = vul * 1.05 * (DIF().recovery || 1); }
  function atualizarChefe(dt, f) {
    const B = f.B, A = f.A; if (!f.K || f.vencido) return; B.hit = Math.max(0, B.hit - dt); B.falaT = Math.max(0, B.falaT - dt);
    // perseguição: antes da arena o chefe foge na frente do herói, jogando coisas
    if (!f.arena) { B.dir = P.x > B.x ? 1 : -1; if (f.K.tipo === 'perseguicao' && P.x > 520 && B.x < B.home) { B.fugindo = 1; const alvo = Math.min(B.home, P.x + 380); B.x += clamp(alvo - B.x, -1, 1) * Math.min(330, Math.abs(alvo - B.x) * 3) * dt; B.dir = -1; B.tt -= dt; if (B.tt <= 0 && Math.abs(P.x - B.x) < 560) { atirar(f, { x: B.x, y: B.y, dir: -1, alto: B.alto }, f.K.proj, 9); B.tt = rnd(1.4, 2.2); } } else B.fugindo = 0; return; }
    if (f.cb || LUTA()?.tem?.(f.slug)) lutaNova(dt, f); else {
    if (f.K.juros && t - (B.ultimoDano || 0) > 2.5 && B.st !== 'recupera') B.hp = Math.min(B.max, B.hp + B.max * .02 * dt);
    if (B.stun > 0) { B.stun -= dt; return; }
    B.tt -= dt;
    if (B.st === 'espera') { if (B.tt <= 0) { B.st = 'anda'; B.tt = rnd(.8, 1.3); } }
    else if (B.st === 'anda') { const dx = P.x - B.x, quer = f.K.tipo === 'guindaste' ? Math.sign(B.home - B.x) * (Math.abs(B.home - B.x) > 6) : Math.abs(dx) > 170 ? Math.sign(dx) : Math.abs(dx) < 90 ? -Math.sign(dx) : 0; B.x += quer * 120 * (1 + B.barra * .15) * dt; B.dir = dx > 0 ? 1 : -1; if (B.tt <= 0) iniciarGolpe(f); }
    else if (B.st === 'prepara') { if (B.tt <= 0) executarGolpe(f); }
    else if (B.st === 'cava') { B.x += clamp(P.x - B.x, -1, 1) * 300 * dt; if (B.tt <= .55 && !f.marcas.length) marca(f, B.x - 70, 140, .55, 'circulo'); if (B.tt <= 0) { B.st = 'prepara'; B.tt = 0; executarGolpe(f); } }
    else if (B.st === 'salto') { const k = 1 - B.tt / .55; B.x = B.sx + (B.alvoX - B.sx) * k; B.y = B.base - Math.sin(k * Math.PI) * 220; if (B.tt <= 0) { B.y = B.base; B.x = B.alvoX; const m = f.marcas[0]; if (m && Math.abs(P.x - B.x) < 80 && P.y > FLOOR - 60) ferir(18, B.x); onda(f, B.x, 1, 420, 24, 'terra'); onda(f, B.x, -1, 420, 24, 'terra'); tremor = 10; f.marcas.length = 0; sfx('impacto'); B.st = 'recupera'; B.tt = 1.3 * (DIF().recovery || 1); } }
    else if (B.st === 'corre') { const cr = B.corrida || {}; B.x += B.vx * dt; const alto = cr.baixo ? 40 : 80; if (Math.abs(P.x - B.x) < B.larg * .7 && P.y > FLOOR - alto) { ferir(cr.rouba ? 10 : 18, B.x - B.vx * .1); if (cr.rouba && P.semPoder <= 0) { P.semPoder = 6; aviso('ELE ROUBOU SEU PODER POR 6 SEGUNDOS!'); } }
      if (B.x < A[0] + 40 || B.x > A[1] - 40) { B.x = clamp(B.x, A[0] + 40, A[1] - 40); if (cr.volta && !cr.voltou) { cr.voltou = 1; B.vx = -B.vx; B.dir = -B.dir; } else { B.vx = 0; B.st = 'recupera'; B.tt = (B.rec || 1) * (DIF().recovery || 1); tremor = 6; sfx('impacto'); } } else if (B.tt <= 0) { B.vx = 0; B.st = 'recupera'; B.tt = (B.rec || 1) * (DIF().recovery || 1); } }
    else if (B.st === 'recupera' || B.st === 'troca') { if (B.tt <= 0) { B.st = 'anda'; B.tt = rnd(.5, 1.1) / (1 + B.barra * .2); } }
    }
    B.x = clamp(B.x, A[0] + 40, A[1] - 40);
    if (!B.oculto && B.st !== 'corre' && B.st !== 'salto' && Math.abs(P.x - B.x) < B.larg * .6 && P.y > B.y - B.alto * .8 && P.y < B.y + 10 && P.inv <= 0) ferir(8, B.x);
    // horda: o chefe fica protegido enquanto houver capanga; cada leva derrubada abre a guarda
    if (f.K.tipo === 'horda') { const vivos = f.minions.filter((e) => !e.morto).length; if (B.escudo && vivos === 0 && f.leva > 0) { B.escudo = 0; B.stun = 3.5; B.abertoAte = t + 9; aviso('A GUARDA DELE CAIU! BATE AGORA!'); sfx('fanfarra'); }
      if (!B.escudo && t > (B.abertoAte || 0)) { B.escudo = 1; f.leva = (f.leva || 0) + 1; const tipos = CAPANGAS(f); for (let i = 0; i < 2 + Math.min(3, f.leva); i++) { const e = novoInimigo(pick(tipos), i % 2 ? A[1] - 30 - i * 20 : A[0] + 30 + i * 20); e.est = 'caca'; f.minions.push(e); } aviso('LEVA ' + f.leva + ': ' + (f.slug === 'general' ? 'O EXÉRCITO AVANÇA!' : 'SEGURANÇAS!')); } }
    if ((f.slug === 'contador' || f.slug === 'turbina' || (!ILH && f.K.terminal)) && !B.escudo && t > (B.abertoAte || 0) && !(f.slug === 'turbina' && f.hackFeito && B.barra === 0)) { B.escudo = 1; aviso(f.slug === 'contador' || f.K.terminal === 'cofre' ? 'ELE FECHOU A GUARDA DE NOVO. VOLTE AO COFRE!' : 'O ESCUDO VOLTOU! HACKEIE DE NOVO!'); }
  }
  // luta no estilo da campanha 1: o OrigensLuta decide o golpe, o aviso e a abertura; aqui só sincroniza o chefe
  function lutaNova(dt, f) { const LU = LUTA() || window.OrigensLuta, B = f.B;
    if (!f.cb) f.cb = LU.criar(f.slug, B.x, B.base, FLOOR, f.A[0], f.A[1], { alto: B.alto, larg: B.larg, windup: DIF().windup || 1, recovery: DIF().recovery || 1 });
    const k = f.cb; if (k.fase !== B.barra + 1) LU.trocar(k, B.barra + 1);
    if (B.stun > 0) { B.stun -= dt; B.st = 'recupera'; return; }
    LU.atualizar(k, dt, P, (n, x) => ferir(n, x), (ev) => { if (ev === 'cai') { tremor = Math.max(tremor, 4); sfx('impacto'); } else sfx(ev === 'golpe' ? 'whoosh' : 'tambor'); }, (n) => invocar(f, CAPANGAS(f), n));
    B.oculto = k.oculto ? 1 : 0;
    B.x = k.x; B.y = k.y; B.dir = k.estado === 'firing' || k.estado === 'windup' ? k.dir : (P.x > B.x ? 1 : -1);
    B.st = { windup: 'prepara', firing: 'golpe', recover: 'recupera', phaseChange: 'troca' }[k.estado] || 'anda'; B.tt = Math.max(0, k.dur - k.tempo); }
  // o cenário é a arena: saiu da faixa, contagem; longe demais ou contagem no fim, a luta recomeça
  function foraDaLuta(dt, f) { const A = f.A, d = P.x < A[0] ? A[0] - P.x : P.x > A[1] ? P.x - A[1] : 0;
    if (!d) { foraT = 0; return; } if (!foraT) aviso('VOLTA PRA LUTA OU ELA RECOMEÇA!'); foraT += dt;
    if (d > 220 || foraT > 2.5) { foraT = 0; sfx('vs'); irPara(cenaId, A[0] - 80); aviso('VOCÊ SAIU DA LUTA! ELA RECOMEÇOU DO ZERO.'); } }
  function quandoTrocaBarra(f) { if (!ILH) { safe(() => CFG.trocaBarra?.(f, IN)); return; } if (f.K.final && f.B.barra === 2) tocar('c3_x_pai_na_luta', () => {}); if (f.slug === 'coronel' && f.B.barra === 2) aviso('A CACAUZILLA LIGOU!'); }
  function atualizarFase(dt) {
    const f = fase; if (!f) return; const A = f.A;
    atualizarInimigos(dt, f); atualizarChefe(dt, f);
    // entrar na arena
    if (f.K && !f.arena && !f.vencido && !emLutaC1 && P.x > A[0] + 100) { S.flags.cp = { etapa: S.etapa, x: A[0] - 80 }; salvar(); f.inimigos = f.inimigos.filter((e) => e.x > A[0]); f.B.fugindo = 0; f.B.x = Math.max(f.B.x, A[0] + 300); hazard = null; f.gates = []; f.cair = 0;
      const vsId = CINC().vs?.(f.slug), comLugar = CFG.encontro !== false && LC1()?.tem?.(f.slug);
      const comecar = () => { if (LC1()?.tem?.(f.slug) && lutaC1(f)) return; enc = null; f.arena = true; f.B.st = 'espera'; f.B.tt = 1; P.x = Math.max(P.x, A[0] + 120); musica(f.K.final ? 'vilao' : f.r.firma >= 2 ? 'firma' : 'coronel'); falaChefe(); if (f.K.tipo === 'duelo' && f.K.duelo === 'repente') duelo(f); if (f.K.tipo === 'horda') { f.B.abertoAte = 0; } if (f.K.tipo === 'escuro') aviso('AS LUZES VÃO APAGAR. SIGA O BRILHO DA ARMA!'); };
      // com cutscene de VS (Ilhéus) o bate-papo já foi nela: só fecha a arena no lugar. Sem ela (Origens), o vilão vê o herói e conversa aqui mesmo
      if (comLugar) { if (vsId && RT()?.has?.(vsId)) tocar(vsId, () => encontro(f, comecar, true)); else encontro(f, comecar, false); } else tocar(vsId, comecar); }
    if (f.arena && f.cb) foraDaLuta(dt, f); else if (f.arena) P.x = clamp(P.x, A[0] + 16, A[1] - 16); else foraT = 0;
    // curas (acarajé)
    for (const q of f.curas) if (!q.pego && Math.abs(P.x - q.x) < 30 && P.y > FLOOR - 70) { q.pego = true; curasPegas.add(f.r.cena + ':' + (q.id || q.x)); P.hp = Math.min(P.max, P.hp + 35); sfx('plim'); aviso('ACARAJÉ! +35 DE VIDA'); }
    // projéteis
    for (const p of f.projs) { p.vida -= dt; if (p.segue) { const a = Math.atan2(P.y - 40 - p.y, P.x - p.x), v = Math.hypot(p.vx, p.vy); p.vx += (Math.cos(a) * v - p.vx) * p.segue * dt; p.vy += (Math.sin(a) * v - p.vy) * p.segue * dt; }
      p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot = (p.rot || 0) + dt * 8;
      if ((p.tipo === 'poca' || p.tipo === 'frasco') && p.y >= FLOOR) { f.pocas.push({ x: p.x, w: 90, vida: 5, cor: p.tipo === 'frasco' ? 'verde' : '' }); p.vida = 0; continue; }
      if (p.y >= FLOOR) { p.vida = 0; continue; }
      if (Math.abs(p.x - P.x) < 18 && p.y > P.y - 70 && p.y < P.y + 4) { ferir(p.dano, p.x); if (p.raiz && P.escudo <= 0) P.raiz = p.raiz; if (p.puxa && P.escudo <= 0) { P.vx = Math.sign(p.puxa.x - P.x) * 700; aviso('O GANCHO TE PUXOU!'); } p.vida = 0; } }
    f.projs = f.projs.filter((p) => p.vida > 0);
    for (const q of f.pocas) { q.vida -= dt; if (Math.abs(P.x - q.x) < q.w / 2 && P.ground) P.lento = .2; } f.pocas = f.pocas.filter((q) => q.vida > 0);
    for (const n of f.nuvens) { n.t += dt; n.tick -= dt; if (n.t > .35 && Math.abs(P.x - n.x) < n.r && P.y > FLOOR - 110 && n.tick <= 0) { ferir(n.dano, n.x); n.tick = .6; } } f.nuvens = f.nuvens.filter((n) => n.t < n.vida);
    for (const o of f.ondas) { o.x += o.dir * o.vel * dt; o.rot = (o.rot || 0) + o.dir * dt * 8; if (Math.abs(P.x - o.x) < 30 && P.y > FLOOR - o.alto) ferir(o.dano || 14, o.x - o.dir * 40); } f.ondas = f.ondas.filter((o) => o.x > A[0] - 80 && o.x < A[1] + 80);
    for (const m of f.marcas) { m.t += dt; if (m.sozinho && m.t >= m.dur && !m.feito) { m.feito = 1; if (P.x > m.x && P.x < m.x + m.w && P.y > FLOOR - 80) { ferir(12, m.x + m.w / 2); if (m.raiz) P.raiz = .8; } vfx.push({ tipo: m.raiz ? 'raiz' : 'jato', x: m.x + m.w / 2, w: m.w, t: 0, vida: .6, cor: f.K?.fx }); } } f.marcas = f.marcas.filter((m) => !m.sozinho || m.t < m.dur + .05 || !m.feito);
    for (const l of f.linhas) { l.t += dt; if (l.t > l.dur && l.t < l.dur + l.ativo && !l.acertou) { const pyT = P.y - 70, pyB = P.y; if (l.y > pyT && l.y < pyB && P.x > l.x0 && P.x < l.x1) { ferir(l.dano, P.x - 1); l.acertou = 1; } } } f.linhas = f.linhas.filter((l) => l.t < l.dur + l.ativo + .15);
    for (const q of f.quedas) { q.t += dt; if (q.t >= q.dur && !q.feito) { q.feito = 1; if (Math.abs(P.x - q.x) < q.w / 2 && P.y > FLOOR - 90) ferir(q.dano, q.x); vfx.push({ tipo: q.tipo === 'conteiner' || q.tipo === 'punho' ? 'terra' : 'boom', x: q.x, y: FLOOR, w: q.w, t: 0, vida: .55, cor: f.K?.fx }); if (q.w > 100) tremor = Math.max(tremor, 6); sfx('impacto'); } } f.quedas = f.quedas.filter((q) => q.t < q.dur + .1);
    // terminais (cofre e hack dentro da arena)
    // fuga: uma ameaça vem por trás (motos, maré, fogo)
    if (hazard && !f.arena) { const h = hazard; if (!h.ativo && P.x > h.de) { h.ativo = true; aviso(h.aviso || (h.ameaca === 'motos' ? 'O BONDE DAS MOTOS TÁ VINDO! CORRE!' : h.ameaca === 'mare' ? 'A MARÉ TÁ SUBINDO! CORRE PRA PASSARELA!' : 'A FÁBRICA PEGOU FOGO! CORRE!')); musica('tensao'); }
      if (h.ativo) { h.x += (P.x > h.ate ? 60 : 235) * dt; h.tick -= dt; if (P.x < h.x + 30 && h.tick <= 0) { ferir(10, h.x - 100); P.vx = 420; h.tick = .7; } if (h.ameaca === 'mare' && P.x < h.x + 80) P.lento = .2; if (P.x > h.ate + 200) { h.fim = (h.fim || 0) + dt; if (h.fim > 2) { hazard = null; aviso('ESCAPOU!'); musica(BASE_MUS); } } } }
    // parkour: portões de laser no laboratório e cargas caindo no porto
    for (const g of f.gates || []) { const ciclo = (t + g.fase) % 2.2, on = ciclo > 1.1; g.on = on; g.avisa = ciclo > .75 && ciclo <= 1.1; if (on && Math.abs(P.x - g.x) < 10 && P.y > FLOOR - 140) ferir(14, g.x - P.facing * 20); }
    if (f.cair && !f.arena) { f.cairT = (f.cairT || 2) - dt; if (f.cairT <= 0 && P.x > 600) { f.cairT = rnd(1.4, 2.2); f.quedas.push({ x: P.x + P.vx * .9 + rnd(-60, 60), t: 0, dur: 1, w: 110, tipo: 'conteiner', dano: 14 }); } }
  }
  /* LUTA COPIADA DA CAMPANHA 1 (CFG.lutaC1, ex.: OrigensC1): o motor da principal assume a tela, igual à Campanha 2 faz.
     Esta campanha pausa, devolve a barra de cima e os controles, e volta no fim com o resultado. */
  let emLutaC1 = false;
  const LC1 = () => CFG.lutaC1 || (ILH ? window.IlheusC1 : null); // no Ilhéus os 25 chefes lutam no motor da C1 (ilheus/luta-c1.js)
  function lutaC1(f) {
    const L = LC1(); if (!L?.iniciar) return false;
    aberto = false; cancelAnimationFrame(raf); keys.clear(); joyX = 0; joyA = 0; safe(devolverTopo); box.hidden = true; musica(null); salvar();
    const Xc = enc?.f === f ? enc.Xc : centroLuta(f); window.MotorArena = { cena: cenaId, centro: Xc, meia: MEIA, cor: f.K.fx || f.K.cor || '#ffd24a', slug: f.slug };
    let ok = false; try { ok = !!L.iniciar({ slug: f.slug, nome: f.K.nome, hora: R0().hora, heroi: HEROI(), visual: VIS(), cena: cenaId, centro: Xc }, (r) => voltarDaLutaC1(f, r)); } catch (e) { ok = false; console.warn('[motor] luta C1', e); }
    if (!ok) { window.MotorArena = null; aberto = true; box.hidden = false; window.dispatchEvent(new CustomEvent('controls-capture', { detail: { active: true } })); safe(controlesC1); last = 0; raf = requestAnimationFrame(quadro); return false; }
    emLutaC1 = true; return true;
  }
  function voltarDaLutaC1(f, r) {
    emLutaC1 = false; aberto = true; box.hidden = false; keys.clear(); joyX = 0; joyA = 0; window.dispatchEvent(new CustomEvent('controls-capture', { detail: { active: true } })); safe(controlesC1); last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(quadro);
    const Xc = window.MotorArena?.centro; window.MotorArena = null;
    if (fase !== f) { enc = null; return; }
    if (r === 'venceu' && Xc != null && CFG.encontro !== false) { // volta no MESMO lugar da luta: a cerca baixa, o vilão caído onde estava
      P.x = Xc - W / 2 + W * .36; P.y = FLOOR; P.vx = P.vy = 0; P.ground = true; P.facing = 1; cam = clamp(P.x - W * .36, 0, Math.max(0, largura() - W));
      f.B.x = Xc + 230; f.B.dir = -1; f.caido = 1; enc = { f, fase: 'abre', t: 0, Xc, atores: enc?.atores || [] }; poeiraCerca(Xc); } else enc = null;
    if (r === 'venceu') { f.arena = true; P.hp = Math.max(P.hp, Math.round(P.max * .5)); if (f.K.tipo === 'duelo' && f.K.duelo === 'repente') { aviso('ELE CAIU, MAS QUER O REPENTE! FECHA NA RIMA!'); duelo(f); } else vencer(); }
    else if (r === 'recuou') { P.x = f.A[0] - 80; aviso('VOCÊ SAIU DA ARENA. RESPIRA E VOLTA QUANDO QUISER.'); }
    else desmaiar();
  }
  function duelo(f) { // o duelo de repente: a luta inteira é um minigame de ritmo
    abrirMini('repente', (r) => { if (r.ok) { f.B.hp = 0; vencer(); } }, { ferir: (n) => { P.hp = Math.max(1, P.hp - n * (DIF().incomingDamage || 1)); flashT = .1; if (P.hp <= 1) { modo = null; desmaiar(); } }, vivo: () => P.hp > 1 }); }
  function vencer() {
    const f = fase; f.vencido = true; f.arena = false; f.B.morto = .001; f.projs.length = 0; limparAtaques(f); f.nuvens.length = 0; f.minions.forEach((e) => { e.morto = .001; }); delete S.flags.cp;
    if (!S.vencidos.includes(f.slug)) S.vencidos.push(f.slug); ganharXP(300 + S.vencidos.length * 40, XPID + '-chefe-' + f.slug, f.B.x, f.B.y - 120); musica(null);
    setTimeout(() => {
      const continuar = () => {
      if (f.K.final && CFG.fimFinal) { CFG.fimFinal(f, IN); return; }
      if (f.K.final) { const fim = () => { S.flags.zerou = 1; ganharPista('p87'); ganharPista('p88'); S.etapa = ROTA.length - 1; irPara(88, 900); salvar(); telaFim(); }; // o ato final jogável (Edilson no campo de batalha, Da Roça em 1989) entra por window.IlheusAtoFinal, se existir
        tocar('c3_x_sacrificio', () => { const AF = window.IlheusAtoFinal; if (AF && typeof AF.iniciar === 'function') { try { AF.iniciar({ tocar, fim, salvar, irPara, S }); return; } catch (e) { console.warn('[ilheus] ato final', e); } } tocar('c3_x_funeral', fim); }); return; }
      const seguir = () => tocar(CINC().conf?.(f.slug), () => { ganharPista('p' + f.r.cena); if (f.slug === 'coronel') S.flags.boneco = 1; if (f.r.ganha) ganharPoder(f.r.ganha); const seg = () => { safe(() => CFG.depoisChefe?.(f.slug, IN)); proximaEtapa(); }; if (f.r.ganha) setTimeout(seg, 3600); else seg(); });
      seguir(); };
      const conf = CINC().conf?.(f.slug), dep = CFG.encontro !== false && !(conf && RT()?.has?.(conf)) ? f.K.depois : null;
      if (dep?.length && fase === f) { f.caido = f.caido || 1; P.facing = f.B.x > P.x ? 1 : -1; if (!enc?.atores?.length) enc = { ...(enc || {}), f, fase: enc?.fase || 'depois', t: enc?.t || 0, Xc: enc?.Xc ?? centroLuta(f), atores: atoresDe(f, dep) }; else enc.atores = atoresDe(f, dep);
        conversa(dep, () => { f.caido = 0; if (enc?.f === f) enc = null; continuar(); }, null, posFala(f)); }
      else continuar();
    }, 1000);
  }
  /* =====================================================================
     O ENCONTRO COM O VILÃO (pedido da Andrea, 2026-12-11): "antes das batalhas o vilão via a pessoa, tinha um bate-papo,
     depois a batalha com uma transição pra arena... que dê pra identificar que a gente não foi pra outro cenário e sim tá
     no mesmo lugar" e "o bate-papo antes e depois que derrota o vilão".
     1) 've': o vilão vira, "!" em cima dele, barras de cinema entram;  2) 'fala': o bate-papo (K.intro) aqui no cenário,
     balão da C1 em cima de quem fala;  3) 'fecha': herói e vilão vão pros seus cantos, a cerca listrada sobe do chão nos
     dois lados, o resto do lugar escurece, placa com o nome do vilão e o lugar, clarão de VS;  4) 'luta': a luta da C1 roda
     com o MESMO cenário no fundo (window.MotorArena: cena + centro, lido por origens/lutas-arte.js e ilheus/luta-c1.js) e a
     mesma cerca nas bordas;  5) 'abre': volta no mesmo ponto, a cerca desce, o vilão fica caído soltando fumaça;
     6) 'depois': o bate-papo do fim (K.depois). Com cutscene própria de VS/confronto (Ilhéus) a conversa fica nela.
     ===================================================================== */
  let enc = null;
  const ALIADOS = new Set(['o_paulinha', 'o_lucia', 'o_bene', 'o_prof', 'o_chinelo_ouro', 'o_raimundo', 'o_rosa', 'o_antonio', 'reeis', 'c3_tia_paulinha']);
  const ehHeroi = (q) => q === HEROI() || (/^o_edilson/.test(q) && /^o_edilson/.test(HEROI()));
  const encTrava = () => !!enc && (enc.fase === 've' || enc.fase === 'fala' || enc.fase === 'fecha' || enc.fase === 'luta');
  // ARENA MAIOR (Andrea, 2026-12-12): a C1 tem meia-largura 430; aqui a cerca abre até 720 (1,5 tela) se o cenário couber,
  // e a câmera da luta segue o herói (game.js: arena.larga). Sem escurecer nada fora da cerca.
  const meiaLuta = () => Math.max(430, Math.min(720, Math.floor(largura() / 2) - 60));
  let MEIA = 430;
  function centroLuta(f) { MEIA = meiaLuta(); const lo = Math.min(MEIA + 60, largura() / 2), hi = Math.max(lo, largura() - MEIA - 60); return Math.round(clamp((P.x + f.B.x) / 2 + 40, lo, hi)); }
  function atoresDe(f, linhas) { const out = [], ja = new Set(); let na = 0, nv = 0;
    for (const [q] of linhas) { if (ja.has(q) || ehHeroi(q) || q === f.K.arte) continue; ja.add(q);
      const npc = npcsAqui().find((n) => (n.id === q || n.ref === q) && Math.abs(n.x - P.x) < 700); if (npc) continue;
      const amigo = ALIADOS.has(q), cai = f.caido; out.push({ quem: q, x: amigo ? P.x - 74 - na++ * 52 : f.B.x + (cai ? -70 : 96) + nv++ * (cai ? -50 : 50), dir: amigo ? 1 : -1, amigo }); }
    return out; }
  function posFala(f) { return (q) => { if (ehHeroi(q)) return { x: P.x, y: P.y - 66 }; const B = f.B;
    if (q === f.K.arte) return f.caido ? { x: B.x + 20, y: FLOOR - 46 } : { x: B.x, y: B.y - Math.min(200, (f.K.alto || 90) + 6) };
    const a = enc?.atores?.find((o) => o.quem === q); return a ? { x: a.x, y: FLOOR - 78 } : null; }; }
  function poeiraCerca(Xc) { for (const s of [-1, 1]) vfx.push({ tipo: 'terra', x: Xc + s * MEIA, y: FLOOR, w: 70, t: 0, vida: .6 }); }
  function encontro(f, depois, semFala) {
    keys.clear(); P.vx = 0; const Xc = centroLuta(f);
    enc = { f, fase: semFala ? 'fecha' : 've', t: 0, Xc, depois, atores: semFala ? [] : atoresDe(f, f.K.intro || []) };
    f.B.dir = P.x > f.B.x ? 1 : -1; P.facing = f.B.x > P.x ? 1 : -1; sfx(semFala ? 'tambor' : 'impacto'); }
  function atualizarEnc(dt) { const e = enc, f = e.f; if (!f || fase !== f) { enc = null; return; } if ((dlg && e.fase !== 'abre') || cut) return; e.t += dt;
    if (e.fase === 've') { P.vx = 0; f.B.dir = P.x > f.B.x ? 1 : -1; P.facing = f.B.x > P.x ? 1 : -1;
      if (e.t > .95) { const lin = f.K.intro || []; e.t = 0; if (!lin.length) { e.fase = 'fecha'; sfx('tambor'); } else { e.fase = 'fala'; conversa(lin, () => { e.fase = 'fecha'; e.t = 0; sfx('tambor'); }, null, posFala(f)); } } }
    else if (e.fase === 'fecha') { // cada um pro seu canto (igual o começo da luta da C1), a cerca sobe
      const hx = e.Xc - 210, bx = e.Xc + 230, vh = clamp(hx - P.x, -1, 1), vb = clamp(bx - f.B.x, -1, 1);
      P.x += vh * Math.min(Math.abs(hx - P.x), 260 * dt); P.vx = Math.abs(hx - P.x) > 2 ? vh * 200 : 0; P.facing = 1; P.y = FLOOR; P.ground = true;
      f.B.x += vb * Math.min(Math.abs(bx - f.B.x), 220 * dt); f.B.st = Math.abs(bx - f.B.x) > 2 ? 'anda' : 'espera'; f.B.dir = -1;
      for (const a of e.atores) if (a.amigo) a.x += clamp(e.Xc - MEIA - 70 - a.x, -1, 1) * Math.min(Math.abs(e.Xc - MEIA - 70 - a.x), 240 * dt); else a.x += clamp(e.Xc + MEIA + 70 - a.x, -1, 1) * Math.min(Math.abs(e.Xc + MEIA + 70 - a.x), 240 * dt);
      if (e.t > .3 && !e.poeira) { e.poeira = 1; poeiraCerca(e.Xc); tremor = Math.max(tremor, 6); sfx('trovao'); }
      if (e.t > 1.95 && !e.vs) { e.vs = 1; sfx('vs'); }
      if (e.t >= 2.3) { e.fase = 'luta'; P.vx = 0; f.B.st = 'espera'; const ir = e.depois; e.depois = null; ir?.(); } }
    else if (e.fase === 'abre') { if (e.t > 1.1) { if (f.caido && (f.K.depois || []).length) e.fase = 'depois'; else enc = null; } } }
  // a cerca da arena: poste de aço com faixa zebrada (pixel de 2 em 2, diagonal em degrau), lâmpada da cor do vilão e uma cortina de luz até o céu
  function cercaArena(g, x, chao, k, cor, tt) { if (!(k > 0)) return; x = Math.round(x / 2) * 2;
    const r = (X0, Y0, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(X0), Math.round(Y0), w, h); };
    const alto = Math.max(8, Math.round(116 * Math.min(1, k) / 2) * 2), top = chao - alto;
    g.save(); g.globalAlpha = .1 * Math.min(1, k); r(x - 8, 0, 16, chao, cor); g.globalAlpha = .45 * Math.min(1, k);
    for (let i = 0; i < 9; i++) { const yy = (i * 61 + tt * 110) % chao; r(x - 2, chao - yy - 10, 4, 10, cor); r(x - 6 + (i % 2) * 10, chao - ((yy * 1.7) % chao) - 4, 2, 4, cor); } g.restore();
    r(x - 18, chao - 8, 36, 8, '#16120e'); r(x - 16, chao - 8, 32, 2, '#5a5046'); r(x - 18, chao - 2, 36, 2, '#0a0806');
    r(x - 8, top, 16, alto - 8, '#141210');
    for (let yy = 0; yy < alto - 10; yy += 2) for (let cx = 0; cx < 12; cx += 2) r(x - 6 + cx, top + 2 + yy, 2, 2, ((cx + yy) / 2 + Math.floor(tt * 6)) % 8 < 4 ? '#e8c24c' : '#26221c');
    r(x - 6, top + 2, 2, alto - 12, 'rgba(255,255,255,.22)'); r(x + 4, top + 2, 2, alto - 12, 'rgba(0,0,0,.35)');
    r(x - 12, top - 6, 24, 8, '#1a1612'); r(x - 10, top - 6, 20, 2, '#6a6058');
    const on = Math.floor(tt * 4) % 2 === 0; r(x - 6, top - 16, 12, 10, '#1a1612'); r(x - 4, top - 14, 8, 8, on ? cor : '#3a2a1a'); r(x - 4, top - 14, 2, 2, 'rgba(255,255,255,.8)');
    if (on) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .22; r(x - 16, top - 24, 32, 24, cor); g.globalAlpha = .12; r(x - 26, top - 32, 52, 40, cor); g.restore(); } }
  window.CercaArena = cercaArena;
  function kCerca(e) { if (!e) return 0; if (e.fase === 'fecha') { const q = clamp((e.t - .3) / .55, 0, 1); return q < 1 ? Math.round((1 - Math.pow(1 - q, 3)) * 1.12 * 8) / 8 : 1; } if (e.fase === 'luta') return 1; if (e.fase === 'abre') return 1 - clamp((e.t - .5) / .5, 0, 1); return 0; }
  function desenharCaido(f) { const B = f.B, K = f.K, esc = K.escala || 1, deita = Math.round((K.larg || 40) * .5 * Math.max(1, esc * .9) + 4);
    c.save(); c.translate(Math.round(B.x), FLOOR - deita + 6); c.rotate(Math.PI / 2); safe(() => window.Art.drawCharacter(c, K.arte, 0, 0, { frame: 0, facing: -1, grounded: true, scale: esc, emotion: 'shock' })); c.restore();
    for (let i = 0; i < 7; i++) { const q = (t * .45 + i / 7) % 1, s = Math.round((4 + q * 14) / 2) * 2; c.globalAlpha = .5 * (1 - q); R(B.x + 20 + Math.sin(i * 2.1 + t) * 10 - s / 2, FLOOR - deita - 10 - q * 120, s, s, i % 2 ? '#4a4a50' : '#6a6a70'); }
    c.globalAlpha = 1; if (Math.floor(t * 9) % 5 === 0) { const sx = B.x + 8 + (Math.floor(t * 9) % 3) * 14; R(sx, FLOOR - deita - 6, 4, 4, '#fff6c0'); R(sx - 4, FLOOR - deita - 2, 4, 2, K.fx || '#ffd24a'); R(sx + 4, FLOOR - deita - 10, 2, 4, K.fx || '#ffd24a'); } }
  function desenharEncMundo() { const e = enc, f = e?.f || fase;
    if (f?.caido && f.K && f === fase) desenharCaido(f);
    if (!e || e.f !== fase) return; const B = f.B, cor = f.K.fx || f.K.cor || '#ffd24a';
    for (const a of e.atores) safe(() => window.Art.drawCharacter(c, a.quem, a.x, FLOOR, { frame: t, facing: a.dir, grounded: true, moving: e.fase === 'fecha', emotion: f.caido ? (a.amigo ? 'happy' : 'sad') : a.amigo ? 'shock' : 'smug' }));
    if (e.fase === 've' && !f.caido) { const sobe = e.t < .25 ? Math.round((1 - e.t / .25) * 12 / 2) * 2 : 0, y = Math.max(40, B.y - Math.min(200, (f.K.alto || 90)) - 44 + sobe), x = Math.round(B.x);
      R(x - 14, y - 2, 28, 34, '#1c1408'); R(x - 12, y, 24, 30, '#fff4e0'); R(x - 4, y + 4, 8, 14, '#d8342a'); R(x - 4, y + 21, 8, 6, '#d8342a'); R(x - 4, y + 32, 8, 6, '#1c1408'); R(x - 2, y + 32, 4, 4, '#fff4e0');
      if (e.t < .3) { c.globalAlpha = .6 * (1 - e.t / .3); for (const [dx, dy] of [[-26, -6], [22, -8], [-22, 18], [20, 16]]) R(x + dx, y + dy, 6, 4, '#fff4e0'); c.globalAlpha = 1; } }
    const k = kCerca(e); if (k <= 0) return;
    const L0 = e.Xc - MEIA, L1 = e.Xc + MEIA; // sem escurecer fora da cerca (Andrea não quer o fim da arena escuro)
    for (const x of [L0, L1]) cercaArena(c, x, FLOOR + 2, k, cor, t);
    if (e.fase === 'fecha' && e.t > .3 && e.t < .95) for (const x of [L0, L1]) for (let i = 0; i < 4; i++) { const q = ((e.t - .3) * 3 + i * .25) % 1; R(x - 18 + i * 10, FLOOR - q * 26, 4, 4, '#8a7a62'); } }
  function desenharEncTela() { const e = enc; if (!e || e.f !== fase) return; const f = e.f;
    const barra = e.fase === 've' ? Math.min(1, e.t / .4) : e.fase === 'fala' || e.fase === 'fecha' ? 1 : e.fase === 'abre' ? 1 - clamp(e.t / .8, 0, 1) : 0, bh = Math.round(barra * 40 / 2) * 2;
    if (bh > 0) { R(0, 0, W, bh, '#050308'); R(0, H - bh, W, bh, '#050308'); }
    if (e.fase === 'fecha' && e.t > .7) { const q = clamp((e.t - .7) / .25, 0, 1), sai = clamp((e.t - 1.95) / .2, 0, 1), yy = Math.round(-80 + q * 236 - sai * 240), nome = String(f.K.nome || '').toUpperCase(), sub = (f.K.titulo ? f.K.titulo + ' · ' : '') + String(R0().nome || '').toUpperCase(), w = Math.max(nome.length * 16, sub.length * 8) + 60;
      R(W / 2 - w / 2 - 4, yy - 4, w + 8, 66, '#1c1408'); R(W / 2 - w / 2, yy, w, 58, '#6a4424'); R(W / 2 - w / 2, yy, w, 4, '#9a6a3a'); R(W / 2 - w / 2, yy + 54, w, 4, '#3a2412');
      for (let x = W / 2 - w / 2 + 8; x < W / 2 + w / 2 - 8; x += 26) R(x, yy + 14, 14, 2, '#5a3a1e'); R(W / 2 - w / 2 + 6, yy + 6, 6, 6, '#2a1a0a'); R(W / 2 + w / 2 - 12, yy + 6, 6, 6, '#2a1a0a');
      px(c, nome, W / 2, yy + 10, f.K.fx || '#ffe24a', { s: 4 }); px(c, sub, W / 2, yy + 40, '#ffe9b0', { s: 2 }); }
    const fl = e.fase === 'fecha' ? clamp((e.t - 1.95) / .3, 0, 1) : e.fase === 'abre' ? 1 - clamp(e.t / .35, 0, 1) : 0;
    if (fl > 0) { c.fillStyle = `rgba(255,250,235,${fl.toFixed(3)})`; c.fillRect(0, 0, W, H); } }
  /* =====================================================================
     O GUIA E OS PORTÕES (pedido da Andrea, 2026-12-11: "dê um sentido pra essa campanha, eu consigo matar chefes que nem
     deviam ser mortos ainda, bloqueie partes e em cima tenha um pequeno guia do que fazer").
     CFG.passos(etapa, IN) devolve a lista de passos [{txt, ok(), npc?, chefe?}]. Enquanto falta um passo que não é o do
     chefe, uma barreira listrada fecha o caminho antes da arena (ou a saída, nas etapas sem chefe). O guia fica no canto
     de cima com o passo atual piscando; uma seta amarela aponta quem precisa ser procurado.
     ===================================================================== */
  function passosAgora() { const lista = safe(() => CFG.passos?.(R0(), IN), null); if (!lista?.length || !noPalco()) return null; let atual = -1;
    const res = lista.map((q, i) => { const ok = !!safe(() => q.ok(), false); if (!ok && atual < 0) atual = i; return { ...q, feito: ok }; }); return { lista: res, atual }; }
  const faltaAntes = (ps) => ps && ps.atual >= 0 && !ps.lista[ps.atual].chefe ? ps.lista[ps.atual] : null;
  function portaoX() { const f = fase; return f?.K && !f.vencido && !f.arena ? f.A[0] - 60 : null; }
  let portaoAviso = 0;
  function portao(dt) { portaoAviso = Math.max(0, portaoAviso - dt); const gx = portaoX(); if (gx == null) return; const falta = faltaAntes(passosAgora()); if (!falta) return;
    if (P.x > gx - 22) { P.x = gx - 22; if (P.vx > 0) P.vx = 0; if (!portaoAviso) { portaoAviso = 2.2; aviso('AINDA NÃO! ' + falta.txt.toUpperCase()); sfx('impacto'); vfx.push({ tipo: 'bloqueio', x: gx - 10, y: P.y - 40, t: 0, vida: .25 }); } } }
  function desenharPortao() { const ps = passosAgora(); if (!ps) return; const falta = faltaAntes(ps), gx = portaoX();
    if (falta && gx != null && gx > cam - 80 && gx < cam + W + 80) { const k = 1; window.CercaArena?.(c, gx - 34, FLOOR + 2, .9, '#ff4a3a', t); window.CercaArena?.(c, gx + 34, FLOOR + 2, .9, '#ff4a3a', t);
      for (const yy of [FLOOR - 92, FLOOR - 52]) { R(gx - 36, yy - 2, 72, 18, '#1a1410'); for (let i = 0; i < 68; i += 4) R(gx - 34 + i, yy, 4, 14, Math.floor((i + yy) / 12) % 2 ? '#e8e2d0' : '#d8342a'); R(gx - 34, yy, 68, 2, 'rgba(255,255,255,.35)'); }
      R(gx - 26, FLOOR - 132, 52, 26, '#1c1408'); R(gx - 24, FLOOR - 130, 48, 22, '#e8c24c'); px(c, 'PARE', gx, FLOOR - 124, '#2a1a0a', { s: 2 }); void k; }
    const alvo = falta?.npc && npcsAqui().find((n) => n.id === falta.npc); if (alvo && !dlg) { const b = Math.round(Math.abs(Math.sin(t * 4)) * 8 / 2) * 2, x = Math.round(alvo.x), y = FLOOR - 172 - b;
      R(x - 12, y - 2, 24, 14, '#1c1408'); R(x - 10, y, 20, 10, '#ffd24a'); R(x - 6, y + 10, 12, 4, '#1c1408'); R(x - 4, y + 10, 8, 2, '#ffd24a'); R(x - 2, y + 14, 4, 2, '#1c1408'); R(x - 8, y + 2, 4, 2, '#fff6c0'); } }
  let guiaHtml = null;
  function desenharGuia() { const el = box?.querySelector('.obj .guia'); if (!el) return; const ps = !modo && !cut && !fase?.arena && !encTrava() ? passosAgora() : null;
    const html = ps ? ps.lista.map((q, i) => `<u class="${q.feito ? 'ok' : i === ps.atual ? 'agora' : ''}">${String(typeof q.txt === 'function' ? q.txt() : q.txt).replace(/[<>&]/g, '')}</u>`).join('') : '';
    if (html === guiaHtml) return; guiaHtml = html; el.innerHTML = html; el.hidden = !html; }
  function proximaEtapa() { if (S.etapa < ROTA.length - 1) S.etapa++; const r = R0(); salvar(); cartaz = { titulo: r.nome.toUpperCase(), sub: r.obj, t: 0 }; viajar(r.cena, 200, () => { objetivoNovo(r.obj); entrarEtapa(); rotularBotoes(); parc.x = P.x - 70; }); }
  function entrarEtapa() { const r = R0(); if (!ILH) { if (r.cut && !S.flags['viu_' + r.cut]) { S.flags['viu_' + r.cut] = 1; salvar(); tocar(r.cut, () => { objetivoNovo(r.obj); safe(() => CFG.entrarEtapa?.(r, IN)); }); } else safe(() => CFG.entrarEtapa?.(r, IN)); return; } if (r.especial === 'onibus') { tocar('c3_x_onibus', () => { ganharPista('p89'); proximaEtapa(); }); } }

  /* =====================================================================
     o herói: movimento, golpes e poderes
     ===================================================================== */
  /* O HERÓI É O DA CAMPANHA 1, DUPLICADO (pedido do dono): os números, o combo do peido, o dash, o voo no gás,
     o papel com mira e a munição vêm copiados de game.js (paperAttack, fartAttack, dash e movePlayer), e os efeitos
     são os mesmos módulos da campanha 1 (CampaignVfx e Golpes). Só o desenho do objeto muda quando o herói é outro. */
  let audioC1 = null; const combo = { passo: 0, janela: 0 }, posImagens = [], particulas = [], textosC1 = [];
  function beep(freq = 440, dur = .09, type = 'square', volume = .025) { if (!som) return; volume *= window.DarocaAudio?.sfx?.() ?? 1; if (volume <= .0005) return; safe(() => { audioC1 = audioC1 || new (window.AudioContext || window.webkitAudioContext)(); audioC1.resume(); const o = audioC1.createOscillator(), g = audioC1.createGain(); o.type = type; o.frequency.setValueAtTime(freq, audioC1.currentTime); o.frequency.exponentialRampToValueAtTime(Math.max(35, freq * .5), audioC1.currentTime + dur); g.gain.setValueAtTime(volume, audioC1.currentTime); g.gain.exponentialRampToValueAtTime(.001, audioC1.currentTime + dur); o.connect(g); g.connect(audioC1.destination); o.start(); o.stop(audioC1.currentTime + dur); }); }
  function fxC1(x, y, color, count = 10, power = 90) { const amount = Math.min(12, Math.max(0, Math.round(count * .5)), Math.max(0, 96 - particulas.length)); for (let i = 0; i < amount; i++) particulas.push({ x, y, vx: rnd(-power, power), vy: rnd(-power, power * .35), life: rnd(.18, .48), max: .48, color, size: rnd(2, 4) }); }
  const flutuar = (x, y, text, color = '#fff4d1') => textosC1.push({ x, y, text, color, life: 1.2 });
  const BONC1 = () => ({ maxHP: 100, maxGas: 100, damageMultiplier: 1, moveSpeed: 280, dashCooldown: 1.1, projectileTier: 0, ...(safe(() => window.Progression?.bonuses?.(), null) || {}) });
  function pular() { if (P.ground && !cut && !dlg && P.raiz <= 0) { P.vy = -365; P.ground = false; sfx('passos'); } }
  /* ---------- OS GOLPES DO DA ROÇA: cópia EXATA do capítulo 1 (game.js: paperAttack, fartAttack, dash, pulo com voo de gás) ----------
     Os números, recargas, combos e alcances são os mesmos. O progresso do capítulo 1 (q.trained, q.almiro, q.miqueias, q.mota e a arma) vem do save dele. */
  const C1 = { q: { trained: true, almiro: true, miqueias: true, mota: true }, weapon: 0 };
  function lerC1() { const d = safe(() => JSON.parse(localStorage.getItem(SAVE1) || 'null'), null); if (d?.q) C1.q = { ...C1.q, ...d.q }; if (d) C1.weapon = Number(d.weapon) || 0; }
  let comboStep = 0, comboWindow = 0, ammoTimer = 0; const afterimages = [];
  function papel() {
    if (P.cd.papel > 0 || cut || dlg) return; if (P.papers <= 0) { if (!P.avisoPapel) { aviso(CFG.semMunicao || 'O PAPEL RECARREGA SOZINHO. USE O COMBO DE GÁS ENQUANTO ESPERA!'); P.avisoPapel = 1.5; } return; }
    const weapon = C1.weapon, q = C1.q; P.cd.papel = weapon === 2 ? .31 : .23; P.papers--; tremor = Math.max(tremor, 1.2); P.attack = .24; P.attackType = 'paper'; P.attackDuration = .24;
    const tier = q.miqueias ? Math.max(1, BON().projectileTier || 0) : 0, element = tier >= 2 ? 'electric' : tier === 1 ? 'fire' : null, damage = Math.round(((q.trained ? 28 : 18) + (weapon === 1 ? 14 : weapon === 2 ? 22 : 0)) * (BON().damageMultiplier || 1));
    const f = fase, bossAlvo = f?.K && (f.arena || f.B.fugindo) && !f.vencido ? { x: f.B.x, y: f.B.y - f.B.alto / 2, alvo: true } : null;
    const alvo = bossAlvo || alvosVivos().filter((e) => Math.sign(e.x - P.x) === P.facing && Math.abs(e.x - P.x) < 650).sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x)).map((e) => ({ x: e.x, y: (e.y || FLOOR) - 30 }))[0];
    const aim = alvo && Math.sign(alvo.x - P.x) === P.facing ? clamp(Math.atan2(alvo.y - (P.y - 32), Math.abs(alvo.x - P.x)), -.85, .85) : 0;
    if (ATQ() === 'chave') { shots.push({ tipo: 'chave', x: P.x + P.facing * 28, y: P.y - 32, vx: P.facing * Math.cos(aim) * 600, vy: Math.sin(aim) * 600, vida: 1.5, dano: damage, rot: 0, reto: 1 }); safe(() => window.CampaignVfx?.emit?.('cast', { x: P.x + P.facing * 26, y: P.y - 32, dir: P.facing, element: null })); sfx('whoosh'); return; }
    for (const spread of weapon === 2 ? [-.11, 0, .11] : [0]) { const v = weapon ? 680 : 600; shots.push({ tipo: 'papel', c1: { type: element ? 'papaia' : weapon === 2 ? 'case' : weapon === 1 ? 'ruler' : 'paper', element, owner: 'player' }, x: P.x + P.facing * 28, y: P.y - 32, vx: P.facing * Math.cos(aim + spread) * v, vy: Math.sin(aim + spread) * v, vida: 1.5, dano: damage, reto: true }); }
    safe(() => window.CampaignVfx?.emit?.('cast', { x: P.x + P.facing * 26, y: P.y - 32, dir: P.facing, element })); fxC1(P.x + P.facing * 30, P.y - 32, element === 'electric' ? '#a7e6f1' : element ? '#f7b76c' : '#f8f3da', 4, 35); beep(element ? 570 : 760, .045); }
  function peido() {
    if (!temPeido()) { parceiroGolpe(); return; } if (P.cd.peido > 0 || cut || dlg) return; const q = C1.q, chain = q.almiro && comboWindow > 0; comboStep = chain ? Math.min(3, comboStep + 1) : 1; const cost = comboStep === 3 ? 20 : comboStep === 2 ? 17 : 20;
    if (P.gas < cost) { if (!P.avisoGas) { aviso('SEU GÁS PRECISA RECARREGAR. ESPERE NO CHÃO!'); P.avisoGas = 1.5; } return; }
    P.gas -= cost; P.cd.peido = q.almiro ? (comboStep === 3 ? 1.5 : .24) : .9; comboWindow = q.almiro && comboStep < 3 ? .85 : 0; P.attack = .36; P.attackType = 'fart'; P.attackDuration = .36; tremor = Math.max(tremor, comboStep === 3 ? 9 : 4); beep(80 - comboStep * 8, .2, 'sawtooth', .045);
    const radius = comboStep === 3 ? 165 : comboStep === 2 ? 130 : 100; safe(() => window.Golpes?.gas?.(P.x, P.y, radius, comboStep, P.facing)); safe(() => window.CampaignVfx?.emit?.('gas', { x: P.x + P.facing * 9, y: P.y - 23, dir: P.facing, stage: comboStep, radius }));
    if (!window.Golpes) vfx.push({ tipo: 'gas', x: P.x - P.facing * 10, y: P.y - 20, t: 0, vida: .7 });
    const damage = Math.round((q.trained ? 55 : 34) * (comboStep === 3 ? 1.8 : comboStep === 2 ? 1.25 : 1) * (BON().damageMultiplier || 1));
    for (const e of alvosVivos()) if (Math.abs(e.x - P.x) < radius && Math.abs((e.y || FLOOR) - P.y) < 150) danoInimigo(e, damage);
    { const f = fase; if (f?.K && (f.arena || f.B.fugindo) && !f.vencido && Math.abs(f.B.x - P.x) < radius + f.B.larg / 2 && Math.abs(f.B.y - P.y) < 180) danoChefe(damage); }
    if (fase) fase.projs = fase.projs.filter((a) => Math.abs(a.x - P.x) >= radius); // o peido apaga os tiros inimigos dentro do raio, igual no capítulo 1
    flutuar(P.x, P.y - 85, comboStep === 3 ? 'COMBO 3! PEIDÃO SUPREMO!' : comboStep === 2 ? 'COMBO 2! PÓÓÓF!' : 'PÓÓÓF!', '#d8f887'); }
  /* JETPACK (CFG.jetpack): o mesmo voo do peido da campanha 1, mas o empuxo sai de dois botijões nas costas.
     Fumaça cinza e faísca laranja descem do bocal; o desenho da mochila fica no rig do Da Roça (art.js, look.jetpack). */
  const VIS = () => safe(() => CFG.visual?.(HEROI(), S), null);
  const temJato = () => typeof CFG.jetpack === 'function' ? !!safe(() => CFG.jetpack(HEROI(), S), false) : !!CFG.jetpack;
  const voandoJato = () => keys.has('jump') && !P.ground && P.gas > 0 && (temPeido() || temJato()) && P.raiz <= 0;
  function fumacaJato(dt) { const e = VIS()?.escala || 1, bx = P.x - P.facing * 20 * e, by = P.y - 12 * e;
    // fumaça do jato (Andrea: "voo e peido sem graça"): baforadas que nascem pequenas e quentes, incham, freiam e sobem
    // devagar, ficando cinza claro; perto do chão o jato levanta poeira para os lados.
    if (Math.random() < dt * 34) particulas.push({ k: 'fumo', x: bx + rnd(-3, 3), y: by + 16 * e, vx: rnd(-26, 26) - P.vx * .25, vy: rnd(120, 190), life: rnd(.6, .95), max: .95, size: rnd(5, 8), cresce: rnd(16, 26), color: pick(['#8a8a86', '#a4a29c', '#74726e', '#bcb8b0']) });
    if (Math.random() < dt * 26) particulas.push({ x: bx + rnd(-2, 2), y: by + 10 * e, vx: rnd(-40, 40), vy: rnd(160, 240), life: .28, max: .28, size: 2, color: pick(['#fff2a0', '#ffb040', '#ff7a2a', '#e8502a']) });
    const alt = FLOOR - P.y; if (alt < 150 && Math.random() < dt * 30 * (1 - alt / 150)) { const d = Math.random() < .5 ? -1 : 1; particulas.push({ k: 'fumo', x: bx + d * rnd(4, 14), y: FLOOR - 4, vx: d * rnd(120, 220), vy: rnd(-40, -10), life: rnd(.4, .7), max: .7, size: rnd(4, 6), cresce: rnd(10, 18), color: pick(['#b8a07a', '#a08a66', '#c8b490']) }); } }
  function dash() {
    if (!temDash()) { if (P.cd.dash <= 0 && !cut && !dlg) { P.cd.dash = 1.5; aviso(CFG.semDash || 'SEM DASH NESTA CAMPANHA'); } return; } if (cut || dlg || P.raiz > 0) return; const q = C1.q; if (!q.mota && !q.trained) { aviso('VENÇA O FUTEBOL DO MOTA PARA APRENDER O DASH!'); return; } if (P.cd.dash > 0) return;
    const dir = keys.has('left') || joyA < -.15 ? -1 : keys.has('right') || joyA > .15 ? 1 : P.facing; safe(() => window.CampaignVfx?.emit?.('dash', { x: P.x, y: P.y - 3, dir }));
    P.dash = .2; P.dashDir = dir; P.cd.dash = BON().dashCooldown || 1.1; P.facing = dir; P.vx = dir * 600; P.inv = Math.max(P.inv, .18); P.jaBateu = new Set(); fxC1(P.x, P.y - 22, '#c0dfb8', 18, 130); beep(310, .08, 'sawtooth'); }
  const alvosVivos = () => fase ? fase.inimigos.concat(fase.minions).filter((e) => !e.morto) : [];
  function chefeAlcance(x, r) { const f = fase; return f?.K && (f.arena || f.B.fugindo) && !f.vencido && Math.abs(f.B.x - x) < r + f.B.larg / 2 && Math.abs(f.B.y - P.y) < 160; }
  function areaDano(x, r, n) { for (const e of alvosVivos()) if (Math.abs(e.x - x) < r && Math.abs((e.y || FLOOR) - P.y) < 120) danoInimigo(e, n); if (chefeAlcance(x, r)) danoChefe(n); }
  function usarPoder() { if (cut || dlg) return; let id = S.poderes[S.poder % Math.max(1, S.poderes.length)]; if (!id) { aviso(ILH ? 'Você ainda não tem um poder de Ilhéus.' : 'Você ainda não tem nenhum poder.'); return; } if (P.semPoder > 0) { aviso('SEU PODER FOI ROUBADO! ESPERE ' + Math.ceil(P.semPoder) + 's'); return; } if (P.cd.poder > 0) return;
    P.cd.poder = PODERES[id].recarga; P.attack = .4; P.attackType = 'fart'; const id0 = id; id = PODERES[id].usa || id; safe(() => CFG.poderUsado?.(id0, P));
    if (id === 'pimenta') { vfx.push({ tipo: 'fogo', x: P.x, y: P.y - 46, dir: P.facing, t: 0, vida: .95, tick: 0 }); sfx('whoosh'); }
    if (id === 'ima') { shots.push({ tipo: 'ima', x: P.x + P.facing * 20, y: P.y - 46, vx: P.facing * 470, vy: -150, vida: 1.3, dano: 22, rot: 0 }); sfx('whoosh'); }
    if (id === 'rede') { shots.push({ tipo: 'rede', x: P.x + P.facing * 20, y: P.y - 50, vx: P.facing * 520, vy: -120, vida: 1.2, dano: 30 }); sfx('whoosh'); }
    if (id === 'carona') { vfx.push({ tipo: 'carro', x: P.x - P.facing * 520, dir: P.facing, t: 0, vida: 1.6, bateu: new Set() }); sfx('buzina'); tremor = 5; }
    if (id === 'faisca') { // o raio do eletricista pula de inimigo em inimigo
      const pts = [[P.x + P.facing * 20, P.y - 46]], usados = new Set(); let de = { x: P.x, y: P.y - 40 };
      for (let k = 0; k < 5; k++) { let melhor = null, md = k ? 260 : 420; for (const e of alvosVivos()) { if (usados.has(e)) continue; const d = Math.hypot(e.x - de.x, (e.y - 30) - de.y); if (d < md) { md = d; melhor = e; } } if (!melhor) break; usados.add(melhor); danoInimigo(melhor, 45); melhor.stun = Math.max(melhor.stun, .5); de = { x: melhor.x, y: melhor.y - 30 }; pts.push([de.x, de.y]); }
      if (chefeAlcance(P.x, 420)) { danoChefe(48); pts.push([fase.B.x, fase.B.y - fase.B.alto / 2]); }
      if (pts.length === 1) pts.push([P.x + P.facing * 300, P.y - 40]); vfx.push({ tipo: 'raio', pts, t: 0, vida: .45 }); sfx('trovao'); tremor = 3; }
    if (id === 'escudo') { P.escudo = 2.5; sfx('fanfarra'); }
    if (id === 'chinelo') { shots.push({ tipo: 'chinelo', x: P.x + P.facing * 16, y: P.y - 44, vx: P.facing * 620, vy: 0, vida: 1.6, dano: 34, volta: 1, bateu: new Set(), t: 0 }); sfx('whoosh'); }
    if (id === 'arraia') { P.giro = .5; P.inv = .5; vfx.push({ tipo: 'arraia', x: P.x, y: P.y, t: 0, vida: .5 }); for (const e of alvosVivos()) if (Math.abs(e.x - P.x) < 150 && Math.abs(e.y - P.y) < 120) { danoInimigo(e, 50); e.vx = Math.sign(e.x - P.x) * 500; } if (chefeAlcance(P.x, 150)) danoChefe(52); sfx('whoosh'); } }
  function trocarPoder() { if (S.poderes.length < 2) return; S.poder = (S.poder + 1) % S.poderes.length; aviso('PODER: ' + PODERES[S.poderes[S.poder]].nome); sfx('plim'); }
  function ganharPoder(id) { if (!S.poderes.includes(id)) S.poderes.push(id); S.poder = S.poderes.indexOf(id); banner = { tipo: 'poder', id, t: 0, vida: 3.4 }; sfx('fanfarra'); salvar(); }
  function ganharPista(id) { if (!L.PISTAS[id] || S.pistas.includes(id)) return; S.pistas.push(id); aviso((CFG.novaPista || 'NOVA PISTA NO QUADRO: ') + L.PISTAS[id].titulo.toUpperCase()); ganharXP(45, XPID + '-pista-' + id); salvar(); }

  function fisica(dt) {
    const d = D(), lim = [30, largura() - 30], dirK = (keys.has('right') && !(joyX > 0) ? 1 : 0) - (keys.has('left') && !(joyX < 0) ? 1 : 0), dir = P.raiz > 0 ? 0 : (dirK || joyA), sens = safe(() => window.ControlSettings?.getSensitivity?.(), 1) || 1;
    P.lento = Math.max(0, P.lento - dt); P.raiz = Math.max(0, P.raiz - dt); P.semPoder = Math.max(0, P.semPoder - dt); P.escudo = Math.max(0, P.escudo - dt); P.giro = Math.max(0, P.giro - dt);
    safe(() => window.CampaignVfx?.update?.(dt)); safe(() => window.Golpes?.atualizar?.(dt));
    if (!cut && !dlg && !modo && !banner) { if (keys.has('paper')) papel(); if (keys.has('fart')) peido(); } P.avisoPapel = Math.max(0, (P.avisoPapel || 0) - dt); P.avisoGas = Math.max(0, (P.avisoGas || 0) - dt);
    comboWindow = Math.max(0, comboWindow - dt); if (!comboWindow) comboStep = 0; ammoTimer += dt; if (ammoTimer > 1.1) { ammoTimer = 0; P.papers = Math.min(30, P.papers + 1); }
    for (const a of afterimages) a.life -= dt; for (let i = afterimages.length - 1; i >= 0; i--) if (afterimages[i].life <= 0) afterimages.splice(i, 1);
    if (P.dash > 0) { P.vx = P.dashDir * 600; afterimages.push({ x: P.x, y: P.y, facing: P.facing, life: .2 }); for (const e of alvosVivos()) if (!P.jaBateu.has(e) && Math.abs(e.x - P.x) < 30 && Math.abs((e.y || FLOOR) - P.y) < 52) { P.jaBateu.add(e); danoInimigo(e, 30); } P.dash = Math.max(0, P.dash - dt); if (P.dash === 0) P.vx = clamp(P.vx, -BON().moveSpeed, BON().moveSpeed); }
    else { const alvo = dir * BON().moveSpeed * (P.lento > 0 ? .5 : 1), ac = (dir ? (P.ground ? 1800 : 1150) : (P.ground ? 2200 : 950)) * sens; P.vx += clamp(alvo - P.vx, -ac * dt, ac * dt); if (Math.abs(P.vx) < .1) P.vx = 0; if (dir) P.facing = Math.sign(dir); }
    if (keys.has('jump') && !P.ground && P.gas > 0 && (temPeido() || temJato()) && P.raiz <= 0) { if (P.vy > -235) P.vy = Math.max(-235, P.vy - 1050 * dt); P.gas = Math.max(0, P.gas - 17 * dt); if (temJato()) fumacaJato(dt); else if (Math.random() < .35) vfx.push({ tipo: 'faisca', x: P.x, y: P.y + 3, t: 0, vida: .25, cor: '#bed970' }); }
    P.vy += 850 * dt; const prevY = P.y; P.x = clamp(P.x + P.vx * dt, lim[0], lim[1]); P.y += P.vy * dt; P.ground = false;
    if (P.vy >= 0) { if (P.y >= FLOOR) { P.y = FLOOR; P.vy = 0; P.ground = true; } for (const [px2, py, pw] of (d.plataformas || []).concat(fase?.plats || [])) if (P.x > px2 - 8 && P.x < px2 + pw + 8 && prevY <= py + 3 && P.y >= py) { P.y = py; P.vy = 0; P.ground = true; } }
    if (P.y < 95) { P.y = 95; P.vy = Math.max(0, P.vy); }
    P.anim += Math.abs(P.vx) * dt / 18.3; if (P.ground && P.hp < P.max && !fase && !morto) P.hp = Math.min(P.max, P.hp + dt * 2.5);
    P.inv = Math.max(0, P.inv - dt); P.attack = Math.max(0, P.attack - dt); for (const k in P.cd) P.cd[k] = Math.max(0, P.cd[k] - dt); if (!keys.has('jump')) P.gas = Math.min(BON().maxGas, P.gas + dt * (P.ground ? (BON().gasRegen || 16) : (BON().airGasRegen || 6)));
    for (const q of particulas) { q.x += q.vx * dt; q.y += q.vy * dt; if (q.k === 'fumo') { const fr = Math.pow(.04, dt); q.vx *= fr; q.vy = q.vy * fr - 34 * dt; q.size += q.cresce * dt; } else q.vy += 180 * dt; q.life -= dt; } for (let i = particulas.length - 1; i >= 0; i--) if (particulas[i].life <= 0) particulas.splice(i, 1);
    for (const d2 of textosC1) { d2.y -= dt * 30; d2.life -= dt; } for (let i = textosC1.length - 1; i >= 0; i--) if (textosC1[i].life <= 0) textosC1.splice(i, 1);
    const f = fase;
    for (const s of shots) { s.vida -= dt; s.t = (s.t || 0) + dt;
      if (s.tipo === 'chinelo') { if (s.t > .5) { const a = Math.sign(P.x - s.x); s.vx += a * 2400 * dt; s.vx = clamp(s.vx, -700, 700); if (Math.abs(P.x - s.x) < 20 && s.t > .7) s.vida = 0; } s.y += ((P.y - 44) - s.y) * dt * 3; s.x += s.vx * dt; s.rot = (s.rot || 0) + dt * 20;
        for (const e of alvosVivos()) if (!s.bateu.has(e) && Math.abs(e.x - s.x) < 26 && s.y > e.y - e.st.alto && s.y < e.y + 6) { s.bateu.add(e); danoInimigo(e, s.dano); } if (f && !s.bateu.has(f.B) && chefeAlcance(s.x, 10) && s.y > f.B.y - f.B.alto - 10 && s.y < f.B.y + 10) { s.bateu.add(f.B); danoChefe(s.dano); } continue; }
      if (s.tipo === 'ima') { s.rot += dt * 14; s.x += s.vx * dt; s.vy += 380 * dt; s.y += s.vy * dt; let bate = s.y > FLOOR - 8 || s.vida <= 0; // ÍMÃ DE FERRADURA: crava onde bate, puxa a lataria e solta um pulso
        if (!bate && f) for (const e of alvosVivos()) if (Math.abs(e.x - s.x) < (e.st.larg || 22) && s.y > (e.y || FLOOR) - (e.st.alto || 60) && s.y < (e.y || FLOOR) + 6) { danoInimigo(e, s.dano); bate = true; break; }
        if (!bate && f?.K && (f.arena || f.B.fugindo) && !f.vencido && !f.B.oculto && Math.abs(f.B.x - s.x) < f.B.larg * .7 && s.y > f.B.y - f.B.alto - 10 && s.y < f.B.y + 10) { danoChefe(s.dano); bate = true; }
        if (bate) { s.vida = 0; vfx.push({ tipo: 'ima', x: s.x, t: 0, vida: 1.15, pulso: false }); sfx('plim'); } continue; }
      if (s.tipo === 'chave') { s.rot = (s.rot || 0) + dt * 22; (s.tr || (s.tr = [])).unshift({ x: s.x, y: s.y, rot: s.rot }); if (s.tr.length > 5) s.tr.length = 5; } s.x += s.vx * dt; if (!s.reto) s.vy += (s.tipo === 'rede' ? 400 : 120) * dt; s.y += s.vy * dt; if (s.y > FLOOR - 4) s.vida = 0; if (!f) continue;
      for (const e of alvosVivos()) if (s.vida > 0 && Math.abs(e.x - s.x) < (e.st.larg || 22) && s.y > (e.y || FLOOR) - (e.st.alto || 60) && s.y < (e.y || FLOOR) + 6) { danoInimigo(e, s.dano); if (s.tipo === 'rede') e.stun = 3; s.vida = 0; }
      if (f.K && s.vida > 0 && (f.arena || f.B.fugindo) && !f.vencido && !f.B.oculto && Math.abs(f.B.x - s.x) < f.B.larg * .7 && s.y > f.B.y - f.B.alto - 10 && s.y < f.B.y + 10) { danoChefe(s.dano); if (s.tipo === 'rede' && !f.B.escudo) { f.B.stun = .9; if (f.B.st === 'corre') { f.B.st = 'recupera'; f.B.tt = 1; } } s.vida = 0; } }
    // chave que bate: faísca de metal (TÉIM), pedacinhos quentes e a chave quicando para trás girando
    for (const s of shots) if (s.tipo === 'chave' && s.vida <= 0 && !s.faiscou) { s.faiscou = 1; const d = Math.sign(s.vx) || 1;
      for (let k = 0; k < 12; k++) particulas.push({ x: s.x, y: s.y, vx: -d * rnd(40, 260) + rnd(-60, 60), vy: rnd(-260, 40), life: rnd(.2, .45), max: .45, size: k < 4 ? 3 : 2, color: pick(['#ffffff', '#fff2a0', '#ffd050', '#ff9a2a']) });
      for (let k = 0; k < 3; k++) particulas.push({ k: 'fumo', x: s.x, y: s.y, vx: rnd(-30, 30), vy: rnd(-40, 0), life: .35, max: .35, size: 4, cresce: 20, color: '#c8c4bc' });
      vfx.push({ tipo: 'chaveVolta', x: s.x, y: s.y, vx: -d * 140, vy: -260, rot: s.rot, t: 0, vida: .7 }); vfx.push({ tipo: 'teim', x: s.x, y: s.y - 10, t: 0, vida: .45 }); }
    for (let i = shots.length - 1; i >= 0; i--) if (shots[i].vida <= 0) shots.splice(i, 1);
    for (const v of vfx) { v.t += dt;
      if (v.tipo === 'fogo') { v.x = P.x; v.dir = P.facing; v.tick -= dt; if (v.tick <= 0 && f) { v.tick = .1; for (const e of alvosVivos()) if ((e.x - P.x) * v.dir > 0 && Math.abs(e.x - P.x) < 190 && Math.abs((e.y || FLOOR) - P.y) < 100) danoInimigo(e, 14); if (f.K && (f.B.x - P.x) * v.dir > 0 && chefeAlcance(P.x, 190)) danoChefe(13); } }
      if (v.tipo === 'ima' && f) { for (const e of alvosVivos()) if (Math.abs(e.x - v.x) < 230 && Math.abs((e.y || FLOOR) - FLOOR) < 140) { e.x += clamp(v.x - e.x, -280 * dt, 280 * dt); e.stun = Math.max(e.stun || 0, .25); }
        if (v.t >= .75 && !v.pulso) { v.pulso = true; tremor = Math.max(tremor, 5); sfx('trovao'); for (const e of alvosVivos()) if (Math.abs(e.x - v.x) < 125) danoInimigo(e, 34); if (f.K && chefeAlcance(v.x, 135)) { danoChefe(30); if (!f.B.escudo) f.B.stun = Math.max(f.B.stun || 0, .8); } } }
      if (v.tipo === 'carro') { v.x += v.dir * 900 * dt; if (f) { for (const e of alvosVivos()) if (!v.bateu.has(e) && Math.abs(e.x - v.x) < 50) { v.bateu.add(e); danoInimigo(e, 140); e.vx = v.dir * 300; } if (f.K && !v.bateu.has(f.B) && chefeAlcance(v.x, 40)) { v.bateu.add(f.B); danoChefe(110); if (!f.B.escudo) f.B.stun = .8; } } } }
    for (const v of vfx) if (v.tipo === 'chaveVolta') { v.x += v.vx * dt; v.vy += 900 * dt; v.y += v.vy * dt; v.rot += dt * 16; if (v.y > FLOOR - 4) { v.y = FLOOR - 4; v.vy = -v.vy * .35; v.vx *= .5; } }
    for (let i = vfx.length - 1; i >= 0; i--) if (vfx[i].t >= vfx[i].vida) vfx.splice(i, 1);
    atualizarParceiro(dt);
  }

  /* =====================================================================
     interação: pessoas, pistas, páginas do caderno, mascote, saídas e terminais
     ===================================================================== */
  const PAGINAS = !ILH ? {} : { 63: [1380, 'Caderno do pai, pág. 1: "Motor E-1. Combustível: casca de cacau fermentada. Rendimento: infinito, se a válvula estiver calibrada."'], 70: [3200, 'Pág. 2: "Ilhéus brilhou hoje. O sócio disse que eu sou um idiota por não cobrar. Prefiro ser idiota a ser rico."'],
    73: [3300, 'Pág. 3: "Ele quer vender pro exército. Eu disse não. Ele sorriu. Nunca vi um sorriso tão frio."'], 77: [3300, 'Pág. 4: "A praga chegou nas fazendas. Não foi o vento. Eu achei os saquinhos."'],
    79: [3300, 'Pág. 5: "Se eu sumir, o motor vai junto. Vou esconder dentro de um carro velho. Um dia vou dar pro meu filho."'], 85: [3300, 'Pág. 6: "Filho, se tu achou esse caderno: a válvula é o coração. Quem tiver ela, decide se o motor acende casa ou apaga gente."'] };
  const npcsAqui = () => L.NPCS.filter((n) => n.cena === cenaId && (n.cena !== 88 || S.flags.zerou));
  const desenhoNpc = (n) => n.arte || (n.ref ? n.ref : n.id) ;
  function procurarPerto() {
    perto = null; if (cut || dlg || modo) return; const r = R0();
    for (const n of npcsAqui()) if (Math.abs(P.x - n.x) < 70) { perto = { tipo: 'npc', n, rotulo: 'FALAR COM ' + (n.nome || '').toUpperCase(), x: n.x }; return; }
    if (fase?.arena) for (const tm of fase.terminais) if (Math.abs(P.x - tm.x) < 60) { perto = { tipo: 'terminal', tm, rotulo: tm.rotulo, x: tm.x }; return; }
    const pista = Object.entries(L.PISTAS).find(([id, q]) => q.cena === cenaId && !S.pistas.includes(id) && !CHEFE_DA_CENA[cenaId] && Math.abs(P.x - q.x) < 60);
    if (pista && !(cenaId === 63 && pista[0] === 'p63')) { perto = { tipo: 'pista', id: pista[0], rotulo: 'EXAMINAR', x: pista[1].x }; return; }
    if (cenaId === 63) { const C = CASA(); for (const it of C) if (!S.flags['pegou_' + it.id] && Math.abs(P.x - it.x) < 60) { perto = { tipo: 'casa', it, rotulo: it.rotulo, x: it.x }; return; } }
    const pg = PAGINAS[cenaId]; if (pg && !S.paginas.includes(cenaId) && Math.abs(P.x - pg[0]) < 50) { perto = { tipo: 'pagina', rotulo: 'PEGAR PÁGINA DO CADERNO', x: pg[0] }; return; }
    const mx = ILH ? safe(() => window.IlheusFirma?.mascoteX?.(cenaId), null) : null; if (mx && !S.fotos.includes(cenaId) && Math.abs(P.x - mx) < 90) { perto = { tipo: 'foto', rotulo: 'FOTOGRAFAR O MASCOTE', x: mx }; return; }
    { const ex = extraPerto(); if (ex) { perto = ex; return; } }
    // saída para a próxima etapa (cenários sem chefe)
    if (noPalco() && !r.chefe && r.especial !== 'funeral' && P.x > largura() - 160) { perto = { tipo: 'sair', rotulo: r.especial === 'rodoviaria' ? 'EMBARCAR NO ÔNIBUS' : r.especial === 'casa' ? 'SAIR DE CASA' : 'SEGUIR VIAGEM', x: largura() - 100 }; return; }
  }
  const CHEFE_DA_CENA = Object.fromEntries(ROTA.filter((r) => r.chefe).map((r) => [r.cena, r.chefe]));
  // a casa revirada: o que o Da Roça examina antes de sair
  const CASA = () => { const C = window.IlheusLugaresA?.CASA || { NOTA: 90, OFI: 700, QUARTO: 480, COZ: 260 }; return [
    { id: 'nota', x: C.NOTA * 2, rotulo: 'EXAMINAR OS PAPÉIS' },
    { id: 'uniforme', x: C.COZ * 2 + 120, rotulo: 'OLHAR O UNIFORME DO PAI' },
    { id: 'gaveta', x: C.QUARTO * 2 + 160, rotulo: 'ABRIR A GAVETA TRANCADA' },
    { id: 'caixa', x: C.OFI * 2 + 60, rotulo: 'ABRIR A CAIXA DE FERRAMENTAS' },
    { id: 'parede', x: C.OFI * 2 + 260, rotulo: 'OLHAR A PAREDE ESCONDIDA' }]; };
  function usarCasa(it) {
    if (it.id === 'nota') { S.flags.pegou_nota = 1; tocar('c3_x_nota', () => { ganharPista('p63'); objetivoNovo('A nota mandou ir pra Ilhéus. Antes, ache o que o pai deixou: a caixa de ferramentas e a gaveta trancada.'); }); }
    if (it.id === 'uniforme') conversa([['daroca', 'O uniforme da companhia de luz. "EDILSON — ELETRICISTA". Tá rasgado na manga, igual quando ele caiu do poste em 2015.'], ['daroca', 'Tem um bolso costurado por dentro. Vazio. Ele escondia alguma coisa aqui.', 'confused']], () => { S.flags.pegou_uniforme = 1; salvar(); });
    if (it.id === 'caixa') conversa([['daroca', 'A caixa de ferramentas do pai. Reviraram, mas não levaram nada... só olharam.'], ['daroca', 'Tem um alicate com o cabo enrolado de fita azul. Ele sempre dizia: "esse aqui já segurou um raio".'], ['daroca', '...Tá formigando na minha mão. Tá formigando MUITO.', 'shock']], () => { S.flags.pegou_caixa = 1; ganharPoder('faisca'); });
    if (it.id === 'gaveta') { if (!S.flags.pegou_nota) { conversa([['daroca', 'Trancada com um cadeado elétrico. Tem fio saindo por trás. Antes vou ver aqueles papéis no chão.', 'confused']]); return; }
      conversa([['daroca', 'Um cadeado elétrico. O pai fez isso: só abre se a corrente chegar certinho na lâmpada.']], () => abrirMini('fiacao', (r) => { if (!r.ok) return; S.flags.pegou_gaveta = 1; conversa([['daroca', 'Abriu! Uma chave... a chave RESERVA do carro a gás. Com um chaveirinho de cacau.', 'shock'], ['daroca', 'Embaixo, um bilhete: "chama que ele vem". Chama quem? O CARRO?', 'confused']], () => ganharPoder('carona')); })); }
    if (it.id === 'parede') conversa([['daroca', 'Atrás do guarda-roupa... uma parede cheia de desenho. Engrenagem, válvula, fio, cacau.'], ['daroca', 'Fotos de Ilhéus ligadas com barbante vermelho. E uma foto velha com um rapaz cabeludo... de bigode preto.', 'confused'], ['daroca', 'Desde quando o meu pai desenha MOTOR?', 'shock']], () => { S.flags.pegou_parede = 1; salvar(); });
  }
  function usar() { if (cut) { avancarCut(); return; } if (dlg) { avancarDlg(); return; } if (!perto || performance.now() - dlgFim < 450) return; const p = perto;
    if (p.tipo === 'npc') falarCom(p.n);
    if (p.tipo === 'casa') usarCasa(p.it);
    if (p.tipo === 'pista') { const q = L.PISTAS[p.id]; conversa([['daroca', q.texto, 'confused']], () => ganharPista(p.id)); }
    if (p.tipo === 'pagina') { const pg = PAGINAS[cenaId]; S.paginas.push(cenaId); conversa([['daroca', pg[1]]], () => { aviso(`PÁGINA DO CADERNO ${S.paginas.length}/6`); if (S.paginas.length === 6) { P.max += 20; P.hp = P.max; aviso('CADERNO COMPLETO! VIDA MÁXIMA +20'); } salvar(); }); }
    if (p.tipo === 'foto') { S.fotos.push(cenaId); flashT = .3; sfx('plim'); aviso(`MASCOTE FOTOGRAFADO ${S.fotos.length}/10`); if (S.fotos.length === 10) conversa([['daroca', 'Dez fotos. Em todas, o mascote tá olhando pra MIM. Não pra câmera. Pra mim.', 'shock'], ['daroca', 'Isso não é mascote. É um olho. O "sorriso" que o pai falou... é ISSO.', 'taunted']], () => { P.max += 20; P.hp = P.max; aviso('MISSÃO DO MASCOTE COMPLETA! VIDA MÁXIMA +20'); salvar(); }); else salvar(); }
    if (p.tipo === 'terminal') { const f = fase, tm = p.tm; if (!f.B.escudo) { aviso('O ESCUDO JÁ ESTÁ ABERTO! BATE NELE!'); return; }
      abrirMini(tm.tipo, (r) => { if (r.ok) { f.B.escudo = 0; f.B.stun = 3; f.B.abertoAte = t + 10; f.B.hp = Math.max(1, f.B.hp - f.B.max * .15); aviso(tm.tipo === 'cofre' ? 'O COFRE ABRIU! OS LIVROS CAÍRAM EM CIMA DELE!' : 'DRONES HACKEADOS! O ESCUDO CAIU!'); sfx('fanfarra'); } }, { senha: 1989, ferir: (n) => { P.hp = Math.max(1, P.hp - n); flashT = .1; } }); }
    if (p.tipo === 'extra') usarExtra(p);
    if (p.tipo === 'sair') { const r = R0(); if (ILH && r.especial === 'casa' && !(S.flags.pegou_nota && S.flags.pegou_caixa && S.flags.pegou_gaveta)) { conversa([['daroca', 'Ainda não. ' + (!S.flags.pegou_nota ? 'Aqueles papéis no chão da sala...' : !S.flags.pegou_caixa ? 'A caixa de ferramentas do pai, lá no fundo...' : 'A gaveta trancada do quarto...'), 'confused']]); return; }
      { const falta = faltaAntes(passosAgora()); if (falta) { conversa([[HEROI(), 'Ainda não. ' + (typeof falta.txt === 'function' ? falta.txt() : falta.txt) + '.', 'confused']]); return; } }
      if (r.requer && !S.poderes.includes(r.requer)) { conversa([[HEROI(), r.requerFala || 'Ainda falta uma coisa aqui.', 'confused']]); return; }
      if (r.especial === 'hub' && !S.poderes.includes('rede')) { conversa([['daroca', 'O Netinho tá no píer esperando. Ele viu a van do meu pai.', 'confused']]); return; }
      proximaEtapa(); }
  }
  /* ---------- BICOS e MISTÉRIOS (dados em extras.js) ---------- */
  const LUTA = () => (CFG.luta ? window.OrigensLuta : null), LUTART = () => window.OrigensLutaArte; let foraT = 0; // lutas novas do Origens (dist/origens/luta.js)
  const EXT3 = () => (ILH ? window.IlheusExtras : CFG.extras?.()) || null, XB = () => EXT3()?.BICOS || [];
  const sumiuPanama = new Set();
  const bicoPronto = (b) => (b.itens || []).every((it) => S.itens.includes(b.id + ':' + it.cena));
  function falarBico(n) { const E = EXT3(); if (!E) return false; S.bicos = S.bicos || {};
    const entrega = XB().find((b) => S.bicos[b.id] === 1 && (b.entrega || b.quem) === n.id && bicoPronto(b));
    if (entrega) { conversa(entrega.entregaFala || entrega.fim, () => concluirBico(entrega), n.id); return true; }
    const novo = XB().find((b) => b.quem === n.id && !S.bicos[b.id]);
    if (novo) { conversa(novo.pedido, () => { S.bicos[novo.id] = 1; aviso('BICO NOVO: ' + novo.nome.toUpperCase()); sfx('plim'); salvar(); }, n.id); return true; }
    const ativo = XB().find((b) => b.quem === n.id && S.bicos[b.id] === 1);
    if (ativo) { conversa([[n.id, ativo.lembra]], null, n.id); return true; }
    return false; }
  function concluirBico(b) { S.bicos[b.id] = 2; ganharXP(b.xp, 'c3-bico-' + b.id, P.x, P.y - 90); if (b.vida) { P.max += b.vida; } P.hp = P.max; sfx('fanfarra');
    aviso('BICO CONCLUÍDO: ' + b.nome.toUpperCase() + (b.vida ? ` · VIDA MÁXIMA +${b.vida}` : '')); salvar(); if (b.cut) tocar(b.cut); }
  function extraPerto() { const E = EXT3(); if (!E || fase?.arena) return null;
    for (const b of XB()) if (S.bicos?.[b.id] === 1) for (const it of b.itens || []) if (it.cena === cenaId && !S.itens.includes(b.id + ':' + it.cena) && Math.abs(P.x - it.x) < 60) return { tipo: 'extra', sub: 'item', b, it, rotulo: it.rotulo, x: it.x };
    const m = E.MARCAS.find((q) => q.cena === cenaId && !S.marcas.includes(cenaId)); if (m && Math.abs(P.x - m.x) < 55) return { tipo: 'extra', sub: 'marca', m, rotulo: 'EXAMINAR A MARCA NA PAREDE', x: m.x };
    const k = E.CARTAS.find((q) => q.cena === cenaId && !S.cartas.includes(cenaId)); if (k && sumiuPanama.has(cenaId) && Math.abs(P.x - k.x) < 55) return { tipo: 'extra', sub: 'carta', k, rotulo: 'PEGAR A CARTA', x: k.x };
    return null; }
  function usarExtra(p) { const E = EXT3();
    if (p.sub === 'item') { S.itens.push(p.b.id + ':' + p.it.cena); sfx('plim'); const n = p.b.itens.filter((it) => S.itens.includes(p.b.id + ':' + it.cena)).length, tot = p.b.itens.length;
      const fim = () => { aviso(tot > 1 ? `${p.b.nome.toUpperCase()} ${n}/${tot}` : 'ACHOU! VOLTE E ENTREGUE'); salvar(); };
      if (p.it.fala) conversa([['daroca', p.it.fala, 'confused']], fim); else fim(); }
    if (p.sub === 'marca') { S.marcas.push(cenaId); flashT = .2; sfx('plim'); ganharXP(60, 'c3-marca-' + cenaId, P.x, P.y - 90);
      conversa([['daroca', 'Uma engrenagem com um raio no meio, riscada na pedra. É o desenho do caderno do pai!', 'shock'], ['daroca', 'Embaixo, bem pequeno: ' + p.m.verso, 'confused']], () => { aviso(`A ROTA DA LUZ ${S.marcas.length}/${E.MARCAS.length}`); salvar();
        if (S.marcas.length === E.MARCAS.length) tocar('c3_x_rota_luz', () => { P.max += 25; P.hp = P.max; ganharXP(600, 'c3-misterio-rota', P.x, P.y - 90); aviso('MISTÉRIO RESOLVIDO: A ROTA DA LUZ · VIDA MÁXIMA +25'); salvar(); conselho(); }); }); }
    if (p.sub === 'carta') { S.cartas.push(cenaId); sfx('plim'); ganharXP(60, 'c3-carta-' + cenaId, P.x, P.y - 90);
      conversa([['daroca', p.k.carta + '. O homem de chapéu deixou cair... ou deixou de propósito.', 'confused'], ['daroca', p.k.verso, 'confused']], () => { aviso(`O HOMEM DO PANAMÁ ${S.cartas.length}/${E.CARTAS.length}`); salvar();
        if (S.cartas.length === E.CARTAS.length) tocar('c3_x_panama', () => { P.max += 25; P.hp = P.max; ganharXP(600, 'c3-misterio-panama', P.x, P.y - 90); aviso('MISTÉRIO RESOLVIDO: O HOMEM DO PANAMÁ · VIDA MÁXIMA +25'); salvar(); conselho(); }); }); }
  }
  function conselho() { const E = EXT3(); if (!E?.MARCAS.length || S.flags.conselho || S.marcas.length < E.MARCAS.length || S.cartas.length < E.CARTAS.length) return; S.flags.conselho = 1; salvar(); setTimeout(() => tocar('c3_x_conselho'), 900); }
  function desenharExtras() { const E = EXT3(); if (!E) return;
    for (const b of XB()) if (S.bicos?.[b.id] === 1) for (const it of b.itens || []) if (it.cena === cenaId && !S.itens.includes(b.id + ':' + it.cena)) { E.brilho(c, it.x, FLOOR - 12, '#5ac8ff', t, 12); E.item(c, it.tipo, it.x, FLOOR, t); }
    const m = E.MARCAS.find((q) => q.cena === cenaId && !S.marcas.includes(cenaId)); if (m) E.marca(c, m.x, FLOOR - 70, t, Math.abs(P.x - m.x) < 220);
    const k = E.CARTAS.find((q) => q.cena === cenaId && !S.cartas.includes(cenaId));
    if (k && !fase?.arena) { if (!sumiuPanama.has(cenaId)) { const d = Math.abs(P.x - k.x); if (d < 280) { sumiuPanama.add(cenaId); panamaT = { x: k.x, t: 0 }; sfx('misterio'); aviso('QUEM ERA AQUELE HOMEM DE CHAPÉU?'); }
        else if (!(() => { const o = window.__c3Onibus; return o && o.id === cenaId && performance.now() - o.t < 300 && Math.abs(o.x + 90 - k.x) < 190; })()) safe(() => window.Art.drawCharacter(c, 'c3n_panama', k.x, FLOOR, { frame: t * .3, facing: P.x < k.x ? -1 : 1, grounded: true })); }
      else { E.brilho(c, k.x, FLOOR - 12, '#e8a020', t, 10); E.carta(c, k.x, FLOOR, t); } }
    if (panamaT && panamaT.t < 1.4) { panamaT.t += 1 / 60; const q = panamaT.t / 1.4; c.globalAlpha = Math.max(0, 1 - q * 1.6); safe(() => window.Art.drawCharacter(c, 'c3n_panama', panamaT.x, FLOOR, { frame: 0, facing: -1, grounded: true })); c.globalAlpha = 1;
      for (let i = 0; i < 22; i++) { const a = Math.sin(i * 12.9898) * 43758.5453, h = a - Math.floor(a), d = q * (20 + h * 60); c.globalAlpha = (1 - q) * .7; R(panamaT.x + Math.cos(h * TAU) * d - 3, FLOOR - 50 + Math.sin(h * TAU) * d * .7 - q * 30, 6, 6, i % 3 ? '#d8d0b8' : '#efe6c8'); } c.globalAlpha = 1; }
  }
  let panamaT = null;
  function painelExtras() { const E = EXT3(); if (!E) return ''; S.bicos = S.bicos || {};
    const li = XB().map((b) => { const st = S.bicos[b.id] || 0, nm = L.NPCS.find((n) => n.id === b.quem)?.nome || ''; const tot = (b.itens || []).length, n = (b.itens || []).filter((it) => S.itens.includes(b.id + ':' + it.cena)).length;
      return `<li>${st === 2 ? '✔' : st === 1 ? '▶' : '·'} <b>${b.nome}</b> — ${st === 0 ? 'fale com ' + nm : st === 2 ? 'concluído' : b.dica + (tot > 1 ? ` (${n}/${tot})` : '')}</li>`; }).join('');
    const feitos = XB().filter((b) => S.bicos[b.id] === 2).length;
    return `<p><b>Bicos (missões secundárias):</b> ${feitos}/${XB().length}</p><ul class="c3-bicos">${li}</ul>` + (!E.MARCAS.length ? '' : `<p><b>Mistério · A Rota da Luz:</b> marcas de engrenagem com raio riscadas pela cidade (${S.marcas.length}/${E.MARCAS.length})</p><p><b>Mistério · O Homem do Panamá:</b> um senhor de chapéu aparece de longe e some, deixando cartas (${S.cartas.length}/${E.CARTAS.length})</p>`); }
  // a conversa da HISTÓRIA vem antes do bico (bug da Dona Rosa: o bico dela tomava a primeira conversa, o 'falou_o_rosa' nunca
  // marcava e a etapa não fechava). Primeira vez: fala da história, marca, e só então oferece o bico na sequência.
  function falarCom(n) { const id = n.id, primeira = !S.flags['falou_' + id] && (n.falas || []).length;
    if (!primeira && falarBico(n)) return;
    const fal = n.falas.map(([q, tx, em]) => [q, tx, em]);
    const depois = () => { depois0(); salvar(); if (primeira && !dlg && !modo) falarBico(n); };
    const depois0 = () => { S.flags['falou_' + id] = 1;
      if (n.poder && !S.poderes.includes(n.poder)) { if (!n.mini) { conversa(n.ganhou || [[n.id, 'Toma. É teu.']], () => ganharPoder(n.poder)); return; }
        abrirMini(n.mini, (r) => r?.ok ? conversa(n.ganhou || [[n.id, 'Isso! Toma, é teu.']], () => ganharPoder(n.poder)) : conversa(n.perdeu || [[n.id, 'Quase! Fala comigo de novo pra tentar.']]), n.miniOpts); return; }
      if (n.flag && !S.flags[n.flag]) { S.flags[n.flag] = 1; if (n.aviso) aviso(n.aviso); if (n.vida) { P.max += n.vida; P.hp = P.max; } salvar(); }
      if (n.missao === 'pimenta' && !S.poderes.includes('pimenta')) abrirMini('acaraje', (r) => r.ok ? conversa([['c3_zeze', 'Arretado! Toma: acarajé com pimenta ARRETADA. Quem come solta fogo pela boca!']], () => ganharPoder('pimenta')) : conversa([['c3_zeze', 'Ôxe, quase! Fala comigo de novo que a gente tenta.']]));
      else if (n.missao === 'rede' && !S.poderes.includes('rede')) abrirMini('pescaria', (r) => r.ok ? conversa([['c3_netinho', 'Que robalo! Toma a rede. Ela é tua agora.']], () => { ganharPoder('rede'); objetivoNovo('A van foi pra ponte. Siga viagem pelo fim da praia.'); }) : conversa([['c3_netinho', 'Escapou! Bora de novo.']]));
      else if (n.missao === 'volei' && !S.flags.volei) abrirMini('volei', (r) => { if (r.ok) { S.flags.volei = 1; P.hp = P.max; conversa([['c3n_voleibol', 'Dez toques! Tá bom: ontem à noite um homem de terno desceu de um iate e entrou numa van de sorvete. Sorvete às três da manhã, entendeu?']]); salvar(); } });
      else if (n.missao === 'escudo' && !S.poderes.includes('escudo')) abrirMini('quebracacau', (r) => r.ok ? conversa([['c3_taina', 'Isso! Ritmo de colhedor. Toma a casca: mais dura que o coração do Coronel.']], () => ganharPoder('escudo')) : conversa([['c3_taina', 'Perdeu o ritmo! De novo, que o cacau não espera.']]));
      else if (n.missao === 'chinelo' && !S.poderes.includes('chinelo')) ganharPoder('chinelo');
      else if (n.missao === 'arraia' && !S.poderes.includes('arraia')) abrirMini('jangada', (r) => r.ok ? conversa([['c3_mestre_arraia', 'Voltou inteiro! Agora gira, menino: rabo de arraia!']], () => ganharPoder('arraia')) : conversa([['c3_mestre_arraia', 'O mar te derrubou. Ele ensina assim. Tenta de novo.']]));
      else if (n.missao === 'hack' && !S.flags.hackTurbina) abrirMini('hack', (r) => { if (r.ok) { S.flags.hackTurbina = 1; aviso('O ESCUDO DO COMANDANTE VAI COMEÇAR DESLIGADO!'); salvar(); } });
      else if (n.missao === 'lauro' && !S.flags.mapa) { S.flags.mapa = 1; aviso('VOCÊ GANHOU O MAPA DE ILHÉUS! (MENU → MAPA)'); salvar(); } };
    if (S.flags['falou_' + id] && !n.missao) conversa([fal[fal.length - 1]], null, id); else conversa(fal, depois, id);
  }
  // o mundo atrás do minigame quase não aparece: desenha UMA vez numa foto e reusa (antes redesenhava o cenário inteiro a cada quadro e o minigame engasgava no celular)
  let fotoMini = null, fotoMiniDe = null;
  function fundoMini() { const j = modo?.jogo; if (!fotoMini || fotoMiniDe !== j || fotoMini.width !== cv.width || fotoMini.height !== cv.height) { c.save(); desenharMundo(); c.restore(); fotoMini = fotoMini || document.createElement('canvas'); fotoMini.width = cv.width; fotoMini.height = cv.height; fotoMini.getContext('2d').drawImage(cv, 0, 0); fotoMiniDe = j; return; }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false; c.drawImage(fotoMini, 0, 0); c.restore(); }
  function conversa(linhas, fim, foco, pos) { keys.clear(); P.vx = 0; dlg = { linhas, i: 0, typed: 0, fim, foco, pos }; }
  function avancarDlg() { if (!dlg) return; const Lh = dlg.linhas[dlg.i]; if (dlg.typed < Lh[1].length) { dlg.typed = Lh[1].length; return; } dlg.i++; dlg.typed = 0; sfx('plim'); if (dlg.i >= dlg.linhas.length) { const f = dlg.fim; dlg = null; dlgFim = performance.now(); safe(() => balao && balao.esconder()); f?.(); } }
  function viajar(cena, x, depois) { fadeT = 1; keys.clear(); setTimeout(() => { irPara(cena, x); depois?.(); }, 380); }
  function irPara(id, x) { cenaId = id; P.x = clamp(x, 30, largura() - 30); P.y = FLOOR; P.vx = P.vy = 0; P.ground = true; cam = clamp(P.x - W * .36, 0, Math.max(0, largura() - W)); shots.length = 0; vfx.length = 0; fase = noPalco() ? criarFase() : null; if (!fase) hazard = null; S.flags['visitou' + id] = 1;
    if (!ILH) { musica(CFG.musicaCena?.(id, ROTA.find((r) => r.cena === id), S) || BASE_MUS); return; }
    musica(id === 88 ? null : id === 63 ? 'tensao' : (ROTA.find((r) => r.cena === id)?.firma || 0) >= 2 ? 'firma' : 'ilheus'); }
  function abrirMini(id, fim0, opts) { const fim = (r) => { if (r?.ok) ganharXP(90, null, P.x, P.y - 90); fim0?.(r); }; window.__ilheusToque = toque || safe(() => matchMedia('(pointer: coarse)').matches, false); safe(() => balao && balao.esconder()); const j = MINI()?.criar(id, opts); if (!j) { fim?.({ ok: true }); return; } keys.clear(); P.vx = 0; modo = { tipo: 'mini', jogo: j, fim, t: 0 }; }

  /* ---------- cutscenes ---------- */
  function tocar(id, depois) { if (!id || !RT()?.has?.(id)) { depois?.(); return; } keys.clear(); P.vx = 0; window.__somCutscene = som; const s = RT().create(id, {}); s.preview = true; cut = { s, depois, id }; }
  function avancarCut() { if (cut) RT().advance(cut.s); }
  function pularCut() { if (!cut) return; let n = 0; while (!cut.s.done && n++ < 999) RT().advance(cut.s); }
  function musica(id) { if (!som) id = null; safe(() => MUS()?.tocar?.(id)); }

  /* ---------- desmaio, fim e avisos ---------- */
  function desmaiar() { morto = true; keys.clear(); musica(null); painelHtml(`<h2>VOCÊ DESMAIOU</h2><p>${pick(CFG.desmaio || ['A Tia Paulinha mandou uma marmita pelo motoboy. Bora de novo?', 'A Dona Zezé mandou um acarajé pelo correio. Bora de novo?', 'O pai não desistiu de tu. Não desiste dele.'])}</p><button type="button" data-a="volta">▶ TENTAR DE NOVO</button><button type="button" data-a="sair">SALVAR E SAIR</button>`, (a) => { voltarDoDesmaio(); if (a === 'sair') { salvar(); fechar(); } }); }
  function voltarDoDesmaio() { morto = false; modo = null; P.hp = P.max; P.inv = 1.5; P.raiz = P.semPoder = 0; const cp = S.flags.cp; if (cp && cp.etapa === S.etapa) irPara(ROTA[cp.etapa].cena, cp.x); else irPara(cenaId, Math.max(200, P.x - 500)); salvar(); }
  function telaFim() { if (CFG.telaFim) { CFG.telaFim(IN); return; } painelHtml(`<h2>CONTINUA...</h2><p>O Seu Edilson está VIVO. Mas o Patrão era o Augusto Dourado, virou sinal e tomou as máquinas do mundo. Com a válvula, o Da Roça voltou pra 1989: a missão agora é estragar a carreira do próprio pai.</p><p>Ilhéus agora é tua: no menu, MAPA leva a cada lugar. Pistas, páginas e fotos que faltarem continuam lá.</p><button type="button" data-a="ok">▶ CONTINUAR PASSEANDO</button><button type="button" data-a="sair">VOLTAR AO MENU</button>`, (a) => { if (a === 'sair') fechar(); }); }
  function aviso(txt) { avisos.push({ txt, t: 0 }); if (avisos.length > 3) avisos.shift(); }
  function objetivoNovo(txt) { const o = box?.querySelector('.obj'); if (!o) return; o.querySelector('span').textContent = txt; o.classList.remove('novo'); void o.offsetWidth; o.classList.add('novo'); sfx('plim'); if (objAberto === false) box.querySelector('.c3-obj-btn')?.classList.add('alert'); }
  function painelHtml(html, cb) { box.querySelector('.pausa')?.remove(); const el = document.createElement('div'); el.className = 'pausa'; el.innerHTML = `<div class="placa">${html}</div>`; el.addEventListener('click', (e) => { const a = e.target.closest('button')?.dataset.a; if (!a) return; el.remove(); cb?.(a); }); box.querySelector('.tela').appendChild(el); setTimeout(() => el.querySelector('button')?.focus(), 30); return el; }
  const visitados = () => new Set(ROTA.map((r) => r.cena).filter((id) => S.flags['visitou' + id]));
  const podeViajar = () => (S.flags.mapa || S.flags.zerou) && !fase?.arena && !hazard?.ativo;
  // a PAUSA é a da campanha 1 (a mesma placa, com os botões grandes de ícone), emprestada pelo pause-menu.js
  function pausaC1(acao) { const RO = window.RocaOpcoes; if (!RO?.pausa) return false;
    const sub = (titulo, html) => { const tx = html.replace(/<h2>[\s\S]*?<\/h2>/, '').replace(/<button[\s\S]*?<\/button>/g, ''); RO.pausa({ titulo, local: CFG.nome || 'Ilhéus', texto: tx, itens: [{ id: 'ok', titulo: '◀ VOLTAR', desc: 'Voltar ao menu de pausa.', icone: 'exit', acao: () => pausar(true) }], voltar: () => pausar(true) }); };
    const viaja = ILH || podeViajar();
    RO.pausa({ titulo: 'PAUSA', local: `${CFG.nome || 'ILHÉUS'} · ${R0().nome}${R0().obj ? ' — ' + R0().obj : ''}`, voltar: () => pausar(false), itens: [
      { id: 'voltar', titulo: '▶ CONTINUAR', desc: 'A aventura espera um cadinho.', icone: 'resume', acao: () => pausar(false) },
      viaja && { id: 'mapa', titulo: podeViajar() ? 'MAPA E VIAGEM' : 'MAPA', desc: 'Os lugares que você já visitou.', icone: 'book', acao: () => acao('mapa') },
      { id: 'quadro', titulo: `${CFG.quadroNome || 'QUADRO DE PISTAS'} (${S.pistas.length}/${NPIS()})`, desc: 'Fotos, recortes e o barbante vermelho.', icone: 'story', acao: () => acao('quadro') },
      { id: 'missoes', titulo: 'MISSÕES', desc: 'O que falta fazer por aqui.', icone: 'book', acao: () => acao('missoes') },
      { id: 'poderes', titulo: 'PODERES', desc: 'O que você já liberou.', icone: 'sandbox', acao: () => acao('poderes') },
      { id: 'opcoes', titulo: '⚙ OPÇÕES', desc: 'Hora do dia, clima, qualidade, som e botões.', icone: 'controls', acao: () => acao('opcoes') },
      { id: 'sair', titulo: 'SALVAR E SAIR', desc: 'Seu progresso continua guardado.', icone: 'exit', canto: true, acao: () => acao('sair') }] });
    pausaC1.sub = sub; return true; }
  function pausar(v) {
    if (morto) return; pausado = v; keys.clear(); box.querySelector('.pausa')?.remove(); if (!v) { safe(() => window.RocaOpcoes?.fecharPausa?.(false)); return; }
    const acaoPausa = (a) => {
      if (a === 'voltar') pausar(false);
      if (a === 'som') { som = !som; window.__somCutscene = som; musica(som ? BASE_MUS : null); pausar(true); }
      if (a === 'sair') { salvar(); fechar(); }
      if (a === 'mapa') { if (!ILH) { mapaSimples(); return; } pausado = false; if (!abrirMapaRpg()) modo = { tipo: 'mapa', cursor: cenaId }; }
      if (a === 'quadro') { pausado = false; modo = { tipo: 'quadro', i: Math.max(0, S.pistas.length - 1) }; }
      const painel = (html, cb) => pausaC1.sub && window.RocaOpcoes?.pausa ? pausaC1.sub(a === 'poderes' ? 'PODERES' : 'MISSÕES', html) : painelHtml(html, cb);
      if (a === 'poderes') painel(`<h2>${CFG.poderesTitulo || 'PODERES DE ILHÉUS'}</h2>${Object.entries(PODERES).map(([id, p]) => `<p style="color:${S.poderes.includes(id) ? p.cor : '#7a6a5a'}"><b>${S.poderes.includes(id) ? p.nome : '???'}</b><br>${S.poderes.includes(id) ? p.dica + ' <i>(de ' + p.de + ')</i>' : 'Ainda não liberado.'}</p>`).join('')}<p>Tecla U (ou o botão PODER) usa · Tecla I troca</p><button type="button" data-a="ok">◀ VOLTAR</button>`, () => pausar(true));
      if (a === 'opcoes') opcoes();
      if (a === 'missoes' && CFG.missoes) painel(CFG.missoes(IN), () => pausar(true));
      else if (a === 'missoes') painel(`<h2>MISSÕES</h2><p><b>Principal:</b> ${R0().obj}</p><p><b>Chefes vencidos:</b> ${S.vencidos.length}/25</p><p><b>Quadro de investigação:</b> ${S.pistas.length}/30 pistas</p><p><b>O sorriso que vigia:</b> fotografe o mascote em 10 lugares (${S.fotos.length}/10) — prêmio: +20 de vida máxima</p><p><b>O caderno do pai:</b> ache as 6 páginas perdidas (${S.paginas.length}/6) — prêmio: +20 de vida máxima</p>${painelExtras()}<p><b>Poderes:</b> ${S.poderes.length}/7 · <b>Minigames:</b> fale com quem tem um pedido (Dona Zezé, Netinho, Duda, Tainá, Mestre Arraia, Mecânico Arlindo)</p><button type="button" data-a="ok">◀ VOLTAR</button>`, () => pausar(true));
    };
    if (pausaC1(acaoPausa)) return;
    painelHtml(`<h2>PAUSA · ${CFG.nome || 'ILHÉUS'}</h2><p><b>${R0().nome}</b> — ${R0().obj || ''}</p><button type="button" data-a="voltar">▶ CONTINUAR</button>${ILH || podeViajar() ? `<button type="button" data-a="mapa">MAPA${podeViajar() ? ' E VIAGEM' : ''}</button>` : ''}<button type="button" data-a="quadro">${CFG.quadroNome || 'QUADRO DE PISTAS'} (${S.pistas.length}/${NPIS()})</button><button type="button" data-a="missoes">MISSÕES</button><button type="button" data-a="opcoes">⚙ OPÇÕES</button><button type="button" data-a="poderes">PODERES</button><button type="button" data-a="som">SOM: ${som ? 'LIGADO' : 'DESLIGADO'}</button><button type="button" data-a="sair">SALVAR E SAIR</button>`, (a) => {
      if (a === 'voltar') pausar(false);
      if (a === 'som') { som = !som; window.__somCutscene = som; musica(som ? BASE_MUS : null); pausar(true); }
      if (a === 'sair') { salvar(); fechar(); }
      if (a === 'mapa') { if (!ILH) { mapaSimples(); return; } pausado = false; if (!abrirMapaRpg()) modo = { tipo: 'mapa', cursor: cenaId }; }
      if (a === 'quadro') { pausado = false; modo = { tipo: 'quadro', i: Math.max(0, S.pistas.length - 1) }; }
      if (a === 'poderes') painelHtml(`<h2>${CFG.poderesTitulo || 'PODERES DE ILHÉUS'}</h2>${Object.entries(PODERES).map(([id, p]) => `<p style="color:${S.poderes.includes(id) ? p.cor : '#7a6a5a'}"><b>${S.poderes.includes(id) ? p.nome : '???'}</b><br>${S.poderes.includes(id) ? p.dica + ' <i>(de ' + p.de + ')</i>' : 'Ainda não liberado.'}</p>`).join('')}<p>Tecla U (ou o botão PODER) usa · Tecla I troca</p><button type="button" data-a="ok">◀ VOLTAR</button>`, () => pausar(true));
      if (a === 'opcoes') opcoes();
      if (a === 'missoes' && CFG.missoes) painelHtml(CFG.missoes(IN), () => pausar(true));
      else if (a === 'missoes') painelHtml(`<h2>MISSÕES</h2><p><b>Principal:</b> ${R0().obj}</p><p><b>Chefes vencidos:</b> ${S.vencidos.length}/25</p><p><b>Quadro de investigação:</b> ${S.pistas.length}/30 pistas</p><p><b>O sorriso que vigia:</b> fotografe o mascote em 10 lugares (${S.fotos.length}/10) — prêmio: +20 de vida máxima</p><p><b>O caderno do pai:</b> ache as 6 páginas perdidas (${S.paginas.length}/6) — prêmio: +20 de vida máxima</p>${painelExtras()}<p><b>Poderes:</b> ${S.poderes.length}/7 · <b>Minigames:</b> fale com quem tem um pedido (Dona Zezé, Netinho, Duda, Tainá, Mestre Arraia, Mecânico Arlindo)</p><button type="button" data-a="ok">◀ VOLTAR</button>`, () => pausar(true));
    });
  }

  // opções: as mesmas da campanha 2 (qualidade e mudar os botões de lugar; o layout dos botões é o mesmo salvo da campanha 2)
  // no PC não tem botão de toque: no lugar de "mudar botões de lugar" entra a troca de teclas (a mesma da campanha 1, vale em todas)
  const noPC = () => !!window.DaRocaPC?.ehPC?.() && !!window.ControlSettingsUI;
  function teclasTexto() { const CS = window.ControlSettings, t = (id, pad) => safe(() => CS?.getLabel?.(id), '') || pad;
    return `${t('left', 'A')} / ${t('right', 'D')} andam · ${t('jump', 'ESPAÇO')} pula · ${t('interact', 'E')} fala e usa · ${t('paper', 'J')} papel · ${t('fart', 'K')} peido · ${t('dash', 'L')} dash · ${t('poder1', 'U')} usa o poder · ${t('poder2', 'I')} troca · ESC pausa`; }
  function opcoes() {
    // as MESMAS opções da campanha 1 (hora do dia, clima, qualidade, som, volumes, controles e teclas, dificuldade)
    if (window.RocaOpcoes?.abrir) { pausado = true; keys.clear(); box.querySelector('.pausa')?.remove();
      window.RocaOpcoes.abrir({ titulo: CFG.nome || 'Ilhéus', depois: () => pausar(true), somLigado: () => som, som: () => { som = !som; window.__somCutscene = som; musica(som ? BASE_MUS : null); },
        botoes: box.querySelector('.c3-c1-shell') ? () => { box.classList.add('editando'); window.CampanhaBotoes?.editar?.(box.querySelector('.tela'), () => { box.classList.remove('editando'); opcoes(); }); } : null });
      return; }
    const GX = window.Graphics;
    painelHtml(`<h2>OPÇÕES</h2>${GX ? `<button type="button" data-a="qualidade">QUALIDADE: ${GX.label()}</button>` : ''}${noPC() ? '<button type="button" data-a="teclas">TROCAR TECLAS</button>' : box.querySelector('.c3-c1-shell') ? '<button type="button" data-a="botoes">MUDAR BOTÕES DE LUGAR</button>' : ''}<button type="button" data-a="voltar">◀ VOLTAR</button><p>${teclasTexto()}</p>`, (a) => {
      if (a === 'voltar') { pausar(true); return; } if (a === 'qualidade') { GX?.toggle?.(); sfx('plim'); opcoes(); return; }
      if (a === 'teclas') { pausado = true; keys.clear(); const p = box.querySelector('.pausa'); if (p) p.hidden = true; window.ControlSettingsUI.open(() => opcoes()); return; }
      if (a === 'botoes') { pausado = true; box.classList.add('editando'); window.CampanhaBotoes?.editar?.(box.querySelector('.tela'), () => { box.classList.remove('editando'); opcoes(); }); } });
  }

  /* =====================================================================
     desenho
     ===================================================================== */
  const R = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h)); };
  // chave inglesa em pixel art: cabo com textura e cinta de borracha vermelha, boca aberta com dentes, parafuso de ajuste;
  // gira em 4 quadros (q4). modo 1 = brilho de metal piscando a cada volta, 2 = só a silhueta (rastro)
  function chaveArte(x, y, rot, modo) { c.save(); c.translate(Math.round(x), Math.round(y)); c.rotate(q4(rot)); const K = '#22262c';
    if (modo === 2) { R(-13, -3, 22, 6, 'rgba(200,215,230,.9)'); R(5, -7, 8, 14, 'rgba(200,215,230,.9)'); c.restore(); return; }
    R(-14, -3, 21, 6, K); R(-13, -2, 19, 4, '#9aa4ae'); R(-13, -2, 19, 1, '#e4ecf2'); R(-13, 1, 19, 1, '#6a737c'); for (let i = 0; i < 4; i++) R(-6 + i * 3, -1, 1, 2, '#7c858e');
    R(-15, -4, 6, 8, K); R(-14, -3, 4, 6, '#c8323a'); R(-14, -3, 4, 1, '#ec6a6a'); R(-14, 2, 4, 1, '#8a1f24');
    R(5, -8, 9, 16, K); R(6, -7, 7, 5, '#b8c2cc'); R(6, 2, 7, 5, '#b8c2cc'); R(6, -7, 7, 1, '#eef4f8'); R(10, -2, 4, 4, K); R(6, -2, 3, 4, '#8a949e'); R(7, -1, 1, 2, '#c8d0d8');
    R(12, -7, 1, 1, '#6a737c'); R(12, 6, 1, 1, '#6a737c'); R(1, -4, 3, 8, K); R(2, -3, 1, 6, '#c8a040');
    if (modo === 1 && Math.floor(rot / (Math.PI / 2)) % 2 === 0) { R(-8, -3, 2, 1, '#ffffff'); R(8, -8, 1, 3, '#ffffff'); R(7, -7, 3, 1, '#ffffff'); }
    c.restore(); }
  function desenharProj(p) {
    const x = p.x, y = p.y; c.save(); c.translate(x, y);
    switch (p.tipo) {
      case 'coco': R(-7, -7, 14, 14, '#2a1a10'); R(-6, -6, 12, 12, '#7a5a2a'); R(-4, -5, 5, 3, '#a8844a'); R(-3, -9, 6, 3, '#4a8a2a'); break;
      case 'bombom': case 'trufa': R(-6, -6, 12, 12, '#2a1208'); R(-5, -5, 10, 10, '#6a3a1a'); R(-3, -4, 4, 2, '#9a5a2a'); if (p.tipo === 'bombom') { R(-10, -3, 4, 6, '#e8c24c'); R(6, -3, 4, 6, '#e8c24c'); } break;
      case 'cacau': c.rotate(q4(p.rot)); R(-5, -9, 10, 18, '#3a2410'); R(-4, -8, 8, 16, '#e8b030'); R(-1, -8, 1, 16, '#c88a20'); break;
      case 'bolha': X.disco(c, 0, 0, 10, 'rgba(160,220,255,.25)', 2); X.anel(c, 0, 0, 10, 2, 'rgba(200,240,255,.9)', 2); R(-4, -6, 4, 2, '#ffffff'); R(-6, -4, 2, 2, '#ffffff'); break;
      case 'poca': case 'lama': R(-8, -6, 16, 12, '#4a2410'); R(-5, -4, 5, 3, '#7a4420'); break;
      case 'frasco': c.rotate(q4(p.rot)); R(-4, -8, 8, 4, '#c8c8d0'); R(-6, -4, 12, 12, '#5ae85a'); R(-4, -2, 3, 6, '#c8ffc8'); break;
      case 'bala': R(-6, -2, 12, 4, '#ffe24a'); R(-12, -1, 6, 2, 'rgba(255,200,80,.6)'); break;
      case 'faca': c.rotate(q4(p.rot)); R(-2, -12, 4, 16, '#e8e8f2'); R(-1, -12, 1, 14, '#ffffff'); R(-3, 4, 6, 6, '#5a3a20'); break;
      case 'carteira': c.rotate(q4(p.rot)); R(-8, -5, 16, 10, '#5a3a20'); R(-8, -5, 16, 3, '#7a5a3a'); R(2, -2, 4, 3, '#e8c24c'); break;
      case 'chave_inglesa': case 'parafuso': c.rotate(q4(p.rot)); R(-2, -10, 4, 20, '#a8a8b0'); R(-6, -12, 12, 5, '#c8c8d0'); break;
      case 'verso': case 'nota': case 'santinho': c.rotate(q4((p.rot || 0) * .3)); R(-8, -6, 16, 12, p.tipo === 'nota' ? '#8ac88a' : '#f4efe0'); R(-6, -3, 12, 1, '#6a6a6a'); R(-6, 0, 9, 1, '#6a6a6a'); if (p.tipo === 'santinho') R(-6, -5, 5, 5, '#2a3a6a'); break;
      case 'luz': X.brilho(c, 0, 0, 14, '255,240,160', .8, 2, 3); R(-4, -4, 8, 8, '#fff8d0'); R(-2, -8, 4, 16, '#fffbe8'); R(-8, -2, 16, 4, '#fffbe8'); break;
      case 'champanhe': c.rotate(q4(p.rot)); R(-3, -12, 6, 22, '#2a5a2a'); R(-2, -14, 4, 4, '#e8c24c'); break;
      case 'prancha': c.rotate(q4(p.rot)); R(-16, -3, 32, 6, '#5a2a8a'); R(-12, -1, 24, 2, '#8a5ac8'); break;
      case 'feitico': case 'esporo': X.brilho(c, 0, 0, 12 + Math.sin(t * 20) * 2, p.tipo === 'esporo' ? '200,90,230' : '120,230,140', .9, 2, 3); R(-3, -3, 6, 6, '#ffffff'); R(-6 + Math.sin(t * 9) * 3, -7, 2, 2, '#ffffff'); break;
      case 'remo': c.rotate(q4(p.rot)); R(-2, -16, 4, 26, '#7a5a3a'); R(-5, 8, 10, 10, '#5a3a20'); break;
      case 'moeda': R(-5, -5, 10, 10, '#a8801a'); R(-4, -4, 8, 8, '#e8c24c'); R(-1, -3, 2, 6, '#a8801a'); break;
      case 'carta': c.rotate(q4(p.rot)); R(-6, -8, 12, 16, '#f4f4f4'); R(-4, -6, 3, 3, '#c42a1a'); break;
      case 'algema': case 'gancho': X.anel(c, -5, 0, 6, 2, '#c8c8d0', 2); X.anel(c, 5, 0, 6, 2, '#c8c8d0', 2); R(-1, -1, 2, 2, '#8a8a92'); if (p.tipo === 'gancho') X.linha(c, 0, 0, -p.vx * .3, -p.vy * .3, 'rgba(200,200,210,.6)', 2); break;
      case 'teia': for (let k = 0; k < 6; k++) X.linha(c, 0, 0, Math.cos(k) * 12, Math.sin(k) * 12, '#e8e8f2', 2); X.anel(c, 0, 0, 8, 2, '#e8e8f2', 2); break;
      default: R(-5, -5, 10, 10, '#1a1a1a'); R(-4, -4, 8, 8, fase?.K?.fx || '#e8433a');
    }
    c.restore();
  }
  function desenharMarca(m) {
    const k = clamp(m.t / m.dur, 0, 1), pul = .35 + Math.abs(Math.sin(t * 14)) * .35, base = m.cor || '#ff3c28';
    const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
    if (m.tipo === 'chao' || m.tipo === 'rola' || m.tipo === 'onda' || m.tipo === 'luz') { const cor = m.tipo === 'onda' ? `rgba(90,200,255,${pul})` : m.tipo === 'luz' ? `rgba(255,240,150,${pul})` : `rgba(255,60,40,${pul})`; R(m.x, FLOOR - 4, m.w, 10, cor); R(m.x, FLOOR - 4, m.w * k, 3, rgba(base, .9)); for (let x = m.x + 6; x < m.x + m.w - 6; x += 34) { R(x, FLOOR - 16, 10, 3, cor); R(x + 3, FLOOR - 19, 4, 3, cor); } }
    if (m.tipo === 'roleta') { R(m.x + 2, FLOOR - 6, m.w - 4, 12, m.corRoleta ? `rgba(20,20,20,${.6 + pul * .4})` : `rgba(220,30,30,${.4 + pul * .5})`); R(m.x + 2, FLOOR - 6, (m.w - 4) * k, 2, '#e8c24c'); }
    if (m.tipo === 'circulo' || m.tipo === 'coluna') { const cx = m.x + m.w / 2, cor = m.esporo ? `rgba(200,90,230,${pul})` : m.raiz ? `rgba(140,200,90,${pul})` : `rgba(255,60,40,${pul})`; X.elipse(c, cx, FLOOR + 2, m.w / 2 * (.4 + k * .6), 8, cor, 4); X.anelElipse(c, cx, FLOOR + 2, m.w / 2, 10, 4, cor, 4); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t * 2; R(cx + Math.cos(a) * m.w / 2 * .8 - 2, FLOOR + 2 + Math.sin(a) * 6 - 2, 4, 4, cor); }
      if (m.tipo === 'coluna') R(cx - 3, 0, 6, FLOOR, `rgba(255,80,40,${.12 + pul * .15})`); }
  }
  function desenharQueda(q) { const k = clamp(q.t / q.dur, 0, 1), pul = .3 + Math.abs(Math.sin(t * 16)) * .4; // sombra que cresce + o objeto caindo
    X.elipse(c, q.x, FLOOR + 2, q.w / 2 * (.3 + k * .7), 8, `rgba(0,0,0,${.2 + k * .4})`, 4); X.anelElipse(c, q.x, FLOOR + 2, q.w / 2, 10, 4, `rgba(255,60,40,${pul})`, 4);
    if (k < .55) return; const y = (q.de ?? -40) + (FLOOR - (q.de ?? -40)) * ((k - .55) / .45) ** 2; c.save(); c.translate(q.x, y);
    if (q.tipo === 'conteiner') { R(-q.w / 2, -70, q.w, 70, '#c84a2a'); for (let i = -q.w / 2 + 6; i < q.w / 2; i += 10) R(i, -66, 3, 62, '#a83a1a'); R(-q.w / 2, -70, q.w, 4, '#e86a4a'); R(-2, -200, 4, 130, '#2a2a2a'); }
    else if (q.tipo === 'punho') { R(-60, -90, 120, 90, '#4a5a6a'); R(-56, -86, 112, 20, '#6a7a8a'); for (let i = 0; i < 4; i++) R(-50 + i * 28, -30, 22, 28, '#3a4a5a'); R(-20, -200, 40, 110, '#3a4a5a'); }
    else if (q.tipo === 'missil') { R(-4, -30, 8, 26, '#c8c8d0'); R(-4, -34, 8, 6, '#c42a1a'); R(-7, -10, 3, 8, '#8a8a92'); R(4, -10, 3, 8, '#8a8a92'); R(-3, -50, 6, 18, 'rgba(255,180,80,.7)'); }
    else if (q.tipo === 'bomba' || q.tipo === 'granada') { R(-6, -12, 12, 12, '#2a2a30'); R(-2, -16, 4, 4, '#8a8a92'); if (Math.sin(t * 30) > 0) R(-1, -18, 2, 2, '#ff3a2a'); }
    else desenharProj({ tipo: q.tipo === 'pedra' ? 'coco' : q.tipo, x: 0, y: -8, rot: t * 5 });
    c.restore(); }
  function desenharLinha(l) { const k = clamp(l.t / l.dur, 0, 1), on = l.t > l.dur && l.t < l.dur + l.ativo; if (!on) { if (Math.sin(t * 30) > -.3) R(l.x0, l.y - 1, l.x1 - l.x0, 2, `rgba(255,60,60,${.3 + k * .5})`); R(l.x0, l.y - 1, (l.x1 - l.x0) * k, 1, '#ffffff'); return; }
    c.save(); c.globalCompositeOperation = 'lighter'; R(l.x0, l.y - 8, l.x1 - l.x0, 16, l.cor + '66'); R(l.x0, l.y - 4, l.x1 - l.x0, 8, l.cor); R(l.x0, l.y - 1, l.x1 - l.x0, 2, '#ffffff'); c.restore(); }
  function desenharOnda(o) { const tipo = o.tipo;
    if (tipo === 'onda') { for (let k = 0; k < 6; k++) R(o.x - o.dir * k * 10 - 20, FLOOR - o.alto + k * 4 + Math.sin(t * 20 + k) * 2, 40, o.alto - k * 4, `rgba(${60 + k * 20},${160 + k * 10},220,${.75 - k * .1})`); R(o.x - 20, FLOOR - o.alto - 4, 40, 6, 'rgba(255,255,255,.9)'); }
    else if (tipo === 'bombom') { c.save(); c.translate(o.x, FLOOR - 26); c.rotate(q4(o.rot)); R(-26, -26, 52, 52, '#2a1208'); R(-24, -24, 48, 48, '#6a3a1a'); R(-18, -20, 18, 8, '#9a5a2a'); R(-4, -24, 8, 48, '#e8c24c'); c.restore(); }
    else if (tipo === 'moto') { c.save(); c.translate(o.x, FLOOR); if (o.dir < 0) c.scale(-1, 1); safe(() => window.Art.drawCharacter(c, 'c3i_motoqueiro', 0, 0, { frame: t, facing: 1, moving: true, grounded: true })); for (let i = 0; i < 4; i++) R(-50 - i * 20, -20 - i * 3, 16, 2, 'rgba(255,255,255,.5)'); c.restore(); }
    else if (tipo === 'luz') { c.save(); c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 8; k++) { c.fillStyle = `rgba(255,240,150,${(.75 * (1 - k / 8)).toFixed(3)})`; c.fillRect(Math.round(o.dir > 0 ? o.x - (k + 1) * 20 : o.x + k * 20), FLOOR - o.alto + (k % 2) * 4, 20, o.alto - (k % 2) * 8); } c.restore(); R(o.x - 3, FLOOR - o.alto, 6, o.alto, '#fffbe0'); }
    else if (tipo === 'som') { for (let k = 0; k < 3; k++) X.arco(c, o.x - o.dir * k * 14, FLOOR - 10, 20 + k * 6, o.dir > 0 ? -1.2 : Math.PI - .5, o.dir > 0 ? .5 : Math.PI + 1.2, `rgba(232,232,242,${.8 - k * .25})`, 4); }
    else { for (let k = 0; k < 5; k++) R(o.x - o.dir * k * 9 - 10, FLOOR - o.alto + k * 5, 20, o.alto - k * 5, k % 2 ? '#7a5a3a' : '#5a4028'); R(o.x - 12, FLOOR - o.alto - 6, 6, 6, '#8a6a4a'); R(o.x + 4, FLOOR - o.alto - 10, 5, 5, '#8a6a4a'); } }
  function desenharVfx(v) {
    const k = v.t / v.vida, rgba = (a) => v.cor ? v.cor + Math.round(a * 255).toString(16).padStart(2, '0') : `rgba(255,120,40,${a})`;
    if (v.tipo === 'gas') for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, r = 20 + k * 90; X.fumaca(c, v.x + Math.cos(a) * r, v.y + Math.sin(a) * r * .4, 14 + k * 14, '150,200,90', (1 - k) * .45, 4); }
    if (v.tipo === 'fogo') for (let i = 0; i < 26; i++) { const q = ((t * 3 + i / 26) % 1), x = v.x + v.dir * (20 + q * 180), y = v.y + Math.sin(i * 2.1 + t * 20) * q * 26, s = 6 + q * 16; c.fillStyle = q < .3 ? `rgba(255,240,150,${(1 - q) * .9})` : q < .65 ? `rgba(255,140,40,${(1 - q) * .85})` : `rgba(200,40,20,${(1 - q) * .7})`; c.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), Math.round(s), Math.round(s)); }
    if (v.tipo === 'carro') { c.save(); c.translate(v.x, FLOOR); if (v.dir < 0) c.scale(-1, 1); safe(() => window.Art.drawVehicle(c, 0, 0, t)); c.restore(); for (let i = 0; i < 6; i++) R(v.x - v.dir * (60 + i * 26), FLOOR - 30 - i * 3, 22, 3, `rgba(255,255,255,${.5 - i * .07})`); }
    if (v.tipo === 'jato') { R(v.x - v.w / 2 + 10, 0, v.w - 20, FLOOR, v.cor && v.cor.length === 7 ? rgba((1 - k) * .8) : `rgba(90,48,24,${(1 - k) * .9})`); R(v.x - v.w / 2 + 16, 0, 6, FLOOR, `rgba(255,255,255,${(1 - k) * .4})`); }
    if (v.tipo === 'chuvisco') for (let i = 0; i < 14; i++) R(v.x - v.w / 2 + (i * 37) % v.w, FLOOR - 200 + k * 200 + (i % 4) * 14, 2, 6, pick(['#f2c94c', '#e8433a', '#5ac8e8', '#f2efe6']));
    if (v.tipo === 'raio') { c.save(); c.globalCompositeOperation = 'lighter'; const sem = Math.floor(t * 30); v.pts.forEach(([x, y], i) => { if (!i) return; const [x0, y0] = v.pts[i - 1]; X.raio(c, x0, y0, x, y, `rgba(122,232,255,${1 - k})`, 6, sem + i * 7, 22); X.raio(c, x0, y0, x, y, '#ffffff', 2, sem + i * 7, 22); }); c.restore(); }
    if (v.tipo === 'boom' || v.tipo === 'terra') { for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI, r = (v.w || 60) / 2 * (.4 + k); R(v.x + Math.cos(a) * r - 4, FLOOR - Math.sin(a) * r * .6 - 4, 8 * (1 - k) + 2, 8 * (1 - k) + 2, v.tipo === 'terra' ? '#7a5a3a' : i % 2 ? '#ffb040' : (v.cor || '#ff5a2a')); } X.fumaca(c, v.x, FLOOR - 20 - k * 40, 20 + k * 30, '60,56,56', (1 - k) * .5, 4); }
    if (v.tipo === 'fumaca') for (let i = 0; i < 8; i++) X.fumaca(c, v.x + Math.cos(i) * 20 * (1 + k), v.y + Math.sin(i) * 20 * (1 + k), 14 + k * 10, '80,70,90', (1 - k) * .6, 4);
    if (v.tipo === 'chaveVolta') { c.globalAlpha = Math.min(1, (1 - k) * 2.5); chaveArte(v.x, v.y, v.rot, 0); c.globalAlpha = 1; }
    if (v.tipo === 'teim') { const z = Math.round(10 + k * 14), x = Math.round(v.x), y = Math.round(v.y); c.globalAlpha = 1 - k; R(x - z, y - 1, z * 2, 2, '#ffffff'); R(x - 1, y - z, 2, z * 2, '#ffffff'); R(x - (z >> 1), y - (z >> 1), 2, 2, '#fff2a0'); R(x + (z >> 1) - 2, y + (z >> 1) - 2, 2, 2, '#fff2a0'); R(x + (z >> 1) - 2, y - (z >> 1), 2, 2, '#ffd050'); R(x - (z >> 1), y + (z >> 1) - 2, 2, 2, '#ffd050'); R(x - 4, y - 4, 8, 8, '#ffffff');
      if (k < .8) { c.font = 'bold 13px monospace'; c.textAlign = 'center'; c.fillStyle = '#2a1a08'; c.fillText('TÉIM!', x + 1, y - 17 - k * 14); c.fillStyle = '#ffe24a'; c.fillText('TÉIM!', x, y - 18 - k * 14); } c.globalAlpha = 1; }
    if (v.tipo === 'bloqueio') X.anel(c, v.x, v.y, 10 + k * 16, 4, `rgba(255,255,255,${1 - k})`, 2);
    if (v.tipo === 'corte') { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - k; const cor = v.cor || '#ffffff', e = Math.max(4, Math.round((6 * (1 - k) + 2) / 2) * 2); if (v.largo) { for (let i = 0; i <= 40; i++) { const a = Math.PI + Math.PI * i / 40; R(Math.round((v.x + Math.cos(a) * 200) / 4) * 4, Math.round((v.y + Math.sin(a) * 30) / 4) * 4, e, e, cor); } } else for (let d = 0; d < e; d += 4) X.arco(c, v.x, v.y, 70 - d, v.dir > 0 ? -1.4 : Math.PI - .6, v.dir > 0 ? .6 : Math.PI + 1.4, cor, 4); c.restore(); }
    if (v.tipo === 'raiz') for (let i = 0; i < 5; i++) { const h = Math.sin(k * Math.PI) * (40 + i * 8); R(v.x - v.w / 2 + 8 + i * (v.w - 16) / 5, FLOOR - h, 6, h, '#5a3a1a'); R(v.x - v.w / 2 + 8 + i * (v.w - 16) / 5, FLOOR - h, 6, 4, '#8ac86a'); }
    if (v.tipo === 'ima') { const y0 = FLOOR, K = '#1a1418', x = Math.round(v.x), crava = Math.min(1, v.t / .12); // a ferradura cravada no chão, de boca pra cima
      if (!v.pulso) for (let i = 0; i < 4; i++) { const q = 1 - ((v.t * 1.6 + i / 4) % 1), r = 26 + q * 190; for (let a = 0; a <= 12; a++) { const an = Math.PI + Math.PI * a / 12; R(Math.round((x + Math.cos(an) * r) / 2) * 2 - 2, Math.round((y0 - 16 + Math.sin(an) * r * .55) / 2) * 2 - 2, 4, 4, a % 3 ? `rgba(90,200,232,${.25 + .5 * (1 - q)})` : `rgba(191,246,255,${.4 + .6 * (1 - q)})`); } }
      const h = Math.round(22 * crava); R(x - 13, y0 - h - 4, 6, h + 4, K); R(x + 7, y0 - h - 4, 6, h + 4, K); R(x - 13, y0 - 6, 26, 6, K); R(x - 12, y0 - h + 4, 4, h - 6, '#d8322a'); R(x + 8, y0 - h + 4, 4, h - 6, '#d8322a'); R(x - 12, y0 - 5, 24, 3, '#d8322a'); R(x - 11, y0 - h + 4, 1, h - 8, '#ff7a6a');
      R(x - 12, y0 - h - 3, 4, 6, '#c8ccd2'); R(x + 8, y0 - h - 3, 4, 6, '#c8ccd2'); R(x - 12, y0 - h - 3, 4, 1, '#ffffff'); R(x + 8, y0 - h - 3, 4, 1, '#ffffff');
      if (Math.floor(t * 24) % 2) for (let i = 0; i < 3; i++) R(x - 6 + i * 4, y0 - h - 4 - (i % 2) * 4, 2, 2, i % 2 ? '#5ac8e8' : '#ffffff');
      if (v.pulso) { const q = Math.min(1, (v.t - .75) / .35); for (let a = 0; a < 24; a++) { const an = a / 24 * TAU, r = 20 + q * 110; R(Math.round(x + Math.cos(an) * r) - 3, Math.round(y0 - 20 + Math.sin(an) * r * .45) - 3, 6, 6, a % 2 ? `rgba(191,246,255,${1 - q})` : `rgba(255,255,255,${1 - q})`); } } }
    if (v.tipo === 'arraia') { X.anelElipse(c, v.x, v.y - 30, 150 * (.4 + k * .6), 30, 4, `rgba(138,224,122,${1 - k})`, 4); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + k * 12; R(v.x + Math.cos(a) * 120 * k, v.y - 30 + Math.sin(a) * 24 * k, 4, 4, '#c8ffb8'); } }
  }
  function desenharHazard() { const h = hazard; if (!h?.ativo) return; const x = h.x;
    if (h.ameaca === 'motos') { for (let i = 0; i < 4; i++) { c.save(); c.translate(x - i * 70 - (i % 2) * 20, FLOOR - (i % 2) * 6); safe(() => window.Art.drawCharacter(c, 'c3i_motoqueiro', 0, 0, { frame: t + i, facing: 1, moving: true, grounded: true })); c.restore(); } R(x - 400, FLOOR - 8, 400, 8, 'rgba(60,60,70,.4)'); for (let i = 0; i < 8; i++) R(x - 300 + ((t * 300 + i * 40) % 300), FLOOR - 30 - (i % 3) * 8, 24, 2, 'rgba(255,255,255,.5)'); }
    if (h.ameaca === 'mare') { for (let i = 0; i < 6; i++) R(x - 800, FLOOR - 70 + i * 12 + Math.sin(t * 4 + i) * 3, 800 + Math.sin(t * 3 + i) * 20, 80, `rgba(${40 + i * 10},${110 + i * 12},${170 + i * 8},${.75 - i * .08})`); for (let i = 0; i < 10; i++) R(x - 10 + Math.sin(t * 6 + i) * 6, FLOOR - 76 + i * 8, 14, 3, '#e8f8ff'); }
    if (h.ameaca === 'fogo') for (let i = 0; i < 60; i++) { const q = ((t * 1.6 + i / 60) % 1), xx = x - (i * 13) % 300 + Math.sin(t * 9 + i) * 6, y = FLOOR - q * (180 + (i % 5) * 30), s = (1 - q) * 22; c.fillStyle = q < .3 ? 'rgba(255,240,150,.9)' : q < .6 ? 'rgba(255,140,40,.85)' : 'rgba(180,30,20,.6)'; c.fillRect(Math.round(xx - s / 2), Math.round(y - s / 2), Math.round(s), Math.round(s)); }
    if (!['motos', 'mare', 'fogo'].includes(h.ameaca)) safe(() => CFG.desenharHazard?.(c, h, t)); }
  const ESC = (e) => e.st.escala || 1;
  function desenharMundo() {
    const d = D(), f = fase, o = { scene: cenaId, camera: cam, time: t, player: P, shots, enemies: [], minions: [] };
    safe(() => CC().heroi?.(P.x, P.y, P.vy));
    window.Art.drawScene(c, cenaId, cam, t);
    c.save(); c.translate(-Math.round(cam) + Math.round((Math.random() - .5) * tremor), Math.round((Math.random() - .5) * tremor));
    for (const pl of d.plataformas || []) if (pl[0] + pl[2] > cam - 20 && pl[0] < cam + 980) safe(() => CC().plataforma(c, cenaId, pl, t));
    for (const pl of f?.plats || []) { R(pl[0], pl[1], pl[2], FLOOR - pl[1], '#7a3a2a'); for (let x = pl[0] + 4; x < pl[0] + pl[2]; x += 10) R(x, pl[1] + 4, 3, FLOOR - pl[1] - 8, '#5a2a1a'); R(pl[0], pl[1], pl[2], 4, '#a85a3a'); }
    safe(() => window.Interact?.drawBack?.(c, o)); safe(() => window.CampanhaPlantas?.drawBack?.(c, o));
    // a jaula do "pai" na fazenda (que é um boneco)
    if (cenaId === 62 && !S.flags.zerou) { const jx = 5200, jy = 300 + Math.sin(t * 1.4) * 3; R(jx - 1, 50, 2, jy - 120, '#2a2a2a'); safe(() => window.Art.drawCharacter(c, S.flags.boneco ? 'c3b_boneco' : 'c3_edilson_preso', jx, jy, { frame: t, facing: -1, grounded: true, emotion: 'sad' })); for (let k = -30; k <= 30; k += 8) R(jx + k, jy - 74, 3, 78, '#3a3a3a'); R(jx - 34, jy - 78, 70, 5, '#2a2a2a'); R(jx - 34, jy + 2, 70, 5, '#2a2a2a'); }
    // itens: pistas, páginas, coisas da casa, terminais
    const brilho = (x, y, cor) => { const g = .5 + Math.sin(t * 4 + x) * .5; c.globalAlpha = .3 + g * .5; R(x - 9, y - 9, 18, 18, cor); c.globalAlpha = 1; };
    for (const [id, q] of Object.entries(L.PISTAS)) if (q.cena === cenaId && !S.pistas.includes(id) && !CHEFE_DA_CENA[cenaId] && id !== 'p63') { brilho(q.x, FLOOR - 14, '#ff4a3a'); R(q.x - 6, FLOOR - 18, 12, 9, '#f4efe0'); R(q.x - 4, FLOOR - 16, 8, 1, '#6a6a6a'); }
    const pg = PAGINAS[cenaId]; if (pg && !S.paginas.includes(cenaId)) { brilho(pg[0], FLOOR - 12, '#ffe24a'); R(pg[0] - 5, FLOOR - 18, 10, 12, '#e8e2c8'); R(pg[0] - 3, FLOOR - 15, 6, 1, '#1a3a8a'); R(pg[0] - 3, FLOOR - 12, 5, 1, '#1a3a8a'); }
    safe(desenharExtras);
    // vida da C1 no chão (scene-life.js): anel do pouso e rastro do dash atrás do herói; a grama e a poeira vão na frente
    const vidaC1 = CFG.vidaC1 && !f?.arena ? { scene: cenaId, player: { x: P.x, y: P.y, vx: P.vx, vy: P.vy, ground: P.ground, facing: P.facing, anim: P.anim, attack: P.attack || 0, attackType: P.attackType }, camera: cam, time: t, arena: false, dashing: P.dash > 0 } : null;
    if (vidaC1) { safe(() => window.OrigensHDKit?.registrarVida?.()); safe(() => window.IlheusHDVida?.registrarVida?.()); const dtv = Math.min(.05, Math.max(0, t - (desenharMundo.tv ?? t))); desenharMundo.tv = t; safe(() => window.SceneLife?.update?.(dtv, vidaC1)); safe(() => window.HdMaps?.touch?.(cenaId, P.x, P.y, P.vx, P.vy)); safe(() => window.SceneLife?.drawBack?.(c, vidaC1)); }
    if (cenaId === 63) for (const it of CASA()) if (!S.flags['pegou_' + it.id] && it.id !== 'nota') brilho(it.x, FLOOR - 50, '#ffe24a');
    if (f?.arena) for (const tm of f.terminais) { R(tm.x - 22, FLOOR - 70, 44, 70, '#2a2e34'); R(tm.x - 18, FLOOR - 66, 36, 26, f.B.escudo ? (Math.sin(t * 6) > 0 ? '#5ae85a' : '#1a5a2a') : '#3a3a3a'); R(tm.x - 18, FLOOR - 34, 36, 4, '#5a5a62'); if (tm.tipo === 'cofre') { X.disco(c, tm.x, FLOOR - 18, 8, '#6a6a72', 2); R(tm.x - 1, FLOOR - 26, 2, 6, '#c8c8d0'); } }
    // curas
    if (f) for (const q of f.curas) if (!q.pego) { const y = FLOOR - 26 + Math.sin(t * 3 + q.x) * 3; R(q.x - 11, y + 8, 22, 4, '#f2efe6'); R(q.x - 8, y, 16, 9, '#c8702a'); R(q.x - 7, y + 1, 14, 3, '#e8a040'); R(q.x - 6, y + 4, 12, 2, '#c43c3a'); }
    // pessoas
    for (const n of npcsAqui()) { { const bq = XB().find((b) => b.quem === n.id && !(S.bicos || {})[b.id]), be = XB().find((b) => (S.bicos || {})[b.id] === 1 && (b.entrega || b.quem) === n.id && bicoPronto(b)); if (bq || be) { const b2 = Math.round(Math.sin(t * 5) * 3), cor = be ? '#5ae85a' : '#5ac8ff'; R(n.x - 8, FLOOR - 112 + b2, 16, 16, '#1c1408'); R(n.x - 6, FLOOR - 110 + b2, 12, 12, cor); R(n.x - 2, FLOOR - 108 + b2, 4, 5, '#1c1408'); R(n.x - 2, FLOOR - 101 + b2, 4, 2, '#1c1408'); } } safe(() => window.Art.drawCharacter(c, cenaId === 88 && !n.spec && !n.arte ? n.id : desenhoNpc(n), n.x, FLOOR, { frame: t, facing: P.x < n.x ? -1 : 1, grounded: true, cache: true })); if (n.missao && !S.poderes.includes(n.missao) && !S.flags['falou_' + n.id]) { const b = Math.sin(t * 5) * 3; R(n.x - 2, FLOOR - 104 + b, 4, 10, '#ffe24a'); R(n.x - 2, FLOOR - 90 + b, 4, 4, '#ffe24a'); } }
    if (f) {
      for (const q of f.pocas) { X.elipse(c, q.x, FLOOR + 3, q.w / 2, 8, q.cor === 'verde' ? 'rgba(60,180,70,.7)' : 'rgba(70,34,16,.85)', 4); R(q.x - q.w / 4, FLOOR, q.w / 6, 2, q.cor === 'verde' ? 'rgba(180,255,160,.6)' : 'rgba(160,110,70,.7)'); if (Math.sin(t * 3 + q.x) > .7) R(q.x + q.w / 5, FLOOR - 2, 4, 4, q.cor === 'verde' ? 'rgba(160,255,140,.8)' : 'rgba(120,80,40,.8)'); }
      for (const m of f.marcas) desenharMarca(m);
      for (const q of f.quedas) desenharQueda(q);
      for (const n of f.nuvens) { const k = n.t / n.vida; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + t; X.fumaca(c, n.x + Math.cos(a) * n.r * .7, FLOOR - 30 + Math.sin(a * 2) * 20, 16 + Math.sin(t * 4 + i) * 4, '170,70,200', (1 - k) * .4, 4); } }
      for (const g of f.gates || []) { R(g.x - 14, FLOOR - 150, 28, 8, '#3a3a42'); R(g.x - 14, FLOOR - 4, 28, 8, '#3a3a42'); if (g.on) { c.save(); c.globalCompositeOperation = 'lighter'; R(g.x - 6, FLOOR - 142, 12, 138, 'rgba(255,40,40,.4)'); R(g.x - 2, FLOOR - 142, 4, 138, '#ffd0d0'); c.restore(); } else if (g.avisa && Math.sin(t * 40) > 0) R(g.x - 1, FLOOR - 142, 2, 138, 'rgba(255,60,60,.6)'); }
      for (const e of f.inimigos.concat(f.minions)) { if (e.x < cam - 120 || e.x > cam + W + 120) continue; const pisca = e.hit > 0 && Math.floor(t * 20) % 2 === 0; if (pisca) continue; if (e.st.fantasma) c.globalAlpha = .55 + Math.sin(t * 9) * .2;
        safe(() => window.Art.drawCharacter(c, e.tipo, e.x + (e.est === 'prepara' && e.tt < .3 ? (Math.floor(t * 30) % 2 ? 1 : -1) : 0), e.y, { frame: t + e.homeX, facing: e.dir, grounded: e.y >= FLOOR, moving: e.est === 'caca' || e.est === 'corre', attack: e.est === 'prepara' || e.golpe > 0, attackProgress: e.est === 'prepara' ? clamp(.42 - (e.tt || 0) * .45, .05, .42) : e.golpe > 0 ? clamp(1 - e.golpe / .4, .45, 1) : .5, scale: ESC(e), opacity: e.morto ? 1 - e.morto / .6 : 1 })); c.globalAlpha = 1;
        if (e.st.coleira && !e.morto) safe(() => window.IlheusGente?.coleira?.(c, e.x, e.y, 1, t, e.hp < e.max * .4 ? 2 : 0));
        if (e.st.ia === 'escudo' && !e.morto && e.est !== 'prepara') { R(e.x + e.dir * 18 - 4, e.y - 60, 8, 46, '#3a4a5a'); R(e.x + e.dir * 18 - 3, e.y - 58, 6, 4, '#8a9aaa'); }
        if (e.est === 'prepara' && !e.morto) { R(e.x - 2, e.y - (e.st.alto || 60) * ESC(e) - 22, 4, 10, '#ff4a3a'); R(e.x - 2, e.y - (e.st.alto || 60) * ESC(e) - 9, 4, 4, '#ff4a3a'); }
        if (e.stun > 0) for (let k = -16; k <= 16; k += 8) X.linha(c, e.x + k, e.y - (e.st.alto || 60), e.x + k + 8, e.y, 'rgba(200,240,255,.7)', 2);
        if (e.hp < e.max && !e.morto) { R(e.x - 16, e.y - (e.st.alto || 60) * ESC(e) - 10, 32, 4, '#1a1010'); R(e.x - 15, e.y - (e.st.alto || 60) * ESC(e) - 9, 30 * clamp(e.hp / e.max, 0, 1), 2, '#e8433a'); } }
      const B = f.B; if (f.K && !f.vencido && (f.arena || B.fugindo || (Math.abs(B.x - P.x) < 900))) { const pisca = B.hit > 0 && Math.floor(t * 20) % 2 === 0 && !CFG.luta;
        if (B.oculto) { if (B.st === 'cava') { for (let i = 0; i < 6; i++) R(B.x - 20 + i * 8, FLOOR - 4 - Math.abs(Math.sin(t * 12 + i)) * 8, 6, 6, '#7a5a3a'); if (f.slug === 'playboy' || f.slug === 'jacare') { R(B.x - 4, FLOOR - 30, 8, 26, '#5a6a7a'); R(B.x - 10, FLOOR - 10, 20, 6, '#5a6a7a'); } } }
        else if (!pisca) { if (B.escudo) { c.save(); c.globalCompositeOperation = 'lighter'; const rx = B.larg * .9 + 10, ry = B.alto * .7, a = .5 + Math.sin(t * 6) * .2; X.elipse(c, B.x, B.y - B.alto / 2, rx, ry, `rgba(80,180,255,${(a * .12).toFixed(3)})`, 4); X.anelElipse(c, B.x, B.y - B.alto / 2, rx, ry, 4, `rgba(120,220,255,${a})`, 4); for (let i = 0; i < 8; i++) { const an = i / 8 * TAU + t; R(Math.round((B.x + Math.cos(an) * rx * .7) / 4) * 4, Math.round((B.y - B.alto / 2 + Math.sin(an) * ry * .7) / 4) * 4, 4, 4, `rgba(200,240,255,${a * .6})`); } c.restore(); }
          const ps = f.cb && f.arena ? LUTART()?.pose?.(f.cb) : null; if (ps) { c.save(); c.translate(B.x, B.y); c.rotate(ps.rot); c.scale(ps.sx, ps.sy); c.translate(-B.x, -B.y); } if (CFG.luta && B.hit > 0 && Math.floor(t * 20) % 2 === 0) c.globalAlpha = .6;
          safe(() => window.Art.drawCharacter(c, f.K.arte, B.x + (B.st === 'prepara' && B.tt < .35 ? (Math.floor(t * 30) % 2 ? 2 : -2) : 0), B.y + (B.st === 'recupera' ? 2 : 0), { frame: B.st === 'recupera' ? t * .4 : t, facing: B.dir, grounded: B.y >= B.base, moving: B.st === 'anda' || B.st === 'corre' || B.fugindo, attack: B.st === 'prepara' || B.st === 'corre' || B.st === 'golpe', attackProgress: B.st === 'prepara' ? clamp(.4 - (B.tt || 0) * .35, .05, .4) : B.st === 'corre' ? .5 + (Math.floor(t * 12) % 2) * .3 : .8, scale: f.K.escala, emotion: B.st === 'recupera' ? 'shock' : 'angry', dash: B.st === 'corre', nucleo: f.K.final ? 1 + (B.st === 'recupera' ? 1 : 0) : 0, fumaca: f.K.final && B.barra >= 2 })); if (ps) c.restore(); c.globalAlpha = 1;
          if (ILH && !['caranguejo', 'jacare', 'colosso', 'doutor', 'praga', 'playboy', 'marreta'].includes(f.slug)) safe(() => window.IlheusGente?.coleira?.(c, B.x, B.y, f.K.escala, t, B.barra));
          if (B.st === 'prepara') { c.save(); c.globalCompositeOperation = 'lighter'; const r0 = B.larg + Math.sin(t * 20) * 4; X.disco(c, B.x, B.y - B.alto * .55, r0, (f.K.fx || '#ff4a3a') + '33', 4); X.anel(c, B.x, B.y - B.alto * .55, r0, 4, (f.K.fx || '#ff4a3a') + '88', 4); c.restore(); }
          if (B.st === 'recupera' && f.arena) for (let k = 0; k < 3; k++) { const a = t * 5 + k * 2.1; R(B.x + Math.cos(a) * 20 - 2, B.y - B.alto - 12 + Math.sin(a) * 5, 4, 4, '#ffe24a'); }
          if (B.stun > 0) for (let k = -24; k <= 24; k += 8) X.linha(c, B.x + k, B.y - B.alto, B.x + k + 10, B.y, 'rgba(200,240,255,.7)', 2);
          if (B.falaT > 0 && f.arena) balaoGrito(B.x, B.y - B.alto - 30, B.fala); } }
      for (const o2 of f.ondas) desenharOnda(o2);
      for (const l of f.linhas) desenharLinha(l);
      for (const p of f.projs) desenharProj(p);
      if (f.cb && f.arena) safe(() => LUTART().desenhar(c, f.cb, t));
      if (f.K && !f.vencido && LUTA()?.tem?.(f.slug) && LUTART()) safe(() => LUTART().demarcar(c, f.A, FLOOR, t, foraT > 0)); else if (f.arena) for (const x of [f.A[0], f.A[1]]) { for (let y = FLOOR - 90; y < FLOOR; y += 18) { R(x - 4, y, 8, 14, '#2a2a30'); R(x - 4, y, 8, 3, '#e8c24c'); } R(x - 14, FLOOR - 96, 28, 6, '#1a1a1e'); if (Math.sin(t * 4) > 0) R(x - 3, FLOOR - 102, 6, 4, '#ff3a2a'); }
    }
    if (enc || fase?.caido) safe(desenharEncMundo);
    safe(desenharPortao);
    desenharHazard();
    for (const v of vfx) if (v.tipo !== 'carro') desenharVfx(v);
    // o herói
    // rastro do dash e o gás do peido, com os mesmos desenhos do capítulo 1 (CampaignVfx e Golpes)
    safe(desenharRastros);
    for (const a of afterimages) { c.globalAlpha = a.life * 1.6; const vis = VIS(); safe(() => window.Art.drawCharacter(c, vis ? 'daroca' : HEROI(), a.x, a.y, { frame: t, facing: a.facing, grounded: true, ...(vis ? { look: vis.look, scale: vis.escala || 1, dash: true, moving: true } : {}) })); } c.globalAlpha = 1;
    desenharParceiro(); safe(() => window.CampaignVfx?.draw?.(c, t, 'back')); safe(() => { window.Golpes?.chao?.(FLOOR + 6); window.Golpes?.desenharGas?.(c, t); });
    if (!(P.inv > 0 && Math.floor(t * 16) % 2) && !morto) { const at = P.attack, dur = P.attackDuration || .24; c.save(); if (P.giro > 0) { c.translate(P.x, P.y - 30); c.scale(Math.cos(P.giro * 40), 1); c.translate(-P.x, -(P.y - 30)); }
      const vis = VIS(); window.Art.drawCharacter(c, vis ? 'daroca' : HEROI(), P.x, P.y, { frame: Math.abs(P.vx) > 8 ? P.anim / 9 : t, speed: Math.abs(P.vx), facing: P.facing, moving: Math.abs(P.vx) > 8 && P.ground, grounded: P.ground, vy: P.vy, attack: at > 0, attackType: P.attackType, attackProgress: 1 - at / dur, attackObject: vis ? (ATQ() === 'chave' ? 'chave' : 'paper') : 'paper', dash: P.dash > 0, ...(vis ? { look: vis.look, scale: vis.escala || 1, flight: voandoJato() } : {}) }); c.restore();
      if (P.escudo > 0) { c.save(); const ex = P.x + P.facing * 8; c.globalAlpha = .55 + Math.sin(t * 10) * .15; X.elipse(c, ex, P.y - 36, 30, 44, '#8a5a1a', 4); X.elipse(c, ex, P.y - 36, 26, 40, '#e8b030', 4); X.elipse(c, ex - 4, P.y - 44, 14, 20, '#f8d060', 4); c.globalAlpha = 1; for (let k = -2; k <= 2; k++) R(ex + k * 9 - 1, P.y - 72, 2, 72, 'rgba(138,90,26,.7)'); c.restore(); }
      if (P.raiz > 0) for (let k = -14; k <= 14; k += 7) R(P.x + k, P.y - 20, 3, 20, '#e8e8f2'); }
    for (const s of shots) { if (s.tipo === 'resenha') { safe(() => window.CampaignVfx?.drawProjectile?.(c, { type: 'reeis', x: s.x, y: s.y, vx: s.vx, vy: s.vy, owner: 'player' }, t)); continue; } if (s.tipo === 'papel') { if (!safe(() => window.CampaignVfx?.drawProjectile?.(c, { x: s.x, y: s.y, vx: s.vx, vy: s.vy, life: s.vida, ...s.c1 }, t), false)) { R(s.x - 5, s.y - 5, 10, 10, '#c8c8c0'); R(s.x - 4, s.y - 4, 8, 8, '#f6f6ee'); } }
      else if (s.tipo === 'chave') { if (s.tr) for (let i = s.tr.length - 1; i >= 1; i--) { c.globalAlpha = .32 * (1 - i / s.tr.length); chaveArte(s.tr[i].x, s.tr[i].y, s.tr[i].rot, 2); } c.globalAlpha = 1;
        const d = Math.sign(s.vx) || 1; for (let i = 0; i < 3; i++) R(Math.round(s.x - d * (16 + i * 9)), Math.round(s.y - 6 + i * 6), 8 - i * 2, 1, 'rgba(230,240,250,.55)'); chaveArte(s.x, s.y, s.rot, 1); }
      else if (s.tipo === 'ima') { c.save(); c.translate(Math.round(s.x), Math.round(s.y)); c.rotate(q4(s.rot)); const K = '#1a1418'; R(-12, -10, 18, 5, K); R(-12, 5, 18, 5, K); R(-13, -10, 6, 20, K); R(-11, -9, 12, 3, '#d8322a'); R(-11, 6, 12, 3, '#d8322a'); R(-12, -9, 4, 18, '#d8322a'); R(-11, -8, 1, 16, '#ff7a6a'); R(-10, -9, 10, 1, '#ff7a6a'); R(-8, 8, 9, 1, '#8a1a14');
        R(1, -10, 6, 5, K); R(1, 5, 6, 5, K); R(2, -9, 4, 3, '#c8ccd2'); R(2, 6, 4, 3, '#c8ccd2'); R(2, -9, 4, 1, '#ffffff'); if (Math.floor(t * 20) % 2) { R(5, -4, 2, 2, '#bff6ff'); R(7, -1, 2, 2, '#5ac8e8'); R(5, 2, 2, 2, '#bff6ff'); } c.restore(); }
      else if (s.tipo === 'chinelo_p') { s.rot = (s.rot || 0) + 1 / 60 * 22; c.save(); c.translate(Math.round(s.x), Math.round(s.y)); c.rotate(q4(s.rot)); R(-10, -4, 20, 8, '#1c1018'); R(-9, -3, 18, 6, '#ff4aa0'); R(-8, -3, 16, 2, '#ffa0d0'); R(-2, -4, 3, 8, '#f2e8d8'); c.restore(); }
      else if (s.tipo === 'chinelo') { c.save(); c.translate(s.x, s.y); c.rotate(q4(s.rot)); R(-12, -5, 24, 10, '#ff6ab8'); R(-10, -3, 20, 6, '#ff9ad0'); R(-2, -5, 3, 10, '#2a6ab8'); c.restore(); }
      else { const r = 16; X.anel(c, s.x, s.y, r, 2, '#d8f2ff', 2); for (let k = -r + 4; k < r; k += 6) { R(s.x + k, s.y - r + 4, 2, 2 * r - 8, 'rgba(216,242,255,.8)'); R(s.x - r + 4, s.y + k, 2 * r - 8, 2, 'rgba(216,242,255,.8)'); } } }
    for (const v of vfx) if (v.tipo === 'carro') desenharVfx(v);
    safe(() => window.CampaignVfx?.draw?.(c, t, 'front'));
    for (const q of particulas) { const a = clamp(q.life / q.max, 0, 1); if (q.k === 'fumo') { c.globalAlpha = a * .75; const z = Math.round(q.size), h = z >> 1, x = Math.round(q.x), y = Math.round(q.y); R(x - h, y - h + 1, z, z - 2, q.color); R(x - h + 1, y - h, z - 2, z, q.color); R(x - h - (z >> 2), y, h + 1, h, q.color); R(x + (z >> 3), y - h - (z >> 3), h, h, q.color); c.globalAlpha = a * .5; R(x - h + 1, y - h + 1, h, 2, '#e8e4dc'); R(x - h + 1, y + h - 2, z - 2, 1, '#4a4844'); } else { c.globalAlpha = a; R(q.x - q.size / 2, q.y - q.size / 2, q.size, q.size, q.color); } } c.globalAlpha = 1;
    for (const d2 of textosC1) { c.globalAlpha = clamp(d2.life * 2, 0, 1); c.font = 'bold 17px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#172b26'; c.fillText(d2.text, d2.x + 2, d2.y + 2); c.fillStyle = d2.color; c.fillText(d2.text, d2.x, d2.y); } c.globalAlpha = 1;
    if (vidaC1) safe(() => window.SceneLife?.drawFront?.(c, vidaC1));
    if (CFG.climaC1 && !f?.arena && !cut) safe(() => { c.save(); c.translate(Math.round(cam), 0); try { window.Weather?.draw?.(c, { scene: cenaId, camera: cam, time: t, outdoor: !modo && !dlg, player: { x: P.x, y: P.y, vx: P.vx, vy: P.vy, ground: P.ground } }); } finally { c.restore(); } });
    safe(() => window.Interact?.drawFront?.(c, o)); safe(() => window.CampanhaPlantas?.drawFront?.(c, o)); safe(() => window.CampanhaCamadas?.primeiroPlano?.(c, o)); safe(() => CFG.frente?.(c, cenaId, cam, t, P));
    if (perto && !dlg && !modo) { const w = (perto.rotulo.length * 4 + 14) * 2, x = perto.x - w / 2, y = FLOOR - 150; R(x, y, w, 22, '#1c1408'); R(x + 2, y + 2, w - 4, 18, '#4a3420'); px(c, (toque ? '' : '[E] ') + perto.rotulo, perto.x, y + 6, '#ffe9b0', { s: 2 }); }
    c.restore();
    // Lauro apaga as luzes: só o brilho em volta do herói e do chefe
    if (f?.arena && f.K.tipo === 'escuro' && !f.vencido && Math.sin(t * .7) > -.2) { const hx = P.x - cam, bx = f.B.x - cam; X.furoDisco(c, W, H, [{ x: hx, y: P.y - 40, r: 110 }], 'rgba(4,4,10,.9)', 8); X.anel(c, hx, P.y - 40, 110, 8, 'rgba(4,4,10,.45)', 8); if (Math.sin(t * 9) > .3) X.brilho(c, bx, f.B.y - 50, 28, '255,80,60', .5, 4, 3); }
    if (f?.arena && f.cb && f.K.tipo === 'escuro' && !f.vencido) { c.save(); c.translate(-Math.round(cam), 0); safe(() => LUTART().desenhar(c, f.cb, t)); c.restore(); }
    if (foraT > 0 && f?.arena) { const r = Math.max(1, Math.ceil(2.5 - foraT)); R(W / 2 - 230, 96, 460, 46, '#1a0808dd'); px(c, 'VOLTA PRA LUTA! ' + r, W / 2, 106, Math.floor(t * 8) % 2 ? '#ff4a3a' : '#ffe9b0', { s: 3 }); }
  }
  function balaoGrito(x, y, s) { const w = s.length * 8 + 20; R(x - w / 2 - 2, y - 2, w + 4, 24, '#2a0a0a'); R(x - w / 2, y, w, 20, '#fff4e0'); R(x - 4, y + 20, 8, 6, '#fff4e0'); px(c, s, x, y + 5, '#c42a1a', { s: 2 }); }
  function quebra(txt, max) { c.font = '15px Arial, sans-serif'; const out = []; let l = ''; for (const w2 of txt.split(' ')) { if (c.measureText(l + w2).width > max) { out.push(l.trim()); l = ''; } l += w2 + ' '; } out.push(l.trim()); return out; }
  // o balão de conversa é o MESMO da campanha 1 (speech.js → BalaoC1); o desenho no canvas fica só de reserva
  let balao = null;
  function balaoC1() { if (balao !== null) return balao; balao = false; const tela = box?.querySelector('.tela'), cv = tela?.querySelector('canvas'); if (!tela || !cv || !window.BalaoC1) return balao;
    balao = window.BalaoC1.criar(tela, '.c3j', cv, { proximo: () => { if (!dlg) return; const Lh = dlg.linhas[dlg.i]; if (Lh) dlg.typed = Lh[1].length; avancarDlg(); }, fechar: () => { if (!dlg) return; dlg.i = dlg.linhas.length - 1; dlg.typed = 999; avancarDlg(); } }); return balao; }
  function desenharDlg() {
    const Lh = dlg.linhas[dlg.i]; if (!Lh) return;
    const bl = !pausado && !cut && balaoC1(); if (bl) { dlg.typed = Lh[1].length; const quem = Lh[0], npc = L.NPCS.find((n) => (n.id === quem || n.ref === quem) && n.cena === cenaId) || L.NPCS.find((n) => n.id === dlg.foco && n.cena === cenaId);
      const heroi = quem === HEROI() || !npc, ep = dlg.pos?.(quem), wx = ep ? ep.x : heroi && quem === HEROI() ? P.x : npc ? npc.x : P.x + 120, wy = ep ? ep.y : heroi && quem === HEROI() ? P.y - 62 : FLOOR - 76, sx = clamp(wx - cam, 35, W - 35);
      const nome = NOMES[quem] || (window.CampanhaPersonagens?.lista || []).find?.((p) => p.id === quem)?.nome || quem;
      bl.mostrar({ nome, texto: Lh[1], ultimo: dlg.i === dlg.linhas.length - 1, anchor: { x: sx, y: clamp(wy, 60, H - 60), speakerX: sx, speakerY: clamp(wy, 60, H - 60), type: quem } }); return; } dlg.typed = Math.min(Lh[1].length, dlg.typed + 1.4); const quem = Lh[0], txt = Lh[1].slice(0, Math.floor(dlg.typed));
    const npc = L.NPCS.find((n) => (n.id === quem || n.ref === quem) && n.cena === cenaId) || L.NPCS.find((n) => n.id === dlg.foco && n.cena === cenaId);
    const ep = dlg.pos?.(quem), wx = ep ? ep.x : quem === HEROI() ? P.x : npc ? npc.x : P.x + 120, wy = FLOOR - 92;
    const sx = clamp(wx - cam, 190, W - 190), linhas = quebra(Lh[1], 330), h = linhas.length * 19 + 34, x0 = sx - 180, y0 = Math.max(10, wy - h - 26);
    R(x0 - 3, y0 - 3, 366, h + 6, '#2a1a10'); R(x0, y0, 360, h, '#fff8e8'); R(x0, y0 + h - 4, 360, 4, '#e8d8b8');
    const tx = clamp(wx - cam, x0 + 20, x0 + 340); R(tx - 6, y0 + h, 12, 6, '#fff8e8'); R(tx - 3, y0 + h + 6, 6, 5, '#fff8e8');
    const nome = (NOMES[quem] || (window.CampanhaPersonagens?.lista || []).find?.((p) => p.id === quem)?.nome || quem).toUpperCase(), nw = nome.length * 8 + 16;
    R(x0 + 10, y0 - 12, nw, 18, '#2a1a10'); R(x0 + 12, y0 - 10, nw - 4, 14, quem === HEROI() ? '#3c7a3a' : '#a8502a'); px(c, nome, x0 + 10 + nw / 2, y0 - 7, '#ffffff', { s: 2 });
    c.font = '15px Arial, sans-serif'; c.fillStyle = '#2a1a10'; c.textBaseline = 'top'; c.textAlign = 'left'; let rest = txt, y = y0 + 14; for (const ln of linhas) { c.fillText(rest.slice(0, ln.length), x0 + 14, y); rest = rest.slice(ln.length + 1); y += 19; }
    if (dlg.typed >= Lh[1].length && Math.sin(t * 8) > 0) R(x0 + 340, y0 + h - 14, 8, 6, '#a8502a');
  }
  function icone(id, x, y, s = 2) { const Q = (a, b, w, h, col) => R(x + a * s, y + b * s, w * s, h * s, col);
    if (!['pimenta', 'rede', 'carona', 'faisca', 'escudo', 'chinelo', 'arraia', 'ima'].includes(id) && PODERES[id]?.usa) id = PODERES[id].usa; // poder de outra campanha: o ícone do golpe que ele usa
    if (id === 'pimenta') { Q(3, 2, 2, 3, '#3c8a3a'); Q(2, 4, 5, 3, '#e8433a'); Q(3, 7, 4, 3, '#e8433a'); Q(5, 10, 3, 2, '#c42a1a'); }
    if (id === 'ima') { Q(1, 1, 3, 9, '#d8322a'); Q(7, 1, 3, 9, '#d8322a'); Q(1, 8, 9, 3, '#d8322a'); Q(1, 0, 3, 2, '#e8eef2'); Q(7, 0, 3, 2, '#e8eef2'); Q(2, 2, 1, 7, '#ff7a6a'); Q(4, 0, 3, 1, '#5ac8e8'); }
    if (id === 'rede') { for (let k = 0; k < 10; k += 3) { Q(k, 0, 1, 10, '#bfe8ff'); Q(0, k, 10, 1, '#bfe8ff'); } Q(0, 0, 2, 2, '#e8c24c'); }
    if (id === 'carona') { Q(1, 4, 9, 4, '#e8c24c'); Q(3, 2, 5, 2, '#5ac8e8'); Q(1, 8, 3, 2, '#2a2a2a'); Q(7, 8, 3, 2, '#2a2a2a'); }
    if (id === 'faisca') { Q(5, 0, 3, 3, '#7ae8ff'); Q(3, 3, 4, 2, '#7ae8ff'); Q(5, 5, 4, 2, '#ffffff'); Q(3, 7, 3, 3, '#7ae8ff'); Q(2, 10, 2, 2, '#7ae8ff'); }
    if (id === 'escudo') { Q(2, 0, 7, 10, '#e8b030'); Q(3, 1, 1, 8, '#c88a20'); Q(6, 1, 1, 8, '#c88a20'); Q(4, 10, 3, 2, '#e8b030'); }
    if (id === 'chinelo') { Q(2, 0, 6, 11, '#ff6ab8'); Q(3, 1, 4, 9, '#ff9ad0'); Q(4, 2, 2, 4, '#2a6ab8'); }
    if (id === 'arraia') { Q(0, 4, 11, 3, '#8ae07a'); Q(3, 2, 5, 7, '#6ac05a'); Q(9, 6, 2, 5, '#8ae07a'); } }
  // a MESMA barra de vida de chefe da campanha 1 (#bossHud): uma cópia dela vai para a camada da interface
  let bossEl = null;
  function bossC1(f) { const w = box?.querySelector('.c3-c1-shell'), ativo = !!(w && f?.K && (f.arena || f.B.fugindo) && !f.vencido);
    box?.classList.toggle('chefe', ativo); if (!ativo) { if (bossEl) bossEl.hidden = true; return false; }
    if (!bossEl || !w.contains(bossEl)) { const o = document.getElementById('bossHud'); if (!o) return false; bossEl = o.cloneNode(true); bossEl.removeAttribute('id'); bossEl.querySelectorAll('[id]').forEach((e) => { e.dataset.c1Id = e.id; e.removeAttribute('id'); }); bossEl.classList.add('c3-boss'); w.appendChild(bossEl); bossEl.dataset.fases = ''; }
    const B = f.B, n = f.barras.length, atual = B.barra + 1, pct = clamp(B.hp / B.max, 0, 1), q = (k) => bossEl.querySelector(`[data-c1-id="${k}"]`);
    bossEl.hidden = false; const nm = q('bossHudName'); if (nm && nm.textContent !== f.K.nome) nm.textContent = f.K.nome;
    const fill = q('bossHudFill'); if (fill) { fill.style.width = (pct * 100).toFixed(1) + '%'; fill.style.background = B.escudo ? '#78dcff' : ''; }
    const val = q('bossHudValue'); const vt = Math.max(0, Math.ceil(B.hp)) + ' / ' + B.max; if (val && val.textContent !== vt) val.textContent = vt;
    const cue = q('bossHudCue'); const ct = B.fugindo ? 'FUGINDO! ALCANCE ELE!' : (B.st === 'recupera' || B.stun > 0) && !B.escudo ? 'AGORA! A GUARDA ABRIU!' : B.escudo ? 'PROTEGIDO' : f.K.titulo; if (cue && cue.textContent !== ct) cue.textContent = ct;
    const ph = q('bossHudPhase'); if (ph && bossEl.dataset.fases !== atual + '/' + n) { bossEl.dataset.fases = atual + '/' + n; ph.classList.add('boss-phase-pips'); ph.innerHTML = Array.from({ length: n }, (_, i) => `<i data-phase="${i + 1}" class="${i < atual ? 'active' : ''}"></i>`).join('') + `<span class="boss-phase-caption">${atual}/${n}</span>`; bossEl.dataset.phase = atual; bossEl.dataset.phaseCount = n; }
    return true; }
  function hudProprio() {
    R(14, 12, 236, 44, '#1c1408cc'); R(16, 14, 232, 40, '#3a2818cc'); px(c, NOME_HEROI(), 24, 19, '#ffe9b0', { s: 2, align: 'left' });
    R(24, 32, 150, 9, '#1a0e0a'); R(25, 33, 148 * clamp(P.hp / P.max, 0, 1), 7, P.hp < 30 ? (Math.sin(t * 10) > 0 ? '#ff5a4a' : '#c42a1a') : '#e8433a'); R(25, 33, 148 * clamp(P.hp / P.max, 0, 1), 2, '#ff9a8a');
    R(24, 44, 150, 6, '#1a0e0a'); R(25, 45, 148 * clamp(P.gas / BON().maxGas, 0, 1), 4, '#8ad05a'); px(c, Math.ceil(P.hp) + '', 182, 33, '#ffffff', { s: 2, align: 'left' });
    const id = S.poderes[S.poder % Math.max(1, S.poderes.length)]; R(258, 12, 48, 44, '#1c1408cc'); R(260, 14, 44, 40, '#3a2818cc');
    if (id) { icone(id, 271, 21, 2); const cd = P.semPoder > 0 ? 1 : P.cd.poder / PODERES[id].recarga; if (cd > 0) R(260, 14, 44, 40 * cd, P.semPoder > 0 ? 'rgba(120,0,0,.6)' : 'rgba(0,0,0,.6)'); px(c, toque ? 'PODER' : 'U', 282, 46, cd > 0 ? '#8a7a6a' : PODERES[id].cor, { s: 1 }); if (S.poderes.length > 1) px(c, toque ? '' : 'I TROCA', 282, 58, '#c8b898'); }
    else px(c, '?', 282, 28, '#7a6a5a', { s: 3 });
    // contador de pistas (o quadro)
    R(14, 60, 120, 18, '#1c1408cc'); R(18, 64, 8, 10, '#f4efe0'); R(20, 66, 4, 1, '#c42a1a'); px(c, `${CFG.pistasNome || 'PISTAS'} ${S.pistas.length}/${NPIS()}`, 32, 65, '#ffe9b0', { align: 'left' });
  }
  function hudPoderC1() { // com a barra da campanha 1 em cima: só o poder equipado, embaixo dela (no celular ele já está no botão PODER)
    if (toque || grosso) return; const id = S.poderes[S.poder % Math.max(1, S.poderes.length)], y = 70; R(14, y, 48, 44, '#1c1408cc'); R(16, y + 2, 44, 40, '#3a2818cc');
    if (id) { icone(id, 27, y + 9, 2); const cd = P.semPoder > 0 ? 1 : P.cd.poder / PODERES[id].recarga; if (cd > 0) R(16, y + 2, 44, 40 * cd, P.semPoder > 0 ? 'rgba(120,0,0,.6)' : 'rgba(0,0,0,.6)'); px(c, 'U', 38, y + 34, cd > 0 ? '#8a7a6a' : PODERES[id].cor, { s: 1 }); if (S.poderes.length > 1) px(c, 'I TROCA', 38, y + 46, '#c8b898'); }
    else px(c, '?', 38, y + 16, '#7a6a5a', { s: 3 }); }
  function desenharHud() {
    if (topo) hudPoderC1(); else hudProprio();
    for (const x of xpTxt) { x.t += 1 / 60; c.globalAlpha = clamp(1.4 - x.t, 0, 1); px(c, x.s, x.x - cam, x.y - x.t * 40, x.cor || '#7af0ff', { s: x.s1 || 2, sombra: '#0a1a2a' }); c.globalAlpha = 1; } for (let i = xpTxt.length - 1; i >= 0; i--) if (xpTxt[i].t > 1.4) xpTxt.splice(i, 1);
    const f = fase; const comBarraC1 = bossC1(f); if (!comBarraC1 && f?.K && (f.arena || f.B.fugindo) && !f.vencido) { const B = f.B, w = 520, x = (W - w) / 2, y = H - 54; R(x - 4, y - 18, w + 8, 40, '#1c1408dd'); px(c, f.K.nome, x, y - 13, '#ffe9b0', { s: 2, align: 'left' }); px(c, B.fugindo ? 'FUGINDO! ALCANCE ELE!' : f.K.titulo, x + w, y - 12, B.fugindo ? '#ff8a5a' : '#c8a878', { s: 1, align: 'right' });
      R(x, y, w, 12, '#1a0e0a'); R(x + 1, y + 1, (w - 2) * clamp(B.hp / B.max, 0, 1), 10, f.K.cor); R(x + 1, y + 1, (w - 2) * clamp(B.hp / B.max, 0, 1), 3, 'rgba(255,255,255,.35)'); if (B.escudo) R(x + 1, y + 1, w - 2, 10, 'rgba(120,220,255,.35)');
      for (let i = 0; i < f.barras.length; i++) R(x + i * 14, y + 15, 10, 4, i < f.barras.length - B.barra ? '#ffd24a' : '#3a2a1a');
      if ((B.st === 'recupera' || B.stun > 0) && !B.escudo && f.arena) px(c, 'AGORA! A GUARDA ABRIU!', W / 2, y - 30, Math.sin(t * 10) > 0 ? '#ffe24a' : '#ffffff', { s: 2 }); }
    avisos.forEach((a, i) => { a.t += 1 / 60; const al = clamp(Math.min(a.t * 4, (2.6 - a.t) * 2), 0, 1); if (al <= 0) return; c.globalAlpha = al; const w = a.txt.length * 8 + 24; const ay = topo ? 150 : 92; R(W / 2 - w / 2, ay + i * 30, w, 24, '#1c1408dd'); px(c, a.txt, W / 2, ay + 7 + i * 30, '#ffe9b0', { s: 2 }); c.globalAlpha = 1; });
    avisos = avisos.filter((a) => a.t < 2.6);
    if (cartaz) { cartaz.t += 1 / 60; const a = clamp(Math.min(cartaz.t * 3, (4 - cartaz.t) * 2), 0, 1); if (a > 0) { c.globalAlpha = a; R(0, 196, W, 70, 'rgba(10,8,6,.8)'); R(0, 196, W, 3, '#e8c24c'); R(0, 263, W, 3, '#e8c24c'); px(c, cartaz.titulo, W / 2, 210, '#ffe9b0', { s: 4, sombra: '#000' }); c.globalAlpha = 1; } if (cartaz.t > 4) cartaz = null; }
    if (flashT > 0) { c.fillStyle = `rgba(255,255,255,${flashT * 2})`; c.fillRect(0, 0, W, H); }
  }
  function desenharBanner(dt) {
    const b = banner; b.t += dt; const k = b.t, a = clamp(Math.min(k / .3, (b.vida - k) / .4), 0, 1), P2 = PODERES[b.id];
    c.save(); c.globalAlpha = a; R(0, 0, W, H, 'rgba(8,8,16,.82)'); for (let i = 0; i < 12; i++) { const an = k * .4 + (i + 1) * TAU / 12, rot = (x, y) => [W / 2 + x * Math.cos(an) - y * Math.sin(an), 210 + x * Math.sin(an) + y * Math.cos(an)]; window.IlheusPx.poli(c, [[W / 2, 210], rot(40, -520), rot(-40, -520)], P2.cor + '33', 4); } c.restore();
    c.save(); c.globalAlpha = a; const sc = 6 + Math.sin(k * 3) * .4; icone(b.id, W / 2 - 5 * sc, 180 - 5 * sc, sc);
    if (k > .4) { px(c, 'NOVO PODER!', W / 2, 300, '#ffe23a', { s: 4, sombra: '#2a1a0a' }); px(c, P2.nome, W / 2, 346, P2.cor, { s: 3, sombra: '#0a0a10' }); }
    if (k > 1) { px(c, P2.dica, W / 2, 392, '#e8e2d0', { s: 2 }); px(c, toque ? 'USE O BOTAO PODER' : 'TECLA U USA · TECLA I TROCA', W / 2, 420, '#c8b898', { s: 2 }); }
    c.restore(); if (k >= b.vida) banner = null;
  }
  // o quadro de investigação (no menu): fichas presas com barbante vermelho
  function desenharQuadro() {
    // moldura de madeira e cortiça de verdade (pontinhos em 3 tons), recortes de jornal e o retrato do Patrão
    R(0, 0, W, H, '#2a180c'); for (let k = 0; k < 4; k++) R(18 + k * 3, 10 + k * 3, W - 36 - k * 6, H - 20 - k * 6, ['#3a2414', '#7a5230', '#5a3a20', '#2a180c'][k]);
    R(30, 22, W - 60, H - 44, '#b8885a'); for (let i = 0; i < 1400; i++) { const x = 30 + Math.floor(X.hash(i) * (W - 64) / 2) * 2, y = 22 + Math.floor(X.hash(i + 7) * (H - 48) / 2) * 2; R(x, y, 2, 2, ['#a87a4a', '#c89a6a', '#946a3e', '#d8aa78'][i % 4]); }
    for (const [x, y, w2, h2] of [[830, 446, 92, 34]]) { R(x + 3, y + 3, w2, h2, 'rgba(0,0,0,.25)'); R(x, y, w2, h2, '#e8e2d0'); R(x + 4, y + 4, w2 - 8, 6, '#3a3a3a'); for (let k = 0; k < 3; k++) R(x + 4, y + 14 + k * 5, w2 - 8 - (k % 2) * 12, 2, '#8a8478'); }
    { const x = W - 98, y = 346; R(x - 4, y - 4, 76, 92, 'rgba(0,0,0,.3)'); R(x - 6, y - 6, 76, 92, '#f2efe6'); R(x, y, 64, 64, '#2a2a30'); R(x + 20, y + 14, 24, 24, '#14141a'); R(x + 12, y + 38, 40, 26, '#14141a'); R(x + 16, y + 10, 32, 6, '#14141a'); R(x + 24, y + 28, 16, 2, '#e8c24c'); px(c, '?', x + 32, y + 18, '#c42a1a', { s: 3 }); px(c, CFG.quadroRetrato || 'O PATRAO', x + 32, y + 70, '#2a1a10'); X.disco(c, x + 32, y - 6, 5, '#1c1008', 2); X.disco(c, x + 32, y - 7, 4, '#3a6ab8', 2); }
    R(W / 2 - 190, 20, 380, 30, '#1c1008'); R(W / 2 - 186, 24, 372, 22, '#f2e8d0'); px(c, CFG.quadroTitulo || 'QUADRO DE INVESTIGACAO', W / 2, 28, '#2a1a10', { s: 3 }); const ids = Object.keys(L.PISTAS), pos = (i) => [70 + (i % 10) * 84 + Math.round((X.hash(i + 3) - .5) * 6), 66 + Math.floor(i / 10) * 78 + Math.round((X.hash(i + 4) - .5) * 6)];
    { let ant = null; ids.forEach((id, i) => { if (!S.pistas.includes(id)) return; const [x, y] = pos(i); if (ant) { X.curva(c, ant[0] + 31, ant[1] + 2, (ant[0] + x) / 2 + 31, Math.max(ant[1], y) + 22, x + 31, y + 2, '#7a1a10', 2); X.curva(c, ant[0] + 31, ant[1], (ant[0] + x) / 2 + 31, Math.max(ant[1], y) + 20, x + 31, y, '#d83a2a', 2); } ant = [x, y]; }); }
    ids.forEach((id, i) => { const [x, y] = pos(i), tem = S.pistas.includes(id), sel = modo.i === i;
      if (tem) { R(x + 3, y + 3, 62, 56, 'rgba(0,0,0,.3)'); R(x, y, 62, 56, '#f4efe0'); R(x + 4, y + 6, 54, 26, '#2a2a30'); R(x + 6, y + 8, 50, 22, ['#5a7a9a', '#7a5a3a', '#3a5a3a', '#6a3a3a'][i % 4]); R(x + 14 + (i % 3) * 8, y + 12, 12, 14, '#14141a'); R(x + 34, y + 18, 16, 8, 'rgba(255,255,255,.25)'); px(c, L.PISTAS[id].titulo.slice(0, 11).toUpperCase(), x + 31, y + 36, '#2a1a10'); px(c, String(i + 1), x + 54, y + 46, '#8a2a1a'); }
      else { for (let k = 0; k < 62; k += 6) { R(x + k, y, 3, 2, 'rgba(60,40,20,.45)'); R(x + k, y + 54, 3, 2, 'rgba(60,40,20,.45)'); } for (let k = 0; k < 56; k += 6) { R(x, y + k, 2, 3, 'rgba(60,40,20,.45)'); R(x + 60, y + k, 2, 3, 'rgba(60,40,20,.45)'); } px(c, '?', x + 31, y + 18, 'rgba(60,40,20,.6)', { s: 3 }); }
      X.disco(c, x + 31, y - 1, 5, '#5a0a08', 2); X.disco(c, x + 31, y - 2, 4, '#d83a2a', 2); R(x + 29, y - 4, 2, 2, '#ff9a8a');
      if (sel) { const p = Math.sin(t * 8) > 0 ? '#ffe24a' : '#ffffff', L2 = 14; for (const [a, b, sx, sy] of [[-4, -4, 1, 1], [66, -4, -1, 1], [-4, 60, 1, -1], [66, 60, -1, -1]]) { R(x + a + (sx < 0 ? -L2 : 0), y + b + (sy < 0 ? -3 : 0), L2, 3, p); R(x + a + (sx < 0 ? -3 : 0), y + b + (sy < 0 ? -L2 : 0), 3, L2, p); } } });
    const id = ids[modo.i], q = L.PISTAS[id]; R(66, 336, W - 220, 150, 'rgba(0,0,0,.3)'); R(60, 330, W - 220, 150, '#f4ecd8'); for (let k = 0; k < 5; k++) R(70, 382 + k * 20, W - 240, 2, '#e0d4b8'); R(60, 330, W - 220, 26, '#c42a1a'); R(60, 330, W - 220, 4, '#e84a3a'); R(W / 2 - 90, 322, 80, 14, 'rgba(240,230,180,.8)');
    px(c, S.pistas.includes(id) ? q.titulo.toUpperCase() : 'PISTA AINDA NAO ENCONTRADA', 76, 337, '#ffffff', { s: 2, align: 'left' });
    if (S.pistas.includes(id)) { c.font = '16px Pixel, monospace'; c.fillStyle = '#2a1a10'; c.textAlign = 'left'; c.textBaseline = 'top'; let l = '', y = 366; for (const w2 of q.texto.split(' ')) { if (c.measureText(l + w2).width > W - 260) { c.fillText(l.trim(), 76, y); l = ''; y += 20; } l += w2 + ' '; } c.fillText(l.trim(), 76, y); }
    else px(c, 'Lugar: ' + (ROTA.find((r) => r.cena === q.cena)?.nome || '?').toUpperCase(), 76, 370, '#5a3a20', { s: 2, align: 'left' });
    R(W / 2 - 230, 492, 460, 22, '#1c1008'); px(c, (toque ? 'SETAS ESCOLHEM · ☰ FECHA' : 'SETAS ESCOLHEM · ESC FECHA') + `   ${S.pistas.length}/${NPIS()}`, W / 2, 498, '#ffe9b0', { s: 2 });
  }
  function desenharMapa() { const vs = visitados(); window.IlheusMapa?.desenhar?.(c, t, { visitados: vs, atual: cenaId, cursor: modo.cursor, rota: ROTA.map((r) => r.cena), vencidos: new Set(ROTA.filter((r) => S.vencidos.includes(r.chefe)).map((r) => r.cena)), fotos: new Set(S.fotos), nivel: R0().firma });
    R(0, 0, W, 34, '#1c1408dd'); px(c, podeViajar() ? 'MAPA DE ILHEUS · ESCOLHA PARA ONDE VIAJAR (J/E) · ESC FECHA' : S.flags.mapa ? 'MAPA DE ILHEUS · NAO DA PRA VIAJAR AGORA · ESC FECHA' : 'MAPA DE ILHEUS (O INSPETOR LAURO TEM O MAPA COMPLETO) · ESC FECHA', W / 2, 12, '#ffe9b0', { s: 1 }); }

  /* =====================================================================
     quadro
     ===================================================================== */
  // cor de Ilhéus: tudo bem saturado (forte mas suave). Nos lugares alegres, cor viva e clara; nos sombrios (noite, chuva, a Firma por perto), só a saturação, sem clarear
  let filtroAtual = '';
  // shaders do capítulo 3: bloom, sombras frias/luzes quentes, halo das lâmpadas, calor na praia e, quando a Firma aperta, grão e aberração
  const PRAIA3 = new Set([60, 66, 74, 75, 80]);
  // HORA DO DIA das opções (igual à campanha 1 e à 2): AUTOMÁTICA segue a história; as outras fixam a hora
  const HORAS_FIXAS = { manha: 8.2, tarde: 13.5, por: 17.7, noite: 22 };
  // relógio da C1 (CFG.relogioC1): no modo AUTOMÁTICA o dia anda como na C1 (24 h em 6 min), começando na hora da história de cada cena
  const relogio = { cena: null, h: 12 };
  function andarRelogio(dt, base) { if (relogio.cena !== cenaId) { relogio.cena = cenaId; relogio.h = base; } else relogio.h = (relogio.h + dt * 24 / 360) % 24; }
  function horaDaCena(h) { const m = safe(() => window.DayTime?.mode?.(), 'auto'); if (HORAS_FIXAS[m] !== undefined) return HORAS_FIXAS[m]; return CFG.relogioC1 && relogio.cena === cenaId ? relogio.h : h; }
  function shaderC3() { const r = R0(), h = horaDaCena(r.cena === cenaId ? r.hora : (ROTA.find((q) => q.cena === cenaId)?.hora ?? 12)), fl = nivelFirma(), noite = h >= 19 || h < 5.5, sombrio = noite || cenaId === 88 || (fl >= 3 && h >= 17), ar = !!fase?.arena;
    const vida = P.max ? P.hp / P.max : 1, perigo = ar && vida < .3 ? .4 + Math.sin(t * 6) * .2 : 0;
    const ag = window.__c3Agua; return { agua: ag && ag.id === cenaId ? [ag.y[0] / 270, Math.min(ag.y[1] + 6, 216) / 270] : null, calor: PRAIA3.has(cenaId) && !noite ? 1.2 : 0, fx: { bloom: sombrio ? .32 : .12, split: sombrio ? .42 : .3, sombra: sombrio ? [.9, .86, 1.16] : [.9, .97, 1.12], luz: sombrio ? [1.1, .96, .86] : [1.07, 1.01, .9], lampadas: noite ? 1 : 0, grao: cenaId === 88 ? .05 : fl >= 3 ? .035 : .012, ca: (fl >= 3 ? .5 : 0) + (ar ? .4 : 0) + perigo } }; }
  function corDoLugar(r) { const claro = cenaId === 79 ? ' brightness(1.32)' : cenaId === 87 || cenaId === 72 || cenaId === 86 ? ' brightness(1.18)' : '', h = r ? r.hora : 12, sombrio = h >= 19.5 || h < 5.5 || cenaId === 88 || (safe(nivelFirma, 0) >= 3 && h >= 17);
    const b = (sombrio ? 1 : 1.05) * (cenaId === 79 ? 1.32 : cenaId === 87 || cenaId === 72 || cenaId === 86 ? 1.18 : 1); corAtual = sombrio ? [1.65, 1.04, b] : [1.5, 1.06, b];
    corCss = (sombrio ? 'saturate(1.65) contrast(1.04)' : 'saturate(1.5) contrast(1.06) brightness(1.05)') + claro; }
  // com o shader ligado a cor vai dentro dele (uniform "grade"); o filtro CSS na tela inteira só fica quando o shader está desligado
  let corAtual = null, corCss = '';
  function filtroTela(comShader) { const f = comShader ? '' : corCss, tl = box?.querySelector('.tela'); if (f !== filtroAtual && tl) { filtroAtual = f; tl.style.filter = f; } }
  // o mapa grande no estilo das campanhas 1 e 2 (Mapa3D); o mapa antigo de ladrilhos fica de reserva
  let mapaRpg = false;
  function abrirMapaRpg() { const M = ILH && window.IlheusMapaRPG; if (!M) return false; keys.clear();
    const ok = safe(() => M.abrir({ atual: cenaId, visitados: visitados(), pode: podeViajar(), aoIr: (cena) => { mapaRpg = false; box.style.visibility = ''; viajar(cena, 200); } }), false);
    if (ok) { mapaRpg = true; box.style.visibility = 'hidden'; } return ok; }
  function quadro(now) {
    raf = requestAnimationFrame(quadro); if (!aberto) return; safe(enquadrar);
    if (mapaRpg) { if (window.IlheusMapaRPG?.aberto?.()) { last = now; return; } mapaRpg = false; box.style.visibility = ''; }
    const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; fps += ((dt > 0 ? 1 / dt : 60) - fps) * .05; MUS()?.quadro?.();
    if (cut) { RT().update(cut.s, dt); if (cut.s.done) { const f = cut.depois; cut = null; safe(() => window.DayTime?.force?.(null)); hudVisivel(true); f?.(); } else { hudVisivel(false); c.save(); RT().draw(c, cut.s); c.restore(); aperta.clear(); return; } }
    if (pausado || morto) { aperta.clear(); return; }
    t += dt; tremor = Math.max(0, tremor - dt * 20); fadeT = Math.max(0, fadeT - dt * 1.6); flashT = Math.max(0, flashT - dt);
    const r = ROTA.find((q) => q.cena === cenaId); if (CFG.relogioC1) andarRelogio(dt, r ? r.hora : 12); safe(() => window.DayTime?.force?.(horaDaCena(r ? r.hora : 12)));
    corDoLugar(r); if (modo) filtroTela(modo.tipo === 'mini'); // filtro CSS na tela inteira pesa muito no iPhone: no minigame ele sai
    if (modo && balao && !dlg) safe(() => balao.esconder());
    if (modo?.tipo === 'mini') { const j = modo.jogo; j.update(dt, { segura: segurando(), aperta, toque: toqueMini }); toqueMini = null; aperta.clear(); fundoMini(); j.draw(c, t); if (j.fim) { const fim = modo.fim, res = j.fim; modo = null; hudVisivel(true); fim?.(res); } atualizarToque(); return; }
    if (modo?.tipo === 'mapa' || modo?.tipo === 'quadro') { atualizarMenuCanvas(); aperta.clear(); if (modo?.tipo === 'mapa') desenharMapa(); else if (modo) desenharQuadro(); atualizarToque(); return; }
    aperta.clear();
    if (enc) safe(() => atualizarEnc(dt));
    if (!dlg && !banner && !encTrava()) { fisica(dt); safe(() => portao(dt)); if (fase) atualizarFase(dt); procurarPerto(); safe(() => rastros(dt)); }
    if (encTrava() && (enc.fase === 'fecha' || enc.fase === 'luta')) cam += (clamp(enc.Xc - W / 2, 0, Math.max(0, largura() - W)) - cam) * Math.min(1, dt * 4);
    else if (!fase?.arena) cam = clamp(P.x - W * .36, 0, Math.max(0, largura() - W)); // igual game.js: camera=clamp(player.x-W*.36,0,WORLD-W)
    else { const A = fase.A, folga = fase.cb && foraT > 0 ? 260 : 40; cam += (clamp(clamp(P.x - W / 2, A[0] - folga, A[1] - W + folga), 0, largura() - W) - cam) * Math.min(1, dt * 5); }
    safe(() => window.Interact?.update?.(dt, { scene: cenaId, camera: cam, time: t, player: P, shots, enemies: [], minions: [] }));
    c.save(); desenharMundo(); c.restore();
    const comShader = window.Graphics?.isShader?.() && safe(() => { const sp = { scene: cenaId, camera: cam, time: t, ...(CFG.shader ? CFG.shader(cenaId, t, shaderC3) : { outdoor: true, ...shaderC3() }) }; sp.fx = { ...(sp.fx || {}), cor: corAtual }; return window.Shader?.apply?.(cv, sp); }, false), c0 = c; filtroTela(comShader);
    if (comShader) { const ic = safe(() => window.Shader?.items?.(), null); if (ic) { c = ic; c.imageSmoothingEnabled = false; } }
    try { if (enc) safe(desenharEncTela); safe(desenharGuia); if (dlg) desenharDlg(); else if (balao) balao.esconder(); if (dlg && (pausado || cut) && balao) balao.esconder(); desenharHud(); if (banner) desenharBanner(dt);
      if (fadeT > 0) { c.fillStyle = `rgba(0,0,0,${Math.min(1, fadeT * 1.4)})`; c.fillRect(0, 0, W, H); } } finally { c = c0; }
    atualizarToque(); if (topo) { topoAtualizar(); poderesC1(); }
  }
  /* ---------- PREENCHER A TELA igual à campanha 1 (ui.js: fitImmersive + followFill) ----------
     No celular deitado a C1 corta o excesso em cima/embaixo e segue os pulos do herói; o motor antes mostrava a tela inteira com
     faixas pretas nos lados (o "zoom longe"). Mesmas regras: tela larga (deitado, altura < 700), proporção até 3.2, preferência
     ENQUADRAR/PREENCHER salva pela C1 (daroca-screen-fit), e nada cortado em cena, diálogo, minigame ou mapa. */
  let fillMed = 0, fillLay = null, fillPan = null;
  function enquadrar() { if (!box) return; const now = performance.now();
    if (!fillLay || now - fillMed > 500) { fillMed = now; const vv = window.visualViewport, w = Math.round(vv?.width || innerWidth), h = Math.round(vv?.height || innerHeight);
      let quer = true; try { quer = localStorage.getItem('daroca-screen-fit') !== 'frame'; } catch (e) {}
      const top = (box.querySelector('.game-topbar')?.getBoundingClientRect().height || 0); fillLay = { w, h, top, ok: quer && w > h && h < 700 && w / h <= 3.2 && h >= 280 }; }
    const L0 = fillLay, liga = L0.ok && !cut && !dlg && !modo && !fase?.arena && !encTrava(); if (box.classList.contains('preencher') !== liga) { box.classList.toggle('preencher', liga); fillPan = null; }
    if (!liga) return; const scale = L0.w / 960, minFoot = L0.top + Math.min(64, 62 * scale) + 24, bottom = Math.min(0, L0.h - 540 * scale);
    const alvo = Math.min(80, Math.max(bottom, minFoot - P.y * scale)); fillPan = fillPan === null ? alvo : fillPan + (alvo - fillPan) * .5;
    const v = fillPan.toFixed(1) + 'px'; if (box.style.getPropertyValue('--c3-fill') !== v) box.style.setProperty('--c3-fill', v); }
  // toque na tela do minigame, em coordenadas do jogo (960x540), valendo com a tela inteira ou com faixa (contain/cover)
  let toqueMini = null;
  function pontoNaTela(e) { const r = cv.getBoundingClientRect(), cover = box.classList.contains('preencher'), k = cover ? Math.max(r.width / 960, r.height / 540) : Math.min(r.width / 960, r.height / 540), ox = (r.width - 960 * k) / 2, oy = (r.height - 540 * k) / 2; return { x: (e.clientX - r.left - ox) / k, y: (e.clientY - r.top - oy) / k }; }
  /* RASTROS (Andrea: "mínimos detalhes com rastro"): pegada no chão a cada passo (some devagar; na chuva fica molhada e
     brilha), marca de queimado quando o jato passa rente ao chão, anel de poeira no pouso pesado e vento nas costas na corrida. */
  const pegadas = []; let passoX = 0, pisou = 1, vyAntes = 0, cenaPegadas = null;
  function rastros(dt) { if (cenaPegadas !== cenaId) { cenaPegadas = cenaId; pegadas.length = 0; }
    const chuva = safe(() => window.Weather?.state?.().rain || 0, 0), fora = !!safe(() => window.OrigensHD?.[cenaId]?.fora || window.IlheusHD?.[cenaId]?.fora, false);
    if (P.ground && Math.abs(P.vx) > 40) { passoX += Math.abs(P.vx) * dt; if (passoX > 22) { passoX = 0; pisou = -pisou; pegadas.push({ x: P.x + pisou * 4, t, d: P.facing, mol: chuva > .2 || P.lento > 0, f: fora }); if (pegadas.length > 60) pegadas.shift(); } }
    if (P.ground && vyAntes > 520) { for (let k = 0; k < 10; k++) { const d = k % 2 ? 1 : -1; particulas.push({ k: 'fumo', x: P.x + d * rnd(4, 12), y: FLOOR - 3, vx: d * rnd(90, 200), vy: rnd(-50, -15), life: rnd(.35, .6), max: .6, size: rnd(4, 6), cresce: rnd(10, 16), color: fora ? pick(['#b8a07a', '#a08a66']) : pick(['#b8b4ac', '#9a968e']) }); } }
    vyAntes = P.ground ? 0 : P.vy;
    if (!P.ground && voandoJato() && FLOOR - P.y < 70 && Math.random() < dt * 14) pegadas.push({ x: P.x - P.facing * 18 + rnd(-6, 6), t, q: 1 });
    for (let i = pegadas.length - 1; i >= 0; i--) if (t - pegadas[i].t > (pegadas[i].mol ? 4 : 8)) pegadas.splice(i, 1); }
  function desenharRastros() { for (const g of pegadas) { const idade = t - g.t, a = clamp(1 - idade / (g.mol ? 4 : 8), 0, 1), x = Math.round(g.x);
      if (g.q) { c.globalAlpha = a * .5; R(x - 6, FLOOR + 3, 12, 2, '#1a1410'); R(x - 3, FLOOR + 2, 6, 1, '#2a2018'); if (idade < .6) { c.globalAlpha = (1 - idade / .6) * .8; R(x - 2, FLOOR + 2, 4, 1, '#ff8a2a'); } continue; }
      c.globalAlpha = a * (g.f ? .6 : .32); const d = g.d || 1, cor = g.mol ? '#141a28' : '#2a1a0a'; R(x - 4, FLOOR + 3, 8, 3, cor); R(x + d * 4, FLOOR + 3, 2, 2, cor); R(x - 4 * d, FLOOR + 4, 2, 2, cor); c.globalAlpha = a * (g.f ? .35 : .15); R(x - 4, FLOOR + 2, 8, 1, '#e8c890');
      if (g.mol) { c.globalAlpha = a * .5; R(x - 2, FLOOR + 3, 2, 1, '#c8dcff'); } } c.globalAlpha = 1; }
  function segurando() { const s = new Set(); for (const k of keys) { if (k === 'jump') s.add('up'); else if (k === 'paper' || k === 'interact') s.add('a'); else if (k === 'dash' || k === 'fart') s.add('down'); else s.add(k); } return s; }
  function atualizarMenuCanvas() {
    if (modo.tipo === 'mapa') { const perm = [...visitados()]; for (const k of ['left', 'right', 'up', 'down']) if (aperta.has(k)) modo.cursor = window.IlheusMapa?.vizinho?.(modo.cursor, k, perm) ?? modo.cursor;
      if (aperta.has('a') && podeViajar() && modo.cursor !== cenaId && visitados().has(modo.cursor)) { const alvo = modo.cursor; modo = null; viajar(alvo, 200); } }
    else if (modo.tipo === 'quadro') { const n = Object.keys(L.PISTAS).length; if (aperta.has('right')) modo.i = (modo.i + 1) % n; if (aperta.has('left')) modo.i = (modo.i + n - 1) % n; if (aperta.has('down')) modo.i = Math.min(n - 1, modo.i + 10); if (aperta.has('up')) modo.i = Math.max(0, modo.i - 10); } }

  /* =====================================================================
     tela, controles e botões
     ===================================================================== */
  function css() { if (document.getElementById('c3jCss')) return; const st = document.createElement('style'); st.id = 'c3jCss'; st.textContent = `
.c3j{position:fixed;inset:0;z-index:2147483000;background:#000;display:flex;align-items:center;justify-content:center;touch-action:none;user-select:none;-webkit-user-select:none}
.c3j[hidden]{display:none}.c3j .tela{position:relative;width:min(100vw,177.78vh);height:min(56.25vw,100vh)}
.c3j canvas{width:100%;height:100%;image-rendering:pixelated;display:block}
.c3j.preencher .tela{width:100vw;height:100vh;height:100dvh}.c3j.preencher .tela>canvas{object-fit:cover;object-position:center var(--c3-fill,100%)}
.c3j .obj{position:absolute;top:2.2%;left:34%;right:7%;font:clamp(8px,1.15vw,12px) Pixel,monospace;color:#f6ead0;background:#1c1408cc;border:2px solid #e8c66a;padding:.6em .9em;line-height:1.45;pointer-events:none}
.c3j .obj b{color:#ffd24a;margin-right:.6em}
.c3j .obj .guia{margin-top:.45em;padding-top:.4em;border-top:2px solid #5a4020;display:flex;flex-wrap:wrap;gap:.25em 1.2em}.c3j .obj .guia[hidden]{display:none}.c3j .obj .guia u{text-decoration:none;color:#a8987a;white-space:nowrap}.c3j .obj .guia u:before{content:'□ ';color:#6a5a40}.c3j .obj .guia u.ok{color:#7ad86a}.c3j .obj .guia u.ok:before{content:'■ ';color:#5ac84a}.c3j .obj .guia u.agora{color:#ffd24a;animation:c3guia 1s steps(2) infinite}.c3j .obj .guia u.agora:before{content:'▶ ';color:#ffd24a}@keyframes c3guia{50%{color:#fff6c0}}.c3j .obj.novo{animation:c3obj 1.2s}@keyframes c3obj{0%{transform:scale(1.08);background:#6a4a20}100%{transform:none}}
.c3j .menu{position:absolute;top:2.2%;right:1.6%;width:clamp(30px,4.4vw,44px);height:clamp(30px,4.4vw,44px);font:16px Pixel,monospace;background:#4a3420;color:#f6ead0;border:2px solid #e8c66a;cursor:pointer}
.c3j .pular{position:absolute;right:1.6%;bottom:4%;font:10px Pixel,monospace;padding:8px 12px;background:#1c1408cc;color:#f6ead0;border:2px solid #e8c66a;cursor:pointer}
.c3j .pausa{position:absolute;inset:0;background:#06080cd8;display:flex;align-items:center;justify-content:center;z-index:5}
.c3j .placa{display:flex;flex-direction:column;align-items:center;gap:8px;max-width:min(600px,92%);max-height:92%;overflow:auto;padding:18px 22px;background:#3a2414;border:4px solid #e8c66a;box-shadow:0 6px 0 #1a0e06,inset 0 0 0 3px #5a3a20}
.c3j .placa h2{font:clamp(13px,2vw,20px) Pixel,monospace;color:#ffd98a;margin:0 0 4px;text-align:center}.c3j .placa p{font:clamp(10px,1.4vw,13px)/1.5 Arial,sans-serif;color:#f6ead0;text-align:center;margin:0}
.c3j .placa button{font:clamp(10px,1.3vw,12px) Pixel,monospace;min-width:min(260px,80vw);padding:11px;background:#4a3420;color:#f6ead0;border:3px solid #e8c66a;box-shadow:0 4px 0 #2a1a10;cursor:pointer}
.c3j .placa button:hover,.c3j .placa button:focus-visible{background:#e8c66a;color:#2a1e14;outline:none}
.c3j .toque{position:absolute;inset:0;pointer-events:none}.c3j .toque button{pointer-events:auto;position:absolute;border-radius:50%;border:3px solid #e8c66acc;background:#2a1a10aa;color:#ffe9b0;font:clamp(7px,1.1vw,10px) Pixel,monospace;touch-action:none;display:flex;align-items:center;justify-content:center;text-align:center;line-height:1.1}
.c3j .toque button.on{background:#e8c66acc;color:#2a1a10}.c3j .toque .seta{width:clamp(48px,8vw,74px);height:clamp(48px,8vw,74px);bottom:5%;font-size:clamp(16px,2.6vw,24px)}
.c3j .toque .esq{left:2.5%}.c3j .toque .dir{left:calc(4% + clamp(48px,8vw,74px))}
.c3j .toque .acao{width:clamp(44px,7vw,64px);height:clamp(44px,7vw,64px)}
.c3j .toque .pulo{right:3%;bottom:5%;width:clamp(56px,9vw,82px);height:clamp(56px,9vw,82px);background:#2c5a2aaa}
.c3j .toque .papel{right:calc(5% + clamp(56px,9vw,82px));bottom:4%}.c3j .toque .peido{right:calc(4% + clamp(56px,9vw,82px));bottom:calc(8% + clamp(44px,7vw,64px));background:#4a6a2aaa}
.c3j .toque .dash{right:2.5%;bottom:calc(9% + clamp(56px,9vw,82px))}.c3j .toque .poder{right:calc(5% + clamp(56px,9vw,82px));bottom:calc(14% + 2*clamp(44px,7vw,64px));background:#8a2a1aaa}
.c3j .toque .troca{right:2.5%;bottom:calc(13% + clamp(56px,9vw,82px) + clamp(44px,7vw,64px));width:clamp(34px,5vw,46px);height:clamp(34px,5vw,46px)}
.c3j .toque .usar{right:3%;top:22%;width:auto;height:auto;border-radius:6px;padding:10px 14px;background:#4a3420ee}
.c3j.dialogo .toque button:not(.usar),.c3j.cena .toque,.c3j.cena .obj,.c3j.minigame .obj{display:none}
@media (pointer:fine){.c3j .toque{display:none}}
/* minigame no celular: cruz de setas + botão A grandes (o joystick analógico não dá cima/baixo), e os botões da C1 somem */
.c3j .minipad{display:none;position:absolute;inset:0;pointer-events:none;z-index:30}.c3j.minigame .minipad{display:block}.c3j.minigame>.c3-c1-shell .touch-controls{opacity:0!important;pointer-events:none!important}
.c3j .minipad button{position:absolute;pointer-events:auto;width:clamp(44px,6.6vw,58px);height:clamp(44px,6.6vw,58px);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border:2px solid #342f24;border-bottom:5px solid #342f24;border-radius:5px;background:#e6d9ae;color:#57432b;box-shadow:inset 0 2px #fff4ce,inset 2px 0 #8a7046,inset -2px 0 #8a7046,0 2px 0 #d2ad6266;font:clamp(14px,2.4vw,20px) Pixel,monospace;line-height:1;touch-action:none;-webkit-user-select:none;user-select:none;transition:transform 65ms}
.c3j .minipad button:before{content:'';position:absolute;inset:3px 3px auto auto;width:2px;height:2px;background:#57432b;opacity:.38}.c3j .minipad button small{font:6px Pixel,monospace;letter-spacing:0}
.c3j .minipad button.on{transform:translateY(3px);border-bottom-width:2px;box-shadow:inset 0 2px #342f2444,inset 2px 0 #8a7046,inset -2px 0 #8a7046;filter:brightness(1.1)}
.c3j .minipad [data-m=up]{left:calc(1.5% + clamp(44px,6.6vw,58px));bottom:calc(6% + 2*clamp(44px,6.6vw,58px))}.c3j .minipad [data-m=down]{left:calc(1.5% + clamp(44px,6.6vw,58px));bottom:6%}
.c3j .minipad [data-m=left]{left:1.5%;bottom:calc(6% + clamp(44px,6.6vw,58px))}.c3j .minipad [data-m=right]{left:calc(1.5% + 2*clamp(44px,6.6vw,58px));bottom:calc(6% + clamp(44px,6.6vw,58px))}
.c3j .minipad .mA{right:3%;bottom:8%;width:clamp(60px,9vw,78px);height:clamp(60px,9vw,78px);background:#e8b45a;box-shadow:inset 0 2px #fff0b8,inset 2px 0 #a87a2a,inset -2px 0 #a87a2a,0 2px 0 #d2ad6266;font-size:clamp(20px,3.4vw,30px)}
@media (pointer:fine){.c3j .minipad{display:none!important}}
/* a pausa usa a placa da roça (a mesma da campanha 1 e da 2): a .placa vira só o miolo */
html body .c3j .pausa .placa{background:none;border:0;box-shadow:none;padding:0;gap:0;max-width:none;width:100%;align-items:center}`; document.head.appendChild(st); safe(() => window.RocaOpcoes?.estiloPausa?.('.c3j')); }
  function montar() {
    css(); box = document.createElement('div'); box.className = 'c3j'; box.hidden = true;
    box.innerHTML = `<div class="tela"><canvas width="960" height="540"></canvas><div class="obj"><b>OBJETIVO</b><i></i><span></span><div class="guia" hidden></div></div><button type="button" class="menu" aria-label="Pausa">☰</button><button type="button" class="pular" hidden>PULAR CENA ▶▶</button>
      <div class="toque"><button type="button" class="seta esq" data-b="left" aria-label="Esquerda">◀</button><button type="button" class="seta dir" data-b="right" aria-label="Direita">▶</button>
      <button type="button" class="pulo" data-b="jump">PULAR</button><button type="button" class="acao papel" data-b="paper">PAPEL</button><button type="button" class="acao peido" data-b="fart">PEIDO</button><button type="button" class="acao dash" data-b="dash">DASH</button>
      <button type="button" class="acao poder" data-b="poder1">PODER</button><button type="button" class="acao troca" data-b="poder2">⇄</button><button type="button" class="usar" data-b="interact" hidden>FALAR</button></div><div class="minipad" aria-hidden="true"><button type="button" data-m="up">▲<small>CIMA</small></button><button type="button" data-m="left">◀<small>ESQ.</small></button><button type="button" data-m="right">▶<small>DIR.</small></button><button type="button" data-m="down">▼<small>BAIXO</small></button><button type="button" class="mA" data-m="paper">A<small>USAR</small></button></div></div>`;
    document.body.appendChild(box); box.addEventListener('click', interceptarTopo, true); box.addEventListener('pointerdown', interceptarTopo, true); cv = box.querySelector('canvas'); c = cv.getContext('2d', { alpha: false }); c.imageSmoothingEnabled = false;
    box.querySelector('.menu').addEventListener('click', () => { if (modo && modo.tipo !== 'mini') { modo = null; return; } pausar(!pausado); });
    box.querySelector('.pular').addEventListener('click', (e) => { e.stopPropagation(); pularCut(); });
    cv.addEventListener('pointerdown', (e) => { if (cut) avancarCut(); else if (dlg) avancarDlg(); else if (modo?.tipo === 'mini') toqueMini = pontoNaTela(e); });
    for (const b of box.querySelectorAll('.minipad button')) { const id = b.dataset.m, MAPA = { up: 'up', down: 'down', left: 'left', right: 'right', paper: 'paper' }; const down = (e) => { e.preventDefault(); e.stopPropagation(); toque = true; window.__ilheusToque = true; b.classList.add('on'); acao(MAPA[id], true); try { b.setPointerCapture(e.pointerId); } catch (x) {} }, up = () => { if (!b.classList.contains('on')) return; b.classList.remove('on'); acao(MAPA[id], false); };
      b.addEventListener('pointerdown', down); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up); b.addEventListener('contextmenu', (e) => e.preventDefault()); }
    for (const b of box.querySelectorAll('.toque button')) { const id = b.dataset.b; const down = (e) => { e.preventDefault(); toque = true; b.classList.add('on'); acao(id, true); try { b.setPointerCapture(e.pointerId); } catch (x) {} }, up = () => { b.classList.remove('on'); acao(id, false); };
      b.addEventListener('pointerdown', down); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up); b.addEventListener('contextmenu', (e) => e.preventDefault()); }
    addEventListener('keydown', teclaDown, true); addEventListener('keyup', teclaUp, true); addEventListener('blur', () => keys.clear());
  }
  const MINI_TECLA = { left: 'left', right: 'right', jump: 'up', paper: 'a', interact: 'a', dash: 'down', fart: 'down', down: 'down', up: 'up' };
  function acao(id, down) {
    if (!aberto) return; if (cut) { if (down) avancarCut(); return; } if (morto || pausado) return;
    if (modo) { const m = MINI_TECLA[id]; if (m) { if (down) { aperta.add(m); keys.add(id); } else keys.delete(id); } return; }
    if (dlg) { if (down && ['interact', 'jump', 'paper'].includes(id)) avancarDlg(); return; } if (banner && down) { if (banner.t > .8) banner.t = Math.max(banner.t, banner.vida - .3); return; }
    if (id === 'left' || id === 'right') { if (down) keys.add(id); else keys.delete(id); return; }
    if (id === 'jump') { if (down) { keys.add('jump'); pular(); } else keys.delete('jump'); return; }
    if (id === 'paper' || id === 'fart') { if (down) keys.add(id); else keys.delete(id); }
    if (!down) return;
    if (id === 'paper') papel(); if (id === 'fart') peido(); if (id === 'dash') dash(); if (id === 'poder1') usarPoder(); if (id === 'poder2') trocarPoder(); if (id === 'interact') usar();
  }
  const TECLAS = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'jump', KeyW: 'jump', ArrowUp: 'jump', KeyJ: 'paper', KeyK: 'fart', KeyL: 'dash', ShiftLeft: 'dash', ShiftRight: 'dash', KeyE: 'interact', Enter: 'interact', KeyU: 'poder1', KeyI: 'poder2', ArrowDown: 'down', KeyS: 'down' };
  const DA_C1 = { up: 'jump', vehicle: 'poder1', bivolt: 'poder2' }, USADAS = new Set(['left', 'right', 'jump', 'paper', 'fart', 'dash', 'interact', 'poder1', 'poder2', 'down']);
  function acoesDaTecla(k) { let a = safe(() => window.ControlSettings?.getActionsForCode?.(k) || [], []); a = a.map((x) => DA_C1[x] || x).filter((x) => USADAS.has(x)); if (!a.length && TECLAS[k] && !window.ControlSettings) a = [TECLAS[k]];
    if (modo) { const CS = window.ControlSettings; if (CS ? CS.matches('up', k) : (k === 'ArrowUp' || k === 'KeyW')) return ['up']; if (CS ? CS.matches('down', k) : (k === 'ArrowDown' || k === 'KeyS')) return ['down']; } return a; }
  function teclaDown(e) { if (!aberto || window.ControlSettingsUI?.isOpen?.() || window.RocaOpcoes?.aberto?.()) return; toque = false; const k = e.code;
    if (k === 'Escape' || (window.ControlSettings ? window.ControlSettings.matches('pause', k) : k === 'KeyP')) { e.preventDefault(); e.stopImmediatePropagation(); if (cut) pularCut(); else if (dlg) { dlg.i = dlg.linhas.length - 1; dlg.typed = 999; avancarDlg(); } else if (modo && modo.tipo !== 'mini') modo = null; else if (!modo) pausar(!pausado); return; }
    if (box.querySelector('.pausa')) return; const a = acoesDaTecla(k); if (!a.length && !cut) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return;
    if (cut) { if (['Space', 'Enter', 'KeyE', 'KeyJ'].includes(k) || a.includes('interact') || a.includes('jump')) avancarCut(); return; }
    for (const x of a) acao(x, true); }
  function teclaUp(e) { if (!aberto || window.ControlSettingsUI?.isOpen?.() || window.RocaOpcoes?.aberto?.()) return; const a = acoesDaTecla(e.code); if (!a.length) return; e.preventDefault(); e.stopImmediatePropagation(); for (const x of a) acao(x, false); }
  function hudVisivel(v) { box.classList.toggle('cena', !v); box.querySelector('.pular').hidden = v; }
  function atualizarToque() { const u = box.querySelector('.usar'); const quer = !modo && (!!(perto && !dlg) || !!dlg); if (u.hidden === quer) u.hidden = !quer; const txt = dlg ? 'CONTINUAR ▶' : perto ? (perto.tipo === 'sair' ? 'IR ▶' : perto.tipo === 'npc' ? 'FALAR' : 'USAR') : ''; if (u.textContent !== txt) u.textContent = txt; box.classList.toggle('dialogo', !!dlg); box.classList.toggle('minigame', !!modo); }

  /* ---------- interface IGUAL à da campanha 1: a mesma barra de cima (corações, papel, gás, DADOS, INVENTÁRIO, som, pausa, tela cheia)
     e uma CÓPIA dos botões de toque dela (joystick, posições, tamanhos e estilo). Sem REEEIS, carro a gás, Batata, treino e atividade;
     no lugar ficam PODER (usa o poder) e TROCAR (troca o poder), igual à campanha 2. ---------- */
  const FORA_C1 = /^(in-main-menu|is-paused|is-cutscene|is-dialog|is-chapter-ended|is-routing|is-training|is-activity|is-epilogue|is-ollyan-flight|campaign-layout-editing|is-room|is-arena|is-boss)$/;
  let cssC1 = false, topo = null, joyX = 0, joyA = 0; const grosso = !!window.matchMedia?.('(pointer: coarse)').matches;
  function copiarCssC1() {
    if (cssC1) return; cssC1 = true; const rel = /touch|joystick|crafted|-btn|c2-poder|c2-controles|campaign-layout|topbar|hud-|boss-hud|boss-phase|player-info|gas-|ammo|paper-icon|inventory|weapon|location|pin-icon|game-actions|icon-button|fullscreen|progress|xp-|stats|hearts|miniPortrait|campaign-chapter|statsBtn|levelValue|pointsValue/;
    const conv = (r) => { if (r.selectorText !== undefined) return r.selectorText.includes('#gameShell') && rel.test(r.selectorText) ? r.cssText.replace(/#gameShell/g, '#c3GameShell') + '\n' : '';
      if (r.cssRules && r.media) { let i = ''; for (const q of r.cssRules) i += conv(q); return i ? `@media ${r.media.mediaText}{${i}}\n` : ''; }
      if (r.cssRules && r.conditionText !== undefined) { let i = ''; for (const q of r.cssRules) i += conv(q); return i ? `@supports ${r.conditionText}{${i}}\n` : ''; } return ''; };
    let txt = ''; for (const sh of document.styleSheets) { let rules; try { rules = sh.cssRules; } catch (e) { continue; } for (const r of rules || []) { try { txt += conv(r); } catch (e) {} } }
    txt += `.c3j>#c3GameShell.c3-c1-shell.game-shell{position:fixed!important;inset:0!important;width:auto!important;height:auto!important;min-height:0!important;max-width:none!important;max-height:none!important;margin:0!important;padding:0!important;border:0!important;background:none!important;box-shadow:none!important;outline:0!important;overflow:visible!important;pointer-events:none!important;z-index:4!important;transform:none!important;filter:none!important}
.c3j>.c3-c1-shell .touch-controls{pointer-events:auto;transition:opacity .25s}#c3GameShell .game-topbar{pointer-events:auto}#c3GameShell #travelBtn{display:none!important}
.c3j.cena>.c3-c1-shell .game-topbar,.c3j.cena>.c3-c1-shell .touch-controls,.c3j.dialogo>.c3-c1-shell .touch-controls :is(.move-joystick,.touch-btn:not([data-action="interact"])){opacity:0!important;pointer-events:none!important}
.c3j.c1-botoes .toque{display:none!important}.c3j.c1-topo .menu{display:none!important}.c3j.c1-topo .obj{top:clamp(54px,13%,80px)!important}.c3j.obj-fechado .obj{display:none!important}.c3j .obj i{float:right;font-style:normal;color:#e8c66a;margin-left:1em}
.c3j .c3-c1-shell .c3-boss{z-index:6;pointer-events:none}.c3j.chefe .obj{display:none!important}.c3j .c3-c1-shell .c3-boss[hidden]{display:none!important}.c3j .c3-c1-shell .c2-poder-btn img{width:46%;height:auto;image-rendering:pixelated}.c3j.c2-editando .c3-c1-shell .touch-controls *{pointer-events:auto}`;
    const st = document.createElement('style'); st.id = 'c3C1BotoesCss'; st.textContent = txt; document.head.appendChild(st);
  }
  const iconesUrl = {};
  function iconeUrl(id) { // o ícone de pixel do poder (o mesmo do banner) vira imagem para o botão
    if (!id || !PODERES[id]) return ''; if (iconesUrl[id]) return iconesUrl[id]; const cv2 = document.createElement('canvas'); cv2.width = cv2.height = 24; const c0 = c; c = cv2.getContext('2d'); c.imageSmoothingEnabled = false;
    try { icone(id, 1, 1, 2); } finally { c = c0; } return (iconesUrl[id] = cv2.toDataURL()); }
  function controlesC1() {
    if (!box) return false; devolverTopo(); box.querySelector('.c3-c1-shell')?.remove(); box.classList.remove('c1-botoes');
    const shell = document.getElementById('gameShell'), orig = shell?.querySelector('.touch-controls'); if (!orig) return false;
    copiarCssC1();
    const w = document.createElement('div'); w.className = [...shell.classList].filter((k) => !FORA_C1.test(k)).join(' ') + ' game-shell c2-c1-shell c3-c1-shell c2-controles campaign-layout-ready campaign-layout-playable'; w.id = 'c3GameShell'; const est = shell.getAttribute('style'); if (est) w.setAttribute('style', est);
    const cl = orig.cloneNode(true);
    // PODER fica onde era o CARRO A GÁS e TROCAR onde era o BIVOLT (mesma posição e tamanho do layout da campanha 1)
    for (const [de, para] of [['vehicle', 'poder1'], ['bivolt', 'poder2']]) { const o = cl.querySelector(`[data-action="${de}"]`), p = cl.querySelector(`[data-action="${para}"]`); if (!o || !p) continue;
      p.setAttribute('style', o.getAttribute('style') || ''); p.classList.add('campaign-layout-target'); if (o.dataset.campaignLayout) p.dataset.campaignLayout = o.dataset.campaignLayout; o.parentNode.insertBefore(p, o); }
    cl.querySelectorAll('[data-action="reeis"],[data-action="vehicle"],[data-action="taunt"],[data-action="train"],[data-action="activity"],[data-action="bivolt"]').forEach((e) => e.remove());
    cl.querySelectorAll('[id]').forEach((e) => { e.dataset.c1Id = e.id; e.removeAttribute('id'); }); cl.querySelectorAll('.pressed,.engaged,.active').forEach((e) => e.classList.remove('pressed', 'engaged', 'active'));
    w.appendChild(cl); box.appendChild(w); box.classList.add('c1-botoes');
    for (const b of cl.querySelectorAll('[data-action]')) { const id = b.dataset.action;
      const down = (e) => { e.preventDefault(); toque = true; b.classList.add('pressed'); acao(id, true); }, up = () => { if (!b.classList.contains('pressed')) return; b.classList.remove('pressed'); acao(id, false); };
      b.addEventListener('pointerdown', down); b.addEventListener('pointerup', up); b.addEventListener('pointerleave', up); b.addEventListener('pointercancel', up); b.addEventListener('contextmenu', (e) => e.preventDefault()); }
    ligarJoy(cl.querySelector('.move-joystick')); poderesC1(true); levarTopo(w);
    safe(() => window.CampanhaBotoes?.aplicar?.(box.querySelector('.tela'))); return true;
  }
  // joystick: o mesmo da campanha 1 (só o eixo de andar)
  function ligarJoy(pad) {
    if (!pad || pad.dataset.c3Ligado) return; pad.dataset.c3Ligado = '1'; const knob = pad.querySelector('.joystick-knob'); let pid = null;
    // as setas digitais continuam para menus e minigames; a velocidade de andar usa o eixo analógico (joyA), igual setJoystick da C1
    const lado = (x) => { const n = x < -.25 ? -1 : x > .25 ? 1 : 0; if (n === joyX) return; if (joyX) acao(joyX < 0 ? 'left' : 'right', false); joyX = n; if (n) acao(n < 0 ? 'left' : 'right', true); };
    let cx = 0, cy = 0, raio = 1; // joystick.js da C1: mede o pad só ao encostar (sem ler o layout a cada movimento) e normaliza o vetor
    const mover = (e) => { if (e.pointerId !== pid) return; let x = (e.clientX - cx) / raio, y = (e.clientY - cy) / raio; const mag = Math.hypot(x, y); if (mag > 1) { x /= mag; y /= mag; }
      const tj = safe(() => window.ControlSettings?.transformJoystick?.(x, y), null); joyA = tj ? clamp(Number(tj.x) || 0, -1, 1) : x; lado(joyA); if (knob) knob.style.transform = `translate(${x * raio}px,${y * raio}px)`; };
    pad.addEventListener('pointerdown', (e) => { toque = true; pid = e.pointerId; const r = pad.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; raio = r.width * .34; pad.classList.add('engaged', 'active'); try { pad.setPointerCapture(pid); } catch (er) {} mover(e); e.preventDefault(); });
    pad.addEventListener('pointermove', mover); const solta = (e) => { if (e.pointerId !== pid) return; pid = null; joyA = 0; lado(0); if (knob) knob.style.transform = ''; pad.classList.remove('engaged', 'active'); }; pad.addEventListener('pointerup', solta); pad.addEventListener('pointercancel', solta);
  }
  let ultPoderC1 = 0;
  function poderesC1(ja) { // os botões PODER/TROCAR e o DASH da cópia mostram o estado de Ilhéus
    const agora = performance.now(); if (!ja && agora - ultPoderC1 < 150) return; ultPoderC1 = agora; const w = box?.querySelector('.c3-c1-shell'); if (!w || !S) return;
    const id = S.poderes[S.poder % Math.max(1, S.poderes.length)], p1 = w.querySelector('[data-action="poder1"]'), p2 = w.querySelector('[data-action="poder2"]');
    if (p1) { const html = id ? `<img class="control-icon" alt="" src="${iconeUrl(id)}"><small>${PODERES[id].nome.split(' ').slice(0, 2).join(' ')}</small><kbd>U</kbd><span class="c2-cd"></span>` : `<svg class="control-icon" viewBox="0 0 24 24" width="24" height="24"><path fill="currentColor" d="M4 4h16v2H4zM4 18h16v2H4zM4 6h2v12H4zM18 6h2v12h-2z"/></svg><small>PODER</small><kbd>U</kbd><span class="c2-cd"></span>`;
      if (p1.dataset.html !== html) { p1.innerHTML = html; p1.dataset.html = html; } p1.classList.toggle('vazio', !id);
      const f = !id ? 0 : P.semPoder > 0 ? 1 : clamp(P.cd.poder / PODERES[id].recarga, 0, 1); p1.querySelector('.c2-cd')?.style.setProperty('--cd', `${Math.round((1 - f) * 100)}%`); }
    if (p2) { const html = `<svg class="control-icon" viewBox="0 0 24 24" width="24" height="24" shape-rendering="crispEdges"><path fill="currentColor" d="M4 6h12V3h2v2h2v2h2v2h-2v2h-2v2h-2v-3H4zm16 12H8v3H6v-2H4v-2H2v-2h2v-2h2v-2h2v3h12z"/></svg><small>TROCAR</small><kbd>I</kbd>`;
      if (p2.dataset.html !== html) { p2.innerHTML = html; p2.dataset.html = html; } p2.classList.toggle('vazio', S.poderes.length < 2); }
    rotularBotoes();
    const dv = w.querySelector('[data-c1-id="dashValue"]'); if (dv) { const txt = P.cd.dash > .05 ? P.cd.dash.toFixed(1).replace('.', ',') + 's' : 'PRONTO'; if (dv.textContent !== txt) dv.textContent = txt; }
    const fa = w.querySelector('[data-action="interact"] small'); if (fa) { const txt = dlg ? 'CONTINUAR' : perto ? (perto.tipo === 'sair' ? 'IR' : perto.tipo === 'npc' ? 'FALAR' : 'USAR') : 'FALAR'; if (fa.textContent !== txt) fa.textContent = txt; }
  }
  function levarTopo(w) {
    const shell = document.getElementById('gameShell'), bar = topo?.el || shell?.querySelector('.game-topbar'); if (!bar || !w) return;
    if (!topo) { topo = { el: bar, pai: bar.parentNode, prox: bar.nextSibling, txt: {} }; for (const id of ['hpValue', 'paperValue', 'gasPercent', 'stageName']) { const e = document.getElementById(id); if (e) topo.txt[id] = e.textContent; } topo.gasW = document.getElementById('gasFill')?.style.width || ''; }
    w.appendChild(bar); box.classList.add('c1-topo'); botaoObjetivos(bar); topoAtualizar();
  }
  // OBJETIVOS (Andrea: "no celular os objetivos tão muito grandes"): um botão igual ao DADOS/INVENTÁRIO da C1 que abre e fecha a placa.
  // No celular começa FECHADA; objetivo novo acende a bolinha do botão em vez de cobrir a tela. No PC começa aberta.
  let objAberto = null;
  function botaoObjetivos(bar) { bar.querySelector('.c3-obj-btn')?.remove(); const dir = bar.querySelector('.hud-min-right'); if (!dir) { box.classList.remove('obj-fechado'); return; }
    if (objAberto === null) objAberto = !(grosso || innerWidth < 900);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'hud-btn c3-obj-btn'; b.innerHTML = 'OBJETIVOS<span class="hud-dot"></span>'; b.setAttribute('aria-label', 'Abrir ou fechar os objetivos');
    const inv = [...dir.querySelectorAll('.hud-btn')].find((e) => /INVENT/.test(e.textContent)); dir.insertBefore(b, inv ? inv.nextSibling : dir.firstChild);
    const pinta = () => { box.classList.toggle('obj-fechado', !objAberto); b.setAttribute('aria-expanded', objAberto ? 'true' : 'false'); if (objAberto) b.classList.remove('alert'); };
    b.addEventListener('pointerdown', (e) => e.stopPropagation()); b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); safe(() => window.HudMinimal?.close?.()); objAberto = !objAberto; pinta(); sfx('plim'); }); pinta(); }
  function devolverTopo() {
    if (!topo) return; try { topo.pai.insertBefore(topo.el, topo.prox && topo.prox.parentNode === topo.pai ? topo.prox : null); } catch (e) { try { topo.pai.appendChild(topo.el); } catch (e2) {} }
    for (const [id, v] of Object.entries(topo.txt)) { const e = document.getElementById(id); if (e) e.textContent = v; } const gf = document.getElementById('gasFill'); if (gf) gf.style.width = topo.gasW; safe(() => window.HudMinimal?.close?.()); topo.el.querySelector('.c3-obj-btn')?.remove(); topo = null; box?.classList.remove('c1-topo', 'obj-fechado');
  }
  const pôr = (id, v) => { const e = document.getElementById(id); if (e && e.textContent !== v) e.textContent = v; };
  function topoAtualizar() {
    if (!topo || !S) return; const h = clamp(Math.ceil(P.hp / (P.max || 100) * 5), 0, 5);
    pôr('hpValue', ('♥ '.repeat(h) + '♡ '.repeat(5 - h)).trim()); pôr('paperValue', String(P.papers));
    const pct = Math.floor(clamp(P.gas / BON().maxGas, 0, 1) * 100); pôr('gasPercent', pct + '%'); const gf = document.getElementById('gasFill'); if (gf && gf.style.width !== pct + '%') gf.style.width = pct + '%';
    pôr('stageName', (R0().nome || CFG.nome || 'ILHÉUS').toUpperCase());
    const pi = box.querySelector('.obj i'); const txt = `${CFG.pistasNome || 'PISTAS'} ${S.pistas.length}/${NPIS()}`; if (pi && pi.textContent !== txt) pi.textContent = txt;
  }
  function interceptarTopo(e) { if (!topo || !topo.el.contains(e.target)) return; const b = e.target.closest('#pauseBtn'); if (b) { e.preventDefault(); e.stopImmediatePropagation(); if (e.type === 'click' && !cut && !morto) { if (modo && modo.tipo !== 'mini') { modo = null; return; } pausar(!pausado); } } }
  addEventListener('resize', () => { if (aberto && box) { clearTimeout(window.__c3RecC1); window.__c3RecC1 = setTimeout(() => safe(controlesC1), 250); } });

  /* ---------- a PARCEIRA (campanhas secretas): anda atrás do herói, joga chinelo sozinha e, no botão do peido, dá o golpe dela ---------- */
  const parc = { x: 0, vx: 0, facing: 1, golpe: 0, cd: 0, auto: 2, anim: 0, joga: 0, dir: 1, bateu: new Set(), fala: '', falaT: 0 };
  // modo 'reeis': cópia exata do OHHHH REEEEIS do capítulo 1 (game.js summon/updateReeis/drawReeis), com a arte da parceira
  const rs = { fase: 'idle', faseT: 0, x: 0, y: FLOOR, facing: 1, tiro: 0, timer: 0, cd: 0 };
  function chamarReeis(pc) { if (rs.cd > 0 || rs.fase !== 'idle') { aviso(`${pc.nome || 'ELA'} RECUPERA O FÔLEGO EM ${Math.ceil(rs.cd)}s`); return; }
    rs.fase = 'running'; rs.faseT = .9; rs.x = P.facing > 0 ? cam - 110 : cam + W + 110; rs.y = FLOOR; rs.facing = P.facing; rs.cd = 29; rs.timer = 0; rs.tiro = 0; P.inv = Math.max(P.inv, 2.3); flutuar(P.x, P.y - 125, pc.grito || 'OHHHH REEEEIS!', '#ffe1a0'); aviso(pc.aviso || 'OHHHH REEEEIS! LÁ VEM A PARCEIRA!'); beep(130, .35, 'sawtooth', .04); }
  function atualizarReeis(dt, pc) { rs.cd = Math.max(0, rs.cd - dt); if (rs.fase === 'idle') return; const alvo = P.x - P.facing * 75; rs.facing = P.facing;
    if (rs.fase === 'running') { rs.x += (alvo - rs.x) * Math.min(1, dt * 6); rs.faseT -= dt; if (rs.faseT <= 0) { rs.fase = 'charging'; rs.faseT = .9; rs.x = alvo; tremor = Math.max(tremor, 5); beep(230, .2, 'sawtooth'); } }
    else if (rs.fase === 'charging') { P.inv = Math.max(P.inv, .2); rs.faseT -= dt; rs.x += (alvo - rs.x) * Math.min(1, dt * 8); if (Math.random() < .7) fxC1(rs.x + rnd(-30, 30), rs.y - 45, pc.cor || '#f4d474', 2, 45); if (rs.faseT <= 0) { rs.fase = 'burst'; rs.faseT = .35; safe(() => window.CampaignVfx?.emit?.('surge', { x: rs.x, y: rs.y - 24, dir: rs.facing })); tremor = Math.max(tremor, 14); fxC1(rs.x, rs.y - 48, '#ffe09c', 60, 270); beep(90, .28, 'sawtooth', .04); } }
    else if (rs.fase === 'burst') { P.inv = Math.max(P.inv, .15); rs.faseT -= dt; if (rs.faseT <= 0) { rs.fase = 'active'; rs.timer = 8; rs.tiro = .1; } }
    else if (rs.fase === 'active') { rs.timer = Math.max(0, rs.timer - dt); rs.x += (alvo - rs.x) * Math.min(1, dt * 9); rs.y = P.y; rs.tiro -= dt;
      if (rs.tiro <= 0) { rs.tiro = .42; const f = fase, chefe = f?.K && !f.vencido && Math.abs(f.B.x - P.x) < 740 ? f.B : null, e = chefe ? null : alvosVivos().filter((q) => Math.abs(q.x - P.x) < 700).sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0];
        const n = chefe || e; if (n) { const x = rs.x + rs.facing * 42, y = rs.y - 58, ty = chefe ? chefe.y - (f.K.alto || 90) * .5 : (n.y || FLOOR) - (n.st?.alto || 60) * .5, a = Math.atan2(ty - y, n.x - x); shots.push({ tipo: 'resenha', x, y, vx: Math.cos(a) * 760, vy: Math.sin(a) * 760, vida: 1.1, dano: 14, reto: 1 }); beep(170, .035, 'square', .012); } }
      if (rs.timer <= 0) { rs.fase = 'idle'; fxC1(rs.x, rs.y - 40, '#f5d58a', 12, 70); aviso((pc.nome || 'ELA') + ' VOLTOU. O FÔLEGO JÁ ESTÁ RECARREGANDO.'); } } }
  function desenharReeis(pc) { if (rs.fase === 'idle') return; const transf = rs.fase === 'active' || rs.fase === 'burst';
    if (transf || rs.fase === 'charging') { const k = rs.fase === 'charging' ? .5 + Math.sin(t * 20) * .2 : .8; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + t * 3, r = 34 + Math.sin(t * 9 + i) * 6; c.globalAlpha = .55 * k; R(rs.x + Math.cos(a) * r * .7 - 2, rs.y - 44 + Math.sin(a) * r - 2, 4, 4, i % 2 ? '#ffe39a' : pc.cor || '#ff7ab8'); } c.globalAlpha = 1; }
    safe(() => window.Art.drawCharacter(c, pc.arte, rs.x, rs.y, { frame: t, facing: rs.facing, moving: rs.fase === 'running' || (rs.fase === 'active' && Math.abs(P.vx) > 8), speed: rs.fase === 'running' ? 430 : Math.abs(P.vx), grounded: rs.fase === 'active' ? P.ground : true, vy: P.vy, attack: rs.fase === 'active' && !!(fase?.K), attackProgress: (t / .42) % 1, emotion: transf ? 'angry' : 'happy' }));
    if (rs.fase === 'charging') { const s2 = pc.carga || 'O PODER DA RAINHA!', w = s2.length * 8 + 16; R(rs.x - w / 2, rs.y - 132, w, 22, '#1c1408'); R(rs.x - w / 2 + 2, rs.y - 130, w - 4, 18, '#4a3420'); px(c, s2, rs.x, rs.y - 126, '#ffe39a', { s: 2 }); }
    if (rs.fase === 'burst') { const q = 1 - rs.faseT / .35, r = q * 230 + 35; c.globalAlpha = Math.max(0, rs.faseT / .35); for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; R(rs.x + Math.cos(a) * r - 3, rs.y - 45 + Math.sin(a) * r - 3, 6, 6, '#ffe2a0'); } c.globalAlpha = 1; } }
  function atualizarParceiro(dt) { const pc = PARC(); if (!pc) return; if (pc.modo === 'reeis') return atualizarReeis(dt, pc);
    parc.cd = Math.max(0, parc.cd - dt); parc.joga = Math.max(0, parc.joga - dt); parc.falaT = Math.max(0, parc.falaT - dt);
    if (parc.golpe > 0) { parc.golpe -= dt; parc.x += parc.dir * 640 * dt; parc.facing = parc.dir; parc.vx = parc.dir * 640;
      for (const e of alvosVivos()) if (!parc.bateu.has(e) && Math.abs(e.x - parc.x) < 42 && Math.abs((e.y || FLOOR) - FLOOR) < 140) { parc.bateu.add(e); danoInimigo(e, pc.dano || 55); e.vx = parc.dir * 380; e.stun = Math.max(e.stun || 0, .5); }
      const f = fase; if (f?.K && !parc.bateu.has(f.B) && chefeAlcance(parc.x, 40)) { parc.bateu.add(f.B); danoChefe(pc.danoChefe || 46); } }
    else { const alvoX = P.x - P.facing * 66, d = alvoX - parc.x; if (Math.abs(d) > 520) parc.x = alvoX; parc.vx += (clamp(d * 4.2, -330, 330) - parc.vx) * Math.min(1, dt * 7); parc.x += parc.vx * dt; parc.facing = Math.abs(parc.vx) > 24 ? Math.sign(parc.vx) : (P.x > parc.x ? 1 : -1);
      parc.auto -= dt; if (parc.auto <= 0 && !cut && !dlg) { parc.auto = pc.intervalo || 2.4; const e = alvosVivos().filter((q) => Math.abs(q.x - parc.x) < 320).sort((a, b) => Math.abs(a.x - parc.x) - Math.abs(b.x - parc.x))[0];
        const alvo = e ? e.x : (fase?.K && (fase.arena || fase.B.fugindo) && !fase.vencido && Math.abs(fase.B.x - parc.x) < 360 ? fase.B.x : null);
        if (alvo != null) { const dir = Math.sign(alvo - parc.x) || 1; parc.facing = dir; parc.joga = .32; shots.push({ tipo: 'chinelo_p', x: parc.x + dir * 14, y: FLOOR - 46, vx: dir * 560, vy: -80, vida: .9, dano: pc.danoAuto || 14, rot: 0 }); } } }
    parc.x = clamp(parc.x, 30, largura() - 30); if (fase?.arena) parc.x = clamp(parc.x, fase.A[0] + 16, fase.A[1] - 16); parc.anim += dt * Math.abs(parc.vx) / 34; }
  function parceiroGolpe() { const pc = PARC(); if (cut || dlg) return; if (!pc) { if (P.cd.peido <= 0) { P.cd.peido = 1.5; aviso(CFG.semPeido || 'SEM PEIDO NESTA CAMPANHA'); } return; } if (pc.modo === 'reeis') return chamarReeis(pc);
    if (parc.cd > 0) return; if (P.gas < 35) { aviso((pc.nome || 'ELA') + ' PRECISA RECUPERAR O FÔLEGO'); return; } P.gas -= 35; parc.cd = 1.1; parc.golpe = .52; parc.dir = P.facing; parc.x = P.x - P.facing * 16; parc.bateu = new Set(); parc.fala = pick(pc.gritos || ['SAI DA FRENTE!']); parc.falaT = 1.4; sfx('whoosh'); tremor = Math.max(tremor, 3); }
  function desenharParceiro() { const pc = PARC(); if (!pc) return; if (pc.modo === 'reeis') return desenharReeis(pc);
    if (parc.golpe > 0) for (let k = 1; k <= 3; k++) { c.globalAlpha = .18 * (4 - k); safe(() => window.Art.drawCharacter(c, pc.arte, parc.x - parc.dir * k * 22, FLOOR, { frame: t, facing: parc.dir, moving: true, grounded: true, dash: true })); } c.globalAlpha = 1;
    safe(() => window.Art.drawCharacter(c, pc.arte, parc.x, FLOOR, { frame: Math.abs(parc.vx) > 24 ? parc.anim / 9 : t, facing: parc.facing, moving: Math.abs(parc.vx) > 24, grounded: true, attack: parc.golpe > 0 || parc.joga > 0, attackProgress: parc.golpe > 0 ? .7 : 1 - parc.joga / .32, dash: parc.golpe > 0 }));
    if (parc.falaT > 0) balaoGrito(parc.x, FLOOR - 118, parc.fala); }

  /* ---------- botões com o nome certo (CHAVE no lugar de PAPEL, a parceira no lugar do PEIDO, DASH some se a campanha não tem) ---------- */
  function rotularBotoes() { if (!box || !S) return; const pc = PARC(), comPeido = temPeido(), comDash = temDash(), lab = { paper: ATQ() === 'chave' ? 'CHAVE' : 'PAPEL', fart: comPeido ? 'PEIDO' : pc ? (pc.botao || 'PARCEIRA') : 'PEIDO', ...(CFG.botaoDash ? { dash: CFG.botaoDash } : {}) };
    for (const b of box.querySelectorAll('.toque [data-b]')) { const k = b.dataset.b; if (lab[k] && b.textContent !== lab[k]) b.textContent = lab[k]; if (k === 'dash') b.hidden = !comDash; if (k === 'fart') b.hidden = !comPeido && !pc; }
    const w = box.querySelector('.c3-c1-shell'); if (!w) return;
    for (const [act, txt] of [['paper', lab.paper], ['fart', lab.fart]]) { const sm = w.querySelector(`[data-action="${act}"] small`); if (sm && sm.textContent !== txt) sm.textContent = txt; }
    const d = w.querySelector('[data-action="dash"]'); if (d) d.style.visibility = comDash ? '' : 'hidden'; const f2 = w.querySelector('[data-action="fart"]'); if (f2) f2.style.visibility = comPeido || pc ? '' : 'hidden'; }

  /* ---------- mapa simples (campanhas sem o mapa de Ilhéus): lista dos lugares já visitados ---------- */
  function mapaSimples() { const vist = ROTA.map((r, i) => [r, i]).filter(([r], k, arr) => S.flags['visitou' + r.cena] && arr.findIndex(([q]) => q.cena === r.cena) === k), pode = podeViajar();
    painelHtml(`<h2>MAPA</h2><p>${pode ? 'Escolha para onde ir.' : 'Termine a campanha para viajar livre entre os lugares.'}</p>${vist.map(([r, i]) => `<button type="button" data-a="v${i}" ${pode && r.cena !== cenaId ? '' : 'disabled'}>${r.cena === cenaId ? '● ' : ''}${r.nome}</button>`).join('')}<button type="button" data-a="ok">◀ VOLTAR</button>`, (a) => { if (a[0] === 'v') { pausado = false; viajar(ROTA[+a.slice(1)].cena, 200); } else pausar(true); }); }

  /* ---------- painel de abertura próprio (campanhas secretas) ---------- */
  function painelProprio() {
    css(); const PN = CFG.painel; let el = document.getElementById(PN.id); if (!el) { el = document.createElement('div'); el.id = PN.id; el.className = 'c3j'; el.style.background = '#06080cdd'; document.body.appendChild(el); }
    const ok = liberada(), sv = safe(() => JSON.parse(localStorage.getItem(KEY) || 'null'), null), zerou = !!sv?.flags?.zerou; el.hidden = false; let confirma = false;
    const html = () => `<div class="pausa" style="background:none"><div class="placa"><h2>${PN.titulo}</h2><p><b>${PN.sub}</b></p><p>${!ok ? PN.trava : zerou ? PN.zerado : PN.texto}</p>${confirma ? '<p><b>Começar de novo apaga o progresso desta campanha.</b></p><button type="button" data-a="apaga">SIM, COMEÇAR DO ZERO</button><button type="button" data-a="volta">◀ NÃO</button>' : ok ? `${sv ? '<button type="button" data-a="cont">▶ CONTINUAR</button>' : ''}<button type="button" data-a="novo">${sv ? 'COMEÇAR DO ZERO' : '▶ COMEÇAR'}</button>` : ''}<button type="button" data-a="fechar">FECHAR</button></div></div>`;
    el.innerHTML = html();
    el.onclick = (e) => { const a = e.target.closest('button')?.dataset.a; if (!a) return; if (a === 'fechar') el.hidden = true; if (a === 'cont') { el.hidden = true; abrir({}); } if (a === 'novo') { if (temSave()) { confirma = true; el.innerHTML = html(); } else { el.hidden = true; abrir({ novo: true }); } } if (a === 'apaga') { el.hidden = true; abrir({ novo: true }); } if (a === 'volta') { confirma = false; el.innerHTML = html(); } };
    setTimeout(() => el.querySelector('button')?.focus(), 30); }

  /* ---------- abrir e fechar ---------- */
  function abrir(o = {}) {
    if (!box) montar(); if (o.novo) safe(() => localStorage.removeItem(KEY)); const antigo = !o.novo && carregar(); S = antigo || novoSave(); fase = null; morto = false; pausado = false; cut = null; dlg = null; banner = null; modo = null; keys.clear(); curasPegas.clear(); box.querySelector('.pausa')?.remove();
    aberto = true; box.hidden = false; P.max = S.max || 100; P.hp = S.hp || P.max; P.gas = 100; P.papers = 30; P.dash = 0; lerC1(); comboStep = 0; comboWindow = 0; combo.passo = 0; combo.janela = 0; safe(() => window.CampaignVfx?.reset?.()); carregarProgressao(); P.hp = Math.min(P.max, S.hp || P.max); window.__somCutscene = som;
    window.dispatchEvent(new CustomEvent('controls-capture', { detail: { active: true } }));
    const AB = CFG.abertura || { cena: 63, x: 1640, cut: 'c3_x_abertura', xDepois: 420 };
    if (!antigo || (S.etapa === 0 && !S.flags.abertura)) { S.flags.abertura = 1; irPara(AB.cena, AB.x); objetivoNovo(R0().obj); tocar(AB.cut, () => { P.x = AB.xDepois ?? P.x; objetivoNovo(R0().obj); salvar(); if (!ILH) entrarEtapa(); }); }
    else { const cp = S.flags.cp; irPara(cp && cp.etapa === S.etapa ? ROTA[cp.etapa].cena : S.cena, cp && cp.etapa === S.etapa ? cp.x : S.x); objetivoNovo(R0().obj || 'Passeie por Ilhéus.'); hudVisivel(true); if (ILH && R0().especial === 'onibus' && noPalco()) entrarEtapa(); }
    parc.x = P.x - 70; rotularBotoes();
    safe(controlesC1); dispatchEvent(new Event('c2-controles')); requestAnimationFrame(() => requestAnimationFrame(() => { if (aberto) safe(controlesC1); })); // de novo, com o layout da campanha 1 já calculado
    cancelAnimationFrame(raf); last = 0; raf = requestAnimationFrame(quadro);
  }
  function fechar() {
    aberto = false; safe(() => balao && balao.esconder()); safe(devolverTopo); joyX = 0; joyA = 0; cancelAnimationFrame(raf); if (box) { box.hidden = true; box.querySelector('.pausa')?.remove(); } keys.clear(); musica(null); window.__somCutscene = false; modo = null;
    safe(() => window.DayTime?.force?.(null)); window.dispatchEvent(new CustomEvent('controls-capture', { detail: { active: false } }));
  }

  /* ---------- botão na tela inicial ---------- */
  function painel() {
    if (CFG.painel) { painelProprio(); return; }
    css(); let el = document.getElementById('c3Painel'); if (!el) { el = document.createElement('div'); el.id = 'c3Painel'; el.className = 'c3j'; el.style.background = '#06080cdd'; document.body.appendChild(el); }
    const ok = liberada(), sv = safe(() => JSON.parse(localStorage.getItem(KEY) || 'null'), null), zerou = !!sv?.flags?.zerou; el.hidden = false; let confirma = false;
    const html = () => `<div class="pausa" style="background:none"><div class="placa"><h2>CAPÍTULO 3 · ILHÉUS</h2><p><b>O MOTOR DO MEU PAI</b></p>${ok ? `<p>${zerou ? '✔ Capítulo completo. O pai tá vivo, o mundo não tá: o Da Roça voltou pra 1989. Ilhéus continua aberta pra explorar.' : 'O Da Roça volta pra roça e acha a casa revirada. O pai sumiu. Uma nota fiscal, uma passagem pra Ilhéus e um bilhete: "NÃO CONFIA NO SORRISO".'}</p>${sv?.v === 1 ? '<p><i>A história do capítulo 3 foi refeita do zero. Seu save antigo começa a nova história.</i></p>' : ''}${confirma ? '<p><b>Começar de novo apaga o progresso deste capítulo.</b> As outras campanhas não mudam.</p><button type="button" data-a="apaga">SIM, COMEÇAR DO ZERO</button><button type="button" data-a="volta">◀ NÃO</button>' : `${temSave() ? '<button type="button" data-a="cont">▶ CONTINUAR</button>' : ''}<button type="button" data-a="novo">${temSave() ? 'COMEÇAR DE NOVO' : '▶ COMEÇAR'}</button>`}` : '<p>🔒 Termine a Campanha 1 para liberar.</p>'}<button type="button" data-a="fechar">◀ VOLTAR</button></div></div>`;
    el.innerHTML = html();
    el.onclick = (e) => { const a = e.target.closest('button')?.dataset.a; if (!a) return; if (a === 'fechar') el.hidden = true; if (a === 'cont') { el.hidden = true; abrir({}); } if (a === 'novo') { if (temSave()) { confirma = true; el.innerHTML = html(); } else { el.hidden = true; abrir({ novo: true }); } } if (a === 'apaga') { el.hidden = true; abrir({ novo: true }); } if (a === 'volta') { confirma = false; el.innerHTML = html(); } };
    setTimeout(() => el.querySelector('button')?.focus(), 30);
  }
  function botaoMenu() {
    if (CFG.painel) { CFG.painel.botao?.(painel); return; }
    const lista = document.querySelector('#startScreen .ranch-mode-entries'); if (!lista || document.querySelector('[data-open-ilheus]')) return;
    const b = document.createElement('button'); b.type = 'button'; b.dataset.openIlheus = ''; b.innerHTML = `<b>🌴 CAPÍTULO 3 · ILHÉUS</b><small>O motor do meu pai</small>`;
    b.addEventListener('click', (e) => { e.preventDefault(); painel(); }); lista.appendChild(b);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', botaoMenu); else botaoMenu();
  if (ILH && /[?&]ilheus\b/.test(location.search)) addEventListener('load', () => setTimeout(() => abrir({ novo: /[?&]ilheus=novo\b/.test(location.search) }), 400));
  if (CFG.param) { const m = location.search.match(new RegExp('[?&]' + CFG.param + '(=novo)?\\b')); if (m) addEventListener('load', () => setTimeout(() => abrir({ novo: !!m[1] }), 400)); }

  const IN = { tocar, salvar, irPara, aviso, conversa, ganharPoder, ganharPista, proximaEtapa, objetivoNovo, painelHtml, fechar, abrirMini, musica, viajar, telaFim, ganharXP, rotularBotoes,
    get S() { return S; }, get fase() { return fase; }, vivos: () => (fase ? fase.inimigos.filter((e) => !e.morto && (!fase.K || e.x < fase.A[0])).length : 0), P, ROTA, KEY, get cenaId() { return cenaId; }, irEtapa: (i, x = 200) => { S.etapa = i; salvar(); const r = R0(); cartaz = { titulo: r.nome.toUpperCase(), sub: r.obj, t: 0 }; viajar(r.cena, x, () => { objetivoNovo(r.obj); entrarEtapa(); rotularBotoes(); }); } };
  const API = Object.freeze({ id: ID, liberada, abrir, fechar, painel, aberto: () => aberto, zerou: () => !!safe(() => JSON.parse(localStorage.getItem(KEY) || 'null')?.flags?.zerou, false),
    nivelFirma, heroiX: () => P.x, pegou: (id) => !!S?.flags?.['pegou_' + id],
    estado: () => ({ etapa: S?.etapa, nome: S && R0().nome, cena: cenaId, x: Math.round(P.x), hp: Math.round(P.hp), poderes: S?.poderes?.slice() || [], pistas: S?.pistas?.length || 0, vencidos: S?.vencidos?.slice() || [], cutscene: cut?.id || null, dialogo: !!dlg, modo: modo?.tipo || null, banner: banner && +banner.t.toFixed(2), perto: perto?.rotulo || null, arena: !!fase?.arena, chefe: fase?.K ? { slug: fase.slug, hp: fase.B.hp, barra: fase.B.barra, st: fase.B.st, escudo: fase.B.escudo } : null, inimigos: fase ? fase.inimigos.length : 0, fps: Math.round(fps) }),
    // testes
    _ir: (id, x) => irPara(id, x), _passos: () => passosAgora(), _cumprir: () => { for (const n of npcsAqui()) { S.flags['falou_' + n.id] = 1; if (n.poder && !S.poderes.includes(n.poder)) S.poderes.push(n.poder); } if (fase) fase.inimigos.length = 0; }, _enc: () => enc && { fase: enc.fase, t: enc.t, Xc: enc.Xc, atores: enc.atores.map((a) => a.quem) }, _fase: () => fase && { A: fase.A, Bx: fase.B?.x, caido: fase.caido, vencido: fase.vencido, arena: fase.arena }, _dlg: () => dlg && { i: dlg.i, n: dlg.linhas.length, quem: dlg.linhas[dlg.i]?.[0] }, _etapa: (i) => { S.etapa = i; irPara(ROTA[i].cena, 200); objetivoNovo(ROTA[i].obj); }, _pos: (x) => { P.x = x; }, _hp: (n) => { P.hp = n; }, _bater: (n) => danoChefe(n), _luta: () => fase?.cb || null, _pular: pularCut, _usar: usar, _poder: ganharPoder, _acao: acao, _mini: (id) => abrirMini(id, () => {}), _modo: (m) => { modo = m; }, _golpe: (g) => { if (fase?.arena) { fase.B.st = 'anda'; fase.B.tt = 0; const K = fase.K; K.__g = K.golpes; K.golpes = [[g]]; iniciarGolpe(fase); K.golpes = K.__g; } }, _limpar: () => { dlg = null; modo = null; if (cut) pularCut(); }, _arena: () => fase?.A, _save: () => S, _tocar: (id) => tocar(id) });
  window[GLOBAL] = API; (window.DaRocaMotores = window.DaRocaMotores || []).push(API); return API;
  };
  window.IlheusMotor = criarMotor;
  // Ilhéus com os cenários HD (ilheus/hd-*.js): grama e poeira da C1, clima da C1, relógio da C1 e a frente própria de cada cena
  criarMotor({ vidaC1: true, climaC1: true, relogioC1: true, frente: (c, id, cam, t) => window.IlheusHDVida?.frente?.(c, id, cam, t) });
})();
