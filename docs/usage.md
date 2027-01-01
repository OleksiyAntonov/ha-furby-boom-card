<!--
SPDX-FileCopyrightText: 2026 Oleksiy Antonov
SPDX-License-Identifier: MIT
-->

# Usage

Add the card from the card picker (**Furby Boom**, with a live preview) or
with `type: custom:furby-boom-card`. The visual editor sets the title and
fullscreen mode; it keeps other options, such as card-mod styles. An empty
title shows `Furby Boom`. In the editor preview and in dashboard edit mode a
fullscreen card stays a framed card; it fills the screen again after saving.

| Option | Type | Default | Meaning |
| --- | --- | --- | --- |
| `title` | non-empty string | `Furby Boom` | Card heading |
| `fullscreen` | boolean | `false` | Fill the screen height without a frame, leaving room for overlays at the top and bottom |

The labels follow the Home Assistant language: German for German, otherwise
English.

## Layout

Surprise Me! sits at the top, beside the title. The row below selects a
category: Silly Tricks, Feed Furby, Dance Party or Furby Mood. Below 560 px
of card width the commands form three columns, from 560 px four (with
subtitles) and from 900 px five. When they do not fit, the panel scrolls
inside the card.

With `fullscreen: true` the card covers the dashboard view. Its title shares
the row of a mobile Back button (8 px from the top and 44 px from the start
edge). The same row keeps 44 px free at the end edge, so Surprise Me! stays
clear of the iOS Companion app's kiosk-settings button in the top-end corner.
72 px at the bottom stay free for a navigation dock, plus the device safe
areas. Change them with the CSS variables `--furby-inset-top`,
`--furby-inset-start`, `--furby-inset-end` and `--furby-inset-bottom` (for
example with card-mod).

Each button shows a picture before its label, the same emoji Furby's Playroom
uses, so children who cannot read yet find the commands.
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

## Screenshots

Local Chromium previews at phone viewport sizes with `fullscreen: true` and
no Back button or dock; the emoji are rendered with Noto Color Emoji. On a
phone they use the system emoji.

### iPhone 7 (375 x 667)

| Silly Tricks | Feed Furby | Dance Party | Furby Mood |
| --- | --- | --- | --- |
| ![Silly Tricks commands on iPhone 7](./_static/furby-iphone7-tricks.png) | ![Feed Furby commands on iPhone 7](./_static/furby-iphone7-feed.png) | ![Dance Party commands on iPhone 7](./_static/furby-iphone7-dance.png) | ![Furby Mood on iPhone 7](./_static/furby-iphone7-mood.png) |

In landscape (667 x 375) the command panel scrolls inside the card:

| Silly Tricks | Feed Furby |
| --- | --- |
| ![Silly Tricks in iPhone 7 landscape](./_static/furby-iphone7-tricks-landscape.png) | ![Feed Furby in iPhone 7 landscape](./_static/furby-iphone7-feed-landscape.png) |

### iPhone 16 Pro (402 x 874) portrait

| Silly Tricks | Feed Furby | Dance Party | Furby Mood |
| --- | --- | --- | --- |
| ![Silly Tricks commands in three columns](./_static/furby-tricks.png) | ![Feed Furby commands in three columns](./_static/furby-feed.png) | ![Dance Party commands in three columns](./_static/furby-dance.png) | ![Furby Mood with the Ask Furby's Mood button](./_static/furby-mood.png) |

### iPhone 16 Pro (874 x 402) landscape

| Silly Tricks | Feed Furby |
| --- | --- |
| ![Silly Tricks in landscape with icons beside the tab labels](./_static/furby-tricks-landscape.png) | ![Feed Furby in landscape with five command columns](./_static/furby-feed-landscape.png) |

## Playing commands

The commands are those of Furby's Playroom Kids. Surprise Me plays a random
one, opens its category and highlights it.

Wake the toy and put it near the device playing the sound. Start with a low
speaker volume, away from ears. Tap one button and watch the toy. The card
reports whether the tone was played, not whether the toy received it. If
playback works but Furby does not react, use the built-in speaker close to
the toy instead of a Bluetooth or cast output; do not compensate by playing
tones loudly.

On iPhone and iPad, sound starts only from a tap on the card. A failed or
stuck playback shows an error; tap again to retry.
On an iPhone in silent mode (Ring/Silent switch or Action button) the card
plays no sound and Furby does not react, including to the mood question.
Switch silent mode off and turn the volume up first.
The card also works in Safari 15 (iOS 15, for example on an iPhone 7); there
it sizes the buttons from the screen width instead of the card width.

## Furby's mood

The Furby Mood tab asks Furby for its personality. This is the only feature
that uses the microphone, and it is experimental: the decoder comes from
Furby's Playroom and has not been tested on a real toy there.

1. Hold the awake Furby close to the device and tap **Ask Furby's Mood**.
2. Allow microphone access the first time (in the Companion app, also in the
   iOS settings for Home Assistant).
3. The card plays the question and listens for up to 20 seconds. It shows the
   personality, or "No answer heard".

Listening stops at the answer, after 20 seconds, when you switch apps or
leave the page. Audio is decoded in memory and never recorded or sent. On
iPhone the sound can become quieter or move to the earpiece while the
microphone is active.
