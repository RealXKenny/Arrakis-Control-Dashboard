import { describe, expect, it } from 'vitest';
import { buildsTool } from '../../src/features/clubs/builds';
import { clipsTool, clipUrl } from '../../src/features/clubs/clips';
import { isOverdue, loansTool } from '../../src/features/clubs/loans';
import { ratingSummary, ratingsTool } from '../../src/features/clubs/ratings';
import { tournamentsTool } from '../../src/features/clubs/tournaments';
import type { Actor, Tool } from '../../src/features/clubs/tool';

const paul: Actor = { id: '100000000000000001', name: 'paul', staff: false };
const chani: Actor = { id: '100000000000000002', name: 'chani', staff: false };
const staff: Actor = { id: '100000000000000003', name: 'stilgar', staff: true };
let next = 0;
const newId = () => String(++next).padStart(8, '0');

function runner<State, Input>(tool: Tool<State, Input>) {
  let state = tool.empty();
  return {
    run(input: Record<string, unknown>, actor: Actor) {
      state = tool.apply(state, tool.input.parse(input), actor, 1, newId, () => 0);
      return tool.state.parse(state);
    },
    state: () => state,
  };
}

describe('builds', () => {
  it('keeps earlier versions and hides private builds from others', () => {
    const builds = runner(buildsTool);
    const save = { action: 'save', kind: 'gear', name: 'Scout', items: 'Stillsuit', shared: false };
    const id = builds.run(save, paul).builds[0]!.id;
    const changed = builds.run({ ...save, id, items: 'Stillsuit\nMaula pistol' }, paul);
    expect(changed.builds[0]!.history).toEqual([{ items: 'Stillsuit', at: 1 }]);
    expect(buildsTool.view(changed, chani)).toEqual({ builds: [] });
    expect(() => builds.run({ ...save, id }, chani)).toThrow('your own');
    expect(() => builds.run({ action: 'delete', id }, chani)).toThrow('cannot remove');
  });
});

describe('loans', () => {
  it('needs the borrower to accept and only the lender records repayments', () => {
    const loans = runner(loansTool);
    const offered = loans.run({ action: 'offer', borrowerId: chani.id, amount: 100, due: '2026-12-01' }, paul);
    const id = offered.loans[0]!.id;
    expect(() => loans.run({ action: 'accept', id }, paul)).toThrow('no offer');
    loans.run({ action: 'accept', id }, chani);
    expect(() => loans.run({ action: 'repaid', id, amount: 100 }, chani)).toThrow('Only the lender');
    expect(isOverdue(loans.state().loans[0]!, '2026-12-23')).toBe(true);
    loans.run({ action: 'repaid', id, amount: 40 }, paul);
    expect(loans.run({ action: 'repaid', id, amount: 500 }, paul).loans[0]).toMatchObject({
      repaid: 100,
      status: 'repaid',
    });
    expect(loansTool.view(loans.state(), staff)).toEqual({ loans: [] });
  });
});

describe('tournaments', () => {
  it('runs a bracket with a bye to one winner', () => {
    const t = runner(tournamentsTool);
    expect(() => t.run({ action: 'create', name: 'Duel' }, paul)).toThrow('Only staff');
    const id = t.run({ action: 'create', name: 'Duel' }, staff).tournaments[0]!.id;
    for (const actor of [paul, chani, staff]) t.run({ action: 'join', id }, actor);
    let round = t.run({ action: 'start', id }, staff).tournaments[0]!.rounds[0]!;
    expect(round).toHaveLength(2);
    round = t.run({ action: 'winner', id, name: round[0]!.a }, staff).tournaments[0]!.rounds.at(-1)!;
    const done = t.run({ action: 'winner', id, name: round[0]!.a }, staff).tournaments[0]!;
    expect(done.status).toBe('done');
    expect(() => t.run({ action: 'join', id }, paul)).toThrow('closed');
  });
});

describe('clips', () => {
  it('keeps only known video sites and toggles votes', () => {
    expect(clipUrl('https://www.youtube.com/watch?v=a')).not.toBeNull();
    for (const bad of ['http://youtube.com/a', 'https://evil.example/a', 'https://u@youtube.com/a', 'javascript:1'])
      expect(clipUrl(bad)).toBeNull();
    const clips = runner(clipsTool);
    const id = clips.run({ action: 'submit', title: 'Worm', url: 'https://youtu.be/a' }, paul).clips[0]!.id;
    expect(clips.run({ action: 'vote', id }, chani).clips[0]!.votes).toEqual([chani.id]);
    expect(clips.run({ action: 'vote', id }, chani).clips[0]!.votes).toEqual([]);
    expect(() => clips.run({ action: 'delete', id }, chani)).toThrow('cannot remove');
  });
});

describe('base ratings', () => {
  it('keeps one rating per member and averages them', () => {
    const ratings = runner(ratingsTool);
    ratings.run({ action: 'rate', id: 'b1', stars: 2 }, paul);
    ratings.run({ action: 'rate', id: 'b1', stars: 4 }, paul);
    const state = ratings.run({ action: 'rate', id: 'b1', stars: 5 }, chani);
    expect(ratingSummary(state, 'b1', paul)).toEqual({ count: 2, average: 4.5, mine: 4 });
    expect(() => ratings.run({ action: 'rate', id: 'b1', stars: 9 }, paul)).toThrow();
  });
});
