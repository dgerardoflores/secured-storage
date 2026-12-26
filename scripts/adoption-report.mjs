import { appendFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const day = 86_400_000;
export function reportDates(now = new Date()) {
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Array.from({ length: 56 }, (_, i) => new Date(today - (56 - i) * day).toISOString().slice(0, 10));
}

export function summarize(dates, records) {
  const counts = new Map(records.map(({ day, downloads }) => [day, downloads]));
  const total = (start, end) => {
    const values = dates.slice(start, end).map(date => counts.get(date));
    return values.every(value => Number.isSafeInteger(value) && value >= 0)
      ? values.reduce((sum, value) => sum + value, 0) : null;
  };
  return { last7: total(49, 56), previous7: total(42, 49), last28: total(28, 56), previous28: total(0, 28) };
}

async function main() {
  const dates = reportDates();
  const url = 'https://api.npmjs.org/downloads/range/' + dates[0] + ':' + dates.at(-1) + '/secured-storage';
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error('npm downloads API returned HTTP ' + response.status);
  const data = await response.json();
  if (!Array.isArray(data.downloads)) throw new Error('Unexpected npm downloads response');
  const stats = summarize(dates, data.downloads);
  const number = value => value === null ? 'sin datos completos' : value.toLocaleString('en-US');
  const text = [
    '## Secured Storage · descargas npm', '',
    'Periodo UTC: ' + dates[0] + ' a ' + dates.at(-1) + '.', '',
    '| Periodo | Actual | Anterior |', '| --- | ---: | ---: |',
    '| 7 días | ' + number(stats.last7) + ' | ' + number(stats.previous7) + ' |',
    '| 28 días | ' + number(stats.last28) + ' | ' + number(stats.previous28) + ' |', '',
    'Las descargas pueden incluir automatización y reinstalaciones. No equivalen a usuarios únicos.', ''
  ].join('\n');
  console.log(text);
  if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, text);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
