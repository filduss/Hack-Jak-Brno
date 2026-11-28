-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_MentorVolunteer" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "roundId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "contact" TEXT,
    "viaMicrosoft" BOOLEAN NOT NULL DEFAULT false,
    "workplaceId" TEXT NOT NULL,
    CONSTRAINT "MentorVolunteer_roundId_fkey" FOREIGN KEY ("roundId") REFERENCES "Round" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "MentorVolunteer_workplaceId_fkey" FOREIGN KEY ("workplaceId") REFERENCES "Workplace" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_MentorVolunteer" ("contact", "id", "name", "roundId", "workplaceId") SELECT "contact", "id", "name", "roundId", "workplaceId" FROM "MentorVolunteer";
DROP TABLE "MentorVolunteer";
ALTER TABLE "new_MentorVolunteer" RENAME TO "MentorVolunteer";
CREATE INDEX "MentorVolunteer_roundId_idx" ON "MentorVolunteer"("roundId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
