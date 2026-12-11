document.getElementById("year").textContent = new Date().getFullYear();

// Solar Drift Ambient Space Music + Spatial UI Audio Engine
let audioCtx = null;
let audioEnabled = true;
let ambientStarted = false;
let ambientMaster = null;
let padOscs = [];
let echoInput = null;
let chordIdx = 0;
let motifIdx = 0;
const audioBtn = document.getElementById("audio-toggle-btn");

const SOLAR_DRIFT_CHORDS = [
  [87.31, 130.81, 164.81, 196.0],
  [65.41, 130.81, 164.81, 220.0],
  [73.42, 110.0, 164.81, 261.63],
  [58.27, 116.54, 174.61, 220.0]
];
const DRIFT_MOTIF = [261.63, 329.63, 392.0, 440.0, 523.25, 392.0, 349.23, 329.63];

function startAmbientMusic() {
  if (!audioCtx || ambientStarted) return;
  ambientStarted = true;
  const now = audioCtx.currentTime;
  ambientMaster = audioCtx.createGain();
  ambientMaster.gain.setValueAtTime(0.0001, now);
  ambientMaster.gain.linearRampToValueAtTime(audioEnabled ? 0.068 : 0.0001, now + 2.4);
  ambientMaster.connect(audioCtx.destination);

  const padFilter = audioCtx.createBiquadFilter();
  padFilter.type = "lowpass";
  padFilter.frequency.setValueAtTime(340, now);
  padFilter.Q.setValueAtTime(0.7, now);
  padFilter.connect(ambientMaster);

  const lfo = audioCtx.createOscillator();
  const lfoGain = audioCtx.createGain();
  lfo.frequency.setValueAtTime(0.055, now);
  lfoGain.gain.setValueAtTime(140, now);
  lfo.connect(lfoGain);
  lfoGain.connect(padFilter.frequency);
  lfo.start();

  SOLAR_DRIFT_CHORDS[0].forEach((freq, idx) => {
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = idx === 0 ? "sine" : idx % 2 === 0 ? "sine" : "triangle";
    osc.frequency.setValueAtTime(freq, now);
    osc.detune.setValueAtTime(idx % 2 === 0 ? -7 : 7, now);
    g.gain.setValueAtTime(idx === 0 ? 0.3 : 0.14, now);
    osc.connect(g);
    g.connect(padFilter);
    osc.start();
    padOscs.push(osc);
  });

  echoInput = audioCtx.createGain();
  const delayA = audioCtx.createDelay(2.0);
  const delayB = audioCtx.createDelay(2.0);
  const feedback = audioCtx.createGain();
  const echoFilter = audioCtx.createBiquadFilter();
  delayA.delayTime.setValueAtTime(0.46, now);
  delayB.delayTime.setValueAtTime(0.78, now);
  feedback.gain.setValueAtTime(0.38, now);
  echoFilter.type = "lowpass";
  echoFilter.frequency.setValueAtTime(1100, now);
  echoInput.connect(ambientMaster);
  echoInput.connect(delayA);
  delayA.connect(echoFilter);
  echoFilter.connect(delayB);
  delayB.connect(feedback);
  feedback.connect(delayA);
  echoFilter.connect(ambientMaster);

  setInterval(() => {
    if (!audioCtx || !audioEnabled || audioCtx.state !== "running") return;
    chordIdx = (chordIdx + 1) % SOLAR_DRIFT_CHORDS.length;
    const chord = SOLAR_DRIFT_CHORDS[chordIdx];
    const t = audioCtx.currentTime;
    padOscs.forEach((osc, i) => osc.frequency.exponentialRampToValueAtTime(chord[i], t + 4.2));
  }, 12000);

  function stepMotif() {
    setTimeout(() => {
      if (audioCtx && audioEnabled && audioCtx.state === "running" && echoInput) {
        const t = audioCtx.currentTime;
        const freq = DRIFT_MOTIF[motifIdx % DRIFT_MOTIF.length];
        motifIdx++;
        const osc = audioCtx.createOscillator();
        const sub = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        const sg = audioCtx.createGain();
        osc.type = "sine";
        sub.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);
        sub.frequency.setValueAtTime(freq * 0.5, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.055, t + 0.16);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 2.9);
        sg.gain.setValueAtTime(0.35, t);
        osc.connect(g);
        sub.connect(sg);
        sg.connect(g);
        g.connect(echoInput);
        osc.start(t);
        sub.start(t);
        osc.stop(t + 3.0);
        sub.stop(t + 3.0);
      }
      stepMotif();
    }, 1900);
  }
  stepMotif();
}

function unlockAudio() {
  if (!audioEnabled) return;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
  startAmbientMusic();
}
window.addEventListener("touchstart", unlockAudio, { once: true, passive: true });
window.addEventListener("pointerdown", unlockAudio, { once: true, passive: true });
window.addEventListener("click", unlockAudio, { once: true, passive: true });
window.addEventListener("keydown", unlockAudio, { once: true, passive: true });

