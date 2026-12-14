# German Learning Content — Implementation Plan

**Created:** 2026-12-14  
**Project:** LabPortal (`Lab Management(Offline)`)  
**Scope:** Integrate supplied German learning materials (`C:\Users\Sajal\Desktop\Shared\German content.zip\New folder (2)`) into the database-backed German Language Course (`german-lab`) across PostgreSQL, NestJS, React/TypeScript, Docker, and the Electron desktop application.  
**Supporting Audit Docs (local/gitignored):**
- `docs/audits/german-learning-content/CONTENT_INVENTORY.md`
- `docs/audits/german-learning-content/CURRICULUM_MAPPING.md`
- `docs/audits/german-learning-content/IMPLEMENTATION_PROGRESS.md`
- `docs/audits/german-learning-content/VERIFICATION_MATRIX.md`

---

## 1. Existing Architecture Analysis

The repository already contains a database-backed learning content subsystem (`learning_*` tables + `/api/learning` + `LearningContentGate`), alongside the separate `english-course` catalog and `language-games` subsystem:

- **PostgreSQL / Prisma (`apps/server/prisma/schema.prisma`):**
  - `LearningLanguage` (`en`, `de`), `LearningCourse` (`english-lab`, `english-course`, `german-lab`), `LearningLevel`, `LearningModule`, `LearningLesson`, `LearningLessonBlock`, `LearningExercise`, `LearningQuestion`, `LearningVocabulary`, `LearningAssessment`, `LearningMedia`, `LearningLessonMedia`, `LearningTag`, `LearningLessonTag`, `LearningImportRun`.
  - Live DB baseline for `german-lab`: `12` `LearningLevel` rows (`00_COURSE_INTRODUCTION`, `01_A1_BEGINNER` .. `06_C2_PROFICIENCY`, `07`–`11` resource folders), `0` `LearningModule` rows, `196` `LearningLesson` rows. Only `8` lessons currently have content blocks (`2` in Course Introduction, `6` in A1 Beginner using dedicated React views); the remaining `188` lesson rows are unauthored placeholder stubs.
  - **Gap identified:** `learning_*` tables currently have **no** student progress, course enrollment/resume, or exercise attempt persistence tables. `GermanLabWorkspace.tsx` previously rendered hardcoded `0 / N completed` and `0% Completed` strings and fetched all German content upfront via `LearningContentGate`.
- **Backend (`apps/server/src/modules/learning-content/`):**
  - `LearningContentController` exposes read-only endpoints under `/api/learning` guarded by `StationOrStudentGuard` (accepting station or user JWT; draft filtering restricted to `TEACHER` / `ADMIN`).
  - `LearningMediaController` currently exposes `GET /api/learning/media/:mediaId/file` with `@Public()` and `streamFileWithRange` for `LAB_DATA`.
  - `StorageService` resolves `LAB_DATA_ROOT`. Private `language-games` assets are hosted on disk at `C:\LabManagementPrivate\language-games` and bind-mounted read-only into `/data/language-games` in `docker-compose.yml`.
- **Frontend (`apps/web/src/features/student/`):**
  - `GermanLabWorkspace.tsx` renders the German syllabus sidebar, breadcrumbs, welcome header, Selected Course Folder card, module/lesson list, and `Start lesson` actions.
  - Existing A1 interactive views (`GermanAlphabetWidget`, `GermanGreetingsLessonView`, `GermanSelfIntroLessonView`, `GermanNumbersLessonView`, `GermanNounsLessonView`) load blocks from `LessonContentGate` (`course="german-lab"`).
  - `LearningContentGate.tsx` loads the `german-lab` syllabus and unit content into `content/german-lab-content.ts`.
  - `MyCoursesView.tsx` and `StudentHome.tsx` (`dashboard/student-catalog.ts`) read `GERMAN_COURSE_SPACES` and `GERMAN_UNIT_CONTENT` to compute German folder/lesson counts.
- **Electron (`apps/desktop/`):**
  - Current development executable: `apps/desktop/release/win-unpacked/LabPortal.exe` (loads `app://lab/index.html` from `resources/web/` via `protocol.ts`, connects to backend URL from `server-config.json` / `AppData/LabPortal/config.json`).

---

## 2. Source Content Inventory Summary

