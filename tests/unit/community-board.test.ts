import { describe, expect, it } from 'vitest';
import { applyBoard, boardView, emptyBoard, tally, type BoardInput } from '../../src/features/community/model';

const admin = { id: 'a', name: 'Admin', admin: true };
const player = { id: 'p', name: 'Player', admin: false };
let ids = 0;
const run = (board = emptyBoard(), input: BoardInput, actor = admin) =>
  applyBoard(board, input, actor, 1, () => `0000000${++ids}`);

describe('community board', () => {
  it('lets only administrators post, newest first', () => {
    const one = run(emptyBoard(), { action: 'announce', title: 'One', body: 'First' });
    const two = run(one, { action: 'announce', title: 'Two', body: 'Second' });
    expect(two.announcements.map((entry) => entry.title)).toEqual(['Two', 'One']);
    expect(() => run(two, { action: 'announce', title: 'x', body: 'y' }, player)).toThrow('Only administrators');
    const removed = run(two, { action: 'remove-announcement', id: two.announcements[0]!.id });
    expect(removed.announcements).toHaveLength(1);
  });

  it('counts one vote per member and hides results until voting closes', () => {
    let board = run(emptyBoard(), { action: 'add-award', title: 'Best builder' });
    const id = board.awards[0]!.id;
    board = run(board, { action: 'vote', id, name: 'Stilgar' }, player);
    board = run(board, { action: 'vote', id, name: 'stilgar ' }, admin);
    board = run(board, { action: 'vote', id, name: 'Chani' }, player);
    const open = boardView(board, 'p', false).awards[0]!;
    expect(open).toMatchObject({ voters: 2, mine: 'Chani', results: null });
    expect(JSON.stringify(boardView(board, 'p', false))).not.toContain('votes":{');
    board = run(board, { action: 'close-award', id });
    expect(boardView(board, 'p', false).awards[0]!.results).toHaveLength(2);
    expect(() => run(board, { action: 'vote', id, name: 'Paul' }, player)).toThrow('already closed');
  });

  it('merges spellings that differ only in case and spacing', () => {
    expect(tally({ a: 'Duncan Idaho', b: 'duncan  idaho', c: 'Jessica' })[0]).toEqual({
      name: 'Duncan Idaho',
      votes: 2,
    });
  });

  it('spotlights members and keeps rivalry scores from going below zero', () => {
    let board = run(emptyBoard(), { action: 'spotlight', name: 'Chani', reason: 'Helped newcomers' });
    board = run(board, { action: 'add-rivalry', a: 'Atreides', b: 'Harkonnen' });
    const id = board.rivalries[0]!.id;
    board = run(board, { action: 'point', id, side: 'b', by: -1 });
    board = run(board, { action: 'point', id, side: 'a', by: 1 });
    expect(boardView(board, 'p', false)).toMatchObject({
      spotlights: [{ name: 'Chani' }],
      rivalries: [{ scoreA: 1, scoreB: 0 }],
    });
    expect(() => run(board, { action: 'point', id, side: 'a', by: 1 }, player)).toThrow('Only administrators');
  });
});
