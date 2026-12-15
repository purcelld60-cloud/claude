/* Da Roça Origens · AS LUTAS COM A ARTE NOVA (pedido da Andrea: "agora as lutas com base nas artes feitas").
   Liga o pacote de arte das lutas (origens/arte-*.js, window.OrigensArte) no motor da campanha 1 (origens/luta-c1.js).
   - Regra de sempre: "copie a Batalha de Reis, troque o inimigo, altere os ataques e a arena". O kit de cada chefe continua
     o da C1 (reeisBoss ou giant): vida em 3 barras, armadura, abertura verde "VULNERÁVEL! ATAQUE!", investida, troca de fase
     que limpa a tela, dificuldade, controles e golpes do Edilson iguais aos do Da Roça.
   - O que vem da arte: a arena inteira (céu, camadas com parallax, vida, frente, luzes, palco), o corpo do chefe e os golpes.
     Cada golpe da arte roda duas vezes por quadro com o MESMO estado: uma no update do motor (o que machuca: E.acerta chama o
     hurt() da C1 com a caixa exata do desenho; E.spawn vira tiro do motor) e outra no desenho (só o que aparece).
   - O alvo trava no começo do aviso (e.targetX do motor) e vale para o golpe inteiro, inclusive o eco dos combos.
   - Os combos da fase 3 juntam dois golpes da arte com respostas compatíveis (ex.: sair das bobinas e pular o vapor).
   Mapa de coordenadas: a arte desenha num quadro baixo de 480x270 (chão y = 220) ampliado 2x; o motor usa 960x540 (chão 440).
   x do mundo = OX + 2 * x baixo, com OX = centro da arena - 480. Por isso o chão das duas bate certinho. */
