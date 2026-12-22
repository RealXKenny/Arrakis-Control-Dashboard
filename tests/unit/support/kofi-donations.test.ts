import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const TOKEN = 'synthetic-kofi-token-0000-1111-2222';
const NOW = Date.parse('2026-12-08T20:00:00.000Z');

async function load() {
  vi.resetModules();
  return import('../../../src/features/support/server/kofi-donations');
}

const payment = (overrides: Record<string, unknown> = {}) => ({
  verification_token: TOKEN,
  message_id: '3a1fac0c-f960-4506-a60e-824979a74e74',
  timestamp: '2026-12-08T19:59:00Z',
  type: 'Donation',
  is_public: true,
  from_name: 'Jo Example',
  message: 'Keep the spice flowing!',
  amount: '5.00',
  url: 'https://ko-fi.com/Home/CoffeeShop?txid=abc',
  email: 'jo@example.com',
  currency: 'USD',
  is_subscription_payment: false,
  is_first_subscription_payment: false,
  kofi_transaction_id: '9f1e2d3c-1111-4abc-9def-0123456789ab',
  shop_items: null,
  tier_name: null,
  shipping: null,
  ...overrides,
});

function delivery(data: unknown, contentType = 'application/x-www-form-urlencoded') {
  const body = new URLSearchParams({ data: typeof data === 'string' ? data : JSON.stringify(data) }).toString();
  return new Request('https://dash.example.test/api/v2/support/kofi', {
    method: 'POST',
    body,
    headers: { 'content-type': contentType },
  });
}

beforeEach(() => {
  delete (globalThis as { arrakisKofiDonations?: unknown }).arrakisKofiDonations;
});
afterEach(() => vi.unstubAllEnvs());

describe('Ko-fi webhook', () => {
  it('is off until a verification token is configured', async () => {
    const hook = await load();
    expect((await hook.kofiWebhook(delivery(payment()), () => NOW)).status).toBe(404);
  });

  it('refuses a wrong or missing token, non-form posts and bad data without keeping anything', async () => {
    vi.stubEnv('KOFI_VERIFICATION_TOKEN', TOKEN);
    const hook = await load();
    const wrong = await hook.kofiWebhook(delivery(payment({ verification_token: 'x'.repeat(35) })), () => NOW);
    expect(wrong.status).toBe(401);
    const missing = await hook.kofiWebhook(delivery(payment({ verification_token: undefined })), () => NOW);
    expect(missing.status).toBe(401);
    expect((await hook.kofiWebhook(delivery(payment(), 'application/json'), () => NOW)).status).toBe(415);
    expect((await hook.kofiWebhook(delivery('{not json'), () => NOW)).status).toBe(400);
    expect((await hook.kofiWebhook(delivery(payment({ amount: '5,00' })), () => NOW)).status).toBe(400);
    expect((await hook.donationFeed(NOW)).donations).toEqual([]);
  });

  it('keeps a public tip once, without the email or transaction details', async () => {
    vi.stubEnv('KOFI_VERIFICATION_TOKEN', TOKEN);
    const hook = await load();
    const first = await hook.kofiWebhook(delivery(payment({ discord_userid: '400000000000000001' })), () => NOW);
    expect(first.status).toBe(200);
    expect(await first.json()).toEqual({ ok: true, duplicate: false });
    // Ko-fi retries with the same message_id until it gets a 200.
    const retry = await hook.kofiWebhook(delivery(payment()), () => NOW + 1_000);
    expect(await retry.json()).toEqual({ ok: true, duplicate: true });
    const { donations } = await hook.donationFeed(NOW);
    expect(donations).toEqual([
      {
        id: '3a1fac0c-f960-4506-a60e-824979a74e74',
        receivedAt: '2026-12-08T20:00:00.000Z',
        kind: 'tip',
        amount: '5.00',
        currency: 'USD',
        public: true,
        name: 'Jo Example',
        message: 'Keep the spice flowing!',
        tier: null,
        firstPayment: false,
        discordUserId: '400000000000000001',
        test: false,
      },
    ]);
    expect(JSON.stringify(donations)).not.toMatch(/jo@example|txid|9f1e2d3c/);
  });

  it('drops the name, message and Discord id of a private payment but still counts it', async () => {
    vi.stubEnv('KOFI_VERIFICATION_TOKEN', TOKEN);
    const hook = await load();
    await hook.kofiWebhook(
      delivery(
        payment({
          type: 'Subscription',
          is_public: false,
          is_subscription_payment: true,
          is_first_subscription_payment: true,
          tier_name: 'Sandrider',
          discord_userid: '400000000000000001',
          amount: '10',
        }),
      ),
      () => NOW,
    );
    const { donations, month } = await hook.donationFeed(NOW);
    expect(donations[0]).toMatchObject({
      kind: 'subscription',
      public: false,
      name: null,
      message: null,
      discordUserId: null,
      tier: 'Sandrider',
      firstPayment: true,
    });
    expect(month).toEqual({
      since: '2026-12-01T05:00:00.000Z',
      count: 1,
      totals: [{ currency: 'USD', amount: '10.00' }],
    });
  });

  it("marks Ko-fi's test payments and leaves them out of the month's totals", async () => {
    vi.stubEnv('KOFI_VERIFICATION_TOKEN', TOKEN);
    const hook = await load();
    await hook.kofiWebhook(
      delivery(payment({ kofi_transaction_id: '00000000-1111-2222-3333-444444444444', type: 'Shop Order' })),
      () => NOW,
    );
    const { donations, month } = await hook.donationFeed(NOW);
    expect(donations[0]).toMatchObject({ kind: 'shop', test: true });
    expect(month.count).toBe(0);
  });

  it('answers 200 to payment types it does not know, so Ko-fi stops retrying', async () => {
    vi.stubEnv('KOFI_VERIFICATION_TOKEN', TOKEN);
    const hook = await load();
    const response = await hook.kofiWebhook(delivery(payment({ type: 'Something New' })), () => NOW);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true, ignored: true });
    expect((await hook.donationFeed(NOW)).donations).toEqual([]);
  });

  it('cleans names and messages to one bounded line', async () => {
    const hook = await load();
    const parsed = hook.parseKofiPayment(
      payment({ from_name: '  Jo\u200b\nExample\u0007 ', message: 'x'.repeat(500) }),
      NOW,
    );
    if (!('donation' in parsed)) throw new Error('not parsed');
    expect(parsed.donation.name).toBe('Jo Example');
    expect(parsed.donation.message?.length).toBe(300);
  });
});

describe('donation month totals', () => {
  it('adds amounts in exact cents per currency, from the start of the Eastern month', async () => {
    const hook = await load();
    const base = {
      id: 'a',
      kind: 'tip' as const,
      public: true,
      name: null,
      message: null,
      tier: null,
      firstPayment: false,
      discordUserId: null,
      test: false,
    };
    const totals = hook.monthTotals(
      [
        { ...base, receivedAt: '2026-12-01T04:59:59.000Z', amount: '100.00', currency: 'USD' },
        { ...base, receivedAt: '2026-12-01T05:00:00.000Z', amount: '0.10', currency: 'USD' },
        { ...base, receivedAt: '2026-12-02T00:00:00.000Z', amount: '0.2', currency: 'USD' },
        { ...base, receivedAt: '2026-12-03T00:00:00.000Z', amount: '3', currency: 'EUR' },
      ],
      NOW,
    );
    expect(totals).toEqual({
      since: '2026-12-01T05:00:00.000Z',
      count: 3,
      totals: [
        { currency: 'EUR', amount: '3.00' },
        { currency: 'USD', amount: '0.30' },
      ],
    });
  });
});
