import { UserFilterRole } from "./user.cache";
import { protectedProcedure } from "@/lib/orpc/base";
import { userService } from ".";
import { roleGuard } from "@/lib/orpc/middleware/role-guard";
import { noTeacherAssignedError, usernameRequiredError, userNotFoundError } from "./user.errors";
import z from "zod";

const userProcedure = protectedProcedure.errors({
  [noTeacherAssignedError.code]: noTeacherAssignedError,
  [usernameRequiredError.code]: usernameRequiredError,
  [userNotFoundError.code]: userNotFoundError,
});

export const userProcedures = {
  getList: userProcedure
    .use(roleGuard.adaptInput(() => ["admin"]))
    .input(
      z.object({
        search: z.string().nullable(),
        role: z.enum(["all", "admin", "mod", "class_teacher"] satisfies UserFilterRole[]),
      }),
    )
    .handler(({ input }) => {
      return userService.getList(input);
    }),

  getAllowList: userProcedure.use(roleGuard.adaptInput(() => ["all"])).handler(({ context }) => {
    return userService.getAllowListByUsername(context.user.username);
  }),

  toggleActive: userProcedure
    .use(roleGuard.adaptInput(() => ["admin"]))
    .input(z.object({ username: z.string(), state: z.boolean() }))
    .handler(({ input }) => {
      return userService.toggleActiveState(input.username, input.state);
    }),
};
