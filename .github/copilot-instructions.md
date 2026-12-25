<!--
SPDX-FileCopyrightText: 2026 Oleksiy Antonov
SPDX-License-Identifier: MIT
-->

# Copilot instructions for ha-furby-boom-card

Lovelace card (HACS dashboard plugin) that plays Furby Boom ComAir commands
through the speaker of the device showing the dashboard.

## Repository layout

| Path | Content |
| --- | --- |
| `src/furby-boom-card.ts` | TypeScript source of the card; bundled to `dist/furby-boom-card.js`. |
| `src/vendor/playroom/` | Pinned Furby's Playroom ComAir engine (MIT, see `NOTICE`). |
| `tests/card/` | Card tests (Vitest, happy-dom). |
| `scripts/` | esbuild bundle script. Traceability and versioning use `belaypin` (PyPI, pinned in `pyproject.toml`). |
| `docs/requirements/` | Stakeholder needs and requirements, one document per type (overview in `index.md`). |
| `docs/design.md` | Architecture and detailed design. |
| `docs/conf.py`, `docs/index.md` | Sphinx documentation site (MyST Markdown). |
| `.github/workflows/` | Callers of the belaypin reusable workflows: CI (including docs), HACS validation, CodeQL and release. |

## Commands

Use Node.js 24+ with npm and `uv` with Python 3.14.2+. `make check` must
pass before you finish:

- `make setup` — `npm install` and `uv sync`; `make ci-deps` installs
  exactly from `package-lock.json` and `uv.lock` (CI and releases)
- `make lint` / `make format` — ESLint, `tsc` and ruff
- `make markdownlint` and `make spell` — Markdown style and cspell
  (English and German), both with 0 issues
- `make typecheck` — `tsc --noEmit` and strict mypy (documentation extensions)
- `make reuse` — SPDX/REUSE compliance
- `make test` — Vitest with at least 95 % coverage
- `make build` — esbuild bundle `dist/furby-boom-card.js`
- `make docs` — Sphinx site with warnings as errors; `make docs-serve`
  previews it
- `make version-show` / `make version-check`,
  `make version-major|minor|patch` (or `make version-bump PART=…`)

## Mandatory rules

1. **No integration.** The card reads only the frontend language from
   `hass`. It never calls Home Assistant actions, requests the microphone,
   contacts a network service or plays audio on load, on a timer or in the
   background (CON-CARD-002).
2. **Audio safety.** One user tap plays at most one command; never retry
   automatically or overlap playback. Unlock audio in the same task as the
   tap (NFR-CARD-002). Never raise the output level beyond the upstream
   engine's; never test with a real toy or Home Assistant instance without
   explicit user approval. Tests use mocks only.
3. **Upstream engine (CON-CARD-001).** Keep `src/vendor/playroom/` equal to
   the upstream commit named in `NOTICE` apart from the changes listed there.
   Do not reformat it; ESLint ignores it. Update it only by copying a newer
   upstream commit and recording the commit and local changes in `NOTICE`.
   Never add own sound files; the waveforms come from this engine. Keep its
   `LICENSE` and `LICENSE.Hacksby` beside it.
4. **Rendering.** The shadow template is static; insert dynamic text with
   `textContent` or attributes, never as HTML.
5. **Dependencies.** No runtime dependencies; the release is one ES module
   (NFR-CARD-004). Development dependencies are pinned exactly in
   `package.json` and locked in `package-lock.json`. Any third-party code
   needs an MIT-compatible OSI license and a recorded reason in
   `docs/design.md`.
6. **Requirements traceability.** Reference requirement IDs (`FR-CARD-*`,
   `NFR-CARD-*`, `CON-CARD-*`) in code comments and tests. When behaviour
   changes, update the matching document in `docs/requirements/` (including
   its Traceability section) and `docs/design.md` in the same change.
   Sources cite the stakeholder needs (`STK-*`) in
   `docs/requirements/index.md`. `docs/requirements/traceability.md` is
   generated: run `make traceability` and commit the result (`make check`
   fails on drift). Release MUST run `--require-verified`. New and changed
   requirements follow `docs/requirements/writing.md`.
7. **Licensing.** The project is MIT. Every own file carries the SPDX header
   naming Oleksiy Antonov and `MIT` (Markdown: HTML comment; JSON and vendor
   files: via `REUSE.toml`). The bundle banner MUST embed `LICENSE`,
   `src/vendor/playroom/LICENSE` and `LICENSE.Hacksby`. Never copy code from
   unlicensed or GPL projects. Furby is a Hasbro trademark; keep the
   unofficial-project notice.
8. **Privacy.** Never commit IP addresses, host names, entity IDs of a
   private installation, recordings or screenshots with private data.
9. **Git.** Never commit, tag or push autonomously. Branch flow is
   `main` ← `dev` ← feature branches. Protect the persistent `dev` branch
   with an active deletion ruleset targeting `refs/heads/dev`, without
   bypass actors. Dependabot version-update PRs MUST target `dev` by setting
   `target-branch: dev` for every ecosystem in `.github/dependabot.yml`.
10. **Lint rules.** When adding or changing a lint/CI rule, update this file
    in the same change with the resulting permanent requirement.
    Requirement and generated matrix tables omit Owner.
    The CI build requires the tracked HACS fallback `dist/furby-boom-card.js`
    to match `npm run build` byte for byte. Regenerate it with card changes;
    never edit it manually. `tsconfig.json` is strict but omits
    `noUncheckedIndexedAccess`, which the unmodified upstream engine does not
    satisfy; do not weaken other options. `cspell.json` uses
    `en-GB,en,de-DE` with the imported German dictionary; keep project words
    sorted and unique.
11. **Changelog.** Until the first release is published, keep *Unreleased*
    in `CHANGELOG.md` empty and add no entries. Afterwards, add
    user-visible changes under *Unreleased*.
12. **Documentation site.** Write documentation in MyST Markdown, wrapped at
    80 columns. `make docs` must build without warnings. Keep `README.md`
    compact with links to the site. New pages must be added to a toctree in
    `docs/index.md`. PRs and `main` builds never deploy the site.
13. **Versioning (NFR-CARD-004).** The card version lives in `package.json`
    (and `package-lock.json`), `MAJOR.MINOR.PATCH` without suffixes. Never
    edit versions or release sections by hand: use `make version-*`, which
    refuses an empty Unreleased section and never commits or tags. Dispatch
    `release.yml` manually from the latest `v<version>` tag on `main`; it
    builds `furby-boom-card.js` and the versioned site from the same commit,
    publishes the asset to a GitHub release after maintainer approval in the
    `release` environment, then deploys Pages.
14. **Accessibility.** Controls are native buttons at least 64 CSS pixels
    high with keyboard support and visible text labels; report playback in
    the `role="status"` line; never convey state by colour alone.
