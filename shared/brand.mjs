/*!
 * Claude UI — In-Place Top-Left CodexHost -> Claude Brand Replacement (shared ESM module)
 *
 * Ported from claude-style 1.7.5 (desktop/index.js, "In-Place Top-Left CodexHost ->
 * Claude Brand Replacement" + shared/effects.mjs) into a standalone ESM module.
 *
 * - No external images, no innerHTML for SVG (createElementNS only).
 * - React safe: never replaces or reparents host nodes; only adds data-* attributes
 *   and its own fixed overlay node.
 * - Exports { BRAND_CSS, createBrandController }.
 * - options.monochrome: true uses the dark/light text color for both mark and word.
 *
 * Controller options:
 *   { doc, overlayRoot, getSettings, isDark?, getLocale?, monochrome? }
 *   - overlayRoot: caller-owned fixed container already mounted to <body>.
 *   - getSettings(): returns settings; replaceBrand !== false enables the brand
 *     (missing/undefined defaults to true).
 *   - isDark(): optional; otherwise body[data-ds-dark-theme], data-theme and
 *     prefers-color-scheme are inspected.
 *   - getLocale(): optional; used for the overlay's accessible label.
 */

  import {
    HOST_CONTROLS,
    queryControl,
    queryAllControl,
  } from "./compat.mjs";

  var SVG_NS = "http://www.w3.org/2000/svg";

  var BRAND_TEXT_PATTERN = new RegExp(
    (HOST_CONTROLS["brand.text"].semantic.patterns || ["^(?:codex\\s*host(?:\\s*(?:web|desktop|app))?|host)$"])[0],
    "i"
  );

  /** Claude sunburst mark, viewBox "0 0 148.09 148.18". */
  var CLAUDE_MARK_PATH = "m 105.01,322.07 29.14,-16.35 0.49,-1.42 -0.49,-0.79 h -1.42 l -4.87,-0.3 -16.65,-0.45 -14.44,-0.6 -13.99,-0.75 -3.52,-0.75 -3.3,-4.35 0.34,-2.17 2.96,-1.99 4.24,0.37 9.37,0.64 14.06,0.97 10.2,0.6 15.11,1.57 h 2.4 l 0.34,-0.97 -0.82,-0.6 -0.64,-0.6 -14.55,-9.86 -15.75,-10.42 -8.25,-6 -4.46,-3.04 -2.25,-2.85 -0.97,-6.22 4.05,-4.46 5.44,0.37 1.39,0.37 5.51,4.24 11.77,9.11 15.37,11.32 2.25,1.87 0.9,-0.64 0.11,-0.45 -1.01,-1.69 -8.36,-15.11 -8.92,-15.37 -3.97,-6.37 -1.05,-3.82 c -0.37,-1.57 -0.64,-2.89 -0.64,-4.5 l 4.61,-6.26 2.55,-0.82 6.15,0.82 2.59,2.25 3.82,8.74 6.19,13.76 9.6,18.71 2.81,5.55 1.5,5.14 0.56,1.57 h 0.97 v -0.9 l 0.79,-10.54 1.46,-12.94 1.42,-16.65 0.49,-4.69 2.32,-5.62 4.61,-3.04 3.6,1.72 2.96,4.24 -0.41,2.74 -1.76,11.44 -3.45,17.92 -2.25,12 h 1.31 l 1.5,-1.5 6.07,-8.06 10.2,-12.75 4.5,-5.06 5.25,-5.59 3.37,-2.66 h 6.37 l 4.69,6.97 -2.1,7.2 -6.56,8.32 -5.44,7.05 -7.8,10.5 -4.87,8.4 0.45,0.67 1.16,-0.11 17.62,-3.75 9.52,-1.72 11.36,-1.95 5.14,2.4 0.56,2.44 -2.02,4.99 -12.15,3 -14.25,2.85 -21.22,5.02 -0.26,0.19 0.3,0.37 9.56,0.9 4.09,0.22 h 10.01 l 18.64,1.39 4.87,3.22 2.92,3.94 -0.49,3 -7.5,3.82 -10.12,-2.4 -23.62,-5.62 -8.1,-2.02 h -1.12 v 0.67 l 6.75,6.6 12.37,11.17 15.49,14.4 0.79,3.56 -1.99,2.81 -2.1,-0.3 -13.61,-10.24 -5.25,-4.61 -11.89,-10.01 h -0.79 v 1.05 l 2.74,4.01 14.47,21.75 0.75,6.67 -1.05,2.17 -3.75,1.31 -4.12,-0.75 -8.47,-11.89 -8.74,-13.39 -7.05,-12 -0.86,0.49 -4.16,44.81 -1.95,2.29 -4.5,1.72 -3.75,-2.85 -1.99,-4.61 1.99,-9.11 2.4,-11.89 1.95,-9.45 1.76,-11.74 1.05,-3.9 -0.07,-0.26 -0.86,0.11 -8.85,12.15 -13.46,18.19 -10.65,11.4 -2.55,1.01 -4.42,-2.29 0.41,-4.09 2.47,-3.64 14.74,-18.75 8.89,-11.62 5.74,-6.71 -0.04,-0.97 h -0.34 l -39.15,25.42 -6.97,0.9 -3,-2.81 0.37,-4.61 1.42,-1.5 11.77,-8.1 -0.04,0.04 z";
  /** Claude serif wordmark, viewBox "177.76 14.09 512.22 121.54". */
  var CLAUDE_WORD_PATH = "m 317.73,349.33 c -18.82,0 -31.69,-10.5 -37.76,-26.66 -3.17,-8.42 -4.74,-17.36 -4.61,-26.36 0,-27.11 12.15,-45.94 39,-45.94 18.04,0 29.17,7.87 35.51,26.66 h 7.72 l -1.05,-25.91 c -10.8,-6.97 -24.3,-10.5 -40.72,-10.5 -23.14,0 -42.82,10.35 -53.77,29.02 -5.66,9.86 -8.53,21.07 -8.32,32.44 0,20.74 9.79,39.11 28.16,49.31 10.06,5.37 21.34,8.04 32.74,7.72 17.92,0 32.14,-3.41 44.74,-9.37 l 3.26,-28.57 h -7.87 c -4.72,13.05 -10.35,20.89 -19.69,25.05 -4.57,2.06 -10.35,3.11 -17.32,3.11 z m 81.18,-98.96 0.75,-12.75 h -5.32 l -23.7,7.12 v 3.86 l 10.5,4.87 v 89.17 c 0,6.07 -3.11,7.42 -11.25,8.44 v 6.52 h 40.31 v -6.52 c -8.17,-1.01 -11.25,-2.36 -11.25,-8.44 V 250.4 l -0.04,-0.04 z m 160.31,108.75 h 3.11 l 27.26,-5.17 v -6.67 l -3.82,-0.3 c -6.37,-0.6 -8.02,-1.91 -8.02,-7.12 v -47.55 l 0.75,-15.26 h -4.31 l -25.76,3.71 v 6.52 l 2.51,0.45 c 6.97,1.01 9.04,2.96 9.04,7.84 v 42.37 c -6.67,5.17 -13.05,8.44 -20.62,8.44 -8.4,0 -13.61,-4.27 -13.61,-14.25 v -39.79 l 0.75,-15.26 h -4.42 l -25.8,3.71 v 6.52 l 2.66,0.45 c 6.97,1.01 9.04,2.96 9.04,7.84 v 39.11 c 0,16.57 9.37,24.45 24.3,24.45 11.4,0 20.74,-6.07 27.75,-14.51 l -0.75,14.51 -0.04,-0.04 z M 484.3,306.36 c 0,-21.19 -11.25,-29.32 -31.57,-29.32 -17.92,0 -30.94,7.42 -30.94,19.72 0,3.67 1.31,6.49 3.97,8.44 l 13.65,-1.8 c -0.6,-4.12 -0.9,-6.64 -0.9,-7.69 0,-6.97 3.71,-10.5 11.25,-10.5 11.14,0 16.76,7.84 16.76,20.44 v 4.12 l -28.12,8.44 c -9.37,2.55 -14.7,4.76 -18.26,9.94 -1.89,3.17 -2.8,6.82 -2.62,10.5 0,12 8.25,20.47 22.35,20.47 10.2,0 19.24,-4.61 27.11,-13.35 2.81,8.74 7.12,13.35 14.81,13.35 6.22,0 11.85,-2.51 16.87,-7.42 l -1.5,-5.17 c -2.17,0.6 -4.27,0.9 -6.49,0.9 -4.31,0 -6.37,-3.41 -6.37,-10.09 v -30.97 z m -36,40.76 c -7.69,0 -12.45,-4.46 -12.45,-12.3 0,-5.32 2.51,-8.44 7.87,-10.24 l 22.8,-7.24 v 21.9 c -7.27,5.51 -11.55,7.87 -18.22,7.87 z m 237.36,6.82 v -6.67 l -3.86,-0.3 c -6.37,-0.6 -7.99,-1.91 -7.99,-7.12 v -89.47 l 0.75,-12.75 h -5.36 l -23.7,7.12 v 3.86 l 10.5,4.87 v 29.32 c -5.91,-4.05 -12.98,-6.08 -20.14,-5.77 -23.55,0 -41.92,17.92 -41.92,44.74 0,22.09 13.2,37.35 34.95,37.35 11.25,0 21.04,-5.47 27.11,-13.95 l -0.75,13.95 h 3.15 l 27.26,-5.17 v 0 z m -49.35,-68.02 c 11.25,0 19.69,6.52 19.69,18.52 v 33.75 c -5.18,5.16 -12.23,8 -19.54,7.87 -16.12,0 -24.3,-12.75 -24.3,-29.77 0,-19.12 9.34,-30.37 24.15,-30.37 z M 743.3,302.8 c -2.1,-9.9 -8.17,-15.52 -16.61,-15.52 -12.6,0 -21.34,9.49 -21.34,23.1 0,20.14 10.65,33.19 27.86,33.19 11.48,-0.12 22.04,-6.33 27.71,-16.31 l 5.02,1.35 c -2.25,17.47 -18.07,30.52 -37.5,30.52 -22.8,0 -38.51,-16.87 -38.51,-40.87 0,-24 17.06,-41.21 39.86,-41.21 17.02,0 29.02,10.24 32.89,28.01 l -59.4,18.22 v -8.02 l 40.01,-12.41 v -0.04 z";

  var BRAND_COLOR = "#D97757";
  var TEXT_LIGHT = "#141413";
  var TEXT_DARK = "#FDFDFD";

  var SCAN_INTERVAL_MS = 1000; // full rescan at least once per second (<= 1.2s)
  var CACHE_TTL_MS = 900;
  var MUTATION_DEBOUNCE_MS = 80;

  var BRAND_CSS = `/* Claude UI — top-left CodexHost -> Claude brand replacement.
   Ported from claude-style 1.7.5. All names use the cx-brand- prefix. */

[data-cx-brand-host="true"],
[data-cx-brand-host="true"] *,
[data-cx-brand-hide="true"],
[data-cx-brand-hide="true"] *,
[data-cx-claude-ui-brand-host],
[data-cx-claude-ui-brand-host] *,
[data-cx-claude-ui-brand-hide],
[data-cx-claude-ui-brand-hide] *,
[data-cx-ext-claude-ui-brand-host],
[data-cx-ext-claude-ui-brand-host] *,
[data-cx-ext-claude-ui-brand-hide],
[data-cx-ext-claude-ui-brand-hide] * {
  opacity: 0 !important;
  color: transparent !important;
  fill: transparent !important;
  stroke: transparent !important;
}

/* Web surface: when the in-place overlay is visible, never paint the
   icon-layer fallback (data-cif-*). The host container mark is authoritative;
   this rule covers stale icon-layer marks from a previous generation. */
body:has(.cx-brand-overlay[data-hidden="false"]) [data-cif-icon="sunburst"],
body:has(.cx-brand-overlay[data-hidden="false"]) [data-cif-brand-word],
body:has(.cx-brand-rail[data-hidden="false"]) [data-cif-icon="sunburst"],
body:has(.cx-brand-rail[data-hidden="false"]) [data-cif-brand-word] {
  visibility: hidden !important;
}

.cx-brand-overlay {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 30;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  pointer-events: none;
  transform: translate3d(var(--cx-brand-x, 16px), var(--cx-brand-y, 12px), 0);
  white-space: nowrap;
}

.cx-brand-overlay[data-hidden="true"] {
  display: none;
}

/* Compact mark for the collapsed icon rail (sidebar width < 140px). */
.cx-brand-rail {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 30;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  pointer-events: none;
  transform: translate3d(var(--cx-brand-rail-x, 6px), var(--cx-brand-rail-y, 12px), 0);
}

.cx-brand-rail[data-hidden="true"] {
  display: none;
}

.cx-brand-rail[data-inline="true"] {
  position: static;
  transform: none;
  display: inline-flex;
  flex: 0 0 auto;
  vertical-align: middle;
  align-self: center;
  margin-right: 8px;
}

.cx-brand-mark,
.cx-brand-word {
  display: block;
  flex: 0 0 auto;
}`;

  function createBrandController(options) {
    var opts = options || {};
    var doc = opts.doc || (typeof document !== "undefined" ? document : null);
    if (!doc || typeof doc.createElement !== "function") {
      throw new Error("ClaudeUiBrand: options.doc is required");
    }
    var overlayRoot = opts.overlayRoot || doc.body;
    if (!overlayRoot || typeof overlayRoot.appendChild !== "function") {
      throw new Error("ClaudeUiBrand: options.overlayRoot must be an element");
    }
    var getSettings = typeof opts.getSettings === "function"
      ? opts.getSettings
      : function () { return {}; };
    var getLocale = typeof opts.getLocale === "function"
      ? opts.getLocale
      : function () { return ""; };
    var monochrome = Boolean(opts.monochrome);
    var api = opts.api || null;
    var win = doc.defaultView || (typeof window !== "undefined" ? window : null);

    // Only one brand overlay may exist at a time (hot reload / remount).
    var staleOverlays = doc.querySelectorAll(".cx-brand-overlay");
    for (var so = 0; so < staleOverlays.length; so += 1) {
      if (!overlayRoot.contains(staleOverlays[so])) staleOverlays[so].remove();
    }

    var overlay = doc.createElement("div");
    overlay.className = "cx-brand-overlay";
    overlay.setAttribute("data-cx-brand-overlay", "true");
    overlay.setAttribute("data-hidden", "true");
    overlay.setAttribute("role", "img");
    overlay.setAttribute("aria-label", "Claude");
    overlayRoot.appendChild(overlay);

    var rail = doc.createElement("div");
    rail.className = "cx-brand-rail";
    rail.setAttribute("data-cx-brand-rail", "true");
    rail.setAttribute("data-hidden", "true");
    rail.setAttribute("role", "img");
    rail.setAttribute("aria-label", "Claude");
    overlayRoot.appendChild(rail);

    var destroyed = false;
    var renderedMode = "";
    var railRenderedMode = "";
    var lastScanAt = 0;
    var cachedTargets = [];
    var cachedSiblings = [];
    var scheduledHandle = 0;
    var intervalHandle = 0;
    var contentObserver = null;
    var themeObserver = null;
    var sidebarObserver = null;
    var sidebarResizeObserver = null;
    var observedSidebar = null;
    var mediaQuery = null;
    var onMediaChange = null;

    // --- settings / theme ---------------------------------------------------

    function readSettings() {
      try {
        var settings = getSettings();
        return settings && typeof settings === "object" ? settings : {};
      } catch (err) {
        return {};
      }
    }

    function isEnabled() {
      var settings = readSettings();
      if (!settings || typeof settings !== "object") return true;
      return settings.replaceBrand !== false;
    }

    function isSidebarCollapsed() {
      var sidebar = doc.querySelector("[data-cx-region='sidebar']");
      if (!sidebar) return false;
      var rect = sidebar.getBoundingClientRect();
      return rect.width > 0 && rect.width < 140;
    }

    function isForcedRail() {
      var sidebar = doc.querySelector("[data-cx-region='sidebar']");
      if (!sidebar) return false;
      var rect = sidebar.getBoundingClientRect();
      return rect.width > 0 && rect.width < 40;
    }

    function isVisibleElement(node) {
      if (!node || !node.isConnected) return false;
      var rect = node.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return false;
      var style = win.getComputedStyle(node);
      return style.display !== "none" && style.visibility !== "hidden" && Number(style.opacity || "1") > 0.05;
    }

    function findTitleAnchor() {
      var topbar = doc.querySelector("[data-cx-region='topbar']");
      if (!topbar || !isVisibleElement(topbar)) return null;
      var selectors = [
        "[data-slot='conversation.session.header.lineage'] [class*='_crumb']",
        "[class*='_crumbs'] [class*='_crumb']",
        "[class*='_crumb']",
        ".topbar-title",
        "[class*='_titleCluster']",
        "[class*='_titleRow']"
      ];
      for (var i = 0; i < selectors.length; i += 1) {
        var nodes = topbar.querySelectorAll(selectors[i]);
        for (var n = 0; n < nodes.length; n += 1) {
          var node = nodes[n];
          if (!isVisibleElement(node)) continue;
          if (String(node.textContent || "").trim()) return node;
        }
      }
      return null;
    }

    function positionRail() {
      var topbar = doc.querySelector("[data-cx-region='topbar']");
      var topbarRect = topbar ? topbar.getBoundingClientRect() : null;
      var anchor = findTitleAnchor();
      var anchorRect = anchor ? anchor.getBoundingClientRect() : null;
      var x = anchorRect ? anchorRect.left - 26 : (topbarRect ? topbarRect.left + 8 : 6);
      var y = anchorRect
        ? anchorRect.top + anchorRect.height / 2 - 10
        : (topbarRect ? topbarRect.top + topbarRect.height / 2 - 10 : 12);
      if (topbarRect) x = Math.max(topbarRect.left + 8, x);
      x = Math.max(4, Math.min((win.innerWidth || 1024) - 24, Math.round(x)));
      y = Math.max(4, Math.min((win.innerHeight || 768) - 24, Math.round(y)));
      rail.style.setProperty("--cx-brand-rail-x", x + "px");
      rail.style.setProperty("--cx-brand-rail-y", y + "px");
    }

    function railSettingsAllowed() {
      var settings = readSettings();
      return settings.replaceBrand !== false && settings.enabled !== false && settings.theme !== false;
    }

    function clearRailContent() {
      while (rail.firstChild) rail.removeChild(rail.firstChild);
    }

    function renderRail() {
      var dark = resolveDark();
      var mode = dark ? "dark" : "light";
      if (mode === railRenderedMode && rail.childElementCount === 1) return;
      railRenderedMode = mode;
      var markColor = monochrome ? (dark ? TEXT_DARK : TEXT_LIGHT) : BRAND_COLOR;
      clearRailContent();
      rail.appendChild(createSvg(
        "0 0 148.09 148.18", CLAUDE_MARK_PATH, markColor, 20, 20, "mark"
      ));
    }

    function hideRail() {
      rail.setAttribute("data-hidden", "true");
      rail.removeAttribute("data-inline");
      if (overlayRoot && rail.parentElement && rail.parentElement !== overlayRoot && typeof overlayRoot.appendChild === "function") {
        overlayRoot.appendChild(rail);
      }
    }

    function showRail() {
      renderRail();
      var anchor = findTitleAnchor();
      if (anchor) {
        rail.setAttribute("data-inline", "true");
        if (rail.parentElement !== anchor || rail.nextSibling !== anchor.firstChild) {
          anchor.insertBefore(rail, anchor.firstChild);
        }
      } else {
        rail.removeAttribute("data-inline");
        if (overlayRoot && rail.parentElement !== overlayRoot) overlayRoot.appendChild(rail);
        positionRail();
      }
      hideOverlay();
      rail.setAttribute("data-hidden", "false");
    }

    function watchSidebar() {
      var sidebar = doc.querySelector("[data-cx-region='sidebar']");
      if (sidebar === observedSidebar) return;
      if (sidebarResizeObserver) {
        sidebarResizeObserver.disconnect();
        sidebarResizeObserver = null;
      }
      if (sidebarObserver) {
        sidebarObserver.disconnect();
        sidebarObserver = null;
      }
      observedSidebar = sidebar;
      if (!sidebar) return;
      var ResizeObserverCtor = win && win.ResizeObserver;
      if (ResizeObserverCtor) {
        sidebarResizeObserver = new ResizeObserverCtor(function () { scheduleSync(); });
        sidebarResizeObserver.observe(sidebar);
      }
      var MutationObserverCtor = (win && win.MutationObserver) ||
        (typeof MutationObserver !== "undefined" ? MutationObserver : null);
      if (MutationObserverCtor) {
        sidebarObserver = new MutationObserverCtor(function () { scheduleSync(); });
        sidebarObserver.observe(sidebar, {
          attributes: true,
          attributeFilter: ["class", "style", "data-state", "data-collapsed", "data-sidebar-state", "aria-expanded"]
        });
      }
    }

    function readDarkAttribute(el) {
      if (!el || typeof el.getAttribute !== "function") return null;
      var value = el.getAttribute("data-ds-dark-theme");
      if (value === null) return null;
      value = String(value).toLowerCase();
      return value !== "false" && value !== "0" && value !== "off" && value !== "light";
    }

    function resolveDark() {
      if (typeof opts.isDark === "function") {
        try {
          return Boolean(opts.isDark());
        } catch (err) {
          // fall through to DOM detection
        }
      }
      var body = doc.body;
      var root = doc.documentElement;

      var bodyDark = readDarkAttribute(body);
      if (bodyDark !== null) return bodyDark;
      var rootDark = readDarkAttribute(root);
      if (rootDark !== null) return rootDark;

      var theme = String(
        (body && body.getAttribute("data-theme")) ||
        (root && root.getAttribute("data-theme")) ||
        ""
      ).toLowerCase();
      if (theme === "dark") return true;
      if (theme === "light") return false;

      if ((body && body.classList && body.classList.contains("dark")) ||
          (root && root.classList && root.classList.contains("dark"))) {
        return true;
      }

      try {
        if (win && typeof win.matchMedia === "function" &&
            win.matchMedia("(prefers-color-scheme: dark)").matches) {
          return true;
        }
      } catch (err) {
        // ignore
      }
      return false;
    }

    function brandAriaLabel() {
      var locale = "";
      try {
        locale = String(getLocale() || "");
      } catch (err) {
        locale = "";
      }
      return locale.toLowerCase().indexOf("zh") === 0 ? "Claude 标志" : "Claude logo";
    }

    // --- overlay rendering --------------------------------------------------

    function createSvg(viewBox, pathData, fill, width, height, part) {
      var svg = doc.createElementNS(SVG_NS, "svg");
      svg.setAttribute("viewBox", viewBox);
      svg.setAttribute("width", String(width));
      svg.setAttribute("height", String(height));
      svg.setAttribute("aria-hidden", "true");
      svg.setAttribute("focusable", "false");
      svg.setAttribute("class", "cx-brand-" + part);
      svg.setAttribute("data-cx-brand-part", part);
      svg.style.display = "block";
      svg.style.flex = "0 0 auto";

      var group = doc.createElementNS(SVG_NS, "g");
      group.setAttribute("transform", "translate(-75.96,-223.53)");

      var path = doc.createElementNS(SVG_NS, "path");
      path.setAttribute("d", pathData);
      path.setAttribute("fill", fill);
      group.appendChild(path);
      svg.appendChild(group);
      return svg;
    }

    function clearOverlayContent() {
      while (overlay.firstChild) overlay.removeChild(overlay.firstChild);
    }

    function renderBrand() {
      var dark = resolveDark();
      var label = brandAriaLabel();
      var mode = (dark ? "dark|" : "light|") + label;
      if (mode === renderedMode && overlay.childElementCount === 2) return;
      renderedMode = mode;
      overlay.setAttribute("aria-label", label);
      overlay.setAttribute("data-cx-brand-theme", dark ? "dark" : "light");
      var wordColor = dark ? TEXT_DARK : TEXT_LIGHT;
      var markColor = monochrome ? wordColor : BRAND_COLOR;
      clearOverlayContent();
      overlay.appendChild(createSvg(
        "0 0 148.09 148.18", CLAUDE_MARK_PATH, markColor, 20, 20, "mark"
      ));
      overlay.appendChild(createSvg(
        "177.76 14.09 512.22 121.54", CLAUDE_WORD_PATH, wordColor, 74, 18, "word"
      ));
    }

    function hideOverlay() {
      overlay.setAttribute("data-hidden", "true");
    }

    function placeOverlay(anchor, hiddenSiblings) {
      var rect = anchor.getBoundingClientRect();
      var left = rect.left;
      var top = rect.top;
      var bottom = rect.bottom;
      for (var i = 0; i < hiddenSiblings.length; i += 1) {
        var sibling = hiddenSiblings[i];
        if (!sibling || !sibling.isConnected) continue;
        var siblingRect = sibling.getBoundingClientRect();
        if (siblingRect.width <= 0 && siblingRect.height <= 0) continue;
        if (siblingRect.left < left) left = siblingRect.left;
        if (siblingRect.top < top) top = siblingRect.top;
        if (siblingRect.bottom > bottom) bottom = siblingRect.bottom;
      }
      overlay.setAttribute("data-hidden", "false");
      var overlayHeight = overlay.offsetHeight || 20;
      var centerY = top + (bottom - top) / 2;
      overlay.style.setProperty("--cx-brand-x", Math.max(8, Math.round(left)) + "px");
      overlay.style.setProperty("--cx-brand-y", Math.max(6, Math.round(centerY - overlayHeight / 2)) + "px");
    }

    // --- host discovery -----------------------------------------------------

    function insideOwnOverlay(el) {
      if (!el) return false;
      if (overlay === el || (overlay.contains && overlay.contains(el))) return true;
      if (overlayRoot !== doc.body && overlayRoot.contains && overlayRoot.contains(el)) return true;
      return false;
    }

    function isValidBrandRect(el) {
      if (!el || typeof el.matches !== "function") return false;
      if (insideOwnOverlay(el)) return false;
      if (el.matches('aside, nav, main, [role="dialog"], [role="navigation"], [data-cx-region="sidebar"]')) return false;
      if (el.querySelector('[role="treeitem"], [role="listitem"], [data-chat-turn]')) return false;
      var computed;
      try {
        computed = win.getComputedStyle(el);
      } catch (err) {
        return false;
      }
      if (!computed || computed.display === "none" || computed.visibility === "hidden") return false;
      var rect = el.getBoundingClientRect();
      return (
        rect.width > 0 &&
        rect.width <= 320 &&
        rect.height > 0 &&
        rect.height <= 96 &&
        rect.top >= -4 &&
        rect.top < 120 &&
        rect.bottom > 0 &&
        rect.left >= -4 &&
        rect.left < 380
      );
    }

    function findBrandTargets() {
      var found = [];
      var hideSiblings = [];
      var seen = new Set();
      var body = doc.body;
      if (!body) return { found: found, hideSiblings: hideSiblings };

      function isButtonLike(el) {
        return Boolean(el && typeof el.matches === "function" &&
          el.matches("button, [role='button'], a[href]"));
      }

      function pushTarget(el) {
        if (!el || seen.has(el)) return;
        if (isButtonLike(el)) return;
        for (var i = 0; i < found.length; i += 1) {
          if (found[i] === el || found[i].contains(el) || el.contains(found[i])) return;
        }
        seen.add(el);
        found.push(el);
      }

      function commonAncestor(a, b) {
        var ancestors = new Set();
        var node = a;
        while (node) {
          ancestors.add(node);
          node = node.parentElement;
        }
        node = b;
        while (node) {
          if (ancestors.has(node)) return node;
          node = node.parentElement;
        }
        return null;
      }

      function nearestStructuredContainer(start, requireMark) {
        var node = start;
        while (node && node !== body && node !== doc.documentElement) {
          if (!isButtonLike(node) && isValidBrandRect(node)) {
            var text = String(node.textContent || "").replace(/\s+/g, " ").trim();
            var hasMark = Boolean(node.querySelector("svg, img, [data-slot='sidebar.brand.mark']"));
            if (text && (!requireMark || hasMark)) return node;
          }
          node = node.parentElement;
        }
        return null;
      }

      // 0. Structured CodexHost web brand: data-slot mark/name are often 0x0.
      // Use their visible common ancestor (e.g. span._brandIdentity), never the button.
      var markSlot = queryControl(doc, "brand.mark");
      var nameSlot = queryControl(doc, "brand.name");
      if (markSlot && nameSlot) {
        var common = commonAncestor(markSlot, nameSlot);
        if (common && !isButtonLike(common) && isValidBrandRect(common)) {
          pushTarget(common);
        } else {
          var structuredFallback =
            nearestStructuredContainer(nameSlot.parentElement, true) ||
            nearestStructuredContainer(nameSlot, false);
          if (structuredFallback) pushTarget(structuredFallback);
        }
      }
      var brandSlot = queryControl(doc, "brand.slot");
      if (brandSlot && isValidBrandRect(brandSlot)) pushTarget(brandSlot);

      // 1. Explicit sidebar brand hooks used by CodexHost / similar shells.
      var direct = queryAllControl(doc, "brand.container");
      for (var d = 0; d < direct.length; d += 1) {
        if (isValidBrandRect(direct[d])) pushTarget(direct[d]);
      }

      // 2. Text nodes in the top-left corner: CodexHost / Codex Host [Web|Desktop|App].
      var walker = null;
      try {
        walker = doc.createTreeWalker(body, (win && win.NodeFilter ? win.NodeFilter.SHOW_TEXT : 4));
      } catch (err) {
        walker = null;
      }
      if (walker) {
        var textNode = walker.nextNode();
        while (textNode) {
          var raw = String(textNode.nodeValue || "").replace(/\s+/g, " ").trim();
          if (raw && raw.length <= 28 && BRAND_TEXT_PATTERN.test(raw)) {
            var el = textNode.parentElement;
            if (el && !isButtonLike(el) && !insideOwnOverlay(el) &&
                !el.closest("input, textarea, pre, code, [data-chat-turn], [data-message-author-role]") &&
                isValidBrandRect(el)) {
              var target = el;
              var parent = el.parentElement;
              var consolidated = false;
              if (parent && parent !== body && !insideOwnOverlay(parent) && isValidBrandRect(parent)) {
                var parentText = String(parent.textContent || "").replace(/\s+/g, " ").trim();
                if (parent.childElementCount <= 4 &&
                    parentText.toLowerCase() === raw.toLowerCase() &&
                    parent.querySelector("svg, img")) {
                  // Icon and label already share one small wrapper: cover the wrapper.
                  target = parent;
                  consolidated = true;
                }
              }
              if (!consolidated) {
                var up = el.parentElement;
                var depth = 0;
                while (up && up !== body && depth < 3 && !isButtonLike(up)) {
                  if (!insideOwnOverlay(up) && isValidBrandRect(up)) {
                    var upText = String(up.textContent || "").replace(/\s+/g, " ").trim();
                    if (upText.toLowerCase().indexOf(raw.toLowerCase()) === 0 &&
                        up.childElementCount <= 6 && up.querySelector("svg, img")) {
                      target = up;
                      consolidated = true;
                      break;
                    }
                  }
                  up = up.parentElement;
                  depth += 1;
                }
              }
              if (!consolidated) {
                // Hide a small icon sibling immediately before the label. This check must
                // not depend on the parent's rect: wide top bars exceed the 320px cap.
                var previous = el.previousElementSibling;
                if (previous && !insideOwnOverlay(previous) && isValidBrandRect(previous)) {
                  var previousRect = previous.getBoundingClientRect();
                  var looksLikeIcon = previous.matches("svg, img") || Boolean(previous.querySelector("svg, img"));
                  if (previousRect.width <= 40 && previousRect.height <= 40 && looksLikeIcon) {
                    if (hideSiblings.indexOf(previous) === -1) hideSiblings.push(previous);
                  }
                }
              }
              pushTarget(target);
            }
          }
          textNode = walker.nextNode();
        }
      }

      // 3. Fallback: top-left element labelled CodexHost via aria-label/title/alt.
      if (found.length === 0) {
        var labelled = queryAllControl(doc, "brand.labelled");
        for (var l = 0; l < labelled.length; l += 1) {
          if (!isButtonLike(labelled[l]) && isValidBrandRect(labelled[l])) pushTarget(labelled[l]);
        }
      }

      return { found: found, hideSiblings: hideSiblings };
    }

    function isLiveTarget(el) {
      if (!el || !el.isConnected) return false;
      return isValidBrandRect(el);
    }

    // --- marking / sync -----------------------------------------------------

    // Host-managed marks: prefer api.dom.mark(name) so the host can clean up on
    // disable/uninstall. Fall back to data-cx-brand-* attributes when the API is
    // unavailable (older hosts / desktop classic).
    var markedHosts = new Set();
    var markedSiblings = new Set();

    function markNode(el, kind) {
      if (!el) return;
      var apiMark = api && api.dom && typeof api.dom.mark === "function";
      if (apiMark) {
        try {
          api.dom.mark(el, kind);
          return;
        } catch (err) {
          // fall through to the attribute fallback
        }
      }
      el.setAttribute(kind === "brand-host" ? "data-cx-brand-host" : "data-cx-brand-hide", "true");
    }

    function unmarkNode(el, kind) {
      if (!el) return;
      var apiUnmark = api && api.dom && typeof api.dom.unmark === "function";
      if (apiUnmark) {
        try {
          api.dom.unmark(el, kind);
        } catch (err) {
          // fall through to attribute cleanup
        }
      }
      el.removeAttribute(kind === "brand-host" ? "data-cx-brand-host" : "data-cx-brand-hide");
      el.removeAttribute(kind === "brand-host" ? "data-cx-claude-ui-brand-host" : "data-cx-claude-ui-brand-hide");
      el.removeAttribute(kind === "brand-host" ? "data-cx-ext-claude-ui-brand-host" : "data-cx-ext-claude-ui-brand-hide");
    }

    function clearMarks() {
      for (var host of markedHosts) unmarkNode(host, "brand-host");
      for (var sibling of markedSiblings) unmarkNode(sibling, "brand-hide");
      markedHosts.clear();
      markedSiblings.clear();
      // Safety net for marks left by an earlier generation.
      var legacyHosts = doc.querySelectorAll("[data-cx-brand-host], [data-cx-claude-ui-brand-host], [data-cx-ext-claude-ui-brand-host]");
      for (var i = 0; i < legacyHosts.length; i += 1) {
        legacyHosts[i].removeAttribute("data-cx-brand-host");
        legacyHosts[i].removeAttribute("data-cx-claude-ui-brand-host");
        legacyHosts[i].removeAttribute("data-cx-ext-claude-ui-brand-host");
      }
      var legacySiblings = doc.querySelectorAll("[data-cx-brand-hide], [data-cx-claude-ui-brand-hide], [data-cx-ext-claude-ui-brand-hide]");
      for (var j = 0; j < legacySiblings.length; j += 1) {
        legacySiblings[j].removeAttribute("data-cx-brand-hide");
        legacySiblings[j].removeAttribute("data-cx-claude-ui-brand-hide");
        legacySiblings[j].removeAttribute("data-cx-ext-claude-ui-brand-hide");
      }
      cachedTargets = [];
      cachedSiblings = [];
      lastScanAt = 0;
      hideOverlay();
    }

    function syncMarks(nextTargets, nextSiblings) {
      var targetSet = new Set(nextTargets);
      var siblingSet = new Set(nextSiblings);

      for (var host of markedHosts) {
        if (!targetSet.has(host)) {
          unmarkNode(host, "brand-host");
          markedHosts.delete(host);
        }
      }
      for (var sibling of markedSiblings) {
        if (!siblingSet.has(sibling)) {
          unmarkNode(sibling, "brand-hide");
          markedSiblings.delete(sibling);
        }
      }
      for (var k = 0; k < nextTargets.length; k += 1) {
        if (!markedHosts.has(nextTargets[k])) {
          markNode(nextTargets[k], "brand-host");
          markedHosts.add(nextTargets[k]);
        }
      }
      for (var m = 0; m < nextSiblings.length; m += 1) {
        if (!markedSiblings.has(nextSiblings[m])) {
          markNode(nextSiblings[m], "brand-hide");
          markedSiblings.add(nextSiblings[m]);
        }
      }
    }

    function sync(forceRescan) {
      if (destroyed) return;

      if (!isEnabled()) {
        clearMarks();
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
        clearOverlayContent();
        renderedMode = "";
        hideRail();
        clearRailContent();
        railRenderedMode = "";
        return;
      }

      watchSidebar();
      if (isSidebarCollapsed() && railSettingsAllowed()) {
        // Only use the compact rail mark when the normal brand target is gone
        // (real collapsed sidebar hides the brand row). A narrow-but-visible
        // logo keeps the full overlay so narrow layouts are unchanged. Very
        // narrow icon rails always use the mark to avoid clipping the word.
        var railScan = isForcedRail() ? { found: [] } : findBrandTargets();
        if (railScan.found.length === 0) {
          showRail();
          return;
        }
      }
      hideRail();

      var now = Date.now();
      var nextTargets = null;
      var nextSiblings = [];

      // Reuse live cached targets briefly; a full rescan still happens at least
      // once per SCAN_INTERVAL_MS so route changes and remounts are picked up.
      if (!forceRescan && cachedTargets.length > 0 && now - lastScanAt <= CACHE_TTL_MS) {
        var liveTargets = [];
        for (var i = 0; i < cachedTargets.length; i += 1) {
          if (isLiveTarget(cachedTargets[i])) liveTargets.push(cachedTargets[i]);
        }
        if (liveTargets.length > 0) {
          nextTargets = liveTargets;
          for (var j = 0; j < cachedSiblings.length; j += 1) {
            if (cachedSiblings[j] && cachedSiblings[j].isConnected && isLiveTarget(cachedSiblings[j])) {
              nextSiblings.push(cachedSiblings[j]);
            }
          }
        }
      }

      if (!nextTargets || forceRescan || now - lastScanAt > CACHE_TTL_MS) {
        var scanned = findBrandTargets();
        nextTargets = scanned.found;
        nextSiblings = scanned.hideSiblings;
        cachedTargets = nextTargets.slice();
        cachedSiblings = nextSiblings.slice();
        lastScanAt = now;
      }

      syncMarks(nextTargets, nextSiblings);

      if (nextTargets.length === 0) {
        hideOverlay();
        return;
      }

      if (!overlay.parentNode) overlayRoot.appendChild(overlay);
      renderBrand();
      placeOverlay(nextTargets[0], nextSiblings);
    }

    // --- scheduling / observers --------------------------------------------

    function scheduleSync() {
      if (destroyed || scheduledHandle) return;
      scheduledHandle = setTimeout(function () {
        scheduledHandle = 0;
        sync(false);
      }, MUTATION_DEBOUNCE_MS);
    }

    function onViewportChange() {
      scheduleSync();
    }

    var MutationObserverCtor = (win && win.MutationObserver) ||
      (typeof MutationObserver !== "undefined" ? MutationObserver : null);
    if (MutationObserverCtor) {
      contentObserver = new MutationObserverCtor(scheduleSync);
      contentObserver.observe(doc.documentElement, { childList: true, subtree: true });

      themeObserver = new MutationObserverCtor(scheduleSync);
      var themeObserverOptions = {
        attributes: true,
        attributeFilter: ["data-ds-dark-theme", "data-theme", "class"]
      };
      themeObserver.observe(doc.documentElement, themeObserverOptions);
      if (doc.body) themeObserver.observe(doc.body, themeObserverOptions);
    }

    if (win && typeof win.addEventListener === "function") {
      win.addEventListener("resize", onViewportChange, true);
      win.addEventListener("scroll", onViewportChange, true);
    }

    try {
      if (win && typeof win.matchMedia === "function") {
        mediaQuery = win.matchMedia("(prefers-color-scheme: dark)");
        onMediaChange = function () { scheduleSync(); };
        if (mediaQuery.addEventListener) mediaQuery.addEventListener("change", onMediaChange);
        else if (mediaQuery.addListener) mediaQuery.addListener(onMediaChange);
      }
    } catch (err) {
      mediaQuery = null;
      onMediaChange = null;
    }

    intervalHandle = setInterval(function () {
      sync(false);
    }, SCAN_INTERVAL_MS);

    function destroy() {
      if (destroyed) return;
      destroyed = true;

      if (intervalHandle) {
        clearInterval(intervalHandle);
        intervalHandle = 0;
      }
      if (scheduledHandle) {
        clearTimeout(scheduledHandle);
        scheduledHandle = 0;
      }
      if (contentObserver) contentObserver.disconnect();
      if (themeObserver) themeObserver.disconnect();
      if (sidebarObserver) sidebarObserver.disconnect();
      if (sidebarResizeObserver) sidebarResizeObserver.disconnect();
      contentObserver = null;
      themeObserver = null;
      sidebarObserver = null;
      sidebarResizeObserver = null;
      observedSidebar = null;

      if (win && typeof win.removeEventListener === "function") {
        win.removeEventListener("resize", onViewportChange, true);
        win.removeEventListener("scroll", onViewportChange, true);
      }
      if (mediaQuery && onMediaChange) {
        if (mediaQuery.removeEventListener) mediaQuery.removeEventListener("change", onMediaChange);
        else if (mediaQuery.removeListener) mediaQuery.removeListener(onMediaChange);
      }
      mediaQuery = null;
      onMediaChange = null;

      clearMarks();
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      if (rail.parentNode) rail.parentNode.removeChild(rail);
      clearOverlayContent();
      clearRailContent();
      renderedMode = "";
      railRenderedMode = "";
    }

    // Initial pass; the caller may invoke sync(true) again after routing.
    sync(true);

    return {
      sync: sync,
      destroy: destroy
    };
  }

export {
  BRAND_CSS,
  createBrandController,
};
