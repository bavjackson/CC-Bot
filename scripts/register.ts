import { createApi } from "../src/api.ts";
import { commands } from "../src/commands.ts";

const {
  DISCORD_APPLICATION_ID: appId,
  DISCORD_TOKEN: token,
  DISCORD_TEST_GUILD_ID: guildId,
} = process.env;

if (!appId || !token) {
  console.error(
    "DISCORD_APPLICATION_ID and DISCORD_TOKEN must be set (in .dev.vars locally, or as environment secrets in CI)",
  );
  process.exit(1);
}

const api = createApi(token);
const body = commands.map((c) => c.data);

try {
  const registered = guildId
    ? await api.applicationCommands.bulkOverwriteGuildCommands(
        appId,
        guildId,
        body,
      )
    : await api.applicationCommands.bulkOverwriteGlobalCommands(appId, body);
  console.log(
    `Registered ${registered.length} command(s) ${guildId ? `to guild ${guildId}` : "globally"}.`,
  );
} catch (err) {
  console.error("Failed to register commands:", err);
  process.exit(1);
}
