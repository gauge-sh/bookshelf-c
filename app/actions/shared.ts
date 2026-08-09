/**
 * Server actions post back to the page they came from, so a validation failure
 * is reported by bouncing to the same URL with a message attached. No client
 * state, and the message survives a page refresh.
 */
export function withError(path: string, message: string): string {
  const separator = path.includes("?") ? "&" : "?";
  return `${path}${separator}error=${encodeURIComponent(message)}`;
}

export function firstParam(value: string | string[] | undefined): string | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}
