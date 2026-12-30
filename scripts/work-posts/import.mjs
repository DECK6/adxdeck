// One-shot local handoff from the signed-in publisher. Redirect stdout to a
// private manifest outside the repository. --write saves the verified links.
import fs from 'node:fs';
import { mergeProof, nativeManifest } from './catalog.mjs';

const file = new URL('../../works/works.js', import.meta.url);
const source = fs.readFileSync(file, 'utf8');
const marker = 'window.PORTFOLIO = ';
if (!source.includes(marker) || !source.trimEnd().endsWith(';')) throw Error('Unexpected film catalog format');
const header = source.slice(0, source.indexOf(marker) + marker.length);
const catalog = JSON.parse(source.slice(header.length).trimEnd().slice(0,-1));
const args = process.argv.slice(2);
const write = args.includes('--write');
const inputs = args.filter(arg => arg !== '--write');
if (write && !inputs.length) throw Error('Provide a post evidence file with --write');
const rows = inputs.flatMap(input => JSON.parse(fs.readFileSync(input, 'utf8')));
const merged = inputs.length ? mergeProof(catalog, rows) : catalog;
const manifest = nativeManifest(merged);
if (write) {
  const next = header + JSON.stringify(merged, null, 2) + ';\n';
  if (next !== source) fs.writeFileSync(file, next);
}
console.log(JSON.stringify(manifest));
