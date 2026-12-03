# Mede a vogal de um trecho da narração, para conferir "ô" fechado contra "ó" aberto.
# Eu não ouço áudio: a conferência é pelo primeiro formante (F1) da vogal tônica.
#   "ô" fechado (contrôle, o certo) : F1 entre 400 e 460 Hz
#   "ó" aberto (o erro do bloco 03) : F1 entre 520 e 590 Hz
# O início e o fim da palavra vêm de uma transcrição com tempo por palavra
# (whisper-1, response_format=verbose_json, timestamp_granularities[]=word).
#
# uso: python3 mede-vogal.py arquivo.mp3 inicio fim
#      uma linha a cada 10 ms: energia, F0 e os formantes F1 F2 F3 (LPC de ordem 12)
import sys, subprocess, numpy as np
def carrega(arq, sr=11025):
    raw = subprocess.run(["ffmpeg","-v","error","-i",arq,"-ac","1","-ar",str(sr),"-f","f32le","-"],capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64), sr
def lpc(x, p):
    r = np.correlate(x, x, "full")[len(x)-1:len(x)+p]
    a = np.zeros(p+1); a[0] = 1; e = r[0] + 1e-9
    for i in range(1, p+1):
        k = -(r[i] + np.dot(a[1:i], r[i-1:0:-1])) / e
        a[1:i+1] = a[1:i+1] + k * np.concatenate((a[i-1:0:-1], [1]))
        e *= (1 - k*k)
    return a
def formantes(q, sr):
    q = np.append(q[0], q[1:] - 0.97*q[:-1]) * np.hamming(len(q))
    a = lpc(q, 12)
    rts = [r for r in np.roots(a) if r.imag > 0.01]
    fs = sorted((np.angle(r)*sr/(2*np.pi), -sr/np.pi*np.log(abs(r))) for r in rts)
    return [f for f, bw in fs if 180 < f < 4000 and bw < 500]
def f0(q, sr):
    q = q - q.mean(); c = np.correlate(q, q, "full")[len(q)-1:]
    lo, hi = int(sr/300), int(sr/70)
    if c[0] <= 0: return 0
    i = lo + np.argmax(c[lo:hi])
    return sr/i if c[i]/c[0] > 0.45 else 0
arq, t0, t1 = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
x, sr = carrega(arq); n = int(0.030*sr); passo = int(0.010*sr)
emax = max(np.sqrt(np.mean(x[i:i+n]**2)) for i in range(0, len(x)-n, passo))
for i in range(int(t0*sr), int(t1*sr), passo):
    q = x[i:i+n]; e = np.sqrt(np.mean(q**2))/emax
    fm = formantes(q, sr) if e > 0.05 else []
    print(f"{i/sr:5.2f}  e={e:4.2f} {'#'*int(e*30):30s} f0={f0(q,sr):4.0f}  F={' '.join(f'{f:4.0f}' for f in fm[:3])}")
