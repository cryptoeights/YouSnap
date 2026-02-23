import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Play,
  Users,
  Video,
  ChevronRight,
  Sparkles,
  Image,
  LayoutGrid,
  X,
} from 'lucide-react';
import ChannelInput from '../components/ChannelInput';
import VideoCard from '../components/VideoCard';
import TitleRemixer from '../components/TitleRemixer';
import ThumbnailRemixer from '../components/ThumbnailRemixer';
import type { YouTubeChannel, YouTubeVideo } from '../types';

interface Props {
  onBack: () => void;
}

type Step = 'channel' | 'videos' | 'remix';

function formatBig(n: string) {
  const num = parseInt(n || '0');
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + 'M';
  if (num >= 1_000) return (num / 1_000).toFixed(1) + 'K';
  return num.toString();
}

export default function Dashboard({ onBack }: Props) {
  const [step, setStep] = useState<Step>('channel');
  const [channel, setChannel] = useState<YouTubeChannel | null>(null);
  const [videos, setVideos] = useState<YouTubeVideo[]>([]);
  const [loadingVideos, setLoadingVideos] = useState(false);
  const [videosError, setVideosError] = useState<string | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<YouTubeVideo | null>(null);
  const [activeTab, setActiveTab] = useState<'titles' | 'thumbnails'>('titles');

  async function handleChannelLoaded(ch: YouTubeChannel) {
    setChannel(ch);
    setStep('videos');
    setLoadingVideos(true);
    setVideosError(null);
    setVideos([]);

    try {
      const res = await fetch('/api/youtube/videos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channelId: ch.id, maxResults: 20 }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setVideos(data.data);
    } catch (err) {
      setVideosError(err instanceof Error ? err.message : 'Failed to load videos');
    } finally {
      setLoadingVideos(false);
    }
  }

  function selectVideo(v: YouTubeVideo) {
    setSelectedVideo(v);
    setStep('remix');
    setActiveTab('titles');
  }

  function resetToChannel() {
    setStep('channel');
    setChannel(null);
    setVideos([]);
    setSelectedVideo(null);
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white relative overflow-hidden">
      {/* Background glows */}
      <div className="absolute top-0 left-[-10%] w-[40%] h-[40%] bg-red-600/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 right-[-10%] w-[35%] h-[35%] bg-red-600/8 blur-[120px] rounded-full pointer-events-none" />

      {/* Topbar */}
      <header className="sticky top-0 z-50 border-b border-white/6 bg-[#0a0a0a]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-4">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>

          <div className="w-px h-5 bg-white/10" />

          {/* Logo */}
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-sm tracking-wide">YOU</span>
            <div className="w-5 h-5 bg-red-600 rounded-full flex items-center justify-center">
              <Play className="w-2.5 h-2.5 text-white fill-white ml-[1px]" />
            </div>
            <span className="font-bold text-sm tracking-wide">SNAP</span>
          </div>

          {/* Breadcrumb */}
          <div className="flex items-center gap-2 ml-4 text-xs text-gray-600">
            <button
              onClick={resetToChannel}
              className={`transition-colors ${step === 'channel' ? 'text-white font-medium' : 'hover:text-gray-400'}`}
            >
              Channel
            </button>
            {channel && (
              <>
                <ChevronRight className="w-3 h-3" />
                <button
                  onClick={() => setStep('videos')}
                  className={`transition-colors ${step === 'videos' ? 'text-white font-medium' : 'hover:text-gray-400'}`}
                >
                  {channel.title}
                </button>
              </>
            )}
            {selectedVideo && (
              <>
                <ChevronRight className="w-3 h-3" />
                <span className="text-white font-medium truncate max-w-[180px]">
                  {selectedVideo.title}
                </span>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <AnimatePresence mode="wait">

          {/* ── Step 1: Channel Input ── */}
          {step === 'channel' && (
            <motion.div
              key="channel"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.4 }}
              className="flex flex-col items-center justify-center min-h-[60vh] pt-8"
            >
              <ChannelInput onChannelLoaded={handleChannelLoaded} />
            </motion.div>
          )}

          {/* ── Step 2: Video Grid ── */}
          {step === 'videos' && channel && (
            <motion.div
              key="videos"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.4 }}
            >
              {/* Channel header */}
              <div className="flex items-center gap-4 mb-8 glass-panel p-4">
                <img
                  src={channel.thumbnailUrl}
                  alt={channel.title}
                  className="w-14 h-14 rounded-2xl object-cover border border-white/10"
                />
                <div className="flex-1 min-w-0">
                  <h2 className="font-bold text-lg truncate">{channel.title}</h2>
                  <p className="text-sm text-gray-500">{channel.handle}</p>
                </div>
                <div className="flex items-center gap-6 text-center">
                  <div>
                    <div className="flex items-center gap-1.5 text-gray-400 text-xs mb-1">
                      <Users className="w-3.5 h-3.5" /> Subscribers
                    </div>
                    <p className="font-bold text-white">{formatBig(channel.subscriberCount)}</p>
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 text-gray-400 text-xs mb-1">
                      <Video className="w-3.5 h-3.5" /> Videos
                    </div>
                    <p className="font-bold text-white">{formatBig(channel.videoCount)}</p>
                  </div>
                </div>
              </div>

              {/* Section header */}
              <div className="flex items-center gap-2 mb-5">
                <LayoutGrid className="w-4 h-4 text-red-400" />
                <h3 className="font-semibold">Latest Videos</h3>
                <span className="text-xs text-gray-600 ml-1">— click to remix</span>
              </div>

              {/* Loading skeletons */}
              {loadingVideos && (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                  {[...Array(10)].map((_, i) => (
                    <div key={i} className="glass-panel overflow-hidden animate-pulse">
                      <div className="aspect-video bg-white/5" />
                      <div className="p-3 space-y-2">
                        <div className="h-3 bg-white/5 rounded-full w-4/5" />
                        <div className="h-3 bg-white/5 rounded-full w-3/5" />
                        <div className="h-2.5 bg-white/5 rounded-full w-2/5 mt-3" />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Error */}
              {videosError && (
                <div className="flex items-center gap-2 text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
                  {videosError}
                </div>
              )}

              {/* Video grid */}
              {!loadingVideos && videos.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                  {videos.map((v, i) => (
                    <VideoCard
                      key={v.id}
                      video={v}
                      selected={selectedVideo?.id === v.id}
                      onClick={() => selectVideo(v)}
                      index={i}
                    />
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* ── Step 3: Remix Panel ── */}
          {step === 'remix' && selectedVideo && (
            <motion.div
              key="remix"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.4 }}
            >
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

                {/* Left: Video preview + info */}
                <div className="lg:col-span-2 space-y-4">
                  {/* Video card */}
                  <div className="glass-panel overflow-hidden">
                    <div className="relative aspect-video bg-white/5">
                      <img
                        src={selectedVideo.thumbnailUrl}
                        alt={selectedVideo.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                      <a
                        href={`https://youtube.com/watch?v=${selectedVideo.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="absolute bottom-3 left-3 flex items-center gap-1.5 bg-red-600/90 backdrop-blur text-white text-xs font-semibold px-3 py-1.5 rounded-full hover:bg-red-500 transition-colors"
                      >
                        <Play className="w-3 h-3 fill-white" /> Watch Original
                      </a>
                    </div>
                    <div className="p-4">
                      <p className="font-semibold text-sm leading-snug mb-2">
                        {selectedVideo.title}
                      </p>
                      <p className="text-xs text-gray-500">{selectedVideo.channelTitle}</p>
                    </div>
                  </div>

                  {/* Change video button */}
                  <button
                    onClick={() => setStep('videos')}
                    className="w-full py-2.5 text-sm text-gray-400 hover:text-white border border-white/8 hover:border-white/15 rounded-xl flex items-center justify-center gap-2 transition-all hover:bg-white/3"
                  >
                    <X className="w-4 h-4" />
                    Choose a different video
                  </button>

                  {/* Stats */}
                  <div className="glass-panel p-4 grid grid-cols-2 gap-3 text-center">
                    {[
                      { label: 'Views', value: formatBig(selectedVideo.viewCount) },
                      { label: 'Likes', value: formatBig(selectedVideo.likeCount) },
                    ].map((s) => (
                      <div key={s.label}>
                        <p className="text-lg font-bold">{s.value}</p>
                        <p className="text-xs text-gray-600">{s.label}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right: Remix panel */}
                <div className="lg:col-span-3">
                  {/* Tab switcher */}
                  <div className="flex gap-2 mb-6 bg-white/3 border border-white/8 rounded-2xl p-1">
                    <button
                      onClick={() => setActiveTab('titles')}
                      className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all ${
                        activeTab === 'titles'
                          ? 'bg-gradient-to-r from-red-600 to-red-500 text-white shadow-[0_0_15px_rgba(239,68,68,0.3)]'
                          : 'text-gray-500 hover:text-white'
                      }`}
                    >
                      <Sparkles className="w-4 h-4" />
                      Remix Titles
                    </button>
                    <button
                      onClick={() => setActiveTab('thumbnails')}
                      className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all ${
                        activeTab === 'thumbnails'
                          ? 'bg-gradient-to-r from-purple-600 to-purple-500 text-white shadow-[0_0_15px_rgba(147,51,234,0.3)]'
                          : 'text-gray-500 hover:text-white'
                      }`}
                    >
                      <Image className="w-4 h-4" />
                      Remix Thumbnails
                    </button>
                  </div>

                  {/* Tab content */}
                  <div className="glass-panel p-5">
                    <AnimatePresence mode="wait">
                      {activeTab === 'titles' && (
                        <motion.div
                          key="titles-tab"
                          initial={{ opacity: 0, x: -12 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 12 }}
                          transition={{ duration: 0.25 }}
                        >
                          <TitleRemixer video={selectedVideo} />
                        </motion.div>
                      )}
                      {activeTab === 'thumbnails' && (
                        <motion.div
                          key="thumbnails-tab"
                          initial={{ opacity: 0, x: 12 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -12 }}
                          transition={{ duration: 0.25 }}
                        >
                          <ThumbnailRemixer video={selectedVideo} />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </main>
    </div>
  );
}
