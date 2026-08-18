import React from 'react';
import { useLocation, Link } from 'wouter';
import { useAppStore } from '../store';
import { LearningSection, LearningPathSection, FeedbackSection } from '../components/ExtendedUI';
import { motion } from 'framer-motion';
import { GraduationCap, RotateCcw, Sparkles } from 'lucide-react';

export function Learn() {
  const [, setLocation] = useLocation();
  const { analysisResult: rec } = useAppStore();

  if (!rec) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8 py-24">
        <GraduationCap className="w-12 h-12 text-indigo-400 mb-4" />
        <h2 className="text-2xl font-black text-white mb-3">NO ANALYSIS RESULTS YET</h2>
        <p className="text-sm text-gray-400 mb-6">Run an interest analysis first to generate your free learning resources.</p>
        <button className="btn-hero text-sm px-6 py-3" onClick={() => setLocation('/')}>→ Go Home</button>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pb-24 space-y-12">
      <div className="pt-10 text-center page-width max-w-2xl">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono font-bold mb-4 uppercase tracking-wider">
          <GraduationCap className="w-3.5 h-3.5" />
          <span>Curiosity-To-Skill Bridge</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-2">
          Turn Your Scroll Into A Skill Path
        </h1>
        <p className="text-sm text-gray-400">
          Curated free engineering tutorials and documentation matched to your interest pattern.
        </p>
      </div>

      <LearningSection rec={rec} />
      <div className="divider" />
      <LearningPathSection rec={rec} />
      <div className="divider" />
      <FeedbackSection />

      {/* SUMMARY CARD */}
      <section className="page-width max-w-2xl mx-auto text-center">
        <div className="card-accent p-8 space-y-4">
          <span className="label-muted">SYNTHESIS SUMMARY</span>
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            Your Scrolling Has An Authentic Pattern.
          </h2>
          <p className="text-sm text-gray-300 leading-relaxed">
            The engine uncovered <strong className="text-indigo-300 font-bold">{rec.interestDetected}</strong> beneath surface memes.<br />
            Your next recommended rabbit hole: <em className="text-white font-semibold not-italic">"{rec.recommendedTechReel}"</em>
          </p>
          <div className="pt-4">
            <button className="btn-outline text-xs px-6 py-2.5" onClick={() => setLocation('/analyze')}>
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Start Over / New Analysis</span>
            </button>
          </div>
        </div>
      </section>
    </motion.div>
  );
}
