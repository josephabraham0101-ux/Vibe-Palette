// ---- Utility functions ----
function cleanHex(input) {
  let hex = input.trim();
  if (hex.startsWith("#")) hex = hex.slice(1);
  if (hex.length !== 6) return null;
  if (!/^[0-9A-Fa-f]{6}$/.test(hex)) return null;
  return hex.toLowerCase();
}

function hexToRgb(hex) {
  hex = cleanHex(hex);
  if (!hex) return null;
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  return { r, g, b };
}

function rgbToHex(r, g, b) {
  const toHex = (v) => {
    const clamped = Math.max(0, Math.min(255, Math.round(v)));
    const s = clamped.toString(16).padStart(2, "0");
    return s;
  };
  return "#" + toHex(r) + toHex(g) + toHex(b);
}

// Convert RGB to HSL
function rgbToHsl(r, g, b) {
  r /= 255;
  g /= 255;
  b /= 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h, s;
  const l = (max + min) / 2;

  if (max === min) {
    h = s = 0; // achromatic
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }

  return { h: h * 360, s: s * 100, l: l * 100 };
}

// Convert HSL back to RGB
function hslToRgb(h, s, l) {
  h /= 360;
  s /= 100;
  l /= 100;

  let r, g, b;

  if (s === 0) {
    r = g = b = l; // gray
  } else {
    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;

    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }

  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255),
  };
}

function hslToHex(h, s, l) {
  const rgb = hslToRgb(h, s, l);
  return rgbToHex(rgb.r, rgb.g, rgb.b);
}

function normalizeHue(h) {
  let hue = h % 360;
  if (hue < 0) hue += 360;
  return hue;
}

function randomInRange(min, max) {
  return min + Math.random() * (max - min);
}

