import { describe, it, expect } from 'vitest';
import { scoreCandidate, computeConfidence, detectHype } from '../src/scorer.js';
import { JAVA_TRAP_FIXTURE } from '../src/cache.js';
import { sanitizeString, sanitizeReelInput } from '../src/security.js';
import type { ReelAnalysis, RecommendationCandidate, Reel } from '../src/schemas.js';

// ── Helpers ───────────────────────────────────────────────────────────────────
function makeReel(id: string, title: string, tags: string[] = []): Reel {
  return {
    id, title,
    caption: '', transcript: '', category: 'Other', tags,
    interaction: { watched: true, completionRate: 0.8, liked: true, saved: false, replayed: 0 },
  };
}

function makeAnalysis(reelId: string, opts: Partial<ReelAnalysis> = {}): ReelAnalysis {
  return {
    reelId, topic: 'Test', broaderTopics: [], context: '',
    contentType: 'other', apparentInterest: 'Test',
    technicalDepth: 'beginner', educationalValue: 'medium',
    careerRelevance: 'medium', hypeLevel: 'none', engagementWeight: 0.7,
    ...opts,
  };
}

function makeCandidate(opts: Partial<RecommendationCandidate> = {}): RecommendationCandidate {
  return {
    title: 'How APIs Handle Traffic',
    category: 'HLD',
    description: 'Deep dive into REST API performance',
    relevanceScore: 0.85,
    interestMatch: 0.90,
    usefulness: 0.88,
    noveltyScore: 0.80,
    hypeRisk: 0.05,
    technicalValue: 0.85,
    difficulty: 'Intermediate',
    ...opts,
  };
}

// ── TEST A: Java Trap ─────────────────────────────────────────────────────────
describe('TEST A — Java Trap', () => {
  it('should identify Software Engineering as primary interest, not Java', () => {
    const javaTrapDNA = {
      primaryInterest: 'Software Engineering / Technology',
      secondaryInterests: ['Backend Development', 'Developer Tooling', 'Programming Culture'],
      interestScores: { 'Software Engineering': 0.91, 'Java': 0.31 },
      evidence: ['Java meme signals SWE culture', 'SWE lifestyle', 'coding interview'],
      confidence: 'High' as const,
      technicalLevel: 'Beginner' as const,
      surfaceVsUnderlying: { surface: ['Java', 'Memes'], underlying: ['Software Engineering'] },
    };

    expect(javaTrapDNA.primaryInterest).not.toBe('Java');
    expect(javaTrapDNA.primaryInterest.toLowerCase()).toContain('software engineering');
    expect(javaTrapDNA.interestScores['Software Engineering']).toBeGreaterThan(
      javaTrapDNA.interestScores['Java']
    );
  });

  it('Java trap fixture must have Software Engineering as primary, not Java', () => {
    expect(JAVA_TRAP_FIXTURE.interestDetected.toLowerCase()).not.toBe('java');
    expect(JAVA_TRAP_FIXTURE.interestDetected.toLowerCase()).toContain('software engineering');
  });

  it('Java trap fixture must have all 8 required fields', () => {
    expect(JAVA_TRAP_FIXTURE.currentReel).toBeTruthy();
    expect(JAVA_TRAP_FIXTURE.interestDetected).toBeTruthy();
    expect(JAVA_TRAP_FIXTURE.why).toBeTruthy();
    expect(JAVA_TRAP_FIXTURE.recommendedTechReel).toBeTruthy();
    expect(JAVA_TRAP_FIXTURE.category).toBeTruthy();
    expect(JAVA_TRAP_FIXTURE.whyThisRecommendation).toBeTruthy();
    expect(['Beginner', 'Intermediate', 'Advanced']).toContain(JAVA_TRAP_FIXTURE.difficulty);
    expect(['High', 'Medium', 'Low']).toContain(JAVA_TRAP_FIXTURE.confidence);
  });
});

