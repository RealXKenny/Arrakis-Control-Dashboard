import '../../../lib/assert-server';
import { z } from 'zod';
import { NextResponse } from '../../../server/pages-api';
import { ANNOUNCEMENT_FILE_ID, ANNOUNCEMENT_FILE_MAX_BYTES } from '../control';
import { announcementFileSize, openAnnouncementFile } from './announcement-files';
import { refuseBotRequest } from './auth';

const requestSchema = z.object({ id: z.string().regex(ANNOUNCEMENT_FILE_ID) }).strict();

/** One announcement attachment for the bot (`POST /api/v1/bot/files`). */
export async function POST(req) {
  const refused = await refuseBotRequest(req, { key: 'bot:v1:files', limit: 60 });
  if (refused) return refused;
  const body = requestSchema.safeParse(req.body);
  if (!body.success) return NextResponse.json({ error: 'Invalid file request.' }, { status: 400 });
  const size = await announcementFileSize(body.data.id);
  if (size === null) return NextResponse.json({ error: 'That file is gone.' }, { status: 404 });
  const answer = new NextResponse(null, {
    headers: { 'Content-Type': 'application/octet-stream', 'Content-Length': String(size) },
  });
  answer.stream = { body: openAnnouncementFile(body.data.id), maximumBytes: ANNOUNCEMENT_FILE_MAX_BYTES };
  return answer;
}
