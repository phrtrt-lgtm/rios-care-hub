# Equipe do vídeo de limpeza (personagens novos)

Personagens no estilo do Mini Paulo e da faxineira (`motion/faxineira/`), para o vídeo de
treinamento da equipe de limpeza. Kaique e Gabriel fechados em 2026-12-02.

| Personagem | Papel no vídeo | Base |
|---|---|---|
| Gabriel | gerencia as manutenções (chama o bombeiro) | foto enviada pelo gestor (o de óculos) |
| Kaique | apoio operacional: troca e reposição de itens | foto enviada pelo gestor (o de boné) |

`opcoes/`: três tentativas de cada um (2026-12-02), mais uma segunda rodada do Gabriel, frente, corpo inteiro, fundo branco,
1024×1536, e as folhas `folha-gabriel.jpg` / `folha-kaique.jpg` para comparar.

- Gabriel 1: lente escura como na foto, cinto de ferramentas. 2: lente transparente, calça cáqui.
  3: lente âmbar clara (olho visível), calça cargo azul com bolsa de ferramentas.
- Gabriel 4, 5 e 6 (2ª rodada, `folha-gabriel-2a-rodada.jpg`): o gestor disse que ele é bem magrelo, tem o
  cabelo mais ralinho e é "meio biruta". Mesmas três lentes e roupas das opções 1, 2 e 3, com corpo
  magro, cabelo fino e liso e cara de palhaço da turma.
- Kaique 1: boné preto para trás, calça cáqui. 2: boné azul, calça azul e pochete terracota.
  3: sem boné.

Gerados no GPT Image (`gpt-image-2.6-sunburst`, high, `/v1/images/edits`), com a foto da pessoa
mais duas referências de estilo (`public/resumo/paulo-ola.webp` e
`motion/faxineira/referencias/frente.webp`). As fotos de origem não ficam no repositório.

Depois da escolha: vistas de lado e de costas, poses por cena e, se for o caso, o modelo 3D,
como foi feito com a faxineira.

## Escolhas (2026-12-02)

- **Kaique: opção 3, sem boné. Fechado.** Ficha em `kaique/` (`frente`, `esquerda`, `costas`,
  `vistas.jpg`), as duas vistas novas geradas a partir da frente.
- **Gabriel: opção 4A** (a 4 "só um pouquinho menos magrelo"). **Fechado.** Ficha em `gabriel/`
  (`frente`, `esquerda`, `costas`, `vistas.jpg`). Lado e costas foram refeitos uma vez: na
  primeira tentativa o cabelo saiu volumoso, e ele tem o cabelo ralo. As outras tentativas
  continuam em `opcoes/`.

## Fichas que faltavam (2026-12-02, para o vídeo)

- `faxineira/` (`frente`, `esquerda`, `costas`): a mesma faxineira de `motion/faxineira/`, **sem o
  logotipo na polo** (o briefing pede uniforme de limpeza sem logo). É esta a ficha usada no vídeo.
- `paulo/` (`corpo-inteiro`, `meio-corpo`): o Mini Paulo de sempre, com a polo da RIOS.
- `encanador/frente.webp`: uns 50 anos, boné e bigode grisalhos, macacão jeans, caixa de
  ferramentas vermelha e chave de cano. Sem marca nenhuma.
- `hospedes/familia.webp`: pai, mãe, filha adolescente e filho de uns 10 anos, com quatro malas
  de bordo (azul-marinho, terracota, azul-claro e laranja). Escolha minha; o briefing só diz "hóspedes".
- `higienizadora/frente.webp` (2026-12-03, pedido do gestor: "preciso de um personagem para
  higienizar o sofá"): profissional da equipe de higienização que o Gabriel agenda. Mulher de uns
  30 anos, pele morena, cabelo cacheado preso no alto com faixa azul-clara, macacão branco de
  manga curta com gola, punhos e listra lateral azul-claros, luvas de borracha azul-claras, tênis
  branco e a extratora (máquina branca e azul-clara com bocal transparente). Terceirizada, sem
  marca nenhuma. Ser mulher e o uniforme são escolhas minhas.

O que foi feito com elas está em `motion/video-limpeza/README.md`.
