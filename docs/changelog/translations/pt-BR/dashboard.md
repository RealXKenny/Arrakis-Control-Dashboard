# Arrakis Control Dashboard – Notas de versão (português do Brasil)

<!-- Tradução de docs/changelog/dashboard.md. Mesmas seções e mesmo número de itens do original; caso contrário, a tradução não é usada. -->

## [3.0.6] - 2026-12-25

### Melhorias

- **Emojis próprios nas postagens do Discord**: anúncios de eventos, relatórios e alertas enviados pelo painel usam os emojis desérticos do bot.

## [3.0.5] - 2026-12-24

### Melhorias

- **Árvores de Natal**: redesenhadas como pinheiros mais cheios apoiados na neve.
- **Log do banco de dados do jogo**: o painel agora informa no log quando se conecta ao banco de dados do Dune.

### Correções

- **Posição das árvores**: as árvores de Natal voltaram ao canto inferior direito.

## [3.0.4] - 2026-12-23

### Fixes

- **Notas de versão em alemão**: as notas da 3.0.3 agora estão escritas em alemão. Antes mostravam o texto em inglês.
- **Visão geral da economia**: espaço entre os números e as duas tabelas abaixo deles.
- **Trenó do Papai Noel**: redesenhado com o Papai Noel, um saco de presentes e três renas galopando.
- **Gráficos**: passe o mouse, toque ou use as setas do teclado para escolher um ponto e ler seu valor.
- **Neve**: os flocos agora parecem flocos de verdade, com seis braços.
- **Páginas de transmissões**: todas as transmissões de Dune: Awakening podem ser vistas, 12 por página.
- **Transmissões da comunidade**: um canal da lista só aparece enquanto joga Dune: Awakening.
- **Logotipos de guilda**: quando um logotipo não carrega, as iniciais da guilda agora aparecem também no Safari.
- **Árvores de Natal**: agora ficam no canto superior direito em vez de cobrir mensagens embaixo.
- **Notificações pop-up**: os novos avisos da caixa de entrada deslizam pela lateral, com um link para ela.
- **Avisos de territórios de guilda**: o console agora diz por que os territórios não estão prontos, no máximo a cada dez minutos, e fica em silêncio enquanto a primeira leitura é preparada.
- **Termos e privacidade**: atualizados para as avaliações do chatbot, perguntas no chat do jogo, transmissões da Twitch, arquivos de anúncios e notificações pop-up.
- **Neve acumulada**: a neve na parte de baixo agora parece montes de verdade, com cristas irregulares, sombras e brilhos.

## [3.0.3] - 2026-12-23

### New Features

- **Recompensas no Discord**: o bot pode manter um quadro ao vivo de recompensas ativas, com o alvo, o prêmio e quem publicou cada uma. O site continua mostrando os autores apenas para eles mesmos e para a equipe.

### Improvements

- **Logs mais silenciosos**: chamadas bem-sucedidas do bot do Discord e contagens rotineiras de mensagens de chat não são mais impressas no nível de log padrão. Avisos, erros e quedas do chat continuam sendo.
- **Barra lateral do mapa ao vivo**: agora ela rola, para que os botões de camadas continuem acessíveis.
- **Histórico de status**: a reinicialização diária do servidor não marca mais um dia como degradado ou fora do ar, inclusive dias já registrados.
- **Gráficos**: os painéis da equipe e as últimas 24 horas do bot usam o mesmo gráfico suave do portal.
- **Cassino**: as mesas usam os mesmos cartões e cantos arredondados do restante do site.
- **Espaçamento e números**: a vitrine da temporada não encosta mais nos cartões abaixo dela, e o tempo de atividade do serviço no painel de administração mostra 100% em vez de 1.00%.

### Fixes

- **Página de status**: quedas de cinco minutos ou menos não contam mais contra o tempo de atividade nem são listadas, já que muitas vezes são apenas uma verificação lenta. Vale também para dias já registrados.
- **Layout**: espaço entre os botões Plan e Compare no mercado, um rodapé que não fica mais colado na borda no computador e um registro de auditoria que não rola mais para os lados em celulares.
- **Egg do Pterodactyl**: as atualizações agora renovam o egg do painel do Pterodactyl quando a descrição dele não tem número de versão ou tem um antigo.
- **Ao vivo agora**: cartões de transmissão com imagem de prévia, título, descrição do canal, espectadores e tempo no ar, além de outros streamers de Dune: Awakening.
- **Contagem regressiva**: a contagem regressiva de Natal agora é um relógio de placas.
- **Anúncios**: anexe até 4 imagens, GIFs ou vídeos (50 MB cada), publicados junto com o anúncio. Requer o bot 3.0.3.
- **Formulário de anúncios**: as caixas Canal e Mencionar um cargo não se sobrepõem mais.
- **Conversor de backups de base**: o que ele aprende com as suas bases agora é mantido. Ele lia a biblioteca salva de forma errada, então ficava nos 61 objetos posicionáveis e 57 peças de construção com que veio. Ele reaprende todas as bases após a atualização.
- O link de convite do Discord foi substituído pelo atual.
- As notas de versão traduzidas agora incluem o bot 3.0.2.

## [3.0.2] - 2026-12-22

### New Features

- **Um roadmap mais claro**: progresso por status em um relance, agrupamento por trimestre, status ou app, filtros mais simples e um painel de detalhes para cada item com descrição e itens relacionados.
- **Todos os itens do roadmap explicados**: todos os itens agora têm descrição e um ID estável de oito caracteres. Votos e seguimentos são mantidos, e o trabalho entregue na 3.0.1 aparece como Released.
- **Contagem regressiva de Natal**: a partir de 1º de dezembro um banner faz a contagem regressiva até a meia-noite, horário do leste dos EUA, de 25 de dezembro. Ele pode ser reduzido e leva ao calendário do advento.
- **Uma surpresa de Natal**: em 25 de dezembro o banner oferece um presente para desembrulhar, com uma mensagem de agradecimento e um cartão de lembrança. Não dá nenhuma recompensa no jogo.
- **O Papai Noel pega novas rotas**: o trenó agora também aparece em celulares, chega de lugares diferentes por caminhos diferentes, voa acima de tudo sem bloquear cliques e às vezes tem um duende espiando.
- **Luzes que piscam uma a uma**: cada luz nos pinheiros dos cantos agora pisca sozinha.
- **Listas de tarefas da guilda**: o líder da guilda cria listas compartilhadas, e qualquer membro pode marcar os itens.
- **Tickets no painel**: a equipe lê e responde tickets de suporte em Moderação → Tickets, assume, libera, fecha e reabre, e vê novas mensagens sem atualizar a página. As transcrições fechadas agora parecem uma conversa do Discord.
- **Alertas de requisições com falha**: o dono recebe uma mensagem direta e o quadro de status mostra um aviso quando a proporção de requisições com falha aumenta.
- **Adiar um tipo de DM**: segure um tipo de DM do bot por uma semana pelo `/notify`.
- **Alertas agrupados**: a caixa de entrada pode agrupar alertas relacionados por categoria.
- **Exportação da guilda**: baixe a lista de membros e os registros da sua guilda como um arquivo JSON em My Guild.
- **Mural de trabalhos**: publique contratos e encomendas de fabricação, ou aceite um, pela nova página Trabalhos ou por `/job` no Discord.
- **Relatório semanal do dono**: os donos recebem uma mensagem às segundas sobre a saúde do painel e o uso de recursos.
- **Recordes e aniversários**: o hall da fama mostra recordes semanais, e cada aniversário é marcado.
- **Anúncios e prêmios da comunidade**: um mural de notícias e votação dos membros para os prêmios de fim de ano.
- **Destaques, rivalidades e casos de treino**: destaque membros, pontue rivalidades amistosas e treine novos moderadores com denúncias fictícias.
- **Evidências de casos**: moderadores podem adicionar evidências a um caso aberto.
- **Taxas e atividade da guilda**: registre quem pagou este mês e veja as inscrições em operações por membro.
- **Builds, empréstimos, torneios e clipes**: quatro novas páginas da comunidade, compartilhadas com o Discord.
- **Conquistas do jogo**: o bot pode mostrar a um membro suas incursões em masmorras e níveis de especialização.
- **Sua semana**: uma página com o que você concluiu e o que está por vir.
- **Publicações de lista de guildas**: o bot pode manter a lista de membros de cada guilda publicada em um canal do Discord.
- **Relatório de recursos**: o bot pode registrar o uso de memória, processador e disco para planejar a hospedagem.
- **Recapitulação da temporada**: seu nível, pontos e recompensas quando uma temporada termina.
- **`/unwrapped`**: o bot pode mostrar a um membro o ano dele.
- **Ao vivo agora**: veja quais membros da comunidade estão ao vivo na Twitch.
- **Avaliações de bases**: os membros avaliam bases compartilhadas de uma a cinco estrelas.
- **Galeria de eventos**: as imagens de eventos aprovadas em um só lugar.
- **Manutenção de bases**: os oficiais da guilda veem quais bases dos membros estão com pouca energia.
- **Lembretes de tarefas**: ative na página Tasks para receber como mensagens no Discord as tarefas com prazo e o progresso das suas metas.
- **Ranking de temporada nas corridas**: os top dez semanais de cada mês somam em uma tabela de temporada.
- **Seus registros financeiros**: Dados pessoais agora permite baixar seus registros do banco e do cassino.
- **Cobertura de traduções**: `npm run translations:coverage` lista os textos de páginas que nenhum idioma consegue traduzir ainda.
- **Selo de não lidas**: o ícone do app instalado mostra que você tem notificações não lidas.
- **Contagem regressiva de Ano-Novo**: a partir de 26 de dezembro, uma contagem regressiva até a meia-noite no horário de Nova York fica abaixo da barra superior.
- **Meta de economia**: defina sua própria meta de Solari na página Banco e acompanhe o progresso.
- **O que mudou**: a página Changelog indica as versões lançadas desde a sua última visita.
- **Jogadores na cidade**: a página Service status mostra quantos jogadores estão em Arrakeen e em Harko Village.
- **Progresso da jornada**: a aba Journey mostra quanto da história, contratos, códex e tutoriais você concluiu.
- **Pontos quentes de PvP e exploradores**: veja onde os jogadores mais lutam e quem mais descobriu, quando um login somente leitura do banco de dados do jogo está configurado.
- **Estimativa de surgimento de especiaria**: o painel de especiaria mostra com que frequência, aproximadamente, novos campos do Deep Desert apareceram, marcado como estimativa.
- **Modo de demonstração**: `npm run demo` abre o painel com dados de exemplo, isolado de todos os serviços reais.
- **Metas sugeridas**: a página Conquistas mostra os marcos dos quais você está mais perto.
- **Seus recordes nas corridas**: a página Conquistas mostra sua melhor pontuação, melhor colocação e semanas classificado.
- **Estatísticas do cassino**: rodadas, vitórias, valor apostado e maior ganho, por jogo, na página de histórico do cassino.
- **Índice de preços em Solari**: a página Mercado mostra em gráfico como os preços se movem como um todo.
- **Itens mais procurados**: a página Mercado mostra quais itens mais membros estão observando.
- **Selos de conquistas** podem ser adicionados ao seu cartão de jogador.
- **Relatório semanal de guerras de guildas** no Discord às segundas. Requer o bot 3.0.2.
- **Exporte e importe as configurações do bot** na página Bot.
- **Mais rápido em celulares**: atalhos de Mercado e Banco no app instalado e controles de mapa maiores em telas de toque.
- **Novos guias**: como montar uma nova comunidade, um guia do dono e uma lista gerada das rotas da API.

## [3.0.1] - 2026-12-21

### Novos recursos

- **Unwrapped em vídeo**: o seu ano é reproduzido como vídeo no seu próprio navegador, com tempo de jogo, veículos, meses no banco, recordes e tipo de jogador.
- **Som e compartilhamento do Unwrapped**: uma trilha sonora que você pode desligar e um link de compartilhamento que você pode encerrar a qualquer momento.
- **Cenário de Natal**: as árvores iluminadas ficam à frente da página com a neve à frente delas, e o gorro do Papai Noel fica sobre o logo.
- Cartões mais fáceis de ler: os cartões do portal e das bases não cortam mais texto, o cartão de jornada mostra barras de progresso e a vitrine da temporada está compacta.
- Corrigido o erro "Discord adapter request failed" nas recompensas de temporada: o resgate agora envia seus cargos do Discord ao servidor do jogo.
- O Unwrapped agora é uma história: abra um cartão lacrado e os cartões passam sozinhos, com botão de pausa e toque para avançar, com novos cartões de tempo de jogo, reputação e resumo.
- As classificações de Processed Ice, construtores e tempo de jogo mostram o top dez em barras, e a página do banco mostra em gráfico os Solaris movimentados nos últimos 14 dias.
- O botão flutuante do Ko-fi foi removido (o botão da barra superior o substitui), Plan e Compare não são mais cortados no mercado em celulares, e o calendário funciona com os dias de Nova York.
- O roadmap agora é mantido em um arquivo de dados no painel em vez de issues do GitHub.
- A barra superior no computador agora é uma barra sólida ao longo da página que fica no topo enquanto você rola.
- Natal: a neve que se acumula na parte de baixo da tela agora fica à frente dos cartões.
- Todos os horários do site agora seguem o fuso de Nova York (ET), incluindo totais diários de economia, preços e tempo de atividade, filtros de data da auditoria e eventos recorrentes.
- **Histórico do banco no Discord**: `/bank history` lista seus depósitos e retiradas anteriores, dez por página. Requer o bot 3.0.1.
- **Suas recompensas no Discord**: `/bounty mine` mostra as recompensas que você publicou e como cada uma terminou. Requer o bot 3.0.1.
- **Duelos no Discord**: `/duel` decide um cara ou coroa ou um lance de dados entre dois membros com apostas iguais do banco de jogador, sem taxa. Requer o bot 3.0.1, o banco e o jogo com Solaris.
- **Relatório diário do mercado**: o bot pode publicar uma vez por dia as maiores altas e quedas de preço. Requer o bot 3.0.1.
- **Mais Natal no site**: pinheiros iluminados no canto, o trenó do Papai Noel de vez em quando, um gorro no nome da barra lateral e uma contagem regressiva no Portal.

### Correções

