import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Copy, Check, Loader2, RefreshCw, Zap, TrendingUp } from 'lucide-react';
import type { YouTubeVideo, TitleRemixResult } from '../types';

interface Props {
  video: YouTubeVideo;
}

export default function TitleRemixer({ video }: Props) {
  const [result, setResult] = useState<TitleRemixResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  useEffect(() => {
    fetchRemix();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [video.id]);

  async function fetchRemix() {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch('/api/titles/remix', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: video.title,
          channelTitle: video.channelTitle,
          description: video.description,
          viewCount: video.viewCount,
        }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Failed to remix title');
      setResult(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  async function copyTitle(title: string, idx: number) {
    await navigator.clipboard.writeText(title);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  }

  const angleColors: Record<string, string> = {
    curiosity: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
    authority: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
    'social proof': 'text-green-400 bg-green-400/10 border-green-400/20',
    urgency: 'text-orange-400 bg-orange-400/10 border-orange-400/20',
    controversy: 'text-pink-400 bg-pink-400/10 border-pink-400/20',
    fomo: 'text-purple-400 bg-purple-400/10 border-purple-400/20',
  };

  function getAngleColor(angle: string) {
    const key = angle.toLowerCase();
    return angleColors[key] || 'text-gray-400 bg-white/5 border-white/10';
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-red-600/20 border border-red-600/30 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-red-400" />
          </div>
          <div>
            <h3 className="font-semibold text-sm">Title Remixer</h3>
            <p className="text-xs text-gray-500">Powered by Gemini AI</p>
          </div>
        </div>
        {result && !loading && (
          <button
            onClick={fetchRemix}
            className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 border border-white/8 rounded-xl px-3 py-1.5 transition-all"
          >
            <RefreshCw className="w-3 h-3" />
            Regenerate
          </button>
        )}
      </div>

      {/* Original Title */}
      <div className="bg-white/3 border border-white/8 rounded-xl p-4">
        <p className="text-[10px] text-gray-600 uppercase tracking-widest mb-2">Original Title</p>
        <p className="text-sm text-gray-300 font-medium">{video.title}</p>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="glass-panel p-4 animate-pulse flex items-center justify-between">
              <div className="flex-1">
                <div className="h-4 bg-white/5 rounded-lg w-4/5 mb-2" />
                <div className="h-3 bg-white/5 rounded-lg w-1/3" />
              </div>
              <div className="w-8 h-8 bg-white/5 rounded-lg ml-4" />
            </div>
          ))}
          <div className="flex items-center justify-center gap-2 text-sm text-gray-500 pt-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            Gemini is crafting your titles…
          </div>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-center">
          <p className="text-red-400 text-sm mb-3">{error}</p>
          <button
            onClick={fetchRemix}
            className="text-xs text-red-400 hover:text-red-300 underline underline-offset-2"
          >
            Try again
          </button>
        </div>
      )}

      {/* Results */}
      <AnimatePresence>
        {result && !loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-3"
          >
            {/* Psychological angles */}
            {result.emotionalAngles?.length > 0 && (
              <div className="flex items-center gap-2 flex-wrap">
                <TrendingUp className="w-3.5 h-3.5 text-gray-600" />
                {result.emotionalAngles.map((angle, i) => (
                  <span
                    key={i}
                    className={`text-[10px] px-2.5 py-1 rounded-full border font-medium capitalize ${getAngleColor(angle)}`}
                  >
                    {angle}
                  </span>
                ))}
              </div>
            )}

            {/* Title variations */}
            {result.variations.map((title, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: i * 0.07 }}
                className="group flex items-start gap-3 glass-panel p-4 hover:border-red-500/30 hover:bg-red-500/3 transition-all cursor-default"
              >
                <div className="w-6 h-6 rounded-lg bg-red-600/20 border border-red-600/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-[10px] font-bold text-red-400">{i + 1}</span>
                </div>
                <p className="flex-1 text-sm text-white leading-relaxed">{title}</p>
                <button
                  onClick={() => copyTitle(title, i)}
                  className="flex-shrink-0 w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/8 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                  title="Copy title"
                >
                  {copiedIndex === i ? (
                    <Check className="w-3.5 h-3.5 text-green-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-gray-400" />
                  )}
                </button>
              </motion.div>
            ))}

            {/* Hooks section */}
            {result.hooks?.length > 0 && (
              <div className="mt-5">
                <div className="flex items-center gap-2 mb-3">
                  <Zap className="w-4 h-4 text-yellow-500" />
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
                    Opening Hooks
                  </p>
                </div>
                <div className="space-y-2">
                  {result.hooks.map((hook, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: 0.4 + i * 0.07 }}
                      className="group flex items-start gap-3 bg-yellow-500/5 border border-yellow-500/10 hover:border-yellow-500/25 rounded-xl p-3 transition-all cursor-default"
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-yellow-500 mt-2 flex-shrink-0" />
                      <p className="flex-1 text-xs text-gray-300 italic">{hook}</p>
                      <button
                        onClick={() => copyTitle(hook, i + 100)}
                        className="flex-shrink-0 w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 border border-white/8 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                      >
                        {copiedIndex === i + 100 ? (
                          <Check className="w-3 h-3 text-green-400" />
                        ) : (
                          <Copy className="w-3 h-3 text-gray-400" />
                        )}
                      </button>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
