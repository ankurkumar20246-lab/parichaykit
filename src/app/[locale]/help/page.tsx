import { Card, CardContent } from '@/components/ui/card';
import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';

export default function HelpPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10 space-y-6">
      <div className="space-y-2 border-b border-[var(--rf-border)] pb-5">
        <h1 className="font-serif text-3xl font-semibold text-[var(--rf-ink)]">
          Help & Keyboard Shortcuts
        </h1>
        <p className="text-sm text-[var(--rf-ink-muted)]">
          Quick answers for working offline, backing up your resumes, and exporting clean PDFs.
        </p>
      </div>

      <Card>
        <CardContent className="space-y-4 text-sm leading-relaxed text-[var(--rf-ink-muted)]">
          <div>
            <h2 className="font-serif text-base font-semibold text-[var(--rf-ink)] mb-1">
              Keyboard shortcuts inside the Builder
            </h2>
            <ul className="list-disc ps-5 space-y-1">
              <li>
                <code className="font-mono text-xs text-[var(--rf-ink)]">Ctrl + Z</code>{' '}
                (or <code className="font-mono text-xs text-[var(--rf-ink)]">Cmd + Z</code>): Undo last edit or section reorder
              </li>
              <li>
                <code className="font-mono text-xs text-[var(--rf-ink)]">Ctrl + Y</code>{' '}
                (or <code className="font-mono text-xs text-[var(--rf-ink)]">Cmd + Shift + Z</code>): Redo
              </li>
            </ul>
          </div>
          <div>
            <h2 className="font-serif text-base font-semibold text-[var(--rf-ink)] mb-1">
              Clean PDF printing tips
            </h2>
            <p>
              When clicking <strong>Export PDF</strong>, choose &ldquo;Save as PDF&rdquo; in your browser print dialog and disable &ldquo;Headers and footers&rdquo; so URLs and timestamps do not print on page edges.
            </p>
          </div>
        </CardContent>
      </Card>

      <div>
        <Link href="/resumes">
          <Button variant="outline">Back to My Resumes</Button>
        </Link>
      </div>
    </div>
  );
}
