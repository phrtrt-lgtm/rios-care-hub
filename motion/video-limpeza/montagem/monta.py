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
import math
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
PAUSA, ABRE, FECHA, VIRADA, FINAL = 0.45, 0.2, 1.0, 2.2, 7.0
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
    ("02", 8.83, [("Chegou depois do checkout?", 0, 1.55), ("Se tiver algum problema, filme antes de tocar em qualquer coisa:", 1.65, 5.42),
                  ("lixo, louça, mancha no sofá, ventilador quebrado.", 5.5, 8.83)],
     [("04", 0), ("06", 1.6), ("05a", 5.35), ("05b", 5.95), ("05c", 6.55), ("05d", 7.5)]),
    ("03", 8.88, [("Depois, teste tudo.", 0, 2.0), ("Luzes: uma lâmpada queimada.", 2.1, 4.45),
                  ("Controle: a TV não liga.", 4.5, 6.82), ("Gaveta: faltam talheres.", 6.85, 8.88)],
     [("07", 0), ("08", 4.5), ("09", 6.85)]),
    ("04", 4.75, [("Avise a equipe no WhatsApp e peça a reposição ao Kaique.", 0, 3.44), ("O ventilador também.", 3.47, 4.75)],
     [("10", 0), ("11", 3.45)]),
    ("05", 7.63, [("O Kaique chega com a sacola de finalização.", 0, 2.65), ("Troca a lâmpada, põe pilhas no controle", 2.72, 4.98),
                  ("e completa os talheres.", 5.04, 6.55), ("Resolvido!", 6.64, 7.63)],
     [("12", 0), ("13", 2.7), ("14", 3.85), ("15", 5.0), ("16", 6.55)]),
    ("06", 8.20, [("No banheiro, sifão vazando e vaso entupido.", 0, 3.3), ("Registre e chame o Gabriel, da manutenção.", 3.44, 6.04),
                  ("O sofá manchado também vai pra ele.", 6.08, 8.20)],
     [("17", 0), ("18", 2.0), ("19", 3.35), ("05s", 6.05)]),   # 05s: a mancha do sofá, com a mensagem para o Gabriel
    ("07a", 4.05, [("O Gabriel aciona o encanador", 0, 1.74), ("e agenda a higienização do sofá.", 1.76, 4.05)], [("20", 0)]),   # o take do Gabriel entra inteiro
    ("07b", 6.92, [("Você recebe os profissionais e segue a limpeza enquanto eles resolvem:", 0.2, 3.94),
                   ("o encanador no banheiro,", 3.96, 5.32), ("a higienização no sofá.", 5.36, 6.92)],
     [("21", 0), ("22", 2.9), ("24", 5.34), ("25", 8.9)]),     # 24 e 25 seguem depois da fala, só com trilha (ver RESPIRO)
    (None, VIRADA, [], [("23", 0)]),   # a sala passa do antes para o depois, só com trilha
    # o capricho: três detalhes em close e o Paulo, na câmera, pedindo o mais limpo possível (pedido do gestor)
    ("08", 9.72, [("Atenção aos detalhes:", 0.1, 1.55), ("espelho sem marca,", 1.6, 2.84), ("cantinho sem poeira,", 2.86, 4.25),
                  ("ralo sem cabelo.", 4.28, 5.5), ("Entregue o mais limpo possível:", 5.7, 7.8), ("é no detalhe que o hóspede repara.", 7.8, 9.72)],
     [("32a", 0), ("32b", 2.84), ("32c", 4.26), ("33", 5.70)]),
    ("09", 4.44, [("Revise cômodo por cômodo. Tudo certo?", 0, 2.85), ("Grave o vídeo de entrega.", 3.0, 4.44)],
     [("26", 0), ("27", 2.95)]),
    ("10", 5.07, [("E então eles chegam.", 0, 1.62), ("Tudo limpo, tudo funcionando, tudo no lugar.", 1.64, 5.07)],
     [("28", 0), ("29b", 3.0)]),
    (None, FINAL, [], [("30a", 0), ("30b", 0.9), ("31", 1.9)]),   # passa o tempo e a avaliação fecha o vídeo, sem locução
]

