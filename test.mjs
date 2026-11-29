// Run: node test.mjs
import assert from 'node:assert/strict';
import { HOUR, overlap, totalIn, dayTotals, weekTotals, startOfWeek, fmtHM, fmtClock, toCSV } from './logic.js';

const at = (y, m, d, h = 0, min = 0) => new Date(y, m - 1, d, h, min).getTime();
const now = at(2026, 11, 29, 12); // Sunday

// session crossing midnight splits across days
const night = { id: 'n', start: at(2026, 11, 27, 22), end: at(2026, 11, 28, 2) };
assert.equal(overlap(night, at(2026, 11, 27), at(2026, 11, 28), now), 2 * HOUR);
assert.equal(overlap(night, at(2026, 11, 28), at(2026, 11, 29), now), 2 * HOUR);

// open session counts up to now
const open = { id: 'o', start: at(2026, 11, 29, 8), end: null };
assert.equal(totalIn([open], at(2026, 11, 29), at(2026, 11, 30), now), 4 * HOUR);

// week starts Monday: Sunday 29 Nov belongs to the week of Mon 23 Nov
assert.equal(startOfWeek(now), at(2026, 11, 23));
const days = dayTotals([open, night], startOfWeek(now), now);
assert.equal(days.length, 7);
assert.equal(days[6], 4 * HOUR);
assert.equal(days[4], 2 * HOUR);

assert.equal(weekTotals([open], 8, now).at(-1).ms, 4 * HOUR);
assert.equal(totalIn([], 0, 1e15, now), 0);

assert.equal(fmtHM(31860000), '8 h 51');
assert.equal(fmtClock(31860000), '08:51:00');

const csv = toCSV([{ id: 'a', start: at(2026, 11, 2, 8, 30), end: at(2026, 11, 2, 17, 0) }], now);
assert.equal(csv, 'fecha;entrada;salida;horas\r\n2026-11-02;08:30;17:00;8,50\r\n');

console.log('ok');
