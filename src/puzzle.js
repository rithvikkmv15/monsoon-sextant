// Terrace Sluice water flow & Sextant Puzzle Rings / Horizon Mirror mechanisms

export function updateSluices(game, dt) {
  for (let i = 0; i < game.terraces.length; i++) {
    const t = game.terraces[i];
    if (t.sluiceOpen && i < game.terraces.length - 1) {
      const flow = Math.min(t.water, 0.14 * dt);
      t.water = Math.max(0.05, t.water - flow);
      game.terraces[i + 1].water = Math.min(1, game.terraces[i + 1].water + flow);
    }
  }
}

// Coupled Gear System: transfers rotation and momentum between neighboring puzzle rings
export function rotateRingWithCoupling(game, ringIndex, deltaAngle) {
  game.puzzleRings[ringIndex] = (game.puzzleRings[ringIndex] + deltaAngle + 360) % 360;
  game.ringVelocities[ringIndex] += deltaAngle * 4;

  // Adjacent rings counter-rotate at a 0.5 gear ratio
  const gearRatio = -0.5;
  if (ringIndex - 1 >= 0) {
    game.puzzleRings[ringIndex - 1] =
      (game.puzzleRings[ringIndex - 1] + deltaAngle * gearRatio + 360) % 360;
    game.ringVelocities[ringIndex - 1] += deltaAngle * gearRatio * 3;
  }
  if (ringIndex + 1 < game.puzzleRings.length) {
    game.puzzleRings[ringIndex + 1] =
      (game.puzzleRings[ringIndex + 1] + deltaAngle * gearRatio + 360) % 360;
    game.ringVelocities[ringIndex + 1] += deltaAngle * gearRatio * 3;
  }
}

export function updatePuzzleGears(game, dt) {
  if (game.draggingRing) return;
  const friction = Math.pow(0.08, dt);
  for (let i = 0; i < game.puzzleRings.length; i++) {
    if (Math.abs(game.ringVelocities[i]) > 0.2) {
      game.puzzleRings[i] =
        (game.puzzleRings[i] + game.ringVelocities[i] * dt + 360) % 360;
      game.ringVelocities[i] *= friction;
    } else {
      game.ringVelocities[i] = 0;
    }
  }
}

export function handleMirrorPointerDown(game, x, y, width, height) {
  const horizonHeight = height * 0.15;
  const centerX = width * 0.5;
  const mirrorY = horizonHeight - 28;
  if (Math.hypot(x - centerX, y - mirrorY) <= 44) {
    game.draggingMirror = true;
    const angle = ((Math.atan2(y - mirrorY, x - centerX) * 180) / Math.PI + 360) % 360;
    game.horizonMirrorAngle = Math.round(angle);
    return true;
  }
  return false;
}

export function handleMirrorPointerMove(game, x, y, width, height) {
  if (!game.draggingMirror) return;
  const horizonHeight = height * 0.15;
  const centerX = width * 0.5;
  const mirrorY = horizonHeight - 28;
  const angle = ((Math.atan2(y - mirrorY, x - centerX) * 180) / Math.PI + 360) % 360;
  game.horizonMirrorAngle = Math.round(angle);
}

export function getPuzzleRingCenter(width, height) {
  const horizonHeight = height * 0.15;
  const paddyWidth = width * 0.7;
  return {
    x: paddyWidth + (width - paddyWidth) / 2,
    y: horizonHeight + (height - horizonHeight) * 0.42,
  };
}

export function handlePuzzlePointerDown(game, x, y, width, height) {
  const center = getPuzzleRingCenter(width, height);
  const dx = x - center.x;
  const dy = y - center.y;
  const dist = Math.hypot(dx, dy);
  const radii = [108, 76, 44];

  for (let i = 0; i < radii.length; i++) {
    if (Math.abs(dist - radii[i]) <= 16) {
      game.selectedRing = i;
      game.draggingRing = true;
      const angle = ((Math.atan2(dy, dx) * 180) / Math.PI + 90 + 360) % 360;
      const delta = ((angle - game.puzzleRings[i] + 540) % 360) - 180;
      rotateRingWithCoupling(game, i, delta);
      return true;
    }
  }
  return false;
}

export function handlePuzzlePointerMove(game, x, y, width, height) {
  if (!game.draggingRing) return;
  const center = getPuzzleRingCenter(width, height);
  const angle = ((Math.atan2(y - center.y, x - center.x) * 180) / Math.PI + 90 + 360) % 360;
  const delta = ((angle - game.puzzleRings[game.selectedRing] + 540) % 360) - 180;
  rotateRingWithCoupling(game, game.selectedRing, delta);
}

function angleDiff(a, b) {
  return Math.abs(((a - b + 540) % 360) - 180);
}

export function checkMirrorAlignment(game) {
  const mirrorTarget =
    game.targets.length > 1 ? game.targets[1] : game.targets[0];
  return angleDiff(game.horizonMirrorAngle, mirrorTarget) <= 12;
}

export function checkSextantAlignment(game) {
  const tolerance = 12;
  const ringsAligned = game.puzzleRings.every((angle, idx) => {
    const target =
      game.targets.length > 1 && idx === 1 ? game.targets[1] : game.targets[0];
    return angleDiff(angle, target) <= tolerance;
  });
  return ringsAligned && checkMirrorAlignment(game);
}

