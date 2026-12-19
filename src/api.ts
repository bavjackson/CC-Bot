import { API } from "@discordjs/core/http-only";
import { REST, type RESTOptions } from "@discordjs/rest";

const makeRequest = fetch as unknown as RESTOptions["makeRequest"];

export function createApi(token: string): API {
  const rest = new REST({ version: "10", makeRequest }).setToken(token);
  return new API(rest);
}
