import { updateEnvironment, drawEnvironment } from "./environment.js";
import { createPlayer, updatePlayer, drawPlayer } from "./player.js";
import {
  updateSluices,
  drawHorizonMirrors,
  drawPuzzleRings,
  handlePuzzlePointerDown,
  handlePuzzlePointerMove,
  handleMirrorPointerDown,
  handleMirrorPointerMove,
  rotateRingWithCoupling,
  updatePuzzleGears,
  checkSextantAlignment,
} from "./puzzle.js";
import { LEVEL_1, LEVEL_2, drawLevelGuidance } from "./levels.js";
import { drawHUD } from "./hud.js";
import {
  createShoals,
  updateShoals,
  drawShoals,
  isShoalBlockingCenter,
} from "./shoals.js";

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
  level: LEVEL_1,
  day: 1,
  maxDays: 14,
  score: 0,
  elapsedTime: 0,
  failReason: "",
  monsoonIntensity: LEVEL_1.monsoonIntensity, // 0.0 to 1.0
  morale: 100,
  terraces: [
    { id: 1, name: "Upper Terrace", water: 0.4, sluiceOpen: false },
    { id: 2, name: "Mid Terrace", water: 0.3, sluiceOpen: false },
    { id: 3, name: "Lower Basin", water: 0.2, sluiceOpen: false },
  ],
  horizonMirrorAngle: LEVEL_1.initialMirrorAngle, // degrees
  puzzleRings: [...LEVEL_1.initialRings], // outer, middle, inner angles
  ringVelocities: [0, 0, 0],
  targets: [...LEVEL_1.targets],
  selectedRing: 0,
  draggingRing: false,
  draggingMirror: false,
  player: createPlayer(),
  shoals: createShoals(),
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
  game.level = LEVEL_1;
  game.day = 1;
  game.score = 0;
  game.elapsedTime = 0;
  game.failReason = "";
  game.monsoonIntensity = LEVEL_1.monsoonIntensity;
  game.morale = 100;
  game.terraces.forEach((t, idx) => {
    t.water = 0.4 - idx * 0.1;
    t.sluiceOpen = false;
  });
  game.horizonMirrorAngle = LEVEL_1.initialMirrorAngle;
  game.puzzleRings = [...LEVEL_1.initialRings];
  game.ringVelocities = [0, 0, 0];
  game.targets = [...LEVEL_1.targets];
  game.selectedRing = 0;
  game.player = createPlayer();
  game.shoals = createShoals();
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

    if (
      game.state === GAME_STATES.TITLE ||
      game.state === GAME_STATES.VICTORY ||
      game.state === GAME_STATES.GAME_OVER
    ) {
      resetGame();
    } else if (game.state === GAME_STATES.PLAYING) {
      const hitRing = handlePuzzlePointerDown(game, pos.x, pos.y, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      const hitMirror = !hitRing && handleMirrorPointerDown(game, pos.x, pos.y, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      if (!hitRing && !hitMirror && pos.x < LOGICAL_WIDTH * 0.7 && pos.y > LOGICAL_HEIGHT * 0.15) {
        const tierH = (LOGICAL_HEIGHT * 0.85) / game.terraces.length;
        const tierIdx = Math.min(
          game.terraces.length - 1,
          Math.max(0, Math.floor((pos.y - LOGICAL_HEIGHT * 0.15) / tierH))
        );
        game.player.tierIndex = tierIdx;
        game.terraces[tierIdx].sluiceOpen = !game.terraces[tierIdx].sluiceOpen;
      }
    }
  });

  canvas.addEventListener("pointermove", (e) => {
    const pos = getCanvasCoords(e);
    game.pointer.x = pos.x;
    game.pointer.y = pos.y;
    if (game.state === GAME_STATES.PLAYING && game.pointer.isDown) {
      handlePuzzlePointerMove(game, pos.x, pos.y, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      handleMirrorPointerMove(game, pos.x, pos.y, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    }
  });

  canvas.addEventListener(
    "wheel",
    (e) => {
      if (game.state !== GAME_STATES.PLAYING) return;
      e.preventDefault();
      const step = e.deltaY > 0 ? 10 : -10;
      rotateRingWithCoupling(game, game.selectedRing, step);
    },
    { passive: false }
  );

  window.addEventListener("pointerup", () => {
    game.pointer.isDown = false;
    game.draggingRing = false;
    game.draggingMirror = false;
  });

  window.addEventListener("keydown", (e) => {
    const key = e.key.toLowerCase();
    if (
      e.key === "Enter" &&
      (game.state === GAME_STATES.TITLE ||
        game.state === GAME_STATES.VICTORY ||
        game.state === GAME_STATES.GAME_OVER)
    ) {
      resetGame();
    } else if (key === "p" || e.key === " ") {
      if (game.state === GAME_STATES.PLAYING) {
        game.state = GAME_STATES.PAUSED;
      } else if (game.state === GAME_STATES.PAUSED) {
        game.state = GAME_STATES.PLAYING;
      }
    } else if (key === "r") {
      resetGame();
    } else if (game.state === GAME_STATES.PLAYING) {
      if (key === "w" || e.key === "ArrowUp") {
        game.player.tierIndex = Math.max(0, game.player.tierIndex - 1);
      } else if (key === "s" || e.key === "ArrowDown") {
        game.player.tierIndex = Math.min(game.terraces.length - 1, game.player.tierIndex + 1);
      } else if (key === "e") {
        const t = game.terraces[game.player.tierIndex];
        t.sluiceOpen = !t.sluiceOpen;
      } else if (key === "1" || key === "2" || key === "3") {
        game.selectedRing = Number(key) - 1;
      } else if (key === "a" || e.key === "ArrowLeft") {
        rotateRingWithCoupling(game, game.selectedRing, -15);
      } else if (key === "d" || e.key === "ArrowRight") {
        rotateRingWithCoupling(game, game.selectedRing, 15);
      } else if (key === "z") {
        game.horizonMirrorAngle = (game.horizonMirrorAngle - 10 + 360) % 360;
      } else if (key === "c") {
        game.horizonMirrorAngle = (game.horizonMirrorAngle + 10) % 360;
      } else if (key === "f" && checkSextantAlignment(game)) {
        if (!isShoalBlockingCenter(game.shoals, LOGICAL_WIDTH)) {
          game.day += 1;
          game.score += 500 + Math.round(game.morale * 5);
          game.morale = Math.min(100, game.morale + 10);
          if (game.level.id === 1) {
            game.level = LEVEL_2;
            game.monsoonIntensity = LEVEL_2.monsoonIntensity;
            game.targets = [...LEVEL_2.targets];
            game.puzzleRings = [...LEVEL_2.initialRings];
            game.horizonMirrorAngle = LEVEL_2.initialMirrorAngle;
            game.ringVelocities = [0, 0, 0];
          } else {
            game.state = GAME_STATES.VICTORY;
          }
        }
      }
    }
  });
}

// Update Loop
function update(dt) {
  updateEnvironment(dt, game.monsoonIntensity);
  if (game.state !== GAME_STATES.PLAYING) return;

  game.elapsedTime += dt;
  updatePlayer(game.player, dt, LOGICAL_HEIGHT, game.terraces.length);
  updateSluices(game, dt);
  updatePuzzleGears(game, dt);
  updateShoals(game.shoals, dt, LOGICAL_WIDTH, game.monsoonIntensity);

  // Monsoon runoff & overflow water hazards
  let overflowCount = 0;
  for (let i = 0; i < game.terraces.length; i++) {
    const t = game.terraces[i];
    t.water = Math.min(1, t.water + game.monsoonIntensity * 0.015 * dt);

    if (t.water >= 0.92) {
      overflowCount++;
      if (i < game.terraces.length - 1) {
        const spill = 0.04 * dt;
        t.water -= spill;
        game.terraces[i + 1].water = Math.min(1, game.terraces[i + 1].water + spill);
      }
    }
  }

  if (overflowCount > 0) {
    game.morale = Math.max(0, game.morale - overflowCount * 3.5 * dt);
    if (game.morale <= 0) {
      game.failReason = "Terrace bunds breached — crew morale collapsed!";
      game.state = GAME_STATES.GAME_OVER;
    }
  }
}

// Render Loop
function render() {
  drawEnvironment(ctx, game, LOGICAL_WIDTH, LOGICAL_HEIGHT);
  drawShoals(ctx, game.shoals, LOGICAL_HEIGHT);
  drawHorizonMirrors(ctx, game, LOGICAL_WIDTH, LOGICAL_HEIGHT);
  drawPuzzleRings(ctx, game, LOGICAL_WIDTH, LOGICAL_HEIGHT);
  drawLevelGuidance(ctx, game.level, checkSextantAlignment(game), LOGICAL_WIDTH, LOGICAL_HEIGHT);
  drawPlayer(ctx, game.player);
  drawHUD(ctx, game, LOGICAL_WIDTH);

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
  } else if (game.state === GAME_STATES.VICTORY) {
    ctx.fillStyle = "rgba(6, 78, 59, 0.85)";
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    ctx.fillStyle = "#ecfdf5";
    ctx.font = "700 36px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("VOYAGE COMPLETE — ALL SEA LANES CHARTED!", LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2 - 28);
    ctx.font = "600 20px system-ui, sans-serif";
    ctx.fillStyle = "#a7f3d0";
    ctx.fillText(
      `Final Score: ${game.score}  |  Time: ${Math.floor(game.elapsedTime)}s`,
      LOGICAL_WIDTH / 2,
      LOGICAL_HEIGHT / 2 + 10
    );
    ctx.font = "400 16px system-ui, sans-serif";
    ctx.fillStyle = "#ecfdf5";
    ctx.fillText("Click, press Enter, or R to play again", LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2 + 46);
  } else if (game.state === GAME_STATES.GAME_OVER) {
    ctx.fillStyle = "rgba(127, 29, 29, 0.82)";
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    ctx.fillStyle = "#fef2f2";
    ctx.font = "700 36px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("VOYAGE LOST", LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2 - 28);
    ctx.font = "500 18px system-ui, sans-serif";
    ctx.fillStyle = "#fecaca";
    ctx.fillText(
      game.failReason || "The monsoon overwhelmed your vessel.",
      LOGICAL_WIDTH / 2,
      LOGICAL_HEIGHT / 2 + 6
    );
    ctx.font = "400 16px system-ui, sans-serif";
    ctx.fillStyle = "#fef2f2";
    ctx.fillText(
      `Score: ${game.score}  —  Click, press Enter, or R to restart`,
      LOGICAL_WIDTH / 2,
      LOGICAL_HEIGHT / 2 + 42
    );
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
