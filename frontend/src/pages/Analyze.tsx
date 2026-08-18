import React, { useState, useCallback, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useAppStore } from '../store';
import { analyzeUploadedReels, getRecommendation, getReels } from '../api';
import { UploadZone, LoadingSteps } from '../components/UI';
import type { UploadState, Reel } from '../types';
import { motion } from 'framer-motion';

export function Analyze() {
  const [, setLocation] = useLocation();
  const { setAnalysis } = useAppStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [upload, setUpload] = useState<UploadState>({ status: 'idle', reels: [], count: 0, preview: [], error: null });

  const runAnalysis = async (fn: () => Promise<any>) => {
    setLoading(true); setError(null); setElapsed(0);
    const timer = setInterval(() => setElapsed(e => e + 1), 1000);
    try {
      const result = await fn();
      setAnalysis(upload.reels, result, false);
      setLocation('/results');
    } catch (e) { 
      setError((e as Error).message ?? 'Analysis failed'); 
    } finally { 
      setLoading(false); 
      clearInterval(timer); 
    }
  };

  const handleAnalyzeUpload = () => {
    if (upload.status === 'parsed' && upload.reels.length) {
      runAnalysis(() => analyzeUploadedReels(upload.reels));
    }
  };

  const handleJavaTrap = async () => {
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

  const parseUpload = (text: string) => {
    let data: any;
    try { data = JSON.parse(text); } catch {
      return { reels: [], error: 'Invalid JSON. Please check your file.' };
    }
    const arr = Array.isArray(data) ? data : data?.reels ?? [];
    if (!arr.length) return { reels: [], error: 'No reels found in JSON.' };
    const reels = arr.slice(0, 20).filter((r: any) => typeof r?.id === 'string' && typeof r?.title === 'string');
    if (!reels.length) return { reels: [], error: 'Reels missing required fields.' };
    return { reels, error: null };
  };

  const handleFile = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = e => {
      const { reels, error } = parseUpload(e.target?.result as string);
      if (error) setUpload({ status: 'error', reels: [], count: 0, preview: [], error });
      else setUpload({ status: 'parsed', reels, count: reels.length, preview: reels.slice(0, 3).map((r: Reel) => r.title), error: null });
    };
    reader.readAsText(file);
  }, []);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="page-width max-w-2xl pt-12 pb-24">
      <h1 className="text-4xl font-black mb-2 tracking-tight">Analyze Your Scroll</h1>
      <p className="text-gray-400 mb-10">Upload your exported reel history to map your curiosity.</p>

      {loading ? (
        <LoadingSteps elapsed={elapsed} />
      ) : (
        <div className="space-y-8">
          <UploadZone state={upload} onFile={handleFile} onAnalyze={handleAnalyzeUpload} onClear={() => setUpload({ status: 'idle', reels: [], count: 0, preview: [], error: null })} loading={loading} />
          
          <div className="text-center">
            <span className="text-xs text-gray-600 uppercase tracking-widest font-bold">OR</span>
          </div>

          <div className="card p-6 border-indigo-500/20 bg-indigo-500/5 text-center">
            <h3 className="text-lg font-bold text-indigo-300 mb-2">Try The Java Trap</h3>
            <p className="text-sm text-gray-400 mb-4">Run the deterministic competition demo instantly.</p>
            <button className="btn-hero py-2 px-6 text-sm" onClick={handleJavaTrap}>→ Load Demo</button>
          </div>

          {error && (
            <div className="card p-4 border-red-500/30 bg-red-500/10">
              <p className="text-sm text-red-400 font-bold">Error: {error}</p>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}
