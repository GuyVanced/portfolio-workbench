import fs from 'node:fs';
import path from 'node:path';

const SRC_DIR = path.resolve('src');
const BANNED_PATTERNS = [
  { name: 'SaaS Purple/Indigo Gradient', regex: /from-(purple|indigo|violet|fuchsia)-\d+|via-(purple|indigo|violet)-\d+/g },
  { name: 'Neon Glow Blur Blob', regex: /blur-(2xl|3xl)\s+.*(purple|indigo|cyan|pink|violet)|radial-gradient\([^)]*(139,\s*92,\s*246|99,\s*102,\s*241)/gi },
  { name: 'Glassmorphic Card Overuse', regex: /backdrop-blur-(md|lg|xl)/g },
  { name: 'Lorem Ipsum / Fake Copy', regex: /\b(lorem ipsum|acme corp|john doe|jane doe|coming soon placeholder)\b/gi },
  { name: 'Raw Hex Outside tokens.css', regex: /#[0-9a-fA-F]{6}\b/g, skipFile: 'tokens.css' },
  { name: 'Disabled Focus Outline Without Replacement', regex: /outline-none(?!.*focus-visible:)/g }
];

function walk(dir) {
  let results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results = results.concat(walk(full));
    else if (/\.(tsx|ts|css)$/.test(entry.name)) results.push(full);
  }
  return results;
}

const violations = [];
for (const file of walk(SRC_DIR)) {
  const rel = path.relative(process.cwd(), file).replace(/\\/g, '/');
  const content = fs.readFileSync(file, 'utf8');
  for (const rule of BANNED_PATTERNS) {
    if (rule.skipFile && rel.endsWith(rule.skipFile)) continue;
    const matches = content.match(rule.regex);
    if (matches) {
      violations.push({ file: rel, rule: rule.name, count: matches.length, sample: matches[0] });
    }
  }
}

if (violations.length > 0) {
  console.error('SLOP_LINT_FAILED:', JSON.stringify(violations, null, 2));
  process.exit(1);
}
console.log('SLOP_LINT_PASSED: 0 anti-slop violations across src/.');