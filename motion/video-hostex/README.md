# Tutorial: acompanhar as reservas pelo aplicativo da Hostex

Vídeo para o proprietário que recebeu o convite da RIOS na Hostex. O Paulo diz para que serve o aplicativo e narra o caminho inteiro: abrir o e-mail, criar a conta, baixar o aplicativo, entrar, fechar a tela de conexão, aceitar o convite e, no fim, deixar o aplicativo em português.

Pedido do gestor em 2026-12-05, com 11 capturas de tela do próprio celular.

**Segunda versão em 2026-12-06**, depois de ele assistir. Ele disse que a dublagem ficou perfeita e pediu duas mudanças:

- **Abertura mais limpa.** A logo da RIOS e o título grande ("Suas reservas no app da Hostex") por cima do Paulo eram demais. Ficou só a faixa terracota "Tutorial para o proprietário". **Na abertura não entra logo nem título grande.**
- **Dizer o que a Hostex faz.** Entrou a fala 01b, logo depois da abertura: reservas de todos os canais em tempo real, com notificações, valores e as mensagens, tudo em um aplicativo só. A faixa terracota troca de texto junto com a fala.

| | |
|---|---|
| Formato | celular em pé, 1080 x 1920, 25 quadros por segundo |
| Duração | 1min42 |
| Arquivos | `video-hostex.mp4` (com legenda) e `video-hostex-sem-legenda.mp4` |
| Som | narração + trilha baixa + efeitos de toque, em -16 LUFS |

## Roteiro

| # | Fala do Paulo | Na tela |
|---|---|---|
| 01 | Oi! Aqui é o Paulo, da RIOS. Vou te mostrar como acompanhar as reservas do seu imóvel pelo aplicativo da Hostex. São só alguns passos. | Paulo na câmera, só com a faixa "Tutorial para o proprietário" |
| 01b | E vale a pena: na Hostex, você acompanha as reservas de todos os canais em tempo real, com notificações, valores e todas as mensagens trocadas com os hóspedes. É um aplicativo só, no lugar de todos os outros. | Paulo mais perto; a faixa mostra "Todos os canais · Em tempo real", "Notificações · Valores · Mensagens" e "Tudo em um aplicativo só" |
| 02 | Você vai receber um e-mail da Hostex com o título Join Your Team. Abra, desça um pouquinho e toque no botão azul: Login to Hostex. | Passo 1: o e-mail rolando até o botão |
| 03 | Vai abrir a página da Hostex. Como é o seu primeiro acesso, toque em Criar uma nova conta. | Passo 2: página de login |
| 04 | Digite o mesmo e-mail em que chegou o convite e toque em Continuar. | Passo 2: o e-mail sendo digitado |
| 05 | Agora coloque o seu nome, crie uma senha de oito a dezesseis caracteres, com letras e números, marque que concorda com os termos e toque em Inscreva-se. | Passo 2: nome, senha, termos e botão, um de cada vez |
| 06 | Conta criada! Agora baixe o aplicativo da Hostex: na App Store, se o seu celular for iPhone, ou no Google Play, se for Android. | Passo 3: página de download |
| 07 | Abra o aplicativo e entre com o e-mail e a senha que você acabou de criar. | Passo 4: tela ilustrada (ver abaixo) |
| 08 | A primeira tela pede para conectar uma conta: Connect your first account. Você não precisa disso. É só fechar, no botão lá em cima, no canto. | Passo 5: "Connect your first account" e o botão de voltar |
| 09 | Aí aparece o convite da RIOS. Toque em Accept. | Passo 6: janela "Team Member Invitation" |
| 10 | Pronto! Acesso liberado. A partir de agora, você acompanha as reservas do seu imóvel direto no aplicativo. | Paulo na câmera, com o selo "Acesso liberado" |
| 11 | Para deixar o aplicativo em português, toque em Me, lá embaixo, à direita. Depois em Language and region, em Language, e escolha Português. | Dica: Me, Language & region, Language, Português |
| 12 | Prontinho! Qualquer dúvida, é só falar com a gente. Até a próxima! | Paulo na câmera e a marca |

## O que tem na pasta

- `monta.py`: monta o vídeo inteiro (Python + PIL + ffmpeg). Celular, zoom, anéis, toques, títulos, legendas, efeitos e mistura do som saem daqui; mexer em qualquer um não custa nada.
- `mascara.py`: cobre os e-mails das capturas e emenda as duas capturas do e-mail numa tira (para a rolagem).
- `telas/`: as capturas já com os e-mails cobertos, a tira do e-mail e o símbolo da Hostex (recortado do rodapé do e-mail).
- `audio/`: as 13 falas, `palavras.json` (o instante de cada palavra, que dá o tempo de cada marca e das legendas) e a trilha.
- `quadros/paulo.webp`: o quadro do Paulo com o celular na mão. `takes/take-01|01b|10|12.mp4`: as quatro falas dele com a boca sincronizada.

```bash
python3 monta.py                 # com legenda
python3 monta.py --sem-legenda
python3 monta.py --so-tempos     # linha do tempo e legendas, sem montar
python3 monta.py --quadro 33.5 quadro.png   # um quadro só, para conferir
python3 monta.py --caixas        # cada captura com as marcas desenhadas, em _tmp/
```

Cada versão leva uns 2 minutos. As marcas (anel, toque, rótulo) estão na função `tomadas()`, em pontos da captura (1080 x 2340), e o tempo de cada uma vem da palavra dita (`p("05", "senha")`). Trocar uma fala: gravar o novo `narracao-NN.mp3`, atualizar o bloco em `palavras.json` e rodar de novo.

