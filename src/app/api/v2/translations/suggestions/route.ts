import { route } from '../../../../../server/http';
import { getSuggestions, postSuggestion } from '../../../../../features/translations/server/http';

export const dynamic = 'force-dynamic';
export const GET = route(getSuggestions);
export const POST = route(postSuggestion);
