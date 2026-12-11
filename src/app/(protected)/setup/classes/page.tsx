import { PageLayout, PageLayoutContent } from "@/components/ui/page/page-layout";
import { filterCache } from "@/lib/nuqs/filter";
import { pageGuard } from "@/lib/auth/page-guard";
import { Suspense } from "react";
import { idCache } from "@/lib/nuqs/id";
import LoadingIndicator from "@/components/ui/loading-indicator";
import ClassSidebar from "./_components/sidebar/class-sidebar";
import ClassDetails from "./_components/class-details";

export default async function ClassesPage({ searchParams }: PageProps<"/setup/classes">) {
  await pageGuard(["admin", "mod"]);
  const [, { classId }] = await Promise.all([filterCache.parse(searchParams), idCache.parse(searchParams)]);

  return (
    <PageLayout sidebar={<ClassSidebar />}>
      <PageLayoutContent>
        <Suspense key={classId} fallback={<LoadingIndicator />}>
          <ClassDetails />
        </Suspense>
      </PageLayoutContent>
    </PageLayout>
  );
}
