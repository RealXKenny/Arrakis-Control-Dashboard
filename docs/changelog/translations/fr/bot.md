# Arrakis Control Bot – Notes de version (français)

<!-- Traduction de docs/changelog/bot.md. Mêmes sections et même nombre de points que l'original, sinon la traduction n'est pas utilisée. -->

## [2.0.18] - 2026-12-05

### Ajouts

- Un classement PvP. `/leaderboard pvp` classe les joueurs par éliminations PvP, avec leurs morts et leur ratio K/D, d'après l'historique de combat enregistré par la console du jeu (les mêmes chiffres que `/profile`). Seuls les combats entre joueurs comptent : les morts dues aux tempêtes, aux vers des sables ou à vos propres erreurs ne comptent pas, et les joueurs qui n'ont jamais combattu en PvP ne sont pas listés. Définissez `LEADERBOARD_PVP_CHANNEL_ID` et le bot tient aussi une publication PvP en direct dans ce salon, modifiée sur place dès que le classement change, comme les autres classements en direct. Traduit comme le reste du bot.
- Le bot connaît Dune: Awakening d'emblée. Des réponses intégrées couvrent les véhicules (Sandbike, Treadwheel, Buggy, Sandcrawler et les ornithoptères Scout, Assault et Carrier), les régions (Hagga Basin, Désert profond, Polar Sink, Arrakeen, Harko Village), la tempête Coriolis, les vers des sables, l'épice, l'eau et les distilles, la chaleur, les boucliers, les Solari, les factions, le Landsraad et les cinq disciplines, sur Discord et dans le chat du jeu.
- Les recherches web consultent d'abord le wiki de Dune: Awakening (awakening.wiki), avant le wiki de l'univers de Dune et Wikipédia, pour que les questions sur le jeu obtiennent la réponse du jeu. `CHATBOT_GAME_WIKI_URL` le modifie, ou `none` le désactive.
- `/dune` est une référence rapide de Dune: Awakening. Commencez à taper un sujet (véhicules, régions, la tempête de Coriolis, vers des sables, épice, eau, boucliers, factions, classes et plus) et le bot répond avec les mêmes informations intégrées que son IA. Ajoutez `private` pour voir la réponse seul.
- Les concours. L'équipe en lance un avec `/giveaway start`, en indiquant le prix, la durée (jusqu'à 60 jours) et le nombre de gagnants. Les membres appuient sur **Participer** pour s'inscrire, ou à nouveau pour se retirer. À la fin, le bot tire les gagnants au hasard, marque la publication comme terminée et les mentionne. `/giveaway end` en termine un plus tôt, `/giveaway reroll` tire un gagnant de plus et `/giveaway list` affiche ceux en cours.
- Un compte à rebours de la tempête dans votre liste de salons. Définissez `STORM_COUNTDOWN_CHANNEL_ID` et le bot renomme ce salon toutes les 10 minutes avec le temps restant avant la prochaine tempête de Coriolis, par exemple « 🌪️ Tempête dans 2d 4h », dans la langue du serveur. Le bot a besoin de Gérer les salons sur celui-ci.
- Les résultats des courses hebdomadaires. Définissez `WEEKLY_RECAP_CHANNEL_ID` et, quand une semaine de la course Solaris ou de la course de donjons se termine, le bot y publie une fois les gagnants et les prix de la semaine. `WEEKLY_RECAP_ROLE_ID` peut mentionner un rôle à chaque publication.
- Trouvez-vous dans un classement. `/leaderboard solaris`, `playtime` et `pvp` acceptent un nom `player` et s'ouvrent sur la page de ce personnage, avec une ligne indiquant son rang. Une partie du nom suffit.
- `/leaderboard halloffame` affiche les personnages avec le plus de victoires hebdomadaires et les gagnants des quatre dernières semaines, depuis le nouveau Panthéon du tableau de bord.

### Corrections

