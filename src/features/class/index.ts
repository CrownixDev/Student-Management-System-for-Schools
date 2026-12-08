import { gradesRepository } from "../grades";
import { ClassRepository } from "./class.repository";
import { ClassService } from "./class.service";

export const classRepository = new ClassRepository();
export const classService = new ClassService(classRepository, gradesRepository);
export * from "./class.types";
