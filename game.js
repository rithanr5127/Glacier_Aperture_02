(() => {
  "use strict";

  const GAME_STATE = {
    TITLE: "title",
    PLAYING: "playing",
    PAUSED: "paused",
    LEVEL_COMPLETE: "levelComplete",
    GAME_OVER: "gameover",
    VICTORY: "victory"
  };

  const PROGRESSION_KEY = "glacier_aperture_progression_v1";
  const ACHIEVEMENTS_KEY = "glacier_aperture_achievements_v1";

  const ACHIEVEMENT_DEFS = {
    first_crystal: "Cryo Collector — First Crystal",
    dash_master: "Phase Runner — 5 Aperture Dashes",
    sector_clear: "Frostline Breached — Sector 1 Cleared",
    no_hit_clear: "Untouchable — Full Integrity Clear",
    glacier_conquered: "Aperture Master — All 5 Sectors Cleared"
  };

  // --- Five Independent Configuration-Driven Levels ---
  const LEVEL_CONFIGS = [
    {
      id: 1,
      name: "Sector 1: Frostline Shelf",
      difficulty: { label: "Beginner", enemySpeedMult: 0.85, crumbleDelay: 0.75, hazardDensity: "Low" },
      objective: { requiredCrystals: 4, description: "Collect 4 Cryo-Crystals & reach the Extraction Portal" },
      environment: {
        skyTop: "#05101f",
        skyMid: "#0b223d",
        skyBottom: "#123456",
        auroraColors: ["#38bdf8", "#5ce1e6", "#818cf8"],
        snowCount: 60,
        snowSpeedMult: 0.9,
        solidColor: "#1e3a5f",
        solidTrim: "#7dd3fc"
      },
      width: 2400,
      height: 620,
      spawn: { x: 80, y: 400 },
      portal: { x: 2240, y: 270 },
      platforms: [
        { x: 0, y: 480, w: 420, h: 140, type: "solid" },
        { x: 490, y: 430, w: 220, h: 24, type: "ice" },
        { x: 780, y: 380, w: 180, h: 24, type: "solid" },
        { x: 1030, y: 350, w: 160, h: 22, type: "moving", dx: 120, dy: 0, speed: 1.4 },
        { x: 1360, y: 320, w: 190, h: 24, type: "ice" },
        { x: 1620, y: 380, w: 140, h: 22, type: "crumble" },
        { x: 1830, y: 340, w: 200, h: 24, type: "solid" },
        { x: 2100, y: 340, w: 300, h: 280, type: "solid" }
      ],
      spikes: [
        { x: 610, y: 414, w: 48, h: 16 },
        { x: 1440, y: 304, w: 48, h: 16 }
      ],
      enemies: [
        { x: 820, y: 352, minX: 790, maxX: 930, speed: 85 }
      ],
      crystals: [
        { x: 260, y: 430 },
        { x: 580, y: 375 },
        { x: 870, y: 320 },
        { x: 1120, y: 290 },
        { x: 1450, y: 260 },
        { x: 1690, y: 325 },
        { x: 1930, y: 285 }
      ]
    },
    {
      id: 2,
      name: "Sector 2: Cryo-Crevasse",
      difficulty: { label: "Standard", enemySpeedMult: 1.0, crumbleDelay: 0.65, hazardDensity: "Moderate" },
      objective: { requiredCrystals: 5, description: "Collect 5 Cryo-Crystals & reach the Extraction Portal" },
      environment: {
        skyTop: "#061326",
        skyMid: "#0d294a",
        skyBottom: "#17426b",
        auroraColors: ["#22d3ee", "#34d399", "#60a5fa"],
        snowCount: 75,
        snowSpeedMult: 1.05,
        solidColor: "#1b3b5a",
        solidTrim: "#67e8f9"
      },
      width: 2700,
      height: 640,
      spawn: { x: 70, y: 420 },
      portal: { x: 2540, y: 210 },
      platforms: [
        { x: 0, y: 500, w: 320, h: 140, type: "solid" },
        { x: 390, y: 440, w: 170, h: 22, type: "crumble" },
        { x: 630, y: 390, w: 220, h: 24, type: "ice" },
        { x: 920, y: 340, w: 150, h: 22, type: "moving", dx: 0, dy: 90, speed: 1.7 },
        { x: 1140, y: 310, w: 240, h: 24, type: "solid" },
        { x: 1450, y: 360, w: 140, h: 22, type: "crumble" },
        { x: 1660, y: 310, w: 160, h: 22, type: "moving", dx: 140, dy: 0, speed: 1.9 },
        { x: 1990, y: 280, w: 250, h: 24, type: "ice" },
        { x: 2320, y: 280, w: 380, h: 360, type: "solid" }
      ],
      spikes: [
        { x: 710, y: 374, w: 56, h: 16 },
        { x: 1230, y: 294, w: 56, h: 16 },
        { x: 2090, y: 264, w: 56, h: 16 }
      ],
      enemies: [
        { x: 1180, y: 282, minX: 1150, maxX: 1350, speed: 105 },
        { x: 2030, y: 252, minX: 2000, maxX: 2210, speed: 115 }
      ],
      crystals: [
        { x: 475, y: 385 },
        { x: 740, y: 330 },
        { x: 995, y: 250 },
        { x: 1260, y: 240 },
        { x: 1520, y: 305 },
        { x: 1750, y: 250 },
        { x: 2115, y: 215 },
        { x: 2410, y: 230 }
      ]
    },
    {
      id: 3,
      name: "Sector 3: Aurora Ridge",
      difficulty: { label: "Challenging", enemySpeedMult: 1.1, crumbleDelay: 0.55, hazardDensity: "Elevated" },
      objective: { requiredCrystals: 6, description: "Collect 6 Cryo-Crystals & reach the Extraction Portal" },
      environment: {
        skyTop: "#0a1026",
        skyMid: "#162044",
        skyBottom: "#1e3a5f",
        auroraColors: ["#a855f7", "#38bdf8", "#5ce1e6"],
        snowCount: 85,
        snowSpeedMult: 1.15,
        solidColor: "#252f59",
        solidTrim: "#a5b4fc"
      },
      width: 2850,
      height: 650,
      spawn: { x: 70, y: 440 },
      portal: { x: 2680, y: 190 },
      platforms: [
        { x: 0, y: 510, w: 280, h: 140, type: "solid" },
        { x: 350, y: 450, w: 150, h: 22, type: "ice" },
        { x: 570, y: 390, w: 130, h: 22, type: "crumble" },
        { x: 770, y: 340, w: 150, h: 22, type: "moving", dx: 130, dy: 0, speed: 2.0 },
        { x: 1100, y: 320, w: 220, h: 24, type: "solid" },
        { x: 1390, y: 270, w: 130, h: 22, type: "crumble" },
        { x: 1590, y: 320, w: 150, h: 22, type: "moving", dx: 0, dy: 95, speed: 2.0 },
        { x: 1810, y: 260, w: 240, h: 24, type: "ice" },
        { x: 2120, y: 240, w: 130, h: 22, type: "crumble" },
        { x: 2330, y: 260, w: 190, h: 24, type: "solid" },
        { x: 2560, y: 260, w: 290, h: 390, type: "solid" }
      ],
      spikes: [
        { x: 400, y: 434, w: 48, h: 16 },
        { x: 1190, y: 304, w: 56, h: 16 },
        { x: 1900, y: 244, w: 56, h: 16 }
      ],
      enemies: [
        { x: 1130, y: 292, minX: 1110, maxX: 1290, speed: 115 },
        { x: 1840, y: 232, minX: 1820, maxX: 2020, speed: 125 },
        { x: 2360, y: 232, minX: 2340, maxX: 2490, speed: 110 }
      ],
      crystals: [
        { x: 425, y: 390 },
        { x: 635, y: 335 },
        { x: 850, y: 280 },
        { x: 1220, y: 250 },
        { x: 1455, y: 215 },
        { x: 1665, y: 205 },
        { x: 1930, y: 190 },
        { x: 2185, y: 185 },
        { x: 2425, y: 200 }
      ]
    },
    {
      id: 4,
      name: "Sector 4: Subzero Conduit",
      difficulty: { label: "Hard", enemySpeedMult: 1.2, crumbleDelay: 0.48, hazardDensity: "High" },
      objective: { requiredCrystals: 7, description: "Collect 7 Cryo-Crystals & reach the Extraction Portal" },
      environment: {
        skyTop: "#040b18",
        skyMid: "#091b33",
        skyBottom: "#0f2d4f",
        auroraColors: ["#06b6d4", "#3b82f6", "#2dd4bf"],
        snowCount: 95,
        snowSpeedMult: 1.3,
        solidColor: "#16304b",
        solidTrim: "#38bdf8"
      },
      width: 3000,
      height: 660,
      spawn: { x: 70, y: 450 },
      portal: { x: 2840, y: 170 },
      platforms: [
        { x: 0, y: 520, w: 250, h: 140, type: "solid" },
        { x: 320, y: 460, w: 130, h: 22, type: "crumble" },
        { x: 520, y: 410, w: 180, h: 24, type: "ice" },
        { x: 770, y: 360, w: 140, h: 22, type: "moving", dx: 140, dy: 0, speed: 2.2 },
        { x: 1090, y: 330, w: 210, h: 24, type: "solid" },
        { x: 1370, y: 280, w: 120, h: 22, type: "crumble" },
        { x: 1560, y: 330, w: 140, h: 22, type: "moving", dx: 0, dy: 110, speed: 2.2 },
        { x: 1770, y: 260, w: 220, h: 24, type: "ice" },
        { x: 2060, y: 220, w: 120, h: 22, type: "crumble" },
        { x: 2250, y: 240, w: 160, h: 22, type: "moving", dx: 120, dy: 0, speed: 2.1 },
        { x: 2580, y: 240, w: 420, h: 420, type: "solid" }
      ],
      spikes: [
        { x: 580, y: 394, w: 52, h: 16 },
        { x: 1170, y: 314, w: 56, h: 16 },
        { x: 1860, y: 244, w: 56, h: 16 },
        { x: 2650, y: 224, w: 56, h: 16 }
      ],
      enemies: [
        { x: 1110, y: 302, minX: 1100, maxX: 1270, speed: 125 },
        { x: 1800, y: 232, minX: 1780, maxX: 1960, speed: 130 },
        { x: 2600, y: 212, minX: 2590, maxX: 2770, speed: 135 }
      ],
      crystals: [
        { x: 385, y: 405 },
        { x: 610, y: 350 },
        { x: 850, y: 300 },
        { x: 1195, y: 260 },
        { x: 1430, y: 225 },
        { x: 1630, y: 200 },
        { x: 1890, y: 190 },
        { x: 2120, y: 165 },
        { x: 2340, y: 185 },
        { x: 2730, y: 185 }
      ]
    },
    {
      id: 5,
      name: "Sector 5: Aperture Core",
      difficulty: { label: "Master", enemySpeedMult: 1.3, crumbleDelay: 0.42, hazardDensity: "Extreme" },
      objective: { requiredCrystals: 8, description: "Collect 8 Cryo-Crystals & reach the Extraction Portal" },
      environment: {
        skyTop: "#080716",
        skyMid: "#131736",
        skyBottom: "#1b2b4e",
        auroraColors: ["#f472b6", "#38bdf8", "#5ce1e6"],
        snowCount: 110,
        snowSpeedMult: 1.4,
        solidColor: "#23254a",
        solidTrim: "#5ce1e6"
      },
      width: 3200,
      height: 680,
      spawn: { x: 70, y: 460 },
      portal: { x: 3040, y: 160 },
      platforms: [
        { x: 0, y: 530, w: 240, h: 150, type: "solid" },
        { x: 310, y: 470, w: 140, h: 22, type: "ice" },
        { x: 520, y: 410, w: 115, h: 22, type: "crumble" },
        { x: 710, y: 360, w: 140, h: 22, type: "moving", dx: 140, dy: 0, speed: 2.3 },
        { x: 1030, y: 330, w: 200, h: 24, type: "solid" },
        { x: 1300, y: 275, w: 115, h: 22, type: "crumble" },
        { x: 1490, y: 330, w: 140, h: 22, type: "moving", dx: 0, dy: 115, speed: 2.3 },
        { x: 1700, y: 255, w: 220, h: 24, type: "ice" },
        { x: 1990, y: 215, w: 115, h: 22, type: "crumble" },
        { x: 2180, y: 240, w: 150, h: 22, type: "moving", dx: 140, dy: 0, speed: 2.4 },
        { x: 2510, y: 230, w: 220, h: 24, type: "solid" },
        { x: 2800, y: 230, w: 400, h: 450, type: "solid" }
      ],
      spikes: [
        { x: 355, y: 454, w: 48, h: 16 },
        { x: 1100, y: 314, w: 56, h: 16 },
        { x: 1780, y: 239, w: 56, h: 16 },
        { x: 2590, y: 214, w: 56, h: 16 }
      ],
      enemies: [
        { x: 1050, y: 302, minX: 1040, maxX: 1200, speed: 135 },
        { x: 1720, y: 227, minX: 1710, maxX: 1890, speed: 140 },
        { x: 2530, y: 202, minX: 2520, maxX: 2700, speed: 145 }
      ],
      crystals: [
        { x: 380, y: 410 },
        { x: 575, y: 355 },
        { x: 790, y: 300 },
        { x: 1130, y: 260 },
        { x: 1355, y: 220 },
        { x: 1560, y: 200 },
        { x: 1810, y: 185 },
        { x: 2045, y: 160 },
        { x: 2265, y: 180 },
        { x: 2620, y: 170 },
        { x: 2920, y: 175 }
      ]
    }
  ];

  // --- Progression Store ---
  class ProgressionStore {
    constructor() {
      this.data = this.load();
    }

    load() {
      try {
        const raw = localStorage.getItem(PROGRESSION_KEY);
        if (raw) return JSON.parse(raw);
      } catch (_) {
        // Ignore storage errors in restricted environments
      }
      return { unlockedLevel: 1, completedLevels: {}, bestScores: {} };
    }

    save() {
      try {
        localStorage.setItem(PROGRESSION_KEY, JSON.stringify(this.data));
      } catch (_) {
        // Ignore storage errors
      }
    }

    recordLevelClear(levelId, score) {
      this.data.completedLevels[levelId] = true;
      this.data.unlockedLevel = Math.max(this.data.unlockedLevel, Math.min(LEVEL_CONFIGS.length, levelId + 1));
      this.data.bestScores[levelId] = Math.max(this.data.bestScores[levelId] || 0, score);
      this.save();
    }

    reset() {
      this.data = { unlockedLevel: 1, completedLevels: {}, bestScores: {} };
      this.save();
    }
  }

  // --- Achievement Manager ---
  class AchievementManager {
    constructor(onUnlock) {
      this.onUnlock = onUnlock;
      this.unlocked = this.load();
      this.dashCount = 0;
    }

    load() {
      try {
        const raw = localStorage.getItem(ACHIEVEMENTS_KEY);
        if (raw) return JSON.parse(raw);
      } catch (_) {
        // Ignore storage errors
      }
      return {};
    }

    save() {
      try {
        localStorage.setItem(ACHIEVEMENTS_KEY, JSON.stringify(this.unlocked));
      } catch (_) {
        // Ignore storage errors
      }
    }

    unlock(id) {
      if (this.unlocked[id] || !ACHIEVEMENT_DEFS[id]) return;
      this.unlocked[id] = true;
      this.save();
      this.onUnlock(ACHIEVEMENT_DEFS[id]);
    }

    reset() {
      this.unlocked = {};
      this.dashCount = 0;
      this.save();
    }
  }

  // --- Input Manager ---
  class InputManager {
    constructor() {
      this.left = false;
      this.right = false;
      this.jumpPressed = false;
      this.jumpHeld = false;
      this.dashPressed = false;
    }

    bind(onPauseToggle, onMuteToggle, onAudioInit) {
      window.addEventListener("keydown", (e) => {
        if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
          e.preventDefault();
        }
        if (e.code === "ArrowLeft" || e.code === "KeyA") this.left = true;
        if (e.code === "ArrowRight" || e.code === "KeyD") this.right = true;
        if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
          if (!this.jumpHeld) this.jumpPressed = true;
          this.jumpHeld = true;
        }
        if (e.code === "ShiftLeft" || e.code === "ShiftRight" || e.code === "KeyK") {
          this.dashPressed = true;
        }
        if (e.code === "KeyP" || e.code === "Escape") onPauseToggle();
        if (e.code === "KeyM") onMuteToggle();
      });

      window.addEventListener("keyup", (e) => {
        if (e.code === "ArrowLeft" || e.code === "KeyA") this.left = false;
        if (e.code === "ArrowRight" || e.code === "KeyD") this.right = false;
        if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") this.jumpHeld = false;
      });

      document.querySelectorAll(".touch-btn").forEach((btn) => {
        const key = btn.dataset.key;
        btn.addEventListener("touchstart", (e) => {
          e.preventDefault();
          onAudioInit();
          if (key === "left") this.left = true;
          if (key === "right") this.right = true;
          if (key === "jump") this.jumpPressed = true;
          if (key === "dash") this.dashPressed = true;
        });
        btn.addEventListener("touchend", (e) => {
          e.preventDefault();
          if (key === "left") this.left = false;
          if (key === "right") this.right = false;
        });
      });
    }

    consumeJump() {
      const pressed = this.jumpPressed;
      this.jumpPressed = false;
      return pressed;
    }

    consumeDash() {
      const pressed = this.dashPressed;
      this.dashPressed = false;
      return pressed;
    }
  }

  // --- Procedural Web Audio Engine ---
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume();
      }
    }

    play(type) {
      if (this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);

      if (type === "jump") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(280, now);
        osc.frequency.exponentialRampToValueAtTime(560, now + 0.12);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
        osc.start(now);
        osc.stop(now + 0.13);
      } else if (type === "dash") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(620, now);
        osc.frequency.exponentialRampToValueAtTime(190, now + 0.15);
        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.start(now);
        osc.stop(now + 0.16);
      } else if (type === "crystal") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(740, now);
        osc.frequency.setValueAtTime(980, now + 0.06);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.start(now);
        osc.stop(now + 0.18);
      } else if (type === "hurt") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.exponentialRampToValueAtTime(70, now + 0.22);
        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.start(now);
        osc.stop(now + 0.24);
      } else if (type === "portal") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(360, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.32);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.start(now);
        osc.stop(now + 0.35);
      }
    }
  }

  // --- Camera System ---
  class CameraSystem {
    constructor(viewWidth, viewHeight) {
      this.x = 0;
      this.y = 0;
      this.viewWidth = viewWidth;
      this.viewHeight = viewHeight;
      this.shake = 0;
    }

    reset() {
      this.x = 0;
      this.y = 0;
      this.shake = 0;
    }

    triggerShake(duration = 0.25) {
      this.shake = Math.max(this.shake, duration);
    }

    update(dt, target, worldWidth, worldHeight) {
      if (this.shake > 0) this.shake = Math.max(0, this.shake - dt);
      const targetX = Math.max(0, Math.min(worldWidth - this.viewWidth, target.x - this.viewWidth * 0.38));
      const targetY = Math.max(0, Math.min(worldHeight - this.viewHeight, target.y - this.viewHeight * 0.55));
      this.x += (targetX - this.x) * Math.min(1, dt * 8);
      this.y += (targetY - this.y) * Math.min(1, dt * 8);
    }
  }

  // --- Particle System ---
  class ParticleSystem {
    constructor() {
      this.particles = [];
      this.afterimages = [];
    }

    clear() {
      this.particles = [];
      this.afterimages = [];
    }

    emit(x, y, color, count = 12, speed = 140) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const mag = (0.3 + Math.random() * 0.7) * speed;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * mag,
          vy: Math.sin(ang) * mag - 25,
          life: 0.35 + Math.random() * 0.35,
          maxLife: 0.7,
          color,
          size: 2 + Math.random() * 3
        });
      }
    }

    addAfterimage(x, y) {
      this.afterimages.push({ x, y, life: 0.2 });
    }

    update(dt) {
      this.particles = this.particles.filter((pt) => {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += 240 * dt;
        pt.life -= dt;
        return pt.life > 0;
      });

      this.afterimages = this.afterimages.filter((a) => {
        a.life -= dt;
        return a.life > 0;
      });
    }
  }

  // --- Game Engine ---
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const UI = {
    hud: document.getElementById("hud"),
    level: document.getElementById("hud-level"),
    crystals: document.getElementById("hud-crystals"),
    score: document.getElementById("hud-score"),
    hearts: document.getElementById("hud-hearts"),
    dash: document.getElementById("hud-dash"),
    btnMute: document.getElementById("btn-mute"),
    btnPause: document.getElementById("btn-pause"),
    title: document.getElementById("overlay-title"),
    pause: document.getElementById("overlay-pause"),
    levelComplete: document.getElementById("overlay-level"),
    levelTitle: document.getElementById("level-complete-title"),
    levelStats: document.getElementById("level-complete-stats"),
    gameover: document.getElementById("overlay-gameover"),
    gameoverStats: document.getElementById("gameover-stats"),
    victory: document.getElementById("overlay-victory"),
    victoryStats: document.getElementById("victory-stats"),
    touch: document.getElementById("touch-controls"),
    sectorSelect: document.getElementById("sector-select"),
    achToast: document.getElementById("achievement-toast"),
    achTitle: document.getElementById("ach-title")
  };

  let achTimer = null;
  const achievements = new AchievementManager((title) => {
    UI.achTitle.textContent = title;
    UI.achToast.classList.remove("hidden");
    clearTimeout(achTimer);
    achTimer = setTimeout(() => UI.achToast.classList.add("hidden"), 3000);
  });

  const input = new InputManager();
  const sfx = new SoundEngine();
  const camera = new CameraSystem(canvas.width, canvas.height);
  const particles = new ParticleSystem();
  const progression = new ProgressionStore();

  const state = {
    mode: GAME_STATE.TITLE,
    levelIndex: 0,
    selectedStartIndex: 0,
    score: 0,
    hearts: 3,
    maxHearts: 3,
    time: 0,
    noticeTimer: 0,
    noticeText: "",
    level: null,
    checkpoint: null,
    platforms: [],
    crystals: [],
    enemies: [],
    snow: []
  };

  const player = {
    x: 80,
    y: 400,
    w: 28,
    h: 38,
    vx: 0,
    vy: 0,
    facing: 1,
    onGround: false,
    onIce: false,
    coyoteTimer: 0,
    jumpBuffer: 0,
    jumpsLeft: 2,
    dashTimer: 0,
    dashCooldown: 0,
    invulnTimer: 0
  };

  const PHYSICS = {
    maxRunSpeed: 280,
    groundAccel: 2100,
    groundDecel: 2200,
    iceAccel: 620,
    iceDecel: 180,
    airAccel: 1500,
    airDecel: 600,
    gravity: 1280,
    fallGravityMult: 1.25,
    maxFallSpeed: 740,
    jumpVelocity: -500,
    jumpCutMult: 0.52,
    coyoteTime: 0.11,
    jumpBufferTime: 0.12
  };

  function aabb(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function initSnow(count, speedMult) {
    state.snow = [];
    for (let i = 0; i < count; i++) {
      state.snow.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 1 + Math.random() * 2.4,
        speed: (22 + Math.random() * 40) * speedMult,
        drift: (Math.random() - 0.5) * 20
      });
    }
  }

  function showNotice(text, duration = 2.0) {
    state.noticeText = text;
    state.noticeTimer = duration;
  }

  function loadLevel(index) {
    const def = LEVEL_CONFIGS[index];
    state.levelIndex = index;
    state.level = def;
    state.platforms = def.platforms.map((p) => ({
      ...p,
      baseX: p.x,
      baseY: p.y,
      deltaX: 0,
      deltaY: 0,
      crumbleTimer: 0,
      broken: false,
      respawnTimer: 0
    }));
    state.crystals = def.crystals.map((c) => ({ ...c, collected: false, bob: Math.random() * Math.PI * 2 }));
    state.enemies = def.enemies.map((e) => ({
      ...e,
      speed: e.speed * def.difficulty.enemySpeedMult,
      w: 28,
      h: 28,
      dir: 1
    }));
    particles.clear();
    initSnow(def.environment.snowCount, def.environment.snowSpeedMult);

    // Mid-level checkpoint beacon on nearest solid/ice platform around 50% width
    const midX = def.width * 0.48;
    const midPlat = def.platforms.find((p) => (p.type === "solid" || p.type === "ice") && p.x + p.w > midX) || def.platforms[0];
    state.checkpoint = {
      x: midPlat.x + midPlat.w * 0.5,
      y: midPlat.y,
      activated: false
    };

    respawnPlayer(true);
    showNotice(`${def.name} (${def.difficulty.label}) — ${def.objective.description}`, 3.2);
    updateHUD();
  }

  function respawnPlayer(resetCamera = false) {
    const sp = state.checkpoint && state.checkpoint.activated
      ? { x: state.checkpoint.x - player.w / 2, y: state.checkpoint.y - player.h - 4 }
      : state.level.spawn;
    player.x = sp.x;
    player.y = sp.y;
    player.vx = 0;
    player.vy = 0;
    player.facing = 1;
    player.onGround = false;
    player.onIce = false;
    player.coyoteTimer = 0;
    player.jumpBuffer = 0;
    player.jumpsLeft = 2;
    player.dashTimer = 0;
    player.dashCooldown = 0;
    player.invulnTimer = 1.0;

    if (resetCamera) camera.reset();
  }

  function hurtPlayer() {
    if (player.invulnTimer > 0 || player.dashTimer > 0) return;
    state.hearts -= 1;
    camera.triggerShake(0.25);
    sfx.play("hurt");
    particles.emit(player.x + player.w / 2, player.y + player.h / 2, "#ff5c7a", 18, 180);
    updateHUD();

    if (state.hearts <= 0) {
      setMode(GAME_STATE.GAME_OVER);
    } else {
      respawnPlayer(false);
    }
  }

  function renderSectorSelect() {
    if (!UI.sectorSelect) return;
    UI.sectorSelect.innerHTML = "";
    LEVEL_CONFIGS.forEach((lvl, idx) => {
      const unlocked = lvl.id <= progression.data.unlockedLevel;
      const best = progression.data.bestScores[lvl.id];
      const btn = document.createElement("button");
      btn.className = `sector-btn${state.selectedStartIndex === idx ? " active" : ""}`;
      btn.disabled = !unlocked;
      btn.innerHTML = `
        <span class="sector-num">S${lvl.id}${best ? " ★" : ""}</span>
        <span class="sector-diff">${unlocked ? lvl.difficulty.label : "Locked"}</span>
      `;
      btn.addEventListener("click", () => {
        state.selectedStartIndex = idx;
        renderSectorSelect();
      });
      UI.sectorSelect.appendChild(btn);
    });
  }

  function setMode(newMode) {
    state.mode = newMode;
    if (newMode === GAME_STATE.TITLE) renderSectorSelect();
    UI.title.classList.toggle("hidden", newMode !== GAME_STATE.TITLE);
    UI.pause.classList.toggle("hidden", newMode !== GAME_STATE.PAUSED);
    UI.levelComplete.classList.toggle("hidden", newMode !== GAME_STATE.LEVEL_COMPLETE);
    UI.gameover.classList.toggle("hidden", newMode !== GAME_STATE.GAME_OVER);
    UI.victory.classList.toggle("hidden", newMode !== GAME_STATE.VICTORY);
    UI.hud.classList.toggle("hidden", newMode === GAME_STATE.TITLE);

    const isTouchDevice = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    UI.touch.classList.toggle("hidden", !isTouchDevice || newMode !== GAME_STATE.PLAYING);

    if (newMode === GAME_STATE.LEVEL_COMPLETE) {
      // Checkpoint Beacon
    if (state.checkpoint) {
      const cp = state.checkpoint;
      ctx.fillStyle = "#64748b";
      ctx.fillRect(cp.x - 3, cp.y - 38, 6, 38);
      ctx.fillStyle = cp.activated ? "#34d399" : "#94a3b8";
      ctx.beginPath();
      ctx.arc(cp.x, cp.y - 42, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    const collected = state.crystals.filter((c) => c.collected).length;
      UI.levelTitle.textContent = `${state.level.name} Cleared`;
      UI.levelStats.textContent = `Difficulty: ${state.level.difficulty.label} • Crystals: ${collected}/${state.crystals.length} • Score: ${state.score}`;
    } else if (newMode === GAME_STATE.GAME_OVER) {
      UI.gameoverStats.textContent = `Reached ${state.level.name} • Score: ${state.score}`;
    } else if (newMode === GAME_STATE.VICTORY) {
      UI.victoryStats.textContent = `All ${LEVEL_CONFIGS.length} Sectors Synchronized! Final Score: ${state.score}`;
    }
  }

  function updateHUD() {
    UI.level.textContent = `${state.levelIndex + 1} / ${LEVEL_CONFIGS.length}`;
    // Checkpoint Beacon
    if (state.checkpoint) {
      const cp = state.checkpoint;
      ctx.fillStyle = "#64748b";
      ctx.fillRect(cp.x - 3, cp.y - 38, 6, 38);
      ctx.fillStyle = cp.activated ? "#34d399" : "#94a3b8";
      ctx.beginPath();
      ctx.arc(cp.x, cp.y - 42, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    const collected = state.crystals.filter((c) => c.collected).length;
    const req = state.level ? state.level.objective.requiredCrystals : 0;
    UI.crystals.textContent = `${collected} / ${state.crystals.length} (Req ${req})`;
    UI.score.textContent = String(state.score);
    UI.hearts.innerHTML = "";
    for (let i = 0; i < state.maxHearts; i++) {
      const span = document.createElement("span");
      span.textContent = i < state.hearts ? "🩵" : "🖤";
      UI.hearts.appendChild(span);
    }
    const dashPct = Math.max(0, Math.min(1, 1 - player.dashCooldown / 1.1)) * 100;
    UI.dash.style.width = `${dashPct}%`;
  }

  function update(dt) {
    state.time += dt;
    if (state.noticeTimer > 0) state.noticeTimer = Math.max(0, state.noticeTimer - dt);

    for (const s of state.snow) {
      s.y += s.speed * dt;
      s.x += s.drift * dt;
      if (s.y > canvas.height) {
        s.y = -5;
        s.x = Math.random() * canvas.width;
      }
      if (s.x < 0) s.x = canvas.width;
      if (s.x > canvas.width) s.x = 0;
    }

    if (state.mode !== GAME_STATE.PLAYING) return;

    if (player.invulnTimer > 0) player.invulnTimer = Math.max(0, player.invulnTimer - dt);
    if (player.dashCooldown > 0) player.dashCooldown = Math.max(0, player.dashCooldown - dt);

    for (const p of state.platforms) {
      p.deltaX = 0;
      p.deltaY = 0;
      if (p.type === "moving") {
        const phase = Math.sin(state.time * p.speed);
        const nextX = p.baseX + phase * (p.dx || 0);
        const nextY = p.baseY + phase * (p.dy || 0);
        p.deltaX = nextX - p.x;
        p.deltaY = nextY - p.y;
        p.x = nextX;
        p.y = nextY;
      } else if (p.type === "crumble") {
        if (p.broken) {
          p.respawnTimer -= dt;
          if (p.respawnTimer <= 0) {
            p.broken = false;
            p.crumbleTimer = 0;
          }
        } else if (p.crumbleTimer > 0) {
          p.crumbleTimer -= dt;
          if (p.crumbleTimer <= 0) {
            p.broken = true;
            p.respawnTimer = 2.6;
            particles.emit(p.x + p.w / 2, p.y + p.h / 2, "#b8f2ff", 10, 110);
          }
        }
      }
    }

    if (input.consumeDash() && player.dashCooldown <= 0 && player.dashTimer <= 0) {
      player.dashTimer = 0.16;
      player.dashCooldown = 1.1;
      player.vy = 0;
      player.vx = player.facing * 560;
      sfx.play("dash");
      particles.emit(player.x + player.w / 2, player.y + player.h / 2, "#5ce1e6", 14, 150);
      achievements.dashCount += 1;
      if (achievements.dashCount >= 5) achievements.unlock("dash_master");
    }

    if (player.dashTimer > 0) {
      player.dashTimer -= dt;
      particles.addAfterimage(player.x, player.y);
    } else {
      const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      if (moveDir !== 0) player.facing = moveDir;

      const accel = player.onGround
        ? (player.onIce ? PHYSICS.iceAccel : PHYSICS.groundAccel)
        : PHYSICS.airAccel;
      const decel = player.onGround
        ? (player.onIce ? PHYSICS.iceDecel : PHYSICS.groundDecel)
        : PHYSICS.airDecel;

      if (moveDir !== 0) {
        // Extra turn-around responsiveness when reversing direction
        const reversing = Math.sign(player.vx) !== 0 && Math.sign(player.vx) !== moveDir;
        const effectiveAccel = reversing ? accel * 1.45 : accel;
        player.vx += moveDir * effectiveAccel * dt;
        if (Math.abs(player.vx) > PHYSICS.maxRunSpeed) {
          player.vx = moveDir * PHYSICS.maxRunSpeed;
        }
      } else {
        const drop = decel * dt;
        if (Math.abs(player.vx) <= drop) player.vx = 0;
        else player.vx -= Math.sign(player.vx) * drop;
      }

      // Variable jump height: cut upward velocity if jump key is released early
      if (!input.jumpHeld && player.vy < -140) {
        player.vy *= Math.pow(PHYSICS.jumpCutMult, dt * 16);
      }

      // Gravity (slightly snappier when falling)
      const grav = player.vy > 0 ? PHYSICS.gravity * PHYSICS.fallGravityMult : PHYSICS.gravity;
      player.vy += grav * dt;
      if (player.vy > PHYSICS.maxFallSpeed) player.vy = PHYSICS.maxFallSpeed;
    }

    if (input.consumeJump()) {
      player.jumpBuffer = PHYSICS.jumpBufferTime;
    } else if (player.jumpBuffer > 0) {
      player.jumpBuffer -= dt;
    }

    if (player.onGround) {
      player.coyoteTimer = PHYSICS.coyoteTime;
      player.jumpsLeft = 2;
    } else if (player.coyoteTimer > 0) {
      player.coyoteTimer -= dt;
    }

    if (player.jumpBuffer > 0 && (player.coyoteTimer > 0 || player.jumpsLeft > 0)) {
      player.vy = PHYSICS.jumpVelocity;
      player.onGround = false;
      player.coyoteTimer = 0;
      player.jumpBuffer = 0;
      player.jumpsLeft = Math.max(0, player.jumpsLeft - 1);
      sfx.play("jump");
      particles.emit(player.x + player.w / 2, player.y + player.h, "#b8f2ff", 8, 90);
    }

    player.x += player.vx * dt;
    if (player.x < 0) {
      player.x = 0;
      player.vx = 0;
    }
    if (player.x + player.w > state.level.width) {
      player.x = state.level.width - player.w;
      player.vx = 0;
    }

    for (const p of state.platforms) {
      if (p.broken) continue;
      if (aabb(player, p)) {
        if (player.vx > 0) player.x = p.x - player.w;
        else if (player.vx < 0) player.x = p.x + p.w;
        player.vx = 0;
      }
    }

    player.y += player.vy * dt;
    player.onGround = false;
    player.onIce = false;

    for (const p of state.platforms) {
      if (p.broken) continue;
      if (aabb(player, p)) {
        if (player.vy > 0) {
          player.y = p.y - player.h;
          player.vy = 0;
          player.onGround = true;
          player.onIce = p.type === "ice";
          if (p.type === "moving") {
            player.x += p.deltaX;
            player.y += p.deltaY;
          }
          if (p.type === "crumble" && p.crumbleTimer === 0) {
            p.crumbleTimer = state.level.difficulty.crumbleDelay;
          }
        } else if (player.vy < 0) {
          player.y = p.y + p.h;
          player.vy = 0;
        }
      }
    }

    if (player.y > state.level.height + 60) {
      hurtPlayer();
      return;
    }

    for (const sp of state.level.spikes) {
      if (aabb(player, sp)) {
        hurtPlayer();
        return;
      }
    }

    for (const e of state.enemies) {
      e.x += e.dir * e.speed * dt;
      if (e.x <= e.minX) {
        e.x = e.minX;
        e.dir = 1;
      } else if (e.x + e.w >= e.maxX) {
        e.x = e.maxX - e.w;
        e.dir = -1;
      }
      if (aabb(player, e)) {
        hurtPlayer();
        return;
      }
    }

    for (const c of state.crystals) {
      if (c.collected) continue;
      const box = { x: c.x - 12, y: c.y - 12, w: 24, h: 24 };
      if (aabb(player, box)) {
        c.collected = true;
        state.score += 100;
        sfx.play("crystal");
        particles.emit(c.x, c.y, "#5ce1e6", 12, 130);
        achievements.unlock("first_crystal");
      }
    }

    if (state.checkpoint && !state.checkpoint.activated) {
      const cpBox = { x: state.checkpoint.x - 16, y: state.checkpoint.y - 44, w: 32, h: 44 };
      if (aabb(player, cpBox)) {
        state.checkpoint.activated = true;
        sfx.play("crystal");
        particles.emit(state.checkpoint.x, state.checkpoint.y - 24, "#34d399", 14, 120);
        showNotice("Checkpoint Synchronized", 1.5);
      }
    }

    const portalBox = {
      x: state.level.portal.x - 22,
      y: state.level.portal.y - 36,
      w: 44,
      h: 72
    };
    if (aabb(player, portalBox)) {
      // Checkpoint Beacon
    if (state.checkpoint) {
      const cp = state.checkpoint;
      ctx.fillStyle = "#64748b";
      ctx.fillRect(cp.x - 3, cp.y - 38, 6, 38);
      ctx.fillStyle = cp.activated ? "#34d399" : "#94a3b8";
      ctx.beginPath();
      ctx.arc(cp.x, cp.y - 42, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    const collected = state.crystals.filter((c) => c.collected).length;
      const required = state.level.objective.requiredCrystals;
      if (collected < required) {
        showNotice(`Portal locked: collect ${required - collected} more Cryo-Crystal(s)!`, 1.4);
      } else {
        sfx.play("portal");
        state.score += 300;
        progression.recordLevelClear(state.level.id, state.score);
        if (state.level.id === 1) achievements.unlock("sector_clear");
        if (state.hearts === state.maxHearts) achievements.unlock("no_hit_clear");
        if (state.levelIndex + 1 < LEVEL_CONFIGS.length) {
          setMode(GAME_STATE.LEVEL_COMPLETE);
        } else {
          achievements.unlock("glacier_conquered");
          setMode(GAME_STATE.VICTORY);
        }
        return;
      }
    }

    particles.update(dt);
    camera.update(dt, player, state.level.width, state.level.height);
    updateHUD();
  }

  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const env = state.level ? state.level.environment : LEVEL_CONFIGS[0].environment;

    const sky = ctx.createLinearGradient(0, 0, 0, canvas.height);
    sky.addColorStop(0, env.skyTop);
    sky.addColorStop(0.55, env.skyMid);
    sky.addColorStop(1, env.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.globalAlpha = 0.22;
    const aurora = ctx.createLinearGradient(0, 40, canvas.width, 200);
    aurora.addColorStop(0, env.auroraColors[0]);
    aurora.addColorStop(0.5, env.auroraColors[1]);
    aurora.addColorStop(1, env.auroraColors[2]);
    ctx.fillStyle = aurora;
    ctx.beginPath();
    ctx.moveTo(0, 120);
    for (let x = 0; x <= canvas.width; x += 60) {
      const y = 95 + Math.sin(x * 0.008 + state.time * 0.9) * 28;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(canvas.width, 0);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = "rgba(224, 247, 255, 0.7)";
    for (const s of state.snow) {
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Parallax Glacial Peaks
    ctx.save();
    ctx.fillStyle = "rgba(7, 20, 38, 0.55)";
    const parallaxOffset = -(camera.x * 0.18) % 320;
    ctx.beginPath();
    ctx.moveTo(0, canvas.height);
    for (let x = parallaxOffset - 320; x <= canvas.width + 320; x += 160) {
      ctx.lineTo(x + 80, canvas.height - 190 - Math.sin(x * 0.01) * 35);
      ctx.lineTo(x + 160, canvas.height - 80);
    }
    ctx.lineTo(canvas.width, canvas.height);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    if (!state.level) return;

    ctx.save();
    const shakeX = camera.shake > 0 ? (Math.random() - 0.5) * 10 : 0;
    const shakeY = camera.shake > 0 ? (Math.random() - 0.5) * 10 : 0;
    ctx.translate(-camera.x + shakeX, -camera.y + shakeY);

    for (const p of state.platforms) {
      if (p.broken) continue;
      if (p.type === "ice") {
        ctx.fillStyle = "#67e8f9";
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.fillStyle = "#cffafe";
        ctx.fillRect(p.x, p.y, p.w, 5);
      } else if (p.type === "moving") {
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.strokeStyle = "#bae6fd";
        ctx.strokeRect(p.x + 1, p.y + 1, p.w - 2, p.h - 2);
      } else if (p.type === "crumble") {
        ctx.fillStyle = p.crumbleTimer > 0 ? "#fca5a5" : "#94a3b8";
        ctx.fillRect(p.x, p.y, p.w, p.h);
      } else {
        ctx.fillStyle = env.solidColor;
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.fillStyle = env.solidTrim;
        ctx.fillRect(p.x, p.y, p.w, 5);
      }
    }

    ctx.fillStyle = "#ff5c7a";
    for (const sp of state.level.spikes) {
      const count = Math.max(2, Math.floor(sp.w / 12));
      const step = sp.w / count;
      for (let i = 0; i < count; i++) {
        const sx = sp.x + i * step;
        ctx.beginPath();
        ctx.moveTo(sx, sp.y + sp.h);
        ctx.lineTo(sx + step / 2, sp.y);
        ctx.lineTo(sx + step, sp.y + sp.h);
        ctx.closePath();
        ctx.fill();
      }
    }

    for (const c of state.crystals) {
      if (c.collected) continue;
      const bobY = c.y + Math.sin(state.time * 4 + c.bob) * 5;
      ctx.save();
      ctx.translate(c.x, bobY);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = "#5ce1e6";
      ctx.fillRect(-8, -8, 16, 16);
      ctx.fillStyle = "#e0f2fe";
      ctx.fillRect(-4, -4, 8, 8);
      ctx.restore();
    }

    for (const e of state.enemies) {
      ctx.fillStyle = "#fb7185";
      ctx.fillRect(e.x, e.y, e.w, e.h);
      ctx.fillStyle = "#fff1f2";
      const eyeX = e.dir > 0 ? e.x + e.w - 9 : e.x + 4;
      ctx.fillRect(eyeX, e.y + 7, 5, 5);
    }

    // Checkpoint Beacon
    if (state.checkpoint) {
      const cp = state.checkpoint;
      ctx.fillStyle = "#64748b";
      ctx.fillRect(cp.x - 3, cp.y - 38, 6, 38);
      ctx.fillStyle = cp.activated ? "#34d399" : "#94a3b8";
      ctx.beginPath();
      ctx.arc(cp.x, cp.y - 42, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    const collected = state.crystals.filter((c) => c.collected).length;
    const portalUnlocked = collected >= state.level.objective.requiredCrystals;
    const px = state.level.portal.x;
    const py = state.level.portal.y;
    ctx.save();
    ctx.translate(px, py);
    const pulse = 1 + Math.sin(state.time * 5) * 0.08;
    ctx.scale(pulse, pulse);
    ctx.strokeStyle = portalUnlocked ? "#5ce1e6" : "#94a3b8";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 36, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = portalUnlocked ? "rgba(92, 225, 230, 0.28)" : "rgba(148, 163, 184, 0.18)";
    ctx.fill();
    ctx.restore();

    for (const a of particles.afterimages) {
      ctx.fillStyle = `rgba(92, 225, 230, ${a.life * 2.5})`;
      ctx.fillRect(a.x, a.y, player.w, player.h);
    }

    if (player.invulnTimer <= 0 || Math.floor(state.time * 18) % 2 === 0) {
      ctx.fillStyle = player.dashTimer > 0 ? "#5ce1e6" : "#e0f2fe";
      ctx.fillRect(player.x, player.y, player.w, player.h);
      ctx.fillStyle = "#0284c7";
      ctx.fillRect(player.x + 3, player.y + 18, player.w - 6, 14);
      ctx.fillStyle = "#0f172a";
      const visorX = player.facing > 0 ? player.x + 12 : player.x + 4;
      ctx.fillRect(visorX, player.y + 7, 12, 6);
    }

    for (const pt of particles.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
    }
    ctx.globalAlpha = 1;

    ctx.restore();

    // Sector Objective / Portal Hint Banner
    if (state.noticeTimer > 0 && state.mode === GAME_STATE.PLAYING) {
      ctx.save();
      ctx.fillStyle = "rgba(6, 18, 32, 0.78)";
      ctx.fillRect(canvas.width / 2 - 260, 62, 520, 32);
      ctx.strokeStyle = "rgba(125, 226, 255, 0.45)";
      ctx.strokeRect(canvas.width / 2 - 260, 62, 520, 32);
      ctx.fillStyle = "#eef9ff";
      ctx.font = "600 13px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(state.noticeText, canvas.width / 2, 78);
      ctx.restore();
    }
  }

  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.033, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  // --- Initialization & Event Binding ---
  input.bind(
    () => {
      if (state.mode === GAME_STATE.PLAYING) setMode(GAME_STATE.PAUSED);
      else if (state.mode === GAME_STATE.PAUSED) setMode(GAME_STATE.PLAYING);
    },
    () => {
      sfx.muted = !sfx.muted;
      UI.btnMute.textContent = sfx.muted ? "🔇" : "🔊";
    },
    () => sfx.init()
  );

  document.getElementById("btn-start").addEventListener("click", () => {
    sfx.init();
    state.score = 0;
    state.hearts = state.maxHearts;
    loadLevel(state.selectedStartIndex);
    setMode(GAME_STATE.PLAYING);
  });

  document.getElementById("btn-reset-save").addEventListener("click", () => {
    progression.reset();
    achievements.reset();
    state.selectedStartIndex = 0;
    renderSectorSelect();
  });

  document.getElementById("btn-resume").addEventListener("click", () => setMode(GAME_STATE.PLAYING));
  document.getElementById("btn-restart-level").addEventListener("click", () => {
    state.hearts = state.maxHearts;
    loadLevel(state.levelIndex);
    setMode(GAME_STATE.PLAYING);
  });
  document.getElementById("btn-quit").addEventListener("click", () => setMode(GAME_STATE.TITLE));

  document.getElementById("btn-next-level").addEventListener("click", () => {
    loadLevel(state.levelIndex + 1);
    setMode(GAME_STATE.PLAYING);
  });

  document.getElementById("btn-retry").addEventListener("click", () => {
    state.hearts = state.maxHearts;
    loadLevel(state.levelIndex);
    setMode(GAME_STATE.PLAYING);
  });
  document.getElementById("btn-gameover-title").addEventListener("click", () => setMode(GAME_STATE.TITLE));

  document.getElementById("btn-play-again").addEventListener("click", () => {
    state.score = 0;
    state.hearts = state.maxHearts;
    loadLevel(0);
    setMode(GAME_STATE.PLAYING);
  });

  UI.btnPause.addEventListener("click", () => {
    if (state.mode === GAME_STATE.PLAYING) setMode(GAME_STATE.PAUSED);
    else if (state.mode === GAME_STATE.PAUSED) setMode(GAME_STATE.PLAYING);
  });

  UI.btnMute.addEventListener("click", () => {
    sfx.muted = !sfx.muted;
    UI.btnMute.textContent = sfx.muted ? "🔇" : "🔊";
  });

  // Boot
  loadLevel(0);
  setMode(GAME_STATE.TITLE);
  requestAnimationFrame(loop);
})();
