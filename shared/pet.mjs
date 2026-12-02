// Original Pixel-Art Animated Mascots, ported from claude-style 1.7.5.
// ESM module for the web surface: export { PET_CSS, MASCOTS, SPRITE_SPECS, createAnimatedPet }.

const MASCOTS = Object.freeze([
  {
    id: "crab",
    name: { en: "Clawd Crab", "zh-CN": "Clawd 像素蟹" },
    tagline: { en: "Original pixel crab with 19 animations", "zh-CN": "原始像素蟹，19 组动画" },
  },
  {
    id: "deepy",
    name: { en: "Deepy Whale", "zh-CN": "Deepy 小鲸鱼" },
    tagline: { en: "Pixel whale with a lively water spout", "zh-CN": "带喷水动画的像素小鲸鱼" },
  },
  {
    id: "whalegirl",
    name: { en: "Whale Girl", "zh-CN": "鲸娘" },
    tagline: { en: "Pixel whale-hoodie companion", "zh-CN": "鲸鱼卫衣像素伙伴" },
  },
  {
    id: "off",
    name: { en: "Hidden", "zh-CN": "关闭" },
    tagline: { en: "Hide the companion", "zh-CN": "隐藏桌面小宠物" },
  },
]);

const PET_STATES = Object.freeze([
  { id: "idle", bubble: { en: "Ready when you are", "zh-CN": "随时待命" } },
  { id: "thinking", bubble: { en: "Reasoning deeply...", "zh-CN": "正在认真推演…" } },
  { id: "typing", bubble: { en: "Clean prompt!", "zh-CN": "这个思路很清晰~" } },
  { id: "conducting", bubble: { en: "Tools & agents busy", "zh-CN": "工具与子任务运行中" } },
  { id: "building", bubble: { en: "Compiling & testing...", "zh-CN": "构建与检查中…" } },
  { id: "compacting", bubble: { en: "Tidying context...", "zh-CN": "正在整理上下文…" } },
  { id: "music", bubble: { en: "Lo-fi coding beats~", "zh-CN": "跟着节拍写代码~" } },
  { id: "notification", bubble: { en: "Waiting for your OK!", "zh-CN": "需要你确认一下！" } },
  { id: "error", bubble: { en: "Hit a small snag", "zh-CN": "遇到了一点状况" } },
  { id: "happy", bubble: { en: "Turn complete!", "zh-CN": "本轮已完成！" } },
  { id: "sleeping", bubble: { en: "Zzz... resting", "zh-CN": "Zzz… 休息片刻" } },
]);

function pickText(value, locale) {
  if (typeof value === "string") return value;
  if (!value || typeof value !== "object") return "";
  const isZh = typeof locale === "string" && locale.toLowerCase().startsWith("zh");
  return (isZh ? value["zh-CN"] : value.en) || value.en || value["zh-CN"] || "";
}

const SVG_NS = "http://www.w3.org/2000/svg";

const CRAB_FRAME_MS = 80;
const CRAB_GUTTER = 1;
const CRAB_SHEETS = {
  idle: { frames: 24, box: [24, 20, 24, 16], still: 0 },
  "idle-look": { frames: 31, box: [24, 20, 24, 16], still: 0 },
  "idle-wave": { frames: 12, box: [24, 15, 24, 21], still: 0 },
  "idle-laptop": { frames: 43, box: [14, 13, 34, 23], still: 0 },
  thinking: { frames: 48, box: [20, 0, 30, 36], still: 24 },
  typing: { frames: 6, box: [15, 22, 28, 14], still: 0 },
  music: { frames: 16, box: [19, 9, 31, 27], still: 0 },
  conducting: { frames: 24, box: [20, 12, 29, 24], still: 0 },
  building: { frames: 6, box: [15, 19, 28, 17], still: 0 },
  error: { frames: 24, box: [23, 11, 26, 25], still: 4 },
  happy: { frames: 32, box: [18, 6, 34, 30], still: 3 },
  notification: { frames: 16, box: [24, 8, 24, 28], still: 0 },
  compacting: { frames: 20, box: [21, 20, 30, 16], still: 3 },
  sleeping: { frames: 32, box: [18, 1, 31, 35], still: 0 },
  waking: { frames: 12, box: [24, 4, 24, 32], still: 11 },
  "poke-left": { frames: 10, box: [24, 20, 27, 16], still: 0 },
  "poke-right": { frames: 10, box: [21, 20, 27, 16], still: 0 },
  tickle: { frames: 16, box: [23, 18, 26, 18], still: 0 },
  drag: { frames: 8, box: [23, 12, 26, 22], still: 0 },
};

const DEEPY_FRAME_MS = 50;
const DEEPY_GUTTER = 1;
const DEEPY_SHEETS = {
  idle: { frames: 48, box: [12, 26, 36, 24], still: 0 },
  "idle-look": { frames: 68, box: [11, 11, 37, 39], still: 0 },
  "idle-spout": { frames: 64, box: [8, 17, 39, 33], still: 0 },
  thinking: { frames: 48, box: [0, 6, 47, 44], still: 20 },
  typing: { frames: 48, box: [0, 17, 52, 33], still: 16 },
  music: { frames: 32, box: [2, 10, 48, 40], still: 0 },
  conducting: { frames: 48, box: [1, 0, 51, 50], still: 6 },
  building: { frames: 48, box: [2, 0, 50, 50], still: 0 },
  error: { frames: 48, box: [4, 17, 45, 33], still: 24 },
  happy: { frames: 52, box: [0, 5, 52, 45], still: 44 },
  notification: { frames: 32, box: [3, 7, 47, 43], still: 12 },
  compacting: { frames: 56, box: [2, 14, 46, 36], still: 20 },
  sleeping: { frames: 64, box: [2, 2, 44, 48], still: 10 },
  waking: { frames: 30, box: [8, 4, 44, 46], still: 29 },
  "poke-left": { frames: 40, box: [1, 16, 50, 34], still: 0 },
  "poke-right": { frames: 40, box: [8, 16, 44, 34], still: 0 },
  tickle: { frames: 48, box: [9, 17, 43, 33], still: 0 },
  drag: { frames: 24, box: [10, 4, 41, 46], still: 0 },
};

