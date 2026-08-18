import React from 'react';
import type { Confidence, Mode, Category } from '../types';

// ── Mode Badge ────────────────────────────────────────────────────────────────
export function ModeBadge({ mode }: { mode: Mode }) {
  const dot = <span className="pulse-dot w-1.5 h-1.5 rounded-full inline-block" />;
  if (mode === 'live') return (
    <div className="mode-live">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 pulse-dot" />
      LIVE AI
    </div>
  );
  if (mode === 'cached') return (
    <div className="mode-cached">
      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 pulse-dot" />
      CACHED
    </div>
  );
  return (
    <div className="mode-demo">
      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 pulse-dot" />
      DEMO MODE
    </div>
  );
}

// ── Confidence Badge ──────────────────────────────────────────────────────────
export function ConfidenceBadge({ confidence }: { confidence: Confidence }) {
  if (confidence === 'High') return <span className="confidence-high">● High Confidence</span>;
  if (confidence === 'Medium') return <span className="confidence-medium">● Medium Confidence</span>;
  return <span className="confidence-low">● Low Confidence</span>;
}

// ── Difficulty Badge ──────────────────────────────────────────────────────────
export function DifficultyBadge({ difficulty }: { difficulty: string }) {
  const colors: Record<string, string> = {
    Beginner: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/30',
    Intermediate: 'text-blue-400 bg-blue-400/10 border-blue-400/30',
    Advanced: 'text-violet-400 bg-violet-400/10 border-violet-400/30',
  };
  const cls = colors[difficulty] ?? colors.Beginner;
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${cls}`}>
      {difficulty}
    </span>
  );
}

// ── Category Badge ────────────────────────────────────────────────────────────
const CATEGORY_COLORS: Record<string, string> = {
  AI: 'text-violet-400 bg-violet-400/10 border-violet-400/30',
  HLD: 'text-blue-400 bg-blue-400/10 border-blue-400/30',
  Cloud: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/30',
  Java: 'text-orange-400 bg-orange-400/10 border-orange-400/30',
  DSA: 'text-pink-400 bg-pink-400/10 border-pink-400/30',
  Hardware: 'text-slate-400 bg-slate-400/10 border-slate-400/30',
  Cybersecurity: 'text-red-400 bg-red-400/10 border-red-400/30',
  Career: 'text-amber-400 bg-amber-400/10 border-amber-400/30',
  Other: 'text-slate-500 bg-slate-500/10 border-slate-500/30',
};

export function CategoryBadge({ category }: { category: Category | string }) {
  const cls = CATEGORY_COLORS[category] ?? CATEGORY_COLORS.Other;
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${cls}`}>
      {category}
    </span>
  );
}

// ── Score Bar ─────────────────────────────────────────────────────────────────
export function ScoreBar({ value, label, color = 'blue' }: {
  value: number; label: string; color?: 'blue' | 'violet' | 'cyan' | 'rose' | 'emerald';
}) {
  const gradients: Record<string, string> = {
    blue: 'from-brand-500 to-accent-cyan',
    violet: 'from-accent-violet to-brand-500',
    cyan: 'from-accent-cyan to-accent-emerald',
    rose: 'from-accent-rose to-accent-amber',
    emerald: 'from-accent-emerald to-accent-cyan',
  };

  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-slate-500 w-20 flex-shrink-0">{label}</span>
      <div className="flex-1 h-1.5 bg-dark-700 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${gradients[color]} transition-all duration-700`}
          style={{ width: `${Math.round(value * 100)}%` }}
        />
      </div>
      <span className="text-xs text-slate-400 w-8 text-right">{Math.round(value * 100)}%</span>
    </div>
  );
}

// ── Loading Skeleton ──────────────────────────────────────────────────────────
export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`shimmer rounded-lg ${className}`} />;
}

// ── Reel Emoji ────────────────────────────────────────────────────────────────
const CATEGORY_EMOJI: Record<string, string> = {
  Java: '☕', AI: '🤖', HLD: '🏗️', Cloud: '☁️', DSA: '📊',
  Hardware: '💻', Cybersecurity: '🔒', Career: '💼', Other: '🎭',
};
export function categoryEmoji(cat: string): string {
  return CATEGORY_EMOJI[cat] ?? '📱';
}

// ── Hype Risk Indicator ───────────────────────────────────────────────────────
export function HypeRiskPill({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  let cls = 'text-emerald-400 bg-emerald-400/10 border-emerald-400/30';
  let label = 'Low Hype';
  if (value > 0.6) { cls = 'text-rose-400 bg-rose-400/10 border-rose-400/30'; label = 'High Hype'; }
  else if (value > 0.3) { cls = 'text-amber-400 bg-amber-400/10 border-amber-400/30'; label = 'Med Hype'; }
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${cls}`}>
      {label} ({pct}%)
    </span>
  );
}
