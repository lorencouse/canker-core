import { PropsWithChildren, Suspense } from 'react';
import { withReturnPath } from '@/utils/auth-helpers/settings';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

import Kanko from '@/components/kanko/Kanko';
import AppTopBar from '@/components/shell/AppTopBar';
import TabBar from '@/components/shell/TabBar';
import { getOnboardedAt, getUser } from '@/lib/queries';

/**
 * The signed-in app.
 *
 * Chrome is fixed top and bottom and the content scrolls between them, which
 * is the layout every native app uses and the one the Capacitor webview
 * behaves best under: no sticky element re-layouts as the address bar
 * collapses, and the tab bar cannot be scrolled off the screen.
 *
 * There is no footer here. Marketing links inside a signed-in app are noise,
 * and on a phone they would sit directly under the tab bar.
 */
export default async function AppLayout({ children }: PropsWithChildren) {
  /*
   * Anyone who has not seen the first run goes through it before they see a
   * tab bar. The check is here rather than in the proxy because the proxy
   * runs on every request with only a cookie to go on, and this needs a
   * database column — and because every signed-in page is inside this layout, so
   * there is exactly one place to enforce it.
   */
  const user = await getUser();
  if (user && !(await getOnboardedAt(user.id))) {
    redirect(
      withReturnPath('/welcome', (await headers()).get('x-canker-destination'))
    );
  }

  return (
    <div className="app-shell min-h-[100dvh]">
      <AppTopBar />
      <main id="main" className="app-scroll">
        <Suspense fallback={<AppSkeleton />}>{children}</Suspense>
      </main>
      <TabBar />
    </div>
  );
}

function AppSkeleton() {
  return (
    <div
      className="mx-auto max-w-6xl space-y-4 px-4 py-6 lg:px-6"
      aria-busy="true"
    >
      {/* A fixed 96px box, so Kanko arriving late moves nothing. */}
      <div className="flex items-center gap-4">
        <Kanko mood="neutral" size={96} className="size-24 shrink-0" />
        <div className="h-6 w-40 animate-pulse rounded-md bg-muted" />
      </div>
      <div className="h-64 w-full animate-pulse rounded-md bg-muted" />
      <div className="h-32 w-full animate-pulse rounded-md bg-muted" />
    </div>
  );
}
