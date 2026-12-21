export function mailConfigured() {
  return Boolean(
    process.env.SMTP_USERNAME?.trim() && process.env.SMTP_PASSWORD?.trim()
  );
}

export function assertMailReady() {
  const port = Number(process.env.SMTP_PORT || 587);
  if (
    !mailConfigured() ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535
  ) {
    throw new Error('SMTP configuration is missing or invalid.');
  }
}
