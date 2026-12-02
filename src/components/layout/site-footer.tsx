import { LanguagePicker } from './language-picker';
import { translate } from '../../lib/i18n/messages';
import type { Locale } from '../../lib/i18n/locales';
import { Logo } from '../brand/logo';

/** Branding, the disclaimer and the language picker. It sits in normal flow; the page layout pins it to the bottom. */
export function SiteFooter({ locale = 'en' }: { locale?: Locale }) {
  return (
    <footer className="site-footer border-t border-[var(--theme-border)] bg-[#0B0C0E]">
      <div className="flex w-full flex-col items-center justify-center gap-4 px-4 py-6 text-center sm:px-6 xl:px-8 md:h-[4.5rem] md:flex-row md:justify-between md:py-0 md:text-left">
        <Logo />
        <div className="flex flex-col items-center gap-3 md:flex-row md:gap-6">
          <p className="text-balance text-sm leading-5 text-[#A89B87] md:whitespace-nowrap">
            {translate(locale, 'shell.footer')}
          </p>
          <LanguagePicker />
        </div>
      </div>
    </footer>
  );
}
