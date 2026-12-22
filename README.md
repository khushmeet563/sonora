# Sonora

A personal music app. Search and play music from Epidemic Sound, keep what you like, make
playlists, and play your own files. Every song's real waveform is drawn as a desert ridge, and
its cover is the sun that crosses the sky while the song plays.

## Run it

1. Copy `.env.example` to `.env.local` and add your Epidemic Sound API key.
2. Run `npm install`, then `npm run dev`.

`npm test` checks the queue logic and `npm run typecheck` checks types.

## Settings

| Variable | Needed | What it does |
| --- | --- | --- |
| `EPIDEMIC_SOUND_API_KEY` | Yes | Read only on the server. Never prefix it with `NEXT_PUBLIC_`. |
| `SONORA_ACCESS_CODE` | Recommended online | Visitors must enter this code. Without it, anyone with the link can spend your credits. |
| `EPIDEMIC_SOUND_BASE_URL` | No | Defaults to `https://api.epidemicsound.com`. |

Set the same variables in your host's settings, then redeploy.

## Credits

On the Free plan each new song played costs 100 credits, which do not renew, and there is no
licence to go live. Search and browsing are free. Sonora reuses a song's stream link in the same
browser until shortly before it expires, 24 hours after it was made.

## Where things are saved

Likes, playlists, history and uploaded files are saved in the browser, not on a server. They do
not sync between devices, and clearing the browser's site data deletes them.

## Shortcuts

| Key | Action |
| --- | --- |
| Space | Play or pause |
| Left, Right | Skip 10 seconds |
| N, P | Next, previous |
| M | Mute |
| / | Search |
