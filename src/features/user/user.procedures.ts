import { UserFilterRole, UserFilterStatus } from "./user.cache";
import { protectedProcedure } from "@/lib/orpc/base";
import { userService } from ".";
import { roleGuard } from "@/lib/orpc/middleware/role-guard";
import { noTeacherAssignedError, usernameRequiredError, userNotFoundError } from "./user.errors";
import { authService } from "../auth";
import { invalidCredentialsError, usernameTakenError } from "../auth/auth.errors";
import { userUpdateSchema } from "./user.schema";
import z from "zod";

const userProcedure = protectedProcedure.errors({
  [noTeacherAssignedError.code]: noTeacherAssignedError,
  [usernameRequiredError.code]: usernameRequiredError,
  [userNotFoundError.code]: userNotFoundError,
  [invalidCredentialsError.code]: invalidCredentialsError,
  [usernameTakenError.code]: usernameTakenError,
});

export const userProcedures = {
  getList: userProcedure
    .use(roleGuard.adaptInput(() => ["admin"]))
    .input(
      z.object({
        search: z.string().nullable(),
        role: z.enum(["all", "admin", "mod", "class_teacher"] satisfies UserFilterRole[]),
        status: z.enum(["all", "active", "inactive"] satisfies UserFilterStatus[]),
      }),
    )
    .handler(({ input }) => {
      return userService.getList(input);
    }),

  getAllowList: userProcedure.use(roleGuard.adaptInput(() => ["all"])).handler(({ context }) => {
    return userService.getAllowListByUsername(context.user.username);
  }),

  getProfile: userProcedure.use(roleGuard.adaptInput(() => ["all"])).handler(({ context }) => {
    return userService.getProfileByUsername(context.user.username);
  }),

  toggleActive: userProcedure
    .use(roleGuard.adaptInput(() => ["admin"]))
    .input(z.object({ username: z.string(), state: z.boolean() }))
    .handler(({ input }) => {
      return userService.toggleActiveState(input.username, input.state);
    }),

  verifyPassword: userProcedure
    .use(roleGuard.adaptInput(() => ["admin"]))
    .input(z.object({ password: z.string() }))
    .handler(async ({ input, context }) => {
      return authService.verifyPassword(context.user.username, input.password);
    }),

  update: userProcedure
    .use(roleGuard.adaptInput(() => ["admin"]))
    .input(z.object({ username: z.string(), data: userUpdateSchema }))
    .handler(({ input }) => {
      return userService.update(input.username, input.data);
    }),

  delete: userProcedure
    .use(roleGuard.adaptInput(() => ["admin"]))
    .input(z.object({ username: z.string() }))
    .handler(({ input }) => {
      return userService.delete(input.username);
    }),
};
