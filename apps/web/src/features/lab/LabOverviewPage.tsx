import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Check, ChevronDown, CircleAlert, CircleCheck, CloudOff, WifiOff } from 'lucide-react';
import { classroomApi } from '../../lib/classroom-api';
import { gradebookApi, type AttemptRow } from '../../lib/gradebook-api';
import { stationsApi } from '../../lib/stations-api';
import { queryKeys } from '../../lib/query-keys';
import { useAuthStore } from '../../stores/auth-store';
import { useLabConnectionDrawerStore } from '../../app/TeacherLayout';
import { cn } from '@/lib/utils';
import { STUDENT_SEATS, TOTAL_SEATS, useLabStatus } from './use-lab-status';
import {
  activityCategoryLabel,
  avatarColorClass,
  formatRelativeSubmissionTime,
  formatSubmissionDateTime,
  SCORE_PERIOD_LABELS,
  scorePercent,
  studentInitials,
  type CategoryScoreSummary,
  type ScorePeriod,
} from './gradebook-summary';
import { ClassStatusBar } from '@/components/lab/ClassStatusBar';
import { LabSeatMap } from '@/components/lab/LabSeatMap';
import { LabOccupancyChart, type OccupancyPeriodMinutes } from '@/components/lab/LabOccupancyChart';
import { LabReadiness } from '@/components/lab/LabReadiness';
import { SeatDetailsDrawer } from '@/components/lab/SeatDetailsDrawer';
import { UnassignedDevicesDrawer } from '@/components/lab/UnassignedDevicesDrawer';
import { RecentSubmissions } from '@/components/lab/RecentSubmissions';
import { AverageScores } from '@/components/lab/AverageScores';
import { DrawerDataLine, LabDrawer } from '@/components/lab/LabDrawer';

type RightPanelMode = 'overview' | OccupancyPeriodMinutes;

type ActiveDrawer =
  | { kind: 'seat'; seatNo: number }
  | { kind: 'devices' }
  | { kind: 'connection' }
  | { kind: 'submission'; attempt: AttemptRow }
  | { kind: 'category'; category: CategoryScoreSummary; period: ScorePeriod }
  | null;

const TEACHER_DRAWER_LABEL: Record<string, string> = {
  online: 'Online',
  offline: 'Offline',
  locked: 'Locked',
  error: 'Connection error',
  joining: 'Joining',
  unregistered: 'Unregistered',
  unknown: 'Unknown',
};

/**
 * Lab control — approved institutional overview matching Lab-Control.html:
 * integrated ClassStatusBar, 40-seat classroom floor map (internal seats 2–41)
 * + Teacher Host T (internal seat 1), live Occupancy chart / Standby Readiness,
 * single-source-of-truth device counts, UnassignedDevicesDrawer, RecentSubmissions,
 * and AverageScores.
 */
