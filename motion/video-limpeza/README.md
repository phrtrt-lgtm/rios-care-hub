# Vídeo de treinamento da limpeza

Plano em `PLANEJAMENTO.md`, aprovado pelo gestor em 2026-12-02. Em 2026-12-03 ele pediu quatro
mudanças, todas já aplicadas:

1. **Formato de celular em pé** (9:16). Antes era 16:9.
2. **Vídeo gerado no MAGI-2**, por ser muito mais barato.
3. **Sem a parte da roupa de cama** (antiga cena 08) e **sem o encerramento** com a frase da
   marca e a foto dos quatro juntos. O vídeo termina na avaliação do hóspede.
4. **"Controle" com o "o" fechado** no bloco 03 da narração.

No mesmo dia ele respondeu "em pé, pode ser o A, sotaque certo": a faxineira filma com o celular
em pé (takes 06 e 27 refeitos), a boca do Paulo fica no modelo A e o sotaque está aprovado. Li
isso também como o sim para o vídeo, e **a primeira versão completa está pronta**:

- `video-limpeza.mp4` — 1080×1920, 25 quadros por segundo, com legenda (78,5 s na primeira versão);
- `video-limpeza-sem-legenda.mp4` — o mesmo, sem a legenda.

**Segunda versão, no mesmo dia, depois de o gestor assistir** (os dois arquivos acima foram
substituídos; agora têm 81,7 s). Ele pediu seis coisas e todas entraram:

