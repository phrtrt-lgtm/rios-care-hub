# Teste de sincronização labial do Paulo (2026-12-03)

A primeira frase do vídeo ("Você, da limpeza, é a linha de frente da nossa qualidade.",
`audio/narracao-01a.mp3`, 4,2 s, com sotaque carioca) sobre o quadro do take 01
(`quadros/take-01.webp`, em pé), em dois modelos. **O gestor escolheu o A em 2026-12-03**; os
takes 01 e 03 do vídeo saíram nele (o take 01 é este mesmo clipe A).

| | A · OmniHuman 2.0 | B · OmniHuman 1.5 |
|---|---|---|
| Arquivo | `paulo-A-omnihuman-2.0.mp4` | `paulo-B-omnihuman-1.5.mp4` |
| Onde roda | Atlas Cloud, `bytedance/avatar-omni-human-v2.0` | ElevenLabs (fluxo de criação, nó `bytedance-omnihuman-v1.5`) |
| Entrada | imagem + áudio + pedido em texto (opcional) | imagem + áudio |
| Saída | 720×1280, 24 quadros por segundo, 5,0 s | 1088×1920, 25 quadros por segundo, 4,2 s |
| Custo deste teste | US$ 0,38 | 4.033 créditos da ElevenLabs |

`comparacao-A-B.mp4` põe os dois lado a lado, com o mesmo áudio, tocando duas vezes.

## O que eu vi nos quadros

Olhei os quadros um a um; **não ouço o áudio**, então não sei dizer qual dos dois acerta melhor
a boca com a fala. É isso que o gestor precisa julgar.

- **A (2.0):** mantém a mão aberta do quadro original, rosto e câmera firmes, uma piscada. Sai
  em 720p (precisa ser ampliado para o vídeo final em 1080×1920). O clipe tem 0,8 s a mais que
  o áudio, sobra que é cortada na montagem.
- **B (1.5):** mexe mais. Baixa a mão depois de 1 s, balança e inclina a cabeça e fecha os
  olhos várias vezes. Já sai em 1080p e com a duração exata do áudio.

Nos dois o áudio dentro do clipe começa no mesmo instante do original (diferença de 0,0 s).

## Como refazer

- **A:** subir a imagem e o áudio por `POST https://api.atlascloud.ai/api/v1/model/uploadMedia`
  e chamar `generateVideo` com `model: bytedance/avatar-omni-human-v2.0`; acompanhar em
  `/api/v1/model/prediction/{id}`.
- **B:** no conector da ElevenLabs, criar o fluxo, anexar a imagem e o áudio e gerar no nó de
  avatar. Para baixar o arquivo, usar o `content_url` inteiro: sem o parâmetro
  `response-content-disposition` a assinatura não confere e a resposta é 403.
- **Comparação:** os dois clipes redimensionados para a mesma altura, lado a lado, com o rótulo
  de cada um (ffmpeg, `hstack`).

O teste de 2026-12-02, em 16:9 e com a gravação sem o sotaque certo, foi descartado; está no
histórico do Git (commit `caa672ff`).
