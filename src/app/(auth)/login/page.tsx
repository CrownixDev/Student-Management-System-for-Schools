import { authRepository } from "@/features/auth";
import { LoginCard } from "./login-card";
import { RegisterCard } from "./login-card/register-card";

export default async function LoginPage() {
  const isFirst = await authRepository.isFirstUser();
  return isFirst ? <RegisterCard /> : <LoginCard />;
}
