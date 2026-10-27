/**
 * GET a JSON endpoint. Resolves null on any failure (network error, abort,
 * non-2xx) so callers can treat "no data" as one case instead of repeating
 * try/catch around every fetch.
 */
export async function fetchJson<T>(
  url: string,
  signal?: AbortSignal,
): Promise<T | null> {
  try {
    const res = await fetch(url, { signal });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}
