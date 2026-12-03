# Vídeo de treinamento da limpeza — planejamento

RIOS Hospedagens · vertical 9:16 · 102 s · versão de 2026-12-03 (quarta)

**Plano aprovado pelo gestor em 2026-12-02 (então com 90 s, em 16:9). Em 2026-12-03 ele pediu
quatro mudanças, já aplicadas aqui e nos arquivos:** formato de celular em pé; vídeo gerado no
MAGI-2; sem a parte da roupa de cama; sem o encerramento com frase e foto dos quatro (o vídeo
termina na avaliação do hóspede). No mesmo dia ele respondeu "em pé, pode ser o A, sotaque
certo" e **o vídeo foi produzido até o fim** (`video-limpeza.mp4`; ver `README.md`). A versão
de 90 s do plano está no histórico do Git (commit `ef2e29fe`).

**Segunda versão, no mesmo dia, depois de ele assistir.** Seis pedidos, aplicados aqui e no vídeo:
não falar em "mesmos ângulos do começo"; ao chegar, ela filma só se houver problema; o take do
Gabriel entra inteiro; o Paulo do "Resolvido!" no mesmo estilo do resto; a foto do sifão com o
celular virado para o lado certo; e as telas de celular deixam de ser pretas (ver seção 7,
"Telas de celular"). Onde este documento ainda fala em tela vazia, cartão de avaliação ou joinha
pronto, vale o que está na seção 10.

**Terceira versão, no mesmo dia: a higienização do sofá.** O gestor explicou o procedimento: "o
sofá manchado deve ser informado ao Gabriel, pois é ele quem agenda com a equipe de
higienização", pediu um personagem para higienizar o sofá e o take da higienização, "mesmo que
isso aumente o tempo de vídeo" (pode passar de 1min30). O sofá saiu do aviso ao Kaique e foi
para o Gabriel, entrou a higienizadora (`motion/equipe/higienizadora/`) e voltaram a existir os
takes 24 e 25 (o 25, por enquanto, como quadro parado). O vídeo ficou com 91,5 s. Detalhes na
seção 10.

**Quarta versão, no mesmo dia: o capricho.** O gestor pediu: "Paulo deve falar para a faxineira
prestar atenção nos detalhes e tentar entregar o mais limpo possível; pense em uma maneira
melhor para colocar no vídeo." Entrou a cena 08, logo depois da virada da sala limpa e antes da
revisão: três detalhes em close, no mesmo ritmo dos quatro problemas do começo (lá, o que estava
errado; aqui, o que tem que estar perfeito), cada um com selo verde, nota e um brilho; e o
próprio Paulo na câmera, como na abertura, para o pedido: "Entregue o mais limpo possível: é no
detalhe que o hóspede repara." O vídeo ficou com 101,9 s. Detalhes na seção 10.

Este documento responde aos nove entregáveis do briefing. No fim estão a situação de cada
etapa, o custo estimado e as decisões que dependem de você. A seção 1 é o levantamento de
2026-12-02 e ficou como estava.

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

**Antes e depois no mesmo enquadramento.** A entrada da faxineira (take 04), a virada (take 23)
e a chegada dos hóspedes (take 28) usam a mesma câmera; o vídeo de entrega (take 27) repete o
enquadramento do primeiro vídeo (take 06). É o que faz a transformação aparecer sem precisar
explicar.

**Tom:** acolhedor e direto, com um respiro de humor no Gabriel (o "biruta" da turma) e no
joinha do Paulo. Quem assiste é a equipe de limpeza: a faxineira é a protagonista e nunca é
mostrada errando.

**Luz e cor:** começa em luz fria e baixa (apartamento fechado, bagunçado), esquenta a cada
problema resolvido e termina em fim de tarde dourado na chegada dos hóspedes. Azul RIOS nas
sombras, branco nas paredes e nos tecidos, terracota nos detalhes e em tudo o que é interface.

**Interfaces só na pós:** WhatsApp, selo REC do celular, pontos de luz, rótulos e estrelas
entram na montagem. A tela do celular era gerada vazia; desde a segunda versão ela já vem
desenhada no quadro inicial (seção 7).

---

## 3. Roteiro técnico cronometrado (78,5 s)

Tempos medidos no animatic de 2026-12-03 (`animatic/linha-do-tempo.txt`). Os números de cena, de
take e de bloco de narração **não foram renumerados** depois dos cortes, para os arquivos
continuarem com o mesmo nome: por isso não existem a narração 08 nem a 11, nem os takes 24, 25,
29a e 32.

| Cena | Tempo | Dur. | O que acontece | Na tela (pós) |
|---|---|---|---|---|
| 01 Introdução | 0:00–0:13 | 13,4 s | Paulo fala para a câmera; no meio, a maquete inteira | Nome "Paulo · RIOS Hospedagens" |
| 02 Inspeção inicial | 0:13–0:22 | 8,6 s | Faxineira entra após o checkout e filma tudo antes de tocar em nada; lixo, louça, mancha no sofá, ventilador quebrado | Selo REC no celular |
| 03 Testes | 0:22–0:31 | 9,4 s | Luzes (lâmpada do quarto queimada), TV não liga pelo controle, gaveta com talheres faltando | Três marcadores terracota |
| 04 Aviso ao Kaique | 0:31–0:37 | 5,5 s | Mensagem no WhatsApp da equipe com a lista; Kaique recebe e sai com o cartão corporativo | Conversa do WhatsApp |
| 05 Reposição | 0:37–0:44 | 7,5 s | Kaique entrega a sacola de finalização, troca a lâmpada, põe pilhas, repõe talheres; joinha do Paulo | Três marcadores viram "feito" |
| 06 Hidráulica | 0:44–0:51 | 6,7 s | No banheiro: sifão vazando e vaso entupido; ela registra e avisa o Gabriel | Conversa com o Gabriel |
| 07 Manutenção | 0:51–0:57 | 6,1 s | Gabriel liga para o encanador; ela recebe o profissional e segue limpando a sala; reparo concluído | Pontos de luz no sifão e no vaso |
| 08 Virada | 0:57–0:59 | 2,2 s | Sem fala: a sala suja vira a sala limpa numa varredura | Varredura de luz |
| 09 Revisão | 0:59–1:06 | 6,6 s | Revisão cômodo por cômodo; vídeo de entrega no mesmo ângulo do início | Um ponto de luz por cômodo; "antes · depois" |
| 10 Hóspedes | 1:06–1:11 | 5,1 s | Quatro hóspedes entram, cada um com a mala de bordo, e se encantam | — |
| 11 Avaliação | 1:11–1:18,5 | 7,5 s | Passagem do tempo; o hóspede publica a avaliação de cinco estrelas. **O vídeo termina aqui.** | Estrelas e o comentário |

