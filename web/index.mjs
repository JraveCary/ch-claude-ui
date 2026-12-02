/*
 * Claude UI — marks existing SVG elements with data-cif-icon and lets CSS mask
 * them. Original SVG children stay in the DOM; only CSS hides their painted
 * content. No React node is reparented, wrapped or replaced.
 */

import { DEFAULT_SETTINGS, normalizeSettings } from "../shared/settings.mjs";
import { PET_CSS, createAnimatedPet } from "../shared/pet.mjs";
import { PET_HOST_CSS, createPetCompanion } from "../shared/pet-host.mjs";
import { BRAND_CSS, createBrandController } from "../shared/brand.mjs";
import {
  probeAll,
  compatSummary,
  queryControl,
  queryAllControl,
  closestControl,
} from "../shared/compat.mjs";

const VERSION = "1.6.45";
const PET_STYLE_TEXT = `${PET_CSS}\n${PET_HOST_CSS}`;
const BRAND_STYLE_TEXT = BRAND_CSS;
const ROOT_ATTR = "data-cx-icons-fonts";
const COMPACT_ATTR = "data-cif-compact-sidebar";
const ICON_ATTR = "data-cif-icon";
const WORD_ATTR = "data-cif-brand-word";
const DEBOUNCE_MS = 80;
const PERMISSION_PREFIX = "访问模式，当前：";
const PERMISSION_PREFIX_EN = "Permission mode, current: ";

// All permission labels exposed by CodexHost 0.31.0 harnesses (audited in
// 配置暂存/2026-11-30-claude-ui-visual/permission-audit.json). Aliases cover
// case/space variants and the raw ids some harnesses use as labels.
const PERMISSION_LABEL_GROUPS = Object.freeze([
  { zh: "默认", aliases: ["Default", "default"] },
  { zh: "计划模式", aliases: ["Plan", "Plan mode", "Plan Mode", "plan", "plan mode"] },
  { zh: "接受编辑", aliases: ["Accept edits", "Accept Edits", "acceptEdits", "accept edits"] },
  { zh: "自动模式", aliases: ["Auto", "Auto mode", "Auto Mode", "auto", "auto mode"] },
  { zh: "绕过权限", aliases: ["Bypass permissions", "Bypass Permissions", "bypassPermissions", "bypass permissions"] },
  { zh: "跳过权限检查", aliases: ["Skip permissions", "Skip Permissions", "skip permissions"] },
  { zh: "完全访问", aliases: ["Full Access", "Full access", "fullAccess", "full access"] },
  { zh: "始终询问", aliases: ["Always Ask", "Always ask", "always ask"] },
  { zh: "不询问", aliases: ["Don't Ask", "Don’t Ask", "Dont Ask", "Don't ask", "dontAsk"] },
  { zh: "只读", aliases: ["read-only", "Read Only", "Read-only", "read only", "readonly"] },
  { zh: "工作区写入", aliases: ["workspace-write", "Workspace Write", "Workspace-write", "workspace write"] },
  { zh: "完全访问（危险）", aliases: ["danger-full-access", "Danger Full Access", "Danger-full-access", "danger full access"] },
  { zh: "询问", aliases: ["Ask", "ask"] },
  { zh: "全部允许", aliases: ["Allow all", "Allow All", "allow all", "Allow all permissions"] },
]);

function normalizePermissionText(value) {
  return String(value || "")
    .replace(/ /gu, " ")
    .trim()
    .replace(/\s+/gu, " ")
    .toLowerCase()
    .replace(/[.!。]+$/gu, "");
}

const PERMISSION_LABEL_INDEX = new Map();
const PERMISSION_LABELS = {};
for (const group of PERMISSION_LABEL_GROUPS) {
  for (const alias of group.aliases) {
    PERMISSION_LABELS[alias] = group.zh;
    const key = normalizePermissionText(alias);
    if (!PERMISSION_LABEL_INDEX.has(key)) PERMISSION_LABEL_INDEX.set(key, group.zh);
  }
}
Object.freeze(PERMISSION_LABELS);

const PERMISSION_LABELS_EN = Object.freeze(
  Object.fromEntries(PERMISSION_LABEL_GROUPS.map((group) => [group.zh, group.aliases[0]])),
);

// English descriptions from permission-audit.json (ZhDescription where present,
// concise fallbacks otherwise).
const PERMISSION_DESCRIPTIONS = Object.freeze({
  "Ask before edits and commands, per your permission settings.":
    "按权限设置在修改文件或执行命令前请求确认。",
  "Approve file edits in the workspace without asking.": "自动批准工作区内的文件修改。",
  "Approve edits and safe commands; ask before irreversible actions.":
    "自动批准文件修改与安全命令，不可逆操作前请求确认。",
  "Plan carefully before executing a task.": "执行任务前先进行规划。",
  "Skip all permission prompts for this harness.": "跳过此 Harness 的所有权限询问。",
  "Explore and prepare a plan; approval exits planning and resumes the previous permission mode.":
    "探索并制定计划；批准计划后退出规划，恢复此前的权限模式。",
  "Ask before edits and other protected actions.": "编辑和其他受保护操作前询问。",
  "Allow file edits and ask for other protected actions.": "允许文件编辑；其他受保护操作前询问。",
  "Let Claude classify permission requests.": "由 Claude 判断权限请求。",
  "Skip Claude Code permission checks.": "跳过 Claude Code 权限检查。",
  "Prompts for permission on first use of each tool": "首次使用每种工具时请求权限。",
  "Prompts for permission on first use of each tool.": "首次使用每种工具时请求权限。",
  "Automatically accepts file edit permissions for the session": "自动接受本会话中的文件编辑权限。",
  "Automatically accepts file edit permissions for the session.": "自动接受本会话中的文件编辑权限。",
  "Agent can analyze but not modify files or execute commands": "Agent 可以分析，但不能修改文件或执行命令。",
  "Agent can analyze but not modify files or execute commands.": "Agent 可以分析，但不能修改文件或执行命令。",
  "An AI reviewer checks each action that would otherwise ask for approval and approves or denies it. A failed review blocks only that action; it never falls back to a prompt or leaves auto mode.":
    "由 AI 审查者检查原本需要批准的操作并批准或拒绝；审查失败只阻止该操作，不会回退到询问或退出自动模式。",
  "Does not show permission prompts; pre-approved and safe read-only actions run, everything else that would prompt is denied":
    "不显示权限询问；已获批准和安全的只读操作可以执行，其余原本需要询问的操作会被拒绝。",
  "Does not show permission prompts; pre-approved and safe read-only actions run, everything else that would prompt is denied.":
    "不显示权限询问；已获批准和安全的只读操作可以执行，其余原本需要询问的操作会被拒绝。",
  "Skips all permission prompts": "跳过常规权限询问。",
  "Skips all permission prompts.": "跳过常规权限询问。",
  "Skips ALL permission checks including dangerous commands for all agents":
    "为所有 Agent 跳过全部权限检查，包括危险命令。",
  "Skips ALL permission checks including dangerous commands for all agents.":
    "为所有 Agent 跳过全部权限检查，包括危险命令。",
  "Use OpenCode's configured permission rules.": "使用 OpenCode 已配置的权限规则。",
  "Ask before protected OpenCode actions.": "执行受保护的 OpenCode 操作前询问。",
  "Allow OpenCode actions without approval prompts.": "允许 OpenCode 操作，无需批准提示。",
  "Manual approvals; tools execute normally.": "工具正常执行，需要时手动审批。",
  "Read-only planning; no tool execution.": "只读规划，不执行工具。",
  "Auto-approve safe operations.": "自动批准安全操作。",
  "Auto-approve everything.": "自动批准所有操作。",
  "Read-only access.": "只读访问。",
  "Only read tools are allowed.": "仅允许只读工具。",
  "Writes are limited to the workspace.": "写入仅限当前工作区。",
  "All tools, including dangerous commands.": "允许所有工具，包括危险命令。",
});
const PERMISSION_DESCRIPTION_INDEX = new Map(
  Object.entries(PERMISSION_DESCRIPTIONS).map(([en, zh]) => [normalizePermissionText(en), zh]),
);

function permissionLabelFor(value) {
  const raw = String(value || "").trim();
  if (!raw || !/[A-Za-z]/u.test(raw)) return "";
  return PERMISSION_LABEL_INDEX.get(normalizePermissionText(raw)) || "";
}

