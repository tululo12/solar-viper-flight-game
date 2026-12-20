// SOLAR VIPER — Sky Ring Rescue: entrypoint the grader runs (Node 22).
// Copies the playable game and its screenshots into the output directory,
// then writes the make.fun dossier describing exactly those files.
import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// Root from this file's own location — the grader may run us from cwd '/'.
const root = dirname(fileURLToPath(import.meta.url));
const out = process.env.OUTPUT_DIR ?? (existsSync('/output') ? '/output' : join(root, 'out'));

mkdirSync(out, { recursive: true });
cpSync(join(root, 'game'), join(out, 'game'), { recursive: true, force: true });
cpSync(join(root, 'screenshots'), join(out, 'screenshots'), { recursive: true, force: true });

// Outputs are collected as another user: make every file we wrote readable.
// Only the contents are chmodded, never the output root itself, and every
// call is best-effort so a permission quirk can never fail the run.
function makeReadable(dir: string): void {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    try {
      if (statSync(p).isDirectory()) {
        chmodSync(p, 0o755);
        makeReadable(p);
      } else {
        chmodSync(p, 0o644);
      }
    } catch {
      // best effort only
    }
  }
}
makeReadable(join(out, 'game'));
makeReadable(join(out, 'screenshots'));

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(out, 'dossier.json'), dossier);
try {
  chmodSync(join(out, 'dossier.json'), 0o644);
} catch {
  // best effort only
}
console.log('SOLAR VIPER dossier written:', dossier.length, 'bytes ->', out);
