import {
  normalizeSettings,
  LABELS,
  MASCOT_LABELS,
  MASCOT_STYLE_LABELS,
  MASCOT_VALUES,
  MASCOT_STYLES,
} from "../shared/settings.mjs";

const VERSION = "1.6.45";

const SECTIONS = [
  ["appearance", "外观", "Appearance"],
  ["brandpet", "品牌与宠物", "Brand & pet"],
  ["icons", "图标与字体", "Icons & fonts"],
  ["dialog", "对话", "Conversation"],
  ["composer", "输入框", "Composer"],
  ["pricing", "计价", "Pricing"],
  ["sidebar", "侧栏", "Sidebar"],
  ["widget", "挂件", "Widget"],
  ["advanced", "高级", "Advanced"],
];

const TEXT = {
  "zh-CN": {
    title: "Claude UI 设置中心",
    subtitle: "同一份设置驱动 Web、Desktop、独立页面与悬浮挂件；不改宿主 DOM 结构。",
    saved: "已保存",
    appearance: "外观",
    brandpet: "品牌与宠物",
    icons: "图标与字体",
    dialog: "对话",
    composer: "输入框",
    pricing: "计价",
    sidebar: "侧栏",
    widget: "挂件",
    advanced: "高级",
    enabled: "启用图标 / 字体",
    enabledDesc: "关闭后恢复原生图标、字体与紧凑侧栏。",
    theme: "Claude 配色",
    themeDesc: "关闭后主界面回到 CodexHost 原生配色；设置中心仍保持 Claude 视觉。",
    compact: "紧凑侧栏",
    compactDesc: "只改侧栏行高与间距。",
    brandpetDesc: "Web/桌面壳与 Codex Desktop 的原版 Claude 左上角标志与对话旁的小宠物；关闭后完全恢复宿主原样。",
    replaceBrand: "左上角原版 Claude 标志",
    replaceBrandDesc: "Web/桌面壳与 Codex Desktop：原位显示原版 Claude 太阳芒 + 衬线字标，单色（深色白、亮色黑，窄屏只留太阳芒）；关闭后恢复宿主标志（web 图标层仍受 enabled 控制）。",
    mascot: "桌面小宠物",
    mascotDesc: "在 Web/桌面壳与 Codex Desktop 的输入框旁显示像素小宠物；关闭后完全移除。",
    mascotStyle: "宠物画风",
    mascotStyleDesc: "像素帧动画或矢量 SVG 兜底；资源缺失时自动回退。",
    mascotChatter: "宠物说话",
    mascotChatterDesc: "点击、思考和完成时显示中英双语气泡。",
    brandPetNote: "Web 与桌面端已启用",
    brandPetNoteDesc: "原版 Claude 标志与三只像素宠物已在 Web/桌面壳与 Codex Desktop 生效；设置保存后立即热更新，关闭时完全恢复宿主原样。",
    dialog: "对话样式",
    dialogDesc: "消息、Markdown、代码、工具/Thinking、文件变更与菜单表面。",
    strength: "对比强度",
    strengthDesc: "强化模式更明显；保持 820 / gap 14。",
    composerV2: "输入框 v2",
    composerV2Desc: "布局级卡片 + 独立底部控制栏 + 圆形发送；关闭回退到 1.4.1 皮肤。",
    toolNote: "工具 / Thinking 字号 13px；竖向节奏保持 28/14（576 为 16/12）。",
    cny: "人民币计价",
    cnyDesc: "独立于图标层；关闭后恢复美元与 aria-label。",
    rate: "汇率",
    rateDesc: "默认 7.2；修改后 composer / 用量详情即时更新。",
    threadActions: "置顶 / 更多操作",
    threadActionsDesc: "归档按钮已全局隐藏；此项只控制置顶。",
    showWidget: "显示悬浮挂件",
    showWidgetDesc: "主窗口右下角上方出现 Claude 按钮；关闭后完全移除。",
    reset: "恢复原生界面",
    resetDesc: "关闭配色、图标、对话、输入框 v2、CNY、挂件、品牌替换与宠物；不改侧栏其他部分。",
    compat: "宿主控件兼容性",
    compatDesc: "探测在 Web/桌面壳主界面运行；控制台查看 window.__CLAUDE_UI_COMPAT__，主界面设置页的「高级」也会显示缺失/降级数量。",
    confirmTitle: "恢复原生界面？",
    confirmBody: "将关闭 Claude UI 的所有视觉设置（含左上角标志与桌面小宠物）；扩展本身不会卸载。",
    cancel: "取消",
    confirm: "恢复原生",
    fonts: "字体状态",
    fontsDesc: "Inter / JetBrains Mono 由宿主页面加载。",
    loaded: "已加载",
    notLoaded: "未加载",
    archive: "归档",
    archiveHidden: "归档按钮已隐藏；保留置顶与更多。",
    status: "当前状态",
    version: "版本",
    host: "宿主",
    close: "关闭",
  },
  en: {
    title: "Claude UI Settings",
    subtitle: "One settings store drives Web, Desktop, the standalone page and the floating widget. Host DOM structure is never changed.",
    saved: "Saved",
    appearance: "Appearance",
    brandpet: "Brand & pet",
    icons: "Icons & fonts",
    dialog: "Conversation",
    composer: "Composer",
    pricing: "Pricing",
    sidebar: "Sidebar",
    widget: "Widget",
    advanced: "Advanced",
    enabled: "Icons / fonts",
    enabledDesc: "Turn off to restore native icons, fonts and compact sidebar.",
    theme: "Claude colors",
    themeDesc: "Turn off to restore the native CodexHost palette; this settings page keeps its Claude look.",
    compact: "Compact sidebar",
    compactDesc: "Only changes sidebar row height and gaps.",
    brandpetDesc: "Original Claude top-left logo and the small companion beside the composer on the CodexHost web/desktop shell and Codex Desktop; off restores the host exactly.",
    replaceBrand: "Original Claude logo",
    replaceBrandDesc: "Web/desktop shell and Codex Desktop: original Claude sunburst + serif wordmark in monochrome (white on dark, #141413 on light; mark only at ≤768px). Off restores the host brand (web icon layer still follows enabled).",
    mascot: "Companion pet",
    mascotDesc: "Shows a pixel companion near the composer on the web/desktop shell and Codex Desktop; off removes it completely.",
    mascotStyle: "Pet style",
    mascotStyleDesc: "Pixel frame animation or vector SVG fallback; missing assets fall back automatically.",
    mascotChatter: "Pet chatter",
    mascotChatterDesc: "Shows bilingual speech bubbles on click, thinking and completion.",
    brandPetNote: "Live on web & desktop",
    brandPetNoteDesc: "The original Claude logo and all three pixel companions are active on the web/desktop shell and Codex Desktop. Changes apply immediately and off restores the host exactly.",
    dialog: "Dialog style",
    dialogDesc: "Messages, Markdown, code, tools/Thinking, files and menu surfaces.",
    strength: "Contrast",
    strengthDesc: "Strong is more visible; keeps 820 / gap 14.",
    composerV2: "Composer v2",
    composerV2Desc: "Layout-level card + separate footer bar + round send. Off returns to the 1.4.1 skin.",
    toolNote: "Tool / Thinking text is 13px; vertical rhythm stays 28/14 (576: 16/12).",
    cny: "CNY pricing",
    cnyDesc: "Independent of the icon layer; off restores dollars and aria-label.",
    rate: "Rate",
    rateDesc: "Default 7.2; composer and usage details update immediately.",
    threadActions: "Pin / more actions",
    threadActionsDesc: "Archive is always hidden; this only controls pin.",
    showWidget: "Show floating widget",
    showWidgetDesc: "A Claude button appears above the bottom-right composer; off removes it.",
    reset: "Restore native UI",
    resetDesc: "Turns off palette, icons, dialog, composer v2, CNY, widget, brand replacement and pet; leaves other sidebar features alone.",
    compat: "Host control compatibility",
    compatDesc: "The probe runs on the Web/desktop-shell main surface; inspect window.__CLAUDE_UI_COMPAT__ in the console. The in-app settings Advanced section also shows missing/degraded counts.",
    confirmTitle: "Restore native UI?",
    confirmBody: "This turns off all Claude UI visual settings, including the top-left logo and the desktop pet. The extension stays installed.",
    cancel: "Cancel",
    confirm: "Restore",
    fonts: "Fonts",
    fontsDesc: "Inter / JetBrains Mono are loaded by the host page.",
    loaded: "Loaded",
    notLoaded: "Not loaded",
    archive: "Archive",
    archiveHidden: "Archive is hidden; Pin and More remain.",
    status: "Status",
    version: "Version",
    host: "Host",
    close: "Close",
  },
};

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function isChinese(locale) {
  return String(locale || "").toLowerCase().startsWith("zh");
}

