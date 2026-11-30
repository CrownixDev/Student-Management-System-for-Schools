"use client";

import { Label } from "@/components/shadcn/label";
import { Switch } from "@/components/shadcn/switch";
import { IUser, IUserAllowList } from "@/features/user";
import { revalidateCache } from "@/lib/actions";
import { rpcTanStack } from "@/lib/orpc/client";
import { isDefinedError } from "@orpc/client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2Icon } from "lucide-react";
import { toast } from "react-toastify";

export default function UserStatusBtn({ user, currentUser }: { user: IUser; currentUser: IUserAllowList }) {
  const queryClient = useQueryClient();

  const toggleMutation = useMutation(
    rpcTanStack.user.toggleActive.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries({ queryKey: rpcTanStack.user.key() });
        await revalidateCache("/setup");
      },

      onError: (error) => {
        if (isDefinedError(error)) {
          toast.error(error.message);
        } else {
          toast.error("Unknown error occured");
        }
      },
    }),
  );

  return (
    <div className="flex items-center gap-2">
      {currentUser.id !== user.id ? (
        toggleMutation.isPending ? (
          <Loader2Icon className="animate-spin" />
        ) : (
          <Switch
            id={user.id + "status-btn"}
            checked={user.isActive}
            onCheckedChange={(checked) => {
              if (currentUser.id !== user.id) {
                toggleMutation.mutate({ username: user.username, state: checked });
              } else {
                toast.info("You cannot deactivate your own account");
              }
            }}
            className="cursor-pointer"
            disabled={currentUser.id === user.id || toggleMutation.isPending}
          />
        )
      ) : null}
      <Label
        htmlFor={user.id + "status-btn"}
        className="text-muted-foreground cursor-pointer! aria-disabled:cursor-auto!"
        aria-disabled={currentUser.id === user.id}
      >
        {user.isActive ? "Active" : "Inactive"}
      </Label>
    </div>
  );
}
