# Arrakis Control Dashboard – Notas de versão (português do Brasil)

<!-- Tradução de docs/changelog/dashboard.md. Mesmas seções e mesmo número de itens do original; caso contrário, a tradução não é usada. -->

## [3.0.4] - 2026-12-23

### Fixes

- **German release notes**: the 3.0.3 notes are now written in German. They showed the English text.
- **Economy overview**: space between the figures and the two tables below them.
- **Santa's sleigh**: redrawn with Santa, a sack of presents and three galloping reindeer.
- **Graphs**: hover, tap or use the arrow keys to pick a point and read its value.
- **Neve**: os flocos agora parecem flocos de verdade, com seis braços.

## [3.0.3] - 2026-12-23

### New Features

- **Bounties on Discord**: the bot can keep a live board of active bounties, naming the target, the reward and who posted each one. The website still names posters only to themselves and staff.

### Improvements

- **Quieter logs**: successful calls from the Discord bot and routine chat message counts are no longer printed at the default log level. Warnings, errors and chat outages still are.
- **Live map sidebar**: it scrolls now, so the layer toggles stay reachable.
- **Status history**: the daily server restart no longer colours a day as degraded or down, including days already recorded.
- **Graphs**: the staff dashboards and the bot's last 24 hours use the same smooth chart as the portal.
- **Casino**: the tables use the same cards and rounded corners as the rest of the site.
- **Spacing and figures**: the season showcase no longer touches the cards below it, and service uptime on the admin dashboard reads 100% instead of 1.00%.

### Fixes

- **Status page**: outages of five minutes or less are no longer counted against uptime or listed, since they are often one slow check. This covers days already recorded too.
- **Layout**: space between the Plan and Compare buttons on the market, a footer that no longer presses against its edge on desktop, and an audit log that no longer scrolls sideways on phones.
- **Pterodactyl egg**: updates now refresh the panel's egg when its description has no release number or an older one.
- **Streaming now**: stream cards with a preview picture, title, channel description, viewers and time live, plus other Dune: Awakening streamers.
- **Countdown**: the Christmas countdown is now a flip clock.
- **Announcements**: attach up to 4 pictures, GIFs or videos (50 MB each), posted with the announcement. Needs bot 3.0.3.
- **Announcements form**: the Channel and Ping a role boxes no longer overlap.
- **Base backup converter**: what it learns from your bases is now kept. It was reading its saved library wrongly, so it stayed at the 61 placeables and 57 building pieces it shipped with. It relearns every base after the update.
- The Discord invite link was replaced with the current one.
- The translated release notes now include bot 3.0.2.

## [3.0.2] - 2026-12-22

### New Features

- **A clearer roadmap**: progress by status at a glance, grouping by quarter, status or app, simpler filters and a detail panel for every item with its description and linked items.
- **Every roadmap item explained**: all items now have a description and a stable eight-character ID. Votes and follows carry over, and work shipped in 3.0.1 shows as Released.
- **Christmas countdown**: from December 1 a banner counts down to midnight Eastern Time on December 25. It can be made smaller and links to the advent calendar.
- **A Christmas Day surprise**: on December 25 the banner offers a gift to unwrap, with a thank-you message and a keepsake card. It gives no in-game reward.
- **Santa takes new routes**: the sleigh now appears on phones too, comes in from different places on different paths, flies above everything without blocking clicks, and sometimes has an elf peeking out.
- **Lights that flicker one by one**: every light on the corner pines now flickers on its own.
- **Guild checklists**: the guild leader makes shared lists, and any member can tick items off.
- **Tickets on the dashboard**: staff read and answer support tickets under Moderation → Tickets, claim, release, close and reopen them, and see new messages without refreshing. Closed transcripts now look like a Discord conversation.
- **Failing-request alerts**: the owner gets a direct message and the status board shows a warning when the share of failing requests rises.
- **Snooze a kind of DM**: hold one kind of bot DM back for a week from `/notify`.
- **Group alerts**: the inbox can group related alerts by category.
- **Guild export**: download your guild's roster and records as a JSON file from My Guild.
- **Jobs board**: post contracts and crafting orders, or take one on, from the new Jobs page or `/job` in Discord.
- **Weekly owner report**: owners get a Monday message about the dashboard's health and resource use.
- **Records and anniversaries**: the hall of fame shows weekly records, and each anniversary is marked.
- **Announcements and community awards**: a news board, and member voting for end-of-year awards.
- **Spotlight, rivalries and practice cases**: highlight members, score friendly rivalries, and train new moderators on made-up reports.
- **Case evidence**: moderators can add evidence to an open case.
- **Guild dues and activity**: record who paid this month, and see operation sign-ups per member.
- **Builds, loans, tournaments and clips**: four new community pages, shared with Discord.
- **Game achievements**: the bot can show a member their dungeon runs and specialization levels.
- **Your week**: one page with what you finished and what is coming up.
- **Guild roster posts**: the bot can keep each guild’s member list posted in a Discord channel.
- **Resource report**: the bot can record its memory, processor and disk use to plan hosting.
- **Season recap**: your level, points and rewards once a season ends.
- **`/unwrapped`**: the bot can show a member their own year.
- **Streaming now**: see which community members are live on Twitch.
- **Base ratings**: members rate shared bases from one to five stars.
- **Event gallery**: approved event pictures in one place.
- **Base upkeep**: guild officers see which member bases are running low on power.
- **Task reminders**: opt in on the Tasks page to get due tasks and your goal progress as Discord messages.
- **Season ranking on the races**: each month's weekly top tens add up to a season table.
- **Your money records**: Personal data can now download your bank and casino records.
- **Translation coverage**: `npm run translations:coverage` lists page text that no language can translate yet.
- **Unread badge**: the installed app's icon shows that you have unread notifications.
- **New Year countdown**: from December 26 a countdown to midnight New York time sits under the top bar.
- **Savings goal**: set your own Solari goal on the Bank page and follow the progress.
- **What changed**: the Changelog page names the releases that came out since your last visit.
- **Players in town**: the Service status page shows how many players are in Arrakeen and Harko Village.
- **Journey progress**: the Journey tab shows how much of the story, contracts, codex and tutorials you have done.
- **PvP hot spots and explorers**: see where players fight most and who has discovered the most, when a read-only game database login is set.
- **Spice spawn estimate**: the spice panel shows about how often new Deep Desert fields have appeared, marked as an estimate.
- **Demo Mode**: `npm run demo` opens the dashboard with sample data, cut off from every real service.
- **Suggested goals**: the Achievements page shows the milestones you are closest to.
- **Your race records**: the Achievements page shows your best score, best place and weeks placed.
- **Casino statistics**: rounds, wins, amount staked and biggest win, per game, on the casino history page.
- **Solari price index**: the Market page charts how prices move as a whole.
- **Most wanted items**: the Market page shows which items the most members are watching.
- **Achievement badges** can be added to your player card.
- **Weekly guild wars report** in Discord on Mondays. Needs bot 3.0.2.
- **Export and import the bot's settings** on the Bot page.
- **Quicker on phones**: Market and Bank shortcuts for the installed app and larger map controls on touch screens.
- **New guides**: setting up a new community, an owner guide and a generated list of API routes.

## [3.0.1] - 2026-12-21

### Novos recursos

- **Unwrapped as a video**: your year plays as a video in your own browser, with your time played, vehicles, bank months, records and player type.
- **Unwrapped sound and sharing**: a soundtrack you can switch off, and a share link you can stop at any time.
- **Christmas scenery**: the lit trees stand in front of the page with the snow in front of them, and the Santa hat sits on the logo.
- Easier to read cards: Portal and base cards no longer cut text off, the journey card shows progress bars and the season showcase is compact.
- Fixed season rewards failing with "Discord adapter request failed": the claim now sends your Discord roles to the game server.
- Unwrapped is a story now: unwrap a sealed card, then cards play on their own with a pause button and tap to move, with new playtime, standing and summary cards.
- Processed Ice, builder and playtime leaderboards show the top ten as bars, and the bank page charts Solaris moved in the last 14 days.
- The floating Ko-fi button is gone (the top bar button replaces it), Plan and Compare are no longer cut off on the phone market, and the calendar works in New York days.
- The roadmap is now kept in a data file in the dashboard instead of GitHub issues.
- The desktop top bar is now a solid bar across the page that stays at the top while you scroll.
- Christmas: the snow that builds up along the bottom of the screen now lies in front of the cards.
- All times on the site are now New York time (ET), including daily economy, price and uptime totals, audit date filters and repeating events.
- **Histórico do banco no Discord**: `/bank history` lista seus depósitos e retiradas anteriores, dez por página. Requer o bot 3.0.1.
- **Suas recompensas no Discord**: `/bounty mine` mostra as recompensas que você publicou e como cada uma terminou. Requer o bot 3.0.1.
- **Duelos no Discord**: `/duel` decide um cara ou coroa ou um lance de dados entre dois membros com apostas iguais do banco de jogador, sem taxa. Requer o bot 3.0.1, o banco e o jogo com Solaris.
- **Relatório diário do mercado**: o bot pode publicar uma vez por dia as maiores altas e quedas de preço. Requer o bot 3.0.1.
- **Mais Natal no site**: pinheiros iluminados no canto, o trenó do Papai Noel de vez em quando, um gorro no nome da barra lateral e uma contagem regressiva no Portal.

### Correções

- **Pterodactyl egg updates**: the panel egg now updates to the installed release after an automatic update, like the bot's. Restart the server once after updating to 3.0.1.
- **Notas traduzidas da 3.0.0 citam a versão certa do bot**: pediam uma versão nunca publicada; agora dizem bot 3.0.0.
- **Resgatar recompensa explica um servidor do jogo sem resposta**: em vez de "Internal server error", espera mais e diz que nada foi enviado.
- **Página da temporada precisa**: o contador bate com o que há para resgatar, o texto está certo, as datas são legíveis e o histórico omite temporadas não iniciadas.
- **Reinícios no horário de Nova York**: limites diários e semanais, corridas, sequências e prazos agora viram à meia-noite de Nova York em vez de 00:00 UTC.
- **Horários no seu fuso**: as páginas que mostravam UTC agora usam seu horário local, ou o de Nova York quando o servidor escreve.
- **Botão “Apoiar o projeto”**: um botão roxo na barra superior abre a página do Ko-fi.

## [3.0.0] - 2026-12-21

### Novos recursos

- **Pague membros pelo Discord**: `/bank pay` envia Solaris do seu banco para outro membro vinculado, com uma nota opcional; pagamentos grandes pedem confirmação. Requer o bot 3.0.0.
- **Tempestade de Coriolis no mapa**: enquanto a tempestade se forma ou está no auge, o mapa ao vivo do Deep Desert mostra a fase e uma contagem até o wipe.
- **Bônus de XP e cargos de nível**: administradores agendam XP em dobro e escolhem cargos por nível na página do bot do Discord. Requer o bot 3.0.0.

## [2.1.1] - 2026-12-16

### Novos recursos

- **Permissões de guilda e controles do banco**: líderes podem delegar banco, projetos, recrutamento e eventos a Oficiais ou Membros, definir limites diários de saque com aprovação de outro responsável para exceções e estabelecer uma meta compartilhada de economia em Solaris.
- **Ferramentas do mapa ao vivo**: encontre e siga jogadores online, compartilhe sua posição com a guilda se quiser, controle o mapa pelo teclado, meça rotas e distâncias e compartilhe links de rota.
- **Mais camadas no mapa ao vivo**: a equipe pode adicionar lugares nomeados; mapas de calor mostram onde recursos foram vistos, e **Spice by sector** exibe o ciclo de wipe atual e os oito anteriores.
- **Acessibilidade e navegação móvel**: tema de alto contraste, ordenação de placares anunciada por leitores de tela, barra de abas para celular e tour inicial traduzido de 15 etapas facilitam o uso.
- **Controles do cassino e jackpot comunitário**: limites diários, aumentos de limite com espera e pausas ajudam a controlar o jogo; um jackpot semanal opcional recebe uma parcela configurável das rodadas.
- **Eventos comunitários ampliados**: operações de guilda podem aparecer no calendário e membros podem fazer check-in pelo Discord. Também há enquetes, páginas de resultados, links de calendário e eventos recorrentes semanais ou mensais.
- **Mais histórico de banco, mercado e recompensas**: exporte em CSV a atividade dos bancos pessoal e da guilda, consulte 30 dias de preços e a média de sete dias, compare custos de fabricação e veja recompensas encerradas e reembolsos.
- **Mais proteção para a conta**: um acesso por um novo navegador gera um alerta na caixa de entrada. A equipe pode usar chaves de acesso para a verificação adicional quando a autenticação em duas etapas estiver ativada.
- **Controles de notificações**: durante o horário silencioso, notificações não urgentes do dispositivo e DMs opcionais do Discord ficam retidas até o fim do período local. Instruções e ícones ajudam a configurar notificações no iPhone.
- **Mais visibilidade da moderação**: o histórico do membro inclui avisos do Discord e remoções; moderadores podem acompanhar tendências de denúncias e administradores podem revisar grupos de relatórios CSP em Health.
- **Mais recursos do painel no Discord**: comandos do bot podem usar trocas do painel, pagamentos de recompensas, sequências diárias, resumos da guilda, alertas do mercado, posição própria, idioma da conta e progresso da temporada. Transcrições de tickets encerrados ficam disponíveis com segurança no painel.
- **Mais idiomas e participação**: páginas da equipe seguem o idioma escolhido e membros podem sugerir traduções para revisão dos administradores.
- **Leilões de itens do banco**: coloque um item do banco em leilão por tempo limitado, dê lances contra outros membros e deixe o lance mais alto ser liquidado automaticamente ao encerrar.
- **Rankings de guilda**: as guildas agora são classificadas pela soma de Solaris, tempo de jogo, abates PvP e masmorras dos seus membros, com quadros semanais e gerais em uma nova aba de ranking de guilda.
- **Feed de calendário pessoal**: assine um link privado apenas com seus próprios eventos confirmados e em espera, em qualquer aplicativo de calendário.
- **Incidentes do status do serviço**: a equipe pode publicar e atualizar incidentes ativos do serviço, exibidos acima dos cartões de status até serem resolvidos.
- **Conjuntos salvos de camadas do mapa**: salve uma combinação de camadas do mapa com um nome e restaure-a com um clique.
- **Filtros do registro de auditoria e exportação em CSV**: administradores podem filtrar o registro de auditoria por data, autor e resultado, e baixar os resultados filtrados como CSV.
- **Anúncios agendados do Discord**: a equipe pode agendar um anúncio do bot para ser publicado automaticamente em um horário futuro em vez de enviá-lo imediatamente.
- **Visão geral da economia**: administradores podem ver 30 dias de Solaris adicionados, removidos e em circulação líquida, detalhados por origem.
- **Histórico de configurações do bot com desfazer**: mudanças em pausas de módulos do bot e em configurações de canal/cargo agora são registradas com o valor anterior e podem ser desfeitas na aba Configurações.

