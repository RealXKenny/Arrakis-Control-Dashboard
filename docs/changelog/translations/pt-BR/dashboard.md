# Arrakis Control Dashboard – Notas de versão (português do Brasil)

<!-- Tradução de docs/changelog/dashboard.md. Mesmas seções e mesmo número de itens do original; caso contrário, a tradução não é usada. -->

## [2.0.15] - 2026-12-04

### Novos recursos

- **Chat da guilda no chat ao vivo**: membros com um personagem vinculado agora veem o chat da sua guilda no seletor do chat ao vivo, chamado **Chat da guilda · <nome da guilda>**. Você vê o que sua guilda diz no jogo, com histórico, busca e silenciar como no chat do mapa, e pode responder: sua mensagem chega a todos da guilda no jogo. Chat de guilda e de grupo são o mesmo canal no jogo, então isso cobre os dois. Só membros de uma guilda veem o chat dela: o painel confere seu personagem na lista da guilda na Console, confere de novo a cada minuto enquanto o chat estiver aberto e não mostra nada se não conseguir conferir. Desligado por padrão: defina `CHAT_GUILD_ENABLED=true`. O usuário do broker precisa de leitura em `chat.intercept` e escrita em `chat.guild.*` (veja o guia do chat ao vivo). Isso conclui o item #27 do roadmap.
- **Versão no cabeçalho**: o pequeno selo ao lado do logo do Arrakis Control agora mostra a versão do painel em uso, como **v2.0.15**, em vez de só "V2", para você ver de relance se uma atualização chegou. Passe o mouse por cima para ler "Versão do painel" e o número.
- **Notas de versão traduzidas para o Discord**: a API do changelog aceita `?lang=` (qualquer idioma do painel) e devolve as notas traduzidas de cada versão ao lado das em inglês, para que o botão **Traduzir** do bot nas publicações do changelog mostre aos membros as notas no idioma deles. As traduções ficam em `docs/changelog/translations/<language>/bot.md` e `dashboard.md`, no mesmo formato das notas em inglês. Uma tradução que não corresponde mais item por item às notas em inglês fica de fora até ser atualizada, e sem `?lang=` a API responde exatamente como antes.
- **Entre no nosso Discord**: a página inicial e a página de login agora têm o link do Discord da comunidade, [discord.gg/UaFvK5ebGU](https://discord.gg/UaFvK5ebGU), e quando o login recusa você por ainda não estar no servidor, a mensagem leva direto ao convite. `DISCORD_INVITE_URL` muda o link (um endereço `discord.gg` ou `discord.com/invite`) e `off` o esconde.

## [2.0.14] - 2026-12-03

### Novos recursos

- **Calendário do Advento**: uma nova página **Calendário do Advento** em Comunidade tem 25 portas, uma para cada dia de 1º de dezembro até o Natal, e um item grátis no jogo atrás de cada uma, de copos de água e kits de cura no começo até lingotes de plastânio, licor de especiaria na véspera de Natal e **The Emperor's Wings Mk6** no dia de Natal. Uma nova porta abre todo dia à meia-noite, horário do Leste dos EUA, com contagem regressiva para a próxima, e portas perdidas ficam abertas até o fim de dezembro. Aperte **Resgatar presente** quando quiser, mesmo jogando: o item é adicionado ao seu personagem vinculado um ou dois minutos depois de sair. Um presente por porta para cada jogador.
- **Visual de Natal**: de 1º de dezembro até o Ano-Novo, um cordão de luzes piscantes fica pendurado na barra superior, que ganha um pouco de vermelho e verde. As luzes ficam paradas quando o dispositivo pede menos movimento.
- **Mais 10 idiomas**: além de inglês, alemão e francês, agora você pode escolher chinês (simplificado ou tradicional), italiano, japonês, coreano, polonês, português (Brasil), russo, espanhol ou turco no menu de idiomas do rodapé. Todas as páginas, os menus e a página de login estão traduzidos, e datas e números seguem o seu idioma. Na primeira visita, o painel escolhe o idioma do navegador se for um destes. Mais idiomas do Discord virão em próximas versões.
- **Mapa de Polar Sink**: o sul congelado da atualização 1.6.0 tem seu próprio mapa ao vivo em Mapas, com a imagem do mapa do nível, a camada **Plataforma de gelo** (desligue para ver o que há sob o gelo) e as **Regiões** Calota polar, Tundra polar e Concessão de Shakkad. Cavernas polares, a masmorra Facility, fontes de calor e os novos recursos Gelo glacial, Plástico recuperado e Peças irradiadas aparecem com os ícones do jogo. É um mapa plano; a visão 3D continua em Hagga Basin e no Deserto Profundo.
- **Imagens de itens da 1.6.0**: 408 novas imagens de itens da atualização 1.6.0 e 49 existentes cuja arte mudou nela, para que armazenamento, veículos e mercado mostrem o equipamento novo.
- **Terreno do Deserto Profundo mais nítido**: o mapa plano do Deserto Profundo é desenhado com um renderizador mais novo. A rocha é pintada com as texturas do próprio jogo e iluminada com as normais dele, as fendas dos penhascos foram fechadas, as muralhas de escudo e a areia além da borda do mapa são desenhadas, e partes pequenas carregam mais rápido. Uma nova camada **Curvas de nível** marca mudanças de altura, que o sombreamento sozinho não mostra visto de cima.
- **Atualizações automáticas mais rápidas**: o supervisor de atualizações agora verifica o GitHub a cada 2 minutos (`AUTO_UPDATE_INTERVAL_MINUTES`, que substitui `AUTO_UPDATE_INTERVAL_HOURS`; a configuração antiga continua valendo enquanto a nova não estiver definida). Sem `AUTO_UPDATE_GITHUB_TOKEN`, ele verifica no máximo a cada 5 minutos, porque o GitHub permite só 60 requisições anônimas por hora por servidor; com um token, uma resposta sem mudanças não custa nada. Quando o limite do GitHub é atingido, ele espera o horário de reinício do GitHub em vez de perguntar de novo. Com o webhook de versões em `/api/v2/updates/github`, uma versão nova agora é instalada em cerca de 10 segundos em vez de 30.
- **Suporte ao painel Pterodactyl nas atualizações**: com `PTERODACTYL_URL` e uma chave de API de aplicação (`PTERODACTYL_APPLICATION_KEY`, Servers com leitura e escrita), o supervisor mantém o comando de inicialização e a imagem Docker do servidor de acordo com o egg de cada versão que instala, sem mexer em nenhuma configuração. Com uma chave de API de cliente (`PTERODACTYL_CLIENT_KEY`), ele também reinicia o servidor uma vez para a mudança valer. Variáveis que um egg mais novo adiciona são citadas no console, porque o Pterodactyl não consegue editar eggs pela API. O painel nunca vê essas chaves.

### Correções

- **Setores corretos no Deserto Profundo**: a grade de setores e cada rótulo de setor agora usam as células que o próprio jogo desenha (cerca de 269.650 por 269.217 unidades). Os antigos quadrados de 250.000 unidades colocavam no setor errado tudo que estivesse um pouco longe do centro, no mapa, nas expedições e nos links de waypoints.
- **Veículos ficam no próprio mapa**: cada mapa agora mostra só os veículos cuja linha cita aquele mapa, então um veículo no Deserto Profundo não aparece mais em Hagga Basin.
- **Novos tipos de marcador ganham linha própria na legenda**: a legenda do mapa lista cada tipo de marcador da leitura atual, incluindo os que o jogo adicionar depois, em vez de só os tipos que já conhecia.

### Notas de atualização

- O calendário do Advento entrega os itens pela Console, como as recompensas de temporada, então precisa de `DUNE_API_KEY` com acesso de escrita a jogadores. Sem ela, os resgates ficam guardados e os itens chegam quando a entrega estiver configurada. `ADVENT_CALENDAR=false` desliga o calendário, e `HOLIDAY_THEME` (`auto`, `on` ou `off`) controla o visual de Natal.
- Polar Sink precisa de uma Console que conheça a atualização 1.6.0. Uma Console mais antiga mostra "Polar Sink needs a Console updated for game update 1.6.0" nessa página e nada mais muda. As posições vêm do cliente de teste da 1.6.0 e ainda precisam ser confirmadas em um servidor 1.6.0 real.
- O novo terreno precisa, como antes, de um navegador com WebGL2 e suporte a texturas BC7; caso contrário, a imagem plana do mapa é exibida. Ele baixa cerca de 12 MB uma vez e mantém em cache, e um reset de Coriolis baixa de novo só cerca de 0,25 MB.
- O egg do painel agora usa a imagem `ghcr.io/ptero-eggs/yolks:nodejs_22` (Node.js 22, do projeto mantido de eggs do Pterodactyl) em vez de `ghcr.io/pterodactyl/yolks:nodejs_22`. Importe o novo egg; servidores com a imagem antiga continuam funcionando e, com a integração do painel configurada, o supervisor os troca e reinicia uma vez. Caso contrário, mude a imagem na aba Startup do servidor.
- Para verificações a cada 2 minutos, importe o novo egg dos dois apps (ele substitui `AUTO_UPDATE_INTERVAL_HOURS` por `AUTO_UPDATE_INTERVAL_MINUTES`) e defina `AUTO_UPDATE_GITHUB_TOKEN` (um token fine-grained sem permissões basta). O novo supervisor começa após o próximo reinício depois desta atualização.

## [2.0.13] - 2026-12-02

### Novos recursos

- **Disputa semanal de masmorras com prêmios**: o ranking de masmorras tem uma nova aba **Esta semana**. Cada masmorra que você conclui na semana (de segunda a segunda, UTC) conta como uma run para cada personagem do grupo, em qualquer dificuldade. Vence quem tiver mais runs e, em caso de empate, fica na frente quem chegou primeiro. Os vencedores da semana passada aparecem com o prêmio, e os prêmios são pagos em Solaris. Defina os valores com `DUNGEON_WEEKLY_PRIZES`, por exemplo `500000,250000,100000`.
- **Moedas na sua base contam**: o ranking de Solaris agora soma ao seu total as moedas Solaris guardadas nas bases que você possui, em uma nova coluna **Nas bases**. Mover moedas entre seus bolsos e sua base não conta mais como ganho ou perda semanal. Bases compartilhadas contam só para o dono, então nada é contado duas vezes.

### Correções

- **Prêmios semanais são pagos automaticamente**: os vencedores não precisam mais procurar um botão **Receber prêmio**. Quando a semana fecha, o prêmio completo de cada vencedor é depositado no banco na próxima vez que ele estiver fora do jogo, normalmente em um ou dois minutos. Os vencedores da semana passada agora mostram se cada prêmio está **Pago**, **Paga quando offline** ou **Em verificação**. O número ao lado de um vencedor, como +1.624, é o que ele ganhou naquela semana, não o que foi pago.

### Notas de atualização

- Prêmios de semanas anteriores que nunca foram recebidos (até oito semanas atrás) são pagos automaticamente após a atualização, assim que cada vencedor estiver offline. Os pagamentos precisam de `DUNE_API_KEY` com acesso de escrita a jogadores, como antes.
- `DUNGEON_WEEKLY_PRIZES` é novo e vazio por padrão (só ranking). A primeira leitura de masmorras após a atualização só marca onde a contagem começa, então runs de antes da atualização não contam.
- O ranking de Solaris agora lê as bases de cada personagem, então a primeira atualização dele depois do update demora um pouco mais. O armazenamento das bases passar a contar não muda o ganho semanal de ninguém.
