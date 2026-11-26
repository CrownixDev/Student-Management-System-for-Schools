import { error } from "@orpc/server";

export const usernameRequiredError = error("USERNAME_REQUIRED", {
  message: "Username required",
});

export const noTeacherAssignedError = error("NO_TEACHER_ASSIGNED", {
  message: "This account have no teacher assigned",
});