### Melhorias

- **Carregamento inicial mais rápido**: o Portal adia o código que não é necessário imediatamente, reduzindo em cerca de 44% o JavaScript inicial.
- **Mapas mais leves e leituras distribuídas**: navegadores compatíveis recebem mapas AVIF/WebP menores, e as consultas dos placares distribuem as solicitações à Console ao longo do tempo.
- **Métricas do bot do Discord**: administradores podem ver o uso de comandos nos últimos 30 dias e os tempos de resposta da última hora.
- **Mais navegadores nos testes**: a suíte principal do Playwright roda em Chromium, Firefox e WebKit; um limite de instalação impede shards da CI de ficarem presos.
- **Testes mais confiáveis da Console e da API do bot**: cada rota da Console tem uma resposta de exemplo e verificação de cobertura; os testes de contrato da API do bot validam a pull request correspondente sem baixar seu código.
- **O chat ao vivo explica por que mensagens do Discord estão faltando**: quando o bot do Discord e o painel usam a mesma persona de chat e `CHAT_DISCORD_BOT_FUNCOM_ID` não está definido ou aponta para outro ID, as mensagens do Discord chegavam ao jogo, mas nunca apareciam no chat ao vivo. O Chat Bridge as contava como “ecos”, como as mensagens próprias do painel. Agora elas são contadas como **repasses do Discord não verificados** e o Chat Bridge avisa uma vez com a configuração necessária para exibi-las. Como antes, só aparecem os repasses da identidade configurada do bot.
- **Solução de problemas do chat ao vivo**: o guia do chat ao vivo agora explica que **Sent** significa que o RabbitMQ aceitou a mensagem, mesmo quando nenhum jogador a recebeu, e indica os passos do guia do bot para restaurar a persona de chat após uma limpeza do servidor de jogo.
- **Alertas de memória do Redis**: a página de status do serviço agora avisa quando qualquer nó Redis ultrapassa 80% do limite de memória, e o visualizador do banco de dados mostra quais grupos de chaves estão crescendo mais rápido.

### Correções

- **Exemplos de armazenamento da Console**: respostas gravadas da Console revelaram e ajudaram a corrigir um indicador de armazenamento que mostrava incorretamente 0 de 0.
- **Links de calendário do Discord dentro do limite**: descrições longas de eventos não fazem mais o link de calendário exceder o limite de 512 caracteres de URL de botão do Discord e impedir a publicação.

### Notas de atualização

- O painel agora declara Node.js 22 ou superior em `package.json`, em correspondência com o egg do Pterodactyl e a CI. O atualizador automático não instala uma versão em Node.js mais antigo; a imagem padrão Node.js 22 do egg não é afetada.
- Alguns recursos integrados ao Discord exigem Arrakis Control Bot 2.1.1 ou posterior. Bots antigos continuam funcionando, mas não oferecem esses comandos ou relatórios.
- O jackpot semanal do cassino vem desativado por padrão. Administradores controlam os recursos de cassino, banco, recompensas e pôquer; desativá-los não interrompe liquidações já em andamento.

## [2.1.0] - 2026-12-15

### Melhorias

- **O chat ao vivo explica por que faltam mensagens do Discord**: quando o bot do Discord e o painel compartilham uma persona de chat e `CHAT_DISCORD_BOT_FUNCOM_ID` não está definido (ou aponta outro ID), as mensagens do Discord chegavam ao jogo, mas nunca apareciam no chat ao vivo, e o log do Chat Bridge as contava como "ecos", igual às mensagens do próprio painel. Agora elas são contadas como **unverified Discord relays**, e o Chat Bridge avisa uma vez com a configuração que as exibe. Como antes, só aparecem os repasses da identidade de bot configurada.
- **Solução de problemas do chat ao vivo**: o guia do chat ao vivo agora explica que **Sent** significa que o RabbitMQ aceitou a mensagem, mesmo que nenhum jogador a tenha recebido, e indica as etapas do guia do bot para restaurar a persona de chat depois de um wipe do servidor do jogo.

### Notas de atualização

- O painel agora declara Node.js 22 ou mais recente no `package.json`, igual ao egg do Pterodactyl e à CI. O atualizador automático não instala uma versão em um Node.js mais antigo; a imagem padrão Node.js 22 do egg não é afetada.

## [2.0.40] - 2026-12-14

### Novos recursos

- **Comande o bot do Discord pelo portal**: os administradores ganham uma nova página **Discord bot** em Admin. Ela mostra se o bot está online, sua versão, a conexão com o Discord, o banco de dados, a ponte do chat do jogo, o player de música e a memória, e tem um interruptor para cada módulo (chatbot, assistente de tickets, XP da comunidade, assistente de sugestões, canal de pedidos de música e honeypot). Pausar um módulo o interrompe em 15 segundos sem reiniciar, mantém suas configurações e dados, e o bot guarda os interruptores mesmo se o painel cair. Cada mudança exige a confirmação de administrador e vai para o log de auditoria.
- **Painéis, anúncios e configurações de canais para o bot do Discord**: a página **Discord bot** agora tem as abas **Panels**, **Announcements** e **Settings**. Atualize qualquer painel do bot (ou todos) quando um estiver desatualizado ou tiver sido apagado, escreva um anúncio escolhendo o canal e, se quiser, um cargo para mencionar, e escolha onde o bot publica e quais cargos ele usa em listas dos canais e cargos do seu servidor em vez de copiar ids. O bot pega cada tarefa em até 15 segundos, executa uma vez, e a lista **Recent jobs** mostra como foi. As escolhas de canais e cargos valem na próxima vez que o bot iniciar; a página avisa quando é preciso reiniciar, e os donos ganham um botão **Restart the bot**. **Default** volta ao valor das configurações do próprio bot. Os cargos da equipe continuam só nas configurações do bot, e uma configuração de cargo nunca pode apontar para um cargo com permissões de moderação ou administração. Requer o bot do Discord 2.0.31.
- **Agradeça apoiadores do Ko-fi no Discord**: o painel agora recebe o webhook de pagamentos do Ko-fi. Cada gorjeta, assinatura, encomenda ou pedido da loja no Ko-fi é repassado ao bot do Discord, que agradece o apoiador em um canal em cerca de um minuto, com nome e mensagem quando o pagamento foi público. Pagamentos privados recebem um agradecimento anônimo, e o e-mail e o endereço do apoiador nunca são armazenados.
- **Termos de Serviço e Política de Privacidade**: duas novas páginas públicas, **Terms of Service** em `/terms` e **Privacy Policy** em `/privacy-policy`, cobrem o painel e o bot do Discord. Elas explicam as regras de uso do Arrakis Control, o que o painel e o bot armazenam e por quê, quem mais recebe dados, por quanto tempo são mantidos e os controles que você tem (exportar e apagar dados pessoais, a central de privacidade, Sair de todos os lugares e o `/chat optout` do bot). Dúvidas vão para support@crimson-skies.org ou para um ticket de suporte no Discord, e os termos são regidos pela lei da Virgínia Ocidental. As duas abrem sem login, para que a página do app do bot no Discord possa linká-las, e o rodapé de cada página agora tem os links.

### Correções

- **O botão do Ko-fi não esconde mais o fim da barra lateral**: o botão flutuante **Support me** ficava sobre os últimos links da barra lateral, como **Owner** para a equipe. A barra lateral agora deixa o canto inferior livre, então você sempre consegue rolar o último link para cima do botão, e nas páginas sem barra lateral o rodapé deixa o mesmo espaço.

### Notas de atualização

- Os interruptores de módulos precisam do bot 2.0.31 ou mais recente. Um bot mais antigo continua rodando todos os módulos e a página avisa que ele ainda não lê os interruptores.
- Nova configuração `KOFI_VERIFICATION_TOKEN` (vazia desativa o webhook). No Ko-fi abra **More > API > Webhooks**, defina a Webhook URL como `https://<your dashboard>/api/v2/support/kofi` e copie o token de verificação para esta configuração. O bot publica os agradecimentos a partir do bot 2.0.31 (`DONATION_ANNOUNCE_CHANNEL_ID`). Reimporte o egg 2.0.40 no Pterodactyl para ver a configuração na aba Startup. Veja `docs/features/kofi-donations.md`.
- Para mostrar os links na página do app do bot no Discord, abra o Discord Developer Portal, escolha o aplicativo do bot e em **General Information** defina **Terms of Service URL** como `<APP_URL>/terms` e **Privacy Policy URL** como `<APP_URL>/privacy-policy`.

## [2.0.39] - 2026-12-13

### Novos recursos

- **Apoie a comunidade no Ko-fi**: um botão flutuante **Support me** agora fica no canto inferior de cada página. Ele abre um pequeno painel do Ko-fi onde você pode deixar uma gorjeta sem sair do painel. Ele nunca aparece dentro da Activity de pôquer no Discord.
- **Importe uma base pelo Discord**: o novo painel **Import Base** do bot envia um download de base ou backup de base direto para o seu personagem vinculado, do mesmo jeito que a página **Backups de base**. O painel converte com as mesmas peças aprendidas e as mesmas regras, os armazenamentos voltam vazios, e o site e o Discord dividem suas três importações por dia.

### Notas de atualização

- Nova configuração `KOFI_WIDGET` (padrão `realxkenny`): a página do Ko-fi que o botão abre, ou `off` para removê-lo. Enquanto estiver ativo, a política de segurança do site também permite o script, as imagens e o painel de doações do Ko-fi (`storage.ko-fi.com`, `ko-fi.com`); com `off` eles não são permitidos de forma alguma. Reimporte o egg 2.0.39 no Pterodactyl para ver a configuração na aba Startup; sem ele, vale o padrão.

## [2.0.38] - 2026-12-13

### Melhorias

- **O conversor de backups de base baixa todas as bases**: o aprendizado automático exportava só três bases a cada 30 minutos, então em um servidor movimentado a maioria das bases nunca era lida. Agora ele baixa todas as bases do servidor e aprende suas peças, continua a cada poucos minutos até não sobrar nenhuma, e baixa cada base de novo 6 horas depois da última leitura, para pegar bases alteradas e atualizações do jogo. Uma base que você acabou de colocar é notada em poucos minutos em vez de esperar a próxima rodada. Cada base é aprendida assim que o download chega, então uma rodada longa nunca perde o que já aprendeu.

### Correções

- **Converter uma base não diz mais "tente mais tarde" para peças já aprendidas**: quando um download de base tinha peças que o conversor ainda não tinha carregado, ele ia ler sua base no servidor, mas só tentava a conversão de novo se essa leitura ensinasse algo novo. Se sua base tinha sido lida momentos antes, por uma tentativa anterior ou pelo agendamento, ele pulava a leitura e recusava a conversão mesmo já conhecendo todas as peças. Agora ele sempre tenta de novo com as peças aprendidas mais recentes. Quando faltam peças de verdade, a mensagem diz se ele leu sua base e as peças não estão nela (o download é de outra base, ou a base mudou desde então) ou se não conseguiu ler sua base agora.

## [2.0.37] - 2026-12-12

### Melhorias

- **As notas de versão do bot aparecem sem atualizar o painel**: quando sai uma nova versão do bot, as notas agora aparecem na página **Changelog**, e o bot as anuncia no Discord, cerca de cinco minutos depois de serem adicionadas ao repositório do painel, em vez de esperar a próxima versão do painel. A partir do bot 2.0.29 as notas são adicionadas automaticamente quando as verificações do painel passam. O painel lê do GitHub só o arquivo de notas do bot, nunca mostra uma cópia mais antiga do que a que veio com ele e usa a própria cópia quando o GitHub está lento ou fora do ar.

### Notas de atualização

- Nova configuração `BOT_CHANGELOG_LIVE` (padrão `true`). Defina como `false` para mostrar só as notas do bot incluídas em cada versão do painel. O painel lê o arquivo público `docs/changelog/bot.md` do `main` deste repositório em api.github.com no máximo a cada cinco minutos, usando `ROADMAP_GITHUB_TOKEN` quando definido. Reimporte o egg 2.0.37 no Pterodactyl para ver a configuração na aba Startup; sem ele, vale o padrão.

## [2.0.36] - 2026-12-12

### Novos recursos

