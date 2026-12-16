import type { StationStatusRow } from '@lab/shared';
import { describe, expect, it } from 'vitest';
import {
  classifyStudentSeat,
  computeLabStats,
  countSeatStates,
  deriveTeacherAvailability,
  formatSeatDisplay,
  STUDENT_SEATS,
  TOTAL_SEATS,
} from './seat-states';

function makeStation(overrides: Partial<StationStatusRow> & { stationId: string }): StationStatusRow {
  return {
    seatNo: null,
    hostname: `PC-${overrides.stationId}`,
    lifecycle: 'READY',
    appVersion: '0.1.0',
    osBuild: 'win32',
    ip: '192.168.1.10',
    lastSeenAt: Date.now(),
    sessionId: null,
    groupId: null,
    activityType: null,
    lock: null,
    mic: false,
    screenSharing: false,
    monitored: false,
    currentUser: null,
    liveClass: null,
    ...overrides,
  };
}

describe('Lab station & seat counting (single source of truth)', () => {
  it('separates 3 registered online stations from 17 connected unassigned devices', () => {
    const stations: StationStatusRow[] = [
      // Teacher Host T (seatNo 1) + 2 student stations (seats 01 & 02 -> seatNo 2 & 3)
      makeStation({ stationId: 'teacher', seatNo: 1, hostname: 'LAB-HOST', lifecycle: 'READY' }),
      makeStation({ stationId: 'stu-1', seatNo: 2, hostname: 'LAB-PC-01', lifecycle: 'READY' }),
      makeStation({ stationId: 'stu-2', seatNo: 3, hostname: 'LAB-PC-02', lifecycle: 'READY' }),
      // 17 connected unassigned devices (seatNo: null)
      ...Array.from({ length: 17 }, (_, i) =>
        makeStation({ stationId: `unassigned-${i + 1}`, seatNo: null, hostname: `PC-${101 + i}`, lifecycle: 'READY' }),
      ),
    ];

    const stats = computeLabStats(stations);

    expect(stats.totalConnectedDevices).toBe(20);
    expect(stats.onlineCount).toBe(3); // ONLY registered online stations (T + 01 + 02)
    expect(stats.seatedCount).toBe(0); // Unassigned devices & empty ready seats are NOT occupied
    expect(stats.connectedUnassignedCount).toBe(17);
    expect(stats.disconnectedUnassignedCount).toBe(0);
    expect(stats.registeredOfflineCount).toBe(0);
    expect(stats.unregisteredStudentCount).toBe(38);
    expect(stats.unregisteredPositionCount).toBe(38);
    expect(stats.teacher.status).toBe('online');
    expect(stats.teacher.label).toBe('Teacher online');
    expect(stats.studentStateCounts.ready).toBe(2);
    expect(stats.studentStateCounts.vacant).toBe(38);
  });

  it('caps registered online at 41 and student occupied at 40 even with many unassigned devices', () => {
    const stations: StationStatusRow[] = [
      makeStation({ stationId: 'teacher', seatNo: 1, lifecycle: 'READY' }),
      ...Array.from({ length: STUDENT_SEATS }, (_, i) =>
        makeStation({
          stationId: `s-${i + 1}`,
          seatNo: i + 2,
          lifecycle: 'READY',
          currentUser: { id: `u-${i + 1}`, serviceNumber: `SRV-${i + 1}`, fullName: `Student ${i + 1}` },
        }),
      ),
      ...Array.from({ length: 10 }, (_, i) =>
        makeStation({
          stationId: `extra-${i + 1}`,
          seatNo: null,
          lifecycle: i < 6 ? 'READY' : 'OFFLINE',
          currentUser: i === 0 ? { id: 'stray', serviceNumber: 'SRV-X', fullName: 'Stray' } : null,
        }),
      ),
    ];

    const stats = computeLabStats(stations);

    expect(stats.onlineCount).toBe(TOTAL_SEATS);
    expect(stats.seatedCount).toBe(STUDENT_SEATS);
    expect(stats.connectedUnassignedCount).toBe(6);
    expect(stats.disconnectedUnassignedCount).toBe(4);
    expect(stats.totalConnectedDevices).toBe(47);
    expect(stats.unregisteredStudentCount).toBe(0);
    expect(stats.unregisteredPositionCount).toBe(0);
  });

  it('derives teacher availability from actual seat 1 station without hardcoding', () => {
    expect(deriveTeacherAvailability(undefined, false).status).toBe('unregistered');
    expect(deriveTeacherAvailability(undefined, true).status).toBe('unknown');

    const offlineTeacher = makeStation({ stationId: 't', seatNo: 1, lifecycle: 'OFFLINE' });
    expect(deriveTeacherAvailability(offlineTeacher, false)).toMatchObject({
      status: 'offline',
      online: false,
      label: 'Teacher offline',
    });

    const lockedTeacher = makeStation({
      stationId: 't',
      seatNo: 1,
      lifecycle: 'LOCKED',
      lock: { screen: true, input: true },
    });
    expect(deriveTeacherAvailability(lockedTeacher, false)).toMatchObject({
      status: 'locked',
      online: true,
      label: 'Teacher locked',
    });

    const errTeacher = makeStation({ stationId: 't', seatNo: 1, lifecycle: 'ERROR' });
    expect(deriveTeacherAvailability(errTeacher, false)).toMatchObject({
      status: 'error',
      online: false,
      label: 'Teacher error',
    });
  });

  it('tracks locked, joining, error, offline, ready, occupied, and unknown student states accurately', () => {
    const stations: StationStatusRow[] = [
      makeStation({ stationId: 't', seatNo: 1, lifecycle: 'READY' }),
      makeStation({
        stationId: 's1',
        seatNo: 2,
        lifecycle: 'READY',
        currentUser: { id: 'u1', serviceNumber: 'S001', fullName: 'Ananya Rao' },
      }),
      makeStation({ stationId: 's2', seatNo: 3, lifecycle: 'READY' }),
      makeStation({
        stationId: 's3',
        seatNo: 4,
        lifecycle: 'LOCKED',
        lock: { screen: true, input: true },
        currentUser: { id: 'u3', serviceNumber: 'S003', fullName: 'Kabir Singh' },
      }),
      makeStation({ stationId: 's4', seatNo: 5, lifecycle: 'JOINING' }),
      makeStation({ stationId: 's5', seatNo: 6, lifecycle: 'ERROR' }),
      makeStation({
        stationId: 's6',
        seatNo: 7,
        lifecycle: 'OFFLINE',
        // Stale DB claim while station is offline must NOT count as occupied
        currentUser: { id: 'u6', serviceNumber: 'S006', fullName: 'Offline User' },
      }),
      // Unassigned locked/error devices must NOT inflate registered locked/error/online metrics
      makeStation({ stationId: 'u1', seatNo: null, lifecycle: 'LOCKED', lock: { screen: true, input: true } }),
      makeStation({ stationId: 'u2', seatNo: null, lifecycle: 'ERROR' }),
    ];

    const stats = computeLabStats(stations);
    expect(stats.seatedCount).toBe(2); // s1 + s3 (online + seated); NOT s6 (offline)
    expect(stats.lockedCount).toBe(1);
    expect(stats.errorCount).toBe(1);
    expect(stats.registeredOfflineCount).toBe(1);
    expect(stats.onlineCount).toBe(6); // t + s1 + s2 + s3 + s4 + s5
    expect(stats.connectedUnassignedCount).toBe(2);
    expect(stats.studentStateCounts).toEqual({
      occupied: 1,
      ready: 1,
      locked: 1,
      joining: 1,
      error: 1,
      offline: 1,
      vacant: 34,
      unknown: 0,
    });

    const lostStats = computeLabStats(stations, { connectionLost: true });
    expect(lostStats.teacher.status).toBe('unknown');
    expect(lostStats.studentStateCounts.unknown).toBe(40);
    expect(classifyStudentSeat(stations[1], true)).toBe('unknown');
  });

  it('preserves internal seat mapping T=1 and 01..40=2..41 and countSeatStates matches registered seats', () => {
    expect(formatSeatDisplay(1)).toBe('T');
    expect(formatSeatDisplay(2)).toBe('01');
    expect(formatSeatDisplay(41)).toBe('40');
    expect(formatSeatDisplay(null)).toBe('?');

    const stations: StationStatusRow[] = [
      makeStation({ stationId: 't', seatNo: 1, lifecycle: 'READY' }),
      makeStation({
        stationId: 's1',
        seatNo: 2,
        lifecycle: 'READY',
        currentUser: { id: 'u1', serviceNumber: 'S001', fullName: 'Ananya Rao' },
      }),
      makeStation({ stationId: 'u1', seatNo: null, lifecycle: 'READY' }),
    ];
    const counts = countSeatStates(stations, TOTAL_SEATS);
    expect(counts.find((c) => c.key === 'ACTIVE')?.count).toBe(1);
    expect(counts.find((c) => c.key === 'READY')?.count).toBe(1);
    expect(counts.find((c) => c.key === 'NONE')?.count).toBe(39);
  });
});
