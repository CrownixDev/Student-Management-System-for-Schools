import { safe } from "@orpc/client";
import { redirect } from "next/navigation";
import AppNavbar from "@/components/ui/app-navbar";
import { requireAuthRSC } from "@/lib/auth/authenticate";
import { rpcClient } from "@/lib/orpc/client";
import type { IAcademicYear } from "@/features/academic-years";

export const dynamic = "force-dynamic";

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  await requireAuthRSC({ requiredRoles: ["all"] });

  const [profileRes, yearsRes] = await Promise.all([
    safe(rpcClient.user.getProfile()),
    safe(rpcClient.academicYear.getlist({ search: "" })),
  ]);

  if (profileRes.error || !profileRes.data) {
    redirect("/login");
  }

  const yearList: IAcademicYear[] = yearsRes.data ?? [];
  const activeYear = yearList.find((y) => y.isCurrent) ?? null;
  const defaultYearId = activeYear?.id ?? yearList[0]?.id ?? "";

  return (
    <div
      style={{ "--app-navbar-height": "3.5rem" } as React.CSSProperties}
      className="flex h-dvh flex-col overflow-hidden bg-background"
    >
      <AppNavbar user={profileRes.data} defaultYearId={defaultYearId} activeYear={activeYear} />
      <div className="min-h-0 flex-1 overflow-hidden">{children}</div>
    </div>
  );
}
