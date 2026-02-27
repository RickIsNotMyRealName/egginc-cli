export type ParsedArgs = {
  _: string[];
  flags: Record<string, string | boolean>;
};

export function parseArgs(argv: string[]): ParsedArgs {
  const out: ParsedArgs = { _: [], flags: {} };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith("--")) {
      out._.push(a);
      continue;
    }
    const key = a.slice(2);
    const next = argv[i + 1];
    if (!next || next.startsWith("--")) out.flags[key] = true;
    else {
      out.flags[key] = next;
      i++;
    }
  }
  return out;
}

export function flagString(flags: Record<string, string | boolean>, key: string, def?: string): string | undefined {
  const v = flags[key];
  if (v === undefined) return def;
  if (typeof v === "boolean") return def;
  return v;
}

export function flagBool(flags: Record<string, string | boolean>, key: string, def = false): boolean {
  const v = flags[key];
  if (v === undefined) return def;
  if (typeof v === "boolean") return v;
  return ["1", "true", "yes", "y", "on"].includes(v.toLowerCase());
}

export function flagNum(flags: Record<string, string | boolean>, key: string, def: number): number {
  const v = flags[key];
  if (v === undefined) return def;
  if (typeof v === "boolean") return def;
  const n = Number(v);
  return Number.isFinite(n) ? n : def;
}
