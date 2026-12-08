import "server-only";

import { StreamCreateInput, StreamUpdateInput, StreamWhereInput } from "@/generated/prisma/models";
import { getCleanSearch, IQueryParams } from "@/lib/filter";
import { streamSelect } from "./stream.types";
import { prisma } from "@/lib/prisma";

export class StreamRepository {
  async getList({ search }: Pick<IQueryParams, "search">) {
    const cleanSearch = getCleanSearch(search);

    const where: StreamWhereInput = {};

    if (cleanSearch) {
      where.OR = [{ name: { contains: cleanSearch } }];
    }

    return await prisma.stream.findMany({
      where,
      select: streamSelect,
    });
  }

  async getListItemById(streamId: string) {
    return await prisma.stream.findUnique({
      where: { id: streamId },
      select: streamSelect,
    });
  }

  async getRelations(id: string) {
    return await prisma.stream.findUnique({
      where: { id },
      select: {
        classes: { select: { id: true } },
        exams: { select: { id: true } },
      },
    });
  }

  async create(data: StreamCreateInput) {
    return await prisma.stream.create({ data });
  }

  async update(id: string, data: StreamUpdateInput) {
    return await prisma.stream.update({ where: { id }, data });
  }

  async delete(id: string) {
    return await prisma.stream.delete({ where: { id } });
  }
}
