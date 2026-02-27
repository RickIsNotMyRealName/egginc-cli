#!/usr/bin/env node
import { parseArgs, flagBool, flagNum, flagString } from "./args.js";
import { makeLogger } from "./log.js";
import { CliError, toErrorObject } from "./errors.js";
import { getPaths } from "./paths.js";
import { DEFAULTS, loadConfig, loadOrCreateDeviceId, normalisePlatform, type Config } from "./config.js";
import { ensureProto, loadRoot } from "./proto/proto.js";
import { HELP_TEXT } from "./commands/help.js";
import { runInit } from "./commands/init.js";
import { runPull } from "./commands/pull.js";
import { runFetch } from "./commands/fetch.js";
import { runGet } from "./commands/get.js";
import { runSchema } from "./commands/schema.js";
import { runEndpoints } from "./commands/endpoints.js";
import path from "node:path";

function exitWithError(err: unknown, jsonErrors: boolean, quiet: boolean): never {
  const code = err instanceof CliError ? err.code : 1;
  const msg = err instanceof Error ? err.message : String(err);

  if (jsonErrors) {
    const payload = { ok: false, error: { code, ...toErrorObject(err) } };
    process.stdout.write(JSON.stringify(payload) + "\n");
  } else if (!quiet) {
    process.stderr.write(msg + "\n");
  }
  process.exit(code);
}

async function main() {
  const argv = parseArgs(process.argv.slice(2));
  const cmd = argv._[0] ?? "help";

  const quiet = flagBool(argv.flags, "quiet", false);
  const jsonErrors = flagBool(argv.flags, "json-errors", false);
  const pretty = flagBool(argv.flags, "pretty", false);
  const format = (flagString(argv.flags, "format", "json") ?? "json") as any;

  const logger = makeLogger({ quiet, level: (flagString(argv.flags, "log-level", "info") as any) ?? "info" });

  if (cmd === "help" || cmd === "--help" || cmd === "-h") {
    process.stdout.write(HELP_TEXT + "\n");
    return;
  }

  const paths = getPaths(flagString(argv.flags, "config"));
  const cfgPartial = loadConfig(paths.configPath);

  const eiUserId = (flagString(argv.flags, "ei") ?? (cfgPartial.eiUserId as string | undefined) ?? process.env.EI_ID ?? "").trim();

  const deviceIdFile = path.join(paths.cacheDir, ".egginc_device_id");
  const deviceId = (flagString(argv.flags, "device-id") ??
    (cfgPartial.deviceId as string | undefined) ??
    process.env.EI_DEVICE_ID ??
    loadOrCreateDeviceId(deviceIdFile)).trim();

  const platform = normalisePlatform(flagString(argv.flags, "platform") ?? (cfgPartial.platformEnum as string | undefined) ?? DEFAULTS.platformEnum);

  const cfg: Config = {
    eiUserId,
    deviceId,

    apiRoot: (flagString(argv.flags, "api-root") ?? (cfgPartial.apiRoot as string | undefined) ?? DEFAULTS.apiRoot).trim(),
    forwarderRoot: (flagString(argv.flags, "forwarder-root") ?? (cfgPartial.forwarderRoot as string | undefined) ?? DEFAULTS.forwarderRoot).trim(),
    useForwarder: flagBool(argv.flags, "forwarder", (cfgPartial.useForwarder as boolean | undefined) ?? DEFAULTS.useForwarder),

    protoUrl: (flagString(argv.flags, "proto-url") ?? (cfgPartial.protoUrl as string | undefined) ?? DEFAULTS.protoUrl).trim(),
    protoUpdate: (flagString(argv.flags, "proto-update") as any) ?? (cfgPartial.protoUpdate as any) ?? DEFAULTS.protoUpdate,

    clientVersion: flagNum(argv.flags, "client-version", Number((cfgPartial.clientVersion as any) ?? DEFAULTS.clientVersion)),
    appVersion: (flagString(argv.flags, "version") ?? (cfgPartial.appVersion as string | undefined) ?? DEFAULTS.appVersion).trim(),
    appBuild: (flagString(argv.flags, "build") ?? (cfgPartial.appBuild as string | undefined) ?? DEFAULTS.appBuild).trim(),

    platformEnum: platform,
    platformString: platform,

    timeoutMs: flagNum(argv.flags, "timeout-ms", Number((cfgPartial.timeoutMs as any) ?? DEFAULTS.timeoutMs)),
    retries: flagNum(argv.flags, "retries", Number((cfgPartial.retries as any) ?? DEFAULTS.retries)),
  };

  if (cmd === "init") {
    const ei = flagString(argv.flags, "ei") ?? process.env.EI_ID ?? "";
    if (!ei) throw new CliError("init requires --ei EI########### (or EI_ID env var)", 2);

    const out = runInit({
      configPath: paths.configPath,
      cacheDir: paths.cacheDir,
      eiUserId: ei,
      deviceId: flagString(argv.flags, "device-id") ?? undefined,
      platform: flagString(argv.flags, "platform") ?? undefined,
      logger,
    });

    process.stdout.write(JSON.stringify(out) + "\n");
    return;
  }

  if (!cfg.eiUserId && (cmd === "pull" || cmd === "fetch")) {
    throw new CliError("Missing EI ID. Run: egginc init --ei EI###########  (or pass --ei)", 2);
  }

  if (cmd === "pull" || cmd === "fetch" || cmd === "schema") {
    await ensureProto(paths.protoPath, cfg.protoUrl, cfg.protoUpdate, cfg.timeoutMs, cfg.retries, logger);
  }

  if (cmd === "endpoints") {
    runEndpoints({ format, pretty });
    return;
  }

  if (cmd === "schema") {
    const name = argv._[1];
    if (!name) throw new CliError("schema requires a type name, e.g. ei.EggIncFirstContactResponse", 2);
    const root = await loadRoot(paths.protoPath);
    runSchema({ root, name, format, pretty });
    return;
  }

  if (cmd === "pull") {
    const root = await loadRoot(paths.protoPath);
    const out = await runPull({ root, cfg, dataDir: paths.dataDir, logger });
    process.stdout.write(JSON.stringify(out) + "\n");
    return;
  }

  if (cmd === "fetch") {
    const which = argv._[1] as any;
    if (!which) throw new CliError("fetch requires one of: periodicals|contracts|shell|coop|qcoop", 2);

    const contractId = flagString(argv.flags, "contract");
    const coopCode = flagString(argv.flags, "coop");

    const root = await loadRoot(paths.protoPath);
    const out = await runFetch({ root, cfg, dataDir: paths.dataDir, which, contractId, coopCode, logger });
    process.stdout.write(JSON.stringify(out) + "\n");
    return;
  }

  if (cmd === "get") {
    const src = (argv._[1] ?? "fc") as any;
    const expr = argv._[2] ?? ".";
    const keys = flagBool(argv.flags, "keys", false);
    const count = flagBool(argv.flags, "count", false);
    const fieldsRaw = flagString(argv.flags, "fields");
    const fields = fieldsRaw ? fieldsRaw.split(",").map((s) => s.trim()).filter(Boolean) : undefined;

    runGet({ dataDir: paths.dataDir, src, expr, keys, count, fields, format, pretty });
    return;
  }

  process.stdout.write(HELP_TEXT + "\n");
}

main().catch((err) => {
  const argv = parseArgs(process.argv.slice(2));
  const quiet = flagBool(argv.flags, "quiet", false);
  const jsonErrors = flagBool(argv.flags, "json-errors", false);
  exitWithError(err, jsonErrors, quiet);
});
