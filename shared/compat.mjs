/*
 * Claude UI — CodexHost control compatibility registry (ESM).
 *
 * CodexHost ships fast; host controls are renamed, re-slotted or replaced by
 * hash classes between releases. Every host selector used by the web surface
 * lives here instead of being scattered across pet-host / brand / index.mjs.
 *
 * Each control has:
 *   primary    — the current, most specific selector
 *   fallbacks  — older / alternative selectors tried in order
 *   semantic   — aria-label / title / role / text fallback
 *   notes      — what the control is and when a miss is acceptable
 *
 * Release checklist when CodexHost renames a hash class:
 *   1. update HASH_CLASSES (one place), then the control entries that use it;
 *   2. run `node scripts/probe-controls.mjs --url <local app>` and confirm the
 *      control is found (matchedBy=primary) and no new unknown controls appear;
 *   3. `node 验证-1.6.23/run.mjs` keeps the fixture/regression coverage green.
 * Stable data-cx-* marks written by web/index.mjs keep CSS working even when a
 * hash class changes before the registry is updated.
 */

export const COMPAT_VERSION = "1.6.45";

/** Current CodexHost hash classes (the volatile part of the host DOM). */
export const HASH_CLASSES = Object.freeze({
  permissionTrigger: "WCWHla_trigger",
  permissionOptionCopy: "WCWHla_optionCopy",
  permissionDescription: "WCWHla_description",
  badgePlugin: "t-ae3W_badge",
  badgeSettings: "fVGTfq_badge",
  badgeSidebar: "friKcq_badge",
  scrollToBottom: "BZ5KQW_toBottom",
  brandIdentity: "_brandIdentity",
  settingsOptions: "GTjkVG_options",
});

function hash(name) {
  return `.${HASH_CLASSES[name]}`;
}

/**
 * Ordered registry. Keep entries small; `probeAll` returns counts only.
 * primary/fallbacks are CSS selectors. semantic is used only when all
 * selectors miss.
 */
