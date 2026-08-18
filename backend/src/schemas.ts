import { z } from 'zod';

// ── Reel Schema ──────────────────────────────────────────────────────────────
export const InteractionSchema = z.object({
  watched: z.boolean(),
  completionRate: z.number().min(0).max(1),
  liked: z.boolean(),
  saved: z.boolean(),
  replayed: z.number().int().min(0),
});

export const ReelSchema = z.object({
  id: z.string(),
  title: z.string(),
  caption: z.string(),
  transcript: z.string(),
  category: z.string(),
  tags: z.array(z.string()),
  interaction: InteractionSchema,
});

export type Reel = z.infer<typeof ReelSchema>;
export type Interaction = z.infer<typeof InteractionSchema>;

// ── Reel Analysis Schema ─────────────────────────────────────────────────────
export const ReelAnalysisSchema = z.object({
  reelId: z.string(),
  topic: z.string(),
  broaderTopics: z.array(z.string()),
  context: z.string(),
  contentType: z.enum(['meme', 'tutorial', 'lifestyle', 'hype', 'comedy', 'comparison', 'explanation', 'news', 'other']),
  apparentInterest: z.string(),
  technicalDepth: z.enum(['none', 'beginner', 'intermediate', 'advanced']),
  educationalValue: z.enum(['none', 'low', 'medium', 'high']),
  careerRelevance: z.enum(['none', 'low', 'medium', 'high']),
  hypeLevel: z.enum(['none', 'low', 'medium', 'high']),
  engagementWeight: z.number().min(0).max(1),
});

export type ReelAnalysis = z.infer<typeof ReelAnalysisSchema>;

// ── Interest DNA Schema ──────────────────────────────────────────────────────
export const CategorySchema = z.enum([
  'AI', 'DSA', 'Java', 'HLD', 'Cybersecurity', 'Cloud', 'Hardware', 'Career', 'Other'
]);

export const InterestDNASchema = z.object({
  primaryInterest: z.string(),
  secondaryInterests: z.array(z.string()),
  interestScores: z.record(z.string(), z.number()),
  evidence: z.array(z.string()),
  confidence: z.enum(['High', 'Medium', 'Low']),
  technicalLevel: z.enum(['Beginner', 'Intermediate', 'Advanced']),
  surfaceVsUnderlying: z.object({
    surface: z.array(z.string()),
    underlying: z.array(z.string()),
  }),
});

export type InterestDNA = z.infer<typeof InterestDNASchema>;

// ── Recommendation Schemas ───────────────────────────────────────────────────
export const RecommendationCandidateSchema = z.object({
  title: z.string(),
  category: CategorySchema,
  description: z.string(),
  relevanceScore: z.number().min(0).max(1),
  interestMatch: z.number().min(0).max(1),
  usefulness: z.number().min(0).max(1),
  noveltyScore: z.number().min(0).max(1),
  hypeRisk: z.number().min(0).max(1),
  technicalValue: z.number().min(0).max(1),
  difficulty: z.enum(['Beginner', 'Intermediate', 'Advanced']),
});

export type RecommendationCandidate = z.infer<typeof RecommendationCandidateSchema>;

export const FinalRecommendationSchema = z.object({
  currentReel: z.string(),
  interestDetected: z.string(),
  why: z.string(),
  recommendedTechReel: z.string(),
  category: CategorySchema,
  whyThisRecommendation: z.string(),
  difficulty: z.enum(['Beginner', 'Intermediate', 'Advanced']),
  confidence: z.enum(['High', 'Medium', 'Low']),
  // Extended fields
  interestDNA: InterestDNASchema.optional(),
  evidence: z.array(z.string()).optional(),
  qualityScore: z.number().min(0).max(1).optional(),
  hypeRisk: z.number().min(0).max(1).optional(),
  noveltyScore: z.number().min(0).max(1).optional(),
  relevanceScore: z.number().min(0).max(1).optional(),
  feedDNA: z.record(z.string(), z.number()).optional(),
  curiosityMap: z.array(z.string()).optional(),
  whyNot: z.array(z.object({
    title: z.string(),
    reason: z.string(),
    isHype: z.boolean()
  })).optional(),
  improvedFeed: z.object({
    keep: z.array(z.string()),
    downRank: z.array(z.string()),
    discover: z.array(z.string()),
  }).optional(),
  learningPath: z.array(z.string()).optional(),
  mode: z.enum(['live', 'cached', 'demo']).default('live'),
});

export type FinalRecommendation = z.infer<typeof FinalRecommendationSchema>;

// ── AI Provider Schemas ──────────────────────────────────────────────────────
export const AIAnalysisOutputSchema = z.object({
  reelAnalyses: z.array(ReelAnalysisSchema),
  interestDNA: InterestDNASchema,
  candidates: z.array(RecommendationCandidateSchema),
});

export type AIAnalysisOutput = z.infer<typeof AIAnalysisOutputSchema>;

// ── Request/Response Schemas ─────────────────────────────────────────────────
export const RecommendRequestSchema = z.object({
  reelIds: z.array(z.string()).optional(),
  scenario: z.enum(['full', 'java-trap', 'ai-hype', 'mixed']).optional().default('full'),
});

export type RecommendRequest = z.infer<typeof RecommendRequestSchema>;

// ── Admin Health Schema ──────────────────────────────────────────────────────
export const AdminHealthSchema = z.object({
  aiProvider: z.string(),
  aiModel: z.string(),
  aiHealth: z.enum(['healthy', 'degraded', 'unavailable']),
  dataSource: z.string(),
  cacheStatus: z.object({
    size: z.number(),
    ttlSeconds: z.number(),
  }),
  backendHealth: z.enum(['healthy', 'degraded']),
  mongodbStatus: z.enum(['connected', 'unavailable', 'not-configured']),
  uptime: z.number(),
  weights: z.object({
    relevance: z.number(),
    novelty: z.number(),
    hypePenalty: z.number(),
    difficultyFit: z.number(),
  }),
});

export type AdminHealth = z.infer<typeof AdminHealthSchema>;
