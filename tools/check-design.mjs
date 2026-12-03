#!/usr/bin/env node
// Enforces design-system/*.json: sat-prime before PrimeNG, and only registry tokens (no raw hex).
// Usage: node tools/check-design.mjs [dir]   (default: src/app). Exits 1 on violations.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const components = JSON.parse(readFileSync(join(root, 'design-system/component-registry.json'), 'utf8')).components;
const tokens = JSON.parse(readFileSync(join(root, 'design-system/token-registry.json'), 'utf8'));
const target = process.argv[2] ?? join(root, 'src/app');

const rules = components.flatMap((c) => [c.enforce ?? []].flat().map((r) => ({ ...r, id: c.id, sat: c.satPrime?.name })));
const tagRules = rules.filter((r) => r.tag);
const tsRules = rules.filter((r) => r.ts);

function files(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? files(p) : [p];
  });
}

// shortcut: regex tag scan, not an HTML parser; a literal '>' inside an attribute value ends the tag early. Swap for @angular/compiler's parser if that bites.
const tagRe = /<([a-zA-Z][\w-]*)(\s[^>]*)?>/g;
const hasAttr = (attrs, name) => new RegExp(`(^|[\\s\\[(])${name}([\\s=\\])/>]|$)`).test(attrs);
const lineOf = (text, index) => text.slice(0, index).split('\n').length;

const problems = [];
const report = (file, text, index, msg) => problems.push(`${relative(root, file)}:${lineOf(text, index)}  ${msg}`);

for (const file of files(target)) {
  if (file.endsWith('.spec.ts')) continue;
  const text = readFileSync(file, 'utf8');

  if (file.endsWith('.html') || file.endsWith('.ts')) {
    for (const m of text.matchAll(tagRe)) {
      const [, tag, attrs = ''] = m;
      for (const r of tagRules) {
        if (r.tag !== tag || (r.attr && !hasAttr(attrs, r.attr))) continue;
        if (r.forbid) report(file, text, m.index, `<${tag}> has a sat-prime version: use ${r.use} (${r.id})`);
        else if (!hasAttr(attrs, r.require))
          report(file, text, m.index, `<${tag}${r.attr ? ' ' + r.attr : ''}> must use ${r.require} (${r.sat})`);
      }
    }
  }

  if (file.endsWith('.ts')) {
    for (const m of text.matchAll(/from\s+['"](sat-prime\/(?:ui|theme))['"]/g))
      report(file, text, m.index, `import from '${m[1]}' → use the root entry 'sat-prime'`);
  }

  if (file.endsWith('.ts') && !file.endsWith('app.config.ts')) {
    for (const r of tsRules) {
      for (const m of text.matchAll(new RegExp(`inject\\(\\s*${r.ts}\\b`, 'g')))
        report(file, text, m.index, `inject(${r.ts}) → use ${r.use} (${r.id})`);
    }
  }

  if (/\.(html|s?css|ts)$/.test(file)) {
    for (const m of text.matchAll(/(?<![\w&])#[0-9a-fA-F]{3,8}\b/g))
      report(file, text, m.index, `raw colour ${m[0]}: use a token from design-system/token-registry.json`);
    for (const m of text.matchAll(/var\(\s*(--[\w-]+)/g))
      if (!tokens.allowedPrefixes.some((p) => m[1].startsWith(p)))
        report(file, text, m.index, `${m[1]} is not a sat-prime (--sat-) or PrimeNG (--p-) token`);
  }
}

if (problems.length) {
  console.error(`Design check failed (${problems.length}):\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log('Design check passed: sat-prime first, registry tokens only.');
