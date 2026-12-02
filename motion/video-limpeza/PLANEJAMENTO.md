# Vídeo de treinamento da limpeza — planejamento

RIOS Hospedagens · até 1min30 · versão de 2026-12-02 · **aprovado pelo gestor em 2026-12-02; as etapas 0 a 4 foram produzidas no mesmo dia (ver `README.md`, que também lista o que mudou em relação a este plano)**

Este documento responde aos nove entregáveis do briefing. No fim estão o que consigo executar
neste ambiente, o custo estimado e as decisões que dependem de você.

---

## 1. O que analisei antes de decidir

| Arquivo | O que é de verdade | O que isso muda |
|---|---|---|
| Maquete (`public/melhorias/<modelo>/`, `motion/maquete/`) | **Não é um arquivo do Blender.** É uma planta em caixas escrita em Python (`modelos/apto2.py`), desenhada de um ângulo fixo e pintada pelo GPT Image. Seis modelos; o apartamento de 2 quartos (`apto2`) tem sala, cozinha, área de serviço, dois quartos, banheiro e varanda. | Para ter câmera livre, luz e enquadramentos variados, o apartamento precisa ser montado no Blender a partir da mesma planta (as medidas já estão no script). Se você tiver um `.blend` da maquete, me mande: no repositório não há. |
| Faxineira (`motion/faxineira/`) | Três vistas, 12 poses desenhadas e um modelo 3D com esqueleto (anda e fica parada). | Serve de referência oficial. A polo dela tem o logo da RIOS, e o briefing pede uniforme de limpeza **sem logotipo**: corrijo nas referências antes de produzir. |
| Paulo (`public/paulo/`, `public/resumo/`) | Cinco clipes de meio corpo com transparência (oi, apresenta, joinha, encantado, descanso) e imagens paradas. | O **joinha da cena 05 já existe** (`joia.mp4`). A fala da abertura é texto novo, então precisa de sincronização labial nova. |
| Voz do Paulo | Na sua conta da ElevenLabs existe a voz "Paulo Henrique Rios" ("Minha voz."). | A narração pode sair na sua voz clonada, sem gravação. Só com o seu sim. |
| Modelo 3D do Tripo | De perto o rosto é fraco (você mesmo achou o Paulo do Tripo "tosco" na página de resultados). | Não dá para fazer "personagens expressivos" animando esses modelos. Eles servem pequenos, na vista de maquete. |

**Conclusão técnica:** animação 3D tradicional (modelar, rigar e animar tudo no Blender) não
entrega rostos expressivos com o que temos. O caminho viável é híbrido: o Blender é o estúdio
(cenário, câmera, luz, posição de cada personagem), a IA de imagem pinta o quadro de cada take
no estilo do Paulo, e a IA de vídeo dá o movimento. Detalhes na seção 7.

---

## 2. Conceito criativo e direção

**Ideia central: a limpeza como corrida de revezamento.** A faxineira é quem enxerga primeiro.
Cada problema que ela avisa passa o bastão para alguém (Kaique, Gabriel, o encanador) e volta
resolvido antes de o hóspede chegar. O vídeo mostra um dia inteiro nesse apartamento, do
checkout bagunçado à avaliação de cinco estrelas.

**Dois registros visuais, no mesmo estilo:**

1. **Maquete viva** (plano geral): o apartamento visto de cima, em corte, como uma casa de
   bonecas, com os personagens pequenos. Mostra onde cada um está e o que acontece ao mesmo
   tempo (o encanador no banheiro enquanto ela limpa a sala; os pontos de luz acendendo cômodo
   por cômodo).
2. **Dentro do cômodo** (planos médios e closes, na altura dos olhos): a ação e a emoção. A mão
   no interruptor, a gaveta, o sifão pingando, a toalha em cruz.

**Antes e depois no mesmo enquadramento.** A entrada da faxineira (take 04), o vídeo de entrega
(take 27) e a chegada dos hóspedes (take 28) usam a mesma câmera. É o que faz a transformação
aparecer sem precisar explicar.

**Tom:** acolhedor e direto, com um respiro de humor no Gabriel (o "biruta" da turma) e no
joinha do Paulo. Quem assiste é a equipe de limpeza: a faxineira é a protagonista e nunca é
mostrada errando.

