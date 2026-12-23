import { route } from '../../../../../server/http';
import { getTaskReminders, putTaskReminders } from '../../../../../features/tasks/server/http';

export const dynamic = 'force-dynamic';
export const GET = route(getTaskReminders);
export const POST = route(putTaskReminders);
