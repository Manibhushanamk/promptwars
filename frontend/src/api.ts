import type { Reel, FinalRecommendation, HealthResponse, Scenario } from './types';

const BASE = '/api';

async function fetchJSON<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, options);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
    throw new Error((err as { error: string }).error ?? `HTTP ${res.status}`);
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

export async function analyzeUploadedReels(reels: Reel[]): Promise<FinalRecommendation & { uploadedCount?: number }> {
  return fetchJSON<FinalRecommendation & { uploadedCount?: number }>(`${BASE}/recommend/upload`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reels }),
  });
}

export function downloadSampleJSON(): void {
  const link = document.createElement('a');
  link.href = `${BASE}/sample-reels`;
  link.download = 'sample-reels.json';
  link.click();
}
