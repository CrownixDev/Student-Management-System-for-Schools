import "server-only";

import { IQueryParams } from "@/lib/filter";
import { IStreamListItem, IStreamOption } from "./stream.types";
import { PrismaClientKnownRequestError } from "@prisma/client/runtime/client";
import { invalidDataProvidedError, recordInUseError } from "@/lib/orpc/errors";
import { streamIdRequiredError, streamNameExistsError, streamNotFoundError } from "./stream.errors";
import { StreamRepository } from "./stream.repository";
import { streamSchema } from "./stream.schema";
import z from "zod";

export class StreamService {
  constructor(private repository: StreamRepository) {}

  async getList({ search }: Pick<IQueryParams, "search">): Promise<IStreamListItem[]> {
    return await this.repository.getList({ search });
  }

  async getListItemById(streamId: string): Promise<IStreamListItem> {
    if (!streamId) throw new streamIdRequiredError();
    const stream = await this.repository.getListItemById(streamId);
    if (!stream) throw new streamNotFoundError();
    return stream;
  }

  async getAsOptions(): Promise<IStreamOption[]> {
    const streamList = await this.repository.getList({});
    return streamList.map((stream) => ({ value: stream.id, label: stream.name }));
  }

  async create(data: z.infer<typeof streamSchema>) {
    const parsedData = streamSchema.safeParse(data);
    if (!parsedData.success) {
      throw new invalidDataProvidedError();
    }

    try {
      await this.repository.create({
        name: parsedData.data.name.trim(),
      });
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === "P2002") {
          throw new streamNameExistsError();
        }
      }
      throw error;
    }
  }

  async update(streamId: string, data: z.infer<typeof streamSchema>) {
    if (!streamId) throw new streamIdRequiredError();

    const parsedData = streamSchema.safeParse(data);
    if (!parsedData.success) {
      throw new invalidDataProvidedError();
    }

    try {
      await this.repository.update(streamId, {
        name: parsedData.data.name.trim(),
      });
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === "P2002") {
          throw new streamNameExistsError();
        }
        if (error.code === "P2025") {
          throw new streamNotFoundError();
        }
      }
      throw error;
    }
  }

  async delete(streamId: string) {
    if (!streamId) throw new streamIdRequiredError();

    const stream = await this.repository.getRelations(streamId);
    if (!stream) throw new streamNotFoundError();

    const hasRelations = stream.classes.length > 0 || stream.exams.length > 0;

    if (hasRelations) {
      throw new recordInUseError();
    }

    try {
      await this.repository.delete(streamId);
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === "P2025") {
          throw new streamNotFoundError();
        }
        if (error.code === "P2003") {
          throw new recordInUseError();
        }
      }
      throw error;
    }
  }
}
