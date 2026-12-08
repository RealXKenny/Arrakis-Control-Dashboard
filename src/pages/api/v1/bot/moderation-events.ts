import { runPagesApiHandler } from '../../../../server/pages-api';
import { POST } from '../../../../features/bot/server/moderation-events';

export const config = { api: { bodyParser: { sizeLimit: '64kb' } } };
export default function handler(req, res) {
  return runPagesApiHandler(req, res, 'POST', POST);
}
