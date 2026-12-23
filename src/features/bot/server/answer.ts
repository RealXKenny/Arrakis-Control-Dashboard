import { NextResponse } from '../../../server/pages-api';

/** The bot API's versioned reply. */
export function botAnswer(body: Record<string, unknown>, status = 200) {
  return NextResponse.json({ ok: status === 200, apiVersion: '1', ...body }, { status });
}