const WHALE_GIRL_FRAME_MS = 100;
const WHALE_GIRL_SHEETS = {
  idle: { frames: 21, box: [0, 0, 69, 66], still: 0, columns: 21, durs: [700, 280, 280, 240, 360, 60, 90, 60, 650, 280, 280, 240, 420, 60, 80, 60, 140, 60, 80, 60, 800] },
  "idle-look": { frames: 13, box: [0, 0, 69, 66], still: 0, columns: 13, durs: [500, 420, 70, 80, 70, 380, 420, 110, 420, 140, 140, 140, 400] },
  "idle-spout": { frames: 11, box: [0, 0, 69, 66], still: 0, columns: 11, durs: [450, 260, 110, 110, 130, 150, 170, 170, 170, 350, 400] },
  thinking: { frames: 17, box: [0, 0, 69, 66], still: 0, columns: 17, durs: [220, 220, 260, 260, 260, 300, 170, 170, 170, 170, 170, 170, 90, 110, 200, 200, 260] },
  typing: { frames: 14, box: [0, 0, 69, 66], still: 0, columns: 14, durs: [150, 170, 150, 170, 150, 170, 210, 150, 170, 150, 170, 150, 170, 210] },
  music: { frames: 8, box: [0, 0, 69, 66], still: 0, columns: 8, durs: [150, 150, 150, 150, 150, 150, 150, 150] },
  conducting: { frames: 12, box: [0, 0, 69, 66], still: 0, columns: 12, durs: [150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150] },
  building: { frames: 24, box: [0, 0, 69, 66], still: 0, columns: 24, durs: [130, 100, 80, 90, 100, 120, 90, 130, 130, 100, 80, 90, 100, 120, 90, 130, 130, 100, 80, 90, 100, 120, 90, 130] },
  error: { frames: 10, box: [0, 0, 69, 66], still: 0, columns: 10, durs: [90, 80, 80, 80, 90, 200, 200, 160, 200, 300] },
  happy: { frames: 11, box: [0, 0, 69, 66], still: 0, columns: 11, durs: [200, 90, 90, 100, 100, 100, 100, 110, 110, 120, 400] },
  notification: { frames: 8, box: [0, 0, 69, 66], still: 0, columns: 8, durs: [110, 110, 110, 110, 110, 110, 110, 110] },
  compacting: { frames: 10, box: [0, 0, 69, 66], still: 0, columns: 10, durs: [300, 130, 130, 130, 130, 200, 100, 160, 220, 240] },
  sleeping: { frames: 6, box: [0, 0, 69, 66], still: 0, columns: 6, durs: [330, 330, 330, 330, 330, 330] },
  waking: { frames: 11, box: [0, 0, 69, 66], still: 0, columns: 11, durs: [420, 110, 120, 100, 100, 110, 200, 70, 80, 70, 500] },
  "poke-left": { frames: 11, box: [0, 0, 69, 66], still: 0, columns: 11, durs: [300, 110, 90, 90, 200, 140, 140, 240, 200, 200, 400] },
  "poke-right": { frames: 11, box: [0, 0, 69, 66], still: 0, columns: 11, durs: [300, 110, 90, 90, 200, 140, 140, 240, 200, 200, 400] },
  tickle: { frames: 14, box: [0, 0, 69, 66], still: 0, columns: 14, durs: [90, 90, 90, 90, 90, 90, 90, 90, 90, 90, 90, 90, 200, 400] },
  drag: { frames: 10, box: [0, 0, 69, 66], still: 0, columns: 10, durs: [90, 90, 90, 90, 90, 90, 90, 90, 90, 90] },
};

const SPRITE_SPECS = {
  crab: {
    canvasW: 104,
    canvasH: 72,
    frameMs: CRAB_FRAME_MS,
    gutter: CRAB_GUTTER,
    pixelated: true,
    hasInk: true,
    sheets: CRAB_SHEETS,
    extras: ["idle-look", "idle-wave", "idle-laptop"],
  },
  deepy: {
    canvasW: 104,
    canvasH: 104,
    frameMs: DEEPY_FRAME_MS,
    gutter: DEEPY_GUTTER,
    pixelated: false,
    hasInk: false,
    sheets: DEEPY_SHEETS,
    extras: ["idle-look", "idle-spout"],
  },
  whalegirl: {
    canvasW: 138,
    canvasH: 132,
    frameMs: WHALE_GIRL_FRAME_MS,
    gutter: 0,
    pixelated: true,
    hasInk: false,
    sheets: WHALE_GIRL_SHEETS,
    extras: ["idle-look", "idle-spout"],
  },
};

const imageStatusCache = new Map();

function preloadImage(doc, url) {
  if (!url) return Promise.resolve(false);
  const cached = imageStatusCache.get(url);
  if (cached === "ok") return Promise.resolve(true);
  if (cached === "fail") return Promise.resolve(false);
  if (cached && typeof cached.then === "function") return cached;
  const p = new Promise((resolve) => {
    const img = doc.createElement("img");
    img.decoding = "async";
    img.onload = () => {
      imageStatusCache.set(url, "ok");
      resolve(true);
    };
    img.onerror = () => {
      imageStatusCache.set(url, "fail");
      resolve(false);
    };
    img.src = url;
  });
  imageStatusCache.set(url, p);
  return p;
}

