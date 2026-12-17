import { useEffect } from 'react';
import { getRuntimeConfig } from '../../lib/runtime-config';

export const STATION_SYSTEM_MIN = 1;
export const STATION_SYSTEM_MAX = 40;
export const DESKTOP_SCALE_OPTIONS = [1, 1.14, 1.28] as const;
export type DesktopReadingScale = (typeof DESKTOP_SCALE_OPTIONS)[number];

/**
 * The redesigned student desktop shell runs strictly inside the Electron desktop
 * application (`platform === 'desktop'`), never in browser sessions or staff views.
 */
export function isStudentDesktop(): boolean {
  if (typeof window === 'undefined') return false;
  return getRuntimeConfig().platform === 'desktop';
}

/**
 * Mirrors TeacherLayout's `useStaffPortalTheme`: marks `<html>` while the
 * desktop student shell is mounted so body background and portal dialogs match
 * `#f5f6f3` without leaking into Teacher, Admin, Web Student, Login or Splash.
 */
export function useStudentDesktopTheme(enabled: boolean): void {
  useEffect(() => {
    if (!enabled || typeof document === 'undefined') return;
    const root = document.documentElement;
    root.classList.add('student-desktop-active');
    return () => {
      root.classList.remove('student-desktop-active');
    };
  }, [enabled]);
}

export function getFirstName(fullName?: string | null): string {
  const trimmed = fullName?.trim();
  if (!trimmed) return 'Student';
  return trimmed.split(/\s+/)[0] || 'Student';
}

export function getInitials(name?: string | null): string {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ''}${parts[parts.length - 1]![0] ?? ''}`.toUpperCase();
}

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    if (typeof localStorage === 'undefined') return fallback;
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore storage limits or private mode */
  }
}

export interface DesktopNoteEntry {
  id: string;
  text: string;
  createdAt: string;
  contextLabel?: string;
}

export function readDesktopNotes(studentId: string, lessonKey: string): DesktopNoteEntry[] {
  const list = safeReadJson<unknown[]>(`lab.desktop_notes_${studentId}_${lessonKey}`, []);
  if (!Array.isArray(list)) return [];
  return list.filter(
    (item): item is DesktopNoteEntry =>
      Boolean(item) &&
      typeof item === 'object' &&
      typeof (item as DesktopNoteEntry).id === 'string' &&
      typeof (item as DesktopNoteEntry).text === 'string',
  );
}

export function writeDesktopNotes(studentId: string, lessonKey: string, notes: DesktopNoteEntry[]): void {
  safeWriteJson(`lab.desktop_notes_${studentId}_${lessonKey}`, notes.slice(0, 100));
}

export function readDesktopReadingPassage(studentId: string, storyId: string): number {
  const val = safeReadJson<number | null>(`lab.desktop_passage_${studentId}_${storyId}`, 0);
  return typeof val === 'number' && Number.isInteger(val) && val >= 0 ? val : 0;
}

export function writeDesktopReadingPassage(studentId: string, storyId: string, passageIdx: number): void {
  safeWriteJson(`lab.desktop_passage_${studentId}_${storyId}`, Math.max(0, Math.floor(passageIdx)));
}

export function readDesktopTextScale(studentId: string): DesktopReadingScale {
  const val = safeReadJson<number | null>(`lab.desktop_text_scale_${studentId}`, 1);
  return DESKTOP_SCALE_OPTIONS.includes(val as DesktopReadingScale) ? (val as DesktopReadingScale) : 1;
}

export function writeDesktopTextScale(studentId: string, scale: DesktopReadingScale): void {
  safeWriteJson(`lab.desktop_text_scale_${studentId}`, scale);
}

export function readDesktopGermanExplored(studentId: string): string[] {
  const raw = safeReadJson<unknown[]>(`lab.desktop_de_alphabet_${studentId}`, []);
  return Array.isArray(raw) ? raw.filter((v): v is string => typeof v === 'string') : [];
}

export function writeDesktopGermanExplored(studentId: string, keys: string[]): void {
  safeWriteJson(`lab.desktop_de_alphabet_${studentId}`, Array.from(new Set(keys)));
}

export function readDesktopSidebarCollapsed(): boolean {
  return safeReadJson<boolean>('lab.desktop_sidebar_collapsed', false);
}

export function writeDesktopSidebarCollapsed(collapsed: boolean): void {
  safeWriteJson('lab.desktop_sidebar_collapsed', collapsed);
}
