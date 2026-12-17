import '../assert-server';
import { cache } from 'react';
import { currentSession } from '../../features/auth/server/session';
import { requestLocale } from '../../features/language/server/locale';
import { formatters, type Formatters } from './formatters';

/**
 * The reader's formatters for server components (#178): the same shape as `useFormat()`, in the request's dashboard
 * language (cookie, then account, then the browser's languages). React's `cache` makes it one lookup per request
 * however many components ask. Times are UTC and labelled; client components show local time.
 */
export const serverFormat: () => Promise<Formatters> = cache(async () => {
  const session = await currentSession().catch(() => null);
  return formatters(await requestLocale(session?.user.id));
});
