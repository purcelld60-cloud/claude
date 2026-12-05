# Trilha do trailer 2 (musica-v2.wav).
# Parte A, a ação: o baião de musica.py (128 bpm). Intro (4 compassos), as 3 primeiras frases do groove (12) e a pausa com a subida (2).
# Parte B, as referências: o último refrão de "Pra Sempre a Turma" (a música dos créditos, 74 bpm, um tom acima) até o acorde final.
# Uso: python3 musica_v2.py [musica.wav] [pra-sempre.wav]
#   musica.wav sai de "python3 musica.py"; pra-sempre.wav sai de "node gravar-creditos.js" (grava a música tocando no jogo).
import sys, wave, json
import numpy as np
SR = 44100
BAR_A = 4 * 60 / 128            # 1,875 s
BAR_B = 8 * 60 / 74 / 2         # 3,243 s (8 colcheias)
REFRAO3 = 40 * BAR_B            # intro 4 + verso 8 + refrão 8 + verso 8 + refrão 8 + ponte 4 compassos

def ler(p):
    w = wave.open(p); n = w.getnframes(); a = np.frombuffer(w.readframes(n), dtype=np.int16).reshape(-1, w.getnchannels()).astype(np.float64) / 32768
    if w.getframerate() != SR: raise SystemExit(p + ': precisa ser 44100 Hz (converta com ffmpeg -ar 44100)')
    return a if a.shape[1] == 2 else np.repeat(a, 2, 1)
def rms(x): return float(np.sqrt((x ** 2).mean()))
def emendar(a, b, ms=25):  # junta dois trechos com uma transição curtinha (sem estalo)
    n = int(SR * ms / 1000); r = np.linspace(0, 1, n)[:, None]
    return np.concatenate([a[:-n], a[-n:] * (1 - r) + b[:n] * r, b[n:]])

baiao = ler(sys.argv[1] if len(sys.argv) > 1 else 'musica.wav')
turma = ler(sys.argv[2] if len(sys.argv) > 2 else 'pra-sempre.wav')
c = lambda bars: int(round(bars * BAR_A * SR))
A = emendar(baiao[:c(16)], baiao[c(20):c(22)])

# acha a cabeça do último refrão: o maior salto de energia perto do tempo esperado (o bumbo e o prato entram juntos)
m = turma.mean(1); win = int(.01 * SR); t0 = int((REFRAO3 - .35) * SR)
e = np.array([rms(m[t0 + i * win:t0 + (i + 1) * win]) for i in range(70)])
salto = int(np.argmax(e[1:] - e[:-1])) + 1; inicio = t0 + salto * win - int(.004 * SR)
B = turma[inicio:]
fim = len(B) - 1
while fim > 0 and np.abs(B[fim]).max() < 1e-3: fim -= 1
B = B[:fim + int(.05 * SR)]
B[:int(.004 * SR)] *= np.linspace(0, 1, int(.004 * SR))[:, None]
B *= rms(A[c(4):c(16)]) / rms(B[:int(8 * BAR_B * SR)]) * .97  # mesmo volume do groove

saida = np.concatenate([A, B]); pico = np.abs(saida).max()
if pico > .98: saida *= .98 / pico
w = wave.open('musica-v2.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.clip(saida, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
info = {'parteA': len(A) / SR, 'parteB': len(B) / SR, 'total': len(saida) / SR, 'barA': BAR_A, 'barB': BAR_B, 'refrao3_na_gravacao': inicio / SR}
json.dump(info, open('musica-v2.json', 'w'), indent=1); print(info)
