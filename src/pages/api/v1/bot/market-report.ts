import { runPagesApiHandler } from '../../../../server/pages-api';
import { GET } from '../../../../features/bot/server/market-report';

export default function handler(req, res) {
  return runPagesApiHandler(req, res, 'GET', GET);
}