- L'IA n'invente plus de réponses tirées d'autres jeux ou films. À la question « qu'est-ce qu'un ornithoptère Scout ? » dans le chat du jeu, elle l'avait présenté comme une speeder bike de Star Wars. Le chatbot, l'IA **Arrakis** en jeu et l'assistant de tickets considèrent maintenant chaque question comme portant sur Dune: Awakening, sauf si elle concerne clairement autre chose, et quand ils n'ont rien sur quoi s'appuyer, ils disent qu'ils ne savent pas au lieu de deviner.
- Les commandes slash ne se mettaient plus à jour en 2.0.17 : Discord refusait toute la liste des commandes avec « Command exceeds maximum size (8000) », car `/player`, avec ses descriptions traduites, dépassait la limite de 8 000 caractères par commande. Quelques-unes de ses descriptions d'options répétées sont maintenant plus courtes (« Dune player ID. », « Confirm this action. », « Console confirmation phrase. »), ce qui la ramène sous la limite, et un test vérifie désormais la taille de chaque commande dans chaque langue pour que cela ne se reproduise pas.

## [2.0.17] - 2026-12-04

### Ajouts

- Des classements en direct dans Discord, chacun dans son propre salon. Définissez `LEADERBOARD_SOLARIS_CHANNEL_ID`, `LEADERBOARD_DUNGEONS_CHANNEL_ID` et `LEADERBOARD_PLAYTIME_CHANNEL_ID`, et le bot publie chaque classement dans son salon et le tient à jour en modifiant la même publication, pour que les membres voient qui est en tête sans lancer de commande. La publication Solari montre la course de la semaine (prix et gagnants de la semaine dernière) et le top 10 de tous les temps avec la répartition banque, sur soi et stockage des bases ; la publication des donjons montre la course hebdomadaire des parcours et les parcours les plus rapides ; la publication du temps de jeu montre les dix personnages ayant le plus joué. Le bot vérifie toutes les 2 minutes (`LEADERBOARD_REFRESH_MINUTES`, de 1 à 60) et ne modifie une publication que si le classement a changé. Un classement sans salon défini est désactivé. Les publications ont le bouton Translate, et une publication supprimée revient à la vérification suivante.
- `/leaderboard playtime` classe chaque personnage selon son temps de jeu total, dix par page, traduit comme le reste du bot.

### Modifications

- Les réponses de l'IA n'affichent plus leurs sources. Le chatbot, l'IA **Arrakis** en jeu et l'assistant de tickets cherchent toujours en ligne pour des réponses à jour, mais les réponses ne se terminent plus par une ligne « Sources » ou « Source » ni par des liens vers les sites d'origine. Les réponses météo, dictionnaire, Steam et devises abandonnent aussi leur ligne de source, et les réponses que le bot a apprises dans le chat ne renvoient plus au message d'origine. Les titres d'actualité renvoient toujours à leurs articles.
- Les réponses de l'IA en jeu ne mettent plus de **@** devant le nom du joueur, puisque le chat du jeu ne peut mentionner personne. Une réponse s'écrit désormais « [Arrakis AI] NomDuJoueur … », en jeu et dans le salon passerelle Discord de la carte.

### Corrections

- La liaison de votre personnage ne reste plus bloquée quand le bot n'arrive pas à joindre le jeu. **Lier**, **Vérifier** et **Délier** répondent maintenant par un court message indiquant que le service de liaison du serveur de jeu n'est pas disponible pour l'instant, au lieu de l'erreur générique « Échec de l'interaction », que le jeton de l'adaptateur soit faux, que l'adaptateur soit éteint ou que le serveur soit hors ligne. `ADAPTER_TOKEN` est aussi nettoyé avant envoi (espaces, guillemets parasites et préfixe `Bearer ` collé par erreur sont retirés), et au démarrage le bot vérifie le jeton une fois et journalise un avertissement clair nommant `DUNE_DISCORD_ADAPTER_TOKEN` si la Console le refuse. Les nouveaux messages sont traduits comme le reste du bot.