1. **Sem "nos mesmos ângulos do começo"**: o bloco 09 foi regravado ("Grave o vídeo de entrega.").
2. **Ao chegar, ela filma só se houver problema**: o bloco 02 foi regravado ("Se tiver algum
   problema, filme antes de tocar em qualquer coisa").
3. **O take do Gabriel entra inteiro** (5,1 s): o bloco 07 foi cortado na pausa (`narracao-07a`
   e `-07b`) e havia 2,7 s só com a trilha entre os dois (`RESPIRO` em `montagem/monta.py`; na
   terceira versão a fala do 07a ficou mais longa e o respiro caiu para 0,6 s).
4. **O Paulo do "Resolvido!"** (take 16) deixou de ser o clipe do portal por cima da cena e
   virou um take próprio, no estilo do vídeo, com a boca sincronizada.
5. **A foto do sifão** (take 19) foi refeita com o celular virado para o lado certo.
6. **Telas de celular de verdade** nos takes 10, 19 e 31, no lugar das telas pretas (seção
   "Telas de celular").

**Terceira versão, no mesmo dia: a higienização do sofá** (os dois arquivos foram substituídos
de novo; agora têm 91,5 s). O gestor explicou: "o sofá manchado deve ser informado ao Gabriel,
pois é ele quem agenda com a equipe de higienização", pediu um personagem para higienizar o sofá
e o take da higienização, e liberou passar de 1min30. O que entrou:

1. **O sofá saiu do aviso ao Kaique.** Bloco 04 regravado: "Avise a equipe no WhatsApp e peça a
   reposição ao Kaique. O ventilador também." (o ventilador ficou com o Kaique: escolha minha).
2. **O sofá vai para o Gabriel.** Bloco 06 regravado, com a frase "O sofá manchado também vai pra
   ele." sobre o quadro da mancha (`05s` na montagem: o quadro do take 05c com outra conversa).
3. **O Gabriel agenda a higienização.** Bloco 07a: "O Gabriel aciona o encanador e agenda a
   higienização do sofá.", com dois balões no take dele. Bloco 07b: "Você recebe os profissionais
   e segue a limpeza enquanto eles resolvem: o encanador no banheiro, a higienização no sofá."
4. **Personagem nova:** a higienizadora (`motion/equipe/higienizadora/`), sem logotipo.
5. **Take novo: 24** (ela tirando a mancha com a extratora), gerado no MAGI-2 **pela Higgsfield**,
   porque a fila da Atlas travou de novo. Entram só os primeiros 2,9 s (depois a espuma escorre
   do sofá). **O 25 (o sofá limpo) ainda é quadro parado com aproximação de câmera**: o pedido
   ficou preso na Atlas. Os dois passam só com trilha, depois da fala (`RESPIRO["07b"]`). O
   take 21 (maquete) continua o antigo, sem a higienizadora: o quadro novo, com ela no sofá,
   está em `quadros/pendentes/take-21.webp`.
6. **Trilha estendida:** a música tem 80 s e o vídeo passou disso. `audio/estende-trilha.py`
   repete um trecho de quatro compassos e grava `audio/trilha-estendida.mp3` (ver "Som").

O `narracao-07.mp3` inteiro saiu da pasta (está no histórico do Git).

**Quarta versão, no mesmo dia: o capricho** (101,9 s). O gestor: "Paulo deve falar para a
faxineira prestar atenção nos detalhes e tentar entregar o mais limpo possível; pense em uma
maneira melhor para colocar no vídeo." Entrou o bloco 08, entre a virada e a revisão:

1. **Três detalhes em close** (`32a` espelho, `32b` cantinho do rodapé, `32c` ralo do box),
   imagens paradas com movimento de câmera, no ritmo dos quatro problemas do começo. Cada um
   ganha selo verde, uma nota e um brilho (interface `brilho` em `montagem/monta.py`).
2. **O Paulo na câmera** (take 33, boca sincronizada no modelo A): "Entregue o mais limpo
   possível: é no detalhe que o hóspede repara."
3. **Trilha:** estendida de novo, agora com oito compassos repetidos (99,2 s).

O porquê de cada escolha está na seção 10 do `PLANEJAMENTO.md`.

**O gestor ainda não viu a quarta versão**, nem confirmou de ouvido as anteriores. E eu não
ouço: as falas novas, a trilha (e a emenda dela), os efeitos e a mistura do som foram
conferidos só por medida (ver "Som").

## Pastas

| Pasta | O que tem |
|---|---|
| `audio/` | `trilha.mp3` (ElevenLabs Music, 80 s, instrumental), `trilha-estendida.mp3` (a mesma com um trecho repetido, 99,2 s, feita por `estende-trilha.py`) e a narração do Paulo em 13 blocos (`narracao-01a.mp3` … `narracao-10.mp3`; não existe a 11, que saiu do roteiro; a 08 de hoje é o capricho, não a antiga da roupa de cama), voz clonada "Paulo Henrique Rios" da ElevenLabs, modelo `eleven_v4`, **com o pedido de sotaque carioca**. `mede-chiado.py` e `mede-vogal.py` são as duas conferências por medida (ver "Voz"). |
| `cenario/` | `monta.py` monta o apartamento de 2 quartos no Blender a partir da planta da maquete (`motion/maquete/modelos/apto2.py`) e renderiza um guia por câmera em `guias/`. `pintados/` são os cenários pintados no estilo do filme; os que valem para o vídeo são os verticais: `mestra-v.webp` (sala limpa), `mestra-suja-v.webp` (a sala como o hóspede deixou) e `maquete-v.webp`. Os horizontais ficaram como fonte. |
| `quadros/` | 39 quadros em pé (1008×1792), um por take: é a imagem inicial de cada take para a IA de vídeo. `take-23-antes.webp` e `take-23.webp` são o par da virada. |
| `animatic/` | `monta.py` junta quadros, narração, legendas e as interfaces em rascunho e grava `../animatic.mp4` (720×1280). `linha-do-tempo.txt` sai do mesmo script, com o tempo de cada take. |
| `teste-labial/` | A primeira frase do Paulo em dois modelos de sincronização labial, lado a lado (README lá). O gestor escolheu o A. |
| `takes/` | Os 28 clipes do vídeo: 24 do MAGI-2 (o `take-24` veio pela Higgsfield, sem som) e os quatro de boca sincronizada (`take-01`, `take-03`, `take-16`, `take-33`). Os do MAGI-2 estão recomprimidos (x264, crf 21), com o som que o modelo gerou, que não é usado. |
| `montagem/` | `monta.py` faz o vídeo final: clipes, quadros parados, interfaces, legenda, narração, trilha e efeitos. |

Personagens: `motion/equipe/` (Paulo, faxineira sem logotipo, Kaique, Gabriel, encanador, higienizadora, família de hóspedes).

## Como refazer

```bash
/opt/blender-venv/bin/python motion/video-limpeza/cenario/monta.py            # todas as câmeras
/opt/blender-venv/bin/python motion/video-limpeza/cenario/monta.py maquete_v  # só a maquete em pé
python3 motion/video-limpeza/animatic/monta.py                                # animatic.mp4
python3 motion/video-limpeza/montagem/monta.py                                # video-limpeza.mp4 (2 minutos)
python3 motion/video-limpeza/montagem/monta.py --sem-legenda                  # video-limpeza-sem-legenda.mp4
python3 motion/video-limpeza/montagem/monta.py --so-tempos                    # só a linha do tempo, sem montar
python3 motion/video-limpeza/audio/estende-trilha.py 19.2                     # trilha-estendida.mp3 (+19,2 s)
```

A montagem usa a mesma linha do tempo do animatic. De cada clipe de 5,2 s só entra um trecho:
o dicionário `CLIPE`, no começo do script, diz de que segundo ele parte e em que velocidade.
Take sem arquivo em `takes/` aparece como quadro parado, então dá para montar com o vídeo pela
metade. Trocar legenda, rótulo, corte, trilha ou efeito é mexer no script e rodar de novo, sem
gasto.

O animatic lê a duração real de cada áudio: trocar um `narracao-NN.mp3` e rodar de novo já
reposiciona os cortes e as legendas. No vídeo (quarta versão) a narração soma 79,4 s; com
0,45 s de respiro entre blocos (`PAUSA`), os respiros extras (`RESPIRO`: 0,4 s da resposta do
Kaique, 0,6 s do Gabriel, 4,5 s da higienização do sofá, 0,3 s do sorriso do Paulo e 0,5 s da
gravação de entrega), 2,2 s da virada sem fala (`VIRADA`) e 7,0 s do fim com a avaliação
(`FINAL`), fecha em 101,9 s. O
animatic não tem os respiros e mostra os takes 24 e 25 como quadros parados.

Quadros: GPT Image (`gpt-image-2.6-sunburst`, `quality: high`, `/v1/images/edits`). **O tamanho
precisa ser múltiplo de 16: em pé, 9:16 é `1008x1792`** (deitado, `1792x1008`; 1920×1080 é
recusado).

**Como os quadros viraram verticais.** Os interiores foram recompostos pelo GPT Image a partir
dos quadros 16:9 aprovados, mais as fichas dos personagens, com o pedido de manter os rostos
entre 15% e 72% da altura e deixar o quarto de baixo livre para a legenda. A guia vertical do
Blender não serviu dentro dos cômodos (fatias estreitas, parede na frente). Só a maquete tem
guia vertical própria: a câmera `maquete_v`, pintada com a maquete horizontal como referência
de estilo. A sala tem um quadro-mestre limpo e um sujo, e os takes 04, 05, 06, 27 e 28 saem
deles, para o cenário não mudar de um take para o outro.

## Vídeo: MAGI-2 (etapa 5, feita em 2026-12-03)

- Onde roda: Atlas Cloud, `sand-ai/magi-2/image-to-video`. Parâmetros: `prompt`, `image`
  (o quadro inicial), `last_image` (opcional) e `duration` (inteiro, de 5 a 30). **Não há
  parâmetro de formato**: o vídeo sai no formato do quadro inicial. Sai em 1080p e com som (o
  som dele é descartado).
- Preço: **US$ 0,08 por segundo**; o take mínimo, de 5 s, custa US$ 0,40.
- Chamada: `POST https://api.atlascloud.ai/api/v1/model/generateVideo`; acompanhar em
  `GET /api/v1/model/prediction/{id}` até `status: completed` e ler `outputs[0]`. Imagem local
  vira endereço público por `POST /api/v1/model/uploadMedia` (multipart, `file=@…`).
- O MAGI-2 também existe na Higgsfield (`magi_2`), mas a conta de lá tinha 15,79 créditos em
  2026-12-03 e um take de 5 s custa 12,5.
- **Resultado:** 23 takes, um pedido cada, nenhum refeito; de 3,5 a 5 minutos por take, cinco
  ao mesmo tempo. Saem com 1080×1920, 25 quadros por segundo e 5,2 s. O estilo, o cenário e os
  personagens se mantiveram. O pedido de cada take está na seção 8 do plano (bloco fixo mais a
  ação), em inglês, sempre com "a tela do celular fica vazia" e "sem música, sem vozes".
- **O que vi de errado, quadro a quadro:**
  - take 11 (Kaique na loja): no meio do clipe o rosto oscila (a boca fecha, o bigode muda). A
    montagem usa só o começo, a 0,85 da velocidade;
  - take 14 (pilhas): aos 2,5 s o clipe muda de enquadramento sozinho. Entra só o começo;
  - takes 02, 21 e 26 (maquete): os bonecos são grandes para o apartamento, como já eram nos
    quadros aprovados;
  - take 03: o clipe de boca tem 4,0 s e o trecho 4,5 s; o último meio segundo é o quadro final
    parado (ele de olhos fechados, sorrindo).
- **Não viraram vídeo:** os quatro closes do take 05 e os takes 23 e 30 (o movimento é feito na
  montagem) e o take 16 (o clipe pronto do joinha, por cima do take 15).

## Telas de celular

A tela não é colada na montagem: ela já vem **desenhada no quadro inicial** e o MAGI-2 anima o
quadro. O pedido de imagem é uma edição do quadro que existia ("a mesma imagem, com uma
mudança: a tela está ligada e mostra…"), com o texto da tela escrito por extenso. O pedido de
vídeo troca a frase "a tela do celular fica vazia" por "a tela fica ligada, nítida e estável: o
texto não muda" e diz onde os dedos tocam. Funcionou na primeira tentativa nos três takes:

| Take | Tela | O que os dedos fazem |
|---|---|---|
| 10 | Conversa "Equipe RIOS" (três recados, o campo com "@Kaique, consegue repor?" e o teclado) | Os polegares digitam em cima do teclado e, no fim, um deles vai ao botão de enviar |
| 19 | Câmera do celular mostrando o sifão, com o botão de foto | O polegar fica no botão de foto |
| 31 | "Avalie sua estadia": cinco estrelas vazias, o comentário e o botão "Publicar" | O polegar toca as estrelas uma a uma (cada uma fica dourada na hora) e aperta "Publicar" |

Na montagem, o cartão de conversa do take 10 e o cartão de avaliação do take 31 saíram (a tela
do celular já mostra); ficaram os sons, no instante de cada toque (medido no clipe: as estrelas
acendem por volta de 0,7, 1,5, 2,3, 3,1 e 3,3 s), e o selo "Avaliação publicada". O take 31 é mais curto que
o trecho: o último quadro fica parado (`CONGELA`) enquanto o selo entra e a imagem escurece.

Limites que vi: texto pequeno sai quase certo ("Làmpada", tecla "retorno" borrada); o texto da
tela não muda enquanto ela digita; no take 31 o botão fica dourado, e não mais escuro, ao ser
apertado.

**Não feitos: takes 06, 27 e 11.** Os quadros com a tela estão em `quadros/pendentes/` (a câmera
gravando a sala, nos dois vídeos, e o celular do Kaique com a conversa e "Tô indo!"). Os pedidos
de vídeo ficaram parados em "processing" na Atlas por mais de uma hora, sem cobrança
(`charge_status: pending`); os do vídeo usam os takes antigos, de tela preta. Se aqueles pedidos
terminarem, a Atlas cobra US$ 0,40 de cada um (são nove ao todo, contando os repetidos) e o
arquivo pode ser baixado pelo id em `GET /api/v1/model/prediction/{id}`: take 06,
`9c68cc0ff6d34cdb881096c37778d426` ou `a410386550184829ba0a3595935fea48`; take 27,
`bcac1c1237a94610b1f611bf228a96b8`; take 11, `ca36d68caf8443e9b2c778e08063fa40`. **Pedido que
fica mais de 15 minutos em "processing" travou**: um pedido novo, sozinho, saiu em 8 minutos.

## Boca do Paulo

Modelo A, o que o gestor escolheu: OmniHuman 2.0 na Atlas (`bytedance/avatar-omni-human-v2.0`),
imagem do quadro mais o bloco de narração. Sai em 720×1280 e é ampliado na montagem. Conferi a
sincronia por medida: o som embutido em cada clipe casa com o som do vídeo final exatamente onde
o clipe começa (0,20 s no take 01 e 8,94 s no take 03).

O take 16 ("Resolvido!") é do mesmo modelo, a partir do quadro do take 01 com o joinha. O modelo
recusa áudio com menos de 4 s: a palavra foi enviada com 0,5 s de silêncio antes e silêncio
depois até 4,2 s, e a montagem usa o clipe a partir de 0,48 s. Conferido do mesmo jeito: a
palavra do clipe cai em 43,65 s do vídeo, onde a narração diz "Resolvido!".

## Som

- **Trilha:** `audio/trilha.mp3`, ElevenLabs Music (`eleven_music_v2_5`), pedido de violão de
  nylon, shaker, piano elétrico e baixo, instrumental. A transcrição automática não achou letra
  cantada, mas **ninguém ouviu ainda**. Na montagem ela fica 19 dB abaixo da voz enquanto ele
  fala e sobe 9 dB onde não há fala (a higienização do sofá, a virada e a avaliação).
- **Trilha estendida:** o vídeo passou dos 80 s da música. Em vez de gerar outra (seria uma
  música diferente da que o gestor já ouviu), `audio/estende-trilha.py` procura na parte calma
  os dois instantes mais parecidos a uma distância próxima da pedida e volta de um para o outro
  com uma fusão de 60 ms. **A distância é sempre um número inteiro de batidas** (0,6 s cada, 100
  por minuto): antes o script escolhia só pela semelhança do som, e a primeira montagem da quarta versão (que
  chegou a ser enviada ao gestor) saiu com uma emenda de 19,17 s, que deixava a batida 29 ms fora
  do lugar dali em diante (medido pela fase da batida); corrigido e enviado de novo no mesmo dia. Hoje: oito compassos, 19,2 s; o trecho de
  13,0 s a 32,2 s toca duas vezes e a trilha passa a 99,2 s. A montagem usa
  `trilha-estendida.mp3` quando o vídeo é mais longo que a original e ainda a estica 3% para
  acabar junto. Conferido por medida: semelhança de 0,997 entre os dois lados da emenda, nenhum
  degrau na onda e a fase da batida igual antes e depois (0,283 s e 0,287 s). **Ninguém ouviu a
  emenda.**
- **Efeitos:** sintetizados no script, sem arquivo: três notas para o "resolvido" (joinha e
  encanador), uma nota por item consertado, por detalhe conferido, por ponto de luz e por estrela, um estalo por
  mensagem e um sopro na virada. São baixos de propósito.
- **Volume geral:** medido e levado a -16 LUFS, com limitador.
- O som que o MAGI-2 gera junto com cada take não entra no vídeo.

## Voz (o Paulo é carioca)

Eu não ouço áudio. Há duas medidas, e as duas cobrem só uma parte do que o ouvido pega: quem
confirma é o gestor.

**Sotaque.** A primeira gravação (`eleven_v4` sem pedido de sotaque) saiu com sotaque errado; o
gestor avisou que isso já tinha acontecido em outra produção. **Toda fala do Paulo começa com
`[strong carioca accent from Rio de Janeiro]`** (as marcas de tom, como `[warmly]`, vêm depois).
`python3 audio/mede-chiado.py arquivo.mp3` lista cada som de "s" com o ponto onde a energia se
concentra. No carioca o "s" de fim de sílaba (hó**s**pede, depoi**s**) é chiado e fica entre 2 e
3,5 kHz; o "s" comum (**s**ofá, pe**ç**a) fica entre 5,5 e 7 kHz. Na gravação antiga os "s" de fim
de sílaba estavam em 5 a 6,5 kHz; na nova, em 2,2 a 3,7 kHz. O "r" e a melodia da fala a medida
não cobre.

**"Controle" (2026-12-03).** O gestor ouviu o primeiro "o" de "controle" com a entonação
errada. A medida achou o erro no bloco 03, onde a palavra vem sozinha ("Controle: a TV não
liga"): a voz leu com "ó" aberto. `python3 audio/mede-vogal.py arquivo.mp3 inicio fim` dá o
primeiro formante (F1) da vogal a cada 10 ms; o "ô" fechado fica entre 400 e 460 Hz e o "ó"
aberto entre 520 e 590 Hz. O bloco 03 antigo media 523 a 582 Hz; o bloco 05 ("pilhas no
controle") já estava certo, em 432 Hz, e não foi regravado. O bloco 03 foi regravado com a
palavra escrita **"Contrôle"** no texto enviado à voz (a legenda continua "Controle"): 422 Hz.
Foram duas grafias com duas tomadas cada; o gestor ouviu e preferiu a primeira variação, e é a
primeira tomada dela que está em `narracao-03.mp3`. O início e o fim da palavra vêm de uma
transcrição com tempo por palavra (`whisper-1`, `timestamp_granularities[]=word`).

## O que mudou em relação ao plano original

- **Ordem da cena 02:** o take 06 (ela filmando) vem antes dos quatro closes do take 05, porque a
  narração diz "filme tudo" e só depois lista lixo, louça, mancha e ventilador.
- **Take 09** mostra só a mão contando os talheres (visto de cima).
- **Take 15** é um plano médio do Kaique completando a gaveta, em vez da vista de cima.
- **Take 16** era o clipe pronto `public/paulo/joia.mp4` por cima do take 15; na segunda versão é
  um take próprio do Paulo (ver "Boca do Paulo").
- **Take 23** não gera vídeo: uma varredura troca a sala suja pela limpa. Com a saída da roupa
  de cama ele ficou sem fala (2,2 s).
- **Takes 06 e 27:** o celular fica em pé (pedido do gestor em 2026-12-03), na altura do
  peito, com os cotovelos dobrados.
- **Selos de "feito":** "Lâmpada trocada", "Controle com pilhas", "Talheres completos" e
  "Sifão e vaso consertados" (no animatic estava "Talheres resolvido").
- **Fim:** depois da chegada dos hóspedes vêm só a passagem do tempo (takes 30a e 30b) e a
  avaliação (take 31).

## Escolhas minhas que o gestor ainda não confirmou

- Hóspedes: família de quatro (pai, mãe, filha adolescente, filho de uns 10 anos).
- Logotipo: Paulo, Kaique e Gabriel com o logo da RIOS; a faxineira sem (briefing); o encanador
  sem marca nenhuma.
- "Ventilador quebrado" é um ventilador de coluna. No depois ele aparece de pé e funcionando. A
  fala manda avisar o Kaique ("O ventilador também."): o gestor só falou do sofá, e deixei o
  ventilador onde estava. Se for com o Gabriel, é regravar os blocos 04 e 06.
- Os três detalhes do capricho (espelho, cantinho, ralo) e o lugar da cena (depois da virada).
- A higienizadora: mulher, macacão branco com azul-claro, sem logotipo; e a ordem da cena (o
  encanador termina e depois vem a higienização, só com trilha).
- A trilha (estilo e volume) e os efeitos sonoros.

## Pendências

- **O gestor assistir à quarta versão** e dizer o que mudar. Trocar um take custa US$ 0,40.
- **O gestor ouvir** as falas regravadas (blocos 02 e 09 na segunda versão; 04, 06, 07a e 07b na
  terceira; 08 na quarta), a trilha com a emenda, os efeitos e o "controle" do bloco 03. Ele assistiu às duas
  primeiras versões e não reclamou do som.
- **Takes 06, 27 e 11 com a tela ligada** (quadros prontos em `quadros/pendentes/`).
- **Take 25 (o sofá limpo) em vídeo** e **take 21 (maquete) com a higienizadora**: pedidos presos
  na fila do MAGI-2 da Atlas em 2026-12-03 (ids `634107c9d08e40a6be8e1f7e9b380b25` e
  `334fab5435f94426b1da254a416c3925`; também o 24, `4429460dacd94227a6f70639408c4a87` e
  `8eb5c796cbdf4bce99ce32984b712af3`, que não é mais preciso). Enquanto `charge_status` é
  `pending` nada é cobrado; se completarem, a Atlas cobra US$ 0,40 de cada. Para usar: salvar em
  `takes/take-25.mp4` (e `take-21.mp4`, trocando também `quadros/take-21.webp`) e rodar a
  montagem. A Higgsfield ficou com 3,29 créditos (um take custa 12,5).
- **O gestor confirmar o ventilador**: a fala manda avisar o Kaique.
- Ninguém viu o vídeo num celular de verdade.

## Custos

- **2026-12-02:** ElevenLabs, cerca de 7.200 créditos de narração e 4.033 de um teste labial em
  16:9 (descartado na troca para vertical). GPT Image em high, cerca de 50 imagens.
- **2026-12-03:** ElevenLabs, cerca de 570 créditos (quatro tomadas do bloco 03) e 4.033 do
  teste labial B. Atlas Cloud, US$ 0,38 do teste labial A (o saldo voltou: em 2026-12-02 ela
  respondia `insufficient balance`). GPT Image em high, cerca de 38 imagens (os quadros
  verticais e as refeitas).
- **2026-12-03, produção:** Atlas Cloud, US$ 9,20 de MAGI-2 (23 takes de 5 s a US$ 0,08 por
  segundo) e cerca de US$ 0,38 da boca do take 03. ElevenLabs, 900 créditos da trilha. GPT Image,
  duas imagens (o celular em pé).
- **2026-12-03, segunda versão:** Atlas Cloud, US$ 1,60 de MAGI-2 (quatro takes cobrados: 10, 19
  e duas versões do 31) e cerca de US$ 0,38 da boca do take 16. ElevenLabs, 584 créditos (blocos
  02 e 09, duas tomadas cada). GPT Image, oito imagens. Nove pedidos de MAGI-2 ficaram travados,
  sem cobrança.
- **2026-12-03, terceira versão (higienização do sofá):** ElevenLabs, 1.110 créditos (blocos 04,
  06, 07a e 07b, duas tomadas cada; ficou a primeira). GPT Image, quatro imagens (a ficha da
  higienizadora, os quadros 24 e 25 e a maquete com ela). Higgsfield, 12,5 créditos (take 24 no
  MAGI-2). Atlas Cloud, nada cobrado: quatro pedidos de MAGI-2 presos na fila. A trilha não foi
  gerada de novo (emenda feita por script).
- **2026-12-03, quarta versão (o capricho):** ElevenLabs, 396 créditos (bloco 08, duas tomadas).
  GPT Image, quatro imagens (três detalhes e o Paulo). Atlas Cloud, cerca de US$ 0,55 da boca do
  take 33 (6 s no OmniHuman 2.0).
