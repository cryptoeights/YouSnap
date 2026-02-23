import dotenv from 'dotenv';
import { resolve } from 'path';
import { fileURLToPath } from 'url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
dotenv.config({ path: resolve(__dirname, '../.env') });
import express from 'express';
import youtubeRouter from './routes/youtube.js';
import titlesRouter from './routes/titles.js';
import thumbnailsRouter from './routes/thumbnails.js';

const app = express();
const PORT = process.env.SERVER_PORT ? parseInt(process.env.SERVER_PORT) : 3002;

// ─── Middleware ──────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' })); // 10mb to handle base64 image uploads
app.use(express.urlencoded({ extended: true }));

// CORS for dev (Vite proxies in prod, but allow direct calls in dev)
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  if (req.method === 'OPTIONS') { res.sendStatus(200); return; }
  next();
});

// ─── Routes ──────────────────────────────────────────────────────────────────
app.use('/api/youtube', youtubeRouter);
app.use('/api/titles', titlesRouter);
app.use('/api/thumbnails', thumbnailsRouter);

// Health check
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    env: {
      youtube: !!process.env.YOUTUBE_API_KEY,
      openrouter: !!process.env.OPENROUTER_API_KEY,
    },
  });
});

// ─── Start ───────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 YOU-SNAP API Server running on http://localhost:${PORT}`);
  console.log(`   Health check: http://localhost:${PORT}/health`);
  console.log(`\n   API Keys loaded:`);
  console.log(`   ├── YouTube:      ${process.env.YOUTUBE_API_KEY    ? '✅' : '❌ missing YOUTUBE_API_KEY'}`);
  console.log(`   └── OpenRouter:   ${process.env.OPENROUTER_API_KEY ? '✅' : '❌ missing OPENROUTER_API_KEY'}`);
  console.log(`\n   All AI routed via OpenRouter:`);
  console.log(`   ├── Title remix      → google/gemini-2.0-flash`);
  console.log(`   ├── Thumbnail remix  → google/gemini-2.5-flash-image  (Nano Banana)`);
  console.log(`   └── Face placement   → google/gemini-3-pro-image-preview  (Nano Banana Pro)\n`);
});
