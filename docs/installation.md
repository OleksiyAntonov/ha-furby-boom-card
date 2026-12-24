<!--
SPDX-FileCopyrightText: 2026 Oleksiy Antonov
SPDX-License-Identifier: MIT
-->

# Installation

The card needs Home Assistant 2026.3.0 or newer. It has no integration.

## HACS

1. In HACS, open the menu, choose **Custom repositories** and add
   `https://github.com/OleksiyAntonov/ha-furby-boom-card` with type
   **Dashboard**.
2. Install **Furby Boom Card**. HACS downloads `furby-boom-card.js` and adds
   it as a dashboard resource.
3. Reload the browser or the Companion app.

## Manual

1. Download `furby-boom-card.js` from the latest
   [GitHub release](https://github.com/OleksiyAntonov/ha-furby-boom-card/releases).
2. Copy it to `config/www/furby-boom-card.js`.
3. In **Settings → Dashboards → ⋮ → Resources**, add
   `/local/furby-boom-card.js` as a **JavaScript module**.
4. Reload the browser or the Companion app.

The file carries all license notices in its header; no other file is needed.
