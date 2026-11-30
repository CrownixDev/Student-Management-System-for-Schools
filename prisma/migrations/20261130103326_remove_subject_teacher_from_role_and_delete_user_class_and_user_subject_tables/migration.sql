/*
  Warnings:

  - You are about to drop the `UserClass` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `UserSubject` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "UserClass";
PRAGMA foreign_keys=on;

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "UserSubject";
PRAGMA foreign_keys=on;
