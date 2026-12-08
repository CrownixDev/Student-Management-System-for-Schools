import {
  classIdRequiredError,
  classNotFoundError,
  enrollmentIdRequiredError,
  enrollmentNotFoundError,
  examIdRequiredError,
  examNameExistsError,
  examNotFoundError,
  examSubjectIdRequiredError,
  examSubjectNotFoundError,
  gradeIdRequiredError,
  gradeNotFoundError,
  marksShouldBeFromCurrentYearsError,
  streamIdRequiredError,
  usernameRequiredError,
} from "./exams.errors";
import { activeYearNotFoundError } from "../academic-years/year.errors";
import { forbiddenError, invalidDataProvidedError, recordInUseError } from "@/lib/orpc/errors";
import { protectedProcedure } from "@/lib/orpc/base";
import { roleGuard } from "@/lib/orpc/middleware/role-guard";
import { examService } from ".";
import { examMarksSchema, examSchema } from "./exams.schema";
import z from "zod";

const examProcedure = protectedProcedure.errors({
  [classNotFoundError.code]: classNotFoundError,
  [enrollmentIdRequiredError.code]: enrollmentIdRequiredError,
  [enrollmentNotFoundError.code]: enrollmentNotFoundError,
  [examIdRequiredError.code]: examIdRequiredError,
  [examNameExistsError.code]: examNameExistsError,
  [examNotFoundError.code]: examNotFoundError,
  [examSubjectIdRequiredError.code]: examSubjectIdRequiredError,
  [examSubjectNotFoundError.code]: examSubjectNotFoundError,
  [gradeIdRequiredError.code]: gradeIdRequiredError,
  [gradeNotFoundError.code]: gradeNotFoundError,
  [marksShouldBeFromCurrentYearsError.code]: marksShouldBeFromCurrentYearsError,
  [activeYearNotFoundError.code]: activeYearNotFoundError,
  [invalidDataProvidedError.code]: invalidDataProvidedError,
  [recordInUseError.code]: recordInUseError,
  [classIdRequiredError.code]: classIdRequiredError,
  [usernameRequiredError.code]: usernameRequiredError,
  [forbiddenError.code]: forbiddenError,
  [streamIdRequiredError.code]: streamIdRequiredError,
});

export const examProcedures = {
  getList: examProcedure
    .use(roleGuard.adaptInput(() => ["all"]))
    .input(z.object({ gradeId: z.string(), streamId: z.string().optional() }))
    .handler(({ input }) => {
      return examService.getList(input);
    }),

  getListItemById: examProcedure
    .use(roleGuard.adaptInput(() => ["all"]))
    .input(z.object({ examId: z.string() }))
    .handler(({ input }) => {
      return examService.getListItemById(input.examId);
    }),

  getExamSubjects: examProcedure
    .use(roleGuard.adaptInput(() => ["all"]))
    .input(z.object({ examId: z.string() }))
    .handler(({ input }) => {
      return examService.getExamSubjects(input.examId);
    }),

  getDataByEnrollmentId: examProcedure
    .use(roleGuard.adaptInput(() => ["all"]))
    .input(z.object({ enrollmentId: z.string() }))
    .handler(({ input }) => {
      return examService.getDataByEnrollmentId(input.enrollmentId);
    }),

  getTopResults: examProcedure
    .use(roleGuard.adaptInput(() => ["all"]))
    .input(z.object({ gradeId: z.string(), examId: z.string(), streamId: z.string().optional() }))
    .handler(({ input }) => {
      return examService.getTopResults(input.gradeId, input.examId, input.streamId);
    }),

  getExamDataForClass: examProcedure
    .use(roleGuard.adaptInput(() => ["all"]))
    .input(z.object({ classId: z.string(), examId: z.string() }))
    .handler(({ input }) => {
      return examService.getExamDataForClass(input.classId, input.examId);
    }),

  updateMarks: examProcedure
    .use(roleGuard.adaptInput(() => ["all"]))
    .input(z.object({ examId: z.string(), data: examMarksSchema }))
    .handler(({ input, context }) => {
      return examService.updateMarks(input.examId, input.data, context.user.username);
    }),

  create: examProcedure
    .use(roleGuard.adaptInput(() => ["admin", "mod"]))
    .input(z.object({ gradeId: z.string(), streamId: z.string().optional(), data: examSchema }))
    .handler(({ input }) => {
      return examService.create(input);
    }),

  update: examProcedure
    .use(roleGuard.adaptInput(() => ["admin", "mod"]))
    .input(z.object({ examId: z.string(), data: examSchema }))
    .handler(({ input }) => {
      return examService.update(input.examId, input.data);
    }),

  delete: examProcedure
    .use(roleGuard.adaptInput(() => ["admin", "mod"]))
    .input(z.object({ examId: z.string() }))
    .handler(({ input }) => {
      return examService.delete(input.examId);
    }),

  deleteExamSubject: examProcedure
    .use(roleGuard.adaptInput(() => ["admin", "mod"]))
    .input(z.object({ id: z.string() }))
    .handler(({ input }) => {
      return examService.deleteExamSubject(input.id);
    }),
};
