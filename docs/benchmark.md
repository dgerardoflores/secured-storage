# Reproducible benchmark / Medición reproducible

From the repository root / Desde la raíz del repositorio

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm run build:dist
pnpm run benchmark:repro
pnpm run benchmark:repro --json
```

The script measures opening a fresh store, writing and reading the same fictional JSON value. It runs one warm-up and seven measured samples per API, reporting median and nearest-rank p95 in milliseconds. Vault opening includes initialization. The modern API and vault have different security and coordination features, so timings are not equivalent guarantees.

El script usa almacenamiento en memoria y Web Crypto de Node. No mide disco, IndexedDB, Web Locks, renderizado ni rendimiento de navegadores. Los resultados dependen del equipo y de la versión de Node. Para comparar cambios, conserva el entorno y repite la ejecución. No se publican cifras universales a partir de una sola máquina.

For bundle sizes / Para tamaños de bundles, run `pnpm run size`. The README reports minified standalone bundles and excludes framework dependencies.
