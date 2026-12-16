# Language-learning content in the database

All language-learning content now lives in PostgreSQL and reaches the screens
through `/api/learning`. The student portal (web and desktop) no longer bundles
any lesson data.

```
source files (on a dev machine) --extract--> bundle (JSON) --import--> PostgreSQL (learning_* tables)
                                                                          |
                                     /api/learning  <-- NestJS (learning-content module)
                                          |
                     React: LearningContentGate (syllabus) + LessonContentGate (each lesson)
```

The original content files are still on disk, unchanged. They are now only the
importer's source material. The app does not import them.

## What is stored where

| Programme | Database course | Shown by |
|---|---|---|
| English Lab (Pre-A1 to C1, labs, test bank) | `english-lab` | LingoWorkspace and its lesson screens |
| German Lab | `german-lab` | GermanLabWorkspace and its lesson screens |
| English Course (6 skill tracks, 276 activities; the source of the 92 A2 activities is not published, see below) | `english-course` | EnglishCoursePanel; the server grades it |

### Tables

All tables are new. No existing table was changed.

| Table | Holds |
|---|---|
| `learning_languages` | `en`, `de`, and any language added later |
| `learning_courses` | One row per programme above |
| `learning_levels` | A CEFR level or a lab ("space"). Keeps the original id, e.g. `03_level_a2_elementary` |
| `learning_modules` | Folders inside a level (they can nest) |
| `learning_lessons` | Lessons, exercises and page links. Keeps the original node id and title. `renderer` names the screen that draws it |
| `learning_lesson_blocks` | A lesson's content exactly as authored: one block per original constant, stored as `json` so key order is kept |
| `learning_exercises`, `learning_questions` | Question sets and questions, with normalised answers and Hindi translations |
| `learning_vocabulary` | Words and phrases with translations, gender/plural and audio |
| `learning_assessments` | Placement, unit and level tests and question banks |
| `learning_media`, `learning_lesson_media` | Where every media file is and which lessons use it. Files are never stored in the database |
| `learning_tags`, `learning_lesson_tags` | Tags (including the English Course review tags) |
| `learning_import_runs` | One row per applied import |

There are two layers:
- **Blocks are what the screens render.** They are exactly the original data.
- **Exercises, questions and vocabulary are a queryable index.** The importer derives them from the blocks.

Status is `DRAFT`, `PUBLISHED` or `ARCHIVED`. Learners only ever see `PUBLISHED`.

## API (`/api/learning`)

| Route | Returns |
|---|---|
| `GET /languages` | Languages and their courses |
| `GET /languages/:language/levels?course=` | Levels, with module and lesson counts |
| `GET /languages/:language/levels/:level/modules?course=` | One level: its folders, plus the lessons directly under it |
| `GET /languages/:language/syllabus?course=` | A course's whole navigation tree in one call |
| `GET /modules/:moduleId/lessons` | The lessons in one folder |
| `GET /courses/:course/lessons/:lessonKey` | One lesson by its stable key, with blocks, media and exercise list |
| `GET /lessons/:lessonId` | The same lesson, by id |
| `GET /lessons/:lessonId/exercises` | The lesson's exercises with their questions |
| `GET /vocabulary?language=english&level=A2&q=&limit=&offset=` | Vocabulary, paged (limit up to 200) |
| `GET /assessments?language=&level=&kind=&limit=&offset=` and `GET /assessments/:id` | Assessments, paged, and one assessment in full |
| `GET /media/:mediaId/file` | A server-stored (`LAB_DATA`) media file, streamed |

Access and filtering:
- **Who can call it.** Any signed-in station, student, teacher or admin.
- **Language and level names.** `english`/`en` and `A2`/`a2` are both accepted.
- **Drafts.** A teacher or admin can add `includeDrafts=true` to see draft content.
- **Test answers.** English Course **test** activities never send their answers to learners. The English Course grades on the server, and teachers see everything.
- **Rate limit.** These read routes are not rate-limited. Every station reaches the server through the web container, which shares one rate-limit bucket (see Known issues).

## Commands

Run these from `apps/server`.

```bash
# 1. build the bundle from the source files (dev machine; reads apps/web sources)
npm run content:extract                    # -> prisma/learning-content/bundle/ (git-ignored)

# 2. load it
npm run content:import                     # dry run: report only, writes nothing
npm run content:import -- --apply          # write; safe to repeat (unchanged lessons are skipped)
npm run content:import -- --apply --archive-missing   # also archive rows no longer in the bundle

# 3. prove the database serves exactly the source content (needs a teacher/admin login)
LEARNING_USER=TCH-001 LEARNING_PASSWORD=... npm run content:verify
```

Running the import on the lab server, inside the existing container:

```bash
docker cp learning-content.bundle.json        <server-container>:/data/LabData/learning-content/
docker cp learning-content.bundle.json.sha256 <server-container>:/data/LabData/learning-content/
docker compose exec server npx tsx prisma/learning-content/import.ts            # dry run
docker compose exec server npx tsx prisma/learning-content/import.ts --apply
docker compose restart server     # the English Course reads its catalog at start-up
```

