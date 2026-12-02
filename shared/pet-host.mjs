// Host adapter for the claude-ui companion on the web surface.
// ESM module: export { PET_HOST_CSS, createPetCompanion }.
import { createAnimatedPet } from "./pet.mjs";
import {
  controlSelectors,
  queryControl,
  matchesControl,
  closestControl,
} from "./compat.mjs";

  const VALID_STATES = new Set([
    "idle",
    "thinking",
    "typing",
    "happy",
    "error",
    "notification",
    "sleeping",
    "building",
    "conducting",
    "compacting",
  ]);

  const QUIPS = Object.freeze([
    { en: "Keep shipping!", "zh-CN": "继续稳步推进！" },
    { en: "Looking clean~", "zh-CN": "这版质感很耐看~" },
    { en: "Editorial calm", "zh-CN": "平静、清晰、有序" },
    { en: "One prompt at a time", "zh-CN": "一次一个好想法" },
  ]);

  const PET_HOST_CSS = `
.cx-pet-perch {
  --cx-pet-accent: #D97757;
  --cx-pet-ink: #141413;
  --cx-pet-muted: #91888B;
  --cx-pet-surface: #FFFFFF;
  --cx-pet-border: rgba(20, 20, 19, 0.14);
  position: fixed;
  top: 0;
  left: 0;
  display: inline-flex;
  align-items: flex-end;
  gap: 8px;
  pointer-events: none;
  transform: translate3d(var(--cx-pet-x, 0px), var(--cx-pet-y, 0px), 0);
  transition:
    transform 220ms cubic-bezier(0.16, 1, 0.3, 1),
    opacity 160ms cubic-bezier(0.16, 1, 0.3, 1);
  z-index: 2147483647;
  color-scheme: light;
}
.cx-pet-perch[data-theme="dark"] {
  --cx-pet-ink: #FDFDFD;
  --cx-pet-muted: #A9A29F;
  --cx-pet-surface: #262625;
  --cx-pet-border: rgba(253, 253, 253, 0.16);
  color-scheme: dark;
}
/* The host styles every [data-state="error"] node; the pet uses that state too.
   Keep the perch/root surface transparent so no card-like block appears. */
html .cx-pet-perch[data-state="error"],
html .cs-pet-root[data-state="error"] {
  background-color: transparent !important;
  border-color: transparent !important;
}
.cx-pet-perch[data-hidden="true"] {
  opacity: 0;
  visibility: hidden;
  transform:
    translate3d(var(--cx-pet-x, 0px), calc(var(--cx-pet-y, 0px) + 5px), 0)
    scale(0.95);
  pointer-events: none !important;
}
.cx-pet-perch[data-layout-moving="true"] {
  transition: none !important;
}
.cx-pet-perch[data-dragging="true"] {
  transition: none;
}
.cx-pet-perch[data-reduce-motion="true"] {
  transition: none;
}
.cx-pet-perch[data-state="thinking"] .cs-pet-btn,
.cx-pet-perch[data-state="conducting"] .cs-pet-btn,
.cx-pet-perch[data-state="building"] .cs-pet-btn {
  filter:
    drop-shadow(0 4px 12px color-mix(in srgb, var(--cx-pet-accent) 42%, transparent))
    drop-shadow(0 2px 6px rgba(0, 0, 0, 0.14));
}
.cx-pet-perch[data-state="notification"] .cs-pet-btn {
  filter: drop-shadow(0 4px 14px rgba(245, 158, 11, 0.5));
}
.cx-pet-perch[data-state="error"] .cs-pet-btn {
  filter: drop-shadow(0 4px 14px rgba(220, 38, 38, 0.46));
}
.cx-pet-perch .cs-pet-btn { cursor: grab; }
.cx-pet-perch[data-dragging="true"] .cs-pet-btn { cursor: grabbing; }
@media (max-width: 768px) {
  .cx-pet-perch { gap: 4px; }
}
@media (prefers-reduced-motion: reduce) {
  .cx-pet-perch,
  .cx-pet-perch[data-hidden="true"] { transition: none; }
}
`;

  function pickText(value, locale) {
    if (typeof value === "string") return value;
    if (!value || typeof value !== "object") return "";
    const isZh = typeof locale === "string" && locale.toLowerCase().startsWith("zh");
    return (isZh ? value["zh-CN"] : value.en) || value.en || value["zh-CN"] || "";
  }

  function normalizeSettings(input) {
    const value = input && typeof input === "object" ? input : {};
    const mascot = ["off", "crab", "deepy", "whalegirl"].includes(value.mascot)
      ? value.mascot
      : "crab";
    return {
      mascot,
      mascotStyle: value.mascotStyle === "vector" ? "vector" : "pixel",
      mascotChatter: value.mascotChatter !== false,
      reduceMotion: Boolean(value.reduceMotion),
    };
  }

  function readSettings(getSettings) {
    try {
      if (typeof getSettings === "function") return normalizeSettings(getSettings());
      if (getSettings && typeof getSettings === "object") return normalizeSettings(getSettings);
    } catch {
      // Fall back to safe defaults while the host settings store initializes.
    }
    return normalizeSettings(null);
  }

  function getLocale(doc, getLocale) {
    try {
      const custom = typeof getLocale === "function" ? getLocale() : "";
      if (custom) return String(custom);
    } catch {
      // Ignore a temporarily unavailable locale provider.
    }
    return doc.documentElement?.lang || doc.body?.getAttribute("lang") || globalThis.navigator?.language || "en";
  }

  function isDarkTheme(doc, win) {
    const html = doc.documentElement;
    const body = doc.body;
    if (body?.hasAttribute("data-ds-dark-theme")) {
      return body.getAttribute("data-ds-dark-theme") !== "false";
    }
    const theme = html?.getAttribute("data-theme") || body?.getAttribute("data-theme");
    if (theme === "dark") return true;
    if (theme === "light") return false;
    try {
      return Boolean(win.matchMedia?.("(prefers-color-scheme: dark)").matches);
    } catch {
      return false;
    }
  }

  function isVisibleRect(win, rect) {
    return Boolean(
      rect
      && rect.width >= 1
      && rect.height >= 1
      && rect.right > 0
      && rect.bottom > 0
      && rect.left < (win.innerWidth || rect.right)
      && rect.top < (win.innerHeight || rect.bottom)
    );
  }

  function findVisibleComposer(doc, win) {
    const selectors = controlSelectors("composer.card");
    const seen = new Set();
    for (const selector of selectors) {
      for (const node of doc.querySelectorAll(selector)) {
        // Do not skip a visually visible composer merely because a wrapper is
        // aria-hidden (ch-context/a11y mirrors in the real 0.31.0 shell).
        if (seen.has(node) || node.closest("[hidden]")) continue;
        seen.add(node);
        const rect = node.getBoundingClientRect();
        if (rect.width < 120 || rect.height < 24 || !isVisibleRect(win, rect)) continue;
        const style = win.getComputedStyle(node);
        if (
          style.display === "none"
          || style.visibility === "hidden"
          || Number(style.opacity || "1") <= 0.05
        ) {
          continue;
        }
        return { el: node, rect, selector };
      }
    }
    return null;
  }

  function collectDomState(doc, win) {
    const isVisible = (node) => {
      if (!node || node.closest("[hidden]")) return false;
      const rect = node.getBoundingClientRect();
      if (!isVisibleRect(win, rect)) return false;
      const style = win.getComputedStyle(node);
      return style.display !== "none" && style.visibility !== "hidden" && Number(style.opacity || "1") > 0.05;
    };

    const stopSelectors = [
      '[data-codex-composer] button[aria-label*="stop" i]',
      '[data-codex-composer-root] button[aria-label*="stop" i]',
      '[data-composer-card] button[aria-label*="stop" i]',
      'button[aria-label*="stop generating" i]',
      'button[aria-label*="停止"]',
      "[data-stop-generation='true']",
      "[data-codex-stop-button]",
    ];
    const running = stopSelectors.some((selector) => [...doc.querySelectorAll(selector)].some(isVisible));

    const approvalSelectors = [
      "[data-codex-approval-surface]",
      "[data-question-key]",
      "[data-approval-key]",
      "[data-codex-question-surface]",
    ];
    const approval = approvalSelectors.some((selector) => [...doc.querySelectorAll(selector)].some(isVisible));

    const errorSelectors = [
      "[data-codex-error-surface]",
      "[data-error-surface]",
      "[data-codex-turn-error]",
      "[data-state='error']:not(.cx-pet-perch):not(.cs-pet-root)",
    ];
    const error = errorSelectors.some((selector) => [...doc.querySelectorAll(selector)].some(isVisible));

    const compacting = [
      "[data-compacting='true']",
      "[data-codex-compaction]",
      "[class*='compacting' i]:not(.cx-pet-perch):not(.cs-pet-root)",
    ].some((selector) => [...doc.querySelectorAll(selector)].some(isVisible));

    const toolNodes = [...doc.querySelectorAll("[data-tool-name], [data-codex-tool-name]")].filter(isVisible);
    const toolNames = toolNodes.map((node) => (
      `${node.getAttribute("data-tool-name") || ""} ${node.getAttribute("data-codex-tool-name") || ""}`
    ).toLowerCase());
    const building = running && toolNames.some((name) => /(?:bash|shell|terminal|build|compile|test|run)/.test(name));

    const conducting = [
      "[data-codex-agent-status='running']",
      "[data-agent-status='running']",
      "[data-subagent-running='true']",
    ].some((selector) => [...doc.querySelectorAll(selector)].some(isVisible));

    return { running, approval, error, compacting, building, conducting };
  }

  function scanTree(snapshot) {
    const info = {
      running: false,
      approval: false,
      error: false,
      building: false,
      conducting: false,
      compacting: false,
    };
    const visited = new Set();
    const visit = (node) => {
      if (!node || typeof node !== "object" || visited.has(node)) return;
      visited.add(node);
      if (Array.isArray(node)) {
        for (const item of node) visit(item);
        return;
      }
      const status = String(node.status || node.state || node.runState || "").toLowerCase();
      if (/running|streaming|in_progress|working|busy|active_turn/.test(status)) info.running = true;
      if (/subagent|delegat|parallel/.test(status)) info.conducting = true;
      if (/waiting|approval|permission|pending_input|question/.test(status)) info.approval = true;
      if (/failed|error/.test(status)) info.error = true;
      if (/building|compiling|testing/.test(status)) info.building = true;
      if (/compact/.test(status)) info.compacting = true;

      const toolName = String(node.toolName || node.tool || node.name || "").toLowerCase();
      if (info.running && /(?:bash|shell|terminal|build|compile|test)/.test(toolName)) info.building = true;
      if (/(?:subagent|agent|delegate)/.test(toolName) && info.running) info.conducting = true;

      for (const key of ["children", "threads", "items", "workspaces", "agents", "nodes"]) {
        if (Array.isArray(node[key])) visit(node[key]);
      }
    };
    visit(snapshot);
    return info;
  }

  function isBlockedByHostDetail(doc, win, isBlocked) {
    const result = (blocked, reason, selector, rect) => ({
      blocked,
      reason,
      selector: selector || null,
      rect: rect ? {
        left: Math.round(rect.left),
        top: Math.round(rect.top),
        width: Math.round(rect.width),
        height: Math.round(rect.height),
      } : null,
    });
    try {
      if (typeof isBlocked === "function" && isBlocked()) return result(true, "external");
    } catch {
      // Continue with conservative built-in checks.
    }

    const viewportWidth = Number(win.innerWidth || doc.documentElement?.clientWidth || 1024);
    const viewportHeight = Number(win.innerHeight || doc.documentElement?.clientHeight || 768);
    const isLargeVisibleSurface = (node) => {
      if (!node) return false;
      const rect = node.getBoundingClientRect();
      if (rect.width < 200 || rect.height < 140 || !isVisibleRect(win, rect)) return false;
      if (rect.width < viewportWidth * 0.4 || rect.height < viewportHeight * 0.35) return false;
      const style = win.getComputedStyle(node);
      return style.display !== "none" && style.visibility !== "hidden" && Number(style.opacity || "1") > 0.05;
    };

    // CH CONTEXT 1.1.0 does not always expose .ch-context/data-ch-context-*.
    // Detect its visible page semantically: a large panel with the back button
    // and at least two of its headings/cards.
    const contextMarker = (text) => {
      var count = 0;
      if (/CH\s*CONTEXT/i.test(text)) count += 1;
      if (/会话统计/.test(text)) count += 1;
      if (/当前上下文/.test(text)) count += 1;
      if (/Token\s*统计/i.test(text)) count += 1;
      return count;
    };
    const isVisibleNode = (node) => {
      if (!node) return false;
      const rect = node.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0 || !isVisibleRect(win, rect)) return false;
      const style = win.getComputedStyle(node);
      return style.display !== "none" && style.visibility !== "hidden" && Number(style.opacity || "1") > 0.05;
    };
    const hasVisibleContextSignal = (node) => {
      if (!node || typeof node.querySelectorAll !== "function") return false;
      const elements = node.querySelectorAll("button, a, [role='button'], [role='link'], h1, h2, h3, header, strong, [class*='title'], [class*='header']");
      for (const el of elements) {
        if (!isVisibleNode(el)) continue;
        if (/CH\s*CONTEXT|返回对话/i.test(String(el.textContent || ""))) return true;
      }
      return false;
    };
    const isContextPageCandidate = (node) => {
      if (!node || node === doc.body || node === doc.documentElement) return false;
      if (node.closest && node.closest(".cx-pet-perch, .cx-pet-overlay-root")) return false;
      if (!isLargeVisibleSurface(node)) return false;
      const text = String(node.textContent || "");
      return contextMarker(text) >= 2 &&
        (/CH\s*CONTEXT/i.test(text) || /返回对话/.test(text)) &&
        hasVisibleContextSignal(node);
    };
    const findContextPageSurface = () => {
      const attributeSelectors = [
        ...controlSelectors("page.context"),
        "[data-ch-context-surface]",
        "[data-ch-context-host]",
        "[data-context-insights]",
        ".ch-context",
      ];
      for (const selector of attributeSelectors) {
        for (const node of doc.querySelectorAll(selector)) {
          if (isContextPageCandidate(node)) {
            return { node, selector, rect: node.getBoundingClientRect() };
          }
        }
      }
      const backButtons = doc.querySelectorAll("button, a, [role='button'], [role='link']");
      for (const button of backButtons) {
        if (!/返回对话/.test(String(button.textContent || ""))) continue;
        if (!isVisibleNode(button)) continue;
        let node = button.parentElement;
        for (let depth = 0; node && node !== doc.body && depth < 10; depth += 1) {
          if (isContextPageCandidate(node)) {
            return { node, selector: "semantic:返回对话", rect: node.getBoundingClientRect() };
          }
          node = node.parentElement;
        }
      }
      // The full page may render the back control as a plain div; accept any
      // visible clickable-looking element with the exact label.
      for (const back of doc.querySelectorAll("[role='button'], [role='link'], [class*='back'], [data-action*='back']")) {
        if (!/返回对话/.test(String(back.textContent || ""))) continue;
        if (!isVisibleNode(back)) continue;
        let node = back.parentElement;
        for (let depth = 0; node && node !== doc.body && depth < 10; depth += 1) {
          if (isContextPageCandidate(node)) {
            return { node, selector: "semantic:返回对话", rect: node.getBoundingClientRect() };
          }
          node = node.parentElement;
        }
      }
      const headings = doc.querySelectorAll("h1, h2, h3, header, strong, [class*='title'], [class*='heading'], [class*='brand']");
      for (const heading of headings) {
        if (!/CH\s*CONTEXT/i.test(String(heading.textContent || ""))) continue;
        if (!isVisibleNode(heading)) continue;
        let node = heading.parentElement;
        for (let depth = 0; node && node !== doc.body && depth < 10; depth += 1) {
          if (isContextPageCandidate(node)) {
            return { node, selector: "semantic:CH CONTEXT", rect: node.getBoundingClientRect() };
          }
          node = node.parentElement;
        }
      }
      return null;
    };

    const findOpenContextEntry = () => {
      // ch-context 1.1.0 renders its dock/page inside an owned open shadow root.
      // document.querySelector cannot see those nodes; probe shadowRoot directly.
      for (const host of doc.querySelectorAll("[data-ch-context-host]")) {
        const root = host.shadowRoot;
        if (!root) continue;
        const shadowVisible = (node) => Boolean(node && isVisibleNode(node));
        const overlay = root.querySelector(".ch-inline-overlay, [role='dialog']");
        const back = root.querySelector(".ch-inline-back");
        const brand = root.querySelector(".ch-brand-name");
        const dock = root.querySelector(".ch-dock-trigger");
        const overlayLabel = overlay ? `${overlay.getAttribute("aria-label") || ""} ${overlay.textContent || ""}` : "";
        if (shadowVisible(overlay) &&
            (/上下文|context/i.test(overlayLabel) || shadowVisible(back) || shadowVisible(brand))) {
          return { node: host, selector: "context-entry:shadow-overlay", rect: host.getBoundingClientRect() };
        }
        if (shadowVisible(back) && /返回对话/.test(String(back.textContent || ""))) {
          return { node: host, selector: "context-entry:shadow-back", rect: host.getBoundingClientRect() };
        }
        if (shadowVisible(brand) && /CH\s*CONTEXT/i.test(String(brand.textContent || ""))) {
          return { node: host, selector: "context-entry:shadow-brand", rect: host.getBoundingClientRect() };
        }
        if (shadowVisible(dock) && dock.getAttribute("aria-expanded") === "true") {
          return { node: host, selector: "context-entry:shadow-dock", rect: host.getBoundingClientRect() };
        }
      }
      const labelOf = (el) => [
        el.getAttribute("aria-label") || "",
        el.getAttribute("title") || "",
        String(el.textContent || ""),
      ].join(" ").replace(/\s+/g, " ").trim();
      // The percent meter ("上下文已用 92%") is usage detail, not the context
      // page trigger. Never let it hide the pet.
      const percentLabel = /已用|已使用上下文|%|context\s*used|context\s*window/i;
      const strongContext = /CH\s*CONTEXT|会话统计|当前上下文|Token\s*统计|返回对话/i;
      const plainContextLabel = (text) => {
        if (!text || percentLabel.test(text)) return false;
        if (/洞察|统计|窗口/.test(text)) return false;
        if (/^(?:上下文|context)$/i.test(text)) return true;
        return /(?:^|\s)上下文(?:\s|$)/.test(text) && !/\d/.test(text);
      };
      const panelMatches = (panel) => {
        if (!panel || !isVisibleNode(panel)) return false;
        if (panel.matches && panel.matches("button, [role='button'], a[href]")) return false;
        const text = labelOf(panel);
        if (percentLabel.test(text)) return false;
        return strongContext.test(text) || plainContextLabel(text) || Boolean(panel.querySelector?.(".ch-context"));
      };
      const panels = doc.querySelectorAll("[role='dialog'], [role='menu'], .ch-context, [aria-label='上下文'], [aria-label='Context']");
      const buttons = doc.querySelectorAll("button, [role='button'], a[href]");
      for (const button of buttons) {
        const expanded = button.getAttribute("aria-expanded");
        const pressed = button.getAttribute("aria-pressed");
        if (expanded !== "true" && pressed !== "true") continue;
        const label = labelOf(button);
        if (!plainContextLabel(label)) continue;
        if (!isVisibleNode(button)) continue;
        const controls = button.getAttribute("aria-controls");
        if (controls) {
          for (const id of controls.split(/\s+/)) {
            const target = doc.getElementById(id);
            if (target && panelMatches(target)) {
              return { node: target, selector: "context-entry:panel", rect: target.getBoundingClientRect() };
            }
          }
        }
        for (const panel of panels) {
          if (panelMatches(panel)) {
            return { node: panel, selector: "context-entry:panel", rect: panel.getBoundingClientRect() };
          }
        }
      }
      for (const panel of panels) {
        if (panelMatches(panel)) {
          return { node: panel, selector: "context-entry:panel", rect: panel.getBoundingClientRect() };
        }
      }
      for (const selector of ["[data-ch-context-surface]", "[data-ch-context-host]", "[data-context-insights]"]) {
        for (const node of doc.querySelectorAll(selector)) {
          if (!isVisibleNode(node)) continue;
          if (node.matches && node.matches("[data-cx-region='conversation']")) continue;
          if (node.closest && node.closest(".cx-pet-perch, [data-composer-card], [data-composer-seat]")) continue;
          const text = labelOf(node);
          if (percentLabel.test(text)) continue;
          if (contextMarker(String(node.textContent || "")) >= 1 && strongContext.test(text)) {
            return { node, selector: `context-entry:${selector}`, rect: node.getBoundingClientRect() };
          }
        }
      }
      return null;
    };
    const openContextEntry = findOpenContextEntry();
    if (openContextEntry) {
      return result(true, "context-entry", openContextEntry.selector, openContextEntry.rect);
    }

    const semanticContext = findContextPageSurface();
    if (semanticContext) {
      return result(true, "context-page", semanticContext.selector, semanticContext.rect);
    }

    const conversation = queryControl(doc, "chat.conversation");
    const conversationRect = conversation ? conversation.getBoundingClientRect() : null;
    const conversationVisible = Boolean(conversationRect && isVisibleRect(win, conversationRect));
    const composer = findVisibleComposer(doc, win);
    const composerVisible = Boolean(composer);

    const targetRect = composer?.rect || conversationRect;
    let hit = null;
    if (targetRect && typeof doc.elementFromPoint === "function") {
      const cx = targetRect.left + targetRect.width / 2;
      const cy = targetRect.top + targetRect.height / 2;
      if (cx >= 0 && cy >= 0 && cx <= viewportWidth && cy <= viewportHeight) {
        hit = doc.elementFromPoint(cx, cy);
      }
    }
    const hitInsideChat = Boolean(
      hit && typeof hit.closest === "function" &&
      hit.closest("[data-cx-region='conversation'], [data-composer-seat], [data-composer-card]")
    );
    const surfaceOnTop = (node) => {
      if (!hit) return false;
      if (!(node === hit || (typeof node.contains === "function" && node.contains(hit)))) return false;
      // A shell that merely wraps the chat is not "on top" of it.
      return !hitInsideChat;
    };

    // Pet target region (same geometry as the perch): composer top-right.
    const cardRect = composer?.rect || conversationRect;
    const narrow = viewportWidth <= 768;
    const perchW = narrow ? 56 : 110;
    const perchH = narrow ? 48 : 76;
    const rightPad = narrow ? 6 : 10;
    let petHit = null;
    let petBand = null;
    if (cardRect && typeof doc.elementFromPoint === "function") {
      const petX = Math.max(1, Math.min(viewportWidth - 1, cardRect.right - rightPad - perchW / 2));
      const petY = Math.max(1, Math.min(viewportHeight - 1, cardRect.top - perchH / 2));
      petHit = doc.elementFromPoint(petX, petY);
      petBand = {
        left: cardRect.right - rightPad - perchW,
        top: cardRect.top - perchH,
        right: cardRect.right - rightPad,
        bottom: cardRect.top,
      };
    }
    const contextPaneFor = (node) => {
      if (!node) return null;
      // [data-ch-context-host] alone is only an a11y/embed wrapper and often
      // contains the whole chat; only a real .ch-context panel counts.
      if (typeof node.matches === "function" && node.matches(".ch-context")) return node;
      const panel = typeof node.querySelector === "function"
        ? node.querySelector(".ch-context")
        : null;
      if (panel) return panel;
      if (typeof node.matches === "function" && node.matches("[data-context-insights]")) return node;
      return null;
    };
    const isVisiblePane = (node) => {
      if (!node) return false;
      const rect = node.getBoundingClientRect();
      if (rect.width < 40 || rect.height < 40 || !isVisibleRect(win, rect)) return false;
      const style = win.getComputedStyle(node);
      return style.display !== "none" && style.visibility !== "hidden" && Number(style.opacity || "1") > 0.05;
    };
    const contextCoversPet = (node) => {
      if (surfaceOnTop(node)) return true;
      const pane = contextPaneFor(node);
      if (!pane || !isVisiblePane(pane)) return false;
      if (petHit && typeof pane.contains === "function" && pane.contains(petHit)) {
        if (!(petHit.closest && petHit.closest("[data-composer-card], [data-composer-seat]"))) return true;
      }
      if (petBand) {
        const paneRect = pane.getBoundingClientRect();
        const overlapsPet = paneRect.left < petBand.right && paneRect.right > petBand.left &&
          paneRect.top < petBand.bottom && paneRect.bottom > petBand.top;
        const coversUpper = conversationRect
          ? paneRect.height > conversationRect.height * 0.35 && paneRect.top <= conversationRect.top + 100
          : paneRect.height > viewportHeight * 0.35;
        if (overlapsPet && coversUpper) return true;
      }
      return false;
    };

    const collect = (selectors) => {
      const list = [];
      for (const selector of selectors) {
        for (const node of doc.querySelectorAll(selector)) {
          if (isLargeVisibleSurface(node)) list.push({ node, selector });
        }
      }
      return list;
    };
    const contextSurfaces = collect(controlSelectors("page.context"));
    const surfaces = collect([
      ...controlSelectors("page.dialog"),
      ...controlSelectors("page.settings"),
      ...controlSelectors("page.shell"),
      ...controlSelectors("page.extension"),
      ...controlSelectors("page.plugins"),
      ...controlSelectors("page.council"),
      ...controlSelectors("page.remote"),
      ...controlSelectors("page.import"),
      ...controlSelectors("page.terminal"),
      ...controlSelectors("page.browser"),
      ...controlSelectors("page.workspaceFiles"),
    ]);

    if (conversationVisible && composerVisible) {
      // Explicit context surfaces hide only when they actually cover the chat;
      // ch-context keeps data-ch-context-surface on the scroll container even
      // when the context panel is not open.
      for (const entry of contextSurfaces) {
        if (contextCoversPet(entry.node)) {
          return result(true, "context-surface", entry.selector, entry.node.getBoundingClientRect());
        }
      }
      for (const entry of surfaces) {
        if (surfaceOnTop(entry.node)) return result(true, "page-on-top", entry.selector, entry.node.getBoundingClientRect());
      }
      return result(false, "chat-visible");
    }

    if (contextSurfaces.length > 0) {
      const entry = contextSurfaces[0];
      return result(true, "context-surface", entry.selector, entry.node.getBoundingClientRect());
    }
    if (surfaces.length > 0) {
      const entry = surfaces[0];
      return result(true, "page-surface", entry.selector, entry.node.getBoundingClientRect());
    }

    const pathname = String(win.location?.pathname || "").toLowerCase();
    if (/(?:^|\/)(context|insights|settings|extensions|plugins|council|remote|import|terminal|browser|workspace-files)(?:\/|$)/.test(pathname)) {
      return result(true, "route", null, null);
    }
    return result(false, "none");
  }

  function isBlockedByHost(doc, win, isBlocked) {
    return isBlockedByHostDetail(doc, win, isBlocked).blocked;
  }

  function createPetCompanion(options = {}) {
    const doc = options.doc || (typeof document !== "undefined" ? document : null);
    const overlayRoot = options.overlayRoot;
    const api = options.api || {};
    if (!doc) throw new Error("ClaudeUiPetHost.createPetCompanion requires options.doc.");
    if (!overlayRoot) throw new Error("ClaudeUiPetHost.createPetCompanion requires options.overlayRoot.");
    const win = doc.defaultView || globalThis;
    const perch = doc.createElement("div");
    perch.className = "cx-pet-perch";
    perch.setAttribute("data-hidden", "true");
    perch.setAttribute("aria-hidden", "true");

    let settings = readSettings(options.getSettings);
    let locale = getLocale(doc, options.getLocale);
    let destroyed = false;
    let blocked = false;
    let blockedDetail = { blocked: false, reason: "init", selector: null, rect: null };
    let lastComposer = null;
    let typingUntil = 0;
    let lastActivityAt = Date.now();
    let prevRunning = false;
    let happyUntil = 0;
    let treeInfo = scanTree(null);
    let dragOffsetX = 0;
    let dragOffsetY = 0;
    let dragBaseX = 0;
    let dragBaseY = 0;
    let quipIndex = 0;
    let scheduleTimer = null;
    let lastRefreshAt = 0;
    let storageUnsubscribe = null;
    let stopTreeWatch = null;
    let observer = null;
    let tickTimer = null;
    let resizeObserver = null;
    let observedComposerCard = null;
    let observedComposerSeat = null;
    let appliedLeft = null;
    let leftCandidate = null;
    let leftCandidateSince = 0;
    let lastSeatLayout = "";
    let draggingX = false;
    let layoutMoving = false;
    let layoutStableSince = 0;
    let layoutRaf = 0;

    const X_HYSTERESIS_MS = 320;
    const LAYOUT_STABLE_MS = 150;

    const resolveAssetUrl = typeof options.resolveAssetUrl === "function"
      ? options.resolveAssetUrl
      : typeof api?.assets?.readDataUrl === "function"
        ? (rel) => api.assets.readDataUrl(rel)
        : (typeof api?.assets?.url === "function" ? (rel) => api.assets.url(rel) : null);

    const pet = createAnimatedPet({
      doc,
      mascot: settings.mascot,
      mascotStyle: settings.mascotStyle,
      resolveAssetUrl,
      state: "idle",
      locale,
      chatter: settings.mascotChatter,
      reduceMotion: settings.reduceMotion,
      visible: false,
      tickleWindowMs: 1500,
      onClick: (_event, side) => {
        lastActivityAt = Date.now();
        const quip = pickText(QUIPS[quipIndex % QUIPS.length], locale);
        quipIndex += 1;
        pet.poke(quip, side);
      },
      onDragStart: () => {
        dragBaseX = dragOffsetX;
        dragBaseY = dragOffsetY;
        draggingX = true;
        perch.setAttribute("data-dragging", "true");
        perch.style.transition = "none";
      },
      onDragMove: (dx, dy) => {
        dragOffsetX = Math.max(-480, Math.min(480, dragBaseX + dx));
        dragOffsetY = Math.max(-420, Math.min(260, dragBaseY + dy));
        updatePlacement();
      },
      onDragEnd: () => {
        draggingX = false;
        perch.removeAttribute("data-dragging");
        perch.style.transition = "";
      },
      onDoubleClick: () => {
        dragOffsetX = 0;
        dragOffsetY = 0;
        appliedLeft = null;
        leftCandidate = null;
        updatePlacement();
        pet.flashBubble(locale.toLowerCase().startsWith("zh") ? "已归位！" : "Back to perch!", 1800);
      },
    });

    perch.appendChild(pet.el);
    overlayRoot.appendChild(perch);

    function applySettings(nextSettings) {
      settings = normalizeSettings(nextSettings);
      locale = getLocale(doc, options.getLocale);
      const dark = isDarkTheme(doc, win);
      perch.setAttribute("data-theme", dark ? "dark" : "light");
      perch.setAttribute("data-reduce-motion", String(settings.reduceMotion));
      perch.style.setProperty("--cx-pet-accent", "#D97757");
      perch.style.setProperty("--cx-pet-ink", dark ? "#FDFDFD" : "#141413");
      perch.style.setProperty("--cx-pet-muted", dark ? "#A9A29F" : "#91888B");
      perch.style.setProperty("--cx-pet-surface", dark ? "rgba(38, 38, 37, 0.96)" : "rgba(255, 255, 255, 0.96)");
      perch.style.setProperty(
        "--cx-pet-border",
        dark ? "rgba(253, 253, 253, 0.16)" : "rgba(20, 20, 19, 0.14)"
      );
      pet.update({
        mascot: settings.mascot,
        mascotStyle: settings.mascotStyle,
        chatter: settings.mascotChatter,
        reduceMotion: settings.reduceMotion,
        locale,
        theme: dark ? "dark" : "light",
        accent: "#D97757",
        ink: dark ? "#FDFDFD" : "#141413",
        muted: dark ? "#A9A29F" : "#91888B",
        surface: dark ? "rgba(38, 38, 37, 0.96)" : "rgba(255, 255, 255, 0.96)",
        border: dark ? "rgba(253, 253, 253, 0.16)" : "rgba(20, 20, 19, 0.14)",
      });
    }

    function calculateState() {
      const now = Date.now();
      let custom = {};
      try {
        if (typeof options.detectState === "function") custom = options.detectState(doc) || {};
      } catch {
        custom = {};
      }
      const domInfo = collectDomState(doc, win);
      const running = Boolean(custom.running || treeInfo.running || domInfo.running);
      if (running && !prevRunning) lastActivityAt = now;
      if (!running && prevRunning) {
        happyUntil = now + 3800;
        lastActivityAt = now;
      }
      prevRunning = running;

      let state = "idle";
      if (VALID_STATES.has(custom.state)) state = custom.state;
      else if (custom.error || treeInfo.error || domInfo.error) state = "error";
      else if (custom.approval || treeInfo.approval || domInfo.approval) state = "notification";
      else if (custom.compacting || treeInfo.compacting || domInfo.compacting) state = "compacting";
      else if (custom.building || treeInfo.building || domInfo.building) state = "building";
      else if (custom.conducting || treeInfo.conducting || domInfo.conducting) state = "conducting";
      else if (running) state = "thinking";
      else if (now < happyUntil) state = "happy";
      else if (now < typingUntil) state = "typing";
      else if (now - lastActivityAt > 75000) state = "sleeping";
      return state;
    }

    function viewport() {
      return {
        width: Number(win.visualViewport?.width || win.innerWidth || doc.documentElement?.clientWidth || 1024),
        height: Number(win.visualViewport?.height || win.innerHeight || doc.documentElement?.clientHeight || 768),
      };
    }

    function isNarrow() {
      return viewport().width <= 768 || doc.documentElement?.hasAttribute("data-cx-pet-narrow");
    }

    // Composer adornments sit above the card and define the real "composer top":
    // queued-message dock ([data-queue-dock]), #/@ trigger menu
    // ([data-trigger-menu], role=listbox/menu), top bar, attachments, status/usage.
    const COMPOSER_ADORNMENT_SELECTORS = [
      ...controlSelectors("composer.queueDock"),
      ...controlSelectors("trigger.menu"),
      ...controlSelectors("composer.topBar"),
      ...controlSelectors("composer.status"),
      ...controlSelectors("composer.usage"),
      ...controlSelectors("composer.attachments"),
      ...controlSelectors("composer.popover"),
      ...controlSelectors("composer.portal"),
      ...controlSelectors("trigger.listbox"),
    ];

    const COMPOSER_BLOCKER_SELECTORS = [
      "button",
      "[role='button']",
      "[tabindex='0']",
      "[role='status']",
      "[aria-live]",
      "[data-status]",
      ...controlSelectors("scroll.bottom"),
      ...controlSelectors("scroll.top"),
      "[data-chat-status]",
      ...controlSelectors("composer.queueDock"),
      ...controlSelectors("trigger.menu"),
      ...COMPOSER_ADORNMENT_SELECTORS,
    ];

    function composerCardElement() {
      if (!lastComposer || !lastComposer.el) return null;
      const el = lastComposer.el;
      if (matchesControl(el, "composer.card")) return el;
      const card = typeof el.querySelector === "function" ? queryControl(el, "composer.card") : null;
      if (card) return card;
      const closest = closestControl(el, "composer.card");
      return closest || el;
    }

    // Real chat content lives inside [data-conversation-scroll] / [data-chat-flow] /
    // [data-chat-turn] / [data-turn-changes]; the composer seat is its sibling.
    // Never treat a message card (e.g. "已编辑 N 个文件") as composer adornment.
    const CHAT_CONTENT_SELECTOR = [
      "[data-chat-turn]",
      "[data-chat-flow]",
      "[data-turn-changes]",
      "[data-message-author-role]",
      "[data-conversation-region='messages']",
      "[data-conversation-scroll]",
    ].join(",");

    // 0.32.1 chat plugin renders the turn-changes card as
    // <section data-turn-changes=... class=<hash>_card> with "N 个文件已更改"
    // / "查看变更" children. The attribute can be absent for some aggregated
    // cards, so keep class/text fallbacks too.
    const FILE_CHANGE_SELECTOR = [
      "[data-turn-changes]",
      "[data-file-changes]",
      "[data-file-change]",
      "[class*='turnChanges']",
      "[class*='fileChange']",
      "[class*='changesCard']",
      "[class*='file-changes']",
      "[class*='turn-changes']",
    ].join(",");
    const FILE_CHANGE_TEXT = /个文件已更改|文件已更改|已编辑\s*\d+\s*个文件|查看变更|收起变更|files\s+changed|edited\s+\d+\s+files|view\s+changes/i;

    function isFileChangeNode(node, includeText) {
      if (!node) return false;
      if (typeof node.closest === "function" && node.closest(FILE_CHANGE_SELECTOR)) return true;
      const className = typeof node.className === "string" ? node.className : "";
      const dataMark = typeof node.getAttribute === "function"
        ? `${node.getAttribute("data-testid") || ""} ${node.getAttribute("data-slot") || ""}`
        : "";
      if (/(?:turnChanges|fileChange|changesCard|file-changes|turn-changes|file_change)/i.test(`${className} ${dataMark}`)) return true;
      if (includeText) return FILE_CHANGE_TEXT.test(String(node.textContent || ""));
      return false;
    }

    function isChatContentNode(node) {
      if (!node || typeof node.closest !== "function") return false;
      // File-change cards / message content are chat, even if the host portals
      // them inside the composer seat (real 0.31/0.32 "3 个文件已更改" layout).
      if (isFileChangeNode(node, false)) return true;
      if (node.closest("[data-turn-changes], [data-chat-flow], [data-chat-turn], [data-message-author-role], [data-conversation-region='messages']")) return true;
      if (node.closest("[data-composer-seat], [data-composer-card]") || closestControl(node, "composer.seat") || closestControl(node, "composer.root")) return false;
      return Boolean(node.closest(CHAT_CONTENT_SELECTOR));
    }

    function isCompactComposerSeat(seat, card) {
      if (!seat) return false;
      const seatRect = seat.getBoundingClientRect();
      const cardRect = card.getBoundingClientRect();
      // A real composer seat is roughly the card + its rails; if it swallowed the
      // message list, fall back to the card's direct parent.
      if (seatRect.height > cardRect.height + 300) return false;
      if (seat.querySelector("[data-chat-turn], [data-chat-flow], [data-message-author-role]")) {
        return false;
      }
      return true;
    }

    function composerSeatElement(card) {
      if (!card) return null;
      const candidates = [];
      const closest = closestControl(card, "composer.seat");
      if (closest) candidates.push(closest);
      if (card.parentElement) candidates.push(card.parentElement);
      const root = closestControl(card, "composer.root");
      if (root) candidates.push(root);
      for (const candidate of candidates) {
        if (isCompactComposerSeat(candidate, card)) return candidate;
      }
      const parent = card.parentElement;
      if (!parent || parent === doc.body || parent === doc.documentElement) return null;
      return parent;
    }

    function isVisibleAnchor(node) {
      if (!node || !node.isConnected) return false;
      if (typeof node.closest === "function" &&
          node.closest(".cx-pet-perch, .cx-pet-overlay-root, [data-cx-claude-ui-pet-overlay], [hidden]")) {
        return false;
      }
      const rect = node.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return false;
      const style = win.getComputedStyle(node);
      return style.display !== "none" &&
        style.visibility !== "hidden" &&
        Number(style.opacity || "1") > 0.05;
    }

    function isPlacementBlocker(node, rect) {
      if (!node || typeof node.matches !== "function") return false;
      if (node.matches(COMPOSER_BLOCKER_SELECTORS.join(","))) return true;
      const names = typeof node.getAttributeNames === "function" ? node.getAttributeNames() : [];
      for (const name of names) {
        if (name.indexOf("data-composer-") === 0) return true;
        if (name.indexOf("data-scroll-") === 0) return true;
      }
      if (rect.height <= 8) return false;
      const style = win.getComputedStyle(node);
      return style.cursor === "pointer";
    }

    // Small icon-only controls (scroll-to-bottom, mic, status dots) often have no
    // button role. Only the composer seat and explicit composer portals are scanned.
    function isSmallIconBlocker(node, rect, cardRect) {
      if (!node || rect.width > 48 || rect.height > 48 || rect.width < 12 || rect.height < 12) return false;
      if (rect.top < cardRect.top - 200) return false;
      if (node.matches?.("img, svg") || node.querySelector?.("img, svg")) return true;
      return node.matches?.("[aria-label], [title], [role='button'], [role='status']");
    }

    // "回到底部" / scroll-to-bottom is a transient chat affordance, not a
    // composer control. It must never move the pet horizontally.
    function isTransientScrollControl(node) {
      if (!node || typeof node.getAttribute !== "function") return false;
      if (matchesControl(node, "scroll.bottom") || matchesControl(node, "scroll.top")) return true;
      const label = [
        node.getAttribute("aria-label"),
        node.getAttribute("title"),
        node.getAttribute("data-status"),
        node.className,
        node.id,
      ].filter(Boolean).join(" ");
      if (/回到底部|回到最新|滚动到底部|scroll\s*(?:to\s*)?(?:the\s*)?bottom|scroll[-_ ]?bottom|jump\s*to\s*(?:the\s*)?bottom/iu.test(label)) {
        return true;
      }
      return Boolean(
        node.querySelector?.(
          '[aria-label*="回到底部"], [title*="回到底部"], [aria-label*="scroll to bottom" i], [title*="scroll to bottom" i]'
        )
      );
    }

    // Visible adornments attached directly above the composer card. Explicit
    // portals (queue dock / trigger menu) may be tall, so the attachment test is
    // on rect.bottom; message cards are excluded by isChatContentNode().
    function collectComposerAdornments(card, cardRect) {
      const adornments = [];
      const seen = new Set();

      const consider = (node) => {
        if (!node || node === card || seen.has(node)) return;
        if (isChatContentNode(node)) return;
        if (isFileChangeNode(node, true)) return;
        // A full-width wrapper around a file-change card is chat content too;
        // never use its container rect as an anchor.
        if (typeof node.querySelector === "function" && node.querySelector("[data-turn-changes], [data-chat-turn], [data-chat-flow]")) return;
        if (typeof node.contains === "function" && node.contains(card)) return;
        if (!isVisibleAnchor(node)) return;
        const rect = node.getBoundingClientRect();
        if (rect.height < 6 || rect.height > 1200 || rect.width < 40) return;
        // Must sit directly above the card (allow the queue dock's overlap).
        if (rect.bottom > cardRect.top + 4) return;
        if (rect.bottom < cardRect.top - 200) return;
        if (rect.right <= cardRect.left + 8 || rect.left >= cardRect.right - 8) return;
        seen.add(node);
        adornments.push({ node, rect });
      };

      for (const node of doc.querySelectorAll(COMPOSER_ADORNMENT_SELECTORS.join(","))) consider(node);

      // Unknown rails/strips: only the seat's direct children and one level in.
      const seat = composerSeatElement(card);
      if (seat) {
        for (const child of seat.children) {
          const rect = child.getBoundingClientRect();
          if (rect.width < Math.max(120, cardRect.width * 0.35)) continue;
          consider(child);
          for (const grandchild of child.children) {
            const grandRect = grandchild.getBoundingClientRect();
            if (grandRect.width < Math.max(120, cardRect.width * 0.35)) continue;
            consider(grandchild);
          }
        }
      }
      return adornments;
    }

    function collectComposerBlockers(card) {
      const cardRect = card.getBoundingClientRect();
      const blockers = [];
      const seen = new Set();

      const consider = (node, kind) => {
        if (!node || node === card || seen.has(node)) return;
        if (kind !== "chat" && isChatContentNode(node)) return;
        // Do not let a full-width file-change wrapper become a blocker; only
        // its visible left chip could matter, and that chip is chat content.
        if (kind !== "chat" && typeof node.querySelector === "function" &&
            node.querySelector("[data-turn-changes], [data-chat-turn], [data-chat-flow]")) return;
        if (isTransientScrollControl(node)) return;
        if (typeof node.contains === "function" && node.contains(card)) return;
        const rect = node.getBoundingClientRect();
        if (rect.top > cardRect.top + 4) return;
        if (rect.top < cardRect.top - 200) return;
        if (rect.right <= cardRect.left + 8 || rect.left >= cardRect.right) return;
        if (!isVisibleAnchor(node)) return;
        if (!isPlacementBlocker(node, rect) && !isSmallIconBlocker(node, rect, cardRect)) return;
        if (isFileChangeNode(node, true)) return;
        seen.add(node);
        blockers.push({ node, rect, kind });
      };

      const seat = composerSeatElement(card);
      const root = seat || (card.parentElement && card.parentElement !== doc.body ? card.parentElement : null);
      if (root) {
        for (const node of root.querySelectorAll("*")) consider(node, "composer");
      }
      if (card) {
        for (const node of card.querySelectorAll("*")) consider(node, "composer");
      }

      // Explicit composer portals (queue dock, #/@ menu, floating menu).
      const portalSelectors = [
        ...controlSelectors("composer.queueDock"),
        ...controlSelectors("trigger.menu"),
        ...controlSelectors("composer.portal"),
      ];
      for (const selector of portalSelectors) {
        for (const portal of doc.querySelectorAll(selector)) {
          if (isChatContentNode(portal)) continue;
          if (isFileChangeNode(portal, true)) continue;
          const rect = portal.getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0) continue;
          if (rect.bottom > cardRect.top + 8 || rect.bottom < cardRect.top - 200) continue;
          for (const node of [portal, ...portal.querySelectorAll("*")]) consider(node, "composer");
        }
      }

      return blockers;
    }

    function findShiftedLeft(blockers, baseLeft, perchW, minLeft, maxRight) {
      let left = Math.min(baseLeft, maxRight - perchW);
      let guard = 0;
      while (left >= minLeft && left + perchW <= maxRight && guard < 512) {
        let conflict = false;
        for (const blocker of blockers) {
          const rect = blocker.rect;
          if (left + perchW > rect.left - 6 && left < rect.right + 6) {
            conflict = true;
            break;
          }
        }
        if (!conflict) return left;
        left -= 4;
        guard += 1;
      }
      return null;
    }

    function syncComposerObserver() {
      if (typeof win.ResizeObserver !== "function") return;
      if (!resizeObserver) {
        resizeObserver = new win.ResizeObserver(() => scheduleRefresh(40));
      }
      const card = lastComposer ? composerCardElement() : null;
      const seat = card ? composerSeatElement(card) : null;
      if (observedComposerCard !== card) {
        if (observedComposerCard) {
          try {
            resizeObserver.unobserve(observedComposerCard);
          } catch {
            // ignore
          }
        }
        observedComposerCard = card;
        if (card) {
          try {
            resizeObserver.observe(card);
          } catch {
            // ignore
          }
        }
      }
      if (observedComposerSeat !== seat) {
        if (observedComposerSeat) {
          try {
            resizeObserver.unobserve(observedComposerSeat);
          } catch {
            // ignore
          }
        }
        observedComposerSeat = seat;
        if (seat) {
          try {
            resizeObserver.observe(seat);
          } catch {
            // ignore
          }
        }
      }
    }

    function updatePlacement() {
      if (destroyed || !lastComposer) return false;
      const card = composerCardElement();
      if (!card) return false;
      const cardRect = card.getBoundingClientRect();
      const size = viewport();
      const narrow = isNarrow();
      const perchW = perch.offsetWidth || (narrow ? 56 : 110);
      const perchH = perch.offsetHeight || (narrow ? 48 : 84);
      const rightPad = narrow ? 6 : 10;
      const minLeft = Math.max(8, cardRect.left + 8);
      const maxRight = Math.max(minLeft + perchW, size.width - 8);
      const baseLeft = Math.min(
        Math.max(minLeft, cardRect.right - perchW - rightPad),
        Math.max(minLeft, size.width - perchW - 8),
      );
      let left = Math.min(Math.max(minLeft, baseLeft + dragOffsetX), Math.max(minLeft, size.width - perchW - 8));

      // Anchor on the topmost visible composer adornment: queue dock,
      // #/@ menu, top bar, status/usage/attachment rails or popover.
      const adornments = collectComposerAdornments(card, cardRect);
      let anchorTop = cardRect.top;
      for (const adornment of adornments) {
        if (adornment.rect.top < anchorTop) anchorTop = adornment.rect.top;
      }

      const blockers = collectComposerBlockers(card);
      let petTop = anchorTop - perchH - 1;
      let petBottom = anchorTop - 1;

      for (let pass = 0; pass < 3; pass += 1) {
        const bandBlockers = blockers.filter((blocker) => (
          blocker.rect.bottom > petTop + 2 && blocker.rect.top < petBottom - 2
        ));
        const conflicts = bandBlockers.filter((blocker) => (
          blocker.rect.right > left + 2 && blocker.rect.left < left + perchW - 2
        ));
        if (conflicts.length === 0) break;

        // Prefer sliding left along the same line. Only composer-owned blockers
        // may raise the perch; chat content is never an anchor, so when it blocks
        // every horizontal slot we hide instead of jumping into the message card.
        const shifted = findShiftedLeft(bandBlockers, left, perchW, minLeft, maxRight);
        if (shifted !== null) {
          left = shifted;
          break;
        }
        const composerConflicts = conflicts.filter((blocker) => blocker.kind !== "chat");
        if (composerConflicts.length === 0) return false;
        const raisedTop = Math.min(anchorTop, ...composerConflicts.map((blocker) => blocker.rect.top));
        if (!(raisedTop < anchorTop)) return false;
        anchorTop = raisedTop;
        petTop = anchorTop - perchH - 1;
        petBottom = anchorTop - 1;
      }

      // Horizontal stability: follow the live composer layout while it is
      // moving (transition:none + rAF), then restore transition and use the
      // blocker hysteresis once the geometry is stable.
      const seat = composerSeatElement(card);
      const seatRect = seat ? seat.getBoundingClientRect() : cardRect;
      const layoutSignature = [
        Math.round(cardRect.left),
        Math.round(cardRect.right),
        Math.round(cardRect.width),
        Math.round(seatRect.width),
        Math.round(size.width),
        Math.round(perchW),
      ].join("|");
      const now = Date.now();
      if (layoutSignature !== lastSeatLayout) {
        lastSeatLayout = layoutSignature;
        layoutStableSince = now;
        appliedLeft = null;
        leftCandidate = null;
        if (!layoutMoving) {
          layoutMoving = true;
          perch.setAttribute("data-layout-moving", "true");
        }
      } else if (layoutMoving && now - layoutStableSince >= LAYOUT_STABLE_MS) {
        layoutMoving = false;
        perch.removeAttribute("data-layout-moving");
      }

      if (layoutMoving) {
        appliedLeft = left;
        leftCandidate = null;
      } else if (draggingX || appliedLeft === null) {
        appliedLeft = left;
        leftCandidate = null;
      } else if (Math.abs(left - appliedLeft) < 0.5) {
        leftCandidate = null;
      } else {
        if (leftCandidate === null || Math.abs(leftCandidate - left) > 0.5) {
          leftCandidate = left;
          leftCandidateSince = now;
        }
        if (now - leftCandidateSince >= X_HYSTERESIS_MS) {
          appliedLeft = left;
          leftCandidate = null;
        } else {
          // Re-evaluate when the hysteresis window closes (ticks are 1s apart).
          scheduleRefresh(X_HYSTERESIS_MS - (now - leftCandidateSince) + 30);
        }
      }
      left = appliedLeft;

      const baseTop = anchorTop - perchH - 1;
      if (baseTop < 8) {
        if (layoutMoving) {
          layoutMoving = false;
          perch.removeAttribute("data-layout-moving");
        }
        return false;
      }
      const maxTop = Math.max(8, anchorTop - perchH - 1);
      const top = Math.min(
        Math.max(8, baseTop + dragOffsetY),
        maxTop,
        Math.max(8, size.height - perchH - 8),
      );
      perch.style.setProperty("--cx-pet-x", `${Math.round(left)}px`);
      perch.style.setProperty("--cx-pet-y", `${Math.round(top)}px`);
      if (layoutMoving) scheduleLayoutFrame();
      return true;
    }

    function scheduleLayoutFrame() {
      if (destroyed || layoutRaf || !layoutMoving) return;
      const raf = typeof win.requestAnimationFrame === "function"
        ? win.requestAnimationFrame.bind(win)
        : (callback) => win.setTimeout(callback, 16);
      layoutRaf = raf(() => {
        layoutRaf = 0;
        if (!destroyed && layoutMoving) updatePlacement();
      });
    }

    function updateFrame() {
      if (destroyed) return;
      if (typeof options.getSettings === "function") {
        applySettings(readSettings(options.getSettings()));
      } else {
        applySettings(settings);
      }
      const narrow = isNarrow();
      blockedDetail = isBlockedByHostDetail(doc, win, options.isBlocked);
      blocked = blockedDetail.blocked;
      lastComposer = blocked ? null : findVisibleComposer(doc, win);
      syncComposerObserver();
      const state = calculateState();
      const shouldShow = settings.mascot !== "off" && !blocked && Boolean(lastComposer);

      pet.update({
        state,
        locale,
        size: narrow ? "sm" : "md",
        visible: shouldShow,
        chatter: settings.mascotChatter,
        reduceMotion: settings.reduceMotion,
      });
      perch.setAttribute("data-state", state);
      perch.setAttribute("data-narrow", String(narrow));

      let visible = shouldShow;
      if (shouldShow) visible = updatePlacement();
      if (!visible && shouldShow) {
        pet.update({ visible: false });
      }
      perch.setAttribute("data-hidden", visible ? "false" : "true");
      perch.setAttribute("aria-hidden", visible ? "false" : "true");
    }

    function refresh() {
      if (destroyed) return;
      lastRefreshAt = Date.now();
      updateFrame();
    }

    function scheduleRefresh(delay = 0) {
      if (destroyed || scheduleTimer) return;
      const elapsed = Date.now() - lastRefreshAt;
      const wait = Math.max(delay, elapsed < 90 ? 90 - elapsed : 0);
      scheduleTimer = win.setTimeout(() => {
        scheduleTimer = null;
        refresh();
      }, wait);
    }

    const onInputOrKey = (event) => {
      lastActivityAt = Date.now();
      const target = event.target;
      const isComposerTarget = Boolean(
        target
        && typeof target.closest === "function"
        && (
          target.matches?.("textarea, input, [contenteditable='true']")
          || closestControl(target, "composer.card")
          || closestControl(target, "composer.seat")
        )
      );
      if (isComposerTarget) {
        typingUntil = Date.now() + 1800;
        scheduleRefresh();
      }
    };

    const onViewportChange = () => scheduleRefresh();
    const onScroll = () => scheduleRefresh(20);
    const onVisibilityChange = () => {
      if (!doc.hidden) scheduleRefresh();
    };

    doc.addEventListener("input", onInputOrKey, true);
    doc.addEventListener("keydown", onInputOrKey, true);
    doc.addEventListener("visibilitychange", onVisibilityChange);
    doc.addEventListener("scroll", onScroll, { capture: true, passive: true });
    win.addEventListener("resize", onViewportChange, { passive: true });
    win.addEventListener("popstate", onViewportChange);
    win.addEventListener("hashchange", onViewportChange);
    win.visualViewport?.addEventListener("resize", onViewportChange, { passive: true });
    win.visualViewport?.addEventListener("scroll", onScroll, { passive: true });

    const MutationObserverCtor = win.MutationObserver || globalThis.MutationObserver;
    if (MutationObserverCtor && doc.body) {
      observer = new MutationObserverCtor((records) => {
        if (doc.hidden) return;
        const external = records.some((record) => !perch.contains(record.target));
        if (external) scheduleRefresh(60);
      });
      observer.observe(doc.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: [
          "class",
          "style",
          "hidden",
          "aria-hidden",
          "aria-expanded",
          "data-theme",
          "data-ds-dark-theme",
          "data-state",
          "data-chat-running",
          "data-approval-key",
          "data-question-key",
          "data-compacting",
          "data-status",
          "data-scroll-top",
          "data-scroll-bottom",
          "data-chat-status",
          "data-queue-dock",
          "data-trigger-menu",
          "data-command-menu-open",
          "data-overflow-below",
        ],
      });
    }

    tickTimer = win.setInterval(() => {
      if (!destroyed && !doc.hidden) refresh();
    }, 1000);

    if (typeof api?.threads?.watchTree === "function") {
      try {
        const stop = api.threads.watchTree((snapshot) => {
          if (destroyed) return;
          treeInfo = scanTree(snapshot);
          scheduleRefresh();
        });
        if (typeof stop === "function") stopTreeWatch = stop;
      } catch {
        treeInfo = scanTree(null);
      }
    }

    if (options.manageStorage !== false && typeof api?.storage?.get === "function") {
      Promise.resolve(api.storage.get())
        .then((stored) => {
          if (!destroyed && stored && typeof stored === "object") {
            settings = normalizeSettings(stored);
            refresh();
          }
        })
        .catch(() => {});
    }

    if (options.manageStorage !== false && typeof api?.storage?.onChange === "function") {
      try {
        const unsubscribe = api.storage.onChange((next) => {
          if (destroyed) return;
          settings = normalizeSettings(next);
          refresh();
        });
        if (typeof unsubscribe === "function") storageUnsubscribe = unsubscribe;
      } catch {
        storageUnsubscribe = null;
      }
    }

    applySettings(settings);
    refresh();

    function getDiagnostics() {
      const rect = perch.getBoundingClientRect();
      const style = win.getComputedStyle(perch);
      let composerInfo = { found: Boolean(lastComposer) };
      if (lastComposer) {
        const composerRect = lastComposer.rect;
        composerInfo = {
          found: true,
          selector: lastComposer.selector || null,
          text: String(lastComposer.el?.textContent || "").replace(/\s+/g, " ").trim().slice(0, 120),
          rect: {
            left: Math.round(composerRect.left),
            top: Math.round(composerRect.top),
            width: Math.round(composerRect.width),
            height: Math.round(composerRect.height),
          },
        };
      }
      return {
        destroyed,
        settings: {
          mascot: settings.mascot,
          mascotStyle: settings.mascotStyle,
          mascotChatter: settings.mascotChatter,
          reduceMotion: settings.reduceMotion,
        },
        petCreated: Boolean(pet && pet.el),
        overlay: {
          connected: Boolean(overlayRoot?.isConnected),
          parent: overlayRoot?.parentElement?.tagName || null,
          mount: overlayRoot?.getAttribute?.("data-cx-overlay-mount") || null,
        },
        perch: {
          exists: perch.isConnected,
          hidden: perch.getAttribute("data-hidden"),
          visibility: style.visibility,
          opacity: style.opacity,
          display: style.display,
          rect: {
            left: Math.round(rect.left),
            top: Math.round(rect.top),
            width: Math.round(rect.width),
            height: Math.round(rect.height),
          },
        },
        composer: composerInfo,
        blocked: blockedDetail,
      };
    }

    return {
      perch,
      refresh,
      getDiagnostics,
      destroy() {
        if (destroyed) return;
        destroyed = true;
        if (scheduleTimer) win.clearTimeout(scheduleTimer);
        scheduleTimer = null;
        if (layoutRaf) {
          if (typeof win.cancelAnimationFrame === "function") win.cancelAnimationFrame(layoutRaf);
          else win.clearTimeout(layoutRaf);
          layoutRaf = 0;
        }
        layoutMoving = false;
        if (tickTimer) win.clearInterval(tickTimer);
        tickTimer = null;
        observer?.disconnect();
        observer = null;
        resizeObserver?.disconnect();
        resizeObserver = null;
        observedComposerCard = null;
        observedComposerSeat = null;
        if (typeof storageUnsubscribe === "function") storageUnsubscribe();
        if (typeof stopTreeWatch === "function") stopTreeWatch();
        storageUnsubscribe = null;
        stopTreeWatch = null;
        doc.removeEventListener("input", onInputOrKey, true);
        doc.removeEventListener("keydown", onInputOrKey, true);
        doc.removeEventListener("visibilitychange", onVisibilityChange);
        doc.removeEventListener("scroll", onScroll, true);
        win.removeEventListener("resize", onViewportChange);
        win.removeEventListener("popstate", onViewportChange);
        win.removeEventListener("hashchange", onViewportChange);
        win.visualViewport?.removeEventListener("resize", onViewportChange);
        win.visualViewport?.removeEventListener("scroll", onScroll);
        pet.destroy();
        perch.remove();
      },
    };
  }

export {
  PET_HOST_CSS,
  createPetCompanion,
};
