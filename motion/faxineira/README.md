# Faxineira (boneco do vídeo de limpeza)

Personagem para o vídeo que explica, na maquete do apartamento, como as limpezas devem funcionar, com a
narração do Paulo. Esta pasta guarda só os assets e os roteiros que os geraram; o vídeo ainda não existe.
Fica fora do build.

Ela foi desenhada no estilo do Mini Paulo (a mesma polo azul com detalhe laranja e o bordado), com
avental terracota, calça azul-marinho e tênis branco.

## O que tem aqui

| Pasta | O que é | Para que serve |
|---|---|---|
| `referencias/` | `frente`, `esquerda`, `costas` (1024×1536, fundo branco) | A identidade da personagem. É a referência de todo desenho novo e a entrada do modelo 3D |
| `poses/` | 12 poses com fundo transparente (1024×1536), vistas de cima a ~35°, como a maquete | Colar direto na pintura da maquete, ou servir de guia para animar o modelo 3D |
| `modelo/faxineira.glb` | Modelo 3D com esqueleto e duas animações (8 MB) | three.js ou Blender |
| `previas/` | Provas: poses e modelo 3D em cima da maquete, folha de poses, vistas, teste no three.js | Conferir sem abrir nada |

Poses: `parada`, `andando` (com o cesto de produtos), `varrendo`, `aspirando`, `passando-pano` (com o balde),
`roupa-de-cama` (pilha de lençóis e toalhas), `arrumando-cama` (esticando o lençol), `banheiro` (ajoelhada,
luva, esponja e borrifador), `bancada` (luva, pano e borrifador), `lixo`, `foto-final` (celular, registrando
o imóvel pronto) e `joinha`.

Todas olham para a esquerda de quem vê; espelhe a imagem para o outro lado (o bordado fica invertido, mas
no tamanho da maquete não se lê). Na maquete de 2048 px ela tem uns 150 px de altura.

## O modelo 3D

- Nó `Faxineira`: é o que o vídeo move e gira. Pés na origem, de frente para +Z (glTF), 1,62 m.
- Animações: `andando` (2,3 s, em laço) e `parada` (15 s, em laço).
- **A caminhada é no lugar.** O original do Tripo andava 2,16 m por ciclo; ao mover o boneco pela cena,
  use essa velocidade (0,94 m/s) para o pé não escorregar.
- 41 ossos, sem dedos (as mãos são rígidas). Malha de 182 mil triângulos, texturas de 2048 px.
- Não há animação de limpeza no modelo: o Tripo só tem as prontas (andar, parar, correr…). Varrer, passar
  pano etc. existem como pose desenhada. Para tê-las em 3D é preciso animar o esqueleto no Blender.
- De perto o rosto perde para o desenho (é o mesmo limite do Paulo do Tripo). Serve pequeno, na maquete.

## Como foi feito

1. **Desenhos**: GPT Image (`gpt-image-2.6-sunburst`, `quality: high`), pelo endpoint de edição, sempre
   com uma imagem de referência. A `frente` usou o Mini Paulo (`public/resumo/paulo-ola.webp`) como
   referência de estilo; `esquerda`, `costas` e as poses usaram a `frente`. As poses saem com
   `background: transparent`. Texto fixo de toda pose:

   > Same character as the reference image, identical face, hair bun, navy polo with orange trim and chest
   > logo, terracotta waist apron, navy trousers, white sneakers, same 3D animated-film style. *(a ação)*
   > Seen from a high three-quarter isometric angle, camera about 35 degrees above the horizon looking
   > down, like a small figurine in an isometric apartment diorama; her body is turned toward the
   > bottom-left. Full body and all props fully visible with margin. Transparent background, no floor, no
   > furniture, only a very soft small contact shadow under her feet.

2. **Modelo 3D**: Tripo, `multiview_to_model` com frente, esquerda e costas; depois `animate_rig` e
   `animate_retarget` (`preset:walk`, `preset:idle`). Os ids das tarefas estão em
   `modelo/tarefas-tripo.json`: enquanto o Tripo guardar as tarefas, dá para baixar os arquivos brutos de
   novo e pedir outra animação pronta a partir da tarefa `esqueleto`.
3. **Montagem**: `montar.py` (Blender) junta os dois arquivos animados num só, tira o deslocamento da
   caminhada, põe a altura real, vira o boneco de frente e reduz as texturas.

```bash
# os .glb brutos do Tripo (faxineira-andando.glb e faxineira-parada.glb) numa pasta
python motion/faxineira/montar.py <pasta dos brutos> motion/faxineira/modelo/faxineira.glb

# provas
python motion/faxineira/prova.py motion/faxineira/modelo/faxineira.glb public/melhorias/apto2/base.webp 106.37 prova.png
python -I motion/faxineira/previa-poses.py
```

`montar.py` e `prova.py` rodam no Python do Blender (ou `pip install bpy`); `prova.py` também usa o Pillow.

Feito em 2026-12-01: 15 imagens no GPT Image e 85 créditos no Tripo.
