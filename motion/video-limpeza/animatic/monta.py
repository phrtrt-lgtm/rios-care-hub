# Animatic do vídeo de treinamento da limpeza: os quadros parados, a narração e as legendas.
#
#   python3 motion/video-limpeza/animatic/monta.py [saida.mp4]
#
# Lê quadros/take-NN.webp e audio/narracao-NN.mp3. A linha do tempo sai da duração real de cada bloco
# de narração: regravou um bloco, é só rodar de novo. Os tempos dentro de cada bloco (cortes e legendas)
# foram anotados com a gravação de 2026-12-02 e são esticados na proporção se a duração mudar.
# Interfaces (WhatsApp, avaliação, pontos de luz, cartela) aqui são rascunho: as de verdade entram na pós.
import os
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFilter, ImageFont

AQUI = os.path.dirname(os.path.abspath(__file__))
BASE = os.path.dirname(AQUI)
RAIZ = os.path.abspath(os.path.join(BASE, "..", ".."))
SAIDA = sys.argv[1] if len(sys.argv) > 1 else os.path.join(BASE, "animatic.mp4")
L, A, FPS = 1280, 720, 24
PAUSA, ABRE, FECHA, SILENCIO = 0.45, 0.2, 1.0, 3.2

AZUL, TERRA, BRANCO = (27, 42, 94), (212, 106, 58), (255, 255, 255)


def fonte(tam, peso="SemiBold"):
    for p in (f"/usr/share/fonts/opentype/inter/Inter-{peso}.otf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"):
        if os.path.exists(p):
            return ImageFont.truetype(p, tam)
    return ImageFont.load_default()


# bloco: (arquivo, duração de referência, legendas [(texto, início, fim)], cortes [(take, início)])
BLOCOS = [
    ("01a", 4.21, [("Você, da limpeza, é a linha de frente da nossa qualidade.", 0, 4.21)], [("01", 0)]),
    ("01b", 3.79, [("Avisou cedo, a gente resolve antes do próximo hóspede.", 0, 3.79)], [("02", 0)]),
    ("01c", 4.05, [("Ele sonhou com essa viagem:", 0, 1.95), ("vamos entregar boas lembranças.", 1.95, 4.05)], [("03", 0)]),
    ("02", 9.17, [("Chegou depois do checkout?", 0, 1.8), ("Antes de tocar em qualquer coisa, filme tudo:", 1.9, 5.15),
                  ("lixo, louça, mancha no sofá, ventilador quebrado.", 5.2, 9.17)],
     [("04", 0), ("06", 1.85), ("05a", 5.15), ("05b", 5.86), ("05c", 6.6), ("05d", 7.75)]),
    ("03", 9.25, [("Depois, teste tudo.", 0, 2.05), ("Luzes: uma lâmpada queimada.", 2.16, 4.55),
                  ("Controle: a TV não liga.", 4.64, 6.95), ("Gaveta: faltam talheres.", 7.04, 9.25)],
     [("07", 0), ("08", 4.6), ("09", 7.0)]),
    ("04", 5.25, [("Avise a equipe no WhatsApp e peça a reposição ao Kaique.", 0, 3.54), ("Sofá e ventilador também.", 3.56, 5.25)],
     [("10", 0), ("11", 3.55)]),
    ("05", 7.63, [("O Kaique chega com a sacola de finalização.", 0, 2.65), ("Troca a lâmpada, põe pilhas no controle", 2.72, 4.98),
                  ("e completa os talheres.", 5.04, 6.55), ("Resolvido!", 6.64, 7.63)],
     [("12", 0), ("13", 2.7), ("14", 3.85), ("15", 5.0), ("16", 6.55)]),
    ("06", 6.35, [("No banheiro, sifão vazando e vaso entupido.", 0, 3.4), ("Registre e chame o Gabriel, da manutenção.", 3.52, 6.35)],
     [("17", 0), ("18", 2.1), ("19", 3.45)]),
    ("07", 5.96, [("O Gabriel aciona o encanador.", 0, 1.95), ("Você recebe o profissional e segue a limpeza enquanto ele resolve.", 2.16, 5.96)],
     [("20", 0), ("21", 2.05), ("22", 4.6)]),
    ("08", 10.37, [("Agora, o padrão RIOS:", 0, 2.2), ("roupa de cama branca, lençol bem esticado,", 2.28, 5.3),
                   ("travesseiros alinhados, manta atravessada nos pés", 5.32, 8.5), ("e toalhas enroladas em cruz.", 8.52, 10.37)],
     [("23", 0), ("24", 2.25), ("25", 5.3)]),
    ("09", 6.53, [("Revise cômodo por cômodo. Tudo certo?", 0, 2.9), ("Grave o vídeo de entrega, nos mesmos ângulos do começo.", 3.04, 6.53)],
     [("26", 0), ("27", 2.95)]),
    ("10", 5.07, [("E então eles chegam.", 0, 1.62), ("Tudo limpo, tudo funcionando, tudo no lugar.", 1.64, 5.07)],
     [("28", 0), ("29a", 2.65), ("29b", 3.9)]),
    (None, SILENCIO, [], [("30a", 0), ("30b", 0.5), ("31", 1.0)]),
    ("11", 5.33, [("Cada detalhe importa.", 0, 2.1), ("Grandes experiências começam com o nosso cuidado.", 2.2, 5.33)],
     [("31", 0), ("32", 2.1)]),
]

