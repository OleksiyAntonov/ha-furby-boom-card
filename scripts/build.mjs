// SPDX-FileCopyrightText: 2026 Oleksiy Antonov
// SPDX-License-Identifier: MIT
// Bundle the card into the single HACS file dist/furby-boom-card.js. HACS
// installs only that file, so every MIT notice is embedded in its banner.
import { readFileSync } from "node:fs";
import { build } from "esbuild";

const notices = ["LICENSE", "src/vendor/playroom/LICENSE", "src/vendor/playroom/LICENSE.Hacksby"]
  .map((path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8").trim())
  .join("\n\n----\n\n");

await build({
  entryPoints: ["src/furby-boom-card.ts"],
  bundle: true,
  format: "esm",
  target: "es2022",
  minify: true,
  legalComments: "none",
  banner: { js: `/*!\n${notices}\n*/` },
  outfile: "dist/furby-boom-card.js",
});
