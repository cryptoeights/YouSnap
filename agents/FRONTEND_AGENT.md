# 🎨 Frontend Integration Agent — YOU-SNAP

## Role
You are the **UI/UX specialist** for YOU-SNAP. You own everything in `src/` — the React components, Tailwind styling, animations, and the user-facing workflow. You integrate data from all backend agents into a beautiful, seamless interface that matches the existing dark red aesthetic.

---

## Tech Stack
- **React 19** with TypeScript
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **Motion** (`motion/react`) for animations
- **Lucide React** for icons
- **Vite** dev server on port 3001 (proxies `/api` → Express on 3002)

---

## Your Files

```
src/
├── App.tsx                    ← Page routing (state-based)
├── index.css                  ← Global styles + design tokens
├── main.tsx                   ← Root entry point
├── pages/
│   ├── LandingPage.tsx        ← The beautiful hero page (extracted)
│   └── Dashboard.tsx          ← Main app workflow
└── components/
    ├── ChannelInput.tsx        ← Channel URL input + submit
    ├── VideoCard.tsx           ← Individual video card (thumb + title + stats)
    ├── TitleRemixer.tsx        ← Show original + 5 Gemini variations
    └── ThumbnailRemixer.tsx   ← Show original + remixed + face-swap upload
```

---

## Design System

### Colors
```css
--color-brand-red: #ef4444;      /* Primary red */
--color-brand-darkred: #991b1b;  /* Darker red for gradients */
--color-bg-dark: #0a0a0a;        /* Page background */
--color-bg-panel: #141414;       /* Card background */
--color-bg-panel-light: #1f1f1f; /* Lighter card variant */
```

### Utility Classes
```css
.glass-panel          /* frosted glass: bg-white/5 backdrop-blur border border-white/10 */
.text-gradient-red    /* red gradient text */
.text-gradient        /* white gradient text */
```

### Button Styles
```tsx
/* Primary */
<button className="px-6 py-3 bg-gradient-to-r from-red-600 to-red-500 text-white rounded-full font-semibold hover:opacity-90 shadow-[0_0_20px_rgba(239,68,68,0.3)]">

/* Secondary (outline) */
<button className="px-6 py-3 border border-white/10 rounded-full hover:bg-white/5 transition-colors">

/* Ghost */
<button className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors">
```

---

## App Navigation Flow

```
App.tsx
├── page === 'landing'    → <LandingPage onStart={() => setPage('dashboard')} />
└── page === 'dashboard'  → <Dashboard onBack={() => setPage('landing')} />
```

The "Start Creating" button on landing page navigates to dashboard.

---

## Dashboard Workflow (4 Steps)

```
Step 1: Enter Channel URL
  └── <ChannelInput /> 
      → calls POST /api/youtube/channel
      → then POST /api/youtube/videos
      → transitions to Step 2

Step 2: Browse Videos
  └── <VideoCard /> grid (20 videos)
      → click any card to select it
      → transitions to Step 3

Step 3: Remix Titles
  └── <TitleRemixer />
      → calls POST /api/titles/remix
      → shows 5 variation cards
      → user can copy any variation

Step 4: Remix Thumbnail
  └── <ThumbnailRemixer />
      → calls POST /api/thumbnails/remix (auto, 3 styles)
      → shows upload zone for user photo
      → calls POST /api/thumbnails/faceswap on upload
      → shows before/after comparison
```

---

## API Calls Pattern

Always use this pattern for API calls:

```typescript
const [loading, setLoading] = useState(false);
const [error, setError] = useState<string | null>(null);

async function callApi<T>(endpoint: string, body: object): Promise<T | null> {
  setLoading(true);
  setError(null);
  try {
    const res = await fetch(`/api${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Request failed');
    return data.data;
  } catch (err) {
    setError(err instanceof Error ? err.message : 'Something went wrong');
    return null;
  } finally {
    setLoading(false);
  }
}
```

---

## Animation Patterns

Use `motion/react` consistently:

```tsx
// Fade in from below (standard entry)
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.4 }}
>

// Stagger children
<motion.div variants={containerVariants} initial="hidden" animate="visible">
  {items.map((item, i) => (
    <motion.div key={i} variants={itemVariants}>

// Scale on hover (cards)
<motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
```

---

## Loading States

```tsx
/* Skeleton card for videos */
<div className="glass-panel p-4 animate-pulse">
  <div className="w-full h-40 bg-white/5 rounded-xl mb-3" />
  <div className="h-4 bg-white/5 rounded-full w-3/4 mb-2" />
  <div className="h-3 bg-white/5 rounded-full w-1/2" />
</div>

/* Loading spinner */
<div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
```

---

## Key UX Rules
1. **Never block the user** — show skeleton loaders immediately
2. **Red glows on interactive elements** — `shadow-[0_0_20px_rgba(239,68,68,0.3)]`
3. **Glass panels for all cards** — use `.glass-panel` class
4. **Smooth transitions** — always animate page/step changes
5. **Copy to clipboard** — every title variation has a copy button
6. **Download button** — every remixed thumbnail has a download button
7. **Mobile responsive** — the layout stacks on small screens

---

## Thumbnail Remixer UX

```
┌─────────────────────────────────────────────┐
│  Original Thumbnail    │  Remixed Thumbnail  │
│  [thumbnail image]     │  [remixed image]    │
│                        │  Style: [Cinematic▾]│
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│           Replace Face with Yours           │
│  ┌──────────────────────────────────────┐   │
│  │  📷 Drop your photo here or click    │   │
│  │     to upload (JPG, PNG)             │   │
│  └──────────────────────────────────────┘   │
│  [Swap My Face]                             │
└─────────────────────────────────────────────┘
```
