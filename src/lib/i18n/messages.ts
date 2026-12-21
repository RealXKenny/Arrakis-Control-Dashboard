/**
 * Shell strings (#34): the skip link, footer, navigation controls and the language picker. English is the source and
 * defines every key; German and French live here, every other language in `catalogs/<code>.json` (see `catalog.ts`).
 * Browser-safe: client components read the reader's catalog from the locale context, so no other language ships.
 */
export const MESSAGES_EN = {
  'shell.skip': 'Skip to content',
  'shell.footer': 'Fan-made. Not affiliated with Funcom.',
  'language.label': 'Language',
  'language.failed': 'The language could not be saved. Try again.',
  'nav.brandHome': 'Arrakis Control home',
  'nav.primary': 'Primary',
  'nav.home': 'Home',
  'nav.appearance': 'Open appearance studio',
  'nav.appearanceTitle': 'Themes and custom colors',
  'nav.commands': 'Open command palette',
  'nav.commandsTitle': 'Commands (Ctrl or Command + K)',
  'nav.search': 'Search navigation and assets',
  'nav.notifications': 'Notifications',
  'nav.account': 'Account',
  'nav.accountMenu': 'Account menu for {name}',
  'nav.characterProfile': 'Character profile',
  'nav.signIn': 'Sign in',
  'nav.signOut': 'Sign out',
  'nav.openMenu': 'Open menu',
  'nav.closeNavigation': 'Close navigation',
  'nav.navigation': 'Navigation',
  'nav.closeMenu': 'Close menu',
  'nav.mobile': 'Mobile',
  'nav.explore': 'Explore Arrakis',
  'nav.playerTools': 'Player tools',
  'nav.command': '{label} command',
} as const;

export type MessageKey = keyof typeof MESSAGES_EN;
export type Catalog = Readonly<Record<MessageKey, string>>;

export const MESSAGES_DE: Catalog = {
  'shell.skip': 'Zum Inhalt springen',
  'shell.footer': 'Ein Fanprojekt. Nicht mit Funcom verbunden.',
  'language.label': 'Sprache',
  'language.failed': 'Die Sprache konnte nicht gespeichert werden. Versuch es erneut.',
  'nav.brandHome': 'Arrakis Control Startseite',
  'nav.primary': 'Hauptnavigation',
  'nav.home': 'Start',
  'nav.appearance': 'Darstellungsstudio öffnen',
  'nav.appearanceTitle': 'Designs und eigene Farben',
  'nav.commands': 'Befehlspalette öffnen',
  'nav.commandsTitle': 'Befehle (Strg oder Cmd + K)',
  'nav.search': 'Navigation und Besitz durchsuchen',
  'nav.notifications': 'Benachrichtigungen',
  'nav.account': 'Konto',
  'nav.accountMenu': 'Kontomenü für {name}',
  'nav.characterProfile': 'Charakterprofil',
  'nav.signIn': 'Anmelden',
  'nav.signOut': 'Abmelden',
  'nav.openMenu': 'Menü öffnen',
  'nav.closeNavigation': 'Navigation schließen',
  'nav.navigation': 'Navigation',
  'nav.closeMenu': 'Menü schließen',
  'nav.mobile': 'Mobil',
  'nav.explore': 'Arrakis erkunden',
  'nav.playerTools': 'Spielerwerkzeuge',
  'nav.command': 'Kommando {label}',
};

export const MESSAGES_FR: Catalog = {
  'shell.skip': 'Aller au contenu',
  'shell.footer': 'Projet de fans. Non affilié à Funcom.',
  'language.label': 'Langue',
  'language.failed': "La langue n'a pas pu être enregistrée. Réessayez.",
  'nav.brandHome': "Accueil d'Arrakis Control",
  'nav.primary': 'Navigation principale',
  'nav.home': 'Accueil',
  'nav.appearance': "Ouvrir le studio d'apparence",
  'nav.appearanceTitle': 'Thèmes et couleurs personnalisées',
  'nav.commands': 'Ouvrir la palette de commandes',
  'nav.commandsTitle': 'Commandes (Ctrl ou Cmd + K)',
  'nav.search': 'Rechercher dans la navigation et les biens',
  'nav.notifications': 'Notifications',
  'nav.account': 'Compte',
  'nav.accountMenu': 'Menu du compte de {name}',
  'nav.characterProfile': 'Profil du personnage',
  'nav.signIn': 'Se connecter',
  'nav.signOut': 'Se déconnecter',
  'nav.openMenu': 'Ouvrir le menu',
  'nav.closeNavigation': 'Fermer la navigation',
  'nav.navigation': 'Navigation',
  'nav.closeMenu': 'Fermer le menu',
  'nav.mobile': 'Mobile',
  'nav.explore': 'Explorer Arrakis',
  'nav.playerTools': 'Outils du joueur',
  'nav.command': 'Commande {label}',
};

/** Fills `{name}` placeholders; unknown placeholders stay as written. */
export function fillMessage(template: string, values: Readonly<Record<string, string>> = {}): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) => values[name] ?? match);
}

export type Translator = (key: MessageKey, values?: Readonly<Record<string, string>>) => string;

/** A translator over one language's catalog; a key it leaves out reads English. */
export const translatorFrom =
  (catalog: Readonly<Partial<Record<MessageKey, string>>> = {}): Translator =>
  (key, values) =>
    fillMessage((Object.hasOwn(catalog, key) ? catalog[key] : undefined) ?? MESSAGES_EN[key], values);
