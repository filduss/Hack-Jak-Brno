-- Answers come from the adaptive task engine: one row per shown test, in order (`seq`).
-- The same test can be shown twice in one attempt, so (attemptId, taskId) is no longer unique.
-- Existing rows keep their data; `seq` is numbered by creation order. Scoring still reads the
-- old outcomes (correct / partially_correct / wrong ...), so old synthetic data stays usable.

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Answer" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "attemptId" TEXT NOT NULL,
    "seq" INTEGER NOT NULL,
    "taskId" TEXT NOT NULL,
    "area" INTEGER NOT NULL,
    "competence" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "outcome" TEXT NOT NULL,
    "durationMs" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Answer_attemptId_fkey" FOREIGN KEY ("attemptId") REFERENCES "Attempt" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Answer" ("id", "attemptId", "seq", "taskId", "area", "competence", "level", "outcome", "durationMs", "createdAt")
SELECT "id", "attemptId",
       ROW_NUMBER() OVER (PARTITION BY "attemptId" ORDER BY "createdAt", "id") - 1,
       "taskId", "area", "competence", "level", "outcome", "durationMs", "createdAt"
FROM "Answer";
DROP TABLE "Answer";
ALTER TABLE "new_Answer" RENAME TO "Answer";
CREATE UNIQUE INDEX "Answer_attemptId_seq_key" ON "Answer"("attemptId", "seq");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
