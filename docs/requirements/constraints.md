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
| CON-CARD-001 | The card shall use the pinned Furby's Playroom ComAir player, encoder and receiver without replacing the waveform or decoding implementation. Distribution shall include the upstream license notices. | The upstream engine works on real toys; MIT requires the notices. | Must | T, I | Verified | STK-002 |
| CON-CARD-002 | The card shall request microphone access only after an explicit Furby Mood activation and shall release it on the answer, after 20 seconds, when the page is hidden or when the card is removed. It shall only decode ComAir tones in memory and never record, store or transmit audio. It shall not call Home Assistant actions, play on load or send background keep-alives. | Sound and listening must only follow a deliberate tap; minimal privacy-relevant access. | Must | T, I | Verified | STK-001 |

## Traceability

| Requirement | Design element | Verification |
| --- | --- | --- |
| CON-CARD-001 | `src/vendor/playroom/` (pinned commit), bundle banner | `tests/card/vendor-playroom.test.ts`, `tests/card/vendor-receiver.test.ts`; inspection of `NOTICE` and the bundle header |
| CON-CARD-002 | No `hass` action calls; audio context created on the first tap; `askMood` cleanup, `visibilitychange` and `disconnectedCallback` stop the receiver | `tests/card/furby-boom-card.test.ts`; code inspection |