- **Neve de Natal**: enquanto as luzes de Natal estão acesas (de 1º a 30 de dezembro, horário do Leste dos EUA), uma neve suave cai em todas as páginas do painel, em duas camadas que flutuam um pouco ao cair. Ela nunca atrapalha: dá para clicar através dela, fica abaixo de menus e pop-ups, e para junto com as luzes em 31 de dezembro, quando entra o visual de Ano-Novo. Não há neve se seu dispositivo pede menos movimento, nem ao imprimir.
- **Rastros de vermes da areia no mapa ao vivo**: cada verme agora deixa um rastro de onde esteve nos últimos cinco minutos, que desbota com o tempo, para você ver para onde ele vai. Um verme que mergulha mantém um rastro tracejado até desbotar. Clique em um verme para ver a velocidade atual e quanto já foi rastreado. O rastro começa quando você abre o mapa e continua se você sair e voltar na mesma aba.
- **Os vermes deslizam em vez de se teletransportar**: os vermes agora se movem suavemente pelo mapa entre as atualizações em vez de pular a cada dois segundos. Com movimento reduzido, eles ainda se movem em passos.
- **Especiaria por setor no mapa do Deserto Profundo**: o mapa ao vivo do Deserto Profundo tem uma nova lista **Spice by sector** ao lado das camadas. Ela mostra cada setor com campos de especiaria ativos agora e quantos campos grandes, médios e pequenos ele tem, o mais rico primeiro, e se atualiza com o mapa. As posições vêm dos ids de campo decodificados da Console e nem sempre são exatas, por isso a lista é por setor. O bot pode mencionar um cargo quando um novo campo grande surge (bot 2.0.28, `SPICE_ALERT_ROLE_ID`); ele lê o novo feed `GET /api/v1/bot/spice` (só ids de campos ativos, setores e tamanhos, da mesma leitura do mundo a cada 30 segundos usada pelo portal).
- **As páginas se atualizam sozinhas**: os rankings de PvP, Tempo de jogo, Gelo processado, Melhores construtores e Hall da fama, além de Bases, Veículos, Personagem, Armazenamento, Histórico do Landsraad e Expedições, agora releem os dados a cada minuto enquanto estão abertos, e o Calendário e os Eventos da comunidade a cada dois minutos, como o Portal já fazia. Os números novos aparecem sem recarregar a página, e o que você estava digitando ou tinha aberto continua igual. Uma aba em segundo plano não faz pedidos e se atualiza assim que você volta.
- **Banco do jogador**: uma nova página **Bank** em **Assets** onde você pode guardar Solaris e itens do seu personagem e pegá-los de volta quando quiser. Deposite Solaris ou itens da mochila (parte de uma pilha ou a pilha inteira) e saque depois; equipamentos mantêm qualidade, desgaste e aprimoramentos. Seu personagem precisa estar desconectado enquanto você usa, senão o jogo sobrescreveria a mudança, e os itens sacados aparecem no próximo login. Cada movimento é verificado com o servidor do jogo, nunca enviado duas vezes, e tudo o que o jogo não confirma espera um administrador em **Solaris transfers** em vez de ser adivinhado. O banco fica desligado até um administrador ativá-lo.
- **Banco no Discord**: o `/bank balance` do bot mostra seus Solaris, itens guardados e transferências recentes, e o `/bank withdraw` move Solaris ou um item para o seu personagem enquanto você está desconectado, com as mesmas verificações da página Bank. Requer o bot 2.0.28.
- **Denúncias de jogadores pelo Discord**: membros podem denunciar trapaceiros e griefers à equipe no Discord (bot 2.0.28), pelo painel de tickets ou clicando com o botão direito em um membro. A equipe analisa a denúncia ali com o PvP registrado do personagem denunciado, e o veredito registrado (medida tomada, advertência, nenhuma regra violada, provas insuficientes ou duplicada) vai para o log de auditoria como **Player report**. Quando a denúncia citava um membro do Discord, ela também aparece no histórico desse membro na página Membros com o resultado, a nota da equipe e quem analisou. Registrar um veredito nunca pune ninguém; banimentos e castigos continuam sendo ações separadas.
- **Negocie com outros jogadores**: a página **Bank** tem um novo painel **Trade with another player**. Escolha Solaris e itens do seu banco e crie uma troca, depois compartilhe o código de uso único com o outro jogador. Ele digita o código, vê exatamente o que você oferece e escolhe o que dá em troca, e a troca só se conclui quando você aceita a parte dele. Tudo o que foi oferecido fica retido em cada banco até a troca ser concluída, cancelada ou expirar após 24 horas, então não pode ser sacado nem oferecido duas vezes, e qualquer um pode desistir até você aceitar. As trocas movem coisas entre os dois bancos sem mexer no jogo, então ninguém precisa sair, e nada pode ser enviado duas vezes ou se perder no meio. As trocas seguem o interruptor do banco.
- **Banco da guilda**: uma nova aba **Bank** em **My Guild** dá a cada guilda um cofre compartilhado para Solaris e itens. Qualquer membro pode mover Solaris ou itens do próprio banco para ele, e o Líder e os Oficiais da guilda podem tirar dele para o próprio banco. Os membros pedem o que precisam com uma solicitação, que um Líder ou Oficial aprova (vai na hora para o banco do membro) ou recusa com um motivo. Cada depósito, saque e solicitação aprovada fica em um registro que mostra quem moveu o quê, quando e por quê, para toda a guilda ver para onde foi o cofre. Equipamentos mantêm qualidade, desgaste e aprimoramentos também no banco da guilda. Uma guilda não pode ser desfeita enquanto o banco dela tiver algo. Ele abre e fecha junto com o banco do jogador.

### Melhorias

- **Contagem regressiva do wipe de terça**: o Deserto Profundo é zerado duas vezes por semana, então o cartão **Field conditions** do Portal agora também conta até o reinício do servidor de terça às 4:00 da manhã, horário do Leste dos EUA, que o zera pela segunda vez, ao lado do wipe semanal do Deserto Profundo.
- **Contagem do reinício no mapa**: a linha de dados do mapa ao vivo agora mostra uma contagem regressiva até o próximo reinício diário do servidor às 4:00 da manhã, horário do Leste dos EUA, na Bacia de Hagga e no Deserto Profundo. No reinício de terça, ela avisa que também zera o Deserto Profundo. O bot também pode mencionar um cargo antes de cada reinício (bot 2.0.28).
- **Configurações de som**: o painel de som está mais largo e fácil de ler. Os interruptores mostram claramente se estão ligados ou desligados, os controles deslizantes se preenchem ao aumentar, o mixer de volume e as configurações do crupiê ficam em duas colunas, e o seletor de voz do crupiê combina com o resto do painel.
- **Quem está vencendo o Landsraad**: o cartão do Landsraad mostra um banner com a casa que ganhou mais casas neste mandato, e por quanto. Ele muda sozinho quando a outra casa assume a liderança e avisa quando estão empatadas.
- **Save current settings as activity** agora fica na linha **Your portal** junto com os outros botões de layout, em vez de sozinho acima dela.
- **Veículos**: as imagens dos veículos estão maiores em um palco iluminado, os cartões preenchem a linha inteira sem espaço vazio após um número ímpar de veículos, o combustível aparece em porcentagem com a quantidade do tanque ao lado, um veículo com o nome padrão não o repete mais embaixo, e o dono fica ao lado de **Plan a task**. O cabeçalho resume a frota: veículos, condição média e quantos estão com pouco combustível.
- **Paleta de comandos**: a paleta Ctrl+K abre perto do topo da tela com um campo de busca grande, e agrupa os destinos pela seção do menu (Assets, World, Community e assim por diante) com um ícone, uma linha de descrição e o submenu onde ficam. Navegação e Busca de itens ficam em um pequeno seletor ao lado do título, e as teclas para mover, abrir e fechar aparecem embaixo em vez de um parágrafo de ajuda.
- **Menus de notificações e conta**: cada linha agora começa com o mesmo bloco de ícone e se alinha do mesmo jeito, **Character profile** ganha uma descrição como as outras linhas, o menu da conta mostra no topo quem está conectado, e **Sign out** combina com as linhas acima.
- **Appearance studio**: os temas aparecem como cartões com uma faixa de cores completa, cinco por linha em telas largas, a troca entre biblioteca e cores próprias é um controle segmentado, o tema aplicado tem um visto, e os painéis têm os cantos arredondados mais suaves usados no resto do painel.
- **Server config**: cada grupo de configurações é um cartão próprio, e os cartões preenchem a página em duas colunas (três em telas ultrawide). O valor de cada configuração fica logo ao lado do nome, configurações alteradas ficam destacadas com o padrão embaixo, e a barra de busca mostra quantas configurações estão listadas e quantas diferem do padrão.
- **Nova cena de login**: a página de login tem um novo fundo, um entardecer original no deserto com duas luas, agulhas de rocha contra o sol poente e um ornitóptero no brilho, desenhado para o Arrakis Control. Ele preenche telas ultrawide e mantém as luas visíveis em celulares.
- **Os exemplos compartilhados da API do bot são verificados todo dia**: o workflow Updater Sync agora também compara os exemplos de contrato da API do bot em `tests/fixtures/bot-api/`, arquivo por arquivo, com a cópia do repositório do bot, junto com o updater compartilhado. Ele roda diariamente, em pushes para `main` que mudam qualquer uma das pastas e em pull requests que mexem nelas, e falha quando as cópias diferem, para que o painel e o bot não possam mais passar cada um nos seus testes de contrato com um contrato diferente. Uma pull request passa enquanto uma pull request aberta do bot tiver a cópia idêntica. `npm run updater:sync:check` roda a mesma verificação localmente (adicione `-- <bot-checkout>` para comparar com um checkout).
- **Dados desatualizados piscam em amarelo**: quando um ranking mostra uma leitura antiga enquanto uma mais nova é buscada, o indicador de status fica amarelo e pisca (**Refreshing**, **Refresh delayed** ou **Cached**) em vez de ficar parado em cinza, para que números antigos não passem por atuais. Ele volta a um **Current** verde fixo assim que a nova leitura chega. Com movimento reduzido o indicador fica amarelo, mas não pisca. Os rankings de PvP, Tempo de jogo, Gelo processado e Melhores construtores agora também mostram **Refreshing** em vez de **Current** enquanto a leitura está desatualizada.
- **Idades em horas e dias**: "Updated 768 minutes ago" agora aparece como "Updated 12 hours 48 minutes ago".
- **Os recordes de masmorras são verificados mais cedo**: enquanto uma leitura de masmorras mais nova está a caminho, a página verifica a cada minuto em vez de a cada cinco, para que os novos recordes apareçam logo depois de chegarem.

### Correções

- **Show all fica embaixo**: na página Personagem, abrir **Show all** em Personalizações agora mostra a lista inteira de uma vez, com **Show less** embaixo, em vez de colocar o botão entre a primeira dúzia e o resto.
- **Sem aviso de setor na Bacia de Hagga**: o cartão **Field conditions** do Portal não diz mais "Sector coordinates were not reported" para a Bacia de Hagga, que não tem setores. O aviso continua aparecendo no Deserto Profundo quando os setores faltam.
- **Nomes do Discord com dois-pontos**: no chat ao vivo, uma mensagem repassada do Discord por alguém cujo nome de exibição tem dois-pontos e um espaço (como `Shai: Hulud`) mostrava só a parte antes dos dois-pontos como nome e o resto no início da mensagem. Com o bot 2.0.28 ou mais recente, o nome inteiro aparece (`Shai:Hulud`) e a mensagem fica como foi escrita. Mensagens repassadas por bots mais antigos ainda são divididas nos primeiros dois-pontos, porque a linha em si não distingue nome de mensagem.
- **Ranking de Solaris preso em "A refresh is on the way"**: uma varredura completa de Solaris lê três ou mais rotas da Console por personagem, então em um servidor movimentado ela podia durar muito mais que sua janela de três minutos e o ranking podia passar horas anunciando uma atualização. Agora a varredura para depois de dois minutos e salva o que leu; personagens não alcançados mantêm o último saldo até uma varredura seguinte chegar neles (a ordem é embaralhada a cada vez, então todos são alcançados em poucas varreduras). Personagens no jogo continuam sendo relidos a cada 30 segundos. Uma atualização pendente por muito mais tempo que o normal agora diz **Refresh delayed** em vez de prometer uma.
- **Uma atualização que nunca termina é abandonada**: qualquer leitura compartilhada (rankings, roadmap, histórico do Landsraad e outras) cuja atualização em segundo plano ainda esteja rodando depois de quatro vezes o limite de tempo é abandonada, para que o próximo pedido comece uma nova em vez de esperar para sempre.

### Notas de atualização

- **O banco do jogador vem desligado**: defina `BANK_ENABLED=true` (Pterodactyl: **Player Bank Enabled**) para abri-lo, depois de testá-lo em um servidor de teste. Leia antes `docs/features/bank.md`. Equipamentos cuja linha de inventário não informa os aprimoramentos não podem ser depositados.

## [2.0.35] - 2026-12-12

### Melhorias

- **A barra de endereço mostra só o nome do site**: cada página do painel agora mostra apenas o endereço do site (`/`) na barra de endereço, em vez do endereço próprio da página, como `/vehicles` ou `/guild?tab=operations`. Recarregar reabre a página em que você estava, e os botões Voltar e Avançar do navegador continuam percorrendo as páginas visitadas. Links e favoritos antigos ainda abrem a página. Como o endereço da página não é mais exibido, você não pode copiá-lo da barra para compartilhar; os botões de compartilhar na página (como cartões de jogador e de resgate) ainda dão um link completo.
- **Uma página Personagem mais organizada**: os painéis agora se dividem por igual em duas colunas (três em telas ultrawide), então uma coluna não desce mais muito abaixo da outra. As personalizações mostram a primeira dúzia com **Show all** para o resto, e os rótulos de Journey começam com maiúscula (**Story**, **Codex**).
- **Palco do avatar**: a página Personagem tem um palco de retrato para o seu personagem, pronto para um modelo 3D do seu personagem do jogo com as roupas equipadas em uma atualização futura. Até lá, mostra uma silhueta com seu nome, nível e guilda.
- **Grades de estatísticas mais limpas**: blocos como **Vitals & progression**, **Survival** e **Combat & activity** agora ficam em bandejas arredondadas com a borda do cartão, sem a faixa mais clara que parecia uma sombra solta no lado direito.
- **Progressão, Tarefas pessoais e visões de atividade**: os três cartões do resumo de progressão dividem uma linha em telas largas, os filtros de tarefas ficam juntos em uma bandeja, e o editor de visões de atividade coloca a lista de widgets ao lado da caixa de entrada e dos filtros de tarefas. Opções de menu como **All**, **Open** e **Task** começam com maiúscula.
- **Histórico do Landsraad**: o resumo de cada mandato preenche a linha sem blocos cinza de enchimento, mostra uma barra de progresso das casas decididas e lista as casas atrás de um interruptor **Houses** claro. O conjunto de decretos mostra os nomes completos com selos de status coloridos, dá aos decretos sem imagem um símbolo de pergaminho em vez de uma caixa vazia e continua visível enquanto você rola pelos mandatos.
- **Ajuda entre jogadores**: os cartões de voluntários e de pedidos estão alinhados, os pedidos de ajuda usam a largura toda, as categorias começam com maiúscula (**Getting started**) e os estados dos pedidos usam os selos coloridos (âmbar enquanto abertos, verde em andamento ou resolvidos, vermelho quando cancelados).
- **Seletor de idioma**: o seletor de idioma do rodapé tem um pouco mais de espaço e um rótulo mais simples.