- **Atualizações do egg do Pterodactyl**: o egg do painel do Pterodactyl agora se atualiza para a versão instalada após uma atualização automática, como o do bot. Reinicie o servidor uma vez depois de atualizar para a 3.0.1.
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

## [2.0.46] - 2026-12-15

### Improvements

- **Passe de temporada redesenhado como passe de batalha**: a página **Passe de temporada** agora parece uma verdadeira trilha de recompensas. Um selo de nível, uma barra de XP mais grossa e uma prévia da próxima recompensa ficam ao lado do banner da temporada. A trilha tem um trilho de progresso com um nó numerado para cada nível, preenchido até onde você está, e abre na primeira recompensa que espera por você (ou no seu nível atual), com um botão **Ir para o seu nível** para voltar ali. Os cartões de recompensa estão maiores, com estados claros de resgatada (marca verde), pronta para resgatar (dourado brilhante) e bloqueada (cadeado, arte esmaecida), e a cada dez níveis há um cartão mais largo de **Recompensa de marco**. Os capítulos de níveis (Níveis 1–10 e assim por diante) mostram quanto você avançou em cada um. **Resgatar todas as disponíveis** agora fica na própria trilha, em vez de uma barra de largura total mais abaixo, a nota de progresso automático é uma faixa fina, e uma temporada com uma única categoria de objetivos a mostra como um cartão largo em vez de um bloco solitário em uma linha vazia. As páginas de temporada mantêm o visual escuro em todos os temas.

### Fixes

- **Resgatar tudo não fica mais dizendo que há recompensas prontas**: depois que **Resgatar todas as disponíveis** entregava tudo, o passe de temporada ainda podia dizer "1 recompensa pronta para resgatar". A página abre na lista de temporadas, que deixava de fora o estado de entrega de cada recompensa, então toda recompensa desbloqueada com itens no jogo contava como não resgatada para sempre. A lista agora o inclui, então a contagem cai assim que as recompensas são entregues, e um cartão só mostra **Resgatada** quando a entrega no jogo é confirmada. Quando Resgatar tudo para antes do fim (por exemplo porque você ainda está conectado ao jogo ou o servidor do jogo não respondeu), agora mostra esse motivo em vez de "Claim All finished".

## [2.0.45] - 2026-12-15

### Fixes

- **A sincronização do progresso da temporada não pausa mais por uma página de proxy**: atrás do Cloudflare ou Nginx, a sincronização automática podia parar com "The dashboard answered with a web page instead of season data (HTTP 502)". O painel fechava conexões ociosas após 5 segundos, enquanto o Cloudflare continua reutilizando-as por até 15 minutos, então uma requisição de sincronização podia cair em uma conexão que estava sendo fechada, e o Cloudflare não repete esse tipo de requisição. O painel agora mantém conexões ociosas abertas por mais tempo do que o Cloudflare e o Nginx as reutilizam, e a página da temporada tenta de novo uma sincronização com falha uma vez após 3 segundos antes de mostrar uma mensagem de pausa.
- **A sincronização do progresso da temporada funciona para personagens veteranos**: a sincronização guardava todos os nós de jornada que um personagem já tinha visto, então um personagem com milhares de entradas concluídas de códex, contratos ou história estourava o limite de tamanho do registro de acompanhamento, e toda sincronização falhava. Agora só são guardados os nós que ainda podem contar (os recém-concluídos e os não concluídos). Um grupo de jornada que o jogo não informa, ou um nó que o painel não consegue ler, é ignorado em vez de fazer toda a sincronização falhar.
- **Erros de temporada mostram o motivo real**: problemas nos dados do jogo eram respondidos com HTTP 502, que o Cloudflare substitui por sua própria página de erro, então a página da temporada só podia dizer que recebeu "a web page instead of season data". Eles agora usam status que o Cloudflare deixa passar (422 e 424), então o motivo real aparece, e a página continua tentando no ritmo normal.
- **Motivo claro quando a atualização do egg não consegue entrar no Pterodactyl**: a atualização automática do egg pela área de administração do painel do Pterodactyl registrava "the panel refused the admin sign-in (500); check the admin user and password" fosse qual fosse o problema. Um 500 é uma falha do painel do Pterodactyl, não uma senha errada: o Pterodactyl 1.x responde assim quando o reCAPTCHA está ativado, o que é o padrão. O atualizador agora lê a página de login e, quando o reCAPTCHA está ativado, para antes de enviar a senha e orienta desativá-lo em **Admin → Settings → Advanced**. Outras falhas são nomeadas pelo que são: usuário ou senha errados, sessão recusada, limite de taxa ou um erro de servidor do painel do Pterodactyl (com o tipo de erro dele), que não diz nada sobre a senha.

## [2.0.44] - 2026-12-15

### Improvements

- **Barras de progresso arredondadas**: todas as barras de progresso do painel agora têm pontas totalmente arredondadas, tanto na barra quanto no preenchimento. Isso inclui as barras de Sobrevivência na página Personagem (Saúde, Hidratação, Vício em especiaria, Exaustão por calor e Frio), o progresso das conquistas, as fases da tempestade de Coriolis, as barras de nível e objetivos da temporada, as peças de construção na página de uma base e a barra de história no Unwrapped. Uma barra com leitura acima do máximo, como Saúde 260 / 205, continua parando no máximo, e os números são mostrados como o jogo os informa.
- **Controles arredondados no mapa ao vivo**: os botões, controles de zoom, painel lateral, legenda, caixa de busca, detalhes de marcadores e sobreposições do mapa ao vivo agora têm os mesmos cantos suaves do restante do painel. A visualização do mapa em tela cheia continua de ponta a ponta.
- **Formas de carregamento em vez de texto**: as abas da guilda (mural, frota, projetos, enquetes, candidaturas, disponibilidade, operações, modelos, pedidos de recursos, integração, diretório de bases e campanha do Landsraad), o banco da guilda, as configurações do cartão de jogador e as páginas de administração e do dono agora mostram cartões provisórios enquanto carregam, em vez de uma única linha "Loading…", então a página mantém o formato. Leitores de tela continuam ouvindo a mesma mensagem de carregamento. As telas de carregamento do chat ao vivo, das bases e do mercado usam o mesmo efeito de brilho.
- **Sem espaço vazio nas grades de estatísticas**: quando a página Personagem ou a de uma base tem um número ímpar de estatísticas, a última agora ocupa a linha inteira em vez de deixar uma célula cinza vazia.
- **Pequenas correções nos cantos**: a linha de destaque nos cartões de jogador agora fica dentro dos cantos arredondados, e as células e a legenda do mapa de calor de atividade usam cantos mais suaves.
- **Profundidade mais suave em cartões, botões e menus**: cartões e painéis ganham uma sombra em camadas com uma leve borda superior iluminada, botões e abas ficam ligeiramente elevados, menus e formulários pop-up flutuam um degrau acima, e barras de progresso e campos de texto parecem levemente afundados. As sombras pegam o tom do seu tema, então temas claros recebem sombras quentes e suaves em vez de cinzentas. O rodapé do site agora também segue o tema, para que o logo e os links continuem legíveis em temas claros.
- **Documentação atualizada**: todas as capturas de tela da galeria da documentação e do README foram refeitas a partir desta versão, com novas imagens das páginas do banco e das conquistas, e as páginas do hall da fama, dos cartões públicos de jogador e da configuração do servidor agora têm suas próprias páginas de documentação.
- **Itens concluídos do roadmap aparecem como lançados**: um item fechado como concluído no GitHub agora sempre aparece como **Released** na página do roadmap, mesmo que o antigo rótulo **Planned** ou **Testing** tenha ficado nele.
- **Registro da entrada em operação do banco de jogador**: a lista de verificação do banco agora registra quando ele abriu no servidor ao vivo e continua como lista de verificação para qualquer servidor novo.

## [2.0.43] - 2026-12-14

### New Features

- **Edite as regras da comunidade no painel**: os administradores ganham uma nova página **Livro de regras** em Admin. Ela reúne a introdução, cada seção e regra numerada, as etapas de aplicação, as infrações que levam direto ao banimento permanente e as palavras finais, e começa com as regras que o bot do Discord publica hoje. Ao salvar, mostra o que muda em termos de números de regra (como **Regra 3.2 alterada** ou **Regra 8.6 adicionada**), pede confirmação antes que qualquer regra receba um número novo, exige a verificação extra de admin e é registrada no log de auditoria. O bot do Discord reconstrói sua publicação de regras a cada versão salva, geralmente em até 15 segundos. Requer o bot do Discord 2.0.32.
- **Histórico do livro de regras**: cada salvamento guarda uma versão com quem salvou, quando e quais regras mudaram. As 30 mais novas são listadas na página, e qualquer uma delas pode ser carregada de volta no editor.
- **Avisos de mudança de regras**: marque **Post a change notice in the Discord rules channel** e escreva o que os membros devem saber. O bot publica o aviso uma vez abaixo das regras, com os números das regras alteradas, e remove o aviso anterior.
- **Botões de link nos anúncios do bot**: a aba **Anúncios** da página **Discord bot** tem uma nova seção **Botões de link**. Adicione até cinco botões, cada um com seu texto e um link `https://`, e o bot os publica como botões clicáveis em uma fileira abaixo do anúncio, então uma publicação não precisa mais de um link cru colado no texto. Anúncios sem botões continuam como antes. Requer o bot do Discord 2.0.32; um bot mais antigo publica o anúncio sem os botões.
- **Botão Traduzir nos anúncios do bot**: os anúncios enviados pela aba **Anúncios** agora terminam com um botão **Traduzir**. Qualquer membro que o clique recebe uma cópia privada do anúncio no idioma do próprio Discord, traduzida pelo modelo de IA do bot do Discord, e cada idioma é traduzido uma única vez, não importa quantos membros cliquem. Desmarque **Adicionar um botão Traduzir** no formulário para deixá-lo de fora. Seu rótulo ocupa 33 dos 3.500 caracteres da mensagem enquanto está ativado. Requer o bot do Discord 2.0.32.

### Improvements

- **O contrato da API do bot é verificado em todo pull request**: um novo workflow Bot API Contract executa o teste de contrato da API do bot feito pelo painel e o teste de contrato do próprio bot do Discord contra os exemplos compartilhados em `tests/fixtures/bot-api/` em todo pull request e em pushes para `main`. O bot é testado na sua branch `main`, ou no head de um pull request aberto do bot que traga os mesmos exemplos, então uma mudança na requisição ou resposta de uma rota do bot que o bot não consiga tratar agora falha no painel e no bot. Os dois testes terminam em cerca de um minuto, e a verificação fica fora do bloqueio obrigatório de merge, para que uma mudança aguardando no repositório do bot nunca bloqueie pull requests sem relação.

### Upgrade Notes

- Nada muda no Discord até um administrador salvar o livro de regras pela primeira vez; até lá o bot continua publicando suas regras embutidas. Um bot mais antigo também mantém suas regras embutidas. Sem novas configurações em nenhum dos lados.

## [2.0.42] - 2026-12-14

### New Features

- **Planos do roadmap por mês**: os itens do roadmap agora podem ter um mês planejado, mostrado em cada cartão (como **jan. de 2027**). Um novo filtro **Mês previsto** mostra um mês ou um trimestre inteiro, e os itens planejados são listados em ordem de mês, para que o plano do 1º trimestre de 2027 comece por janeiro. Um mês planejado é um plano, não uma promessa.
- **Página do roadmap redesenhada**: o roadmap agora foi feito para um ano de planos. Blocos no topo mostram cada trimestre (e o trabalho lançado antes do planejamento trimestral) com a quantidade de itens e uma barra de progresso; clique em um para abrir aquele trimestre, agrupado por mês. Cada trimestre é uma seção recolhível que mostra os primeiros itens com **Mostrar mais**, então a página não vira mais uma longa parede de cartões. Uma visualização compacta em **Lista** é o padrão, com a visualização em **Cartões** a um clique. Novos filtros de app, área e tipo se juntam ao de status (agora botões rápidos com contagens), prioridade e mês previsto, ordenação por ordem do plano, mais votados ou atualizados recentemente, e um botão **Limpar filtros**. Os filtros ficam no link da página, então **Copiar link desta visualização** compartilha exatamente o que você vê. Texto maior e com mais contraste, e um layout para celular que não espreme mais três colunas. Seguir e votar funcionam como antes.
- **Roadmaps maiores**: o roadmap agora lê até 500 itens por repositório em vez dos 100 atualizados mais recentemente, então itens antigos não somem mais de um plano longo.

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
- **Conquistas do jogo**: o bot pode mostrar a um membro suas incursões em masmorras e níveis de especialização.
- **Sua semana**: uma página com o que você concluiu e o que está por vir.
- **Publicações de lista de guildas**: o bot pode manter a lista de membros de cada guilda publicada em um canal do Discord.
- **Relatório de recursos**: o bot pode registrar o uso de memória, processador e disco para planejar a hospedagem.
- **Recapitulação da temporada**: seu nível, pontos e recompensas quando uma temporada termina.
- **`/unwrapped`**: o bot pode mostrar a um membro o ano dele.
- **Ao vivo agora**: veja quais membros da comunidade estão ao vivo na Twitch.
- **Avaliações de bases**: os membros avaliam bases compartilhadas de uma a cinco estrelas.
- **Galeria de eventos**: as imagens de eventos aprovadas em um só lugar.
- **O cuidado das bases se verifica sozinho**: você não precisa mais abrir **Base upkeep** para mantê-lo atualizado. O painel verifica sozinho a água e o tempo de gerador das bases de cada membro logado a cada 30 minutos, mais ou menos, então a caixa de cuidados está pronta assim que você abre (aperte **Refresh readings** para uma leitura imediata), e o gráfico do histórico de água também se preenche entre as visitas. Se a água ou o tempo de gerador de uma base cair até seu nível de alerta (10% de água e 24 horas de gerador, ou seus próprios níveis em **Base plans**), o bot do Discord manda uma DM dizendo qual base precisa de água ou combustível e quando o gerador deve acabar, e mais uma se ficar crítico. Nada se repete até a base ser reabastecida. Desmarque **Send me a Discord DM when water or generator runtime gets low** na caixa de cuidados para desligar as DMs.
- **Alertas de preço do mercado por DM no Discord**: os alertas de preço da lista de observação do **Market planner** não esperam mais você conferir os anúncios. O painel verifica a cada 10 minutos, mais ou menos, o menor preço pedido de cada item observado, e quando ele cai até seu alerta baixo ou sobe até seu alerta alto, o bot do Discord manda uma DM com o item, o preço e seu alerta. Cada cruzamento envia uma DM (o preço precisa voltar para dentro da sua faixa antes do próximo) e o tempo de espera da observação continua valendo. Desmarque **Send me a Discord DM when a watched price crosses my alert** na lista de observação para desligá-los.
- **Conquistas do jogo**: o bot pode mostrar a um membro suas incursões em masmorras e níveis de especialização.
- **Sua semana**: uma página com o que você concluiu e o que está por vir.
- **Publicações de lista de guildas**: o bot pode manter a lista de membros de cada guilda publicada em um canal do Discord.
- **Relatório de recursos**: o bot pode registrar o uso de memória, processador e disco para planejar a hospedagem.
- **Recapitulação da temporada**: seu nível, pontos e recompensas quando uma temporada termina.
- **`/unwrapped`**: o bot pode mostrar a um membro o ano dele.
- **Ao vivo agora**: veja quais membros da comunidade estão ao vivo na Twitch.
- **Avaliações de bases**: os membros avaliam bases compartilhadas de uma a cinco estrelas.
- **Galeria de eventos**: as imagens de eventos aprovadas em um só lugar.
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

