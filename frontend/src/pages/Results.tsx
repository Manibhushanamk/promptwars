import React from 'react';
import { useLocation, Link } from 'wouter';
import { useAppStore } from '../store';
import { ModeBadge, QualityRow, CAT_COLOR, CAT_EMOJI } from '../components/UI';
import { WhyNotSection } from '../components/ExtendedUI';
import { motion } from 'framer-motion';

export function Results() {
  const [, setLocation] = useLocation();
  const { analysisResult: rec } = useAppStore();

  if (!rec) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
        <h2 className="text-2xl font-bold text-gray-400 mb-4">NO ANALYSIS YET</h2>
        <p className="text-sm text-gray-500 mb-8">Start with the Java Trap or upload your Reel data.</p>
        <div className="flex gap-4">
          <button className="btn-hero text-sm px-6 py-2" onClick={() => setLocation('/')}>→ Go Home</button>
        </div>
      </div>
    );
  }

  const catColor = CAT_COLOR[rec.category] ?? '#6366f1';
  const topScore = rec.interestDNA ? Math.max(...Object.values(rec.interestDNA.interestScores), 0) : 0;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pb-24">
      {/* THE PATTERN */}
      <section className="section-sm bg-indigo-500/5">
        <div className="page-width max-w-3xl mx-auto text-center">
          <p className="label-muted mb-8">THE PATTERN</p>
          <div className="flex flex-col items-center gap-2 mb-6">
            <h3 className="text-4xl md:text-5xl font-black text-indigo-400" style={{ letterSpacing: '-0.02em' }}>
              {rec.interestDetected}
            </h3>
          </div>
          <p className="mt-4 text-sm max-w-lg mx-auto text-gray-400">{rec.why}</p>
          <div className="flex justify-center mt-6">
            <ModeBadge mode={rec.mode} />
          </div>
        </div>
      </section>

      <div className="divider" />

      {/* INTEREST DNA */}
      {rec.interestDNA && (
        <section className="section-sm">
          <div className="page-width">
            <p className="label-muted mb-6">YOUR INTEREST DNA</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
              <div>
                <h2 className="text-4xl font-black mb-2 tracking-tight">{rec.interestDNA.primaryInterest}</h2>
                <div className="flex items-center gap-3 mb-6">
                  <span className="text-3xl font-black text-indigo-400">{Math.round(topScore * 100)}%</span>
                  <span className={`score-chip ${rec.confidence === 'High' ? 'score-high' : 'score-low'}`}>{rec.confidence} Confidence</span>
                </div>
                {rec.interestDNA.secondaryInterests.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {rec.interestDNA.secondaryInterests.map(s => (
                      <span key={s} className="text-xs px-3 py-1 rounded-full font-semibold border border-indigo-500/30 bg-indigo-500/10 text-indigo-300">{s}</span>
                    ))}
                  </div>
                )}
              </div>
              <div className="space-y-3">
                {Object.entries(rec.interestDNA.interestScores).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([topic, score]) => (
                  <div key={topic} className="flex items-center gap-3">
                    <span className="text-xs w-36 truncate text-gray-400">{topic}</span>
                    <div className="flex-1 h-1 bg-gray-800 rounded-full">
                      <motion.div initial={{ width: 0 }} animate={{ width: `${Math.round(score * 100)}%` }} transition={{ duration: 1 }} className="h-full bg-indigo-500 rounded-full" />
                    </div>
                    <span className="text-xs w-8 text-right font-mono text-indigo-400">{Math.round(score * 100)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      <div className="glow-line" />

      {/* NEXT RABBIT HOLE */}
      <section className="section">
        <div className="page-width max-w-3xl mx-auto">
          <p className="label mb-4">YOUR NEXT RABBIT HOLE</p>
          <div className="card-accent p-8 md:p-10" style={{ background: `linear-gradient(135deg, ${catColor}15, var(--card))` }}>
            <div className="flex items-center gap-2 mb-5">
              <span className="text-xl">{CAT_EMOJI[rec.category] ?? '📱'}</span>
              <span className="cat-chip text-xs font-bold" style={{ background: `${catColor}25`, color: catColor }}>{rec.category}</span>
              <span className="text-xs px-2 py-0.5 rounded font-semibold bg-white/5 text-gray-400">{rec.difficulty}</span>
            </div>
            <h3 className="text-3xl md:text-4xl font-black mb-4 tracking-tight">{rec.recommendedTechReel}</h3>
            <p className="text-sm leading-relaxed text-gray-300">{rec.whyThisRecommendation}</p>
          </div>
        </div>
      </section>

      <div className="divider" />

      <WhyNotSection rec={rec} />

      <div className="divider" />

      {/* QUALITY CHECK */}
      <section className="section-sm">
        <div className="page-width max-w-xl">
          <p className="label-muted mb-6">RECOMMENDATION QUALITY</p>
          <div className="card p-5">
            {rec.relevanceScore !== undefined && <QualityRow label="Relevance" value={rec.relevanceScore} />}
            {rec.noveltyScore !== undefined && <QualityRow label="Novelty" value={rec.noveltyScore} />}
            {rec.hypeRisk !== undefined && <QualityRow label="Hype Risk" value={rec.hypeRisk} invert />}
            <div className="pt-3 mt-3 border-t border-gray-800 flex gap-2">
              <span className="text-xs px-2 py-1 bg-green-500/10 text-green-400 rounded border border-green-500/20">✓ HIGH QUALITY</span>
            </div>
          </div>
        </div>
      </section>

      <div className="section text-center">
        <Link href="/feed"><a className="btn-hero px-8 py-3">→ Improve My Feed</a></Link>
      </div>
    </motion.div>
  );
}
