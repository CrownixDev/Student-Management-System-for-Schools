"use client";

import { Button } from "@/components/shadcn/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/shadcn/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/shadcn/field";
import { InputGroup, InputGroupInput } from "@/components/shadcn/input-group";
import { authRegisterSchema } from "@/features/auth/auth.schema";
import { toast } from "react-toastify";
import { redirect } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { rpcTanStack } from "@/lib/orpc/client";
import { isDefinedError } from "@orpc/client";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import PasswordInput from "./password-input";
import z from "zod";

export function RegisterCard() {
  const registerMutation = useMutation(
    rpcTanStack.auth.register.mutationOptions({
      onError: (error) => {
        if (isDefinedError(error)) {
          toast.error(error.message);
        } else {
          toast.error("Unknown error occured");
        }
      },
    }),
  );

  const form = useForm({
    defaultValues: {
      username: "",
      password: "",
      confirmPassword: "",
    },
    resolver: zodResolver(authRegisterSchema),
  });

  async function handleSubmit(formData: z.infer<typeof authRegisterSchema>) {
    if (formData.password !== formData.confirmPassword) {
      form.setError("confirmPassword", { message: "Passwords not match" });
      return;
    }

    await registerMutation.mutateAsync(
      {
        username: formData.username,
        password: formData.password,
      },
      {
        onSuccess: () => {
          toast.success("Account created successfully");
          redirect("/");
        },
      },
    );
  }

  const isSubmitting = form.formState.isSubmitting;
  return (
    <div className="flex w-full h-dvh items-center justify-center">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Create Admin Account</CardTitle>
          <CardDescription>Create a new admin account</CardDescription>
        </CardHeader>
        <CardContent>
          <form id="register-form" onSubmit={form.handleSubmit(handleSubmit)}>
            <FieldGroup>
              <Controller
                name="username"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>Username</FieldLabel>
                    <InputGroup>
                      <InputGroupInput
                        {...field}
                        autoComplete="off"
                        placeholder="Enter a username"
                        aria-invalid={fieldState.invalid}
                        disabled={isSubmitting}
                        required
                      />
                    </InputGroup>
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
              <Controller
                name="password"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>Password</FieldLabel>
                    <PasswordInput
                      {...field}
                      name="password"
                      aria-invalid={fieldState.invalid}
                      disabled={isSubmitting}
                      required
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <Controller
                name="confirmPassword"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>Confirm Password</FieldLabel>
                    <PasswordInput
                      {...field}
                      name="password"
                      aria-invalid={fieldState.invalid}
                      disabled={isSubmitting}
                      required
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            </FieldGroup>
          </form>
        </CardContent>
        <CardFooter>
          <Button type="submit" className={"w-full"} disabled={isSubmitting} form="register-form">
            Create admin account
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
