import { z } from 'zod';

export const WRITING_PROVIDER_KINDS = [
  'none',
  'ollama',
  'gemini',
  'openai-compatible',
] as const;

export type WritingProviderKind = (typeof WRITING_PROVIDER_KINDS)[number];

export interface WritingModelSettings {
  provider: WritingProviderKind;
  apiKey: string;
  baseUrl: string;
  model: string;
}

export const BulletRewriteAssistSchema = z.object({
  variants: z
    .array(
      z.object({
        angle: z.string().min(2).max(60),
        text: z.string().min(8).max(320),
      })
    )
    .min(1)
    .max(4),
  missingMetricQuestions: z.array(z.string().min(4).max(160)).max(3).default([]),
});

export type BulletRewriteAssistOutput = z.infer<typeof BulletRewriteAssistSchema>;

export const SummaryAssistSchema = z.object({
  summary: z.string().min(20).max(900),
});

export type SummaryAssistOutput = z.infer<typeof SummaryAssistSchema>;

export const WritingAssistRequestSchema = z.object({
  task: z.enum(['rewrite-bullet', 'tailor-summary']),
  bulletText: z.string().max(500).optional(),
  currentSummary: z.string().max(1500).optional(),
  targetRole: z.string().max(160).optional(),
  targetKeywords: z.array(z.string().max(60)).max(12).optional(),
  metricHint: z.string().max(240).optional(),
});

export type WritingAssistRequest = z.infer<typeof WritingAssistRequestSchema>;
