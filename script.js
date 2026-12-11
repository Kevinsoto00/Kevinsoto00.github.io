document.getElementById("year").textContent = new Date().getFullYear();

// Optional Spatial Audio Engine (Web Audio API, muted by default)
let audioCtx = null;
let audioEnabled = true;
const audioBtn = document.getElementById("audio-toggle-btn");

function unlockAudio() {
  if (!audioEnabled) return;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
}
window.addEventListener("pointerdown", unlockAudio, { once: true, passive: true });
window.addEventListener("keydown", unlockAudio, { once: true, passive: true });

function playTone(startFreq, endFreq, duration, type, vol) {
  if (!audioEnabled) return;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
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
  if (audioEnabled) playTone(420, 680, 0.14, "sine", 0.045);
});

// Main Views
const welcomeView = document.getElementById("welcome-view");
const planetsView = document.getElementById("planets-view");
const sectionView = document.getElementById("section-view");
const backToPlanetsBtn = document.getElementById("back-to-planets-btn");
const headerStageLabel = document.getElementById("header-stage-label");
const allPanels = document.querySelectorAll(".portfolio-panel");

let warpStrength = 0;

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

function showView(mode, targetSection) {
  welcomeView.classList.add("hidden");
  planetsView.classList.add("hidden");
  sectionView.classList.add("hidden");
  backToPlanetsBtn.classList.add("hidden");
  orbitTerminalWrap.classList.add("hidden");
  headerStageLabel.classList.remove("hidden");

  if (mode === "welcome") {
    welcomeView.classList.remove("hidden");
    headerStageLabel.textContent = "Welcome";
  } else if (mode === "planets") {
    warpStrength = 1;
    planetsView.classList.remove("hidden");
    headerStageLabel.classList.add("hidden");
    orbitTerminalWrap.classList.remove("hidden");
    playTone(240, 560, 0.22, "triangle", 0.045);
  } else if (mode === "section") {
    warpStrength = 1;
    sectionView.classList.remove("hidden");
    backToPlanetsBtn.classList.remove("hidden");
    headerStageLabel.classList.add("hidden");
    allPanels.forEach((p) => p.classList.add("hidden"));
    const panel = document.getElementById("sec-" + targetSection);
    if (panel) panel.classList.remove("hidden");
    playTone(260, 620, 0.22, "triangle", 0.045);
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.getElementById("enter-planets-btn").addEventListener("click", () => showView("planets"));
document.getElementById("back-to-planets-btn").addEventListener("click", () => showView("planets"));
document.getElementById("logo-home-btn").addEventListener("click", () => showView("welcome"));
document.getElementById("goto-welcome-btn").addEventListener("click", () => showView("welcome"));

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

let orbitTime = 0;
let hoveringPlanet = false;
let lastTime = performance.now();

const orbitTrailsSvg = document.getElementById("orbit-trails-svg");
let hoveredPlanetIdx = -1;

function updateOrbits(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  if (!hoveringPlanet) orbitTime += dt;

  const stageSize = solarStage ? Math.min(solarStage.clientWidth, solarStage.clientHeight) : 920;
  const isMobileStage = stageSize < 520;
  const scale = isMobileStage
    ? Math.max(0.24, (stageSize - 102) / 1010)
    : Math.min(1, Math.max(0.32, (stageSize - 76) / 1050));
  const half = stageSize / 2;

  const sunCore = document.querySelector(".sun-core");
  if (sunCore) {
    sunCore.style.transform = isMobileStage ? "scale(0.68)" : "none";
  }

  let defsMarkup = "";
  let pathsMarkup = "";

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
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r;
      planetEl.style.transform = `translate(${x}px, ${y}px)`;
      planetEl.style.zIndex = "30";
      const sphereEl = planetEl.querySelector(".planet-sphere");
      if (sphereEl) {
        sphereEl.style.transform = isMobileStage ? "scale(0.56)" : "";
        sphereEl.style.margin = isMobileStage ? "-10px 0" : "";
      }

      const tailAngle = angle - 0.72;
      const x1 = Math.cos(tailAngle) * r;
      const y1 = Math.sin(tailAngle) * r;
      const hi = hoveredPlanetIdx === idx;
      defsMarkup += `<linearGradient id="st-trail-${idx}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x}" y2="${y}"><stop offset="0%" stop-color="#2563eb" stop-opacity="0"/><stop offset="55%" stop-color="#38bdf8" stop-opacity="${hi ? 0.45 : 0.24}"/><stop offset="100%" stop-color="#bae6fd" stop-opacity="${hi ? 0.95 : 0.7}"/></linearGradient>`;
      pathsMarkup += `<path d="M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x} ${y}" fill="none" stroke="url(#st-trail-${idx})" stroke-width="${hi ? 3.5 : 2.2}" stroke-linecap="round"/>`;
    }
  });

  if (orbitTrailsSvg) {
    orbitTrailsSvg.setAttribute("width", String(stageSize));
    orbitTrailsSvg.setAttribute("height", String(stageSize));
    orbitTrailsSvg.setAttribute("viewBox", `${-half} ${-half} ${stageSize} ${stageSize}`);
    orbitTrailsSvg.innerHTML = "<defs>" + defsMarkup + "</defs>" + pathsMarkup;
  }

  requestAnimationFrame(updateOrbits);
}
requestAnimationFrame(updateOrbits);