## [2.0.16] - 2026-12-04

### Ajouts

- `/profile` montre davantage votre personnage. Une nouvelle section **Combat et activité** indique vos éliminations PvP, vos morts PvP et votre ratio K/D d'après l'historique de combat enregistré par la Console, vos parcours de donjon et votre temps de jeu total. **Monnaie** ajoute la Glace traitée que vous portez (mise à jour 1.6.0 du jeu), et **Signes vitaux** ajoute l'épuisement dû à la chaleur avec une étiquette **Insolation** et, dès que le jeu l'enregistre, la jauge de froid et le stade de gelure. Les nouvelles lignes sont traduites comme le reste du bot.
- La course hebdomadaire aux Solaris de `/leaderboard solaris` indique maintenant que les Solaris en banque, portés sur soi et stockés dans les bases comptent tous, et que les joueurs en jeu sont vérifiés toutes les 30 secondes. Le tableau de bord relit désormais toutes les 30 secondes chaque joueur en ligne, afin que le classement de la semaine suive ce que les joueurs gagnent entre ses mises à jour complètes.

### Corrections

- Le superviseur de mises à jour ne remplit plus la console de « Up to date » toutes les quelques minutes. Il affiche « Up to date » une fois au démarrage du bot, puis seulement quand la version change ; les vérifications qui ne trouvent rien de nouveau restent silencieuses. Les mises à jour trouvées, les installations et les vérifications en échec sont toujours journalisées comme avant.

## [2.0.15] - 2026-12-04

### Ajouts

