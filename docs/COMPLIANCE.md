# Compliance Audit

Audit date: **2026-12-02**  
Candidate: **claude-ui 1.6.46**  
Baseline fixes: **1.6.23 compatibility + 1.6.24 single logo + 1.6.25 body mount + 1.6.26 visual stacking + 1.6.27/31/32/34/35 context hiding + 1.6.28/36 file-change isolation + 1.6.29 aria/context reliability + 1.6.30 rail brand + 1.6.44 fixed brand layering + 1.6.45 production cleanup**  
Official authoring guide: `codexhost-add-desktop-extension/SKILL.md`  
Registry guide: `BytePioneer-AI/codexhost-extensions-registry/README.md`

## Conclusion

Version 1.6.45 passes the documented static Marketplace requirements and the
repository validator. The previous strict DOM-ownership deviations are fixed:

- Desktop brand host/hide nodes prefer `api.dom.mark/unmark`.
- Web pet and brand overlays use body-level
  `api.dom.mount(document.body)`, reject non-body containers, and dispose the
  mount handle on cleanup.
- The pet overlay root and `.cx-pet-perch` use `z-index: 2147483647` so app panes
  and composer layers cannot cover the companion.
- Composer attachment rails use 8px bottom spacing and image items use 4px.
- App/sidebar/conversation top-left surfaces use a 14px radius with clipping to
  remove square background residue.
- Context Insights hides the pet only when a real visible `.ch-context` pane
  covers the companion target/perch area or upper conversation band.
- File-change cards and chat descendants remain chat content even when portaled
  inside the composer, so they do not trigger pet anchors or blockers.
- Visually rendered composers are not skipped merely because an ancestor has
  `aria-hidden="true"`.
- A standalone `[data-ch-context-host]` wrapper does not hide the pet; a visible
  `.ch-context` pane or context-insights surface must cover the pet target.
- A collapsed sidebar icon rail keeps a 20px Claude sunburst mark; expanding
  restores the complete lockup without duplicate logos.
- An expanded bottom Context meter/panel at any reasonable size hides the pet.
- Percentage-only meter labels stay visible and do not hide the pet.
- Full CH CONTEXT pages containing “已用/%” still hide the pet via page-level
  title/back/surface signals.
- Open Shadow DOM hosts from ch-context 1.1.0 are probed directly for visible
  overlay/back/brand/dock states.
- Real CodexHost 0.32.1 file-change cards and their full-width wrappers are
  excluded from pet anchors/blockers, including text/class fallbacks.
- The normal Web brand sync no longer calls settings detection or occluder hit
  testing to move, reduce, or hide the lockup. Settings, Context, and dialogs
  cover only the intersecting pixels according to natural layer order.
- The complete lockup remains at the original brand anchor across settings and
  Context open/close cycles; no `data-compact` or dynamic `data-placement`
  movement is applied.
- Web brand overlay/rail/root use `z-index: 30`, below settings `z-index: 40`
  and popovers, while the pet remains at `2147483647`.
- Obsolete brand movement, settings/occluder detection, mark-only, and caches
  were removed in 1.6.45; fixed-anchor placement remains the only normal brand
  layout path.
- The default-off Web pet diagnostics panel and diagnostic hooks were removed
  from the production entry.
- Two unreferenced WOFF2 files were deleted. The active Inter and JetBrains Mono
  faces remain, and serif copy falls back to local/system Noto Serif/Songti.
- The real conversation center column and its seam pseudo use matching
  top-right/bottom-right 14px radii when the right bar is collapsed.
- Host hash-class dependencies are centralized in `shared/compat.mjs`; CSS
  retains explicit fallback selectors for resilience.

Release identity and screenshots are now resolved for publication:

1. GitHub owner/repository: `JraveCary/ch-claude-ui`.
2. Marketplace screenshots: replaced with final real CodexHost 1.6.45 captures
   (`thread.png`, `composer.png`, `permission.png`).

## Manifest v2

| Check | Result | Evidence |
|---|---|---|
| `manifestVersion: 2` | PASS | 1.6.45 manifest |
| Stable `id: claude-ui` | PASS | Matches ID regex |
| Semantic `version` | PASS | `1.6.45` |
| Non-empty `author` | PASS | `CodexHost Claude UI` |
| `name` bilingual | PASS | `en` / `zh-CN` |
| `description` bilingual | PASS | `en` / `zh-CN` |
| `details` bilingual | PASS | `en` / `zh-CN` |
| Allowed categories | PASS | `appearance`, `interface` |
| At least one entry | PASS | `page`, `widget`, `web`, `desktop` |
| `page.title` bilingual | PASS | `en` / `zh-CN` |
| 14 settings bilingual | PASS | All labels/descriptions/options validated |

