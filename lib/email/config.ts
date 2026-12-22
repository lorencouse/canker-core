export function mailConfigured() {
  const port = Number(process.env.SMTP_PORT || 587);
  return Boolean(
    process.env.SMTP_USERNAME?.trim() &&
      process.env.SMTP_PASSWORD?.trim() &&
      Number.isInteger(port) &&
      port > 0 &&
      port <= 65535
  );
}
