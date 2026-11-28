-- CreateTable
CREATE TABLE "RoundWorkplace" (
    "roundId" TEXT NOT NULL,
    "workplaceId" TEXT NOT NULL,

    PRIMARY KEY ("roundId", "workplaceId"),
    CONSTRAINT "RoundWorkplace_roundId_fkey" FOREIGN KEY ("roundId") REFERENCES "Round" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "RoundWorkplace_workplaceId_fkey" FOREIGN KEY ("workplaceId") REFERENCES "Workplace" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Workplace" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "isDefault" BOOLEAN NOT NULL DEFAULT false
);
INSERT INTO "new_Workplace" ("code", "id", "name") SELECT "code", "id", "name" FROM "Workplace";
DROP TABLE "Workplace";
ALTER TABLE "new_Workplace" RENAME TO "Workplace";
CREATE UNIQUE INDEX "Workplace_code_key" ON "Workplace"("code");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE INDEX "RoundWorkplace_workplaceId_idx" ON "RoundWorkplace"("workplaceId");

-- Backfill default flag on the seeded workplace codes and link existing rounds to defaults + used workplaces.
UPDATE "Workplace"
SET "isDefault" = true
WHERE "code" IN ('AMB', 'KLIN', 'LUZ', 'LAB', 'URG', 'SAL', 'POJ', 'RAD', 'TRF', 'BO');

INSERT OR IGNORE INTO "RoundWorkplace" ("roundId", "workplaceId")
SELECT r."id", w."id"
FROM "Round" r
JOIN "Workplace" w ON w."isDefault" = true;

INSERT OR IGNORE INTO "RoundWorkplace" ("roundId", "workplaceId")
SELECT DISTINCT p."roundId", a."workplaceId"
FROM "Attempt" a
JOIN "Participant" p ON p."id" = a."participantId";

INSERT OR IGNORE INTO "RoundWorkplace" ("roundId", "workplaceId")
SELECT DISTINCT p."roundId", aw."workplaceId"
FROM "AttemptWorkplace" aw
JOIN "Attempt" a ON a."id" = aw."attemptId"
JOIN "Participant" p ON p."id" = a."participantId";
