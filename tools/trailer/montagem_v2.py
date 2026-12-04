# Trailer 2 do Da Roça Adventure, 30 qps, com a trilha musica-v2.wav (baião na ação, "Pra Sempre a Turma" nas referências).
# Uso: python3 montagem_v2.py deitado   -> DaRoca-Trailer-2.mp4         (1920x1080, YouTube, PC)
#      python3 montagem_v2.py empe      -> DaRoca-Trailer-2-Vertical.mp4 (1080x1920, TikTok, Reels, Shorts, Status)
# Os quadros vêm de captura-v2.js (pasta quadros-v2, ou a da variável QUADROS).
import sys, os, json, glob, subprocess
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance

FORMATO = sys.argv[1] if len(sys.argv) > 1 else 'deitado'
DEITADO = FORMATO == 'deitado'
W, H = (1920, 1080) if DEITADO else (1080, 1920)
FPS = 30
Q = os.environ.get('QUADROS', 'quadros-v2')
AQUI = os.path.dirname(os.path.abspath(__file__))
FONTE = os.path.join(AQUI, '..', '..', 'dist', 'assets', 'pixel.ttf')
FONTE2 = os.path.join(AQUI, '..', '..', 'dist', 'assets', 'space.ttf')
F = lambda s: ImageFont.truetype(FONTE, s)
F2 = lambda s: ImageFont.truetype(FONTE2, s)
M = json.load(open('musica-v2.json'))
BA, BB, TB, TOTAL = M['barA'], M['barB'], M['parteA'], M['total']
FOCO = {}
for f in glob.glob(os.path.join(Q, 'foco-*.json')): FOCO.update(json.load(open(f)))
LOGO = Image.open(os.path.join(Q, 'logo.png')).convert('RGBA'); LOGO = LOGO.crop(LOGO.getbbox())

# ---------- roteiro ----------
# cada corte: cena (pasta de quadros ou #cartela), compassos, quadro inicial e opções
# t: título · s: subtítulo · selo: etiqueta no canto · v: em pé ('crop' segue a ação, 'caixa' mostra o quadro inteiro)
# z: zoom (cx, cy, escala) ou lista de (quadro, cx, cy, escala) para animar · cont: continua o corte anterior sem flash
GANCHO = dict(t='UM JOGO FEITO', s='EM ITABUNA, BAHIA', gancho=True)
A = []
for c, ini, v in [('chefe_nicolas', 22, 'crop'), ('chefe_marco', 22, 'crop'), ('ollyan', 75, 'caixa'), ('chefe_nikolas', 20, 'crop'),
                  ('mapa_c1', 30, 'crop'), ('chefe_reeisBoss', 20, 'crop'), ('chefe_giant', 22, 'crop'), ('c2_luta_tonhao', 24, 'crop')]:
    A.append(dict(c=c, b=.25, ini=ini, v=v, **GANCHO))
A += [dict(c='#logo', b=1),
      dict(c='abertura', b=1, ini=0, v='caixa', t='ITABUNA, BAHIA', s='O bolo, a vingança e o açaí de quarta'),
      dict(c='roca', b=1, ini=5, v='crop', t='EXPLORE A ROÇA', s='Dash, peidão e bolinha de papel')]
for c in ['chegada_escola', 'chegada_favela', 'chegada_rayssa']: A.append(dict(c=c, b=.5, ini=0, v='caixa', t='A CIDADE INTEIRA', s='Escola, favela, academia, praça...'))
for i, c in enumerate(['dede', 'kaique', 'arthur', 'freddy', 'menezes', 'giant', 'marco', 'nicolas', 'nikolas', 'reeisBoss']):
    A.append(dict(c='chefe_' + c, b=.25, ini=10, v='crop', t='10 CHEFES', s='Cada um com seus golpes', selo=f'{i + 1}/10'))
A += [dict(c='ollyan', b=1, ini=0, v='caixa', t='O BAILE DO OLLYAN'),
      dict(c='mapa_c1', b=1, ini=0, v='crop', t='VOE DE CARRO A GÁS'),
      dict(c='fliperama', b=.5, ini=6, v='caixa', t='FLIPERAMA', s='11 jogos no salão da roça'),
      dict(c='jorge_anime', b=.5, ini=0, v='crop', t='MAS ALGO', s='AINDA FALTAVA...'),
      dict(c='#c2', b=1),
      dict(c='c2_voo', b=.5, ini=0, v='caixa', t='UM ANO DEPOIS...'),
      dict(c='c2_cidade', b=.5, ini=5, v='crop', t='VITÓRIA DA CONQUISTA', s='Uma cidade nova (e gelada)')]
