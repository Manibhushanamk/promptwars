import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createAIProvider } from '../backend/src/aiProvider.js';
import { dataStore, getScenarioReels } from '../backend/src/dataStore.js';
import { buildFinalRecommendation } from '../backend/src/scorer.js';
import { cache, JAVA_TRAP_FIXTURE, FULL_DEMO_FIXTURE } from '../backend/src/cache.js';
import { RecommendRequestSchema } from '../backend/src/schemas.js';

const aiProvider = createAIProvider();

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Security HTTP Response Headers
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');

  // CORS Headers
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  const url = req.url || '';

  // GET /api/health
  if (url.includes('/api/health')) {
    return res.status(200).json({
      status: 'healthy',
      mode: aiProvider ? 'live' : 'demo',
      uptime: process.uptime(),
      reelCount: dataStore.getReelCount(),
    });
  }

  // GET /api/interests
  if (url.includes('/api/interests')) {
    return res.status(200).json({
      categories: ['AI', 'DSA', 'Java', 'HLD', 'Cybersecurity', 'Cloud', 'Hardware', 'Career', 'Other'],
    });
  }

  // GET /api/docs — OpenAPI 3.0 Specification
  if (url.includes('/api/docs')) {
    return res.status(200).json({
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
    });
  }

  // GET /api/reels
  if (url.includes('/api/reels')) {
    return res.status(200).json({
      reels: dataStore.getAllReels(),
      count: dataStore.getReelCount(),
    });
  }

  // GET /api/sample-reels
  if (url.includes('/api/sample-reels')) {
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename="sample-reels.json"');
    return res.status(200).json(dataStore.getAllReels());
  }

  // POST /api/recommend
  if (url.includes('/api/recommend/upload') && req.method === 'POST') {
    const body = req.body || {};
    const reels = Array.isArray(body.reels) ? body.reels : [];
    if (!reels.length) {
      return res.status(400).json({ error: 'No valid reels provided in upload' });
    }
    const fixture = FULL_DEMO_FIXTURE;
    return res.status(200).json({ ...fixture, mode: 'demo', uploadedCount: reels.length });
  }

  if (url.includes('/api/recommend') && req.method === 'POST') {
    const parseResult = RecommendRequestSchema.safeParse(req.body);
    const scenario = parseResult.success ? parseResult.data.scenario : 'full';
    const fixture = scenario === 'java-trap' ? JAVA_TRAP_FIXTURE : FULL_DEMO_FIXTURE;

    if (aiProvider) {
      try {
        const allReels = dataStore.getAllReels();
        const reels = getScenarioReels(scenario, allReels);
        const aiOutput = await aiProvider.analyzeReelHistory(reels as any);
        const recommendation = buildFinalRecommendation(
          reels as any, aiOutput.reelAnalyses, aiOutput.interestDNA, aiOutput.candidates, 'live'
        );
        return res.status(200).json(recommendation);
      } catch {
        return res.status(200).json({ ...fixture, mode: 'demo' });
      }
    }

    return res.status(200).json({ ...fixture, mode: 'demo' });
  }

  return res.status(404).json({ error: 'Endpoint not found' });
}
