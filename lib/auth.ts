/**
 * Better Auth server instance.
 *
 * Replaces Supabase Auth. Runs in-process against the same Postgres pool the
 * rest of the app uses — no extra container, no extra service, no extra cost.
 *
 * Covers the four flows the app previously got from Supabase:
 *   - email + password sign in / sign up   (emailAndPassword)
 *   - magic link sign in                   (magicLink plugin)
 *   - Apple / Google / GitHub OAuth        (socialProviders; Apple in lib/apple.ts)
 *   - password reset + email verification  (sendResetPassword / emailVerification)
 */
import { betterAuth } from 'better-auth';
import { magicLink } from 'better-auth/plugins/magic-link';
import { nextCookies } from 'better-auth/next-js';
import { nativeHandoff } from '@/lib/native-handoff-plugin';
import { pool } from '@/lib/db/pool';
import { appleClientSecret, appleConfig } from '@/lib/apple';
import { sendEmail, actionEmail } from '@/lib/email/mailer';
import { mailConfigured } from '@/lib/email/config';
import { getURL } from '@/utils/helpers';
import {
  FIRST_TOUCH_COOKIE,
  decodeFirstTouch,
  readCookie
} from '@/utils/first-touch';

function credentials(prefix: 'GITHUB' | 'GOOGLE') {
  const clientId = process.env[`${prefix}_CLIENT_ID`]?.trim();
  const clientSecret = process.env[`${prefix}_CLIENT_SECRET`]?.trim();
  return clientId && clientSecret ? { clientId, clientSecret } : undefined;
}

const APPLE = appleConfig();

const OAUTH_CREDENTIALS = {
  apple: APPLE,
  github: credentials('GITHUB'),
  google: credentials('GOOGLE')
};

/** The OAuth providers this deployment can actually sign in with, in the
 * order the sign-in page shows them. Apple leads: App Review guideline 4.8
 * wants it offered as prominently as any other sign-in. */
export function configuredOAuthProviders(): ('apple' | 'google' | 'github')[] {
  return (['apple', 'google', 'github'] as const).filter(
    (p) => OAUTH_CREDENTIALS[p]
  );
}