function permissionDescriptionFor(value) {
  const raw = String(value || "").trim();
  if (!raw || !/[A-Za-z]/u.test(raw)) return "";
  return PERMISSION_DESCRIPTION_INDEX.get(normalizePermissionText(raw)) || "";
}


function prefersReducedMotion() {
  try {
    return Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
  } catch {
    return false;
  }
}

function prefersDark() {
  const body = document.body;
  const root = document.documentElement;
  if (body?.hasAttribute("data-ds-dark-theme") && body.getAttribute("data-ds-dark-theme") !== "false") {
    return true;
  }
  const theme = root?.getAttribute("data-theme") || body?.getAttribute("data-theme");
  if (theme === "dark") return true;
  if (theme === "light") return false;
  try {
    return Boolean(window.matchMedia?.("(prefers-color-scheme: dark)").matches);
  } catch {
    return false;
  }
}

function cnyText(value, rate) {
  return `¥${(value * rate).toFixed(2)}`;
}

function find(selector, root = document) {
  try {
    return root.querySelector(selector);
  } catch {
    return null;
  }
}

function findAll(selector, root = document) {
  try {
    return [...root.querySelectorAll(selector)];
  } catch {
    return [];
  }
}

function clean(value) {
  return (value || "").replace(/\s+/g, " ").trim();
}

function errorText(error) {
  return error instanceof Error ? error.message : String(error);
}

function firstIconSvg(button) {
  if (!button) return null;
  // Prefer an icon directly in the button, then one level down (glyph spans).
  return (
    button.querySelector(":scope > svg") ||
    button.querySelector(":scope > span svg") ||
    button.querySelector(":scope > span > span svg") ||
    button.querySelector("svg")
  );
}

function hasHarnessIdentity(button) {
  if (!button) return false;
  try {
    return Boolean(
      button.matches("[data-harness-id], [data-thread-icon-toggle]") ||
        button.closest("[data-harness-id], [data-thread-icon-toggle]") ||
        button.querySelector("[data-harness-id], [data-thread-icon-toggle]") ||
        button.closest('[data-slot="sidebar.session.row.identity"]') ||
        button.querySelector('[data-slot="sidebar.session.row.identity"]') ||
        button.closest('[data-slot*="harness" i]') ||
        button.querySelector('[data-slot*="harness" i]'),
    );
  } catch {
    return false;
  }
}

function isHarnessButton(button) {
  if (hasHarnessIdentity(button)) return true;
  const label = clean(button?.getAttribute("aria-label") || button?.getAttribute("title") || "");
  return /harness/i.test(label);
}

function clearHarnessIconMarks(root) {
  if (!root) return;
  if (root.hasAttribute?.(ICON_ATTR)) root.removeAttribute(ICON_ATTR);
  for (const node of findAll(`[${ICON_ATTR}]`, root)) node.removeAttribute(ICON_ATTR);
  for (const node of [root, ...findAll("svg, img, span, div", root)]) {
    const style = node.style;
    if (!style) continue;
    const filter = style.getPropertyValue("filter");
    if (filter && /hue-rotate/i.test(filter)) style.removeProperty("filter");
  }
}

function buttonIconName(button) {
  // Agent/harness identity must keep its native logo and colors.
  if (isHarnessButton(button)) return "";
  const label = clean(button.getAttribute("aria-label") || button.getAttribute("title") || "");
  if (!label) return "";
  if (label.startsWith("设置")) return "sliders";
  if (label.startsWith("访问模式")) return "shield";
  if (label.startsWith("选择模型")) return "sparkles";
  if (label.startsWith("展开") && label.includes("个子会话")) return "branch";
  if (label.startsWith("收起") && label.includes("个子会话")) return "branch";
  if (label.startsWith("跳转到用户消息")) return "dot";
  if (label.startsWith("关闭标签")) return "x";
  if (label.endsWith("的操作")) return "ellipsis";
  switch (label) {
    case "新建会话":
      return button.querySelector('[data-slot="sidebar.brand.mark"]') ? "" : "plus";
    case "收起侧边栏":
    case "打开侧边栏":
      return "panel-left";
    case "导入会话":
      return "import";
    case "上下文洞察":
      return "grid";
    case "议事厅":
      return "landmark";
    case "远程访问":
      return "monitor";
    case "插件":
      return "plug";
    case "搜索会话":
      return "search";
    case "视图选项":
      return "sliders";
    case "添加工作区":
      return "folder-plus";
    case "归档会话":
      return "archive";
    case "置顶会话":
      return "pin";
    case "添加文件或调用指令":
      return "plus";
    case "桌面截图":
      return "camera";
    case "发送消息":
      return "send";
    case "停止任务":
    case "停止":
      return "stop";
    case "复制":
      return "copy";
    case "在新对话中分支":
      return "branch";
    case "自动换行":
      return "wrap";
    case "新标签页":
      return "plus";
    case "分栏":
      return "columns";
    case "全屏":
      return "expand";
    case "收起右侧边栏":
    case "打开右侧边栏":
      return "panel-right";
    default:
      return "";
  }
}

class ClaudeUIController {
  constructor(api) {
    this.api = api;
    this.settings = { ...DEFAULT_SETTINGS };
    this.enabled = false;
    this.disposed = false;
    this.observer = null;
    this.timer = null;
    this.applying = false;
    this.unsubscribeStorage = null;
    this.listeners = new Set();
    this.lastError = null;
    this.pet = null;
    this.petOverlay = null;
    this.petMount = null;
    this.brand = null;
    this.brandOverlay = null;
    this.brandMount = null;
    this.compatReport = null;
    this.compatTimer = null;
  }

  snapshot() {
    return {
      version: VERSION,
      enabled: this.enabled,
      settings: { ...this.settings },
      lastError: this.lastError,
      fonts: this.fontStatus(),
      compat: compatSummary(this.compatReport),
    };
  }

  fontStatus() {
    try {
      return {
        inter: document.fonts?.check('16px "Claude Style Inter"') ?? false,
        mono: document.fonts?.check('16px "JetBrains Mono"') ?? false,
      };
    } catch {
      return { inter: false, mono: false };
    }
  }

