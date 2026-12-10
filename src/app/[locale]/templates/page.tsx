'use client';

import * as React from 'react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import type { TemplateCategory, TemplateConfig } from '@/types/resume';
import { TEMPLATE_REGISTRY } from '@/lib/templates/registry';
import {
  createBlankResume,
  createSampleSoftwareResume,
} from '@/lib/presets/samples';
import { getResumeFromDb, saveResumeToDb } from '@/lib/db/dexie';
import { TemplatePreviewCard } from '@/components/templates/TemplatePreviewCard';

function TemplatesGalleryInner() {
  const t = useTranslations('Templates');
  const router = useRouter();
  const searchParams = useSearchParams();
  const resumeIdToUpdate = searchParams.get('resumeId');

  const [categoryFilter, setCategoryFilter] = React.useState<
    'all' | TemplateCategory
  >('all');
  const [activeResumeTemplateId, setActiveResumeTemplateId] = React.useState<
    string | null
  >(null);

  const samplePreviewDoc = React.useMemo(
    () => createSampleSoftwareResume('classic-ats'),
    []
  );

  React.useEffect(() => {
    if (!resumeIdToUpdate) return;
    getResumeFromDb(resumeIdToUpdate).then((doc) => {
      if (doc) setActiveResumeTemplateId(doc.formatting.templateId);
    });
  }, [resumeIdToUpdate]);

  const availableCategories = React.useMemo(
    () => Array.from(new Set(TEMPLATE_REGISTRY.map((tpl) => tpl.category))),
    []
  );

  const filteredTemplates = React.useMemo(() => {
    if (categoryFilter === 'all') return TEMPLATE_REGISTRY;
    return TEMPLATE_REGISTRY.filter((tpl) => tpl.category === categoryFilter);
  }, [categoryFilter]);

  const handleSelectTemplate = async (template: TemplateConfig) => {
    if (resumeIdToUpdate) {
      const existing = await getResumeFromDb(resumeIdToUpdate);
      if (existing) {
        await saveResumeToDb({
          ...existing,
          formatting: {
            ...existing.formatting,
            templateId: template.id,
            accentColor: template.defaultAccent,
            fontFamily: template.defaultFont,
          },
        });
        router.push(`/builder/${existing.id}`);
        return;
      }
    }

    const doc = createBlankResume({
      title: `${template.name} Resume`,
      templateId: template.id,
    });
    doc.formatting.accentColor = template.defaultAccent;
    doc.formatting.fontFamily = template.defaultFont;
    await saveResumeToDb(doc);
    router.push(`/builder/${doc.id}`);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <div className="space-y-2 border-b border-[var(--rf-border)] pb-5">
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[var(--rf-ink)]">
          {t('title')}
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-[var(--rf-ink-muted)]">
          {t('subtitle')}
        </p>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCategoryFilter('all')}
          className={`min-h-10 rounded-md border px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
            categoryFilter === 'all'
              ? 'border-[var(--rf-accent)] bg-[var(--rf-accent)] text-[var(--rf-accent-ink)]'
              : 'border-[var(--rf-border)] bg-[var(--rf-surface)] text-[var(--rf-ink-muted)] hover:text-[var(--rf-ink)]'
          }`}
        >
          {t('allCategories')} ({TEMPLATE_REGISTRY.length})
        </button>
        {availableCategories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`min-h-10 rounded-md border px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
              categoryFilter === cat
                ? 'border-[var(--rf-accent)] bg-[var(--rf-accent)] text-[var(--rf-accent-ink)]'
                : 'border-[var(--rf-border)] bg-[var(--rf-surface)] text-[var(--rf-ink-muted)] hover:text-[var(--rf-ink)]'
            }`}
          >
            {t(`categories.${cat}`)}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredTemplates.map((template) => (
          <TemplatePreviewCard
            key={template.id}
            template={template}
            sampleResume={samplePreviewDoc}
            isSelected={activeResumeTemplateId === template.id}
            onSelect={handleSelectTemplate}
            selectLabel={t('useTemplate')}
            selectedLabel={t('currentTemplate')}
            atsSafeLabel={t('atsSafe')}
            categoryLabel={t(`categories.${template.category}`)}
          />
        ))}
      </div>
    </div>
  );
}

export default function TemplatesPage() {
  return (
    <React.Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 text-sm text-[var(--rf-ink-muted)]">
          Loading templates...
        </div>
      }
    >
      <TemplatesGalleryInner />
    </React.Suspense>
  );
}
