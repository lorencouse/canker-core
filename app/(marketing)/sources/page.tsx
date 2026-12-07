import type { Metadata } from 'next';

import SourceCitation from '@/components/health/SourceCitation';
import Prose from '@/components/marketing/Prose';
import ExternalLink from '@/components/ui/Footer/ExternalLink';
import { HEALTH_GUIDANCE, HEALTH_SOURCES } from '@/utils/health-sources';
import { pageMetadata } from '@/utils/page-metadata';

export const metadata: Metadata = pageMetadata({
  title: 'Health sources',
  description:
    'Where the health guidance in Canker Core comes from: MedlinePlus and the NHS.',
  path: '/sources'
});

const linkClass =
  'focus-ring tap-target rounded-sm font-semibold text-primary underline underline-offset-2';

/**
 * Every source behind the app's health guidance, and what each one backs.
 * Opened from Settings > Health sources; the citations on each screen link
 * straight to the sources themselves (guideline 1.4.1).
 */
export default function SourcesPage() {
  return (
    <Prose
      title="Health sources"
      intro="Canker Core is a log, not medical advice. Where it does say when to see a dentist or doctor, or lists common triggers and treatments, this is where that comes from."
    >
      <section>
        <h2>Sources</h2>
        <ul className="mt-2 space-y-3">
          {Object.values(HEALTH_SOURCES).map((source) => (
            <li key={source.id} className="text-muted-foreground">
              <ExternalLink href={source.url} className={linkClass}>
                {source.name}: {source.title}
              </ExternalLink>
              <span className="block text-sm">{source.publisher}</span>
            </li>
          ))}
        </ul>
      </section>

      {HEALTH_GUIDANCE.map((item) => (
        <section key={item.topic}>
          <h2>{item.topic}</h2>
          <p>{item.summary}</p>
          <p className="text-sm">
            <SourceCitation ids={item.sources} />
          </p>
        </section>
      ))}

      <section>
        <h2>If you are worried</h2>
        <p>
          Nothing in the app replaces a dentist, doctor or pharmacist. If a sore
          worries you, have it looked at.
        </p>
      </section>
    </Prose>
  );
}
