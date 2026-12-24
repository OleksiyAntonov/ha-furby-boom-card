---
applyTo: "src/**,tests/card/**,*.ts,*.js,scripts/*.mjs"
---
<!--
SPDX-FileCopyrightText: 2026 Oleksiy Antonov
SPDX-License-Identifier: MIT
-->

# TypeScript rules

- Start every own file with the SPDX comment lines. Do not edit or reformat
  `src/vendor/playroom/`; see `NOTICE`.
- Keep `tsc` strict (`exactOptionalPropertyTypes`) and ESLint
  `strictTypeChecked` clean; `noUncheckedIndexedAccess` is omitted only
  because of the vendor code. Do not disable rules inline without a recorded
  reason.
- Narrow DOM values with `instanceof`, type guards or the `required` helper,
  not non-null assertions.
- Keep the shadow template static; render dynamic text with `textContent`.
- Register custom elements idempotently; never redefine an existing name.
- No runtime imports outside `src/`; bundle with esbuild only.