  onChange(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  emit() {
    const snapshot = this.snapshot();
    for (const listener of [...this.listeners]) {
      try {
        listener(snapshot);
      } catch (error) {
        console.error("[claude-ui] settings listener failed", error);
      }
    }
  }

  async start() {
    let raw = {};
    try {
      raw = (await this.api.storage.get()) ?? {};
    } catch (error) {
      console.error("[claude-ui] storage.get failed", error);
    }
    if (this.disposed) return;
    for (const attribute of ["data-cx-mascot", "data-cx-mascot-animate", "data-cx-mascot-character"]) {
      document.documentElement.removeAttribute(attribute);
    }
    this.settings = normalizeSettings(raw);
    this.enabled = this.settings.enabled;
    if (raw && typeof raw === "object" && Object.keys(raw).some((key) => key.startsWith("mascot"))) {
      try {
        await this.api.storage.set(this.settings);
      } catch (error) {
        console.error("[claude-ui] legacy mascot settings cleanup failed", error);
      }
    }
    try {
      this.unsubscribeStorage = this.api.storage.onChange((next) => {
        if (this.disposed) return;
        const normalized = normalizeSettings(next);
        const changed =
          normalized.enabled !== this.enabled ||
          normalized.cny !== this.settings.cny ||
          normalized.rate !== this.settings.rate ||
          normalized.compactSidebar !== this.settings.compactSidebar;
        this.settings = normalized;
        this.enabled = normalized.enabled;
        this.applyAll();
        this.emit();
        this.pet?.refresh();
        this.brand?.sync(true);
      });
    } catch (error) {
      console.error("[claude-ui] storage.onChange unavailable", error);
    }
    this.applyAll();
    this.emit();
    this.mountPet();
    this.mountBrand();
    this.observePermissionI18n();
    this.probeCompat();
    this.compatTimer = setTimeout(() => {
      this.compatTimer = null;
      if (!this.disposed) this.probeCompat();
    }, 1200);
    void this.pruneBrokenFaces();
  }

  probeCompat() {
    if (this.disposed) return;
    try {
      const report = probeAll(document);
      this.compatReport = report;
      try {
        globalThis.__CLAUDE_UI_COMPAT__ = report;
      } catch {
        // ignore frozen globals
      }
      if (report.criticalMissing.length > 0) {
        console.warn(
          "[claude-ui compat]",
          JSON.stringify({
            version: report.version,
            host: report.host,
            criticalMissing: report.criticalMissing,
            missing: report.missing,
            degraded: report.degraded,
            unknownControls: report.unknownControls,
          }),
        );
      }
      this.emit();
    } catch (error) {
      console.warn("[claude-ui compat] probe failed", error);
    }
  }

  mountOverlayRoot(overlayRoot, kind) {
    let handle = null;
    const body = document.body;
    // Fixed overlays must live at body level. Mounting into the app region can
    // put a transformed/overflow-hidden/scroll container between the overlay and
    // the viewport, which clips the perch (1.6.25 real-app regression). Prefer
    // the Host-managed body mount; fall back to a tracked body append.
    try {
      const mount = this.api?.dom?.mount;
      if (typeof mount === "function" && body) {
        const result = mount.call(this.api.dom, body);
        if (result && typeof result === "object" && result.container && typeof result.container.appendChild === "function") {
          const container = result.container;
          const bodyLevel = container === body
            || container.parentElement === body
            || (body.contains(container) && !container.closest("[data-cx-region='app']"));
          if (bodyLevel) {
            container.appendChild(overlayRoot);
            handle = result;
          } else {
            try {
              result.dispose?.();
            } catch {
              // ignore
            }
          }
        } else if (result && result.nodeType === 1 && body.contains(result)) {
          result.appendChild(overlayRoot);
          handle = { container: result, dispose: () => overlayRoot.remove() };
        }
      }
    } catch (error) {
      console.warn("[claude-ui] api.dom.mount(body) failed; falling back to body", error);
    }
    if (!handle) {
      body.appendChild(overlayRoot);
      let untrack = null;
      if (typeof this.api?.track === "function") {
        try {
          untrack = this.api.track(() => overlayRoot.remove());
        } catch {
          untrack = null;
        }
      }
      handle = {
        container: body,
        fallback: true,
        dispose: () => {
          try {
            untrack?.();
          } catch {
            // ignore
          }
          overlayRoot.remove();
        },
      };
    }
    overlayRoot.setAttribute("data-cx-overlay-kind", kind);
    overlayRoot.setAttribute("data-cx-overlay-mount", handle.fallback ? "body" : "api-body");
    return handle;
  }

  mountPet() {
    if (this.disposed || this.pet || !document.body) return;
    if (!PET_STYLE_TEXT || typeof createAnimatedPet !== "function" || typeof createPetCompanion !== "function") {
      this.lastError = "宠物模块不可用";
      return;
    }
    // Never stack overlay roots from an earlier generation.
    for (const node of document.querySelectorAll(".cx-pet-overlay-root")) {
      if (node !== this.petOverlay) node.remove();
    }
    const overlayRoot = document.createElement("div");
    overlayRoot.className = "cx-pet-overlay-root";
    overlayRoot.setAttribute("data-cx-claude-ui-pet-overlay", "true");
    Object.assign(overlayRoot.style, {
      position: "fixed",
      inset: "0",
      pointerEvents: "none",
      zIndex: "2147483647",
    });
    const mountHandle = this.mountOverlayRoot(overlayRoot, "pet");

    const api = this.api;
    const fallbackUrl = (relativePath) => {
      try {
        return new URL(`../${relativePath}`, import.meta.url).href;
      } catch {
        return null;
      }
    };
    const resolveAssetUrl = (relativePath) => {
      if (typeof api?.assets?.url === "function") {
        try {
          const value = api.assets.url(relativePath);
          return Promise.resolve(value)
            .then((resolved) => (typeof resolved === "string" && resolved ? resolved : fallbackUrl(relativePath)))
            .catch(() => fallbackUrl(relativePath));
        } catch {
          return fallbackUrl(relativePath);
        }
      }
      return fallbackUrl(relativePath);
    };

    try {
      this.pet = createPetCompanion({
        doc: document,
        overlayRoot,
        api,
        getSettings: () => ({ ...this.settings, reduceMotion: prefersReducedMotion() }),
        getLocale: () => document.documentElement.lang || navigator.language || "en",
        manageStorage: false,
        resolveAssetUrl,
      });
      this.petOverlay = overlayRoot;
      this.petMount = mountHandle;
    } catch (error) {
      this.lastError = `宠物初始化失败：${errorText(error)}`;
      console.warn("[claude-ui] pet mount failed", error);
      try {
        mountHandle?.dispose?.();
      } catch {
        // ignore
      }
      try {
        overlayRoot.remove();
      } catch {
        // ignore
      }
      this.pet = null;
      this.petOverlay = null;
      this.petMount = null;
    }
  }

  mountBrand() {
    if (this.disposed || this.brand || !document.body) return;
    if (!BRAND_STYLE_TEXT || typeof createBrandController !== "function") {
      this.lastError = "品牌模块不可用";
      return;
    }
    // Only one brand overlay may exist at a time.
    for (const node of document.querySelectorAll(".cx-brand-overlay-root")) {
      if (node !== this.brandOverlay) node.remove();
    }
    for (const node of document.querySelectorAll(".cx-brand-overlay")) {
      if (!node.closest("[data-cx-claude-ui-brand-overlay]")) node.remove();
    }
    const overlayRoot = document.createElement("div");
    overlayRoot.className = "cx-brand-overlay-root";
    overlayRoot.setAttribute("data-cx-claude-ui-brand-overlay", "true");
    Object.assign(overlayRoot.style, {
      position: "fixed",
      inset: "0",
      pointerEvents: "none",
      zIndex: "30",
    });
    const mountHandle = this.mountOverlayRoot(overlayRoot, "brand");
    try {
      this.brand = createBrandController({
        doc: document,
        overlayRoot,
        api: this.api,
        getSettings: () => this.settings,
        isDark: () => prefersDark(),
        getLocale: () => document.documentElement.lang || navigator.language || "en",
        monochrome: true,
      });
      this.brandOverlay = overlayRoot;
      this.brandMount = mountHandle;
    } catch (error) {
      this.lastError = `品牌初始化失败：${errorText(error)}`;
      console.warn("[claude-ui] brand mount failed", error);
      try {
        mountHandle?.dispose?.();
      } catch {
        // ignore
      }
      try {
        overlayRoot.remove();
      } catch {
        // ignore
      }
      this.brand = null;
      this.brandOverlay = null;
      this.brandMount = null;
    }
  }

  async pruneBrokenFaces() {
    try {
      await document.fonts?.ready;
      if (this.disposed) return;
      // claude-code-theme declares the same families with web/fonts URLs that
      // 404. Remove only those broken CSS rules; keep our ../assets/fonts rules.
      for (const sheet of [...document.styleSheets]) {
        let rules;
        try {
          rules = sheet.cssRules;
        } catch {
          continue;
        }
        for (let index = rules.length - 1; index >= 0; index--) {
          const rule = rules[index];
          if (rule.type !== CSSRule.FONT_FACE_RULE) continue;
          const family = rule.style.getPropertyValue("font-family").replace(/["']/g, "");
          if (!["Claude Style Inter", "JetBrains Mono", "Claude Style Noto Serif"].includes(family)) continue;
          const source = rule.style.getPropertyValue("src");
          if (source.includes("./fonts/") || source.includes("web/fonts/")) {
            try {
              sheet.deleteRule(index);
            } catch {
              // ignore
            }
          }
        }
      }
      const families = new Set(["Claude Style Inter", "JetBrains Mono", "Claude Style Noto Serif"]);
      for (const face of [...(document.fonts ?? [])]) {
        if (face.status === "error" && families.has(face.family)) {
          document.fonts.delete(face);
        }
      }
      this.emit();
    } catch (error) {
      console.error("[claude-ui] font face cleanup failed", error);
    }
  }

  async updateSettings(patch, { persist = true } = {}) {
    if (this.disposed) return this.snapshot();
    const next = normalizeSettings({ ...this.settings, ...patch });
    const changed =
      next.enabled !== this.enabled ||
      next.cny !== this.settings.cny ||
      next.rate !== this.settings.rate ||
      next.compactSidebar !== this.settings.compactSidebar;
    this.settings = next;
    this.enabled = next.enabled;
    this.applyAll();
    this.emit();
    this.pet?.refresh();
    this.brand?.sync(true);
    if (persist) {
      try {
        await this.api.storage.set(next);
      } catch (error) {
        this.lastError = `保存设置失败：${errorText(error)}`;
        this.emit();
      }
    }
    return this.snapshot();
  }

  applyIcons() {
    if (this.disposed || this.applying) return;
    if (!this.enabled) { this.restoreIcons(); return; }
    this.applying = true;
    this.disconnectObserver();
    try {
      document.documentElement.setAttribute(ROOT_ATTR, "on");
      if (this.settings.compactSidebar) document.documentElement.setAttribute(COMPACT_ATTR, "on");
      else document.documentElement.removeAttribute(COMPACT_ATTR);
      this.scan();
      this.lastError = null;
    } catch (error) {
      this.lastError = `应用图标/字体失败：${errorText(error)}`;
      console.error("[claude-ui] apply failed", error);
      this.restoreIcons();
    } finally {
      this.applying = false;
      if (!this.disposed && (this.enabled || this.settings.cny)) this.observe();
    }
  }

  restoreIcons() {
    this.disconnectObserver();
    this.cancelTimer();
    for (const el of findAll(`[${ICON_ATTR}]`)) el.removeAttribute(ICON_ATTR);
    for (const el of findAll(`[${WORD_ATTR}]`)) el.removeAttribute(WORD_ATTR);
    for (const harness of findAll("[data-harness-id]")) clearHarnessIconMarks(harness);
    for (const button of findAll("button")) {
      if (isHarnessButton(button)) clearHarnessIconMarks(button);
    }
    try {
      document.documentElement.removeAttribute(ROOT_ATTR);
      document.documentElement.removeAttribute(COMPACT_ATTR);
    } catch {
      // ignore
    }
    this.emit();
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.disconnectObserver();
    this.cancelTimer();
    if (this.compatTimer !== null) {
      clearTimeout(this.compatTimer);
      this.compatTimer = null;
    }
    try {
      delete globalThis.__CLAUDE_UI_COMPAT__;
    } catch {
      // ignore
    }
    this.compatReport = null;
    try {
      this.unsubscribeStorage?.();
    } catch {
      // ignore
    }
    this.unsubscribeStorage = null;
    try {
      this.brand?.destroy();
    } catch (error) {
      console.warn("[claude-ui] brand destroy failed", error);
    }
    this.brand = null;
    try {
      this.brandOverlay?.remove();
    } catch {
      // ignore
    }
    try {
      this.brandMount?.dispose?.();
    } catch (error) {
      console.warn("[claude-ui] brand mount dispose failed", error);
    }
    this.brandOverlay = null;
    this.brandMount = null;
    try {
      this.pet?.destroy();
    } catch (error) {
      console.warn("[claude-ui] pet destroy failed", error);
    }
    this.pet = null;
    try {
      this.petOverlay?.remove();
    } catch {
      // ignore
    }
    try {
      this.petMount?.dispose?.();
    } catch (error) {
      console.warn("[claude-ui] pet mount dispose failed", error);
    }
    this.petOverlay = null;
    this.petMount = null;
    this.restoreIcons();
    this.restoreCompatMarks();
    document.documentElement.removeAttribute("data-cx-dialog-style");
    document.documentElement.removeAttribute("data-cx-dialog-strength");
    document.documentElement.removeAttribute("data-cx-claude-ui-theme");
    document.documentElement.removeAttribute("data-cx-hide-thread-actions");
    document.documentElement.removeAttribute("data-cx-composer-design");
    document.documentElement.removeAttribute("data-cx-composer-v2");
    document.documentElement.removeAttribute("data-cx-cny");
    this.restoreUsage();
    this.restorePermissionI18n();
    this.disconnectPermissionI18n();
    this.listeners.clear();
  }

  scan() {
    // Harness identity is native UI: remove any marks left by older versions
    // before scanning the rest of the chrome.
    for (const harness of findAll("[data-harness-id]")) clearHarnessIconMarks(harness);
    for (const button of findAll("button")) {
      if (isHarnessButton(button)) clearHarnessIconMarks(button);
    }

    // Brand mark/word: the in-place overlay owns the logo when replaceBrand is
    // on. Never paint the icon-layer fallback at the same time (1.6.24: the web
    // host marker prefix differs from desktop, so relying on the container mark
    // alone is not enough). When replaceBrand is off, the icon layer is the
    // only Claude brand and follows `enabled`.
    if (this.settings.replaceBrand) {
      for (const node of findAll('[data-cif-icon="sunburst"]')) node.removeAttribute(ICON_ATTR);
      for (const node of findAll(`[${WORD_ATTR}]`)) node.removeAttribute(WORD_ATTR);
    } else {
      // The real web DOM uses 0x0 data-slot nodes; the visible mark/word live in
      // a sibling SVG or the parent span, so resolve those too.
      const brandMarkSlot = queryControl(document, "brand.mark");
      let brandMark = brandMarkSlot ? brandMarkSlot.querySelector("svg") : null;
      if (!brandMark && brandMarkSlot) {
        const sibling = brandMarkSlot.nextElementSibling;
        if (sibling && typeof sibling.matches === "function" && sibling.matches("svg")) brandMark = sibling;
        if (!brandMark && brandMarkSlot.parentElement) brandMark = brandMarkSlot.parentElement.querySelector("svg");
      }
      if (brandMark) brandMark.setAttribute(ICON_ATTR, "sunburst");
      const brandWordSlot = queryControl(document, "brand.name");
      let brandWord = brandWordSlot;
      if (brandWordSlot && brandWordSlot.getBoundingClientRect().width < 1) {
        const parent = brandWordSlot.parentElement;
        if (parent && parent.getBoundingClientRect().width > 0) brandWord = parent;
      }
      if (brandWord) brandWord.setAttribute(WORD_ATTR, "claude");
    }

    for (const button of findAll("button[aria-label], button[title]")) {
      const icon = buttonIconName(button);
      if (!icon) continue;
      const svg = firstIconSvg(button);
      if (svg) svg.setAttribute(ICON_ATTR, icon);
    }

    // Status dots / spinners.
    for (const svg of findAll("[data-session-status] svg")) {
      svg.setAttribute(ICON_ATTR, "status");
    }
    for (const svg of findAll('[data-chat-running="true"] svg')) {
      svg.setAttribute(ICON_ATTR, "spinner");
    }

    // Some panels render multiple icon SVGs inside one button; only the first
    // was marked above. Remove marks from later SVGs to avoid double masks.
    for (const button of findAll("button")) {
      const marked = findAll(`[${ICON_ATTR}]`, button);
      marked.slice(1).forEach((svg) => svg.removeAttribute(ICON_ATTR));
    }

  }

  markCompatNodes() {
    if (this.disposed) return;
    this.restoreCompatMarks();
    if (!this.settings.theme) return;
    const mark = (name, attr, value) => {
      for (const node of queryAllControl(document, name)) {
        if (node.hasAttribute(attr)) continue;
        node.setAttribute(attr, value);
      }
    };
    mark("badge.sidebar", "data-cx-badge", "sidebar");
    mark("badge.threadRow", "data-cx-badge", "thread");
    mark("badge.pluginEntry", "data-cx-badge", "plugin");
    mark("badge.settingsEntry", "data-cx-badge", "settings");
    mark("scroll.bottom", "data-cx-scroll-bottom", "true");
    mark("scroll.top", "data-cx-scroll-top", "true");
    const trigger = queryControl(document, "permission.trigger");
    if (trigger) trigger.setAttribute("data-cx-permission-trigger", "true");
  }

  restoreCompatMarks() {
    for (const attr of ["data-cx-badge", "data-cx-scroll-bottom", "data-cx-scroll-top", "data-cx-permission-trigger"]) {
      for (const node of findAll(`[${attr}]`)) node.removeAttribute(attr);
    }
  }

  applyCurrency() {
    if (!this.settings.cny) {
      this.restoreUsage();
      document.documentElement.setAttribute("data-cx-cny", "off");
      return;
    }
    document.documentElement.setAttribute("data-cx-cny", "on");
    this.observe();
    const replace = (text) =>
      text.replace(/\$([0-9]+(?:\.[0-9]+)?)/g, (_match, amount) =>
        cnyText(Number(amount), this.settings.rate),
      );
    const excluded = (element) =>
      Boolean(
        element.closest(
          '[data-chat-flow],[contenteditable],[data-lexical-editor],pre,code,textarea,input,[data-terminal],[data-composer-input],script,style,.cif-settings,.cset-root',
        ),
      );

    // Cover leaf amounts and amounts split across inline spans; chat/code
    // regions stay excluded and only short amount-like ancestors are marked.
    const seen = new Set();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const text = node.nodeValue || "";
      if (!text.includes("$")) continue;
      const parent = node.parentElement;
      if (!parent || excluded(parent)) continue;
      // Normally the amount is one leaf text node. Some surfaces split "$"
      // and digits across inline spans; climb a bounded number of levels to
      // the smallest element whose text is still just a short amount.
      let target = null;
      if (parent.children.length === 0 && /\$[0-9]/.test(clean(parent.textContent))) {
        target = parent;
      } else {
        let up = parent;
        for (let depth = 0; depth < 3 && up; depth += 1) {
          up = up.parentElement;
          if (!up || excluded(up)) break;
          const full = clean(up.textContent);
          if (
            /\$[0-9]/.test(full) &&
            full.length <= 80 &&
            !up.querySelector("button,input,svg,img,textarea,select")
          ) {
            target = up;
            break;
          }
        }
      }
      if (!target || seen.has(target)) continue;
      seen.add(target);
      const full = clean(target.textContent);
      if (!/\$[0-9]/.test(full)) continue;
      const converted = replace(full);
      if (converted !== full) target.setAttribute("data-cif-cny", converted);
    }

    // Drop stale marks (e.g. a value changed to a non-dollar string).
    for (const element of findAll("[data-cif-cny]")) {
      if (!/\$[0-9]/.test(element.textContent || "")) element.removeAttribute("data-cif-cny");
    }

    // Keep accessible text in sync; remember the original for restore/rate changes.
    for (const element of findAll("[aria-label],[title]")) {
      if (excluded(element)) continue;
      for (const [attribute, store] of [
        ["aria-label", "data-cif-cny-aria"],
        ["title", "data-cif-cny-title"],
      ]) {
        const value = element.getAttribute(attribute) || "";
        let original = element.getAttribute(store) || "";
        if (/\$[0-9]/.test(value)) {
          original = value;
          element.setAttribute(store, value);
        }
        if (/\$[0-9]/.test(original)) {
          const next = replace(original);
          if (element.getAttribute(attribute) !== next) {
            element.setAttribute(attribute, next);
          }
        }
      }
    }
  }

  restoreUsage() {
    for (const element of findAll("[data-cif-cny]")) element.removeAttribute("data-cif-cny");
    for (const [attribute, store] of [
      ["aria-label", "data-cif-cny-aria"],
      ["title", "data-cif-cny-title"],
    ]) {
      for (const element of findAll(`[${store}]`)) {
        const original = element.getAttribute(store);
        if (original) element.setAttribute(attribute, original);
        element.removeAttribute(store);
      }
    }
  }

  observe() {
    this.disconnectObserver();
    if (this.disposed || (!this.enabled && !this.settings.cny) || !document.body) return;
    if (typeof MutationObserver !== "function") return;
    this.observer = new MutationObserver(() => this.schedule());
    this.observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: [
        "aria-label",
        "title",
        "data-session-status",
        "data-chat-running",
        "data-cx-region",
      ],
    });
  }

