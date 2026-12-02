# Changelog

## 1.6.46

- Fix the light background behind the pixel companion in error state: the dialog-style `[data-state="error"]` rule no longer applies to `.cx-pet-perch` / `.cs-pet-root`; defensive transparent background/border on the companion.
- Cleanup: remove unused brand layout/diagnostic code and unreferenced fonts; production ZIP is 96 runtime files.

All notable changes to Claude UI are documented here. Versions before 1.6.22
are reconstructed from the delivered candidate manifest and task reports.

## 1.6.45

- Remove the obsolete brand-positioning experiment left behind by 1.6.42/1.6.43,
  including settings/occluder probes, panel candidates, mark-only placement, and
  their caches/attributes.
- Remove the default-off pet diagnostics panel and diagnostic error/layout hooks
  from the production Web entry.
- Remove unused imports and `hasContextBackButton()` from the pet host.
- Delete two unreferenced WOFF2 files: `NotoSerifVariable.woff2` and
  `JetBrainsMonoItalicVariable.woff2`; keep the active Inter and JetBrains Mono
  faces plus `OFL.txt`.
- Reduce the runtime candidate from 98 files / 2,228,022 bytes to 96 files /
  2,006,345 bytes; the release ZIP drops about 12.7%.
- Preserve the fixed-coordinate Web brand at `z-index: 30`, all pet/context/
  sidebar/composer behavior, and pass 339/339 fixture checks.

## 1.6.44

- Remove panel-aware brand movement and mark-only layout selection from the
  normal sync path; the complete lockup remains at its original anchor.
- Stop manually hiding the brand for settings, context, dialogs, or detected
  occluders. Higher layers cover only the intersecting part at their natural
  stack order.
- Lower the Web brand overlay, collapsed rail, and overlay root to
  `z-index: 30`, below settings 40 and popovers 50; the pet remains at
  `2147483647`.
- Keep the independent 20px mark in a collapsed title rail, plus all Context,
  file-change, pet, attachment, corner, permission, badge, and compatibility
  behavior.
- Pass 339/339 final fixture checks.

## 1.6.43

- Prefer moving the complete Claude lockup before reducing it to the 20px mark.
- Try full-lockup safe positions in order: the original anchor, above the
  occluding panel, inside non-conflicting panel header padding, then left of the
  panel.
- Keep `panelHeaderBlocked()` so moving into panel padding never covers title,
  navigation, close, button, heading, or role-button controls.
- Use mark-only positions and hiding only after every full-lockup candidate is
  unavailable.
- Retain the Web brand z-index at 60, the 300ms occluder cache, collapsed-rail
  title mark, and the 1.6.42 occlusion-aware `findOccludingPanel()` behavior.
- Pass 339/339 final fixture checks.

## 1.6.42

- Raise the Web brand overlay/rail z-index to 60, above settings 40 and popovers
  50, while keeping the pet at 2147483647.
- Replace direct settings hiding with occlusion-aware layout selection through
  `findOccludingPanel()` and light/shadow visible panel collection.
- Degrade layout in order: full logo 鈫?20px mark-only 鈫?left of panel 鈫?safe
  corner rail 鈫?hide only when all safe positions are genuinely covered.
- Keep the collapsed-sidebar title mark with its own occluder fallback.
- Preserve Context page brand visibility when the panel covers conversation but
  not the sidebar.
- Retain settings trigger/modal detection as panel discovery signals rather than
  unconditional hiding.
- Pass 339/339 final fixture checks.

## 1.6.41

- Detect the Settings trigger at
  `button[aria-haspopup="dialog"][aria-expanded="true"]` when its label/text
  includes Settings/Preferences.
- Detect the visible `[data-shortcut-modal="settings"]` settings modal.
- Detect visible `[role="dialog"][aria-modal="true"]` content containing
  鈥滈€氱敤璁剧疆鈥?or Settings.
- Hide the full brand overlay and collapsed title mark as soon as any signal is
  visible; restore after settings closes.
- Keep z-index 35 brand fallback and 1.6.39 open-Shadow-DOM settings scanning.
- Preserve the title-left rail mark, file-change isolation, Shadow Context,
  percentage meter, rounded-corner seam, and all companion fixes.
- Pass 338/338 final fixture checks.

## 1.6.40

- Lower Web brand overlay, collapsed rail, and brand overlay root from
  `2147483002/3` to `z-index: 35`.
