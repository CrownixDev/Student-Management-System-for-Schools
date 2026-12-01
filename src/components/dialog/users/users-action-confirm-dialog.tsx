"use client";

import { Button } from "@/components/shadcn/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/shadcn/dialog";
import { Field, FieldError, FieldGroup } from "@/components/shadcn/field";
import { Controller, useForm } from "react-hook-form";
import { isDefinedError } from "@orpc/client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { rpcTanStack } from "@/lib/orpc/client";
import { Loader2Icon } from "lucide-react";
import { toast } from "react-toastify";
import PasswordInput from "@/app/(auth)/_components/password-input";
import z from "zod";

const schema = z.object({ password: z.string().nonempty("Please enter your password") });

export default function UsersActionConfirmDialog({
  open,
  onOpenChange,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (verified: boolean) => void;
}) {
  const form = useForm({
    defaultValues: { password: "" },
    resolver: zodResolver(schema),
  });

  const confirmMutation = useMutation(
    rpcTanStack.user.verifyPassword.mutationOptions({
      onSuccess: () => {
        onConfirm(true);
        onOpenChange(false);
      },
      onError: (error) => {
        if (isDefinedError(error)) {
          if (error.code === "INVALID_CREDENTIALS") {
            form.setError("password", {
              message: error.message,
            });
          }
        } else {
          toast.error("Unknown error occured");
        }
      },
    }),
  );

  async function handleSubmit(formData: z.infer<typeof schema>) {
    await confirmMutation.mutateAsync(formData);
  }

  const isSubmitting = form.formState.isSubmitting;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Confirm its you</DialogTitle>
          <DialogDescription>Enter your password to authorize these changes.</DialogDescription>
        </DialogHeader>
        <form id="confirm-form" onSubmit={form.handleSubmit(handleSubmit)}>
          <FieldGroup>
            <Controller
              name="password"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <PasswordInput aria-invalid={fieldState.invalid} {...field} disabled={isSubmitting} />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </FieldGroup>
        </form>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="confirm-form" disabled={isSubmitting}>
            {isSubmitting && <Loader2Icon className="animate-spin" />}
            {isSubmitting ? "Confirming..." : "Confirm"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