# segundos só com trilha depois da fala do bloco, além da pausa normal
RESPIRO = {"04": 0.4,      # a resposta do Kaique
           "07a": 0.6,     # o Gabriel ajeita os óculos, liga e gesticula: o take entra inteiro (pedido do gestor)
           "07b": 4.5,     # a higienização do sofá: a mancha saindo e o sofá limpo
           "08": 0.3,      # o Paulo sorri no fim da fala
           "09": 0.5}      # ela filmando a sala arrumada

# take: (segundo do clipe em que o trecho começa, velocidade). Sem entrada aqui: (0, 1).
CLIPE = {
    "04": (0.3, 1.0), "06": (0.5, 1.0), "07": (0.2, 1.0),
    "10": (1.6, 1.0),       # digita e, no fim, toca em enviar
    "08": (2.0, 1.25),      # aperta e olha para o controle
    "11": (0.0, 0.85),      # só o começo: no meio do clipe o rosto do Kaique oscila
    "12": (0.6, 1.2),       # a sacola passando de mão
    "13": (2.2, 1.0),       # o instante em que a lâmpada acende
    "14": (0.3, 1.0),       # as pilhas entrando (depois de 2,5 s o clipe muda de enquadramento)
    "15": (0.3, 1.0), "17": (0.0, 1.3), "18": (0.5, 1.0), "19": (0.3, 1.0),
    "31": (0.3, 1.0),       # as cinco estrelas e o toque em Publicar; depois o último quadro fica parado (CONGELA)
    "16": (0.48, 1.0),      # o "Resolvido!" começa a 0,5 s do clipe; o trecho abre um pouco antes da palavra
    "22": (0.5, 1.0), "27": (0.3, 1.0),
    "33": (0.48, 1.0),      # "Entregue o mais limpo possível" começa a 0,5 s do clipe (boca sincronizada, como o take 16)
    "24": (0.0, 0.82),      # só os primeiros 2,9 s: depois a espuma escorre do sofá
    "28": (0.4, 1.3),       # entram, param e sorriem
}
CONGELA = {"31", "33"}                           # trecho mais longo que o clipe: segura o último quadro em vez de desacelerar
LABIAL = {"01", "03"}                      # boca sincronizada: sempre em velocidade 1, alinhada ao início da fala
PARADOS = {"05a", "05b", "05c", "05d", "05s", "23", "30a", "30b", "32a", "32b", "32c"}   # não viram vídeo: movimento feito aqui
MESMO_QUADRO = {"05s": "05c"}              # trecho que reaproveita o quadro de outro, com outra interface

