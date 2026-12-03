# Vídeo de treinamento da limpeza — o que já existe

Plano em `PLANEJAMENTO.md`, aprovado pelo gestor em 2026-12-02. Em 2026-12-03 ele pediu quatro
mudanças, todas já aplicadas:

1. **Formato de celular em pé** (9:16). Antes era 16:9.
2. **Vídeo gerado no MAGI-2**, por ser muito mais barato.
3. **Sem a parte da roupa de cama** (antiga cena 08) e **sem o encerramento** com a frase da
   marca e a foto dos quatro juntos. O vídeo termina na avaliação do hóspede.
4. **"Controle" com o "o" fechado** no bloco 03 da narração.

Estão prontas as etapas 0 a 4: fichas dos personagens, narração, apartamento no Blender, quadros
de cada take e animatic (78,5 s). **Nenhum take de vídeo foi gerado ainda** (etapa 5): só depois
de o gestor aprovar o animatic. Há dois testes de sincronização labial para ele escolher.

## Pastas

| Pasta | O que tem |
|---|---|
| `audio/` | Narração do Paulo em 11 blocos (`narracao-01a.mp3` … `narracao-10.mp3`; não existem a 08 nem a 11, que saíram do roteiro), voz clonada "Paulo Henrique Rios" da ElevenLabs, modelo `eleven_v4`, **com o pedido de sotaque carioca**. `mede-chiado.py` e `mede-vogal.py` são as duas conferências por medida (ver "Voz"). |
| `cenario/` | `monta.py` monta o apartamento de 2 quartos no Blender a partir da planta da maquete (`motion/maquete/modelos/apto2.py`) e renderiza um guia por câmera em `guias/`. `pintados/` são os cenários pintados no estilo do filme; os que valem para o vídeo são os verticais: `mestra-v.webp` (sala limpa), `mestra-suja-v.webp` (a sala como o hóspede deixou) e `maquete-v.webp`. Os horizontais ficaram como fonte. |
| `quadros/` | 33 quadros em pé (1008×1792), um por take: é a imagem inicial de cada take para a IA de vídeo. `take-23-antes.webp` e `take-23.webp` são o par da virada. |
| `animatic/` | `monta.py` junta quadros, narração, legendas e as interfaces em rascunho e grava `../animatic.mp4` (720×1280). `linha-do-tempo.txt` sai do mesmo script, com o tempo de cada take. |
| `teste-labial/` | A primeira frase do Paulo em dois modelos de sincronização labial, lado a lado (README lá). |

Personagens: `motion/equipe/` (Paulo, faxineira sem logotipo, Kaique, Gabriel, encanador, família de hóspedes).

## Como refazer

```bash
/opt/blender-venv/bin/python motion/video-limpeza/cenario/monta.py            # todas as câmeras
/opt/blender-venv/bin/python motion/video-limpeza/cenario/monta.py maquete_v  # só a maquete em pé
python3 motion/video-limpeza/animatic/monta.py                                # animatic.mp4
```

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

## Vídeo: MAGI-2 (etapa 5, ainda não começou)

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
- **Não gerei nenhum take com ele.** Não sei como se sai com personagem estilizado nem se
  mantém o rosto. O primeiro teste custa US$ 0,40.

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
- **Takes 06 e 27:** o celular fica na altura do peito, com os cotovelos dobrados. A primeira
  versão vertical saiu com ela segurando o aparelho acima da cabeça.
- **Fim:** depois da chegada dos hóspedes vêm só a passagem do tempo (takes 30a e 30b) e a
  avaliação (take 31).

## Escolhas minhas que o gestor ainda não confirmou

- Hóspedes: família de quatro (pai, mãe, filha adolescente, filho de uns 10 anos).
- Logotipo: Paulo, Kaique e Gabriel com o logo da RIOS; a faxineira sem (briefing); o encanador
  sem marca nenhuma.
- "Ventilador quebrado" é um ventilador de coluna. No depois ele aparece de pé e funcionando; a
  mancha do sofá simplesmente sumiu. O briefing não diz quem resolve os dois.
- Nos takes 06 e 27 ela filma com o celular deitado.

## Pendências

- **O gestor aprovar o animatic vertical.** É a condição para gastar com vídeo.
- **O gestor escolher o modelo de sincronização labial** (A ou B, em `teste-labial/`).
- **O gestor confirmar de ouvido** o sotaque e o "controle" do bloco 03.
- Montagem final, trilha e efeitos (etapas 7 e 8).

## Custos

- **2026-12-02:** ElevenLabs, cerca de 7.200 créditos de narração e 4.033 de um teste labial em
  16:9 (descartado na troca para vertical). GPT Image em high, cerca de 50 imagens.
- **2026-12-03:** ElevenLabs, cerca de 570 créditos (quatro tomadas do bloco 03) e 4.033 do
  teste labial B. Atlas Cloud, US$ 0,38 do teste labial A (o saldo voltou: em 2026-12-02 ela
  respondia `insufficient balance`). GPT Image em high, cerca de 38 imagens (os quadros
  verticais e as refeitas).
- **Previsto para a etapa 5:** 27 takes no MAGI-2 a US$ 0,40, ou seja, US$ 10,80 por passada;
  com as repetições, entre US$ 11 e 25.
