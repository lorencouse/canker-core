import { PropsWithChildren } from 'react';

import Footer from '@/components/ui/Footer';
import Navbar from '@/components/ui/Navbar';

/**
 * The public site: home, about, and the legal pages.
 *
 * These keep a conventional website shape — a scrolling page between a
 * navbar and a footer — because that is what someone arriving from a search
 * result expects. The app shell starts at sign-in.
 *
 * No Suspense boundary around the page: React outlines a large finished
 * boundary into a hidden div after the footer, leaving <main> holding a
 * skeleton in the raw HTML. Crawlers that do not run JavaScript, which is
 * most answer engines, then read the article as hidden content.
 */
export default function MarketingLayout({ children }: PropsWithChildren) {
  return (
    <div className="flex min-h-[100dvh] flex-col">
      <Navbar />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}
