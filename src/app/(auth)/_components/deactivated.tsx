import { CircleOffIcon } from "lucide-react";
import EmptyState from "@/components/ui/empty-state";

export default function Deactivated() {
  return (
    <div className="w-full h-screen">
      <EmptyState
        icon={CircleOffIcon}
        title="Account Not Activated"
        description="Your account has not been activated yet. Please contact the administrator to activate your account."
      />
    </div>
  );
}
