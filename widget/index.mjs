import { normalizeSettings } from "../shared/settings.mjs";

const COPY = {
  "zh-CN": {
    open: "Claude UI 快捷设置",
    title: "Claude UI",
    hint: "完整设置请打开「插件」工作区中的 Claude UI 页面。",
    close: "关闭",
    enabled: "图标 / 字体",
    theme: "Claude 配色",
    dialog: "对话样式",
    cny: "人民币计价",
    on: "开",
    off: "关",
    hidden: "挂件已在设置中关闭。可在插件页面重新开启。",
  },
  en: {
    open: "Claude UI quick settings",
    title: "Claude UI",
    hint: "Open the Claude UI page in the Plugins workspace for all settings.",
    close: "Close",
    enabled: "Icons / fonts",
    theme: "Claude colors",
    dialog: "Dialog style",
    cny: "CNY pricing",
    on: "On",
    off: "Off",
    hidden: "The widget is turned off. Re-enable it on the plugin page.",
  },
};

function isChinese(locale) {
  return String(locale || "").toLowerCase().startsWith("zh");
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function sunburst() {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  const group = document.createElementNS(ns, "g");
  group.setAttribute("fill", "none");
  group.setAttribute("stroke", "currentColor");
  group.setAttribute("stroke-width", "1.7");
  group.setAttribute("stroke-linecap", "round");
  for (let index = 0; index < 12; index += 1) {
    const angle = (Math.PI * 2 * index) / 12;
    const line = document.createElementNS(ns, "line");
    line.setAttribute("x1", String(12 + Math.cos(angle) * 5.2));
    line.setAttribute("y1", String(12 + Math.sin(angle) * 5.2));
    line.setAttribute("x2", String(12 + Math.cos(angle) * 9.1));
    line.setAttribute("y2", String(12 + Math.sin(angle) * 9.1));
    group.append(line);
  }
  const dot = document.createElementNS(ns, "circle");
  dot.setAttribute("cx", "12");
  dot.setAttribute("cy", "12");
  dot.setAttribute("r", "2.4");
  dot.setAttribute("fill", "currentColor");
  dot.setAttribute("stroke", "none");
  group.append(dot);
  svg.append(group);
  return svg;
}

export async function mount(root, api) {
  let locale = isChinese(api.locale) ? "zh-CN" : "en";
  let copy = COPY[locale];
  // Render immediately from defaults so a slow storage read cannot leave an
  // empty fixed widget host over the page.
  let settings = normalizeSettings(undefined);
  let open = false;
  let disposed = false;
  let unsubscribe = null;
  let unsubscribeLocale = null;
  let observer = null;
  let observedCard = null;
  let domObserver = null;
  let resize = null;
  let writeChain = Promise.resolve();
  let app = null;
  let fab = null;
  let panel = null;
  let frame = 0;
  let settingsRevision = 0;

  const shadowRoot = root?.getRootNode?.();
  const host = [root?.host, shadowRoot?.host].find((node) => node instanceof HTMLElement) || null;
  const hostOriginalDisplay = host?.style?.display || "";

  const t = (key) => copy[key] || key;

  const captureScroll = () => ({ x: window.scrollX, y: window.scrollY });
  const restoreScroll = (scroll) => {
    if (window.scrollX !== scroll.x || window.scrollY !== scroll.y) {
      window.scrollTo(scroll.x, scroll.y);
    }
  };
  const focusQuietly = (node) => {
    if (!node) return;
    const scroll = captureScroll();
    try {
      node.focus({ preventScroll: true });
    } catch {
      try {
        node.focus();
      } catch {
        // ignore
      }
    }
    restoreScroll(scroll);
  };

  const setHostVisible = (visible) => {
    if (!host) return;
    if (visible) {
      host.removeAttribute("data-cx-widget-hidden");
      if (hostOriginalDisplay) host.style.display = hostOriginalDisplay;
      else host.style.removeProperty("display");
    } else {
      host.setAttribute("data-cx-widget-hidden", "true");
      host.style.setProperty("display", "none", "important");
    }
  };

  const composerCard = () => {
    try {
      return document.querySelector("[data-composer-card]");
    } catch {
      return null;
    }
  };

  const position = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (disposed || !app || !fab) return;
      const viewport = window.innerHeight;
      const card = composerCard();
      const rect = card?.getBoundingClientRect();
      const hasComposer = Boolean(rect && rect.height > 24 && rect.top > 36 && rect.top < viewport - 24);
      const fabBottom = hasComposer ? Math.max(20, viewport - rect.top + 8) : 20;
      app.style.setProperty("--cuif-bottom", `${Math.round(fabBottom)}px`);
      if (!panel || !open) return;
      const fabRect = fab.getBoundingClientRect();
      const panelHeight = panel.scrollHeight || 210;
      const panelWidth = panel.offsetWidth || 268;
      const left = Math.max(10, Math.min(window.innerWidth - panelWidth - 10, fabRect.left - panelWidth - 8));
      const ceiling = hasComposer ? rect.top - 8 : viewport - 10;
      const maxHeight = Math.max(140, Math.min(viewport - 20, ceiling - 10));
      panel.style.maxHeight = `${Math.round(maxHeight)}px`;
      const height = Math.min(panelHeight, maxHeight);
      const top = Math.max(10, Math.min(fabRect.bottom - 8 - height, ceiling - height));
      panel.style.left = `${Math.round(left)}px`;
      panel.style.top = `${Math.round(top)}px`;
    });
  };

  const persist = (patch) => {
    if (disposed) return;
    settingsRevision += 1;
    settings = normalizeSettings({ ...settings, ...patch });
    render();
    const payload = { ...settings };
    writeChain = writeChain
      .then(() => api.storage.set(payload))
      .catch((error) => console.error("[claude-ui widget] storage.set failed", error));
  };

  const close = (restoreFocus = true) => {
    if (!open) return;
    const scroll = captureScroll();
    open = false;
    render();
    if (restoreFocus) {
      queueMicrotask(() => {
        focusQuietly(fab);
        restoreScroll(scroll);
      });
    }
  };

  const toggleRow = (key, title, description) => {
    const row = el("label", "cuif-row");
    const copyEl = el("span", "cuif-row-copy");
    copyEl.append(el("b", "", title), el("small", "", description));
    const switchEl = el("span", "cuif-switch");
    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = Boolean(settings[key]);
    input.setAttribute("aria-label", title);
    input.addEventListener("change", () => persist({ [key]: input.checked }));
    switchEl.append(input, el("span", "cuif-track"));
    row.append(copyEl, switchEl);
    return row;
  };

  const render = () => {
    if (disposed || !root) return;
    if (!settings.showWidget) {
      open = false;
      setHostVisible(false);
      root.replaceChildren();
      app = null;
      fab = null;
      panel = null;
      return;
    }
    setHostVisible(true);
    if (!app || app.parentNode !== root) {
      app = el("div", "cuif-app");
      app.style.setProperty("--cuif-bottom", "20px");
      root.replaceChildren(app);
    }
    const wasPanel = Boolean(panel);
    app.replaceChildren();
    fab = el("button", "cuif-fab");
    fab.type = "button";
    fab.setAttribute("aria-label", t("open"));
    fab.setAttribute("aria-expanded", String(open));
    fab.append(sunburst());
    fab.addEventListener("click", () => {
      const scroll = captureScroll();
      open = !open;
      render();
      queueMicrotask(() => {
        if (open) {
          position();
          focusQuietly(panel?.querySelector("input"));
        } else {
          focusQuietly(fab);
          restoreScroll(scroll);
        }
      });
    });
    app.append(fab);

    if (open) {
      panel = el("div", "cuif-panel");
      panel.setAttribute("role", "dialog");
      panel.setAttribute("aria-label", t("title"));
      panel.tabIndex = -1;
      const head = el("header", "cuif-head");
      const title = el("div", "cuif-brand");
      title.append(sunburst(), el("b", "", t("title")));
      const closeButton = el("button", "cuif-close", "×");
      closeButton.type = "button";
      closeButton.setAttribute("aria-label", t("close"));
      closeButton.addEventListener("click", () => close());
      head.append(title, closeButton);
      const body = el("div", "cuif-body");
      body.append(
        toggleRow("enabled", t("enabled"), locale === "zh-CN" ? "图标、字体与紧凑侧栏" : "Icons, fonts, compact sidebar"),
        toggleRow("theme", t("theme"), locale === "zh-CN" ? "主界面暖色 token" : "Warm palette tokens"),
        toggleRow("dialog", t("dialog"), locale === "zh-CN" ? "消息、代码与卡片表面" : "Messages, code, card surfaces"),
        toggleRow("cny", t("cny"), locale === "zh-CN" ? "独立于图标层" : "Independent of icons"),
      );
      const footer = el("p", "cuif-hint", t("hint"));
      panel.append(head, body, footer);
      panel.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          close();
        }
        if (event.key !== "Tab") return;
        const focusable = [...panel.querySelectorAll("input,button")].filter((node) => !node.disabled);
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          focusQuietly(last);
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          focusQuietly(first);
        }
      });
      app.append(panel);
      if (!wasPanel) {
        queueMicrotask(() => {
          position();
          focusQuietly(panel?.querySelector("input"));
        });
      }
    } else {
      panel = null;
    }
    position();
  };

  const onPointerDown = (event) => {
    if (!open) return;
    const path = event.composedPath?.() || [];
    if (panel && path.includes(panel)) return;
    if (fab && path.includes(fab)) return;
    close(false);
  };
  const onKey = (event) => {
    if (event.key === "Escape" && open) {
      event.preventDefault();
      close();
    }
  };

  try {
    unsubscribe = api.storage.onChange((next) => {
      if (disposed) return;
      settingsRevision += 1;
      settings = normalizeSettings(next);
      render();
    });
  } catch (error) {
    console.error("[claude-ui widget] storage.onChange failed", error);
  }
  try {
    unsubscribeLocale = api.onLocaleChange?.((next) => {
      locale = isChinese(next) ? "zh-CN" : "en";
      copy = COPY[locale];
      render();
    });
  } catch {
    // locale API is optional
  }
  document.addEventListener("pointerdown", onPointerDown, true);
  document.addEventListener("keydown", onKey);
  window.addEventListener("resize", position, { passive: true });
  const attachComposer = () => {
    if (typeof ResizeObserver !== "function") return;
    const card = composerCard();
    if (!card || card === observedCard) return;
    observer?.disconnect();
    observer = new ResizeObserver(() => position());
    observer.observe(card);
    observedCard = card;
    position();
  };
  attachComposer();
  if (typeof MutationObserver === "function" && document.body) {
    domObserver = new MutationObserver(() => attachComposer());
    domObserver.observe(document.body, { childList: true, subtree: true });
  }
  resize = () => position();
  window.addEventListener("scroll", resize, { passive: true });

  const cleanup = () => {
    if (disposed) return;
    disposed = true;
    try {
      unsubscribe?.();
    } catch {}
    try {
      unsubscribeLocale?.();
    } catch {}
    try {
      observer?.disconnect();
    } catch {}
    try {
      domObserver?.disconnect();
    } catch {}
    if (frame) cancelAnimationFrame(frame);
    document.removeEventListener("pointerdown", onPointerDown, true);
    document.removeEventListener("keydown", onKey);
    window.removeEventListener("resize", position);
    window.removeEventListener("scroll", resize);
    root.replaceChildren();
    app = null;
    fab = null;
    panel = null;
  };
  api.signal?.addEventListener?.("abort", cleanup, { once: true });
  render();
  const loadRevision = settingsRevision;
  void (async () => {
    try {
      const raw = await api.storage.get();
      if (disposed || settingsRevision !== loadRevision) return;
      settings = normalizeSettings(raw);
      render();
    } catch (error) {
      console.error("[claude-ui widget] storage.get failed", error);
    }
  })();
  return cleanup;
}