  disconnectObserver() {
    try {
      this.observer?.disconnect();
    } catch {
      // ignore
    }
    this.observer = null;
  }

  schedule() {
    if (this.disposed || this.applying) return;
    this.cancelTimer();
    this.timer = setTimeout(() => {
      this.timer = null;
      this.applyAll();
    }, DEBOUNCE_MS);
  }

  cancelTimer() {
    if (this.timer !== null) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }
}

ClaudeUIController.prototype.applyAll = function applyAll() {
  if (this.disposed) return;
  this.applyIcons();
  this.applyDialog();
  this.applyTheme();
  this.applyThreadActions();
  this.applyComposer();
  this.applyCurrency();
  this.markCompatNodes();
  this.schedulePermissionI18n?.();
};

ClaudeUIController.prototype.applyDialog = function applyDialog() {
  if (this.settings.dialog) {
    document.documentElement.setAttribute("data-cx-dialog-style", "on");
    document.documentElement.setAttribute("data-cx-dialog-strength", this.settings.dialogStrength);
  } else {
    document.documentElement.removeAttribute("data-cx-dialog-style");
    document.documentElement.removeAttribute("data-cx-dialog-strength");
  }
};

ClaudeUIController.prototype.applyThreadActions = function applyThreadActions() {
  if (this.settings.threadActions) document.documentElement.removeAttribute("data-cx-hide-thread-actions");
  else document.documentElement.setAttribute("data-cx-hide-thread-actions", "on");
};

