const LOGICAL_WIDTH = 1280;
const LOGICAL_HEIGHT = 720;

const GAME_STATES = {
  TITLE: "TITLE",
  PLAYING: "PLAYING",
  PAUSED: "PAUSED",
  VICTORY: "VICTORY",
  GAME_OVER: "GAME_OVER",
};

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Game State & Variables
const game = {
  state: GAME_STATES.TITLE,
  day: 1,
  maxDays: 14,
  monsoonIntensity: 0.4, // 0.0 to 1.0
  morale: 100,
  terraces: [
    { id: 1, name: "Upper Terrace", water: 0.5, sluiceOpen: false },
    { id: 2, name: "Mid Terrace", water: 0.4, sluiceOpen: false },
    { id: 3, name: "Lower Basin", water: 0.3, sluiceOpen: false },
  ],
  horizonMirrorAngle: 0, // degrees
  puzzleRings: [0, 45, 90], // outer, middle, inner angles
  pointer: { x: 0, y: 0, isDown: false },
  lastTimestamp: 0,
};

function initCanvas() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = LOGICAL_WIDTH * dpr;
  canvas.height = LOGICAL_HEIGHT * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function resetGame() {
  game.state = GAME_STATES.PLAYING;
  game.day = 1;
  game.monsoonIntensity = 0.4;
  game.morale = 100;
  game.terraces.forEach((t, idx) => {
    t.water = 0.5 - idx * 0.1;
    t.sluiceOpen = false;
  });
  game.horizonMirrorAngle = 0;
  game.puzzleRings = [0, 45, 90];
}

function getCanvasCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * LOGICAL_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * LOGICAL_HEIGHT,
  };
}

// Event Listeners
function setupEventListeners() {
  window.addEventListener("resize", initCanvas);

  canvas.addEventListener("pointerdown", (e) => {
    const pos = getCanvasCoords(e);
    game.pointer.x = pos.x;
    game.pointer.y = pos.y;
    game.pointer.isDown = true;

    if (game.state === GAME_STATES.TITLE) {
      resetGame();
    }
  });

  canvas.addEventListener("pointermove", (e) => {
    const pos = getCanvasCoords(e);
    game.pointer.x = pos.x;
    game.pointer.y = pos.y;
  });

  window.addEventListener("pointerup", () => {
    game.pointer.isDown = false;
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && game.state === GAME_STATES.TITLE) {
      resetGame();
    } else if (e.key.toLowerCase() === "p" || e.key === " ") {
      if (game.state === GAME_STATES.PLAYING) {
        game.state = GAME_STATES.PAUSED;
      } else if (game.state === GAME_STATES.PAUSED) {
        game.state = GAME_STATES.PLAYING;
      }
    } else if (e.key.toLowerCase() === "r") {
      resetGame();
    }
  });
}

// Update Loop
function update(dt) {
  if (game.state !== GAME_STATES.PLAYING) return;

  // Placeholder ambient monsoon drift
  game.terraces.forEach((terrace) => {
    terrace.water = Math.min(1, terrace.water + game.monsoonIntensity * 0.01 * dt);
  });
}

// Render Loop
function render() {
  ctx.fillStyle = "#111c2d";
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  const horizonHeight = LOGICAL_HEIGHT * 0.15;
  const paddyWidth = LOGICAL_WIDTH * 0.7;

  // Horizon Mirrors band
  ctx.fillStyle = "#17273d";
  ctx.fillRect(0, 0, LOGICAL_WIDTH, horizonHeight);
  ctx.strokeStyle = "#2b4257";
  ctx.lineWidth = 2;
  ctx.strokeRect(0, 0, LOGICAL_WIDTH, horizonHeight);

  // Hillside Paddy Fields area
  ctx.fillStyle = "#142620";
  ctx.fillRect(0, horizonHeight, paddyWidth, LOGICAL_HEIGHT - horizonHeight);
  ctx.strokeRect(0, horizonHeight, paddyWidth, LOGICAL_HEIGHT - horizonHeight);

  // Puzzle Rings panel
  ctx.fillStyle = "#141d2b";
  ctx.fillRect(paddyWidth, horizonHeight, LOGICAL_WIDTH - paddyWidth, LOGICAL_HEIGHT - horizonHeight);
  ctx.strokeRect(paddyWidth, horizonHeight, LOGICAL_WIDTH - paddyWidth, LOGICAL_HEIGHT - horizonHeight);

  // HUD & State Overlay
  ctx.fillStyle = "#e2e8f0";
  ctx.font = "600 16px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(`Day ${game.day}/${game.maxDays}  |  Morale: ${game.morale}%`, 20, 34);

  if (game.state === GAME_STATES.TITLE) {
    ctx.fillStyle = "rgba(11, 19, 30, 0.75)";
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 36px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("MONSOON SEXTANT", LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2 - 20);
    ctx.font = "400 18px system-ui, sans-serif";
    ctx.fillStyle = "#94a3b8";
    ctx.fillText("Click or press Enter to begin voyage", LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2 + 24);
  } else if (game.state === GAME_STATES.PAUSED) {
    ctx.fillStyle = "rgba(11, 19, 30, 0.65)";
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 32px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("PAUSED", LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2);
  }
}

function gameLoop(timestamp) {
  const dt = Math.min((timestamp - game.lastTimestamp) / 1000, 0.1) || 0;
  game.lastTimestamp = timestamp;

  update(dt);
  render();

  requestAnimationFrame(gameLoop);
}

initCanvas();
setupEventListeners();
requestAnimationFrame(gameLoop);