- Interrogez l'IA depuis le jeu. Commencez un message du chat de carte par **Arrakis** suivi d'une question, comme « Arrakis quand arrive la prochaine tempête ? », et le chatbot du bot répond peu après dans le même chat de carte, marqué **[Arrakis AI]** et adressé à vous. Il sait tout ce que sait le chatbot Discord : la FAQ, les réponses apprises ou enseignées par l'équipe, la liste des commandes, les tempêtes, l'état du serveur, le classement Solari, les recherches web et, quand `CHATBOT_AI` est activé, le modèle d'IA du bot. La question et la réponse apparaissent aussi dans le salon passerelle Discord de la carte. Cela fonctionne sur les cartes de `CHAT_BRIDGE_ROUTES` et s'active dès que la passerelle de chat et le chatbot le sont ; définissez `GAME_CHAT_AI=off` pour l'arrêter. Chaque joueur peut poser une question toutes les 15 secondes (`GAME_CHAT_AI_COOLDOWN_SECONDS`) et chaque carte reçoit au plus 6 réponses par minute (`GAME_CHAT_AI_PER_MAP_PER_MINUTE`). `GAME_CHAT_AI_TRIGGER`, `GAME_CHAT_AI_TAG` et `GAME_CHAT_AI_MAX_LENGTH` (400 caractères) changent le mot, la marque et la longueur des réponses. Avec `GAME_CHAT_AI_GUILD_CHAT=on`, il répond aussi dans le chat de guilde (chat de guilde et de groupe sont le même en jeu), uniquement dans le chat de cette guilde, et ne publie jamais le chat de guilde sur Discord ; il lui faut l'écriture sur `chat.guild.*` et la lecture sur `chat.intercept`. Il ne répond jamais dans le chat de proximité ni en message privé.
- Un bouton **Translate · Übersetzen · Traduire** sur chaque publication du changelog. Les publications de version du forum changelog, chaque partie de leurs notes et `/changelog` ont maintenant ce bouton, qui vous montre une copie privée de toute la version dans votre langue Discord. Les notes viennent des notes de version traduites du tableau de bord ; une version pas encore traduite par le tableau de bord est traduite par le modèle d'IA du bot quand `CHATBOT_AI` est activé (le premier appui sur une version peut prendre quelques minutes sur le CPU, les suivants sont immédiats), sinon elle s'affiche en anglais avec une ligne qui le signale. Les publications de version existantes reçoivent le bouton au prochain démarrage du bot, par modification sur place, donc rien n'est republié.
- Le README du bot renvoie maintenant vers notre Discord communautaire, [discord.gg/UaFvK5ebGU](https://discord.gg/UaFvK5ebGU).

### Corrections

- Le bouton **Traduire** des publications automatiques termine maintenant sa copie privée par une note dans votre propre langue. Avant, les membres en espagnol, japonais et dans les autres nouvelles langues voyaient cette note en français.

## [2.0.14] - 2026-12-03

### Ajouts

- `/advent` affiche dans Discord le calendrier de l'Avent du tableau de bord : la case du jour et son cadeau gratuit en jeu, l'heure d'ouverture de la prochaine case (chaque jour à minuit, heure de l'Est, du 1er au 25 décembre), les cadeaux des cases précédentes encore ouvertes, et un bouton pour les récupérer sur le tableau de bord. Les cadeaux arrivent en jeu une à deux minutes après la déconnexion. Nécessite `DASHBOARD_URL`, comme `/roadmap`.
- Le bot parle 10 langues de plus. En plus de l'anglais, de l'allemand et du français, il répond désormais en chinois (simplifié et traditionnel), italien, japonais, coréen, polonais, portugais (Brésil), russe, espagnol (Espagne et Amérique latine) et turc. D'autres langues de Discord suivront dans les prochaines versions. Chaque membre reçoit les réponses aux commandes, boutons, menus, formulaires et suggestions d'autocomplétion dans la langue définie dans ses paramètres Discord, et les descriptions des commandes slash s'affichent dans cette langue dans le sélecteur de commandes de Discord. Le bouton **Traduire** des publications automatiques fonctionne aussi dans toutes ces langues. Les membres dont la langue Discord n'est pas dans la liste reçoivent la langue du serveur, puis l'anglais. `BOT_TRANSLATIONS=false` garde toujours toutes les réponses en anglais.
- Mises à jour automatiques plus rapides. Le superviseur de mises à jour vérifie maintenant GitHub toutes les 2 minutes (`AUTO_UPDATE_INTERVAL_MINUTES`, qui remplace `AUTO_UPDATE_INTERVAL_HOURS` ; l'ancien réglage fonctionne tant que le nouveau n'est pas défini). Sans `AUTO_UPDATE_GITHUB_TOKEN`, il vérifie au plus toutes les 5 minutes, car GitHub n'autorise que 60 requêtes anonymes par heure et par serveur ; avec un jeton, une réponse inchangée ne coûte rien. Quand la limite de GitHub est atteinte, il attend l'heure de réinitialisation de GitHub au lieu de redemander. Le signal de version du tableau de bord est lu toutes les 10 secondes au lieu de 30.
- Le bot peut recevoir lui-même le webhook de version de GitHub. Donnez un second port au serveur du bot dans le panel, définissez `AUTO_UPDATE_WEBHOOK_PORT` et `UPDATE_WEBHOOK_SECRET`, et pointez le webhook de version du dépôt du bot dessus : le bot se met à jour quelques secondes après une version, sans passer par le tableau de bord. Seuls les envois signés de versions du dépôt du bot lancent une vérification, et la version est toujours vérifiée comme d'habitude.
- Prise en charge du panel Pterodactyl pour les mises à jour. Avec `PTERODACTYL_URL` et une clé API d'application (`PTERODACTYL_APPLICATION_KEY`, Servers en lecture et écriture), le superviseur aligne la commande de démarrage et l'image Docker du serveur sur l'egg de chaque version qu'il installe, sans toucher aux réglages. Avec une clé API client (`PTERODACTYL_CLIENT_KEY`), il redémarre aussi le serveur une fois pour appliquer le changement. Les variables ajoutées par un egg plus récent sont nommées dans la console, car Pterodactyl ne peut pas modifier les eggs via son API. Le bot lui-même ne voit jamais ces clés.

