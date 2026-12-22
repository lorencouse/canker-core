import { afterEach, expect, it, vi } from 'vitest';
import { sendEmail } from '@/lib/email/mailer';

const sendMail = vi.hoisted(() => vi.fn());
vi.mock('nodemailer', () => ({
  default: { createTransport: () => ({ sendMail }) }
}));
const mail = {
  to: 'synthetic@example.test',
  subject: 'Sign in',
  text: 'https://example.test/reset/one-time-token',
  html: '<a href="https://example.test/reset/one-time-token">Reset</a>'
};
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  sendMail.mockReset();
});
it.each([
  ['production', '', '', '587'],
  ['development', '', '', '587'],
  ['production', 'user', ' ', '587'],
  ['production', '', 'password', '587'],
  ['production', 'user', 'password', '65536'],
  ['production', 'user', 'password', 'invalid']
] as const)(
  'skips unavailable mail silently in %s',
  async (env, username, password, port) => {
    vi.stubEnv('NODE_ENV', env);
    vi.stubEnv('SMTP_USERNAME', username);
    vi.stubEnv('SMTP_PASSWORD', password);
    vi.stubEnv('SMTP_PORT', port);
    const logs = (['log', 'info', 'warn', 'error', 'debug'] as const).map(
      (level) => vi.spyOn(console, level).mockImplementation(() => {})
    );
    await expect(sendEmail(mail)).resolves.toBeUndefined();
    for (const log of logs) expect(log).not.toHaveBeenCalled();
    expect(sendMail).not.toHaveBeenCalled();
  }
);
it('uses the transport and excludes addresses and URLs from delivery errors', async () => {
  vi.stubEnv('SMTP_USERNAME', 'test');
  vi.stubEnv('SMTP_PASSWORD', 'test');
  vi.stubEnv('SMTP_PORT', '587');
  const error = vi.spyOn(console, 'error').mockImplementation(() => {});
  await sendEmail(mail);
  expect(sendMail).toHaveBeenCalledWith(expect.objectContaining(mail));
  sendMail.mockRejectedValueOnce(new Error(mail.to + mail.text));
  await sendEmail(mail);
  expect(error.mock.calls).toEqual([['[email] Delivery failed.']]);
});
