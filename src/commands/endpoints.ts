import { ENDPOINTS } from "../api/endpoints.js";
import { printValue, type OutputFormat } from "../output.js";

export function runEndpoints(opts: { format: OutputFormat; pretty: boolean }): void {
  printValue(ENDPOINTS, { format: opts.format, pretty: opts.pretty });
}
