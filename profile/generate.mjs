// Zero-dependency SVG Bento Profile Generator for Kennisius-LOL (MASSIE 2.0)
// Palette: Obsidian Chrome (Onyx #0A0A0A, Charcoal Navy #0D1117, Tactical Slate #262D38, Blue Slate #536878, Alabaster Grey #E5E4E2)
// Run: node profile/generate.mjs

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname, extname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const CARDS_DIR = join(__dirname, "dist", "cards");
const ICONS_DIR = join(__dirname, "icons");
mkdirSync(CARDS_DIR, { recursive: true });

function loadIconDataUri(id) {
  for (const ext of [".svg", ".png"]) {
    const file = join(ICONS_DIR, `${id}${ext}`);
    if (existsSync(file)) {
      const mime = ext === ".svg" ? "image/svg+xml" : "image/png";
      const b64 = readFileSync(file).toString("base64");
      return `data:${mime};base64,${b64}`;
    }
  }
  return null;
}

const THEMES = {
  dark: {
    bg: "#0A0A0A",
    card: "#0D1117",
    cardAlt: "#12161C",
    surface: "#1A2029",
    border: "#262D38",
    borderAccent: "#536878",
    fg: "#E5E4E2",
    fgMuted: "#9AA5B1",
    fgDim: "#6E7F8E",
    accent: "#536878",
    accentBright: "#8FAAC0",
    dot: "#E5E4E2",
    dotOpacity: "0.08",
    glowOpacity: "0.26",
  },
  light: {
    bg: "#E5E4E2",
    card: "#F2F1EF",
    cardAlt: "#EAE8E5",
    surface: "#DCDAD7",
    border: "#C5C2BC",
    borderAccent: "#3F5261",
    fg: "#0A0A0A",
    fgMuted: "#3F4B56",
    fgDim: "#5A6B78",
    accent: "#3F5261",
    accentBright: "#2E475B",
    dot: "#3F5261",
    dotOpacity: "0.09",
    glowOpacity: "0.14",
  },
};

const MONO = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, Helvetica, Arial, sans-serif";
const JP = "'Yu Gothic', 'Hiragino Kaku Gothic ProN', 'Meiryo', sans-serif";

