import type { Metadata } from 'next';

import HealthSources, {
  HEALTH_SOURCES_INTRO
} from '@/components/health/HealthSources';
import LargeTitle from '@/components/shell/LargeTitle';
import PushScreen from '@/components/shell/PushScreen';

import { BackToSettings } from '../components/grouped-list';

export const metadata: Metadata = { title: 'Health sources' };

/**
 * Settings > Health sources, drawn in the app itself. It used to open the
 * site's /sources in the in-app browser, which App Review met as an empty
 * popover on an iPad and rejected as "no citations" (1.4.1, 2026-12-16).
 * The citations have to be readable without a browser.
 */
export default function SettingsSourcesPage() {
  return (
    <PushScreen>
      <BackToSettings />
      <LargeTitle className="mb-4">Health sources</LargeTitle>
      <div className="surface-worksheet p-4 sm:p-5">
        <p className="prose-measure text-muted-foreground">
          {HEALTH_SOURCES_INTRO}
        </p>
        <div className="prose-measure mt-6 space-y-6 [&_h2]:text-subhead [&_p]:mt-2 [&_p]:text-muted-foreground">
          <HealthSources />
        </div>
      </div>
    </PushScreen>
  );
}