## Assets

| Check | Limit | Result |
|---|---:|---|
| Icon size | ≤128 KiB | PASS, 3,378 bytes |
| Icon PNG signature | must match | PASS |
| Screenshot count | ≤4 | PASS, 3 |
| `composer.png` | ≤512 KiB | PASS, 81,703 bytes |
| `thread.png` | ≤512 KiB | PASS, 88,257 bytes |
| `permission.png` | ≤512 KiB | PASS, 106,394 bytes |
| Screenshot total | ≤2 MiB | PASS, 276,354 bytes |
| PNG signatures | must match | PASS |
| Asset paths | relative `/`, no traversal | PASS |

### TODO: final real-app screenshots

The three manifest screenshots are not yet verified as final real CodexHost
1.6.45 captures. They are format/size compliant but remain a Marketplace quality
blocker. Replace them after installing the final candidate and capture:

- single Claude logo;
- composer and pixel pet;
- localized permission menu;
- sidebar-follow and context-surface behavior.

## Page and widget

| Check | Result | Evidence |
|---|---|---|
| `page.entry` is `.mjs` | PASS | `page/index.mjs` |
| Exports `mount(root, api)` | PASS | `export async function mount` |
| Returns cleanup | PASS | Returns `cleanup` |
| Subscribes to `api.signal` | PASS | Abort listener invokes cleanup |
| Isolated with `root.replaceChildren()` | PASS | Page cleanup |
| `widget.entry` is `.mjs` | PASS | `widget/index.mjs` |
| Exports `mount(root, api)` | PASS | `export async function mount` |
| Returns cleanup | PASS | Returns `cleanup` |
| Cleans observers/listeners/timers | PASS | Widget cleanup |
| Uses 8 standard page tokens | PASS | All `--cx-page-*` present |

## Web

| Check | Result | Evidence |
|---|---|---|
| `web.entry` is ESM `.mjs` | PASS | `web/index.mjs` |
| Exports `activate(api)` | PASS | Named ESM export |
| Returns cleanup | PASS | Returns `dispose` |
| Uses `api.track` | PASS | Activated cleanup tracked |
| Subscribes to `api.signal` | PASS | Abort listener registered |
| Cleans settings page and controller | PASS | `settingsDispose`, `controller.dispose()` |
| Mounts overlay through `api.dom.mount` | PASS | `mountOverlayRoot()` calls `api.dom.mount(document.body)` |
| Rejects app-region mount results | PASS | Container must be body-level and outside `[data-cx-region="app"]` |
| Avoids transform/overflow clipping | PASS | Body-level fixed overlay is outside clipped app containers |
| Tracks mount mode | PASS | `data-cx-overlay-mount="api-body"` |
| Disposes mount handle | PASS | Controller cleanup calls the handle disposer |
| Body fallback when API unavailable/rejects element | PASS | `api.track` + handle cleanup |
| Single logo marker prefixes | PASS | Desktop + `data-cx-ext-` Web prefixes covered |

The direct body append fallback remains intentionally for older Hosts or APIs
that reject element mounting. On current CodexHost the body-level API path is
attempted first and used when a valid body-level container is returned.

## Visual stacking and composer polish

| Check | Result | Evidence |
|---|---|---|
| Pet overlay z-index | PASS | `2147483647` |
| Perch z-index | PASS | Desktop/Web `.cx-pet-perch` both `2147483647` |
| Above app panes | PASS | Fixture verifies app pane at `2147483000/2147483001` cannot cover pet |
| Attachment rail spacing | PASS | `margin-bottom: 8px` |
| Attachment image item spacing | PASS | `margin-bottom: 4px` |
| Top-left radius | PASS | 14px on app/sidebar/conversation |
| Rounded-corner residue | PASS | `background-clip: padding-box` + `overflow: clip` |
| Light/dark validation | PASS | Fixture coverage |

## Composer visibility and sidebar reliability

| Check | Result | Evidence |
|---|---|---|
| Visible composer under `aria-hidden` ancestor | PASS | `[hidden]` skipped; layout/computed visibility still enforced |
| Anchor/state probing under `aria-hidden` | PASS | Aria-hidden alone no longer excludes visible nodes |
| Standalone context host | PASS | `[data-ch-context-host]` alone does not hide pet |
| Real context pane | PASS | Visible `.ch-context` covering pet area hides pet |
| Compact seat with file changes | PASS | `[data-turn-changes]` removed from seat rejection query |
| Sidebar expanded | PASS | Pet visible |
| Sidebar collapsed to icon rail | PASS | Pet visible and feet on composer top |
| Popover/queue/attachments | PASS | Composer blockers remain active |

