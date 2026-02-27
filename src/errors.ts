export class CliError extends Error {
  public readonly code: number;
  public readonly data?: unknown;

  constructor(message: string, code = 1, data?: unknown) {
    super(message);
    this.code = code;
    this.data = data;
  }
}

export function toErrorObject(err: unknown): { message: string; name?: string; stack?: string } {
  if (err instanceof Error) return { message: err.message, name: err.name, stack: err.stack };
  return { message: String(err) };
}
