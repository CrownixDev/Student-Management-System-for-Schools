import EmptyState from "@/components/ui/empty-state";
import { pageGuard } from "@/lib/auth/page-guard";
import { MousePointerClickIcon } from "lucide-react";

export default async function page() {
  await pageGuard(["admin", "mod"]);
  return (
    <EmptyState
      icon={MousePointerClickIcon}
      title="Select an item"
      description="Choose an item from left sidebar to view its details."
    />
  );
}
