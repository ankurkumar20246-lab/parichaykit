import { loadWritingModelSettings } from '@/lib/llm/client-settings';
import { invokeWritingProvider } from '@/lib/llm/providers';
import {
  BulletRewriteAssistSchema,
  SummaryAssistSchema,
  type BulletRewriteAssistOutput,
  type SummaryAssistOutput,
  type WritingAssistRequest,
} from '@/lib/llm/types';

/**
 * Attempts optional Tier 2 enhancement via browser BYOK/Ollama or server adapter.
 * Always returns null cleanly when unconfigured, offline, or rate-limited so callers
 * rely seamlessly on Tier 1 deterministic output.
 */
export async function requestOptionalBulletAssist(
  req: Omit<WritingAssistRequest, 'task'>
): Promise<BulletRewriteAssistOutput | null> {
  const fullReq: WritingAssistRequest = { ...req, task: 'rewrite-bullet' };
  const localSettings = loadWritingModelSettings();

  if (localSettings.provider !== 'none') {
    const direct = await invokeWritingProvider(
      localSettings,
      fullReq,
      BulletRewriteAssistSchema
    );
    if (direct.available && direct.data) return direct.data;
  }

  try {
    const res = await fetch('/api/writing-assist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(fullReq),
    });
    if (!res.ok) return null;
    const payload = (await res.json()) as { available?: boolean; data?: unknown };
    if (!payload.available) return null;
    const parsed = BulletRewriteAssistSchema.safeParse(payload.data);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export async function requestOptionalSummaryAssist(
  req: Omit<WritingAssistRequest, 'task'>
): Promise<SummaryAssistOutput | null> {
  const fullReq: WritingAssistRequest = { ...req, task: 'tailor-summary' };
  const localSettings = loadWritingModelSettings();

  if (localSettings.provider !== 'none') {
    const direct = await invokeWritingProvider(
      localSettings,
      fullReq,
      SummaryAssistSchema
    );
    if (direct.available && direct.data) return direct.data;
  }

  try {
    const res = await fetch('/api/writing-assist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(fullReq),
    });
    if (!res.ok) return null;
    const payload = (await res.json()) as { available?: boolean; data?: unknown };
    if (!payload.available) return null;
    const parsed = SummaryAssistSchema.safeParse(payload.data);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
