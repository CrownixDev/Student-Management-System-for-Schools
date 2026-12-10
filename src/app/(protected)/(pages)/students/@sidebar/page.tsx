import { redirect } from "next/navigation";
import { Sidebar } from "@/components/shadcn/sidebar";
import { idCache } from "@/lib/nuqs/id";
import AppSidebarFooter from "@/components/ui/sidebar/sidebar-footer";
import SidebarGradeContent from "./_components/sidebar-grade-content";
import SidebarClassContent from "./_components/sidebar-class-content";

export default async function page({ searchParams }: PageProps<"/students">) {
  const { yearId, batchId, gradeId } = await idCache.parse(searchParams);

  if (!yearId && !batchId) {
    redirect("/");
  }

  return (
    <Sidebar collapsible="offcanvas">
      {gradeId ? <SidebarClassContent /> : <SidebarGradeContent />}
      <AppSidebarFooter />
    </Sidebar>
  );
}