orbitPlanets.forEach((btn) => {
  const idx = Number(btn.dataset.index);
  btn.addEventListener("mouseenter", () => {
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
    showView("section", btn.dataset.target);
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

  if (warpStrength > 0.01) warpStrength *= 0.92;
  else warpStrength = 0;

  stars.forEach((s, i) => {
    s.y -= (0.1 + warpStrength * 8) * s.z;
    if (s.y < -20) { s.y = height + 20; s.x = Math.random() * width; }
    const drawX = s.x - parallax.x * s.z * 48;
    const drawY = s.y - parallax.y * s.z * 48;
    ctx.globalAlpha = s.alpha * (0.65 + 0.35 * Math.sin(frame * s.speed + i));
    if (warpStrength > 0.08) {
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.r;
      ctx.beginPath(); ctx.moveTo(drawX, drawY); ctx.lineTo(drawX, drawY + warpStrength * 22 * s.z); ctx.stroke();
    } else {
      ctx.fillStyle = s.color;
      ctx.beginPath(); ctx.arc(drawX, drawY, s.r, 0, Math.PI * 2); ctx.fill();
    }
  });

  if (Math.random() < 0.012 && comets.length < 2) {
    comets.push({ x: Math.random() * width * 0.8, y: Math.random() * height * 0.3, vx: 9, vy: 4.5, life: 0, max: 42 });
  }
  for (let i = comets.length - 1; i >= 0; i--) {
    const c = comets[i];
    c.x += c.vx; c.y += c.vy; c.life++;
    ctx.globalAlpha = Math.sin((c.life / c.max) * Math.PI) * 0.85;
    ctx.strokeStyle = "#bae6fd"; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(c.x - c.vx * 6, c.y - c.vy * 6); ctx.stroke();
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
    name: "Kevin Soto",
    role: "Software Engineer · Big Data",
    degree: "Software Engineer (Graduated)",
    masters: "Master's in Big Data · UNIR (In Progress)",
    github: "https://github.com/Kevinsoto00"
  }, null, 2));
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
  es: "https://kevinsoto00.github.io/cv/CV-Kevin-Soto-ES.pdf",
  en: "https://kevinsoto00.github.io/cv/CV-Kevin-Soto-EN.pdf"
};

const cvModal = document.getElementById("cv-modal");
["open-cv-edu", "open-cv-contact"].forEach((id) => {
  const el = document.getElementById(id);
  if (el) el.addEventListener("click", () => cvModal.classList.remove("hidden"));
});

function downloadCv(lang) {
  if (CV_LINKS[lang]) {
    const a = document.createElement("a");
    a.href = CV_LINKS[lang];
    a.download = lang === "es" ? "Kevin_Soto_CV_Espanol.pdf" : "Kevin_Soto_CV_English.pdf";
    a.target = "_blank";
    a.click();
    return;
  }
  const isEs = lang === "es";
  const content = isEs
    ? "<p><strong>Perfil:</strong> Ingeniero en Software graduado y estudiante de Maestría en Big Data en la UNIR (Estados Unidos), enfocado en backend, bases de datos y análisis/visualización de datos.</p><hr><h4>Formación Académica</h4><p>• Maestría en Big Data — UNIR (Universidad Internacional de La Rioja) · En curso</p><p>• Ingeniería en Software — Formación Universitaria · Graduado</p>"
    : "<p><strong>Profile:</strong> Graduated Software Engineer and current Master's student in Big Data at UNIR (United States), focused on backend engineering, databases, and data analytics/visualization.</p><hr><h4>Education</h4><p>• Master's Degree in Big Data — UNIR (International University of La Rioja) · In Progress</p><p>• B.S. in Software Engineering — University Degree · Graduated</p>";
  const doc = "<!doctype html><html><head><meta charset='utf-8'><title>Kevin Soto CV (" + (isEs ? "Español" : "English") + ")</title><style>body{font-family:Arial,sans-serif;max-width:780px;margin:40px auto;padding:0 24px;line-height:1.6;color:#0f172a;}</style></head><body><h1>Kevin Soto — Software Engineer & Big Data</h1><p><strong>GitHub:</strong> https://github.com/Kevinsoto00</p>" + content + "</body></html>";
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
  { name: "Power-Bi", html_url: "https://github.com/Kevinsoto00/Power-Bi", description: null, language: null, fork: false },
  { name: "fundamentals-of-data-science", html_url: "https://github.com/Kevinsoto00/fundamentals-of-data-science", description: "Development of 10 practical exercises involving data analysis, classification and visualization", language: null, fork: false },
  { name: "mongodb-neo4j-migration", html_url: "https://github.com/Kevinsoto00/mongodb-neo4j-migration", description: "Data integration and migration project", language: "JavaScript", fork: false },
  { name: "Dashboard-google-charts", html_url: "https://github.com/Kevinsoto00/Dashboard-google-charts", description: "Interactive sales dashboard", language: "JavaScript", fork: false },
  { name: "MyHeroApp", html_url: "https://github.com/Kevinsoto00/MyHeroApp", description: null, language: "Java", fork: false }
];

const IGNORED_REPOS = new Set(["kevinsoto00", "kevinsoto00.github.io"]);
const projectGrid = document.getElementById("project-grid");
const projectModal = document.getElementById("project-modal");
const syncReposBtn = document.getElementById("sync-repos-btn");
let projectsMap = {};

function formatRepoTitle(name) {
  return name.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function renderProjects(repos) {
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