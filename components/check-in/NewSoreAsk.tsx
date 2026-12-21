'use client';

import { useState } from 'react';
import { ArrowRight, Plus } from 'lucide-react';

import MouthMap from '@/components/mouth-map/MouthMap';
import PainSlider from '@/components/sore/PainSlider';
import WidthRuler from '@/components/sore/WidthRuler';
import { Button } from '@/components/ui/button';
import { SoreProvider, useSoreContext } from '@/context/SoreContext';
import type { Sore, User } from '@/types';
import { upsertSores } from '@/utils/actions/soreActions';
import { notify, tap } from '@/utils/native';
import { currentPain, currentSize, withReading } from '@/utils/readings';
import { localTimeZone } from '@/utils/days';
import { runWrite, showFailure } from '@/utils/write-feedback';
import { BusyIcon } from '@/components/ui/busy-icon';

import StepHeading from './StepHeading';
import { StepBody, StepFooter, StepPinnedMap } from './StepLayout';
import { useReportBusy } from './useReportBusy';

/*
 * The map stamps a placed sore with the user's id, but the server never
 * trusts that field: `upsertSores` writes the session's id instead. So the
 * check-in does not need the signed-in user just to place a sore.
 */
const NO_USER: User = { id: '', email: '', full_name: null, avatar_url: null };

/**
 * "Any new sores?" asked on the map itself: tapping the tissue places one,
 * its width and pain are set right here, and Add sore writes it. The screen
 * then starts over for another, until No new sores moves on.
 *
 * The map runs in its own sore context, opened in add mode, so placing here
 * never puts the map on the screen underneath into an editing session. A
 * fresh context per round is also how Cancel and a second sore start clean.
 */
export default function NewSoreAsk({
  sores,
  onAdded,
  onNext,
  onBusy
}: {
  sores: Sore[];
  /** The new sore, already written. */
  onAdded: (sore: Sore) => void;
  onNext: () => void;
  /** Reports a save in flight, so the flow holds its close and skip. */
  onBusy?: (busy: boolean) => void;
}) {
  const [round, setRound] = useState(0);
  return (
    <SoreProvider key={round} initialSores={sores} initialMode="add">
      <Placement
        first={round === 0}
        onAdded={(sore) => {
          onAdded(sore);
          setRound((r) => r + 1);
        }}
        onCancel={() => setRound((r) => r + 1)}
        onNext={onNext}
        onBusy={onBusy}
      />
    </SoreProvider>
  );
}

function Placement({
  first,
  onAdded,
  onCancel,
  onNext,
  onBusy
}: {
  first: boolean;
  onAdded: (sore: Sore) => void;
  onCancel: () => void;
  onNext: () => void;
  onBusy?: (busy: boolean) => void;
}) {
  const { placedSore: placed, commitSore } = useSoreContext();
  const [busy, setBusy] = useState(false);
  useReportBusy(busy, onBusy);

  /** The placed sore's first reading, changed in place so the marker follows. */
  const setReading = (patch: { size?: number; pain?: number }) => {
    if (!placed) return;
    commitSore(withReading(placed, patch, new Date(placed.created_at)));
  };

  const add = async () => {
    if (!placed) return;
    tap();
    setBusy(true);
    try {
      const result = await runWrite(() =>
        upsertSores([placed], localTimeZone())
      );
      if (!result.ok) return showFailure(result.error);
      notify('success');
      onAdded({
        ...placed,
        user_id: result.ownerId!,
        revision: result.revisions?.[placed.id]
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <StepBody className="gap-4">
      {/* The question leads and the map answers it, as on every other step.
          Once a sore is placed, the map leads instead: the sore is the
          subject now, and its name heads the fields below. */}
      {!placed && (
        <div>
          <StepHeading>{first ? 'Any new sores?' : 'Any more?'}</StepHeading>
          <p className="mt-1 text-base text-muted-foreground">
            {first
              ? 'Tap the spot on the map. Or skip ahead if nothing new showed up.'
              : 'Tap the spot on the map, or finish if that was all.'}
          </p>
        </div>
      )}

      <StepPinnedMap>
        <MouthMap user={NO_USER} compact />
      </StepPinnedMap>

      {placed && (
        <>
          <div>
            <StepHeading>
              <span className="block truncate">{placed.zone}</span>
            </StepHeading>
            <p className="text-sm text-muted-foreground">
              Day 1 · tap the map again to move it
            </p>
          </div>
          <WidthRuler
            value={currentSize(placed)}
            onChange={(size) => setReading({ size })}
          />
          <PainSlider
            id={`check-in-new-pain-${placed.id}`}
            label="Pain"
            value={currentPain(placed)}
            onChange={(pain) => setReading({ pain })}
          />
        </>
      )}

      <StepFooter>
        {placed ? (
          <>
            <Button
              type="button"
              variant="outline"
              size="touch"
              onClick={() => {
                tap();
                onCancel();
              }}
              disabled={busy}
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="touch"
              className="min-w-0 flex-1"
              onClick={add}
              disabled={busy}
            >
              <BusyIcon busy={busy}>
                <Plus aria-hidden="true" />
              </BusyIcon>
              Add sore
            </Button>
          </>
        ) : (
          <Button
            type="button"
            size="touch"
            className="min-w-0 flex-1"
            onClick={() => {
              tap();
              onNext();
            }}
          >
            {first ? 'No new sores' : 'That’s all'}
            <ArrowRight aria-hidden="true" />
          </Button>
        )}
      </StepFooter>
    </StepBody>
  );
}