**Luz e cor:** começa em luz fria e baixa (apartamento fechado, bagunçado), esquenta a cada
problema resolvido e termina em fim de tarde dourado na chegada dos hóspedes. Azul RIOS nas
sombras, branco nas roupas de cama, terracota nos detalhes e em tudo o que é interface.

**Interfaces só na pós:** WhatsApp, selo REC do celular, pontos de luz, rótulos, estrelas e a
cartela final entram no Remotion. A tela do celular é gerada vazia.

---

## 3. Roteiro técnico cronometrado (90 s)

| Cena | Tempo | Dur. | O que acontece | Na tela (pós) |
|---|---|---|---|---|
| 01 Introdução | 0:00–0:12 | 12 s | Paulo fala para a câmera; no meio, a maquete inteira | Nome "Paulo · RIOS Hospedagens" |
| 02 Inspeção inicial | 0:12–0:20 | 8 s | Faxineira entra após o checkout, vê lixo, louça, mancha no sofá e ventilador quebrado; filma tudo antes de tocar em nada | Selo REC no celular |
| 03 Testes | 0:20–0:28 | 8 s | Luzes (lâmpada do quarto queimada), TV não liga pelo controle, gaveta com talheres faltando | Três marcadores terracota |
| 04 Aviso ao Kaique | 0:28–0:34 | 6 s | Mensagem no WhatsApp da equipe com a lista; Kaique recebe e sai com o cartão corporativo | Conversa do WhatsApp |
| 05 Reposição | 0:34–0:44 | 10 s | Kaique entrega a sacola de finalização, troca a lâmpada, põe pilhas, repõe talheres; joinha do Paulo | Três marcadores viram "feito" |
| 06 Hidráulica | 0:44–0:51 | 7 s | No banheiro: sifão vazando e vaso entupido; ela registra e avisa o Gabriel | Conversa com o Gabriel |
| 07 Manutenção | 0:51–0:59 | 8 s | Gabriel liga para o encanador; ela recebe o profissional e segue limpando a sala; reparo concluído | Pontos de luz no sifão e no vaso |
| 08 Padrão RIOS | 0:59–1:08 | 9 s | Sala transformada; cama branca, lençol esticado, travesseiros, manta atravessada nos pés, toalhas em cruz | Quatro rótulos do padrão |
| 09 Revisão | 1:08–1:16 | 8 s | Revisão cômodo por cômodo; vídeo de entrega no mesmo ângulo do início | Um ponto de luz por cômodo; "antes · depois" |
| 10 Hóspedes | 1:16–1:22 | 6 s | Quatro hóspedes entram, cada um com a mala de bordo, e se encantam | — |
| 11 Encerramento | 1:22–1:30 | 8 s | Passagem do tempo; avaliação de cinco estrelas; marca e frase final | Avaliação, estrelas, logo, frase |

Soma: 12 + 8 + 8 + 6 + 10 + 7 + 8 + 9 + 8 + 6 + 8 = **90 s**.

---

## 4. Narração completa do Paulo

187 palavras, cerca de 2,4 por segundo, com folga para respiro e efeitos. As durações de cada
bloco são travadas depois de gerar o áudio (seção 7, etapa 1).

| Cena | Texto | Palavras |
|---|---|---|
| 01 (na câmera) | "Você, da limpeza, é a linha de frente da nossa qualidade. Avisou cedo, a gente resolve antes do próximo hóspede. Ele sonhou com essa viagem: vamos entregar boas lembranças." | 29 |
| 02 | "Chegou depois do checkout? Antes de tocar em qualquer coisa, filme tudo: lixo, louça, mancha no sofá, ventilador quebrado." | 19 |
| 03 | "Depois, teste tudo. Luzes: uma lâmpada queimada. Controle: a TV não liga. Gaveta: faltam talheres." | 15 |
| 04 | "Avise a equipe no WhatsApp e peça a reposição ao Kaique. Sofá e ventilador também." | 15 |
| 05 | "O Kaique chega com a sacola de finalização. Troca a lâmpada, põe pilhas no controle e completa os talheres. Resolvido!" | 20 |
| 06 | "No banheiro, sifão vazando e vaso entupido. Registre e chame o Gabriel, da manutenção." | 14 |
| 07 | "O Gabriel aciona o encanador. Você recebe o profissional e segue a limpeza enquanto ele resolve." | 16 |
| 08 | "Agora, o padrão RIOS: roupa de cama branca, lençol bem esticado, travesseiros alinhados, manta atravessada nos pés e toalhas enroladas em cruz." | 22 |
| 09 | "Revise cômodo por cômodo. Tudo certo? Grave o vídeo de entrega, nos mesmos ângulos do começo." | 16 |
| 10 | "E então eles chegam. Tudo limpo, tudo funcionando, tudo no lugar." | 11 |
| 11 | "Cada detalhe importa. Grandes experiências começam com o nosso cuidado." | 10 |

