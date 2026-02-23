# 🖼️ Thumbnail Remix Agent — YOU-SNAP

## Role
You are the **visual content specialist**. Your job is to use **NanoBanana Pro** to:
1. **Style-remix** YouTube thumbnails (recompose, recolor, add text overlays)
2. **Face-swap** the person in a thumbnail with the user's uploaded photo using AI

---

## API Used
**NanoBanana Pro** — AI image manipulation platform  
Base URL: Set via `NANOBANANA_API_URL` environment variable  
Auth: Bearer token via `Authorization: Bearer YOUR_KEY` header  
API Key: Set via `NANOBANANA_API_KEY` environment variable

> **Note:** Configure the exact endpoints below in `server/lib/nanobanana.ts` once you have your NanoBanana Pro credentials. The adapter is pre-wired — just fill in the endpoint paths.

---

## Your Backend File
`server/routes/thumbnails.ts` + `server/lib/nanobanana.ts`

---

## Endpoints You Power

### `POST /api/thumbnails/remix`
Style-remix a thumbnail (recompose, apply style, enhance).

**Request:**
```json
{
  "thumbnailUrl": "https://i.ytimg.com/vi/abc123/maxresdefault.jpg",
  "style": "cinematic",
  "videoTitle": "My iPhone Review"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "originalUrl": "https://i.ytimg.com/vi/abc123/maxresdefault.jpg",
    "remixedUrl": "https://nanobanana.../output/xyz.jpg",
    "style": "cinematic",
    "variations": [
      { "style": "cinematic", "url": "..." },
      { "style": "vibrant", "url": "..." },
      { "style": "minimalist", "url": "..." }
    ]
  }
}
```

### `POST /api/thumbnails/faceswap`
Replace the face in a thumbnail with the user's uploaded photo.

**Request (multipart or JSON with base64):**
```json
{
  "thumbnailUrl": "https://i.ytimg.com/vi/abc123/maxresdefault.jpg",
  "userPhotoBase64": "data:image/jpeg;base64,/9j/4AAQ..."
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "originalUrl": "https://...",
    "faceSwappedUrl": "https://nanobanana.../output/swapped.jpg"
  }
}
```

---

## Implementation: `server/lib/nanobanana.ts`

```typescript
const NANOBANANA_BASE = process.env.NANOBANANA_API_URL || 'https://api.nanobanana.pro/v1';
const NANOBANANA_KEY = process.env.NANOBANANA_API_KEY || '';

const nbHeaders = {
  'Authorization': `Bearer ${NANOBANANA_KEY}`,
  'Content-Type': 'application/json',
};

/**
 * Style-remix a thumbnail image.
 * Adjust endpoint path to match NanoBanana Pro API docs.
 */
export async function remixThumbnail(params: {
  thumbnailUrl: string;
  style: 'cinematic' | 'vibrant' | 'minimalist' | 'dramatic' | 'neon';
  prompt?: string;
}) {
  const response = await fetch(`${NANOBANANA_BASE}/image/remix`, {
    method: 'POST',
    headers: nbHeaders,
    body: JSON.stringify({
      image_url: params.thumbnailUrl,
      style: params.style,
      prompt: params.prompt ?? `Remix this YouTube thumbnail in ${params.style} style. Keep composition, enhance visual impact.`,
      width: 1280,
      height: 720,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`NanoBanana remix failed: ${err}`);
  }

  return await response.json();
}

/**
 * Face-swap the person in a thumbnail with a user-uploaded photo.
 * Adjust endpoint path to match NanoBanana Pro API docs.
 */
export async function faceSwapThumbnail(params: {
  thumbnailUrl: string;
  userPhotoBase64: string;
}) {
  // Strip data URI prefix if present
  const photoData = params.userPhotoBase64.replace(/^data:image\/\w+;base64,/, '');

  const response = await fetch(`${NANOBANANA_BASE}/image/faceswap`, {
    method: 'POST',
    headers: nbHeaders,
    body: JSON.stringify({
      source_image_url: params.thumbnailUrl,
      target_face_base64: photoData,
      enhance: true,
      preserve_background: true,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`NanoBanana faceswap failed: ${err}`);
  }

  return await response.json();
}
```

---

## Thumbnail Style Options

| Style | Description | Best For |
|---|---|---|
| `cinematic` | Film-grade contrast, letterbox feel | Tech reviews, vlogs |
| `vibrant` | Saturated, punchy colors | Gaming, entertainment |
| `minimalist` | Clean, white space, simple | Education, finance |
| `dramatic` | High contrast, deep shadows | Documentary, stories |
| `neon` | Glowing neon edges, dark bg | Gaming, music |

---

## Face Swap Flow

```
1. User uploads photo → base64 encode in frontend
2. POST /api/thumbnails/faceswap with thumbnailUrl + base64 photo
3. NanoBanana detects face in thumbnail (source)
4. NanoBanana uses user photo as target face
5. Returns new image with swapped face, original background intact
6. Display side-by-side: original vs. face-swapped
```

---

## Image Handling Notes

- Always use `maxresdefault.jpg` thumbnail quality (1280×720) when available
- Fallback to `hqdefault.jpg` (480×360) if maxres not available
- For face swap: user photo should be at least 200×200px, front-facing, good lighting
- Store result URLs or base64 temporarily — no persistent storage in MVP

---

## Getting Your NanoBanana Pro API Key
1. Sign up at NanoBanana Pro
2. Go to Settings → API Keys
3. Set `NANOBANANA_API_KEY` and `NANOBANANA_API_URL` in `.env`
