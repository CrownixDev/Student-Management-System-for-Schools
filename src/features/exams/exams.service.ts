import "server-only";

import {
  IExamByEnrollmentId,
  IExamClassData,
  IExamListItem,
  IExamSubject,
  IExamTopResults,
  TopResultClass,
  TopResultStudent,
  TopResultStudentWithClass,
  TopResultSubjectStudent,
} from "./exams.types";
import { PrismaClientKnownRequestError } from "@prisma/client/runtime/client";
import { examMarksSchema, examSchema } from "./exams.schema";
import { AcademicYearsRepository } from "../academic-years/year.repository";
import { EnrollmentRepository } from "../enrollment/enrollment.repository";
import { GradesRepository } from "../grades/grades.repository";
import { ClassRepository } from "../class/class.repository";
import { ExamRepository } from "./exams.repository";
import { prisma } from "@/lib/prisma";
import { StrictOmit } from "@/lib/utils";
import {
  classNotFoundError,
  classIdRequiredError,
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
  usernameRequiredError,
  streamIdRequiredError,
} from "./exams.errors";
import { activeYearNotFoundError } from "../academic-years/year.errors";
import { forbiddenError, invalidDataProvidedError, recordInUseError } from "@/lib/orpc/errors";
import z from "zod";
import { userService } from "../user";

const sortTopResults = <T extends TopResultStudent>(students: Iterable<T>): T[] =>
  Array.from(students).sort(
    (a, b) => b.fullMarks - a.fullMarks || a.fullName.localeCompare(b.fullName) || a.id.localeCompare(b.id),
  );

export class ExamService {
  constructor(
    private repository: ExamRepository,
    private enrollmentRepository: EnrollmentRepository,
    private gradesRepository: GradesRepository,
    private classRepository: ClassRepository,
    private yearRepository: AcademicYearsRepository,
  ) {}

  async getList({ gradeId, streamId }: { gradeId: string; streamId?: string }): Promise<IExamListItem[]> {
    if (!gradeId) throw new gradeIdRequiredError();

    const grade = await this.gradesRepository.getListItemById(gradeId);
    if (!grade) throw new gradeNotFoundError();

    if (grade.useStreams && !streamId) {
      throw new streamIdRequiredError();
    }

    if (grade.useStreams) {
      return await this.repository.getList(gradeId, streamId);
    } else {
      return await this.repository.getList(gradeId);
    }
  }

  async getListItemById(examId: string): Promise<IExamListItem> {
    if (!examId) throw new examIdRequiredError();
    const exam = await this.repository.getListItemById(examId);
    if (!exam) throw new examNotFoundError();
    return exam;
  }

  async getExamSubjects(examId: string): Promise<IExamSubject[]> {
    if (!examId) throw new examIdRequiredError();
    return await this.repository.getExamSubjects(examId);
  }

  async getDataByEnrollmentId(enrollmentId: string): Promise<IExamByEnrollmentId[]> {
    if (!enrollmentId) throw new enrollmentIdRequiredError();

    const enrollment = await this.enrollmentRepository.getById(enrollmentId);
    if (!enrollment) {
      throw new enrollmentNotFoundError();
    }

    const exams = await this.repository.getList(enrollment.class.gradeLevelId);

    const marksByExamAndSubject = new Map(
      enrollment.marks.map((mark) => [`${mark.examSubject.examId}:${mark.examSubject.subjectId}`, mark]),
    );

    return exams.map((exam) => ({
      id: exam.id,
      name: exam.name,
      stream: exam.stream,
      subjects: enrollment.enrollmentSubjects.map(({ classSubject, medium }) => {
        const { subject } = classSubject;
        const mark = marksByExamAndSubject.get(`${exam.id}:${subject.id}`);

        return {
          id: subject.id,
          name: subject.name,
          code: subject.code,
          category: subject.category,
          medium: medium?.name ?? null,
          result: {
            marks: mark?.marks ?? null,
            status: mark?.status ?? null,
          },
        };
      }),
    }));
  }

