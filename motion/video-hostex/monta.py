#!/usr/bin/env python3
"""Monta o tutorial "Como acompanhar as reservas pelo aplicativo da Hostex" (em pé, 1080 x 1920, 25 quadros por segundo).

uso:
    python3 monta.py                    grava video-hostex.mp4
    python3 monta.py --sem-legenda      grava video-hostex-sem-legenda.mp4
    python3 monta.py --so-tempos        só mostra a linha do tempo e as legendas
    python3 monta.py --quadro 12.3 x.png  grava um quadro (sem a boca do Paulo no lugar certo: serve para conferir a tela)
    python3 monta.py --caixas           grava em _tmp/ cada captura com as marcas desenhadas

Tudo sai daqui: celular, zoom, anéis, toques, títulos, legendas, efeitos e mistura do som.
Trocar uma narração (audio/narracao-NN.mp3 + audio/palavras.json) e rodar de novo reposiciona tudo.
"""
import os, sys, json, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, "..", ".."))
args = [a for a in sys.argv[1:] if not a.startswith("--")]
COM_LEGENDA = "--sem-legenda" not in sys.argv
SO_TEMPOS, QUADRO, CAIXAS = "--so-tempos" in sys.argv, "--quadro" in sys.argv, "--caixas" in sys.argv
SAIDA = args[0] if args and not QUADRO else os.path.join(AQUI, "video-hostex.mp4" if COM_LEGENDA else "video-hostex-sem-legenda.mp4")
TMP = os.path.join(AQUI, "_tmp")

L, A, FPS, SR = 1080, 1920, 25, 48000
PAUSA, ABRE, FECHA = 0.45, 0.3, 2.8
AZUL, AZUL_ESC, TERRA, BRANCO, VERDE = (27, 42, 94), (13, 21, 52), (212, 106, 58), (255, 255, 255), (38, 166, 106)
TX, TY, TW, TH = 130, 226, 820, 1480          # a janela do celular: a largura inteira da captura e 83% da altura (a câmera sobe e desce)
SW, SH = 1080, 2340                           # tamanho das capturas


def fonte(tam, peso="SemiBold"):
    return ImageFont.truetype(f"/usr/share/fonts/opentype/inter/Inter-{peso}.otf", tam)


def suave(x):
    x = min(1.0, max(0.0, x))
    return x * x * (3 - 2 * x)


def duracao(arq):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", arq], capture_output=True, text=True).stdout)


