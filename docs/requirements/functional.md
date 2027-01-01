<!--
SPDX-FileCopyrightText: 2026 Oleksiy Antonov
SPDX-License-Identifier: MIT
-->

# Functional requirements

| Item | Value |
| --- | --- |
| Document | Functional requirements |
| Product | `furby-boom-card` Lovelace card |
| Version | 0.1.0 |
| Author | Oleksiy Antonov |
| ID prefixes | `FR-CARD` |
| Related | [Requirements overview](index.md), [Design](../design.md) |

## Card

| ID | Requirement | Rationale | Prio | Verif. | Status | Source |
| --- | --- | --- | --- | --- | --- | --- |
| FR-CARD-001 | The module shall register `custom:furby-boom-card` and one card-picker entry, including after repeated resource loading. | Dashboards and the card picker reference the card by this name; resources can load twice. | High | T | Verified | STK-001 |
| FR-CARD-002 | Upon activation of one of the 24 labelled command controls (Furby's Playroom Kids: eight Silly Tricks, ten Feed Furby and six Dance Party commands), the card shall play the corresponding upstream ComAir command through the current browser's audio output. It shall ignore additional activations during playback or listening. | One clean two-packet transmission per tap is what the toy decodes. | High | T, D | Verified | STK-001, STK-002 |
| FR-CARD-003 | The card shall indicate playback and report failures visibly. It shall not indicate that the toy accepted a command. | The card cannot hear the toy; it can only report its own playback. | High | T | Verified | STK-001 |
| FR-CARD-004 | The card shall render its controls in German when the Home Assistant frontend language (`hass.locale.language`, otherwise `hass.language`) is German, and in English otherwise. | The household uses German and English dashboards. | Medium | T | Verified | STK-001 |
| FR-CARD-005 | The optional `title` shall be a non-empty string and the optional `fullscreen` a boolean; invalid values shall raise a configuration error. An option without a value shall take its default. Other keys used by Home Assistant or card-mod shall be accepted. | Configuration mistakes must be visible in the dashboard editor. | High | T | Verified | STK-001 |
| FR-CARD-006 | Each tab, command, Surprise Me and mood control shall show, before its label, the emoji that Furby's Playroom uses for it (for example 🍕 Pizza Party, 💨 Furby Fart, 🎵 Party Jam A, 🎲 Surprise Me, 🔮 Furby Mood), hidden from assistive technology so the label stays the accessible name. Command controls also show the Playroom subtitle when the card is at least 560 CSS pixels wide. | Children who cannot read yet recognise the commands by picture. | Medium | T | Verified | STK-001 |
| FR-CARD-007 | The top row shall be a tab list selecting one of four categories (Silly Tricks, Feed Furby, Dance Party, Furby Mood) whose panel is shown below; Silly Tricks is selected initially. Tabs shall follow the WAI-ARIA tabs pattern (`aria-selected`, `aria-controls`, roving focus with Arrow Left/Right, Home and End) and stay usable during playback. | The full command set does not fit one phone screen; Playroom groups it the same way. | High | T | Verified | STK-001 |
| FR-CARD-008 | Surprise Me! shall sit in the card header beside the title. Upon its activation, the card shall select a command uniformly at random from all 24 commands, open its tab, highlight its control for about two seconds and play it as in FR-CARD-002. | Playroom's favourite game for children. | Medium | T | Verified | STK-001 |
| FR-CARD-009 | Upon activation of the Furby Mood control, the card shall start the microphone, send the personality question (ComAir command 813) and listen for up to 20 seconds for one of the answers 900–911, ignoring its own playback. It shall then show the personality's emoji, name and description (kept for the page session), or report that no answer was heard, that listening stopped, or the microphone error. The receiver is the experimental, never toy-validated upstream decoder. | Playroom Kids shows Furby's current personality. | Low | T, D | Verified | STK-001, STK-002 |
| FR-CARD-010 | The card shall provide a Home Assistant visual editor form (`getConfigForm`) for `title` and `fullscreen`, labelled and explained in German for a German frontend and in English otherwise, and a live preview in the card picker. The form shall apply FR-CARD-005 and keep other keys, such as card-mod styles. While Home Assistant shows the card as a preview (card editor, card picker or dashboard edit mode), a `fullscreen` card shall stay a framed card so that it does not cover the editor. | Home Assistant recommends that cards can be added and set up without YAML. | Medium | T, D | Verified | STK-001 |

## Traceability

| Requirement | Design element | Verification |
| --- | --- | --- |
| FR-CARD-001 | Idempotent registration in `src/furby-boom-card.ts` | `tests/card/furby-boom-card.test.ts` |
| FR-CARD-002 | `tabs` command table, `FurbyBoomCard.play`, `ComAirPlayer` | `tests/card/furby-boom-card.test.ts`; demonstration on the toy |
| FR-CARD-003 | Status line (`role="status"`) | `tests/card/furby-boom-card.test.ts` |
| FR-CARD-004 | `copy`, `tabs` and `personalities` label tables | `tests/card/furby-boom-card.test.ts` |
| FR-CARD-005 | `FurbyBoomCard.setConfig` | `tests/card/furby-boom-card.test.ts` |
| FR-CARD-006 | `tabs` emoji column, `.icon` and `.sub` spans | `tests/card/furby-boom-card.test.ts` |
| FR-CARD-007 | `role="tablist"` bar, `FurbyBoomCard.select` and key handler | `tests/card/furby-boom-card.test.ts` |
| FR-CARD-008 | `FurbyBoomCard.surprise`, `.picked` highlight | `tests/card/furby-boom-card.test.ts` |
| FR-CARD-009 | `FurbyBoomCard.askMood`, `ComAirReceiver`, Goertzel worklet | `tests/card/furby-boom-card.test.ts`, `tests/card/vendor-receiver.test.ts`; demonstration on the toy |
| FR-CARD-010 | `FurbyBoomCard.getConfigForm`, `preview` and `editMode` setters, `editor` label table, `customCards` entry | `tests/card/furby-boom-card.test.ts`; demonstration in the Home Assistant card editor |