- **Reports.** Every run writes a Markdown and a JSON report to `LAB_DATA_ROOT/learning-content/reports/`, or to `prisma/learning-content/reports/` when run outside the container.
- **No Docker changes.** The migration applies through the existing `prisma migrate deploy` on server start.

## Changing or adding content

- **Edit existing content.** Edit the source file, run `content:extract`, then `content:import -- --apply`. Only the changed lessons are rewritten.
- **New lesson for an existing English Lab screen.** That screen loads a fixed lesson key, its `lessonKey` in `LessonContentGate`. Add the content to that lesson's blocks.
- **New English Course activity.** This needs **no frontend code**:
  1. Add the activity to the catalog source.
  2. Run extract and import.
  3. Restart the server.

  It appears in the English Course panel with server grading.
- **New syllabus nodes.** New levels, folders or lessons added to `english-lab` or `german-lab` show up in navigation automatically; the syllabus adapters give them defaults. But the English Lab draws lessons with bespoke screens. A new node without a matching screen gets the existing generic fallback screen.
- **New language.** The schema and API already support it: add a language, a course, levels and lessons. The student portal does not have a generic workspace that renders any course from the API yet. The language cards and the English/German workspaces are still written per language. The natural next step is a generic workspace that reuses the English Course players.

## Media

| Storage | Meaning | Served by |
|---|---|---|
| `WEB_PUBLIC` | A file under `apps/web/public` (e.g. `/assets/german-nouns/audio/01_L4_01.mp3`) | The web container, and packaged into the desktop app |
| `LAB_DATA` | A file under `LAB_DATA_ROOT` on the server | `GET /api/learning/media/:id/file` (range requests; only files used by a published lesson) |
| `EXTERNAL` | An internet URL | Recorded only, never fetched (the lab is offline) |

The import report lists every missing file and every internet-hosted file.

## Frontend

- **`apps/web/src/lib/learning-api.ts`.** The API client.
- **`features/student/content/LearningContentGate.tsx`.** Wraps the signed-in student screens. It loads both syllabi and the datasets LingoWorkspace draws itself, then publishes them through the live-binding modules `english-lab-content.ts` and `german-lab-content.ts`.
- **`features/student/content/LessonContentGate.tsx`.** Wraps each lesson screen. It loads that lesson's blocks and gives them to the screen under the original constant names, so the screen's markup and logic are unchanged. It also shows the loading, empty and error (with retry) states.
- **`features/student/content/types/`.** Types-only copies of the content files' interfaces, so the app compiles without the content files.
- **`features/student/content/scoring/`.** The three writing/routine checkers that used to sit inside content files.
- **`features/student/content-source/` (git-ignored).** Constants that used to be written inside lesson components, moved there unchanged. The database holds them; these copies are the importer's source.

## Rollback

| What | How |
|---|---|
| Content | Re-import an earlier bundle, or restore the database backup |
| Schema | `apps/server/prisma/learning-content/rollback.sql`. Drops only the `learning_*` tables and their enums, then clears the migration record |
| Frontend | Revert the frontend changes. The original content files are untouched, so the old imports work again (they are kept, commented out, in each screen) |

## Keeping content off GitHub

`.gitignore` excludes these:
- the generated bundle and import reports
- `content-source/`
- `apps/web/public/assets/` (German audio and images)
- `apps/web/src/assets/german/`
- the German and Hollywood-reading data files
- the A2 catalog folder, `apps/server/src/modules/english-course/catalog/a2/`
- the third-party `loecsen/` and `LingoHut/` copies

A fresh clone of the repository does not contain these files, so `content:extract` cannot rebuild the full
bundle there. A new database stays empty until a bundle is imported: ask the project owner for one.

Files that were **already committed** are still tracked: the English data files, the server catalog, the `public/images` files and the content generator input files in `scripts/content-inputs/` (`roots.json`, `sentences_clean.json`, `stories_clean.json`, `tense_wise_quizzes_dump.json`, `tense_comprehension_dump.json`; moved there from the repository root on 2026-12-04, when the three unused root dumps went to the git-ignored `.local/archive/`). `.gitignore` cannot affect them. Untracking them (`git rm --cached`, which keeps the files on disk) is a separate decision.

## Known issues found during the migration (not caused by it)

- **Missing lesson media.** 137 referenced files do not exist anywhere in the repo: mostly the lesson videos under `/videos/`, plus two story images. The German nouns screen asks for `lessons/4/01.mp3`, but the files are named `01_L4_01.mp3`. The German nouns and numbers screens look for images in `images/`, but the files are in `pictures/`. These play and show the same as before (i.e. not at all) until the files or paths are fixed.
- **Internet-hosted images and videos.** 53 references (`images.openai.com`, `commondatastorage.googleapis.com`) cannot load in an offline lab.
- **Shared rate-limit bucket.** The server has no `trust proxy` setting, so behind the web container every client shares one rate-limit bucket (100 requests/minute for routes that keep the default).
- **Browser station registration.** A plain browser opened as a station stays on "Registering…". The desktop app registers normally.
