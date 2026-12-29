// Monsoon environment rendering: sea background, rain, paddy terraces, and water channels

const RAIN_DROPS = Array.from({ length: 90 }, () => ({
  x: Math.random() * 1280,
  y: Math.random() * 720,
  len: 12 + Math.random() * 14,
  speed: 420 + Math.random() * 260,
}));

export function updateEnvironment(dt, monsoonIntensity) {
  const windDrift = 90 * monsoonIntensity;
  for (const drop of RAIN_DROPS) {
    drop.y += drop.speed * (0.6 + monsoonIntensity * 0.6) * dt;
    drop.x -= windDrift * dt;
    if (drop.y > 720) {
      drop.y = -20;
      drop.x = Math.random() * 1280;
    }
    if (drop.x < 0) {
      drop.x += 1280;
    }
  }
}

export function drawEnvironment(ctx, game, width, height) {
  const horizonHeight = height * 0.15;
  const paddyWidth = width * 0.7;

  // 1. Monsoon Sky & Distant Sea Background
  const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonHeight);
  skyGrad.addColorStop(0, "#0d1b2a");
  skyGrad.addColorStop(1, "#1b3a4b");
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, horizonHeight);

  // Distant sea strip along the horizon
  ctx.fillStyle = "#123244";
  ctx.fillRect(0, horizonHeight - 22, width, 22);
  ctx.strokeStyle = "#3a6b82";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, horizonHeight - 22);
  ctx.lineTo(width, horizonHeight - 22);
  ctx.stroke();

  // 2. Hillside Paddy Terraces (Left/Center 70%)
  const hillsideGrad = ctx.createLinearGradient(0, horizonHeight, 0, height);
  hillsideGrad.addColorStop(0, "#152b22");
  hillsideGrad.addColorStop(1, "#0e1e1a");
  ctx.fillStyle = hillsideGrad;
  ctx.fillRect(0, horizonHeight, paddyWidth, height - horizonHeight);

  const terraceAreaH = height - horizonHeight;
  const tierHeight = terraceAreaH / game.terraces.length;

  game.terraces.forEach((terrace, index) => {
    const y = horizonHeight + index * tierHeight;
    const padX = 48 + index * 18;
    const boxW = paddyWidth - padX * 2;
    const boxH = tierHeight - 36;
    const boxY = y + 18;

    // Earthen bund (retaining wall) — flashes amber/red when overflowing
    const isOverflowing = terrace.water >= 0.92;
    ctx.fillStyle = isOverflowing ? "#991b1b" : "#2b241d";
    ctx.fillRect(padX - 6, boxY - 6, boxW + 12, boxH + 12);

    // Paddy field water/crop fill based on water level
    const waterAlpha = 0.25 + terrace.water * 0.55;
    ctx.fillStyle = isOverflowing
      ? `rgba(220, 38, 38, 0.45)`
      : `rgba(34, 118, 128, ${waterAlpha.toFixed(2)})`;
    ctx.fillRect(padX, boxY, boxW, boxH);

    // Subtle paddy rows
    ctx.strokeStyle = "rgba(86, 163, 108, 0.25)";
    ctx.lineWidth = 2;
    for (let ry = boxY + 18; ry < boxY + boxH - 10; ry += 18) {
      ctx.beginPath();
      ctx.moveTo(padX + 12, ry);
      ctx.lineTo(padX + boxW - 12, ry);
      ctx.stroke();
    }

    // Terrace label & water percentage
    ctx.fillStyle = isOverflowing ? "#fca5a5" : "#cbd5e1";
    ctx.font = "600 13px system-ui, sans-serif";
    ctx.textAlign = "left";
    const statusTag = isOverflowing ? "  [OVERFLOW HAZARD!]" : "";
    ctx.fillText(
      `${terrace.name} — Water: ${Math.round(terrace.water * 100)}%${statusTag}`,
      padX + 12,
      boxY + 20
    );

    // 3. Water channel and sluice on each terrace
    const channelX = paddyWidth * 0.5 - 14;
    const channelY = index < game.terraces.length - 1
      ? boxY + boxH + 6
      : boxY + boxH - 12;
    const channelH = 24;

    ctx.fillStyle = "#1e293b";
    ctx.fillRect(channelX, channelY, 28, channelH);

    if (terrace.sluiceOpen) {
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(channelX + 6, channelY, 16, channelH);
      ctx.fillStyle = "rgba(56, 189, 248, 0.35)";
      ctx.fillRect(channelX - 10, channelY + 9, 48, 6);
    }

    ctx.fillStyle = terrace.sluiceOpen ? "#22c55e" : "#b45309";
    ctx.fillRect(channelX - 4, channelY + 8, 36, 6);
    ctx.strokeStyle = "#d6a85b";
    ctx.lineWidth = 2;
    ctx.strokeRect(channelX - 5, channelY + 4, 38, 14);
    ctx.fillStyle = "#f4d28a";
    ctx.font = "700 10px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`S${index + 1}`, channelX + 36, channelY + 14);
  });

  // 4. Right Panel: Puzzle Rings Background
  ctx.fillStyle = "#141d2b";
  ctx.fillRect(paddyWidth, horizonHeight, width - paddyWidth, height - horizonHeight);
  ctx.strokeStyle = "#2b4257";
  ctx.lineWidth = 2;
  ctx.strokeRect(paddyWidth, horizonHeight, width - paddyWidth, height - horizonHeight);
  drawSextantPuzzle(ctx, game, paddyWidth, height);
  drawPlayer(ctx, game.player);

  const nearbySluice = getNearbySluice(game.player, game.terraces, paddyWidth, height);
  if (game.state === "PLAYING" && nearbySluice >= 0) {
    const sluice = game.terraces[nearbySluice];
    ctx.fillStyle = "rgba(8, 15, 23, 0.84)";
    ctx.fillRect(22, height - 58, 344, 38);
    ctx.strokeStyle = "#d6a85b";
    ctx.strokeRect(22, height - 58, 344, 38);
    ctx.fillStyle = "#f4d28a";
    ctx.font = "600 14px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(
      `${game.sextantFixed ? "[E] " + (sluice.sluiceOpen ? "Close" : "Open") : "Align the sextant first"} Sluice ${nearbySluice + 1}`,
      34,
      height - 34
    );
  }

  // 5. Monsoon Rain Overlay
  ctx.strokeStyle = `rgba(148, 197, 232, ${0.15 + game.monsoonIntensity * 0.35})`;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  for (const drop of RAIN_DROPS) {
    ctx.moveTo(drop.x, drop.y);
    ctx.lineTo(drop.x - 4, drop.y + drop.len);
  }
  ctx.stroke();
}

