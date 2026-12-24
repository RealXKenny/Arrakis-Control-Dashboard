import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import { headers } from 'next/headers';
import { navIdentity } from '../features/auth/identity';
import { getServerEnv } from '../config/env';
import { currentSession } from '../features/auth/server/session';
import { warmPortalProfile } from '../features/portal/server/load';
import { enrollUpkeepWatch } from '../features/upkeep/server/watch';
import { SiteFooter } from '../components/layout/site-footer';
import { SideNavigation } from '../components/navigation/side-navigation';
import { SectionTabs } from '../components/navigation/section-tabs';
import { NavigationVisibilityProvider } from '../components/navigation/navigation-visibility';
import { SiteBanner } from '../features/staff/components/site-banner';
import { OutageBanner } from '../features/server-status/components/outage-banner';
import { OfflineCopy } from '../features/offline/components/offline-copy';
import { readOutageState } from '../features/server-status/server/history';
import { staffMenuLevel, staffMenuPages } from '../features/staff/server/levels';
import { featuresOff } from '../features/staff/server/feature-switches';
import { TourNavigation } from '../features/tour/components/tour-navigation';
import { appearanceBootScript } from '../features/appearance/boot';
import { addressBootScript } from '../components/navigation/address-boot';
import { zodJitlessBootScript } from '../components/layout/zod-jitless-boot';
import { discordComponentEmbedJson } from '../features/landing/discord-embed';
import { requestLocale } from '../features/language/server/locale';
import { requestDisplay } from '../features/appearance/server/display';
import { displayAttributes } from '../features/appearance/display';
import { holidayTheme } from '../features/advent/calendar';
import { holidayNow } from '../features/holiday/event';
import { ChristmasBanner } from '../features/holiday/components/christmas-banner';
import { NewYearCountdown } from '../features/holiday/components/new-year-countdown';
import { InboxToasts } from '../features/inbox/components/inbox-toasts';
import { HolidayPines } from '../features/holiday/components/holiday-pines';
import { SantaFlyover } from '../features/holiday/components/santa-flyover';
import { DemoBanner } from '../features/demo/components/demo-banner';
import { kofiPage } from '../features/support/kofi';
import { SupportPageProvider } from '../components/navigation/support-project';
import { LocaleProvider } from '../lib/i18n/context';
import { messageCatalog, navigationText, translate } from '../lib/i18n/catalog';
import { phraseDictionary } from '../lib/i18n/phrases';
import '../styles/globals.css';

// Archivo's width axis gives the monolithic, wide-set headline voice; Mono carries data and labels.
const sans = localFont({
  src: '../assets/fonts/archivo-variable.woff2',
  weight: '100 900',
  style: 'normal',
  variable: '--font-sans',
  display: 'swap',
  declarations: [{ prop: 'font-stretch', value: '62% 125%' }],
});
const mono = localFont({
  src: '../assets/fonts/jetbrains-mono-variable.woff2',
  weight: '100 800',
  style: 'normal',
  variable: '--font-mono',
  display: 'swap',
});

// APP_URL is a runtime variable, so this layout must never be prerendered at build time.
export const dynamic = 'force-dynamic';

const DESCRIPTION =
  'A community dashboard for Dune: Awakening servers: maps, your character and holdings, guilds, a base marketplace and more.';

export function generateMetadata(): Metadata {
  const appUrl = getServerEnv().APP_URL;
  return {
    metadataBase: appUrl ? new URL(appUrl) : undefined,
    title: { default: 'Arrakis Control', template: '%s | Arrakis Control' },
    description: DESCRIPTION,
    applicationName: 'Arrakis Control Dashboard',
    // iPhone and iPad (#133): the Home Screen title and icon (iOS reads apple-touch-icon before the manifest icons).
    // Web Push there only works once the site is added to the Home Screen; see docs/features/notifications.md.
    appleWebApp: { title: 'Arrakis', statusBarStyle: 'black' },
    // Setting `icons` here replaces the tag Next would emit for the file-based src/app/icon.svg, so the tab icon is
    // listed again next to the Apple one (the file route still serves /icon.svg).
    icons: {
      icon: [{ url: '/icon.svg', type: 'image/svg+xml' }],
      apple: [{ url: '/app-icon/180.png', sizes: '180x180', type: 'image/png' }],
    },
    openGraph: {
      type: 'website',
      siteName: 'Arrakis Control Dashboard',
      title: 'Arrakis Control',
      description: DESCRIPTION,
      images: [{ url: '/api/assets/share/preview-v1.png', width: 1200, height: 630, alt: 'Arrakis Control' }],
    },
    twitter: { card: 'summary_large_image', images: ['/api/assets/share/preview-v1.png'] },
  };
}