for i, v in enumerate(['creuza', 'tonhao', 'kaua', 'barao']): A.append(dict(c='vilao_' + v, b=.25, ini=12, v='caixa', t='8 VILÕES NOVOS'))
A += [dict(c='c2_luta_tonhao', b=.5, ini=8, v='crop', t='PERSEGUIÇÃO NA BR-116', s='Pule entre as motos e acerte os cobradores'),
      dict(c='mapa_c2', b=.5, ini=8, v='crop', t='TÁXI PELA CIDADE')]
# a pausa da música: o botão REFERÊNCIA aparece na conversa, é tocado e a cutscene abre (zoom que se abre no fim)
ZB = [(0, 640, 715, 2.1), (60, 650, 730, 2.25), (96, 650, 730, 2.25), (112, 960, 540, 1.0)]
ZBV = [(0, 640, 720, 1.5), (96, 640, 720, 1.5), (112, 960, 540, 1.0)]
A += [dict(c='ref_botao', b=1, ini=0, v='crop', z=ZB, zv=ZBV, t='E CADA PIADA DA TURMA...', s='Toque em REFERÊNCIA durante a conversa', calmo=True),
      dict(c='ref_botao', b=1, ini=56, v='crop', z=ZB, zv=ZBV, t='...TEM SUA HISTÓRIA', s='Uma cutscene de como ela nasceu', cont=True, calmo=True)]
B = [dict(c='ref_reeis', b=1, ini=14, v='caixa', t='42 HISTÓRIAS DA TURMA', s='Cada piada tem uma cutscene', selo='OOO REEEIS')]
REFS = [('ref_opesty', 'OPESTY', 150), ('ref_rato', 'O RATO', 150), ('ref_sixseven', 'SIX SEVEN', 172), ('ref_carro_gas', 'O CARRO A GÁS', 150),
        ('ref_peido', 'O PEIDO COMO PODER', 132), ('ref_bivolt', 'BIVOLT', 140), ('ref_daroca', 'O NOME DA ROÇA', 240), ('ref_acai', 'AÇAÍ DE QUARTA', 150)]
for c, selo, ini in REFS: B.append(dict(c=c, b=.5, ini=ini, v='caixa', selo=selo, t='42 HISTÓRIAS DA TURMA', s='Cada piada tem uma cutscene'))
B += [dict(c='creditos_inicio', b=1, ini=20, v='caixa', t='CRÉDITOS COM CADA PIADA', s='E uma música original: Pra Sempre a Turma'),
      dict(c='creditos_refs', b=2, ini=0, v='caixa', t='CRÉDITOS COM CADA PIADA', s='E uma música original: Pra Sempre a Turma'),
      dict(c='creditos_fim', b=2, ini=0, v='caixa'),
      dict(c='#final', b=None)]
CORTES = []; t = 0.0; escalaA = TB / (sum(x['b'] for x in A) * BA)
for x in A: d = x['b'] * BA * escalaA; CORTES.append(dict(x, t0=t, t1=t + d, parte='A')); t += d
for x in B:
    d = (TOTAL - t) if x['b'] is None else x['b'] * BB; CORTES.append(dict(x, t0=t, t1=t + d, parte='B')); t += d
NF = int(TOTAL * FPS)
print(FORMATO, W, 'x', H, '·', round(TOTAL, 2), 's ·', NF, 'quadros ·', len(CORTES), 'cortes')

# ---------- quadros ----------
cache = {}
def lista(c):
    if c not in cache: d = os.path.join(Q, c); cache[c] = sorted(x for x in os.listdir(d) if x.endswith('.jpg')) if os.path.isdir(d) else []
    if not cache[c]: raise SystemExit('faltam os quadros de ' + c + ' (rode: node captura-v2.js ' + c + ')')
    return cache[c]
def quadro(c, i):
    l = lista(c); i = max(0, min(len(l) - 1, i)); return Image.open(os.path.join(Q, c, l[i])).convert('RGB'), i
