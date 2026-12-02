"use client";

import { Button } from "@/components/shadcn/button";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import StreamDialog from "../dialog/stream-dialog";

export default function StreamNewBtn() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)} className="gap-1.5 shadow-xs" variant="secondary">
        <PlusIcon className="size-4" />
        Add a new Stream
      </Button>
      {open && <StreamDialog open={open} onOpenChange={setOpen} />}
    </>
  );
}
