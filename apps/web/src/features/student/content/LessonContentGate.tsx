import { useMemo, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { LearningLessonView } from '@lab/shared';
import { learningApi, lessonBlocks } from '../../../lib/learning-api';
import { queryKeys } from '../../../lib/query-keys';
import { ContentStatus, describeContentError } from './ContentStatus';

/** One lesson's content from the database, cached for the session. */
export function useLessonContent(course: string, lessonKey: string) {
  return useQuery({
    queryKey: queryKeys.learningLesson(course, lessonKey),
    queryFn: () => learningApi.lessonByKey(course, lessonKey),
    staleTime: 10 * 60_000,
    gcTime: 60 * 60_000,
    refetchOnWindowFocus: false,
    retry: 1,
  });
}

/**
 * Loads a lesson's blocks, then renders the lesson with them. The blocks
 * arrive keyed by their original constant names, so a lesson screen keeps
 * using the same names it always did.
 */
export function LessonContentGate<T>({
  course = 'english-lab',
  lessonKey,
  children,
}: {
  course?: string;
  lessonKey: string;
  children: (content: T, lesson: LearningLessonView) => ReactNode;
}) {
  const q = useLessonContent(course, lessonKey);
  const content = useMemo(() => (q.data ? lessonBlocks<T>(q.data) : null), [q.data]);
  if (q.isPending) return <ContentStatus kind="loading" title="Loading lesson…" />;
  if (!q.data || !content) {
    const { title, detail } = describeContentError(q.error);
    return <ContentStatus kind="error" title={title} detail={detail} onRetry={() => void q.refetch()} />;
  }
  if (q.data.blocks.length === 0) {
    return <ContentStatus kind="empty" title="This lesson has no content yet" detail="Its content has not been added to the lab server." />;
  }
  return <>{children(content, q.data)}</>;
}
