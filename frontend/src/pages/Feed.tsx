import React from 'react';
import { useLocation, Link } from 'wouter';
import { useAppStore } from '../store';
import { FeedDNASection, CuriosityMapSection, ImproveFeedSection } from '../components/ExtendedUI';
import { motion } from 'framer-motion';

export function Feed() {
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
      <FeedDNASection rec={rec} />
      <CuriosityMapSection rec={rec} />
      <ImproveFeedSection rec={rec} />
      
      <div className="section text-center pt-8">
        <Link href="/role"><a className="btn-hero px-8 py-3">→ Define Your Role</a></Link>
      </div>
    </motion.div>
  );
}