## [2.0.12] - 2026-12-02

### New Features

- **O painel inteiro em alemão e francês**: o texto dentro de todas as páginas de recursos (tabelas, formulários, cartões, filtros, botões e mensagens) agora segue o idioma que você escolhe no rodapé, não só os títulos das páginas. Seu navegador baixa apenas o idioma que você está lendo.
- **Tags no roadmap**: cada item do roadmap agora mostra se é um recurso, uma melhoria ou uma correção de bug, e qual é a prioridade (alta, média ou baixa) até ser lançado. Um novo filtro **Prioridade** fica ao lado dos filtros de status e categoria, e o trabalho em andamento recebe o rótulo **Em andamento**.

### Fixes

- **Gráfico de atividade de jogadores mais suave**: a linha de ritmo do servidor na Visão geral não se quebra mais em picos e emendas quando uma leitura é perdida por alguns minutos. Lacunas curtas são preenchidas e a linha é levemente suavizada, enquanto a legenda continua mostrando o pico real.
- **Atividade por dia e hora**: as caixas de "Atividade por hora" agora são uma grade semanal da média de jogadores online por dia da semana e hora no seu fuso, sombreada de calmo a movimentado, com os horários de maior e menor movimento destacados. Horas sem leituras são marcadas em vez de mostrar "No data, 0 samples".
- **Página Service status mais curta**: cada reinicialização aparece em uma linha com uma duração simples como "4 min 11 s", um resumo de reinicializações, falhas e duração típica, e as reinicializações antigas recolhidas. A linha do tempo de saúde e reinicializações também está compacta, dez itens por vez com **Mostrar mais**.

### Upgrade Notes

- Nada para configurar. As novas tags do roadmap vêm dos rótulos do GitHub `priority: high|medium|low` e `type: feature|improvement|bug` e aparecem logo após a atualização.

## [2.0.11] - 2026-12-02

### Security

- **Nosso próprio login**: o painel não depende mais do beta do Auth.js. Entrar com o Discord agora usa o código do próprio painel com um state de uso único vinculado ao navegador e PKCE, então um link de login não pode ser reutilizado nem iniciado em outro navegador. Cada login recebe uma sessão totalmente nova, e sair só funciona a partir do próprio painel. Você continua conectado durante a atualização: as sessões existentes continuam funcionando.

### Upgrade Notes

- Nada para mudar: o endereço de redirecionamento do Discord continua `<APP_URL>/api/auth/callback/discord`, e `AUTH_SECRET` é usado como antes. Um login que estava no meio da tela do Discord durante a atualização precisa ser iniciado novamente.

## [2.0.10] - 2026-12-02

### New Features

- **Mais do painel em alemão e francês**: o título e a introdução de todas as páginas, a página inicial, a página de login, as páginas de erro e de "página não encontrada" e mensagens compartilhadas como **Tentar novamente** agora seguem o idioma escolhido no rodapé. O texto dentro das páginas de recursos (tabelas, formulários e cartões) ainda está em inglês por enquanto.
- **Siga seu personagem ao vivo no mapa**: com `CONSOLE_REALTIME_STREAM=true`, o mapa segue o seu personagem a partir do fluxo em tempo real do console, cerca de cinco vezes por segundo, em vez de verificar a cada três segundos. O painel mantém um único fluxo com o console para todos, envia a cada membro apenas a própria posição, verifica de novo sua sessão e o vínculo do personagem a cada 30 segundos e volta às atualizações normais de três segundos quando o fluxo não está disponível. Requer uma chave do console com leitura de Realtime Data e Players.
- **Objetivos de temporada de reputação de facção**: com `SEASON_REPUTATION_OBJECTIVES=true`, os planos automáticos de temporada podem incluir "Ganhar nova reputação de facção", na categoria Facção. Ele só é oferecido quando o console confirma que a reputação pertence ao seu personagem vinculado, e só conta a reputação ganha depois que o acompanhamento começa.
- **Levantamento do chat de guilda e de grupo**: `npm run chat:survey` escuta o feed de chat do jogo por alguns minutos e informa como as mensagens de guilda e de grupo são roteadas e estruturadas, sem registrar nenhum texto, nome ou ID. Compartilhar esse relatório é o próximo passo para mostrar o chat de guilda e de grupo no Chat ao vivo.

### Upgrade Notes

- Tudo o que é novo fica desativado até você ativar: `CONSOLE_REALTIME_STREAM` e `SEASON_REPUTATION_OBJECTIVES` têm padrão `false`. As mudanças de idioma não precisam de configuração.

## [2.0.9] - 2026-12-01

### New Features

- **Uma área de administrador**: dê acesso de administrador a um ou mais cargos do Discord com `ADMINISTRATOR_DISCORD_ROLE_IDS`, e esses membros podem abrir `/admin` (pelo endereço; não está no menu). O acesso é verificado de novo com o Discord em cada página e ação, então retirar o cargo o remove na hora. Qualquer coisa que altere dados exige primeiro um login recente ou, depois que um administrador ativar, um código de um app autenticador (com dez códigos de recuperação de uso único). Defina `ADMIN_REQUIRE_TWO_STEP=true` para tornar o código do app obrigatório. Cada passo fica no log de auditoria.
- **Corrija transferências de Solaris travadas**: os administradores veem todo depósito ou saque de cassino não concluído em `/admin/transfers` e podem resolver um cujo resultado é desconhecido como **concluído** ou **com falha** depois de conferir os Solaris do jogador no console, com um motivo obrigatório. Os Solaris de um saque com falha voltam para a carteira. Nada é enviado ao jogo, e uma transferência nunca pode ser resolvida duas vezes.
- **Uma visão geral de saúde e métricas mais completas**: `/admin/health` mostra de relance taxas de requisições e erros por página, tempos de resposta do console e do Redis, tarefas em segundo plano e caches. `/api/metrics` agora também informa requisições e latência por rota, chamadas ao console, tempos de comandos do Redis e execuções de tarefas.
- **Backups agendados do Redis**: defina `REDIS_BACKUP_DIR` e o painel grava todo dia um backup compactado e com checksum do seu Redis (`REDIS_BACKUP_INTERVAL_HOURS`, mantendo `REDIS_BACKUP_RETENTION`, padrão 14). Sessões, caches e outros dados de curta duração ficam de fora. `npm run redis:backup` cria, lista, verifica e restaura backups (primeiro uma simulação; ele só adiciona chaves ausentes, a menos que você informe `--replace`). O status e os arquivos ficam em `/admin/backups`.
- **Anúncios de bases podem expirar, ser denunciados e moderados**: defina `MARKETPLACE_LISTING_DAYS` e os anúncios saem do catálogo essa quantidade de dias após serem publicados ou renovados; os donos recebem um lembrete na caixa de entrada uma semana antes, e **Renovar anúncio** o coloca de volta. Qualquer membro pode **Denunciar anúncio**, o que abre um caso de moderação, e moderadores e administradores podem **Ocultar**, **Remover** ou **Restaurar** um anúncio em `/moderation/marketplace` com um motivo que o dono vê.
- **Siga itens do roadmap**: clique em **Seguir** em um item no `/roadmap` e você recebe um alerta na caixa de entrada quando o status dele mudar, por exemplo para Testing ou Released.
- **A carteira de Solaris atualiza ao vivo em todos os dispositivos**: uma aposta, pagamento, transferência ou recarga agora atualiza o saldo em todas as abas abertas do cassino, em qualquer dispositivo em que você esteja conectado, em instantes. Só é enviado um sinal de "algo mudou"; cada aba recarrega o próprio saldo.
- **Notificações do dispositivo**: ative **Notificações do dispositivo** nas configurações da caixa de entrada e os novos alertas aparecem como notificações do sistema naquele celular ou computador, mesmo com o painel fechado. Segue suas categorias silenciadas, intervalos e horários de silêncio, informa apenas qual categoria tem novidade (nunca os detalhes) e para quando aquele dispositivo sai da conta. O operador do servidor ativa uma vez com `npm run push:keys`.
- **Pesquise todo o Chat ao vivo e silencie em todos os navegadores**: **Pesquisar todo o histórico** encontra mensagens por nome ou texto em tudo o que o painel ainda guarda daquele mapa, 50 por vez, voltando no tempo. Os remetentes silenciados agora são salvos na sua conta, então a lista acompanha você em todos os navegadores, e o servidor os deixa fora do histórico, da busca e do feed ao vivo.
- **Lembretes no Discord para operações, enquetes e eventos da guilda**: os líderes de guilda os ativam em **Operações → Lembretes no Discord**: até três lembretes antes de cada operação (por DM para todos os inscritos, ou publicados em um canal mencionando-os), avisos quando o horário ou ponto de encontro muda ou a operação é cancelada, e abertura e fechamento de enquetes. Os membros inscritos em um evento da comunidade recebem uma DM antes do início (`EVENT_REMINDER_MINUTES`, padrão 60 e 10 minutos). O bot Arrakis os envia; o painel nunca contata o Discord diretamente.
- **Planos de temporada mais variados**: os objetivos automáticos de temporada agora lembram suas três últimas temporadas, para que os mesmos tipos apareçam menos, e as metas crescem um pouco quando você concluiu a maior parte do plano da temporada anterior ou diminuem quando concluiu pouco.
- **Seu marcador no mapa desliza**: o marcador do seu personagem no mapa ao vivo agora se move suavemente entre leituras de posição em vez de saltar, e ainda vai direto para o local depois de um teletransporte, uma mudança de mundo ou quando você prefere movimento reduzido.
- **As versões são verificadas antes de serem instaladas**: o instalador e o atualizador automático agora confirmam, a partir do registro assinado de procedência de build do GitHub, que um arquivo de versão foi gerado pelo workflow de release deste repositório na `main` antes de instalá-lo, além da verificação de checksum. Uma versão sem um registro assinado correspondente é recusada. Defina `AUTO_UPDATE_ATTESTATION=off` apenas se o seu servidor não conseguir acessar a API do GitHub.
- **Alemão e francês**: escolha **Deutsch** ou **Français** no novo menu **Idioma** no rodapé. A navegação, os menus e o rodapé são traduzidos, e o painel guarda a escolha na sua conta. Sem uma escolha, segue o idioma do navegador. As páginas de recursos ainda estão em inglês por enquanto.

### Fixes

- **O gráfico de atividade de jogadores agora é suave**: o gráfico "Ritmo do servidor" no portal não parece mais um código de barras cheio de picos. As leituras são agrupadas em médias de 15 minutos e desenhadas como uma curva suave com preenchimento leve e linhas-guia discretas. A curva nunca passa acima nem abaixo das leituras que atravessa, lacunas na coleta continuam aparecendo como interrupções, e **Pico** continua mostrando a maior leitura individual.

### Upgrade Notes

- Tudo o que é novo fica desativado ou inofensivo até você configurar. Configurações opcionais: `ADMINISTRATOR_DISCORD_ROLE_IDS` e `ADMIN_REQUIRE_TWO_STEP` para a área de administração, `REDIS_BACKUP_DIR` (mais `REDIS_BACKUP_INTERVAL_HOURS` e `REDIS_BACKUP_RETENTION`) para backups, `MARKETPLACE_LISTING_DAYS` para a expiração de anúncios e `EVENT_REMINDER_MINUTES` para lembretes de eventos (`0` os desativa).
- Notificações do dispositivo: execute `npm run push:keys` uma vez e defina `WEB_PUSH_PUBLIC_KEY`, `WEB_PUSH_PRIVATE_KEY` (mantenha em segredo) e `WEB_PUSH_SUBJECT` (um contato `mailto:` ou `https:`) exibidos. `APP_URL` precisa ser o endereço HTTPS público.
- Os lembretes no Discord requerem o bot 2.0.9 ou posterior com `DASHBOARD_URL` e `DASHBOARD_API_TOKEN` (o `BOT_API_TOKEN` do painel) definidos.
- A procedência do build é verificada a partir desta versão (`AUTO_UPDATE_ATTESTATION=check`, o padrão). O atualizador e o instalador precisam acessar `api.github.com`, o que já fazem para encontrar versões.

## [2.0.7] - 2026-11-28

### New Features

