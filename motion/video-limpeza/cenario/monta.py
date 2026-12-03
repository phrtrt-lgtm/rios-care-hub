# Apartamento do vídeo de treinamento, em blocos, no Blender.
#
#   /opt/blender-venv/bin/python motion/video-limpeza/cenario/monta.py [câmera ...]
#
# Lê a mesma planta da maquete do portal (motion/maquete/cena.py, modelo apto2) e monta as caixas em 3D.
# Grava cenario/apartamento.blend e um guia por câmera em cenario/guias/<câmera>.png. O guia é a planta
# exata que o GPT Image pinta; nada aqui é imagem final.
#
# Coleções: "base" (o que as duas vistas têm), "maquete" (divisórias de 1 m, como na casa de bonecas)
# e "interior" (divisórias inteiras e as paredes da frente dos quartos e do banheiro, com vão de porta).
import math
import os
import sys

import bpy
from mathutils import Vector

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, "..", "..", ".."))
CENA_PY = os.path.join(RAIZ, "motion", "maquete", "cena.py")
GRUPOS = {"base", "decoracao", "ar_sala", "tv_sala", "ar_q1", "ar_q2", "tv_q1", "tv_q2", "blackout",
          "lavadora", "cafeteira", "purificador", "varanda"}
HP, YM, YW = 2.7, 3.6, 7.0
PAREDE = (240, 229, 210)


def caixas(alt_divisoria):
    src = open(CENA_PY, encoding="utf-8").read()
    src = src[:src.index("def projeta")]
    src = src.replace("def divisoria(x, y0, y1, alt=1.0):", f"def divisoria(x, y0, y1, alt={alt_divisoria}):")
    argv, sys.argv = sys.argv, ["cena.py", AQUI, "2048x1360", "apto2"]
    ns = {"__file__": CENA_PY, "__name__": "cena"}
    try:
        exec(compile(src, CENA_PY, "exec"), ns)
    finally:
        sys.argv = argv
    return [c for c in ns["CAIXAS"] if c[7] in GRUPOS]


def fora_de_cena(c):
    x0, x1, y0, y1, z0, z1, cor, g = c
    # a planta alta ao lado da mesa de jantar tapa a porta de entrada na câmera-mestra
    return g == "decoracao" and 7.3 < x0 < 8.2 and 1.3 < y0 < 2.2


baixas = [c for c in caixas(1.0) if not fora_de_cena(c)]
altas = [c for c in caixas(HP) if not fora_de_cena(c)]
def guarda_corpo(c):
    # o vidro da varanda só entra na vista de maquete: nas câmeras de dentro ele fica na frente da lente
    return c[6] == (198, 204, 210) and c[3] <= 1.3 and (c[3] - c[2] <= 0.06 or c[1] - c[0] <= 0.06)


comuns = [c for c in baixas if c in altas and not guarda_corpo(c)]
so_maquete = [c for c in baixas if c not in altas or guarda_corpo(c)]
so_interior = [c for c in altas if c not in baixas]


def parede_frente(x0, x1, p0, p1):
    """Parede em y = YM entre x0 e x1, com vão de porta de p0 a p1."""
    y0, y1 = YM - 0.02, YM + 0.1
    return [(x0, p0, y0, y1, 0, HP, PAREDE, "interior"), (p1, x1, y0, y1, 0, HP, PAREDE, "interior"),
            (p0, p1, y0, y1, 2.1, HP, PAREDE, "interior")]


so_interior += parede_frente(0, 4.5, 3.4, 4.3) + parede_frente(4.5, 8.3, 7.2, 8.1) + parede_frente(8.3, 9.9, 8.7, 9.5)
# ventilador de coluna na sala (o que aparece quebrado no começo)
ESCURO, INOX = (52, 58, 70), (198, 204, 210)
comuns += [(4.55, 4.95, 2.9, 3.3, 0, 0.05, ESCURO, "base"), (4.72, 4.78, 3.07, 3.13, 0.05, 1.2, INOX, "base"),
           (4.5, 5.0, 3.0, 3.16, 1.2, 1.7, ESCURO, "base")]

bpy.ops.wm.read_factory_settings(use_empty=True)
cena = bpy.context.scene
materiais = {}


