import { runPagesApiHandler } from '../../../../server/pages-api';
import { POST } from '../../../../features/bot/server/files';

export const config = { api: { bodyParser: { sizeLimit: '8kb' }, responseLimit: false } };
export default function handler(req, res) {
  return runPagesApiHandler(req, res, 'POST', POST);
}
