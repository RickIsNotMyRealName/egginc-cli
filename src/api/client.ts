import { fetchTextWithRetry } from "../http.js";
import type { Logger } from "../log.js";
import type { Config } from "../config.js";

export function resolveEndpointUrl(cfg: Config, endpointPath: string): string {
  const base = cfg.useForwarder ? cfg.forwarderRoot : cfg.apiRoot;
  return base + endpointPath;
}

export async function postDataB64(cfg: Config, endpointPath: string, dataB64: string, logger: Logger): Promise<string> {
  const url = resolveEndpointUrl(cfg, endpointPath);
  const body = `data=${encodeURIComponent(dataB64)}`;
  logger.debug(`POST ${url} (payload ${dataB64.length} chars)`);

  const text = await fetchTextWithRetry(url, {
    method: "POST",
    headers: {
      "User-Agent": "egginc-cli/0.2",
      "Content-Type": "application/x-www-form-urlencoded",
      "Accept": "*/*"
    },
    body,
    timeoutMs: cfg.timeoutMs,
    retries: cfg.retries,
    logger,
  });

  return text.trim();
}
