import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { useVaultValue } from 'secured-storage/react';
import { startDemo } from './shared.js';

function Draft({ vault }) {
  const { value, loading, error } = useVaultValue(vault, 'draft');
  return createElement('span', null, vault.isLocked() ? 'Bóveda bloqueada' : loading ? 'Cargando…' : error ? 'Bóveda bloqueada' : String(value ?? 'Sin borrador'));
}

await startDemo('react', (vault, element) => {
  const root = createRoot(element);
  root.render(createElement(Draft, { vault }));
  return () => root.unmount();
});
