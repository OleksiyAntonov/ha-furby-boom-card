<!--
SPDX-FileCopyrightText: 2026 Oleksiy Antonov
SPDX-License-Identifier: MIT
-->

# Design

| Item | Value |
| --- | --- |
| Document | Architecture and detailed design |
| Product | `furby-boom-card` Lovelace card |
| Author | Oleksiy Antonov |
| Related | [Requirements](requirements/index.md), [Traceability matrix](requirements/traceability.md) |

## Architecture

```mermaid
flowchart LR
  user([Tap]) --> card[FurbyBoomCard]
  card --> player[ComAirPlayer]
  player --> synth[synthesizeCommand]
  synth --> packet[makePacket]
  player --> audio[(Web Audio speaker)]
  audio -. ultrasonic ComAir .-> furby([Furby Boom])
```

The card is one custom element without a Home Assistant integration. It
reads only the frontend language from `hass` and never calls an action
(CON-CARD-002).

| Element | Responsibility | Requirements |
| --- | --- | --- |
| `src/furby-boom-card.ts` | Registration, configuration, labels, layout, playback state | FR-CARD-001..005, NFR-CARD-001..003 |
| `src/vendor/playroom/` | Pinned ComAir packet encoder, synthesiser and Web Audio player | FR-CARD-002, CON-CARD-001 |
| `scripts/build.mjs` | esbuild bundle with every MIT notice in the header | NFR-CARD-004, CON-CARD-001 |

## Playback

A tap unlocks the shared `AudioContext` in the same task (WebKit requirement)
and sends one command. Every card on the page shares one player and a
module-level busy flag, so a second tap during playback is ignored and two
transmissions never overlap. Upstream timeouts drop a stuck context so the
next tap creates a fresh one.

## Upstream code

`src/vendor/playroom/` is copied from Furby's Playroom at the commit named in
`NOTICE`, with only the local changes listed there. Update it by copying a
newer upstream commit, then record the commit and the changes in `NOTICE`.
ESLint does not restyle it; `tsc` checks it without
`noUncheckedIndexedAccess`, which the upstream code does not satisfy.

## Dependencies

The card has no runtime dependencies (NFR-CARD-004). The only third-party
code is the MIT-licensed Playroom engine and the Hacksby checksum table it
ports; their notices are in `src/vendor/playroom/LICENSE`,
`src/vendor/playroom/LICENSE.Hacksby` and the bundle header.
