/*
  Warnings:

  - A unique constraint covering the columns `[gradeLevelId,name,streamId]` on the table `Exam` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "Exam_gradeLevelId_name_key";

-- CreateIndex
CREATE UNIQUE INDEX "Exam_gradeLevelId_name_streamId_key" ON "Exam"("gradeLevelId", "name", "streamId");
