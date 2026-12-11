"use client";

import { Badge } from "@/components/shadcn/badge";
import { SidebarMenuButton, SidebarMenuItem } from "@/components/shadcn/sidebar";
import { IClassListItem } from "@/features/class";
import { idParsers } from "@/lib/nuqs/id";
import { useQueryStates } from "nuqs";

export default function SidebarClassButton({ classItem }: { classItem: IClassListItem }) {
  const [{ classId }, setParsers] = useQueryStates(idParsers);

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        isActive={classId === classItem.id}
        onClick={() => setParsers({ classId: classItem.id, studentId: null })}
      >
        <span>{classItem.name}</span>
        <Badge variant="outline" className="ml-auto h-5 px-1.5 text-[11px]">
          {classItem.studentCount}
        </Badge>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}
