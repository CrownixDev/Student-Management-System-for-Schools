import { Batch, GradeLevel } from "@/generated/prisma/client";
import { GradeLevelGetPayload, GradeLevelSelect } from "@/generated/prisma/models";
import { classListItemSelect, IClassListItem } from "../class/class.types";

export const gradeListSelect = {
  id: true,
  name: true,
  useStreams: true,
} satisfies GradeLevelSelect;

export type IGradeListItem = GradeLevelGetPayload<{
  select: typeof gradeListSelect;
}>;

export interface IGradeListItemForYear extends IGradeListItem {
  classCount: number;
}

export const gradesSelect = {
  id: true,
  name: true,
  useStreams: true,
  academicYear: { select: { id: true, name: true, isCurrent: true } },
  batch: {
    select: {
      id: true,
      name: true,
      type: true,
    },
  },
  classes: {
    select: classListItemSelect,
  },
} satisfies GradeLevelSelect;

export type IGradeWithClassesItem = {
  id: GradeLevel["id"];
  name: GradeLevel["name"];
  useStreams: boolean;
  academicYear: { id: string; name: string; isCurrent: boolean };
  batch: {
    id: Batch["id"];
    name: Batch["name"];
    type: Batch["type"];
  } | null;
  classes: IClassListItem[];
};
