import { runPagesApiHandler } from '../../../../server/pages-api';
import { POST } from '../../../../features/bot/server/ticket-transcripts';

// A transcript is at most 7,000,000 bytes of text plus a few fields (#78).
export const config = { api: { bodyParser: { sizeLimit: '8mb' } } };
export default function handler(req, res) {
  return runPagesApiHandler(req, res, 'POST', POST);
}
