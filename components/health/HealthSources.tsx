import { Fragment } from 'react';

import SourceCitation from '@/components/health/SourceCitation';
import ExternalLink from '@/components/ui/Footer/ExternalLink';
import { HEALTH_GUIDANCE, HEALTH_SOURCES } from '@/utils/health-sources';

const linkClass =
  'focus-ring tap-target rounded-sm font-semibold text-primary underline underline-offset-2';

/**
 * The address without its scheme, as a citation prints it. On a narrow phone
 * it breaks after a slash, not in the middle of a word.
 */
function ShownUrl({ url }: { url: string }) {
  const parts = url
    .replace(/^https:\/\/(www\.)?/, '')
    .replace(/\/$/, '')
    .split('/');
  return parts.map((part, i) => (
    <Fragment key={i}>
      {i > 0 && (
        <>
          /<wbr />
        </>
      )}
      {part}
    </Fragment>
  ));
}

/** The one line both pages open with. */
export const HEALTH_SOURCES_INTRO =
  'Canker Core is a log, not medical advice. Where it does say how long a sore usually takes or when to see a dentist or doctor, or lists common triggers and treatments, this is where that comes from.';

/**
 * Every source behind the app's health guidance, and what each one backs:
 * the body of Settings > Health sources in the app and of /sources on the
 * site. The citation is complete as text (title, publisher, address), so it
 * still says where the guidance comes from if a link does not open.
 */
export default function HealthSources() {
  return (
    <>
      <section>
        <h2>Sources</h2>
        <ul className="mt-2 space-y-4">
          {Object.values(HEALTH_SOURCES).map((source) => (
            <li key={source.id} className="min-w-0 text-muted-foreground">
              <ExternalLink href={source.url} className={linkClass}>
                {source.name}: {source.title}
              </ExternalLink>
              <span className="block text-sm">{source.publisher}</span>
              <span className="block break-words text-sm">
                <ShownUrl url={source.url} />
              </span>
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
    </>
  );
}