(() => {
  'use strict';
  const K = window.OrigensArte, OC = window.OrigensC1, RC = K?.receita;
  if (!K || !RC || !OC?.registrarChefe || window.OrigensArteC1) return;
  const { LW, LH, CH, clamp, hsh, Q, R, A_, f2c } = K;
  const W = 960, H = 540, FLOOR = 440;
  const HITBOX = /[?&]hitbox\b/.test(location.search);
  const mk = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d'); x.imageSmoothingEnabled = false; return [cv, x]; };
  let cvB, bx, cvF, fx, cvG, gx, cvU, ux, cvN, nx; // fundo, frente, luz, palco e um rascunho (o update do motor não desenha)
  function telas() { if (cvB) return; [cvB, bx] = mk(LW, LH); [cvF, fx] = mk(LW, LH); [cvG, gx] = mk(LW, LH); [cvU, ux] = mk(LW, LH); [cvN, nx] = mk(8, 8); }

  // ======================================================================
  // DANO (números da C1: base 12 a 17, colunas até 20; o motor multiplica pelo perfil do chefe e pela dificuldade)
  // ======================================================================
  const DANO = [0, 12, 14, 17];
  const dano = (forca, tipo) => (DANO[clamp(forca | 0 || 1, 1, 3)] || 14) + (tipo === 'coluna' ? 3 : 0);

  // ======================================================================
  // AJUSTES de golpe para o motor da C1 (o herói da C1 tem 76 px de altura e o pulo sobe 78 px)
  // ======================================================================
  const RASANTE = { tG: .62 };          // feixe no chão: ativo ~0,46 s, dá para pular por cima
  const AJUSTE = {
    bombeiro: { mangueira: RASANTE, incendio: { alt: 30 } },
    torre: { laser: { ...RASANTE, y: () => CH - 16, aviso: 'RAIO DE ALTA TENSÃO! PULE' } },
    doutor: { laser: RASANTE },
    braco: { laser: RASANTE },
    p0: { laser: { ...RASANTE, y: () => CH - 16, aviso: 'LASER DOS OLHOS! PULE' } },
    exo: { laser: RASANTE }
  };

  // ======================================================================
  // GOLPES PRÓPRIOS que a arte fazia olhando só para um lado (capangas do Major): aqui saem na direção do alvo travado
  // ======================================================================
  function capangas(T_POL) { return { id: 'capangas', tipo: 'invoca', nome: 'Os capangas do Major', aviso: 'CAPANGAS! PULE POR CIMA', pose: 'tiro', tA: .8, tG: 1.8, tR: .6, run(E) {
    const b = E.boss, d = E.hx < b.x ? -1 : 1;
    if (E.fase === 'aviso') { E.atras(() => { const x = b.x + d * 30; for (let k = 0; k < 3; k++) if (Q(E.t, 6) % 2) R(x - 10 + k * 8, CH - 30, 4, 4, '#ffd24a'); }); E.frente(() => K.carga(b.px, b.py, E.k, '#ffd24a', E.t)); }
    if (E.fase === 'golpe') { const n = 1 + E.fz; for (let i = 0; i < n; i++) if (E.tt > i * .35 && E.uma('cap' + i)) E.spawn({ x: b.x + d * (34 + i * 6), y: CH, vx: d * 120, r: 7, meia: 7, alto: 29, forca: 2, tema: T_POL, chao: false, vida: 4.5,
      desenho: (e, t) => { try { const m = K.c; m.save(); m.scale(.5, .5); window.Art?.drawCharacter?.(m, 'o_capanga89', 0, 0, { frame: t * 1.5, moving: true, facing: Math.sign(e.vx) || 1, scale: .95 }); m.restore(); } catch (x) {} } }); } } }; }

  // ======================================================================
  // LISTAS POR FASE (regra da C1: fase 1 com 3 golpes + investida; fase 2 com a habilidade nova na frente;
  // fase 3 com a segunda habilidade na frente, mais golpes e pelo menos 2 combos de coincidência). 'dash' = investida do kit.
  // Combo: lista de [golpe, atraso em s]. Todos usam o mesmo alvo travado.
  // ======================================================================
  const CHEFES = {
    dourado1: {
      fases: { 1: ['rebites', 'tesla', 'dash', 'projetos'],
        2: ['vapor', 'rebites', 'tesla', 'dash', 'projetos', 'salto'],
        3: ['feiraInteira', 'salto', 'ecoRebites', 'vapor', 'dash', 'projetos', 'tesla', 'bobinasVapor'] },
      combos: { feiraInteira: { partes: [['projetos', 0], ['vapor', .55]], nome: 'A FEIRA INTEIRA! OLHE A SOMBRA E PULE O VAPOR' },
        ecoRebites: { partes: [['rebites', 0], ['rebites', .8]], nome: 'REBITES EM DOBRO! DESVIE DUAS VEZES' },
        bobinasVapor: { partes: [['tesla', 0], ['vapor', .35]], nome: 'BOBINAS E VAPOR! SAIA DA LUZ E PULE' } } },
    bombeiro: {
      fases: { 1: ['bolhas', 'escada', 'dash', 'machados'],
        2: ['mangueira', 'bolhas', 'escada', 'dash', 'machados', 'salto'],
        3: ['incendio', 'escadaFogo', 'mangueira', 'ecoBolhas', 'dash', 'machados', 'salto', 'telhado'] },
      combos: { escadaFogo: { partes: [['escada', 0], ['incendio', .45]], nome: 'ESCADA E INCÊNDIO! SAIA DO ALVO E PULE AS ONDAS' },
        ecoBolhas: { partes: [['bolhas', 0], ['bolhas', .8]], nome: 'BOLHAS EM DOBRO! DESVIE DUAS VEZES' },
        telhado: { partes: [['machados', 0], ['mangueira', .7]], nome: 'O TELHADO CAIU! OLHE A SOMBRA E PULE O JATO' } } },
    sucatao: {
      fases: { 1: ['punho', 'chuva', 'dash', 'salto'],
        2: ['terremoto', 'punho', 'chuva', 'dash', 'salto', 'punho'],
        3: ['ferroVelho', 'terremoto', 'chuva', 'dash', 'punhoPneus', 'salto', 'punho', 'ecoPunho'] },
      combos: { ferroVelho: { partes: [['terremoto', 0], ['chuva', .5]], nome: 'O FERRO-VELHO INTEIRO! SAIA DA MARCA E DA SOMBRA' },
        punhoPneus: { partes: [['punho', 0], ['chuva', .7]], nome: 'PUNHO E PNEUS! SAIA DO CHÃO E OLHE A SOMBRA' },
        ecoPunho: { partes: [['punho', 0], ['punho', .75]], nome: 'DOIS PUNHOS! SAIA DO CHÃO DUAS VEZES' } } },
    torre: {
      fases: { 1: ['canhao', 'chuva', 'dash', 'laser'],
        2: ['facho', 'canhao', 'chuva', 'dash', 'laser', 'chuva'],
        3: ['tempestade', 'facho', 'laser', 'dash', 'ecoRaios', 'canhao', 'chuva', 'fachoLaser'] },
      combos: { tempestade: { partes: [['chuva', 0], ['laser', .7]], nome: 'TEMPESTADE! SAIA DA LUZ E PULE O RAIO' },
        ecoRaios: { partes: [['chuva', 0], ['chuva', .7]], nome: 'RAIOS EM COMPASSO! SAIA DA LUZ DUAS VEZES' },
        fachoLaser: { partes: [['facho', 0], ['canhao', .5]], nome: 'ILHÉUS NO ESCURO! FUJA DA LUZ E DO ISOLADOR' } } },
    doutor: {
      fases: { 1: ['facas', 'poca', 'dash', 'seringas'],
        2: ['laser', 'facas', 'poca', 'dash', 'seringas', 'facas'],
        3: ['plantao', 'laser', 'ecoFacas', 'dash', 'poca', 'seringas', 'pocaLaser', 'facas'] },
      combos: { plantao: { partes: [['seringas', 0], ['poca', .6]], nome: 'PLANTÃO MALDITO! OLHE A SOMBRA E SAIA DA POÇA' },
        ecoFacas: { partes: [['facas', 0], ['facas', .8]], nome: 'BISTURIS EM DOBRO! DESVIE DUAS VEZES' },
        pocaLaser: { partes: [['poca', 0], ['laser', .55]], nome: 'POÇA E LASER! SAIA DA POÇA E PULE' } } },
    chumbo: {
      fases: { 1: ['rajada', 'artilharia', 'dash', 'rajada'],
        2: ['misseis', 'rajada', 'artilharia', 'dash', 'capangas', 'rajada'],
        3: ['guerra', 'misseis', 'capangas', 'dash', 'ecoRajada', 'artilharia', 'rajada', 'cais'] },
      combos: { guerra: { partes: [['artilharia', 0], ['capangas', .6]], nome: 'GUERRA NO CAIS! SAIA DA MIRA E PULE OS CAPANGAS' },
        ecoRajada: { partes: [['rajada', 0], ['rajada', .8]], nome: 'DUAS RAJADAS! DESVIE DUAS VEZES' },
        cais: { partes: [['misseis', 0], ['capangas', .45]], nome: 'MÍSSEIS E CAPANGAS! SAIA DA MIRA E PULE' } } },
    braco: {
      fases: { 1: ['tiros', 'punho', 'dash', 'chuva'],
        2: ['laser', 'tiros', 'punho', 'dash', 'chuva', 'conteiner'],
        3: ['linhaToda', 'laser', 'conteiner', 'dash', 'ecoTiros', 'punho', 'chuva', 'garraSolda'] },
      combos: { linhaToda: { partes: [['chuva', 0], ['laser', .75]], nome: 'LINHA 1 A 40 ATIVAS! OLHE A SOMBRA E PULE A SOLDA' },
        ecoTiros: { partes: [['tiros', 0], ['tiros', .8]], nome: 'PARAFUSOS EM DOBRO! DESVIE DUAS VEZES' },
        garraSolda: { partes: [['punho', 0], ['laser', .55]], nome: 'GARRA E SOLDA! SAIA DO ALVO E PULE' } } },
    vassourao: {
      fases: { 1: ['esporos', 'nuvem', 'dash', 'chuva'],
        2: ['drones', 'esporos', 'nuvem', 'dash', 'chuva', 'esporos'],
        3: ['fazendaVenda', 'drones', 'esporos', 'dash', 'nuvemChuva', 'nuvem', 'chuva', 'ecoEsporos'] },
      combos: { fazendaVenda: { partes: [['nuvem', 0], ['drones', .5]], nome: 'FAZENDA À VENDA! SAIA DA NUVEM E CORRA DOS DRONES' },
        nuvemChuva: { partes: [['chuva', 0], ['nuvem', .6]], nome: 'PRAGA DO CÉU E DO CHÃO! OLHE A SOMBRA E SAIA DA NUVEM' },
        ecoEsporos: { partes: [['esporos', 0], ['esporos', .8]], nome: 'ESPOROS EM DOBRO! DESVIE DUAS VEZES' } } },
    p0: {
      fases: { 1: ['cartas', 'laser', 'dash', 'gancho'],
        2: ['teleporte', 'cartas', 'laser', 'dash', 'gancho', 'cartas'],
        3: ['escuro', 'teleporte', 'cartas', 'dash', 'ganchoLaser', 'gancho', 'laser', 'ecoCartas'] },
      combos: { escuro: { partes: [['cartas', 0], ['gancho', .6]], nome: 'TÁ ESCURO AQUI DENTRO! DESVIE E PULE O CABO' },
        ganchoLaser: { partes: [['gancho', 0], ['laser', .75]], nome: 'CABO E LASER! PULE DUAS VEZES NO RITMO' },
        ecoCartas: { partes: [['cartas', 0], ['cartas', .8]], nome: 'CARTÕES EM DOBRO! DESVIE DUAS VEZES' } } },
    exo: {
      fases: { 1: ['misseis', 'punho', 'dash', 'laser'],
        2: ['canhao', 'misseis', 'punho', 'dash', 'laser', 'salto', 'drones'],
        3: ['pobre', 'canhao', 'drones', 'dash', 'punhoLaser', 'misseis', 'salto', 'ecoCanhao', 'laser'] },
      combos: { pobre: { partes: [['canhao', 0], ['drones', .55]], nome: 'EU NÃO VOU MORRER POBRE! SAIA DA LUZ E CORRA' },
        punhoLaser: { partes: [['punho', 0], ['laser', .6]], nome: 'PUNHO E RAIO! SAIA DO DOURADO E PULE' },
        ecoCanhao: { partes: [['canhao', 0], ['canhao', .75]], nome: 'OURO EM COMPASSO! SAIA DA LUZ DUAS VEZES' } } }
  };

  // ======================================================================
  // PLATAFORMAS e LIMITES de cada arena, no mesmo traço da arte (blocos com contorno, luz em cima, AO embaixo)
  // ======================================================================
  const MAD = ['#4a2a14', '#6c4220', '#925e2e', '#bc8848', '#24140a'], ACO = ['#2a3038', '#4a525c', '#8a949e', '#c8d2da', '#12161a'];
  const PLAT = {
    feira(x, y, w, t) { K.bloco(x, y, w, 4, MAD); for (let k = 0; k < w; k += 4) R(x + k, y + 4, 2, 8, '#7a1a14'); R(x, y + 4, w, 1, '#3a0a08'); for (let k = 2; k < w; k += 4) R(x + k, y + 11, 2, 2, '#e8c020');
      for (let k = 6; k < w - 4; k += 14) { const on = (Q(t, 4) + k) % 3 > 0; R(x + k, y - 3, 3, 3, on ? '#fff0a0' : '#5a4a2a'); } },
    tecelagem(x, y, w, t) { for (let k = 0; k < w - 2; k += 11) K.bloco(x + k, y - 8, 10, 9, [['#8a1a14', '#c8302a', '#e8584a', '#ffb0a0'], ['#a89878', '#d8ccae', '#f2ead2', '#fffaf0'], ['#2a4a8a', '#3a6ab8', '#6a9ae0', '#c8dcff']][(k / 11 | 0) % 3], { tex: .04 }); K.bloco(x, y + 1, w, 4, MAD); },
    ferrovelho(x, y, w, t) { K.chapa(x, y, w, 5, ['#4a2412', '#8a4a22', '#b0622a', '#e09a50', '#2a1206'], { ondas: true }); for (let k = 4; k < w; k += 17) R(x + k, y + 1, 5, 2, '#3a1a0a'); },
    subestacao(x, y, w, t) { K.bloco(x, y, w, 3, ACO); for (let k = 0; k < w; k += 3) R(x + k, y + 3, 1, 2, ACO[0]); for (let k = 0; k < w; k += 6) R(x + k, y - 7, 3, 1, k % 12 ? '#e8c020' : '#1a1a1a'); R(x, y - 7, 1, 7, ACO[2]); R(x + w - 1, y - 7, 1, 7, ACO[2]); },
    hospital(x, y, w, t) { K.bloco(x, y, w, 3, ['#8a9aa0', '#c8d4d8', '#eef4f6', '#ffffff', '#3a4448']); R(x + 2, y + 3, w - 4, 2, '#5ae8a8'); A_(.5, () => R(x + 2, y + 3, w - 4, 1, '#e8fff4')); },
    porto(x, y, w, t) { for (let k = 0; k < w - 2; k += 16) { K.bloco(x + k, y - 6, 15, 7, MAD, { tex: .06 }); R(x + k + 2, y - 3, 11, 1, MAD[0]); } K.bloco(x, y + 1, w, 3, ['#2a3a4a', '#3a5a7a', '#5a7a9a', '#8ab0d0']); },
    fabrica(x, y, w, t) { K.bloco(x, y, w, 4, ACO); for (let k = 0; k < w; k += 6) R(x + k, y + 4, 3, 2, k % 12 ? '#e8c020' : '#1a1a1a'); },
    fazenda(x, y, w, t) { for (let k = 0; k < w - 2; k += 12) { K.bloco(x + k, y - 7, 11, 8, MAD, { tex: .05 }); R(x + k + 3, y - 5, 5, 3, '#8a4a1a'); } K.bloco(x, y + 1, w, 3, MAD); },
    laboratorio(x, y, w, t) { K.bloco(x, y, w, 3, ['#14181c', '#2a3038', '#4a525c', '#8a949e']); A_(.6 + .3 * Math.sin(t * 4 + x), () => R(x, y - 1, w, 1, '#2ac8e8')); for (let k = 3; k < w; k += 8) R(x + k, y + 3, 2, 2, '#1a2028'); },
    oficina(x, y, w, t) { K.bloco(x, y, w, 4, MAD); for (let k = 4; k < w; k += 20) R(x + k, y - 4, 8, 4, '#4a4e56'); if (Q(t, 6) % 2) R(x + w / 2, y - 2, 2, 2, '#ffb040'); }
  };
  function plataformas(id, t, home, ox0) { const arte = PLAT[id] || PLAT.fabrica, lista = (window.ArenaC1Info?.plataformas(OC.skin?.kit) || window.WorldData?.arenaPlatforms?.[OC.skin?.kit]) || [[-350, 384, 155], [-155, 320, 150], [35, 256, 150], [225, 320, 145]];
    for (const [px0, py, pw] of lista) { const x = Math.round((home + px0 - ox0) / 2), y = Math.round(py / 2), w = Math.round(pw / 2);
      for (const lx of [3, w - 6]) { K.bloco(x + lx, y + 4, 3, CH - y - 4, ACO, { tex: .02 }); } K.ao(x + 2, CH, w - 4, .35, 4); arte(x, y, w, t); } }
  function limites(home, ox0, cor) { const b = (window.ArenaC1Info?.limites(OC.skin?.kit) || window.WorldData?.arenaBounds?.[OC.skin?.kit]) || [-430, 430];
    for (const bx0 of b) { const x = Math.round((home + bx0 - ox0) / 2); K.bloco(x - 2, CH - 30, 4, 30, ACO, { tex: .02 }); K.bloco(x - 4, CH - 33, 8, 4, ['#3a2a0a', '#8a6a14', cor, '#ffffff']); K.ao(x - 4, CH, 8, .4, 3); } }

  // ======================================================================
  // ESTADO DA LUTA
  // ======================================================================
  let andantes = [], enfeites = [], slug = null, CFG = null, GOL = null, INI = null, ARENA = null, T = 0, A = null, player = null, chefe = null, prev = '', inst = null, tiros = [], caixas = [];
  let CASA = null; // centro da arena (homeX) da luta aberta
  const baixoX = (wx) => (wx - (CASA - W / 2)) / 2, mundoX = (lx) => CASA - W / 2 + lx * 2;

  function golpesDe(id) { // cópia dos golpes da arte com os ajustes do motor (cada um recriado pela própria receita)
    const lista = K.GOLPES[id] || [], aj = AJUSTE[id] || {}, out = {};
    for (const g of lista) { let gg = g; if (aj[g.id] && RC[g.tipo]) gg = RC[g.tipo]({ ...g, ...aj[g.id] }); out[g.id] = gg; }
    if (id === 'chumbo') out.capangas = capangas(INIMIGO_TEMA(id));
    return out;
  }
  const INIMIGO_TEMA = (id) => K.INIMIGOS[id]?.tema || K.TEMA.metal;
  function resolve(kind, fz) { const C = CHEFES[slug]; if (!C) return null; if (kind === 'dash') return null; if (C.combos[kind] || GOL[kind]) return kind; return (C.fases[fz] || C.fases[1])[0]; } // golpe de fase da C1 (royalCrossfire...) vira a habilidade nova
  function partesDe(kind) { const C = CHEFES[slug], cb = C.combos[kind]; return (cb ? cb.partes : [[kind, 0]]).map(([id, atraso]) => ({ id, g: GOL[id], atraso, S: {}, fase: 'aviso', k: 0, tt: 0, dur: 1 })).filter((p) => p.g); }
  function avisoDe(kind) { const C = CHEFES[slug]; if (!C) return null; if (kind === 'dash') return null; const r = resolve(kind, chefe?.phase || 1); if (!r) return null; return C.combos[r]?.nome || GOL[r]?.aviso || null; }

  // ======================================================================
  // O "E" da arte em cima do motor da C1
  // ======================================================================
  function bossBaixo(e) { const d = INI, face = (e.targetX ?? e.x + 1) >= e.x ? 1 : -1, p = d.ponta || [40, 60], x = baixoX(e.x), y = e.y / 2;
    return { x, y, dir: face, px: x + face * p[0] / 2, py: y - p[1] / 2, alto: (d.alto || 120) / 2 }; }
  const fila = { frente: [], luz: [] };
  function mkE(p, modo, dt) { const e = inst.e;
    return { fase: p.fase, tt: p.tt, k: p.k, dur: p.dur, t: T, dt: dt || 0, fz: e.phase || 1, S: p.S, d: INI, hx: inst.hx, hy: inst.hy, boss: bossBaixo(e), lite: K.lite(),
      atras: (fn) => { if (modo === 'arte') try { fn(); } catch (x) {} },
      frente: (fn) => { if (modo === 'arte') fila.frente.push(fn); },
      luz: (fn) => { if (modo === 'arte') fila.luz.push(fn); },
      spawn: (o) => { if (modo === 'mec') solta(o, p); },
      bate: (x, y, o = {}) => { if (modo !== 'mec') return; const r = K.bate(x, y, o); A?.tremor?.(Math.min(9, r.tremor || 0)); return r; },
      tremor: (n) => { if (modo === 'mec') A?.tremor?.(Math.min(10, n)); },
      acerta: (x0, x1, y0, y1, o = {}) => { if (modo !== 'mec') return false; return acerta(x0, x1, y0, y1, o, p); },
      pular: () => {},
      uma: (nome) => { if (modo !== 'mec') return false; return p.S['_' + nome] ? false : (p.S['_' + nome] = true); } }; }
  function acerta(x0, x1, y0, y1, o, p) { // a caixa do desenho (quadro baixo) vira a caixa do mundo e machuca o herói da C1
    const bx0 = mundoX(Math.min(x0, x1)), bx1 = mundoX(Math.max(x0, x1)), by0 = Math.min(y0, y1) * 2, by1 = Math.max(y0, y1) * 2;
    if (HITBOX) caixas.push([bx0, by0, bx1, by1]);
    const G = window.Golpes, h = G?.heroi ? G.heroi(player) : { x0: player.x - 14, y0: player.y - 76, x1: player.x + 14, y1: player.y };
    if (!(bx0 < h.x1 && bx1 > h.x0 && by0 < h.y1 && by1 > h.y0)) return false;
    if (player.inv > 0) return true; A.hurt(dano(o.forca || 2, p.g.tipo), (bx0 + bx1) / 2); return true; }
  function solta(o, p) { // tiro da arte vira tiro do motor (move, acerta, some na troca de fase); o desenho continua o da arte
    if (!A) return;
    if (o.acerta === false) { if (enfeites.length < 40) enfeites.push({ x: o.x, y: o.y, vx: o.vx || 0, vy: o.vy || 0, g: o.g || 0, vida: o.vida || .6, t0: T, desenho: o.desenho }); return; } // só enfeite (cápsula da rajada): não machuca
    if (o.chao === false) { andantes.push({ x: o.x, y: o.y, vx: o.vx || 0, vida: o.vida || 4, t0: T, desenho: o.desenho, forca: o.forca || 2, meia: o.meia || o.r || 7, alto: o.alto || 2 * (o.r || 7), p }); return; } // quem anda no chão (capangas): caixa do corpo desenhado
    const queda = p.g.tipo === 'queda'; let y = o.y, vy = o.vy || 0, g = o.g || 0;
    if (queda) { y = Math.max(3, y); const T2 = .5; vy = (CH - 4 - y - .5 * g * T2 * T2) / T2; } // cai em 0,5 s (a sombra no chão avisa até a hora)
    const s = A.tiro({ x: mundoX(o.x), y: Math.max(4, y * 2), vx: (o.vx || 0) * 2, vy: vy * 2, gravity: g * 2, type: 'enemyBullet', dono: 'oarte', damage: dano(o.forca || 1, p.g.tipo), life: o.vida || 4, raio: Math.max(8, (o.r || 5) * 2) });
    if (!s) return; s.arte = { desenho: o.desenho, nasc: T, chao: o.chao !== false, tema: o.tema, largura: o.largura || 0, forca: o.forca || 1 }; tiros.push(s); }

  // ======================================================================
  // PASSO (no update do motor): começa o golpe no aviso, move o chefe no salto e no sumiço, roda o que machuca
  // ======================================================================
  function passo(dt, api, e) {
    if (!slug) return; A = api; player = api.player; chefe = e; T += dt; K.impactosPasso(dt); caixas.length = 0;
    for (const s of tiros) if (s.life > 0 && s.arte?.chao && s.vy > 0 && s.y >= FLOOR - 4) { s.life = 0; s.fimImp = 1; K.bate(baixoX(s.x), CH, { tipo: 'chao', forca: s.arte.forca, tema: s.arte.tema, largura: s.arte.largura / 1 }); }
    tiros = tiros.filter((s) => s.life > 0);
    { const bb = (window.ArenaC1Info?.limites(OC.skin?.kit) || window.WorldData?.arenaBounds?.[OC.skin?.kit]) || [-430, 430], l0 = baixoX(CASA + bb[0]) - 20, l1 = baixoX(CASA + bb[1]) + 20;
      for (const a of andantes) { a.x += a.vx * dt; if (a.x < l0 || a.x > l1 || T - a.t0 > a.vida) a.morto = 1; else acerta(a.x - a.meia, a.x + a.meia, a.y - a.alto, a.y, { forca: a.forca }, a.p); }
      andantes = andantes.filter((a) => !a.morto);
      for (const f of enfeites) { f.vy += f.g * dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.y > CH) { f.y = CH; f.vy *= -.3; f.vx *= .6; } } enfeites = enfeites.filter((f) => T - f.t0 < f.vida); }
    if (!e) return;
    if (e.state === 'phaseChange') { andantes = []; if (inst) terminar(); prev = e.state; return; } // a troca de fase limpa a tela (o motor tira tiros e perigos)
    if (e.state === 'windup' && prev !== 'windup') { if (inst) terminar(); const r = resolve(e.kind, e.phase || 1); inst = r ? { kind: r, e, partes: partesDe(r), t0: null, hx: baixoX(e.targetX ?? player.x), hy: ((e.targetY ?? player.y - 30) + 30) / 2, wd: e.windupDuration || e.stateTimer || .9 } : null; }
    prev = e.state;
    if (!inst) return;
    fases(inst, e);
    telas(); const ant = K.usar(nx); // o update não desenha: qualquer traço perdido cai no rascunho
    try { for (const p of inst.partes) if (p.fase !== 'fim') { const E = mkE(p, 'mec', dt); try { p.g.run(E); } catch (x) { console.warn('[origens-arte] golpe', p.id, x); } } } finally { K.usar(ant); }
    pose(inst, e, dt);
    if (inst.t0 != null && inst.partes.every((p) => p.fase === 'fim')) terminar();
  }
  function fases(I, e) { // aviso → golpe → rec de cada parte, pelo relógio da luta (o atraso do combo fica no aviso)
    const wk = e.state === 'windup' ? clamp(1 - e.stateTimer / (I.wd || 1), 0, 1) : 1;
    for (const p of I.partes) { const tG = p.g.tG ?? 1, tR = p.g.tR ?? .6;
      if (I.t0 == null) { p.fase = 'aviso'; p.k = p.atraso ? wk * I.wd / (I.wd + p.atraso) : wk; p.tt = wk * I.wd; p.dur = I.wd + p.atraso; continue; }
      const tt = T - I.t0 - p.atraso;
      if (tt < 0) { p.fase = 'aviso'; p.tt = I.wd + p.atraso + tt; p.dur = I.wd + p.atraso; p.k = clamp(p.tt / p.dur, 0, 1); }
      else if (tt < tG) { p.fase = 'golpe'; p.tt = tt; p.dur = tG; p.k = clamp(tt / tG, 0, 1); }
      else if (tt < tG + tR) { p.fase = 'rec'; p.tt = tt - tG; p.dur = tR; p.k = clamp(p.tt / tR, 0, 1); }
      else p.fase = 'fim'; } }
  function pose(I, e) { // salto (sobe em arco e cai no alvo travado) e sumiço (some, aparece do lado do herói e volta a ser atingível)
    const b = (window.ArenaC1Info?.limites(OC.skin?.kit) || window.WorldData?.arenaBounds?.[OC.skin?.kit]) || [-430, 430], lo = CASA + b[0] + 70, hi = CASA + b[1] - 70;
    for (const p of I.partes) {
      if (p.g.pose === 'salto' && p.fase === 'golpe') { const S = p.S; if (S.__x0 == null) { S.__x0 = e.x; S.__x1 = clamp(mundoX(I.hx), lo, hi); }
        const k = clamp(p.k / .8, 0, 1); e.x = S.__x0 + (S.__x1 - S.__x0) * (1 - Math.pow(1 - k, 2)); e.y = FLOOR - Math.sin(k * Math.PI) * 180; if (k >= 1) e.y = FLOOR; }
      if (p.g.pose === 'some' && p.fase === 'golpe') { const S = p.S; if (S.__dest == null) { const lado = mundoX(I.hx) + 140 > hi ? -1 : 1; S.__dest = clamp(mundoX(I.hx) + lado * 140, lo, hi); }
        if (p.k > .5 && !S.__foi) { S.__foi = 1; e.x = S.__dest; } if (p.k > .12 && p.k < .7) e.damageLock = Math.max(e.damageLock || 0, .08); }
      if ((p.g.pose === 'salto' && p.fase !== 'golpe' && p.S.__x0 != null) && e.y !== FLOOR) e.y = FLOOR; } }
  function terminar() { if (inst?.e && inst.e.y !== FLOOR && inst.partes.some((p) => p.g.pose === 'salto')) inst.e.y = FLOOR; inst = null; }
  function alfaChefe() { if (!inst) return 1; for (const p of inst.partes) if (p.g.pose === 'some' && p.fase === 'golpe') { const k = p.k; return k < .3 ? (Q(T, 20) % 2 ? .2 : .8) * (1 - k / .3) : k < .7 ? 0 : (Q(T, 20) % 2 ? .3 : 1) * ((k - .7) / .3); } return 1; }

  // golpe(): o motor chama quando o aviso acaba. A investida ('dash') fica com o kit da C1, igualzinha.
  function golpe(e, api, U) { if (e.kind === 'dash' || !inst) return false; A = api; inst.t0 = T; fases(inst, e);
    const dur = Math.max(...inst.partes.map((p) => p.atraso + (p.g.tG ?? 1))); e.state = 'firing'; e.stateTimer = dur; return true; }

  // ======================================================================
  // DESENHO
  // ======================================================================
  const camBaixo = (camera) => Math.round((camera - (CASA - W / 2)) / 2);
  function ev(cam, fz) { const s = K.dia(), hx = player ? baixoX(player.x) : 120, bX = chefe ? baixoX(chefe.x) : 340;
    return { s, t: T, fz, cam, hx, bossX: bX, lite: K.lite(), perto: (x, r = 30) => Math.abs(hx - x) < r }; }
  // A LUTA NO LUGAR DO VILÃO (pedido da Andrea, 2026-12-11): o motor (ilheus/jogo.js) manda em window.MotorArena a cena e o
  // centro da arena no cenário; aí o fundo é o PRÓPRIO cenário onde o vilão estava (mesma câmera, mesma hora, mesma vida),
  // com a mesma cerca listrada que subiu na transição. Plataformas, golpes, palco e efeitos continuam os da arte da luta.
  const noLugar = () => { const M = window.MotorArena; return M && M.slug === slug && M.cena != null && window.Art?.drawScene ? M : null; };
  // 2026-12-12 (Andrea): sem escurecer o lado de fora da cerca, arena maior (ArenaC1Info) e o lugar se destruindo a cada fase (ArenaRuina)
  const ruinaO = (M, camera, home, fz) => ({ camera, home, fz, t: T, cor: M.cor || INI.cor || '#ffd24a', slug, meia: M.meia || 430, lite: K.lite() });
  function fundoLugar(ctx, M, camera, home, fz) { const sc = Math.round(M.centro - home + camera);
    window.Art.drawScene(ctx, M.cena, sc, T);
    const b = (window.ArenaC1Info?.limites(OC.skin?.kit) || window.WorldData?.arenaBounds?.[OC.skin?.kit]) || [-430, 430];
    try { window.ArenaRuina?.fundo(ctx, ruinaO(M, camera, home, fz)); } catch (x) { window.__ruinaErro = x; }
    for (const bb of b) window.CercaArena?.(ctx, home + bb - camera, FLOOR + 2, 1, M.cor || INI.cor || '#ffd24a', T); }
  function fundo(U, camera, time, home, fz, arena) {
    telas(); CASA = home; const ctx = U.c, Aa = ARENA; if (!Aa) return; registrarTiros();
    const cam = camBaixo(camera), Ev = ev(cam, fz), s = Ev.s, t = T, M = noLugar();
    if (M) try { fundoLugar(ctx, M, camera, home, fz); } catch (x) { window.__lugarErro = x; }
    bx.setTransform(1, 0, 0, 1, 0, 0); bx.clearRect(0, 0, LW, LH); const ant = K.usar(bx);
    try {
      if (!M) { if (Aa.ceu) Aa.ceu(s, t, fz, Ev); else K.ceu(s, t); }
      if (!M) for (const [par, chave, fn] of Aa.camadas) { const img = K.camada('luta|' + slug + '|' + Aa.id + '|' + chave + '|' + fz + '|' + (Aa.porHora ? Math.round(s.night * 4) : ''), K.AW, LH, (w, h) => fn(w, h, fz, s)); K.paralaxe(img, cam, par); if (Aa.entre?.[chave]) Aa.entre[chave](t, cam, fz, Ev); }
      if (!M) Aa.vivo?.(t, cam, fz, Ev);
      bx.setTransform(1, 0, 0, 1, -cam, 0);
      if (!M) limites(home, home - W / 2, INI.cor || '#ffd24a'); plataformas(Aa.id, t, home, home - W / 2);
      // sombra do chefe no salto (cresce até o pouso)
      if (chefe && chefe.y < FLOOR - 4) K.avisoSombra(baixoX(chefe.x), (INI.largura || 40), clamp(1 - (FLOOR - chefe.y) / 180, 0, 1));
      fila.frente.length = 0; fila.luz.length = 0;
      if (inst) for (const p of inst.partes) if (p.fase !== 'fim') { const E = mkE(p, 'arte'); try { p.g.run(E); } catch (x) {} }
      if (inst) for (const p of inst.partes) if (p.g.pose === 'some' && p.fase === 'golpe' && p.S.__dest != null && p.k < .75) { const x = baixoX(p.S.__dest); K.avisoMira(x, CH, T, p.k, '#2ac8e8'); K.txt('VAI SAIR AQUI!', x, CH - 46, 1, '#2ac8e8', 'c', '#06040a'); }
    } finally { K.usar(ant); bx.setTransform(1, 0, 0, 1, 0, 0); }
    ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(cvB, 0, 0, W, H);
    // luz ambiente do lugar (piora a cada fase) só no cenário: placas e avisos da C1 continuam legíveis
    const amb = M ? [1, 1, 1] : Aa.fora ? s.amb : (Aa.amb ? Aa.amb(s, fz) : [.9, .9, .95]), esc = M ? 1 : 1 - (fz - 1) * .12; ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = f2c([amb[0] * esc, amb[1] * esc, amb[2] * esc]); ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
  function frente(U, camera, time, home, fz) {
    telas(); if (!ARENA) return; const ctx = U.c, Aa = ARENA, cam = camBaixo(camera), Ev = ev(cam, fz), s = Ev.s, t = T;
    const ant = K.usar(fx);
    try {
      fx.setTransform(1, 0, 0, 1, 0, 0); fx.clearRect(0, 0, LW, LH); fx.setTransform(1, 0, 0, 1, -cam, 0);
      for (const a of enfeites) { fx.save(); fx.translate(Math.round(a.x), Math.round(a.y)); try { a.desenho?.(a, T); } catch (x) {} fx.restore(); }
      for (const a of andantes) { fx.save(); fx.translate(Math.round(a.x), Math.round(a.y)); try { a.desenho?.({ x: a.x, y: a.y, vx: a.vx, vy: 0, t: T - a.t0 }, T); } catch (x) {} fx.restore(); }
      for (const fn of fila.frente) try { fn(); } catch (x) {}
      const M = noLugar(); K.impactosDesenha(); fx.setTransform(1, 0, 0, 1, 0, 0); if (!M) Aa.frente?.(t, cam, fz, Ev);
      K.usar(gx); gx.setTransform(1, 0, 0, 1, 0, 0); gx.clearRect(0, 0, LW, LH); if (!M) Aa.luzes?.(t, cam, fz, Ev); gx.setTransform(1, 0, 0, 1, -cam, 0); for (const fn of fila.luz) try { fn(); } catch (x) {} gx.setTransform(1, 0, 0, 1, 0, 0);
      if (!M && Aa.fora && s.sunT != null && s.night < .5) { const lado = s.sunT < .5 ? 0 : LW / 2; A_(.08 * (1 - s.night), () => R(lado, 0, LW / 2, CH, f2c(s.sun))); }
      K.usar(ux); ux.setTransform(1, 0, 0, 1, 0, 0); ux.clearRect(0, 0, LW, LH); if (!M) Aa.particula?.(t, fz, Ev); K.palco(t, INI.cor || '#ffd24a', fz, { holofote: Aa.holofote ?? 1, vinheta: !M });
    } finally { K.usar(ant); }
    const forca = Aa.fora ? clamp((s.night - .12) * 1.4, 0, 1) : 1;
    ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(cvF, 0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.max(.25, forca); ctx.drawImage(cvG, 0, 0, W, H); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(cvU, 0, 0, W, H);
    { const M = noLugar(); if (M) try { window.ArenaRuina?.frente(ctx, ruinaO(M, camera, home, fz)); } catch (x) { window.__ruinaErro = x; } }
    if (HITBOX && caixas.length) { ctx.translate(-Math.round(camera), 0); ctx.strokeStyle = '#ff2a6a'; ctx.lineWidth = 2; for (const [a, b, c2, d] of caixas) ctx.strokeRect(a, b, c2 - a, d - b); }
    ctx.restore();
  }
  // tiros da arte no motor: desenhados com a própria função da arte, no tamanho dela (1 pixel de arte = 2 px)
  function registrarTiros() { const GC = window.GolpesChefes; if (!GC?.TIROS || GC.TIROS.oarte?.__meu) return;
    const f = (s, t) => { const a = s.arte, ctx = OC.U.c; if (!a?.desenho || !ctx) return; const ant = K.usar(ctx); ctx.save(); try { ctx.imageSmoothingEnabled = false; ctx.scale(2, 2); a.desenho({ x: 0, y: 0, vx: s.vx / 2, vy: s.vy / 2, t: T - a.nasc }, T); } catch (x) {} finally { ctx.restore(); K.usar(ant); } };
    GC.TIROS.oarte = { enemyBullet: f, __meu: true }; if (GC.PONTA) GC.PONTA.oarte = [40, 60]; if (window.Impactos?.TEMAS && !window.Impactos.TEMAS.oarte) window.Impactos.TEMAS.oarte = { cor: '#ffd24a', clara: '#fff6c0', escura: '#3a2a0a', pecas: ['faisca', 'pedra', 'faisca'] }; }

  // corpo do chefe: o mesmo sprite da arte com o drama da C1 (carga na mão, rastro na investida, faíscas por fase)
  function corpo(ctx, x, y, o, U) { const a = alfaChefe(); if (a <= .01) return; ctx.save(); ctx.globalAlpha *= a; try { (slug === 'dourado1' ? U.chefeDourado : U.chefeGenerico)(ctx, x, y, o); } finally { ctx.restore(); } }

  // ======================================================================
  // REGISTRO dos 10 chefes
  // ======================================================================
  function iniciarLuta(o) { slug = o.slug; INI = K.INIMIGOS[slug]; ARENA = K.ARENAS[INI?.arena]; GOL = golpesDe(slug); T = 0; inst = null; prev = ''; tiros = []; andantes = []; enfeites = []; chefe = null; CASA = null;
    K.IMP.length = 0; K.PEC.length = 0; }
  for (const id of Object.keys(CHEFES)) {
    const ini = K.INIMIGOS[id], are = ini && K.ARENAS[ini.arena]; if (!ini || !are) continue; const C = CHEFES[id];
    const aviso = new Proxy({}, { get: (_, kd) => (slug === id ? avisoDe(String(kd)) : null) });
    OC.registrarChefe(id, { hora: are.hora, cor: ini.cor, lugar: are.nome }, {
      herda: true, porArte: true, habilidades: ini.habilidades, aviso,
      iniciar: iniciarLuta,
      kinds: C.fases,
      golpe: (e, api, U) => (slug === id ? golpe(e, api, U) : false),
      passo: (dt, api, e) => { if (slug === id) passo(dt, api, e); },
      chefe: corpo,
      fundo: (U, camera, time, home, fz, arena) => { if (slug === id) fundo(U, camera, time, home, fz, arena); },
      frente: (U, camera, time, home, fz) => { if (slug === id) frente(U, camera, time, home, fz); }
    });
  }
  window.OrigensArteC1 = Object.freeze({ CHEFES, AJUSTE, get estado() { return { slug, T, inst: inst && { kind: inst.kind, partes: inst.partes.map((p) => [p.id, p.fase, +p.k.toFixed(2)]) }, tiros: tiros.length }; } });
})();
