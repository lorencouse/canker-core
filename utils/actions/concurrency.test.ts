import { afterAll, beforeAll, expect, it, vi, describe } from 'vitest';
import type { Sore } from '@/types';

const actor = vi.hoisted(() => crypto.randomUUID());
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));
vi.mock('./session', () => ({ requireUserId: async () => actor }));

// Opt in with a disposable local database initialized from schema.sql.
const url = process.env.CANKER_TEST_DATABASE;
describe.runIf(url && new URL(url).hostname === '127.0.0.1')(
  'concurrent saves',
  () => {
    let pool: typeof import('@/lib/db/pool').pool;
    beforeAll(async () => {
      vi.stubEnv('DATABASE_URL', url!);
      vi.stubEnv('DATABASE_SSL', 'false');
      pool = (await import('@/lib/db/pool')).pool;
      await pool.query(
        'insert into "user" (id, name, email) values ($1,$1,$2)',
        [actor, actor + '@example.test']
      );
    });
    afterAll(async () => {
      if (pool) {
        await pool.query('delete from "user" where id=$1', [actor]);
        await pool.end();
      }
      vi.unstubAllEnvs();
    });

    it('rejects stale notes, stale healing, implicit removal and resurrection', async () => {
      const { upsertSores, setSoreHealed, deleteSore } = await import(
        './soreActions'
      );
      const id = crypto.randomUUID();
      const day = '2026-03-10T12:00:00Z';
      const reading = {
        id: crypto.randomUUID(),
        recorded_at: day,
        pain: 3,
        size: 3,
        note: null
      };
      const base: Sore = {
        id,
        revision: null,
        user_id: actor,
        created_at: day,
        healed_at: null,
        view: 'front',
        zone: 'Tongue',
        x: 45,
        y: 60,
        readings: [reading]
      };
      const create = await upsertSores([base], 'UTC');
      if (!create.ok) throw new Error(create.error);
      const revision = create.revisions![id];
      const writes = await Promise.all(
        ['one', 'two'].map((note) =>
          upsertSores(
            [{ ...base, revision, readings: [{ ...reading, note }] }],
            'UTC'
          )
        )
      );
      expect(writes.filter((r) => r.ok)).toHaveLength(1);
      expect(writes.find((r) => !r.ok)).toMatchObject({
        latestNote: writes[0].ok ? 'one' : 'two'
      });
      const winner = writes.find((r) => r.ok)!;
      let current = winner.revisions![id];
      expect(
        (await pool.query('select note from readings where sore_id=$1', [id]))
          .rows
      ).toEqual([{ note: writes[0].ok ? 'one' : 'two' }]);
      expect(
        (
          await upsertSores(
            [{ ...base, revision: current, readings: [] }],
            'UTC'
          )
        ).ok
      ).toBe(false);
      expect((await setSoreHealed(id, day, revision)).ok).toBe(false);
      const secondDay = '2026-03-11T12:00:00Z';
      const first = { ...reading, note: writes[0].ok ? 'one' : 'two' };
      const second = {
        ...reading,
        id: crypto.randomUUID(),
        recorded_at: secondDay
      };
      const appended = await upsertSores(
        [{ ...base, revision: current, readings: [first, second] }],
        'UTC'
      );
      if (!appended.ok) throw new Error(appended.error);
      expect(
        (await upsertSores([{ ...base, revision: current }], 'UTC')).ok
      ).toBe(false);
      expect(
        (await pool.query('select id from readings where sore_id=$1', [id]))
          .rows
      ).toHaveLength(2);
      current = appended.revisions![id];
      const healed = await setSoreHealed(id, secondDay, current);
      if (!healed.ok) throw new Error(healed.error);
      expect((await deleteSore(id, current)).ok).toBe(false);
      const undo = await setSoreHealed(id, null, healed.revisions![id]);
      if (!undo.ok) throw new Error(undo.error);
      const last = undo.revisions![id];
      expect((await deleteSore(id, last)).ok).toBe(true);
      expect((await upsertSores([{ ...base, revision: last }], 'UTC')).ok).toBe(
        false
      );
      expect(
        (await pool.query('select id from sores where id=$1', [id])).rows
      ).toEqual([]);
    });

    it('keeps both first patches, including an explicit no, in either order', async () => {
      const { saveDayPatch } = await import('./checkInActions');
      for (const day of ['2026-02-10', '2026-02-11']) {
        const patches = [
          { food: [] },
          { sleep: { hours: 7, quality: 3, source: 'manual' as const } }
        ];
        if (day.endsWith('11')) patches.reverse();
        const results = await Promise.all(
          patches.map((p) => saveDayPatch(day, p))
        );
        expect(results.every((r) => r.ok)).toBe(true);
        const read = async () =>
          (
            await pool.query(
              'select food_answered, sleep_hours::float as hours from day_logs where user_id=$1 and day=$2',
              [actor, day]
            )
          ).rows;
        expect(await read()).toEqual([{ food_answered: true, hours: 7 }]);
        await saveDayPatch(day, { food: [] });
        expect(await read()).toEqual([{ food_answered: true, hours: 7 }]);
      }
    });
  }
);
