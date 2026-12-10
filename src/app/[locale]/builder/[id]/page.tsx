'use client';

import * as React from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useStore } from 'zustand';
import {
  Check,
  ClipboardCheck,
  Download,
  Eye,
  FileDown,
  FileJson,
  Globe,
  Layers,
  LayoutTemplate,
  Lightbulb,
  Palette,
  PenLine,
  Printer,
  Redo2,
  SlidersHorizontal,
  Undo2,
} from 'lucide-react';
import type { HealthCheckItem, ResumeSectionType } from '@/types/resume';
import { Link } from '@/i18n/navigation';
import { getResumeFromDb } from '@/lib/db/dexie';
import { useResumeStore } from '@/lib/store/useResumeStore';
import { TEMPLATE_REGISTRY } from '@/lib/templates/registry';
import { createSampleSoftwareResume } from '@/lib/presets/samples';
import { triggerResumePdfPrint } from '@/lib/export/print-pdf';
import { exportResumeToDocx } from '@/lib/export/docx-exporter';
import { evaluateAtsReadiness } from '@/lib/ats/score-engine';
import { createId, slugifyFilename } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { TabsBar } from '@/components/ui/tabs';
import { Dialog } from '@/components/ui/dialog';
import { SortableSectionList } from '@/components/builder/SortableSectionList';
import { SectionEditor } from '@/components/builder/SectionEditors';
import {
  DesignPanel,
  RegionSetupPanel,
} from '@/components/builder/DesignAndRegionPanel';
import { ResumePreviewPane } from '@/components/builder/ResumePreviewPane';
import { TemplatePreviewCard } from '@/components/templates/TemplatePreviewCard';
import { AtsScoreCard } from '@/components/diagnostics/AtsScoreCard';
import { HealthChecklist } from '@/components/diagnostics/HealthChecklist';
import { SectionSuggestionsPanel } from '@/components/suggestions/SectionSuggestionsPanel';
import { WritingModelSettingsDialog } from '@/components/suggestions/WritingModelSettingsDialog';

type EditorTab = 'content' | 'design' | 'region' | 'diagnostics';
type MobileView = 'edit' | 'preview';

