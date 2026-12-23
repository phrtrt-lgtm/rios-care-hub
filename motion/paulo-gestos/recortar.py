# Transforma um clipe do Paulo em fundo verde numa tira de quadros com transparência, para o topo das Novidades.
#
#   python -I motion/paulo-gestos/recortar.py <clipe.mp4> <saida-sem-extensao> <inicio_s> <fim_s> [espelhar] [quadros]
#
# Faz, em ordem: lê os quadros entre inicio e fim; espelha se pedido (o gesto para o outro lado); acha o peito em
# cada quadro (a abertura laranja da gola e a barra da camisa) e aplica o bordado oficial acompanhando o tronco;
# apaga o verde; corta todos os quadros na mesma caixa, centrada no corpo; monta a tira (quadro 0 à esquerda) em
# dois tamanhos, <saida>-g.webp e <saida>-p.webp, mais <saida>.json (quadros e onde fica a mão no fim)
# e <saida>-ver.jpg (os quadros sobre azul, para conferir).
#
# O bordado vem de tools/bordado.py do projeto do jogo (a IA nunca escreve o bordado). Outro caminho: BORDADO=<arquivo>.
import sys, os, json, subprocess, importlib.util, math
import numpy as np
from PIL import Image, ImageFilter

clipe, saida = sys.argv[1], sys.argv[2]
inicio, fim = float(sys.argv[3]), float(sys.argv[4])
espelhar = len(sys.argv) > 5 and sys.argv[5] in ("espelhar", "1", "sim")
N = int(sys.argv[6]) if len(sys.argv) > 6 else 11
LADO = 960                     # os quadros são trabalhados neste tamanho
ALTURAS = {"g": 560, "p": 420}  # altura de cada quadro nas duas tiras
# onde fica o bordado, medido no tronco: ao longo = da gola à barra; ao lado = para a direita de quem olha
AO_LONGO, AO_LADO, LARGURA = 0.17, 0.19, 0.23
FOLGA_GOLA = 0.06              # o bordado não encosta na abertura da gola
PROPORCAO = 1.16               # largura de cada quadro sobre a altura

caminho = os.environ.get("BORDADO", "C:/Users/pc/mare-alta/tools/bordado.py")
spec = importlib.util.spec_from_file_location("bordado", caminho)
bd = importlib.util.module_from_spec(spec)
spec.loader.exec_module(bd)
MODELO = bd.gerar(1200, bd.PESO_PADRAO)

