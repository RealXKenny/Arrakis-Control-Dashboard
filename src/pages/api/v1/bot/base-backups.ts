import { runPagesApiHandler } from '../../../../server/pages-api';
import { POST } from '../../../../features/bot/server/base-backups';

// The upload (up to 64 MiB, like the website) is read by the route itself, after the bot's token is checked.
export const config = { api: { bodyParser: false } };
export default function handler(req, res) {
  return runPagesApiHandler(req, res, 'POST', POST);
}