export default function BuilderPage() {
  const params = useParams<{ id: string }>();
  const resumeId = params.id;
  const t = useTranslations('Builder');
  const tt = useTranslations('Templates');
  const tc = useTranslations('Common');

  const resume = useResumeStore((s) => s.resume);
  const activeSectionId = useResumeStore((s) => s.activeSectionId);
  const saveState = useResumeStore((s) => s.saveState);
  const loadResume = useResumeStore((s) => s.loadResume);
  const setActiveSectionId = useResumeStore((s) => s.setActiveSectionId);
  const setTitle = useResumeStore((s) => s.setTitle);
  const updateContact = useResumeStore((s) => s.updateContact);
  const updateSummary = useResumeStore((s) => s.updateSummary);
  const updateSectionItems = useResumeStore((s) => s.updateSectionItems);
  const updateCustomSection = useResumeStore((s) => s.updateCustomSection);
  const updateFormatting = useResumeStore((s) => s.updateFormatting);
  const updateMetadata = useResumeStore((s) => s.updateMetadata);
  const applyRegionPreset = useResumeStore((s) => s.applyRegionPreset);
  const applyDomainPreset = useResumeStore((s) => s.applyDomainPreset);
  const reorderSections = useResumeStore((s) => s.reorderSections);
  const toggleSectionVisibility = useResumeStore(
    (s) => s.toggleSectionVisibility
  );
  const renameSection = useResumeStore((s) => s.renameSection);
  const addSection = useResumeStore((s) => s.addSection);
  const removeSection = useResumeStore((s) => s.removeSection);

  const pastCount = useStore(
    useResumeStore.temporal,
    (s) => s.pastStates.length
  );
  const futureCount = useStore(
    useResumeStore.temporal,
    (s) => s.futureStates.length
  );

  const [loading, setLoading] = React.useState(true);
  const [notFound, setNotFound] = React.useState(false);
  const [editorTab, setEditorTab] = React.useState<EditorTab>('content');
  const [mobileView, setMobileView] = React.useState<MobileView>('edit');
  const [templateModalOpen, setTemplateModalOpen] = React.useState(false);
  const [modelSettingsOpen, setModelSettingsOpen] = React.useState(false);
  const [showSuggestions, setShowSuggestions] = React.useState(false);
  const [exportingDocx, setExportingDocx] = React.useState(false);

  const sampleDocForThumbs = React.useMemo(
    () => createSampleSoftwareResume('classic-ats'),
    []
  );

  const atsReport = React.useMemo(
    () => (resume ? evaluateAtsReadiness(resume) : null),
    [resume]
  );

  const handleFixIssue = React.useCallback(
    (item: HealthCheckItem) => {
      setMobileView('edit');
      if (item.focusSectionId === 'region-setup') {
        setEditorTab('region');
        return;
      }
      setEditorTab('content');
      if (item.focusSectionId) {
        setActiveSectionId(item.focusSectionId);
      }
      if (item.focusFieldId) {
        window.setTimeout(() => {
          const el = document.getElementById(item.focusFieldId!);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            el.focus();
          }
        }, 80);
      }
    },
    [setActiveSectionId]
  );

  React.useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setNotFound(false);

    getResumeFromDb(resumeId)
      .then((doc) => {
        if (cancelled) return;
        if (!doc) {
          setNotFound(true);
        } else {
          loadResume(doc);
          useResumeStore.temporal.getState().clear();
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [resumeId, loadResume]);

  // Keyboard Undo / Redo (Ctrl+Z / Ctrl+Y / Cmd+Shift+Z)
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing) return;
      const isMod = e.ctrlKey || e.metaKey;
      if (!isMod) return;

      const key = e.key.toLowerCase();
      if (key === 'z' && !e.shiftKey) {
        e.preventDefault();
        useResumeStore.temporal.getState().undo();
      } else if (key === 'y' || (key === 'z' && e.shiftKey)) {
        e.preventDefault();
        useResumeStore.temporal.getState().redo();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleAddSkillChip = React.useCallback(
    (skill: string) => {
      if (!resume) return;
      const existing = resume.content.skills;
      const alreadyExists = existing.some((g) =>
        g.items.some((i) => i.toLowerCase() === skill.toLowerCase())
      );
      if (alreadyExists) return;

      if (existing.length > 0) {
        const first = existing[0]!;
        updateSectionItems('skills', [
          { ...first, items: [...first.items, skill] },
          ...existing.slice(1),
        ]);
      } else {
        updateSectionItems('skills', [
          { id: createId('sk'), category: 'Core Skills', items: [skill] },
        ]);
      }
    },
    [resume, updateSectionItems]
  );

  const handleAddCertSuggestion = React.useCallback(
    (cert: { name: string; issuer: string }) => {
      if (!resume) return;
      updateSectionItems('certifications', [
        ...resume.content.certifications,
        {
          id: createId('cert'),
          name: cert.name,
          issuer: cert.issuer,
          issueDate: '',
        },
      ]);
      addSection('certifications');
    },
    [resume, updateSectionItems, addSection]
  );

  const handleInsertBulletTemplate = React.useCallback(
    (target: 'experience' | 'projects' | 'internships', text: string) => {
      if (!resume) return;
      const newBullet = { id: createId('bul'), text };
      if (target === 'projects' && resume.content.projects.length > 0) {
        const [first, ...rest] = resume.content.projects;
        updateSectionItems('projects', [
          { ...first!, bullets: [...first!.bullets, newBullet] },
          ...rest,
        ]);
        return;
      }
      if (target === 'internships' && resume.content.internships.length > 0) {
        const [first, ...rest] = resume.content.internships;
        updateSectionItems('internships', [
          { ...first!, bullets: [...first!.bullets, newBullet] },
          ...rest,
        ]);
        return;
      }
      if (resume.content.experience.length > 0) {
        const [first, ...rest] = resume.content.experience;
        updateSectionItems('experience', [
          { ...first!, bullets: [...first!.bullets, newBullet] },
          ...rest,
        ]);
      } else {
        updateSectionItems('experience', [
          {
            id: createId('exp'),
            role: 'Role Title',
            company: 'Organization',
            location: '',
            startDate: '',
            endDate: '',
            isCurrent: false,
            bullets: [newBullet],
          },
        ]);
      }
    },
    [resume, updateSectionItems]
  );

  const handleAddMissingSection = React.useCallback(
    (type: ResumeSectionType) => {
      const id = addSection(type);
      setActiveSectionId(id);
    },
    [addSection, setActiveSectionId]
  );

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-[var(--rf-ink-muted)]">
        {tc('loading')}
      </div>
    );
  }

  if (notFound || !resume) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center space-y-4">
        <h1 className="font-serif text-2xl font-semibold text-[var(--rf-ink)]">
          {t('missingResumeTitle')}
        </h1>
        <p className="text-sm text-[var(--rf-ink-muted)]">
          {t('missingResumeBody')}
        </p>
        <Link href="/resumes">
          <Button>{t('returnToResumes')}</Button>
        </Link>
      </div>
    );
  }

  const activeSection =
    resume.sections.find((s) => s.id === activeSectionId) ?? resume.sections[0];

  const handleExportPdf = () => {
    triggerResumePdfPrint({
      paperSize: resume.formatting.paperSize,
      marginPreset: resume.formatting.marginPreset,
      suggestedTitle:
        resume.content.contact.fullName || resume.title || 'Resume',
    });
  };

  const handleExportDocx = async () => {
    setExportingDocx(true);
    try {
      await exportResumeToDocx(resume);
    } finally {
      setExportingDocx(false);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(resume, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slugifyFilename(resume.title, 'resume')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="flex flex-col lg:h-[calc(100dvh-3.5rem)]">
      {/* Top Builder Toolbar */}
      <div className="no-print border-b border-[var(--rf-border)] bg-[var(--rf-surface)] px-3 sm:px-5 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <Input
              value={resume.title}
              onChange={(e) => setTitle(e.target.value)}
              aria-label="Resume title"
              className="max-w-xs font-serif font-medium bg-[var(--rf-surface)]"
            />
            <span className="hidden sm:inline-flex items-center gap-1 text-xs text-[var(--rf-ink-muted)] shrink-0">
              {saveState === 'saving' ? (
                <span>{tc('saving')}</span>
              ) : (
                <>
                  <Check className="h-3.5 w-3.5 text-[var(--rf-pass)]" strokeWidth={1.5} />
                  <span>{tc('savedLocally')}</span>
                </>
              )}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              variant="outline"
              size="icon"
              disabled={pastCount === 0}
              onClick={() => useResumeStore.temporal.getState().undo()}
              title={t('undoHint')}
              aria-label={tc('undo')}
            >
              <Undo2 className="h-4 w-4" strokeWidth={1.5} />
            </Button>
            <Button
              variant="outline"
              size="icon"
              disabled={futureCount === 0}
              onClick={() => useResumeStore.temporal.getState().redo()}
              title={t('redoHint')}
              aria-label={tc('redo')}
            >
              <Redo2 className="h-4 w-4" strokeWidth={1.5} />
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setModelSettingsOpen(true)}
              className="hidden xl:inline-flex"
              title="Optional local Ollama or BYOK model connection"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Model</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setTemplateModalOpen(true)}
            >
              <LayoutTemplate className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span className="hidden sm:inline">{t('changeTemplate')}</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleExportJson}
              className="hidden md:inline-flex"
            >
              <FileJson className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>{t('exportJson')}</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleExportDocx}
              disabled={exportingDocx}
              className="hidden sm:inline-flex"
            >
              <FileDown className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>{t('exportDocx')}</span>
            </Button>

            <Button size="sm" onClick={handleExportPdf} className="hidden sm:inline-flex">
              <Printer className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>{t('exportPdf')}</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[minmax(460px,1.05fr)_minmax(420px,0.95fr)] lg:overflow-hidden">
        {/* Left Editor Pane */}
        <div
          className={`no-print flex flex-col border-e border-[var(--rf-border)] bg-[var(--rf-canvas)] lg:overflow-hidden ${
            mobileView === 'edit' ? 'block' : 'hidden lg:flex'
          }`}
        >
          <div className="border-b border-[var(--rf-border)] bg-[var(--rf-surface)] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <TabsBar<EditorTab>
              value={editorTab}
              onChange={setEditorTab}
              options={[
                {
                  value: 'content',
                  label: t('sectionsTab'),
                  icon: <Layers className="h-3.5 w-3.5" strokeWidth={1.5} />,
                },
                {
                  value: 'design',
                  label: t('designTab'),
                  icon: <Palette className="h-3.5 w-3.5" strokeWidth={1.5} />,
                },
                {
                  value: 'region',
                  label: t('regionTab'),
                  icon: <Globe className="h-3.5 w-3.5" strokeWidth={1.5} />,
                },
                {
                  value: 'diagnostics',
                  label: atsReport
                    ? `${t('diagnosticsTab')} (${atsReport.overallScore})`
                    : t('diagnosticsTab'),
                  icon: <ClipboardCheck className="h-3.5 w-3.5" strokeWidth={1.5} />,
                },
              ]}
            />
            {editorTab === 'content' ? (
              <Button
                type="button"
                variant={showSuggestions ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setShowSuggestions((v) => !v)}
              >
                <Lightbulb className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Suggestions</span>
              </Button>
            ) : null}
          </div>

          <div className="flex-1 overflow-y-auto pb-24 lg:pb-8">
            {editorTab === 'content' ? (
              <div className="grid grid-cols-1 md:grid-cols-[230px_1fr] min-h-full">
                {/* Section Reorder & Visibility Rail */}
                <aside className="border-b md:border-b-0 md:border-e border-[var(--rf-border)] bg-[var(--rf-surface-subtle)]/50 p-3">
                  <SortableSectionList
                    sections={resume.sections}
                    activeSectionId={activeSection?.id ?? 'contact'}
                    onSelectSection={setActiveSectionId}
                    onReorder={reorderSections}
                    onToggleVisibility={toggleSectionVisibility}
                    onRename={renameSection}
                    onRemove={removeSection}
                    onAddSection={(type, customTitle) => {
                      const createdId = addSection(type, customTitle);
                      setActiveSectionId(createdId);
                    }}
                  />
                </aside>

                {/* Active Section Form + Optional Suggestions */}
                <div className="p-4 sm:p-6 space-y-6">
                  {showSuggestions && activeSection ? (
                    <SectionSuggestionsPanel
                      resume={resume}
                      activeSection={activeSection}
                      onAddSkillChip={handleAddSkillChip}
                      onApplySummaryStarter={updateSummary}
                      onAddCertification={handleAddCertSuggestion}
                      onInsertBulletTemplate={handleInsertBulletTemplate}
                      onAddMissingSection={handleAddMissingSection}
                    />
                  ) : null}

                  {activeSection ? (
                    <SectionEditor
                      resume={resume}
                      section={activeSection}
                      onUpdateContact={updateContact}
                      onUpdateSummary={updateSummary}
                      onUpdateSectionItems={updateSectionItems}
                      onUpdateCustomSection={updateCustomSection}
                    />
                  ) : null}
                </div>
              </div>
            ) : editorTab === 'design' ? (
              <div className="p-4 sm:p-6 max-w-xl">
                <DesignPanel
                  resume={resume}
                  onUpdateFormatting={updateFormatting}
                  onOpenTemplateModal={() => setTemplateModalOpen(true)}
                />
              </div>
            ) : editorTab === 'region' ? (
              <div className="p-4 sm:p-6 max-w-xl">
                <RegionSetupPanel
                  resume={resume}
                  onApplyRegion={applyRegionPreset}
                  onApplyDomain={applyDomainPreset}
                  onUpdateMetadata={updateMetadata}
                />
              </div>
            ) : (
              <div className="p-4 sm:p-6 space-y-5 max-w-2xl">
                {atsReport ? (
                  <>
                    <AtsScoreCard report={atsReport} />
                    <HealthChecklist
                      health={atsReport.health}
                      onFixIssue={handleFixIssue}
                    />
                  </>
                ) : null}
              </div>
            )}
          </div>
        </div>

        {/* Right Preview Pane (always present during print via print:block!) */}
        <div
          className={`lg:overflow-hidden print:block ${
            mobileView === 'preview' ? 'block min-h-[75dvh] pb-20 lg:pb-0' : 'hidden lg:block'
          }`}
        >
          <ResumePreviewPane resume={resume} robotReport={atsReport?.robot} />
        </div>
      </div>

      {/* Mobile Sticky Action Bar (>= 44px touch targets) */}
      <div className="no-print lg:hidden fixed inset-x-0 bottom-0 z-30 border-t border-[var(--rf-border)] bg-[var(--rf-surface)] px-2 py-1.5">
        <div className="grid grid-cols-4 gap-1.5">
          <button
            type="button"
            onClick={() => setMobileView('edit')}
            className={`min-h-11 inline-flex items-center justify-center gap-1.5 rounded-md text-xs font-medium cursor-pointer ${
              mobileView === 'edit'
                ? 'bg-[var(--rf-accent)] text-[var(--rf-accent-ink)]'
                : 'border border-[var(--rf-border)] text-[var(--rf-ink)]'
            }`}
          >
            <PenLine className="h-4 w-4" strokeWidth={1.5} />
            <span>{t('editMode')}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileView('preview')}
            className={`min-h-11 inline-flex items-center justify-center gap-1.5 rounded-md text-xs font-medium cursor-pointer ${
              mobileView === 'preview'
                ? 'bg-[var(--rf-accent)] text-[var(--rf-accent-ink)]'
                : 'border border-[var(--rf-border)] text-[var(--rf-ink)]'
            }`}
          >
            <Eye className="h-4 w-4" strokeWidth={1.5} />
            <span>{t('previewMode')}</span>
          </button>

          <button
            type="button"
            onClick={handleExportDocx}
            disabled={exportingDocx}
            className="min-h-11 inline-flex items-center justify-center gap-1.5 rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface-subtle)] text-xs font-medium text-[var(--rf-ink)] cursor-pointer"
          >
            <Download className="h-4 w-4" strokeWidth={1.5} />
            <span>DOCX</span>
          </button>

          <button
            type="button"
            onClick={handleExportPdf}
            className="min-h-11 inline-flex items-center justify-center gap-1.5 rounded-md border border-[var(--rf-accent)] bg-[var(--rf-accent-tint)] text-xs font-medium text-[var(--rf-accent)] cursor-pointer"
          >
            <Printer className="h-4 w-4" strokeWidth={1.5} />
            <span>PDF</span>
          </button>
        </div>
      </div>

      {/* Template Switcher Modal */}
      <Dialog
        open={templateModalOpen}
        onClose={() => setTemplateModalOpen(false)}
        title={tt('title')}
        description="Switching templates preserves 100% of your resume data."
        maxWidthClass="max-w-4xl"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {TEMPLATE_REGISTRY.map((tpl) => (
            <TemplatePreviewCard
              key={tpl.id}
              template={tpl}
              sampleResume={sampleDocForThumbs}
              isSelected={resume.formatting.templateId === tpl.id}
              onSelect={(selected) => {
                updateFormatting({
                  templateId: selected.id,
                  accentColor: selected.defaultAccent,
                  fontFamily: selected.defaultFont,
                });
                setTemplateModalOpen(false);
              }}
              selectLabel={tt('useTemplate')}
              selectedLabel={tt('currentTemplate')}
              atsSafeLabel={tt('atsSafe')}
              categoryLabel={tt(`categories.${tpl.category}`)}
            />
          ))}
        </div>
      </Dialog>

      <WritingModelSettingsDialog
        open={modelSettingsOpen}
        onClose={() => setModelSettingsOpen(false)}
      />
    </div>
  );
}
