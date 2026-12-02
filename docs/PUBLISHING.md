# Publishing Guide

This repository is prepared for a public GitHub repository and the CodexHost
Extensions Registry. It does not initialize Git or push anything automatically.

## 1. Version bump

Before every release:

1. Change `manifest.json.version`.
2. Change `package.json.version`.
3. Update `sources/claude-ui.json.asset` to
   `claude-ui-<new-version>.zip`.
4. Add a `CHANGELOG.md` entry.
5. Update README version references if present.
6. Run `npm run release:check`.

Any byte change to the extension ZIP requires a version bump. Publishing different
bytes under an already registered version is rejected by the registry validator.

## 2. Build and verify

```bash
node scripts/validate.mjs
node scripts/package.mjs
node scripts/validate.mjs --zip dist/claude-ui-<version>.zip
```

The generated ZIP has `manifest.json` at its root and excludes repository
metadata, docs, sources, scripts, tests, and reports.

## 3. GitHub Release

Recommended flow:

```bash
git add .
git commit -m "release: claude-ui v<version>"
git tag "v<version>"
git push origin main
git push origin "v<version>"
```

Do not run these commands until the user supplies the final GitHub owner/repo and
approves the release.

The tag workflow:

- installs declared dependencies (the project has none at runtime);
- runs static validation with `--tag`;
- creates the deterministic ZIP;
- validates the ZIP;
- creates a public GitHub Release;
- uploads the ZIP, icon, and screenshots.

The workflow never executes extension code. If Actions are disabled, run the same
commands locally and create a public, non-Draft, non-Prerelease Release manually.

Release assets:

- exactly one `claude-ui-<version>.zip`;
- `icon.png`;
- the image files referenced by `manifest.screenshots`.

Registry validation compares Release image assets with files in the ZIP. Asset
basenames must therefore stay unique and identical.

## 4. Marketplace submission

### Option A: issue form (recommended)

1. Open the CodexHost Extensions Registry **Submit Extension** issue form.
2. Submit only the public repository URL.
3. The bot reads the latest stable Release ZIP, validates it, and opens
   `sources/claude-ui.json`.
4. Edit the same issue after fixing errors; do not open duplicate issues.

### Option B: direct registry PR

Copy this repository's `sources/claude-ui.json` into
`BytePioneer-AI/codexhost-extensions-registry/sources/claude-ui.json`.

Example after replacing the owner:

```json
{
  "id": "claude-ui",
  "repository": "https://github.com/JraveCary/ch-claude-ui",
  "asset": "claude-ui-1.6.46.zip",
  "trustTier": "community",
  "minCodexHostVersion": "0.31.0"
}
```

Do not submit the PR or issue from this task.

## 5. Automatic merge conditions

The registry can auto-merge a submission when all are true:

- extension is frontend/theme-only and declares no `backend`;
- no `child_process` or other high-risk static pattern is found;
- the submitter is the repository owner; for an organization repository they
  must be a public member and the Release publisher;
- schema, entry, asset, ZIP, CSP, and risk checks pass.

Manual review is required for backend processes, third-party submissions, or
high-risk findings. This project intentionally has no backend.

## 6. Catalog sync

Initial listing is driven by the registry PR. Later releases require only a new
versioned GitHub Release. The registry checks periodically; an optional immediate
sync request is:

```bash
curl -fsS -X POST https://ext-stats.chost.dev/sync
```

Registry sync never silently installs or upgrades an extension on a user device.

## 7. Required user input

Before publication, the repository owner must provide:

- GitHub owner/organization;
- repository name;
- license copyright holder if different from “CodexHost Claude UI contributors”;
- confirmation that Anthropic trademark usage disclaimer is acceptable;
- final real-app screenshots.
