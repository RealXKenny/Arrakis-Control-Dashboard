import { runPagesApiHandler } from '../../../../../server/pages-api';
import { POST } from '../../../../../features/bot/server/event-rsvp';

export const config = { api: { bodyParser: { sizeLimit: '2kb' } } };
export default function handler(req, res) {
  return runPagesApiHandler(req, res, 'POST', POST);
}