const PET_CSS = `
.cs-pet-root {
  --cs-pet-accent: #D97757;
  --cs-pet-ink: #161616;
  --cs-pet-ink-mask: #91888B;
  --cs-pet-surface: #FFFFFF;
  --cs-pet-border: rgba(22, 22, 22, 0.14);
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  user-select: none;
  -webkit-user-select: none;
  pointer-events: none;
  font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}
.cs-pet-root[data-theme="dark"] {
  --cs-pet-ink: #FDFDFD;
  --cs-pet-ink-mask: #A9A29F;
  --cs-pet-surface: #262625;
  --cs-pet-border: rgba(253, 253, 253, 0.16);
}
.cs-pet-btn {
  position: relative;
  pointer-events: auto;
  display: inline-flex;
  align-items: flex-end;
  justify-content: center;
  width: 52px;
  height: 44px;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
  color: var(--cs-pet-accent);
  filter: drop-shadow(0 4px 10px rgba(0, 0, 0, 0.14));
  transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
  outline: none;
}
.cs-pet-root[data-size="sm"] .cs-pet-btn { width: 38px; height: 32px; }
.cs-pet-root[data-size="lg"] .cs-pet-btn { width: 108px; height: 92px; }

/* Pixel-art sprite sizing */
.cs-pet-root[data-render="sprite"] .cs-pet-btn {
  width: 110px;
  height: 76px;
  filter: drop-shadow(0 3px 6px rgba(0, 0, 0, 0.16));
}
.cs-pet-root[data-theme="dark"][data-render="sprite"] .cs-pet-btn {
  filter: drop-shadow(0 3px 7px rgba(0, 0, 0, 0.4));
}
.cs-pet-root[data-render="sprite"][data-mascot="deepy"] .cs-pet-btn {
  width: 92px;
  height: 88px;
}
.cs-pet-root[data-render="sprite"][data-mascot="whalegirl"] .cs-pet-btn {
  width: 108px;
  height: 102px;
}
.cs-pet-root[data-render="sprite"][data-size="sm"] .cs-pet-btn {
  width: 48px;
  height: 38px;
}
.cs-pet-root[data-render="sprite"][data-size="sm"][data-mascot="deepy"] .cs-pet-btn {
  width: 46px;
  height: 44px;
}
.cs-pet-root[data-render="sprite"][data-size="sm"][data-mascot="whalegirl"] .cs-pet-btn {
  width: 52px;
  height: 48px;
}
.cs-pet-root[data-render="sprite"][data-size="lg"] .cs-pet-btn {
  width: 132px;
  height: 112px;
}
.cs-pet-root[data-render="sprite"][data-size="lg"][data-mascot="whalegirl"] .cs-pet-btn {
  width: 146px;
  height: 136px;
}

.cs-pet-btn:hover { transform: translateY(-2px) scale(1.04); }
.cs-pet-btn:active { transform: translateY(1px) scale(0.96); }
.cs-pet-btn:focus-visible { outline: 2px solid var(--cs-pet-accent); border-radius: 10px; }

.cs-pet-svg {
  width: 100%;
  height: 100%;
  overflow: visible;
  display: block;
}

/* Pixel-art sprite viewport & strip (exact dsh-claude-style 2px/cell math) */
.cs-pet-sprite-wrap {
  position: relative;
  display: none;
  pointer-events: none;
  transform-origin: center bottom;
  flex: 0 0 auto;
}
.cs-pet-root[data-render="sprite"] .cs-pet-sprite-wrap { display: block; }
.cs-pet-root[data-render="sprite"] .cs-pet-svg { display: none; }

.cs-pet-sprite-window {
  position: absolute;
  left: calc(var(--cs-ms-x, 0) * 2px);
  top: calc(var(--cs-ms-y, 0) * 2px);
  width: calc(var(--cs-ms-w, 0) * 2px);
  height: calc(var(--cs-ms-h, 0) * 2px);
  overflow: hidden;
}
.cs-pet-sprite-strip {
  position: relative;
  display: block;
  width: calc(var(--cs-ms-cell-w, 0) * var(--cs-ms-cols, 8) * 2px);
  height: calc(var(--cs-ms-strip-h, 0) * 2px);
  background-image: var(--cs-ms-sheet, none);
  background-repeat: no-repeat;
  background-size: calc(var(--cs-ms-cell-w, 0) * var(--cs-ms-cols, 8) * 2px) auto;
  will-change: transform;
}
.cs-pet-sprite-strip[data-pixelated="true"] {
  image-rendering: pixelated;
}
.cs-pet-sprite-strip[data-has-ink="true"]::after {
  content: "";
  position: absolute;
  inset: 0;
  background: var(--cs-pet-ink-mask, #91888B);
  -webkit-mask: var(--cs-ms-ink, none) no-repeat 0 0 / 100% 100%;
  mask: var(--cs-ms-ink, none) no-repeat 0 0 / 100% 100%;
  image-rendering: pixelated;
}

.cs-pet-badge {
  position: absolute;
  top: -4px;
  right: -2px;
  min-width: 17px;
  height: 17px;
  padding: 0 4px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 800;
  line-height: 17px;
  text-align: center;
  background: var(--cs-pet-accent);
  color: #fff;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.22);
  opacity: 0;
  transform: scale(0.6);
  transition: opacity 0.18s ease, transform 0.2s ease;
  pointer-events: none;
  z-index: 3;
}
.cs-pet-root[data-state="notification"] .cs-pet-badge,
.cs-pet-root[data-state="error"] .cs-pet-badge,
.cs-pet-root[data-state="sleeping"] .cs-pet-badge {
  opacity: 1;
  transform: scale(1);
}
.cs-pet-root[data-render="sprite"][data-state="sleeping"] .cs-pet-badge {
  opacity: 0;
}
.cs-pet-root[data-state="error"] .cs-pet-badge { background: #dc2626; }
.cs-pet-root[data-state="sleeping"] .cs-pet-badge {
  background: rgba(30, 41, 59, 0.88);
  color: #e2e8f0;
  font-size: 9px;
}

.cs-pet-bubble {
  position: absolute;
  bottom: calc(100% + 6px);
  left: 50%;
  transform: translateX(-50%) translateY(4px);
  white-space: nowrap;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  color: var(--cs-pet-ink);
  background: var(--cs-pet-surface);
  border: 1px solid var(--cs-pet-border);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.12);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s ease, transform 0.2s ease;
  z-index: 5;
}
.cs-pet-root[data-chatter="false"] .cs-pet-bubble { display: none; }
.cs-pet-root[data-bubble-visible="true"] .cs-pet-bubble,
.cs-pet-btn:hover + .cs-pet-bubble {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
}

@keyframes cs-pet-breathe {
  0%, 100% { transform: translateY(0) scaleY(1); }
  50% { transform: translateY(-2px) scaleY(1.03); }
}
@keyframes cs-pet-think {
  0%, 100% { transform: translateY(0) rotate(-3deg); }
  50% { transform: translateY(-4px) rotate(3deg); }
}
@keyframes cs-pet-type {
  0%, 100% { transform: translateY(0) scale(1); }
  25% { transform: translateY(-2px) rotate(-2deg); }
  75% { transform: translateY(-1px) rotate(2deg); }
}
@keyframes cs-pet-conduct {
  0%, 100% { transform: translateY(0) scale(1); }
  50% { transform: translateY(-5px) scale(1.06); }
}
@keyframes cs-pet-notify {
  0%, 100% { transform: translateY(0); }
  20% { transform: translateY(-7px); }
  40% { transform: translateY(0); }
  60% { transform: translateY(-4px); }
}
@keyframes cs-pet-error {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-3px); }
  40% { transform: translateX(3px); }
  60% { transform: translateX(-2px); }
  80% { transform: translateX(2px); }
}
@keyframes cs-pet-happy {
  0% { transform: translateY(0) scale(1); }
  30% { transform: translateY(-9px) scale(1.1); }
  60% { transform: translateY(-2px) scale(0.97); }
  80% { transform: translateY(-6px) scale(1.05); }
  100% { transform: translateY(0) scale(1); }
}
@keyframes cs-pet-sleep {
  0%, 100% { transform: translateY(2px) scale(0.97, 0.94); opacity: 0.86; }
  50% { transform: translateY(3px) scale(1, 0.91); opacity: 0.96; }
}
@keyframes cs-claw-snip {
  0%, 100% { transform: rotate(0deg); }
  50% { transform: rotate(-12deg); }
}
@keyframes cs-blink {
  0%, 92%, 100% { transform: scaleY(1); }
  96% { transform: scaleY(0.12); }
}
@keyframes cs-orbit {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
@keyframes cs-spout {
  0%, 100% { transform: translateY(0) scaleY(0.92); opacity: 0.75; }
  50% { transform: translateY(-2px) scaleY(1.12); opacity: 1; }
}
@keyframes cs-poke-jump {
  0% { transform: translateY(0) scale(1); }
  35% { transform: translateY(-12px) scale(1.14) rotate(-6deg); }
  70% { transform: translateY(1px) scale(0.94) rotate(4deg); }
  100% { transform: translateY(0) scale(1); }
}

.cs-pet-body { transform-origin: center 75%; }
.cs-pet-eyes { transform-origin: center; animation: cs-blink 4.6s infinite; }
.cs-pet-arm-l { transform-origin: 26% 62%; }
.cs-pet-arm-r { transform-origin: 74% 62%; }
.cs-pet-orbit { transform-origin: 50% 50%; }
.cs-pet-spout { transform-origin: 50% 100%; animation: cs-spout 1.2s ease-in-out infinite; }

.cs-pet-root[data-state="idle"] .cs-pet-body { animation: cs-pet-breathe 3s ease-in-out infinite; }
.cs-pet-root[data-state="thinking"] .cs-pet-body { animation: cs-pet-think 1.3s ease-in-out infinite; }
.cs-pet-root[data-state="typing"] .cs-pet-body { animation: cs-pet-type 0.45s ease-in-out infinite; }
.cs-pet-root[data-state="typing"] .cs-pet-arm-l { animation: cs-claw-snip 0.35s ease-in-out infinite; }
.cs-pet-root[data-state="typing"] .cs-pet-arm-r { animation: cs-claw-snip 0.35s ease-in-out infinite reverse; }
.cs-pet-root[data-state="conducting"] .cs-pet-body { animation: cs-pet-conduct 0.9s ease-in-out infinite; }
.cs-pet-root[data-state="conducting"] .cs-pet-orbit { animation: cs-orbit 2.8s linear infinite; }
.cs-pet-root[data-state="conducting"] .cs-pet-arm-l { animation: cs-claw-snip 0.6s ease-in-out infinite; }
.cs-pet-root[data-state="conducting"] .cs-pet-arm-r { animation: cs-claw-snip 0.6s ease-in-out infinite reverse; }
.cs-pet-root[data-state="notification"] .cs-pet-body { animation: cs-pet-notify 1.4s ease-in-out infinite; }
.cs-pet-root[data-state="error"] .cs-pet-body { animation: cs-pet-error 0.45s ease-in-out 2; }
.cs-pet-root[data-state="happy"] .cs-pet-body { animation: cs-pet-happy 0.9s ease-in-out 2; }
.cs-pet-root[data-state="sleeping"] .cs-pet-body { animation: cs-pet-sleep 2.8s ease-in-out infinite; }
.cs-pet-root[data-state="sleeping"] .cs-pet-eyes { transform: scaleY(0.14); animation: none; }
.cs-pet-root[data-render="vector"][data-poked="true"] .cs-pet-btn { animation: cs-poke-jump 0.55s cubic-bezier(0.34, 1.56, 0.64, 1); }

.cs-pet-root[data-reduce-motion="true"] * {
  animation: none !important;
  transition: none !important;
}
`;

