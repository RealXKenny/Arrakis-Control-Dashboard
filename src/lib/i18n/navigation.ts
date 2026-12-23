/**
 * Navigation labels and descriptions by item id (#34). Place names and game titles (Hagga Basin, Arrakeen, The Spice
 * Wheel, ...) stay as they are in the game. An id missing here keeps its English text from `nav-config.ts`.
 */
type Text = { readonly label?: string; readonly description?: string };
export type NavigationText = Readonly<Record<string, Text>>;

export const NAVIGATION_DE: NavigationText = {
  portal: { label: 'Portal' },
  holdings: { label: 'Besitztümer', description: 'Eigene und geteilte Basen, Zugriff und Details.' },
  upkeep: {
    label: 'Basisunterhalt',
    description: 'Wasser-, Strom- und Vorratswarnungen, Checklisten und Erinnerungen.',
  },
  'assets-bank': { label: 'Bank' },
  bank: {
    label: 'Bank',
    description: 'Lagere Solaris und Gegenstände deines Charakters ein und hole sie später zurück.',
  },
  'assets-fleet': { label: 'Flotte' },
  server: { label: 'Server', description: 'Wie der Server eingerichtet ist, was sich geändert hat und ob er läuft.' },
  'server-settings': { label: 'Serverkonfiguration' },
  'server-config': {
    label: 'Serverkonfiguration',
    description: 'Die Live-Einstellungen des Servers und die Zeilen, die deine eigenen Spieldateien brauchen.',
  },
  vehicles: { label: 'Fahrzeuge', description: 'Eigene und geteilte Fahrzeuge, Treibstoff und Fracht.' },
  expeditions: {
    label: 'Expeditionen',
    description: 'Lesezeichen, Routen, Erkundungsnotizen, Abfahrtschecks und Rettungskarten.',
  },
  'base-marketplace': {
    label: 'Basis-Marktplatz',
    description: 'Community-Layouts durchsuchen, ansehen und importieren.',
  },
  storage: { label: 'Basislager', description: 'Container und ihren Inhalt durchsuchen.' },
  'guild-directory': {
    label: 'Gildenverzeichnis',
    description: 'Rekrutierungsanzeigen und Bewerbungsstatus durchsuchen.',
  },
  'my-guild': { label: 'Meine Gilde', description: 'Mitglieder, Bewerbungen, Einstellungen und Hilfe ansehen.' },
  'map-live': {
    label: 'Live-Karte',
    description:
      'Hagga Basin, die Tiefe Wüste, Polar Sink, Arrakeen und Harko Village: Spieler, Basen, Fahrzeuge und Orte von Interesse.',
  },
  casino: { label: 'Casino', description: 'Die Solaris-Börse: sechs Spiele mit echten Solaris.' },
  'casino-games': { label: 'Spiele' },
  'casino-game-emperors-hand': { description: 'Blackjack mit echten Solaris.' },
  'casino-game-spice-wheel': { description: 'Roulette mit echten Solaris.' },
  'casino-game-fate-of-arrakis': { description: 'Würfel mit echten Solaris.' },
  'casino-game-spice-harvest': { description: 'Minen mit echten Solaris.' },
  'casino-game-ornithopter-run': { description: 'Crash mit echten Solaris.' },
  'casino-game-great-houses': { description: 'Münzwurf mit echten Solaris.' },
  'casino-account': { label: 'Dein Konto' },
  'casino-overview': { label: 'Übersicht', description: 'Lobby, Wallet-Übersicht und letzte Spiele.' },
  'casino-wallet': { label: 'Wallet', description: 'Einzahlungen, Auszahlungen, Buchungsverlauf und Pausen.' },
  'casino-history': { label: 'Spielverlauf', description: 'Deine letzten Runden und Ergebnisse.' },
  'casino-fairness': { label: 'Fairness', description: 'Seeds, Commitments und Rundenprüfung.' },
  'casino-rules': {
    label: 'Regeln & Hilfe',
    description: 'Wie jedes Spiel funktioniert und wie die Chancen stehen.',
  },
  'community-play': { label: 'Events & Saisons' },
  'community-events': {
    label: 'Community-Events',
    description: 'Community-Wettbewerbe, Eventdetails und Preise.',
  },
  'community-seasons': {
    label: 'Community-Saison',
    description: 'Kostenlose Herausforderungen, saisonale Anerkennung und deine Belohnungsleiste.',
  },
  'community-advent': {
    label: 'Adventskalender',
    description: 'Hinter jedem Türchen ein kostenloses Ingame-Geschenk, vom 1. bis 25. Dezember.',
  },
  'community-hall-of-fame': {
    label: 'Ruhmeshalle',
    description: 'Frühere Gewinner der Wochenrennen und die meisten Wochensiege.',
  },
  'community-unwrapped': {
    description: 'Der Jahresrückblick: was der Server gebaut und erlebt hat, und deine Highlights.',
  },
  'community-calendar': {
    label: 'Community-Kalender',
    description: 'Events, deine Zusagen und geplante Neustarts.',
  },
  announcements: { label: 'Ankündigungen', description: 'Neuigkeiten von den Betreibern dieser Community.' },
  awards: {
    label: 'Community-Auszeichnungen',
    description: 'Stimme für Community-Auszeichnungen ab und sieh die Gewinner.',
  },
  builds: { label: 'Builds', description: 'Ausrüstungs-, Skill- und Fahrzeug-Builds planen und teilen.' },
  loans: { label: 'Darlehen', description: 'Darlehen zwischen Mitgliedern festhalten.' },
  tournaments: { label: 'Turniere', description: 'Anmelden und den Turnierbaum verfolgen.' },
  clips: { label: 'Clips', description: 'Spielclips teilen und abstimmen.' },
  week: { label: 'Deine Woche', description: 'Was du geschafft hast und was ansteht.' },
  gallery: { label: 'Event-Galerie', description: 'Bilder von Community-Events.' },
  streaming: { label: 'Jetzt live', description: 'Community-Mitglieder, die auf Twitch live sind.' },
  jobs: { label: 'Auftragsbörse', description: 'Aufträge und Bestellungen einstellen oder annehmen.' },
  'community-assistance': {
    label: 'Spielerhilfe',
    description: 'Bitte um Hilfe oder hilf freiwillig einem anderen Spieler.',
  },
  chat: { label: 'Live-Chat', description: 'Schreib mit Spielern im Chat des Spielservers.' },
  'community-updates': { label: 'News & Status' },
  changelog: { label: 'Änderungsprotokoll', description: 'Versionshinweise und Verbesserungen am Dashboard.' },
  roadmap: {
    label: 'Roadmap',
    description: 'Geplante, laufende und veröffentlichte Funktionen von Dashboard und Bot.',
  },
  'service-status': {
    label: 'Dienststatus',
    description: 'Hosting-Verfügbarkeit, Störungen und Erreichbarkeit der Dienste.',
  },
  'personal-tasks': { label: 'Persönliche Aufgaben', description: 'Deine private Aufgabenliste, Projekte und Ziele.' },
  'personal-achievements': {
    label: 'Erfolge',
    description: 'PvP-, Spielzeit- und Discord-Meilensteine, die Solaris in deine Bank zahlen.',
  },
  'personal-progression': {
    label: 'Fortschritt',
    description: 'Ziele, Skill-Builds, Reise-Pins, Tagebuch und Notizbuch für deinen Charakter.',
  },
  'activity-views': {
    label: 'Aktivitätsansichten',
    description: 'Gespeicherte Widgets, Filter und Planungskontext für deine Aktivitäten.',
  },
  'personal-reports': { label: 'Meine Meldungen', description: 'Melde einen Spieler und verfolge den Status.' },
  'personal-privacy': { label: 'Datenschutz' },
  'privacy-center': {
    label: 'Datenschutzzentrum',
    description: 'Steuere freiwilliges Teilen mit Mitgliedern und widerrufe deine Links.',
  },
  'personal-data': {
    label: 'Persönliche Daten',
    description: 'Exportiere oder lösche deine Notizen, Pläne, geteilten Momentaufnahmen und Fortschrittsdaten.',
  },
  'personal-sessions': {
    label: 'Angemeldete Geräte',
    description: 'Sieh, wo du angemeldet bist, melde ein Gerät ab oder melde dich überall ab.',
  },
  'notification-inbox': {
    label: 'Aufgaben-Posteingang',
    description: 'Bedarf deines Besitzes, Nachschub-Erinnerungen und Einsatzbesprechungen.',
  },
  'notification-applications': {
    label: 'Gildenbewerbungen',
    description: 'Rekrutierungsanzeigen und deinen Bewerbungsstatus prüfen.',
  },
  assets: { label: 'Vermögen', description: 'Deine Basen, Fahrzeuge, Lager und Expeditionen.' },
  'assets-holdings': { label: 'Basis-Info' },
  'base-backups': {
    label: 'Basis-Backups',
    description: 'Mach aus einem Basis-Download ein Basis-Backup für das Basis-Backup-Werkzeug des Spiels.',
  },
  character: { label: 'Charakter', description: 'Werte, Ausrüstung, Überleben und PvP-Statistiken deines Charakters.' },
  community: { label: 'Community', description: 'Gilden, Events, Live-Chat und Server-Neuigkeiten.' },
  'community-dungeons': {
    label: 'Dungeon-Läufe',
    description: 'Schnellste Dungeon-Durchläufe nach Dungeon und Schwierigkeit, plus deine eigenen Rekorde.',
  },
  'community-guilds': { label: 'Gilden' },
  'community-playtime': {
    label: 'Spielzeit',
    description: 'Charaktere nach ihrer gesamten Spielzeit auf diesem Server.',
  },
  'community-ice': {
    label: 'Verarbeitetes Eis',
    description: 'Charaktere nach verarbeitetem Eis, mitgeführt und in ihren Basen gelagert.',
  },
  'community-builders': {
    label: 'Basenbauer',
    description: 'Die besten Basenbauer nach Bauteilen in ihren eigenen Basen.',
  },
  'community-pvp': { label: 'PvP', description: 'Spieler nach PvP-Kills, mit Toden und K/D-Verhältnis.' },
  'community-social': { label: 'Chat & Hilfe' },
  'community-solaris': {
    label: 'Solaris',
    description: 'Die reichsten Charaktere nach Solaris und deine Platzierung.',
  },
  leaderboards: { label: 'Ranglisten', description: 'Server-Ranglisten und frühere Gewinner der Wochenrennen.' },
  'leaderboards-rankings': { label: 'Ranglisten' },
  'maps-worlds': { label: 'Karten' },
  market: { label: 'Markt', description: 'Kauf- und Verkaufsaufträge, Preise und Handelsplanung.' },
  personal: { label: 'Persönlich', description: 'Dein Charakter, Pläne, gespeicherte Ansichten und Datenschutz.' },
  'personal-profile': { label: 'Profil' },
  world: { label: 'Welt', description: 'Live-Karten, der Markt und geteilte Basis-Layouts.' },
  'world-trade': { label: 'Handel & Baupläne' },
  staff: { label: 'Team', description: 'Werkzeuge für Moderation, Administration und Inhaber.' },
  'staff-moderation': { label: 'Moderation' },
  'staff-administration': { label: 'Administration' },
  'staff-owner': { label: 'Inhaber' },
  'staff-mod-overview': {
    label: 'Dashboard',
    description: 'Fallwarteschlange, gesperrte Mitglieder und letzte Team-Aktionen.',
  },
  'staff-mod-cases': {
    label: 'Fälle',
    description: 'Spielermeldungen: Belege prüfen, zuweisen, entscheiden und schließen.',
  },
  'staff-mod-marketplace': {
    label: 'Marktplatz',
    description: 'Basenangebote, die gegen Regeln verstoßen, ausblenden, entfernen oder wiederherstellen.',
  },
  'staff-mod-tickets': {
    label: 'Tickets',
    description: 'Support-Tickets lesen und beantworten, übernehmen und schließen.',
  },
  'staff-mod-members': {
    label: 'Mitglieder',
    description: 'Mitglied nachschlagen, Notizen führen und vom Dashboard sperren.',
  },
  'staff-admin-overview': {
    label: 'Dashboard',
    description: 'Spieler online, Anmeldungen, Dienststatus und Dashboard-Zustand.',
  },
  'staff-admin-site': {
    label: 'Seitensteuerung',
    description: 'Ein Banner auf jeder Seite oder Wartungsmodus für die Mitgliederseiten.',
  },
  'staff-admin-audit': {
    label: 'Prüfprotokoll',
    description: 'Anmeldungen, Ablehnungen und jede Team-Aktion, neueste zuerst.',
  },
  'staff-admin-bot': {
    label: 'Discord-Bot',
    description: 'Bot-Status, Modulschalter, Panels, Ankündigungen und Kanaleinstellungen.',
  },
  'staff-admin-health': { label: 'Zustand', description: 'Live-Werte dieses Dashboard-Prozesses seit seinem Start.' },
  'staff-admin-transfers': {
    label: 'Überweisungen',
    description: 'Solaris-Ein- und Auszahlungen, die nicht abgeschlossen sind.',
  },
  'staff-admin-rules': {
    label: 'Regelwerk',
    description: 'Die Community-Regeln bearbeiten, die der Discord-Bot postet, mit Verlauf und Änderungshinweisen.',
  },
  'staff-admin-events': {
    label: 'Events',
    description: 'Community-Events erstellen, Teilnahme erfassen und Teilnahmebelohnungen zahlen.',
  },
  'staff-admin-prizes': {
    label: 'Preise',
    description: 'Wöchentliche Ranglistenpreise, die der Spielserver nicht bestätigt hat.',
  },
  'staff-admin-economy': {
    label: 'Wirtschaft',
    description: 'Solari im Umlauf und woher sie kommen und wohin sie gehen, Tag für Tag.',
  },
  'staff-admin-base-backups': {
    label: 'Basis-Konverter',
    description: 'Was der Basis-Konverter kennt und wo er neue Teile lernt.',
  },
  'staff-admin-backups': {
    label: 'Sicherungen',
    description: 'Geplante Redis-Kopien von Gilden-, Saison- und Marktplatzdaten.',
  },
  'staff-owner-overview': { label: 'Dashboard', description: 'Sicherheits-Checkliste, Teamliste und Integrationen.' },
  'staff-owner-staff': { label: 'Team', description: 'Moderator- und Administratorzugang vergeben oder entziehen.' },
  'staff-owner-security': {
    label: 'Sicherheit',
    description: 'Pflicht-Zweischritt für das Team, Notfallsperre und Protokollexport.',
  },
  'staff-owner-database': {
    label: 'Datenbank',
    description: 'Redis des Dashboards und PostgreSQL des Bots durchsuchen, nur lesend.',
  },
  'page-landsraad': {
    label: 'Landsraad-Verlauf',
    description: 'Frühere Landsraad-Perioden, ihre Erlasse und welches Haus gewann.',
  },
  'page-casino-game': {
    label: 'Spieltisch',
    description: 'Mit deinem Casino-Guthaben spielen; jede Runde ist nachweislich fair.',
  },
};

