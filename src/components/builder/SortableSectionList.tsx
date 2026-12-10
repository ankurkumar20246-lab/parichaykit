'use client';

import * as React from 'react';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Check,
  Eye,
  EyeOff,
  GripVertical,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  RESUME_SECTION_TYPES,
  type ResumeSectionMeta,
  type ResumeSectionType,
} from '@/types/resume';
import { DEFAULT_SECTION_TITLES } from '@/lib/presets/samples';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface SortableSectionRowProps {
  section: ResumeSectionMeta;
  isActive: boolean;
  onSelect: () => void;
  onToggleVisibility: () => void;
  onRename: (nextTitle: string) => void;
  onRemove: () => void;
}

function SortableSectionRow({
  section,
  isActive,
  onSelect,
  onToggleVisibility,
  onRename,
  onRemove,
}: SortableSectionRowProps) {
  const [editingTitle, setEditingTitle] = React.useState(false);
  const [draftTitle, setDraftTitle] = React.useState(section.title);

  const isContact = section.type === 'contact';
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section.id, disabled: isContact });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  React.useEffect(() => {
    setDraftTitle(section.title);
  }, [section.title]);

  const commitRename = () => {
    const trimmed = draftTitle.trim();
    if (trimmed) {
      onRename(trimmed);
    } else {
      setDraftTitle(section.title);
    }
    setEditingTitle(false);
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'group flex items-center gap-1.5 rounded-md border px-2 py-1.5 transition-colors',
        isActive
          ? 'border-[var(--rf-accent)] bg-[var(--rf-accent-tint)]/60'
          : 'border-[var(--rf-border)] bg-[var(--rf-surface)] hover:border-[var(--rf-border-strong)]',
        isDragging ? 'opacity-60 z-20' : '',
        !section.visible ? 'opacity-60' : ''
      )}
    >
      <button
        type="button"
        disabled={isContact}
        aria-label={isContact ? 'Contact pinned at top' : `Drag to reorder ${section.title}`}
        className={cn(
          'inline-flex h-9 w-7 shrink-0 items-center justify-center rounded-sm text-[var(--rf-ink-faint)]',
          isContact
            ? 'opacity-30 cursor-not-allowed'
            : 'cursor-grab active:cursor-grabbing hover:text-[var(--rf-ink)]'
        )}
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-4 w-4" strokeWidth={1.5} />
      </button>

      {editingTitle ? (
        <div className="flex flex-1 items-center gap-1">
          <Input
            value={draftTitle}
            onChange={(e) => setDraftTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitRename();
              if (e.key === 'Escape') {
                setDraftTitle(section.title);
                setEditingTitle(false);
              }
            }}
            className="min-h-8 h-8 text-xs"
            autoFocus
          />
          <button
            type="button"
            onClick={commitRename}
            aria-label="Save heading"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-[var(--rf-accent)] text-[var(--rf-accent-ink)] cursor-pointer"
          >
            <Check className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={onSelect}
          className="flex-1 min-h-9 text-start text-sm font-medium text-[var(--rf-ink)] truncate px-1 cursor-pointer"
        >
          {section.title}
        </button>
      )}

      {!isContact && !editingTitle ? (
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={() => setEditingTitle(true)}
            title="Rename section heading"
            aria-label={`Rename ${section.title}`}
            className="inline-flex h-9 w-8 items-center justify-center rounded-sm text-[var(--rf-ink-faint)] hover:bg-[var(--rf-surface-subtle)] hover:text-[var(--rf-ink)] cursor-pointer"
          >
            <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={onToggleVisibility}
            title={section.visible ? 'Hide section' : 'Show section'}
            aria-label={section.visible ? `Hide ${section.title}` : `Show ${section.title}`}
            className="inline-flex h-9 w-8 items-center justify-center rounded-sm text-[var(--rf-ink-faint)] hover:bg-[var(--rf-surface-subtle)] hover:text-[var(--rf-ink)] cursor-pointer"
          >
            {section.visible ? (
              <Eye className="h-3.5 w-3.5" strokeWidth={1.5} />
            ) : (
              <EyeOff className="h-3.5 w-3.5" strokeWidth={1.5} />
            )}
          </button>
          <button
            type="button"
            onClick={onRemove}
            title="Remove section"
            aria-label={`Remove ${section.title}`}
            className="inline-flex h-9 w-8 items-center justify-center rounded-sm text-[var(--rf-ink-faint)] hover:bg-[var(--rf-fail-bg)] hover:text-[var(--rf-fail)] cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        </div>
      ) : null}
    </div>
  );
}