**Terceira versão (91,5 s).** A tabela acima é a do animatic da primeira versão. O que mudou
nas cenas 04, 06 e 07, com os tempos do vídeo (`python3 montagem/monta.py --so-tempos` mostra a
linha do tempo inteira):

| Cena | Tempo | O que acontece | Na tela (pós) |
|---|---|---|---|
| 04 Aviso ao Kaique | 0:32–0:38 | A reposição e o ventilador vão para o Kaique. **O sofá não vai mais para ele.** | A conversa está na tela do celular |
| 06 Hidráulica e sofá | 0:45–0:54 | Sifão e vaso; ela registra e chama o Gabriel. **"O sofá manchado também vai pra ele"**, sobre a mancha do sofá. | Conversa com o Gabriel: fotos do banheiro e, depois, "Sofá manchado: precisa higienizar" |
| 07 Manutenção | 0:54–1:11 | O Gabriel aciona o encanador **e agenda a higienização do sofá**. Na maquete, os três trabalham ao mesmo tempo. O encanador termina no banheiro; a higienizadora tira a mancha do sofá e mostra o sofá limpo (os dois últimos takes só com trilha). | Balões "Chamando: encanador" e "Agendando: higienização do sofá"; selos "Sifão e vaso consertados", "Higienização do sofá" e "Sofá higienizado" |

**Quarta versão (101,9 s).** Cena nova entre a virada e a revisão:

| Cena | Tempo | O que acontece | Na tela (pós) |
|---|---|---|---|
| 08 Capricho nos detalhes | 1:13–1:23 | "Atenção aos detalhes": o espelho sem marca, o cantinho do rodapé sem poeira, o ralo do box sem cabelo. Depois o Paulo, na câmera: "Entregue o mais limpo possível: é no detalhe que o hóspede repara." | Selos "Espelho sem marca", "Cantinho sem poeira", "Ralo sem cabelo", cada um com uma nota e um brilho |

Com ela, a revisão passa para 1:23–1:29, os hóspedes para 1:29–1:34 e a avaliação para 1:34–1:42.

