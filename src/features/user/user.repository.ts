import "server-only";

import { prisma } from "@/lib/prisma";
import { userSelect } from "./user.types";
import { getCleanSearch, IQueryParams } from "@/lib/filter";
import { UserFilterRole, UserFilterStatus } from "./user.cache";
import { UserUpdateInput, UserWhereInput } from "@/generated/prisma/models";

export class UserRepository {
  async getList({
    search,
    role,
    status,
  }: {
    search?: IQueryParams["search"];
    role?: UserFilterRole;
    status: UserFilterStatus;
  }) {
    const cleanSearch = getCleanSearch(search);

    let where: UserWhereInput = {};
    if (cleanSearch) {
      where.OR = [
        { username: { contains: cleanSearch } },
        { teacher: { fullName: { contains: cleanSearch } } },
        { teacher: { phone: { contains: cleanSearch } } },
      ];
    }

    if (role !== "all") {
      where = { ...where, role: { equals: role } };
    }

    if (status !== "all") {
      if (status === "active") {
        where = { ...where, isActive: true };
      }
      if (status === "inactive") {
        where = { ...where, isActive: false };
      }
    }

    return await prisma.user.findMany({
      where,
      select: userSelect,
    });
  }

  async getByUsername(username: string) {
    return prisma.user.findUnique({
      where: { username },
      select: {
        id: true,
        isActive: true,
        teacherId: true,
        role: true,
      },
    });
  }

  async getProfileByUsername(username: string) {
    return prisma.user.findUnique({
      where: { username },
      select: {
        id: true,
        username: true,
        role: true,
        teacher: {
          select: {
            id: true,
            fullName: true,
            phone: true,
            classesAsClassTeacher: {
              where: { gradeLevel: { academicYear: { isCurrent: true } } },
              select: {
                id: true,
                name: true,
                streamId: true,
                gradeLevel: {
                  select: {
                    id: true,
                    name: true,
                    academicYear: {
                      select: {
                        id: true,
                        name: true,
                        isCurrent: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });
  }

  async update(username: string, data: UserUpdateInput) {
    return prisma.user.update({
      where: { username },
      data,
    });
  }

  async delete(username: string) {
    return prisma.user.delete({
      where: { username },
    });
  }
}
