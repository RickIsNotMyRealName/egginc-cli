import os from "node:os";
import path from "node:path";
import fs from "node:fs";

export interface Paths {
  configDir: string;
  cacheDir: string;
  configPath: string;
  protoPath: string;
  dataDir: string;
}

function ensureDir(p: string): void {
  fs.mkdirSync(p, { recursive: true });
}

function xdgDir(envKey: string, fallbackSuffix: string): string {
  const v = process.env[envKey];
  if (v && v.trim()) return v.trim();
  return path.join(os.homedir(), fallbackSuffix);
}

export function getPaths(configOverride?: string): Paths {
  const configHome = xdgDir("XDG_CONFIG_HOME", ".config");
  const cacheHome = xdgDir("XDG_CACHE_HOME", ".cache");

  const configDir = path.join(configHome, "egginc");
  const cacheDir = path.join(cacheHome, "egginc");
  const dataDir = path.join(cacheDir, "data");
  const protoPath = path.join(cacheDir, "proto", "ei.proto");

  ensureDir(configDir);
  ensureDir(dataDir);
  ensureDir(path.dirname(protoPath));

  const configPath = configOverride ? path.resolve(configOverride) : path.join(configDir, "config.json");
  return { configDir, cacheDir, configPath, protoPath, dataDir };
}
