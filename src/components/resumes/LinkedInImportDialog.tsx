'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { Dialog } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { parseLinkedInTextToResume } from '@/lib/parsers/linkedin-text';
import { saveResumeToDb } from '@/lib/db/dexie';

interface LinkedInImportDialogProps {
  open: boolean;
  onClose: () => void;
}

export function LinkedInImportDialog({
  open,
  onClose,
}: LinkedInImportDialogProps) {
  const t = useTranslations('LinkedInModal');
  const tc = useTranslations('Common');
  const router = useRouter();

  const [rawText, setRawText] = React.useState('');
  const [error, setError] = React.useState('');
  const [busy, setBusy] = React.useState(false);

  const handleImport = async () => {
    if (!rawText.trim()) {
      setError(t('emptyError'));
      return;
    }
    setError('');
    setBusy(true);
    try {
      const doc = parseLinkedInTextToResume(rawText);
      await saveResumeToDb(doc);
      onClose();
      router.push(`/builder/${doc.id}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t('title')}
      description={t('subtitle')}
    >
      <div className="space-y-4">
        <Textarea
          rows={9}
          value={rawText}
          onChange={(e) => {
            setRawText(e.target.value);
            if (error) setError('');
          }}
          placeholder={t('placeholder')}
        />
        {error ? (
          <p className="text-xs font-medium text-[var(--rf-fail)]">{error}</p>
        ) : null}

        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            {tc('cancel')}
          </Button>
          <Button onClick={handleImport} disabled={busy}>
            {busy ? tc('loading') : t('createAction')}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
