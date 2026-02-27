import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

export interface Config {
  eiUserId: string;
  deviceId: string;

  apiRoot: string;
  forwarderRoot: string;
  useForwarder: boolean;

  protoUrl: string;
  protoUpdate: "auto" | "always" | "never";

  clientVersion: number;
  appVersion: string;
  appBuild: string;

  platformEnum: string;
  platformString: string;

  timeoutMs: number;
  retries: number;
}

export const DEFAULTS: Omit<Config, "eiUserId" | "deviceId"> = {
  apiRoot: "https://www.auxbrain.com",
  forwarderRoot: "https://egg-forwarder.carpet.workers.dev/?url=https://www.auxbrain.com",
  useForwarder: false,

  protoUrl: "https://raw.githubusercontent.com/carpetsage/egg/main/protobuf/ei.proto",
  protoUpdate: "auto",

  clientVersion: 70,
  appVersion: "1.35",
  appBuild: "111313",

  platformEnum: "DROID",
  platformString: "DROID",

  timeoutMs: 18000,
  retries: 3,
};

export function loadConfig(configPath: string): Partial<Config> {
  try {
    if (!fs.existsSync(configPath)) return {};
    return JSON.parse(fs.readFileSync(configPath, "utf8"));
  } catch {
    return {};
  }
}

export function writeAtomic(filePath: string, data: string, mode = 0o600): void {
  const tmp = `${filePath}.tmp.${crypto.randomBytes(6).toString("hex")}`;
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(tmp, data, { mode });
  fs.renameSync(tmp, filePath);
}

export function saveConfig(configPath: string, cfg: Config): void {
  writeAtomic(configPath, JSON.stringify(cfg, null, 2) + "\n", 0o600);
}

export function loadOrCreateDeviceId(filePath: string): string {
  try {
    if (fs.existsSync(filePath)) {
      const existing = fs.readFileSync(filePath, "utf8").trim();
      if (existing) return existing;
    }
  } catch {}
  const id = `egginc_${crypto.randomBytes(10).toString("hex")}`;
  try { writeAtomic(filePath, id + "\n", 0o600); } catch {}
  return id;
}

export function normalisePlatform(input: string): string {
  const p = (input || "").trim().toUpperCase();
  if (!p) return "DROID";
  if (p === "ANDROID") return "DROID";
  return p;
}
