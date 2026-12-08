import { redirect } from "next/navigation";
import { IAcademicYear } from "@/features/academic-years";
import { IGradeWithClassesItem } from "@/features/grades";
import { GraduationCapIcon } from "lucide-react";
import { filterCache } from "@/lib/nuqs/filter";
import {
  PageSidebar,
  PageSidebarContent,
  PageSidebarFooter,
  PageSidebarHearder,
} from "@/components/ui/page/page-sidebar";
import { Separator } from "@/components/shadcn/separator";
import { rpcClient } from "@/lib/orpc/client";
import ClassSidebarItem from "./class-sidebar-item";
import EmptyState from "@/components/ui/empty-state";
import ClassSidebarHeader from "./class-sidebar-header";
import { IStreamListItem } from "@/features/streams";

export default async function ClassSidebar() {
  const search = filterCache.get("search");
  let activeYear: IAcademicYear | null = null;
  let grades: IGradeWithClassesItem[] | null = null;
  let streams: IStreamListItem[] | null = null;

  try {
    activeYear = await rpcClient.academicYear.getActiveYear();
    grades = await rpcClient.grade.getListWithClasses({ yearId: activeYear.id });
    streams = await rpcClient.stream.getList({ search: null });
  } catch {
    redirect("/setup");
  }

  const totalClasses = grades.reduce((total, grade) => total + grade.classes.length, 0);

  return (
    <>
      <PageSidebar>
        <PageSidebarHearder>
          <ClassSidebarHeader year={activeYear} />
        </PageSidebarHearder>
        <PageSidebarContent>
          {grades.map((grade) => {
            return <ClassSidebarItem key={grade.id} grade={grade} streams={streams} />;
          })}
          {grades.length === 0 && (
            <EmptyState
              icon={GraduationCapIcon}
              title={search ? "No results found for your search" : "No grades found"}
              description={
                search ? "Try adjusting your search criteria." : "Please add grades first to manage classes."
              }
              noBorder
            />
          )}
        </PageSidebarContent>
        <PageSidebarFooter>
          <Separator />
          <p className="w-full flex justify-center items-center py-2 text-xs text-muted-foreground">
            {totalClasses} classes across {grades.length} grades
          </p>
        </PageSidebarFooter>
      </PageSidebar>
    </>
  );
}
