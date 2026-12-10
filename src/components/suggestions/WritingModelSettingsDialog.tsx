'use client';

import * as React from 'react';
import { ShieldCheck } from 'lucide-react';
import {
  clearWritingModelSettings,
  loadWritingModelSettings,
  saveWritingModelSettings,
} from '@/lib/llm/client-settings';
import type { WritingModelSettings, WritingProviderKind } from '@/lib/llm/types';
import { Dialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';

interface WritingModelSettingsDialogProps {
  open: boolean;
  onClose: () => void;
}

export function WritingModelSettingsDialog({
  open,
  onClose,
}: WritingModelSettingsDialogProps) {
  const [settings, setSettings] = React.useState<WritingModelSettings>(() =>
    loadWritingModelSettings()
  );

  React.useEffect(() => {
    if (open) {
      setSettings(loadWritingModelSettings());
    }
  }, [open]);

  const handleSave = () => {
    saveWritingModelSettings(settings);
    onClose();
  };

  const handleReset = () => {
    clearWritingModelSettings();
    setSettings(loadWritingModelSettings());
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Optional Writing Model Connection"
      description="ResumeForge works 100% offline with deterministic rules. You may optionally connect a local Ollama instance or your own key stored strictly in this browser."
      maxWidthClass="max-w-lg"
    >
      <div className="space-y-4">
        <div className="flex items-start gap-2 rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface-subtle)] p-3 text-xs text-[var(--rf-ink-muted)]">
          <ShieldCheck className="h-4 w-4 text-[var(--rf-accent)] shrink-0 mt-0.5" strokeWidth={1.5} />
          <span>
            Keys configured here stay in browser <code className="font-mono">localStorage</code> only and are never written to JSON backups or external servers unless you invoke an external provider.
          </span>
        </div>

        <div>
          <Label htmlFor="wm-provider">Writing Provider</Label>
          <Select
            id="wm-provider"
            value={settings.provider}
            onChange={(e) => {
              const provider = e.target.value as WritingProviderKind;
              setSettings((prev) => ({
                ...prev,
                provider,
                baseUrl:
                  provider === 'ollama'
                    ? prev.baseUrl || 'http://localhost:11434'
                    : provider === 'openai-compatible'
                      ? prev.baseUrl || 'https://api.openai.com/v1'
                      : prev.baseUrl,
              }));
            }}
          >
            <option value="none">Off — Offline Deterministic Rules Only (Default)</option>
            <option value="ollama">Local Ollama (Free &amp; Offline on localhost:11434)</option>
            <option value="gemini">Google Gemini Free Tier (BYOK)</option>
            <option value="openai-compatible">OpenAI-Compatible Endpoint (BYOK)</option>
          </Select>
        </div>

        {settings.provider === 'ollama' || settings.provider === 'openai-compatible' ? (
          <div>
            <Label htmlFor="wm-baseurl">Base URL</Label>
            <Input
              id="wm-baseurl"
              value={settings.baseUrl}
              onChange={(e) =>
                setSettings((prev) => ({ ...prev, baseUrl: e.target.value }))
              }
              placeholder={
                settings.provider === 'ollama'
                  ? 'http://localhost:11434'
                  : 'https://api.openai.com/v1'
              }
            />
          </div>
        ) : null}

        {settings.provider === 'gemini' || settings.provider === 'openai-compatible' ? (
          <div>
            <Label htmlFor="wm-apikey">API Key (Stored in Browser Only)</Label>
            <Input
              id="wm-apikey"
              type="password"
              value={settings.apiKey}
              onChange={(e) =>
                setSettings((prev) => ({ ...prev, apiKey: e.target.value }))
              }
              placeholder="Paste your key..."
            />
          </div>
        ) : null}

        {settings.provider !== 'none' ? (
          <div>
            <Label htmlFor="wm-model">Model Identifier (Optional)</Label>
            <Input
              id="wm-model"
              value={settings.model}
              onChange={(e) =>
                setSettings((prev) => ({ ...prev, model: e.target.value }))
              }
              placeholder={
                settings.provider === 'ollama'
                  ? 'llama3.2'
                  : settings.provider === 'gemini'
                    ? 'gemini-2.0-flash'
                    : 'gpt-4o-mini'
              }
            />
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--rf-border)]">
          <Button type="button" variant="ghost" size="sm" onClick={handleReset}>
            Clear &amp; Reset to Offline
          </Button>
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="button" onClick={handleSave}>
              Save Connection
            </Button>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
