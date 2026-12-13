import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';

const checks = [
  ['Financial calculations', 'scripts/verify-financial-calculations.mjs'],
  ['Source integrity', 'scripts/verify-source-integrity.mjs'],
];
let failed = false;
for (const [label, file] of checks) {
  if (!existsSync(file)) {
    console.error(`FAIL: ${label} — missing ${file}`);
    failed = true;
    continue;
  }
  console.log(`\n== ${label} ==`);
  const result = spawnSync(process.execPath, [file], { stdio: 'inherit' });
  if (result.status !== 0) failed = true;
}
if (failed) process.exit(1);
console.log('\nPASS: all configured verification checks completed.');
