"use client";

import { Button } from "@/components/shadcn/button";
import { SubjectCategory } from "@/generated/prisma/enums";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import SubjectDialog from "../dialogs/subject-dialog";

export default function SubjectNewBtn({ category }: { category: SubjectCategory }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)} className="gap-1.5" variant="secondary">
        <PlusIcon className="size-4" />
        Add Subject
      </Button>
      {open && <SubjectDialog open={open} onOpenChange={setOpen} data={{ category }} />}
    </>
  );
}
