import "server-only";

import { IQueryParams } from "@/lib/filter";
import { UserRepository } from "./user.repository";
import { IUser, IUserAllowList, IUserProfile } from "./user.types";
import { UserFilterRole, UserFilterStatus } from "./user.cache";
import { prisma } from "@/lib/prisma";
import { invalidActiveStateError, usernameRequiredError, userNotFoundError } from "./user.errors";
import { userUpdateSchema } from "./user.schema";
import { invalidDataProvidedError } from "@/lib/orpc/errors";
import { hashPassword } from "@/lib/auth/password";
import z from "zod";
import { AuthRepository } from "../auth/auth.repository";
import { usernameTakenError } from "../auth/auth.errors";

export class UserService {
  constructor(
    private repository: UserRepository,
    private authRepository: AuthRepository,
  ) {}

  async getList({
    search,
    role = "all",
    status = "all",
  }: {
    search?: IQueryParams["search"];
    role?: UserFilterRole;
    status?: UserFilterStatus;
  }): Promise<IUser[]> {
    const users = await this.repository.getList({ search, role, status });
    return users.map((user) => ({
      ...user,
      teacher: user.teacher
        ? {
            id: user.teacher.id,
            fullName: user.teacher.fullName,
            phone: user.teacher.phone,
          }
        : null,
      classes:
        user.teacher?.classesAsClassTeacher.map((t) => ({
          name: t.name,
          grade: t.gradeLevel.name,
          year: t.gradeLevel.academicYear.name,
        })) ?? [],
    }));
  }

  async getAllowListByUsername(username: string): Promise<IUserAllowList> {
    if (!username) {
      throw new usernameRequiredError();
    }

    const user = await this.repository.getByUsername(username);
    if (!user) throw new userNotFoundError();

    let list;

    if (user?.teacherId) {
      list = await Promise.all([
        prisma.class.findMany({
          where: { teacherId: user.teacherId },
          select: { id: true },
        }),
        prisma.classSubject.findMany({
          where: { teacherId: user.teacherId },
          select: { classId: true, subjectId: true },
        }),
      ]);
    }

    return {
      id: user.id,
      role: user.role,
      teacherId: user.teacherId,
      classes: list?.[0].map((item) => item.id) ?? [],
      classSubjects: list?.[1] ?? [],
    };
  }

  async getProfileByUsername(username: string): Promise<IUserProfile> {
    if (!username) {
      throw new usernameRequiredError();
    }

    const user = await this.repository.getProfileByUsername(username);
    if (!user) {
      throw new userNotFoundError();
    }

    return {
      id: user.id,
      username: user.username,
      role: user.role,
      teacher: user.teacher
        ? {
            id: user.teacher.id,
            fullName: user.teacher.fullName,
            phone: user.teacher.phone,
          }
        : null,
      assignedClasses:
        user.teacher?.classesAsClassTeacher.map((cls) => ({
          id: cls.id,
          name: cls.name,
          streamId: cls.streamId,
          grade: cls.gradeLevel,
          academicYear: cls.gradeLevel.academicYear,
        })) ?? [],
    };
  }

  async toggleActiveState(username: string, state: boolean) {
    if (!username) throw new usernameRequiredError();
    if (state && typeof state !== "boolean") throw new invalidActiveStateError();

    return await this.repository.update(username, {
      isActive: state,
    });
  }

  async update(username: string, data: z.infer<typeof userUpdateSchema>) {
    const resultRes = userUpdateSchema.safeParse(data);
    if (!resultRes.success) {
      throw new invalidDataProvidedError();
    }

    const isUsernameAvailable = await this.authRepository.isUsernameAvailable(resultRes.data.username);
    if (username !== resultRes.data.username && !isUsernameAvailable) {
      throw new usernameTakenError();
    }

    let passwordHash: string | undefined = undefined;
    if (resultRes.data.password) {
      passwordHash = await hashPassword(resultRes.data.password);
    }

    return this.repository.update(username, {
      username: resultRes.data.username,
      role: resultRes.data.role,
      teacher: resultRes.data.teacherId ? { connect: { id: resultRes.data.teacherId } } : { disconnect: {} },
      passwordHash,
    });
  }

  async delete(username: string) {
    if (!username) throw new usernameRequiredError();
    return await this.repository.delete(username);
  }
}
