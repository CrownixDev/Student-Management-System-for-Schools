import { UserRole } from "@/generated/prisma/enums";
import z from "zod";

export const userUpdateSchema = z.object({
  username: z
    .string("Username is required")
    .min(3, "Username must be at least 3 characters long")
    .max(20, "Username must be at most 20 characters long"),
  password: z
    .string("Password is required")
    .min(6, "Password must be at least 6 characters long")
    .max(100, "Password must be at most 100 characters long")
    .optional(),
  role: z.enum(UserRole),
  teacherId: z.string().optional(),
});
