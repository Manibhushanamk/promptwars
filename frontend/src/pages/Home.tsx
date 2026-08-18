import React from 'react';
import { useLocation } from 'wouter';
import { useAppStore } from '../store';
import { motion } from 'framer-motion';

export function Home() {
  const [, setLocation] = useLocation();
  const { setAnalysis } = useAppStore();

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

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex-1 flex flex-col items-center justify-center pt-20">
      <section className="section grid-bg w-full">
        <div className="page-width text-center relative">
          <p className="label mb-6 text-indigo-400">AI REEL INTELLIGENCE</p>
          <h1 className="headline text-5xl md:text-7xl mb-6 font-black" style={{ letterSpacing: '-0.03em', lineHeight: 0.92 }}>
            THE ALGORITHM<br />
            <span style={{ color: 'var(--accent-bright)' }}>KNOWS YOU</span><br />
            TOO WELL.
          </h1>
          <p className="text-base md:text-lg mb-12 max-w-xl mx-auto text-gray-400" style={{ lineHeight: 1.6 }}>
            We don't recommend what you watched.<br />
            We recommend <em className="text-gray-200 not-italic font-semibold">where your curiosity is heading.</em>
          </p>

          <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mb-16">
            <button className="btn-hero text-sm px-8 py-3" onClick={handleDemo}>
              → TRY THE JAVA TRAP
            </button>
            <button className="btn-outline text-sm px-8 py-3" onClick={() => setLocation('/analyze')}>
              ANALYZE MY REELS
            </button>
          </div>

          <div className="mt-8 relative max-w-lg mx-auto h-64 flex items-center justify-center overflow-hidden">
            <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 4, repeat: Infinity }} className="absolute top-10 left-10 text-xs font-mono text-gray-600 bg-gray-900/50 px-2 py-1 rounded">JAVA</motion.div>
            <motion.div animate={{ y: [0, 15, 0] }} transition={{ duration: 5, repeat: Infinity }} className="absolute bottom-10 left-20 text-xs font-mono text-gray-600 bg-gray-900/50 px-2 py-1 rounded">CAREER</motion.div>
            <motion.div animate={{ y: [0, -15, 0] }} transition={{ duration: 4.5, repeat: Infinity }} className="absolute top-20 right-10 text-xs font-mono text-gray-600 bg-gray-900/50 px-2 py-1 rounded">CODING</motion.div>
            <motion.div animate={{ y: [0, 10, 0] }} transition={{ duration: 3.5, repeat: Infinity }} className="absolute bottom-20 right-20 text-xs font-mono text-gray-600 bg-gray-900/50 px-2 py-1 rounded">HARDWARE</motion.div>
            
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 1, duration: 2 }}
              className="z-10 bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 font-bold px-6 py-3 rounded-full backdrop-blur-sm"
            >
              SOFTWARE ENGINEERING
            </motion.div>

            {/* Connecting lines */}
            <svg className="absolute inset-0 w-full h-full -z-10 opacity-20">
              <line x1="20%" y1="20%" x2="50%" y2="50%" stroke="#6366f1" strokeWidth="1" strokeDasharray="4 4" />
              <line x1="30%" y1="80%" x2="50%" y2="50%" stroke="#6366f1" strokeWidth="1" strokeDasharray="4 4" />
              <line x1="80%" y1="30%" x2="50%" y2="50%" stroke="#6366f1" strokeWidth="1" strokeDasharray="4 4" />
              <line x1="70%" y1="70%" x2="50%" y2="50%" stroke="#6366f1" strokeWidth="1" strokeDasharray="4 4" />
            </svg>
          </div>
        </div>
      </section>
    </motion.div>
  );
}
