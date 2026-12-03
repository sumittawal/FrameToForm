// Self-check for check-design.mjs: run with `node --test tools/check-design.test.mjs`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('./check-design.mjs', import.meta.url));

function check(files) {
  const dir = mkdtempSync(join(tmpdir(), 'check-design-'));
  for (const [name, text] of Object.entries(files)) writeFileSync(join(dir, name), text);
  const r = spawnSync(process.execPath, [script, dir], { encoding: 'utf8' });
  return { code: r.status, out: r.stdout + r.stderr };
}

test('passes sat-prime usage and registry tokens', () => {
  const { code, out } = check({
    'ok.html': `<label satLabel for="a">A</label>
<p-select satSelect status="neutral" [options]="x" />
<input satInputText id="a" />
<p-button label="Go" />
<main class="bg-(--p-surface-50)"></main>`,
  });
  assert.equal(code, 0, out);
});

test('flags PrimeNG where sat-prime exists, foreign tokens and raw hex', () => {
  const { code, out } = check({
    'bad.html': `<label for="a">A</label>
<p-select [options]="x"></p-select>
<p-date-picker></p-date-picker>
<input pInputText id="a" />
<p-password />
<div style="color: #ff0000; margin: var(--my-gap)"></div>`,
    'bad.ts': `import { SatSelect } from 'sat-prime/ui';\nconst c = inject(ConfirmationService);\nconst t = inject(MessageService);`,
  });
  assert.equal(code, 1);
  for (const expected of [
    '<label> must use satLabel',
    '<p-select> must use satSelect',
    '<p-date-picker> must use satDatePicker',
    '<input pInputText> must use satInputText',
    '<p-password> has a sat-prime version',
    'raw colour #ff0000',
    '--my-gap is not a sat-prime',
    'inject(ConfirmationService) → use SatConfirmation',
    'inject(MessageService) → use SatToastService',
    "import from 'sat-prime/ui' → use the root entry 'sat-prime'",
  ])
    assert.ok(out.includes(expected), `missing: ${expected}\n${out}`);
});
