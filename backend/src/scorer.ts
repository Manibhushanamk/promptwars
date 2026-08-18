import type { ReelAnalysis, InterestDNA, RecommendationCandidate, FinalRecommendation, Reel } from './schemas.js';
import { calcEngagementWeight } from './aiProvider.js';

// ── Scoring weights ───────────────────────────────────────────────────────────
export const SCORING_WEIGHTS = {
  relevance: 0.25,
  interestMatch: 0.25,
  usefulness: 0.15,
  novelty: 0.15,
  technicalValue: 0.10,
  difficultyFit: 0.10,
  hypePenalty: 0.40,
  repetitionPenalty: 0.30,
};

// ── Hype keywords (semantic, not exact) ──────────────────────────────────────
const HYPE_PHRASES = [
  'guaranteed', 'get rich', 'in 7 days', 'in 30 days', 'no experience needed',
  'secret', 'trick', 'hack', 'passive income', 'click the link',
  'this one prompt', 'will make you rich', '10x your', 'viral',
  'ai tools that will', 'become an ai engineer in',
];

export function detectHype(title: string, description: string): number {
  const text = `${title} ${description}`.toLowerCase();
  let hypeScore = 0;
  for (const phrase of HYPE_PHRASES) {
    if (text.includes(phrase)) hypeScore += 0.2;
  }
  return Math.min(hypeScore, 1);
}

// ── Difficulty fit scorer ─────────────────────────────────────────────────────
function difficultyFitScore(
  candidateDifficulty: string,
  studentLevel: string
): number {
  const levels = { Beginner: 0, Intermediate: 1, Advanced: 2 };
  const c = levels[candidateDifficulty as keyof typeof levels] ?? 1;
  const s = levels[studentLevel as keyof typeof levels] ?? 0;
  const diff = Math.abs(c - s);
  if (diff === 0) return 1.0;
  if (diff === 1) return 0.6;
  return 0.2;
}

// ── Repetition checker ────────────────────────────────────────────────────────
function repetitionPenalty(
  candidateTitle: string,
  reelHistory: Reel[]
): number {
  const candidateLower = candidateTitle.toLowerCase();
  let penalty = 0;

  for (const reel of reelHistory) {
    const titleLower = reel.title.toLowerCase();
    const tags = reel.tags.join(' ').toLowerCase();

    // Check for shared keywords (rough overlap)
    const candidateWords = candidateLower.split(/\s+/).filter(w => w.length > 3);
    const historyWords = `${titleLower} ${tags}`.split(/\s+/).filter(w => w.length > 3);
    const overlap = candidateWords.filter(w => historyWords.includes(w)).length;

    if (overlap >= 3) penalty += 0.3;
    else if (overlap >= 2) penalty += 0.15;
  }

  return Math.min(penalty, 1);
}

// ── Deterministic scoring layer ───────────────────────────────────────────────
export function scoreCandidate(
  candidate: RecommendationCandidate,
  studentLevel: string,
  reelHistory: Reel[],
  existingHypeRisk?: number
): number {
  const hypeRisk = existingHypeRisk ?? detectHype(candidate.title, candidate.description);
  const dFit = difficultyFitScore(candidate.difficulty, studentLevel);
  const repPenalty = repetitionPenalty(candidate.title, reelHistory);

  const rawScore =
    candidate.relevanceScore * SCORING_WEIGHTS.relevance +
    candidate.interestMatch * SCORING_WEIGHTS.interestMatch +
    candidate.usefulness * SCORING_WEIGHTS.usefulness +
    candidate.noveltyScore * SCORING_WEIGHTS.novelty +
    candidate.technicalValue * SCORING_WEIGHTS.technicalValue +
    dFit * SCORING_WEIGHTS.difficultyFit;

  const penalty = hypeRisk * SCORING_WEIGHTS.hypePenalty + repPenalty * SCORING_WEIGHTS.repetitionPenalty;

  return Math.max(0, rawScore - penalty);
}

// ── Select best candidate ─────────────────────────────────────────────────────
export function selectBestCandidate(
  candidates: RecommendationCandidate[],
  studentLevel: string,
  reelHistory: Reel[]
): { candidate: RecommendationCandidate; score: number } {
  if (candidates.length === 0) throw new Error('No candidates provided');

  const scored = candidates.map(c => ({
    candidate: c,
    score: scoreCandidate(c, studentLevel, reelHistory, c.hypeRisk),
  }));

  scored.sort((a, b) => b.score - a.score);
  return scored[0];
}

