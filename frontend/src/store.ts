import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { FinalRecommendation, Reel } from './types';

interface AppState {
  currentDataset: Reel[] | null;
  analysisResult: FinalRecommendation | null;
  selectedRole: string;
  demoMode: boolean;
  watchedFeed: Reel[];
  setAnalysis: (reels: Reel[], result: FinalRecommendation, isDemo?: boolean) => void;
  setRole: (role: string) => void;
  clearAnalysis: () => void;
  addWatchedReel: (reel: Reel) => void;
  removeWatchedReel: (id: string) => void;
  updateWatchedReel: (id: string, updates: Partial<Reel['interaction']>) => void;
  clearWatchedFeed: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      currentDataset: null,
      analysisResult: null,
      selectedRole: 'Software Engineer',
      demoMode: false,
      watchedFeed: [],

      setAnalysis: (reels, result, isDemo = false) => set({ 
        currentDataset: reels, 
        analysisResult: result,
        demoMode: isDemo
      }),

      setRole: (role) => set({ selectedRole: role }),

      clearAnalysis: () => set({ currentDataset: null, analysisResult: null, demoMode: false }),

      addWatchedReel: (reel) => set((state) => {
        const exists = state.watchedFeed.some((r) => r.id === reel.id);
        if (exists) {
          return {
            watchedFeed: state.watchedFeed.map((r) => (r.id === reel.id ? { ...r, ...reel } : r)),
          };
        }
        return { watchedFeed: [reel, ...state.watchedFeed] };
      }),

      removeWatchedReel: (id) => set((state) => ({
        watchedFeed: state.watchedFeed.filter((r) => r.id !== id),
      })),

      updateWatchedReel: (id, updates) => set((state) => ({
        watchedFeed: state.watchedFeed.map((r) => 
          r.id === id ? { ...r, interaction: { ...r.interaction, ...updates } } : r
        ),
      })),

      clearWatchedFeed: () => set({ watchedFeed: [] }),
    }),
    {
      name: 'prompt-wars-storage',
    }
  )
);
