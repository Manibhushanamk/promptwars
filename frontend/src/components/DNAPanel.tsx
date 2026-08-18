import React from 'react';
import type { InterestDNA } from '../types';
import { ConfidenceBadge, ScoreBar } from './Badges';

interface DNAPanelProps {
  dna: InterestDNA | undefined;
  loading: boolean;
  confidence?: 'High' | 'Medium' | 'Low';
}

// Sort entries by value descending
function sortedScores(scores: Record<string, number>): [string, number][] {
  return Object.entries(scores).sort((a, b) => b[1] - a[1]);
}

const SECONDARY_COLORS = [
  'text-cyan-400', 'text-violet-400', 'text-emerald-400',
  'text-pink-400', 'text-amber-400', 'text-blue-400',
];

export function DNAPanel({ dna, loading, confidence }: DNAPanelProps) {
  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-32 shimmer rounded-2xl" />
        <div className="h-24 shimmer rounded-2xl" />
        <div className="h-20 shimmer rounded-2xl" />
      </div>
    );
  }

  if (!dna) {
    return (
      <div className="glass-card p-6 text-center text-slate-500 text-sm">
        Run an analysis to see your Interest DNA
      </div>
    );
  }

  const topScore = Math.max(...Object.values(dna.interestScores));

  return (
    <div className="space-y-4 animate-fade-in">

      {/* Primary Interest Hero */}
      <div className="glass-card p-5 relative overflow-hidden glow-blue">
        {/* Background glow */}
        <div className="absolute inset-0 bg-gradient-to-br from-brand-500/10 to-accent-violet/5 rounded-2xl" />
        <div className="relative">
          <p className="section-header">Primary Interest</p>
          <div className="flex items-end justify-between gap-4">
            <div className="float-anim">
              <h2 className="text-2xl font-black gradient-text leading-tight">
                {dna.primaryInterest}
              </h2>
            </div>
            <div className="text-right flex-shrink-0">
              <div className="text-3xl font-black text-white">
                {Math.round(topScore * 100)}
                <span className="text-sm text-slate-400 font-normal">%</span>
              </div>
              <div className="mt-1">
                <ConfidenceBadge confidence={dna.confidence} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Secondary Interests */}
      {dna.secondaryInterests.length > 0 && (
        <div className="glass-card p-4">
          <p className="section-header">Secondary Interests</p>
          <div className="flex flex-wrap gap-2">
            {dna.secondaryInterests.map((interest, i) => (
              <span
                key={interest}
                className={`px-3 py-1 rounded-lg text-xs font-semibold border ${
                  SECONDARY_COLORS[i % SECONDARY_COLORS.length]
                } bg-current/10 border-current/30`}
                style={{ color: undefined }}
              >
                <span className={SECONDARY_COLORS[i % SECONDARY_COLORS.length]}>
                  {interest}
                </span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Interest Scores */}
      <div className="glass-card p-4">
        <p className="section-header">Interest Scores</p>
        <div className="space-y-2.5">
          {sortedScores(dna.interestScores).slice(0, 6).map(([topic, score], i) => (
            <ScoreBar
              key={topic}
              label={topic}
              value={score}
              color={i === 0 ? 'blue' : i === 1 ? 'cyan' : i === 2 ? 'violet' : 'emerald'}
            />
          ))}
        </div>
      </div>

      {/* Surface vs Underlying */}
      {(dna.surfaceVsUnderlying.surface.length > 0 || dna.surfaceVsUnderlying.underlying.length > 0) && (
        <div className="glass-card p-4">
          <p className="section-header">Surface vs Underlying</p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs text-slate-500 mb-2 font-medium">Surface Topics</p>
              <div className="space-y-1">
                {dna.surfaceVsUnderlying.surface.slice(0, 4).map(s => (
                  <div key={s} className="text-xs text-slate-400 flex items-center gap-1.5">
                    <span className="w-1 h-1 rounded-full bg-slate-600 flex-shrink-0" />
                    {s}
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-2 font-medium">Underlying Interest</p>
              <div className="space-y-1">
                {dna.surfaceVsUnderlying.underlying.slice(0, 4).map(u => (
                  <div key={u} className="text-xs text-brand-300 flex items-center gap-1.5">
                    <span className="w-1 h-1 rounded-full bg-brand-500 flex-shrink-0" />
                    {u}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Technical Level */}
      <div className="flex items-center gap-2 px-1">
        <span className="text-xs text-slate-500">Technical Level:</span>
        <span className={`text-xs font-semibold ${
          dna.technicalLevel === 'Advanced' ? 'text-violet-400' :
          dna.technicalLevel === 'Intermediate' ? 'text-blue-400' :
          'text-emerald-400'
        }`}>
          {dna.technicalLevel}
        </span>
      </div>
    </div>
  );
}