function makeEl(doc) {
  return function el(tag, attrs = {}, children = []) {
    const node = doc.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
    for (const c of children) node.appendChild(c);
    return node;
  };
}

function addStateFX(body, state, doc) {
  const el = makeEl(doc);
  if (state === "happy") {
    body.appendChild(el("path", { d: "M12 7 L14 3 L16 7 L14 11 Z", fill: "#FBBF24" }));
    body.appendChild(el("path", { d: "M48 7 L50 3 L52 7 L50 11 Z", fill: "#FBBF24" }));
  } else if (state === "error") {
    body.appendChild(el("path", { d: "M47 10 Q51 14 48 18 Q44 15 47 10 Z", fill: "#60A5FA" }));
  } else if (state === "notification") {
    body.appendChild(el("circle", { cx: 32, cy: 4, r: 2.2, fill: "#F59E0B" }));
  }
}

function buildCrabSvg(doc, state) {
  const el = makeEl(doc);
  const coral = "#D97757";
  const coralDark = "#B55638";
  const coralLight = "#F09B7E";
  const body = el("g", { class: "cs-pet-body" }, [
    el("rect", { x: 19, y: 12, width: 26, height: 18, rx: 4, fill: coral }),
    el("rect", { x: 22, y: 12, width: 20, height: 4, rx: 2, fill: coralLight, opacity: "0.75" }),
    el("g", { class: "cs-pet-arm-l" }, [
      el("rect", { x: 10, y: 16, width: 8, height: 10, rx: 2, fill: coral }),
      el("rect", { x: 8, y: 11.5, width: 5, height: 6.5, rx: 1.5, fill: coralDark }),
      el("rect", { x: 14, y: 11.5, width: 5, height: 6.5, rx: 1.5, fill: coral }),
    ]),
    el("g", { class: "cs-pet-arm-r" }, [
      el("rect", { x: 46, y: 16, width: 8, height: 10, rx: 2, fill: coral }),
      el("rect", { x: 45, y: 11.5, width: 5, height: 6.5, rx: 1.5, fill: coral }),
      el("rect", { x: 51, y: 11.5, width: 5, height: 6.5, rx: 1.5, fill: coralDark }),
    ]),
    el("rect", { x: 21, y: 30, width: 4, height: 8, rx: 1.5, fill: coralDark }),
    el("rect", { x: 27, y: 30, width: 4, height: 9, rx: 1.5, fill: coralDark }),
    el("rect", { x: 33, y: 30, width: 4, height: 9, rx: 1.5, fill: coralDark }),
    el("rect", { x: 39, y: 30, width: 4, height: 8, rx: 1.5, fill: coralDark }),
    el("g", { class: "cs-pet-eyes" }, [
      el("rect", { x: 24.5, y: 18, width: 4.2, height: 5, rx: 1, fill: "#181412" }),
      el("rect", { x: 35.3, y: 18, width: 4.2, height: 5, rx: 1, fill: "#181412" }),
      el("rect", { x: 25.5, y: 18.6, width: 1.6, height: 1.6, rx: 0.7, fill: "#FFFFFF" }),
      el("rect", { x: 36.3, y: 18.6, width: 1.6, height: 1.6, rx: 0.7, fill: "#FFFFFF" }),
    ]),
    el("rect", { x: 21, y: 23.5, width: 3.5, height: 2, rx: 1, fill: "#FCA5A5", opacity: "0.8" }),
    el("rect", { x: 39.5, y: 23.5, width: 3.5, height: 2, rx: 1, fill: "#FCA5A5", opacity: "0.8" }),
  ]);

  if (state === "typing" || state === "conducting") {
    body.appendChild(el("rect", { x: 22, y: 28.5, width: 20, height: 10.5, rx: 2, fill: "#1E293B", stroke: "#E2E8F0", "stroke-width": 1.2 }));
    body.appendChild(el("circle", { cx: 32, cy: 33.8, r: 1.7, fill: "#F8FAFC" }));
  }
  if (state === "happy") {
    body.appendChild(el("path", { d: "M29 25.5 Q32 28.5 35 25.5", fill: "none", stroke: "#181412", "stroke-width": 1.6, "stroke-linecap": "round" }));
  }
  addStateFX(body, state, doc);
  if (state === "thinking" || state === "conducting") {
    const orbit = el("g", { class: "cs-pet-orbit" }, [
      el("circle", { cx: 32, cy: 4.5, r: 2.2, fill: "#FBBF24" }),
      el("circle", { cx: 56, cy: 22, r: 1.8, fill: "#60A5FA" }),
    ]);
    return [orbit, body];
  }
  return [body];
}

