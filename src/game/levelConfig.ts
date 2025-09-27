export type LevelConfig = {
  name: string;
  averageSpawnIntervalMs: number;
  speedRangePerFrame: { min: number; max: number };
  levelUpAfterSec: number | null;
};

export const LEVELS: LevelConfig[] = [
  { name: "일반인", averageSpawnIntervalMs: 900, speedRangePerFrame: { min: 3, max: 5 }, levelUpAfterSec: 20 },
  { name: "해군 신병", averageSpawnIntervalMs: 800, speedRangePerFrame: { min: 4, max: 6 }, levelUpAfterSec: 20 },
  { name: "해적단 선원", averageSpawnIntervalMs: 700, speedRangePerFrame: { min: 5, max: 7 }, levelUpAfterSec: 25 },
  { name: "부선장", averageSpawnIntervalMs: 600, speedRangePerFrame: { min: 6, max: 9 }, levelUpAfterSec: 25 },
  { name: "선장", averageSpawnIntervalMs: 520, speedRangePerFrame: { min: 7, max: 10 }, levelUpAfterSec: 30 },
  { name: "사황 도전자", averageSpawnIntervalMs: 450, speedRangePerFrame: { min: 8, max: 12 }, levelUpAfterSec: 35 },
  { name: "사황", averageSpawnIntervalMs: 380, speedRangePerFrame: { min: 10, max: 14 }, levelUpAfterSec: 40 },
  { name: "해적왕(최종)", averageSpawnIntervalMs: 320, speedRangePerFrame: { min: 12, max: 16 }, levelUpAfterSec: null },
];

export function getLevelName(index: number): string {
  return LEVELS[Math.min(Math.max(index, 0), LEVELS.length - 1)].name;
}

export function isFinalLevel(index: number): boolean {
  return Math.min(Math.max(index, 0), LEVELS.length - 1) === LEVELS.length - 1;
}

export function getLevelByElapsedMs(elapsedMs: number): number {
  let accSec = 0;
  for (let i = 0; i < LEVELS.length; i++) {
    const step = LEVELS[i];
    if (step.levelUpAfterSec == null) {
      return i;
    }
    accSec += step.levelUpAfterSec;
    if (elapsedMs / 1000 < accSec) {
      return i;
    }
  }
  return LEVELS.length - 1;
}

export function nextSpawnDelayMs(avgMs: number): number {
  // ±15% 가중 무작위
  const jitter = avgMs * 0.15;
  return Math.floor(avgMs + (Math.random() * 2 - 1) * jitter);
}


