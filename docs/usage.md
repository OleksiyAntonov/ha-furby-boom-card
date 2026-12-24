<!--
SPDX-FileCopyrightText: 2026 Oleksiy Antonov
SPDX-License-Identifier: MIT
-->

# Usage

Add a card with `type: custom:furby-boom-card`.

| Option | Type | Default | Meaning |
| --- | --- | --- | --- |
| `title` | non-empty string | `Furby Boom` | Card heading |
| `fullscreen` | boolean | `false` | Fill the screen height without a frame, leaving room for overlays at the top and bottom |

The labels follow the Home Assistant language: German for German, otherwise
English.

## Layout

Below 560 px of card width the buttons form two columns, from 560 px three.
In a fixed-height layout cell (for example a wall-display grid) the buttons
grow to fill the card.

With `fullscreen: true` the card reserves 60 px at the top and 72 px at the
bottom, plus the device safe areas. Change them with the CSS variables
`--furby-inset-top` and `--furby-inset-bottom` (for example with card-mod).
`--furby-button-background` and `--furby-button-color` set the button
colours.

For a dedicated dashboard in the Home Assistant Companion app, use a one-card
panel view:

```yaml
views:
  - title: Furby Boom
    path: furby-boom
    type: panel
    cards:
      - type: custom:furby-boom-card
        fullscreen: true
```

## Playing commands

Wake the toy and put it near the device playing the sound. Start with a low
speaker volume, away from ears. Tap one button and watch the toy. The card
reports whether the tone was played, not whether the toy received it. If
playback works but Furby does not react, use the built-in speaker close to
the toy instead of a Bluetooth or cast output; do not compensate by playing
tones loudly.

On iPhone and iPad, sound starts only from a tap on the card. A failed or
stuck playback shows an error; tap again to retry.
