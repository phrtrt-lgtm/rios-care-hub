# Montagem final do vídeo de treinamento da limpeza (vertical, 1080 x 1920, 25 quadros por segundo).
#
#   python3 motion/video-limpeza/montagem/monta.py [saida.mp4] [--sem-legenda]
#
# Junta os takes de vídeo (takes/take-NN.mp4), os quadros parados que não viram vídeo (quadros/),
# as interfaces (WhatsApp, selos, pontos de luz, avaliação), a legenda, a narração (audio/), a
# trilha (audio/trilha.mp3, se existir) e os efeitos (sintetizados aqui mesmo).
#
# A linha do tempo é a do animatic: sai da duração real de cada bloco de narração.
# De cada take de 5 s só entra um trecho: CLIPE diz de que ponto ele começa e em que velocidade.
import os
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

AQUI = os.path.dirname(os.path.abspath(__file__))
BASE = os.path.dirname(AQUI)
RAIZ = os.path.abspath(os.path.join(BASE, "..", ".."))
args = [a for a in sys.argv[1:] if not a.startswith("--")]
COM_LEGENDA = "--sem-legenda" not in sys.argv
SAIDA = args[0] if args else os.path.join(BASE, "video-limpeza.mp4" if COM_LEGENDA else "video-limpeza-sem-legenda.mp4")
L, A, FPS, K = 1080, 1920, 25, 1.5          # K: escala em relação ao animatic (720 x 1280)
PAUSA, ABRE, FECHA, VIRADA, FINAL = 0.45, 0.2, 1.0, 2.2, 6.5
SR = 48000

AZUL, TERRA, BRANCO = (27, 42, 94), (212, 106, 58), (255, 255, 255)


def E(v):
    return round(v * K)


def fonte(tam, peso="SemiBold"):
    for p in (f"/usr/share/fonts/opentype/inter/Inter-{peso}.otf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"):
        if os.path.exists(p):
            return ImageFont.truetype(p, E(tam))
    return ImageFont.load_default()


# bloco: (arquivo, duração de referência, legendas [(texto, início, fim)], cortes [(take, início)])
BLOCOS = [
    ("01a", 4.21, [("Você, da limpeza, é a linha de frente da nossa qualidade.", 0, 4.21)], [("01", 0)]),
    ("01b", 3.79, [("Avisou cedo, a gente resolve antes do próximo hóspede.", 0, 3.79)], [("02", 0)]),
    ("01c", 4.05, [("Ele sonhou com essa viagem:", 0, 1.95), ("vamos entregar boas lembranças.", 1.95, 4.05)], [("03", 0)]),
    ("02", 9.17, [("Chegou depois do checkout?", 0, 1.8), ("Antes de tocar em qualquer coisa, filme tudo:", 1.9, 5.15),
                  ("lixo, louça, mancha no sofá, ventilador quebrado.", 5.2, 9.17)],
     [("04", 0), ("06", 1.85), ("05a", 5.15), ("05b", 5.86), ("05c", 6.6), ("05d", 7.75)]),
    ("03", 8.88, [("Depois, teste tudo.", 0, 2.0), ("Luzes: uma lâmpada queimada.", 2.1, 4.45),
                  ("Controle: a TV não liga.", 4.5, 6.82), ("Gaveta: faltam talheres.", 6.85, 8.88)],
     [("07", 0), ("08", 4.5), ("09", 6.85)]),
    ("04", 5.25, [("Avise a equipe no WhatsApp e peça a reposição ao Kaique.", 0, 3.54), ("Sofá e ventilador também.", 3.56, 5.25)],
     [("10", 0), ("11", 3.55)]),
    ("05", 7.63, [("O Kaique chega com a sacola de finalização.", 0, 2.65), ("Troca a lâmpada, põe pilhas no controle", 2.72, 4.98),
                  ("e completa os talheres.", 5.04, 6.55), ("Resolvido!", 6.64, 7.63)],
     [("12", 0), ("13", 2.7), ("14", 3.85), ("15", 5.0), ("16", 6.55)]),
    ("06", 6.35, [("No banheiro, sifão vazando e vaso entupido.", 0, 3.4), ("Registre e chame o Gabriel, da manutenção.", 3.52, 6.35)],
     [("17", 0), ("18", 2.1), ("19", 3.45)]),
    ("07", 5.96, [("O Gabriel aciona o encanador.", 0, 1.95), ("Você recebe o profissional e segue a limpeza enquanto ele resolve.", 2.16, 5.96)],
     [("20", 0), ("21", 2.05), ("22", 4.6)]),
    (None, VIRADA, [], [("23", 0)]),   # a sala passa do antes para o depois, só com trilha
    ("09", 6.53, [("Revise cômodo por cômodo. Tudo certo?", 0, 2.9), ("Grave o vídeo de entrega, nos mesmos ângulos do começo.", 3.04, 6.53)],
     [("26", 0), ("27", 2.95)]),
    ("10", 5.07, [("E então eles chegam.", 0, 1.62), ("Tudo limpo, tudo funcionando, tudo no lugar.", 1.64, 5.07)],
     [("28", 0), ("29b", 3.0)]),
    (None, FINAL, [], [("30a", 0), ("30b", 0.9), ("31", 1.9)]),   # passa o tempo e a avaliação fecha o vídeo, sem locução
]