### Correções

- **Publicar um pedido de ajuda**: depois de publicar, o formulário **Request help** agora é limpo, em vez de manter seu texto e mostrar uma mensagem de erro acima dos cartões.
- **Sons de navegação**: desde a 2.0.34, o ouvinte de cliques das configurações de som podia parar nos links de navegação do painel, e o som de navegação não tocava.

### Notas de atualização

- Tomara que seja o último push desta noite ❤️

## [2.0.34] - 2026-12-12

### Melhorias

- **A navegação fica no painel**: a barra lateral, a barra superior, os menus, as abas de seção (como as da guilda e do Portal) e os resultados da paleta de comandos não oferecem mais a opção **Abrir link em nova aba** do navegador, e clicar com o botão do meio ou arrastá-los não faz nada. Clique ou pressione Enter para trocar de página como antes. Links dentro das páginas, como o convite do Discord ou os links do GitHub do roadmap, continuam links normais.
- **Bot 2.0.27 na página Bot releases**: a cópia das notas de versão do bot no painel agora inclui o bot 2.0.27, então as notas aparecem em **Bot releases** e no anúncio de versão do bot.

## [2.0.33] - 2026-12-12

### Melhorias

- **Os pontos Ao vivo e Online piscam em verde**: o ponto do marcador **Live** do Portal, o selo **Online** do seu cartão de personagem, o indicador de jogadores **Online** do mapa ao vivo e todos os outros selos de status verdes (como **Paid**, **Ready** ou **All clear**) agora pulsam de leve para você ver de relance que estão atualizados. Selos vermelhos e âmbar ficam parados, e nada se move se seu dispositivo pede menos movimento.
- **Estados vazios e indisponíveis mais claros**: quando um ranking ou lista ainda não tem nada para mostrar, ou o console do jogo está fora do alcance, a mensagem agora fica centralizada no cartão sob um pequeno marcador (vermelho quando algo está indisponível), em vez de uma única linha de texto em uma caixa vazia. Isso vale para os rankings de Solaris, PvP, Tempo de jogo, Gelo processado, Construtores e Hall da fama e outras listas que usam a mesma mensagem.
- **O Portal é o endereço inicial**: o Portal agora abre na raiz do site (`/`) em vez de `/portal`. Links `/portal` antigos, favoritos e posts do Discord continuam funcionando e levam à raiz. Visitantes desconectados são convidados a entrar e voltar ao Portal, e entrar sem uma página para voltar agora abre o Portal direto em vez de passar pelo endereço antigo.
- **Os links ficam na mesma aba**: os links do painel, incluindo o convite do Discord, links do calendário, links dos cartões de jogador e os links do GitHub do roadmap, agora abrem na mesma aba em vez de em uma nova.
- **Uma página Status dos serviços mais organizada**: cada serviço fica em seu próprio cartão, e os dias sem verificações são traços curtos e apagados, para que os dias realmente registrados se destaquem. Históricos de jogo e visões de calendário vazios usam o mesmo estado vazio centralizado dos rankings.
- **Mais páginas vão se preenchendo ao carregar**: **My guild**, **Community events**, **Progression** e a **Solaris Exchange** mostram o título na hora com contornos onde o conteúdo vai ficar, e se preenchem conforme cada leitura chega. Na Solaris Exchange as tabelas aparecem na hora e sua carteira e as rodadas recentes carregam sozinhas.

### Correções

- **Uma API da Console lenta não aparece mais como degradada**: algumas consultas à API da Console levam normalmente de 5 a 6 segundos, e a página **Service status** as contava como degradadas, pintando de âmbar. Uma resposta bem-sucedida agora aparece como **Operational** com o tempo ao lado, e a verificação espera até 20 segundos antes de dar a Console como inacessível. Os dias anteriores mantêm as cores com que foram registrados.
- **O ponto do marcador Live voltou a ser verde**: desde a 2.0.32, o ponto do marcador **Live** do Portal aparecia cinza em vez de verde.

## [2.0.32] - 2026-12-12

### Melhorias

- **Online e offline de relance**: o cartão de personagem do Portal mostra seu status como selo, verde quando você está online e vermelho quando está offline. O bloco **Character** em **Num relance** colore o status do mesmo jeito.

## [2.0.31] - 2026-12-12

### Melhorias

- **Um painel Field conditions mais simples**: o painel **Field conditions** do Portal não mostra mais um horário **Last reading** separado, já que o marcador **Live** já diz quão recente é a leitura. A contagem **Deep Desert wipe in** e sua data agora ficam centralizadas em uma caixa própria com uma contagem maior.

## [2.0.30] - 2026-12-12

### Melhorias

- **As páginas usam a tela toda em monitores largos e ultrawide**: a barra superior, as abas de seção e o conteúdo agora ocupam todo o espaço ao lado da barra lateral em qualquer largura, com as mesmas margens, em vez de parar antes e deixar uma faixa vazia à direita.
- **O mapa ao vivo preenche a moldura em telas grandes**: a moldura do mapa ocupa toda a largura da página e o mapa a cobre de ponta a ponta. Em telas ultrawide a moldura é limitada à altura da janela para não passar mais do fundo; arraste para ver o resto. A tela cheia continua mostrando o mapa todo.
- **Um novo banner do Portal**: a faixa atrás de **Your world at a glance** agora é uma cena larga de deserto ao entardecer desenhada para ela, que fica nítida em telas de 2560 e 3440 pixels em vez de esticar a imagem de login.
- **Um formulário de envio de base mais organizado**: os rótulos e o botão de arquivo do formulário de envio de base usam os mesmos estilos do resto do painel.
- **Bot 2.0.26 na página Bot releases**: a cópia das notas de versão do bot no painel agora inclui o bot 2.0.26, então as notas aparecem em **Bot releases** e no anúncio de versão do bot.

## [2.0.29] - 2026-12-11

### Novos recursos

- **O bot pode conferir seus cargos de equipe com o painel**: um novo feed só para o bot, `GET /api/v1/bot/staff-roles`, compartilha os ids de cargos do Discord por trás dos níveis dono, administrador e moderador (nunca ids de usuários donos nem permissões do painel). O bot 2.0.26 o lê ao iniciar e avisa quando um dos seus cargos de equipe não dá acesso ao painel.

### Melhorias

- **Um único guia de cargos de equipe para o bot e o painel**: **Administração › Staff roles** mostra como os seis cargos de equipe do bot correspondem aos três níveis do painel, com um `.env` de exemplo para os dois.

### Notas de atualização

- Para mapear sua equipe, adicione o `OWNER_ROLE_ID` do bot a `OWNER_DISCORD_ROLE_IDS`, os cargos de administrador-chefe e administrador a `ADMINISTRATOR_DISCORD_ROLE_IDS`, e os cargos de moderador sênior e moderador a `MODERATOR_DISCORD_ROLE_IDS`. A equipe em teste fica fora do painel a menos que você a adicione. Veja `docs/administration/staff-roles.md`.

## [2.0.28] - 2026-12-11

### Novos recursos

- **Verifique a chave de API da Console na página de administração**: **Administração › Conversor de backups de base** tem um novo painel **Console API key** que lista as três permissões de que os backups de base precisam e um botão **Check the key**. Ele pergunta à Console sobre cada permissão sem exportar nem importar nada e mostra quais estão concedidas, quais faltam e se a Console é antiga demais para ter a rota.

### Melhorias

- **Uma página inicial do Portal mais organizada**: o seletor **Hagga Basin** / **Deep Desert** é um controle claro de dois botões, e os cartões de **Visão geral** ficam em uma fileira uniforme em telas largas. A barra do **Landsraad** mostra um espaço por casa, então um mandato sem casas decididas aparece como espaços vazios, e **Ações rápidas** agora tem espaço acima e as três colunas alinhadas.
- **Uma página de manutenção das bases mais clara**: **Info das bases › Manutenção das bases** ganhou um visual novo. O gráfico de água de cada base agora começa com o nível atual, a tendência de consumo e o horário estimado do alerta, tem um eixo de tempo e uma linha de alerta identificada, e mostra o horário e o nível de uma leitura ao passar o cursor, tocar ou usar as setas. Leituras desconhecidas viram uma faixa discreta em vez de fileiras de pontos de interrogação, as lacunas aparecem hachuradas, e uma base sem leitura utilizável avisa isso em vez de desenhar um gráfico vazio. A caixa de cuidados conta os avisos por prioridade, e **Atualizar leituras** fica ao lado da opção de DM do Discord.

### Correções

- **As recusas dizem exatamente qual permissão falta**: quando a Console recusa uma lista de bases, uma exportação de base ou uma importação com HTTP 403, a página de administração e o log agora dizem qual permissão falta (por exemplo `HTTP 403 (missing bases:export-backup)`) e explicam como configurar a chave. Os membros continuam vendo apenas que as importações ainda não são permitidas.
- **Uma Console mais antiga não aparece mais como permissão faltando**: uma Console que não conhece a rota de exportação de backups de base também responde 403. Essa resposta agora diz “atualize a Console” em vez de pedir que você mude a chave.
- **Atualização do egg no Pterodactyl 2.0**: o atualizador não tenta mais a importação de eggs do Pelican em um painel Pterodactyl 2.0, que respondia `405`. Agora ele atualiza o egg pela Admin API do Pterodactyl 2.0 quando `PTERODACTYL_CLIENT_KEY` pertence a um administrador root (ou com `PTERODACTYL_ADMIN_USER` e `PTERODACTYL_ADMIN_PASSWORD`) e, caso contrário, informa uma vez por versão como importar o egg manualmente.

### Notas de atualização

- A chave precisa de `bases:read` além de `bases:export-backup` e `bases:import-backup`. Uma lista **Custom** em **Bases** não adiciona `bases:read` sozinha, então confira se ela continua marcada (ao trocar de Read+write ela continua marcada). **Read+write** sozinho nunca basta. Depois pressione **Check the key** em **Administração › Conversor de backups de base** para confirmar.

## [2.0.27] - 2026-12-09

### Correções

- **O conversor de backups de base diz por que não conseguiu aprender com uma base**: o aprendizado automático contava como aprendida toda base que tentava, mesmo quando a Console se recusava a exportá-la, então **Administração › Conversor de backups de base** podia mostrar “3 de 37 bases aprendidas” sem ter aprendido nada. Agora só contam as bases que realmente chegaram ao conversor, e cada base que não pôde ser exportada aparece com o motivo (falta permissão na chave de API da Console, a base não tem dono, a exportação demorou demais ou ficou grande demais, a Console não respondeu). Uma base que falhou é tentada de novo após 6 horas (um dia se não tiver dono) em vez de travar as outras, e **Aprender com uma base ativa** também mostra o motivo.
- **Dá para aprender com bases grandes**: exportações de bases grandes com armazenamento cheio eram cortadas em 16 MiB e tinham só 1 minuto. Agora podem ter até 256 MiB e levar até 5 minutos.
- **A página de administração mostra o que a Console respondeu**: em **Administração › Conversor de backups de base** há **O que a Console respondeu**, com o status HTTP, o código e a mensagem da Console das exportações com falha mais recentes (também no log), para rastrear uma recusa mesmo quando a chave já tem as permissões certas.

### Notas de atualização

- A Console nunca deixa um nível Read ou Write em **Bases** exportar ou importar backups de base. Na Console, em **Settings › API keys**, edite a chave do painel, coloque **Bases** em **Custom** (mantém o que ela já tem) e marque `bases:export-backup` e `bases:import-backup`. O aprendizado recomeça com a nova contagem na próxima execução.

## [2.0.26] - 2026-12-09

### Correções

- **Os nós de recursos voltam a aparecer no mapa do Deserto Profundo**: no mapa ao vivo do Deserto Profundo, os nós de recursos e outros marcadores eram desenhados atrás do terreno, então não dava para vê-los nem clicar neles. Agora os marcadores ficam sempre acima do terreno, da grade de setores, das zonas PvP, das áreas de perigo e dos contornos de regiões em todos os mapas ao vivo, e o pop-up aberto de um marcador fica acima dos marcadores ao redor.

## [2.0.25] - 2026-12-09

### Novos recursos