const RING_RADII = [122, 91, 60];
const RING_TARGETS = [120, 240, 0];
const PUZZLE_CENTER = { x: 1088, y: 390 };
const FIX_BUTTON = { x: 958, y: 580, width: 260, height: 42 };

function drawSextantPuzzle(ctx, game, paddyWidth, height) {
  const { x, y } = PUZZLE_CENTER;
  ctx.fillStyle = "#cbd5e1";
  ctx.textAlign = "center";
  ctx.font = "700 18px system-ui, sans-serif";
  ctx.fillText("HORIZON SEXTANT", paddyWidth + (1280 - paddyWidth) / 2, 60);
  ctx.fillStyle = "#8192a3";
  ctx.font = "12px system-ui, sans-serif";
  ctx.fillText("Set each brass notch to its etched star", paddyWidth + (1280 - paddyWidth) / 2, 82);

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-Math.PI / 2);

  RING_RADII.forEach((radius, index) => {
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.strokeStyle = index === 1 ? "#63867b" : "#9b7540";
    ctx.lineWidth = index === 1 ? 9 : 7;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(239, 211, 157, 0.5)";
    ctx.lineWidth = 1;
    ctx.stroke();

    for (let tick = 0; tick < 24; tick += 1) {
      const angle = (tick / 24) * Math.PI * 2;
      const inner = radius - (tick % 6 === 0 ? 9 : 4);
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
      ctx.lineTo(Math.cos(angle) * (radius + 2), Math.sin(angle) * (radius + 2));
      ctx.strokeStyle = "rgba(239, 211, 157, 0.72)";
      ctx.lineWidth = tick % 6 === 0 ? 2 : 1;
      ctx.stroke();
    }

    const targetAngle = (RING_TARGETS[index] * Math.PI) / 180;
    ctx.beginPath();
    ctx.arc(Math.cos(targetAngle) * radius, Math.sin(targetAngle) * radius, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#d7f0d7";
    ctx.fill();

    const angle = (game.puzzleRings[index] * Math.PI) / 180;
    ctx.save();
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, -radius - 8);
    ctx.lineTo(0, -radius + 14);
    ctx.strokeStyle = game.sextantFixed ? "#9de6bb" : "#f1bd68";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -radius, 5, 0, Math.PI * 2);
    ctx.fillStyle = game.sextantFixed ? "#9de6bb" : "#f1bd68";
    ctx.fill();
    ctx.restore();
  });

  ctx.beginPath();
  ctx.arc(0, 0, 31, 0, Math.PI * 2);
  ctx.fillStyle = "#182a32";
  ctx.fill();
  ctx.strokeStyle = "#d0a45d";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = "#e7c98e";
  ctx.font = "600 12px system-ui, sans-serif";
  ctx.fillText("WIND", x, y + 145);
  ctx.fillText("MIRROR", x, y + 114);
  ctx.fillText("TIDE", x, y + 83);

  const button = FIX_BUTTON;
  ctx.fillStyle = game.sextantFixed ? "#245943" : "#745127";
  ctx.fillRect(button.x, button.y, button.width, button.height);
  ctx.strokeStyle = game.sextantFixed ? "#7ed7a7" : "#e4bd76";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(button.x, button.y, button.width, button.height);
  ctx.fillStyle = "#fff4d6";
  ctx.font = "700 14px system-ui, sans-serif";
  ctx.fillText(game.sextantFixed ? "SIGHTING LOCKED" : "FIX SIGHTING  ·  F", button.x + button.width / 2, button.y + 27);

  ctx.fillStyle = game.sextantFixed ? "#9de6bb" : "#9aa9b8";
  ctx.font = "12px system-ui, sans-serif";
  ctx.fillText(
    game.sextantFixed ? "True bearing fixed — sluices released" : "Click a ring to turn · Shift-click to reverse",
    x,
    height - 40
  );
}

