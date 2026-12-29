// Player character: Navigator moving across hillside terraces and operating sluices

export function createPlayer() {
  return {
    tierIndex: 0, // 0 = Upper, 1 = Mid, 2 = Lower
    x: 220,
    y: 200,
    targetY: 200,
    bobPhase: 0,
  };
}

export function getTierY(tierIndex, height, totalTiers) {
  const horizonHeight = height * 0.15;
  const tierHeight = (height - horizonHeight) / totalTiers;
  return horizonHeight + tierIndex * tierHeight + tierHeight * 0.52;
}

export function updatePlayer(player, dt, height, totalTiers) {
  player.targetY = getTierY(player.tierIndex, height, totalTiers);
  player.y += (player.targetY - player.y) * Math.min(1, dt * 10);
  player.bobPhase += dt * 4;
}

export function drawPlayer(ctx, player) {
  const bob = Math.sin(player.bobPhase) * 2.5;
  const px = player.x;
  const py = player.y + bob;

  // Shadow
  ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
  ctx.beginPath();
  ctx.ellipse(px, player.y + 20, 14, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Oilskin cloak
  ctx.fillStyle = "#d97706";
  ctx.beginPath();
  ctx.moveTo(px - 10, py + 16);
  ctx.lineTo(px + 10, py + 16);
  ctx.lineTo(px + 6, py - 8);
  ctx.lineTo(px - 6, py - 8);
  ctx.closePath();
  ctx.fill();

  // Head / Sou'wester hat
  ctx.fillStyle = "#fde68a";
  ctx.beginPath();
  ctx.arc(px, py - 13, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#92400e";
  ctx.beginPath();
  ctx.ellipse(px, py - 16, 10, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Brass Sextant / Lantern glow
  ctx.fillStyle = "#fbbf24";
  ctx.beginPath();
  ctx.arc(px + 11, py - 2, 3.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(251, 191, 36, 0.22)";
  ctx.beginPath();
  ctx.arc(px + 11, py - 2, 12, 0, Math.PI * 2);
  ctx.fill();
}