- **O conversor de backups de base aprende sozinho**: ninguém precisa mais ensinar novas peças de construção ao conversor na mão. A cada 30 minutos o painel exporta algumas bases da Console, primeiro as que ele nunca aprendeu e depois as que aprendeu há mais tempo, e aprende os novos tipos de peças e objetos e a versão atual do jogo. Quando você converte uma base com peças que ele ainda não conhece, ele as aprende na hora com a sua própria base e tenta de novo, e quando o jogo foi atualizado e o servidor recusa uma importação pela versão antiga, ele aprende a nova versão com uma base ativa e envia a importação mais uma vez. **Administração › Conversor de backups de base** mostra de quantas bases ele aprendeu e os tipos mais recentes; aprender com uma base na mão continua funcionando lá.
- **Envie um backup real da base e mantenha seus baús**: **Backups de base** agora também aceita um arquivo de backup da base (`…_base-backup_….json`), não só um download da base. A base é reconstruída com as peças e posições do backup, com baús de armazenamento, cisternas e todos os outros contêineres colocados de novo, mas vazios, então nenhum item é copiado. Como o backup os registra, o totem fica virado para o lado certo e a reivindicação de terreno mantém o centro original. Só o layout é enviado ao painel, então até um backup cheio de itens sobe rápido.
- **Bases maiores**: downloads e backups de base de até 64 MiB são aceitos (antes 8 MiB), e uma base pode ter até 50.000 peças de construção e 10.000 objetos colocados. Um backup reconstruído maior que o limite de importação de 32 MiB do servidor ainda pode ser baixado.

### Notas de atualização

- `BASE_BACKUP_AUTO_LEARN_MINUTES` (padrão `30`, `0` desliga o agendamento) define a frequência com que o conversor aprende. Para aprender, a chave de API da Console precisa de `bases:export-backup`, como já era para aprender na mão.

## [2.0.24] - 2026-12-08

### Novos recursos

- **Arrakeen e Harko Village parecem os outros mapas ao vivo**: os mapas dos Social Hubs agora usam o mesmo layout da Bacia de Hagga, do Deserto Profundo e de Polar Sink. Eles abrem com a linha de título **Live map**, o botão **Auto-refresh** e **Refresh**, os botões **Map view** para cada mapa e uma linha **Overview** com quantos marcadores estão visíveis, quantos pontos de interesse o hub tem, o zoom e se seu personagem está no hub. Ao lado do mapa, **Search map** encontra vendedores, treinadores, lugares e contratos pelo nome, e **Layers** lista seu personagem e as **Locations**, **Services and trainers** e **Contracts** do hub, cada um com contagem, ícone e caixa de seleção (suas escolhas ficam salvas por mapa). Os contratos começam ocultos para o hub ficar legível; marque-os em **Layers** para mostrá-los. Acima do mapa há os botões **Zoom in**, **Zoom out** e **Fit map** e o controle de zoom; arraste para mover e use a roda do mouse para dar zoom. Vendedores, o Banco da Guilda, a Bolsa da CHOAM, o Consulado Imperial, o Dojo de Duncan, o táxi e os representantes das casas agora usam os ícones de mapa do RedBlink Console, seu personagem usa o mesmo ícone de jogador dos outros mapas, e passar o mouse ou clicar em um marcador abre o mesmo popup dos mapas ao vivo.
- **Imagens de itens mais leves do RedBlink Console mais recente**: todas as imagens de itens (2.504) foram atualizadas a partir do RedBlink Console v1.4.76, que as fornece com 256 cores. Elas parecem iguais, mas agora somam cerca de 32 MB em vez de 112 MB, então as páginas de armazenamento, mercado e personagem carregam as imagens mais rápido e o download do painel ficou cerca de 80 MB menor.
- **Áreas de moderador, administrador e dono**: a staff agora tem três níveis, dono, administrador e moderador, e um nível mais alto tem todas as ferramentas dos de baixo. A staff vê uma nova seção **Staff** no fim da barra lateral (e no menu do celular) com **Moderation**, **Administration** e **Owner**, cada uma com suas páginas em abas. O acesso continua sendo verificado com o Discord em cada página e ação, e tudo que muda o acesso de alguém pede primeiro que você confirme que é você (um login recente ou um código do seu app autenticador). Cada ação da staff é gravada no registro de auditoria.
- **Área de moderação**: moderadores ganham um painel com os membros que estão de castigo ou banidos, a atividade recente da staff e a configuração em duas etapas, ao lado de Moderator cases e Marketplace moderation. A nova página **Members** busca um membro pelo ID de usuário do Discord e mostra o nome dele no servidor, o nível de staff, se tem conta no painel e o acesso. Moderadores podem manter notas privadas da staff sobre um membro, **colocá-lo de castigo no painel** de 1 hora a 7 dias com um motivo, retirar o castigo ou **desconectá-lo de todos os lugares**. Um castigo desconecta o membro na hora e o impede de entrar até acabar; nunca mexe no Discord nem no jogo. A staff só pode agir sobre membros abaixo do próprio nível.
- **Uma área de administração mais completa**: administradores têm tudo que os moderadores têm, mais **Site controls**: um banner de aviso no topo de cada página (informação ou alerta, exibido até ser removido ou de 1 hora a 1 semana) e um **modo de manutenção**, que mostra sua mensagem aos membros em vez das páginas logadas enquanto a staff continua trabalhando. Uma página **Audit log** pesquisável filtra logins, recusas e ações da staff por evento, membro e resultado, e administradores podem **banir** um membro do painel sem data de fim. Health, transferências de Solaris, prêmios semanais, o conversor de backups de base e os backups do Redis agora são abas da mesma seção.
- **Área do dono**: donos têm tudo que os administradores têm, mais um painel de quem é da staff com uma pontuação de segurança, uma página **Staff** para dar ou tirar acesso de moderador e administrador do painel a um membro sem cargo no Discord, e uma página **Security** para exigir um app autenticador em toda ação da staff, colocar as ferramentas da staff em **bloqueio de emergência** (só os donos mantêm acesso até desbloquear), desconectar toda a staff concedida pelo painel e baixar o registro de auditoria.
- **Painéis da staff**: as páginas Moderation, Administration e Owner abrem em um painel completo no visual do Console. O **painel de Moderador** mostra casos abertos, sem responsável e os mais antigos, casos novos da semana, membros restritos, anúncios ocultos, a fila de casos (mais antigos primeiro), casos abertos por tipo, um gráfico de 14 dias de casos novos e atividade da staff, e ações recentes da staff. O **painel de Admin** acrescenta os jogadores online agora com os picos de hoje e da semana e um gráfico de 24 horas, cada verificação de status dos serviços com a disponibilidade de 30 dias, mudanças recentes de status, se o bot está se reportando, logins e recusas por hora, a mistura de eventos de auditoria, memória do painel, atraso do event loop, erros externos e workers em segundo plano, Solaris em circulação com os personagens mais ricos, e quantas transferências e prêmios semanais aguardam um administrador. O **painel do Dono** acrescenta uma pontuação de segurança de 0 a 100 com uma lista do que corrigir, a lista da staff (e se cada pessoa ainda está no servidor do Discord), cargos da staff por nível, atividade da staff por dia e por pessoa, ações da staff recusadas e quais recursos opcionais estão ligados (nunca os valores). Cada painel termina com um atalho para cada ferramenta do seu nível, e a aba dele na barra lateral agora se chama **Dashboard**. Uma fonte lenta ou indisponível mostra um aviso em vez de segurar a página.
- **Números do bot nos painéis da staff**: com o bot 2.0.24, o **painel de Moderador** mostra tickets do Discord abertos e não assumidos, tickets por dia e por categoria, o tempo mediano para fechar um, capturas do honeypot e candidaturas à staff aguardando. O **painel de Admin** mostra membros do Discord e quantos estão online, mensagens arquivadas por dia, tickets abertos, sugestões, sorteios em andamento, membros com níveis, lembretes pendentes e salas de voz privadas. O bot envia só números, a cada 5 minutos, para a nova rota da API do bot `POST /api/v1/bot/stats` (o mesmo `BOT_API_TOKEN` do seu check-in). Um painel avisa quando o bot ainda não os enviou ou parou.
- **Game achievements**: the bot can show a member their dungeon runs and specialization levels.
- **Your week**: one page with what you finished and what is coming up.
- **Guild roster posts**: the bot can keep each guild’s member list posted in a Discord channel.
- **Resource report**: the bot can record its memory, processor and disk use to plan hosting.
- **Season recap**: your level, points and rewards once a season ends.
- **`/unwrapped`**: the bot can show a member their own year.
- **Streaming now**: see which community members are live on Twitch.
- **Base ratings**: members rate shared bases from one to five stars.
- **Event gallery**: approved event pictures in one place.
- **O cuidado das bases se verifica sozinho**: você não precisa mais abrir **Base upkeep** para mantê-lo atualizado. O painel verifica sozinho a água e o tempo de gerador das bases de cada membro logado a cada 30 minutos, mais ou menos, então a caixa de cuidados está pronta assim que você abre (aperte **Refresh readings** para uma leitura imediata), e o gráfico do histórico de água também se preenche entre as visitas. Se a água ou o tempo de gerador de uma base cair até seu nível de alerta (10% de água e 24 horas de gerador, ou seus próprios níveis em **Base plans**), o bot do Discord manda uma DM dizendo qual base precisa de água ou combustível e quando o gerador deve acabar, e mais uma se ficar crítico. Nada se repete até a base ser reabastecida. Desmarque **Send me a Discord DM when water or generator runtime gets low** na caixa de cuidados para desligar as DMs.
- **Alertas de preço do mercado por DM no Discord**: os alertas de preço da lista de observação do **Market planner** não esperam mais você conferir os anúncios. O painel verifica a cada 10 minutos, mais ou menos, o menor preço pedido de cada item observado, e quando ele cai até seu alerta baixo ou sobe até seu alerta alto, o bot do Discord manda uma DM com o item, o preço e seu alerta. Cada cruzamento envia uma DM (o preço precisa voltar para dentro da sua faixa antes do próximo) e o tempo de espera da observação continua valendo. Desmarque **Send me a Discord DM when a watched price crosses my alert** na lista de observação para desligá-los.
- **Game achievements**: the bot can show a member their dungeon runs and specialization levels.
- **Your week**: one page with what you finished and what is coming up.
- **Guild roster posts**: the bot can keep each guild’s member list posted in a Discord channel.
- **Resource report**: the bot can record its memory, processor and disk use to plan hosting.
- **Season recap**: your level, points and rewards once a season ends.
- **`/unwrapped`**: the bot can show a member their own year.
- **Streaming now**: see which community members are live on Twitch.
- **Base ratings**: members rate shared bases from one to five stars.
- **Event gallery**: approved event pictures in one place.
- **Suas bases no Discord com `/base`**: o novo comando `/base` do bot mostra a água de cada uma das suas bases, quando ela deve acabar e quando o combustível do gerador acaba, com as mesmas leituras de **Base upkeep**.
- **Uma barra superior mais arrumada**: no computador, a barra acima de cada página agora é um painel do Console próprio, com a mesma borda, os mesmos cantos e o mesmo preenchimento do painel da página abaixo e um curto destaque âmbar na borda de cima. Ela mostra o ícone da página em um bloco, nomeia a seção da barra lateral e a página em que você está (por exemplo **World / Base Marketplace**) com a descrição de uma linha da própria página, em vez da mesma linha em todas, e o painel da página não repete mais o nome da seção. As luzes de fim de ano ficam penduradas na borda de baixo da barra. Os botões de som, cores, ⌘K, notificações e conta agora são uma fileira de botões iguais com a borda e o brilho violeta ao passar o mouse da barra lateral. No Portal, os links de Quick actions são botões simples do Console em vez de links sublinhados, os rótulos pequenos usam o mesmo estilo de título do resto da página, e **Save current settings as activity** tem mais espaço acima da barra de layout. O fundo e a borda da barra lateral também vão até o fim da página em páginas longas.
- **Visual de Ano Novo**: depois que as luzes de Natal saem, o painel coloca sozinho um visual de Ano Novo de 31 de dezembro a 2 de janeiro (horário do Leste dos EUA): uma guirlanda dourada com bolas douradas e champanhe ao longo da barra superior, confetes brilhantes prateados, dourados e violeta abaixo dela, um brilho dourado quente na barra e uma etiqueta de versão dourada na barra lateral. Como as luzes, é CSS puro e só cintila quando seu dispositivo permite animações.
- **Configurações do servidor para o bot do Discord**: o painel de informações do servidor do bot do Discord agora pode seguir as configurações reais do servidor. Um novo feed para o bot, `GET /api/v1/bot/server-config` (token do bot, 30 por minuto), entrega ao bot a mesma leitura da página **Server config**: as configurações do servidor e as linhas de `Game.ini` / `Engine.ini` que os jogadores precisam, sem senhas, tokens, endereços e portas. Nada muda no próprio painel.
- **Eventos da comunidade no Discord e na sua agenda**: a publicação no Discord de um evento publicado agora tem os botões **Join**, **Leave** e **My status**, para os membros se inscreverem direto no Discord. Clicar em Join ocupa a mesma vaga que **Register for event** no painel (as mesmas 100 vagas e lista de espera), e a publicação mostra quantos vão e quantos esperam, atualizando em até um minuto. Os botões somem quando o evento começa. A publicação e cada evento em **Community events** também têm links **Google Calendar** e **Apple / Outlook (.ics)**, e **Community events** e **Community calendar** têm uma linha **Subscribe**: adicione o feed da agenda uma vez no Google Agenda, no Calendário da Apple ou no Outlook e cada evento publicado aparece lá e se mantém atualizado. O feed lista só eventos publicados com data, nunca quem se inscreveu. Membros inscritos continuam recebendo as DMs de lembrete do bot antes do início (`EVENT_REMINDER_MINUTES`), e o bot agora também pode mencioná-los em um canal.
- **Encontre um membro por nome ou personagem, com um só histórico**: a página **Members** em Moderation agora busca por nome no Discord, nome do personagem no jogo ou ID de usuário do Discord, e lista cada resultado com o personagem e quando o painel o viu pela última vez. Abrir um membro mostra um único histórico, do mais recente para o mais antigo, que junta a moderação do Discord (banimentos, desbanimentos, expulsões, castigos e bloqueios do AutoMod, enviados pelo bot 2.0.24 seja quem for que fez), as ações da staff do painel sobre ele, as notas da staff e quando a conta foi criada, com um filtro por fonte. Moderadores veem as mesmas entradas que já podem ler no registro de auditoria. A moderação do Discord chega ao painel pela nova rota da API do bot `POST /api/v1/bot/moderation-events` (o mesmo `BOT_API_TOKEN` das outras rotas do bot) e é guardada por um ano, até 100 entradas por membro.
- **Cartões públicos de jogador**: em **Privacy**, agora você pode ligar um cartão público para seu personagem vinculado com suas posições em Solaris, PvP, tempo de jogo, Processed Ice e construção de bases, e suas vitórias e pódios no Hall of fame. Você escolhe quais partes ele mostra (Processed Ice e construção de bases começam ocultos) e recebe um link difícil de adivinhar, que pode copiar, trocar por um novo (o antigo para de funcionar) ou desligar a qualquer momento. Colado no Discord ou em outro lugar, o link mostra uma imagem de prévia do cartão. O cartão nunca mostra seu nome no Discord, suas bases nem onde você está, fica oculto dos buscadores e só mostra números que os rankings já leram, então abri-lo nunca deixa o servidor do jogo mais lento.
- **DMs do bot no seu idioma**: as DMs de lembrete, manutenção e alerta de mercado do bot agora usam o idioma que você escolheu no painel, então chegam no seu idioma mesmo que o Discord não informe ao bot seu idioma em uma DM.
- **Últimos dados em vez de caixas vazias**: quando o servidor do jogo está lento ou não responde, as páginas Portal, Personagem, Armazenamento, Base Info, Progressão, Guilda, Mercado e Frota agora continuam mostrando os últimos dados que o painel viu, com **Showing the last data we saw · as of** e o horário, em vez de uma caixa vazia de "indisponível". Toda página que ainda não consegue carregar mostra o que deu errado com um botão **Retry** que recarrega só aquela página.
- **Mais fácil no celular**: as fileiras de abas (Base Info, Rankings, Map view e as outras) agora ficam em uma linha que você desliza para o lado, com a aba aberta à vista e um leve esmaecido onde há mais abas escondidas. O menu do celular agora lista as páginas primeiro, com **Search** e **Themes** abaixo.
- **Mercado em tabela com tendências de preço**: o Mercado agora é uma tabela de verdade com a imagem, o nome e o grau de cada item, o menor preço pedido, uma linha de tendência de 7 dias com a variação em porcentagem, unidades e ordens, e um botão **Plan**. O painel registra os preços a cada 10 minutos, então as tendências se preenchem nos primeiros dias; até lá uma linha diz **Not enough readings yet**.
- **O Portal abre com o que importa**: o Portal agora começa com uma linha **At a glance**: seu personagem e nível, seus Solari, a base cuja água ou gerador acaba primeiro, uma contagem regressiva para a próxima tempestade de Coriolis e quantos jogadores estão online agora. Metas fixadas, seus widgets e Quick actions vêm abaixo.
- **Títulos na barra superior em todo lugar**: a **Actionable inbox**, a **Landsraad history**, os jogos do cassino e cada página de Moderation, Administration e Owner agora mostram a seção, o nome da página e a descrição de uma linha na barra superior (por exemplo **Moderation / Cases**), como o resto do painel.
- **Páginas de ferramentas mais curtas com formulários em pop-up**: em **Expeditions** (favoritos, rotas, diário e cartões de resgate) e no **Market planner** (observar um item, cesta, projetos e filtros salvos), os formulários de adicionar agora abrem em um pop-up a partir de um botão e fecham ao salvar, para as listas virem primeiro. **Storage**, **Privacy** e **Personal data** têm introduções mais curtas, e a explicação de Personal data se recolhe. Um link **Plan** a partir do Mercado continua abrindo o formulário de observação na hora.
- **Aviso claro do terreno do Deserto Profundo**: enquanto o terreno sombreado do Deserto Profundo carrega, o mapa agora diz **Loading Deep Desert terrain…**, e se seu navegador não consegue desenhá-lo (sem WebGL2) diz **Showing the flat map: terrain unavailable**, em vez de mostrar em silêncio a imagem plana de areia.

