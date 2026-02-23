export interface YouTubeChannel {
  id: string;
  title: string;
  handle: string;
  thumbnailUrl: string;
  subscriberCount: string;
  videoCount: string;
  description: string;
}

export interface YouTubeVideo {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  channelId: string;
  channelTitle: string;
  publishedAt: string;
  viewCount: string;
  likeCount: string;
  duration: string;
}

export interface TitleRemixResult {
  originalTitle: string;
  variations: string[];
  hooks: string[];
  emotionalAngles: string[];
}

export interface ThumbnailRemixVariant {
  style: string;
  url: string;
}
