<div align="center">
  <img src="https://raw.githubusercontent.com/dgerardoflores/secured-storage/main/.github/logo.png" width="112" alt="Secured Storage logo">
  <h1>Secured Storage</h1>
  <p>Encrypted browser storage and vaults built with Web Crypto.<br>
  Almacenamiento y bóvedas cifradas para el navegador con Web Crypto.</p>
  <p>
    <a href="https://www.npmjs.com/package/secured-storage"><img src="https://img.shields.io/npm/v/secured-storage?style=flat-square" alt="npm version"></a>
    <a href="https://www.npmjs.com/package/secured-storage"><img src="https://img.shields.io/npm/dm/secured-storage?style=flat-square" alt="npm monthly downloads"></a>
    <a href="https://github.com/dgerardoflores/secured-storage/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/dgerardoflores/secured-storage/ci.yml?branch=main&style=flat-square" alt="CI status"></a>
    <a href="https://github.com/dgerardoflores/secured-storage/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-ISC-blue?style=flat-square" alt="ISC license"></a>
  </p>
  <p><a href="https://www.npmjs.com/package/secured-storage">npm</a> · <a href="https://github.com/dgerardoflores/secured-storage">GitHub</a> · <a href="https://github.com/dgerardoflores/secured-storage/blob/main/docs/quickstart-en.md">Quickstart</a> · <a href="https://github.com/dgerardoflores/secured-storage/blob/main/docs/vault.md">Vault API / API de bóveda</a> · <a href="https://github.com/dgerardoflores/secured-storage/blob/main/docs/vault-security.md">Security / Seguridad</a></p>
</div>

## Installation / Instalación

Node.js `>=22.14.0` is required for development tooling. Browser usage requires Web Crypto in a secure context, such as HTTPS or localhost. / Las herramientas de desarrollo requieren Node.js `>=22.14.0`. En el navegador se necesita Web Crypto en un contexto seguro, como HTTPS o localhost.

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

## Quick Start / Inicio rápido

Save and retrieve a private draft in the browser. Supply the passphrase from the user. / Guarda y recupera un borrador privado en el navegador con una contraseña del usuario.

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

Use HTTPS or localhost. Key names are visible with this API. For session locking and IndexedDB, use the vault below. / Usa HTTPS o localhost. Las claves son visibles en esta API.

### Vault quick start / Inicio rápido de bóveda

Create a new vault with a user-supplied passphrase. Call `initialize` only once for a new vault. / Llama a `initialize` solo la primera vez.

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

For an existing vault, use the same namespace and driver and call `unlock(passphrase)`. / Para una bóveda existente, usa el mismo namespace y controlador y llama a `unlock(passphrase)`.

## Choose an API / Elige una API

| Entry / Entrada | Use / Uso |
| --- | --- |
| `secured-storage/vault` | Session locking, HMAC-derived key identifiers, TTL, rotation and backups. / Sesiones, identificadores derivados con HMAC, TTL, rotación y copias. |
| `secured-storage/modern` | Per-record encryption with visible key names in localStorage or sessionStorage. / Cifrado por registro con claves visibles. |
| `secured-storage/react`, `secured-storage/vue`, `secured-storage/angular` | Optional framework adapters. / Adaptadores opcionales. |
| `secured-storage/observe` | Subscribe to a vault key in plain JavaScript. / Suscripciones en JavaScript. |
| `secured-storage/diagnostics` | Inspect browser storage capabilities and quotas. / Consulta capacidades y cuotas. |
| `secured-storage/worker`, `secured-storage/vault-worker` | Worker integrations. / Integraciones con workers. |
| `secured-storage/storagera` | Adapt synchronous Storagera-compatible storage. / Adapta almacenamiento síncrono compatible. |
| `secured-storage/legacy` | Read-only legacy migration API. / API heredada de solo lectura para migración. |

## API examples / Ejemplos de la API

### Per-record storage / Almacenamiento por registro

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

### Vault operations / Operaciones de bóveda

The following examples assume `vault` is initialized and unlocked. / Los ejemplos siguientes requieren una bóveda inicializada y desbloqueada.

<details>
<summary>Read, write and paginate / Leer, escribir y paginar</summary>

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

`get()` returns `null` for missing keys and stored nulls. Use `has()` to distinguish them. / Usa `has()` para distinguir claves ausentes de valores nulos.

```js
await vault.delete('theme'); // true if removed
await vault.pruneExpired(); // Number of expired records removed
const keys = await vault.keys(); // Array of remaining keys
// await vault.clear(); // Deletes all records in the vault.
```

