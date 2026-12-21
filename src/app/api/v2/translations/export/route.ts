import { route } from '../../../../../server/http';
import { getExport } from '../../../../../features/translations/server/http';

export const dynamic = 'force-dynamic';
export const GET = route(getExport);
