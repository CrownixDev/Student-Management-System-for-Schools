import { SidebarContent, SidebarGroup, SidebarGroupContent, SidebarHeader } from "@/components/shadcn/sidebar";
import { ArrowLeftIcon, HousesIcon, WaypointsIcon } from "lucide-react";
import { TypographyH2, TypographyP } from "@/components/ui/typography";
import { buttonVariants } from "@/components/shadcn/button";
import { IGradeListItem } from "@/features/grades";
import { IAcademicYear } from "@/features/academic-years";
import { Separator } from "@/components/shadcn/separator";
import { rpcClient } from "@/lib/orpc/client";
import { idCache } from "@/lib/nuqs/id";
import { Suspense } from "react";
import SidebarResultViewButton from "./sidebar-result-view-button";
import SidebarClassButton from "./sidebar-class-button";
import StreamSelector from "@/components/ui/stream-selector";
import EmptyState from "@/components/ui/empty-state";
import Link from "next/link";

async function ClassList({
  grade,
  streamId,
}: {
  grade: IGradeListItem;
  streamId?: string | null;
}): Promise<React.ReactNode> {
  const classList = await rpcClient.class.getList({ gradeId: grade.id, streamId: streamId || undefined });

  if (classList.length === 0) {
    return (
      <EmptyState
        icon={HousesIcon}
        title="No classes found"
        description={`Start by adding classes to this ${grade.useStreams ? "stream" : "grade"}`}
        noBorder
      />
    );
  }

  return classList.map((classItem) => <SidebarClassButton key={classItem.id} classItem={classItem} />);
}

export default function SidebarClassContent({ year, grade }: { year: IAcademicYear; grade: IGradeListItem }) {
  const streamId = idCache.get("streamId");

  function renderClassList(): React.ReactNode {
    if (grade?.useStreams && !streamId) {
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
        key={grade.id + streamId}
        fallback={<p className="w-full text-center shimmer text-muted-foreground">Loading...</p>}
      >
        <ClassList grade={grade} streamId={streamId} />
      </Suspense>
    );
  }

  return (
    <>
      <SidebarHeader>
        <Link
          href={`/exams?yearId=${year.id}`}
          className={buttonVariants({ variant: "link", className: "w-fit hover:no-underline!" })}
        >
          <ArrowLeftIcon />
          Change grade
        </Link>
        <div className="flex gap-3 items-center">
          <TypographyH2>{grade.name}</TypographyH2>
          <TypographyP>({year.name})</TypographyP>
        </div>
        {grade?.useStreams && <StreamSelector />}
        <Separator />
        {grade?.useStreams && !streamId ? null : <SidebarResultViewButton />}
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup className="flex-1">
          <TypographyP>All Classes</TypographyP>
          <SidebarGroupContent>{renderClassList()}</SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </>
  );
}
