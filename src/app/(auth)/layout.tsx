import { ACCESS_TOKEN_COOKIE } from "@/lib/auth/constants";
import { verifyAccessToken } from "@/lib/auth/jwt";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function AdminLayout({ children }: LayoutProps<"/">) {
  const cookieStore = await cookies();
  const accesstoken = cookieStore.get(ACCESS_TOKEN_COOKIE)?.value;

  if (accesstoken) {
    try {
      const user = await verifyAccessToken(accesstoken);
      console.log(user.role);
      redirect("/");
    } catch (error) {
      if (isRedirectError(error)) {
        throw error;
      }
    }
  }

  return <div className="bg-gray-200 dark:bg-transparent">{children}</div>;
}
