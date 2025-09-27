import type { GameState } from "@/game/types";

export function clampPlayerX(state: GameState, canvasWidth: number): void {
  const maxX = canvasWidth - state.player.width;
  if (state.player.x < 0) state.player.x = 0;
  else if (state.player.x > maxX) state.player.x = maxX;
}

export function makePointerHandlers(state: GameState, canvas: HTMLCanvasElement): {
  onPointerDown: (e: PointerEvent) => void;
  onPointerMove: (e: PointerEvent) => void;
  onPointerUp: (e: PointerEvent) => void;
} {
  // dragging 상태는 현재 로직에서 사용되지 않음

  const toCanvasX = (clientX: number) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width; // CSS 스케일 보정
    let x = (clientX - rect.left) * scaleX;
    if (x < 0) x = 0;
    if (x > canvas.width) x = canvas.width;
    return x;
  };

  const onPointerDown = (e: PointerEvent) => {
    const x = toCanvasX(e.clientX) - state.player.width / 2;
    state.playerTargetX = x; // 목표만 지정, 즉시 순간이동 금지
  };

  const onPointerMove = (e: PointerEvent) => {
    const x = toCanvasX(e.clientX) - state.player.width / 2;
    state.playerTargetX = x; // 계속 목표 갱신
  };

  const onPointerUp = () => {};

  return { onPointerDown, onPointerMove, onPointerUp };
}

export function makeKeyboardHandlers(state: GameState): {
  onKeyDown: (e: KeyboardEvent) => void;
  onKeyUp: (e: KeyboardEvent) => void;
} {
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
      state.inputAxisX = -1;
      state.playerTargetX = null; // 키보드 우선: 포인터 목표 비활성화
    } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
      state.inputAxisX = 1;
      state.playerTargetX = null; // 키보드 우선: 포인터 목표 비활성화
    }
  };
  const onKeyUp = (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
      if (state.inputAxisX < 0) state.inputAxisX = 0;
    } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
      if (state.inputAxisX > 0) state.inputAxisX = 0;
    }
  };
  return { onKeyDown, onKeyUp };
}