A avaliação do hóspede aparece escrita, sem locução: "Nos sentimos em casa! Tudo impecável,
organizado e preparado com muito carinho. Com certeza voltaremos!"

O vídeo sai com legenda queimada: treinamento enviado por WhatsApp costuma ser visto sem som.

---

## 5. Storyboard por take

32 microtakes independentes. PG = plano geral, PM = plano médio, PP = close. "Maquete" = vista
de casa de bonecas. Todos são gerados com 4 a 5 s e cortados na edição.

### Cena 01 — Introdução (0:00–0:12)

| Take | Tempo | Enquadramento e câmera | Ação e expressão | Pós |
|---|---|---|---|---|
| 01 | 0:00–0:05 | PM do Paulo (cintura para cima), de frente, sala arrumada desfocada ao fundo. Aproximação lenta. | Fala a primeira frase olhando para a câmera, mão aberta para quem assiste. Acolhedor e firme. **Sincronização labial.** | Nome e cargo |
| 02 | 0:05–0:08,5 | Maquete inteira, giro lento de 15°. | A faxineira, pequena, chega à porta. Voz do Paulo por cima. | — |
| 03 | 0:08,5–0:12 | PP do Paulo, 3/4. Câmera parada. | Fala a terceira frase com a mão no peito e sorriso no fim. **Sincronização labial.** | — |

### Cena 02 — Inspeção inicial (0:12–0:20)

| Take | Tempo | Enquadramento e câmera | Ação e expressão | Pós |
|---|---|---|---|---|
| 04 | 0:12–0:14,5 | PG da sala, de dentro, olhando para a porta. Avanço curto. **Câmera-mestra** (repetida nos takes 23, 27 e 28). | A porta abre e ela entra; para e olha em volta. Surpresa contida, sem drama. Luz fria. | — |
| 05 | 0:14,5–0:17 | Quatro detalhes de 0,6 s: lixo no chão, louça na pia, mancha no sofá, ventilador com a hélice caída. | Imagens paradas com leve movimento. | — |
| 06 | 0:17–0:20 | Por cima do ombro dela, celular na horizontal apontado para a sala. Giro lento. | Filma com calma, percorrendo a sala. Concentrada. | Selo REC e contador na tela do celular |

### Cena 03 — Testes e conferência (0:20–0:28)

| Take | Tempo | Enquadramento e câmera | Ação e expressão | Pós |
|---|---|---|---|---|
| 07 | 0:20–0:22,5 | PM no quarto, ela ao interruptor; a câmera sobe para o teto. | Aperta: uma luz acende, a outra pisca e apaga. Ela ergue a sobrancelha. | Marcador "lâmpada" |
| 08 | 0:22,5–0:25 | PM de perfil na sala, TV preta ao fundo. | Aponta o controle, aperta duas vezes, nada. Olha para o controle. | Marcador "controle" |
| 09 | 0:25–0:28 | De cima, a gaveta da cozinha abrindo. | Divisórias com lugares vazios; a mão dela conta os garfos. | Marcador "talheres" |

### Cena 04 — Comunicação com Kaique (0:28–0:34)

| Take | Tempo | Enquadramento e câmera | Ação e expressão | Pós |
|---|---|---|---|---|
| 10 | 0:28–0:31 | PP do celular nas mãos dela. | Digita e envia. | WhatsApp "Equipe RIOS": o vídeo e a lista (lâmpada do quarto, pilhas do controle, talheres, sofá manchado, ventilador quebrado) |
| 11 | 0:31–0:34 | PM do Kaique num corredor de loja. Aproximação rápida. | O celular vibra, ele lê, faz "deixa comigo", mostra o cartão corporativo e pega a sacola. Sorriso largo. | Balão de resposta "Tô indo!" |

### Cena 05 — Reposições (0:34–0:44)

