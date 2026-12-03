/**
 * Every language beyond English, German and French, one JSON file each, keyed by the English text (phrases),
 * the message key (messages) or the navigation id (navigation). Server-only by use: the root layout hands the
 * reader's language to the browser, so these files never ship to the client.
 */
import es from './es.json';
import it from './it.json';
import ja from './ja.json';
import ko from './ko.json';
import pl from './pl.json';
import ptBR from './pt-BR.json';
import ru from './ru.json';
import tr from './tr.json';
import zhCN from './zh-CN.json';
import zhTW from './zh-TW.json';

/**
 * One language's text for everything the dashboard translates (#34): shell messages by key, navigation by item id
 * and page phrases by their English wording. Anything left out shows in English.
 */
export interface LanguageCatalog {
  readonly messages: Readonly<Partial<Record<string, string>>>;
  readonly navigation: Readonly<Record<string, { readonly label?: string; readonly description?: string }>>;
  readonly phrases: Readonly<Record<string, string>>;
}

export const EXTRA_CATALOGS = {
  es,
  it,
  ja,
  ko,
  pl,
  'pt-BR': ptBR,
  ru,
  tr,
  'zh-CN': zhCN,
  'zh-TW': zhTW,
} satisfies Record<string, LanguageCatalog>;
