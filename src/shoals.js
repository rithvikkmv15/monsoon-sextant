// Moving Shoals System: patrolling sea-lane obstacles along the horizon

export function createShoals() {
  return [
    { x: 220, width: 68, speed: 55, dir: 1 },
    { x: 640, width: 84, speed: 42, dir: -1 },
    { x: 980, width: 60, speed: 65, dir: 1 },
  ];
}

export function updateShoals(shoals, dt, width, monsoonIntensity) {
  const speedScale = 0.8 + monsoonIntensity * 0.7;
  for (const shoal of shoals) {
    shoal.x += shoal.speed * shoal.dir * speedScale * dt;
    if (shoal.x + shoal.width < 0) {
      shoal.x = width;
    } else if (shoal.x > width) {
      shoal.x = -shoal.width;
    }
  }
}

export function drawShoals(ctx, shoals, height) {
  const horizonHeight = height * 0.15;
  const seaTop = horizonHeight - 22;

  for (const shoal of shoals) {
    // Dark rocky/sandbar silhouette
    ctx.fillStyle = "#475569";
    ctx.beginPath();
    ctx.moveTo(shoal.x, horizonHeight);
    ctx.lineTo(shoal.x + shoal.width * 0.2, seaTop + 6);
    ctx.lineTo(shoal.x + shoal.width * 0.55, seaTop + 3);
    ctx.lineTo(shoal.x + shoal.width * 0.85, seaTop + 8);
    ctx.lineTo(shoal.x + shoal.width, horizonHeight);
    ctx.closePath();
    ctx.fill();

    // White-water foam crest
    ctx.strokeStyle = "rgba(226, 232, 240, 0.75)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(shoal.x + 6, seaTop + 7);
    ctx.lineTo(shoal.x + shoal.width - 6, seaTop + 7);
    ctx.stroke();
  }
}

export function isShoalBlockingCenter(shoals, width) {
  const centerX = width * 0.5;
  return shoals.some(
    (s) => centerX >= s.x - 16 && centerX <= s.x + s.width + 16
  );
}
