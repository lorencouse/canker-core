'use client';

import { useState } from 'react';
import Image from 'next/image';
import { CalendarDays, LockKeyhole, Ruler } from 'lucide-react';
import PushScreen from '@/components/shell/PushScreen';
import { useActionSheet } from '@/components/ui/action-sheet';
import { toast } from '@/components/ui/Toasts/use-toast';
import { shareTextFile } from '@/utils/native';
import {
  BackToSettings,
  Group,
  ButtonRow,
  Tile
} from '../components/grouped-list';

export default function ExportHistory() {
  const actions = useActionSheet();
  const [busy, setBusy] = useState<string | null>(null);
  const exportData = async (file: string) => {
    if (
      (await actions.ask(
        'Export ' + file.toLowerCase() + '?',
        [{ title: 'Save CSV' }],
        'This file may contain private notes. Choose a safe place to save it.'
      )) !== 0
    )
      return;
    setBusy(file);
    try {
      const res = await fetch(
        file === 'Daily logs' ? '/api/export?file=days' : '/api/export',
        { credentials: 'same-origin' }
      );
      if (!res.ok) throw new Error(String(res.status));
      const text = await res.text();
      const name =
        /filename="([^"]+)"/.exec(
          res.headers.get('content-disposition') ?? ''
        )?.[1] ?? 'canker-core.csv';
      // The share sheet in the app; a download everywhere else, and in an
      // app built before the Share plugin was added.
      if (await shareTextFile(name, text, 'Canker Core data')) return;
      const url = URL.createObjectURL(new Blob([text], { type: 'text/csv' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      document.body.append(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      toast({ variant: 'destructive', title: 'Could not export. Try again.' });
    } finally {
      setBusy(null);
    }
  };

  return (
    <PushScreen>
      <BackToSettings />
      <div className="mb-6 text-center">
        <Image
          src="/images/kanko/kanko-journal.webp"
          width={148}
          height={148}
          alt=""
          unoptimized
          className="mx-auto"
        />
        <h1 className="font-display text-3xl font-extrabold">Export history</h1>
        <p className="mx-auto mt-2 max-w-xs text-muted-foreground">
          Save both CSV files to keep a copy of your journal.
        </p>
      </div>
      <h2 className="mb-3 text-subhead">Choose a file</h2>
      <Group>
        {[
          {
            name: 'Readings',
            icon: Ruler,
            detail: 'Location, size, pain and notes'
          },
          {
            name: 'Daily logs',
            icon: CalendarDays,
            detail: 'Check-ins, triggers, treatments, sleep and stress'
          }
        ].map(({ name, icon, detail }) => (
          <ButtonRow
            key={name}
            className="py-1"
            lead={<Tile icon={icon} />}
            label={busy === name ? 'Preparing…' : name}
            sub={<span className="block whitespace-normal">{detail}</span>}
            chevron
            disabled={!!busy}
            onClick={() => void exportData(name)}
          />
        ))}
      </Group>
      <p className="my-5 flex items-center gap-3 text-sm text-muted-foreground">
        <Tile icon={LockKeyhole} />
        Both files can contain private notes. Photos stay on the device where
        you took them.
      </p>
      <button
        className="focus-ring min-h-11 w-full text-sm font-bold text-primary"
        onClick={() =>
          void actions.ask(
            'Before deleting your account',
            [{ title: 'Got it' }],
            'Save both files first. Deletion permanently removes your journal. Clear photos separately on any other devices.'
          )
        }
      >
        Before deleting your account
      </button>
      {actions.sheet}
    </PushScreen>
  );
}