- Let the real settings `.settings-page` layer at `z-index: 40` naturally cover
  the brand even when Shadow DOM settings detection misses.
- Keep `isSettingsOpen()` as an explicit hide fallback.
- Preserve the pet overlay at `z-index: 2147483647`; pet visibility and placement
  are unchanged.
- Retain Shadow settings detection, title-left collapse mark, file-change
  isolation, Shadow Context, percentage meter, and all visual fixes.
- Pass 334/334 final fixture checks; A4 real-app recheck remains for QA.

## 1.6.39

- Detect the real settings page rendered inside an owned open Shadow DOM.
- Probe root DOM shadow hosts for visible `.settings-page`,
  `.settings-page__content`, `.settings-frame`, and `.settings-layout`.
- Use a 500ms cache for the expensive full-DOM shadow scan while still updating
  promptly when settings opens/closes.
- Hide the full brand overlay and collapsed title mark while shadow settings is
  visible; restore after it closes.
- Keep `.codexhost-settings-page` as a container-name compatibility signal and
  retain light-DOM settings detection.
- Pass 333/333 final fixture checks; A4 real-app re-check remains pending.

## 1.6.38

- Detect the real `.codexhost-settings-page` root even when it has no settings
  `data-*` attribute, dialog role, or settings URL.
- Hide both the full Claude brand overlay and collapsed-sidebar rail while a
  settings page/frame is visible; restore them after settings closes.
- Preserve the title-left sunburst mark used by the collapsed sidebar.
- Keep 1.6.37 settings/title behavior, 1.6.36 file-change isolation, 1.6.35
  Shadow DOM context, 1.6.34 percentage meter, and all companion fixes.
- Pass 329/329 final fixture checks.

## 1.6.36

- Recognize the real CodexHost 0.32.1 file-change card:
  `section[data-turn-changes]` with `chat.filesChanged` /
  `N 涓枃浠跺凡鏇存敼` and View/Hide Changes controls.
- Add `FILE_CHANGE_SELECTOR` and `FILE_CHANGE_TEXT` fallbacks for cards whose
  data attributes/classes differ.
- Exclude file-change cards and any full-width wrapper containing them from pet
  anchors and blockers.
- Keep the pet's x position and `bottom = composer card.top - 1` when file-change
  cards appear while opening or closing the sidebar.
- Preserve Shadow DOM context hiding, percentage-meter behavior, top-right seam,
  rail sunburst, and all companion fixes.
- Pass 320/320 final fixture checks.

## 1.6.35

- Probe owned open Shadow DOM context hosts used by ch-context 1.1.0.
- Detect visible `.ch-inline-overlay`, `.ch-inline-back`, `.ch-brand-name`, and
  `.ch-dock-trigger[aria-expanded="true"]` inside `[data-ch-context-host]`.
- Distinguish closed shadow context entries/docks from open context pages so the
  pet remains visible when the context overlay is closed.
- Preserve light-DOM CH CONTEXT detection, percentage-meter behavior, top-right
  corner seam, collapsed-rail sunburst, and all companion/compliance fixes.
- Pass 317/317 final fixture checks.

## 1.6.34

- Restrict percentage/usage-label exclusion to Context **buttons only**, so a
  bottom percentage meter does not hide the pet.
- Detect full CH CONTEXT pages unconditionally when visible page-level markers
  are present, including pages whose text also contains 鈥滃凡鐢?%鈥?
- Accept both `CH CONTEXT` title and `杩斿洖瀵硅瘽` back-control variants as page
  signals.
- Preserve inline Context meter/panel detection and all earlier context, pet,
  brand, round-corner, z-index, sidebar, attachment, and compatibility fixes.
- Pass 314/314 final fixture checks.

## 1.6.32

- Add `findOpenContextEntry()` to detect an expanded bottom Context meter via
  `aria-expanded` / `aria-pressed` and context labels.
- Detect visible context dialogs/menus/panels at any reasonable size, including
  inline meter popovers without the full CH CONTEXT page or a `.ch-context` class.
- Hide the pet while the bottom Context entry is open and restore it on close.
- Preserve the 1.6.31 semantic CH CONTEXT page detection for full context views.
- Round the real conversation `centerCol` and its `::after` seam border on the
  top-right/bottom-right when the right bar is collapsed, matching the left side.
- Avoid square background/corner seams in light/dark themes and keep square
  internal seams when the right bar is open.
- Keep 1.6.30 collapsed-rail sunburst, 1.6.29 sidebar/aria reliability, and all
  earlier companion/compliance fixes.
