import { afterEach, expect, it, vi } from 'vitest';
import { register } from '../instrumentation';
import { sendEmail } from '@/lib/email/mailer';

const sendMail = vi.hoisted(() => vi.fn());
vi.mock('nodemailer', () => ({
  default: { createTransport: () => ({ sendMail }) }
}));
const mail = {
  to: 'synthetic@example.test',
  subject: 'Sign in',
  text: 'private-url'
};
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  sendMail.mockReset();
});
it('rejects missing production mail before readiness and never logs the body', async () => {
  vi.stubEnv('NEXT_RUNTIME', 'nodejs');
  vi.stubEnv('NODE_ENV', 'production');
  vi.stubEnv('SMTP_USERNAME', '');
  vi.stubEnv('SMTP_PASSWORD', '');
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  await expect(register()).rejects.toThrow('SMTP');
  await expect(sendEmail(mail)).rejects.toThrow('SMTP');
  expect(warn).not.toHaveBeenCalled();
  expect(sendMail).not.toHaveBeenCalled();
});
it('only prints links in local development', async () => {
  vi.stubEnv('NODE_ENV', 'development');
  vi.stubEnv('SMTP_USERNAME', '');
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  await sendEmail(mail);
  expect(warn).toHaveBeenCalledWith(expect.stringContaining(mail.text));
});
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
