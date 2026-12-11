"use client";

import { IAcademicYear } from "@/features/academic-years";
import { useState } from "react";
import ClassGradeDialog from "../dialogs/class-grade-dialog";
import SetupSidebarHearder from "../../../_components/setup-sidebar-hearder";

export default function ClassSidebarHeader({ year }: { year: IAcademicYear }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <SetupSidebarHearder
        header={{ title: `All Grades (${year.name})` }}
        action={{
          btnLabel: "Add new Grade",
          onAction: () => setIsOpen(true),
        }}
      />
      {isOpen && <ClassGradeDialog open onOpenChange={setIsOpen} year={year} />}
    </>
  );
}
