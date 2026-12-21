import '../../../lib/assert-server';
import { NextResponse } from '../../../server/pages-api';
import { readRuleBook } from '../../rule-book/server/store';
import { refuseBotRequest } from './auth';

/**
 * The community rule book for the bot's rules post (#279, #196). `ruleBook` is null until an administrator saves the
 * first version on `/admin/rules`; the bot then keeps its built-in rules. `notice` is the newest change notice an
 * administrator asked for; the bot posts each one once. Who saved it never leaves the dashboard.
 */
export async function GET(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:rules', limit: 30 });
  if (refused) return refused;
  const url = new URL(req.url, 'http://local');
  if ([...url.searchParams.keys()].length > 0)
    return NextResponse.json({ error: 'This feed takes no parameters.' }, { status: 400 });
  const book = await readRuleBook();
  return NextResponse.json({
    ok: true,
    apiVersion: '1',
    ruleBook: book.revision > 0 ? { revision: book.revision, updatedAt: book.updatedAt, ...book.content } : null,
    notice: book.revision > 0 ? book.notice : null,
  });
}
