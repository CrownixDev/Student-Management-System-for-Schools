"use client";

import { Button } from "@/components/shadcn/button";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import MediumDialog from "../medium-dialog";

export default function MediumNewBtn() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)} className="gap-1.5 shadow-xs" variant="secondary">
        <PlusIcon className="size-4" />
        Add Medium
      </Button>
      {open && <MediumDialog open={open} onOpenChange={setOpen} />}
    </>
  );
}
