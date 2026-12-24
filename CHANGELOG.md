<!--
SPDX-FileCopyrightText: 2026 Oleksiy Antonov
SPDX-License-Identifier: MIT
-->

# Furby Boom Card changelog

All notable changes to the `furby-boom-card` Lovelace card are documented
here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the card uses
[Semantic Versioning](https://semver.org/); see the
[versioning strategy](docs/versioning.md).

## [Unreleased]

### Added

- All 24 Furby's Playroom Kids commands in Silly Tricks, Feed Furby and
  Dance Party tabs selected from the top row (FR-CARD-002, FR-CARD-007).
- Surprise Me plays a random command and highlights it (FR-CARD-008).
- Experimental Furby Mood tab: asks Furby's personality and listens with the
  microphone for up to 20 seconds for the answer, using the Furby's Playroom
  receiver (FR-CARD-009, CON-CARD-002).
- Buttons show the Furby's Playroom emoji for their command above the label
  (FR-CARD-006).
- Browsers without container queries, such as Safari on iOS 15 (iPhone 7),
  get viewport-based sizes and columns instead of unstyled ones
  (NFR-CARD-005).

### Changed

- The microphone is now used, but only after a Furby Mood tap and only until
  the answer or the timeout (CON-CARD-002).
- Command grid: three columns on phones, four from 560 px and five from
  900 px of card width; command icons are capped at 10 % of the viewport
  height, and panels scroll inside the card (NFR-CARD-001, NFR-CARD-003).
- Fullscreen: the card is fixed to the dashboard view; the title now sits in
  the row of the mobile Back button instead of below it, and the status line
  stays above the dock (NFR-CARD-003).
- Below 560 px the tabs fill the top row and Surprise Me moves to its own row;
  labels are hyphenated in the card language instead of split mid-word
  (NFR-CARD-001).
