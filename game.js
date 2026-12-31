(() => {
  "use strict";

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
    touch: document.getElementById("touch-controls")
  };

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

  const sfx = new SoundEngine();

  // --- Level Definitions ---
  // Types: "solid", "ice", "moving", "crumble"
  const LEVELS = [
    {
      name: "Sector 1: Frostline Shelf",
      width: 2400,
      height: 620,
      spawn: { x: 80, y: 400 },
      portal: { x: 2240, y: 270 },
      platforms: [
        { x: 0, y: 480, w: 420, h: 140, type: "solid" },
        { x: 490, y: 430, w: 220, h: 24, type: "ice" },
        { x: 780, y: 380, w: 180, h: 24, type: "solid" },
        { x: 1030, y: 350, w: 160, h: 22, type: "moving", dx: 120, dy: 0, speed: 1.5 },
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
      name: "Sector 2: Cryo-Crevasse",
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
      name: "Sector 3: Aperture Core",
      width: 3000,
      height: 660,
      spawn: { x: 70, y: 440 },
      portal: { x: 2830, y: 180 },
      platforms: [
        { x: 0, y: 520, w: 280, h: 140, type: "solid" },
        { x: 350, y: 460, w: 150, h: 22, type: "ice" },
        { x: 570, y: 400, w: 130, h: 22, type: "crumble" },
        { x: 780, y: 350, w: 150, h: 22, type: "moving", dx: 130, dy: 0, speed: 2.1 },
        { x: 1120, y: 330, w: 220, h: 24, type: "solid" },
        { x: 1410, y: 280, w: 130, h: 22, type: "crumble" },
        { x: 1610, y: 330, w: 150, h: 22, type: "moving", dx: 0, dy: 100, speed: 2.0 },
        { x: 1830, y: 270, w: 240, h: 24, type: "ice" },
        { x: 2140, y: 240, w: 130, h: 22, type: "crumble" },
        { x: 2350, y: 250, w: 220, h: 24, type: "solid" },
        { x: 2660, y: 250, w: 340, h: 410, type: "solid" }
      ],
      spikes: [
        { x: 400, y: 444, w: 48, h: 16 },
        { x: 1200, y: 314, w: 60, h: 16 },
        { x: 1920, y: 254, w: 56, h: 16 },
        { x: 2430, y: 234, w: 56, h: 16 }
      ],
      enemies: [
        { x: 1150, y: 302, minX: 1130, maxX: 1310, speed: 120 },
        { x: 1860, y: 242, minX: 1840, maxX: 2040, speed: 130 },
        { x: 2380, y: 222, minX: 2360, maxX: 2540, speed: 125 }
      ],
      crystals: [
        { x: 425, y: 400 },
        { x: 635, y: 345 },
        { x: 860, y: 290 },
        { x: 1230, y: 260 },
        { x: 1475, y: 225 },
        { x: 1685, y: 210 },
        { x: 1950, y: 200 },
        { x: 2205, y: 185 },
        { x: 2460, y: 180 },
        { x: 2740, y: 200 }
      ]
    }
  ];

  // --- Game State ---
  const state = {
    mode: "title", // title, playing, paused, levelComplete, gameover, victory
    levelIndex: 0,
    score: 0,
    hearts: 3,
    maxHearts: 3,
    cameraX: 0,
    cameraY: 0,
    shake: 0,
    time: 0,
    level: null,
    platforms: [],
    crystals: [],
    enemies: [],
    particles: [],
    snow: [],
    afterimages: []
  };

  const keys = {
    left: false,
    right: false,
    jumpPressed: false,
    jumpHeld: false,
    dashPressed: false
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

  // --- Snowfall Initialization ---
  for (let i = 0; i < 70; i++) {
    state.snow.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 1 + Math.random() * 2.4,
      speed: 22 + Math.random() * 40,
      drift: (Math.random() - 0.5) * 20
    });
  }

  function loadLevel(index) {
    const def = LEVELS[index];
    state.levelIndex = index;
    state.level = def;
    state.platforms = def.platforms.map((p) => ({
      ...p,
      baseX: p.x,
      baseY: p.y,
      crumbleTimer: 0,
      broken: false,
      respawnTimer: 0
    }));
    state.crystals = def.crystals.map((c) => ({ ...c, collected: false, bob: Math.random() * Math.PI * 2 }));
    state.enemies = def.enemies.map((e) => ({ ...e, w: 28, h: 28, dir: 1 }));
    state.particles = [];
    state.afterimages = [];

    respawnPlayer(true);
    updateHUD();
  }

  function respawnPlayer(resetCamera = false) {
    const sp = state.level.spawn;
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

    if (resetCamera) {
      state.cameraX = 0;
      state.cameraY = 0;
    }
  }

  function spawnParticles(x, y, color, count = 12, speed = 140) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const mag = (0.3 + Math.random() * 0.7) * speed;
      state.particles.push({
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

  function hurtPlayer() {
    if (player.invulnTimer > 0 || player.dashTimer > 0) return;
    state.hearts -= 1;
    state.shake = 0.25;
    sfx.play("hurt");
    spawnParticles(player.x + player.w / 2, player.y + player.h / 2, "#ff5c7a", 18, 180);
    updateHUD();

    if (state.hearts <= 0) {
      setMode("gameover");
    } else {
      respawnPlayer(false);
    }
  }

  function setMode(newMode) {
    state.mode = newMode;
    UI.title.classList.toggle("hidden", newMode !== "title");
    UI.pause.classList.toggle("hidden", newMode !== "paused");
    UI.levelComplete.classList.toggle("hidden", newMode !== "levelComplete");
    UI.gameover.classList.toggle("hidden", newMode !== "gameover");
    UI.victory.classList.toggle("hidden", newMode !== "victory");
    UI.hud.classList.toggle("hidden", newMode === "title");

    const isTouchDevice = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    UI.touch.classList.toggle("hidden", !isTouchDevice || newMode !== "playing");

    if (newMode === "levelComplete") {
      const collected = state.crystals.filter((c) => c.collected).length;
      UI.levelTitle.textContent = `${state.level.name} Cleared`;
      UI.levelStats.textContent = `Crystals: ${collected}/${state.crystals.length} • Total Score: ${state.score}`;
    } else if (newMode === "gameover") {
      UI.gameoverStats.textContent = `Reached ${state.level.name} • Score: ${state.score}`;
    } else if (newMode === "victory") {
      UI.victoryStats.textContent = `All 3 Sectors Synchronized! Final Score: ${state.score}`;
    }
  }

  function updateHUD() {
    UI.level.textContent = `${state.levelIndex + 1} / ${LEVELS.length}`;
    const collected = state.crystals.filter((c) => c.collected).length;
    UI.crystals.textContent = `${collected} / ${state.crystals.length}`;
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

  function aabb(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  // --- Update Loop ---
  function update(dt) {
    state.time += dt;

    // Update snow regardless of pause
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

    if (state.mode !== "playing") return;

    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt);
    if (player.invulnTimer > 0) player.invulnTimer = Math.max(0, player.invulnTimer - dt);
    if (player.dashCooldown > 0) player.dashCooldown = Math.max(0, player.dashCooldown - dt);

    // Update moving & crumbling platforms
    for (const p of state.platforms) {
      if (p.type === "moving") {
        const phase = Math.sin(state.time * p.speed);
        p.x = p.baseX + phase * (p.dx || 0);
        p.y = p.baseY + phase * (p.dy || 0);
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
            spawnParticles(p.x + p.w / 2, p.y + p.h / 2, "#b8f2ff", 10, 110);
          }
        }
      }
    }

    // Dash trigger
    if (keys.dashPressed && player.dashCooldown <= 0 && player.dashTimer <= 0) {
      player.dashTimer = 0.16;
      player.dashCooldown = 1.1;
      player.vy = 0;
      player.vx = player.facing * 560;
      sfx.play("dash");
      spawnParticles(player.x + player.w / 2, player.y + player.h / 2, "#5ce1e6", 14, 150);
    }
    keys.dashPressed = false;

    // Horizontal movement
    if (player.dashTimer > 0) {
      player.dashTimer -= dt;
      state.afterimages.push({ x: player.x, y: player.y, life: 0.2 });
    } else {
      const moveDir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      if (moveDir !== 0) player.facing = moveDir;

      const maxSpeed = 260;
      const accel = player.onIce ? 480 : 1900;
      const friction = player.onIce ? 140 : 1700;

      if (moveDir !== 0) {
        player.vx += moveDir * accel * dt;
        if (Math.abs(player.vx) > maxSpeed) player.vx = moveDir * maxSpeed;
      } else {
        const drop = friction * dt;
        if (Math.abs(player.vx) <= drop) player.vx = 0;
        else player.vx -= Math.sign(player.vx) * drop;
      }

      // Gravity
      player.vy += 1280 * dt;
      if (player.vy > 720) player.vy = 720;
    }

    // Jump buffering & coyote time
    if (keys.jumpPressed) {
      player.jumpBuffer = 0.12;
      keys.jumpPressed = false;
    } else if (player.jumpBuffer > 0) {
      player.jumpBuffer -= dt;
    }

    if (player.onGround) {
      player.coyoteTimer = 0.11;
      player.jumpsLeft = 2;
    } else if (player.coyoteTimer > 0) {
      player.coyoteTimer -= dt;
    }

    if (player.jumpBuffer > 0 && (player.coyoteTimer > 0 || player.jumpsLeft > 0)) {
      player.vy = -490;
      player.onGround = false;
      player.coyoteTimer = 0;
      player.jumpBuffer = 0;
      player.jumpsLeft = Math.max(0, player.jumpsLeft - 1);
      sfx.play("jump");
      spawnParticles(player.x + player.w / 2, player.y + player.h, "#b8f2ff", 8, 90);
    }

    // Move X & resolve collisions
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

    // Move Y & resolve collisions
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
          if (p.type === "crumble" && p.crumbleTimer === 0) {
            p.crumbleTimer = 0.55;
          }
        } else if (player.vy < 0) {
          player.y = p.y + p.h;
          player.vy = 0;
        }
      }
    }

    // Fall into abyss
    if (player.y > state.level.height + 60) {
      hurtPlayer();
      return;
    }

    // Spikes
    for (const sp of state.level.spikes) {
      if (aabb(player, sp)) {
        hurtPlayer();
        return;
      }
    }

    // Enemies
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

    // Crystals
    for (const c of state.crystals) {
      if (c.collected) continue;
      const box = { x: c.x - 12, y: c.y - 12, w: 24, h: 24 };
      if (aabb(player, box)) {
        c.collected = true;
        state.score += 100;
        sfx.play("crystal");
        spawnParticles(c.x, c.y, "#5ce1e6", 12, 130);
      }
    }

    // Portal
    const portalBox = {
      x: state.level.portal.x - 22,
      y: state.level.portal.y - 36,
      w: 44,
      h: 72
    };
    if (aabb(player, portalBox)) {
      sfx.play("portal");
      state.score += 300;
      if (state.levelIndex + 1 < LEVELS.length) {
        setMode("levelComplete");
      } else {
        setMode("victory");
      }
      return;
    }

    // Particles & afterimages
    state.particles = state.particles.filter((pt) => {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 240 * dt;
      pt.life -= dt;
      return pt.life > 0;
    });

    state.afterimages = state.afterimages.filter((a) => {
      a.life -= dt;
      return a.life > 0;
    });

    // Camera follow
    const targetX = Math.max(0, Math.min(state.level.width - canvas.width, player.x - canvas.width * 0.38));
    const targetY = Math.max(0, Math.min(state.level.height - canvas.height, player.y - canvas.height * 0.55));
    state.cameraX += (targetX - state.cameraX) * Math.min(1, dt * 8);
    state.cameraY += (targetY - state.cameraY) * Math.min(1, dt * 8);

    updateHUD();
  }

  // --- Render Loop ---
  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Sky & Aurora Gradient
    const sky = ctx.createLinearGradient(0, 0, 0, canvas.height);
    sky.addColorStop(0, "#05101f");
    sky.addColorStop(0.55, "#0b223d");
    sky.addColorStop(1, "#123456");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Distant Aurora Ribbon
    ctx.save();
    ctx.globalAlpha = 0.22;
    const aurora = ctx.createLinearGradient(0, 40, canvas.width, 200);
    aurora.addColorStop(0, "#38bdf8");
    aurora.addColorStop(0.5, "#5ce1e6");
    aurora.addColorStop(1, "#818cf8");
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

    // Snowfall
    ctx.fillStyle = "rgba(224, 247, 255, 0.7)";
    for (const s of state.snow) {
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!state.level) return;

    ctx.save();
    const shakeX = state.shake > 0 ? (Math.random() - 0.5) * 10 : 0;
    const shakeY = state.shake > 0 ? (Math.random() - 0.5) * 10 : 0;
    ctx.translate(-state.cameraX + shakeX, -state.cameraY + shakeY);

    // Platforms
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
        ctx.fillStyle = "#1e3a5f";
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.fillStyle = "#7dd3fc";
        ctx.fillRect(p.x, p.y, p.w, 5);
      }
    }

    // Spikes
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

    // Crystals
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

    // Enemies
    for (const e of state.enemies) {
      ctx.fillStyle = "#fb7185";
      ctx.fillRect(e.x, e.y, e.w, e.h);
      ctx.fillStyle = "#fff1f2";
      const eyeX = e.dir > 0 ? e.x + e.w - 9 : e.x + 4;
      ctx.fillRect(eyeX, e.y + 7, 5, 5);
    }

    // Extraction Portal
    const px = state.level.portal.x;
    const py = state.level.portal.y;
    ctx.save();
    ctx.translate(px, py);
    const pulse = 1 + Math.sin(state.time * 5) * 0.08;
    ctx.scale(pulse, pulse);
    ctx.strokeStyle = "#5ce1e6";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 36, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "rgba(92, 225, 230, 0.28)";
    ctx.fill();
    ctx.restore();

    // Dash Afterimages
    for (const a of state.afterimages) {
      ctx.fillStyle = `rgba(92, 225, 230, ${a.life * 2.5})`;
      ctx.fillRect(a.x, a.y, player.w, player.h);
    }

    // Player
    if (player.invulnTimer <= 0 || Math.floor(state.time * 18) % 2 === 0) {
      ctx.fillStyle = player.dashTimer > 0 ? "#5ce1e6" : "#e0f2fe";
      ctx.fillRect(player.x, player.y, player.w, player.h);
      ctx.fillStyle = "#0284c7";
      ctx.fillRect(player.x + 3, player.y + 18, player.w - 6, 14);
      // Visor
      ctx.fillStyle = "#0f172a";
      const visorX = player.facing > 0 ? player.x + 12 : player.x + 4;
      ctx.fillRect(visorX, player.y + 7, 12, 6);
    }

    // Particles
    for (const pt of state.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
    }
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.033, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  // --- Input Handling ---
  window.addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
      e.preventDefault();
    }
    if (e.code === "ArrowLeft" || e.code === "KeyA") keys.left = true;
    if (e.code === "ArrowRight" || e.code === "KeyD") keys.right = true;
    if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
      if (!keys.jumpHeld) keys.jumpPressed = true;
      keys.jumpHeld = true;
    }
    if (e.code === "ShiftLeft" || e.code === "ShiftRight" || e.code === "KeyK") {
      keys.dashPressed = true;
    }
    if (e.code === "KeyP" || e.code === "Escape") {
      if (state.mode === "playing") setMode("paused");
      else if (state.mode === "paused") setMode("playing");
    }
    if (e.code === "KeyM") {
      sfx.muted = !sfx.muted;
      UI.btnMute.textContent = sfx.muted ? "🔇" : "🔊";
    }
  });

  window.addEventListener("keyup", (e) => {
    if (e.code === "ArrowLeft" || e.code === "KeyA") keys.left = false;
    if (e.code === "ArrowRight" || e.code === "KeyD") keys.right = false;
    if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") keys.jumpHeld = false;
  });

  // Touch Controls
  document.querySelectorAll(".touch-btn").forEach((btn) => {
    const key = btn.dataset.key;
    btn.addEventListener("touchstart", (e) => {
      e.preventDefault();
      sfx.init();
      if (key === "left") keys.left = true;
      if (key === "right") keys.right = true;
      if (key === "jump") keys.jumpPressed = true;
      if (key === "dash") keys.dashPressed = true;
    });
    btn.addEventListener("touchend", (e) => {
      e.preventDefault();
      if (key === "left") keys.left = false;
      if (key === "right") keys.right = false;
    });
  });

  // UI Buttons
  document.getElementById("btn-start").addEventListener("click", () => {
    sfx.init();
    state.score = 0;
    state.hearts = state.maxHearts;
    loadLevel(0);
    setMode("playing");
  });

  document.getElementById("btn-resume").addEventListener("click", () => setMode("playing"));
  document.getElementById("btn-restart-level").addEventListener("click", () => {
    state.hearts = state.maxHearts;
    loadLevel(state.levelIndex);
    setMode("playing");
  });
  document.getElementById("btn-quit").addEventListener("click", () => setMode("title"));

  document.getElementById("btn-next-level").addEventListener("click", () => {
    loadLevel(state.levelIndex + 1);
    setMode("playing");
  });

  document.getElementById("btn-retry").addEventListener("click", () => {
    state.hearts = state.maxHearts;
    loadLevel(state.levelIndex);
    setMode("playing");
  });
  document.getElementById("btn-gameover-title").addEventListener("click", () => setMode("title"));

  document.getElementById("btn-play-again").addEventListener("click", () => {
    state.score = 0;
    state.hearts = state.maxHearts;
    loadLevel(0);
    setMode("playing");
  });

  UI.btnPause.addEventListener("click", () => {
    if (state.mode === "playing") setMode("paused");
    else if (state.mode === "paused") setMode("playing");
  });

  UI.btnMute.addEventListener("click", () => {
    sfx.muted = !sfx.muted;
    UI.btnMute.textContent = sfx.muted ? "🔇" : "🔊";
  });

  // Boot
  loadLevel(0);
  setMode("title");
  requestAnimationFrame(loop);
})();
