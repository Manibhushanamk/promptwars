import React from 'react';
import type { Reel } from '../types';
import { categoryEmoji } from './Badges';
import { Heart, Bookmark, Repeat, Check } from 'lucide-react';

interface ReelPanelProps {
  reels: Reel[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  loading: boolean;
}

function completionBar(rate: number) {
  const pct = Math.round(rate * 100);
  return (
    <div className="flex items-center gap-2 mt-1.5">
      <div className="flex-1 h-1 bg-gray-800 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-[10px] font-mono text-gray-400 font-semibold">{pct}%</span>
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
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[460px] overflow-y-auto pr-1">
      {reels.map((reel) => {
        const selected = selectedIds.includes(reel.id);
        return (
          <div
            key={reel.id}
            onClick={() => onToggle(reel.id)}
            data-testid={`reel-card-${reel.id}`}
            className={`p-3.5 rounded-xl border transition-all duration-200 cursor-pointer flex items-start gap-3 ${
              selected 
                ? 'bg-indigo-500/10 border-indigo-500/50 shadow-md shadow-indigo-500/10' 
                : 'bg-card border-white/10 hover:border-white/20'
            }`}
          >
            <div className="text-xl flex-shrink-0 mt-0.5">
              {categoryEmoji(reel.category)}
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-gray-200 leading-snug line-clamp-2">
                {reel.title}
              </p>
              
              <div className="flex items-center gap-2.5 mt-2 text-[11px] font-semibold">
                <span className="text-indigo-300 font-mono">{reel.category}</span>
                {reel.interaction.liked && (
                  <span className="flex items-center gap-0.5 text-rose-400">
                    <Heart className="w-3 h-3 fill-rose-400" />
                  </span>
                )}
                {reel.interaction.saved && (
                  <span className="flex items-center gap-0.5 text-amber-400">
                    <Bookmark className="w-3 h-3 fill-amber-400" />
                  </span>
                )}
                {(reel.interaction.replayed ?? 0) > 0 && (
                  <span className="flex items-center gap-0.5 text-cyan-400 font-mono">
                    <Repeat className="w-3 h-3" />
                    <span>{reel.interaction.replayed}</span>
                  </span>
                )}
              </div>

              {completionBar(reel.interaction.completionRate)}
            </div>

            <div className="flex-shrink-0 pt-0.5">
              <div className={`w-5 h-5 rounded-lg border flex items-center justify-center transition-all ${
                selected
                  ? 'bg-indigo-600 border-indigo-500 text-white'
                  : 'border-white/20 bg-white/5'
              }`}>
                {selected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
