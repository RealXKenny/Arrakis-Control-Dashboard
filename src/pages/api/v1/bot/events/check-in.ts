import { runPagesApiHandler } from '../../../../../server/pages-api';
import { POST } from '../../../../../features/bot/server/event-check-in';

export const config = { api: { bodyParser: { sizeLimit: '2kb' } } };
export default function handler(req, res) {
  return runPagesApiHandler(req, res, 'POST', POST);
}
