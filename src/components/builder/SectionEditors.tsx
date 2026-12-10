'use client';

import * as React from 'react';
import { Plus, Trash2, Upload, X } from 'lucide-react';
import type {
  AchievementItem,
  CertificationItem,
  CustomSectionItem,
  EducationItem,
  ExperienceItem,
  ExtracurricularItem,
  InternshipItem,
  LanguageItem,
  LanguageProficiency,
  ProjectItem,
  PublicationItem,
  ResumeContent,
  ResumeDocument,
  ResumeSectionMeta,
  SkillGroup,
  VolunteeringItem,
} from '@/types/resume';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { BulletsEditor } from '@/components/builder/BulletsEditor';
import { RichInlineInput } from '@/components/builder/RichInlineInput';
import { SortableEntryList } from '@/components/builder/SortableEntryList';
import { InlineLintStrip } from '@/components/diagnostics/InlineLintStrip';
import { lintSummaryText } from '@/lib/ats/weak-phrase-linter';
import { createId } from '@/lib/utils';

interface SectionEditorProps {
  resume: ResumeDocument;
  section: ResumeSectionMeta;
  onUpdateContact: (patch: Partial<ResumeDocument['content']['contact']>) => void;
  onUpdateSummary: (text: string) => void;
  onUpdateSectionItems: <K extends keyof ResumeContent>(
    key: K,
    value: ResumeContent[K]
  ) => void;
  onUpdateCustomSection: (
    sectionId: string,
    data: ResumeDocument['content']['customSections'][string]
  ) => void;
}

function SectionHeaderBar({
  title,
  subtitle,
  onAdd,
  addLabel,
}: {
  title: string;
  subtitle?: string;
  onAdd?: () => void;
  addLabel?: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--rf-border)] pb-3">
      <div>
        <h2 className="font-serif text-xl font-semibold text-[var(--rf-ink)]">
          {title}
        </h2>
        {subtitle ? (
          <p className="text-xs text-[var(--rf-ink-muted)] mt-0.5">{subtitle}</p>
        ) : null}
      </div>
      {onAdd && addLabel ? (
        <Button type="button" size="sm" onClick={onAdd}>
          <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>{addLabel}</span>
        </Button>
      ) : null}
    </div>
  );
}

