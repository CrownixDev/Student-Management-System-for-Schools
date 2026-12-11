"use client";

import { IGradeListItem } from "@/features/grades";
import { EditIcon } from "lucide-react";
import { useState } from "react";
import TooltipButton from "@/components/ui/tooltip-button";
import ClassGradeDialog from "../dialogs/class-grade-dialog";

export default function ClassGradeEditBtn({ grade }: { grade: IGradeListItem }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <TooltipButton
        tooltip="Edit this grade"
        type="button"
        size="icon-sm"
        variant="ghost"
        onClick={() => setIsOpen(true)}
      >
        <EditIcon />
      </TooltipButton>
      {isOpen && <ClassGradeDialog open onOpenChange={setIsOpen} data={grade} />}
    </>
  );
}