export const auth = betterAuth({
  // Without a delivery channel, don't issue links through the HTTP API.
  disabledPaths: mailConfigured()
    ? []
    : [
        '/sign-in/magic-link',
        '/request-password-reset',
        '/send-verification-email',
        '/change-email'
      ],
  database: pool,

  // BETTER_AUTH_URL / SITE_URL are runtime values, so the public URL can change
  // without rebuilding the image.
  baseURL: (process.env.BETTER_AUTH_URL || getURL()).replace(/\/$/, ''),

  secret: process.env.BETTER_AUTH_SECRET,

  // Apple answers the website's sign-in with a form posted from its own
  // origin to /api/auth/callback/apple.
  trustedOrigins: ['https://appleid.apple.com'],

  emailAndPassword: {
    enabled: true,
    // Existing accounts were migrated without their Supabase password hashes,
    // so they set a password via the reset flow on first sign in.
    requireEmailVerification: false,
    minPasswordLength: 8,
    sendResetPassword: async ({ user, url }) => {
      const { text, html } = actionEmail({
        heading: 'Reset your password',
        body: 'Click below to choose a new password for your Canker Core account. This link expires in one hour.',
        buttonLabel: 'Reset password',
        url
      });
      await sendEmail({
        to: user.email,
        subject: 'Reset your Canker Core password',
        text,
        html
      });
    }
  },

  emailVerification: {
    sendOnSignUp: mailConfigured(),
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => {
      const { text, html } = actionEmail({
        heading: 'Confirm your email',
        body: 'Welcome to Canker Core. Confirm your email address to finish setting up your account.',
        buttonLabel: 'Confirm email',
        url
      });
      await sendEmail({
        to: user.email,
        subject: 'Confirm your Canker Core email',
        text,
        html
      });
    }
  },

  // Only providers with credentials are registered. A provider without them
  // used to be registered anyway, and Better Auth answered its sign-in with a
  // 500 ("OAuth provider requires clientId") that the button swallowed, so
  // tapping it did nothing at all. configuredOAuthProviders() drives which
  // buttons the sign-in page shows.
  socialProviders: {
    ...(APPLE && {
      apple: {
        clientId: APPLE.clientId,
        // Signed at start-up, valid for six months; every deploy restarts
        // the container and mints a fresh one.
        clientSecret: appleClientSecret(APPLE, APPLE.clientId),
        // The website's flow issues tokens to the Services ID; the iOS app's
        // own Apple sheet issues them to the app's bundle id.
        audience: [APPLE.clientId, APPLE.bundleId]
      }
    }),
    ...(OAUTH_CREDENTIALS.github && { github: OAUTH_CREDENTIALS.github }),
    ...(OAUTH_CREDENTIALS.google && { google: OAUTH_CREDENTIALS.google })
  },

  user: {
    changeEmail: {
      enabled: true,
      sendChangeEmailVerification: async ({
        newEmail,
        url
      }: {
        newEmail: string;
        url: string;
      }) => {
        const { text, html } = actionEmail({
          heading: 'Confirm your new email',
          body: 'Confirm this address to finish updating the email on your Canker Core account.',
          buttonLabel: 'Confirm email change',
          url
        });
        await sendEmail({
          to: newEmail,
          subject: 'Confirm your new Canker Core email',
          text,
          html
        });
      }
    }
  },

  databaseHooks: {
    user: {
      create: {
        // Credits the new account to the page that first brought the visitor
        // in. Attribution is a nice-to-have, so a failure is logged and the
        // signup goes ahead regardless.
        after: async (user, context) => {
          const touch = decodeFirstTouch(
            readCookie(context?.headers?.get('cookie'), FIRST_TOUCH_COOKIE)
          );
          if (!touch) return;
          try {
            await pool.query(
              `insert into signup_sources (user_id, landing_path, referrer_host, first_seen_at)
               values ($1, $2, $3, $4)
               on conflict (user_id) do nothing`,
              [user.id, touch.path, touch.referrer, touch.at]
            );
          } catch {
            console.error('signup_sources insert failed');
          }
        }
      }
    }
  },

  session: {
    expiresIn: 60 * 60 * 24 * 30, // 30 days
    updateAge: 60 * 60 * 24, // refresh the row at most once a day
    cookieCache: {
      // Avoids a DB round trip for the session on every request/render.
      enabled: true,
      maxAge: 5 * 60
    }
  },

  advanced: {
    // Existing users carry Supabase UUIDs; keep generating UUIDs so ids stay
    // uniform and the migrated rows are indistinguishable from new ones.
    database: {
      generateId: () => crypto.randomUUID()
    }
  },

  plugins: [
    magicLink({
      expiresIn: 60 * 10,
      // Matches the old Supabase behaviour: with password auth enabled, a magic
      // link signs in an existing account but never silently creates one.
      disableSignUp: true,
      sendMagicLink: async ({ email, url }) => {
        const { text, html } = actionEmail({
          heading: 'Your sign-in link',
          body: 'Click below to sign in to Canker Core. This link expires in 10 minutes and can only be used once.',
          buttonLabel: 'Sign in',
          url
        });
        await sendEmail({
          to: email,
          subject: 'Sign in to Canker Core',
          text,
          html
        });
      }
    }),
    // The native system sign-in handoff (app/api/native-auth). Server-only
    // endpoints; nothing is added under /api/auth.
    nativeHandoff(),
    // Must stay last: lets server actions set auth cookies on the response.
    nextCookies()
  ]
});

export type Session = typeof auth.$Infer.Session;
export type AuthUser = typeof auth.$Infer.Session.user;
