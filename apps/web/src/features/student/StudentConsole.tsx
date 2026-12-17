import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, AudioLines, Award, BarChart3, Bell, ChevronDown, ChevronRight, HelpCircle, LogOut, Menu, Mic, MicOff, Radio, Settings, WifiOff } from 'lucide-react';
import { Track } from 'livekit-client';
import type { CommandEnvelope, CourseTrack, DesiredStationState, RoundTableFloor, TimedTestState, TranslationCaption } from '@lab/shared';
import { ActivityType, CommandType, seatLabel, shouldHandleDictionaryShortcut } from '@lab/shared';
import {
  BROADCAST_ROOM,
  REMOTE_CONTROL_DATA_TOPIC,
  TRANSLATION_CAPTIONS_TOPIC,
  classBroadcastRoom,
  groupMediaRoom,
  interpretingRoom,
  isTranslatorIdentity,
  parseTranslationTrackName,
  type ActivityEventPayload,
  type RemoteInputEvent,
} from '@lab/shared/events';
import { StationControlClient } from '../../lib/station-control-client';
import { LiveKitRoomClient, type RemoteTrackHandle } from '../../lib/livekit-client';
import { getLiveKitUrl } from '../../lib/runtime-config';
import { replayInputIfDesktop } from '../../lib/lab-agent';
import { stationApi } from '../../lib/station-api';
import { englishCourseApi } from '../../lib/english-course-api';
import { queryKeys } from '../../lib/query-keys';
import { useStudentSession } from '../../stores/student-session-store';
import { useDictionaryStore } from '../../stores/dictionary-store';
import { ActivityPlayer } from '../activities/registry';
import { LiveVocabularyTest } from '../activities/LiveVocabularyTest';
import { AssignmentsPanel } from './AssignmentsPanel';
import { StudyLibraryPanel } from './StudyLibraryPanel';
import { PronunciationPracticePanel } from './PronunciationPracticePanel';
import { EnglishCoursePanel } from '../course/EnglishCoursePanel';
import { MyClassesSection } from './MyClassesSection';
import { JoinLiveClassCard } from './JoinLiveClassCard';
import { StudentSignInScreen } from './StudentSignInScreen';
import { BrandLogo } from '@/components/brand/BrandLogo';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { StudentDrawer, SECTION_TITLES, type StudentSection } from './StudentDrawer';
import { TranslationBar, shouldMuteOriginal, wantedTranslationLang } from './TranslationBar';
import { TRANSLATION_ENABLED } from '@/lib/features';
import { StudentHome } from './StudentHome';
import { LingoWorkspace } from './LingoWorkspace';
import { GermanLabWorkspace } from './GermanLabWorkspace';
import { LanguageGamesPanel } from './LanguageGamesPanel';
import { formatGameLanguageLabel } from './languageGamesBridge';
import { HelpAndSupportModal } from './HelpAndSupportModal';
import {
  AssignmentNotificationRow,
  collectSeenNotificationKeys,
  countPendingAssignments,
  countUnseenNotifications,
  sortAssignmentsForBell,
} from './AssignmentNotificationsList';
import { StudentSidebar } from './dashboard/StudentSidebar';
import { BrowseLanguagesView } from './dashboard/BrowseLanguagesView';
import { MyCoursesView } from './dashboard/MyCoursesView';
import { ListeningPracticeView } from './dashboard/ListeningPracticeView';
import { StudentProgressView } from './dashboard/StudentProgressView';
import { StudentAchievementsView } from './dashboard/StudentAchievementsView';
import { StudentSettingsView } from './dashboard/StudentSettingsView';
import { buildPersistedStudentSnapshot, resolveStudentStorageId } from './dashboard/student-catalog';
import { LearningContentGate } from './content/LearningContentGate';
import { useLearningContentVersion } from './content/content-version-store';
import { DictionaryPanel } from '../dictionary/DictionaryPanel';
import { SelectionLookupPopover } from '../dictionary/SelectionLookupPopover';
import './student-desktop.css';
import {
  getFirstName,
  getInitials,
  isStudentDesktop,
  readDesktopGermanExplored,
  useStudentDesktopTheme,
} from './useStudentDesktopTheme';
import { DesktopSidebar } from './desktop/DesktopSidebar';
import { DesktopHeader, type DesktopLessonChromeProps } from './desktop/DesktopHeader';
import {
  AccountModal,
  JoinClassDialog,
  NotificationsDialog,
  StationDetailsDialog,
  TeacherMessageModal,
  type DesktopNotificationItem,
  type TeacherBroadcastMessage,
} from './desktop/DesktopDialogs';
import { writeLastDesktopCourse } from './desktop/DesktopHomeView';

const SIDEBAR_COLLAPSE_KEY = 'lab.student.sidebar.collapsed';

function readSidebarCollapsed(): boolean {
  try {
    return localStorage.getItem(SIDEBAR_COLLAPSE_KEY) === '1';
  } catch {
    return false;
  }
}

function greeting(now = new Date()): string {
  const hour = now.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function initials(name: string | undefined): string {
  if (!name) return 'ST';
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : '')).toUpperCase() || 'ST';
}

const textDecoder = new TextDecoder();

/**
 * Which of this station's currently-granted rooms its own mic should
 * publish into (Ser 1 "individual/group/whole-class intercom") — the
 * most specific room this station has a live mic grant for, in priority
 * order: an active group activity's room (but not conference
 * interpreting's — see ConferenceInterpretingActivity), then the class's
 * own broadcast room, then the lab-wide room. Reads only the room NAMES
 * a fresh snapshot grants (never roomsRef, which lags a tick behind
 * during reconcileRooms) — the actual LiveKit connection for whichever
 * name this returns is reconcileRooms' job, not this function's.
 */
function talkRoomFor(snap: DesiredStationState): string | null {
  // Ser 3 Round Table: the server owns the floor, and RoundTablePlayer opens
  // the mic in the group room only while the floor allows it. The header mic
  // must NOT fall through to the class/lab-wide room here — that would let a
  // seat talk over the whole lab from inside a round table.
  if (snap.activity?.type === ActivityType.ROUND_TABLE) return null;
  const grantedRooms = new Set(snap.media.rooms.map((r) => r.room));
  if (snap.sessionId && snap.groupId && snap.activity && snap.activity.type !== ActivityType.CONFERENCE_INTERPRETING) {
    const groupRoom = groupMediaRoom(snap.sessionId, snap.groupId);
    if (grantedRooms.has(groupRoom)) return groupRoom;
  }
  if (snap.liveClass) {
    const classRoom = classBroadcastRoom(snap.liveClass.id);
    if (grantedRooms.has(classRoom)) return classRoom;
  }
  return grantedRooms.has(BROADCAST_ROOM) ? BROADCAST_ROOM : null;
}

/**
 * The actual student-seat experience (Annexure-I Ser 1). This is what
 * runs inside the Electron renderer at every physical seat — the OS-level
 * lock overlay is a separate topmost window the main process draws over
 * this page (design doc §3.1), so this component only needs to render
 * broadcast video/audio and react to activity state, not implement its
 * own lock UI. It also runs standalone in a plain browser (registers its
 * own station identity — see runtime-config's machineGuid comment),
 * which is how this was verified in this environment.
 */
