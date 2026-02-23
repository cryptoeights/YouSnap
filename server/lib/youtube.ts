const YT_BASE = 'https://www.googleapis.com/youtube/v3';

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

export async function resolveChannelId(input: string, apiKey: string): Promise<string> {
  const trimmed = input.trim();

  // @handle URL or bare @handle
  const handleMatch = trimmed.match(/@([\w.-]+)/);
  if (handleMatch) {
    const res = await fetch(
      `${YT_BASE}/channels?part=id&forHandle=${encodeURIComponent('@' + handleMatch[1])}&key=${apiKey}`
    );
    const data = await res.json();
    if (data.items?.length) return data.items[0].id;
  }

  // /channel/UC... URL
  const channelUrlMatch = trimmed.match(/youtube\.com\/channel\/(UC[\w-]+)/);
  if (channelUrlMatch) return channelUrlMatch[1];

  // /c/ or /user/ → search by name
  const customMatch = trimmed.match(/youtube\.com\/(?:c|user)\/([^/?]+)/);
  if (customMatch) {
    const res = await fetch(
      `${YT_BASE}/channels?part=id&forUsername=${encodeURIComponent(customMatch[1])}&key=${apiKey}`
    );
    const data = await res.json();
    if (data.items?.length) return data.items[0].id;
  }

  // Assume raw channel ID (starts with UC)
  if (trimmed.startsWith('UC')) return trimmed;

  throw new Error('Could not resolve channel ID from: ' + input);
}

export async function getChannelInfo(channelId: string, apiKey: string): Promise<YouTubeChannel> {
  const res = await fetch(
    `${YT_BASE}/channels?part=snippet,statistics&id=${channelId}&key=${apiKey}`
  );
  const data = await res.json();

  if (data.error) throw new Error(data.error.message);
  if (!data.items?.length) throw new Error('Channel not found');

  const ch = data.items[0];
  return {
    id: ch.id,
    title: ch.snippet.title,
    handle: ch.snippet.customUrl ?? '',
    thumbnailUrl:
      ch.snippet.thumbnails.high?.url ??
      ch.snippet.thumbnails.medium?.url ??
      ch.snippet.thumbnails.default?.url,
    subscriberCount: ch.statistics.subscriberCount ?? '0',
    videoCount: ch.statistics.videoCount ?? '0',
    description: ch.snippet.description ?? '',
  };
}

export async function getChannelVideos(
  channelId: string,
  maxResults: number,
  apiKey: string
): Promise<YouTubeVideo[]> {
  // Step 1: Get uploads playlist ID
  const chRes = await fetch(
    `${YT_BASE}/channels?part=contentDetails&id=${channelId}&key=${apiKey}`
  );
  const chData = await chRes.json();
  if (chData.error) throw new Error(chData.error.message);
  const uploadsId = chData.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
  if (!uploadsId) throw new Error('Could not find uploads playlist for channel');

  // Step 2: Get playlist items
  const plRes = await fetch(
    `${YT_BASE}/playlistItems?part=contentDetails&playlistId=${uploadsId}&maxResults=${Math.min(maxResults, 50)}&key=${apiKey}`
  );
  const plData = await plRes.json();
  if (plData.error) throw new Error(plData.error.message);
  if (!plData.items?.length) return [];

  const videoIds = plData.items.map((i: any) => i.contentDetails.videoId).join(',');

  // Step 3: Get full video details
  const vRes = await fetch(
    `${YT_BASE}/videos?part=snippet,statistics,contentDetails&id=${videoIds}&key=${apiKey}`
  );
  const vData = await vRes.json();
  if (vData.error) throw new Error(vData.error.message);

  return vData.items.map((v: any) => ({
    id: v.id,
    title: v.snippet.title,
    description: (v.snippet.description ?? '').slice(0, 300),
    thumbnailUrl:
      v.snippet.thumbnails.maxres?.url ??
      v.snippet.thumbnails.high?.url ??
      v.snippet.thumbnails.medium?.url ??
      '',
    channelId: v.snippet.channelId,
    channelTitle: v.snippet.channelTitle,
    publishedAt: v.snippet.publishedAt,
    viewCount: v.statistics?.viewCount ?? '0',
    likeCount: v.statistics?.likeCount ?? '0',
    duration: v.contentDetails?.duration ?? '',
  }));
}
