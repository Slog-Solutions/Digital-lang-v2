-- CreateEnum
CREATE TYPE "LearningStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "LearningMediaStorage" AS ENUM ('WEB_PUBLIC', 'LAB_DATA', 'EXTERNAL');

-- CreateEnum
CREATE TYPE "LearningMediaStatus" AS ENUM ('AVAILABLE', 'MISSING', 'UNVERIFIED');

-- CreateTable
CREATE TABLE "learning_languages" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nativeName" TEXT,
    "flagCode" TEXT,
    "description" TEXT,
    "status" "LearningStatus" NOT NULL DEFAULT 'DRAFT',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "learning_languages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "learning_courses" (
    "id" TEXT NOT NULL,
    "languageId" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "status" "LearningStatus" NOT NULL DEFAULT 'DRAFT',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "learning_courses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "learning_levels" (
    "id" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "cefr" TEXT,
    "title" TEXT NOT NULL,
    "sidebarLabel" TEXT,
    "tag" TEXT,
    "description" TEXT,
    "iconKey" TEXT,
    "status" "LearningStatus" NOT NULL DEFAULT 'DRAFT',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "metadata" JSON NOT NULL DEFAULT '{}',
    "contentHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "learning_levels_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "learning_modules" (
    "id" TEXT NOT NULL,
    "levelId" TEXT NOT NULL,
    "parentId" TEXT,
    "key" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "skill" TEXT,
    "objectives" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "status" "LearningStatus" NOT NULL DEFAULT 'DRAFT',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "metadata" JSON NOT NULL DEFAULT '{}',
    "contentHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "learning_modules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "learning_lessons" (
    "id" TEXT NOT NULL,
    "languageId" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "levelId" TEXT NOT NULL,
    "moduleId" TEXT,
    "key" TEXT NOT NULL,
    "name" TEXT,
    "title" TEXT NOT NULL,
    "nodeType" TEXT NOT NULL,
    "renderer" TEXT NOT NULL,
    "action" JSON,
    "cefr" TEXT,
    "skill" TEXT,
    "description" TEXT,
    "objectives" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "contentLessonId" TEXT,
    "status" "LearningStatus" NOT NULL DEFAULT 'DRAFT',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "version" INTEGER NOT NULL DEFAULT 1,
    "contentHash" TEXT NOT NULL,
    "source" JSONB NOT NULL DEFAULT '{}',
    "metadata" JSON NOT NULL DEFAULT '{}',
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "learning_lessons_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "learning_lesson_blocks" (
    "id" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "blockType" TEXT NOT NULL,
    "title" TEXT,
    "data" JSON NOT NULL,
    "schemaVersion" INTEGER NOT NULL DEFAULT 1,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "contentHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "learning_lesson_blocks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "learning_exercises" (
    "id" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "title" TEXT,
    "instructions" TEXT,
    "kind" TEXT NOT NULL,
    "isAssessment" BOOLEAN NOT NULL DEFAULT false,
    "scoring" JSONB NOT NULL DEFAULT '{}',
    "sourceBlock" TEXT,
    "sourcePath" TEXT,
    "status" "LearningStatus" NOT NULL DEFAULT 'PUBLISHED',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "contentHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "learning_exercises_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "learning_questions" (
    "id" TEXT NOT NULL,
    "exerciseId" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "prompt" TEXT NOT NULL,
    "options" JSONB,
    "answer" JSONB,
    "explanation" TEXT,
    "translations" JSONB NOT NULL DEFAULT '{}',
    "mediaId" TEXT,
    "tag" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "sourcePath" TEXT,
    "raw" JSON NOT NULL,
    "contentHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "learning_questions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "learning_vocabulary" (
    "id" TEXT NOT NULL,
    "languageId" TEXT NOT NULL,
    "levelId" TEXT,
    "lessonId" TEXT,
    "key" TEXT NOT NULL,
    "term" TEXT NOT NULL,
    "termNormalized" TEXT NOT NULL,
    "translations" JSONB NOT NULL DEFAULT '{}',
    "partOfSpeech" TEXT,
    "gender" TEXT,
    "plural" TEXT,
    "ipa" TEXT,
    "example" TEXT,
    "exampleTranslations" JSONB NOT NULL DEFAULT '{}',
    "audioMediaId" TEXT,
    "imageMediaId" TEXT,
    "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "contentHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "learning_vocabulary_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "learning_assessments" (
    "id" TEXT NOT NULL,
    "languageId" TEXT NOT NULL,
    "levelId" TEXT,
    "lessonId" TEXT,
    "key" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "description" TEXT,
    "timeLimitSec" INTEGER,
    "totalMarks" DOUBLE PRECISION,
    "passPercent" DOUBLE PRECISION,
    "sections" JSONB NOT NULL DEFAULT '[]',
    "status" "LearningStatus" NOT NULL DEFAULT 'DRAFT',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "contentHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "learning_assessments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "learning_media" (
    "id" TEXT NOT NULL,
    "storage" "LearningMediaStorage" NOT NULL,
    "storageKey" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "mimeType" TEXT,
    "sizeBytes" INTEGER,
    "durationMs" INTEGER,
    "checksum" TEXT,
    "status" "LearningMediaStatus" NOT NULL,
    "title" TEXT,
    "altText" TEXT,
    "transcript" TEXT,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "learning_media_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "learning_lesson_media" (
    "lessonId" TEXT NOT NULL,
    "mediaId" TEXT NOT NULL,
    "blockKey" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "role" TEXT NOT NULL,

    CONSTRAINT "learning_lesson_media_pkey" PRIMARY KEY ("lessonId","blockKey","path")
);

-- CreateTable
CREATE TABLE "learning_tags" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "metadata" JSONB NOT NULL DEFAULT '{}',

    CONSTRAINT "learning_tags_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "learning_lesson_tags" (
    "lessonId" TEXT NOT NULL,
    "tagId" TEXT NOT NULL,

    CONSTRAINT "learning_lesson_tags_pkey" PRIMARY KEY ("lessonId","tagId")
);

-- CreateTable
CREATE TABLE "learning_import_runs" (
    "id" TEXT NOT NULL,
    "mode" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "bundleChecksum" TEXT,
    "sourceCommit" TEXT,
    "counts" JSONB NOT NULL DEFAULT '{}',
    "warnings" JSONB NOT NULL DEFAULT '[]',
    "errors" JSONB NOT NULL DEFAULT '[]',
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" TIMESTAMP(3),

    CONSTRAINT "learning_import_runs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "learning_languages_code_key" ON "learning_languages"("code");

-- CreateIndex
CREATE UNIQUE INDEX "learning_languages_slug_key" ON "learning_languages"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "learning_courses_key_key" ON "learning_courses"("key");

-- CreateIndex
CREATE INDEX "learning_courses_languageId_status_sortOrder_idx" ON "learning_courses"("languageId", "status", "sortOrder");

-- CreateIndex
CREATE INDEX "learning_levels_courseId_status_sortOrder_idx" ON "learning_levels"("courseId", "status", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "learning_levels_courseId_key_key" ON "learning_levels"("courseId", "key");

-- CreateIndex
CREATE UNIQUE INDEX "learning_levels_courseId_code_key" ON "learning_levels"("courseId", "code");

-- CreateIndex
CREATE INDEX "learning_modules_levelId_parentId_sortOrder_idx" ON "learning_modules"("levelId", "parentId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "learning_modules_levelId_key_key" ON "learning_modules"("levelId", "key");

-- CreateIndex
CREATE INDEX "learning_lessons_levelId_moduleId_sortOrder_idx" ON "learning_lessons"("levelId", "moduleId", "sortOrder");

-- CreateIndex
CREATE INDEX "learning_lessons_languageId_status_idx" ON "learning_lessons"("languageId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "learning_lessons_courseId_key_key" ON "learning_lessons"("courseId", "key");

-- CreateIndex
CREATE INDEX "learning_lesson_blocks_lessonId_sortOrder_idx" ON "learning_lesson_blocks"("lessonId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "learning_lesson_blocks_lessonId_key_key" ON "learning_lesson_blocks"("lessonId", "key");

-- CreateIndex
CREATE INDEX "learning_exercises_lessonId_sortOrder_idx" ON "learning_exercises"("lessonId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "learning_exercises_lessonId_key_key" ON "learning_exercises"("lessonId", "key");

-- CreateIndex
CREATE INDEX "learning_questions_exerciseId_sortOrder_idx" ON "learning_questions"("exerciseId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "learning_questions_exerciseId_key_key" ON "learning_questions"("exerciseId", "key");

-- CreateIndex
CREATE INDEX "learning_vocabulary_languageId_levelId_idx" ON "learning_vocabulary"("languageId", "levelId");

-- CreateIndex
CREATE INDEX "learning_vocabulary_languageId_termNormalized_idx" ON "learning_vocabulary"("languageId", "termNormalized");

-- CreateIndex
CREATE INDEX "learning_vocabulary_lessonId_idx" ON "learning_vocabulary"("lessonId");

-- CreateIndex
CREATE UNIQUE INDEX "learning_vocabulary_languageId_key_key" ON "learning_vocabulary"("languageId", "key");

-- CreateIndex
CREATE INDEX "learning_assessments_languageId_levelId_status_idx" ON "learning_assessments"("languageId", "levelId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "learning_assessments_languageId_key_key" ON "learning_assessments"("languageId", "key");

-- CreateIndex
CREATE UNIQUE INDEX "learning_media_storage_storageKey_key" ON "learning_media"("storage", "storageKey");

-- CreateIndex
CREATE INDEX "learning_lesson_media_mediaId_idx" ON "learning_lesson_media"("mediaId");

-- CreateIndex
CREATE UNIQUE INDEX "learning_tags_key_key" ON "learning_tags"("key");

-- CreateIndex
CREATE INDEX "learning_lesson_tags_tagId_idx" ON "learning_lesson_tags"("tagId");

-- CreateIndex
CREATE INDEX "learning_import_runs_startedAt_idx" ON "learning_import_runs"("startedAt");

-- AddForeignKey
ALTER TABLE "learning_courses" ADD CONSTRAINT "learning_courses_languageId_fkey" FOREIGN KEY ("languageId") REFERENCES "learning_languages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_levels" ADD CONSTRAINT "learning_levels_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "learning_courses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_modules" ADD CONSTRAINT "learning_modules_levelId_fkey" FOREIGN KEY ("levelId") REFERENCES "learning_levels"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_modules" ADD CONSTRAINT "learning_modules_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "learning_modules"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_lessons" ADD CONSTRAINT "learning_lessons_languageId_fkey" FOREIGN KEY ("languageId") REFERENCES "learning_languages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_lessons" ADD CONSTRAINT "learning_lessons_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "learning_courses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_lessons" ADD CONSTRAINT "learning_lessons_levelId_fkey" FOREIGN KEY ("levelId") REFERENCES "learning_levels"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_lessons" ADD CONSTRAINT "learning_lessons_moduleId_fkey" FOREIGN KEY ("moduleId") REFERENCES "learning_modules"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_lessons" ADD CONSTRAINT "learning_lessons_contentLessonId_fkey" FOREIGN KEY ("contentLessonId") REFERENCES "learning_lessons"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_lesson_blocks" ADD CONSTRAINT "learning_lesson_blocks_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "learning_lessons"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_exercises" ADD CONSTRAINT "learning_exercises_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "learning_lessons"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_questions" ADD CONSTRAINT "learning_questions_exerciseId_fkey" FOREIGN KEY ("exerciseId") REFERENCES "learning_exercises"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_questions" ADD CONSTRAINT "learning_questions_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "learning_media"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_vocabulary" ADD CONSTRAINT "learning_vocabulary_languageId_fkey" FOREIGN KEY ("languageId") REFERENCES "learning_languages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_vocabulary" ADD CONSTRAINT "learning_vocabulary_levelId_fkey" FOREIGN KEY ("levelId") REFERENCES "learning_levels"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_vocabulary" ADD CONSTRAINT "learning_vocabulary_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "learning_lessons"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_vocabulary" ADD CONSTRAINT "learning_vocabulary_audioMediaId_fkey" FOREIGN KEY ("audioMediaId") REFERENCES "learning_media"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_vocabulary" ADD CONSTRAINT "learning_vocabulary_imageMediaId_fkey" FOREIGN KEY ("imageMediaId") REFERENCES "learning_media"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_assessments" ADD CONSTRAINT "learning_assessments_languageId_fkey" FOREIGN KEY ("languageId") REFERENCES "learning_languages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_assessments" ADD CONSTRAINT "learning_assessments_levelId_fkey" FOREIGN KEY ("levelId") REFERENCES "learning_levels"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_assessments" ADD CONSTRAINT "learning_assessments_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "learning_lessons"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_lesson_media" ADD CONSTRAINT "learning_lesson_media_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "learning_lessons"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_lesson_media" ADD CONSTRAINT "learning_lesson_media_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "learning_media"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_lesson_tags" ADD CONSTRAINT "learning_lesson_tags_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "learning_lessons"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_lesson_tags" ADD CONSTRAINT "learning_lesson_tags_tagId_fkey" FOREIGN KEY ("tagId") REFERENCES "learning_tags"("id") ON DELETE CASCADE ON UPDATE CASCADE;

