# Arrakis Control Bot – Notas de versão (português do Brasil)

<!-- Tradução de docs/changelog/bot.md. Mesmas seções e mesmo número de itens do original; caso contrário, a tradução não é usada. -->

## [2.0.18] - 2026-12-05

### Novidades

- Um ranking de PvP. `/leaderboard pvp` classifica os jogadores por abates PvP, com suas mortes e razão K/D, a partir do histórico de combate registrado pelo console do jogo (os mesmos números que o `/profile` mostra). Só contam lutas entre jogadores: mortes por tempestades, vermes de areia ou erros próprios não contam, e jogadores que nunca estiveram em uma luta PvP não aparecem. Defina `LEADERBOARD_PVP_CHANNEL_ID` e o bot também mantém uma publicação de PvP ao vivo nesse canal, editada no lugar sempre que a classificação muda, como os outros rankings ao vivo. Traduzido como o resto do bot.
- O bot já conhece Dune: Awakening de fábrica. Respostas embutidas cobrem os veículos (Sandbike, Treadwheel, Buggy, Sandcrawler e os ornitópteros Scout, Assault e Carrier), as regiões (Hagga Basin, Deserto Profundo, Polar Sink, Arrakeen, Harko Village), a tempestade Coriolis, os vermes de areia, a especiaria, a água e os trajestiladores, o calor, os escudos, os Solari, as facções, o Landsraad e as cinco disciplinas, no Discord e no chat do jogo.
- As buscas na web consultam primeiro a wiki de Dune: Awakening (awakening.wiki), antes da wiki do universo de Dune e da Wikipédia, para que perguntas sobre o jogo recebam a resposta do jogo. `CHATBOT_GAME_WIKI_URL` muda isso, ou `none` desliga.
- `/dune` é uma referência rápida de Dune: Awakening. Comece a digitar um tema (veículos, regiões, a tempestade de Coriolis, vermes da areia, especiaria, água, escudos, facções, classes e mais) e o bot responde com as mesmas informações embutidas que a IA dele usa. Adicione `private` para ver a resposta só para você.
- Sorteios. A equipe inicia um com `/giveaway start`, informando o prêmio, a duração (até 60 dias) e quantos vencedores. Os membros clicam em **Participar** para entrar, ou de novo para sair. No fim, o bot sorteia os vencedores, marca a publicação como encerrada e os menciona. `/giveaway end` encerra um antes, `/giveaway reroll` sorteia mais um vencedor e `/giveaway list` mostra os que estão em andamento.
- Uma contagem regressiva da tempestade na sua lista de canais. Defina `STORM_COUNTDOWN_CHANNEL_ID` e o bot renomeia esse canal a cada 10 minutos com o tempo até a próxima tempestade de Coriolis, como "🌪️ Tempestade em 2d 4h", no idioma do servidor. O bot precisa de Gerenciar canais nele.
- Resultados das corridas semanais. Defina `WEEKLY_RECAP_CHANNEL_ID` e, quando uma semana da corrida de Solaris ou da corrida de masmorras terminar, o bot publica ali uma vez os vencedores e prêmios da semana. `WEEKLY_RECAP_ROLE_ID` pode mencionar um cargo em cada publicação.
- Encontre-se no ranking. `/leaderboard solaris`, `playtime` e `pvp` aceitam um nome em `player` e abrem na página desse personagem, com uma linha dizendo a posição dele. Parte do nome basta.
- `/leaderboard halloffame` mostra os personagens com mais vitórias semanais e os vencedores das últimas quatro semanas, a partir do novo Hall da fama do painel.

### Correções

- A IA não inventa mais respostas de outros jogos e filmes. Perguntada "o que é um ornitóptero Scout?" no chat do jogo, ela tinha chamado de speeder bike de Star Wars. O chatbot, a IA **Arrakis** no jogo e o assistente de tickets agora tratam toda pergunta como sendo sobre Dune: Awakening, a não ser que seja claramente sobre outra coisa, e quando não têm em que se basear dizem que não sabem em vez de chutar.
- Os comandos de barra pararam de atualizar na 2.0.17: o Discord recusava a lista inteira de comandos com "Command exceeds maximum size (8000)" porque o `/player`, com suas descrições traduzidas, tinha passado do limite de 8.000 caracteres por comando do Discord. Algumas de suas descrições de opções repetidas agora são mais curtas ("Dune player ID.", "Confirm this action.", "Console confirmation phrase."), o que o traz de volta para baixo do limite, e um teste agora verifica o tamanho de cada comando em cada idioma para que isso não seja publicado de novo.

