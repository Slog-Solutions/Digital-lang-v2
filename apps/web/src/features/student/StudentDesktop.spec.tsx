import { describe, expect, it, vi, beforeEach } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import type { StudentSessionUser } from '../../stores/student-session-store';

const mockState = vi.hoisted(() => {
  const storage = new Map<string, string>();
  const runtime = {
    serverUrl: 'http://localhost:3100',
    platform: 'desktop' as 'desktop' | 'web',
    isDev: false,
    stationSeatNo: 13 as number | null,
    stationDisplayName: 'System 12' as string | null,
    features: { liveTranslation: false },
  };
  return { storage, runtime };
});

vi.hoisted(() => {
  const ls = {
    getItem: (k: string) => mockState.storage.get(k) ?? null,
    setItem: (k: string, v: string) => {
      mockState.storage.set(k, String(v));
    },
    removeItem: (k: string) => {
      mockState.storage.delete(k);
    },
    clear: () => {
      mockState.storage.clear();
    },
  };
  vi.stubGlobal('localStorage', ls);
  vi.stubGlobal('sessionStorage', ls);
  vi.stubGlobal('window', {
    __LAB__: mockState.runtime,
    localStorage: ls,
    sessionStorage: ls,
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => true,
  });
});

import {
  isStudentDesktop,
  readDesktopNotes,
  readDesktopReadingPassage,
  writeDesktopGermanExplored,
  writeDesktopNotes,
  writeDesktopReadingPassage,
} from './useStudentDesktopTheme';
import { StudentSignInScreen } from './StudentSignInScreen';
import { DesktopHomeView, writeLastDesktopCourse } from './desktop/DesktopHomeView';
import { DesktopEnglishReader } from './desktop/DesktopEnglishReader';
import { DesktopGermanAlphabetView } from './desktop/DesktopGermanAlphabetView';
import { DesktopSidebar } from './desktop/DesktopSidebar';
import { DesktopHeader, type DesktopLessonChromeProps } from './desktop/DesktopHeader';
import {
  AccountModal,
  StationDetailsDialog,
  TeacherMessageModal,
} from './desktop/DesktopDialogs';
import type { PersistedStudentSnapshot } from './dashboard/student-catalog';
import type { ParagraphStory } from './content/types/syllabus-data';
import type { GermanAlphabetLetter } from './GermanAlphabetWidget';

const SAMPLE_STUDENT: StudentSessionUser = {
  id: 'student-1',
  fullName: 'Aarav Mehta',
  serviceNumber: 'STU-001',
};

const NEW_STUDENT: StudentSessionUser = {
  id: 'student-2',
  fullName: 'Priya Nair',
  serviceNumber: 'STU-002',
};

const SAMPLE_CHROME: DesktopLessonChromeProps = {
  systemLabel: '12',
  connected: true,
  onOpenStationDetails: () => {},
  hasLiveClass: true,
  onLiveClassAction: () => {},
  micOn: false,
  onToggleMic: () => {},
  unreadCount: 1,
  onOpenNotifications: () => {},
};

const EMPTY_SNAPSHOT: PersistedStudentSnapshot = {
  streakDays: 0,
  hasAnyPersistedActivity: false,
  resume: {
    hasStarted: false,
    title: 'Pre-A1 Diagnostic & Story Reading',
    subtitle: 'Pre-A1 · English',
    description: 'Start reading bilingual stories and building core vocabulary.',
    cefrBadge: 'Pre-A1',
    completedCount: 0,
    totalCount: 5,
    unitLabel: 'stories',
    percent: 0,
    targetSection: 'language-lab',
    ctaLabel: 'Start reading',
  },
  englishLab: {
    doneLessons: 0,
    totalLessons: 5,
    percent: 0,
    activeSpaceName: 'Pre-A1 Placement Diagnostic',
    activeCefr: 'Pre-A1',
    nextLessonTitle: 'The Tortoise and the Hare',
    attemptsCount: 0,
  },
  englishCourse: {
    doneActivities: 0,
    totalActivities: 12,
    percent: 0,
    attemptsCount: 0,
    averageScore: null,
    nextTrackTitle: null,
    nextActivityTitle: null,
  },
  germanLab: {
    totalFolders: 12,
    totalUnits: 60,
    interactiveUnits: 12,
  },
};

