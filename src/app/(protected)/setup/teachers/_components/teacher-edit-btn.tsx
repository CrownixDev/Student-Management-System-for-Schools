"use client";

import { Button } from "@/components/shadcn/button";
import { ITeacher } from "@/features/teachers";
import { EditIcon } from "lucide-react";
import { useState } from "react";
import TeacherDialog from "./dialogs/teacher-dialog";

export default function TeacherEditBtn({ teacher }: { teacher: ITeacher }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <EditIcon className="size-4" aria-hidden="true" />
        Edit teacher
      </Button>
      <TeacherDialog open={open} onOpenChange={setOpen} data={teacher} />
    </>
  );
}
