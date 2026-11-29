import { expect, it } from 'vitest';
import { announceWalletChange } from '../../../src/features/casino/components/use-casino';

it('tells other tabs only that the wallet changed, never balances or rounds', async () => {
  const other = new BroadcastChannel('arrakis-casino-wallet');
  const received = new Promise<unknown>((resolve) => other.addEventListener('message', (event) => resolve(event.data)));
  announceWalletChange();
  expect(await received).toBe('changed');
  other.close();
});
