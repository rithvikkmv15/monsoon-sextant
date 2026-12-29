// Level definitions: Level 1 is a guided starter stage with calm weather and simple alignment

export const LEVEL_1 = {
  id: 1,
  name: "Level 1: Calm Harbor Approach",
  monsoonIntensity: 0.2,
  targets: [0],
  initialRings: [345, 15, 345], // Close to 0° for a gentle starter puzzle
  initialMirrorAngle: 10,
  guidanceSteps: [
    "1. Align Horizon Mirror to 0° using [Z / C]",
    "2. Rotate Puzzle Rings to the blue marker using [1-3] + [A / D] or drag",
    "3. Press [F] when aligned & clear of shoals to advance!",
  ],
};

export const LEVEL_2 = {
  id: 2,
  name: "Level 2: Dual-Target Monsoon Crossing",
  monsoonIntensity: 0.55,
  targets: [0, 90], // Target A (0°) for Outer/Inner rings, Target B (90°) for Middle ring & Mirror
  initialRings: [330, 60, 30],
  initialMirrorAngle: 70,
  guidanceSteps: [
    "1. Align Horizon Mirror to Star Target (90°) using [Z / C]",
    "2. Align Outer/Inner rings to 0° & Middle ring to 90°",
    "3. Press [F] when aligned & clear of shoals to win!",
  ],
};

export function drawLevelGuidance(ctx, level, isAligned, width, height) {
  const x = width * 0.7 + 20;
  const y = height - 110;

  ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
  ctx.fillRect(x - 10, y - 22, width * 0.3 - 20, 96);
  ctx.strokeStyle = isAligned ? "#22c55e" : "#334155";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x - 10, y - 22, width * 0.3 - 20, 96);

  ctx.fillStyle = "#38bdf8";
  ctx.font = "700 12px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(level.name, x, y - 5);

  ctx.fillStyle = "#cbd5e1";
  ctx.font = "400 11px system-ui, sans-serif";
  level.guidanceSteps.forEach((step, idx) => {
    ctx.fillText(step, x, y + 16 + idx * 18);
  });
}
