import type protobuf from "protobufjs";
import { CliError } from "../errors.js";
import { printValue, type OutputFormat } from "../output.js";

export function runSchema(opts: { root: protobuf.Root; name: string; format: OutputFormat; pretty: boolean }): void {
  try {
    const e = opts.root.lookupEnum(opts.name);
    printValue({ name: opts.name, kind: "enum", values: e.values }, { format: opts.format, pretty: opts.pretty });
    return;
  } catch { }

  const t = opts.root.lookupType(opts.name);
  if (!t) throw new CliError(`Type not found: ${opts.name}`, 2);

  const fields = Object.values(t.fields).map((f) => ({
    name: f.name,
    id: f.id,
    type: f.type,
    // protobufjs runtime includes `.rule`, but the TS type may not.
    // Derive a sensible label when typings don’t expose it.
    rule: (f as any).rule ?? ((f as any).required ? "required" : (f as any).repeated ? "repeated" : "optional"),
  }));

  printValue({ name: opts.name, kind: "message", fields }, { format: opts.format, pretty: opts.pretty });
}
