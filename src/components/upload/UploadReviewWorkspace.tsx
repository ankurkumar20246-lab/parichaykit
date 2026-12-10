'use client';

import * as React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  ClipboardPaste,
  Copy,
  FileText,
  FileUp,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type { ResumeDocument } from '@/types/resume';
import { useRouter } from '@/i18n/navigation';
import { saveResumeToDb } from '@/lib/db/dexie';
import {
  parsePastedResumeText,
  parseUploadedResumeFile,
  type UploadParseOutcome,
} from '@/lib/parsers/upload-pipeline';
import { evaluateAtsReadiness } from '@/lib/ats/score-engine';
import { createId } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { AtsScoreCard } from '@/components/diagnostics/AtsScoreCard';
import { HealthChecklist } from '@/components/diagnostics/HealthChecklist';

type InputMode = 'file' | 'paste';

export function UploadReviewWorkspace() {
  const router = useRouter();
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const [mode, setMode] = React.useState<InputMode>('file');
  const [enableOcr, setEnableOcr] = React.useState(true);
  const [dragOver, setDragOver] = React.useState(false);
  const [pastedText, setPastedText] = React.useState('');

  const [processing, setProcessing] = React.useState(false);
  const [progressStage, setProgressStage] = React.useState('');
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const [outcome, setOutcome] = React.useState<UploadParseOutcome | null>(null);
  const [editedDoc, setEditedDoc] = React.useState<ResumeDocument | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [copiedRaw, setCopiedRaw] = React.useState(false);

  const liveReport = React.useMemo(
    () => (editedDoc ? evaluateAtsReadiness(editedDoc) : null),
    [editedDoc]
  );

  const handleFile = async (file: File) => {
    setErrorMsg(null);
    setProcessing(true);
    setProgressStage('Opening file in browser memory...');
    try {
      const result = await parseUploadedResumeFile(file, {
        enableOcrFallback: enableOcr,
        onProgress: setProgressStage,
      });
      setOutcome(result);
      setEditedDoc(structuredClone(result.document));
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Could not read that file. Please verify it is a valid PDF or DOCX.'
      );
    } finally {
      setProcessing(false);
      setProgressStage('');
    }
  };

  const handleParsePaste = () => {
    setErrorMsg(null);
    try {
      const result = parsePastedResumeText(pastedText);
      setOutcome(result);
      setEditedDoc(structuredClone(result.document));
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Please paste your resume text first.'
      );
    }
  };

  const handleReset = () => {
    setOutcome(null);
    setEditedDoc(null);
    setErrorMsg(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSaveAndContinue = async () => {
    if (!editedDoc) return;
    setSaving(true);
    try {
      const report = liveReport ?? evaluateAtsReadiness(editedDoc);
      const docToSave: ResumeDocument = {
        ...editedDoc,
        lastAtsScore: report.overallScore,
        lastHealthScore: report.health.healthScore,
        updatedAt: new Date().toISOString(),
      };
      await saveResumeToDb(docToSave);
      router.push(`/builder/${docToSave.id}`);
    } finally {
      setSaving(false);
    }
  };

  const handleCopyRaw = async () => {
    if (!outcome?.rawText) return;
    try {
      await navigator.clipboard.writeText(outcome.rawText);
      setCopiedRaw(true);
      window.setTimeout(() => setCopiedRaw(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  // Phase A: Upload / Paste Screen
  if (!outcome || !editedDoc) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10 space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-sm border border-[var(--rf-border)] bg-[var(--rf-surface-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--rf-accent)]">
            <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>100% client-side parsing · Your file never leaves your device</span>
          </div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-[var(--rf-ink)]">
            Upload & Upgrade Your Resume
          </h1>
          <p className="text-sm text-[var(--rf-ink-muted)] leading-relaxed">
            Import an old PDF or Word (.docx) file to reconstruct its structure, inspect how an ATS reads it, fix weak phrasing, and switch to a clean ATS-safe layout.
          </p>
        </div>

        {/* Mode Selector */}
        <div className="inline-flex rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface-subtle)] p-1">
          <button
            type="button"
            onClick={() => {
              setMode('file');
              setErrorMsg(null);
            }}
            className={`inline-flex min-h-9 items-center gap-2 rounded-sm px-3 text-xs font-medium cursor-pointer ${
              mode === 'file'
                ? 'bg-[var(--rf-surface)] text-[var(--rf-ink)] border border-[var(--rf-border)]'
                : 'text-[var(--rf-ink-muted)] hover:text-[var(--rf-ink)]'
            }`}
          >
            <FileUp className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Upload PDF / DOCX</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('paste');
              setErrorMsg(null);
            }}
            className={`inline-flex min-h-9 items-center gap-2 rounded-sm px-3 text-xs font-medium cursor-pointer ${
              mode === 'paste'
                ? 'bg-[var(--rf-surface)] text-[var(--rf-ink)] border border-[var(--rf-border)]'
                : 'text-[var(--rf-ink-muted)] hover:text-[var(--rf-ink)]'
            }`}
          >
            <ClipboardPaste className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Paste Resume Text</span>
          </button>
        </div>

        {errorMsg ? (
          <div className="flex items-start gap-2.5 rounded-md border border-[var(--rf-fail)]/40 bg-[var(--rf-fail-bg)] p-3 text-xs text-[var(--rf-fail)]">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" strokeWidth={1.75} />
            <span>{errorMsg}</span>
          </div>
        ) : null}

        {mode === 'file' ? (
          <Card>
            <CardContent className="space-y-4">
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(false);
                  const dropped = e.dataTransfer.files?.[0];
                  if (dropped) void handleFile(dropped);
                }}
                className={`rounded-md border-2 border-dashed p-8 text-center transition-colors ${
                  dragOver
                    ? 'border-[var(--rf-accent)] bg-[var(--rf-accent-tint)]'
                    : 'border-[var(--rf-border-strong)] bg-[var(--rf-surface-subtle)]'
                }`}
              >
                <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface)] text-[var(--rf-accent)]">
                  <FileUp className="h-5 w-5" strokeWidth={1.5} />
                </div>
                <p className="font-serif text-lg font-medium text-[var(--rf-ink)]">
                  {processing ? progressStage || 'Reading document...' : 'Drop your PDF or DOCX here'}
                </p>
                <p className="mt-1 text-xs text-[var(--rf-ink-muted)]">
                  Supports multi-column PDFs (via X/Y line reconstruction), Word (.docx), and scanned PDFs (max 10 MB).
                </p>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  className="sr-only"
                  onChange={(e) => {
                    const selected = e.target.files?.[0];
                    if (selected) void handleFile(selected);
                  }}
                />

                <div className="mt-4">
                  <Button
                    type="button"
                    disabled={processing}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <FileText className="h-4 w-4" strokeWidth={1.5} />
                    <span>{processing ? 'Processing...' : 'Choose PDF or DOCX file'}</span>
                  </Button>
                </div>
              </div>

              <label className="flex items-start gap-2.5 rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface)] p-3 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={enableOcr}
                  onChange={(e) => setEnableOcr(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[var(--rf-accent)]"
                />
                <span>
                  <strong className="font-medium text-[var(--rf-ink)]">
                    Enable offline OCR fallback for scanned PDFs
                  </strong>
                  <span className="block text-[var(--rf-ink-muted)] mt-0.5">
                    Lazy-loads WebAssembly OCR only when a PDF contains scanned images instead of selectable text.
                  </span>
                </span>
              </label>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Paste Resume Text</CardTitle>
              <CardDescription>
                Select all text from your old PDF/document and paste below to structure fields locally.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                rows={12}
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                placeholder="Paste your resume text here (Name, Email, Summary, Experience, Education, Skills...)"
              />
              <div className="flex justify-end">
                <Button type="button" onClick={handleParsePaste}>
                  <span>Parse & Review Structure</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  // Phase B: Side-by-Side Verification & ATS Review Screen
  const rawLines = outcome.rawText ? outcome.rawText.split('\n') : [];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-6">
      {/* Top Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--rf-border)] pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-serif text-2xl font-semibold text-[var(--rf-ink)]">
              Review Parsed Resume
            </h1>
            <Badge variant="accent">
              {outcome.sourceKind.toUpperCase()}
              {outcome.usedOcr ? ' + OCR' : ''}
            </Badge>
            {outcome.sourceKind === 'pdf' ? (
              <Badge variant="neutral">
                {outcome.pageCount} page{outcome.pageCount > 1 ? 's' : ''}
              </Badge>
            ) : null}
          </div>
          <p className="text-xs text-[var(--rf-ink-muted)]">
            Verify or fix extracted fields on the right against the original text on the left, then open the full editor.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" onClick={handleReset}>
            <RotateCcw className="h-4 w-4" strokeWidth={1.5} />
            <span>Upload another</span>
          </Button>
          <Button
            type="button"
            disabled={saving}
            onClick={handleSaveAndContinue}
          >
            <span>{saving ? 'Saving...' : 'Save & Open in Builder'}</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
          </Button>
        </div>
      </div>

      {/* Extraction Warnings */}
      {outcome.warnings.length > 0 ? (
        <div className="space-y-2">
          {outcome.warnings.map((w, idx) => (
            <div
              key={idx}
              className="flex items-start gap-2.5 rounded-md border border-[var(--rf-warn)]/40 bg-[var(--rf-warn-bg)] p-3 text-xs text-[var(--rf-ink)]"
            >
              <AlertTriangle
                className="h-4 w-4 shrink-0 text-[var(--rf-warn)] mt-0.5"
                strokeWidth={1.75}
              />
              <span>{w}</span>
            </div>
          ))}
        </div>
      ) : null}

      {/* Side-by-Side Review Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Left: Original Extracted Text + Immediate ATS Readiness */}
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-base">Original Extracted Text</CardTitle>
                  <CardDescription>
                    {outcome.fileName} · {rawLines.length} lines extracted
                  </CardDescription>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={handleCopyRaw}>
                  {copiedRaw ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[var(--rf-pass)]" strokeWidth={1.75} />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>Copy text</span>
                    </>
                  )}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="max-h-[420px] overflow-auto rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface-subtle)] p-3 font-mono text-xs leading-relaxed text-[var(--rf-ink)]">
                {rawLines.length > 0 ? (
                  rawLines.map((line, idx) => (
                    <div key={idx} className="grid grid-cols-[2rem_1fr] gap-2">
                      <span className="select-none text-end text-[var(--rf-ink-faint)]">
                        {idx + 1}
                      </span>
                      <span className="whitespace-pre-wrap break-words">
                        {line || '\u00A0'}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-[var(--rf-ink-faint)]">No text extracted.</p>
                )}
              </div>
            </CardContent>
          </Card>

          {liveReport ? (
            <>
              <AtsScoreCard report={liveReport} />
              <HealthChecklist health={liveReport.health} />
            </>
          ) : null}
        </div>

        {/* Right: Editable Structured Fields Before Continuing */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Structured Fields (Editable)</CardTitle>
              <CardDescription>
                Detected sections:{' '}
                {outcome.detectedSections.length > 0
                  ? outcome.detectedSections.join(', ')
                  : 'contact header'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {/* Document Title & Contact */}
              <div className="space-y-3">
                <div>
                  <Label htmlFor="rev-title">Document Name</Label>
                  <Input
                    id="rev-title"
                    value={editedDoc.title}
                    onChange={(e) =>
                      setEditedDoc({ ...editedDoc, title: e.target.value })
                    }
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="rev-name">Full Name</Label>
                    <Input
                      id="rev-name"
                      value={editedDoc.content.contact.fullName}
                      onChange={(e) =>
                        setEditedDoc({
                          ...editedDoc,
                          content: {
                            ...editedDoc.content,
                            contact: {
                              ...editedDoc.content.contact,
                              fullName: e.target.value,
                            },
                          },
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label htmlFor="rev-role">Target Role / Headline</Label>
                    <Input
                      id="rev-role"
                      value={editedDoc.content.contact.targetTitle}
                      onChange={(e) =>
                        setEditedDoc({
                          ...editedDoc,
                          content: {
                            ...editedDoc.content,
                            contact: {
                              ...editedDoc.content.contact,
                              targetTitle: e.target.value,
                            },
                          },
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label htmlFor="rev-email">Email</Label>
                    <Input
                      id="rev-email"
                      value={editedDoc.content.contact.email}
                      onChange={(e) =>
                        setEditedDoc({
                          ...editedDoc,
                          content: {
                            ...editedDoc.content,
                            contact: {
                              ...editedDoc.content.contact,
                              email: e.target.value,
                            },
                          },
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label htmlFor="rev-phone">Phone</Label>
                    <Input
                      id="rev-phone"
                      value={editedDoc.content.contact.phone}
                      onChange={(e) =>
                        setEditedDoc({
                          ...editedDoc,
                          content: {
                            ...editedDoc.content,
                            contact: {
                              ...editedDoc.content.contact,
                              phone: e.target.value,
                            },
                          },
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label htmlFor="rev-city">City</Label>
                    <Input
                      id="rev-city"
                      value={editedDoc.content.contact.city}
                      onChange={(e) =>
                        setEditedDoc({
                          ...editedDoc,
                          content: {
                            ...editedDoc.content,
                            contact: {
                              ...editedDoc.content.contact,
                              city: e.target.value,
                            },
                          },
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label htmlFor="rev-linkedin">LinkedIn</Label>
                    <Input
                      id="rev-linkedin"
                      value={editedDoc.content.contact.linkedin}
                      onChange={(e) =>
                        setEditedDoc({
                          ...editedDoc,
                          content: {
                            ...editedDoc.content,
                            contact: {
                              ...editedDoc.content.contact,
                              linkedin: e.target.value,
                            },
                          },
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Summary */}
              <div className="pt-3 border-t border-[var(--rf-border)]">
                <Label htmlFor="rev-summary">Summary</Label>
                <Textarea
                  id="rev-summary"
                  rows={4}
                  value={editedDoc.content.summary.text}
                  onChange={(e) =>
                    setEditedDoc({
                      ...editedDoc,
                      content: {
                        ...editedDoc.content,
                        summary: { text: e.target.value },
                      },
                    })
                  }
                />
              </div>

              {/* Experience */}
              <div className="space-y-3 pt-3 border-t border-[var(--rf-border)]">
                <div className="flex items-center justify-between">
                  <Label className="mb-0">
                    Experience ({editedDoc.content.experience.length})
                  </Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setEditedDoc({
                        ...editedDoc,
                        content: {
                          ...editedDoc.content,
                          experience: [
                            ...editedDoc.content.experience,
                            {
                              id: createId('exp'),
                              role: '',
                              company: '',
                              location: '',
                              startDate: '',
                              endDate: '',
                              isCurrent: false,
                              bullets: [],
                            },
                          ],
                        },
                      })
                    }
                  >
                    <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>Add role</span>
                  </Button>
                </div>

                {editedDoc.content.experience.map((exp) => (
                  <div
                    key={exp.id}
                    className="rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface-subtle)] p-3 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[var(--rf-ink)]">
                        {exp.role || 'Role'} {exp.company ? `· ${exp.company}` : ''}
                      </span>
                      <button
                        type="button"
                        aria-label="Remove experience entry"
                        onClick={() =>
                          setEditedDoc({
                            ...editedDoc,
                            content: {
                              ...editedDoc.content,
                              experience: editedDoc.content.experience.filter(
                                (x) => x.id !== exp.id
                              ),
                            },
                          })
                        }
                        className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-[var(--rf-ink-faint)] hover:text-[var(--rf-fail)] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <Input
                        value={exp.role}
                        placeholder="Role title"
                        onChange={(e) =>
                          setEditedDoc({
                            ...editedDoc,
                            content: {
                              ...editedDoc.content,
                              experience: editedDoc.content.experience.map((x) =>
                                x.id === exp.id ? { ...x, role: e.target.value } : x
                              ),
                            },
                          })
                        }
                      />
                      <Input
                        value={exp.company}
                        placeholder="Company"
                        onChange={(e) =>
                          setEditedDoc({
                            ...editedDoc,
                            content: {
                              ...editedDoc.content,
                              experience: editedDoc.content.experience.map((x) =>
                                x.id === exp.id ? { ...x, company: e.target.value } : x
                              ),
                            },
                          })
                        }
                      />
                      <Input
                        value={exp.startDate}
                        placeholder="Start (e.g. 2022-04)"
                        onChange={(e) =>
                          setEditedDoc({
                            ...editedDoc,
                            content: {
                              ...editedDoc.content,
                              experience: editedDoc.content.experience.map((x) =>
                                x.id === exp.id ? { ...x, startDate: e.target.value } : x
                              ),
                            },
                          })
                        }
                      />
                      <Input
                        value={exp.isCurrent ? 'Present' : exp.endDate}
                        disabled={exp.isCurrent}
                        placeholder="End (e.g. 2025-01)"
                        onChange={(e) =>
                          setEditedDoc({
                            ...editedDoc,
                            content: {
                              ...editedDoc.content,
                              experience: editedDoc.content.experience.map((x) =>
                                x.id === exp.id ? { ...x, endDate: e.target.value } : x
                              ),
                            },
                          })
                        }
                      />
                    </div>

                    <div>
                      <Label className="text-[11px]">Bullets (one per line)</Label>
                      <Textarea
                        rows={3}
                        value={exp.bullets.map((b) => b.text).join('\n')}
                        onChange={(e) => {
                          const lines = e.target.value.split('\n');
                          setEditedDoc({
                            ...editedDoc,
                            content: {
                              ...editedDoc.content,
                              experience: editedDoc.content.experience.map((x) =>
                                x.id === exp.id
                                  ? {
                                      ...x,
                                      bullets: lines
                                        .filter((l) => l.trim().length > 0)
                                        .map((text, idx) => ({
                                          id: x.bullets[idx]?.id ?? createId('bul'),
                                          text,
                                        })),
                                    }
                                  : x
                              ),
                            },
                          });
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Education */}
              <div className="space-y-3 pt-3 border-t border-[var(--rf-border)]">
                <Label className="mb-0">
                  Education ({editedDoc.content.education.length})
                </Label>
                {editedDoc.content.education.map((edu) => (
                  <div
                    key={edu.id}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-2 rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface-subtle)] p-3"
                  >
                    <Input
                      value={edu.degree}
                      placeholder="Degree"
                      onChange={(e) =>
                        setEditedDoc({
                          ...editedDoc,
                          content: {
                            ...editedDoc.content,
                            education: editedDoc.content.education.map((x) =>
                              x.id === edu.id ? { ...x, degree: e.target.value } : x
                            ),
                          },
                        })
                      }
                    />
                    <Input
                      value={edu.institution}
                      placeholder="Institution"
                      onChange={(e) =>
                        setEditedDoc({
                          ...editedDoc,
                          content: {
                            ...editedDoc.content,
                            education: editedDoc.content.education.map((x) =>
                              x.id === edu.id
                                ? { ...x, institution: e.target.value }
                                : x
                            ),
                          },
                        })
                      }
                    />
                  </div>
                ))}
              </div>

              {/* Skills */}
              <div className="space-y-2 pt-3 border-t border-[var(--rf-border)]">
                <Label htmlFor="rev-skills">Skills (comma-separated)</Label>
                <Textarea
                  id="rev-skills"
                  rows={2}
                  value={editedDoc.content.skills
                    .flatMap((g) => g.items)
                    .join(', ')}
                  onChange={(e) => {
                    const tokens = e.target.value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean);
                    setEditedDoc({
                      ...editedDoc,
                      content: {
                        ...editedDoc.content,
                        skills:
                          tokens.length > 0
                            ? [
                                {
                                  id: editedDoc.content.skills[0]?.id ?? createId('sk'),
                                  category:
                                    editedDoc.content.skills[0]?.category ?? 'Core Skills',
                                  items: tokens,
                                },
                              ]
                            : [],
                      },
                    });
                  }}
                />
              </div>

              <div className="pt-2 flex justify-end">
                <Button
                  type="button"
                  disabled={saving}
                  onClick={handleSaveAndContinue}
                >
                  <span>{saving ? 'Saving...' : 'Save & Open in Builder'}</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
