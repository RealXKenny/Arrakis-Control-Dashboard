import { runPagesApiHandler } from '../../../../server/pages-api';
import { POST } from '../../../../features/bot/server/game-achievements';

export default function handler(req, res) {
  return runPagesApiHandler(req, res, 'POST', POST);
}