suave = {}
def focos(c):  # foco suavizado (ida e volta), para o recorte em pé não tremer
    if c not in suave:
        a = FOCO.get(c) or [960] * len(lista(c)); s = list(a); k = .18
        for i in range(1, len(s)): s[i] = s[i - 1] + (a[i] - s[i - 1]) * k
        for i in range(len(s) - 2, -1, -1): s[i] = s[i + 1] + (s[i] - s[i + 1]) * k
        suave[c] = s
    return suave[c]
def zoom_em(z, lf):  # interpola a lista de zooms pelo quadro
    if not isinstance(z, list): return z
    if lf <= z[0][0]: return z[0][1:]
    for (f0, *a), (f1, *b) in zip(z, z[1:]):
        if lf <= f1: k = (lf - f0) / max(1, f1 - f0); k = k * k * (3 - 2 * k); return tuple(p + (q - p) * k for p, q in zip(a, b))
    return z[-1][1:]
def recortar(src, cx, cy, esc, w, h):  # pega um retângulo da proporção w:h com zoom esc em volta de (cx, cy)
    ch = 1080 / esc; cw = ch * w / h
    if cw > 1920: cw = 1920; ch = cw * h / w
    cx = max(cw / 2, min(1920 - cw / 2, cx)); cy = max(ch / 2, min(1080 - ch / 2, cy))
    return src.resize((w, h), Image.BICUBIC, box=(cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2))

# ---------- texto ----------
def texto(d, xy, s, tam, cor, borda=6, sombra='#1c1108', anc='mm', fonte=F, largura=None):
    f = fonte(tam); x, y = xy; largura = largura or W - 120
    while f.getlength(s) > largura and tam > 16: tam -= 2; f = fonte(tam)
    d.text((x, y + borda), s, font=f, fill=sombra, anchor=anc, stroke_width=borda, stroke_fill=sombra)
    d.text((x, y), s, font=f, fill=cor, anchor=anc, stroke_width=borda, stroke_fill=sombra)
def selo_canto(im, selo, x1, y0, tam=30):
    d = ImageDraw.Draw(im); f = F(tam); w = f.getlength(selo) + 44; x0 = x1 - w
    d.rounded_rectangle([x0, y0, x0 + w, y0 + tam + 28], 10, fill='#1c1108'); d.rounded_rectangle([x0 + 4, y0 + 4, x0 + w - 4, y0 + tam + 24], 8, fill='#e9c27a')
    d.text((x0 + w / 2, y0 + (tam + 28) / 2 + 1), selo, font=f, fill='#1c1108', anchor='mm')
def entrada(k, vel=7): e = min(1, max(0, k * vel)); return 1 - (1 - e) ** 3

