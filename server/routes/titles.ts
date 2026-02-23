import { Router, Request, Response } from 'express';
import { remixTitle } from '../lib/openrouter.js';

const router = Router();

// POST /api/titles/remix
router.post('/remix', async (req: Request, res: Response) => {
  const { title, channelTitle, description, viewCount, model } = req.body as {
    title?: string;
    channelTitle?: string;
    description?: string;
    viewCount?: string;
    model?: string;
  };

  if (!title?.trim()) {
    res.status(400).json({ success: false, error: 'title is required' });
    return;
  }

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    res.status(500).json({ success: false, error: 'OPENROUTER_API_KEY is not configured in .env' });
    return;
  }

  try {
    const result = await remixTitle({
      title: title.trim(),
      channelTitle: channelTitle?.trim() ?? '',
      description,
      viewCount,
      apiKey,
      model,
    });

    res.json({ success: true, data: { originalTitle: title, ...result } });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to remix title';
    res.status(500).json({ success: false, error: message });
  }
});

export default router;
