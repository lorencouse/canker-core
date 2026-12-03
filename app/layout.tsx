import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, Nunito } from 'next/font/google';
import { PropsWithChildren, Suspense } from 'react';

import NativeBridge from '@/components/native/NativeBridge';
import LayoutWatch from '@/components/shell/LayoutWatch';
import {
  JsonLd,
  organizationSchema,
  webSiteSchema
} from '@/components/seo/JsonLd';
import { Toaster } from '@/components/ui/Toasts/toaster';
import { ThemeProvider } from '@/components/theme-provider';
import TimeZoneCookie from '@/components/time-zone/TimeZoneCookie';
import { getURL } from '@/utils/helpers';
import { navModeScript } from '@/utils/nav-mode';
import '@/styles/main.css';

/*
 * Bricolage Grotesque is the display face for words and figures: heavy
 * weights give a streak number or a headline real presence, and it has to
 * set a three-digit figure large on a 320px phone without wrapping.
 * Nunito is the body face: rounded terminals echo the rounded shapes, and
 * its 800 weight carries button labels.
 */
const display = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['600', '800'],
  variable: '--font-display',
  display: 'swap'
});

const sans = Nunito({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-sans',
  display: 'swap'
});

export const metadata: Metadata = {
  metadataBase: new URL(getURL()),
  title: {
    default: 'Canker Core — track mouth sores and see whether they are healing',
    template: '%s · Canker Core'
  },
  description:
    'Mark where a canker sore is on a mouth map, log its size and pain each day, and see whether it is actually healing.',
  applicationName: 'Canker Core',
  // Every page's canonical is resolved against metadataBase, so a page only
  // has to declare its own path. Without this the app is reachable at more
  // than one host — the sslip staging domain, www — and the ranking signals
  // split across them.
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: 'Canker Core',
    locale: 'en_US',
    url: '/',
    title: 'Canker Core — track mouth sores and see whether they are healing',
    description:
      'Mark where a canker sore is on a mouth map, log its size and pain each day, and see whether it is actually healing.'
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Canker Core — track mouth sores and see whether they are healing',
    description:
      'Mark where a canker sore is on a mouth map, log its size and pain each day, and see whether it is actually healing.'
  },
  appleWebApp: {
    capable: true,
    title: 'Canker Core',
    // Translucent, so the page paints under the status bar the same way it
    // does in the Capacitor shell. One layout serves both.
    statusBarStyle: 'black-translucent'
  },
  formatDetection: {
    // Otherwise iOS turns every "Day 7" and reading count into a phone link.
    telephone: false,
    date: false
  },
  // Setting icons at all switches off Next's app/icon.png convention, so the
  // favicon has to be listed here alongside the apple icon.
  icons: {
    icon: '/icon.png',
    apple: '/icons/apple-touch-icon.png'
  }
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F1F1FD' },
    { media: '(prefers-color-scheme: dark)', color: '#0f1033' }
  ],
  width: 'device-width',
  initialScale: 1,
  // The app draws its own safe-area padding, so the viewport should extend
  // into the notch rather than being letterboxed away from it.
  viewportFit: 'cover'
  // Page zoom is deliberately left enabled. Locking it would be the usual
  // way to stop a pinch on the mouth map from zooming the whole page, but
  // this is a health app and people need to be able to enlarge it — so the
  // map claims its own gestures with touch-action instead, and the native
  // webview disables page zoom at its own layer.
};

/**
 * The root layout carries only what every surface needs: fonts, theme, the
 * native bridge, toasts. Chrome belongs to the route groups — the marketing
 * site gets a navbar and footer, the app gets a tab bar, and sign-in gets
 * neither.
 */
export default function RootLayout({ children }: PropsWithChildren) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${display.variable} ${sans.variable}`}
    >
      <head>
        {/* Where the tabs go (utils/nav-mode.ts), set before the first
            paint so the tab bar never jumps from the bottom to the side. */}
        <script dangerouslySetInnerHTML={{ __html: navModeScript }} />
      </head>
      <body className="bg-background font-sans text-foreground">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <a
            href="#main"
            className="sr-only rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50"
          >
            Skip to content
          </a>
          {children}
          <JsonLd schema={organizationSchema} />
          <JsonLd schema={webSiteSchema} />
          <NativeBridge />
          <LayoutWatch />
          <TimeZoneCookie />
          {/* Toaster reads search params, which needs a boundary. */}
          <Suspense>
            <Toaster />
          </Suspense>
        </ThemeProvider>
      </body>
    </html>
  );
}
