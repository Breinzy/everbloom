# Our Ranch: the tools

The game itself needs none of this. It's for the shared ranch's private preview and its checks.

| | |
|---|---|
| `package.json`, `package-lock.json` | the few packages, at exact versions. `npm ci` in this folder; nothing global |
| `bundle.mjs` | supabase-js in one file, for the preview (`tools/app/coop.py` runs it) |
| `hosted.mjs` | joins `supabase/migrations` into `supabase/hosted.sql`, for the online project ([docs/coop-setup.md](../../docs/coop-setup.md)) |
| `dev.mjs` | made-up people and ranches, in a database on this computer only |
| `patches.mjs` | where Yuuki's ball can land, worked out from the map |

## The real thing, on this computer

Needs Docker. From the top of the repo:

```bash
npx --yes supabase@3.8.0 start -x studio,imgproxy,storage-api,edge-runtime,logflare,vector,postgres-meta,mailpit,supavisor
```

That makes a database from `supabase/migrations`, sign-in and live channels, all here. Then the checks:

```bash
NODE_PATH=$(npm root -g) node tests/coop/access.js
```

`SUPABASE_CLI` can say where a copy of the command already is.
