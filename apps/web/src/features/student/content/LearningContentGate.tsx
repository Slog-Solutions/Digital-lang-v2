import type { ReactNode } from 'react';
import { useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import type { LearningLessonView } from '@lab/shared';
import { learningApi, lessonBlocks } from '../../../lib/learning-api';
import { queryKeys } from '../../../lib/query-keys';
import { ContentStatus, describeContentError } from './ContentStatus';
import { useLearningContentVersion } from './content-version-store';
import { setEnglishLabContent, type EnglishLabContent } from './english-lab-content';
import { setGermanLabContent } from './german-lab-content';
import { germanUnitKeysWithContent, toGermanSpaces, toSyllabusSpaces } from './syllabus-adapters';
import type { GermanUnitContent } from './types/german-syllabus-data';

const ENGLISH = 'english-lab';
const GERMAN = 'german-lab';

/** The English Lab datasets LingoWorkspace draws itself, and the lessons that hold them. */
const ENGLISH_DATASETS: Array<[lessonKey: string, blocks: Array<keyof EnglishLabContent>]> = [
  ['story_tortoise_and_hare', ['PRE_A1_STORIES']],
  ['01_pt_reading', ['SENTENCE_READING_DATA']],
  ['10_tense_quizzes', ['TENSE_WISE_QUIZZES_DATA', 'TENSES_DATABASE']],
  ['09_read_up_speed_up', ['READ_UP_SPEED_UP_DATA']],
  ['09_active_listening', ['ACTIVE_LISTENING_LAB_DATA', 'EXTENDED_ACTIVE_LISTENING_EXERCISES']],
];

async function optionalLesson(course: string, key: string): Promise<LearningLessonView | null> {
  try {
    return await learningApi.lessonByKey(course, key);
  } catch (e) {
    // one missing dataset must not take the whole portal down: its screen shows as empty
    // eslint-disable-next-line no-console -- the only trace of a dataset that failed to load
    console.warn(`[learning-content] ${course}/${key} could not be loaded`, e);
    return null;
  }
}

/** The lab server answered, but no lesson content has been loaded into its database. */
class NoContentError extends Error {
  constructor() {
    super('No lesson content on the lab server');
  }
}

/** Fetches the syllabi and shared datasets and publishes them to the screens. */
async function loadWorkspaceContent(queryClient: QueryClient): Promise<string> {
  const [english, german, ...datasets] = await Promise.all([
    learningApi.syllabus('en', ENGLISH),
    learningApi.syllabus('de', GERMAN),
    ...ENGLISH_DATASETS.map(([key]) => optionalLesson(ENGLISH, key)),
  ]);
  const englishContent: EnglishLabContent = { spaces: toSyllabusSpaces(english) };
  datasets.forEach((lesson, i) => {
    if (!lesson) return;
    const blocks = lessonBlocks<Record<string, unknown>>(lesson);
    for (const name of ENGLISH_DATASETS[i]![1]) if (blocks[name] !== undefined) (englishContent as unknown as Record<string, unknown>)[name] = blocks[name];
  });
  const germanUnits = await Promise.all(germanUnitKeysWithContent(german).map((key) => optionalLesson(GERMAN, key)));
  const unitContent: Record<string, GermanUnitContent> = {};
  for (const lesson of germanUnits) {
    const page = lesson ? lessonBlocks<{ GERMAN_UNIT_CONTENT?: GermanUnitContent }>(lesson).GERMAN_UNIT_CONTENT : undefined;
    if (lesson && page) unitContent[lesson.key] = page;
  }
  const germanSpaces = toGermanSpaces(german);
  // the workspaces open on their first level, so an empty course cannot be shown
  if (englishContent.spaces.length === 0 || germanSpaces.length === 0) throw new NoContentError();
  // the lesson screens ask for some of these lessons again: answer them from what is already here
  for (const lesson of [...datasets, ...germanUnits]) if (lesson) queryClient.setQueryData(queryKeys.learningLesson(lesson.course, lesson.key), lesson);
  setEnglishLabContent(englishContent);
  setGermanLabContent(germanSpaces, unitContent);
  return `${english.version}|${german.version}`;
}

/**
 * Wraps every signed-in student screen: loads the English and German
 * syllabi (and the datasets LingoWorkspace draws itself) from the lab server
 * before anything that reads them renders.
 */
export function LearningContentGate({ children }: { children: ReactNode }) {
  const bump = useLearningContentVersion((s) => s.bump);
  const queryClient = useQueryClient();
  const q = useQuery({
    queryKey: queryKeys.learningWorkspace,
    queryFn: async () => {
      const version = await loadWorkspaceContent(queryClient);
      bump();
      return version;
    },
    staleTime: 10 * 60_000,
    gcTime: Infinity,
    refetchOnWindowFocus: false,
    retry: 1,
  });
  if (q.isPending) return <ContentStatus kind="loading" title="Loading your lessons…" />;
  if (q.data === undefined && q.error instanceof NoContentError) {
    return (
      <ContentStatus
        kind="empty"
        title="No lessons on the lab server yet"
        detail="Ask your lab administrator to load the lesson content (content import) on the server."
        onRetry={() => void q.refetch()}
      />
    );
  }
  if (q.data === undefined) {
    const { title, detail } = describeContentError(q.error);
    return <ContentStatus kind="error" title={title === 'Could not load the lesson' ? 'Could not load your lessons' : title} detail={detail} onRetry={() => void q.refetch()} />;
  }
  return <>{children}</>;
}