| Take | Tempo | Enquadramento e câmera | Ação e expressão | Pós |
|---|---|---|---|---|
| 12 | 0:34–0:36,5 | PM dos dois na porta. | Kaique entrega **primeiro** a sacola de finalização. Ela agradece com a cabeça. | Rótulo "sacola de finalização" |
| 13 | 0:36,5–0:39 | De baixo para cima, no quarto. | Kaique numa escada de dois degraus, interruptor desligado, rosqueia a lâmpada; desce, liga, a luz acende. | "Lâmpada" vira feito |
| 14 | 0:39–0:41 | PP das mãos com o controle; a TV ao fundo, fora de foco, entra em foco. | Encaixa as duas pilhas, aperta, a TV liga. | "Controle" vira feito |
| 15 | 0:41–0:42,5 | De cima, a gaveta. | Os talheres que faltavam entram no lugar. | "Talheres" vira feito |
| 16 | 0:42,5–0:44 | Paulo entra pelo canto da tela sobre o take 15 (clipe pronto, com transparência). | Joinha e piscada. | Som de confirmação |

### Cena 06 — Problemas hidráulicos (0:44–0:51)

| Take | Tempo | Enquadramento e câmera | Ação e expressão | Pós |
|---|---|---|---|---|
| 17 | 0:44–0:47 | PM no banheiro, ela limpando a bancada; a câmera desce até o sifão. | Percebe a gota caindo e a poça. Abaixa para olhar. | — |
| 18 | 0:47–0:49 | PM discreto do vaso, de lado. | Dá descarga, a água sobe e não desce. Ela recua um passo e balança a cabeça. | — |
| 19 | 0:49–0:51 | PP do celular. | Fotografa e envia. | WhatsApp "Gabriel · Manutenção": duas fotos, "Sifão da pia vazando e vaso entupido" |

### Cena 07 — Manutenção (0:51–0:59)

| Take | Tempo | Enquadramento e câmera | Ação e expressão | Pós |
|---|---|---|---|---|
| 20 | 0:51–0:53,5 | PM do Gabriel na base de manutenção (bancada, quadro de ferramentas). | O celular vibra; ele arregala os olhos, ajeita os óculos e já está ligando, gesticulando. O momento de humor. | Balão "Chamando: encanador" |
| 21 | 0:53,5–0:56 | Maquete, aproximação lenta. | Ao mesmo tempo: o encanador no banheiro, debaixo da pia; ela na sala, limpando. Antes, ela abre a porta para ele. | — |
| 22 | 0:56–0:59 | PM do banheiro. | O encanador aperta o sifão, dá descarga, a água desce; faz sinal de pronto. | Pontos de luz sobre o sifão e o vaso, som de confirmação |

### Cena 08 — Finalização e padrão RIOS (0:59–1:08)

| Take | Tempo | Enquadramento e câmera | Ação e expressão | Pós |
|---|---|---|---|---|
| 23 | 0:59–1:01,5 | Câmera-mestra da sala (a do take 04). | Passagem do "antes" para o "depois" numa varredura: chão limpo, louça guardada, sofá e ventilador tratados (ver decisão 5). Luz mais quente. | Varredura de luz |
| 24 | 1:01,5–1:04,5 | PM lateral no quarto, câmera desliza junto. | Ela estica o lençol branco num gesto largo e alinha os travesseiros. Orgulho tranquilo. | Rótulos 1 e 2 |
| 25 | 1:04,5–1:08 | De cima, a cama inteira. | A manta dobrada atravessada nos pés; as mãos pousam a segunda toalha enrolada, formando a cruz. | Rótulos 3 e 4; selo "Padrão RIOS" |

### Cena 09 — Revisão e controle de qualidade (1:08–1:16)

| Take | Tempo | Enquadramento e câmera | Ação e expressão | Pós |
|---|---|---|---|---|
| 26 | 1:08–1:12 | Maquete, giro lento. | Ela percorre os cômodos. | Um ponto de luz no centro de cada cômodo, um por vez, com som de confirmação subindo de tom |
| 27 | 1:12–1:16 | O mesmo enquadramento do take 06 (por cima do ombro, celular). | Grava o vídeo de entrega da sala impecável. Sorri no fim. | Selo REC; tela dividida "antes · depois" por 1 s |

### Cena 10 — Chegada dos hóspedes (1:16–1:22)

