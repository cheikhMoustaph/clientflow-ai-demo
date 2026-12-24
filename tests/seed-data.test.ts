import { describe, expect, it } from 'vitest';
import { createInitialSeedState } from '@/lib/seed-data';

describe('Deterministic Seed Data Integrity', () => {
  it('generates exact required demo record volumes', () => {
    const state = createInitialSeedState();

    expect(state.customers.length).toBe(1000);
    expect(state.tickets.length).toBe(1500);
    expect(state.staff.filter((s) => s.role === 'agent').length).toBe(20);
    expect(state.staff.filter((s) => s.role === 'supervisor').length).toBe(4);
    expect(state.departments.length).toBe(5);
    expect(state.articles.length).toBeGreaterThanOrEqual(25);
    expect(state.incidents.length).toBe(7);
    expect(state.automations.length).toBe(8);
  });

  it('is strictly deterministic across repeated seed initializations', () => {
    const a = createInitialSeedState();
    const b = createInitialSeedState();
    expect(a.tickets[0].ticketNumber).toBe(b.tickets[0].ticketNumber);
    expect(a.customers[42].accountCode).toBe(b.customers[42].accountCode);
  });
});
