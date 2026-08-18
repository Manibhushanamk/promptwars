import React from 'react';
import { useLocation, Link } from 'wouter';
import { useAppStore } from '../store';
import { RoleSelectorSection, TrainFeedSection } from '../components/ExtendedUI';
import { motion } from 'framer-motion';

export function Role() {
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
      <div className="pt-12">
        <RoleSelectorSection />
      </div>
      <div className="divider" />
      <TrainFeedSection rec={rec} />
      
      <div className="section text-center pt-8">
        <Link href="/learn"><a className="btn-hero px-8 py-3">→ Get Learning Path</a></Link>
      </div>
    </motion.div>
  );
}
