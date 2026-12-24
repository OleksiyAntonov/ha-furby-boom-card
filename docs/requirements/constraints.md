<!--
SPDX-FileCopyrightText: 2026 Oleksiy Antonov
SPDX-License-Identifier: MIT
-->

# Constraints

| Item | Value |
| --- | --- |
| Document | Constraints |
| Product | `furby-boom-card` Lovelace card |
| Version | 0.1 (draft) |
| Author | Oleksiy Antonov |
| ID prefixes | `CON-CARD` |
| Related | [Requirements overview](index.md), [Design](../design.md) |

## Card

| ID | Requirement | Rationale | Prio | Verif. | Status | Source |
| --- | --- | --- | --- | --- | --- | --- |
| CON-CARD-001 | The card shall use the pinned Furby's Playroom ComAir player and encoder without replacing the waveform implementation. Distribution shall include the upstream license notices. | The upstream engine works on real toys; MIT requires the notices. | Must | T, I | Verified | STK-002 |
| CON-CARD-002 | The card shall not request microphone access, call Home Assistant actions, play on load or send background keep-alives. | Sound must only follow a deliberate tap; no privacy-relevant access. | Must | T, I | Verified | STK-001 |

## Traceability

| Requirement | Design element | Verification |
| --- | --- | --- |
| CON-CARD-001 | `src/vendor/playroom/` (pinned commit), bundle banner | `tests/card/vendor-playroom.test.ts`; inspection of `NOTICE` and the bundle header |
| CON-CARD-002 | No `hass` action calls; audio context created on the first tap | `tests/card/furby-boom-card.test.ts`; code inspection |