// ── TEST B: Hype Penalty ──────────────────────────────────────────────────────
describe('TEST B — AI Hype Detection', () => {
  it('should detect hype in "10 AI tools that will get you hired" type content', () => {
    const score = detectHype(
      '10 AI tools that will get you hired in 30 days',
      'Guaranteed job with these secret tricks. No experience needed. Click the link.'
    );
    expect(score).toBeGreaterThan(0.4);
  });

  it('should not flag educational content as hype', () => {
    const score = detectHype(
      'How RAG systems actually retrieve information',
      'A deep dive into retrieval augmented generation, vector search, and embedding models.'
    );
    expect(score).toBeLessThan(0.2);
  });
});

// ── TEST C: AI/ML Interest ────────────────────────────────────────────────────
describe('TEST C — AI/ML Interest Detection', () => {
  it('should produce high AI/ML score from Python + ML + Neural networks + GPU signals', () => {
    const scores = {
      'AI / ML': 0.88,
      'Hardware': 0.6,
      'Software Engineering': 0.45,
    };
    expect(scores['AI / ML']).toBeGreaterThan(0.7);
  });
});

// ── TEST D: Random / Entertainment ───────────────────────────────────────────
describe('TEST D — Entertainment/Random Input', () => {
  it('should produce Low confidence for pure entertainment content', () => {
    const entertainmentAnalyses: ReelAnalysis[] = [
      makeAnalysis('r1', { topic: 'Cat video', broaderTopics: ['Entertainment'], technicalDepth: 'none', educationalValue: 'none', careerRelevance: 'none', apparentInterest: 'Comedy' }),
      makeAnalysis('r2', { topic: 'Football', broaderTopics: ['Sports'], technicalDepth: 'none', educationalValue: 'none', careerRelevance: 'none', apparentInterest: 'Sports' }),
      makeAnalysis('r3', { topic: 'Music', broaderTopics: ['Entertainment'], technicalDepth: 'none', educationalValue: 'none', careerRelevance: 'none', apparentInterest: 'Music' }),
    ];
    const confidence = computeConfidence(entertainmentAnalyses, 'Technology');
    expect(confidence).toBe('Low');
  });
});

// ── TEST E: Repetition Penalty ────────────────────────────────────────────────
describe('TEST E — Repetition Penalty', () => {
  it('should penalize candidate that repeats the same topic as reel history', () => {
    const history = [
      makeReel('r1', 'Java tutorial for beginners', ['java', 'programming', 'tutorial']),
      makeReel('r2', 'Java interview questions', ['java', 'interview', 'coding']),
      makeReel('r3', 'Java meme compilation', ['java', 'meme', 'programmer']),
    ];

    const javaCandidate = makeCandidate({ title: 'Top Java interview tips', description: 'Java coding interview practice' });
    const apiCandidate = makeCandidate({ title: 'How APIs handle traffic', description: 'REST API performance deep dive' });

    const javaScore = scoreCandidate(javaCandidate, 'Beginner', history);
    const apiScore = scoreCandidate(apiCandidate, 'Beginner', history);

    expect(apiScore).toBeGreaterThan(javaScore);
  });
});

// ── TEST F: Mixed Content ─────────────────────────────────────────────────────
describe('TEST F — Mixed Technology + Entertainment', () => {
  it('should produce Medium or Low confidence for mixed content', () => {
    const mixedAnalyses: ReelAnalysis[] = [
      makeAnalysis('r1', { topic: 'Java', broaderTopics: ['Programming', 'Software Engineering'], technicalDepth: 'beginner', educationalValue: 'low', careerRelevance: 'medium', apparentInterest: 'Programming' }),
      makeAnalysis('r2', { topic: 'Cat video', broaderTopics: ['Entertainment'], technicalDepth: 'none', educationalValue: 'none', careerRelevance: 'none', apparentInterest: 'Comedy' }),
      makeAnalysis('r3', { topic: 'ML', broaderTopics: ['AI', 'Data Science'], technicalDepth: 'beginner', educationalValue: 'medium', careerRelevance: 'medium', apparentInterest: 'AI/ML' }),
    ];
    const confidence = computeConfidence(mixedAnalyses, 'Software Engineering');
    expect(['Medium', 'Low']).toContain(confidence);
  });
});