  async getTopResults(gradeId: string, examId: string, streamId?: string): Promise<IExamTopResults> {
    if (!gradeId) throw new gradeIdRequiredError();
    if (!examId) throw new examIdRequiredError();

    const useStreams = await this.gradesRepository.useStreams(gradeId);
    if (useStreams && !streamId) {
      throw new streamIdRequiredError();
    }

    const [exam, grade] = await Promise.all([
      this.getListItemById(examId),
      this.gradesRepository.getAllStudentsWithResults(gradeId, examId, streamId),
    ]);

    if (!exam) throw new examNotFoundError();
    if (!grade) throw new gradeNotFoundError();

    const ignoredRankingSubjectIds = new Set(
      exam.examSubjects.filter((examSubject) => examSubject.ignoreRanking).map((examSubject) => examSubject.subject.id),
    );

    const byGrade = new Map<string, StrictOmit<TopResultStudentWithClass, "place">>();
    const subjectResults = new Map<
      string,
      {
        id: string;
        name: string;
        students: Map<string, TopResultSubjectStudent>;
      }
    >();

    const byClass = grade.classes.map((classItem) => {
      const students = new Map<string, StrictOmit<TopResultClass["topResult"][number], "place">>();

      for (const enrollment of classItem.enrollments) {
        const marksBySubjectId = new Map(enrollment.marks.map((mark) => [mark.examSubject.subject.id, mark]));
        const studentInfo = {
          id: enrollment.student.id,
          fullName: enrollment.student.fullName,
          admissionNo: enrollment.student.admissionNo,
        };
        const subjects = enrollment.marks.map((mark) => ({
          id: mark.examSubject.subject.id,
          name: mark.examSubject.subject.name,
          code: mark.examSubject.subject.code,
          result: {
            marks: mark.marks,
            status: mark.status,
          },
        }));
        const studentClass = { id: classItem.id, name: classItem.name };
        const classStudent = students.get(enrollment.student.id) ?? {
          ...studentInfo,
          classIndex: enrollment.classIndex,
          fullMarks: 0,
          subjects,
        };
        students.set(enrollment.student.id, classStudent);

        const gradeStudent = byGrade.get(enrollment.student.id) ?? {
          ...studentInfo,
          fullMarks: 0,
          class: studentClass,
        };
        byGrade.set(enrollment.student.id, gradeStudent);

        for (const { classSubject, medium } of enrollment.enrollmentSubjects) {
          const { subject } = classSubject;
          if (ignoredRankingSubjectIds.has(subject.id)) continue;

          const mark = marksBySubjectId.get(subject.id);
          const subjectResult = subjectResults.get(subject.id) ?? {
            id: subject.id,
            name: subject.name,
            students: new Map<string, TopResultSubjectStudent>(),
          };
          subjectResult.students.set(enrollment.student.id, {
            ...studentInfo,
            fullMarks: 0,
            class: studentClass,
            medium: medium?.name ?? null,
            status: mark?.status ?? null,
            classIndex: enrollment.classIndex,
          });
          subjectResults.set(subject.id, subjectResult);
        }

        for (const mark of enrollment.marks) {
          if (ignoredRankingSubjectIds.has(mark.examSubject.subject.id)) continue;

          const subjectResult = subjectResults.get(mark.examSubject.subject.id);
          const subjectStudent = subjectResult?.students.get(enrollment.student.id);
          const earnedMarks = mark.status === "absent" ? 0 : (mark.marks ?? 0);

          if (subjectStudent) {
            subjectStudent.fullMarks += earnedMarks;
          }

          classStudent.fullMarks += earnedMarks;
          gradeStudent.fullMarks += earnedMarks;
        }
      }

      return {
        id: classItem.id,
        name: classItem.name,
        topResult: sortTopResults(students.values()),
      };
    });

    const rankedGradeResults = () => {
      let prevMarks: number | null = null;
      let prevPlace = 0;
      let currentPlace = 0;

      const gradeResultList = sortTopResults(byGrade.values());

      return gradeResultList.map((student) => {
        currentPlace += 1;

        // if marks equel to previous student, both should get the same place
        if (student.fullMarks === prevMarks) {
          return { place: prevPlace, ...student };
        } else {
          // The actuall place should give if student's full marks higher that prevous one
          prevMarks = student.fullMarks;
          prevPlace = currentPlace;
          return { place: currentPlace, ...student };
        }
      });
    };

    const rankedClassResults = () => {
      return byClass.map((classItem) => {
        let prevMarks: number | null = null;
        let prevPlace = 0;
        let currentPlace = 0;

        return {
          ...classItem,
          topResult: classItem.topResult.map((student) => {
            currentPlace += 1;

            // if marks equel to previous student, both should get the same place
            if (student.fullMarks === prevMarks) {
              return { place: prevPlace, ...student };
            } else {
              // The actuall place should give if student's full marks higher that prevous one
              prevMarks = student.fullMarks;
              prevPlace = currentPlace;
              return { place: currentPlace, ...student };
            }
          }),
        };
      });
    };

    return {
      byGrade: rankedGradeResults(),
      byClass: rankedClassResults(),
      bySubject: Array.from(subjectResults.values()).map(({ students, ...subject }) => ({
        ...subject,
        topResult: sortTopResults(students.values()),
      })),
    };
  }

