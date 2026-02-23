import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Image, Upload, Loader2, Download, RefreshCw, User, Wand2, AlertCircle } from 'lucide-react';
import type { YouTubeVideo } from '../types';

interface RemixVariant {
  style: string;
  url: string;
}

interface Props {
  video: YouTubeVideo;
}

const STYLES = ['cinematic', 'vibrant', 'dramatic'] as const;

const STYLE_META: Record<string, { label: string; desc: string; color: string }> = {
  cinematic: { label: 'Cinematic', desc: 'Film-grade contrast', color: 'text-blue-400' },
  vibrant:   { label: 'Vibrant',   desc: 'Punchy & saturated',  color: 'text-yellow-400' },
  dramatic:  { label: 'Dramatic',  desc: 'Dark & moody',        color: 'text-purple-400' },
};

export default function ThumbnailRemixer({ video }: Props) {
  const [remixes, setRemixes] = useState<RemixVariant[]>([]);
  const [faceSwapped, setFaceSwapped] = useState<string | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<string | null>(null);
  const [loadingRemix, setLoadingRemix] = useState(false);
  const [loadingFaceSwap, setLoadingFaceSwap] = useState(false);
  const [remixError, setRemixError] = useState<string | null>(null);
  const [faceSwapError, setFaceSwapError] = useState<string | null>(null);
  const [userPhotoPreview, setUserPhotoPreview] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function generateRemixes() {
    setLoadingRemix(true);
    setRemixError(null);
    setRemixes([]);

    try {
      const res = await fetch('/api/thumbnails/remix', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          thumbnailUrl: video.thumbnailUrl,
          videoTitle: video.title,
          allStyles: true,
        }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setRemixes(data.data.variations ?? []);
    } catch (err) {
      setRemixError(err instanceof Error ? err.message : 'Remix failed');
    } finally {
      setLoadingRemix(false);
    }
  }

  async function handlePhotoUpload(file: File) {
    if (!file.type.startsWith('image/')) return;

    // Preview
    const reader = new FileReader();
    reader.onload = (e) => setUserPhotoPreview(e.target?.result as string);
    reader.readAsDataURL(file);

    // Convert to base64 for API
    const toBase64 = (f: File): Promise<string> =>
      new Promise((resolve) => {
        const r = new FileReader();
        r.onload = (ev) => resolve(ev.target?.result as string);
        r.readAsDataURL(f);
      });

    const base64 = await toBase64(file);
    await runFaceSwap(base64);
  }

  async function runFaceSwap(userPhotoBase64: string) {
    setLoadingFaceSwap(true);
    setFaceSwapError(null);
    setFaceSwapped(null);

    try {
      const res = await fetch('/api/thumbnails/faceswap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          thumbnailUrl: video.thumbnailUrl,
          userPhotoBase64,
        }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setFaceSwapped(data.data.faceSwappedUrl);
    } catch (err) {
      setFaceSwapError(err instanceof Error ? err.message : 'Face swap failed');
    } finally {
      setLoadingFaceSwap(false);
    }
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handlePhotoUpload(file);
  }, [video.thumbnailUrl]);

  function downloadImage(url: string, name: string) {
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
  }

  const activeRemix = selectedStyle ? remixes.find((r) => r.style === selectedStyle) : remixes[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-purple-600/20 border border-purple-600/30 flex items-center justify-center">
            <Wand2 className="w-4 h-4 text-purple-400" />
          </div>
          <div>
            <h3 className="font-semibold text-sm">Thumbnail Remixer</h3>
            <p className="text-xs text-gray-500">Powered by NanoBanana Pro</p>
          </div>
        </div>
      </div>

      {/* Original vs Remixed */}
      <div className="grid grid-cols-2 gap-4">
        {/* Original */}
        <div>
          <p className="text-[10px] text-gray-600 uppercase tracking-widest mb-2 flex items-center gap-1">
            <Image className="w-3 h-3" /> Original
          </p>
          <div className="aspect-video rounded-xl overflow-hidden bg-white/5 border border-white/8">
            <img src={video.thumbnailUrl} alt="Original" className="w-full h-full object-cover" />
          </div>
        </div>

        {/* Remixed */}
        <div>
          <p className="text-[10px] text-gray-600 uppercase tracking-widest mb-2 flex items-center gap-1">
            <Wand2 className="w-3 h-3" /> Remixed
          </p>
          <div className="aspect-video rounded-xl overflow-hidden bg-white/5 border border-white/8 relative">
            {loadingRemix && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
                <Loader2 className="w-6 h-6 text-purple-400 animate-spin" />
                <p className="text-[10px] text-gray-500">Remixing…</p>
              </div>
            )}
            {activeRemix && !loadingRemix && (
              <>
                <img src={activeRemix.url} alt="Remixed" className="w-full h-full object-cover" />
                <button
                  onClick={() => downloadImage(activeRemix.url, `remixed-${video.id}.jpg`)}
                  className="absolute bottom-2 right-2 w-8 h-8 bg-black/60 backdrop-blur rounded-lg flex items-center justify-center hover:bg-black/80 transition-colors"
                >
                  <Download className="w-3.5 h-3.5 text-white" />
                </button>
              </>
            )}
            {!activeRemix && !loadingRemix && (
              <div className="absolute inset-0 flex items-center justify-center">
                <p className="text-xs text-gray-600">Click Generate to remix</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Style selector */}
      <div className="flex items-center gap-2">
        {STYLES.map((style) => {
          const meta = STYLE_META[style];
          const active = (selectedStyle ?? STYLES[0]) === style;
          return (
            <button
              key={style}
              onClick={() => setSelectedStyle(style)}
              className={`flex-1 rounded-xl p-2.5 border text-left transition-all ${
                active
                  ? 'border-white/20 bg-white/8'
                  : 'border-white/6 bg-white/3 hover:border-white/12'
              }`}
            >
              <p className={`text-xs font-semibold ${active ? meta.color : 'text-gray-400'}`}>
                {meta.label}
              </p>
              <p className="text-[10px] text-gray-600 mt-0.5">{meta.desc}</p>
            </button>
          );
        })}
      </div>

      {remixError && (
        <div className="flex items-center gap-2 text-red-400 text-xs bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2.5">
          <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
          {remixError}
        </div>
      )}

      <button
        onClick={generateRemixes}
        disabled={loadingRemix}
        className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-purple-500 text-sm font-semibold flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity shadow-[0_0_20px_rgba(147,51,234,0.25)]"
      >
        {loadingRemix ? (
          <><Loader2 className="w-4 h-4 animate-spin" /> Generating remixes…</>
        ) : (
          <><RefreshCw className="w-4 h-4" /> Generate {STYLES.length} Style Remixes</>
        )}
      </button>

      {/* Divider */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-px bg-white/8" />
        <span className="text-xs text-gray-600">or</span>
        <div className="flex-1 h-px bg-white/8" />
      </div>

      {/* Face Swap Section */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <User className="w-4 h-4 text-red-400" />
          <p className="text-sm font-semibold">Replace Face with Yours</p>
        </div>
        <p className="text-xs text-gray-500 mb-4">
          Upload a front-facing photo and AI will place your face into the thumbnail.
        </p>

        <div className="grid grid-cols-2 gap-4">
          {/* Upload zone */}
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handlePhotoUpload(e.target.files[0])}
            />
            <div
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`aspect-video rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-2 cursor-pointer transition-all ${
                dragging
                  ? 'border-red-500/60 bg-red-500/10'
                  : userPhotoPreview
                  ? 'border-white/15 p-0 overflow-hidden'
                  : 'border-white/15 hover:border-red-500/40 hover:bg-red-500/5'
              }`}
            >
              {userPhotoPreview ? (
                <img src={userPhotoPreview} alt="Your photo" className="w-full h-full object-cover rounded-xl" />
              ) : (
                <>
                  <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
                    <Upload className="w-5 h-5 text-gray-500" />
                  </div>
                  <p className="text-xs text-gray-500 text-center px-3">
                    Drop your photo here<br />or click to upload
                  </p>
                  <p className="text-[10px] text-gray-700">JPG, PNG, WEBP</p>
                </>
              )}
            </div>
            {userPhotoPreview && (
              <button
                onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                className="mt-2 w-full text-xs text-gray-500 hover:text-white text-center py-1.5 border border-white/8 rounded-xl hover:bg-white/5 transition-all"
              >
                Change photo
              </button>
            )}
          </div>

          {/* Face swap result */}
          <div>
            <div className="aspect-video rounded-xl overflow-hidden bg-white/5 border border-white/8 relative">
              {loadingFaceSwap && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
                  <Loader2 className="w-6 h-6 text-red-400 animate-spin" />
                  <p className="text-[10px] text-gray-500">Swapping face…</p>
                </div>
              )}
              <AnimatePresence>
                {faceSwapped && !loadingFaceSwap && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="relative w-full h-full"
                  >
                    <img src={faceSwapped} alt="Face swapped" className="w-full h-full object-cover" />
                    <button
                      onClick={() => downloadImage(faceSwapped, `faceswap-${video.id}.jpg`)}
                      className="absolute bottom-2 right-2 w-8 h-8 bg-black/60 backdrop-blur rounded-lg flex items-center justify-center hover:bg-black/80 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5 text-white" />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
              {!faceSwapped && !loadingFaceSwap && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5">
                  <User className="w-6 h-6 text-gray-700" />
                  <p className="text-[10px] text-gray-700">Your face here</p>
                </div>
              )}
            </div>

            {faceSwapError && (
              <div className="mt-2 flex items-start gap-1.5 text-red-400 text-[10px] bg-red-500/10 border border-red-500/20 rounded-lg px-2.5 py-2">
                <AlertCircle className="w-3 h-3 flex-shrink-0 mt-0.5" />
                {faceSwapError}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