export function StudentConsole() {
  const [snapshot, setSnapshot] = useState<DesiredStationState | null>(null);
  const desktopMode = isStudentDesktop();
  useStudentDesktopTheme(desktopMode);
  const dictionaryOpen = useDictionaryStore((s) => s.open);

  const [identity, setIdentity] = useState<{ stationId: string; seatNo: number } | null>(null);
  const [stationConnection, setStationConnection] = useState<'connecting' | 'connected' | 'disconnected'>('connecting');
  const [micOn, setMicOn] = useState(false);
  const [classSpeakers, setClassSpeakers] = useState<string[]>([]);
  const [audioBlocked, setAudioBlocked] = useState(false);
  const [toast, setToast] = useState<{ text: string; severity: 'info' | 'warning' } | null>(null);
  const [teacherMessage, setTeacherMessage] = useState<TeacherBroadcastMessage | null>(null);
  const [teacherMessageHistory, setTeacherMessageHistory] = useState<TeacherBroadcastMessage[]>([]);
  const [stationDetailsOpen, setStationDetailsOpen] = useState(false);
  const [joinClassOpen, setJoinClassOpen] = useState(false);
  const [desktopNotifOpen, setDesktopNotifOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [seenDesktopNotifIds, setSeenDesktopNotifIds] = useState<Set<string>>(() => new Set());
  const [stationToken, setStationToken] = useState<string | null>(null);
  // A station can end up watching more than one ScreenShare track at once
  // — the instructor's own broadcast and a teacher-spotlighted student's
  // screen are independent publishers into rooms this station is
  // simultaneously subscribed to (design decision: "show both side by
  // side" rather than one replacing the other). Panes are managed
  // imperatively into this always-mounted container (same escape-hatch
  // pattern as audioContainerRef below and
  // ConferenceInterpretingActivity's own audioContainerRef) rather than
  // rendered from a Map in React state, so a track's own subscribe/
  // unsubscribe events are the only thing that ever attach/detach it —
  // no re-render can cause a livekit track to be re-attached to a fresh
  // element. `screenShareCount` exists purely to toggle the empty-state
  // placeholder; it never drives what's inside the container itself.
  const screenShareContainerRef = useRef<HTMLDivElement>(null);
  const screenShareElsRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const [screenShareCount, setScreenShareCount] = useState(0);
  const audioContainerRef = useRef<HTMLDivElement>(null);
  const roomsRef = useRef<Map<string, LiveKitRoomClient>>(new Map());
  // Which of this station's connected rooms its own mic publishes into —
  // one at a time, never all of roomsRef at once (publishing into every
  // room a student happens to be connected to would double- or
  // triple-voice them to anyone listening on more than one). Priority is
  // decided by talkRoomFor: an active (non-interpreting) group activity's
  // room outranks the class room, which outranks the lab-wide room —
  // interpreting's own room is deliberately excluded, since
  // ConferenceInterpretingActivity owns that room's mic itself. Mirrored
  // in a ref (talkRoomRef/micOnRef) because reconcileRooms and the
  // command-socket handlers below run from the mount-time closure, not a
  // render, so they can't read state directly.
  const talkRoomRef = useRef<string | null>(null);
  const micOnRef = useRef(false);
  // Live translation. The snapshot is the source of truth for WHICH
  // language this seat listens in; these hold the pieces the LiveKit
  // callbacks need, which run from the mount-time closure and so cannot
  // read `snapshot` directly (same reason as talkRoomRef/micOnRef above).
  // `translationRef` is read by the class room's subscription filter on
  // every publication, and by attachTrack to decide whether the teacher's
  // own mic element starts muted.
  const translationRef = useRef<DesiredStationState['translation']>(null);
  const [captions, setCaptions] = useState<TranslationCaption[]>([]);
  // Audio elements this console has attached from the class room, by
  // track name, so a language change can mute/unmute what is ALREADY
  // playing instead of waiting for a re-subscribe round trip.
  const classAudioElsRef = useRef<Map<string, HTMLAudioElement>>(new Map());
  const controlRef = useRef<StationControlClient | null>(null);
  const remoteControlRoomRef = useRef<LiveKitRoomClient | null>(null);
  const [remoteControlActive, setRemoteControlActive] = useState(false);
  // This station's OWN spotlight state (Ser 1 "broadcast any student's
  // screen to others") — distinct from screenShareCount above, which is
  // about tracks this station is WATCHING. presentingRoom is non-null only
  // while THIS station is the one being spotlighted to the class.
  const [presentingRoom, setPresentingRoom] = useState<string | null>(null);
  const [presenterMic, setPresenterMic] = useState(false);
  // Ser 3 Round Table — server-owned floor + this seat's group-room client.
  // rtFloorRef is what "drop a stale rt:floor" compares against; it is reset
  // on every socket (re)connect so the authoritative hello snapshot is never
  // discarded as stale (e.g. after a server restart).
  const [rtFloor, setRtFloor] = useState<RoundTableFloor | null>(null);
  const rtFloorRef = useRef<RoundTableFloor | null>(null);
  const rtClientRef = useRef<LiveKitRoomClient | null>(null);
  const [rtClient, setRtClient] = useState<LiveKitRoomClient | null>(null);
  const [rtSpeakers, setRtSpeakers] = useState<Set<string>>(new Set());
  const [rtMicPermitted, setRtMicPermitted] = useState(false);
  const [rtError, setRtError] = useState<string | null>(null);
  const rtErrorTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [lastActivityEvent, setLastActivityEvent] = useState<(ActivityEventPayload & { fromStationId: string }) | null>(null);
  // Ser 8 (Phase 5): the interpreting room's tracks are deliberately NOT
  // auto-attached like every other room's mic tracks (see
  // ConferenceInterpretingActivity's doc comment) — they're handed to
  // that component instead, keyed by LiveKit participant identity.
  const interpretingClientRef = useRef<LiveKitRoomClient | null>(null);
  const [interpretingTracks, setInterpretingTracks] = useState<Map<string, RemoteTrackHandle>>(new Map());
  const student = useStudentSession((s) => s.student);
  const staleClaimCheckedRef = useRef(false);
  // SPEC-mcq-test-timed-reveal.md — a launched vocabulary test's own
  // {instanceId, timedTest}, updated from every snapshot that carries one
  // but — unlike `snapshot` itself — NEVER cleared just because a later
  // snapshot's activity goes back to null (the teacher ended the session).
  // Without this, ActivityPlayer's own "only rendered while `snapshot.activity`
  // is truthy" contract would yank the waiting/results screen away the
  // instant the session ends, even though the student's own result is
  // still there to see. Cleared only when the student dismisses it
  // (LiveVocabularyTest's onDismiss) or signs out/changes.
  const [heldTest, setHeldTest] = useState<{ instanceId: string; timedTest: TimedTestState } | null>(null);
  // Bumped per-instance on a 'test:revealed' socket event — LiveVocabularyTest
  // reads the counter for ITS OWN instanceId as VocabularyTestPlayer's
  // `revealSignal`, so a stale counter from a PREVIOUS test can never
  // spuriously trigger an extra result fetch for a new one.
  const [revealPulses, setRevealPulses] = useState<Record<string, number>>({});
  const queryClient = useQueryClient();
  // Which drawer section a signed-in student is looking at. Every section
  // stays MOUNTED and is only hidden (see the render below) — an exercise
  // in progress lives in its panel's own state, and the screen-share/audio
  // containers must never move or unmount (see router.tsx's doc comment).
  const [section, setSection] = useState<StudentSection>(() => {
    const target = sessionStorage.getItem('lab-target-section') as StudentSection | null;
    return target && target in SECTION_TITLES ? target : 'home';
  });
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(readSidebarCollapsed);
  const [lastLessonSection, setLastLessonSection] = useState<'language-lab' | 'german-lab' | 'course' | null>(null);
  const [speakingLangKey, setSpeakingLangKey] = useState<string | null>(null);
  const [languageGamesNav, setLanguageGamesNav] = useState<{
    languageCode: string | null;
    gameTitle: string | null;
  }>({ languageCode: null, gameTitle: null });
  const [languageGamesExitNonce, setLanguageGamesExitNonce] = useState(0);
  const [requestedCourseTrack, setRequestedCourseTrack] = useState<{ track: CourseTrack; nonce: number } | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const bellRef = useRef<HTMLDivElement>(null);
  // Sections visited before the current one, for the header's Back button.
  // Recorded from `section` itself so every way of switching (drawer, Home
  // tiles, a teacher starting a broadcast) is covered. Home is the root:
  // reaching it clears the trail.
  const sectionHistoryRef = useRef<StudentSection[]>([]);
  const prevSectionRef = useRef<StudentSection>(section);
  const goingBackRef = useRef(false);
  useEffect(() => {
    if (section === 'home') sectionHistoryRef.current = [];
    else if (prevSectionRef.current !== section && !goingBackRef.current) sectionHistoryRef.current.push(prevSectionRef.current);
    goingBackRef.current = false;
    prevSectionRef.current = section;
    if (section !== 'language-games') {
      setLanguageGamesNav({ languageCode: null, gameTitle: null });
    }
    if (student) {
      try {
        sessionStorage.setItem('lab-target-section', section);
      } catch {
        /* ignore sessionStorage failures */
      }
    }
  }, [section, student]);
  function goBack(): void {
    if (section === 'language-games') {
      if (languageGamesNav.gameTitle) {
        setLanguageGamesExitNonce((n) => n + 1);
        return;
      }
      if (languageGamesNav.languageCode) {
        setLanguageGamesNav({ languageCode: null, gameTitle: null });
        return;
      }
    }
    goingBackRef.current = true;
    setSection(sectionHistoryRef.current.pop() ?? 'home');
  }
  const [openRequest, setOpenRequest] = useState<{ assignmentId: string; nonce: number } | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const seatText = identity ? `System ${seatLabel(identity.seatNo)}` : null;
  const studentId = student?.id ?? null;
  useEffect(() => {
    setLanguageGamesNav({ languageCode: null, gameTitle: null });
    setLanguageGamesExitNonce((n) => n + 1);
  }, [studentId]);
  const activityInstanceId = snapshot?.activity?.instanceId ?? null;
  // Offline dictionary (SPEC-offline-dictionary.md §7) — absent on an
  // older server's snapshot means "not restricted" (see
  // emptyDesiredState's own default), matching the server's own
  // fail-open-on-the-client / fail-closed-on-the-server split: the real
  // gate is DictionaryAccessGuard, this is only what hides the panel.
  const dictionaryEnabled = snapshot?.dictionaryEnabled ?? true;
  const translation = snapshot?.translation ?? null;

  /**
   * Converges the media plane on whatever language the snapshot says this
   * seat listens in.
   *
   * Runs on every change to the translation block — the student's own
   * selection, the teacher's toggle, a stream coming up or failing — and
   * does three things in order: update the ref the LiveKit callbacks read,
   * re-run the class room's subscription filter (which starts streaming
   * the new language and stops the old), then mute/unmute the elements
   * already attached. The last step is what makes a switch audible
   * immediately rather than after the new track finishes negotiating.
   */
  useEffect(() => {
    const previousLang = translationRef.current?.selectedLang;
    translationRef.current = translation;
    if (translation && previousLang && previousLang !== translation.selectedLang) {
      // Captions are per-language, so the previous language's lines must
      // not sit under the new one's.
      setCaptions([]);
    }
    const classRoomName = snapshot?.liveClass ? classBroadcastRoom(snapshot.liveClass.id) : null;
    if (classRoomName) roomsRef.current.get(classRoomName)?.refreshSubscriptions();
    applyTranslationMuting();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [translation, snapshot?.liveClass?.id]);

  useEffect(() => {
    const control = new StationControlClient({
      onSnapshot: (snap) => {
        setSnapshot(snap);
        if (snap.activity?.type === ActivityType.VOCABULARY_TEST && snap.activity.timedTest) {
          const tt = snap.activity.timedTest;
          setHeldTest((prev) => (prev?.instanceId === tt.activityInstanceId && prev.timedTest === tt ? prev : { instanceId: tt.activityInstanceId, timedTest: tt }));
        }
        if (snap.roundTable) applyRoundTableFloor(snap.roundTable.floor);
        else clearRoundTableFloor();
        void reconcileRooms(snap);
      },
      onConnect: () => {
        rtFloorRef.current = null;
        setStationConnection('connected');
      },
      onDisconnect: () => {
        setStationConnection('disconnected');
      },
      onConnectError: () => {
        setStationConnection('disconnected');
      },
      onRoundTableFloor: (floor) => applyRoundTableFloor(floor),
      onRoundTableError: (e) => showRoundTableError(e.message),
      onIdentity: (id) => setIdentity(id),
      onCommand: (envelope) => handleCommand(envelope, control),
      onLockHeartbeat: () => {
        // The failsafe lease renewal itself (design doc §3.3) — the
        // Electron main process's LockOverlayManager is what actually
        // acts on this; this page has nothing to renew.
      },
      onRemoteControlStart: (payload) => void startRemoteControl(payload),
      onRemoteControlStop: () => void stopRemoteControl(),
      onScreenShareSet: (payload) => void applyScreenShare(payload),
      onActivityEvent: (payload) => setLastActivityEvent(payload),
      onToken: (token) => setStationToken(token),
      onSignedOut: () => useStudentSession.getState().clear(),
      onTestRevealed: (payload) => setRevealPulses((prev) => ({ ...prev, [payload.activityInstanceId]: (prev[payload.activityInstanceId] ?? 0) + 1 })),
    });
    controlRef.current = control;
    control.connect();

    return () => {
      control.disconnect();
      for (const room of roomsRef.current.values()) void room.disconnect();
      roomsRef.current.clear();
      void remoteControlRoomRef.current?.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // A fresh boot with no local student session (sessionStorage cleared, or
  // a different seat) means nobody has proven their identity to THIS
  // renderer yet — but the server may still remember a claim from a
  // previous occupant who didn't sign out cleanly (crash, force-quit).
  // Before real credentials existed, that stale claim was silently
  // recoverable (see AssignmentsPanel's old recovery-on-refresh comment);
  // now that sign-in needs a real password, silently resuming a previous
  // student's identity would be a security hole rather than a
  // convenience, so clear it instead of recovering it.
  useEffect(() => {
    if (!stationToken || staleClaimCheckedRef.current) return;
    staleClaimCheckedRef.current = true;
    if (!useStudentSession.getState().student) {
      void stationApi.release(stationToken).catch(() => void 0);
    }
  }, [stationToken]);

  // A seat is shared hardware, so nothing one student's queries cached may
  // reach the next. Cleared on the way OUT (previous id -> anything else),
  // never on the way in: on sign-in the new student's panels have already
  // subscribed by the time a parent effect runs, and removing a live query
  // then would orphan it. Also puts a fresh sign-in on Home — or straight
  // on the class view if a broadcast/activity is already running.
  const prevStudentIdRef = useRef<string | null>(studentId);
  useEffect(() => {
    if (prevStudentIdRef.current !== null && prevStudentIdRef.current !== studentId) {
      queryClient.removeQueries({ queryKey: queryKeys.myClasses });
      queryClient.removeQueries({ queryKey: queryKeys.myEnrollments });
      queryClient.removeQueries({ queryKey: queryKeys.studentAssignments });
      queryClient.removeQueries({ queryKey: queryKeys.studentStudyLibrary });
      queryClient.removeQueries({ queryKey: queryKeys.classHistoryAll });
      queryClient.removeQueries({ queryKey: queryKeys.studentActivityEvents });
      queryClient.removeQueries({ queryKey: ['english-course'] });
      queryClient.removeQueries({ queryKey: queryKeys.languageGames('catalogue', prevStudentIdRef.current) });
      // Recent lookups are session-local (spec §6.2) — the same shared-
      // hardware boundary as the query-cache clears above.
      useDictionaryStore.getState().resetForNewStudent();
      // A shared seat's next student must never see the previous
      // student's own waiting/results screen or transient workspace UI.
      setHeldTest(null);
      setTeacherMessage(null);
      setTeacherMessageHistory([]);
      setSeenDesktopNotifIds(new Set());
      setLastLessonSection(null);
      setSpeakingLangKey(null);
      setRequestedCourseTrack(null);
      setBellOpen(false);
      setHelpOpen(false);
      try {
        sessionStorage.removeItem('lab-target-section');
      } catch {
        /* ignore */
      }
    }
    prevStudentIdRef.current = studentId;
    const startSection: StudentSection = studentId && (screenShareCount > 0 || activityInstanceId) ? 'class' : 'home';
    // The previous student's trail must not carry over to the Back button.
    sectionHistoryRef.current = [];
    prevSectionRef.current = startSection;
    setSection(startSection);
    setDrawerOpen(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studentId]);

  // Ctrl+D opens the dictionary panel, focused on its search box (spec
  // §6.1) — a plain renderer-level listener, NOT Electron's globalShortcut
  // (which is OS-wide and would swallow the browser's own Ctrl+D in dev).
  // shouldHandleDictionaryShortcut is what keeps this from firing while a
  // typed-answer activity's textarea has focus (spec §6.3).
  useEffect(() => {
    if (!student) return;
    function onKeyDown(event: KeyboardEvent): void {
      if (!shouldHandleDictionaryShortcut(event, event.target as HTMLElement | null, dictionaryEnabled)) return;
      event.preventDefault();
      useDictionaryStore.getState().setOpen(true);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [student, dictionaryEnabled]);

  // The teacher starts sharing their screen or launches an activity while a
  // student is on another page: bring them to the class view so they see it
  // right away. Only the START of something switches (0 -> some shares, or
  // a new activity instance) — never a steady state, so a student who
  // deliberately navigates away mid-broadcast is left alone.
  const prevShareCountRef = useRef(screenShareCount);
  const prevActivityIdRef = useRef<string | null>(activityInstanceId);
  useEffect(() => {
    const shareStarted = prevShareCountRef.current === 0 && screenShareCount > 0;
    const activityStarted = activityInstanceId !== null && activityInstanceId !== prevActivityIdRef.current;
    prevShareCountRef.current = screenShareCount;
    prevActivityIdRef.current = activityInstanceId;
    if (studentId && (shareStarted || activityStarted)) {
      setSection('class');
      setDrawerOpen(false);
    }
  }, [screenShareCount, activityInstanceId, studentId]);

  /** Ends this student's seat session (moved here from AssignmentsPanel now
   * that sign-out lives in the drawer). The local session is only cleared
   * once the server has released the seat, so a failed release leaves the
   * student signed in with a visible warning rather than half signed out. */
  async function signOut(): Promise<void> {
    const control = controlRef.current;
    if (!control || signingOut) return;
    setSigningOut(true);
    try {
      await stationApi.release(control.getToken());
      try {
        localStorage.removeItem('tq_active_exam_session');
        sessionStorage.removeItem('lab-target-section');
      } catch { }
      useStudentSession.getState().clear();
      setDrawerOpen(false);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('[student] sign-out failed', err);
      showToast("Couldn't sign you out. Check the connection and try again.", 'warning');
    } finally {
      setSigningOut(false);
    }
  }

  /** The teacher started remote control (design doc §3.4): publish this
   * seat's screen into the dedicated ctrl:<stationId> room (only the
   * teacher holds a token for it) and start replaying whatever input
   * arrives on the data channel. Replay itself happens in Electron's main
   * process — see lab-agent.ts's comment on why it can't happen here. */
  async function startRemoteControl(payload: { room: string; token: string }): Promise<void> {
    const client = new LiveKitRoomClient({
      onDataReceived: (data, topic) => {
        if (topic !== REMOTE_CONTROL_DATA_TOPIC) return;
        try {
          const event = JSON.parse(textDecoder.decode(data)) as RemoteInputEvent;
          replayInputIfDesktop(event);
        } catch (err) {
          // eslint-disable-next-line no-console
          console.error('[student] failed to parse remote-control input event', err);
        }
      },
    });
    remoteControlRoomRef.current = client;
    await client.connect(getLiveKitUrl(), payload.token);
    await client.setScreenShareEnabled(true);
    setRemoteControlActive(true);
  }

  async function stopRemoteControl(): Promise<void> {
    await remoteControlRoomRef.current?.disconnect();
    remoteControlRoomRef.current = null;
    setRemoteControlActive(false);
  }

  /** Teacher spotlight (Ser 1 "broadcast any student's screen to others").
   * Unlike remote-control:start this carries no token — this station is
   * already connected to `room` with a live grant (it's the class's own
   * broadcast room), and the server has already upgraded this station's
   * LiveKit publish permissions in place before sending this event (see
   * ControlController.promoteScreen). If for some reason this station
   * isn't connected to `room` yet, there's nothing to publish into — the
   * next snapshot-driven reconcileRooms will connect it and the server's
   * screen-share:set already landed, so no retry is needed here. */
  async function applyScreenShare(payload: { room: string; screen: boolean; mic: boolean }): Promise<void> {
    const client = roomsRef.current.get(payload.room);
    if (!client) return;
    // Screen capture itself never grabs system audio here (see
    // setScreenShareEnabled's captureAudio doc comment) — a spotlighted
    // seat is also hearing the teacher and classmates through this same
    // console, and looping that back to the class would echo. The
    // presenter's voice is this explicit mic grant instead.
    await client.setScreenShareEnabled(payload.screen);
    await client.setMicrophoneEnabled(payload.mic);
    setPresentingRoom(payload.screen ? payload.room : null);
    setPresenterMic(payload.mic);
    // Keep the header's own Mute/Unmute button truthful when the teacher
    // is the one driving this room's mic (only meaningful when this is
    // also the room toggleMic would publish into).
    if (payload.room === talkRoomRef.current) {
      setMicOn(payload.mic);
      micOnRef.current = payload.mic;
    }
  }

  /** Keeps the highest-seq floor: a lower seq than the one shown is a late,
   * out-of-order update and is dropped (spec 8.4). Equal seq is idempotent. */
  function applyRoundTableFloor(floor: RoundTableFloor): void {
    const shown = rtFloorRef.current;
    if (shown && shown.groupId === floor.groupId && floor.seq < shown.seq) return;
    rtFloorRef.current = floor;
    setRtFloor(floor);
  }

  function clearRoundTableFloor(): void {
    rtFloorRef.current = null;
    setRtFloor(null);
  }

  function showRoundTableError(message: string): void {
    setRtError(message);
    if (rtErrorTimerRef.current) clearTimeout(rtErrorTimerRef.current);
    rtErrorTimerRef.current = setTimeout(() => setRtError(null), 5000);
  }

  function showToast(text: string, severity: 'info' | 'warning'): void {
    setToast({ text, severity });
    setTimeout(() => setToast(null), 6000);
  }

  function handleCommand(envelope: CommandEnvelope, control: StationControlClient): void {
    if (envelope.type === CommandType.MESSAGE) {
      const payload = envelope.payload as { text: string; severity: 'info' | 'warning' };
      if (desktopMode) {
        const entry: TeacherBroadcastMessage = {
          id: envelope.id || `${Date.now()}`,
          text: payload.text,
          severity: payload.severity,
          receivedAt: new Date().toISOString(),
        };
        setTeacherMessage(entry);
        setTeacherMessageHistory((prev) => [entry, ...prev].slice(0, 12));
      } else {
        showToast(payload.text, payload.severity);
      }
    }
    // Ser 4: the teacher launched a content exercise "directly to students"
    // — open the Assignments section and start it (only if someone is
    // signed in; the assignment is theirs, so it waits there otherwise).
    const opens = envelope.type === CommandType.OPEN_ASSIGNMENT && !!useStudentSession.getState().token;
    if (opens) {
      const payload = envelope.payload as { assignmentId: string; title: string };
      setSection('assignments');
      setOpenRequest({ assignmentId: payload.assignmentId, nonce: Date.now() });
      showToast(`Your teacher opened "${payload.title}"`, 'info');
    }
    // SHUTDOWN/RESTART/LAUNCH_PROGRAM/OPEN_URL have no meaning in a
    // browser tab — those only apply to the real Electron client
    // (apps/desktop/src/main/command-handler.ts). Ack as ignored rather
    // than silently dropping, so the teacher's outbox doesn't wait
    // forever for a browser-only test station.
    control.ackCommand({
      commandId: envelope.id,
      status: envelope.type === CommandType.MESSAGE || opens ? 'applied' : 'ignored',
      appliedAt: Date.now(),
    });
  }

  async function reconcileRooms(snap: DesiredStationState): Promise<void> {
    const livekitUrl = getLiveKitUrl();
    const wantedRoomNames = new Set(snap.media.rooms.map((r) => r.room));
    const interpRoomName = snap.sessionId ? interpretingRoom(snap.sessionId) : null;
    const classRoomName = snap.liveClass ? classBroadcastRoom(snap.liveClass.id) : null;
    const rtRoomName =
      snap.sessionId && snap.groupId && snap.activity?.type === ActivityType.ROUND_TABLE
        ? groupMediaRoom(snap.sessionId, snap.groupId)
        : null;

    // Leave rooms no longer in the snapshot (e.g. session ended).
    for (const [name, client] of roomsRef.current) {
      if (!wantedRoomNames.has(name)) {
        void client.disconnect();
        roomsRef.current.delete(name);
        if (client === rtClientRef.current) {
          rtClientRef.current = null;
          setRtClient(null);
          setRtSpeakers(new Set());
          setRtMicPermitted(false);
        }
      }
    }
    if (interpRoomName && !wantedRoomNames.has(interpRoomName) && interpretingClientRef.current) {
      interpretingClientRef.current = null;
      setInterpretingTracks(new Map());
    }

    for (const grant of snap.media.rooms) {
      if (roomsRef.current.has(grant.room)) continue; // already connected with a live token
      const isInterpreting = grant.room === interpRoomName;
      const isRoundTable = grant.room === rtRoomName;
      const rtRef = { sessionId: snap.sessionId ?? '', groupId: snap.groupId ?? '' };
      const client: LiveKitRoomClient = isInterpreting
        ? new LiveKitRoomClient({
            onTrackSubscribed: (handle) => setInterpretingTracks((prev) => new Map(prev).set(handle.participantIdentity, handle)),
            onTrackUnsubscribed: (handle) =>
              setInterpretingTracks((prev) => {
                const next = new Map(prev);
                next.delete(handle.participantIdentity);
                return next;
              }),
          })
        : isRoundTable
          ? new LiveKitRoomClient({
              onTrackSubscribed: (handle) => attachTrack(handle),
              onTrackUnsubscribed: (handle) => detachTrack(handle),
              // The server grants/revokes this seat's mic in place as the floor moves;
              // reflect it quietly (no error toast — see RoundTablePlayer).
              onLocalPermissionsChanged: (can) => setRtMicPermitted(can),
              onActiveSpeakersChanged: (ids) => setRtSpeakers(new Set(ids)),
              onReconnected: () => controlRef.current?.rtSync(rtRef),
            })
          : grant.room === classRoomName
            ? // The class broadcast room is the only room translation
              // tracks appear in, so it is the only one that needs a
              // subscription filter. A filter here is authoritative for
              // EVERY track in the room (autoSubscribe goes false), hence
              // the explicit allow for screen share and other students.
              new LiveKitRoomClient({
                onTrackSubscribed: (handle) => attachTrack(handle),
                onTrackUnsubscribed: (handle) => detachTrack(handle),
                subscriptionFilter: (info) => classRoomWants(info.participantIdentity, info.trackName),
                onDataReceived: (payload, topic) => {
                  if (topic === TRANSLATION_CAPTIONS_TOPIC) handleCaption(payload);
                },
                onActiveSpeakersChanged: (ids) => setClassSpeakers(ids),
                onAudioPlaybackChanged: (canPlay) => setAudioBlocked(!canPlay),
              })
            : new LiveKitRoomClient({
                onTrackSubscribed: (handle) => attachTrack(handle),
                onTrackUnsubscribed: (handle) => detachTrack(handle),
              });
      roomsRef.current.set(grant.room, client);
      if (isInterpreting) interpretingClientRef.current = client;
      if (isRoundTable) {
        rtClientRef.current = client;
        setRtClient(client);
      }
      try {
        await client.connect(livekitUrl, grant.token);
        if (isRoundTable) {
          // Tell the server we are in the room: it applies this seat's publish
          // right now (the token itself always starts muted).
          setRtMicPermitted(client.canPublishMic);
          controlRef.current?.rtSync(rtRef);
        }
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error(`[student] failed to connect to LiveKit room ${grant.room}`, err);
      }
    }

    // Move the live mic to whichever room now outranks the others (e.g.
    // an activity just started, or ended) — never leave it publishing
    // into a room this station no longer has the priority reason to talk
    // in.
    const nextTalkRoom = talkRoomFor(snap);
    if (nextTalkRoom !== talkRoomRef.current) {
      const prevRoom = talkRoomRef.current;
      talkRoomRef.current = nextTalkRoom;
      if (micOnRef.current) {
        try {
          await roomsRef.current.get(prevRoom ?? '')?.setMicrophoneEnabled(false);
          if (nextTalkRoom) {
            await roomsRef.current.get(nextTalkRoom)?.setMicrophoneEnabled(true);
          } else {
            micOnRef.current = false;
            setMicOn(false);
          }
        } catch (err) {
          // eslint-disable-next-line no-console
          console.error('[student] failed to move microphone to the new talk room', err);
        }
      }
    }
  }

  /**
   * Subscription policy for the class broadcast room.
   *
   * Everything that is not a translation track is allowed through
   * unchanged (the teacher's mic and screen, other students' mics) — the
   * filter exists only to stop this seat downloading every language's
   * audio at once. Of the translator's tracks, exactly one is wanted: the
   * language this seat selected, and only while a translated VOICE is
   * actually available for it. A captions-only language publishes no
   * audio track at all, so there is nothing to subscribe to there.
   */
  function classRoomWants(participantIdentity: string, trackName: string): boolean {
    if (!isTranslatorIdentity(participantIdentity)) return true;
    const trackLang = parseTranslationTrackName(trackName);
    if (!trackLang) return false; // an unrecognised service track — never play it blind
    return trackLang === wantedTranslationLang(translationRef.current);
  }

  function handleCaption(payload: Uint8Array): void {
    try {
      const caption = JSON.parse(textDecoder.decode(payload)) as TranslationCaption;
      // Only this seat's language: the translator publishes captions for
      // every active language on one topic, since a data message is
      // cheap next to an audio track and a student switching language
      // then has the last few lines already in hand.
      if (caption.lang !== translationRef.current?.selectedLang) return;
      setCaptions((prev) => {
        // Bounded: a 45-minute lecture would otherwise grow this array
        // without limit for no benefit — the bar only renders the last
        // few segments.
        const next = [...prev.filter((c) => c.segId !== caption.segId || c.lang !== caption.lang), caption];
        return next.length > 40 ? next.slice(-40) : next;
      });
    } catch {
      // A malformed caption is not worth disturbing the class over.
    }
  }

  /** Applies the current mute decision to the class-room audio elements
   * already attached. Called when the snapshot changes rather than only
   * at attach time, because a student switching language must take
   * effect on the audio that is already playing. */
  function applyTranslationMuting(): void {
    const muteOriginal = shouldMuteOriginal(translationRef.current);
    for (const [trackName, el] of classAudioElsRef.current) {
      const trackLang = parseTranslationTrackName(trackName);
      if (trackLang === null) {
        // The teacher's own mic (or another student's).
        el.muted = muteOriginal;
      } else {
        // A translation track: audible only if it is the selected one.
        // Belt-and-braces next to the subscription filter — a track that
        // is mid-unsubscribe must not be briefly audible underneath the
        // newly selected language.
        el.muted = trackLang !== wantedTranslationLang(translationRef.current);
      }
    }
  }

  function attachTrack(handle: RemoteTrackHandle): void {
    if (handle.source === Track.Source.ScreenShare) {
      const container = screenShareContainerRef.current;
      if (!container) return;
      // Identity convention: MediaService.mintToken always builds
      // `st:${stationId}`, and every teacher-side connection to this room
      // (BroadcastPanel's own publish, ControlController.promoteScreen's
      // hidden preview token) passes a stationId of the form `teacher:<sub>`
      // — a real station's stationId is a DB cuid and can never collide
      // with that prefix.
      const isInstructor = handle.participantIdentity.startsWith('st:teacher:');
      const videoEl = handle.track.attach() as HTMLVideoElement;
      videoEl.autoplay = true;
      videoEl.playsInline = true;
      videoEl.className = 'h-full w-full rounded-lg bg-black object-contain';
      const label = document.createElement('span');
      label.className = 'absolute left-2 top-2 rounded bg-black/60 px-2 py-0.5 text-xs font-medium text-white';
      label.textContent = isInstructor ? 'Instructor' : handle.participantName;
      const wrapper = document.createElement('div');
      wrapper.className = 'relative aspect-video overflow-hidden rounded-lg bg-black';
      wrapper.appendChild(videoEl);
      wrapper.appendChild(label);
      container.appendChild(wrapper);
      screenShareElsRef.current.set(handle.participantIdentity, wrapper);
      setScreenShareCount(screenShareElsRef.current.size);
    } else if (
      (handle.source === Track.Source.Microphone || handle.source === Track.Source.ScreenShareAudio) &&
      audioContainerRef.current
    ) {
      const el = handle.track.attach();
      el.dataset.participant = handle.participantIdentity;
      el.dataset.trackName = handle.trackName;
      // Tracked by track name so a language switch can mute what is
      // already playing — and set BEFORE the element is in the document,
      // so a translated class never leaks a moment of the teacher's
      // untranslated voice as the track attaches.
      const isTranslation = parseTranslationTrackName(handle.trackName) !== null;
      if (isTranslation || handle.source === Track.Source.Microphone) {
        classAudioElsRef.current.set(handle.trackName, el as HTMLAudioElement);
        if (!isTranslation && handle.participantIdentity.startsWith('st:teacher:')) {
          el.muted = shouldMuteOriginal(translationRef.current);
        }
      }
      audioContainerRef.current.appendChild(el);
    }
  }

  function detachTrack(handle: RemoteTrackHandle): void {
    handle.track.detach().forEach((el) => el.remove());
    if (handle.source === Track.Source.ScreenShare) {
      screenShareElsRef.current.get(handle.participantIdentity)?.remove();
      screenShareElsRef.current.delete(handle.participantIdentity);
      setScreenShareCount(screenShareElsRef.current.size);
    }
    classAudioElsRef.current.delete(handle.trackName);
  }

  /** Publishes into exactly one room — talkRoomRef (see talkRoomFor) —
   * never every room this station happens to be connected to; looping
   * over all of roomsRef would also republish into the conference
   * interpreting room, fighting ConferenceInterpretingActivity's own mic
   * control there. */
  async function toggleMic(): Promise<void> {
    const room = talkRoomRef.current;
    const client = room ? roomsRef.current.get(room) : null;
    if (!client) {
      showToast('Not connected to class audio yet.', 'warning');
      return;
    }
    const next = !micOn;
    try {
      await client.setMicrophoneEnabled(next);
      setMicOn(next);
      micOnRef.current = next;
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('[student] failed to toggle microphone', err);
      showToast("Couldn't turn on the microphone. Check that one is connected and that Windows allows desktop apps to use it.", 'warning');
    }
  }

  const token = controlRef.current?.getToken() ?? stationToken;
  const assignmentsQuery = useQuery({
    queryKey: queryKeys.studentAssignments,
    queryFn: () => stationApi.myAssignments(controlRef.current?.getToken() ?? stationToken),
    enabled: Boolean(student && controlRef.current && token),
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  });
  const catalogQuery = useQuery({
    queryKey: queryKeys.englishCourseCatalog,
    queryFn: () => englishCourseApi.catalog(controlRef.current?.getToken() ?? stationToken),
    enabled: Boolean(student && controlRef.current && token),
    staleTime: 5 * 60_000,
  });
  const courseProgressQuery = useQuery({
    queryKey: queryKeys.englishCourseProgress,
    queryFn: () => englishCourseApi.progress(controlRef.current?.getToken() ?? stationToken),
    enabled: Boolean(student && controlRef.current && token),
    staleTime: 30_000,
  });

  const studentStorageId = useMemo(() => (student ? resolveStudentStorageId(student) : null), [student]);
  const seenNotifStorageKey = studentStorageId ? `lab.seen_notifications_${studentStorageId}` : null;
  const [seenNotificationKeys, setSeenNotificationKeys] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    if (!seenNotifStorageKey) {
      setSeenNotificationKeys(new Set());
      return;
    }
    try {
      const raw = localStorage.getItem(seenNotifStorageKey);
      const parsed = raw ? (JSON.parse(raw) as unknown) : [];
      setSeenNotificationKeys(
        new Set(Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : []),
      );
    } catch {
      setSeenNotificationKeys(new Set());
    }
  }, [seenNotifStorageKey]);

  const assignmentRows = useMemo(() => assignmentsQuery.data ?? [], [assignmentsQuery.data]);
  const sortedNotifications = useMemo(() => sortAssignmentsForBell(assignmentRows), [assignmentRows]);
  const pendingAssignments = useMemo(() => countPendingAssignments(assignmentRows), [assignmentRows]);
  const unseenNotifications = useMemo(
    () => countUnseenNotifications(assignmentRows, seenNotificationKeys),
    [assignmentRows, seenNotificationKeys],
  );

  const markNotificationsSeen = useCallback(() => {
    if (!seenNotifStorageKey || assignmentRows.length === 0) return;
    const keys = new Set(collectSeenNotificationKeys(assignmentRows));
    setSeenNotificationKeys(keys);
    try {
      localStorage.setItem(seenNotifStorageKey, JSON.stringify([...keys]));
    } catch {
      /* ignore localStorage failures */
    }
  }, [assignmentRows, seenNotifStorageKey]);

  useEffect(() => {
    if (!bellOpen) return;
    function onPointerDown(event: MouseEvent): void {
      if (bellRef.current && !bellRef.current.contains(event.target as Node)) {
        setBellOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape') setBellOpen(false);
    }
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [bellOpen]);

  // Recomputed when the syllabus arrives from the server (contentVersion), as it reads it.
  const contentVersion = useLearningContentVersion((s) => s.version);
  const studentSnapshot = useMemo(() => {
    // Nothing to summarise until the syllabus has arrived from the server.
    if (!student || contentVersion === 0) return null;
    return buildPersistedStudentSnapshot({
      student,
      catalog: catalogQuery.data,
      courseProgress: courseProgressQuery.data,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- contentVersion signals new syllabus data
  }, [student, catalogQuery.data, courseProgressQuery.data, contentVersion]);

  const storageStudentId = student ? resolveStudentStorageId(student) : null;

  useEffect(() => {
    if (!desktopMode || !storageStudentId) return;
    if (section === 'language-lab') {
      setLastLessonSection('language-lab');
      writeLastDesktopCourse(storageStudentId, 'english-lab');
    } else if (section === 'german-lab') {
      setLastLessonSection('german-lab');
      writeLastDesktopCourse(storageStudentId, 'german-lab');
    } else if (section === 'course') {
      setLastLessonSection('course');
      writeLastDesktopCourse(storageStudentId, 'english-course');
    }
  }, [desktopMode, section, storageStudentId]);

  const systemNumberLabel = identity
    ? identity.seatNo > 1
      ? String(identity.seatNo - 1)
      : seatLabel(identity.seatNo)
    : '—';
  const stationConnected = stationConnection !== 'disconnected';
  const teacherSpeaking = classSpeakers.some((id) => id.startsWith('st:teacher:'));

  const isNewDesktopStudent = useMemo(() => {
    if (!studentSnapshot || !storageStudentId) return false;
    return (
      !studentSnapshot.hasAnyPersistedActivity &&
      readDesktopGermanExplored(storageStudentId).length === 0
    );
  }, [studentSnapshot, storageStudentId]);

  const desktopNotifications = useMemo<DesktopNotificationItem[]>(() => {
    const items: DesktopNotificationItem[] = [];
    if (snapshot?.liveClass) {
      items.push({
        id: `live:${snapshot.liveClass.id}`,
        title: snapshot.liveClass.title,
        detail: `${snapshot.liveClass.teacherName} · Class in progress`,
        actionSection: 'class',
      });
    }
    for (const msg of teacherMessageHistory) {
      items.push({
        id: `msg:${msg.id}`,
        title: 'Message from your teacher',
        detail: msg.text,
        actionSection: snapshot?.liveClass ? 'class' : undefined,
      });
    }
    for (const row of sortedNotifications) {
      if (row.latestAttempt?.status === 'SUBMITTED' || row.latestAttempt?.status === 'SCORED' || row.latestAttempt?.status === 'GRADED') {
        continue;
      }
      items.push({
        id: `asg:${row.assignment.id}`,
        title: row.exercise.title,
        detail: row.assignment.dueAt ? `Due ${new Date(row.assignment.dueAt).toLocaleDateString()}` : 'Pending assignment',
        actionSection: 'assignments',
      });
    }
    return items;
  }, [snapshot?.liveClass, teacherMessageHistory, sortedNotifications]);

  const unseenDesktopCount = useMemo(
    () => desktopNotifications.filter((n) => !seenDesktopNotifIds.has(n.id)).length,
    [desktopNotifications, seenDesktopNotifIds],
  );

  function handleOpenDesktopBell(): void {
    setSeenDesktopNotifIds(new Set(desktopNotifications.map((n) => n.id)));
    setDesktopNotifOpen(true);
  }

  const desktopChromeProps: DesktopLessonChromeProps = {
    systemLabel: systemNumberLabel,
    connected: stationConnected,
    onOpenStationDetails: () => setStationDetailsOpen(true),
    hasLiveClass: Boolean(snapshot?.liveClass),
    onLiveClassAction: () => {
      if (snapshot?.liveClass) {
        setSection('class');
      } else {
        setJoinClassOpen(true);
      }
    },
    micOn,
    micDisabled: snapshot?.activity?.type === ActivityType.ROUND_TABLE,
    onToggleMic: () => void toggleMic(),
    unreadCount: unseenDesktopCount,
    onOpenNotifications: handleOpenDesktopBell,
  };

  function toggleSidebarCollapsed(): void {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_COLLAPSE_KEY, next ? '1' : '0');
      } catch {
        /* ignore localStorage failures */
      }
      return next;
    });
  }

  function openSpeakingLanguage(loecsenKey: string | null): void {
    setSpeakingLangKey(loecsenKey);
    setSection('speaking-pronunciation');
  }

  function openGamesLanguage(languageCode: string): void {
    setLanguageGamesNav({ languageCode, gameTitle: null });
    setLanguageGamesExitNonce((n) => n + 1);
    setSection('language-games');
  }

  function navigateSection(nextSection: StudentSection): void {
    if (nextSection === 'language-games') {
      setLanguageGamesNav({ languageCode: null, gameTitle: null });
      setLanguageGamesExitNonce((n) => n + 1);
    }
    setSection(nextSection);
  }

  function openCourseTrack(track: CourseTrack): void {
    setRequestedCourseTrack({ track, nonce: Date.now() });
    setSection('course');
  }

  /** Visibility class for a full-width section pane. Panes stay mounted and
   * are only hidden, so a section's own state (an exercise mid-attempt, a
   * half-typed word) survives switching away and back. */
  const paneClass = (s: StudentSection): string =>
    `flex w-full flex-col items-center gap-4 ${section === s ? '' : 'hidden'}`;
  // Signed in: the class view is a drawer section like any other. Signed
  // out there is no drawer, so the live view simply shows whenever there is
  // something live to see (a shared screen or a running activity).
  const classVisible = student ? section === 'class' : screenShareCount > 0 || !!snapshot?.activity;

  const shellHeadingTitle =
    section === 'home'
      ? `${isNewDesktopStudent ? 'Welcome' : 'Welcome back'}, ${getFirstName(student?.fullName)}`
      : section === 'class'
        ? 'Live class'
        : SECTION_TITLES[section];

  return (
    <div
      className={
        desktopMode
          ? student && sidebarCollapsed
            ? 'student-desktop is-collapsed'
            : 'student-desktop'
          : 'student-shell flex min-h-screen bg-student-canvas text-student-ink'
      }
    >
      {desktopMode && student && (
        <a href="#sd-main-content" className="sd-skip">
          Skip to main content
        </a>
      )}

      {!desktopMode && student && controlRef.current && (
        <StudentSidebar
          section={section}
          onSelect={navigateSection}
          collapsed={sidebarCollapsed}
          onToggleCollapse={toggleSidebarCollapsed}
          inLiveClass={!!snapshot?.liveClass}
          pendingAssignments={pendingAssignments}
          onOpenDictionary={() => useDictionaryStore.getState().setOpen(true)}
          onOpenHelp={() => setHelpOpen(true)}
          resumeTitle={studentSnapshot?.resume.title}
          onContinueLearning={() => setSection(studentSnapshot?.resume.targetSection ?? 'my-courses')}
        />
      )}

      {desktopMode && student && controlRef.current && (
        <DesktopSidebar
          activeSection={section}
          collapsed={sidebarCollapsed}
          studentName={student.fullName}
          hasLiveClass={Boolean(snapshot?.liveClass)}
          pendingAssignmentsCount={pendingAssignments}
          onSelectSection={navigateSection}
          onOpenDictionary={() => useDictionaryStore.getState().setOpen(true)}
          onOpenHelp={() => setHelpOpen(true)}
          onOpenAccount={() => setAccountModalOpen(true)}
        />
      )}

      <div className={desktopMode ? (student ? 'sd-main' : 'w-full') : 'flex min-w-0 flex-1 flex-col'}>
        {desktopMode && student && (
          <DesktopHeader
            mode="shell"
            title={shellHeadingTitle}
            collapsed={sidebarCollapsed}
            onToggleCollapse={toggleSidebarCollapsed}
            systemLabel={systemNumberLabel}
            connected={stationConnected}
            onOpenStationDetails={() => setStationDetailsOpen(true)}
            hasLiveClass={Boolean(snapshot?.liveClass)}
            onLiveClassAction={() => {
              if (snapshot?.liveClass) {
                setSection('class');
              } else {
                setJoinClassOpen(true);
              }
            }}
            micOn={micOn}
            micDisabled={snapshot?.activity?.type === ActivityType.ROUND_TABLE}
            onToggleMic={() => void toggleMic()}
            unreadCount={unseenDesktopCount}
            onOpenNotifications={handleOpenDesktopBell}
          />
        )}

        {!desktopMode && (
          <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-student-sidebar-border bg-student-sidebar/95 px-4 py-3 text-student-sidebar-ink backdrop-blur sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
            {!student && (
              <>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-student-soft">
                  <BrandLogo variant="mark" decorative className="h-7 w-7" />
                </span>
                <div className="min-w-0">
                  <h1 className="truncate text-sm font-semibold text-student-sidebar-ink">{seatText ?? 'Registering…'}</h1>
                  {snapshot?.liveClass && (
                    <p className="truncate text-xs text-student-sidebar-muted">
                      Class: {snapshot.liveClass.title} · {snapshot.liveClass.teacherName}
                    </p>
                  )}
                  {snapshot?.activity && <p className="truncate text-xs text-student-sidebar-muted">{snapshot.activity.type}</p>}
                </div>
              </>
            )}

            {student && (
              <>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  aria-label="Open navigation menu"
                  className="rounded-control p-2 text-student-sidebar-muted transition-colors hover:bg-student-sidebar-hover hover:text-student-sidebar-ink lg:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring cursor-pointer"
                >
                  <Menu className="h-5 w-5" />
                </button>
                {section !== 'home' && (
                  <button
                    type="button"
                    onClick={goBack}
                    aria-label="Back"
                    title="Back"
                    className="rounded-control p-2 text-student-sidebar-muted transition-colors hover:bg-student-sidebar-hover hover:text-student-sidebar-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring cursor-pointer"
                  >
                    <ArrowLeft className="h-5 w-5" />
                  </button>
                )}

                {section === 'home' ? (
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-student-primary border border-white/15 text-xs font-bold text-white sm:flex">
                      {initials(student.fullName)}
                    </div>
                    <div className="min-w-0">
                      <h1 className="truncate text-base font-bold tracking-tight text-student-sidebar-ink sm:text-lg">
                        {greeting()}, {student.fullName}!
                      </h1>
                      <p className="truncate text-xs text-student-sidebar-muted">
                        Ready to practise today? · {seatText ?? 'Registering…'}
                        {snapshot?.liveClass ? ` · ${snapshot.liveClass.title} (${snapshot.liveClass.teacherName})` : ''}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex min-w-0 flex-col">
                    <nav aria-label="Breadcrumb">
                      <ol className="flex flex-wrap items-center gap-1.5 text-sm">
                        <li>
                          <button
                            type="button"
                            onClick={() => setSection('home')}
                            className="cursor-pointer font-medium text-student-sidebar-muted transition-colors hover:text-student-soft hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                          >
                            Home
                          </button>
                        </li>
                        <li aria-hidden="true">
                          <ChevronRight className="h-3.5 w-3.5 text-student-sidebar-muted" />
                        </li>
                        <li>
                          {section === 'language-games' && languageGamesNav.languageCode ? (
                            <button
                              type="button"
                              onClick={() => {
                                setLanguageGamesNav({ languageCode: null, gameTitle: null });
                                setLanguageGamesExitNonce((n) => n + 1);
                              }}
                              className="cursor-pointer font-medium text-student-sidebar-muted transition-colors hover:text-student-soft hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                            >
                              {SECTION_TITLES[section]}
                            </button>
                          ) : (
                            <span className="truncate text-base font-bold text-student-sidebar-ink" aria-current="page">
                              {SECTION_TITLES[section]}
                            </span>
                          )}
                        </li>
                        {section === 'language-games' && languageGamesNav.languageCode && (
                          <>
                            <li aria-hidden="true">
                              <ChevronRight className="h-3.5 w-3.5 text-student-sidebar-muted" />
                            </li>
                            <li>
                              {languageGamesNav.gameTitle ? (
                                <button
                                  type="button"
                                  onClick={() => setLanguageGamesExitNonce((n) => n + 1)}
                                  className="cursor-pointer font-medium text-student-sidebar-muted transition-colors hover:text-student-soft hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                                >
                                  {formatGameLanguageLabel(languageGamesNav.languageCode)}
                                </button>
                              ) : (
                                <span className="truncate text-base font-bold text-student-sidebar-ink" aria-current="page">
                                  {formatGameLanguageLabel(languageGamesNav.languageCode)}
                                </span>
                              )}
                            </li>
                          </>
                        )}
                        {section === 'language-games' && languageGamesNav.gameTitle && (
                          <>
                            <li aria-hidden="true">
                              <ChevronRight className="h-3.5 w-3.5 text-student-sidebar-muted" />
                            </li>
                            <li>
                              <span className="truncate text-base font-bold text-student-sidebar-ink" aria-current="page">
                                {languageGamesNav.gameTitle}
                              </span>
                            </li>
                          </>
                        )}
                      </ol>
                    </nav>
                    <p className="hidden truncate text-xs text-student-sidebar-muted sm:block">
                      {seatText ?? 'Registering…'}
                      {snapshot?.liveClass ? ` · ${snapshot.liveClass.title} (${snapshot.liveClass.teacherName})` : ''}
                    </p>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {remoteControlActive && snapshot?.monitoringIndicator && (
              <span className="flex items-center gap-1.5 rounded-pill bg-destructive px-3 py-1 text-xs font-medium text-destructive-foreground">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-destructive-foreground" />
                <span className="hidden sm:inline">Instructor has taken control</span>
                <span className="sm:hidden">Controlled</span>
              </span>
            )}
            {presentingRoom && (
              <span className="flex items-center gap-1.5 rounded-pill bg-status-online px-3 py-1 text-xs font-medium text-white">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                <span className="hidden md:inline">
                  Your screen is being shared with the class{presenterMic ? ' · mic is on' : ''}
                </span>
                <span className="md:hidden">Sharing screen</span>
              </span>
            )}
            {snapshot?.activity && (
              <span className="hidden rounded-pill border border-white/10 bg-student-sidebar-active px-2.5 py-1 text-xs font-semibold text-student-soft md:inline-flex">
                {snapshot.activity.type}
              </span>
            )}

            <button
              type="button"
              onClick={() => void toggleMic()}
              disabled={snapshot?.activity?.type === ActivityType.ROUND_TABLE}
              title={
                snapshot?.activity?.type === ActivityType.ROUND_TABLE
                  ? 'Your microphone follows the discussion floor'
                  : undefined
              }
              className={cn(
                'inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-control px-3 py-1.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:text-sm',
                micOn
                  ? 'bg-destructive text-destructive-foreground'
                  : 'border border-white/15 bg-white/[0.06] text-student-sidebar-ink hover:bg-student-sidebar-hover hover:text-white',
              )}
            >
              {micOn ? <Mic className="h-3.5 w-3.5" /> : <MicOff className="h-3.5 w-3.5" />}
              <span>
                {snapshot?.activity?.type === ActivityType.ROUND_TABLE
                  ? 'Mic: by floor'
                  : micOn
                    ? 'Mute Mic'
                    : 'Unmute Mic'}
              </span>
            </button>

            {student && (
              <>
                {/* Honest Notifications Bell (assignments & teacher feedback only) */}
                <div ref={bellRef} className="relative">
                  <button
                    type="button"
                    aria-label={
                      unseenNotifications > 0
                        ? `Notifications (${unseenNotifications} unread)`
                        : 'Notifications'
                    }
                    aria-expanded={bellOpen}
                    onClick={() => {
                      setBellOpen((prev) => {
                        const next = !prev;
                        if (next) markNotificationsSeen();
                        return next;
                      });
                    }}
                    className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-student-sidebar-ink transition-colors hover:bg-student-sidebar-hover hover:text-student-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    <Bell className="h-4 w-4" />
                    {unseenNotifications > 0 && (
                      <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-white">
                        {unseenNotifications > 9 ? '9+' : unseenNotifications}
                      </span>
                    )}
                  </button>

                  {bellOpen && (
                    <div
                      role="region"
                      aria-label="Assignment notifications"
                      className="absolute right-0 top-full z-50 mt-2 w-[min(22rem,calc(100vw-1.5rem))] rounded-card border border-student-border bg-student-card p-3 text-student-ink shadow-card"
                    >
                      <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-student-border pb-2">
                        <div>
                          <p className="text-sm font-bold text-student-ink">Notifications</p>
                          <p className="text-[11px] text-student-muted">
                            {pendingAssignments > 0
                              ? `${pendingAssignments} pending assignment${pendingAssignments === 1 ? '' : 's'}`
                              : 'Teacher assignments & graded feedback'}
                          </p>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setBellOpen(false);
                            setSection('assignments');
                          }}
                          className="h-7 px-2 text-xs text-student-primary hover:bg-student-soft"
                        >
                          View all
                        </Button>
                      </div>

                      {sortedNotifications.length === 0 ? (
                        <p className="py-4 text-center text-xs text-student-muted">
                          No teacher assignments or marked feedback yet.
                        </p>
                      ) : (
                        <div className="flex max-h-80 flex-col gap-2 overflow-y-auto pr-0.5">
                          {sortedNotifications.slice(0, 8).map((row) => (
                            <AssignmentNotificationRow
                              key={row.assignment.id}
                              row={row}
                              variant="emerald"
                              onSelect={() => {
                                setBellOpen(false);
                                setSection('assignments');
                                setOpenRequest({ assignmentId: row.assignment.id, nonce: Date.now() });
                              }}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Profile Dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      aria-label="Student account menu"
                      className="flex cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] py-1 pl-1 pr-2.5 text-left transition-colors hover:bg-student-sidebar-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-student-primary border border-white/15 text-xs font-bold text-white">
                        {initials(student.fullName)}
                      </span>
                      <span className="hidden max-w-[130px] truncate text-xs font-semibold text-student-sidebar-ink sm:inline">
                        {student.fullName}
                      </span>
                      <ChevronDown className="h-3.5 w-3.5 text-student-sidebar-muted" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="w-56 !border-student-border !bg-student-card !text-student-ink shadow-card"
                  >
                    <DropdownMenuLabel className="!text-student-muted">
                      <div className="truncate font-semibold normal-case text-xs text-student-ink">{student.fullName}</div>
                      <div className="truncate font-normal normal-case text-[11px] text-student-muted">
                        {seatText ?? 'Student Workstation'}
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator className="!bg-student-border" />
                    <DropdownMenuItem
                      onClick={() => setSection('progress')}
                      className="text-student-ink hover:!bg-student-soft hover:!text-student-primary focus:!bg-student-soft focus:!text-student-primary"
                    >
                      <BarChart3 className="h-3.5 w-3.5" />
                      My Progress
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => setSection('achievements')}
                      className="text-student-ink hover:!bg-student-soft hover:!text-student-primary focus:!bg-student-soft focus:!text-student-primary"
                    >
                      <Award className="h-3.5 w-3.5" />
                      Achievements &amp; Streak
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => setSection('settings')}
                      className="text-student-ink hover:!bg-student-soft hover:!text-student-primary focus:!bg-student-soft focus:!text-student-primary"
                    >
                      <Settings className="h-3.5 w-3.5" />
                      Settings
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => setHelpOpen(true)}
                      className="text-student-ink hover:!bg-student-soft hover:!text-student-primary focus:!bg-student-soft focus:!text-student-primary"
                    >
                      <HelpCircle className="h-3.5 w-3.5" />
                      Help &amp; Support
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="!bg-student-border" />
                    <DropdownMenuItem
                      disabled={signingOut}
                      onClick={() => void signOut()}
                      className="text-destructive hover:!bg-destructive/10 hover:!text-destructive focus:!bg-destructive/10 focus:!text-destructive"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      {signingOut ? 'Signing out…' : 'Sign Out'}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            )}
          </div>
        </header>
        )}

        {!desktopMode && student && (
          <StudentDrawer
            open={drawerOpen}
            onOpenChange={setDrawerOpen}
            section={section}
            onSelect={navigateSection}
            student={student}
            seatText={seatText}
            inLiveClass={!!snapshot?.liveClass}
            pendingAssignments={pendingAssignments}
            onOpenDictionary={() => useDictionaryStore.getState().setOpen(true)}
            onOpenHelp={() => setHelpOpen(true)}
            onSignOut={() => void signOut()}
            signingOut={signingOut}
          />
        )}

        {!desktopMode && toast && (
          <div
            role="status"
            className={`mx-4 mt-4 rounded-control px-4 py-2 text-sm sm:mx-6 ${
              toast.severity === 'warning' ? 'bg-status-pending text-white' : 'bg-status-info text-white'
            }`}
          >
            {toast.text}
          </div>
        )}

        {/* Row below the header: the main scroll area plus the docked
            dictionary panel (spec §6.3 — a side panel, not a modal, so it
            sits beside this content rather than over it). `min-h-0` lets
            <main>'s own overflow-y-auto actually take effect inside a flex
            child, which a flex item's default min-height:auto would otherwise
            prevent. */}
        <div
          id={desktopMode ? 'sd-main-content' : undefined}
          tabIndex={desktopMode ? -1 : undefined}
          className={desktopMode ? 'sd-content' : 'flex flex-1 min-h-0'}
        >
          <main className={desktopMode ? 'w-full' : 'flex flex-1 min-w-0 flex-col items-center gap-4 overflow-y-auto p-4 sm:p-6'}>
        {/* The live/class view. ALWAYS mounted (only hidden) — LiveKit
            attaches broadcast/remote-control tracks to the containers in
            here regardless of sign-in state or which section is showing, and
            hiding them was the exact regression router.tsx's doc comment
            records for gating /student itself. Everything conditional inside
            keeps a fixed slot, so screenShareContainerRef's <div> is never
            unmounted or re-parented and panes attached before a re-render
            never get orphaned. */}
        <section
          data-section="class"
          className={`${
            desktopMode && student && (snapshot?.liveClass || snapshot?.activity || screenShareCount > 0)
              ? 'sd-card sd-live-screen w-full'
              : 'flex w-full flex-col items-center gap-4'
          } ${classVisible ? '' : 'hidden'}`}
        >
          {desktopMode && student && (snapshot?.liveClass || snapshot?.activity || screenShareCount > 0) && (
            <div className="sd-panel-top">
              <span className="sd-meta">
                <span className="sd-dot" aria-hidden="true" />
                <span>{snapshot?.liveClass ? 'Class in progress' : 'Live activity in progress'}</span>
              </span>
              {snapshot?.liveClass?.teacherName && (
                <span className="text-[var(--sd-label)] text-[var(--sd-muted)]">{snapshot.liveClass.teacherName}</span>
              )}
            </div>
          )}

          {desktopMode && audioBlocked && (
            <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-[#c88630]/40 bg-[#fcf1df] px-4 py-2.5 text-sm text-[#6b4116]">
              <span>Click to enable classroom audio playback on this station.</span>
              <button
                type="button"
                className="sd-btn sd-primary !min-h-8 !py-1.5 !px-3"
                onClick={() => {
                  roomsRef.current.forEach((client) => void client.room.startAudio());
                  setAudioBlocked(false);
                }}
              >
                Enable audio
              </button>
            </div>
          )}

          {/* Sign-in never asks for a class, so a seat with no live class
              yet attaches to the teacher's one here. Gated on a real
              snapshot so it doesn't flash before the first push arrives. */}
          {!desktopMode && student && snapshot && !snapshot.liveClass && <JoinLiveClassCard stationToken={stationToken} />}
          {desktopMode && student && snapshot && !snapshot.liveClass && !snapshot.activity && screenShareCount === 0 && (
            !stationConnected ? (
              <section className="sd-card sd-list w-full">
                <div className="sd-info">
                  <WifiOff className="sd-icon" />
                  <div>
                    <h2>Connection lost</h2>
                    <p>Reconnect to the lab server to join your teacher’s live class.</p>
                  </div>
                </div>
                <div className="sd-modal-actions !justify-start">
                  <button
                    type="button"
                    className="sd-btn sd-primary"
                    onClick={() => controlRef.current?.refreshSession()}
                  >
                    Reconnect
                  </button>
                </div>
              </section>
            ) : (
              <div className="w-full max-w-2xl">
                <JoinLiveClassCard stationToken={stationToken} />
              </div>
            )
          )}

          {!desktopMode && student && snapshot?.liveClass && (
            <div className="w-full max-w-2xl rounded-control border border-hairline bg-brand-soft px-4 py-3 text-sm">
              <span className="font-medium">You're in {snapshot.liveClass.title}</span>
              <span className="text-muted-foreground"> · {snapshot.liveClass.teacherName}</span>
            </div>
          )}

          {desktopMode && student && snapshot?.liveClass && screenShareCount === 0 && !snapshot?.activity && !heldTest && (
            <div className="sd-on-air">
              <div className="sd-teacher-avatar" aria-hidden="true">
                {getInitials(snapshot.liveClass.teacherName)}
              </div>
              <h2>{snapshot.liveClass.title}</h2>
              <p className="sd-live-sub">
                {teacherSpeaking
                  ? `${snapshot.liveClass.teacherName} is speaking`
                  : `${snapshot.liveClass.teacherName} · Waiting for audio`}
              </p>
              <div className={`sd-live-status-pill ${teacherSpeaking ? 'is-speaking' : ''}`} role="status">
                {teacherSpeaking ? <AudioLines className="sd-icon" /> : <Radio className="sd-icon" />}
                <span>
                  {!stationConnected
                    ? 'Connection interrupted'
                    : teacherSpeaking
                      ? 'Live teacher audio active'
                      : 'Connected to classroom audio'}
                </span>
              </div>
            </div>
          )}

          {/* Only for a signed-in student in a class: the language is
              stored against the USER, so an unclaimed seat has nothing to
              save it to. Absent `translation` means the server has no
              translator configured at all — the whole control hides
              rather than offering something that cannot work. */}
          {TRANSLATION_ENABLED && student && snapshot?.liveClass && translation && (
            <TranslationBar
              translation={translation}
              captions={captions}
              onSelectLanguage={(lang) => controlRef.current?.setTranslationLanguage(lang)}
            />
          )}

          <div className={desktopMode ? (screenShareCount === 0 ? 'hidden' : 'my-4 w-full max-h-[60vh]') : 'w-full max-h-[60vh]'}>
            <div
              ref={screenShareContainerRef}
              className={
                screenShareCount === 0
                  ? 'hidden'
                  : 'grid w-full gap-3 [grid-template-columns:repeat(auto-fit,minmax(280px,1fr))]'
              }
            />
            {!desktopMode && screenShareCount === 0 && student && snapshot?.liveClass && (
              <div className="flex h-48 w-full items-center justify-center rounded-control bg-black text-sm text-white/50">
                No screen is being shared right now
              </div>
            )}
          </div>
          {snapshot?.activity && identity && snapshot.groupId && snapshot.sessionId && controlRef.current && (
            <div className="w-full max-w-2xl">
              <ActivityPlayer
                control={controlRef.current}
                sessionId={snapshot.sessionId}
                groupId={snapshot.groupId}
                stationId={identity.stationId}
                role={snapshot.role}
                activity={snapshot.activity}
                lastActivityEvent={lastActivityEvent}
                interpretingRoomClient={interpretingClientRef.current}
                interpretingTracks={interpretingTracks}
                roundTable={
                  snapshot.roundTable && rtFloor
                    ? { view: snapshot.roundTable, floor: rtFloor, client: rtClient, speakers: rtSpeakers, micPermitted: rtMicPermitted, error: rtError }
                    : null
                }
              />
            </div>
          )}
          {/* SPEC-mcq-test-timed-reveal.md — rendered from `heldTest`, not
              `snapshot.activity` (see ActivityPlayer's own VOCABULARY_TEST
              case and heldTest's doc comment): this is what keeps the
              waiting/results screen up after the teacher ends the session.
              Requires a signed-in student — a launched test always needs
              one to attempt it, unlike the identity-free activities above. */}
          {student && heldTest && controlRef.current && (
            <div className="w-full max-w-2xl">
              <LiveVocabularyTest
                key={heldTest.instanceId}
                control={controlRef.current}
                timedTest={heldTest.timedTest}
                revealSignal={revealPulses[heldTest.instanceId] ?? 0}
                onDismiss={() => setHeldTest(null)}
              />
            </div>
          )}

          {desktopMode && student && (snapshot?.liveClass || snapshot?.activity || screenShareCount > 0) && (
            <div className="sd-class-actions">
              <button
                type="button"
                className={`sd-btn ${micOn ? 'sd-primary' : 'sd-secondary'}`}
                disabled={snapshot?.activity?.type === ActivityType.ROUND_TABLE}
                aria-pressed={micOn}
                onClick={() => void toggleMic()}
              >
                {micOn ? <Mic className="sd-icon" /> : <MicOff className="sd-icon" />}
                <span>{micOn ? 'Mute' : 'Unmute'}</span>
              </button>
              <button
                type="button"
                className="sd-btn sd-primary"
                onClick={() => setSection(lastLessonSection ?? 'home')}
              >
                <span>{lastLessonSection ? 'Return to lesson' : 'Return home'}</span>
                <ArrowRight className="sd-icon" />
              </button>
            </div>
          )}
        </section>

        {(!snapshot?.activity || snapshot.activity.type === ActivityType.VOCABULARY_TEST) && !student && (
          <StudentSignInScreen
            stationToken={stationToken}
            defaultSystemNumber={identity && identity.seatNo > 1 ? identity.seatNo - 1 : null}
            seatText={seatText}
            connected={stationConnected}
            onStationSessionStale={() => controlRef.current?.refreshSession()}
          />
        )}

        {student && controlRef.current && (
          // Lessons and syllabi now come from the lab server: load them before any screen that reads them.
          <LearningContentGate>
            <div data-section="home" className={paneClass('home')}>
              <StudentHome
                control={controlRef.current}
                student={student}
                liveClass={snapshot?.liveClass ?? null}
                active={section === 'home'}
                onNavigate={setSection}
                onOpenSpeakingLanguage={openSpeakingLanguage}
              />
            </div>

            <div data-section="browse-languages" className={paneClass('browse-languages')}>
              <BrowseLanguagesView
                onBack={() => setSection('home')}
                onNavigate={setSection}
                onOpenSpeakingLanguage={openSpeakingLanguage}
                onOpenGamesLanguage={openGamesLanguage}
                stationToken={stationToken}
                studentId={studentId}
              />
            </div>

            <div data-section="my-courses" className={paneClass('my-courses')}>
              <MyCoursesView
                control={controlRef.current}
                student={student}
                active={section === 'my-courses'}
                onBack={() => setSection('home')}
                onNavigate={setSection}
                onOpenCourseTrack={openCourseTrack}
              />
            </div>

            {/* The student's classes (batch code + key to join one — a student
                with no class lands on an empty state, not an error) and,
                opened, what they did in each. */}
            <div data-section="classes" className={paneClass('classes')}>
              <MyClassesSection
                control={controlRef.current}
                student={student}
                active={section === 'classes'}
                onOpenAssignments={() => setSection('assignments')}
              />
            </div>

            {/* Self-paced assessment (Ser 10) — independent of live session
                state, matching Ser 1's "self-study even when teacher not
                present". */}
            <div data-section="assignments" className={paneClass('assignments')}>
              <AssignmentsPanel control={controlRef.current} openRequest={openRequest} />
            </div>

            {/* Ser 10 English Course — the built-in skills course (pronunciation,
                rhythm, listening, reading, grammar) with its own progress page.
                Self-study like the library: no teacher or live class needed. */}
            <div data-section="course" className={paneClass('course')}>
              <EnglishCoursePanel
                control={controlRef.current}
                active={section === 'course'}
                requestedTrack={requestedCourseTrack}
              />
            </div>

            {/* Ser 1 self-study library (Phase 4) — same "teacher absent"
                posture as assignments, but browsing a teacher-curated
                StudyModule rather than a targeted Assignment. */}
            <div data-section="study" className={paneClass('study')}>
              <StudyLibraryPanel control={controlRef.current} active={section === 'study'} />
            </div>

            {/* Listening Practice workspace aggregating server course track,
                teacher listening assignments, and English Lab modules. */}
            <div data-section="listening" className={paneClass('listening')}>
              <ListeningPracticeView
                control={controlRef.current}
                active={section === 'listening'}
                onBack={() => setSection('home')}
                onNavigate={setSection}
              />
            </div>

            {/* Ser 7 self-practice: hear any word, record yourself, compare —
                plus the teacher's pronunciation exercises. Open practice like
                the study library; the graded pronunciation TEST arrives in
                Assignments instead. */}
            <div data-section="pronunciation" className={paneClass('pronunciation')}>
              <PronunciationPracticePanel control={controlRef.current} />
            </div>

            <div data-section="progress" className={paneClass('progress')}>
              <StudentProgressView
                control={controlRef.current}
                student={student}
                active={section === 'progress'}
                onBack={() => setSection('home')}
                onNavigate={setSection}
              />
            </div>

            <div data-section="achievements" className={paneClass('achievements')}>
              <StudentAchievementsView
                control={controlRef.current}
                student={student}
                active={section === 'achievements'}
                onBack={() => setSection('home')}
                onNavigate={setSection}
              />
            </div>

            <div data-section="settings" className={paneClass('settings')}>
              <StudentSettingsView
                student={student}
                seatText={seatText}
                snapshot={snapshot}
                control={controlRef.current}
                onBack={() => setSection('home')}
                onOpenHelp={() => setHelpOpen(true)}
                onSignOut={() => void signOut()}
                signingOut={signingOut}
              />
            </div>

            {/* Speaking & Pronunciation (Loecsen offline interactive UI) */}
            {section === 'speaking-pronunciation' && (
              <div
                data-section="speaking-pronunciation"
                className="flex min-h-[calc(100vh-8.5rem)] w-full max-w-[1440px] flex-1 flex-col overflow-hidden rounded-card border border-student-border bg-student-card shadow-card"
              >
                <div className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-student-sidebar-border bg-student-sidebar px-4 text-student-sidebar-ink">
                  <div className="flex min-w-0 items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setSection('home')}
                      className="border-white/15 bg-white/[0.06] text-student-sidebar-ink hover:bg-student-sidebar-hover hover:text-white"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      Back to Home
                    </Button>
                    {speakingLangKey && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setSpeakingLangKey(null)}
                        className="text-student-soft hover:bg-student-sidebar-hover hover:text-white"
                      >
                        All 54 Languages
                      </Button>
                    )}
                    <span className="truncate text-sm font-bold text-student-sidebar-ink">
                      Speaking &amp; Pronunciation
                    </span>
                  </div>
                </div>
                <iframe
                  src={
                    speakingLangKey
                      ? `./loecsen/paths.html?lang=${encodeURIComponent(speakingLangKey)}`
                      : './loecsen/index.html?v=11'
                  }
                  title="Speaking and Pronunciation"
                  className="w-full flex-1 border-0 bg-white"
                  allow="autoplay"
                />
              </div>
            )}

            {/* Interactive API-backed Language Games (sandboxed offline viewer) */}
            {section === 'language-games' && (
              <LanguageGamesPanel
                key={studentId ?? 'anon'}
                studentId={studentId}
                stationToken={stationToken}
                onBack={() => setSection('home')}
                selectedLanguage={languageGamesNav.languageCode}
                onSelectLanguage={(code) =>
                  setLanguageGamesNav({ languageCode: code, gameTitle: null })
                }
                onActiveGameChange={(game) =>
                  setLanguageGamesNav((prev) => ({
                    languageCode: prev.languageCode ?? game?.languageCode ?? null,
                    gameTitle: game?.title ?? null,
                  }))
                }
                exitGameNonce={languageGamesExitNonce}
              />
            )}

            {/* Language Lab — acquires the entire dimension of the complete page, fixed edge-to-edge, zero page scroll */}
            <div
              data-section="language-lab"
              className={`fixed inset-0 z-30 flex h-screen w-screen max-h-screen overflow-hidden bg-student-canvas ${
                section === 'language-lab' ? '' : 'hidden pointer-events-none'
              }`}
            >
              <LingoWorkspace
                student={student}
                stationToken={stationToken}
                seatText={seatText}
                desktopChrome={desktopMode ? desktopChromeProps : undefined}
                onOpenDrawer={() => setDrawerOpen(true)}
                onExit={() => setSection('home')}
                onSignOut={() => void signOut()}
                onOpenDictionary={() => useDictionaryStore.getState().setOpen(true)}
                onOpenAssignment={(assignmentId) => {
                  setSection('assignments');
                  setOpenRequest({ assignmentId, nonce: Date.now() });
                }}
                onOpenAssignments={() => setSection('assignments')}
              />
            </div>

            {/* German Lab — same full-screen workspace shell, dashboard up to folder/unit overview */}
            <div
              data-section="german-lab"
              className={`fixed inset-0 z-30 flex h-screen w-screen max-h-screen overflow-hidden bg-student-canvas ${
                section === 'german-lab' ? '' : 'hidden pointer-events-none'
              }`}
            >
              <GermanLabWorkspace
                student={student}
                seatText={seatText}
                isActive={section === 'german-lab'}
                desktopChrome={desktopMode ? desktopChromeProps : undefined}
                onOpenDrawer={() => setDrawerOpen(true)}
                onExit={() => setSection('home')}
                onSignOut={() => void signOut()}
                onOpenDictionary={() => useDictionaryStore.getState().setOpen(true)}
                onOpenAssignments={() => setSection('assignments')}
              />
            </div>
          </LearningContentGate>
        )}
          </main>
          {!desktopMode && student && controlRef.current && (
            <DictionaryPanel control={controlRef.current} dictionaryEnabled={dictionaryEnabled} />
          )}
        </div>
      </div>

      {desktopMode && student && controlRef.current && dictionaryOpen && (
        <div
          className={
            section === 'language-lab' || section === 'german-lab'
              ? 'fixed inset-y-0 right-0 z-50 flex bg-white shadow-2xl border-l border-[#dfe5e0]'
              : 'fixed inset-y-0 right-0 z-40 flex bg-white shadow-2xl border-l border-[#dfe5e0]'
          }
        >
          <DictionaryPanel control={controlRef.current} dictionaryEnabled={dictionaryEnabled} />
        </div>
      )}

      {desktopMode && student && (
        <>
          <StationDetailsDialog
            open={stationDetailsOpen}
            onClose={() => setStationDetailsOpen(false)}
            systemLabel={systemNumberLabel}
            connected={stationConnected}
            signedIn={true}
            onReconnect={() => controlRef.current?.refreshSession()}
          />
          <JoinClassDialog
            open={joinClassOpen}
            onClose={() => setJoinClassOpen(false)}
            stationToken={stationToken}
            connected={stationConnected}
            onOpenLiveClass={() => setSection('class')}
          />
          <TeacherMessageModal
            message={teacherMessage}
            liveClassTitle={snapshot?.liveClass?.title ?? null}
            hasSavedLesson={Boolean(lastLessonSection) || section === 'language-lab' || section === 'german-lab'}
            onClose={() => setTeacherMessage(null)}
            onViewLiveClass={() => setSection('class')}
          />
          <NotificationsDialog
            open={desktopNotifOpen}
            onClose={() => setDesktopNotifOpen(false)}
            items={desktopNotifications}
            onNavigate={setSection}
          />
          <AccountModal
            open={accountModalOpen}
            onClose={() => setAccountModalOpen(false)}
            studentName={student.fullName}
            serviceNumber={student.serviceNumber}
            systemLabel={systemNumberLabel}
            onNavigate={setSection}
            onSignOut={() => void signOut()}
          />
        </>
      )}

      {desktopMode && toast && (
        <div className="sd-toast" role="status" aria-live="polite">
          {toast.text}
        </div>
      )}

      {student && <SelectionLookupPopover dictionaryEnabled={dictionaryEnabled} />}
      {student && <HelpAndSupportModal isOpen={helpOpen} onClose={() => setHelpOpen(false)} />}
      <div ref={audioContainerRef} className="hidden" />
    </div>
  );
}
