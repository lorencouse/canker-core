import { getURL } from '@/utils/helpers';

import CopyField from '../stages/CopyField';
import { PAIR_SIZE } from './compare';
import DiagramImage from './DiagramImage';

/**
 * Same offer as the stage diagrams, and for the same reason: the link back is
 * worth more than the ranking, so the picture is free to take. An <img> inside
 * a plain anchor rather than an iframe, because an iframe is not a link.
 */
export default function EmbedComparison() {
  const article = getURL('blog/canker-sore-vs-cold-sore');
  const image = getURL('diagrams/canker-sore-vs-cold-sore.svg');

  const snippet = `<a href="${article}"><img src="${image}" alt="A canker sore and a cold sore side by side, drawn to scale" width="100%"></a>\n<p>Diagram by <a href="${getURL()}">Canker Core</a></p>`;

  return (
    <aside className="my-10 rounded-worksheet border border-border bg-muted/40 p-5 sm:p-6">
      <h2 className="text-subhead">Use this diagram</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Free to reuse anywhere — a practice site, a patient handout, a forum
        answer — with a credit link back. Paste this, or just take the{' '}
        <a href={image} className="underline underline-offset-4">
          SVG
        </a>
        .
      </p>
      <DiagramImage
        src="/diagrams/canker-sore-vs-cold-sore.svg"
        alt="A canker sore and a cold sore drawn side by side at one scale: the canker sore is a single round crater on the lining inside the mouth, the cold sore is a cluster of blisters on the lip border."
        caption="The image the snippet below shows: the canker sore and the cold sore side by side, at the same scale as the drawing above."
        {...PAIR_SIZE}
      />
      <CopyField value={snippet} />
    </aside>
  );
}
