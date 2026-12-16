import type { GermanCourseSpace, GermanUnitContent } from './types/german-syllabus-data';

/**
 * The German Lab syllabus and unit pages, as loaded from the database by
 * <LearningContentGate>. Live bindings, like english-lab-content.ts; they
 * replace the static import of german-syllabus-data.ts.
 */
export let GERMAN_COURSE_SPACES: GermanCourseSpace[] = [];
export let GERMAN_UNIT_CONTENT: Record<string, GermanUnitContent> = {};

export function setGermanLabContent(spaces: GermanCourseSpace[], unitContent: Record<string, GermanUnitContent>): void {
  GERMAN_COURSE_SPACES = spaces;
  GERMAN_UNIT_CONTENT = unitContent;
}
