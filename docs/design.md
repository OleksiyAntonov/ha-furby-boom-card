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
  furby -. personality answer .-> mic[(Microphone)]
  mic --> worklet[Goertzel worklet]
  worklet --> receiver[ComAirReceiver]
  receiver --> card
```

The card is one custom element without a Home Assistant integration. It
reads only the frontend language from `hass` and never calls an action
(CON-CARD-002).

| Element | Responsibility | Requirements |
| --- | --- | --- |
| `src/furby-boom-card.ts` | Registration, configuration, labels, tabs, Surprise Me, mood question, layout, playback state | FR-CARD-001..009, NFR-CARD-001..003, NFR-CARD-005, CON-CARD-002 |
| `src/vendor/playroom/` | Pinned ComAir packet encoder, synthesiser, Web Audio player and microphone receiver with its Goertzel worklet | FR-CARD-002, FR-CARD-009, CON-CARD-001 |
| `scripts/build.mjs` | esbuild bundle with every MIT notice in the header | NFR-CARD-004, CON-CARD-001 |

## Playback

A tap unlocks the shared `AudioContext` in the same task (WebKit requirement)
and sends one command. Every card on the page shares one player and a
module-level busy flag, so a second tap during playback is ignored and two
transmissions never overlap. Upstream timeouts drop a stuck context so the
next tap creates a fresh one.

## Commands and tabs

`tabs` holds Furby's Playroom Kids commands in its order: Silly Tricks (8),
Feed Furby (10), Dance Party (6) and Furby Mood, each with the Playroom emoji
and English and German title and subtitle. The top row is a WAI-ARIA tab
list that shows one panel at a time; tabs remain usable while a command
plays. Surprise Me picks one of the 24 commands with `Math.random`, opens its
tab, highlights the button and plays it.

## Mood question

Furby Mood is the only feature that listens (CON-CARD-002). After the tap the
card unlocks audio in the same task, then starts `ComAirReceiver`, which asks
for an unprocessed mono microphone stream and loads the Goertzel
`AudioWorklet` from a Blob URL, because the card is one bundled file. It then
sends command 813. The receiver resumes its audio context if iOS created it
suspended after the permission prompt. The shared player mutes the receiver
while it plays and for 150 ms afterwards, and muting forgets any half-packet
heard before, so the card's own tones and their echo are never decoded. The
first 900–911 command heard settles the question; otherwise it ends after
20 seconds, when the page is
hidden or when the card is removed. Every path stops the tracks, disconnects
the graph and closes the receiver's audio context, so the iOS recording
indicator goes off. A `stop()` during a pending `start()` aborts it and
releases a late microphone stream. The last answer is kept for the page
session and shown by every card.

Upstream has not validated the receiver on a real Furby; the unit tests only
prove that a synthesised answer decodes through the embedded worklet. On
iPhone an active microphone can switch playback to the receiver speaker or
lower its volume until listening stops.

## Layout

The title sits in a header row. With `fullscreen: true` the card is fixed to
the dashboard view like the mobile Back button and dock, so the title shares
the Back button's row and the status line stays above the dock. A
`ResizeObserver` on the view container keeps the card clear of a visible Home
Assistant sidebar (the same approach as the AppKettle card).

Each button shows the emoji Furby's Playroom uses for its command above the
label, and the subtitle from 560 px of card width. The emoji are Unicode
characters drawn by the device's emoji font; the card ships no image files.
The Playroom mascot and app icons are not used.

Sizes scale with the card width through container queries (`cqi`). Safari
15 (iOS 15, the last version for the iPhone 7) does not support them and
drops those declarations, so each one follows a viewport-relative (`vw`)
fallback, and an `@supports not (container-type: inline-size)` block switches
to four and five columns from 560 px and 900 px viewports instead of card
widths (NFR-CARD-005). The command grid has three columns on phones and five
on low landscape phones; panels scroll inside the card when they do not fit.
Surprise Me! sits in the header beside the title, with its icon beside the
label, so the four tabs always have the row below to themselves. The panel
carries the card language in `lang`, so labels are hyphenated
(`hyphens: auto`) instead of being split at arbitrary letters.

## Upstream code

`src/vendor/playroom/` is copied from Furby's Playroom at the commit named in
`NOTICE`, with only the local changes listed there. Update it by copying a
newer upstream commit, then record the commit and the changes in `NOTICE`.
The player also resumes an `interrupted` WebKit context (after a phone
call), stops a stuck buffer source on its playback timeout and disconnects
every finished source; the synthesised waveform is unchanged.
ESLint does not restyle it; `tsc` checks it without
`noUncheckedIndexedAccess`, which the upstream code does not satisfy.

## Dependencies

The card has no runtime dependencies (NFR-CARD-004). The only third-party
code is the MIT-licensed Playroom engine and receiver and the Hacksby
checksum table they port; their notices are in `src/vendor/playroom/LICENSE`,
`src/vendor/playroom/LICENSE.Hacksby` and the bundle header.