export const HOST_CONTROLS = Object.freeze({
  /* ----------------------------- composer ----------------------------- */
  "composer.card": {
    primary: "[data-composer-card]",
    fallbacks: [
      "[data-codex-composer]",
      "[data-composer-body]",
      "[data-chatgpt-composer]",
      "[data-composer-dock]",
      "[data-composer-input]",
      "[data-cx-pet-demo-composer]",
    ],
    semantic: {
      selector: "textarea, [contenteditable='true'], [role='textbox']",
      roles: ["textbox"],
      attributes: ["aria-label", "title", "placeholder"],
      patterns: ["composer", "message", "输入", "发送消息"],
    },
    notes: "Composer card; the pet anchors above it and the brand never hides it.",
  },
  "composer.seat": {
    primary: "[data-composer-seat]",
    fallbacks: ["[data-composer-dock]", "[data-composer-root]", "[data-codex-composer-root]"],
    semantic: null,
    notes: "Card + rails wrapper; used to find adornments and blockers.",
  },
  "composer.root": {
    primary: "[data-composer-root]",
    fallbacks: ["[data-codex-composer-root]", "[data-composer-dock]"],
    semantic: null,
    notes: "Wider composer root used to scope blocker scans.",
  },
  "composer.input": {
    primary: "[data-composer-input]",
    fallbacks: ["[data-lexical-editor]", "textarea[data-composer-input]", "textarea"],
    semantic: { selector: "[contenteditable='true'][role='textbox'], [role='textbox']", roles: ["textbox"], attributes: ["aria-label"], patterns: ["message", "输入"] },
    notes: "Text input; typing drives the pet's typing state.",
  },
  "composer.placeholder": {
    primary: "[data-composer-placeholder]",
    fallbacks: ["[data-placeholder]"],
    semantic: null,
    notes: "Placeholder text layer used by the composer CSS.",
  },
  "composer.dock": {
    primary: "[data-composer-dock]",
    fallbacks: ["[data-composer-root]"],
    semantic: null,
    notes: "Dock region; fallback candidate for the seat.",
  },
  "composer.topBar": {
    primary: "[data-composer-top-bar]",
    fallbacks: ["[data-composer-topbar]", "[data-composer-header]"],
    semantic: null,
    notes: "Top rail above the card; lifted anchor for the pet.",
  },
  "composer.status": {
    primary: "[data-composer-status]",
    fallbacks: ["[data-composer-state]", "[data-chat-status]"],
    semantic: null,
    notes: "Status/usage rail above the card.",
  },
  "composer.usage": {
    primary: "[data-composer-usage]",
    fallbacks: ["[data-composer-context]", "[data-composer-meter]"],
    semantic: null,
    notes: "Context/usage meter above the card.",
  },
  "composer.attachments": {
    primary: "[data-composer-attachments]",
    fallbacks: ["[data-composer-attachment]", "[data-attachment-card]"],
    semantic: null,
    notes: "Attachment rail; part of the visible composer top.",
  },
  "composer.popover": {
    primary: "[data-composer-popover]",
    fallbacks: ["[data-composer-menu]", "[data-composer-dropdown]"],
    semantic: null,
    notes: "Composer popover/listbox; must not be covered by the pet.",
  },
  "composer.portal": {
    primary: "[data-floating-ui-portal]",
    fallbacks: ["[data-composer-portal]", "[data-portal]"],
    semantic: null,
    notes: "Portal root for floating composer content.",
  },
  "composer.toolbar": {
    primary: "[data-composer-toolbar]",
    fallbacks: ["[data-composer-tools]", "[data-toolbar-scroll]"],
    semantic: null,
    notes: "Bottom toolbar used by composer v2 CSS.",
  },
  "composer.queueDock": {
    primary: "[data-queue-dock]",
    fallbacks: ["[data-composer-queue]", "[data-queue-panel]"],
    semantic: null,
    notes: "Queued-message dock; the pet stands on its top edge.",
  },
  "composer.queueHint": {
    primary: ".composer-queue-hint",
    fallbacks: ["[data-queue-hint]", "[data-composer-queue-hint]"],
    semantic: { selector: "span, div", attributes: ["aria-label", "title"], patterns: ["cmd\\s*[/+]?\\s*ctrl\\s*\\+\\s*enter", "排队"], text: true },
    notes: "Cmd+Enter hint; never covered by the pet.",
  },
  "trigger.menu": {
    primary: "[data-trigger-menu]",
    fallbacks: ["[data-command-menu-open]", "[data-composer-menu]", "[data-agent-menu]"],
    semantic: { selector: "[role='listbox'], [role='menu']", attributes: ["aria-label"], patterns: ["agent", "command", "代理", "指令"] },
    notes: "#/@ trigger menu root.",
  },
  "trigger.listbox": {
    primary: "[data-trigger-menu] [role='listbox']",
    fallbacks: ["[data-trigger-menu] [role='menu']", "[role='listbox']"],
    semantic: null,
    notes: "Trigger menu listbox; generic role selectors are geometry-filtered.",
  },
  "trigger.portal": {
    primary: "[data-floating-ui-portal]",
    fallbacks: ["[data-trigger-portal]"],
    semantic: null,
    notes: "Trigger menu portal.",
  },

  /* ------------------------------- brand ------------------------------ */
  "brand.slot": {
    primary: "[data-slot='sidebar.brand']",
    fallbacks: ["[data-sidebar-brand]", "[data-cx-brand]"],
    semantic: null,
    notes: "Whole brand slot (optional; mark/name are the primary hooks).",
  },
  "brand.mark": {
    primary: "[data-slot='sidebar.brand.mark']",
    fallbacks: [
      "[data-slot*='brand.mark' i]",
      `[class*='brandMark' i]`,
      "[class*='brand-mark']",
    ],
    semantic: { selector: "svg, img", attributes: ["aria-label", "title", "alt"], patterns: ["brand", "logo", "标志"] },
    notes: "Brand mark slot; often 0x0, the visible SVG lives in a sibling.",
  },
  "brand.name": {
    primary: "[data-slot='sidebar.brand.name']",
    fallbacks: ["[data-slot*='brand.name' i]", "[class*='brandName' i]", "[class*='brand-name']"],
    semantic: { selector: "span, div", attributes: ["aria-label", "title"], patterns: ["codex\\s*host", "^host$"], text: true },
    notes: "Brand word slot; visible text is often on the parent span.",
  },
  "brand.container": {
    primary: "[data-testid='brand-slot']",
    fallbacks: [
      "[data-sidebar-brand]",
      "[data-cx-brand]",
      "[class*='sidebarBrand' i]",
      "[class*='brandLockup' i]",
      "[class*='brandIdentity' i]",
    ],
    semantic: null,
    notes: "Visible brand container used by the overlay placement.",
  },
  "brand.labelled": {
    primary: "[aria-label*='codexhost' i]",
    fallbacks: ["[title*='codexhost' i]", "img[alt*='codexhost' i]", "[aria-label='HOST' i]", "[title='HOST' i]"],
    semantic: null,
    notes: "Last-resort labelled brand node.",
  },
  "brand.text": {
    primary: "",
    fallbacks: [],
    semantic: {
      selector: "",
      attributes: [],
      patterns: ["^(?:codex\\s*host(?:\\s*(?:web|desktop|app))?|host)$"],
      text: true,
      maxTextLength: 28,
    },
    notes: "Text-node fallback: CodexHost / HOST in the top-left corner.",
  },

  /* ----------------------------- permission --------------------------- */
  "permission.surface": {
    primary: "[data-slot='conversation.input.permission']",
    fallbacks: ["[data-permission-surface]", "[data-slot*='permission' i]"],
    semantic: { selector: "[role='button'], button", attributes: ["aria-label"], patterns: ["访问模式", "permission mode"] },
    notes: "Permission trigger wrapper.",
  },
  "permission.trigger": {
    primary: `[data-slot='conversation.input.permission'] button${hash("permissionTrigger")}`,
    fallbacks: [
      "[data-slot='conversation.input.permission'] button",
      "[data-permission-trigger]",
      "button[aria-label^='访问模式']",
      "button[aria-label^='Permission mode']",
      "button[aria-label*='permission mode' i]",
    ],
    semantic: { selector: "button, [role='button']", attributes: ["aria-label", "title"], patterns: ["访问模式", "permission mode"] },
    notes: "Permission trigger; .WCWHla_trigger is a hash class.",
  },
  "permission.menu": {
    primary: "[data-permission-menu]",
    fallbacks: ["[data-floating-ui-portal]", "[role='menu']", "[role='listbox']"],
    semantic: null,
    notes: "Menu candidates; callers must filter by permission option labels.",
  },
  "permission.item": {
    primary: "[role='menuitem']",
    fallbacks: ["[role='option']", "button"],
    semantic: null,
    notes: "Menu item candidates.",
  },
  "permission.optionLabel": {
    primary: "[class*='optionCopy']",
    fallbacks: ["[class*='optionLabel']", `.${HASH_CLASSES.permissionOptionCopy}`],
    semantic: null,
    notes: "Option label/copy wrapper.",
  },
  "permission.description": {
    primary: "[class*='description']",
    fallbacks: [`.${HASH_CLASSES.permissionDescription}`],
    semantic: null,
    notes: "Option description text.",
  },

  /* ------------------------------- badges ----------------------------- */
  "badge.sidebar": {
    primary: "[data-slot='sidebar.badge']",
    fallbacks: [hash("badgeSidebar"), "nav[class*='panelList'] [class*='badge']", "[class*='sidebarBadge' i]"],
    semantic: null,
    mark: { attr: "data-cx-badge", value: "sidebar" },
    notes: "Sidebar toggle unread dot.",
  },
  "badge.threadRow": {
    primary: "[data-thread-badge]",
    fallbacks: ["[class*='unreadBadge']", "[class*='unreadDot']", "[class*='activityDot']"],
    semantic: null,
    mark: { attr: "data-cx-badge", value: "thread" },
    notes: "Thread-row unread/activity dot.",
  },
  "badge.pluginEntry": {
    primary: hash("badgePlugin"),
    fallbacks: ["[data-plugin-badge]", "[class*='plugin'] [class*='badge' i]", "nav[class*='panelList'] [class*='badge']"],
    semantic: null,
    mark: { attr: "data-cx-badge", value: "plugin" },
    notes: ".t-ae3W_badge is a hash class.",
  },
  "badge.settingsEntry": {
    primary: hash("badgeSettings"),
    fallbacks: ["[data-settings-badge]", "[class*='settings'] [class*='badge' i]", "[class*='panelRow'] [class*='badge']"],
    semantic: null,
    mark: { attr: "data-cx-badge", value: "settings" },
    notes: ".fVGTfq_badge is a hash class.",
  },

  /* --------------------------- scroll buttons ------------------------- */
  "scroll.bottom": {
    primary: "[data-scroll-bottom]",
    fallbacks: [
      "[data-scroll-to-bottom]",
      hash("scrollToBottom"),
      "button[aria-label*='回到底部']",
      "button[title*='回到底部']",
      "button[aria-label*='scroll to bottom' i]",
      "button[title*='scroll to bottom' i]",
    ],
    semantic: { selector: "button, [role='button']", attributes: ["aria-label", "title"], patterns: ["回到底部", "回到最新", "scroll to bottom", "back to bottom"] },
    mark: { attr: "data-cx-scroll-bottom", value: "true" },
    notes: "Transient back-to-bottom affordance; the pet must not cover it.",
  },
  "scroll.top": {
    primary: "[data-scroll-top]",
    fallbacks: ["[data-scroll-to-top]", "button[aria-label*='回到顶部']", "button[aria-label*='scroll to top' i]"],
    semantic: { selector: "button, [role='button']", attributes: ["aria-label", "title"], patterns: ["回到顶部", "scroll to top"] },
    mark: { attr: "data-cx-scroll-top", value: "true" },
    notes: "Scroll-to-top affordance.",
  },

  /* ------------------------------- sidebar ---------------------------- */
  "sidebar.region": {
    primary: "[data-cx-region='sidebar']",
    fallbacks: ["[data-slot='sidebar']", "aside[aria-label*='会话']", "aside"],
    semantic: null,
    notes: "Sidebar region.",
  },
  "sidebar.nav": {
    primary: "nav[class*='panelList']",
    fallbacks: ["[data-slot='sidebar.nav']", "aside nav"],
    semantic: null,
    notes: "Sidebar navigation list.",
  },
  "sidebar.sessionRow": {
    primary: "[data-slot='sidebar.session.row.identity']",
    fallbacks: ["[data-thread-icon-toggle]", "[data-harness-id]", "[role='treeitem']"],
    semantic: null,
    notes: "Session/thread identity row.",
  },
  "sidebar.threadRow": {
    primary: "[data-thread-row]",
    fallbacks: ["[data-slot='sidebar.session.row']", "[data-row-key]"],
    semantic: null,
    notes: "Thread row.",
  },
  "settings.options": {
    primary: `.${HASH_CLASSES.settingsOptions}`,
    fallbacks: ["[data-settings-options]", "[class*='settingsOptions']", "[class*='options']"],
    semantic: null,
    notes: "Host settings options container; hash class used for scroll preservation.",
  },

  /* ------------------------------- chat ------------------------------- */
  "chat.conversation": {
    primary: "[data-cx-region='conversation']",
    fallbacks: ["[data-conversation-scroll]", "main[data-cx-region='main-page']", "main"],
    semantic: null,
    notes: "Chat conversation surface.",
  },
  "chat.message": {
    primary: "[data-chat-turn]",
    fallbacks: ["[data-chat-flow]", "[data-message-author-role]", "[data-turn-changes]"],
    semantic: null,
    notes: "Chat content markers; never used as composer adornments.",
  },
  "status.session": {
    primary: "[data-session-status]",
    fallbacks: ["[data-session-state]", "[data-thread-status]"],
    semantic: null,
    notes: "Session status dot/spinner.",
  },
  "status.running": {
    primary: "[data-chat-running='true']",
    fallbacks: ["[data-running='true']", "[data-streaming='true']"],
    semantic: null,
    notes: "Running/streaming marker.",
  },

  /* ------------------------------ pages ------------------------------- */
  "page.context": {
    primary: "[data-ch-context-surface]",
    fallbacks: ["[data-ch-context-host]", "[data-context-insights]"],
    semantic: null,
    notes: "Context insights surface; hides the pet even with chat mounted.",
  },
  "page.shell": {
    primary: "[data-page-shell]",
    fallbacks: [],
    semantic: null,
    notes: "Generic page shell; only hides the pet when actually on top.",
  },
  "page.extension": {
    primary: "[data-cx-extension-page]",
    fallbacks: ["[data-extension-page]"],
    semantic: null,
    notes: "Extension page surface.",
  },
  "page.dialog": {
    primary: "[role='dialog'][aria-modal='true']",
    fallbacks: ["[data-settings-dialog]"],
    semantic: null,
    notes: "Modal dialog.",
  },
  "page.settings": {
    primary: "[data-settings-page]",
    fallbacks: ["[data-cx-region='settings']"],
    semantic: null,
    notes: "Settings page.",
  },
  "page.plugins": {
    primary: "[data-cx-region='plugins']",
    fallbacks: ["[data-cx-region='extensions']"],
    semantic: null,
    notes: "Plugins page.",
  },
  "page.council": {
    primary: "[data-cx-region='council']",
    fallbacks: [],
    semantic: null,
    notes: "Council page.",
  },
  "page.remote": {
    primary: "[data-cx-region='remote']",
    fallbacks: [],
    semantic: null,
    notes: "Remote access page.",
  },
  "page.import": {
    primary: "[data-cx-region='import']",
    fallbacks: [],
    semantic: null,
    notes: "Import page.",
  },
  "page.terminal": {
    primary: "[data-cx-region='terminal']",
    fallbacks: ["[data-terminal]"],
    semantic: null,
    notes: "Terminal page.",
  },
  "page.browser": {
    primary: "[data-cx-region='browser']",
    fallbacks: [],
    semantic: null,
    notes: "Browser page.",
  },
  "page.workspaceFiles": {
    primary: "[data-cx-region='workspace-files']",
    fallbacks: ["[data-cx-region='workspace_files']"],
    semantic: null,
    notes: "Workspace files page.",
  },
});

