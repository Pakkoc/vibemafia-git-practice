"use client";
import React from "react";
import { getLevelName } from "@/game/levelConfig";

export function HUD({ score, elapsedMs, levelIndex }: { score: number; elapsedMs: number; levelIndex: number }) {
  const seconds = Math.floor(elapsedMs / 1000);
  return (
    <div style={{ color: "#fff", fontSize: 14, textShadow: "0 1px 2px rgba(0,0,0,0.8)" }}>
      <div>점수: {score}</div>
      <div>시간: {seconds}초</div>
      <div>레벨: {getLevelName(levelIndex)}</div>
    </div>
  );
}


