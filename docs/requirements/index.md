<!--
SPDX-FileCopyrightText: 2026 Oleksiy Antonov
SPDX-License-Identifier: MIT
-->

# Requirements

| Item | Value |
| --- | --- |
| Document | Requirements overview |
| Product | `furby-boom-card` Lovelace card |
| Version | 0.1.0 |
| Author | Oleksiy Antonov |
| Related | [Design](../design.md), [Traceability matrix](traceability.md) |

The card plays Furby Boom ComAir commands through the speaker of the device
that shows the Home Assistant dashboard. It has no integration, entity or
action call; the audio engine is the pinned
[Furby's Playroom](https://github.com/bbbenji/furbys_playroom) ComAir code.

## Stakeholder needs

| ID | Need |
| --- | --- |
| STK-001 | Control a Furby Boom from a phone dashboard in the Home Assistant Companion app or from a large wall touchscreen. |
| STK-002 | Reuse the working Furby's Playroom implementation and its sounds instead of producing new sound files. |

## Attributes

| Attribute | Values |
| --- | --- |
| Prio | Critical, High, Medium, Low |
| Verif. | T (test), I (inspection), D (demonstration on real hardware) |
| Status | Draft, Implemented (missing checks in brackets), Verified, Open, Rejected, Obsolete |

Priorities express importance, independently of the normative **shall**
wording: Critical is reserved for the microphone privacy constraint
(CON-CARD-002), High replaces Must, Medium replaces Should and Low replaces
Could.

Every requirement must be **Verified** before a public release
(`belaypin trace --require-verified`). Requirement IDs are stable;
follow [Writing requirements](writing.md).

```{toctree}
:maxdepth: 1

functional
non-functional
constraints
traceability
writing
```
