import { streamIdRequiredError, streamNameExistsError, streamNotFoundError } from "./stream.errors";
import { invalidDataProvidedError, recordInUseError } from "@/lib/orpc/errors";
import { protectedProcedure } from "@/lib/orpc/base";
import { streamService } from ".";
import { streamSchema } from "./stream.schema";
import { roleGuard } from "@/lib/orpc/middleware/role-guard";
import z from "zod";

const streamProcedure = protectedProcedure.errors({
  [streamIdRequiredError.code]: streamIdRequiredError,
  [streamNameExistsError.code]: streamNameExistsError,
  [streamNotFoundError.code]: streamNotFoundError,
  [invalidDataProvidedError.code]: invalidDataProvidedError,
  [recordInUseError.code]: recordInUseError,
});

export const streamProcedures = {
  getList: streamProcedure
    .use(roleGuard.adaptInput(() => ["admin", "mod"]))
    .input(z.object({ search: z.string().nullable() }))
    .handler(({ input }) => {
      return streamService.getList({ search: input.search });
    }),

  getAsOptions: streamProcedure.use(roleGuard.adaptInput(() => ["admin", "mod"])).handler(async () => {
    return await streamService.getAsOptions();
  }),

  create: streamProcedure
    .use(roleGuard.adaptInput(() => ["admin", "mod"]))
    .input(streamSchema)
    .handler(({ input }) => {
      return streamService.create(input);
    }),

  update: streamProcedure
    .use(roleGuard.adaptInput(() => ["admin", "mod"]))
    .input(z.object({ id: z.string(), data: streamSchema }))
    .handler(({ input }) => {
      return streamService.update(input.id, input.data);
    }),

  delete: streamProcedure
    .use(roleGuard.adaptInput(() => ["admin", "mod"]))
    .input(z.object({ id: z.string() }))
    .handler(({ input }) => {
      return streamService.delete(input.id);
    }),
};
