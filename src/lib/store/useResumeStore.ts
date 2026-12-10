import { create } from 'zustand';
import { temporal } from 'zundo';
import type {
  ContactInfo,
  CustomSectionData,
  ResumeContent,
  ResumeDocument,
  ResumeFormatting,
  ResumeMetadata,
  ResumeSectionMeta,
  ResumeSectionType,
} from '@/types/resume';
import { saveResumeToDb } from '@/lib/db/dexie';
import { createId } from '@/lib/utils';
import { DEFAULT_SECTION_TITLES } from '@/lib/presets/samples';
import { REGION_CONFIGS } from '@/lib/presets/regions';
import { getDomainPreset } from '@/lib/presets/domains';

export type SaveState = 'idle' | 'saving' | 'saved' | 'error';

interface ResumeEditorState {
  resume: ResumeDocument | null;
  activeSectionId: string;
  saveState: SaveState;
  lastSavedAt: string | null;

  loadResume: (doc: ResumeDocument) => void;
  clearResume: () => void;
  setActiveSectionId: (id: string) => void;

  setTitle: (title: string) => void;
  updateContact: (patch: Partial<ContactInfo>) => void;
  updateSummary: (text: string) => void;
  updateSectionItems: <K extends keyof ResumeContent>(
    key: K,
    value: ResumeContent[K]
  ) => void;
  updateCustomSection: (sectionId: string, data: CustomSectionData) => void;
  updateFormatting: (patch: Partial<ResumeFormatting>) => void;
  updateMetadata: (patch: Partial<ResumeMetadata>) => void;
  applyRegionPreset: (region: ResumeMetadata['region']) => void;
  applyDomainPreset: (domain: ResumeMetadata['domain'], reorderToRecommended?: boolean) => void;

  reorderSections: (orderedIds: string[]) => void;
  toggleSectionVisibility: (sectionId: string) => void;
  renameSection: (sectionId: string, title: string) => void;
  addSection: (type: ResumeSectionType, customTitle?: string) => string;
  removeSection: (sectionId: string) => void;
  replaceResume: (doc: ResumeDocument) => void;
}

let saveTimer: ReturnType<typeof setTimeout> | null = null;

function schedulePersist(doc: ResumeDocument | null, set: (partial: Partial<ResumeEditorState>) => void) {
  if (!doc || typeof window === 'undefined') return;
  if (saveTimer) clearTimeout(saveTimer);

  set({ saveState: 'saving' });
  saveTimer = setTimeout(async () => {
    try {
      const saved = await saveResumeToDb(doc);
      set({ saveState: 'saved', lastSavedAt: saved.updatedAt });
    } catch {
      set({ saveState: 'error' });
    }
  }, 300);
}

function withUpdatedDoc(
  state: ResumeEditorState,
  updater: (doc: ResumeDocument) => ResumeDocument,
  set: (partial: Partial<ResumeEditorState>) => void
): Partial<ResumeEditorState> {
  if (!state.resume) return {};
  const nextDoc: ResumeDocument = {
    ...updater(state.resume),
    updatedAt: new Date().toISOString(),
  };
  schedulePersist(nextDoc, set);
  return { resume: nextDoc };
}

