<div align="center">
  <p>English · <a href="https://github.com/dgerardoflores/secured-storage/blob/main/README.es.md">Español</a></p>
  <img src="https://raw.githubusercontent.com/dgerardoflores/secured-storage/main/.github/logo.png" width="112" alt="Secured Storage logo">
  <h1>Secured Storage</h1>
  <p>Encrypted browser storage and vaults built with Web Crypto.</p>
  <p>
    <a href="https://www.npmjs.com/package/secured-storage"><img src="https://img.shields.io/npm/v/secured-storage?style=flat-square" alt="npm version"></a>
    <a href="https://www.npmjs.com/package/secured-storage"><img src="https://img.shields.io/npm/dm/secured-storage?style=flat-square" alt="npm monthly downloads"></a>
    <a href="https://github.com/dgerardoflores/secured-storage/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/dgerardoflores/secured-storage/ci.yml?branch=main&style=flat-square" alt="CI status"></a>
    <a href="https://github.com/dgerardoflores/secured-storage/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-ISC-blue?style=flat-square" alt="ISC license"></a>
  </p>
  <p><a href="https://www.npmjs.com/package/secured-storage">npm</a> · <a href="https://github.com/dgerardoflores/secured-storage">GitHub</a> · <a href="https://github.com/dgerardoflores/secured-storage/blob/main/docs/quickstart-en.md">Quickstart</a> · <a href="https://github.com/dgerardoflores/secured-storage/blob/main/docs/vault.md">Vault API</a> · <a href="https://github.com/dgerardoflores/secured-storage/blob/main/docs/vault-security.md">Security</a></p>
</div>

## Installation

Node.js `>=22.14.0` is required for development tooling. Browser usage requires Web Crypto in a secure context, such as HTTPS or localhost.

**npm**

```sh
npm install secured-storage
```

**Yarn**

```sh
yarn add secured-storage
```

**pnpm**

```sh
pnpm add secured-storage
```

## Quick Start

Save and retrieve a private draft in the browser. Supply the passphrase from the user.

```js
import { createSecureStorage } from 'secured-storage/modern';

async function saveDraft(passphrase) {
  const storage = await createSecureStorage({
    namespace: 'my-app', passphrase, driver: 'localStorage'
  });
  await storage.set('draft', { title: 'Propuesta' });
  return await storage.get('draft'); // { title: 'Propuesta' }
}
```

Use HTTPS or localhost. Key names are visible with this API. For session locking and IndexedDB, use the vault below.

### Vault quick start

Create a new vault with a user-supplied passphrase. Call `initialize` only once for a new vault.

```js
import { createSecureVault } from 'secured-storage/vault';

async function createDraftVault(passphrase) {
  const vault = await createSecureVault({ namespace: 'my-app', driver: 'indexedDB' });
  try {
    await vault.initialize(passphrase);
    await vault.set('draft', { title: 'Propuesta' });
    return await vault.get('draft'); // { title: 'Propuesta' }
  } finally {
    vault.dispose();
  }
}
```

For an existing vault, use the same namespace and driver and call `unlock(passphrase)`.

## API examples

### Per-record storage

```js
import { createSecureStorage } from 'secured-storage/modern';

async function saveTheme(passphrase) {
  const storage = await createSecureStorage({
    namespace: 'my-app', passphrase, driver: 'localStorage'
  });
  await storage.set('theme', 'dark');
  const theme = await storage.get('theme'); // 'dark'
  const removed = await storage.delete('theme'); // true
  await storage.clear(); // Clears this namespace.
  return { theme, removed };
}
```

### Vault operations

The following examples assume `vault` is initialized and unlocked.

<details>
<summary>Read, write and paginate</summary>

```js
await vault.set('count', 1);
await vault.has('count'); // true
await vault.get('count'); // 1
await vault.update('count', value => Number(value ?? 0) + 1); // 2
await vault.setMany([['theme', 'dark'], ['language', 'es']]);
await vault.getMany(['theme', 'language']); // ['dark', 'es']

let cursor = null;
do {
  const page = await vault.list({ limit: 50, cursor });
  for (const [key, value] of page.entries) console.log(key, value);
  cursor = page.nextCursor;
} while (cursor !== null);
```

`get()` returns `null` for missing keys and stored nulls. Use `has()` to distinguish them.

