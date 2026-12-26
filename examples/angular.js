import { Injector, runInInjectionContext } from '@angular/core';
import { injectVaultSignal } from 'secured-storage/angular';
import { startDemo } from './shared.js';

await startDemo('angular', (vault, element) => {
  // A standalone injector owns the signal's subscription in this small example.
  const injector = Injector.create({ providers: [] });
  const state = runInInjectionContext(injector, () => injectVaultSignal(vault, 'draft'));
  function render() {
    element.textContent = vault.isLocked() ? 'Bóveda bloqueada' : state.loading() ? 'Cargando…' : state.error() ? 'Bóveda bloqueada' : String(state.value() ?? 'Sin borrador');
  }
  const unsubscribe = vault.subscribe(event => {
    if (event.type === 'lock') { render(); return; }
    if (event.type === 'unlock' || event.type === 'rotate' || event.type === 'clear' ||
        ((event.type === 'set' || event.type === 'delete') && event.key === 'draft')) {
      void state.refresh().then(render);
    }
  });
  void state.refresh().then(render);
  return () => { unsubscribe(); state.dispose(); injector.destroy(); };
});
