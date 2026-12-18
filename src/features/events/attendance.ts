import { z } from 'zod';
import { EVENT_ATTENDEE_LIMIT, EVENT_WAITLIST_LIMIT } from './registrations';

/**
 * Event attendance and attendance rewards (browser-safe shapes). Staff confirm who attended among the members who
 * signed up, by hand on Admin -> Events or from the event voice channel through the bot, then pay the event's
 * Solaris-per-attendee into each attendee's player bank. Signing up alone is never paid.
 */
export const ATTENDANCE_LIMIT = EVENT_ATTENDEE_LIMIT + EVENT_WAITLIST_LIMIT;
export const discordIdSchema = z.string().regex(/^\d{15,25}$/);

export const attendanceChangeSchema = z
  .object({
    changes: z
      .array(z.object({ userId: discordIdSchema, attended: z.boolean() }).strict())
      .min(1)
      .max(ATTENDANCE_LIMIT),
  })
  .strict();

/** How a member was marked present: by staff on the dashboard, in the bot's voice roll call, or by their own Discord check-in. */
export type AttendanceSource = 'staff' | 'voice' | 'check-in';

/** One row of the staff attendance list: a member who signed up, was marked, or was paid. */
export type AttendanceRow = {
  userId: string;
  /** Best known name from the staff member directory; null when the dashboard never saw them. */
  name: string | null;
  character: string | null;
  signup: 'registered' | 'waiting' | null;
  attended: boolean;
  source: AttendanceSource | null;
  markedAt: string | null;
  /** Solaris paid to this member for the event, as a decimal string; null while unpaid. */
  paid: string | null;
  paidAt: string | null;
};

export type AttendanceView = {
  eventId: string;
  /** Solaris per attendee for this event's payouts: locked at the first payment, else the event's current setting. */
  amount: string;
  amountLocked: boolean;
  bankEnabled: boolean;
  /** Payouts are allowed once the event has started and while it is not cancelled. */
  payable: boolean;
  rows: AttendanceRow[];
};

export type PayoutResult = {
  amount: string;
  paid: number;
  /** Members whose bank could not hold the reward; they stay unpaid, and paying again retries them. */
  refused: string[];
  /** Members whose credit could not be confirmed now; paying again is safe and never pays twice. */
  failed: string[];
};