```js
await vault.delete('theme'); // true if removed
await vault.pruneExpired(); // Number of expired records removed
const keys = await vault.keys(); // Array of remaining keys
// await vault.clear(); // Deletes all records in the vault.
```

</details>

<details>
<summary>Lock, unlock and rotate</summary>

```js
vault.lock();
vault.isLocked(); // true
await vault.unlock(passphrase);
await vault.rotatePassphrase(newPassphrase);
vault.dispose(); // End this instance's lifecycle.
```

Rotation requires Web Locks and additional storage. Keep a verified backup.

</details>

<details>
<summary>Encrypted backups and checkpoints</summary>

```js
const backup = await vault.exportEncrypted(backupPassphrase);
// Store the backup securely outside the browser origin.
const result = await vault.importEncrypted(backup, backupPassphrase);
// result.imported and result.skipped contain key names.
const checkpoint = await vault.createCheckpoint();
// Store the checkpoint in a trusted external backend.
const matches = await vault.verifyCheckpoint(checkpoint); // true if unchanged
```

A checkpoint stored in the same origin does not protect against rollback.

</details>

<details>
<summary>Subscriptions and diagnostics</summary>

```js
import { observeVault } from 'secured-storage/observe';
import { getStorageDiagnostics } from 'secured-storage/diagnostics';

const observer = observeVault(vault, 'theme', ({ value, loading, error }) => {
  if (!loading && !error) console.log(value);
});
await observer.refresh();
observer.dispose();

const diagnostics = await getStorageDiagnostics();
// diagnostics.capabilities.webCrypto indicates API availability.
```

</details>

## Frameworks

| Framework | Import | API |
| --- | --- | --- |
| React 18+ | `secured-storage/react` | `useVaultValue` |
| Vue 3.3+ | `secured-storage/vue` | `useVaultValue` |
| Angular 17+ | `secured-storage/angular` | `injectVaultSignal`, `createVaultSignal` |

See the [framework guide](https://github.com/dgerardoflores/secured-storage/blob/main/docs/frameworks.md) for integration and cleanup.

## Security

- Provide a user-controlled passphrase. Never hardcode it or save it in web storage.
- Web Locks are required by default for cross-tab coordination.
- Scripts running in the same origin can access an unlocked vault. Local encryption does not prevent deletion or rollback on its own.

Read [vault security](https://github.com/dgerardoflores/secured-storage/blob/main/docs/vault-security.md), [crypto review](https://github.com/dgerardoflores/secured-storage/blob/main/docs/crypto-review.md) and [SECURITY.md](https://github.com/dgerardoflores/secured-storage/blob/main/SECURITY.md).

## Documentation

[Interactive playground](https://dgerardoflores.github.io/secured-storage/) · [First steps](https://github.com/dgerardoflores/secured-storage/blob/main/docs/first-steps.md) · [Reproducible benchmark](https://github.com/dgerardoflores/secured-storage/blob/main/docs/benchmark.md) · [Adoption metrics](https://github.com/dgerardoflores/secured-storage/blob/main/docs/adoption.md)


[English quickstart](https://github.com/dgerardoflores/secured-storage/blob/main/docs/quickstart-en.md) · [Vault API](https://github.com/dgerardoflores/secured-storage/blob/main/docs/vault.md) · [Frameworks](https://github.com/dgerardoflores/secured-storage/blob/main/docs/frameworks.md) · [Storagera](https://github.com/dgerardoflores/secured-storage/blob/main/docs/storagera.md) · [Recovery](https://github.com/dgerardoflores/secured-storage/blob/main/docs/resilience.md)

## Bundle size

<!-- bundle-size:start -->
| Entry | gzip | Brotli |
| --- | ---: | ---: |
| `secured-storage/modern` | 2.8 KB | 2.6 KB |
| `secured-storage/vault` | 9.1 KB | 8.3 KB |
<!-- bundle-size:end -->

Standalone minified bundles, excluding frameworks. Measured with `node scripts/size.js`.

## Development

```sh
pnpm install --frozen-lockfile
pnpm run build
pnpm test
pnpm run test:types
pnpm run check:readme
```

## License

ISC. See [LICENSE](https://github.com/dgerardoflores/secured-storage/blob/main/LICENSE).
