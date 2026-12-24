# Calendario

Android calendar app built with Expo. Each month is a list with one line per day, like a paper planner. It works offline and can sync with your own Cloudflare Worker, which also lets AI agents read and write the calendar.

Download the APK from [Releases](https://github.com/JustMarkDev/calendario/releases/latest).

## App

```bash
bun install
bunx expo run:android
bun run lint
bun run typecheck
bun test
```

Release builds run on EAS, which holds the signing key: `bunx eas-cli build -p android --profile apk` for GitHub, `--profile production` for the Play Store.

## Server

`server/` is a Cloudflare Worker with D1. To deploy it:

```bash
cd server
bun install
bunx wrangler login
bunx wrangler deploy
bunx wrangler d1 migrations apply calendario --remote
openssl rand -hex 24 | tee /dev/tty | bunx wrangler secret put OWNER_KEY
```

Keep the printed owner key: the app and the agent consent page ask for it.

For local development, put `OWNER_KEY=…` in `server/.dev.vars`, then run `bunx wrangler d1 migrations apply calendario --local && bun run dev`.

## Connecting agents

- **ChatGPT, Claude and other assistants with OAuth:** add `https://<your-worker>/mcp` as a connector and enter the owner key.
- **Claude Code, Codex and others:** in the app open ⋮ → Impostazioni → Collega un agente and paste the copied message into the agent's chat.
- **Agents without MCP:** use the HTTP API at `https://<your-worker>/openapi.json`.

Access can be read-only or read-write, and you can revoke it in the app.