/** Controls that should exist on a normal chat surface. */
export const CRITICAL_CONTROLS = Object.freeze([
  "composer.card",
  "composer.seat",
  "composer.input",
  "brand.mark",
  "brand.name",
  "permission.surface",
  "sidebar.region",
]);

/* -------------------------------------------------------------------------
 * Selector helpers used by pet-host / brand / web index.
 * ---------------------------------------------------------------------- */

export function controlSelectors(name) {
  const def = HOST_CONTROLS[name];
  if (!def) return [];
  const out = [];
  for (const selector of [def.primary, ...(def.fallbacks || [])]) {
    if (selector && !out.includes(selector)) out.push(selector);
  }
  return out;
}

export function controlSelector(name) {
  return controlSelectors(name).join(",");
}

function safeQueryAll(root, selector) {
  if (!root || !selector) return [];
  try {
    return [...root.querySelectorAll(selector)];
  } catch {
    return [];
  }
}

export function queryAllControl(root, name) {
  const seen = new Set();
  const out = [];
  for (const selector of controlSelectors(name)) {
    for (const node of safeQueryAll(root, selector)) {
      if (!seen.has(node)) {
        seen.add(node);
        out.push(node);
      }
    }
  }
  return out;
}

export function queryControl(root, name) {
  return queryAllControl(root, name)[0] || null;
}

