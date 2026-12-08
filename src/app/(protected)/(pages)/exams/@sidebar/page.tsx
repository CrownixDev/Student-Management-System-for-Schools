import { IAcademicYear } from "@/features/academic-years";
import { IGradeListItemForYear } from "@/features/grades";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/shadcn/sidebar";
import { idCache } from "@/lib/nuqs/id";
import { rpcClient } from "@/lib/orpc/client";
import SidebarGradeContent from "@/components/pages/exams/sidebar/sidebar-grade-content";
import SidebarClassContent from "@/components/pages/exams/sidebar/sidebar-class-content";
import SidebarExamContent from "@/components/pages/exams/sidebar/sidebar-exam-content";
import AppSidebarFooter from "@/components/ui/sidebar/sidebar-footer";

export default async function page({ searchParams }: PageProps<"/exams">) {
  const { yearId, gradeId, classId, examId } = await idCache.parse(searchParams);

  const awaitedParams = await searchParams;
  const isViewing = awaitedParams.type === "view";

  let yearData: IAcademicYear | null = null;
  let gradeList: IGradeListItemForYear[] = [];
  let selectedClassItem = null;

  try {
    if (yearId) yearData = await rpcClient.academicYear.getListItemById({ id: yearId });
    if (yearId) gradeList = await rpcClient.grade.getList({ yearId, search: null });
    if (classId) selectedClassItem = await rpcClient.class.getById({ id: classId });
  } catch {
    redirect("/");
  }

  if (!yearData) {
    redirect("/");
  }

  const selectedGradeItem = gradeList?.find((gradeItem) => gradeItem.id === gradeId);

  const hasGrade = !!gradeId;
  const hasClass = !!classId;
  const hasExam = !!examId;

  const showGrades = !hasGrade && !hasClass && !hasExam;
  const showClasses = hasGrade && !hasClass && !hasExam && !!selectedGradeItem && !isViewing;
  const showExams = hasGrade && !!selectedGradeItem && ((hasClass && !!selectedClassItem) || isViewing);

  const renderSidebarContent = () => {
    if (showGrades) {
      return <SidebarGradeContent grades={gradeList} />;
    }

    if (showClasses) {
      return <SidebarClassContent year={yearData} grade={selectedGradeItem!} />;
    }

    if (showExams) {
      return (
        <SidebarExamContent
          year={yearData}
          gradeItem={selectedGradeItem!}
          classItem={selectedClassItem!}
          isViewing={isViewing}
        />
      );
    }

    return null;
  };

  return (
    <Sidebar collapsible="offcanvas">
      {renderSidebarContent()}
      <AppSidebarFooter />
    </Sidebar>
  );
}
