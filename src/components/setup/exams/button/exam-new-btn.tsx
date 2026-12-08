"use client";

import ExamDialog from "@/components/dialog/exams/exam-dialog";
import { Button } from "@/components/shadcn/button";
import { IGradeListItem } from "@/features/grades";
import { IStreamListItem } from "@/features/streams";
import { PlusIcon } from "lucide-react";
import { useState } from "react";

export default function ExamNewBtn({ grade, stream }: { grade: IGradeListItem; stream?: IStreamListItem }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setIsOpen(true)} variant="secondary">
        <PlusIcon />
        Add exam
      </Button>
      {isOpen && <ExamDialog open={isOpen} onOpenChange={setIsOpen} grade={grade} stream={stream} />}
    </>
  );
}
