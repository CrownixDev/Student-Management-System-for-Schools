import { UserRole } from "@/generated/prisma/enums";
import { UserGetPayload, UserSelect } from "@/generated/prisma/models";
import { StrictOmit } from "@/lib/utils";

export const userSelect = {
  id: true,
  username: true,
  role: true,
  isActive: true,
  teacher: {
    select: {
      id: true,
      fullName: true,
      phone: true,
      classesAsClassTeacher: {
        select: {
          name: true,
          gradeLevel: {
            select: {
              name: true,
              academicYear: {
                select: { name: true },
              },
            },
          },
        },
      },
    },
  },
} satisfies UserSelect;

type UserClass = {
  year: string;
  grade: string;
  name: string;
};

export type IUser = StrictOmit<
  UserGetPayload<{
    select: typeof userSelect;
  }>,
  "teacher"
> & {
  teacher: {
    id: string;
    fullName: string;
    phone: string | null;
  } | null;
  classes: UserClass[];
};

export interface IUserAllowList {
  id: string;
  role: UserRole;
  teacherId: string | null;
  classes: string[];
  classSubjects: {
    classId: string;
    subjectId: string;
  }[];
}

export interface IUserAssignedClass {
  id: string;
  name: string;
  streamId: string | null;
  grade: { id: string; name: string };
  academicYear: { id: string; name: string; isCurrent: boolean };
}

export interface IUserProfile {
  id: string;
  username: string;
  role: UserRole;
  teacher: {
    id: string;
    fullName: string;
    phone: string | null;
  } | null;
  assignedClasses: IUserAssignedClass[];
}