// relative luminance approximation
function getLuminanceFromHex(hex) {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  const r = rgb.r / 255;
  const g = rgb.g / 255;
  const b = rgb.b / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// ---- Feel configs ----
const FEELS = [
  "pastel",
  "retro",
  "neon",
  "vintage",
  "light",
  "dark",
  "earth",
  "skin",
  "sunset",
  "sea",
  "night",
  "autumn",
  "candypop",
  "softui"
];

// Curated palettes library (fixed favorites)
const CURATED_PALETTES = [
  // Pastel
  { colors: ["#FFE5EC", "#FFC2D4", "#FFB3C6", "#FF8FAB"], title: "Blush Pastels", feel: "Pastel" },
  { colors: ["#FDE68A", "#FCA5A5", "#FDCCE5", "#BFDBFE"], title: "Soft Sorbet", feel: "Pastel" },
  { colors: ["#E0F2FE", "#C7D2FE", "#FDE68A", "#FBCFE8"], title: "Cloud Pastel", feel: "Pastel" },

  // Retro / Vintage
  { colors: ["#F4D58D", "#BFCC94", "#5E6472", "#272932"], title: "Retro Morning", feel: "Retro" },
  { colors: ["#F4A259", "#8CB369", "#2E4057", "#F4EBD9"], title: "Warm Retro", feel: "Retro" },
  { colors: ["#F2E9E4", "#C9ADA7", "#9A8C98", "#4A4E69"], title: "Dusty Vintage", feel: "Vintage" },

  // Neon / Candy
  { colors: ["#0F172A", "#EC4899", "#22C55E", "#EAB308"], title: "Neon Pop", feel: "Neon" },
  { colors: ["#18181B", "#22D3EE", "#A855F7", "#F97316"], title: "Cyber Lights", feel: "Neon" },
  { colors: ["#F9A8D4", "#FB7185", "#FACC15", "#4ADE80"], title: "Candy Pop", feel: "Candy Pop" },
  { colors: ["#F97316", "#FACC15", "#22C55E", "#3B82F6"], title: "Fruit Punch", feel: "Candy Pop" },

  // Earth / Autumn
  { colors: ["#7F5539", "#9C6644", "#B08968", "#E6CCB2"], title: "Coffee Earth", feel: "Earth" },
  { colors: ["#9A3412", "#EA580C", "#F97316", "#FED7AA"], title: "Autumn Leaves", feel: "Autumn" },
  { colors: ["#78350F", "#D97706", "#FACC15", "#FEF3C7"], title: "Golden Harvest", feel: "Autumn" },

  // Sea / Sky
  { colors: ["#0EA5E9", "#22D3EE", "#38BDF8", "#E0F2FE"], title: "Tropical Sea", feel: "Sea" },
  { colors: ["#0369A1", "#0EA5E9", "#7DD3FC", "#E0F2FE"], title: "Deep Ocean", feel: "Sea" },
  { colors: ["#1D4ED8", "#38BDF8", "#A5B4FC", "#EEF2FF"], title: "Sky Gradient", feel: "Sea" },

  // Sunset
  { colors: ["#F97316", "#FB7185", "#C4B5FD", "#020617"], title: "Neon Sunset", feel: "Sunset" },
  { colors: ["#FDBA74", "#FB7185", "#A855F7", "#0F172A"], title: "Evening Glow", feel: "Sunset" },

  // Night / Space
  { colors: ["#020617", "#111827", "#1E293B", "#38BDF8"], title: "Starfield", feel: "Night" },
  { colors: ["#020617", "#1E293B", "#312E81", "#A855F7"], title: "Cosmic Night", feel: "Night" },

  // Light / Soft UI
  { colors: ["#F9FAFB", "#E5E7EB", "#CBD5F5", "#1F2933"], title: "Soft UI", feel: "Soft UI" },
  { colors: ["#F3F4F6", "#E5E7EB", "#D1D5DB", "#111827"], title: "Clean Grays", feel: "Soft UI" },
  { colors: ["#F9FAFB", "#E0F2FE", "#DBEAFE", "#1E40AF"], title: "Calm Dashboard", feel: "Soft UI" },

  // Dark
  { colors: ["#020617", "#111827", "#1F2937", "#F9FAFB"], title: "Deep Contrast", feel: "Dark" },
  { colors: ["#030712", "#111827", "#374151", "#E5E7EB"], title: "Night UI", feel: "Dark" },

  // Skin tones
  { colors: ["#F6E2C8", "#E2C4A8", "#C89A6D", "#8B5A2B"], title: "Skin Range I", feel: "Skin Tones" },
  { colors: ["#FCE0D8", "#F1C0A0", "#D99873", "#A16A40"], title: "Skin Range II", feel: "Skin Tones" },
  { colors: ["#F5D0C5", "#E3A893", "#C57F60", "#8D4F39"], title: "Skin Range III", feel: "Skin Tones" }
];

// ---- Random palette generator with feels ----
function generatePaletteForFeel(feelKey) {
  const colors = [];
  let baseHue = Math.random() * 360;
  let sRange, lRange, neutralType;

  // Choose ranges based on feel
  switch (feelKey) {
    case "pastel":
      sRange = [35, 65];
      lRange = [75, 90];
      neutralType = "light";
      break;
    case "retro":
      sRange = [30, 65];
      lRange = [45, 70];
      neutralType = "warm";
      break;
    case "neon":
      sRange = [80, 100];
      lRange = [50, 65];
      neutralType = "dark";
      break;
    case "vintage":
      sRange = [25, 55];
      lRange = [55, 80];
      neutralType = "warm";
      break;
    case "light":
      sRange = [25, 55];
      lRange = [80, 96];
      neutralType = "light";
      break;
    case "dark":
      sRange = [40, 80];
      lRange = [10, 30];
      neutralType = "dark";
      break;
    case "earth":
      sRange = [20, 55];
      lRange = [35, 65];
      neutralType = "earth";
      // earth around warm greens/browns
      baseHue = randomInRange(20, 80);
      break;
    case "skin":
      // use curated sets instead of generative
      const skinSets = [
        ["#F6E2C8", "#E2C4A8", "#C89A6D", "#8B5A2B"],
        ["#FCE0D8", "#F1C0A0", "#D99873", "#A16A40"],
        ["#F5D0C5", "#E3A893", "#C57F60", "#8D4F39"],
        ["#F2D7C4", "#DFB294", "#C48A63", "#9A5C36"]
      ];
      const choice = skinSets[Math.floor(Math.random() * skinSets.length)];
      return {
        colors: choice,
        feel: "Skin Tones"
      };
    case "sunset":
      sRange = [70, 95];
      lRange = [50, 75];
      neutralType = "dark";
      // warm-magenta sunset hues
      baseHue = randomInRange(10, 40);
      break;
    case "sea":
      sRange = [55, 90];
      lRange = [45, 75];
      neutralType = "light";
      // blue to teal
      baseHue = randomInRange(180, 220);
      break;
    case "night":
      sRange = [35, 80];
      lRange = [8, 25];
      neutralType = "dark";
      baseHue = randomInRange(220, 280);
      break;
    case "autumn":
      sRange = [45, 80];
      lRange = [40, 70];
      neutralType = "earth";
      baseHue = randomInRange(20, 50);
      break;
    case "candypop":
      sRange = [75, 100];
      lRange = [55, 75];
      neutralType = "light";
      baseHue = randomInRange(0, 360);
      break;
    case "softui":
      sRange = [10, 35];
      lRange = [75, 96];
      neutralType = "softui";
      baseHue = randomInRange(200, 240);
      break;
    default:
      sRange = [30, 80];
      lRange = [35, 80];
      neutralType = "light";
  }

  // hero + supporting + accent based on offsets
  const hueOffsets = [0, 15 + Math.random() * 20, -120 - Math.random() * 40];
  for (let i = 0; i < 3; i++) {
    const h = normalizeHue(baseHue + hueOffsets[i]);
    const s = randomInRange(sRange[0], sRange[1]);
    const l = randomInRange(lRange[0], lRange[1]);
    const hex = hslToHex(h, s, l);
    colors.push(hex);
  }

  // neutral / grounding color
  let neutralHex;
  if (neutralType === "dark") {
    neutralHex = hslToHex(220, 22, 12); // dark navy
  } else if (neutralType === "warm") {
    neutralHex = hslToHex(32, 30, 88); // warm light
  } else if (neutralType === "earth") {
    neutralHex = hslToHex(30, 35, 38); // earthy brown
  } else if (neutralType === "softui") {
    neutralHex = hslToHex(210, 18, 92); // soft UI gray
  } else {
    neutralHex = hslToHex(0, 0, 96); // near white
  }
  colors.push(neutralHex);

  const feelLabelMap = {
    pastel: "Pastel",
    retro: "Retro",
    neon: "Neon",
    vintage: "Vintage",
    light: "Light",
    dark: "Dark",
    earth: "Earth",
    skin: "Skin Tones",
    sunset: "Sunset",
    sea: "Sea",
    night: "Night",
    autumn: "Autumn",
    candypop: "Candy Pop",
    softui: "Soft UI Neutrals"
  };

  return {
    colors,
    feel: feelLabelMap[feelKey] || "Palette"
  };
}

// ---- Single color palettes ----
function generateSinglePalettes(baseHex) {
  const baseRgb = hexToRgb(baseHex);
  if (!baseRgb) return null;
  const baseHsl = rgbToHsl(baseRgb.r, baseRgb.g, baseRgb.b);
  const baseColor = rgbToHex(baseRgb.r, baseRgb.g, baseRgb.b);

  const palettes = [];

  const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

  palettes.push({
    colors: [
      baseColor,
      hslToHex(normalizeHue(baseHsl.h + 180), baseHsl.s * 0.9, baseHsl.l),
      hslToHex(baseHsl.h, baseHsl.s * 0.6, clamp(baseHsl.l + 18, 10, 95)),
      hslToHex(baseHsl.h, baseHsl.s * 0.2, clamp(baseHsl.l + 26, 15, 98))
    ],
    title: "Complement + Tones",
    feel: "Balanced contrast"
  });

  palettes.push({
    colors: [
      baseColor,
      hslToHex(normalizeHue(baseHsl.h + 20), baseHsl.s, baseHsl.l),
      hslToHex(normalizeHue(baseHsl.h + 40), baseHsl.s * 0.9, clamp(baseHsl.l + 5, 5, 95)),
      hslToHex(baseHsl.h, baseHsl.s * 0.4, clamp(baseHsl.l + 18, 5, 96))
    ],
    title: "Warm Analogous",
    feel: "Soft, friendly"
  });

  palettes.push({
    colors: [
      baseColor,
      hslToHex(normalizeHue(baseHsl.h - 20), baseHsl.s, baseHsl.l),
      hslToHex(normalizeHue(baseHsl.h - 40), baseHsl.s * 0.9, clamp(baseHsl.l - 5, 5, 95)),
      hslToHex(baseHsl.h, baseHsl.s * 0.35, clamp(baseHsl.l - 12, 5, 90))
    ],
    title: "Cool Analogous",
    feel: "Calm, modern"
  });

  palettes.push({
    colors: [
      baseColor,
      hslToHex(normalizeHue(baseHsl.h + 150), baseHsl.s, baseHsl.l),
      hslToHex(normalizeHue(baseHsl.h - 150), baseHsl.s, baseHsl.l),
      hslToHex(baseHsl.h, baseHsl.s * 0.25, clamp(baseHsl.l + 22, 10, 96))
    ],
    title: "Split Complement",
    feel: "Dynamic"
  });

  palettes.push({
    colors: [
      baseColor,
      hslToHex(normalizeHue(baseHsl.h + 120), baseHsl.s, baseHsl.l),
      hslToHex(normalizeHue(baseHsl.h + 240), baseHsl.s, baseHsl.l),
      hslToHex(baseHsl.h, baseHsl.s * 0.2, clamp(baseHsl.l + 24, 10, 96))
    ],
    title: "Triadic",
    feel: "Bold, playful"
  });

  palettes.push({
    colors: [
      hslToHex(baseHsl.h, baseHsl.s, clamp(baseHsl.l - 18, 5, 90)),
      baseColor,
      hslToHex(baseHsl.h, baseHsl.s * 0.85, clamp(baseHsl.l + 10, 5, 96)),
      hslToHex(baseHsl.h, baseHsl.s * 0.25, clamp(baseHsl.l + 26, 10, 98))
    ],
    title: "Monochrome Tones",
    feel: "Safe, branding"
  });

  return palettes;
}

// ---- Batch palettes from uploaded hexes ----
function generateBatchPalettes(hexList, maxPalettes = 8) {
  const parsed = [];
  const seen = new Set();

  for (const raw of hexList) {
    const cleaned = cleanHex(raw);
    if (!cleaned) continue;
    const lowerHex = "#" + cleaned;
    if (seen.has(lowerHex)) continue;
    seen.add(lowerHex);

    const rgb = hexToRgb(lowerHex);
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    parsed.push({
      hex: lowerHex,
      rgb,
      h: hsl.h,
      s: hsl.s,
      l: hsl.l
    });
  }

  if (!parsed.length) return [];

  if (parsed.length <= 3) {
    const colors = parsed.map((c) => c.hex);
    return [
      {
        colors,
        title: "Available Colors",
        feel: "Batch"
      }
    ];
  }

  const combos = [];

  for (let i = 0; i < parsed.length; i++) {
    for (let j = i + 1; j < parsed.length; j++) {
      for (let k = j + 1; k < parsed.length; k++) {
        for (let m = k + 1; m < parsed.length; m++) {
          const group = [parsed[i], parsed[j], parsed[k], parsed[m]];
          const hues = group.map((c) => c.h).sort((a, b) => a - b);
          const hueRange = hues[hues.length - 1] - hues[0];

          if (hueRange < 25) continue;

          const avgS = group.reduce((sum, c) => sum + c.s, 0) / group.length;
          const avgL = group.reduce((sum, c) => sum + c.l, 0) / group.length;

          combos.push({
            colors: group.map((c) => c.hex),
            hueRange,
            avgS,
            avgL
          });
        }
      }
    }
  }

  if (!combos.length) {
    return [
      {
        colors: parsed.map((c) => c.hex).slice(0, 4),
        title: "Close Colors",
        feel: "Batch"
      }
    ];
  }

  combos.sort((a, b) => b.hueRange - a.hueRange);

  const selected = combos.slice(0, maxPalettes);
  return selected.map((c, idx) => {
    let feel = "Batch";
    if (c.avgL > 75) feel = "Light";
    else if (c.avgL < 30) feel = "Dark";
    else if (c.avgS < 35) feel = "Muted";
    else if (c.avgS > 75) feel = "Vibrant";

    return {
      colors: c.colors,
      title: "Combo " + (idx + 1),
      feel
    };
  });
}

// ---- Random palettes set (curated + generated) ----
let lastRandomSignature = null;

function pickRandomCurated(count) {
  if (!CURATED_PALETTES.length) return [];
  const indices = CURATED_PALETTES.map((_, i) => i);
  // shuffle
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  const chosen = indices.slice(0, Math.min(count, indices.length));
  return chosen.map((idx) => CURATED_PALETTES[idx]);
}

function generateRandomPalettesSet(count = 4) {
  const palettes = [];
  const usedSignatures = new Set();

  // choose how many curated vs generated (aim: 2 + 2)
  const curatedTarget = Math.min(2, count);
  const generatedTarget = count - curatedTarget;

  // pick curated
  const curatedChoices = pickRandomCurated(curatedTarget);
  curatedChoices.forEach((cp) => {
    const signature = JSON.stringify(cp.colors.map((c) => c.toUpperCase()));
    if (!usedSignatures.has(signature)) {
      usedSignatures.add(signature);
      palettes.push({
        colors: cp.colors,
        title: cp.title,
        feel: cp.feel
      });
    }
  });

  // generate additional palettes by feels (avoid duplicates)
  const usedFeels = new Set();
  let safety = 0;
  while (palettes.length < count && safety < 50) {
    safety++;
    const availableFeels = FEELS.filter((f) => !usedFeels.has(f));
    const feelKey =
      availableFeels.length > 0
        ? availableFeels[Math.floor(Math.random() * availableFeels.length)]
        : FEELS[Math.floor(Math.random() * FEELS.length)];
    const p = generatePaletteForFeel(feelKey);
    const signature = JSON.stringify(p.colors.map((c) => c.toUpperCase()));
    if (usedSignatures.has(signature)) continue;

    usedFeels.add(feelKey);
    usedSignatures.add(signature);
    p.title = (p.feel || "Palette") + " Palette";
    palettes.push(p);
  }

  const batchSignature = JSON.stringify(
    palettes.map((p) => p.colors.map((c) => c.toUpperCase()))
  );
  if (batchSignature === lastRandomSignature && safety < 50) {
    // regenerate once if identical
    return generateRandomPalettesSet(count);
  }
  lastRandomSignature = batchSignature;

  return palettes;
}

// ---- Saved palettes (localStorage) ----
const SAVED_KEY = "vibePaletteSavedV4";

function getSavedPalettes() {
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch (e) {
    return [];
  }
}

function setSavedPalettes(palettes) {
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(palettes));
  } catch (e) {
    console.warn("Could not save palettes", e);
  }
}

