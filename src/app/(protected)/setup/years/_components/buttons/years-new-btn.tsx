"use client";

import { Button } from "@/components/shadcn/button";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import AcademicYearDialog from "../dialogs/year-dialog";

export default function YearsNewBtn() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setIsOpen(true)} className="gap-1.5 shadow-xs" variant="secondary">
        <PlusIcon className="size-4" />
        Add Academic Year
      </Button>
      {isOpen && <AcademicYearDialog open={isOpen} onOpenChange={setIsOpen} />}
    </>
  );
}