def material(cor):
    if cor not in materiais:
        m = bpy.data.materials.new("cor_%02x%02x%02x" % cor)
        m.use_nodes = True
        b = m.node_tree.nodes["Principled BSDF"]
        b.inputs["Base Color"].default_value = tuple((v / 255) ** 2.2 for v in cor) + (1,)
        b.inputs["Roughness"].default_value = 0.85
        materiais[cor] = m
    return materiais[cor]


def colecao(nome, lista):
    col = bpy.data.collections.new(nome)
    cena.collection.children.link(col)
    for i, (x0, x1, y0, y1, z0, z1, cor, g) in enumerate(lista):
        bpy.ops.mesh.primitive_cube_add(size=1, location=((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))
        o = bpy.context.object
        o.scale = (max(x1 - x0, 0.004), max(y1 - y0, 0.004), max(z1 - z0, 0.004))
        o.name = f"{g}_{i:03d}"
        o.data.materials.append(material(cor))
        for c in list(o.users_collection):
            c.objects.unlink(o)
        col.objects.link(o)
    return col


colecao("base", comuns)
col_maquete = colecao("maquete", so_maquete)
col_interior = colecao("interior", so_interior)

mundo = bpy.data.worlds.new("mundo")
mundo.use_nodes = True
mundo.node_tree.nodes["Background"].inputs[0].default_value = (0.9, 0.93, 1, 1)
mundo.node_tree.nodes["Background"].inputs[1].default_value = 1.1
cena.world = mundo
sol = bpy.data.objects.new("sol", bpy.data.lights.new("sol", "SUN"))
sol.data.energy = 2.5
sol.data.angle = math.radians(8)
sol.rotation_euler = (math.radians(50), 0, math.radians(-25))
cena.collection.objects.link(sol)

# câmera: (posição, alvo, lente em mm, vista[, (largura, altura)])
# O vídeo é vertical (9:16). Só a maquete tem guia vertical próprio ("maquete_v", vista da ponta da cozinha,
# para o apartamento comprido caber em pé); os cômodos foram reenquadrados na pintura a partir dos guias 16:9.
CAMERAS = {
    "mestra":   ((6.0, -1.8, 1.6), (5.7, 4.0, 1.0), 17, "interior"),
    "tv":       ((4.4, 1.5, 1.4), (0.0, 2.6, 1.0), 22, "interior"),
    "quarto":   ((4.1, 3.95, 1.5), (1.7, 6.3, 0.8), 18, "interior"),
    "banheiro": ((9.2, 3.8, 1.5), (9.0, 7.0, 0.8), 16, "interior"),
    "porta":    ((10.4, 3.2, 1.5), (10.4, 7.0, 1.15), 24, "interior"),
    "cozinha":  ((12.4, 2.3, 1.6), (12.4, 7.0, 0.95), 20, "interior"),
    "maquete":  ((17.5, -12.5, 13.0), (7.6, 3.4, 0.6), 50, "maquete"),
    "maquete_v": ((27.5, -2.0, 15.5), (7.4, 4.0, -0.8), 38, "maquete", (720, 1280)),
}
for nome, (pos, alvo, lente, vista, *_) in CAMERAS.items():
    cam = bpy.data.objects.new("cam_" + nome, bpy.data.cameras.new("cam_" + nome))
    cam.location = pos
    cam.rotation_euler = (Vector(alvo) - Vector(pos)).to_track_quat("-Z", "Y").to_euler()
    cam.data.lens = lente
    cam.data.sensor_width = 36
    cena.collection.objects.link(cam)

cena.render.engine = "CYCLES"
cena.cycles.samples = 24
cena.cycles.use_denoising = True
cena.render.resolution_x, cena.render.resolution_y = 1280, 720
cena.view_settings.view_transform = "Standard"
cena.camera = bpy.data.objects["cam_mestra"]
col_maquete.hide_render = True
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(AQUI, "apartamento.blend"))

for nome in (sys.argv[1:] or list(CAMERAS)):
    vista = CAMERAS[nome][3]
    cena.render.resolution_x, cena.render.resolution_y = CAMERAS[nome][4] if len(CAMERAS[nome]) > 4 else (1280, 720)
    col_maquete.hide_render = vista != "maquete"
    col_interior.hide_render = vista != "interior"
    cena.camera = bpy.data.objects["cam_" + nome]
    cena.render.filepath = os.path.join(AQUI, "guias", nome + ".png")
    bpy.ops.render.render(write_still=True)
    print("guia", nome)
