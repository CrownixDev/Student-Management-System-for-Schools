import { safe } from "@orpc/client";
import { RegisterForm } from "./register-form";
import { rpcClient } from "@/lib/orpc/client";

export default async function page() {
  const { data: isFirst } = await safe(rpcClient.auth.isFirst());
  return <RegisterForm isAdmin={Boolean(isFirst)} />;
}