AVALIACAO = "Nos sentimos em casa! Tudo impecável, organizado e preparado com muito carinho. Com certeza voltaremos!"
# rascunho das interfaces de cada take
INTERFACE = {
    "01": ("nome", "Paulo · RIOS Hospedagens"),
    "06": ("rec", None), "27": ("rec", None),
    "07": ("rotulo", "Lâmpada queimada"), "08": ("rotulo", "Controle sem pilha"), "09": ("rotulo", "Faltam talheres"),
    "10": ("conversa", ("Equipe RIOS", ["[vídeo da chegada]", "Lâmpada do quarto queimada", "Controle da TV sem pilha",
                                        "Faltam talheres", "Sofá manchado e ventilador quebrado", "@Kaique, consegue repor?"])),
    "11": ("resposta", "Kaique: Tô indo!"),
    "12": ("rotulo", "Sacola de finalização"),
    "13": ("feito", "Lâmpada"), "14": ("feito", "Controle"), "15": ("feito", "Talheres"), "16": ("feito", "Talheres"),
    "19": ("conversa", ("Gabriel · Manutenção", ["[2 fotos]", "Sifão da pia vazando e vaso entupido"])),
    "20": ("resposta", "Chamando: encanador"),
    "22": ("feito", "Sifão e vaso"),
    "24": ("rotulo", "1 · Roupa de cama branca    2 · Lençol esticado"),
    "25": ("rotulo", "3 · Manta atravessada nos pés    4 · Toalhas em cruz"),
    "26": ("pontos", [(0.22, 0.33), (0.38, 0.47), (0.50, 0.55), (0.25, 0.60), (0.56, 0.66), (0.72, 0.62), (0.86, 0.57)]),
    "31": ("avaliacao", AVALIACAO),
    "32": ("cartela", ("Cada detalhe importa.", "Grandes experiências começam com o nosso cuidado.")),
}


def duracao(arq):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", arq], capture_output=True, text=True)
    return float(r.stdout.strip())


