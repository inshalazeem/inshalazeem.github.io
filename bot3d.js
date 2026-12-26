const GREETING_TEXT = "Hello there, welcome to my portfolio!";
const SPEECH_GREETING_TEXT = "Hello there... welcome to my portfolio!";

(function () {
  "use strict";

  const canvas = document.getElementById("welcome-bot-canvas");
  const stage = document.getElementById("welcome-bot-stage");
  const cursorFollower = document.getElementById("cursor-bot-follower");
  const cursorCanvas = document.getElementById("cursor-bot-canvas");
  const typedEl = document.getElementById("bot-typed-output");
  const caretEl = document.getElementById("bot-typed-caret");
  const waveformEl = document.getElementById("bot-waveform");
  const waveBtn = document.getElementById("bot-wave-btn");
  const speakBtn = document.getElementById("bot-speak-btn");
  const speakLabelEl = document.getElementById("bot-speak-label");

  if (!canvas || !stage) return;

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const supportsFineCursor =
    window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  let typingTimer = null;
  let speakingHoldTimer = null;
  let isSpeakingVoice = false;

  function setSpeakingVisual(active) {
    if (waveformEl) waveformEl.classList.toggle("is-speaking", active);
  }

  function playTypingGreeting() {
    if (!typedEl) return;
    clearInterval(typingTimer);
    clearTimeout(speakingHoldTimer);

    if (prefersReducedMotion) {
      typedEl.textContent = GREETING_TEXT;
      if (caretEl) caretEl.classList.add("is-idle");
      setSpeakingVisual(false);
      return;
    }

    let idx = 0;
    typedEl.textContent = "";
    if (caretEl) caretEl.classList.remove("is-idle");
    setSpeakingVisual(true);

    typingTimer = setInterval(() => {
      idx += 1;
      typedEl.textContent = GREETING_TEXT.slice(0, idx);
      if (idx >= GREETING_TEXT.length) {
        clearInterval(typingTimer);
        speakingHoldTimer = setTimeout(() => {
          if (!isSpeakingVoice) {
            setSpeakingVisual(false);
          }
          if (caretEl) caretEl.classList.add("is-idle");
        }, 1100);
      }
    }, 34);
  }

  let cachedVoices = [];
  let voiceSessionId = 0;
  let greetingAudioCtx = null;
  let greetingTimeoutId = null;
  let activeChimeStopper = null;

  function refreshVoices() {
    if (!("speechSynthesis" in window)) return [];
    try {
      const latest = window.speechSynthesis.getVoices() || [];
      if (latest.length > 0) cachedVoices = latest;
    } catch {
      // Keep previously cached voices if browser blocks synchronous lookup
    }
    return cachedVoices;
  }

  if ("speechSynthesis" in window) {
    refreshVoices();
    if (typeof window.speechSynthesis.addEventListener === "function") {
      window.speechSynthesis.addEventListener("voiceschanged", refreshVoices);
    } else if ("onvoiceschanged" in window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = refreshVoices;
    }
  }

  const GENTLE_VOICE_NAME_RE =
    /\b(aria|jenny|ava|emma|sonia|libby|maisie|neerja|clara|mia|samantha|karen|serena|moira|tessa|fiona|zira|hazel|susan|heera)\b/;
  const NOVELTY_VOICE_NAME_RE =
    /espeak|zarvox|trinoids|albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|good news|hysterical|organ|whisper|fred|junior|ralph|kathy|princess/;

  function scoreWelcomingVoice(voice) {
    const lang = (voice.lang || "").toLowerCase();
    if (!lang.startsWith("en")) return -1000;

    const name = (voice.name || "").toLowerCase();
    if (NOVELTY_VOICE_NAME_RE.test(name)) {
      return -200;
    }

    let score = 20;
    if (/natural|neural|online/.test(name)) score += 90;
    if (GENTLE_VOICE_NAME_RE.test(name)) score += 80;
    if (/google uk english female|google us english/.test(name)) score += 75;
    if (/female|woman|soft|warm/.test(name)) score += 40;
    if (lang.startsWith("en-us") || lang.startsWith("en-gb")) score += 10;
    if (voice.localService === false) score += 15;
    if (/\b(david|mark|george|richard|sean|daniel|ravi|male)\b/.test(name)) score -= 35;

    return score;
  }

  function selectWelcomingVoice() {
    const voices = refreshVoices();
    let bestVoice = null;
    let bestScore = -Infinity;

    for (const voice of voices) {
      const score = scoreWelcomingVoice(voice);
      if (score > bestScore) {
        bestScore = score;
        bestVoice = voice;
      }
    }

    const picked = bestScore > -200 ? bestVoice : null;
    const name = (picked && picked.name ? picked.name : "").toLowerCase();
    const isNeural =
      /natural|neural|online|google/.test(name) || Boolean(picked && picked.localService === false);
    const isGentle = isNeural || GENTLE_VOICE_NAME_RE.test(name);

    return { voice: picked, isNeural, isGentle };
  }

  function playSoftGreetingChime() {
    try {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return null;
      if (!greetingAudioCtx) greetingAudioCtx = new AudioCtor();
      if (greetingAudioCtx.state === "suspended") {
        greetingAudioCtx.resume().catch(() => {});
      }

      const ac = greetingAudioCtx;
      const now = ac.currentTime;
      const filter = ac.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1150, now);

      const master = ac.createGain();
      master.gain.setValueAtTime(1, now);
      filter.connect(master);
      master.connect(ac.destination);

      const notes = [
        { freq: 523.25, delay: 0.0, peak: 0.032, dur: 0.42 },
        { freq: 659.25, delay: 0.09, peak: 0.03, dur: 0.46 },
        { freq: 783.99, delay: 0.18, peak: 0.026, dur: 0.56 },
      ];
      const activeNodes = [];

      notes.forEach(({ freq, delay, peak, dur }) => {
        const startAt = now + delay;
        const osc = ac.createOscillator();
        const env = ac.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, startAt);

        env.gain.setValueAtTime(0.0001, startAt);
        env.gain.linearRampToValueAtTime(peak, startAt + 0.045);
        env.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);

        osc.connect(env);
        env.connect(filter);
        osc.start(startAt);
        osc.stop(startAt + dur + 0.03);
        activeNodes.push(osc);
      });

      return () => {
        try {
          const stopAt = ac.currentTime;
          master.gain.cancelScheduledValues(stopAt);
          master.gain.setValueAtTime(master.gain.value || 1, stopAt);
          master.gain.exponentialRampToValueAtTime(0.0001, stopAt + 0.04);
          activeNodes.forEach((osc) => {
            try {
              osc.stop(stopAt + 0.05);
            } catch {
              // Oscillator may have already stopped
            }
          });
        } catch {
          // Ignore audio cleanup errors
        }
      };
    } catch {
      return null;
    }
  }

  function stopGreetingAudio() {
    voiceSessionId += 1;
    clearTimeout(greetingTimeoutId);
    greetingTimeoutId = null;
    if (activeChimeStopper) {
      activeChimeStopper();
      activeChimeStopper = null;
    }
    if ("speechSynthesis" in window) {
      try {
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          window.speechSynthesis.cancel();
        }
      } catch {
        // Ignore cancellation errors
      }
    }
    isSpeakingVoice = false;
    setSpeakingVisual(false);
    if (speakLabelEl) speakLabelEl.textContent = "Hear Greeting";
  }

  function initSpeechButton(onStartWave) {
    if (!speakBtn) return;
    const hasSpeech = "speechSynthesis" in window;
    const hasWebAudio = Boolean(window.AudioContext || window.webkitAudioContext);
    if (!hasSpeech && !hasWebAudio) {
      speakBtn.classList.add("hidden");
      return;
    }

    speakBtn.addEventListener("click", () => {
      try {
        if (isSpeakingVoice || (hasSpeech && window.speechSynthesis.speaking)) {
          stopGreetingAudio();
          return;
        }

        const mySession = ++voiceSessionId;
        clearTimeout(greetingTimeoutId);
        if (activeChimeStopper) {
          activeChimeStopper();
          activeChimeStopper = null;
        }

        activeChimeStopper = playSoftGreetingChime();

        if (!hasSpeech) {
          isSpeakingVoice = true;
          setSpeakingVisual(true);
          if (speakLabelEl) speakLabelEl.textContent = "Stop Audio";
          onStartWave(true);
          greetingTimeoutId = setTimeout(() => {
            if (voiceSessionId !== mySession) return;
            stopGreetingAudio();
          }, 1350);
          return;
        }

        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          window.speechSynthesis.cancel();
        }

        const utterance = new SpeechSynthesisUtterance(SPEECH_GREETING_TEXT);
        const { voice, isNeural, isGentle } = selectWelcomingVoice();
        if (voice) utterance.voice = voice;

        utterance.volume = 0.68;
        utterance.rate = isNeural ? 0.91 : 0.89;
        utterance.pitch = isNeural ? 1.02 : isGentle ? 1.04 : 1.08;

        let waveStarted = false;
        const beginVisuals = () => {
          if (voiceSessionId !== mySession) return;
          isSpeakingVoice = true;
          setSpeakingVisual(true);
          if (speakLabelEl) speakLabelEl.textContent = "Stop Audio";
          if (!waveStarted) {
            waveStarted = true;
            onStartWave(true);
          }
        };

        const finishVoice = () => {
          if (voiceSessionId !== mySession) return;
          clearTimeout(greetingTimeoutId);
          greetingTimeoutId = null;
          isSpeakingVoice = false;
          setSpeakingVisual(false);
          if (speakLabelEl) speakLabelEl.textContent = "Hear Greeting";
        };

        beginVisuals();
        utterance.onstart = beginVisuals;
        utterance.onend = finishVoice;
        utterance.onerror = finishVoice;
        greetingTimeoutId = setTimeout(finishVoice, 7500);
        window.speechSynthesis.speak(utterance);
      } catch {
        stopGreetingAudio();
      }
    });
  }

  function createRoundedRectGeometry(THREE, width, height, radius, depth, bevel = 0.06) {
    const x = -width / 2;
    const y = -height / 2;
    const r = Math.min(radius, width / 2, height / 2);
    const shape = new THREE.Shape();

    shape.moveTo(x + r, y);
    shape.lineTo(x + width - r, y);
    shape.quadraticCurveTo(x + width, y, x + width, y + r);
    shape.lineTo(x + width, y + height - r);
    shape.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
    shape.lineTo(x + r, y + height);
    shape.quadraticCurveTo(x, y + height, x, y + height - r);
    shape.lineTo(x, y + r);
    shape.quadraticCurveTo(x, y, x + r, y);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelSegments: 5,
      steps: 1,
      bevelSize: bevel,
      bevelThickness: bevel,
      curveSegments: 14,
    });
    geo.center();
    geo.computeVertexNormals();
    return geo;
  }

  function createStudioEnvironment(THREE, renderer) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x10150d);

    const makePanel = (color, w, h, pos, rot) => {
      const mat = new THREE.MeshBasicMaterial({ color });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
      mesh.position.set(...pos);
      mesh.rotation.set(...rot);
      envScene.add(mesh);
    };

    makePanel(0xf5f6ee, 8, 6, [0, 5.5, 3], [Math.PI / 2.6, 0, 0]);
    makePanel(0xbef264, 5, 5, [-5, 2, 2], [0, Math.PI / 2.4, 0]);
    makePanel(0x34d399, 5, 5, [5, 1.5, -2], [0, -Math.PI / 1.8, 0]);
    makePanel(0xfb923c, 3.5, 3.5, [0, -4, 4], [-Math.PI / 2.5, 0, 0]);

    const envTarget = pmrem.fromScene(envScene, 0.04);
    pmrem.dispose();
    return envTarget.texture;
  }

  function buildBotRig(THREE) {
    const sageArmorMat = new THREE.MeshStandardMaterial({
      color: 0xbcc89c,
      roughness: 0.34,
      metalness: 0.18,
    });
    const darkArmorMat = new THREE.MeshStandardMaterial({
      color: 0x1d2418,
      roughness: 0.42,
      metalness: 0.32,
    });
    const gunmetalMat = new THREE.MeshStandardMaterial({
      color: 0x2f3828,
      roughness: 0.32,
      metalness: 0.78,
    });
    const visorGlassMat = new THREE.MeshStandardMaterial({
      color: 0x050704,
      roughness: 0.09,
      metalness: 0.25,
    });
    const limeGlowMat = new THREE.MeshStandardMaterial({
      color: 0xbef264,
      emissive: 0xbef264,
      emissiveIntensity: 1.85,
      roughness: 0.2,
    });
    const coreGlowMat = limeGlowMat.clone();
    const emeraldGlowMat = new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x34d399,
      emissiveIntensity: 1.55,
      roughness: 0.25,
    });
    const signalMat = new THREE.MeshStandardMaterial({
      color: 0xfb923c,
      emissive: 0xfb923c,
      emissiveIntensity: 0.95,
      roughness: 0.3,
      metalness: 0.2,
    });

    const rigRoot = new THREE.Group();
    const botBodyRoot = new THREE.Group();
    rigRoot.add(botBodyRoot);

    // 1. Holographic Base Pad
    const holoBase = new THREE.Group();
    holoBase.position.y = -1.32;
    rigRoot.add(holoBase);

    const shadowDisc = new THREE.Mesh(
      new THREE.CircleGeometry(0.95, 40),
      new THREE.MeshBasicMaterial({
        color: 0x050704,
        transparent: true,
        opacity: 0.52,
        depthWrite: false,
      })
    );
    shadowDisc.rotation.x = -Math.PI / 2;
    holoBase.add(shadowDisc);

    const outerHoloRing = new THREE.Mesh(
      new THREE.RingGeometry(0.78, 0.84, 48),
      new THREE.MeshBasicMaterial({
        color: 0xbef264,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    outerHoloRing.rotation.x = -Math.PI / 2;
    outerHoloRing.position.y = 0.01;
    holoBase.add(outerHoloRing);

    const innerHoloRing = new THREE.Mesh(
      new THREE.RingGeometry(0.46, 0.50, 36, 1, 0, Math.PI * 1.45),
      new THREE.MeshBasicMaterial({
        color: 0x34d399,
        transparent: true,
        opacity: 0.65,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    innerHoloRing.rotation.x = -Math.PI / 2;
    innerHoloRing.position.y = 0.015;
    holoBase.add(innerHoloRing);

    // 2. Torso & Lower Chassis
    const torsoGroup = new THREE.Group();
    botBodyRoot.add(torsoGroup);

    const torsoMesh = new THREE.Mesh(
      createRoundedRectGeometry(THREE, 0.88, 0.86, 0.24, 0.44, 0.07),
      darkArmorMat
    );
    torsoGroup.add(torsoMesh);

    const chestPlate = new THREE.Mesh(
      createRoundedRectGeometry(THREE, 0.68, 0.54, 0.16, 0.12, 0.03),
      sageArmorMat
    );
    chestPlate.position.set(0, 0.07, 0.25);
    torsoGroup.add(chestPlate);

    // Glowing Chest Core Reactor
    const coreHousing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.15, 0.06, 28),
      gunmetalMat
    );
    coreHousing.rotation.x = Math.PI / 2;
    coreHousing.position.set(0, 0.07, 0.32);
    torsoGroup.add(coreHousing);

    const coreRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.105, 0.018, 12, 32),
      coreGlowMat
    );
    coreRing.position.set(0, 0.07, 0.355);
    torsoGroup.add(coreRing);

    const coreDot = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 18, 18),
      emeraldGlowMat
    );
    coreDot.scale.set(1, 1, 0.5);
    coreDot.position.set(0, 0.07, 0.35);
    torsoGroup.add(coreDot);

    // Backpack power module for 360-degree silhouette
    const backpack = new THREE.Mesh(
      createRoundedRectGeometry(THREE, 0.56, 0.54, 0.12, 0.16, 0.03),
      gunmetalMat
    );
    backpack.position.set(0, 0.04, -0.28);
    torsoGroup.add(backpack);

    const backAccent = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.05, 0.03),
      signalMat
    );
    backAccent.position.set(0, 0.14, -0.395);
    torsoGroup.add(backAccent);

    // Pelvis & Hover Legs
    const pelvis = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.26, 0.16, 24),
      gunmetalMat
    );
    pelvis.position.set(0, -0.52, 0);
    torsoGroup.add(pelvis);

    const buildLeg = (xSign) => {
      const legGroup = new THREE.Group();
      legGroup.position.set(xSign * 0.22, -0.60, 0);

      const hip = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 14), gunmetalMat);
      legGroup.add(hip);

      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.18, 8, 14), darkArmorMat);
      shin.position.set(0, -0.17, 0);
      legGroup.add(shin);

      const boot = new THREE.Mesh(
        createRoundedRectGeometry(THREE, 0.22, 0.12, 0.05, 0.26, 0.03),
        sageArmorMat
      );
      boot.position.set(0, -0.35, 0.05);
      legGroup.add(boot);

      const soleGlow = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.10, 0.025, 18),
        limeGlowMat
      );
      soleGlow.position.set(0, -0.43, 0.03);
      legGroup.add(soleGlow);

      return legGroup;
    };

    const rightLeg = buildLeg(-1);
    const leftLeg = buildLeg(1);
    torsoGroup.add(rightLeg, leftLeg);

    // 3. Neck & Articulated Head
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.56, 0);
    torsoGroup.add(headPivot);

    const neck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.17, 0.16, 20),
      gunmetalMat
    );
    neck.position.y = 0.04;
    headPivot.add(neck);

    const headCenter = new THREE.Group();
    headCenter.position.set(0, 0.44, 0);
    headPivot.add(headCenter);

    const headShell = new THREE.Mesh(
      createRoundedRectGeometry(THREE, 1.06, 0.72, 0.26, 0.56, 0.09),
      sageArmorMat
    );
    headCenter.add(headShell);

    const visor = new THREE.Mesh(
      createRoundedRectGeometry(THREE, 0.86, 0.50, 0.18, 0.12, 0.035),
      visorGlassMat
    );
    visor.position.set(0, 0.01, 0.31);
    headCenter.add(visor);

    // Ear pods with signal orange trim
    [-1, 1].forEach((side) => {
      const earPod = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 0.11, 22),
        gunmetalMat
      );
      earPod.rotation.z = Math.PI / 2;
      earPod.position.set(side * 0.62, 0.02, 0);
      headCenter.add(earPod);

      const earRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.09, 0.018, 10, 22),
        signalMat
      );
      earRing.rotation.y = Math.PI / 2;
      earRing.position.set(side * 0.68, 0.02, 0);
      headCenter.add(earRing);
    });

    // Top Antenna
    const antennaPivot = new THREE.Group();
    antennaPivot.position.set(0, 0.44, -0.02);
    headCenter.add(antennaPivot);

    const antennaMount = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.10, 0.06, 16),
      gunmetalMat
    );
    antennaPivot.add(antennaMount);

    const antennaStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.024, 0.24, 12),
      gunmetalMat
    );
    antennaStem.position.y = 0.13;
    antennaPivot.add(antennaStem);

    const antennaTip = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 16, 16),
      limeGlowMat
    );
    antennaTip.position.y = 0.26;
    antennaPivot.add(antennaTip);

    // Expressive LED Eyes (open capsules + happy crescent arcs)
    const createEyePair = (xPos) => {
      const eyeHolder = new THREE.Group();
      eyeHolder.position.set(xPos, 0.055, 0.422);

      const openEye = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.052, 0.085, 8, 16),
        limeGlowMat
      );
      openEye.scale.set(1, 1, 0.45);
      eyeHolder.add(openEye);

      const happyEye = new THREE.Mesh(
        new THREE.TorusGeometry(0.072, 0.024, 10, 20, Math.PI),
        limeGlowMat
      );
      happyEye.position.y = -0.025;
      happyEye.visible = false;
      eyeHolder.add(happyEye);

      return { eyeHolder, openEye, happyEye };
    };

    const eyeLeft = createEyePair(-0.185);
    const eyeRight = createEyePair(0.185);
    headCenter.add(eyeLeft.eyeHolder, eyeRight.eyeHolder);

    // Voice Equalizer Mouth Bars
    const mouthBars = [];
    const mouthGroup = new THREE.Group();
    mouthGroup.position.set(0, -0.115, 0.422);
    headCenter.add(mouthGroup);

    for (let i = 0; i < 5; i++) {
      const bar = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.016, 0.035, 6, 10),
        emeraldGlowMat
      );
      bar.position.x = (i - 2) * 0.055;
      bar.scale.set(1, 0.45, 0.5);
      mouthGroup.add(bar);
      mouthBars.push(bar);
    }

    // 4. Articulated Arms (Right arm = Waving Arm on viewer's left; Left arm = Counterbalance)
    function buildArm(isRightArm) {
      const sign = isRightArm ? -1 : 1;
      const shoulderPivot = new THREE.Group();
      shoulderPivot.position.set(sign * 0.61, 0.28, 0.02);

      const shoulderJoint = new THREE.Mesh(
        new THREE.SphereGeometry(0.115, 18, 18),
        gunmetalMat
      );
      shoulderPivot.add(shoulderJoint);

      const pauldron = new THREE.Mesh(
        new THREE.SphereGeometry(0.135, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
        sageArmorMat
      );
      pauldron.rotation.z = sign * -0.4;
      pauldron.position.set(sign * 0.02, 0.03, 0);
      shoulderPivot.add(pauldron);

      const upperArm = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.082, 0.20, 8, 14),
        darkArmorMat
      );
      upperArm.position.y = -0.18;
      shoulderPivot.add(upperArm);

      const elbowPivot = new THREE.Group();
      elbowPivot.position.set(0, -0.34, 0);
      shoulderPivot.add(elbowPivot);

      const elbowJoint = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 16, 16),
        gunmetalMat
      );
      elbowPivot.add(elbowJoint);

      const forearm = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.086, 0.19, 8, 14),
        sageArmorMat
      );
      forearm.position.y = -0.17;
      elbowPivot.add(forearm);

      const cuff = new THREE.Mesh(
        new THREE.TorusGeometry(0.086, 0.015, 8, 20),
        limeGlowMat
      );
      cuff.rotation.x = Math.PI / 2;
      cuff.position.y = -0.27;
      elbowPivot.add(cuff);

      const wristPivot = new THREE.Group();
      wristPivot.position.set(0, -0.33, 0);
      elbowPivot.add(wristPivot);

      const palm = new THREE.Mesh(
        createRoundedRectGeometry(THREE, 0.16, 0.15, 0.05, 0.07, 0.02),
        darkArmorMat
      );
      palm.position.y = -0.07;
      wristPivot.add(palm);

      const fingers = [];
      [-0.055, -0.018, 0.018, 0.055].forEach((fx, idx) => {
        const fingerLen = idx === 1 || idx === 2 ? 0.09 : 0.072;
        const finger = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.018, fingerLen, 6, 10),
          sageArmorMat
        );
        finger.position.set(fx, -0.175 - fingerLen * 0.25, 0);
        finger.rotation.z = fx * -2.0;
        wristPivot.add(finger);
        fingers.push(finger);
      });

      const thumb = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.020, 0.065, 6, 10),
        sageArmorMat
      );
      thumb.position.set(-sign * 0.105, -0.085, 0.02);
      thumb.rotation.z = -sign * 0.85;
      wristPivot.add(thumb);

      return { shoulderPivot, elbowPivot, wristPivot, fingers };
    }

    const rightArm = buildArm(true);
    const leftArm = buildArm(false);
    torsoGroup.add(rightArm.shoulderPivot, leftArm.shoulderPivot);

    return {
      rigRoot,
      holoBase,
      botBodyRoot,
      torsoGroup,
      headPivot,
      antennaPivot,
      outerHoloRing,
      innerHoloRing,
      shadowDisc,
      eyeLeft,
      eyeRight,
      mouthBars,
      rightArm,
      leftArm,
      coreRing,
      coreDot,
    };
  }

  function createStudioBotScene(THREE, targetCanvas, opts = {}) {
    const renderer = new THREE.WebGLRenderer({
      canvas: targetCanvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = opts.exposure || 1.18;

    const scene = new THREE.Scene();
    scene.environment = createStudioEnvironment(THREE, renderer);

    const camera = new THREE.PerspectiveCamera(opts.fov || 38, 1, 0.1, 40);
    const camPos = opts.cameraPos || [0, 0.25, 5.5];
    const lookAt = opts.lookAt || [0, 0.18, 0];
    camera.position.set(...camPos);
    camera.lookAt(...lookAt);

    scene.add(new THREE.HemisphereLight(0xf5f6ee, 0x1a2214, 1.15));

    const keyLight = new THREE.DirectionalLight(0xfffdf2, 2.35);
    keyLight.position.set(-2.6, 3.8, 3.6);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xbef264, 1.05);
    fillLight.position.set(3.2, 1.6, 2.5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x34d399, 1.65);
    rimLight.position.set(2.5, 2.8, -3.5);
    scene.add(rimLight);

    const bot = buildBotRig(THREE);
    scene.add(bot.rigRoot);

    return { renderer, scene, camera, bot };
  }

  function applyBotPose(bot, state) {
    const {
      dt,
      elapsed,
      nowTime,
      waveBlend,
      reachBlend = 0,
      reachSide = -1,
      isBlinking,
      forceHappyEyes = false,
      lookX = 0,
      lookY = 0,
      speakingActive = false,
      hoverAmp = 0.055,
      rigScale = 1,
      bodyOffsetY = 0,
      rotX = 0,
      rotY = 0,
      rotZ = 0,
    } = state;

    const hoverBob = prefersReducedMotion ? 0 : Math.sin(elapsed * 2.35) * hoverAmp;
    bot.rigRoot.scale.setScalar(Math.max(0.01, rigScale));
    bot.botBodyRoot.position.y = hoverBob + bodyOffsetY;
    bot.rigRoot.rotation.set(rotX, rotY, rotZ);

    if (!prefersReducedMotion) {
      bot.outerHoloRing.rotation.z += dt * 0.35;
      bot.innerHoloRing.rotation.z -= dt * 0.65;
    }
    const shadowScale = 1 - hoverBob * 1.4;
    bot.shadowDisc.scale.set(shadowScale, shadowScale, 1);

    const reachOnly = reachBlend * (1 - waveBlend);
    const sideSign = reachSide < 0 ? -1 : 1;

    const idleSwayZ = prefersReducedMotion ? 0 : Math.sin(elapsed * 1.5) * 0.022;
    const baseTorsoZ = lerp(idleSwayZ, -0.07, waveBlend);
    bot.torsoGroup.rotation.z = lerp(baseTorsoZ, -sideSign * 0.11, reachOnly);
    bot.torsoGroup.rotation.x = lerp(lerp(0, -0.04, waveBlend), 0.11, reachOnly);

    const waveHeadTilt = prefersReducedMotion ? 0.08 : Math.sin(elapsed * 4.2) * 0.06 + 0.08;
    const curiousTilt = prefersReducedMotion ? 0 : Math.sin(elapsed * 2.9) * 0.06 - sideSign * 0.10;
    bot.headPivot.rotation.y = lookX + lerp(0, 0.07, waveBlend);
    bot.headPivot.rotation.x = lookY + lerp(lerp(0, -0.05, waveBlend), 0.06, reachOnly);
    bot.headPivot.rotation.z = lerp(lerp(0, waveHeadTilt, waveBlend), curiousTilt, reachOnly);

    bot.antennaPivot.rotation.z =
      -bot.headPivot.rotation.z * 0.65 +
      (prefersReducedMotion ? 0 : Math.sin(elapsed * 5.2) * 0.08 * Math.max(waveBlend, reachOnly));

    const showHappyEyes = (waveBlend > 0.62 || forceHappyEyes) && !isBlinking;
    [bot.eyeLeft, bot.eyeRight].forEach((eye) => {
      eye.openEye.visible = !showHappyEyes;
      eye.happyEye.visible = showHappyEyes;
      const blinkScaleY = isBlinking ? 0.12 : 1.0;
      eye.openEye.scale.y = lerp(eye.openEye.scale.y, blinkScaleY, Math.min(1, dt * 28));
    });

    bot.mouthBars.forEach((bar, idx) => {
      const targetScaleY =
        speakingActive && !prefersReducedMotion
          ? 0.4 + Math.abs(Math.sin(nowTime * 0.014 + idx * 1.15)) * 1.35
          : reachOnly > 0.4 && !prefersReducedMotion
            ? 0.48 + Math.abs(Math.sin(elapsed * 6 + idx * 0.8)) * 0.35
            : 0.42;
      bar.scale.y = lerp(bar.scale.y, targetScaleY, Math.min(1, dt * 18));
    });

    bot.coreRing.material.emissiveIntensity = prefersReducedMotion
      ? 1.5
      : 1.35 + Math.sin(elapsed * 3.1) * 0.45 + reachOnly * 0.35;

    const waveFreq = 7.8;
    const waveSine = prefersReducedMotion ? 0.35 : Math.sin(elapsed * waveFreq);
    const wristSine = prefersReducedMotion ? 0.15 : Math.sin(elapsed * waveFreq - 0.65);
    const tapSine = prefersReducedMotion ? 0 : Math.sin(elapsed * 9.5);

    // RIGHT ARM: Waves OR reaches left toward cursor when reachSide < 0
    const idleShoulderZ = -0.16 + (prefersReducedMotion ? 0 : Math.sin(elapsed * 1.8) * 0.03);
    const waveShoulderZ = -2.05 + waveSine * 0.10;
    const rightReachFactor = reachSide < 0 ? reachOnly : 0;

    bot.rightArm.shoulderPivot.rotation.z = lerp(
      lerp(idleShoulderZ, waveShoulderZ, waveBlend),
      -1.56 + tapSine * 0.14,
      rightReachFactor
    );
    bot.rightArm.shoulderPivot.rotation.y = lerp(
      lerp(0, 0.30, waveBlend),
      0.38,
      rightReachFactor
    );
    bot.rightArm.shoulderPivot.rotation.x = lerp(lerp(-0.04, 0.04, waveBlend), 0.05, rightReachFactor);

    const idleElbowZ = -0.18;
    const waveElbowZ = -0.78 + waveSine * 0.38;
    bot.rightArm.elbowPivot.rotation.z = lerp(
      lerp(idleElbowZ, waveElbowZ, waveBlend),
      -0.30 + tapSine * 0.24,
      rightReachFactor
    );
    bot.rightArm.elbowPivot.rotation.x = lerp(lerp(-0.12, 0.08, waveBlend), 0.04, rightReachFactor);

    bot.rightArm.wristPivot.rotation.z = lerp(
      lerp(0, wristSine * 0.32, waveBlend),
      tapSine * 0.28,
      rightReachFactor
    );
    bot.rightArm.wristPivot.rotation.y = lerp(lerp(0, 0.18, waveBlend), 0.12, rightReachFactor);

    // LEFT ARM: Counterbalance OR reaches right toward cursor when reachSide > 0
    const leftIdleZ = 0.16 + (prefersReducedMotion ? 0 : Math.sin(elapsed * 1.8 + Math.PI) * 0.03);
    const leftReachFactor = reachSide > 0 ? reachOnly : 0;
    const leftBaseShoulderZ = lerp(leftIdleZ, 0.28, waveBlend);

    bot.leftArm.shoulderPivot.rotation.z = lerp(
      leftBaseShoulderZ,
      1.56 - tapSine * 0.14,
      leftReachFactor
    );
    bot.leftArm.shoulderPivot.rotation.y = lerp(0, -0.38, leftReachFactor);
    bot.leftArm.shoulderPivot.rotation.x = lerp(lerp(0.05, -0.14, waveBlend), 0.05, leftReachFactor);

    bot.leftArm.elbowPivot.rotation.z = lerp(
      lerp(0.18, 0.34, waveBlend),
      0.30 - tapSine * 0.24,
      leftReachFactor
    );
    bot.leftArm.elbowPivot.rotation.x = lerp(lerp(-0.14, -0.24, waveBlend), 0.04, leftReachFactor);
    bot.leftArm.wristPivot.rotation.z = lerp(0, -tapSine * 0.28, leftReachFactor);
  }

  function createCursorCompanionController(onRenderFrame) {
    if (!cursorFollower || !cursorCanvas || !supportsFineCursor || prefersReducedMotion) {
      return;
    }

    const boxSize = 48;
    const margin = 6;
    let mouseX = -999;
    let mouseY = -999;
    let prevMouseX = -999;
    let prevMouseY = -999;
    let cursorSpeed = 0;
    let hasPointerPos = false;
    let pointerInWindow = true;
    let isScrolledDown = false;
    let isHoveringInteractive = false;
    let isGameModalOpen = false;

    let posInitialized = false;
    let posX = 0;
    let posY = 0;
    let currentScale = 0.35;
    let bankZ = 0;
    let pitchX = 0;
    let yawY = 0;
    let lookX = 0;
    let lookY = 0;

    let wasActive = false;
    let elapsed = 0;
    let waveTimer = 0;
    let waveBlend = 0;
    let reachBlend = 0;
    let reachSide = -1;
    let hopTimer = 0;
    let interactCycle = 0;
    let idleWaveCooldown = 9.0;
    let blinkTimer = 2.6;
    let isBlinking = false;
    let prevTime = performance.now();
    let lastSpriteDraw = 0;
    let lastSpriteKey = "";
    let lastWrittenX = -9999;
    let lastWrittenY = -9999;
    let lastWrittenScale = -1;
    let rafId = null;

    function getTargetCoords() {
      let tx = mouseX + 14;
      let ty = mouseY + 2;
      if (tx + boxSize > window.innerWidth - margin) {
        tx = mouseX - boxSize - 6;
      }
      if (ty + boxSize > window.innerHeight - margin) {
        ty = mouseY - boxSize - 4;
      }
      tx = clamp(tx, margin, window.innerWidth - boxSize - margin);
      ty = clamp(ty, margin, window.innerHeight - boxSize - margin);
      return [tx, ty];
    }

    function isActiveNow() {
      return isScrolledDown && hasPointerPos && pointerInWindow && !isGameModalOpen && !document.hidden;
    }

    function ensureLoop() {
      if (rafId !== null) return;
      prevTime = performance.now();
      rafId = requestAnimationFrame(tick);
    }

    function syncVisibility() {
      const active = isActiveNow();
      cursorFollower.classList.toggle("is-active", active);

      if (active && !wasActive) {
        waveTimer = 1.65;
        idleWaveCooldown = 8.5;
        if (!posInitialized) {
          const [tx, ty] = getTargetCoords();
          posX = tx;
          posY = ty;
          posInitialized = true;
        }
      }
      wasActive = active;

      if (active || currentScale > 0.37) {
        ensureLoop();
      }
    }

    function updateScrollState() {
      const rect = stage.getBoundingClientRect();
      isScrolledDown = rect.bottom < 120;
      syncVisibility();
    }

    function tick(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) * 0.001));
      prevTime = now;
      elapsed += dt;
      interactCycle += dt;

      const active = isActiveNow();
      currentScale = lerp(currentScale, active ? 1.0 : 0.35, Math.min(1, dt * 12));

      cursorSpeed = lerp(cursorSpeed, 0, Math.min(1, dt * 8));

      let hopOffset = 0;
      if (hopTimer > 0) {
        hopTimer = Math.max(0, hopTimer - dt);
        const hopProgress = 1 - hopTimer / 0.38;
        hopOffset = Math.sin(hopProgress * Math.PI) * 0.28;
      }

      if (active) {
        const [tx, ty] = getTargetCoords();
        const prevX = posX;
        const prevY = posY;
        posX = lerp(posX, tx, Math.min(1, dt * 13));
        posY = lerp(posY, ty, Math.min(1, dt * 13));

        const vx = (posX - prevX) / dt;
        const vy = (posY - prevY) / dt;
        bankZ = lerp(bankZ, clamp(-vx * 0.0005, -0.34, 0.34), Math.min(1, dt * 10));
        pitchX = lerp(pitchX, clamp(vy * 0.00038, -0.24, 0.24), Math.min(1, dt * 10));

        const botCenterX = posX + boxSize * 0.5;
        const botCenterY = posY + boxSize * 0.5;
        const dxToCursor = mouseX - botCenterX;
        const dyToCursor = mouseY - botCenterY;
        const distToCursor = Math.hypot(dxToCursor, dyToCursor);

        reachSide = dxToCursor <= 0 ? -1 : 1;

        const targetYaw = clamp(dxToCursor * 0.011, -0.45, 0.45);
        yawY = lerp(yawY, targetYaw + Math.sin(elapsed * 1.6) * 0.06, Math.min(1, dt * 8));
        lookX = lerp(lookX, clamp(dxToCursor * 0.014, -0.50, 0.50), Math.min(1, dt * 10));
        lookY = lerp(lookY, clamp(-dyToCursor * 0.012, -0.30, 0.30), Math.min(1, dt * 10));

        // Playfully reach toward/tap the cursor when hovering nearby or over interactive items
        const nearCursor = distToCursor < 56 && cursorSpeed < 220;
        const periodicReach = Math.sin(interactCycle * 1.15) > -0.15;
        const targetReach = nearCursor && (isHoveringInteractive || periodicReach) ? 1 : 0;
        reachBlend = lerp(reachBlend, targetReach, Math.min(1, dt * 7.5));
      } else {
        reachBlend = lerp(reachBlend, 0, Math.min(1, dt * 8));
      }

      if (waveTimer > 0) {
        waveTimer = Math.max(0, waveTimer - dt);
      } else if (active) {
        idleWaveCooldown -= dt;
        if (idleWaveCooldown <= 0) {
          waveTimer = 1.6;
          idleWaveCooldown = 9.5;
        }
      }
      waveBlend = lerp(waveBlend, waveTimer > 0 ? 1 : 0, Math.min(1, dt * 8));

      blinkTimer -= dt;
      if (blinkTimer <= 0) {
        isBlinking = true;
        if (blinkTimer <= -0.14) {
          isBlinking = false;
          blinkTimer = 2.6 + Math.random() * 2.4;
        }
      }

      if (Math.abs(posX - lastWrittenX) > 0.25 || Math.abs(posY - lastWrittenY) > 0.25 || Math.abs(currentScale - lastWrittenScale) > 0.004) {
        lastWrittenX = posX;
        lastWrittenY = posY;
        lastWrittenScale = currentScale;
        cursorFollower.style.transform = `translate3d(${posX.toFixed(1)}px, ${posY.toFixed(1)}px, 0) scale(${currentScale.toFixed(3)})`;
      }

      const spritePhase = Math.floor(elapsed * 7.5) % 2;
      const bobPhase = Math.sin(elapsed * 3.4) > 0.25 ? 1 : 0;
      const spriteKey = `${reachSide}|${waveBlend > 0.45 ? 1 : 0}|${reachBlend > 0.45 ? 1 : 0}|${hopOffset > 0.05 ? 1 : 0}|${cursorSpeed > 260 ? 1 : 0}|${isBlinking ? 1 : 0}|${isHoveringInteractive || hopTimer > 0 ? 1 : 0}|${spritePhase}|${bobPhase}`;

      if (spriteKey !== lastSpriteKey || now - lastSpriteDraw >= 100) {
        lastSpriteKey = spriteKey;
        lastSpriteDraw = now;
        onRenderFrame({
          dt,
          elapsed,
          nowTime: now,
          waveBlend,
          reachBlend,
          reachSide,
          hopOffset,
          cursorSpeed,
          isBlinking,
          forceHappyEyes: isHoveringInteractive || hopTimer > 0,
          lookX,
          lookY,
          rotX: pitchX,
          rotY: yawY,
          rotZ: bankZ,
          isWaving: waveTimer > 0 || reachBlend > 0.5,
        });
      }

      if (active || currentScale > 0.37) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    }

    window.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
        if (prevMouseX >= 0) {
          cursorSpeed = Math.min(900, Math.hypot(e.clientX - prevMouseX, e.clientY - prevMouseY) * 28);
        }
        prevMouseX = e.clientX;
        prevMouseY = e.clientY;
        mouseX = e.clientX;
        mouseY = e.clientY;
        hasPointerPos = true;
        pointerInWindow = true;
        const interactiveTarget =
          e.target && e.target.closest
            ? e.target.closest("a, button, input, select, textarea, [role='button'], .surface-card-interactive")
            : null;
        isHoveringInteractive = Boolean(interactiveTarget);
        syncVisibility();
      },
      { passive: true }
    );

    window.addEventListener(
      "pointerdown",
      (e) => {
        if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
        if (isActiveNow()) {
          hopTimer = 0.38;
          waveTimer = Math.max(waveTimer, 1.35);
        }
      },
      { passive: true }
    );

    document.addEventListener("mouseleave", () => {
      pointerInWindow = false;
      syncVisibility();
    });

    window.addEventListener("botgame:state", (e) => {
      isGameModalOpen = Boolean(e && e.detail && e.detail.open);
      syncVisibility();
    });

    document.addEventListener("visibilitychange", syncVisibility);
    window.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState, { passive: true });
    updateScrollState();
  }

  const PIXEL_PALETTE = {
    k: "#0A0C08",
    s: "#BCC89C",
    h: "#DCE2CF",
    d: "#8A966B",
    b: "#1D2418",
    g: "#3A4532",
    v: "#060805",
    o: "#FB923C",
    l: "#BEF264",
    e: "#34D399",
    w: "#F5F6EE",
  };

  // 24x24 pixel-art IA-01 sprite facing left toward the cursor
  const PIXEL_BOT_BODY = [
    "........................",
    "............klk.........",
    ".............k..........",
    "........kkkkkkkkkk......",
    ".......khhhhhhhhddk.....",
    ".......kvvvvvvvvsdk.....",
    ".....kokvvvvvvvvsdkok...",
    ".....kokvvvvvvvvsdkok...",
    ".......kvvveeeevsdk.....",
    ".......kssssssssddk.....",
    "........kkkkkkkkkk......",
    "...........kgggk........",
    "........kkkkkkkkkk......",
    "........kbssssssbk......",
    "........kbsleelsbk......",
    "........kbsseessbk......",
    "........kbbbbbbbbk......",
    ".........kkkkkkkk.......",
    ".........kbb..bbk.......",
    "........kssk..kssk......",
    "........kkkk..kkkk......",
    ".........ll....ll.......",
    "........................",
    "........................",
  ];

  function drawPixelBot(ctx, state) {
    const {
      elapsed,
      waveBlend,
      reachBlend,
      reachSide,
      hopOffset,
      cursorSpeed,
      isBlinking,
      forceHappyEyes,
    } = state;

    ctx.clearRect(0, 0, 24, 24);
    ctx.imageSmoothingEnabled = false;

    const plot = (x, y, ch) => {
      if (!ch || ch === "." || x < 0 || x >= 24 || y < 0 || y >= 24) return;
      ctx.fillStyle = PIXEL_PALETTE[ch];
      ctx.fillRect(x, y, 1, 1);
    };

    const plotCoords = (coords, ch) => {
      for (let i = 0; i < coords.length; i++) {
        plot(coords[i][0], coords[i][1], ch);
      }
    };

    const yBob = hopOffset > 0.06 ? -1 : Math.sin(elapsed * 3.4) > 0.25 ? -1 : 0;
    const isReaching = reachBlend > 0.45 && waveBlend < 0.45;
    const frameAlt = Math.floor(elapsed * 7.5) % 2 === 1;
    const xLean = isReaching && frameAlt ? -1 : 0;

    ctx.save();
    if (reachSide > 0) {
      ctx.translate(24, 0);
      ctx.scale(-1, 1);
    }
    ctx.translate(xLean, yBob);

    // Base body
    for (let y = 0; y < PIXEL_BOT_BODY.length; y++) {
      const row = PIXEL_BOT_BODY[y];
      for (let x = 0; x < row.length; x++) {
        plot(x, y, row[x]);
      }
    }

    // Chest reactor pulse
    if (Math.floor(elapsed * 4) % 2 === 0) {
      plot(11, 14, "e");
      plot(12, 14, "l");
      plot(13, 14, "l");
      plot(14, 14, "e");
    }

    // Antenna tip blink glint
    if (waveBlend > 0.45 || isReaching || forceHappyEyes) {
      plot(13, 1, Math.floor(elapsed * 8) % 2 === 0 ? "w" : "l");
    }

    // Thruster flame flicker beneath boots
    if (Math.floor(elapsed * 10) % 2 === 0) {
      plot(9, 22, "e");
      plot(15, 22, "e");
    } else {
      plot(10, 22, "l");
      plot(14, 22, "l");
    }

    // Back arm (always on right side of torso)
    plot(17, 13, "g");
    plotCoords(
      [
        [18, 13],
        [18, 14],
        [18, 15],
      ],
      "s"
    );
    plotCoords(
      [
        [18, 12],
        [19, 13],
        [19, 14],
        [19, 15],
        [18, 16],
        [19, 16],
      ],
      "k"
    );

    // Expressive pixel eyes
    if (isBlinking) {
      plotCoords(
        [
          [9, 7],
          [10, 7],
          [13, 7],
          [14, 7],
        ],
        "l"
      );
    } else if (waveBlend > 0.45 || forceHappyEyes) {
      plotCoords(
        [
          [8, 7],
          [9, 6],
          [10, 7],
          [12, 7],
          [13, 6],
          [14, 7],
        ],
        "l"
      );
    } else {
      plotCoords(
        [
          [10, 6],
          [9, 7],
          [10, 7],
          [14, 6],
          [13, 7],
          [14, 7],
        ],
        "l"
      );
      plot(9, 6, "w");
      plot(13, 6, "w");
    }

    // Front arm pose (cursor-facing side)
    plot(8, 13, "g");
    if (waveBlend > 0.45) {
      // Shoulder to elbow
      plotCoords(
        [
          [7, 13],
          [6, 12],
          [5, 11],
        ],
        "s"
      );
      plotCoords(
        [
          [7, 12],
          [6, 11],
          [7, 14],
          [6, 13],
          [5, 12],
          [4, 11],
        ],
        "k"
      );
      if (frameAlt) {
        // Wave swung outward left
        plotCoords(
          [
            [4, 10],
            [2, 8],
            [3, 8],
          ],
          "s"
        );
        plot(3, 9, "l");
        plotCoords(
          [
            [3, 10],
            [2, 9],
            [1, 8],
            [2, 7],
            [3, 7],
            [4, 8],
            [4, 9],
            [5, 10],
          ],
          "k"
        );
      } else {
        // Wave upright beside head
        plotCoords(
          [
            [5, 10],
            [4, 10],
            [4, 8],
            [5, 8],
          ],
          "s"
        );
        plot(4, 9, "l");
        plotCoords(
          [
            [3, 10],
            [3, 9],
            [3, 8],
            [4, 7],
            [5, 7],
            [6, 8],
            [5, 9],
            [6, 10],
          ],
          "k"
        );
      }
    } else if (isReaching) {
      // Reaching straight out toward cursor to poke/tap it
      const reachEnd = 3;
      for (let x = reachEnd + 1; x <= 7; x++) {
        plot(x, 13, "s");
        plot(x, 12, "k");
        plot(x, 14, "k");
      }
      plot(reachEnd, 13, "l");
      plot(reachEnd - 1, 13, "k");
      plot(reachEnd, 12, "k");
      plot(reachEnd, 14, "k");
      if (frameAlt) {
        plot(1, 11, "l");
        plot(1, 15, "o");
      }
    } else if (cursorSpeed > 260) {
      // Gliding/chasing after fast cursor
      plotCoords(
        [
          [7, 13],
          [8, 14],
          [9, 15],
        ],
        "s"
      );
      plotCoords(
        [
          [6, 13],
          [7, 14],
          [8, 15],
          [9, 16],
        ],
        "k"
      );
      plot(18, 21, "e");
      plot(19, 21, "l");
    } else {
      // Resting arm at side
      plotCoords(
        [
          [7, 13],
          [6, 13],
          [6, 14],
          [6, 15],
        ],
        "s"
      );
      plot(6, 16, "l");
      plotCoords(
        [
          [7, 12],
          [6, 12],
          [5, 13],
          [5, 14],
          [5, 15],
          [5, 16],
          [6, 17],
          [7, 16],
          [7, 15],
          [7, 14],
        ],
        "k"
      );
    }

    // Happy pixel spark on click hop
    if (hopOffset > 0.05) {
      plot(21 - xLean, 2, "l");
      plot(20 - xLean, 3, "o");
      plot(22 - xLean, 3, "o");
      plot(21 - xLean, 4, "l");
    }

    ctx.restore();
  }

  function initPixelCursorBot() {
    if (!cursorCanvas || !cursorFollower || !supportsFineCursor || prefersReducedMotion) {
      return;
    }

    const miniCtx = cursorCanvas.getContext("2d");
    if (!miniCtx) return;

    cursorCanvas.width = 24;
    cursorCanvas.height = 24;

    createCursorCompanionController((state) => {
      drawPixelBot(miniCtx, state);
    });
  }

  function draw2DBot(ctx, w, h, t, isWaving) {
    const scale = Math.min(w, h) / 210;
    const cx = w * 0.5;
    const cy = h * 0.54 + (prefersReducedMotion ? 0 : Math.sin(t * 2.4) * 5 * scale);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    ctx.fillStyle = "rgba(190, 242, 100, 0.18)";
    ctx.beginPath();
    ctx.ellipse(0, 72, 46, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(-40, 4);
    const waveAngle = prefersReducedMotion
      ? 2.2
      : isWaving
        ? 2.1 + Math.sin(t * 8.5) * 0.35
        : 0.35 + Math.sin(t * 1.8) * 0.06;
    ctx.rotate(waveAngle);
    ctx.fillStyle = "#BCC89C";
    ctx.beginPath();
    ctx.roundRect(-8, 0, 16, 44, 8);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = "#BCC89C";
    ctx.beginPath();
    ctx.roundRect(32, 2, 16, 40, 8);
    ctx.fill();

    ctx.fillStyle = "#1D2418";
    ctx.strokeStyle = "#BCC89C";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-32, -4, 64, 56, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#BCC89C";
    ctx.beginPath();
    ctx.roundRect(-38, -56, 76, 48, 16);
    ctx.fill();

    ctx.fillStyle = "#060805";
    ctx.beginPath();
    ctx.roundRect(-30, -48, 60, 32, 10);
    ctx.fill();

    ctx.fillStyle = "#BEF264";
    ctx.beginPath();
    ctx.arc(-12, -33, 5, 0, Math.PI * 2);
    ctx.arc(12, -33, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function initCanvasFallback() {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    playTypingGreeting();

    const start = performance.now();
    let waveUntil = start + 4200;

    const triggerFallbackWave = (replaySpeech = false) => {
      waveUntil = performance.now() + 3600;
      if (replaySpeech) playTypingGreeting();
    };

    if (waveBtn) waveBtn.addEventListener("click", () => triggerFallbackWave(true));
    stage.addEventListener("click", () => triggerFallbackWave(true));
    initSpeechButton(triggerFallbackWave);

    function draw(now) {
      const rect = stage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(200, Math.round(rect.width));
      const h = Math.max(180, Math.round(rect.height));
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const t = (now - start) * 0.001;
      const isWaving = !prefersReducedMotion && now < waveUntil;
      draw2DBot(ctx, w, h, t, isWaving);

      if (!prefersReducedMotion) requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  async function initThreeBot() {
    let THREE = null;
    const cdns = [
      "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js",
      "https://unpkg.com/three@0.170.0/build/three.module.js",
    ];
    for (const url of cdns) {
      try {
        THREE = await import(url);
        if (THREE && THREE.WebGLRenderer) break;
      } catch {
        THREE = null;
      }
    }

    if (!THREE) {
      initCanvasFallback();
      return;
    }

    let heroSceneObj;
    try {
      heroSceneObj = createStudioBotScene(THREE, canvas, {
        fov: 38,
        cameraPos: [0, 0.25, 5.5],
        lookAt: [0, 0.18, 0],
      });
    } catch {
      initCanvasFallback();
      return;
    }

    const { renderer, scene, camera, bot } = heroSceneObj;

    function resize() {
      const rect = stage.getBoundingClientRect();
      const w = Math.max(180, Math.round(rect.width));
      const h = Math.max(180, Math.round(rect.height));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();

    if ("ResizeObserver" in window) {
      const ro = new ResizeObserver(resize);
      ro.observe(stage);
    } else {
      window.addEventListener("resize", resize);
    }

    let targetLookX = 0.12;
    let targetLookY = 0.04;
    let currentLookX = 0;
    let currentLookY = 0;

    let orbitYaw = 0.14;
    let orbitPitch = 0.02;
    let isDragging = false;
    let dragDistance = 0;
    let lastPointerX = 0;
    let lastPointerY = 0;

    let waveBlend = 0;
    let waveTimer = prefersReducedMotion ? 0 : 4.2;
    let idleWaveCooldown = 11.5;
    let blinkTimer = 3.2;
    let isBlinking = false;
    let isVisible = true;
    let isPausedForGame = false;
    let heroActiveUntil = performance.now() + 4500;
    let entranceProgress = prefersReducedMotion ? 1 : 0;
    let heroRafId = null;
    let prevTime = performance.now();
    let lastRenderTime = 0;
    let elapsed = 0;

    function canRenderHero() {
      return isVisible && !isPausedForGame && !document.hidden;
    }

    function ensureHeroLoop() {
      if (prefersReducedMotion || heroRafId !== null || !canRenderHero()) return;
      prevTime = performance.now();
      heroRafId = requestAnimationFrame(animate);
    }

    function triggerWave(replaySpeech = false) {
      if (!prefersReducedMotion) {
        waveTimer = 3.9;
        idleWaveCooldown = 13.0;
        heroActiveUntil = Math.max(heroActiveUntil, performance.now() + 4200);
        ensureHeroLoop();
      }
      if (replaySpeech) {
        playTypingGreeting();
      }
    }

    if (waveBtn) {
      waveBtn.addEventListener("click", () => triggerWave(true));
    }
    initSpeechButton(triggerWave);

    const heroEl = document.getElementById("hero") || document;
    heroEl.addEventListener(
      "pointermove",
      (e) => {
        if (isDragging) return;
        const rect = stage.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const nx = Math.max(-1, Math.min(1, (e.clientX - cx) / 360));
        const ny = Math.max(-1, Math.min(1, (e.clientY - cy) / 260));
        targetLookX = nx * 0.42;
        targetLookY = -ny * 0.24;
        heroActiveUntil = Math.max(heroActiveUntil, performance.now() + 900);
      },
      { passive: true }
    );

    canvas.addEventListener("pointerdown", (e) => {
      isDragging = true;
      dragDistance = 0;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      heroActiveUntil = Math.max(heroActiveUntil, performance.now() + 1500);
      canvas.setPointerCapture(e.pointerId);
    });

    canvas.addEventListener("pointermove", (e) => {
      if (!isDragging) return;
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      dragDistance += Math.abs(dx) + Math.abs(dy);
      orbitYaw += dx * 0.012;
      orbitPitch = Math.max(-0.42, Math.min(0.45, orbitPitch + dy * 0.008));
      heroActiveUntil = Math.max(heroActiveUntil, performance.now() + 1200);
    });

    const endDrag = (e) => {
      if (!isDragging) return;
      isDragging = false;
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {}
      if (dragDistance < 8) {
        triggerWave(true);
      }
    };
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          isVisible = entries[0] ? entries[0].isIntersecting : true;
          if (canRenderHero()) {
            ensureHeroLoop();
          }
        },
        { threshold: 0.05 }
      );
      io.observe(stage);
    }

    window.addEventListener("botgame:state", (e) => {
      isPausedForGame = Boolean(e && e.detail && e.detail.open);
      if (canRenderHero()) ensureHeroLoop();
    });

    document.addEventListener("visibilitychange", () => {
      if (canRenderHero()) ensureHeroLoop();
    });

    playTypingGreeting();

    function poseBot(dt, nowTime) {
      elapsed += dt;

      if (entranceProgress < 1) {
        entranceProgress = Math.min(1, entranceProgress + dt * 1.45);
      }
      const easeOutBack = (x) => {
        const c1 = 1.70158;
        const c3 = c1 + 1;
        return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
      };
      const entryScale = prefersReducedMotion ? 1 : easeOutBack(entranceProgress);

      if (!prefersReducedMotion) {
        if (waveTimer > 0) {
          waveTimer = Math.max(0, waveTimer - dt);
        } else {
          idleWaveCooldown -= dt;
          if (idleWaveCooldown <= 0) {
            waveTimer = 2.6;
            idleWaveCooldown = 14.0;
          }
        }
      }

      const targetWave = prefersReducedMotion ? 1 : waveTimer > 0 ? 1 : 0;
      waveBlend = prefersReducedMotion ? 1 : lerp(waveBlend, targetWave, Math.min(1, dt * 7.5));

      if (!prefersReducedMotion) {
        blinkTimer -= dt;
        if (blinkTimer <= 0) {
          isBlinking = true;
          if (blinkTimer <= -0.15) {
            isBlinking = false;
            blinkTimer = 2.8 + Math.random() * 2.6;
          }
        }
      }

      if (!isDragging) {
        orbitYaw = lerp(orbitYaw, 0.14, Math.min(1, dt * 2.6));
        orbitPitch = lerp(orbitPitch, 0.02, Math.min(1, dt * 2.6));
      }
      currentLookX = lerp(currentLookX, targetLookX, Math.min(1, dt * 6));
      currentLookY = lerp(currentLookY, targetLookY, Math.min(1, dt * 6));

      const speakingActive =
        isSpeakingVoice || (waveformEl && waveformEl.classList.contains("is-speaking"));

      applyBotPose(bot, {
        dt,
        elapsed,
        nowTime,
        waveBlend,
        isBlinking,
        lookX: currentLookX,
        lookY: currentLookY,
        speakingActive,
        hoverAmp: 0.055,
        rigScale: Math.max(0.01, entryScale),
        bodyOffsetY: (1 - entranceProgress) * -0.45,
        rotX: orbitPitch,
        rotY: orbitYaw,
        rotZ: 0,
      });
    }

    function animate(now) {
      if (!canRenderHero()) {
        heroRafId = null;
        return;
      }

      const isActiveBurst =
        isDragging ||
        waveTimer > 0 ||
        isSpeakingVoice ||
        now < heroActiveUntil ||
        entranceProgress < 1;
      const minFrameMs = isActiveBurst ? 33 : 55; // ~30fps active, ~18fps calm idle

      if (now - lastRenderTime >= minFrameMs) {
        const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) * 0.001));
        prevTime = now;
        lastRenderTime = now;
        poseBot(dt, now);
        renderer.render(scene, camera);
      }

      if (!prefersReducedMotion) {
        heroRafId = requestAnimationFrame(animate);
      } else {
        heroRafId = null;
      }
    }

    if (prefersReducedMotion) {
      poseBot(0.016, performance.now());
      renderer.render(scene, camera);
    } else {
      ensureHeroLoop();
    }
  }

  initPixelCursorBot();
  initThreeBot();
})();
