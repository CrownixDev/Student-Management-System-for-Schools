"use client";

import { PageSidebar, PageSidebarContent, PageSidebarHearder } from "@/components/ui/page/page-sidebar";
import { UsersRoundIcon } from "lucide-react";
import { SidebarTrigger } from "@/components/shadcn/sidebar";
import { TypographyH2 } from "@/components/ui/typography";
import { Separator } from "@/components/shadcn/separator";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { rpcTanStack } from "@/lib/orpc/client";
import { useQueryStates } from "nuqs";
import { idParsers } from "@/lib/nuqs/id";
import { redirect } from "next/navigation";
import ExportStudentsBtn from "./buttons/export-students-btn";
import LoadingIndicator from "@/components/ui/loading-indicator";
import StudentListItem from "./student-list-item";
import SearchInput from "@/components/ui/search-input";
import ErrorState from "@/components/ui/error-state";
import EmptyState from "@/components/ui/empty-state";
import Fuse from "fuse.js";

export default function ClassSidebar() {
  const [{ classId }] = useQueryStates(idParsers);
  const [search, setSearch] = useState("");

  if (!classId) {
    redirect("/students");
  }

  const classDataQuery = useQuery(rpcTanStack.class.getById.queryOptions({ input: { id: classId } }));

  if (classDataQuery.isPending) {
    return (
      <PageSidebar>
        <PageSidebarContent>
          <LoadingIndicator />
        </PageSidebarContent>
      </PageSidebar>
    );
  }

  if (classDataQuery.error) {
    return (
      <ErrorState
        type="normal"
        title="Error occured"
        description="An error occured while getting class students list. Please try reloading the page"
        noBorder
      />
    );
  }

  const fuse = new Fuse(classDataQuery.data.enrollments, {
    threshold: 0.1,
    useTokenSearch: true,
    keys: ["student.admissionNo", "student.fullName", "classIndex"],
  });

  const searchResult = fuse
    .search(search)
    .map((r) => r.item)
    .sort((a, b) => {
      if (a.classIndex === null) return b.classIndex === null ? 0 : 1;
      if (b.classIndex === null) return -1;
      return a.classIndex - b.classIndex;
    });

  return (
    <PageSidebar>
      <PageSidebarHearder>
        <div className="flex flex-col gap-3 p-3 ">
          <div className="flex justify-between items-center gap-3">
            <div className="flex">
              <SidebarTrigger />
              <TypographyH2 title={classDataQuery.data.name} className="max-w-33 truncate">
                {classDataQuery.data.name}
              </TypographyH2>
            </div>
            <ExportStudentsBtn classData={classDataQuery.data} />
          </div>

          <SearchInput
            placeholder="Search Name or admission no."
            value={search}
            onChange={(value) => setSearch(value)}
            onClear={() => setSearch("")}
          />

          <Separator />
        </div>
      </PageSidebarHearder>
      <PageSidebarContent>
        <div className="overflow-y-auto mb-3">
          {searchResult.map((enrollment) => (
            <StudentListItem key={enrollment.id} enrollment={enrollment} />
          ))}
          {classDataQuery.data.enrollments.length === 0 && (
            <EmptyState
              icon={UsersRoundIcon}
              title={search ? "No students found" : "No students in this class"}
              description={
                search
                  ? "Try searching with a different name or admission number"
                  : "This class currently has no students enrolled."
              }
              noBorder
            />
          )}
        </div>
      </PageSidebarContent>
    </PageSidebar>
  );
}
