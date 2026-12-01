"""Prova da faxineira.glb: renderiza o boneco na camera da maquete (sem perspectiva, 35 graus de altura)
e cola na pintura da maquete, na escala dela. Serve para conferir o modelo, o esqueleto e as animacoes.

Uso: <python com bpy> motion/faxineira/prova.py modelo/faxineira.glb <maquete base.webp> <px por metro> <saida.png>
"""
import math
import sys

import bpy
from mathutils import Vector

glb, fundo, px_m, saida = sys.argv[-4], sys.argv[-3], float(sys.argv[-2]), sys.argv[-1]
LADO = 420                      # quadro de cada boneco, em pixels da maquete
ALTURA_CAM = math.radians(35)   # a mesma de motion/maquete/cena.py

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=glb)
esq = next(o for o in bpy.data.objects if o.type == "ARMATURE")
raiz = bpy.data.objects["Faxineira"]
acoes = {a.name: a for a in bpy.data.actions}
print("animacoes", {n: tuple(round(x) for x in a.frame_range) for n, a in acoes.items()})

cena = bpy.context.scene
cena.render.engine = "CYCLES"
cena.cycles.device = "CPU"
cena.cycles.samples = 48
cena.render.film_transparent = True
cena.render.resolution_x = cena.render.resolution_y = LADO
cena.view_settings.view_transform = "Standard"
mundo = bpy.data.worlds.new("m"); cena.world = mundo; mundo.use_nodes = True
mundo.node_tree.nodes["Background"].inputs[0].default_value = (1.0, 0.86, 0.72, 1)
mundo.node_tree.nodes["Background"].inputs[1].default_value = 1.1
bpy.ops.object.light_add(type="SUN", rotation=(math.radians(50), 0, math.radians(-40)))
bpy.context.object.data.energy = 2.6
bpy.ops.object.camera_add()
cam = bpy.context.object; cena.camera = cam
cam.data.type = "ORTHO"; cam.data.ortho_scale = LADO / px_m
alvo = Vector((0, 0, 0.8))
cam.location = alvo + Vector((0, -math.cos(ALTURA_CAM), math.sin(ALTURA_CAM))) * 10
cam.rotation_euler = (math.pi / 2 - ALTURA_CAM, 0, 0)

# (animacao, fracao do ciclo, giro do boneco em graus, ponto do piso na pintura de 2048 px)
quadros = [("parada", 0.1, 20, (728, 750)), ("andando", 0.15, 70, (936, 884)), ("andando", 0.55, -60, (1306, 969)),
           ("andando", 0.4, 160, (1591, 765)), ("parada", 0.5, -25, (790, 581))]
partes = []
for i, (nome, fr, giro, ponto) in enumerate(quadros):
    acao = acoes[nome]
    esq.animation_data_clear(); esq.animation_data_create(); esq.animation_data.action = acao
    cena.frame_set(int(acao.frame_range[0] + fr * (acao.frame_range[1] - acao.frame_range[0])))
    raiz.rotation_mode = "XYZ"; raiz.rotation_euler = (0, 0, math.radians(giro))
    cena.render.filepath = f"{saida}.{i}.png"
    bpy.ops.render.render(write_still=True)
    partes.append((cena.render.filepath, ponto))

from PIL import Image  # noqa: E402  (so para a colagem)
base = Image.open(fundo).convert("RGBA")
# o pe do boneco (origem, z=0) cai neste ponto do quadro
pe_y = LADO / 2 + alvo.z * math.cos(ALTURA_CAM) * px_m
for arq, (x, y) in partes:
    base.alpha_composite(Image.open(arq), (int(x - LADO / 2), int(y - pe_y)))
base.convert("RGB").save(saida)
tira = Image.new("RGBA", (LADO * len(partes), LADO), (40, 46, 84, 255))
for i, (arq, _) in enumerate(partes):
    tira.alpha_composite(Image.open(arq), (i * LADO, 0))
tira.convert("RGB").save(saida.replace(".png", "-tira.png"))