### Corrections

- Le formulaire d'avis sur les tickets accepte « oui » et « non » dans la langue du membre (« Ja », « Nein », « Oui », « Sí », « はい », etc.). Avant, il n'acceptait que les mots anglais, et un « Nein » allemand ne tenait pas dans le champ.

### Mise à niveau

- Importez le nouvel egg du bot pour des vérifications toutes les 2 minutes (il remplace `AUTO_UPDATE_INTERVAL_HOURS` par `AUTO_UPDATE_INTERVAL_MINUTES`) et définissez `AUTO_UPDATE_GITHUB_TOKEN`. Le nouveau superviseur démarre au prochain redémarrage suivant cette mise à jour.

## [2.0.13] - 2026-12-02

### Ajouts

- Le bot parle allemand et français. Il répond à chaque membre dans la langue définie dans ses paramètres Discord : réponses aux commandes, boutons, menus, formulaires et suggestions d'autocomplétion arrivent en anglais, allemand ou français. Les membres sur une autre langue Discord reçoivent la langue du serveur si c'est l'allemand ou le français, sinon l'anglais. Les descriptions des commandes slash s'affichent aussi en allemand et en français dans le sélecteur de commandes de Discord, tandis que les noms de commandes restent les mêmes pour tous. Les publications que le bot fait de lui-même restent en anglais (voir le bouton Traduire ci-dessous), tout comme les publications de version et les cartes illustrées. Définissez `BOT_TRANSLATIONS=false` pour garder toutes les réponses en anglais.
- Un bouton **Traduire** sur les publications automatiques du bot. Les panneaux (règles, FAQ, rôles, tickets, musique, vocal et plus), les alertes de tempête et les messages de bienvenue ont maintenant un bouton **Translate · Übersetzen · Traduire** qui vous montre une copie privée de la publication dans votre langue Discord. Les panneaux existants reçoivent le bouton au prochain démarrage du bot.
- `/leaderboard dungeons` et `/leaderboard solaris` affichent en haut la course de la semaine : les trois personnages avec le plus de runs de donjon (ou le plus de Solaris gagnés) cette semaine, le prix de chaque place, et les gagnants de la semaine dernière avec les Solaris gagnés et s'ils ont été payés. Nécessite `DASHBOARD_URL` et `DASHBOARD_API_TOKEN`, comme les rappels Discord.
- Un **assistant de tickets** IA répond en premier aux membres dans leurs tickets de support. Il lit le formulaire du ticket et répond aussitôt à partir de la FAQ, des réponses apprises par l'équipe, de la liste des commandes et de recherches web, avec le modèle d'IA du chatbot quand `CHATBOT_AI` est activé. Chaque réponse a un bouton **Parler à l'équipe** et un bouton **Résolu, fermer le ticket**. Quand il ne peut pas aider, quand le membre demande une personne (en anglais, allemand ou français), après sa dernière réponse (`TICKET_ASSISTANT_MAX_REPLIES`, 4 par défaut), ou dès que l'équipe répond ou prend le ticket, il passe le ticket à l'équipe : il mentionne une fois les rôles de l'équipe, marque la carte du ticket **En attente de l'équipe** et ne répond plus jamais dans ce ticket, même après un redémarrage. Les signalements de joueurs vont directement à l'équipe (`TICKET_ASSISTANT_SKIP_CATEGORIES`). Désactivé par défaut : définissez `TICKET_ASSISTANT=true`. Le chatbot ne répond plus aux mentions dans les salons de tickets tant que l'assistant est actif.

### Modifications

- `/leaderboard solaris` compte les pièces Solaris stockées dans les bases d'un joueur, affichées « dans les bases » à côté des Solaris en banque et portés. Les bases partagées ne comptent que pour leur propriétaire, pour que rien ne soit compté deux fois.
