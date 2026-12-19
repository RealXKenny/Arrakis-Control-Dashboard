import { beforeEach, expect, it, vi } from 'vitest';

/* #169: GET /api/v2/market/compare. */
const state = vi.hoisted(() => ({
  session: vi.fn(),
  limit: vi.fn(),
  budget: vi.fn(),
  catalog: vi.fn(),
  ladders: vi.fn(),
  points: vi.fn(),
  daily: vi.fn(),
}));
vi.mock('../../src/features/auth/server/session', () => ({ currentSession: state.session }));
vi.mock('../../src/lib/security/rate-limit', () => ({ checkRateLimit: state.limit }));
vi.mock('../../src/server/read-budget', () => ({ spendReadBudget: state.budget }));
vi.mock('../../src/features/seasons/server/item-catalog', () => ({ loadItemCatalog: state.catalog }));
vi.mock('../../src/features/market/server/price-ladder', () => ({
  ladderKey: (templateId: string, grade?: number | null) => `${templateId.toLowerCase()}:${grade ?? '*'}`,
  readLadders: state.ladders,
}));
vi.mock('../../src/features/market/server/planner-store', () => ({
  readPricePoints: state.points,
  readDailyPrices: state.daily,
}));

const { GET } = await import('../../src/app/api/v2/market/compare/route');
const get = (items: string) =>
  GET(new Request(`http://localhost/api/v2/market/compare?items=${encodeURIComponent(items)}`));

beforeEach(() => {
  vi.clearAllMocks();
  state.session.mockResolvedValue({ user: { id: 'verified-user' } });
  state.limit.mockResolvedValue({ allowed: true });
  state.budget.mockResolvedValue({ allowed: true });
  state.catalog.mockResolvedValue({
    items: [{ id: 'Spice', name: 'Spice melange', category: 'resources' }],
    hash: 'h',
  });
  state.ladders.mockResolvedValue(
    new Map([
      [
        'spice:1',
        {
          status: 'ok',
          orders: [{ price: '10', stock: '3', party: 'player' }],
          rejected: 0,
          truncated: false,
          readAt: '2027-04-01T00:00:00.000Z',
        },
      ],
    ]),
  );
  state.points.mockResolvedValue({ points: [], rejected: 0 });
  state.daily.mockResolvedValue({ days: [], rejected: 0 });
});

it('needs a session', async () => {
  state.session.mockResolvedValue(null);
  expect((await get('spice:1,water')).status).toBe(401);
  expect(state.ladders).not.toHaveBeenCalled();
});

it('needs two different items', async () => {
  const response = await get('spice:1,SPICE:1');
  expect(response.status).toBe(400);
  expect(state.ladders).not.toHaveBeenCalled();
});

it('stops before any read when the account limit or read budget is spent', async () => {
  state.limit.mockResolvedValue({ allowed: false });
  expect((await get('spice:1,water')).status).toBe(429);
  state.limit.mockResolvedValue({ allowed: true });
  state.budget.mockResolvedValue({ allowed: false });
  expect((await get('spice:1,water')).status).toBe(429);
  expect(state.ladders).not.toHaveBeenCalled();
});

it('joins the catalog and ladders, marks the rest unknown and sends no seller data', async () => {
  const response = await get('spice:1,water,a,b,c');
  expect(response.status).toBe(200);
  const body = await response.json();
  expect(state.ladders.mock.calls[0]![0]).toHaveLength(4);
  expect(body.catalog).toBe('ok');
  expect(body.items[0]).toMatchObject({
    templateId: 'spice',
    grade: 1,
    name: 'Spice melange',
    category: 'resources',
    stackSize: null,
    ladder: { status: 'ok', summary: { lowest: '10' } },
  });
  expect(body.items[1]).toMatchObject({ templateId: 'water', name: null, ladder: { status: 'unavailable' } });
  expect(JSON.stringify(body)).not.toMatch(/owner|seller/i);
});

it('reports an unreadable catalog instead of empty stats, and survives unreadable price history', async () => {
  state.catalog.mockResolvedValue(null);
  state.points.mockRejectedValue(new Error('down'));
  state.daily.mockRejectedValue(new Error('down'));
  const body = await (await get('spice:1,water')).json();
  expect(body.catalog).toBe('unavailable');
  expect(body.items.every((item: { daily: unknown }) => item.daily === null)).toBe(true);
});