**Saíram em 2026-12-03, a pedido do gestor:** a parte da roupa de cama (antiga cena 08, "o padrão
RIOS": lençol, travesseiros, manta e toalhas em cruz) e o encerramento com a frase da marca e a
foto dos quatro juntos (antigo take 32).

---

## 4. Narração completa do Paulo

199 palavras em 13 arquivos, 79,4 s de fala (quarta versão); com 0,45 s de respiro entre
blocos e os trechos sem fala (o Gabriel ao telefone, a higienização do sofá, a virada e a
avaliação) o vídeo fecha em 101,9 s.

| Bloco | Texto | Palavras |
|---|---|---|
| 01a, 01b, 01c (na câmera) | "Você, da limpeza, é a linha de frente da nossa qualidade. Avisou cedo, a gente resolve antes do próximo hóspede. Ele sonhou com essa viagem: vamos entregar boas lembranças." | 29 |
| 02 | "Chegou depois do checkout? Se tiver algum problema, filme antes de tocar em qualquer coisa: lixo, louça, mancha no sofá, ventilador quebrado." | 22 |
| 03 | "Depois, teste tudo. Luzes: uma lâmpada queimada. Controle: a TV não liga. Gaveta: faltam talheres." | 15 |
| 04 | "Avise a equipe no WhatsApp e peça a reposição ao Kaique. O ventilador também." | 14 |
| 05 | "O Kaique chega com a sacola de finalização. Troca a lâmpada, põe pilhas no controle e completa os talheres. Resolvido!" | 20 |
| 06 | "No banheiro, sifão vazando e vaso entupido. Registre e chame o Gabriel, da manutenção. O sofá manchado também vai pra ele." | 21 |
| 07a | "O Gabriel aciona o encanador e agenda a higienização do sofá." | 11 |
| 07b | "Você recebe os profissionais e segue a limpeza enquanto eles resolvem: o encanador no banheiro, a higienização no sofá." (depois, 4,5 s só com a trilha: a mancha saindo e o sofá limpo) | 19 |
| 08 (quarta versão; o fim é na câmera) | "Atenção aos detalhes: espelho sem marca, cantinho sem poeira, ralo sem cabelo. Entregue o mais limpo possível: é no detalhe que o hóspede repara." | 26 |
| 09 | "Revise cômodo por cômodo. Tudo certo? Grave o vídeo de entrega." | 11 |
| 10 | "E então eles chegam. Tudo limpo, tudo funcionando, tudo no lugar." | 11 |

A avaliação do hóspede aparece escrita na tela do celular dele, sem locução: "Nos sentimos em casa! Tudo impecável,
organizado e preparado com muito carinho. Com certeza voltaremos!"

**Duas regras da voz** (detalhes no `README.md`): toda fala começa com o pedido de sotaque
carioca, e no bloco 03 a palavra vai escrita "Contrôle" para a voz não abrir o "o" (o texto da
legenda continua "Controle").

O vídeo sai com legenda queimada: treinamento enviado por WhatsApp costuma ser visto sem som.

---

## 5. Storyboard por take

33 quadros, um por microtake independente. PG = plano geral, PM = plano médio, PP = close.
"Maquete" = vista de casa de bonecas. **Tudo em pé (9:16):** os rostos ficam entre 15% e 72% da
altura e o quarto de baixo da tela fica livre para a legenda. Cada take é gerado com 5 s (o
mínimo do MAGI-2) e cortado na edição.

### Cena 01 — Introdução (0:00–0:13)

| Take | Tempo | Enquadramento e câmera | Ação e expressão | Pós |
|---|---|---|---|---|
| 01 | 0:00–0:04,9 | PM do Paulo (cintura para cima), de frente, sala arrumada desfocada ao fundo. | Fala a primeira frase olhando para a câmera, mão aberta para quem assiste. Acolhedor e firme. **Sincronização labial.** | Nome e cargo |
| 02 | 0:04,9–0:08,9 | Maquete inteira, giro lento de 15°. | A faxineira, pequena, chega à porta. Voz do Paulo por cima. | — |
| 03 | 0:08,9–0:13,4 | PP do Paulo, 3/4. Câmera parada. | Fala a terceira frase com a mão no peito e sorriso no fim. **Sincronização labial.** | — |

### Cena 02 — Inspeção inicial (0:13–0:22)

| Take | Tempo | Enquadramento e câmera | Ação e expressão | Pós |
|---|---|---|---|---|
| 04 | 0:13,4–0:15,1 | PG da sala, de dentro, olhando para a porta. Avanço curto. **Câmera-mestra** (repetida nos takes 23 e 28). | A porta abre e ela entra; para e olha em volta. Surpresa contida, sem drama. Luz fria. | — |
| 06 | 0:15,1–0:18,0 | Por cima do ombro dela, celular em pé, na altura do peito, apontado para a sala. Giro lento. | Filma com calma, percorrendo a sala. Concentrada. | Selo REC e contador |
| 05a–05d | 0:18,0–0:22,0 | Quatro detalhes de 0,6 a 1,7 s, na ordem da fala: lixo no chão, louça na pia, mancha no sofá, ventilador com a hélice caída. | Imagens paradas com leve movimento. | — |

### Cena 03 — Testes e conferência (0:22–0:31)

| Take | Tempo | Enquadramento e câmera | Ação e expressão | Pós |
|---|---|---|---|---|
| 07 | 0:22,0–0:26,5 | PM no quarto, ela ao interruptor; a câmera sobe para o teto. | Aperta: uma luz acende, a outra pisca e apaga. Ela ergue a sobrancelha. | Marcador "lâmpada" |
| 08 | 0:26,5–0:28,9 | PM de perfil na sala, TV preta ao fundo. | Aponta o controle, aperta duas vezes, nada. Olha para o controle. | Marcador "controle" |
| 09 | 0:28,9–0:31,4 | De cima, a gaveta da cozinha aberta. | Divisórias com lugares vazios; a mão dela conta os garfos. | Marcador "talheres" |

### Cena 04 — Comunicação com Kaique (0:31–0:37)

| Take | Tempo | Enquadramento e câmera | Ação e expressão | Pós |
|---|---|---|---|---|
| 10 | 0:31,4–0:34,8 | PP do celular nas mãos dela. | Digita e envia. | WhatsApp "Equipe RIOS": o vídeo e a lista (lâmpada do quarto, pilhas do controle, talheres, sofá manchado, ventilador quebrado) |
| 11 | 0:34,8–0:36,9 | PM do Kaique num corredor de loja. Aproximação rápida. | O celular vibra, ele lê, faz "deixa comigo", mostra o cartão corporativo e pega a sacola. Sorriso largo. | Balão de resposta "Tô indo!" |

### Cena 05 — Reposições (0:37–0:44)

| Take | Tempo | Enquadramento e câmera | Ação e expressão | Pós |
|---|---|---|---|---|
| 12 | 0:36,9–0:39,4 | PM dos dois na porta. | Kaique entrega **primeiro** a sacola de finalização. Ela agradece com a cabeça. | Rótulo "sacola de finalização" |
| 13 | 0:39,4–0:40,5 | De baixo para cima, no quarto. | Kaique numa escada de dois degraus rosqueia a lâmpada; a luz acende. | "Lâmpada" vira feito |
| 14 | 0:40,5–0:41,5 | PP das mãos com o controle; a TV ao fundo. | Encaixa as duas pilhas, aperta, a TV liga. | "Controle" vira feito |
| 15 | 0:41,5–0:43,0 | PM do Kaique na cozinha, a gaveta aberta. | Os talheres que faltavam entram no lugar. | "Talheres" vira feito |
| 16 | 0:43,2–0:44,7 | Paulo em plano médio, na sala arrumada, como nos takes 01 e 03 (na primeira versão era o clipe pronto do portal por cima do take 15; o gestor achou que destoava). | Joinha e diz "Resolvido!", com a boca sincronizada. | Som de confirmação |

### Cena 06 — Problemas hidráulicos (0:44–0:51)

| Take | Tempo | Enquadramento e câmera | Ação e expressão | Pós |
|---|---|---|---|---|
| 17 | 0:44,4–0:46,5 | PM no banheiro, ela limpando a bancada; a câmera desce até o sifão. | Percebe a gota caindo e a poça. Abaixa para olhar. | — |
| 18 | 0:46,5–0:47,8 | PM discreto do vaso, de lado. | Dá descarga, a água sobe e não desce. Ela recua um passo e balança a cabeça. | — |
| 19 | 0:47,8–0:51,1 | PP do celular. | Fotografa e envia. | WhatsApp "Gabriel · Manutenção": duas fotos, "Sifão da pia vazando e vaso entupido" |
| 05s (terceira versão) | 0:51,3–0:53,9 | O quadro da mancha do sofá (o mesmo do take 05c), aproximação lenta. | Sem ação: é a imagem do que a fala diz ("O sofá manchado também vai pra ele"). | WhatsApp "Gabriel · Manutenção": "1 foto", "Sofá manchado: precisa higienizar" |

### Cena 07 — Manutenção (0:51–0:57)

| Take | Tempo | Enquadramento e câmera | Ação e expressão | Pós |
|---|---|---|---|---|
| 20 | 0:51,1–0:53,0 | PM do Gabriel na base de manutenção (bancada, quadro de ferramentas). | O celular vibra; ele arregala os olhos, ajeita os óculos e já está ligando, gesticulando. O momento de humor. | Balão "Chamando: encanador" |
| 21 | 0:53,0–0:55,4 | Maquete, aproximação lenta. | Ao mesmo tempo: o encanador no banheiro, debaixo da pia; ela na sala, limpando. | — |
| 22 | 0:55,4–0:57,2 | PM do banheiro. | O encanador aperta o sifão, dá descarga, a água desce; faz sinal de pronto. | Pontos de luz sobre o sifão e o vaso, som de confirmação |
| 24 (terceira versão) | 1:04,3–1:07,9 | PM da sala, o sofá de frente; a higienizadora ajoelhada no tapete, a extratora ao lado. | Puxa o bocal transparente sobre a mancha; por onde passa, o tecido volta ao azul. | Rótulo "Higienização do sofá" |
| 25 (terceira versão) | 1:07,9–1:10,8 | O mesmo enquadramento. | O sofá limpo; ela passa a mão no assento e faz sinal de pronto. **Por enquanto é o quadro parado, com aproximação lenta** (o pedido de vídeo ficou preso na fila). | Selo "Sofá higienizado", som de confirmação |

Na terceira versão os tempos desta cena são outros (0:54–1:11): o take 20 fica de 0:53,9 a
0:59,0, com os dois balões; o take 21 (maquete) de 0:59,0 a 1:01,9; o take 22 de 1:01,9 a
1:04,3. O take 21 ainda é o antigo, só com o encanador e a faxineira: o quadro novo, com a
higienizadora no sofá, está em `quadros/pendentes/take-21.webp`, à espera da fila do MAGI-2.

### Cena 08 — Virada (0:57–0:59), sem fala

| Take | Tempo | Enquadramento e câmera | Ação e expressão | Pós |
|---|---|---|---|---|
| 23 | 0:57,2–0:59,4 | Câmera-mestra da sala (a do take 04), sem ninguém. | A sala suja (`take-23-antes`) vira a sala limpa (`take-23`): chão limpo, louça guardada, sofá e ventilador tratados (ver decisão 5). Luz mais quente. | Varredura de luz da esquerda para a direita |

### Cena 08b — Capricho nos detalhes (quarta versão, 1:13–1:23)

| Take | Tempo | Enquadramento e câmera | Ação e expressão | Pós |
|---|---|---|---|---|
| 32a | 1:13,0–1:15,9 | Banheiro, por cima do ombro dela; o espelho ocupa o quadro. Imagem parada com aproximação lenta. | A última passada de pano no espelho, que reflete o rosto dela, satisfeita. | Selo "Espelho sem marca" quando a fala chega nele, nota e brilho no vidro |
| 32b | 1:15,9–1:17,3 | Rente ao chão, no canto da sala. Imagem parada. | Ela passa a ponta do dedo no rodapé, bem no canto, e confere. | Selo "Cantinho sem poeira", nota e brilho |
| 32c | 1:17,3–1:18,7 | De cima, o ralo do box. Imagem parada. | O ralo de inox limpo e brilhando; a mão dela com o pano ao lado. | Selo "Ralo sem cabelo", nota e brilho |
| 33 | 1:18,7–1:23,5 | PM do Paulo, a sala limpa ao fundo (o enquadramento do take 01). | Fala para a câmera com o polegar e o indicador juntos, no gesto de "detalhe"; sorri no fim. Boca sincronizada. | — |

### Cena 09 — Revisão e controle de qualidade (0:59–1:06)

| Take | Tempo | Enquadramento e câmera | Ação e expressão | Pós |
|---|---|---|---|---|
| 26 | 0:59,4–1:02,1 | Maquete, giro lento. | Ela percorre os cômodos. | Um ponto de luz no centro de cada cômodo, um por vez, com som de confirmação subindo de tom |
| 27 | 1:02,1–1:06,0 | O mesmo enquadramento do take 06 (por cima do ombro, celular). | Grava o vídeo de entrega da sala impecável. Sorri no fim. | Selo REC; "antes · depois" por 1 s |

### Cena 10 — Chegada dos hóspedes (1:06–1:11)

| Take | Tempo | Enquadramento e câmera | Ação e expressão | Pós |
|---|---|---|---|---|
| 28 | 1:06,0–1:08,7 | Câmera-mestra da sala. Luz dourada. | A porta abre e os quatro entram, cada um puxando a mala de bordo. Param, olham em volta, sorriem. | — |
| 29b | 1:08,7–1:11,0 | PM na sala. | Um hóspede abre a cortina da varanda e sorri para a vista. | — |

### Cena 11 — Avaliação (1:11–1:18,5), sem fala

| Take | Tempo | Enquadramento e câmera | Ação e expressão | Pós |
|---|---|---|---|---|
| 30a | 1:11,0–1:11,9 | Maquete à noite, luzes acesas. | A família jantando. | Fusão |
| 30b | 1:11,9–1:12,9 | Maquete de manhã. | A família sai com as malas, acenando. | Fusão |
| 31 | 1:12,9–1:18,5 | PP do celular na mão de um hóspede, no aeroporto. | Ele digita e publica. | Cartão de avaliação genérico (sem marca de plataforma): cinco estrelas acendendo e o comentário. Fim. |

---

## 6. Assets complementares

**Personagens** (cada um com ficha: frente, lado, costas e folha de expressões)

| Personagem | Situação |
|---|---|
| Paulo | Ficha em `motion/equipe/paulo/`. |
| Faxineira | Ficha sem logotipo em `motion/equipe/faxineira/` (a de `motion/faxineira/` tem logo e não é usada no vídeo). |
| Kaique | Fechado: opção 3, sem boné. |
| Gabriel | Fechado: 4A. |
| Encanador | Feito. Terceirizado: uniforme próprio, sem marca nenhuma, caixa de ferramentas. |
| Higienizadora | Feita em 2026-12-03 (`motion/equipe/higienizadora/`): macacão branco com detalhes azul-claros, luvas, extratora. Terceirizada, sem marca. Ser mulher e o uniforme são escolhas minhas. |
| Quatro hóspedes | Feito: uma família (casal, filha adolescente e filho de uns 10 anos). Escolha minha, ainda não confirmada. |

**Cenários**

- Apartamento no Blender (planta do `apto2`); os dois estados ("após o checkout" e "pronto") são pintados sobre o mesmo enquadramento.
- Corredor de loja (Kaique) e base de manutenção (Gabriel): fundos simples, gerados por imagem.

**Objetos**

Lixo e sacos, louça suja, mancha do sofá, ventilador (quebrado e bom), lâmpada, escada de dois
degraus, controle remoto e pilhas, gaveta com divisória de talheres, sacola de finalização,
cartão corporativo, celulares, sifão e poça, desentupidor e ferramentas, quatro malas de bordo.

**Interface e marca (pós)**

Conversas do WhatsApp (grupo da equipe e Gabriel), selo REC, marcadores de problema e de feito,
ponto de luz, rótulo da sacola de finalização, cartão de avaliação e legendas. O logo só
aparece na polo de Paulo, Kaique e Gabriel: não há mais cartela final.

**Som**

Narração, trilha instrumental (uns 80 s, começa contida e abre na virada, take 23), efeitos: porta,
interruptor, clique do controle, talheres, notificação do WhatsApp, gota, descarga, confirmação
(três tons), rodinhas de mala.

---

## 7. Estratégia de produção

Sempre sobre cópias: tudo novo fica em `motion/video-limpeza/` e `motion/equipe/`; os arquivos
da maquete, da faxineira e do Paulo não são alterados.

| Etapa | O que é | Ferramenta | Saída | Situação |
|---|---|---|---|---|
| 0 | Fechar personagens e fazer as fichas | GPT Image (high) | `motion/equipe/<nome>/` | Feito |
| 1 | **Áudio primeiro**: narração em blocos; medir as durações e travar a linha do tempo | ElevenLabs, voz clonada "Paulo Henrique Rios", `eleven_v4`, com o pedido de sotaque carioca | `audio/narracao-NN.mp3` | Feito (11 blocos) |
| 2 | Apartamento no Blender por script; render-guia das câmeras | Blender + Python | `cenario/apartamento.blend`, `cenario/guias/` | Feito |
| 3 | Quadro inicial de cada take, pintado no estilo do Paulo, **em pé** | GPT Image (edição com referências), `1008x1792` | `quadros/take-NN.webp` | Feito (33 quadros) |
| 4 | **Animatic**: os quadros parados com a narração, as legendas e as interfaces em rascunho | Python + ffmpeg (`animatic/monta.py`) | `animatic.mp4` | Feito |
| 5 | Movimento de cada microtake, a partir do quadro inicial | **MAGI-2** (Sand AI) no Atlas Cloud: `sand-ai/magi-2/image-to-video`, US$ 0,08 por segundo, mínimo de 5 s | `takes/take-NN.mp4` | Feito em 2026-12-03: 23 takes, um pedido cada, nenhum refeito |
| 6 | Sincronização labial do Paulo nos takes 01 e 03, com o áudio da etapa 1 | OmniHuman 2.0 (Atlas) (o gestor escolheu o A; o B era o OmniHuman 1.5 da ElevenLabs, ver `teste-labial/`) | `takes/take-01.mp4`, `take-03.mp4` | Feito |
| 7 | Montagem e pós: cortes, interfaces, pontos de luz, rótulos, legendas | Python + ffmpeg (`montagem/monta.py`) | `video-limpeza.mp4` e `video-limpeza-sem-legenda.mp4` | Feito (primeira versão) |
| 8 | Trilha, efeitos e mixagem | ElevenLabs Music (`audio/trilha.mp3`); efeitos sintetizados no script | dentro do vídeo | Feito; **o gestor precisa ouvir** |

**Por que o MAGI-2** (decisão do gestor em 2026-12-03: "é muito mais barato"). No Atlas ele
custa US$ 0,08 por segundo e sai em 1080p; o take mínimo, de 5 s, custa US$ 0,40. O Seedance 2.5
que usamos em novembro custou US$ 1,82 por clipe de 6 s em 720p. O `image-to-video` não tem
parâmetro de formato: o vídeo sai no formato do quadro inicial, por isso os quadros já estão em
pé. Ele também gera som; o som dele é descartado (a narração e os efeitos entram na etapa 8).
**Resultado (2026-12-03):** segurou o estilo, o cenário e os personagens nos 23 takes; cada um
levou de 3,5 a 5 minutos e saiu com 1080×1920, 25 quadros por segundo e 5,2 s. Os problemas que
vi estão no `README.md`.

**Telas de celular (segunda versão, 2026-12-03).** O gestor achou esquisitas as telas pretas e
perguntou se dava para ter uma tela de verdade, com os dedos acertando. Dá, e sem composição na
montagem: **a tela é desenhada no quadro inicial** (GPT Image, edição do quadro que já existia,
com o texto da tela escrito no pedido) e o MAGI-2 anima o quadro com a ordem de manter a tela
ligada e estável e de os dedos tocarem em pontos nomeados da tela ("o teclado", "o botão verde de
enviar", "cada estrela, da esquerda para a direita"). O que saiu, uma tentativa por take:

- **take 10** (conversa "Equipe RIOS" com teclado): os polegares digitam em cima do teclado, uma
  tecla chega a saltar, e no fim o polegar vai ao botão de enviar. O texto da tela não se mexe;
- **take 19** (câmera do celular mostrando o sifão): o polegar fica no botão de foto;
- **take 31** (página "Avalie sua estadia"): o polegar toca as cinco estrelas vazias uma a uma,
  cada uma fica dourada na hora, e depois ele aperta "Publicar". Há uma segunda versão
  guardada só nos arquivos de trabalho, com as estrelas já acesas e só o toque no botão.

O texto pequeno sai quase certo: no take 10 lê-se "Làmpada" e a tecla "retorno" está borrada.
Com a tela dentro da cena, o cartão de conversa do take 10 e o cartão de avaliação do take 31
saíram da montagem; ficaram só os sons, marcados no instante de cada toque, e o selo "Avaliação
publicada". Os quadros com a tela para os takes 06 e 27 (a câmera gravando a sala) e 11 (o
celular do Kaique com "Tô indo!") estão em `quadros/pendentes/`: os takes não foram gerados
porque a fila do MAGI-2 travou (ver `README.md`).

**Por que essa ordem.** A etapa 4 é o ponto de aprovação barato: com os quadros e a narração
você já vê o vídeo inteiro. Mudar um take ali custa uma imagem; depois da etapa 5 custa um
vídeo.

**Como manter os personagens iguais de um take para o outro.** Toda imagem é gerada com as
fichas como referência. O vídeo parte sempre de um quadro já aprovado, então o modelo de vídeo
só move o que está na imagem. Take em que o rosto mudar é refeito.

**Como os quadros viraram verticais.** Os interiores foram recompostos pelo GPT Image a partir
dos quadros 16:9 já aprovados, com as fichas como referência (a guia vertical do Blender
enquadrava mal dentro dos cômodos: fatias estreitas, parede na frente). Só a maquete tem guia
vertical própria (câmera `maquete_v` em `cenario/monta.py`).

**Reaproveitamento.** O `.blend` do apartamento, as fichas dos personagens, as interfaces da
pós e este roteiro de etapas ficam prontos para os próximos treinamentos. Um vídeo novo começa
na etapa 1.

---

## 8. Prompts por take

**Bloco fixo de imagem** (vai em todo quadro, junto com a referência do cenário e as fichas):

> Quadro de um filme de animação 3D, no mesmo estilo dos personagens das referências: formas
> arredondadas, cabeça um pouco grande, olhos expressivos, materiais suaves. Mantenha cada
> personagem idêntico à sua ficha (rosto, cabelo, uniforme). Paleta azul-marinho, branco e
> terracota. Luz cinematográfica com sombras suaves. Tela de celular vazia, sem texto, sem
> logotipos, sem marca-d'água. Formato vertical 9:16; rostos entre 15% e 72% da altura; o quarto
> de baixo do quadro livre para a legenda.

**Bloco fixo de vídeo** (MAGI-2, `image-to-video`, `duration: 5`):

> Anime este quadro mantendo personagens, cenário e luz exatamente como estão. Movimento
> natural e suave, de animação 3D de cinema. Sem cortes, sem texto, sem novos objetos ou
> pessoas. [movimento de câmera]. [ação].

| Take | Imagem (acrescentar ao bloco fixo) | Vídeo (câmera · ação) |
|---|---|---|
| 01 | Paulo de frente, da cintura para cima, mão aberta para a câmera, sala arrumada desfocada atrás, luz quente. | Sincronização labial com `narracao-01a`. |
| 02 | Vista de maquete do apartamento inteiro em corte, bagunçado e com luz fria; a faxineira pequena à porta de entrada. | Giro lento para a direita · ela dá dois passos até a porta. |
| 03 | Close do Paulo em 3/4, mão no peito, sorriso leve. | Sincronização labial com `narracao-01c`. |
| 04 | Sala vista de dentro, porta de entrada ao fundo abrindo, a faxineira na soleira; lixo no chão, sofá manchado, ventilador caído; luz fria de janela. | Avanço curto · ela entra, para e olha em volta, sobrancelhas erguidas. |
| 05a–05d | Quatro quadros: (a) saco e embalagens no chão; (b) pilha de louça suja na pia; (c) mancha escura no assento do sofá; (d) ventilador de coluna com a hélice solta. | Deslocamento lateral mínimo em cada um · nada se move. Pode sair da pós (movimento sobre a imagem parada), sem gastar vídeo. |
| 06 | Por cima do ombro da faxineira, celular em pé nas duas mãos, cotovelos dobrados, na altura do peito, apontado para a sala bagunçada, tela vazia. | Giro lento acompanhando · ela move o celular da esquerda para a direita. |
| 07 | Quarto: a faxineira com a mão no interruptor ao lado da porta, olhando para o teto; dois pontos de luz, um aceso e um apagado. | Câmera sobe para o teto · a luz apagada pisca duas vezes e apaga. |
| 08 | Sala, de perfil: ela aponta o controle para a TV desligada. | Câmera parada · aperta duas vezes, nada acontece, ela olha para o controle. |
| 09 | De cima: gaveta de cozinha aberta, divisória com poucos talheres e lugares vazios, a mão dela sobre os garfos. | Câmera parada · o dedo conta os garfos. |
| 10 | Close das mãos dela segurando o celular na vertical, tela vazia, cozinha desfocada. | Câmera parada · os polegares digitam e tocam em enviar. |
| 11 | Kaique num corredor de loja, celular numa mão, cartão azul-marinho na outra, sacola de papel no braço; sorriso largo. | Aproximação rápida · ele lê, acena com a cabeça e ergue o cartão. |
| 12 | Porta de entrada: Kaique entrega uma sacola de papel à faxineira; os dois sorriem. | Câmera parada · a sacola passa de mão; ela agradece com a cabeça. |
| 13 | Quarto visto de baixo: Kaique em pé numa escada de dois degraus, rosqueando a lâmpada no teto. | Câmera parada · gira a lâmpada, a luz acende e ilumina o rosto dele. |
| 14 | Close das mãos do Kaique encaixando duas pilhas no controle; TV desligada desfocada atrás. | Foco passa das mãos para a TV · a TV acende em azul suave. |
| 15 | Kaique na cozinha, a gaveta aberta, colocando garfos e facas nos lugares vazios. | Câmera parada · os talheres entram e a divisória fica completa. |
| 16 | Paulo na sala arrumada, joinha com a mão direita, sorrindo (feito a partir do quadro do take 01). | Não vai ao MAGI-2: OmniHuman 2.0 com o áudio do "Resolvido!" (o modelo exige pelo menos 4 s de áudio; a palavra vai com silêncio antes e depois). |
| 17 | Banheiro: a faxineira limpando a bancada, olhando para baixo; sifão cromado com uma gota e uma poça no chão. | Câmera desce até o sifão · a gota cai, ela se abaixa. |
| 18 | Banheiro, de lado: ela ao lado do vaso com a tampa aberta, mão na descarga, água no limite da borda. | Câmera parada · a água sobe um pouco e fica; ela recua um passo. |
| 19 | Close do celular na mão dela apontado para o sifão, tela vazia. | Câmera parada · ela toca na tela para fotografar e baixa o celular. |
| 20 | Gabriel numa bancada de manutenção, quadro de ferramentas atrás, celular na mão, olhos arregalados por trás dos óculos. | Câmera parada · ele ajeita os óculos, leva o celular ao ouvido e gesticula com a outra mão. |
| 21 | Vista de maquete: o encanador ajoelhado no banheiro, sob a pia; a faxineira na sala com o pano no chão. | Aproximação lenta · os dois trabalham ao mesmo tempo. |
| 22 | Banheiro: o encanador de pé ao lado da pia, chave na mão, sifão seco. | Câmera parada · ele aperta o sifão, dá descarga e faz sinal de pronto. |
| 23 | A mesma câmera do take 04, sem ninguém: a sala suja (`take-23-antes`) e a sala limpa, com luz mais quente (`take-23`). | Não anima: varredura entre os dois quadros, na pós. |
| 26 | Vista de maquete do apartamento limpo, luz quente; a faxineira pequena na sala. | Giro lento · ela caminha da sala para os quartos. |
| 27 | O enquadramento do take 06, com a sala limpa. | Giro lento · ela move o celular da esquerda para a direita e sorri. |
| 28 | A câmera do take 04, luz dourada: a porta aberta e a família entrando, cada um com uma mala de bordo. | Avanço curto · entram, param e olham em volta sorrindo. |
| 29b | Sala: um hóspede abrindo a cortina da varanda, luz e vista do mar entrando. | Câmera parada · a cortina abre, ele sorri. |
| 30a, 30b | Vista de maquete: (a) noite, luzes acesas, a família jantando; (b) manhã, a família saindo com as malas. | Não anima: fusão entre os dois, na pós. |
| 31 | Close da mão de um hóspede segurando o celular na vertical, tela vazia, aeroporto desfocado. | Câmera parada · o polegar toca cinco vezes e depois em publicar. |

---

## 9. Edição e pós-produção

- **Formato:** 1080 × 1920 (em pé), H.264. O animatic está em 720 × 1280 a 24 quadros por
  segundo; a taxa do vídeo final segue a que o MAGI-2 entregar.
- **Ritmo:** corte seco dentro da cena; entre cenas, corte no som (o efeito da cena seguinte
  entra 3 quadros antes). Três transições especiais: a varredura do take 23, o "antes · depois"
  do take 27 e a passagem do tempo do take 30.
- **Interfaces da pós** (reutilizáveis): conversa do WhatsApp com balões que entram um a um,
  selo REC, marcador de problema que vira "feito", ponto de luz com pulso, rótulo, cartão de
  avaliação e legenda. Tudo acima do quarto de baixo da tela, que é da legenda.
- **Cor:** uma correção por cena para segurar a passagem de frio para quente; nada de filtro
  pesado, para não descaracterizar os personagens.
- **Som:** narração na frente; a trilha abaixa sob a fala e sobe na virada (take 23), na chegada
  dos hóspedes e na avaliação; efeitos discretos, o de confirmação é sempre o mesmo som (três
  notas) para virar marca do "resolvido".
- **Entrega:** vídeo final com legenda, uma versão sem legenda e os arquivos do projeto.

---

## 10. Situação, custo e decisões (2026-12-03)

| Etapa | Situação neste ambiente |
|---|---|
| Fichas e quadros (GPT Image, high) | Feitos. |
| Apartamento e câmeras no Blender por script | Feito. O render é lento (sem placa de vídeo), o que basta para os guias. |
| Narração na voz clonada | Feita, com sotaque carioca. |
| Vídeo por IA (MAGI-2) | Feito no Atlas Cloud (que voltou a ter saldo em 2026-12-03): 23 takes. O MAGI-2 também existe na Higgsfield, mas lá a conta tem só 15,79 créditos (um take de 5 s custa 12,5). |
| Sincronização labial | Feita no modelo A (OmniHuman 2.0), nos takes 01 e 03. |
| Montagem | Feita por Python + ffmpeg (`montagem/monta.py`). Remotion não foi usado. |
| Trilha e efeitos | Trilha gerada na ElevenLabs; efeitos (três notas do "resolvido", estalo de mensagem, sopro da virada) sintetizados no script. |
| **Ouvir** | Não ouço áudio. Confiro duração, chiado e vogal por medição; se a voz e a trilha soam bem, é você quem diz. |

**Custo da etapa de vídeo (2026-12-03).** 23 takes no MAGI-2 (02, 04, 06 a 15, 17 a 22, 26,
27, 28, 29b e 31), a US$ 0,40 cada: **US$ 9,20**, numa passada só. Os quatro closes do take 05
e os takes 23 e 30 não viraram vídeo (o movimento é feito na montagem) e o take 16 era o clipe
pronto do joinha. Sincronização labial: US$ 0,38 por frase no OmniHuman 2.0 (takes 01 e 03).
Trilha: 900 créditos da ElevenLabs.

**Segunda versão (2026-12-03, depois de o gestor assistir).** O que ele pediu e o que foi feito:

| Pedido | Feito |
|---|---|
| Não mandar gravar "nos mesmos ângulos do começo" | Bloco 09 regravado: "Revise cômodo por cômodo. Tudo certo? Grave o vídeo de entrega." |
| Ao chegar, ela filma só os problemas, se houver | Bloco 02 regravado: "Chegou depois do checkout? Se tiver algum problema, filme antes de tocar em qualquer coisa: lixo, louça, mancha no sofá, ventilador quebrado." Na conversa do take 19 nada mudou; o cartão do take 10 saiu. |
| O take do Gabriel inteiro | O bloco 07 foi cortado na pausa (07a e 07b). Depois de "O Gabriel aciona o encanador." o take 20 segue 2,7 s só com a trilha: ele ajeita os óculos, liga e gesticula (5,1 s, velocidade normal). |
| O Paulo do "Resolvido!" destoava | Take 16 novo, no estilo do vídeo, com a boca sincronizada. |
| Na foto do sifão o celular estava invertido | Take 19 refeito: a tela fica virada para ela, mostrando o sifão, e a câmera aponta para o sifão. |
| Telas pretas | Tela desenhada no quadro e animada pelo MAGI-2 nos takes 10, 19 e 31 (seção 7). Faltam os takes 06, 27 e 11. |

O vídeo passou a 81,7 s (o Gabriel inteiro e meio segundo a mais na avaliação); a trilha, de
80 s, é esticada 2,5% na montagem para acabar junto. Custo desta rodada: MAGI-2, quatro takes
cobrados (10, 19 e duas versões do 31), **US$ 1,60**; boca do take 16, cerca de US$ 0,38;
ElevenLabs, 584 créditos (duas tomadas de cada bloco regravado; ficou a primeira); GPT Image,
oito imagens.

**Terceira versão (2026-12-03): a higienização do sofá.** O gestor: "o sofá manchado deve ser
informado ao Gabriel, pois é ele quem agenda com a equipe de higienização, preciso de um
personagem para higienizar o sofá, adicione o take da higiene do sofá mesmo que isso aumente o
tempo de vídeo. Não se limite a 1:30 de vídeo, pode estender um pouco mais."

| Pedido | Feito |
|---|---|
| O sofá é com o Gabriel | Bloco 04 regravado sem o sofá ("O ventilador também."). Bloco 06 com a frase nova: "O sofá manchado também vai pra ele.", sobre o quadro da mancha e a mensagem "Sofá manchado: precisa higienizar". Bloco 07a: "O Gabriel aciona o encanador e agenda a higienização do sofá.", com os balões "Chamando: encanador" e "Agendando: higienização do sofá". |
| Um personagem para higienizar o sofá | A higienizadora (`motion/equipe/higienizadora/`). Sem logotipo. |
| O take da higienização | Take 24: ela puxa o bocal da extratora sobre a mancha (MAGI-2, pela Higgsfield; entram os primeiros 2,9 s). Take 25: o sofá limpo, por enquanto em quadro parado. Bloco 07b: "Você recebe os profissionais e segue a limpeza enquanto eles resolvem: o encanador no banheiro, a higienização no sofá." |
| Pode passar de 1min30 | O vídeo ficou com 91,5 s. A trilha (80 s) foi estendida por script, repetindo quatro compassos (`audio/estende-trilha.py`), sem gerar outra música. |

A fila do MAGI-2 na Atlas travou de novo: quatro pedidos (24, 24 de novo, 25 e o 21 com a
higienizadora na maquete) ficaram mais de meia hora em "processing", sem cobrança. O 24 saiu
pela Higgsfield (12,5 créditos; sobraram 3,29, menos que um take). Tentei gerar o 25 em outro
modelo da Atlas e a trava de permissões do ambiente recusou, por ser um modelo que você não
escolheu; ficou o quadro parado. Custo da rodada: ElevenLabs, 1.110 créditos (quatro blocos,
duas tomadas cada); GPT Image, quatro imagens; Higgsfield, 12,5 créditos.

**Quarta versão (2026-12-03): o capricho.** Pedido: o Paulo falar para a faxineira prestar
atenção nos detalhes e entregar o mais limpo possível, do melhor jeito que eu achasse. O que fiz
e por quê:

- **Onde:** depois da virada (a sala já limpa) e antes de "Revise cômodo por cômodo". É o momento
  em que a limpeza grossa acabou e o que falta é o acabamento; a revisão e o vídeo de entrega vêm
  em seguida, como consequência.
- **Como:** o começo do vídeo mostra quatro problemas em closes rápidos (lixo, louça, mancha,
  ventilador). A cena nova usa a mesma linguagem para o oposto: três closes rápidos do que tem
  que estar perfeito (espelho, cantinho, ralo), cada um com selo verde, uma nota e um brilho. Aí
  o Paulo aparece na câmera, como na abertura, e faz o pedido olhando para ela.
- **Fala (bloco 08, 9,7 s):** "Atenção aos detalhes: espelho sem marca, cantinho sem poeira, ralo
  sem cabelo. Entregue o mais limpo possível: é no detalhe que o hóspede repara." Os três
  exemplos são escolha minha; trocar por outros (embaixo da cama, interruptor, box, geladeira) é
  regravar o bloco e refazer um quadro por exemplo.
- **Produção:** os três closes são imagens paradas com movimento de câmera (como os do take 05;
  a fila do MAGI-2 continua travada). O take 33 é o Paulo com a boca sincronizada no modelo A
  (OmniHuman 2.0, saiu em dois minutos). A trilha foi estendida de novo, agora com oito compassos
  repetidos (99,2 s); de quebra, `estende-trilha.py` passou a emendar sempre num número inteiro
  de batidas (a emenda da terceira versão não tinha esse cuidado).
- **Custo:** ElevenLabs, 396 créditos (duas tomadas; ficou a primeira); GPT Image, quatro
  imagens; Atlas, cerca de US$ 0,55 da boca (6 s).

**Decisões**

| # | Decisão | Situação |
|---|---|---|
| 1 | Personagens | Fechado: Kaique opção 3 (sem boné), Gabriel 4A. |
| 2 | Narração | Fechado: voz clonada, com sotaque carioca. O gestor ouviu e confirmou o sotaque em 2026-12-03. |
| 3 | Formato | Fechado em 2026-12-03: vertical, de celular em pé. |
| 4 | `.blend` da maquete | Não existe; o apartamento foi montado a partir da planta do `apto2`. |
| 5 | Sofá manchado e ventilador quebrado no "depois" | **Sofá: fechado em 2026-12-03** (vai para o Gabriel, que agenda a equipe de higienização). **Ventilador: aberto.** A fala manda avisar o Kaique ("O ventilador também.") e no quadro limpo ele aparece de pé; o gestor não disse quem resolve. |
| 6 | Padrão de cama | Saiu do vídeo em 2026-12-03. |
| 7 | Hóspedes | **Aberto.** Usei uma família de quatro (casal, filha adolescente, filho de uns 10 anos). |
| 8 | Logo | Paulo, Kaique e Gabriel com o logo da RIOS; a faxineira e o encanador sem. |
| 9 | Modelo de vídeo | Fechado em 2026-12-03: MAGI-2. |
| 10 | Modelo de sincronização labial | Fechado em 2026-12-03: A (OmniHuman 2.0). |
| 11 | Celular nos takes 06 e 27 | Fechado em 2026-12-03: em pé (os dois quadros foram refeitos). |
| 12 | Telas de celular | Takes 10, 19 e 31 com tela de verdade. **Aberto:** gerar os takes 06, 27 e 11 com os quadros de `quadros/pendentes/` quando a fila do MAGI-2 voltar (US$ 0,40 cada). |
| 13 | Higienizadora | **Aberto.** Mulher, macacão branco com azul-claro, sem logotipo: escolhas minhas. |
| 15 | Os três detalhes do capricho | **Aberto.** Espelho, cantinho e ralo são escolha minha. |
| 14 | Takes 25 e 21 | **Aberto.** O 25 em vídeo e o 21 com a higienizadora na maquete dependem da fila do MAGI-2 (US$ 0,40 cada), ou de você autorizar outro modelo para esses dois. |

**Próximo passo:** você assiste à quarta versão de `video-limpeza.mp4` e diz o que mudar. Trocar um take custa
US$ 0,40; mexer em legenda, interface, corte, trilha ou efeito não custa nada (é só rodar a
montagem de novo).
