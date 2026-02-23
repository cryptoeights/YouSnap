import { useState } from 'react';
import { motion } from 'motion/react';
import { Search, Loader2, Youtube, AlertCircle } from 'lucide-react';
import type { YouTubeChannel } from '../types';

interface Props {
  onChannelLoaded: (channel: YouTubeChannel) => void;
}

export default function ChannelInput({ onChannelLoaded }: Props) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const examples = ['@mkbhd', '@veritasium', '@mrbeAST', '@aliabdaal'];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/youtube/channel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channelInput: input.trim() }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Failed to fetch channel');
      onChannelLoaded(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-2xl mx-auto"
    >
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-red-600/20 border border-red-600/30 mb-4">
          <Youtube className="w-7 h-7 text-red-500" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Enter a YouTube Channel</h2>
        <p className="text-gray-400 text-sm">
          Paste a channel URL, handle, or ID to start remixing
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl p-2 pl-4 focus-within:border-red-500/50 transition-colors">
          <Search className="w-5 h-5 text-gray-500 flex-shrink-0" />
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="https://youtube.com/@mkbhd or @mkbhd"
            className="flex-1 bg-transparent outline-none text-white placeholder:text-gray-600 text-sm"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-red-600 to-red-500 rounded-xl text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-opacity flex-shrink-0"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              'Analyze'
            )}
          </button>
        </div>
      </form>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 flex items-center gap-2 text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3"
        >
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {error}
        </motion.div>
      )}

      <div className="mt-5 flex items-center gap-2 flex-wrap justify-center">
        <span className="text-xs text-gray-600">Try:</span>
        {examples.map((ex) => (
          <button
            key={ex}
            onClick={() => setInput(ex)}
            className="text-xs text-gray-500 hover:text-red-400 bg-white/5 hover:bg-red-500/10 border border-white/5 hover:border-red-500/20 rounded-full px-3 py-1 transition-all"
          >
            {ex}
          </button>
        ))}
      </div>
    </motion.div>
  );
}
