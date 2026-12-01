export function logServerError(context: string, error: unknown): void {
  const message = error instanceof Error ? error.message : String(error);
  const stack = error instanceof Error ? error.stack : undefined;
  process.stderr.write(
    `[rapora-v2] ${context}: ${message}${stack ? `\n${stack}` : ""}\n`
  );
}