- **Links do painel ficam melhores no Discord**: publicar um link do painel no Discord agora mostra um cartão de verdade em vez da prévia simples: o título e o logo do Arrakis Control, uma descrição curta, o que você pode fazer (mapas ao vivo em 3D, suas bases, um único espaço de trabalho) e botões **Sign in**, **Open the map** e **What's new**. Usa as novas prévias de link com componentes do Discord, e o que não conseguir mostrá-las continua exibindo a prévia normal.
- **Métricas para operadores de servidor**: defina `METRICS_TOKEN` e aponte o Prometheus (ou qualquer coletor) para `/api/metrics` para acompanhar a memória, o tempo de atividade, o atraso do event loop do painel e o desempenho do cache compartilhado. Fica desativado até você definir o token, exige esse token em toda requisição e nunca inclui dados de membros. Veja `docs/administration/monitoring.md`.
- **Vote no roadmap**: os membros conectados agora podem votar nos itens planejados e em andamento no `/roadmap` (um voto cada, clique de novo para retirar), e todos veem quantos votos cada item tem, ficando claro o que a comunidade mais quer. Quem votou nunca é mostrado.
- **Instale o painel como um app**: Chrome, Edge e Android agora podem instalar o Arrakis Control pela barra de endereços ou pelo menu (**Instalar app** / **Adicionar à tela inicial**), e o Safari no iPhone com **Compartilhar → Adicionar à Tela de Início**. Ele abre em sua própria janela com o ícone de Arrakis e tem atalhos para o mapa ao vivo, a caixa de entrada e as novidades. Nada é salvo para uso offline, então precisa de conexão como o site.
- **Pesquisar e silenciar no Chat ao vivo**: pesquise as mensagens carregadas por nome ou texto e silencie um remetente para ocultar as mensagens dele neste navegador (reative quando quiser em **Silenciados**). Silenciar muda apenas o que você vê: nada é excluído e os outros membros continuam vendo tudo.
- **Sua carteira de Solaris fica sincronizada entre abas**: uma aposta, pagamento, transferência ou recarga em uma aba agora atualiza na hora o saldo nas outras abas abertas do mesmo navegador, em vez de esperar você voltar a elas. Só um sinal de "algo mudou" passa entre as abas; cada aba recarrega o próprio saldo do servidor. Outros dispositivos ainda atualizam quando você os abre.
- **Versões assinadas que você pode verificar**: toda versão a partir da 2.0.7 traz uma atestação assinada de procedência de build para o arquivo, o manifesto e o egg, para você confirmar que um download veio do workflow de release deste repositório com `gh attestation verify <file> --repo RealXKenny/Arrakis-Control-Dashboard`. O instalador e o atualizador automático continuam usando a verificação de checksum por enquanto.
- **O Redis Cluster é testado a cada mudança**: a suíte completa de integração com Redis agora também roda contra um Redis Cluster de seis nós em todo pull request e precisa passar antes de uma versão, com a imagem do Redis fixada em uma versão exata. Implantações em cluster têm a mesma cobertura de um único servidor Redis.

### Fixes

- **O console volta a ser limpo na inicialização e se parece com o do bot**: o painel agora limpa o console e mostra primeiro o banner do Arrakis Control, exatamente como o bot, então uma reinicialização começa em uma tela limpa. Cada linha tem um horário, um nível e uma categoria colorida: as linhas do próprio painel não vêm mais embrulhadas em um segundo prefixo `NEXT` (que duplicava o horário e separava as linhas de detalhe), e o banner de inicialização do Next.js é condensado em uma única linha `STARTUP` ("Next.js 16.4.6 ready in 312ms"). Qualquer outra coisa que o Next.js imprima continua aparecendo, sob sua própria categoria `NEXT`.

### Upgrade Notes

- O cartão do Discord requer `APP_URL` definido com o endereço público do painel (já está, se o login funciona); sem ele o Discord mostra a prévia normal. O Discord mantém uma prévia por cerca de 30 minutos, então um link publicado antes da atualização pode mostrar a prévia antiga até lá.
- Opcional: defina `METRICS_TOKEN` (pelo menos 32 caracteres aleatórios) para ativar `/api/metrics`.
- Nada para configurar. Como no bot, o console só é limpo em um terminal ou contêiner do Pterodactyl, nunca quando a saída é redirecionada ou `NO_COLOR` / `LOG_COLOR=never` está definido. As linhas de atualização impressas antes da reinicialização são apagadas junto.

## [2.0.6] - 2026-11-28

### New Features

- **Veja onde você está conectado**: uma nova página **Dispositivos conectados** (Pessoal → Privacidade, e no menu da conta) lista todos os navegadores e apps conectados à sua conta, com um nome aproximado como "Firefox on Windows", quando entrou e quando foi usado pela última vez. **Sair** encerra um dispositivo que você não reconhece, e **Sair de todos os lugares** (digite `SIGN OUT EVERYWHERE` para confirmar) encerra todos os logins de uma vez, incluindo o atual. Só esse nome aproximado e os horários são guardados: nenhum endereço IP ou localização.
- **Progressão nos seus dados pessoais**: a página **Dados pessoais** agora inclui seu planejador de progressão (metas, listas de pesquisa e receitas, builds de habilidades, marcações da jornada, lista de tarefas e caderno) e seu diário de observações, para você exportá-los com o restante dos seus dados ou apagá-los. Ambos pertencem ao personagem atualmente vinculado; se não houver personagem vinculado, ou o vínculo não puder ser confirmado no momento, aparecem como indisponíveis e nada é lido nem alterado.

### Upgrade Notes

- Nada para configurar. Logins feitos antes da 2.0.6 aparecem na lista de dispositivos quando forem usados de novo; **Sair de todos os lugares** também os encerra.

## [2.0.5] - 2026-11-27

### New Features

- **Classificação semanal de Solaris com prêmios**: uma nova aba **Esta semana** em `/solaris` classifica os personagens por quantos Solaris ganharam desde segunda-feira 00:00 UTC, então todos têm uma nova chance toda semana. Funciona sozinha: o quadro é registrado a cada poucos minutos, a semana fecha automaticamente e os vencedores da semana anterior são mostrados. Defina `SOLARIS_WEEKLY_PRIZES` (por exemplo `500000,250000,100000`) para pagar prêmios aos primeiros colocados; os vencedores coletam na página com **Coletar prêmio** enquanto estão fora do jogo, usando o mesmo pagamento verificado de Solaris do cassino (nunca pago duas vezes, nunca reenviado quando o jogo não confirma). Os prêmios ficam desativados até você definir os valores.
- **Solari do banco na classificação de Solaris**: o total de um personagem agora é o Solari Credit no banco (as "Personal reserves" da página Personagem) mais as moedas Solaris que ele carrega, e a tabela mostra banco, moedas e total.

### Fixes

- **O chat de proximidade é capturado da forma como o jogo o envia**: o jogo redireciona o chat de proximidade para `chat.proximity`, e a Chat Bridge agora escuta o feed `chat.intercept` do broker por uma exchange de cabeçalhos privada que só deixa passar cópias destinadas a `chat.proximity`, então sussurros e chats de guilda e de grupo nunca chegam ao painel. O chat de proximidade aparece em um novo destino somente leitura **Proximidade (por perto)** no Chat ao vivo, cada mensagem é guardada uma vez, e o remetente vem do usuário autenticado pelo broker. Ative com `CHAT_PROXIMITY_ENABLED=true`.
- **A classificação de Solaris mostrava 0 personagens**: ela procurava um `player_id` na lista de jogadores do console, mas o console chama o id do personagem de `actor_id`, então todos os personagens eram ignorados e um quadro vazio era guardado em cache. Agora ela lê o id correto, e uma lista de jogadores sem ids utilizáveis é rejeitada em vez de ser guardada em cache como um quadro vazio.
- **Um quadro de Solaris desatualizado agora é atualizado quando você abre a página**, e a página volta a verificar a cada minuto até os novos números chegarem, em vez de ficar em uma leitura antiga.

### Upgrade Notes

- **O chat de proximidade precisa de novas permissões no RabbitMQ**: o usuário de chat precisa de configure, write e read em `arrakis-chat-filter-.*` e de read em `chat.intercept`. O comando está em "Proximity chat" em `docs/features/live-chat.md`. Sem isso, o chat do mapa continua funcionando e a ponte registra qual etapa foi recusada.
- Opcional: defina `SOLARIS_WEEKLY_PRIZES` para ativar os prêmios semanais. Pagar prêmios exige que a chave da API do console tenha acesso de escrita a jogadores e um endereço HTTPS do console, como a entrega de recompensas de temporada. A primeira semana começa a contar assim que a 2.0.5 é executada.

## [2.0.4] - 2026-11-27

### New Features

- **Chat de proximidade no Chat ao vivo**: defina `CHAT_PROXIMITY_ENABLED=true` e o chat próximo do jogo ouvido nos seus servidores de chat aparece no Chat ao vivo com um selo Proximity. É somente leitura e desativado por padrão; sussurros e chats de guilda e de grupo nunca são mostrados. Se o seu jogo envia o chat de proximidade pelo RabbitMQ ainda precisa de uma verificação ao vivo (a ponte de chat do bot registra quais tipos de chat ela vê).

### Fixes

- **O registro de alterações 2.0.3 do painel nunca foi publicado no Discord**: o bot publica as versões do painel a partir do registro de alterações publicado do painel (`docs/changelog/dashboard.md`), e a 2.0.3 ficou de fora. Ela foi adicionada agora, então o bot publica as notas da 2.0.3 assim que esta versão estiver em execução, e um teste garante que cada versão traga suas próprias notas.
- **As atualizações não ficam mais presas esperando uma linha de pronto**: o supervisor de atualização esperava para sempre pela linha de pronto de uma nova versão. Um painel que foi da 2.0.1 para a 2.0.2 (que nunca a imprimia) continuava em execução, mas parava de verificar atualizações. Uma versão que não imprimir a linha de pronto após duas vezes `AUTO_UPDATE_HEALTH_SECONDS` agora é revertida. O atualizador é compartilhado com o bot.

### Upgrade Notes

- Um painel que atualizou da 2.0.1 para a 2.0.2 pode ainda estar esperando essa linha de pronto e não estar atualizando. Reinicie o servidor do painel uma vez: ele volta à 2.0.1 e depois instala a versão mais recente.

## [2.0.3] - 2026-11-27

### New Features

- **Classificação de Solaris** (`/solaris`, em Comunidade ao lado da classificação de masmorras): personagens classificados pelos Solaris que possuem, com números em destaque (personagens classificados, Solaris em mãos, o mais rico, mediana), busca por nome e a sua posição. Os saldos vêm das rotas de jogadores do console em uma atualização a cada 10 minutos, compartilhada pelo cache Redis, nunca uma por visitante, e apenas nomes de personagens e saldos chegam ao navegador. Saldos que não puderam ser lidos são deixados de fora e contados, em vez de mostrados como zero.
- **Unwrapped** (`/unwrapped`, em Comunidade): a retrospectiva do ano em cartões deslizáveis, um conjunto para o servidor (versões lançadas, a maior versão, incursões em masmorras e a conclusão mais rápida, Solaris em posse, itens do roadmap lançados) e um para você (seus recordes de masmorra e recordes do servidor, sua posição em Solaris e, se seu diário de progressão estiver acompanhando, os níveis e a experiência que você ganhou). Usa apenas dados que o painel já guarda: um cartão sem nada por trás fica de fora em vez de mostrar zero, e números de todo o período ou do momento atual avisam isso no cartão.

### Fixes

- **As atualizações não param mais em `package-lock.json`**: o npm reescreve o lockfile sozinho (por exemplo durante uma reinstalação do egg), e o atualizador chamava isso de alteração local e se recusava a atualizar. O atualizador, compartilhado com o bot, agora sempre substitui `package-lock.json` e `npm-shrinkwrap.json` pela cópia da versão. Os arquivos que você editou continuam protegidos como antes.
- **A inicialização é detectada**: o painel nunca imprimia a linha `Arrakis Control Dashboard is listening` que a verificação de saúde do supervisor de atualização e o egg do Pterodactyl esperam, então o painel do Pterodactyl podia ficar em "Starting" e uma atualização instalada nunca era confirmada como saudável. A linha de pronto do inicializador agora diz exatamente isso.
- **Toda linha do console mantém o layout compartilhado**: as linhas de inicialização do próprio Next.js e as mensagens do inicializador (incluindo notas de migração do `.env`) são impressas no mesmo estilo sob `NEXT` e `STARTUP`, uma mensagem mais longa que o console (120 colunas no Pterodactyl) continua em linhas recuadas sob seu próprio escopo em vez de quebrar sob o horário, e escopos maiores que a coluna de 12 caracteres mostram um nome curto.

### Upgrade Notes

- Um servidor preso na 2.0.1 com `Conflict: package-lock.json` ainda executa o atualizador antigo. Exclua `package-lock.json` no Gerenciador de Arquivos do painel do Pterodactyl e reinicie uma vez; a atualização então instala a versão mais recente.

## [2.0.2] - 2026-11-27

### New Features

- **Atualizações instantâneas**: o painel e o bot agora podem instalar uma nova versão cerca de 30 segundos após a publicação, em vez de esperar a próxima verificação agendada. Adicione um webhook do GitHub para eventos de release nos dois repositórios, apontando para `/api/v2/updates/github` e assinado com `UPDATE_WEBHOOK_SECRET`; o painel verifica a assinatura e anota a nova versão, e os supervisores de atualização do painel e do bot (`AUTO_UPDATE_SIGNAL_URL`) consultam essa nota a cada `AUTO_UPDATE_SIGNAL_SECONDS`. A nota apenas antecipa uma verificação: a versão ainda é baixada do GitHub e verificada arquivo por arquivo, e o canal, a fixação, a janela de manutenção, as versões ignoradas e a reversão continuam valendo. A verificação agendada continua ativa como reserva.
- **Destaques da classificação de masmorras**: uma linha de números em destaque (masmorras com recorde, corridas contadas, conclusão mais rápida, a mais jogada) e os personagens com mais recordes do servidor.
- **Filtro por tamanho do grupo** nas abas de recordes e pessoal: solo, dupla ou grupo (3+).
- **Diferença para o recorde do servidor**: corridas recentes e melhores marcas pessoais mostram um selo "Recorde do servidor" ou o quanto estão atrás do recorde, e a aba pessoal conta os recordes do servidor que você detém.

### Fixes

- **Migrando um servidor 2.0.0 para atualizações automáticas**: uma instalação 2.0.0 não tem atualizador, e o `package.json` não tem as configurações de versão que o atualizador lê, então ela nunca poderia se atualizar sozinha. Reinstalar esse servidor pelo painel do Pterodactyl agora apenas adiciona os arquivos verificados do atualizador e `.arrakis/bootstrap.json` (as configurações de versão), não altera nenhum arquivo existente e imprime o comando de inicialização a definir. O atualizador então instala a versão mais recente na próxima inicialização, mantendo `.env`, certificados e seus próprios arquivos.

### Upgrade Notes

