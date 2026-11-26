import "server-only";

import { createRouterClient } from "@orpc/server";
import { router } from "./router";
import { headers } from "next/headers";

globalThis.$client = createRouterClient(router, {
  context: async () => {
    return {
      headers: await headers(),
    };
  },
});