export const viewport: Viewport = {
  themeColor: '#0d0f12',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  // A storage hiccup must not take the public pages down: fall back to the signed-out navigation.
  const session = await currentSession().catch(() => null);
  const requestHeaders = await headers();
  const nonce = requestHeaders.get('x-nonce') ?? undefined;
  // The proxy marks the Discord Activity surface: no site navigation or footer inside Discord's frame.
  const activity = requestHeaders.get('x-arrakis-surface') === 'activity';
  // Discord shows this card instead of the plain Open Graph preview when a dashboard link is posted.
  // Player cards (`/card/...`) leave it out, so Discord shows the card's own Open Graph picture instead.
  const playerCard = requestHeaders.get('x-arrakis-surface') === 'card';
  const discordEmbed = activity || playerCard ? null : discordComponentEmbedJson(getServerEnv().APP_URL);
  // Whatever page a member opens first, their character profile starts loading now, so portal tabs open instantly.
  if (session && !activity) {
    void warmPortalProfile(session).catch(() => undefined);
    // Signed-in members get automatic base checks and low-upkeep DMs without opening the Upkeep page first.
    void enrollUpkeepWatch(session).catch(() => undefined);
  }
  const locale = await requestLocale(session?.user.id);
  // Text size (#175) and reduced motion (#174) follow the account, applied here so nothing flashes or animates first.
  const display = displayAttributes(await requestDisplay(session?.user.id));
  // Which Staff menu entries to show: a hint from the session's roles; staff pages re-check with Discord.
  const staff = activity ? 'member' : await staffMenuLevel(session);
  // Which staff pages this tier opens under the owner's page-tier choices (#173), for the same menu.
  const staffPages = await staffMenuPages(staff);
  // Feature switches (#211): switched-off features leave every menu. Never fails: unreadable settings mean all on.
  const switchedOff = session ? [...(await featuresOff())] : [];
  // Christmas lights, then the New Year look, on the top bar (HOLIDAY_THEME); styles live in styles/holiday.css.
  const holidayClock = holidayNow(process.env.HOLIDAY_CLOCK, process.env.NODE_ENV === 'production');
  const holiday = holidayTheme(getServerEnv().HOLIDAY_THEME, holidayClock) ?? undefined;
  const christmas = holiday === 'christmas' && !activity;
  // The Ko-fi page behind the Support Project button (KOFI_WIDGET); never inside Discord's Activity.
  const kofi = activity ? null : kofiPage(getServerEnv().KOFI_WIDGET);
  // Site-wide game server outage banner (#177); a failed read shows no banner rather than a false alarm.
  const outage = activity ? null : await readOutageState().catch(() => null);
  return (
    <html
      lang={locale}
      data-holiday={holiday}
      {...display}
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${sans.variable} ${mono.variable} dark`}
    >
      <head>
        {/* Before Next.js starts, so the address bar shows only `/` (Kenny, 2.0.35). Not inside Discord's frame. */}
        {activity ? null : (
          <script id="arrakis-address-boot" nonce={nonce} dangerouslySetInnerHTML={{ __html: addressBootScript() }} />
        )}
        {/* Before any zod code runs, so Firefox and Safari don't report zod's eval probe as a CSP violation. */}
        <script id="arrakis-zod-boot" nonce={nonce} dangerouslySetInnerHTML={{ __html: zodJitlessBootScript() }} />
        <script
          id="arrakis-appearance-boot"
          nonce={nonce}
          dangerouslySetInnerHTML={{ __html: appearanceBootScript() }}
        />
        {discordEmbed ? (
          <script
            id="discord:component-embed"
            type="application/json"
            dangerouslySetInnerHTML={{ __html: discordEmbed }}
          />
        ) : null}
      </head>
      <body className="flex min-h-dvh flex-col bg-obsidian-950 text-sand-200 antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-spice-500 focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:uppercase focus:tracking-[0.2em] focus:text-obsidian-950"
        >
          {translate(locale, 'shell.skip')}
        </a>
        <LocaleProvider
          locale={locale}
          phrases={phraseDictionary(locale)}
          messages={messageCatalog(locale)}
          navigation={navigationText(locale)}
        >
          {/* Signed in, desktop pages sit beside the Console-style sidebar, with the top bar at the head of the page
              column like the Console's; phones keep the sticky top bar and its menu drawer. */}
          <SupportPageProvider page={kofi}>
            <NavigationVisibilityProvider staff={staff} staffPages={staffPages} featuresOff={switchedOff}>
              <div className="app-frame" data-sidebar={session && !activity ? 'true' : undefined}>
                {session && !activity ? <SideNavigation /> : null}
                <div className="app-column">
                  {activity ? null : (
                    <TourNavigation
                      key={session?.user.id ?? 'anonymous'}
                      identity={session ? navIdentity(session) : null}
                    />
                  )}
                  {process.env.DEMO_MODE === 'true' && <DemoBanner />}
                  {activity ? null : <SiteBanner />}
                  {christmas && (
                    <ChristmasBanner
                      serverNow={holidayClock}
                      name={session?.user.guild_nickname || session?.user.global_name || session?.user.username || null}
                      calendar={Boolean(session) && getServerEnv().ADVENT_CALENDAR}
                    />
                  )}
                  {activity ? null : <NewYearCountdown serverNow={holidayClock} />}
                  {/* The installed app's offline copies (#115): switches them on or clears them, and on a saved copy shows
                    the "offline, last updated" banner. */}
                  {activity ? null : <OfflineCopy owner={session?.user.id ?? null} />}
                  {session && !activity ? <InboxToasts key={session.user.id} /> : null}
                  {activity ? null : <OutageBanner initial={outage} />}
                  <main id="main" className="flex-1">
                    {session && !activity ? <SectionTabs /> : null}
                    {children}
                  </main>
                  {activity ? null : <SiteFooter locale={locale} />}
                </div>
              </div>
              {christmas && (
                <>
                  <HolidayPines />
                  <SantaFlyover />
                </>
              )}
            </NavigationVisibilityProvider>
          </SupportPageProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
