import { execFileSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';

const output = execFileSync(process.execPath, ['scripts/size.js'], {
  cwd: new URL('../', import.meta.url), encoding: 'utf8'
});
const { entries } = JSON.parse(output);
const kb = bytes => (bytes / 1000).toFixed(1) + ' KB';
const rows = [['modern', 'secured-storage/modern'], ['vault', 'secured-storage/vault']]
  .map(([key, label]) => `| \`${label}\` | ${kb(entries[key].gzip)} | ${kb(entries[key].brotli)} |`);
const pattern = /<!-- bundle-size:start -->[\s\S]*?<!-- bundle-size:end -->/;
for (const [filename, heading] of [['README.md', 'Entry'], ['README.es.md', 'Entrada']]) {
  const readme = new URL('../' + filename, import.meta.url);
  const block = ['<!-- bundle-size:start -->', `| ${heading} | gzip | Brotli |`,
    '| --- | ---: | ---: |', ...rows, '<!-- bundle-size:end -->'].join('\n');
  const original = await readFile(readme, 'utf8');
  if (!pattern.test(original)) throw new Error('No se encontró la tabla de tamaños en ' + filename);
  const updated = original.replace(pattern, block);
  if (process.argv.includes('--check')) {
    if (updated !== original) { console.error('Ejecuta pnpm run size:readme.'); process.exitCode = 1; }
  } else if (updated !== original) await writeFile(readme, updated);
}
