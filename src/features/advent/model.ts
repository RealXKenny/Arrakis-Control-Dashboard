import type { AdventPhase } from './calendar';

/**
 * Browser-safe shapes of `/api/v2/advent`. A door's gift is revealed only once the door has opened, so the surprise
 * survives a look at the network tab. Character ids never leave the server.
 */

/**
 * `queued`: claimed, waiting for the character to be offline. `sending`: being delivered right now. `delivered`: the
 * Console confirmed the item. `uncertain`: the Console did not confirm; never resent until an administrator checks.
 */
export type AdventClaimState = 'queued' | 'sending' | 'delivered' | 'uncertain';

export type AdventDoor = {
  day: number;
  opensAt: number;
  open: boolean;
  gift: { itemId: string; name: string; quantity: number; image: string | null } | null;
  /** The member's own claim of this door (personal view only). */
  claim: AdventClaimState | null;
};

export type AdventView = {
  ok: true;
  year: number;
  phase: AdventPhase;
  startsAt: number;
  endsAt: number;
  opened: number;
  nextDay: number | null;
  nextOpensAt: number | null;
  /** False when the operator turned the calendar off. */
  enabled: boolean;
  /** False when in-game delivery is not configured: doors can be claimed, items arrive once it is. */
  deliveryReady: boolean;
  doors: AdventDoor[];
  /** Personal view only: whether the member has a verified linked character. */
  linked?: boolean;
  /** Personal view only: whether the member gets the December 24 last door reminder DM. */
  lastDoorReminder?: boolean;
};

export type AdventClaimResult = { ok: true; day: number; state: AdventClaimState };
