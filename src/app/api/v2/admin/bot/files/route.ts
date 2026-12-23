import { route } from '../../../../../../server/http';
import { postAnnouncementFile } from '../../../../../../features/admin/server/announcement-upload';
export const dynamic = 'force-dynamic';
export const POST = route(postAnnouncementFile);
