/**
 * Every language beyond English, German and French, one JSON file each, keyed by the English text (phrases),
 * the message key (messages) or the navigation id (navigation). Server-only by use: the root layout hands the
 * reader's language to the browser, so these files never ship to the client.
 */
import type { LanguageCatalog } from '../catalog';
import bg from './bg.json';
import cs from './cs.json';
import da from './da.json';
import el from './el.json';
import es from './es.json';
import fi from './fi.json';
import hi from './hi.json';
import hr from './hr.json';
import hu from './hu.json';
import id from './id.json';
import it from './it.json';
import ja from './ja.json';
import ko from './ko.json';
import lt from './lt.json';
import nl from './nl.json';
import no from './no.json';
import pl from './pl.json';
import ptBR from './pt-BR.json';
import ro from './ro.json';
import ru from './ru.json';
import sv from './sv.json';
import th from './th.json';
import tr from './tr.json';
import uk from './uk.json';
import vi from './vi.json';
import zhCN from './zh-CN.json';
import zhTW from './zh-TW.json';

export const EXTRA_CATALOGS = {
  bg,
  cs,
  da,
  el,
  es,
  fi,
  hi,
  hr,
  hu,
  id,
  it,
  ja,
  ko,
  lt,
  nl,
  no,
  pl,
  'pt-BR': ptBR,
  ro,
  ru,
  sv,
  th,
  tr,
  uk,
  vi,
  'zh-CN': zhCN,
  'zh-TW': zhTW,
} satisfies Record<string, LanguageCatalog>;