interface SortableSectionListProps {
  sections: ResumeSectionMeta[];
  activeSectionId: string;
  onSelectSection: (id: string) => void;
  onReorder: (orderedIds: string[]) => void;
  onToggleVisibility: (id: string) => void;
  onRename: (id: string, title: string) => void;
  onRemove: (id: string) => void;
  onAddSection: (type: ResumeSectionType, customTitle?: string) => void;
}

export function SortableSectionList({
  sections,
  activeSectionId,
  onSelectSection,
  onReorder,
  onToggleVisibility,
  onRename,
  onRemove,
  onAddSection,
}: SortableSectionListProps) {
  const [showAddPicker, setShowAddPicker] = React.useState(false);
  const [customTitle, setCustomTitle] = React.useState('');

  const sorted = React.useMemo(
    () => [...sections].sort((a, b) => a.order - b.order),
    [sections]
  );

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = sorted.findIndex((s) => s.id === active.id);
    const newIndex = sorted.findIndex((s) => s.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;

    // Keep contact pinned at index 0
    if (sorted[newIndex]?.type === 'contact') return;

    const moved = arrayMove(sorted, oldIndex, newIndex).map((s) => s.id);
    onReorder(moved);
  };

  const existingTypes = new Set(sections.map((s) => s.type));
  const availableStandardTypes = RESUME_SECTION_TYPES.filter(
    (t) => t !== 'contact' && t !== 'custom' && !existingTypes.has(t)
  );

  return (
    <div className="space-y-3">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={sorted.map((s) => s.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-1.5">
            {sorted.map((section) => (
              <SortableSectionRow
                key={section.id}
                section={section}
                isActive={section.id === activeSectionId}
                onSelect={() => onSelectSection(section.id)}
                onToggleVisibility={() => onToggleVisibility(section.id)}
                onRename={(next) => onRename(section.id, next)}
                onRemove={() => onRemove(section.id)}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <div className="pt-1">
        <Button
          variant="outline"
          size="sm"
          className="w-full"
          onClick={() => setShowAddPicker((prev) => !prev)}
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>Add section</span>
        </Button>

        {showAddPicker ? (
          <div className="mt-2 rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface-subtle)] p-3 space-y-3">
            {availableStandardTypes.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {availableStandardTypes.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => {
                      onAddSection(type);
                      setShowAddPicker(false);
                    }}
                    className="min-h-9 rounded-sm border border-[var(--rf-border)] bg-[var(--rf-surface)] px-2.5 py-1 text-xs font-medium text-[var(--rf-ink)] hover:border-[var(--rf-accent)] hover:text-[var(--rf-accent)] cursor-pointer transition-colors"
                  >
                    + {DEFAULT_SECTION_TITLES[type]}
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[var(--rf-ink-muted)]">
                All standard ATS sections are already included.
              </p>
            )}

            <div className="flex items-center gap-2 border-t border-[var(--rf-border)] pt-2.5">
              <Input
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="Custom section title (e.g. Patents)"
                className="min-h-9 h-9 text-xs bg-[var(--rf-surface)]"
              />
              <Button
                size="sm"
                onClick={() => {
                  onAddSection('custom', customTitle || 'Additional Information');
                  setCustomTitle('');
                  setShowAddPicker(false);
                }}
              >
                Add
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
