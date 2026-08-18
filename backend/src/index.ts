import { config as dotenvConfig } from 'dotenv';
import { resolve as resolvePath, resolve, dirname } from 'path';
dotenvConfig({ path: resolvePath(process.cwd(), '../.env') });
dotenvConfig({ path: resolvePath(process.cwd(), '.env') });

import Fastify from 'fastify';
import cors from '@fastify/cors';
import { readFileSync } from 'fs';
import { createHash } from 'crypto';
import { fileURLToPath } from 'url';
import { z } from 'zod';
import { createAIProvider } from './aiProvider.js';
import { dataStore, getScenarioReels } from './dataStore.js';
import { buildFinalRecommendation } from './scorer.js';
import { cache, JAVA_TRAP_FIXTURE, FULL_DEMO_FIXTURE } from './cache.js';
import { RecommendRequestSchema, ReelSchema } from './schemas.js';
import { applySecurityHeaders, applyRateLimiter, sanitizeReelInput } from './security.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = Fastify({ logger: { level: 'warn' } }); // quieter logs
const PORT = Number(process.env.PORT ?? 3001);
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? 'promptwars2024';
const MAX_UPLOAD_REELS = 20;

// ── Security Hooks & Headers ──────────────────────────────────────────────────
app.addHook('onRequest', applySecurityHeaders);
app.addHook('onRequest', applyRateLimiter);

// ── CORS ──────────────────────────────────────────────────────────────────────
await app.register(cors, {
  origin: ['http://localhost:5173', 'http://localhost:4173', 'http://localhost:3000'],
  methods: ['GET', 'POST', 'OPTIONS'],
});

const aiProvider = createAIProvider();
const startTime = Date.now();

// ── Hash helper for cache keying ──────────────────────────────────────────────
function hashReels(reelIds: string[]): string {
  return createHash('sha1').update([...reelIds].sort().join(',')).digest('hex').slice(0, 12);
}

// ── GET /api/health ───────────────────────────────────────────────────────────
app.get('/api/health', async () => ({
  status: 'healthy',
  mode: aiProvider ? 'live' : 'demo',
  uptime: Math.floor((Date.now() - startTime) / 1000),
  reelCount: dataStore.getReelCount(),
}));

// ── GET /api/reels ────────────────────────────────────────────────────────────
app.get('/api/reels', async () => ({
  reels: dataStore.getAllReels(),
  count: dataStore.getReelCount(),
}));

// ── GET /api/sample-reels — download sample JSON ──────────────────────────────
app.get('/api/sample-reels', async (_req, reply) => {
  const reels = dataStore.getAllReels();
  return reply
    .header('Content-Disposition', 'attachment; filename="sample-reels.json"')
    .header('Content-Type', 'application/json')
    .send(JSON.stringify(reels, null, 2));
});

// ── GET /api/interests ────────────────────────────────────────────────────────
app.get('/api/interests', async () => ({
  categories: ['AI', 'DSA', 'Java', 'HLD', 'Cybersecurity', 'Cloud', 'Hardware', 'Career', 'Other'],
}));

// ── GET /api/docs — OpenAPI 3.0 Specification ────────────────────────────────
app.get('/api/docs', async () => ({
  openapi: '3.0.0',
  info: {
    title: 'Prompt Wars API — Interest DNA & Recommendation Engine',
    version: '1.0.0',
    description: 'AI-powered reel recommendation engine that extracts underlying interest DNA from short-form video watch history.',
  },
  paths: {
    '/api/health': { get: { summary: 'System Health & AI Mode' } },
    '/api/reels': { get: { summary: 'List all candidate reels' } },
    '/api/recommend': { post: { summary: 'Analyze reel history and generate recommendation' } },
    '/api/recommend/upload': { post: { summary: 'Analyze custom uploaded/captured reel dataset' } },
    '/api/interests': { get: { summary: 'List technical topic categories' } }
  }
}));

// ── Normalize uploaded reels (tolerant parsing) ───────────────────────────────
const UploadedReelSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  caption: z.string().default(''),
  transcript: z.string().default(''),
  category: z.string().default('Other'),
  tags: z.array(z.string()).default([]),
  interaction: z.object({
    watched: z.boolean().default(true),
    completionRate: z.number().min(0).max(1).default(0.8),
    liked: z.boolean().default(false),
    saved: z.boolean().default(false),
    replayed: z.union([z.boolean(), z.number()]).transform(v =>
      typeof v === 'boolean' ? (v ? 1 : 0) : Math.floor(v)
    ).default(0),
  }).default({}),
});

function normalizeReels(raw: unknown[]) {
  return raw.slice(0, MAX_UPLOAD_REELS).map((r, i) => {
    const sanitized = sanitizeReelInput(r as Record<string, any>);
    const parsed = UploadedReelSchema.safeParse(sanitized);
    if (!parsed.success) return null;
    const d = parsed.data;
    // Ensure unique id
    return { ...d, id: d.id || `upload-${i}` };
  }).filter(Boolean) as ReturnType<typeof UploadedReelSchema.parse>[];
}

