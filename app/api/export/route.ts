import { headers } from 'next/headers';

import { auth } from '@/lib/auth';
import { dailyCsv } from '@/utils/export-days';
import { getDayLogs, getAllCheckIns, getSores } from '@/lib/queries';
import { csvCell } from '@/utils/csv';

/**
 * The signed-in user's readings as CSV, one row per reading.
 *
 * Flattened rather than one row per sore, because the parallel arrays a
 * sore stores are not something a spreadsheet can chart. Dates are kept as
 * the ISO strings that were recorded, so the time zone is explicit.
 */
export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user)
    return new Response('Sign in to export.', { status: 401 });

  const stamp = new Date().toISOString().slice(0, 10);
  if (new URL(request.url).searchParams.get('file') === 'days') {
    const [logs, checks] = await Promise.all([
      getDayLogs(session.user.id),
      getAllCheckIns(session.user.id)
    ]);
    return download(dailyCsv(logs, checks), `canker-core-days-${stamp}.csv`);
  }

  const sores = await getSores(session.user.id);

  const rows: string[][] = [
    [
      'sore_id',
      'view',
      'location',
      'x_percent',
      'y_percent',
      'first_marked',
      'recorded_at',
      'size_mm',
      'pain_1_to_10',
      'note',
      'healed_at'
    ]
  ];
  for (const sore of sores) {
    for (const r of sore.readings) {
      rows.push([
        sore.id,
        sore.view,
        sore.zone,
        sore.x?.toFixed(2) ?? '',
        sore.y?.toFixed(2) ?? '',
        sore.created_at,
        r.recorded_at,
        String(r.size),
        String(r.pain),
        r.note ?? '',
        sore.healed_at ?? ''
      ]);
    }
  }

  const csv = rows.map((r) => r.map(csvCell).join(',')).join('\r\n') + '\r\n';
  return download(csv, `canker-core-${stamp}.csv`);
}

function download(csv: string, filename: string) {
  return new Response(csv, {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="${filename}"`,
      'cache-control': 'no-store'
    }
  });
}