export function matchesControl(node, name) {
  if (!node || typeof node.matches !== "function") return false;
  for (const selector of controlSelectors(name)) {
    try {
      if (node.matches(selector)) return true;
    } catch {
      // ignore invalid selector fragments
    }
  }
  return false;
}

export function closestControl(node, name) {
  let current = node;
  while (current && current.nodeType === 1) {
    if (matchesControl(current, name)) return current;
    current = current.parentElement;
  }
  return null;
}

/* -------------------------------------------------------------------------
 * Probing.
 * ---------------------------------------------------------------------- */

function compilePatterns(sources) {
  const out = [];
  for (const source of sources || []) {
    try {
      out.push(new RegExp(source, "iu"));
    } catch {
      // ignore invalid pattern
    }
  }
  return out;
}

function semanticMatch(doc, semantic, counters) {
  if (!semantic) return null;
  const poolSelector = semantic.selector || "[aria-label], [title], [role], button, [role='button']";
  const pool = safeQueryAll(doc, poolSelector);
  counters.pool = pool.length;
  const patterns = compilePatterns(semantic.patterns);
  const roles = semantic.roles || [];
  const attrs = semantic.attributes || [];
  for (const node of pool) {
    if (roles.length) {
      const role = node.getAttribute && node.getAttribute("role");
      const tag = node.tagName ? node.tagName.toLowerCase() : "";
      if (!roles.includes(role) && !roles.includes(tag)) continue;
    }
    let matched = false;
    for (const attr of attrs) {
      const value = node.getAttribute && node.getAttribute(attr);
      if (!value) continue;
      if (patterns.some((re) => re.test(value))) {
        matched = true;
        break;
      }
    }
    if (!matched && semantic.text) {
      const text = String(node.textContent || "").replace(/\s+/g, " ").trim();
      if (text && text.length <= (semantic.maxTextLength || 80) && patterns.some((re) => re.test(text))) {
        matched = true;
      }
    }
    if (matched) {
      counters.matches = (counters.matches || 0) + 1;
      return node;
    }
  }
  return null;
}

