// HUD and Feedback System: Score, Timer, Puzzle Progress, Water Level, and Alignment Status

import { checkMirrorAlignment, checkSextantAlignment } from "./puzzle.js";
import { isShoalBlockingCenter } from "./shoals.js";

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function countAlignedRings(game) {
  let count = 0;
  game.puzzleRings.forEach((angle, idx) => {
    const target =
      game.targets.length > 1 && idx === 1 ? game.targets[1] : game.targets[0];
    const diff = Math.abs(((angle - target + 540) % 360) - 180);
    if (diff <= 12) count++;
  });
  return count;
}

export function drawHUD(ctx, game, width) {
  const avgWater =
    game.terraces.reduce((sum, t) => sum + t.water, 0) / game.terraces.length;
  const alignedRings = countAlignedRings(game);
  const mirrorOk = checkMirrorAlignment(game);
  const fullAligned = checkSextantAlignment(game);
  const shoalBlocked = isShoalBlockingCenter(game.shoals, width);

  // Top-left HUD bar: Score, Timer, Morale, Water Level
  ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
  ctx.fillRect(12, 10, 560, 34);
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 1;
  ctx.strokeRect(12, 10, 560, 34);

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "600 13px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(
    `Score: ${game.score}  |  Time: ${formatTime(game.elapsedTime)}  |  Morale: ${Math.round(game.morale)}%  |  Avg Water: ${Math.round(avgWater * 100)}%`,
    22,
    32
  );

  // Top-right HUD bar: Puzzle Progress & Alignment Status
  ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
  ctx.fillRect(width - 420, 10, 408, 34);
  ctx.strokeStyle = fullAligned ? "#22c55e" : "#334155";
  ctx.strokeRect(width - 420, 10, 408, 34);

  const statusText = shoalBlocked
    ? "⚠ SHOAL IN LANE"
    : fullAligned
    ? "ALIGNED — PRESS [F]"
    : "MISALIGNED";
  ctx.fillStyle = shoalBlocked
    ? "#f87171"
    : fullAligned
    ? "#4ade80"
    : "#fbbf24";
  ctx.textAlign = "right";
  ctx.fillText(
    `Lvl ${game.level.id}/2  |  Rings: ${alignedRings}/3  |  Mirror: ${mirrorOk ? "OK" : "..."}  |  ${statusText}`,
    width - 22,
    32
  );
}
