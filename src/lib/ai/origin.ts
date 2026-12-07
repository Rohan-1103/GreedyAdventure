/** Compare browser origin with the public Host, not only Next's internal URL. */
export function isAllowedChatOrigin(request: Request, production = process.env.NODE_ENV === 'production', deploymentHosts: string[] = [process.env.VERCEL_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL].filter((v): v is string => Boolean(v))): boolean {
  const raw = request.headers.get('origin');
  if (!raw) return true;
  try {
    const origin = new URL(raw);
    if (origin.origin !== raw || !['http:', 'https:'].includes(origin.protocol)) return false;
    const internal = new URL(request.url);
    const host = request.headers.get('host');
    // Host is the browser-addressed destination; do not trust arbitrary forwarded headers.
    const publicOrigin = host ? new URL(`${internal.protocol}//${host}`) : internal;
    if (origin.origin === internal.origin || origin.origin === publicOrigin.origin) return true;
    if (production && origin.protocol === 'https:' && deploymentHosts.includes(origin.host)) return true;
    const local = new Set(['localhost', '127.0.0.1', '[::1]']);
    return !production && origin.protocol === internal.protocol && origin.port === internal.port && local.has(origin.hostname) && local.has(internal.hostname);
  } catch { return false; }
}
