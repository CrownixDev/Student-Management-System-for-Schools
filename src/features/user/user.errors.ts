import { error } from "@orpc/server";

export const usernameRequiredError = error("USERNAME_REQUIRED", {
  message: "Username required",
});

export const noTeacherAssignedError = error("NO_TEACHER_ASSIGNED", {
  message: "This account have no teacher assigned",
});

export const userNotFoundError = error("USER_NOT_FOUND", {
  message: "User not found",
});

export const invalidActiveStateError = error("INVALID_STATE", {
  message: "Invalid state provided",
});
