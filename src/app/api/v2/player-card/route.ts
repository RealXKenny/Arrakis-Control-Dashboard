import { route } from '../../../../server/http';
import { getPlayerCard, putPlayerCard } from '../../../../features/player-card/server/http';
export const dynamic = 'force-dynamic';
export const GET = route(getPlayerCard);
export const PUT = route(putPlayerCard);
