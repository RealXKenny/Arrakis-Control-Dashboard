import { runPagesApiHandler } from '../../../../server/pages-api';
import { POST } from '../../../../features/bot/server/market-watch';

export default function handler(req, res) {
  return runPagesApiHandler(req, res, 'POST', POST);
}
