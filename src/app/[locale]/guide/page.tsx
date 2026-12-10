import { Card, CardContent } from '@/components/ui/card';
import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';

export default function GuidePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10 space-y-6">
      <div className="space-y-2 border-b border-[var(--rf-border)] pb-5">
        <h1 className="font-serif text-3xl font-semibold text-[var(--rf-ink)]">
          ATS Formatting Guide
        </h1>
        <p className="text-sm text-[var(--rf-ink-muted)]">
          Practical standards that keep automated applicant tracking systems and human recruiters reading your resume cleanly.
        </p>
      </div>

      <Card>
        <CardContent className="space-y-4 text-sm leading-relaxed text-[var(--rf-ink-muted)]">
          <div>
            <h2 className="font-serif text-base font-semibold text-[var(--rf-ink)] mb-1">
              Single-column hierarchy wins
            </h2>
            <p>
              Multi-column tables, decorative progress bars, and text inside images often scramble reading order during automated extraction. All Phase 1 ResumeForge templates use single-column flow with standard headings.
            </p>
          </div>
          <div>
            <h2 className="font-serif text-base font-semibold text-[var(--rf-ink)] mb-1">
              Restricted safe formatting
            </h2>
            <p>
              Use clear bold and italic emphasis plus standard round or hyphen bullets. Avoid custom symbols or emojis inside experience bullets.
            </p>
          </div>
          <div>
            <h2 className="font-serif text-base font-semibold text-[var(--rf-ink)] mb-1">
              Calibrated page length
            </h2>
            <p>
              Aim for 1 page for early-career roles (use the dashed &ldquo;Page 1 ends here&rdquo; guide in the live preview) and 1–2 pages for senior, academic, or European/UK CVs.
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Link href="/templates">
          <Button>Browse ATS Templates</Button>
        </Link>
        <Link href="/resumes">
          <Button variant="outline">Open My Resumes</Button>
        </Link>
      </div>
    </div>
  );
}