function SkillGroupItemsInput({
  items,
  onChange,
}: {
  items: string[];
  onChange: (next: string[]) => void;
}) {
  const [draft, setDraft] = React.useState('');

  const addTokens = (raw: string) => {
    const nextTokens = raw
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && !items.includes(s));
    if (nextTokens.length > 0) {
      onChange([...items, ...nextTokens]);
    }
    setDraft('');
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault();
              addTokens(draft);
            }
          }}
          placeholder="Type skill and press Enter or comma (e.g. TypeScript, SQL)"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => addTokens(draft)}
        >
          Add
        </Button>
      </div>
      {items.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {items.map((skill) => (
            <span
              key={skill}
              className="inline-flex items-center gap-1 rounded-sm border border-[var(--rf-border)] bg-[var(--rf-surface-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--rf-ink)]"
            >
              <span>{skill}</span>
              <button
                type="button"
                onClick={() => onChange(items.filter((i) => i !== skill))}
                aria-label={`Remove ${skill}`}
                className="text-[var(--rf-ink-faint)] hover:text-[var(--rf-fail)] cursor-pointer"
              >
                <X className="h-3 w-3" strokeWidth={1.5} />
              </button>
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function SectionEditor({
  resume,
  section,
  onUpdateContact,
  onUpdateSummary,
  onUpdateSectionItems,
  onUpdateCustomSection,
}: SectionEditorProps) {
  const c = resume.content;

  const updateItemInArray = <T extends { id: string }>(
    list: T[],
    id: string,
    patch: Partial<T>
  ): T[] => list.map((item) => (item.id === id ? { ...item, ...patch } : item));

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return;
    if (file.size > 2 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateContact({ photoDataUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  switch (section.type) {
    case 'contact':
      return (
        <div className="space-y-4">
          <SectionHeaderBar
            title={section.title}
            subtitle="Keep contact links clean, clickable, and free of headers/footers."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label htmlFor="rf-fullName">Full Name</Label>
              <Input
                id="rf-fullName"
                value={c.contact.fullName}
                onChange={(e) => onUpdateContact({ fullName: e.target.value })}
                placeholder="e.g. Aarav Kulkarni"
              />
            </div>
            <div>
              <Label htmlFor="rf-targetTitle">Target Role / Headline</Label>
              <Input
                id="rf-targetTitle"
                value={c.contact.targetTitle}
                onChange={(e) => onUpdateContact({ targetTitle: e.target.value })}
                placeholder="e.g. Senior Full-Stack Engineer"
              />
            </div>
            <div>
              <Label htmlFor="rf-email">Email Address</Label>
              <Input
                id="rf-email"
                type="email"
                value={c.contact.email}
                onChange={(e) => onUpdateContact({ email: e.target.value })}
                placeholder="name@example.com"
              />
            </div>
            <div>
              <Label htmlFor="rf-phone">Phone Number</Label>
              <Input
                id="rf-phone"
                type="tel"
                value={c.contact.phone}
                onChange={(e) => onUpdateContact({ phone: e.target.value })}
                placeholder="+1 (415) 555-0194"
              />
            </div>
            <div>
              <Label htmlFor="rf-city">City</Label>
              <Input
                id="rf-city"
                value={c.contact.city}
                onChange={(e) => onUpdateContact({ city: e.target.value })}
                placeholder="Seattle"
              />
            </div>
            <div>
              <Label htmlFor="rf-state">State / Province</Label>
              <Input
                id="rf-state"
                value={c.contact.state}
                onChange={(e) => onUpdateContact({ state: e.target.value })}
                placeholder="WA"
              />
            </div>
            <div>
              <Label htmlFor="rf-country">Country</Label>
              <Input
                id="rf-country"
                value={c.contact.country}
                onChange={(e) => onUpdateContact({ country: e.target.value })}
                placeholder="United States"
              />
            </div>
            <div>
              <Label htmlFor="rf-linkedin">LinkedIn URL</Label>
              <Input
                id="rf-linkedin"
                value={c.contact.linkedin}
                onChange={(e) => onUpdateContact({ linkedin: e.target.value })}
                placeholder="linkedin.com/in/your-name"
              />
            </div>
            <div>
              <Label htmlFor="rf-github">GitHub / Portfolio Repo</Label>
              <Input
                id="rf-github"
                value={c.contact.github}
                onChange={(e) => onUpdateContact({ github: e.target.value })}
                placeholder="github.com/username"
              />
            </div>
            <div>
              <Label htmlFor="rf-website">Personal Website</Label>
              <Input
                id="rf-website"
                value={c.contact.website}
                onChange={(e) => onUpdateContact({ website: e.target.value })}
                placeholder="yourname.dev"
              />
            </div>
          </div>

          {/* Custom Links */}
          <div className="space-y-2 pt-2 border-t border-[var(--rf-border)]">
            <div className="flex items-center justify-between">
              <Label className="mb-0">Additional Links</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  onUpdateContact({
                    customLinks: [
                      ...(c.contact.customLinks ?? []),
                      { id: createId('lnk'), label: '', url: '' },
                    ],
                  })
                }
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Add link</span>
              </Button>
            </div>
            {(c.contact.customLinks ?? []).map((lnk) => (
              <div key={lnk.id} className="grid grid-cols-[1fr_1.4fr_auto] gap-2">
                <Input
                  value={lnk.label}
                  onChange={(e) =>
                    onUpdateContact({
                      customLinks: c.contact.customLinks.map((x) =>
                        x.id === lnk.id ? { ...x, label: e.target.value } : x
                      ),
                    })
                  }
                  placeholder="Label (e.g. Portfolio)"
                />
                <Input
                  value={lnk.url}
                  onChange={(e) =>
                    onUpdateContact({
                      customLinks: c.contact.customLinks.map((x) =>
                        x.id === lnk.id ? { ...x, url: e.target.value } : x
                      ),
                    })
                  }
                  placeholder="https://..."
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Remove link"
                  onClick={() =>
                    onUpdateContact({
                      customLinks: c.contact.customLinks.filter(
                        (x) => x.id !== lnk.id
                      ),
                    })
                  }
                >
                  <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                </Button>
              </div>
            ))}
          </div>

          {/* Optional Region-Gated Photo */}
          {resume.metadata.showPhoto ? (
            <div className="rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface)] p-3 space-y-2">
              <Label>Profile Photo (Optional)</Label>
              <div className="flex items-center gap-3">
                <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--rf-ink)] hover:border-[var(--rf-accent)]">
                  <Upload className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Upload JPG / PNG (&lt; 2 MB)</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={handlePhotoUpload}
                  />
                </label>
                {c.contact.photoDataUrl ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => onUpdateContact({ photoDataUrl: undefined })}
                  >
                    Remove photo
                  </Button>
                ) : null}
              </div>
            </div>
          ) : null}

          {/* Optional Region-Gated Personal Details */}
          {resume.metadata.showPersonalDetails ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[var(--rf-border)]">
              <div>
                <Label htmlFor="rf-dob">Date of Birth</Label>
                <Input
                  id="rf-dob"
                  value={c.contact.dateOfBirth ?? ''}
                  onChange={(e) => onUpdateContact({ dateOfBirth: e.target.value })}
                  placeholder="DD MMM YYYY"
                />
              </div>
              <div>
                <Label htmlFor="rf-nat">Nationality</Label>
                <Input
                  id="rf-nat"
                  value={c.contact.nationality ?? ''}
                  onChange={(e) => onUpdateContact({ nationality: e.target.value })}
                  placeholder="e.g. Indian"
                />
              </div>
              <div>
                <Label htmlFor="rf-marital">Marital Status</Label>
                <Input
                  id="rf-marital"
                  value={c.contact.maritalStatus ?? ''}
                  onChange={(e) =>
                    onUpdateContact({ maritalStatus: e.target.value })
                  }
                  placeholder="Optional"
                />
              </div>
            </div>
          ) : null}
        </div>
      );

    case 'summary':
      return (
        <div className="space-y-4">
          <SectionHeaderBar
            title={section.title}
            subtitle="2–4 concise lines highlighting years of experience, core domain, and concrete outcomes."
          />
          <div>
            <RichInlineInput
              id="rf-summary-input"
              multiline
              allowBulletInsert
              rows={5}
              value={c.summary.text}
              onChange={onUpdateSummary}
              placeholder="Summarize your core strengths and measurable impact. Prefix lines with '- ' for bullets."
              ariaLabel={section.title}
            />
            <InlineLintStrip findings={lintSummaryText(c.summary.text)} />
          </div>
        </div>
      );

    case 'experience': {
      const addExperience = () => {
        const next: ExperienceItem = {
          id: createId('exp'),
          company: '',
          role: '',
          location: '',
          employmentType: '',
          startDate: '',
          endDate: '',
          isCurrent: false,
          bullets: [{ id: createId('bul'), text: '' }],
        };
        onUpdateSectionItems('experience', [next, ...c.experience]);
      };

      return (
        <div className="space-y-4">
          <SectionHeaderBar
            title={section.title}
            subtitle="List roles in reverse chronological order. Drag handles to reorder."
            onAdd={addExperience}
            addLabel="Add role"
          />
          <SortableEntryList
            items={c.experience}
            onReorder={(next) => onUpdateSectionItems('experience', next)}
            onRemove={(id) =>
              onUpdateSectionItems(
                'experience',
                c.experience.filter((x) => x.id !== id)
              )
            }
            getTitle={(item) => item.role || 'New Role'}
            getSubtitle={(item) => item.company || 'Company'}
            emptyText="No work experience entries yet. Click 'Add role' to begin."
            renderItem={(item) => (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <Label>Job Title / Role</Label>
                    <Input
                      value={item.role}
                      onChange={(e) =>
                        onUpdateSectionItems(
                          'experience',
                          updateItemInArray(c.experience, item.id, {
                            role: e.target.value,
                          })
                        )
                      }
                      placeholder="e.g. Senior Product Manager"
                    />
                  </div>
                  <div>
                    <Label>Company / Organization</Label>
                    <Input
                      value={item.company}
                      onChange={(e) =>
                        onUpdateSectionItems(
                          'experience',
                          updateItemInArray(c.experience, item.id, {
                            company: e.target.value,
                          })
                        )
                      }
                      placeholder="e.g. Northwind Systems"
                    />
                  </div>
                  <div>
                    <Label>Location</Label>
                    <Input
                      value={item.location}
                      onChange={(e) =>
                        onUpdateSectionItems(
                          'experience',
                          updateItemInArray(c.experience, item.id, {
                            location: e.target.value,
                          })
                        )
                      }
                      placeholder="City, Country or Remote"
                    />
                  </div>
                  <div>
                    <Label>Employment Type (Optional)</Label>
                    <Input
                      value={item.employmentType ?? ''}
                      onChange={(e) =>
                        onUpdateSectionItems(
                          'experience',
                          updateItemInArray(c.experience, item.id, {
                            employmentType: e.target.value,
                          })
                        )
                      }
                      placeholder="Full-time / Contract"
                    />
                  </div>
                  <div>
                    <Label>Start Date (YYYY-MM)</Label>
                    <Input
                      value={item.startDate}
                      onChange={(e) =>
                        onUpdateSectionItems(
                          'experience',
                          updateItemInArray(c.experience, item.id, {
                            startDate: e.target.value,
                          })
                        )
                      }
                      placeholder="2022-04"
                    />
                  </div>
                  <div>
                    <Label>End Date (YYYY-MM)</Label>
                    <Input
                      value={item.endDate}
                      disabled={item.isCurrent}
                      onChange={(e) =>
                        onUpdateSectionItems(
                          'experience',
                          updateItemInArray(c.experience, item.id, {
                            endDate: e.target.value,
                          })
                        )
                      }
                      placeholder={item.isCurrent ? 'Present' : '2025-02'}
                    />
                  </div>
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-[var(--rf-ink)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={item.isCurrent}
                    onChange={(e) =>
                      onUpdateSectionItems(
                        'experience',
                        updateItemInArray(c.experience, item.id, {
                          isCurrent: e.target.checked,
                        })
                      )
                    }
                    className="h-4 w-4 accent-[var(--rf-accent)]"
                  />
                  <span>I currently work in this role</span>
                </label>

                <BulletsEditor
                  bullets={item.bullets}
                  onChange={(bullets) =>
                    onUpdateSectionItems(
                      'experience',
                      updateItemInArray(c.experience, item.id, { bullets })
                    )
                  }
                />
              </div>
            )}
          />
        </div>
      );
    }

    case 'education': {
      const addEdu = () => {
        const next: EducationItem = {
          id: createId('edu'),
          institution: '',
          degree: '',
          fieldOfStudy: '',
          location: '',
          startDate: '',
          endDate: '',
          isCurrent: false,
          bullets: [],
        };
        onUpdateSectionItems('education', [next, ...c.education]);
      };

      return (
        <div className="space-y-4">
          <SectionHeaderBar
            title={section.title}
            subtitle="Include degree, institution, graduation period, and optional grade or coursework."
            onAdd={addEdu}
            addLabel="Add education"
          />
          <SortableEntryList
            items={c.education}
            onReorder={(next) => onUpdateSectionItems('education', next)}
            onRemove={(id) =>
              onUpdateSectionItems(
                'education',
                c.education.filter((x) => x.id !== id)
              )
            }
            getTitle={(item) =>
              [item.degree, item.fieldOfStudy].filter(Boolean).join(' in ') ||
              'New Degree'
            }
            getSubtitle={(item) => item.institution || 'Institution'}
            emptyText="No education entries yet. Click 'Add education' to add your degree."
            renderItem={(edu) => (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <Label>Institution / University</Label>
                    <Input
                      value={edu.institution}
                      onChange={(e) =>
                        onUpdateSectionItems(
                          'education',
                          updateItemInArray(c.education, edu.id, {
                            institution: e.target.value,
                          })
                        )
                      }
                      placeholder="University of Washington"
                    />
                  </div>
                  <div>
                    <Label>Degree</Label>
                    <Input
                      value={edu.degree}
                      onChange={(e) =>
                        onUpdateSectionItems(
                          'education',
                          updateItemInArray(c.education, edu.id, {
                            degree: e.target.value,
                          })
                        )
                      }
                      placeholder="B.Tech / B.S. / MBA"
                    />
                  </div>
                  <div>
                    <Label>Field of Study</Label>
                    <Input
                      value={edu.fieldOfStudy}
                      onChange={(e) =>
                        onUpdateSectionItems(
                          'education',
                          updateItemInArray(c.education, edu.id, {
                            fieldOfStudy: e.target.value,
                          })
                        )
                      }
                      placeholder="Computer Science"
                    />
                  </div>
                  <div>
                    <Label>Location</Label>
                    <Input
                      value={edu.location}
                      onChange={(e) =>
                        onUpdateSectionItems(
                          'education',
                          updateItemInArray(c.education, edu.id, {
                            location: e.target.value,
                          })
                        )
                      }
                      placeholder="City, Country"
                    />
                  </div>
                  <div>
                    <Label>Start Date (YYYY-MM)</Label>
                    <Input
                      value={edu.startDate}
                      onChange={(e) =>
                        onUpdateSectionItems(
                          'education',
                          updateItemInArray(c.education, edu.id, {
                            startDate: e.target.value,
                          })
                        )
                      }
                      placeholder="2020-08"
                    />
                  </div>
                  <div>
                    <Label>End / Expected Date</Label>
                    <Input
                      value={edu.endDate}
                      disabled={edu.isCurrent}
                      onChange={(e) =>
                        onUpdateSectionItems(
                          'education',
                          updateItemInArray(c.education, edu.id, {
                            endDate: e.target.value,
                          })
                        )
                      }
                      placeholder="2024-05"
                    />
                  </div>
                  <div>
                    <Label>Grade / GPA / CGPA (Optional)</Label>
                    <Input
                      value={edu.grade ?? ''}
                      onChange={(e) =>
                        onUpdateSectionItems(
                          'education',
                          updateItemInArray(c.education, edu.id, {
                            grade: e.target.value,
                          })
                        )
                      }
                      placeholder="3.8 / 4.0 or 8.9 CGPA"
                    />
                  </div>
                  <div>
                    <Label>Honors (Optional)</Label>
                    <Input
                      value={edu.honors ?? ''}
                      onChange={(e) =>
                        onUpdateSectionItems(
                          'education',
                          updateItemInArray(c.education, edu.id, {
                            honors: e.target.value,
                          })
                        )
                      }
                      placeholder="Dean's List"
                    />
                  </div>
                </div>
                <div>
                  <Label>Relevant Coursework (Optional)</Label>
                  <Input
                    value={edu.coursework ?? ''}
                    onChange={(e) =>
                      onUpdateSectionItems(
                        'education',
                        updateItemInArray(c.education, edu.id, {
                          coursework: e.target.value,
                        })
                      )
                    }
                    placeholder="Algorithms, Databases, Operating Systems"
                  />
                </div>
              </div>
            )}
          />
        </div>
      );
    }

    case 'skills': {
      const addGroup = () => {
        const next: SkillGroup = {
          id: createId('sk'),
          category: 'Core Skills',
          items: [],
        };
        onUpdateSectionItems('skills', [...c.skills, next]);
      };

      return (
        <div className="space-y-4">
          <SectionHeaderBar
            title={section.title}
            subtitle="Group skills cleanly by category so ATS parsers and hiring managers scan them fast."
            onAdd={addGroup}
            addLabel="Add skill group"
          />
          <SortableEntryList
            items={c.skills}
            onReorder={(next) => onUpdateSectionItems('skills', next)}
            onRemove={(id) =>
              onUpdateSectionItems(
                'skills',
                c.skills.filter((x) => x.id !== id)
              )
            }
            getTitle={(g) => g.category || 'Skill Group'}
            getSubtitle={(g) => `${g.items.length} skills`}
            emptyText="No skill groups yet. Click 'Add skill group' to list tools and capabilities."
            renderItem={(grp) => (
              <div className="space-y-3">
                <div>
                  <Label>Category Heading</Label>
                  <Input
                    value={grp.category}
                    onChange={(e) =>
                      onUpdateSectionItems(
                        'skills',
                        updateItemInArray(c.skills, grp.id, {
                          category: e.target.value,
                        })
                      )
                    }
                    placeholder="e.g. Languages, Clinical Tools, Financial Modeling"
                  />
                </div>
                <div>
                  <Label>Skills</Label>
                  <SkillGroupItemsInput
                    items={grp.items}
                    onChange={(items) =>
                      onUpdateSectionItems(
                        'skills',
                        updateItemInArray(c.skills, grp.id, { items })
                      )
                    }
                  />
                </div>
              </div>
            )}
          />
        </div>
      );
    }

    case 'projects': {
      const addProj = () => {
        const next: ProjectItem = {
          id: createId('prj'),
          name: '',
          role: '',
          url: '',
          technologies: [],
          bullets: [{ id: createId('bul'), text: '' }],
        };
        onUpdateSectionItems('projects', [next, ...c.projects]);
      };

      return (
        <div className="space-y-4">
          <SectionHeaderBar
            title={section.title}
            subtitle="Highlight technical, academic, or cross-functional projects with concrete outcomes."
            onAdd={addProj}
            addLabel="Add project"
          />
          <SortableEntryList
            items={c.projects}
            onReorder={(next) => onUpdateSectionItems('projects', next)}
            onRemove={(id) =>
              onUpdateSectionItems(
                'projects',
                c.projects.filter((x) => x.id !== id)
              )
            }
            getTitle={(p) => p.name || 'New Project'}
            getSubtitle={(p) => p.technologies.join(', ')}
            emptyText="No projects added yet."
            renderItem={(proj) => (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <Label>Project Name</Label>
                    <Input
                      value={proj.name}
                      onChange={(e) =>
                        onUpdateSectionItems(
                          'projects',
                          updateItemInArray(c.projects, proj.id, {
                            name: e.target.value,
                          })
                        )
                      }
                    />
                  </div>
                  <div>
                    <Label>Your Role (Optional)</Label>
                    <Input
                      value={proj.role ?? ''}
                      onChange={(e) =>
                        onUpdateSectionItems(
                          'projects',
                          updateItemInArray(c.projects, proj.id, {
                            role: e.target.value,
                          })
                        )
                      }
                    />
                  </div>
                  <div>
                    <Label>Project Link (Optional)</Label>
                    <Input
                      value={proj.url ?? ''}
                      onChange={(e) =>
                        onUpdateSectionItems(
                          'projects',
                          updateItemInArray(c.projects, proj.id, {
                            url: e.target.value,
                          })
                        )
                      }
                      placeholder="github.com/..."
                    />
                  </div>
                  <div>
                    <Label>Technologies / Tools (Comma-separated)</Label>
                    <Input
                      value={proj.technologies.join(', ')}
                      onChange={(e) =>
                        onUpdateSectionItems(
                          'projects',
                          updateItemInArray(c.projects, proj.id, {
                            technologies: e.target.value
                              .split(',')
                              .map((t) => t.trim())
                              .filter(Boolean),
                          })
                        )
                      }
                      placeholder="React, PostgreSQL, Docker"
                    />
                  </div>
                </div>
                <BulletsEditor
                  bullets={proj.bullets}
                  onChange={(bullets) =>
                    onUpdateSectionItems(
                      'projects',
                      updateItemInArray(c.projects, proj.id, { bullets })
                    )
                  }
                />
              </div>
            )}
          />
        </div>
      );
    }

    case 'internships': {
      const addIntern = () => {
        const next: InternshipItem = {
          id: createId('int'),
          organization: '',
          role: '',
          location: '',
          startDate: '',
          endDate: '',
          isCurrent: false,
          bullets: [{ id: createId('bul'), text: '' }],
        };
        onUpdateSectionItems('internships', [next, ...c.internships]);
      };

      return (
        <div className="space-y-4">
          <SectionHeaderBar
            title={section.title}
            onAdd={addIntern}
            addLabel="Add internship"
          />
          <SortableEntryList
            items={c.internships}
            onReorder={(next) => onUpdateSectionItems('internships', next)}
            onRemove={(id) =>
              onUpdateSectionItems(
                'internships',
                c.internships.filter((x) => x.id !== id)
              )
            }
            getTitle={(i) => i.role || 'New Internship'}
            getSubtitle={(i) => i.organization}
            emptyText="No internships added yet."
            renderItem={(item) => (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <Label>Role</Label>
                    <Input
                      value={item.role}
                      onChange={(e) =>
                        onUpdateSectionItems(
                          'internships',
                          updateItemInArray(c.internships, item.id, {
                            role: e.target.value,
                          })
                        )
                      }
                    />
                  </div>
                  <div>
                    <Label>Organization</Label>
                    <Input
                      value={item.organization}
                      onChange={(e) =>
                        onUpdateSectionItems(
                          'internships',
                          updateItemInArray(c.internships, item.id, {
                            organization: e.target.value,
                          })
                        )
                      }
                    />
                  </div>
                  <div>
                    <Label>Location</Label>
                    <Input
                      value={item.location}
                      onChange={(e) =>
                        onUpdateSectionItems(
                          'internships',
                          updateItemInArray(c.internships, item.id, {
                            location: e.target.value,
                          })
                        )
                      }
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label>Start</Label>
                      <Input
                        value={item.startDate}
                        onChange={(e) =>
                          onUpdateSectionItems(
                            'internships',
                            updateItemInArray(c.internships, item.id, {
                              startDate: e.target.value,
                            })
                          )
                        }
                        placeholder="2025-05"
                      />
                    </div>
                    <div>
                      <Label>End</Label>
                      <Input
                        value={item.endDate}
                        disabled={item.isCurrent}
                        onChange={(e) =>
                          onUpdateSectionItems(
                            'internships',
                            updateItemInArray(c.internships, item.id, {
                              endDate: e.target.value,
                            })
                          )
                        }
                        placeholder="2025-07"
                      />
                    </div>
                  </div>
                </div>
                <BulletsEditor
                  bullets={item.bullets}
                  onChange={(bullets) =>
                    onUpdateSectionItems(
                      'internships',
                      updateItemInArray(c.internships, item.id, { bullets })
                    )
                  }
                />
              </div>
            )}
          />
        </div>
      );
    }

    case 'certifications': {
      const addCert = () => {
        const next: CertificationItem = {
          id: createId('crt'),
          name: '',
          issuer: '',
          issueDate: '',
        };
        onUpdateSectionItems('certifications', [...c.certifications, next]);
      };

      return (
        <div className="space-y-4">
          <SectionHeaderBar
            title={section.title}
            onAdd={addCert}
            addLabel="Add certification"
          />
          <SortableEntryList
            items={c.certifications}
            onReorder={(next) => onUpdateSectionItems('certifications', next)}
            onRemove={(id) =>
              onUpdateSectionItems(
                'certifications',
                c.certifications.filter((x) => x.id !== id)
              )
            }
            getTitle={(crt) => crt.name || 'New Certification'}
            getSubtitle={(crt) => crt.issuer}
            emptyText="No certifications or licenses added yet."
            renderItem={(cert) => (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <Label>Certification / License Name</Label>
                  <Input
                    value={cert.name}
                    onChange={(e) =>
                      onUpdateSectionItems(
                        'certifications',
                        updateItemInArray(c.certifications, cert.id, {
                          name: e.target.value,
                        })
                      )
                    }
                  />
                </div>
                <div>
                  <Label>Issuing Body</Label>
                  <Input
                    value={cert.issuer}
                    onChange={(e) =>
                      onUpdateSectionItems(
                        'certifications',
                        updateItemInArray(c.certifications, cert.id, {
                          issuer: e.target.value,
                        })
                      )
                    }
                  />
                </div>
                <div>
                  <Label>Issue Date (YYYY-MM)</Label>
                  <Input
                    value={cert.issueDate}
                    onChange={(e) =>
                      onUpdateSectionItems(
                        'certifications',
                        updateItemInArray(c.certifications, cert.id, {
                          issueDate: e.target.value,
                        })
                      )
                    }
                    placeholder="2024-06"
                  />
                </div>
                <div>
                  <Label>Credential ID (Optional)</Label>
                  <Input
                    value={cert.credentialId ?? ''}
                    onChange={(e) =>
                      onUpdateSectionItems(
                        'certifications',
                        updateItemInArray(c.certifications, cert.id, {
                          credentialId: e.target.value,
                        })
                      )
                    }
                  />
                </div>
              </div>
            )}
          />
        </div>
      );
    }

    case 'achievements': {
      const addAch = () => {
        const next: AchievementItem = {
          id: createId('ach'),
          title: '',
          issuer: '',
          date: '',
          description: '',
        };
        onUpdateSectionItems('achievements', [...c.achievements, next]);
      };

      return (
        <div className="space-y-4">
          <SectionHeaderBar
            title={section.title}
            onAdd={addAch}
            addLabel="Add achievement"
          />
          <SortableEntryList
            items={c.achievements}
            onReorder={(next) => onUpdateSectionItems('achievements', next)}
            onRemove={(id) =>
              onUpdateSectionItems(
                'achievements',
                c.achievements.filter((x) => x.id !== id)
              )
            }
            getTitle={(a) => a.title || 'New Achievement'}
            getSubtitle={(a) => a.issuer}
            emptyText="No achievements or awards added yet."
            renderItem={(ach) => (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <Label>Award / Honor Title</Label>
                    <Input
                      value={ach.title}
                      onChange={(e) =>
                        onUpdateSectionItems(
                          'achievements',
                          updateItemInArray(c.achievements, ach.id, {
                            title: e.target.value,
                          })
                        )
                      }
                    />
                  </div>
                  <div>
                    <Label>Date</Label>
                    <Input
                      value={ach.date ?? ''}
                      onChange={(e) =>
                        onUpdateSectionItems(
                          'achievements',
                          updateItemInArray(c.achievements, ach.id, {
                            date: e.target.value,
                          })
                        )
                      }
                      placeholder="2024-11"
                    />
                  </div>
                </div>
                <div>
                  <Label>Issuer / Event</Label>
                  <Input
                    value={ach.issuer ?? ''}
                    onChange={(e) =>
                      onUpdateSectionItems(
                        'achievements',
                        updateItemInArray(c.achievements, ach.id, {
                          issuer: e.target.value,
                        })
                      )
                    }
                  />
                </div>
                <div>
                  <Label>Description</Label>
                  <RichInlineInput
                    value={ach.description}
                    onChange={(description) =>
                      onUpdateSectionItems(
                        'achievements',
                        updateItemInArray(c.achievements, ach.id, {
                          description,
                        })
                      )
                    }
                  />
                </div>
              </div>
            )}
          />
        </div>
      );
    }

    case 'languages': {
      const addLang = () => {
        const next: LanguageItem = {
          id: createId('lng'),
          language: '',
          proficiency: 'professional',
        };
        onUpdateSectionItems('languages', [...c.languages, next]);
      };

      return (
        <div className="space-y-4">
          <SectionHeaderBar
            title={section.title}
            onAdd={addLang}
            addLabel="Add language"
          />
          <SortableEntryList
            items={c.languages}
            onReorder={(next) => onUpdateSectionItems('languages', next)}
            onRemove={(id) =>
              onUpdateSectionItems(
                'languages',
                c.languages.filter((x) => x.id !== id)
              )
            }
            getTitle={(l) => l.language || 'Language'}
            getSubtitle={(l) => l.proficiency}
            emptyText="No languages listed yet."
            renderItem={(lang) => (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <Label>Language</Label>
                  <Input
                    value={lang.language}
                    onChange={(e) =>
                      onUpdateSectionItems(
                        'languages',
                        updateItemInArray(c.languages, lang.id, {
                          language: e.target.value,
                        })
                      )
                    }
                    placeholder="English / Hindi / Spanish"
                  />
                </div>
                <div>
                  <Label>Proficiency</Label>
                  <Select
                    value={lang.proficiency}
                    onChange={(e) =>
                      onUpdateSectionItems(
                        'languages',
                        updateItemInArray(c.languages, lang.id, {
                          proficiency: e.target.value as LanguageProficiency,
                        })
                      )
                    }
                  >
                    <option value="native">Native</option>
                    <option value="fluent">Fluent</option>
                    <option value="professional">Professional Working</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="basic">Basic</option>
                  </Select>
                </div>
              </div>
            )}
          />
        </div>
      );
    }

    case 'volunteering': {
      const addVol = () => {
        const next: VolunteeringItem = {
          id: createId('vol'),
          organization: '',
          role: '',
          location: '',
          startDate: '',
          endDate: '',
          bullets: [],
        };
        onUpdateSectionItems('volunteering', [...c.volunteering, next]);
      };

      return (
        <div className="space-y-4">
          <SectionHeaderBar
            title={section.title}
            onAdd={addVol}
            addLabel="Add volunteering"
          />
          <SortableEntryList
            items={c.volunteering}
            onReorder={(next) => onUpdateSectionItems('volunteering', next)}
            onRemove={(id) =>
              onUpdateSectionItems(
                'volunteering',
                c.volunteering.filter((x) => x.id !== id)
              )
            }
            getTitle={(v) => v.role || 'Volunteer Role'}
            getSubtitle={(v) => v.organization}
            emptyText="No volunteering entries yet."
            renderItem={(vol) => (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <Label>Role</Label>
                    <Input
                      value={vol.role}
                      onChange={(e) =>
                        onUpdateSectionItems(
                          'volunteering',
                          updateItemInArray(c.volunteering, vol.id, {
                            role: e.target.value,
                          })
                        )
                      }
                    />
                  </div>
                  <div>
                    <Label>Organization</Label>
                    <Input
                      value={vol.organization}
                      onChange={(e) =>
                        onUpdateSectionItems(
                          'volunteering',
                          updateItemInArray(c.volunteering, vol.id, {
                            organization: e.target.value,
                          })
                        )
                      }
                    />
                  </div>
                  <div>
                    <Label>Start Date</Label>
                    <Input
                      value={vol.startDate ?? ''}
                      onChange={(e) =>
                        onUpdateSectionItems(
                          'volunteering',
                          updateItemInArray(c.volunteering, vol.id, {
                            startDate: e.target.value,
                          })
                        )
                      }
                      placeholder="2023-01"
                    />
                  </div>
                  <div>
                    <Label>End Date</Label>
                    <Input
                      value={vol.endDate ?? ''}
                      onChange={(e) =>
                        onUpdateSectionItems(
                          'volunteering',
                          updateItemInArray(c.volunteering, vol.id, {
                            endDate: e.target.value,
                          })
                        )
                      }
                      placeholder="2024-06"
                    />
                  </div>
                </div>
                <BulletsEditor
                  bullets={vol.bullets}
                  onChange={(bullets) =>
                    onUpdateSectionItems(
                      'volunteering',
                      updateItemInArray(c.volunteering, vol.id, { bullets })
                    )
                  }
                />
              </div>
            )}
          />
        </div>
      );
    }

    case 'publications': {
      const addPub = () => {
        const next: PublicationItem = {
          id: createId('pub'),
          title: '',
          venue: '',
          date: '',
          authors: '',
          doi: '',
          summary: '',
        };
        onUpdateSectionItems('publications', [...c.publications, next]);
      };

      return (
        <div className="space-y-4">
          <SectionHeaderBar
            title={section.title}
            onAdd={addPub}
            addLabel="Add publication"
          />
          <SortableEntryList
            items={c.publications}
            onReorder={(next) => onUpdateSectionItems('publications', next)}
            onRemove={(id) =>
              onUpdateSectionItems(
                'publications',
                c.publications.filter((x) => x.id !== id)
              )
            }
            getTitle={(p) => p.title || 'New Publication'}
            getSubtitle={(p) => p.venue}
            emptyText="No publications added yet."
            renderItem={(pub) => (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="sm:col-span-2">
                    <Label>Title</Label>
                    <Input
                      value={pub.title}
                      onChange={(e) =>
                        onUpdateSectionItems(
                          'publications',
                          updateItemInArray(c.publications, pub.id, {
                            title: e.target.value,
                          })
                        )
                      }
                    />
                  </div>
                  <div>
                    <Label>Journal / Conference / Publisher</Label>
                    <Input
                      value={pub.venue}
                      onChange={(e) =>
                        onUpdateSectionItems(
                          'publications',
                          updateItemInArray(c.publications, pub.id, {
                            venue: e.target.value,
                          })
                        )
                      }
                    />
                  </div>
                  <div>
                    <Label>Date</Label>
                    <Input
                      value={pub.date}
                      onChange={(e) =>
                        onUpdateSectionItems(
                          'publications',
                          updateItemInArray(c.publications, pub.id, {
                            date: e.target.value,
                          })
                        )
                      }
                      placeholder="2025-03"
                    />
                  </div>
                  <div>
                    <Label>Authors</Label>
                    <Input
                      value={pub.authors ?? ''}
                      onChange={(e) =>
                        onUpdateSectionItems(
                          'publications',
                          updateItemInArray(c.publications, pub.id, {
                            authors: e.target.value,
                          })
                        )
                      }
                    />
                  </div>
                  <div>
                    <Label>DOI / URL</Label>
                    <Input
                      value={pub.doi ?? ''}
                      onChange={(e) =>
                        onUpdateSectionItems(
                          'publications',
                          updateItemInArray(c.publications, pub.id, {
                            doi: e.target.value,
                          })
                        )
                      }
                    />
                  </div>
                </div>
              </div>
            )}
          />
        </div>
      );
    }

    case 'extracurriculars': {
      const addExt = () => {
        const next: ExtracurricularItem = {
          id: createId('ext'),
          activity: '',
          role: '',
          organization: '',
          startDate: '',
          endDate: '',
          bullets: [],
        };
        onUpdateSectionItems('extracurriculars', [...c.extracurriculars, next]);
      };

      return (
        <div className="space-y-4">
          <SectionHeaderBar
            title={section.title}
            onAdd={addExt}
            addLabel="Add activity"
          />
          <SortableEntryList
            items={c.extracurriculars}
            onReorder={(next) => onUpdateSectionItems('extracurriculars', next)}
            onRemove={(id) =>
              onUpdateSectionItems(
                'extracurriculars',
                c.extracurriculars.filter((x) => x.id !== id)
              )
            }
            getTitle={(e) => e.activity || 'Activity'}
            getSubtitle={(e) => e.organization}
            emptyText="No extracurricular activities added yet."
            renderItem={(ext) => (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <Label>Activity / Club</Label>
                    <Input
                      value={ext.activity}
                      onChange={(e) =>
                        onUpdateSectionItems(
                          'extracurriculars',
                          updateItemInArray(c.extracurriculars, ext.id, {
                            activity: e.target.value,
                          })
                        )
                      }
                    />
                  </div>
                  <div>
                    <Label>Role</Label>
                    <Input
                      value={ext.role ?? ''}
                      onChange={(e) =>
                        onUpdateSectionItems(
                          'extracurriculars',
                          updateItemInArray(c.extracurriculars, ext.id, {
                            role: e.target.value,
                          })
                        )
                      }
                    />
                  </div>
                  <div>
                    <Label>Organization</Label>
                    <Input
                      value={ext.organization ?? ''}
                      onChange={(e) =>
                        onUpdateSectionItems(
                          'extracurriculars',
                          updateItemInArray(c.extracurriculars, ext.id, {
                            organization: e.target.value,
                          })
                        )
                      }
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label>Start</Label>
                      <Input
                        value={ext.startDate ?? ''}
                        onChange={(e) =>
                          onUpdateSectionItems(
                            'extracurriculars',
                            updateItemInArray(c.extracurriculars, ext.id, {
                              startDate: e.target.value,
                            })
                          )
                        }
                      />
                    </div>
                    <div>
                      <Label>End</Label>
                      <Input
                        value={ext.endDate ?? ''}
                        onChange={(e) =>
                          onUpdateSectionItems(
                            'extracurriculars',
                            updateItemInArray(c.extracurriculars, ext.id, {
                              endDate: e.target.value,
                            })
                          )
                        }
                      />
                    </div>
                  </div>
                </div>
                <BulletsEditor
                  bullets={ext.bullets}
                  onChange={(bullets) =>
                    onUpdateSectionItems(
                      'extracurriculars',
                      updateItemInArray(c.extracurriculars, ext.id, { bullets })
                    )
                  }
                />
              </div>
            )}
          />
        </div>
      );
    }

    case 'declaration':
      return (
        <div className="space-y-4">
          <SectionHeaderBar
            title={section.title}
            subtitle="Commonly used on India PSU, government, and campus applications."
          />
          <div>
            <Label htmlFor="rf-decl-text">Declaration Statement</Label>
            <Textarea
              id="rf-decl-text"
              rows={3}
              value={c.declaration.text}
              onChange={(e) =>
                onUpdateSectionItems('declaration', {
                  ...c.declaration,
                  text: e.target.value,
                })
              }
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <Label htmlFor="rf-decl-place">Place</Label>
              <Input
                id="rf-decl-place"
                value={c.declaration.place}
                onChange={(e) =>
                  onUpdateSectionItems('declaration', {
                    ...c.declaration,
                    place: e.target.value,
                  })
                }
                placeholder="Bengaluru"
              />
            </div>
            <div>
              <Label htmlFor="rf-decl-date">Date</Label>
              <Input
                id="rf-decl-date"
                value={c.declaration.date}
                onChange={(e) =>
                  onUpdateSectionItems('declaration', {
                    ...c.declaration,
                    date: e.target.value,
                  })
                }
                placeholder="Nov 2026"
              />
            </div>
            <div>
              <Label htmlFor="rf-decl-sig">Signature Name</Label>
              <Input
                id="rf-decl-sig"
                value={c.declaration.signatureName}
                onChange={(e) =>
                  onUpdateSectionItems('declaration', {
                    ...c.declaration,
                    signatureName: e.target.value,
                  })
                }
                placeholder="Your Full Name"
              />
            </div>
          </div>
        </div>
      );

    case 'custom': {
      const customData = c.customSections[section.id] ?? {
        id: section.id,
        title: section.title,
        items: [],
      };

      const addCustomItem = () => {
        const next: CustomSectionItem = {
          id: createId('cst'),
          title: '',
          subtitle: '',
          date: '',
          location: '',
          description: '',
          bullets: [],
        };
        onUpdateCustomSection(section.id, {
          ...customData,
          items: [...customData.items, next],
        });
      };

      return (
        <div className="space-y-4">
          <SectionHeaderBar
            title={section.title}
            subtitle="Flexible custom section rendered in clean single-column ATS format."
            onAdd={addCustomItem}
            addLabel="Add entry"
          />
          <SortableEntryList
            items={customData.items}
            onReorder={(items) =>
              onUpdateCustomSection(section.id, { ...customData, items })
            }
            onRemove={(id) =>
              onUpdateCustomSection(section.id, {
                ...customData,
                items: customData.items.filter((x) => x.id !== id),
              })
            }
            getTitle={(i) => i.title || 'New Entry'}
            getSubtitle={(i) => i.subtitle}
            emptyText="No entries yet in this custom section."
            renderItem={(item) => (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <Label>Entry Title</Label>
                    <Input
                      value={item.title}
                      onChange={(e) =>
                        onUpdateCustomSection(section.id, {
                          ...customData,
                          items: updateItemInArray(customData.items, item.id, {
                            title: e.target.value,
                          }),
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label>Subtitle / Organization</Label>
                    <Input
                      value={item.subtitle ?? ''}
                      onChange={(e) =>
                        onUpdateCustomSection(section.id, {
                          ...customData,
                          items: updateItemInArray(customData.items, item.id, {
                            subtitle: e.target.value,
                          }),
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label>Date</Label>
                    <Input
                      value={item.date ?? ''}
                      onChange={(e) =>
                        onUpdateCustomSection(section.id, {
                          ...customData,
                          items: updateItemInArray(customData.items, item.id, {
                            date: e.target.value,
                          }),
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label>Location</Label>
                    <Input
                      value={item.location ?? ''}
                      onChange={(e) =>
                        onUpdateCustomSection(section.id, {
                          ...customData,
                          items: updateItemInArray(customData.items, item.id, {
                            location: e.target.value,
                          }),
                        })
                      }
                    />
                  </div>
                </div>
                <div>
                  <Label>Description</Label>
                  <RichInlineInput
                    value={item.description ?? ''}
                    onChange={(description) =>
                      onUpdateCustomSection(section.id, {
                        ...customData,
                        items: updateItemInArray(customData.items, item.id, {
                          description,
                        }),
                      })
                    }
                  />
                </div>
                <BulletsEditor
                  bullets={item.bullets}
                  onChange={(bullets) =>
                    onUpdateCustomSection(section.id, {
                      ...customData,
                      items: updateItemInArray(customData.items, item.id, {
                        bullets,
                      }),
                    })
                  }
                />
              </div>
            )}
          />
        </div>
      );
    }
  }
}
