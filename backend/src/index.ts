import { config as dotenvConfig } from 'dotenv';
import { resolve as resolvePath } from 'path';
// Load .env from monorepo root (one level up from backend/)
dotenvConfig({ path: resolvePath(process.cwd(), '../.env') });
dotenvConfig({ path: resolvePath(process.cwd(), '.env') }); // fallback

import Fastify from 'fastify';
import cors from '@fastify/cors';
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { createAIProvider } from './aiProvider.js';
import { dataStore, getScenarioReels } from './dataStore.js';
import { buildFinalRecommendation } from './scorer.js';
import { cache, JAVA_TRAP_FIXTURE, FULL_DEMO_FIXTURE } from './cache.js';
import { RecommendRequestSchema } from './schemas.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

const app = Fastify({ logger: { level: 'info' } });
const PORT = Number(process.env.PORT ?? 3001);
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? 'promptwars2024';

// ── CORS ──────────────────────────────────────────────────────────────────────
await app.register(cors, {
  origin: [
    'http://localhost:5173',
    'http://localhost:4173',
    'http://localhost:3000',
  ],
  methods: ['GET', 'POST', 'OPTIONS'],
});

// ── AI Provider (may be null in demo mode) ────────────────────────────────────
const aiProvider = createAIProvider();
const startTime = Date.now();

// ── GET /api/health ────────────────────────────────────────────────────────────
app.get('/api/health', async () => ({
  status: 'healthy',
  mode: aiProvider ? 'live' : 'demo',
  uptime: Math.floor((Date.now() - startTime) / 1000),
  reelCount: dataStore.getReelCount(),
}));

// ── GET /api/reels ─────────────────────────────────────────────────────────────
app.get('/api/reels', async () => ({
  reels: dataStore.getAllReels(),
  count: dataStore.getReelCount(),
}));

// ── GET /api/interests ─────────────────────────────────────────────────────────
app.get('/api/interests', async () => {
  const categories = ['AI', 'DSA', 'Java', 'HLD', 'Cybersecurity', 'Cloud', 'Hardware', 'Career', 'Other'];
  return { categories };
});

// ── POST /api/recommend ────────────────────────────────────────────────────────
app.post('/api/recommend', async (request, reply) => {
  const parseResult = RecommendRequestSchema.safeParse(request.body);
  if (!parseResult.success) {
    return reply.code(400).send({ error: 'Invalid request', details: parseResult.error.message });
  }

  const { reelIds, scenario = 'full' } = parseResult.data;

  const allReels = dataStore.getAllReels();
  const reels = reelIds && reelIds.length > 0
    ? dataStore.getReelsByIds(reelIds)
    : getScenarioReels(scenario, allReels);

  if (reels.length === 0) {
    return reply.code(400).send({ error: 'No reels found for the given selection' });
  }

  const reelIdList = reels.map(r => r.id);

  // Check cache first
  const cached = cache.get(reelIdList, scenario);
  if (cached) {
    return { ...cached, mode: 'cached' };
  }

  // Demo mode if no AI provider
  if (!aiProvider) {
    const fixture = scenario === 'java-trap' ? JAVA_TRAP_FIXTURE : FULL_DEMO_FIXTURE;
    return { ...fixture, mode: 'demo' };
  }

  // Live AI mode
  try {
    const aiOutput = await aiProvider.analyzeReelHistory(reels);
    const recommendation = buildFinalRecommendation(
      reels,
      aiOutput.reelAnalyses,
      aiOutput.interestDNA,
      aiOutput.candidates,
      'live'
    );

    cache.set(reelIdList, scenario, recommendation);
    return recommendation;
  } catch (aiError) {
    console.error('[API] AI failed:', aiError);

    // Try cached (stale)
    const stale = cache.get(reelIdList, scenario);
    if (stale) return { ...stale, mode: 'cached' };

    // Fallback to fixture
    const fixture = scenario === 'java-trap' ? JAVA_TRAP_FIXTURE : FULL_DEMO_FIXTURE;
    return { ...fixture, mode: 'demo' };
  }
});

// ── GET /api/admin/health ──────────────────────────────────────────────────────
app.get('/api/admin/health', async (request, reply) => {
  const authHeader = request.headers.authorization ?? '';
  const password = authHeader.replace('Bearer ', '').trim();
  if (password !== ADMIN_PASSWORD) {
    return reply.code(401).send({ error: 'Unauthorized' });
  }

  let aiHealth: 'healthy' | 'degraded' | 'unavailable' = 'unavailable';
  let aiModel = 'none';

  if (aiProvider) {
    const test = await aiProvider.testConnection();
    aiHealth = test.healthy ? 'healthy' : 'degraded';
    aiModel = test.model;
  }

  return {
    aiProvider: aiProvider ? 'NvidiaProvider' : 'none',
    aiModel: aiModel || 'none',
    aiHealth,
    dataSource: 'JsonDataStore',
    cacheStatus: {
      size: cache.size(),
      ttlSeconds: cache.ttlSeconds(),
    },
    backendHealth: 'healthy' as const,
    mongodbStatus: 'not-configured' as const,
    uptime: Math.floor((Date.now() - startTime) / 1000),
    weights: {
      relevance: 0.25,
      novelty: 0.15,
      hypePenalty: 0.40,
      difficultyFit: 0.10,
    },
  };
});

// ── GET /admin ─────────────────────────────────────────────────────────────────
app.get('/admin', async (_request, reply) => {
  const htmlPath = resolve(__dirname, './admin.html');
  try {
    const html = readFileSync(htmlPath, 'utf-8');
    return reply.type('text/html').send(html);
  } catch {
    return reply.code(404).send('Admin page not found');
  }
});

// ── Start ─────────────────────────────────────────────────────────────────────
await app.listen({ port: PORT, host: '0.0.0.0' });
console.log(`\n🚀 Prompt Wars backend running on http://localhost:${PORT}`);
console.log(`📊 Mode: ${aiProvider ? 'LIVE AI' : 'DEMO (no NVIDIA_API_KEY)'}`);
console.log(`🔧 Admin:  http://localhost:${PORT}/admin`);

