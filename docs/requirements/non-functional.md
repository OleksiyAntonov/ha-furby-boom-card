<!--
SPDX-FileCopyrightText: 2026 Oleksiy Antonov
SPDX-License-Identifier: MIT
-->

# Non-functional requirements

| Item | Value |
| --- | --- |
| Document | Non-functional requirements |
| Product | `furby-boom-card` Lovelace card |
| Version | 0.1.0 |
| Author | Oleksiy Antonov |
| ID prefixes | `NFR-CARD` |
| Related | [Requirements overview](index.md), [Design](../design.md) |

## Card

| ID | Requirement | Rationale | Prio | Verif. | Status | Source |
| --- | --- | --- | --- | --- | --- | --- |
| NFR-CARD-001 | The command grid shall have three columns below 560 CSS pixels of card width, four from 560 and five from 900 pixels (five on landscape viewports up to 500 px high), with native keyboard-accessible buttons at least 64 CSS pixels high. The panels shall scroll inside the card when their commands do not fit. | Large touch targets for children on phones and wall displays. | Must | T, I | Verified | STK-001 |
| NFR-CARD-002 | The card shall unlock the browser audio context during the activation gesture and support a single-card Home Assistant panel view. | iOS WebKit plays audio only after a same-task user gesture. | Must | T, D | Verified | STK-001 |
| NFR-CARD-003 | When its host has a fixed height (for example a wall-display grid cell), the buttons shall grow to fill the remaining card height. With `fullscreen: true` the card shall be fixed to the dashboard view's edges without a frame, place its title in the row of the fixed 44 px Back button (8 px plus the top safe area from the top, 44 px start inset), keep a 44 px end inset in that row free for an app overlay such as the iOS Companion kiosk-settings button, and keep 72 px plus the bottom safe area free for the navigation dock in portrait and landscape orientation (command icons are capped at 10 % of the viewport height; on landscape viewports up to 500 px high the tab and Surprise Me icons sit beside their labels and command subtitles are hidden) (overridable with `--furby-inset-top`, `--furby-inset-start`, `--furby-inset-end` and `--furby-inset-bottom`). | Phone dashboards overlay a Back button and a dock; empty space above the title wastes the small screen. | Should | I, D | Verified | STK-001 |
| NFR-CARD-004 | The release shall be one self-contained ES module, `furby-boom-card.js`, without runtime dependencies, carrying every MIT license notice in its header and a `MAJOR.MINOR.PATCH` version. | HACS installs only this file; the notices must travel with it. | Must | T, I | Verified | STK-002 |
| NFR-CARD-005 | In browsers without CSS container queries (iOS 15 Safari, for example on an iPhone 7) the card shall remain fully usable: every container-relative size shall fall back to a viewport-relative size and the four- and five-column grids to viewport widths of at least 560 and 900 CSS pixels. | Older phones keep the Companion app on iOS 15. | Should | T, D | Verified | STK-001 |

## Traceability

| Requirement | Design element | Verification |
| --- | --- | --- |
| NFR-CARD-001 | Container-query grid in the card style | `tests/card/furby-boom-card.test.ts`; browser inspection at 375, 390, 402, 560 and 1570 px |
| NFR-CARD-002 | `ComAirPlayer.unlock` in the click handler | `tests/card/furby-boom-card.test.ts`; demonstration in the Companion app |
| NFR-CARD-003 | Flex panel, `:host([fullscreen])` style and view-bound tracking | `tests/card/furby-boom-card.test.ts`; inspection in the Companion app and on the wall display |
| NFR-CARD-004 | `scripts/build.mjs`, `belaypin version` (`pyproject.toml`) | CI build check, `make version-check` |
| NFR-CARD-005 | Viewport fallback declarations and `@supports not (container-type: inline-size)` grid | `tests/card/furby-boom-card.test.ts`; demonstration on the iPhone 7 |