export const useResumeStore = create<ResumeEditorState>()(
  temporal(
    (set) => ({
      resume: null,
      activeSectionId: 'contact',
      saveState: 'idle',
      lastSavedAt: null,

      loadResume: (doc) => {
        if (saveTimer) clearTimeout(saveTimer);
        set({
          resume: structuredClone(doc),
          activeSectionId: doc.sections[0]?.id ?? 'contact',
          saveState: 'saved',
          lastSavedAt: doc.updatedAt,
        });
      },

      clearResume: () => {
        if (saveTimer) clearTimeout(saveTimer);
        set({
          resume: null,
          activeSectionId: 'contact',
          saveState: 'idle',
          lastSavedAt: null,
        });
      },

      setActiveSectionId: (id) => set({ activeSectionId: id }),

      setTitle: (title) =>
        set((state) =>
          withUpdatedDoc(
            state,
            (doc) => ({ ...doc, title }),
            set
          )
        ),

      updateContact: (patch) =>
        set((state) =>
          withUpdatedDoc(
            state,
            (doc) => ({
              ...doc,
              content: {
                ...doc.content,
                contact: { ...doc.content.contact, ...patch },
              },
            }),
            set
          )
        ),

      updateSummary: (text) =>
        set((state) =>
          withUpdatedDoc(
            state,
            (doc) => ({
              ...doc,
              content: {
                ...doc.content,
                summary: { text },
              },
            }),
            set
          )
        ),

      updateSectionItems: (key, value) =>
        set((state) =>
          withUpdatedDoc(
            state,
            (doc) => ({
              ...doc,
              content: {
                ...doc.content,
                [key]: value,
              },
            }),
            set
          )
        ),

      updateCustomSection: (sectionId, data) =>
        set((state) =>
          withUpdatedDoc(
            state,
            (doc) => ({
              ...doc,
              content: {
                ...doc.content,
                customSections: {
                  ...doc.content.customSections,
                  [sectionId]: data,
                },
              },
            }),
            set
          )
        ),

      updateFormatting: (patch) =>
        set((state) =>
          withUpdatedDoc(
            state,
            (doc) => ({
              ...doc,
              formatting: { ...doc.formatting, ...patch },
            }),
            set
          )
        ),

      updateMetadata: (patch) =>
        set((state) =>
          withUpdatedDoc(
            state,
            (doc) => ({
              ...doc,
              metadata: { ...doc.metadata, ...patch },
            }),
            set
          )
        ),

      applyRegionPreset: (region) =>
        set((state) =>
          withUpdatedDoc(
            state,
            (doc) => {
              const cfg = REGION_CONFIGS[region];
              const hasDeclaration = doc.sections.some((s) => s.type === 'declaration');
              let sections = doc.sections;
              if (cfg.supportsDeclaration && !hasDeclaration) {
                sections = [
                  ...sections,
                  {
                    id: 'declaration',
                    type: 'declaration',
                    title: DEFAULT_SECTION_TITLES.declaration,
                    visible: true,
                    order: sections.length,
                  },
                ];
              }
              return {
                ...doc,
                sections,
                metadata: {
                  ...doc.metadata,
                  region,
                  documentLabel: cfg.defaultDocumentLabel,
                  showPhoto: cfg.photoAllowedByDefault,
                  showPersonalDetails: cfg.personalDetailsCustomary
                    ? doc.metadata.showPersonalDetails
                    : false,
                },
                formatting: {
                  ...doc.formatting,
                  paperSize: cfg.defaultPaperSize,
                  dateFormat: cfg.defaultDateFormat,
                },
              };
            },
            set
          )
        ),

      applyDomainPreset: (domain, reorderToRecommended = false) =>
        set((state) =>
          withUpdatedDoc(
            state,
            (doc) => {
              let nextSections = doc.sections;
              if (reorderToRecommended) {
                const preset = getDomainPreset(domain);
                const existingMap = new Map(doc.sections.map((s) => [s.type, s]));
                const rebuilt: ResumeSectionMeta[] = [];
                const seenIds = new Set<string>();

                // Contact stays first
                const contact = existingMap.get('contact');
                if (contact) {
                  rebuilt.push({ ...contact, order: 0, visible: true });
                  seenIds.add(contact.id);
                }

                for (const type of preset.recommendedSections) {
                  if (type === 'contact') continue;
                  const found = existingMap.get(type);
                  if (found) {
                    rebuilt.push({ ...found, order: rebuilt.length, visible: true });
                    seenIds.add(found.id);
                  } else {
                    rebuilt.push({
                      id: type,
                      type,
                      title: DEFAULT_SECTION_TITLES[type],
                      visible: true,
                      order: rebuilt.length,
                    });
                    seenIds.add(type);
                  }
                }

                for (const s of doc.sections) {
                  if (!seenIds.has(s.id)) {
                    rebuilt.push({ ...s, order: rebuilt.length });
                  }
                }
                nextSections = rebuilt;
              }

              return {
                ...doc,
                sections: nextSections,
                metadata: {
                  ...doc.metadata,
                  domain,
                },
              };
            },
            set
          )
        ),

      reorderSections: (orderedIds) =>
        set((state) =>
          withUpdatedDoc(
            state,
            (doc) => {
              const map = new Map(doc.sections.map((s) => [s.id, s]));
              const reordered: ResumeSectionMeta[] = [];
              orderedIds.forEach((id, idx) => {
                const sec = map.get(id);
                if (sec) reordered.push({ ...sec, order: idx });
              });
              // Preserve any section not in orderedIds safely
              for (const sec of doc.sections) {
                if (!orderedIds.includes(sec.id)) {
                  reordered.push({ ...sec, order: reordered.length });
                }
              }
              return { ...doc, sections: reordered };
            },
            set
          )
        ),

      toggleSectionVisibility: (sectionId) =>
        set((state) =>
          withUpdatedDoc(
            state,
            (doc) => ({
              ...doc,
              sections: doc.sections.map((s) =>
                s.id === sectionId && s.type !== 'contact'
                  ? { ...s, visible: !s.visible }
                  : s
              ),
            }),
            set
          )
        ),

      renameSection: (sectionId, title) =>
        set((state) =>
          withUpdatedDoc(
            state,
            (doc) => {
              const nextCustom = { ...doc.content.customSections };
              if (nextCustom[sectionId]) {
                nextCustom[sectionId] = { ...nextCustom[sectionId], title };
              }
              return {
                ...doc,
                sections: doc.sections.map((s) =>
                  s.id === sectionId ? { ...s, title } : s
                ),
                content: {
                  ...doc.content,
                  customSections: nextCustom,
                },
              };
            },
            set
          )
        ),

      addSection: (type, customTitle) => {
        let createdId: string = type;
        set((state) =>
          withUpdatedDoc(
            state,
            (doc) => {
              if (type !== 'custom') {
                const existing = doc.sections.find((s) => s.type === type);
                if (existing) {
                  createdId = existing.id;
                  return {
                    ...doc,
                    sections: doc.sections.map((s) =>
                      s.id === existing.id ? { ...s, visible: true } : s
                    ),
                  };
                }
                createdId = type;
                return {
                  ...doc,
                  sections: [
                    ...doc.sections,
                    {
                      id: type,
                      type,
                      title: customTitle?.trim() || DEFAULT_SECTION_TITLES[type],
                      visible: true,
                      order: doc.sections.length,
                    },
                  ],
                };
              }

              const customId = createId('custom');
              createdId = customId;
              const title = customTitle?.trim() || DEFAULT_SECTION_TITLES.custom;
              return {
                ...doc,
                sections: [
                  ...doc.sections,
                  {
                    id: customId,
                    type: 'custom',
                    title,
                    visible: true,
                    order: doc.sections.length,
                  },
                ],
                content: {
                  ...doc.content,
                  customSections: {
                    ...doc.content.customSections,
                    [customId]: {
                      id: customId,
                      title,
                      items: [],
                    },
                  },
                },
              };
            },
            set
          )
        );
        return createdId;
      },

      removeSection: (sectionId) =>
        set((state) =>
          withUpdatedDoc(
            state,
            (doc) => {
              const target = doc.sections.find((s) => s.id === sectionId);
              if (!target || target.type === 'contact') return doc;
              const nextCustom = { ...doc.content.customSections };
              if (target.type === 'custom') {
                delete nextCustom[sectionId];
              }
              return {
                ...doc,
                sections: doc.sections
                  .filter((s) => s.id !== sectionId)
                  .map((s, idx) => ({ ...s, order: idx })),
                content: {
                  ...doc.content,
                  customSections: nextCustom,
                },
              };
            },
            set
          )
        ),

      replaceResume: (doc) =>
        set((state) =>
          withUpdatedDoc(state, () => structuredClone(doc), set)
        ),
    }),
    {
      limit: 60,
      partialize: (state) => ({ resume: state.resume }),
      equality: (past, current) => past.resume === current.resume,
    }
  )
);
