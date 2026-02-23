/**
 * OpenRouter — Unified API client for all AI features
 * Docs: https://openrouter.ai/docs
 *
 * All requests go through OpenRouter but use Gemini models:
 *   - Title remix:      google/gemini-2.0-flash
 *   - Thumbnail remix:  google/gemini-2.5-flash-image  (Nano Banana)
 *   - Face placement:   google/gemini-3-pro-image-preview  (Nano Banana Pro)
 */

const OPENROUTER_BASE = 'https://openrouter.ai/api/v1';

const MODELS = {
  titleRemix: 'google/gemini-2.0-flash-001',
  thumbnailRemix: 'google/gemini-2.5-flash-image',
  faceSwap: 'google/gemini-3-pro-image-preview',
} as const;

function headers(apiKey: string) {
  return {
    Authorization: `Bearer ${apiKey}`,
    'Content-Type': 'application/json',
    'HTTP-Referer': 'https://you-snap.app',
    'X-Title': 'YOU-SNAP',
  };
}

// ─── Shared helpers ─────────────────────────────────────────────────────────

async function fetchImageAsBase64(url: string): Promise<string> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch image: ${res.status}`);
  const buffer = await res.arrayBuffer();
  const mimeType = res.headers.get('content-type') ?? 'image/jpeg';
  return `data:${mimeType};base64,${Buffer.from(buffer).toString('base64')}`;
}

function extractImageFromResponse(data: any): string | null {
  const msg = data.choices?.[0]?.message;
  if (!msg) return null;

  // OpenRouter documented format: message.images[].image_url.url
  if (Array.isArray(msg.images)) {
    for (const img of msg.images) {
      if (img.image_url?.url) return img.image_url.url;
    }
  }

  // Content as array of parts (multimodal response)
  if (Array.isArray(msg.content)) {
    for (const part of msg.content) {
      if (part.type === 'image_url' && part.image_url?.url) return part.image_url.url;
      if (part.type === 'image' && part.image?.url) return part.image.url;
    }
  }

  // Content is a base64 data URI string
  if (typeof msg.content === 'string' && msg.content.startsWith('data:image/')) {
    return msg.content;
  }

  // Gemini native format passed through: inline_data in parts
  if (Array.isArray(msg.parts)) {
    for (const part of msg.parts) {
      if (part.inlineData?.data) {
        const mime = part.inlineData.mimeType ?? 'image/png';
        return `data:${mime};base64,${part.inlineData.data}`;
      }
    }
  }

  return null;
}

// ─── Title Remix ────────────────────────────────────────────────────────────

export interface TitleRemixResult {
  variations: string[];
  hooks: string[];
  emotionalAngles: string[];
}

export async function remixTitle(params: {
  title: string;
  channelTitle: string;
  description?: string;
  viewCount?: string;
  apiKey: string;
  model?: string;
}): Promise<TitleRemixResult> {
  const model = params.model ?? MODELS.titleRemix;

  const viewsText = params.viewCount
    ? `${parseInt(params.viewCount).toLocaleString()} views`
    : 'unknown views';

  const prompt = `You are a YouTube title optimization expert specializing in maximizing click-through rate (CTR).

Analyze this video and generate high-performing title remixes:

ORIGINAL TITLE: ${params.title}
CHANNEL: ${params.channelTitle}
DESCRIPTION: ${(params.description ?? '').slice(0, 250) || 'Not provided'}
PERFORMANCE: ${viewsText}

Generate exactly this JSON (no markdown, no explanation, just raw JSON):
{
  "variations": [
    "Title variation 1 - use curiosity/mystery angle",
    "Title variation 2 - use number/list angle",
    "Title variation 3 - use controversy/hot-take angle",
    "Title variation 4 - use authority/experience angle",
    "Title variation 5 - use FOMO/urgency angle"
  ],
  "hooks": [
    "Opening hook sentence 1 for the video description",
    "Opening hook sentence 2 for the video description",
    "Opening hook sentence 3 for the video description"
  ],
  "emotionalAngles": ["angle1", "angle2", "angle3"]
}

