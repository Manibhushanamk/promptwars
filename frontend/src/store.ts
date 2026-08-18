import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { FinalRecommendation, Reel } from './types';

interface AppState {
  currentDataset: Reel[] | null;
  analysisResult: FinalRecommendation | null;
  selectedRole: string;
  demoMode: boolean;
  setAnalysis: (reels: Reel[], result: FinalRecommendation, isDemo?: boolean) => void;
  setRole: (role: string) => void;
  clearAnalysis: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      currentDataset: null,
      analysisResult: null,
      selectedRole: 'Software Engineer',
      demoMode: false,
      setAnalysis: (reels, result, isDemo = false) => set({ 
        currentDataset: reels, 
        analysisResult: result,
        demoMode: isDemo
      }),
      setRole: (role) => set({ selectedRole: role }),
      clearAnalysis: () => set({ currentDataset: null, analysisResult: null, demoMode: false }),
    }),
    {
      name: 'prompt-wars-storage',
      // only persist non-sensitive state, but for this app it's safe to persist everything
    }
  )
);