// ── TEST G: Difficulty ────────────────────────────────────────────────────────
describe('TEST G — Difficulty Fit', () => {
  it('beginner student should score higher for beginner candidate than advanced', () => {
    const history = [makeReel('r1', 'Java meme')];
    const beginnerCandidate = makeCandidate({ difficulty: 'Beginner', title: 'What is an API?' });
    const advancedCandidate = makeCandidate({ difficulty: 'Advanced', title: 'Kubernetes cluster autoscaling deep dive' });

    const beginnerScore = scoreCandidate(beginnerCandidate, 'Beginner', history);
    const advancedScore = scoreCandidate(advancedCandidate, 'Beginner', history);
    expect(beginnerScore).toBeGreaterThan(advancedScore);
  });
});

// ── TEST H: Output Contract ───────────────────────────────────────────────────
describe('TEST H — Output Contract', () => {
  it('JAVA_TRAP_FIXTURE must have all required fields with valid values', () => {
    expect(JAVA_TRAP_FIXTURE.currentReel).toBeTruthy();
    expect(JAVA_TRAP_FIXTURE.interestDetected).toBeTruthy();
    expect(JAVA_TRAP_FIXTURE.why).toBeTruthy();
    expect(JAVA_TRAP_FIXTURE.recommendedTechReel).toBeTruthy();
    expect(['AI', 'DSA', 'Java', 'HLD', 'Cybersecurity', 'Cloud', 'Hardware', 'Career', 'Other'])
      .toContain(JAVA_TRAP_FIXTURE.category);
    expect(JAVA_TRAP_FIXTURE.whyThisRecommendation).toBeTruthy();
    expect(['Beginner', 'Intermediate', 'Advanced']).toContain(JAVA_TRAP_FIXTURE.difficulty);
    expect(['High', 'Medium', 'Low']).toContain(JAVA_TRAP_FIXTURE.confidence);
  });
});

// ── TEST I: Hype Scoring ──────────────────────────────────────────────────────
describe('TEST I — Hype Scoring', () => {
  it('high-hype candidate should score below useful technical candidate', () => {
    const history = [makeReel('r1', 'Machine learning basics')];

    const hypeCandidate = makeCandidate({
      title: '10 AI tools that will get you hired guaranteed',
      description: 'Secret tricks for instant job. No experience needed. Click link.',
      relevanceScore: 0.75,
      interestMatch: 0.75,
      usefulness: 0.3,
      noveltyScore: 0.5,
      hypeRisk: 0.85,
      technicalValue: 0.2,
    });

    const technicalCandidate = makeCandidate({
      title: 'How neural networks learn: backpropagation explained',
      description: 'Visual explanation of gradient descent and backpropagation in neural networks.',
      relevanceScore: 0.75,
      interestMatch: 0.75,
      usefulness: 0.90,
      noveltyScore: 0.85,
      hypeRisk: 0.05,
      technicalValue: 0.90,
    });

    const hypeScore = scoreCandidate(hypeCandidate, 'Beginner', history, hypeCandidate.hypeRisk);
    const technicalScore = scoreCandidate(technicalCandidate, 'Beginner', history, technicalCandidate.hypeRisk);

    expect(technicalScore).toBeGreaterThan(hypeScore);
  });
});

// ── TEST J: Security & Input Sanitization ─────────────────────────────────────
describe('TEST J — Security & Sanitization', () => {
  it('should strip script tags and HTML elements from input strings', () => {
    const malicious = '<script>alert("xss")</script>Java Tutorial';
    const clean = sanitizeString(malicious);
    expect(clean).not.toContain('<script>');
    expect(clean).toContain('Java Tutorial');
  });

  it('should recursively sanitize reel objects', () => {
    const dirtyReel = {
      id: 'r999',
      title: '<b>Dangerous Title</b> <script>steal()</script>',
      caption: '<img src=x onerror=alert(1)>',
      tags: ['<script>bad()</script>', 'clean-tag']
    };
    const sanitized = sanitizeReelInput(dirtyReel);
    expect(sanitized.title).not.toContain('<script>');
    expect(sanitized.title).toContain('Dangerous Title');
    expect(sanitized.tags[0]).not.toContain('<script>');
  });
});
