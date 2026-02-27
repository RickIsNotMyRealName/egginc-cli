import type protobuf from "protobufjs";
import type { Config } from "../config.js";
import type { Logger } from "../log.js";
import { writeCache } from "../cache.js";
import { fetchFirstContact } from "../api/fetchers.js";

export async function runPull(opts: {
  root: protobuf.Root;
  cfg: Config;
  dataDir: string;
  logger: Logger;
}): Promise<{ ok: true; cached: { json: string; b64: string } }> {
  const res = await fetchFirstContact(opts.root, opts.cfg, opts.logger);
  const cached = writeCache(opts.dataDir, "fc", res.decoded, res.rawB64);
  opts.logger.info(`Cached fc.json + fc.b64`);
  return { ok: true, cached: { json: cached.jsonPath, b64: cached.b64Path } };
}
