import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';

// ── XSS & Input Sanitization ──────────────────────────────────────────────────
export function sanitizeString(input: string): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/[<>]/g, '')
    .trim();
}

export function sanitizeReelInput<T extends Record<string, any>>(obj: T): T {
  if (!obj || typeof obj !== 'object') return obj;
  const sanitized: Record<string, any> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (typeof value === 'string') {
      sanitized[key] = sanitizeString(value);
    } else if (Array.isArray(value)) {
      sanitized[key] = value.map(v => typeof v === 'string' ? sanitizeString(v) : v);
    } else if (typeof value === 'object' && value !== null) {
      sanitized[key] = sanitizeReelInput(value);
    } else {
      sanitized[key] = value;
    }
  }
  return sanitized as T;
}

// ── Rate Limiting (Sliding Window Memory Store) ──────────────────────────────
const requestCounts = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 120; // 120 reqs / min

export function applyRateLimiter(req: FastifyRequest, reply: FastifyReply, done: (err?: Error) => void) {
  const ip = req.ip || req.socket.remoteAddress || '127.0.0.1';
  const now = Date.now();
  const record = requestCounts.get(ip);

  if (!record || now > record.resetTime) {
    requestCounts.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW_MS });
    return done();
  }

  if (record.count >= MAX_REQUESTS_PER_WINDOW) {
    reply.header('Retry-After', Math.ceil((record.resetTime - now) / 1000));
    reply.status(429).send({
      error: 'Too Many Requests',
      message: 'Rate limit exceeded. Please try again in 60 seconds.',
    });
    return;
  }

  record.count++;
  done();
}

// ── Security HTTP Response Headers ──────────────────────────────────────────
export function applySecurityHeaders(_req: FastifyRequest, reply: FastifyReply, done: () => void) {
  reply.header('X-Content-Type-Options', 'nosniff');
  reply.header('X-Frame-Options', 'DENY');
  reply.header('X-XSS-Protection', '1; mode=block');
  reply.header('Referrer-Policy', 'strict-origin-when-cross-origin');
  reply.header('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  reply.header(
    'Content-Security-Policy',
    "default-src 'self'; frame-src 'self' https://www.youtube.com https://youtube.com; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:;"
  );
  done();
}
