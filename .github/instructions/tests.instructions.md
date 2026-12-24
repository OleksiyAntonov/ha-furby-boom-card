---
applyTo: "tests/**"
---
<!--
SPDX-FileCopyrightText: 2026 Oleksiy Antonov
SPDX-License-Identifier: MIT
-->

# Test rules

- Card tests use Vitest with happy-dom, a mocked `hass` object and a fake
  `AudioContext`; never contact Home Assistant, play real audio or use the
  network.
- Name the verified requirement IDs in the test file header or describe
  block.
- Tooling tests (pytest) use temporary directories, not the repository files.
