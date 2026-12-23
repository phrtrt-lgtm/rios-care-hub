# Gestos do Paulo no topo das Novidades

O Paulo do topo de `/novidades` não fala: ergue o braço para o cartão escolhido (`src/components/novidades/PauloMaestro.tsx`).
Cada gesto é uma tira de 11 quadros com transparência em `public/feed/paulo/<gesto>-g.webp` (computador, 560 px de altura)
e `-p.webp` (celular, 420 px).

## De onde vêm

1. **Pose base**, pintada no GPT Image: o Mini Paulo de frente, cortado nas coxas, braços baixos com as palmas para cima,
   boca fechada, **polo lisa**, fundo verde chapado (#19E650). Arquivo: `C:/Users/pc/mare-alta/art/novidades-paulo/v2-cabeca-grande/paulo-base.png`.
2. **Três clipes no MAGI-2** (Atlas Cloud, `sand-ai/magi-2/image-to-video`, 5 s, US$ 0,40 cada, ~3 min), todos saindo da pose base:
   `m1-diagonal.mp4` (braço em diagonal para cima), `m2-cima.mp4` (braço reto para cima) e `m3-lado.mp4` (braço esticado para o lado).
   Ficam em `C:/Users/pc/mare-alta/art/novidades-paulo/clipes/`. O pedido descreve o gesto, câmera parada, boca fechada,
   "chega na pose em um segundo e segura" e o fundo verde sem sombra. O modelo escolhe o braço; o outro lado sai espelhando.
3. **`recortar.py`** transforma o clipe na tira: lê os quadros do trecho, espelha se pedido, acha o tronco em cada quadro
   (a abertura laranja da gola e a barra da camisa), aplica o bordado oficial acompanhando o peito (a IA nunca escreve o
   bordado; vem de `tools/bordado.py` do projeto do jogo), apaga o verde e monta a tira.

## Refazer as tiras

Um comando por vez (cada um leva cerca de um minuto):

```bash
C=C:/Users/pc/mare-alta/art/novidades-paulo/clipes
python -I motion/paulo-gestos/recortar.py $C/m1-diagonal.mp4 public/feed/paulo/diagonal-esq 0.20 1.40
python -I motion/paulo-gestos/recortar.py $C/m1-diagonal.mp4 public/feed/paulo/diagonal-dir 0.20 1.40 espelhar
python -I motion/paulo-gestos/recortar.py $C/m2-cima.mp4     public/feed/paulo/cima         0.25 1.10
python -I motion/paulo-gestos/recortar.py $C/m3-lado.mp4     public/feed/paulo/lado-dir     0.12 0.80
python -I motion/paulo-gestos/recortar.py $C/m3-lado.mp4     public/feed/paulo/lado-esq     0.12 0.80 espelhar
```

Os dois números são o começo e o fim do gesto no clipe, em segundos. O script também grava `<saida>-ver.jpg` (os quadros
sobre azul, para conferir) e `<saida>.json`: **apague os dois de `public/` antes de publicar**. A posição da mão no último
quadro (`mao` em `PauloMaestro.tsx`) foi medida na folha de conferência; a do `.json` erra no gesto para cima.

## Gesto novo

Gere o clipe a partir da mesma pose base (o repouso tem que ser o mesmo quadro), recorte, e acrescente o nome em `GESTOS`
(`PauloMaestro.tsx`) e na lista de gestos por vaga (`CartoesNoAr.tsx`). Arquivo trocado ganha nome novo, por causa do cache.
