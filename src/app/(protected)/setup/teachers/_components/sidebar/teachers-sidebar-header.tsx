"use client";

import { useState } from "react";
import { PageSidebarHearder } from "@/components/ui/page/page-sidebar";
import TeacherDialog from "../dialogs/teacher-dialog";
import SetupSidebarHearder from "../../../_components/setup-sidebar-hearder";

export default function TeachersSidebarHeader() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <PageSidebarHearder>
        <SetupSidebarHearder
          header={{ title: "All Teachers" }}
          action={{
            btnLabel: "Add a new teacher",
            onAction() {
              setIsOpen(true);
            },
          }}
          search={{ placeholder: "Search by Name or phone" }}
        />
      </PageSidebarHearder>
      {isOpen && <TeacherDialog open={isOpen} onOpenChange={setIsOpen} />}
    </>
  );
}
