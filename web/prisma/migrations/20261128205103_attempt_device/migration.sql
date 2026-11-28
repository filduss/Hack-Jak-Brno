-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Attempt" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "participantId" TEXT NOT NULL,
    "workplaceId" TEXT NOT NULL,
    "role" TEXT,
    "device" TEXT NOT NULL DEFAULT 'desktop',
    "startedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" DATETIME,
    "followupDone" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "Attempt_participantId_fkey" FOREIGN KEY ("participantId") REFERENCES "Participant" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Attempt_workplaceId_fkey" FOREIGN KEY ("workplaceId") REFERENCES "Workplace" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Attempt" ("finishedAt", "followupDone", "id", "participantId", "role", "startedAt", "workplaceId") SELECT "finishedAt", "followupDone", "id", "participantId", "role", "startedAt", "workplaceId" FROM "Attempt";
DROP TABLE "Attempt";
ALTER TABLE "new_Attempt" RENAME TO "Attempt";
CREATE INDEX "Attempt_participantId_idx" ON "Attempt"("participantId");
CREATE INDEX "Attempt_workplaceId_idx" ON "Attempt"("workplaceId");
CREATE INDEX "Attempt_device_idx" ON "Attempt"("device");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
