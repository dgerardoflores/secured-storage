import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reportDates, summarize } from '../scripts/adoption-report.mjs';

test('uses complete UTC days and reports missing data explicitly', () => {
  const dates = reportDates(new Date('2026-03-01T23:59:00Z'));
  assert.equal(dates.length, 56);
  assert.equal(dates.at(-1), '2026-02-28');
  const records = dates.map(day => ({ day, downloads: 2 }));
  assert.deepEqual(summarize(dates, records), { last7: 14, previous7: 14, last28: 56, previous28: 56 });
  records.pop();
  assert.deepEqual(summarize(dates, records), { last7: null, previous7: 14, last28: null, previous28: 56 });
});