export function probeControl(doc, name) {
  const def = HOST_CONTROLS[name];
  const result = {
    name,
    found: false,
    matchedBy: null,
    candidates: { primary: 0, fallbacks: [], semantic: 0 },
    notes: def ? def.notes : "unknown control",
  };
  if (!def) {
    result.error = "unknown-control";
    return result;
  }
  const root = doc && doc.querySelector ? doc : null;
  if (!root) {
    result.error = "no-document";
    return result;
  }

  if (def.primary) {
    const list = safeQueryAll(root, def.primary);
    result.candidates.primary = list.length;
    if (list.length) {
      result.found = true;
      result.matchedBy = "primary";
      result.element = list[0];
      return result;
    }
  }
  for (const selector of def.fallbacks || []) {
    const list = safeQueryAll(root, selector);
    result.candidates.fallbacks.push({ selector, count: list.length });
    if (list.length && !result.found) {
      result.found = true;
      result.matchedBy = `fallback:${selector}`;
      result.element = list[0];
    }
  }
  if (result.found) return result;

  if (def.semantic) {
    const counters = { pool: 0, matches: 0 };
    const node = semanticMatch(root, def.semantic, counters);
    result.candidates.semantic = counters.pool;
    result.semanticMatches = counters.matches;
    if (node) {
      result.found = true;
      result.matchedBy = "semantic";
      result.element = node;
    }
  }
  return result;
}

