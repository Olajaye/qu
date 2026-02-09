// types/quip.ts

// Core Types
export interface User {
  id: number;
  full_name: string;
  profile_picture_url?: string;
}

export interface Quip {
  id: number;
  creator_id: number;
  creator_name: string;
  creator_profile_picture_url?: string;
  video_url: string;
  thumbnail_url: string;
  caption: string;
  view_count: number;
  created_date: string;
  service_id?: number;
}

export interface Comment {
  id: number;
  quip_id: number;
  user_id: number;
  content: string;
  created_date: string;
}

export interface Order {
  id: number;
  service_id: number;
  user_id: number;
  status: string;
  created_date: string;
}

// Props Types
export interface QuipCardProps {
  quip: Quip;
  user?: User | null;
  onView: (quipId: number, viewCount: number) => Promise<void>;
  onOpenComments: (quip: Quip) => void;
  onDelete: (quipId: number) => void;
  commentCount: number;
  orderCount: number;
  isDesktop?: boolean;
}

// Dummy data generators
export const generateDummyUser = (): User => ({
  id: Math.floor(Math.random() * 1000),
  full_name: `User ${Math.floor(Math.random() * 1000)}`,
  profile_picture_url: `https://picsum.photos/200/200?random=${Math.floor(Math.random() * 100)}`,
});

export const generateDummyQuip = (): Quip => ({
  id: Math.floor(Math.random() * 1000),
  creator_id: Math.floor(Math.random() * 10),
  creator_name: `Creator ${Math.floor(Math.random() * 100)}`,
  creator_profile_picture_url: `https://picsum.photos/200/200?random=${Math.floor(Math.random() * 100)}`,
  video_url: `/sample-video-${Math.floor(Math.random() * 5) + 1}.mp4`,
  thumbnail_url: `https://picsum.photos/400/700?random=${Math.floor(Math.random() * 100)}`,
  caption: `This is a sample quip caption #${Math.floor(Math.random() * 100)}`,
  view_count: Math.floor(Math.random() * 1000),
  created_date: new Date(Date.now() - Math.floor(Math.random() * 10000000000)).toISOString(),
  service_id: Math.random() > 0.5 ? Math.floor(Math.random() * 10) : undefined,
});

export const generateDummyComment = (quipId: number): Comment => ({
  id: Math.floor(Math.random() * 1000),
  quip_id: quipId,
  user_id: Math.floor(Math.random() * 10),
  content: `This is a sample comment for quip ${quipId}...`,
  created_date: new Date(Date.now() - Math.floor(Math.random() * 10000000000)).toISOString(),
});

export const generateDummyOrder = (serviceId: number): Order => ({
  id: Math.floor(Math.random() * 1000),
  service_id: serviceId,
  user_id: Math.floor(Math.random() * 10),
  status: ['pending', 'completed', 'cancelled'][Math.floor(Math.random() * 3)],
  created_date: new Date(Date.now() - Math.floor(Math.random() * 10000000000)).toISOString(),
});

// Simple countBy implementation to replace lodash
export const countBy = <T>(collection: T[], iteratee: keyof T | ((item: T) => string)): Record<string, number> => {
  const result: Record<string, number> = {};
  
  for (const item of collection) {
    let key: string;
    
    if (typeof iteratee === 'function') {
      key = iteratee(item);
    } else {
      key = String(item[iteratee]);
    }
    
    result[key] = (result[key] || 0) + 1;
  }
  
  return result;
};