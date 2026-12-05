/**
 * Navigation labels and descriptions by item id (#34). Place names and game titles (Hagga Basin, Arrakeen, The Spice
 * Wheel, ...) stay as they are in the game. An id missing here keeps its English text from `nav-config.ts`.
 */
type Text = { readonly label?: string; readonly description?: string };
export type NavigationText = Readonly<Record<string, Text>>;

export const NAVIGATION_DE: NavigationText = {
  home: { label: 'Startseite', description: 'Die Startseite von Arrakis Control.' },
  portal: { label: 'Portal' },
  character: { label: 'Charakter' },
  assets: { label: 'Vermögen', description: 'Deine Besitztümer, geteilten Basen und Fahrzeuge.' },
  'assets-holdings': { label: 'Besitztümer' },
  holdings: { label: 'Besitztümer', description: 'Eigene und geteilte Basen, Zugriff und Details.' },
  upkeep: {
    label: 'Basisunterhalt',
    description: 'Wasser-, Strom- und Vorratswarnungen, Checklisten und Erinnerungen.',
  },
  'assets-fleet': { label: 'Flotte' },
  vehicles: { label: 'Fahrzeuge', description: 'Eigene und geteilte Fahrzeuge, Treibstoff und Fracht.' },
  expeditions: {
    label: 'Expeditionen',
    description: 'Lesezeichen, Routen, Erkundungsnotizen, Abfahrtschecks und Rettungskarten.',
  },
  bases: { label: 'Basen', description: 'Community-Baupläne, Basislager und immersive Vorschauen.' },
  'base-community': { label: 'Community' },
  'base-marketplace': {
    label: 'Basis-Marktplatz',
    description: 'Community-Layouts durchsuchen, ansehen und importieren.',
  },
  'base-upload': { label: 'Basis teilen', description: 'Lade einen Bauplan hoch und wähle seine Frontansicht.' },
  'base-operations': { label: 'Betrieb' },
  'holdings-preview': { label: '3D-Vorschau', description: 'Sieh dir deine Basen im interaktiven Renderer an.' },
  storage: { label: 'Basislager', description: 'Container und ihren Inhalt durchsuchen.' },
  market: { label: 'Markt' },
  guilds: {
    label: 'Gilden',
    description: 'Finde deine Community, verwalte deine Mitglieder und bleib in Verbindung.',
  },
  'guilds-discover': { label: 'Entdecken' },
  'guild-directory': {
    label: 'Gildenverzeichnis',
    description: 'Rekrutierungsanzeigen und Bewerbungsstatus durchsuchen.',
  },
  'guilds-yours': { label: 'Deine Gilde' },
  'my-guild': { label: 'Meine Gilde', description: 'Mitglieder, Bewerbungen, Einstellungen und Hilfe ansehen.' },
  maps: { label: 'Karten', description: 'Live-Karten von Spielern, Basen und Ressourcen für jede Welt.' },
  'maps-worlds': { label: 'Welten' },
  'map-hagga-basin': { description: 'Das Heimatbecken: Spieler, Basen, Fahrzeuge und Orte von Interesse.' },
  'map-deep-desert': {
    label: 'Tiefe Wüste',
    description: 'Die wandernde Weite jenseits des Schildwalls mit ihrem Sektorraster.',
  },
  'map-polar-sink': {
    description: 'Der gefrorene Süden aus Spielupdate 1.6.0, mit Eisschelf und Regionen.',
  },
  'map-arrakeen': { description: 'Deine Position in Arrakeen.' },
  'map-harko-village': { description: 'Deine Position in Harko Village.' },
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
  community: {
    label: 'Community',
    description: 'Events, Saisons, Live-Chat, Versionshinweise und Dienststatus.',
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
  'community-dungeons': {
    label: 'Dungeon-Rangliste',
    description: 'Schnellste Dungeon-Durchläufe nach Dungeon und Schwierigkeit, plus deine eigenen Rekorde.',
  },
  'community-playtime': {
    label: 'Spielzeit-Rangliste',
    description: 'Charaktere nach ihrer gesamten Spielzeit auf diesem Server.',
  },
  'community-hall-of-fame': {
    label: 'Ruhmeshalle',
    description: 'Frühere Gewinner der Wochenrennen und die meisten Wochensiege.',
  },
  'community-pvp': {
    label: 'PvP-Rangliste',
    description: 'Spieler nach PvP-Kills, mit Toden und K/D-Verhältnis.',
  },
  'community-solaris': {
    label: 'Solaris-Rangliste',
    description: 'Die reichsten Charaktere nach Solaris und deine Platzierung.',
  },
  'community-unwrapped': {
    description: 'Der Jahresrückblick: was der Server gebaut und erlebt hat, und deine Highlights.',
  },
  'community-calendar': {
    label: 'Community-Kalender',
    description: 'Events, deine Zusagen und geplante Neustarts.',
  },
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
  personal: {
    label: 'Persönlich',
    description: 'Deine privaten Pläne, gespeicherten Ansichten und Datenschutzeinstellungen.',
  },
  'personal-planning': { label: 'Planung' },
  'personal-tasks': { label: 'Persönliche Aufgaben', description: 'Deine private Aufgabenliste, Projekte und Ziele.' },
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
};

export const NAVIGATION_FR: NavigationText = {
  home: { label: 'Accueil', description: "La page d'accueil d'Arrakis Control." },
  portal: { label: 'Portail' },
  character: { label: 'Personnage' },
  assets: { label: 'Biens', description: 'Vos possessions, bases partagées et véhicules.' },
  'assets-holdings': { label: 'Possessions' },
  holdings: { label: 'Possessions', description: 'Bases possédées et partagées, accès et détails.' },
  upkeep: {
    label: 'Entretien des bases',
    description: "Alertes d'eau, d'énergie et de ravitaillement, listes de contrôle et rappels.",
  },
  'assets-fleet': { label: 'Flotte' },
  vehicles: { label: 'Véhicules', description: 'Véhicules possédés et partagés, carburant et cargaison.' },
  expeditions: {
    label: 'Expéditions',
    description: 'Favoris, itinéraires, notes de reconnaissance, vérifications de départ et fiches de secours.',
  },
  bases: { label: 'Bases', description: 'Plans de la communauté, stockage des bases et aperçus immersifs.' },
  'base-community': { label: 'Communauté' },
  'base-marketplace': {
    label: 'Marché des bases',
    description: 'Parcourir, inspecter et importer des plans de la communauté.',
  },
  'base-upload': { label: 'Partager une base', description: 'Envoyez un plan et choisissez sa vue de face.' },
  'base-operations': { label: 'Gestion' },
  'holdings-preview': { label: 'Aperçu 3D', description: 'Inspectez vos bases dans le rendu interactif.' },
  storage: { label: 'Stockage des bases', description: 'Parcourir les conteneurs et leur contenu.' },
  market: { label: 'Marché' },
  guilds: {
    label: 'Guildes',
    description: 'Trouvez votre communauté, gérez vos membres et restez en contact.',
  },
  'guilds-discover': { label: 'Découvrir' },
  'guild-directory': {
    label: 'Annuaire des guildes',
    description: "Parcourir les annonces de recrutement et l'état des candidatures.",
  },
  'guilds-yours': { label: 'Votre guilde' },
  'my-guild': { label: 'Ma guilde', description: 'Membres, candidatures, paramètres et aide.' },
  maps: { label: 'Cartes', description: 'Cartes en direct des joueurs, bases et ressources de chaque monde.' },
  'maps-worlds': { label: 'Mondes' },
  'map-hagga-basin': { description: "Le bassin d'origine : joueurs, bases, véhicules et points d'intérêt." },
  'map-deep-desert': {
    label: 'Désert profond',
    description: "L'étendue mouvante au-delà du Mur-Bouclier, avec sa grille de secteurs.",
  },
  'map-polar-sink': {
    description: 'Le sud gelé de la mise à jour 1.6.0, avec sa banquise et ses régions.',
  },
  'map-arrakeen': { description: 'Votre position à Arrakeen.' },
  'map-harko-village': { description: 'Votre position à Harko Village.' },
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
  community: {
    label: 'Communauté',
    description: 'Événements, saisons, chat en direct, notes de version et état du service.',
  },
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
  'community-dungeons': {
    label: 'Classement des donjons',
    description: 'Les parcours de donjon les plus rapides par donjon et difficulté, et vos propres records.',
  },
  'community-playtime': {
    label: 'Classement du temps de jeu',
    description: 'Les personnages classés par temps de jeu total sur ce serveur.',
  },
  'community-hall-of-fame': {
    label: 'Panthéon',
    description: 'Les anciens gagnants des courses hebdomadaires et le plus de victoires.',
  },
  'community-pvp': {
    label: 'Classement JcJ',
    description: 'Les joueurs classés par éliminations JcJ, avec morts et ratio K/D.',
  },
  'community-solaris': {
    label: 'Classement Solaris',
    description: 'Les personnages les plus riches en Solaris, et votre rang.',
  },
  'community-unwrapped': {
    description: "Le bilan de l'année : ce que le serveur a construit et accompli, et vos moments forts.",
  },
  'community-calendar': {
    label: 'Calendrier communautaire',
    description: 'Événements, vos engagements et redémarrages prévus.',
  },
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
  personal: {
    label: 'Personnel',
    description: 'Vos plans privés, vues enregistrées et réglages de confidentialité.',
  },
  'personal-planning': { label: 'Planification' },
  'personal-tasks': {
    label: 'Tâches personnelles',
    description: 'Votre liste de tâches privée, vos projets et objectifs.',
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
