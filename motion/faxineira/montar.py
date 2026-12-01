"""Junta os arquivos do Tripo num so: faxineira.glb, com o esqueleto e as animacoes "andando" e "parada".

Uso: <python com bpy> motion/faxineira/montar.py <pasta com os .glb do Tripo> <saida.glb>
A pasta precisa ter faxineira-andando.glb e faxineira-parada.glb (ver README).
"""
import math
import sys

import bpy

ALTURA_M = 1.62      # o Tripo entrega o boneco com 1 m
TEXTURA_PX = 2048    # o Tripo entrega 4096; para um boneco pequeno na maquete, 2048 sobra

origem, saida = sys.argv[-2], sys.argv[-1]


def importar(arquivo):
    antes = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=arquivo)
    novos, ficam = [o for o in bpy.data.objects if o not in antes], []
    for o in novos:
        if o.type == "MESH" and o.parent is None:   # a esfera que o importador cria para os ossos
            bpy.data.objects.remove(o)
        else:
            ficam.append(o)
    return ficam


bpy.ops.wm.read_factory_settings(use_empty=True)
principal = importar(f"{origem}/faxineira-andando.glb")
esqueleto = next(o for o in principal if o.type == "ARMATURE")
malha = next(o for o in principal if o.type == "MESH")
esqueleto.name, malha.name, malha.data.name = "Esqueleto", "FaxineiraMalha", "FaxineiraMalha"

for o in importar(f"{origem}/faxineira-parada.glb"):   # so interessa a animacao
    bpy.data.objects.remove(o)

def curvas(acao):
    """As curvas da acao (o Blender 4.4 em diante guarda em camadas; antes, direto na acao)."""
    if getattr(acao, "layers", None):
        return [c for cam in acao.layers for tr in cam.strips for bolsa in tr.channelbags for c in bolsa.fcurves]
    return list(acao.fcurves)


nomes = {"walk": "andando", "idle": "parada"}
esqueleto.animation_data.action = None
for faixa in list(esqueleto.animation_data.nla_tracks):   # o importador ja cria uma faixa; refazemos todas
    esqueleto.animation_data.nla_tracks.remove(faixa)
passo = 0.0   # quanto a caminhada original anda por ciclo, nas unidades do Tripo
for acao in list(bpy.data.actions):
    acao.name = nomes.get(acao.name, acao.name)
    if acao.name == "andando":
        esqueleto.animation_data.action = acao
        pontos = []
        for quadro in acao.frame_range:
            bpy.context.scene.frame_set(int(quadro))
            pontos.append((esqueleto.matrix_world @ esqueleto.pose.bones["Hip"].matrix).translation.copy())
        passo = (pontos[1] - pontos[0]).length
        esqueleto.animation_data.action = None
    # A caminhada do Tripo desloca o quadril para a frente. No video quem move o boneco e a cena,
    # entao o deslocamento sai (a curva volta ao ponto de partida no fim do ciclo) e fica anotado o passo.
    for c in curvas(acao):
        if c.data_path == 'pose.bones["Hip"].location' and len(c.keyframe_points) > 1:
            pts = c.keyframe_points
            t0, t1, v0, v1 = pts[0].co.x, pts[-1].co.x, pts[0].co.y, pts[-1].co.y
            for k in pts:
                desc = (v1 - v0) * (k.co.x - t0) / (t1 - t0)
                k.co.y -= desc; k.handle_left.y -= desc; k.handle_right.y -= desc
            c.update()
    faixa = esqueleto.animation_data.nla_tracks.new()
    faixa.name = acao.name
    faixa.strips.new(acao.name, int(acao.frame_range[0]), acao)

usadas = {n.image for m in malha.data.materials for n in m.node_tree.nodes if n.type == "TEX_IMAGE" and n.image}
for img in list(bpy.data.images):
    if img not in usadas:
        bpy.data.images.remove(img)
    elif max(img.size) > TEXTURA_PX:
        img.scale(TEXTURA_PX, TEXTURA_PX)

# "Faxineira" e o no que o video move e gira (pes na origem, de frente para +Z no glTF / -Y no Blender).
# "Ajuste" guarda a altura real e o giro: o Tripo entrega o boneco com 1 m, olhando para +X.
fator = ALTURA_M / malha.dimensions.z
raiz = bpy.data.objects.new("Faxineira", None)
ajuste = bpy.data.objects.new("Ajuste", None)
for o in (raiz, ajuste):
    bpy.context.scene.collection.objects.link(o)
ajuste.parent = raiz
ajuste.scale = (fator, fator, fator)
ajuste.rotation_euler = (0, 0, math.radians(-90))
esqueleto.parent = ajuste
bpy.context.view_layer.update()

bpy.ops.export_scene.gltf(
    filepath=saida, export_format="GLB", export_image_format="JPEG", export_jpeg_quality=88,
    export_animations=True, export_animation_mode="NLA_TRACKS", export_yup=True,
)
print("pronto", saida, "| passo da caminhada:", round(passo * fator, 2), "m por ciclo")