INTERFACE = {
    "01": ("nome", "Paulo · RIOS Hospedagens"),
    "06": ("rec", None), "27": ("rec", None),
    "07": ("rotulo", "Lâmpada queimada"), "08": ("rotulo", "Controle sem pilha"), "09": ("rotulo", "Faltam talheres"),
    "10": ("toque", 2.9),            # a conversa está na tela do celular; só o som do envio, quando o polegar toca em enviar
    "11": ("resposta", "Kaique: Tô indo!"),
    "12": ("rotulo", "Sacola de finalização"),
    "13": ("feito", "Lâmpada trocada"), "14": ("feito", "Controle com pilhas"), "15": ("feito", "Talheres completos"),
    "19": ("conversa", ("Gabriel · Manutenção", ["2 fotos", "Sifão da pia vazando e vaso entupido"])),
    "05s": ("conversa", ("Gabriel · Manutenção", ["1 foto", "Sofá manchado: precisa higienizar"])),
    # balões que entram um depois do outro: (segundo do trecho, texto)
    "20": ("respostas", [(0.0, "Chamando: encanador"), (1.9, "Agendando: higienização do sofá")]),
    "22": ("feito", "Sifão e vaso consertados"),
    "24": ("rotulo", "Higienização do sofá"),
    "25": ("feito", "Sofá higienizado"),
    # detalhe conferido: selo verde, uma nota e um brilho que cintila no ponto (fração do quadro), a partir do segundo "em" do trecho
    "32a": ("brilho", {"texto": "Espelho sem marca", "em": 1.6, "ponto": (0.13, 0.16), "nota": 0}),
    "32b": ("brilho", {"texto": "Cantinho sem poeira", "em": 0.0, "ponto": (0.86, 0.53), "nota": 1}),
    "32c": ("brilho", {"texto": "Ralo sem cabelo", "em": 0.0, "ponto": (0.66, 0.34), "nota": 2}),
    # pontos de luz: o centro de cada cômodo no começo e no fim do trecho (a câmera gira em volta da maquete)
    "26": ("pontos", [((0.30, 0.35), (0.40, 0.34)), ((0.49, 0.33), (0.58, 0.33)), ((0.58, 0.43), (0.62, 0.41)), ((0.70, 0.48), (0.73, 0.48)),
                      ((0.33, 0.55), (0.31, 0.54)), ((0.57, 0.60), (0.54, 0.60)), ((0.80, 0.58), (0.78, 0.60)), ((0.88, 0.68), (0.84, 0.70))]),
    # a avaliação está na tela do celular: segundo (do trecho) em que cada estrela acende, o do toque em Publicar e o do selo
    "31": ("publicada", {"estrelas": [0.4, 1.2, 2.0, 2.8, 3.0], "toque": 4.05, "selo": 4.4}),
}


def duracao(arq):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", arq], capture_output=True, text=True)
    return float(r.stdout.strip())


def quadro(nome):
    im = Image.open(os.path.join(BASE, "quadros", f"take-{MESMO_QUADRO.get(nome, nome)}.webp")).convert("RGB")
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
    fim_bloco = t + dur + (PAUSA if arq else 0) + RESPIRO.get(arq, 0)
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
if "--so-tempos" in sys.argv:                      # só mostra a linha do tempo, sem montar nada
    for tk, a, b in trechos:
        print(f"  {a:6.2f} - {b:6.2f}  ({b - a:4.2f} s)  take {tk}")
    sys.exit(0)

# ---------------------------------------------------------------- fontes de imagem
parados = {tk: quadro(tk) for tk in PARADOS}
parados["23a"] = quadro("23-antes")
TMP = os.path.join(AQUI, "_tmp")


