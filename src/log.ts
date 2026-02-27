export type LogLevel = "debug" | "info" | "warn" | "error";

export interface Logger {
  debug(msg: string): void;
  info(msg: string): void;
  warn(msg: string): void;
  error(msg: string): void;
}

export function makeLogger(opts: { quiet?: boolean; level?: LogLevel } = {}): Logger {
  const quiet = !!opts.quiet;
  const level: LogLevel = opts.level ?? "info";
  const rank: Record<LogLevel, number> = { debug: 10, info: 20, warn: 30, error: 40 };
  const min = rank[level];

  const emit = (lvl: LogLevel, msg: string) => {
    if (quiet) return;
    if (rank[lvl] < min) return;
    const ts = new Date().toISOString();
    process.stderr.write(`[${ts}] ${lvl.toUpperCase()} ${msg}\n`);
  };

  return {
    debug: (m) => emit("debug", m),
    info: (m) => emit("info", m),
    warn: (m) => emit("warn", m),
    error: (m) => emit("error", m),
  };
}
