import { createTanstackQueryUtils } from "@orpc/tanstack-query";
import { createORPCClient } from "@orpc/client";
import { RPCLink } from "@orpc/client/fetch";
import type { RouterClient } from "@orpc/server";
import type { AppRouter } from "./router";

declare global {
  var $client: RouterClient<AppRouter> | undefined;
}

const link = new RPCLink({
  url: "/api/rpc",
  origin: () => {
    if (typeof window === "undefined") {
      throw new Error("This link is not allowed on the server side.");
    }

    return window.location.origin;
  },
});

export const rpcClient: RouterClient<AppRouter> = globalThis.$client ?? createORPCClient(link);
export const rpcTanStack = createTanstackQueryUtils(rpcClient);
