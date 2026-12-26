import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { chromium, expect } from '@playwright/test';

const files = new Map([
  ['/', ['index.html', 'text/html']],
  ['/style.css', ['style.css', 'text/css']],
  ['/playground.js', ['playground.js', 'text/javascript']],
  ['/vault.js', ['vault.js', 'text/javascript']]
]);
const server = createServer(async (req, res) => {
  const file = files.get(new URL(req.url, 'http://localhost').pathname);
  if (!file) { res.writeHead(404).end(); return; }
  try {
    const data = await readFile(new URL('../_site/' + file[0], import.meta.url));
    res.writeHead(200, { 'content-type': file[1] }).end(data);
  } catch { res.writeHead(500).end(); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
let browser;
try {
  const origin = 'http://127.0.0.1:' + server.address().port;
  browser = await chromium.launch();
  const page = await browser.newPage();
  const errors = [];
  const external = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => {
    if (!request.url().startsWith(origin + '/')) external.push(request.url());
  });
  await page.goto(origin);
  await expect(page.locator('#status')).toHaveText('Lista para crear una bóveda de prueba.');
  await page.locator('#initialize').click();
  await expect(page.locator('#status')).toHaveText('Bóveda creada y desbloqueada.');
  await page.locator('#save').click();
  await expect(page.locator('#status')).toHaveText('Borrador cifrado y guardado.');
  await expect(page.locator('#stored')).not.toContainText('Propuesta de proyecto para revisión');
  await page.locator('#read').click();
  await expect(page.locator('#result')).toHaveText('Propuesta de proyecto para revisión');
  await page.locator('#lock').click();
  await expect(page.locator('#result')).toHaveText('Bóveda bloqueada.');
  await page.locator('#unlock').click();
  await expect(page.locator('#status')).toHaveText('Bóveda desbloqueada.');
  await page.locator('#read').click();
  await expect(page.locator('#result')).toHaveText('Propuesta de proyecto para revisión');
  await page.locator('#reset').click();
  await expect(page.locator('#status')).toHaveText('Demo reiniciada.');
  if (errors.length || external.length) throw new Error(JSON.stringify({ errors, external }));
  console.log('Playground verificado sin solicitudes externas.');
} finally {
  await browser?.close();
  server.close();
}
