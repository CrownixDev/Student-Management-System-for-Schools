"use client";

import { EditIcon } from "lucide-react";
import { useState } from "react";
import { IStreamListItem } from "@/features/streams";
import TooltipButton from "@/components/ui/tooltip-button";
import StreamDialog from "../dialog/stream-dialog";

export default function StreamEditBtn({ stream }: { stream: IStreamListItem }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <TooltipButton tooltip="Edit stream" size="icon-sm" variant="ghost" onClick={() => setOpen(true)}>
        <EditIcon />
      </TooltipButton>
      {open && <StreamDialog open={open} onOpenChange={setOpen} data={stream} />}
    </>
  );
}
