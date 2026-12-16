// Types only, copied from apps/web/src/features/student/german-syllabus-data.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface GermanUnitItem {
  id: string;
  folderName: string;
  displayName: string;
  type: 'lesson' | 'exercise' | 'resource';
  lessonId?: string;
  renderer?: string;
  cefr?: string | null;
  skill?: string | null;
  description?: string | null;
  objectives?: string[];
  moduleKey?: string;
  moduleTitle?: string;
  metadata?: Record<string, unknown>;
}

export interface GermanModuleGroup {
  id: string;
  key: string;
  title: string;
  description: string | null;
  skill: string | null;
  objectives: string[];
  sortOrder: number;
  units: GermanUnitItem[];
}

export interface GermanInfoboxData {
  heading: string;
  subheading: string;
  rows: Array<{ label: string; values: string[] }>;
  officialHeading: string;
  officialRows: Array<{ label: string; values: string[] }>;
}

export interface GermanCourseOverviewData {
  description: string[];
  meta: Array<{ label: string; value: string }>;
  heroImage: { src: string; alt: string; caption: string };
  introSection: { heading: string; paragraphs: string[] };
  objectivesSection: { heading: string; intro: string; items: string[] };
  structureSection: {
    heading: string;
    rows: Array<{ level: string; proficiency: string; focus: string }>;
  };
  componentsSection: {
    heading: string;
    intro: string;
    items: Array<{ title: string; description: string }>;
  };
  methodologySection: { heading: string; items: string[] };
  assessmentSection: {
    heading: string;
    rows: Array<{ assessment: string; area: string }>;
  };
  outcomesSection: { heading: string; text: string };
  learningPathSection: { heading: string; label: string; steps: string[] };
}

export interface GermanUnitContent {
  title: string;
  titleHi?: string;
  subtitle: string;
  headerBg?: string;
  alphabetWidget?: boolean;
  greetingsLesson?: boolean;
  selfIntroLesson?: boolean;
  numbersLesson?: boolean;
  nounsLesson?: boolean;
  courseOverview?: GermanCourseOverviewData;
  whatIsGerman?: {
    heading: string;
    paragraphs: string[];
    facts: Array<{ label: string; value: string }>;
    officialTitle: string;
    officialCountries: string[];
    officialFooter: string;
    flags: Array<{ src: string; country: string }>;
  };
  whyLearnGerman?: {
    heading: string;
    intro: string;
    reasons: Array<{ label: string; description: string }>;
    sideImage?: { src: string; alt: string; caption: string };
  };
  paragraphs: string[];
  paragraphsHi?: string[];
  infobox?: {
    en: GermanInfoboxData;
    hi: GermanInfoboxData;
  };
  images?: Array<{ src: string; alt: string; caption: string }>;
}

export interface GermanCourseSpace {
  id: string;
  folderName: string;
  sidebarLabel: string;
  displayName: string;
  tag: string;
  description: string;
  iconKey:
    | 'intro'
    | 'a1'
    | 'a2'
    | 'b1'
    | 'b2'
    | 'c1'
    | 'c2'
    | 'resources'
    | 'exam'
    | 'media'
    | 'teacher'
    | 'student';
  cefr?: string | null;
  moduleCount?: number;
  lessonCount?: number;
  modules?: GermanModuleGroup[];
  units: GermanUnitItem[];
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface GermanSyllabusDataContent {
  GERMAN_UNIT_CONTENT: Record<string, GermanUnitContent>;
  GERMAN_COURSE_SPACES: GermanCourseSpace[];
}