# take: (segundo do clipe em que o trecho começa, velocidade). Sem entrada aqui: (0, 1).
CLIPE = {
    "04": (0.3, 1.0), "06": (0.5, 1.0), "07": (0.2, 1.0),
    "08": (2.0, 1.25),      # aperta e olha para o controle
    "11": (0.0, 0.85),      # só o começo: no meio do clipe o rosto do Kaique oscila
    "12": (0.6, 1.2),       # a sacola passando de mão
    "13": (2.2, 1.0),       # o instante em que a lâmpada acende
    "14": (0.3, 1.0),       # as pilhas entrando (depois de 2,5 s o clipe muda de enquadramento)
    "15": (0.3, 1.0), "17": (0.0, 1.3), "18": (0.5, 1.0), "19": (0.3, 1.0),
    "20": (0.0, 1.4),       # ajeita os óculos e leva o celular ao ouvido
    "22": (0.5, 1.0), "27": (0.3, 1.0),
    "28": (0.4, 1.3),       # entram, param e sorriem
}
LABIAL = {"01", "03"}                      # boca sincronizada: sempre em velocidade 1, alinhada ao início da fala
PARADOS = {"05a", "05b", "05c", "05d", "23", "30a", "30b"}   # não viram vídeo: movimento feito aqui

AVALIACAO = "Nos sentimos em casa! Tudo impecável, organizado e preparado com muito carinho. Com certeza voltaremos!"
INTERFACE = {
    "01": ("nome", "Paulo · RIOS Hospedagens"),
    "06": ("rec", None), "27": ("rec", None),
    "07": ("rotulo", "Lâmpada queimada"), "08": ("rotulo", "Controle sem pilha"), "09": ("rotulo", "Faltam talheres"),
    "10": ("conversa", ("Equipe RIOS", ["Vídeo da chegada", "Lâmpada do quarto queimada", "Controle da TV sem pilha",
                                        "Faltam talheres", "Sofá manchado e ventilador quebrado", "@Kaique, consegue repor?"])),
    "11": ("resposta", "Kaique: Tô indo!"),
    "12": ("rotulo", "Sacola de finalização"),
    "13": ("feito", "Lâmpada trocada"), "14": ("feito", "Controle com pilhas"), "15": ("feito", "Talheres completos"), "16": ("feito", "Talheres completos"),
    "19": ("conversa", ("Gabriel · Manutenção", ["2 fotos", "Sifão da pia vazando e vaso entupido"])),
    "20": ("resposta", "Chamando: encanador"),
    "22": ("feito", "Sifão e vaso consertados"),
    # pontos de luz: o centro de cada cômodo no começo e no fim do trecho (a câmera gira em volta da maquete)
    "26": ("pontos", [((0.30, 0.35), (0.40, 0.34)), ((0.49, 0.33), (0.58, 0.33)), ((0.58, 0.43), (0.62, 0.41)), ((0.70, 0.48), (0.73, 0.48)),
                      ((0.33, 0.55), (0.31, 0.54)), ((0.57, 0.60), (0.54, 0.60)), ((0.80, 0.58), (0.78, 0.60)), ((0.88, 0.68), (0.84, 0.70))]),
    "31": ("avaliacao", AVALIACAO),
}


