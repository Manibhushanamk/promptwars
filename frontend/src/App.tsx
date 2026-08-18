import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { Reel, FinalRecommendation, Scenario, UploadState } from './types';
import { getHealth, getReels, getRecommendation, analyzeUploadedReels, downloadSampleJSON } from './api';
import { ModeBadge, SignalCard, UploadZone, LoadingSteps, QualityRow, CAT_COLOR, CAT_EMOJI } from './components/UI';
import { FeedDNASection, CuriosityMapSection, ImproveFeedSection, WhyNotSection, LearningSection, LearningPathSection, FeedbackSection, RoleSelectorSection, TrainFeedSection } from './components/ExtendedUI';

// ── Scenario presets ──────────────────────────────────────────────────────────
const SCENARIOS: { id: Scenario; label: string; desc: string }[] = [
  { id: 'java-trap', label: '☕ Java Trap', desc: 'Java meme + SWE lifestyle + interview + laptop → Software Engineering' },
  { id: 'full', label: '🌐 Full Dataset', desc: 'All 12 reels' },
  { id: 'ai-hype', label: '🤖 AI Hype', desc: 'Hype + ML + GPU signals' },
  { id: 'mixed', label: '🎭 Mixed', desc: 'Tech + entertainment noise' },
];

const SCENARIO_IDS: Record<Scenario, string[]> = {
  'java-trap': ['r001', 'r002', 'r003', 'r008'],
  'full': [],
  'ai-hype': ['r007', 'r006', 'r009'],
  'mixed': ['r001', 'r006', 'r010', 'r012'],
};

// ── Parse uploaded JSON ───────────────────────────────────────────────────────
function parseUpload(text: string): { reels: Reel[]; error: string | null } {
  let data: unknown;
  try { data = JSON.parse(text); } catch {
    return { reels: [], error: 'Invalid JSON. Please check your file.' };
  }
  const arr: unknown[] = Array.isArray(data) ? data : (data as Record<string, unknown>)?.reels as unknown[] ?? [];
  if (!arr.length) return { reels: [], error: 'Your JSON is valid but no reels were found. Expected an array or { "reels": [...] }.' };
  const reels = arr.slice(0, 20).filter((r): r is Reel => {
    const x = r as Record<string, unknown>;
    return typeof x?.id === 'string' && typeof x?.title === 'string';
  });
  if (!reels.length) return { reels: [], error: 'Your JSON is valid, but the Reel format is missing required fields (id, title).' };
  return { reels, error: null };
}