Inspection of `C:\Users\Sajal\Desktop\Shared\German content.zip` (`213,713` bytes, SHA-256 `3d0829c57fb07dab891f1643b6691102747a4e082b2e3d271f87937bd63cd1db`):

- **Total source files:** `33` UTF-8 `.txt` documents (`630,089` bytes extracted) under `New folder (2)/`.
- **Formats present:** 33 `.txt` files (`0` PDFs, `0` DOCX, `0` PPTX, `0` HTML, `0` audio/video/images).
- **Encoding & integrity:** All 33 files decode cleanly as UTF-8 with intact German characters (`ä, ö, ü, Ä, Ö, Ü, ß`) and Hindi Devanagari script; `0` empty files, `0` corrupted files, `0` SHA-256 duplicates.
- **Educational contents extracted:**
  - `411` structured tab-separated grammar/vocabulary tables (`2,254` bilingual German/English/Hindi vocabulary & grammar rows).
  - Dialogues, reading passages (with English & Hindi translations), comprehension questions (`15`), translation/speaking practice prompts (`127`), common mistake callouts, quick revisions.
  - `930` multiple-choice questions (`560` in A2, `370` in B1).
- **Identified source gaps & cleanup requirements:**
  1. **Missing answer keys:** None of the 33 `.txt` files include MCQ answer keys (`0/30 answered` / `Submit Test` UI text copied unsubmitted), and 9 translation/speaking sections show `"Reveal answers"` / `"Show Answer"` labels with no solution text. Per project policy, answers will **not** be fabricated; MCQs will be imported as unkeyed practice/assessments (`answer: null`, `answerKeyStatus: "MISSING_IN_SOURCE"`).
  2. **Stray web-carousel markers:** 8 files contain isolated blank-line-padded numbers (`5`, `6`, `8`, `10`) and domain chips (`quizlet.com`, `haevbw.de`, etc.) left over from missing image carousels. The parser will strip these from structured lesson blocks while preserving raw original `.txt` source files untouched in private storage.
  3. **3-option MCQs & unprefixed options:** 3 A2 files uniformly use 3 options (`A–C`), 3 A2 files have 3 options on Q30 only, and 4 B1 files format MCQ options as 4 unlabelled lines separated by blank lines. The parser handles both formats deterministically.

---

## 3. Identified Proficiency Levels & Curriculum Structure

### Levels
- **`00_COURSE_INTRODUCTION`** (`introduction`): **Available** — `1` module, `2` populated lessons (existing Overview & German Language Intro; `02_Learning_Objectives` remains unpopulated `DRAFT`).
- **`01_A1_BEGINNER`** (`a1`, CEFR `A1`): **Available** — `2` modules, `6` populated interactive lessons (existing Alphabet, Greetings, Self Intro, Personal Info, Numbers, Nouns & Gender; `26` unauthored placeholder keys preserved as `DRAFT`).
- **`02_A2_ELEMENTARY`** (`a2`, CEFR `A2`): **Available (New)** — `4` modules, **`20` imported lessons** mapped 1-to-1 to existing syllabus keys `02__05`..`02__24` in logical pedagogical order (`9` unauthored stubs preserved as `DRAFT`). Five files note `A1–A2` internally and retain `cefrRange: "A1–A2"` metadata without duplication.
- **`03_B1_INTERMEDIATE`** (`b1`, CEFR `B1`): **Available (New)** — `4` modules, **`13` imported lessons** mapped 1-to-1 to existing syllabus keys `03__01`..`03__13` in logical pedagogical order (`15` unauthored stubs preserved as `DRAFT`). Files noting `A1–B1`, `A2–B1`, or `B1–B2` internally retain `cefrRange` metadata without duplication.
- **`04_B2_UPPER_INTERMEDIATE` .. `11_STUDENT_RESOURCES`**: **Not Populated (`0` published lessons)** — existing level metadata retained; displayed in empty/unavailable state rather than fabricating lessons.

Full module-by-module and lesson-by-lesson mapping is documented in `docs/audits/german-learning-content/CURRICULUM_MAPPING.md`.

---

## 4. Database Architecture & Required Changes

Reuse existing `learning_*` models (`LearningLanguage`, `LearningCourse`, `LearningLevel`, `LearningModule`, `LearningLesson`, `LearningLessonBlock`, `LearningExercise`, `LearningQuestion`, `LearningVocabulary`, `LearningAssessment`, `LearningMedia`, `LearningLessonMedia`, `LearningTag`, `LearningLessonTag`, `LearningImportRun`).