# ---------- fundos ----------
def madeira():
    im = Image.new('RGB', (W, H), '#2a1a0e'); d = ImageDraw.Draw(im)
    for y in range(0, H, 36):
        c = (58 + (y // 36 % 3) * 6, 38 + (y // 36 % 3) * 4, 22); d.rectangle([0, y, W, y + 33], fill=c); d.rectangle([0, y + 33, W, y + 35], fill='#1a0f07')
        for x in range((y * 37) % 200, W, 260): d.rectangle([x, y + 12, x + 60, y + 14], fill=(c[0] - 10, c[1] - 7, c[2] - 4))
    vin = Image.new('L', (W, H), 0); dv = ImageDraw.Draw(vin)
    for i in range(40): dv.rectangle([i * 9, i * 9, W - i * 9, H - i * 9], outline=int(255 * (1 - i / 40) ** 2 * .7))
    return Image.composite(Image.new('RGB', (W, H), '#0c0704'), im, vin.filter(ImageFilter.GaussianBlur(40)))
MADEIRA = madeira()
def pequeno(src):  # versão desfocada pequena (o fundo das caixas e das cartelas)
    if DEITADO: return src.resize((480, 270)).filter(ImageFilter.GaussianBlur(5))
    return src.resize((480, 270)).crop((150, 0, 302, 270)).resize((216, 384)).filter(ImageFilter.GaussianBlur(6))
def borrado(src, luz=.42, p=None): return ImageEnhance.Brightness((p or pequeno(src)).resize((W, H), Image.BILINEAR)).enhance(luz)
TITULOS = [pequeno(quadro('titulo', i)[0]) for i in range(len(lista('titulo')))]
def fundo_titulo(lf, luz=.42):  # a tela inicial animada (vai e volta), desfocada
    n = len(TITULOS); i = lf % (2 * n - 2); i = i if i < n else 2 * n - 2 - i
    return borrado(None, luz, TITULOS[i])
def logo(im, cx, cy, larg):
    h = int(larg * LOGO.height / LOGO.width); lg = LOGO.resize((larg, h), Image.NEAREST)
    im.paste(lg, (int(cx - larg / 2), int(cy - h / 2)), lg)

# ---------- deitado ----------
def faixa_madeira(im, tit, sub, k, sai):  # legenda da ação: faixa de madeira entrando pela esquerda
    e = entrada(k); x0 = int(-860 + 920 * e - 920 * sai); y0 = H - 230; alto = 150 if sub else 106
    w = max(F(60).getlength(tit) + 100, F(30).getlength(sub or '') + 100, 480)
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    d.rectangle([x0 - 6, y0 - 6, x0 + w + 6, y0 + alto + 6], fill=(28, 17, 8, 235)); d.rectangle([x0, y0, x0 + w, y0 + alto], fill=(122, 85, 50, 235)); d.rectangle([x0, y0, x0 + w, y0 + 6], fill=(168, 122, 73, 255))
    texto(d, (x0 + 42, y0 + 24), tit, 60, '#ffd36b', borda=5, anc='la')
    if sub: texto(d, (x0 + 45, y0 + 104), sub, 30, '#fff4dc', borda=3, anc='la')
    return Image.alpha_composite(im.convert('RGBA'), ov).convert('RGB')
def faixa_calma(im, tit, sub, k):  # legenda das referências: centralizada, entra devagar sobre uma sombra embaixo
    a = min(1, k * 2.5); ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    for i in range(200): d.line([(0, H - 200 + i), (W, H - 200 + i)], fill=(8, 5, 2, int(205 * (i / 200) ** 1.4 * a)))
    if tit: texto(d, (W / 2, H - 118 + (1 - a) * 20), tit, 58, '#ffd36b', borda=5)
    if sub: texto(d, (W / 2, H - 52 + (1 - a) * 20), sub, 30, '#fff4dc', borda=3, fonte=F2)
    if a < 1: ov.putalpha(ov.getchannel('A').point(lambda v: int(v * a)))
    return Image.alpha_composite(im.convert('RGBA'), ov).convert('RGB')
def deitado(c, src, lf, k, kg, soco, novo):
    z = zoom_em(c.get('z'), lf) if c.get('z') else (960, 540, 1.0)
    im = recortar(src, z[0], z[1], z[2] * soco, W, H)
    if c.get('gancho'):
        im = ImageEnhance.Brightness(im).enhance(.62); d = ImageDraw.Draw(im); e = entrada(kg, 3)
        texto(d, (W / 2 - (1 - e) * 900, H / 2 - 60), c['t'], 120, '#ffd36b', borda=9); texto(d, (W / 2 + (1 - e) * 900, H / 2 + 70), c['s'], 72, '#fff4dc', borda=7)
    elif c.get('t'):
        im = faixa_calma(im, c['t'], c.get('s'), kg * c['dur_g'] / 1.6) if c['parte'] == 'B' or c.get('calmo') else faixa_madeira(im, c['t'], c.get('s'), kg * c['dur_g'] / 1.6, max(0, (kg - .93) * 14) if c.get('ultimo_g') else 0)
    if c.get('selo'): selo_canto(im, c['selo'], W - 50, 46, 34)
    return im

# ---------- em pé ----------
BANDA = 400
FAIXA = Image.new('RGB', (W, BANDA), '#1c1108'); _d = ImageDraw.Draw(FAIXA)
for _y in range(BANDA): _d.line([(0, _y), (W, _y)], fill=(int(20 + 22 * _y / BANDA), int(12 + 14 * _y / BANDA), int(6 + 8 * _y / BANDA)))
_d.rectangle([0, BANDA - 10, W, BANDA - 5], fill='#a87a49'); _d.rectangle([0, BANDA - 5, W, BANDA], fill='#1c1108')
FY = 600
def empe(c, src, lf, k, kg, soco, novo):
    modo = c.get('v', 'caixa')
    if modo == 'crop':
        z = zoom_em(c['zv'], lf) if c.get('zv') else (focos(c['c'])[min(lf + c['ini'], len(focos(c['c'])) - 1)], 540, 1.0)
        im = Image.new('RGB', (W, H)); im.paste(FAIXA, (0, 0)); im.paste(recortar(src, z[0], z[1], z[2] * soco, W, H - BANDA), (0, BANDA))
    else:
        im = borrado(src); fw = int(W * min(1.0, .96 * soco)); fh = int(fw * 1080 / 1920); fr = src.resize((fw, fh), Image.BICUBIC)
        x, y = (W - fw) // 2, FY + (608 - fh) // 2; d = ImageDraw.Draw(im); d.rectangle([x - 8, y - 8, x + fw + 7, y + fh + 7], fill='#1c1108'); d.rectangle([x - 4, y - 4, x + fw + 3, y + fh + 3], fill='#a87a49')
        im.paste(fr, (x, y))
    d = ImageDraw.Draw(im); e = 1 if c.get('gancho') else entrada(kg * c['dur_g'] / 1.6)
    ty = (FY - 150) if modo == 'caixa' else 215
    if c.get('gancho'):
        texto(d, (W / 2, 160), c['t'], 86, '#ffd36b', borda=8); texto(d, (W / 2, 275), c['s'], 60, '#fff4dc', borda=6)
    elif c.get('t'):
        calmo = c['parte'] == 'B' or c.get('calmo')
        a = min(1, kg * c['dur_g'] / 1.6 * 2.5) if calmo else 1
        dx = 0 if calmo else (1 - e) * 700
        texto(d, (W / 2 - dx, ty + (1 - a) * 30), c['t'], 80 if not calmo else 70, '#ffd36b', borda=8)
        if c.get('s'): texto(d, (W / 2 + dx, (ty + 95 if modo != 'caixa' else FY + 608 + 90) + (1 - a) * 30), c['s'], 38, '#fff4dc', borda=5, fonte=F2 if calmo else F)
    if c.get('selo'):
        selo_canto(im, c['selo'], W - 60, FY - 80 if modo == 'caixa' else BANDA + 24, 34)
    return im

# ---------- cartelas ----------
def cartela_logo(k, lf):
    im = fundo_titulo(lf, .5); z = .9 + .1 * entrada(k, 3)
    logo(im, W / 2, H / 2 - (40 if DEITADO else 160), int((1080 if DEITADO else 980) * z)); d = ImageDraw.Draw(im)
    if k > .25: texto(d, (W / 2, H / 2 + (260 if DEITADO else 220)), 'O bolo, a vingança e o açaí de quarta', 40 if DEITADO else 36, '#fff4dc', borda=5, fonte=F2)
    return im
def cartela_c2(k, lf):
    im = MADEIRA.copy(); d = ImageDraw.Draw(im); z = 1 + .05 * k; cy = H / 2 - 40
    texto(d, (W / 2, cy - 60), 'CAMPANHA 2', int(130 * z), '#bfe4ff', sombra='#0c1420', borda=9)
    texto(d, (W / 2, cy + 80), 'VITÓRIA DA CONQUISTA', 64 if DEITADO else 56, '#ffffff', sombra='#0c1420', borda=7)
    if k > .25: texto(d, (W / 2, cy + 180), 'Um ano depois · a busca pelo Jorge', 36, '#e9c27a', borda=5, fonte=F2)
    return im
def cartela_final(k, lf):
    im = fundo_titulo(lf, .45); a = min(1, max(0, (k - .06) * 4)); d = ImageDraw.Draw(im)
    if DEITADO:
        logo(im, W / 2, 300, 1000)
        if a > 0:
            texto(d, (W / 2, 620), 'JOGUE AGORA', 110, '#ffd36b', borda=9)
            texto(d, (W / 2, 730), 'No celular e no PC', 46, '#fff4dc', borda=6, fonte=F2)
            texto(d, (W / 2, 830), 'Campanha 1 · Campanha 2 · Arena online · Fliperama · 42 histórias da turma', 30, '#e9c27a', borda=4, fonte=F2)
            texto(d, (W / 2, 960), 'Um jogo de Menezes, para a turma da resenha', 30, '#fff4dc', borda=4, fonte=F2)
    else:
        logo(im, W / 2, 560, 980)
        if a > 0:
            texto(d, (W / 2, 880), 'JOGUE AGORA', 110, '#ffd36b', borda=9)
            texto(d, (W / 2, 990), 'No celular e no PC', 46, '#fff4dc', borda=6, fonte=F2)
            y0 = 1090; f = F(44); w = f.getlength('LINK NA BIO') + 80; pulso = 1 + .05 * abs(((k * 8) % 2) - 1)
            ww, hh = w * pulso, 96 * pulso; d.rounded_rectangle([W / 2 - ww / 2, y0, W / 2 + ww / 2, y0 + hh], 22, fill='#1c1108'); d.rounded_rectangle([W / 2 - ww / 2 + 6, y0 + 6, W / 2 + ww / 2 - 6, y0 + hh - 6], 18, fill='#8fc46b')
            d.text((W / 2, y0 + hh / 2), 'LINK NA BIO', font=F(int(44 * pulso)), fill='#1c1108', anchor='mm')
            for i, s in enumerate(['Campanha 1 · Campanha 2', 'Arena online · Fliperama', '42 histórias da turma']): texto(d, (W / 2, 1290 + i * 52), s, 32, '#e9c27a', borda=4, fonte=F2)
            texto(d, (W / 2, 1500), 'Um jogo de Menezes, para a turma da resenha', 30, '#fff4dc', borda=4, fonte=F2)
    return im
CARTELAS = {'#logo': cartela_logo, '#c2': cartela_c2, '#final': cartela_final}

# ---------- legendas em grupo: a mesma legenda em cortes seguidos não entra de novo ----------
for j, c in enumerate(CORTES):
    g = j
    while g > 0 and c.get('t') and CORTES[g - 1].get('t') == c['t'] and CORTES[g - 1].get('s') == c.get('s'): g -= 1
    c['g0'] = CORTES[g]['t0']; fim = j
    while fim + 1 < len(CORTES) and c.get('t') and CORTES[fim + 1].get('t') == c['t'] and CORTES[fim + 1].get('s') == c.get('s'): fim += 1
    c['g1'] = CORTES[fim]['t1']; c['dur_g'] = c['g1'] - c['g0']; c['ultimo_g'] = True

saida = 'DaRoca-Trailer-2.mp4' if DEITADO else 'DaRoca-Trailer-2-Vertical.mp4'
proc = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-i', 'musica-v2.wav',
                         '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-c:a', 'aac', '-b:a', '256k', '-ar', '44100',
                         '-shortest', '-movflags', '+faststart', saida], stdin=subprocess.PIPE)