function buildDeepySvg(doc, state) {
  const el = makeEl(doc);
  const sky = "#4D6BFE";
  const skyDark = "#344EC8";
  const skyHi = "#7A94FF";
  const belly = "#DCE6FF";
  const body = el("g", { class: "cs-pet-body" }, [
    el("g", { class: "cs-pet-arm-r" }, [
      el("path", { d: "M47 22 Q56 14 58 18 Q54 24 58 30 Q54 33 47 26 Z", fill: skyDark }),
    ]),
    el("path", { d: "M12 24 C12 13 22 10 34 10 C45 10 50 17 50 25 C50 32 42 36 31 36 C19 36 12 32 12 24 Z", fill: sky }),
    el("path", { d: "M18 14 Q31 10 43 15", fill: "none", stroke: skyHi, "stroke-width": 2, "stroke-linecap": "round", opacity: "0.7" }),
    el("path", { d: "M14 27 C17 34 26 35.5 34 35 C40 34.5 45 31 46 28 C37 29.5 23 29.5 14 27 Z", fill: belly }),
    el("g", { class: "cs-pet-arm-l" }, [
      el("path", { d: "M27 28 Q22 36 29 36 Q33 34 32 28 Z", fill: skyDark }),
    ]),
    el("g", { class: "cs-pet-eyes" }, [
      el("circle", { cx: 21, cy: 21, r: 2.4, fill: "#0F172A" }),
      el("circle", { cx: 20.2, cy: 20.1, r: 0.9, fill: "#FFFFFF" }),
    ]),
    el("ellipse", { cx: 25.5, cy: 24, rx: 2.2, ry: 1.2, fill: "#FDA4AF", opacity: "0.8" }),
  ]);

  if (state === "thinking" || state === "happy" || state === "conducting" || state === "typing") {
    const spout = el("g", { class: "cs-pet-spout" }, [
      el("path", { d: "M29 10 Q25 4 21 6", fill: "none", stroke: "#93C5FD", "stroke-width": 2, "stroke-linecap": "round" }),
      el("path", { d: "M31 10 Q35 3 39 6", fill: "none", stroke: "#93C5FD", "stroke-width": 2, "stroke-linecap": "round" }),
    ]);
    body.appendChild(spout);
  }
  addStateFX(body, state, doc);
  return [body];
}

function buildWhaleGirlSvg(doc, state) {
  const el = makeEl(doc);
  const hood = "#4F6DF5";
  const hoodShade = "#3952C9";
  const face = "#FFE8DA";
  const hair = "#1E293B";
  const body = el("g", { class: "cs-pet-body" }, [
    el("circle", { cx: 32, cy: 22, r: 14, fill: hood }),
    el("path", { d: "M17 16 Q13 10 20 12 Z", fill: hoodShade }),
    el("path", { d: "M47 16 Q51 10 44 12 Z", fill: hoodShade }),
    el("g", { class: "cs-pet-arm-l" }, [
      el("rect", { x: 14, y: 27, width: 6, height: 10, rx: 3, fill: hoodShade }),
    ]),
    el("g", { class: "cs-pet-arm-r" }, [
      el("rect", { x: 44, y: 27, width: 6, height: 10, rx: 3, fill: hoodShade }),
    ]),
    el("rect", { x: 20, y: 29, width: 24, height: 11, rx: 5, fill: hood }),
    el("circle", { cx: 32, cy: 23, r: 10.5, fill: face }),
    el("path", { d: "M21.5 21 C23 13 41 13 42.5 21 C38 18 35 20 32 18.5 C29 20 26 18 21.5 21 Z", fill: hair }),
    el("g", { class: "cs-pet-eyes" }, [
      el("circle", { cx: 28, cy: 23.5, r: 1.8, fill: "#1E293B" }),
      el("circle", { cx: 36, cy: 23.5, r: 1.8, fill: "#1E293B" }),
      el("circle", { cx: 27.5, cy: 22.9, r: 0.65, fill: "#FFFFFF" }),
      el("circle", { cx: 35.5, cy: 22.9, r: 0.65, fill: "#FFFFFF" }),
    ]),
    el("circle", { cx: 24.5, cy: 26, r: 1.6, fill: "#FDA4AF", opacity: "0.85" }),
    el("circle", { cx: 39.5, cy: 26, r: 1.6, fill: "#FDA4AF", opacity: "0.85" }),
    el("path", { d: "M29.5 27 Q32 29.2 34.5 27", fill: "none", stroke: "#9A5B50", "stroke-width": 1.3, "stroke-linecap": "round" }),
  ]);
  if (state === "typing" || state === "conducting") {
    body.appendChild(el("rect", { x: 23, y: 31, width: 18, height: 8, rx: 2, fill: "#1E293B", stroke: "#E2E8F0", "stroke-width": 1 }));
  }
  addStateFX(body, state, doc);
  return [body];
}

function buildSparkSvg(doc, state) {
  const el = makeEl(doc);
  const spinClass = state === "thinking" || state === "conducting" ? "cs-pet-body cs-pet-orbit" : "cs-pet-body";
  const g = el("g", { class: spinClass });
  for (let i = 0; i < 8; i += 1) {
    g.appendChild(el("rect", {
      x: 30,
      y: 7,
      width: 4,
      height: 12,
      rx: 2,
      fill: "currentColor",
      transform: `rotate(${i * 45} 32 23)`,
    }));
  }
  g.appendChild(el("circle", { cx: 32, cy: 23, r: 5.5, fill: "currentColor" }));
  g.appendChild(el("circle", { cx: 32, cy: 23, r: 2.3, fill: "#FFF8F1" }));
  addStateFX(g, state, doc);
  return [g];
}

function stateBadgeText(state) {
  if (state === "error") return "\u00d7";
  if (state === "notification") return "!";
  if (state === "error") return "×";
  if (state === "sleeping") return "Zz";
  return "";
}

function computeSpriteScale(mascot, size) {
  if (size === "sm") {
    if (mascot === "whalegirl") return 0.36;
    if (mascot === "deepy") return 0.42;
    return 0.46;
  }
  if (size === "lg") {
    if (mascot === "whalegirl") return 1.02;
    if (mascot === "deepy") return 1.06;
    return 1.24;
  }
  if (mascot === "whalegirl") return 0.76;
  if (mascot === "deepy") return 0.84;
  return 1.04;
}

/**
 * Create a self-contained animated pet component usable in Light DOM or Shadow DOM.
 * Automatically plays original pixel-art sprite sheets when `resolveAssetUrl` is provided
 * and `mascotStyle === "pixel"`, with seamless vector SVG fallback.
 */
