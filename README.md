# cc-bot

A Discord bot built on [HTTP interactions](https://discord.com/developers/docs/interactions/overview), running on Cloudflare Workers.

## Environments

There are two Discord applications, each with its own Worker, so dev testing never touches the live bot:

|                 | Discord app         | Worker       | Local credentials                            |
| --------------- | ------------------- | ------------ | -------------------------------------------- |
| **Development** | e.g. "cc-bot (dev)" | `cc-bot-dev` | `.dev.vars`                                  |
| **Production**  | "cc-bot"            | `cc-bot`     | `.prod.vars` (only for registering commands) |

## Setup

```bash
npm install
cp .dev.vars.example .dev.vars     # dev app's values
cp .prod.vars.example .prod.vars   # prod app's ID and token
```

## Develop locally

```bash
npm run dev
cloudflared tunnel --url http://localhost:8787
```

Point the **dev** app's Interactions Endpoint URL at `https://<tunnel>/interactions`. Quick tunnels get a new URL every run, so use the deployed dev Worker below if you want a URL that stays the same.

## Deploy

Set each Worker's secrets once:

```bash
npx wrangler secret put DISCORD_PUBLIC_KEY --env dev
npx wrangler secret put DISCORD_APPLICATION_ID --env dev
npx wrangler secret put DISCORD_TOKEN --env dev

npx wrangler secret put DISCORD_PUBLIC_KEY --env=""
npx wrangler secret put DISCORD_APPLICATION_ID --env=""
npx wrangler secret put DISCORD_TOKEN --env=""
```

Then deploy and register commands:

```bash
npm run deploy:dev && npm run register:dev    # https://cc-bot-dev.<subdomain>.workers.dev/interactions
npm run deploy && npm run register:prod       # https://cc-bot.<subdomain>.workers.dev/interactions
```

Set each Discord app's Interactions Endpoint URL to its Worker's `/interactions` URL.

## Adding a command

Add a `Command` to `src/commands.ts` and include it in the `commands` array. Run `npm run register:dev` to try it, then `npm run register:prod` after deploying to production.
