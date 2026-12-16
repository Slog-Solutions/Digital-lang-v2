-- Rollback for migration 20261202120000_learning_content.
-- Drops ONLY the learning_* tables and their enum types; no other table is touched.
-- Run against the lab database, e.g.:
--   docker exec -i lab-portal-offline-postgres-1 psql -U labportal -d labportal < apps/server/prisma/learning-content/rollback.sql
BEGIN;
DROP TABLE IF EXISTS
  "learning_lesson_tags",
  "learning_tags",
  "learning_lesson_media",
  "learning_questions",
  "learning_exercises",
  "learning_vocabulary",
  "learning_assessments",
  "learning_lesson_blocks",
  "learning_lessons",
  "learning_modules",
  "learning_levels",
  "learning_courses",
  "learning_languages",
  "learning_media",
  "learning_import_runs"
  CASCADE;
DROP TYPE IF EXISTS "LearningStatus", "LearningMediaStorage", "LearningMediaStatus";
-- Lets `prisma migrate deploy` apply the migration again later.
DELETE FROM "_prisma_migrations" WHERE migration_name = '20261202120000_learning_content';
COMMIT;