## Collapsed rail brand

| Check | Result | Evidence |
|---|---|---|
| Sidebar collapse detection | PASS | Sidebar width `>0 && <140px` |
| Compact mark size | PASS | 20×20 Claude sunburst |
| Wordmark in rail | PASS | Hidden |
| Full overlay in rail | PASS | Hidden |
| Sidebar expanded | PASS | Full sunburst + wordmark restored |
| Duplicate logo | PASS | Rail and full overlay are mutually exclusive |
| theme/enabled/replaceBrand off | PASS | Rail hidden; native host brand restored |
| Resize/state updates | PASS | ResizeObserver + MutationObserver |
| Cleanup | PASS | destroy removes rail and observers |

## Context Insights hiding

| Check | Result | Evidence |
|---|---|---|
| Real pane detection | PASS | Looks for visible `.ch-context` inside context hosts |
| Pet-area hit testing | PASS | Uses composer/perch target region instead of chat center only |
| Context pane covers pet | PASS | Hides pet with `data-hidden=true` |
| Surface attribute without pane | PASS | Normal chat remains visible |
| Pane closes | PASS | Pet visibility restored |
| Desktop/Web parity | PASS | Pet-host logic synchronized |

## Bottom Context meter

| Check | Result | Evidence |
|---|---|---|
| Open entry detection | PASS | `findOpenContextEntry()` |
| Aria-expanded meter | PASS | `aria-expanded="true"` + context label |
| Aria-pressed fallback | PASS | `aria-pressed="true"` supported |
| Inline dialog/menu | PASS | Any visible context dialog/menu at reasonable size |
| Percentage-only meter | PASS | Does not hide pet |
| Full CH CONTEXT page | PASS | Title/back/surface remains authoritative even with “已用/%” text |
| Return/title variants | PASS | `返回对话` and `CH CONTEXT` accepted |
| Meter closes | PASS | Pet visibility restored on next refresh |

## ch-context Shadow DOM

| Check | Result | Evidence |
|---|---|---|
| Host discovery | PASS | `[data-ch-context-host]` |
| Open shadow access | PASS | `host.shadowRoot`; closed roots skipped safely |
| Shadow overlay | PASS | `.ch-inline-overlay` / visible dialog |
| Shadow back control | PASS | `.ch-inline-back` with 返回对话 |
| Shadow brand title | PASS | `.ch-brand-name` with CH CONTEXT |
| Shadow dock expanded | PASS | `.ch-dock-trigger[aria-expanded="true"]` |
| Closed dock | PASS | Does not hide pet |
| Light DOM compatibility | PASS | Existing page/entry detection retained |
| Percentage meter | PASS | Still does not hide pet |

## Conversation top-right seam

| Check | Result | Evidence |
|---|---|---|
| Correct target | PASS | Structural `centerCol` containing conversation |
| Top-right radius | PASS | `border-top-right-radius: 14px` |
| Bottom-right radius | PASS | `border-bottom-right-radius: 14px` |
| Seam pseudo | PASS | Same radii on `centerCol::after` |
| Background seam | PASS | `background-clip: padding-box` |
| Right bar collapsed | PASS | Outer right corners rounded |
| Right bar open | PASS | Internal seam behavior preserved |
| Light/dark | PASS | Fixture coverage |

## File-change isolation

| Check | Result | Evidence |
|---|---|---|
| Chat attributes take priority | PASS | File-change/message ancestry checked before composer seat |
| Portal into composer | PASS | `[data-turn-changes]` still classified as chat content |
| 0.32.1 real card | PASS | `section[data-turn-changes]` |
| filesChanged text | PASS | `chat.filesChanged` / “N 个文件已更改” |
| FILE_CHANGE_SELECTOR fallback | PASS | data/class variants |
| FILE_CHANGE_TEXT fallback | PASS | Chinese/English view/edit labels |
| Full-width wrapper skip | PASS | Wrappers containing chat descendants are excluded as anchor/blocker |
| Pet x position | PASS | Unchanged versus no-card baseline |
| Pet vertical position | PASS | `pet.bottom = composer card.top - 1` |
| Visible chip rect | PASS | Only non-chat visible controls participate |
| View Changes visibility | PASS | Fixture confirms it is not covered by the pet |

## Desktop

| Check | Result | Evidence |
|---|---|---|
| Classic `.js`, not ESM | PASS | `desktop.js` |
| Calls `define({ activate })` once | PASS | Exactly one call |
| Uses `api.track`/signal cleanup | PASS | Central cleanup registry |
| Mounts extension overlay through `api.dom.mount` | PASS | `mountNode` |
| Uses `api.dom.mark` for root/archive | PASS | Root and archive marks |
| Uses `api.dom.mark/unmark` for brand host/hide | PASS | `setMark()` / `clearMark()` |
| Removes extension nodes/listeners | PASS | `dispose()` cleanup |
| Direct `data-*` fallback only | PASS | Used when `api.dom.mark` unavailable |