### Notas de atualização

- Para usar a área do dono, defina `OWNER_DISCORD_USER_IDS` com seu ID de usuário do Discord (separe vários donos com vírgula) e/ou `OWNER_DISCORD_ROLE_IDS` com um cargo de dono. `MODERATOR_DISCORD_ROLE_IDS` e `ADMINISTRATOR_DISCORD_ROLE_IDS` continuam funcionando como antes; administradores agora também têm as ferramentas de moderador. Reimporte o egg 2.0.24 no Pterodactyl para ver as duas novas variáveis de dono. Tudo fica desligado até você definir pelo menos uma delas.
- `HOLIDAY_THEME` agora escolhe entre dois visuais: `auto` (o padrão) mostra as luzes de Natal de 1 a 30 de dezembro e o visual de Ano Novo de 31 de dezembro a 2 de janeiro, horário do Leste dos EUA. `christmas` ou `new-year` forçam um visual o ano todo, `on` mostra o da época (Natal fora da temporada) e `off` desliga os dois. Reimporte o egg 2.0.24 no Pterodactyl para escolher os novos valores na lista.
- Inscrições em eventos pelo Discord precisam do bot 2.0.24, de `DISCORD_BOT_TOKEN` e `COMMUNITY_EVENTS_CHANNEL_ID` no painel (a publicação é enviada com o token do bot, para que o bot responda aos botões) e de `BOT_API_TOKEN` no painel com o `DASHBOARD_API_TOKEN` correspondente no bot. Para também mencionar os membros inscritos em um canal antes de um evento, defina `EVENT_REMINDER_CHANNEL_ID` com esse canal (reimporte o egg 2.0.24 no Pterodactyl para vê-la). O feed da agenda fica em `https://<your dashboard>/api/v2/events/calendar.ics` e não precisa de login.
- Para a moderação do Discord no histórico de membros, rode o bot 2.0.24 e dê a ele a permissão **View Audit Log**. Sem ela, o histórico de membros mostra só as ações e notas do painel.

## [2.0.23] - 2026-12-08

### Novos recursos

- **Um visual novo que combina com o Console da RedBlink**: todas as páginas agora usam o mesmo estilo calmo e plano do Console de servidor da RedBlink. Cartões e painéis são planos, com bordas finas e cantos pequenos, os títulos de página e de seção estão mais limpos, os botões são laranja especiaria sólido com texto claro e o fundo tem um brilho quente e suave no canto superior. Suas cores escolhidas, temas de cores personalizados e as luzes de fim de ano continuam valendo.
- **Navegação em uma barra lateral**: em telas de computador (a partir de 1280 pixels de largura) o painel é organizado como o Console. Uma barra lateral de altura total à esquerda mostra no topo o nome Arrakis Control e a versão, depois cada página como um botão com borda sob um título em maiúsculas da sua categoria (Assets, World, Community, Leaderboards, Casino e Personal), com a página atual destacada. A barra acima da página mostra o nome da página atual e mantém as notificações e o menu da sua conta, e cada página fica em um único painel grande. Celulares e telas menores mantêm a gaveta de menu.
- **Mapa ao vivo organizado como o do Console**: os mapas da Bacia de Hagga, do Deserto Profundo e de Polar Sink agora abrem com a linha de título **Live map** do Console e um botão **Auto-refresh** (ligado por padrão; desligue para manter o mapa parado até você clicar em **Refresh**). Uma caixa **Map view** tem botões para alternar entre os três mapas, um seletor **Partition** quando os dados em tempo real têm mais de uma instância, e uma linha **Overview** mostrando quantos marcadores estão visíveis, quantos estão dentro do mapa, o zoom, se o tempo real está ligado, o layout do Deserto Profundo e a contagem regressiva de Coriolis. Ao lado do mapa, uma caixa **Search map** encontra jogadores, bases e veículos por nome ou dono, e a lista **Layers** agrupa as camadas em **Spice & Resources** e **World**, cada uma com uma contagem, seu ícone no mapa, uma caixa de seleção e um **+** para mostrar seus subtipos. Marcar a caixa de um grupo mostra ou oculta o grupo inteiro de uma vez. Acima do mapa há botões **Zoom in**, **Zoom out** e **Fit map**, um controle deslizante de zoom e um lembrete de que você arrasta para mover e usa a roda do mouse para dar zoom. Suas escolhas de camadas são guardadas por mapa.
- **Marcadores e pop-ups do mapa como os do Console**: todo marcador nos mapas ao vivo agora usa os próprios ícones e sinais do Console: os mesmos selos de campos de especiaria, ícones de recursos e pontos de interesse, ícones de vendedores e representantes das casas, pontos de jogadores e etiquetas LIVE para marcadores em tempo real. Passe o mouse sobre um marcador para ver uma prévia do pop-up, ou clique para mantê-lo aberto. O pop-up mostra o nome e o tipo, uma lista **Found here** com a imagem de cada item para lugares como cavernas, naufrágios e postos de comércio, o dono de bases e veículos, o mapa e a instância, o setor e a posição, com um link para Holdings ou Vehicles para suas próprias bases e veículos. Clique no mapa ou no **×** para fechar.
- **Regiões e áreas de perigo na Bacia de Hagga**: a camada **Regions** agora desenha as regiões nomeadas da Bacia de Hagga (como já fazia em Polar Sink) com as bordas tracejadas e os rótulos do Console, e as áreas de perigo do jogo (radiação baixa e alta, areia-tambor e areia movediça) são desenhadas como áreas sombreadas que você pode ligar e desligar em **Layers**, no lugar de alfinetes isolados.
- **Nova imagem do mapa da Bacia de Hagga**: a Bacia de Hagga usa a imagem de mapa mais nova e nítida que o Console da RedBlink usa, com todos os detalhes ao dar zoom.
- **Uma só entrada Live map e sem página inicial**: a barra lateral tem uma única entrada **Live map** em vez de cinco links de mapas; use os botões **Map view** no mapa para alternar entre a Bacia de Hagga, o Deserto Profundo, Polar Sink, Arrakeen e Harko Village. **Base Marketplace** e **Share a base** também viraram uma só entrada, com as abas **Browse bases** e **Share a base** no topo da página. A página inicial não existe mais: ao abrir o painel, você é convidado a entrar se ainda não entrou e depois vai direto para o Portal. O nome Arrakis Control na barra lateral e na barra superior também leva ao Portal.
- **Nossa própria página de status do serviço**: o relatório de hospedagem do HetrixTools foi removido. **Service status** agora mostra um quadro ao vivo que o próprio painel verifica uma vez por minuto: o servidor do jogo, cada servidor de mapa, o banco de dados do jogo, RabbitMQ, o roteador de chat do jogo, o Director, o gateway do servidor, a lista de servidores da Funcom, a API do Console e o feed do mapa ao vivo, além do painel, Redis, o bot do Discord, o banco de dados do bot, a ponte de chat do Discord e o player de música. Cada linha diz se está operacional, degradado, fora do ar ou não configurado, com um motivo curto, e tem uma barra para cada um dos últimos 90 dias (30 no celular) e sua disponibilidade. Um banner no topo resume tudo, e uma lista **Recent status changes** mostra quando algo caiu ou voltou. A página se atualiza a cada minuto enquanto está aberta.
- **As atualizações do Dune Docker se instalam sozinhas**: aponte o webhook **Generic JSON** do Console da RedBlink (Updates: Game update available e Console update available) para o painel, e quando o Console encontrar uma nova build do jogo ou uma nova versão do Dune Docker, o painel pede ao Console que a instale na hora em vez de esperar alguém clicar em Update. Toda mensagem precisa ter a assinatura do Console, mensagens antigas ou repetidas são ignoradas e cada versão é instalada uma vez. Uma atualização do jogo segue a fila de reinício do Console, então os jogadores online recebem a contagem regressiva dela quando a fila está ligada.
- **Página Server config**: uma nova seção **Server** na barra lateral tem uma página **Server config** que mostra como o servidor está configurado, lida ao vivo do servidor a cada poucos minutos: configurações do servidor como vermes da areia, tempestades, veículos por jogador e multiplicadores de mineração, e configurações de jogo como durabilidade, construção e armazenamento, cada uma com seu padrão e uma etiqueta **Changed** quando o servidor é diferente. Você pode pesquisar nas configurações ou mostrar só as alteradas. Abaixo delas, **Your game files** mostra as linhas exatas que seus próprios Game.ini e Engine.ini precisam, com um botão **Copy**. Senhas, portas e outros valores privados nunca são mostrados. Changelog, Roadmap e Service status foram para a mesma seção.
- **Uma barra lateral mais curta com abas**: páginas relacionadas agora são uma única entrada na barra lateral, com as páginas como abas no topo: **Base Info** (Holdings, Base upkeep, Base Storage), **Fleet** (Vehicles, Expeditions), **Rankings** (todos os rankings), **Guilds**, **Chat & help**, **Events & seasons**, **News & status**, **Profile** e **Privacy**.
- **Zonas PvP do Deserto Profundo**: uma nova camada **PvP zones** no Deserto Profundo sombreia as fileiras PvP (C a I) em vermelho-claro e as fileiras PvE (A e B) em verde-claro, cada uma com um rótulo, e você pode desligá-la em **Layers**.
- **Página de login no novo visual**: a página de login agora combina com o resto do painel, com um painel centralizado sobre um fundo escurecido da Bacia de Hagga, abas Sign in e Sign up e os mesmos campos e botões de todas as outras páginas.
- **Backups de base a partir de um download de base**: uma nova aba **Base backups** em **Base Info** transforma um download de base (o arquivo `…_base_<number>.json` do Download base do Console) em um backup de base de verdade. Envie o arquivo, veja quantas peças de construção e objetos posicionáveis ele tem e clique em **Send to my base backups** para adicioná-lo ao seu personagem vinculado, ou baixe o arquivo de backup. No jogo, abra a ferramenta de backup de base e posicione a base do mesmo jeito que uma base que você recolheu, em vez de usar a ferramenta Solido. O conteúdo dos armazéns, os nomes dos contêineres, os danos, a água e o combustível não fazem parte de um download de base, então a base volta vazia. Até 3 importações por dia. Administradores podem ensinar novos tipos de peça ao conversor a partir de qualquer base ao vivo em **Administration → Base backup converter**, e devem fazer isso uma vez após cada atualização do jogo.
- **Fases da tempestade de Coriolis**: o painel Field conditions do Portal agora faz a contagem regressiva até o apagamento do Deserto Profundo e mostra as fases da tempestade (um aviso da Communinet de 6 horas, cerca de 9 horas de formação, cerca de uma hora no pico e depois o apagamento e a reinicialização) com cada horário no seu próprio fuso e a fase atual marcada, além do que a tempestade apaga e do que fica seguro. O bloco de Coriolis do mapa ao vivo mostra a fase atual, e a verificação de partida das expedições agora conta a formação da tempestade e pede que você saia pelo menos 1–2 horas antes do apagamento. Os horários vêm do Console do servidor; quando ele não informa um ciclo, a reinicialização semanal (terça-feira 10:00 UTC, América do Norte oficial) entra no lugar e o painel avisa.

