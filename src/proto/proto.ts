import fs from "node:fs";
import path from "node:path";
import protobuf from "protobufjs";
import pako from "pako";
import { fetchTextWithRetry } from "../http.js";
import type { Logger } from "../log.js";
import { CliError } from "../errors.js";

export type ProtoUpdate = "auto" | "always" | "never";

export async function ensureProto(
  protoPath: string,
  protoUrl: string,
  update: ProtoUpdate,
  timeoutMs: number,
  retries: number,
  logger: Logger
): Promise<void> {
  const shouldDownload = (): boolean => {
    if (update === "never") return false;
    if (!fs.existsSync(protoPath)) return true;
    if (update === "always") return true;
    try {
      const st = fs.statSync(protoPath);
      const ageMs = Date.now() - st.mtimeMs;
      return ageMs > 24 * 60 * 60 * 1000;
    } catch {
      return true;
    }
  };

  if (!shouldDownload()) {
    logger.debug(`Using cached proto: ${protoPath}`);
    return;
  }

  logger.info(`Downloading ei.proto: ${protoUrl}`);
  const text = await fetchTextWithRetry(protoUrl, {
    method: "GET",
    headers: { "User-Agent": "egginc-cli/0.2" },
    timeoutMs,
    retries,
    logger,
  });
  fs.mkdirSync(path.dirname(protoPath), { recursive: true });
  fs.writeFileSync(protoPath, text, "utf8");
  logger.info(`Saved proto: ${protoPath} (${text.length} chars)`);
}

export async function loadRoot(protoPath: string): Promise<protobuf.Root> {
  return await protobuf.load(protoPath);
}

export function b64encode(buf: Uint8Array): string {
  return Buffer.from(buf).toString("base64");
}
export function b64decode(b64: string): Buffer {
  return Buffer.from(b64, "base64");
}

export function decodeMessage(
  root: protobuf.Root,
  type: protobuf.Type,
  encodedB64: string,
  authenticated: boolean
): unknown {
  const bytes = b64decode(encodedB64);

  if (!authenticated) {
    const decoded = type.decode(bytes);
    return type.toObject(decoded, { longs: String, enums: String, bytes: String, defaults: false });
  }

  const Wrap = root.lookupType("ei.AuthenticatedMessage");
  const wrapMsg = Wrap.decode(bytes);
  const wrapObj = Wrap.toObject(wrapMsg, { bytes: Buffer, longs: String, enums: String, defaults: false }) as any;

  if (!wrapObj.message) throw new CliError("No message behind AuthenticatedMessage wrapper", 31);

  let inner = wrapObj.message as Buffer;
  if (wrapObj.compressed) inner = Buffer.from(pako.inflate(inner));

  const decoded = type.decode(inner);
  return type.toObject(decoded, { longs: String, enums: String, bytes: String, defaults: false });
}

export function enumToNumber(root: protobuf.Root, enumName: string, valueName: string): number {
  const e = root.lookupEnum(enumName);
  const want = (valueName || "").toUpperCase();
  if (Object.prototype.hasOwnProperty.call(e.values, want)) return e.values[want];

  const aliases: Record<string, string[]> = {
    ANDROID: ["DROID"],
    DROID: ["ANDROID"],
    IOS: ["APPLE", "IPHONE", "IPAD"],
  };
  for (const alt of aliases[want] ?? []) {
    if (Object.prototype.hasOwnProperty.call(e.values, alt)) return e.values[alt];
  }
  throw new CliError(`Unknown enum value: ${enumName}.${valueName}`, 32, { available: Object.keys(e.values) });
}