Rules:
- Each title 45-70 characters
- Bold, punchy language
- Use power words (secretly, nobody, truth, exposed, warning, revealed, shocking, ultimate)
- Do NOT start multiple titles the same way
- Return ONLY valid JSON`;

  const res = await fetch(`${OPENROUTER_BASE}/chat/completions`, {
    method: 'POST',
    headers: headers(params.apiKey),
    body: JSON.stringify({
      model,
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
      temperature: 0.9,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`OpenRouter error (${res.status}): ${err}`);
  }

  const data = await res.json();
  const text = data.choices?.[0]?.message?.content ?? '';
  const cleaned = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();

  try {
    return JSON.parse(cleaned) as TitleRemixResult;
  } catch {
    return {
      variations: [params.title],
      hooks: ['Watch this video to find out more.'],
      emotionalAngles: ['informative'],
    };
  }
}

// ─── Thumbnail Remix (Nano Banana) ──────────────────────────────────────────

export type ThumbnailStyle = 'cinematic' | 'vibrant' | 'dramatic' | 'minimalist' | 'neon';

export interface RemixResult {
  url: string;
  style: ThumbnailStyle;
}

const stylePrompts: Record<ThumbnailStyle, string> = {
  cinematic:   'cinematic film look with dramatic lighting, high contrast, and a widescreen atmosphere',
  vibrant:     'vibrant and saturated colors with punchy, high-energy pop-art visuals',
  dramatic:    'dark moody atmosphere with deep shadows and intense composition',
  minimalist:  'clean minimalist design with lots of breathing room and bold simple composition',
  neon:        'cyberpunk neon glow effects with dark background and glowing colored edges',
};

export async function remixThumbnail(params: {
  thumbnailUrl: string;
  style: ThumbnailStyle;
  videoTitle?: string;
  apiKey: string;
}): Promise<RemixResult> {
  const thumbDataUri = await fetchImageAsBase64(params.thumbnailUrl);

  const textPrompt = `Remix this YouTube thumbnail in a ${stylePrompts[params.style]} style. Keep the same subject, pose, and any visible text overlays. Enhance the visual impact and make it look like a professional high-CTR YouTube thumbnail. Output in 16:9 aspect ratio.${params.videoTitle ? ` The video is titled: "${params.videoTitle}".` : ''}`;

  const res = await fetch(`${OPENROUTER_BASE}/chat/completions`, {
    method: 'POST',
    headers: headers(params.apiKey),
    body: JSON.stringify({
      model: MODELS.thumbnailRemix,
      modalities: ['image', 'text'],
      messages: [{
        role: 'user',
        content: [
          { type: 'text', text: textPrompt },
          { type: 'image_url', image_url: { url: thumbDataUri } },
        ],
      }],
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Thumbnail remix failed (${res.status}): ${err}`);
  }

  const data = await res.json();
  const imageUrl = extractImageFromResponse(data);
  if (!imageUrl) {
    throw new Error('No image returned from thumbnail remix. The model may not support image output through OpenRouter yet.');
  }

  return { url: imageUrl, style: params.style };
}

export async function generateAllStyleRemixes(params: {
  thumbnailUrl: string;
  videoTitle?: string;
  apiKey: string;
}): Promise<RemixResult[]> {
  const styles: ThumbnailStyle[] = ['cinematic', 'vibrant', 'dramatic'];
  const results = await Promise.allSettled(
    styles.map((style) =>
      remixThumbnail({
        thumbnailUrl: params.thumbnailUrl,
        style,
        videoTitle: params.videoTitle,
        apiKey: params.apiKey,
      })
    )
  );

  return results
    .filter((r): r is PromiseFulfilledResult<RemixResult> => r.status === 'fulfilled')
    .map((r) => r.value);
}

// ─── Face Swap (Nano Banana Pro) ────────────────────────────────────────────

export interface FaceSwapResult {
  url: string;
}

export async function faceSwapThumbnail(params: {
  thumbnailUrl: string;
  userPhotoBase64: string;
  apiKey: string;
}): Promise<FaceSwapResult> {
  const thumbDataUri = await fetchImageAsBase64(params.thumbnailUrl);

  // Ensure the user photo has a proper data URI prefix
  const userPhoto = params.userPhotoBase64.startsWith('data:')
    ? params.userPhotoBase64
    : `data:image/jpeg;base64,${params.userPhotoBase64}`;

  const res = await fetch(`${OPENROUTER_BASE}/chat/completions`, {
    method: 'POST',
    headers: headers(params.apiKey),
    body: JSON.stringify({
      model: MODELS.faceSwap,
      modalities: ['image', 'text'],
      messages: [{
        role: 'user',
        content: [
          {
            type: 'text',
            text: 'Take this YouTube thumbnail (first image) and replace the person or face in it with the person from the second image. Preserve the exact same background, body pose, angle, text overlays, and overall composition. Make the result look completely photorealistic and natural. Output in 16:9 aspect ratio.',
          },
          { type: 'image_url', image_url: { url: thumbDataUri } },
          { type: 'image_url', image_url: { url: userPhoto } },
        ],
      }],
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Face swap failed (${res.status}): ${err}`);
  }

  const data = await res.json();
  const imageUrl = extractImageFromResponse(data);
  if (!imageUrl) {
    throw new Error('No image returned from face swap. The model may not support image output through OpenRouter yet.');
  }

  return { url: imageUrl };
}
