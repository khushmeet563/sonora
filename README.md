# SONORA

A personal music app. Stage 1: local-file library and a persistent player.

Run locally: `npm install` then `npm run dev`.

## Epidemic Sound

The Discover page searches and plays music from Epidemic Sound. Copy `.env.example` to
`.env.local` and set `EPIDEMIC_SOUND_API_KEY`. When you deploy, set the same variable in your
host's environment settings. The key is only read on the server.

On the Free plan each new track played costs 100 credits, which do not renew, and there is no
licence to go live. Stream links are reused for 24 hours to save credits.