def duracao(arq):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", arq], capture_output=True, text=True)
    return float(r.stdout.strip())


def quadro(nome):
    im = Image.open(os.path.join(BASE, "quadros", f"take-{nome}.webp")).convert("RGB")
    esc = max(L * 1.08 / im.width, A * 1.08 / im.height)
    return im.resize((round(im.width * esc), round(im.height * esc)), Image.LANCZOS)


# ---------------------------------------------------------------- linha do tempo
trechos, legendas, audios, falas = [], [], [], []   # falas: (início, fim) de cada bloco narrado
inicio_fala = {}                                    # take com boca sincronizada -> início do áudio
t = ABRE
for arq, ref, subs, cortes in BLOCOS:
    if arq:
        caminho = os.path.join(BASE, "audio", f"narracao-{arq}.mp3")
        dur = duracao(caminho)
        audios.append((caminho, t))
        falas.append((t, t + dur))
        if cortes[0][0] in LABIAL:
            inicio_fala[cortes[0][0]] = t
    else:
        dur = ref
    k = dur / ref
    fim_bloco = t + dur + (PAUSA if arq else 0)
    for i, (take, ini) in enumerate(cortes):
        fim = t + cortes[i + 1][1] * k if i + 1 < len(cortes) else fim_bloco
        trechos.append((take, t + ini * k, fim))
    for texto, a, b in subs:
        legendas.append((texto, t + a * k, t + b * k))
    t = fim_bloco
TOTAL = t + FECHA
trechos[0] = (trechos[0][0], 0.0, trechos[0][2])
trechos[-1] = (trechos[-1][0], trechos[-1][1], TOTAL)
N = round(TOTAL * FPS)
print(f"duração total: {TOTAL:.2f} s, {len(trechos)} trechos, {N} quadros")

# ---------------------------------------------------------------- fontes de imagem
parados = {tk: quadro(tk) for tk in PARADOS}
parados["23a"] = quadro("23-antes")
TMP = os.path.join(AQUI, "_tmp")
JOIA = os.path.join(TMP, "joia")
if not os.path.isdir(JOIA):
    os.makedirs(JOIA)
    subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(RAIZ, "public", "paulo", "joia.mp4"), "-vf", f"fps={FPS}",
                    os.path.join(JOIA, "%03d.png")], check=True)
joia = sorted(os.listdir(JOIA))


