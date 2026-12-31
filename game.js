(() => {
  "use strict";

  const GAME_STATE = {
    TITLE: "title",
    LEVELS: "levels",
    ACHIEVEMENTS: "achievements",
    INSTRUCTIONS: "instructions",
    SETTINGS: "settings",
    PLAYING: "playing",
    PAUSED: "paused",
    LEVEL_COMPLETE: "levelComplete",
    GAME_OVER: "gameover",
    VICTORY: "victory"
  };

  const PROGRESSION_KEY = "glacier_aperture_expedition_v2";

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

  const ACHIEVEMENTS = [
    { id: "first_capture", title: "First Exposure", desc: "Capture your first glacial silhouette." },
    { id: "frostbound_clear", title: "Frostbound Explorer", desc: "Complete Level 1: Frostbound Ridge." },
    { id: "shadow_dancer", title: "Shadow Outrunner", desc: "Survive Shiver Pass against your 3s trailing shadow." },
    { id: "crystal_master", title: "Prism Navigator", desc: "Complete Crystal Veil without losing all integrity." },
    { id: "expedition_complete", title: "Aurora Crowned", desc: "Complete all 5 levels of Glacier Aperture." }
  ];

  // --- Five Independent Configuration-Driven Levels ---
  // Exact obstacle allocation:
  // L1: 0 obstacles (Tutorial)
  // L2: 1 obstacle type: 3s trailing shadow
  // L3: 1 obstacle type: rotating crystal barriers
  // L4: 2 obstacle types: 3s trailing shadow + falling icicles
  // L5: 2 obstacle types: 3s trailing shadow + rotating ice gates
  const LEVEL_CONFIGS = [
    {
      id: 1,
      name: "FROSTBOUND RIDGE",
      subtitle: "Tutorial • Zero Obstacles",
      difficulty: { label: "Tutorial", crumbleDelay: 0.8 },
      obstacles: { trailingShadow: false, crystalBarriers: [], fallingIcicles: [], iceGates: [] },
      environment: {
        skyTop: "#05101f", skyMid: "#0b223d", skyBottom: "#143a5e",
        auroraColors: ["#38bdf8", "#5ce1e6", "#818cf8"],
        snowCount: 55, snowSpeedMult: 0.85,
        solidColor: "#1b3b5c", solidTrim: "#8be9ff"
      },
      width: 2200,
      height: 600,
      spawn: { x: 80, y: 400 },
      portal: { x: 2040, y: 290 },
      platforms: [
        { x: 0, y: 480, w: 460, h: 120, type: "solid" },
        { x: 520, y: 430, w: 260, h: 26, type: "ice" },
        { x: 840, y: 380, w: 240, h: 26, type: "solid" },
        { x: 1140, y: 350, w: 200, h: 24, type: "moving", dx: 90, dy: 0, speed: 1.2 },
        { x: 1470, y: 340, w: 250, h: 26, type: "solid" },
        { x: 1780, y: 360, w: 420, h: 240, type: "solid" }
      ],
      silhouettes: [
        { x: 650, y: 375, label: "Glacial Stag" },
        { x: 1590, y: 285, label: "Ice Monolith" }
      ]
    },
    {
      id: 2,
      name: "SHIVER PASS",
      subtitle: "Easy • 3s Trailing Shadow",
      difficulty: { label: "Easy", crumbleDelay: 0.7 },
      obstacles: { trailingShadow: true, crystalBarriers: [], fallingIcicles: [], iceGates: [] },
      environment: {
        skyTop: "#061326", skyMid: "#0d294a", skyBottom: "#17426b",
        auroraColors: ["#22d3ee", "#34d399", "#60a5fa"],
        snowCount: 70, snowSpeedMult: 1.0,
        solidColor: "#1b3b5a", solidTrim: "#67e8f9"
      },
      width: 2500,
      height: 620,
      spawn: { x: 80, y: 410 },
      portal: { x: 2340, y: 230 },
      platforms: [
        { x: 0, y: 490, w: 360, h: 130, type: "solid" },
        { x: 430, y: 435, w: 220, h: 24, type: "ice" },
        { x: 720, y: 380, w: 210, h: 24, type: "solid" },
        { x: 1000, y: 340, w: 170, h: 22, type: "moving", dx: 110, dy: 0, speed: 1.5 },
        { x: 1330, y: 320, w: 220, h: 24, type: "ice" },
        { x: 1620, y: 360, w: 160, h: 22, type: "crumble" },
        { x: 1850, y: 300, w: 220, h: 24, type: "solid" },
        { x: 2140, y: 300, w: 360, h: 320, type: "solid" }
      ],
      silhouettes: [
        { x: 540, y: 380, label: "Frost Echo" },
        { x: 1440, y: 265, label: "Crevasse Spire" },
        { x: 1960, y: 245, label: "Pass Sentinel" }
      ]
    },
    {
      id: 3,
      name: "CRYSTAL VEIL",
      subtitle: "Easy–Medium • Rotating Crystal Barriers",
      difficulty: { label: "Easy–Medium", crumbleDelay: 0.6 },
      obstacles: {
        trailingShadow: false,
        crystalBarriers: [
          { x: 760, y: 310, radius: 52, speed: 1.9, angle: 0 },
          { x: 1420, y: 250, radius: 58, speed: -2.1, angle: 1.2 },
          { x: 2050, y: 230, radius: 56, speed: 2.2, angle: 0.5 }
        ],
        fallingIcicles: [],
        iceGates: []
      },
      environment: {
        skyTop: "#091026", skyMid: "#152042", skyBottom: "#1e3a5f",
        auroraColors: ["#a855f7", "#38bdf8", "#5ce1e6"],
        snowCount: 80, snowSpeedMult: 1.1,
        solidColor: "#242e57", solidTrim: "#a5b4fc"
      },
      width: 2650,
      height: 640,
      spawn: { x: 80, y: 420 },
      portal: { x: 2480, y: 210 },
      platforms: [
        { x: 0, y: 500, w: 320, h: 140, type: "solid" },
        { x: 390, y: 440, w: 180, h: 24, type: "ice" },
        { x: 640, y: 380, w: 240, h: 24, type: "solid" },
        { x: 960, y: 340, w: 160, h: 22, type: "moving", dx: 0, dy: 80, speed: 1.7 },
        { x: 1200, y: 310, w: 320, h: 24, type: "solid" },
        { x: 1590, y: 350, w: 150, h: 22, type: "crumble" },
        { x: 1820, y: 290, w: 320, h: 24, type: "ice" },
        { x: 2220, y: 280, w: 430, h: 360, type: "solid" }
      ],
      silhouettes: [
        { x: 480, y: 385, label: "Prism Shard" },
        { x: 1320, y: 255, label: "Veil Guardian" },
        { x: 1960, y: 235, label: "Crystal Core" }
      ]
    },
    {
      id: 4,
      name: "FROSTFALL ABYSS",
      subtitle: "Medium • Trailing Shadow & Falling Icicles",
      difficulty: { label: "Medium", crumbleDelay: 0.52 },
      obstacles: {
        trailingShadow: true,
        crystalBarriers: [],
        fallingIcicles: [
          { x: 560, y: 90, triggerRange: 110, speed: 340 },
          { x: 1180, y: 70, triggerRange: 120, speed: 370 },
          { x: 1860, y: 60, triggerRange: 120, speed: 390 },
          { x: 2380, y: 60, triggerRange: 120, speed: 400 }
        ],
        iceGates: []
      },
      environment: {
        skyTop: "#040b18", skyMid: "#091b33", skyBottom: "#0f2d4f",
        auroraColors: ["#06b6d4", "#3b82f6", "#2dd4bf"],
        snowCount: 95, snowSpeedMult: 1.25,
        solidColor: "#16304b", solidTrim: "#38bdf8"
      },
      width: 2850,
      height: 660,
      spawn: { x: 80, y: 440 },
      portal: { x: 2680, y: 180 },
      platforms: [
        { x: 0, y: 510, w: 280, h: 150, type: "solid" },
        { x: 350, y: 450, w: 160, h: 22, type: "crumble" },
        { x: 580, y: 400, w: 220, h: 24, type: "ice" },
        { x: 870, y: 350, w: 160, h: 22, type: "moving", dx: 120, dy: 0, speed: 1.9 },
        { x: 1140, y: 320, w: 260, h: 24, type: "solid" },
        { x: 1470, y: 350, w: 140, h: 22, type: "crumble" },
        { x: 1690, y: 290, w: 260, h: 24, type: "ice" },
        { x: 2020, y: 250, w: 150, h: 22, type: "moving", dx: 0, dy: 90, speed: 2.0 },
        { x: 2250, y: 250, w: 220, h: 24, type: "solid" },
        { x: 2540, y: 250, w: 310, h: 410, type: "solid" }
      ],
      silhouettes: [
        { x: 690, y: 345, label: "Abyssal Fang" },
        { x: 1280, y: 265, label: "Frozen Pillar" },
        { x: 1820, y: 235, label: "Rime Watcher" },
        { x: 2360, y: 195, label: "Deep Aperture" }
      ]
    },
    {
      id: 5,
      name: "AURORA CROWN",
      subtitle: "Medium–Hard • Trailing Shadow & Rotating Ice Gates",
      difficulty: { label: "Medium–Hard", crumbleDelay: 0.7 },
      obstacles: {
        trailingShadow: true,
        crystalBarriers: [],
        fallingIcicles: [],
        iceGates: [
          { x: 780, y: 300, length: 48, speed: 1.0, angle: 0 },
          { x: 2260, y: 200, length: 48, speed: -1.0, angle: 0.8 }
        ]
      },
      environment: {
        skyTop: "#080716", skyMid: "#131736", skyBottom: "#1b2b4e",
        auroraColors: ["#f472b6", "#38bdf8", "#5ce1e6"],
        snowCount: 110, snowSpeedMult: 1.35,
        solidColor: "#23254a", solidTrim: "#5ce1e6"
      },
      width: 3050,
      height: 680,
      spawn: { x: 80, y: 450 },
      portal: { x: 2880, y: 160 },
      platforms: [
        { x: 0, y: 520, w: 260, h: 160, type: "solid" },
        { x: 330, y: 460, w: 150, h: 22, type: "ice" },
        { x: 550, y: 400, w: 130, h: 22, type: "crumble" },
        { x: 740, y: 360, w: 220, h: 24, type: "solid" },
        { x: 1030, y: 320, w: 150, h: 22, type: "moving", dx: 130, dy: 0, speed: 2.1 },
        { x: 1360, y: 300, w: 260, h: 24, type: "ice" },
        { x: 1690, y: 330, w: 130, h: 22, type: "crumble" },
        { x: 1890, y: 270, w: 150, h: 22, type: "moving", dx: 0, dy: 100, speed: 2.1 },
        { x: 2120, y: 250, w: 260, h: 24, type: "solid" },
        { x: 2450, y: 230, w: 200, h: 24, type: "ice" },
        { x: 2720, y: 230, w: 330, h: 450, type: "solid" }
      ],
      silhouettes: [
        { x: 405, y: 405, label: "Crown Spark" },
        { x: 850, y: 305, label: "Gatekeeper" },
        { x: 1480, y: 245, label: "Aurora Spire" },
        { x: 2240, y: 195, label: "Zenith Prism" }
      ]
    }
  ];

  // --- Progression & Persistence ---
  class ProgressionStore {
    constructor() {
      this.data = this.load();
    }

    load() {
      const defaults = {
        unlockedLevel: 1,
        completedLevels: {},
        bestScores: {},
        bestTimes: {},
        totalCaptures: 0,
        achievements: {},
        volume: 0.7,
        muted: false
      };
      try {
        const raw = localStorage.getItem(PROGRESSION_KEY);
        if (!raw) return defaults;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== "object") return defaults;
        return {
          unlockedLevel: Math.max(1, Math.min(LEVEL_CONFIGS.length, Number(parsed.unlockedLevel) || 1)),
          completedLevels: parsed.completedLevels && typeof parsed.completedLevels === "object" ? parsed.completedLevels : {},
          bestScores: parsed.bestScores && typeof parsed.bestScores === "object" ? parsed.bestScores : {},
          bestTimes: parsed.bestTimes && typeof parsed.bestTimes === "object" ? parsed.bestTimes : {},
          totalCaptures: Math.max(0, Number(parsed.totalCaptures) || 0),
          achievements: parsed.achievements && typeof parsed.achievements === "object" ? parsed.achievements : {},
          volume: typeof parsed.volume === "number" ? Math.max(0, Math.min(1, parsed.volume)) : 0.7,
          muted: Boolean(parsed.muted)
        };
      } catch (_) {
        return defaults;
      }
    }

    save() {
      try {
        localStorage.setItem(PROGRESSION_KEY, JSON.stringify(this.data));
      } catch (_) {}
    }

    unlockAchievement(id, onUnlock) {
      if (!this.data.achievements[id]) {
        this.data.achievements[id] = true;
        this.save();
        const ach = ACHIEVEMENTS.find((a) => a.id === id);
        if (ach && onUnlock) onUnlock(ach);
      }
    }

    recordLevelClear(levelId, score, timeSec) {
      this.data.completedLevels[levelId] = true;
      this.data.unlockedLevel = Math.max(this.data.unlockedLevel, Math.min(LEVEL_CONFIGS.length, levelId + 1));
      this.data.bestScores[levelId] = Math.max(this.data.bestScores[levelId] || 0, score);
      if (!this.data.bestTimes[levelId] || timeSec < this.data.bestTimes[levelId]) {
        this.data.bestTimes[levelId] = timeSec;
      }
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
      this.irisPressed = false;
    }

    reset() {
      this.left = false;
      this.right = false;
      this.jumpPressed = false;
      this.jumpHeld = false;
      this.dashPressed = false;
      this.irisPressed = false;
    }

    bind(canvasEl, onPauseToggle, onMuteToggle, onAudioInit) {
      window.addEventListener("blur", () => this.reset());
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
        if (e.code === "KeyE" || e.code === "KeyF") {
          this.irisPressed = true;
        }
        if (e.code === "KeyP" || e.code === "Escape") onPauseToggle();
        if (e.code === "KeyM") onMuteToggle();
      });

      window.addEventListener("keyup", (e) => {
        if (e.code === "ArrowLeft" || e.code === "KeyA") this.left = false;
        if (e.code === "ArrowRight" || e.code === "KeyD") this.right = false;
        if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") this.jumpHeld = false;
      });

      canvasEl.addEventListener("mousedown", () => {
        onAudioInit();
        this.irisPressed = true;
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
          if (key === "iris") this.irisPressed = true;
        });
        btn.addEventListener("touchend", (e) => {
          e.preventDefault();
          if (key === "left") this.left = false;
          if (key === "right") this.right = false;
        });
        btn.addEventListener("touchcancel", (e) => {
          e.preventDefault();
          if (key === "left") this.left = false;
          if (key === "right") this.right = false;
        });
      });
    }

    consumeJump() {
      const v = this.jumpPressed;
      this.jumpPressed = false;
      return v;
    }

    consumeDash() {
      const v = this.dashPressed;
      this.dashPressed = false;
      return v;
    }

    consumeIris() {
      const v = this.irisPressed;
      this.irisPressed = false;
      return v;
    }
  }

  // --- Audio Engine ---
  class SoundEngine {
    constructor(volume = 0.7, muted = false) {
      this.ctx = null;
      this.volume = volume;
      this.muted = muted;
      this.ambienceGain = null;
      this.ambienceStarted = false;
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume();
      }
      if (this.ctx && !this.ambienceStarted) {
        this.startAmbience();
      }
    }

    startAmbience() {
      this.ambienceStarted = true;
      const bufferSize = this.ctx.sampleRate * 2;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 320;

      this.ambienceGain = this.ctx.createGain();
      this.ambienceGain.gain.value = 0;

      noise.connect(filter);
      filter.connect(this.ambienceGain);
      this.ambienceGain.connect(this.ctx.destination);
      noise.start();
    }

    setAmbienceActive(active) {
      if (!this.ambienceGain || !this.ctx) return;
      const target = active && !this.muted ? 0.035 * this.volume : 0;
      this.ambienceGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.15);
    }

    play(type) {
      if (this.muted || this.volume <= 0 || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      const v = this.volume;

      if (type === "jump") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(280, now);
        osc.frequency.exponentialRampToValueAtTime(560, now + 0.12);
        gain.gain.setValueAtTime(0.14 * v, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
        osc.start(now);
        osc.stop(now + 0.13);
      } else if (type === "dash") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(620, now);
        osc.frequency.exponentialRampToValueAtTime(190, now + 0.15);
        gain.gain.setValueAtTime(0.16 * v, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.start(now);
        osc.stop(now + 0.16);
      } else if (type === "capture") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.setValueAtTime(780, now + 0.06);
        osc.frequency.setValueAtTime(1040, now + 0.12);
        gain.gain.setValueAtTime(0.15 * v, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.start(now);
        osc.stop(now + 0.24);
      } else if (type === "hurt") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.exponentialRampToValueAtTime(70, now + 0.22);
        gain.gain.setValueAtTime(0.16 * v, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.start(now);
        osc.stop(now + 0.24);
      } else if (type === "portal") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(360, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.32);
        gain.gain.setValueAtTime(0.15 * v, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.start(now);
        osc.stop(now + 0.35);
      } else if (type === "warning") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(310, now + 0.12);
        gain.gain.setValueAtTime(0.1 * v, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
        osc.start(now);
        osc.stop(now + 0.13);
      }
    }
  }

  // --- Camera & Particles ---
  class CameraSystem {
    constructor(vw, vh) {
      this.x = 0;
      this.y = 0;
      this.vw = vw;
      this.vh = vh;
      this.shake = 0;
    }

    reset() {
      this.x = 0;
      this.y = 0;
      this.shake = 0;
    }

    triggerShake() {
      this.shake = 0;
    }

    update(dt, target, worldW, worldH) {
      if (this.shake > 0) this.shake = Math.max(0, this.shake - dt);
      const lookAhead = (target.facing || 1) * 45;
      const tx = Math.max(0, Math.min(worldW - this.vw, target.x + lookAhead - this.vw * 0.38));
      const ty = Math.max(0, Math.min(worldH - this.vh, target.y - this.vh * 0.55));
      this.x += (tx - this.x) * Math.min(1, dt * 7.5);
      this.y += (ty - this.y) * Math.min(1, dt * 7.5);
    }
  }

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
          x, y,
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

  // --- Main Game Setup ---
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const UI = {
    hud: document.getElementById("hud"),
    level: document.getElementById("hud-level"),
    captures: document.getElementById("hud-captures"),
    time: document.getElementById("hud-time"),
    score: document.getElementById("hud-score"),
    hearts: document.getElementById("hud-hearts"),
    iris: document.getElementById("hud-iris"),
    btnMute: document.getElementById("btn-mute"),
    btnPause: document.getElementById("btn-pause"),
    title: document.getElementById("overlay-title"),
    levels: document.getElementById("overlay-levels"),
    levelCards: document.getElementById("level-cards"),
    achievements: document.getElementById("overlay-achievements"),
    achievementsList: document.getElementById("achievements-list"),
    instructions: document.getElementById("overlay-instructions"),
    settings: document.getElementById("overlay-settings"),
    settingVolume: document.getElementById("setting-volume"),
    settingMute: document.getElementById("setting-mute"),
    pause: document.getElementById("overlay-pause"),
    levelComplete: document.getElementById("overlay-level"),
    levelTitle: document.getElementById("level-complete-title"),
    levelStats: document.getElementById("level-complete-stats"),
    gameover: document.getElementById("overlay-gameover"),
    gameoverStats: document.getElementById("gameover-stats"),
    victory: document.getElementById("overlay-victory"),
    victoryStats: document.getElementById("victory-stats"),
    toast: document.getElementById("achievement-toast"),
    toastName: document.getElementById("toast-name"),
    touch: document.getElementById("touch-controls"),
    statCleared: document.getElementById("stat-cleared"),
    statCaptures: document.getElementById("stat-captures"),
    statBestScore: document.getElementById("stat-best-score"),
    statAchievements: document.getElementById("stat-achievements")
  };

  const progression = new ProgressionStore();
  const sfx = new SoundEngine(progression.data.volume, progression.data.muted);
  const input = new InputManager();
  const camera = new CameraSystem(canvas.width, canvas.height);
  const particles = new ParticleSystem();

  UI.settingVolume.value = Math.round(progression.data.volume * 100);
  UI.settingMute.checked = progression.data.muted;
  UI.btnMute.textContent = progression.data.muted ? "🔇" : "🔊";

  const state = {
    mode: GAME_STATE.TITLE,
    returnMode: GAME_STATE.TITLE,
    levelIndex: 0,
    score: 0,
    hearts: 5,
    maxHearts: 5,
    time: 0,
    levelTime: 0,
    noticeTimer: 0,
    noticeText: "",
    irisFlash: 0,
    irisCooldown: 0,
    damageFlash: 0,
    entryFade: 0,
    checkpoint: null,
    captureRings: [],
    level: null,
    platforms: [],
    silhouettes: [],
    crystalBarriers: [],
    fallingIcicles: [],
    iceGates: [],
    snow: [],
    iceFragments: [],
    shadowHistory: [],
    shadowPos: null
  };

  const player = {
    x: 80, y: 400, w: 28, h: 40,
    vx: 0, vy: 0,
    facing: 1,
    onGround: false,
    onIce: false,
    coyoteTimer: 0,
    jumpBuffer: 0,
    jumpsLeft: 2,
    dashTimer: 0,
    dashCooldown: 0,
    invulnTimer: 0,
    walkCycle: 0,
    landSquash: 0
  };

  function aabb(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function showToast(ach) {
    UI.toastName.textContent = ach.title;
    UI.toast.classList.remove("hidden");
    setTimeout(() => UI.toast.classList.add("hidden"), 2800);
  }

  function showNotice(text, duration = 2.2) {
    state.noticeText = text;
    state.noticeTimer = duration;
  }

  function initSnow(count, speedMult) {
    state.snow = [];
    for (let i = 0; i < count; i++) {
      state.snow.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 1 + Math.random() * 2.4,
        speed: (22 + Math.random() * 40) * speedMult,
        drift: (Math.random() - 0.5) * 22
      });
    }
    state.iceFragments = [];
    for (let i = 0; i < 14; i++) {
      state.iceFragments.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: 3 + Math.random() * 4,
        vx: -12 - Math.random() * 18,
        vy: 6 + Math.random() * 10,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 1.4
      });
    }
  }

  function loadLevel(index) {
    const def = LEVEL_CONFIGS[index];
    state.levelIndex = index;
    state.level = def;
    state.levelTime = 0;
    state.checkpoint = null;
    state.shadowHistory = [];
    state.shadowPos = null;
    state.irisFlash = 0;
    state.entryFade = 0.5;

    state.platforms = def.platforms.map((p) => ({
      ...p, baseX: p.x, baseY: p.y, deltaX: 0, deltaY: 0,
      crumbleTimer: 0, broken: false, respawnTimer: 0
    }));

    state.silhouettes = def.silhouettes.map((s) => ({
      ...s, captured: false, bladeAngle: Math.random() * Math.PI * 2
    }));

    state.crystalBarriers = def.obstacles.crystalBarriers.map((b) => ({ ...b }));
    state.fallingIcicles = def.obstacles.fallingIcicles.map((ic) => ({
      ...ic, baseY: ic.y, currentY: ic.y, w: 18, h: 36, state: "idle", timer: 0
    }));
    state.iceGates = def.obstacles.iceGates.map((g) => ({ ...g }));

    particles.clear();
    initSnow(def.environment.snowCount, def.environment.snowSpeedMult);
    respawnPlayer(true);
    showNotice(`LEVEL ${def.id}: ${def.name} — ${def.subtitle}`, 3.2);
    updateHUD();
  }

  function respawnPlayer(resetCamera = false) {
    const sp = (!resetCamera && state.checkpoint) ? state.checkpoint : state.level.spawn;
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
    player.invulnTimer = 1.5;
    state.shadowHistory = [];
    state.shadowPos = null;
    for (const ic of state.fallingIcicles) {
      ic.currentY = ic.baseY;
      ic.state = "idle";
      ic.timer = 0;
    }
    if (resetCamera) camera.reset();
  }

  function hurtPlayer() {
    if (player.invulnTimer > 0 || player.dashTimer > 0) return;
    state.hearts -= 1;
    state.damageFlash = 0.28;
    camera.triggerShake(0.26);
    sfx.play("hurt");
    particles.emit(player.x + player.w / 2, player.y + player.h / 2, "#ff5c7a", 18, 180);
    updateHUD();
    if (state.hearts <= 0) {
      setMode(GAME_STATE.GAME_OVER);
    } else {
      respawnPlayer(false);
    }
  }

  function refreshProfileUI() {
    const clearedCount = Object.keys(progression.data.completedLevels).length;
    const bestScore = Object.values(progression.data.bestScores).reduce((a, b) => Math.max(a, b), 0);
    const achCount = Object.keys(progression.data.achievements).length;
    UI.statCleared.textContent = `${clearedCount} / ${LEVEL_CONFIGS.length}`;
    UI.statCaptures.textContent = String(progression.data.totalCaptures);
    UI.statBestScore.textContent = String(bestScore);
    UI.statAchievements.textContent = `${achCount} / ${ACHIEVEMENTS.length}`;

    UI.levelCards.innerHTML = "";
    LEVEL_CONFIGS.forEach((lvl, idx) => {
      const unlocked = lvl.id <= progression.data.unlockedLevel;
      const cleared = !!progression.data.completedLevels[lvl.id];
      const card = document.createElement("div");
      card.className = `level-card${unlocked ? "" : " locked"}`;
      const bestT = progression.data.bestTimes[lvl.id] ? formatTime(progression.data.bestTimes[lvl.id]) : "--:--";
      card.innerHTML = `
        <div class="level-card-title">${lvl.id}. ${lvl.name} ${cleared ? "✓" : ""}</div>
        <div class="level-card-meta">${lvl.subtitle}<br/>Best Time: ${bestT}</div>
      `;
      if (unlocked) {
        card.addEventListener("click", () => {
          sfx.init();
          state.score = 0;
          state.hearts = state.maxHearts;
          loadLevel(idx);
          setMode(GAME_STATE.PLAYING);
        });
      }
      UI.levelCards.appendChild(card);
    });

    UI.achievementsList.innerHTML = "";
    ACHIEVEMENTS.forEach((a) => {
      const unlocked = !!progression.data.achievements[a.id];
      const div = document.createElement("div");
      div.className = `ach-card${unlocked ? " unlocked" : ""}`;
      div.innerHTML = `
        <div class="ach-title">${unlocked ? "🏆" : "🔒"} ${a.title}</div>
        <div class="ach-desc">${a.desc}</div>
      `;
      UI.achievementsList.appendChild(div);
    });
  }

  function setMode(newMode) {
    if (newMode !== GAME_STATE.PLAYING) {
      input.reset();
    }
    sfx.setAmbienceActive(newMode === GAME_STATE.PLAYING);
    state.mode = newMode;
    UI.title.classList.toggle("hidden", newMode !== GAME_STATE.TITLE);
    UI.levels.classList.toggle("hidden", newMode !== GAME_STATE.LEVELS);
    UI.achievements.classList.toggle("hidden", newMode !== GAME_STATE.ACHIEVEMENTS);
    UI.instructions.classList.toggle("hidden", newMode !== GAME_STATE.INSTRUCTIONS);
    UI.settings.classList.toggle("hidden", newMode !== GAME_STATE.SETTINGS);
    UI.pause.classList.toggle("hidden", newMode !== GAME_STATE.PAUSED);
    UI.levelComplete.classList.toggle("hidden", newMode !== GAME_STATE.LEVEL_COMPLETE);
    UI.gameover.classList.toggle("hidden", newMode !== GAME_STATE.GAME_OVER);
    UI.victory.classList.toggle("hidden", newMode !== GAME_STATE.VICTORY);

    const inGameOverlay = [GAME_STATE.PLAYING, GAME_STATE.PAUSED].includes(newMode);
    UI.hud.classList.toggle("hidden", !inGameOverlay);

    const isTouchDevice = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    UI.touch.classList.toggle("hidden", !isTouchDevice || newMode !== GAME_STATE.PLAYING);

    if (newMode === GAME_STATE.TITLE || newMode === GAME_STATE.LEVELS || newMode === GAME_STATE.ACHIEVEMENTS) {
      refreshProfileUI();
    } else if (newMode === GAME_STATE.LEVEL_COMPLETE) {
      UI.levelTitle.textContent = `LEVEL ${state.level.id}: ${state.level.name} CLEARED`;
      UI.levelStats.textContent = `Time: ${formatTime(state.levelTime)} • Score: ${state.score}`;
    } else if (newMode === GAME_STATE.GAME_OVER) {
      UI.gameoverStats.textContent = `Sector ${state.level.id}: ${state.level.name} • Score: ${state.score}`;
    } else if (newMode === GAME_STATE.VICTORY) {
      UI.victoryStats.textContent = `All 5 Arctic Sectors Completed! Final Score: ${state.score}`;
    }
  }

  const lastHud = {
    level: "",
    captures: "",
    time: "",
    score: "",
    hearts: -1,
    dashPct: -1
  };

  function updateHUD() {
    const levelText = `${state.levelIndex + 1} / ${LEVEL_CONFIGS.length}`;
    if (lastHud.level !== levelText) {
      lastHud.level = levelText;
      UI.level.textContent = levelText;
    }

    const captured = state.silhouettes.filter((s) => s.captured).length;
    const total = state.silhouettes.length;
    const capText = captured >= total ? `${captured} / ${total} ✓` : `${captured} / ${total}`;
    if (lastHud.captures !== capText) {
      lastHud.captures = capText;
      UI.captures.textContent = capText;
      UI.captures.style.color = captured >= total ? "#34d399" : "";
    }

    const timeText = formatTime(state.levelTime);
    if (lastHud.time !== timeText) {
      lastHud.time = timeText;
      UI.time.textContent = timeText;
    }

    const scoreText = String(state.score);
    if (lastHud.score !== scoreText) {
      lastHud.score = scoreText;
      UI.score.textContent = scoreText;
    }

    if (lastHud.hearts !== state.hearts) {
      lastHud.hearts = state.hearts;
      UI.hearts.innerHTML = "";
      for (let i = 0; i < state.maxHearts; i++) {
        const span = document.createElement("span");
        span.textContent = i < state.hearts ? "🩵" : "🖤";
        UI.hearts.appendChild(span);
      }
    }

    const dashPct = Math.round(Math.max(0, Math.min(1, 1 - player.dashCooldown / 1.1)) * 100);
    if (lastHud.dashPct !== dashPct) {
      lastHud.dashPct = dashPct;
      UI.iris.style.width = `${dashPct}%`;
    }
  }

  function attemptIrisCapture() {
    if (state.irisCooldown > 0) return;
    state.irisCooldown = 0.35;
    state.irisFlash = 0.22;
    let capturedAny = false;
    const px = player.x + player.w / 2;
    const py = player.y + player.h / 2;

    for (const s of state.silhouettes) {
      if (s.captured) continue;
      const dist = Math.hypot(px - s.x, py - s.y);
      if (dist <= 75) {
        s.captured = true;
        capturedAny = true;
        if (state.level.id === 5) {
          state.checkpoint = { x: s.x - player.w / 2, y: s.y - player.h / 2 };
        }
        state.score += 250;
        progression.data.totalCaptures += 1;
        progression.save();
        progression.unlockAchievement("first_capture", showToast);
        sfx.play("capture");
        particles.emit(s.x, s.y, "#34d399", 22, 180);
        state.captureRings.push({ x: s.x, y: s.y, r: 16, life: 0.45 });
        showNotice(`Captured: ${s.label}! (+250)`, 1.8);
      }
    }

    if (capturedAny) {
      updateHUD();
    } else {
      sfx.play("dash");
    }
  }

  function update(dt) {
    state.time += dt;
    if (state.noticeTimer > 0) state.noticeTimer = Math.max(0, state.noticeTimer - dt);
    if (state.irisFlash > 0) state.irisFlash = Math.max(0, state.irisFlash - dt);
    if (state.entryFade > 0) state.entryFade = Math.max(0, state.entryFade - dt);
    if (state.damageFlash > 0) state.damageFlash = Math.max(0, state.damageFlash - dt);
    if (state.irisCooldown > 0) state.irisCooldown = Math.max(0, state.irisCooldown - dt);
    state.captureRings = state.captureRings.filter((r) => {
      r.r += 90 * dt;
      r.life -= dt;
      return r.life > 0;
    });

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

    for (const f of state.iceFragments) {
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.rot += f.vRot * dt;
      if (f.x < -10) f.x = canvas.width + 10;
      if (f.y > canvas.height + 10) f.y = -10;
    }

    if (state.mode !== GAME_STATE.PLAYING) return;

    state.levelTime += dt;
    if (player.invulnTimer > 0) player.invulnTimer = Math.max(0, player.invulnTimer - dt);
    if (player.dashCooldown > 0) player.dashCooldown = Math.max(0, player.dashCooldown - dt);
    if (player.landSquash > 0) player.landSquash = Math.max(0, player.landSquash - dt * 5);

    for (const s of state.silhouettes) {
      s.bladeAngle += dt * (s.captured ? 0.4 : 1.6);
    }

    if (input.consumeIris()) {
      attemptIrisCapture();
    }

    // Platforms
    for (const p of state.platforms) {
      p.deltaX = 0;
      p.deltaY = 0;
      if (p.type === "moving") {
        const phase = Math.sin(state.time * p.speed);
        const nx = p.baseX + phase * (p.dx || 0);
        const ny = p.baseY + phase * (p.dy || 0);
        p.deltaX = nx - p.x;
        p.deltaY = ny - p.y;
        p.x = nx;
        p.y = ny;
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

    // Dash
    if (input.consumeDash() && player.dashCooldown <= 0 && player.dashTimer <= 0) {
      player.dashTimer = 0.16;
      player.dashCooldown = 1.1;
      player.vy = 0;
      player.vx = player.facing * 560;
      sfx.play("dash");
      particles.emit(player.x + player.w / 2, player.y + player.h / 2, "#5ce1e6", 14, 150);
    }

    // Movement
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
        const reversing = Math.sign(player.vx) !== 0 && Math.sign(player.vx) !== moveDir;
        player.vx += moveDir * (reversing ? accel * 1.45 : accel) * dt;
        if (Math.abs(player.vx) > PHYSICS.maxRunSpeed) player.vx = moveDir * PHYSICS.maxRunSpeed;
        if (player.onGround) player.walkCycle += dt * 12;
      } else {
        const drop = decel * dt;
        if (Math.abs(player.vx) <= drop) player.vx = 0;
        else player.vx -= Math.sign(player.vx) * drop;
      }

      if (!input.jumpHeld && player.vy < -140) {
        player.vy *= Math.pow(PHYSICS.jumpCutMult, dt * 16);
      }

      const grav = player.vy > 0 ? PHYSICS.gravity * PHYSICS.fallGravityMult : PHYSICS.gravity;
      player.vy += grav * dt;
      if (player.vy > PHYSICS.maxFallSpeed) player.vy = PHYSICS.maxFallSpeed;
    }

    if (input.consumeJump()) player.jumpBuffer = PHYSICS.jumpBufferTime;
    else if (player.jumpBuffer > 0) player.jumpBuffer -= dt;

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

    const wasOnGround = player.onGround;

    player.x += player.vx * dt;
    if (player.x < 0) { player.x = 0; player.vx = 0; }
    if (player.x + player.w > state.level.width) { player.x = state.level.width - player.w; player.vx = 0; }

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
          if (!wasOnGround) {
            player.landSquash = 1;
            particles.emit(player.x + player.w / 2, player.y + player.h, "#d6f6ff", 6, 70);
          }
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

    // Obstacle 1: Three-Second Trailing Shadow
    if (state.level.obstacles.trailingShadow) {
      state.shadowHistory.push({ t: state.levelTime, x: player.x, y: player.y });
      const targetTime = state.levelTime - 3.0;
      while (state.shadowHistory.length > 1 && state.shadowHistory[1].t <= targetTime) {
        state.shadowHistory.shift();
      }
      if (state.levelTime >= 3.0 && state.shadowHistory.length > 0) {
        state.shadowPos = state.shadowHistory[0];
        const shadowBox = { x: state.shadowPos.x + 4, y: state.shadowPos.y + 4, w: player.w - 8, h: player.h - 8 };
        if (aabb(player, shadowBox)) {
          hurtPlayer();
          return;
        }
      }
    }

    // Obstacle 2: Rotating Crystal Barriers (Level 3)
    for (const b of state.crystalBarriers) {
      b.angle += b.speed * dt;
      const tipX = b.x + Math.cos(b.angle) * b.radius;
      const tipY = b.y + Math.sin(b.angle) * b.radius;
      const orbBox = { x: tipX - 12, y: tipY - 12, w: 24, h: 24 };
      if (aabb(player, orbBox)) {
        hurtPlayer();
        return;
      }
    }

    // Obstacle 3: Falling Icicles (Level 4) with 0.45s warning shake
    for (const ic of state.fallingIcicles) {
      if (ic.state === "idle") {
        if (Math.abs((player.x + player.w / 2) - ic.x) < ic.triggerRange && player.y > ic.currentY) {
          ic.state = "warning";
          ic.timer = 0.45;
          sfx.play("warning");
        }
      } else if (ic.state === "warning") {
        ic.timer -= dt;
        if (ic.timer <= 0) {
          ic.state = "falling";
        }
      } else if (ic.state === "falling") {
        ic.currentY += ic.speed * dt;
        const icBox = { x: ic.x - ic.w / 2, y: ic.currentY, w: ic.w, h: ic.h };
        if (aabb(player, icBox)) {
          hurtPlayer();
          return;
        }
        if (ic.currentY > state.level.height) {
          ic.state = "respawn";
          ic.timer = 2.0;
        }
      } else if (ic.state === "respawn") {
        ic.timer -= dt;
        if (ic.timer <= 0) {
          ic.currentY = ic.baseY;
          ic.state = "idle";
        }
      }
    }

    // Obstacle 4: Rotating Ice Gates (Level 5)
    for (const g of state.iceGates) {
      g.angle += g.speed * dt;
      for (let step = -1; step <= 1; step += 2) {
        const gx = g.x + Math.cos(g.angle) * (g.length * 0.65 * step);
        const gy = g.y + Math.sin(g.angle) * (g.length * 0.65 * step);
        const gateBox = { x: gx - 12, y: gy - 12, w: 24, h: 24 };
        if (aabb(player, gateBox)) {
          hurtPlayer();
          return;
        }
      }
    }

    // Portal
    const portalBox = { x: state.level.portal.x - 24, y: state.level.portal.y - 38, w: 48, h: 76 };
    if (aabb(player, portalBox)) {
      const captured = state.silhouettes.filter((s) => s.captured).length;
      if (captured < state.silhouettes.length) {
        showNotice(`Portal locked: capture ${state.silhouettes.length - captured} more Silhouette(s)!`, 1.4);
      } else {
        sfx.play("portal");
        state.score += 400;
        progression.recordLevelClear(state.level.id, state.score, state.levelTime);
        if (state.level.id === 1) progression.unlockAchievement("frostbound_clear", showToast);
        if (state.level.id === 2) progression.unlockAchievement("shadow_dancer", showToast);
        if (state.level.id === 3) progression.unlockAchievement("crystal_master", showToast);
        if (state.level.id === 5) progression.unlockAchievement("expedition_complete", showToast);

        if (state.levelIndex + 1 < LEVEL_CONFIGS.length) {
          setMode(GAME_STATE.LEVEL_COMPLETE);
        } else {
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

    // Sky & Atmospheric Horizon Glow
    const sky = ctx.createLinearGradient(0, 0, 0, canvas.height);
    sky.addColorStop(0, env.skyTop);
    sky.addColorStop(0.55, env.skyMid);
    sky.addColorStop(1, env.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Aurora Borealis Ribbons
    ctx.save();
    ctx.globalAlpha = 0.24;
    const aurora = ctx.createLinearGradient(0, 30, canvas.width, 190);
    aurora.addColorStop(0, env.auroraColors[0]);
    aurora.addColorStop(0.5, env.auroraColors[1]);
    aurora.addColorStop(1, env.auroraColors[2]);
    ctx.fillStyle = aurora;
    ctx.beginPath();
    ctx.moveTo(0, 130);
    for (let x = 0; x <= canvas.width; x += 60) {
      ctx.lineTo(x, 95 + Math.sin(x * 0.008 + state.time * 0.9) * 28);
    }
    ctx.lineTo(canvas.width, 0);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Layer 1: Distant Frozen Mountain Ranges (0.12x parallax)
    ctx.fillStyle = "rgba(10, 26, 48, 0.78)";
    ctx.beginPath();
    ctx.moveTo(0, canvas.height);
    const mOffset = (camera.x * 0.12) % 160;
    for (let x = -160; x <= canvas.width + 160; x += 80) {
      const peak = 270 + Math.sin((x + mOffset) * 0.015 + 1.2) * 58 + Math.cos((x + mOffset) * 0.03) * 18;
      ctx.lineTo(x - mOffset, peak);
    }
    ctx.lineTo(canvas.width, canvas.height);
    ctx.closePath();
    ctx.fill();

    // Layer 2: Mid-Ground Glaciers & Crystal Cave Formations (0.28x parallax)
    ctx.fillStyle = "rgba(18, 46, 78, 0.62)";
    ctx.beginPath();
    ctx.moveTo(0, canvas.height);
    const gOffset = (camera.x * 0.28) % 200;
    for (let x = -200; x <= canvas.width + 200; x += 100) {
      const ridge = 355 + Math.sin((x + gOffset) * 0.02 + 2.5) * 42;
      ctx.lineTo(x - gOffset, ridge);
    }
    ctx.lineTo(canvas.width, canvas.height);
    ctx.closePath();
    ctx.fill();

    // Hanging Crystal Cave Icicles in upper background
    ctx.fillStyle = "rgba(125, 226, 255, 0.12)";
    const cOffset = (camera.x * 0.2) % 180;
    for (let x = -180; x <= canvas.width + 180; x += 180) {
      const cx = x - cOffset;
      ctx.beginPath();
      ctx.moveTo(cx, 0);
      ctx.lineTo(cx + 35, 0);
      ctx.lineTo(cx + 17, 52 + Math.sin(x * 0.1) * 16);
      ctx.closePath();
      ctx.fill();
    }

    // Atmospheric Horizon Mist
    const mist = ctx.createLinearGradient(0, canvas.height - 160, 0, canvas.height);
    mist.addColorStop(0, "rgba(186, 230, 253, 0)");
    mist.addColorStop(1, "rgba(186, 230, 253, 0.12)");
    ctx.fillStyle = mist;
    ctx.fillRect(0, canvas.height - 160, canvas.width, 160);

    // Snowfall & Drifting Ice Fragments
    ctx.fillStyle = "rgba(224, 247, 255, 0.75)";
    for (const s of state.snow) {
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "rgba(186, 230, 253, 0.28)";
    for (const f of state.iceFragments) {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rot);
      ctx.fillRect(-f.size / 2, -f.size / 2, f.size, f.size);
      ctx.restore();
    }

    if (!state.level) return;

    ctx.save();
    ctx.translate(-Math.round(camera.x), -Math.round(camera.y));

    // Platforms with crystalline facets, snow caps & reflections
    for (const p of state.platforms) {
      if (p.broken) continue;
      // Subtle drop shadow for depth
      ctx.fillStyle = "rgba(2, 8, 18, 0.35)";
      ctx.fillRect(p.x + 3, p.y + 4, p.w, p.h);

      if (p.type === "ice") {
        ctx.fillStyle = "#67e8f9";
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.fillStyle = "#ecfeff";
        ctx.fillRect(p.x, p.y, p.w, 6);
        // Specular ice reflection streak
        ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
        ctx.fillRect(p.x + 8, p.y + 9, Math.max(12, p.w - 16), 3);
      } else if (p.type === "moving") {
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.fillStyle = "#e0f2fe";
        ctx.fillRect(p.x, p.y, p.w, 4);
        ctx.strokeStyle = "#bae6fd";
        ctx.strokeRect(p.x + 1, p.y + 1, p.w - 2, p.h - 2);
      } else if (p.type === "crumble") {
        ctx.fillStyle = p.crumbleTimer > 0 ? "#fca5a5" : "#94a3b8";
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.fillStyle = "rgba(255, 255, 255, 0.3)";
        ctx.fillRect(p.x, p.y, p.w, 4);
      } else {
        ctx.fillStyle = env.solidColor;
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.fillStyle = env.solidTrim;
        ctx.fillRect(p.x, p.y, p.w, 6);
        // Crystalline facet highlight
        ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
        ctx.fillRect(p.x + 6, p.y + 10, Math.max(10, p.w - 12), 4);
      }
    }

    // Silhouette Targets with Rotating Iris Shutter Blades & Alignment Indicator
    const pCenterX = player.x + player.w / 2;
    const pCenterY = player.y + player.h / 2;
    for (const s of state.silhouettes) {
      const inRange = !s.captured && Math.hypot(pCenterX - s.x, pCenterY - s.y) <= 75;
      ctx.save();
      ctx.translate(s.x, s.y);

      // Outer optical alignment ring when player is in range
      if (inRange) {
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, 29 + Math.sin(state.time * 8) * 2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = "#fef08a";
        ctx.font = "700 10px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("E / CLICK", 0, -34);
      }

      ctx.strokeStyle = s.captured ? "#34d399" : (inRange ? "#fde047" : "#5ce1e6");
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.stroke();

      // Rotating shutter blades
      for (let i = 0; i < 6; i++) {
        const ang = s.bladeAngle + (i * Math.PI) / 3;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * (s.captured ? 4 : 10), Math.sin(ang) * (s.captured ? 4 : 10));
        ctx.lineTo(Math.cos(ang + 0.45) * 20, Math.sin(ang + 0.45) * 20);
        ctx.stroke();
      }

      ctx.fillStyle = s.captured ? "rgba(52, 211, 153, 0.28)" : (inRange ? "rgba(253, 224, 71, 0.22)" : "rgba(92, 225, 230, 0.2)");
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 3s Trailing Shadow
    if (state.shadowPos) {
      ctx.save();
      ctx.globalAlpha = 0.65;
      ctx.fillStyle = "#f43f5e";
      ctx.fillRect(state.shadowPos.x, state.shadowPos.y, player.w, player.h);
      ctx.strokeStyle = "#fda4af";
      ctx.strokeRect(state.shadowPos.x, state.shadowPos.y, player.w, player.h);
      ctx.restore();
    }

    // Rotating Crystal Barriers (L3)
    for (const b of state.crystalBarriers) {
      const tipX = b.x + Math.cos(b.angle) * b.radius;
      const tipY = b.y + Math.sin(b.angle) * b.radius;
      ctx.strokeStyle = "rgba(167, 139, 250, 0.55)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(b.x, b.y);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();
      ctx.fillStyle = "#c084fc";
      ctx.beginPath();
      ctx.arc(tipX, tipY, 12, 0, Math.PI * 2);
      ctx.fill();
    }

    // Falling Icicles (L4)
    for (const ic of state.fallingIcicles) {
      if (ic.state === "respawn") continue;
      const shakeOffset = ic.state === "warning" ? Math.sin(state.time * 55) * 3 : 0;
      ctx.fillStyle = ic.state === "warning" ? "#fda4af" : "#bae6fd";
      ctx.beginPath();
      ctx.moveTo(ic.x - ic.w / 2 + shakeOffset, ic.currentY);
      ctx.lineTo(ic.x + ic.w / 2 + shakeOffset, ic.currentY);
      ctx.lineTo(ic.x + shakeOffset, ic.currentY + ic.h);
      ctx.closePath();
      ctx.fill();
    }

    // Rotating Ice Gates (L5) with glowing center hub
    for (const g of state.iceGates) {
      const x1 = g.x + Math.cos(g.angle) * g.length;
      const y1 = g.y + Math.sin(g.angle) * g.length;
      const x2 = g.x - Math.cos(g.angle) * g.length;
      const y2 = g.y - Math.sin(g.angle) * g.length;
      ctx.strokeStyle = "#f472b6";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.fillStyle = "#fdf2f8";
      ctx.beginPath();
      ctx.arc(g.x, g.y, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    // Extraction Portal
    const captured = state.silhouettes.filter((s) => s.captured).length;
    const portalUnlocked = captured >= state.silhouettes.length;
    ctx.save();
    ctx.translate(state.level.portal.x, state.level.portal.y);
    const pulse = 1 + Math.sin(state.time * 5) * 0.08;
    ctx.scale(pulse, pulse);
    ctx.strokeStyle = portalUnlocked ? "#5ce1e6" : "#94a3b8";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, 0, 24, 38, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = portalUnlocked ? "rgba(92, 225, 230, 0.3)" : "rgba(148, 163, 184, 0.16)";
    ctx.fill();
    ctx.restore();

    // Afterimages
    for (const a of particles.afterimages) {
      ctx.fillStyle = `rgba(92, 225, 230, ${a.life * 2.5})`;
      ctx.fillRect(a.x, a.y, player.w, player.h);
    }

    // Articulated Player Character
    if (player.invulnTimer <= 0 || Math.floor(state.time * 18) % 2 === 0) {
      drawPlayer(ctx);
    }

    // Capture Confirmation Rings
    for (const r of state.captureRings) {
      ctx.strokeStyle = `rgba(52, 211, 153, ${r.life * 2})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Particles
    for (const pt of particles.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
    }
    ctx.globalAlpha = 1;

    ctx.restore();

    // Iris Capture Flash & Level Entry Fade
    if (state.irisFlash > 0) {
      ctx.fillStyle = `rgba(214, 246, 255, ${state.irisFlash * 1.4})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    if (state.damageFlash > 0) {
      ctx.fillStyle = `rgba(255, 92, 122, ${state.damageFlash * 0.9})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    if (state.entryFade > 0) {
      ctx.fillStyle = `rgba(4, 11, 22, ${state.entryFade * 1.6})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // Notice Banner
    if (state.noticeTimer > 0 && state.mode === GAME_STATE.PLAYING) {
      ctx.save();
      ctx.fillStyle = "rgba(6, 18, 32, 0.82)";
      ctx.fillRect(canvas.width / 2 - 270, 62, 540, 32);
      ctx.strokeStyle = "rgba(125, 226, 255, 0.45)";
      ctx.strokeRect(canvas.width / 2 - 270, 62, 540, 32);
      ctx.fillStyle = "#eef9ff";
      ctx.font = "600 13px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(state.noticeText, canvas.width / 2, 78);
      ctx.restore();
    }
  }

  function drawPlayer(c) {
    c.save();
    const squash = player.landSquash * 0.14;
    const isMoving = player.onGround && Math.abs(player.vx) > 15;
    const speedRatio = Math.min(1, Math.abs(player.vx) / PHYSICS.maxRunSpeed);
    const idleBob = !isMoving && player.onGround ? Math.sin(state.time * 3.2) * 1.2 : 0;
    const lean = isMoving ? player.facing * speedRatio * 0.08 : 0;

    c.translate(player.x + player.w / 2, player.y + player.h);
    c.rotate(lean);
    c.scale(1 + squash, 1 - squash);

    // Flowing Scarf Tail
    const scarfWave = Math.sin(state.time * 10) * (isMoving ? 3.5 : 1.2);
    c.fillStyle = "#f43f5e";
    c.beginPath();
    c.moveTo(-player.facing * 6, -27 + idleBob);
    c.lineTo(-player.facing * (15 + speedRatio * 7), -24 + scarfWave + idleBob);
    c.lineTo(-player.facing * (13 + speedRatio * 5), -20 + scarfWave + idleBob);
    c.lineTo(-player.facing * 5, -23 + idleBob);
    c.closePath();
    c.fill();

    // Articulated Legs & Boots
    const stride = isMoving ? Math.sin(player.walkCycle) * 5.5 : 0;
    const airOffset = !player.onGround ? (player.vy < 0 ? -2 : 2) : 0;
    c.fillStyle = "#0f172a";
    c.fillRect(-8 + stride, -10 + airOffset, 6, 10 - Math.max(0, airOffset));
    c.fillRect(2 - stride, -10 - airOffset * 0.5, 6, 10);
    c.fillStyle = "#38bdf8";
    c.fillRect(-8 + stride, -3, 6, 3);
    c.fillRect(2 - stride, -3, 6, 3);

    // Backpack
    c.fillStyle = "#1e293b";
    c.fillRect(-player.facing * 12 - 3, -27 + idleBob, 6, 15);

    // Parka Torso & Fur Trim
    c.fillStyle = player.dashTimer > 0 ? "#5ce1e6" : "#0284c7";
    c.fillRect(-11, -28 + idleBob, 22, 19);
    c.fillStyle = "#e0f2fe";
    c.fillRect(-11, -12 + idleBob, 22, 3);

    // Scarf Collar
    c.fillStyle = "#f43f5e";
    c.fillRect(-10, -29 + idleBob, 20, 4);

    // Hood & Glowing Visor
    c.fillStyle = "#e0f2fe";
    c.fillRect(-11, -40 + idleBob, 22, 12);
    c.fillStyle = "#0f172a";
    const vx = player.facing > 0 ? -1 : -9;
    c.fillRect(vx, -36 + idleBob, 10, 5);
    c.fillStyle = state.irisFlash > 0 ? "#ffffff" : "#5ce1e6";
    c.fillRect(vx + (player.facing > 0 ? 5 : 1), -35 + idleBob, 4, 3);

    c.restore();
  }

  let lastTime = performance.now();
  let accumulator = 0;
  const FIXED_DT = 1 / 120;

  function loop(now) {
    const frameDt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    accumulator += frameDt;

    while (accumulator >= FIXED_DT) {
      update(FIXED_DT);
      accumulator -= FIXED_DT;
    }

    render();
    requestAnimationFrame(loop);
  }

  // --- Event Bindings ---
  input.bind(
    canvas,
    () => {
      if (state.mode === GAME_STATE.PLAYING) setMode(GAME_STATE.PAUSED);
      else if (state.mode === GAME_STATE.PAUSED) setMode(GAME_STATE.PLAYING);
    },
    () => {
      sfx.muted = !sfx.muted;
      progression.data.muted = sfx.muted;
      progression.save();
      UI.settingMute.checked = sfx.muted;
      UI.btnMute.textContent = sfx.muted ? "🔇" : "🔊";
    },
    () => sfx.init()
  );

  document.getElementById("btn-play-now").addEventListener("click", () => {
    sfx.init();
    state.score = 0;
    state.hearts = state.maxHearts;
    loadLevel(0);
    setMode(GAME_STATE.PLAYING);
  });

  document.getElementById("btn-levels").addEventListener("click", () => setMode(GAME_STATE.LEVELS));
  document.getElementById("btn-levels-back").addEventListener("click", () => setMode(GAME_STATE.TITLE));
  document.getElementById("btn-achievements").addEventListener("click", () => setMode(GAME_STATE.ACHIEVEMENTS));
  document.getElementById("btn-achievements-back").addEventListener("click", () => setMode(GAME_STATE.TITLE));
  document.getElementById("btn-instructions").addEventListener("click", () => setMode(GAME_STATE.INSTRUCTIONS));
  document.getElementById("btn-instructions-back").addEventListener("click", () => setMode(GAME_STATE.TITLE));

  document.getElementById("btn-settings").addEventListener("click", () => {
    state.returnMode = GAME_STATE.TITLE;
    setMode(GAME_STATE.SETTINGS);
  });
  document.getElementById("btn-settings-hud").addEventListener("click", () => {
    state.returnMode = GAME_STATE.PAUSED;
    setMode(GAME_STATE.SETTINGS);
  });
  document.getElementById("btn-settings-back").addEventListener("click", () => {
    sfx.volume = Number(UI.settingVolume.value) / 100;
    sfx.muted = UI.settingMute.checked;
    progression.data.volume = sfx.volume;
    progression.data.muted = sfx.muted;
    progression.save();
    UI.btnMute.textContent = sfx.muted ? "🔇" : "🔊";
    setMode(state.returnMode);
  });

  document.getElementById("btn-resume").addEventListener("click", () => setMode(GAME_STATE.PLAYING));
  document.getElementById("btn-restart-level").addEventListener("click", () => {
    state.hearts = state.maxHearts;
    loadLevel(state.levelIndex);
    setMode(GAME_STATE.PLAYING);
  });
  document.getElementById("btn-quit").addEventListener("click", () => setMode(GAME_STATE.TITLE));

  document.getElementById("btn-next-level").addEventListener("click", () => {
    state.hearts = state.maxHearts;
    loadLevel(state.levelIndex + 1);
    setMode(GAME_STATE.PLAYING);
  });
  document.getElementById("btn-level-menu").addEventListener("click", () => setMode(GAME_STATE.TITLE));

  document.getElementById("btn-retry").addEventListener("click", () => {
    state.hearts = state.maxHearts;
    loadLevel(state.levelIndex);
    setMode(GAME_STATE.PLAYING);
  });

  window.addEventListener("keydown", (e) => {
    if (e.code === "Enter" && state.mode === GAME_STATE.GAME_OVER) {
      e.preventDefault();
      state.hearts = state.maxHearts;
      loadLevel(state.levelIndex);
      setMode(GAME_STATE.PLAYING);
    }
  });
  document.getElementById("btn-gameover-title").addEventListener("click", () => setMode(GAME_STATE.TITLE));

  document.getElementById("btn-play-again").addEventListener("click", () => {
    state.score = 0;
    state.hearts = state.maxHearts;
    loadLevel(0);
    setMode(GAME_STATE.PLAYING);
  });
  document.getElementById("btn-victory-menu").addEventListener("click", () => setMode(GAME_STATE.TITLE));

  UI.btnPause.addEventListener("click", () => {
    if (state.mode === GAME_STATE.PLAYING) setMode(GAME_STATE.PAUSED);
    else if (state.mode === GAME_STATE.PAUSED) setMode(GAME_STATE.PLAYING);
  });

  UI.btnMute.addEventListener("click", () => {
    sfx.muted = !sfx.muted;
    progression.data.muted = sfx.muted;
    progression.save();
    UI.settingMute.checked = sfx.muted;
    UI.btnMute.textContent = sfx.muted ? "🔇" : "🔊";
  });

  // Boot
  loadLevel(0);
  setMode(GAME_STATE.TITLE);
  requestAnimationFrame(loop);
})();
