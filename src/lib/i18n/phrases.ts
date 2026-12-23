import { extraCatalog, isExtraLocale } from './catalog';
import type { Locale } from './locales';
import { PAGE_ROWS } from './page-phrases';

/**
 * Page text by its English wording (#34): page headers, notices, empty and error states, the landing page and the
 * sign-in page. Shared components translate through `translatePhrase`, so a page only needs its English text to be
 * listed here. German and French sit beside the English; every other language keeps its text by the same English
 * wording in `catalogs/<code>.json`. Text that is not listed stays English. Game names (Hagga Basin, CHOAM, Solaris, ...) are kept.
 */
type Row = readonly [en: string, de: string, fr: string];

const ROWS: readonly Row[] = [
  ['Audit log', 'Prüfprotokoll', 'Journal d’audit'],
  [
    'Sign-ins, refusals and every staff action, newest first. Secrets and passwords are never recorded.',
    'Anmeldungen, Ablehnungen und jede Team-Aktion, die neuesten zuerst. Geheimnisse und Passwörter werden nie gespeichert.',
    'Connexions, refus et chaque action de l’équipe, les plus récents d’abord. Les secrets et mots de passe ne sont jamais enregistrés.',
  ],
  ['Site controls', 'Seitensteuerung', 'Contrôles du site'],
  [
    'Put a banner on every page or switch the member pages into maintenance mode.',
    'Ein Banner auf jeder Seite zeigen oder die Mitgliederseiten in den Wartungsmodus schalten.',
    'Afficher une bannière sur chaque page ou passer les pages membres en mode maintenance.',
  ],
  [
    'Look up a member by Discord user ID. Timeouts and bans only affect the dashboard, never Discord or the game.',
    'Ein Mitglied über die Discord-Benutzer-ID suchen. Sperren gelten nur für das Dashboard, nie für Discord oder das Spiel.',
    'Rechercher un membre par son identifiant Discord. Les exclusions ne concernent que le tableau de bord, jamais Discord ni le jeu.',
  ],
  [
    "Moderator tools for this dashboard. Actions that change someone's access ask you to confirm it is you first.",
    'Moderationswerkzeuge für dieses Dashboard. Aktionen, die den Zugang eines Mitglieds ändern, fragen zuerst nach deiner Bestätigung.',
    'Outils de modération de ce tableau de bord. Les actions qui modifient l’accès d’un membre vous demandent d’abord de confirmer votre identité.',
  ],
  ['Owners only', 'Nur für Inhaber', 'Propriétaires uniquement'],
  [
    'Who runs this dashboard and how it is protected. Owners also have every administrator and moderator tool.',
    'Wer dieses Dashboard betreibt und wie es geschützt ist. Inhaber haben auch alle Administrations- und Moderationswerkzeuge.',
    'Qui gère ce tableau de bord et comment il est protégé. Les propriétaires ont aussi tous les outils d’administration et de modération.',
  ],
  ['Security', 'Sicherheit', 'Sécurité'],
  [
    'Mandatory two-step for staff, an emergency lockdown and the audit log export.',
    'Pflicht-Zwei-Schritt für das Team, eine Notfallsperre und der Export des Prüfprotokolls.',
    'Double vérification obligatoire pour l’équipe, verrouillage d’urgence et export du journal d’audit.',
  ],
  [
    "Browse the dashboard's Redis and the bot's PostgreSQL, read-only.",
    'Redis des Dashboards und PostgreSQL des Bots durchsuchen, nur lesend.',
    'Parcourir le Redis du tableau de bord et le PostgreSQL du bot, en lecture seule.',
  ],
  ['Staff', 'Team', 'Équipe'],
  [
    'Give or take dashboard moderator and administrator access.',
    'Moderations- und Administrationszugang zum Dashboard vergeben oder entziehen.',
    'Accorder ou retirer l’accès modérateur et administrateur du tableau de bord.',
  ],
  ['Weekly prize payments', 'Wöchentliche Preisauszahlungen', 'Paiements des prix hebdomadaires'],
  [
    "Weekly leaderboard prizes the game server did not confirm. Check the winner's Solaris in the Console, then settle each one.",
    'Wöchentliche Ranglistenpreise, die der Spielserver nicht bestätigt hat. Prüfe die Solaris des Gewinners in der Console und kläre dann jeden Fall.',
    "Prix hebdomadaires du classement que le serveur de jeu n'a pas confirmés. Vérifiez les Solaris du gagnant dans la Console, puis réglez chacun.",
  ],
  [
    'Our community and other Dune: Awakening streamers live on Twitch.',
    'Unsere Community und andere Dune: Awakening-Streamer live auf Twitch.',
    'Notre communauté et d’autres streamers Dune: Awakening en direct sur Twitch.',
  ],
  ['Live from our community', 'Live aus unserer Community', 'En direct de notre communauté'],
  ['Also live in Dune: Awakening', 'Außerdem live in Dune: Awakening', 'Aussi en direct sur Dune: Awakening'],
  ['watching', 'Zuschauer', 'spectateurs'],
  ['Pictures and videos', 'Bilder und Videos', 'Images et vidéos'],
  [
    'Optional. Up to 4 files, 50 MB each: PNG, JPG, GIF, WebP, MP4, WebM or MOV.',
    'Optional. Bis zu 4 Dateien mit je 50 MB: PNG, JPG, GIF, WebP, MP4, WebM oder MOV.',
    'Facultatif. Jusqu’à 4 fichiers de 50 Mo chacun : PNG, JPG, GIF, WebP, MP4, WebM ou MOV.',
  ],
  [
    'Up to 4 files fit on one announcement.',
    'Eine Ankündigung fasst bis zu 4 Dateien.',
    'Une annonce accepte jusqu’à 4 fichiers.',
  ],
  [
    'Each file can be at most 50 MB.',
    'Jede Datei darf höchstens 50 MB groß sein.',
    'Chaque fichier peut faire au plus 50 Mo.',
  ],
  // Page headers
  ['Actionable inbox', 'Aufgaben-Posteingang', 'Boîte de réception'],
  ['Activity views', 'Aktivitätsansichten', "Vues d'activité"],
  ['Administration', 'Verwaltung', 'Administration'],
  ['Administrators only', 'Nur für Administratoren', 'Administrateurs uniquement'],
  ['Base Marketplace', 'Basis-Marktplatz', 'Marché des bases'],
  ['Base preview', 'Basisvorschau', 'Aperçu de base'],
  ['Base upkeep', 'Basisunterhalt', 'Entretien des bases'],
  ['Bases', 'Basen', 'Bases'],
  ['Built by the community', 'Von der Community gebaut', 'Construit par la communauté'],
  ['CHOAM exchange', 'CHOAM-Börse', 'Bourse CHOAM'],
  ['Character', 'Charakter', 'Personnage'],
  [
    'Choose what leaves your private workspace',
    'Wähle, was deinen privaten Bereich verlässt',
    'Choisissez ce qui quitte votre espace privé',
  ],
  ['Community', 'Community', 'Communauté'],
  ['Community calendar', 'Community-Kalender', 'Calendrier communautaire'],
  ['Community events', 'Community-Events', 'Événements communautaires'],
  ['Community guidance', 'Hilfe aus der Community', 'Entraide communautaire'],
  ['Community records', 'Community-Rekorde', 'Records communautaires'],
  ['Community recruitment', 'Rekrutierung in der Community', 'Recrutement communautaire'],
  ['Community safety', 'Sicherheit der Community', 'Sécurité de la communauté'],
  [
    "Deposits and withdrawals that have not finished. Resolve one only after checking the player's Solaris in the Console.",
    'Einzahlungen und Auszahlungen, die nicht abgeschlossen sind. Löse eine erst, nachdem du die Solaris des Spielers in der Console geprüft hast.',
    "Dépôts et retraits non terminés. N'en réglez un qu'après avoir vérifié les Solaris du joueur dans la Console.",
  ],
  ['Dungeon leaderboard', 'Dungeon-Rangliste', 'Classement des donjons'],
  ['Evidence and judging', 'Nachweise und Bewertung', 'Preuves et jugement'],
  ['Expeditions', 'Expeditionen', 'Expéditions'],
  ['Fairness', 'Fairness', 'Équité'],
  ['Fleet', 'Flotte', 'Flotte'],
  ['Game history', 'Spielverlauf', 'Historique des parties'],
  ['Guilds', 'Gilden', 'Guildes'],
  ['Health overview', 'Zustandsübersicht', "Vue d'ensemble de l'état"],
  [
    'Hide or remove base listings. Reports arrive as Base listing cases in Moderator cases.',
    'Basis-Anzeigen ausblenden oder entfernen. Meldungen kommen als Fälle für Basis-Anzeigen unter Moderationsfälle an.',
    'Masquez ou retirez des annonces de base. Les signalements arrivent comme dossiers « annonces de base » dans les dossiers de modération.',
  ],
  [
    'Keep tasks, projects and goals together, with links to the things you are working on.',
    'Halte Aufgaben, Projekte und Ziele zusammen, mit Links zu dem, woran du gerade arbeitest.',
    'Regroupez tâches, projets et objectifs, avec des liens vers ce sur quoi vous travaillez.',
  ],
  ['Least-privilege review', 'Prüfung nach dem Prinzip der minimalen Rechte', 'Revue du moindre privilège'],
  ['Live chat', 'Live-Chat', 'Chat en direct'],
  [
    'Live numbers from this dashboard process since it started. The same data is available to Prometheus at /api/metrics.',
    'Live-Werte dieses Dashboard-Prozesses seit seinem Start. Dieselben Daten stehen Prometheus unter /api/metrics zur Verfügung.',
    'Chiffres en direct de ce processus du tableau de bord depuis son démarrage. Les mêmes données sont disponibles pour Prometheus sur /api/metrics.',
  ],
  ['Market', 'Markt', 'Marché'],
  ['Market planner', 'Marktplaner', 'Planificateur de marché'],
  ['Marketplace moderation', 'Moderation des Marktplatzes', 'Modération du marché'],
  ['Member sharing', 'Teilen mit Mitgliedern', 'Partage entre membres'],
  ['Moderation', 'Moderation', 'Modération'],
  ['Moderator cases', 'Moderationsfälle', 'Dossiers de modération'],
  ['My guild', 'Meine Gilde', 'Ma guilde'],
  ['My reports', 'Meine Meldungen', 'Mes signalements'],
  [
    'Operator tools for this dashboard. Actions that change data ask you to confirm it is you first.',
    'Betreiberwerkzeuge für dieses Dashboard. Aktionen, die Daten ändern, fragen zuerst nach, ob du es wirklich bist.',
    "Outils d'exploitation de ce tableau de bord. Les actions qui modifient des données vous demandent d'abord de confirmer votre identité.",
  ],
  ['Personal data', 'Persönliche Daten', 'Données personnelles'],
  ['Personal inventory', 'Persönliches Inventar', 'Inventaire personnel'],
  ['Personal tasks', 'Persönliche Aufgaben', 'Tâches personnelles'],
  ['Player assistance', 'Spielerhilfe', 'Aide aux joueurs'],
  ['Privacy center', 'Datenschutzzentrum', 'Centre de confidentialité'],
  [
    'Private alerts, checklists, reminders and plans for the bases your linked character can inspect. Plans never perform game actions.',
    'Private Warnungen, Checklisten, Erinnerungen und Pläne für die Basen, die dein verknüpfter Charakter einsehen kann. Pläne führen nie Aktionen im Spiel aus.',
    'Alertes, listes de contrôle, rappels et plans privés pour les bases que votre personnage lié peut consulter. Les plans ne font jamais d’action dans le jeu.',
  ],
  [
    'Private goals, plans and notes for your linked character. Game readings are read-only observations; nothing here changes the game.',
    'Private Ziele, Pläne und Notizen für deinen verknüpften Charakter. Spieldaten werden nur gelesen; nichts hier verändert das Spiel.',
    'Objectifs, plans et notes privés pour votre personnage lié. Les données du jeu sont lues seulement ; rien ici ne modifie le jeu.',
  ],
  ['Progression', 'Fortschritt', 'Progression'],
  ['Real Solaris at stake', 'Echte Solaris im Einsatz', 'De vrais Solaris en jeu'],
  ['Real-time communications', 'Echtzeit-Kommunikation', 'Communications en temps réel'],
  ['Redis backups', 'Redis-Sicherungen', 'Sauvegardes Redis'],
  ['Rescue request', 'Rettungsanfrage', 'Demande de secours'],
  ['Rules and help', 'Regeln und Hilfe', 'Règles et aide'],
  [
    'Scheduled copies of guild data, recruitment, seasons, the marketplace and other dashboard records.',
    'Geplante Kopien von Gildendaten, Rekrutierung, Saisons, Marktplatz und anderen Dashboard-Daten.',
    'Copies planifiées des données de guilde, du recrutement, des saisons, du marché et des autres données du tableau de bord.',
  ],
  ['Service availability', 'Verfügbarkeit der Dienste', 'Disponibilité des services'],
  ['Service status', 'Dienststatus', 'État du service'],
  ['Share a base', 'Basis teilen', 'Partager une base'],
  ['Shared plans', 'Geteilte Pläne', 'Plans partagés'],
  ['Signed-in devices', 'Angemeldete Geräte', 'Appareils connectés'],
  ['Solaris leaderboard', 'Solaris-Rangliste', 'Classement Solaris'],
  ['Solaris transfers', 'Solaris-Überweisungen', 'Transferts de Solaris'],
  ['Storage', 'Lager', 'Stockage'],
  ['Vehicles', 'Fahrzeuge', 'Véhicules'],
  [
    'Voluntarily shared with dashboard members',
    'Freiwillig mit Dashboard-Mitgliedern geteilt',
    'Partagé volontairement avec les membres',
  ],
  ['Wallet', 'Wallet', 'Portefeuille'],
  ['Year in review', 'Jahresrückblick', "Bilan de l'année"],
  ['Your account', 'Dein Konto', 'Votre compte'],
  ['Your character', 'Dein Charakter', 'Votre personnage'],
  ['Your community', 'Deine Community', 'Votre communauté'],
  ['Your dashboard, by activity', 'Dein Dashboard, nach Aktivität', 'Votre tableau de bord, par activité'],
  ['Your field dispatches', 'Deine Einsatzberichte', 'Vos rapports de terrain'],
  ['Your holdings', 'Deine Besitztümer', 'Vos possessions'],
  ['Your next steps', 'Deine nächsten Schritte', 'Vos prochaines étapes'],
  ['Your profile', 'Dein Profil', 'Votre profil'],
  ['Your saved dashboard content', 'Deine gespeicherten Dashboard-Inhalte', 'Vos contenus enregistrés'],
  ['Your world at a glance', 'Deine Welt auf einen Blick', "Votre monde en un coup d'œil"],
  ['Holdings', 'Besitztümer', 'Possessions'],
  ['Portal', 'Portal', 'Portail'],

  // Shared states
  ['Try again', 'Erneut versuchen', 'Réessayer'],
  ['Retry', 'Erneut versuchen', 'Réessayer'],
  ['Signal lost', 'Signal verloren', 'Signal perdu'],
  ['Something went wrong', 'Etwas ist schiefgelaufen', "Une erreur s'est produite"],
  [
    'The console hit an unexpected fault. Nothing was changed. Try the request again.',
    'Ein unerwarteter Fehler ist aufgetreten. Es wurde nichts geändert. Versuch es noch einmal.',
    "Une erreur inattendue s'est produite. Rien n'a été modifié. Réessayez.",
  ],
  ['Lost in the dunes', 'In den Dünen verirrt', 'Perdu dans les dunes'],
  ['Page not found', 'Seite nicht gefunden', 'Page introuvable'],
  [
    'That route does not exist, or you do not have access to it.',
    'Diese Seite gibt es nicht, oder du hast keinen Zugriff darauf.',
    "Cette page n'existe pas, ou vous n'y avez pas accès.",
  ],
  ['Back to the landing page', 'Zurück zur Startseite', "Retour à la page d'accueil"],
  [
    'Administrator access could not be verified',
    'Administratorzugriff konnte nicht bestätigt werden',
    "L'accès administrateur n'a pas pu être vérifié",
  ],

  // Sign-in page
  ['Enter the sietch', 'Betritt den Sietch', 'Entrez dans le sietch'],
  [
    'Sign in to command your holdings, market listings, vehicles and bases. Your session stays open for 30 days until you sign out.',
    'Melde dich an, um deine Besitztümer, Marktangebote, Fahrzeuge und Basen zu verwalten. Deine Sitzung bleibt 30 Tage offen, bis du dich abmeldest.',
    "Connectez-vous pour gérer vos possessions, annonces, véhicules et bases. Votre session reste ouverte 30 jours jusqu'à votre déconnexion.",
  ],
  [
    'Discord is your identity and guild proof.',
    'Discord ist dein Ausweis und dein Gildennachweis.',
    'Discord est votre identité et votre preuve de guilde.',
  ],
  [
    'Add a password afterwards to sign in with your email.',
    'Lege danach ein Passwort fest, um dich mit deiner E-Mail anzumelden.',
    'Ajoutez ensuite un mot de passe pour vous connecter avec votre e-mail.',
  ],

  // Landing page
  [
    'Dune: Awakening community dashboard',
    'Community-Dashboard für Dune: Awakening',
    'Tableau de bord communautaire Dune: Awakening',
  ],
  [
    'A modern command center for Dune: Awakening servers, players, guilds, and communities.',
    'Eine moderne Kommandozentrale für Server, Spieler, Gilden und Communities von Dune: Awakening.',
    'Un centre de commande moderne pour les serveurs, joueurs, guildes et communautés de Dune: Awakening.',
  ],
  [
    'Sign in with Discord to see your character and holdings, explore the map, join a guild, share base designs and, where your server has it enabled, talk to the game in live chat. Server operators get an audited administration panel for the same Console.',
    'Melde dich mit Discord an, um deinen Charakter und deine Besitztümer zu sehen, die Karte zu erkunden, einer Gilde beizutreten, Basis-Designs zu teilen und, wenn dein Server es eingeschaltet hat, im Live-Chat mit dem Spiel zu schreiben. Serverbetreiber erhalten einen protokollierten Verwaltungsbereich für dieselbe Console.',
    'Connectez-vous avec Discord pour voir votre personnage et vos possessions, explorer la carte, rejoindre une guilde, partager des plans de base et, si votre serveur l’a activé, discuter avec le jeu dans le chat en direct. Les opérateurs disposent d’un espace d’administration journalisé pour la même Console.',
  ],
  [
    'Use your dashboard to see your character and holdings, explore the map, join a guild, share base designs and, where your server has it enabled, talk to the game in live chat. Server operators get an audited administration panel for the same Console.',
    'Nutze dein Dashboard, um deinen Charakter und deine Besitztümer zu sehen, die Karte zu erkunden, einer Gilde beizutreten, Basis-Designs zu teilen und, wenn dein Server es eingeschaltet hat, im Live-Chat mit dem Spiel zu schreiben. Serverbetreiber erhalten einen protokollierten Verwaltungsbereich für dieselbe Console.',
    'Utilisez votre tableau de bord pour voir votre personnage et vos possessions, explorer la carte, rejoindre une guilde, partager des plans de base et, si votre serveur l’a activé, discuter avec le jeu dans le chat en direct. Les opérateurs disposent d’un espace d’administration journalisé pour la même Console.',
  ],
  ['Open dashboard', 'Dashboard öffnen', 'Ouvrir le tableau de bord'],
  ['Sign in with Discord', 'Mit Discord anmelden', 'Se connecter avec Discord'],
  ['Explore features', 'Funktionen entdecken', 'Découvrir les fonctionnalités'],
  ['Join our Discord', 'Tritt unserem Discord bei', 'Rejoignez notre Discord'],
  ['Overview', 'Überblick', 'Aperçu'],
  [
    'One dashboard for players, communities and operators',
    'Ein Dashboard für Spieler, Communities und Betreiber',
    'Un tableau de bord pour les joueurs, les communautés et les opérateurs',
  ],
  ['For players', 'Für Spieler', 'Pour les joueurs'],
  [
    'Your character, holdings, storage and vehicles, read from the game server through your linked character.',
    'Dein Charakter, deine Besitztümer, Lager und Fahrzeuge, gelesen vom Spielserver über deinen verknüpften Charakter.',
    'Votre personnage, vos possessions, votre stockage et vos véhicules, lus depuis le serveur de jeu via votre personnage lié.',
  ],
  ['For communities', 'Für Communities', 'Pour les communautés'],
  [
    'Guild recruitment and rosters, a shared base marketplace, and chat between the game and the dashboard.',
    'Gildenrekrutierung und Mitgliederlisten, ein gemeinsamer Basis-Marktplatz und Chat zwischen Spiel und Dashboard.',
    'Recrutement et listes de membres des guildes, un marché de bases partagé et un chat entre le jeu et le tableau de bord.',
  ],
  ['For operators', 'Für Betreiber', 'Pour les opérateurs'],
  [
    'Self-hosted on Node.js and Redis, with background workers that recover interrupted transfers and rewards safely and an audit trail.',
    'Selbst gehostet auf Node.js und Redis, mit Hintergrundprozessen, die unterbrochene Überweisungen und Belohnungen sicher wiederherstellen, und einem Prüfprotokoll.',
    'Auto-hébergé sur Node.js et Redis, avec des tâches de fond qui reprennent en toute sécurité les transferts et récompenses interrompus, et un journal d’audit.',
  ],
  ['Features', 'Funktionen', 'Fonctionnalités'],
  ['What you can do with it', 'Was du damit machen kannst', 'Ce que vous pouvez en faire'],
  ['Maps', 'Karten', 'Cartes'],
  ['Interactive 2D and 3D maps', 'Interaktive 2D- und 3D-Karten', 'Cartes interactives 2D et 3D'],
  [
    'Hagga Basin and the Deep Desert, with markers, your bases, vehicles and online players. Switch between a flat map and 3D terrain; if a browser cannot run WebGL2, the 2D map still works.',
    'Hagga Basin und die Tiefe Wüste, mit Markierungen, deinen Basen, Fahrzeugen und Spielern online. Wechsle zwischen flacher Karte und 3D-Gelände; kann ein Browser kein WebGL2, funktioniert die 2D-Karte trotzdem.',
    'Hagga Basin et le Désert profond, avec marqueurs, vos bases, véhicules et joueurs en ligne. Passez d’une carte plane au terrain 3D ; si un navigateur ne gère pas WebGL2, la carte 2D fonctionne quand même.',
  ],
  [
    'Find a base, vehicle or location by name',
    'Finde eine Basis, ein Fahrzeug oder einen Ort nach Namen',
    'Trouvez une base, un véhicule ou un lieu par son nom',
  ],
  [
    'Turn marker layers on and off, with contours and a top-down view',
    'Markierungsebenen ein- und ausschalten, mit Höhenlinien und Draufsicht',
    'Activez ou masquez les calques de marqueurs, avec courbes de niveau et vue de dessus',
  ],
  [
    'An optional realtime layer, when the server provides realtime data',
    'Eine optionale Echtzeit-Ebene, wenn der Server Echtzeitdaten liefert',
    'Un calque temps réel optionnel, quand le serveur fournit des données en temps réel',
  ],
  ['Open the map', 'Karte öffnen', 'Ouvrir la carte'],
  [
    'Recruit, apply and run a guild',
    'Rekrutieren, bewerben und eine Gilde führen',
    'Recruter, postuler et diriger une guilde',
  ],
  [
    'A directory of published recruitment listings. Players apply with the questions a guild chooses; leaders review applications and manage the roster from the same place.',
    'Ein Verzeichnis veröffentlichter Rekrutierungsanzeigen. Spieler bewerben sich mit den Fragen, die eine Gilde wählt; Anführer prüfen Bewerbungen und verwalten die Mitglieder am selben Ort.',
    'Un annuaire des annonces de recrutement publiées. Les joueurs postulent avec les questions choisies par la guilde ; les chefs examinent les candidatures et gèrent les membres au même endroit.',
  ],
  [
    'Application questions: short text, paragraphs, dropdowns, time zones, checkboxes and numbers',
    'Bewerbungsfragen: kurzer Text, Absätze, Auswahllisten, Zeitzonen, Kontrollkästchen und Zahlen',
    'Questions de candidature : texte court, paragraphes, listes, fuseaux horaires, cases à cocher et nombres',
  ],
  [
    'Leader-only settings, roster management and application inbox',
    'Einstellungen nur für Anführer, Mitgliederverwaltung und Bewerbungseingang',
    'Paramètres réservés au chef, gestion des membres et boîte des candidatures',
  ],
  [
    'Private chat between applicants and the guild leader',
    'Privater Chat zwischen Bewerbern und Gildenanführer',
    'Chat privé entre candidats et chef de guilde',
  ],
  ['Browse the Guild Directory', 'Gildenverzeichnis durchsuchen', "Parcourir l'annuaire des guildes"],
  ['And around it', 'Und rundherum', 'Et autour'],
  ['More of the world, in one place', 'Mehr von der Welt, an einem Ort', 'Plus du monde, au même endroit'],
  ['Character and holdings', 'Charakter und Besitztümer', 'Personnage et possessions'],
  [
    'Progression, factions and inventory for your character, plus owned and shared bases, base storage and a 3D preview of the bases you own.',
    'Fortschritt, Fraktionen und Inventar deines Charakters, dazu eigene und geteilte Basen, Basislager und eine 3D-Vorschau deiner Basen.',
    'Progression, factions et inventaire de votre personnage, plus les bases possédées et partagées, leur stockage et un aperçu 3D de vos bases.',
  ],
  [
    'The vehicles you can access, with your access level, status and the location data the Console provides.',
    'Die Fahrzeuge, auf die du zugreifen kannst, mit Zugriffsstufe, Zustand und den Standortdaten der Console.',
    'Les véhicules auxquels vous avez accès, avec votre niveau d’accès, leur état et la position fournie par la Console.',
  ],
  ['CHOAM market', 'CHOAM-Markt', 'Marché CHOAM'],
  [
    'Exchange items grouped by item with full-precision prices, the listings behind them, and your own listings.',
    'Börsenartikel nach Gegenstand gruppiert mit genauen Preisen, den Angeboten dahinter und deinen eigenen Angeboten.',
    'Les objets de la bourse regroupés par objet avec des prix exacts, les annonces correspondantes et vos propres annonces.',
  ],
  [
    'Share a base blueprint with a front picture. Others browse the newest layouts, inspect them in an interactive preview and import them.',
    'Teile einen Basis-Bauplan mit Frontbild. Andere durchsuchen die neuesten Layouts, sehen sie in einer interaktiven Vorschau an und importieren sie.',
    'Partagez un plan de base avec une image de face. Les autres parcourent les derniers plans, les inspectent dans un aperçu interactif et les importent.',
  ],
  ['Live Chat', 'Live-Chat', 'Chat en direct'],
  [
    'Map chat from the game appears in the dashboard as it happens, and members can write back. Recent history is kept.',
    'Der Kartenchat aus dem Spiel erscheint sofort im Dashboard, und Mitglieder können antworten. Der jüngste Verlauf wird gespeichert.',
    'Le chat de carte du jeu apparaît en direct dans le tableau de bord, et les membres peuvent répondre. L’historique récent est conservé.',
  ],
  [
    'Optional: a server operator turns it on',
    'Optional: ein Serverbetreiber schaltet es ein',
    'Optionnel : un opérateur l’active',
  ],
  ['The Solaris Exchange', 'Die Solaris-Börse', 'La Bourse Solaris'],
  [
    'Six table games, blackjack, roulette, dice, mines, crash and coin flip, played with real in-game Solaris from a casino wallet. Each finished round can be checked against seeds committed in advance.',
    'Sechs Tischspiele (Blackjack, Roulette, Würfel, Minen, Crash und Münzwurf), gespielt mit echten Solaris aus dem Spiel über eine Casino-Wallet. Jede beendete Runde lässt sich mit vorab festgelegten Seeds prüfen.',
    'Six jeux de table (blackjack, roulette, dés, mines, crash et pile ou face), joués avec de vrais Solaris du jeu depuis un portefeuille de casino. Chaque manche terminée peut être vérifiée avec des graines fixées à l’avance.',
  ],
  [
    'Closed by default: the server owner switches it on in the environment',
    'Standardmäßig geschlossen: der Serverbesitzer schaltet es in der Umgebung ein',
    'Fermé par défaut : le propriétaire du serveur l’active dans l’environnement',
  ],
  ['For server operators', 'Für Serverbetreiber', 'Pour les opérateurs de serveur'],
  [
    'Built to be run, not just looked at',
    'Gebaut zum Betreiben, nicht nur zum Ansehen',
    'Conçu pour être exploité, pas seulement regardé',
  ],
  [
    'Arrakis Control is a Node.js application with Redis as its only database. It runs directly or on Pterodactyl, and talks to your Dune Console with the keys you give it.',
    'Arrakis Control ist eine Node.js-Anwendung mit Redis als einziger Datenbank. Sie läuft direkt oder auf Pterodactyl und spricht mit den Schlüsseln, die du ihr gibst, mit deiner Dune Console.',
    'Arrakis Control est une application Node.js dont la seule base de données est Redis. Elle tourne directement ou sur Pterodactyl et dialogue avec votre Dune Console avec les clés que vous lui donnez.',
  ],
  [
    'Discord sign-in, checked against your server role and re-checked while members stay signed in',
    'Discord-Anmeldung, geprüft gegen deine Serverrolle und erneut geprüft, solange Mitglieder angemeldet bleiben',
    'Connexion Discord, vérifiée selon votre rôle sur le serveur et revérifiée tant que les membres restent connectés',
  ],
  [
    'Background workers recover interrupted transfers and rewards without ever resending an unverified one',
    'Hintergrundprozesse stellen unterbrochene Überweisungen und Belohnungen wieder her, ohne je eine unbestätigte erneut zu senden',
    'Des tâches de fond reprennent les transferts et récompenses interrompus sans jamais renvoyer un envoi non vérifié',
  ],
  [
    'Security-relevant events go to an audit trail',
    'Sicherheitsrelevante Ereignisse landen in einem Prüfprotokoll',
    'Les événements de sécurité vont dans un journal d’audit',
  ],
  [
    'Member pages read only the signed-in member’s own linked character',
    'Mitgliederseiten lesen nur den eigenen verknüpften Charakter des angemeldeten Mitglieds',
    'Les pages membres ne lisent que le personnage lié du membre connecté',
  ],
  ['Get started', 'Loslegen', 'Commencer'],
  ['Open your command center', 'Öffne deine Kommandozentrale', 'Ouvrez votre centre de commande'],
  [
    'Sign in with Discord. Access is verified against your server role.',
    'Melde dich mit Discord an. Der Zugriff wird gegen deine Serverrolle geprüft.',
    'Connectez-vous avec Discord. L’accès est vérifié selon votre rôle sur le serveur.',
  ],
  ['Welcome back', 'Willkommen zurück', 'Bon retour'],
  ['Your command center is ready', 'Deine Kommandozentrale ist bereit', 'Votre centre de commande est prêt'],
  [
    'Your holdings, community and map are waiting in the dashboard.',
    'Deine Besitztümer, deine Community und die Karte warten im Dashboard.',
    'Vos possessions, votre communauté et la carte vous attendent dans le tableau de bord.',
  ],
  ['Release notes', 'Versionshinweise', 'Notes de version'],
];

