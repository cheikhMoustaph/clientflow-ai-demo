import { describe, expect, it } from 'vitest';
import { createInitialSlaState, DEFAULT_SLA_POLICIES, evaluateTicketSla } from '@/lib/sla';
import { createInitialSeedState } from '@/lib/seed-data';

describe('SLA Engine', () => {
  it('computes initial due timestamps per priority policy', () => {
    const created = '2026-12-24T12:00:00.000Z';
    const crit = createInitialSlaState(created, 'critical', DEFAULT_SLA_POLICIES);
    const frDiffMin = (new Date(crit.firstResponseDueAt).getTime() - new Date(created).getTime()) / 60_000;
    const resDiffMin = (new Date(crit.resolutionDueAt).getTime() - new Date(created).getTime()) / 60_000;

    expect(frDiffMin).toBe(15);
    expect(resDiffMin).toBe(120);
  });

  it('transitions from on_track to warning to breached as simulated clock advances', () => {
    const seed = createInitialSeedState();
    const created = '2026-12-24T12:00:00.000Z';
    const ticket = {
      ...seed.tickets[0],
      status: 'open' as const,
      priority: 'high' as const,
      createdAt: created,
      sla: createInitialSlaState(created, 'high', DEFAULT_SLA_POLICIES),
    };

    const early = evaluateTicketSla(ticket, '2026-12-24T12:05:00.000Z');
    expect(early.status).toBe('on_track');

    const warning = evaluateTicketSla(ticket, '2026-12-24T12:25:00.000Z');
    expect(warning.status).toBe('warning');

    const breached = evaluateTicketSla(ticket, '2026-12-24T12:45:00.000Z');
    expect(breached.status).toBe('breached');
    expect(breached.firstResponseBreached).toBe(true);
  });

  it('pauses SLA timer when waiting for customer', () => {
    const seed = createInitialSeedState();
    const created = '2026-12-24T12:00:00.000Z';
    const ticket = {
      ...seed.tickets[0],
      status: 'waiting_customer' as const,
      createdAt: created,
      sla: {
        ...createInitialSlaState(created, 'medium', DEFAULT_SLA_POLICIES),
        pausedAt: '2026-12-24T12:15:00.000Z',
      },
    };

    const paused = evaluateTicketSla(ticket, '2026-12-24T18:00:00.000Z');
    expect(paused.status).toBe('paused');
    expect(paused.phase).toBe('paused');
  });
});
