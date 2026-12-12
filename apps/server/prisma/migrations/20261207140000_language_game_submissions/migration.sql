-- CreateTable
CREATE TABLE "language_game_submissions" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "gameId" TEXT NOT NULL,
    "submissionId" TEXT NOT NULL,
    "score" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "language_game_submissions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "language_game_submissions_gameId_idx" ON "language_game_submissions"("gameId");

-- CreateIndex
CREATE UNIQUE INDEX "language_game_submissions_studentId_gameId_submissionId_key" ON "language_game_submissions"("studentId", "gameId", "submissionId");

-- AddForeignKey
ALTER TABLE "language_game_submissions" ADD CONSTRAINT "language_game_submissions_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "language_game_submissions" ADD CONSTRAINT "language_game_submissions_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "language_games"("id") ON DELETE CASCADE ON UPDATE CASCADE;
