import type { Metadata } from 'next';

import HealthSources, {
  HEALTH_SOURCES_INTRO
} from '@/components/health/HealthSources';
import Prose from '@/components/marketing/Prose';
import { pageMetadata } from '@/utils/page-metadata';

export const metadata: Metadata = pageMetadata({
  title: 'Health sources',
  description:
    'Where the health guidance in Canker Core comes from: MedlinePlus and the NHS.',
  path: '/sources'
});

/**
 * The public copy of the app's Health sources screen
 * (app/(app)/profile/sources), for the site and its articles to link to.
 */
export default function SourcesPage() {
  return (
    <Prose title="Health sources" intro={HEALTH_SOURCES_INTRO}>
      <HealthSources />
    </Prose>
  );
}
