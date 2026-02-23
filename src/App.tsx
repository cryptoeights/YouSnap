import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  ChevronDown,
  Clock,
  Moon,
  Play,
  Sparkles,
  Star,
} from 'lucide-react';
import Dashboard from './pages/Dashboard';

type Page = 'landing' | 'dashboard';

export default function App() {
  const [page, setPage] = useState<Page>('landing');

  return (
    <AnimatePresence mode="wait">
      {page === 'landing' ? (
        <motion.div
          key="landing"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.35 }}
        >
          <LandingPage onStart={() => setPage('dashboard')} />
        </motion.div>
      ) : (
        <motion.div
          key="dashboard"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
        >
          <Dashboard onBack={() => setPage('landing')} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function LandingPage({ onStart }: { onStart: () => void }) {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white font-sans relative overflow-hidden flex flex-col items-center">
      {/* Background Red Glows */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-red-600/20 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-red-600/10 blur-[120px] rounded-full pointer-events-none" />

      {/* Navbar */}
      <nav className="w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between relative z-50">
        <div className="flex items-center gap-8">
          <a href="#" className="text-sm font-medium hover:text-red-400 transition-colors">
            Home
          </a>
          <button className="flex items-center gap-1 text-sm font-medium hover:text-red-400 transition-colors">
            Thumbnails <ChevronDown className="w-4 h-4" />
          </button>
          <button className="flex items-center gap-1 text-sm font-medium hover:text-red-400 transition-colors">
            Legal <ChevronDown className="w-4 h-4" />
          </button>
          <a href="#" className="text-sm font-medium hover:text-red-400 transition-colors">
            Pricing
          </a>
        </div>

        {/* Logo */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-black/40 backdrop-blur-md px-6 py-2 rounded-full border border-white/5 flex items-center gap-2">
          <span className="font-bold text-xl tracking-wide">YOU</span>
          <div className="w-6 h-6 bg-red-600 rounded-full flex items-center justify-center">
            <Play className="w-3 h-3 text-white fill-white ml-[2px]" />
          </div>
          <span className="font-bold text-xl tracking-wide">SNAP</span>
        </div>

        <div className="flex items-center gap-4">
          <button className="p-2 rounded-full border border-white/10 hover:bg-white/5 transition-colors">
            <Moon className="w-4 h-4" />
          </button>
          <button className="px-5 py-2 text-sm font-medium border border-white/10 rounded-full hover:bg-white/5 transition-colors">
            Login
          </button>
          <button
            onClick={onStart}
            className="px-5 py-2 text-sm font-medium bg-gradient-to-r from-red-600 to-red-500 text-white rounded-full hover:opacity-90 transition-opacity"
          >
            Start Now
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 pt-20 pb-12 relative flex flex-col items-center text-center z-10">
        
        {/* Animated Waves Behind Title */}
        <div className="absolute top-0 left-0 w-full h-[400px] overflow-hidden pointer-events-none -z-10 flex justify-center">
          <svg
            className="absolute w-[800px] h-[200px] stroke-red-500/20 fill-none animate-wave-up"
            viewBox="0 0 1000 100"
            preserveAspectRatio="none"
          >
            <path
              d="M0,50 C250,100 250,0 500,50 C750,100 750,0 1000,50"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <svg
            className="absolute w-[800px] h-[200px] stroke-red-500/20 fill-none animate-wave-up-delayed"
            viewBox="0 0 1000 100"
            preserveAspectRatio="none"
          >
            <path
              d="M0,50 C250,0 250,100 500,50 C750,0 750,100 1000,50"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>

        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-5xl md:text-7xl font-bold tracking-tight max-w-4xl leading-[1.1]"
        >
          Use AI to Create Awesome <br />
          <span className="text-gradient-red">YouTube Content</span>
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mt-6 text-gray-400 max-w-2xl text-lg"
        >
          Scrape any YouTube channel, remix titles with Gemini AI, and recreate thumbnails — including replacing the person with your own face using NanoBanana Pro.
        </motion.p>

        <motion.button 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          onClick={onStart}
          className="mt-10 px-8 py-4 bg-gradient-to-r from-red-600 to-red-500 text-white rounded-full font-semibold flex items-center gap-2 hover:scale-105 transition-transform shadow-[0_0_30px_rgba(239,68,68,0.4)]"
        >
          <Sparkles className="w-5 h-5" />
          Start Creating
        </motion.button>

        {/* Feature pills */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-8 flex items-center gap-3 flex-wrap justify-center"
        >
          {[
            { icon: '📺', label: 'YouTube Channel Scraper' },
            { icon: '✨', label: 'Gemini Title Remix' },
            { icon: '🖼️', label: 'NanaBanana Thumbnail Remix' },
            { icon: '🤳', label: 'Face Swap with Your Photo' },
          ].map((f) => (
            <div key={f.label} className="flex items-center gap-2 glass-panel px-4 py-2 text-xs text-gray-300">
              <span>{f.icon}</span>
              {f.label}
            </div>
          ))}
        </motion.div>

        {/* Floating Elements */}
        <div className="w-full relative h-[400px] mt-12 pointer-events-none">
          {/* Satisfaction Badge */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="absolute top-0 left-[15%] glass-panel p-3 flex flex-col gap-2 pointer-events-auto"
          >
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                <img src="https://picsum.photos/seed/user1/32/32" alt="User" className="w-8 h-8 rounded-full border-2 border-[#141414]" referrerPolicy="no-referrer" />
                <img src="https://picsum.photos/seed/user2/32/32" alt="User" className="w-8 h-8 rounded-full border-2 border-[#141414]" referrerPolicy="no-referrer" />
                <img src="https://picsum.photos/seed/user3/32/32" alt="User" className="w-8 h-8 rounded-full border-2 border-[#141414]" referrerPolicy="no-referrer" />
              </div>
              <div className="flex items-center gap-1 text-yellow-500 font-bold">
                <Star className="w-4 h-4 fill-yellow-500" /> 4.9
              </div>
            </div>
            <p className="text-xs text-gray-400">96% users are satisfied</p>
          </motion.div>

          {/* Left Thumbnail */}
          <motion.div 
            initial={{ opacity: 0, y: 20, rotate: -5 }}
            animate={{ opacity: 1, y: 0, rotate: -5 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="absolute bottom-10 left-[5%] glass-panel p-2 pointer-events-auto hover:rotate-0 transition-transform cursor-pointer"
          >
            <img src="https://picsum.photos/seed/thumb1/280/160" alt="Thumbnail Example" className="rounded-xl w-[280px] h-[160px] object-cover" referrerPolicy="no-referrer" />
            <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md px-2 py-1 rounded text-[10px] font-bold text-red-400">
              BLACK FRIDAY
            </div>
          </motion.div>

          {/* Right Thumbnail */}
          <motion.div 
            initial={{ opacity: 0, y: -20, rotate: 5 }}
            animate={{ opacity: 1, y: 0, rotate: 5 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="absolute top-10 right-[5%] glass-panel p-2 pointer-events-auto hover:rotate-0 transition-transform cursor-pointer"
          >
            <img src="https://picsum.photos/seed/thumb2/280/160" alt="Thumbnail Example" className="rounded-xl w-[280px] h-[160px] object-cover" referrerPolicy="no-referrer" />
            <div className="absolute top-4 left-4 bg-white/80 backdrop-blur-md px-2 py-1 rounded text-[10px] font-bold text-black">
              Find your Style
            </div>
          </motion.div>

          {/* Time Saver Badge */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.7 }}
            className="absolute bottom-20 right-[15%] glass-panel p-3 flex items-center gap-3 pointer-events-auto"
          >
            <div className="w-10 h-10 rounded-full bg-yellow-500/20 flex items-center justify-center border border-yellow-500/30">
              <Clock className="w-5 h-5 text-yellow-500" />
            </div>
            <div className="text-left">
              <p className="text-xs text-gray-300">Save your time with</p>
              <p className="text-xs font-bold tracking-wide">YOU-SNAP!</p>
            </div>
          </motion.div>

          {/* Center URL Input Section */}
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
            className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-gradient-to-t from-[#111] to-transparent rounded-t-full border-t border-white/5 flex flex-col items-center pt-12 pointer-events-auto"
          >
            <button
              onClick={onStart}
              className="w-12 h-12 bg-gradient-to-r from-red-600 to-red-500 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(239,68,68,0.4)] hover:scale-110 transition-transform mb-6"
            >
              <Play className="w-5 h-5 text-white fill-white ml-1" />
            </button>
            <h2 className="text-2xl font-bold mb-2">Ready to start remixing?</h2>
            <p className="text-sm text-gray-400 mb-6">Enter a channel and let AI do the heavy lifting</p>
            
            <button
              onClick={onStart}
              className="flex items-center bg-white/5 border border-white/10 rounded-full p-1 pl-5 backdrop-blur-md gap-3 hover:border-red-500/30 transition-colors group"
            >
              <span className="text-sm text-gray-500 group-hover:text-gray-300 transition-colors">
                Enter a YouTube channel…
              </span>
              <div className="bg-gradient-to-r from-red-600 to-red-500 text-white px-6 py-2 rounded-full text-sm font-semibold flex items-center gap-2">
                Go <ArrowRight className="w-4 h-4" />
              </div>
            </button>
          </motion.div>
        </div>
      </main>

      {/* Stats Section */}
      <footer className="w-full border-t border-white/10 bg-[#0a0a0a] relative z-20">
        <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-2 md:grid-cols-4 gap-8 divide-x divide-white/10">
          <div className="flex flex-col items-center text-center px-4">
            <h3 className="text-4xl font-bold mb-2">73%</h3>
            <p className="text-xs text-gray-400">Up to 73% Increase in Click through Rate</p>
          </div>
          <div className="flex flex-col items-center text-center px-4">
            <h3 className="text-4xl font-bold mb-2">20X</h3>
            <p className="text-xs text-gray-400">Faster than Manual Design</p>
          </div>
          <div className="flex flex-col items-center text-center px-4">
            <h3 className="text-4xl font-bold mb-2">3M+</h3>
            <p className="text-xs text-gray-400">Trained on Millions of Thumbnails</p>
          </div>
          <div className="flex flex-col items-center text-center px-4">
            <h3 className="text-4xl font-bold mb-2">15K+</h3>
            <p className="text-xs text-gray-400">Users Across our Suite of YouTube Tools</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