const ALL_ROWS: readonly Row[] = [...ROWS, ...PAGE_ROWS];
const INDEX = new Map<Locale, ReadonlyMap<string, string>>([
  ['de', new Map(ALL_ROWS.map(([en, de]) => [en, de]))],
  ['fr', new Map(ALL_ROWS.map(([en, , fr]) => [en, fr]))],
]);

/** English text to the given language, built on first use so a server only holds the languages it serves. */
function indexFor(locale: Locale): ReadonlyMap<string, string> {
  const known = INDEX.get(locale);
  if (known) return known;
  const index = new Map<string, string>();
  if (isExtraLocale(locale)) {
    const phrases = extraCatalog(locale).phrases;
    for (const [en] of ALL_ROWS) {
      const value = Object.hasOwn(phrases, en) ? phrases[en] : undefined;
      if (value?.trim()) index.set(en, value);
    }
  }
  INDEX.set(locale, index);
  return index;
}

/**
 * Every listed phrase in one language, for the root layout to hand to the browser. English returns an empty map,
 * so English readers download no catalog at all.
 */
export function phraseDictionary(locale: Locale): Readonly<Record<string, string>> {
  if (locale === 'en') return {};
  const dictionary: Record<string, string> = {};
  for (const [en, value] of indexFor(locale)) if (value !== en) dictionary[en] = value;
  return dictionary;
}

/** The text in the given language, or the English text itself when it is not listed. */
export function translatePhrase(locale: Locale, text: string): string {
  if (locale === 'en') return text;
  return indexFor(locale).get(text) ?? text;
}

/** English source texts, for the test that keeps the catalog free of duplicates and empty translations. */
export function phraseRows(): readonly Row[] {
  return ROWS;
}

/** Every English text the catalogs translate, page headers first. */
export function englishPhrases(): string[] {
  return ALL_ROWS.map(([en]) => en);
}

/** Feature page rows, for the test that keeps the page catalog free of duplicates and empty translations. */
export function pageRows(): readonly Row[] {
  return PAGE_ROWS;
}
