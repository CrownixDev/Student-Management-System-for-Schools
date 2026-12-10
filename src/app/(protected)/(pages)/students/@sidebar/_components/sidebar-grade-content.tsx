import {
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
} from "@/components/shadcn/sidebar";
import { TypographyH1, TypographyP } from "@/components/ui/typography";
import { GraduationCapIcon } from "lucide-react";
import { idCache } from "@/lib/nuqs/id";
import { safe } from "@orpc/client";
import { rpcClient } from "@/lib/orpc/client";
import YearBatchSelectorDialog from "@/components/dialog/sidebar/year-batch-selector-dialog";
import EmptyState from "@/components/ui/empty-state";
import ErrorState from "@/components/ui/error-state";
import SidebarGradeButton from "./sidebar-grade-button";

export default async function SidebarGradeContent() {
  const { yearId, batchId } = idCache.all();

  const [yearRes = null, batchRes = null, gradesRes = null] = await Promise.all([
    yearId ? safe(rpcClient.academicYear.getListItemById({ id: yearId })) : null,
    batchId ? safe(rpcClient.batch.getById({ id: batchId })) : null,
    yearId ? safe(rpcClient.grade.getList({ yearId, search: null })) : null,
  ]);

  if (yearRes?.error || batchRes?.error || gradesRes?.error) {
    return (
      <ErrorState type="normal" title="Error occured" description="Error occured while getting grade list" noBorder />
    );
  }

  const year = yearRes?.data;
  const batch = batchRes?.data;
  const grades = gradesRes?.data ?? [];

  return (
    <>
      <SidebarHeader>
        <TypographyH1>Students</TypographyH1>
        <YearBatchSelectorDialog />
      </SidebarHeader>
      <SidebarContent>
        {year && (
          <SidebarGroup className="flex-1">
            <TypographyP>All Grades</TypographyP>
            {grades.length > 0 && (
              <SidebarGroupContent>
                <SidebarMenu>
                  {grades.map((grade) => (
                    <SidebarGradeButton key={grade.id} grade={grade} />
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            )}

            {grades.length === 0 && (
              <SidebarGroupContent>
                <EmptyState
                  icon={GraduationCapIcon}
                  title="No Grades Found"
                  description="Add a new grade to this year to get started."
                  noBorder
                />
              </SidebarGroupContent>
            )}
          </SidebarGroup>
        )}

        {batch && batch.academicYears.length > 0 && (
          <SidebarGroup>
            <TypographyP>All Grades</TypographyP>
            {batch.academicYears.map((year) => (
              <div key={year.id}>
                <SidebarGroupLabel>{year.name}</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {year.grades.map((grade) => (
                      // Cant use nuqs to change url params because `year-batch-selector-dialog` actively removing batchId with a useEffect
                      <SidebarGradeButton
                        key={grade.id}
                        grade={grade}
                        href={`/students?gradeId=${grade.id}&batchId=${batch.id}`}
                      />
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </div>
            ))}
          </SidebarGroup>
        )}

        {batch && batch.academicYears.length === 0 && (
          <SidebarGroup>
            <SidebarGroupContent>
              <EmptyState
                icon={GraduationCapIcon}
                title="No Grades Found"
                description="Add a new grade to this batch to get started."
                noBorder
              />
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>
    </>
  );
}
