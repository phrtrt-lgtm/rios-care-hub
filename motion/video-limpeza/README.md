# Vídeo de treinamento da limpeza — o que já existe

Plano aprovado pelo gestor em 2026-12-02 (`PLANEJAMENTO.md`). Produzidas no mesmo dia as etapas
0 a 4: fichas dos personagens, narração, apartamento no Blender, quadros de cada take e animatic.
**Nenhum vídeo foi gerado ainda** (etapa 5): só depois de o gestor aprovar o animatic.

## Pastas

| Pasta | O que tem |
|---|---|
| `audio/` | Narração do Paulo em 13 blocos (`narracao-01a.mp3` … `narracao-11.mp3`), voz clonada "Paulo Henrique Rios" da ElevenLabs, modelo `eleven_v4` **com o pedido de sotaque carioca** (ver "Sotaque"). `alternativas/` tem a segunda tomada do bloco 08 e o mesmo bloco no `eleven_multilingual_v2`. `mede-chiado.py` mede o "s" de cada gravação. |
| `cenario/` | `monta.py` monta o apartamento de 2 quartos no Blender a partir da planta da maquete (`motion/maquete/modelos/apto2.py`) e renderiza um guia por câmera em `guias/`. `pintados/` são os mesmos enquadramentos pintados no estilo do filme (cenário limpo, luz quente), mais `mestra-suja.webp` (a sala como o hóspede deixou) e `maquete.webp`. |
| `quadros/` | Um quadro por take (`take-01.webp` … `take-32.webp`, 1792×1008). É a imagem inicial de cada take para a IA de vídeo. |
| `animatic/` | `monta.py` junta quadros, narração, legendas e as interfaces em rascunho e grava `../animatic.mp4`. `linha-do-tempo.txt` sai do mesmo script, com o tempo de cada take. |

Personagens: `motion/equipe/` (Paulo, faxineira sem logotipo, Kaique, Gabriel, encanador, família de hóspedes).

## Como refazer

```bash
/opt/blender-venv/bin/python motion/video-limpeza/cenario/monta.py            # todas as câmeras
/opt/blender-venv/bin/python motion/video-limpeza/cenario/monta.py quarto tv  # só algumas
python3 motion/video-limpeza/animatic/monta.py                                # animatic.mp4
```

O animatic lê a duração real de cada áudio: trocar um `narracao-NN.mp3` e rodar de novo já
reposiciona os cortes e as legendas. A narração soma 79,4 s; com 0,45 s de respiro entre blocos
(`PAUSA` no script) o vídeo fecha em 89,7 s.

Quadros: GPT Image (`gpt-image-2.6-sunburst`, `quality: high`, `/v1/images/edits`), com o cenário
pintado e as fichas dos personagens como referência. **O tamanho precisa ser múltiplo de 16:
1920×1080 é recusado; 16:9 é `1792x1008`.** Os prompts seguem a seção 8 do plano.

## O que mudou em relação ao plano

- **Ordem da cena 02:** o take 06 (ela filmando) vem antes dos quatro closes do take 05, porque a
  narração diz "filme tudo" e só depois lista lixo, louça, mancha e ventilador.
- **Take 09** mostra só a mão contando os talheres (visto de cima). A primeira versão saiu com a
  faxineira pequena ao lado de uma gaveta gigante.
- **Take 15** é um plano médio do Kaique completando a gaveta, em vez da vista de cima.
- **Take 16** é o clipe pronto `public/paulo/joia.mp4` por cima do take 15.
- **Take 23** é o cenário limpo, sem geração: no animatic uma varredura troca a sala suja pela limpa.

## Escolhas minhas que o gestor ainda não confirmou

- Formato 16:9.
- Hóspedes: família de quatro (pai, mãe, filha adolescente, filho de uns 10 anos).
- Logotipo: Paulo, Kaique e Gabriel com o logo da RIOS; a faxineira sem (briefing).
- Padrão de cama: manta terracota atravessada nos pés e duas toalhas brancas enroladas em cruz.
  **Conferir com uma foto do padrão real.**
- "Ventilador quebrado" é um ventilador de coluna. No depois ele aparece de pé e funcionando; a
  mancha do sofá simplesmente sumiu. O briefing não diz quem resolve os dois.
- O encanador não tem marca nenhuma na roupa.

## Sotaque (o Paulo é carioca)

A primeira gravação (`eleven_v4` sem pedido de sotaque) saiu com sotaque errado; o gestor avisou
que isso já tinha acontecido em outra produção. **Toda fala do Paulo começa com
`[strong carioca accent from Rio de Janeiro]`** (as marcas de tom, como `[warmly]`, vêm depois).

Eu não ouço áudio, então a conferência é por medida: `python3 audio/mede-chiado.py arquivo.mp3`
lista cada som de "s" com o ponto onde a energia se concentra. No carioca o "s" de fim de sílaba
(hó**s**pede, depoi**s**, experiência**s**) é chiado e fica entre 2 e 3,5 kHz; o "s" comum (**s**ofá,
pe**ç**a) fica entre 5,5 e 7 kHz. Na gravação antiga os "s" de fim de sílaba estavam em 5 a 6,5 kHz;
na nova, em 2,2 a 3,7 kHz, nas duas tomadas do bloco de teste. O `eleven_multilingual_v2` também
chia sem precisar de pedido, mas fala uns 8% mais devagar (o bloco 08 dá 10,96 s contra 10,08 s).
O `eleven_v3` com o mesmo pedido ficou irregular. **A medida só cobre o chiado**: o "r" e a
melodia da fala, quem confirma é o gestor, de ouvido.

## Pendências

- **O gestor ouvir a narração nova** e dizer se o sotaque está certo (ou forte demais: o pedido é
  "strong"; a alternativa é o `eleven_multilingual_v2`, em `audio/alternativas/`).
- **Sincronização labial.** O teste com a primeira frase está em `teste-labial/` (ver lá). Foi feito
  com a gravação antiga; vale pela técnica.
- **Etapa 5 (vídeo) depende de saldo.** A Atlas Cloud respondeu `insufficient balance` em
  2026-12-02. O teste labial foi feito pela ElevenLabs (OmniHuman 1.5, 4.033 créditos por 4,2 s).

## Custos até aqui (2026-12-02)

- ElevenLabs: cerca de 7.200 créditos de narração (a primeira gravação em duas tomadas, os
  testes de sotaque e a regravação carioca dos 13 blocos, também em duas tomadas) e 4.033 do
  teste labial.
- GPT Image em high: cerca de 50 imagens (fichas, cenários, quadros e as refeitas).
- Tripo e Atlas: nada nesta etapa.
