import React from 'react';
import { useLocation, Link } from 'wouter';
import { useAppStore } from '../store';
import { RoleSelectorSection, TrainFeedSection } from '../components/ExtendedUI';
import { motion } from 'framer-motion';
import { UserCheck, ArrowRight } from 'lucide-react';

export function Role() {
  const [, setLocation] = useLocation();
  const { analysisResult: rec } = useAppStore();

  if (!rec) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8 py-24">
        <UserCheck className="w-12 h-12 text-indigo-400 mb-4" />
        <h2 className="text-2xl font-black text-white mb-3">NO ANALYSIS RESULTS YET</h2>
        <p className="text-sm text-gray-400 mb-6">Run an interest analysis first to configure your target career alignment.</p>
        <button className="btn-hero text-sm px-6 py-3" onClick={() => setLocation('/')}>→ Go Home</button>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pb-24 space-y-8">
      <div className="pt-10 text-center page-width max-w-2xl">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-mono font-bold mb-4 uppercase tracking-wider">
          <UserCheck className="w-3.5 h-3.5" />
          <span>Career Alignment Studio</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-2">
          Align Algorithm With Your Career Goal
        </h1>
        <p className="text-sm text-gray-400">
          Tailor short-form video recommendation rules to match your software engineering target role.
        </p>
      </div>

      <RoleSelectorSection />
      <div className="divider" />
      <TrainFeedSection rec={rec} />
      
      <div className="text-center pt-6">
        <Link href="/learn">
          <a className="btn-hero text-sm px-8 py-3.5">
            Get Skill Progression Path →
          </a>
        </Link>
      </div>
    </motion.div>
  );
}
