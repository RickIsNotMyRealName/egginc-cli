export const HELP_TEXT = `
egginc - token-efficient Egg, Inc. API CLI

Commands:
  init        Save EI ID + defaults to config.
  pull        Fetch and cache full player backup (bot_first_contact) -> src key: fc
  fetch       Fetch and cache other datasets (periodicals/contracts/shell/coop/qcoop)
  get         Query cached JSON by path (tiny outputs)
  schema      Print proto schema (fields or enum values)
  endpoints   List supported endpoints

Examples:
  egginc init --ei EI123...
  egginc pull
  egginc get fc . --keys
  egginc get fc backup.artifactsDb.artifactStatus --count
  egginc get fc backup.artifactsDb.artifactStatus --format ndjson --fields spec.name,spec.level,spec.rarity,count

Global flags:
  --config <path>           Config file path override
  --quiet                   Suppress logs
  --pretty                  Pretty JSON output
  --format json|ndjson|text Output format
  --json-errors             Print errors as JSON (useful for AI tool integration)
  --proto-update auto|always|never
  --proto-url <url>
  --api-root <url>
  --forwarder               Use proxy (usually not needed in Node)
  --timeout-ms <n>
  --retries <n>

Docs: see docs/ directory.
`.trim();
