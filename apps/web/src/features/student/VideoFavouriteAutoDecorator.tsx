import React, { useEffect, useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import VideoFavouriteButton from './VideoFavouriteButton';

interface PortalTarget {
  id: string;
  container: HTMLElement;
  video: {
    id: string;
    title: string;
    lessonTitle: string;
    spaceId: string;
    unitId?: string;
    videoUrl: string;
    fallbackSrc?: string;
    levelBadge?: string;
  };
}

export interface VideoFavouriteAutoDecoratorProps {
  selectedSpaceId?: string;
  activeUnitId?: string | null;
  activeLessonTitle?: string | null;
}

const SPACE_LEVEL_LABELS: Record<string, string> = {
  pre_a1: 'Pre-A1 Foundation',
  '01_foundation': 'Foundation Level',
  '02_level_a1_beginner': 'A1 Beginner',
  '03_level_a2_elementary': 'A2 Elementary',
  '04_level_b1_intermediate': 'B1 Intermediate',
  '05_level_b2_upper_intermediate': 'B2 Upper Intermediate',
  '06_level_c1_advanced': 'C1 Advanced',
  '07_business_english': 'Business English',
  '08_spoken_english_conversations': 'Spoken English',
  '09_reading_and_listening_lab': 'Reading & Listening Lab',
  '10_grammar_and_test_bank': 'Grammar & Test Bank',
};

export const VideoFavouriteAutoDecorator: React.FC<VideoFavouriteAutoDecoratorProps> = ({
  selectedSpaceId = '',
  activeUnitId = '',
  activeLessonTitle = '',
}) => {
  const [portals, setPortals] = useState<PortalTarget[]>([]);
  const portalMapRef = useRef<Map<string, PortalTarget>>(new Map());

  useEffect(() => {
    const scanVideos = () => {
      if (typeof document === 'undefined') return;

      const videoEls = Array.from(document.querySelectorAll('video'));
      let changed = false;

      // Clean up orphaned portals
      for (const [id, p] of portalMapRef.current.entries()) {
        if (!document.body.contains(p.container)) {
          portalMapRef.current.delete(id);
          changed = true;
        }
      }

      videoEls.forEach((video, idx) => {
        // Find outer video player box (look for .aspect-video or parent)
        const outerBox =
          video.closest('.aspect-video') ||
          video.closest('[class*="aspect-video"]') ||
          video.parentElement;

        if (!outerBox) return;

        // Check if favourite button already exists as a sibling or descendant
        const parentOfOuter = outerBox.parentElement;
        const alreadyHasButton =
          outerBox.querySelector('[data-video-favourite-button]') ||
          (parentOfOuter && parentOfOuter.querySelector('[data-video-favourite-button]'));

        if (alreadyHasButton) return;

        // Check if an injected bar already exists right after outerBox
        const nextSib = outerBox.nextElementSibling;
        let mountDiv: HTMLElement;

        if (nextSib && nextSib.getAttribute('data-video-favourite-mount') === 'true') {
          mountDiv = nextSib as HTMLElement;
        } else {
          mountDiv = document.createElement('div');
          mountDiv.setAttribute('data-video-favourite-mount', 'true');
          mountDiv.setAttribute('data-video-favourite-button', 'true');
          mountDiv.className =
            'mt-3 mb-2 flex items-center justify-between rounded-xl bg-slate-50/80 px-3.5 py-2 border border-slate-200/80 shadow-card';

          // Insert directly below video outer box
          if (outerBox.parentNode) {
            outerBox.parentNode.insertBefore(mountDiv, outerBox.nextSibling);
          }
        }

        // Extract metadata from video element
        const srcAttr =
          video.currentSrc ||
          video.getAttribute('src') ||
          video.querySelector('source')?.getAttribute('src') ||
          '';

        // Extract heading from closest preceding header
        let inferredTitle = activeLessonTitle || 'Lesson Video Masterclass';
        let prevHeader: Element | null = null;
        let currentEl: Element | null = outerBox;

        while (currentEl && !prevHeader) {
          prevHeader =
            currentEl.previousElementSibling?.querySelector('h1, h2, h3, h4') ||
            (currentEl.previousElementSibling?.matches('h1, h2, h3, h4')
              ? currentEl.previousElementSibling
              : null);
          currentEl = currentEl.parentElement;
        }

        if (prevHeader && prevHeader.textContent) {
          inferredTitle = prevHeader.textContent.trim();
        }

        const portalId = `video_fav_${selectedSpaceId}_${activeUnitId || idx}_${srcAttr.slice(-20) || idx}`;

        if (!portalMapRef.current.has(portalId)) {
          const levelBadge =
            SPACE_LEVEL_LABELS[selectedSpaceId] ||
            (selectedSpaceId.includes('b1')
              ? 'B1 Intermediate'
              : selectedSpaceId.includes('a2')
                ? 'A2 Elementary'
                : selectedSpaceId.includes('a1')
                  ? 'A1 Beginner'
                  : selectedSpaceId.includes('b2')
                    ? 'B2 Upper Intermediate'
                    : selectedSpaceId.includes('c1')
                      ? 'C1 Advanced'
                      : '');

          const portalTarget: PortalTarget = {
            id: portalId,
            container: mountDiv,
            video: {
              id: `${selectedSpaceId}_${activeUnitId || 'video'}_${srcAttr.slice(-30)}`,
              title: inferredTitle,
              lessonTitle: activeLessonTitle || inferredTitle,
              spaceId: selectedSpaceId,
              unitId: activeUnitId || undefined,
              videoUrl: srcAttr,
              levelBadge,
            },
          };

          portalMapRef.current.set(portalId, portalTarget);
          changed = true;
        }
      });

      if (changed) {
        setPortals(Array.from(portalMapRef.current.values()));
      }
    };

    // Run scan on mount & update
    scanVideos();

    // Observe DOM mutations to catch tab changes or dynamically loaded video elements
    const observer = new MutationObserver(() => {
      scanVideos();
    });

    observer.observe(document.body, { childList: true, subtree: true });

    const interval = setInterval(scanVideos, 1500);

    return () => {
      observer.disconnect();
      clearInterval(interval);
    };
  }, [selectedSpaceId, activeUnitId, activeLessonTitle]);

  return (
    <>
      {portals.map((p) => {
        if (!document.body.contains(p.container)) return null;
        return createPortal(
          <div className="flex w-full items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-600">
                Lesson Video Masterclass
              </span>
            </div>
            <VideoFavouriteButton video={p.video} />
          </div>,
          p.container,
          p.id
        );
      })}
    </>
  );
};

export default VideoFavouriteAutoDecorator;