Add additive schema support in `apps/server/prisma/schema.prisma`:
1. **`LearningMediaStorage` enum value:** add `LEARNING_PRIVATE` for private learning-content files stored outside `apps/web/public` and outside Git/Docker build contexts.
2. **`LearningProgressStatus` enum:** `NOT_STARTED | IN_PROGRESS | COMPLETED`.
3. **`LearningCourseEnrollment` (`learning_course_enrollments`):** `studentId`, `courseId`, `lastAccessedLessonId`, `lastAccessedAt`, `enrolledAt`, `completedAt`, `@@unique([studentId, courseId])`. Powers "Resume / Continue Learning" and course-level enrollment tracking.
4. **`LearningLessonProgress` (`learning_lesson_progress`):** `studentId`, `courseId`, `lessonId`, `status`, `startedAt`, `lastAccessedAt`, `completedAt`, `timeSpentSec`, `metadata`, `@@unique([studentId, lessonId])`, indexed on `(studentId, courseId, lastAccessedAt)`.
5. **`LearningAssessmentAttempt` (`learning_assessment_attempts`):** `studentId`, `courseId`, `lessonId`, `exerciseId`, `assessmentId`, `status` (`SUBMITTED | SCORED`), `answers` JSON, `results` JSON, `totalQuestions`, `answeredCount`, `correctCount`, `scorePercent`, `graded`, `durationSec`, `startedAt`, `submittedAt`, indexed on `(studentId, lessonId, submittedAt)` and `(courseId, studentId)`.

Existing tables (`User`, `Batch`, `Enrollment`, `Attempt`, `LanguageGame*`, `english-course`, `english-lab`, `german-lab` existing rows) remain intact without destructive modifications.

---

## 5. Private Storage Strategy

- **Host location:** `C:\LabManagementPrivate\learning-content\german` (raw source `.txt` documents and any future PDF/audio/video/image resources synced safely by SHA-256).
- **Container mount (`docker-compose.yml`):** read-only bind mount `${LEARNING_CONTENT_HOST_DIR:-/srv/lab-management/private-content/learning-content}:/data/learning-content:ro` with server env `LEARNING_CONTENT_STORAGE_ROOT=/data/learning-content`.
- **Database reference:** `LearningMedia` rows with `storage = LEARNING_PRIVATE` and relative `storageKey` (e.g. `german/a2/A2 elementry Akkusativ Case.txt`), `mimeType`, `sizeBytes`, `checksum` (SHA-256), linked via `LearningLessonMedia`. Raw Windows paths are never exposed in APIs or frontend bundles.
- **Serving:** Authenticated `StationOrStudentGuard` endpoints streaming with path-containment validation (`path.resolve` inside root) and HTTP `Range` support via `streamFileWithRange`.

---

## 6. German Content Importer Design

Create a dedicated, reusable importer CLI under `apps/server/prisma/german-content/` (registered in `apps/server/package.json` as `german:import`, plus exported pure parser/classifier functions for Vitest):
- Accepts `--source <zip-or-folder>`, `--target <private-storage-root>`, `--course german-lab`, `--status DRAFT|PUBLISHED`, `--dry-run` / `--apply`, `--sync-files-only`, `--publish-verified`, `--rights-confirmed`, `--manifest-out`, `--report-dir`.
- Uses `adm-zip` (already in `apps/server/package.json`) with strict zip-slip path traversal rejection, UTF-8 / Unicode preservation (`ä, ö, ü, Ä, Ö, Ü, ß`), no macro/script execution, SHA-256 duplicate & integrity checks.
- Parses each `.txt` document into structured JSON blocks (`GERMAN_STRUCTURED_LESSON`: metadata, objectives, sections of `prose`, `callout`, `table`, `dialogue`, `reading`, `examples`, `translation_practice`, `revision`, `mistakes`), normalised `LearningVocabulary` entries, `LearningExercise` / `LearningQuestion` MCQ rows (`isAssessment: true` where quiz/test), `LearningAssessment` records, `LearningTag` entries (`cefr-span`, skill tags), and `LearningMedia` references to the private raw resource.
- Organizes `00_COURSE_INTRODUCTION`, `01_A1_BEGINNER`, `02_A2_ELEMENTARY`, and `03_B1_INTERMEDIATE` into `LearningModule` groups, preserves existing A1/Intro blocks unchanged, marks unpopulated placeholder stubs `DRAFT`, writes per-lesson transactions, records `LearningImportRun`, and is 100% idempotent on re-run.
- Ensure `apps/server/prisma/learning-content/extract.ts` / `import.ts` preserves imported German A2/B1 modules/lessons rather than overwriting them.

