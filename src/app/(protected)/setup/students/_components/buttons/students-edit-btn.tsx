"use client";

import { Button } from "@/components/shadcn/button";
import { IStudentProfile } from "@/features/students";
import { EyeIcon } from "lucide-react";
import { useState } from "react";
import StudentDetailsDialog from "../dialogs/student-details-dialog";

export default function StudentsEditBtn({ student }: { student: IStudentProfile }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setIsOpen(true)}>
        <EyeIcon />
        View
      </Button>
      {isOpen && <StudentDetailsDialog open={isOpen} onOpenChange={setIsOpen} data={student} />}
    </>
  );
}