function collectKnownSlots() {
  const exact = new Set();
  const prefixes = [];
  for (const def of Object.values(HOST_CONTROLS)) {
    for (const selector of [def.primary, ...(def.fallbacks || [])]) {
      if (!selector) continue;
      for (const match of selector.matchAll(/data-slot=["']([^"']+)["']/g)) exact.add(match[1]);
      for (const match of selector.matchAll(/data-slot\*=["']([^"']+)["']/g)) prefixes.push(match[1].toLowerCase());
    }
  }
  return { exact, prefixes };
}

function collectKnownDataAttrs() {
  const set = new Set();
  for (const def of Object.values(HOST_CONTROLS)) {
    for (const selector of [def.primary, ...(def.fallbacks || [])]) {
      if (!selector) continue;
      for (const match of selector.match(/data-[a-z0-9-]+/g) || []) set.add(match);
    }
  }
  return set;
}

const KNOWN_SLOTS = collectKnownSlots();
const KNOWN_DATA_ATTRS = collectKnownDataAttrs();
const UNKNOWN_DATA_PREFIXES = ["data-composer-", "data-scroll-", "data-queue-", "data-trigger-", "data-ch-"];
const KNOWN_REGIONS = new Set([
  "sidebar", "conversation", "main-page", "settings", "extensions", "plugins",
  "council", "remote", "import", "terminal", "browser", "workspace-files", "workspace_files",
]);
const MAX_UNKNOWN_ENTRIES = 40;

