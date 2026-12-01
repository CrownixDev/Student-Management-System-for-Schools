import { error } from "@orpc/server";

export const usernamePasswordRequiredError = error("USERNAME_PASSWORD_REQUIRED", {
  message: "Username and Password are required",
});

export const usernameTakenError = error("USERNAME_TAKEN", {
  message: "Username already taken",
});

export const invalidCredentialsError = error("INVALID_CREDENTIALS", {
  message: "Invalid credentials",
});

export const refreshTokenExpiredError = error("REFRESH_TOKEN_EXPIRED", {
  message: "Refresh token required",
});

export const invalidRefreshTokenError = error("INVALID_REFRESH_TOKEN", {
  message: "Invalid or expired refresh token",
});

export const accountDeactivatedError = error("ACCOUNT_DEACTIVATED", {
  message: "Your account is deactivated",
});

export const somethingWendWrongError = error("SOMETHING_WENT_WRONG", {
  message: "Something went wrong",
});
