import { createSecureVault } from './vault.js';

const element = id => document.getElementById(id);
const phrase = 'fictional-demo-only-passphrase';
const draft = 'Propuesta de proyecto para revisión';
let entries = new Map(), vault, initialized = false, busy = false;

function storageFor(map) {
  return {
    get length() { return map.size; },
    key(index) { return [...map.keys()][index] ?? null; },
    getItem(key) { return map.get(key) ?? null; },
    setItem(key, value) { map.set(key, String(value)); },
    removeItem(key) { map.delete(key); }
  };
}

function render(message) {
  const locked = !vault || vault.isLocked();
  element('status').textContent = message;
  element('initialize').disabled = busy || initialized;
  element('lock').disabled = busy || locked;
  element('unlock').disabled = busy || !initialized || !locked;
  element('save').disabled = element('read').disabled = busy || locked;
  element('reset').disabled = busy;
  // Truncate only the display. The library receives the full encrypted records.
  element('stored').textContent = JSON.stringify([...entries].slice(0, 8).map(([key, value]) => ({
    key: key.slice(0, 20) + '…', value: value.slice(0, 65) + '…'
  })), null, 2);
  if (locked) element('result').textContent = 'Bóveda bloqueada.';
}

async function reset() {
  vault?.dispose();
  entries = new Map();
  initialized = false;
  // The demo uses an isolated in-memory adapter. Cross-tab locks do not apply.
  vault = await createSecureVault({
    namespace: 'public-demo', driver: 'custom', storage: storageFor(entries), requireWebLocks: false
  });
  render('Lista para crear una bóveda de prueba.');
}

async function run(operation) {
  if (busy) return;
  busy = true;
  render('Procesando…');
  try {
    const message = await operation();
    busy = false;
    render(message);
  } catch (error) {
    busy = false;
    render('No se pudo completar la operación: ' + (error.code ?? 'error'));
  }
}

element('initialize').addEventListener('click', () => run(async () => {
  await vault.initialize(phrase);
  initialized = true;
  return 'Bóveda creada y desbloqueada.';
}));
element('lock').addEventListener('click', () => run(async () => {
  vault.lock();
  return 'Bóveda bloqueada.';
}));
element('unlock').addEventListener('click', () => run(async () => {
  await vault.unlock(phrase);
  return 'Bóveda desbloqueada.';
}));
element('save').addEventListener('click', () => run(async () => {
  await vault.set('draft', draft);
  return 'Borrador cifrado y guardado.';
}));
element('read').addEventListener('click', () => run(async () => {
  const value = await vault.get('draft');
  element('result').textContent = value ?? 'No hay borrador.';
  return 'Lectura completada.';
}));
element('reset').addEventListener('click', () => run(async () => {
  await reset();
  return 'Demo reiniciada.';
}));
await run(async () => { await reset(); return 'Lista para crear una bóveda de prueba.'; });