- Em um servidor ainda na 2.0.0: faça backup do Redis, importe o novo egg, escolha **Reinstall Server**, depois defina o comando de inicialização em **Admin → Servers → Startup** como `cd /home/container && exec node scripts/deployment/updater/supervisor.mjs` e reinicie. Importar um egg não altera o comando de inicialização de um servidor existente. Os passos estão em `docs/deployment/automatic-updates.md`.
- Servidores que já estão na 2.0.1 com o atualizador se atualizam sozinhos.
- Para ativar as atualizações instantâneas, defina `UPDATE_WEBHOOK_SECRET` (32 caracteres ou mais) no painel, adicione um webhook aos dois repositórios do GitHub com a URL de payload `https://<your dashboard>/api/v2/updates/github`, tipo de conteúdo `application/json`, o mesmo segredo e apenas o evento **Releases**, e depois defina `AUTO_UPDATE_SIGNAL_URL=https://<your dashboard>/api/v2/updates/signal` no bot. Sem isso, as atualizações mantêm a programação usual. Os passos estão em `docs/deployment/automatic-updates.md`.

## [2.0.1] - 2026-11-26

### New Features

- **Classificação de masmorras** (`/dungeons`, em Comunidade): a corrida mais rápida de cada masmorra e dificuldade, corridas recentes com filtros de masmorra e dificuldade e paginação, e suas melhores marcas pessoais do personagem vinculado. Lê apenas os endpoints documentados `/api/dungeons/leaderboard` e `/api/dungeons/runs` do console, mostra quando os dados foram atualizados pela última vez, atualiza automaticamente enquanto a página está visível e mantém a última leitura válida com um rótulo claro "Em cache" quando o console está inacessível. Membros do grupo que excluíram o personagem ficam sem nome.
- **Roadmap público** (`/roadmap`): trabalho planejado, em andamento, em testes e lançado dos dois repositórios do Arrakis Control. Só aparecem issues com o rótulo `roadmap`; qualquer coisa marcada como security, private, internal, confidential ou embargoed nunca aparece, pull requests são excluídos, e uma versão alvo ou data prevista só é mostrada quando um mantenedor a definiu no milestone da issue.
- **Atualizações automáticas para o Pterodactyl**: o egg agora inicia um supervisor de atualização que instala versões verificadas na inicialização e de forma agendada (canal estável ou de pré-lançamento, fixação de versão, intervalo, janela de manutenção opcional em UTC, token opcional somente leitura). Cada arquivo é conferido com o checksum da versão, o digest do GitHub e um novo manifesto por arquivo; a versão é montada em uma pasta temporária antes de o painel ser parado; nenhum arquivo que você alterou ou adicionou é sobrescrito, e uma versão que não inicia é revertida e ignorada.

### Improvements

- Um cache Redis central agora sustenta as leituras do console compartilhadas por todos os visitantes (camadas do mapa, contagem online, totais de jogadores, histórico de reinicializações, catálogo de itens, pontos de interesse dos hubs, recordes de masmorra e o roadmap): uma requisição externa por atualização, não importa quantas pessoas estejam vendo, atualização em segundo plano de dados antigos, últimas leituras válidas durante quedas, travas distribuídas de atualização entre instâncias, entradas versionadas e validadas e suporte a Redis Cluster. Operações sensíveis à segurança nunca usam dados em cache. Veja `docs/architecture/caching.md`.
- As leituras do Dune Console agora têm um tempo limite configurável (`DUNE_API_TIMEOUT_MS`, 20 segundos por padrão; a sondagem de status continua em no máximo 10 segundos), até duas novas tentativas com variação aleatória que respeitam `Retry-After` e um circuit breaker que falha rápido durante uma queda. Gravações nunca são repetidas.
- O aviso `Provider network failure … /api/server/status duration ms=5001` acabou: falhas individuais recuperáveis são registradas em DEBUG, uma queda prolongada gera um aviso (mais um breve resumo no máximo a cada dez minutos) e a recuperação uma linha de informação. Gravações com falha continuam gerando aviso.
- Páginas que se atualizam em segundo plano pausam enquanto a aba está oculta e não buscam mais novamente dados que o servidor já renderizou.
- O egg do Pterodactyl agora oferece todas as configurações do aplicativo (chat ao vivo, TLS do RabbitMQ, cassino, Atividade de pôquer, avaliadores de eventos, tempo limite do console, configurações de masmorras e roadmap) e oculta as credenciais do RabbitMQ e do GitHub dos usuários do painel do Pterodactyl. Testes mantêm o egg, o `.env.example` e o esquema de ambiente sincronizados.

- Problemas de conexão com o Redis agora são registrados com o motivo, como `ECONNREFUSED`, `ETIMEDOUT` ou `WRONGPASS`: um aviso quando a conexão cai e uma linha de informação quando se recupera, em vez de silêncio. Avisos como "Community event announcements are temporarily unavailable" e "Population sample unavailable" agora também incluem esse motivo. Strings de conexão são removidas dessas mensagens.
- Iniciar o painel antes de existir um build de produção agora para com uma mensagem clara para executar `npm run build` (ou reconstruir o servidor Pterodactyl) em vez de um erro do Next.js.
- Atualizações de dependências: Next.js 16.4.6, React 19.3.1, amqplib 2.4.2 e versões de correção do Vitest, Playwright, Tailwind CSS, Prettier e da configuração ESLint do Next.js.
- Limpeza de código sem mudança de comportamento: removido código não usado (uma antiga troca de login do Discord, helpers não usados de veículos, mercado e bases e hooks apenas de teste que nada chamava), deixados de exportar valores usados só no próprio arquivo e removidos dois pacotes não usados, `@fontsource/jetbrains-mono` (a fonte é incluída localmente) e `@types/amqplib` (o amqplib traz seus próprios tipos).
- Temporizadores em segundo plano e listeners de eventos não passam mais promises para callbacks que as ignoram, e o workflow de release só inicia para execuções de CI na `main`, então pushes em pull requests e branches de release não criam mais uma execução de release ignorada.

### Fixes

- As temporadas automáticas agora colocam os objetivos gerados de cada membro na categoria em que o jogo os acompanha: metas de XP e nível em Níveis, história em História, contratos em Missões secundárias, entradas do códex em Exploração e outras metas de jornada em Conquistas. Antes, todos os 100 ficavam em Conquistas e os outros cartões mostravam "0/0 No objectives configured". Categorias que uma temporada não usa ficam ocultas; Facção continua oculta porque a reputação de facção não é uma evidência de jogo verificada.
- A sincronização do progresso da temporada não para mais de vez com um erro JSON `Unexpected token '<'` quando um proxy ou um servidor reiniciando responde com uma página web, um tempo esgotado ou um limite de taxa. Ela explica o que aconteceu, mostra o status HTTP e tenta de novo automaticamente após 30 segundos, depois 1, 2 e até 5 minutos. Recusas definitivas, como a falta de um personagem vinculado, ainda param com o motivo.
- Logos de guilda ausentes ou que falham ao carregar agora são substituídos pelas iniciais da guilda na página e no diretório de guildas, mesmo quando a imagem falhou antes de a página terminar de carregar, em vez de mostrar uma imagem quebrada.

### Upgrade Notes

- Servidores Pterodactyl criados a partir de um egg antigo continuam iniciando o painel diretamente. Para receber atualizações automáticas, importe o novo egg (ou mude o comando de inicialização para `node scripts/deployment/updater/supervisor.mjs`) conforme descrito em `docs/deployment/automatic-updates.md`. **Reinstall** não sobrescreve mais uma instalação existente.
- Novas configurações opcionais: `DUNE_API_TIMEOUT_MS`, `DUNGEON_LEADERBOARD_REFRESH_SECONDS`, `ROADMAP_REPOSITORIES`, `ROADMAP_LABEL`, `ROADMAP_REFRESH_SECONDS`, `ROADMAP_GITHUB_TOKEN` e as configurações `AUTO_UPDATE_*`. Todas têm padrões seguros.

## [2.0.0] - 2026-11-25

### New Features

- Arrakis Hold'em: Texas Hold'em opcional com dinheiro fictício que os membros abrem como uma Atividade do Discord, iniciada pelo Discord ou pelo comando `/poker` do bot. Até quatro jogadores por sala, com jogadores de IA opcionais para quem não encontrar uma segunda pessoa. As fichas nunca são Solaris. Desativado a menos que `POKER_ACTIVITY_ENABLED=true`.
- Páginas separadas de Arrakeen e Harko Village mostram imagens do mapa do jogo com marcadores aproximados dos personagens vinculados.
- Arrakeen inclui marcadores comunitários de locais, serviços e contratos, filtráveis e alinhados aproximadamente, com uma lista acessível por teclado.
- Arrakeen usa ícones de marcador específicos por categoria do atlas fornecido.
- Os mapas de Arrakeen e Harko Village podem ser arrastados e ampliados com os botões ou a roda do mouse, como o de Hagga Basin.

- Harko Village agora mostra os pontos de interesse do console (vendedores, CHOAM Exchange, Bank, Imperial Consulate, representantes das casas) como marcadores no mapa e pode posicionar o personagem vinculado.
- Os marcadores comunitários de Arrakeen foram realinhados com os ícones do mapa do jogo e posições medidas, reduzindo o desvio típico de cerca de 8 m para cerca de 4 m.
- Os mapas ao vivo podem usar uma posição de agente inferida, recente e inequívoca para o personagem vinculado, recorrendo às posições do console quando não há dados em tempo real.
- O painel de ritmo do servidor no portal pode mostrar sete dias de população agregada observada por dia da semana e hora locais, incluindo contagem de amostras e estados de dados ausentes.
- O Service status mostra a fila ativa de reinicializações do console com contagens regressivas ajustadas ao servidor e um estado explícito de indisponibilidade. Reinicializações diárias e por troca de IP não entram nessa fila.
- O Service status mostra registros recentes de reinicialização do console quando disponíveis, sem tratar reinicializações como incidentes confirmados nem inventar causas.
- Membros com um cargo de visualizador de backups configurado separadamente podem ver o status higienizado dos backups agendados do sistema e os inventários de banco de dados e sistema. A presença de um arquivo não é prova de sucesso nem de ensaio de restauração; resultados por arquivo e evidências de ensaio de restauração continuam indisponíveis.
- O Service status inclui um relatório opcional somente leitura sobre 13 recursos de servidor, reinicialização, população e backup, com estados de permissão, sem suporte, queda e limite de taxa, além de horários locais do processo do último sucesso desatualizado.
- Um calendário da comunidade reúne eventos publicados agendados, inscrições pessoais verificadas em guildas e reinicializações ativas na fila, em visualizações de agenda, semana e mês no horário local; fontes ausentes continuam visíveis.
- O Service status registra sete dias de observações de saúde higienizadas e separa degradação observada, quedas e recuperação do histórico de reinicializações confirmadas. A caixa de entrada de ações adiciona categorias de eventos agendados e reinicializações na fila, com controles de notificação por conta.
- Os eventos da comunidade aceitam inscrição e cancelamento privados, com vagas limitadas e listas de espera, proteção atômica da última vaga e promoção automática, além do próprio status no calendário e na caixa de entrada.
- As galerias de eventos aceitam envios de evidências gerenciados pelo dono, com imagens validadas, análise conforme permissões e resultados de julgamento confirmados separadamente por um cargo dedicado de avaliador de eventos no Discord.
- A assistência ao jogador adiciona pedidos de ajuda por categoria, disponibilidade de voluntários e pareamento atômico, ciclos completos de atribuição, chat privado entre participantes, denúncia de abuso e alertas de atribuições ativas na caixa de entrada.
- Um espaço de moderação com privilégio mínimo analisa denúncias diretas de jogadores e registros de evidências de abuso na assistência, com atribuição, filtros e busca, decisões, encerramento, histórico limitado e nova verificação do cargo de moderador.
- Navegação reorganizada: o menu Mais foi removido. Tudo agora fica na linha superior em categorias (Bens, Bases, Guildas, Cassino, Comunidade e Pessoal), e todo menu suspenso usa o mesmo painel no estilo Bases, com um cartão de introdução e grupos com título. Em larguras menores no computador, a linha vai para uma linha própria em vez de esconder destinos.
- Ferramentas de frota em Veículos: uma caixa de manutenção ordenada por combustível e componente mais fraco, apelidos e tags privados, comparação de componentes lado a lado, um planejador de carga de viagem e um localizador de veículo pela última observação, tudo a partir de leituras com permissão verificada, mantendo explícito o que é desconhecido.
- Página Expedições: marcadores privados no mapa, rotas salvas com estimativas de planejamento em linha reta, um diário de exploração, uma lista de verificação de partida para o Deep Desert usando o ciclo de Coriolis informado e cartões opcionais de pedido de resgate com validade, compartilhados por links de membros não listados.
- Ferramentas de manutenção de base em `/upkeep`: uma caixa de cuidados da base com seus próprios níveis de alerta de água e gerador, gráficos de consumo de água observado com lacunas visíveis, mínimos de estoque por base, apelidos e zonas privados para recipientes, listas de inspeção, lembretes de manutenção recorrentes, uma biblioteca privada de revisões de blueprints com comparações e listas de realocação. Leituras desconhecidas continuam desconhecidas e nada executa ações no jogo.
- O localizador universal de itens pesquisa sua mochila autorizada, os recipientes das bases e a carga dos veículos com verificação de permissões, e contadores privados de itens fixados acompanham as pilhas que importam para você.
- O Armazenamento adiciona um planejador privado de equipamentos: conjuntos salvos de coleta, combate, construção e exploração com verificações de prontidão e listas de reabastecimento, comparação de equipamentos lado a lado, uma lista de desgaste com seus próprios limites, filtros de inventário reutilizáveis, sugestões de armazenamento a partir dos rótulos dos seus recipientes e espaços livres verificados, e o histórico de mudanças do inventário observado a partir de registros que você faz.
- Um planejador privado de mercado adiciona listas de observação por grau com alertas de preço e intervalos, gráficos de preços observados, um carrinho de compras com estimativas de custo e de falta, listas de compras de projetos comparadas com seu armazenamento, uma verificação de orçamento com o seu saldo de Solaris somente leitura, filtros salvos e buscas recentes, preços de jogadores versus corretor e atividade de pedidos concluídos e vendas com propriedade verificada quando o console as registra.
- Widgets personalizáveis no portal com uma visão pessoal compacta, visões de atividade salvas para diferentes atividades e um tema padrão do console com mais 66 temas e um estúdio de cores personalizadas.
- Caixa de entrada de ações unificada para necessidades de bens, acompanhamentos de suprimentos e resumos de operações, com preferências de notificação por recurso, horários de silêncio, intervalos e controles de adiamento.
- Um planejador de progressão privado para o seu personagem vinculado: metas fixadas no portal, metas de economia de facção e Solari, builds de habilidades comparadas com os níveis verificados, listas de pesquisa e receitas, objetivos de jornada fixados, um diário de observações opcional, um caderno e um resumo para quando você voltar ao jogo.
- Tarefas e metas pessoais privadas ligadas a itens, veículos, bases e projetos, e uma central de privacidade para compartilhamento voluntário de perfil, localização, fabricação e suprimentos com links revogáveis.
- Ações rápidas de campo no celular, uma paleta de comandos autorizada pelo teclado (Ctrl ou Command + K) e indicadores de atualidade e de quedas com horários explícitos do último sucesso nos painéis de monitoramento.
- Controles de exportação e exclusão de dados pessoais para notas, planos e registros retidos que pertencem ao painel.
- Projetos e fabricação da guilda: orçamentos de construção definidos pelos líderes com marcos e responsáveis, pedidos de recursos em falta com um clique e sem duplicatas, estoques compartilhados opcionais com reservas apenas para planejamento, atribuições de aquisição, um diário de contribuições revisado com histórico de correções, resumos separados de custos estimados por observação, manuais e entregues, um diretório de fabricação opcional e uma fila de encomendas com recibos de entrega confirmados pelo solicitante.
- Ferramentas privadas de colaboração da guilda: mural, planejador de operações com inscrição por função, pedidos de recursos com acompanhamento de entregas, diretório compartilhado de bases, integração de recrutas e enquetes da guilda com votação por personagem verificado.
- As operações da guilda ganham listas de espera com convites explícitos de vaga, cartões de prontidão declarada, instruções por função, pontos de referência privados ligados ao mapa ao vivo, planos de comboio e relatórios pós-ação com capturas de tela e tarefas de acompanhamento revisadas. Uma nova aba Logística adiciona modelos de operações recorrentes, um quadro de disponibilidade com fuso horário, reservas de despacho de frota para veículos publicados pelos donos com verificação de conflitos e metas de campanha do Landsraad ligadas aos objetivos informados pelo servidor.
- As temporadas da comunidade oferecem uma trilha de recompensas de 100 níveis, progressão verificada pelo servidor e itens cosméticos de perfil permanentes.
- As temporadas automáticas agora usam planos pessoais determinísticos criados a partir de uma base de inscrição imutável. Os objetivos se baseiam apenas em dados verificados do jogo, nunca se repetem nem são sorteados de novo, nunca se completam na hora a partir do progresso existente e informam limitações em vez de prometer conclusões impossíveis. Personagens de nível 200 recebem apenas objetivos de jornada.
- Oito temas sazonais rotativos definem os nomes, subtítulos, descrições e focos de recompensa das temporadas sem repetir dentro de um ciclo.
- Economia de recompensas baseada no catálogo: cada um dos 100 níveis traz um pacote de recompensas com itens, Solaris e House Credits gerado a partir do catálogo de itens do console, dentro de orçamentos por nível, por temporada e de moeda. Itens de desenvolvedor, de missão, controlados por direito de acesso e não classificados são excluídos, e planos inseguros são rejeitados antes da publicação.
- **Resgatar recompensa** e **Resgatar todas as disponíveis** entregam as recompensas diretamente, sem aprovação de administrador: verificações no servidor de nível, propriedade, vínculo do personagem e estado offline, registros de resgate duráveis por componente, um marcador de envio persistido antes de cada chamada ao jogo, verificação exata de saldo e recibo e nenhum reenvio de entregas incertas ou interrompidas. Os resgates continuam abertos depois que a temporada termina.

