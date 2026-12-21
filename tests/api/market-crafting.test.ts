import { beforeEach, expect, it, vi } from 'vitest';

/* #142: GET /api/v2/market/crafting. */
const state = vi.hoisted(() => ({
  session: vi.fn(),
  limit: vi.fn(),
  budget: vi.fn(),
  catalog: vi.fn(),
  ladders: vi.fn(),
}));
vi.mock('../../src/features/auth/server/session', () => ({ currentSession: state.session }));
vi.mock('../../src/lib/security/rate-limit', () => ({ checkRateLimit: state.limit }));
vi.mock('../../src/server/read-budget', () => ({ spendReadBudget: state.budget }));
vi.mock('../../src/features/seasons/server/item-catalog', () => ({ loadItemCatalog: state.catalog }));
vi.mock('../../src/features/market/server/price-ladder', () => ({
  ladderKey: (templateId: string, grade?: number | null) => `${templateId.toLowerCase()}:${grade ?? '*'}`,
  readLadders: state.ladders,
}));

const { GET } = await import('../../src/app/api/v2/market/crafting/route');
const get = (query: string) => GET(new Request(`http://localhost/api/v2/market/crafting?${query}`));
const ladder = (orders: { price: string; stock: string }[]) => ({
  status: 'ok',
  orders: orders.map((entry) => ({ ...entry, party: 'player', seller: 'secret-seller' })),
  rejected: 0,
  truncated: false,
  readAt: '2027-02-01T00:00:00.000Z',
});

beforeEach(() => {
  vi.clearAllMocks();
  state.session.mockResolvedValue({ user: { id: 'verified-user' } });
  state.limit.mockResolvedValue({ allowed: true });
  state.budget.mockResolvedValue({ allowed: true });
  state.catalog.mockResolvedValue({ items: [{ id: 'Blade', name: 'Kindjal' }], hash: 'h' });
  state.ladders.mockResolvedValue(
    new Map([
      ['blade:2', ladder([{ price: '500', stock: '5' }])],
      ['steel:*', ladder([{ price: '20', stock: '100' }])],
    ]),
  );
});

it('needs a session', async () => {
  state.session.mockResolvedValue(null);
  expect((await get('item=Blade&materials=Steel*4')).status).toBe(401);
  expect(state.ladders).not.toHaveBeenCalled();
});

it('needs an item and a material', async () => {
  expect((await get('item=Blade')).status).toBe(400);
  expect((await get('materials=Steel*4')).status).toBe(400);
  expect(state.ladders).not.toHaveBeenCalled();
});

it('stops before any read when the account limit or read budget is spent', async () => {
  state.limit.mockResolvedValue({ allowed: false });
  expect((await get('item=Blade&materials=Steel*4')).status).toBe(429);
  state.limit.mockResolvedValue({ allowed: true });
  state.budget.mockResolvedValue({ allowed: false });
  expect((await get('item=Blade&materials=Steel*4')).status).toBe(429);
  expect(state.ladders).not.toHaveBeenCalled();
});

it('prices the materials and the item, keeps unknown prices unknown and sends no seller data', async () => {
  const response = await get('item=Blade:2&n=2&materials=Steel*4,Water*3');
  expect(response.status).toBe(200);
  const body = await response.json();
  expect(state.ladders).toHaveBeenCalledWith(
    [
      { templateId: 'Blade', grade: 2 },
      { templateId: 'Steel', grade: null },
      { templateId: 'Water', grade: null },
    ],
    expect.anything(),
  );
  expect(body.item).toMatchObject({ name: 'Kindjal', quantity: '2', status: 'priced', cost: '1000' });
  expect(body.materials).toEqual([
    expect.objectContaining({ templateId: 'Steel', quantity: '8', status: 'priced', cost: '160' }),
    expect.objectContaining({ templateId: 'Water', quantity: '6', status: 'unknown', cost: null }),
  ]);
  expect(body.totals).toMatchObject({ materials: null, pricedMaterials: '160', buy: '1000', cheaper: null });
  expect(JSON.stringify(body)).not.toContain('secret-seller');
});

it('says which is cheaper once every price is known', async () => {
  const body = await (await get('item=Blade:2&materials=Steel*4')).json();
  expect(body.totals).toMatchObject({ materials: '80', buy: '500', saving: '420', cheaper: 'craft' });
  expect(body.catalog).toBe('ok');
});
