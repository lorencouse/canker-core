/** Validate runtime secrets at server startup, never during static generation. */
export async function register() {
  if (
    process.env.NEXT_RUNTIME === 'nodejs' &&
    process.env.NODE_ENV === 'production'
  ) {
    const { assertMailReady } = await import('./lib/email/config');
    assertMailReady();
  }
}
