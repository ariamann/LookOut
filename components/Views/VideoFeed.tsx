import React, { useRef, useState, useEffect } from 'react';
import { VideoPost, NewsItem } from '../../types';

interface VideoFeedProps {
  videos: VideoPost[];
  activeStory?: NewsItem | null;
  onClearFilter?: () => void;
  onRate?: (videoId: string, type: 'happy' | 'funny' | 'shocked' | 'angry') => void;
  isModal?: boolean;
}

const VideoFeed: React.FC<VideoFeedProps> = ({ videos, activeStory, onClearFilter, onRate, isModal = false }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  if (videos.length === 0) {
    return (
      <div className={`h-full w-full bg-black flex flex-col items-center justify-center text-center p-8 relative ${isModal ? 'rounded-t-3xl' : ''}`}>
        {activeStory && !isModal && (
             <button 
                onClick={onClearFilter}
                className="absolute top-24 left-1/2 -translate-x-1/2 glass-panel text-white px-5 py-2 rounded-full text-xs font-medium flex items-center space-x-2 transition-transform active:scale-95"
            >
                <span>← Back to all</span>
            </button>
        )}
        <div className="w-20 h-20 bg-gray-900 rounded-full flex items-center justify-center mb-6 border border-gray-800">
           <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-600"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
        </div>
        <h2 className="text-xl font-bold text-gray-200">No signals found</h2>
        <p className="text-gray-500 mt-2 max-w-xs text-sm">
            {activeStory ? "No videos currently available for this story." : "Be the first to upload something happening around you."}
        </p>
      </div>
    );
  }

  return (
    <div 
        className={`w-full bg-black overflow-y-scroll snap-y-mandatory no-scrollbar relative ${isModal ? 'h-full rounded-t-3xl overflow-hidden' : 'h-screen'}`}
        ref={containerRef}
    >
      {/* Active Story Filter Indicator (Only if not in modal) */}
      {activeStory && !isModal && (
          <div className="fixed top-20 left-0 w-full z-30 px-4 flex justify-center pointer-events-none">
              <div className="glass-panel text-white px-4 py-3 rounded-2xl shadow-2xl max-w-sm pointer-events-auto flex items-center justify-between gap-4 w-full border-l-4 border-l-red-500">
                  <div className="flex-1 min-w-0">
                      <p className="text-[10px] text-red-400 uppercase font-extrabold tracking-widest mb-0.5">VIEWING STORY</p>
                      <p className="text-sm font-bold leading-tight truncate">{activeStory.headline}</p>
                  </div>
                  <button onClick={onClearFilter} className="bg-white/10 hover:bg-white/20 p-2 rounded-full transition-colors flex-shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                  </button>
              </div>
          </div>
      )}

      {videos.map((video) => (
        <VideoItem key={video.id} video={video} onRate={onRate} isModal={isModal} />
      ))}
      
      {!isModal && <div className="h-24 w-full snap-center" />} {/* Spacer for bottom nav */}
    </div>
  );
};

const VideoItem: React.FC<{ video: VideoPost, onRate?: any, isModal: boolean }> = ({ video, onRate, isModal }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    
    // Local state for animation feedback
    const [rated, setRated] = useState<string | null>(null);

    // Auto-play observer could go here, but for simplicity we rely on native behavior or user tap
    
    const togglePlay = () => {
        if (!videoRef.current) return;
        if (videoRef.current.paused) {
            videoRef.current.play();
            setIsPlaying(true);
        } else {
            videoRef.current.pause();
            setIsPlaying(false);
        }
    };

    const handleRate = (type: 'happy' | 'funny' | 'shocked' | 'angry') => {
        setRated(type);
        if(onRate) onRate(video.id, type);
        setTimeout(() => setRated(null), 1000);
    };

    return (
        <div className={`relative w-full snap-center bg-gray-900 flex items-center justify-center overflow-hidden ${isModal ? 'h-full' : 'h-screen'}`}>
            {/* Video Player */}
            <video
                ref={videoRef}
                src={video.videoUrl}
                className={`absolute w-full h-full object-cover ${isModal ? 'rounded-t-3xl' : ''}`}
                playsInline
                loop
                autoPlay={false} // Browser policy often requires mute for autoplay, let user initiate or handle via intersection observer
                onClick={togglePlay}
            />
            
            {/* Play Button Overlay (when paused) */}
            {!isPlaying && (
                 <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                     <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
                         <div className="w-0 h-0 border-t-[10px] border-t-transparent border-l-[20px] border-l-white border-b-[10px] border-b-transparent ml-1"></div>
                     </div>
                 </div>
            )}

            {/* Content Overlay */}
            <div className="absolute inset-x-0 bottom-0 pt-32 pb-8 px-4 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none">
                <div className="flex items-end justify-between pointer-events-auto">
                    <div className="flex-1 pr-4">
                        <div className="flex items-center space-x-2 mb-2">
                            <span className="bg-red-600/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-sm uppercase tracking-wide">
                                Live
                            </span>
                            <span className="text-xs text-gray-300 flex items-center shadow-black drop-shadow-md">
                                <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                                {video.location || "Unknown"}
                            </span>
                        </div>
                        <p className="text-white text-sm font-medium leading-snug line-clamp-2 drop-shadow-lg">
                            {video.description}
                        </p>
                        <p className="text-[10px] text-gray-400 mt-1">
                            {new Date(video.timestamp).toLocaleTimeString()} • Anonymous Source
                        </p>
                    </div>

                    {/* Sidebar Actions */}
                    <div className="flex flex-col items-center space-y-4 pb-4">
                        <SentimentButton 
                            icon="❤️" 
                            count={video.sentiment?.happy || 0} 
                            onClick={() => handleRate('happy')} 
                            isActive={rated === 'happy'}
                        />
                        <SentimentButton 
                            icon="😂" 
                            count={video.sentiment?.funny || 0} 
                            onClick={() => handleRate('funny')}
                            isActive={rated === 'funny'} 
                        />
                        <SentimentButton 
                            icon="😲" 
                            count={video.sentiment?.shocked || 0} 
                            onClick={() => handleRate('shocked')} 
                            isActive={rated === 'shocked'}
                        />
                        <SentimentButton 
                            icon="😡" 
                            count={video.sentiment?.angry || 0} 
                            onClick={() => handleRate('angry')} 
                            isActive={rated === 'angry'}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

const SentimentButton: React.FC<{ icon: string, count: number, onClick: () => void, isActive: boolean }> = ({ icon, count, onClick, isActive }) => (
    <button 
        onClick={onClick}
        className={`flex flex-col items-center group transition-transform ${isActive ? 'scale-125' : 'active:scale-90'}`}
    >
        <div className={`w-10 h-10 rounded-full bg-gray-800/60 backdrop-blur border border-white/10 flex items-center justify-center text-xl transition-colors ${isActive ? 'bg-red-500/50 border-red-500' : 'hover:bg-gray-700/60'}`}>
            {icon}
        </div>
        <span className="text-[10px] font-bold text-white mt-1 drop-shadow-md">
            {count > 0 ? count : ''}
        </span>
    </button>
);

export default VideoFeed;