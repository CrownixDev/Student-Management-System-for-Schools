"use client";

import { Badge } from "@/components/shadcn/badge";
import { SidebarMenuButton, SidebarMenuItem } from "@/components/shadcn/sidebar";
import { IGradeListItemForYear } from "@/features/grades";
import { idParsers } from "@/lib/nuqs/id";
import { GraduationCapIcon } from "lucide-react";
import { Route } from "next";
import Link from "next/link";
import { useQueryStates } from "nuqs";

export default function SidebarGradeButton({ grade, href }: { grade: IGradeListItemForYear; href?: Route }) {
  const [, setParsers] = useQueryStates(idParsers);

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        render={href ? <Link href={href} /> : undefined}
        onClick={!href ? () => setParsers({ gradeId: grade.id, streamId: null, classId: null, studentId: null }) : undefined}
      >
        <GraduationCapIcon aria-hidden="true" />
        <span>{grade.name}</span>
        <Badge variant="outline" className="ml-auto h-5 px-1.5 text-[11px]">
          {grade.classCount}
        </Badge>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}
