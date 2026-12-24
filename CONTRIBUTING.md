<!--
SPDX-FileCopyrightText: 2026 Oleksiy Antonov
SPDX-License-Identifier: MIT
-->

# Contributing

Participation in this project is governed by the
[Code of Conduct](CODE_OF_CONDUCT.md). Accessibility barriers are bugs; see
[ACCESSIBILITY.md](ACCESSIBILITY.md) for how to report them.

## Setup

Requires [Node.js](https://nodejs.org/) 24 or newer with npm,
[uv](https://docs.astral.sh/uv/) and Python 3.14.2 or newer (for the
documentation and tooling).

```bash
make setup       # npm install and uv sync
make check       # lint, markdownlint, spelling, types, reuse, tests, traceability, versions, build, docs
make docs-serve  # documentation preview at http://127.0.0.1:8000
```

Run `make help` for all targets.

## Rules

- **License:** contributions are accepted under MIT (inbound = outbound).
  Every new file needs the SPDX header (see existing files); JSON files are
  covered by `REUSE.toml`. `make reuse` must pass.
- **Clean room:** never copy code from projects without a license or with an
  incompatible license (for example GPL).
- **Upstream engine:** keep `src/vendor/playroom/` as pinned in
  [NOTICE](NOTICE); do not add own sound files.
- **Boundary:** the card calls no Home Assistant actions, needs no
  microphone and has no runtime dependencies.
- **Audio:** sound plays only after a tap; never play on load, retry
  automatically or overlap commands. Tests use mocks only.
- **Traceability:** reference requirement IDs from
  [docs/requirements/](docs/requirements/index.md) in code comments and
  tests. Run `make traceability` after changing a requirement; never edit
  the generated [traceability matrix](docs/requirements/traceability.md).
- **Changelog:** keep *Unreleased* in `CHANGELOG.md` empty until the first
  release is published; afterwards add an entry there for each change.
- **Versions:** bump only with the `make version-*` targets; see
  [docs/versioning.md](docs/versioning.md).
- **Screenshots:** attach before/after screenshots for visible changes,
  without private names or addresses.

## Commit messages

Use short imperative subjects, for example `Add dance button`.
