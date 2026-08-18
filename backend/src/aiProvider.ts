import OpenAI from 'openai';
import type { Reel, ReelAnalysis, InterestDNA, RecommendationCandidate, AIAnalysisOutput } from './schemas.js';
import { AIAnalysisOutputSchema } from './schemas.js';

const PRIMARY_MODEL = 'z-ai/glm-5.2';
const FALLBACK_MODEL = 'nvidia/llama-3.3-nemotron-super-49b-v1.5';
const BASE_URL = 'https://integrate.api.nvidia.com/v1';

// ── Engagement weight calculator ─────────────────────────────────────────────
function calcEngagementWeight(interaction: Reel['interaction']): number {
  let score = 0;
  if (interaction.watched) score += 0.2;
  score += interaction.completionRate * 0.4;
  if (interaction.liked) score += 0.2;
  if (interaction.saved) score += 0.15;
  score += Math.min(interaction.replayed * 0.05, 0.05);
  return Math.min(score, 1);
}

// ── Build the master analysis prompt ─────────────────────────────────────────
function buildAnalysisPrompt(reels: Reel[]): string {
  const reelDescriptions = reels.map(r => ({
    id: r.id,
    title: r.title,
    caption: r.caption.substring(0, 200),
    transcript: r.transcript.substring(0, 300),
    tags: r.tags.slice(0, 6),
    category: r.category,
    engagementWeight: calcEngagementWeight(r.interaction),
    liked: r.interaction.liked,
    saved: r.interaction.saved,
    completionRate: r.interaction.completionRate,
  }));

  return `You are a semantic interest inference engine for an educational technology platform.

Analyze this collection of short-form video (Reel) interactions and:
1. Analyze each Reel individually for its true underlying interest (not just surface topic)
2. Synthesize an Interest DNA profile showing primary and secondary interests
3. Generate 3 recommendation candidates that represent the student's NEXT logical curiosity step

CRITICAL RULES:
- A Java meme does NOT mean "interest = Java". It likely means "interest = Programming / Software Engineering"
- A laptop comparison likely means "Developer hardware / Technology tooling" as underlying interest
- NEVER recommend the same topic already heavily covered in the history
- NEVER recommend hype content like "10 AI tools that will get you hired"
- Prefer deeper, adjacent educational content
- The Java Trap: Multiple Java/coding/SWE signals should converge to "Software Engineering" not "Java"

REEL HISTORY:
${JSON.stringify(reelDescriptions, null, 2)}

Return ONLY valid JSON matching this exact structure (no markdown, no explanation):
{
  "reelAnalyses": [
    {
      "reelId": "string",
      "topic": "string",
      "broaderTopics": ["string"],
      "context": "string",
      "contentType": "meme|tutorial|lifestyle|hype|comedy|comparison|explanation|news|other",
      "apparentInterest": "string",
      "technicalDepth": "none|beginner|intermediate|advanced",
      "educationalValue": "none|low|medium|high",
      "careerRelevance": "none|low|medium|high",
      "hypeLevel": "none|low|medium|high",
      "engagementWeight": 0.0
    }
  ],
  "interestDNA": {
    "primaryInterest": "string",
    "secondaryInterests": ["string"],
    "interestScores": {"topic": 0.0},
    "evidence": ["string"],
    "confidence": "High|Medium|Low",
    "technicalLevel": "Beginner|Intermediate|Advanced",
    "surfaceVsUnderlying": {
      "surface": ["string"],
      "underlying": ["string"]
    }
  },
  "candidates": [
    {
      "title": "string",
      "category": "AI|DSA|Java|HLD|Cybersecurity|Cloud|Hardware|Career|Other",
      "description": "string",
      "relevanceScore": 0.0,
      "interestMatch": 0.0,
      "usefulness": 0.0,
      "noveltyScore": 0.0,
      "hypeRisk": 0.0,
      "technicalValue": 0.0,
      "difficulty": "Beginner|Intermediate|Advanced"
    }
  ]
}`;
}

// ── Safe JSON extractor ───────────────────────────────────────────────────────
function extractJSON(text: string): string {
  // Try to find a JSON object in the response
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (jsonMatch) return jsonMatch[0];
  throw new Error('No JSON object found in response');
}

// ── NVIDIA Provider ───────────────────────────────────────────────────────────
export class NvidiaProvider {
  private client: OpenAI;
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
    this.client = new OpenAI({ apiKey, baseURL: BASE_URL });
  }

  private async callModel(model: string, prompt: string, maxTokens = 4096): Promise<string> {
    const response = await this.client.chat.completions.create({
      model,
      messages: [
        {
          role: 'system',
          content: 'You are a semantic AI analysis engine. Always respond with valid JSON only. No markdown. No explanation outside the JSON.',
        },
        { role: 'user', content: prompt },
      ],
      temperature: 0.3,
      top_p: 0.9,
      max_tokens: maxTokens,
      stream: false,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) throw new Error('Empty response from model');
    return content;
  }

  async analyzeReelHistory(reels: Reel[]): Promise<AIAnalysisOutput> {
    const prompt = buildAnalysisPrompt(reels);

    // Try primary model
    let raw: string;
    try {
      raw = await this.callModel(PRIMARY_MODEL, prompt, 4000);
    } catch (primaryError) {
      console.warn(`[AI] Primary model ${PRIMARY_MODEL} failed, trying fallback:`, (primaryError as Error).message);
      // Try fallback model
      raw = await this.callModel(FALLBACK_MODEL, prompt, 4000);
    }

    // Parse and validate
    let parsed: unknown;
    try {
      parsed = JSON.parse(extractJSON(raw));
    } catch (_parseError) {
      // Retry once with an explicit correction prompt
      const retryPrompt = `${prompt}\n\nIMPORTANT: Your previous response was not valid JSON. Return ONLY the JSON object, starting with { and ending with }. No other text.`;
      const retryRaw = await this.callModel(PRIMARY_MODEL, retryPrompt, 4000);
      parsed = JSON.parse(extractJSON(retryRaw));
    }

    const result = AIAnalysisOutputSchema.safeParse(parsed);
    if (!result.success) {
      console.warn('[AI] Schema validation failed:', result.error.message);
      throw new Error(`AI output schema mismatch: ${result.error.message}`);
    }

    // Stamp engagement weights from actual interaction data
    for (const analysis of result.data.reelAnalyses) {
      const reel = reels.find(r => r.id === analysis.reelId);
      if (reel) {
        analysis.engagementWeight = calcEngagementWeight(reel.interaction);
      }
    }

    return result.data;
  }

  async testConnection(): Promise<{ healthy: boolean; model: string }> {
    try {
      const response = await this.client.chat.completions.create({
        model: PRIMARY_MODEL,
        messages: [{ role: 'user', content: 'Reply with: {"status":"ok"}' }],
        max_tokens: 20,
        temperature: 0,
        stream: false,
      });
      const content = response.choices[0]?.message?.content ?? '';
      return { healthy: content.includes('ok'), model: PRIMARY_MODEL };
    } catch (_e) {
      return { healthy: false, model: PRIMARY_MODEL };
    }
  }
}

// ── AI Provider factory ───────────────────────────────────────────────────────
export function createAIProvider(): NvidiaProvider | null {
  const apiKey = process.env.NVIDIA_API_KEY;
  if (!apiKey) {
    console.warn('[AI] NVIDIA_API_KEY not set — running in demo mode');
    return null;
  }
  return new NvidiaProvider(apiKey);
}