| Take | Tempo | Enquadramento e câmera | Ação e expressão | Pós |
|---|---|---|---|---|
| 28 | 1:16–1:19 | Câmera-mestra da sala. Luz dourada. | A porta abre e os quatro entram, cada um puxando a mala de bordo. Param, olham em volta, sorriem. | — |
| 29 | 1:19–1:22 | Dois closes de 1,5 s. | Uma hóspede toca as toalhas em cruz e sorri; outro abre a cortina da varanda. | — |

### Cena 11 — Resultado e encerramento (1:22–1:30)

| Take | Tempo | Enquadramento e câmera | Ação e expressão | Pós |
|---|---|---|---|---|
| 30 | 1:22–1:23,5 | Maquete, câmera parada. | A luz passa de tarde para noite e manhã; as malas saem. | — |
| 31 | 1:23,5–1:27 | PP do celular na mão de um hóspede. | Ele digita e publica. | Cartão de avaliação genérico (sem marca de plataforma): cinco estrelas acendendo e o comentário |
| 32 | 1:27–1:30 | Faxineira, Kaique, Gabriel e Paulo juntos diante da maquete, que desfoca para o azul RIOS. | Os quatro sorriem para a câmera. | Logo e "Cada detalhe importa. Grandes experiências começam com o nosso cuidado." |

---

## 6. Assets complementares

**Personagens** (cada um com ficha: frente, lado, costas e folha de expressões)

| Personagem | Situação |
|---|---|
| Paulo | Existe. Falta uma ficha de corpo inteiro para o take 32. |
| Faxineira | Existe. Tirar o logo da polo; fazer a folha de expressões. |
| Kaique | Em escolha (três opções). |
| Gabriel | Em escolha (segunda rodada, opções 4 a 6). |
| Encanador | A criar. Terceirizado: uniforme próprio, sem marca da RIOS, caixa de ferramentas. |
| Quatro hóspedes | A criar. Proposta: uma família (casal, filha adolescente e filho de uns 10 anos). |

**Cenários**

- Apartamento no Blender (planta do `apto2`), em dois estados: "após o checkout" e "pronto".
- Corredor de loja (Kaique) e base de manutenção (Gabriel): fundos simples, gerados por imagem.

**Objetos**

Lixo e sacos, louça suja, mancha do sofá, ventilador (quebrado e bom), lâmpada, escada de dois
degraus, controle remoto e pilhas, gaveta com divisória de talheres, sacola de finalização,
cartão corporativo, celulares, sifão e poça, desentupidor e ferramentas, jogo de cama branco,
manta, toalhas brancas enroladas, quatro malas de bordo.

**Interface e marca (pós)**

Conversas do WhatsApp (grupo da equipe e Gabriel), selo REC, marcadores de problema e de feito,
ponto de luz, rótulos do padrão de cama, cartão de avaliação, legendas, logo (`public/logo.png`;
se houver versão vetorial, melhor) e cartela final.

**Som**

Narração, trilha instrumental (uns 95 s, começa contida e abre na cena 08), efeitos: porta,
interruptor, clique do controle, talheres, notificação do WhatsApp, gota, descarga, confirmação
(três tons), rodinhas de mala.

---

## 7. Estratégia de produção

Sempre sobre cópias: tudo novo fica em `motion/video-limpeza/` e `motion/equipe/`; os arquivos
da maquete, da faxineira e do Paulo não são alterados.

| Etapa | O que é | Ferramenta | Saída |
|---|---|---|---|
| 0 | Fechar personagens e fazer as fichas | GPT Image (high) | `motion/equipe/<nome>/` |
| 1 | **Áudio primeiro**: narração nos 11 blocos; medir as durações e travar a linha do tempo | ElevenLabs (sua voz clonada) ou gravação sua | `audio/narracao-NN.mp3` |
| 2 | Apartamento no Blender por script, dois estados, uma câmera por take, luz por cena; render-guia de cada enquadramento | Blender + Python | `cenario/apartamento.blend`, `guias/take-NN.png` |
| 3 | Quadro inicial de cada take (e final, quando o movimento precisa de destino): o render-guia mais as fichas dos personagens, pintados no estilo do Paulo | GPT Image (edição com referências), 16:9 | `quadros/take-NN.png` |
| 4 | **Animatic**: os quadros parados com a narração, para aprovar ritmo e conteúdo antes de gastar com vídeo | Remotion ou ffmpeg | `animatic.mp4` |
| 5 | Movimento de cada microtake, a partir do quadro inicial | IA de vídeo no Atlas Cloud (Seedance 2.5; Kling 3.0 e Veo 3.1 de reserva) | `takes/take-NN.mp4` |
| 6 | Sincronização labial do Paulo nos takes 01 e 03, com o áudio da etapa 1 | Modelo de avatar no Atlas (OmniHuman 2.0, InfiniteTalk ou Kling Avatar); testo os três com uma frase | `takes/take-01.mp4`, `take-03.mp4` |
| 7 | Montagem e pós: cortes, interfaces, pontos de luz, rótulos, legendas, cartela | Remotion | `video-limpeza.mp4` |
| 8 | Trilha, efeitos e mixagem | ElevenLabs Music ou Lyria; ffmpeg | versão final |