function savePalettes(palettes, source) {
  const existing = getSavedPalettes();
  const stamped = palettes.map((p) => ({
    colors: p.colors,
    title: p.title || "",
    feel: p.feel || "",
    source,
    savedAt: Date.now()
  }));
  const combined = existing.concat(stamped);
  setSavedPalettes(combined);
  return combined;
}

// ---- Copy helpers ----
function copyToClipboard(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text);
  } else {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    try {
      document.execCommand("copy");
    } catch (e) {}
    document.body.removeChild(textarea);
    return Promise.resolve();
  }
}

// ---- Rendering ----
function renderPaletteCards(container, palettes, sourceLabel) {
  container.innerHTML = "";
  if (!palettes || !palettes.length) {
    container.innerHTML = "<p class='hint'>No palettes to show yet.</p>";
    return;
  }

  palettes.forEach((p) => {
    const card = document.createElement("div");
    card.className = "palette-card";

    const stripes = document.createElement("div");
    stripes.className = "palette-stripes";

    p.colors.forEach((hex) => {
      const hexUpper = hex.toUpperCase();
      const stripe = document.createElement("div");
      stripe.className = "palette-stripe";
      stripe.style.backgroundColor = hexUpper;

      const lum = getLuminanceFromHex(hexUpper);
      if (lum < 0.45) {
        stripe.classList.add("dark-text");
      }

      stripe.textContent = hexUpper;
      stripe.dataset.hex = hexUpper;

      stripe.addEventListener("click", () => {
        copyToClipboard(hexUpper).then(() => {
          const original = stripe.dataset.hex;
          stripe.textContent = "COPIED";
          setTimeout(() => {
            stripe.textContent = original;
          }, 800);
        });
      });

      stripes.appendChild(stripe);
    });

    card.appendChild(stripes);

    const meta = document.createElement("div");
    meta.className = "palette-meta";

    const titleEl = document.createElement("div");
    titleEl.className = "palette-title";
    titleEl.textContent = p.title || "Palette";

    const tagsEl = document.createElement("div");
    tagsEl.className = "palette-tags";
    const feelText = p.feel ? p.feel : "";
    if (feelText) {
      tagsEl.textContent = feelText;
      meta.appendChild(tagsEl);
    }

    const srcEl = document.createElement("div");
    srcEl.className = "palette-source";
    const srcText = sourceLabel || p.source || "";
    if (srcText) {
      srcEl.textContent = srcText;
      meta.appendChild(srcEl);
    }

    meta.insertBefore(titleEl, meta.firstChild);
    card.appendChild(meta);

    const footer = document.createElement("div");
    footer.className = "palette-footer";
    const copyBtn = document.createElement("button");
    copyBtn.className = "palette-copy-btn";
    copyBtn.textContent = "Copy palette";

    copyBtn.addEventListener("click", () => {
      const text = p.colors.map((c) => c.toUpperCase()).join("\n");
      copyToClipboard(text).then(() => {
        const originalText = copyBtn.textContent;
        copyBtn.textContent = "Copied!";
        setTimeout(() => {
          copyBtn.textContent = originalText;
        }, 900);
      });
    });

    footer.appendChild(copyBtn);
    card.appendChild(footer);

    container.appendChild(card);
  });
}

