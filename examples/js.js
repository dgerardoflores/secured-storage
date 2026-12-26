import { observeVault } from 'secured-storage/observe';
import { startDemo } from './shared.js';

await startDemo('js', (vault, element) => {
  const observer = observeVault(vault, 'draft', ({ value, loading, error }) => {
    element.textContent = vault.isLocked() ? 'Bóveda bloqueada' : loading ? 'Cargando…' : error ? 'Bóveda bloqueada' : String(value ?? 'Sin borrador');
  });
  return () => observer.dispose();
});