**Por que essa ordem.** A etapa 4 é o ponto de aprovação barato: com 32 imagens e a narração
você já vê o vídeo inteiro. Mudar um take ali custa uma imagem; depois da etapa 5 custa um
vídeo.

**Como manter os personagens iguais de um take para o outro.** Toda imagem é gerada com as
fichas como referência (foi assim que as 12 poses da faxineira saíram consistentes). O vídeo
parte sempre de um quadro já aprovado, então o modelo de vídeo só move o que está na imagem.
Take em que o rosto mudar é refeito.

**Reaproveitamento.** O `.blend` do apartamento, as fichas dos personagens, os componentes de
pós (WhatsApp, ponto de luz, rótulo, cartela) e este roteiro de etapas ficam prontos para os
próximos treinamentos. Um vídeo novo começa na etapa 1.

---

## 8. Prompts por take

**Bloco fixo de imagem** (vai em todo quadro, junto com o render-guia e as fichas):

> Quadro de um filme de animação 3D, no mesmo estilo dos personagens das referências: formas
> arredondadas, cabeça um pouco grande, olhos expressivos, materiais suaves. Use o render-guia
> como planta exata do cenário: mesma câmera, mesmos móveis, mesmas posições. Mantenha cada
> personagem idêntico à sua ficha (rosto, cabelo, uniforme). Paleta azul-marinho, branco e
> terracota. Luz cinematográfica com sombras suaves. Tela de celular vazia, sem texto, sem
> logotipos, sem marca-d'água. Formato 16:9.

**Bloco fixo de vídeo:**

> Anime este quadro mantendo personagens, cenário e luz exatamente como estão. Movimento
> natural e suave, de animação 3D de cinema. Sem cortes, sem texto, sem novos objetos ou
> pessoas. [movimento de câmera]. [ação].

