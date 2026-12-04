# Arrakis Control Bot – Notas de versão (português do Brasil)

<!-- Tradução de docs/changelog/bot.md. Mesmas seções e mesmo número de itens do original; caso contrário, a tradução não é usada. -->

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
