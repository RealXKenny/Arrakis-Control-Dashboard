import { route } from '../../../../../server/http';
import { postDisplay } from '../../../../../features/appearance/server/display';

export const dynamic = 'force-dynamic';
export const POST = route(postDisplay);
