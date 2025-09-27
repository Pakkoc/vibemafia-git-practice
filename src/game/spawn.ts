import { LEVELS, nextSpawnDelayMs } from "@/game/levelConfig";
import type { GameState, Meteor } from "@/game/types";

let meteorIdCounter = 1;

export function shouldSpawn(nowMs: number, state: GameState): boolean {
  const level = LEVELS[state.levelIndex];
  const due = state.lastSpawnAtMs + nextSpawnDelayMs(level.averageSpawnIntervalMs);
  return nowMs >= due;
}

export function spawnMeteor(canvasWidth: number, levelIndex: number): Meteor {
  const level = LEVELS[levelIndex];
  const x = Math.random() * (canvasWidth - 48);
  const vy =
    level.speedRangePerFrame.min +
    Math.random() * (level.speedRangePerFrame.max - level.speedRangePerFrame.min);
  return {
    id: meteorIdCounter++,
    x,
    y: -48,
    vy,
    width: 48,
    height: 48,
  };
}


