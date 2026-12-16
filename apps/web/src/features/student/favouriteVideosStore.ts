import { DATABASE_SYLLABUS_SPACES } from './content/english-lab-content';
import type { SyllabusNodeItem, SyllabusSpace } from './content/types/syllabus-data';
// Content now comes from the database (loaded by content/LearningContentGate).
// Original import, kept for reference:
// import {
//   DATABASE_SYLLABUS_SPACES,
//   type SyllabusNodeItem,
//   type SyllabusSpace,
// } from './syllabus-data';

export interface FavouriteVideoItem {
  id: string; // unique video id or url
  title: string;
  lessonTitle: string;
  spaceId: string;
  unitId?: string;
  videoUrl: string;
  fallbackSrc?: string;
  levelBadge?: string;
  favouritedAt: string;
}

const STORAGE_KEY = 'lab_student_favourite_videos';
const EVENT_NAME = 'lab_favourite_videos_changed';

export function getFavouriteVideos(): FavouriteVideoItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error('Failed to parse favourite videos', e);
    return [];
  }
}

export function isFavouriteVideo(idOrUrl?: string): boolean {
  if (!idOrUrl) return false;
  const list = getFavouriteVideos();
  return list.some((item) => item.id === idOrUrl || item.videoUrl === idOrUrl);
}

export function saveFavouriteVideo(item: Omit<FavouriteVideoItem, 'favouritedAt'>): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const list = getFavouriteVideos();
    const existingIdx = list.findIndex(
      (v) => v.id === item.id || (item.videoUrl && v.videoUrl === item.videoUrl)
    );
    if (existingIdx >= 0) {
      // Update metadata if needed
      list[existingIdx] = {
        ...list[existingIdx],
        ...item,
        favouritedAt: list[existingIdx].favouritedAt || new Date().toISOString(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: list }));
      return true;
    }
    const newItem: FavouriteVideoItem = {
      ...item,
      favouritedAt: new Date().toISOString(),
    };
    const updated = [newItem, ...list];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: updated }));
    return true;
  } catch (e) {
    console.error('Failed to save favourite video', e);
    return false;
  }
}

export function removeFavouriteVideo(idOrUrl?: string): void {
  if (!idOrUrl || typeof window === 'undefined') return;
  try {
    const list = getFavouriteVideos();
    const updated = list.filter((v) => v.id !== idOrUrl && v.videoUrl !== idOrUrl);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: updated }));
  } catch (e) {
    console.error('Failed to remove favourite video', e);
  }
}

export function toggleFavouriteVideo(item: Omit<FavouriteVideoItem, 'favouritedAt'>): boolean {
  const exists = isFavouriteVideo(item.id) || isFavouriteVideo(item.videoUrl);
  if (exists) {
    removeFavouriteVideo(item.id || item.videoUrl);
    return false;
  } else {
    saveFavouriteVideo(item);
    return true;
  }
}

export function subscribeToFavouriteVideos(
  callback: (list: FavouriteVideoItem[]) => void
): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => {
    callback(getFavouriteVideos());
  };
  window.addEventListener(EVENT_NAME, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(EVENT_NAME, handler);
    window.removeEventListener('storage', handler);
  };
}

/**
 * Match a FavouriteVideoItem against the syllabus tree to resolve the exact
 * space, unit, and child node for direct lesson launching.
 */
export function resolveSyllabusTargetForFavourite(fav: FavouriteVideoItem): {
  space: SyllabusSpace;
  unit: SyllabusNodeItem;
  child?: SyllabusNodeItem;
} | null {
  const lowLesson = (fav.lessonTitle || '').trim().toLowerCase();
  const lowTitle = (fav.title || '').trim().toLowerCase();
  const targetId = (fav.unitId || fav.id || '').toLowerCase();

  // Search in matched space first
  const matchedSpace = DATABASE_SYLLABUS_SPACES.find(
    (s) => s.id === fav.spaceId || s.slug === fav.spaceId
  );
  const searchSpaces = matchedSpace
    ? [matchedSpace, ...DATABASE_SYLLABUS_SPACES.filter((s) => s.id !== matchedSpace.id)]
    : DATABASE_SYLLABUS_SPACES;

  for (const sp of searchSpaces) {
    for (const unit of sp.units) {
      if (unit.id.toLowerCase() === targetId) {
        return { space: sp, unit };
      }
      if (
        lowLesson &&
        (unit.name.toLowerCase() === lowLesson ||
          (unit.displayName && unit.displayName.toLowerCase() === lowLesson))
      ) {
        return { space: sp, unit };
      }
      if (unit.children) {
        for (const child of unit.children) {
          if (child.id.toLowerCase() === targetId) {
            return { space: sp, unit, child };
          }
          if (
            lowLesson &&
            (child.name.toLowerCase() === lowLesson ||
              (child.displayName && child.displayName.toLowerCase() === lowLesson))
          ) {
            return { space: sp, unit, child };
          }
        }
      }
    }
  }

  // Fallback match on video title keywords
  if (lowTitle) {
    for (const sp of searchSpaces) {
      for (const unit of sp.units) {
        if (unit.name.toLowerCase().includes(lowLesson) || lowTitle.includes(unit.name.toLowerCase())) {
          return { space: sp, unit };
        }
        if (unit.children) {
          for (const child of unit.children) {
            if (
              child.name.toLowerCase().includes(lowLesson) ||
              lowTitle.includes(child.name.toLowerCase())
            ) {
              return { space: sp, unit, child };
            }
          }
        }
      }
    }
  }

  return null;
}
