(function () {
  "use strict";

  const modal = document.getElementById("bot-game-modal");
  const panel = document.getElementById("game-modal-panel");
  const canvas = document.getElementById("space-game-canvas");
  const navBtn = document.getElementById("nav-game-btn");
  const botCardBtn = document.getElementById("bot-game-btn");
  const closeBtn = document.getElementById("game-close-btn");
  const exitBtn = document.getElementById("game-exit-btn");
  const restartBtn = document.getElementById("game-restart-btn");
  const soundBtn = document.getElementById("game-sound-btn");
  const soundOnIcon = document.getElementById("game-sound-on-icon");
  const soundOffIcon = document.getElementById("game-sound-off-icon");

  const scoreEl = document.getElementById("game-score-val");
  const bestEl = document.getElementById("game-best-val");
  const waveEl = document.getElementById("game-wave-val");
  const livesEl = document.getElementById("game-lives-val");
  const gameOverOverlay = document.getElementById("game-over-overlay");
  const gameOverReasonEl = document.getElementById("game-over-reason");
  const finalScoreEl = document.getElementById("game-final-score");
  const finalKillsEl = document.getElementById("game-final-kills");
  const finalBestEl = document.getElementById("game-final-best");

  const touchLeftBtn = document.getElementById("touch-left-btn");
  const touchRightBtn = document.getElementById("touch-right-btn");
  const touchFireBtn = document.getElementById("touch-fire-btn");

  if (!modal || !canvas || !canvas.getContext) return;

  const ctx = canvas.getContext("2d");
  const W = 760;
  const H = 430;
  const STORAGE_BEST_KEY = "ia01-asteroid-best";

  let soundEnabled = true;
  let audioCtx = null;

  function ensureAudio() {
    if (!soundEnabled) return null;
    try {
      if (!audioCtx) {
        const AudioCtor = window.AudioContext || window.webkitAudioContext;
        if (AudioCtor) audioCtx = new AudioCtor();
      }
      if (audioCtx && audioCtx.state === "suspended") {
        audioCtx.resume();
      }
      return audioCtx;
    } catch {
      return null;
    }
  }

  function playSfx(type) {
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime;

    try {
      if (type === "laser") {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(760, now);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.085);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start(now);
        osc.stop(now + 0.095);
      } else if (type === "boom") {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.16);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start(now);
        osc.stop(now + 0.18);
      } else if (type === "hit") {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(210, now);
        osc.frequency.exponentialRampToValueAtTime(70, now + 0.24);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start(now);
        osc.stop(now + 0.26);
      } else if (type === "lose") {
        [240, 180, 120].forEach((freq, idx) => {
          const osc = ac.createOscillator();
          const gain = ac.createGain();
          osc.type = "sawtooth";
          const start = now + idx * 0.12;
          osc.frequency.setValueAtTime(freq, start);
          osc.frequency.exponentialRampToValueAtTime(freq * 0.65, start + 0.14);
          gain.gain.setValueAtTime(0.11, start);
          gain.gain.exponentialRampToValueAtTime(0.001, start + 0.16);
          osc.connect(gain);
          gain.connect(ac.destination);
          osc.start(start);
          osc.stop(start + 0.17);
        });
      }
    } catch {
      // Ignore Web Audio errors
    }
  }

  function loadBestScore() {
    try {
      return parseInt(localStorage.getItem(STORAGE_BEST_KEY) || "0", 10) || 0;
    } catch {
      return 0;
    }
  }

  function saveBestScore(val) {
    try {
      localStorage.setItem(STORAGE_BEST_KEY, String(val));
    } catch {}
  }

  // Game State
  let isOpen = false;
  let isGameOver = false;
  let rafId = null;
  let lastTime = 0;

  let score = 0;
  let bestScore = loadBestScore();
  let kills = 0;
  let wave = 1;
  let lives = 3;
  let invulnTimer = 0;
  let fireCooldown = 0;
  let muzzleTimer = 0;
  let spawnTimer = 0.75;
  let shakeTimer = 0;
  let shakeIntensity = 0;
  let damageFlash = 0;
  let gameElapsed = 0;

  const player = {
    x: W / 2,
    y: H - 54,
    vx: 0,
    vy: 0,
    radius: 17,
    tilt: 0,
  };

  const keys = {
    left: false,
    right: false,
    up: false,
    down: false,
    fire: false,
  };

  const pointerState = {
    active: false,
    x: W / 2,
    y: H - 54,
    firing: false,
  };

  const stars = Array.from({ length: 70 }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    size: 0.9 + Math.random() * 1.8,
    speed: 18 + Math.random() * 58,
    alpha: 0.35 + Math.random() * 0.65,
    tint: Math.random() > 0.8 ? "#BEF264" : Math.random() > 0.65 ? "#34D399" : "#F5F6EE",
  }));

  let lasers = [];
  let asteroids = [];
  let particles = [];
  let floatingTexts = [];

  function syncHud() {
    if (scoreEl) scoreEl.textContent = String(score);
    if (bestEl) bestEl.textContent = String(bestScore);
    if (waveEl) waveEl.textContent = String(wave);
    if (livesEl) {
      livesEl.setAttribute("aria-label", `${lives} shields remaining`);
      livesEl.innerHTML = [0, 1, 2]
        .map((i) => `<span class="shield-pip${i < lives ? "" : " is-lost"}"></span>`)
        .join("");
    }
  }

  function createAsteroidPolygon(radius) {
    const count = 9 + Math.floor(Math.random() * 4);
    const verts = [];
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      const jitter = 0.72 + Math.random() * 0.34;
      verts.push([Math.cos(ang) * radius * jitter, Math.sin(ang) * radius * jitter]);
    }
    return verts;
  }

  function spawnAsteroid(opts = {}) {
    const tierRoll = Math.random();
    let tier = opts.tier;
    if (!tier) {
      if (wave >= 2 && tierRoll > 0.78) tier = "large";
      else if (tierRoll > 0.42) tier = "medium";
      else tier = "small";
    }

    const radius =
      opts.radius ||
      (tier === "large"
        ? 30 + Math.random() * 7
        : tier === "medium"
          ? 21 + Math.random() * 5
          : 13 + Math.random() * 4);
    const maxHp = opts.hp || (tier === "large" ? 3 : tier === "medium" ? 2 : 1);
    const points = tier === "large" ? 35 : tier === "medium" ? 20 : 15;

    const x = opts.x !== undefined ? opts.x : 34 + Math.random() * (W - 68);
    const y = opts.y !== undefined ? opts.y : -radius - 12;

    const speedBase =
      (tier === "large" ? 72 : tier === "medium" ? 105 : 145) + (wave - 1) * 18;
    const speed = opts.speed || speedBase + Math.random() * 35;

    // Bias horizontal drift gently toward the player's current X so asteroids come toward you
    const toPlayerX = player.x - x;
    const aimFactor = tier === "small" ? 0.32 : 0.20;
    const vx =
      opts.vx !== undefined
        ? opts.vx
        : Math.max(-95, Math.min(95, (toPlayerX / H) * speed * aimFactor + (Math.random() - 0.5) * 44));

    asteroids.push({
      x,
      y,
      vx,
      vy: opts.vy !== undefined ? opts.vy : speed,
      radius,
      hp: maxHp,
      maxHp,
      points,
      tier,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 2.2,
      verts: createAsteroidPolygon(radius),
      flashTimer: 0,
    });
  }

  function spawnParticles(x, y, color, count, speed = 140) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const mag = (0.3 + Math.random() * 0.9) * speed;
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * mag,
        vy: Math.sin(ang) * mag,
        size: 2 + Math.random() * 3.5,
        life: 0.32 + Math.random() * 0.34,
        maxLife: 0.66,
        color,
      });
    }
  }

  function addFloatingText(x, y, text, color) {
    floatingTexts.push({
      x,
      y,
      text,
      color,
      life: 0.72,
      maxLife: 0.72,
    });
  }

  function fireLasers() {
    if (fireCooldown > 0 || isGameOver) return;
    fireCooldown = 0.165;
    muzzleTimer = 0.08;
    lasers.push(
      { x: player.x - 13, y: player.y - 16, vy: -690 },
      { x: player.x + 13, y: player.y - 16, vy: -690 }
    );
    playSfx("laser");
  }

  function applyDamage(reason) {
    lives = Math.max(0, lives - 1);
    invulnTimer = 1.1;
    damageFlash = 0.45;
    shakeTimer = 0.26;
    shakeIntensity = 7;
    syncHud();

    if (lives <= 0) {
      triggerGameOver(reason);
    } else {
      playSfx("hit");
      addFloatingText(player.x, player.y - 26, "-1 SHIELD", "#FB923C");
    }
  }

  function triggerGameOver(reason) {
    isGameOver = true;
    playSfx("lose");
    spawnParticles(player.x, player.y, "#FB923C", 26, 220);
    spawnParticles(player.x, player.y, "#BEF264", 18, 170);

    if (score > bestScore) {
      bestScore = score;
      saveBestScore(bestScore);
    }
    syncHud();

    if (gameOverReasonEl) gameOverReasonEl.textContent = reason;
    if (finalScoreEl) finalScoreEl.textContent = String(score);
    if (finalKillsEl) finalKillsEl.textContent = String(kills);
    if (finalBestEl) finalBestEl.textContent = String(bestScore);

    if (gameOverOverlay) {
      gameOverOverlay.classList.remove("hidden");
      gameOverOverlay.classList.add("flex");
    }
  }

  function resetGame() {
    isGameOver = false;
    score = 0;
    kills = 0;
    wave = 1;
    lives = 3;
    invulnTimer = 0;
    fireCooldown = 0;
    muzzleTimer = 0;
    spawnTimer = 0.55;
    shakeTimer = 0;
    damageFlash = 0;
    gameElapsed = 0;

    player.x = W / 2;
    player.y = H - 54;
    player.vx = 0;
    player.vy = 0;
    player.tilt = 0;

    lasers = [];
    asteroids = [];
    particles = [];
    floatingTexts = [];

    if (gameOverOverlay) {
      gameOverOverlay.classList.add("hidden");
      gameOverOverlay.classList.remove("flex");
    }
    syncHud();
  }

  function resizeCanvasDpr() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== W * dpr || canvas.height !== H * dpr) {
      canvas.width = W * dpr;
      canvas.height = H * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function updateGame(dt) {
    gameElapsed += dt;

    // Always animate parallax stars & particles even after game over
    stars.forEach((s) => {
      s.y += s.speed * dt;
      if (s.y > H + 4) {
        s.y = -4;
        s.x = Math.random() * W;
      }
    });

    particles = particles.filter((p) => {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.96;
      p.vy *= 0.96;
      return p.life > 0;
    });

    floatingTexts = floatingTexts.filter((ft) => {
      ft.life -= dt;
      ft.y -= 34 * dt;
      return ft.life > 0;
    });

    if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);
    if (damageFlash > 0) damageFlash = Math.max(0, damageFlash - dt);

    if (isGameOver) return;

    if (invulnTimer > 0) invulnTimer = Math.max(0, invulnTimer - dt);
    if (fireCooldown > 0) fireCooldown = Math.max(0, fireCooldown - dt);
    if (muzzleTimer > 0) muzzleTimer = Math.max(0, muzzleTimer - dt);

    // Player movement: Keyboard takes priority when pressed; otherwise smooth pointer follow
    const moveSpeed = 390;
    let dx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    let dy = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);

    if (dx !== 0 || dy !== 0) {
      pointerState.active = false;
      const len = Math.hypot(dx, dy);
      player.vx = (dx / len) * moveSpeed;
      player.vy = (dy / len) * (moveSpeed * 0.78);
      player.x += player.vx * dt;
      player.y += player.vy * dt;
    } else if (pointerState.active) {
      const targetX = Math.max(26, Math.min(W - 26, pointerState.x));
      const targetY = Math.max(H * 0.56, Math.min(H - 36, pointerState.y));
      const prevX = player.x;
      player.x += (targetX - player.x) * Math.min(1, dt * 15);
      player.y += (targetY - player.y) * Math.min(1, dt * 15);
      player.vx = (player.x - prevX) / Math.max(0.001, dt);
    } else {
      player.vx *= 0.82;
      player.vy *= 0.82;
    }

    player.x = Math.max(26, Math.min(W - 26, player.x));
    player.y = Math.max(H * 0.56, Math.min(H - 36, player.y));
    player.tilt += (Math.max(-0.26, Math.min(0.26, player.vx * 0.0007)) - player.tilt) * Math.min(1, dt * 12);

    if (keys.fire || pointerState.firing) {
      fireLasers();
    }

    // Spawn incoming asteroids
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnAsteroid();
      const baseInterval = Math.max(0.38, 1.15 - (wave - 1) * 0.11);
      spawnTimer = baseInterval * (0.75 + Math.random() * 0.5);
    }

    // Move lasers
    lasers = lasers.filter((l) => {
      l.y += l.vy * dt;
      return l.y > -24;
    });

    // Update asteroids & collisions
    const nextAsteroids = [];
    for (let i = 0; i < asteroids.length; i++) {
      const a = asteroids[i];
      a.x += a.vx * dt;
      a.y += a.vy * dt;
      a.angle += a.spin * dt;
      if (a.flashTimer > 0) a.flashTimer = Math.max(0, a.flashTimer - dt);

      // Keep inside side walls cleanly
      if (a.x < a.radius + 6) {
        a.x = a.radius + 6;
        a.vx = Math.abs(a.vx);
      } else if (a.x > W - a.radius - 6) {
        a.x = W - a.radius - 6;
        a.vx = -Math.abs(a.vx);
      }

      // Laser vs Asteroid check
      let destroyed = false;
      for (let j = lasers.length - 1; j >= 0; j--) {
        const l = lasers[j];
        const dist = Math.hypot(l.x - a.x, l.y - a.y);
        if (dist < a.radius + 5) {
          lasers.splice(j, 1);
          a.hp -= 1;
          a.flashTimer = 0.09;
          spawnParticles(l.x, l.y, "#BEF264", 6, 110);

          if (a.hp <= 0) {
            destroyed = true;
            kills += 1;
            score += a.points;
            if (score > bestScore) {
              bestScore = score;
              saveBestScore(bestScore);
            }
            const nextWave = Math.floor(score / 180) + 1;
            if (nextWave > wave) {
              wave = nextWave;
              addFloatingText(W / 2, 76, `WAVE ${wave}`, "#34D399");
            }
            syncHud();

            playSfx("boom");
            shakeTimer = Math.max(shakeTimer, 0.10);
            shakeIntensity = Math.max(shakeIntensity, 2.5);
            spawnParticles(a.x, a.y, "#FB923C", 12, 165);
            spawnParticles(a.x, a.y, "#BCC89C", 10, 120);
            addFloatingText(a.x, a.y, `+${a.points}`, "#BEF264");

            // Large meteors split into 2 small fast fragments
            if (a.tier === "large") {
              spawnAsteroid({
                tier: "small",
                radius: 13,
                hp: 1,
                x: a.x - 12,
                y: a.y,
                vx: -55 + Math.random() * 20,
                vy: a.vy + 45,
              });
              spawnAsteroid({
                tier: "small",
                radius: 13,
                hp: 1,
                x: a.x + 12,
                y: a.y,
                vx: 55 - Math.random() * 20,
                vy: a.vy + 45,
              });
            }
            break;
          }
        }
      }
      if (destroyed) continue;

      // Direct collision with IA-01 robot
      const playerDist = Math.hypot(a.x - player.x, a.y - player.y);
      if (playerDist < a.radius + player.radius) {
        spawnParticles(a.x, a.y, "#FB923C", 16, 180);
        if (invulnTimer <= 0) {
          applyDamage("An incoming asteroid slammed straight into IA-01!");
        }
        continue;
      }

      // Asteroid passed defense line at bottom
      if (a.y - a.radius > H) {
        applyDamage("Asteroids slipped past IA-01 and breached your space defense line!");
        continue;
      }

      nextAsteroids.push(a);
    }
    asteroids = nextAsteroids;
  }

  function drawSpaceRobot() {
    if (invulnTimer > 0 && Math.floor(gameElapsed * 18) % 2 === 0) {
      return;
    }

    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.tilt);

    // Thruster flames underneath boots
    const flameLen = 10 + Math.sin(gameElapsed * 35) * 4;
    ctx.fillStyle = "#34D399";
    ctx.beginPath();
    ctx.moveTo(-10, 17);
    ctx.lineTo(-4, 17);
    ctx.lineTo(-7, 17 + flameLen);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(4, 17);
    ctx.lineTo(10, 17);
    ctx.lineTo(7, 17 + flameLen);
    ctx.closePath();
    ctx.fill();

    // Twin laser emitter blasters (left & right)
    ctx.fillStyle = "#2F3828";
    ctx.fillRect(-16, -11, 6, 14);
    ctx.fillRect(10, -11, 6, 14);
    ctx.fillStyle = "#BEF264";
    ctx.fillRect(-15, -14, 4, 4);
    ctx.fillRect(11, -14, 4, 4);

    if (muzzleTimer > 0) {
      ctx.fillStyle = "rgba(190, 242, 100, 0.85)";
      ctx.beginPath();
      ctx.arc(-13, -16, 6, 0, Math.PI * 2);
      ctx.arc(13, -16, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Obsidian torso + emerald core
    ctx.fillStyle = "#1D2418";
    ctx.strokeStyle = "#BCC89C";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-11, -2, 22, 18, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#34D399";
    ctx.beginPath();
    ctx.arc(0, 7, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Sage-olive helmet & orange ear pods
    ctx.fillStyle = "#FB923C";
    ctx.fillRect(-16, -15, 3, 7);
    ctx.fillRect(13, -15, 3, 7);

    ctx.fillStyle = "#BCC89C";
    ctx.beginPath();
    ctx.roundRect(-13, -20, 26, 17, 6);
    ctx.fill();

    // Top antenna
    ctx.strokeStyle = "#BCC89C";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(0, -26);
    ctx.stroke();
    ctx.fillStyle = "#BEF264";
    ctx.beginPath();
    ctx.arc(0, -27, 2.4, 0, Math.PI * 2);
    ctx.fill();

    // Glossy visor & lime eyes
    ctx.fillStyle = "#060805";
    ctx.beginPath();
    ctx.roundRect(-10, -17, 20, 11, 3.5);
    ctx.fill();

    ctx.fillStyle = "#BEF264";
    ctx.fillRect(-6.5, -14, 4, 5);
    ctx.fillRect(2.5, -14, 4, 5);

    ctx.restore();
  }

  function renderGame() {
    resizeCanvasDpr();

    ctx.save();
    if (shakeTimer > 0) {
      const sx = (Math.random() - 0.5) * shakeIntensity * 2;
      const sy = (Math.random() - 0.5) * shakeIntensity * 2;
      ctx.translate(sx, sy);
    }

    // Space Backdrop
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.32, 30, W * 0.5, H * 0.5, W * 0.72);
    bg.addColorStop(0, "#141D0F");
    bg.addColorStop(0.55, "#0B0F08");
    bg.addColorStop(1, "#060805");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle analytical coordinate lines
    ctx.strokeStyle = "rgba(190, 242, 100, 0.035)";
    ctx.lineWidth = 1;
    for (let x = 40; x < W; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 40; y < H; y += 60) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Parallax Stars
    stars.forEach((s) => {
      ctx.globalAlpha = s.alpha * (0.75 + Math.sin(gameElapsed * 4 + s.x) * 0.25);
      ctx.fillStyle = s.tint;
      ctx.fillRect(s.x, s.y, s.size, s.size);
    });
    ctx.globalAlpha = 1;

    // Defense Perimeter Line
    ctx.save();
    ctx.setLineDash([7, 7]);
    ctx.strokeStyle = "rgba(251, 146, 60, 0.34)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(16, H - 16);
    ctx.lineTo(W - 16, H - 16);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = "600 9px 'JetBrains Mono', monospace";
    ctx.fillStyle = "rgba(251, 146, 60, 0.58)";
    ctx.fillText("DEFENSE PERIMETER", 20, H - 21);
    ctx.restore();

    // Lasers
    lasers.forEach((l) => {
      const grad = ctx.createLinearGradient(l.x, l.y - 16, l.x, l.y + 8);
      grad.addColorStop(0, "#F5F6EE");
      grad.addColorStop(0.45, "#BEF264");
      grad.addColorStop(1, "rgba(52, 211, 153, 0)");
      ctx.strokeStyle = grad;
      ctx.lineWidth = 3.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(l.x, l.y - 14);
      ctx.lineTo(l.x, l.y + 8);
      ctx.stroke();
    });

    // Asteroids
    asteroids.forEach((a) => {
      ctx.save();
      ctx.translate(a.x, a.y);
      ctx.rotate(a.angle);

      ctx.fillStyle = a.flashTimer > 0 ? "#BEF264" : "#242C1D";
      ctx.strokeStyle = a.hp < a.maxHp ? "#FB923C" : "#9AA87C";
      ctx.lineWidth = a.hp < a.maxHp ? 2.2 : 1.8;

      ctx.beginPath();
      a.verts.forEach(([vx, vy], idx) => {
        if (idx === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Asteroid crater & damage fracture details
      if (a.flashTimer <= 0) {
        ctx.fillStyle = "rgba(10, 12, 8, 0.48)";
        ctx.beginPath();
        ctx.arc(-a.radius * 0.25, -a.radius * 0.15, a.radius * 0.22, 0, Math.PI * 2);
        ctx.arc(a.radius * 0.28, a.radius * 0.22, a.radius * 0.15, 0, Math.PI * 2);
        ctx.fill();

        if (a.hp < a.maxHp) {
          ctx.strokeStyle = "#FB923C";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(-a.radius * 0.4, -a.radius * 0.2);
          ctx.lineTo(0, a.radius * 0.05);
          ctx.lineTo(a.radius * 0.35, -a.radius * 0.3);
          ctx.stroke();
        }
      }
      ctx.restore();
    });

    // Player Robot
    if (!isGameOver) {
      drawSpaceRobot();
    }

    // Explosion & hit particles
    particles.forEach((p) => {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
    });
    ctx.globalAlpha = 1;

    // Score & wave floating text
    ctx.font = "700 12px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    floatingTexts.forEach((ft) => {
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    });
    ctx.globalAlpha = 1;
    ctx.textAlign = "left";

    // Damage edge vignette flash
    if (damageFlash > 0) {
      ctx.fillStyle = `rgba(251, 146, 60, ${(damageFlash * 0.48).toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
    }

    ctx.restore();
  }

  function loop(now) {
    if (!isOpen) {
      rafId = null;
      return;
    }
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
    lastTime = now;

    updateGame(dt);
    renderGame();
    rafId = requestAnimationFrame(loop);
  }

  function openGameModal() {
    isOpen = true;
    modal.classList.remove("hidden");
    modal.classList.add("flex");
    document.body.style.overflow = "hidden";
    window.dispatchEvent(new CustomEvent("botgame:state", { detail: { open: true } }));

    resetGame();
    ensureAudio();
    lastTime = performance.now();
    if (rafId !== null) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(loop);
  }

  function closeGameModal() {
    isOpen = false;
    modal.classList.add("hidden");
    modal.classList.remove("flex");
    document.body.style.overflow = "";
    keys.left = keys.right = keys.up = keys.down = keys.fire = false;
    pointerState.firing = false;
    pointerState.active = false;
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    window.dispatchEvent(new CustomEvent("botgame:state", { detail: { open: false } }));
  }

  if (navBtn) navBtn.addEventListener("click", openGameModal);
  if (botCardBtn) botCardBtn.addEventListener("click", openGameModal);
  if (closeBtn) closeBtn.addEventListener("click", closeGameModal);
  if (exitBtn) exitBtn.addEventListener("click", closeGameModal);
  if (restartBtn) {
    restartBtn.addEventListener("click", () => {
      resetGame();
      ensureAudio();
    });
  }

  if (soundBtn) {
    soundBtn.addEventListener("click", () => {
      soundEnabled = !soundEnabled;
      if (soundOnIcon) soundOnIcon.classList.toggle("hidden", !soundEnabled);
      if (soundOffIcon) soundOffIcon.classList.toggle("hidden", soundEnabled);
    });
  }

  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeGameModal();
  });

  // Keyboard Controls
  window.addEventListener("keydown", (e) => {
    if (!isOpen) return;
    const key = e.key.toLowerCase();
    if (e.key === "Escape") {
      e.preventDefault();
      closeGameModal();
      return;
    }
    if (isGameOver && e.key === "Enter") {
      e.preventDefault();
      resetGame();
      return;
    }
    if (key === "arrowleft" || key === "a") {
      e.preventDefault();
      keys.left = true;
    } else if (key === "arrowright" || key === "d") {
      e.preventDefault();
      keys.right = true;
    } else if (key === "arrowup" || key === "w") {
      e.preventDefault();
      keys.up = true;
    } else if (key === "arrowdown" || key === "s") {
      e.preventDefault();
      keys.down = true;
    } else if (e.code === "Space" || e.key === " ") {
      e.preventDefault();
      keys.fire = true;
      fireLasers();
    }
  });

  window.addEventListener("keyup", (e) => {
    const key = e.key.toLowerCase();
    if (key === "arrowleft" || key === "a") keys.left = false;
    else if (key === "arrowright" || key === "d") keys.right = false;
    else if (key === "arrowup" || key === "w") keys.up = false;
    else if (key === "arrowdown" || key === "s") keys.down = false;
    else if (e.code === "Space" || e.key === " ") keys.fire = false;
  });

  // Pointer & Touch Canvas Aim/Move + Fire
  function updateCanvasPointer(e) {
    const rect = canvas.getBoundingClientRect();
    pointerState.x = ((e.clientX - rect.left) / rect.width) * W;
    pointerState.y = ((e.clientY - rect.top) / rect.height) * H;
    pointerState.active = true;
  }

  canvas.addEventListener("pointermove", (e) => {
    if (!isOpen || isGameOver) return;
    updateCanvasPointer(e);
  });

  canvas.addEventListener("pointerdown", (e) => {
    if (!isOpen || isGameOver) return;
    updateCanvasPointer(e);
    pointerState.firing = true;
    fireLasers();
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {}
  });

  const endCanvasPointer = (e) => {
    pointerState.firing = false;
    try {
      canvas.releasePointerCapture(e.pointerId);
    } catch {}
  };
  canvas.addEventListener("pointerup", endCanvasPointer);
  canvas.addEventListener("pointercancel", endCanvasPointer);

  // Mobile Hold Buttons
  function bindHoldBtn(btn, keyName, onStart) {
    if (!btn) return;
    const start = (e) => {
      e.preventDefault();
      keys[keyName] = true;
      if (onStart) onStart();
    };
    const end = () => {
      keys[keyName] = false;
    };
    btn.addEventListener("pointerdown", start);
    btn.addEventListener("pointerup", end);
    btn.addEventListener("pointercancel", end);
    btn.addEventListener("pointerleave", end);
  }

  bindHoldBtn(touchLeftBtn, "left");
  bindHoldBtn(touchRightBtn, "right");
  bindHoldBtn(touchFireBtn, "fire", fireLasers);

  if (bestEl) bestEl.textContent = String(bestScore);
  syncHud();
})();
