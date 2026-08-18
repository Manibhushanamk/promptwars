import React from 'react';
import type { Reel, UploadState } from '../types';
import { UploadCloud, CheckCircle2, AlertCircle, Sparkles, Clock, FileCode } from 'lucide-react';

// ── Category helpers ──────────────────────────────────────────────────────────
export const CAT_COLOR: Record<string, string> = {
  Java: '#fb923c', AI: '#a78bfa', HLD: '#60a5fa', Cloud: '#34d399',
  DSA: '#f472b6', Hardware: '#94a3b8', Cybersecurity: '#f87171',
  Career: '#fbbf24', Other: '#4b5563',
};
export const CAT_EMOJI: Record<string, string> = {
  Java: '☕', AI: '🤖', HLD: '🏗️', Cloud: '☁️',
  DSA: '📊', Hardware: '💻', Cybersecurity: '🔒', Career: '💼', Other: '🎭',
};

// ── Engagement weight (mirrors backend) ───────────────────────────────────────
export function engWeight(i: Reel['interaction']): number {
  let s = 0;
  if (i.watched) s += 0.2;
  s += i.completionRate * 0.4;
  if (i.liked) s += 0.2;
  if (i.saved) s += 0.15;
  s += Math.min((i.replayed ?? 0) * 0.05, 0.05);
  return Math.min(s, 1);
}

// ── ModeBadge ─────────────────────────────────────────────────────────────────
export function ModeBadge({ mode }: { mode: string }) {
  if (mode === 'live') return (
    <span className="badge badge-live">
      <span className="pulse-dot w-1.5 h-1.5 rounded-full bg-emerald-400" />LIVE AI
    </span>
  );
  if (mode === 'cached') return (
    <span className="badge badge-cached">
      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />CACHED
    </span>
  );
  return (
    <span className="badge badge-demo">
      <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />DEMO MODE
    </span>
  );
}

// ── Score → label ─────────────────────────────────────────────────────────────
function scoreLabel(v: number): { text: string; cls: string } {
  if (v >= 0.75) return { text: 'HIGH', cls: 'score-high' };
  if (v >= 0.45) return { text: 'MED', cls: 'score-mid' };
  return { text: 'LOW', cls: 'score-low' };
}

// ── QualityRow ────────────────────────────────────────────────────────────────
export function QualityRow({ label, value, invert = false }: { label: string; value: number; invert?: boolean }) {
  const v = invert ? 1 - value : value;
  const { text, cls } = scoreLabel(v);
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-white/5 last:border-0">
      <span className="text-xs font-medium text-gray-400">{label}</span>
      <div className="flex items-center gap-3">
        <div className="w-28 h-1.5 bg-gray-800 rounded-full overflow-hidden">
          <div className="h-full rounded-full transition-all duration-700"
            style={{ width: `${Math.round(v * 100)}%`, background: v >= 0.75 ? 'var(--green)' : v >= 0.45 ? 'var(--amber)' : 'var(--red)' }} />
        </div>
        <span className={`score-chip ${cls}`}>{text} ({Math.round(v * 100)}%)</span>
      </div>
    </div>
  );
}

// ── SignalCard ────────────────────────────────────────────────────────────────
export function SignalCard({ reel, index }: { reel: Reel; index: number }) {
  const weight = engWeight(reel.interaction);
  const isStrong = weight >= 0.7;
  const color = CAT_COLOR[reel.category] ?? '#4b5563';
  const pct = Math.round(reel.interaction.completionRate * 100);

  return (
    <div className={`signal-card fade-up delay-${Math.min(index + 1, 3)}`}
      style={{ animationDelay: `${index * 0.06}s`, opacity: 0 }}>
      <div className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-base"
        style={{ background: `${color}18`, fontSize: '1rem' }}>
        {CAT_EMOJI[reel.category] ?? '📱'}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-bold leading-snug truncate text-white">
          {reel.title}
        </p>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-[10px] font-mono font-bold" style={{ color }}>{reel.category}</span>
          <span className="text-[10px] text-gray-400">{pct}% watched</span>
          {reel.interaction.liked && <span className="text-xs text-rose-400">♥</span>}
          {reel.interaction.saved && <span className="text-xs text-amber-400">↯</span>}
        </div>
        <div className="mt-1.5 h-1 rounded-full overflow-hidden bg-gray-800">
          <div className="h-full rounded-full transition-all duration-700"
            style={{ width: `${pct}%`, background: isStrong ? 'var(--accent)' : 'var(--dim)' }} />
        </div>
      </div>
    </div>
  );
}

