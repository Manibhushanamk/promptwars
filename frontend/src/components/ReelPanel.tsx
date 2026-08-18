import React from 'react';
import type { Reel } from '../types';
import { categoryEmoji } from './Badges';

interface ReelPanelProps {
  reels: Reel[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  loading: boolean;
}

function completionBar(rate: number) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex-1 h-0.5 bg-dark-700 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full bg-brand-500"
          style={{ width: `${Math.round(rate * 100)}%` }}
        />
      </div>
      <span className="text-xs text-slate-600">{Math.round(rate * 100)}%</span>
    </div>
  );
}

export function ReelPanel({ reels, selectedIds, onToggle, loading }: ReelPanelProps) {
  if (loading) {
    return (
      <div className="space-y-2">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-16 shimmer rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-2 max-h-[calc(100vh-280px)] overflow-y-auto pr-1">
      {reels.map((reel) => {
        const selected = selectedIds.includes(reel.id);
        return (
          <div
            key={reel.id}
            className={`reel-card ${selected ? 'selected' : ''}`}
            onClick={() => onToggle(reel.id)}
            data-testid={`reel-card-${reel.id}`}
          >
            <div className="flex items-start gap-2">
              <span className="text-lg flex-shrink-0 mt-0.5">
                {categoryEmoji(reel.category)}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-slate-200 leading-snug line-clamp-2">
                  {reel.title}
                </p>
                <div className="flex items-center gap-2 mt-1.5">
                  <span
                    className={`text-xs font-medium ${
                      reel.category === 'Java' ? 'text-orange-400' :
                      reel.category === 'AI' ? 'text-violet-400' :
                      reel.category === 'Cloud' ? 'text-emerald-400' :
                      reel.category === 'HLD' ? 'text-blue-400' :
                      reel.category === 'Hardware' ? 'text-slate-400' :
                      reel.category === 'Cybersecurity' ? 'text-red-400' :
                      reel.category === 'Career' ? 'text-amber-400' :
                      'text-slate-500'
                    }`}
                  >
                    {reel.category}
                  </span>
                  {reel.interaction.liked && (
                    <span className="text-xs text-rose-400">♥</span>
                  )}
                  {reel.interaction.saved && (
                    <span className="text-xs text-amber-400">🔖</span>
                  )}
                  {reel.interaction.replayed > 0 && (
                    <span className="text-xs text-cyan-400">↺{reel.interaction.replayed}</span>
                  )}
                </div>
                {completionBar(reel.interaction.completionRate)}
              </div>
              <div className="flex-shrink-0">
                <div className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-all ${
                  selected
                    ? 'bg-brand-500 border-brand-500'
                    : 'border-dark-600'
                }`}>
                  {selected && (
                    <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
