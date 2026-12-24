import { describe, expect, it } from 'vitest';
import { analyzeTextWithFlowAi, summarizeConversation } from '@/lib/flow-ai';
import { KNOWLEDGE_BASE_ARTICLES } from '@/lib/kb-articles';
import { createInitialSeedState } from '@/lib/seed-data';

describe('Flow AI Deterministic Engine', () => {
  it('classifies the canonical Arabic internet outage complaint accurately', () => {
    const result = analyzeTextWithFlowAi({
      text: 'الإنترنت مقطوع عندي منذ يومين واتصلت أكثر من مرة ولم يتم حل المشكلة.',
      city: 'nouakchott',
      articles: KNOWLEDGE_BASE_ARTICLES,
    });

    expect(result.category).toBe('internet_outage');
    expect(result.priority).toBe('high');
    expect(result.sentiment).toBe('frustrated');
    expect(result.departmentId).toBe('network_ops');
    expect(result.repeatedComplaintDetected).toBe(true);
    expect(result.recommendedEscalation).toBe(true);
    expect(result.matchedArticles.length).toBeGreaterThan(0);
    expect(result.suggestedReply.ar.length).toBeGreaterThan(20);
    expect(result.suggestedReply.fr.length).toBeGreaterThan(20);
    expect(result.suggestedReply.en.length).toBeGreaterThan(20);
  });

  it('classifies French billing disputes into Billing Support', () => {
    const result = analyzeTextWithFlowAi({
      text: 'Ma facture mensuelle contient une erreur de montant MRU.',
      articles: KNOWLEDGE_BASE_ARTICLES,
    });

    expect(result.category).toBe('billing_dispute');
    expect(result.departmentId).toBe('billing');
    expect(result.matchedArticles.some((a) => a.category === 'billing')).toBe(true);
  });

  it('recommends human escalation when no specific KB procedure matches', () => {
    const result = analyzeTextWithFlowAi({
      text: 'xyzzy unrelated random message 12345',
      articles: KNOWLEDGE_BASE_ARTICLES,
    });

    expect(result.fallbackToHuman).toBe(true);
    expect(result.recommendedEscalation).toBe(true);
  });

  it('summarizes ticket conversation cleanly in AR/FR/EN', () => {
    const seed = createInitialSeedState();
    const summary = summarizeConversation(seed.tickets[0]);
    expect(summary.ar).toContain(seed.tickets[0].ticketNumber);
    expect(summary.fr).toContain(seed.tickets[0].ticketNumber);
    expect(summary.en).toContain(seed.tickets[0].ticketNumber);
  });
});
