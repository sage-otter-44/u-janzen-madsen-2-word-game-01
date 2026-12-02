// ANVIL WORDS — entrypoint.
//
// Copies the playable game and its screenshots into the grader's output
// directory, then writes the make.fun dossier for what was copied.
// Node 22, standard library only; run as `node main.ts` with no flags.
//
// The output directory comes from MAKEFUN_OUTPUT_DIR (the grader sets it)
// and falls back to /output. Everything is deterministic: the same source
// tree always produces the same output tree, byte for byte.

import {
  chmodSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { buildDossier } from "./vendor/makefun-game.ts";

// Where the entry lives on disk: the directory holding this file, resolved
// from the module URL so the working directory never matters.
const entryRoot = dirname(fileURLToPath(import.meta.url));

// The grader hands us its output directory through the environment.
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// The dossier caps the bounty's scorer uses for this competition. Only the
// text cap shapes the dossier bytes; the rest only refuse oversized input.
const dossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
};

// Modes for everything we create: plain, writable files and traversable
// directories, regardless of what modes the source tree happens to carry.
// We never touch the mode of the output root itself — the grader owns it,
// and changing it fails when we run as an unprivileged user.
const DIR_MODE = 0o755;
const FILE_MODE = 0o644;

// The two trees the entry hands in. Both must exist in the repository.
const handedIn = ["game", "screenshots"];

// Copy one directory tree into another, creating directories and files with
// the modes above. Skips nothing: every entry under `from` lands under `to`
// at the same relative path. Throws on a missing source or a failed write.
function mirrorTree(from: string, to: string): void {
  const info = statSync(from);
  if (!info.isDirectory()) {
    throw new Error(`expected a directory to copy, found a file: ${from}`);
  }
  mkdirSync(to, { recursive: true, mode: DIR_MODE });
  // mkdir/write modes are masked by the process umask, so set the mode
  // explicitly afterwards; this only ever touches directories we created
  // inside the output tree, never the output root itself.
  chmodSync(to, DIR_MODE);
  for (const name of readdirSync(from)) {
    const srcPath = join(from, name);
    const dstPath = join(to, name);
    const entry = statSync(srcPath);
    if (entry.isDirectory()) {
      mirrorTree(srcPath, dstPath);
    } else if (entry.isFile()) {
      writeFileSync(dstPath, readFileSync(srcPath), { mode: FILE_MODE });
      chmodSync(dstPath, FILE_MODE);
    } else {
      throw new Error(`refusing to copy a non-file, non-directory: ${srcPath}`);
    }
  }
}

function main(): void {
  // Fail fast with a readable message when a handed-in tree is absent,
  // instead of producing a half-empty output directory.
  for (const tree of handedIn) {
    const src = join(entryRoot, tree);
    if (!existsSync(src) || !statSync(src).isDirectory()) {
      throw new Error(`missing required directory in the entry: ${src}`);
    }
  }

  mkdirSync(outDir, { recursive: true, mode: DIR_MODE });

  // Copy first: the dossier is built from what sits in the output
  // directory, so game/ and screenshots/ must already be there.
  for (const tree of handedIn) {
    mirrorTree(join(entryRoot, tree), join(outDir, tree));
  }

  // The dossier describes the copied game and screenshots in canonical form.
  // The scorer recomputes it from the same files and requires an exact match.
  const dossier = buildDossier(outDir, dossierCaps);
  const dossierPath = join(outDir, "dossier.json");
  writeFileSync(dossierPath, dossier, { mode: FILE_MODE });
  chmodSync(dossierPath, FILE_MODE);
}

main();