function renderSavedSection(container) {
  const saved = getSavedPalettes();
  if (!saved.length) {
    container.innerHTML =
      "<p class='hint'>You have no saved palettes yet.</p>";
    return;
  }
  renderPaletteCards(container, saved, "Saved");
}

// ---- Wiring up the UI ----
document.addEventListener("DOMContentLoaded", () => {
  const randomBtn = document.getElementById("randomBtn");
  const randomResult = document.getElementById("randomResult");
  const saveRandomBtn = document.getElementById("saveRandomBtn");

  const singleInput = document.getElementById("singleHex");
  const singleBtn = document.getElementById("singleBtn");
  const singleResult = document.getElementById("singleResult");
  const saveSingleBtn = document.getElementById("saveSingleBtn");

  const batchInput = document.getElementById("batchHex");
  const batchBtn = document.getElementById("batchBtn");
  const batchResult = document.getElementById("batchResult");
  const saveBatchBtn = document.getElementById("saveBatchBtn");

  const savedResult = document.getElementById("savedResult");
  const clearSavedBtn = document.getElementById("clearSavedBtn");

  let currentRandomPalettes = null;
  let currentSinglePalettes = null;
  let currentBatchPalettes = null;

  // Initial saved render
  renderSavedSection(savedResult);

  // Random palettes
  randomBtn.addEventListener("click", () => {
    const palettes = generateRandomPalettesSet(4);
    currentRandomPalettes = palettes;
    renderPaletteCards(randomResult, palettes, "Random");
    saveRandomBtn.disabled = false;
  });

  saveRandomBtn.addEventListener("click", () => {
    if (!currentRandomPalettes) return;
    savePalettes(currentRandomPalettes, "Random");
    renderSavedSection(savedResult);
    saveRandomBtn.disabled = true;
  });

  // Single color suggestions
  singleBtn.addEventListener("click", () => {
    const hex = singleInput.value;
    const palettes = generateSinglePalettes(hex);
    if (!palettes) {
      singleResult.innerHTML =
        "<p class='hint'>Please enter a valid 6-digit HEX color like #4A90E2.</p>";
      currentSinglePalettes = null;
      saveSingleBtn.disabled = true;
      return;
    }
    currentSinglePalettes = palettes;
    renderPaletteCards(singleResult, palettes, "Single Color");
    saveSingleBtn.disabled = false;
  });

  saveSingleBtn.addEventListener("click", () => {
    if (!currentSinglePalettes) return;
    savePalettes(currentSinglePalettes, "Single Color");
    renderSavedSection(savedResult);
    saveSingleBtn.disabled = true;
  });

  // Batch harmony
  batchBtn.addEventListener("click", () => {
    const lines = batchInput.value
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    const palettes = generateBatchPalettes(lines);
    if (!palettes.length) {
      batchResult.innerHTML =
        "<p class='hint'>Paste at least one valid HEX color (e.g. #4A90E2).</p>";
      currentBatchPalettes = null;
      saveBatchBtn.disabled = true;
      return;
    }
    currentBatchPalettes = palettes;
    renderPaletteCards(batchResult, palettes, "Batch");
    saveBatchBtn.disabled = false;
  });

  saveBatchBtn.addEventListener("click", () => {
    if (!currentBatchPalettes) return;
    savePalettes(currentBatchPalettes, "Batch");
    renderSavedSection(savedResult);
    saveBatchBtn.disabled = true;
  });

  // Clear saved
  clearSavedBtn.addEventListener("click", () => {
    setSavedPalettes([]);
    renderSavedSection(savedResult);
  });

  // Enter key triggers single color button
  singleInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      singleBtn.click();
    }
  });
});