| Take | Imagem (acrescentar ao bloco fixo) | Vídeo (câmera · ação) |
|---|---|---|
| 01 | Paulo de frente, da cintura para cima, mão aberta para a câmera, sala arrumada desfocada atrás, luz quente. | Sincronização labial com `narracao-01a`; aproximação lenta. |
| 02 | Vista de maquete do apartamento inteiro em corte, bagunçado e com luz fria; a faxineira pequena à porta de entrada. | Giro lento para a direita · ela dá dois passos até a porta. |
| 03 | Close do Paulo em 3/4, mão no peito, sorriso leve. | Sincronização labial com `narracao-01c`; câmera parada. |
| 04 | Sala vista de dentro, porta de entrada ao fundo abrindo, a faxineira na soleira; lixo no chão, sofá manchado, ventilador caído; luz fria de janela. | Avanço curto · ela entra, para e olha em volta, sobrancelhas erguidas. |
| 05 | Quatro quadros: (a) saco e embalagens no chão; (b) pilha de louça suja na pia; (c) mancha escura no assento do sofá; (d) ventilador de coluna com a hélice solta. | Deslocamento lateral mínimo em cada um · nada se move. |
| 06 | Por cima do ombro da faxineira, celular na horizontal nas duas mãos apontado para a sala bagunçada, tela vazia. | Giro lento acompanhando · ela move o celular da esquerda para a direita. |
| 07 | Quarto: a faxineira com a mão no interruptor ao lado da porta, olhando para o teto; dois pontos de luz, um aceso e um apagado. | Câmera sobe para o teto · a luz apagada pisca duas vezes e apaga. |
| 08 | Sala, de perfil: ela aponta o controle para a TV desligada. | Câmera parada · aperta duas vezes, nada acontece, ela olha para o controle. |
| 09 | De cima: gaveta de cozinha aberta, divisória com poucos talheres e lugares vazios, a mão dela sobre os garfos. | Câmera parada · a gaveta termina de abrir e o dedo conta os garfos. |
| 10 | Close das mãos dela segurando o celular na vertical, tela vazia, cozinha desfocada. | Câmera parada · os polegares digitam e tocam em enviar. |
| 11 | Kaique num corredor de loja, celular numa mão, cartão azul-marinho na outra, sacola de papel no braço; sorriso largo. | Aproximação rápida · ele lê, acena com a cabeça e ergue o cartão. |
| 12 | Porta de entrada: Kaique entrega uma sacola de papel à faxineira; os dois sorriem. | Câmera parada · a sacola passa de mão; ela agradece com a cabeça. |
| 13 | Quarto visto de baixo: Kaique em pé numa escada de dois degraus, rosqueando a lâmpada no teto. | Câmera parada · gira a lâmpada, desce um degrau, a luz acende e ilumina o rosto dele. |
| 14 | Close das mãos do Kaique encaixando duas pilhas no controle; TV desligada desfocada atrás. | Foco passa das mãos para a TV · a TV acende em azul suave. |
| 15 | De cima: a mesma gaveta, a mão do Kaique colocando garfos e facas nos lugares vazios. | Câmera parada · os talheres entram e a divisória fica completa. |
| 16 | Não gera: usa `public/paulo/joia.mp4`. | — |
| 17 | Banheiro: a faxineira limpando a bancada, olhando para baixo; sifão cromado com uma gota e uma poça no chão. | Câmera desce até o sifão · a gota cai, ela se abaixa. |
| 18 | Banheiro, de lado: ela ao lado do vaso com a tampa aberta, mão na descarga, água no limite da borda. | Câmera parada · a água sobe um pouco e fica; ela recua um passo. |
| 19 | Close do celular na mão dela apontado para o sifão, tela vazia. | Câmera parada · ela toca na tela para fotografar e baixa o celular. |
| 20 | Gabriel numa bancada de manutenção, quadro de ferramentas atrás, celular na mão, olhos arregalados por trás dos óculos. | Câmera parada · ele ajeita os óculos, leva o celular ao ouvido e gesticula com a outra mão. |
| 21 | Vista de maquete: o encanador ajoelhado no banheiro, sob a pia; a faxineira na sala com o pano no chão. | Aproximação lenta · os dois trabalham ao mesmo tempo. |
| 22 | Banheiro: o encanador de pé ao lado da pia, chave na mão, sifão seco. | Câmera parada · ele aperta o sifão, dá descarga e faz sinal de pronto. |
| 23 | A mesma câmera do take 04, sala limpa e arrumada, luz mais quente, sem ninguém. | Não anima: varredura entre o quadro do take 04 e este, na pós. |
| 24 | Quarto, de lado: a faxineira esticando o lençol branco sobre a cama de casal, travesseiros brancos à cabeceira. | Câmera desliza junto · ela puxa o lençol num gesto largo e alisa com as duas mãos. |
| 25 | De cima: cama branca feita, manta dobrada atravessada nos pés, uma toalha branca enrolada sobre a manta; as mãos dela trazem a segunda. | Câmera parada · ela pousa a segunda toalha atravessada sobre a primeira, formando uma cruz. |
| 26 | Vista de maquete do apartamento limpo, luz quente; a faxineira pequena na sala. | Giro lento · ela caminha da sala para os quartos. |
| 27 | O enquadramento do take 06, com a sala limpa. | Giro lento · ela move o celular da esquerda para a direita e sorri. |
| 28 | A câmera do take 04, luz dourada: a porta aberta e a família entrando, cada um com uma mala de bordo. | Avanço curto · entram, param e olham em volta sorrindo. |
| 29 | (a) Close: a mão de uma hóspede tocando as toalhas em cruz. (b) PM: um hóspede abrindo a cortina, luz entrando. | Câmera parada · (a) ela toca e sorri; (b) a cortina abre. |
| 30 | Três quadros da vista de maquete: fim de tarde, noite com luzes acesas, manhã. | Não anima: fusão entre os três, na pós. |
| 31 | Close da mão de um hóspede segurando o celular na vertical, tela vazia, aeroporto desfocado. | Câmera parada · o polegar toca cinco vezes e depois em publicar. |
| 32 | Faxineira, Kaique, Gabriel e Paulo lado a lado, sorrindo para a câmera, a maquete iluminada atrás. | Recuo lento · eles acenam; o fundo desfoca. |

