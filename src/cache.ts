import fs from "node:fs";
import path from "node:path";
import { writeAtomic } from "./config.js";

export type SourceKey = "fc" | "periodicals" | "contracts" | "shell" | "coop" | "qcoop";

export function cachePaths(dataDir: string, src: SourceKey): { jsonPath: string; b64Path: string } {
  return { jsonPath: path.join(dataDir, `${src}.json`), b64Path: path.join(dataDir, `${src}.b64`) };
}

export function writeCache(dataDir: string, src: SourceKey, decoded: unknown, rawB64: string) {
  const { jsonPath, b64Path } = cachePaths(dataDir, src);
  writeAtomic(b64Path, rawB64.trim() + "\n", 0o600);
  writeAtomic(jsonPath, JSON.stringify(decoded, null, 2) + "\n", 0o600);
  return { jsonPath, b64Path };
}

export function readCacheJson(dataDir: string, src: SourceKey): unknown | null {
  const { jsonPath } = cachePaths(dataDir, src);
  if (!fs.existsSync(jsonPath)) return null;
  return JSON.parse(fs.readFileSync(jsonPath, "utf8"));
}
