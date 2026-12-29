const LOGICAL_WIDTH = 1280;
const LOGICAL_HEIGHT = 720;

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

function initCanvas() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = LOGICAL_WIDTH * dpr;
  canvas.height = LOGICAL_HEIGHT * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function drawLayoutPlaceholder() {
  // Background sky & monsoon atmosphere
  ctx.fillStyle = "#111c2d";
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  // Top band: Horizon Mirrors (~15% height)
  const horizonHeight = LOGICAL_HEIGHT * 0.15;
  ctx.fillStyle = "#17273d";
  ctx.fillRect(0, 0, LOGICAL_WIDTH, horizonHeight);
  ctx.strokeStyle = "#2b4257";
  ctx.lineWidth = 2;
  ctx.strokeRect(0, 0, LOGICAL_WIDTH, horizonHeight);

  // Left/Center: Hillside Paddy Fields (~70% width)
  const paddyWidth = LOGICAL_WIDTH * 0.7;
  ctx.fillStyle = "#142620";
  ctx.fillRect(0, horizonHeight, paddyWidth, LOGICAL_HEIGHT - horizonHeight);
  ctx.strokeRect(0, horizonHeight, paddyWidth, LOGICAL_HEIGHT - horizonHeight);

  // Right Panel: Puzzle Rings (~30% width)
  ctx.fillStyle = "#141d2b";
  ctx.fillRect(paddyWidth, horizonHeight, LOGICAL_WIDTH - paddyWidth, LOGICAL_HEIGHT - horizonHeight);
  ctx.strokeRect(paddyWidth, horizonHeight, LOGICAL_WIDTH - paddyWidth, LOGICAL_HEIGHT - horizonHeight);

  // Labels
  ctx.fillStyle = "#94a3b8";
  ctx.font = "600 16px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("HORIZON MIRRORS", LOGICAL_WIDTH / 2, horizonHeight / 2 + 6);
  ctx.fillText("HILLSIDE PADDY FIELDS & TERRACE SLUICES", paddyWidth / 2, horizonHeight + (LOGICAL_HEIGHT - horizonHeight) / 2);
  ctx.fillText("PUZZLE RINGS", paddyWidth + (LOGICAL_WIDTH - paddyWidth) / 2, horizonHeight + 40);
}

function gameLoop() {
  drawLayoutPlaceholder();
  requestAnimationFrame(gameLoop);
}

window.addEventListener("resize", initCanvas);

initCanvas();
requestAnimationFrame(gameLoop);
