import type { GameState } from "@/game/types";

function aabb(ax: number, ay: number, aw: number, ah: number, bx: number, by: number, bw: number, bh: number): boolean {
  const acx = ax + aw / 2;
  const acy = ay + ah / 2;
  const bcx = bx + bw / 2;
  const bcy = by + bh / 2;
  return Math.abs(acx - bcx) < (aw + bw) / 2 && Math.abs(acy - bcy) < (ah + bh) / 2;
}

export function checkCollision(state: GameState): boolean {
  const p = state.player;
  for (const m of state.meteors) {
    if (aabb(p.x, p.y, p.width, p.height, m.x, m.y, m.width, m.height)) {
      return true;
    }
  }
  return false;
}


