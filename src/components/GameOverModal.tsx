"use client";
import React from "react";
import { getLevelName, LEVELS } from "@/game/levelConfig";

export function GameOverModal({ visible, score, elapsedMs, levelIndex, onRestart }: {
  visible: boolean;
  score: number;
  elapsedMs: number;
  levelIndex: number;
  onRestart: () => void;
}) {
  if (!visible) return null;
  const seconds = Math.floor(elapsedMs / 1000);
  const isFinal = levelIndex >= LEVELS.length - 1;
  const nextLevelName = isFinal ? "최종 레벨입니다" : getLevelName(levelIndex + 1);
  return (
    <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}>
      <div style={{ background: "#111", padding: 20, borderRadius: 8, width: 320, textAlign: "center" }}>
        <h2 style={{ marginBottom: 12 }}>게임오버</h2>
        <div style={{ marginBottom: 8 }}>최종 점수: {score}</div>
        <div style={{ marginBottom: 8 }}>진행 시간: {seconds}초</div>
        <div style={{ marginBottom: 8 }}>최종 레벨: {getLevelName(levelIndex)}</div>
        <div style={{ marginBottom: 16 }}>다음 레벨: {nextLevelName}</div>
        <button onClick={onRestart} style={{ padding: "8px 12px", background: "#e11d48", border: 0, borderRadius: 4, color: "#fff", cursor: "pointer" }}>다시 시작</button>
      </div>
    </div>
  );
}


