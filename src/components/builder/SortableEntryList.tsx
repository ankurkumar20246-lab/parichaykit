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
import { ChevronDown, ChevronUp, GripVertical, Trash2 } from 'lucide-react';

interface SortableEntryCardProps {
  id: string;
  title: string;
  subtitle?: string;
  onRemove: () => void;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

function SortableEntryCard({
  id,
  title,
  subtitle,
  onRemove,
  defaultOpen = true,
  children,
}: SortableEntryCardProps) {
  const [open, setOpen] = React.useState(defaultOpen);
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface)] ${
        isDragging ? 'opacity-65 z-20' : ''
      }`}
    >
      <div className="flex items-center gap-1.5 border-b border-[var(--rf-border)] bg-[var(--rf-surface-subtle)]/50 px-2.5 py-2">
        <button
          type="button"
          aria-label={`Drag to reorder ${title}`}
          className="inline-flex h-9 w-7 shrink-0 items-center justify-center rounded-sm text-[var(--rf-ink-faint)] hover:text-[var(--rf-ink)] cursor-grab active:cursor-grabbing"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-4 w-4" strokeWidth={1.5} />
        </button>

        <button
          type="button"
          onClick={() => setOpen((p) => !p)}
          className="flex flex-1 items-center justify-between gap-2 text-start min-h-9 px-1 cursor-pointer min-w-0"
        >
          <div className="min-w-0">
            <div className="truncate text-sm font-medium text-[var(--rf-ink)]">
              {title || 'Untitled entry'}
            </div>
            {subtitle ? (
              <div className="truncate text-xs text-[var(--rf-ink-muted)]">
                {subtitle}
              </div>
            ) : null}
          </div>
          {open ? (
            <ChevronUp className="h-4 w-4 shrink-0 text-[var(--rf-ink-faint)]" strokeWidth={1.5} />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0 text-[var(--rf-ink-faint)]" strokeWidth={1.5} />
          )}
        </button>

        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${title}`}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-sm text-[var(--rf-ink-faint)] hover:bg-[var(--rf-fail-bg)] hover:text-[var(--rf-fail)] cursor-pointer"
        >
          <Trash2 className="h-4 w-4" strokeWidth={1.5} />
        </button>
      </div>

      {open ? <div className="p-4 space-y-3">{children}</div> : null}
    </div>
  );
}

interface SortableEntryListProps<T extends { id: string }> {
  items: T[];
  onReorder: (nextItems: T[]) => void;
  onRemove: (id: string) => void;
  getTitle: (item: T) => string;
  getSubtitle?: (item: T) => string | undefined;
  renderItem: (item: T, index: number) => React.ReactNode;
  emptyText: string;
}

export function SortableEntryList<T extends { id: string }>({
  items,
  onReorder,
  onRemove,
  getTitle,
  getSubtitle,
  renderItem,
  emptyText,
}: SortableEntryListProps<T>) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = items.findIndex((i) => i.id === active.id);
    const newIndex = items.findIndex((i) => i.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    onReorder(arrayMove(items, oldIndex, newIndex));
  };

  if (items.length === 0) {
    return (
      <div className="rounded-md border border-dashed border-[var(--rf-border)] bg-[var(--rf-surface)] p-6 text-center text-sm text-[var(--rf-ink-muted)]">
        {emptyText}
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={items.map((i) => i.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="space-y-3">
          {items.map((item, idx) => (
            <SortableEntryCard
              key={item.id}
              id={item.id}
              title={getTitle(item)}
              subtitle={getSubtitle ? getSubtitle(item) : undefined}
              onRemove={() => onRemove(item.id)}
              defaultOpen={idx === 0}
            >
              {renderItem(item, idx)}
            </SortableEntryCard>
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
