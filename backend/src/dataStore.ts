import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import type { Reel } from './schemas.js';
import { ReelSchema } from './schemas.js';
import { z } from 'zod';
import defaultReelsData from '../../data/reels.json' assert { type: 'json' };

const __dirname = dirname(fileURLToPath(import.meta.url));

// ── JSON Data Store ───────────────────────────────────────────────────────────
export class JsonDataStore {
  private reels: Reel[] = [];
  private loaded = false;

  load(): void {
    if (this.loaded) return;
    try {
      const dataPath = resolve(__dirname, '../../data/reels.json');
      const raw = readFileSync(dataPath, 'utf-8');
      const parsed = JSON.parse(raw);
      this.reels = z.array(ReelSchema).parse(parsed);
      this.loaded = true;
    } catch (e) {
      // Fallback to imported JSON module if fs path differs in serverless lambdas
      try {
        this.reels = z.array(ReelSchema).parse(defaultReelsData);
      } catch (err) {
        console.error('[DataStore] Failed to load reels:', err);
        this.reels = [];
      }
      this.loaded = true;
    }
  }

  getAllReels(): Reel[] {
    this.load();
    return this.reels;
  }

  getReelsByIds(ids: string[]): Reel[] {
    this.load();
    return this.reels.filter(r => ids.includes(r.id));
  }

  getReelCount(): number {
    this.load();
    return this.reels.length;
  }
}

export const dataStore = new JsonDataStore();

// ── Scenario presets ──────────────────────────────────────────────────────────
export function getScenarioReels(
  scenario: string,
  allReels: Reel[]
): Reel[] {
  const byId = (ids: string[]) => allReels.filter(r => ids.includes(r.id));

  switch (scenario) {
    case 'java-trap':
      return byId(['r001', 'r002', 'r003', 'r008']); // Java meme, SWE lifestyle, interview, laptop
    case 'ai-hype':
      return byId(['r007', 'r006', 'r009']); // AI hype, ML, GPU
    case 'mixed':
      return byId(['r001', 'r006', 'r010', 'r012']); // Java, ML, cybersec, cat
    default:
      return allReels; // full dataset
  }
}