The 1.6.23/1.6.24 brand controller no longer uses direct host markers on the
normal Host path. It calls Host-managed marks for `brand-host` and `brand-hide`,
then unmarks them during cleanup. The direct legacy attributes are a compatibility
fallback only.

## Settings page brand layering

| Check | Result | Evidence |
|---|---|---|
| Brand overlay z-index | PASS | `30` |
| Brand rail z-index | PASS | `30` |
| Brand overlay root z-index | PASS | `30` |
| Settings layer z-index | PASS | `40`, naturally above the brand |
| Pet overlay z-index | PASS | `2147483647`, unchanged |
| Fixed anchor | PASS | Missing brand anchors use `--cx-brand-x/y` from the original target |
| No mark-only fallback | PASS | Full lockup remains width >100px and wordmark stays visible |
| No movement attributes | PASS | Fixture asserts no `data-compact` / `data-placement` |
| No proactive settings hide | PASS | `data-hidden` and `display` remain unchanged across open/close |
| Partial overlap | PASS | Covered pixels hit the panel; uncovered brand pixels remain |
| Context page behavior | PASS | Brand stays at the same anchor and is covered by the page layer |
| Title-left rail mark | PASS | Independent 20px mark remains for collapsed Sidebar |
| Occluder helpers | PASS | Legacy helper definitions remain but are not called by brand sync |

The 1.6.44 branding change and its retained 1.6.45 behavior target the Web brand layer. Desktop keeps its
existing high overlay root so its pet/brand mount remains above transformed app
containers; this does not alter the Web `z-index: 30` compliance result.

## Compatibility layer

| Check | Result | Evidence |
|---|---|---|
| Central selector registry | PASS | `shared/compat.mjs` |
| Primary + fallbacks + semantic matcher | PASS | `HOST_CONTROLS` |
| Current Host hash classes centralized | PASS | `HASH_CLASSES` |
| Active probing | PASS | `probeAll(document)` on activation |
| Debug surface | PASS | `window.__CLAUDE_UI_COMPAT__` |
| Missing/degraded reporting | PASS | Console warning and settings card |
| Stable compatibility marks | PASS | `data-cx-badge`, `data-cx-scroll-*`, permissions |

CSS still contains hash-class selectors as documented fallback. The single source
of truth for dynamic Host selector decisions is `shared/compat.mjs`.

## CSP and static safety

| Check | Result |
|---|---|
| `eval(` | PASS, none |
| `new Function` | PASS, none |
| `child_process` | PASS, none |
| CommonJS `require(` in runtime | PASS, none |
| External CSS `@import`/`url()` | PASS, none |
| External script source | PASS, none |
| External runtime fetch/import | PASS, none |
| Inline/remote CDN script in page/widget | PASS, none |

The only static non-SVG URL is an upstream GitHub URL in a CSS comment. It is
not a runtime dependency.

## ZIP and package

Final package:

| Property | Result |
|---|---|
| File | `dist/claude-ui-1.6.46.zip` |
| Files | 97 |
| Bytes | 1,179,301 |
| Methods | STORE, DEFLATE |
| Repeat-build SHA-256 | `9f80d6598914c171129786fdb496cee61cc1995e4f85db329647223032cfb0cc` |

Required properties:

- manifest at ZIP root;
- no `docs`, `scripts`, `sources`, `.github`, README, changelog, tests, or reports;
- ≤64 MiB;
- STORE / DEFLATE only;
- no encryption, symlink, or traversal;
- deterministic repeated build.

## Release prerequisites

1. **GitHub owner/repo supplied**  
   `JraveCary/ch-claude-ui`; `sources/claude-ui.json` and manifest repository
   are updated.

2. **Final real-app screenshots supplied**  
   `thread.png`, `composer.png`, and `permission.png` are final 1.6.45 real-app
   captures and pass format/size validation.

## Required next steps

1. Supply GitHub owner/repo and repository name.
2. Install 1.6.45, confirm the Web brand keeps fixed coordinates and z-index 30 while settings/context layers naturally cover overlap, then verify diagnostics are absent, the collapsed title mark and pet work, and no font requests 404.
3. Replace `assets/screenshots/*.png`; rerun `npm run release:check`.
4. Commit, tag `v1.6.45`, and create the public GitHub Release.
5. Submit the Marketplace issue form or `sources/claude-ui.json` PR.
