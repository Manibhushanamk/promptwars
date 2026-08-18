// ── Shared types (mirrors backend schemas) ────────────────────────────────────

export interface Interaction {
  watched: boolean;
  completionRate: number;
  liked: boolean;
  saved: boolean;
  replayed: number;
}

export interface Reel {
  id: string;
  title: string;
  caption: string;
  transcript: string;
  category: string;
  tags: string[];
  interaction: Interaction;
}

export interface InterestDNA {
  primaryInterest: string;
  secondaryInterests: string[];
  interestScores: Record<string, number>;
  evidence: string[];
  confidence: 'High' | 'Medium' | 'Low';
  technicalLevel: 'Beginner' | 'Intermediate' | 'Advanced';
  surfaceVsUnderlying: {
    surface: string[];
    underlying: string[];
  };
}

export type Category = 'AI' | 'DSA' | 'Java' | 'HLD' | 'Cybersecurity' | 'Cloud' | 'Hardware' | 'Career' | 'Other';
export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';
export type Confidence = 'High' | 'Medium' | 'Low';
export type Mode = 'live' | 'cached' | 'demo';
export type Scenario = 'full' | 'java-trap' | 'ai-hype' | 'mixed';

export interface FinalRecommendation {
  currentReel: string;
  interestDetected: string;
  why: string;
  recommendedTechReel: string;
  category: Category;
  whyThisRecommendation: string;
  difficulty: Difficulty;
  confidence: Confidence;
  interestDNA?: InterestDNA;
  evidence?: string[];
  qualityScore?: number;
  hypeRisk?: number;
  noveltyScore?: number;
  relevanceScore?: number;
  mode: Mode;
}

export interface HealthResponse {
  status: string;
  mode: string;
  uptime: number;
  reelCount: number;
}
