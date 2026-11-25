import { getServerCaller } from "@/lib/orpc/server-caller";
import { RegisterCard } from "./login-card/register-card";
import { LoginCard } from "./login-card";
import { safe } from "@orpc/client";

export default async function LoginPage() {
  const caller = await getServerCaller();
  const { data: isFirst } = await safe(caller.auth.isFirst());
  return isFirst ? <RegisterCard /> : <LoginCard />;
}
