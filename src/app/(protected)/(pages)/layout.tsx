import { SidebarProvider } from "@/components/shadcn/sidebar";
import { requireAuthRSC } from "@/lib/auth/authenticate";

export default async function AdminLayout({ children }: LayoutProps<"/">) {
  await requireAuthRSC({ requiredRoles: ["all"] });
  return <SidebarProvider>{children}</SidebarProvider>;
}
