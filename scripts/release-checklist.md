# Release Checklist

## 1. Freeze the candidate

- [ ] Confirm the runtime source is the intended version (currently `1.6.45`).
- [ ] Confirm `manifest.json` uses `manifestVersion: 2`, `id: claude-ui`, and the
      intended semantic version.
- [ ] Update `package.json.version`.
- [ ] Update `sources/claude-ui.json.asset`.
- [ ] Add a matching top section to `CHANGELOG.md`.
- [ ] Update README compatibility/version references.
- [ ] Run the candidate's own Desktop/Web/page/widget tests, including teardown
      and hot settings changes.

## 2. Replace release identity placeholders

- [ ] Replace `YOUR_GITHUB_OWNER` in `sources/claude-ui.json`.
- [ ] Confirm the repository is public.
- [ ] Confirm the submitter is the repository owner (or an organization public
      member and release publisher).
- [ ] Confirm Marketplace ID `claude-ui` is not already owned by another source.

## 3. Validate assets

- [ ] `assets/icon.png` is ≤128 KiB and signature matches PNG.
- [ ] Manifest screenshots: at most 4, each ≤512 KiB, total ≤2 MiB.
- [ ] Screenshots are from the final real CodexHost app, not fixture-only output.
- [ ] Screenshot/icon filenames are unique because Release assets use basenames.

## 4. Static checks and package

```bash
npm run release:check
```

- [ ] Manifest, bilingual strings, categories, entries, CSP, page tokens, icon,
      screenshots, and ZIP root all pass.
- [ ] `dist/claude-ui-<version>.zip` exists.
- [ ] ZIP is ≤64 MiB and uses only STORE/DEFLATE.
- [ ] Run packaging twice and confirm the SHA-256 is identical.
- [ ] If ZIP bytes change for any reason, bump `manifest.json.version`.

## 5. GitHub Release

- [ ] Commit the release-ready tree.
- [ ] Create tag `v<version>`.
- [ ] Push the tag and let `.github/workflows/release.yml` run.
- [ ] Confirm the workflow did not execute extension code.
- [ ] Confirm a public, non-Draft, non-Prerelease GitHub Release exists.
- [ ] Confirm the Release contains exactly one extension ZIP.
- [ ] Upload `icon.png` and every manifest screenshot with matching basenames.
- [ ] Download the Release ZIP and run `validate.mjs --zip` against it.

## 6. Marketplace

- [ ] Preferred: submit the **Submit Extension** issue form.
- [ ] Alternative: open a PR adding `sources/claude-ui.json`.
- [ ] Confirm the descriptor includes `minCodexHostVersion: "0.31.0"`.
- [ ] Confirm no `backend` or `child_process` is present.
- [ ] After approval, verify catalog visibility and install/update behavior.

## 7. Future updates

- [ ] Version and ZIP asset name are bumped.
- [ ] Registry descriptor does not need a new PR after initial listing.
- [ ] Existing users are not auto-updated by registry sync; client update remains
      user-initiated.
