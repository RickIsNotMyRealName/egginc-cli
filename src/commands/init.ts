import path from "node:path";
import { DEFAULTS, loadConfig, loadOrCreateDeviceId, normalisePlatform, saveConfig, type Config } from "../config.js";
import type { Logger } from "../log.js";

export function runInit(opts: {
  configPath: string;
  cacheDir: string;
  eiUserId: string;
  deviceId?: string;
  platform?: string;
  logger: Logger;
}): { ok: true; configPath: string } {
  const existing = loadConfig(opts.configPath);
  const deviceIdPath = path.join(opts.cacheDir, ".egginc_device_id");
  const deviceId = opts.deviceId ?? (existing.deviceId as string | undefined) ?? loadOrCreateDeviceId(deviceIdPath);
  const platform = normalisePlatform(opts.platform ?? (existing.platformEnum as string | undefined) ?? DEFAULTS.platformEnum);

  const cfg: Config = {
    eiUserId: opts.eiUserId,
    deviceId,

    apiRoot: (existing.apiRoot as string | undefined) ?? DEFAULTS.apiRoot,
    forwarderRoot: (existing.forwarderRoot as string | undefined) ?? DEFAULTS.forwarderRoot,
    useForwarder: (existing.useForwarder as boolean | undefined) ?? DEFAULTS.useForwarder,

    protoUrl: (existing.protoUrl as string | undefined) ?? DEFAULTS.protoUrl,
    protoUpdate: (existing.protoUpdate as any) ?? DEFAULTS.protoUpdate,

    clientVersion: Number((existing.clientVersion as any) ?? DEFAULTS.clientVersion),
    appVersion: (existing.appVersion as string | undefined) ?? DEFAULTS.appVersion,
    appBuild: (existing.appBuild as string | undefined) ?? DEFAULTS.appBuild,

    platformEnum: platform,
    platformString: platform,

    timeoutMs: Number((existing.timeoutMs as any) ?? DEFAULTS.timeoutMs),
    retries: Number((existing.retries as any) ?? DEFAULTS.retries),
  };

  saveConfig(opts.configPath, cfg);
  opts.logger.info(`Wrote config: ${opts.configPath}`);
  return { ok: true, configPath: opts.configPath };
}
