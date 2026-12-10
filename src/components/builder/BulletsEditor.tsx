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
import { GripVertical, PenLine, Plus, Trash2 } from 'lucide-react';
import type { ResumeBullet } from '@/types/resume';
import { RichInlineInput } from '@/components/builder/RichInlineInput';
import { InlineLintStrip } from '@/components/diagnostics/InlineLintStrip';
import { BulletRewriterDialog } from '@/components/suggestions/BulletRewriterDialog';
import { Button } from '@/components/ui/button';
import { createId } from '@/lib/utils';
import {
  countStartingVerbs,
  countWords,
  extractStartingVerb,
  lintBulletText,
} from '@/lib/ats/weak-phrase-linter';

interface SortableBulletRowProps {
  bullet: ResumeBullet;
  index: number;
  repeatedVerbCount: number;
  onChange: (text: string) => void;
  onOpenRewriter: () => void;
  onRemove: () => void;
}

function SortableBulletRow({
  bullet,
  index,
  repeatedVerbCount,
  onChange,
  onOpenRewriter,
  onRemove,
}: SortableBulletRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: bullet.id });

  const findings = React.useMemo(
    () =>
      lintBulletText(bullet.text, {
        checkMetric: true,
        checkLength: true,
        repeatedVerbCount,
      }),
    [bullet.text, repeatedVerbCount]
  );
  const wordCount = React.useMemo(() => countWords(bullet.text), [bullet.text]);

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-start gap-1.5 ${isDragging ? 'opacity-60' : ''}`}
    >
      <button
        type="button"
        aria-label={`Drag to reorder bullet ${index + 1}`}
        className="mt-2 inline-flex h-9 w-7 shrink-0 items-center justify-center rounded-sm text-[var(--rf-ink-faint)] hover:text-[var(--rf-ink)] cursor-grab active:cursor-grabbing"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-4 w-4" strokeWidth={1.5} />
      </button>

      <div className="flex-1 min-w-0">
        <RichInlineInput
          value={bullet.text}
          onChange={onChange}
          placeholder="Action verb + what you built or improved + measurable result"
          ariaLabel={`Bullet ${index + 1}`}
        />
        <InlineLintStrip findings={findings} wordCount={wordCount} />
      </div>

      <div className="mt-2 flex items-center gap-0.5 shrink-0">
        <button
          type="button"
          onClick={onOpenRewriter}
          title="Rewrite bullet with metric prompts"
          aria-label={`Rewrite bullet ${index + 1}`}
          className="inline-flex h-9 w-9 items-center justify-center rounded-sm text-[var(--rf-ink-muted)] hover:bg-[var(--rf-accent-tint)] hover:text-[var(--rf-accent)] cursor-pointer"
        >
          <PenLine className="h-3.5 w-3.5" strokeWidth={1.5} />
        </button>
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Delete bullet ${index + 1}`}
          className="inline-flex h-9 w-9 items-center justify-center rounded-sm text-[var(--rf-ink-faint)] hover:bg-[var(--rf-fail-bg)] hover:text-[var(--rf-fail)] cursor-pointer"
        >
          <Trash2 className="h-4 w-4" strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}

interface BulletsEditorProps {
  bullets: ResumeBullet[];
  onChange: (next: ResumeBullet[]) => void;
  label?: string;
}

export function BulletsEditor({
  bullets,
  onChange,
  label = 'Impact bullets',
}: BulletsEditorProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const [rewritingBulletId, setRewritingBulletId] = React.useState<string | null>(
    null
  );

  const rewritingBullet = bullets.find((b) => b.id === rewritingBulletId) ?? null;

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = bullets.findIndex((b) => b.id === active.id);
    const newIndex = bullets.findIndex((b) => b.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    onChange(arrayMove(bullets, oldIndex, newIndex));
  };

  const verbCounts = React.useMemo(
    () => countStartingVerbs(bullets.map((b) => b.text)),
    [bullets]
  );

  const addBullet = () => {
    onChange([...bullets, { id: createId('bul'), text: '' }]);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-[var(--rf-ink-muted)]">
          {label}
        </span>
        <Button type="button" variant="outline" size="sm" onClick={addBullet}>
          <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>Add bullet</span>
        </Button>
      </div>

      {bullets.length > 0 ? (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={bullets.map((b) => b.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-2">
              {bullets.map((bullet, idx) => {
                const startVerb = extractStartingVerb(bullet.text);
                const repeatedVerbCount = startVerb
                  ? (verbCounts.get(startVerb) ?? 0)
                  : 0;
                return (
                  <SortableBulletRow
                    key={bullet.id}
                    bullet={bullet}
                    index={idx}
                    repeatedVerbCount={repeatedVerbCount}
                    onChange={(nextText) =>
                      onChange(
                        bullets.map((b) =>
                          b.id === bullet.id ? { ...b, text: nextText } : b
                        )
                      )
                    }
                    onOpenRewriter={() => setRewritingBulletId(bullet.id)}
                    onRemove={() =>
                      onChange(bullets.filter((b) => b.id !== bullet.id))
                    }
                  />
                );
              })}
            </div>
          </SortableContext>
        </DndContext>
      ) : (
        <p className="rounded-md border border-dashed border-[var(--rf-border)] px-3 py-2 text-xs text-[var(--rf-ink-faint)]">
          No bullets yet. Add concise bullet points highlighting actions and results.
        </p>
      )}

      {rewritingBullet ? (
        <BulletRewriterDialog
          open={rewritingBullet !== null}
          onClose={() => setRewritingBulletId(null)}
          bulletText={rewritingBullet.text}
          onAccept={(nextText) =>
            onChange(
              bullets.map((b) =>
                b.id === rewritingBullet.id ? { ...b, text: nextText } : b
              )
            )
          }
        />
      ) : null}
    </div>
  );
}