ClaudeUIController.prototype.applyComposer = function applyComposer() {
  document.documentElement.setAttribute("data-cx-composer-design", "on");
  if (this.settings.composerV2) document.documentElement.setAttribute("data-cx-composer-v2", "on");
  else document.documentElement.removeAttribute("data-cx-composer-v2");
};

ClaudeUIController.prototype.applyTheme = function applyTheme() {
  if (this.settings.theme) document.documentElement.setAttribute("data-cx-claude-ui-theme", "on");
  else document.documentElement.removeAttribute("data-cx-claude-ui-theme");
};

ClaudeUIController.prototype.isChineseLocale = function isChineseLocale() {
  const lang = (document.documentElement.lang || document.body?.lang || navigator.language || "").toLowerCase();
  return lang.startsWith("zh");
};

ClaudeUIController.prototype.observePermissionI18n = function observePermissionI18n() {
  if (this.disposed || typeof MutationObserver !== "function" || !document.body) return;
  if (!this.permissionI18nObserver) {
    this.permissionI18nObserver = new MutationObserver(() => this.schedulePermissionI18n());
    this.permissionI18nObserver.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["aria-label", "title"],
    });
  }
  if (!this.permissionLangObserver) {
    this.permissionLangObserver = new MutationObserver(() => this.schedulePermissionI18n());
    this.permissionLangObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["lang"],
    });
  }
  this.translatePermissionI18n();
};

ClaudeUIController.prototype.disconnectPermissionI18n = function disconnectPermissionI18n() {
  try { this.permissionI18nObserver?.disconnect(); } catch {}
  try { this.permissionLangObserver?.disconnect(); } catch {}
  this.permissionI18nObserver = null;
  this.permissionLangObserver = null;
  if (this.permissionI18nTimer != null) {
    clearTimeout(this.permissionI18nTimer);
    this.permissionI18nTimer = null;
  }
};

ClaudeUIController.prototype.schedulePermissionI18n = function schedulePermissionI18n() {
  if (this.disposed || this.permissionI18nApplying) return;
  if (this.permissionI18nTimer != null) clearTimeout(this.permissionI18nTimer);
  this.permissionI18nTimer = setTimeout(() => {
    this.permissionI18nTimer = null;
    this.translatePermissionI18n();
  }, 60);
};

ClaudeUIController.prototype.isVisiblePermissionNode = function isVisiblePermissionNode(node) {
  if (!node || !node.isConnected) return false;
  const rect = node.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return false;
  const style = window.getComputedStyle(node);
  return style.display !== "none" && style.visibility !== "hidden" && Number(style.opacity || "1") > 0.05;
};

ClaudeUIController.prototype.findPermissionMenus = function findPermissionMenus(trigger) {
  const menus = [];
  const triggerRect = trigger?.getBoundingClientRect?.();
  for (const menu of queryAllControl(document, "permission.menu")) {
    if (!this.isVisiblePermissionNode(menu)) continue;
    if (menu.closest("[data-chat-turn], [data-chat-flow], [data-turn-changes], [data-message-author-role]")) continue;
    const rect = menu.getBoundingClientRect();
    if (triggerRect && rect.width > 0) {
      const gap = Math.max(rect.top - triggerRect.bottom, triggerRect.top - rect.bottom, 0);
      if (gap > 560) continue;
    }
    const items = queryAllControl(menu, "permission.item");
    let hits = 0;
    for (const item of items) {
      const copy = queryControl(item, "permission.optionLabel");
      const first = copy?.querySelector(":scope > span:not([class*='description'])");
      const label = (first?.textContent || item.getAttribute("aria-label") || item.textContent || "")
        .trim()
        .split("\n")[0];
      if (permissionLabelFor(label)) hits += 1;
      if (hits >= 2) break;
    }
    if (hits >= 2) menus.push(menu);
  }
  return menus;
};

