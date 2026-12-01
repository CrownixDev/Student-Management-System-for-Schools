"use client";

import { buttonVariants } from "@/components/shadcn/button";
import EmptyState from "@/components/ui/empty-state";
import { BanIcon } from "lucide-react";
import Link from "next/link";

export default function page() {
  return (
    <div className="w-full h-screen">
      <EmptyState
        icon={BanIcon}
        title="Forbidden"
        description="You don't have permission to access this resource."
        action={
          <Link href={"/"} className={buttonVariants({ variant: "outline" })}>
            Take me home
          </Link>
        }
      />
    </div>
  );
}
