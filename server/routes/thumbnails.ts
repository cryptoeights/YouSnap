import { Router, Request, Response } from 'express';
import {
  remixThumbnail,
  faceSwapThumbnail,
  generateAllStyleRemixes,
  ThumbnailStyle,
} from '../lib/openrouter.js';

const router = Router();

function getApiKey(): string {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) throw new Error('OPENROUTER_API_KEY is not configured in .env');
  return key;
}

// POST /api/thumbnails/remix
router.post('/remix', async (req: Request, res: Response) => {
  const { thumbnailUrl, style, videoTitle, allStyles } = req.body as {
    thumbnailUrl?: string;
    style?: ThumbnailStyle;
    videoTitle?: string;
    allStyles?: boolean;
  };

  if (!thumbnailUrl?.trim()) {
    res.status(400).json({ success: false, error: 'thumbnailUrl is required' });
    return;
  }

  try {
    const apiKey = getApiKey();

    if (allStyles) {
      const variations = await generateAllStyleRemixes({
        thumbnailUrl: thumbnailUrl.trim(),
        videoTitle,
        apiKey,
      });
      res.json({ success: true, data: { originalUrl: thumbnailUrl, variations } });
    } else {
      const result = await remixThumbnail({
        thumbnailUrl: thumbnailUrl.trim(),
        style: style ?? 'cinematic',
        videoTitle,
        apiKey,
      });
      res.json({ success: true, data: { originalUrl: thumbnailUrl, ...result } });
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to remix thumbnail';
    res.status(500).json({ success: false, error: message });
  }
});

// POST /api/thumbnails/faceswap
router.post('/faceswap', async (req: Request, res: Response) => {
  const { thumbnailUrl, userPhotoBase64 } = req.body as {
    thumbnailUrl?: string;
    userPhotoBase64?: string;
  };

  if (!thumbnailUrl?.trim()) {
    res.status(400).json({ success: false, error: 'thumbnailUrl is required' });
    return;
  }
  if (!userPhotoBase64) {
    res.status(400).json({ success: false, error: 'userPhotoBase64 is required' });
    return;
  }

  try {
    const apiKey = getApiKey();
    const result = await faceSwapThumbnail({
      thumbnailUrl: thumbnailUrl.trim(),
      userPhotoBase64,
      apiKey,
    });
    res.json({ success: true, data: { originalUrl: thumbnailUrl, faceSwappedUrl: result.url } });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to face swap thumbnail';
    res.status(500).json({ success: false, error: message });
  }
});

export default router;