function playTone(startFreq, endFreq, duration, type, vol) {
  if (!audioEnabled) return;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
  startAmbientMusic();
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type || "sine";
  osc.frequency.setValueAtTime(startFreq, now);
  osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(vol || 0.04, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

audioBtn.addEventListener("click", () => {
  audioEnabled = !audioEnabled;
  audioBtn.setAttribute("aria-pressed", String(audioEnabled));
  audioBtn.classList.toggle("active", audioEnabled);
  audioBtn.textContent = audioEnabled ? "Sound On" : "Sound Off";
  if (audioEnabled) {
    unlockAudio();
    if (audioCtx && ambientMaster) {
      const now = audioCtx.currentTime;
      ambientMaster.gain.cancelScheduledValues(now);
      ambientMaster.gain.setValueAtTime(Math.max(0.0001, ambientMaster.gain.value), now);
      ambientMaster.gain.linearRampToValueAtTime(0.068, now + 1.2);
    }
    playTone(420, 680, 0.14, "sine", 0.04);
  } else if (audioCtx && ambientMaster) {
    const now = audioCtx.currentTime;
    ambientMaster.gain.cancelScheduledValues(now);
    ambientMaster.gain.setValueAtTime(Math.max(0.0001, ambientMaster.gain.value), now);
    ambientMaster.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
  }
});

// Main Views
const welcomeView = document.getElementById("welcome-view");
const planetsView = document.getElementById("planets-view");
const sectionView = document.getElementById("section-view");
const backToPlanetsBtn = document.getElementById("back-to-planets-btn");
const logoHomeBtn = document.getElementById("logo-home-btn");
const gotoWelcomeBtn = document.getElementById("goto-welcome-btn");
const allPanels = document.querySelectorAll(".portfolio-panel");

let warpStrength = 0;
let warpOrigin = null;

const orbitTerminalWrap = document.getElementById("orbit-terminal-wrap");
const orbitTerminalForm = document.getElementById("orbit-terminal-form");
const orbitTerminalInput = document.getElementById("orbit-terminal-input");
const orbitTerminalDrawer = document.getElementById("orbit-terminal-drawer");
const orbitTerminalLog = document.getElementById("orbit-terminal-log");
const orbitTerminalToggle = document.getElementById("orbit-terminal-toggle");

function appendTerminalLine(html) {
  const p = document.createElement("p");
  p.innerHTML = html;
  orbitTerminalLog.appendChild(p);
  orbitTerminalLog.scrollTop = orbitTerminalLog.scrollHeight;
}

function runTerminalCommand(raw) {
  const cmd = raw.trim().toLowerCase();
  if (!cmd) return;
  playTone(620, 880, 0.08);
  orbitTerminalInput.value = "";
  if (cmd === "clear") { orbitTerminalLog.innerHTML = ""; return; }
  appendTerminalLine("<span style='color:#38bdf8'>$ " + raw + "</span>");
  if (cmd === "help" || cmd === "?") {
    appendTerminalLine("Commands: about | skills | projects | education | contact | cv | whoami | clear");
  } else if (cmd === "whoami") {
    appendTerminalLine("Kevin Soto — Software Engineer (Graduated) & M.Sc. in Big Data @ UNIR (In Progress)");
  } else if (cmd === "cv" || cmd === "resume") {
    orbitTerminalDrawer.classList.add("hidden");
    document.getElementById("cv-modal").classList.remove("hidden");
  } else {
    const map = { about: "sobre-mi", skills: "habilidades", projects: "proyectos", education: "formacion", contact: "contacto" };
    if (map[cmd]) {
      orbitTerminalDrawer.classList.add("hidden");
      showView("section", map[cmd]);
    } else {
      appendTerminalLine("Unknown command. Try 'help'.");
    }
  }
  orbitTerminalDrawer.classList.remove("hidden");
}

orbitTerminalForm.addEventListener("submit", (e) => { e.preventDefault(); runTerminalCommand(orbitTerminalInput.value); });
orbitTerminalInput.addEventListener("focus", () => orbitTerminalDrawer.classList.remove("hidden"));
orbitTerminalToggle.addEventListener("click", () => orbitTerminalDrawer.classList.toggle("hidden"));
document.querySelectorAll(".term-chip").forEach((c) => c.addEventListener("click", () => runTerminalCommand(c.dataset.cmd)));

function showView(mode, targetSection, skipWarpSound) {
  welcomeView.classList.add("hidden");
  planetsView.classList.add("hidden");
  sectionView.classList.add("hidden");
  backToPlanetsBtn.classList.add("hidden");
  orbitTerminalWrap.classList.add("hidden");
  if (logoHomeBtn) logoHomeBtn.classList.toggle("hidden", mode === "welcome");
  if (gotoWelcomeBtn) gotoWelcomeBtn.classList.toggle("hidden", mode === "welcome");

  if (mode === "welcome") {
    warpOrigin = null;
    welcomeView.classList.remove("hidden");
  } else if (mode === "planets") {
    warpOrigin = null;
    warpStrength = 1;
    planetsView.classList.remove("hidden");
    orbitTerminalWrap.classList.remove("hidden");
    playTone(240, 560, 0.22, "triangle", 0.045);
  } else if (mode === "section") {
    if (!skipWarpSound) {
      warpOrigin = null;
      warpStrength = 1;
      playTone(260, 620, 0.22, "triangle", 0.045);
    }
    sectionView.classList.remove("hidden");
    backToPlanetsBtn.classList.remove("hidden");
    allPanels.forEach((p) => p.classList.add("hidden"));
    const panel = document.getElementById("sec-" + targetSection);
    if (panel) panel.classList.remove("hidden");
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.getElementById("enter-planets-btn").addEventListener("click", () => showView("planets"));
document.getElementById("back-to-planets-btn").addEventListener("click", () => showView("planets"));
if (logoHomeBtn) logoHomeBtn.addEventListener("click", () => showView("welcome"));
if (gotoWelcomeBtn) gotoWelcomeBtn.addEventListener("click", () => showView("welcome"));

// KS-01 Loading Robot
const loaderScreen = document.getElementById("loader-screen");
const loaderBarFill = document.getElementById("loader-bar-fill");
const loaderPercent = document.getElementById("loader-percent");
const loaderStatus = document.getElementById("loader-status");
const eyesScan = document.getElementById("robot-eyes-scan");
const eyesHappy = document.getElementById("robot-eyes-happy");
let loaderRaf = 0;

function runRobotLoader() {
  loaderScreen.classList.remove("hidden");
  loaderScreen.style.opacity = "1";
  eyesScan.classList.remove("hidden");
  eyesHappy.classList.add("hidden");

  const messages = [
    "Initializing orbital core...",
    "Loading project constellation...",
    "Connecting databases and GitHub...",
    "System ready for launch."
  ];
  const start = performance.now();
  const duration = 1850;

  function step(now) {
    const ratio = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - ratio, 3);
    const pct = Math.round(eased * 100);
    loaderBarFill.style.width = pct + "%";
    loaderPercent.textContent = pct + "%";
    loaderStatus.textContent = messages[pct < 30 ? 0 : pct < 65 ? 1 : pct < 96 ? 2 : 3];

    if (ratio < 1) {
      loaderRaf = requestAnimationFrame(step);
    } else {
      eyesScan.classList.add("hidden");
      eyesHappy.classList.remove("hidden");
      setTimeout(closeLoader, 320);
    }
  }
  cancelAnimationFrame(loaderRaf);
  loaderRaf = requestAnimationFrame(step);
}

function closeLoader() {
  cancelAnimationFrame(loaderRaf);
  loaderScreen.style.opacity = "0";
  setTimeout(() => loaderScreen.classList.add("hidden"), 400);
}

document.getElementById("replay-robot-btn").addEventListener("click", () => {
  showView("welcome");
  runRobotLoader();
});
document.getElementById("robot-greet-btn").addEventListener("click", () => {
  eyesScan.classList.toggle("hidden");
  eyesHappy.classList.toggle("hidden");
  playTone(520, 820, 0.1);
});
runRobotLoader();

// Widely separated circular orbits (locked 72 deg separation so planets never collide)
const solarStage = document.getElementById("solar-stage");
const orbitRings = document.querySelectorAll(".orbit-ring");
const orbitPlanets = document.querySelectorAll(".orbit-planet");
const planetInfoBar = document.getElementById("planet-info-bar");

const orbitConfig = [
  { r: 145, offset: -0.55, phase: 0.0 },
  { r: 235, offset: -0.55 + (Math.PI * 2) / 5, phase: 1.4 },
  { r: 325, offset: -0.55 + (Math.PI * 4) / 5, phase: 2.8 },
  { r: 415, offset: -0.55 + (Math.PI * 6) / 5, phase: 4.2 },
  { r: 505, offset: -0.55 + (Math.PI * 8) / 5, phase: 5.5 }
];

// Inject surface biomes/clouds/storms, Fresnel rim & hover reticles inside each real planet
document.querySelectorAll(".planet-wrap").forEach((wrap) => {
  const sp = wrap.querySelector(".planet-sphere");
  if (sp) {
    const surface = document.createElement("span");
    surface.className = "planet-surface";
    const atmo = document.createElement("span");
    atmo.className = "planet-atmo";
    atmo.innerHTML = '<span class="planet-atmo-flow"></span>';
    const shade = document.createElement("span");
    shade.className = "planet-shade";
    const fresnel = document.createElement("span");
    fresnel.className = "planet-fresnel";
    sp.prepend(fresnel);
    sp.prepend(shade);
    if (sp.classList.contains("p-jupiter")) {
      const spot = document.createElement("span");
      spot.className = "planet-red-spot";
      sp.prepend(spot);
    }
    sp.prepend(atmo);
    sp.prepend(surface);
  }
  const ns = "http://www.w3.org/2000/svg";
  const ret = document.createElementNS(ns, "svg");
  ret.setAttribute("viewBox", "0 0 100 100");
  ret.setAttribute("class", "planet-reticle");
  ret.setAttribute("aria-hidden", "true");
  ret.innerHTML = '<circle cx="50" cy="50" r="46" fill="none" stroke="#7dd3fc" stroke-width="1.5" stroke-dasharray="12 8 4 8" stroke-linecap="round"/><circle cx="50" cy="50" r="41" fill="none" stroke="#38bdf8" stroke-opacity="0.45" stroke-width="1" stroke-dasharray="2 6"/>';
  wrap.prepend(ret);
});

const ASTEROIDS = Array.from({ length: 56 }, (_, i) => {
  const a = Math.sin(i * 12.9898) * 43758.5453;
  const fA = a - Math.floor(a);
  const b = Math.sin(i * 78.233 + 1.7) * 29384.1234;
  const fB = b - Math.floor(b);
  return {
    angle: (i / 56) * Math.PI * 2 + (fA - 0.5) * 0.12,
    r: 356 + fB * 28,
    size: 1.2 + fA * 1.9,
    opacity: 0.25 + fB * 0.55,
    hue: i % 3 === 0 ? "#bae6fd" : i % 2 === 0 ? "#7dd3fc" : "#60a5fa"
  };
});

let orbitTime = 0;
let hoveringPlanet = false;
let warpingPlanet = false;
let lastTime = performance.now();

const orbitTrailsSvg = document.getElementById("orbit-trails-svg");
let hoveredPlanetIdx = -1;

function updateOrbits(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  if (!hoveringPlanet && !warpingPlanet) orbitTime += dt;

  const stageSize = solarStage ? Math.min(solarStage.clientWidth, solarStage.clientHeight) : 920;
  const isMobileStage = stageSize < 520;
  const scale = isMobileStage
    ? Math.max(0.25, (stageSize - 80) / 1010)
    : Math.min(1, Math.max(0.32, (stageSize - 76) / 1050));
  const half = stageSize / 2;

  const sunCore = document.querySelector(".sun-core");
  if (sunCore) {
    sunCore.style.transform = isMobileStage ? "scale(0.68)" : "none";
  }

  let defsMarkup = "";
  let pathsMarkup = "";
  let constellationMarkup = "";
  let rayMarkup = "";
  let beltMarkup = `<g transform="rotate(${(orbitTime * 2.2).toFixed(2)})">`;
  ASTEROIDS.forEach((rock) => {
    const ar = rock.r * scale;
    const ax = (Math.cos(rock.angle) * ar).toFixed(1);
    const ay = (Math.sin(rock.angle) * ar).toFixed(1);
    const sz = (isMobileStage ? Math.max(0.9, rock.size * 0.72) : rock.size).toFixed(2);
    beltMarkup += `<circle cx="${ax}" cy="${ay}" r="${sz}" fill="${rock.hue}" opacity="${rock.opacity.toFixed(2)}"/>`;
  });
  beltMarkup += "</g>";

  const positions = [];
  orbitConfig.forEach((cfg, idx) => {
    const r = cfg.r * scale;
    const angle = cfg.offset + orbitTime * 0.1 + Math.sin(orbitTime * 0.45 + cfg.phase) * 0.05;
    const ring = orbitRings[idx];
    if (ring) {
      ring.style.width = r * 2 + "px";
      ring.style.height = r * 2 + "px";
    }
    const planetEl = orbitPlanets[idx];
    if (planetEl) {
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      const x = cosA * r;
      const y = sinA * r;
      positions.push({ x, y, r, angle, cosA, sinA, idx });
      planetEl.style.transform = `translate(${x}px, ${y}px)`;
      planetEl.style.zIndex = hoveredPlanetIdx === idx ? "45" : "30";
      planetEl.dataset.ox = String(x);
      planetEl.dataset.oy = String(y);
      const wrapEl = planetEl.querySelector(".planet-wrap");
      const sphereEl = planetEl.querySelector(".planet-sphere");
      if (wrapEl) {
        wrapEl.style.transform = isMobileStage ? "scale(0.56)" : "";
        wrapEl.style.margin = isMobileStage ? "-14px 0" : "";
        wrapEl.style.setProperty("--shx", (cosA * 18).toFixed(1) + "px");
        wrapEl.style.setProperty("--shy", (sinA * 11).toFixed(1) + "px");
      }
      if (sphereEl) {
        sphereEl.style.setProperty("--sun-x", Math.round(50 - cosA * 25) + "%");
        sphereEl.style.setProperty("--sun-y", Math.round(50 - sinA * 25) + "%");
        sphereEl.style.setProperty("--term-deg", Math.round((angle * 180) / Math.PI + 90) + "deg");
        sphereEl.style.setProperty("--sx", (-cosA * 12).toFixed(1) + "px");
        sphereEl.style.setProperty("--sy", (-sinA * 12).toFixed(1) + "px");
        sphereEl.style.setProperty("--rx", (cosA * 4.5).toFixed(1) + "px");
        sphereEl.style.setProperty("--ry", (sinA * 4.5).toFixed(1) + "px");
      }

      const tailAngle = angle - 0.72;
      const x1 = Math.cos(tailAngle) * r;
      const y1 = Math.sin(tailAngle) * r;
      const hi = hoveredPlanetIdx === idx;
      const trailColors = [
        ["#1d4ed8", "#38bdf8", "#bae6fd"],
        ["#9a3412", "#fb923c", "#fed7aa"],
        ["#92400e", "#f59e0b", "#fef3c7"],
        ["#9a3412", "#ea580c", "#fed7aa"],
        ["#1e3a8a", "#3b82f6", "#bae6fd"]
      ][idx] || ["#2563eb", "#38bdf8", "#bae6fd"];
      defsMarkup += `<linearGradient id="st-trail-${idx}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x}" y2="${y}"><stop offset="0%" stop-color="${trailColors[0]}" stop-opacity="0"/><stop offset="55%" stop-color="${trailColors[1]}" stop-opacity="${hi ? 0.48 : 0.26}"/><stop offset="100%" stop-color="${trailColors[2]}" stop-opacity="${hi ? 0.95 : 0.72}"/></linearGradient>`;
      pathsMarkup += `<path d="M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x} ${y}" fill="none" stroke="url(#st-trail-${idx})" stroke-width="${hi ? 3.5 : 2.2}" stroke-linecap="round"/>`;
    }
  });

  positions.forEach((curr, i) => {
    const next = positions[(i + 1) % positions.length];
    const touches = hoveredPlanetIdx === curr.idx || hoveredPlanetIdx === next.idx;
    constellationMarkup += `<line x1="${curr.x.toFixed(1)}" y1="${curr.y.toFixed(1)}" x2="${next.x.toFixed(1)}" y2="${next.y.toFixed(1)}" stroke="#7dd3fc" stroke-opacity="${touches ? 0.34 : 0.12}" stroke-width="${touches ? 1.3 : 0.9}" stroke-dasharray="3 7"/>`;
    if (hoveredPlanetIdx === curr.idx) {
      rayMarkup = `<line x1="0" y1="0" x2="${curr.x.toFixed(1)}" y2="${curr.y.toFixed(1)}" stroke="#bae6fd" stroke-opacity="0.48" stroke-width="1.2" stroke-dasharray="4 6"/>`;
    }
  });

  if (orbitTrailsSvg) {
    orbitTrailsSvg.setAttribute("width", String(stageSize));
    orbitTrailsSvg.setAttribute("height", String(stageSize));
    orbitTrailsSvg.setAttribute("viewBox", `${-half} ${-half} ${stageSize} ${stageSize}`);
    orbitTrailsSvg.innerHTML = "<defs>" + defsMarkup + "</defs>" + constellationMarkup + rayMarkup + beltMarkup + pathsMarkup;
  }

  requestAnimationFrame(updateOrbits);
}
requestAnimationFrame(updateOrbits);

orbitPlanets.forEach((btn) => {
  const idx = Number(btn.dataset.index);
  btn.addEventListener("mouseenter", () => {
    if (warpingPlanet) return;
    hoveringPlanet = true;
    hoveredPlanetIdx = idx;
    orbitRings[idx].classList.add("highlight");
    planetInfoBar.textContent = btn.dataset.name + " — " + btn.dataset.desc + " (Click to enter)";
    playTone(520, 740, 0.1, "sine", 0.03);
  });
  btn.addEventListener("mouseleave", () => {
    hoveringPlanet = false;
    hoveredPlanetIdx = -1;
    orbitRings[idx].classList.remove("highlight");
    planetInfoBar.textContent = "Hover over any planet to pause its orbit, or click to enter that section.";
  });
  btn.addEventListener("click", () => {
    if (warpingPlanet) return;
    warpingPlanet = true;
    hoveringPlanet = false;
    const rect = btn.getBoundingClientRect();
    warpOrigin = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    warpStrength = 1;
    playTone(180, 620, 0.62, "triangle", 0.045);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      warpingPlanet = false;
      showView("section", btn.dataset.target, true);
      return;
    }

    if (planetsView) planetsView.classList.add("is-warping");
    orbitPlanets.forEach((other) => {
      if (other !== btn) other.classList.add("is-dimmed");
    });
    btn.classList.add("is-warping");
    const ox = Number(btn.dataset.ox || 0);
    const oy = Number(btn.dataset.oy || 0);
    if (solarStage) {
      const mobileZoom = window.innerWidth < 520 ? 3.6 : 4.6;
      solarStage.style.transition = "transform 0.82s cubic-bezier(0.52, 0.04, 0.18, 1), opacity 0.32s ease-in 0.49s";
      solarStage.style.transform = `scale(${mobileZoom}) translate(${-ox}px, ${-oy}px)`;
      solarStage.style.opacity = "0";
    }
    setTimeout(() => {
      warpingPlanet = false;
      if (planetsView) planetsView.classList.remove("is-warping");
      orbitPlanets.forEach((other) => other.classList.remove("is-dimmed"));
      btn.classList.remove("is-warping");
      if (solarStage) {
        solarStage.style.transition = "";
        solarStage.style.transform = "";
        solarStage.style.opacity = "";
      }
      showView("section", btn.dataset.target, true);
    }, 820);
  });
});

// Interactive Data Flow Diagram in Projects
const FLOWS = {
  mongo: [
    { tool: "MongoDB", label: "Document Source", out: "Raw JSON stream", detail: "Reads nested JSON collections and extracts entity identifiers and references." },
    { tool: "Node.js", label: "Entity Normalization", out: "Cypher batches", detail: "Cleans keys, maps foreign links, and structures node labels and edge payloads." },
    { tool: "Neo4j", label: "Graph Persistence", out: "Verified graph", detail: "Executes transactional Cypher queries to build connected nodes and relationships." }
  ],
  spark: [
    { tool: "Docker", label: "Cluster Provisioning", out: "Isolated nodes", detail: "Spins up master and worker containers on a reproducible virtual network." },
    { tool: "Hadoop HDFS", label: "Distributed Storage", out: "HDFS blocks", detail: "Splits and replicates large datasets across cluster data nodes." },
    { tool: "Apache Spark", label: "Parallel Compute", out: "Aggregated tables", detail: "Executes in-memory RDD and DataFrame transformations and analytics." }
  ],
  bi: [
    { tool: "Excel", label: "Data Standardization", out: "Clean time series", detail: "Consolidates multi-year country spreadsheets and validates missing periods." },
    { tool: "R", label: "Statistical Modeling", out: "Gini metrics", detail: "Computes distribution dispersion, variance, and historical Gini trajectory." },
    { tool: "Power BI", label: "Visual Storytelling", out: "Interactive report", detail: "Builds country slicers and longitudinal trend comparisons for insights." }
  ]
};

const flowNodesWrap = document.getElementById("flow-nodes");
const flowInspector = document.getElementById("flow-inspector");
const flowTabs = document.querySelectorAll(".flow-tab");

function renderFlow(key, activeIdx) {
  const nodes = FLOWS[key] || FLOWS.mongo;
  flowNodesWrap.innerHTML = "";
  nodes.forEach((n, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "flow-node" + (idx === activeIdx ? " active" : "");
    btn.innerHTML = "<small>0" + (idx + 1) + " · " + n.tool + "</small><strong>" + n.label + "</strong><span>Output: " + n.out + "</span>";
    btn.addEventListener("click", () => {
      playTone(620, 880, 0.08);
      renderFlow(key, idx);
    });
    flowNodesWrap.appendChild(btn);
  });
  flowInspector.textContent = nodes[activeIdx].tool + " — " + nodes[activeIdx].detail;
}

flowTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    flowTabs.forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    playTone(620, 880, 0.08);
    renderFlow(tab.dataset.flow, 0);
  });
});
const jumpFlowBtn = document.getElementById("jump-flow-btn");
if (jumpFlowBtn) {
  jumpFlowBtn.addEventListener("click", () => {
    playTone(620, 880, 0.08);
    const card = document.getElementById("data-flow-card");
    if (card) card.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}
renderFlow("mongo", 0);

// Starfield & Warp Canvas
const canvas = document.getElementById("space-canvas");
const ctx = canvas.getContext("2d");
let width = window.innerWidth;
let height = window.innerHeight;
const palette = ["#f8fafc", "#bae6fd", "#7dd3fc", "#60a5fa", "#93c5fd"];
const stars = Array.from({ length: 160 }, () => ({
  x: Math.random() * width,
  y: Math.random() * height,
  z: 0.25 + Math.random() * 0.85,
  r: 0.6 + Math.random() * 1.5,
  alpha: 0.35 + Math.random() * 0.65,
  speed: 0.01 + Math.random() * 0.02,
  color: palette[Math.floor(Math.random() * palette.length)]
}));
const comets = [];

function resizeCanvas() {
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width;
  canvas.height = height;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

const pointer = { x: width * 0.5, y: height * 0.35, active: false };
const parallax = { x: 0, y: 0 };
window.addEventListener("mousemove", (e) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true; });
window.addEventListener("mouseleave", () => { pointer.active = false; });

let frame = 0;
function animateSpace() {
  frame++;
  ctx.clearRect(0, 0, width, height);
  const targetPx = pointer.active ? pointer.x / width - 0.5 : 0;
  const targetPy = pointer.active ? pointer.y / height - 0.5 : 0;
  parallax.x += (targetPx - parallax.x) * 0.05;
  parallax.y += (targetPy - parallax.y) * 0.05;

  const neb = ctx.createRadialGradient(width * 0.78 - parallax.x * 26, height * 0.2 - parallax.y * 26, 20, width * 0.78 - parallax.x * 26, height * 0.2 - parallax.y * 26, Math.max(width, height) * 0.55);
  neb.addColorStop(0, "rgba(37, 99, 235, 0.16)");
  neb.addColorStop(1, "rgba(4, 8, 20, 0)");
  ctx.fillStyle = neb;
  ctx.fillRect(0, 0, width, height);

  if (warpStrength > 0.008) warpStrength *= 0.955;
  else warpStrength = 0;

  const wcx = warpOrigin ? warpOrigin.x : width * 0.5;
  const wcy = warpOrigin ? warpOrigin.y : height * 0.45;

  stars.forEach((s, i) => {
    s.y -= (0.1 + warpStrength * 4) * s.z;
    if (warpStrength > 0.03) {
      s.x += (s.x - wcx) * warpStrength * 0.085;
      s.y += (s.y - wcy) * warpStrength * 0.085;
    }
    if (s.y < -20) { s.y = height + 20; s.x = Math.random() * width; }
    if (s.x < -20 || s.x > width + 20) { s.x = Math.random() * width; }
    const drawX = s.x - parallax.x * s.z * 48;
    const drawY = s.y - parallax.y * s.z * 48;
    ctx.globalAlpha = s.alpha * (0.65 + 0.35 * Math.sin(frame * s.speed + i));
    if (warpStrength > 0.05) {
      const dx = drawX - wcx;
      const dy = drawY - wcy;
      const dist = Math.max(1, Math.hypot(dx, dy));
      const streak = warpStrength * 58 * s.z;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.r * (1.15 + warpStrength * 0.7);
      ctx.beginPath(); ctx.moveTo(drawX, drawY); ctx.lineTo(drawX - (dx / dist) * streak, drawY - (dy / dist) * streak); ctx.stroke();
    } else {
      ctx.fillStyle = s.color;
      ctx.beginPath(); ctx.arc(drawX, drawY, s.r, 0, Math.PI * 2); ctx.fill();
    }
  });

  if ((frame === 90 || Math.random() < 0.0085) && comets.length < 2) {
    const fromRight = Math.random() > 0.65;
    const spd = 7 + Math.random() * 4.5;
    comets.push({
      x: fromRight ? width * (0.45 + Math.random() * 0.5) : width * Math.random() * 0.55,
      y: Math.random() * height * 0.32,
      vx: fromRight ? -spd : spd,
      vy: spd * (0.42 + Math.random() * 0.28),
      length: 120 + Math.random() * 90,
      life: 0,
      max: 64 + Math.random() * 28,
      sparks: Array.from({ length: 5 }, (_, idx) => ({
        ox: (idx + 1) * 18 + Math.random() * 14,
        oy: (Math.random() - 0.5) * 10,
        r: 0.8 + Math.random() * 1.3,
        alpha: 0.35 + Math.random() * 0.45
      }))
    });
  }
  for (let i = comets.length - 1; i >= 0; i--) {
    const c = comets[i];
    c.x += c.vx; c.y += c.vy; c.life++;
    const op = Math.sin((c.life / c.max) * Math.PI) * 0.95;
    const norm = Math.hypot(c.vx, c.vy) || 1;
    const tx = c.x - (c.vx / norm) * c.length;
    const ty = c.y - (c.vy / norm) * c.length;
    const grad = ctx.createLinearGradient(c.x, c.y, tx, ty);
    grad.addColorStop(0, "rgba(240, 249, 255, " + op + ")");
    grad.addColorStop(0.22, "rgba(125, 211, 252, " + op * 0.85 + ")");
    grad.addColorStop(0.65, "rgba(37, 99, 235, " + op * 0.35 + ")");
    grad.addColorStop(1, "rgba(37, 99, 235, 0)");
    ctx.globalAlpha = 1;
    ctx.strokeStyle = grad; ctx.lineWidth = 2.6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(tx, ty); ctx.stroke();
    const halo = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, 12);
    halo.addColorStop(0, "rgba(255, 255, 255, " + op + ")");
    halo.addColorStop(0.35, "rgba(56, 189, 248, " + op * 0.65 + ")");
    halo.addColorStop(1, "rgba(37, 99, 235, 0)");
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(c.x, c.y, 12, 0, Math.PI * 2); ctx.fill();
    c.sparks.forEach((sp) => {
      const sx = c.x - (c.vx / norm) * sp.ox + sp.oy * 0.4;
      const sy = c.y - (c.vy / norm) * sp.ox - sp.oy * 0.4;
      ctx.globalAlpha = op * sp.alpha; ctx.fillStyle = "#bae6fd";
      ctx.beginPath(); ctx.arc(sx, sy, sp.r, 0, Math.PI * 2); ctx.fill();
    });
    if (c.life >= c.max) comets.splice(i, 1);
  }
  ctx.globalAlpha = 1;
  requestAnimationFrame(animateSpace);
}
animateSpace();

// 3D Tilt Card, Skill Filters, Inspector & CV Modal
const tiltCard = document.getElementById("tilt-card");
if (tiltCard) {
  tiltCard.addEventListener("mousemove", (e) => {
    const r = tiltCard.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    tiltCard.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`;
  });
  tiltCard.addEventListener("mouseleave", () => { tiltCard.style.transform = "none"; });
}

document.getElementById("copy-code-btn").addEventListener("click", async () => {
  await navigator.clipboard.writeText(JSON.stringify({
    name: "Kevin Antonio Soto Laura",
    role: "Software Engineer · Big Data",
    degree: "Software Engineer (Graduated)",
    masters: "Master's in Big Data · UNIR (In Progress)",
    email: "kevingladate0092@gmail.com",
    phone: "+52 668 276 1058",
    github: "https://github.com/Kevinsoto00"
  }, null, 2));
  playTone(620, 880, 0.08);
});

document.querySelectorAll(".copy-mini-btn").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const val = btn.dataset.copy;
    if (!val) return;
    await navigator.clipboard.writeText(val);
    playTone(620, 880, 0.08);
    const prev = btn.textContent;
    btn.textContent = "Copied";
    setTimeout(() => { btn.textContent = prev; }, 1600);
  });
});

const filterBtns = document.querySelectorAll(".filter-btn");
const skillCards = document.querySelectorAll("#skill-groups .skill-card");
filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const cat = btn.dataset.filter;
    skillCards.forEach((c) => { c.style.display = cat === "all" || c.dataset.category === cat ? "block" : "none"; });
  });
});

const techChips = document.querySelectorAll(".tech-chip");
const techInspector = document.getElementById("tech-inspector");
techChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    techChips.forEach((c) => c.classList.remove("selected"));
    chip.classList.add("selected");
    techInspector.textContent = chip.dataset.info;
  });
});

const CV_LINKS = {
  es: "/assets/aistudio/Kevin_Soto_CV_ES_969debbe.pdf",
  en: "/assets/aistudio/Kevin_Soto_CV_EN_754078fe.pdf"
};

const cvModal = document.getElementById("cv-modal");
const openCvEduBtn = document.getElementById("open-cv-edu");
if (openCvEduBtn) openCvEduBtn.addEventListener("click", () => cvModal.classList.remove("hidden"));

function downloadCv(lang) {
  if (CV_LINKS[lang]) {
    const a = document.createElement("a");
    a.href = CV_LINKS[lang];
    a.download = lang === "es" ? "Kevin_Soto_CV_Espanol.pdf" : "Kevin_Soto_CV_English.pdf";
    document.body.appendChild(a);
    a.click();
    a.remove();
    return;
  }
  const isEs = lang === "es";
  const content = isEs
    ? "<p><strong>Perfil:</strong> Ingeniero en Software graduado y estudiante de Maestría en Big Data en la UNIR (Estados Unidos), enfocado en backend, bases de datos y análisis/visualización de datos.</p><hr><h4>Formación Académica</h4><p>• Maestría en Big Data — UNIR (Universidad Internacional de La Rioja) · En curso</p><p>• Ingeniería en Software — Formación Universitaria · Graduado</p>"
    : "<p><strong>Profile:</strong> Graduated Software Engineer and current Master's student in Big Data at UNIR (United States), focused on backend engineering, databases, and data analytics/visualization.</p><hr><h4>Education</h4><p>• Master's Degree in Big Data — UNIR (International University of La Rioja) · In Progress</p><p>• B.S. in Software Engineering — University Degree · Graduated</p>";
  const doc = "<!doctype html><html><head><meta charset='utf-8'><title>Kevin Antonio Soto Laura CV (" + (isEs ? "Español" : "English") + ")</title><style>body{font-family:Arial,sans-serif;max-width:780px;margin:40px auto;padding:0 24px;line-height:1.6;color:#0f172a;}</style></head><body><h1>Kevin Antonio Soto Laura — Software Engineer & Big Data</h1><p>kevingladate0092@gmail.com · +52 668 276 1058 · https://github.com/Kevinsoto00</p>" + content + "</body></html>";
  const blob = new Blob([doc], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = isEs ? "Kevin_Soto_CV_Espanol.html" : "Kevin_Soto_CV_English.html";
  link.click();
  URL.revokeObjectURL(url);
}

document.getElementById("cv-es-btn").addEventListener("click", () => downloadCv("es"));
document.getElementById("cv-en-btn").addEventListener("click", () => downloadCv("en"));
document.getElementById("close-cv-btn").addEventListener("click", () => cvModal.classList.add("hidden"));
document.getElementById("print-cv-btn").addEventListener("click", () => window.print());

// Auto-Synced Live GitHub Repositories + Architecture Modal
const REPO_PRESETS = {
  "mongodb-neo4j-migration": {
    category: "Databases",
    title: "MongoDB → Neo4j Migration",
    desc: "Data integration and migration project transferring records between a document database and a graph database.",
    arch: "Node.js extraction pipeline reading MongoDB collections, normalizing nested documents, and generating transactional Cypher queries in Neo4j.",
    highlights: [
      "Conversion of embedded document references into graph nodes and relationships.",
      "Entity integrity validation across source and target databases.",
      "Public repository featuring a clean, reproducible execution setup."
    ],
    tags: "Node.js · MongoDB · Neo4j"
  },
  "dashboard-google-charts": {
    category: "Data Visualization",
    title: "Interactive Sales Dashboard (Google Charts)",
    desc: "Interactive sales dashboard built with Google Charts to explore and communicate metrics clearly.",
    arch: "Lightweight frontend application rendering dynamic charts from structured datasets with responsive visual storytelling.",
    highlights: [
      "Interactive chart integration powered by Google Charts.",
      "Visual hierarchy focused on metric clarity and readability.",
      "Responsive layout engineered with clean HTML and JavaScript."
    ],
    tags: "JavaScript · Google Charts · HTML"
  },
  "fundamentals-of-data-science": {
    category: "Data Science · UNIR",
    title: "Fundamentals of Data Science",
    desc: "Development of 10 practical exercises involving data analysis, classification, and visualization for Applied Data Science at UNIR.",
    arch: "End-to-end data exploration covering structured/unstructured classification, COVID-19 and OpenML datasets, CSV-to-JSON conversion, and GDP visualization.",
    highlights: [
      "10 applied exercises in data analysis, classification, and visualization.",
      "Exploration of COVID-19, OpenML house sales, and economic datasets.",
      "CSV to JSON data transformation and Big Data 7 Vs case application."
    ],
    tags: "Data Analysis · Classification · JSON · Excel"
  },
  "power-bi": {
    category: "Business Intelligence",
    title: "Power BI Analytics",
    desc: "Business Intelligence dashboards, data modeling, and visual storytelling built with Microsoft Power BI.",
    arch: "Analytical reporting repository structured for Power BI data models, KPI measures, and interactive comparative visualizations.",
    highlights: [
      "Executive KPI modeling and longitudinal trend comparisons.",
      "Interactive slicers and visual storytelling for decision-making.",
      "Synced directly from GitHub as new BI reports are published."
    ],
    tags: "Power BI · Data Modeling · Analytics"
  },
  "myheroapp": {
    category: "Software Engineering",
    title: "MyHeroApp",
    desc: "Object-oriented Java application project focused on modular software design and clean code structure.",
    arch: "Java-based application organized with object-oriented principles, modular entity modeling, and structured control flow.",
    highlights: [
      "Object-oriented modeling and separation of responsibilities in Java.",
      "Clean repository structure hosted on GitHub.",
      "Version-controlled software engineering project."
    ],
    tags: "Java · OOP · Git"
  }
};

const FALLBACK_REPOS = [
  { name: "Power-Bi", html_url: "https://github.com/Kevinsoto00/Power-Bi", description: null, language: null, fork: false, updated_at: "2026-12-11T02:57:28Z", stargazers_count: 0 },
  { name: "fundamentals-of-data-science", html_url: "https://github.com/Kevinsoto00/fundamentals-of-data-science", description: "Development of 10 practical exercises involving data analysis, classification and visualization", language: null, fork: false, updated_at: "2026-12-10T20:07:55Z", stargazers_count: 0 },
  { name: "mongodb-neo4j-migration", html_url: "https://github.com/Kevinsoto00/mongodb-neo4j-migration", description: "Data integration and migration project", language: "JavaScript", fork: false, updated_at: "2026-11-27T03:04:27Z", stargazers_count: 0 },
  { name: "Dashboard-google-charts", html_url: "https://github.com/Kevinsoto00/Dashboard-google-charts", description: "Interactive sales dashboard", language: "JavaScript", fork: false, updated_at: "2026-11-27T01:41:24Z", stargazers_count: 0 },
  { name: "MyHeroApp", html_url: "https://github.com/Kevinsoto00/MyHeroApp", description: null, language: "Java", fork: false, updated_at: "2022-12-11T19:32:49Z", stargazers_count: 0 }
];

const IGNORED_REPOS = new Set(["kevinsoto00", "kevinsoto00.github.io"]);
const projectGrid = document.getElementById("project-grid");
const projectModal = document.getElementById("project-modal");
const syncReposBtn = document.getElementById("sync-repos-btn");
let projectsMap = {};

function formatRepoTitle(name) {
  return name.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

const LANG_COLORS = {
  JavaScript: "#38bdf8",
  TypeScript: "#60a5fa",
  Python: "#2563eb",
  Java: "#818cf8",
  R: "#22d3ee",
  HTML: "#7dd3fc",
  CSS: "#93c5fd",
  "Data & Docs": "#1e40af"
};
const LANG_FALLBACK_COLORS = ["#0ea5e9", "#3b82f6", "#6366f1", "#0284c7"];

function renderGitHubStats(repos) {
  const total = repos.length;
  const stars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
  const sorted = [...repos].sort((a, b) => new Date(b.pushed_at || b.updated_at || 0).getTime() - new Date(a.pushed_at || a.updated_at || 0).getTime());
  const latest = sorted[0];
  const latestDate = latest && (latest.pushed_at || latest.updated_at)
    ? new Date(latest.pushed_at || latest.updated_at).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })
    : "Recent";

  const repoEl = document.getElementById("gh-repo-count");
  const starEl = document.getElementById("gh-star-count");
  const latestNameEl = document.getElementById("gh-latest-repo");
  const latestDateEl = document.getElementById("gh-latest-date");
  const barEl = document.getElementById("gh-lang-bar");
  const legendEl = document.getElementById("gh-lang-legend");

  if (repoEl) repoEl.textContent = String(total);
  if (starEl) starEl.textContent = String(stars);
  if (latestNameEl && latest) latestNameEl.textContent = latest.name;
  if (latestDateEl) latestDateEl.textContent = "Updated " + latestDate;

  const counts = {};
  repos.forEach((r) => {
    const k = r.language || "Data & Docs";
    counts[k] = (counts[k] || 0) + 1;
  });

  let fi = 0;
  const langs = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({
      name,
      count,
      percent: total > 0 ? Math.round((count / total) * 100) : 0,
      color: LANG_COLORS[name] || LANG_FALLBACK_COLORS[fi++ % LANG_FALLBACK_COLORS.length]
    }));

  if (barEl) {
    barEl.innerHTML = langs.map((l) => `<div style="width:${l.percent}%;background:${l.color};height:100%" title="${l.name}: ${l.percent}%"></div>`).join("");
  }
  if (legendEl) {
    legendEl.innerHTML = langs.map((l) => `<span class="gh-lang-item tabular"><span class="gh-lang-swatch" style="background:${l.color}"></span><span>${l.name}</span><span style="color:#94a3b8">${l.percent}% (${l.count})</span></span>`).join("");
  }
}

function renderProjects(repos) {
  renderGitHubStats(repos);
  projectsMap = {};
  projectGrid.innerHTML = "";
  repos.forEach((repo, idx) => {
    const key = repo.name.toLowerCase();
    const preset = REPO_PRESETS[key];
    const num = String(idx + 1).padStart(2, "0");
    const item = preset ? {
      category: num + " · " + preset.category,
      title: preset.title,
      desc: preset.desc,
      arch: preset.arch,
      highlights: preset.highlights,
      tags: preset.tags,
      url: repo.html_url,
      linkLabel: "View repository ↗"
    } : {
      category: num + " · " + (repo.language || "GitHub Repository"),
      title: formatRepoTitle(repo.name),
      desc: repo.description || "Public repository hosted on GitHub under Kevinsoto00.",
      arch: "Automatically synced from GitHub (Kevinsoto00/" + repo.name + ").",
      highlights: [
        "Direct public repository: Kevinsoto00/" + repo.name,
        repo.language ? "Primary language detected: " + repo.language : "Public GitHub source repository",
        "Automatically updates whenever new repositories are pushed to GitHub"
      ],
      tags: repo.language || "GitHub · Repository",
      url: repo.html_url,
      linkLabel: "View repository ↗"
    };
    projectsMap[repo.name] = item;

    const card = document.createElement("div");
    card.className = "project-card";
    card.innerHTML =
      '<div><span class="project-number">' + item.category + '</span><h3>' + item.title + '</h3><p>' + item.desc + '</p></div>' +
      '<div class="project-foot"><div class="meta-line">' + item.tags + '</div>' +
      '<div class="project-actions"><button type="button" class="arch-btn" data-project="' + repo.name + '">View architecture →</button>' +
      '<a class="project-link" href="' + item.url + '" target="_blank" rel="noreferrer">' + item.linkLabel + '</a></div></div>';
    projectGrid.appendChild(card);
  });

  projectGrid.querySelectorAll(".arch-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = projectsMap[btn.dataset.project];
      if (!item) return;
      playTone(620, 880, 0.08);
      document.getElementById("pm-category").textContent = item.category;
      document.getElementById("pm-title").textContent = item.title;
      document.getElementById("pm-desc").textContent = item.desc;
      document.getElementById("pm-arch").textContent = item.arch;
      document.getElementById("pm-tags").textContent = item.tags;
      const link = document.getElementById("pm-link");
      link.href = item.url;
      link.textContent = item.linkLabel;
      document.getElementById("pm-highlights").innerHTML = item.highlights.map((h) => "<li>" + h + "</li>").join("");
      projectModal.classList.remove("hidden");
    });
  });
}

async function fetchGitHubRepos(playSound) {
  if (syncReposBtn) syncReposBtn.textContent = "Syncing...";
  try {
    const res = await fetch("https://api.github.com/users/Kevinsoto00/repos?sort=updated&per_page=30");
    if (!res.ok) throw new Error("GitHub API error");
    const data = await res.json();
    const list = data.filter((r) => !r.fork && !IGNORED_REPOS.has(r.name.toLowerCase()));
    renderProjects(list.length ? list : FALLBACK_REPOS);
    if (playSound) playTone(620, 880, 0.08);
  } catch (e) {
    renderProjects(FALLBACK_REPOS);
  } finally {
    if (syncReposBtn) syncReposBtn.textContent = "Sync GitHub";
  }
}

renderProjects(FALLBACK_REPOS);
fetchGitHubRepos(false);
if (syncReposBtn) syncReposBtn.addEventListener("click", () => fetchGitHubRepos(true));

document.getElementById("close-pm-btn").addEventListener("click", () => projectModal.classList.add("hidden"));
projectModal.addEventListener("click", (e) => {
  if (e.target === projectModal) projectModal.classList.add("hidden");
});