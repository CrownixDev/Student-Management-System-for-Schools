import { UserFilterRole } from "./user.cache";
import { protectedProcedure } from "@/lib/orpc/base";
import { userService } from ".";
import { roleGuard } from "@/lib/orpc/middleware/role-guard";
import { noTeacherAssignedError, usernameRequiredError } from "./user.errors";
import z from "zod";

const userProcedure = protectedProcedure.errors({
  [noTeacherAssignedError.code]: noTeacherAssignedError,
  [usernameRequiredError.code]: usernameRequiredError,
});

export const userProcedures = {
  getList: userProcedure
    .use(roleGuard.adaptInput(() => ["all"]))
    .input(
      z.object({
        search: z.string().nullable(),
        role: z.enum(["all", "admin", "mod", "class_teacher", "subject_teacher"] satisfies UserFilterRole[]),
      }),
    )
    .handler(({ input }) => {
      return userService.getList(input);
    }),

  getAllowListByUsername: userProcedure
    .use(roleGuard.adaptInput(() => ["all"]))
    .input(z.object({ username: z.string() }))
    .handler(({ input }) => {
      return userService.getAllowListByUsername(input.username);
    }),
};
