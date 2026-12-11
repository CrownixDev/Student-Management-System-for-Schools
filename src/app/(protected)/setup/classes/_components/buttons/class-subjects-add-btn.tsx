"use client";

import { Button } from "@/components/shadcn/button";
import { IClass } from "@/features/class";
import { BookOpenCheckIcon } from "lucide-react";
import { useState } from "react";
import ClassSubjectsDialog from "../dialogs/class-subjects-dialog";

export default function ClassSubjectAddBtn({ classData }: { classData: IClass }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setIsOpen(true)} variant="outline">
        <BookOpenCheckIcon />
        Add subjects
      </Button>
      {isOpen && <ClassSubjectsDialog open onOpenChange={setIsOpen} data={classData} />}
    </>
  );
}