const SAMPLE_STORIES: ParagraphStory[] = [
  {
    id: 'tortoise_and_hare',
    storyNumber: 1,
    icon: '🐢',
    title: 'The Tortoise and the Hare',
    hindiTitle: 'कछुआ और खरगोश',
    vocabulary: [],
    englishParagraphs: [
      'A speedy hare boasted about how fast he could run. The quiet tortoise listened calmly and agreed to a race through the woods.',
      'Halfway down the path, the hare stopped beneath a shady tree and drifted off to sleep.',
      'The tortoise kept walking one steady step at a time and crossed the finish line first.',
    ],
    hindiParagraphs: [
      'एक तेज़ खरगोश अपनी रफ़्तार पर घमंड करता था। शांत कछुए ने बात सुनी और जंगल में दौड़ के लिए तैयार हो गया।',
      'रास्ते के बीच में खरगोश छायादार पेड़ के नीचे रुका और सो गया।',
      'कछुआ लगातार एक-एक कदम चलता रहा और पहले अंत रेखा पार कर गया।',
    ],
    englishMoral: 'Slow and steady wins the race.',
    hindiMoral: 'धीमे और लगातार चलने वाला ही दौड़ जीतता है।',
    quiz: [
      {
        id: 'q1',
        question: 'Why did the hare lose the race?',
        options: ['He stopped to sleep', 'He took the wrong road', 'He arrived too early', 'He forgot the finish line'],
        correctIndex: 0,
        explanation: 'The hare rested under a tree and slept while the tortoise kept moving.',
      },
    ],
  },
];

const SAMPLE_LETTERS: GermanAlphabetLetter[] = [
  {
    letter: 'A',
    file: 'A.mp3',
    name: 'A',
    ipa: '[aː]',
    soundsLike: 'a in father',
    example: { german: 'Apfel', english: 'apple' },
  },
  {
    letter: 'Ä',
    file: 'Ae.mp3',
    name: 'Ä (Umlaut)',
    ipa: '[ɛː]',
    soundsLike: 'e in bet, held a little longer',
    example: { german: 'Äpfel', english: 'apples' },
  },
  {
    letter: 'ß',
    file: 'Eszett.mp3',
    name: 'Eszett',
    ipa: '[s]',
    soundsLike: 'double s in sun',
    example: { german: 'Straße', english: 'street' },
  },
];

