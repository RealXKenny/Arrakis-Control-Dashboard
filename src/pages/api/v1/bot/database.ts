import { runPagesApiHandler } from '../../../../server/pages-api';
import { POST } from '../../../../features/bot/server/database';

// Answers carry up to three pages of at most 100 rows with bounded cells.
export const config = { api: { bodyParser: { sizeLimit: '4mb' } } };
export default function handler(req, res) {
  return runPagesApiHandler(req, res, 'POST', POST);
}
