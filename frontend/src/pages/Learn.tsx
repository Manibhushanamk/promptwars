import React from 'react';
import { useLocation, Link } from 'wouter';
import { useAppStore } from '../store';
import { LearningSection, LearningPathSection, FeedbackSection } from '../components/ExtendedUI';
import { motion } from 'framer-motion';

export function Learn() {
  const [, setLocation] = useLocation();
  const { analysisResult: rec } = useAppStore();

  if (!rec) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
        <h2 className="text-2xl font-bold text-gray-400 mb-4">NO ANALYSIS YET</h2>
        <button className="btn-hero text-sm px-6 py-2" onClick={() => setLocation('/')}>→ Go Home</button>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pb-24">
      <div className="pt-12 text-center page-width mb-8">
        <h1 className="text-4xl font-black mb-4 tracking-tight">Turn Your Feed Into A Learning Path</h1>
        <p className="text-gray-400">Discover free resources tailored to your pattern.</p>
      </div>

      <LearningSection rec={rec} />
      <div className="divider" />
      <LearningPathSection rec={rec} />
      <div className="divider" />
      <FeedbackSection />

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
            <button className="btn-outline" onClick={() => setLocation('/analyze')}>
              Start Over
            </button>
          </div>
        </div>
      </section>
    </motion.div>
  );
}
