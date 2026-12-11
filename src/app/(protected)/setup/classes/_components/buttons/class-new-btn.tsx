"use client";

import { Button } from "@/components/shadcn/button";
import { IGradeWithClassesItem } from "@/features/grades";
import { IStreamListItem } from "@/features/streams";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import ClassDetailsDialog from "../dialogs/class-details-dialog";

export default function ClassNewBtn({ grade, stream }: { grade: IGradeWithClassesItem; stream?: IStreamListItem }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant="link"
        className="w-full justify-start text-muted-foreground no-underline!"
        onClick={() => setIsOpen(true)}
      >
        <PlusIcon />
        Add new class
      </Button>
      {isOpen && <ClassDetailsDialog open onOpenChange={setIsOpen} grade={grade} stream={stream} />}
    </>
  );
}
