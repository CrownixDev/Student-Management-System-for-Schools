"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/shadcn/dialog";
import { Field, FieldGroup, FieldLabel, FieldLegend, FieldSeparator, FieldSet } from "@/components/shadcn/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/shadcn/select";
import { AlertTriangleIcon, Loader2Icon, TrashIcon, UserRoundIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/shadcn/alert";
import { userRoleSelectOptions } from "@/lib/select-options";
import { userUpdateSchema } from "@/features/user/user.schema";
import { StrictOmit } from "@/lib/utils";
import { useState } from "react";
import { Button } from "@/components/shadcn/button";
import { IUser } from "@/features/user";
import { Input } from "@/components/shadcn/input";
import { cn } from "cn";
import TeacherPickerDialog from "@/components/dialogs/teacher-picker-dialog";
import PasswordInput from "@/app/(auth)/_components/password-input";
import z from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { rpcTanStack } from "@/lib/orpc/client";
import { revalidateCache } from "@/lib/actions";
import { toast } from "react-toastify";
import { isDefinedError } from "@orpc/client";
import DeleteConfirmationDialog from "@/components/dialogs/delete-confirmation-dialog";

export default function UsersDialog({
  open,
  onOpenChange,
  data,
  onSave,
  isActionPending,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  data: IUser;
  onSave: (data: z.infer<typeof userUpdateSchema>) => void;
  isActionPending: boolean;
}) {
  const queryClient = useQueryClient();
  type UserType = StrictOmit<IUser, "classes"> & { password: string };

  const INITIAL_DATA = {
    id: data.id ?? "",
    username: data.username ?? "",
    password: "",
    role: data.role ?? "class_teacher",
    isActive: data.isActive ?? true,
    teacher: data.teacher ?? null,
  } satisfies UserType;

  const [isDeleting, setIsDeleting] = useState(false);
  const [user, setUser] = useState<UserType>(INITIAL_DATA);
  const [teacherDialogOpen, setTeacherDialogOpen] = useState(false);

  function handleSave() {
    if (data.role !== "admin" && user.role === "admin") return;
    onSave({
      username: user.username,
      password: user.password ? user.password : undefined,
      role: user.role,
      teacherId: user.teacher?.id,
    });
  }

  const settingsHidden = user.role === "admin";

  const deleteMutation = useMutation(
    rpcTanStack.user.delete.mutationOptions({
      onSuccess: async () => {
        await revalidateCache("/setup");
        await queryClient.invalidateQueries({ queryKey: rpcTanStack.user.key() });
        toast.success(`User '${user.username}' Deleted`);
        onOpenChange(false);
      },
      onError: (error) => {
        if (isDefinedError(error)) {
          toast.error(error.message);
        } else {
          toast.error("Unknow error occured");
        }
      },
    }),
  );

  return (
    <>
      <Dialog open={open} onOpenChange={isActionPending ? undefined : onOpenChange}>
        <DialogContent className="flex max-h-[90dvh] min-h-0 min-w-xl flex-col overflow-hidden">
          <DialogHeader className="shrink-0">
            <DialogTitle>Manage user</DialogTitle>
            <DialogDescription>
              {data
                ? "Update the account details and assignments."
                : "Set up sign-in details and choose a role for this account."}
            </DialogDescription>
          </DialogHeader>

          <div className="min-h-0 min-w-0 flex-1 space-y-5 overflow-x-hidden overflow-y-auto">
            <FieldGroup>
              <FieldSet>
                <FieldGroup className="grid grid-cols-2 gap-4">
                  <Field>
                    <FieldLabel htmlFor="user-username">Username</FieldLabel>
                    <Input
                      id="user-username"
                      autoComplete="username"
                      required
                      value={user.username}
                      onChange={(event) => setUser((prev) => ({ ...prev, username: event.target.value }))}
                      placeholder="e.g. tsgamage"
                      disabled={isActionPending}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="user-password">Password</FieldLabel>
                    <PasswordInput
                      id="user-password"
                      value={user.password}
                      onChange={(event) => setUser((prev) => ({ ...prev, password: event.target.value }))}
                      placeholder="Leave blank to keep current"
                      disabled={isActionPending}
                    />
                    <p className={cn("text-xs text-muted-foreground", user.password && "text-destructive")}>
                      Only enter a password if you want to change it.
                    </p>
                  </Field>
                </FieldGroup>
              </FieldSet>
              <FieldSeparator />
              {!settingsHidden && (
                <>
                  <FieldSet>
                    <FieldGroup>
                      <Field>
                        <FieldLabel htmlFor="user-role">Role</FieldLabel>
                        <Select
                          items={userRoleSelectOptions}
                          value={user.role}
                          onValueChange={(value) => value && setUser((prev) => ({ ...prev, role: value }))}
                          disabled={isActionPending}
                        >
                          <SelectTrigger id="user-role" className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {userRoleSelectOptions.map((opt) => {
                              // Don't map admin as a option
                              if (opt.value !== "admin") {
                                return (
                                  <SelectItem key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </SelectItem>
                                );
                              }
                            })}
                          </SelectContent>
                        </Select>
                      </Field>
                      {user.role === "mod" && (
                        <Field>
                          <Alert className="w-full border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-50">
                            <AlertTriangleIcon />
                            <AlertTitle>Moderator accounts have full access</AlertTitle>
                            <AlertDescription className="text-wrap">
                              Moderator accounts have full access to all system data. Only assign this role to trusted
                              users. Account managing and setting changes are restricted to admin accounts only.
                            </AlertDescription>
                          </Alert>
                        </Field>
                      )}
                    </FieldGroup>
                  </FieldSet>
                  <FieldSeparator />
                </>
              )}
              <FieldSet>
                <FieldLegend>Assignments</FieldLegend>
                <FieldGroup className="-space-y-3">
                  <Field>
                    <div className="flex w-full min-w-0 gap-2 ">
                      <Button
                        type="button"
                        variant="outline"
                        className="justify-start flex-1"
                        onClick={() => setTeacherDialogOpen(true)}
                        disabled={isActionPending}
                      >
                        <UserRoundIcon />
                        <span className="min-w-0 flex-1 whitespace-normal wrap-break-word text-left">
                          {user.teacher?.fullName ?? "Assign a teacher"}
                        </span>
                        <span className="shrink-0 whitespace-nowrap text-xs text-muted-foreground">
                          {user.teacher ? "Change" : "Optional"}
                        </span>
                      </Button>
                      {user.teacher && (
                        <Button
                          variant="ghost"
                          onClick={() => setUser((prev) => ({ ...prev, teacher: null }))}
                          disabled={isActionPending}
                        >
                          Clear
                        </Button>
                      )}
                    </div>
                  </Field>
                </FieldGroup>
              </FieldSet>
            </FieldGroup>
          </div>

          <DialogFooter className="shrink-0">
            <div className="flex min-w-full items-center">
              <Button type="button" variant="destructive" onClick={() => setIsDeleting(true)} disabled={false}>
                <TrashIcon /> Delete User
              </Button>
              <div className="flex flex-1 justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isActionPending}>
                  Cancel
                </Button>
                <Button onClick={handleSave} disabled={isActionPending}>
                  {isActionPending && <Loader2Icon className="animate-spin" />}
                  {isActionPending ? "Saving..." : "Save changes"}
                </Button>
              </div>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {teacherDialogOpen && (
        <TeacherPickerDialog
          open={teacherDialogOpen}
          onOpenChange={setTeacherDialogOpen}
          selectedTeacherId={user.teacher?.id}
          onSelect={(teacher) => setUser((prev) => ({ ...prev, teacher }))}
          title="Assign a teacher to this account"
        />
      )}

      {isDeleting && (
        <DeleteConfirmationDialog
          open
          onOpenChange={setIsDeleting}
          title={`Delete user '${data.username}'`}
          description="Are you sure you want to delete this user account?"
          onConfirm={() => (data && data.id ? deleteMutation.mutate({ username: data.username }) : undefined)}
        />
      )}
    </>
  );
}
