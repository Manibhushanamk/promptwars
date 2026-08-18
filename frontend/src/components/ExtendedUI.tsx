import React, { useState } from 'react';
import type { FinalRecommendation } from '../types';
import { CAT_COLOR, CAT_EMOJI } from './UI';
import learningData from '../data/learning-resources.json';

export function FeedDNASection({ rec }: { rec: FinalRecommendation }) {
  if (!rec.feedDNA) return null;
  return (
    <section className="section-sm" style={{ background: 'var(--ink)' }}>
      <div className="page-width">
        <p className="label-muted mb-6">YOUR FEED DNA</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h3 className="text-2xl font-black mb-4">Broader Pattern</h3>
            <p className="text-sm text-gray-400 mb-6">This represents the broader content pattern you interact with across multiple topics.</p>
          </div>
          <div className="space-y-3">
            {Object.entries(rec.feedDNA).sort((a, b) => b[1] - a[1]).map(([topic, score]) => (
              <div key={topic} className="flex items-center gap-3">
                <span className="text-xs w-40 flex-shrink-0 truncate text-gray-400">{topic}</span>
                <div className="flex-1 h-1 bg-gray-800 rounded-full">
                  <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400" style={{ width: `${Math.round(score * 100)}%` }} />
                </div>
                <span className="text-xs w-8 text-right font-mono text-indigo-400">{Math.round(score * 100)}%</span>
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
    <section className="section-sm bg-gray-900 bg-opacity-30">
      <div className="page-width text-center">
        <p className="label-muted mb-8">YOUR CURIOSITY MAP</p>
        <div className="flex flex-col md:flex-row items-center justify-center gap-4">
          {rec.curiosityMap.map((step, i) => (
            <React.Fragment key={i}>
              <div className={`px-4 py-2 rounded-xl border ${i === rec.curiosityMap!.length - 1 ? 'border-indigo-500 bg-indigo-500/10' : 'border-gray-800 bg-gray-900'} text-sm font-semibold`}>
                {step}
                {i === 1 && <div className="text-[10px] text-indigo-400 mt-1 uppercase tracking-wider">You Are Here</div>}
                {i === rec.curiosityMap!.length - 1 && <div className="text-[10px] text-green-400 mt-1 uppercase tracking-wider">Next Step</div>}
              </div>
              {i < rec.curiosityMap!.length - 1 && (
                <div className="text-gray-600 md:-rotate-90">↓</div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ImproveFeedSection({ rec }: { rec: FinalRecommendation }) {
  if (!rec.improvedFeed) return null;
  return (
    <section className="section-sm">
      <div className="page-width text-center">
        <p className="label-muted mb-8">FEED INTELLIGENCE</p>
        <button className="btn-hero mb-8" onClick={() => alert('Simulated preference updated based on AI model.')}>
          ✨ Simulate Better Feed
        </button>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
          <div className="card p-5 border-gray-800">
            <h4 className="text-xs font-bold text-green-400 mb-3 tracking-widest">KEEP</h4>
            {rec.improvedFeed.keep.map(t => <p key={t} className="text-sm text-gray-300 mb-2">· {t}</p>)}
          </div>
          <div className="card p-5 border-gray-800">
            <h4 className="text-xs font-bold text-red-400 mb-3 tracking-widest">DOWN-RANK</h4>
            {rec.improvedFeed.downRank.map(t => <p key={t} className="text-sm text-gray-300 mb-2">· {t}</p>)}
          </div>
          <div className="card p-5 border-gray-800">
            <h4 className="text-xs font-bold text-indigo-400 mb-3 tracking-widest">DISCOVER</h4>
            {rec.improvedFeed.discover.map(t => <p key={t} className="text-sm text-gray-300 mb-2">· {t}</p>)}
          </div>
        </div>
      </div>
    </section>
  );
}

export function WhyNotSection({ rec }: { rec: FinalRecommendation }) {
  if (!rec.whyNot || rec.whyNot.length === 0) return null;
  return (
    <section className="section-sm border-t border-gray-800">
      <div className="page-width">
        <p className="label-muted mb-6">WHY NOT THE OTHERS?</p>
        <div className="space-y-3 max-w-3xl">
          {rec.whyNot.map((c, i) => (
            <div key={i} className="flex items-start gap-3 p-3 rounded-xl border border-gray-800 bg-gray-900/50">
              <span className="text-red-400 font-bold mt-0.5">✕</span>
              <div>
                <p className="text-sm font-semibold text-gray-300">{c.title}</p>
                <p className={`text-xs mt-1 ${c.isHype ? 'text-red-400' : 'text-gray-500'}`}>{c.reason}</p>
              </div>
            </div>
          ))}
          <div className="flex items-start gap-3 p-3 rounded-xl border border-indigo-500/30 bg-indigo-500/5">
            <span className="text-green-400 font-bold mt-0.5">✓</span>
            <div>
              <p className="text-sm font-semibold text-indigo-100">{rec.recommendedTechReel}</p>
              <p className="text-xs mt-1 text-green-400">Relevant + novel + useful</p>
            </div>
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
    <section className="section-sm border-t border-gray-800 bg-[#0a0a0f]">
      <div className="page-width">
        <p className="label-muted mb-6">FROM REEL TO SKILL</p>
        <div className="flex flex-col md:flex-row items-center gap-4 justify-center mb-10">
          <span className="text-sm font-bold text-gray-400">{rec.category} Reel</span>
          <span className="text-gray-600 hidden md:inline">→</span>
          <span className="text-gray-600 md:hidden">↓</span>
          <span className="text-sm font-bold text-indigo-400">{rec.interestDetected}</span>
          <span className="text-gray-600 hidden md:inline">→</span>
          <span className="text-gray-600 md:hidden">↓</span>
          <span className="text-sm font-bold text-green-400 px-3 py-1 border border-green-400/30 rounded-full bg-green-400/10">Free Learning</span>
        </div>

        <h3 className="text-2xl font-black mb-6 text-center">Free Resources</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {matches.map((m, i) => (
            <a key={i} href={m.url} target="_blank" rel="noreferrer" className="card p-5 hover:border-indigo-500/50 transition-colors block">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs px-2 py-0.5 bg-gray-800 rounded text-gray-300">{m.type}</span>
                <span className="text-xs text-gray-500">{m.difficulty}</span>
              </div>
              <h4 className="text-sm font-bold text-gray-100 mb-1">{m.title}</h4>
              <p className="text-xs text-gray-400 mb-3">{m.description}</p>
              <div className="text-xs text-indigo-400 flex items-center justify-between">
                <span>{m.channel}</span>
                <span>↗</span>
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
    <section className="section-sm border-t border-gray-800">
      <div className="page-width max-w-2xl mx-auto">
        <p className="label-muted mb-6 text-center">AI-GENERATED LEARNING PATH</p>
        <div className="space-y-4 relative">
          <div className="absolute left-[15px] top-4 bottom-4 w-px bg-gray-800" />
          {rec.learningPath.map((step, i) => (
            <div key={i} className="flex items-center gap-4 relative">
              <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center flex-shrink-0 bg-[#0a0a0f] z-10 
                ${i === 0 ? 'border-green-500 text-green-500' : i === 1 ? 'border-indigo-500 text-indigo-500' : 'border-gray-700 text-gray-700'}`}>
                {i < 1 ? '✓' : i + 1}
              </div>
              <div className={`p-4 rounded-xl border flex-1 ${i === 1 ? 'border-indigo-500/30 bg-indigo-500/5' : 'border-gray-800'}`}>
                <div className="flex items-center justify-between mb-1">
                  <h4 className={`text-sm font-bold ${i === 1 ? 'text-indigo-100' : 'text-gray-300'}`}>{step}</h4>
                  {i === 0 && <span className="text-[10px] text-gray-500 uppercase">Current</span>}
                  {i === 1 && <span className="text-[10px] text-indigo-400 uppercase">Next Milestone</span>}
                  {i > 1 && <span className="text-[10px] text-gray-600 uppercase">Later</span>}
                </div>
                {i === 0 && (
                  <div className="w-full h-1 bg-gray-800 rounded-full mt-2">
                    <div className="h-full bg-gray-500 rounded-full" style={{ width: '100%' }} />
                  </div>
                )}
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
    <section className="section-sm border-t border-gray-800 text-center">
      <div className="page-width max-w-lg mx-auto">
        <p className="label-muted mb-6">FEEDBACK LOOP</p>
        <h3 className="text-2xl font-black mb-6">Recommendations Adapt</h3>
        <div className="flex flex-wrap justify-center gap-3 mb-4">
          <button onClick={() => setFeedback('like')} className={`btn-outline ${feedback === 'like' ? 'border-indigo-500 text-indigo-400' : ''}`}>❤️ Like</button>
          <button onClick={() => setFeedback('save')} className={`btn-outline ${feedback === 'save' ? 'border-indigo-500 text-indigo-400' : ''}`}>🔖 Save</button>
          <button onClick={() => setFeedback('more')} className={`btn-outline ${feedback === 'more' ? 'border-indigo-500 text-indigo-400' : ''}`}>➕ More Like This</button>
          <button onClick={() => setFeedback('less')} className={`btn-outline ${feedback === 'less' ? 'border-red-500 text-red-400' : ''}`}>➖ Less Like This</button>
        </div>
        {feedback && (
          <p className="text-xs text-green-400 fade-in">
            ✓ Preferences updated locally. Future analysis will adapt.
          </p>
        )}
      </div>
    </section>
  );
}

export function RoleSelectorSection() {
  const [role, setRole] = useState<string>('Software Engineer');
  const roles = ['Software Engineer', 'AI Engineer', 'Data Scientist', 'Cybersecurity Engineer', 'Cloud Engineer', 'Frontend Engineer', 'Backend Engineer', 'DevOps Engineer'];

  return (
    <section className="section-sm border-t border-gray-800">
      <div className="page-width max-w-3xl mx-auto text-center">
        <p className="label-muted mb-6">YOUR TARGET ROLE</p>
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {roles.map(r => (
            <button key={r} onClick={() => setRole(r)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${role === r ? 'border-indigo-500 bg-indigo-500/20 text-indigo-300' : 'border-gray-800 text-gray-400 hover:border-gray-600'}`}>
              {r}
            </button>
          ))}
        </div>
        
        <div className="card p-6 bg-gray-900/50 border-indigo-500/20 text-left">
          <h3 className="text-sm font-bold text-indigo-400 mb-4 tracking-wide uppercase">To get a better feed for {role}:</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-xs font-bold text-green-400 mb-2">FOLLOW TOPICS</p>
              <p className="text-xs text-gray-400 leading-relaxed">
                {role.includes('Frontend') ? 'React, CSS, Accessibility, UX Design, WebPerf' : 
                 role.includes('Data') ? 'Python, SQL, Pandas, Machine Learning, Stats' : 
                 role.includes('Cloud') ? 'AWS, Kubernetes, Terraform, Networking, Serverless' : 
                 'Backend, APIs, Databases, System Design, Cloud, DSA'}
              </p>
            </div>
            <div>
              <p className="text-xs font-bold text-red-400 mb-2">DOWN-RANK</p>
              <p className="text-xs text-gray-400 leading-relaxed">
                Generic motivational content, job-guarantee hype, repetitive memes, "Day in the life"
              </p>
            </div>
            <div>
              <p className="text-xs font-bold text-indigo-400 mb-2">DISCOVER</p>
              <p className="text-xs text-gray-400 leading-relaxed">
                Engineering blogs, system design case studies, open-source projects, developer tooling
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
    <section className="section-sm border-t border-gray-800">
      <div className="page-width max-w-3xl mx-auto">
        <p className="label-muted mb-8 text-center">HOW TO TRAIN YOUR FEED</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div className="flex gap-4 items-start"><span className="text-indigo-500 font-mono text-sm mt-0.5">01</span><p className="text-sm text-gray-300">Watch relevant technology content longer.</p></div>
            <div className="flex gap-4 items-start"><span className="text-indigo-500 font-mono text-sm mt-0.5">02</span><p className="text-sm text-gray-300">Like useful technical content.</p></div>
            <div className="flex gap-4 items-start"><span className="text-indigo-500 font-mono text-sm mt-0.5">03</span><p className="text-sm text-gray-300">Save high-value tutorials.</p></div>
            <div className="flex gap-4 items-start"><span className="text-indigo-500 font-mono text-sm mt-0.5">04</span><p className="text-sm text-gray-300">Use "Not interested" on repetitive/hype content.</p></div>
            <div className="flex gap-4 items-start"><span className="text-indigo-500 font-mono text-sm mt-0.5">05</span><p className="text-sm text-gray-300">Follow creators/channels that consistently post useful content.</p></div>
            <div className="flex gap-4 items-start"><span className="text-indigo-500 font-mono text-sm mt-0.5">06</span><p className="text-sm text-gray-300">Search for adjacent topics instead of repeating the same keyword.</p></div>
            <div className="flex gap-4 items-start"><span className="text-indigo-500 font-mono text-sm mt-0.5">07</span><p className="text-sm text-gray-300">Repeat the behavior consistently.</p></div>
          </div>
          <div className="card p-6 bg-[#0a0a0f] border-gray-800">
            <p className="text-xs font-bold text-gray-500 mb-4 tracking-widest">YOUR RECOMMENDED FEED DIRECTION</p>
            <div className="space-y-3">
              {rec.learningPath?.slice(0, 5).map((step, i) => (
                <div key={i} className="flex items-center gap-3">
                  {i > 0 && <span className="text-indigo-500">→</span>}
                  <span className={`text-sm ${i === 0 ? 'text-gray-500' : 'text-gray-300 font-semibold'}`}>{step}</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-6 italic">This is what you should actively search for and engage with.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
