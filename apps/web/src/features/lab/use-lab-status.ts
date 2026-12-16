import { useCallback, useEffect, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { create } from 'zustand';
import type { StationStatusRow } from '@lab/shared';
import { apiFetch } from '../../lib/api-client';
import { getControlSocket } from '../../lib/socket-client';
import { queryKeys } from '../../lib/query-keys';
import { useAuthStore } from '../../stores/auth-store';
import {
  computeLabStats,
  STUDENT_SEATS,
  TOTAL_SEATS,
  type LabStats,
} from './seat-states';

export { TOTAL_SEATS, STUDENT_SEATS };

export type OccupancySample = {
  x: number; // epoch ms
  online: number;
  seated: number;
};

const SAMPLE_EVERY_MS = 30_000;
const MAX_SAMPLES = 120; // one hour at 30s
const HISTORY_KEY = 'lab.occupancy.history';

function loadHistory(): OccupancySample[] {
  try {
    const raw = sessionStorage.getItem(HISTORY_KEY);
    const parsed = raw ? (JSON.parse(raw) as OccupancySample[]) : [];
    const cutoff = Date.now() - MAX_SAMPLES * SAMPLE_EVERY_MS;
    return Array.isArray(parsed)
      ? parsed
          .filter((s) => typeof s?.x === 'number' && s.x >= cutoff)
          .map((s) => ({
            x: s.x,
            online: Math.max(0, Math.min(TOTAL_SEATS, Number(s.online) || 0)),
            seated: Math.max(0, Math.min(STUDENT_SEATS, Number(s.seated) || 0)),
          }))
      : [];
  } catch {
    return [];
  }
}

/**
 * Rolling occupancy history for the overview's line chart. Sampled in the
 * browser from the live registered-station feed while Lab control / Class
 * control is open, and persisted in sessionStorage across reloads/navigation.
 * Never fabricates missing periods.
 */
const useOccupancyHistory = create<{ samples: OccupancySample[]; push: (s: OccupancySample) => void }>((set) => ({
  samples: loadHistory(),
  push: (sample) =>
    set((state) => {
      const clamped: OccupancySample = {
        x: sample.x,
        online: Math.max(0, Math.min(TOTAL_SEATS, sample.online)),
        seated: Math.max(0, Math.min(STUDENT_SEATS, sample.seated)),
      };
      const last = state.samples[state.samples.length - 1];
      const base = last && clamped.x - last.x < SAMPLE_EVERY_MS / 2 ? state.samples.slice(0, -1) : state.samples;
      const samples = [...base, clamped].slice(-MAX_SAMPLES);
      try {
        sessionStorage.setItem(HISTORY_KEY, JSON.stringify(samples));
      } catch {
        // Storage unavailable — history lives in memory for this session.
      }
      return { samples };
    }),
}));

interface LabBoardState {
  rows: Map<string, StationStatusRow>;
  hasSnapshot: boolean;
  socketError: boolean;
  socketConnected: boolean;
  setFull: (list: StationStatusRow[]) => void;
  applyDelta: (patch: Partial<StationStatusRow> & { stationId: string }) => boolean;
  setSocketState: (connected: boolean, error: boolean) => void;
}

const useLabBoardStore = create<LabBoardState>((set, get) => ({
  rows: new Map(),
  hasSnapshot: false,
  socketError: false,
  socketConnected: false,
  setFull: (list) =>
    set({
      rows: new Map(list.map((r) => [r.stationId, r])),
      hasSnapshot: true,
    }),
  applyDelta: (patch) => {
    const existing = get().rows.get(patch.stationId);
    if (!existing) return false;
    set((state) => {
      const next = new Map(state.rows);
      next.set(patch.stationId, { ...existing, ...patch });
      return { rows: next };
    });
    return true;
  },
  setSocketState: (connected, error) => set({ socketConnected: connected, socketError: error }),
}));

let activeSubscribers = 0;
let socketCleanup: (() => void) | null = null;
let samplerTimer: number | null = null;

function pushCurrentSample(): void {
  const { hasSnapshot, socketError, rows } = useLabBoardStore.getState();
  if (!hasSnapshot || socketError) return;
  const stats = computeLabStats(Array.from(rows.values()));
  useOccupancyHistory.getState().push({
    x: Date.now(),
    online: stats.onlineCount,
    seated: stats.seatedCount,
  });
}

function retainSharedSocket(onUnknownDelta: () => void): () => void {
  activeSubscribers += 1;
  if (activeSubscribers === 1) {
    const socket = getControlSocket();
    useLabBoardStore.getState().setSocketState(socket.connected, false);

    const onFull = (list: StationStatusRow[]) => {
      const role = useAuthStore.getState().user?.role;
      const store = useLabBoardStore.getState();
      if (role === 'ADMIN') {
        // Backend emits unmerged DB rows to ADMIN on socket connect; rely on
        // merged /control/status-board so offline stations do not show stale READY status.
        store.setSocketState(true, false);
        onUnknownDelta();
        return;
      }
      store.setFull(list);
      store.setSocketState(true, false);
    };
    const onDelta = (patch: Partial<StationStatusRow> & { stationId: string }) => {
      const applied = useLabBoardStore.getState().applyDelta(patch);
      if (!applied) onUnknownDelta();
    };
    const onConnect = () => useLabBoardStore.getState().setSocketState(true, false);
    const onDisconnect = () => useLabBoardStore.getState().setSocketState(false, true);
    const onConnectError = () => useLabBoardStore.getState().setSocketState(false, true);

    socket.on('lab:status', onFull);
    socket.on('lab:status:delta', onDelta);
    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('connect_error', onConnectError);

    samplerTimer = window.setInterval(pushCurrentSample, SAMPLE_EVERY_MS);

    socketCleanup = () => {
      socket.off('lab:status', onFull);
      socket.off('lab:status:delta', onDelta);
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('connect_error', onConnectError);
      if (samplerTimer !== null) {
        window.clearInterval(samplerTimer);
        samplerTimer = null;
      }
    };
  }

  return () => {
    activeSubscribers = Math.max(0, activeSubscribers - 1);
    if (activeSubscribers === 0 && socketCleanup) {
      socketCleanup();
      socketCleanup = null;
    }
  };
}

export interface UseLabStatusResult extends LabStats {
  rows: Map<string, StationStatusRow>;
  stations: StationStatusRow[];
  history: OccupancySample[];
  isLoading: boolean;
  isError: boolean;
  socketError: boolean;
  socketConnected: boolean;
  connectionLost: boolean;
  refetch: () => Promise<unknown>;
  reconnect: () => Promise<void>;
}

/**
 * Shared live station board: REST snapshot (refetched every 10s via TanStack
 * Query, deduplicated across callers) + single ref-counted `/control` socket
 * subscription + unified 41-station / 40-student counting logic.
 */
export function useLabStatus(): UseLabStatusResult {
  const queryClient = useQueryClient();
  const accessToken = useAuthStore((s) => s.accessToken);
  const rows = useLabBoardStore((s) => s.rows);
  const hasSnapshot = useLabBoardStore((s) => s.hasSnapshot);
  const socketError = useLabBoardStore((s) => s.socketError);
  const socketConnected = useLabBoardStore((s) => s.socketConnected);
  const setFull = useLabBoardStore((s) => s.setFull);
  const history = useOccupancyHistory((s) => s.samples);

  const { data: initial, refetch, isError, isLoading } = useQuery({
    queryKey: queryKeys.stationsStatusBoard,
    queryFn: () => apiFetch<StationStatusRow[]>('/control/status-board'),
    refetchInterval: 10_000,
    enabled: Boolean(accessToken),
  });

  useEffect(() => {
    if (initial) {
      setFull(initial);
    }
  }, [initial, setFull]);

  useEffect(() => {
    if (!accessToken) return;
    return retainSharedSocket(() => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.stationsStatusBoard });
    });
  }, [accessToken, queryClient]);

  const connectionLost = isError || socketError;

  const derived = useMemo(() => {
    const stations = Array.from(rows.values());
    const stats = computeLabStats(stations, { connectionLost });
    return { stations, ...stats };
  }, [rows, connectionLost]);

  // Record an immediate sample whenever live registered counts change.
  const { onlineCount, seatedCount } = derived;
  useEffect(() => {
    if (!hasSnapshot || connectionLost) return;
    useOccupancyHistory.getState().push({
      x: Date.now(),
      online: onlineCount,
      seated: seatedCount,
    });
  }, [hasSnapshot, connectionLost, onlineCount, seatedCount]);

  const reconnect = useCallback(async () => {
    const socket = getControlSocket();
    socket.auth = { token: useAuthStore.getState().accessToken };
    if (!socket.connected) {
      socket.connect();
    }
    await Promise.all([
      refetch(),
      queryClient.invalidateQueries({ queryKey: ['classroom', 'current'] }),
    ]);
  }, [queryClient, refetch]);

  return {
    rows,
    refetch,
    reconnect,
    history,
    isLoading,
    isError,
    socketError,
    socketConnected,
    connectionLost,
    ...derived,
  };
}