export async function mount(root, api) {
  const initialLocale = isChinese(api.locale) ? "zh-CN" : "en";
  let locale = initialLocale;
  let copy = TEXT[locale];
  let settings = normalizeSettings(await api.storage.get().catch(() => ({})));
  let section = "appearance";
  let notice = "";
  let confirmOpen = false;
  let disposed = false;
  let unsubscribe = null;
  let unsubscribeLocale = null;
  let saveTimer = null;

  const t = (key) => copy[key] || key;
  const label = (key) => {
    const value = LABELS[key];
    return value ? value[locale] || value.en : key;
  };

  const save = async (patch) => {
    if (disposed) return;
    settings = normalizeSettings({ ...settings, ...patch });
    render();
    try {
      await api.storage.set(settings);
      notice = t("saved");
      render();
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => {
        saveTimer = null;
        notice = "";
        if (!disposed) render();
      }, 1600);
    } catch (error) {
      notice = String(error?.message || error);
      render();
    }
  };

  const card = (title, description, rows) => {
    const cardEl = el("section", "cuip-card");
    const head = el("header", "cuip-card-head");
    head.append(el("h3", "", title), el("p", "", description));
    const body = el("div", "cuip-card-body");
    for (const row of rows) body.append(row);
    cardEl.append(head, body);
    return cardEl;
  };

  const row = (title, description, control, value) => {
    const rowEl = el("div", "cuip-row");
    const copyEl = el("div", "cuip-row-copy");
    copyEl.append(el("b", "", title), el("span", "", description));
    const action = el("div", "cuip-row-action");
    if (control) action.append(control);
    if (value) action.append(el("span", "cuip-value", value));
    rowEl.append(copyEl, action);
    return rowEl;
  };

  const toggle = (key, disabled = false) => {
    const wrap = el("label", "cuip-switch");
    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = Boolean(settings[key]);
    input.disabled = disabled;
    input.setAttribute("aria-label", label(key));
    input.addEventListener("change", () => void save({ [key]: input.checked }));
    const on = locale === "zh-CN" ? "开启" : "On";
    const off = locale === "zh-CN" ? "关闭" : "Off";
    wrap.append(input, el("span", "cuip-switch-track"), el("span", "cuip-switch-label", input.checked ? on : off));
    return wrap;
  };

  const select = (key, options) => {
    const node = document.createElement("select");
    node.className = "cuip-select";
    node.setAttribute("aria-label", label(key));
    for (const [value, text] of options) {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = text;
      option.selected = settings[key] === value;
      node.append(option);
    }
    node.addEventListener("change", () => void save({ [key]: node.value }));
    return node;
  };

  const renderSection = () => {
    if (section === "appearance") {
      return [
        card(t("appearance"), t("themeDesc"), [
          row(t("theme"), t("themeDesc"), toggle("theme")),
          row(t("compact"), t("compactDesc"), toggle("compactSidebar")),
        ]),
      ];
    }
    if (section === "brandpet") {
      const mascotOptions = MASCOT_VALUES.map((value) => [
        value,
        MASCOT_LABELS[value]?.[locale] || MASCOT_LABELS[value]?.en || value,
      ]);
      const styleOptions = MASCOT_STYLES.map((value) => [
        value,
        MASCOT_STYLE_LABELS[value]?.[locale] || MASCOT_STYLE_LABELS[value]?.en || value,
      ]);
      return [
        card(t("brandpet"), t("brandpetDesc"), [
          row(t("replaceBrand"), t("replaceBrandDesc"), toggle("replaceBrand")),
          row(t("mascot"), t("mascotDesc"), select("mascot", mascotOptions)),
          row(t("mascotStyle"), t("mascotStyleDesc"), select("mascotStyle", styleOptions)),
          row(t("mascotChatter"), t("mascotChatterDesc"), toggle("mascotChatter")),
        ]),
        card(t("brandPetNote"), t("brandPetNoteDesc"), []),
      ];
    }
    if (section === "icons") {
      const font = (name, ok) =>
        row(name, t("fontsDesc"), null, ok ? t("loaded") : t("notLoaded"));
      return [
        card(t("icons"), t("enabledDesc"), [
          row(t("enabled"), t("enabledDesc"), toggle("enabled")),
          font("Inter", document.fonts?.check?.('16px "Claude Style Inter"')),
          font("JetBrains Mono", document.fonts?.check?.('16px "JetBrains Mono"')),
        ]),
      ];
    }
    if (section === "dialog") {
      return [
        card(t("dialog"), t("dialogDesc"), [
          row(t("dialog"), t("dialogDesc"), toggle("dialog")),
          row(t("strength"), t("strengthDesc"), select("dialogStrength", [["subtle", "标准 / Subtle"], ["strong", "强化 / Strong"]]), settings.dialogStrength === "strong" ? "强化 / Strong" : "标准 / Subtle"),
        ]),
        card(t("toolNote"), "", []),
      ];
    }
    if (section === "composer") {
      return [
        card(t("composer"), t("composerV2Desc"), [
          row(t("composerV2"), t("composerV2Desc"), toggle("composerV2")),
        ]),
      ];
    }
    if (section === "pricing") {
      const usd = "0.313 USD";
      const preview = settings.cny ? `¥${(0.313 * settings.rate).toFixed(2)}` : usd;
      const rate = document.createElement("input");
      rate.className = "cuip-rate";
      rate.type = "number";
      rate.min = "0.1";
      rate.max = "100";
      rate.step = "0.1";
      rate.value = String(settings.rate);
      rate.disabled = !settings.cny;
      rate.setAttribute("aria-label", t("rate"));
      rate.addEventListener("change", () => {
        const next = Number(rate.value);
        if (!Number.isFinite(next) || next < 0.1 || next > 100) {
          notice = locale === "zh-CN" ? "汇率需在 0.1 到 100 之间。" : "Rate must be between 0.1 and 100.";
          render();
          return;
        }
        void save({ rate: next });
      });
      return [
        card(t("pricing"), t("cnyDesc"), [
          row(t("cny"), t("cnyDesc"), toggle("cny")),
          row(t("rate"), t("rateDesc"), rate),
          row(locale === "zh-CN" ? "预览" : "Preview", "USD → CNY", null, `${usd} → ${preview}`),
        ]),
      ];
    }
    if (section === "sidebar") {
      return [
        card(t("sidebar"), t("threadActionsDesc"), [
          row(t("threadActions"), t("threadActionsDesc"), toggle("threadActions")),
          row(t("archive"), t("archiveHidden"), null, t("archiveHidden")),
        ]),
      ];
    }
    if (section === "widget") {
      return [
        card(t("widget"), t("showWidgetDesc"), [
          row(t("showWidget"), t("showWidgetDesc"), toggle("showWidget")),
        ]),
      ];
    }
    const reset = el("button", "cuip-button cuip-button-danger", t("reset"));
    reset.type = "button";
    reset.addEventListener("click", () => {
      confirmOpen = true;
      render();
    });
    return [
      card(t("advanced"), t("resetDesc"), [
        row(t("reset"), t("resetDesc"), reset),
        row(t("compat"), t("compatDesc"), null, "window.__CLAUDE_UI_COMPAT__"),
        row(t("version"), "", null, VERSION),
        row(t("host"), "", null, api.hostTarget || "web"),
      ]),
    ];
  };

  const render = ({ preserveScroll = true } = {}) => {
    if (disposed) return;
    const previousPage = root.querySelector(".cuip-root");
    const savedScroll = preserveScroll ? previousPage?.scrollTop || 0 : 0;
    root.replaceChildren();
    const page = el("div", "cuip-root");
    const header = el("header", "cuip-header");
    const heading = el("div");
    heading.append(el("h1", "cuip-title", t("title")), el("p", "cuip-subtitle", t("subtitle")));
    header.append(heading, el("span", "cuip-pill", `v${VERSION} · ${api.hostTarget || "web"}`));
    page.append(header);
    if (notice) page.append(el("div", "cuip-notice", notice));
    const shell = el("div", "cuip-shell");
    const nav = el("nav", "cuip-nav");
    nav.setAttribute("role", "tablist");
    for (const [id, zh, en] of SECTIONS) {
      const button = el("button", "cuip-tab", locale === "zh-CN" ? zh : en);
      button.type = "button";
      button.dataset.section = id;
      button.setAttribute("role", "tab");
      button.setAttribute("aria-selected", String(id === section));
      button.setAttribute("tabindex", id === section ? "0" : "-1");
      button.addEventListener("click", () => {
        section = id;
        render({ preserveScroll: false });
      });
      button.addEventListener("keydown", (event) => {
        const index = SECTIONS.findIndex(([value]) => value === section);
        let next = index;
        if (event.key === "ArrowDown" || event.key === "ArrowRight") next = (index + 1) % SECTIONS.length;
        else if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = (index - 1 + SECTIONS.length) % SECTIONS.length;
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = SECTIONS.length - 1;
        else return;
        event.preventDefault();
        section = SECTIONS[next][0];
        render({ preserveScroll: false });
        root.querySelector(`[data-section="${section}"]`)?.focus({ preventScroll: true });
      });
      nav.append(button);
    }
    const main = el("main", "cuip-main");
    main.append(...renderSection());
    shell.append(nav, main);
    page.append(shell);
    root.append(page);
    if (confirmOpen) {
      const backdrop = el("div", "cuip-modal-backdrop");
      const modal = el("div", "cuip-modal");
      modal.setAttribute("role", "alertdialog");
      modal.setAttribute("aria-modal", "true");
      modal.append(el("h2", "", t("confirmTitle")), el("p", "", t("confirmBody")));
      const actions = el("div", "cuip-modal-actions");
      const cancel = el("button", "cuip-button", t("cancel"));
      cancel.type = "button";
      cancel.addEventListener("click", () => {
        confirmOpen = false;
        render();
      });
      const ok = el("button", "cuip-button cuip-button-danger", t("confirm"));
      ok.type = "button";
      ok.addEventListener("click", () => {
        confirmOpen = false;
        void save({
          enabled: false,
          theme: false,
          compactSidebar: false,
          dialog: false,
          dialogStrength: "strong",
          composerV2: false,
          cny: false,
          rate: 7.2,
          threadActions: true,
          showWidget: false,
          replaceBrand: false,
          mascot: "off",
          mascotChatter: true,
        });
      });
      actions.append(cancel, ok);
      modal.append(actions);
      backdrop.append(modal);
      backdrop.addEventListener("mousedown", (event) => {
        if (event.target === backdrop) {
          confirmOpen = false;
          render();
        }
      });
      backdrop.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          confirmOpen = false;
          render();
          return;
        }
        if (event.key !== "Tab") return;
        const focusable = [cancel, ok];
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus({ preventScroll: true });
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus({ preventScroll: true });
        }
      });
      page.append(backdrop);
      queueMicrotask(() => ok.focus({ preventScroll: true }));
    }

    const restoreScroll = () => {
      if (disposed || !root.contains(page)) return;
      page.scrollTop = savedScroll;
    };
    restoreScroll();
    requestAnimationFrame(restoreScroll);
  };

  try {
    unsubscribe = api.storage.onChange((next) => {
      if (disposed) return;
      settings = normalizeSettings(next);
      render();
    });
  } catch (error) {
    console.error("[claude-ui page] storage.onChange failed", error);
  }
  try {
    unsubscribeLocale = api.onLocaleChange?.((next) => {
      locale = isChinese(next) ? "zh-CN" : "en";
      copy = TEXT[locale];
      render();
    });
  } catch {
    // locale API optional
  }

  const cleanup = () => {
    if (disposed) return;
    disposed = true;
    try {
      unsubscribe?.();
    } catch {}
    try {
      unsubscribeLocale?.();
    } catch {}
    clearTimeout(saveTimer);
    root.replaceChildren();
  };
  api.signal?.addEventListener?.("abort", cleanup, { once: true });
  render();
  return cleanup;
}
