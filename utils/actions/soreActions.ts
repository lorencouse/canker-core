'use server';

import { revalidatePath } from 'next/cache';
import type { PoolClient } from 'pg';

import { pool, transaction } from '@/lib/db/pool';
import {
  NOT_SIGNED_IN,
  requireUserId,
  type ActionResult
} from '@/utils/actions/session';
import type { DayLog, Sore } from '@/types';
import {
  TREATMENTS,
  TRIGGERS,
  buildSaveDayLogSql,
  isDayKey,
  pickKnown
} from '@/utils/day-log';
import { parseSores, sameDayReading } from '@/utils/sore-payload';
import { isTimeZone } from '@/utils/days';

/**
 * Sore and day-log mutations.
 *
 * There is no row-level security, so ownership is enforced here: the user id
 * always comes from the session, and every write is scoped by `user_id` so a
 * guessed id cannot touch someone else's row.
 *
 * Every action reports its outcome. The caller has already updated the screen
 * optimistically, so a swallowed failure would leave the map showing a state
 * the database never received.
 */

function revalidate() {
  revalidatePath('/my-sores');
  revalidatePath('/insights');
  revalidatePath('/today');
}

const clamp = (n: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, n));

/** Thrown inside the transaction so a refused sore rolls back the whole save. */
class SameDayReading extends Error {}

class Conflict extends Error {}
const conflict = {
  ok: false,
  error:
    'This sore changed elsewhere. Your changes weren’t saved. Copy your note before reloading.'
} as const;

/** Every reading mutation also updates its parent in the same transaction.
 * Comparing xmin in the UPDATE locks the row and rechecks after a racing writer.
 * Never fall back to INSERT when a previously loaded row is gone. */
async function writeSore(
  client: PoolClient,
  userId: string,
  sore: Sore,
  timeZone: string
) {
  if (sore.revision === undefined) throw new Conflict();
  const values = [
    sore.id,
    userId,
    sore.view,
    sore.x,
    sore.y,
    sore.zone.slice(0, 60)
  ];
  const result =
    sore.revision === null
      ? await client.query<{ revision: string }>(
          `insert into sores (id,user_id,view,x,y,zone,created_at,healed_at)
         values ($1,$2,$3,$4,$5,$6,$7,$8) on conflict do nothing
         returning xmin::text as revision`,
          [...values, sore.created_at, sore.healed_at]
        )
      : await client.query<{ revision: string }>(
          `update sores set view=$3, x=$4, y=$5, zone=$6
         where id=$1 and user_id=$2 and xmin::text=$7
         returning xmin::text as revision`,
          [...values, sore.revision]
        );
  if (!result.rowCount) throw new Conflict();

  const { rows: stored } = await client.query<{
    id: string;
    recorded_at: string;
  }>(
    `select id, to_jsonb(recorded_at) #>> '{}' as recorded_at from readings where sore_id = $1`,
    [sore.id]
  );
  const clash = sameDayReading(
    sore.readings,
    new Map(stored.map((r) => [r.id, r.recorded_at])),
    timeZone
  );
  if (clash) throw new SameDayReading(`sore ${sore.id} reading ${clash.id}`);

  // There is no remove-reading operation. A partial list must never imply one.
  const incoming = new Set(sore.readings.map((r) => r.id));
  if (
    incoming.size !== sore.readings.length ||
    stored.some((r) => !incoming.has(r.id))
  )
    throw new Conflict();
  for (const r of sore.readings) {
    const reading = await client.query(
      `insert into readings (id, sore_id, recorded_at, size, pain, note)
       values ($1, $2, $3, $4, $5, $6)
       on conflict (id) do update set
         recorded_at = excluded.recorded_at,
         size        = excluded.size,
         pain        = excluded.pain,
         note        = excluded.note
       where readings.sore_id = $2`,
      [
        r.id,
        sore.id,
        r.recorded_at,
        clamp(Number(r.size) || 1, 0.5, 50),
        clamp(Math.round(Number(r.pain) || 1), 1, 10),
        r.note ? String(r.note).slice(0, 500) : null
      ]
    );
    if (!reading.rowCount) throw new Conflict();
  }
  return result.rows[0].revision;
}

/**
 * Save sores and their readings. `timeZone` is the device's IANA zone, which
 * the server needs to hold the one-reading-per-local-day rule.
 *
 * The payload is typed for callers but parsed as untrusted: a server action
 * can be called with anything.
 */
