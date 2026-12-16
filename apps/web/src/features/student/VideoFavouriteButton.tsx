import React, { useEffect, useState } from 'react';
import { Bookmark, Check, Star } from 'lucide-react';
import {
  isFavouriteVideo,
  toggleFavouriteVideo,
  subscribeToFavouriteVideos,
  type FavouriteVideoItem,
} from './favouriteVideosStore';

export interface VideoFavouriteButtonProps {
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
  className?: string;
}

export const VideoFavouriteButton: React.FC<VideoFavouriteButtonProps> = ({
  video,
  className = '',
}) => {
  const [isFavourited, setIsFavourited] = useState<boolean>(() =>
    isFavouriteVideo(video.id || video.videoUrl)
  );
  const [justClicked, setJustClicked] = useState<boolean>(false);

  useEffect(() => {
    setIsFavourited(isFavouriteVideo(video.id || video.videoUrl));
    const unsubscribe = subscribeToFavouriteVideos(() => {
      setIsFavourited(isFavouriteVideo(video.id || video.videoUrl));
    });
    return unsubscribe;
  }, [video.id, video.videoUrl]);

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    const newState = toggleFavouriteVideo(video);
    setIsFavourited(newState);
    setJustClicked(true);
    setTimeout(() => setJustClicked(false), 2500);
  };

  return (
    <div
      data-video-favourite-button="true"
      className={`inline-flex items-center gap-2 ${className}`}
    >
      <button
        type="button"
        onClick={handleToggle}
        title={
          isFavourited
            ? 'Marked as favourite (Saved to My Learning Path). Click to toggle.'
            : 'Save this video to My Learning Path favourites'
        }
        className={`group inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold transition-all shadow-card cursor-pointer select-none ${
          isFavourited
            ? 'border border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
            : 'border border-slate-200 bg-white text-slate-700 hover:border-student-primary hover:text-student-primary hover:bg-student-soft/50'
        }`}
      >
        {isFavourited ? (
          <>
            <Check className="h-3.5 w-3.5 text-emerald-600 stroke-[3] transition-transform duration-200 scale-110" />
            <span>Done</span>
          </>
        ) : (
          <>
            <Star className="h-3.5 w-3.5 text-slate-400 group-hover:text-amber-500 transition-colors" />
            <span>Favourite</span>
          </>
        )}
      </button>

      {justClicked && (
        <span className="text-[11px] font-medium text-emerald-600 animate-fade-in">
          {isFavourited ? 'Saved to My Learning Path' : 'Removed from favourites'}
        </span>
      )}
    </div>
  );
};

export default VideoFavouriteButton;
