import { error } from "@orpc/server";

export const streamNameExistsError = error("STREAM_NAME_EXISTS", {
  message: "Stream name is already exists",
});

export const streamIdRequiredError = error("STREAM_ID_REQUIRED", {
  message: "Stream id is required",
});

export const streamNotFoundError = error("STREAM_NOT_FOUND", {
  message: "Stream not found",
});
