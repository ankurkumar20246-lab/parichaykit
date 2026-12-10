import type { WritingModelSettings } from '@/lib/llm/types';

const STORAGE_KEY = 'resumeforge.optionalWritingConnection.v1';

export const DEFAULT_WRITING_SETTINGS: WritingModelSettings = {
  provider: 'none',
  apiKey: '',
  baseUrl: 'http://localhost:11434',
  model: '',
};

/**
 * Reads browser-only BYOK / Ollama connection settings from localStorage.
 * Keys are never persisted to IndexedDB backups or sent unless explicitly enabled.
 */
export function loadWritingModelSettings(): WritingModelSettings {
  if (typeof window === 'undefined') return DEFAULT_WRITING_SETTINGS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_WRITING_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<WritingModelSettings>;
    return {
      provider: parsed.provider ?? 'none',
      apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey : '',
      baseUrl:
        typeof parsed.baseUrl === 'string' && parsed.baseUrl.trim()
          ? parsed.baseUrl.trim()
          : 'http://localhost:11434',
      model: typeof parsed.model === 'string' ? parsed.model : '',
    };
  } catch {
    return DEFAULT_WRITING_SETTINGS;
  }
}

export function saveWritingModelSettings(settings: WritingModelSettings): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}

export function clearWritingModelSettings(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STORAGE_KEY);
}