def quadro(take):
    for pasta, nome in ((os.path.join(BASE, "quadros"), f"take-{take}.webp"),):
        p = os.path.join(pasta, nome)
        if os.path.exists(p):
            im = Image.open(p).convert("RGB")
            break
    else:
        im = Image.new("RGB", (L, A), (40, 44, 60))
        ImageDraw.Draw(im).text((L // 2, A // 2), f"take {take}", font=fonte(48), fill=BRANCO, anchor="mm")
    esc = max(L * 1.08 / im.width, A * 1.08 / im.height)
    return im.resize((round(im.width * esc), round(im.height * esc)), Image.LANCZOS)


# ---------------------------------------------------------------- linha do tempo
trechos = []   # (take, início, fim)
legendas = []  # (texto, início, fim)
audios = []    # (arquivo, início)
t = ABRE
for arq, ref, subs, cortes in BLOCOS:
    if arq:
        caminho = os.path.join(BASE, "audio", f"narracao-{arq}.mp3")
        dur = duracao(caminho)
        audios.append((caminho, t))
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
# junta trechos seguidos do mesmo take (o 31 atravessa o silêncio e o começo do último bloco)
juntos = []
for tk, a, b in trechos:
    if juntos and juntos[-1][0] == tk:
        juntos[-1] = (tk, juntos[-1][1], b)
    else:
        juntos.append((tk, a, b))
trechos = juntos
print(f"duração total: {TOTAL:.2f} s, {len(trechos)} trechos")
with open(os.path.join(AQUI, "linha-do-tempo.txt"), "w", encoding="utf-8") as f:
    for tk, a, b in trechos:
        f.write(f"take {tk:>3}  {a:6.2f} – {b:6.2f}  ({b - a:.2f} s)\n")
    f.write(f"total {TOTAL:.2f} s\n")

# ---------------------------------------------------------------- desenho
imagens = {tk: quadro(tk) for tk in {x[0] for x in trechos} if tk != "16"}
imagens["23a"] = quadro("04")
JOIA = os.path.join(AQUI, "_joia")
if not os.path.isdir(JOIA):
    os.makedirs(JOIA)
    subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(RAIZ, "public", "paulo", "joia.mp4"), "-vf", f"fps={FPS}",
                    os.path.join(JOIA, "%03d.png")], check=True)
joia = sorted(os.listdir(JOIA))


def caixa(d, xy, texto, f, fundo, cor=BRANCO, pad=(16, 9), raio=14, ancora="la"):
    x, y = xy
    l, tp, r, b = d.textbbox((0, 0), texto, font=f)
    w, h = r - l + 2 * pad[0], b - tp + 2 * pad[1]
    if ancora[0] == "m":
        x -= w // 2
    elif ancora[0] == "r":
        x -= w
    d.rounded_rectangle((x, y, x + w, y + h), raio, fill=fundo)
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


