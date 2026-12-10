import { Target } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';

export default function JobMatchStarterPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 py-12 space-y-6">
      <Card>
        <CardContent className="space-y-4">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[var(--rf-border)] bg-[var(--rf-surface-subtle)] text-[var(--rf-accent)]">
            <Target className="h-5 w-5" strokeWidth={1.5} />
          </div>
          <h1 className="font-serif text-2xl font-semibold text-[var(--rf-ink)]">
            Job Description Matcher (Phase 3)
          </h1>
          <p className="text-sm leading-relaxed text-[var(--rf-ink-muted)]">
            Transparent 0–100 ATS keyword matching (50% must-have, 20% nice-to-have, 15% completeness, 15% readability) with honest missing-metric prompts arrives in Phase 3 after deterministic diagnostics in Phase 2.
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            <Link href="/resumes">
              <Button>Build or Edit a Resume</Button>
            </Link>
            <Link href="/templates">
              <Button variant="outline">Browse Templates</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