---

## 7. Backend API Design (`/api/learning`)

Extend `LearningContentController` and `LearningContentService` (authenticated with `StationOrStudentGuard`; staff-only draft visibility; answer keys withheld from learners whenever `answer !== null && answersHidden`):
- Existing routes preserved (`languages`, `levels`, `levelModules`, `syllabus`, `moduleLessons`, `lesson`, `lessonByKey`, `exercises`, `vocabulary`, `assessments`, `assessment`).
- New/extended routes:
  - `GET /api/learning/courses/:courseKey/curriculum` — full DB-backed Course Guide & populated hierarchy (levels, modules, lessons, objectives, assessments, completion criteria).
  - `GET /api/learning/courses/:courseKey/search?q=&level=&skill=` — full-text search across German lessons, blocks, and vocabulary.
  - `GET /api/learning/courses/:courseKey/progress` — student-isolated course, level, module, lesson completion + `lastAccessedLesson` resume summary + latest attempt stats.
  - `POST /api/learning/lessons/:lessonId/access` — records lesson access (`IN_PROGRESS`, updates `lastAccessedAt` / `timeSpentSec` and course resume pointer; never auto-completes).
  - `POST /api/learning/lessons/:lessonId/complete` — marks lesson `COMPLETED` with timestamp.
  - `GET /api/learning/lessons/:lessonId/attempts` — student's own prior quiz/assessment submissions for that lesson.
  - `POST /api/learning/exercises/:exerciseId/submit` & `POST /api/learning/assessments/:assessmentId/submit` — validates answers DTO, grades keyed items server-side (`SCORED`) or persists unkeyed submissions honestly (`SUBMITTED`, `graded: false`, `scorePercent: null`), returns feedback (and reveals explanations/answers only post-submission when keyed).
  - `GET /api/learning/assets/:assetId` (plus `/api/learning-assets/:assetId` alias) — authenticated resource streaming (`Content-Disposition`, MIME type, HTTP `Range` support), strictly rejecting draft/unlinked/traversal requests.
- Update `LearningContentService.levels()` & `syllabus()` to count/expose only `PUBLISHED` modules/lessons so learner counts are strictly accurate from PostgreSQL.

---

## 8. Frontend Integration (`apps/web`)

Preserve the exact green-and-white `GermanLabWorkspace` layout, header, sidebar, breadcrumbs, Selected Course Folder card, Module/Lesson listing, and button styles:
1. **Dynamic level & module navigation:**
   - Sidebar shows populated levels as active (`Course Introduction`, `A1 Beginner`, `A2 Elementary`, `B1 Intermediate`) with real lesson counts from DB; unpopulated levels (`B2`..`Student Resources`) show an honest empty state when opened and are clearly marked unavailable/empty.
   - Selecting a level loads its modules via `/api/learning/languages/de/levels/:level/modules?course=german-lab` plus student progress from `/api/learning/courses/german-lab/progress`, showing actual module count, lesson count, completion percentage, `Start Learning` / `Continue Learning` button, and ordered modules -> lessons.
   - Selecting a module lists its lessons with completion status (`Not Started`, `In Progress`, `Completed`), skill/type badges, and `Start lesson` / `Review lesson` buttons.
2. **Course Guide:**
   - Interactive Course Guide view/modal driven by `GET /api/learning/courses/german-lab/curriculum`, displaying populated levels, descriptions, modules, lessons, learning objectives, sequence, assessments, and completion criteria.
3. **Structured Lesson Viewer (`GermanStructuredLessonView.tsx`):**
   - Renders `GERMAN_STRUCTURED_LESSON` blocks: learning objectives, English/Hindi language toggle (`English`, `हिन्दी`, `Bilingual`), clean grammar/vocabulary tables with search/filter, bilingual example cards, dialogue bubbles, reading comprehension passages, translation/speaking self-check prompts, revision summary, downloadable/viewable private source sheet via authenticated API blob fetch, and interactive MCQ assessment runner (persisting answers via `POST /api/learning/exercises/:exerciseId/submit`).
   - Supports Previous Lesson, Next Lesson, Back to Module, Mark as Complete (`POST /api/learning/lessons/:lessonId/complete`), and Continue Learning.
   - Existing A1 bespoke components (`GermanAlphabetWidget`, `GermanGreetingsLessonView`, etc.) also integrate with `access` / `Mark as Complete` / Prev-Next navigation.
