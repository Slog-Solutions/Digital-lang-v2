import React, { useRef, useState, useEffect } from 'react';
import {
  X,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Maximize2,
  BookOpen,
  Video as VideoIcon,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';
import type { FavouriteVideoItem } from './favouriteVideosStore';

export interface VideoPlayerModalProps {
  video: FavouriteVideoItem | null;
  isOpen: boolean;
  onClose: () => void;
  onLaunchLesson?: (video: FavouriteVideoItem) => void;
}

export const VideoPlayerModal: React.FC<VideoPlayerModalProps> = ({
  video,
  isOpen,
  onClose,
  onLaunchLesson,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [hasError, setHasError] = useState<boolean>(false);

  useEffect(() => {
    setHasError(false);
    setIsPlaying(false);
  }, [video?.id, video?.videoUrl]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !video) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-xs animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Bar */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-slate-950/80 border-b border-slate-800/80 text-white">
          <div className="flex items-center gap-2.5 min-w-0 pr-4">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-student-primary/30 text-student-soft border border-white/10">
              <VideoIcon className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-sm font-bold text-white">
                {video.title || video.lessonTitle || 'Lesson Video'}
              </h3>
              <div className="flex items-center gap-2 text-[11px] text-slate-400">
                {video.levelBadge && (
                  <span className="rounded bg-student-primary-hover/60 text-student-soft px-1.5 py-0.2 font-semibold border border-student-primary/40">
                    {video.levelBadge}
                  </span>
                )}
                <span className="truncate">{video.lessonTitle}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onLaunchLesson && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onLaunchLesson(video);
                }}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-student-primary px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-student-primary-hover transition-all cursor-pointer"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Go to Lesson</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Close video player"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Video Player Container */}
        <div className="relative aspect-video w-full bg-black flex items-center justify-center overflow-hidden">
          {!hasError ? (
            <video
              ref={videoRef}
              controls
              autoPlay
              playsInline
              className="h-full w-full object-contain"
              onError={() => setHasError(true)}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
            >
              <source src={video.videoUrl} type="video/mp4" />
              {video.fallbackSrc && <source src={video.fallbackSrc} type="video/mp4" />}
              Your browser does not support HTML5 video.
            </video>
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-gradient-to-tr from-slate-950 via-slate-900 to-student-primary text-white">
              <div className="h-16 w-16 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center mb-4 border border-white/20">
                <VideoIcon className="h-8 w-8 text-student-primary" />
              </div>
              <h3 className="text-lg sm:text-xl font-black text-white">
                {video.title || video.lessonTitle}
              </h3>
              <p className="mt-1 text-xs text-slate-300">
                Offline Video Masterclass · {video.lessonTitle}
              </p>
              {video.videoUrl && (
                <div className="mt-3 text-[11px] text-slate-400">
                  Target file:{' '}
                  <code className="bg-black/50 px-2 py-0.5 rounded text-amber-300">
                    {video.videoUrl}
                  </code>
                </div>
              )}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setHasError(false);
                    if (videoRef.current) videoRef.current.load();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 border border-white/20 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-white/20 transition-all cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Retry</span>
                </button>
                {onLaunchLesson && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onLaunchLesson(video);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-student-primary px-4 py-1.5 text-xs font-bold text-white hover:bg-student-primary-hover transition-all cursor-pointer"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>Open Full Lesson</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Modal Bottom Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 bg-slate-950 border-t border-slate-800 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="text-emerald-400 font-semibold flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Saved in My Learning Path
            </span>
          </div>

          <div className="flex items-center gap-2">
            {onLaunchLesson && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onLaunchLesson(video);
                }}
                className="inline-flex items-center gap-1 text-student-soft hover:text-white font-bold transition-colors cursor-pointer"
              >
                <span>Launch Lesson View</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoPlayerModal;
