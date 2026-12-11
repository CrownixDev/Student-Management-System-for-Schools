"use client";

import TooltipButton from "@/components/ui/tooltip-button";
import { IMediumListItem } from "@/features/medium";
import { EditIcon } from "lucide-react";
import { useState } from "react";
import MediumDialog from "../medium-dialog";

export default function MediumEditBtn({ medium }: { medium: IMediumListItem }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <TooltipButton tooltip="Edit medium" size="icon-sm" variant="ghost" onClick={() => setOpen(true)}>
        <EditIcon />
      </TooltipButton>
      {open && <MediumDialog open={open} onOpenChange={setOpen} data={medium} />}
    </>
  );
}
