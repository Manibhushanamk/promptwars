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

/**
 * YouTube Shorts & Web URL Helper
 * Parses YouTube Shorts URLs, YouTube video URLs, or text links into valid Reel signal items.
 */
export function parseYouTubeShortsLink(inputUrl: string, customTitle?: string, category: string = 'AI'): Reel {
  let videoId = 'shorts-' + Math.random().toString(36).slice(2, 8);
  
  // Extract YouTube Shorts or YouTube video ID if available
  const shortsMatch = inputUrl.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]+)/i);
  const watchMatch = inputUrl.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]+)/i);
  
  if (shortsMatch && shortsMatch[1]) {
    videoId = `yt-${shortsMatch[1]}`;
  } else if (watchMatch && watchMatch[1]) {
    videoId = `yt-${watchMatch[1]}`;
  }

  const titleClean = customTitle?.trim() || `YouTube Short [${videoId}]`;

  return {
    id: videoId,
    title: titleClean,
    caption: `Imported from YouTube Shorts: ${inputUrl}`,
    transcript: `Short form YouTube content analyzed for interest DNA mapping: ${titleClean}`,
    category: (category as any) || 'AI',
    tags: ['youtube', 'shorts', category.toLowerCase(), 'short-form'],
    interaction: {
      watched: true,
      completionRate: 0.9,
      liked: true,
      saved: false,
      replayed: 1,
    },
  };
}
