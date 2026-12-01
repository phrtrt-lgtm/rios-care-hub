"""Cola as poses desenhadas na pintura da maquete, na escala dela, para conferir tamanho e angulo.

Uso: python -I motion/faxineira/previa-poses.py   (a partir da raiz do repositorio; precisa do Pillow)
"""
from PIL import Image

AQUI = "motion/faxineira"
ALTURA_PX = 150   # a faxineira em pe na maquete de 2048 px (1,62 m a 106 px por metro, vista de cima)

base = Image.open("public/melhorias/apto2/base.webp").convert("RGBA")


def recorte(nome):
    im = Image.open(f"{AQUI}/poses/{nome}.webp").convert("RGBA")
    return im.crop(im.getbbox())


fator = ALTURA_PX / recorte("parada").height
# (pose, ponto do pe na pintura, espelhar). Os pontos foram escolhidos no olho, so para a previa.
onde = [("roupa-de-cama", (470, 505), False), ("arrumando-cama", (800, 640), True), ("varrendo", (728, 760), False),
        ("aspirando", (936, 890), True), ("banheiro", (1215, 690), False), ("bancada", (1560, 792), True),
        ("passando-pano", (1306, 975), False), ("foto-final", (1700, 930), True)]
for nome, (x, y), espelhar in onde:
    im = recorte(nome)
    im = im.resize((round(im.width * fator), round(im.height * fator)), Image.LANCZOS)
    if espelhar:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    base.alpha_composite(im, (x - im.width // 2, y - im.height + 8))
base.convert("RGB").save(f"{AQUI}/previas/poses-na-maquete.jpg", quality=88)
