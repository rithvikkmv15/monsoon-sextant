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

    // Earthen bund (retaining wall)
    ctx.fillStyle = "#2b241d";
    ctx.fillRect(padX - 6, boxY - 6, boxW + 12, boxH + 12);

    // Paddy field water/crop fill based on water level
    const waterAlpha = 0.25 + terrace.water * 0.55;
    ctx.fillStyle = `rgba(34, 118, 128, ${waterAlpha.toFixed(2)})`;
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
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "600 13px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(
      `${terrace.name} — Water: ${Math.round(terrace.water * 100)}%`,
      padX + 12,
      boxY + 20
    );

    // 3. Water Channel & Sluice Gate to next tier
    if (index < game.terraces.length - 1) {
      const channelX = paddyWidth * 0.5 - 14;
      const channelY = boxY + boxH + 6;
      const channelH = 24;

      // Stone channel
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(channelX, channelY, 28, channelH);

      // Flowing water if sluice is open
      if (terrace.sluiceOpen) {
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(channelX + 6, channelY, 16, channelH);
      }

      // Sluice gate bar
      ctx.fillStyle = terrace.sluiceOpen ? "#22c55e" : "#b45309";
      ctx.fillRect(channelX - 4, channelY + 8, 36, 6);
    }
  });

  // 4. Right Panel: Puzzle Rings Background
  ctx.fillStyle = "#141d2b";
  ctx.fillRect(paddyWidth, horizonHeight, width - paddyWidth, height - horizonHeight);
  ctx.strokeStyle = "#2b4257";
  ctx.lineWidth = 2;
  ctx.strokeRect(paddyWidth, horizonHeight, width - paddyWidth, height - horizonHeight);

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
