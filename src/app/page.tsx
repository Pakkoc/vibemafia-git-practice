"use client";
import React, { useCallback, useState } from "react";
import { HUD } from "@/components/HUD";
import { GameOverModal } from "@/components/GameOverModal";
import { GameCanvas } from "@/components/GameCanvas";
import type { GameState } from "@/game/types";

export default function Home() {
  const [hud, setHud] = useState({ score: 0, elapsedMs: 0, levelIndex: 0 });
  const [gameOverData, setGameOverData] = useState<GameState | null>(null);
  const [restartKey, setRestartKey] = useState(0);

  const handleGameOver = useCallback((s: GameState) => {
    setHud({ score: s.score, elapsedMs: s.elapsedMs, levelIndex: s.levelIndex });
    setGameOverData({ ...s });
  }, []);

  const handleRestart = useCallback(() => {
    setGameOverData(null);
    setHud({ score: 0, elapsedMs: 0, levelIndex: 0 });
    setRestartKey((k) => k + 1);
  }, []);

  return (
    <div style={{ position: "fixed", inset: 0, background: "linear-gradient(180deg,#67b7ff,#2563eb)" }}>
      <div style={{ position: "absolute", top: 12, left: "50%", transform: "translateX(-50%)", color: "#ffd166", fontWeight: 800, fontSize: 22, textShadow: "0 1px 2px rgba(0,0,0,.6)", zIndex: 50, pointerEvents: "none" }}>루피 vs 아카이누</div>
      <GameCanvas key={restartKey} onGameOver={handleGameOver} onHudUpdate={setHud}>
        <div style={{ position: "absolute", top: 6, left: 6, right: 6, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <HUD score={hud.score} elapsedMs={hud.elapsedMs} levelIndex={hud.levelIndex} />
          <div style={{ color: "#cbd5e1", fontSize: 12 }}>PC: 마우스/← →, 모바일: 터치 슬라이드</div>
        </div>
        <GameOverModal
          visible={!!gameOverData}
          score={hud.score}
          elapsedMs={hud.elapsedMs}
          levelIndex={hud.levelIndex}
          onRestart={handleRestart}
        />
      </GameCanvas>
    </div>
  );
}