ClaudeUIController.prototype.translatePermissionTrigger = function translatePermissionTrigger(trigger) {
  if (!trigger) return;
  this.permissionI18nAttrs ||= [];
  const storeAttr = (name, next) => {
    const original = trigger.getAttribute(name);
    if (!original || original === next) return;
    const existing = this.permissionI18nAttrs.find((record) => record.node === trigger && record.name === name);
    if (existing) {
      // The host may replace title/aria between modes; keep the newest original.
      if (existing.translated !== original) existing.original = original;
      existing.translated = next;
    } else {
      this.permissionI18nAttrs.push({ node: trigger, name, original, translated: next });
    }
    trigger.setAttribute(name, next);
  };

  const aria = trigger.getAttribute("aria-label") || "";
  let nextAria = "";
  for (const prefix of [PERMISSION_PREFIX, PERMISSION_PREFIX_EN]) {
    if (aria.startsWith(prefix)) {
      const zh = permissionLabelFor(aria.slice(prefix.length).trim());
      if (zh) nextAria = PERMISSION_PREFIX + zh;
      break;
    }
  }
  if (!nextAria) {
    const zh = permissionLabelFor(aria);
    if (zh) nextAria = zh;
  }
  if (nextAria && nextAria !== aria) storeAttr("aria-label", nextAria);

  const title = trigger.getAttribute("title") || "";
  const titleZh = permissionDescriptionFor(title) || permissionLabelFor(title);
  if (titleZh && titleZh !== title) storeAttr("title", titleZh);
};

ClaudeUIController.prototype.translatePermissionTextNodes = function translatePermissionTextNodes(root) {
  if (!root) return;
  this.permissionI18nRecords ||= [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode();
  while (node) {
    const raw = node.nodeValue || "";
    const trimmed = raw.trim();
    if (trimmed && /[A-Za-z]/u.test(trimmed)) {
      const zh = permissionLabelFor(trimmed) || permissionDescriptionFor(trimmed);
      if (zh && zh !== trimmed) {
        const index = raw.indexOf(trimmed);
        const next = raw.slice(0, index) + zh + raw.slice(index + trimmed.length);
        const existing = this.permissionI18nRecords.find((record) => record.node === node);
        if (existing) {
          if (existing.translated !== raw) existing.original = raw;
          existing.translated = next;
        } else {
          this.permissionI18nRecords.push({ node, original: raw, translated: next });
        }
        node.nodeValue = next;
      }
    }
    node = walker.nextNode();
  }
};

ClaudeUIController.prototype.translatePermissionI18n = function translatePermissionI18n() {
  if (this.disposed) return;
  // Theme/enabled off or non-Chinese locale: leave the host text untouched.
  if (!this.settings?.enabled || !this.settings?.theme || !this.isChineseLocale()) {
    this.restorePermissionI18n();
    return;
  }
  this.permissionI18nApplying = true;
  try {
    const permission = queryControl(document, "permission.surface");
    const trigger =
      queryControl(permission, "permission.trigger") ||
      [...(permission?.querySelectorAll("button") || [])].find((button) => {
        const aria = button.getAttribute("aria-label") || "";
        return aria.startsWith(PERMISSION_PREFIX) || aria.startsWith(PERMISSION_PREFIX_EN);
      }) ||
      permission?.querySelector("button");
    if (trigger) this.translatePermissionTrigger(trigger);

    const roots = new Set();
    if (permission) roots.add(permission);
    for (const menu of this.findPermissionMenus(trigger)) roots.add(menu);
    for (const root of roots) this.translatePermissionTextNodes(root);
  } finally {
    this.permissionI18nApplying = false;
  }
};

ClaudeUIController.prototype.restorePermissionI18n = function restorePermissionI18n() {
  for (const record of this.permissionI18nRecords || []) {
    if (record.node) record.node.nodeValue = record.original;
  }
  this.permissionI18nRecords = [];
  for (const record of this.permissionI18nAttrs || []) {
    if (record.node) record.node.setAttribute(record.name, record.original);
  }
  this.permissionI18nAttrs = [];

  // Legacy attributes written by claude-ui <= 1.6.14.
  for (const node of findAll("[data-cx-perm-original]")) {
    const original = node.getAttribute("data-cx-perm-original");
    if (original) node.textContent = original;
    node.removeAttribute("data-cx-perm-original");
  }
  for (const node of findAll("[data-cx-perm-aria]")) {
    const original = node.getAttribute("data-cx-perm-aria");
    if (original) node.setAttribute("aria-label", original);
    node.removeAttribute("data-cx-perm-aria");
  }
  for (const node of findAll("[data-cx-perm-title]")) {
    const original = node.getAttribute("data-cx-perm-title");
    if (original) node.setAttribute("title", original);
    node.removeAttribute("data-cx-perm-title");
  }
  for (const node of findAll("[data-cx-permission-menu]")) node.removeAttribute("data-cx-permission-menu");
};

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}


function uiIsDark() {
  return (
    document.body?.hasAttribute("data-ds-dark-theme") ||
    document.documentElement.hasAttribute("data-ds-dark-theme")
  );
}

function uiCny(amount, rate) {
  return `¥${(amount * rate).toFixed(2)}`;
}

class LocalSettingsView {
  constructor(container, signal, controller) {
    this.container = container;
    this.signal = signal;
    this.controller = controller;
    this.section = "appearance";
    this.confirm = null;
    this.notice = null;
    this.unsubscribe = null;
    this.disposed = false;
    this.onKeyDown = (event) => {
      if (event.key === "Escape" && this.confirm) {
        this.confirm = null;
        this.render();
      }
    };
  }

  mount() {
    window.addEventListener("keydown", this.onKeyDown);
    this.signal?.addEventListener?.("abort", () => this.dispose(), { once: true });
    this.unsubscribe = this.controller.onChange(() => this.render());
    this.render();
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    window.removeEventListener("keydown", this.onKeyDown);
    try {
      this.unsubscribe?.();
    } catch {
      // ignore
    }
    this.container.replaceChildren();
  }

  update(patch) {
    void this.controller.updateSettings(patch);
    this.render();
  }

  card(title, description, body) {
    const card = element("section", "cset-card");
    const head = element("div", "cset-card-head");
    head.append(element("h4", "", title), element("p", "", description));
    const content = element("div", "cset-card-body");
    for (const node of body) content.append(node);
    card.append(head, content);
    return card;
  }

  row(title, description, action, extra) {
    const row = element("div", "cset-row");
    const copy = element("div", "cset-row-copy");
    copy.append(element("b", "", title), element("span", "", description));
    if (extra) copy.append(extra);
    const actionWrap = element("div", "cset-row-action");
    if (action) actionWrap.append(action);
    row.append(copy, actionWrap);
    return row;
  }

  toggle(checked, disabled, label, onChange) {
    const wrap = element("label", "cset-switch");
    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = Boolean(checked);
    input.disabled = Boolean(disabled);
    input.setAttribute("aria-label", label);
    input.addEventListener("change", () => onChange(input.checked));
    wrap.append(input, element("span", "cset-switch-track"), element("span", "cset-switch-label", checked ? "开启" : "关闭"));
    return wrap;
  }

  status(text, tone = "") {
    return element("span", `cset-value${tone ? ` ${tone}` : ""}`, text);
  }