# ---------------------------------------------------------------- narração e linha do tempo
ORDEM = ["01", "01b", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12"]
PAL = json.load(open(os.path.join(AQUI, "audio", "palavras.json"), encoding="utf-8"))
AUDIO = {n: os.path.join(AQUI, "audio", f"narracao-{n}.mp3") for n in ORDEM}
DUR = {n: duracao(AUDIO[n]) for n in ORDEM}
INI, t = {}, ABRE
for n in ORDEM:
    INI[n] = t
    t += DUR[n] + PAUSA
FIM_FALA = INI["12"] + DUR["12"]
TOTAL = FIM_FALA + FECHA
N = round(TOTAL * FPS)


def limpa(p):
    return p.lower().strip(".,!?:;")


def p(n, palavra, k=0):
    """Instante (no vídeo) em que a palavra começa a ser dita no bloco n; k escolhe a ocorrência."""
    achou = [w for w in PAL[n]["palavras"] if limpa(w[0]) == palavra]
    return INI[n] + achou[k][1]


# título de cada bloco: (rótulo, título, passo de 1 a 6; 0 = sem barra de passos)
TITULO = {"02": ("PASSO 1 DE 6", "Abra o e-mail da Hostex", 1),
          "03": ("PASSO 2 DE 6", "Crie a sua conta", 2), "04": ("PASSO 2 DE 6", "Crie a sua conta", 2), "05": ("PASSO 2 DE 6", "Crie a sua conta", 2),
          "06": ("PASSO 3 DE 6", "Baixe o aplicativo", 3),
          "07": ("PASSO 4 DE 6", "Entre no aplicativo", 4),
          "08": ("PASSO 5 DE 6", "Feche a tela de conexão", 5),
          "09": ("PASSO 6 DE 6", "Aceite o convite da RIOS", 6),
          "11": ("DICA", "Aplicativo em português", 0)}
PAULO = ("01", "01b", "10", "12")             # blocos com o Paulo na câmera (boca sincronizada em takes/take-NN.mp4)
CORTE = INI["01b"] - 0.15                     # da abertura para "o que a Hostex faz": corte seco, com o Paulo mais perto
CENAS = [(0.0, CORTE, "paulo", "01"), (CORTE, INI["02"], "paulo", "01b"), (INI["02"], INI["10"], "fone", None),
         (INI["10"], INI["11"], "paulo", "10"), (INI["11"], INI["12"], "fone", None), (INI["12"], TOTAL, "paulo", "12")]
GANHO_DB = {"01b": -1.4}                      # a fala nova saiu um pouco mais alta que as vizinhas


# ---------------------------------------------------------------- legendas
LEG_MANUAL = {"01b": (4, 6, 7, 3, 5, 3, 4, 6)}     # palavras por legenda, onde o corte automático deixava "os outros." sozinho


def legendas():
    saida = []
    for n in ORDEM:
        grupos, atual = [], []
        for w in PAL[n]["palavras"]:
            atual.append(w)
            txt = " ".join(x[0] for x in atual)
            if w[0][-1] in ".!?:" or (w[0][-1] == "," and len(txt) >= 20) or len(txt) >= 34:
                grupos.append(atual)
                atual = []
        if atual:
            grupos.append(atual)
        juntos = []
        for g in grupos:                       # palavra sozinha não fica numa legenda só dela
            txt = " ".join(x[0] for x in g)
            if juntos and len(txt) < 9 and len(" ".join(x[0] for x in juntos[-1])) + len(txt) < 46 and juntos[-1][-1][0][-1] not in ".!?":
                juntos[-1] = juntos[-1] + g
            else:
                juntos.append(g)
        if n in LEG_MANUAL:
            resto = iter(PAL[n]["palavras"])
            juntos = [[next(resto) for _ in range(k)] for k in LEG_MANUAL[n]]
            assert next(resto, None) is None, f"LEG_MANUAL[{n}] não cobre a fala inteira"
        for i, g in enumerate(juntos):
            a = INI[n] + g[0][1] - 0.06
            b = INI[n] + (juntos[i + 1][0][1] - 0.06 if i + 1 < len(juntos) else g[-1][2] + 0.3)
            saida.append((" ".join(x[0] for x in g).replace("Rios", "RIOS"), a, b))
    return saida


LEGENDAS = legendas()

if SO_TEMPOS:
    for n in ORDEM:
        print(f"{INI[n]:6.2f}  bloco {n}  {DUR[n]:.2f} s  {'Paulo na câmera' if n in PAULO else TITULO[n][1]}")
    print(f"{TOTAL:6.2f}  fim\n")
    for txt, a, b in LEGENDAS:
        print(f"{a:6.2f} - {b:6.2f}  {txt}")
    sys.exit()

# ---------------------------------------------------------------- capturas (já com os e-mails cobertos: ver mascara.py)
TELA = {f"t{i:02d}": Image.open(os.path.join(AQUI, "telas", f"t{i:02d}.webp")).convert("RGB") for i in range(1, 12)}
TIRA = Image.open(os.path.join(AQUI, "telas", "t01-tira.webp")).convert("RGB")
TOPO, BASE_, DESLOC = (int(v) for v in open(os.path.join(AQUI, "telas", "tira.txt")).read().split())
AZUL_HX = TELA["t03"].getpixel((300, 1320))    # o azul dos botões da Hostex
_cache = {}


def tela_email(tt):
    """A mensagem rolando: da captura de cima (t01) até a de baixo (t02)."""
    s = round(DESLOC * suave((tt - p("02", "desça") + 0.1) / 1.2))
    if s not in _cache:
        _cache.clear()
        im = (TELA["t01"] if s < 40 else TELA["t02"]).copy()
        im.paste(TIRA.crop((0, s, SW, s + BASE_ - TOPO)), (0, TOPO))
        _cache[s] = im
    return _cache[s]


def escreve(im, texto, x, y, tam=39, cor=(35, 38, 47), cursor=True):
    d = ImageDraw.Draw(im)
    f = fonte(tam, "Regular")
    d.text((x, y), texto, font=f, fill=cor, anchor="lm")
    if cursor:
        fim = x + d.textlength(texto, font=f) + 4
        d.rectangle((fim, y - tam * 0.62, fim + 3, y + tam * 0.62), fill=AZUL_HX)


def digitado(texto, t0, dur, tt):
    return texto[: max(0, min(len(texto), int(len(texto) * (tt - t0) / dur + 1)))] if tt >= t0 else ""


_dig = {}


def tela_email_digitado(tt):
    """t04 com o e-mail sendo digitado no campo."""
    txt = digitado("seu@email.com", p("04", "digite") + 0.25, 1.5, tt)
    if txt not in _dig:
        im = TELA["t04"].copy()
        if txt:
            ImageDraw.Draw(im).rectangle((108, 948, 620, 1018), fill=im.getpixel((800, 984)))
            escreve(im, txt, 119, 984)
        _dig[txt] = im
    return _dig[txt]


SIMBOLO = Image.open(os.path.join(AQUI, "telas", "hostex-simbolo.webp")).convert("RGB")
_login = {}


def tela_login(tt):
    """Tela ilustrada do login no aplicativo (não havia captura dessa etapa)."""
    mail = digitado("seu@email.com", p("07", "e-mail") - 0.1, 0.7, tt)
    senha = digitado("••••••••••", p("07", "senha") - 0.05, 0.7, tt)
    chave = (mail, senha)
    if chave not in _login:
        im = Image.new("RGB", (SW, SH), (255, 255, 255))
        d = ImageDraw.Draw(im)
        s = SIMBOLO.resize((230, 222), Image.LANCZOS)
        im.paste(s, ((SW - 230) // 2, 400))
        d.text((SW // 2, 700), "Hostex", font=fonte(84, "Bold"), fill=(24, 32, 56), anchor="mm")
        for rot, y, txt in (("E-mail", 900, mail), ("Senha", 1150, senha)):
            d.text((92, y), rot, font=fonte(40, "Medium"), fill=(96, 104, 122), anchor="lm")
            d.rounded_rectangle((90, y + 50, 990, y + 170), 20, fill=(250, 251, 253), outline=(212, 218, 230), width=3)
            if txt:
                escreve(im, txt, 124, y + 110, tam=44, cursor=(rot == "E-mail" and not senha) or (rot == "Senha"))
        d.rounded_rectangle((90, 1440, 990, 1570), 20, fill=AZUL_HX)
        d.text((SW // 2, 1505), "Login", font=fonte(46, "SemiBold"), fill=BRANCO, anchor="mm")
        d.text((SW // 2, 1760), "Ilustração: a tela do aplicativo", font=fonte(34, "Regular"), fill=(150, 156, 170), anchor="mm")
        d.text((SW // 2, 1808), "pode ser um pouco diferente", font=fonte(34, "Regular"), fill=(150, 156, 170), anchor="mm")
        _login[chave] = im
    return _login[chave]


# t11 depois do toque: a marca de "escolhido" sai de English e vai para Português
T11B = TELA["t11"].copy()
marca_ = T11B.crop((985, 280, 1075, 362))
ImageDraw.Draw(T11B).rectangle((985, 280, 1075, 362), fill=T11B.getpixel((900, 321)))
T11B.paste(marca_, (985, 280 + 703))


def tela_idioma(tt):
    return T11B if tt >= p("11", "português", 1) + 0.5 else TELA["t11"]


# ---------------------------------------------------------------- tomadas do celular
# cam: posição inicial (zoom, x, y do centro, em pontos da captura) e movimentos (início, duração, zoom, x, y)
# marcas: ("anel", início, fim, caixa, {opções}) · ("toque", instante, (x, y)) · ("selo", início, fim, texto, (x, y), cor)
def tomadas():
    b02, b03, b04, b05, b06, b07, b08, b09, b11 = (INI[k] for k in ("02", "03", "04", "05", "06", "07", "08", "09", "11"))
    t10 = p("11", "region") + 0.75
    t11 = p("11", "language", 1) + 0.95
    inteira = (1.0, 540, 1065)                # sem zoom: some só a barra de status de cima e a de navegação de baixo
    return [
        dict(ini=b02, img=tela_email, cam=inteira, mov=[(p("02", "título") - 0.3, 0.6, 1.0, 540, 975), (p("02", "abra") - 0.1, 0.7, 1.0, 540, 1065),
                                                        (p("02", "botão") - 0.4, 0.7, 1.15, 540, 1150)],
             marcas=[("anel", p("02", "join") - 0.25, p("02", "abra") - 0.1, (28, 312, 482, 396), {}),
                     ("anel", p("02", "botão") - 0.1, b03, (262, 1090, 818, 1214), {"raio": 62}),
                     ("toque", p("02", "login") + 0.45, (540, 1152))]),
        dict(ini=b03, img=TELA["t03"], cam=inteira, mov=[(p("03", "toque") - 0.5, 0.7, 1.06, 560, 1180)],
             marcas=[("anel", p("03", "toque") - 0.1, b04, (452, 1396, 896, 1488), {}),
                     ("toque", p("03", "criar") + 0.6, (673, 1442))]),
        dict(ini=b04, img=tela_email_digitado, cam=(1.1, 540, 1000), mov=[(p("04", "toque") - 0.3, 0.6, 1.1, 540, 1070)],
             marcas=[("anel", b04 + 0.35, p("04", "toque") - 0.15, (80, 928, 1000, 1038), {}),
                     ("anel", p("04", "toque") - 0.05, b05, (80, 1130, 1000, 1238), {}),
                     ("toque", p("04", "continuar") + 0.35, (540, 1184))]),
        dict(ini=b05, img=TELA["t05"], cam=(1.1, 540, 1240), mov=[(p("05", "marque") - 0.4, 0.7, 1.1, 540, 1330)],
             marcas=[("anel", p("05", "nome") - 0.45, p("05", "crie") - 0.1, (80, 1180, 1000, 1292), {}),
                     ("anel", p("05", "crie"), p("05", "marque") - 0.15, (80, 1392, 1000, 1502), {"rotulo": "8 a 16 · letras e números", "lado": "dentro"}),
                     ("anel", p("05", "marque") - 0.05, p("05", "toque") - 0.15, (66, 1518, 880, 1636), {}),
                     ("anel", p("05", "toque") - 0.05, b06, (80, 1728, 1000, 1838), {}),
                     ("toque", p("05", "inscreva-se") + 0.45, (540, 1783))]),
        dict(ini=b06, img=TELA["t06"], cam=inteira, mov=[(p("06", "agora") - 0.2, 0.8, 1.15, 540, 1020)],
             marcas=[("selo", b06 + 0.1, p("06", "baixe"), "Conta criada", (540, 380), VERDE),
                     ("anel", p("06", "app") - 0.2, p("06", "ou") - 0.1, (306, 846, 774, 1000), {"rotulo": "iPhone", "lado": "cima"}),
                     ("anel", p("06", "google") - 0.2, b07, (306, 1044, 774, 1198), {"rotulo": "Android", "lado": "baixo"})]),
        dict(ini=b07, img=tela_login, cam=(1.04, 540, 1040), mov=[],
             marcas=[("anel", p("07", "e-mail") - 0.25, p("07", "senha") - 0.15, (78, 938, 1002, 1082), {"foco": False}),
                     ("anel", p("07", "senha") - 0.1, p("07", "acabou"), (78, 1188, 1002, 1332), {"foco": False}),
                     ("anel", p("07", "acabou") + 0.1, b08, (78, 1428, 1002, 1582), {"foco": False}),
                     ("toque", p("07", "criar") + 0.3, (540, 1505))]),
        dict(ini=b08, img=TELA["t07"], cam=inteira, mov=[(p("08", "connect") - 0.5, 0.7, 1.1, 540, 1250), (p("08", "é") - 0.3, 0.8, 1.6, 337, 560)],
             marcas=[("anel", p("08", "connect") - 0.15, p("08", "é") - 0.3, (46, 1160, 990, 1274), {"rotulo": "Não precisa", "lado": "cima", "rotulo_em": p("08", "não") - 0.1}),
                     ("anel", p("08", "fechar") - 0.15, b09, (10, 96, 154, 240), {"raio": 72}),
                     ("toque", p("08", "canto") + 0.45, (82, 168))]),
        dict(ini=b09, img=TELA["t08"], cam=(1.12, 540, 1130), mov=[],
             marcas=[("anel", p("09", "toque") - 0.2, INI["10"], (548, 1316, 928, 1446), {}),
                     ("toque", p("09", "accept") + 0.4, (738, 1383))]),
        dict(ini=b11, img=TELA["t09"], cam=inteira, mov=[(p("11", "toque") - 0.7, 0.8, 1.0, 540, 1365), (p("11", "depois") - 0.3, 0.8, 1.0, 540, 1065)],
             marcas=[("anel", p("11", "toque") - 0.1, p("11", "depois") - 0.3, (902, 2044, 1068, 2204), {"raio": 40}),
                     ("toque", p("11", "me") + 0.3, (972, 2120)),
                     ("anel", p("11", "depois") + 0.3, t10, (36, 668, 1044, 782), {}),
                     ("toque", p("11", "region") + 0.4, (540, 725))]),
        dict(ini=t10, img=TELA["t10"], cam=inteira, mov=[],
             marcas=[("anel", t10 + 0.3, t11, (18, 266, 1062, 380), {}),
                     ("toque", p("11", "language", 1) + 0.6, (540, 322))]),
        dict(ini=t11, img=tela_idioma, cam=inteira, mov=[],
             marcas=[("anel", t11 + 0.3, INI["12"], (18, 968, 1062, 1080), {}),
                     ("toque", p("11", "português", 1) + 0.45, (540, 1024))]),
    ]


TOMADAS = tomadas()
for i, tk in enumerate(TOMADAS):
    tk["fim"] = TOMADAS[i + 1]["ini"] if i + 1 < len(TOMADAS) else INI["12"]
    tk["primeira"] = any(abs(tk["ini"] - c[0]) < 1e-6 for c in CENAS)      # entra em fusão com a cena anterior, sem deslizar

# efeitos sonoros: saem das marcas
EVENTOS = [(m[1], "pop") for tk in TOMADAS for m in tk["marcas"] if m[0] == "toque"]
EVENTOS += [(INI["06"] + 0.1, "ok"), (p("10", "acesso") - 0.1, "ok"), (p("11", "português", 1) + 0.6, "ok")]
EVENTOS += [(tk["ini"], "sopro") for tk in TOMADAS if not tk["primeira"]]

if CAIXAS:
    os.makedirs(TMP, exist_ok=True)
    for i, tk in enumerate(TOMADAS):
        im = tk["img"](tk["fim"] - 0.05).copy() if callable(tk["img"]) else tk["img"].copy()
        d = ImageDraw.Draw(im)
        for m in tk["marcas"]:
            if m[0] == "anel":
                d.rounded_rectangle(m[3], 20, outline=(255, 0, 80), width=6)
            elif m[0] == "toque":
                x, y = m[2]
                d.ellipse((x - 26, y - 26, x + 26, y + 26), outline=(0, 160, 255), width=8)
        im.resize((SW // 2, SH // 2)).save(os.path.join(TMP, f"caixas-{i:02d}.jpg"), quality=85)
    print("ok", TMP)
    sys.exit()


# ---------------------------------------------------------------- desenho
def cola(base, peca, x, y):
    """alpha_composite com recorte nas bordas."""
    x, y = int(round(x)), int(round(y))
    x0, y0 = max(0, -x), max(0, -y)
    x1, y1 = min(peca.width, base.width - x), min(peca.height, base.height - y)
    if x1 > x0 and y1 > y0:
        base.alpha_composite(peca.crop((x0, y0, x1, y1)), (x + x0, y + y0))


def com_alfa(im, a):
    if a >= 0.999:
        return im
    r, g, b, al = im.split()
    return Image.merge("RGBA", (r, g, b, al.point(lambda v: int(v * a))))


def anel(base, cx, cor=TERRA, esp=7, raio=24, alfa=1.0):
    """Anel de destaque com brilho, desenhado no dobro do tamanho para a borda sair lisa."""
    x0, y0, x1, y1 = cx
    m = esp + 14
    w, h = int(x1 - x0 + 2 * m), int(y1 - y0 + 2 * m)
    if w < 8 or h < 8:
        return
    pc = Image.new("RGBA", (w * 2, h * 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(pc)
    r2 = min(raio * 2, (w - 2 * m), (h - 2 * m))
    d.rounded_rectangle((m * 2 - 10, m * 2 - 10, (w - m) * 2 + 10, (h - m) * 2 + 10), r2 + 10, outline=cor + (70,), width=esp * 2 + 18)
    d.rounded_rectangle((m * 2, m * 2, (w - m) * 2, (h - m) * 2), r2, outline=BRANCO + (255,), width=esp * 2 + 6)
    d.rounded_rectangle((m * 2 + 3, m * 2 + 3, (w - m) * 2 - 3, (h - m) * 2 - 3), max(2, r2 - 3), outline=cor + (255,), width=esp * 2)
    cola(base, com_alfa(pc.resize((w, h), Image.LANCZOS), alfa), x0 - m, y0 - m)


def pilula(texto, f, fundo, cor=BRANCO, pad=(26, 14), icone=None):
    d0 = ImageDraw.Draw(Image.new("RGBA", (4, 4)))
    l, tp, r, b = d0.textbbox((0, 0), texto, font=f)
    extra = (b - tp) + 18 if icone else 0
    w, h = r - l + 2 * pad[0] + extra, b - tp + 2 * pad[1]
    pc = Image.new("RGBA", (w * 2, h * 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(pc)
    d.rounded_rectangle((0, 0, w * 2 - 1, h * 2 - 1), h, fill=fundo + (255,))
    pc = pc.resize((w, h), Image.LANCZOS)
    d = ImageDraw.Draw(pc)
    if icone == "certo":
        cy, s = h // 2, (b - tp) // 2 + 2
        cx_ = pad[0] + s
        d.line([(cx_ - s * 0.6, cy), (cx_ - s * 0.1, cy + s * 0.5), (cx_ + s * 0.7, cy - s * 0.5)], fill=cor, width=6, joint="curve")
    d.text((pad[0] + extra, pad[1] - tp), texto, font=f, fill=cor)
    return pc


def disco(raio, fundo, borda=None, esp=0):
    s = raio * 2 + 8
    pc = Image.new("RGBA", (s * 2, s * 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(pc)
    d.ellipse((8, 8, s * 2 - 8, s * 2 - 8), fill=fundo, outline=borda, width=esp * 2)
    return pc.resize((s, s), Image.LANCZOS)


F = {"rot": fonte(30, "Bold"), "tit": fonte(56, "Bold"), "leg": fonte(46, "SemiBold"), "selo": fonte(30, "SemiBold"), "chip": fonte(27, "Bold"),
     "capa1": fonte(34, "Bold"), "capa2": fonte(72, "Bold"), "fim": fonte(40, "Medium"), "ok": fonte(58, "Bold")}


def faz_fundo():
    y = np.linspace(0, 1, A)[:, None, None]
    g = (np.array(AZUL_ESC) * (1 - y) + np.array(AZUL) * y) * np.ones((A, L, 3))
    im = Image.fromarray(g.astype(np.uint8)).convert("RGBA")
    luz = Image.new("RGBA", (L, A), (0, 0, 0, 0))
    d = ImageDraw.Draw(luz)
    d.ellipse((620, -260, 1340, 460), fill=TERRA + (70,))
    d.ellipse((-380, 1380, 420, 2180), fill=(70, 130, 200, 60))
    im.alpha_composite(luz.filter(ImageFilter.GaussianBlur(170)))
    return im


FUNDO = faz_fundo()


def faz_moldura():
    """Fundo com o aparelho já desenhado (sombra e borda); a tela entra por cima, com a máscara."""
    im = FUNDO.copy()
    sombra = Image.new("RGBA", (L, A), (0, 0, 0, 0))
    ImageDraw.Draw(sombra).rounded_rectangle((TX - 18, TY + 6, TX + TW + 18, TY + TH + 46), 70, fill=(0, 0, 0, 150))
    im.alpha_composite(sombra.filter(ImageFilter.GaussianBlur(26)))
    g = Image.new("RGBA", (L * 2, A * 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(g)
    d.rounded_rectangle(((TX - 16) * 2, (TY - 16) * 2, (TX + TW + 16) * 2, (TY + TH + 16) * 2), 124, fill=(18, 20, 30, 255), outline=(70, 78, 104, 255), width=4)
    im.alpha_composite(g.resize((L, A), Image.LANCZOS))
    mk = Image.new("L", (TW * 2, TH * 2), 0)
    ImageDraw.Draw(mk).rounded_rectangle((0, 0, TW * 2 - 1, TH * 2 - 1), 92, fill=255)
    return im, mk.resize((TW, TH), Image.LANCZOS)


MOLDURA, MASCARA = faz_moldura()
DEDO = disco(34, (255, 255, 255, 120), (255, 255, 255, 235), 4)


def camera(tk, tt):
    z, x, y = tk["cam"]
    for t0, dur, z1, x1, y1 in tk["mov"]:
        if tt <= t0:
            break
        k = suave((tt - t0) / dur)
        z, x, y = z + (z1 - z) * k, x + (x1 - x) * k, y + (y1 - y) * k
    return z, x, y


def desenha_tomada(tk, tt):
    """A tela do celular (TW x TH) no instante tt: captura com zoom e, por cima, anéis, rótulos, selos e o toque."""
    img = tk["img"](tt) if callable(tk["img"]) else tk["img"]
    z, fx, fy = camera(tk, tt)
    vw = SW / z
    vh = vw * TH / TW
    x0, y0 = min(max(fx - vw / 2, 0), SW - vw), min(max(fy - vh / 2, 0), SH - vh)
    tela = img.resize((TW, TH), Image.BICUBIC, box=(x0, y0, x0 + vw, y0 + vh)).convert("RGBA")
    e = TW / vw

    def T(px, py):
        return (px - x0) * e, (py - y0) * e

    for m in tk["marcas"]:
        if m[0] == "anel":
            _, a, b, cx, op = m
            if not (a <= tt < b):
                continue
            k = suave((tt - a) / 0.22) * suave((b - tt) / 0.15)
            folga = 10 * (1 - suave((tt - a) / 0.3)) + 2.5 * np.sin((tt - a) * 5.5)
            q0, q1 = T(cx[0], cx[1]), T(cx[2], cx[3])
            q = (q0[0] - folga, q0[1] - folga, q1[0] + folga, q1[1] + folga)
            raio = op.get("raio", 22) * e
            if op.get("foco", True):               # escurece o resto da tela
                mk = Image.new("L", (TW, TH), int(92 * k))
                ImageDraw.Draw(mk).rounded_rectangle(q, raio, fill=0)
                tela = Image.composite(Image.new("RGBA", (TW, TH), (8, 12, 30, 255)), tela, mk)
            anel(tela, q, raio=int(raio), alfa=k)
            if op.get("rotulo") and tt >= op.get("rotulo_em", a):
                kr = suave((tt - op.get("rotulo_em", a)) / 0.25) * suave((b - tt) / 0.15)
                pl = com_alfa(pilula(op["rotulo"], F["chip"], TERRA), kr)
                px = min(max((q[0] + q[2]) / 2 - pl.width / 2, 10), TW - pl.width - 10)
                py = q[1] - pl.height - 16 if op.get("lado") == "cima" else q[3] + 16
                if op.get("lado") == "dentro":      # dentro do anel, encostado à direita
                    px, py = q[2] - pl.width - 18, (q[1] + q[3]) / 2 - pl.height / 2
                cola(tela, pl, px, py - 8 * (1 - kr))
        elif m[0] == "selo":
            _, a, b, texto, pos, cor = m
            if a <= tt < b:
                k = suave((tt - a) / 0.25) * suave((b - tt) / 0.25)
                pl = com_alfa(pilula(texto, F["selo"], cor, icone="certo", pad=(28, 18)), k)
                qx, qy = T(*pos)
                cola(tela, pl, qx - pl.width / 2, qy - pl.height / 2 - 14 * (1 - k))
    for m in tk["marcas"]:                          # o toque vai por cima de tudo
        if m[0] == "toque":
            _, a, pos = m
            if a - 0.45 <= tt < a + 0.5:
                qx, qy = T(*pos)
                chega = suave((tt - (a - 0.45)) / 0.4)
                some = suave((a + 0.5 - tt) / 0.2)
                dx, dy = 70 * (1 - chega), 90 * (1 - chega)
                aperta = 1 - 0.18 * suave((tt - a + 0.06) / 0.08) * suave((a + 0.22 - tt) / 0.12)
                dd = DEDO if aperta > 0.995 else DEDO.resize((int(DEDO.width * aperta),) * 2, Image.LANCZOS)
                if tt >= a:                         # onda do toque
                    ko = (tt - a) / 0.45
                    if ko < 1:
                        r = int(34 + 70 * suave(ko))
                        cola(tela, com_alfa(disco(r, (255, 255, 255, 0), TERRA + (255,), 5), 1 - ko), qx - r - 4, qy - r - 4)
                cola(tela, com_alfa(dd, chega * some), qx + dx - dd.width / 2, qy + dy - dd.height / 2)
    return tela


def titulo(fr, tt):
    n = max((k for k in TITULO if INI[k] <= tt), key=lambda k: INI[k])
    rot, tit, passo = TITULO[n]
    desde = min(INI[k] for k in TITULO if TITULO[k][1] == tit)
    k = suave((tt - desde) / 0.35)
    cam = Image.new("RGBA", (L, 220), (0, 0, 0, 0))
    d = ImageDraw.Draw(cam)
    pl = pilula(rot, F["rot"], TERRA, pad=(24, 11))
    cam.alpha_composite(pl, ((L - pl.width) // 2, 38))
    d.text((L // 2, 146), tit, font=F["tit"], fill=BRANCO, anchor="mm")
    if passo:
        larg, vao = 86, 12
        x = (L - (6 * larg + 5 * vao)) // 2
        for i in range(6):
            d.rounded_rectangle((x + i * (larg + vao), 194, x + i * (larg + vao) + larg, 201), 4, fill=TERRA + (255,) if i < passo else (255, 255, 255, 60))
    cola(fr, com_alfa(cam, k), 0, -10 * (1 - k))


def quadro_fone(tt):
    i = max(j for j, tk in enumerate(TOMADAS) if tk["ini"] <= tt)
    tk = TOMADAS[i]
    tela = desenha_tomada(tk, tt)
    if not tk["primeira"] and tt - tk["ini"] < 0.34:        # a tela nova entra deslizando da direita
        k = suave((tt - tk["ini"]) / 0.34)
        antes = desenha_tomada(TOMADAS[i - 1], tk["ini"] - 0.001)
        junto = Image.new("RGBA", (TW, TH))
        junto.paste(antes, (-int(TW * k * 0.35), 0))
        junto.alpha_composite(Image.new("RGBA", (TW, TH), (0, 0, 0, int(90 * k))))
        junto.paste(tela, (int(TW * (1 - k)), 0))
        tela = junto
    fr = MOLDURA.copy()
    fr.paste(tela, (TX, TY), MASCARA)
    titulo(fr, tt)
    return fr


# ---------------------------------------------------------------- o Paulo na câmera
class Clipe:
    """Lê em ordem os quadros de takes/take-NN.mp4, já em 1080 x 1920 e 25 quadros por segundo."""

    def __init__(self, n):
        self.arq = os.path.join(AQUI, "takes", f"take-{n}.mp4")
        self.i, self.fr, self.proc = -1, None, None

    def em(self, seg):
        alvo = max(0, int(seg * FPS))
        if not os.path.exists(self.arq):            # take ainda não gerado: fica o quadro parado
            if self.fr is None:
                self.fr = Image.open(os.path.join(AQUI, "quadros", "paulo.webp")).convert("RGB").resize((L, A), Image.LANCZOS)
            return self.fr
        if self.proc is None or alvo < self.i:
            if self.proc:
                self.proc.kill()
            self.proc = subprocess.Popen(["ffmpeg", "-v", "error", "-i", self.arq, "-vf", f"fps={FPS},scale={L}:{A}:flags=lanczos",
                                          "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
            self.i = -1
        while self.i < alvo:
            raw = self.proc.stdout.read(L * A * 3)
            if len(raw) < L * A * 3:                # acabou: segura o último quadro
                break
            self.fr = Image.frombytes("RGB", (L, A), raw)
            self.i += 1
        return self.fr


CLIPES = {n: Clipe(n) for n in PAULO}
SOMBRA_TOPO = Image.fromarray(np.dstack([np.zeros((560, L, 3), np.uint8) + np.array(AZUL_ESC, np.uint8),
                                         (np.linspace(215, 0, 560)[:, None] * np.ones((1, L))).astype(np.uint8)]), "RGBA")
LOGO = Image.open(os.path.join(RAIZ, "public", "logo.png")).convert("RGBA")
LOGO = Image.merge("RGBA", (*Image.new("RGB", LOGO.size, BRANCO).split(), LOGO.split()[3]))
LOGO = LOGO.resize((520, round(520 * LOGO.height / LOGO.width)), Image.LANCZOS)


FAIXA_Y = 66                                    # a faixa terracota fica acima do cabelo do Paulo
FAIXAS = [(0.5, "TUTORIAL PARA O PROPRIETÁRIO"),
          (p("01b", "todos") - 0.1, "TODOS OS CANAIS"),
          (p("01b", "em") - 0.05, "TODOS OS CANAIS · EM TEMPO REAL"),
          (p("01b", "notificações") - 0.1, "NOTIFICAÇÕES"),
          (p("01b", "valores") - 0.05, "NOTIFICAÇÕES · VALORES"),
          (p("01b", "mensagens") - 0.05, "NOTIFICAÇÕES · VALORES · MENSAGENS"),
          (p("01b", "um") - 0.1, "TUDO EM UM APLICATIVO SÓ")]
PILULAS = {txt: pilula(txt, F["capa1"], TERRA, pad=(28, 13)) for _, txt in FAIXAS}


def faixa(fr, tt):
    """A faixa terracota no alto, um texto de cada vez: o novo entra em fusão curta sobre o anterior."""
    i = max((j for j, e in enumerate(FAIXAS) if e[0] <= tt), default=None)
    if i is None:
        return
    k = suave((tt - FAIXAS[i][0]) / (0.5 if i == 0 else 0.22))
    pl = PILULAS[FAIXAS[i][1]]
    if i > 0 and k < 1:
        ant = PILULAS[FAIXAS[i - 1][1]]             # a anterior só some antes se for mais larga que a nova
        cola(fr, com_alfa(ant, 1.0 if pl.width >= ant.width else 1 - k), (L - ant.width) // 2, FAIXA_Y)
    cola(fr, com_alfa(pl, k), (L - pl.width) // 2, FAIXA_Y + 10 * (1 - k))


def aproxima(im, z, ax, ay):
    """Aproxima a imagem z vezes, com o ponto (ax, ay) parado no lugar."""
    x0, y0 = ax - ax / z, ay - ay / z
    return im.resize((L, A), Image.LANCZOS, box=(x0, y0, x0 + L / z, y0 + A / z))


def quadro_paulo(n, tt):
    fr = CLIPES[n].em(tt - INI[n]).convert("RGBA")
    if n == "01":                                   # abertura: só a faixa (a logo e o título grande saíram, a pedido do gestor)
        faixa(fr, tt)
    elif n == "01b":                                # o que a Hostex faz: Paulo mais perto, a faixa acompanha a fala
        fr = aproxima(fr, 1.1, L / 2, 110)
        faixa(fr, tt)
    elif n == "10":                                 # "Acesso liberado"
        a = p("10", "acesso") - 0.15
        if tt >= a:
            k = suave((tt - a) / 0.35)
            cam = Image.new("RGBA", (L, 560), (0, 0, 0, 0))
            cam.alpha_composite(SOMBRA_TOPO)
            d = ImageDraw.Draw(cam)
            r = int(62 * (0.6 + 0.4 * suave((tt - a) / 0.25)))
            cam.alpha_composite(disco(r, VERDE + (255,), BRANCO + (255,), 5), (L // 2 - r - 4, 112 - r - 4))
            kc = suave((tt - a - 0.15) / 0.3)
            pts = [(L // 2 - 28, 112), (L // 2 - 8, 134), (L // 2 + 30, 90)]
            if kc > 0:
                fim1 = (pts[0][0] + (pts[1][0] - pts[0][0]) * min(1, kc * 2), pts[0][1] + (pts[1][1] - pts[0][1]) * min(1, kc * 2))
                d.line([pts[0], fim1], fill=BRANCO, width=11)
                if kc > 0.5:
                    kk = (kc - 0.5) * 2
                    d.line([pts[1], (pts[1][0] + (pts[2][0] - pts[1][0]) * kk, pts[1][1] + (pts[2][1] - pts[1][1]) * kk)], fill=BRANCO, width=11)
            d.text((L // 2, 244), "Acesso liberado", font=F["capa2"], fill=BRANCO, anchor="mm")
            d.text((L // 2, 318), "Suas reservas direto no aplicativo", font=F["fim"], fill=(255, 255, 255, 225), anchor="mm")
            cola(fr, com_alfa(cam, k), 0, 12 * (1 - k))
    elif n == "12":                                 # fecho: a marca sobre o fundo
        a = FIM_FALA + 0.45
        if tt >= a:
            k = suave((tt - a) / 0.6)
            fim = FUNDO.copy()
            fim.alpha_composite(LOGO, ((L - LOGO.width) // 2, 820))
            ImageDraw.Draw(fim).text((L // 2, 1030), "Qualquer dúvida, é só falar com a gente.", font=F["fim"], fill=(255, 255, 255, 230), anchor="mm")
            fr = Image.blend(fr, fim, k)
    return fr


def quebra(d, texto, f, larg):
    linhas, atual = [], ""
    for pl in texto.split():
        tenta = (atual + " " + pl).strip()
        if d.textlength(tenta, font=f) <= larg:
            atual = tenta
        else:
            linhas.append(atual)
            atual = pl
    return linhas + [atual]


def legenda(fr, texto):
    d = ImageDraw.Draw(fr)
    linhas = quebra(d, texto, F["leg"], L - 150)
    if len(linhas) == 2:                           # duas linhas: corta onde elas ficam mais parecidas
        ps = texto.split()
        cortes = [(" ".join(ps[:k]), " ".join(ps[k:])) for k in range(1, len(ps))]
        linhas = list(min(cortes, key=lambda c: max(d.textlength(c[0], font=F["leg"]), d.textlength(c[1], font=F["leg"]))))
    alt = 62
    y0 = 1818 - alt * len(linhas) // 2
    larg = max(d.textlength(ln, font=F["leg"]) for ln in linhas)
    cx = Image.new("RGBA", (L, A), (0, 0, 0, 0))
    ImageDraw.Draw(cx).rounded_rectangle(((L - larg) / 2 - 30, y0 - 16, (L + larg) / 2 + 30, y0 + alt * len(linhas) + 14), 24, fill=(8, 13, 34, 215))
    fr.alpha_composite(cx)
    d = ImageDraw.Draw(fr)
    for k, ln in enumerate(linhas):
        d.text((L // 2, y0 + alt * k + alt // 2 - 2), ln, font=F["leg"], fill=BRANCO, anchor="mm")


def cena_em(tt):
    return max(j for j, c in enumerate(CENAS) if c[0] <= tt)


def quadro_base(tt):
    c = CENAS[cena_em(tt)]
    return quadro_paulo(c[3], tt) if c[2] == "paulo" else quadro_fone(tt)


def acabamento(fr, tt):
    if COM_LEGENDA:
        leg = next((x for x in LEGENDAS if x[1] <= tt < x[2]), None)
        if leg:
            legenda(fr, leg[0])
    fr = fr.convert("RGB")
    if tt < 0.4:
        fr = Image.blend(Image.new("RGB", (L, A)), fr, tt / 0.4)
    if TOTAL - tt < 0.6:
        fr = Image.blend(Image.new("RGB", (L, A)), fr, max(0.0, (TOTAL - tt) / 0.6))
    return fr


if QUADRO:
    tt = float(args[0])
    acabamento(quadro_base(tt), tt).save(args[1])
    print("ok", args[1])
    sys.exit()

# ---------------------------------------------------------------- imagem
os.makedirs(TMP, exist_ok=True)
mudo = os.path.join(TMP, f"video-{os.getpid()}.mp4")
ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{L}x{A}", "-r", str(FPS), "-i", "-",
                       "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "19", "-preset", "medium", mudo], stdin=subprocess.PIPE)
anterior, congelado, cena_ant = None, None, 0
for q in range(N):
    tt = q / FPS
    ci = cena_em(tt)
    if ci != cena_ant:                              # troca de cena: fusão curta com o último quadro da anterior
        congelado, cena_ant = anterior, ci
    fr = quadro_base(tt)
    anterior = fr
    if congelado is not None and tt - CENAS[ci][0] < 0.36 and "fone" in (CENAS[ci][2], CENAS[ci - 1][2]):   # entre dois takes do Paulo, corte seco
        fr = Image.blend(congelado, fr, suave((tt - CENAS[ci][0]) / 0.36))
    ff.stdin.write(acabamento(fr, tt).tobytes())
ff.stdin.close()
ff.wait()

# ---------------------------------------------------------------- som
def le(arq):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", arq, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)


def rms_db(x):
    forte = np.abs(x).max(axis=1) > 0.02
    return 20 * np.log10(np.sqrt(np.mean(x[forte] ** 2)) + 1e-9) if forte.any() else -90.0


mix = np.zeros((round(TOTAL * SR), 2))


def poe(x, ini, ganho=1.0):
    i = round(ini * SR)
    x = x[: max(0, len(mix) - i)]
    mix[i:i + len(x)] += x * ganho


voz = np.zeros_like(mix)
for n in ORDEM:
    x = le(AUDIO[n]) * 10 ** (GANHO_DB.get(n, 0) / 20)
    i = round(INI[n] * SR)
    voz[i:i + len(x)] += x[: len(voz) - i]
nivel_voz = rms_db(voz)
mix += voz


def nota(freq, dur=0.55, vol=0.085):
    t_ = np.arange(round(dur * SR)) / SR
    s = (np.sin(2 * np.pi * freq * t_) + 0.3 * np.sin(2 * np.pi * 2 * freq * t_)) * np.exp(-t_ * 7.0) * np.minimum(1, t_ / 0.004) * vol
    return np.stack([s, s], axis=1)


def estalo(vol=0.075):
    t_ = np.arange(round(0.09 * SR)) / SR
    f = 520 + 520 * t_ / 0.09
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t_ * 38) * np.minimum(1, t_ / 0.003) * vol
    return np.stack([s, s], axis=1)


def sopro(dur=0.45, vol=0.022):
    r = np.random.default_rng(7).standard_normal(round(dur * SR))
    r = np.convolve(r, np.ones(24) / 24, mode="same")
    t_ = np.arange(len(r)) / SR
    s = r / np.abs(r).max() * np.sin(np.pi * t_ / dur) ** 2 * vol
    return np.stack([s, s], axis=1)


for tt, tipo in sorted(EVENTOS):
    if tipo == "pop":
        poe(estalo(), tt)
    elif tipo == "ok":
        for j, f_ in enumerate((783.99, 987.77, 1174.66)):
            poe(nota(f_), tt + 0.11 * j)
    elif tipo == "sopro":
        poe(sopro(), tt)

# trilha: baixa sob a fala, um pouco mais alta nos respiros, some no fim
trilha = os.path.join(AQUI, "audio", "trilha.mp3")
if os.path.exists(trilha):
    m = le(trilha)
    if len(m) < len(mix):
        m = np.concatenate([m, np.zeros((len(mix) - len(m), 2))])
    m = m[: len(mix)]
    ganho_fala = 10 ** ((nivel_voz - 21 - rms_db(m)) / 20)       # 21 dB abaixo da voz enquanto ele fala
    ganho_livre = ganho_fala * 10 ** (7 / 20)
    env = np.full(len(mix), ganho_livre)
    for n in ORDEM:
        env[max(0, round((INI[n] - 0.25) * SR)): round((INI[n] + DUR[n] + 0.25) * SR)] = ganho_fala
    jan = round(0.5 * SR)
    soma = np.cumsum(np.pad(env, (jan // 2 + 1, jan // 2), mode="edge"))      # média móvel de meio segundo (transição suave)
    env = ((soma[jan:] - soma[:-jan]) / jan)[: len(mix)]
    t_ = np.arange(len(mix)) / SR
    env *= np.clip(t_ / 0.8, 0, 1) * np.clip((TOTAL - t_) / 2.2, 0, 1)
    mix += m * env[:, None]

pico = np.abs(mix).max()
if pico > 0.89:
    mix *= 0.89 / pico
wav = os.path.join(TMP, f"som-{os.getpid()}.f32")
mix.astype(np.float32).tofile(wav)
med = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", wav, "-af", "ebur128", "-f", "null", "-"],
                     capture_output=True, text=True).stderr
lufs = float(med.split("I:")[-1].split("LUFS")[0])
sobe_db = max(-6.0, min(8.0, -16.0 - lufs))                      # -16 LUFS: o usual para vídeo visto no celular
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", mudo, "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", wav, "-map", "0:v", "-map", "1:a",
                "-af", f"volume={sobe_db:.2f}dB,alimiter=limit=0.89:level=disabled",
                "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-t", f"{TOTAL:.3f}", "-movflags", "+faststart", SAIDA], check=True)
os.remove(mudo)
os.remove(wav)
print(f"ok {SAIDA}  {TOTAL:.1f} s  som {lufs:.1f} LUFS, ajuste de {sobe_db:+.1f} dB  {len(EVENTOS)} efeitos")
