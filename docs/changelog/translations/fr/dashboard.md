# Arrakis Control Dashboard – Notes de version (français)

<!-- Traduction de docs/changelog/dashboard.md. Mêmes sections et même nombre de points que l'original, sinon la traduction n'est pas utilisée. -->

## [2.0.14] - 2026-12-03

### Nouvelles fonctionnalités

- **Calendrier de l'Avent** : une nouvelle page **Calendrier de l'Avent** dans Communauté compte 25 cases, une pour chaque jour du 1er décembre à Noël, avec un objet gratuit en jeu derrière chacune, des gobelets d'eau et kits de soin au début jusqu'aux lingots de plastanium, à la liqueur d'épice le soir du réveillon et à **The Emperor's Wings Mk6** le jour de Noël. Une nouvelle case s'ouvre chaque jour à minuit, heure de l'Est, avec un compte à rebours jusqu'à la suivante, et les cases manquées restent ouvertes jusqu'à fin décembre. Appuyez sur **Récupérer le cadeau** quand vous voulez, même en jouant : l'objet est ajouté à votre personnage lié une à deux minutes après la déconnexion. Un cadeau par case et par joueur.
- **Ambiance de Noël** : du 1er décembre au Nouvel An, une guirlande lumineuse scintille le long de la barre supérieure, qui prend un peu de rouge et de vert. Les lumières restent fixes quand votre appareil demande moins d'animations.
- **10 langues de plus** : en plus de l'anglais, de l'allemand et du français, vous pouvez maintenant choisir le chinois (simplifié ou traditionnel), l'italien, le japonais, le coréen, le polonais, le portugais (Brésil), le russe, l'espagnol ou le turc dans le menu des langues en bas de page. Chaque page, les menus et la page de connexion sont traduits, et les dates et nombres suivent votre langue. À votre première visite, le tableau de bord choisit la langue de votre navigateur si elle en fait partie. D'autres langues de Discord suivront dans les prochaines versions.
- **Carte de Polar Sink** : le sud gelé de la mise à jour 1.6.0 a sa propre carte en direct dans Cartes, avec l'image de carte du niveau, le calque **Plateforme de glace** (désactivez-le pour voir sous la glace) et les **Régions** Calotte glaciaire, Toundra polaire et Concession de Shakkad. Les grottes polaires, le donjon Facility, les sources de chaleur et les nouvelles ressources Glace glaciaire, Plastique récupéré et Pièces irradiées s'affichent avec leurs icônes du jeu. C'est une carte plate ; la vue 3D reste sur Hagga Basin et le Désert profond.
- **Images d'objets de la 1.6.0** : 408 nouvelles images d'objets de la mise à jour 1.6.0, et 49 existantes dont le visuel a changé, pour que le stockage, les véhicules et le marché montrent le nouvel équipement.
- **Terrain du Désert profond plus net** : la carte plate du Désert profond est dessinée avec un moteur de rendu plus récent. La roche est peinte avec les textures du jeu et éclairée avec ses propres normales, les fentes des falaises sont fermées, les murs de bouclier et le sable au-delà du bord de la carte sont dessinés, et les petites zones s'affichent plus vite. Un nouveau calque **Lignes d'altitude** marque les changements de hauteur, que l'ombrage seul ne peut pas montrer vu d'en haut.
- **Mises à jour automatiques plus rapides** : le superviseur de mises à jour vérifie maintenant GitHub toutes les 2 minutes (`AUTO_UPDATE_INTERVAL_MINUTES`, qui remplace `AUTO_UPDATE_INTERVAL_HOURS` ; l'ancien réglage fonctionne tant que le nouveau n'est pas défini). Sans `AUTO_UPDATE_GITHUB_TOKEN`, il vérifie au plus toutes les 5 minutes, car GitHub n'autorise que 60 requêtes anonymes par heure et par serveur ; avec un jeton, une réponse inchangée ne coûte rien. Quand la limite de GitHub est atteinte, il attend l'heure de réinitialisation de GitHub au lieu de redemander. Avec le webhook de version sur `/api/v2/updates/github`, une nouvelle version s'installe maintenant en environ 10 secondes au lieu de 30.
- **Prise en charge du panel Pterodactyl pour les mises à jour** : avec `PTERODACTYL_URL` et une clé API d'application (`PTERODACTYL_APPLICATION_KEY`, Servers en lecture et écriture), le superviseur aligne la commande de démarrage et l'image Docker du serveur sur l'egg de chaque version qu'il installe, sans toucher aux réglages. Avec une clé API client (`PTERODACTYL_CLIENT_KEY`), il redémarre aussi le serveur une fois pour appliquer le changement. Les variables ajoutées par un egg plus récent sont nommées dans la console, car Pterodactyl ne peut pas modifier les eggs via son API. Le tableau de bord lui-même ne voit jamais ces clés.

### Corrections

