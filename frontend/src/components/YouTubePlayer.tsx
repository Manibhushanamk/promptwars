import React, { useState } from 'react';
import { useAppStore } from '../store';
import { parseYouTubeShortsLink } from '../api';
import type { Reel } from '../types';
import { 
  Play, 
  Heart, 
  Bookmark, 
  Plus, 
  Check, 
  PlaySquare, 
  Eye, 
  Sparkles, 
  Sliders,
  ExternalLink,
  Flame
} from 'lucide-react';

interface YouTubePlayerProps {
  initialUrl?: string;
  initialTitle?: string;
  onAddedToFeed?: (reel: Reel) => void;
}

const FEATURED_YOUTUBE_SHORTS = [
  {
    videoId: 'l9nh1l8ZIJQ',
    title: 'Java in 100 Seconds — Compiler, JVM & OOP',
    url: 'https://www.youtube.com/watch?v=l9nh1l8ZIJQ',
    category: 'Java',
    description: 'Learn why Java powers enterprise systems, JVM bytecode, and memory safety.'
  },
  {
    videoId: 'zZ7AimMH2e4',
    title: 'Artificial Intelligence & Neural Nets in 100 Seconds',
    url: 'https://www.youtube.com/watch?v=zZ7AimMH2e4',
    category: 'AI',
    description: 'How machine learning models fit weights, bias, and neural activations.'
  },
  {
    videoId: 'HdnVfJd_2Y8',
    title: 'System Design & High-Level Architecture Explained',
    url: 'https://www.youtube.com/watch?v=HdnVfJd_2Y8',
    category: 'HLD',
    description: 'Microservices, message queues, load balancers, and database sharding.'
  },
  {
    videoId: 'G3e-cpL7ofc',
    title: 'Docker Containers in 100 Seconds',
    url: 'https://www.youtube.com/watch?v=G3e-cpL7ofc',
    category: 'Cloud',
    description: 'Container isolation, Dockerfiles, images, and lightweight deployments.'
  },
  {
    videoId: 'v47C-N5F48M',
    title: 'Kubernetes Container Orchestration Explained',
    url: 'https://www.youtube.com/watch?v=v47C-N5F48M',
    category: 'Cloud',
    description: 'Pods, ingress controllers, auto-scaling, and cluster management.'
  }
];

