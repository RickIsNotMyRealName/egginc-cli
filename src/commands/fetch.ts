import type protobuf from "protobufjs";
import type { Config } from "../config.js";
import type { Logger } from "../log.js";
import { writeCache } from "../cache.js";
import { CliError } from "../errors.js";
import { fetchContractsArchive, fetchCoopStatus, fetchPeriodicals, fetchQueryCoop, fetchShellShowcase } from "../api/fetchers.js";

export async function runFetch(opts: {
  root: protobuf.Root;
  cfg: Config;
  dataDir: string;
  which: "periodicals" | "contracts" | "shell" | "coop" | "qcoop";
  contractId?: string;
  coopCode?: string;
  logger: Logger;
}): Promise<{ ok: true; cached: { json: string; b64: string } }> {
  let res: { rawB64: string; decoded: unknown };

  if (opts.which === "periodicals") res = await fetchPeriodicals(opts.root, opts.cfg, opts.logger);
  else if (opts.which === "contracts") res = await fetchContractsArchive(opts.root, opts.cfg, opts.logger);
  else if (opts.which === "shell") res = await fetchShellShowcase(opts.root, opts.cfg, opts.logger);
  else if (opts.which === "coop") {
    if (!opts.contractId || !opts.coopCode) throw new CliError("fetch coop requires --contract and --coop", 2);
    res = await fetchCoopStatus(opts.root, opts.cfg, opts.contractId, opts.coopCode, opts.logger);
  } else if (opts.which === "qcoop") {
    if (!opts.contractId || !opts.coopCode) throw new CliError("fetch qcoop requires --contract and --coop", 2);
    res = await fetchQueryCoop(opts.root, opts.cfg, opts.contractId, opts.coopCode, opts.logger);
  } else {
    throw new CliError(`Unknown fetch target: ${opts.which}`, 2);
  }

  const cached = writeCache(opts.dataDir, opts.which, res.decoded, res.rawB64);
  opts.logger.info(`Cached ${opts.which}.json + ${opts.which}.b64`);
  return { ok: true, cached: { json: cached.jsonPath, b64: cached.b64Path } };
}
