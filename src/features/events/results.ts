import { z } from 'zod';

/**
 * Event results (#204): placements, prizes paid and photos for a finished community event, written by administrators
 * on `/admin/events` and shown to members at `/events/<id>/results`. The bot's results post (bot #135) reads the same
 * view through `GET /api/v1/bot/events/results`.
 *
 * Browser-safe: schemas and view types only. Prize payments land in the winner's player bank as the vault step
 * `event-prize:<event>:<place>`, and a prize is shown as paid only while both the payment marker and that bank step
 * exist, so the page always matches the bank records.
 */
export const RESULT_PLACES = 10;
export const RESULT_PHOTOS = 6;
/** Same ceiling as an event's own prize. */
export const RESULT_PRIZE_MAX = 1_000_000_000_000;

const discordId = z.string().regex(/^\d{15,25}$/);
export const resultsPhotoIdSchema = z.string().uuid();

export const placementInputSchema = z
  .object({
    place: z.number().int().min(1).max(RESULT_PLACES),
    /** The winner as members see them: a character, a guild or a team name. Never a Discord ID. */
    name: z.string().trim().min(1).max(80),
    /** The Discord account a Solaris prize is paid to; null when the prize is paid another way or there is none. */
    owner: discordId.nullable().default(null),
    /** Solaris paid into the winner's bank, as a decimal string ("0" for none). */
    prizeSolaris: z
      .string()
      .regex(/^(0|[1-9]\d{0,12})$/)
      .refine((value) => Number(value) <= RESULT_PRIZE_MAX, 'The prize is too large.')
      .default('0'),
    /** Other prizes in words (items, titles). Shown, never sent anywhere. */
    prizeItems: z.string().trim().max(200).default(''),
  })
  .strict();

export const resultsInputSchema = z
  .object({
    placements: z.array(placementInputSchema).max(RESULT_PLACES),
    note: z.string().trim().max(1_000).default(''),
    published: z.boolean(),
  })
  .strict()
  .refine((value) => new Set(value.placements.map((row) => row.place)).size === value.placements.length, {
    message: 'Each place can be listed once.',
    path: ['placements'],
  })
  .refine((value) => value.placements.every((row) => row.prizeSolaris === '0' || row.owner !== null), {
    message: 'Pick the Discord account that receives each Solaris prize.',
    path: ['placements'],
  });

export const resultsPhotoSchema = z
  .object({ id: resultsPhotoIdSchema, caption: z.string().trim().max(120), at: z.string().datetime() })
  .strict();

export const resultsRecordSchema = z
  .object({
    revision: z.string().uuid(),
    updatedAt: z.string().datetime(),
    placements: z.array(placementInputSchema).max(RESULT_PLACES),
    note: z.string().max(1_000),
    published: z.boolean(),
    photos: z.array(resultsPhotoSchema).max(RESULT_PHOTOS),
  })
  .strict();

export type PlacementInput = z.infer<typeof placementInputSchema>;
export type ResultsInput = z.infer<typeof resultsInputSchema>;
export type ResultsRecord = z.infer<typeof resultsRecordSchema>;
export type ResultsPhoto = z.infer<typeof resultsPhotoSchema>;

/** What one prize payout run did, by place: paid now, refused by a full bank, or not confirmed (retried next run). */
export type PrizePayout = { paid: number; total: string; refused: number[]; failed: number[] };

/** A prize payment the bank confirmed. */
export type PrizePaid = { amount: string; at: string };

/** One placement as members see it: no Discord account, only the shown name and what was paid. */
export type ResultPlacementView = {
  place: number;
  name: string;
  prizeSolaris: string;
  prizeItems: string;
  /** Set only while the payment marker and the winner's bank step both exist. */
  paid: PrizePaid | null;
};

export type ResultsAttendanceView = {
  attended: number;
  /** Attendees whose reward the bank confirmed. */
  paid: number;
  /** Solaris per attendee (locked at the first payment), "0" for none. */
  amountEach: string;
  /** Total Solaris the bank confirmed for attendance rewards. */
  totalPaid: string;
};

export type EventResultsView = {
  eventId: string;
  title: string;
  startsAt: string | null;
  endsAt: string | null;
  note: string;
  placements: ResultPlacementView[];
  /** Total Solaris the bank confirmed for placement prizes. */
  prizesPaid: string;
  /** Null when attendance could not be read; never shown as zero then. */
  attendance: ResultsAttendanceView | null;
  photos: { id: string; caption: string; url: string }[];
  updatedAt: string;
};

/** The staff view adds who each prize goes to and the payment state of every place. */
export type StaffPlacementView = ResultPlacementView & {
  owner: string | null;
  ownerName: string | null;
  /**
   * "paid" (marker and bank step agree), "unpaid", "pending" (a payment started but the bank did not confirm it yet;
   * the next payout finishes it with the same winner and amount), "none" (no Solaris prize) or "mismatch" (a paid
   * marker without the bank step, which needs an administrator's look).
   */
  payment: 'paid' | 'unpaid' | 'pending' | 'none' | 'mismatch';
};

export type StaffResultsView = {
  eventId: string;
  /** Null until results are first saved; send it back with every change. */
  revision: string | null;
  published: boolean;
  note: string;
  placements: StaffPlacementView[];
  photos: { id: string; caption: string; url: string }[];
  /** The event is over (Completed or past its end) and not cancelled. */
  open: boolean;
  /** Prizes can be paid: results saved, event over and the bank switched on. */
  payable: boolean;
  bankEnabled: boolean;
  /** Payments started but not yet confirmed; paying again finishes them. */
  pending: number;
  updatedAt: string | null;
};

export { resultsPagePath, resultsPhotoUrl } from './results-path';

/** Exact sum of decimal Solaris strings. */
export function sumSolaris(values: readonly string[]): string {
  return values.reduce((total, value) => total + BigInt(value), 0n).toString();
}

/** Ordered by place, the order every view shows. */
export function byPlace<T extends { place: number }>(rows: readonly T[]): T[] {
  return [...rows].sort((a, b) => a.place - b.place);
}