export async function upsertSores(
  input: Sore[],
  timeZone: string
): Promise<ActionResult> {
  const parsed = parseSores(input);
  if (!parsed.ok) {
    console.error('Refused sore payload:', parsed.error);
    return {
      ok: false,
      error: 'Some of these changes could not be saved. Reload and try again.'
    };
  }
  if (!isTimeZone(timeZone)) {
    console.error('Refused sore payload: unknown time zone', timeZone);
    return {
      ok: false,
      error: 'Could not tell which day it is for you. Reload and try again.'
    };
  }
  const sores = parsed.sores;
  if (sores.length === 0) return { ok: true };

  const userId = await requireUserId();
  if (!userId) return NOT_SIGNED_IN;

  const revisions: Record<string, string> = Object.create(null);
  try {
    await transaction(async (client) => {
      for (const sore of sores)
        revisions[sore.id] = await writeSore(client, userId, sore, timeZone);
    });
  } catch (error) {
    if (error instanceof Conflict) {
      const reading = sores[0].readings.at(-1);
      if (sores.length !== 1 || !reading) return conflict;
      const { rows } = await pool.query<{ note: string | null }>(
        `select r.note from readings r join sores s on s.id=r.sore_id
         where s.user_id=$1 and s.id=$2
           and (r.recorded_at at time zone $3)::date=($4::timestamptz at time zone $3)::date
         order by r.recorded_at desc limit 1`,
        [userId, sores[0].id, timeZone, reading.recorded_at]
      );
      return { ...conflict, latestNote: rows[0]?.note ?? null };
    }
    if (error instanceof SameDayReading) {
      console.error('Refused second reading on one day:', error.message);
      return {
        ok: false,
        error: 'A sore can have only one reading a day. Reload and try again.'
      };
    }
    console.error('Error upserting sores:', error);
    return { ok: false, error: 'Could not save your changes. Try again.' };
  }

  revalidate();
  return { ok: true, ownerId: userId, revisions: { ...revisions } };
}

/** Mark a sore healed (an ISO timestamp) or reopen it (null). */
export async function setSoreHealed(
  soreId: string,
  healedAt: string | null,
  revision: Sore['revision']
): Promise<ActionResult> {
  const userId = await requireUserId();
  if (!userId) return NOT_SIGNED_IN;

  try {
    const result = await pool.query(
      'update sores set healed_at = $1 where id = $2 and user_id = $3 and xmin::text=$4 returning xmin::text as revision',
      [healedAt, soreId, userId, revision]
    );
    if (!result.rowCount) return conflict;
    revalidate();
    return { ok: true, revisions: { [soreId]: result.rows[0].revision } };
  } catch (error) {
    console.error('Error updating healed state:', error);
    return { ok: false, error: 'Could not update the sore. Try again.' };
  }
}

export async function deleteSore(
  soreId: string,
  revision: Sore['revision']
): Promise<ActionResult> {
  const userId = await requireUserId();
  if (!userId) return NOT_SIGNED_IN;

  try {
    const result = await pool.query(
      'delete from sores where id = $1 and user_id = $2 and xmin::text=$3',
      [soreId, userId, revision]
    );
    if (!result.rowCount) return conflict;
  } catch (error) {
    console.error('Error deleting sore:', error);
    return { ok: false, error: 'Could not delete the sore. Try again.' };
  }

  revalidate();
  return { ok: true };
}

/**
 * Save the form's part of one day's log: triggers, treatments and note. Saving
 * is an explicit answer to both check-in questions, so an empty form is kept as
 * a "clean day" row rather than deleted; the answered flags are data. Sleep and
 * stress are never written here (see `buildSaveDayLogSql`).
 */
export async function saveDayLog(log: DayLog): Promise<ActionResult> {
  const userId = await requireUserId();
  if (!userId) return NOT_SIGNED_IN;

  if (!isDayKey(log.day)) {
    return { ok: false, error: 'That is not a valid day.' };
  }
  const triggers = pickKnown(log.triggers, TRIGGERS);
  const treatments = pickKnown(log.treatments, TREATMENTS);
  const note = log.note?.trim() ? log.note.trim().slice(0, 1000) : null;

  try {
    await pool.query(buildSaveDayLogSql(), [
      userId,
      log.day,
      triggers,
      treatments,
      note
    ]);
  } catch (error) {
    console.error('Error saving day log:', error);
    return { ok: false, error: 'Could not save today’s log. Try again.' };
  }

  revalidate();
  return { ok: true };
}
