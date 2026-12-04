# Fotos de divulgação do Da Roça Adventure, tiradas dos quadros do trailer 2 (captura-v2.js).
# Uso: python3 fotos_v2.py   -> pasta fotos-v2/ com:
#   capturas/   telas limpas em 1920x1080 (para loja, site e imprensa)
#   posts/      quadrados 1080x1080 (feed do Instagram, Facebook, WhatsApp)
#   stories/    em pé 1080x1920 (stories, status, TikTok)
#   capa-1920x1080.png (banner e capa de vídeo) e miniatura-youtube-1280x720.png
import os, glob
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance

Q = os.environ.get('QUADROS', 'quadros-v2')
AQUI = os.path.dirname(os.path.abspath(__file__))
FONTE = os.path.join(AQUI, '..', '..', 'dist', 'assets', 'pixel.ttf')
FONTE2 = os.path.join(AQUI, '..', '..', 'dist', 'assets', 'space.ttf')
F = lambda s: ImageFont.truetype(FONTE, s)
F2 = lambda s: ImageFont.truetype(FONTE2, s)
OUT = 'fotos-v2'
for d in ['capturas', 'posts', 'stories']: os.makedirs(os.path.join(OUT, d), exist_ok=True)
LOGO = Image.open(os.path.join(Q, 'logo.png')).convert('RGBA'); LOGO = LOGO.crop(LOGO.getbbox())

def quadro(cena, i):
    l = sorted(glob.glob(os.path.join(Q, cena, '*.jpg')))
    if not l: raise SystemExit('faltam os quadros de ' + cena)
    return Image.open(l[max(0, min(len(l) - 1, i))]).convert('RGB')
def texto(d, xy, s, tam, cor, borda=6, sombra='#1c1108', anc='mm', fonte=F, largura=None):
    f = fonte(tam); x, y = xy
    while largura and f.getlength(s) > largura and tam > 16: tam -= 2; f = fonte(tam)
    d.text((x, y + borda), s, font=f, fill=sombra, anchor=anc, stroke_width=borda, stroke_fill=sombra)
    d.text((x, y), s, font=f, fill=cor, anchor=anc, stroke_width=borda, stroke_fill=sombra)
def logo(im, cx, cy, larg):
    h = int(larg * LOGO.height / LOGO.width); lg = LOGO.resize((larg, h), Image.NEAREST); im.paste(lg, (int(cx - larg / 2), int(cy - h / 2)), lg)
def moldura(im, foto, x, y, w, h, borda=8):  # foto com a moldura de madeira do jogo
    d = ImageDraw.Draw(im); d.rectangle([x - borda - 4, y - borda - 4, x + w + borda + 3, y + h + borda + 3], fill='#1c1108')
    d.rectangle([x - borda, y - borda, x + w + borda - 1, y + h + borda - 1], fill='#a87a49'); d.rectangle([x - 3, y - 3, x + w + 2, y + h + 2], fill='#1c1108')
    im.paste(foto.resize((w, h), Image.LANCZOS), (x, y))
def recorte(src, w, h, cx=960, cy=540, esc=1.0):  # pedaço do quadro na proporção w:h
    ch = 1080 / esc; cw = ch * w / h
    if cw > 1920: cw = 1920; ch = cw * h / w
    cx = max(cw / 2, min(1920 - cw / 2, cx)); cy = max(ch / 2, min(1080 - ch / 2, cy))
    return src.crop((int(cx - cw / 2), int(cy - ch / 2), int(cx + cw / 2), int(cy + ch / 2))).resize((w, h), Image.LANCZOS)
def fundo(src, w, h, luz=.4, raio=14):
    return ImageEnhance.Brightness(recorte(src, w, h).filter(ImageFilter.GaussianBlur(raio))).enhance(luz)
