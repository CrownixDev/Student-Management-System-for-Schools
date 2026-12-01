"use client";

import { Button } from "@/components/shadcn/button";
import { IUser } from "@/features/user";
import { MoreHorizontalIcon } from "lucide-react";
import { useState } from "react";
import UsersActionConfirmDialog from "@/components/dialog/users/users-action-confirm-dialog";
import UsersDialog from "@/components/dialog/users/users-dialog";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { rpcTanStack } from "@/lib/orpc/client";
import { revalidateCache } from "@/lib/actions";
import { isDefinedError } from "@orpc/client";
import { toast } from "react-toastify";
import { userUpdateSchema } from "@/features/user/user.schema";
import z from "zod";

export default function UserManageBtn({ user }: { user: IUser }) {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [data, setData] = useState<z.infer<typeof userUpdateSchema>>();

  const updateMutation = useMutation(
    rpcTanStack.user.update.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries({ queryKey: rpcTanStack.user.key() });
        await revalidateCache("/setup/users");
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

  function handleSave(data: z.infer<typeof userUpdateSchema>) {
    setData(data);
    setIsConfirmOpen(true);
  }

  async function onVerify(verified: boolean) {
    if (verified && data) {
      await updateMutation.mutateAsync({ username: user.username, data });
      setIsOpen(false);
    }
  }

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setIsOpen(true)}>
        <MoreHorizontalIcon />
        Manage
      </Button>
      {isOpen && (
        <UsersDialog
          open={isOpen}
          onOpenChange={setIsOpen}
          onSave={handleSave}
          data={user}
          isActionPending={updateMutation.isPending}
        />
      )}
      {isConfirmOpen && (
        <UsersActionConfirmDialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen} onConfirm={onVerify} />
      )}
    </>
  );
}
