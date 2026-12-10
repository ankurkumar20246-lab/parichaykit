import { ShieldCheck } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10 space-y-6">
      <div className="space-y-2 border-b border-[var(--rf-border)] pb-5">
        <div className="inline-flex items-center gap-2 text-xs font-medium text-[var(--rf-pass)]">
          <ShieldCheck className="h-4 w-4" strokeWidth={1.5} />
          <span>Local-First Privacy Architecture</span>
        </div>
        <h1 className="font-serif text-3xl font-semibold text-[var(--rf-ink)]">
          Your data stays on your device.
        </h1>
        <p className="text-sm text-[var(--rf-ink-muted)]">
          Plain-language summary of how ResumeForge stores and protects your career documents.
        </p>
      </div>

      <Card>
        <CardContent className="space-y-4 text-sm leading-relaxed text-[var(--rf-ink-muted)]">
          <div>
            <h2 className="font-serif text-base font-semibold text-[var(--rf-ink)] mb-1">
              1. Zero Accounts, Zero Tracking Cookies
            </h2>
            <p>
              ResumeForge requires no signup, no email address, and no cloud profile. There are zero analytics trackers or advertising cookies.
            </p>
          </div>
          <div>
            <h2 className="font-serif text-base font-semibold text-[var(--rf-ink)] mb-1">
              2. Stored Locally in Browser IndexedDB
            </h2>
            <p>
              Every resume you create is saved automatically to your browser&apos;s IndexedDB. You can export a full JSON backup anytime for safekeeping or moving to another device.
            </p>
          </div>
          <div>
            <h2 className="font-serif text-base font-semibold text-[var(--rf-ink)] mb-1">
              3. One-Click Complete Wipe
            </h2>
            <p>
              Use &ldquo;Delete all my data&rdquo; on the My Resumes page to erase every saved resume and setting from this browser immediately.
            </p>
          </div>
        </CardContent>
      </Card>

      <div>
        <Link href="/resumes">
          <Button variant="outline">Manage local backups in My Resumes</Button>
        </Link>
      </div>
    </div>
  );
}
