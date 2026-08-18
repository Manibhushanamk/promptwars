import React from 'react';
import type { FinalRecommendation } from '../types';
import {
  CategoryBadge, DifficultyBadge, ConfidenceBadge,
  HypeRiskPill, ScoreBar, Skeleton
} from './Badges';

interface RecommendationPanelProps {
  rec: FinalRecommendation | null;
  loading: boolean;
  error: string | null;
}

export function RecommendationPanel({ rec, loading, error }: RecommendationPanelProps) {
  if (error) {
    return (
      <div className="glass-card p-6 border-rose-500/30">
        <div className="flex items-center gap-2 text-rose-400 mb-2">
          <span>⚠️</span>
          <span className="font-semibold text-sm">Error</span>
        </div>
        <p className="text-xs text-rose-300">{error}</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-48 shimmer rounded-2xl" />
        <div className="h-32 shimmer rounded-2xl" />
        <div className="h-24 shimmer rounded-2xl" />
      </div>
    );
  }

  if (!rec) {
    return (
      <div className="glass-card p-8 text-center space-y-3">
        <div className="text-4xl">🧬</div>
        <p className="text-slate-400 text-sm">
          Select reels from the left panel and click<br />
          <span className="text-brand-400 font-semibold">Analyze Interests</span> to discover your next rabbit hole.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-slide-up">

      {/* Main Recommendation Card */}
      <div className="glass-card p-5 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-accent-violet/10 to-brand-500/5 rounded-2xl" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            <span className="section-header mb-0">Next Rabbit Hole 🐇</span>
          </div>

          <h3 className="text-lg font-black text-white leading-tight mb-3">
            {rec.recommendedTechReel}
          </h3>

          <div className="flex flex-wrap items-center gap-2">
            <CategoryBadge category={rec.category} />
            <DifficultyBadge difficulty={rec.difficulty} />
            <ConfidenceBadge confidence={rec.confidence} />
            {rec.hypeRisk !== undefined && <HypeRiskPill value={rec.hypeRisk} />}
          </div>
        </div>
      </div>

      {/* Interest Detected */}
      <div className="glass-card p-4">
        <p className="section-header">Interest Detected</p>
        <p className="text-base font-bold gradient-text">{rec.interestDetected}</p>
        {rec.why && (
          <p className="text-xs text-slate-400 mt-2 leading-relaxed">{rec.why}</p>
        )}
      </div>

      {/* Why This Recommendation */}
      <div className="glass-card p-4">
        <p className="section-header">Why You Got This</p>
        <p className="text-sm text-slate-300 leading-relaxed">
          {rec.whyThisRecommendation}
        </p>
      </div>

      {/* Evidence */}
      {rec.evidence && rec.evidence.length > 0 && (
        <div className="glass-card p-4">
          <p className="section-header">Evidence Signals</p>
          <div className="space-y-2">
            {rec.evidence.map((ev, i) => (
              <div key={i} className="flex items-start gap-2 text-xs text-slate-400">
                <span className="text-brand-400 flex-shrink-0 mt-0.5">→</span>
                <span className="leading-relaxed">{ev}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Scores */}
      {(rec.qualityScore !== undefined || rec.relevanceScore !== undefined || rec.noveltyScore !== undefined) && (
        <div className="glass-card p-4">
          <p className="section-header">Quality Metrics</p>
          <div className="space-y-2">
            {rec.qualityScore !== undefined && (
              <ScoreBar label="Quality" value={rec.qualityScore} color="blue" />
            )}
            {rec.relevanceScore !== undefined && (
              <ScoreBar label="Relevance" value={rec.relevanceScore} color="cyan" />
            )}
            {rec.noveltyScore !== undefined && (
              <ScoreBar label="Novelty" value={rec.noveltyScore} color="violet" />
            )}
            {rec.hypeRisk !== undefined && (
              <ScoreBar label="Hype Risk" value={rec.hypeRisk} color="rose" />
            )}
          </div>
        </div>
      )}

      {/* Current Reel context */}
      <div className="px-1">
        <p className="text-xs text-slate-600">
          Based on: <span className="text-slate-500 italic">"{rec.currentReel}"</span>
        </p>
      </div>
    </div>
  );
}