  async getExamDataForClass(classId: string, examId: string): Promise<IExamClassData> {
    if (!classId) throw new classIdRequiredError();
    if (!examId) throw new examIdRequiredError();

    const classData = await this.classRepository.getStudentsWithExamData(classId, examId);
    if (!classData) throw new classNotFoundError();

    return {
      id: classData.id,
      name: classData.name,
      gradeLevel: classData.gradeLevel,
      academicYear: classData.gradeLevel.academicYear,
      students: classData.enrollments.map((enrollment) => ({
        id: enrollment.student.id,
        admissionNo: enrollment.student.admissionNo,
        enrollmentId: enrollment.id,
        fullName: enrollment.student.fullName,
        classIndex: enrollment.classIndex,
        subjects: enrollment.marks.map((mark) => ({
          id: mark.examSubject.subject.id,
          name: mark.examSubject.subject.name,
          code: mark.examSubject.subject.code,
          result: {
            marks: mark.marks,
            status: mark.status,
          },
        })),
      })),
    };
  }

  async updateMarks(examId: string, data: z.infer<typeof examMarksSchema>, username: string) {
    if (!examId) throw new examIdRequiredError();
    if (!username) throw new usernameRequiredError();

    // get all classes related to marks
    const allClasses = await Promise.all(
      data.map((d) => {
        return prisma.enrollment.findUnique({ where: { id: d.enrollmentId }, select: { classId: true } });
      }),
    );

    // add those all marks to a set to remove duplicates
    const classSet = new Set();
    allClasses.forEach((c) => classSet.add(c?.classId));

    // verify all marks comes from a one class
    if (!(classSet.size === 1)) {
      throw new forbiddenError();
    }

    // get the class id related to the marks
    const classId = [...classSet][0] as string;
    if (!classId) {
      throw new forbiddenError();
    }

    const allowList = await userService.getAllowListByUsername(username);

    // if the user is not a admin or a mod and they are not the class teacher of the class that marks related to
    // they cannot update those marks
    if (allowList.role !== "admin" && allowList.role !== "mod") {
      if (!allowList.classes.includes(classId)) {
        throw new forbiddenError();
      }
    }

    // Continue to update marks

    const [activeYear, exam] = await Promise.all([
      this.yearRepository.getActiveYear(),
      this.repository.getListItemById(examId),
    ]);

    if (!activeYear) throw new activeYearNotFoundError();
    if (!exam) throw new examNotFoundError();

    if (exam.gradeLevel.academicYear.id !== activeYear.id) {
      throw new marksShouldBeFromCurrentYearsError();
    }

    const parsedRes = examMarksSchema.safeParse(data);
    if (!parsedRes.success) {
      throw new invalidDataProvidedError();
    }

    const subjectIds = [...new Set(parsedRes.data.map((mark) => mark.subjectId))];
    const examSubjects = await this.repository.getExamSubjectsBySubjectIds(examId, subjectIds);
    const examSubjectIds = new Map(examSubjects.map((examSubject) => [examSubject.subjectId, examSubject.id]));

    if (examSubjects.length !== subjectIds.length) {
      throw new examSubjectNotFoundError();
    }

    await prisma.$transaction(async (transaction) => {
      for (const mark of parsedRes.data) {
        const examSubjectId = examSubjectIds.get(mark.subjectId);
        if (!examSubjectId) throw new examSubjectNotFoundError();

        await transaction.mark.upsert({
          where: { enrollmentId_examSubjectId: { enrollmentId: mark.enrollmentId, examSubjectId } },
          update: { marks: mark.marks, status: mark.status },
          create: {
            enrollment: { connect: { id: mark.enrollmentId } },
            examSubject: { connect: { id: examSubjectId } },
            marks: mark.marks,
            status: mark.status,
          },
        });
      }
    });
  }