def interface(take, prog):
    """Camada RGBA com o rascunho da interface do take; prog = 0..1 dentro do trecho."""
    cam = Image.new("RGBA", (L, A), (0, 0, 0, 0))
    if take not in INTERFACE:
        return cam
    tipo, dado = INTERFACE[take]
    d = ImageDraw.Draw(cam)
    if tipo == "nome":
        caixa(d, (70, A - 210), dado, fonte(26), AZUL + (235,))
    elif tipo == "rotulo":
        caixa(d, (L // 2, 70), dado, fonte(26), TERRA + (240,), ancora="ma")
    elif tipo == "feito":
        caixa(d, (L // 2, 70), "✓  " + dado + " resolvido", fonte(26, "Bold"), (46, 140, 87, 240), ancora="ma")
    elif tipo == "resposta":
        caixa(d, (L - 70, 90), dado, fonte(28), (37, 150, 90, 240), ancora="ra", raio=22)
    elif tipo == "rec":
        d.ellipse((70, 66, 96, 92), fill=(220, 40, 40, 255))
        d.text((108, 62), "REC", font=fonte(28, "Bold"), fill=BRANCO)
    elif tipo == "conversa":
        titulo, linhas = dado
        x0, y0, w = L - 470, 60, 400
        h = 78 + 46 * len(linhas)
        d.rounded_rectangle((x0, y0, x0 + w, y0 + h), 22, fill=(236, 229, 221, 245))
        d.rounded_rectangle((x0, y0, x0 + w, y0 + 58), 22, fill=(7, 94, 84, 255))
        d.rectangle((x0, y0 + 36, x0 + w, y0 + 58), fill=(7, 94, 84, 255))
        d.text((x0 + 20, y0 + 14), titulo, font=fonte(24, "Bold"), fill=BRANCO)
        n = max(1, round(len(linhas) * min(1, prog * 1.6 + 0.2)))
        for i, ln in enumerate(linhas[:n]):
            caixa(d, (x0 + w - 16, y0 + 70 + 46 * i), ln, fonte(19, "Medium"), (220, 248, 198, 255), cor=(30, 40, 30), pad=(12, 7), raio=10, ancora="ra")
    elif tipo == "pontos":
        n = max(1, round(len(dado) * min(1, prog * 1.2 + 0.1)))
        brilho = Image.new("RGBA", (L, A), (0, 0, 0, 0))
        db = ImageDraw.Draw(brilho)
        for px, py in dado[:n]:
            x, y = px * L, py * A
            db.ellipse((x - 34, y - 34, x + 34, y + 34), fill=(255, 214, 120, 150))
            db.ellipse((x - 12, y - 12, x + 12, y + 12), fill=(255, 250, 225, 255))
        cam = Image.alpha_composite(cam, brilho.filter(ImageFilter.GaussianBlur(6)))
    elif tipo == "avaliacao":
        f = fonte(27, "Medium")
        linhas = quebra(d, "“" + dado + "”", f, 560)
        w, h = 640, 150 + 38 * len(linhas)
        x0, y0 = (L - w) // 2, (A - h) // 2 - 40
        d.rounded_rectangle((x0, y0, x0 + w, y0 + h), 26, fill=(255, 255, 255, 245))
        n = max(1, round(5 * min(1, prog * 2.5 + 0.1)))
        fe = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 46)
        for i in range(5):
            d.text((x0 + 40 + 56 * i, y0 + 26), "★", font=fe, fill=(245, 180, 40, 255) if i < n else (215, 215, 215, 255))
        for i, ln in enumerate(linhas):
            d.text((x0 + 40, y0 + 104 + 38 * i), ln, font=f, fill=(40, 44, 60, 255))
    elif tipo == "cartela":
        a = int(255 * min(1, max(0, (prog - 0.35) / 0.25)))
        if a:
            veu = Image.new("RGBA", (L, A), AZUL + (int(a * 0.86),))
            dv = ImageDraw.Draw(veu)
            try:
                logo = Image.open(os.path.join(RAIZ, "public", "logo.png")).convert("RGBA")
                logo = logo.resize((round(logo.width * 110 / logo.height), 110), Image.LANCZOS)
                r_, g_, b_, al = logo.split()
                branco = Image.merge("RGBA", (al.point(lambda v: 255), al.point(lambda v: 255), al.point(lambda v: 255), al.point(lambda v: v * a // 255)))
                veu.alpha_composite(branco, ((L - logo.width) // 2, 190))
            except Exception:
                pass
            dv.text((L // 2, 380), dado[0], font=fonte(52, "Bold"), fill=BRANCO + (a,), anchor="mm")
            dv.text((L // 2, 450), dado[1], font=fonte(30, "Medium"), fill=(255, 226, 205, a), anchor="mm")
            cam = Image.alpha_composite(cam, veu)
    return cam


def recorte(im, prog, sentido):
    """Aproximação lenta (ou recuo) sobre a imagem, para o quadro parado não ficar morto."""
    z = 1.0 + 0.08 * (prog if sentido else 1 - prog)
    w = im.width / (1.08 * z) * 1.08   # em z = 1 usa a imagem inteira; em 1,08 corta 8%
    h = w * A / L
    if h > im.height:
        h = im.height
        w = h * L / A
    x, y = (im.width - w) / 2, (im.height - h) / 2
    return im.resize((L, A), Image.BILINEAR, box=(x, y, x + w, y + h))


f_leg, f_tk = fonte(34), fonte(18, "Medium")
ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{L}x{A}", "-r", str(FPS), "-i", "-",
                       "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "25", "-preset", "slow", os.path.join(AQUI, "_video.mp4")],
                      stdin=subprocess.PIPE)
n_quadros = round(TOTAL * FPS)
for n in range(n_quadros):
    tt = n / FPS
    i = next((j for j, x in enumerate(trechos) if x[1] <= tt < x[2]), len(trechos) - 1)
    tk, a, b = trechos[i]
    prog = (tt - a) / max(b - a, 1e-6)
    base_tk = "15" if tk == "16" else tk
    fr = recorte(imagens[base_tk], prog if tk != "16" else 1.0, i % 2 == 0 or tk == "16")
    if tk == "23":   # varredura do antes para o depois, na mesma câmera
        antes = recorte(imagens["23a"], prog, i % 2 == 0)
        x = int(L * min(1, prog / 0.7))
        fr.paste(antes.crop((x, 0, L, A)), (x, 0))
        ImageDraw.Draw(fr).rectangle((x - 3, 0, x + 3, A), fill=(255, 236, 190))
    if tk == "30b":  # fusão da noite para a manhã
        fr = Image.blend(recorte(imagens["30a"], 1.0, True), fr, min(1, prog / 0.6))
    fr = fr.convert("RGBA")
    if tk == "16":   # o joinha do Paulo, clipe pronto com transparência (cor em cima, máscara embaixo)
        q = Image.open(os.path.join(JOIA, joia[min(len(joia) - 1, int((tt - a) * FPS) + 30)])).convert("RGB")
        cor, masc = q.crop((0, 0, q.width, q.height // 2)), q.crop((0, q.height // 2, q.width, q.height)).convert("L")
        hh = 520
        cor, masc = cor.resize((round(cor.width * hh / cor.height), hh)), masc.resize((round(cor.width * hh / cor.height), hh))
        fr.paste(cor, (L - cor.width - 30, A - hh), masc)
    fr = Image.alpha_composite(fr, interface(tk, prog))
    d = ImageDraw.Draw(fr)
    leg = next((x for x in legendas if x[1] <= tt < x[2] + 0.12), None)
    if leg and not (tk == "32" and prog > 0.35):
        caixa(d, (L // 2, A - 92), leg[0], f_leg if len(leg[0]) < 52 else fonte(28), (12, 18, 40, 190), ancora="ma", pad=(22, 11))
    d.text((L - 18, 14), f"take {tk}  ·  {tt:05.2f}", font=f_tk, fill=(255, 255, 255, 200), anchor="ra", stroke_width=2, stroke_fill=(0, 0, 0, 160))
    ff.stdin.write(fr.convert("RGB").tobytes())
ff.stdin.close()
ff.wait()

# ---------------------------------------------------------------- som
cmd = ["ffmpeg", "-y", "-v", "error", "-i", os.path.join(AQUI, "_video.mp4")]
filtros = []
for i, (arq, ini) in enumerate(audios):
    cmd += ["-i", arq]
    filtros.append(f"[{i + 1}:a]adelay={round(ini * 1000)}:all=1[a{i}]")
filtros.append("".join(f"[a{i}]" for i in range(len(audios))) + f"amix=inputs={len(audios)}:normalize=0,apad=whole_dur={TOTAL:.3f}[mix]")
cmd += ["-filter_complex", ";".join(filtros), "-map", "0:v", "-map", "[mix]", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-t", f"{TOTAL:.3f}",
        "-movflags", "+faststart", SAIDA]
subprocess.run(cmd, check=True)
os.remove(os.path.join(AQUI, "_video.mp4"))
print("ok", SAIDA)
