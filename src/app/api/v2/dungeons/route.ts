import { dungeonsApi, dungeonsMutation } from '../../../../features/dungeons/server/http';
import { route } from '../../../../server/http';

export const dynamic = 'force-dynamic';
export const GET = route(dungeonsApi);
export const POST = route(dungeonsMutation);
