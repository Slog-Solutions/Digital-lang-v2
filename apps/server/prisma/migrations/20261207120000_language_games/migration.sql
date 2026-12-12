-- CreateEnum
CREATE TYPE "LanguageGameStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "LanguageGameAssetKind" AS ENUM ('HTML', 'JS', 'CSS', 'FONT', 'IMAGE', 'DATA', 'RSC', 'OTHER');

-- CreateTable
CREATE TABLE "language_game_packages" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "languageCode" TEXT NOT NULL,
    "storageRootKey" TEXT NOT NULL,
    "assetCount" INTEGER NOT NULL DEFAULT 0,
    "sizeBytes" BIGINT NOT NULL DEFAULT 0,
    "checksum" TEXT,
    "status" "LanguageGameStatus" NOT NULL DEFAULT 'DRAFT',
    "metadata" JSONB,
    "importedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "language_game_packages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "language_game_categories" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "language_game_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "language_games" (
    "id" TEXT NOT NULL,
    "packageId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "gameType" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "languageCode" TEXT NOT NULL,
    "cefrLevel" TEXT,
    "thumbnailAssetPath" TEXT,
    "entryHtmlPath" TEXT NOT NULL,
    "mobileFriendly" BOOLEAN NOT NULL DEFAULT true,
    "status" "LanguageGameStatus" NOT NULL DEFAULT 'DRAFT',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "contentHash" TEXT,
    "externalDependencies" JSONB,
    "metadata" JSONB,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "language_games_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "language_game_category_links" (
    "id" TEXT NOT NULL,
    "gameId" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "language_game_category_links_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "language_game_assets" (
    "id" TEXT NOT NULL,
    "packageId" TEXT NOT NULL,
    "gameId" TEXT,
    "relativePath" TEXT NOT NULL,
    "assetKind" "LanguageGameAssetKind" NOT NULL,
    "mimeType" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "sha256" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "language_game_assets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "language_game_progress" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "gameId" TEXT NOT NULL,
    "sessionsCount" INTEGER NOT NULL DEFAULT 0,
    "bestScore" INTEGER NOT NULL DEFAULT 0,
    "lastScore" INTEGER NOT NULL DEFAULT 0,
    "totalQuestions" INTEGER NOT NULL DEFAULT 0,
    "correctAnswers" INTEGER NOT NULL DEFAULT 0,
    "wrongAnswers" INTEGER NOT NULL DEFAULT 0,
    "maxStreak" INTEGER NOT NULL DEFAULT 0,
    "totalDurationSec" INTEGER NOT NULL DEFAULT 0,
    "lastDifficulty" TEXT,
    "lastMode" TEXT,
    "lastPlayedAt" TIMESTAMP(3),
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "language_game_progress_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "language_game_packages_key_key" ON "language_game_packages"("key");

-- CreateIndex
CREATE INDEX "language_game_packages_languageCode_status_idx" ON "language_game_packages"("languageCode", "status");

-- CreateIndex
CREATE UNIQUE INDEX "language_game_categories_key_key" ON "language_game_categories"("key");

-- CreateIndex
CREATE INDEX "language_game_categories_sortOrder_idx" ON "language_game_categories"("sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "language_games_slug_key" ON "language_games"("slug");

-- CreateIndex
CREATE INDEX "language_games_packageId_idx" ON "language_games"("packageId");

-- CreateIndex
CREATE INDEX "language_games_languageCode_status_sortOrder_idx" ON "language_games"("languageCode", "status", "sortOrder");

-- CreateIndex
CREATE INDEX "language_games_status_sortOrder_idx" ON "language_games"("status", "sortOrder");

-- CreateIndex
CREATE INDEX "language_game_category_links_categoryId_sortOrder_idx" ON "language_game_category_links"("categoryId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "language_game_category_links_gameId_categoryId_key" ON "language_game_category_links"("gameId", "categoryId");

-- CreateIndex
CREATE INDEX "language_game_assets_gameId_idx" ON "language_game_assets"("gameId");

-- CreateIndex
CREATE INDEX "language_game_assets_packageId_assetKind_idx" ON "language_game_assets"("packageId", "assetKind");

-- CreateIndex
CREATE UNIQUE INDEX "language_game_assets_packageId_relativePath_key" ON "language_game_assets"("packageId", "relativePath");

-- CreateIndex
CREATE INDEX "language_game_progress_studentId_lastPlayedAt_idx" ON "language_game_progress"("studentId", "lastPlayedAt");

-- CreateIndex
CREATE INDEX "language_game_progress_gameId_idx" ON "language_game_progress"("gameId");

-- CreateIndex
CREATE UNIQUE INDEX "language_game_progress_studentId_gameId_key" ON "language_game_progress"("studentId", "gameId");

-- AddForeignKey
ALTER TABLE "language_games" ADD CONSTRAINT "language_games_packageId_fkey" FOREIGN KEY ("packageId") REFERENCES "language_game_packages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "language_game_category_links" ADD CONSTRAINT "language_game_category_links_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "language_games"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "language_game_category_links" ADD CONSTRAINT "language_game_category_links_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "language_game_categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "language_game_assets" ADD CONSTRAINT "language_game_assets_packageId_fkey" FOREIGN KEY ("packageId") REFERENCES "language_game_packages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "language_game_assets" ADD CONSTRAINT "language_game_assets_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "language_games"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "language_game_progress" ADD CONSTRAINT "language_game_progress_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "language_game_progress" ADD CONSTRAINT "language_game_progress_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "language_games"("id") ON DELETE CASCADE ON UPDATE CASCADE;
