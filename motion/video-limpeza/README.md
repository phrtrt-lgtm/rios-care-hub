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

- `video-limpeza.mp4` — 78,5 s, 1080×1920, 25 quadros por segundo, com legenda;
- `video-limpeza-sem-legenda.mp4` — o mesmo, sem a legenda.

**O gestor ainda não assistiu.** E eu não ouço: trilha, efeitos e a mistura do som foram
conferidos só por medida (ver "Som").

## Pastas

| Pasta | O que tem |
|---|---|
| `audio/` | `trilha.mp3` (ElevenLabs Music, 80 s, instrumental) e a narração do Paulo em 11 blocos (`narracao-01a.mp3` … `narracao-10.mp3`; não existem a 08 nem a 11, que saíram do roteiro), voz clonada "Paulo Henrique Rios" da ElevenLabs, modelo `eleven_v4`, **com o pedido de sotaque carioca**. `mede-chiado.py` e `mede-vogal.py` são as duas conferências por medida (ver "Voz"). |
| `cenario/` | `monta.py` monta o apartamento de 2 quartos no Blender a partir da planta da maquete (`motion/maquete/modelos/apto2.py`) e renderiza um guia por câmera em `guias/`. `pintados/` são os cenários pintados no estilo do filme; os que valem para o vídeo são os verticais: `mestra-v.webp` (sala limpa), `mestra-suja-v.webp` (a sala como o hóspede deixou) e `maquete-v.webp`. Os horizontais ficaram como fonte. |
| `quadros/` | 33 quadros em pé (1008×1792), um por take: é a imagem inicial de cada take para a IA de vídeo. `take-23-antes.webp` e `take-23.webp` são o par da virada. |
| `animatic/` | `monta.py` junta quadros, narração, legendas e as interfaces em rascunho e grava `../animatic.mp4` (720×1280). `linha-do-tempo.txt` sai do mesmo script, com o tempo de cada take. |
| `teste-labial/` | A primeira frase do Paulo em dois modelos de sincronização labial, lado a lado (README lá). O gestor escolheu o A. |
| `takes/` | Os 25 clipes do vídeo: 23 do MAGI-2 e os dois de boca sincronizada (`take-01`, `take-03`). Os do MAGI-2 estão recomprimidos (x264, crf 21), com o som que o modelo gerou, que não é usado. |
| `montagem/` | `monta.py` faz o vídeo final: clipes, quadros parados, interfaces, legenda, narração, trilha e efeitos. |

Personagens: `motion/equipe/` (Paulo, faxineira sem logotipo, Kaique, Gabriel, encanador, família de hóspedes).

## Como refazer

```bash
/opt/blender-venv/bin/python motion/video-limpeza/cenario/monta.py            # todas as câmeras
/opt/blender-venv/bin/python motion/video-limpeza/cenario/monta.py maquete_v  # só a maquete em pé
python3 motion/video-limpeza/animatic/monta.py                                # animatic.mp4
python3 motion/video-limpeza/montagem/monta.py                                # video-limpeza.mp4 (2 minutos)
python3 motion/video-limpeza/montagem/monta.py --sem-legenda                  # video-limpeza-sem-legenda.mp4
```

A montagem usa a mesma linha do tempo do animatic. De cada clipe de 5,2 s só entra um trecho:
o dicionário `CLIPE`, no começo do script, diz de que segundo ele parte e em que velocidade.
Take sem arquivo em `takes/` aparece como quadro parado, então dá para montar com o vídeo pela
metade. Trocar legenda, rótulo, corte, trilha ou efeito é mexer no script e rodar de novo, sem
gasto.

O animatic lê a duração real de cada áudio: trocar um `narracao-NN.mp3` e rodar de novo já
reposiciona os cortes e as legendas. A narração soma 63,7 s; com 0,45 s de respiro entre blocos
(`PAUSA`), 2,2 s da virada sem fala (`VIRADA`) e 6,5 s do fim com a avaliação (`FINAL`), o vídeo
fecha em 78,5 s.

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

## Boca do Paulo

Modelo A, o que o gestor escolheu: OmniHuman 2.0 na Atlas (`bytedance/avatar-omni-human-v2.0`),
imagem do quadro mais o bloco de narração. Sai em 720×1280 e é ampliado na montagem. Conferi a
sincronia por medida: o som embutido em cada clipe casa com o som do vídeo final exatamente onde
o clipe começa (0,20 s no take 01 e 8,94 s no take 03).

## Som

- **Trilha:** `audio/trilha.mp3`, ElevenLabs Music (`eleven_music_v2_5`), pedido de violão de
  nylon, shaker, piano elétrico e baixo, instrumental. A transcrição automática não achou letra
  cantada, mas **ninguém ouviu ainda**. Na montagem ela fica 19 dB abaixo da voz enquanto ele
  fala e sobe 9 dB onde não há fala (a virada e a avaliação).
- **Efeitos:** sintetizados no script, sem arquivo: três notas para o "resolvido" (joinha e
  encanador), uma nota por item consertado, por ponto de luz e por estrela, um estalo por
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
- **Take 16** é o clipe pronto `public/paulo/joia.mp4` por cima do take 15.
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
- "Ventilador quebrado" é um ventilador de coluna. No depois ele aparece de pé e funcionando; a
  mancha do sofá simplesmente sumiu. O briefing não diz quem resolve os dois.
- A trilha (estilo e volume) e os efeitos sonoros.

## Pendências

- **O gestor assistir ao vídeo** e dizer o que mudar. Trocar um take custa US$ 0,40.
- **O gestor ouvir** a trilha, os efeitos e o "controle" do bloco 03 (o sotaque ele já confirmou).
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
