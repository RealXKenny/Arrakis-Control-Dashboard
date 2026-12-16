import { runPagesApiHandler } from '../../../../server/pages-api';
import { POST } from '../../../../features/bot/server/dm-settings';

export default function handler(req, res) {
  return runPagesApiHandler(req, res, 'POST', POST);
}
