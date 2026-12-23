import { z } from 'zod';
import { Refused, type Actor, type Tool } from './tool';

/** Member loans (roadmap d244, bot b179). A record only: no Solari is moved. */
export const LOAN_LIMIT = 500;
export const OPEN_LOANS_PER_MEMBER = 20;

const id = z.string().regex(/^[a-f0-9]{8}$/);
const account = z.string().regex(/^\d{15,25}$/);
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const person = z.object({ id: z.string(), name: z.string() });
const state = z.object({
  loans: z
    .array(
      z.object({
        id,
        lender: person,
        borrower: person,
        amount: z.number().int().positive(),
        repaid: z.number().int().min(0),
        due: day.nullable(),
        status: z.enum(['offered', 'active', 'repaid', 'declined']),
        updatedAt: z.number(),
      }),
    )
    .max(LOAN_LIMIT),
});
const input = z.discriminatedUnion('action', [
  z
    .object({
      action: z.literal('offer'),
      borrowerId: account,
      borrowerName: z.string().trim().max(60).optional(),
      amount: z.number().int().min(1).max(1_000_000_000),
      due: day.optional(),
    })
    .strict(),
  z.object({ action: z.enum(['accept', 'decline', 'forgive']), id }).strict(),
  z.object({ action: z.literal('repaid'), id, amount: z.number().int().min(1).max(1_000_000_000) }).strict(),
  z.object({ action: z.literal('list') }).strict(),
]);

type State = z.infer<typeof state>;
type Loan = State['loans'][number];
const mine = (data: State, actor: Actor) =>
  data.loans.filter((l) => l.lender.id === actor.id || l.borrower.id === actor.id);
const open = (loan: Loan) => loan.status === 'offered' || loan.status === 'active';
export const isOverdue = (loan: { status: string; due?: string | null }, today: string) =>
  loan.status === 'active' && !!loan.due && loan.due < today;

export const loansTool: Tool<State, z.infer<typeof input>> = {
  name: 'loans',
  state,
  input,
  empty: () => ({ loans: [] }),
  reads: (request) => request.action === 'list',
  apply(data, request, actor, now, newId) {
    if (request.action === 'list') return data;
    if (request.action === 'offer') {
      if (request.borrowerId === actor.id) throw new Refused('You cannot lend to yourself.');
      if (mine(data, actor).filter(open).length >= OPEN_LOANS_PER_MEMBER)
        throw new Refused('Close an open loan first.');
      const loan: Loan = {
        id: newId(),
        lender: { id: actor.id, name: actor.name },
        borrower: { id: request.borrowerId, name: request.borrowerName || 'Member' },
        amount: request.amount,
        repaid: 0,
        due: request.due ?? null,
        status: 'offered',
        updatedAt: now,
      };
      // Closed loans make room for new ones, oldest first.
      const kept = [loan, ...data.loans];
      while (kept.length > LOAN_LIMIT) {
        const index = kept.map(open).lastIndexOf(false);
        if (index < 0) throw new Refused('The loan list is full.');
        kept.splice(index, 1);
      }
      return { loans: kept };
    }
    const loan = data.loans.find((l) => l.id === request.id);
    if (!loan) throw new Refused('That loan no longer exists.');
    let next: Loan;
    if (request.action === 'accept' || request.action === 'decline') {
      if (loan.borrower.id !== actor.id || loan.status !== 'offered') throw new Refused('There is no offer to answer.');
      next = {
        ...loan,
        borrower: { id: actor.id, name: actor.name },
        status: request.action === 'accept' ? 'active' : 'declined',
      };
    } else if (request.action === 'repaid' || request.action === 'forgive') {
      if (loan.lender.id !== actor.id || loan.status !== 'active')
        throw new Refused('Only the lender can change an accepted loan.');
      const repaid = request.action === 'repaid' ? Math.min(loan.amount, loan.repaid + request.amount) : loan.repaid;
      next = { ...loan, repaid, status: request.action === 'forgive' || repaid >= loan.amount ? 'repaid' : 'active' };
    } else return data;
    return { loans: data.loans.map((l) => (l === loan ? { ...next, updatedAt: now } : l)) };
  },
  view: (data, actor) => ({
    loans: mine(data, actor).map(({ lender, borrower, ...loan }) => ({
      ...loan,
      lender: lender.name,
      borrower: borrower.name,
      lending: lender.id === actor.id,
    })),
  }),
  lines(data, _request, actor) {
    const today = new Date().toISOString().slice(0, 10);
    return {
      title: 'Your loans',
      lines: mine(data, actor)
        .slice(0, 20)
        .map(
          (l) =>
            `\`${l.id}\` ${l.lender.name} → ${l.borrower.name}: ${l.repaid}/${l.amount} Solari, ${
              isOverdue(l, today) ? 'overdue' : l.status
            }${l.due ? `, due ${l.due}` : ''}`,
        ),
    };
  },
};
