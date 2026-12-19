/** Prefix a site-relative path with Vite's configured base URL. */
export function withBase(path: string): string {
  const env = (import.meta as unknown as { env?: { BASE_URL?: string } }).env;
  const base = (env?.BASE_URL || '/').replace(/\/?$/, '/');
  return `${base}${path.replace(/^\/+/, '')}`;
}
