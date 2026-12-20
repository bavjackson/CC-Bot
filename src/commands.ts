import type { API } from "@discordjs/core/http-only";
import {
  type APIChatInputApplicationCommandInteraction,
  type APIInteractionResponse,
  ApplicationCommandOptionType,
  InteractionResponseType,
  type RESTPostAPIChatInputApplicationCommandsJSONBody,
} from "discord-api-types/v10";
import type { Env } from "./env.ts";

export interface CommandContext {
  env: Env;
  api: API;
  waitUntil(promise: Promise<unknown>): void;
}

export interface Command {
  data: RESTPostAPIChatInputApplicationCommandsJSONBody;
  execute(
    interaction: APIChatInputApplicationCommandInteraction,
    ctx: CommandContext,
  ): APIInteractionResponse | Promise<APIInteractionResponse>;
}

const ping: Command = {
  data: { name: "ping", description: "Check that the bot is alive" },
  execute: () => ({
    type: InteractionResponseType.ChannelMessageWithSource,
    data: { content: "Pong! 🏓" },
  }),
};

const echo: Command = {
  data: {
    name: "echo",
    description: "Repeat a message back",
    options: [
      {
        type: ApplicationCommandOptionType.String,
        name: "message",
        description: "What to say",
        required: true,
      },
    ],
  },
  execute: (interaction) => {
    const option = interaction.data.options?.find((o) => o.name === "message");
    const text = `echo: ${option?.type === ApplicationCommandOptionType.String ? option.value : ""}`;
    return {
      type: InteractionResponseType.ChannelMessageWithSource,
      data: { content: text, allowed_mentions: { parse: [] } },
    };
  },
};

const testCmd: Command = {
  data: {
    name: "test",
    description: "Test adding another command",
  },
  execute: () => ({
    type: InteractionResponseType.ChannelMessageWithSource,
    data: { content: "Working" },
  }),
};

export const commands: Command[] = [ping, echo, testCmd];
export const commandsByName = new Map(commands.map((c) => [c.data.name, c]));