export function drawHorizonMirrors(ctx, game, width, height) {
  const horizonHeight = height * 0.15;
  const centerX = width * 0.5;
  const mirrorY = horizonHeight - 28;

  // Celestial body (Sun/Star)
  const primaryTarget = game.targets[0];
  const starX = centerX + Math.sin((primaryTarget * Math.PI) / 180) * 180;
  ctx.fillStyle = "#fde047";
  ctx.beginPath();
  ctx.arc(starX, 26, 8, 0, Math.PI * 2);
  ctx.fill();

  if (game.targets.length > 1) {
    const star2X = centerX + Math.sin((game.targets[1] * Math.PI) / 180) * 180;
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(star2X, 26, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  const mirrorAligned = checkMirrorAlignment(game);
  const fullAligned = checkSextantAlignment(game);

  // Brass Horizon Mirror
  ctx.save();
  ctx.translate(centerX, mirrorY);
  ctx.rotate((game.horizonMirrorAngle * Math.PI) / 180);
  ctx.fillStyle = mirrorAligned ? "#fde047" : "#94a3b8";
  ctx.strokeStyle = mirrorAligned ? "#22c55e" : "#d97706";
  ctx.lineWidth = 3;
  ctx.fillRect(-32, -4, 64, 8);
  ctx.strokeRect(-32, -4, 64, 8);
  ctx.restore();

  // Mirror angle readout
  ctx.fillStyle = mirrorAligned ? "#4ade80" : "#cbd5e1";
  ctx.font = "600 12px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(
    `Mirror: ${Math.round(game.horizonMirrorAngle)}° [Z/C]`,
    centerX,
    mirrorY - 14
  );

  // Charted safe sea lane(s) on the distant sea when mirror + rings align
  if (fullAligned) {
    ctx.strokeStyle = "rgba(56, 189, 248, 0.85)";
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    if (game.targets.length > 1) {
      // Split sea lanes (North & South channels) for Level 2
      ctx.moveTo(80, horizonHeight - 16);
      ctx.lineTo(width - 80, horizonHeight - 16);
      ctx.moveTo(80, horizonHeight - 6);
      ctx.lineTo(width - 80, horizonHeight - 6);
    } else {
      ctx.moveTo(80, horizonHeight - 11);
      ctx.lineTo(width - 80, horizonHeight - 11);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = "rgba(250, 204, 21, 0.65)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(starX, 26);
    ctx.lineTo(centerX, mirrorY);
    ctx.lineTo(width * 0.85, height * 0.48);
    ctx.stroke();
  }
}

export function drawPuzzleRings(ctx, game, width, height) {
  const horizonHeight = height * 0.15;
  const paddyWidth = width * 0.7;
  const panelCenterX = paddyWidth + (width - paddyWidth) / 2;
  const panelCenterY = horizonHeight + (height - horizonHeight) * 0.42;

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "600 15px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("SEXTANT PUZZLE RINGS", panelCenterX, horizonHeight + 30);

  const radii = [108, 76, 44];
  const labels = ["Azimuth", "Mirror", "Sluice"];
  const aligned = checkSextantAlignment(game);

  radii.forEach((r, idx) => {
    const angleRad = (game.puzzleRings[idx] * Math.PI) / 180;
    const isSelected = game.selectedRing === idx;

    // Ring track
    ctx.strokeStyle = aligned ? "#22c55e" : isSelected ? "#fbbf24" : "#475569";
    ctx.lineWidth = isSelected ? 8 : 6;
    ctx.beginPath();
    ctx.arc(panelCenterX, panelCenterY, r, 0, Math.PI * 2);
    ctx.stroke();

    // Subtle gear-tooth ticks to show coupled rotation
    ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
    ctx.lineWidth = 1.5;
    for (let t = 0; t < 12; t++) {
      const tickAngle = angleRad + (t * Math.PI) / 6;
      ctx.beginPath();
      ctx.moveTo(
        panelCenterX + Math.cos(tickAngle) * (r - 6),
        panelCenterY + Math.sin(tickAngle) * (r - 6)
      );
      ctx.lineTo(
        panelCenterX + Math.cos(tickAngle) * (r + 6),
        panelCenterY + Math.sin(tickAngle) * (r + 6)
      );
      ctx.stroke();
    }

    // Alignment notch
    const nx = panelCenterX + Math.cos(angleRad - Math.PI / 2) * r;
    const ny = panelCenterY + Math.sin(angleRad - Math.PI / 2) * r;
    ctx.fillStyle = aligned ? "#4ade80" : "#f59e0b";
    ctx.beginPath();
    ctx.arc(nx, ny, 7, 0, Math.PI * 2);
    ctx.fill();
  });

  // Target marker(s) at top
  game.targets.forEach((tAngle, tIdx) => {
    const targetRad = (tAngle * Math.PI) / 180 - Math.PI / 2;
    const tx = panelCenterX + Math.cos(targetRad) * 124;
    const ty = panelCenterY + Math.sin(targetRad) * 124;
    ctx.fillStyle = tIdx === 0 ? "#38bdf8" : "#f472b6";
    ctx.beginPath();
    ctx.arc(tx, ty, 5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Controls hint
  ctx.fillStyle = "#94a3b8";
  ctx.font = "400 12px system-ui, sans-serif";
  ctx.fillText(
    `Ring ${game.selectedRing + 1} (${labels[game.selectedRing]}) | [1-3] Select  [A/D] Rotate`,
    panelCenterX,
    panelCenterY + 145
  );
  ctx.fillText(
    "[W/S] Move Navigator  [E] Toggle Sluice",
    panelCenterX,
    panelCenterY + 166
  );

  if (aligned) {
    ctx.fillStyle = "#4ade80";
    ctx.font = "700 14px system-ui, sans-serif";
    ctx.fillText("SEXTANT FIX LOCKED!", panelCenterX, panelCenterY + 195);
  }
}