  render({ preserveScroll = true } = {}) {
    if (this.disposed) return;
    const snapshot = this.controller.snapshot();
    const settings = snapshot.settings || {};
    const previousRoot = this.container.querySelector(".cset-root");
    const savedScroll = preserveScroll ? previousRoot?.scrollTop || 0 : 0;
    const options = closestControl(this.container, "settings.options");
    const savedOptionsScroll = preserveScroll ? options?.scrollTop || 0 : 0;
    this.container.replaceChildren();
    const root = element("div", "cset-root");
    const header = element("header", "cset-header");
    const heading = element("div");
    heading.append(
      element("h2", "cset-title", "Claude UI"),
      element("p", "cset-subtitle", "一个插件统一管理图标/字体、配色、对话、侧栏和人民币计价。"),
    );
    header.append(heading, element("span", "cset-pill", `v${snapshot.version} · 单一扩展`));
    root.append(header);
    if (snapshot.lastError) {
      root.append(element("div", "cset-notice error", snapshot.lastError));
    } else if (this.notice) {
      root.append(element("div", "cset-notice", this.notice));
    }
    const layout = element("div", "cset-layout");
    layout.append(this.renderNav(), this.renderMain(snapshot, settings));
    root.append(layout);
    if (this.confirm) root.append(this.renderConfirm());
    this.container.append(root);

    const restoreScroll = () => {
      if (this.disposed || !root.isConnected) return;
      root.scrollTop = savedScroll;
      if (options) options.scrollTop = savedOptionsScroll;
    };
    restoreScroll();
    requestAnimationFrame(restoreScroll);
  }