anterior = None; j_ant = -1; fim_ant = None
for f in range(NF):
    ts = f / FPS
    j = next((i for i, c in enumerate(CORTES) if c['t0'] <= ts < c['t1']), len(CORTES) - 1); c = CORTES[j]
    if j != j_ant: fim_ant = anterior; j_ant = j  # o último quadro do corte que acabou (para a fusão)
    k = (ts - c['t0']) / (c['t1'] - c['t0']); lf = int((ts - c['t0']) * FPS); kg = (ts - c['g0']) / max(.3, c['dur_g'])
    if c['c'] in CARTELAS: im = CARTELAS[c['c']](k, f)
    else:
        li = c['ini'] + lf; src, _ = quadro(c['c'], li)
        soco = 1 + (.05 if c['parte'] == 'A' and not c.get('cont') and not c.get('calmo') else 0) * max(0, 1 - lf / 6)
        im = (deitado if DEITADO else empe)(c, src, li if c.get('z') or c.get('zv') else lf, k, kg, soco, lf == 0)
    # transições: flash creme na ação, clarão na virada da música, fusão suave entre as referências
    virada = c['parte'] == 'B' and j > 0 and CORTES[j - 1]['parte'] == 'A'
    if c['parte'] == 'A' and lf < 3 and f > 0 and not c.get('cont'): im = Image.blend(im, Image.new('RGB', (W, H), '#fff6dc'), .45 * (1 - lf / 3))
    elif virada and lf < 12: im = Image.blend(im, Image.new('RGB', (W, H), '#fffbe8'), .85 * (1 - lf / 12))
    elif c['parte'] == 'B' and lf < 8 and fim_ant is not None: im = Image.blend(fim_ant, im, (lf + 1) / 9)
    if TOTAL - ts < 1.6: im = Image.blend(Image.new('RGB', (W, H)), im, max(0, (TOTAL - ts) / 1.6))
    if ts < .25: im = Image.blend(Image.new('RGB', (W, H)), im, ts / .25)
    anterior = im
    proc.stdin.write(im.tobytes())
    if f % 300 == 0: print(f'{ts:5.1f} s', c['c'], flush=True)
proc.stdin.close(); proc.wait(); print('ok', saida)
