import { PageLayout, PageLayoutContent } from "@/components/ui/page/page-layout";
import { MousePointerClickIcon, UsersRoundIcon } from "lucide-react";
import { redirect } from "next/navigation";
import { idCache } from "@/lib/nuqs/id";
import StudentDetails from "@/components/pages/classes/student-details";
import ClassSidebar from "@/components/pages/classes/class-sidebar";
import EmptyState from "@/components/ui/empty-state";

export default async function page({ searchParams }: PageProps<"/students">) {
  const { yearId, batchId, gradeId, classId, studentId } = await idCache.parse(searchParams);

  if (!yearId && !batchId) {
    redirect("/");
  }

  if (!gradeId) {
    return (
      <EmptyState
        icon={MousePointerClickIcon}
        title="Select a Grade"
        description="Choose a Grade from left sidebar to add/manage clases and students"
      />
    );
  }

  if (!classId) {
    return (
      <EmptyState
        icon={MousePointerClickIcon}
        title="Select a Class"
        description="Choose a Class from left sidebar to add/manage students"
      />
    );
  }

  return (
    <PageLayout sidebar={<ClassSidebar />}>
      <PageLayoutContent>
        {!studentId ? (
          <EmptyState
            title="Select a student"
            description="Choose a student from the list to view their profile and exam results"
            icon={UsersRoundIcon}
          />
        ) : (
          <StudentDetails classId={classId} studentId={studentId} />
        )}
      </PageLayoutContent>
    </PageLayout>
  );
}
