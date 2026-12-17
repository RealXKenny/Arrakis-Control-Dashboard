import { route } from '../../../../../server/http';
import { getCaseTemplates, postCaseTemplates } from '../../../../../features/moderation/server/http';

export const dynamic = 'force-dynamic';
export const GET = route(getCaseTemplates);
export const POST = route(postCaseTemplates);