export function YouTubePlayer({ initialUrl, initialTitle, onAddedToFeed }: YouTubePlayerProps) {
  const { addWatchedReel, watchedFeed } = useAppStore();
  const [selectedShort, setSelectedShort] = useState(FEATURED_YOUTUBE_SHORTS[0]);
  const [customUrlInput, setCustomUrlInput] = useState(initialUrl ?? '');
  const [customTitleInput, setCustomTitleInput] = useState(initialTitle ?? '');
  const [categoryInput, setCategoryInput] = useState<string>('AI');
  const [completionRate, setCompletionRate] = useState<number>(0.95);
  const [liked, setLiked] = useState<boolean>(true);
  const [saved, setSaved] = useState<boolean>(false);
  const [addedSuccess, setAddedSuccess] = useState<boolean>(false);

  // Extract YouTube ID from URL or fallback to current selectedShort videoId
  const getEmbedVideoId = () => {
    if (!customUrlInput.trim()) return selectedShort.videoId;
    const matchShorts = customUrlInput.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]+)/i);
    const matchWatch = customUrlInput.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]+)/i);
    if (matchShorts && matchShorts[1]) return matchShorts[1];
    if (matchWatch && matchWatch[1]) return matchWatch[1];
    return selectedShort.videoId;
  };

  const currentEmbedId = getEmbedVideoId();

  const handleSelectFeatured = (item: typeof FEATURED_YOUTUBE_SHORTS[0]) => {
    setSelectedShort(item);
    setCustomUrlInput(item.url);
    setCustomTitleInput(item.title);
    setCategoryInput(item.category);
    setAddedSuccess(false);
  };

  const handleAddToWatchedFeed = () => {
    const activeUrl = customUrlInput.trim() || selectedShort.url;
    const activeTitle = customTitleInput.trim() || selectedShort.title;
    const activeCat = categoryInput || selectedShort.category;

    const reel = parseYouTubeShortsLink(activeUrl, activeTitle, activeCat);
    reel.interaction = {
      watched: true,
      completionRate: completionRate,
      liked: liked,
      saved: saved,
      replayed: 1
    };

    addWatchedReel(reel);
    if (onAddedToFeed) onAddedToFeed(reel);

    setAddedSuccess(true);
    setTimeout(() => setAddedSuccess(false), 3000);
  };

  const isAlreadyInFeed = watchedFeed.some(r => r.title === (customTitleInput || selectedShort.title));

  return (
    <div className="card-accent p-6 sm:p-8 space-y-6">
      {/* Header & Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <PlaySquare className="w-5 h-5 text-rose-400" />
            <h3 className="text-xl font-black text-white">Interactive YouTube Player</h3>
          </div>
          <p className="text-xs text-gray-400">
            Watch YouTube Shorts directly in the app & add watched signals to your Interest DNA feed.
          </p>
        </div>

        <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-rose-500/10 text-rose-300 border border-rose-500/20 self-start sm:self-auto">
          YouTube Web Integration Active
        </span>
      </div>

      {/* Featured Shorts Switcher Buttons */}
      <div className="space-y-2">
        <span className="text-[11px] font-mono font-bold text-gray-400 uppercase tracking-wider block">
          SELECT FEATURED YOUTUBE SHORT TO WATCH:
        </span>
        <div className="flex flex-wrap gap-2">
          {FEATURED_YOUTUBE_SHORTS.map(s => (
            <button
              key={s.videoId}
              onClick={() => handleSelectFeatured(s)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border flex items-center gap-1.5 cursor-pointer ${
                selectedShort.videoId === s.videoId && (!customUrlInput || customUrlInput === s.url)
                  ? 'bg-rose-600 text-white border-rose-500 shadow-lg shadow-rose-500/30'
                  : 'bg-black/40 text-gray-400 border-white/10 hover:border-white/20 hover:text-white'
              }`}
            >
              <Flame className="w-3.5 h-3.5 text-rose-300" />
              <span>{s.category}: {s.title.slice(0, 20)}…</span>
            </button>
          ))}
        </div>
      </div>

      {/* Embedded YouTube iFrame Player */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        <div className="md:col-span-7 space-y-3">
          <div className="relative w-full aspect-video md:aspect-[9/16] max-h-[420px] mx-auto rounded-2xl overflow-hidden border border-white/20 shadow-2xl bg-black flex items-center justify-center">
            <iframe
              src={`https://www.youtube.com/embed/${currentEmbedId}?autoplay=0&rel=0&modestbranding=1`}
              title="YouTube Shorts Player"
              className="w-full h-full rounded-2xl border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>

          <div className="p-3 rounded-xl bg-black/40 border border-white/10 text-xs flex items-center justify-between">
            <span className="font-mono text-gray-400 truncate">Video ID: {currentEmbedId}</span>
            <a 
              href={`https://www.youtube.com/shorts/${currentEmbedId}`} 
              target="_blank" 
              rel="noreferrer" 
              className="text-rose-400 hover:text-rose-300 font-semibold flex items-center gap-1"
            >
              <span>Open on YouTube</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* Player Controls & Interaction Tuner */}
        <div className="md:col-span-5 space-y-5 p-5 rounded-2xl bg-black/50 border border-white/10">
          <div>
            <span className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest block mb-1">
              CURRENT WATCHED TITLE
            </span>
            <h4 className="text-sm font-bold text-white leading-snug">
              {customTitleInput || selectedShort.title}
            </h4>
          </div>

          {/* Custom URL Input for user to paste any YouTube link */}
          <div className="space-y-1">
            <label className="text-[11px] font-mono text-gray-400 font-bold uppercase">Paste Custom YouTube URL:</label>
            <input
              type="url"
              placeholder="https://www.youtube.com/shorts/..."
              value={customUrlInput}
              onChange={e => { setCustomUrlInput(e.target.value); setAddedSuccess(false); }}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-rose-500"
            />
          </div>

          {/* Category Selector */}
          <div className="space-y-1">
            <label className="text-[11px] font-mono text-gray-400 font-bold uppercase">Topic Category:</label>
            <select
              value={categoryInput}
              onChange={e => setCategoryInput(e.target.value)}
              className="w-full bg-white/5 border border-white/10 text-gray-200 rounded-xl text-xs py-2 px-3 focus:outline-none focus:border-rose-500"
            >
              <option value="AI" className="bg-gray-900">AI / Machine Learning</option>
              <option value="Java" className="bg-gray-900">Java Programming</option>
              <option value="HLD" className="bg-gray-900">System Design (HLD)</option>
              <option value="Cloud" className="bg-gray-900">Cloud & DevOps</option>
              <option value="Hardware" className="bg-gray-900">Hardware & GPUs</option>
              <option value="Cybersecurity" className="bg-gray-900">Cybersecurity</option>
              <option value="Career" className="bg-gray-900">Tech Career</option>
            </select>
          </div>

          {/* Watched Completion Rate Slider */}
          <div className="space-y-2 pt-2 border-t border-white/10">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono text-gray-300 font-bold flex items-center gap-1">
                <Eye className="w-3.5 h-3.5 text-indigo-400" />
                <span>Completion Rate:</span>
              </span>
              <span className="font-mono font-bold text-indigo-400">{Math.round(completionRate * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="1.0"
              step="0.05"
              value={completionRate}
              onChange={e => setCompletionRate(parseFloat(e.target.value))}
              className="w-full accent-indigo-500 cursor-pointer"
            />
          </div>

          {/* Like & Save Toggle Controls */}
          <div className="flex items-center gap-3 pt-1">
            <button
              onClick={() => setLiked(!liked)}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                liked
                  ? 'bg-rose-500/20 border-rose-500/50 text-rose-300'
                  : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${liked ? 'fill-rose-400 text-rose-400' : ''}`} />
              <span>{liked ? 'Liked ❤️' : 'Like'}</span>
            </button>

            <button
              onClick={() => setSaved(!saved)}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                saved
                  ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                  : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-amber-400 text-amber-400' : ''}`} />
              <span>{saved ? 'Saved 🔖' : 'Save'}</span>
            </button>
          </div>

          {/* Add to Watched Feed Button */}
          <button
            onClick={handleAddToWatchedFeed}
            className={`w-full py-3.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-lg cursor-pointer active:scale-95 ${
              addedSuccess
                ? 'bg-emerald-600 border border-emerald-400 text-white shadow-emerald-600/30'
                : 'bg-gradient-to-r from-rose-600 to-indigo-600 text-white border border-white/20 shadow-indigo-600/30 hover:opacity-90'
            }`}
          >
            {addedSuccess ? (
              <>
                <Check className="w-4 h-4 stroke-[3]" />
                <span>Added to Watched Feed!</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>{isAlreadyInFeed ? 'Update Signal In Watched Feed' : '➕ Add To My Watched Feed'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
