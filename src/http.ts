import { CliError } from "./errors.js";
import type { Logger } from "./log.js";

export async function fetchTextWithRetry(
  url: string,
  opts: {
    method: string;
    headers: Record<string, string>;
    body?: string;
    timeoutMs: number;
    retries: number;
    logger: Logger;
  }
): Promise<string> {
  let lastErr: unknown = null;

  for (let attempt = 1; attempt <= opts.retries; attempt++) {
    const ac = new AbortController();
    const t = setTimeout(() => ac.abort(), opts.timeoutMs);

    try {
      const resp = await fetch(url, {
        method: opts.method,
        headers: opts.headers,
        body: opts.body,
        signal: ac.signal,
      });

      const text = await resp.text();
      if (resp.status < 200 || resp.status >= 300) {
        throw new CliError(`HTTP ${resp.status} ${resp.statusText}`, 20, { url, body: text.slice(0, 500) });
      }
      return text;
    } catch (e) {
      lastErr = e;
      opts.logger.warn(`Fetch failed (${attempt}/${opts.retries}): ${(e as Error).message ?? String(e)}`);
      await new Promise((r) => setTimeout(r, 350 * attempt));
    } finally {
      clearTimeout(t);
    }
  }

  throw lastErr ?? new CliError("Fetch failed", 20);
}
