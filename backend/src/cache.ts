import type { FinalRecommendation } from './schemas.js';

interface CacheEntry {
  data: FinalRecommendation;
  timestamp: number;
}

const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

// ── In-memory cache ───────────────────────────────────────────────────────────
class RecommendationCache {
  private store = new Map<string, CacheEntry>();

  private makeKey(reelIds: string[], scenario: string): string {
    return `${scenario}:${[...reelIds].sort().join(',')}`;
  }

  get(reelIds: string[], scenario: string): FinalRecommendation | null {
    const key = this.makeKey(reelIds, scenario);
    const entry = this.store.get(key);
    if (!entry) return null;
    if (Date.now() - entry.timestamp > CACHE_TTL_MS) {
      this.store.delete(key);
      return null;
    }
    return entry.data;
  }

  set(reelIds: string[], scenario: string, data: FinalRecommendation): void {
    const key = this.makeKey(reelIds, scenario);
    this.store.set(key, { data, timestamp: Date.now() });
  }

  size(): number {
    return this.store.size;
  }

  ttlSeconds(): number {
    return CACHE_TTL_MS / 1000;
  }

  clear(): void {
    this.store.clear();
  }
}

export const cache = new RecommendationCache();

// ── Demo fixture for offline/fallback mode ────────────────────────────────────
export const JAVA_TRAP_FIXTURE: FinalRecommendation = {
  currentReel: 'POV: Your Java code finally compiles',
  interestDetected: 'Software Engineering / Technology',
  why: 'Multiple signals (Java meme, SWE lifestyle, coding interview humor, developer laptop comparison) converge on Software Engineering — not Java. The surface topic is Java, but the underlying interest is the developer ecosystem.',
  recommendedTechReel: 'How REST APIs Handle Traffic: From Single Server to Load Balancer',
  category: 'HLD',
  whyThisRecommendation: 'You show strong interest in the software engineering ecosystem — coding workflows, developer tools, and the tech industry. APIs are the connective tissue of modern software. Understanding how they handle real traffic is the natural next step for an aspiring software engineer, bridging theory with practical backend architecture.',
  difficulty: 'Intermediate',
  confidence: 'High',
  interestDNA: {
    primaryInterest: 'Software Engineering / Technology',
    secondaryInterests: ['Backend Development', 'Developer Tooling', 'Programming Culture', 'Cloud Infrastructure'],
    interestScores: {
      'Software Engineering': 0.91,
      'Backend Development': 0.72,
      'Developer Tooling': 0.65,
      'Programming Culture': 0.58,
      'Java': 0.31,
    },
    evidence: [
      'Java meme (surface: Java → underlying: Programming/SWE culture)',
      'SWE lifestyle Reel (clear software engineering signal)',
      'Coding interview humor (developer ecosystem signal)',
      'Developer laptop comparison (tooling/hardware interest)',
    ],
    confidence: 'High',
    technicalLevel: 'Beginner',
    surfaceVsUnderlying: {
      surface: ['Java', 'Memes', 'Interview jokes', 'Laptop specs'],
      underlying: ['Software Engineering', 'Developer Culture', 'Programming', 'Developer Tooling'],
    },
  },
  evidence: [
    '"POV: Your Java code finally compiles" → Programming / SWE Culture',
    '"Day in the life of a software engineer" → Software Engineering',
    '"Coding interview be like..." → Developer ecosystem / Career',
    '"MacBook vs ThinkPad for developers" → Developer Tooling',
  ],
  qualityScore: 0.83,
  hypeRisk: 0.05,
  noveltyScore: 0.88,
  relevanceScore: 0.91,
  feedDNA: {
    'Software Engineering': 0.91,
    'Backend Development': 0.72,
    'Developer Tooling': 0.65,
    'Programming Culture': 0.58,
    'Java': 0.31,
  },
  curiosityMap: ['Java', 'Software Engineering / Technology', 'HLD', 'How'],
  whyNot: [
    { title: 'Top 10 AI Tools to get rich', reason: 'High hype risk / Clickbait detected', isHype: true },
    { title: 'Another Java Meme Compilation', reason: 'Too repetitive of past history', isHype: false },
  ],
  improvedFeed: { keep: ['Java', 'Career'], downRank: ['Other'], discover: ['HLD', 'Backend Development'] },
  learningPath: ['Software Engineering / Technology', 'Backend Development', 'HLD', 'Projects', 'Advanced HLD'],
  mode: 'demo',
};

export const FULL_DEMO_FIXTURE: FinalRecommendation = {
  currentReel: 'Why your REST API breaks under load',
  interestDetected: 'Software Engineering & Cloud Technology',
  why: 'The reel history shows a strong pattern across programming culture, backend development, containerization, cloud infrastructure, and developer hardware. The student is building toward a full-stack + backend engineering profile.',
  recommendedTechReel: 'System Design Basics: How to Design a URL Shortener',
  category: 'HLD',
  whyThisRecommendation: 'Given your breadth of interest across backend APIs, Docker, and cloud platforms, system design is the natural next rabbit hole. A URL shortener is the canonical introductory system design problem — it covers databases, caching, load balancing, and API design in one compact example.',
  difficulty: 'Intermediate',
  confidence: 'High',
  interestDNA: {
    primaryInterest: 'Software Engineering & Cloud Technology',
    secondaryInterests: ['Backend Development', 'DevOps / Containers', 'AI / Machine Learning', 'Developer Hardware'],
    interestScores: {
      'Software Engineering': 0.88,
      'Backend Development': 0.79,
      'Cloud & DevOps': 0.71,
      'AI / ML': 0.62,
      'Hardware': 0.54,
      'Cybersecurity': 0.42,
    },
    evidence: [
      'High engagement on backend API explanation reel',
      'Saved Docker tutorial (active learning signal)',
      'Saved GPU/ML explanation (curiosity about AI infrastructure)',
      'FAANG lifestyle + interview humor (career aspiration signal)',
    ],
    confidence: 'High',
    technicalLevel: 'Beginner',
    surfaceVsUnderlying: {
      surface: ['Java', 'Docker', 'APIs', 'AWS/GCP', 'GPU', 'Hacking'],
      underlying: ['Software Engineering', 'Backend Systems', 'Cloud Infrastructure', 'AI Infrastructure', 'Security'],
    },
  },
  evidence: [
    '"Why your REST API breaks under load" → Backend architecture interest',
    '"Docker explained in 60 seconds" → DevOps / containerization',
    '"AWS vs GCP vs Azure" → Cloud infrastructure curiosity',
    '"How GPUs actually work" → AI/ML infrastructure interest',
  ],
  qualityScore: 0.87,
  hypeRisk: 0.04,
  noveltyScore: 0.85,
  relevanceScore: 0.89,
  feedDNA: {
    'Software Engineering': 0.88,
    'Backend Development': 0.79,
    'Cloud & DevOps': 0.71,
    'AI / ML': 0.62,
    'Hardware': 0.54,
    'Cybersecurity': 0.42,
  },
  curiosityMap: ['Java', 'Software Engineering & Cloud Technology', 'HLD', 'System'],
  whyNot: [
    { title: 'Learn Docker in 5 minutes', reason: 'Too repetitive of past history', isHype: false },
    { title: 'Earn 10k a month with AI', reason: 'High hype risk / Clickbait detected', isHype: true },
  ],
  improvedFeed: { keep: ['Cloud', 'AI'], downRank: ['Other'], discover: ['HLD', 'Backend Development'] },
  learningPath: ['Software Engineering & Cloud Technology', 'Backend Development', 'HLD', 'Projects', 'Advanced HLD'],
  mode: 'demo',
};
