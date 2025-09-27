export type Player = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type Meteor = {
  id: number;
  x: number;
  y: number;
  vy: number;
  width: number;
  height: number;
};

export type GameState = {
  running: boolean;
  gameOver: boolean;
  score: number;
  elapsedMs: number;
  levelIndex: number;
  player: Player;
  meteors: Meteor[];
  lastSpawnAtMs: number;
  // 입력 상태
  playerTargetX: number | null;
  inputAxisX: number; // -1..1, 키보드 좌우 입력
};