## [2.0.17] - 2026-12-04

### Novidades

- Rankings ao vivo no Discord, cada um no seu próprio canal. Defina `LEADERBOARD_SOLARIS_CHANNEL_ID`, `LEADERBOARD_DUNGEONS_CHANNEL_ID` e `LEADERBOARD_PLAYTIME_CHANNEL_ID` e o bot publica cada ranking no seu canal e o mantém atualizado editando a mesma publicação, para que os membros vejam quem está na frente sem usar um comando. A publicação de Solari mostra a corrida desta semana (prêmios e vencedores da semana passada) e o top 10 de todos os tempos com a divisão entre banco, consigo e armazenamento das bases; a de masmorras mostra a corrida semanal de incursões e as incursões mais rápidas; a de tempo de jogo mostra os dez personagens que mais jogaram. O bot verifica a cada 2 minutos (`LEADERBOARD_REFRESH_MINUTES`, de 1 a 60) e só edita uma publicação quando a classificação mudou. Um ranking sem canal definido fica desligado. As publicações têm o botão Translate, e uma publicação apagada volta na próxima verificação.
- `/leaderboard playtime` classifica todos os personagens pelo tempo total de jogo, dez por página, traduzido como o resto do bot.

### Mudanças

- As respostas da IA não mostram mais as fontes. O chatbot, a IA **Arrakis** no jogo e o assistente de tickets continuam pesquisando na internet para dar respostas atuais, mas as respostas não terminam mais com uma linha "Fontes" ou "Fonte" nem com links para os sites de origem. Respostas de clima, dicionário, Steam e câmbio também deixam de lado a linha de fonte, e respostas que o bot aprendeu no chat não linkam mais a mensagem original. Manchetes de notícias continuam linkando seus artigos.
- As respostas da IA no jogo não colocam mais um **@** antes do nome do jogador, já que o chat do jogo não consegue mencionar ninguém. Uma resposta agora fica "[Arrakis AI] NomeDoJogador …", no jogo e no canal ponte do Discord do mapa.

### Correções

- Vincular seu personagem não trava mais quando o bot não consegue alcançar o jogo. **Vincular**, **Verificar** e **Desvincular** agora respondem com uma mensagem curta dizendo que o serviço de vínculo do servidor do jogo não está disponível no momento, em vez do erro genérico "Esta interação falhou", seja porque o token do adaptador está errado, o adaptador está desligado ou o servidor está fora do ar. `ADAPTER_TOKEN` também é limpo antes do envio (espaços, aspas soltas e um prefixo `Bearer ` colado são removidos), e na inicialização o bot verifica o token uma vez e registra um aviso claro citando `DUNE_DISCORD_ADAPTER_TOKEN` se o Console o recusar. As novas mensagens são traduzidas como o resto do bot.

## [2.0.16] - 2026-12-04

### Novidades

- `/profile` mostra mais do seu personagem. Uma nova seção **Combate e atividade** lista seus abates PvP, suas mortes PvP e sua razão K/D a partir do histórico de combate registrado pelo Console, suas incursões em masmorras e seu tempo total de jogo. **Moeda** passa a mostrar o Gelo processado que você carrega (atualização 1.6.0 do jogo), e **Sinais vitais** passa a mostrar a exaustão por calor com uma etiqueta de **Insolação** e, assim que o jogo salvar, a barra de frio e o estágio de congelamento. As novas linhas são traduzidas como o resto do bot.
- A corrida semanal de Solaris em `/leaderboard solaris` agora diz que Solaris no banco, carregados e guardados em bases contam todos, e que os jogadores no jogo são verificados a cada 30 segundos. O painel agora relê a cada 30 segundos todos que estão online, para que a classificação semanal acompanhe o que os jogadores ganham entre as atualizações completas.

### Correções

- O supervisor de atualizações não enche mais o console de "Up to date" a cada poucos minutos. Ele diz "Up to date" uma vez quando o bot inicia e de novo só quando a versão muda; verificações que não encontram nada novo ficam em silêncio. Atualizações encontradas, instalações e verificações com falha continuam sendo registradas como antes.

## [2.0.15] - 2026-12-04

### Novidades

