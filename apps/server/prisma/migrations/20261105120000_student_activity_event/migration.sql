-- CreateTable
CREATE TABLE "StudentActivityEvent" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "stationId" TEXT,
    "clientId" TEXT,
    "kind" TEXT NOT NULL,
    "title" TEXT,
    "category" TEXT,
    "score" DOUBLE PRECISION,
    "total" DOUBLE PRECISION,
    "percentage" DOUBLE PRECISION,
    "durationSec" INTEGER,
    "payload" JSONB,
    "occurredAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StudentActivityEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "StudentActivityEvent_studentId_clientId_key" ON "StudentActivityEvent"("studentId", "clientId");

-- CreateIndex
CREATE INDEX "StudentActivityEvent_studentId_occurredAt_idx" ON "StudentActivityEvent"("studentId", "occurredAt");

-- CreateIndex
CREATE INDEX "StudentActivityEvent_kind_occurredAt_idx" ON "StudentActivityEvent"("kind", "occurredAt");

-- AddForeignKey
ALTER TABLE "StudentActivityEvent" ADD CONSTRAINT "StudentActivityEvent_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
