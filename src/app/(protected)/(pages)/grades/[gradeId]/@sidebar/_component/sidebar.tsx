import { Badge } from "@/components/shadcn/badge";
import { buttonVariants } from "@/components/shadcn/button";
import { Separator } from "@/components/shadcn/separator";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/shadcn/sidebar";
import { IAcademicYear } from "@/features/academic-years";
import { ArrowLeftIcon, HousesIcon, WaypointsIcon } from "lucide-react";
import { IGradeListItem } from "@/features/grades";
import { IBatchListItem } from "@/features/batch";
import { TypographyH2, TypographyP } from "@/components/ui/typography";
import { redirect } from "next/navigation";
import { idCache } from "@/lib/nuqs/id";
import { rpcClient } from "@/lib/orpc/client";
import AppSidebarFooter from "@/components/ui/sidebar/sidebar-footer";
import StreamSelector from "@/components/ui/stream-selector";
import EmptyState from "@/components/ui/empty-state";
import Link from "next/link";
import React, { Suspense } from "react";

async function ClassList({
  yearId,
  isABatch,
  batchId,
  gradeId,
  isStream,
  streamId,
  classId,
}: {
  yearId: string | null;
  isABatch: boolean;
  batchId: string | null;
  gradeId: string;
  isStream: boolean;
  streamId?: string | null;
  classId?: string;
}): Promise<React.ReactNode> {
  const classList = await rpcClient.class.getList({ gradeId, streamId: streamId || undefined });

  if (classList.length === 0) {
    return (
      <EmptyState
        icon={HousesIcon}
        title="No classes found"
        description={`Start by adding classes to this ${isStream ? "stream" : "grade"}`}
        noBorder
      />
    );
  }

  return classList.map((classItem) => (
    <SidebarMenuItem key={classItem.id}>
      <SidebarMenuButton
        render={
          <Link
            href={`/grades/${gradeId}/classes/${classItem.id}?yearId=${yearId}${isABatch ? "&batchId=" + batchId : ""}${streamId ? "&streamId=" + streamId : ""}`}
          />
        }
        isActive={classId === classItem.id}
      >
        <span className="truncate">{classItem.name}</span>
        <Badge variant="outline" className="ml-auto h-5 px-1.5 text-[11px]">
          {classItem.studentCount}
        </Badge>
      </SidebarMenuButton>
    </SidebarMenuItem>
  ));
}

export default async function SidebarContentPage({
  params,
  searchParams,
}: PageProps<"/grades/[gradeId]"> | PageProps<"/grades/[gradeId]/classes/[classId]">) {
  const { yearId, batchId, streamId } = await idCache.parse(searchParams);
  const awaitedParms: { gradeId: string; classId?: string } = await params;
  const { gradeId, classId } = awaitedParms;

  let yearData: IAcademicYear | null = null;
  let gradeData: IGradeListItem | null = null;
  let batchData: IBatchListItem | null = null;

  try {
    if (yearId) yearData = await rpcClient.academicYear.getListItemById({ id: yearId });
    if (gradeId) gradeData = await rpcClient.grade.getListItemById({ gradeId });
    if (batchId) batchData = await rpcClient.batch.getListItemById({ id: batchId });
  } catch {
    redirect("/");
  }

  const isValidBatchId = batchId && batchId !== "null";

  if (!yearId || !gradeId || !yearData || !gradeData || (isValidBatchId && !batchData)) {
    redirect("/");
  }

  function renderClassList(): React.ReactNode {
    if (gradeData?.useStreams && !streamId) {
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
        key={gradeId + streamId}
        fallback={<p className="w-full text-center shimmer text-muted-foreground">Loading...</p>}
      >
        <ClassList
          yearId={yearId}
          isABatch={Boolean(batchData)}
          batchId={batchId}
          gradeId={gradeId}
          isStream={Boolean(gradeData?.useStreams)}
          streamId={streamId}
          classId={classId}
        />
      </Suspense>
    );
  }

  return (
    <Sidebar>
      <SidebarHeader>
        <Link
          href={`/grades?${batchData ? "batchId=" + batchId : "yearId=" + yearId}`}
          className={buttonVariants({ variant: "link", className: "w-fit hover:no-underline!" })}
        >
          <ArrowLeftIcon />
          Back to {batchData ? "batch" : "grades"}
        </Link>
        <div className="flex w-full items-center gap-2">
          <TypographyH2>{gradeData.name}</TypographyH2>
          <TypographyP>({yearData.name})</TypographyP>
        </div>
        {gradeData?.useStreams && <StreamSelector />}
        <Separator />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup className="flex-1">
          <TypographyP>All Classes</TypographyP>
          <SidebarGroupContent>
            <SidebarMenu>{renderClassList()}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <AppSidebarFooter />
    </Sidebar>
  );
}
