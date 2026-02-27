import { readCacheJson } from "../cache.js";
import { CliError } from "../errors.js";
import { getByPath } from "../query/jsonPath.js";
import { applyKeysCount, pickFieldsFromArray, printValue, type OutputFormat } from "../output.js";

export function runGet(opts: {
  dataDir: string;
  src: "fc" | "periodicals" | "contracts" | "shell" | "coop" | "qcoop";
  expr: string;
  keys: boolean;
  count: boolean;
  fields?: string[];
  format: OutputFormat;
  pretty: boolean;
}): void {
  const data = readCacheJson(opts.dataDir, opts.src);
  if (!data) throw new CliError(`No cache for '${opts.src}'. Run: egginc pull  (or egginc fetch ${opts.src})`, 2);

  let val = getByPath(data as any, opts.expr);
  if (val === undefined) throw new CliError(`Path not found: ${opts.src} ${opts.expr}`, 2);

  if (opts.fields && opts.fields.length) {
    if (!Array.isArray(val)) throw new CliError("--fields requires the selected value to be an array", 2);
    val = pickFieldsFromArray(val, opts.fields);
  }

  val = applyKeysCount(val, { keys: opts.keys, count: opts.count });
  printValue(val, { format: opts.format, pretty: opts.pretty });
}
