"""Monta o IPA isolado de testes usando só o contêiner WKWebView do projeto.

python3 empacotar-ios.py DaRoca.ipa jogo.zip Mare-de-Cacau.ipa
Origem do contêiner sem assinatura: ios-dev-b208 (native/ios/App/App.swift).
O conteúdo web dessa versão não é usado. A entrada jogo.zip vem de
tools/empacotar-mares.py. Não há publicação ou operação de assinatura.
"""
import hashlib
import plistlib
import struct
import sys
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

RAIZ = "Payload/DaRoca.app/"
EXECUTAVEL = "DaRoca"
SHA = "8b75b0ee822edf80b45175f435a484f0ecf8afa964c5fcf819f50d81634f193e"
RECURSOS = ("AppIcon60x60@2x.png", "AppIcon76x76@2x~ipad.png", "Assets.car", "PkgInfo")


def verificar(exe):
    if hashlib.sha256(exe).hexdigest() != SHA or b"daroca://jogo/index.html" not in exe:
        raise ValueError("Use o executável WKWebView do build 208")
    magic, cpu, _, tipo, comandos = struct.unpack_from("<5I", exe)
    if (magic, cpu, tipo) != (0xfeedfacf, 0x100000c, 2):
        raise ValueError("Esperado Mach-O executável arm64")
    offset = 32
    for _ in range(comandos):
        cmd, size = struct.unpack_from("<II", exe, offset)
        if cmd == 0x1d:
            raise ValueError("Assinatura presente no executável")
        offset += size


def recurso(ipa, nome, dados):
    item = ZipInfo(RAIZ + nome)
    item.create_system = 3
    item.external_attr = 0o100644 << 16
    ipa.writestr(item, dados, compress_type=ZIP_DEFLATED)


def montar(origem, jogo, destino):
    with ZipFile(origem) as base, ZipFile(jogo) as pacote:
        exe = base.read(RAIZ + EXECUTAVEL)
        verificar(exe)
        info = plistlib.loads(base.read(RAIZ + "Info.plist"))
        info.update(CFBundleIdentifier="com.daroca.mares.teste",
                    CFBundleDisplayName="Maré de Cacau", MinimumOSVersion="16.0")
        html = pacote.read("Mare-de-Cacau.html")
        if b'id="acaoToque"' not in html or b'<script src=' in html:
            raise ValueError("Use o HTML autônomo com os controles de toque")
        with ZipFile(destino, "w", compression=ZIP_DEFLATED) as ipa:
            for pasta in ("Payload/", RAIZ, RAIZ + "dist/"):
                ipa.mkdir(pasta, mode=0o755)
            binario = ZipInfo(RAIZ + EXECUTAVEL)
            binario.create_system = 3
            binario.external_attr = 0o100755 << 16
            ipa.writestr(binario, exe, compress_type=ZIP_DEFLATED)
            for item in RECURSOS:
                recurso(ipa, item, base.read(RAIZ + item))
            recurso(ipa, "Info.plist", plistlib.dumps(info, fmt=plistlib.FMT_BINARY))
            recurso(ipa, "dist/index.html", html)
            recurso(ipa, "dist/SpaceGrotesk-OFL.txt", pacote.read("SpaceGrotesk-OFL.txt"))
    with ZipFile(destino) as ipa:
        if ipa.testzip() or ipa.read(RAIZ + "dist/index.html") != html:
            raise ValueError("Conteúdo incorreto")
        if not (ipa.getinfo(RAIZ + EXECUTAVEL).external_attr >> 16) & 0o111:
            raise ValueError("Permissão de execução ausente")
        verificar(ipa.read(RAIZ + EXECUTAVEL))
    print("IPA arm64 sem assinatura •", info["CFBundleIdentifier"], "• HTML conferido")


if __name__ == "__main__":
    montar(*sys.argv[1:])