export default function App() {
  const [reels, setReels] = useState<Reel[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [scenario, setScenario] = useState<Scenario>('java-trap');
  const [rec, setRec] = useState<FinalRecommendation | null>(null);
  const [loading, setLoading] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [backendMode, setBackendMode] = useState('demo');
  const [upload, setUpload] = useState<UploadState>({ status: 'idle', reels: [], count: 0, preview: [], error: null });
  const resultsRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    Promise.all([
      getReels().then(r => {
        setReels(r.reels);
        setSelectedIds(SCENARIO_IDS['java-trap']);
      }),
      getHealth().then(h => setBackendMode(h.mode)),
    ]).catch(() => setError('Backend not reachable — is the server running on port 3001?'));
  }, []);

  const startTimer = () => {
    setElapsed(0);
    timerRef.current = setInterval(() => setElapsed(e => e + 1), 1000);
  };
  const stopTimer = () => { if (timerRef.current) clearInterval(timerRef.current); };

  const runAnalysis = async (fn: () => Promise<FinalRecommendation>) => {
    setLoading(true); setError(null); setRec(null); startTimer();
    try {
      const result = await fn();
      setRec(result);
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
    } catch (e) { setError((e as Error).message ?? 'Analysis failed'); }
    finally { setLoading(false); stopTimer(); }
  };

  const handleAnalyze = () => {
    if (upload.status === 'parsed' && upload.reels.length) {
      runAnalysis(() => analyzeUploadedReels(upload.reels));
    } else {
      const ids = scenario === 'full' ? reels.map(r => r.id) : selectedIds;
      runAnalysis(() => getRecommendation(scenario, ids.length ? ids : undefined));
    }
  };

  const handleScenario = (s: Scenario) => {
    setScenario(s);
    setSelectedIds(s === 'full' ? reels.map(r => r.id) : SCENARIO_IDS[s]);
    setRec(null); setError(null);
    setUpload({ status: 'idle', reels: [], count: 0, preview: [], error: null });
  };

  const handleUploadFile = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = e => {
      const { reels: parsed, error: err } = parseUpload(e.target?.result as string);
      if (err) setUpload({ status: 'error', reels: [], count: 0, preview: [], error: err });
      else setUpload({ status: 'parsed', reels: parsed, count: parsed.length, preview: parsed.slice(0, 3).map(r => r.title), error: null });
    };
    reader.readAsText(file);
  }, []);

  const clearUpload = () => setUpload({ status: 'idle', reels: [], count: 0, preview: [], error: null });

  const selectedReels = upload.status === 'parsed'
    ? upload.reels.slice(0, 20)
    : reels.filter(r => selectedIds.includes(r.id));

  const dna = rec?.interestDNA;
  const topScore = dna ? Math.max(...Object.values(dna.interestScores), 0) : 0;
  const catColor = rec ? (CAT_COLOR[rec.category] ?? '#6366f1') : '#6366f1';

  return (
    <div style={{ background: 'var(--ink)', minHeight: '100vh', position: 'relative', zIndex: 1 }}>

      {/* ── NAV ── */}
      <nav style={{ borderBottom: '1px solid var(--border)', backdropFilter: 'blur(12px)', position: 'sticky', top: 0, zIndex: 50, background: 'rgba(10,10,15,0.85)' }}>
        <div className="page-width flex items-center justify-between py-3">
          <div className="flex items-center gap-2">
            <span style={{ fontSize: '1.1rem' }}>🧬</span>
            <span className="text-xs font-bold tracking-widest" style={{ color: 'var(--muted)', letterSpacing: '0.12em' }}>
              PROMPT WARS
            </span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <span className={`pulse-dot w-1.5 h-1.5 rounded-full ${backendMode === 'live' ? 'bg-green-400' : 'bg-amber-400'}`} />
              <span className="text-xs font-bold" style={{ color: backendMode === 'live' ? 'var(--green)' : 'var(--amber)' }}>
                AI {backendMode === 'live' ? 'LIVE' : 'DEMO'}
              </span>
            </div>
            <a href="/admin" className="text-xs" style={{ color: 'var(--muted)' }}>Admin</a>
          </div>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="section grid-bg">
        <div className="page-width text-center">
          <p className="label mb-6">AI REEL INTELLIGENCE</p>
          <h1 className="headline text-5xl md:text-7xl mb-6" style={{ letterSpacing: '-0.03em', lineHeight: 0.92 }}>
            THE ALGORITHM<br />
            <span style={{ color: 'var(--accent-bright)' }}>KNOWS YOU</span><br />
            TOO WELL.
          </h1>
          <p className="text-base md:text-lg mb-10 max-w-lg mx-auto" style={{ color: 'var(--muted)', lineHeight: 1.6 }}>
            We don't recommend what you watched.<br />
            We recommend <em style={{ color: '#e5e7eb', fontStyle: 'normal', fontWeight: 600 }}>where your curiosity is heading.</em>
          </p>

          {/* Scenario pills */}
          <div className="flex flex-wrap justify-center gap-2 mb-8">
            {SCENARIOS.map(s => (
              <button key={s.id} className={`btn-scenario ${scenario === s.id && upload.status === 'idle' ? 'active' : ''}`}
                onClick={() => handleScenario(s.id)} title={s.desc} data-testid={`scenario-${s.id}`}>
                {s.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap justify-center items-center gap-3 mb-4">
            <button className="btn-hero" id="analyze-interests-btn" data-testid="analyze-btn"
              onClick={handleAnalyze} disabled={loading || (upload.status === 'idle' && selectedIds.length === 0)}>
              {loading ? <><span className="spinner" />Analyzing…</> : '→ Analyze My Reels'}
            </button>
            <button className="btn-outline" onClick={() => document.getElementById('upload-section')?.scrollIntoView({ behavior: 'smooth' })}>
              ↑ Upload JSON
            </button>
          </div>

          <button className="text-xs underline underline-offset-2" style={{ color: 'var(--muted)' }}
            onClick={downloadSampleJSON}>
            Download sample JSON
          </button>

          {/* Scroll hint */}
          <div className="mt-14 flex justify-center">
            <div className="flex flex-col items-center gap-1" style={{ color: 'var(--dim)' }}>
              <span className="text-xs" style={{ letterSpacing: '0.08em' }}>SCROLL</span>
              <span style={{ fontSize: '0.7rem' }}>↓</span>
            </div>
          </div>
        </div>
      </section>

      <div className="glow-line" />

      {/* ── UPLOAD ── */}
      <section id="upload-section" className="section-sm">
        <div className="page-width max-w-2xl">
          <p className="label-muted mb-3">BRING YOUR OWN DATA</p>
          <UploadZone state={upload} onFile={handleUploadFile} onAnalyze={handleAnalyze} onClear={clearUpload} loading={loading} />
        </div>
      </section>

      <div className="divider" />

      {/* ── SIGNALS ── */}
      <section className="section-sm">
        <div className="page-width">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="label-muted mb-2">YOUR SIGNALS</p>
              <h2 className="text-3xl font-black" style={{ letterSpacing: '-0.02em' }}>What You Watched</h2>
            </div>
            <span className="text-xs" style={{ color: 'var(--muted)' }}>
              {selectedReels.length} reel{selectedReels.length !== 1 ? 's' : ''} selected
            </span>
          </div>
          {selectedReels.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {selectedReels.map((r, i) => <SignalCard key={r.id} reel={r} index={i} />)}
            </div>
          ) : (
            <p className="text-sm" style={{ color: 'var(--muted)' }}>No reels selected. Choose a scenario above.</p>
          )}
          <div className="mt-6">
            <button className="btn-hero" onClick={handleAnalyze}
              disabled={loading || selectedReels.length === 0}>
              {loading ? <><span className="spinner" />Analyzing…</> : '→ Analyze These Signals'}
            </button>
          </div>
        </div>
      </section>

      {/* ── LOADING ── */}
      {loading && (
        <section className="section-sm">
          <div className="page-width max-w-md mx-auto">
            <LoadingSteps elapsed={elapsed} />
          </div>
        </section>
      )}

      {/* ── ERROR ── */}
      {error && !loading && (
        <section className="section-sm">
          <div className="page-width max-w-xl">
            <div className="card p-5" style={{ borderColor: 'rgba(244,63,94,0.3)' }}>
              <p className="text-sm font-bold mb-1" style={{ color: 'var(--red)' }}>⚠ Analysis Error</p>
              <p className="text-xs" style={{ color: 'var(--muted)' }}>{error}</p>
            </div>
          </div>
        </section>
      )}

      {/* ── RESULTS ── */}
      {rec && !loading && (
        <div ref={resultsRef}>
          <div className="glow-line" />

          {/* THE PATTERN — Aha moment */}
          <section className="section-sm" style={{ background: 'rgba(99,102,241,0.03)' }}>
            <div className="page-width max-w-3xl mx-auto text-center">
              <p className="label-muted mb-8">THE PATTERN</p>
              {selectedReels.slice(0, 4).length > 0 && (
                <div className="flex flex-wrap justify-center items-center gap-2 mb-6">
                  {selectedReels.slice(0, 4).map((r, i) => (
                    <React.Fragment key={r.id}>
                      <div className="card px-3 py-2 text-xs font-semibold" style={{ color: 'var(--text)', borderColor: 'var(--border-accent)' }}>
                        {CAT_EMOJI[r.category] ?? '📱'} {r.title.substring(0, 28)}{r.title.length > 28 ? '…' : ''}
                      </div>
                      {i < Math.min(selectedReels.length - 1, 3) && (
                        <span className="text-sm" style={{ color: 'var(--dim)' }}>+</span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              )}
              <div className="flex flex-col items-center gap-2 mb-6">
                <span className="text-2xl" style={{ color: 'var(--dim)' }}>↓</span>
                <span className="text-xs font-bold px-3 py-1 rounded-full"
                  style={{ background: 'rgba(244,63,94,0.12)', color: '#fb7185', border: '1px solid rgba(244,63,94,0.25)' }}>
                  NOT JUST "{selectedReels[0]?.category?.toUpperCase() ?? 'SURFACE TOPIC'}"
                </span>
                <span className="text-2xl" style={{ color: 'var(--dim)' }}>↓</span>
              </div>
              <h3 className="text-4xl md:text-5xl font-black" style={{ color: 'var(--accent-bright)', letterSpacing: '-0.02em' }}>
                {rec.interestDetected}
              </h3>
              <p className="mt-4 text-sm max-w-lg mx-auto" style={{ color: 'var(--muted)' }}>{rec.why}</p>
              <div className="flex items-center justify-center gap-2 mt-4">
                <ModeBadge mode={rec.mode} />
              </div>
            </div>
          </section>

          <div className="divider" />

          {/* INTEREST DNA */}
          {dna && (
            <section className="section-sm">
              <div className="page-width">
                <p className="label-muted mb-2">YOUR INTEREST DNA</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                  <div>
                    <div className="mb-1">
                      <span className="text-xs" style={{ color: 'var(--muted)' }}>PRIMARY INTEREST</span>
                    </div>
                    <h2 className="text-4xl font-black mb-2" style={{ color: 'var(--text)', letterSpacing: '-0.02em' }}>
                      {dna.primaryInterest}
                    </h2>
                    <div className="flex items-center gap-3 mb-6">
                      <span className="text-3xl font-black" style={{ color: 'var(--accent-bright)' }}>
                        {Math.round(topScore * 100)}%
                      </span>
                      <span className={`score-chip ${rec.confidence === 'High' ? 'score-high' : rec.confidence === 'Medium' ? 'score-mid' : 'score-low'}`}>
                        {rec.confidence} Confidence
                      </span>
                    </div>
                    <p className="text-xs mb-4" style={{ color: 'var(--muted)' }}>
                      INFERRED FROM {rec.evidence?.length ?? dna.evidence.length} SIGNALS · {dna.technicalLevel} Level
                    </p>
                    {dna.secondaryInterests.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {dna.secondaryInterests.slice(0, 5).map(s => (
                          <span key={s} className="text-xs px-3 py-1 rounded-full font-semibold"
                            style={{ background: 'rgba(99,102,241,0.1)', color: 'var(--accent-bright)', border: '1px solid var(--border-accent)' }}>
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="space-y-3">
                    <p className="text-xs font-semibold mb-4" style={{ color: 'var(--muted)', letterSpacing: '0.08em' }}>INTEREST SCORES</p>
                    {Object.entries(dna.interestScores).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([topic, score]) => (
                      <div key={topic} className="flex items-center gap-3">
                        <span className="text-xs w-36 flex-shrink-0 truncate" style={{ color: 'var(--muted)' }}>{topic}</span>
                        <div className="flex-1 interest-track">
                          <div className="interest-fill" style={{ width: `${Math.round(score * 100)}%` }} />
                        </div>
                        <span className="text-xs w-8 text-right font-mono" style={{ color: 'var(--accent-bright)' }}>
                          {Math.round(score * 100)}
                        </span>
                      </div>
                    ))}
                    {dna.surfaceVsUnderlying.surface.length > 0 && (
                      <div className="mt-4 pt-4" style={{ borderTop: '1px solid var(--border)' }}>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-xs mb-2" style={{ color: 'var(--muted)' }}>SURFACE</p>
                            {dna.surfaceVsUnderlying.surface.slice(0, 3).map(s => (
                              <p key={s} className="text-xs" style={{ color: 'var(--dim)' }}>· {s}</p>
                            ))}
                          </div>
                          <div>
                            <p className="text-xs mb-2" style={{ color: 'var(--accent-bright)' }}>UNDERLYING</p>
                            {dna.surfaceVsUnderlying.underlying.slice(0, 3).map(u => (
                              <p key={u} className="text-xs font-semibold" style={{ color: 'var(--text)' }}>· {u}</p>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </section>
          )}

          <div className="glow-line" />

          {/* FEED DNA */}
          <FeedDNASection rec={rec} />

          {/* CURIOSITY MAP */}
          <CuriosityMapSection rec={rec} />

          {/* IMPROVE MY FEED */}
          <ImproveFeedSection rec={rec} />

          {/* ROLE SELECTOR */}
          <RoleSelectorSection />

          {/* HOW TO TRAIN YOUR FEED */}
          <TrainFeedSection rec={rec} />

          <div className="glow-line" />

          {/* NEXT RABBIT HOLE */}
          <section className="section">
            <div className="page-width max-w-3xl mx-auto">
              <p className="label mb-4">YOUR NEXT RABBIT HOLE</p>
              <div className="card-accent p-8 md:p-10" style={{ background: `linear-gradient(135deg, ${catColor}08, var(--card))` }}>
                <div className="flex flex-wrap items-center gap-2 mb-5">
                  <span className="text-xl">{CAT_EMOJI[rec.category] ?? '📱'}</span>
                  <span className="cat-chip text-xs font-bold" style={{ background: `${catColor}18`, color: catColor }}>
                    {rec.category}
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded font-semibold"
                    style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--muted)' }}>
                    {rec.difficulty}
                  </span>
                  <span className={`score-chip ${rec.confidence === 'High' ? 'score-high' : rec.confidence === 'Medium' ? 'score-mid' : 'score-low'}`}>
                    {rec.confidence} Confidence
                  </span>
                </div>
                <h3 className="text-3xl md:text-4xl font-black mb-4" style={{ letterSpacing: '-0.02em', lineHeight: 1.1 }}>
                  {rec.recommendedTechReel}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: '#9ca3af' }}>
                  {rec.whyThisRecommendation}
                </p>
              </div>
            </div>
          </section>

          <div className="divider" />

          {/* WHY + EVIDENCE */}
          <section className="section-sm">
            <div className="page-width max-w-3xl mx-auto">
              <p className="label-muted mb-6">WHY YOU GOT THIS</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <p className="text-base leading-relaxed mb-6" style={{ color: '#9ca3af' }}>
                    {rec.why || rec.whyThisRecommendation}
                  </p>
                </div>
                {rec.evidence && rec.evidence.length > 0 && (
                  <div className="space-y-3">
                    <p className="text-xs font-semibold mb-3" style={{ color: 'var(--muted)', letterSpacing: '0.08em' }}>EVIDENCE SIGNALS</p>
                    {rec.evidence.slice(0, 4).map((ev, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <span className="text-xs flex-shrink-0 mt-0.5" style={{ color: 'var(--accent-bright)' }}>→</span>
                        <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>{ev}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>

          <div className="divider" />

          {/* WHY NOT */}
          <WhyNotSection rec={rec} />

          <div className="divider" />

          {/* QUALITY CHECK */}
          <section className="section-sm">
            <div className="page-width max-w-xl">
              <p className="label-muted mb-6">RECOMMENDATION QUALITY</p>
              <div className="card p-5">
                {rec.relevanceScore !== undefined && <QualityRow label="Relevance" value={rec.relevanceScore} />}
                {rec.noveltyScore !== undefined && <QualityRow label="Novelty" value={rec.noveltyScore} />}
                {rec.qualityScore !== undefined && <QualityRow label="Technical Value" value={rec.qualityScore} />}
                {rec.hypeRisk !== undefined && <QualityRow label="Hype Risk" value={rec.hypeRisk} invert />}
                <QualityRow label="Difficulty Fit" value={rec.difficulty === 'Beginner' ? 0.9 : rec.difficulty === 'Intermediate' ? 0.85 : 0.75} />
                <div className="pt-3 flex flex-wrap gap-2">
                  {rec.hypeRisk !== undefined && rec.hypeRisk < 0.3 && (
                    <span className="text-xs score-chip score-high">✓ LOW HYPE</span>
                  )}
                  {rec.noveltyScore !== undefined && rec.noveltyScore > 0.6 && (
                    <span className="text-xs score-chip score-high">✓ NEW DIRECTION</span>
                  )}
                  {rec.hypeRisk !== undefined && rec.hypeRisk > 0.6 && (
                    <span className="text-xs score-chip score-low">⚠ HYPE DETECTED</span>
                  )}
                  <span className="text-xs score-chip score-high">✓ USEFUL</span>
                </div>
              </div>
            </div>
          </section>

          <div className="glow-line" />

          {/* FREE LEARNING */}
          <LearningSection rec={rec} />

          <div className="divider" />

          {/* LEARNING PATH */}
          <LearningPathSection rec={rec} />

          <div className="divider" />

          {/* FEEDBACK LOOP */}
          <FeedbackSection />

          <div className="glow-line" />

          {/* SUMMARY */}
          <section className="section text-center">
            <div className="page-width max-w-2xl mx-auto">
              <p className="label-muted mb-6">FINAL SUMMARY</p>
              <p className="text-2xl md:text-3xl font-black mb-3" style={{ letterSpacing: '-0.02em' }}>
                Your scrolling has a pattern.
              </p>
              <p className="text-base" style={{ color: 'var(--muted)' }}>
                The algorithm found <strong style={{ color: 'var(--accent-bright)' }}>{rec.interestDetected}</strong> beneath the surface.<br />
                Your next rabbit hole: <em style={{ color: 'var(--text)' }}>{rec.recommendedTechReel}</em>
              </p>
              <div className="mt-8">
                <button className="btn-hero" onClick={handleAnalyze} disabled={loading}>
                  → Analyze Again
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ── FOOTER ── */}
      <footer style={{ borderTop: '1px solid var(--border)' }}>
        <div className="page-width py-6 flex items-center justify-between">
          <p className="text-xs" style={{ color: 'var(--dim)' }}>Prompt Wars — The Algorithm Knows You Too Well</p>
          <p className="text-xs" style={{ color: 'var(--dim)' }}>NVIDIA NIM · GLM-5.2</p>
        </div>
      </footer>
    </div>
  );
}
