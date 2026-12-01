import { UserRole } from "@/generated/prisma/enums";

export type IResponse<T = unknown> =
  | { success: true; data?: T; message?: string }
  | { success: false; message: string };

export type IUserRoles = (UserRole | "all")[];
