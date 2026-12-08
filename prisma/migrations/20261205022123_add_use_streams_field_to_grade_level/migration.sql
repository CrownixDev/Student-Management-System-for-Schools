-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_GradeLevel" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "academicYearId" TEXT NOT NULL,
    "batchId" TEXT,
    "name" TEXT NOT NULL,
    "useStreams" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "GradeLevel_academicYearId_fkey" FOREIGN KEY ("academicYearId") REFERENCES "AcademicYear" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "GradeLevel_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "Batch" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_GradeLevel" ("academicYearId", "batchId", "createdAt", "id", "name", "updatedAt") SELECT "academicYearId", "batchId", "createdAt", "id", "name", "updatedAt" FROM "GradeLevel";
DROP TABLE "GradeLevel";
ALTER TABLE "new_GradeLevel" RENAME TO "GradeLevel";
CREATE UNIQUE INDEX "GradeLevel_academicYearId_name_key" ON "GradeLevel"("academicYearId", "name");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