function scanUnknownControls(doc) {
  const unknown = [];
  const push = (kind, name, detail) => {
    if (unknown.length >= MAX_UNKNOWN_ENTRIES) return;
    if (unknown.some((entry) => entry.kind === kind && entry.name === name)) return;
    unknown.push({ kind, name, detail: detail || null });
  };

  for (const node of safeQueryAll(doc, "[data-slot]")) {
    const value = node.getAttribute("data-slot") || "";
    if (!value) continue;
    const lower = value.toLowerCase();
    const knownExact = KNOWN_SLOTS.exact.has(value);
    const knownPrefix = KNOWN_SLOTS.prefixes.some((prefix) => lower.startsWith(prefix));
    if (!knownExact && !knownPrefix) push("data-slot", value, node.tagName ? node.tagName.toLowerCase() : null);
  }

  for (const node of safeQueryAll(doc, "[data-cx-region]")) {
    const value = node.getAttribute("data-cx-region") || "";
    if (value && !KNOWN_REGIONS.has(value)) push("data-cx-region", value, node.tagName ? node.tagName.toLowerCase() : null);
  }

  let scanned = 0;
  for (const node of safeQueryAll(doc, "*")) {
    scanned += 1;
    if (scanned > 6000) break;
    if (typeof node.getAttributeNames !== "function") continue;
    for (const name of node.getAttributeNames()) {
      if (!UNKNOWN_DATA_PREFIXES.some((prefix) => name.startsWith(prefix))) continue;
      if (KNOWN_DATA_ATTRS.has(name)) continue;
      push("attribute", name, node.tagName ? node.tagName.toLowerCase() : null);
    }
  }
  return unknown;
}

