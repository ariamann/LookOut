export type ViewState = 'onboarding' | 'news' | 'feed' | 'map' | 'camera';

export interface VideoSentiment {
  happy: number;
  funny: number;
  shocked: number;
  angry: number;
}

export interface VideoPost {
  id: string;
  videoUrl: string; // Blob URL
  thumbnailUrl: string; // Base64 or Blob URL for thumbnail
  timestamp: number;
  description: string; // AI Generated description
  location?: string;
  coordinates?: { lat: number; lng: number };
  sentiment: VideoSentiment;
  authorId?: string;
}

export interface NewsItem {
  id: string;
  headline: string;
  summary: string;
  timestamp: number;
  relevanceScore: number;
  category: 'Local' | 'World' | 'Trending';
  videoIds: string[]; // IDs of videos that contributed to this story
  imageUrl?: string; // Representative image for the news story
}

export enum LocationStatus {
  Idle = 'IDLE',
  Locating = 'LOCATING',
  Found = 'FOUND',
  Error = 'ERROR'
}