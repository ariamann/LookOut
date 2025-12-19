import React, { useState } from 'react';
import { NewsItem } from '../../types';

interface NewsFeedProps {
  news: NewsItem[];
  isLoading: boolean;
  onNewsClick: (item: NewsItem) => void;
}

const NewsFeed: React.FC<NewsFeedProps> = ({ news, isLoading, onNewsClick }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = ['All', 'Local', 'World', 'Trending'];

  const filteredNews = selectedCategory === 'All' 
    ? news 
    : news.filter(item => item.category === selectedCategory);

  return (
    <div className="min-h-screen w-full bg-black pt-16 pb-24 px-4 overflow-y-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">AI Curated News</h1>
            <p className="text-gray-400 text-sm mt-1">Generated from real-time video uploads</p>
        </div>
        <div className="animate-pulse">
            <div className="w-2 h-2 bg-red-600 rounded-full"></div>
        </div>
      </div>

      <div className="flex space-x-2 mb-6 overflow-x-auto no-scrollbar">
          {categories.map((tag) => (
              <button 
                key={tag} 
                onClick={() => setSelectedCategory(tag)}
                className={`px-4 py-1.5 rounded-full text-xs font-medium border transition-colors ${selectedCategory === tag ? 'bg-white text-black border-white' : 'bg-transparent text-gray-400 border-gray-700 hover:border-gray-500'}`}
              >
                  {tag}
              </button>
          ))}
      </div>

      {isLoading ? (
          <div className="space-y-4">
              {[1, 2, 3].map(i => (
                  <div key={i} className="animate-pulse flex flex-col space-y-2">
                      <div className="h-4 bg-gray-800 rounded w-1/4"></div>
                      <div className="h-24 bg-gray-800 rounded-xl w-full"></div>
                  </div>
              ))}
          </div>
      ) : filteredNews.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
              <p>{news.length === 0 ? "No enough data to generate news yet." : `No ${selectedCategory} news currently.`}</p>
          </div>
      ) : (
          <div className="space-y-6">
              {filteredNews.map((item) => (
                  <div 
                    key={item.id} 
                    onClick={() => onNewsClick(item)}
                    className="group relative border-l-2 border-red-600 pl-4 py-1 cursor-pointer transition-all hover:bg-white/5 rounded-r-lg pr-2 animate-in slide-in-from-bottom-2 fade-in duration-300"
                  >
                      <div className="flex justify-between items-start mb-1">
                        <span className="text-[10px] font-bold text-red-500 tracking-wider uppercase">{item.category} Event</span>
                        <span className="text-[10px] text-gray-500">{new Date(item.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                      </div>
                      <h3 className="text-lg font-bold text-white leading-tight mb-2 group-hover:text-red-500 transition-colors">
                          {item.headline}
                      </h3>
                      <p className="text-sm text-gray-400 leading-relaxed line-clamp-2">
                          {item.summary}
                      </p>
                      
                      {/* Video Sources avatars */}
                      <div className="mt-3 flex items-center justify-between">
                          <div className="flex items-center space-x-[-8px]">
                            {item.videoIds.length > 0 ? (
                                <>
                                    {[...Array(Math.min(3, item.videoIds.length))].map((_, idx) => (
                                        <div key={idx} className="w-6 h-6 rounded-full border border-black bg-gray-700 flex items-center justify-center text-[8px] text-white overflow-hidden">
                                            <div className="w-full h-full bg-gradient-to-tr from-gray-700 to-gray-600"></div>
                                        </div>
                                    ))}
                                    <span className="ml-4 text-[10px] text-gray-500 font-medium">{item.videoIds.length} source{item.videoIds.length !== 1 ? 's' : ''}</span>
                                </>
                            ) : (
                                <span className="text-[10px] text-gray-500 font-medium">Processing sources...</span>
                            )}
                          </div>
                          
                          <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                               <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400"><polyline points="9 18 15 12 9 6"></polyline></svg>
                          </div>
                      </div>
                  </div>
              ))}
          </div>
      )}
    </div>
  );
};

export default NewsFeed;