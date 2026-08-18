import React, { useState } from 'react';
import type { FinalRecommendation } from '../types';
import { CAT_COLOR, CAT_EMOJI } from './UI';
import learningData from '../data/learning-resources.json';
import { 
  Dna, 
  MapPin, 
  Sparkles, 
  XCircle, 
  CheckCircle2, 
  BookOpen, 
  ExternalLink, 
  Check, 
  Target, 
  Pin, 
  ThumbsUp, 
  Bookmark, 
  Plus, 
  Minus, 
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  Cpu
} from 'lucide-react';

export function FeedDNASection({ rec }: { rec: FinalRecommendation }) {
  if (!rec.feedDNA) return null;
  return (
    <section className="section-sm">
      <div className="page-width max-w-4xl mx-auto">
        <div className="flex items-center gap-2 mb-6">
          <Dna className="w-4 h-4 text-indigo-400" />
          <span className="label-muted">YOUR BROAD FEED DNA</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center card-accent p-6 sm:p-8">
          <div className="md:col-span-5">
            <h3 className="text-2xl font-black text-white mb-3">Cross-Topic Intent Pattern</h3>
            <p className="text-sm text-gray-300 leading-relaxed">
              This represents your underlying technical curiosity distribution aggregated across all short-form video interactions.
            </p>
          </div>
          <div className="md:col-span-7 space-y-3 p-4 rounded-xl bg-black/40 border border-white/10">
            {Object.entries(rec.feedDNA).sort((a, b) => b[1] - a[1]).map(([topic, score]) => (
              <div key={topic} className="flex items-center gap-3 text-xs">
                <span className="w-36 flex-shrink-0 truncate text-gray-300 font-semibold">{topic}</span>
                <div className="flex-1 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400" style={{ width: `${Math.round(score * 100)}%` }} />
                </div>
                <span className="w-10 text-right font-mono text-indigo-400 font-bold">{Math.round(score * 100)}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function CuriosityMapSection({ rec }: { rec: FinalRecommendation }) {
  if (!rec.curiosityMap || rec.curiosityMap.length === 0) return null;
  return (
    <section className="section-sm bg-indigo-950/20 border-y border-white/10">
      <div className="page-width text-center max-w-4xl mx-auto">
        <div className="flex items-center justify-center gap-2 mb-8">
          <MapPin className="w-4 h-4 text-cyan-400" />
          <span className="label-muted">YOUR CURIOSITY MAP TRAJECTORY</span>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-center gap-4">
          {rec.curiosityMap.map((step, i) => (
            <React.Fragment key={i}>
              <div className={`p-4 rounded-2xl border transition-all text-left flex-1 min-w-[200px] ${
                i === rec.curiosityMap!.length - 1 
                  ? 'border-indigo-500/50 bg-indigo-500/15 shadow-xl shadow-indigo-500/10' 
                  : 'border-white/10 bg-card'
              }`}>
                <span className="text-[10px] font-mono font-bold text-gray-400 block mb-1">STEP 0{i + 1}</span>
                <h4 className="text-sm font-bold text-white mb-2">{step}</h4>
                {i === 1 && (
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    📍 Current Position
                  </span>
                )}
                {i === rec.curiosityMap!.length - 1 && (
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    🚀 Target Step
                  </span>
                )}
              </div>
              {i < rec.curiosityMap!.length - 1 && (
                <div className="text-indigo-400 font-bold md:-rotate-90 text-lg">↓</div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ImproveFeedSection({ rec }: { rec: FinalRecommendation }) {
  const [simulated, setSimulated] = useState(false);

  if (!rec.improvedFeed) return null;
  return (
    <section className="section-sm">
      <div className="page-width max-w-4xl mx-auto text-center">
        <span className="label-muted mb-4 block">FEED ALGORITHM OPTIMIZATION</span>
        <h3 className="text-3xl font-black text-white mb-3">How To Train Your Algorithm</h3>
        <p className="text-sm text-gray-400 mb-8 max-w-md mx-auto">
          Apply these actions on your Reels/Shorts feed to train your recommendation algorithm toward technical mastery.
        </p>

        <button 
          className={`btn-hero mb-10 transition-all ${simulated ? 'bg-emerald-600 border-emerald-400' : ''}`} 
          onClick={() => setSimulated(!simulated)}
        >
          <Sparkles className="w-4 h-4" />
          <span>{simulated ? '✓ Preference Simulation Active' : '✨ Simulate Better Feed Controls'}</span>
        </button>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          <div className="card p-6 border-emerald-500/30 bg-emerald-500/5">
            <div className="flex items-center gap-2 mb-4">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <h4 className="text-xs font-mono font-bold text-emerald-400 tracking-widest uppercase">KEEP & WATCH FULLY</h4>
            </div>
            <div className="space-y-2">
              {rec.improvedFeed.keep.map(t => (
                <p key={t} className="text-xs text-gray-200 font-medium">· {t}</p>
              ))}
            </div>
          </div>

          <div className="card p-6 border-rose-500/30 bg-rose-500/5">
            <div className="flex items-center gap-2 mb-4">
              <XCircle className="w-4 h-4 text-rose-400" />
              <h4 className="text-xs font-mono font-bold text-rose-400 tracking-widest uppercase">DOWN-RANK & SKIP</h4>
            </div>
            <div className="space-y-2">
              {rec.improvedFeed.downRank.map(t => (
                <p key={t} className="text-xs text-gray-200 font-medium">· {t}</p>
              ))}
            </div>
          </div>

          <div className="card p-6 border-indigo-500/30 bg-indigo-500/5">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-4 h-4 text-indigo-400" />
              <h4 className="text-xs font-mono font-bold text-indigo-400 tracking-widest uppercase">SEARCH & DISCOVER</h4>
            </div>
            <div className="space-y-2">
              {rec.improvedFeed.discover.map(t => (
                <p key={t} className="text-xs text-gray-200 font-medium">· {t}</p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function WhyNotSection({ rec }: { rec: FinalRecommendation }) {
  if (!rec.whyNot || rec.whyNot.length === 0) return null;
  return (
    <section className="section-sm">
      <div className="page-width max-w-4xl mx-auto">
        <span className="label-muted mb-4 block">ANTI-HYPE ENGINE AUDIT</span>
        <h3 className="text-2xl font-black text-white mb-6">Why Not The Other Videos?</h3>
        
        <div className="space-y-3">
          {rec.whyNot.map((c, i) => (
            <div key={i} className="flex items-start gap-3.5 p-4 rounded-2xl border border-white/10 bg-card hover:border-white/20 transition-all">
              <span className="text-rose-400 font-bold mt-0.5 text-base">✕</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-gray-200">{c.title}</p>
                <p className={`text-xs mt-1 leading-relaxed ${c.isHype ? 'text-rose-400 font-semibold' : 'text-gray-400'}`}>
                  {c.reason}
                </p>
              </div>
              {c.isHype && (
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-rose-500/10 text-rose-300 border border-rose-500/20">
                  HYPE PENALIZED
                </span>
              )}
            </div>
          ))}

          <div className="flex items-start gap-3.5 p-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10">
            <span className="text-emerald-400 font-bold mt-0.5 text-base">✓</span>
            <div className="flex-1">
              <p className="text-sm font-bold text-white">{rec.recommendedTechReel}</p>
              <p className="text-xs mt-1 text-emerald-300 font-semibold">
                High Technical Value + Relevant + Novelty Scored
              </p>
            </div>
            <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
              WINNING RECOMMENDATION
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export function LearningSection({ rec }: { rec: FinalRecommendation }) {
  const matches = learningData.filter(d => 
    d.topic.toLowerCase() === rec.category.toLowerCase() || 
    rec.interestDNA?.secondaryInterests.some(s => s.toLowerCase().includes(d.topic.toLowerCase()))
  ).slice(0, 3);

  if (matches.length === 0) return null;

  return (
    <section className="section-sm">
      <div className="page-width max-w-4xl mx-auto">
        <span className="label-muted mb-2 block">SKILL CONVERSION</span>
        <h3 className="text-2xl font-black text-white mb-6">From Reel Curiosity To Deep Skill</h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {matches.map((m, i) => (
            <a 
              key={i} 
              href={m.url} 
              target="_blank" 
              rel="noreferrer" 
              className="card p-6 border-white/10 hover:border-indigo-500/40 transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-mono font-bold px-2.5 py-0.5 bg-white/10 rounded text-indigo-300">{m.type}</span>
                  <span className="text-xs text-gray-400">{m.difficulty}</span>
                </div>
                <h4 className="text-base font-bold text-white mb-2 group-hover:text-indigo-300 transition-colors">{m.title}</h4>
                <p className="text-xs text-gray-400 leading-relaxed mb-4">{m.description}</p>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-indigo-400 font-semibold">
                <span>{m.channel}</span>
                <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

export function LearningPathSection({ rec }: { rec: FinalRecommendation }) {
  if (!rec.learningPath || rec.learningPath.length === 0) return null;
  return (
    <section className="section-sm">
      <div className="page-width max-w-2xl mx-auto">
        <span className="label-muted mb-4 text-center block">AI LEARNING MILESTONES</span>
        <h3 className="text-2xl font-black text-white text-center mb-8">Structured Progression Path</h3>

        <div className="space-y-4 relative">
          <div className="absolute left-[19px] top-6 bottom-6 w-0.5 bg-white/10" />
          {rec.learningPath.map((step, i) => (
            <div key={i} className="flex items-start gap-4 relative z-10">
              <div className={`w-10 h-10 rounded-2xl border flex items-center justify-center flex-shrink-0 font-bold text-sm bg-[#06070a] ${
                i === 0 ? 'border-emerald-500 text-emerald-400' : i === 1 ? 'border-indigo-500 text-indigo-400' : 'border-white/20 text-gray-500'
              }`}>
                {i === 0 ? '✓' : i + 1}
              </div>

              <div className={`p-5 rounded-2xl border flex-1 ${i === 1 ? 'border-indigo-500/40 bg-indigo-500/10' : 'border-white/10 bg-card'}`}>
                <div className="flex items-center justify-between mb-1">
                  <h4 className={`text-sm font-bold ${i === 1 ? 'text-white' : 'text-gray-300'}`}>{step}</h4>
                  {i === 0 && <span className="text-[10px] font-mono text-emerald-400 uppercase font-bold">Completed</span>}
                  {i === 1 && <span className="text-[10px] font-mono text-indigo-300 uppercase font-bold">Next Milestone</span>}
                  {i > 1 && <span className="text-[10px] font-mono text-gray-500 uppercase">Upcoming</span>}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FeedbackSection() {
  const [feedback, setFeedback] = useState<string | null>(null);

  return (
    <section className="section-sm text-center">
      <div className="page-width max-w-lg mx-auto card p-8">
        <span className="label-muted mb-2 block">REINFORCEMENT LOOP</span>
        <h3 className="text-xl font-black text-white mb-6">Rate This Recommendation</h3>

        <div className="flex flex-wrap justify-center gap-3 mb-4">
          <button 
            onClick={() => setFeedback('like')} 
            className={`btn-outline text-xs ${feedback === 'like' ? 'border-indigo-500 bg-indigo-500/10 text-indigo-300' : ''}`}
          >
            <ThumbsUp className="w-3.5 h-3.5" />
            <span>Loved It</span>
          </button>

          <button 
            onClick={() => setFeedback('save')} 
            className={`btn-outline text-xs ${feedback === 'save' ? 'border-indigo-500 bg-indigo-500/10 text-indigo-300' : ''}`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Saved for Later</span>
          </button>

          <button 
            onClick={() => setFeedback('more')} 
            className={`btn-outline text-xs ${feedback === 'more' ? 'border-indigo-500 bg-indigo-500/10 text-indigo-300' : ''}`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>More Like This</span>
          </button>

          <button 
            onClick={() => setFeedback('less')} 
            className={`btn-outline text-xs ${feedback === 'less' ? 'border-rose-500 bg-rose-500/10 text-rose-300' : ''}`}
          >
            <Minus className="w-3.5 h-3.5" />
            <span>Less Hype</span>
          </button>
        </div>

        {feedback && (
          <p className="text-xs text-emerald-400 font-mono fade-in">
            ✓ Preference signal recorded. Your interest profile adaptively tuned.
          </p>
        )}
      </div>
    </section>
  );
}

export function RoleSelectorSection() {
  const [role, setRole] = useState<string>('Software Engineer');
  const roles = [
    'Software Engineer', 
    'AI Engineer', 
    'Data Scientist', 
    'Cybersecurity Engineer', 
    'Cloud Architect', 
    'Frontend Developer', 
    'Backend Engineer', 
    'DevOps Engineer'
  ];

  return (
    <section className="section-sm">
      <div className="page-width max-w-4xl mx-auto text-center">
        <span className="label-muted mb-3 block">TARGET CAREER ALIGNMENT</span>
        <h2 className="text-3xl font-black text-white mb-6">Select Your Goal Role</h2>

        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {roles.map(r => (
            <button 
              key={r} 
              onClick={() => setRole(r)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                role === r 
                  ? 'border-indigo-500 bg-indigo-500/20 text-indigo-300 shadow-lg shadow-indigo-500/20' 
                  : 'border-white/10 text-gray-400 hover:border-white/30 bg-card'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
        
        <div className="card-accent p-8 text-left">
          <h3 className="text-xs font-mono font-bold text-indigo-400 mb-6 uppercase tracking-wider">
            Optimized Algorithm Configuration for {role}:
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-xs font-mono font-bold text-emerald-400 mb-2 uppercase">FOLLOW & ENGAGE</p>
              <p className="text-xs text-gray-300 leading-relaxed">
                {role.includes('Frontend') ? 'React, CSS Architecture, Web Performance, Browser Internals' : 
                 role.includes('Data') ? 'Python, Pandas, Distributed Computing, ML Systems' : 
                 role.includes('Cloud') ? 'AWS, Kubernetes, Terraform, Distributed Systems' : 
                 'Backend APIs, Databases, System Architecture, Algorithms'}
              </p>
            </div>
            <div>
              <p className="text-xs font-mono font-bold text-rose-400 mb-2 uppercase">DOWN-RANK & SKIP</p>
              <p className="text-xs text-gray-300 leading-relaxed">
                Job guarantee hype, passive lifestyle reels, repetitive meme loops, superficial laptop reviews.
              </p>
            </div>
            <div>
              <p className="text-xs font-mono font-bold text-indigo-400 mb-2 uppercase">DISCOVER & EXPLORE</p>
              <p className="text-xs text-gray-300 leading-relaxed">
                Engineering team tech blogs, deep-dive architectural postmortems, RFC documents.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function TrainFeedSection({ rec }: { rec: FinalRecommendation }) {
  return (
    <section className="section-sm">
      <div className="page-width max-w-4xl mx-auto">
        <span className="label-muted mb-4 text-center block">FEED TRAINING PLAYBOOK</span>
        <h3 className="text-2xl font-black text-white text-center mb-10">7 Steps To Re-train Your Reel Feed</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            {[
              "Watch high-value technical reels to 100% completion.",
              "Like and save structured tutorials immediately.",
              "Use 'Not Interested' on generic clickbait & lifestyle reels.",
              "Follow creators who explain underlying engineering concepts.",
              "Search for specific technical topics (e.g. 'RAG Architecture').",
              "Avoid repeating surface keywords without exploring depth.",
              "Maintain consistent engagement habits for 5 days."
            ].map((step, i) => (
              <div key={i} className="flex items-start gap-4 p-3 rounded-xl bg-card border border-white/5">
                <span className="font-mono text-xs font-bold text-indigo-400 mt-0.5">0{i + 1}</span>
                <p className="text-xs text-gray-200 font-semibold">{step}</p>
              </div>
            ))}
          </div>

          <div className="card p-6 bg-indigo-950/30 border-indigo-500/30">
            <span className="text-xs font-mono font-bold text-indigo-300 mb-4 block uppercase tracking-wider">
              TARGET FEED TRAJECTORY
            </span>
            <div className="space-y-3">
              {rec.learningPath?.slice(0, 5).map((step, i) => (
                <div key={i} className="flex items-center gap-3 text-xs">
                  <span className="text-indigo-400 font-mono font-bold">Step {i + 1}:</span>
                  <span className="text-gray-200 font-medium">{step}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