- Configuração do console simplificada: `DUNE_API_URL` e `DUNE_API_KEY` substituem `CONSOLE_URL`, `CONSOLE_API_KEY` e `ADMIN_CONSOLE_API_KEY`, e `ADAPTER_TOKEN` foi renomeado para `DUNE_ADAPTER_TOKEN` para o adaptador do Discord do console, que aceita apenas o próprio token. A autorização do painel, o transporte privilegiado por HTTPS/loopback e o erro de inicialização para configurações aposentadas mantêm a mesma intenção. As opções de automação e entrega de temporada foram removidas.

- Adicionadas categorias de objetivos ilustradas, resumos de conclusão e filtros inspirados no Icehunter/dune-admin, com a atribuição MIT preservada e arte vetorial original.

- Enquetes privadas da guilda: perguntas de escolha única publicadas por líderes, horários locais de encerramento, votação pelo personagem atual, mudança ou retirada de voto, resultados agregados e encerramento antecipado. Opções imutáveis após a publicação, revisões atômicas, prazos aplicados no momento da gravação, retenção limitada e limpeza ao dissolver a guilda protegem a votação sem expor a identidade de quem votou nas visões dos membros.

- Integração de recrutas: guias privados de boas-vindas da guilda, confirmação das regras, locais úteis, atribuição de mentores e progresso de lista por personagem. Líderes verificados acompanham o progresso; regras ou itens alterados exigem nova confirmação ou conclusão, com armazenamento limitado, proteção de revisões, rascunhos mantidos e limpeza ao dissolver a guilda.

- Diretório compartilhado de bases da guilda: os membros podem pesquisar locais privados e filtrar por mapa, finalidade e status de arquivamento; líderes verificados mantêm os contatos, as instruções de acesso e as notas. Armazenamento limitado, conflitos de revisão, rascunhos mantidos e limpeza ao dissolver a guilda protegem a coordenação sem mudar permissões no jogo nem publicar blueprints.

- Pedidos de recursos da guilda: os membros podem pedir materiais, prometer quantidades exatas e informar entregas; o solicitante ou os líderes confirmam o recebimento separadamente. Visões privadas, acompanhamento de entregas parciais, cotas, conflitos de revisão e rascunhos mantidos protegem a coordenação sem mover itens nem moedas automaticamente.

- Planejador de operações da guilda: os líderes podem agendar incursões com pontos de encontro e vagas por função, e os membros podem entrar, trocar de função ou sair antes do início. Agendas no horário local, listas privadas da equipe, proteção contra conflitos, preservação de rascunhos e controles de cancelamento e conclusão pelos líderes mantêm os planos organizados.

- Mural da guilda: os membros atuais podem ler em My guild uma mensagem diária privada, prioridades e anúncios fixados. Líderes com verificação recente podem criar, editar e remover publicações, com proteção contra conflitos e rascunhos preservados após falhas ao salvar.

- A nova página Service status incorpora o relatório de disponibilidade de hospedagem do HetrixTools, com ajuste automático de tamanho e um relatório direto como alternativa. Exige login.
- A nova página Community events reúne competições, premiações, agendas, instruções de inscrição e regras. Os membros podem filtrar eventos futuros, atuais e passados; as datas aparecem no fuso de cada um.
- A primeira Competição de Construção de Bases oferece 500.000 moedas Solaris e alguns itens novos no jogo. Datas, prêmios específicos de itens e detalhes de inscrição ou julgamento ainda serão anunciados; a lista de prêmios não concede moedas nem itens automaticamente.
- O Arrakis Control foi reconstruído do zero como versão 2 com um novo visual "Modern Dune": fundos de obsidiana profunda, painéis em areia do deserto suave, âmbar de Spice Melange para ações e estados ativos, cantos retos e sombras planas e marcadas.
- Nova página inicial com uma identidade própria de cordilheira de dunas, um destaque responsivo, ilustrações de recursos e seções dedicadas a jogadores, comunidades e operadores de servidor. O cabeçalho tem um selo circular V2; o rodapé simplificado mostra a marca e o aviso sobre a Funcom sem selo de versão.
- Nova grade do Mercado: um quadro estrito de 5 × 5 com 25 anúncios por página, busca, ordenação e um filtro Meus anúncios. Os antigos módulos de inteligência e recompra foram removidos.
- Nova página Veículos: o seletor Próprios / Compartilhados só aparece quando você tem os dois e some completamente quando você não tem acesso. Veículos contêiner (BP_ContainerVehicle) mostram a capacidade de carga e não mostram mais a barra de combustível.
- Novo Mercado de Bases: envie seus próprios layouts de base (JSON de até 2 MiB) com título, descrição e uma imagem de capa obrigatória, e depois navegue, pesquise e filtre o que a comunidade compartilhou por mapa. Cada base tem uma página de detalhes com as peças, o download do layout e Importar para o meu personagem. Os donos podem trocar a imagem sem mudar a posição do anúncio, ou remover seus anúncios.
- Nova página Posses com medidores de tempo de energia, água e armazenamento para cada base própria e compartilhada, download de blueprint e uma prévia 3D em tela cheia.
- Nova página Armazenamento: pesquise seu inventário, filtre por recipiente e alterne entre grade e lista.
- Nova página Visão geral com as condições de campo ao vivo de Hagga Basin e do Deep Desert, a contagem regressiva de Coriolis, totais da bolsa, um gráfico da população do servidor em 24 horas e o equilíbrio de poder do Landsraad.
- Nova página Personagem com sinais vitais, reputação de facção, especializações, progresso da jornada e equipamento em uso.
- Guilds e My Guild foram reconstruídas: navegue pelas guildas que estão recrutando, candidate-se respondendo às perguntas da própria guilda, converse em particular com os avaliadores, gerencie a lista de membros e os postos, edite os requisitos de entrada, envie um logo e avalie candidaturas. As perguntas de candidatura aceitam texto curto, parágrafos, listas suspensas, fusos horários, caixas de seleção e respostas com números decimais.
- O Mapa ao vivo agora tem página própria para Hagga Basin e o Deep Desert, com visões 2D e 3D, marcadores pesquisáveis, bases, veículos e uma camada opcional em tempo real para jogadores online e objetos do mundo. Uma alternativa 2D continua disponível quando o WebGL2 não está disponível.
- Anúncio automático opcional de cada nova versão implantada, enviado uma única vez mesmo quando vários servidores iniciam juntos.
- Nova página pública Changelog para a qual os botões dos anúncios apontam, além de registros de versões legíveis por máquina em `/api/v2/changelog` e no endpoint da versão mais recente. Os anúncios do painel apontam diretamente para esse histórico de versões publicado.
- Agora você pode entrar com e-mail e senha, além do Discord. Escolha uma senha após o primeiro login com o Discord. As sessões ficam abertas por 30 dias.
- Os horários agora aparecem no seu fuso e idioma, por exemplo `Nov 7, 2026, 11:19 PM EST`, com o horário de verão tratado para você. Passe o mouse sobre um horário para ver as leituras completas local e UTC. Isso vale para a "Última leitura" da Visão geral, datas de publicação de bases, chat da guilda e horários de candidaturas. Contagens regressivas como o ciclo de Coriolis e o mandato do Landsraad continuam contando como durações.
- A página Changelog e os anúncios de versões entendem o formato agrupado de Patch Notes (New Features, Improvements, Fixes e assim por diante).
- O Chat ao vivo opcional conecta o painel ao Dune: Awakening pelo protocolo de chat do jogo compatível com o bot. Escolha um destino configurado, leia as mensagens recebidas dos jogadores e envie mensagens pela sua conta autenticada do painel sem atualizar a página.
- O Chat ao vivo combina mensagens do jogo, do painel e retransmitidas e verificadas do Discord em uma única conversa cronológica. As retransmissões do Discord mostram o nome de quem enviou e um selo azul do Discord; mensagens genuínas de jogadores mantêm o selo Game, mesmo quando o texto imita um prefixo do Discord.
- O histórico do chat é guardado em Redis Streams, com páginas iniciais de 50 mensagens, paginação de mensagens antigas e padrões configuráveis de sete dias e 10.000 mensagens por destino. O Redis Pub/Sub e Server-Sent Events autenticados fornecem atualizações ao vivo e recuperação de mensagens perdidas.
- O inicializador padrão Node.js/Pterodactyl inicia e supervisiona automaticamente a Chat Bridge quando o chat está ativado. As mensagens do jogo são consumidas antes de alguém abrir o Chat ao vivo, e o worker expõe endpoints locais de saúde, prontidão e métricas sem conteúdo.
- O TLS do RabbitMQ aceita certificados PEM completos direto no `.env`, incluindo valores em várias linhas e quebras de linha com escape. Certificados e chaves privadas de cliente opcionais permitem TLS mútuo; as configurações atuais por arquivo de certificado continuam aceitas.
- As fotos de perfil do Discord agora são guardadas como bytes de imagem no Redis e servidas por URLs autenticadas do painel na navegação, nos perfis e no chat. Os navegadores não carregam mais imagens do CDN do Discord; as imagens ausentes são buscadas pelo servidor e salvas antes de serem servidas.
- A Solaris Exchange adiciona um saguão de cassino temático de Dune, carteira, histórico de rodadas, ferramentas de imparcialidade e regras. Os seis jogos são The Emperor's Hand (Blackjack), The Spice Wheel (Roleta), Fate of Arrakis (Dados), Spice Harvest (Mines), Ornithopter Run (Crash) e The Great Houses (Cara ou coroa).
- As apostas do cassino usam Solaris reais do jogo por meio de uma carteira no Redis, com saldos inteiros exatos, apostas reservadas, liquidação idempotente, sementes de servidor previamente comprometidas e limites configuráveis de aposta e pagamento. Depósitos, saques e apostas ficam desativados por padrão; a movimentação de dinheiro real exige verificação específica da implantação antes de ser ativada.

### Community Contributions

- O estúdio de aparência inclui 66 opções de tema do PR #298, com o crédito MIT original e os termos separados dos dados de amostras preservados.
- As categorias ilustradas de objetivos de temporada e a arte vetorial foram inspiradas no Icehunter/dune-admin e mantêm a atribuição MIT original.
- As integrações de reinicialização, saúde e backup usam a documentação da API do Dune Console da Red-Blink e contratos de resposta estruturados; evidências não suportadas continuam explicitamente indisponíveis.

### Improvements

