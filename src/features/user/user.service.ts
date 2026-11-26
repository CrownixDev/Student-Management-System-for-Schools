import "server-only";

import { IQueryParams } from "@/lib/filter";
import { UserRepository } from "./user.repository";
import { IUser, IUserAllowList } from "./user.types";
import { UserFilterRole } from "./user.cache";
import { prisma } from "@/lib/prisma";
import { noTeacherAssignedError, usernameRequiredError } from "./user.errors";

export class UserService {
  constructor(private repository: UserRepository) {}

  async getList({
    search,
    role = "all",
  }: {
    search?: IQueryParams["search"];
    role?: UserFilterRole;
  }): Promise<IUser[]> {
    const users = await this.repository.getList({ search, role });
    return users.map((user) => ({
      ...user,
      subjects: user.userSubjects.map((s) => ({ ...s.subject })),
      classes: user.userClasses.map((c) => ({ ...c.class })),
    }));
  }

  async getAllowListByUsername(username: string): Promise<IUserAllowList> {
    if (!username) {
      throw new usernameRequiredError();
    }

    const user = await this.repository.getByUsername(username);

    if (!user?.teacherId) {
      throw new noTeacherAssignedError();
    }

    const [classes, classSubjects] = await Promise.all([
      prisma.class.findMany({
        where: { teacherId: user.teacherId },
        select: { id: true },
      }),
      prisma.classSubject.findMany({
        where: { teacherId: user.teacherId },
        select: { classId: true, subjectId: true },
      }),
    ]);

    return {
      classes: classes.map((item) => item.id),
      classSubjects,
    };
  }
}
