import { IAcademicYear } from "@/features/academic-years";
import { IBatch } from "@/features/batch";
import { IGradeListItemForYear } from "@/features/grades";
import { SidebarInset } from "@/components/shadcn/sidebar";
import { redirect } from "next/navigation";
import { idCache } from "@/lib/nuqs/id";
import { rpcClient } from "@/lib/orpc/client";
import GradesSidebar from "./grades-sidebar";
import GradesPage from "./grades-page";

export default async function page({ searchParams }: PageProps<"/grades">) {
  const { yearId, batchId } = await idCache.parse(searchParams);

  let yearData: IAcademicYear | null = null;
  let batchData: IBatch | null = null;
  let gradelist: IGradeListItemForYear[] = [];

  try {
    if (yearId) {
      yearData = await rpcClient.academicYear.getListItemById({ id: yearId });
      gradelist = await rpcClient.grade.getList({ yearId, search: null });
    }
    if (batchId) batchData = await rpcClient.batch.getById({ id: batchId });
  } catch {
    redirect("/");
  }

  if ((!yearData && !batchData) || !gradelist) {
    redirect("/");
  }

  return (
    <>
      <GradesSidebar grades={gradelist} year={yearData} batch={batchData} />
      <SidebarInset className="h-full min-h-0 min-w-0 overflow-hidden">
        <GradesPage />
      </SidebarInset>
    </>
  );
}
