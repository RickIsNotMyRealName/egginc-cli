import { getByPath } from "./query/jsonPath.js";

export type OutputFormat = "json" | "ndjson" | "text";

export function applyKeysCount(val: any, opts: { keys?: boolean; count?: boolean }): any {
  let out = val;

  if (opts.keys) {
    if (Array.isArray(out)) out = out.map((_, i) => i);
    else if (out && typeof out === "object") out = Object.keys(out);
    else out = [];
  }

  if (opts.count) {
    if (Array.isArray(out)) out = out.length;
    else if (out && typeof out === "object") out = Object.keys(out).length;
    else if (typeof out === "string") out = out.length;
    else out = 0;
  }

  return out;
}

export function pickFieldsFromArray(arr: any[], fields: string[]): any[] {
  return arr.map((item) => {
    const row: Record<string, any> = {};
    for (const f of fields) row[f] = getByPath(item, f);
    return row;
  });
}

export function printValue(value: any, opts: { format: OutputFormat; pretty: boolean }): void {
  if (opts.format === "text") {
    if (value === null || value === undefined) { process.stdout.write("\n"); return; }
    if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
      process.stdout.write(String(value) + "\n"); return;
    }
    process.stdout.write(JSON.stringify(value, null, opts.pretty ? 2 : 0) + "\n");
    return;
  }

  if (opts.format === "ndjson") {
    if (Array.isArray(value)) {
      for (const row of value) process.stdout.write(JSON.stringify(row) + "\n");
      return;
    }
    process.stdout.write(JSON.stringify(value) + "\n");
    return;
  }

  process.stdout.write(JSON.stringify(value, null, opts.pretty ? 2 : 0) + "\n");
}
