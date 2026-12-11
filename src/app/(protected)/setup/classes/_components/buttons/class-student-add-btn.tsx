"use client";

import { Button } from "@/components/shadcn/button";
import { IClass } from "@/features/class";
import { UserPlusIcon } from "lucide-react";
import { useState } from "react";
import ClassStudentDialog from "../dialogs/class-student-dialog";

export default function ClassStudentAddBtn({ classData }: { classData: IClass }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setIsOpen(true)} variant="outline">
        <UserPlusIcon />
        Enrollments
      </Button>
      {isOpen && <ClassStudentDialog open onOpenChange={setIsOpen} classData={classData} />}
    </>
  );
}
