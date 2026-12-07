/**
 * Where the native apps are listed. The /app page and anything else that
 * links to a store reads these, so a listing going live is one edit here.
 */

export const GOOGLE_PLAY_URL =
  'https://play.google.com/store/apps/details?id=com.cankercore.app';

/*
 * APP STORE SLOT. iOS is still in review, so while this is null no App Store
 * badge renders and the /app page shows a plain "on its way" note instead.
 * When the listing is live, swap the two lines below and drop Apple's
 * official, unmodified "Download on the App Store" badge (black, en-US, from
 * Apple's marketing tools) at public/images/app/app-store-badge.svg;
 * components/marketing/StoreBadges.tsx already draws it beside the Play badge.
 */
// export const APP_STORE_URL: string | null = 'https://apps.apple.com/app/id6834584957';
export const APP_STORE_URL: string | null = null;

/**
 * Where Canker Core can be used today, derived from the listings above so
 * the structured data, llms.txt and the support copy cannot claim a store the
 * visible pages say is not live yet. Search engines treat schema that
 * contradicts the page as a trust problem, and answer engines repeat it.
 */
export const NATIVE_PLATFORMS: string[] = [
  ...(APP_STORE_URL ? ['iOS'] : []),
  ...(GOOGLE_PLAY_URL ? ['Android'] : [])
];

/** schema.org `operatingSystem`: the web app plus every live native store. */
export const OPERATING_SYSTEMS = ['Web', ...NATIVE_PLATFORMS].join(', ');

/** Store listings, for schema.org `downloadUrl` and Organization `sameAs`. */
export const STORE_URLS: string[] = [GOOGLE_PLAY_URL, APP_STORE_URL].filter(
  (url): url is string => Boolean(url)
);

/** "iPhone and Android", or "Android" while iOS is in review: for prose. */
export const NATIVE_PLATFORMS_PHRASE = [
  ...(APP_STORE_URL ? ['iPhone'] : []),
  ...(GOOGLE_PLAY_URL ? ['Android'] : [])
].join(' and ');
