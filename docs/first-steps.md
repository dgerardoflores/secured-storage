# First steps / Primeros pasos

Install with `npm install secured-storage` (or `yarn add secured-storage` / `pnpm add secured-storage`). Run the following on the client in HTTPS or localhost. Supply the passphrase from a user-controlled input.

Instala con `npm install secured-storage` (o Yarn/pnpm). Ejecuta el ejemplo en el cliente con HTTPS o localhost. La contraseña debe provenir del usuario.

```js
import { createSecureStorage } from 'secured-storage/modern';

async function saveDraft(passphrase) {
  const storage = await createSecureStorage({
    namespace: 'my-app', passphrase, driver: 'localStorage'
  });
  await storage.set('draft', { title: 'Propuesta' });
  return await storage.get('draft');
}
// After calling with the user's passphrase: { title: 'Propuesta' }
```

The modern API encrypts values while leaving key names visible. For locking, encrypted key identifiers, rotation or IndexedDB, use the [vault guide](./vault.md). Never store the passphrase. Same-origin scripts can access an unlocked vault; read the [security model](./vault-security.md).

La API moderna cifra valores y conserva visibles las claves. Para sesiones bloqueables y otras opciones consulta la [guía de bóveda](./vault.md).

## Practical examples / Ejemplos prácticos

The runnable examples show a private draft in [React](../examples/react.js), [Vue](../examples/vue.js), [Angular](../examples/angular.js) and [JavaScript](../examples/js.js). Their shared session logic is in [shared.js](../examples/shared.js). Run them locally with `pnpm run build:dist && pnpm run examples` and open the URL printed in the terminal.

For persistent IndexedDB data, create a vault with `driver: 'indexedDB'`, call `initialize(passphrase)` only for a new vault and use `unlock(passphrase)` for an existing one. See [the vault guide](./vault.md) and [migration](./migration.md) for details. Framework subscriptions must be disposed when the view is removed.
