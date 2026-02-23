import { Router, Request, Response } from 'express';
import { resolveChannelId, getChannelInfo, getChannelVideos } from '../lib/youtube.js';

const router = Router();

function getApiKey(): string {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) throw new Error('YOUTUBE_API_KEY is not configured in .env');
  return key;
}

// POST /api/youtube/channel
router.post('/channel', async (req: Request, res: Response) => {
  const { channelInput } = req.body as { channelInput?: string };

  if (!channelInput?.trim()) {
    res.status(400).json({ success: false, error: 'channelInput is required' });
    return;
  }

  try {
    const apiKey = getApiKey();
    const channelId = await resolveChannelId(channelInput.trim(), apiKey);
    const channel = await getChannelInfo(channelId, apiKey);
    res.json({ success: true, data: channel });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch channel';
    res.status(500).json({ success: false, error: message });
  }
});

// POST /api/youtube/videos
router.post('/videos', async (req: Request, res: Response) => {
  const { channelId, maxResults = 20 } = req.body as {
    channelId?: string;
    maxResults?: number;
  };

  if (!channelId?.trim()) {
    res.status(400).json({ success: false, error: 'channelId is required' });
    return;
  }

  try {
    const apiKey = getApiKey();
    const videos = await getChannelVideos(channelId.trim(), Number(maxResults), apiKey);
    res.json({ success: true, data: videos });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch videos';
    res.status(500).json({ success: false, error: message });
  }
});

export default router;
