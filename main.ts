// TIDEBREAK — hold the dry ground. A turn-based tactics game about a
// salvage crew fighting Bloom-infested machines inside a flooding
// arcology, where the tide rises a row at a time and every valve wheel
// is a weapon: flood a lane, shock the shallows, drain your firing line.
//
// This program hands the entry in: it copies game/ and screenshots/ from
// beside this file into the output directory (MAKEFUN_OUTPUT_DIR outside
// the grader, /output inside it) and writes dossier.json there with
// buildDossier from the vendored library. The copy is byte-for-byte, so
// two runs over the same tree write identical bytes.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('TIDEBREAK: game/, screenshots/ and dossier.json written to', out);
} catch (err) {
  if (err instanceof DossierError) {
    console.error('TIDEBREAK: buildDossier refused this entry:', err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
