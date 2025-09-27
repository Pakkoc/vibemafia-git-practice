import type { GameState } from "@/game/types";

export function updateMeteors(state: GameState, canvasHeight: number): void {
  // 위치 업데이트 및 바닥 통과 체크
  const remaining = [] as typeof state.meteors;
  for (const m of state.meteors) {
    m.y += m.vy;
    if (m.y > canvasHeight) {
      // 회피 성공
      state.score += 10;
      continue;
    }
    remaining.push(m);
  }
  state.meteors = remaining;
}


