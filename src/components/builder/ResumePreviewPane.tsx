'use client';

import * as React from 'react';
import { Eye, ScanText, ZoomIn, ZoomOut } from 'lucide-react';
import type { ResumeDocument } from '@/types/resume';
import type { RobotViewResult } from '@/lib/ats/robot-view';
import { buildRobotView } from '@/lib/ats/robot-view';
import { ResumeSheet } from '@/components/templates/ResumeRenderer';
import { RobotViewPanel } from '@/components/diagnostics/RobotViewPanel';

interface ResumePreviewPaneProps {
  resume: ResumeDocument;
  robotReport?: RobotViewResult;
}

type PreviewViewMode = 'paper' | 'robot';

export function ResumePreviewPane({ resume, robotReport }: ResumePreviewPaneProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const sheetMeasureRef = React.useRef<HTMLDivElement | null>(null);

  const [viewMode, setViewMode] = React.useState<PreviewViewMode>('paper');
  const [autoScale, setAutoScale] = React.useState(0.75);
  const [manualScale, setManualScale] = React.useState<number | null>(null);
  const [sheetHeightPx, setSheetHeightPx] = React.useState(1123);

  const pagePixelWidth = resume.formatting.paperSize === 'LETTER' ? 816 : 794;

  const computedRobot = React.useMemo(
    () => robotReport ?? buildRobotView(resume),
    [robotReport, resume]
  );

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateScale = () => {
      const available = Math.max(280, el.clientWidth - 32);
      const next = Math.min(1, Number((available / pagePixelWidth).toFixed(3)));
      setAutoScale(next);
    };

    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(el);
    return () => ro.disconnect();
  }, [pagePixelWidth, viewMode]);

  React.useEffect(() => {
    const el = sheetMeasureRef.current;
    if (!el) return;

    const updateHeight = () => {
      setSheetHeightPx(el.scrollHeight || 1123);
    };

    updateHeight();
    const ro = new ResizeObserver(updateHeight);
    ro.observe(el);
    return () => ro.disconnect();
  }, [resume, viewMode]);

  const effectiveScale = manualScale ?? autoScale;
  const warnCount = computedRobot.hazards.filter(
    (h) => h.severity === 'warn' || h.severity === 'fail'
  ).length;

  return (
    <div className="flex h-full flex-col bg-[var(--rf-surface-subtle)]">
      {/* Preview Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-[var(--rf-border)] bg-[var(--rf-surface)] px-4 py-2">
        <div className="inline-flex rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface-subtle)] p-0.5">
          <button
            type="button"
            onClick={() => setViewMode('paper')}
            className={`inline-flex min-h-8 items-center gap-1.5 rounded-sm px-2.5 text-xs font-medium transition-colors cursor-pointer ${
              viewMode === 'paper'
                ? 'bg-[var(--rf-surface)] text-[var(--rf-ink)] border border-[var(--rf-border)]'
                : 'text-[var(--rf-ink-muted)] hover:text-[var(--rf-ink)]'
            }`}
          >
            <Eye className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Paper Preview</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('robot')}
            className={`inline-flex min-h-8 items-center gap-1.5 rounded-sm px-2.5 text-xs font-medium transition-colors cursor-pointer ${
              viewMode === 'robot'
                ? 'bg-[var(--rf-surface)] text-[var(--rf-ink)] border border-[var(--rf-border)]'
                : 'text-[var(--rf-ink-muted)] hover:text-[var(--rf-ink)]'
            }`}
          >
            <ScanText className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>What the Robot Sees</span>
            {warnCount > 0 ? (
              <span className="rounded-sm bg-[var(--rf-warn-bg)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--rf-warn)]">
                {warnCount}
              </span>
            ) : null}
          </button>
        </div>

        {viewMode === 'paper' ? (
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline font-mono text-xs text-[var(--rf-ink-muted)]">
              {resume.formatting.paperSize === 'LETTER'
                ? 'US Letter (8.5 × 11 in)'
                : 'A4 (210 × 297 mm)'}
            </span>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() =>
                  setManualScale(
                    Math.max(0.45, Number((effectiveScale - 0.1).toFixed(2)))
                  )
                }
                aria-label="Zoom out preview"
                className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-[var(--rf-border)] text-[var(--rf-ink-muted)] hover:bg-[var(--rf-surface-subtle)] hover:text-[var(--rf-ink)] cursor-pointer"
              >
                <ZoomOut className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={() => setManualScale(null)}
                title="Reset to fit width"
                className="min-h-8 rounded-sm border border-[var(--rf-border)] px-2 text-xs font-mono text-[var(--rf-ink-muted)] hover:bg-[var(--rf-surface-subtle)] cursor-pointer"
              >
                {Math.round(effectiveScale * 100)}%
              </button>
              <button
                type="button"
                onClick={() =>
                  setManualScale(
                    Math.min(1.25, Number((effectiveScale + 0.1).toFixed(2)))
                  )
                }
                aria-label="Zoom in preview"
                className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-[var(--rf-border)] text-[var(--rf-ink-muted)] hover:bg-[var(--rf-surface-subtle)] hover:text-[var(--rf-ink)] cursor-pointer"
              >
                <ZoomIn className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {/* Robot View Panel (non-printable) */}
      {viewMode === 'robot' ? (
        <div className="no-print flex-1 overflow-y-auto">
          <RobotViewPanel report={computedRobot} />
        </div>
      ) : null}

      {/* Scaled Live Paper Stage (kept mounted with print:block so PDF print always works) */}
      <div
        ref={containerRef}
        className={`flex-1 overflow-auto p-4 sm:p-6 justify-center items-start ${
          viewMode === 'paper' ? 'flex' : 'hidden print:block'
        }`}
      >
        <div
          id="resume-print-wrapper"
          style={{
            width: `${pagePixelWidth * effectiveScale}px`,
            height: `${sheetHeightPx * effectiveScale}px`,
          }}
        >
          <div
            ref={sheetMeasureRef}
            className="origin-top-left"
            style={{
              width: `${pagePixelWidth}px`,
              transform: `scale(${effectiveScale})`,
            }}
          >
            <ResumeSheet
              resume={resume}
              isPrintTarget
              showPageBreakGuide={resume.formatting.showPageBreakGuide}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
