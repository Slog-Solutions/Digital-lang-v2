-- AlterEnum
ALTER TYPE "LearningMediaStorage" ADD VALUE IF NOT EXISTS 'LEARNING_PRIVATE';

-- CreateEnum
CREATE TYPE "LearningProgressStatus" AS ENUM ('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED');

-- CreateTable
CREATE TABLE "learning_course_enrollments" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "lastAccessedLessonId" TEXT,
    "lastAccessedAt" TIMESTAMP(3),
    "enrolledAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "learning_course_enrollments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "learning_lesson_progress" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "status" "LearningProgressStatus" NOT NULL DEFAULT 'IN_PROGRESS',
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastAccessedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "timeSpentSec" INTEGER NOT NULL DEFAULT 0,
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "learning_lesson_progress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "learning_assessment_attempts" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "exerciseId" TEXT NOT NULL,
    "assessmentId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'SUBMITTED',
    "answers" JSONB NOT NULL DEFAULT '{}',
    "results" JSONB,
    "totalQuestions" INTEGER NOT NULL DEFAULT 0,
    "answeredCount" INTEGER NOT NULL DEFAULT 0,
    "correctCount" INTEGER,
    "scorePercent" DOUBLE PRECISION,
    "graded" BOOLEAN NOT NULL DEFAULT false,
    "durationSec" INTEGER,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "learning_assessment_attempts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "learning_course_enrollments_courseId_idx" ON "learning_course_enrollments"("courseId");

-- CreateIndex
CREATE UNIQUE INDEX "learning_course_enrollments_studentId_courseId_key" ON "learning_course_enrollments"("studentId", "courseId");

-- CreateIndex
CREATE INDEX "learning_lesson_progress_studentId_courseId_lastAccessedAt_idx" ON "learning_lesson_progress"("studentId", "courseId", "lastAccessedAt");

-- CreateIndex
CREATE INDEX "learning_lesson_progress_lessonId_idx" ON "learning_lesson_progress"("lessonId");

-- CreateIndex
CREATE UNIQUE INDEX "learning_lesson_progress_studentId_lessonId_key" ON "learning_lesson_progress"("studentId", "lessonId");

-- CreateIndex
CREATE INDEX "learning_assessment_attempts_studentId_lessonId_submittedAt_idx" ON "learning_assessment_attempts"("studentId", "lessonId", "submittedAt");

-- CreateIndex
CREATE INDEX "learning_assessment_attempts_studentId_exerciseId_idx" ON "learning_assessment_attempts"("studentId", "exerciseId");

-- CreateIndex
CREATE INDEX "learning_assessment_attempts_courseId_studentId_idx" ON "learning_assessment_attempts"("courseId", "studentId");

-- AddForeignKey
ALTER TABLE "learning_course_enrollments" ADD CONSTRAINT "learning_course_enrollments_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_course_enrollments" ADD CONSTRAINT "learning_course_enrollments_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "learning_courses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_course_enrollments" ADD CONSTRAINT "learning_course_enrollments_lastAccessedLessonId_fkey" FOREIGN KEY ("lastAccessedLessonId") REFERENCES "learning_lessons"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_lesson_progress" ADD CONSTRAINT "learning_lesson_progress_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_lesson_progress" ADD CONSTRAINT "learning_lesson_progress_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "learning_courses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_lesson_progress" ADD CONSTRAINT "learning_lesson_progress_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "learning_lessons"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_assessment_attempts" ADD CONSTRAINT "learning_assessment_attempts_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_assessment_attempts" ADD CONSTRAINT "learning_assessment_attempts_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "learning_courses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_assessment_attempts" ADD CONSTRAINT "learning_assessment_attempts_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "learning_lessons"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_assessment_attempts" ADD CONSTRAINT "learning_assessment_attempts_exerciseId_fkey" FOREIGN KEY ("exerciseId") REFERENCES "learning_exercises"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_assessment_attempts" ADD CONSTRAINT "learning_assessment_attempts_assessmentId_fkey" FOREIGN KEY ("assessmentId") REFERENCES "learning_assessments"("id") ON DELETE SET NULL ON UPDATE CASCADE;
