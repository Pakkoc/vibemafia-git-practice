"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { getLevelByElapsedMs } from "@/game/levelConfig";
import { checkCollision } from "@/game/collision";
import { updateMeteors } from "@/game/physics";
import { makePointerHandlers, clampPlayerX, makeKeyboardHandlers } from "@/game/input";
import { shouldSpawn, spawnMeteor } from "@/game/spawn";
import type { GameState } from "@/game/types";

const PORTRAIT = { width: 360, height: 640 } as const;
const LANDSCAPE = { width: 960, height: 540 } as const; // 16:9, 데스크탑에 적합

export function GameCanvas({ onGameOver, onHudUpdate, children }: { onGameOver: (state: GameState) => void; onHudUpdate: (hud: { score: number; elapsedMs: number; levelIndex: number }) => void; children?: React.ReactNode }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [, setHudState] = useState({ score: 0, elapsedMs: 0, levelIndex: 0 });
  const [scale, setScale] = useState(1);
  const [base, setBase] = useState<{ width: number; height: number }>(PORTRAIT);

  const gameRef = useRef<GameState | null>(null);
  const imagesRef = useRef<{ luffy?: HTMLImageElement; akainu?: HTMLImageElement }>({});
  const rafRef = useRef<number | null>(null);

  // 초기화
  const init = useCallback(() => {
    const playerWidth = 56;
    const playerHeight = 56;
    const state: GameState = {
      running: true,
      gameOver: false,
      score: 0,
      elapsedMs: 0,
      levelIndex: 0,
      player: { x: (base.width - playerWidth) / 2, y: base.height - playerHeight - 16, width: playerWidth, height: playerHeight },
      meteors: [],
      lastSpawnAtMs: 0,
      playerTargetX: null,
      inputAxisX: 0,
    };
    gameRef.current = state;
    setHudState({ score: 0, elapsedMs: 0, levelIndex: 0 });
  }, [base.width, base.height]);

  // 이미지 프리로드
  useEffect(() => {
    const luffy = new window.Image();
    const akainu = new window.Image();
    luffy.src = "/luffy.png";
    akainu.src = "/akainu.png";
    imagesRef.current.luffy = luffy;
    imagesRef.current.akainu = akainu;
  }, []);

  // 뷰포트 스케일 업데이트
  useEffect(() => {
    const update = () => {
      const vv = window.visualViewport;
      const vw = vv?.width ?? window.innerWidth;
      const vh = vv?.height ?? window.innerHeight;
      // 뷰포트 비율에 따라 게임 기준 해상도 선택
      const aspect = vw / vh;
      const target = aspect >= 0.9 ? LANDSCAPE : PORTRAIT;
      setBase((prev) => (prev.width === target.width && prev.height === target.height ? prev : target));
      const s = Math.min(vw / target.width, vh / target.height);
      setScale(s);
    };
    update();
    window.addEventListener("resize", update);
    window.visualViewport?.addEventListener("resize", update);
    return () => {
      window.removeEventListener("resize", update);
      window.visualViewport?.removeEventListener("resize", update);
    };
  }, []);

  // 루프
  useEffect(() => {
    init();
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;

    const state = gameRef.current!;

    const { onPointerDown, onPointerMove, onPointerUp } = makePointerHandlers(state, canvas);
    const { onKeyDown, onKeyUp } = makeKeyboardHandlers(state);
    canvas.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    canvas.addEventListener("touchstart", (e) => e.preventDefault(), { passive: false });
    canvas.addEventListener("touchmove", (e) => e.preventDefault(), { passive: false });

    let lastMs = performance.now();

    const loop = (now: number) => {
      rafRef.current = requestAnimationFrame(loop);
      if (!gameRef.current) return;
      const s = gameRef.current;
      if (!s.running) return;

      const dt = now - lastMs;
      lastMs = now;
      s.elapsedMs += dt;

      // 레벨 갱신(시간 기준)
      s.levelIndex = getLevelByElapsedMs(s.elapsedMs);

      // 스폰
      if (shouldSpawn(now, s)) {
        s.meteors.push(spawnMeteor(base.width, s.levelIndex));
        s.lastSpawnAtMs = now;
      }

      // 물리 업데이트
      updateMeteors(s, base.height);

      // 입력 처리: 키보드가 있으면 키보드 우선, 없으면 마우스 목표 추적
      const baseSpeed = 7; // px/frame 기준
      if (s.inputAxisX !== 0) {
        s.player.x += s.inputAxisX * baseSpeed;
      } else if (s.playerTargetX != null) {
        const target = Math.max(0, Math.min(base.width - s.player.width, s.playerTargetX));
        const dir = Math.sign(target - s.player.x);
        const step = baseSpeed * (s.levelIndex >= 4 ? 1.1 : 1); // 고레벨 약간 가속
        if (Math.abs(target - s.player.x) <= step) {
          s.player.x = target; // 도달
        } else {
          s.player.x += dir * step;
        }
      }
      // 경계 클램프
      clampPlayerX(s, base.width);

      // 충돌 체크
      if (checkCollision(s)) {
        s.running = false;
        s.gameOver = true;
        cancelAnimationFrame(rafRef.current!);
        setHudState({ score: s.score, elapsedMs: s.elapsedMs, levelIndex: s.levelIndex });
        onGameOver(s);
        return;
      }

      // 렌더
      ctx.clearRect(0, 0, base.width, base.height);
      // 배경
      ctx.fillStyle = "#0b1220";
      ctx.fillRect(0, 0, base.width, base.height);

      // 불주먹
      for (const m of s.meteors) {
        const img = imagesRef.current.akainu;
        if (img && img.complete) {
          ctx.drawImage(img, m.x, m.y, m.width, m.height);
        } else {
          ctx.fillStyle = "#f97316";
          ctx.fillRect(m.x, m.y, m.width, m.height);
        }
      }

      // 루피
      const p = s.player;
      const luffy = imagesRef.current.luffy;
      if (luffy && luffy.complete) {
        ctx.drawImage(luffy, p.x, p.y, p.width, p.height);
      } else {
        ctx.fillStyle = "#22d3ee";
        ctx.fillRect(p.x, p.y, p.width, p.height);
      }

      // HUD 상태 반영
      const hud = { score: s.score, elapsedMs: s.elapsedMs, levelIndex: s.levelIndex };
      setHudState(hud);
      onHudUpdate(hud);
    };

    rafRef.current = requestAnimationFrame(loop);

    const onBlur = () => {
      if (!gameRef.current) return;
      gameRef.current.running = false;
    };
    const onFocus = () => {
      if (!gameRef.current || gameRef.current.gameOver) return;
      gameRef.current.running = true;
      lastMs = performance.now();
      rafRef.current = requestAnimationFrame(loop);
    };
    window.addEventListener("blur", onBlur);
    window.addEventListener("focus", onFocus);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("focus", onFocus);
    };
  }, [base.width, base.height, init, onGameOver, onHudUpdate]);

  return (
    <div
      style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        width: base.width * scale,
        height: base.height * scale,
        transform: `translate(-50%, -50%)`,
        touchAction: "none",
        willChange: "transform",
      }}
    >
      <div
        style={{
          width: base.width,
          height: base.height,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
          position: "relative",
          imageRendering: "auto",
        }}
      >
        <canvas ref={canvasRef} width={base.width} height={base.height} style={{ display: "block", width: base.width, height: base.height }} />
        <div style={{ position: "absolute", inset: 0 }}>{children}</div>
      </div>
    </div>
  );
}


