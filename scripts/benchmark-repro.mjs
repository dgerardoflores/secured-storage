import { webcrypto } from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { createSecureStorage } from '../dist/modern.js';
import { createSecureVault } from '../dist/vault.js';

const samples = 7;
const passphrase = 'fictional-benchmark-passphrase';
const value = { title: 'Draft', body: 'Example content '.repeat(16) };
function memoryStorage() {
  const data = new Map();
  return {
    get length() { return data.size; },
    key(i) { return [...data.keys()][i] ?? null; },
    getItem(key) { return data.get(key) ?? null; },
    setItem(key, val) { data.set(key, String(val)); },
    removeItem(key) { data.delete(key); }
  };
}
async function measure(operation) {
  const start = performance.now();
  await operation();
  return performance.now() - start;
}
function stats(values) {
  const sorted = [...values].sort((a, b) => a - b);
  return {
    medianMs: +sorted[Math.floor(sorted.length / 2)].toFixed(2),
    p95Ms: +sorted[Math.ceil(sorted.length * .95) - 1].toFixed(2)
  };
}
const results = {};
for (const kind of ['modern', 'vault']) {
  const open = [], write = [], read = [];
  for (let i = -1; i < samples; i++) {
    const storage = memoryStorage();
    let store;
    const opening = await measure(async () => {
      if (kind === 'modern') {
        store = await createSecureStorage({ namespace: 'bench', passphrase, storage, crypto: webcrypto });
      } else {
        store = await createSecureVault({ namespace: 'bench', storage, crypto: webcrypto, requireWebLocks: false });
        await store.initialize(passphrase);
      }
    });
    try {
      const writing = await measure(() => store.set('draft', value));
      const reading = await measure(async () => {
        const actual = await store.get('draft');
        if (JSON.stringify(actual) !== JSON.stringify(value)) throw new Error('Read mismatch');
      });
      if (i >= 0) { open.push(opening); write.push(writing); read.push(reading); }
    } finally { store.dispose?.(); }
  }
  results[kind] = { open: stats(open), write: stats(write), read: stats(read) };
}
const report = { node: process.version, platform: process.platform, arch: process.arch, samples, storage: 'in-memory', results };
if (process.argv.includes('--json')) console.log(JSON.stringify(report, null, 2));
else {
  console.log('Node ' + report.node + ' · ' + report.platform + '/' + report.arch + ' · 7 muestras tras calentamiento · memoria');
  console.table(Object.fromEntries(Object.entries(results).flatMap(([kind, operations]) =>
    Object.entries(operations).map(([operation, values]) => [kind + ' / ' + operation, values]))));
}
