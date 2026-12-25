import { describe, expect, it } from 'vitest';
import {
  computeByCategory,
  computeByDepartment,
  computeBySentiment,
  computeKpis,
  computeMonthlyTrends,
  isTicketActive,
} from '@/lib/analytics';
import { createInitialSeedState } from '@/lib/seed-data';

describe('Analytics Reconciliation', () => {
  it('reconciles category, department, and sentiment counts to total tickets', () => {
    const state = createInitialSeedState();
    const kpis = computeKpis(state.tickets, state);

    expect(kpis.totalTickets).toBe(state.tickets.length);
    const catSum = computeByCategory(state.tickets, 'ar').reduce((acc, c) => acc + c.count, 0);
    const deptSum = computeByDepartment(state.tickets, 'en').reduce((acc, d) => acc + d.count, 0);
    const sentSum = computeBySentiment(state.tickets, 'fr').reduce((acc, s) => acc + s.count, 0);

    expect(catSum).toBe(kpis.totalTickets);
    expect(deptSum).toBe(kpis.totalTickets);
    expect(sentSum).toBe(kpis.totalTickets);
    expect(computeMonthlyTrends(state.tickets, 'ar').length).toBe(6);
  });

  it('reconciles executive KPIs identically with active city map counts (P0 regression)', () => {
    const state = createInitialSeedState();
    const kpis = computeKpis(state.tickets, state);

    expect(kpis.activeTickets).toBe(kpis.openTickets + kpis.escalatedTickets);
    expect(kpis.activeTickets + kpis.resolvedTickets).toBe(kpis.totalTickets);

    const activeByCity = state.tickets.filter(isTicketActive).length;
    expect(activeByCity).toBe(kpis.activeTickets);
  });
});