---

## 9. Edição e pós-produção

- **Formato:** 1920 × 1080, 30 quadros por segundo, H.264. A ação fica no centro para permitir
  um recorte quadrado depois.
- **Ritmo:** corte seco dentro da cena; entre cenas, corte no som (o efeito da cena seguinte
  entra 3 quadros antes). Três transições especiais: a varredura do take 23, a tela dividida do
  take 27 e a passagem do tempo do take 30.
- **Componentes do Remotion** (reutilizáveis): conversa do WhatsApp com balões que entram um a
  um, selo REC, marcador de problema que vira "feito", ponto de luz com pulso, rótulo com linha,
  cartão de avaliação, legenda, cartela final.
- **Cor:** uma correção por cena para segurar a passagem de frio para quente; nada de filtro
  pesado, para não descaracterizar os personagens.
- **Som:** narração na frente; a trilha abaixa sob a fala e sobe nas cenas 08, 10 e 11; efeitos
  discretos, o de confirmação é sempre o mesmo som (três notas) para virar marca do "resolvido".
- **Entrega:** vídeo final com legenda, uma versão sem legenda e os arquivos do projeto.

---

## 10. O que consigo executar aqui

| Etapa | Situação neste ambiente |
|---|---|
| Fichas e quadros (GPT Image, high) | Funciona; é como os personagens estão sendo feitos. |
| Apartamento e câmeras no Blender por script | Blender 5.3 funciona sem tela. O render é lento (sem placa de vídeo), o que basta para os guias. |
| Narração na sua voz | A voz existe na ElevenLabs e o conector está ligado. Ainda não gerei nada. |
| Vídeo por IA e sincronização labial | O Atlas Cloud responde e lista os modelos. **Ainda não gerei vídeo nesta sessão** e não sei como os modelos de avatar se saem com um personagem estilizado: é o maior risco do projeto. |
| Montagem no Remotion | Não testado aqui. Há um projeto Remotion no repositório (`motion/rios-fluxo`), feito no seu computador. Se não rodar, a montagem sai pelo ffmpeg com as interfaces renderizadas à parte. |
| Trilha e efeitos | Dá para gerar. |
| **Ouvir** | Não ouço áudio. Confiro duração, volume e sincronia por medição; se a voz e a trilha soam bem, é você quem diz. |

**Custo estimado, com pouca precisão:** imagens, cerca de US$ 10 (uns 80 quadros e fichas, pelo
preço das maquetes). Vídeo, entre US$ 110 e 200: são uns 28 takes gerados, com duas tentativas
em média, a US$ 1,82 cada (preço do Seedance 2.5 em 720p que usamos em novembro; não conferi a
tabela de hoje, e 1080p custa mais). Sincronização labial, trilha e narração: não sei o preço
ainda.

**Decisões suas**

1. Personagens: qual Gabriel (4, 5 ou 6) e qual Kaique (1, 2 ou 3).
2. Narração: sua voz clonada da ElevenLabs ou você grava.
3. Formato: 16:9 (recomendo, a maquete é horizontal) ou vertical para celular.
4. Existe um `.blend` da maquete? Se não, monto o apartamento a partir da planta do `apto2`.
5. Sofá manchado e ventilador quebrado: como eles ficam no "depois"? O briefing pede "resolução
   ou devido tratamento". Preciso do procedimento real (quem limpa o sofá, quem troca o
   ventilador), para o vídeo não ensinar errado.
6. Padrão de cama: uma foto de uma cama pronta no padrão RIOS (cor da manta, posição exata das
   toalhas) evita que o treinamento mostre o padrão errado.
7. Hóspedes: família de quatro ou quatro adultos.
8. Logo: mantenho na polo de Gabriel e Kaique (são equipe RIOS, como o Paulo) e tiro da polo da
   faxineira.
9. O teto de gasto para a etapa de vídeo.

**Próximo passo proposto, depois do seu sim:** etapas 0 a 4 (fichas, narração, apartamento no
Blender, quadros e animatic), mais um teste de sincronização labial com a primeira frase do
Paulo. Você aprova o animatic e só então entra o gasto com vídeo.
