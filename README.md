# egginc-cli

A token/word-efficient CLI for pulling **raw** Egg, Inc. protobuf API data from Auxbrain, caching it locally, and querying it in tiny slices.

## Quick start
```bash
npm i
npm run build

# one-time setup
./dist/cli.js init --ei EI1234567890

# pull your full backup blob
./dist/cli.js pull

# inspect top-level keys
./dist/cli.js get fc . --keys

# count artifact_status entries
./dist/cli.js get fc backup.artifactsDb.artifactStatus --count

# export a tiny NDJSON stream (best for agents)
./dist/cli.js get fc backup.artifactsDb.artifactStatus --format ndjson --fields spec.name,spec.level,spec.rarity,count
```

## Docs
See `docs/` for:
- command reference
- cache layout
- JSON path syntax
- structures + recipes

## Notes
- Node 18+ required (built-in `fetch`).
- Treat EI IDs and cached dumps as sensitive.
