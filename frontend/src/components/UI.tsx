import React from 'react';
import type { Reel, UploadState } from '../types';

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
      <span className="pulse-dot w-1.5 h-1.5 rounded-full bg-green-400" />LIVE AI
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
    <div className="flex items-center justify-between py-2 border-b last:border-0"
      style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
      <span className="text-sm" style={{ color: 'var(--muted)' }}>{label}</span>
      <div className="flex items-center gap-3">
        <div className="w-24 h-0.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
          <div className="h-full rounded-full transition-all duration-700"
            style={{ width: `${Math.round(v * 100)}%`, background: v >= 0.75 ? 'var(--green)' : v >= 0.45 ? 'var(--amber)' : 'var(--red)' }} />
        </div>
        <span className={`score-chip ${cls}`}>{text}</span>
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
        <p className="text-sm font-semibold leading-snug truncate" style={{ color: 'var(--text)' }}>
          {reel.title}
        </p>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-xs font-bold" style={{ color }}>{reel.category}</span>
          <span className="text-xs" style={{ color: 'var(--muted)' }}>{pct}% watched</span>
          {reel.interaction.liked && <span className="text-xs text-rose-400">♥</span>}
          {reel.interaction.saved && <span className="text-xs text-amber-400">↯</span>}
        </div>
        <div className="mt-1.5 h-0.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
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
      <div className="upload-zone has-file p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span style={{ color: 'var(--green)' }}>✓</span>
              <span className="text-sm font-bold" style={{ color: 'var(--green)' }}>
                {state.count} REELS READY
              </span>
              {state.count > 20 && (
                <span className="text-xs" style={{ color: 'var(--muted)' }}>
                  (top 20 signals used)
                </span>
              )}
            </div>
            <div className="space-y-0.5">
              {state.preview.slice(0, 3).map((t, i) => (
                <p key={i} className="text-xs truncate max-w-xs" style={{ color: 'var(--muted)' }}>
                  · {t}
                </p>
              ))}
              {state.count > 3 && (
                <p className="text-xs" style={{ color: 'var(--dim)' }}>
                  + {state.count - 3} more…
                </p>
              )}
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <button className="btn-hero py-2.5 px-5 text-xs" onClick={onAnalyze} disabled={loading}>
              {loading ? <><span className="spinner" />Analyzing…</> : '→ Analyze'}
            </button>
            <button className="btn-outline py-1.5 px-3 text-xs" onClick={onClear}>
              Clear
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (state.status === 'error') {
    return (
      <div className="upload-zone p-6 text-center" style={{ borderColor: 'rgba(244,63,94,0.3)' }}>
        <p className="text-sm font-semibold mb-1" style={{ color: 'var(--red)' }}>Upload Error</p>
        <p className="text-xs mb-3" style={{ color: 'var(--muted)' }}>{state.error}</p>
        <button className="btn-outline text-xs py-1.5 px-4" onClick={onClear}>Try Again</button>
      </div>
    );
  }

  return (
    <div
      className={`upload-zone p-8 text-center ${dragging ? 'drag-over' : ''}`}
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
      <div className="text-2xl mb-3">📂</div>
      <p className="text-sm font-semibold mb-1" style={{ color: 'var(--text)' }}>
        DROP YOUR REEL DATA HERE
      </p>
      <p className="text-xs" style={{ color: 'var(--muted)' }}>
        or click to choose a <code style={{ color: 'var(--accent-bright)' }}>.json</code> file
      </p>
    </div>
  );
}

// ── Loading Steps ─────────────────────────────────────────────────────────────
const STEPS = [
  'Reading your interactions',
  'Finding the pattern',
  'Checking recommendation quality',
  'Finding your next rabbit hole',
];

export function LoadingSteps({ elapsed }: { elapsed: number }) {
  const step = Math.min(Math.floor(elapsed / 4), 3);
  return (
    <div className="py-10 text-center">
      <div className="inline-flex flex-col items-start gap-3 mx-auto">
        <p className="label mb-2 self-center">ANALYZING YOUR SIGNALS</p>
        {STEPS.map((s, i) => (
          <div key={i} className="step-item">
            <span className={`step-dot ${i < step ? 'done' : i === step ? 'active' : ''}`} />
            <span className="text-sm" style={{ color: i <= step ? 'var(--text)' : 'var(--dim)' }}>
              {String(i + 1).padStart(2, '0')} {s}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