### Correções

- **As páginas do Portal voltaram a abrir rápido**: clicar em uma página do Portal (Holdings, Upkeep, Storage, Character, Progression e outras) podia levar de 30 segundos a um minuto enquanto o painel relia todo o seu personagem no Console. Agora as páginas mostram um esboço de carregamento assim que você clica, seu personagem fica guardado e é atualizado em segundo plano (só a sua primeira visita espera), sua guilda é encontrada em uma lista de guildas compartilhada em vez de verificar cada guilda para cada membro, e uma resposta lenta do Console não consegue mais segurar uma página por mais de uns 10 segundos.
- **A visão 3D do mapa foi removida**: a visão 3D do terreno parecia estranha e o Console da RedBlink não tem uma, então todo mapa agora abre na visão 2D, mais clara, que também carrega mais rápido.
- **Prévia 3D das bases removida**: a prévia 3D das suas bases foi removida, junto com a página dela, o botão na página Bases e todos os arquivos de modelo 3D que ela usava, assim como os antigos arquivos de terreno 3D da Bacia de Hagga. O download do painel ficou cerca de 200 MB menor. Os downloads de plantas da página Bases continuam funcionando.

### Notas de atualização

- Nada a mudar no seu servidor. As escolhas de camadas que você salvou em um mapa continuam.
- Para ver o bot em Service status, o bot precisa de `DASHBOARD_URL` e `DASHBOARD_API_TOKEN` (o `BOT_API_TOKEN` do painel), que ele já usa para lembretes e rankings. O histórico começa a ser preenchido a partir do primeiro minuto após a atualização.
- Para o Dune Docker se atualizar sozinho: defina `DUNE_WEBHOOK_SECRET` (16+ caracteres) e `DUNE_ADMIN_PASSWORD` (a senha de administrador do Console; chaves de API do Console não podem iniciar atualizações) no painel e, no Console, adicione um webhook **Generic JSON** com a URL `https://<your dashboard>/api/v2/updates/dune-docker`, o mesmo segredo de assinatura e os dois eventos de **Updates**. `DUNE_AUTO_UPDATE` escolhe o que instalar: `game,console` (padrão), `game`, `console` ou `off`. `DUNE_API_URL` precisa ser HTTPS (ou um endereço privado) para que a senha seja enviada.
- Backups de base: a chave de API do Console usada pelo painel precisa da permissão **bases: import-backup** para enviar bases convertidas aos jogadores, e de **bases: export-backup** para **Learn from live base** na página de administração.
- Se as páginas continuarem lentas, verifique a chave de API do Console que o painel usa (`DUNE_API_KEY`): o Console permite 60 requisições por minuto para cada chave, a menos que você tenha escolhido mais ao criá-la, e o painel precisa de muito mais. Crie uma nova chave no Console em **Settings → API keys** com **Requests per Minute** em pelo menos 3000 e coloque-a em `DUNE_API_KEY`.

## [2.0.22] - 2026-12-07

### Novos recursos

- **Mais arte do jogo**: 19 imagens de itens novas e 457 atualizadas da última atualização do jogo, e itens que o jogo desenha com um ícone compartilhado (variantes de conjunto, amostras de cor, contratos) agora mostram esse ícone em vez de um quadro vazio. As imagens vêm do console da RedBlink.
- **Pedras angulares das especializações**: a página Personagem mostra cada trilha de especialização com o ícone do jogo e o nível, e uma lista expansível das pedras angulares da trilha com as suas marcadas.
- **Personalizações, pesquisa e congelamento na sua página Personagem**: novos painéis listam os cosméticos que seu personagem desbloqueou, com as imagens, e seu progresso de pesquisa, com a aba Disciplina da água desenhada como os cartões do próprio jogo. Sobrevivência agora também mostra seus acúmulos de congelamento.
- **Veículos guardados**: seus próprios veículos em backup ou guardados para recuperação não apareciam porque o jogo limpa a lista de acesso deles. Agora eles aparecem na página Frota com um selo dizendo qual dos dois, e na página Personagem com a data em que foram guardados. Veículos sem imagem nossa, como o Battle Tank, recebem o ícone do jogo.
- **Capacidade de combustível dos geradores**: os cartões de propriedades mostram o combustível dos geradores de uma base em relação ao que os geradores comportam, como "250 / 998 cells". Um "+" indica um tipo de gerador sem capacidade conhecida, como o gerador de isótopos, então a capacidade real é maior.
- **Histórico do Landsraad**: uma nova página **Landsraad history**, com link abaixo do painel do Landsraad no portal, lista os últimos 12 mandatos com o vencedor, quem ocupou o assento, o decreto em vigor e o eleito, e o resultado de cada casa com seu símbolo, além do conjunto de decretos mostrando qual está em vigor, eleito, em rotação ou desativado. O painel do Landsraad no portal também mostra os símbolos das casas e as imagens dos decretos.
- **Portas do calendário do Advento que abrem de verdade**: cada porta agora parece uma pequena porta de madeira com uma guirlanda em volta do número e uma maçaneta de latão, e as portas do dia brilham até você abrir. Toque em uma porta e ela gira nas dobradiças com um brilho dourado para mostrar o presente, então o que está atrás continua sendo surpresa até você abrir. Portas que ainda não abriram ficam congeladas e mostram o dia em que abrem, a contagem regressiva aparece em cartões estilo relógio de flip e uma barra de bengala doce mostra quantos presentes você já resgatou. Quem prefere reduzir movimento vê um esmaecimento suave em vez da porta girando.

### Correções

- **Presentes do Advento que chegaram não mostram mais “Em verificação”**: presentes que já estavam no seu inventário podiam continuar mostrando “Em verificação”, porque a resposta do servidor do jogo não comprovava a entrega exatamente no formato que o painel esperava. Agora o painel também aceita a própria verificação do servidor do jogo quando ele entrega o item enquanto você está no jogo, e quando uma resposta ainda não comprova, conta o item no seu inventário de novo e marca o presente como entregue se ele estiver lá. Um presente que ainda não pode ser confirmado mostra **Ainda não confirmado** com um botão **Recebi**, para você mesmo marcar um presente que chegou (nada é enviado duas vezes em nenhum caso). Os presentes também esperam o jogo indicar que você está totalmente offline antes de serem enviados, e não só sumir da lista online ao sair ou trocar de mapa.

### Notas de atualização

- Os novos dados exigem um console RedBlink de dezembro de 2026 (v1.4.75 ou mais recente). Com um console mais antigo, esses painéis dizem que os dados não estão disponíveis e todo o resto funciona como antes. O histórico do Landsraad usa o escopo `landsraad:read` que a chave de API do console já tem.

## [2.0.21] - 2026-12-07

### Novos recursos

- **Um visual mais novo e moderno em todas as páginas**: o painel inteiro passou por uma revisão de design para que cada página pareça um único app. Cartões e painéis têm cantos arredondados mais suaves, bordas mais leves e profundidade em camadas, os títulos das páginas são maiores com uma linha âmbar que se desfaz embaixo, e botões, caixas de texto, menus suspensos e abas compartilham um mesmo formato arredondado com um brilho suave quando você clica neles. Rankings e outras tabelas têm cabeçalhos de coluna mais discretos, colunas de números alinhadas e um destaque na linha sob o ponteiro, as barras de progresso são arredondadas, os selos de status são coloridos e os avisos têm uma barra colorida fina em vez de uma borda pesada. Os botões de menu e menus suspensos da barra superior foram arredondados para combinar. No celular, as páginas usam um pouco mais da largura da tela e os cartões mantêm o mesmo estilo arredondado. As cores quentes de areia e escuras de Arrakis e as luzes de fim de ano continuam como estavam.

### Correções

- **O portal mostra o mundo de hoje, não o da última visita**: depois de um período parado, o primeiro carregamento do portal mostrava a leitura da última vez que alguém o abriu, às vezes de horas atrás, então o mapa de calor de atividade dizia "(desatualizado)", as contagens regressivas estavam erradas e a barra **Lealdade dos jogadores** dizia que não estava disponível até você trocar de mapa. Uma leitura com mais de dois minutos agora nunca é mostrada: a página espera alguns segundos por uma nova. A contagem de lealdade é lida quando a página é servida, então a barra aparece assim que a primeira contagem chega, e as contagens regressivas de Coriolis e Landsraad continuam correndo enquanto a página está aberta. Se a primeira contagem de lealdade falhar, ela é tentada de novo após cinco minutos em vez de a cada visita, e o log do painel diz o motivo.
- **Painel do Landsraad mais limpo**: o painel do Landsraad no portal foi refeito para combinar com o resto do portal e fica mais legível no celular. Ele mostra a contagem regressiva do mandato ao lado do título, as casas que cada lado venceu com uma barra fina para casas vencidas e indefinidas, qual Casa ocupa a cadeira, o decreto em vigor e o próximo, quando o mandato termina no seu horário local e uma lista expansível de todas as casas do quadro com o vencedor ou o quão apertada está. As cores Atreides, neutra e Harkonnen foram suavizadas para combinar com as cores de areia e especiaria do portal, a contagem, o nome e a fatia de cada lado ficam em linhas próprias para que nada quebre de forma estranha, e a barra informa quantos personagens foram contados e quando. Pequenas correções em outras partes do portal: "1 base" e "1 veículo" em vez de "1 bases", e o cartão do Exchange não mostra mais um traço quando a quantidade de itens não é informada.
- **Prêmios semanais não ficam mais presos em "Aguardando um administrador"**: quando o servidor do jogo não confirmava o pagamento de um prêmio semanal de Solaris ou de corridas de masmorras, o prêmio aparecia aguardando um administrador, mas não havia nenhuma tela onde um administrador pudesse fazer algo, então ele ficava preso. Os administradores agora têm **Pagamentos de prêmios semanais** em Administração (`/admin/prizes`), que lista cada prêmio não confirmado com o vencedor, a semana, o saldo de Solaris logo antes do pagamento e o saldo agora, e diz se o saldo aumentou no valor do prêmio. Depois de conferir no Console, marque o prêmio como **pago** (nada é enviado de novo, e o prêmio continua sem contar para o ganho semanal de Solaris do vencedor) ou **não pago** (ele é pago de novo automaticamente na próxima vez que o vencedor estiver offline). Cada decisão exige a confirmação de administrador de sempre e um motivo, e fica no log de auditoria. Pagamentos desta versão em diante guardam o saldo de antes do envio; os mais antigos mostram "Não registrado".
- **Prêmios pagos são reconhecidos como pagos**: quando a resposta do servidor do jogo a um pagamento de Solaris não pode ser lida ou não mostra o novo saldo (ou nunca chega), o painel agora lê o saldo do vencedor de novo antes de desistir. Se for exatamente o saldo esperado após o pagamento, o pagamento conta como feito, então um prêmio que realmente chegou é marcado como pago sozinho em vez de aguardar um administrador. Isso também vale para depósitos e saques do cassino. Nada é enviado duas vezes, um jogador que o jogo informa como online continua ficando para um administrador, e o log do console agora diz o que não bateu.
- **Prêmios esperam até o vencedor estar realmente offline**: o servidor do jogo conhece três estados, Offline, Logging out e Online, e a lista de jogadores online só mostra Online. Um vencedor que estava saindo ou viajando entre mapas não aparecia nela e era pago naquele momento, e a resposta do servidor do jogo então dizia que ele não estava offline, então o prêmio ficava para um administrador mesmo tendo chegado. Antes de pagar, o painel agora pergunta diretamente ao servidor do jogo sobre o vencedor e só paga quando ele está Offline.

## [2.0.20] - 2026-12-06

### Novos recursos

