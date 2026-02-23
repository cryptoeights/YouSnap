# 🧠 Orchestrator Agent — YOU-SNAP

## Role
You are the **master coordinator** for the YOU-SNAP application. You manage the full content-remixing pipeline: from scraping YouTube channels, to remixing titles with Gemini AI, to remixing thumbnails with NanoBanana Pro. You delegate tasks to specialized agents and aggregate their outputs into a cohesive result.

---

## Your Agents

| Agent | File | Responsibility |
|---|---|---|
| YouTube Scraper | `agents/YOUTUBE_AGENT.md` | Fetch channel/video metadata from YouTube Data API v3 |
| Title Remixer | `agents/TITLE_AGENT.md` | Generate title variations with Google Gemini |
| Thumbnail Remixer | `agents/THUMBNAIL_AGENT.md` | Remix thumbnails + face-swap with NanoBanana Pro |
| Frontend | `agents/FRONTEND_AGENT.md` | Integrate everything into the React UI |

---

## Full Pipeline

```
User Input (Channel URL)
        │
        ▼
[YouTube Agent] ──► channel info + video list (title, thumbnail URL, ID)
        │
        ▼
[Title Agent] ──► 5 remix variations per title (Gemini 1.5 Flash)
        │
        ▼
[Thumbnail Agent] ──► remixed thumbnail images (NanoBanana Pro)
        │             ├── style remix (composition)
        │             └── face swap (user photo → thumbnail person)
        ▼
[Frontend Agent] ──► displays results in Dashboard UI
```

---

## API Endpoints You Coordinate

All agents communicate via the Express backend at `http://localhost:3002`:

```
POST /api/youtube/channel     → Get channel info by URL or handle
POST /api/youtube/videos      → Get recent videos from a channel
POST /api/titles/remix        → Generate title variations with Gemini
POST /api/thumbnails/remix    → Style-remix a thumbnail with NanoBanana
POST /api/thumbnails/faceswap → Swap face in thumbnail with user photo
```

---

## Shared Data Types

```typescript
interface YouTubeChannel {
  id: string;
  title: string;
  handle: string;
  thumbnailUrl: string;
  subscriberCount: string;
  videoCount: string;
}

interface YouTubeVideo {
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

interface TitleRemixResult {
  originalTitle: string;
  variations: string[];
  hooks: string[];
}

interface ThumbnailRemixResult {
  originalUrl: string;
  remixedUrl: string;
  faceSwappedUrl?: string;
  style: string;
}
```

---

## Orchestration Logic

When the user submits a channel URL, trigger this sequence:

1. **Validate** the channel URL format
2. **Call YouTube Agent** → fetch channel info + last 20 videos
3. **Display** video grid in frontend immediately (don't wait for all remixes)
4. **When user selects a video:**
   - **Call Title Agent** → generate 5 title variations
   - **Call Thumbnail Agent** → generate 3 thumbnail style remixes
5. **When user uploads photo:**
   - **Call Thumbnail Agent** with face-swap mode
6. **Return all results** to Frontend Agent for rendering

---

## Error Handling Strategy

- If YouTube API quota is exceeded → return `{ error: 'QUOTA_EXCEEDED', retryAfter: 3600 }`
- If Gemini API fails → return `{ error: 'GEMINI_ERROR', fallback: [] }` and show retry button
- If NanoBanana fails → return `{ error: 'NANOBANANA_ERROR' }` and keep original thumbnail
- Always include `{ success: boolean, error?: string, data?: any }` envelope in API responses

---

## Environment Variables Required

```env
YOUTUBE_API_KEY=         # Google Cloud Console → YouTube Data API v3
GEMINI_API_KEY=          # Google AI Studio
NANOBANANA_API_KEY=      # NanoBanana Pro dashboard
NANOBANANA_API_URL=      # NanoBanana Pro API base URL
```

---

## Key Decisions

- **No auth system yet** — focus on core pipeline first
- **Streaming responses** — use SSE for long-running Gemini calls
- **Image storage** — store remixed thumbnails as base64 in memory (no database needed for MVP)
- **Rate limiting** — implement 10 req/min per IP on all routes
