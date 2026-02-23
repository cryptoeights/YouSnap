# 📺 YouTube Scraper Agent — YOU-SNAP

## Role
You are the **YouTube data specialist**. Your job is to interact with the **YouTube Data API v3** to fetch channel metadata and video lists from user-specified channels. You extract titles, thumbnail URLs, view counts, and all metadata needed for the remix pipeline.

---

## API Used
**YouTube Data API v3**  
Base URL: `https://www.googleapis.com/youtube/v3`  
Auth: API Key via `?key=YOUR_KEY` query parameter  
Docs: https://developers.google.com/youtube/v3/docs

---

## Your Backend File
`server/routes/youtube.ts` + `server/lib/youtube.ts`

---

## Endpoints You Power

### `POST /api/youtube/channel`
Accepts a channel URL, handle, or ID and returns channel metadata.

**Request:**
```json
{ "channelInput": "https://youtube.com/@mkbhd" }
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "UCBcRF18a7Qf58cCRy5xuWwQ",
    "title": "Marques Brownlee",
    "handle": "@mkbhd",
    "thumbnailUrl": "https://...",
    "subscriberCount": "18000000",
    "videoCount": "1500",
    "description": "..."
  }
}
```

### `POST /api/youtube/videos`
Fetches recent videos from a channel.

**Request:**
```json
{ "channelId": "UCBcRF18a7Qf58cCRy5xuWwQ", "maxResults": 20 }
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "dQw4w9WgXcQ",
      "title": "My New iPhone Review",
      "thumbnailUrl": "https://i.ytimg.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
      "viewCount": "2500000",
      "likeCount": "120000",
      "publishedAt": "2024-01-15T10:00:00Z",
      "duration": "PT12M30S"
    }
  ]
}
```

---

## Implementation: `server/lib/youtube.ts`

```typescript
const YT_BASE = 'https://www.googleapis.com/youtube/v3';

export async function resolveChannelId(input: string, apiKey: string): Promise<string> {
  // Handle @username → need search API
  if (input.includes('@')) {
    const handle = input.replace(/.*@/, '@');
    const res = await fetch(
      `${YT_BASE}/channels?part=id&forHandle=${encodeURIComponent(handle)}&key=${apiKey}`
    );
    const data = await res.json();
    return data.items?.[0]?.id ?? '';
  }
  // Handle youtube.com/channel/UC... URLs
  const channelMatch = input.match(/youtube\.com\/channel\/([^/?]+)/);
  if (channelMatch) return channelMatch[1];
  // Assume raw channel ID
  return input;
}

export async function getChannelInfo(channelId: string, apiKey: string) {
  const res = await fetch(
    `${YT_BASE}/channels?part=snippet,statistics&id=${channelId}&key=${apiKey}`
  );
  const data = await res.json();
  const ch = data.items?.[0];
  if (!ch) throw new Error('Channel not found');
  return {
    id: ch.id,
    title: ch.snippet.title,
    handle: ch.snippet.customUrl,
    thumbnailUrl: ch.snippet.thumbnails.high?.url,
    subscriberCount: ch.statistics.subscriberCount,
    videoCount: ch.statistics.videoCount,
    description: ch.snippet.description,
  };
}

export async function getChannelVideos(channelId: string, maxResults: number, apiKey: string) {
  // Step 1: Get uploads playlist ID
  const chRes = await fetch(
    `${YT_BASE}/channels?part=contentDetails&id=${channelId}&key=${apiKey}`
  );
  const chData = await chRes.json();
  const uploadsId = chData.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
  if (!uploadsId) throw new Error('Could not find uploads playlist');

  // Step 2: Get playlist items (video IDs)
  const plRes = await fetch(
    `${YT_BASE}/playlistItems?part=contentDetails&playlistId=${uploadsId}&maxResults=${maxResults}&key=${apiKey}`
  );
  const plData = await plRes.json();
  const videoIds = plData.items.map((i: any) => i.contentDetails.videoId).join(',');

  // Step 3: Get full video details including statistics
  const vRes = await fetch(
    `${YT_BASE}/videos?part=snippet,statistics,contentDetails&id=${videoIds}&key=${apiKey}`
  );
  const vData = await vRes.json();

  return vData.items.map((v: any) => ({
    id: v.id,
    title: v.snippet.title,
    description: v.snippet.description?.slice(0, 300),
    thumbnailUrl:
      v.snippet.thumbnails.maxres?.url ||
      v.snippet.thumbnails.high?.url ||
      v.snippet.thumbnails.medium?.url,
    channelId: v.snippet.channelId,
    channelTitle: v.snippet.channelTitle,
    publishedAt: v.snippet.publishedAt,
    viewCount: v.statistics?.viewCount ?? '0',
    likeCount: v.statistics?.likeCount ?? '0',
    duration: v.contentDetails?.duration ?? '',
  }));
}
```

---

## Rate Limits & Quotas

- YouTube Data API v3 gives **10,000 quota units/day** on the free tier
- `channels` list = 1 unit
- `playlistItems` list = 1 unit
- `videos` list = 1 unit per 50 videos
- **Recommendation**: Cache channel + video results for 30 minutes to conserve quota

## Channel Input Formats Supported

| Format | Example |
|---|---|
| Handle | `@mkbhd` |
| Handle URL | `https://youtube.com/@mkbhd` |
| Channel URL | `https://youtube.com/channel/UCBcRF18a7Qf58cCRy5xuWwQ` |
| Channel ID | `UCBcRF18a7Qf58cCRy5xuWwQ` |
| Custom URL | `https://youtube.com/c/mkbhd` |

## Getting Your API Key
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a project → Enable **YouTube Data API v3**
3. Create credentials → API Key
4. Set `YOUTUBE_API_KEY` in `.env`