info = json.loads(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=r_frame_rate", "-of", "json", clipe], capture_output=True, text=True).stdout)["streams"][0]
num, den = info["r_frame_rate"].split("/")
fps = float(num) / float(den)
antes_s = min(inicio, 0.08)
bruto = subprocess.run(
    ["ffmpeg", "-v", "error", "-ss", f"{inicio - antes_s:.3f}", "-t", f"{fim - inicio + antes_s + 0.12:.3f}", "-i", clipe, "-vf", f"scale={LADO}:{LADO}:flags=lanczos", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
    capture_output=True,
).stdout
quadros = np.frombuffer(bruto, dtype=np.uint8).reshape(-1, LADO, LADO, 3)
if espelhar:
    quadros = quadros[:, :, ::-1, :]
print("quadros lidos:", len(quadros), "a", fps, "por segundo", "| espelhado" if espelhar else "")


def tronco(q):
    """(gola, barra): o meio da abertura laranja da gola e o meio da barra da camisa."""
    a = q.astype(np.int32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    azul = (b > r + 22) & (b > g + 18) & (b > 55) & (r < 120)
    if azul.sum() < 2000:
        return None
    ys, xs = np.nonzero(azul)
    por_linha = np.bincount(ys, minlength=LADO)
    cheias = np.nonzero(por_linha > por_linha.max() * 0.35)[0]
    y_barra = int(cheias.max())
    faixa = (ys > y_barra - 26) & (ys <= y_barra)
    barra = np.array([xs[faixa].mean(), float(y_barra)])
    # laranja vivo com azul dos dois lados na mesma linha = abertura da gola (o filete da manga só tem azul de um lado)
    laranja = (r > 195) & (g > 60) & (g < 160) & (b < 60) & (r - g > 70)
    soma = np.cumsum(azul, axis=1).astype(np.int64)
    total = soma[:, -1:]
    janela = 46
    esq = soma - np.concatenate([np.zeros((LADO, janela), np.int64), soma[:, :-janela]], axis=1)
    dir_ = np.concatenate([soma[:, janela:], np.repeat(total, janela, axis=1)], axis=1) - soma
    cand = laranja & (esq > 6) & (dir_ > 6)
    cand[y_barra - 40:, :] = False
    if cand.sum() < 12:
        return None
    cy, cx = np.nonzero(cand)
    perto = np.abs(cx - np.median(cx)) < 40
    gola = np.array([cx[perto].mean(), cy[perto].mean()])
    return gola, barra


medidas = [tronco(q) for q in quadros]
validos = [i for i, m in enumerate(medidas) if m is not None]
if not validos:
    sys.exit("não achei o tronco em nenhum quadro")
gola = np.array([medidas[min(validos, key=lambda j: abs(j - i))][0] for i in range(len(quadros))])
barra = np.array([medidas[min(validos, key=lambda j: abs(j - i))][1] for i in range(len(quadros))])


def suave(v):
    p = np.pad(v, ((1, 1), (0, 0)), mode="edge")
    return p[:-2] * 0.25 + p[1:-1] * 0.5 + p[2:] * 0.25


gola, barra = suave(gola), suave(barra)


def espaco(q, g, h):
    """Quanto de camisa há do eixo do tronco até a borda, na altura do bordado (o menor de três linhas)."""
    a = q.astype(np.int32)
    r, gg, b = a[..., 0], a[..., 1], a[..., 2]
    # camisa = o que não é fundo verde nem pele ou filete laranja (a sombra do tecido continua sendo camisa)
    azul = (r < 125) & (gg - np.maximum(r, b) < 22)
    eixo = h - g
    L = float(np.hypot(*eixo))
    lado = np.array([eixo[1], -eixo[0]]) / L
    menor = 1e9
    for ao_longo in (AO_LONGO - 0.045, AO_LONGO, AO_LONGO + 0.045):
        base = g + ao_longo * eixo
        ultimo, fora, achou = 0, 0, False
        for d in range(int(0.7 * L)):
            x, y = int(round(base[0] + d * lado[0])), int(round(base[1] + d * lado[1]))
            dentro = 0 <= x < LADO and 0 <= y < LADO and azul[y, x]
            if dentro:
                ultimo, fora, achou = d, 0, True
            else:
                fora += 1
                if fora > (5 if achou else int(0.08 * L)):
                    break
        menor = min(menor, ultimo)
    return float(menor)


livre = np.array([[espaco(quadros[i], gola[i], barra[i])] for i in range(len(quadros))])
livre = suave(suave(suave(suave(livre))))[:, 0]
print("quadros sem tronco achado:", len(quadros) - len(validos))


def bordar(q, g, h, livre_px):
    eixo = h - g
    L = float(np.hypot(*eixo))
    lado = np.array([eixo[1], -eixo[0]]) / L
    # cabe inteiro na camisa: se o tronco vira e o peito encurta, o bordado encolhe e chega para o meio
    largura = max(0.14 * L, min(LARGURA * L, 0.86 * livre_px - FOLGA_GOLA * L))
    dist = max(FOLGA_GOLA * L + largura / 2, min(AO_LADO * L, 0.90 * livre_px - largura / 2))
    centro = g + AO_LONGO * eixo + dist * lado
    giro = math.degrees(math.atan2(eixo[0], eixo[1]))
    b = MODELO.copy()
    b.putalpha(b.split()[3].filter(ImageFilter.MaxFilter(int(9 * 80 / max(largura, 40)) | 1)))
    b = b.rotate(giro, resample=Image.BICUBIC, expand=True)
    esc = largura / 1200
    b = b.resize((max(4, round(b.width * esc)), max(4, round(b.height * esc))), Image.LANCZOS)
    x0, y0 = round(centro[0] - b.width / 2), round(centro[1] - b.height / 2)
    base = Image.fromarray(q, "RGB").convert("RGBA")
    lum = np.array(base.crop((x0, y0, x0 + b.width, y0 + b.height)).convert("L"), dtype=np.float32)
    fora = np.array(b.split()[3]) < 10
    ref = np.median(lum[fora]) if fora.any() else lum.mean()
    fator = np.clip(0.94 + 0.25 * (lum - ref) / max(ref, 1), 0.86, 1.04)
    cor = np.array(b, dtype=np.float32)
    cor[..., :3] *= fator[..., None]
    sombra = Image.new("RGBA", b.size, (0, 0, 0, 0))
    sombra.putalpha(b.split()[3].filter(ImageFilter.GaussianBlur(0.7)).point(lambda v: v * 0.35))
    base.alpha_composite(sombra, (x0 + 1, y0 + 1))
    base.alpha_composite(Image.fromarray(np.clip(cor, 0, 255).astype("uint8"), "RGBA"), (x0, y0))
    return base.convert("RGB")


def sem_verde(im):
    a = np.asarray(im).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    sobra = g - np.maximum(r, b)
    alfa = np.clip(1.0 - (sobra - 26.0) / 58.0, 0.0, 1.0)
    g2 = np.where(sobra > 0, np.maximum(r, b) + np.minimum(sobra, 5.0) * alfa, g)   # tira o reflexo verde da borda
    out = Image.fromarray(np.dstack([r, g2, b, alfa * 255.0]).astype(np.uint8), "RGBA")
    out.putalpha(out.split()[3].filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.6)))
    return out


# os N quadros da tira, do começo ao fim do gesto
i0 = int(round(antes_s * fps))
i1 = min(len(quadros) - 1, i0 + int(round((fim - inicio) * fps)))
escolhidos = [int(round(i0 + (i1 - i0) * k / (N - 1))) for k in range(N)]
prontos = [sem_verde(bordar(np.ascontiguousarray(quadros[i]), gola[i], barra[i], livre[i])) for i in escolhidos]

# caixa comum: centrada no corpo em repouso (assim o gesto espelhado cai no mesmo lugar), de 7% do topo à base e
# mais larga que o quadro, para a mão esticada caber dos dois lados
xc = float(barra[i0][0])
topo = int(LADO * 0.07)
alt_caixa = LADO - topo
larg_caixa = int(LADO * PROPORCAO * alt_caixa / LADO)
x0 = int(round(xc - larg_caixa / 2))


def cortar(im):
    tela = Image.new("RGBA", (larg_caixa, alt_caixa), (0, 0, 0, 0))
    tela.paste(im.crop((max(0, x0), topo, min(LADO, x0 + larg_caixa), LADO)), (max(0, -x0), 0))
    return tela


cortados = [cortar(p) for p in prontos]
for nome, alt in ALTURAS.items():
    larg = round(alt * larg_caixa / alt_caixa)
    tira = Image.new("RGBA", (larg * N, alt), (0, 0, 0, 0))
    for k, c in enumerate(cortados):
        tira.paste(c.resize((larg, alt), Image.LANCZOS), (k * larg, 0))
    arq = f"{saida}-{nome}.webp"
    tira.save(arq, quality=82, method=6)
    print(arq, tira.size, f"{os.path.getsize(arq) / 1024:.0f} KB")

# a mão no último quadro: o ponto de pele mais longe da gola
u = np.asarray(cortados[-1]).astype(np.int32)
pele = (u[..., 3] > 160) & (u[..., 0] > 185) & (u[..., 0] - u[..., 2] > 85) & (u[..., 1] > 120) & (u[..., 1] < u[..., 0] - 25)
ys, xs = np.nonzero(pele)
gx, gy = gola[i1][0] - x0, gola[i1][1] - topo
k = int(np.argmax((xs - gx) ** 2 + (ys - gy) ** 2))
mao = [round(float(xs[k]) / larg_caixa, 4), round(float(ys[k]) / alt_caixa, 4)]
json.dump({"quadros": N, "proporcao": round(larg_caixa / alt_caixa, 4), "mao": mao}, open(f"{saida}.json", "w"))

lv = round(300 * larg_caixa / alt_caixa)
ver = Image.new("RGB", (lv * N, 300), (22, 28, 74))
for k, c in enumerate(cortados):
    m = c.resize((lv, 300), Image.LANCZOS)
    ver.paste(m, (k * lv, 0), m)
ver.save(f"{saida}-ver.jpg", quality=88)
print("mão no fim:", mao)
