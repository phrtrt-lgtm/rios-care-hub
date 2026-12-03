# Estende a trilha repetindo um trecho dela, para o vídeo poder passar dos 80 s da música original.
#
#   python3 motion/video-limpeza/audio/estende-trilha.py [segundos a acrescentar, padrão 9.6] [batida em segundos, padrão 0.6]
#
# Lê audio/trilha.mp3 (o original, que não muda) e grava audio/trilha-estendida.mp3.
# A emenda é escolhida por medida: procura, na parte calma da música (antes da virada dos 55 s),
# o par de instantes mais parecidos entre si a uma distância próxima da pedida e volta de um
# para o outro com uma fusão curta. O trecho entre os dois toca duas vezes.
# A distância entre os dois é sempre um número inteiro de batidas (a trilha tem 100 batidas por
# minuto, 0,6 s cada): fora disso a batida dá um soluço na emenda, mesmo com o som parecido.
import os
import subprocess
import sys

import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
SR = 44100
PEDIDO = float(sys.argv[1]) if len(sys.argv) > 1 else 9.6
BATIDA = float(sys.argv[2]) if len(sys.argv) > 2 else 0.6
ORIGEM, SAIDA = os.path.join(AQUI, "trilha.mp3"), os.path.join(AQUI, "trilha-estendida.mp3")

raw = subprocess.run(["ffmpeg", "-v", "error", "-i", ORIGEM, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
x = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)
mono = x.mean(axis=1)

# espectro em janelas de 46 ms, um quadro a cada 11,6 ms, em 48 faixas de frequência (escala logarítmica)
JAN, PASSO = 2048, 512
n = (len(mono) - JAN) // PASSO
jan = np.hanning(JAN)
esp = np.abs(np.fft.rfft(np.stack([mono[i * PASSO:i * PASSO + JAN] * jan for i in range(n)]), axis=1))
freq = np.fft.rfftfreq(JAN, 1 / SR)
bordas = np.geomspace(60, 9000, 49)
faixas = np.stack([esp[:, (freq >= a) & (freq < b)].sum(axis=1) for a, b in zip(bordas[:-1], bordas[1:])], axis=1)
faixas = np.log1p(faixas * 30)
qps = SR / PASSO                                    # quadros por segundo


def parecido(a, b, larg):
    """Semelhança (cosseno) entre os trechos de `larg` quadros que começam em a e em b."""
    u, v = faixas[a:a + larg].ravel(), faixas[b:b + larg].ravel()
    return float(u @ v / (np.linalg.norm(u) * np.linalg.norm(v) + 1e-9))


larg = round(1.5 * qps)                             # compara um segundo e meio de música em volta da emenda
melhor = (-1, 0, 0)
for volta in [k * BATIDA for k in range(1, 200) if abs(k * BATIDA - PEDIDO) <= 1.5]:   # distância: número inteiro de batidas
    dq = round(volta * qps)
    for a in range(round(12 * qps), round(50 * qps) - dq, 1):               # só na parte calma
        s = parecido(a - larg // 2, a + dq - larg // 2, larg)
        if s > melhor[0]:
            melhor = (s, a, dq)
s, a, dq = melhor
ia = a * PASSO + JAN // 2                                                     # amostras: ia = ponto de volta, ib = ponto de saída
ib = ia + round(dq / qps / BATIDA) * round(BATIDA * SR)                       # exatamente um número inteiro de batidas depois

# ajuste fino: desloca ib até 4 ms para as ondas casarem (correlação), e funde em 60 ms
busca, meio = round(0.004 * SR), round(0.03 * SR)
ref = mono[ia - 2048:ia + 2048]
cor = [float(ref @ mono[ib + d - 2048:ib + d + 2048]) for d in range(-busca, busca)]
ib += int(np.argmax(cor)) - busca
t = np.linspace(0, 1, 2 * meio)[:, None]
fusao = x[ib - meio:ib + meio] * np.cos(t * np.pi / 2) + x[ia - meio:ia + meio] * np.sin(t * np.pi / 2)
y = np.concatenate([x[:ib - meio], fusao, x[ia + meio:]])

p = subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "libmp3lame", "-b:a", "192k", SAIDA],
                   input=y.astype(np.float32).tobytes())
print(f"semelhança na emenda: {s:.3f} (1 = igual)")
print(f"o trecho de {ia / SR:.2f} s a {ib / SR:.2f} s toca duas vezes: +{(ib - ia) / SR:.2f} s; a emenda fica em {ib / SR:.2f} s")
print(f"duração: {len(x) / SR:.2f} s -> {len(y) / SR:.2f} s  {SAIDA}")