export const NAVIGATION_FR: NavigationText = {
  portal: { label: 'Portail' },
  holdings: { label: 'Possessions', description: 'Bases possédées et partagées, accès et détails.' },
  upkeep: {
    label: 'Entretien des bases',
    description: "Alertes d'eau, d'énergie et de ravitaillement, listes de contrôle et rappels.",
  },
  'assets-bank': { label: 'Banque' },
  bank: {
    label: 'Banque',
    description: 'Stockez les Solaris et objets de votre personnage, et récupérez-les plus tard.',
  },
  'assets-fleet': { label: 'Flotte' },
  server: { label: 'Serveur', description: "La configuration du serveur, ce qui a changé et s'il est en ligne." },
  'server-settings': { label: 'Configuration du serveur' },
  'server-config': {
    label: 'Configuration du serveur',
    description: 'Les réglages du serveur en direct et les lignes dont vos fichiers de jeu ont besoin.',
  },
  vehicles: { label: 'Véhicules', description: 'Véhicules possédés et partagés, carburant et cargaison.' },
  expeditions: {
    label: 'Expéditions',
    description: 'Favoris, itinéraires, notes de reconnaissance, vérifications de départ et fiches de secours.',
  },
  'base-marketplace': {
    label: 'Marché des bases',
    description: 'Parcourir, inspecter et importer des plans de la communauté.',
  },
  storage: { label: 'Stockage des bases', description: 'Parcourir les conteneurs et leur contenu.' },
  'guild-directory': {
    label: 'Annuaire des guildes',
    description: "Parcourir les annonces de recrutement et l'état des candidatures.",
  },
  'my-guild': { label: 'Ma guilde', description: 'Membres, candidatures, paramètres et aide.' },
  'map-live': {
    label: 'Carte en direct',
    description:
      "Hagga Basin, le Désert profond, Polar Sink, Arrakeen et Harko Village : joueurs, bases, véhicules et points d'intérêt.",
  },
  casino: { label: 'Casino', description: 'La Bourse Solaris : six jeux avec de vrais Solaris.' },
  'casino-games': { label: 'Jeux' },
  'casino-game-emperors-hand': { description: 'Blackjack avec de vrais Solaris.' },
  'casino-game-spice-wheel': { description: 'Roulette avec de vrais Solaris.' },
  'casino-game-fate-of-arrakis': { description: 'Dés avec de vrais Solaris.' },
  'casino-game-spice-harvest': { description: 'Mines avec de vrais Solaris.' },
  'casino-game-ornithopter-run': { description: 'Crash avec de vrais Solaris.' },
  'casino-game-great-houses': { description: 'Pile ou face avec de vrais Solaris.' },
  'casino-account': { label: 'Votre compte' },
  'casino-overview': { label: "Vue d'ensemble", description: 'Salon, résumé du portefeuille et parties récentes.' },
  'casino-wallet': { label: 'Portefeuille', description: 'Dépôts, retraits, historique du registre et pauses.' },
  'casino-history': { label: 'Historique des parties', description: 'Vos dernières manches et résultats.' },
  'casino-fairness': { label: 'Équité', description: 'Graines, engagements et vérification des manches.' },
  'casino-rules': { label: 'Règles et aide', description: 'Le fonctionnement de chaque jeu et ses probabilités.' },
  'community-play': { label: 'Événements et saisons' },
  'community-events': {
    label: 'Événements communautaires',
    description: 'Compétitions communautaires, détails des événements et prix.',
  },
  'community-seasons': {
    label: 'Saison communautaire',
    description: 'Défis gratuits, reconnaissance saisonnière et votre piste de récompenses.',
  },
  'community-advent': {
    label: 'Calendrier de l’Avent',
    description: 'Un cadeau en jeu gratuit derrière chaque case, du 1er au 25 décembre.',
  },
  'community-hall-of-fame': {
    label: 'Panthéon',
    description: 'Les anciens gagnants des courses hebdomadaires et le plus de victoires.',
  },
  'community-unwrapped': {
    description: "Le bilan de l'année : ce que le serveur a construit et accompli, et vos moments forts.",
  },
  'community-calendar': {
    label: 'Calendrier communautaire',
    description: 'Événements, vos engagements et redémarrages prévus.',
  },
  announcements: { label: 'Annonces', description: 'Des nouvelles de l’équipe de cette communauté.' },
  awards: {
    label: 'Récompenses de la communauté',
    description: 'Votez pour les récompenses et découvrez les gagnants.',
  },
  builds: { label: 'Builds', description: 'Planifiez et partagez équipements, compétences et véhicules.' },
  loans: { label: 'Prêts entre membres', description: 'Noter les prêts entre membres.' },
  tournaments: { label: 'Tournois', description: 'Inscrivez-vous et suivez les tableaux.' },
  clips: { label: 'Clips', description: 'Partagez des clips et votez.' },
  week: { label: 'Votre semaine', description: 'Ce que vous avez fini et ce qui arrive.' },
  gallery: { label: 'Galerie des événements', description: 'Images des événements de la communauté.' },
  streaming: { label: 'En direct', description: 'Membres de la communauté en direct sur Twitch.' },
  jobs: { label: 'Tableau des tâches', description: 'Publiez des contrats et des commandes, ou prenez-en un.' },
  'community-assistance': {
    label: 'Aide aux joueurs',
    description: "Demandez de l'aide ou proposez d'aider un autre joueur.",
  },
  chat: { label: 'Chat en direct', description: 'Discutez avec les joueurs dans le chat du serveur de jeu.' },
  'community-updates': { label: 'Actualités et état' },
  changelog: {
    label: 'Journal des modifications',
    description: 'Notes de version et améliorations du tableau de bord.',
  },
  roadmap: {
    label: 'Feuille de route',
    description: 'Fonctionnalités prévues, en cours et publiées du tableau de bord et du bot.',
  },
  'service-status': {
    label: 'État du service',
    description: "Disponibilité de l'hébergement, incidents et accessibilité des services.",
  },
  'personal-tasks': {
    label: 'Tâches personnelles',
    description: 'Votre liste de tâches privée, vos projets et objectifs.',
  },
  'personal-achievements': {
    label: 'Succès',
    description: 'Jalons PvP, de temps de jeu et Discord qui versent des Solaris dans votre banque.',
  },
  'personal-progression': {
    label: 'Progression',
    description: 'Objectifs, builds de compétences, repères de parcours, journal et carnet de votre personnage.',
  },
  'activity-views': {
    label: "Vues d'activité",
    description: 'Widgets enregistrés, filtres et contexte de planification de vos activités.',
  },
  'personal-reports': {
    label: 'Mes signalements',
    description: "Signalez un joueur et suivez l'état du signalement.",
  },
  'personal-privacy': { label: 'Confidentialité' },
  'privacy-center': {
    label: 'Centre de confidentialité',
    description: 'Contrôlez le partage volontaire avec les membres et révoquez vos liens.',
  },
  'personal-data': {
    label: 'Données personnelles',
    description: 'Exportez ou effacez vos notes, plans, partages et données de progression.',
  },
  'personal-sessions': {
    label: 'Appareils connectés',
    description: 'Voyez où vous êtes connecté, déconnectez un appareil ou déconnectez-vous partout.',
  },
  'notification-inbox': {
    label: 'Boîte de réception',
    description: 'Besoins de vos biens, suivis de ravitaillement et briefings des opérations.',
  },
  'notification-applications': {
    label: 'Candidatures de guilde',
    description: "Consultez les annonces de recrutement et l'état de votre candidature.",
  },
  assets: { label: 'Biens', description: 'Vos bases, véhicules, stockages et expéditions.' },
  'assets-holdings': { label: 'Infos des bases' },
  'base-backups': {
    label: 'Sauvegardes de base',
    description: "Transformez un téléchargement de base en sauvegarde pour l'outil de sauvegarde de base du jeu.",
  },
  character: { label: 'Personnage', description: 'Statistiques, équipement, survie et JcJ de votre personnage.' },
  community: { label: 'Communauté', description: 'Guildes, événements, chat en direct et actualités du serveur.' },
  'community-dungeons': {
    label: 'Parcours de donjon',
    description: 'Les parcours de donjon les plus rapides par donjon et difficulté, et vos propres records.',
  },
  'community-guilds': { label: 'Guildes' },
  'community-playtime': {
    label: 'Temps de jeu',
    description: 'Les personnages classés par temps de jeu total sur ce serveur.',
  },
  'community-ice': {
    label: 'Glace traitée',
    description: 'Les personnages classés par glace traitée, sur eux et stockée dans leurs bases.',
  },
  'community-builders': {
    label: 'Bâtisseurs',
    description: 'Les meilleurs bâtisseurs par éléments de construction dans leurs bases.',
  },
  'community-pvp': { label: 'JcJ', description: 'Les joueurs classés par éliminations JcJ, avec morts et ratio K/D.' },
  'community-social': { label: 'Chat et aide' },
  'community-solaris': { label: 'Solaris', description: 'Les personnages les plus riches en Solaris, et votre rang.' },
  leaderboards: {
    label: 'Classements',
    description: 'Classements du serveur et anciens gagnants des courses hebdomadaires.',
  },
  'leaderboards-rankings': { label: 'Classements' },
  'maps-worlds': { label: 'Cartes' },
  market: { label: 'Marché', description: "Ordres d'achat et de vente, prix et planification des échanges." },
  personal: {
    label: 'Personnel',
    description: 'Votre personnage, vos plans, vues enregistrées et réglages de confidentialité.',
  },
  'personal-profile': { label: 'Profil' },
  world: { label: 'Monde', description: 'Cartes en direct, le marché et les plans de base partagés.' },
  'world-trade': { label: 'Commerce et plans' },
  staff: { label: 'Équipe', description: 'Outils de modération, d’administration et du propriétaire.' },
  'staff-moderation': { label: 'Modération' },
  'staff-administration': { label: 'Administration' },
  'staff-owner': { label: 'Propriétaire' },
  'staff-mod-overview': {
    label: 'Tableau de bord',
    description: 'File des cas, membres restreints et actions récentes de l’équipe.',
  },
  'staff-mod-cases': {
    label: 'Dossiers',
    description: 'Signalements : examiner les preuves, attribuer, décider et clôturer.',
  },
  'staff-mod-marketplace': {
    label: 'Place de marché',
    description: 'Masquer, retirer ou rétablir les annonces de bases qui enfreignent les règles.',
  },
  'staff-mod-tickets': {
    label: 'Tickets',
    description: 'Lire et répondre aux tickets, les prendre en charge et les fermer.',
  },
  'staff-mod-members': {
    label: 'Membres',
    description: 'Rechercher un membre, prendre des notes, l’exclure du tableau de bord.',
  },
  'staff-admin-overview': {
    label: 'Tableau de bord',
    description: 'Joueurs en ligne, connexions, état des services et santé du tableau de bord.',
  },
  'staff-admin-site': {
    label: 'Contrôles du site',
    description: 'Une bannière sur chaque page, ou le mode maintenance des pages membres.',
  },
  'staff-admin-audit': {
    label: 'Journal d’audit',
    description: 'Connexions, refus et chaque action de l’équipe, les plus récentes d’abord.',
  },
  'staff-admin-bot': {
    label: 'Bot Discord',
    description: 'État du bot, modules, panneaux, annonces et réglages des salons.',
  },
  'staff-admin-health': { label: 'État', description: 'Chiffres en direct de ce processus depuis son démarrage.' },
  'staff-admin-transfers': { label: 'Transferts', description: 'Dépôts et retraits de Solaris non terminés.' },
  'staff-admin-rules': {
    label: 'Règlement',
    description:
      'Modifier les règles de la communauté publiées par le bot Discord, avec historique et avis de modification.',
  },
  'staff-admin-events': {
    label: 'Événements',
    description:
      'Créer des événements communautaires, enregistrer les présences et verser les récompenses de participation.',
  },
  'staff-admin-prizes': { label: 'Prix', description: 'Prix hebdomadaires que le serveur de jeu n’a pas confirmés.' },
  'staff-admin-economy': {
    label: 'Économie',
    description: 'Les Solari en circulation, d’où ils viennent et où ils vont, jour par jour.',
  },
  'staff-admin-base-backups': {
    label: 'Convertisseur de bases',
    description: 'Ce que connaît le convertisseur de bases et où il apprend de nouvelles pièces.',
  },
  'staff-admin-backups': {
    label: 'Sauvegardes',
    description: 'Copies Redis planifiées des données de guildes, saisons et place de marché.',
  },
  'staff-owner-overview': { label: 'Tableau de bord', description: 'Liste de sécurité, équipe et intégrations.' },
  'staff-owner-staff': { label: 'Équipe', description: 'Donner ou retirer l’accès modérateur et administrateur.' },
  'staff-owner-security': {
    label: 'Sécurité',
    description: 'Double étape obligatoire pour l’équipe, verrouillage d’urgence et export du journal.',
  },
  'staff-owner-database': {
    label: 'Base de données',
    description: 'Parcourir le Redis du tableau de bord et le PostgreSQL du bot, en lecture seule.',
  },
  'page-landsraad': {
    label: 'Historique du Landsraad',
    description: 'Mandats passés du Landsraad, leurs décrets et la maison gagnante.',
  },
  'page-casino-game': {
    label: 'Table de jeu',
    description: 'Jouez avec votre solde du casino ; chaque manche est prouvablement équitable.',
  },
};

type Localizable<T> = { readonly id: string; readonly label: string; readonly description?: string } & {
  readonly children?: readonly T[];
};

/**
 * The same items with labels and descriptions from the reader's navigation text (see `catalog.ts`, which the root
 * layout hands to the browser); no text (English) returns the input unchanged.
 */
export function localizeNavigation<T extends Localizable<T>>(
  items: readonly T[],
  text: NavigationText | undefined,
): readonly T[] {
  if (!text || Object.keys(text).length === 0) return items;
  return items.map((item) => {
    const own = Object.hasOwn(text, item.id) ? text[item.id] : undefined;
    return {
      ...item,
      label: own?.label ?? item.label,
      description: item.description === undefined ? undefined : (own?.description ?? item.description),
      children: item.children ? localizeNavigation(item.children, text) : item.children,
    };
  });
}
