import { StreamCreateInput } from "@/generated/prisma/models";
import z from "zod";

export const streamSchema = z.object({
  name: z
    .string()
    .min(3, "Name should have at least 3 characters")
    .max(20, "Name cannot be longer thatn 20 characters"),
} satisfies Partial<Record<keyof StreamCreateInput, z.ZodType>>);
