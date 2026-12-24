import { z } from 'zod';

export const createTicketSchema = z.object({
  subject: z.string().trim().min(5).max(140),
  description: z.string().trim().min(12).max(2500),
  category: z.enum([
    'internet_outage',
    'slow_internet',
    'billing_dispute',
    'subscription_problem',
    'installation_request',
    'technical_issue',
    'service_cancellation',
    'general_inquiry',
  ]),
  serviceType: z.enum(['mobile', 'fiber', 'business_internet', 'prepaid', 'corporate']),
  city: z.enum(['nouakchott', 'nouadhibou', 'rosso', 'atar', 'kaedi', 'kiffa', 'zouerate']),
  attachmentName: z.string().max(120).optional(),
});

export const messageSchema = z.object({
  body: z.string().trim().min(2).max(2500),
});

export const surveySchema = z.object({
  rating: z.union([
    z.literal(1),
    z.literal(2),
    z.literal(3),
    z.literal(4),
    z.literal(5),
  ]),
  comment: z.string().trim().max(500).optional().default(''),
});

export const kbArticleSchema = z.object({
  titleAr: z.string().trim().min(4).max(180),
  titleFr: z.string().trim().min(4).max(180),
  titleEn: z.string().trim().min(4).max(180),
  summaryAr: z.string().trim().min(8).max(400),
  contentAr: z.string().trim().min(15).max(4000),
});

export type CreateTicketInput = z.infer<typeof createTicketSchema>;
