<!--
SPDX-FileCopyrightText: 2026 Oleksiy Antonov
SPDX-License-Identifier: MIT
-->

# Accessibility

## Commitment

`furby-boom-card` aims to be usable by everyone, including people who use
assistive technologies such as screen readers, keyboard-only navigation,
magnification or high-contrast settings. Accessibility barriers in the card
and its documentation are treated as bugs. The project makes no formal
conformance claim (for example to WCAG 2.2) because no accessibility audit
has been performed.

## Supported environments

- **Card:** the card runs in the Home Assistant frontend in current desktop
  and mobile browsers and the Home Assistant companion apps. Its buttons are
  native, at least 64 CSS pixels high, keyboard operable and labelled with
  text; playback results are announced in a status line.
- **Documentation:** the
  [documentation site](https://oleksiyantonov.github.io/ha-furby-boom-card/)
  uses the Sphinx Furo theme with light and dark modes.

## Known limitations

- The card controls a toy with ultrasonic tones; feedback is the toy's own
  reaction, which the card cannot detect.
- The button colours are fixed unless overridden with CSS variables.
- The card is available in English and German; the documentation in English
  only. Neither has been tested with screen readers.

## Reporting barriers

Please report any barrier you encounter with the
[accessibility issue form](https://github.com/OleksiyAntonov/ha-furby-boom-card/issues/new?template=accessibility.yml).
Describe what you tried to do, what happened, and which assistive technology
or browser you used. Reports are answered on a best-effort basis.