export function probeAll(doc) {
  const root = doc && doc.querySelector ? doc : null;
  const report = {
    version: COMPAT_VERSION,
    at: new Date().toISOString(),
    host: readHostInfo(root),
    chatSurface: Boolean(root && safeQueryAll(root, "[data-cx-region='conversation']").length),
    controls: {},
    found: [],
    degraded: [],
    missing: [],
    criticalMissing: [],
    unknownControls: [],
    summary: { total: 0, found: 0, degraded: 0, missing: 0 },
  };
  if (!root) {
    report.error = "no-document";
    return report;
  }

  for (const name of Object.keys(HOST_CONTROLS)) {
    let probe;
    try {
      probe = probeControl(root, name);
    } catch (error) {
      probe = { name, found: false, matchedBy: null, candidates: {}, error: String(error && error.message ? error.message : error) };
    }
    const { element, ...serializable } = probe;
    report.controls[name] = serializable;
    if (!probe.found) report.missing.push(name);
    else if (probe.matchedBy === "primary") report.found.push(name);
    else report.degraded.push(name);
  }

  const expectedCritical = report.chatSurface
    ? CRITICAL_CONTROLS
    : CRITICAL_CONTROLS.filter((name) => name === "sidebar.region");
  report.criticalMissing = expectedCritical.filter((name) => report.missing.includes(name));

  try {
    report.unknownControls = scanUnknownControls(root);
  } catch (error) {
    report.unknownControls = [{ kind: "scan-error", name: String(error && error.message ? error.message : error), detail: null }];
  }

  report.summary = {
    total: Object.keys(HOST_CONTROLS).length,
    found: report.found.length,
    degraded: report.degraded.length,
    missing: report.missing.length,
  };
  return report;
}

function readHostInfo(doc) {
  const info = { ua: null, href: null, lang: null, title: null, version: null };
  try {
    const win = doc && doc.defaultView ? doc.defaultView : globalThis;
    info.ua = String(win.navigator?.userAgent || "");
    info.href = String(win.location?.href || "");
    info.lang = String(doc?.documentElement?.lang || win.navigator?.language || "");
    info.title = String(doc?.title || "");
    const meta = doc?.querySelector?.("meta[name='codexhost-version'], meta[name='cx-host-version']");
    info.version = meta ? meta.getAttribute("content") : (win.__CODEXHOST_VERSION__ || null);
  } catch {
    // best effort
  }
  return info;
}

/* -------------------------------------------------------------------------
 * Human-readable report.
 * ---------------------------------------------------------------------- */

function shortList(list, limit = 8) {
  if (!list || list.length === 0) return "无";
  const shown = list.slice(0, limit).join("、");
  return list.length > limit ? `${shown} 等 ${list.length} 项` : shown;
}

export function formatReport(report) {
  if (!report) return "claude-ui 兼容性：尚未探测";
  const lines = [];
  lines.push(`claude-ui 兼容性报告 (${report.version})`);
  if (report.host) {
    const hostBits = [];
    if (report.host.version) hostBits.push(`宿主 ${report.host.version}`);
    if (report.host.lang) hostBits.push(report.host.lang);
    if (report.host.href) hostBits.push(report.host.href);
    if (hostBits.length) lines.push(`环境：${hostBits.join(" · ")}`);
  }
  lines.push(
    `控件：${report.summary.found}/${report.summary.total} 命中 · ` +
    `${report.summary.degraded} 降级 · ${report.summary.missing} 缺失` +
    (report.chatSurface ? " · 聊天页" : " · 非聊天页"),
  );
  if (report.degraded.length) {
    lines.push(`降级（fallback/semantic 命中）：${shortList(report.degraded)}`);
  }
  if (report.missing.length) {
    lines.push(`缺失：${shortList(report.missing)}`);
  }
  if (report.criticalMissing.length) {
    lines.push(`关键缺失：${shortList(report.criticalMissing)}`);
  } else {
    lines.push("关键控件：齐全");
  }
  if (report.unknownControls && report.unknownControls.length) {
    lines.push(
      "未知控件（仅记录，不操作）：" +
      report.unknownControls
        .slice(0, 10)
        .map((entry) => `${entry.kind}:${entry.name}`)
        .join("、"),
    );
  }
  return lines.join("\n");
}

export function compatSummary(report) {
  if (!report) return { missing: 0, degraded: 0, criticalMissing: 0, total: 0, at: null, version: COMPAT_VERSION };
  return {
    version: report.version,
    at: report.at,
    total: report.summary.total,
    missing: report.summary.missing,
    degraded: report.summary.degraded,
    criticalMissing: report.criticalMissing.length,
  };
}
