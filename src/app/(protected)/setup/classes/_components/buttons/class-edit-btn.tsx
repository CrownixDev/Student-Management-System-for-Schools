"use client";

import { Button } from "@/components/shadcn/button";
import { IClass } from "@/features/class";
import { EditIcon } from "lucide-react";
import { useState } from "react";
import ClassDetailsDialog from "../dialogs/class-details-dialog";

export default function ClassEditBtn({ classData }: { classData: IClass }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button variant="outline" onClick={() => setIsOpen(true)}>
        <EditIcon />
        Edit class
      </Button>
      {isOpen && <ClassDetailsDialog open onOpenChange={setIsOpen} grade={classData.gradeLevel} data={classData} />}
    </>
  );
}