class Leitor:
    """Lê um take quadro a quadro, já no tamanho e na taxa do vídeo final. Acabou o clipe, repete o último quadro."""

    def __init__(self, take, dur, atraso=0.0):
        arq = os.path.join(BASE, "takes", f"take-{take}.mp4")
        ini, vel = CLIPE.get(take, (0.0, 1.0))
        disp = duracao(arq) - ini - 0.08
        if take not in LABIAL and (dur - atraso) > disp * 1.0 / vel:
            vel = disp / (dur - atraso)        # trecho mais longo que o clipe: desacelera um pouco em vez de congelar
        self.atraso = round(atraso * FPS)
        vf = f"setpts=(PTS-STARTPTS)/{vel:.4f},fps={FPS},scale={L}:{A}:flags=lanczos"
        self.p = subprocess.Popen(["ffmpeg", "-v", "error", "-ss", f"{ini:.3f}", "-i", arq, "-an", "-vf", vf, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                                  stdout=subprocess.PIPE)
        self.ult = None
        self.n = 0
        self.vel = vel

    def prox(self):
        self.n += 1
        if self.ult is None or self.n > self.atraso + 1:
            b = self.p.stdout.read(L * A * 3)
            if len(b) == L * A * 3:
                self.ult = Image.frombytes("RGB", (L, A), b)
        return self.ult.copy()

    def fecha(self):
        self.p.kill()
        self.p.wait()


def recorte(im, prog, sentido, forca=0.08):
    """Aproximação lenta (ou recuo) sobre um quadro parado."""
    z = 1.0 + forca * (prog if sentido else 1 - prog)
    w = im.width / z
    h = w * A / L
    if h > im.height:
        h = im.height
        w = h * L / A
    x, y = (im.width - w) / 2, (im.height - h) / 2
    return im.resize((L, A), Image.BICUBIC, box=(x, y, x + w, y + h))


# ---------------------------------------------------------------- interfaces
def caixa(d, xy, texto, f, fundo, cor=BRANCO, pad=(16, 9), raio=14, ancora="la"):
    x, y = xy
    pad = (E(pad[0]), E(pad[1]))
    l, tp, r, b = d.textbbox((0, 0), texto, font=f)
    w, h = r - l + 2 * pad[0], b - tp + 2 * pad[1]
    if ancora[0] == "m":
        x -= w // 2
    elif ancora[0] == "r":
        x -= w
    d.rounded_rectangle((x, y, x + w, y + h), E(raio), fill=fundo)
    d.text((x + pad[0], y + pad[1] - tp), texto, font=f, fill=cor)
    return w, h


def quebra(d, texto, f, larg):
    linhas, atual = [], ""
    for p in texto.split():
        tenta = (atual + " " + p).strip()
        if d.textlength(tenta, font=f) <= larg:
            atual = tenta
        else:
            linhas.append(atual)
            atual = p
    return linhas + [atual]


def suave(x):
    x = min(1.0, max(0.0, x))
    return x * x * (3 - 2 * x)


eventos = []        # (tempo, tipo, índice) para os efeitos sonoros
vistos = set()


def marca(chave, tt, tipo, i=0):
    if chave not in vistos:
        vistos.add(chave)
        eventos.append((tt, tipo, i))


F = {n: fonte(*a) for n, a in {"nome": (26,), "rot": (30,), "feito": (30, "Bold"), "resp": (30,), "rec": (30, "Bold"), "tit": (24, "Bold"),
                               "msg": (23, "Medium"), "aval": (30, "Medium"), "leg": (38,)}.items()}
F_ESTRELA = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", E(46))


def interface(take, prog, seg, tt):
    """Camada RGBA com a interface do take. prog = 0..1 dentro do trecho; seg = segundos desde o início do trecho."""
    cam = Image.new("RGBA", (L, A), (0, 0, 0, 0))
    if take not in INTERFACE:
        return cam
    tipo, dado = INTERFACE[take]
    d = ImageDraw.Draw(cam)
    entra = suave(seg / 0.25)                       # tudo entra em um quarto de segundo
    sobe = round((1 - entra) * E(18))
    if tipo == "nome":
        caixa(d, (E(40), A - E(430) + sobe), dado, F["nome"], AZUL + (235,))
    elif tipo == "rotulo":
        caixa(d, (L // 2, E(120) - sobe), dado, F["rot"], TERRA + (240,), ancora="ma")
    elif tipo == "feito":
        caixa(d, (L // 2, E(120) - sobe), "✓  " + dado, F["feito"], (46, 140, 87, 240), ancora="ma")
        if take != "16":
            marca(("feito", take), tt, "nota", {"13": 0, "14": 1, "15": 2}.get(take, 2))
        if take == "22":
            marca(("ok", take), tt, "ok")
    elif tipo == "resposta":
        caixa(d, (L - E(40), E(130) - sobe), dado, F["resp"], (37, 150, 90, 240), ancora="ra", raio=22)
        marca(("resp", take), tt, "pop")
    elif tipo == "rec":
        if int(seg * 2) % 2 == 0:
            d.ellipse((E(50), E(116), E(78), E(144)), fill=(220, 40, 40, 255))
        d.text((E(92), E(112)), f"REC  00:{int(seg) + 1:02d}", font=F["rec"], fill=BRANCO, stroke_width=E(2), stroke_fill=(0, 0, 0, 120))
    elif tipo == "conversa":
        titulo, linhas = dado
        x0, y0, w = (L - E(520)) // 2, E(110), E(520)
        n = max(1, round(len(linhas) * min(1, prog * 1.6 + 0.2)))
        h = E(82) + E(52) * len(linhas)
        d.rounded_rectangle((x0, y0, x0 + w, y0 + h), E(22), fill=(236, 229, 221, 245))
        d.rounded_rectangle((x0, y0, x0 + w, y0 + E(58)), E(22), fill=(7, 94, 84, 255))
        d.rectangle((x0, y0 + E(36), x0 + w, y0 + E(58)), fill=(7, 94, 84, 255))
        d.text((x0 + E(20), y0 + E(14)), titulo, font=F["tit"], fill=BRANCO)
        for i, ln in enumerate(linhas[:n]):
            caixa(d, (x0 + w - E(16), y0 + E(72) + E(52) * i), ln, F["msg"], (220, 248, 198, 255), cor=(30, 40, 30), pad=(12, 7), raio=10, ancora="ra")
            marca(("msg", take, i), tt, "pop")
    elif tipo == "pontos":
        n = max(1, round(len(dado) * min(1, prog * 1.2 + 0.1)))
        brilho = Image.new("RGBA", (L, A), (0, 0, 0, 0))
        db = ImageDraw.Draw(brilho)
        for i, ((ax, ay), (bx, by)) in enumerate(dado[:n]):
            x, y = (ax + (bx - ax) * prog) * L, (ay + (by - ay) * prog) * A
            db.ellipse((x - E(34), y - E(34), x + E(34), y + E(34)), fill=(255, 214, 120, 150))
            db.ellipse((x - E(12), y - E(12), x + E(12), y + E(12)), fill=(255, 250, 225, 255))
            marca(("ponto", i), tt, "nota", i)
        cam = Image.alpha_composite(cam, brilho.filter(ImageFilter.GaussianBlur(E(6))))
    elif tipo == "avaliacao":
        linhas = quebra(d, "“" + dado + "”", F["aval"], E(520))
        w, h = E(600), E(150) + E(42) * len(linhas)
        x0, y0 = (L - w) // 2, E(150) - sobe
        d.rounded_rectangle((x0, y0, x0 + w, y0 + h), E(26), fill=(255, 255, 255, 245))
        n = max(1, round(5 * min(1, prog * 2.5 + 0.1)))
        for i in range(5):
            d.text((x0 + E(40) + E(56) * i, y0 + E(26)), "★", font=F_ESTRELA, fill=(245, 180, 40, 255) if i < n else (215, 215, 215, 255))
            if i < n:
                marca(("estrela", i), tt, "nota", i)
        for i, ln in enumerate(linhas):
            d.text((x0 + E(40), y0 + E(104) + E(42) * i), ln, font=F["aval"], fill=(40, 44, 60, 255))
    if entra < 1 and tipo not in ("pontos", "rec"):
        cam.putalpha(cam.getchannel("A").point(lambda v: round(v * entra)))
    return cam


def legenda(d, texto):
    """Legenda em até três linhas, no terço de baixo do quadro em pé."""
    linhas = quebra(d, texto, F["leg"], L - E(130))
    alt = E(54)
    y0 = A - E(300) - alt * len(linhas) // 2
    larg = max(d.textlength(ln, font=F["leg"]) for ln in linhas)
    d.rounded_rectangle(((L - larg) / 2 - E(24), y0 - E(14), (L + larg) / 2 + E(24), y0 + alt * len(linhas) + E(10)), E(18), fill=(12, 18, 40, 200))
    for k, ln in enumerate(linhas):
        d.text((L // 2, y0 + alt * k + alt // 2 - E(2)), ln, font=F["leg"], fill=BRANCO, anchor="mm")


# ---------------------------------------------------------------- imagem
os.makedirs(TMP, exist_ok=True)
mudo = os.path.join(TMP, "video.mp4")
ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{L}x{A}", "-r", str(FPS), "-i", "-",
                       "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-preset", "medium", mudo], stdin=subprocess.PIPE)
leitor, leitor_de = None, None
for n in range(N):
    tt = n / FPS
    i = next((j for j, x in enumerate(trechos) if x[1] <= tt < x[2]), len(trechos) - 1)
    tk, a, b = trechos[i]
    prog, seg = (tt - a) / max(b - a, 1e-6), tt - a
    base = "15" if tk == "16" else tk
    if base in PARADOS:
        fr = recorte(parados[base], prog, i % 2 == 0)
        if tk == "23":   # varredura do antes para o depois, na mesma câmera
            antes = recorte(parados["23a"], prog, i % 2 == 0)
            x = int(L * suave((prog - 0.15) / 0.6))
            fr.paste(antes.crop((x, 0, L, A)), (x, 0))
            if 0 < x < L:
                ImageDraw.Draw(fr).rectangle((x - E(3), 0, x + E(3), A), fill=(255, 236, 190))
            marca("varre", a + 0.15 * (b - a), "sopro")
        if tk == "30b":  # fusão da noite para a manhã
            fr = Image.blend(recorte(parados["30a"], 1.0, True), fr, suave(prog / 0.6))
    elif not os.path.exists(os.path.join(BASE, "takes", f"take-{base}.mp4")):   # take ainda não gerado: fica o quadro parado
        if base not in parados:
            parados[base] = quadro(base)
        fr = recorte(parados[base], prog if tk != "16" else 1.0, i % 2 == 0)
    else:
        if leitor_de != (base, i if tk != "16" else i - 1):
            if leitor:
                leitor.fecha()
            fim = trechos[i + 1][2] if base == "15" and tk == "15" else b      # o take 15 segue por baixo do joinha (take 16)
            atraso = max(0.0, inicio_fala.get(base, a) - a)
            leitor, leitor_de = Leitor(base, fim - a, atraso), (base, i)
        fr = leitor.prox()
    fr = fr.convert("RGBA")
    if tk == "16":   # o joinha do Paulo, clipe pronto com transparência (cor em cima, máscara embaixo)
        q = Image.open(os.path.join(JOIA, joia[min(len(joia) - 1, int(seg * FPS) + 31)])).convert("RGB")
        cor, masc = q.crop((0, 0, q.width, q.height // 2)), q.crop((0, q.height // 2, q.width, q.height)).convert("L")
        hh = E(560)
        tam = (round(cor.width * hh / cor.height), hh)
        cor, masc = cor.resize(tam, Image.LANCZOS), masc.resize(tam, Image.LANCZOS)
        fr.paste(cor, (L - cor.width + E(70), A - hh + round((1 - suave(seg / 0.3)) * E(160))), masc)
        marca("joia", tt, "ok")
    fr = Image.alpha_composite(fr, interface(tk, prog, seg, tt))
    if COM_LEGENDA:
        leg = next((x for x in legendas if x[1] <= tt < x[2] + 0.12), None)
        if leg:
            legenda(ImageDraw.Draw(fr), leg[0])
    fr = fr.convert("RGB")
    if tt < 0.4:                                   # abre e fecha em fusão com o preto
        fr = Image.blend(Image.new("RGB", (L, A)), fr, tt / 0.4)
    if TOTAL - tt < 0.8:
        fr = Image.blend(Image.new("RGB", (L, A)), fr, max(0.0, (TOTAL - tt) / 0.8))
    ff.stdin.write(fr.tobytes())
if leitor:
    leitor.fecha()
ff.stdin.close()
ff.wait()

# ---------------------------------------------------------------- som
def le(arq):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", arq, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)


def rms_db(x):
    forte = np.abs(x).max(axis=1) > 0.02          # só onde há som, para a pausa não puxar a média
    return 20 * np.log10(np.sqrt(np.mean(x[forte] ** 2)) + 1e-9) if forte.any() else -90.0


mix = np.zeros((round(TOTAL * SR), 2))


def poe(x, ini, ganho=1.0):
    i = round(ini * SR)
    x = x[: max(0, len(mix) - i)]
    mix[i:i + len(x)] += x * ganho


voz = np.zeros_like(mix)
for arq, ini in audios:
    x = le(arq)
    i = round(ini * SR)
    voz[i:i + len(x)] += x[: len(voz) - i]
nivel_voz = rms_db(voz)
mix += voz

# efeitos: três notas (o som de "resolvido"), nota solta, estalo de mensagem e sopro da varredura
NOTAS = [659.26, 783.99, 987.77, 1174.66, 1318.51, 1567.98, 1760.0, 1975.53]


def nota(freq, dur=0.55, vol=0.10):
    t_ = np.arange(round(dur * SR)) / SR
    env = np.exp(-t_ * 7.0) * np.minimum(1, t_ / 0.004)
    s = (np.sin(2 * np.pi * freq * t_) + 0.3 * np.sin(2 * np.pi * 2 * freq * t_)) * env * vol
    return np.stack([s, s], axis=1)


def estalo(vol=0.09):
    t_ = np.arange(round(0.09 * SR)) / SR
    f = 520 + 520 * t_ / 0.09
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t_ * 38) * np.minimum(1, t_ / 0.003) * vol
    return np.stack([s, s], axis=1)


def sopro(dur=1.3, vol=0.05):
    rng = np.random.default_rng(7)
    r = rng.standard_normal(round(dur * SR))
    r = np.convolve(r, np.ones(24) / 24, mode="same")            # tira o agudo áspero
    t_ = np.arange(len(r)) / SR
    s = r / np.abs(r).max() * np.sin(np.pi * t_ / dur) ** 2 * vol
    return np.stack([s, s], axis=1)


for tt, tipo, i in sorted(eventos):
    if tipo == "nota":
        poe(nota(NOTAS[min(i, len(NOTAS) - 1)]), tt)
    elif tipo == "ok":
        for j, f_ in enumerate((783.99, 987.77, 1174.66)):
            poe(nota(f_, vol=0.11), tt + 0.11 * j)
    elif tipo == "pop":
        poe(estalo(), tt)
    elif tipo == "sopro":
        poe(sopro(), tt)

# trilha: baixa sob a fala, sobe nos trechos sem fala, some no fim
trilha = os.path.join(BASE, "audio", "trilha.mp3")
if os.path.exists(trilha):
    m = le(trilha)
    if len(m) < len(mix):
        m = np.concatenate([m, np.zeros((len(mix) - len(m), 2))])
    m = m[: len(mix)]
    ganho_fala = 10 ** ((nivel_voz - 19 - rms_db(m)) / 20)       # 19 dB abaixo da voz enquanto ele fala
    ganho_livre = ganho_fala * 10 ** (9 / 20)                    # 9 dB acima disso onde não há fala
    env = np.full(len(mix), ganho_livre)
    for a_, b_ in falas:
        env[max(0, round((a_ - 0.25) * SR)): round((b_ + 0.25) * SR)] = ganho_fala
    jan = round(0.5 * SR)
    env = np.convolve(np.pad(env, jan, mode="edge"), np.ones(jan) / jan, mode="same")[jan:-jan]   # transição de meio segundo
    t_ = np.arange(len(mix)) / SR
    env *= np.clip(t_ / 0.8, 0, 1) * np.clip((TOTAL - t_) / 1.6, 0, 1)
    mix += m * env[:, None]

pico = np.abs(mix).max()
if pico > 0.89:
    mix *= 0.89 / pico
wav = os.path.join(TMP, "som.f32")
mix.astype(np.float32).tofile(wav)
# volume geral: mede o som inteiro e leva a -16 LUFS (o usual para vídeo visto no celular), com limitador
med = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", wav, "-af", "ebur128", "-f", "null", "-"],
                     capture_output=True, text=True).stderr
lufs = float(med.split("I:")[-1].split("LUFS")[0])
sobe_db = max(-6.0, min(8.0, -16.0 - lufs))
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", mudo, "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", wav, "-map", "0:v", "-map", "1:a",
                "-af", f"volume={sobe_db:.2f}dB,alimiter=limit=0.89:level=disabled",
                "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-t", f"{TOTAL:.3f}", "-movflags", "+faststart", SAIDA], check=True)
os.remove(mudo)
os.remove(wav)
print(f"ok {SAIDA}  som {lufs:.1f} LUFS, ajuste de {sobe_db:+.1f} dB  {len(eventos)} efeitos")
