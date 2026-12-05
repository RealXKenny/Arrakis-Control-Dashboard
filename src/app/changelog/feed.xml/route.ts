import { changelogFeed } from '../../../features/changelog/server/feed';
import { route } from '../../../server/http';

export const dynamic = 'force-dynamic';
export const GET = route(changelogFeed);
