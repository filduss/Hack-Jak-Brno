-- CreateTable
CREATE TABLE "AttemptWorkplace" (
    "attemptId" TEXT NOT NULL,
    "workplaceId" TEXT NOT NULL,

    PRIMARY KEY ("attemptId", "workplaceId"),
    CONSTRAINT "AttemptWorkplace_attemptId_fkey" FOREIGN KEY ("attemptId") REFERENCES "Attempt" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "AttemptWorkplace_workplaceId_fkey" FOREIGN KEY ("workplaceId") REFERENCES "Workplace" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "AttemptWorkplace_workplaceId_idx" ON "AttemptWorkplace"("workplaceId");