function esc(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function writeCard(filename, svg) {
  writeFileSync(join(CARDS_DIR, filename), svg.trim() + "\n", "utf8");
}

function wrapLines(text, maxChars) {
  const words = text.split(/\s+/);
  const lines = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function loadStats() {
  const statsFile = join(__dirname, "stats.json");
  if (existsSync(statsFile)) {
    try {
      return JSON.parse(readFileSync(statsFile, "utf8"));
    } catch {
      // Fall back to defaults
    }
  }
  return null;
}

const LIVE_STATS = loadStats();

// ---------------------------------------------------------------------------
// 1. HERO BANNER (100% width, 1200 x 320) — subtle animated drafting rings
// ---------------------------------------------------------------------------
function heroSvg(mode) {
  const t = THEMES[mode];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 320" width="1200" height="320">
  <defs>
    <pattern id="ht-${mode}" width="20" height="20" patternUnits="userSpaceOnUse">
      <circle cx="10" cy="10" r="1" fill="${t.dot}" fill-opacity="${t.dotOpacity}"/>
    </pattern>
    <radialGradient id="gl-${mode}" cx="82%" cy="40%" r="48%">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="${t.glowOpacity}"/>
      <stop offset="100%" stop-color="${t.card}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="scan-${mode}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${t.accentBright}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${t.accentBright}" stop-opacity="0.32"/>
      <stop offset="100%" stop-color="${t.accentBright}" stop-opacity="0"/>
    </linearGradient>
    <style>
      .ring-cw { animation: spinCW-${mode} 72s linear infinite; transform-origin: 940px 160px; }
      .ring-ccw { animation: spinCCW-${mode} 96s linear infinite; transform-origin: 940px 160px; }
      .kanji-pulse { animation: kPulse-${mode} 10s ease-in-out infinite; }
      .sweep { animation: scanMove-${mode} 12s ease-in-out infinite; }
      @keyframes spinCW-${mode} { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      @keyframes spinCCW-${mode} { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
      @keyframes kPulse-${mode} { 0%, 100% { fill-opacity: 0.08; } 50% { fill-opacity: 0.14; } }
      @keyframes scanMove-${mode} {
        0% { transform: translateY(16px); opacity: 0; }
        15% { opacity: 0.7; }
        85% { opacity: 0.7; }
        100% { transform: translateY(300px); opacity: 0; }
      }
      @media (prefers-reduced-motion: reduce) {
        .ring-cw, .ring-ccw, .kanji-pulse, .sweep { animation: none; }
      }
    </style>
  </defs>
  <rect x="4" y="4" width="1192" height="312" rx="14" fill="${t.card}" stroke="${t.border}" stroke-width="1.5"/>
  <rect x="4" y="4" width="1192" height="312" rx="14" fill="url(#ht-${mode})"/>
  <rect x="4" y="4" width="1192" height="312" rx="14" fill="url(#gl-${mode})"/>

  <!-- Subtle animated drafting crosshairs -->
  <line x1="940" y1="24" x2="940" y2="296" stroke="${t.borderAccent}" stroke-opacity="0.22" stroke-dasharray="3 8"/>
  <line x1="760" y1="160" x2="1160" y2="160" stroke="${t.borderAccent}" stroke-opacity="0.22" stroke-dasharray="3 8"/>
  <circle class="ring-cw" cx="940" cy="160" r="98" fill="none" stroke="${t.borderAccent}" stroke-opacity="0.28" stroke-dasharray="20 10 4 10"/>
  <circle class="ring-ccw" cx="940" cy="160" r="132" fill="none" stroke="${t.borderAccent}" stroke-opacity="0.16" stroke-dasharray="2 8"/>

  <!-- Kanji watermark -->
  <text class="kanji-pulse" x="940" y="218" text-anchor="middle" font-family="${JP}" font-size="168" font-weight="300" fill="${t.fg}" fill-opacity="0.09">創</text>

  <!-- Subtle scanline sweep -->
  <rect class="sweep" x="16" y="0" width="1168" height="1.2" fill="url(#scan-${mode})"/>

  <!-- Corner registration ticks -->
  <path d="M 28 46 L 28 28 L 46 28" fill="none" stroke="${t.accentBright}" stroke-opacity="0.65" stroke-width="1.5"/>
  <path d="M 1172 46 L 1172 28 L 1154 28" fill="none" stroke="${t.accentBright}" stroke-opacity="0.65" stroke-width="1.5"/>
  <path d="M 28 274 L 28 292 L 46 292" fill="none" stroke="${t.accentBright}" stroke-opacity="0.65" stroke-width="1.5"/>
  <path d="M 1172 274 L 1172 292 L 1154 292" fill="none" stroke="${t.accentBright}" stroke-opacity="0.65" stroke-width="1.5"/>

  <!-- Kicker -->
  <text x="58" y="84" font-family="${MONO}" font-size="12" letter-spacing="2.4" fill="${t.accentBright}">創 · MASSIE 2.0 · SYSTEMS ARCHITECTURE &amp; TOOLING</text>

  <!-- Main Heading -->
  <text x="58" y="152" font-family="${SANS}" font-size="52" font-weight="700" letter-spacing="-1.2" fill="${t.fg}">Mackenzie Birly Massie</text>

  <!-- Subline -->
  <text x="58" y="196" font-family="${SANS}" font-size="20" font-weight="400" fill="${t.fgMuted}">Zero bloat. Sub-50ms CLI tooling. Local-first systems &amp; deterministic UI.</text>

  <!-- Motto -->
  <text x="58" y="232" font-family="${JP}" font-size="14" letter-spacing="1.2" fill="${t.fgDim}">創と美のために — for the sake of creation and craft</text>

  <!-- Status Pill -->
  <rect x="58" y="254" width="298" height="28" rx="14" fill="${t.surface}" stroke="${t.borderAccent}" stroke-opacity="0.55" stroke-width="1"/>
  <circle cx="75" cy="268" r="4" fill="#6FA88A"/>
  <text x="88" y="272" font-family="${MONO}" font-size="11" letter-spacing="1.1" fill="${t.fg}">AVAILABLE FOR Q4 2026 CONTRACTS</text>
</svg>`;
}

// ---------------------------------------------------------------------------
// 2. STAT PAIR (50% each, 600 x 164)
// ---------------------------------------------------------------------------
function statCardSvg(mode, { kicker, bigValue, sublabel, metrics }) {
  const t = THEMES[mode];
  const metricEls = metrics
    .map((m, i) => {
      const x = 32 + i * 182;
      return `<text x="${x}" y="124" font-family="${MONO}" font-size="18" font-weight="700" fill="${t.fg}">${esc(m.value)}</text>
  <text x="${x}" y="142" font-family="${MONO}" font-size="10" letter-spacing="1.2" fill="${t.fgDim}">${esc(m.label)}</text>`;
    })
    .join("\n  ");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 164" width="600" height="164">
  <rect x="4" y="4" width="592" height="156" rx="12" fill="${t.card}" stroke="${t.border}" stroke-width="1.2"/>
  <text x="32" y="34" font-family="${MONO}" font-size="11" letter-spacing="1.8" fill="${t.accentBright}">${esc(kicker)}</text>
  <text x="32" y="72" font-family="${SANS}" font-size="30" font-weight="700" fill="${t.fg}">${esc(bigValue)}</text>
  <text x="32" y="92" font-family="${SANS}" font-size="13" fill="${t.fgMuted}">${esc(sublabel)}</text>
  <line x1="32" y1="104" x2="568" y2="104" stroke="${t.border}" stroke-width="1"/>
  ${metricEls}
</svg>`;
}

// ---------------------------------------------------------------------------
// 3. LANGUAGES / FOCUS BAR (100%, 1200 x 116)
// ---------------------------------------------------------------------------
function languagesSvg(mode) {
  const t = THEMES[mode];
  const palette =
    mode === "dark"
      ? ["#8FAAC0", "#536878", "#6FA88A", "#C9A96E", "#9AA5B1"]
      : ["#3F5261", "#5B7487", "#3E7A5C", "#8A6420", "#6B7280"];
  const rawSegments =
    LIVE_STATS?.languages?.length > 0
      ? LIVE_STATS.languages
      : [
          { name: "Vanilla ES6+", pct: 44 },
          { name: "HTML / CSS Tokens", pct: 24 },
          { name: "Node.js Streams", pct: 16 },
          { name: "Python TUI", pct: 10 },
          { name: "SQLite / FTS5", pct: 6 },
        ];
  const segments = rawSegments.slice(0, 5).map((s, i) => ({ ...s, color: palette[i % palette.length] }));
  const barW = 1136;
  let cursor = 32;
  const rects = segments
    .map((s) => {
      const w = Math.round((s.pct / 100) * barW);
      const r = `<rect x="${cursor}" y="48" width="${Math.max(w - 3, 2)}" height="12" rx="4" fill="${s.color}"/>`;
      cursor += w;
      return r;
    })
    .join("\n  ");

  const legend = segments
    .map((s, i) => {
      const x = 32 + i * 228;
      return `<circle cx="${x + 5}" cy="84" r="4.5" fill="${s.color}"/>
  <text x="${x + 16}" y="88" font-family="${MONO}" font-size="12" fill="${t.fg}">${esc(s.name)} <tspan fill="${t.fgDim}">${s.pct}%</tspan></text>`;
    })
    .join("\n  ");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 116" width="1200" height="116">
  <rect x="4" y="4" width="1192" height="108" rx="12" fill="${t.card}" stroke="${t.border}" stroke-width="1.2"/>
  <text x="32" y="34" font-family="${MONO}" font-size="11" letter-spacing="1.8" fill="${t.accentBright}">CORE STACK &amp; RUNTIME FOCUS</text>
  <text x="1168" y="34" text-anchor="end" font-family="${MONO}" font-size="11" letter-spacing="1.2" fill="${t.fgDim}">ZERO-DEPENDENCY FIRST</text>
  ${rects}
  ${legend}
</svg>`;
}

// ---------------------------------------------------------------------------
// 4. NOW CARD (100%, 1200 x 112)
// ---------------------------------------------------------------------------
function nowSvg(mode) {
  const t = THEMES[mode];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 112" width="1200" height="112">
  <rect x="4" y="4" width="1192" height="104" rx="12" fill="${t.card}" stroke="${t.border}" stroke-width="1.2"/>
  <rect x="4" y="20" width="3" height="72" rx="1.5" fill="${t.accentBright}"/>
  <text x="32" y="34" font-family="${MONO}" font-size="11" letter-spacing="1.8" fill="${t.accentBright}">NOW // ACTIVE FOCUS</text>
  <text x="32" y="64" font-family="${SANS}" font-size="18" font-weight="600" fill="${t.fg}">Engineering local-first PWAs, deterministic CLI suites &amp; security audits.</text>
  <text x="32" y="88" font-family="${SANS}" font-size="13.5" fill="${t.fgMuted}">Open for 1–2 week focused sprints, architecture audits, and custom tooling retainers · Remote worldwide</text>
</svg>`;
}

// ---------------------------------------------------------------------------
// 5. SECTION HEADER (100%, 1200 x 54)
// ---------------------------------------------------------------------------
function sectionHeaderSvg(mode, { index, title, kanji, rightLabel = "" }) {
  const t = THEMES[mode];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 54" width="1200" height="54">
  <text x="12" y="34" font-family="${MONO}" font-size="13" letter-spacing="2" fill="${t.accentBright}">${esc(index)}</text>
  <text x="58" y="34" font-family="${SANS}" font-size="18" font-weight="700" letter-spacing="0.4" fill="${t.fg}">${esc(title)}</text>
  <text x="${58 + title.length * 10.6 + 18}" y="34" font-family="${JP}" font-size="16" fill="${t.fgDim}">${esc(kanji)}</text>
  ${rightLabel ? `<text x="1188" y="34" text-anchor="end" font-family="${MONO}" font-size="11" letter-spacing="1.4" fill="${t.fgDim}">${esc(rightLabel)}</text>` : ""}
  <line x1="12" y1="48" x2="1188" y2="48" stroke="${t.border}" stroke-width="1"/>
</svg>`;
}

// ---------------------------------------------------------------------------
// 6. PROJECT CARD (33.33% width, 400 x 192)
// ---------------------------------------------------------------------------
function projectCardSvg(mode, { id, mod, status, name, desc, tags }) {
  const t = THEMES[mode];
  const iconUri = loadIconDataUri(id);
  const lines = wrapLines(desc, 42).slice(0, 3);
  const descEls = lines
    .map((line, i) => `<text x="24" y="${96 + i * 20}" font-family="${SANS}" font-size="13" fill="${t.fgMuted}">${esc(line)}</text>`)
    .join("\n  ");

  let tagX = 24;
  const tagEls = tags
    .slice(0, 3)
    .map((tag) => {
      const w = tag.length * 6.8 + 16;
      const el = `<rect x="${tagX}" y="156" width="${w}" height="20" rx="5" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
  <text x="${tagX + w / 2}" y="170" text-anchor="middle" font-family="${MONO}" font-size="9.5" letter-spacing="0.5" fill="${t.fgMuted}">${esc(tag)}</text>`;
      tagX += w + 6;
      return el;
    })
    .join("\n  ");

  const clipDef = iconUri
    ? `<defs><clipPath id="ic-${esc(id)}-${mode}"><rect x="24" y="42" width="28" height="28" rx="6"/></clipPath></defs>`
    : "";
  const iconEl = iconUri
    ? `<rect x="23" y="41" width="30" height="30" rx="7" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
  <image href="${iconUri}" x="24" y="42" width="28" height="28" clip-path="url(#ic-${esc(id)}-${mode})" preserveAspectRatio="xMidYMid slice"/>`
    : "";
  const titleX = iconUri ? 62 : 24;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 192" width="400" height="192">
  ${clipDef}
  <rect x="4" y="4" width="392" height="184" rx="12" fill="${t.card}" stroke="${t.border}" stroke-width="1.2"/>
  <text x="24" y="30" font-family="${MONO}" font-size="10" letter-spacing="1.4" fill="${t.accentBright}">${esc(mod)}</text>
  <text x="376" y="30" text-anchor="end" font-family="${MONO}" font-size="9.5" letter-spacing="1" fill="${t.fgDim}">${esc(status)}</text>
  ${iconEl}
  <text x="${titleX}" y="64" font-family="${SANS}" font-size="21" font-weight="700" fill="${t.fg}">${esc(name)}</text>
  ${descEls}
  ${tagEls}
</svg>`;
}

// ---------------------------------------------------------------------------
// 7. COMPACT SHIPPED REPO CARD (33.33%, 400 x 108)
// ---------------------------------------------------------------------------
function repoCardSvg(mode, { id, name, desc, lang }) {
  const t = THEMES[mode];
  const iconUri = loadIconDataUri(id);
  const lines = wrapLines(desc, 44).slice(0, 2);
  const descEls = lines
    .map((line, i) => `<text x="22" y="${56 + i * 17}" font-family="${SANS}" font-size="12" fill="${t.fgMuted}">${esc(line)}</text>`)
    .join("\n  ");

  const clipDef = iconUri
    ? `<defs><clipPath id="rc-${esc(id)}-${mode}"><rect x="22" y="16" width="22" height="22" rx="5"/></clipPath></defs>`
    : "";
  const iconEl = iconUri
    ? `<rect x="21" y="15" width="24" height="24" rx="6" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
  <image href="${iconUri}" x="22" y="16" width="22" height="22" clip-path="url(#rc-${esc(id)}-${mode})" preserveAspectRatio="xMidYMid slice"/>`
    : "";
  const titleX = iconUri ? 52 : 22;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 108" width="400" height="108">
  ${clipDef}
  <rect x="4" y="4" width="392" height="100" rx="10" fill="${t.cardAlt}" stroke="${t.border}" stroke-width="1"/>
  ${iconEl}
  <text x="${titleX}" y="32" font-family="${MONO}" font-size="14" font-weight="700" fill="${t.fg}">${esc(name)}</text>
  <text x="378" y="32" text-anchor="end" font-family="${MONO}" font-size="10" fill="${t.accentBright}">${esc(lang)}</text>
  ${descEls}
</svg>`;
}

// ---------------------------------------------------------------------------
// 8. TECH STACK STRIP (100%, 1200 x 136)
// ---------------------------------------------------------------------------
function stackSvg(mode) {
  const t = THEMES[mode];
  const rows = [
    ["JavaScript ES6+", "Node.js", "HTML5", "CSS3 Tokens", "Canvas 2D", "Web Crypto API", "Service Workers"],
    ["SQLite FTS5", "Python", "Textual / Rich", "Git", "Linux", "CSP Hardening", "WCAG AAA", "PWA"],
  ];

  const pillEls = rows
    .map((row, ri) => {
      let x = 32;
      const y = 52 + ri * 38;
      return row
        .map((label) => {
          const w = label.length * 7.8 + 26;
          const el = `<rect x="${x}" y="${y}" width="${w}" height="28" rx="6" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
  <text x="${x + w / 2}" y="${y + 18}" text-anchor="middle" font-family="${MONO}" font-size="11.5" fill="${t.fg}">${esc(label)}</text>`;
          x += w + 10;
          return el;
        })
        .join("\n  ");
    })
    .join("\n  ");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 136" width="1200" height="136">
  <rect x="4" y="4" width="1192" height="128" rx="12" fill="${t.card}" stroke="${t.border}" stroke-width="1.2"/>
  <text x="32" y="32" font-family="${MONO}" font-size="11" letter-spacing="1.8" fill="${t.accentBright}">TOOLKIT &amp; TECHNOLOGIES</text>
  ${pillEls}
</svg>`;
}

// ---------------------------------------------------------------------------
// 9. SOCIAL / CONNECT TILE (25%, 300 x 86)
// ---------------------------------------------------------------------------
function socialCardSvg(mode, { label, handle }) {
  const t = THEMES[mode];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 86" width="300" height="86">
  <rect x="4" y="4" width="292" height="78" rx="10" fill="${t.card}" stroke="${t.border}" stroke-width="1.2"/>
  <text x="22" y="34" font-family="${MONO}" font-size="10.5" letter-spacing="1.6" fill="${t.accentBright}">${esc(label)}</text>
  <text x="22" y="60" font-family="${SANS}" font-size="15" font-weight="600" fill="${t.fg}">${esc(handle)}</text>
  <text x="276" y="48" text-anchor="end" font-family="${MONO}" font-size="15" fill="${t.fgDim}">&#8599;</text>
</svg>`;
}

// ---------------------------------------------------------------------------
// 10. FOOTER BANNER & CTA ROW
// ---------------------------------------------------------------------------
function footerSvg(mode) {
  const t = THEMES[mode];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 116" width="1200" height="116">
  <rect x="4" y="4" width="1192" height="108" rx="12" fill="${t.card}" stroke="${t.border}" stroke-width="1.2"/>
  <text x="600" y="52" text-anchor="middle" font-family="${SANS}" font-size="24" font-weight="700" fill="${t.fg}">Let&#39;s engineer something deterministic.</text>
  <text x="600" y="80" text-anchor="middle" font-family="${MONO}" font-size="12" letter-spacing="1.6" fill="${t.fgDim}">創と美のために · ZERO BLOAT · HANDCRAFTED SYSTEMS</text>
</svg>`;
}

function ctaSvg(mode, { label, accent = false }) {
  const t = THEMES[mode];
  const fill = accent ? t.accent : t.cardAlt;
  const fg = accent ? "#F5F5F3" : t.fg;
  const stroke = accent ? t.accent : t.borderAccent;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 58" width="400" height="58">
  <rect x="4" y="4" width="392" height="50" rx="10" fill="${fill}" stroke="${stroke}" stroke-width="1.2"/>
  <text x="200" y="34" text-anchor="middle" font-family="${MONO}" font-size="13" font-weight="600" letter-spacing="1.4" fill="${fg}">${esc(label)}</text>
</svg>`;
}

// ---------------------------------------------------------------------------
// CONTENT DATA (from real public repos + MASSIE 2.0 portfolio)
// ---------------------------------------------------------------------------
const FEATURED_PROJECTS = [
  {
    id: "ext",
    mod: "MOD.01 // TREASURY",
    status: "STABLE · PROD",
    name: "EXT",
    url: "https://github.com/Kennisius-LOL/EXT",
    desc: "Local-first 4-view personal treasury, cashflow ledger, and runway console with zero runtime deps and Android WebView APK shell.",
    tags: ["ES6+", "LOCAL-FIRST", "ANDROID"],
  },
  {
    id: "cadence",
    mod: "MOD.02 // RADAR",
    status: "STABLE · PWA",
    name: "Cadence",
    url: "https://github.com/Kennisius-LOL/cadence",
    desc: "Offline mobile radar PWA tracking recurring bills, licenses, and trial cutoffs with an anchor-day recurrence engine.",
    tags: ["PWA", "ZERO-DRIFT", "ICS"],
  },
  {
    id: "bill-grid",
    mod: "MOD.03 // BILLING",
    status: "STABLE · PWA",
    name: "Bill-Grid",
    url: "https://github.com/Kennisius-LOL/bill-grid",
    desc: "Deterministic offline billing, dual-layer VAT/PPN + WHT/PPh tax schedule, AES-256-GCM vault, and A4 print-ready output.",
    tags: ["STATE MACHINE", "AES-256", "A4"],
  },
  {
    id: "streamforge",
    mod: "MOD.04 // CLI",
    status: "ACTIVE · CLI",
    name: "streamforge-CLI",
    url: "https://github.com/Kennisius-LOL/streamforge-CLI",
    desc: "Automated Node.js CLI orchestration utility built for async stream transforms and deterministic sub-50ms execution.",
    tags: ["NODE.JS", "STREAMS", "ESM"],
  },
  {
    id: "token-lab",
    mod: "MOD.05 // SEC-LAB",
    status: "PUBLIC · TOOL",
    name: "token-lab",
    url: "https://github.com/Kennisius-LOL/token-lab",
    desc: "Zero-dependency OAuth 2.1, PKCE, DPoP & JWT exploit sandbox powered by the native browser Web Crypto API.",
    tags: ["WEB CRYPTO", "OAUTH 2.1", "JWT"],
  },
  {
    id: "kb",
    mod: "MOD.06 // KNOWLEDGE",
    status: "PUBLIC · APP",
    name: "kb",
    url: "https://github.com/Kennisius-LOL/kb",
    desc: "Local-first personal knowledge base with plain Markdown files, rebuildable SQLite FTS5 search, wiki-links, and CLI.",
    tags: ["SQLITE FTS5", "MARKDOWN", "CLI"],
  },
  {
    id: "openlinear",
    mod: "MOD.07 // WORKFLOW",
    status: "PUBLIC · APP",
    name: "OpenLinear",
    url: "https://github.com/Kennisius-LOL/OpenLinear",
    desc: "Local-first keyboard-driven Linear alternative featuring crisp issue triage UI and native gh CLI sync.",
    tags: ["LOCAL-FIRST", "GH CLI", "UX"],
  },
  {
    id: "chronos-os",
    mod: "MOD.08 // SIM-OS",
    status: "WIP · SIM",
    name: "Chronos-OS",
    url: "https://github.com/Kennisius-LOL/Chronos-OS",
    desc: "Browser-based virtual operating system simulation with multi-window canvas management built without framework crutches.",
    tags: ["VANILLA JS", "60FPS", "SIM"],
  },
  {
    id: "grid-pulse",
    mod: "MOD.09 // TELEMETRY",
    status: "PUBLIC · UI",
    name: "Grid-Pulse",
    url: "https://github.com/Kennisius-LOL/Grid-Pulse",
    desc: "High-contrast telemetry and system monitoring grid engineered for fast glanceable signal tracking.",
    tags: ["TELEMETRY", "DASHBOARD", "JS"],
  },
];

const RECENT_REPOS = [
  {
    id: "portfolio",
    name: "mbmassie.github.io",
    url: "https://github.com/Kennisius-LOL/mbmassie.github.io",
    lang: "HTML/CSS",
    desc: "MASSIE 2.0 portfolio, architectural dossier & contract dispatch portal.",
  },
  {
    id: "deepwork-id",
    name: "DeepWork-ID",
    url: "https://github.com/Kennisius-LOL/DeepWork-ID",
    lang: "JS",
    desc: "Distraction-free focus environment crafted for deep engineering blocks.",
  },
  {
    id: "streaker",
    name: "Streaker",
    url: "https://github.com/Kennisius-LOL/Streaker",
    lang: "JS",
    desc: "Minimal habit and consistency streak tracker built for daily momentum.",
  },
  {
    id: "focusflow",
    name: "FocusFLow",
    url: "https://github.com/Kennisius-LOL/FocusFLow",
    lang: "JS",
    desc: "Lightweight task cadence and session timer with clean keyboard flow.",
  },
  {
    id: "banking-core",
    name: "banking-core-ledger",
    url: "https://github.com/Kennisius-LOL/banking-core-ledger",
    lang: "HTML/JS",
    desc: "Deterministic double-entry ledger prototype and account core sandbox.",
  },
  {
    id: "home-cockpit",
    name: "Home-Cockpit",
    url: "https://github.com/Kennisius-LOL/Home-Cockpit",
    lang: "JS",
    desc: "Personal command dashboard milestone for daily tools and status checks.",
  },
];

const SOCIALS = [
  { id: "website", label: "PORTFOLIO", handle: "mbmassie.github.io", url: "https://kennisius-lol.github.io/mbmassie.github.io/" },
  { id: "github", label: "GITHUB", handle: "@Kennisius-LOL", url: "https://github.com/Kennisius-LOL" },
  { id: "linkedin", label: "LINKEDIN", handle: "kenzie-massie", url: "https://www.linkedin.com/in/kenzie-massie-13048a456/" },
  { id: "x", label: "X / TWITTER", handle: "@MassieMackenzie", url: "https://x.com/MassieMackenzie" },
];

// ---------------------------------------------------------------------------
// GENERATE ALL DARK + LIGHT CARDS
// ---------------------------------------------------------------------------
for (const mode of ["dark", "light"]) {
  writeCard(`hero-${mode}.svg`, heroSvg(mode));
  const repoCount = LIVE_STATS?.publicRepos ?? 19;
  const starCount = LIVE_STATS?.stars ?? 0;
  const updatedLabel = LIVE_STATS?.updatedAt ? ` · synced ${LIVE_STATS.updatedAt}` : "";
  writeCard(
    `stats-${mode}.svg`,
    statCardSvg(mode, {
      kicker: "ENGINEERING METRICS // 解",
      bigValue: `${repoCount} Public Repos`,
      sublabel: `Handcrafted systems, CLIs & local-first PWAs${updatedLabel}`,
      metrics: [
        { value: `${starCount}`, label: "TOTAL STARS" },
        { value: "0%", label: "EXTERNAL BLOAT" },
        { value: "<50ms", label: "CLI BOOT TARGET" },
      ],
    })
  );
  writeCard(
    `activity-${mode}.svg`,
    statCardSvg(mode, {
      kicker: "DESIGN AXIOMS // 道",
      bigValue: "Obsidian Chrome",
      sublabel: "Deterministic state · Radical clarity · Zero telemetry",
      metrics: [
        { value: "AAA", label: "CONTRAST TARGET" },
        { value: "8pt", label: "SPATIAL SCALE" },
        { value: "100%", label: "LOCAL-FIRST" },
      ],
    })
  );
  writeCard(`languages-${mode}.svg`, languagesSvg(mode));
  writeCard(`now-${mode}.svg`, nowSvg(mode));
  writeCard(`h-projects-${mode}.svg`, sectionHeaderSvg(mode, { index: "01", title: "FEATURED BUILDS", kanji: "作", rightLabel: "9 SELECTED REPOS" }));
  writeCard(`h-shipped-${mode}.svg`, sectionHeaderSvg(mode, { index: "02", title: "RECENTLY SHIPPED", kanji: "法", rightLabel: "ACTIVE WORKSPACE" }));
  writeCard(`h-connect-${mode}.svg`, sectionHeaderSvg(mode, { index: "03", title: "CONNECT & DISPATCH", kanji: "信", rightLabel: "DIRECT ACCESS" }));
  writeCard(`stack-${mode}.svg`, stackSvg(mode));
  writeCard(`footer-${mode}.svg`, footerSvg(mode));
  writeCard(`cta-portfolio-${mode}.svg`, ctaSvg(mode, { label: "PORTFOLIO & DOSSIER", accent: true }));
  writeCard(`cta-email-${mode}.svg`, ctaSvg(mode, { label: "EMAIL DISPATCH" }));
  writeCard(`cta-linkedin-${mode}.svg`, ctaSvg(mode, { label: "LINKEDIN" }));

  for (const p of FEATURED_PROJECTS) {
    writeCard(`project-${p.id}-${mode}.svg`, projectCardSvg(mode, p));
  }
  for (const r of RECENT_REPOS) {
    writeCard(`repo-${r.id}-${mode}.svg`, repoCardSvg(mode, r));
  }
  for (const s of SOCIALS) {
    writeCard(`social-${s.id}-${mode}.svg`, socialCardSvg(mode, s));
  }
}

// ---------------------------------------------------------------------------
// GENERATE README.md
// ---------------------------------------------------------------------------
function pic(name, width, alt, href = null) {
  const inner = `<picture><source media="(prefers-color-scheme: dark)" srcset="profile/dist/cards/${name}-dark.svg"><img src="profile/dist/cards/${name}-light.svg" width="${width}" alt="${esc(alt)}"></picture>`;
  return href ? `<a href="${href}">${inner}</a>` : inner;
}

const projectLinks = FEATURED_PROJECTS.map((p) =>
  pic(`project-${p.id}`, "33.33%", `${p.name}: ${p.desc}`, p.url)
).join("");

const repoLinks = RECENT_REPOS.map((r) =>
  pic(`repo-${r.id}`, "33.33%", `${r.name}: ${r.desc}`, r.url)
).join("");

const socialLinks = SOCIALS.map((s) =>
  pic(`social-${s.id}`, "25%", `${s.label}: ${s.handle}`, s.url)
).join("");

const readme = `<!-- GENERATED by profile/generate.mjs. Edit profile/generate.mjs and rerun \`node profile/generate.mjs\`. -->

<div align="center">${pic("hero", "100%", "Mackenzie Birly Massie — MASSIE 2.0", "https://kennisius-lol.github.io/mbmassie.github.io/")}</div>

<p align="center"><a href="https://github.com/Kennisius-LOL"><img src="https://komarev.com/ghpvc/?username=Kennisius-LOL&label=PROFILE%20VIEWS&color=536878&labelColor=0A0A0A&style=flat-square" alt="Profile views"></a></p>

<div align="center">${pic("stats", "50%", "Engineering metrics: 19 public repos", "https://github.com/Kennisius-LOL?tab=repositories")}${pic("activity", "50%", "Design axioms: Obsidian Chrome", "https://kennisius-lol.github.io/mbmassie.github.io/")}${pic("languages", "100%", "Core stack and runtime focus", "https://github.com/Kennisius-LOL?tab=repositories")}${pic("now", "100%", "Active focus", "https://kennisius-lol.github.io/mbmassie.github.io/")}${pic("h-projects", "100%", "Featured builds")}${projectLinks}${pic("h-shipped", "100%", "Recently shipped", "https://github.com/Kennisius-LOL?tab=repositories&sort=updated")}${repoLinks}${pic("stack", "100%", "Toolkit and technologies")}${pic("h-connect", "100%", "Connect and dispatch")}${socialLinks}</div>

<details>
<summary><b>More GitHub stats</b></summary>
<br>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Kennisius-LOL/Kennisius-LOL/output/github-contribution-grid-snake-dark.svg">
  <img src="https://raw.githubusercontent.com/Kennisius-LOL/Kennisius-LOL/output/github-contribution-grid-snake.svg" alt="Snake eating the contribution grid" width="100%">
</picture>
</details>

<div align="center">${pic("footer", "100%", "Let's engineer something deterministic.", "https://kennisius-lol.github.io/mbmassie.github.io/")}${pic("cta-portfolio", "33.33%", "Portfolio and dossier", "https://kennisius-lol.github.io/mbmassie.github.io/")}${pic("cta-email", "33.33%", "Email dispatch", "mailto:kenziemassie13@gmail.com")}${pic("cta-linkedin", "33.33%", "LinkedIn", "https://www.linkedin.com/in/kenzie-massie-13048a456/")}</div>
`;

writeFileSync(join(ROOT, "README.md"), readme, "utf8");
console.log("Generated README.md and all Dark/Light SVG cards in profile/dist/cards/");