- **Secteurs du Désert profond corrects** : la grille des secteurs et chaque étiquette de secteur utilisent maintenant les cellules que le jeu dessine lui-même (environ 269 650 sur 269 217 unités). Les anciens carrés de 250 000 unités plaçaient tout ce qui s'éloignait un peu du centre dans le mauvais secteur, sur la carte, dans les expéditions et dans les liens de points de passage.
- **Les véhicules restent sur leur carte** : chaque carte n'affiche plus que les véhicules dont l'entrée nomme cette carte, donc un véhicule du Désert profond n'apparaît plus sur Hagga Basin.
- **Les nouveaux types de marqueurs ont leur ligne de légende** : la légende de la carte liste chaque type de marqueur de la lecture en cours, y compris ceux que le jeu ajoute plus tard, au lieu des seuls types déjà connus.

### Notes de mise à niveau

- Le calendrier de l'Avent livre les objets via la Console comme les récompenses de saison, il lui faut donc `DUNE_API_KEY` avec l'accès en écriture aux joueurs. Sans elle, les récupérations sont conservées et les objets arrivent une fois la livraison configurée. `ADVENT_CALENDAR=false` désactive le calendrier, et `HOLIDAY_THEME` (`auto`, `on` ou `off`) contrôle l'ambiance de Noël.
- Polar Sink nécessite une Console qui connaît la mise à jour 1.6.0. Une Console plus ancienne affiche « Polar Sink needs a Console updated for game update 1.6.0 » sur cette page et rien d'autre ne change. Les positions viennent du client de test 1.6.0 et doivent encore être confirmées sur un vrai serveur 1.6.0.
- Le nouveau terrain nécessite, comme avant, un navigateur avec WebGL2 et la prise en charge des textures BC7 ; sinon l'image plate de la carte s'affiche. Il télécharge environ 12 Mo une fois et les garde en cache, et une réinitialisation de Coriolis ne retélécharge qu'environ 0,25 Mo.
- L'egg du tableau de bord utilise maintenant l'image `ghcr.io/ptero-eggs/yolks:nodejs_22` (Node.js 22, du projet d'eggs Pterodactyl maintenu) au lieu de `ghcr.io/pterodactyl/yolks:nodejs_22`. Importez le nouvel egg ; les serveurs sur l'ancienne image continuent de fonctionner, et avec l'intégration du panel configurée, le superviseur les bascule et redémarre une fois. Sinon, changez l'image dans l'onglet Startup du serveur.
- Pour des vérifications toutes les 2 minutes, importez le nouvel egg des deux applications (il remplace `AUTO_UPDATE_INTERVAL_HOURS` par `AUTO_UPDATE_INTERVAL_MINUTES`) et définissez `AUTO_UPDATE_GITHUB_TOKEN` (un jeton fine-grained sans permission suffit). Le nouveau superviseur démarre au prochain redémarrage suivant cette mise à jour.

## [2.0.13] - 2026-12-02

### Nouvelles fonctionnalités

- **Course hebdomadaire de donjons avec prix** : le classement des donjons a un nouvel onglet **Cette semaine**. Chaque donjon terminé pendant la semaine (de lundi à lundi, UTC) compte comme un run pour chaque personnage du groupe, quelle que soit la difficulté. Le plus de runs gagne, et à égalité, celui qui y est arrivé en premier passe devant. Les gagnants de la semaine dernière sont affichés avec leur prix, et les prix sont payés en Solaris. Définissez les montants avec `DUNGEON_WEEKLY_PRIZES`, par exemple `500000,250000,100000`.
- **Les pièces de votre base comptent** : le classement Solaris ajoute maintenant à votre total les pièces Solaris stockées dans vos bases, dans une nouvelle colonne **Dans les bases**. Déplacer des pièces entre vos poches et votre base ne compte plus comme un gain ou une perte de la semaine. Les bases partagées ne comptent que pour leur propriétaire, pour que rien ne soit compté deux fois.

### Corrections

- **Les prix hebdomadaires sont payés automatiquement** : les gagnants n'ont plus à chercher un bouton **Récupérer le prix**. Une fois la semaine close, le prix complet de chaque gagnant est versé sur son compte en banque la prochaine fois qu'il est déconnecté du jeu, en général en une à deux minutes. Les gagnants de la semaine dernière indiquent maintenant si chaque prix est **Payé**, **Payé hors ligne** ou **En vérification**. Le nombre à côté d'un gagnant, comme +1 624, est ce qu'il a gagné cette semaine, pas ce qui lui a été versé.

### Notes de mise à niveau

- Les prix des semaines précédentes jamais récupérés (jusqu'à huit semaines en arrière) sont payés automatiquement après la mise à jour, dès que chaque gagnant est hors ligne. Les paiements nécessitent toujours `DUNE_API_KEY` avec l'accès en écriture aux joueurs.
- `DUNGEON_WEEKLY_PRIZES` est nouveau et vide par défaut (classement seulement). La première lecture des donjons après la mise à jour marque seulement le début du comptage, donc les runs d'avant la mise à jour ne comptent pas.
- Le classement Solaris lit maintenant les bases de chaque personnage, donc sa première actualisation après la mise à jour prend un peu plus de temps. Le stockage des bases qui commence à compter ne change le gain hebdomadaire de personne.