- Pergunte à IA de dentro do jogo. Comece uma mensagem no chat do mapa com **Arrakis** e uma pergunta, como "Arrakis quando é a próxima tempestade?", e o chatbot do bot responde logo depois no mesmo chat do mapa, marcado como **[Arrakis AI]** e direcionado a você. Ele sabe tudo o que o chatbot do Discord sabe: o FAQ, respostas ensinadas pela equipe e aprendidas, a lista de comandos, tempestades, status do servidor, o ranking de Solari, buscas na web e, quando `CHATBOT_AI` está ligado, o modelo de IA do bot. A pergunta e a resposta também aparecem no canal ponte do Discord daquele mapa. Funciona nos mapas de `CHAT_BRIDGE_ROUTES` e fica ligado sempre que a ponte de chat e o chatbot estão ligados; defina `GAME_CHAT_AI=off` para desligar. Cada jogador pode perguntar uma vez a cada 15 segundos (`GAME_CHAT_AI_COOLDOWN_SECONDS`) e cada mapa recebe no máximo 6 respostas por minuto (`GAME_CHAT_AI_PER_MAP_PER_MINUTE`). `GAME_CHAT_AI_TRIGGER`, `GAME_CHAT_AI_TAG` e `GAME_CHAT_AI_MAX_LENGTH` (400 caracteres) mudam a palavra, a marcação e o tamanho da resposta. Com `GAME_CHAT_AI_GUILD_CHAT=on` ele também responde no chat da guilda (chat de guilda e de grupo são o mesmo no jogo), só no chat daquela guilda, e nunca publica o chat da guilda no Discord; precisa de escrita em `chat.guild.*` e leitura em `chat.intercept`. Chat de proximidade e sussurros nunca são respondidos.
- Um botão **Translate · Übersetzen · Traduire** em toda publicação do changelog. As publicações de versão no fórum do changelog, cada parte das notas e o `/changelog` agora têm o botão, que mostra a você uma cópia privada da versão inteira no seu idioma do Discord. As notas vêm das notas de versão traduzidas do painel; uma versão que o painel ainda não traduziu é traduzida pelo modelo de IA do bot quando `CHATBOT_AI` está ligado (o primeiro clique em uma versão pode levar alguns minutos na CPU, os seguintes são instantâneos) e, caso contrário, aparece em inglês com uma linha avisando. As publicações de versão existentes recebem o botão na próxima vez que o bot iniciar, sendo editadas no lugar, então nada é publicado de novo.
- O README do bot agora tem o link do nosso Discord da comunidade, [discord.gg/UaFvK5ebGU](https://discord.gg/UaFvK5ebGU).

### Correções

- O botão **Traduzir** das publicações automáticas agora termina a cópia privada com um aviso no seu próprio idioma. Antes, membros em espanhol, japonês e nos outros idiomas novos viam esse aviso em francês.

## [2.0.14] - 2026-12-03

### Novidades

- `/advent` mostra no Discord o calendário do Advento do painel: a porta de hoje e seu presente grátis no jogo, quando a próxima porta abre (todos os dias à meia-noite, horário do Leste dos EUA, de 1 a 25 de dezembro), os presentes de portas anteriores que ainda estão abertas e um botão para resgatá-los no painel. Os presentes chegam ao jogo um ou dois minutos depois de sair. Precisa de `DASHBOARD_URL`, como `/roadmap`.
- O bot fala mais 10 idiomas. Além de inglês, alemão e francês, agora ele responde em chinês (simplificado e tradicional), italiano, japonês, coreano, polonês, português (Brasil), russo, espanhol (Espanha e América Latina) e turco. Mais idiomas do Discord virão em próximas versões. Cada membro recebe respostas de comandos, botões, menus, formulários e sugestões de preenchimento no idioma definido nas configurações do Discord, e as descrições dos comandos de barra aparecem nesse idioma no seletor de comandos do Discord. O botão **Traduzir** das publicações automáticas também funciona em todos eles. Membros cujo idioma do Discord não está na lista recebem o idioma do servidor e, depois, inglês. `BOT_TRANSLATIONS=false` continua deixando todas as respostas em inglês.
- Atualizações automáticas mais rápidas. O supervisor de atualizações agora verifica o GitHub a cada 2 minutos (`AUTO_UPDATE_INTERVAL_MINUTES`, que substitui `AUTO_UPDATE_INTERVAL_HOURS`; a configuração antiga continua valendo enquanto a nova não estiver definida). Sem `AUTO_UPDATE_GITHUB_TOKEN`, ele verifica no máximo a cada 5 minutos, porque o GitHub permite só 60 requisições anônimas por hora por servidor; com um token, uma resposta sem mudanças não custa nada. Quando o limite do GitHub é atingido, ele espera o horário de reinício do GitHub em vez de perguntar de novo. O sinal de versão do painel é lido a cada 10 segundos em vez de 30.
- O bot pode receber ele mesmo o webhook de versões do GitHub. Dê ao servidor do bot uma segunda porta no painel, defina `AUTO_UPDATE_WEBHOOK_PORT` e `UPDATE_WEBHOOK_SECRET` e aponte o webhook de versões do repositório do bot para ela: o bot se atualiza segundos depois de uma versão, sem passar pelo painel. Só entregas assinadas de versões do próprio repositório do bot iniciam uma verificação, e a versão continua sendo verificada como sempre.
- Suporte ao painel Pterodactyl nas atualizações. Com `PTERODACTYL_URL` e uma chave de API de aplicação (`PTERODACTYL_APPLICATION_KEY`, Servers com leitura e escrita), o supervisor mantém o comando de inicialização e a imagem Docker do servidor de acordo com o egg de cada versão que instala, sem mexer em nenhuma configuração. Com uma chave de API de cliente (`PTERODACTYL_CLIENT_KEY`), ele também reinicia o servidor uma vez para a mudança valer. Variáveis que um egg mais novo adiciona são citadas no console, porque o Pterodactyl não consegue editar eggs pela API. O bot nunca vê essas chaves.

### Correções

- O formulário de avaliação de tickets aceita "sim" e "não" no idioma do membro ("Ja", "Nein", "Oui", "Sí", "はい" e assim por diante). Antes ele só aceitava as palavras em inglês, e um "Nein" alemão não cabia no campo.

### Atualização

- Importe o novo egg do bot para verificações a cada 2 minutos (ele substitui `AUTO_UPDATE_INTERVAL_HOURS` por `AUTO_UPDATE_INTERVAL_MINUTES`) e defina `AUTO_UPDATE_GITHUB_TOKEN`. O novo supervisor começa após o próximo reinício depois desta atualização.

## [2.0.13] - 2026-12-02

### Novidades

- O bot fala alemão e francês. Ele responde a cada membro no idioma definido nas configurações do Discord: respostas de comandos, botões, menus, formulários e sugestões de preenchimento chegam em inglês, alemão ou francês. Membros com outro idioma do Discord recebem o idioma do servidor quando ele é alemão ou francês e, se não, inglês. As descrições dos comandos de barra também aparecem em alemão e francês no seletor de comandos do Discord, enquanto os nomes dos comandos continuam iguais para todos. Publicações que o bot faz sozinho continuam em inglês (veja o botão Traduzir abaixo), assim como as publicações de versão e os cartões com imagem. Defina `BOT_TRANSLATIONS=false` para deixar todas as respostas em inglês.
- Um botão **Traduzir** nas publicações automáticas do bot. Painéis (regras, FAQ, cargos, tickets, música, voz e mais), alertas de tempestade e mensagens de boas-vindas agora têm um botão **Translate · Übersetzen · Traduire** que mostra a você uma cópia privada da publicação no seu idioma do Discord. Os painéis existentes recebem o botão na próxima vez que o bot iniciar.
- `/leaderboard dungeons` e `/leaderboard solaris` mostram no topo a disputa desta semana: os três personagens com mais runs de masmorra (ou mais Solaris ganhos) na semana, o prêmio de cada posição e os vencedores da semana passada com os Solaris que ganharam e se já foram pagos. Precisa de `DASHBOARD_URL` e `DASHBOARD_API_TOKEN`, como os lembretes do Discord.
- Um **ajudante de tickets** com IA responde primeiro aos membros nos tickets de suporte. Ele lê o formulário do ticket e responde na hora com o FAQ, respostas ensinadas pela equipe, a lista de comandos e buscas na web, usando o modelo de IA do chatbot quando `CHATBOT_AI` está ligado. Cada resposta tem um botão **Falar com a equipe** e um botão **Resolvido, fechar ticket**. Quando não consegue ajudar, quando o membro pede uma pessoa (em inglês, alemão ou francês), depois da última resposta (`TICKET_ASSISTANT_MAX_REPLIES`, padrão 4) ou assim que a equipe responde ou assume o ticket, ele passa o ticket para a equipe: menciona os cargos da equipe uma vez, marca o cartão do ticket como **Aguardando a equipe** e nunca mais responde naquele ticket, nem depois de reiniciar. Denúncias de jogadores vão direto para a equipe (`TICKET_ASSISTANT_SKIP_CATEGORIES`). Desligado por padrão: defina `TICKET_ASSISTANT=true`. Enquanto o ajudante está ligado, o chatbot não responde mais a menções nos canais de tickets.

### Mudanças

- `/leaderboard solaris` conta as moedas Solaris guardadas nas bases de um jogador, mostradas como "nas bases" ao lado dos Solaris no banco e carregados. Bases compartilhadas contam só para o dono, então nada é contado duas vezes.