export function LabOverviewPage() {
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === 'ADMIN';
  const lab = useLabStatus();
  const setHeaderConnectionHandler = useLabConnectionDrawerStore((s) => s.setHandler);

  const { data: currentClass, refetch: refetchClass } = useQuery({
    queryKey: ['classroom', 'current'],
    queryFn: classroomApi.current,
    refetchInterval: 15_000,
  });

  const {
    data: attempts,
    isLoading: attemptsLoading,
    isError: attemptsError,
    refetch: refetchAttempts,
  } = useQuery({
    queryKey: queryKeys.gradebookAttempts({}),
    queryFn: () => gradebookApi.listAttempts({}),
    refetchInterval: 60_000,
  });

  const classLive = currentClass?.state === 'ACTIVE';
  const [manualPeriod, setManualPeriod] = useState<RightPanelMode | null>(null);
  const [periodMenuOpen, setPeriodMenuOpen] = useState(false);
  const [drawer, setDrawer] = useState<ActiveDrawer>(null);
  const [reconnecting, setReconnecting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const periodMenuRef = useRef<HTMLDivElement>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const prevClassLiveRef = useRef<boolean | null>(null);

  // Reset manual period preference when classroom transitions between Live <-> Standby
  useEffect(() => {
    if (prevClassLiveRef.current !== null && prevClassLiveRef.current !== classLive) {
      setManualPeriod(null);
    }
    prevClassLiveRef.current = classLive;
  }, [classLive]);

  useEffect(() => {
    setHeaderConnectionHandler(() => setDrawer({ kind: 'connection' }));
    return () => setHeaderConnectionHandler(null);
  }, [setHeaderConnectionHandler]);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  useEffect(() => {
    if (!periodMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!periodMenuRef.current?.contains(e.target as Node)) setPeriodMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPeriodMenuOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [periodMenuOpen]);

  const showToast = useCallback((text: string) => {
    setToast(text);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const handleReconnect = useCallback(async () => {
    setReconnecting(true);
    try {
      await Promise.all([lab.reconnect(), refetchClass()]);
    } finally {
      setReconnecting(false);
    }
  }, [lab, refetchClass]);

  const handleAssignSeat = useCallback(
    async (stationId: string, seatNo: number) => {
      await stationsApi.assignSeat({ stationId, seatNo });
      await lab.refetch();
      const station = lab.rows.get(stationId);
      const seatName = seatNo === 1 ? 'Teacher (T)' : `Seat ${String(seatNo - 1).padStart(2, '0')}`;
      showToast(`${station?.hostname ?? 'Device'} assigned to ${seatName}`);
    },
    [lab, showToast],
  );

  const effectiveMode: RightPanelMode = manualPeriod ?? (classLive ? 30 : 'overview');
  const showReadiness = !lab.connectionLost && effectiveMode === 'overview';
  const occHeading = lab.connectionLost || effectiveMode !== 'overview' ? 'Occupancy' : 'Lab readiness';
  const periodLabel = effectiveMode === 'overview' ? 'Overview' : `Last ${effectiveMode} min`;

  const periodOptions: Array<{ value: RightPanelMode; label: string }> = [
    ...(!classLive ? [{ value: 'overview' as const, label: 'Overview' }] : []),
    { value: 15, label: 'Last 15 min' },
    { value: 30, label: 'Last 30 min' },
    { value: 60, label: 'Last 60 min' },
  ];

  const metrics = [
    {
      value: lab.connectionLost ? '—' : lab.seatedCount,
      max: STUDENT_SEATS,
      label: 'Seats occupied',
      barColor: '#14745B',
      title: 'Student seats with a signed-in student (max 40).',
    },
    {
      value: lab.connectionLost ? '—' : lab.onlineCount,
      max: TOTAL_SEATS,
      label: 'Stations online',
      barColor: '#6886B2',
      title: 'Mapped stations online including the teacher host (max 41). Unassigned devices excluded.',
    },
  ];

  const unassignedOnlineCount = lab.connectedUnassignedCount;

  return (
    <div>
      {/* Main Band: Class Status Strip + Seat Map + Occupancy / Readiness */}
      <div className="lab-surface">
        <ClassStatusBar
          currentClass={currentClass}
          connectionLost={lab.connectionLost}
          totalConnectedDevices={lab.totalConnectedDevices}
          onReconnect={() => void handleReconnect()}
          reconnecting={reconnecting}
        />

        <div className="lab-split">
          <LabSeatMap
            bySeat={lab.bySeat}
            teacher={lab.teacher}
            connectionLost={lab.connectionLost}
            studentStateCounts={lab.studentStateCounts}
            onSelectSeat={(seatNo) => setDrawer({ kind: 'seat', seatNo })}
          />

          <section className="lab-split-pane" aria-labelledby="occupancy-panel-title">
            <div className="flex min-h-[32px] items-center justify-between gap-2">
              <h2
                id="occupancy-panel-title"
                className="text-[clamp(16px,1.24vw,20px)] font-[645] leading-[1.25] tracking-[-0.03em] text-[#182922] max-[650px]:text-[15px] max-[379px]:text-[14px]"
              >
                {occHeading}
              </h2>

              <div ref={periodMenuRef} className="relative">
                <button
                  type="button"
                  disabled={lab.connectionLost}
                  aria-haspopup="menu"
                  aria-expanded={periodMenuOpen}
                  onClick={() => setPeriodMenuOpen((v) => !v)}
                  className="inline-flex items-center gap-[6px] whitespace-nowrap rounded-[6px] border border-[#E3E8E4] px-[9px] py-[6px] min-[1470px]:px-[10px] text-[12px] min-[1470px]:text-[13.6px] min-[1750px]:text-[14.5px] font-[470] text-[#46594F] transition-colors duration-150 hover:bg-[#E7EEEA] hover:text-[#0B473B] disabled:cursor-default disabled:opacity-55 disabled:hover:bg-transparent disabled:hover:text-[#46594F]"
                >
                  <span>{periodLabel}</span>
                  <ChevronDown className="h-[14px] w-[14px] stroke-[1.75]" aria-hidden />
                </button>

                {periodMenuOpen && !lab.connectionLost && (
                  <div
                    role="menu"
                    aria-label="Occupancy range"
                    className="lab-menu-popover absolute right-0 top-full z-30 mt-[7px] min-w-[164px] rounded-[11px] border border-[#DAE3DD] bg-white p-[6px] text-[#182922] shadow-[0_8px_34px_rgba(8,40,27,0.1)]"
                  >
                    {periodOptions.map((opt) => (
                      <button
                        key={String(opt.value)}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setManualPeriod(opt.value);
                          setPeriodMenuOpen(false);
                        }}
                        className="flex w-full items-center gap-[10px] rounded-[6px] px-[12px] py-[9px] text-left text-[13px] transition-colors duration-150 hover:bg-[#F6F8F6]"
                      >
                        <span>{opt.label}</span>
                        {effectiveMode === opt.value && <Check className="ml-auto h-4 w-4 text-[#14745B]" aria-hidden />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Two Primary Counts */}
            <div className="mt-[clamp(12px,1.7vh,21px)] grid grid-cols-2 gap-[10px] max-[790px]:mt-[12px] max-[1000px]:grid-cols-[auto_1fr] max-[1000px]:gap-[48px] max-[650px]:gap-[26px] max-[575px]:grid-cols-2 max-[575px]:gap-[12px]">
              {metrics.map((m) => (
                <div key={m.label} title={m.title}>
                  <p className="flex items-center gap-[7px] whitespace-nowrap text-[12.5px] min-[1470px]:text-[13.6px] min-[1750px]:text-[14.5px] min-[1001px]:max-[1200px]:text-[11.5px] max-[575px]:gap-[5px] max-[575px]:text-[11px] text-[#56645E]">
                    <i className="inline-block h-[3px] w-[14px] rounded-[5px]" style={{ backgroundColor: m.barColor }} aria-hidden />
                    <span>{m.label}</span>
                  </p>
                  <div className="text-[clamp(27px,2.2vw,39px)] font-[600] leading-[1.25] tracking-[-0.045em] text-[#182922] tabular-nums">
                    {m.value}
                    <small className="ml-[4px] text-[15px] font-[450] tracking-[-0.015em] text-[#718078]">/ {m.max}</small>
                  </div>
                </div>
              ))}
            </div>

            {/* Chart, Readiness, or Connection Failure Body */}
            <div className="my-[14px] mb-[13px] flex min-h-[clamp(98px,14vh,158px)] flex-1 flex-col justify-center max-[790px]:my-[11px] max-[790px]:mb-[13px] max-[1750px]:my-[14px] min-[1750px]:my-[22px] max-[1000px]:min-h-[145px] max-[650px]:min-h-[120px]">
              {lab.connectionLost ? (
                <div className="flex min-h-[92px] flex-1 items-center justify-center gap-[10px] py-[14px] text-[13px] text-[#5B6964]">
                  <CloudOff className="h-[18px] w-[18px] shrink-0 stroke-[1.75]" aria-hidden />
                  <span>Live readings unavailable</span>
                </div>
              ) : showReadiness ? (
                <LabReadiness
                  assignedOnlineCount={lab.onlineCount}
                  connectedUnassignedCount={unassignedOnlineCount}
                  totalConnectedDevices={lab.totalConnectedDevices}
                />
              ) : (
                <LabOccupancyChart
                  history={lab.history}
                  periodMinutes={effectiveMode === 'overview' ? 30 : effectiveMode}
                />
              )}
            </div>

            {/* Bottom Attention / Readiness Banner */}
            <div className="mt-auto">
              {lab.connectionLost ? (
                <button
                  type="button"
                  onClick={() => setDrawer({ kind: 'connection' })}
                  className="flex min-h-[40px] w-full items-center gap-[8px] rounded-[7px] bg-[#FCF5E7] px-[12px] py-[9px] text-left text-[12.5px] min-[1470px]:text-[13.6px] min-[1750px]:text-[14.5px] min-[1001px]:max-[1200px]:px-[8px] min-[1001px]:max-[1200px]:text-[12px] font-[520] text-[#805118] transition-colors duration-150 hover:bg-[#FAEDD2]"
                >
                  <WifiOff className="h-4 w-4 shrink-0 stroke-[1.75]" aria-hidden />
                  <span className="flex-1 text-left">Waiting for station data</span>
                  <b className="inline-flex items-center gap-[6px] text-[12px] min-[1470px]:text-[13.6px] min-[1750px]:text-[14.5px] font-[620]">
                    Details <ArrowRight className="h-[15px] w-[15px] stroke-[1.75]" aria-hidden />
                  </b>
                </button>
              ) : unassignedOnlineCount > 0 || lab.disconnectedUnassignedCount > 0 ? (
                <button
                  type="button"
                  onClick={() => setDrawer({ kind: 'devices' })}
                  className="flex min-h-[40px] w-full items-center gap-[8px] rounded-[7px] bg-[#FCF5E7] px-[12px] py-[9px] text-left text-[12.5px] min-[1470px]:text-[13.6px] min-[1750px]:text-[14.5px] min-[1001px]:max-[1200px]:px-[8px] min-[1001px]:max-[1200px]:text-[12px] font-[520] text-[#805118] transition-colors duration-150 hover:bg-[#FAEDD2]"
                >
                  <CircleAlert className="h-4 w-4 shrink-0 stroke-[1.75]" aria-hidden />
                  <span className="flex-1 text-left tabular-nums">
                    {unassignedOnlineCount > 0
                      ? showReadiness
                        ? isAdmin
                          ? 'Assign devices to seats'
                          : 'Devices awaiting assignment'
                        : `${unassignedOnlineCount} unassigned ${unassignedOnlineCount === 1 ? 'device' : 'devices'}`
                      : `${lab.disconnectedUnassignedCount} offline unassigned ${lab.disconnectedUnassignedCount === 1 ? 'device' : 'devices'}`}
                  </span>
                  <b className="inline-flex items-center gap-[6px] text-[12px] min-[1470px]:text-[13.6px] min-[1750px]:text-[14.5px] font-[620]">
                    {isAdmin ? 'Review' : 'View'} <ArrowRight className="h-[15px] w-[15px] stroke-[1.75]" aria-hidden />
                  </b>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setDrawer({ kind: 'devices' })}
                  className="flex min-h-[40px] w-full items-center gap-[8px] rounded-[7px] bg-[#F2F7F3] px-[12px] py-[9px] text-left text-[12.5px] min-[1470px]:text-[13.6px] min-[1750px]:text-[14.5px] min-[1001px]:max-[1200px]:px-[8px] min-[1001px]:max-[1200px]:text-[12px] font-[520] text-[#0B473B] transition-colors duration-150 hover:bg-[#E7F1EA]"
                >
                  <CircleCheck className="h-4 w-4 shrink-0 stroke-[1.75]" aria-hidden />
                  <span className="flex-1 text-left">All devices assigned</span>
                  <b className="inline-flex items-center gap-[6px] text-[12px] min-[1470px]:text-[13.6px] min-[1750px]:text-[14.5px] font-[620]">
                    View <ArrowRight className="h-[15px] w-[15px] stroke-[1.75]" aria-hidden />
                  </b>
                </button>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Lower Band: Recent Submissions & Average Scores */}
      <div className="lab-lower-grid">
        <RecentSubmissions
          attempts={attempts}
          isLoading={attemptsLoading}
          isError={attemptsError}
          onRetry={() => void refetchAttempts()}
          onSelectAttempt={(attempt) => setDrawer({ kind: 'submission', attempt })}
        />

        <AverageScores
          attempts={attempts}
          isLoading={attemptsLoading}
          isError={attemptsError}
          onSelectCategory={(category, period) => setDrawer({ kind: 'category', category, period })}
        />
      </div>

      {/* Seat Details Drawer */}
      <SeatDetailsDrawer
        seatNo={drawer?.kind === 'seat' ? drawer.seatNo : null}
        bySeat={lab.bySeat}
        teacher={lab.teacher}
        connectionLost={lab.connectionLost}
        activeClassTitle={classLive ? (currentClass?.title ?? null) : null}
        isAdmin={isAdmin}
        unassignedDevices={lab.unclaimed}
        onAssignDeviceToSeat={handleAssignSeat}
        onOpenConnectionDetails={() => setDrawer({ kind: 'connection' })}
        onClose={() => setDrawer(null)}
      />

      {/* Unassigned Devices Drawer */}
      <UnassignedDevicesDrawer
        open={drawer?.kind === 'devices'}
        onOpenChange={(open) => !open && setDrawer(null)}
        isAdmin={isAdmin}
        registeredOnlineCount={lab.onlineCount}
        connectedUnassigned={lab.connectedUnassigned}
        disconnectedUnassigned={lab.disconnectedUnassigned}
        totalConnectedDevices={lab.totalConnectedDevices}
        freeSeats={lab.freeSeats}
        bySeat={lab.bySeat}
        onAssignSeat={handleAssignSeat}
      />

      {/* Lab Connection Drawer */}
      <LabDrawer
        open={drawer?.kind === 'connection'}
        onOpenChange={(open) => !open && setDrawer(null)}
        title="Lab connection"
      >
        <p className="mb-[22px] text-[13px] leading-[1.7] text-[#5B6964]">
          {lab.connectionLost
            ? 'The dashboard has stopped receiving station readings. A dash means the current count is unknown.'
            : 'The teacher station and the 40 student seats are counted separately. Unassigned devices stay outside the 41 mapped positions.'}
        </p>

        <div>
          <DrawerDataLine label="Connection" value={lab.connectionLost ? 'Disconnected' : 'Connected'} />
          <DrawerDataLine label="Teacher station" value={TEACHER_DRAWER_LABEL[lab.teacher.status] ?? 'Unknown'} />
          <DrawerDataLine
            label="Mapped stations online"
            value={<span className="tabular-nums">{lab.connectionLost ? '—' : `${lab.onlineCount} / ${TOTAL_SEATS}`}</span>}
          />
          <DrawerDataLine
            label="Student seats occupied"
            value={<span className="tabular-nums">{lab.connectionLost ? '—' : `${lab.seatedCount} / ${STUDENT_SEATS}`}</span>}
          />
          <DrawerDataLine
            label="Unassigned devices online"
            value={<span className="tabular-nums">{lab.connectionLost ? '—' : lab.connectedUnassignedCount}</span>}
          />
        </div>

        <div className="mt-[25px] flex flex-wrap items-center gap-[12px]">
          {lab.connectionLost ? (
            <button
              type="button"
              disabled={reconnecting}
              onClick={() => void handleReconnect()}
              className="inline-flex min-h-[40px] items-center justify-center rounded-[8px] bg-[#0B473B] px-[16px] py-[9px] text-[13px] font-[560] text-white transition-colors duration-150 hover:bg-[#0D5D4C] disabled:opacity-55"
            >
              {reconnecting ? 'Reconnecting…' : 'Reconnect'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setDrawer({ kind: 'devices' })}
              className="inline-flex min-h-[40px] items-center justify-center rounded-[8px] bg-[#0B473B] px-[16px] py-[9px] text-[13px] font-[560] text-white transition-colors duration-150 hover:bg-[#0D5D4C]"
            >
              Review devices
            </button>
          )}
          <button
            type="button"
            onClick={() => setDrawer(null)}
            className="inline-flex min-h-[40px] items-center justify-center rounded-[8px] border border-[#D5DFD8] bg-white px-[16px] py-[9px] text-[13px] font-[560] text-[#182922] transition-colors duration-150 hover:bg-[#F4F7F5]"
          >
            Close
          </button>
        </div>
      </LabDrawer>

      {/* Submission Details Drawer */}
      <LabDrawer
        open={drawer?.kind === 'submission'}
        onOpenChange={(open) => !open && setDrawer(null)}
        title={drawer?.kind === 'submission' ? drawer.attempt.exercise.title : ''}
      >
        {drawer?.kind === 'submission' && (() => {
          const a = drawer.attempt;
          const pct = scorePercent(a);
          return (
            <>
              <div>
                <DrawerDataLine label="Student" value={a.student.fullName} />
                <DrawerDataLine
                  label="Service number"
                  value={<span className="font-mono tabular-nums">{a.student.serviceNumber}</span>}
                />
                <DrawerDataLine label="Exercise" value={activityCategoryLabel(a.exercise.type)} />
                <DrawerDataLine
                  label="Score"
                  value={
                    pct === null
                      ? 'Pending review'
                      : `${pct}%${a.scoreOverride ? ' (overridden)' : ''}`
                  }
                />
                {a.submittedAt && (
                  <DrawerDataLine
                    label="Submitted"
                    value={`${formatSubmissionDateTime(a.submittedAt)} · ${formatRelativeSubmissionTime(a.submittedAt)}`}
                  />
                )}
              </div>

              <div className="mt-[25px] flex flex-wrap items-center gap-[12px]">
                <Link
                  to="/gradebook"
                  onClick={() => setDrawer(null)}
                  className="inline-flex min-h-[40px] items-center justify-center rounded-[8px] bg-[#0B473B] px-[16px] py-[9px] text-[13px] font-[560] text-white transition-colors duration-150 hover:bg-[#0D5D4C]"
                >
                  View gradebook
                </Link>
                <button
                  type="button"
                  onClick={() => setDrawer(null)}
                  className="inline-flex min-h-[40px] items-center justify-center rounded-[8px] border border-[#D5DFD8] bg-white px-[16px] py-[9px] text-[13px] font-[560] text-[#182922] transition-colors duration-150 hover:bg-[#F4F7F5]"
                >
                  Done
                </button>
              </div>
            </>
          );
        })()}
      </LabDrawer>

      {/* Score Category Drawer */}
      <LabDrawer
        open={drawer?.kind === 'category'}
        onOpenChange={(open) => !open && setDrawer(null)}
        title={drawer?.kind === 'category' ? drawer.category.label : ''}
      >
        {drawer?.kind === 'category' && (
          <>
            <div>
              <DrawerDataLine
                label="Average score"
                value={drawer.category.average !== null ? `${drawer.category.average}%` : '—'}
              />
              <DrawerDataLine label="Scored attempts" value={drawer.category.count} />
              <DrawerDataLine label="Period" value={SCORE_PERIOD_LABELS[drawer.period]} />
            </div>

            {drawer.category.recentAttempts.length > 0 && (
              <div className="mt-[22px]">
                <h3 className="mb-[10px] text-[15px] font-[635] tracking-[-0.025em] text-[#182922]">
                  Recent submissions
                </h3>
                <div>
                  {drawer.category.recentAttempts.map((a, idx) => {
                    const pct = scorePercent(a);
                    return (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => setDrawer({ kind: 'submission', attempt: a })}
                        className={cn(
                          'grid h-[54px] w-full grid-cols-[1.4fr_0.9fr_0.5fr] items-center gap-[10px] border-t border-[#EBEEEB] text-left text-[12px] font-[440] tabular-nums transition-colors duration-150 hover:bg-[#F6F8F6]',
                          idx === 0 && 'border-t-0',
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-[7px] font-[560] text-[#182922]">
                          <span
                            className={cn(
                              'inline-grid h-[28px] w-[28px] shrink-0 place-items-center rounded-full text-[10.5px] font-semibold',
                              avatarColorClass(a.student.id),
                            )}
                            aria-hidden
                          >
                            {studentInitials(a.student.fullName)}
                          </span>
                          <span className="truncate">{a.student.fullName}</span>
                        </span>
                        <span className="truncate text-[11px] text-[#4E5E56]">{a.exercise.title}</span>
                        <span
                          className={cn(
                            'text-right font-[610]',
                            pct === null ? 'font-[480] text-[#876022]' : 'text-[#182922]',
                          )}
                        >
                          {pct === null ? 'Pending' : `${pct}%`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-[25px] flex flex-wrap items-center gap-[12px]">
              <Link
                to="/gradebook"
                onClick={() => setDrawer(null)}
                className="inline-flex min-h-[40px] items-center justify-center rounded-[8px] bg-[#0B473B] px-[16px] py-[9px] text-[13px] font-[560] text-white transition-colors duration-150 hover:bg-[#0D5D4C]"
              >
                View gradebook
              </Link>
              <button
                type="button"
                onClick={() => setDrawer(null)}
                className="inline-flex min-h-[40px] items-center justify-center rounded-[8px] border border-[#D5DFD8] bg-white px-[16px] py-[9px] text-[13px] font-[560] text-[#182922] transition-colors duration-150 hover:bg-[#F4F7F5]"
              >
                Close
              </button>
            </div>
          </>
        )}
      </LabDrawer>

      {/* Non-intrusive Status Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-[28px] left-1/2 z-50 max-w-[min(94vw,500px)] -translate-x-1/2 rounded-[7px] bg-[#102F27] px-[18px] py-[12px] text-[13px] text-white shadow-[0_8px_24px_rgba(8,40,27,0.2)]"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
