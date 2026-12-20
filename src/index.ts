import {
  type APIChatInputApplicationCommandInteraction,
  type APIInteraction,
  type APIInteractionResponse,
  ApplicationCommandType,
  InteractionResponseType,
  InteractionType,
  MessageFlags,
} from "discord-api-types/v10";
import { verifyKey } from "discord-interactions";
import { createApi } from "./api.ts";
import { commandsByName } from "./commands.ts";
import type { Env } from "./env.ts";

const json = (data: APIInteractionResponse) => Response.json(data);

export default {
  async fetch(request, env, ctx): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/") {
      return new Response(`👋 ${env.DISCORD_APPLICATION_ID}`);
    }
    if (request.method !== "POST" || url.pathname !== "/interactions") {
      return new Response("Not found", { status: 404 });
    }

    const signature = request.headers.get("x-signature-ed25519");
    const timestamp = request.headers.get("x-signature-timestamp");
    const body = await request.text();
    const valid =
      signature !== null &&
      timestamp !== null &&
      (await verifyKey(body, signature, timestamp, env.DISCORD_PUBLIC_KEY).catch(() => false));
    if (!valid) {
      return new Response("Bad request signature", { status: 401 });
    }

    const interaction = JSON.parse(body) as APIInteraction;

    switch (interaction.type) {
      case InteractionType.Ping:
        return json({ type: InteractionResponseType.Pong });

      case InteractionType.ApplicationCommand: {
        if (interaction.data.type !== ApplicationCommandType.ChatInput) break;
        const command = commandsByName.get(interaction.data.name);
        if (!command) break;
        try {
          return json(
            await command.execute(interaction as APIChatInputApplicationCommandInteraction, {
              env,
              api: createApi(env.DISCORD_TOKEN),
              waitUntil: (p) => ctx.waitUntil(p),
            }),
          );
        } catch (err) {
          console.error(`Command /${interaction.data.name} failed`, err);
          return json({
            type: InteractionResponseType.ChannelMessageWithSource,
            data: { content: "Something went wrong.", flags: MessageFlags.Ephemeral },
          });
        }
      }
    }

    return json({
      type: InteractionResponseType.ChannelMessageWithSource,
      data: { content: "Unknown command.", flags: MessageFlags.Ephemeral },
    });
  },
} satisfies ExportedHandler<Env>;
