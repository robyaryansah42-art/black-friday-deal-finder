// Deal Scout — the hand-in program for make.fun black-friday-deal-finder-01.
//
// What it does, in plain terms: it takes the finished site in this repo's
// app/ folder and the screenshots in screenshots/, puts copies of both into
// the output directory the grader reads (/output, or MAKEFUN_OUTPUT_DIR when
// set for a local run), and writes dossier.json there — the summary of the
// site that the judge reads, built with the vendored make.fun library.
//
// vendor/makefun-frontend.ts is the kit's copy, unchanged: the scorer rebuilds
// the dossier with its own copy of that library and expects the bytes to
// match, so this file must not be edited.
//
// Run it from the repo root with Node 22 or later:
//   MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const destination = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function freshDir(path) {
  if (existsSync(path)) rmSync(path, { recursive: true, force: true });
  mkdirSync(path, { recursive: true });
}

function stageFolder(name) {
  const from = join(repoRoot, name);
  const to = join(destination, name);
  if (!existsSync(from)) return;
  freshDir(to);
  cpSync(from, to, { recursive: true });
}

mkdirSync(destination, { recursive: true });
stageFolder("app");
stageFolder("screenshots");

const dossier = buildDossier(destination, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(destination, "dossier.json"), dossier);

console.log(`Deal Scout staged in ${destination}`);
