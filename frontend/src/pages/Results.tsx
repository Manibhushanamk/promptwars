import React from 'react';
import { useLocation, Link } from 'wouter';
import { useAppStore } from '../store';
import { ModeBadge, QualityRow, CAT_COLOR, CAT_EMOJI } from '../components/UI';
import { WhyNotSection } from '../components/ExtendedUI';
import { motion } from 'framer-motion';
import { 
  Sparkles, 
  Dna, 
  Compass, 
  ShieldAlert, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle, 
  Award, 
  BarChart3, 
  Zap, 
  Target,
  ExternalLink
} from 'lucide-react';

export function Results() {
  const [, setLocation] = useLocation();
  const { analysisResult: rec } = useAppStore();

  if (!rec) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8 py-24">
        <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mb-6">
          <Dna className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-black text-white mb-3">NO ANALYSIS RESULTS YET</h2>
        <p className="text-sm text-gray-400 mb-8 max-w-md">
          Run an analysis on your scroll signals or trigger the Java Trap benchmark to generate your Interest DNA.
        </p>
        <button className="btn-hero text-sm px-8 py-3.5" onClick={() => setLocation('/analyze')}>
          → Start Analysis Studio
        </button>
      </div>
    );
  }

  const catColor = CAT_COLOR[rec.category] ?? '#6366f1';
  const topScore = rec.interestDNA ? Math.max(...Object.values(rec.interestDNA.interestScores), 0) : 0.85;

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      className="pb-24 space-y-12"
    >
      {/* SECTION 1: THE PATTERN REVEAL */}
      <section className="section-sm bg-gradient-to-b from-indigo-950/30 via-indigo-950/10 to-transparent border-b border-white/10">
        <div className="page-width max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-mono font-bold mb-6 uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI PATTERN INFERENCE COMPLETE</span>
          </div>

          <p className="text-xs font-mono text-gray-400 uppercase tracking-widest mb-3">UNDERLYING CURIOSITY DETECTED</p>

          <h1 className="text-4xl sm:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 via-white to-cyan-300 tracking-tight leading-tight mb-4">
            {rec.interestDetected}
          </h1>

          <p className="text-base text-gray-300 max-w-xl mx-auto leading-relaxed mb-6">
            {rec.why}
          </p>

          <div className="flex justify-center items-center gap-3">
            <ModeBadge mode={rec.mode} />
            <span className="text-xs font-mono text-gray-400 px-3 py-1 rounded-full bg-white/5 border border-white/10">
              Confidence: {rec.confidence ?? 'High'}
            </span>
          </div>
        </div>
      </section>

      {/* SECTION 2: INTEREST DNA BREAKDOWN */}
      {rec.interestDNA && (
        <section className="page-width">
          <div className="card-accent p-6 sm:p-10">
            <div className="flex items-center justify-between mb-8 border-b border-white/10 pb-4">
              <div className="flex items-center gap-2">
                <Dna className="w-5 h-5 text-indigo-400" />
                <h2 className="text-xl font-black text-white tracking-wide">Your Interest DNA Blueprint</h2>
              </div>
              <span className="text-xs font-mono text-gray-400">
                Technical Level: <strong className="text-indigo-300 font-bold">{rec.interestDNA.technicalLevel}</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
              {/* Primary & Secondary */}
              <div className="md:col-span-5 space-y-6">
                <div className="p-6 rounded-2xl bg-black/40 border border-white/10">
                  <span className="text-xs font-mono text-gray-400 uppercase tracking-wider block mb-2">Dominant Topic Signal</span>
                  <h3 className="text-2xl font-black text-white mb-2">{rec.interestDNA.primaryInterest}</h3>
                  <div className="flex items-center gap-3">
                    <span className="text-3xl font-black text-indigo-400">{Math.round(topScore * 100)}%</span>
                    <span className={`score-chip ${rec.confidence === 'High' ? 'score-high' : 'score-mid'}`}>
                      {rec.confidence} Match
                    </span>
                  </div>
                </div>

                {rec.interestDNA.secondaryInterests.length > 0 && (
                  <div>
                    <span className="text-xs font-mono text-gray-400 uppercase tracking-wider block mb-3">Secondary Interest Signals</span>
                    <div className="flex flex-wrap gap-2">
                      {rec.interestDNA.secondaryInterests.map(s => (
                        <span key={s} className="text-xs px-3 py-1.5 rounded-xl font-bold border border-indigo-500/30 bg-indigo-500/10 text-indigo-300">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Topic Score Bars */}
              <div className="md:col-span-7 space-y-3.5 p-6 rounded-2xl bg-black/30 border border-white/10">
                <span className="text-xs font-mono text-gray-400 uppercase tracking-wider block mb-4">Topic Signal Distribution</span>
                {Object.entries(rec.interestDNA.interestScores).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([topic, score]) => (
                  <div key={topic} className="flex items-center gap-3 text-xs">
                    <span className="w-36 truncate text-gray-300 font-semibold">{topic}</span>
                    <div className="flex-1 h-2 bg-gray-800 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }} 
                        animate={{ width: `${Math.round(score * 100)}%` }} 
                        transition={{ duration: 0.8 }} 
                        className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full" 
                      />
                    </div>
                    <span className="w-10 text-right font-mono font-bold text-indigo-400">{Math.round(score * 100)}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 3: NEXT RABBIT HOLE RECOMMENDATION */}
      <section className="page-width">
        <div className="relative rounded-3xl p-8 sm:p-10 border border-indigo-500/40 bg-gradient-to-br from-indigo-950/60 via-card to-black shadow-2xl overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
            <Compass className="w-48 h-48 text-indigo-400" />
          </div>

          <div className="flex items-center gap-2 mb-6">
            <span className="text-2xl">{CAT_EMOJI[rec.category] ?? '📱'}</span>
            <span className="cat-chip text-xs font-bold uppercase tracking-wider" style={{ background: `${catColor}25`, color: catColor }}>
              {rec.category}
            </span>
            <span className="text-xs px-2.5 py-1 rounded-full font-mono text-gray-300 bg-white/10 border border-white/10">
              Difficulty: {rec.difficulty}
            </span>
            <span className="text-xs px-2.5 py-1 rounded-full font-mono text-emerald-300 bg-emerald-500/10 border border-emerald-500/20">
              Low Hype
            </span>
          </div>

          <p className="text-xs font-mono text-indigo-400 uppercase tracking-widest mb-2">YOUR NEXT RABBIT HOLE 🐇</p>
          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-4">
            {rec.recommendedTechReel}
          </h2>

          <p className="text-sm sm:text-base leading-relaxed text-gray-300 max-w-3xl mb-8">
            {rec.whyThisRecommendation}
          </p>

          {rec.evidence && rec.evidence.length > 0 && (
            <div className="p-5 rounded-2xl bg-black/50 border border-white/10 max-w-3xl">
              <span className="text-xs font-mono text-gray-400 uppercase tracking-wider block mb-3">Evidence Signals Considered</span>
              <div className="space-y-2">
                {rec.evidence.map((ev, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-gray-300">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                    <span>{ev}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 4: ANTI-HYPE COMPARISON */}
      <section className="page-width">
        <WhyNotSection rec={rec} />
      </section>

      {/* SECTION 5: QUALITY GAUGES */}
      <section className="page-width max-w-2xl mx-auto">
        <div className="card p-6">
          <h3 className="text-xs font-mono font-bold text-gray-400 uppercase tracking-widest mb-4">
            RECOMMENDATION QUALITY METRICS
          </h3>
          <div className="space-y-1">
            {rec.relevanceScore !== undefined && <QualityRow label="Relevance Fit" value={rec.relevanceScore} />}
            {rec.noveltyScore !== undefined && <QualityRow label="Novelty Score" value={rec.noveltyScore} />}
            {rec.hypeRisk !== undefined && <QualityRow label="Hype Risk (Penalized)" value={rec.hypeRisk} invert />}
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <div className="text-center pt-6">
        <Link href="/feed">
          <a className="btn-hero text-sm px-10 py-4">
            Improve My Feed →
          </a>
        </Link>
      </div>
    </motion.div>
  );
}