</details>

<details>
<summary>Lock, unlock and rotate / Bloquear, desbloquear y rotar</summary>

```js
vault.lock();
vault.isLocked(); // true
await vault.unlock(passphrase);
await vault.rotatePassphrase(newPassphrase);
vault.dispose(); // End this instance's lifecycle.
```

Rotation requires Web Locks and additional storage. Keep a verified backup. / La rotación requiere Web Locks y espacio adicional. Conserva una copia verificada.

</details>

<details>
<summary>Encrypted backups and checkpoints / Copias cifradas y checkpoints</summary>

```js
const backup = await vault.exportEncrypted(backupPassphrase);
// Store the backup securely outside the browser origin.
const result = await vault.importEncrypted(backup, backupPassphrase);
// result.imported and result.skipped contain key names.
const checkpoint = await vault.createCheckpoint();
// Store the checkpoint in a trusted external backend.
const matches = await vault.verifyCheckpoint(checkpoint); // true if unchanged
```

A checkpoint stored in the same origin does not protect against rollback. / Un checkpoint guardado en el mismo origen no protege contra retrocesos.

</details>

<details>
<summary>Subscriptions and diagnostics / Suscripciones y diagnóstico</summary>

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

## Frameworks / Frameworks

| Framework | Import | API |
| --- | --- | --- |
| React 18+ | `secured-storage/react` | `useVaultValue` |
| Vue 3.3+ | `secured-storage/vue` | `useVaultValue` |
| Angular 17+ | `secured-storage/angular` | `injectVaultSignal`, `createVaultSignal` |

See the [framework guide](https://github.com/dgerardoflores/secured-storage/blob/main/docs/frameworks.md) for integration and cleanup. / Consulta la guía para integrar y liberar suscripciones.

## Security / Seguridad

- Provide a user-controlled passphrase. Never hardcode it or save it in web storage. / Usa una contraseña del usuario y nunca la guardes en web storage.
- Web Locks are required by default for cross-tab coordination. / Web Locks se requiere por defecto para coordinar pestañas.
- Scripts running in the same origin can access an unlocked vault. Local encryption does not prevent deletion or rollback on its own. / Los scripts del mismo origen pueden acceder a una bóveda desbloqueada. El cifrado local por sí solo no evita el borrado ni los retrocesos.

Read [vault security](https://github.com/dgerardoflores/secured-storage/blob/main/docs/vault-security.md), [crypto review](https://github.com/dgerardoflores/secured-storage/blob/main/docs/crypto-review.md) and [SECURITY.md](https://github.com/dgerardoflores/secured-storage/blob/main/SECURITY.md). / Consulta las limitaciones y recomendaciones de seguridad.

## Documentation / Documentación

[Interactive playground / Demo interactiva](https://dgerardoflores.github.io/secured-storage/) · [First steps / Primeros pasos](https://github.com/dgerardoflores/secured-storage/blob/main/docs/first-steps.md) · [Reproducible benchmark / Medición reproducible](https://github.com/dgerardoflores/secured-storage/blob/main/docs/benchmark.md) · [Adoption metrics / Métricas](https://github.com/dgerardoflores/secured-storage/blob/main/docs/adoption.md)


[English quickstart](https://github.com/dgerardoflores/secured-storage/blob/main/docs/quickstart-en.md) · [Vault API](https://github.com/dgerardoflores/secured-storage/blob/main/docs/vault.md) · [Frameworks](https://github.com/dgerardoflores/secured-storage/blob/main/docs/frameworks.md) · [Storagera](https://github.com/dgerardoflores/secured-storage/blob/main/docs/storagera.md) · [Recovery / Recuperación](https://github.com/dgerardoflores/secured-storage/blob/main/docs/resilience.md)

## Bundle size / Tamaño

<!-- bundle-size:start -->
| Entry / Entrada | gzip | Brotli |
| --- | ---: | ---: |
| `secured-storage/modern` | 2.8 KB | 2.6 KB |
| `secured-storage/vault` | 9.1 KB | 8.3 KB |
<!-- bundle-size:end -->

Standalone minified bundles, excluding frameworks. Measured with `node scripts/size.js`. / Bundles minificados independientes, sin frameworks.

## Development / Desarrollo

```sh
pnpm install --frozen-lockfile
pnpm run build
pnpm test
pnpm run test:types
pnpm run check:readme
```

## License / Licencia

ISC. See [LICENSE](https://github.com/dgerardoflores/secured-storage/blob/main/LICENSE).
