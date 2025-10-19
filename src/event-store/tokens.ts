import { providerTokens } from "old-nestjs-tools";

export const Tokens = providerTokens("event-store", {
  REPO: "repo",
  SERIALIZER: "serializer",
  DESERIALIZER: "deserializer",
  OPTIONS: "options",
});
