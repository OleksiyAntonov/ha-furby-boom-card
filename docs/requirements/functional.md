<!--
SPDX-FileCopyrightText: 2026 Oleksiy Antonov
SPDX-License-Identifier: MIT
-->

# Functional requirements

| Item | Value |
| --- | --- |
| Document | Functional requirements |
| Product | `furby-boom-card` Lovelace card |
| Version | 0.1 (draft) |
| Author | Oleksiy Antonov |
| ID prefixes | `FR-CARD` |
| Related | [Requirements overview](index.md), [Design](../design.md) |

## Card

| ID | Requirement | Rationale | Prio | Verif. | Status | Source |
| --- | --- | --- | --- | --- | --- | --- |
| FR-CARD-001 | The module shall register `custom:furby-boom-card` and one card-picker entry, including after repeated resource loading. | Dashboards and the card picker reference the card by this name; resources can load twice. | Must | T | Verified | STK-001 |
| FR-CARD-002 | Upon activation of one of the six labelled controls, the card shall play the corresponding upstream ComAir command through the current browser's audio output. It shall ignore additional activations during playback. | One clean two-packet transmission per tap is what the toy decodes. | Must | T, D | Implemented (D: toy reaction in the Companion app) | STK-001, STK-002 |
| FR-CARD-003 | The card shall indicate playback and report failures visibly. It shall not indicate that the toy accepted a command. | The card cannot hear the toy; it can only report its own playback. | Must | T | Verified | STK-001 |
| FR-CARD-004 | The card shall render its controls in German when the Home Assistant frontend language (`hass.locale.language`, otherwise `hass.language`) is German, and in English otherwise. | The household uses German and English dashboards. | Should | T | Verified | STK-001 |
| FR-CARD-005 | The optional `title` shall be a non-empty string and the optional `fullscreen` a boolean; invalid values shall raise a configuration error. Other keys used by Home Assistant or card-mod shall be accepted. | Configuration mistakes must be visible in the dashboard editor. | Must | T | Verified | STK-001 |

## Traceability

| Requirement | Design element | Verification |
| --- | --- | --- |
| FR-CARD-001 | Idempotent registration in `src/furby-boom-card.ts` | `tests/card/furby-boom-card.test.ts` |
| FR-CARD-002 | `FurbyBoomCard.play`, `ComAirPlayer` | `tests/card/furby-boom-card.test.ts`; demonstration on the toy |
| FR-CARD-003 | Status line (`role="status"`) | `tests/card/furby-boom-card.test.ts` |
| FR-CARD-004 | `copy` and `commands` label tables | `tests/card/furby-boom-card.test.ts` |
| FR-CARD-005 | `FurbyBoomCard.setConfig` | `tests/card/furby-boom-card.test.ts` |