- Os mapas ao vivo têm destinos de navegação separados e uma legenda que acompanha as camadas presentes em cada leitura.
- `npm run env:migrate` atualiza um `.env` existente automaticamente: renomeia variáveis substituídas, remove as aposentadas, acrescenta as novas como marcadores comentados, mantém um backup com data e hora e nunca imprime valores. Também é executado antes de `npm run dev` e `npm start`.
- Configuração do console simplificada para `DUNE_API_URL`, `DUNE_API_KEY` e `DUNE_ADAPTER_TOKEN`, substituindo `CONSOLE_URL`, `CONSOLE_API_KEY`, `ADMIN_CONSOLE_API_KEY` e `ADAPTER_TOKEN`. Em produção, a inicialização é recusada com os nomes aposentados sem substitutos. O egg do Pterodactyl expõe as novas variáveis como segredos ocultos.
- Acabamento no estilo do console para computador e celular, com helpers compartilhados de botões, cartões, menus e controles usados nas temporadas e na personalização.
- Cobertura de integração com Redis e recuperação de Cluster ampliada, incluindo registros de base, resgate e entrega em alvos reais autônomos e em Cluster de seis nós.
- Toda a orientação para agentes de código agora está em um único `AGENTS.md`; as pastas de regras por ferramenta e os arquivos complementares foram removidos.
- Cobertura de componentes, acessibilidade e responsividade ampliada nos projetos de Chromium, Safari, iPhone e Android.

- A verificação do Redis Cluster roda em pushes V2 com três primários e três réplicas, mantendo os logs de teste e a topologia final. A cobertura ampliada com Redis real testa concorrência de transferências, incerteza e reconciliação, recuperação de várias páginas e liquidação de rodadas interrompidas após reconectar. As conexões de pool em Cluster não herdam mais a seleção de banco de um servidor autônomo, e o desligamento do pool agora fecha todas as conexões.

- A cobertura da auditoria final de versão verifica 25 rotas de membros em seis larguras de computador, tablet e celular, automação WCAG 2.0/2.1/2.2 AA, navegação por teclado e movimento reduzido. Melhorados o envio de bases e os formulários de imparcialidade em telas pequenas, o texto secundário legível, os anúncios de carregamento e a semântica de medidores indisponíveis. Adicionadas capturas de tela higienizadas do build de produção da página inicial, visão geral, cassino, Blackjack, configurações de som e navegação.

- Visitantes conectados agora veem ações Abrir o painel em vez de convites para entrar com o Discord. As barras superiores sem login mostram apenas a marca e Entrar, inclusive no celular.
- Os anúncios de versões e de progresso no Discord agora usam o token do bot principal e contêineres Components V2 em vez de webhooks. Os eventos da comunidade publicados são anunciados automaticamente, atualizam as publicações existentes e informam corretamente resultados pendentes ou incertos.
- Anúncios longos do registro de alterações dividem notas e categorias completas em mensagens numeradas do Discord em vez de cortar a versão em silêncio. Notas individuais grandes demais continuam em várias partes, e anúncios que passam do limite de 50 mensagens são recusados antes do envio.
- Os anúncios de eventos recuperam falhas conhecidas por uma varredura em segundo plano sem sobreposição. Despublicar substitui o anúncio existente por um aviso de retirada sem expor alterações de rascunhos privados; salvar eventos continua separado do resultado da entrega no Discord.
- O acompanhamento compartilhado de anúncios no Discord usa leases no Redis e intenção de envio persistida. Mensagens sem mudanças não são republicadas, limites de taxa provocam recuo, e uma primeira criação incerta não é repetida às cegas após um tempo esgotado ou reinicialização.
- Os logs do console agora usam colunas alinhadas de severidade e serviço, cores distintas para Redis e Chat Bridge e linhas de metadados legíveis em vez de JSON em linha. As entradas de auditoria no console têm o mesmo estilo, com mensagens claras de entrada e saída, resultados coloridos e IDs de correlação. A filtragem de segredos e os registros estruturados de auditoria no Redis são preservados; coletores de logs do console precisam se adaptar ao formato legível.
- O status da Chat Bridge agora é uma linha concisa: conexões ociosas dizem que estão aguardando mensagens; resumos ativos mostram totais recebidos e salvos, com contadores excepcionais só quando existem. Resumos idênticos ficam em silêncio, quedas e contrapressão geram avisos, e o diagnóstico completo continua disponível em DEBUG e no endpoint de métricas.
- A configuração repetida de conexões do pool Redis agora aparece só em DEBUG, encurtando a saída normal da inicialização. Definir `NO_COLOR` desativa as cores ANSI, e a saída de inicialização redirecionada não é mais limpa como em um terminal interativo.
- O Changelog público agora tem um diário de versões mais largo, cartões por categoria, contagens, busca em todas as notas, filtros por categoria e prévias expansíveis. Código em linha e ênfases continuam renderizados com segurança como elementos React baseados em texto.
- Sessões já conectadas agora buscam automaticamente os apelidos de servidor do Discord que faltam, sem sair da conta. Atualizações opcionais de perfil com falha recuam por cinco minutos; as verificações normais de autorização e a revogação de sessões continuam valendo.
- A página inicial agora usa ilustrações locais do painel, do mapa e das guildas em vez de apresentar telemetria de exemplo como dados ao vivo. As descrições de recursos levam às páginas do painel, e as ações do destaque e do final seguem a sessão atual.
- As páginas agora são renderizadas no servidor e os dados compartilhados ficam em cache por pouco tempo, então muitos membros abrindo a mesma página custam uma única requisição ao servidor do jogo em vez de muitas.
- Limites de leitura protegem o painel: 120 leituras por minuto por conexão e 2.400 por minuto no total (ajustável com `API_GLOBAL_READ_LIMIT`).
- Preços, estoque e outros números muito grandes são mantidos exatos e formatados só na hora de exibir.
- Busca, ordenação, filtros e paginação nas páginas Mercado, Mercado de Bases e Armazenamento ficam na barra de endereços, então qualquer visão pode ser salva nos favoritos e compartilhada.
- Mais acessibilidade: um link para pular ao conteúdo, navegação amigável ao teclado, valores de medidores legíveis para leitores de tela e todas as animações desativadas quando o sistema pede movimento reduzido.
- O Redis agora usa ioredis e pode rodar em um Redis Cluster definindo `REDIS_CLUSTER_NODES`. Todas as operações de armazenamento com várias chaves usam chaves com hash tag para funcionar em um cluster.
- As prévias de link do painel agora vêm dos metadados da página, usando o seu `APP_URL` público.
- As notas de versão usam o novo formato de Patch Notes, e o workflow de release publica a seção que corresponde à versão do pacote.
- As páginas com login agora usam até 1.600 pixels de largura em vez de uma coluna estreita centralizada, e a Visão geral é uma grade responsiva: condições de especiaria e seu personagem, os quatro cartões de resumo, depois a população do servidor e o Landsraad. Os números de resumo se alinham em colunas, e os rótulos pequenos foram ampliados para facilitar a leitura.
- O cartão de condições de especiaria agora mostra a contagem regressiva de Coriolis e a última leitura como dois números claros, e o cartão Ritmo do servidor diz em palavras quando ninguém estava online em vez de desenhar uma linha reta.
- O rodapé agora é apenas a marca do Arrakis Control e "Fan-made. Not affiliated with Funcom.", sem links.
- O código agora é organizado por recurso (`src/features/…`), com partes compartilhadas em `src/components`, `src/server` e `src/lib`, e testes automatizados garantem a estrutura, a fronteira entre navegador e servidor e a lista de arquivos da raiz. Os guias sobre isso estão em `docs/architecture/`.
- Muito mais testes automatizados agora cobrem o mercado, veículos, login, endereços de clientes, comportamento do Redis Cluster e reverificações de sessão.
- O Chat ao vivo usa um layout de mensagens responsivo com as suas à esquerda e as dos outros à direita. Os IDs de conta do painel determinam a autoria no painel. Mensagens do jogo, retransmitidas do Discord e antigas são agrupadas visualmente usando o nome do seu personagem vinculado e seu nome de usuário, nome de exibição ou apelido de servidor no Discord; a correspondência de nomes afeta apenas a apresentação e nunca autoriza operações da conta. Fotos de perfil, selos de origem, separadores de data, horários e um campo de escrita mais claro facilitam acompanhar as conversas no computador e no celular.
- O chat mantém sua posição quando o histórico antigo é carregado, oferece um salto para as mensagens novas quando você rolou para cima e limita as mensagens retidas em uma aba aberta por muito tempo. Trocar de destino descarta o histórico, os envios e as inscrições antigas do destino anterior.
- O status de publicação no chat público agora mostra `Sent`, `Sending`, `Not sent` ou `Unconfirmed`, sem nomes de infraestrutura na página. Sent significa que o envio foi aceito; não afirma que o jogo exibiu a mensagem.
- Falhas confirmadas de publicação no chat recebem até três tentativas no total, com pequenos intervalos e um ID de mensagem estável. Após a falha final, a mensagem sai da conversa compartilhada e aparece só para quem a enviou, em um aviso privado `Not sent` com um botão `Dismiss message`.
- Conexões e canais publicadores do RabbitMQ são reutilizados. A recuperação do broker e do worker usa recuo limitado, restaura os vínculos dos consumidores após reconectar e encerra junto com o painel em SIGINT ou SIGTERM.
- O consumidor do painel usa sua própria fila exclusiva gerada pelo broker, compatível com as permissões do broker de jogo existente, sem competir com o bot do Discord nem exigir exchanges de dead-letter nomeadas. O tamanho da fila, a idade das mensagens, o prefetch e as novas tentativas de processamento são limitados.
- O armazenamento de avatares do Discord usa um cache limitado e compatível com Cluster de até 512 imagens, com descarte das menos usadas recentemente e expiração após 30 dias de inatividade. As imagens retidas continuam disponíveis durante quedas do Discord, e mudanças no hash do avatar selecionam automaticamente uma nova imagem após a reverificação da conta.
- A propriedade no mercado agora aceita chaves de dono baseadas em HMAC, com uma ferramenta de migração para anúncios antigos. Publicação, exclusão, contabilidade de armazenamento e verificação de cotas são atômicas no Redis.
- As prévias de base em tela cheia e os modelos do mapa compartilham o catálogo de construção, o terreno e as transformações nativas, incluindo camadas de material e cobertura de pentashield. A renderização é limitada aos modelos próximos, com descarte quando as visões ou seleções mudam.
- A documentação foi consolidada em `docs/`, cobrindo instalação, configuração, recursos, APIs, integrações, segurança, operações, migração e solução de problemas. Inventários do repositório, regras de organização e adaptadores de ferramentas de IA compartilham um único contrato de projeto oficial.
- O GitHub Actions agora valida qualidade, documentação, configuração de assistentes, segurança de workflows e dependências. A verificação em navegador roda em quatro shards de CI, o teste de fumaça de produção roda em paralelo, e suítes separadas com Redis descartável cobrem o comportamento autônomo e em Cluster.
- A automação de release exige CI bem-sucedido para uma versão estável já na `main`. Ela publica o arquivo de código-fonte exato, um checksum SHA-256 e um egg do Pterodactyl; o instalador valida o arquivo e, por padrão, falha de forma fechada se as informações de integridade estiverem ausentes ou inválidas.
- Transferências de Solaris exigem uma nova verificação do personagem vinculado e um personagem offline. Um ajuste no console precisa confirmar a moeda exata, o valor, o estado offline e o saldo resultante esperado antes da liquidação na carteira; resultados incertos são colocados em quarentena em vez de repetidos automaticamente. A recuperação trata reservas e liquidações de rodadas interrompidas sem conceder saldo duplicado.

### Fixes

- As contagens de participantes nos totais da temporada agora começam na primeira atividade registrada do membro, e não quando o acompanhamento cria um registro vazio.
- Níveis de personagem e jornadas já concluídas não completam mais uma nova temporada imediatamente.
- As leituras de inventário são redefinidas quando o contexto da conta muda, as ações em tablet quebram linha, os recibos de chat visualizado são verificados e a navegação por comandos fica dentro dos limites de largura de computador.
- As grades e rótulos de envio de bases não transbordam mais em telas estreitas, e a grade de armazenamento cabe em telas de celular.
- A navegação de guilda com sete abas cabe na largura, e os dados de teste de temporada no navegador são isolados entre shards e repetições do CI.

- Os contadores do changelog distinguem atualizações de versão das mudanças individuais, então a versão 2 aparece como uma atualização. O texto selecionado usa um destaque azul visível para copiar.
- Restauradas as variáveis de cor CSS compartilhadas Obsidian, Sand e Spice, para que botões principais, anéis de foco e estilos de recursos usem as cores pretendidas.
- Os controles e a marca do cabeçalho agora se adaptam a telas estreitas mantendo áreas de toque utilizáveis. A navegação se adapta a telas estreitas sem transbordar na horizontal.
- Corrigidas listas de nós do Redis Cluster escritas com endereços IPv6 sendo lidas com host e porta errados.
- Uma queda ou limite de taxa do Discord durante a reverificação de um login por senha não é mais tratada como conexão do Discord revogada.
- A grade de carregamento do Mercado agora rola dentro da área de trabalho no celular em vez de deixar a página inteira mais larga que a tela.
- As atualizações de entrega do chat não tentam mais acrescentar um ID de Redis Stream existente. Registros separados de estado de entrega, com expiração, são sobrepostos ao histórico, então uma mudança de estado não colide com uma mensagem guardada nem a deixa pendente para sempre.
- Falhas de rede do navegador e confirmações de publicação perdidas agora ficam como `Unconfirmed`, em vez de informadas como falha certa. Envios incertos nunca são repetidos automaticamente; uma verificação de status intencional reutiliza a chave de idempotência original.
- Requisições repetidas ou simultâneas para a mesma mensagem de chat não iniciam mais outra sequência de publicação. Eventos recebidos reentregues são deduplicados atomicamente antes da notificação ao vivo.
- A reconciliação SSE atualiza estados de entrega não resolvidos, protege contra eventos antigos sobrescreverem estados mais novos, inscreve-se antes de carregar o histórico e limpa os listeners quando os clientes saem. Os Streams continuam sendo a fonte durável de recuperação quando notificações do Pub/Sub são perdidas.
- Registros de Stream inválidos, expirados ou de outro destino são rejeitados em leituras de histórico e reconciliação, enquanto os cursores de paginação ainda avançam além deles. Eventos atrasados de um destino anterior não vazam para a conversa recém-selecionada.
- O worker de recebimento não falha mais ao tentar declarar uma exchange de dead-letter personalizada que o broker de jogo existente não permite. Seu envelope de saída, as chaves de roteamento exatas com diferenciação de maiúsculas e as propriedades AMQP continuam compatíveis com o bot de referência.
- As imagens de perfil autenticadas agora usam as iniciais como alternativa consistente quando o armazenamento Redis ou o carregamento de imagens está indisponível, em vez de deixar uma imagem quebrada na navegação, nos perfis ou no chat.