describe('Student Desktop Shell & Redesign (platform-gated)', () => {
  beforeEach(() => {
    mockState.storage.clear();
    mockState.runtime.platform = 'desktop';
  });

  it('activates desktop redesign strictly when platform === "desktop" and keeps web untouched', () => {
    expect(isStudentDesktop()).toBe(true);
    const desktopHtml = renderToStaticMarkup(
      <StudentSignInScreen
        stationToken="tok-1"
        defaultSystemNumber={12}
        seatText="System 12"
        connected={true}
      />,
    );
    expect(desktopHtml).toContain('sd-signin');
    expect(desktopHtml).toContain('System <b>12</b>');
    expect(desktopHtml).not.toContain('DEMO-012');
    expect(desktopHtml).not.toContain('Preview');

    mockState.runtime.platform = 'web';
    expect(isStudentDesktop()).toBe(false);
    const webHtml = renderToStaticMarkup(
      <StudentSignInScreen
        stationToken="tok-1"
        defaultSystemNumber={12}
        seatText="System 12"
        connected={true}
      />,
    );
    expect(webHtml).not.toContain('sd-signin');
    expect(webHtml).toContain('Student sign in');
  });

  it('renders honest empty state for a new student without fabricated study minutes or assignments', () => {
    const html = renderToStaticMarkup(
      <DesktopHomeView
        student={NEW_STUDENT}
        snapshot={EMPTY_SNAPSHOT}
        assignments={[]}
        assignmentsLoading={false}
        classesCount={0}
        courseProgress={undefined}
        catalogTracks={undefined}
        germanProgress={undefined}
        activityDatesFromServer={[]}
        onNavigate={() => {}}
        onOpenLanguage={() => {}}
      />,
    );

    expect(html).toContain('No assignments yet');
    expect(html).toContain('0m');
    expect(html).toContain('0 active days');
    expect(html).toContain('Start reading');
    expect(html).toContain('Explore languages');
    expect(html).not.toContain('LAB402');
    expect(html).not.toContain('Preview');
  });

  it('renders returning student assignments with real due labels, cover progress and German resume state', () => {
    const dueTomorrow = new Date(Date.now() + 86_400_000).toISOString();
    const html = renderToStaticMarkup(
      <DesktopHomeView
        student={SAMPLE_STUDENT}
        snapshot={EMPTY_SNAPSHOT}
        assignments={[
          {
            assignment: {
              id: 'asg-1',
              targetScore: 80,
              allocatedHours: 0.25,
              dueAt: dueTomorrow,
            },
            exercise: {
              id: 'ex-1',
              title: 'Unit 2 · Past tense verbs',
              type: 'VOCABULARY_TEST',
              catalogKey: 'past-verbs',
            },
            source: {
              teacherName: 'Ms. Anita Sharma',
              className: 'Batch A',
            },
            oneShot: false,
            resultsPending: false,
            latestAttempt: null,
          },
        ]}
        assignmentsLoading={false}
        classesCount={1}
        courseProgress={undefined}
        catalogTracks={undefined}
        germanProgress={undefined}
        activityDatesFromServer={[]}
        onNavigate={() => {}}
        onOpenLanguage={() => {}}
      />,
    );

    expect(html).toContain('Unit 2 · Past tense verbs');
    expect(html).toContain('15 min');
    expect(html).toContain('Pre-A1 Diagnostic &amp; Story Reading');

    writeLastDesktopCourse('STU-001', 'german-lab');
    writeDesktopGermanExplored('STU-001', ['A', 'Ä', 'Ö']);
    const germanResumeHtml = renderToStaticMarkup(
      <DesktopHomeView
        student={SAMPLE_STUDENT}
        snapshot={EMPTY_SNAPSHOT}
        assignments={[]}
        assignmentsLoading={false}
        classesCount={1}
        courseProgress={undefined}
        catalogTracks={undefined}
        germanProgress={undefined}
        activityDatesFromServer={[]}
        onNavigate={() => {}}
        onOpenLanguage={() => {}}
      />,
    );
    expect(germanResumeHtml).toContain('The German alphabet');
    expect(germanResumeHtml).toContain('3 of 30 letters');
  });

  it('renders English reader with Hindi toggle, offline player, passages, quiz action and per-student notes', () => {
    writeDesktopNotes('STU-001', 'english_reading', [
      { id: 'n1', text: 'boasted — spoke proudly', createdAt: '2026-12-16T00:00:00Z', contextLabel: 'Passage 1' },
    ]);
    writeDesktopReadingPassage('STU-001', 'tortoise_and_hare', 0);

    expect(readDesktopReadingPassage('STU-001', 'tortoise_and_hare')).toBe(0);
    expect(readDesktopReadingPassage('STU-002', 'tortoise_and_hare')).toBe(0);
    expect(readDesktopNotes('STU-002', 'english_reading')).toHaveLength(0);

    const html = renderToStaticMarkup(
      <DesktopEnglishReader
        studentId="STU-001"
        desktopChrome={SAMPLE_CHROME}
        story={SAMPLE_STORIES[0]!}
        allStories={SAMPLE_STORIES}
        storyIndex={0}
        completedStories={[]}
        onSelectStory={() => {}}
        onBackHome={() => {}}
        onOpenSyllabus={() => {}}
        onOpenDictionary={() => {}}
        showHindi={true}
        onToggleHindi={() => {}}
        isPlayingAudio={false}
        playingAudioKey={null}
        audioSpeed="1×"
        onCycleAudioSpeed={() => {}}
        onPlayAudio={() => {}}
        onStopAudio={() => {}}
        quizAnswers={{}}
        onSelectQuizAnswer={() => {}}
        onSubmitQuizAttempt={() => ({ score: 1, total: 1, percentage: 100 })}
        onResetQuiz={() => {}}
      />,
    );

    expect(html).toContain('The Tortoise and the Hare');
    expect(html).toContain('Hide Hindi');
    expect(html).toContain('एक तेज़ खरगोश अपनी रफ़्तार पर घमंड करता था।');
    expect(html).toContain('boasted — spoke proudly');
    expect(html).toContain('Reading questions');
    expect(html).not.toContain('Teacher audio · Preview');
  });

  it('renders German alphabet trainer with Ää pair, IPA, soundsLike, QWERTZ keys and group counters', () => {
    const html = renderToStaticMarkup(
      <DesktopGermanAlphabetView
        studentId="STU-001"
        letters={SAMPLE_LETTERS}
        activeKey="Ä"
        isPlayingAll={false}
        onSelectLetter={() => {}}
        onSpeakLetter={() => {}}
        onTogglePlayAll={() => {}}
        onOpenDictionary={() => {}}
        onOpenAllUnits={() => {}}
        onBackHome={() => {}}
      />,
    );

    expect(html).toContain('The German alphabet');
    expect(html).toContain('[ɛː]');
    expect(html).toContain('Sounds like e in bet, held a little longer');
    expect(html).toContain('Basic letters');
    expect(html).toContain('Umlauts');
    expect(html).toContain('Eszett');
    expect(html).toContain('Play all letters');
  });

  it('renders sidebar, header, station disconnect dialog, teacher announcement modal, and account modal cleanly', () => {
    const sidebarHtml = renderToStaticMarkup(
      <DesktopSidebar
        activeSection="home"
        collapsed={false}
        studentName="Aarav Mehta"
        hasLiveClass={true}
        pendingAssignmentsCount={2}
        onSelectSection={() => {}}
        onOpenDictionary={() => {}}
        onOpenHelp={() => {}}
        onOpenAccount={() => {}}
      />,
    );
    expect(sidebarHtml).toContain('Dictionary');
    expect(sidebarHtml).toContain('Ctrl D');
    expect(sidebarHtml).toContain('Help &amp; support');

    const headerDisconnectedHtml = renderToStaticMarkup(
      <DesktopHeader
        mode="shell"
        title="Welcome back, Aarav"
        collapsed={false}
        onToggleCollapse={() => {}}
        systemLabel="12"
        connected={false}
        onOpenStationDetails={() => {}}
        hasLiveClass={false}
        onLiveClassAction={() => {}}
        micOn={false}
        onToggleMic={() => {}}
        unreadCount={0}
        onOpenNotifications={() => {}}
      />,
    );
    expect(headerDisconnectedHtml).toContain('Disconnected');
    expect(headerDisconnectedHtml).toContain('Join class');
    expect(headerDisconnectedHtml).not.toContain('Raise hand');

    const stationDownHtml = renderToStaticMarkup(
      <StationDetailsDialog
        open={true}
        onClose={() => {}}
        systemLabel="12"
        connected={false}
        signedIn={true}
        onReconnect={() => {}}
      />,
    );
    expect(stationDownHtml).toContain('Connection lost');
    expect(stationDownHtml).toContain('Reconnect');

    const msgHtml = renderToStaticMarkup(
      <TeacherMessageModal
        message={{
          id: 'm1',
          text: 'Please read Passage 1 again with audio.',
          severity: 'info',
          receivedAt: '2026-12-16T07:00:00Z',
        }}
        liveClassTitle="English Speaking · Morning Batch"
        hasSavedLesson={true}
        onClose={() => {}}
        onViewLiveClass={() => {}}
      />,
    );
    expect(msgHtml).toContain('Message from your teacher');
    expect(msgHtml).toContain('Please read Passage 1 again with audio.');
    expect(msgHtml).toContain('Return to lesson');
    expect(msgHtml).toContain('View live class');

    const accountHtml = renderToStaticMarkup(
      <AccountModal
        open={true}
        onClose={() => {}}
        studentName="Aarav Mehta"
        serviceNumber="STU-001"
        systemLabel="12"
        onNavigate={() => {}}
        onSignOut={() => {}}
      />,
    );
    expect(accountHtml).toContain('STU-001 · System 12');
    expect(accountHtml).toContain('My progress');
  });
});
