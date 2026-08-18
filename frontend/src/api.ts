import type { Reel, FinalRecommendation, HealthResponse, Scenario } from './types';

const BASE = '/api';

async function fetchJSON<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, options);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Network error' }));
    throw new Error(err.error ?? `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export async function getHealth(): Promise<HealthResponse> {
  return fetchJSON<HealthResponse>(`${BASE}/health`);
}

export async function getReels(): Promise<{ reels: Reel[]; count: number }> {
  return fetchJSON<{ reels: Reel[]; count: number }>(`${BASE}/reels`);
}

export async function getRecommendation(
  scenario: Scenario,
  reelIds?: string[]
): Promise<FinalRecommendation> {
  return fetchJSON<FinalRecommendation>(`${BASE}/recommend`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ scenario, reelIds }),
  });
}
