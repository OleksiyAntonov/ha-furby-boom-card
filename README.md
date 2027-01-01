<!--
SPDX-FileCopyrightText: 2026 Oleksiy Antonov
SPDX-License-Identifier: MIT
-->

# Furby Boom Card

[![CI](https://github.com/OleksiyAntonov/ha-furby-boom-card/actions/workflows/ci.yml/badge.svg)](https://github.com/OleksiyAntonov/ha-furby-boom-card/actions/workflows/ci.yml)
[![HACS](https://img.shields.io/badge/HACS-Custom-orange.svg)](https://hacs.xyz/)

Lovelace dashboard card that plays the 24 Furby's Playroom Kids commands
(Silly Tricks, Feed Furby, Dance Party and Surprise Me!) through the speaker
of the phone, tablet or wall display showing it, and can ask Furby for its
mood. It uses the ComAir audio engine of
[Furby's Playroom](https://bbbenji.github.io/furbys_playroom/) and needs Home
Assistant 2026.3.0 or newer, but no integration, Bluetooth or external
service. Only the experimental Furby Mood listens with the microphone, after
a tap and for at most 20 seconds.

> [!IMPORTANT]
> On an iPhone with the Ring/Silent switch (or the Action button) set to
> silent mode, the card plays no sound, so Furby does not react. Switch silent
> mode off and turn the volume up before playing commands.

## Quick start

After installing the card, pick **Furby Boom** in the dashboard card picker
and set the title and fullscreen mode in the visual editor, or add it in
YAML:

```yaml
type: custom:furby-boom-card
title: Furby Boom
fullscreen: false
```

All options are in the
[usage manual](https://oleksiyantonov.github.io/ha-furby-boom-card/usage.html).

## Screenshots

Local preview at iPhone 16 Pro size; select a thumbnail for the full image.
iPhone 7 sizes are in the
[usage manual](https://oleksiyantonov.github.io/ha-furby-boom-card/usage.html#screenshots).

| Silly Tricks | Feed Furby | Furby Mood | Landscape |
| --- | --- | --- | --- |
| [<img src="docs/_static/furby-tricks-thumb.png" width="115" alt="Silly Tricks commands">](docs/_static/furby-tricks.png) | [<img src="docs/_static/furby-feed-thumb.png" width="115" alt="Feed Furby commands">](docs/_static/furby-feed.png) | [<img src="docs/_static/furby-mood-thumb.png" width="115" alt="Furby Mood">](docs/_static/furby-mood.png) | [<img src="docs/_static/furby-feed-landscape-thumb.png" width="250" alt="Feed Furby in landscape">](docs/_static/furby-feed-landscape.png) |

## Documentation

- [Installation](https://oleksiyantonov.github.io/ha-furby-boom-card/installation.html)
- [Usage](https://oleksiyantonov.github.io/ha-furby-boom-card/usage.html)
- [Documentation home](https://oleksiyantonov.github.io/ha-furby-boom-card/)
- [Release procedure](https://oleksiyantonov.github.io/ha-furby-boom-card/versioning.html)
  and [changelog](https://github.com/OleksiyAntonov/ha-furby-boom-card/blob/main/CHANGELOG.md)

## Support and license

- [Issues](https://github.com/OleksiyAntonov/ha-furby-boom-card/issues)
- [Contributing](https://github.com/OleksiyAntonov/ha-furby-boom-card/blob/main/CONTRIBUTING.md)
- [Security](https://github.com/OleksiyAntonov/ha-furby-boom-card/blob/main/SECURITY.md)
- [Accessibility](https://github.com/OleksiyAntonov/ha-furby-boom-card/blob/main/ACCESSIBILITY.md)
- [MIT License](https://github.com/OleksiyAntonov/ha-furby-boom-card/blob/main/LICENSE);
  the embedded Furby's Playroom and Hacksby code keep their MIT notices, see
  [NOTICE](https://github.com/OleksiyAntonov/ha-furby-boom-card/blob/main/NOTICE)

Furby is a trademark of Hasbro. Unofficial project; not affiliated with or
endorsed by Hasbro or the Furby's Playroom author.
