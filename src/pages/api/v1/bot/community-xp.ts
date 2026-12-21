import { runPagesApiHandler } from '../../../../server/pages-api';
import { POST } from '../../../../features/bot/server/community-xp';

export const config = { api: { bodyParser: { sizeLimit: '16kb' } } };
export default function handler(req, res) {
  return runPagesApiHandler(req, res, 'POST', POST);
}
