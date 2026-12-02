# Teste de sincronização labial (2026-12-02)

`paulo-frase-01a.mp4`: o quadro do take 01 mais o áudio `audio/narracao-01a.mp3` ("Você, da
limpeza, é a linha de frente da nossa qualidade."), 4,2 s, 1920×1088, 25 quadros por segundo.

- Modelo: OmniHuman 1.5 (`bytedance-omnihuman-v1.5`), nó `avatar` de um fluxo da ElevenLabs.
  Custo: 4.033 créditos (cerca de US$ 0,73) por 4,2 s. A Atlas Cloud tem o OmniHuman 2.0 mais
  barato (US$ 0,056 por segundo), mas estava sem saldo.
- A imagem chega à ElevenLabs por endereço público: sobe pelo `uploadMedia` da Atlas
  (`POST /api/v1/model/uploadMedia`, funciona sem saldo) e o endereço devolvido vai em
  `creative_attach_reference_file`.
- O que vi nos quadros: o rosto, o cabelo, a polo e o cenário se mantêm; a boca abre e fecha,
  ele pisca, mexe a cabeça e gesticula com as duas mãos (o prompt pediu um gesto de boas-vindas).
  **Não ouvi o áudio:** se a boca acompanha as sílabas, quem confirma é o gestor.
- A voz é a gravação anterior à correção de sotaque. O teste vale pela técnica.
