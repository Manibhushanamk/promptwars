import React from 'react';
import { useLocation, Link } from 'wouter';
import { useAppStore } from '../store';
import { FeedDNASection, CuriosityMapSection, ImproveFeedSection } from '../components/ExtendedUI';
import { YouTubePlayer } from '../components/YouTubePlayer';
import { motion } from 'framer-motion';
import { Compass, Dna, ArrowRight, PlaySquare } from 'lucide-react';

export function Feed() {
  const [, setLocation] = useLocation();
  const { analysisResult: rec } = useAppStore();

  if (!rec) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8 py-24">
        <Compass className="w-12 h-12 text-indigo-400 mb-4" />
        <h2 className="text-2xl font-black text-white mb-3">NO ANALYSIS RESULTS YET</h2>
        <p className="text-sm text-gray-400 mb-6">Run an interest analysis first to unlock your feed intelligence dashboard.</p>
        <button className="btn-hero text-sm px-6 py-3" onClick={() => setLocation('/')}>→ Go Home</button>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pb-24 space-y-12">
      <div className="pt-10 text-center page-width max-w-2xl">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono font-bold mb-4 uppercase tracking-wider">
          <Compass className="w-3.5 h-3.5" />
          <span>Feed Intelligence Hub</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-2">
          Train Your Recommendation Algorithm
        </h1>
        <p className="text-sm text-gray-400">
          Transform passive scroll recommendations into a curated learning feed.
        </p>
      </div>

      <FeedDNASection rec={rec} />

      {/* Embedded Web YouTube Player */}
      <section className="page-width max-w-4xl mx-auto">
        <div className="mb-4 text-center">
          <span className="label-muted">LIVE YOUTUBE WEB PLAYER</span>
          <h2 className="text-2xl font-black text-white mt-1">Watch & Add Shorts To Feed</h2>
        </div>
        <YouTubePlayer />
      </section>

      <CuriosityMapSection rec={rec} />
      <ImproveFeedSection rec={rec} />
      
      <div className="text-center pt-6">
        <Link href="/role">
          <a className="btn-hero text-sm px-8 py-3.5">
            Define Target Career Role →
          </a>
        </Link>
      </div>
    </motion.div>
  );
}
