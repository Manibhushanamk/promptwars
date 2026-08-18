import React, { useState, useEffect } from 'react';
import type { Reel, FinalRecommendation, Scenario } from './types';
import { getHealth, getReels, getRecommendation } from './api';
import { ModeBadge } from './components/Badges';
import { ReelPanel } from './components/ReelPanel';
import { DNAPanel } from './components/DNAPanel';
import { RecommendationPanel } from './components/RecommendationPanel';

// ── Scenario presets for the demo buttons ────────────────────────────────────
const SCENARIOS: { id: Scenario; label: string; desc: string; emoji: string }[] = [
  { id: 'java-trap', label: 'Java Trap', desc: 'Java meme + SWE lifestyle + coding interview + laptop', emoji: '☕' },
  { id: 'full', label: 'Full Dataset', desc: 'All 12 reels — full spectrum analysis', emoji: '🌐' },
  { id: 'ai-hype', label: 'AI Hype', desc: 'AI tools hype + ML + GPU signals', emoji: '🤖' },
  { id: 'mixed', label: 'Mixed', desc: 'Technology + entertainment noise', emoji: '🎭' },
];

export default function App() {
  const [reels, setReels] = useState<Reel[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [scenario, setScenario] = useState<Scenario>('java-trap');
  const [recommendation, setRecommendation] = useState<FinalRecommendation | null>(null);
  const [loading, setLoading] = useState(false);
  const [reelsLoading, setReelsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<'live' | 'cached' | 'demo'>('demo');
  const [backendMode, setBackendMode] = useState<string>('demo');

  // Load reels and check health on mount
  useEffect(() => {
    Promise.all([
      getReels().then(r => {
        setReels(r.reels);
        setReelsLoading(false);
        // Pre-select Java trap scenario
        const javaIds = r.reels.filter(rl => ['r001','r002','r003','r008'].includes(rl.id)).map(rl => rl.id);
        setSelectedIds(javaIds);
      }),
      getHealth().then(h => setBackendMode(h.mode)),
    ]).catch(() => {
      setReelsLoading(false);
      setError('Backend not reachable. Make sure the server is running on port 3001.');
    });
  }, []);

  const handleScenarioChange = (s: Scenario) => {
    setScenario(s);
    setRecommendation(null);
    setError(null);

    // Auto-select reels for scenario
    const scenarioReelIds: Record<Scenario, string[]> = {
      'java-trap': ['r001', 'r002', 'r003', 'r008'],
      'full': reels.map(r => r.id),
      'ai-hype': ['r007', 'r006', 'r009'],
      'mixed': ['r001', 'r006', 'r010', 'r012'],
    };
    setSelectedIds(scenarioReelIds[s] ?? []);
  };

  const handleToggleReel = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
    setScenario('full');
    setRecommendation(null);
  };

  const handleAnalyze = async () => {
    setLoading(true);
    setError(null);
    setRecommendation(null);
    try {
      const result = await getRecommendation(
        scenario,
        selectedIds.length > 0 ? selectedIds : undefined
      );
      setRecommendation(result);
      setMode(result.mode);
    } catch (e) {
      setError((e as Error).message ?? 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  const selectedReels = reels.filter(r => selectedIds.includes(r.id));

  return (
    <div className="min-h-screen hero-bg grid-bg font-sans">

      {/* ── HEADER ─────────────────────────────────────────────────────────── */}
      <header className="border-b border-dark-700/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3">
              <span className="text-2xl">🧬</span>
              <div>
                <h1 className="text-lg font-black text-white leading-none">
                  THE ALGORITHM KNOWS YOU TOO WELL
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  Discover where your curiosity is heading.
                </p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {recommendation && <ModeBadge mode={mode} />}
            <a
              href="/admin"
              className="text-xs text-slate-600 hover:text-slate-400 transition-colors"
            >
              Admin
            </a>
          </div>
        </div>
      </header>

      {/* ── SCENARIO SELECTOR ─────────────────────────────────────────────── */}
      <div className="border-b border-dark-700/30">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center gap-2 overflow-x-auto">
          <span className="text-xs text-slate-600 flex-shrink-0 mr-1">Demo scenario:</span>
          {SCENARIOS.map(s => (
            <button
              key={s.id}
              className={`btn-scenario flex-shrink-0 ${scenario === s.id ? 'active' : ''}`}
              onClick={() => handleScenarioChange(s.id)}
              title={s.desc}
              data-testid={`scenario-${s.id}`}
            >
              {s.emoji} {s.label}
            </button>
          ))}
          <div className="ml-auto flex-shrink-0">
            <span className="text-xs text-slate-600">
              Backend: <span className={backendMode === 'live' ? 'text-emerald-400' : 'text-amber-400'}>
                {backendMode === 'live' ? '● LIVE AI' : '● DEMO'}
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* ── MAIN LAYOUT ───────────────────────────────────────────────────── */}
      <main className="max-w-7xl mx-auto px-6 py-6">
        <div className="grid grid-cols-12 gap-5 items-start">

          {/* ── LEFT: WHAT YOU WATCHED ───────────────────────────────────── */}
          <aside className="col-span-3">
            <div className="glass-card p-4 sticky top-24">
              <div className="flex items-center justify-between mb-3">
                <p className="section-header mb-0">What You Watched</p>
                <span className="text-xs text-slate-600">
                  {selectedIds.length}/{reels.length} selected
                </span>
              </div>

              <ReelPanel
                reels={reels}
                selectedIds={selectedIds}
                onToggle={handleToggleReel}
                loading={reelsLoading}
              />

              <div className="mt-4 pt-3 border-t border-dark-700">
                <button
                  className="btn-primary w-full text-center"
                  onClick={handleAnalyze}
                  disabled={loading || selectedIds.length === 0}
                  data-testid="analyze-btn"
                  id="analyze-interests-btn"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin h-3 w-3" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Analyzing...
                    </span>
                  ) : '🧬 Analyze Interests'}
                </button>
              </div>
            </div>
          </aside>

          {/* ── CENTER: INTEREST DNA ─────────────────────────────────────── */}
          <section className="col-span-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-300 flex items-center gap-2">
                <span>🧬</span> Interest DNA
              </h2>
              {recommendation && (
                <ModeBadge mode={recommendation.mode} />
              )}
            </div>

            <DNAPanel
              dna={recommendation?.interestDNA}
              loading={loading}
              confidence={recommendation?.confidence}
            />

            {/* Java Trap Explainer */}
            {scenario === 'java-trap' && !loading && (
              <div className="mt-4 glass-card p-4 border-amber-500/20">
                <p className="text-xs font-bold text-amber-400 mb-2">☕ The Java Trap Demo</p>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Surface topics: <span className="text-amber-300">Java meme, coding interview, laptop comparison</span>
                  <br />
                  Underlying interest: <span className="text-brand-300">Software Engineering / Technology</span>
                  <br />
                  The system identifies the <em>deeper pattern</em>, not just the keyword.
                </p>
              </div>
            )}
          </section>

          {/* ── RIGHT: NEXT RABBIT HOLE ──────────────────────────────────── */}
          <section className="col-span-5">
            <div className="mb-3">
              <h2 className="text-sm font-bold text-slate-300 flex items-center gap-2">
                <span>🐇</span> Next Rabbit Hole
              </h2>
            </div>

            <RecommendationPanel
              rec={recommendation}
              loading={loading}
              error={error}
            />
          </section>
        </div>

        {/* ── SELECTED REELS PREVIEW ─────────────────────────────────────── */}
        {selectedReels.length > 0 && !loading && (
          <div className="mt-6 glass-card p-4">
            <p className="section-header">
              Selected Context — {selectedReels.length} reel{selectedReels.length > 1 ? 's' : ''}
            </p>
            <div className="flex flex-wrap gap-2">
              {selectedReels.map(r => (
                <div
                  key={r.id}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs"
                  style={{ background: 'rgba(58,95,248,0.08)', border: '1px solid rgba(58,95,248,0.2)' }}
                >
                  <span>{r.category === 'Java' ? '☕' : r.category === 'AI' ? '🤖' : r.category === 'Cloud' ? '☁️' : r.category === 'Hardware' ? '💻' : r.category === 'Other' ? '🎭' : '📱'}</span>
                  <span className="text-slate-300">{r.title.substring(0, 40)}{r.title.length > 40 ? '…' : ''}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* ── FOOTER ────────────────────────────────────────────────────────── */}
      <footer className="border-t border-dark-700/30 mt-8">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <p className="text-xs text-slate-600">
            Prompt Wars — The Algorithm Knows You Too Well
          </p>
          <p className="text-xs text-slate-700">
            Powered by NVIDIA NIM · GLM-5.2 · Llama 3.3
          </p>
        </div>
      </footer>
    </div>
  );
}
