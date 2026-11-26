"use client";

import { Button } from "@/components/shadcn/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/shadcn/card";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/shadcn/field";
import { InputGroup, InputGroupInput } from "@/components/shadcn/input-group";
import { authSchema } from "@/features/auth/auth.schema";
import { toast } from "react-toastify";
import { redirect } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { rpcTanStack } from "@/lib/orpc/client";
import { isDefinedError } from "@orpc/client";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import PasswordInput from "../_components/password-input";
import Link from "next/link";
import z from "zod";

export function LoginForm() {
  const loginMutation = useMutation(
    rpcTanStack.auth.login.mutationOptions({
      onError: (error) => {
        if (isDefinedError(error)) {
          if (error.code === "ACCOUNT_DEACTIVATED") {
            redirect("/deactivated");
          }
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
    },
    resolver: zodResolver(authSchema),
  });

  async function handleSubmit(formData: z.infer<typeof authSchema>) {
    await loginMutation.mutateAsync(formData, {
      onSuccess: () => {
        toast.success("Login successful");
        redirect("/");
      },
    });
  }

  const isSubmitting = form.formState.isSubmitting;
  return (
    <div className="flex w-full h-dvh items-center justify-center">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Login</CardTitle>
          <CardDescription>Enter your credentials to login</CardDescription>
        </CardHeader>
        <CardContent>
          <form id="login-form" onSubmit={form.handleSubmit(handleSubmit)}>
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
                        placeholder="Enter your username"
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
                    <div className="flex items-center">
                      <FieldLabel htmlFor="password">Password</FieldLabel>
                      <a href="#" className="ml-auto inline-block text-sm underline-offset-4 hover:underline">
                        Forgot your password?
                      </a>
                    </div>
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
          <Field>
            <Button disabled={isSubmitting} type="submit" className={"w-full"} form="login-form">
              Login
            </Button>
            <FieldDescription className="text-center">
              Don&apos;t have an account? <Link href="/register">Register</Link>
            </FieldDescription>
          </Field>
        </CardFooter>
      </Card>
    </div>
  );
}
