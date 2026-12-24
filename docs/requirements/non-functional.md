<!--
SPDX-FileCopyrightText: 2026 Oleksiy Antonov
SPDX-License-Identifier: MIT
-->

# Non-functional requirements

| Item | Value |
| --- | --- |
| Document | Non-functional requirements |
| Product | `furby-boom-card` Lovelace card |
| Version | 0.1 (draft) |
| Author | Oleksiy Antonov |
| ID prefixes | `NFR-CARD` |
| Related | [Requirements overview](index.md), [Design](../design.md) |

## Card

| ID | Requirement | Rationale | Prio | Verif. | Status | Source |
| --- | --- | --- | --- | --- | --- | --- |
| NFR-CARD-001 | The card shall show a two-column grid below 560 CSS pixels of card width and a three-column grid at or above 560 pixels, with native keyboard-accessible buttons at least 64 CSS pixels high. | Large touch targets for children on phones and wall displays. | Must | I | Verified | STK-001 |
| NFR-CARD-002 | The card shall unlock the browser audio context during the activation gesture and support a single-card Home Assistant panel view. | iOS WebKit plays audio only after a same-task user gesture. | Must | T, D | Implemented (D: audio in the iOS Companion app) | STK-001 |
| NFR-CARD-003 | When its host has a fixed height (for example a wall-display grid cell), the buttons shall grow to fill the remaining card height. With `fullscreen: true` the card shall fill the dynamic viewport height without a frame and reserve 60 px plus the top safe area and 72 px plus the bottom safe area (overridable with `--furby-inset-top` and `--furby-inset-bottom`) for dashboard overlays such as a Back button and a navigation dock. | Phone dashboards overlay a Back button and a dock. | Should | I, D | Implemented (D: Companion app and wall display) | STK-001 |
| NFR-CARD-004 | The release shall be one self-contained ES module, `furby-boom-card.js`, without runtime dependencies, carrying every MIT license notice in its header and a `MAJOR.MINOR.PATCH` version. | HACS installs only this file; the notices must travel with it. | Must | T, I | Verified | STK-002 |

## Traceability

| Requirement | Design element | Verification |
| --- | --- | --- |
| NFR-CARD-001 | Container-query grid in the card style | Browser inspection at 390, 559, 560 and 1680 px |
| NFR-CARD-002 | `ComAirPlayer.unlock` in the click handler | `tests/card/furby-boom-card.test.ts`; demonstration in the Companion app |
| NFR-CARD-003 | Flex panel and `:host([fullscreen])` style | Inspection in the Companion app and on the wall display |
| NFR-CARD-004 | `scripts/build.mjs`, `scripts/versioning.py` | CI build check, `make version-check` |