function drawPlayer(ctx, player) {
  if (!player) return;
  const bob = Math.sin(player.walkTime || 0) * (player.moving ? 2 : 0);
  ctx.save();
  ctx.translate(player.x, player.y + bob);

  ctx.fillStyle = "rgba(0, 0, 0, 0.38)";
  ctx.beginPath();
  ctx.ellipse(0, 10, 13, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#322b25";
  ctx.fillRect(-8, -2, 6, 13);
  ctx.fillRect(2, -2, 6, 13);
  ctx.fillStyle = "#b98a53";
  ctx.fillRect(-9, 8, 8, 4);
  ctx.fillRect(1, 8, 8, 4);

  ctx.fillStyle = "#b94836";
  ctx.beginPath();
  ctx.moveTo(-12, -9);
  ctx.lineTo(0, -15);
  ctx.lineTo(12, -9);
  ctx.lineTo(9, 3);
  ctx.lineTo(-8, 3);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#e0b56d";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#d9a77a";
  ctx.beginPath();
  ctx.arc(0, -19, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#26333b";
  ctx.beginPath();
  ctx.ellipse(0, -24, 9, 3, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-6, -29, 12, 5);

  ctx.strokeStyle = "#e7c98e";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(player.facing < 0 ? -9 : 8, -7);
  ctx.lineTo(player.facing < 0 ? -14 : 14, -2);
  ctx.stroke();
  ctx.restore();
}

export function getNearbySluice(player, terraces, width, height) {
  if (!player) return -1;
  const horizonHeight = height * 0.15;
  const tierHeight = (height - horizonHeight) / terraces.length;
  const paddyWidth = width * 0.7;
  const gateX = paddyWidth * 0.5;
  let nearest = -1;
  let nearestDistance = 36;

  terraces.forEach((terrace, index) => {
    const y = horizonHeight + index * tierHeight + 18 + (tierHeight - 36) + 6 + 12;
    const gateY = index < terraces.length - 1 ? y : y - 18;
    const distance = Math.hypot(player.x - gateX, player.y - gateY);
    if (distance < nearestDistance) {
      nearest = index;
      nearestDistance = distance;
    }
  });
  return nearest;
}

export function getPuzzleHit(x, y) {
  const dx = x - PUZZLE_CENTER.x;
  const dy = y - PUZZLE_CENTER.y;
  const distance = Math.hypot(dx, dy);
  for (let index = 0; index < RING_RADII.length; index += 1) {
    const outer = RING_RADII[index] + 8;
    const inner = RING_RADII[index] - 14;
    if (distance <= outer && distance >= inner) return index;
  }
  return -1;
}

export function isPuzzleSolved(rings) {
  return rings.every((angle, index) => angle === RING_TARGETS[index]);
}

export function isFixButtonHit(x, y) {
  return x >= FIX_BUTTON.x && x <= FIX_BUTTON.x + FIX_BUTTON.width
    && y >= FIX_BUTTON.y && y <= FIX_BUTTON.y + FIX_BUTTON.height;
}
