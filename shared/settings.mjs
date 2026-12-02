export const MASCOT_VALUES = Object.freeze(["off", "crab", "deepy", "whalegirl"]);
export const MASCOT_STYLES = Object.freeze(["pixel", "vector"]);

export const DEFAULT_SETTINGS = Object.freeze({
  enabled: true,
  cny: true,
  rate: 7.2,
  compactSidebar: true,
  dialog: true,
  dialogStrength: "strong",
  theme: true,
  threadActions: true,
  composerV2: true,
  showWidget: true,
  replaceBrand: true,
  mascot: "crab",
  mascotStyle: "pixel",
  mascotChatter: true,
});

export function normalizeSettings(value) {
  const input = value && typeof value === "object" ? value : {};
  const rate = Number(input.rate);
  return {
    enabled: input.enabled === undefined ? DEFAULT_SETTINGS.enabled : Boolean(input.enabled),
    cny: input.cny === undefined ? DEFAULT_SETTINGS.cny : Boolean(input.cny),
    rate: Number.isFinite(rate) && rate > 0 ? rate : DEFAULT_SETTINGS.rate,
    compactSidebar:
      input.compactSidebar === undefined ? DEFAULT_SETTINGS.compactSidebar : Boolean(input.compactSidebar),
    dialog: input.dialog === undefined ? DEFAULT_SETTINGS.dialog : Boolean(input.dialog),
    dialogStrength: input.dialogStrength === "subtle" ? "subtle" : "strong",
    theme: input.theme === undefined ? DEFAULT_SETTINGS.theme : Boolean(input.theme),
    threadActions:
      input.threadActions === undefined ? DEFAULT_SETTINGS.threadActions : Boolean(input.threadActions),
    composerV2: input.composerV2 === undefined ? DEFAULT_SETTINGS.composerV2 : Boolean(input.composerV2),
    showWidget: input.showWidget === undefined ? DEFAULT_SETTINGS.showWidget : Boolean(input.showWidget),
    replaceBrand:
      input.replaceBrand === undefined ? DEFAULT_SETTINGS.replaceBrand : Boolean(input.replaceBrand),
    mascot: MASCOT_VALUES.includes(input.mascot) ? input.mascot : DEFAULT_SETTINGS.mascot,
    mascotStyle: MASCOT_STYLES.includes(input.mascotStyle) ? input.mascotStyle : DEFAULT_SETTINGS.mascotStyle,
    mascotChatter:
      input.mascotChatter === undefined ? DEFAULT_SETTINGS.mascotChatter : Boolean(input.mascotChatter),
  };
}

export const LABELS = {
  enabled: { en: "Icons & fonts", "zh-CN": "图标与字体" },
  theme: { en: "Claude colors", "zh-CN": "Claude 配色" },
  compactSidebar: { en: "Compact sidebar", "zh-CN": "紧凑侧栏" },
  dialog: { en: "Dialog style", "zh-CN": "对话样式" },
  dialogStrength: { en: "Dialog strength", "zh-CN": "对话强度" },
  cny: { en: "CNY pricing", "zh-CN": "人民币计价" },
  rate: { en: "USD → CNY rate", "zh-CN": "美元兑人民币汇率" },
  threadActions: { en: "Pin / more actions", "zh-CN": "置顶/更多操作" },
  composerV2: { en: "Composer v2", "zh-CN": "输入框 v2" },
  showWidget: { en: "Show floating widget", "zh-CN": "显示悬浮挂件" },
  replaceBrand: { en: "Original Claude logo", "zh-CN": "左上角原版 Claude 标志" },
  mascot: { en: "Companion pet", "zh-CN": "桌面小宠物" },
  mascotStyle: { en: "Pet style", "zh-CN": "宠物画风" },
  mascotChatter: { en: "Pet chatter", "zh-CN": "宠物说话" },
};

export const MASCOT_LABELS = {
  off: { en: "Off", "zh-CN": "关闭" },
  crab: { en: "Clawd Crab", "zh-CN": "Clawd 像素蟹" },
  deepy: { en: "Deepy Whale", "zh-CN": "Deepy 小鲸鱼" },
  whalegirl: { en: "Whale Girl", "zh-CN": "鲸娘" },
};

export const MASCOT_STYLE_LABELS = {
  pixel: { en: "Pixel", "zh-CN": "像素" },
  vector: { en: "Vector", "zh-CN": "矢量" },
};