// ── JSON Upload Zone ──────────────────────────────────────────────────────────
interface UploadZoneProps {
  state: UploadState;
  onFile: (file: File) => void;
  onAnalyze: () => void;
  onClear: () => void;
  loading: boolean;
}

export function UploadZone({ state, onFile, onAnalyze, onClear, loading }: UploadZoneProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = React.useState(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) onFile(file);
  };

  if (state.status === 'parsed') {
    return (
      <div className="upload-zone has-file p-6 border-emerald-500/40 bg-emerald-500/5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <span className="text-sm font-bold text-emerald-400 uppercase tracking-wide font-mono">
                {state.count} REELS PARSED & READY
              </span>
              {state.count > 20 && (
                <span className="text-xs text-gray-400 font-mono">
                  (top 20 signals analyzed)
                </span>
              )}
            </div>
            <div className="space-y-1 pl-7">
              {state.preview.slice(0, 3).map((t, i) => (
                <p key={i} className="text-xs truncate max-w-sm text-gray-300">
                  · {t}
                </p>
              ))}
              {state.count > 3 && (
                <p className="text-xs text-gray-500 font-mono">
                  + {state.count - 3} more signals…
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="btn-hero py-2.5 px-6 text-xs" onClick={onAnalyze} disabled={loading}>
              {loading ? <><span className="spinner" />Analyzing…</> : '→ Run Analysis'}
            </button>
            <button className="btn-outline py-2 px-3 text-xs" onClick={onClear}>
              Clear
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (state.status === 'error') {
    return (
      <div className="upload-zone p-6 text-center border-rose-500/40 bg-rose-500/5">
        <AlertCircle className="w-8 h-8 text-rose-400 mx-auto mb-2" />
        <p className="text-sm font-bold text-rose-400 mb-1">Upload Error</p>
        <p className="text-xs text-gray-300 mb-4">{state.error}</p>
        <button className="btn-outline text-xs py-1.5 px-4" onClick={onClear}>Try Again</button>
      </div>
    );
  }

  return (
    <div
      className={`upload-zone p-10 text-center ${dragging ? 'drag-over' : ''}`}
      onDragOver={e => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      role="button"
      tabIndex={0}
      aria-label="Upload reel data JSON"
      onKeyDown={e => e.key === 'Enter' && inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={e => { const f = e.target.files?.[0]; if (f) onFile(f); }}
        aria-hidden
      />
      <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mx-auto mb-4">
        <UploadCloud className="w-6 h-6" />
      </div>
      <p className="text-sm font-bold text-white mb-1">
        DROP YOUR REEL HISTORY JSON HERE
      </p>
      <p className="text-xs text-gray-400">
        or click to browse <code className="text-indigo-300 font-mono font-bold">.json</code> data files
      </p>
    </div>
  );
}

// ── Loading Steps ─────────────────────────────────────────────────────────────
const STEPS = [
  'Parsing watch history & completion signals',
  'Mapping surface keywords to Interest DNA',
  'Executing Anti-Hype deterministic filters',
  'Formulating your next curiosity step',
];

export function LoadingSteps({ elapsed }: { elapsed: number }) {
  const step = Math.min(Math.floor(elapsed / 3), 3);
  return (
    <div className="py-8 text-center space-y-6">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-mono font-bold">
        <Clock className="w-3.5 h-3.5" />
        <span>ANALYZING SIGNALS ({elapsed}s)</span>
      </div>

      <div className="max-w-md mx-auto space-y-3 text-left">
        {STEPS.map((s, i) => (
          <div key={i} className="step-item p-3 rounded-xl bg-black/40 border border-white/5">
            <span className={`step-dot ${i < step ? 'done' : i === step ? 'active' : ''}`} />
            <span className={`text-xs font-semibold ${i <= step ? 'text-gray-200' : 'text-gray-600'}`}>
              0{i + 1} {s}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
