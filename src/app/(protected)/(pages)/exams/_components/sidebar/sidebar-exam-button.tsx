"use client";

import { idParsers } from "@/lib/nuqs/id";
import { useQueryStates } from "nuqs";
import { SidebarMenuButton, SidebarMenuItem } from "@/components/shadcn/sidebar";
import { IExamListItem } from "@/features/exams";

export default function SidebarExamButton({ examItem }: { examItem: IExamListItem }) {
  const [{ examId }, setQuery] = useQueryStates(idParsers);
  return (
    <SidebarMenuItem key={examItem.id}>
      <SidebarMenuButton isActive={examId === examItem.id} onClick={() => setQuery({ examId: examItem.id })}>
        <span>{examItem.name}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}
