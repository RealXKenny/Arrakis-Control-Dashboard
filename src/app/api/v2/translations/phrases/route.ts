import { route } from '../../../../../server/http';
import { getPhrases } from '../../../../../features/translations/server/http';

export const dynamic = 'force-dynamic';
export const GET = route(getPhrases);
