import { LanguagePicker } from './language-picker';
import { translate } from '../../lib/i18n/catalog';
import { translatePhrase } from '../../lib/i18n/phrases';
import type { Locale } from '../../lib/i18n/locales';
import { Logo } from '../brand/logo';

/** Branding, the disclaimer, the legal links and the language picker. It sits in normal flow; the page layout pins it to the bottom. */
export function SiteFooter({ locale = 'en' }: { locale?: Locale }) {
  return (
    <footer className="site-footer border-t border-[var(--theme-border)] bg-[var(--theme-header)]">
      <div className="flex w-full flex-col items-center justify-center gap-4 px-4 py-6 text-center sm:px-6 xl:px-8 lg:min-h-[4.5rem] lg:flex-row lg:justify-between lg:py-4 lg:text-left">
        <Logo />
        <div className="flex flex-col items-center gap-3 md:flex-row md:flex-wrap md:justify-center md:gap-6 lg:flex-1 lg:justify-end">
          <p className="text-balance text-sm leading-5 text-[color:var(--theme-muted)] lg:whitespace-nowrap">
            {translate(locale, 'shell.footer')}
          </p>
          <nav
            aria-label={translatePhrase(locale, 'Legal')}
            className="flex gap-4 text-sm text-[color:var(--theme-muted)]"
          >
            <a href="/terms" className="underline-offset-4 hover:text-sand-100 hover:underline">
              {translatePhrase(locale, 'Terms of Service')}
            </a>
            <a href="/privacy-policy" className="underline-offset-4 hover:text-sand-100 hover:underline">
              {translatePhrase(locale, 'Privacy Policy')}
            </a>
          </nav>
          {locale !== 'en' ? (
            // #218: readers of a translated page can suggest better wording; English is the source text.
            <a
              href="/translations"
              className="text-sm text-[color:var(--theme-muted)] underline-offset-4 hover:text-sand-100 hover:underline"
            >
              {translatePhrase(locale, 'Suggest a better translation')}
            </a>
          ) : null}
          <LanguagePicker />
        </div>
      </div>
    </footer>
  );
}
