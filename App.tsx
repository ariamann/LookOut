import React, { useState, useEffect } from 'react';
import { ViewState, VideoPost, NewsItem } from './types';
import Onboarding from './components/Views/Onboarding';
import BottomNav from './components/Layout/BottomNav';
import NewsFeed from './components/Views/NewsFeed';
import VideoFeed from './components/Views/VideoFeed';
import MapView from './components/Views/MapView';
import CameraView from './components/Views/CameraView';
import { curateNewsFromEvents } from './services/geminiService';

const VIDEO_LIFESPAN = 12 * 60 * 60 * 1000; // 12 hours

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('onboarding');
  const [videos, setVideos] = useState<VideoPost[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [isNewsLoading, setIsNewsLoading] = useState(false);
  
  // State for filtering feed based on news selection
  const [activeStory, setActiveStory] = useState<NewsItem | null>(null);

  // State for Map Video Modal
  const [mapPreviewVideos, setMapPreviewVideos] = useState<VideoPost[] | null>(null);

  // 1. Filter Expired Videos Periodic Check
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      setVideos(prev => prev.filter(v => now - v.timestamp < VIDEO_LIFESPAN));
    }, 60000); // Check every minute
    return () => clearInterval(interval);
  }, []);

  // 2. Refresh News when videos change (Debounced)
  useEffect(() => {
    if (videos.length === 0) return;

    const timeoutId = setTimeout(async () => {
      setIsNewsLoading(true);
      const curatedNews = await curateNewsFromEvents(videos);
      setNews(curatedNews);
      setIsNewsLoading(false);
    }, 2000); // Wait 2 seconds after last video update

    return () => clearTimeout(timeoutId);
  }, [videos.length]); 

  // Handlers
  const handlePostVideo = (videoUrl: string, thumbnailUrl: string, description: string, location: string, coordinates?: {lat: number, lng: number}) => {
    const newVideo: VideoPost = {
      id: Math.random().toString(36).substr(2, 9),
      videoUrl,
      thumbnailUrl,
      description,
      location,
      timestamp: Date.now(),
      coordinates, 
      authorId: 'me',
      sentiment: { happy: 0, funny: 0, shocked: 0, angry: 0 }
    };
    setVideos(prev => [newVideo, ...prev]);
    // After post, go to Map to see it or News. Let's go to Map.
    setView('map');
    setActiveStory(null);
  };

  const handleNewsClick = (item: NewsItem) => {
    if (item.videoIds && item.videoIds.length > 0) {
        setActiveStory(item);
        setView('feed'); // 'feed' view logic still exists for viewing specific stories
    }
  };

  const handleViewChange = (newView: ViewState) => {
      if (newView === 'feed') {
          setActiveStory(null); 
      }
      setView(newView);
      setMapPreviewVideos(null); // Close map modal if switching views
  }

  const handleMapPreview = (previewVideos: VideoPost[]) => {
      setMapPreviewVideos(previewVideos);
  };

  const handleRateVideo = (videoId: string, type: 'happy' | 'funny' | 'shocked' | 'angry') => {
      setVideos(prev => prev.map(v => {
          if (v.id === videoId) {
              return {
                  ...v,
                  sentiment: {
                      ...v.sentiment,
                      [type]: (v.sentiment?.[type] || 0) + 1
                  }
              };
          }
          return v;
      }));
  };

  const getFilteredVideos = () => {
      if (!activeStory) return videos;
      return videos.filter(v => activeStory.videoIds.includes(v.id));
  };

  const renderView = () => {
    let content;
    switch (view) {
      case 'onboarding':
        content = <Onboarding onComplete={() => setView('map')} />;
        break;
      case 'news':
        content = <NewsFeed news={news} isLoading={isNewsLoading} onNewsClick={handleNewsClick} />;
        break;
      case 'feed':
        // Used for Viewing Story Mode
        content = (
            <VideoFeed 
                videos={getFilteredVideos()} 
                activeStory={activeStory} 
                onClearFilter={() => {
                  setActiveStory(null);
                  setView('news'); // Go back to news when closing story
                }} 
                onRate={handleRateVideo}
            />
        );
        break;
      case 'map':
        content = <MapView videos={videos} onPreviewVideos={handleMapPreview} />;
        break;
      case 'camera':
        // Camera doesn't need the transition wrapper to prevent re-mount flicker/lag issues usually
        // but for consistency we can add it, or keep it separate.
        return <CameraView onCancel={() => setView('map')} onPost={handlePostVideo} />;
      default:
        content = <MapView videos={videos} onPreviewVideos={handleMapPreview} />;
    }

    return (
      <div key={view} className="w-full h-full animate-in fade-in slide-in-from-bottom-4 duration-500 ease-out">
        {content}
      </div>
    );
  };

  return (
    <div className="w-full h-full bg-black text-white font-sans selection:bg-red-500 selection:text-white relative overflow-hidden">
        
        {/* Top Header (Visible on Feed/News/Map) */}
        {view !== 'onboarding' && view !== 'camera' && (
            <div className="fixed top-0 left-0 w-full z-40 p-4 flex justify-center pointer-events-none">
                 <div className="flex items-center space-x-2 bg-black/20 backdrop-blur px-3 py-1 rounded-full border border-white/10 shadow-xl">
                     <div className="w-3 h-3 bg-red-600 rounded-sm"></div>
                     <span className="font-bold text-sm tracking-wide">Lookout</span>
                 </div>
            </div>
        )}

        {renderView()}

        {/* Map Video Preview Modal */}
        {mapPreviewVideos && (
            <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
                <div className="w-full h-[85vh] sm:h-[80vh] sm:max-w-md bg-black rounded-t-3xl sm:rounded-3xl relative overflow-hidden shadow-2xl animate-in slide-in-from-bottom duration-300">
                    <button 
                        onClick={() => setMapPreviewVideos(null)}
                        className="absolute top-4 right-4 z-50 bg-black/50 text-white p-2 rounded-full backdrop-blur-md"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                    <VideoFeed 
                        videos={mapPreviewVideos} 
                        isModal={true} 
                        onRate={handleRateVideo}
                    />
                </div>
            </div>
        )}
        
        <BottomNav 
          currentView={view} 
          onChangeView={handleViewChange} 
          onCameraClick={() => setView('camera')} 
        />
    </div>
  );
};

export default App;