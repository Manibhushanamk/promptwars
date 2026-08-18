import React, { useState, useCallback, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useAppStore } from '../store';
import { analyzeUploadedReels, getRecommendation, getReels, parseYouTubeShortsLink } from '../api';
import { UploadZone, LoadingSteps } from '../components/UI';
import { ReelPanel } from '../components/ReelPanel';
import { YouTubePlayer } from '../components/YouTubePlayer';
import type { UploadState, Reel } from '../types';
import { motion } from 'framer-motion';
import { 
  Upload, 
  Play, 
  Sparkles, 
  CheckCircle2, 
  Sliders, 
  FileCode2, 
  HelpCircle, 
  RotateCcw,
  Zap,
  Info,
  PlaySquare,
  Plus,
  Trash2,
  ExternalLink,
  Link2,
  Tv,
  Check,
  Eye,
  Heart,
  Bookmark
} from 'lucide-react';

export function Analyze() {
  const [, setLocation] = useLocation();
  const { setAnalysis, watchedFeed, removeWatchedReel, clearWatchedFeed } = useAppStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [upload, setUpload] = useState<UploadState>({ status: 'idle', reels: [], count: 0, preview: [], error: null });

  // Sample reels from backend/data for manual selection scenario
  const [sampleReels, setSampleReels] = useState<Reel[]>([]);
  const [selectedReelIds, setSelectedReelIds] = useState<string[]>(['r001', 'r002', 'r003', 'r008']);
  const [loadingReels, setLoadingReels] = useState(false);
  const [activeTab, setActiveTab] = useState<'preset' | 'player' | 'picker' | 'upload'>('player');

  useEffect(() => {
    // Fetch initial sample reels for interactive selection
    setLoadingReels(true);
    getReels()
      .then(res => setSampleReels(res.reels ?? []))
      .catch(err => console.error('Failed to load sample reels', err))
      .finally(() => setLoadingReels(false));
  }, []);

  const runAnalysis = async (fn: () => Promise<any>, customReels?: Reel[]) => {
    setLoading(true); 
    setError(null); 
    setElapsed(0);
    const timer = setInterval(() => setElapsed(e => e + 1), 1000);
    try {
      const result = await fn();
      setAnalysis(customReels ?? upload.reels, result, false);
      setLocation('/results');
    } catch (e) { 
      setError((e as Error).message ?? 'Analysis failed'); 
    } finally { 
      setLoading(false); 
      clearInterval(timer); 
    }
  };

  const handleAnalyzeUpload = () => {
    if (upload.status === 'parsed' && upload.reels.length) {
      runAnalysis(() => analyzeUploadedReels(upload.reels));
    }
  };

  const handleAnalyzeSelectedReels = () => {
    if (selectedReelIds.length === 0) {
      setError('Please select at least 1 reel signal to analyze.');
      return;
    }
    const chosenReels = sampleReels.filter(r => selectedReelIds.includes(r.id));
    runAnalysis(() => getRecommendation('full', selectedReelIds), chosenReels);
  };

  const handleAnalyzeWatchedFeed = () => {
    if (watchedFeed.length === 0) {
      setError('Your Watched Feed is currently empty. Watch a YouTube Short above or add signals.');
      return;
    }
    runAnalysis(() => analyzeUploadedReels(watchedFeed), watchedFeed);
  };

  const handleJavaTrap = async () => {
    try {
      const res = await fetch('/data/demo-analysis.json');
      const data = await res.json();
      setAnalysis([], data, true);
      setLocation('/results');
    } catch (e) {
      console.error(e);
      alert('Failed to load demo data');
    }
  };

  const toggleReelSelection = (id: string) => {
    setSelectedReelIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const parseUpload = (text: string) => {
    let data: any;
    try { data = JSON.parse(text); } catch {
      return { reels: [], error: 'Invalid JSON file. Please verify JSON syntax.' };
    }
    const arr = Array.isArray(data) ? data : data?.reels ?? [];
    if (!arr.length) return { reels: [], error: 'No reels found in JSON.' };
    const reels = arr.slice(0, 20).filter((r: any) => typeof r?.id === 'string' && typeof r?.title === 'string');
    if (!reels.length) return { reels: [], error: 'Reels missing required "id" and "title" fields.' };
    return { reels, error: null };
  };

  const handleFile = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = e => {
      const { reels, error } = parseUpload(e.target?.result as string);
      if (error) setUpload({ status: 'error', reels: [], count: 0, preview: [], error });
      else setUpload({ status: 'parsed', reels, count: reels.length, preview: reels.slice(0, 3).map((r: Reel) => r.title), error: null });
    };
    reader.readAsText(file);
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} 
      animate={{ opacity: 1, y: 0 }} 
      exit={{ opacity: 0 }} 
      className="page-width max-w-4xl pt-10 pb-24"
    >
      <div className="text-center max-w-2xl mx-auto mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-mono font-bold mb-4 uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Curiosity Analysis Studio</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight mb-3">
          Analyze Your Short-Form Video Scroll
        </h1>
        <p className="body-text text-base">
          Watch YouTube Shorts live in the web player, track your watched feed, or upload custom datasets.
        </p>
      </div>

      {loading ? (
        <div className="card p-8 text-center max-w-lg mx-auto">
          <LoadingSteps elapsed={elapsed} />
        </div>
      ) : (
        <div className="space-y-8">
          {/* Input Method Selector Tabs */}
          <div className="flex flex-wrap justify-center border-b border-white/10 pb-4 gap-2">
            <button
              onClick={() => setActiveTab('player')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === 'player'
                  ? 'bg-rose-600 text-white shadow-lg shadow-rose-500/30'
                  : 'bg-white/5 text-gray-400 hover:text-white border border-white/5'
              }`}
            >
              <Tv className="w-3.5 h-3.5 text-rose-300" />
              <span>1. YouTube Web Player & Watched Feed ({watchedFeed.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('preset')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === 'preset'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
                  : 'bg-white/5 text-gray-400 hover:text-white border border-white/5'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>2. Competition Benchmark</span>
            </button>

            <button
              onClick={() => setActiveTab('picker')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === 'picker'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
                  : 'bg-white/5 text-gray-400 hover:text-white border border-white/5'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>3. Interactive Signal Matrix ({selectedReelIds.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('upload')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === 'upload'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
                  : 'bg-white/5 text-gray-400 hover:text-white border border-white/5'
              }`}
            >
              <FileCode2 className="w-3.5 h-3.5" />
              <span>4. JSON Export File</span>
            </button>
          </div>

          {/* TAB 1: EMBEDDED YOUTUBE PLAYER & WATCHED FEED */}
          {activeTab === 'player' && (
            <div className="space-y-8">
              {/* Interactive Player */}
              <YouTubePlayer />

              {/* Live Watched Feed Manager */}
              <div className="card p-6 sm:p-8 space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      <Tv className="w-5 h-5 text-rose-400" />
                      <span>My Watched YouTube Feed ({watchedFeed.length} Videos)</span>
                    </h3>
                    <p className="text-xs text-gray-400">
                      Videos watched in the embedded player are collected here to extract your Interest DNA.
                    </p>
                  </div>

                  {watchedFeed.length > 0 && (
                    <button 
                      onClick={clearWatchedFeed}
                      className="text-xs text-gray-400 hover:text-rose-400"
                    >
                      Clear Watched Feed
                    </button>
                  )}
                </div>

                {watchedFeed.length > 0 ? (
                  <div className="space-y-4">
                    <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                      {watchedFeed.map((reel) => (
                        <div key={reel.id} className="flex items-center justify-between p-3.5 rounded-xl bg-black/50 border border-white/10 text-xs">
                          <div className="flex items-center gap-3 truncate">
                            <PlaySquare className="w-4 h-4 text-rose-400 flex-shrink-0" />
                            <span className="font-bold text-gray-200 truncate">{reel.title}</span>
                            <span className="text-[10px] font-mono text-indigo-300 px-2 py-0.5 bg-indigo-500/10 rounded border border-indigo-500/20">{reel.category}</span>
                          </div>

                          <div className="flex items-center gap-4">
                            <span className="text-[10px] font-mono text-gray-400">
                              Watched: <strong className="text-emerald-400 font-bold">{Math.round(reel.interaction.completionRate * 100)}%</strong>
                            </span>
                            {reel.interaction.liked && <Heart className="w-3.5 h-3.5 fill-rose-400 text-rose-400" />}
                            {reel.interaction.saved && <Bookmark className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />}

                            <button 
                              onClick={() => removeWatchedReel(reel.id)}
                              className="text-gray-500 hover:text-rose-400 p-1"
                              title="Remove from watched feed"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-end pt-3 border-t border-white/10">
                      <button 
                        className="btn-hero text-xs py-3.5 px-8" 
                        onClick={handleAnalyzeWatchedFeed}
                      >
                        Analyze My Watched Feed ({watchedFeed.length}) →
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-8 text-center border border-dashed border-white/10 rounded-2xl text-gray-400 text-xs space-y-2">
                    <Tv className="w-8 h-8 text-rose-400/50 mx-auto" />
                    <p className="font-bold text-gray-300">Your Watched Feed is currently empty.</p>
                    <p className="text-gray-500">Watch any YouTube Short above and click <strong className="text-white">➕ Add To My Watched Feed</strong>!</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: PRESET DEMO */}
          {activeTab === 'preset' && (
            <div className="card-accent p-8 text-center max-w-2xl mx-auto space-y-6">
              <div className="w-14 h-14 rounded-2xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-300 mx-auto">
                <Play className="w-7 h-7 fill-indigo-300" />
              </div>
              <div>
                <h3 className="text-2xl font-black text-white mb-2">The Java Trap Benchmark</h3>
                <p className="text-sm text-gray-300 max-w-md mx-auto leading-relaxed">
                  Evaluates 4 watched reels (Java memes, FAANG lifestyle, MacBook vs ThinkPad, coding humor) to prove interest inference over keyword matching.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-black/40 border border-white/10 text-left text-xs font-mono space-y-1.5 max-w-md mx-auto">
                <div className="text-gray-400 font-bold mb-1">SAMPLE WATCHED HISTORY:</div>
                <div className="text-indigo-300">· "POV: Your Java code finally compiles" (100% watched, Liked)</div>
                <div className="text-indigo-300">· "Day in the life of FAANG SWE" (90% watched)</div>
                <div className="text-indigo-300">· "MacBook vs ThinkPad for devs" (85% watched, Saved)</div>
              </div>

              <button className="btn-hero text-sm px-8 py-3.5" onClick={handleJavaTrap}>
                ▶ Run Benchmark Analysis
              </button>
            </div>
          )}

          {/* TAB 3: INTERACTIVE SIGNAL PICKER */}
          {activeTab === 'picker' && (
            <div className="card p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-indigo-400" />
                    <span>Select Reel Signals To Analyze</span>
                  </h3>
                  <p className="text-xs text-gray-400">
                    Check reels below to build your custom scroll signals footprint.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setSelectedReelIds(sampleReels.map(r => r.id))}
                    className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold px-3 py-1 rounded bg-indigo-500/10 border border-indigo-500/20"
                  >
                    Select All
                  </button>
                  <button 
                    onClick={() => setSelectedReelIds([])}
                    className="text-xs text-gray-400 hover:text-gray-200 font-semibold px-3 py-1 rounded bg-white/5 border border-white/10"
                  >
                    Clear All
                  </button>
                </div>
              </div>

              <ReelPanel 
                reels={sampleReels}
                selectedIds={selectedReelIds}
                onToggle={toggleReelSelection}
                loading={loadingReels}
              />

              <div className="flex items-center justify-between pt-4 border-t border-white/10">
                <span className="text-xs font-mono text-gray-400">
                  {selectedReelIds.length} signals chosen for interest DNA extraction
                </span>
                <button 
                  className="btn-hero text-xs py-3 px-6" 
                  onClick={handleAnalyzeSelectedReels}
                  disabled={selectedReelIds.length === 0}
                >
                  Analyze Selected Reels →
                </button>
              </div>
            </div>
          )}

          {/* TAB 4: CUSTOM JSON UPLOAD */}
          {activeTab === 'upload' && (
            <div className="space-y-6">
              <UploadZone 
                state={upload} 
                onFile={handleFile} 
                onAnalyze={handleAnalyzeUpload} 
                onClear={() => setUpload({ status: 'idle', reels: [], count: 0, preview: [], error: null })} 
                loading={loading} 
              />

              <div className="card p-6 bg-white/[0.02] border-white/10 text-xs space-y-3">
                <div className="flex items-center gap-2 font-bold text-gray-200">
                  <Info className="w-4 h-4 text-cyan-400" />
                  <span>JSON Export Format Requirements</span>
                </div>
                <p className="text-gray-400 leading-relaxed">
                  Your JSON file should contain an array of reel objects with <code className="text-indigo-300 font-mono">id</code>, <code className="text-indigo-300 font-mono">title</code>, <code className="text-indigo-300 font-mono">category</code>, and <code className="text-indigo-300 font-mono">interaction</code> details.
                </p>
                <div className="p-3 bg-black/60 rounded-xl font-mono text-[11px] text-gray-300 overflow-x-auto">
                  {`[
  {
    "id": "r001",
    "title": "POV: Your Java code finally compiles",
    "category": "Java",
    "interaction": { "watched": true, "completionRate": 1.0, "liked": true, "saved": false }
  }
]`}
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="card p-4 border-rose-500/30 bg-rose-500/10 text-center">
              <p className="text-sm text-rose-400 font-bold">Error: {error}</p>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}