- Pass 313/313 final fixture checks.

## 1.6.30

- Keep a compact 20脳20 Claude sunburst mark in a collapsed Sidebar icon rail.
- Show only the sunburst in the rail; hide the wordmark and full brand overlay.
- Restore the complete sunburst + wordmark when the Sidebar expands.
- Observe Sidebar size and state changes with ResizeObserver/MutationObserver;
  destroy removes the rail and both observers.
- Restore the native host brand when theme, enabled, or `replaceBrand` is off;
  never show two Claude marks at once.
- Keep 1.6.29 aria-hidden composer, context-host, sidebar pet visibility, and all
  earlier companion/compliance fixes unchanged.
- Pass 305/305 final fixture checks; real-app A3 repair confirmed.

## 1.6.29

- Do not skip a visually rendered composer merely because one of its wrappers
  has `aria-hidden="true"`; hidden/zero-size detection now relies on layout and
  computed visibility.
- Apply the same `aria-hidden` handling to pet anchors and DOM state probes.
- Do not hide the pet when `[data-ch-context-host]` exists by itself; require a
  real visible `.ch-context` pane or context-insights surface covering the pet
  target area.
- Remove `[data-turn-changes]` from the compact composer-seat rejection rule so
  file-change content cannot make the seat fall back and lose composer controls.
- Keep file-change isolation, Context Insights hiding, z-index, attachment
  spacing, rounded corners, body mount, single logo, and compatibility probing.
- Pass 301/301 final fixture checks; sidebar open and collapsed diagnostics both
  show the pet.

## 1.6.28

- Prioritize chat-content attributes over composer-seat ancestry so file-change
  cards remain chat content even when the Host portals them into the composer.
- Skip full-width wrappers containing `[data-turn-changes]`, `[data-chat-turn]`,
  `[data-chat-flow]`, or message-role descendants as pet anchors/blockers.
- Keep the companion on the right side and on the composer top line when file
  changes appear; it no longer shifts, lifts, or hides.
- Preserve normal chat, Context Insights hiding, z-index, attachment spacing,
  rounded corners, body mount, single logo, and compatibility probing.
- Pass 299/299 final fixture checks with no console or page errors.

## 1.6.27

- Fix pet visibility on the Context Insights page.
- Detect the real `.ch-context` pane inside context hosts and compare it with the
  companion's target/perch area instead of relying only on chat center hit-testing.
- Hide the pet when the context pane covers its target region or the upper
  conversation band, while preserving normal chat when the context surface
  attribute exists without a visible context pane.
- Cover both web and desktop pet-host logic.
- Keep 1.6.26 z-index, attachment spacing, rounded corners, 1.6.25 body mount,
  1.6.24 single logo, and 1.6.23 compatibility probing unchanged.
- Pass 297/297 final fixture checks with no console or page errors.

## 1.6.26

- Raise the Web pet overlay root and `.cx-pet-perch` to
  `z-index: 2147483647`, keeping the companion above app panes, composer, and
  other high-layer surfaces.
- Synchronize the high z-index rule across Desktop and Web pet-host CSS.
- Add 8px spacing below composer attachment rails and 4px below image items so
  attachments no longer crowd the composer text.
- Restore the top-left app/sidebar/conversation radius with
  `border-radius: 14px`, `background-clip: padding-box`, and `overflow: clip` to
  remove square corner residue in light and dark themes.
- Keep the 1.6.25 body-level mount, 1.6.24 single logo, and 1.6.23 compatibility
  and probing layers unchanged.
- Pass 295/295 final fixture checks with no console or page errors.

## 1.6.25

- Mount Web pet and brand overlays at body level through
  `api.dom.mount(document.body)`.
- Reject mount results nested inside `[data-cx-region="app"]`; the app region can
  introduce transform, overflow clipping, and scrolling that break fixed-position
  overlays.
- Fall back to a tracked `document.body.appendChild` when element mounting is not
  supported or returns a non-body-level container.
- Keep handle `dispose()` cleanup, `api.track`, the 1.6.24 single-logo fix, the
  `data-cx-ext-` Web brand prefix, and the 1.6.23 compatibility/probing layer.
- Pass 290/290 final fixture checks with no console or page errors.

## 1.6.24

- Fix the duplicate Claude logo on the real CodexHost Web surface.
- Support both Host-managed brand marker prefixes:
  `data-cx-claude-ui-*` on Desktop and `data-cx-ext-claude-ui-*` on Web.
