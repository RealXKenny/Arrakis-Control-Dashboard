import { runPagesApiHandler } from '../../../../server/pages-api';
import { GET } from '../../../../features/bot/server/hall-of-fame';

export default function handler(req, res) {
  return runPagesApiHandler(req, res, 'GET', GET);
}
