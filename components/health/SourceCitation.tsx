import ExternalLink from '@/components/ui/Footer/ExternalLink';
import { cn } from '@/utils/cn';
import { HEALTH_SOURCES, type HealthSourceId } from '@/utils/health-sources';

/**
 * "Sources: MedlinePlus and NHS." set inline after a line of health
 * guidance, each name a link to the page it comes from (guideline 1.4.1:
 * the citation sits beside the advice, not only on a page of its own).
 *
 * Inline rather than a block, so it reads as the end of the sentence it
 * cites. "and" rather than a comma between the names keeps the two links'
 * 44px hit areas from touching on a phone.
 */
export default function SourceCitation({
  ids,
  className
}: {
  ids: HealthSourceId[];
  className?: string;
}) {
  const sources = ids.map((id) => HEALTH_SOURCES[id]);
  return (
    <span className={cn('whitespace-normal', className)}>
      {sources.length === 1 ? 'Source: ' : 'Sources: '}
      {sources.map((source, i) => (
        <span key={source.id}>
          {i > 0 && (i === sources.length - 1 ? ' and ' : ', ')}
          <ExternalLink
            href={source.url}
            aria-label={`${source.name}, ${source.title} (opens outside the app)`}
            className="focus-ring tap-target rounded-sm font-semibold text-primary underline underline-offset-2"
          >
            {source.name}
          </ExternalLink>
        </span>
      ))}
      .
    </span>
  );
}
