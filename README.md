# cc-bot

A Discord bot built on [HTTP interactions](https://discord.com/developers/docs/interactions/overview), running on Cloudflare Workers.

## Environments

Can be run locally so testing doesn't hit the real server.

|                 | Discord app         | Runs on                                                | Credentials                                      |
| --------------- | ------------------- | ------------------------------------------------------ | ------------------------------------------------ |
| **Development** | e.g. "cc-bot (dev)" | Your machine (`npm run dev`) through a tunnel          | `.dev.vars`                                      |
| **Production**  | "cc-bot"            | The `cc-bot` Worker, deployed by CI from a release tag | `production` GitHub environment + Worker secrets |

## Setup

```bash
npm install
cp .dev.vars.example .dev.vars     # dev app's values
```

## Develop locally

```bash
npm run dev
cloudflared tunnel --url http://localhost:8787
npm run register                   # register commands with the dev app
```

Point the **dev** app's Interactions Endpoint URL at `https://<tunnel>/interactions`. Quick tunnels get a new URL every run, so update it each time (or use a named tunnel for a stable URL).

## Deploy

Two GitHub Actions workflows:

- **[CI](.github/workflows/ci.yml)** runs `npm ci` and `npm run typecheck` on pull requests and pushes to `main`. It never deploys.
- **[Deploy](.github/workflows/deploy.yml)** runs only when a version tag (`vX.Y.Z`) is pushed. It typechecks, deploys the `cc-bot` Worker and registers commands with the production app. Tags on commits not on `main` are refused. Merging or pushing to `main` doesn't deploy.

To release:

```bash
git checkout main && git pull
git tag v0.1.0
git push origin v0.1.0
```

### One-time setup

In the GitHub repo's settings:

1. Add repository secrets `CLOUDFLARE_API_TOKEN` (Workers Scripts: Edit and D1: Edit) and `CLOUDFLARE_ACCOUNT_ID`.
2. Create a `production` environment with secrets `DISCORD_PUBLIC_KEY`, `DISCORD_APPLICATION_ID` and `DISCORD_TOKEN` for the production Discord app.

Each deploy uploads those three as Worker secrets, so GitHub is the only place they live; change one there and it takes effect on the next release.

After the first release, set the production Discord app's Interactions Endpoint URL to `https://cc-bot.<subdomain>.workers.dev/interactions`.

## Adding a command

Add a `Command` to `src/commands.ts` and include it in the `commands` array. Run `npm run register` to try it on the dev app, the release pipeline runs this for live.
