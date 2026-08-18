import OpenAI from 'openai';
import type { Reel, AIAnalysisOutput } from './schemas.js';
import { AIAnalysisOutputSchema } from './schemas.js';

const PRIMARY_MODEL = 'z-ai/glm-5.2';
const FALLBACK_MODEL = 'nvidia/llama-3.3-nemotron-super-49b-v1.5';
const BASE_URL = 'https://integrate.api.nvidia.com/v1';
const MAX_REELS = 20;
const MAX_TOKENS = 2400; // tight budget — enough for structured output

// ── Engagement weight ─────────────────────────────────────────────────────────
export function calcEngagementWeight(interaction: Reel['interaction']): number {
  let s = 0;
  if (interaction.watched) s += 0.2;
  s += interaction.completionRate * 0.4;
  if (interaction.liked) s += 0.2;
  if (interaction.saved) s += 0.15;
  s += Math.min((interaction.replayed ?? 0) * 0.05, 0.05);
  return Math.min(s, 1);
}

// ── Compact reel for prompt (minimise tokens) ─────────────────────────────────
function compact(r: Reel) {
  return {
    id: r.id,
    t: r.title.substring(0, 80),
    cat: r.category,
    tags: (r.tags ?? []).slice(0, 5).join(','),
    eng: +calcEngagementWeight(r.interaction).toFixed(2),
    liked: r.interaction.liked,
    saved: r.interaction.saved,
    cmp: +r.interaction.completionRate.toFixed(2),
    // Include only first 120 chars of transcript for semantic context
    ctx: r.transcript.substring(0, 120),
  };
}

// ── Build tight prompt ────────────────────────────────────────────────────────
function buildPrompt(reels: Reel[]): string {
  const limited = reels.slice(0, MAX_REELS);
  return `You are a semantic interest inference engine. Analyze short-form video interactions to infer deeper student interests (not surface keywords).

RULES:
- Java meme ≠ Java interest. It likely signals "Programming / Software Engineering".
- Developer laptop comparison → "Developer Tooling" underlying interest.
- Never repeat already-seen topics. Recommend the NEXT curiosity step.
- Never recommend hype ("10 AI tools", "get hired in 7 days", "guaranteed job").
- The Java Trap: Java+SWE+interview signals → "Software Engineering", not "Java".

REEL SIGNALS (${limited.length} reels):
${JSON.stringify(limited.map(compact))}

Respond ONLY with valid JSON (no markdown):
{"reelAnalyses":[{"reelId":"","topic":"","broaderTopics":[""],"context":"","contentType":"meme|tutorial|lifestyle|hype|comedy|comparison|explanation|news|other","apparentInterest":"","technicalDepth":"none|beginner|intermediate|advanced","educationalValue":"none|low|medium|high","careerRelevance":"none|low|medium|high","hypeLevel":"none|low|medium|high","engagementWeight":0}],"interestDNA":{"primaryInterest":"","secondaryInterests":[""],"interestScores":{"topic":0},"evidence":[""],"confidence":"High|Medium|Low","technicalLevel":"Beginner|Intermediate|Advanced","surfaceVsUnderlying":{"surface":[""],"underlying":[""]}},"candidates":[{"title":"","category":"AI|DSA|Java|HLD|Cybersecurity|Cloud|Hardware|Career|Other","description":"","relevanceScore":0,"interestMatch":0,"usefulness":0,"noveltyScore":0,"hypeRisk":0,"technicalValue":0,"difficulty":"Beginner|Intermediate|Advanced"}]}`;
}

// ── Extract JSON robustly ────────────────────────────────────────────────────
function extractJSON(text: string): string {
  // Remove markdown fences if present
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenced) return fenced[1].trim();
  const obj = text.match(/\{[\s\S]*\}/);
  if (obj) return obj[0];
  throw new Error('No JSON in response');
}

// ── NVIDIA Provider ───────────────────────────────────────────────────────────
export class NvidiaProvider {
  private client: OpenAI;

  constructor(apiKey: string) {
    this.client = new OpenAI({ apiKey, baseURL: BASE_URL });
  }

  private async callModel(model: string, prompt: string): Promise<string> {
    const res = await this.client.chat.completions.create({
      model,
      messages: [
        { role: 'system', content: 'Respond only with valid JSON. No markdown. No prose.' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.25,
      top_p: 0.9,
      max_tokens: MAX_TOKENS,
      stream: false,
    });
    const content = res.choices[0]?.message?.content;
    if (!content) throw new Error('Empty response');
    return content;
  }

  async analyzeReelHistory(reels: Reel[]): Promise<AIAnalysisOutput> {
    const prompt = buildPrompt(reels);

    // ONE call — primary model only. Fallback only on error.
    let raw: string;
    try {
      raw = await this.callModel(PRIMARY_MODEL, prompt);
    } catch (primaryErr) {
      console.warn('[AI] Primary failed, trying fallback:', (primaryErr as Error).message);
      raw = await this.callModel(FALLBACK_MODEL, prompt);
    }

    // Parse
    let parsed: unknown;
    try {
      parsed = JSON.parse(extractJSON(raw));
    } catch {
      // One retry with simpler correction note
      const retryRaw = await this.callModel(PRIMARY_MODEL,
        prompt + '\n\nReturn ONLY the JSON object. Start with { end with }.');
      parsed = JSON.parse(extractJSON(retryRaw));
    }

    const result = AIAnalysisOutputSchema.safeParse(parsed);
    if (!result.success) {
      throw new Error(`Schema mismatch: ${result.error.message}`);
    }

    // Override engagement weights with real computed values
    for (const a of result.data.reelAnalyses) {
      const reel = reels.find(r => r.id === a.reelId);
      if (reel) a.engagementWeight = calcEngagementWeight(reel.interaction);
    }

    return result.data;
  }

  async testConnection(): Promise<{ healthy: boolean; model: string }> {
    try {
      const res = await this.client.chat.completions.create({
        model: PRIMARY_MODEL,
        messages: [{ role: 'user', content: '{"status":"ok"}' }],
        max_tokens: 10,
        temperature: 0,
        stream: false,
      });
      return { healthy: !!res.choices[0]?.message?.content, model: PRIMARY_MODEL };
    } catch {
      return { healthy: false, model: PRIMARY_MODEL };
    }
  }
}

export function createAIProvider(): NvidiaProvider | null {
  const key = process.env.NVIDIA_API_KEY;
  if (!key) { console.warn('[AI] No NVIDIA_API_KEY — demo mode'); return null; }
  return new NvidiaProvider(key);
}