// ── Confidence from signals ────────────────────────────────────────────────────
export function computeConfidence(
  analyses: ReelAnalysis[],
  primaryInterest: string
): 'High' | 'Medium' | 'Low' {
  const techReels = analyses.filter(
    a => a.technicalDepth !== 'none' && a.educationalValue !== 'none'
  );

  const techRatio = techReels.length / Math.max(analyses.length, 1);

  // Count consistent signals
  const relevantSignals = analyses.filter(a =>
    a.broaderTopics.some(t =>
      primaryInterest.toLowerCase().includes(t.toLowerCase()) ||
      t.toLowerCase().includes(primaryInterest.toLowerCase().split('/')[0].trim())
    )
  ).length;

  const signalRatio = relevantSignals / Math.max(analyses.length, 1);

  if (techRatio >= 0.5 && signalRatio >= 0.4 && relevantSignals >= 3) return 'High';
  if (techRatio >= 0.3 && signalRatio >= 0.2 && relevantSignals >= 2) return 'Medium';
  return 'Low';
}

// ── Build final recommendation ────────────────────────────────────────────────
export function buildFinalRecommendation(
  reels: Reel[],
  analyses: ReelAnalysis[],
  dna: InterestDNA,
  candidates: RecommendationCandidate[],
  mode: 'live' | 'cached' | 'demo'
): FinalRecommendation {
  const { candidate, score } = selectBestCandidate(candidates, dna.technicalLevel, reels);

  // Recompute confidence deterministically
  const confidence = computeConfidence(analyses, dna.primaryInterest);

  // Find the most-watched/engaged reel as "currentReel"
  const topReel = [...reels].sort((a, b) => {
    const wa = a.interaction.completionRate + (a.interaction.liked ? 0.2 : 0) + (a.interaction.saved ? 0.15 : 0);
    const wb = b.interaction.completionRate + (b.interaction.liked ? 0.2 : 0) + (b.interaction.saved ? 0.15 : 0);
    return wb - wa;
  })[0];

  // Evidence from high-engagement reels
  const evidence = analyses
    .filter(a => a.technicalDepth !== 'none')
    .slice(0, 4)
    .map(a => {
      const reel = reels.find(r => r.id === a.reelId);
      return reel ? `"${reel.title}" → ${a.apparentInterest}` : a.apparentInterest;
    });

  // Extended fields calculation
  const feedDNA = dna.interestScores;

  const whyNot = candidates
    .filter(c => c.title !== candidate.title)
    .slice(0, 3)
    .map(c => {
      const hype = c.hypeRisk > 0.6;
      let reason = 'Less relevant to underlying interest';
      if (hype) reason = 'High hype risk / Clickbait detected';
      else if (repetitionPenalty(c.title, reels) > 0.1) reason = 'Too repetitive of past history';
      else if (difficultyFitScore(c.difficulty, dna.technicalLevel) < 0.5) reason = 'Difficulty mismatch';
      return { title: c.title, reason, isHype: hype };
    });

  const keep = reels.filter(r => calcEngagementWeight(r.interaction) > 0.6 && detectHype(r.title, '') < 0.5).map(r => r.category);
  const downRank = reels.filter(r => detectHype(r.title, '') >= 0.5 || calcEngagementWeight(r.interaction) < 0.3).map(r => r.category);
  const improvedFeed = {
    keep: [...new Set(keep)].slice(0, 3),
    downRank: [...new Set(downRank)].slice(0, 3),
    discover: [candidate.category, ...dna.secondaryInterests].slice(0, 3)
  };

  const curiosityMap = [
    dna.surfaceVsUnderlying.surface[0] || 'Surface Topic',
    dna.primaryInterest,
    candidate.category,
    candidate.title.split(' ')[0]
  ].filter(Boolean);

  const learningPath = [
    dna.primaryInterest,
    dna.secondaryInterests[0] || 'Fundamentals',
    candidate.category,
    'Projects',
    'Advanced ' + candidate.category
  ];

  return {
    currentReel: topReel.title,
    interestDetected: dna.primaryInterest,
    why: dna.evidence.slice(0, 2).join('. '),
    recommendedTechReel: candidate.title,
    category: candidate.category,
    whyThisRecommendation: candidate.description,
    difficulty: candidate.difficulty,
    confidence,
    interestDNA: dna,
    evidence,
    qualityScore: score,
    hypeRisk: candidate.hypeRisk,
    noveltyScore: candidate.noveltyScore,
    relevanceScore: candidate.relevanceScore,
    feedDNA,
    curiosityMap,
    whyNot,
    improvedFeed,
    learningPath,
    mode,
  };
}
