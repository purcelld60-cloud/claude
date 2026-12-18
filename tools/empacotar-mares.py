"""Gera Maré de Cacau em um único HTML jogável localmente."""
from base64 import b64encode
from pathlib import Path
from sys import argv
from zipfile import ZIP_DEFLATED, ZipFile
import re

DIST = Path(__file__).resolve().parents[1] / 'dist'
JOGO = DIST / 'mares'


def recurso(caminho, tipo):
    dados = b64encode(caminho.read_bytes()).decode('ascii')
    return f'data:{tipo};base64,{dados}'


def pagina():
    html = (JOGO / 'index.html').read_text(encoding='utf-8')
    css = (JOGO / 'mares.css').read_text(encoding='utf-8')
    css = css.replace('../assets/space.ttf', recurso(DIST / 'assets/space.ttf', 'font/ttf'))
    html = html.replace('<link rel="stylesheet" href="mares.css">', '<style>' + css + '</style>')

    def incluir(m):
        script = (JOGO / m[1]).read_text(encoding='utf-8')
        return '<script>' + script + '</script>'

    html = re.sub(r'<script src="([a-z]+\.js)"></script>', incluir, html)
    def imagem(m):
        img = JOGO / m[0]
        return recurso(img, 'image/' + img.suffix[1:])

    html = re.sub(r'[a-z]+\.(?:png|webp)\b', imagem, html)
    return html


def empacotar(destino):
    destino.parent.mkdir(parents=True, exist_ok=True)
    with ZipFile(destino, 'w', ZIP_DEFLATED) as pacote:
        pacote.writestr('Mare-de-Cacau.html', pagina())
        pacote.write(DIST / 'assets/licenses/SpaceGrotesk-OFL.txt', 'SpaceGrotesk-OFL.txt')
        pacote.writestr('Como jogar.txt', 'Extraia o ZIP e abra Mare-de-Cacau.html em um navegador moderno. '
                        'Jogue com o celular na horizontal ou com teclado e mouse. '
                        'O progresso fica no navegador e depende do local do arquivo. '
                        'A cópia offline e a versão da web têm salvamentos independentes.')


if __name__ == '__main__':
    empacotar(Path(argv[1] if len(argv) > 1 else 'Mare-de-Cacau.zip'))
