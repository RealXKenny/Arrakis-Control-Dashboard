import { route } from '../../../../server/http';
import { postLocale } from '../../../../features/language/server/locale';

export const dynamic = 'force-dynamic';
export const POST = route(postLocale);
