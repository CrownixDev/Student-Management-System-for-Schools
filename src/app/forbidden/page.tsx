import EmptyState from "@/components/ui/empty-state";
import { BanIcon } from "lucide-react";

export default function page() {
  return (
    <div className="w-full h-screen">
      <EmptyState icon={BanIcon} title="Forbidden" description="You don't have permission to access this resource." />
    </div>
  );
}
