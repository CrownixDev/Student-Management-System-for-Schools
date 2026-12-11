import { MousePointerClickIcon, UsersRoundIcon } from "lucide-react";
import { PageLayout, PageLayoutContent } from "@/components/ui/page/page-layout";
import { rpcClient } from "@/lib/orpc/client";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { idCache } from "@/lib/nuqs/id";
import { safe } from "@orpc/client";
import StudentDetails from "@/components/pages/classes/student-details";
import ClassSidebar from "@/components/pages/classes/class-sidebar";
import EmptyState from "@/components/ui/empty-state";
import LoadingIndicator from "@/components/ui/loading-indicator";
import ErrorState from "@/components/ui/error-state";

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
          <Suspense
            fallback={
              <div className="w-full h-full">
                <LoadingIndicator />
              </div>
            }
          >
            <StudentDetailsComponent classId={classId} studentId={studentId} />
          </Suspense>
        )}
      </PageLayoutContent>
    </PageLayout>
  );
}

async function StudentDetailsComponent({ classId, studentId }: { classId: string; studentId: string }) {
  const studentRes = await safe(rpcClient.student.getById({ classId, studentId }));

  if (studentRes.error || !studentRes.data) {
    return (
      <ErrorState
        type="normal"
        title="Error Occured"
        description="An error occured while getting student data. Please try reloading the page"
        noBorder
      />
    );
  }

  const [examDataRes, subjectListRes] = await Promise.all([
    safe(rpcClient.exam.getDataByEnrollmentId({ enrollmentId: studentRes.data.enrollment.id })),
    safe(rpcClient.subject.getListByEnrollmentId({ id: studentRes.data.enrollment.id })),
  ]);

  if (examDataRes.error || !examDataRes.data || subjectListRes.error || !subjectListRes.data) {
    return (
      <ErrorState
        type="normal"
        title="Error Occured"
        description="An error occured while getting exam and subject data. Please try reloading the page"
        noBorder
      />
    );
  }

  return <StudentDetails student={studentRes.data} examData={examDataRes.data} subjectList={subjectListRes.data} />;
}