class Leitor:
    """Lê um take quadro a quadro, já no tamanho e na taxa do vídeo final. Acabou o clipe, repete o último quadro."""

    def __init__(self, take, dur, atraso=0.0):
        arq = os.path.join(BASE, "takes", f"take-{take}.mp4")
        ini, vel = CLIPE.get(take, (0.0, 1.0))
        disp = duracao(arq) - ini - 0.08
        if take not in LABIAL and take not in CONGELA and (dur - atraso) > disp * 1.0 / vel:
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
        if take in ("22", "25"):
            marca(("ok", take), tt, "ok")
    elif tipo == "resposta":
        caixa(d, (L - E(40), E(130) - sobe), dado, F["resp"], (37, 150, 90, 240), ancora="ra", raio=22)
        marca(("resp", take), tt, "pop")
    elif tipo == "respostas":
        for k, (quando, texto) in enumerate(dado):
            if seg >= quando:
                e2 = suave((seg - quando) / 0.25)
                cam2 = Image.new("RGBA", (L, A), (0, 0, 0, 0))
                caixa(ImageDraw.Draw(cam2), (L - E(40), E(130) + E(66) * k - round((1 - e2) * E(18))), texto, F["resp"], (37, 150, 90, 240), ancora="ra", raio=22)
                cam2.putalpha(cam2.getchannel("A").point(lambda v: round(v * e2)))
                cam = Image.alpha_composite(cam, cam2)
                marca(("resp", take, k), tt, "pop")
    elif tipo == "brilho":
        s0 = seg - dado["em"]
        if s0 >= 0:
            e2 = suave(s0 / 0.25)
            cam2 = Image.new("RGBA", (L, A), (0, 0, 0, 0))
            caixa(ImageDraw.Draw(cam2), (L // 2, E(120) - round((1 - e2) * E(18))), "✓  " + dado["texto"], F["feito"], (46, 140, 87, 240), ancora="ma")
            cam2.putalpha(cam2.getchannel("A").point(lambda v: round(v * e2)))
            cam = Image.alpha_composite(cam, cam2)
            marca(("brilho", take), tt, "nota", dado["nota"])
            tam = math.sin(math.pi * min(1.0, (s0 % 0.8) / 0.6)) * (1.0 if s0 < 0.8 else 0.6) if s0 < 1.6 else 0.0   # cintila duas vezes
            if tam > 0.03:
                cx, cy, raio = dado["ponto"][0] * L, dado["ponto"][1] * A, E(64) * tam
                st = Image.new("RGBA", (L, A), (0, 0, 0, 0))
                pts = [(cx + (raio if k % 2 == 0 else raio * 0.15) * math.cos(math.pi / 4 * k - math.pi / 2),
                        cy + (raio if k % 2 == 0 else raio * 0.15) * math.sin(math.pi / 4 * k - math.pi / 2)) for k in range(8)]
                ImageDraw.Draw(st).polygon(pts, fill=(255, 246, 210, 255))
                cam = Image.alpha_composite(Image.alpha_composite(cam, st.filter(ImageFilter.GaussianBlur(E(9)))), st)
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
    elif tipo == "toque":
        if seg >= dado:
            marca(("toque", take), tt, "pop")
    elif tipo == "publicada":
        for k, ts in enumerate(dado["estrelas"]):
            if seg >= ts:
                marca(("estrela", k), tt, "nota", k)
        if seg >= dado["toque"]:
            marca("publicar", tt, "pop")
        if seg >= dado["selo"]:
            e2 = suave((seg - dado["selo"]) / 0.25)
            cam2 = Image.new("RGBA", (L, A), (0, 0, 0, 0))
            caixa(ImageDraw.Draw(cam2), (L // 2, E(120) - round((1 - e2) * E(18))), "✓  Avaliação publicada", F["feito"], (46, 140, 87, 240), ancora="ma")
            cam2.putalpha(cam2.getchannel("A").point(lambda v: round(v * e2)))
            cam = Image.alpha_composite(cam, cam2)
            marca("publicada", tt, "ok")
    if entra < 1 and tipo not in ("pontos", "rec", "toque", "publicada", "respostas", "brilho"):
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
    base = tk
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
        fr = recorte(parados[base], prog, i % 2 == 0)
    else:
        if leitor_de != (base, i):
            if leitor:
                leitor.fecha()
            atraso = max(0.0, inicio_fala.get(base, a) - a)
            leitor, leitor_de = Leitor(base, b - a, atraso), (base, i)
        fr = leitor.prox()
    fr = fr.convert("RGBA")
    if tk == "16":   # o Paulo diz "Resolvido!" (boca sincronizada, como nos takes 01 e 03)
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
def le(arq, ritmo=1.0):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", arq] + (["-af", f"atempo={ritmo:.4f}"] if ritmo != 1.0 else [])
                         + ["-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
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
estendida = os.path.join(BASE, "audio", "trilha-estendida.mp3")    # feita por audio/estende-trilha.py
if os.path.exists(trilha) and os.path.exists(estendida) and duracao(trilha) - 0.7 < TOTAL:
    trilha = estendida                             # vídeo mais longo que a música: usa a versão com um trecho repetido
if os.path.exists(trilha):
    sobra = duracao(trilha) - 0.7 - TOTAL          # a música acaba uns 0,7 s antes do fim do arquivo
    m = le(trilha, max(0.9, (duracao(trilha) - 0.7) / (TOTAL - 0.2))) if sobra < 0 else le(trilha)   # vídeo mais longo: estica a trilha (até 10%)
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
