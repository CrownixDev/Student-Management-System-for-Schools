import { buttonVariants } from "@/components/shadcn/button";
import { Separator } from "@/components/shadcn/separator";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
} from "@/components/shadcn/sidebar";
import { ArrowLeftIcon, HousesIcon, WaypointsIcon } from "lucide-react";
import { TypographyH2, TypographyP } from "@/components/ui/typography";
import { redirect } from "next/navigation";
import { idCache } from "@/lib/nuqs/id";
import { rpcClient } from "@/lib/orpc/client";
import { Route } from "next";
import AppSidebarFooter from "@/components/ui/sidebar/sidebar-footer";
import StreamSelector from "@/components/ui/stream-selector";
import EmptyState from "@/components/ui/empty-state";
import Link from "next/link";
import React, { Suspense } from "react";
import SidebarClassButton from "./sidebar-class-button";
import { safe } from "@orpc/client";
import ErrorState from "@/components/ui/error-state";

async function ClassList({
  gradeId,
  isStream,
  streamId,
}: {
  gradeId: string;
  isStream: boolean;
  streamId?: string | null;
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

  return classList.map((classItem) => <SidebarClassButton key={classItem.id} classItem={classItem} />);
}

export default async function SidebarClassContent() {
  const { yearId, batchId, gradeId, streamId } = idCache.all();

  if (!yearId && !batchId) redirect("/");
  if (!gradeId) redirect("/students");

  const [yearRes, gradeRes, batchRes] = await Promise.all([
    yearId ? safe(rpcClient.academicYear.getListItemById({ id: yearId })) : null,
    gradeId ? safe(rpcClient.grade.getListItemById({ gradeId })) : null,
    batchId ? safe(rpcClient.batch.getListItemById({ id: batchId })) : null,
  ]);

  if (yearRes?.error || gradeRes?.error || batchRes?.error) {
    return (
      <ErrorState
        type="normal"
        title="Error Occured"
        description="An error occurred while fetching the data. Please try reloading the page."
        noBorder
      />
    );
  }

  const yearData = yearRes?.data;
  const gradeData = gradeRes?.data;
  const batchData = batchRes?.data;

  if ((!yearData && !batchData) || !gradeData) {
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
        key={gradeId! + streamId!}
        fallback={<p className="w-full text-center shimmer text-muted-foreground">Loading...</p>}
      >
        <ClassList gradeId={gradeId!} isStream={Boolean(gradeData?.useStreams)} streamId={streamId} />
      </Suspense>
    );
  }

  return (
    <Sidebar>
      <SidebarHeader>
        <Link
          href={`/students?${batchData ? "batchId=" + batchId : "yearId=" + yearId}` as Route}
          className={buttonVariants({ variant: "link", className: "w-fit hover:no-underline!" })}
        >
          <ArrowLeftIcon />
          Back to {batchData ? "batch" : "grades"}
        </Link>
        <div className="flex w-full items-center gap-2">
          <TypographyH2>{gradeData.name}</TypographyH2>
          {yearData && <TypographyP>({yearData.name})</TypographyP>}
          {!yearData && batchData && <TypographyP>({batchData.name})</TypographyP>}
        </div>
        {gradeData?.useStreams && <StreamSelector resetHierarchy />}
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
