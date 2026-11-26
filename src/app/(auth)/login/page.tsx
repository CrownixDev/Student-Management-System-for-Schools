import { safe } from "@orpc/client";
import { LoginForm } from "./login-form";
import { rpcClient } from "@/lib/orpc/client";
import { redirect } from "next/navigation";

export default async function page() {
  const { data: isFirst } = await safe(rpcClient.auth.isFirst());
  if (isFirst) {
    redirect("/register");
  }
  return <LoginForm />;
}