- Suppress icon-layer sunburst/wordmark while `replaceBrand` is enabled, and
  restore it when brand replacement is disabled.
- Remove stale brand overlays during remount and enforce a single visible brand
  overlay.
- Pass the 289/289 final fixture suite with no console errors or page errors.

## 1.6.23

- Add `shared/compat.mjs` as the central Host-control selector registry with
  primary, fallback, semantic, notes, and hash-class tables.
- Add active control probing, `window.__CLAUDE_UI_COMPAT__`, console warnings for
  missing controls, and a Compatibility card on the settings page.
- Write stable `data-cx-*` compatibility marks so hash-class renames do not break
  badges, scroll buttons, permissions, queued cards, or page surfaces.
- Prefer `api.dom.mark` / `api.dom.unmark` for Desktop brand-host and brand-hide
  nodes.
- Prefer `api.dom.mount("app")` for Web pet/brand overlays, with tracked mount
  cleanup and a body fallback when the Host API is unavailable.
- Move Host hash-class dependencies into the compat layer; CSS retains explicit
  fallback selectors by design.

## 1.6.22

- Hide the pet for explicit context/insights surfaces even while a conversation
  and composer remain mounted.
- Keep the pet visible during sidebar animation and follow the live composer x
  each animation frame with transition disabled while layout is moving.
- Restore the 220 ms pet transition after 150 ms of stable geometry.
- Preserve on-top page detection, back-to-bottom placement, horizontal stability,
  orange badges, permission localization, and composer-aware pet anchoring.

## 1.6.21

- Improve on-top page detection using `elementFromPoint`.
- Keep the pet visible when large page shells merely sit behind the normal chat.
- Preserve normal-chat fail-safe behavior.

## 1.6.20

- Fix an over-broad non-chat detector that could hide the pet during normal chat.
- Restrict full-page hiding to explicit visible surfaces.

## 1.6.19

- Add layout settling and non-chat surface detection.
- Hide during composer geometry changes and snap to the final position after
  stabilization.
- Hide on settings, plugins, council, remote, import, terminal, browser, and
  workspace-files surfaces.

## 1.6.18

- Keep the back-to-bottom button fully inside the chat column by shifting it
  left of the pet.
- Keep the pet stationary while the host button yields.
- Restore native host placement when theme, extension, or mascot is off.

## 1.6.17

- Adapt back-to-bottom button placement for CodexHost 0.31.0.
- Avoid clipping at narrower viewports.

## 1.6.16

- Stabilize pet horizontal position.
- Ignore chat scroll content, message-card controls, and floating chat controls
  when choosing the pet x coordinate.
- Add delayed blocker hysteresis to prevent wobble.

## 1.6.15

- Restrict pet anchors and blockers to composer-owned adornments.
- Exclude chat message content and file-change cards.
- Add Claude orange notification/unread badges.
- Localize audited Harness permission modes in Chinese.

## 1.6.14

- Anchor the pet above queued messages, trigger menus, top bars, attachments,
  status rails, and other composer adornments.
- Add slightly larger crab artwork and theme-aware shadow.
- Hide when there is insufficient vertical room.

## 1.6.13

- Prefer horizontal left-shift around composer controls.
- Add whole-width blocker fallback and safe hiding.

## 1.6.12

- Add composer-top blocker scanning for buttons, statuses, composer metadata,
  live regions, and pointer controls.

## 1.6.11

- Restore the brand against the real CodexHost web DOM.
- Use the visible common brand ancestor rather than zero-size slots.
- Retain icon-layer and host-label fallbacks.

## 1.6.10

- Add the original monochrome Claude sunburst + serif wordmark.
- Adopt light/dark ink colors and mobile sunburst-only layout.

## 1.6.9

- Add the web shell pet host and share three mascots/settings with Desktop.
- Ship pet CSS through the web style layer.

## 1.6.8

- Add the original Claude logo replacement.
- Add Clawd Crab, Deepy Whale, and Whale Girl with poke, tickle, drag, reset,
  state machine, vector fallback, and chatter.

## 1.6.7

- Rebuild Desktop as a `define({ activate })` extension.
- Add fixed overlay mounting, hot settings, archive hiding, throttled brand/pet
  sync, and teardown.

## 1.6.6

- Stable Claude UI baseline.
- Preserve archive hiding, shared settings page/widget, composer v2, CNY pricing,
  theme/icon layers, and the shared Host-compatible extension structure.