A faixa terracota do alto (abertura e fala 01b) está em `FAIXAS`: cada linha é o instante e o texto. Onde o corte automático das legendas fica ruim, `LEG_MANUAL` diz quantas palavras vão em cada legenda. Da abertura para a fala 01b o corte é seco, com o Paulo 10% mais perto (`aproxima`): os dois takes partem do mesmo quadro, e uma fusão entre eles deixaria dois Paulos sobrepostos.

## E-mails cobertos

As capturas originais mostram dois e-mails de verdade, e este repositório é público. Em todas elas:

- o e-mail de quem recebe o convite (no corpo do e-mail, no cadastro e na página "Me") virou `seu@email.com`;
- o e-mail de quem convida (três vezes na janela "Team Member Invitation") virou a tarja "e-mail da RIOS".

**As capturas originais não estão no repositório.** `mascara.py` guarda só as posições. Para refazer: `python3 mascara.py <pasta com t01.png ... t11.png> telas-novas/` e converter para `.webp`.

## Como foi feito

- **Narração:** voz clonada "Paulo Henrique Rios" na ElevenLabs (`eleven_v4`), duas tomadas de cada fala. Toda fala começa com `[strong carioca accent from Rio de Janeiro]`; "RIOS" vai escrito "Rios" no texto enviado à voz.
- **O "s" carioca:** eu não ouço áudio, então a conferência é por medida (`../video-limpeza/audio/mede-chiado.py` e um traço quadro a quadro do som em volta de cada palavra). O "s" chiado tem a energia entre 2 e 4 kHz; o "s" comum, acima de 5,5 kHz. Nas tomadas escolhidas, "Rios", "alguns", "passos", "dezesseis", "caracteres", "números", "termos" e "português" medem entre 2,3 e 3,8 kHz. Em "reservas do seu" e "mesmo" o "s" vem antes de consoante sonora e mede 3,2 a 3,7 kHz. "Letras e" e "depois em" medem acima de 5 kHz, que é o esperado: antes de vogal o "s" vira "z" também no Rio. Tomadas descartadas: a `b` da fala 05 ("dezesseis" com "s" comum). Na fala 01b (segunda versão), "os canais", "notificações", "mensagens trocadas com", "hóspedes" e "outros" medem entre 2,2 e 3,4 kHz nas duas tomadas; "canais em" e "valores e" medem acima de 6 kHz ("z" antes de vogal). Ficou a tomada em que o "s" final de "hóspedes" é mais longo. O "x" de "Hostex" sai como "ks" com "s" comum (6,5 kHz), igual às falas da primeira versão, que o gestor ouviu e aprovou.
- **Paulo na câmera:** um quadro novo no GPT Image (referências: `../equipe/paulo/meio-corpo.webp` e o quadro de abertura do vídeo da limpeza) e a boca no OmniHuman 2.0, pela Atlas Cloud, o modelo que o gestor escolheu no vídeo da limpeza. O modelo devolve o clipe com a duração arredondada para cima (9, 13, 7 e 5 s); a fala começa no instante zero (conferido por correlação com a narração).
- **Trilha:** a mesma música do vídeo da limpeza, 21 dB abaixo da voz. Com 1min42 de vídeo, a versão de 99 s de lá não chegava ao fim: `audio/trilha.mp3` é a original de 80 s estendida para 108,8 s por uma cópia de `../video-limpeza/audio/estende-trilha.py` rodada com `28.8` (o trecho de 13,05 s a 41,85 s toca duas vezes, 48 batidas; semelhança na emenda de 0,996). A trilha estendida do vídeo da limpeza não foi tocada.
- **Passo 4 (login no aplicativo):** não havia captura dessa tela. O vídeo mostra uma tela desenhada aqui, com o símbolo da Hostex, e o aviso "Ilustração: a tela do aplicativo pode ser um pouco diferente". Com uma captura da tela de login de verdade, é trocar `tela_login` pela captura em `tomadas()`.

## Custo

| | |
|---|---|
| Narração (12 falas, 2 tomadas) | 3.600 créditos da ElevenLabs |
| Quadro do Paulo | 1 imagem no GPT Image |
| Boca (21 s de OmniHuman 2.0) | cerca de US$ 1,90 na Atlas Cloud |
| Trilha, efeitos e montagem | nada (reaproveitados ou feitos no script) |
| Segunda versão: fala 01b (2 tomadas) | 504 créditos da ElevenLabs |
| Segunda versão: boca da fala 01b (13 s de OmniHuman 2.0) | cerca de US$ 1,20 na Atlas Cloud |

## O que não foi conferido

- **A fala nova (01b) ninguém ouviu.** O gestor ouviu a primeira versão e disse que a dublagem ficou perfeita. A fala 01b, a emenda nova da trilha e a mistura da segunda versão foram conferidas só por medida e por transcrição (as 13 falas voltam iguais ao roteiro; -16,0 LUFS).
- **"Com os hóspedes" é acréscimo meu.** O gestor escreveu "todas as mensagens trocadas"; a fala diz "trocadas com os hóspedes".
- **O selo "Acesso liberado"** (fala 10) continua com o título grande por cima do Paulo. O gestor só reclamou da abertura.
- **Ninguém viu num celular.**
- **O botão do passo 5.** O gestor escreveu "aperta x"; a captura mostra uma seta de voltar no canto de cima, à esquerda. A fala diz "é só fechar, no botão lá em cima, no canto" e o vídeo marca esse botão.
- As telas são de Android. No iPhone o caminho é o mesmo, mas a aparência pode mudar um pouco.
