import type { z } from 'zod';
import {
  BulletRewriteAssistSchema,
  SummaryAssistSchema,
  type WritingAssistRequest,
  type WritingModelSettings,
} from '@/lib/llm/types';

export interface ProviderInvokeResult<T> {
  available: boolean;
  provider?: string;
  data?: T;
  reason?: string;
}

const SYSTEM_HONESTY_PROMPT = [
  'You refine resume text cleanly for ATS compatibility.',
  'STRICT HONESTY RULES:',
  '- Never fabricate employers, degrees, dates, skills, or numbers.',
  '- If measurable metrics are missing, use square-bracket placeholders such as [X%] or [N users] and ask short follow-up questions.',
  '- Never use first-person pronouns ("I", "my", "we") or buzzwords ("hard-working", "synergy").',
  '- Respond with strictly valid JSON matching the requested schema and nothing else.',
].join('\n');

function buildUserPrompt(req: WritingAssistRequest): string {
  const kwText = req.targetKeywords?.length
    ? `Target job keywords (include only if consistent with candidate text): ${req.targetKeywords.join(', ')}`
    : '';

  if (req.task === 'rewrite-bullet') {
    return [
      'Task: Rewrite this resume bullet into 3 concise Action Verb + Task + Result variants (under 26 words each).',
      `Original bullet: ${req.bulletText ?? ''}`,
      req.metricHint ? `User-provided real metrics: ${req.metricHint}` : '',
      kwText,
      'Return JSON: {"variants":[{"angle":"...","text":"..."}],"missingMetricQuestions":["..."]}',
    ]
      .filter(Boolean)
      .join('\n');
  }

  return [
    'Task: Tighten this professional summary into 2-4 concise ATS-safe sentences (40-75 words).',
    `Current summary: ${req.currentSummary ?? ''}`,
    req.targetRole ? `Target role: ${req.targetRole}` : '',
    kwText,
    'Return JSON: {"summary":"..."}',
  ]
    .filter(Boolean)
    .join('\n');
}

function extractJsonObject(raw: string): unknown {
  const trimmed = raw.trim();
  const fenced = /```(?:json)?\s*([\s\S]*?)```/i.exec(trimmed);
  const candidate = fenced?.[1]?.trim() ?? trimmed;
  return JSON.parse(candidate);
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = 12000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function callGemini(
  apiKey: string,
  model: string,
  prompt: string
): Promise<string> {
  const modelId = model.trim() || 'gemini-2.0-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    modelId
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetchWithTimeout(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [{ text: `${SYSTEM_HONESTY_PROMPT}\n\n${prompt}` }],
        },
      ],
      generationConfig: {
        temperature: 0.3,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!res.ok) {
    throw new Error(`Gemini HTTP ${res.status}`);
  }

  const json = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Empty Gemini response');
  return text;
}

async function callOllama(
  baseUrl: string,
  model: string,
  prompt: string
): Promise<string> {
  const root = baseUrl.replace(/\/+$/, '') || 'http://localhost:11434';
  const res = await fetchWithTimeout(`${root}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: model.trim() || 'llama3.2',
      stream: false,
      format: 'json',
      messages: [
        { role: 'system', content: SYSTEM_HONESTY_PROMPT },
        { role: 'user', content: prompt },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(`Ollama HTTP ${res.status}`);
  }

  const json = (await res.json()) as { message?: { content?: string } };
  if (!json.message?.content) throw new Error('Empty Ollama response');
  return json.message.content;
}

async function callOpenAiCompatible(
  baseUrl: string,
  apiKey: string,
  model: string,
  prompt: string
): Promise<string> {
  const root = (baseUrl || 'https://api.openai.com/v1').replace(/\/+$/, '');
  const res = await fetchWithTimeout(`${root}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
    },
    body: JSON.stringify({
      model: model.trim() || 'gpt-4o-mini',
      temperature: 0.3,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SYSTEM_HONESTY_PROMPT },
        { role: 'user', content: prompt },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(`OpenAI-compatible HTTP ${res.status}`);
  }

  const json = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const text = json.choices?.[0]?.message?.content;
  if (!text) throw new Error('Empty model response');
  return text;
}

/**
 * Executes a writing assist request against the selected provider, validates strictly with Zod,
 * and silently degrades to `{ available: false }` on unconfigured, offline, or invalid responses.
 */
export async function invokeWritingProvider<T>(
  settings: WritingModelSettings,
  req: WritingAssistRequest,
  schema: z.ZodType<T>
): Promise<ProviderInvokeResult<T>> {
  if (settings.provider === 'none') {
    return { available: false, reason: 'unconfigured' };
  }

  const prompt = buildUserPrompt(req);

  try {
    let raw = '';
    if (settings.provider === 'gemini') {
      if (!settings.apiKey.trim()) return { available: false, reason: 'missing-key' };
      raw = await callGemini(settings.apiKey.trim(), settings.model, prompt);
    } else if (settings.provider === 'ollama') {
      raw = await callOllama(settings.baseUrl, settings.model, prompt);
    } else if (settings.provider === 'openai-compatible') {
      if (!settings.apiKey.trim() || !settings.baseUrl.trim()) {
        return { available: false, reason: 'missing-config' };
      }
      raw = await callOpenAiCompatible(
        settings.baseUrl,
        settings.apiKey.trim(),
        settings.model,
        prompt
      );
    } else {
      return { available: false, reason: 'unsupported' };
    }

    const parsedJson = extractJsonObject(raw);
    const validated = schema.safeParse(parsedJson);
    if (!validated.success) {
      return { available: false, reason: 'schema-mismatch' };
    }

    return {
      available: true,
      provider: settings.provider,
      data: validated.data,
    };
  } catch {
    return { available: false, reason: 'unavailable' };
  }
}

/**
 * Resolves optional server environment provider configuration (all optional, $0 default).
 */
export function resolveServerEnvWritingSettings(): WritingModelSettings {
  if (process.env.GEMINI_API_KEY?.trim()) {
    return {
      provider: 'gemini',
      apiKey: process.env.GEMINI_API_KEY.trim(),
      baseUrl: '',
      model: process.env.GEMINI_MODEL?.trim() || 'gemini-2.0-flash',
    };
  }
  if (process.env.OLLAMA_BASE_URL?.trim()) {
    return {
      provider: 'ollama',
      apiKey: '',
      baseUrl: process.env.OLLAMA_BASE_URL.trim(),
      model: process.env.OLLAMA_MODEL?.trim() || 'llama3.2',
    };
  }
  if (process.env.LLM_API_KEY?.trim() && process.env.LLM_BASE_URL?.trim()) {
    return {
      provider: 'openai-compatible',
      apiKey: process.env.LLM_API_KEY.trim(),
      baseUrl: process.env.LLM_BASE_URL.trim(),
      model: process.env.LLM_MODEL?.trim() || 'gpt-4o-mini',
    };
  }
  return { provider: 'none', apiKey: '', baseUrl: '', model: '' };
}

export function getSchemaForTask(task: WritingAssistRequest['task']) {
  return task === 'rewrite-bullet' ? BulletRewriteAssistSchema : SummaryAssistSchema;
}