// ── Core recommendation logic (shared between endpoints) ─────────────────────
async function runRecommendation(
  reels: ReturnType<typeof UploadedReelSchema.parse>[],
  cacheKey: string,
  scenario: string
) {
  // Cache check
  const cached = cache.get(reels.map(r => r.id), cacheKey);
  if (cached) return { ...cached, mode: 'cached' as const };

  // Demo mode
  if (!aiProvider) {
    const fixture = scenario === 'java-trap' ? JAVA_TRAP_FIXTURE : FULL_DEMO_FIXTURE;
    return { ...fixture, mode: 'demo' as const };
  }

  // Live AI
  try {
    const aiOutput = await aiProvider.analyzeReelHistory(reels as any);
    const recommendation = buildFinalRecommendation(
      reels as any, aiOutput.reelAnalyses, aiOutput.interestDNA, aiOutput.candidates, 'live'
    );
    cache.set(reels.map(r => r.id), cacheKey, recommendation);
    return recommendation;
  } catch (err) {
    console.error('[API] AI failed:', (err as Error).message);
    const stale = cache.get(reels.map(r => r.id), cacheKey);
    if (stale) return { ...stale, mode: 'cached' as const };
    const fixture = scenario === 'java-trap' ? JAVA_TRAP_FIXTURE : FULL_DEMO_FIXTURE;
    return { ...fixture, mode: 'demo' as const };
  }
}

// ── POST /api/recommend — standard (by reelIds / scenario) ───────────────────
app.post('/api/recommend', async (request, reply) => {
  const parseResult = RecommendRequestSchema.safeParse(request.body);
  if (!parseResult.success) {
    return reply.code(400).send({ error: 'Invalid request', details: parseResult.error.message });
  }
  const { reelIds, scenario = 'full' } = parseResult.data;
  const allReels = dataStore.getAllReels();
  const reels = reelIds?.length
    ? dataStore.getReelsByIds(reelIds)
    : getScenarioReels(scenario, allReels);

  if (!reels.length) return reply.code(400).send({ error: 'No reels found' });

  const cacheKey = `${scenario}:${hashReels(reels.map(r => r.id))}`;
  return runRecommendation(reels as any, cacheKey, scenario);
});

// ── POST /api/recommend/upload — custom JSON dataset ─────────────────────────
app.post('/api/recommend/upload', async (request, reply) => {
  let body: { reels?: unknown[] };
  try {
    body = request.body as { reels?: unknown[] };
  } catch {
    return reply.code(400).send({ error: 'Invalid JSON body' });
  }

  if (!Array.isArray(body?.reels)) {
    return reply.code(400).send({
      error: 'Your JSON is valid, but the Reel format is missing required fields.',
      hint: 'Expected: { "reels": [ { "id", "title", "interaction": { "completionRate", ... } } ] }',
    });
  }

  const reels = normalizeReels(body.reels);
  if (reels.length === 0) {
    return reply.code(400).send({ error: 'No valid reels found in uploaded data.' });
  }

  const cacheKey = `upload:${hashReels(reels.map(r => r.id))}`;
  const result = await runRecommendation(reels, cacheKey, 'full');
  return { ...result, uploadedCount: reels.length };
});

// ── GET /api/admin/health ─────────────────────────────────────────────────────
app.get('/api/admin/health', async (request, reply) => {
  const pwd = (request.headers.authorization ?? '').replace('Bearer ', '').trim();
  if (pwd !== ADMIN_PASSWORD) return reply.code(401).send({ error: 'Unauthorized' });

  let aiHealth: 'healthy' | 'degraded' | 'unavailable' = 'unavailable';
  let aiModel = 'none';
  if (aiProvider) {
    const t = await aiProvider.testConnection();
    aiHealth = t.healthy ? 'healthy' : 'degraded';
    aiModel = t.model;
  }

  return {
    aiProvider: aiProvider ? 'NvidiaProvider' : 'none',
    aiModel: aiModel || 'z-ai/glm-5.2',
    aiHealth,
    dataSource: 'JsonDataStore',
    cacheStatus: { size: cache.size(), ttlSeconds: cache.ttlSeconds() },
    backendHealth: 'healthy' as const,
    mongodbStatus: 'not-configured' as const,
    uptime: Math.floor((Date.now() - startTime) / 1000),
    weights: { relevance: 0.25, novelty: 0.15, hypePenalty: 0.40, difficultyFit: 0.10 },
  };
});

// ── GET /admin ────────────────────────────────────────────────────────────────
app.get('/admin', async (_req, reply) => {
  try {
    const html = readFileSync(resolve(__dirname, './admin.html'), 'utf-8');
    return reply.type('text/html').send(html);
  } catch {
    return reply.code(404).send('Admin page not found');
  }
});

// ── Start ─────────────────────────────────────────────────────────────────────
await app.listen({ port: PORT, host: '0.0.0.0' });
console.log(`\n🚀 Prompt Wars running at http://localhost:${PORT}`);
console.log(`📊 Mode: ${aiProvider ? 'LIVE AI (GLM-5.2)' : 'DEMO'}`);
console.log(`🔧 Admin: http://localhost:${PORT}/admin\n`);