  async create({ gradeId, streamId, data }: { gradeId: string; streamId?: string; data: z.infer<typeof examSchema> }) {
    const parsedData = examSchema.safeParse(data);
    if (!parsedData.success) {
      throw new invalidDataProvidedError();
    }

    const grade = await this.gradesRepository.getListItemById(gradeId);
    if (!grade) throw new gradeNotFoundError();

    if (grade.useStreams && !streamId) {
      throw new streamIdRequiredError();
    }

    // Check if name is already exists
    let isExists: number;

    if (grade.useStreams) {
      isExists = await this.repository.getCount({ gradeLevelId: grade.id, name: parsedData.data.name, streamId });
    } else {
      isExists = await this.repository.getCount({ gradeLevelId: grade.id, name: parsedData.data.name });
    }

    if (isExists > 0) {
      throw new examNameExistsError();
    }

    try {
      await this.repository.create({
        name: parsedData.data.name,
        gradeLevel: { connect: { id: gradeId } },
        stream: streamId ? { connect: { id: streamId } } : undefined,
        examSubjects: {
          createMany: {
            data: parsedData.data.examSubjects.map((esub) => ({
              subjectId: esub.subject.id,
              maxMarks: esub.maxMarks,
              passMark: esub.passMark,
              ignoreRanking: esub.ignoreRanking,
            })),
          },
        },
      });
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === "P2002") {
          throw new examNameExistsError();
        }
      }
      throw error;
    }
  }

  async update(examId: string, data: z.infer<typeof examSchema>) {
    if (!examId) throw new examIdRequiredError();

    const parsedData = examSchema.safeParse(data);
    if (!parsedData.success) {
      throw new invalidDataProvidedError();
    }

    const grade = await this.gradesRepository.getListItemByExamId(examId);
    if (!grade) throw new gradeNotFoundError();

    const exam = await this.repository.getListItemById(examId);
    if (!exam) throw new examNotFoundError();

    if (grade.useStreams && !exam.stream?.id) {
      throw new streamIdRequiredError();
    }

    let isExists: number;
    if (grade.useStreams) {
      isExists = await this.repository.getCount({
        id: { not: examId },
        gradeLevelId: grade.id,
        streamId: exam.stream?.id,
        name: parsedData.data.name,
      });
    } else {
      isExists = await this.repository.getCount({
        id: { not: examId },
        gradeLevelId: grade.id,
        name: parsedData.data.name,
      });
    }

    if (isExists > 0) {
      throw new examNameExistsError();
    }

    try {
      await this.repository.update(examId, {
        name: parsedData.data.name,
        examSubjects: {
          // This is used to update=> if where clause if matched for existing record and, create=> if where does not match any of records
          upsert: parsedData.data.examSubjects.map((esub) => ({
            where: {
              examId_subjectId: { examId, subjectId: esub.subject.id },
            },
            update: {
              maxMarks: esub.maxMarks,
              passMark: esub.passMark,
              ignoreRanking: esub.ignoreRanking,
            },
            create: {
              subject: { connect: { id: esub.subject.id } },
              maxMarks: esub.maxMarks,
              passMark: esub.passMark,
              ignoreRanking: esub.ignoreRanking,
            },
          })),
        },
      });
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === "P2002") {
          throw new examNameExistsError();
        }
        if (error.code === "P2025") {
          throw new examNotFoundError();
        }
      }
      throw error;
    }
  }

  async delete(examId: string) {
    if (!examId) throw new examIdRequiredError();

    const exam = await this.repository.getRelations(examId);
    if (!exam) throw new examNotFoundError();

    const hasRelations = exam.examSubjects.some((subject) => subject.marks.length > 0);
    if (hasRelations) {
      throw new recordInUseError();
    }

    try {
      await prisma.$transaction(async (transaction) => {
        await transaction.examSubject.deleteMany({ where: { examId } });
        await this.repository.delete(examId, transaction);
      });
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === "P2025") {
          throw new examNotFoundError();
        }
        if (error.code === "P2003") {
          throw new recordInUseError();
        }
      }
      throw error;
    }
  }

  async deleteExamSubject(eSubId: string) {
    if (!eSubId) throw new examSubjectIdRequiredError();
    const esub = await this.repository.getExamSubjectById(eSubId);
    if (!esub) throw new examSubjectNotFoundError();
    const esubRel = await this.repository.getRelationsForExamSubject(esub.examId, esub.subjectId);

    // Do not delete the exam subject if any marks assined to it
    const hasRelations = esubRel.length > 0;
    if (hasRelations) {
      throw new recordInUseError();
    }

    try {
      await prisma.examSubject.delete({ where: { id: eSubId } });
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === "P2025") {
          throw new examSubjectNotFoundError();
        }
        if (error.code === "P2003") {
          throw new recordInUseError();
        }
      }
      throw error;
    }
  }
}