def madeira(w, h):
    im = Image.new('RGB', (w, h), '#2a1a0e'); d = ImageDraw.Draw(im)
    for y in range(0, h, 36):
        c = (58 + (y // 36 % 3) * 6, 38 + (y // 36 % 3) * 4, 22); d.rectangle([0, y, w, y + 33], fill=c); d.rectangle([0, y + 33, w, y + 35], fill='#1a0f07')
        for x in range((y * 37) % 200, w, 260): d.rectangle([x, y + 12, x + 60, y + 14], fill=(c[0] - 10, c[1] - 7, c[2] - 4))
    return im
def botao(d, cx, y, s, tam=40, cor='#8fc46b'):
    f = F(tam); w = f.getlength(s) + 80; h = tam + 52
    d.rounded_rectangle([cx - w / 2, y, cx + w / 2, y + h], 20, fill='#1c1108'); d.rounded_rectangle([cx - w / 2 + 6, y + 6, cx + w / 2 - 6, y + h - 6], 16, fill=cor)
    d.text((cx, y + h / 2), s, font=f, fill='#1c1108', anchor='mm')

# ---------- telas limpas ----------
TELAS = [('01-roca', 'roca', 45), ('02-chefe-marco', 'chefe_marco', 28), ('03-chefe-nicolas', 'chefe_nicolas', 40), ('04-chefe-reeis', 'chefe_reeisBoss', 44),
         ('05-chefe-rabiscao', 'chefe_giant', 44), ('06-baile-ollyan', 'ollyan', 96), ('07-mapa-carro-a-gas', 'mapa_c1', 40), ('08-jorge', 'jorge_anime', 25),
         ('09-conquista', 'c2_cidade', 14), ('10-vilao-tonhao', 'vilao_tonhao', 8), ('11-referencia-rato', 'ref_rato', 210), ('12-referencia-opesty', 'ref_opesty', 200),
         ('13-botao-referencia', 'ref_botao', 50), ('14-creditos-turma', 'creditos_fim', 220), ('15-mapa-conquista', 'mapa_c2', 10), ('16-perseguicao-br116', 'c2_luta_tonhao', 30)]
for nome, cena, i in TELAS: quadro(cena, i).save(os.path.join(OUT, 'capturas', nome + '.png'), optimize=True)

# ---------- posts quadrados ----------
POSTS = [('01-jogue-agora', 'roca', 45, 'JOGUE AGORA', 'No celular e no PC', 960, 600, 1.25),
         ('02-dez-chefes', 'chefe_marco', 28, '10 CHEFES', 'Cada um com seus golpes', 960, 560, 1.15),
         ('03-baile-ollyan', 'ollyan', 96, 'O BAILE DO OLLYAN', 'O teto vai abrir', 960, 560, 1.0),
         ('04-campanha-2', 'c2_cidade', 14, 'CAMPANHA 2', 'Vitória da Conquista', 960, 540, 1.0),
         ('05-historias-da-turma', 'ref_rato', 210, '42 HISTÓRIAS DA TURMA', 'Toque em REFERÊNCIA e veja como cada piada nasceu', 960, 540, 1.0),
         ('06-carro-a-gas', 'mapa_c1', 40, 'VOE DE CARRO A GÁS', 'A cidade inteira no mapa', 960, 540, 1.0)]
for nome, cena, i, tit, sub, cx, cy, esc in POSTS:
    src = quadro(cena, i); im = madeira(1080, 1080); d = ImageDraw.Draw(im)
    moldura(im, recorte(src, 1000, 640, cx, cy, esc), 40, 150, 1000, 640)
    logo(im, 540, 76, 300)
    texto(d, (540, 880), tit, 74, '#ffd36b', borda=7, largura=1000)
    texto(d, (540, 975), sub, 32, '#fff4dc', borda=4, fonte=F2, largura=1000)
    im.save(os.path.join(OUT, 'posts', nome + '-1080x1080.png'), optimize=True)

# ---------- stories ----------
def story(nome, fotos, tit, sub, rodape):
    src0 = quadro(*fotos[0][:2]); im = fundo(src0, 1080, 1920, .35); d = ImageDraw.Draw(im)
    logo(im, 540, 210, 900)
    texto(d, (540, 440), tit, 78, '#ffd36b', borda=8, largura=1000)
    texto(d, (540, 530), sub, 36, '#fff4dc', borda=5, fonte=F2, largura=1000)
    y = 620
    for cena, i, cx, cy, esc in fotos: moldura(im, recorte(quadro(cena, i), 960, 400, cx, cy, esc), 60, y, 960, 400); y += 440
    botao(d, 540, y + 20, 'LINK NA BIO', 44)
    texto(d, (540, y + 160), rodape, 30, '#e9c27a', borda=4, fonte=F2, largura=1000)
    im.save(os.path.join(OUT, 'stories', nome + '-1080x1920.png'), optimize=True)
story('01-jogue-agora', [('roca', 45, 960, 560, 1.3), ('chefe_marco', 28, 960, 560, 1.2), ('ollyan', 96, 960, 560, 1.0)],
      'JOGUE AGORA', 'Uma aventura cultivada em Itabuna', 'Campanha 1 · Campanha 2 · Arena online · Fliperama')
story('02-historias-da-turma', [('ref_botao', 50, 640, 715, 2.0), ('ref_rato', 210, 960, 540, 1.0), ('creditos_fim', 220, 960, 540, 1.0)],
      '42 HISTÓRIAS DA TURMA', 'Toque em REFERÊNCIA durante a conversa', 'Cada piada tem uma cutscene de como nasceu')
story('03-campanha-2', [('c2_cidade', 14, 960, 520, 1.1), ('vilao_tonhao', 8, 960, 540, 1.0), ('c2_luta_tonhao', 30, 960, 600, 1.2)],
      'CAMPANHA 2', 'Vitória da Conquista · a busca pelo Jorge', '8 vilões novos · táxi pela cidade · perseguição na BR-116')

# ---------- capa e miniatura ----------
capa = ImageEnhance.Brightness(quadro('titulo', 60)).enhance(.55).filter(ImageFilter.GaussianBlur(3)); d = ImageDraw.Draw(capa)
logo(capa, 960, 230, 1000)
for k, (cena, i, cx, cy, esc) in enumerate([('chefe_marco', 28, 960, 560, 1.2), ('ollyan', 96, 960, 560, 1.0), ('ref_rato', 210, 960, 540, 1.0)]):
    moldura(capa, recorte(quadro(cena, i), 540, 304, cx, cy, esc), 90 + k * 600, 470, 540, 304)
texto(d, (960, 880), 'JOGUE AGORA', 96, '#ffd36b', borda=9)
texto(d, (960, 985), 'No celular e no PC · Campanha 1 e 2 · Arena online · Fliperama', 34, '#fff4dc', borda=5, fonte=F2)
capa.save(os.path.join(OUT, 'capa-1920x1080.png'), optimize=True)

mini = recorte(quadro('chefe_nicolas', 40), 1280, 720, 960, 600, 1.2); mini = ImageEnhance.Brightness(mini).enhance(.75); d = ImageDraw.Draw(mini)
logo(mini, 640, 210, 820)
texto(d, (640, 470), 'TRAILER 2', 120, '#ffd36b', borda=10)
texto(d, (640, 590), 'Referências, créditos da turma e muito mais', 34, '#fff4dc', borda=5, fonte=F2)
mini.save(os.path.join(OUT, 'miniatura-youtube-1280x720.png'), optimize=True)
print('fotos em', OUT, sum(len(f) for _, _, f in os.walk(OUT)), 'arquivos')
