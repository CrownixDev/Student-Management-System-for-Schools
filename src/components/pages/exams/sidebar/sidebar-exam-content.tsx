import {
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
} from "@/components/shadcn/sidebar";
import { ArrowLeftIcon, NotebookPenIcon, WaypointsIcon } from "lucide-react";
import { TypographyH2, TypographyP } from "@/components/ui/typography";
import { buttonVariants } from "@/components/shadcn/button";
import { IGradeListItem } from "@/features/grades";
import { IAcademicYear } from "@/features/academic-years";
import { Separator } from "@/components/shadcn/separator";
import { rpcClient } from "@/lib/orpc/client";
import { Suspense } from "react";
import { idCache } from "@/lib/nuqs/id";
import { IClass } from "@/features/class";
import SidebarExamButton from "./sidebar-exam-button";
import EmptyState from "@/components/ui/empty-state";
import Link from "next/link";

async function ExamList({ gradeId, streamId }: { gradeId: string; streamId?: string }): Promise<React.ReactNode> {
  const examList = await rpcClient.exam.getList({ gradeId, streamId });

  if (examList.length === 0) {
    return (
      <EmptyState
        icon={NotebookPenIcon}
        title="No exams found"
        description="You don't have any exams for this grade. Start by adding a new exam."
        noBorder
      />
    );
  }

  return (
    examList.length > 0 && (
      <SidebarMenu>
        {examList.map((examItem) => (
          <SidebarExamButton key={examItem.id} examItem={examItem} />
        ))}
      </SidebarMenu>
    )
  );
}

export default function SidebarExamContent({
  year,
  gradeItem,
  classItem,
  isViewing,
}: {
  year: IAcademicYear;
  classItem?: IClass;
  gradeItem: IGradeListItem;
  isViewing: boolean;
}) {
  const streamId = idCache.get("streamId");

  function renderExamList(): React.ReactNode {
    if (gradeItem?.useStreams && !streamId) {
      return (
        <EmptyState
          icon={WaypointsIcon}
          title="Select a stream"
          description="Please select a stream to view the classes"
          noBorder
        />
      );
    }

    return (
      <Suspense
        key={gradeItem.id + streamId}
        fallback={<p className="w-full text-center shimmer text-muted-foreground">Loading...</p>}
      >
        <ExamList gradeId={gradeItem.id} streamId={streamId || undefined} />
      </Suspense>
    );
  }

  return (
    <>
      <SidebarHeader>
        <Link
          href={`/exams?yearId=${year.id}&gradeId=${gradeItem.id}${streamId ? "&streamId=" + streamId : ""}`}
          className={buttonVariants({ variant: "link", className: "w-fit hover:no-underline!" })}
        >
          <ArrowLeftIcon />
          {isViewing ? "Go to classes" : "Change class"}
        </Link>
        <div className="flex gap-3 items-center">
          <TypographyH2>{classItem ? classItem.name : "View Results"}</TypographyH2>
          <TypographyP>({gradeItem.name})</TypographyP>
        </div>
        <Separator />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup className="flex-1">
          <TypographyP>All Exams</TypographyP>
          <SidebarGroupContent>{renderExamList()}</SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </>
  );
}