4. **Student Portal Integration:**
   - Update `LearningContentGate.tsx` to load syllabus without preloading all 41 lesson payloads unnecessarily (lessons load on demand with React Query caching).
   - Update `MyCoursesView.tsx` / `student-catalog.ts` to show real database-backed German course progress and populated counts.

---

## 9. Offline Compatibility & Security

- Zero external requests: no external CDNs, fonts, scripts, or APIs. All fonts/assets/API calls remain local to NestJS / Nginx / `app://lab`.
- No raw HTML injection (`dangerouslySetInnerHTML` avoided; all text rendered safely via React JSX).
- No answer keys exposed pre-submission; unkeyed exercises stay ungraded rather than fabricated.
- Strict student progress isolation by resolved `studentId` (never trusted from request body).
- Draft content protected (`TEACHER`/`ADMIN` preview only).
- Private storage assets strictly authenticated and path-containment validated; never bundled into `apps/web/public` or `app.asar`.

---

## 10. Testing, Deployment, Electron Update & Rollback Strategy

1. **Disposable environment testing (Phase 9):**
   - Spin up disposable PostgreSQL 16 container (`de-test-pg` on loopback port `15441`) and temporary private storage directory.
   - Run `prisma migrate deploy` from scratch, test `german:import` (dry-run, ZIP & directory modes, Unicode filenames, DRAFT vs PUBLISHED, idempotent re-import, duplicate/traversal guards).
   - Run backend Vitest unit + HTTP/PostgreSQL integration tests (levels, modules, lessons, curriculum guide, search, private asset streaming with range & auth, assessment submission, progress persistence, student isolation, draft protection).
   - Run shared & web Vitest suites, ESLint, TypeScript typechecks, and production builds.
   - Verify offline browser playback in headless Chrome with non-loopback network blocked.
2. **Approval gate & live deployment (Phase 10):**
   - Obtain owner confirmation on institutional usage rights, missing answer-key handling, and live deployment go-ahead.
   - Verify live Docker environment, record DB baseline, create fresh `pg_dump -Fc` backup with SHA-256 + `pg_restore --list` + isolated rehearsal restore, tag rollback images (`lab-portal/server:rollback-...`, `lab-portal/web:rollback-...`), back up `apps/desktop/release/win-unpacked/resources/web`.
   - Sync source assets to `C:\LabManagementPrivate\learning-content\german`, apply additive migration (`prisma migrate deploy`), import German content as DRAFT, verify integrity, publish approved content, rebuild only changed services (`server`, `web`).
3. **Electron update & verification (Phase 11–13):**
   - Gracefully quit any running `LabPortal.exe`, back up `win-unpacked/resources/web`, replace with verified production `apps/web/dist` (preserving `app.asar`, `config.js`, `server-config.json`, preload), launch `apps/desktop/release/win-unpacked/LabPortal.exe`, verify with a dedicated QA student account (created for testing and cleaned up/isolated from real students), capture all required screenshots under `docs/audits/german-learning-content/screenshots/`, verify Language Games regression (42 German, 48 Chinese, 1 Chinese DRAFT), and produce final report.
4. **Rollback:**
   - Database: `pg_restore` verified pre-change dump (or revert `german-lab` A2/B1 modules/lessons + additive migration if no user data loss).
   - Containers: retag `rollback-*` server/web images and `docker compose up -d --no-build`.
   - Electron: restore backed-up `resources/web` directory.

---

## 11. Remaining Uncertainties Requiring Owner Decision Before Live Publication

1. **Missing MCQ & Translation Answer Keys:** All 33 `.txt` files omit MCQ answer keys (and 9 files omit expanded translation keys). Current plan stores them honestly as ungraded/self-check practice (`graded: false`) until official answer keys are supplied. Owner to confirm whether to keep them ungraded or supply official keys before/after import.
2. **Institutional Usage Rights:** Source `.txt` files appear to be compiled learning notes referencing external web terminology lists; confirm institutional rights for offline classroom publication before `--publish-verified`.
