import { safe } from "@orpc/client";
import { IUserRoles } from "../types";
import { rpcClient } from "../orpc/client";
import { redirect } from "next/navigation";

export async function pageGuard(allowedRoles: IUserRoles = []) {
  const { data, error } = await safe(rpcClient.user.getAllowList());

  if (error) {
    redirect("/");
  }

  if (!allowedRoles.includes(data.role)) {
    redirect("/forbidden");
  }
}
