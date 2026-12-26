<div align="center">
  <p><a href="https://github.com/dgerardoflores/secured-storage/blob/main/README.md">English</a> · Español</p>
  <img src="https://raw.githubusercontent.com/dgerardoflores/secured-storage/main/.github/logo.png" width="112" alt="Secured Storage logo">
  <h1>Secured Storage</h1>
  <p>Almacenamiento y bóvedas cifradas para el navegador con Web Crypto.</p>
  <p>
    <a href="https://www.npmjs.com/package/secured-storage"><img src="https://img.shields.io/npm/v/secured-storage?style=flat-square" alt="npm version"></a>
    <a href="https://www.npmjs.com/package/secured-storage"><img src="https://img.shields.io/npm/dm/secured-storage?style=flat-square" alt="npm monthly downloads"></a>
    <a href="https://github.com/dgerardoflores/secured-storage/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/dgerardoflores/secured-storage/ci.yml?branch=main&style=flat-square" alt="CI status"></a>
    <a href="https://github.com/dgerardoflores/secured-storage/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-ISC-blue?style=flat-square" alt="ISC license"></a>
  </p>
  <p><a href="https://www.npmjs.com/package/secured-storage">npm</a> · <a href="https://github.com/dgerardoflores/secured-storage">GitHub</a> · <a href="https://github.com/dgerardoflores/secured-storage/blob/main/docs/quickstart-en.md">Inicio rápido</a> · <a href="https://github.com/dgerardoflores/secured-storage/blob/main/docs/vault.md">API de bóveda</a> · <a href="https://github.com/dgerardoflores/secured-storage/blob/main/docs/vault-security.md">Seguridad</a></p>
</div>

## Instalación

Las herramientas de desarrollo requieren Node.js `>=22.14.0`. En el navegador se necesita Web Crypto en un contexto seguro, como HTTPS o localhost.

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

## Inicio rápido

Guarda y recupera un borrador privado en el navegador con una contraseña proporcionada por el usuario.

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

Usa HTTPS o localhost. Las claves son visibles en esta API. Para bloquear sesiones y usar IndexedDB, utiliza la bóveda.

### Inicio rápido de bóveda

Crea una bóveda con una contraseña del usuario. Llama a `initialize` solo al crearla.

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

Para una bóveda existente, usa el mismo namespace y controlador y llama a `unlock(passphrase)`.

## Ejemplos de la API

### Almacenamiento por registro

```js
import { createSecureStorage } from 'secured-storage/modern';

async function saveTheme(passphrase) {
  const storage = await createSecureStorage({
    namespace: 'my-app', passphrase, driver: 'localStorage'
  });
  await storage.set('theme', 'dark');
  const theme = await storage.get('theme'); // 'dark'
  const removed = await storage.delete('theme'); // true
  await storage.clear(); // Borra los registros de este namespace.
  return { theme, removed };
}
```

### Operaciones de bóveda

Los ejemplos siguientes requieren una bóveda inicializada y desbloqueada.

<details>
<summary>Leer, escribir y paginar</summary>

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

`get()` devuelve `null` para claves ausentes y valores nulos. Usa `has()` para distinguirlos.

```js
await vault.delete('theme'); // true si se eliminó
await vault.pruneExpired(); // Número de registros vencidos eliminados
const keys = await vault.keys(); // Lista de claves restantes
// await vault.clear(); // Borra todos los registros de la bóveda.
```

</details>

<details>
<summary>Bloquear, desbloquear y rotar</summary>

```js
vault.lock();
vault.isLocked(); // true
await vault.unlock(passphrase);
await vault.rotatePassphrase(newPassphrase);
vault.dispose(); // Finaliza el uso de esta instancia.
```

La rotación requiere Web Locks y espacio adicional. Conserva una copia verificada.

</details>

<details>
<summary>Copias cifradas y puntos de control</summary>

```js
const backup = await vault.exportEncrypted(backupPassphrase);
// Guarda la copia fuera del origen del navegador de forma segura.
const result = await vault.importEncrypted(backup, backupPassphrase);
// result.imported y result.skipped contienen nombres de claves.
const checkpoint = await vault.createCheckpoint();
// Guarda el punto de control en un servidor externo de confianza.
const matches = await vault.verifyCheckpoint(checkpoint); // true si no cambió
```

Un punto de control guardado en el mismo origen no protege contra retrocesos.

</details>

<details>
<summary>Suscripciones y diagnóstico</summary>

```js
import { observeVault } from 'secured-storage/observe';
import { getStorageDiagnostics } from 'secured-storage/diagnostics';

const observer = observeVault(vault, 'theme', ({ value, loading, error }) => {
  if (!loading && !error) console.log(value);
});
await observer.refresh();
observer.dispose();

const diagnostics = await getStorageDiagnostics();
// diagnostics.capabilities.webCrypto indica la disponibilidad de la API.
```

</details>

## Frameworks

| Framework | Import | API |
| --- | --- | --- |
| React 18+ | `secured-storage/react` | `useVaultValue` |
| Vue 3.3+ | `secured-storage/vue` | `useVaultValue` |
| Angular 17+ | `secured-storage/angular` | `injectVaultSignal`, `createVaultSignal` |

Consulta la [guía de frameworks](https://github.com/dgerardoflores/secured-storage/blob/main/docs/frameworks.md) para integrar y liberar suscripciones.

## Seguridad

- Usa una contraseña del usuario y nunca la guardes en el código ni en el almacenamiento web.
- Web Locks se requiere por defecto para coordinar pestañas.
- Los scripts del mismo origen pueden acceder a una bóveda desbloqueada. El cifrado local por sí solo no evita el borrado ni los retrocesos.

Consulta [seguridad de la bóveda](https://github.com/dgerardoflores/secured-storage/blob/main/docs/vault-security.md), [revisión criptográfica](https://github.com/dgerardoflores/secured-storage/blob/main/docs/crypto-review.md) y [SECURITY.md](https://github.com/dgerardoflores/secured-storage/blob/main/SECURITY.md).

## Documentación

[Demo interactiva](https://dgerardoflores.github.io/secured-storage/) · [Primeros pasos](https://github.com/dgerardoflores/secured-storage/blob/main/docs/first-steps.md) · [Medición reproducible](https://github.com/dgerardoflores/secured-storage/blob/main/docs/benchmark.md) · [Métricas de adopción](https://github.com/dgerardoflores/secured-storage/blob/main/docs/adoption.md)


[English quickstart](https://github.com/dgerardoflores/secured-storage/blob/main/docs/quickstart-en.md) · [Vault API](https://github.com/dgerardoflores/secured-storage/blob/main/docs/vault.md) · [Frameworks](https://github.com/dgerardoflores/secured-storage/blob/main/docs/frameworks.md) · [Storagera](https://github.com/dgerardoflores/secured-storage/blob/main/docs/storagera.md) · [Recovery](https://github.com/dgerardoflores/secured-storage/blob/main/docs/resilience.md)

## Tamaño de bundles

<!-- bundle-size:start -->
| Entrada | gzip | Brotli |
| --- | ---: | ---: |
| `secured-storage/modern` | 2.8 KB | 2.6 KB |
| `secured-storage/vault` | 9.1 KB | 8.3 KB |
<!-- bundle-size:end -->

Bundles minificados independientes, sin frameworks. Medidos con `node scripts/size.js`.

## Desarrollo

```sh
pnpm install --frozen-lockfile
pnpm run build
pnpm test
pnpm run test:types
pnpm run check:readme
```

## Licencia

ISC. Consulta [LICENSE](https://github.com/dgerardoflores/secured-storage/blob/main/LICENSE).
