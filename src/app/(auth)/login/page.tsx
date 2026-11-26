import { RegisterCard } from "./login-card/register-card";
import { LoginCard } from "./login-card";
import { rpcClient } from "@/lib/orpc/client";
import { safe } from "@orpc/client";

export default async function LoginPage() {
  const { data: isFirst } = await safe(rpcClient.auth.isFirst());
  return isFirst ? <RegisterCard /> : <LoginCard />;
}