### Security

- Apenas a página da Atividade de pôquer pode ser exibida em um frame, e somente pelo Discord; todas as outras páginas continuam sem permitir frames. O login da Atividade verifica o cargo de membro e a instância da Atividade com o Discord.
- O progresso, os resgates e as entregas da temporada são vinculados aos IDs canônicos de pawn e controller, usam registros CAS atômicos e nunca aceitam evidências, valores ou destinatários informados pelo cliente.
- O token do adaptador do Discord é separado da chave da API do console, e o transporte privilegiado do console exige HTTPS ou loopback.
- Os cargos de moderador, avaliador de eventos e visualizador de backups são verificados de forma independente com a participação atual no servidor do Discord e falham de forma fechada. Evidências de casos, julgamento de eventos e evidências de backup nunca herdam permissões de líder de guilda, de administrador nem umas das outras.

- Membros que saem do servidor do Discord ou perdem o cargo exigido agora são desconectados em até 30 minutos. Se o Discord estiver inacessível, uma sessão continua válida por até 6 horas após a última verificação bem-sucedida.
- O login por senha verifica de novo o servidor e o cargo do Discord todas as vezes. As senhas recebem hash com scrypt, os refresh tokens do Discord são criptografados antes de serem guardados, e só um e-mail verificado pelo Discord pode ser ligado a uma conta.
- O login por senha é limitado por e-mail, por conexão e por par de e-mail e conexão.
- Os limites de taxa agora confiam apenas no endereço que o seu proxy reverso acrescentou a `X-Forwarded-For`, então um cabeçalho forjado não escolhe mais outro balde de limite. Defina `TRUSTED_PROXY_COUNT` com o número de proxies na frente do painel (padrão 1, use 0 quando exposto diretamente).
- Os envios de arquivos são contados enquanto chegam, as imagens são identificadas pelo conteúdo e não pelo nome do arquivo, e toda nova requisição de alteração verifica se vem do próprio painel.
- As requisições de anúncio no Discord desativam menções automáticas, usam uma origem HTTPS fixa da API do Discord, recusam redirecionamentos e verificam se os canais configurados pertencem ao servidor do Discord do painel. Tokens de bot e erros brutos do provedor nunca chegam ao navegador nem às prévias de anúncios.
- Configurações de guilda, mudanças na lista de membros e decisões sobre candidaturas exigem liderança do personagem vinculado verificada recentemente. Leases de análise, verificações de geração e idempotência protegem decisões simultâneas e recandidaturas; conversas privadas continuam restritas aos participantes previstos.
- Os endpoints de histórico, envio e SSE do chat exigem, cada um, uma sessão e um destino configurado. Os envios aplicam verificação de mesma origem, texto limitado e limites de taxa por membro e por destino; o conteúdo do chat é renderizado como texto.
- A verificação da cadeia de certificados e do nome do host no RabbitMQ continua ativada. O PEM em linha tem prioridade sobre caminhos de arquivo; certificados malformados, identidades de cliente incompletas e chaves incompatíveis falham com segurança sem registrar conteúdo de certificados, chaves privadas, senhas nem URLs de conexão com credenciais.
- Os downloads de avatar usam um endpoint HTTPS fixo do Discord sem redirecionamentos, sem encaminhar credenciais de sessão, com tempo limite de cinco segundos, verificações estritas de PNG e tamanhos de imagem limitados. Falhas de cache autenticadas têm limites por membro e por implantação, e os downloads simultâneos são limitados.
- A Content Security Policy do navegador não permite mais o CDN do Discord como origem de imagens. As respostas de imagens de perfil são privadas, no-store, protegidas por `nosniff` e restritas ao uso na mesma origem.
- Os eventos de auditoria de segurança são ocultados em partes sensíveis e limitados, e os índices de sessão permitem revogação sem expor tokens de sessão brutos. Permissões de workflow, fixação de actions e verificações da origem das releases limitam a automação privilegiada a caminhos de release confiáveis.
- As rotas do cassino derivam a propriedade da carteira a partir da sessão e mantêm no servidor o estado não revelado do jogo. Ajustes incertos de moeda nunca são repetidos automaticamente, e transferências incertas vão para quarentena.
- A inicialização avisa quando `DUNE_API_URL` usa HTTP simples em um host público, porque a chave da API do console trafegaria sem criptografia. O login da Atividade de pôquer é limitado por Atividade além de por endereço, para que jogadores atrás do proxy do Discord não dividam um único limite pequeno. A auditoria de lançamento de 2026-11-26 está em `docs/security/audit-2026-11-26.md`.

### Privacy

- A propriedade no mercado usa uma chave opaca de publicador em vez de expor o ID da conta como chave do dono do anúncio.
- Seu endereço de e-mail fica no servidor e nunca é enviado ao seu navegador.
- Carregar uma foto de perfil não conecta mais o navegador do membro diretamente ao CDN do Discord. O servidor do painel baixa uma vez a imagem ausente para o cache e atende as requisições seguintes pelo Redis enquanto ela for mantida.
- Conteúdos de chat do painel pendentes, com falha e incertos são excluídos do histórico compartilhado e do SSE. Falhas finais ficam locais na conversa aberta de quem enviou; dispensar um aviso não envia pedido de exclusão nem de nova tentativa. Registros internos limitados permanecem para idempotência e reconciliação.
- Logs operacionais, verificações de saúde e métricas do chat omitem o corpo das mensagens e as credenciais do broker. Chaves privadas TLS em linha nunca são gravadas em arquivos temporários de certificado.
- Rascunhos de eventos da comunidade são excluídos das páginas de membros e das APIs de leitura. O token do bot do Discord fica no servidor.

### Removed

- O painel não publica mais changelogs no Discord; o bot Arrakis Control é o único publicador de changelogs e lê `/api/v2/changelog`. `CHANGELOG_CHANNEL_ID` e `CHANGELOG_AUTO_ANNOUNCE` foram removidos. Os anúncios de eventos da comunidade não mudaram.
- A página do mapa Overland, o item de navegação e a imagem: o console não informa pontos de interesse nem posição ao vivo nele.
- O espaço de administrador, as APIs de administrador, a configuração associada e as interfaces de reconciliação manual. Workers restritos no servidor cuidam da recuperação e colocam resultados incertos em quarentena.
- O guia de projeto específico da ferramenta e sua validação; as instruções compartilhadas para agentes de código ficam em `AGENTS.md`.
- O menu de navegação Mais, as pastas de regras por ferramenta de agente (Cursor, Windsurf, Cline, Roo, Continue, Codex, Copilot), os arquivos complementares do Codex, Kimi e Gemini e as variáveis aposentadas `CONSOLE_*`, `ADMIN_CONSOLE_API_KEY` e `ADAPTER_TOKEN`.

- Arquivos de build Docker, Compose e ignore na raiz, scripts de entrypoint do contêiner e a imagem personalizada do aplicativo. As versões usam o runtime Node.js padrão do Pterodactyl, e o chat opcional é iniciado pelo inicializador Node.js existente sem exigir outro gerenciador de processos.
- A segunda linha de navegação que ficava abaixo da barra superior.
- Os temas sazonais de calendário e o widget de anúncios Announcify.
- O módulo de cartão de prévia de link do Discord, substituído pelos metadados padrão da página.
- O portal de página única com o seletor `?view=`, substituído por páginas separadas com endereços próprios.
- Os nomes técnicos do broker e as chaves de roteamento foram removidos da apresentação do chat público, e envios com falha não ficam mais como entradas na conversa compartilhada nem oferecem reenvio automático.
- A entrega do changelog por webhook e a configuração da URL foram substituídas pelo token compartilhado do bot do Discord e por IDs de canal configurados. Publicações existentes feitas por webhook não são assumidas nem editadas pelo bot.
- Os créditos de demonstração do cassino e os fluxos de recarga deles foram removidos; a Exchange usa Solaris reais e sua ativação explícita no servidor.

### Upgrade Notes

- Defina `MODERATOR_DISCORD_ROLE_IDS` somente para o espaço de casos dos moderadores e, separadamente, `EVENT_REVIEWER_DISCORD_ROLE_IDS` para a análise e o julgamento de envios de eventos. Cada um exige a verificação atual do cargo no servidor do Discord e não concede outros privilégios.
- Defina `BACKUP_VIEWER_DISCORD_ROLE_IDS` com os cargos separados do Discord autorizados a ver o status dos backups e conceda à chave do console o escopo `backups:read`. O bot do Discord configurado precisa conseguir ler os membros do servidor.
- Defina `AUTH_SECRET` com pelo menos 32 caracteres aleatórios. É obrigatório em produção.
- No portal de desenvolvedores do Discord, mude a URI de redirecionamento OAuth2 para `<APP_URL>/api/auth/callback/discord`.
- Com o painel parado, execute `npm run redis:rekey` para uma simulação e `npm run redis:rekey -- --apply` para renomear as chaves existentes do Redis, depois inicie a versão 2. Só mova os dados para um cluster depois disso.
- Todos precisam entrar novamente uma vez após a atualização.
- Para ativar os anúncios no Discord, defina `DISCORD_BOT_TOKEN`, `CHANGELOG_CHANNEL_ID` e `COMMUNITY_EVENTS_CHANNEL_ID`, somente no servidor. O bot principal existente pode ser reutilizado; não é preciso outro processo de bot nem outra sessão de Gateway. Remova a configuração obsoleta `CHANGELOG_WEBHOOK_URL`. Opcionalmente, defina `CHANGELOG_AUTO_ANNOUNCE=true`; a primeira execução registra a versão atual como base em vez de reproduzir versões antigas.
- Dê ao bot Ver Canal, Enviar Mensagens e Ler Histórico de Mensagens nos canais de texto ou de anúncios configurados. Os dois canais precisam pertencer a `DISCORD_GUILD_ID`; um `APP_URL` HTTPS público fornece os links dos anúncios. Mantenha o token fora do Git e dos logs e informe-o pela configuração secreta oculta ao usar o egg do Pterodactyl.
- Toda versão estável agora anexa à release do GitHub um egg do Pterodactyl pronto (`egg-arrakis-control-dashboard.json`). O egg baixa a versão mais recente e faz o build em `/home/container`; o host fornece `SERVER_PORT`.
- Use Node.js 22 ou mais novo. Faça o build com `npm run build` e inicie com `npm start`; `npm run dev` mantém o inicializador de desenvolvimento. O Docker não é necessário.
- Mantenha `OWNER_KEY_SECRET` estável e separado das outras credenciais antes de manter anúncios publicados no mercado. Revise `npm run marketplace:rekey` e o guia de migração antes de mudar chaves de dono existentes; as chaves antigas continuam aceitas até serem migradas.
- Para ativar o Chat ao vivo, configure `CHAT_ENABLED=true`, `RABBITMQ_URL`, `CHAT_BRIDGE_FUNCOM_ID` e `CHAT_SERVERS` com as chaves de mapa exatas, diferenciando maiúsculas. O inicializador inicia o worker automaticamente; `npm run chat:bridge` é um comando de diagnóstico independente e não deve rodar junto com o worker supervisionado.
- A conta do broker de chat precisa da exchange `chat.map` existente e de permissões para filas `amq.gen-*` geradas pelo broker, vínculos e publicações. `CHAT_BRIDGE_QUEUE` é mantido apenas por compatibilidade e é ignorado; não é preciso criar recursos de dead-letter nomeados do painel.
- Para TLS no RabbitMQ, use `amqps://` com `RABBITMQ_TLS_CA` em linha, o par opcional `RABBITMQ_TLS_CERT` e `RABBITMQ_TLS_KEY`, ou as alternativas `_PATH`. `RABBITMQ_CA_FILE` continua como alternativa antiga de arquivo de CA. Confie na CA emissora ou em um certificado de servidor autoassinado explicitamente confiável; um certificado de servidor não é uma identidade de cliente. Use um nome de host que corresponda ao certificado e mantenha a verificação ativada.
- Defina `CHAT_DISCORD_BOT_FUNCOM_ID` apenas com o Funcom ID exato do bot de retransmissão confiável para ativar a atribuição do Discord. Coloque entre aspas os valores de ambiente que contenham `#`. O Redis fornece automaticamente o cache de avatares existente; não são necessárias pasta de imagens nem novas configurações de ambiente para avatares.
- O histórico de chat existente no Redis sobrevive a reinicializações do painel enquanto for mantido, mas a fila de recebimento exclusiva do RabbitMQ não acumula pendências offline. Mensagens enviadas sem nenhum consumidor do painel conectado não podem ser recuperadas do Redis, a menos que tenham sido persistidas antes. A confirmação do publicador não é prova de entrega no jogo.
- Os eventos da comunidade inicializam a primeira competição uma vez por armazenamento Redis e mantêm as edições após reinicializações. Os eventos publicados são considerados para anúncios automáticos no Discord na inicialização e após salvar; configure o bot e o canal antes de ativar esse comportamento em produção.
- Mantenha `CASINO_SOLARIS_ENABLED=false` até que o fluxo de transferência e reconciliação tenha sido verificado de forma independente na sua implantação. Revise `CASINO_MAX_WAGER` e `CASINO_MAX_PAYOUT` antes de ativar apostas reais; não há alternativa com dinheiro de demonstração.
- Estas notas descrevem o código implementado, não uma afirmação de que toda integração foi verificada em produção. A entrega ao vivo no jogo, os scripts Redis descartáveis autônomos e em Cluster, as permissões de canal do Discord e as transferências reais de Solaris exigem as respectivas verificações de infraestrutura. Veja os guias de recursos e de progresso em `docs/` para as limitações restantes.
