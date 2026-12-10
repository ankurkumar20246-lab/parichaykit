'use client';

import * as React from 'react';
import { Check, Lightbulb, Plus, ShieldCheck } from 'lucide-react';
import type { ResumeDocument, ResumeSectionMeta, ResumeSectionType } from '@/types/resume';
import { getDomainPreset } from '@/lib/presets/domains';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface SectionSuggestionsPanelProps {
  resume: ResumeDocument;
  activeSection: ResumeSectionMeta;
  onAddSkillChip: (skill: string) => void;
  onApplySummaryStarter: (text: string) => void;
  onAddCertification: (cert: { name: string; issuer: string }) => void;
  onInsertBulletTemplate: (target: 'experience' | 'projects' | 'internships', text: string) => void;
  onAddMissingSection: (type: ResumeSectionType) => void;
}

export function SectionSuggestionsPanel({
  resume,
  activeSection,
  onAddSkillChip,
  onApplySummaryStarter,
  onAddCertification,
  onInsertBulletTemplate,
  onAddMissingSection,
}: SectionSuggestionsPanelProps) {
  const preset = React.useMemo(
    () => getDomainPreset(resume.metadata.domain),
    [resume.metadata.domain]
  );

  const existingSkillsLower = React.useMemo(
    () =>
      new Set(
        resume.content.skills.flatMap((g) => g.items.map((i) => i.toLowerCase()))
      ),
    [resume.content.skills]
  );

  const existingCertsLower = React.useMemo(
    () =>
      new Set(resume.content.certifications.map((c) => c.name.toLowerCase())),
    [resume.content.certifications]
  );

  const visibleOrPopulatedMissing = React.useMemo(() => {
    return preset.missingSectionPrompts.filter((prompt) => {
      if (
        prompt.levels &&
        !prompt.levels.includes(resume.metadata.experienceLevel)
      ) {
        return false;
      }
      const sec = resume.sections.find((s) => s.type === prompt.section);
      if (!sec || !sec.visible) return true;

      if (prompt.section === 'projects') return resume.content.projects.length === 0;
      if (prompt.section === 'internships') return resume.content.internships.length === 0;
      if (prompt.section === 'certifications') return resume.content.certifications.length === 0;
      if (prompt.section === 'publications') return resume.content.publications.length === 0;
      if (prompt.section === 'achievements') return resume.content.achievements.length === 0;
      if (prompt.section === 'languages') return resume.content.languages.length === 0;
      return false;
    });
  }, [preset, resume]);

  const filteredSummaryStarters = React.useMemo(() => {
    const levelMatches = preset.summaryStarters.filter((s) =>
      s.levels.includes(resume.metadata.experienceLevel)
    );
    return levelMatches.length > 0 ? levelMatches : preset.summaryStarters;
  }, [preset.summaryStarters, resume.metadata.experienceLevel]);

  const bulletTarget: 'experience' | 'projects' | 'internships' =
    activeSection.type === 'projects'
      ? 'projects'
      : activeSection.type === 'internships'
        ? 'internships'
        : 'experience';

  return (
    <div className="rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface)] p-4 space-y-5">
      <div className="flex items-start justify-between gap-2 border-b border-[var(--rf-border)] pb-3">
        <div>
          <div className="flex items-center gap-1.5">
            <Lightbulb className="h-4 w-4 text-[var(--rf-accent)]" strokeWidth={1.5} />
            <h3 className="font-serif text-base font-semibold text-[var(--rf-ink)]">
              Role Suggestions
            </h3>
          </div>
          <p className="text-[11px] text-[var(--rf-ink-muted)] mt-0.5">
            {preset.label} · Add only skills and metrics true for you.
          </p>
        </div>
        <Badge variant="neutral">{activeSection.title}</Badge>
      </div>

      {/* Missing Section Prompts */}
      {visibleOrPopulatedMissing.length > 0 ? (
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--rf-ink-faint)]">
            Recommended Sections
          </p>
          {visibleOrPopulatedMissing.map((prompt) => (
            <div
              key={prompt.section}
              className="rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface-subtle)] p-2.5 space-y-2"
            >
              <div>
                <p className="text-xs font-semibold text-[var(--rf-ink)]">
                  {prompt.title}
                </p>
                <p className="text-[11px] text-[var(--rf-ink-muted)] mt-0.5">
                  {prompt.reason}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onAddMissingSection(prompt.section)}
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Open {prompt.section}</span>
              </Button>
            </div>
          ))}
        </div>
      ) : null}

      {/* Summary Starters */}
      {activeSection.type === 'summary' ? (
        <div className="space-y-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--rf-ink-faint)]">
            Summary Starter Templates
          </p>
          {filteredSummaryStarters.map((starter) => (
            <div
              key={starter.id}
              className="rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface-subtle)] p-3 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--rf-ink)]">
                  {starter.label}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => onApplySummaryStarter(starter.text)}
                >
                  Use starter
                </Button>
              </div>
              <p className="text-xs leading-relaxed text-[var(--rf-ink-muted)]">
                {starter.text}
              </p>
            </div>
          ))}
        </div>
      ) : null}

      {/* Skills Chips */}
      {(activeSection.type === 'skills' || activeSection.type === 'contact') ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--rf-ink-faint)]">
              Role Skills (Add Only If True)
            </p>
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--rf-accent)]" strokeWidth={1.5} />
          </div>

          {(
            [
              { label: 'Hard Skills', items: preset.hardSkills },
              { label: 'Tools & Platforms', items: preset.tools },
              { label: 'Soft Skills', items: preset.softSkills },
            ] as const
          ).map((group) => (
            <div key={group.label} className="space-y-1.5">
              <span className="text-[11px] font-medium text-[var(--rf-ink-muted)]">
                {group.label}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {group.items.map((skill) => {
                  const alreadyAdded = existingSkillsLower.has(skill.toLowerCase());
                  return (
                    <button
                      key={skill}
                      type="button"
                      disabled={alreadyAdded}
                      onClick={() => onAddSkillChip(skill)}
                      className={`inline-flex items-center gap-1 rounded-sm border px-2 py-1 text-[11px] transition-colors ${
                        alreadyAdded
                          ? 'border-[var(--rf-pass)]/30 bg-[var(--rf-pass-bg)] text-[var(--rf-pass)] cursor-default'
                          : 'border-[var(--rf-border)] bg-[var(--rf-surface-subtle)] text-[var(--rf-ink)] hover:border-[var(--rf-accent)] cursor-pointer'
                      }`}
                    >
                      {alreadyAdded ? (
                        <Check className="h-3 w-3" strokeWidth={1.75} />
                      ) : (
                        <Plus className="h-3 w-3" strokeWidth={1.5} />
                      )}
                      <span>{skill}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {/* Certifications Suggestions */}
      {(activeSection.type === 'certifications' || activeSection.type === 'education') ? (
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--rf-ink-faint)]">
            Typical Field Certifications
          </p>
          {preset.typicalCertifications.map((cert) => {
            const added = existingCertsLower.has(cert.name.toLowerCase());
            return (
              <div
                key={cert.name}
                className="flex items-center justify-between gap-2 rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface-subtle)] p-2.5"
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[var(--rf-ink)] truncate">
                    {cert.name}
                  </p>
                  <p className="text-[11px] text-[var(--rf-ink-faint)] truncate">
                    {cert.issuer}
                  </p>
                </div>
                <Button
                  type="button"
                  variant={added ? 'ghost' : 'outline'}
                  size="sm"
                  disabled={added}
                  onClick={() => onAddCertification(cert)}
                >
                  {added ? 'Added' : 'Add'}
                </Button>
              </div>
            );
          })}
        </div>
      ) : null}

      {/* Bullet Starters */}
      <div className="space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--rf-ink-faint)]">
          Action-Oriented Bullet Templates
        </p>
        {preset.bulletTemplates.map((tpl, idx) => (
          <div
            key={idx}
            className="rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface-subtle)] p-2.5 space-y-2"
          >
            <p className="text-[11px] leading-relaxed text-[var(--rf-ink)]">
              {tpl}
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onInsertBulletTemplate(bulletTarget, tpl)}
            >
              <Plus className="h-3 w-3" strokeWidth={1.5} />
              <span>
                Insert into{' '}
                {bulletTarget === 'projects'
                  ? 'latest project'
                  : bulletTarget === 'internships'
                    ? 'latest internship'
                    : 'latest role'}
              </span>
            </Button>
          </div>
        ))}
      </div>

    </div>
  );
}
