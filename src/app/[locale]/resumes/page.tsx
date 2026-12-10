'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  Copy,
  Download,
  FilePlus2,
  FolderOpen,
  Search,
  ShieldAlert,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { Link, useRouter } from '@/i18n/navigation';
import {
  db,
  deleteResumeFromDb,
  duplicateResumeInDb,
  exportBackupBundle,
  importBackupBundle,
  saveResumeToDb,
  setMasterProfileInDb,
  wipeAllLocalData,
} from '@/lib/db/dexie';
import {
  createBlankResume,
  createSampleFresherResume,
  createSampleSoftwareResume,
} from '@/lib/presets/samples';
import { backupBundleSchema } from '@/lib/validation/resume-schema';
import { getTemplateById } from '@/lib/templates/registry';
import { slugifyFilename } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Dialog } from '@/components/ui/dialog';

export default function ResumesPage() {
  const t = useTranslations('Resumes');
  const tc = useTranslations('Common');
  const router = useRouter();

  const resumes = useLiveQuery(
    () => db.resumes.orderBy('updatedAt').reverse().toArray(),
    [],
    undefined
  );

  const [query, setQuery] = React.useState('');
  const [statusMessage, setStatusMessage] = React.useState<{
    type: 'pass' | 'fail';
    text: string;
  } | null>(null);
  const [wipeOpen, setWipeOpen] = React.useState(false);

  const filtered = React.useMemo(() => {
    if (!resumes) return [];
    const q = query.trim().toLowerCase();
    if (!q) return resumes;
    return resumes.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.content.contact.fullName.toLowerCase().includes(q) ||
        r.content.contact.targetTitle.toLowerCase().includes(q)
    );
  }, [resumes, query]);

  const handleCreateBlank = async () => {
    const doc = createBlankResume({ title: 'Untitled Resume' });
    await saveResumeToDb(doc);
    router.push(`/builder/${doc.id}`);
  };

  const handleLoadSample = async (kind: 'software' | 'fresher') => {
    const doc =
      kind === 'fresher'
        ? createSampleFresherResume()
        : createSampleSoftwareResume();
    await saveResumeToDb(doc);
    router.push(`/builder/${doc.id}`);
  };

  const handleExportBackup = async () => {
    const bundle = await exportBackupBundle();
    const blob = new Blob([JSON.stringify(bundle, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `resumeforge-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const validated = backupBundleSchema.safeParse(parsed);
      if (!validated.success) {
        setStatusMessage({ type: 'fail', text: t('importError') });
        return;
      }
      const count = await importBackupBundle(validated.data);
      setStatusMessage({
        type: 'pass',
        text: `${t('importSuccess')} (${count} resume${count === 1 ? '' : 's'})`,
      });
    } catch {
      setStatusMessage({ type: 'fail', text: t('importError') });
    }
  };

  const handleExportSingleJson = (docId: string) => {
    const doc = resumes?.find((r) => r.id === docId);
    if (!doc) return;
    const blob = new Blob([JSON.stringify(doc, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slugifyFilename(doc.title, 'resume')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleWipeAll = async () => {
    await wipeAllLocalData();
    setWipeOpen(false);
    setStatusMessage({
      type: 'pass',
      text: 'All local browser data has been permanently removed.',
    });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--rf-border)] pb-5">
        <div className="space-y-1">
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[var(--rf-ink)]">
            {t('title')}
          </h1>
          <p className="text-sm text-[var(--rf-ink-muted)]">{t('subtitle')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={handleCreateBlank}>
            <FilePlus2 className="h-4 w-4" strokeWidth={1.5} />
            <span>{t('createNew')}</span>
          </Button>
          <Button
            variant="outline"
            onClick={() => handleLoadSample('software')}
          >
            {t('loadSample')}
          </Button>
          <Button variant="outline" onClick={handleExportBackup}>
            <Download className="h-4 w-4" strokeWidth={1.5} />
            <span>{t('exportBackup')}</span>
          </Button>
          <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface)] px-4 py-2 text-sm font-medium text-[var(--rf-ink)] hover:bg-[var(--rf-surface-subtle)]">
            <Upload className="h-4 w-4" strokeWidth={1.5} />
            <span>{t('importBackup')}</span>
            <input
              type="file"
              accept="application/json,.json"
              className="sr-only"
              onChange={handleImportBackup}
            />
          </label>
        </div>
      </div>

      {statusMessage ? (
        <div
          role="status"
          className={`rounded-md border px-4 py-3 text-sm ${
            statusMessage.type === 'pass'
              ? 'border-[var(--rf-pass)]/30 bg-[var(--rf-pass-bg)] text-[var(--rf-pass)]'
              : 'border-[var(--rf-fail)]/30 bg-[var(--rf-fail-bg)] text-[var(--rf-fail)]'
          }`}
        >
          {statusMessage.text}
        </div>
      ) : null}

      {/* Search & Danger Wipe Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search
            className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--rf-ink-faint)]"
            strokeWidth={1.5}
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('searchPlaceholder')}
            className="ps-9"
          />
        </div>

        <Button
          variant="destructive"
          size="sm"
          onClick={() => setWipeOpen(true)}
        >
          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>{t('deleteAll')}</span>
        </Button>
      </div>

      {/* Resumes Grid */}
      {resumes === undefined ? (
        <div className="py-12 text-center text-sm text-[var(--rf-ink-muted)]">
          {tc('loading')}
        </div>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center space-y-4">
            <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface-subtle)] text-[var(--rf-ink-muted)]">
              <FolderOpen className="h-6 w-6" strokeWidth={1.5} />
            </div>
            <div className="space-y-1 max-w-md mx-auto">
              <h2 className="font-serif text-lg font-semibold text-[var(--rf-ink)]">
                {t('emptyTitle')}
              </h2>
              <p className="text-sm text-[var(--rf-ink-muted)]">
                {t('emptyBody')}
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2 pt-2">
              <Button onClick={handleCreateBlank}>{t('createNew')}</Button>
              <Button
                variant="outline"
                onClick={() => handleLoadSample('software')}
              >
                Sample: Software Engineer
              </Button>
              <Button
                variant="outline"
                onClick={() => handleLoadSample('fresher')}
              >
                Sample: Campus Fresher (India)
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((doc) => {
            const tpl = getTemplateById(doc.formatting.templateId);
            return (
              <Card key={doc.id} className="flex flex-col justify-between">
                <CardContent className="flex flex-1 flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/builder/${doc.id}`}
                        className="font-serif text-lg font-semibold text-[var(--rf-ink)] hover:text-[var(--rf-accent)] line-clamp-1"
                      >
                        {doc.title || 'Untitled Resume'}
                      </Link>
                      {doc.metadata.isMasterProfile ? (
                        <Badge variant="accent">{t('masterBadge')}</Badge>
                      ) : null}
                    </div>

                    <p className="text-xs text-[var(--rf-ink-muted)]">
                      {doc.content.contact.fullName || 'No name yet'}
                      {doc.content.contact.targetTitle
                        ? ` · ${doc.content.contact.targetTitle}`
                        : ''}
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <Badge variant="neutral">{tpl.name}</Badge>
                      <Badge variant="neutral">{doc.formatting.paperSize}</Badge>
                      <Badge variant="neutral">
                        {doc.sections.filter((s) => s.visible).length} sections
                      </Badge>
                    </div>

                    <p className="text-[11px] font-mono text-[var(--rf-ink-faint)] pt-1">
                      {t('updated')}: {new Date(doc.updatedAt).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 border-t border-[var(--rf-border)] pt-3">
                    <Link href={`/builder/${doc.id}`} className="flex-1">
                      <Button size="sm" className="w-full">
                        {t('openBuilder')}
                      </Button>
                    </Link>

                    <Button
                      variant="outline"
                      size="icon"
                      title={tc('duplicate')}
                      aria-label={`Duplicate ${doc.title}`}
                      onClick={() => duplicateResumeInDb(doc.id)}
                    >
                      <Copy className="h-4 w-4" strokeWidth={1.5} />
                    </Button>

                    <Button
                      variant="outline"
                      size="icon"
                      title={t('setAsMaster')}
                      aria-label={`Mark ${doc.title} as Master Profile`}
                      onClick={() => setMasterProfileInDb(doc.id)}
                    >
                      <Star
                        className={`h-4 w-4 ${
                          doc.metadata.isMasterProfile
                            ? 'fill-[var(--rf-accent)] text-[var(--rf-accent)]'
                            : ''
                        }`}
                        strokeWidth={1.5}
                      />
                    </Button>

                    <Button
                      variant="outline"
                      size="icon"
                      title="Export JSON"
                      aria-label={`Export ${doc.title} JSON`}
                      onClick={() => handleExportSingleJson(doc.id)}
                    >
                      <Download className="h-4 w-4" strokeWidth={1.5} />
                    </Button>

                    <Button
                      variant="ghost"
                      size="icon"
                      title={tc('delete')}
                      aria-label={`Delete ${doc.title}`}
                      onClick={() => deleteResumeFromDb(doc.id)}
                      className="hover:bg-[var(--rf-fail-bg)] hover:text-[var(--rf-fail)]"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog
        open={wipeOpen}
        onClose={() => setWipeOpen(false)}
        title={t('deleteAllConfirmTitle')}
        description={t('deleteAllConfirmBody')}
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-md border border-[var(--rf-fail)]/30 bg-[var(--rf-fail-bg)] p-3 text-xs text-[var(--rf-fail)]">
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" strokeWidth={1.5} />
            <span>
              IndexedDB and localStorage will be wiped immediately. This cannot be undone unless you exported a JSON backup.
            </span>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setWipeOpen(false)}>
              {tc('cancel')}
            </Button>
            <Button variant="destructive" onClick={handleWipeAll}>
              {t('deleteAll')}
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
