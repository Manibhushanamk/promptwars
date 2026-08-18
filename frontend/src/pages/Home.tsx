import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { useAppStore } from '../store';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, 
  ArrowRight, 
  Dna, 
  ShieldAlert, 
  Compass, 
  Play, 
  CheckCircle2, 
  Cpu, 
  Terminal, 
  Layers, 
  Zap,
  Check,
  XCircle,
  HelpCircle,
  BarChart2
} from 'lucide-react';

export function Home() {
  const [, setLocation] = useLocation();
  const { setAnalysis } = useAppStore();
  const [activeScenario, setActiveScenario] = useState<'java' | 'ai' | 'mixed'>('java');

  const handleDemo = async () => {
    try {
      const res = await fetch('/data/demo-analysis.json');
      const data = await res.json();
      setAnalysis([], data, true);
      setLocation('/results');
    } catch (e) {
      console.error(e);
      alert('Failed to load demo data');
    }
  };

  const scenarios = [
    {
      id: 'java',
      title: '☕ The Java Trap',
      subtitle: 'Keyword Trap Resolution',
      desc: 'Student watches Java memes, interview jokes & FAANG videos.',
      surface: ['Java Syntax', 'FAANG Memes', 'Interview Jokes', 'Laptop Specs'],
      underlying: 'Software Engineering & Architecture',
      rec: 'Understanding Big O Notation & System Architecture',
      badge: 'Classic Scenario'
    },
    {
      id: 'ai',
      title: '🤖 Anti-Hype Engine',
      subtitle: 'Quality & Integrity Filter',
      desc: 'Filters low-value "Become AI engineer in 7 days" clickbait.',
      surface: ['Get Hired Fast', '10 Secret AI Tools', 'AI Millionaire'],
      underlying: 'Applied Machine Learning & Neural Nets',
      rec: 'How RAG (Retrieval-Augmented Gen) Works Under The Hood',
      badge: 'Hype Penalized'
    },
    {
      id: 'mixed',
      title: '🔀 Mixed Signal Mapping',
      subtitle: 'Multi-Discipline Analysis',
      desc: 'Interactions span gaming, hardware reviews, and Python scripts.',
      surface: ['GPU Benchmarks', 'Gaming Setup', 'Python Automation'],
      underlying: 'Computer Systems & Hardware Acceleration',
      rec: 'How CUDA & GPU Memory Bandwidth Affect Model Training',
      badge: 'Balanced Confidence'
    }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0 }} 
      className="flex-1 flex flex-col items-center justify-start relative overflow-hidden"
    >
      {/* Ambient background glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-indigo-600/15 blur-[120px] rounded-full pointer-events-none -z-10" />
      <div className="absolute top-[600px] left-1/4 w-[500px] h-[400px] bg-cyan-600/10 blur-[100px] rounded-full pointer-events-none -z-10" />

      {/* HERO SECTION */}
      <section className="section grid-bg w-full pt-16 pb-20 relative">
        <div className="page-width text-center relative z-10 max-w-4xl mx-auto">
          {/* Eyebrow badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 mb-8 backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span className="text-xs font-bold font-mono text-indigo-300 tracking-wider uppercase">
              AI Reel Recommendation Engine
            </span>
          </div>

          {/* Main Headline */}
          <h1 className="headline text-4xl sm:text-6xl md:text-7xl font-black mb-6 tracking-tight text-white leading-[1.05]">
            THE ALGORITHM <br />
            <span className="bg-gradient-to-r from-indigo-400 via-indigo-300 to-cyan-400 bg-clip-text text-transparent">
              KNOWS YOU TOO WELL.
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-base sm:text-lg md:text-xl mb-10 max-w-2xl mx-auto text-gray-400 leading-relaxed font-normal">
            We don't recommend what you watched.<br />
            We recommend <span className="text-white font-semibold underline decoration-indigo-500/50 underline-offset-4">where your curiosity is heading.</span>
          </p>

          {/* Call to Actions */}
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mb-16">
            <button className="btn-hero w-full sm:w-auto text-sm px-8 py-4 rounded-xl font-bold flex items-center justify-center gap-2" onClick={handleDemo}>
              <Play className="w-4 h-4 fill-white" />
              <span>TRY THE JAVA TRAP</span>
            </button>
            <button className="btn-outline w-full sm:w-auto text-sm px-8 py-4 rounded-xl font-bold flex items-center justify-center gap-2" onClick={() => setLocation('/analyze')}>
              <BarChart2Icon className="w-4 h-4" />
              <span>ANALYZE MY REELS</span>
            </button>
          </div>

          {/* Interactive Interest Visualizer Graphic */}
          <div className="relative max-w-2xl mx-auto p-6 md:p-8 rounded-3xl border border-white/10 bg-black/40 backdrop-blur-xl shadow-2xl overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/5 via-transparent to-cyan-500/5 pointer-events-none" />
            
            <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
              <div className="flex items-center gap-2">
                <Dna className="w-4 h-4 text-indigo-400" />
                <span className="text-xs font-mono font-bold text-gray-300 uppercase tracking-wider">
                  Live Interest DNA Convergence
                </span>
              </div>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                NVIDIA NIM · GLM-5.2
              </span>
            </div>

            {/* Orbiting nodes diagram */}
            <div className="relative h-64 flex items-center justify-center">
              {/* Central Inferred Interest Node */}
              <motion.div 
                animate={{ scale: [1, 1.05, 1], boxShadow: ['0 0 20px rgba(99,102,241,0.2)', '0 0 40px rgba(99,102,241,0.5)', '0 0 20px rgba(99,102,241,0.2)'] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                className="z-20 bg-gradient-to-r from-indigo-600 to-cyan-600 text-white font-bold px-6 py-3.5 rounded-2xl border border-white/20 shadow-2xl flex flex-col items-center gap-0.5 cursor-pointer"
              >
                <span className="text-[10px] font-mono uppercase tracking-widest text-indigo-200">INFERRED CORE DNA</span>
                <span className="text-sm font-black tracking-wide">SOFTWARE ENGINEERING</span>
              </motion.div>

              {/* Surface Nodes floating around */}
              <motion.div 
                animate={{ y: [0, -10, 0] }} 
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }} 
                className="absolute top-4 left-6 text-xs font-mono font-semibold text-indigo-300 bg-indigo-950/80 border border-indigo-500/30 px-3 py-1.5 rounded-xl backdrop-blur-md shadow-lg"
              >
                ☕ Java Memes
              </motion.div>

              <motion.div 
                animate={{ y: [0, 12, 0] }} 
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }} 
                className="absolute bottom-4 left-10 text-xs font-mono font-semibold text-cyan-300 bg-cyan-950/80 border border-cyan-500/30 px-3 py-1.5 rounded-xl backdrop-blur-md shadow-lg"
              >
                💼 FAANG Lifestyle
              </motion.div>

              <motion.div 
                animate={{ y: [0, -14, 0] }} 
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }} 
                className="absolute top-6 right-8 text-xs font-mono font-semibold text-violet-300 bg-violet-950/80 border border-violet-500/30 px-3 py-1.5 rounded-xl backdrop-blur-md shadow-lg"
              >
                💻 Laptop Comparisons
              </motion.div>

              <motion.div 
                animate={{ y: [0, 10, 0] }} 
                transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }} 
                className="absolute bottom-6 right-12 text-xs font-mono font-semibold text-emerald-300 bg-emerald-950/80 border border-emerald-500/30 px-3 py-1.5 rounded-xl backdrop-blur-md shadow-lg"
              >
                📊 LeetCode Humor
              </motion.div>

              {/* SVG Connecting laser lines */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-40">
                <line x1="22%" y1="20%" x2="50%" y2="50%" stroke="#818cf8" strokeWidth="1.5" strokeDasharray="4 4" />
                <line x1="25%" y1="80%" x2="50%" y2="50%" stroke="#22d3ee" strokeWidth="1.5" strokeDasharray="4 4" />
                <line x1="78%" y1="22%" x2="50%" y2="50%" stroke="#a78bfa" strokeWidth="1.5" strokeDasharray="4 4" />
                <line x1="75%" y1="78%" x2="50%" y2="50%" stroke="#34d399" strokeWidth="1.5" strokeDasharray="4 4" />
              </svg>
            </div>

            <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between text-xs text-gray-400">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Surface Keyword Noise Stripped</span>
              </span>
              <span className="font-mono text-indigo-400 font-bold">Confidence: 94% (High)</span>
            </div>
          </div>
        </div>
      </section>

      {/* CORE SCENARIO SHOWCASE */}
      <section className="section w-full border-t border-white/10 bg-[#08090f]/60 relative">
        <div className="page-width">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="label mb-2">DEMO INTELLIGENCE SCENARIOS</span>
            <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
              Test The Algorithm In Action
            </h2>
            <p className="body-text mt-3">
              Explore how the AI reasons through student watch histories to bypass clickbait and infer authentic interest patterns.
            </p>
          </div>

          {/* Scenario Tab Buttons */}
          <div className="flex flex-wrap justify-center gap-3 mb-10">
            {scenarios.map(sc => (
              <button
                key={sc.id}
                onClick={() => setActiveScenario(sc.id as any)}
                className={`btn-scenario ${activeScenario === sc.id ? 'active' : ''}`}
              >
                <span>{sc.title}</span>
              </button>
            ))}
          </div>

          {/* Active Scenario Card */}
          <div className="max-w-3xl mx-auto">
            {scenarios.filter(s => s.id === activeScenario).map(sc => (
              <motion.div
                key={sc.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="card-accent p-6 sm:p-8"
              >
                <div className="flex items-center justify-between gap-4 mb-4">
                  <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
                    {sc.badge}
                  </span>
                  <span className="text-xs text-gray-400 font-mono">{sc.subtitle}</span>
                </div>

                <h3 className="text-2xl font-black text-white mb-2">{sc.title}</h3>
                <p className="text-sm text-gray-300 mb-6">{sc.desc}</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-black/40 p-5 rounded-2xl border border-white/10 mb-6">
                  <div>
                    <span className="text-[11px] font-mono font-bold text-gray-400 uppercase tracking-wider mb-2 block">
                      Watched Signals (Surface Keywords)
                    </span>
                    <div className="space-y-1.5">
                      {sc.surface.map(item => (
                        <div key={item} className="flex items-center gap-2 text-xs text-gray-300">
                          <span className="w-1.5 h-1.5 rounded-full bg-gray-500" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="text-[11px] font-mono font-bold text-indigo-400 uppercase tracking-wider mb-2 block">
                      Inferred Curiosity Step
                    </span>
                    <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-xs text-indigo-200 font-semibold mb-2">
                      🎯 {sc.underlying}
                    </div>
                    <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 font-semibold">
                      🐇 Next Rabbit Hole: {sc.rec}
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button className="btn-hero text-xs py-2.5 px-6" onClick={handleDemo}>
                    Run This Scenario →
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 3-PILLAR BENTO GRID */}
      <section className="section w-full border-t border-white/10 relative">
        <div className="page-width">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="label mb-2">HOW IT WORKS</span>
            <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
              Beyond Keyword Echo Chambers
            </h2>
            <p className="body-text mt-3">
              Most algorithms keep you stuck watching the same memes. Prompt Wars maps where your curiosity is naturally evolving.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="card p-8 hover:border-indigo-500/40 transition-colors">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mb-6">
                <Dna className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">1. Interest DNA</h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                Extracts underlying intent from watch completion rates, likes, and saves — separating surface keywords from core curiosity.
              </p>
            </div>

            <div className="card p-8 hover:border-indigo-500/40 transition-colors">
              <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 mb-6">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">2. Anti-Hype Engine</h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                Deterministic scoring layer penalizes "become a dev in 7 days" clickbait while rewarding deep, structured engineering explanations.
              </p>
            </div>

            <div className="card p-8 hover:border-indigo-500/40 transition-colors">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-6">
                <Compass className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">3. Next Rabbit Hole</h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                Recommends adjacent, high-novelty concepts to help you progress from passive scrolling to active skill acquisition.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER CALLOUT */}
      <section className="section-sm w-full border-t border-white/10 text-center bg-indigo-950/20">
        <div className="page-width max-w-2xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-black text-white mb-4">
            Ready to test your scroll pattern?
          </h2>
          <p className="text-sm text-gray-400 mb-8">
            Upload your reel history JSON or try the competition benchmark scenario instantly.
          </p>
          <div className="flex justify-center gap-4">
            <button className="btn-hero px-8 py-3.5 text-sm" onClick={() => setLocation('/analyze')}>
              Start Analysis Now →
            </button>
          </div>
        </div>
      </section>
    </motion.div>
  );
}

function BarChart2Icon(props: any) {
  return <BarChart2 {...props} />;
}
