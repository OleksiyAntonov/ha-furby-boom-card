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

## [0.2.0] - 2027-01-02

### Added

- Visual editor: Home Assistant shows a form for the title and fullscreen
  mode (German or English labels and help), and the card picker shows a
  live preview and links the usage manual. In the editor preview and in
  dashboard edit mode a fullscreen card stays framed, so it cannot cover
  the editor.
- The README shows a quick start with the card picker, the visual editor
  and the card YAML.

### Changed

- Build and release with belaypin 0.6.0; the template answer `hacs: true`
  keeps the HACS validation.
- An option left empty, as the visual editor does after clearing the title,
  takes its default instead of raising a configuration error.

## [0.1.2] - 2026-12-27

### Changed

- Build and release with belaypin 0.4.0; `make audit` checks the Makefile
  targets and the GitHub repository settings read-only. The card itself is
  unchanged.

## [0.1.1] - 2026-12-25

### Changed

- The card is built and published through the belaypin 0.2.1 reusable
  release workflows; the card itself is unchanged.

## [0.1.0] - 2026-12-24

### Added

- First release: the `custom:furby-boom-card` Lovelace card plays the 24
  Furby's Playroom Kids commands through the browser's speaker, in Silly
  Tricks, Feed Furby and Dance Party tabs selected from the top row, with
  English and German labels (FR-CARD-002, FR-CARD-007).
- Surprise Me! at the top beside the title plays a random command and
  highlights it (FR-CARD-008).
- Experimental Furby Mood tab: asks Furby's personality and listens with the
  microphone, only after the tap and for at most 20 seconds, using the
  Furby's Playroom receiver (FR-CARD-009, CON-CARD-002).
- Buttons show the Furby's Playroom emoji for their command above the label;
  labels are hyphenated in the card language (FR-CARD-006, NFR-CARD-001).
- Command grid with three columns on phones, four from 560 px and five from
  900 px of card width, at least 64 px high buttons and panels that scroll
  inside the card (NFR-CARD-001).
- `fullscreen: true` fixes the card to the dashboard view, with the title in
  the row of a mobile Back button and the status above the dock
  (NFR-CARD-003).
- Browsers without container queries, such as Safari on iOS 15 (iPhone 7),
  get viewport-based sizes and columns (NFR-CARD-005).
- Audio robustness for the vendored Furby's Playroom code: the player resumes
  an interrupted iOS audio context and stops a stuck tone, and the mood
  receiver resumes a suspended microphone context and ignores the echo of the
  card's own tone (FR-CARD-002, FR-CARD-009).
