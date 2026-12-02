import sys, subprocess, numpy as np
LIM = 0.30
def carrega(arq, sr=32000):
    raw = subprocess.run(["ffmpeg","-v","error","-i",arq,"-ac","1","-ar",str(sr),"-f","f32le","-"],capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32), sr
def fricativas(arq):
    x, sr = carrega(arq)
    n, passo = 640, 160   # 20 ms, passo 5 ms
    jan = np.hanning(n)
    f = np.fft.rfftfreq(n, 1/sr)
    quadros = []
    for i in range(0, len(x)-n, passo):
        e = np.abs(np.fft.rfft(x[i:i+n]*jan))**2
        tot = e.sum()+1e-12
        hf = e[f>=2000].sum()
        quadros.append((i/sr, tot, hf/tot, e))
    emax = max(q[1] for q in quadros)
    segs, cur = [], []
    for t, tot, r, e in quadros:
        if r > LIM and tot > emax*0.0008:
            cur.append((t, e))
        else:
            if len(cur) >= 6: segs.append(cur)
            cur = []
    out = []
    for s in segs:
        e = np.mean([q[1] for q in s], axis=0)
        m = (f>=1500)&(f<=14000)
        cent = (f[m]*e[m]).sum()/e[m].sum()
        baixo = e[(f>=2000)&(f<5000)].sum(); alto = e[(f>=5000)&(f<=12000)].sum()
        out.append((s[0][0], s[-1][0]-s[0][0]+0.02, cent, f[m][np.argmax(e[m])], baixo/(baixo+alto)))
    return out
for arq in sys.argv[1:]:
    print(arq)
    for t, d, c, pk, rb in fricativas(arq):
        print(f"  {t:5.2f}s  {d*1000:4.0f} ms  centro {c:5.0f} Hz  pico {pk:5.0f} Hz  parte 2-5k {rb:.2f}")
