'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import {
  ArrowRight,
  ClipboardList,
  FilePlus2,
  FileUp,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { Link, useRouter } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { LinkedInImportDialog } from '@/components/resumes/LinkedInImportDialog';
import {
  createBlankResume,
  createSampleSoftwareResume,
} from '@/lib/presets/samples';
import { saveResumeToDb } from '@/lib/db/dexie';

export default function LandingPage() {
  const t = useTranslations('Landing');
  const tc = useTranslations('Common');
  const router = useRouter();

  const [linkedinOpen, setLinkedinOpen] = React.useState(false);
  const [creating, setCreating] = React.useState(false);

  const handleStartScratch = async () => {
    setCreating(true);
    try {
      const doc = createBlankResume({ title: 'Untitled Resume' });
      await saveResumeToDb(doc);
      router.push(`/builder/${doc.id}`);
    } finally {
      setCreating(false);
    }
  };

  const handleLoadSample = async () => {
    setCreating(true);
    try {
      const sample = createSampleSoftwareResume('classic-ats');
      await saveResumeToDb(sample);
      router.push(`/builder/${sample.id}`);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 sm:py-16 space-y-14">
      {/* Editorial Hero */}
      <section className="max-w-3xl space-y-5">
        <div className="inline-flex items-center gap-2 rounded-sm border border-[var(--rf-border)] bg-[var(--rf-surface)] px-3 py-1 text-xs font-medium text-[var(--rf-ink-muted)]">
          <ShieldCheck className="h-3.5 w-3.5 text-[var(--rf-pass)]" strokeWidth={1.5} />
          <span>{t('eyebrow')}</span>
        </div>

        <h1 className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.12] text-[var(--rf-ink)]">
          {t('headline')}
        </h1>

        <p className="text-base sm:text-lg leading-relaxed text-[var(--rf-ink-muted)]">
          {t('subheadline')}
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Button size="lg" onClick={handleLoadSample} disabled={creating}>
            <span>{t('quickSampleBtn')}</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
          </Button>
          <Link href="/resumes">
            <Button variant="outline" size="lg">
              {t('openResumesBtn')}
            </Button>
          </Link>
          <span className="inline-flex items-center gap-1.5 text-xs text-[var(--rf-ink-muted)] ps-1">
            <ShieldCheck className="h-4 w-4 text-[var(--rf-pass)]" strokeWidth={1.5} />
            {tc('privacyNotice')}
          </span>
        </div>
      </section>

      {/* 4 Entry Paths */}
      <section className="space-y-4">
        <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[var(--rf-ink)]">
          {t('pathsTitle')}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="flex flex-col justify-between">
            <CardContent className="flex flex-1 flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface-subtle)] text-[var(--rf-accent)]">
                  <FilePlus2 className="h-5 w-5" strokeWidth={1.5} />
                </div>
                <h3 className="font-serif text-lg font-semibold text-[var(--rf-ink)]">
                  {t('pathScratchTitle')}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--rf-ink-muted)]">
                  {t('pathScratchDesc')}
                </p>
              </div>
              <Button
                variant="primary"
                className="w-full justify-between"
                onClick={handleStartScratch}
                disabled={creating}
              >
                <span>{t('pathScratchAction')}</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </Button>
            </CardContent>
          </Card>

          <Card className="flex flex-col justify-between">
            <CardContent className="flex flex-1 flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface-subtle)] text-[var(--rf-accent)]">
                  <FileUp className="h-5 w-5" strokeWidth={1.5} />
                </div>
                <h3 className="font-serif text-lg font-semibold text-[var(--rf-ink)]">
                  {t('pathUploadTitle')}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--rf-ink-muted)]">
                  {t('pathUploadDesc')}
                </p>
              </div>
              <Link href="/upload" className="w-full">
                <Button variant="outline" className="w-full justify-between">
                  <span>{t('pathUploadAction')}</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="flex flex-col justify-between">
            <CardContent className="flex flex-1 flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface-subtle)] text-[var(--rf-accent)]">
                  <Target className="h-5 w-5" strokeWidth={1.5} />
                </div>
                <h3 className="font-serif text-lg font-semibold text-[var(--rf-ink)]">
                  {t('pathTailorTitle')}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--rf-ink-muted)]">
                  {t('pathTailorDesc')}
                </p>
              </div>
              <Link href="/job-match" className="w-full">
                <Button variant="outline" className="w-full justify-between">
                  <span>{t('pathTailorAction')}</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="flex flex-col justify-between">
            <CardContent className="flex flex-1 flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface-subtle)] text-[var(--rf-accent)]">
                  <ClipboardList className="h-5 w-5" strokeWidth={1.5} />
                </div>
                <h3 className="font-serif text-lg font-semibold text-[var(--rf-ink)]">
                  {t('pathLinkedinTitle')}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--rf-ink-muted)]">
                  {t('pathLinkedinDesc')}
                </p>
              </div>
              <Button
                variant="outline"
                className="w-full justify-between"
                onClick={() => setLinkedinOpen(true)}
              >
                <span>{t('pathLinkedinAction')}</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* 4-Step Workflow */}
      <section className="rounded-lg border border-[var(--rf-border)] bg-[var(--rf-surface)] p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--rf-border)] pb-4">
          <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[var(--rf-ink)]">
            {t('workflowTitle')}
          </h2>
          <Link
            href="/templates"
            className="text-sm font-medium text-[var(--rf-accent)] hover:underline"
          >
            Browse ATS templates →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              num: t('step1Num'),
              title: t('step1Title'),
              desc: t('step1Desc'),
            },
            {
              num: t('step2Num'),
              title: t('step2Title'),
              desc: t('step2Desc'),
            },
            {
              num: t('step3Num'),
              title: t('step3Title'),
              desc: t('step3Desc'),
            },
            {
              num: t('step4Num'),
              title: t('step4Title'),
              desc: t('step4Desc'),
            },
          ].map((step) => (
            <div key={step.num} className="space-y-2">
              <div className="font-mono text-xs font-semibold text-[var(--rf-accent)]">
                {step.num}
              </div>
              <h3 className="font-serif text-base font-semibold text-[var(--rf-ink)]">
                {step.title}
              </h3>
              <p className="text-sm leading-relaxed text-[var(--rf-ink-muted)]">
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      <LinkedInImportDialog
        open={linkedinOpen}
        onClose={() => setLinkedinOpen(false)}
      />
    </div>
  );
}