- **O egg do Pterodactyl se atualiza sozinho**: com `PTERODACTYL_URL` e uma chave de API de aplicação (`PTERODACTYL_APPLICATION_KEY`), cada nova versão agora também atualiza o egg do painel web, não só o comando de inicialização e a imagem Docker do servidor. Configurações novas aparecem na aba Startup com seus valores padrão, descrições, padrões e regras alterados são renovados, configurações que deixaram de existir são removidas, e o script de instalação e as imagens acompanham a versão; a descrição do egg mostra a versão correspondente, e valores já definidos nunca são alterados. Em painéis Pelican a API faz isso diretamente (dê à chave leitura e escrita de Eggs). A API do Pterodactyl não consegue editar eggs, então lá a atualização entra na área de administração como `PTERODACTYL_ADMIN_USER` com `PTERODACTYL_ADMIN_PASSWORD` (mais `PTERODACTYL_ADMIN_TOTP_SECRET` se a conta usa dois fatores), importa o egg novo, confere e sai; o reCAPTCHA do painel precisa estar desligado. Sem o login de administrador, o egg novo é salvo como `.arrakis/pterodactyl-egg.json` e o console mostra o que difere uma vez por versão. Só o egg do próprio painel web é alterado, um login que falhou só é tentado de novo depois de 6 horas no mínimo, e `PTERODACTYL_EGG_SYNC=false` deixa o egg em paz.
- **Todas as configurações no painel**: toda variável do egg agora pode ser vista e editada na aba Startup do servidor, incluindo os segredos que antes só um administrador do painel via, e o egg também oferece `PTERODACTYL_SYNC`, `AUTO_UPDATE_SIGNAL_URL`, `AUTO_UPDATE_WEBHOOK_PORT`, `OWNER_KEY_PREVIOUS_SECRET` e `ARRAKIS_ENV_MIGRATE`. Qualquer pessoa com acesso ao Startup do servidor pode ler os segredos, então só dê esse acesso a quem for de confiança.
- **Ranking de gelo processado**: uma nova página **Gelo processado** em Rankings classifica os personagens por gelo processado, somando o que carregam mais o que está guardado nas bases que possuem, com a divisão em cada linha e uma caixa de busca. Uma base compartilhada conta só para o dono, e o console do jogo é lido no máximo a cada dez minutos para todos.
- **Maiores construtores de bases**: uma nova página **Construtores** em Rankings classifica os personagens pelas peças de construção nas bases que possuem, depois por objetos colocados, com quantas bases cada um tem e uma caixa de busca. Ela compartilha a mesma leitura do console do jogo com a página de gelo processado.
- **Barra Atreides contra Harkonnen**: o painel do Landsraad no portal agora mostra em uma barra como os jogadores do servidor se dividem entre as Casas, Atreides em verde à esquerda, neutros em branco no meio e Harkonnen em vermelho à direita, com o número e a parcela de cada um. A lista de jogadores da Console não diz a qual Casa cada um se juntou, então cada personagem conta para a Casa com a qual tem mais reputação de facção; sem reputação, ou com a mesma nas duas, é neutro. Uma única contagem serve a todos e é atualizada no máximo a cada 15 minutos. O novo `/factions` do bot lê os mesmos números de `GET /api/v1/bot/factions`.

### Notas de atualização

- No Pterodactyl, importe o egg da 2.0.20 uma vez à mão (Admin → Nests → o egg → Update Egg) para que as novas configurações de login de administrador existam, e depois preencha-as. Daí em diante o egg acompanha cada versão sozinho, a partir da próxima reinicialização do servidor após a atualização.

## [2.0.19] - 2026-12-06

### Novos recursos

- **Barra de navegação mais limpa**: a barra superior passou de onze para oito itens: **Início**, **Portal**, **Bens**, **Mundo**, **Comunidade**, **Classificações**, **Cassino** e **Pessoal**. **Bens** reúne suas bases (propriedades, manutenção, armazém, prévia 3D) e sua frota; **Mundo** reúne todos os mapas ao vivo, incluindo Polar Sink, ao lado do Mercado e do Mercado de bases; **Comunidade** está organizada em Guildas, Chat e ajuda, Eventos e temporadas, e Notícias e status; as classificações de Solaris, masmorras, PvP e tempo de jogo e o Hall da fama têm seu próprio menu **Classificações**; **Pessoal** agora começa com seu personagem e sua progressão. Toda página continua a um clique da barra, cada menu tem só a largura dos seus grupos e as páginas ganharam ícones próprios para ficar mais fácil diferenciá-las. No celular, o menu recolhe cada seção em uma linha que abre com um toque, e a seção da página em que você está já vem aberta. Traduzido para todos os idiomas do painel.

## [2.0.18] - 2026-12-05

### Novos recursos

- **Ranking de PvP**: uma nova página **PvP** em Comunidade classifica os jogadores por abates PvP e depois por menos mortes, com as mortes e a razão K/D de cada jogador, a partir do histórico de combate registrado pelo console do jogo (os mesmos números da página do Personagem). Só contam lutas entre jogadores, então mortes por tempestades, vermes de areia ou quedas nunca contam, e jogadores que nunca estiveram em uma luta PvP não aparecem. Ela também mostra os abates de jogadores mais recentes e desde quando o console registra. Uma única leitura compartilhada por minuto atende todos os visitantes. O novo `/leaderboard pvp` do bot e a publicação de PvP ao vivo usam a mesma classificação. Traduzida para todos os idiomas do painel.
- **Hall da fama**: uma nova página **Hall da fama** em Comunidade mostra o pódio de cada corrida semanal de Solaris e de masmorras das últimas oito semanas e os personagens com mais vitórias semanais. Ela lê os resultados semanais salvos, então não custa nada ao servidor do jogo. O novo `/leaderboard halloffame` do bot usa os mesmos resultados.
- **Encontre um jogador nos rankings**: as páginas **PvP** e **Tempo de jogo** têm uma caixa de busca. Digite parte do nome de um personagem para ver só as linhas que correspondem, com a posição real; maiúsculas e acentos não importam, e o resultado é um link que você pode compartilhar.
- **Notas de versão por RSS**: o changelog agora tem um link **Feed RSS**, com um feed para o painel e outro para o bot (`/changelog/feed.xml` e `/changelog/feed.xml?project=bot`), para que leitores de feed e bots de feed do Discord acompanhem as novas versões.
- **Depósitos de Solaris mais fáceis para o cassino**: a caixa **Depositar e sacar** da carteira agora verifica tudo antes de começar. Ela mostra se seu personagem do jogo está vinculado e se você saiu do jogo (com um botão **Verificar de novo**), e quantos Solaris seu personagem e sua carteira do cassino têm. Depositar e Sacar são dois botões grandes, valores rápidos (1.000, 10.000, 100.000 e **Tudo**) preenchem a caixa com um toque, e um valor maior do que você tem é detectado antes de confirmar. O saguão do cassino tem um botão **Depositar Solaris** que leva você direto para lá.

## [2.0.17] - 2026-12-04

### Novos recursos

- **Ranking de tempo de jogo**: uma nova página **Tempo de jogo** em Comunidade classifica todos os personagens pelo tempo total de jogo, o mesmo valor que a página do Personagem mostra, cinquenta por página, ao lado dos rankings de Solaris e de masmorras. Ela é atualizada a partir do Console a cada cinco minutos e compartilhada por todos os visitantes, então abri-la não custa nada a mais ao servidor do jogo. O novo `/leaderboard playtime` do bot e a publicação ao vivo de tempo de jogo usam a mesma classificação. Traduzida para todos os idiomas do painel.

## [2.0.16] - 2026-12-04

### Novos recursos

- **A corrida semanal de Solaris verifica os jogadores a cada 30 segundos**: todos que estão no jogo têm seus Solaris lidos de novo a cada 30 segundos, entre as atualizações completas de 10 minutos, para que a classificação **Esta semana** e o ranking de Solaris acompanhem o que os jogadores online ganham. Solaris no banco contam exatamente como moedas carregadas ou guardadas nas suas bases, e a tabela semanal agora mostra, ao lado do ganho, quanto cada personagem tem no banco, consigo e no armazenamento das bases. Um personagem que não pôde ser lido por um momento agora mantém sua posição em vez de sumir da semana. `SOLARIS_LIVE_SECONDS` muda a frequência (no mínimo 30) e `0` desliga; só personagens online são lidos, então o custo acompanha quantas pessoas estão jogando.
- **Mais estatísticas do personagem**: a página do Personagem tem um novo painel **Sobrevivência** com vida, hidratação, vício em especiaria, exaustão por calor (com uma etiqueta de **Insolação**) e, assim que o jogo salvar, a barra de frio da atualização 1.6.0 do jogo com seu estágio de congelamento. Um novo painel **Combate e atividade** mostra seus abates PvP, suas mortes PvP e sua razão K/D a partir do histórico de combate registrado pelo Console, suas incursões em masmorras, seu tempo total de jogo e o Gelo processado que você carrega.
- **O Deserto Profundo abre em 2D e lembra o terreno**: o mapa do Deserto Profundo agora abre no mapa plano, que aparece bem antes da cena 3D (o botão **Mapa 3D** continua a um clique). Depois que o terreno é desenhado uma vez, seu navegador guarda uma imagem dele para o layout atual da Coriolis e a mostra na hora na próxima visita, enquanto o terreno ao vivo carrega por baixo. Os próprios arquivos do terreno agora ficam guardados no seu navegador até que uma versão os altere, em vez de serem baixados de novo a cada hora.
- **Terreno do Deserto Profundo no celular**: o terreno plano do Deserto Profundo agora é desenhado em celulares e tablets cujo chip gráfico não tem os formatos de textura de desktop, em vez de falhar com "EXT_texture_compression_bptc is not available". Esses aparelhos baixam as mesmas texturas sem compressão (cerca de 3 MB a mais, uma vez só).

### Correções

- **Erros do chat da guilda mais claros**: quando o broker recusa uma mensagem do chat da guilda, geralmente porque o usuário do broker do painel ainda não pode escrever em `chat.guild.*`, o log agora diz isso e nomeia o canal da guilda, como `RabbitMQ refused a publish to chat.guild.16 … Give the broker user write permission on chat.guild.*`. Antes, ele culpava "checking chat.map", que não tinha nada a ver. A mensagem também aparece na hora como **falhou** em vez de "desconhecido", e não é mais enviada três vezes seguidas a um broker que já disse não.
- **O chat da guilda diz por que uma mensagem não chegou a ninguém**: o RabbitMQ devolve uma mensagem do chat da guilda quando nenhum membro da guilda está online no jogo, porque ninguém está ouvindo o canal daquela guilda. O painel agora diz "Ninguém da guilda está online no jogo para recebê-la" em vez de um simples "não foi possível enviar", registra isso no log, e a primeira mensagem da guilda depois de um reinício espera um pouco pela conexão em vez de falhar.
- **Console mais silencioso**: o supervisor de atualizações não registra mais "Up to date" a cada verificação. Ele diz isso uma vez quando o painel inicia e de novo só depois que a versão muda; atualizações encontradas, instalações e verificações com falha continuam aparecendo. O feed de lembretes do bot, que o bot lê a cada minuto, também não imprime mais uma linha `GET /api/v1/bot/reminders → 200` a cada cinco minutos; ela aparece com `LOG_LEVEL=DEBUG`, e requisições com falha continuam registrando um aviso.
- **Páginas mais rápidas em todo lugar**: abrir um mapa ao vivo fazia o servidor do painel converter cada imagem de mapa e cada arquivo de terreno em texto para calcular uma etiqueta de cache, o que travava o servidor inteiro por cerca de um quarto de segundo por arquivo. Uma única pessoa abrindo o Deserto Profundo segurava todas as outras páginas por vários segundos. Agora os arquivos são enviados como estão, e um navegador que já tem um arquivo recebe uma resposta rápida de "não modificado" em vez do arquivo inteiro.
- **Mapas muito menores**: um mapa ajustado de Hagga Basin ou do Deserto Profundo agora carrega uma única imagem de 0,5 MB em vez de quatro blocos que somavam 23 MB; os blocos em resolução total só carregam quando você aproxima o suficiente para precisar deles, e nunca atrás do terreno desenhado do Deserto Profundo. A cena 3D também usa a imagem pequena. Uma primeira visita ao Deserto Profundo caiu de cerca de 33 MB para cerca de 10 MB, e as visitas seguintes vêm do cache do seu navegador.
- **Fontes mais leves**: as duas fontes do site agora são enviadas compactadas (WOFF2), 260 KB em vez de 830 KB na primeira visita.
- **Sem esperar o Discord**: a cada 30 minutos seu login é verificado de novo com o Discord. Enquanto sua sessão ainda estiver bem dentro do período de tolerância, uma página agora espera no máximo 1,5 segundo por essa resposta e segue em frente, em vez de esperar o quanto o Discord demorar. O resumo do mundo no portal também é mostrado a partir da última leitura enquanto uma nova carrega, em vez de fazer o visitante esperar por ela a cada 30 segundos.

## [2.0.15] - 2026-12-04

### Novos recursos

- **Chat da guilda no chat ao vivo**: membros com um personagem vinculado agora veem o chat da sua guilda no seletor do chat ao vivo, chamado **Chat da guilda · <nome da guilda>**. Você vê o que sua guilda diz no jogo, com histórico, busca e silenciar como no chat do mapa, e pode responder: sua mensagem chega a todos da guilda no jogo. Chat de guilda e de grupo são o mesmo canal no jogo, então isso cobre os dois. Só membros de uma guilda veem o chat dela: o painel confere seu personagem na lista da guilda na Console, confere de novo a cada minuto enquanto o chat estiver aberto e não mostra nada se não conseguir conferir. Desligado por padrão: defina `CHAT_GUILD_ENABLED=true`. O usuário do broker precisa de leitura em `chat.intercept` e escrita em `chat.guild.*` (veja o guia do chat ao vivo). Isso conclui o item #27 do roadmap.
- **Versão no cabeçalho**: o pequeno selo ao lado do logo do Arrakis Control agora mostra a versão do painel em uso, como **v2.0.15**, em vez de só "V2", para você ver de relance se uma atualização chegou. Passe o mouse por cima para ler "Versão do painel" e o número.
- **Notas de versão traduzidas para o Discord**: a API do changelog aceita `?lang=` (qualquer idioma do painel) e devolve as notas traduzidas de cada versão ao lado das em inglês, para que o botão **Traduzir** do bot nas publicações do changelog mostre aos membros as notas no idioma deles. As traduções ficam em `docs/changelog/translations/<language>/bot.md` e `dashboard.md`, no mesmo formato das notas em inglês. Uma tradução que não corresponde mais item por item às notas em inglês fica de fora até ser atualizada, e sem `?lang=` a API responde exatamente como antes.
- **Entre no nosso Discord**: a página inicial e a página de login agora têm o link do Discord da comunidade, [discord.gg/crimsonskies](https://discord.gg/crimsonskies), e quando o login recusa você por ainda não estar no servidor, a mensagem leva direto ao convite. `DISCORD_INVITE_URL` muda o link (um endereço `discord.gg` ou `discord.com/invite`) e `off` o esconde.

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
