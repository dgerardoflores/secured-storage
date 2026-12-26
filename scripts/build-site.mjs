import { cp, mkdir, rm } from 'node:fs/promises';

const output = new URL('../_site/', import.meta.url);
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(new URL('../site/', import.meta.url), output, { recursive: true });
await cp(new URL('../dist/vault.js', import.meta.url), new URL('vault.js', output));
