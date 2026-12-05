"""Cobre os e-mails das capturas de tela e emenda as duas capturas do e-mail numa tira para a rolagem.

uso: python3 mascara.py <pasta com t01.png ... t11.png (capturas originais)> <pasta de saída>

As capturas originais não ficam no repositório (têm e-mails de verdade). Este arquivo só guarda as posições.
"""
import sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ENT, SAI = sys.argv[1], sys.argv[2]
os.makedirs(SAI, exist_ok=True)


def fonte(tam, peso="Regular"):
    return ImageFont.truetype(f"/usr/share/fonts/opentype/inter/Inter-{peso}.otf", tam)


def troca(im, cx, texto, tam, peso="Regular", folga=(10, 8)):
    """Apaga a caixa (x0, y0, x1, y1) com a cor do fundo ao lado e escreve o texto na cor do texto que estava ali."""
    x0, y0, x1, y1 = cx
    a = np.asarray(im.crop(cx)).reshape(-1, 3).astype(int)
    fundo = tuple(int(v) for v in np.median(np.asarray(im.crop((x1 + 14, y0, x1 + 40, y1))).reshape(-1, 3), axis=0))
    dist = np.abs(a - np.array(fundo)).sum(axis=1)
    cor = tuple(int(v) for v in np.median(a[dist > dist.max() * 0.7], axis=0))
    d = ImageDraw.Draw(im)
    d.rectangle((x0 - folga[0], y0 - folga[1], x1 + folga[0], y1 + folga[1]), fill=fundo)
    d.text((x0, (y0 + y1) // 2), texto, font=fonte(tam, peso), fill=cor, anchor="lm")


def tarja(im, cx, texto):
    """Tarja clara com um rótulo, para o e-mail de quem convida."""
    d = ImageDraw.Draw(im)
    d.rectangle((cx[0] - 6, cx[1] - 6, cx[2] + 2, cx[3] + 4), fill=(255, 255, 255))
    d.rounded_rectangle(cx, 12, fill=(226, 232, 244))
    d.text(((cx[0] + cx[2]) // 2, (cx[1] + cx[3]) // 2), texto, font=fonte(29, "Medium"), fill=(70, 86, 120), anchor="mm")


ims = {f"t{i:02d}": Image.open(os.path.join(ENT, f"t{i:02d}.png")).convert("RGB") for i in range(1, 12)}

troca(ims["t02"], (138, 948, 580, 994), "seu@email.com.", 39)
troca(ims["t05"], (120, 1014, 543, 1052), "seu@email.com", 37)
troca(ims["t09"], (269, 390, 664, 426), "seu@email.com", 35)
for y0, y1 in ((880, 926), (1107, 1150), (1220, 1262)):
    tarja(ims["t08"], (156, y0 - 2, 502, y1 + 2), "e-mail da RIOS")

# tira do e-mail: a mesma mensagem em duas alturas de rolagem (t01 em cima, t02 mais abaixo)
a, b = (np.asarray(ims[k]).astype(int) for k in ("t01", "t02"))
igual = np.abs(a - b).mean(axis=(1, 2)) < 1.0
topo = 268                                                                     # fim da barra fixa de cima (ela muda de tom ao rolar; medido à mão)
base = len(igual) - next(i for i in range(len(igual)) if not igual[::-1][i])  # começo da barra fixa de baixo
erro = {D: np.abs(a[1300:1800, 100:980] - b[1300 - D:1800 - D, 100:980]).mean() for D in range(900, 1000)}
D = min(erro, key=erro.get)
alt = base - topo
tira = Image.new("RGB", (1080, alt + D), "white")
tira.paste(ims["t01"].crop((0, topo, 1080, base)), (0, 0))
tira.paste(ims["t02"].crop((0, topo, 1080, base)), (0, D))
tira.save(os.path.join(SAI, "t01-tira.png"))
print(f"barra de cima até {topo}, barra de baixo desde {base}, deslocamento {D} (erro {erro[D]:.2f})")
open(os.path.join(SAI, "tira.txt"), "w").write(f"{topo} {base} {D}\n")
for k, im in ims.items():
    im.save(os.path.join(SAI, f"{k}.png"))