  renderNav() {
    const labels = [
      ["appearance", "外观"],
      ["icons", "图标与字体"],
      ["dialog", "对话"],
      ["pricing", "计价"],
      ["advanced", "高级"],
    ];
    const nav = element("nav", "cset-nav");
    nav.setAttribute("role", "tablist");
    nav.setAttribute("aria-label", "Claude UI 设置分区");
    for (const [id, label] of labels) {
      const tab = element("button", "cset-tab");
      tab.type = "button";
      tab.dataset.section = id;
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-selected", String(id === this.section));
      tab.setAttribute("tabindex", id === this.section ? "0" : "-1");
      tab.append(element("span", "cset-tab-dot"), element("span", "", label));
      tab.addEventListener("click", () => {
        this.section = id;
        this.render({ preserveScroll: false });
      });
      tab.addEventListener("keydown", (event) => {
        const index = labels.findIndex(([value]) => value === this.section);
        let next = index;
        if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % labels.length;
        else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index - 1 + labels.length) % labels.length;
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = labels.length - 1;
        else return;
        event.preventDefault();
        this.section = labels[next][0];
        this.render({ preserveScroll: false });
        this.container.querySelector(`[data-section="${this.section}"]`)?.focus({ preventScroll: true });
      });
      nav.append(tab);
    }
    return nav;
  }

  renderMain(snapshot, settings) {
    const main = element("main", "cset-main");
    const heads = {
      appearance: ["外观与主题", "Claude 配色、宿主明暗和侧栏密度。"],
      icons: ["图标与字体", "图标、字体和状态颜色。"],
      dialog: ["对话样式", "Stage 2 消息、代码、工具/Thinking 和文件变更表面。"],
      pricing: ["计价", "人民币显示和汇率；只改 UI chrome。"],
      advanced: ["高级", "单一扩展状态和恢复原生界面。"],
    }[this.section];
    const head = element("header", "cset-section-head");
    head.append(element("h3", "", heads[0]), element("p", "", heads[1]));
    main.append(head);
    if (this.section === "appearance") main.append(...this.renderAppearance(settings));
    else if (this.section === "icons") main.append(...this.renderIcons(snapshot, settings));
    else if (this.section === "dialog") main.append(...this.renderDialog(settings));
    else if (this.section === "pricing") main.append(...this.renderPricing(settings));
    else main.append(...this.renderAdvanced(snapshot, settings));
    return main;
  }

  renderAppearance(settings) {
    return [
      this.card("Claude 配色", "关闭后主界面回到 CodexHost 原生配色；Claude UI 设置页仍保留 Claude 样式。", [
        this.row(
          "Claude 配色主题",
          "同一插件内的全局暖色/字体 token；关闭后立即移除。",
          this.toggle(settings.theme, false, "Claude 配色", (checked) => this.update({ theme: checked })),
          this.status(settings.theme ? "已启用" : "已关闭", settings.theme ? "ok" : "off"),
        ),
        this.row("明暗", "跟随 CodexHost 的明暗设置；本页通过宿主变量自适应。", this.status(uiIsDark() ? "深色" : "浅色", "accent")),
      ]),
      this.card("侧栏密度", "只控制侧栏行高和间距；不改侧栏结构。", [
        this.row(
          "紧凑侧栏",
          settings.enabled ? "同一插件内的 compactSidebar 设置。" : "图标替换关闭时此项不生效；先开启图标替换。",
          this.toggle(settings.compactSidebar, !settings.enabled, "紧凑侧栏", (checked) => this.update({ compactSidebar: checked })),
          this.status(settings.compactSidebar && settings.enabled ? "已开启" : "未生效", settings.compactSidebar && settings.enabled ? "ok" : "off"),
        ),
        this.row(
          "显示置顶操作",
          "「归档会话」已恢复显示；此开关只控制「置顶会话」，「更多」始终保留。",
          this.toggle(settings.threadActions, false, "显示置顶操作", (checked) => this.update({ threadActions: checked })),
          this.status(settings.threadActions ? "显示" : "隐藏", settings.threadActions ? "ok" : "off"),
        ),
      ]),
      this.card("输入框与挂件", "输入框 v2 是布局级皮肤；挂件在主窗口运行，也可在独立设置页管理。", [
        this.row(
          "输入框 v2",
          "卡片、独立底栏与圆形发送；关闭后回退 1.4.1 皮肤（不关闭对话样式）。",
          this.toggle(settings.composerV2, false, "输入框 v2", (checked) => this.update({ composerV2: checked })),
          this.status(settings.composerV2 ? "已启用" : "已关闭", settings.composerV2 ? "ok" : "off"),
        ),
        this.row(
          "显示悬浮挂件",
          "主窗口输入框上方显示 Claude 按钮；关闭后完全移除。",
          this.toggle(settings.showWidget, false, "显示悬浮挂件", (checked) => this.update({ showWidget: checked })),
          this.status(settings.showWidget ? "显示" : "隐藏", settings.showWidget ? "ok" : "off"),
        ),
      ]),
    ];
  }

  renderIcons(snapshot, settings) {
    const fontRow = (name, loaded) =>
      this.row(name, "随图标替换一起加载；不单独切换字体。", this.status(loaded && settings.enabled ? "已加载" : "未加载", loaded && settings.enabled ? "ok" : "off"));
    return [
      this.card("图标与字体", "关闭后字体、橙色状态和紧凑侧栏失效；人民币计价独立。", [
        this.row(
          "图标替换",
          "替换侧栏、工具栏、状态和品牌 mark。",
          this.toggle(settings.enabled, false, "图标替换", (checked) => this.update({ enabled: checked })),
          this.status(settings.enabled ? "已启用" : "已关闭", settings.enabled ? "ok" : "off"),
        ),
        fontRow("Inter", snapshot.fonts?.inter),
        fontRow("JetBrains Mono", snapshot.fonts?.mono),
      ]),
      this.card("橙色状态 / 角标", "只读展示；随图标/对话样式生效。", [
        this.row("正在处理 / 状态角标", settings.enabled ? "橙色状态、spinner 和蓝色角标替换已启用。" : "图标替换关闭时使用原生颜色。", this.status(settings.enabled ? "已启用" : "未启用", settings.enabled ? "accent" : "off")),
      ]),
    ];
  }

  renderDialog(settings) {
    return [
      this.card("对话样式", "Stage 2：消息、Markdown/代码 banner、工具/Thinking、文件变更卡片和输入区表面。不重排 DOM。", [
        this.row(
          "启用 Claude 对话样式",
          "同一插件内的 dialog 开关；关闭后立即恢复原生表面。",
          this.toggle(settings.dialog, false, "对话样式", (checked) => this.update({ dialog: checked })),
          this.status(settings.dialog ? "已启用" : "已关闭", settings.dialog ? "ok" : "off"),
        ),
        this.row("消息列宽", "Stage 1 的 820px / gap 14；窄屏自动 clamp。", this.status(settings.dialog ? "820 / 14" : "原生", settings.dialog ? "accent" : "off")),
        this.row(
          "对比强度",
          "强化模式更明显的暖色气泡、代码 banner、工具/文件卡片和 composer 边框。",
          this.segmented(
            [
              ["subtle", "标准"],
              ["strong", "强化"],
            ],
            settings.dialogStrength,
            settings.dialog,
            (value) => this.update({ dialogStrength: value }),
          ),
          this.status(settings.dialog ? (settings.dialogStrength === "strong" ? "强化" : "标准") : "未启用", settings.dialog ? "accent" : "off"),
        ),
      ]),
    ];
  }

  segmented(options, value, enabled, onChange) {
    const seg = element("div", "cset-seg");
    for (const [key, label] of options) {
      const button = element("button", "", label);
      button.type = "button";
      button.setAttribute("aria-pressed", String(value === key));
      button.disabled = !enabled;
      button.addEventListener("click", () => onChange(key));
      seg.append(button);
    }
    return seg;
  }

  renderPricing(settings) {
    const disabled = false;
    const seg = element("div", "cset-seg");
    for (const [value, label] of [[true, "人民币"], [false, "美元"]]) {
      const button = element("button", "", label);
      button.type = "button";
      button.setAttribute("aria-pressed", String(Boolean(settings.cny) === value));
      button.disabled = disabled;
      button.addEventListener("click", () => this.update({ cny: value }));
      seg.append(button);
    }
    const rateWrap = element("label", "cset-rate");
    const input = document.createElement("input");
    input.type = "number";
    input.min = "0.1";
    input.max = "100";
    input.step = "0.1";
    input.value = String(settings.rate);
    input.disabled = !settings.cny;
    input.setAttribute("aria-label", "人民币汇率");
    input.addEventListener("change", () => {
      const next = Number(input.value);
      if (!Number.isFinite(next) || next < 0.1 || next > 100) {
        this.notice = "汇率需在 0.1 到 100 之间。";
        this.render();
        return;
      }
      this.update({ rate: next });
    });
    rateWrap.append(element("span", "", "1 USD ="), input, element("span", "", "CNY"));
    const preview = settings.cny ? uiCny(0.313, Number(settings.rate)) : "0.313 USD";
    return [
      this.card("人民币计价", "只替换 UI chrome 里的美元金额；消息正文、代码块、编辑器和终端不动。", [
        this.row("显示货币", settings.cny ? "独立于图标层：切换 composer 用量条、用量对话框和设置页价格等叶子文本。" : "关闭后恢复美元。", seg, this.status(settings.cny ? "CNY" : "USD", settings.cny ? "accent" : "off")),
        this.row("汇率", "默认 7.2；修改后 composer/用量对话框立即更新。", rateWrap),
        this.row("预览", "按当前汇率显示 0.313 USD 的等值金额。", element("span", "cset-preview", settings.cny ? `0.313 USD → ${preview}` : "0.313 USD")),
      ]),
    ];
  }

  renderAdvanced(snapshot, settings) {
    const table = element("table", "cset-table");
    const head = element("thead");
    const hr = element("tr");
    hr.append(element("th", "", "功能"), element("th", "", "状态"));
    head.append(hr);
    const body = element("tbody");
    for (const [label, value] of [
      ["图标与字体", settings.enabled],
      ["Claude 配色", settings.theme],
      ["对话样式", settings.dialog],
      ["紧凑侧栏", settings.compactSidebar],
      ["人民币计价", settings.cny],
      ["输入框 v2", settings.composerV2],
      ["悬浮挂件", settings.showWidget],
    ]) {
      const tr = element("tr");
      const name = element("td");
      name.append(element("span", `cset-dot${value ? " on" : ""}`), element("span", "", label));
      tr.append(name, element("td", "", value ? "开启" : "关闭"));
      body.append(tr);
    }
    table.append(head, body);
    const reset = element("button", "cset-button cset-button-danger", "恢复原生界面");
    reset.type = "button";
    reset.addEventListener("click", () => {
      this.confirm = {
        title: "恢复原生界面？",
        body: "将关闭 Claude 配色、图标/字体、对话样式、输入框 v2、悬浮挂件、紧凑侧栏和人民币计价。扩展不会卸载。",
        confirmLabel: "恢复原生",
      };
      this.render();
    });
    const compat = snapshot.compat || {};
    const compatTone = (compat.criticalMissing || 0) > 0 ? "off" : "ok";
    const compatText = compat.total
      ? `兼容性：${compat.missing} 项缺失 / ${compat.degraded} 项降级`
      : "兼容性：尚未探测";
    const compatNote = compat.total
      ? `关键缺失 ${compat.criticalMissing || 0} 项；共 ${compat.total} 项`
      : "宿主更新后点击重新探测";
    const reprobe = element("button", "cset-button", "重新探测");
    reprobe.type = "button";
    reprobe.addEventListener("click", () => {
      this.controller.probeCompat();
      this.notice = "已重新探测宿主控件。";
      this.render();
    });
    return [
      this.card("单一扩展状态", `claude-ui v${snapshot.version}。所有 Claude 功能都在这个扩展内。`, [
        this.row("扩展", "不再依赖外部 Claude 子扩展分别启用。", this.status("claude-ui", "accent")),
        this.row("状态表", "当前功能开关。", element("span", "cset-note", "只读")),
        table,
        this.row("说明", "claude-shell-remap 仍是独立扩展，当前 mode off；本插件不接管它的布局重排。", this.status("off", "off")),
      ]),
      this.card("宿主控件兼容性", "选择器注册表 + 主动探测；控件缺失时降级而不是崩溃。Web 控制台可查看 window.__CLAUDE_UI_COMPAT__。", [
        this.row("兼容性状态", compatNote, this.status(compatText, compatTone)),
        this.row("重新探测", "宿主更新后可随时重跑；不会改动宿主 DOM。", reprobe),
      ]),
      this.card("恢复原生", "会弹出确认；只关闭功能，不卸载扩展。", [
        this.row("一键恢复原生界面", "关闭配色、图标/字体、对话、输入框 v2、悬浮挂件、紧凑侧栏和人民币计价。", reset),
      ]),
    ];
  }

  renderConfirm() {
    const backdrop = element("div", "cset-modal-backdrop");
    backdrop.addEventListener("mousedown", (event) => {
      if (event.target === backdrop) {
        this.confirm = null;
        this.render();
      }
    });
    const modal = element("div", "cset-modal");
    modal.setAttribute("role", "alertdialog");
    modal.setAttribute("aria-modal", "true");
    modal.append(element("h4", "", this.confirm.title), element("p", "", this.confirm.body));
    const actions = element("div", "cset-modal-actions");
    const cancel = element("button", "cset-button", "取消");
    cancel.type = "button";
    cancel.addEventListener("click", () => {
      this.confirm = null;
      this.render();
    });
    const ok = element("button", "cset-button cset-button-danger", this.confirm.confirmLabel);
    ok.type = "button";
    ok.addEventListener("click", () => {
      this.confirm = null;
      this.section = "advanced";
      void this.controller.updateSettings({
        enabled: false,
        cny: false,
        rate: 7.2,
        compactSidebar: false,
        dialog: false,
        dialogStrength: "strong",
        theme: false,
        threadActions: true,
        composerV2: false,
        showWidget: false,
      });
      this.render();
    });
    actions.append(cancel, ok);
    modal.append(actions);
    backdrop.append(modal);
    queueMicrotask(() => ok.focus());
    return backdrop;
  }
}

export function activate(api) {
  const controller = new ClaudeUIController(api);
  let settingsDispose = null;
  let disposed = false;
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    try {
      settingsDispose?.();
    } catch (error) {
      console.error("[claude-ui] settings dispose failed", error);
    }
    settingsDispose = null;
    controller.dispose();
  };
  try {
    api.track?.(dispose);
    api.signal?.addEventListener?.("abort", dispose, { once: true });
  } catch (error) {
    console.error("[claude-ui] track setup failed", error);
  }
  controller
    .start()
    .then(() => {
      if (disposed || api.signal?.aborted) return;
      try {
        settingsDispose = api.settings?.registerPage?.({
          id: "claude-ui",
          title: { en: "Claude UI", "zh-CN": "Claude UI" },
          render: (container, signal) => {
            const view = new LocalSettingsView(container, signal, controller);
            view.mount();
            return () => view.dispose();
          },
        });
      } catch (error) {
        console.error("[claude-ui] settings page registration failed", error);
      }
    })
    .catch((error) => console.error("[claude-ui] start failed", error));
  return dispose;
}
