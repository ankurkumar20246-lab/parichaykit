import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';

export default function LocaleNotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center space-y-4">
      <h1 className="font-serif text-3xl font-semibold text-[var(--rf-ink)]">
        Page not found
      </h1>
      <p className="text-sm text-[var(--rf-ink-muted)]">
        The page you requested does not exist on this ResumeForge workspace.
      </p>
      <div className="flex justify-center gap-3 pt-2">
        <Link href="/">
          <Button>Return Home</Button>
        </Link>
        <Link href="/resumes">
          <Button variant="outline">My Resumes</Button>
        </Link>
      </div>
    </div>
  );
}