function createAnimatedPet(options = {}) {
  const doc = options.doc || (typeof document !== "undefined" ? document : null);
  if (!doc) throw new Error("ClaudeUiPet.createAnimatedPet requires a document.");
  const win = doc.defaultView || globalThis;
  const root = doc.createElement("div");
  root.className = "cs-pet-root";

  const btn = doc.createElement("button");
  btn.type = "button";
  btn.className = "cs-pet-btn";

  const spriteWrap = doc.createElement("span");
  spriteWrap.className = "cs-pet-sprite-wrap";
  spriteWrap.setAttribute("aria-hidden", "true");
  const spriteWindow = doc.createElement("span");
  spriteWindow.className = "cs-pet-sprite-window";
  const spriteStrip = doc.createElement("span");
  spriteStrip.className = "cs-pet-sprite-strip";
  spriteWindow.appendChild(spriteStrip);
  spriteWrap.appendChild(spriteWindow);

  const svg = doc.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 64 42");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("cs-pet-svg");

  const badge = doc.createElement("span");
  badge.className = "cs-pet-badge";

  const bubble = doc.createElement("div");
  bubble.className = "cs-pet-bubble";

  btn.appendChild(spriteWrap);
  btn.appendChild(svg);
  btn.appendChild(badge);
  root.appendChild(btn);
  root.appendChild(bubble);

  const resolveAssetUrl = typeof options.resolveAssetUrl === "function" ? options.resolveAssetUrl : null;
  let currentMascot = options.mascot || "crab";
  let currentStyle = options.mascotStyle === "vector" ? "vector" : "pixel";
  let currentState = options.state || "idle";
  let currentSize = options.size || "md";
  let currentLocale = options.locale || "en";
  let showChatter = options.chatter !== false;
  let reduceMotion = Boolean(options.reduceMotion);
  let visible = options.visible !== false;
  const tickleWindowMs = Math.max(250, Number(options.tickleWindowMs) || 1500);
  let customBubble = "";
  let pokeTimer = null;
  let bubbleTimer = null;
  let idleExtraTimer = null;
  let reactionTimer = null;
  let suppressTimer = null;
  let reactionKey = null;
  let extraKey = null;
  let activeAnim = null;
  let activeSheetKey = null;
  let activeSpriteMascot = null;
  let renderSeq = 0;
  let destroyed = false;
  let recentClickTimes = [];

  function cancelSpriteAnim() {
    if (activeAnim) {
      try {
        activeAnim.cancel();
      } catch {
        // Ignore already-finished animation cancellation errors.
      }
      activeAnim = null;
    }
  }

  function clearIdleExtraTimer() {
    if (idleExtraTimer) {
      win.clearTimeout(idleExtraTimer);
      idleExtraTimer = null;
    }
  }

  function clearReactionTimer() {
    if (reactionTimer) {
      win.clearTimeout(reactionTimer);
      reactionTimer = null;
    }
  }

  function pauseSpriteAnim() {
    if (!activeAnim) return;
    try {
      activeAnim.pause();
    } catch {
      // Ignore animations that cannot pause.
    }
  }

  function renderSvg() {
    svg.replaceChildren();
    if (currentMascot === "off") return;
    let nodes;
    if (currentMascot === "deepy") nodes = buildDeepySvg(doc, currentState);
    else if (currentMascot === "whalegirl") nodes = buildWhaleGirlSvg(doc, currentState);
    else if (currentMascot === "spark") nodes = buildSparkSvg(doc, currentState);
    else nodes = buildCrabSvg(doc, currentState);
    for (const n of nodes) svg.appendChild(n);
  }

  const resolvedUrlCache = new Map();

  async function resolveUrl(relPath) {
    if (!resolveAssetUrl) return null;
    if (resolvedUrlCache.has(relPath)) return resolvedUrlCache.get(relPath);
    try {
      const val = await Promise.resolve(resolveAssetUrl(relPath));
      const str = typeof val === "string" && val.length > 0 ? val : null;
      resolvedUrlCache.set(relPath, str);
      return str;
    } catch {
      resolvedUrlCache.set(relPath, null);
      return null;
    }
  }

  async function getSheetUrls(mascot, key) {
    if (!resolveAssetUrl) return null;
    const body = await resolveUrl(`assets/mascot/${mascot}/${key}.png`);
    if (!body) return null;
    const spec = SPRITE_SPECS[mascot];
    const ink = spec?.hasInk ? await resolveUrl(`assets/mascot/${mascot}/${key}-ink.png`) : null;
    return { body, ink };
  }

  function frameTransform(spec, sheet, frame) {
    const gutter = spec.gutter || 0;
    const cellW = sheet.box[2] + gutter * 2;
    const cellH = sheet.box[3] + gutter * 2;
    const cols = sheet.columns || 8;
    const x = -((frame % cols) * cellW + gutter) * 2;
    const y = -(Math.floor(frame / cols) * cellH + gutter) * 2;
    return `translate(${x}px, ${y}px)`;
  }

  function scheduleIdleExtra() {
    clearIdleExtraTimer();
    const spec = SPRITE_SPECS[currentMascot];
    if (destroyed || !visible || !spec || currentStyle !== "pixel" || reduceMotion || currentState !== "idle" || reactionKey) return;
    const delay = 7500 + Math.floor(Math.random() * 8500);
    idleExtraTimer = win.setTimeout(() => {
      idleExtraTimer = null;
      if (destroyed || !visible || currentState !== "idle" || reactionKey || reduceMotion || doc.hidden) return;
      const extras = spec.extras || [];
      if (extras.length === 0) return;
      extraKey = extras[Math.floor(Math.random() * extras.length)];
      syncSprite(true);
    }, delay);
  }

  function applySpriteKey(mascot, key, mode, urls) {
    const spec = SPRITE_SPECS[mascot];
    const sheet = spec?.sheets?.[key];
    if (!spec || !sheet) return false;

    const gutter = spec.gutter || 0;
    const cellW = sheet.box[2] + gutter * 2;
    const cellH = sheet.box[3] + gutter * 2;
    const cols = sheet.columns || 8;
    const rows = Math.ceil(sheet.frames / cols);
    const scale = computeSpriteScale(mascot, currentSize);

    spriteWrap.style.width = `${spec.canvasW}px`;
    spriteWrap.style.height = `${spec.canvasH}px`;
    spriteWrap.style.transform = `scale(${scale})`;
    spriteWindow.style.setProperty("--cs-ms-x", String(sheet.box[0]));
    spriteWindow.style.setProperty("--cs-ms-y", String(sheet.box[1]));
    spriteWindow.style.setProperty("--cs-ms-w", String(sheet.box[2]));
    spriteWindow.style.setProperty("--cs-ms-h", String(sheet.box[3]));
    spriteStrip.style.setProperty("--cs-ms-cell-w", String(cellW));
    spriteStrip.style.setProperty("--cs-ms-cols", String(cols));
    spriteStrip.style.setProperty("--cs-ms-strip-h", String(cellH * rows));
    spriteStrip.style.setProperty("--cs-ms-sheet", `url("${urls.body}")`);
    if (spec.hasInk && urls.ink) {
      spriteStrip.style.setProperty("--cs-ms-ink", `url("${urls.ink}")`);
      spriteStrip.setAttribute("data-has-ink", "true");
    } else {
      spriteStrip.style.removeProperty("--cs-ms-ink");
      spriteStrip.removeAttribute("data-has-ink");
    }
    spriteStrip.setAttribute("data-pixelated", String(Boolean(spec.pixelated)));

    root.setAttribute("data-render", "sprite");
    root.setAttribute("data-sheet", key);
    root.setAttribute("data-animation", key);
    activeSheetKey = key;
    activeSpriteMascot = mascot;

    cancelSpriteAnim();
    if (reduceMotion || !visible || doc.hidden) {
      cancelSpriteAnim();
      spriteStrip.style.transform = frameTransform(spec, sheet, sheet.still || 0);
      if (mode === "once") {
        clearReactionTimer();
        reactionTimer = win.setTimeout(() => {
          reactionTimer = null;
          if (destroyed) return;
          if (reactionKey === key) reactionKey = null;
          if (extraKey === key) extraKey = null;
          syncSprite(true);
        }, 420);
      }
      return true;
    }

    spriteStrip.style.transform = "";
    const keyframes = [];
    let duration = 0;
    if (Array.isArray(sheet.durs)) {
      duration = sheet.durs.reduce((acc, ms) => acc + ms, 0);
      let at = 0;
      for (let f = 0; f < sheet.frames; f += 1) {
        keyframes.push({ offset: at / duration, transform: frameTransform(spec, sheet, f), easing: "steps(1)" });
        at += sheet.durs[f];
      }
    } else {
      duration = sheet.frames * spec.frameMs;
      for (let f = 0; f < sheet.frames; f += 1) {
        keyframes.push({ offset: f / sheet.frames, transform: frameTransform(spec, sheet, f), easing: "steps(1)" });
      }
    }
    keyframes.push({ offset: 1, transform: frameTransform(spec, sheet, mode === "loop" ? 0 : sheet.frames - 1) });

    if (typeof spriteStrip.animate === "function") {
      const anim = spriteStrip.animate(keyframes, {
        duration: Math.max(120, duration),
        iterations: mode === "loop" ? Infinity : 1,
        fill: "forwards",
      });
      activeAnim = anim;
      if (!visible || doc.hidden) anim.pause();
      if (mode === "once") {
        anim.finished.then(
          () => {
            if (destroyed || activeAnim !== anim) return;
            if (reactionKey === key) reactionKey = null;
            if (extraKey === key) extraKey = null;
            syncSprite(true);
          },
          () => {}
        );
      }
    } else {
      spriteStrip.style.transform = frameTransform(spec, sheet, sheet.still || 0);
    }
    return true;
  }

  function syncSprite(force = false) {
    const spec = SPRITE_SPECS[currentMascot];
    const wantsSprite = Boolean(spec && currentStyle === "pixel" && resolveAssetUrl && currentMascot !== "off");
    if (!wantsSprite) {
      clearIdleExtraTimer();
      cancelSpriteAnim();
      activeSheetKey = null;
      activeSpriteMascot = null;
      root.setAttribute("data-render", "vector");
      renderSvg();
      return;
    }

    const desiredKey = reactionKey || (currentState === "idle" && extraKey ? extraKey : currentState);
    const key = spec.sheets[desiredKey] ? desiredKey : "idle";
    const mode = reactionKey || (currentState === "idle" && extraKey) ? "once" : "loop";

    if (!force && activeSpriteMascot === currentMascot && activeSheetKey === key) {
      const scale = computeSpriteScale(currentMascot, currentSize);
      spriteWrap.style.transform = `scale(${scale})`;
      if (currentState === "idle" && !reactionKey && !extraKey) scheduleIdleExtra();
      return;
    }

    const seq = ++renderSeq;
    getSheetUrls(currentMascot, key)
      .then((urls) => {
        if (destroyed || seq !== renderSeq) return;
        if (!urls) {
          root.setAttribute("data-render", "vector");
          renderSvg();
          return;
        }
        const jobs = [preloadImage(doc, urls.body)];
        if (urls.ink) jobs.push(preloadImage(doc, urls.ink));
        return Promise.all(jobs).then((results) => {
          if (destroyed || seq !== renderSeq) return;
          if (results.every(Boolean)) {
            applySpriteKey(currentMascot, key, mode, urls);
            if (currentState === "idle" && !reactionKey && !extraKey) scheduleIdleExtra();
          } else {
            if (reactionKey === key) reactionKey = null;
            if (extraKey === key) extraKey = null;
            cancelSpriteAnim();
            activeSheetKey = null;
            activeSpriteMascot = null;
            root.setAttribute("data-render", "vector");
            renderSvg();
          }
        });
      })
      .catch(() => {
        if (destroyed || seq !== renderSeq) return;
        root.setAttribute("data-render", "vector");
        renderSvg();
      });
  }

  function updateLabels() {
    const info = PET_STATES.find((s) => s.id === currentState) || PET_STATES[0];
    const titleText = customBubble || pickText(info.bubble, currentLocale);
    bubble.textContent = titleText;
    btn.title = titleText;
    btn.setAttribute("aria-label", titleText);
    badge.textContent = stateBadgeText(currentState);
  }

  function update(next = {}) {
    let spriteDirty = false;
    let svgDirty = false;
    const prevState = currentState;

    if (next.mascot !== undefined && next.mascot !== currentMascot) {
      currentMascot = ["crab", "deepy", "whalegirl", "off"].includes(next.mascot) ? next.mascot : "crab";
      reactionKey = null;
      extraKey = null;
      spriteDirty = true;
      svgDirty = true;
    }
    if (next.mascotStyle !== undefined) {
      const norm = next.mascotStyle === "vector" ? "vector" : "pixel";
      if (norm !== currentStyle) {
        currentStyle = norm;
        reactionKey = null;
        extraKey = null;
        spriteDirty = true;
        svgDirty = true;
      }
    }
    if (next.state !== undefined && next.state !== currentState) {
      currentState = PET_STATES.some((item) => item.id === next.state) ? next.state : "idle";
      clearReactionTimer();
      extraKey = null;
      if (prevState === "sleeping" && currentState !== "sleeping" && visible && !reduceMotion && SPRITE_SPECS[currentMascot]?.sheets?.waking) {
        reactionKey = "waking";
      } else if (currentState !== "idle") {
        reactionKey = null;
      }
      spriteDirty = true;
      svgDirty = true;
    }
    if (next.size !== undefined && next.size !== currentSize) {
      currentSize = next.size;
      root.setAttribute("data-size", currentSize);
      spriteDirty = true;
    }
    if (next.reduceMotion !== undefined) {
      const rm = Boolean(next.reduceMotion);
      if (rm !== reduceMotion) {
        reduceMotion = rm;
        spriteDirty = true;
      }
      root.setAttribute("data-reduce-motion", String(rm));
    }
    if (next.visible !== undefined) {
      const nextVisible = Boolean(next.visible);
      if (nextVisible !== visible) {
        visible = nextVisible;
        if (!visible) {
          clearIdleExtraTimer();
          clearReactionTimer();
          pauseSpriteAnim();
        }
        spriteDirty = true;
      }
      root.setAttribute("data-visible", String(visible));
    }
    if (next.locale !== undefined) currentLocale = next.locale;
    if (next.chatter !== undefined) {
      const nextChatter = Boolean(next.chatter);
      if (!nextChatter && showChatter) {
        if (bubbleTimer) win.clearTimeout(bubbleTimer);
        bubbleTimer = null;
        customBubble = "";
        root.removeAttribute("data-bubble-visible");
      }
      showChatter = nextChatter;
    }
    if (next.theme === "dark" || next.theme === "light") root.setAttribute("data-theme", next.theme);
    if (next.accent) root.style.setProperty("--cs-pet-accent", next.accent);
    if (next.ink) root.style.setProperty("--cs-pet-ink", next.ink);
    if (next.muted) root.style.setProperty("--cs-pet-ink-mask", next.muted);
    if (next.surface) root.style.setProperty("--cs-pet-surface", next.surface);
    if (next.border) root.style.setProperty("--cs-pet-border", next.border);

    root.setAttribute("data-mascot", currentMascot);
    root.setAttribute("data-state", currentState);
    root.setAttribute("data-chatter", String(showChatter));
    root.setAttribute("data-visible", String(visible));
    root.className = `cs-pet-root cs-pet-state-${currentState}`;
    root.style.display = currentMascot === "off" ? "none" : "inline-flex";
    if (next.bubbleText !== undefined) customBubble = next.bubbleText;

    if (svgDirty || svg.childNodes.length === 0) renderSvg();
    if (spriteDirty || !root.hasAttribute("data-render")) syncSprite(spriteDirty);
    updateLabels();
  }

  function flashBubble(text, ms = 2400) {
    if (!showChatter || currentMascot === "off") return;
    if (text) customBubble = text;
    updateLabels();
    root.setAttribute("data-bubble-visible", "true");
    if (bubbleTimer) win.clearTimeout(bubbleTimer);
    bubbleTimer = win.setTimeout(() => {
      customBubble = "";
      root.removeAttribute("data-bubble-visible");
      updateLabels();
    }, ms);
  }

  function poke(quipText, side = "left") {
    const now = Date.now();
    recentClickTimes = recentClickTimes.filter((t) => now - t < tickleWindowMs);
    recentClickTimes.push(now);

    if (root.getAttribute("data-render") === "sprite" && SPRITE_SPECS[currentMascot]) {
      reactionKey = recentClickTimes.length >= 4 ? "tickle" : (side === "right" ? "poke-right" : "poke-left");
      if (recentClickTimes.length >= 4) recentClickTimes = [];
      clearReactionTimer();
      syncSprite(true);
    } else {
      root.setAttribute("data-poked", "true");
      if (pokeTimer) win.clearTimeout(pokeTimer);
      pokeTimer = win.setTimeout(() => root.removeAttribute("data-poked"), 580);
    }
    if (quipText) flashBubble(quipText, 2200);
  }

  let dragging = false;
  let suppressNextClick = false;
  let dragStartX = 0;
  let dragStartY = 0;

  const onPointerMove = (ev) => {
    const dx = ev.clientX - dragStartX;
    const dy = ev.clientY - dragStartY;
    if (!dragging && Math.hypot(dx, dy) > 6) {
      dragging = true;
      suppressNextClick = true;
      root.setAttribute("data-dragging", "true");
      if (root.getAttribute("data-render") === "sprite" && SPRITE_SPECS[currentMascot]?.sheets?.drag) {
        reactionKey = "drag";
        syncSprite(true);
      }
      if (typeof options.onDragStart === "function") options.onDragStart();
    }
    if (dragging && typeof options.onDragMove === "function") {
      options.onDragMove(dx, dy);
    }
  };

  const onPointerUp = () => {
    win.removeEventListener("pointermove", onPointerMove);
    win.removeEventListener("pointerup", onPointerUp);
    win.removeEventListener("pointercancel", onPointerUp);
    if (dragging) {
      dragging = false;
      root.removeAttribute("data-dragging");
      if (reactionKey === "drag") {
        reactionKey = null;
        syncSprite(true);
      }
      if (typeof options.onDragEnd === "function") options.onDragEnd();
      if (suppressTimer) win.clearTimeout(suppressTimer);
      suppressTimer = win.setTimeout(() => {
        suppressTimer = null;
        suppressNextClick = false;
      }, 60);
    }
  };

  const onPointerDown = (ev) => {
    if (ev.button !== 0 && ev.pointerType === "mouse") return;
    dragStartX = ev.clientX;
    dragStartY = ev.clientY;
    win.addEventListener("pointermove", onPointerMove);
    win.addEventListener("pointerup", onPointerUp);
    win.addEventListener("pointercancel", onPointerUp);
  };

  const onClick = (ev) => {
    ev.stopPropagation();
    if (suppressNextClick) return;
    const rect = btn.getBoundingClientRect();
    const side = ev.clientX > rect.left + rect.width / 2 ? "right" : "left";
    options.onClick(ev, side);
  };

  const onDoubleClick = (ev) => {
    ev.stopPropagation();
    options.onDoubleClick(ev);
  };

  if (typeof options.onDragMove === "function") {
    btn.style.touchAction = "none";
    btn.addEventListener("pointerdown", onPointerDown);
  }

  if (typeof options.onClick === "function") {
    btn.addEventListener("click", onClick);
  }

  if (typeof options.onDoubleClick === "function") {
    btn.addEventListener("dblclick", onDoubleClick);
  }

  const onVisibilityChange = () => {
    if (!activeAnim) return;
    try {
      if (doc.hidden || !visible) activeAnim.pause();
      else activeAnim.play();
    } catch {
      // Ignore animations that cannot pause/resume.
    }
  };
  doc.addEventListener("visibilitychange", onVisibilityChange);

  update(options);

  return {
    el: root,
    button: btn,
    update,
    flashBubble,
    poke,
    getState: () => currentState,
    destroy: () => {
      destroyed = true;
      win.removeEventListener("pointermove", onPointerMove);
      win.removeEventListener("pointerup", onPointerUp);
      win.removeEventListener("pointercancel", onPointerUp);
      doc.removeEventListener("visibilitychange", onVisibilityChange);
      btn.removeEventListener("pointerdown", onPointerDown);
      btn.removeEventListener("click", onClick);
      btn.removeEventListener("dblclick", onDoubleClick);
      clearIdleExtraTimer();
      clearReactionTimer();
      cancelSpriteAnim();
      if (pokeTimer) win.clearTimeout(pokeTimer);
      if (bubbleTimer) win.clearTimeout(bubbleTimer);
      if (suppressTimer) win.clearTimeout(suppressTimer);
      root.setAttribute("data-destroyed", "true");
    },
  };
}

export {
  PET_CSS,
  MASCOTS,
  SPRITE_SPECS,
  createAnimatedPet,
};
